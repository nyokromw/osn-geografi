import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

// ---------------------------------------------------------------- motion language
// One easing out (decelerate), one in. Base unit 0.4s. Overshoot ≤ 3%. Crossfades only.
const W = 1080, H = 1920, O = 0.4, DUR = 49.2
const C = { deep: 0x07110e, forest: 0x1d4138, leaf: 0x628775, mint: 0xcadcd0, clay: 0xe0794f, cream: 0xfffefa, ok: 0x5fbf7f, bad: 0xd9534f }
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const easeOut = x => 1 - Math.pow(1 - cl(x), 4)          // signature curve
const easeInOut = x => { x = cl(x); return x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2 }
const lerp = (a, b, k) => a + (b - a) * k
const T = x => x + O
// window alpha: fade in 0.4s around a, fade out 0.4s around b
const win = (t, a, b) => easeInOut((t - (a - 0.2)) / 0.4) * (1 - easeInOut((t - (b - 0.2)) / 0.4))

// ---------------------------------------------------------------- shots (video time)
const S = {
  hook: [0, T(4.0)], logo: [T(4.0), T(7.56)], stats: [T(7.56), T(14.32)], save: [T(14.32), T(18.48)],
  rank: [T(18.48), T(21.2)], drill: [T(21.2), T(26.84)], video: [T(26.84), T(30.08)], free: [T(30.08), T(32.92)],
  pack: [T(32.92), T(37.63)], price: [T(37.63), T(42.2)], end: [T(42.2), DUR + 1],
}

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(1); renderer.setSize(W, H)
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0
renderer.outputColorSpace = THREE.SRGBColorSpace
document.body.prepend(renderer.domElement)
const scene = new THREE.Scene(); scene.background = new THREE.Color(C.deep)
scene.fog = new THREE.FogExp2(C.deep, 0.035)
const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 200)
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })
const composer = new EffectComposer(renderer, rt)
composer.addPass(new RenderPass(scene, camera))
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.45, 0.45, 0.92); composer.addPass(bloom)
composer.addPass(new OutputPass())

scene.add(new THREE.HemisphereLight(0xcfe8dc, 0x0b1a15, 0.9))
const key = new THREE.DirectionalLight(0xfff1e0, 1.7); key.position.set(-4, 3, 6); scene.add(key)
const rim = new THREE.DirectionalLight(0xf0a27e, 1.6); rim.position.set(5, 2, -4); scene.add(rim)

// ---------------------------------------------------------------- fonts & canvas textures
await Promise.all([new FontFace('S', 'url(dm-sans.woff2)', { weight: '100 1000' }).load().then(f => document.fonts.add(f)),
  new FontFace('I', 'url(instrument-serif-italic.woff2)', { style: 'italic' }).load().then(f => document.fonts.add(f))])
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
const hex = n => '#' + n.toString(16).padStart(6, '0')

// ---------------------------------------------------------------- globe
const land = await (await fetch('land.json')).json()
const earthTex = tex(4096, 2048, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#0d2a23'); grd.addColorStop(.5, '#123a30'); grd.addColorStop(1, '#0d2a23')
  g.fillStyle = grd; g.fillRect(0, 0, w, h)
  const P = ([lon, lat]) => [(lon + 180) / 360 * w, (90 - lat) / 180 * h]
  for (const f of land) {
    const id = f.id === '360'
    g.fillStyle = id ? '#e0794f' : '#5f8a76'; g.strokeStyle = id ? '#ffb48f' : '#86ad98'; g.lineWidth = id ? 3 : 1.2
    for (const poly of f.g) { g.beginPath()
      for (const ring of poly) { let prev = null
        ring.forEach((p, i) => { const q = P(p); if (i === 0 || (prev && Math.abs(q[0] - prev[0]) > w / 2)) g.moveTo(...q); else g.lineTo(...q); prev = q }) }
      g.fill('evenodd'); g.stroke() }
  }
  g.strokeStyle = 'rgba(255,254,250,.10)'; g.lineWidth = 2
  for (let lo = -180; lo <= 180; lo += 15) { g.beginPath(); g.moveTo(P([lo, 90])[0], 0); g.lineTo(P([lo, 90])[0], h); g.stroke() }
  for (let la = -75; la <= 75; la += 15) { g.beginPath(); g.moveTo(0, P([0, la])[1]); g.lineTo(w, P([0, la])[1]); g.stroke() }
})
const emissTex = tex(2048, 1024, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h)
  const P = ([lon, lat]) => [(lon + 180) / 360 * w, (90 - lat) / 180 * h]; g.fillStyle = '#e0794f'
  for (const f of land.filter(f => f.id === '360')) for (const poly of f.g) { g.beginPath(); for (const ring of poly) ring.forEach((p, i) => i ? g.lineTo(...P(p)) : g.moveTo(...P(p))); g.fill() } })
const globeTilt = new THREE.Group(), globeSpin = new THREE.Group(), globeRoot = new THREE.Group()
globeRoot.add(globeTilt); globeTilt.add(globeSpin); scene.add(globeRoot)
const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), new THREE.MeshStandardMaterial({ map: earthTex, roughness: .85, metalness: 0, emissive: 0xffffff, emissiveMap: emissTex, emissiveIntensity: .9 }))
globeSpin.add(earth)
const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.12, 96, 72), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uC: { value: new THREE.Color(0x7fd1b0) }, uA: { value: 1 } },
  vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`,
  fragmentShader: `uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vP; void main(){ float f=pow(clamp(1.0-dot(normalize(-vP),-vN),0.,1.),4.0); gl_FragColor=vec4(uC*f*1.6, f*uA); }` }))
globeRoot.add(atmo)
// lat/lon of a point on the default three sphere mapping
const ll2v = (lon, lat, r = 1) => { const phi = (lon + 180) / 360 * Math.PI * 2, th = (90 - lat) / 180 * Math.PI
  return new THREE.Vector3(-Math.cos(phi) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(phi) * Math.sin(th) * r) }
const faceRot = (lon, lat) => { const p = ll2v(lon, lat); const ry = Math.atan2(-p.x, p.z); const z2 = -p.x * Math.sin(ry) + p.z * Math.cos(ry); return [ry, Math.atan2(p.y, z2)] }
const [RY_ID, RX_ID] = faceRot(118, -2)
// city pins (provincial capitals approx) glow on Indonesia
const pins = new THREE.Group(); globeSpin.add(pins)
for (const [lo, la] of [[106.8, -6.2], [110.4, -7.0], [112.7, -7.25], [98.7, 3.6], [100.4, -0.9], [104.8, -2.98], [116.8, -1.27], [119.4, -5.15], [124.8, 1.47], [128.2, -3.7], [140.7, -2.53], [115.2, -8.65], [123.6, -10.2], [109.3, -0.03], [114.6, -3.3]]) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(.009, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd2b8 })); m.position.copy(ll2v(lo, la, 1.004)); pins.add(m) }

// stars
{ const n = 2400, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); let s = 7
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, d = 40 + r() * 60; p.set([Math.sqrt(1 - u * u) * Math.cos(a) * d, u * d, Math.sqrt(1 - u * u) * Math.sin(a) * d], i * 3) }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3))
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfe8dc, size: .12, sizeAttenuation: true, transparent: true, opacity: .7, fog: false }))) }

// ---------------------------------------------------------------- 3D card helper (real thickness)
function card(w, h, draw, { depth = .06, side = C.forest, scale = 512 } = {}) {
  const t = tex(Math.round(w * scale), Math.round(h * scale), draw)
  const front = new THREE.MeshStandardMaterial({ map: t, roughness: .45, metalness: .05, transparent: true })
  const sm = new THREE.MeshStandardMaterial({ color: side, roughness: .6, transparent: true })
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), [sm, sm, sm, sm, front, sm]); return m }
const face = (bg, border) => (g, w, h) => { rr(g, 0, 0, w, h, Math.min(w, h) * .12); g.fillStyle = bg; g.fill(); if (border) { g.lineWidth = Math.min(w, h) * .025; g.strokeStyle = border; g.stroke() } }
function setAlpha(obj, a) { obj.visible = a > 0.002; obj.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { if (m.userData.base === undefined) m.userData.base = m.opacity ?? 1; m.transparent = true; m.opacity = m.userData.base * a } }) }

// stats cards
const statCards = [['3.600', 'soal berpembahasan'], ['39', 'paket tryout'], ['Prediksi', 'OSN 2027']].map(([n, l], i) => {
  const c = card(1.5, 1.0, (g, w, h) => { face(i === 2 ? '#e0794f' : '#fffefa')(g, w, h)
    g.fillStyle = i === 2 ? '#14251f' : '#1d4138'; g.textAlign = 'center'; g.font = `900 ${n.length > 5 ? 150 : 230}px S`; g.fillText(n, w / 2, h * .56)
    g.font = '700 62px S'; g.fillStyle = i === 2 ? '#14251f' : '#396957'; g.fillText(l, w / 2, h * .82) }); scene.add(c); return c })
// save ring
const ringGroup = new THREE.Group(); scene.add(ringGroup)
const ringBase = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 24, 160), new THREE.MeshStandardMaterial({ color: 0x23453b, roughness: .5 })); ringGroup.add(ringBase)
const ringFill = new THREE.Mesh(new THREE.TorusGeometry(1, .085, 24, 160, .01), new THREE.MeshStandardMaterial({ color: C.clay, emissive: C.clay, emissiveIntensity: .5, roughness: .35 })); ringGroup.add(ringFill)
const pauseIcon = new THREE.Group(); ringGroup.add(pauseIcon)
for (const x of [-.18, .18]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.18, .62, .12), new THREE.MeshStandardMaterial({ color: C.cream, roughness: .4 })); b.position.x = x; pauseIcon.add(b) }
const triShape = new THREE.Shape(); triShape.moveTo(-.22, -.34); triShape.lineTo(.36, 0); triShape.lineTo(-.22, .34); triShape.closePath()
const playIcon = new THREE.Mesh(new THREE.ExtrudeGeometry(triShape, { depth: .12, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3 }), new THREE.MeshStandardMaterial({ color: C.cream, roughness: .4 }))
playIcon.position.z = -.06; ringGroup.add(playIcon)
// podium
const podium = new THREE.Group(); scene.add(podium)
const podDefs = [[-1.15, 1.1, '2'], [0, 1.6, '1'], [1.15, .8, '3']].map(([x, h, n]) => {
  const g = new THREE.Group(); g.position.x = x; podium.add(g)
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1, 1.05), new THREE.MeshStandardMaterial({ color: n === '1' ? C.clay : 0x2b5a4d, roughness: .45, metalness: .1 })); g.add(body)
  const lbl = card(.7, .7, (gg, w, hh) => { gg.fillStyle = 'rgba(0,0,0,0)'; gg.clearRect(0, 0, w, hh); gg.fillStyle = '#fffefa'; gg.font = '900 300px S'; gg.textAlign = 'center'; gg.fillText(n, w / 2, hh * .78) }, { depth: .001 })
  lbl.material.forEach(m => m.opacity = 0); lbl.material[4].opacity = 1; g.add(lbl)
  return { g, body, lbl, h } })
const trophy = new THREE.Group(); podium.add(trophy)
{ const gold = new THREE.MeshStandardMaterial({ color: 0xf2c46b, metalness: .9, roughness: .25, emissive: 0x4a3410, emissiveIntensity: .3 })
  const cup = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.05, 0], [.06, .05], [.03, .12], [.03, .22], [.18, .3], [.24, .55], [.26, .62], [0, .62]].map(([x, y]) => new THREE.Vector2(x, y)), 48), gold)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.16, .18, .06, 40), gold); base.position.y = .03; trophy.add(cup, base) }
// drill spiral cards
const NQ = 48
const qGeo = new THREE.BoxGeometry(.42, .28, .02)
const qMat = new THREE.MeshStandardMaterial({ roughness: .4, metalness: .05, transparent: true, emissive: 0xffffff, emissiveIntensity: .12 })
const qMesh = new THREE.InstancedMesh(qGeo, qMat, NQ); scene.add(qMesh)
const qBad = new THREE.Color(C.bad), qOk = new THREE.Color(C.ok), dummy = new THREE.Object3D(), col = new THREE.Color()
for (let i = 0; i < NQ; i++) qMesh.setColorAt(i, qBad)
// video wall
const vidTex = tex(512, 288, (g, w, h) => { const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#244e43'); grd.addColorStop(1, '#0f2a22'); g.fillStyle = grd; g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(255,254,250,.12)'; g.lineWidth = 3; for (let r = 30; r < 600; r += 34) { g.beginPath(); g.ellipse(w * .78, h * .2, r * 1.3, r, 0, 0, 7); g.stroke() }
  g.fillStyle = '#e0794f'; g.beginPath(); g.arc(w / 2, h / 2, 52, 0, 7); g.fill(); g.fillStyle = '#14251f'; g.beginPath(); g.moveTo(w / 2 - 16, h / 2 - 26); g.lineTo(w / 2 + 28, h / 2); g.lineTo(w / 2 - 16, h / 2 + 26); g.fill()
  g.fillStyle = 'rgba(255,254,250,.8)'; rr(g, 30, h - 54, 230, 18, 9); g.fill(); g.fillStyle = 'rgba(255,254,250,.4)'; rr(g, 30, h - 28, 150, 14, 7); g.fill() })
const vidMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.64, .36, .02), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new THREE.MeshStandardMaterial({ map: vidTex, roughness: .35, emissive: 0xffffff, emissiveMap: vidTex, emissiveIntensity: .35, transparent: true }) : new THREE.MeshStandardMaterial({ color: 0x0f2a22, transparent: true })), 32)
scene.add(vidMesh)
// gratis particle burst
const NP = 900
const pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3), pVel = []
{ let s = 3; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); const pal = [C.clay, C.cream, 0xf2c46b, C.mint, C.ok]
  for (let i = 0; i < NP; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, sp = 2.2 + r() * 4.5; pVel.push([Math.sqrt(1 - u * u) * Math.cos(a) * sp, u * sp * .8 + 1.2, Math.sqrt(1 - u * u) * Math.sin(a) * sp * .6, r()])
    col.setHex(pal[i % pal.length]); pCol.set([col.r, col.g, col.b], i * 3) } }
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3))
const burst = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .07, vertexColors: true, transparent: true, depthWrite: false, fog: false })); scene.add(burst)
// free pack cards & price card
const packCards = [['Tryout pertama', '1 paket OSN-K + pembahasan'], ['Latihan pendalaman', 'per bab, dengan pembahasan'], ['Grup WhatsApp', 'belajar bareng']].map(([a, b]) => {
  const c = card(2.6, .62, (g, w, h) => { face('#fffefa')(g, w, h); g.fillStyle = '#5fbf7f'; g.beginPath(); g.arc(h * .5, h / 2, h * .3, 0, 7); g.fill()
    g.strokeStyle = '#14251f'; g.lineWidth = h * .06; g.lineCap = 'round'; g.beginPath(); g.moveTo(h * .37, h * .5); g.lineTo(h * .47, h * .6); g.lineTo(h * .65, h * .4); g.stroke()
    g.fillStyle = '#14251f'; g.font = `850 ${h * .3}px S`; g.fillText(a, h * .95, h * .48); g.fillStyle = '#396957'; g.font = `600 ${h * .19}px S`; g.fillText(b, h * .95, h * .76) }); scene.add(c); return c })
const priceCard = card(2.4, 1.5, (g, w, h) => { face('#e0794f')(g, w, h); g.textAlign = 'center'; g.fillStyle = '#14251f'
  g.font = '800 64px S'; g.fillText('PAKET MULAI', w / 2, h * .26); g.font = '900 250px S'; g.fillText('Rp19rb', w / 2, h * .62)
  g.font = '700 62px S'; g.fillText('sekali bayar · 1 tahun', w / 2, h * .85) }); scene.add(priceCard)

// ---------------------------------------------------------------- camera / globe keyframes  [t, camPos, camTarget, globePos, globeScale]
const K = [
  [0, [0, -.3, 9.5], [0, 0, 0], [0, 0, 0], 1],
  [S.hook[1] - .4, [0, -.2, 6.8], [0, 0, 0], [0, 0, 0], 1],
  [S.logo[0] + 2.6, [0, -.05, 3.15], [0, -.05, 0], [0, 0, 0], 1],
  [S.stats[0] + .2, [0, .9, 8], [0, .9, 0], [0, -2.15, -.5], 1.35],
  [S.stats[1], [0, .9, 7.6], [0, .9, 0], [0, -2.15, -.5], 1.35],
  [S.save[0] + .6, [0, .8, 7], [0, .8, 0], [0, -3.0, -1.5], 2.0],
  [S.video[1], [0, .8, 6.6], [0, .8, 0], [0, -3.0, -1.5], 2.0],
  [S.free[0] + .9, [0, .3, 9.5], [0, .3, 0], [0, -.4, -1], 1.2],
  [S.free[1], [0, .3, 9], [0, .3, 0], [0, -.4, -1], 1.2],
  [S.pack[0] + .6, [0, .8, 7], [0, .8, 0], [0, -3.0, -1.5], 2.0],
  [S.price[1], [0, .8, 6.6], [0, .8, 0], [0, -3.0, -1.5], 2.0],
  [S.end[0] + 1.2, [0, -.6, 7.6], [0, -.6, 0], [0, -1.6, 0], 1.25],
  [DUR + 1, [0, -.6, 7.2], [0, -.6, 0], [0, -1.6, 0], 1.25],
]
const v3 = a => new THREE.Vector3(...a)
function keyAt(t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++
  const [a, b] = [K[i], K[i + 1]]; const k = easeInOut((t - a[0]) / (b[0] - a[0]))
  return { cam: v3(a[1]).lerp(v3(b[1]), k), tgt: v3(a[2]).lerp(v3(b[2]), k), gp: v3(a[3]).lerp(v3(b[3]), k), gs: lerp(a[4], b[4], k) } }

// ---------------------------------------------------------------- per-frame state
function frame3d(t) {
  const k = keyAt(t); camera.position.copy(k.cam); camera.lookAt(k.tgt)
  globeRoot.position.copy(k.gp); globeRoot.scale.setScalar(k.gs)
  // globe: spin from Atlantic toward Indonesia during hook, then hold near it and drift
  const toId = easeInOut((t - .3) / (S.logo[0] + 1.5)); const drift = t * .02
  globeSpin.rotation.y = lerp(RY_ID + 2.4, RY_ID, toId) + drift * (1 - toId) + (t > S.stats[0] ? (t - S.stats[0]) * .012 : 0)
  globeTilt.rotation.x = lerp(.25, RX_ID, toId)
  earth.material.emissiveIntensity = .55 + .35 * Math.sin(t * 2.2) ** 2
  pins.visible = t > 2
  // stats cards orbit in, one per word
  const st = [T(7.56), T(9.64), T(11.96)]
  statCards.forEach((c, i) => { const a = win(t, st[i], S.stats[1]); const p = easeOut((t - st[i]) / .8)
    const X = [-.42, .42, -.15][i], Y = [1.6, .7, -.2][i], sway = Math.sin((t - S.stats[0]) * .6 + i) * .06
    c.position.set(X + (1 - p) * (i % 2 ? 2 : -2), Y + sway * .5, (1 - p) * -1.5)
    c.rotation.set(-.04, (i % 2 ? -.22 : .22) + sway + (1 - p) * (i % 2 ? -1 : 1), 0); c.scale.setScalar(.72 * (.9 + .1 * p)); setAlpha(c, a * p) })
  // save ring: fills to 62%, pauses, then resumes
  { const a = win(t, S.save[0], S.save[1]); setAlpha(ringGroup, a)
    const f1 = easeOut((t - S.save[0]) / 1.3) * .62, f2 = easeInOut((t - T(16.6)) / 1.4) * .38
    ringFill.geometry.dispose(); ringFill.geometry = new THREE.TorusGeometry(1, .085, 24, 160, Math.max(.01, (f1 + f2) * Math.PI * 2))
    ringGroup.position.set(0, 1.45, 0); ringGroup.scale.setScalar(.82); ringGroup.rotation.set(Math.sin(t * .6) * .12, Math.sin(t * .4) * .25, 0); ringFill.rotation.z = Math.PI / 2
    const paused = t > T(15.52) && t < T(16.6); pauseIcon.visible = paused; playIcon.visible = !paused
    const pop = paused ? easeOut((t - T(15.52)) / .4) : easeOut((t - T(16.6)) / .4); (paused ? pauseIcon : playIcon).scale.setScalar(.8 + .2 * pop) }
  // podium rises; #1 lands on "PERINGKAT"
  { const a = win(t, S.rank[0], S.rank[1]); setAlpha(podium, a); podium.position.set(0, .35, 0); podium.scale.setScalar(.62); podium.rotation.y = Math.sin((t - S.rank[0]) * .5) * .35 - .15
    podDefs.forEach((d, i) => { const p = easeOut((t - S.rank[0] - [0.25, .55, 0.05][i]) / 1.0); const h = .05 + d.h * p
      d.body.scale.y = h; d.body.position.y = h / 2; d.lbl.position.set(0, h * .55, .53) })
    const tp = easeOut((t - T(20.28)) / .6); trophy.position.set(0, .05 + 1.6 * easeOut((t - S.rank[0] - .55) / 1) + .25 * (1 - tp), 0); trophy.scale.setScalar(1.4 * tp); trophy.rotation.y = t * 1.2 }
  // drill spiral: wrong (red) cards loop around and come back green
  { const a = win(t, S.drill[0], S.drill[1]); qMesh.visible = a > .002; qMat.opacity = a
    const lt = t - S.drill[0]; const turnGreen = T(24.16)
    for (let i = 0; i < NQ; i++) { const u = i / NQ; const ang = u * Math.PI * 6 + lt * 1.4; const r = .3 + u * .95; const y = 1.35 + (u - .5) * 2.2 + Math.sin(lt * 1.3 + i) * .03
      dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r * .7); dummy.rotation.set(.2, -ang + Math.PI / 2, Math.sin(lt + i) * .2)
      const sp = easeOut((lt - u * 1.1) / .6); dummy.scale.setScalar(sp * .72); dummy.updateMatrix(); qMesh.setMatrixAt(i, dummy.matrix)
      const g = easeInOut((t - turnGreen - (1 - u) * 1.6) / .5); col.copy(qBad).lerp(qOk, g); qMesh.setColorAt(i, col) }
    qMesh.instanceMatrix.needsUpdate = true; qMesh.instanceColor.needsUpdate = true }
  // video wall 8x4, curved, tiles land in a cascade
  { const a = win(t, S.video[0], S.video[1]); vidMesh.visible = a > .002; vidMesh.material.forEach(m => m.opacity = a)
    for (let i = 0; i < 32; i++) { const cx = i % 4, cy = Math.floor(i / 4); const p = easeOut((t - S.video[0] - i * .035) / .7)
      const ang = (cx - 1.5) * .2; dummy.position.set(Math.sin(ang) * 2.4, 2.95 - cy * .3 + (1 - p) * .6, Math.cos(ang) * 2.4 - 2.4 - (1 - p) * 1.5)
      dummy.rotation.set(0, -ang, 0); dummy.scale.setScalar((.2 + .8 * p) * .6); dummy.updateMatrix(); vidMesh.setMatrixAt(i, dummy.matrix) }
    vidMesh.instanceMatrix.needsUpdate = true; vidMesh.position.y = -.4 }
  // the one "wow": particle burst on GRATIS
  { const t0 = T(31.68), lt = t - t0; burst.visible = lt > 0 && lt < 3.2
    if (burst.visible) { for (let i = 0; i < NP; i++) { const [vx, vy, vz, d] = pVel[i]; const tt = Math.max(0, lt - d * .08); const drag = (1 - Math.exp(-tt * 2.2)) / 2.2
        pPos.set([vx * drag, .4 + vy * drag - 1.1 * tt * tt * .5, vz * drag], i * 3) }
      pGeo.attributes.position.needsUpdate = true; burst.material.opacity = 1 - cl((lt - 2.2) / 1); burst.material.size = .07 * (1 + .4 * Math.exp(-lt * 3)) } }
  // free pack cards
  { const st2 = [T(33.36), T(34.36), T(35.96)]
    packCards.forEach((c, i) => { const a = win(t, st2[i], S.pack[1]); const p = easeOut((t - st2[i]) / .8)
      c.position.set((1 - p) * -3, 1.55 - i * .66, (1 - p) * -1); c.scale.setScalar(.82); c.rotation.set(0, (1 - p) * .9 + Math.sin(t * .7 + i) * .05, 0); setAlpha(c, a) }) }
  // price card flips in on "19 ribu"
  { const a = win(t, T(38.64), S.price[1]); const p = easeOut((t - T(38.64)) / 1.0); setAlpha(priceCard, a)
    priceCard.position.set(0, 1.1, 0); priceCard.rotation.set(-.08 + Math.sin(t * .8) * .04, (1 - p) * Math.PI * .9 + Math.sin(t * .6) * .12, 0) }
  atmo.material.uniforms.uA.value = 1
}

// ---------------------------------------------------------------- overlay (typography)
const ov = document.getElementById('ov')
const words = (await (await fetch('words_b.json')).json()).map(([w, a, b]) => [w, a + O, b + O])
const enter = (t, t0, dist = 28) => { const p = easeOut((t - t0) / .5); return `opacity:${p};transform:translateY(${(1 - p) * dist}px)` }
const fadeWin = (t, a, b) => `opacity:${win(t, a, b)}`
function title(t, s, kick, html, { top = 230, size = 96, t0 } = {}) { t0 = t0 ?? s[0]
  return `<div class="a" style="left:80px;right:80px;top:${top}px;text-align:center;${fadeWin(t, s[0], s[1])}">
   ${kick ? `<div class="kick" style="${enter(t, t0)}">${kick}</div>` : ''}<div class="h" style="font-size:${size}px;margin-top:18px;${enter(t, t0 + .06)}">${html}</div></div>` }
function caption(t) { if (t > S.end[0]) return ''
  const i = words.findIndex(w => t >= w[1] - .05 && t < w[2] + .3); if (i < 0) return ''
  const st = Math.max(0, i - (i % 5)), ch = words.slice(st, st + 5)
  return `<div class="a cap">${ch.map((w, k) => st + k === i ? `<b>${w[0]}</b>` : w[0]).join(' ')}</div>` }
function overlay(t) { let o = ''
  // brand mark, quiet, always present except hook start/end card
  const bA = cl((t - S.logo[0]) / .4) * (1 - cl((t - S.end[0] + .2) / .4))
  o += `<div class="a" style="left:0;right:0;top:110px;display:flex;justify-content:center;opacity:${bA}"><div style="display:flex;align-items:center;gap:14px"><img src="logo-mark.svg" style="width:52px;height:52px;border-radius:13px"><span style="font-weight:850;font-size:34px;letter-spacing:-.03em">OSNGEO<span style="color:#f0a27e">.id</span></span></div></div>`
  // hook
  if (t < S.hook[1] + .3) { const L = [['Mau lolos', T(.08)], ['OSN Geografi', T(1.04)], ['<em>2027?</em>', T(1.52)]]
    o += `<div class="a" style="left:60px;right:60px;top:300px;text-align:center;${fadeWin(t, -1, S.hook[1])}">` + L.map(([w, s], i) => `<div class="h" style="font-size:${i === 2 ? 170 : 104}px;${enter(t, s, 40)}">${w}</div>`).join('') + `</div>` }
  if (t > S.logo[0] - .3 && t < S.logo[1] + .3) o += title(t, S.logo, 'Platform latihan OSN Geografi', 'Fitur baru,<br><em>makin lengkap.</em>', { top: 300, size: 104 })
  if (t > S.stats[0] - .3 && t < S.stats[1] + .3) o += title(t, S.stats, 'Bank soal', 'Semua soal <em>ada pembahasannya</em>', { top: 250, size: 76 })
  if (t > S.save[0] - .3 && t < S.save[1] + .3) o += title(t, S.save, 'Tryout fleksibel', 'Simpan sekarang,<br><em>lanjut kapan saja.</em>', { top: 1240, size: 80 })
  if (t > S.rank[0] - .3 && t < S.rank[1] + .3) o += title(t, S.rank, 'Setelah tryout', 'Lihat <em>peringkatmu.</em>', { top: 1240, size: 92 })
  if (t > S.drill[0] - .3 && t < S.drill[1] + .3) o += title(t, S.drill, 'Bank kesalahan', 'Soal yang salah kembali<br>di <em>drill</em> sampai paham.', { top: 1240, size: 74 })
  if (t > S.video[0] - .3 && t < S.video[1] + .3) o += title(t, S.video, 'Video pembelajaran', '32 video. <em>Gratis.</em>', { top: 1240, size: 104 })
  if (t > S.free[0] - .3 && t < S.free[1] + .3) { o += `<div class="a" style="left:60px;right:60px;top:560px;text-align:center;${fadeWin(t, S.free[0], S.free[1])}"><div class="h" style="font-size:84px;${enter(t, T(30.08))}">Daftarnya juga</div>
     <div class="h" style="font-size:230px;color:#f0a27e;margin-top:20px;opacity:${cl((t - T(31.68)) / .12)};transform:scale(${t < T(31.68) ? .9 : 1 + .03 * Math.exp(-(t - T(31.68)) * 6)})">GRATIS</div></div>` }
  if (t > S.pack[0] - .3 && t < S.pack[1] + .3) o += title(t, S.pack, 'Akun gratis langsung dapat', 'Mulai hari ini.', { top: 300, size: 92 })
  if (t > S.price[0] - .3 && t < S.price[1] + .3) o += title(t, S.price, 'Mau lebih lengkap?', '', { top: 330, size: 10 }) + `<div class="a" style="left:0;right:0;top:1290px;text-align:center;font-weight:700;font-size:40px;opacity:${win(t, T(40.4), S.price[1])}">Pemula · Premium · Platinum</div>`
  if (t > S.end[0] - .3) { const s = S.end[0]
    o += `<div class="a" style="left:0;right:0;top:300px;text-align:center"><div style="${enter(t, s, 40)}"><img src="logo-mark.svg" style="width:190px;height:190px;border-radius:44px;box-shadow:0 30px 80px rgba(0,0,0,.5)"></div>
      <div class="h" style="font-size:118px;margin-top:34px;${enter(t, s + .12)}">OSNGEO<span style="color:#f0a27e">.id</span></div>
      <div style="font-size:42px;font-weight:600;opacity:.85;margin-top:18px;${enter(t, s + .24)}">Persiapan OSN Geografi 2027</div>
      <div style="margin-top:56px;${enter(t, T(42.217))}"><span style="display:inline-block;background:#e0794f;color:#14251f;font-weight:900;font-size:56px;padding:26px 56px;border-radius:999px;letter-spacing:-.02em">Daftar gratis sekarang</span></div>
      <div style="font-size:38px;font-weight:700;margin-top:30px;${enter(t, T(43.12))}">osngeo.id · link di bio</div></div>` }
  o += caption(t)
  ov.innerHTML = o }

window.__frame = t => { frame3d(t); composer.render(); overlay(t) }
window.__frame(0)
await new Promise(r => setTimeout(r, 300))
window.__ready = true
