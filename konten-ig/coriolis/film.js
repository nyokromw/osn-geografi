// Efek Coriolis: a short on a 3-D globe. Pure function of time; window.seek(t) paints frame t.
// One globe set for the whole film; scenes only move the camera and switch overlays. Times are
// video seconds (VO placed at +0.3 s) and live in T so a re-timed VO only edits that table.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
const { THREE } = G;
const { W, H, clamp, lerp, font, rrect } = M;

// ---------------------------------------------------------------- brand + motion language
const C = { sand: '#f7f1e8', forest: '#1d4138', leaf: '#628775', mint: '#e2ede4', cream: '#fffefa', ink: '#162923', muted: '#5b6b64',
  clay: '#e0794f', clayDeep: '#983f29', blue: '#2f5f8a' };
const D = 'Display', U = 'UI';
const f = (s, w = 700) => font(s, w, U), fd = (s) => `${Math.round(s)}px ${D}`;
const eo = (x) => 1 - (1 - clamp(x)) ** 4;
const eio = (x) => { x = clamp(x); return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; };
const inn = (t, t0, d = 0.45) => eo((t - t0) / d);
const win = (t, a, b, d = 0.4) => clamp(Math.min((t - a) / d, (b - t) / d));
const DEG = Math.PI / 180;

// ---------------------------------------------------------------- timing (video seconds)
const T = {
  hook: 0.3, hookS: 4.3, title: 6.8,
  spin: 9.0, eq: 11.6, pole: 14.8,
  launch: 16.6, curve: 19.6,
  kanan: 23.7, kiri: 25.9,
  pasat: 28.6,
  nol: 32.7, jarang: 35.5, indo: 38.6,
  end: 41.6, dur: 45.5,
};

// ---------------------------------------------------------------- globe geometry helpers
// sphere point that matches SphereGeometry's UVs with an equirectangular texture (lon 0 at +x)
const P = (lat, lon, r = 1) => new THREE.Vector3(r * Math.cos(lat * DEG) * Math.cos(lon * DEG), r * Math.sin(lat * DEG), -r * Math.cos(lat * DEG) * Math.sin(lon * DEG));
const faceLon = (L) => -(L + 90) * DEG;          // globe rotation.y that turns longitude L toward +z (the camera)

function tubeOn(points, radius, color, segs = 160) {   // a curve on the globe, revealed with setDrawRange
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, segs, radius, 8, false);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: 0, transparent: true, emissive: color, emissiveIntensity: .25 });
  const mesh = new THREE.Mesh(geo, mat);
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 3.2, radius * 9, 16), mat);
  const g = new THREE.Group(); g.add(mesh, head)
  const up = new THREE.Vector3(0, 1, 0)
  g.userData = { segs, set(p, a) {   // p 0..1 drawn length, a opacity
    g.visible = p > 0.001 && a > 0.001; if (!g.visible) return
    geo.setDrawRange(0, Math.max(1, Math.floor(p * segs)) * 8 * 6); mat.opacity = a
    const q = clamp(p, 0.002, 1), pt = curve.getPointAt(q), tg = curve.getTangentAt(q)
    head.position.copy(pt); head.quaternion.setFromUnitVectors(up, tg) } }
  return g
}
const arcPts = (fn, n = 60) => Array.from({ length: n + 1 }, (_, i) => fn(i / n))

// a parcel launched from the equator toward a pole drifts east (angular momentum): right in the north, left in the south
const deflect = (lat0, lon0, sgn, r = 1.012) => arcPts((k) => { const lat = sgn * 42 * k; return P(lat, lon0 + 34 * k * k, r) })
const straight = (lat0, lon0, sgn, r = 1.012) => arcPts((k) => P(sgn * 42 * k, lon0, r))

// ---------------------------------------------------------------- textures (built once in init)
function earthTexture(land) {
  const w = 4096, h = 2048, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#3d6f86'); grd.addColorStop(.5, '#4f86a0'); grd.addColorStop(1, '#3d6f86')
  g.fillStyle = grd; g.fillRect(0, 0, w, h)
  const X = ([lon, lat]) => [(lon + 180) / 360 * w, (90 - lat) / 180 * h]
  for (const ft of land) { g.fillStyle = ft.id === '360' ? '#efd9b4' : '#e7dfcc'; g.strokeStyle = 'rgba(29,65,56,.35)'; g.lineWidth = 2
    for (const poly of ft.g) { g.beginPath(); for (const ring of poly) { let prev = null
      ring.forEach((p, i) => { const [x, y] = X(p); if (i === 0 || (prev && Math.abs(p[0] - prev[0]) > 180)) g.moveTo(x, y); else g.lineTo(x, y); prev = p }); g.closePath() }
      g.fill('evenodd'); g.stroke() } }
  // graticule every 30 deg, very faint
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3
  for (let lat = -60; lat <= 60; lat += 30) { if (!lat) continue; g.beginPath(); g.moveTo(0, (90 - lat) / 180 * h); g.lineTo(w, (90 - lat) / 180 * h); g.stroke() }
  for (let lon = -180; lon < 180; lon += 30) { g.beginPath(); g.moveTo((lon + 180) / 360 * w, 0); g.lineTo((lon + 180) / 360 * w, h); g.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
function swirlTexture() {
  const s = 512, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.translate(s / 2, s / 2)
  for (let arm = 0; arm < 4; arm++) for (let i = 0; i < 260; i++) { const k = i / 260, a = arm * Math.PI / 2 + k * 4.2, r = 14 + k * 230
    g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 26 * (1 - k * .65), 0, Math.PI * 2); g.fillStyle = `rgba(255,255,255,${.05 * (1 - k)})`; g.fill() }
  const eye = g.createRadialGradient(0, 0, 0, 0, 0, 90); eye.addColorStop(0, 'rgba(255,255,255,0)'); eye.addColorStop(.25, 'rgba(255,255,255,.75)'); eye.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = eye; g.beginPath(); g.arc(0, 0, 90, 0, Math.PI * 2); g.fill()
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

// ---------------------------------------------------------------- the globe set
function globeSet(land) {
  const scene = new THREE.Scene(), cam = G.camera(30, .1, 100)
  G.keyLights(scene, { key: 2.2, rim: 1.2, fill: 1.1, keyPos: [-5, 4, 7], rimPos: [6, 2, -5] })
  const earth = new THREE.Group(); earth.position.y = -.26; scene.add(earth)
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.MeshStandardMaterial({ map: earthTexture(land), roughness: .85, metalness: 0 })))
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.045, 64, 48), new THREE.MeshBasicMaterial({ color: 0xbfd6dc, transparent: true, opacity: .35, side: THREE.BackSide }))
  halo.position.y = -.26; scene.add(halo)
  // equator line + the "Coriolis ~ 0" band
  const eqLine = tubeOn(arcPts((k) => P(0, -180 + 360 * k, 1.006), 240), .006, 0xe0794f, 240); earth.add(eqLine)
  const bandMat = new THREE.MeshBasicMaterial({ color: 0xe0794f, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  const band = new THREE.Mesh(new THREE.SphereGeometry(1.004, 128, 8, 0, Math.PI * 2, Math.PI / 2 - 7 * DEG, 14 * DEG), bandMat); earth.add(band)
  // cyclones: north spins counter-clockwise, south clockwise (seen from space)
  const swirl = swirlTexture()
  const mkCyc = (lat, lon) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ map: swirl, transparent: true, depthWrite: false }))
    const holder = new THREE.Group(); holder.position.copy(P(lat, lon, 1.015)); holder.lookAt(P(lat, lon, 3)); holder.add(m); earth.add(holder); return m }
  const cycN = mkCyc(18, 135), cycS = mkCyc(-15, 104)
  // eastward speed arrows on parallels (length ~ cos lat)
  const L0 = 115
  const speeds = [0, 30, 60].map((lat) => { const len = 44 * Math.cos(lat * DEG); const tb = tubeOn(arcPts((k) => P(lat, L0 - len / 2 + len * k, 1.012)), .011, 0xe0794f); earth.add(tb); return tb })
  const poleDot = new THREE.Mesh(new THREE.SphereGeometry(.025, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe0794f, transparent: true })); poleDot.position.copy(P(90, 0, 1.01)); earth.add(poleDot)
  // launch: straight intent (dashed look via low opacity) vs the real, deflected path
  const LL = 125
  const nStraight = tubeOn(straight(0, LL, 1), .006, 0xfffefa), nPath = tubeOn(deflect(0, LL, 1), .012, 0xe0794f)
  const sStraight = tubeOn(straight(0, LL, -1), .006, 0xfffefa), sPath = tubeOn(deflect(0, LL, -1), .012, 0x2f5f8a)
  earth.add(nStraight, nPath, sStraight, sPath)
  // trade winds: from the NE in the north, from the SE in the south, converging on the equator
  const trades = []
  for (const sgn of [1, -1]) for (let i = 0; i < 5; i++) { const lon = 70 + i * 22
    const tb = tubeOn(arcPts((k) => P(sgn * lerp(24, 5, k), lon + lerp(10, -10, k) - 3 * Math.sin(k * Math.PI), 1.012), 30), .008, sgn > 0 ? 0xe0794f : 0x2f5f8a, 60)
    earth.add(tb); trades.push([tb, i, sgn]) }
  // cyclone tracks only form away from the equator (illustrative paths)
  const tracks = [[[12, 140], [16, 128], [21, 120]], [[10, 150], [15, 138], [23, 132]], [[-11, 125], [-14, 118], [-19, 113]], [[-10, 112], [-13, 104], [-17, 97]]]
    .map((pts) => { const tb = tubeOn(pts.map(([la, lo]) => P(la, lo, 1.012)), .008, 0xfffefa, 80); earth.add(tb); return tb })

  const set = { scene, camera: cam, bloom: 0, earth,
    update(t) {
      // camera keys: [t, lookLon, camLat, dist]
      const keys = [[0, 128, 8, 7.4], [T.title, 128, 8, 7.4], [T.spin, 115, 26, 7.0], [T.launch - .3, 115, 24, 6.9], [T.launch + .5, 125, 18, 5.6],
        [T.kanan - .2, 125, 14, 5.6], [T.kiri - .3, 125, 0, 6.2], [T.pasat - .2, 95, 4, 6.4], [T.nol - .4, 95, 4, 6.4], [T.nol + .6, 118, 2, 6.0], [T.end - .3, 118, 2, 6.0], [T.end + 1.2, 118, 10, 8.6], [99, 118, 10, 8.6]]
      let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++
      const [a, b] = [keys[i], keys[i + 1]], k = eio((t - a[0]) / Math.max(.01, b[0] - a[0]))
      const lookLon = lerp(a[1], b[1], k), camLat = lerp(a[2], b[2], k), dist = lerp(a[3], b[3], k)
      // the globe always turns east, slowly (0.4 deg/s)
      earth.rotation.y = faceLon(lookLon) + t * .4 * DEG
      G.lookFrom(cam, [0, Math.sin(camLat * DEG) * dist, Math.cos(camLat * DEG) * dist], [0, 0, 0])
      // overlays
      const hookA = win(t, 0, T.title + .2)
      cycN.parent.visible = cycS.parent.visible = hookA > 0
      cycN.material.opacity = hookA * inn(t, .1, .6); cycS.material.opacity = hookA * inn(t, .3, .6)
      cycN.rotation.z = t * 1.4; cycS.rotation.z = -t * 1.4
      eqLine.userData.set(1, Math.max(win(t, T.hookS - .2, T.title + .3) * .9, win(t, T.spin, T.pasat + 2.5) * .8, win(t, T.nol - .3, T.end + .3)))
      speeds.forEach((s, j) => s.userData.set(eo((t - [T.eq, T.eq + .7, T.pole - .6][j]) / .8), win(t, T.spin, T.launch + .2)))
      poleDot.visible = t > T.pole && t < T.launch + .3; poleDot.material.opacity = win(t, T.pole, T.launch + .2) * inn(t, T.pole, .3); poleDot.scale.setScalar(1 + .3 * Math.sin(t * 5))
      const la = win(t, T.launch, T.pasat + .1)
      nStraight.userData.set(eo((t - T.launch - .2) / 1.4), la * .7); nPath.userData.set(eio((t - T.curve) / 2.2), la)
      sStraight.userData.set(eo((t - T.kiri + .2) / 1.1), la * .7); sPath.userData.set(eio((t - T.kiri) / 1.8), la)
      trades.forEach(([tb, j, sgn]) => tb.userData.set(eo((t - T.pasat - .25 - j * .12 - (sgn < 0 ? .5 : 0)) / .9), win(t, T.pasat, T.nol + .3)))
      bandMat.opacity = .32 * win(t, T.nol, T.end + .2) * inn(t, T.nol, .6); band.visible = bandMat.opacity > .001
      tracks.forEach((tb, j) => tb.userData.set(eo((t - T.jarang - .3 - j * .25) / 1.2), win(t, T.jarang, T.end + .2)))
      halo.visible = true
    } }
  return set
}

// screen position of a point on the globe (after update): [x, y, facing]
const v3 = new THREE.Vector3()
function proj(set, lat, lon, r = 1.02) {
  v3.copy(P(lat, lon, r)).applyMatrix4(set.earth.matrixWorld)
  const n = v3.clone().normalize(), toCam = set.camera.position.clone().sub(v3).normalize()
  const facing = n.dot(toCam); v3.project(set.camera)
  return [(v3.x * .5 + .5) * W, (-v3.y * .5 + .5) * H, facing]
}

// ---------------------------------------------------------------- 2-D type
function T2(ctx, s, x, y, fnt, color, align = 'left', a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = fnt; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.restore() }
function head(ctx, t, list, y, size = 100) {    // [t0, t1, text, color]
  for (const [a, b, s, c] of list) { const k = win(t, a, b, .35); if (k <= 0) continue; const p = inn(t, a, .5); T2(ctx, s, 90, y + (1 - p) * 24, fd(size), c, 'left', k) }
}
function tag(ctx, s, x, y, a, { bg = C.forest, fg = C.cream, size = 34, align = 'center' } = {}) {   // a pill label anchored on the globe
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = f(size, 800); const w = ctx.measureText(s).width + size * 1.2, h = size * 1.9
  const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2
  ctx.shadowColor = 'rgba(22,41,35,.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; rrect(ctx, x0, y - h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent'
  T2(ctx, s, x0 + w / 2, y + size * .36, f(size, 800), fg, 'center'); ctx.restore()
}
function rotArrow(ctx, x, y, r, dir, a, color) {  // a circular arrow: dir +1 counter-clockwise, -1 clockwise
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round'
  const a0 = dir > 0 ? .3 : Math.PI - .3, a1 = dir > 0 ? a0 - 4.6 : a0 + 4.6
  ctx.beginPath(); ctx.arc(x, y, r, a0, a1, dir > 0); ctx.stroke()
  const ex = x + Math.cos(a1) * r, ey = y + Math.sin(a1) * r, tang = a1 + (dir > 0 ? -Math.PI / 2 : Math.PI / 2)
  ctx.translate(ex, ey); ctx.rotate(tang); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -13); ctx.lineTo(-10, 13); ctx.closePath(); ctx.fill(); ctx.restore()
}
function brandMark(ctx, IMG, x, y, s, a = 1, color = C.forest) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; if (IMG.logo) ctx.drawImage(IMG.logo, x, y, s, s)
  T2(ctx, 'OSNGEO', x + s * 1.28, y + s * .74, f(s * .62, 800), color); ctx.font = f(s * .62, 800)
  T2(ctx, '.id', x + s * 1.28 + ctx.measureText('OSNGEO').width, y + s * .74, f(s * .62, 800), C.clay); ctx.restore()
}

// ---------------------------------------------------------------- sound accents
const HITS = [
  [0.05, 'open', 'whoosh', { len: .5 }],
  [T.title, 'title', 'bell', { pitch: 'D6' }],
  [T.eq, '1670', 'pop', { pitch: 'A5' }], [T.pole, 'nol', 'tick'],
  [T.launch, 'launch', 'whoosh', { len: .35 }], [T.curve + 1.6, 'belok', 'tick'],
  [T.kanan, 'kanan', 'pop', { pitch: 'D6' }], [T.kiri + .4, 'kiri', 'pop', { pitch: 'E6' }],
  [T.pasat + .3, 'pasat', 'whoosh', { len: .4 }],
  [T.nol + .2, 'band', 'thud'], [T.jarang + .4, 'tracks', 'tick'], [T.indo, 'indonesia', 'pop', { pitch: 'A5' }],
  [T.end, 'end', 'bell', { pitch: 'D6' }],
].map(([t, ...r]) => [t / (60 / 112), ...r])

// ---------------------------------------------------------------- film
const S = {}
M.film({
  fonts: [fd(96), font(40, 700, U), font(40, 800, U)],
  images: { logo: 'assets/logo-mark.svg' },
  hits: HITS,
  samples: 6,
  async init() {
    await G.initGL({ exposure: 1.0 })
    const land = await (await fetch('assets/land.json')).json()
    S.globe = globeSet(land)
  },
  draw(ctx, u, t, IMG) {
    ctx.fillStyle = C.sand; ctx.fillRect(0, 0, W, H)
    // soft vignette of the brand contour motif
    ctx.save(); ctx.strokeStyle = 'rgba(29,65,56,.05)'; ctx.lineWidth = 2
    for (let r = 560; r < 1500; r += 70) { ctx.beginPath(); ctx.arc(540, 1060, r + Math.sin(t * .3 + r) * 6, 0, Math.PI * 2); ctx.stroke() } ctx.restore()
    const endK = eio((t - T.end) / 1.2)
    ctx.save(); ctx.translate(540, 1060); ctx.translate(0, endK * 260); ctx.translate(-540, -1060)
    G.renderSet(ctx, S.globe, t, u)
    ctx.restore()
    const g = S.globe, at = (la, lo, r) => { const [x, y, fa] = proj(g, la, lo, r); return [x, y + endK * 260, fa] }

    // S1 hook: two storms, two directions
    head(ctx, t, [[T.hook - .3, T.title - .1, 'Kenapa arah', C.forest]], 300)
    head(ctx, t, [[T.hook + .3, T.title - .1, 'putarannya beda?', C.clay]], 405)
    { const hk = win(t, 0, T.title + .1)
      const [nx, ny] = at(18, 135), [sx, sy] = at(-16, 118)
      rotArrow(ctx, nx, ny, 150, 1, hk * inn(t, 1.0, .5), C.cream); rotArrow(ctx, sx, sy, 140, -1, hk * inn(t, T.hookS, .5), C.cream)
      tag(ctx, 'Utara', nx + 170, ny - 150, hk * inn(t, 1.2, .4), { align: 'left' })
      tag(ctx, 'Selatan', sx - 150, sy + 170, hk * inn(t, T.hookS + .2, .4), { align: 'right', bg: C.blue }) }

    // S2 title
    head(ctx, t, [[T.title, T.launch, 'Efek Coriolis', C.forest]], 340, 130)

    // S3 the ground's eastward speed
    { const a = win(t, T.spin, T.launch + .1)
      const [ex, ey] = at(-9, 115, 1.03); tag(ctx, '1.670 km/jam', ex, ey, a * inn(t, T.eq + .3, .4), { bg: C.clay, fg: C.ink })
      const [px, py] = at(90, 0, 1.03); tag(ctx, '≈ 0', px, py - 70, a * inn(t, T.pole, .4)) }

    // S4/S5 the launch and its deflection
    { const a = win(t, T.launch, T.pasat)
      head(ctx, t, [[T.kanan - .1, T.pasat, 'Utara: belok kanan', C.clay]], 340, 96)
      head(ctx, t, [[T.kiri - .1, T.pasat, 'Selatan: belok kiri', C.blue]], 445, 96)
      const [nx, ny] = at(40, 125 + 34 * (40 / 42) ** 2, 1.03); tag(ctx, 'kanan', nx + 26, ny, a * inn(t, T.kanan, .4), { align: 'left', bg: C.clay, fg: C.ink })
      const [sx, sy] = at(-40, 125 + 34 * (40 / 42) ** 2, 1.03); tag(ctx, 'kiri', sx + 26, sy, a * inn(t, T.kiri + .6, .4), { align: 'left', bg: C.blue }) }

    // S6 trade winds
    { const a = win(t, T.pasat, T.nol)
      head(ctx, t, [[T.pasat, T.nol, 'Angin pasat', C.forest]], 340, 110)
      const [nx, ny] = at(26, 90, 1.03); tag(ctx, 'dari timur laut', nx, ny - 30, a * inn(t, T.pasat + .6, .4), { bg: C.clay, fg: C.ink, size: 30 })
      const [sx, sy] = at(-26, 90, 1.03); tag(ctx, 'dari tenggara', sx, sy + 30, a * inn(t, T.pasat + 1.2, .4), { bg: C.blue, size: 30 }) }

    // S7 equator: no Coriolis, (almost) no cyclones; Indonesia
    { const a = win(t, T.nol, T.end + .1)
      head(ctx, t, [[T.nol, T.jarang, 'Di khatulistiwa', C.forest], [T.jarang, T.end, 'Siklon jarang', C.forest]], 300, 100)
      head(ctx, t, [[T.nol + .3, T.jarang, 'Coriolis ≈ 0', C.clay], [T.jarang + .15, T.end, 'di dekat ekuator', C.clay]], 405, 100)
      const [ix, iy] = at(-3, 118, 1.03); tag(ctx, 'Indonesia', ix, iy + 70, a * inn(t, T.indo, .4), { bg: C.forest }) }

    // S8 end card
    { const k = inn(t, T.end + .2, .6)
      T2(ctx, 'Sering keluar di OSN.', 90, 330, fd(96), C.forest, 'left', k)
      T2(ctx, 'Latihan soalnya di', 90, 440, fd(96), C.clay, 'left', inn(t, T.end + .5, .6))
      const b = inn(t, T.end + 1.0, .5); if (b > 0) { ctx.save(); ctx.globalAlpha *= b; rrect(ctx, 90, 500 + (1 - b) * 20, 900, 130, 65); ctx.fillStyle = C.forest; ctx.fill()
        brandMark(ctx, IMG, 290, 525 + (1 - b) * 20, 80, 1, C.cream); ctx.restore() } }
    // small brand mark through the film
    brandMark(ctx, IMG, 90, 150, 46, .9 * clamp((T.end - t) / .4))
  },
})
