// OSNGEO.id "materi kebanyakan?": pure function of time. Scenes timed to the placed VO (vo_src + 0.3 s).
import * as M from './lib/motion.js';
const { W, H, E, clamp, lerp, prog, font, rrect } = M;

// ---------------------------------------------------------------- brand
const C = { sand: '#f7f1e8', sand2: '#efe6d6', line: '#ded0ba', cream: '#fffefa', forest: '#1d4138', forest2: '#244e43',
  leaf: '#628775', mint: '#e2ede4', mint2: '#cadcd0', ink: '#162923', muted: '#5b6b64', clay: '#e0794f', clayDeep: '#983f29', ok: '#3f8f5f' };
const D = 'Display', U = 'UI';
const f = (s, w = 500) => font(s, w, U);
const fd = (s) => `${Math.round(s)}px ${D}`;

// ---------------------------------------------------------------- motion language
// one decelerating curve, one in-out for camera; base unit 0.4 s; settle overshoot <= 3 %
const eo = (x) => 1 - (1 - clamp(x)) ** 4;
const eio = (x) => { x = clamp(x); return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; };
const settle = (x) => { x = clamp(x); return 1 + 0.03 * Math.sin(x * Math.PI) * (1 - x) - 0.0 + 0 * x; };
const inn = (t, t0, d = 0.4) => eo((t - t0) / d);
const between = (t, a, b, fade = 0.35) => clamp(Math.min((t - a) / fade + 1, (b - t) / fade + 0.0001 + 0, 1)) * (t >= a - fade ? 1 : 0);

// beats for sound accents
const B = (t) => (t - 0.015) / 0.59916;
// HITS defined with the scenes below

// ---------------------------------------------------------------- drawing kit
function shadowCard(ctx, x, y, w, h, r, fill = C.cream, { sh = 30, oy = 14, a = 0.14, stroke = null } = {}) {
  ctx.save(); ctx.shadowColor = `rgba(22,41,35,${a})`; ctx.shadowBlur = sh; ctx.shadowOffsetY = oy;
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.restore()
  if (stroke) { ctx.save(); rrect(ctx, x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); ctx.restore() }
}
function T(ctx, s, x, y, fnt, color, align = 'left', alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = fnt; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.restore()
}
function pill(ctx, x, y, w, h, label, { bg = C.cream, fg = C.forest, border = C.line, size = 26, weight = 700, icon = null, press = 0 } = {}) {
  ctx.save(); const s = 1 - 0.04 * press; ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2))
  rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); if (border) { ctx.strokeStyle = border; ctx.lineWidth = 2; ctx.stroke() }
  const tx = icon ? x + w / 2 + 16 : x + w / 2
  if (icon) icon(ctx, x + w / 2 - ctx.measureText(label).width / 2 - (size * 0.9), y + h / 2, size * 0.8, fg)
  ctx.font = f(size, weight); const tw = ctx.measureText(label).width
  T(ctx, label, icon ? tx - 6 : tx, y + h / 2 + size * 0.35, f(size, weight), fg, 'center')
  ctx.restore(); return tw
}
// icons (vector, so no font fallback)
const I = {
  printer(ctx, cx, cy, s, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = s * 0.11; ctx.lineJoin = 'round'
    ctx.strokeRect(cx - s * .35, cy - s * .45, s * .7, s * .3); rrect(ctx, cx - s * .5, cy - s * .15, s, s * .45, s * .08); ctx.stroke(); ctx.strokeRect(cx - s * .3, cy + s * .1, s * .6, s * .35); ctx.restore() },
  copy(ctx, cx, cy, s, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = s * 0.11; rrect(ctx, cx - s * .25, cy - s * .25, s * .62, s * .62, s * .1); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(cx - s * .38, cy + s * .2); ctx.lineTo(cx - s * .38, cy - s * .38); ctx.lineTo(cx + s * .2, cy - s * .38); ctx.stroke(); ctx.restore() },
  check(ctx, cx, cy, s, c, p = 1) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    const pts = [[-.32, 0], [-.08, .24], [.36, -.26]]; ctx.beginPath(); ctx.moveTo(cx + pts[0][0] * s, cy + pts[0][1] * s)
    const L1 = Math.hypot(.24, .24), L2 = Math.hypot(.44, .5), tot = (L1 + L2) * p
    if (tot <= L1) ctx.lineTo(cx + (pts[0][0] + .24 * tot / L1) * s, cy + (pts[0][1] + .24 * tot / L1) * s)
    else { ctx.lineTo(cx + pts[1][0] * s, cy + pts[1][1] * s); const k = (tot - L1) / L2; ctx.lineTo(cx + (pts[1][0] + .44 * k) * s, cy + (pts[1][1] - .5 * k) * s) }
    ctx.stroke(); ctx.restore() },
  eye(ctx, cx, cy, s, c, open = 1) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = s * 0.1; ctx.beginPath(); ctx.ellipse(cx, cy, s * .45, s * .26, 0, 0, M.TAU); ctx.stroke()
    ctx.beginPath(); ctx.arc(cx, cy, s * .11, 0, M.TAU); ctx.fillStyle = c; ctx.fill(); if (open < 1) { ctx.beginPath(); ctx.moveTo(cx - s * .45, cy + s * .35); ctx.lineTo(cx + s * .45, cy - s * .35); ctx.stroke() } ctx.restore() },
  reset(ctx, cx, cy, s, c, rot = 0) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.strokeStyle = c; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.arc(0, 0, s * .32, Math.PI * .2, Math.PI * 1.75); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * .2, -s * .38); ctx.lineTo(s * .3, -s * .2); ctx.lineTo(s * .1, -s * .12); ctx.stroke(); ctx.restore() },
  lock(ctx, cx, cy, s, c, open = 0) { ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = s * .11
    rrect(ctx, cx - s * .32, cy - s * .05, s * .64, s * .48, s * .08); ctx.fill(); ctx.beginPath(); ctx.arc(cx + open * s * .28, cy - s * .08, s * .22, Math.PI, 0); ctx.stroke(); ctx.restore() },
  pencil(ctx, cx, cy, s, c) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-Math.PI / 4); ctx.fillStyle = c; ctx.fillRect(-s * .4, -s * .1, s * .65, s * .2)
    ctx.beginPath(); ctx.moveTo(s * .28, -s * .1); ctx.lineTo(s * .45, 0); ctx.lineTo(s * .28, s * .1); ctx.fill(); ctx.restore() },
  user(ctx, cx, cy, s, c) { ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy - s * .15, s * .2, 0, M.TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx, cy + s * .32, s * .34, s * .22, 0, Math.PI, 0); ctx.fill(); ctx.restore() },
}
function dots(ctx, x, y, n, r, c) { ctx.save(); ctx.fillStyle = c; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x + i * r * 2.7, y, r, 0, M.TAU); ctx.fill() } ctx.restore() }
function cursor(ctx, x, y, press = 0, alpha = 1) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); const s = 1.35 * (1 - .12 * press); ctx.scale(s, s)
  if (press > 0) { ctx.save(); ctx.globalAlpha *= (1 - press) * 0.6 + 0.2; ctx.beginPath(); ctx.arc(0, 0, 16 + 22 * press, 0, M.TAU); ctx.strokeStyle = C.clay; ctx.lineWidth = 3; ctx.stroke(); ctx.restore() }
  ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(15, 39); ctx.lineTo(21, 36); ctx.lineTo(15, 23); ctx.lineTo(26, 23); ctx.closePath()
  ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = C.cream; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore()
}
// cursor path: keys [t, x, y]; clicks [t] -> press 0..1..0
function cursorAt(t, keys) { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++
  const [a, b] = [keys[i], keys[i + 1]]; const k = eio((t - a[0]) / Math.max(0.01, b[0] - a[0]))
  const bow = Math.sin(k * Math.PI) * 30; return [lerp(a[1], b[1], k) + bow * 0.4, lerp(a[2], b[2], k) - bow] }
const pressAt = (t, clicks) => Math.max(0, ...clicks.map(c => { const d = t - c; return d < 0 || d > 0.35 ? 0 : Math.sin(d / 0.35 * Math.PI) }))

function background(ctx, t) {
  ctx.fillStyle = C.sand; ctx.fillRect(0, 0, W, H)
  // faint contour motif (brand), drifting very slowly
  ctx.save(); ctx.strokeStyle = 'rgba(29,65,56,.05)'; ctx.lineWidth = 2
  for (let r = 120; r < 1900; r += 90) { ctx.beginPath()
    for (let i = 0; i <= 72; i++) { const a = i / 72 * M.TAU; const k = 1 + .1 * Math.sin(a * 2 + r / 300 + t * .05) + .05 * Math.sin(a * 3 + 1.3)
      const x = 900 + Math.cos(a) * r * k * 1.1, y = 300 + Math.sin(a) * r * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) } ctx.stroke() }
  ctx.restore()
}
function brandMark(ctx, IMG, x, y, s, alpha = 1, color = C.forest) {
  ctx.save(); ctx.globalAlpha *= alpha; if (IMG.logo) ctx.drawImage(IMG.logo, x, y, s, s)
  T(ctx, 'OSNGEO', x + s * 1.28, y + s * .74, f(s * .62, 800), color); ctx.font = f(s * .62, 800)
  T(ctx, '.id', x + s * 1.28 + ctx.measureText('OSNGEO').width, y + s * .74, f(s * .62, 800), C.clay); ctx.restore()
}
function superLine(ctx, t, t0, t1, l1, l2, y = 330) {   // serif headline, two lines, left aligned in safe area
  const a = clamp(Math.min((t - t0) / .4, (t1 - t) / .35)); if (a <= 0) return
  const p1 = inn(t, t0, .5), p2 = inn(t, t0 + .08, .5)
  T(ctx, l1, 90, y + (1 - p1) * 30, fd(96), C.forest, 'left', a * p1)
  if (l2) T(ctx, l2, 90, y + 100 + (1 - p2) * 30, fd(96), C.clay, 'left', a * p2)
}
function smallLabel(ctx, s, x, y, alpha = 1) { T(ctx, s.toUpperCase(), x, y, f(22, 800), C.clayDeep, 'left', alpha) }


// ---------------------------------------------------------------- time helpers (video seconds = VO + 0.3 s)
function B2(t) { return (t - 0.0018) / (60 / 112) }
const fadeIO = (t, a, b, d = 0.3) => clamp(Math.min((t - a) / d, (b - t) / d))
function headSwap(ctx, t, list, y = 340) {        // [t0, t1, text, color] serif headline that swaps on the VO
  for (const [a, b, s, c, size] of list) { const k = fadeIO(t, a, b, 0.3); if (k <= 0) continue
    const p = inn(t, a, .45); T(ctx, s, 90, y + (1 - p) * 26, fd(size || 104), c || C.forest, 'left', k) }
}
function card(ctx, x, y, w, h, k = 1) { if (k <= 0) return false; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 40); shadowCard(ctx, x, y, w, h, 36, C.cream, { a: .16, sh: 50, oy: 22 }); return true }
function slider(ctx, x, y, w, label, v, lo, hi, valTxt) {
  T(ctx, label, x, y, f(28, 800), C.ink); if (valTxt) T(ctx, valTxt, x + w, y, f(28, 800), C.clayDeep, 'right')
  const ty = y + 44; rrect(ctx, x, ty - 6, w, 12, 6); ctx.fillStyle = C.sand2; ctx.fill(); rrect(ctx, x, ty - 6, w * v, 12, 6); ctx.fillStyle = C.clay; ctx.fill()
  ctx.save(); ctx.shadowColor = 'rgba(22,41,35,.25)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(x + w * v, ty, 22, 0, M.TAU); ctx.fillStyle = C.cream; ctx.fill(); ctx.restore()
  ctx.beginPath(); ctx.arc(x + w * v, ty, 22, 0, M.TAU); ctx.strokeStyle = C.forest; ctx.lineWidth = 4; ctx.stroke()
  T(ctx, lo, x, ty + 50, f(22, 600), C.muted); T(ctx, hi, x + w, ty + 50, f(22, 600), C.muted, 'right')
  return [x + w * v, ty]
}
function star(ctx, x, y, r, c) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } ctx.closePath(); ctx.fillStyle = c; ctx.fill() }
function arrow(ctx, x, y, ang, len, c, w = 6) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.lineTo(len / 2, 0); ctx.moveTo(len / 2 - 14, -10); ctx.lineTo(len / 2, 0); ctx.lineTo(len / 2 - 14, 10); ctx.stroke(); ctx.restore() }

// ---------------------------------------------------------------- shared props
const BLUE = '#2f5f8a'
const TOPICS = ['Iklim', 'Kebencanaan', 'Sumber Daya', 'Lingkungan', 'Geomorfologi', 'Pertanian', 'Kependudukan', 'Ekonomi', 'Pembangunan', 'Kota', 'Pariwisata', 'Budaya', 'Perpetaan']
const BOOKS = [[C.forest, 'GEOGRAFI OSN'], [C.clay, 'BANK SOAL'], [BLUE, 'KISI-KISI'], [C.leaf, 'ATLAS'], ['#7a5a3a', 'RINGKASAN'], [C.forest2, 'PEMBAHASAN'], ['#b4573a', 'LATIHAN'], ['#3d6f86', 'TEORI']]
function bookFlat(ctx, x, y, w, h, i) {           // a book lying on its back, spine toward us
  const [c, s] = BOOKS[i % BOOKS.length]
  ctx.save(); ctx.shadowColor = 'rgba(22,41,35,.18)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6
  rrect(ctx, x, y, w, h, 10); ctx.fillStyle = c; ctx.fill(); ctx.restore()
  ctx.fillStyle = '#f4ecdc'; ctx.fillRect(x + w - 40, y + 8, 30, h - 16)                 // page block
  ctx.strokeStyle = 'rgba(22,41,35,.12)'; ctx.lineWidth = 1.5; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x + w - 40, y + 8 + k * (h - 16) / 5); ctx.lineTo(x + w - 10, y + 8 + k * (h - 16) / 5); ctx.stroke() }
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + 22, y + 10, 6, h - 20); ctx.fillRect(x + w - 70, y + 10, 6, h - 20)
  T(ctx, s, x + (w - 40) / 2, y + h / 2 + 11, f(Math.min(32, h * .34), 800), C.cream, 'center')
}
function phone(ctx, cx, cy, w, h, k = 1) {      // returns screen rect; caller clips to it
  ctx.save(); ctx.globalAlpha *= k
  ctx.shadowColor = 'rgba(22,41,35,.3)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24
  rrect(ctx, cx - w / 2, cy - h / 2, w, h, w * .13); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore()
  const s = [cx - w / 2 + 16, cy - h / 2 + 16, w - 32, h - 32]
  ctx.save(); ctx.globalAlpha *= k; rrect(ctx, ...s, w * .11); ctx.fillStyle = C.cream; ctx.fill()
  rrect(ctx, cx - w * .14, cy - h / 2 + 26, w * .28, 26, 13); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore()
  return s
}
function counter(t, t0, t1, n) { return Math.round(n * eo((t - t0) / (t1 - t0))) }
function chip(ctx, x, y, s, k, { bg = C.cream, fg = C.forest, size = 30, border = C.line } = {}) {
  if (k <= 0) return 0; ctx.save(); ctx.globalAlpha *= k; ctx.font = f(size, 800); const w = ctx.measureText(s).width + size * 1.3, h = size * 2
  ctx.translate(0, (1 - k) * 24); rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); if (border) { ctx.strokeStyle = border; ctx.lineWidth = 2; ctx.stroke() }
  T(ctx, s, x + w / 2, y + h / 2 + size * .36, f(size, 800), fg, 'center'); ctx.restore(); return w
}
const line2 = (ctx, t, list, y = 450) => headSwap(ctx, t, list, y)


// ================================================================ footage (Flow clips, pre-interpolated to 30 fps JPG frames)
const NF = { 1: 178, 2: 328, 3: 238, 4: 238 }
const FOOT = new Map()
const fkey = (c, ct) => `clips/f${c}/${String(clamp(Math.round(ct * 30), 0, NF[c] - 1) + 1).padStart(4, '0')}.jpg`
// [a, b, clip, clip-time at a]
const SHOTS = [[0, 6.3, 1, 0.0], [6.0, 9.05, 2, 1.95], [25.3, 29.45, 3, 2.3], [37.45, 39.75, 2, 6.2], [50.4, 57, 4, 0.0]]
const shotT = (i, t) => SHOTS[i][3] + (t - SHOTS[i][0])
async function need(t) {
  const want = []
  for (let i = 0; i < SHOTS.length; i++) { const [a, b, c] = SHOTS[i]; if (t < a - .6 || t > b + .6) continue
    for (const dt of [0, 1 / 60, 1 / 30]) want.push(fkey(c, shotT(i, t + dt))) }
  await Promise.all(want.map(async (k) => { if (FOOT.has(k)) return; const im = new Image(); im.src = k
    try { await im.decode(); FOOT.set(k, im) } catch (e) {} }))
  if (FOOT.size > 60) for (const k of [...FOOT.keys()].slice(0, FOOT.size - 40)) if (!want.includes(k)) FOOT.delete(k)
}
let _seek, chain = Promise.resolve()   // seeks run strictly in order, so a slow early load can never paint over a later frame
Object.defineProperty(window, 'seek', { configurable: true, set: (fn) => { _seek = fn }, get: () => (t) => (chain = chain.then(async () => { await need(t + 0.5 / 30); _seek(t) })) })

function footage(ctx, i, t, { s = 1, px = 540, py = 960, drift = 0.03, grad = 1 } = {}) {
  const c = SHOTS[i][2], img = FOOT.get(fkey(c, shotT(i, t)))
  const span = SHOTS[i][1] - SHOTS[i][0], k = s * (1 + drift * clamp((t - SHOTS[i][0]) / span))
  ctx.save(); ctx.translate(px, py); ctx.scale(k, k); ctx.translate(-px, -py)
  if (img) ctx.drawImage(img, 0, 0, W, H); else { ctx.fillStyle = '#2a2a2a'; ctx.fillRect(0, 0, W, H) }
  ctx.restore()
  // vignette + legibility gradient at the bottom (captions live in y 1150..1600)
  let g = ctx.createRadialGradient(540, 860, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(10,20,16,0)'); g.addColorStop(1, 'rgba(10,20,16,.42)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  if (grad > 0) { g = ctx.createLinearGradient(0, 980, 0, H); g.addColorStop(0, 'rgba(10,22,18,0)'); g.addColorStop(.45, `rgba(10,22,18,${.55 * grad})`); g.addColorStop(1, `rgba(10,22,18,${.78 * grad})`)
    ctx.fillStyle = g; ctx.fillRect(0, 980, W, H - 980) }
}
// caption over footage: lines = [[text, color], ...]; rises line by line, fades at b
function capt(ctx, t, a, b, lines, y = 1330, size = 100, gap = null) {
  const k = fadeIO(t, a, b, .28); if (k <= 0) return
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 4
  lines.forEach(([s, c, sz], j) => { const p = inn(t, a + j * .1, .5)
    T(ctx, s, 80, y + j * (gap || (sz || size) * 1.02) + (1 - p) * 34, fd(sz || size), c || C.cream, 'left', k * p) })
  ctx.restore()
}
function brandPill(ctx, IMG, cx, cy, k, scale = 1) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(cx, cy); ctx.scale(scale * (.9 + .1 * eo(k)), scale * (.9 + .1 * eo(k)))
  ctx.font = f(58, 800); const w = 120 + ctx.measureText('OSNGEO.id').width + 60
  shadowCard(ctx, -w / 2, -60, w, 120, 60, C.cream, { a: .3, sh: 40, oy: 14 })
  brandMark(ctx, IMG, -w / 2 + 34, -36, 72); ctx.restore()
}
function flame(ctx, cx, cy, s, c) { ctx.save(); ctx.fillStyle = c; ctx.beginPath()
  ctx.moveTo(cx, cy - s * .55); ctx.bezierCurveTo(cx + s * .45, cy - s * .1, cx + s * .42, cy + s * .45, cx, cy + s * .5)
  ctx.bezierCurveTo(cx - s * .42, cy + s * .45, cx - s * .4, cy + s * .05, cx - s * .12, cy - s * .2)
  ctx.bezierCurveTo(cx - s * .08, cy + s * .02, cx + s * .05, cy - s * .1, cx, cy - s * .55); ctx.fill(); ctx.restore() }
function play(ctx, cx, cy, s, c) { ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - s * .3, cy - s * .38); ctx.lineTo(cx + s * .42, cy); ctx.lineTo(cx - s * .3, cy + s * .38); ctx.closePath(); ctx.fill(); ctx.restore() }
const LBL = {
  ss: { s: 'Sangat sering muncul', bg: C.clay, fg: C.cream, icon: true },
  s: { s: 'Sering muncul', bg: C.mint, fg: C.forest },
  k: { s: 'Kadang muncul', bg: C.sand2, fg: C.muted },
}
function label(ctx, x, y, kind, k, size = 22, pulse = 0) {
  if (k <= 0) return 0; const L = LBL[kind]; ctx.save(); ctx.globalAlpha *= clamp(k)
  ctx.font = f(size, 800); const tw = ctx.measureText(L.s).width, ic = L.icon ? size * 1.1 : 0, w = tw + size * 1.3 + ic, h = size * 1.75
  const s = (.6 + .4 * eo(k)) * (1 + .08 * pulse); ctx.translate(x, y + h / 2); ctx.scale(s, s); ctx.translate(-x, -(y + h / 2))
  if (pulse > 0) { ctx.save(); ctx.globalAlpha *= pulse * .35; rrect(ctx, x - 8, y - 8, w + 16, h + 16, (h + 16) / 2); ctx.fillStyle = L.bg; ctx.fill(); ctx.restore() }
  rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = L.bg; ctx.fill()
  if (L.icon) flame(ctx, x + size * .65 + ic * .35, y + h / 2, size * .9, L.fg)
  T(ctx, L.s, x + size * .65 + ic, y + h / 2 + size * .36, f(size, 800), L.fg); ctx.restore(); return w
}
const pulseAt = (t, t0) => { const d = (t - t0) / .5; return d < 0 || d > 1 ? 0 : Math.sin(d * Math.PI) }

// ================================================================ timings (video seconds = VO + 0.3)
const T_13 = 3.3, T_BINGUNG = 4.62, T_TENANG = 6.3, T_BRAND = 7.15, T_CUT1 = 8.55
const T_PECAH = 8.8, T_LABEL = 11.2, T_SS = 12.36, T_S = 13.65, T_K = 14.45, T_DULUAN = 15.6
const T_TAHAP = 18.44, T_BINGUNG2 = 20.55, T_BUKA = 21.72, T_SERING = 23.4, T_ADA = 24.7
const T_PAHAM = 26.7, T_EKSEKUSI = 27.62, T_BAHAS = 29.45, T_ANALISIS = 30.9
const T_TIAP = 32.28, T_DRILL = 33.9, T_10 = 35.4, T_5M = 36.39, T_KELAR = 37.07
const T_PENTING = 37.88, T_MULAI = 39.38, T_19 = 40.0, T_9 = 41.71, T_VID = 43.68, T_130 = 45.58, T_SEKALI = 48.5, T_SETAHUN = 49.5
const T_YUK = 51.0, T_OSN = 52.25, T_KLIK = 53.97, T_SELENGKAP = 55.0, DUR = 56.7

// ================================================================ S1 hook (clip 1)
const CHIPS = TOPICS.map((s, i) => { const left = i % 2 === 0, row = Math.floor(i / 2)
  return { s, x: left ? 50 + (row % 3) * 26 : 1030 - (row % 2) * 30, y: 300 + row * 128 + (left ? 0 : 60), left, r: ((i * 37) % 9 - 4) * .012 } })
function sceneHook(ctx, t) {
  footage(ctx, 0, t, { drift: .06, px: 540, py: 700 })
  // 13 bab: chips pile in around her
  CHIPS.forEach((c, i) => { const k = clamp((t - (T_13 + i * .055)) / .28); if (k <= 0) return
    const away = eo((t - T_BINGUNG) / 1.6), dx = (c.left ? -1 : 1) * away * 50, dy = Math.sin(i * 1.7 + t * 1.3) * 6
    ctx.save(); ctx.globalAlpha *= clamp(k) * (1 - .45 * away); ctx.font = f(30, 800); const w = ctx.measureText(c.s).width + 44
    const x = (c.left ? c.x : c.x - w) + dx, y = c.y + dy + (1 - eo(k)) * 40
    ctx.translate(x + w / 2, y + 30); ctx.rotate(c.r * (1 + away * 2)); ctx.scale(.8 + .2 * eo(k), .8 + .2 * eo(k)); ctx.translate(-(x + w / 2), -(y + 30))
    shadowCard(ctx, x, y, w, 60, 30, 'rgba(255,254,250,.94)', { a: .25, sh: 24, oy: 8 })
    T(ctx, c.s, x + w / 2, y + 41, f(30, 800), C.forest, 'center'); ctx.restore() })
  capt(ctx, t, 0.3, T_13 - .05, [['Materi OSN Geografi'], ['banyak banget!', C.clay]], 1360, 92)
  // "13 bab!" big number stamp
  const k13 = fadeIO(t, T_13, T_BINGUNG - .05, .2); if (k13 > 0) { const s = 1.25 - .25 * eo((t - T_13) / .35)
    ctx.save(); ctx.globalAlpha *= k13; ctx.translate(80, 1450); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 28
    T(ctx, '13', 0, 0, fd(250), C.clay); ctx.font = fd(250); T(ctx, 'bab!', ctx.measureText('13').width + 26, 0, fd(120), C.cream); ctx.restore() }
  capt(ctx, t, T_BINGUNG, 6.35, [['Bingung mulai'], ['dari mana?', C.clay]], 1360, 100)
}
// ================================================================ S2 relief (clip 2) -> push into her phone
const PHONE_P = [300, 1290]
function sceneTenang(ctx, t, IMG) {
  const z = eio((t - T_CUT1) / .5)
  footage(ctx, 1, t, { s: 1 + 2.2 * z, px: PHONE_P[0], py: PHONE_P[1], drift: .04, grad: 1 - z })
  capt(ctx, t, T_TENANG, T_CUT1, [['Tenang.']], 1330, 120)
  brandPill(ctx, IMG, 540, 1520, fadeIO(t, T_BRAND, T_CUT1 + .1, .3) * clamp((t - T_BRAND) / .35))
}
// ================================================================ S3 materi list with frequency labels (UI)
const ROWS = [['El Niño, La Niña, IOD & MJO', 'ss'], ['Gas rumah kaca & pemanasan global', 'ss'], ['Sirkulasi atmosfer & angin', 's'], ['Pola curah hujan & iklim', 's'],
  ['Radiasi & neraca energi', 's'], ['Awan, hujan & kelembapan', 's'], ['Arus laut & termohalin', 'k'], ['Siklon tropis', 'k']]
function sceneMateri(ctx, t, IMG) {
  background(ctx, t)
  headSwap(ctx, t, [[T_PECAH + .1, T_LABEL - .1, 'Dipecah per materi.', C.forest, 84], [T_LABEL, T_DULUAN - .1, 'Ada labelnya.', C.forest, 84], [T_DULUAN, 99, 'Mulai dari atas.', C.forest, 84]], 300)
  // phone grows out of her phone (match cut)
  const g = eo((t - T_CUT1) / .75), cx = lerp(PHONE_P[0], 540, g), cy = lerp(PHONE_P[1], 1130, g), sc = lerp(.32, 1, g)
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-540, -1130)
  const [sx, sy, sw, sh] = phone(ctx, 540, 1130, 700, 1270)
  ctx.save(); rrect(ctx, sx, sy, sw, sh, 70); ctx.clip()
  T(ctx, 'IKLIM', sx + 40, sy + 112, f(22, 800), C.clayDeep); T(ctx, 'Soal pendalaman', sx + 40, sy + 160, f(40, 800), C.ink)
  // tabs
  rrect(ctx, sx + 40, sy + 188, sw - 80, 58, 29); ctx.fillStyle = C.sand2; ctx.fill(); rrect(ctx, sx + 46, sy + 194, (sw - 92) / 2, 46, 23); ctx.fillStyle = C.forest; ctx.fill()
  T(ctx, 'Per materi', sx + 46 + (sw - 92) / 4, sy + 226, f(22, 800), C.cream, 'center'); T(ctx, 'Per paket', sx + sw - 46 - (sw - 92) / 4, sy + 226, f(22, 800), C.muted, 'center')
  const top = sy + 272, rh = 118, focus = clamp((t - T_DULUAN) / .5)
  ROWS.forEach(([name, kind], i) => { const k = inn(t, T_PECAH + .25 + i * .13, .4); if (k <= 0) return
    const y = top + i * rh + (1 - k) * 30, hl = kind === 'ss' ? pulseAt(t, T_SS) : kind === 's' ? pulseAt(t, T_S) : pulseAt(t, T_K)
    ctx.save(); ctx.globalAlpha *= k * (1 - (i > 0 ? .5 * focus : 0))
    if (i === 0 && focus > 0) { rrect(ctx, sx + 24, y - 6, sw - 48, rh - 8, 24); ctx.fillStyle = M.mix(C.cream, C.mint, focus); ctx.fill(); ctx.strokeStyle = C.forest; ctx.lineWidth = 4 * focus; ctx.stroke() }
    T(ctx, name, sx + 44, y + 40, f(27, 800), C.ink); T(ctx, '10 soal', sx + sw - 44, y + 40, f(22, 700), C.muted, 'right')
    label(ctx, sx + 44, y + 58, kind, clamp((t - (T_LABEL + i * .09)) / .3), 20, hl)
    ctx.fillStyle = C.line; ctx.fillRect(sx + 44, y + rh - 12, sw - 88, 2); ctx.restore() })
  ctx.restore()
  // "mulai dari sini" tag on the first row
  if (focus > 0) { const y = top + 18, x = sx + sw - 30; ctx.save(); ctx.globalAlpha *= focus; ctx.translate((1 - eo(focus)) * 30, 0)
    shadowCard(ctx, x - 20, y - 70, 260, 64, 32, C.forest, { a: .3 }); T(ctx, 'Mulai di sini', x + 110, y - 28, f(24, 800), C.cream, 'center')
    ctx.beginPath(); ctx.moveTo(x + 10, y - 8); ctx.lineTo(x + 30, y - 8); ctx.lineTo(x + 20, y + 8); ctx.closePath(); ctx.fillStyle = C.forest; ctx.fill(); ctx.restore() }
  ctx.restore()
}
// ================================================================ S4 tahap demi tahap -> buka video
const TAHAP = [['Tahap 1', 'Fondasi atmosfer dan energi'], ['Tahap 2', 'Udara bergerak'], ['Tahap 3', 'Air di atmosfer']]
function sceneTahap(ctx, t) {
  background(ctx, t)
  headSwap(ctx, t, [[18.1, T_BINGUNG2 - .1, 'Tahap demi tahap.', C.forest, 88], [T_BINGUNG2, T_BUKA + .05, 'Bingung konsepnya?', C.forest, 88]], 330)
  const x = 90, w = 900
  // spine
  const fill = eo((t - T_TAHAP - .3) / 1.4)
  ctx.fillStyle = C.line; ctx.fillRect(x + 62, 560, 6, 680); ctx.fillStyle = C.forest; ctx.fillRect(x + 62, 560, 6, 680 * fill * .5)
  TAHAP.forEach(([a, b], i) => { const k = inn(t, T_TAHAP - .2 + i * .25, .45); if (k <= 0) return
    const openAll = eo((t - T_BINGUNG2) / .5), open = i === 1 ? openAll : 0, y = 500 + i * 250 + (i === 2 ? openAll * 210 : 0)
    const h = 190 + open * 200, done = i === 0 ? clamp((t - (T_TAHAP + .5)) / .3) : 0, cur = i === 1
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 30)
    shadowCard(ctx, x, y, w, h, 34, C.cream, { a: cur ? .16 : .1, stroke: cur ? C.forest : null })
    ctx.beginPath(); ctx.arc(x + 65, y + 95, 36, 0, M.TAU); ctx.fillStyle = done > 0 ? C.forest : cur ? C.clay : C.sand2; ctx.fill()
    if (done > 0) I.check(ctx, x + 65, y + 95, 36, C.cream, done); else T(ctx, String(i + 1), x + 65, y + 106, f(30, 800), cur ? C.cream : C.muted, 'center')
    T(ctx, a.toUpperCase(), x + 130, y + 78, f(22, 800), C.clayDeep); T(ctx, b, x + 130, y + 126, f(40, 800), C.ink)
    if (cur) { const p = clamp((t - T_TAHAP - .8) / 1.2) * .6; rrect(ctx, x + 130, y + 150, 600, 10, 5); ctx.fillStyle = C.sand2; ctx.fill(); rrect(ctx, x + 130, y + 150, 600 * p, 10, 5); ctx.fillStyle = C.clay; ctx.fill() }
    if (i === 2) I.lock(ctx, x + w - 70, y + 95, 40, C.line)
    if (open > 0) { ctx.save(); ctx.globalAlpha *= open
      const press = pressAt(t, [T_BUKA]); ctx.font = f(30, 800)
      pill(ctx, x + 130, y + 220, 300, 84, 'Video konsep', { bg: C.forest, fg: C.cream, border: null, size: 30, press, icon: (c, ix, iy, s, col) => play(c, ix + 6, iy, s, col) })
      pill(ctx, x + 450, y + 220, 180, 84, 'Latihan', { size: 30 }); pill(ctx, x + 650, y + 220, 200, 84, 'Modul', { size: 30 })
      label(ctx, x + 130, y + 330, 'ss', 1, 22); ctx.restore() }
    ctx.restore() })
  const cp = cursorAt(t, [[T_BINGUNG2 + .3, 900, 1500], [T_BUKA - .1, 290, 1020], [T_BUKA + 2, 290, 1020]])
  cursor(ctx, cp[0], cp[1], pressAt(t, [T_BUKA]), fadeIO(t, T_BINGUNG2 + .3, 99, .3))
}
// ================================================================ S5 video konsep player
function ensoDiagram(ctx, x, y, w, h, t) {   // Pacific cross-section: trade winds weaken, warm pool slides east
  const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#dcebf2'); g.addColorStop(.42, '#cfe3ec'); g.addColorStop(.42, '#2f5f8a'); g.addColorStop(1, '#173a56')
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h)
  const ph = .5 + .5 * Math.sin((t - T_BUKA) * 1.3 - 1.4), wx = lerp(x + w * .2, x + w * .65, ph)
  const wp = ctx.createRadialGradient(wx, y + h * .46, 10, wx, y + h * .46, w * .32); wp.addColorStop(0, 'rgba(224,121,79,.95)'); wp.addColorStop(1, 'rgba(224,121,79,0)')
  ctx.fillStyle = wp; ctx.fillRect(x, y + h * .42, w, h * .58)
  ctx.fillStyle = '#7a8f5a'; ctx.fillRect(x, y + h * .3, w * .07, h * .12); ctx.fillRect(x + w * .93, y + h * .32, w * .07, h * .1)  // land edges
  for (let i = 0; i < 3; i++) arrow(ctx, x + w * (.75 - i * .22) - ph * 40, y + h * .2, Math.PI, 90 * (1.2 - ph * .7), 'rgba(22,41,35,.75)', 6)
  // cloud over the warm pool
  ctx.fillStyle = 'rgba(255,255,255,.95)'; for (const [dx, dy, r] of [[-40, 0, 34], [0, -14, 44], [44, 0, 32]]) { ctx.beginPath(); ctx.arc(wx + dx, y + h * .26 + dy, r, 0, M.TAU); ctx.fill() }
}
const VIDS = [['Gas rumah kaca & pemanasan global', 'ss'], ['Sirkulasi atmosfer global', 's'], ['Pola curah hujan', 's']]
function sceneVideo(ctx, t) {
  background(ctx, t)
  headSwap(ctx, t, [[T_BUKA + .2, T_SERING - .1, 'Buka videonya.', C.forest, 88], [T_SERING, 99, 'Yang sering keluar,', C.forest, 80]], 330)
  line2(ctx, t, [[T_ADA, 99, 'sudah ada videonya.', C.clay, 80]], 425)
  const k = eo((t - T_BUKA) / .55); if (k <= 0) return
  const x = 70, y = 520, w = 940, ph = 529
  ctx.save(); ctx.globalAlpha *= clamp(k * 1.5); const s = lerp(.55, 1, k); ctx.translate(280, 1012); ctx.scale(s, s); ctx.translate(-280, -1012)
  shadowCard(ctx, x, y, w, ph + 200, 36, C.cream, { a: .18, sh: 50, oy: 20 })
  ctx.save(); rrect(ctx, x, y, w, ph, 36); ctx.clip(); ctx.fillRect(x, y + 36, w, ph - 36); rrect(ctx, x, y, w, ph + 40, 36); ctx.clip()
  ensoDiagram(ctx, x, y, w, ph, t)
  // player chrome
  const pr = clamp((t - T_BUKA) / 9); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, y + ph - 60, w, 60)
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 90, y + ph - 32, w - 130, 6); ctx.fillStyle = C.clay; ctx.fillRect(x + 90, y + ph - 32, (w - 130) * pr, 6)
  ctx.fillStyle = C.cream; ctx.fillRect(x + 34, y + ph - 44, 8, 26); ctx.fillRect(x + 50, y + ph - 44, 8, 26)
  ctx.restore()
  T(ctx, 'El Niño, La Niña, IOD, dan MJO', x + 40, y + ph + 70, f(38, 800), C.ink)
  T(ctx, 'Video konsep · Iklim', x + 40, y + ph + 120, f(26, 700), C.muted)
  label(ctx, x + w - 330, y + ph + 92, 'ss', clamp((t - T_SERING) / .3), 22, pulseAt(t, T_SERING + .1))
  ctx.restore()
  VIDS.forEach(([s, kind], i) => { const kk = inn(t, T_ADA + i * .14, .4); if (kk <= 0) return; const yy = 1300 + i * 128
    ctx.save(); ctx.globalAlpha *= kk; ctx.translate(0, (1 - kk) * 30); shadowCard(ctx, 70, yy, 940, 108, 26, C.cream, { a: .1 })
    rrect(ctx, 90, yy + 14, 140, 80, 14); ctx.fillStyle = i === 0 ? C.clay : C.leaf; ctx.fill(); play(ctx, 162, yy + 54, 34, C.cream)
    T(ctx, s, 254, yy + 50, f(28, 800), C.ink); label(ctx, 254, yy + 62, kind, 1, 16); ctx.restore() })
}
// ================================================================ S6 belajar (clip 3) -> eksekusi
function sceneBelajar(ctx, t) {
  footage(ctx, 2, t, { drift: .05, px: 540, py: 900 })
  // mini player floating while she takes notes
  const k = fadeIO(t, 25.45, T_PAHAM - .1, .35); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - eo(clamp((t - 25.45) / .4))) * 30)
    shadowCard(ctx, 560, 260, 440, 248, 26, C.cream, { a: .35 }); ctx.save(); rrect(ctx, 572, 272, 416, 224, 18); ctx.clip(); ensoDiagram(ctx, 572, 272, 416, 224, t); ctx.restore()
    play(ctx, 780, 384, 60, 'rgba(255,255,255,.9)'); ctx.restore() }
  capt(ctx, t, T_PAHAM, T_EKSEKUSI - .05, [['Sudah paham?']], 1360, 104)
  capt(ctx, t, T_EKSEKUSI, 29.6, [['Eksekusi'], ['di tryout.', C.clay]], 1330, 110)
}
// ================================================================ S7 tryout result
const BAB = [['Iklim', .92], ['Kebencanaan', .8], ['Geomorfologi', .66], ['Kependudukan', .48]]
function sceneTryout(ctx, t) {
  background(ctx, t)
  headSwap(ctx, t, [[29.3, 99, 'Ada pembahasan', C.forest, 84]], 330)
  line2(ctx, t, [[T_ANALISIS - .1, 99, '+ analisis per bab.', C.clay, 84]], 425)
  if (!card(ctx, 70, 540, 940, 1060, inn(t, 29.2, .5))) return
  T(ctx, 'TRYOUT OSN-K · PAKET 3', 120, 620, f(24, 800), C.clayDeep); T(ctx, 'Hasil kamu', 120, 672, f(44, 800), C.ink)
  const sc = counter(t, 29.4, 30.6, 78), r = eo((t - 29.4) / 1.2) * .78
  ctx.lineWidth = 26; ctx.strokeStyle = C.sand2; ctx.beginPath(); ctx.arc(860, 660, 80, 0, M.TAU); ctx.stroke()
  ctx.strokeStyle = C.forest; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(860, 660, 80, -Math.PI / 2, -Math.PI / 2 + M.TAU * r); ctx.stroke(); ctx.lineCap = 'butt'
  T(ctx, String(sc), 860, 680, f(56, 800), C.forest, 'center')
  pill(ctx, 120, 770, 310, 76, 'Pembahasan', { bg: C.forest, fg: C.cream, border: null, size: 28, press: pressAt(t, [T_BAHAS + .2]) })
  pill(ctx, 450, 770, 250, 76, 'Leaderboard', { size: 28 })
  T(ctx, 'Analisis per bab', 120, 930, f(32, 800), C.ink, 'left', inn(t, T_ANALISIS - .2, .4))
  BAB.forEach(([s, v], i) => { const y = 990 + i * 140, p = eo((t - (T_ANALISIS + i * .12)) / .7) * v, kk = inn(t, T_ANALISIS - .1 + i * .08, .4)
    ctx.save(); ctx.globalAlpha *= kk; T(ctx, s, 120, y + 30, f(30, 700), C.ink); T(ctx, Math.round(p * 100) + '%', 960, y + 30, f(30, 800), v < .5 ? C.clayDeep : C.forest, 'right')
    rrect(ctx, 120, y + 56, 840, 22, 11); ctx.fillStyle = C.sand2; ctx.fill(); rrect(ctx, 120, y + 56, 840 * p, 22, 11); ctx.fillStyle = v < .5 ? C.clay : C.leaf; ctx.fill(); ctx.restore() })
  ctx.restore()
}
// ================================================================ S8 drill harian
function sceneDrill(ctx, t) {
  background(ctx, t)
  headSwap(ctx, t, [[T_TIAP - .1, 99, 'Tiap hari,', C.forest]], 340)
  line2(ctx, t, [[T_DRILL - .3, 99, 'drill harian.', C.clay]])
  if (!card(ctx, 70, 560, 940, 1020, inn(t, T_TIAP, .5))) return
  const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
  days.forEach((d, i) => { const x = 140 + i * 133, k = inn(t, T_TIAP + .3 + i * .1, .35), done = i < 4 || (i === 4 && t > T_KELAR)
    ctx.save(); ctx.globalAlpha *= k; ctx.beginPath(); ctx.arc(x, 680, 44, 0, M.TAU); ctx.fillStyle = done ? C.forest : C.sand; ctx.fill()
    if (done) I.check(ctx, x, 680, 40, C.clay, i === 4 ? inn(t, T_KELAR, .3) : 1); T(ctx, d, x, 760, f(24, 800), C.muted, 'center'); ctx.restore() })
  T(ctx, '10 soal', 130, 880, f(40, 800), C.ink, 'left', inn(t, T_10 - .1, .4))
  for (let i = 0; i < 10; i++) { const x = 140 + i * 89, d = clamp((t - (T_10 + i * .09)) / .2)
    ctx.beginPath(); ctx.arc(x, 950, 30, 0, M.TAU); ctx.fillStyle = M.mix(C.sand2, i === 6 ? C.clay : C.ok, d); ctx.fill()
    T(ctx, String(i + 1), x, 961, f(24, 800), d > .5 ? C.cream : C.muted, 'center') }
  const r = eo((t - T_5M) / .75), cx = 540, cy = 1250
  ctx.lineWidth = 34; ctx.strokeStyle = C.sand2; ctx.beginPath(); ctx.arc(cx, cy, 180, 0, M.TAU); ctx.stroke()
  ctx.strokeStyle = C.clay; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, 180, -Math.PI / 2, -Math.PI / 2 + M.TAU * r); ctx.stroke(); ctx.lineCap = 'butt'
  T(ctx, '5', cx, cy + 40, fd(150), C.forest, 'center', inn(t, T_5M, .4)); T(ctx, 'menit', cx, cy + 100, f(32, 800), C.muted, 'center', inn(t, T_5M + .1, .4))
  const kk = clamp((t - T_KELAR) / .35); if (kk > 0) { const s = 1.2 - .2 * eo(kk); ctx.save(); ctx.translate(800, 1450); ctx.rotate(-.08); ctx.scale(s, s); ctx.globalAlpha *= clamp(kk * 2)
    shadowCard(ctx, -150, -55, 300, 110, 55, C.forest, { a: .25 }); T(ctx, 'Kelar!', 0, 20, f(52, 800), C.cream, 'center'); ctx.restore() }
  ctx.restore()
}
// ================================================================ S9 "yang paling penting" (clip 2 again)
function scenePenting(ctx, t) {
  footage(ctx, 3, t, { drift: .05, px: 540, py: 800 })
  capt(ctx, t, T_PENTING, 39.8, [['Dan yang'], ['paling penting...', C.clay]], 1330, 100)
}
// ================================================================ S10 price
function scenePrice(ctx, t) {
  background(ctx, t)
  T(ctx, 'Mulai dari', 90, 330, f(44, 800), C.muted, 'left', inn(t, T_MULAI, .4))
  // Rp19.000 with rolling digits
  const pk = inn(t, T_19 - .15, .5); if (pk > 0) { ctx.save(); ctx.globalAlpha *= pk; const y = 520 + (1 - pk) * 30
    T(ctx, 'Rp', 90, y - 70, f(60, 800), C.forest); ctx.font = fd(220); const digits = '19.000'; let x = 180
    for (let i = 0; i < digits.length; i++) { const ch = digits[i], w = ctx.measureText(ch).width, roll = eo((t - (T_19 + i * .06)) / .55)
      ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y - 200, w + 8, 240); ctx.clip()
      if (ch === '.') T(ctx, ch, x, y, fd(220), C.forest)
      else { const n = +ch, from = (n + 6) % 10; for (const [d, off] of [[from, -roll], [n, 1 - roll]]) T(ctx, String(d), x, y + off * 210 * -1 + (off === 1 - roll ? 0 : 0), fd(220), C.forest, 'left', off === -roll ? 1 - roll : roll) }
      ctx.restore(); x += w }
    ctx.restore()
    chip(ctx, 90, 580, 'aja!', inn(t, 40.55, .35), { bg: C.clay, fg: C.cream, size: 34, border: null }) }
  if (!card(ctx, 70, 720, 940, 690, inn(t, T_9 - .3, .5))) return
  T(ctx, 'PAKET PEMULA', 120, 800, f(24, 800), C.clayDeep)
  const items = [[T_9, () => counter(t, T_9, T_9 + .7, 9) + ' paket tryout', 'OSN-K, OSN-P, Prediksi 2027'],
    [T_VID, () => 'Video konsep dasar', 'di setiap bab'], [T_130, () => counter(t, T_130, T_130 + .9, 130) + ' soal pendalaman', 'per materi, berlabel']]
  items.forEach(([t0, s, sub], i) => { const k = inn(t, t0, .45); if (k <= 0) return; const y = 880 + i * 170
    ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 30, 0)
    ctx.beginPath(); ctx.arc(160, y + 50, 42, 0, M.TAU); ctx.fillStyle = C.mint; ctx.fill(); I.check(ctx, 160, y + 50, 40, C.forest, inn(t, t0 + .15, .35))
    T(ctx, s(), 230, y + 50, f(46, 800), C.ink); T(ctx, sub, 230, y + 96, f(28, 600), C.muted); ctx.restore() })
  ctx.restore()
  // sekali bayar · berlaku 1 tahun
  const a = inn(t, T_SEKALI, .45); if (a > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 24)
    shadowCard(ctx, 70, 1450, 940, 130, 65, C.forest, { a: .25 })
    T(ctx, 'Sekali bayar', 130, 1535, f(44, 800), C.cream); const b = inn(t, T_SETAHUN, .4)
    T(ctx, '· berlaku 1 tahun', 420, 1535, f(44, 800), C.clay, 'left', b); ctx.restore() }
}
// ================================================================ S11 end (clip 4)
function sceneEnd(ctx, t, IMG) {
  footage(ctx, 4, t, { drift: .04, px: 540, py: 700, grad: 1 })
  const up = eo((t - T_OSN) / .5)
  capt(ctx, t, T_YUK, 99, [['Yuk, mulai', null, 92], ['sekarang di', null, 92]], 1130 - up * 0, 92)
  brandPill(ctx, IMG, 540, 1395, clamp((t - T_OSN) / .35), 1.05)
  const c = clamp((t - T_KLIK) / .35); if (c > 0) { const bob = Math.sin((t - T_KLIK) * 5) * 6 * clamp((t - T_KLIK - .4) / .3)
    ctx.save(); ctx.globalAlpha *= c; ctx.translate(0, (1 - eo(c)) * 30)
    shadowCard(ctx, 160, 1500, 760, 110, 55, C.clay, { a: .35 })
    T(ctx, 'Klik link di bio', 520, 1572, f(44, 800), C.cream, 'center'); arrow(ctx, 810, 1555 - bob, -Math.PI / 2, 44, C.cream, 7); ctx.restore() }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 16
  T(ctx, 'atau klik selengkapnya', 540, 1680, f(34, 700), C.cream, 'center', inn(t, T_SELENGKAP, .4)); ctx.restore()
  const out = clamp((t - (DUR - .45)) / .45); if (out > 0) { ctx.fillStyle = `rgba(10,22,18,${out * .0})`; ctx.fillRect(0, 0, W, H) }
}

// ================================================================ accents (seconds -> beats on the 112 bpm grid)
const HITS = [
  [B2(T_13), '13', 'thud'], ...TOPICS.slice(0, 13).filter((_, i) => i % 3 === 0).map((_, j) => [B2(T_13 + j * .165 + .05), 'chip' + j, 'tick']),
  [B2(T_BINGUNG), 'bingung', 'pop', { pitch: 'A5' }], [B2(T_TENANG), 'tenang', 'whoosh', { len: .4 }], [B2(T_BRAND), 'brand', 'bell', { pitch: 'D6' }],
  [B2(T_CUT1), 'push', 'whoosh', { len: .45 }], [B2(T_LABEL), 'labels', 'pop', { pitch: 'E6' }], [B2(T_SS), 'ss', 'tick'], [B2(T_S), 's', 'tick'], [B2(T_K), 'k', 'tick'], [B2(T_DULUAN), 'focus', 'click'],
  [B2(T_TAHAP - .2), 'tahap', 'whoosh', { len: .35 }], [B2(T_TAHAP + .5), 'check', 'tick'], [B2(T_BINGUNG2), 'open', 'pop', { pitch: 'A5' }], [B2(T_BUKA), 'buka', 'click'],
  [B2(T_SERING), 'flame', 'pop', { pitch: 'D6' }], [B2(T_ADA), 'vids', 'whoosh', { len: .3 }], [B2(25.3), 'cut3', 'whoosh', { len: .35 }],
  [B2(T_EKSEKUSI), 'eksekusi', 'thud'], [B2(29.3), 'tryout', 'whoosh', { len: .35 }], [B2(T_BAHAS + .2), 'bahas', 'click'], [B2(T_ANALISIS), 'analisis', 'tick'],
  [B2(32.1), 'drill', 'whoosh', { len: .35 }], [B2(T_10), '10', 'tick'], [B2(T_KELAR), 'kelar', 'bell', { pitch: 'A5' }],
  [B2(37.45), 'cut2b', 'whoosh', { len: .35 }], [B2(T_19), 'price', 'bell', { pitch: 'D6' }], [B2(T_9), '9', 'pop', { pitch: 'D6' }], [B2(T_VID), 'vid', 'pop', { pitch: 'E6' }],
  [B2(T_130), '130', 'pop', { pitch: 'A6' }], [B2(T_SEKALI), 'sekali', 'thud'], [B2(T_SETAHUN), 'setahun', 'tick'],
  [B2(50.4), 'end', 'whoosh', { len: .4 }], [B2(T_OSN), 'osn', 'bell', { pitch: 'D6' }], [B2(T_KLIK), 'klik', 'pop', { pitch: 'A5' }],
]

// ================================================================ timeline  [a, b, fn, crossfade-in]
const SCENES = [
  [0, 6.3, sceneHook, 0], [6.0, 9.05, sceneTenang, .3], [T_CUT1 + .05, 18.15, sceneMateri, .4], [17.85, 21.95, sceneTahap, .3], [21.7, 25.6, sceneVideo, .25],
  [25.3, 29.55, sceneBelajar, .3], [29.2, 32.3, sceneTryout, .3], [32.0, 37.75, sceneDrill, .3], [37.45, 39.75, scenePenting, .3], [39.45, 50.75, scenePrice, .3], [50.4, 99, sceneEnd, .35],
]
await M.film({
  fonts: [fd(96), font(40, 500, U), font(40, 800, U)],
  images: { logo: 'assets/logo-mark.svg' },
  hits: HITS,
  samples: 6,
  draw(ctx, u, t, IMG) {
    ctx.fillStyle = C.sand; ctx.fillRect(0, 0, W, H)
    for (let j = 0; j < SCENES.length; j++) { const [a, b, fn, xf] = SCENES[j]
      if (t < a || t > b) continue
      const next = SCENES[j + 1], alpha = xf > 0 ? clamp((t - a) / xf) : 1
      ctx.save(); ctx.globalAlpha = alpha; fn(ctx, t, IMG); ctx.restore()
      void next }
    const ui = (t > T_CUT1 + .3 && t < 25.6) || (t > 29.4 && t < 37.6) || (t > 39.6 && t < 50.6)
    if (ui) brandMark(ctx, IMG, 90, 140, 46, .9)
  },
});
