'use client'

import { useEffect, useState } from 'react'
import { MessageCircle, RefreshCw } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { accessLabels, type AccessLevel } from '../lib/membership'

type Group = { id: number; nama: string; deskripsi: string | null; link: string | null; akses_min: AccessLevel; aktif: boolean; urutan: number }
const linkPattern = /^https:\/\/(chat\.whatsapp\.com\/[A-Za-z0-9]{10,40}|whatsapp\.com\/channel\/[A-Za-z0-9]{10,40})$/

/** Admin: WhatsApp group links, each shown in the student dashboard to accounts at or above its level. */
export function WhatsAppGroupSettings() {
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null)
  const [saving, setSaving] = useState<number | null>(null)

  useEffect(() => {
    void supabase.from('grup_whatsapp').select('*').order('urutan').then(({ data }) => setGroups((data ?? []) as Group[]))
  }, [])

  const change = (id: number, patch: Partial<Group>) => setGroups(list => list?.map(g => g.id === id ? { ...g, ...patch } : g) ?? null)

  async function save(group: Group) {
    const link = group.link?.trim() || null
    if (link && !linkPattern.test(link)) { setMessage({ error: true, text: `Link "${group.nama}" harus diawali https://chat.whatsapp.com/ atau https://whatsapp.com/channel/` }); return }
    if (group.aktif && !link) { setMessage({ error: true, text: `Isi link "${group.nama}" sebelum mengaktifkannya.` }); return }
    setSaving(group.id); setMessage(null)
    const { error } = await supabase.from('grup_whatsapp').update({
      nama: group.nama.trim(), deskripsi: group.deskripsi?.trim() || null, link, akses_min: group.akses_min, aktif: group.aktif,
    }).eq('id', group.id)
    setSaving(null)
    setMessage(error ? { error: true, text: 'Gagal menyimpan. Periksa isian.' } : { error: false, text: `"${group.nama}" disimpan.` })
  }

  async function add() {
    const { data, error } = await supabase.from('grup_whatsapp')
      .insert({ nama: 'Grup baru', akses_min: 'gratis', aktif: false, urutan: (groups?.length ?? 0) + 1 }).select('*').single()
    if (!error && data) setGroups(list => [...(list ?? []), data as Group])
  }

  return (
    <section className="max-w-3xl">
      <h2 className="text-xl font-black">Grup WhatsApp</h2>
      <p className="mt-1 text-sm text-gray-600">Link grup tampil di dashboard siswa sesuai level akses. Link tidak tampil di halaman publik.</p>
      {message && <p className="atlas-notice mt-4" data-error={message.error} role={message.error ? 'alert' : 'status'}>{message.text}</p>}
      {groups === null ? <p className="mt-4 text-sm text-gray-600">Memuat…</p> : (
        <div className="mt-5 grid gap-4">
          {groups.map(group => (
            <fieldset key={group.id} className="atlas-card grid gap-3 p-4 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-semibold">Nama grup
                <input className="atlas-field" value={group.nama} maxLength={80} onChange={e => change(group.id, { nama: e.target.value })} />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Untuk akses minimal
                <select className="atlas-field" value={group.akses_min} onChange={e => change(group.id, { akses_min: e.target.value as AccessLevel })}>
                  {(Object.keys(accessLabels) as AccessLevel[]).map(level => <option key={level} value={level}>{accessLabels[level]} ke atas</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-semibold sm:col-span-2">Link undangan
                <input className="atlas-field" value={group.link ?? ''} placeholder="https://chat.whatsapp.com/…" onChange={e => change(group.id, { link: e.target.value })} />
              </label>
              <label className="grid gap-1 text-sm font-semibold sm:col-span-2">Deskripsi singkat
                <input className="atlas-field" value={group.deskripsi ?? ''} maxLength={200} onChange={e => change(group.id, { deskripsi: e.target.value })} />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" checked={group.aktif} onChange={e => change(group.id, { aktif: e.target.checked })} /> Tampilkan ke siswa
                </label>
                <button type="button" className="atlas-button atlas-button--primary" disabled={saving === group.id} onClick={() => void save(group)}>
                  {saving === group.id ? 'Menyimpan…' : 'Simpan'}
                </button>
              </div>
            </fieldset>
          ))}
          <button type="button" className="atlas-button justify-self-start" onClick={() => void add()}>+ Tambah grup</button>
        </div>
      )}
    </section>
  )
}

type FollowUp = { segmen: 'pembayaran' | 'tersimpan' | 'belum_mulai'; user_id: string; nama: string | null; email: string | null; nomor_hp: string | null; detail: string; waktu: string }
const segments: { key: FollowUp['segmen']; title: string; hint: string; message: (nama: string, detail: string) => string }[] = [
  { key: 'pembayaran', title: 'Pembayaran belum selesai', hint: '30 hari terakhir, belum ada pembayaran lunas setelahnya.',
    message: (nama, detail) => `Halo ${nama}, kami lihat pembayaran paket OSNGEO.id kamu (${detail.split(' · ')[0]}) belum selesai. Butuh bantuan? Kamu bisa lanjutkan di osngeo.id/dashboard?tab=paket` },
  { key: 'tersimpan', title: 'Tryout tersimpan, belum dilanjutkan', hint: 'Disimpan lebih dari 2 hari lalu.',
    message: nama => `Halo ${nama}! Tryout kamu di OSNGEO.id masih tersimpan dan waktunya berhenti. Yuk lanjutkan: osngeo.id/dashboard?tab=tryout` },
  { key: 'belum_mulai', title: 'Daftar tapi belum mulai', hint: 'Akun 90 hari terakhir tanpa satu pun hasil.',
    message: nama => `Halo ${nama}! Akun OSNGEO.id kamu sudah aktif. Coba tryout OSN-K gratis + pembahasannya di osngeo.id/dashboard, cuma butuh login. Semangat persiapan OSN!` },
]

function waLink(phone: string | null, text: string) {
  if (!phone) return null
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = '62' + digits.slice(1)
  if (digits.length < 9) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

/** Admin: who to remind (unfinished payments, saved tryouts, sign-ups that never started) with one-tap WhatsApp messages. */
export function FollowUpList() {
  const [rows, setRows] = useState<FollowUp[] | null>(null)
  const [error, setError] = useState('')
  const fetchRows = async () => {
    const { data, error } = await supabase.rpc('admin_follow_up')
    setError(error ? 'Daftar belum dapat dimuat.' : '')
    setRows((data ?? []) as FollowUp[])
  }
  const load = () => { setRows(null); void fetchRows() }
  useEffect(() => { void supabase.rpc('admin_follow_up').then(({ data, error }) => {
    setError(error ? 'Daftar belum dapat dimuat.' : '')
    setRows((data ?? []) as FollowUp[])
  }) }, [])

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Follow-up siswa</h2>
          <p className="mt-1 text-sm text-gray-600">Ingatkan siswa lewat WhatsApp dengan pesan yang sudah disiapkan. Siswa tanpa nomor HP hanya ditampilkan emailnya.</p>
        </div>
        <button type="button" className="atlas-button" onClick={load}><RefreshCw size={15} aria-hidden="true" /> Muat ulang</button>
      </div>
      {error && <p className="atlas-notice mt-4" data-error="true" role="alert">{error}</p>}
      {rows === null ? <p className="mt-4 text-sm text-gray-600">Memuat…</p> : segments.map(segment => {
        const list = rows.filter(row => row.segmen === segment.key)
        return (
          <div key={segment.key} className="mt-6">
            <h3 className="font-bold">{segment.title} <span className="text-sm font-normal text-gray-500">· {list.length} siswa · {segment.hint}</span></h3>
            {list.length ? (
              <div className="atlas-card mt-2 overflow-x-auto">
                <table className="classroom-table">
                  <thead><tr><th>Siswa</th><th>Keterangan</th><th>Waktu</th><th aria-label="Aksi" /></tr></thead>
                  <tbody>
                    {list.map(row => {
                      const nama = row.nama?.trim().split(/\s+/)[0] || 'kak'
                      const link = waLink(row.nomor_hp, segment.message(nama, row.detail))
                      return (
                        <tr key={segment.key + row.user_id}>
                          <td><strong>{row.nama || '—'}</strong><span className="block text-xs text-gray-500">{row.email}</span></td>
                          <td className="text-sm">{row.detail}</td>
                          <td className="whitespace-nowrap text-sm">{new Date(row.waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</td>
                          <td>{link ? <a className="atlas-button classroom-reset" href={link} target="_blank" rel="noreferrer"><MessageCircle size={14} aria-hidden="true" /> Kirim WA</a>
                            : <span className="text-xs text-gray-400">Tanpa no. HP</span>}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : <p className="mt-2 text-sm text-gray-500">Tidak ada.</p>}
          </div>
        )
      })}
    </section>
  )
}
