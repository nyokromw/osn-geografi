import { strict as assert } from 'node:assert'
import { availablePaymentMethods, chargeMethod, configuredEnvironment, createSnapCheckout, gatewayRequest, hostedCheckoutMethod, isSnapOrder, midtransOrderTime, MidtransApiError, paymentInstructions, paymentMethods, qrUrl, sandboxCheckoutEnabled, statusReference, usesHostedCheckout, usesSnap, validOrderId, validQrUrl, validSignature, validSnapUrl, validateGatewayStatus } from './midtrans.ts'

Deno.test('onboarding checkout is restricted to admins with a Sandbox key in Sandbox', () => {
  for (const environment of ['sandbox', 'production'] as const) {
    for (const isAdmin of [false, true]) {
      for (const hasKey of [false, true]) {
        assert.equal(sandboxCheckoutEnabled(environment, isAdmin, hasKey),
          environment === 'sandbox' && isAdmin && hasKey)
      }
    }
  }
})

const order = { order_id: 'OSNGEO-SB-' + 'a'.repeat(32), nominal: 50000 }
const status = {
  order_id: order.order_id, transaction_id: '00000000-0000-0000-0000-000000000001',
  gross_amount: '50000.00', transaction_status: 'settlement', status_code: '200',
  payment_type: 'qris', currency: 'IDR',
}

Deno.test('optional signature verification uses the separate signature secret', async () => {
  const body = { order_id: order.order_id, status_code: '200', gross_amount: '50000.00', signature_key: '' }
  const digest = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(body.order_id + body.status_code + body.gross_amount + 'test-key'))
  body.signature_key = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  assert.equal(await validSignature(body, 'test-key'), true)
  assert.equal(await validSignature({ ...body, gross_amount: '1.00' }, 'test-key'), false)
  assert.equal(await validSignature(body, 'wrong-key'), false)
  assert.equal(await validSignature({ ...body, signature_key: 'bad' }, 'test-key'), false)
  assert.equal(await validSignature(body, 'new-server-api-key'), false)
})

Deno.test('verification rejects mismatched amount, order, currency, and payment method', () => {
  assert.equal(validateGatewayStatus(status, order).transaction_status, 'settlement')
  for (const changes of [{ gross_amount: '1.00' }, { gross_amount: '5e4' }, { order_id: 'other' },
    { currency: 'USD' }, { payment_type: 'gopay' }, { transaction_id: '' }]) {
    assert.throws(() => validateGatewayStatus({ ...status, ...changes }, order))
  }
})

Deno.test('a notification signature alone does not authenticate the payment status', async () => {
  // The integration must always GET the status, even with a correct signature.
  const body = { order_id: order.order_id, status_code: '200', gross_amount: '50000.00', signature_key: '' }
  const digest = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(body.order_id + body.status_code + body.gross_amount + 'test-key'))
  body.signature_key = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  assert.equal(await validSignature({ ...body, transaction_status: 'settlement' }, 'test-key'), true)
  assert.equal(await validSignature({ ...body, transaction_status: 'pending' }, 'test-key'), true)
})

Deno.test('sandbox is default; a malformed environment cannot turn on production', () => {
  assert.equal(configuredEnvironment(undefined), 'sandbox')
  assert.equal(configuredEnvironment('production'), 'production')
  assert.throws(() => configuredEnvironment('prod'))
  assert.equal(validOrderId(order.order_id), true)
  assert.equal(validOrderId('../../status'), false)
})

Deno.test('custom expiry uses GMT+7 without changing the order instant', () => {
  assert.equal(midtransOrderTime('2026-11-19T03:42:20.369666+00:00'), '2026-11-19 10:42:20 +0700')
  assert.equal(midtransOrderTime('2026-11-19T20:00:00Z'), '2026-11-20 03:00:00 +0700')
  assert.equal(midtransOrderTime('2026-11-19T10:42:20+07:00'), '2026-11-19 10:42:20 +0700')
})

Deno.test('provider errors expose only a safe code and explanation, never provider payloads', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = (() => Promise.resolve(new Response(JSON.stringify({
    status_code: '402', status_message: 'sensitive-provider-payload',
    error_messages: ['sensitive-provider-payload'],
  }), { status: 402 }))) as typeof fetch
  try {
    await assert.rejects(() => gatewayRequest('sandbox', 'test-key', '/v2/charge', {}), error => {
      assert.ok(error instanceof MidtransApiError)
      assert.equal(error.gatewayCode, '402')
      assert.equal(error.httpStatus, 402)
      assert.ok(error.message.includes('metode atau layanan pembayaran'))
      assert.ok(!error.message.includes('sensitive-provider-payload'))
      return true
    })
  } finally { globalThis.fetch = originalFetch }
})

Deno.test('production exposes only approved banks and separately enabled QRIS', () => {
  assert.deepEqual(availablePaymentMethods('production', undefined, false), [])
  assert.deepEqual(availablePaymentMethods('production', ' BNI, bri, bni, bsi, attacker ', false), ['bni_va', 'bri_va'])
  assert.deepEqual(availablePaymentMethods('production', 'bni', true), ['qris', 'bni_va'])
  assert.deepEqual(availablePaymentMethods('sandbox', undefined, false), paymentMethods)
  assert.deepEqual(availablePaymentMethods('production', undefined, false, 'seabank_va,dana,shopeepay,credit_card'), ['shopeepay', 'dana', 'seabank_va'])
})

Deno.test('new bank checkouts use Snap and preserve the correct Mandiri method', () => {
  for (const method of ['bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va'] as const) {
    assert.equal(usesHostedCheckout(method), true)
    assert.equal(hostedCheckoutMethod(method), method === 'mandiri_va' ? 'echannel' : method)
    const legacy = { ...order, payment_method: method, midtrans_transaction_id: 'legacy-tx' }
    assert.equal(isSnapOrder(legacy), false)
    assert.equal(statusReference(legacy, 'notification-candidate'), order.order_id)
    const hosted = { ...legacy, checkout_url: 'https://app.midtrans.com/snap/v4/redirection/01234567-89ab-cdef-0123-456789abcdef' }
    assert.equal(isSnapOrder(hosted), true)
    assert.equal(statusReference(hosted), 'legacy-tx')
    assert.equal(statusReference({ ...hosted, midtrans_transaction_id: null }), order.order_id)
    assert.equal(statusReference(hosted, 'notification-candidate'), 'notification-candidate')
    assert.equal(statusReference(hosted, '../../foreign'), null)
    const data = { ...status, payment_type: method === 'mandiri_va' ? 'echannel' : 'bank_transfer', va_numbers: [] }
    assert.equal(validateGatewayStatus(data, hosted).payment_type, data.payment_type)
    assert.throws(() => validateGatewayStatus({ ...data, gross_amount: '1.00' }, hosted))
    assert.throws(() => validateGatewayStatus({ ...data, order_id: 'other' }, hosted))
    assert.throws(() => validateGatewayStatus({ ...data, payment_type: 'gopay' }, hosted))
  }
})

Deno.test('QRIS uses QR-only Snap checkout while legacy direct QRIS keeps its status lookup', async () => {
  assert.equal(usesHostedCheckout('qris'), true)
  assert.equal(hostedCheckoutMethod('qris'), 'other_qris')
  const token = '01234567-89ab-cdef-0123-456789abcdef'
  const checkout_url = `https://app.sandbox.midtrans.com/snap/v4/redirection/${token}`
  const hosted = { ...order, payment_method: 'qris', checkout_url }
  assert.equal(isSnapOrder(hosted), true)
  assert.equal(statusReference(hosted), order.order_id)
  assert.equal(statusReference(hosted, status.transaction_id), status.transaction_id)
  assert.equal(statusReference({ ...hosted, midtrans_transaction_id: 'known-tx' }), 'known-tx')
  assert.equal(statusReference(hosted, '../../foreign'), null)
  assert.equal(validateGatewayStatus(status, hosted).payment_type, 'qris')
  for (const changes of [{ payment_type: 'gopay' }, { payment_type: 'bank_transfer' },
    { gross_amount: '1.00' }, { order_id: 'other' }, { currency: 'USD' }]) {
    assert.throws(() => validateGatewayStatus({ ...status, ...changes }, hosted))
  }
  const legacy = { ...order, payment_method: 'qris', midtrans_transaction_id: 'legacy-tx' }
  assert.equal(isSnapOrder(legacy), false)
  assert.equal(statusReference(legacy, 'notification-candidate'), order.order_id)
  assert.equal(validateGatewayStatus(status, legacy).payment_type, 'qris')
  const originalFetch = globalThis.fetch
  globalThis.fetch = ((url: string | URL | Request, init?: RequestInit) => {
    assert.equal(String(url), 'https://app.sandbox.midtrans.com/snap/v1/transactions')
    const body = JSON.parse(String(init?.body))
    assert.deepEqual(body.enabled_payments, ['other_qris'])
    assert.deepEqual(body.transaction_details, { order_id: order.order_id, gross_amount: order.nominal })
    return Promise.resolve(Response.json({ token, redirect_url: checkout_url }))
  }) as typeof fetch
  try {
    assert.equal(await createSnapCheckout('sandbox', 'test-key', {
      transaction_details: { order_id: order.order_id, gross_amount: order.nominal },
      enabled_payments: [hostedCheckoutMethod('qris')],
    }), checkout_url)
  } finally { globalThis.fetch = originalFetch }
})

Deno.test('Snap methods cannot use direct charge and require matching verified payment types', () => {
  for (const method of ['shopeepay','dana','seabank_va'] as const) {
    assert.equal(usesSnap(method), true)
    assert.throws(() => chargeMethod(method))
    const payment_type = method === 'seabank_va' ? 'bank_transfer' : method
    assert.equal(validateGatewayStatus({ ...status, payment_type }, { ...order, payment_method: method }).payment_type, payment_type)
    assert.throws(() => validateGatewayStatus(status, { ...order, payment_method: method }))
    assert.throws(() => validateGatewayStatus({ ...status, payment_type, gross_amount: '1.00' }, { ...order, payment_method: method }))
    assert.equal(statusReference({ ...order, payment_method: method }), null)
    assert.equal(statusReference({ ...order, payment_method: method }, 'A120240830074017NP16XMU4JTID'), 'A120240830074017NP16XMU4JTID')
    assert.equal(statusReference({ ...order, payment_method: method }, '../../foreign'), null)
    assert.equal(statusReference({ ...order, payment_method: method, midtrans_transaction_id: 'known-tx' }), 'known-tx')
  }
  assert.equal(statusReference({ ...order, payment_method:'qris' }, 'untrusted-id'), order.order_id)
})

Deno.test('Snap redirect is restricted to the matching Midtrans host, path and token', async () => {
  const token = '01234567-89ab-cdef-0123-456789abcdef'
  const redirect = `https://app.sandbox.midtrans.com/snap/v4/redirection/${token}`
  assert.equal(validSnapUrl(redirect, 'sandbox'), true)
  assert.equal(validSnapUrl(redirect, 'production'), false)
  for (const url of [redirect.replace('app.sandbox.midtrans.com','evil.example'), redirect+'?next=https://evil.example', redirect+'#fake', redirect.replace('/snap/v4/redirection/','/anything/'), redirect.replace('https://','https://user:pass@')]) {
    assert.equal(validSnapUrl(url,'sandbox'), false)
  }
  const originalFetch = globalThis.fetch
  globalThis.fetch = ((url: string | URL | Request, init?: RequestInit) => {
    assert.equal(String(url), 'https://app.sandbox.midtrans.com/snap/v1/transactions')
    assert.equal((init?.headers as Record<string,string>).Authorization, 'Basic '+btoa('test-key:'))
    return Promise.resolve(Response.json({ token, redirect_url:redirect }))
  }) as typeof fetch
  try { assert.equal(await createSnapCheckout('sandbox','test-key',{enabled_payments:['dana']}), redirect) }
  finally { globalThis.fetch = originalFetch }
})

Deno.test('Snap status requests send the source header required by DANA and SeaBank', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = ((_url: string | URL | Request, init?: RequestInit) => {
    assert.equal((init?.headers as Record<string,string>)['transaction-source'], 'SNAP_API')
    return Promise.resolve(Response.json({ ...status, payment_type:'dana' }))
  }) as typeof fetch
  try { assert.equal((await gatewayRequest('sandbox','test-key','/v2/A120240830/status',undefined,true)).payment_type,'dana') }
  finally { globalThis.fetch = originalFetch }
})

Deno.test('VA charges select the correct payment product and validate bank references', () => {
  for (const bank of ['bca', 'bni', 'bri', 'permata', 'cimb']) {
    const method = (bank + '_va') as 'bni_va'
    assert.deepEqual(chargeMethod(method), { payment_type: 'bank_transfer', bank_transfer: { bank } })
    const data = { ...status, payment_type: 'bank_transfer', va_numbers: [{ bank, va_number: '123456789012345' }] }
    assert.equal(validateGatewayStatus(data, { ...order, payment_method: method }).payment_type, 'bank_transfer')
    assert.deepEqual(paymentInstructions(data, method), { va_number: '123456789012345', biller_code: null })
    assert.throws(() => validateGatewayStatus({ ...data, va_numbers: [{ bank: 'other', va_number: '123456789012345' }] }, { ...order, payment_method: method }))
    assert.throws(() => validateGatewayStatus(data, { ...order, payment_method: method, va_number: '987654321012345' }))
    assert.throws(() => validateGatewayStatus({ ...data, gross_amount: '1.00' }, { ...order, payment_method: method }))
    assert.throws(() => validateGatewayStatus({ ...data, payment_type: 'qris' }, { ...order, payment_method: method }))
  }
  const permata = { ...status, payment_type: 'bank_transfer', permata_va_number: '8562000087926752' }
  assert.deepEqual(paymentInstructions(permata, 'permata_va'), { va_number: '8562000087926752', biller_code: null })
  assert.throws(() => paymentInstructions({ ...permata, permata_va_number: '<script>' }, 'permata_va'))
  assert.equal(paymentInstructions({ ...status, payment_type: 'bank_transfer' }, 'bni_va'), null)
})

Deno.test('Mandiri requires the company code and payment number, not a bank_transfer payload', () => {
  assert.equal(chargeMethod('mandiri_va').payment_type, 'echannel')
  const data = { ...status, payment_type: 'echannel', bill_key: '778347787706', biller_code: '70012' }
  assert.deepEqual(paymentInstructions(data, 'mandiri_va'), { va_number: '778347787706', biller_code: '70012' })
  assert.equal(validateGatewayStatus(data, { ...order, payment_method: 'mandiri_va' }).payment_type, 'echannel')
  assert.throws(() => paymentInstructions({ ...data, biller_code: undefined }, 'mandiri_va'))
  assert.throws(() => validateGatewayStatus(data, { ...order, payment_method: 'mandiri_va', biller_code: '12345' }))
  assert.throws(() => validateGatewayStatus(data, { ...order, payment_method: 'bni_va' }))
})

Deno.test('QR images are restricted to the matching Midtrans API environment', () => {
  assert.equal(validQrUrl('https://api.midtrans.com/v2/qris/tx/qr-code', 'production'), true)
  assert.equal(validQrUrl('https://api.midtrans.com/v4/qris/tx/qr-code', 'production'), true)
  assert.equal(validQrUrl('https://api.midtrans.com/v40/qris/tx/qr-code', 'production'), false)
  assert.equal(validQrUrl('https://api.sandbox.midtrans.com/v2/qris/tx/qr-code', 'production'), false)
  assert.equal(validQrUrl('https://evil.example/v2/qris/tx/qr-code', 'sandbox'), false)
  assert.equal(validQrUrl('https://user:pass@api.midtrans.com/v2/qris/tx/qr-code', 'production'), false)
  assert.equal(qrUrl({ ...status, actions: [
    { name: 'generate-qr-code', url: 'https://api.sandbox.midtrans.com/v2/qris/tx/qr-code' },
    { name: 'generate-qr-code-v2', url: 'https://api.sandbox.midtrans.com/v4/qris/tx/qr-code' },
  ] }, 'sandbox'), 'https://api.sandbox.midtrans.com/v4/qris/tx/qr-code')
})

Deno.test('gateway requests retrieve authoritative status and never send keys to a different host', async () => {
  const originalFetch = globalThis.fetch
  let calls = 0
  globalThis.fetch = ((url: string | URL | Request, init?: RequestInit) => {
    calls++
    assert.equal(String(url), `https://api.sandbox.midtrans.com/v2/${order.order_id}/status`)
    assert.equal(init?.method, 'GET')
    assert.equal((init?.headers as Record<string, string>).Authorization, 'Basic ' + btoa('test-key:'))
    return Promise.resolve(new Response(JSON.stringify(status), { status: 200 }))
  }) as typeof fetch
  try {
    assert.equal((await gatewayRequest('sandbox', 'test-key', `/v2/${order.order_id}/status`)).transaction_status, 'settlement')
    assert.equal(calls, 1)
  } finally { globalThis.fetch = originalFetch }
})

