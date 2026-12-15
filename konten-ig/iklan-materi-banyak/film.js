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

// ---------------------------------------------------------------- S6 drill harian  (VO 22.72–26.59)
const T_10 = 24.65, T_5M = 25.45, T_KELAR = 25.95
function sceneDrill(ctx, t) {
  headSwap(ctx, t, [[22.75, 99, 'Drill harian', C.forest]], 340)
  line2(ctx, t, [[23.4, 99, 'tiap hari.', C.clay]])
  if (!card(ctx, 70, 560, 940, 1020, inn(t, 22.9, .5))) return
  // week streak
  const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
  days.forEach((d, i) => { const x = 140 + i * 128, k = inn(t, 23.2 + i * .1, .35), done = i < 4 || (i === 4 && t > T_KELAR)
    ctx.save(); ctx.globalAlpha *= k; ctx.beginPath(); ctx.arc(x, 680, 44, 0, M.TAU); ctx.fillStyle = done ? C.forest : C.sand; ctx.fill()
    if (done) I.check(ctx, x, 680, 40, C.clay, i === 4 ? inn(t, T_KELAR, .3) : 1); T(ctx, d, x, 760, f(24, 800), C.muted, 'center'); ctx.restore() })
  // 10 questions fill
  T(ctx, '10 soal', 130, 880, f(40, 800), C.ink, 'left', inn(t, T_10 - .1, .4))
  for (let i = 0; i < 10; i++) { const x = 140 + i * 88, d = clamp((t - (T_10 + i * .12)) / .2)
    ctx.beginPath(); ctx.arc(x, 950, 30, 0, M.TAU); ctx.fillStyle = M.mix(C.sand2, i === 6 ? C.clay : C.ok, d); ctx.fill()
    T(ctx, String(i + 1), x, 961, f(24, 800), d > .5 ? C.cream : C.muted, 'center') }
  // timer ring
  const r = eo((t - T_5M) / .9), cx = 540, cy = 1250
  ctx.lineWidth = 34; ctx.strokeStyle = C.sand2; ctx.beginPath(); ctx.arc(cx, cy, 180, 0, M.TAU); ctx.stroke()
  ctx.strokeStyle = C.clay; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, 180, -Math.PI / 2, -Math.PI / 2 + M.TAU * r); ctx.stroke(); ctx.lineCap = 'butt'
  T(ctx, '5', cx, cy + 40, fd(150), C.forest, 'center', inn(t, T_5M, .4)); T(ctx, 'menit', cx, cy + 100, f(32, 800), C.muted, 'center', inn(t, T_5M + .1, .4))
  const kk = clamp((t - T_KELAR) / .4); if (kk > 0) { const s = 1.2 - .2 * eo(kk); ctx.save(); ctx.translate(800, 1450); ctx.rotate(-.08); ctx.scale(s, s); ctx.globalAlpha *= clamp(kk * 2)
    shadowCard(ctx, -150, -55, 300, 110, 55, C.forest, { a: .25 }); T(ctx, 'Kelar!', 0, 20, f(52, 800), C.cream, 'center'); ctx.restore() }
  ctx.restore()
}

