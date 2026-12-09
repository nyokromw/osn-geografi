// Paket Kelas, semester genap: pure function of time. window.seek(t) paints frame t.
// Scenes timed against the placed VO (vo_src + 0.3 s); accents on the 100 bpm grid of the reused score.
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

// ---------------------------------------------------------------- data (sample)
const NAMES = ['Rani Pratiwi', 'Dimas Pratama', 'Nadia Putri', 'Fajar Nugroho', 'Salsa Amelia', 'Bagus Setiawan', 'Aulia Rahma', 'Rizky Maulana', 'Intan Permata', 'Yoga Saputra']
const PW = ['Hn4vQ8ta', 'p7Kw2xRm', 'Zt9mE3qa', 'Lr6uB2wn', 'Qe8hT5ka', 'Wm3nC7ys', 'Gy5rP9de', 'Ux2kF6sb', 'Vb7tN4mq', 'Jc4wH8rz']
const user = (i) => 'timosn' + String(i + 1).padStart(2, '0')


const B = (t) => (t - 0.01497) / 0.599157
const fadeIO = (t, a, b, d = 0.3) => clamp(Math.min((t - a) / d, (b - t) / d))

// ---------------------------------------------------------------- S1: the calendar turns, the selection gets closer, the team is not ready
const T_GENAP = 4.25, T_SELEKSI = 5.9, T_TIM = 8.2
function calendar(ctx, t, x, y, w, h) {
  shadowCard(ctx, x, y, w, h, 30, C.cream, { a: .14 })
  // binder rings
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + 110 + i * (w - 220) / 5, y + 6, 14, 0, M.TAU); ctx.fillStyle = C.forest2; ctx.fill() }
  // the page flips from Desember to Januari on "genap"
  const flip = eio((t - (T_GENAP - .35)) / .7)
  const month = flip < .5 ? 'Desember 2026' : 'Januari 2027', label = flip < .5 ? 'Semester ganjil' : 'Semester genap'
  const sy = Math.abs(Math.cos(flip * Math.PI))
  ctx.save(); ctx.translate(0, y + 40); ctx.scale(1, Math.max(.02, sy)); ctx.translate(0, -(y + 40))
  rrect(ctx, x + 30, y + 40, w - 60, 140, 20); ctx.fillStyle = flip < .5 ? C.sand2 : C.forest; ctx.fill()
  T(ctx, month, x + 70, y + 125, fd(70), flip < .5 ? C.forest : C.cream)
  T(ctx, label.toUpperCase(), x + w - 70, y + 122, f(24, 800), flip < .5 ? C.muted : C.clay, 'right')
  // day grid
  const first = flip < .5 ? 1 : 4, days = flip < .5 ? 31 : 31   // Des 2026 starts Tue (1), Jan 2027 starts Fri (4)
  ;['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach((d, i) => T(ctx, d, x + 80 + i * (w - 120) / 7, y + 240, f(22, 800), C.muted, 'center'))
  for (let d = 1; d <= days; d++) { const k = d - 1 + first, col = k % 7, row = Math.floor(k / 7)
    const cx = x + 80 + col * (w - 120) / 7, cy = y + 300 + row * 74
    const mark = false
    if (mark) { ctx.beginPath(); ctx.arc(cx, cy - 10, 30, 0, M.TAU); ctx.fillStyle = C.clay; ctx.fill() }
    T(ctx, String(d), cx, cy, f(28, mark ? 800 : 600), mark ? C.ink : col >= 5 ? C.clayDeep : C.ink, 'center') }
  ctx.restore()
}
function timeline(ctx, t, x, y, w) {   // weeks running toward the selection flag
  shadowCard(ctx, x, y, w, 300, 30, C.cream, { a: .14 })
  T(ctx, 'Menuju seleksi OSN', x + 50, y + 70, f(30, 800), C.ink)
  const lx = x + 60, lw = w - 220, ly = y + 180
  rrect(ctx, lx, ly - 7, lw, 14, 7); ctx.fillStyle = C.sand2; ctx.fill()
  const p = lerp(.12, .8, eio((t - T_SELEKSI) / 1.6)); rrect(ctx, lx, ly - 7, lw * p, 14, 7); ctx.fillStyle = C.clay; ctx.fill()
  T(ctx, 'Hari ini', lx, ly + 52, f(22, 700), C.muted, 'left')
  ctx.beginPath(); ctx.arc(lx + lw * p, ly, 20, 0, M.TAU); ctx.fillStyle = C.forest; ctx.fill()
  // flag
  const fx = x + w - 110; ctx.fillStyle = C.forest; ctx.fillRect(fx, ly - 90, 6, 100)
  ctx.beginPath(); ctx.moveTo(fx + 6, ly - 90); ctx.lineTo(fx + 80, ly - 70); ctx.lineTo(fx + 6, ly - 50); ctx.fillStyle = C.clay; ctx.fill()
  T(ctx, 'Seleksi', fx + 4, ly + 52, f(22, 800), C.clayDeep, 'center')
}
function roster(ctx, t, x, y, w, h) {
  shadowCard(ctx, x, y, w, h, 28, C.cream, { a: .12 })
  ctx.strokeStyle = 'rgba(29,65,56,.10)'; ctx.lineWidth = 2
  for (let ry = y + 150; ry < y + h - 30; ry += 70) { ctx.beginPath(); ctx.moveTo(x + 30, ry); ctx.lineTo(x + w - 30, ry); ctx.stroke() }
  T(ctx, 'Tim OSN Geografi', x + 50, y + 84, fd(56), C.forest)
  T(ctx, 'Tryout?', x + 520, y + 134, f(24, 700), C.muted); T(ctx, 'Bab lemah?', x + 700, y + 134, f(24, 700), C.muted)
  NAMES.slice(0, 7).forEach((n, i) => { const ry = y + 200 + i * 70
    T(ctx, (i + 1) + '. ' + n, x + 50, ry, fd(44), C.ink)
    const q = clamp((t - (T_TIM + .3) - i * .1) / .35)
    if (q > 0) { T(ctx, '?', x + 560, ry + (1 - q) * 12, fd(50), C.clay, 'center', q); T(ctx, '?', x + 760, ry + (1 - q) * 12, fd(50), C.clay, 'center', q) } })
}
function sceneHook(ctx, t, IMG) {
  smallLabel(ctx, 'Untuk guru pembina OSN Geografi', 90, 250, clamp((5.6 - t) / .3))
  // headline: the address, then the season, then the deadline, then the doubt
  const L = [[-1, 3.2, 'Bapak dan Ibu', 'pembina OSN…'], [3.2, 5.75, 'Semester genap', 'di depan mata.'], [5.75, T_TIM, 'Seleksi OSN', 'makin dekat.'], [T_TIM, 99, 'Tim Anda', 'sudah siap?']]
  for (const [a, b, l1, l2] of L) { const k = a < 0 ? clamp((b - t) / .3) : fadeIO(t, a, b); if (k <= 0) continue
    const p1 = a < 0 ? 1 : inn(t, a, .45), p2 = a < 0 ? inn(t, .6, .45) : inn(t, a + .08, .45)
    T(ctx, l1, 90, 350 + (1 - p1) * 26, fd(100), C.forest, 'left', k * p1); T(ctx, l2, 90, 456 + (1 - p2) * 26, fd(100), C.clay, 'left', k * p2) }
  // calendar holds until the timeline slides up beside it
  const cal = clamp((T_TIM - t) / .35)
  if (cal > 0) { ctx.save(); ctx.globalAlpha *= cal * inn(t, 0, .5); const sh = eio((t - (T_SELEKSI - .3)) / .7) * -40
    calendar(ctx, t, 90, 580 + sh, 900, 680); ctx.restore() }
  const tl = inn(t, T_SELEKSI - .2, .55) * clamp((T_TIM - t) / .35)
  if (tl > 0) { ctx.save(); ctx.globalAlpha *= tl; ctx.translate(0, (1 - tl) * 60); timeline(ctx, t, 90, 1235, 900); ctx.restore() }
  const r = inn(t, T_TIM - .1, .55); if (r > 0) { ctx.save(); ctx.globalAlpha *= r; ctx.translate(0, (1 - r) * 50); roster(ctx, t, 90, 580, 900, 760); ctx.restore() }
}

// ---------------------------------------------------------------- S2: chips dock into the class card, logo on "OSNGEO.id"
const T_CARD = 10.6, T_LOGO = 13.15
function sceneReveal(ctx, t, IMG) {
  T(ctx, 'Siapkan sekarang,', 90, 330, fd(64), C.muted, 'left', inn(t, 10.3, .4) * clamp((15.05 - t) / .3))
  const cardX = 90, cardY = 640, cw = 900, ch = 560
  const cp = inn(t, T_CARD, .6)
  ctx.save(); ctx.globalAlpha *= cp; shadowCard(ctx, cardX, cardY + (1 - cp) * 60, cw, ch, 34, C.cream, { a: .14 }); ctx.restore()
  smallLabel(ctx, 'Paket Kelas · Platinum', cardX + 60, cardY + 92, cp)
  T(ctx, 'Tim OSN Geografi', cardX + 60, cardY + 168, f(58, 800), C.forest, 'left', cp)
  T(ctx, '1 guru + 10 siswa · akses 1 tahun', cardX + 60, cardY + 222, f(30, 500), C.muted, 'left', inn(t, T_CARD + .4, .5))
  for (let i = 0; i < 11; i++) {
    const guru = i === 0, k = inn(t, T_CARD + .1 + i * 0.06, .9)
    const sx = 140 + (i % 4) * 250, sy = 1400 + Math.floor(i / 4) * 150
    const dx = cardX + 60 + (guru ? 0 : (i - 1) % 5 * 150 + 170), dy = cardY + 300 + (guru ? 60 : Math.floor((i - 1) / 5) * 140)
    const x = lerp(sx, dx, k), y = lerp(sy, dy, k) - Math.sin(k * Math.PI) * 120
    const r = guru ? 62 : 54, a = clamp((t - T_CARD + .1) / .3)
    ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = 'rgba(22,41,35,.18)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6
    ctx.beginPath(); ctx.arc(x + r, y + r, r, 0, M.TAU); ctx.fillStyle = guru ? C.clay : C.forest2; ctx.fill(); ctx.restore()
    ctx.save(); ctx.globalAlpha *= a
    if (guru) T(ctx, 'Guru', x + r, y + r + 10, f(26, 800), C.ink, 'center')
    else { const n = NAMES[i - 1].split(' '); T(ctx, n[0][0] + n[1][0], x + r, y + r + 11, f(30, 800), C.cream, 'center') }
    ctx.restore()
  }
  const lp = inn(t, T_LOGO, .5); brandMark(ctx, IMG, 90, 380 + (1 - lp) * 20, 92, lp)
}

// ---------------------------------------------------------------- S3: checkout, then the accounts appear on their words
const T_PAY = 15.95, T_PAID = 16.6, T_GURU = 17.2, T_ROWS = 18.75
function sceneCheckout(ctx, t, IMG) {
  const x = 90, y = 560, w = 900, h = 860, p = inn(t, 15.05, .5)
  superLine(ctx, t, 15.05, 17.35, 'Sekali bayar', 'di website.', 330)
  ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 50)
  shadowCard(ctx, x, y, w, h, 34, C.cream)
  const paid = clamp((t - T_PAID) / .45)
  T(ctx, 'Pembayaran', x + 60, y + 100, f(44, 800), C.forest)
  T(ctx, 'osngeo.id/pembayaran', x + w - 60, y + 100, f(24, 600), C.muted, 'right')
  rrect(ctx, x + 60, y + 150, w - 120, 190, 22); ctx.fillStyle = C.sand; ctx.fill()
  T(ctx, 'Paket Kelas', x + 100, y + 220, f(36, 800), C.ink); T(ctx, '1 guru + 10 siswa · Platinum · 1 tahun', x + 100, y + 268, f(26, 500), C.muted)
  T(ctx, 'Rp990.000', x + w - 100, y + 238, f(46, 800), C.forest, 'right')
  T(ctx, 'Metode pembayaran', x + 60, y + 410, f(26, 700), C.muted)
  ;[['Virtual Account', 1], ['ShopeePay', 0], ['DANA', 0]].forEach(([m, sel], i) => {
    const bx = x + 60 + i * 262, by = y + 440
    rrect(ctx, bx, by, 240, 96, 18); ctx.fillStyle = sel ? C.mint : C.cream; ctx.fill(); ctx.strokeStyle = sel ? C.forest : C.line; ctx.lineWidth = sel ? 3 : 2; ctx.stroke()
    T(ctx, m, bx + 120, by + 58, f(26, 700), C.forest, 'center') })
  const press = pressAt(t, [T_PAY]); const proc = t > T_PAY + .1 && t < T_PAID
  const bx = x + 60, by = y + h - 220, bw = w - 120, bh = 120
  ctx.save(); const s = 1 - .03 * press; ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(s, s); ctx.translate(-(bx + bw / 2), -(by + bh / 2))
  rrect(ctx, bx, by, bw, bh, 26); ctx.fillStyle = paid > 0 ? C.ok : C.forest; ctx.fill()
  if (paid > 0) { I.check(ctx, bx + bw / 2 - 250, by + bh / 2, 46, C.cream, paid); T(ctx, 'Pembayaran berhasil', bx + bw / 2 + 20, by + bh / 2 + 13, f(38, 800), C.cream, 'center', paid) }
  else if (proc) { ctx.save(); ctx.translate(bx + bw / 2 - 150, by + bh / 2); ctx.rotate((t - T_PAY) * 8); ctx.strokeStyle = C.cream; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 1.4); ctx.stroke(); ctx.restore()
    T(ctx, 'Memproses…', bx + bw / 2 + 20, by + bh / 2 + 13, f(38, 800), C.cream, 'center') }
  else T(ctx, 'Bayar Rp990.000', bx + bw / 2, by + bh / 2 + 13, f(40, 800), C.cream, 'center')
  ctx.restore(); ctx.restore()
  const [cx, cy] = cursorAt(t, [[15.1, 1000, 1700], [15.8, x + w / 2 + 120, by + 60], [17.2, x + w / 2 + 140, by + 70]])
  cursor(ctx, cx, cy, press, clamp((t - 15.15) / .3) * clamp((17.35 - t) / .3))
}
function classPanel(ctx, t) {
  const x = 60, y = 520, w = 960, h = 1060
  shadowCard(ctx, x, y, w, h, 30, C.cream)
  smallLabel(ctx, 'Paket Kelas · Platinum', x + 50, y + 70)
  T(ctx, 'Tim OSN Geografi', x + 50, y + 132, f(48, 800), C.forest)
  T(ctx, '10 siswa · berlaku sampai Jan 2028', x + 50, y + 180, f(26, 500), C.muted)
  pill(ctx, x + 50, y + 214, 300, 66, 'Cetak kartu login', { size: 24, icon: (c, ix, iy, s, col) => I.printer(c, ix, iy, s, col) })
  pill(ctx, x + 370, y + 214, 300, 66, 'Salin daftar login', { size: 24, icon: (c, ix, iy, s, col) => I.copy(c, ix, iy, s, col) })
  const ty = y + 320
  ctx.fillStyle = C.sand; rrect(ctx, x + 30, ty, w - 60, 60, 14); ctx.fill()
  T(ctx, 'Akun', x + 60, ty + 40, f(26, 800), C.muted); T(ctx, 'Login', x + 450, ty + 40, f(26, 800), C.muted)
  const gp = inn(t, T_GURU, .4)
  ctx.save(); ctx.globalAlpha *= gp; const gy = ty + 72; ctx.translate((1 - gp) * 24, 0)
  rrect(ctx, x + 30, gy, w - 60, 66, 14); ctx.fillStyle = 'rgba(224,121,79,.12)'; ctx.fill()
  I.user(ctx, x + 72, gy + 34, 38, C.clay); T(ctx, 'Akun guru (Anda)', x + 106, gy + 45, f(30, 800), C.ink); T(ctx, 'dashboard kelas', x + 450, gy + 45, f(28, 600), C.muted); ctx.restore()
  for (let i = 0; i < 10; i++) {
    const rp = inn(t, T_ROWS + i * 0.08, .35); if (rp <= 0) continue
    const ry = ty + 150 + i * 62
    ctx.save(); ctx.globalAlpha *= rp; ctx.translate((1 - rp) * 24, 0)
    if (i % 2 === 0) { rrect(ctx, x + 30, ry, w - 60, 62, 10); ctx.fillStyle = 'rgba(247,241,232,.6)'; ctx.fill() }
    I.user(ctx, x + 72, ry + 31, 30, C.leaf); T(ctx, 'Siswa ' + (i + 1), x + 106, ry + 41, f(26, 600), C.ink)
    T(ctx, user(i), x + 450, ry + 42, f(28, 800), C.forest); dots(ctx, x + 690, ry + 31, 8, 5, C.muted)
    ctx.restore()
  }
}
function sceneAccounts(ctx, t, IMG) {
  superLine(ctx, t, 17.3, 20.0, '1 guru + 10 siswa,', 'langsung jadi.', 330)
  const p = inn(t, 17.1, .5)
  ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 40); classPanel(ctx, t); ctx.restore()
}

// ---------------------------------------------------------------- S4: the student side, Platinum, five tiles on their words
const TILES = [[22.2, '39', 'paket', 'tryout'], [23.86, '78', 'paket', 'pendalaman'], [25.8, '13', 'modul', 'belajar'], [26.85, 'Semua', 'video', 'materi'], [28.25, '7', 'simulasi', 'interaktif']]
function phone(ctx, t, x, y, w, h, IMG) {
  ctx.save(); ctx.shadowColor = 'rgba(22,41,35,.3)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30
  rrect(ctx, x, y, w, h, 70); ctx.fillStyle = '#0f1d18'; ctx.fill(); ctx.restore()
  const ix = x + 18, iy = y + 18, iw = w - 36, ih = h - 36
  ctx.save(); rrect(ctx, ix, iy, iw, ih, 54); ctx.clip(); ctx.fillStyle = C.sand; ctx.fillRect(ix, iy, iw, ih)
  rrect(ctx, x + w / 2 - 70, iy + 14, 140, 34, 17); ctx.fillStyle = '#0f1d18'; ctx.fill()
  brandMark(ctx, IMG, ix + 30, iy + 70, 44)
  const gy = iy + 150; rrect(ctx, ix + 24, gy, iw - 48, 300, 30); ctx.fillStyle = C.forest; ctx.fill()
  T(ctx, 'Halo, Rani!', ix + 56, gy + 82, fd(64), C.cream); T(ctx, 'Tim OSN Geografi', ix + 56, gy + 128, f(24, 600), C.mint2)
  const bp = inn(t, 20.6, .45); ctx.save(); ctx.globalAlpha *= .35 + .65 * bp
  rrect(ctx, ix + 56, gy + 160, 250, 54, 27); ctx.fillStyle = bp > .5 ? C.clay : 'rgba(255,254,250,.15)'; ctx.fill(); I.lock(ctx, ix + 86, gy + 186, 28, C.ink, bp)
  T(ctx, 'Akses Platinum', ix + 112, gy + 196, f(24, 800), C.ink); ctx.restore()
  T(ctx, 'Berlaku sampai Jan 2028', ix + 56, gy + 260, f(22, 600), C.mint2, 'left', bp)
  ;[['Tryout & prediksi', 'Prediksi OSN 2027'], ['Pendalaman materi', 'Iklim dan perubahan iklim'], ['Modul & video', 'Perpetaan dan SIG'], ['Simulasi', 'Lab Iklim Bumi']].forEach(([a, b], i) => {
    const ry = gy + 340 + i * 130; rrect(ctx, ix + 24, ry, iw - 48, 112, 22); ctx.fillStyle = C.cream; ctx.fill()
    T(ctx, a, ix + 56, ry + 48, f(26, 800), C.ink); T(ctx, b, ix + 56, ry + 84, f(22, 500), C.muted)
    const u = inn(t, 20.9 + i * .12, .4); I.lock(ctx, ix + iw - 80, ry + 52, 30, u > .5 ? C.ok : C.muted, u) })
  ctx.restore()
}
function sceneStudent(ctx, t, IMG) {
  smallLabel(ctx, 'Dari sisi siswa', 90, 250, inn(t, 19.75, .4))
  T(ctx, 'Akses Platinum.', 90, 350, fd(96), C.forest, 'left', inn(t, 19.85, .5))
  const p = inn(t, 19.75, .7); phone(ctx, t, 70, lerp(H, 440, p), 560, 1060, IMG)
  TILES.forEach(([t0, n, a, b], i) => { const k = inn(t, t0 - .05, .45); if (k <= 0) return
    const tx = 660, ty = 440 + i * 200, last = i === 4
    ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 60, 0)
    shadowCard(ctx, tx, ty, 360, 180, 26, last ? C.clay : C.cream, { a: .14 })
    const num = isNaN(Number(n)) ? n : String(Math.round(Number(n) * eo((t - t0) / .5)))
    T(ctx, num, tx + 30, ty + (isNaN(Number(n)) ? 92 : 100), f(isNaN(Number(n)) ? 60 : 84, 800), last ? C.ink : C.forest)
    T(ctx, a + ' ' + b, tx + 30, ty + 148, f(25, 700), last ? C.ink : C.muted)
    ctx.restore() })
}

// ---------------------------------------------------------------- S5: teacher dashboard
const KPI = [['Siswa aktif 7 hari', '9/10', 'mengerjakan tryout atau latihan', 32.6], ['Rata-rata akurasi tryout', '71%', '38 sesi tryout', 33.75], ['Sesi pendalaman', '46', 'latihan per topik', 99], ['Belum mulai', '1', 'siswa', 99]]
const WEAK = [['Perpetaan dan Interpretasi Informasi Geospasial', 48], ['Iklim dan Perubahan Iklim', 57], ['Kependudukan dan Dinamika Penduduk', 63]]
const T_WEAK = 35.1
function sceneDashboard(ctx, t, IMG) {
  smallLabel(ctx, 'Dashboard guru · Tampilan ilustrasi', 90, 250, inn(t, 29.95, .4))
  T(ctx, 'Pantau dari', 90, 350, fd(96), C.forest, 'left', inn(t, 30.0, .5))
  T(ctx, 'dashboard guru.', 90, 452, fd(96), C.clay, 'left', inn(t, 30.1, .5))
  KPI.forEach(([l, v, hnt, t0], i) => { const k = inn(t, 30.2 + i * .08, .5)
    const x = 60 + (i % 2) * 490, y = 540 + Math.floor(i / 2) * 250
    const hl = clamp((t - t0) / .3) * clamp((t0 + 1.4 - t) / .3)
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 30)
    shadowCard(ctx, x, y, 470, 220, 26, C.cream, { a: .12, stroke: hl > 0 ? `rgba(224,121,79,${hl})` : null })
    T(ctx, l, x + 34, y + 60, f(28, 700), C.muted)
    T(ctx, v, x + 34, y + 150, f(84, 800), hl > 0 ? C.clayDeep : C.forest); T(ctx, hnt, x + 34, y + 196, f(23, 500), C.muted)
    ctx.restore() })
  const wp = inn(t, T_WEAK - .5, .5), hl = clamp((t - T_WEAK) / .3) * clamp((37.0 - t) / .3)
  ctx.save(); ctx.globalAlpha *= wp; ctx.translate(0, (1 - wp) * 30)
  shadowCard(ctx, 60, 1050, 960, 400, 26, C.cream, { a: .12, stroke: hl > 0 ? `rgba(224,121,79,${hl})` : null })
  T(ctx, 'Topik terlemah kelas', 100, 1116, f(32, 800), C.ink)
  WEAK.forEach(([n, a], i) => { const y = 1180 + i * 88, fill = eo((t - T_WEAK - i * .12) / .7)
    T(ctx, n, 100, y, f(24, 600), C.ink); T(ctx, Math.round(a * fill) + '%', 980, y, f(24, 800), C.clayDeep, 'right')
    rrect(ctx, 100, y + 18, 880, 14, 7); ctx.fillStyle = C.sand2; ctx.fill(); rrect(ctx, 100, y + 18, 880 * a / 100 * fill, 14, 7); ctx.fillStyle = C.clay; ctx.fill() })
  ctx.restore()
}

// ---------------------------------------------------------------- S6: class time goes to the weakest chapter
function sceneFokus(ctx, t, IMG) {
  T(ctx, 'Fokus ke bab', 90, 350, fd(100), C.forest, 'left', inn(t, 36.85, .45))
  T(ctx, 'yang paling perlu.', 90, 456, fd(100), C.clay, 'left', inn(t, 36.95, .45))
  const p = inn(t, 36.8, .55); ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 40)
  shadowCard(ctx, 90, 560, 900, 900, 34, C.cream, { a: .14 })
  smallLabel(ctx, 'Rencana latihan kelas · minggu ini', 140, 640)
  // the weakest topic slides to the top as the focus
  const rise = eio((t - 37.9) / .7)
  const items = [['Iklim dan Perubahan Iklim', 57, 'Video konsep + 15 soal pendalaman'], ['Kependudukan', 63, 'Tryout mingguan'], ['Perpetaan dan SIG', 48, '20 soal pendalaman + pembahasan bersama']]
  items.forEach(([n, a, plan], i) => { let slot = i; if (i === 2) slot = lerp(2, 0, rise); else slot = i + rise
    const y = 690 + slot * 230, focus = i === 2
    rrect(ctx, 130, y, 820, 200, 24); ctx.fillStyle = focus ? M.mix(C.cream, C.forest, rise) : C.sand; ctx.fill()
    if (focus) { ctx.strokeStyle = C.clay; ctx.lineWidth = 4 * rise; if (rise > 0) ctx.stroke() }
    const fg = focus && rise > .5 ? C.cream : C.ink, mut = focus && rise > .5 ? C.mint2 : C.muted
    T(ctx, (focus ? 'Pertemuan 1 · ' : 'Berikutnya · ') + a + '%', 170, y + 56, f(22, 800), focus && rise > .5 ? C.clay : C.clayDeep)
    T(ctx, n, 170, y + 112, f(40, 800), fg); T(ctx, plan, 170, y + 160, f(26, 600), mut) })
  ctx.restore()
}

// ---------------------------------------------------------------- S7 price + S8 end
function scenePrice(ctx, t, IMG) {
  const p = inn(t, 40.4, .6)
  ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 60)
  shadowCard(ctx, 90, 560, 900, 860, 40, C.forest, { a: .3, sh: 60, oy: 30 })
  T(ctx, 'Paket Kelas', 150, 690, fd(84), C.cream)
  const n = inn(t, 41.4, .5); T(ctx, 'Rp990.000', 150, 860 + (1 - n) * 20, f(128, 800), C.clay, 'left', n)
  T(ctx, 'sekali bayar · berlaku 1 tahun', 150, 930, f(32, 600), C.mint2, 'left', inn(t, 43.6, .4))
  ;['1 akun guru + 10 akun siswa', 'Akses Platinum untuk semua akun', 'Dashboard guru: pantau nilai tiap siswa'].forEach((s, i) => {
    const k = inn(t, 42.3 + i * .25, .4); const y = 1040 + i * 80
    ctx.save(); ctx.globalAlpha *= k; ctx.beginPath(); ctx.arc(170, y - 10, 22, 0, M.TAU); ctx.fillStyle = C.clay; ctx.fill(); I.check(ctx, 170, y - 10, 26, C.ink, 1)
    T(ctx, s, 214, y, f(32, 700), C.cream); ctx.restore() })
  const lp = inn(t, 44.8, .45); if (lp > 0) { ctx.save(); ctx.globalAlpha *= lp; rrect(ctx, 150, 1300 + (1 - lp) * 16, 640, 76, 38); ctx.fillStyle = C.clay; ctx.fill()
    T(ctx, '< Rp100.000 per siswa', 470, 1351 + (1 - lp) * 16, f(36, 800), C.ink, 'center'); ctx.restore() }
  ctx.restore()
}
function sceneEnd(ctx, t, IMG) {
  const k = inn(t, 46.8, .6)
  brandMark(ctx, IMG, 90, 520 + (1 - k) * 20, 120, k)
  T(ctx, 'Mulai semester genap', 90, 860, fd(108), C.forest, 'left', inn(t, 46.9, .5))
  T(ctx, 'dengan tim yang siap.', 90, 980, fd(108), C.clay, 'left', inn(t, 47.6, .5))
  const b = inn(t, 49.3, .5); ctx.save(); ctx.globalAlpha *= b
  shadowCard(ctx, 90, 1120 + (1 - b) * 20, 900, 130, 65, C.forest, { a: .25 })
  T(ctx, 'Pesan Paket Kelas di osngeo.id', 540, 1200 + (1 - b) * 20, f(42, 800), C.cream, 'center'); ctx.restore()
  T(ctx, 'Rp990.000 · 1 guru + 10 siswa · 1 tahun', 90, 1350, f(36, 700), C.muted, 'left', inn(t, 49.7, .4))
  T(ctx, 'Tampilan ilustrasi', 90, 1410, f(22, 600), '#9aa39f', 'left', inn(t, 50.0, .4))
}

// ---------------------------------------------------------------- accents (seconds -> beats on the 100 bpm grid)
const HITS = [
  [B(T_GENAP), 'flip', 'whoosh', { len: .35 }], [B(T_SELEKSI), 'timeline', 'tick'], [B(T_TIM + .3), 'roster ?', 'pop', { pitch: 'A5' }],
  [B(T_CARD + .4), 'chips dock', 'thud'], [B(T_LOGO), 'logo', 'bell', { pitch: 'D6' }],
  [B(T_PAY), 'click bayar', 'click'], [B(T_PAID), 'paid', 'bell', { pitch: 'A5' }], [B(T_GURU), 'guru', 'tick'], [B(T_ROWS), 'rows', 'tick'],
  [B(20.6), 'platinum', 'bell', { pitch: 'D6' }],
  ...TILES.map(([t0, n]) => [B(t0), 'tile ' + n, 'tick']),
  [B(30.2), 'dashboard', 'whoosh', { len: .35 }], [B(32.6), 'aktif', 'tick'], [B(33.75), 'akurasi', 'tick'], [B(T_WEAK), 'terlemah', 'tick'],
  [B(37.9), 'fokus', 'whoosh', { len: .35 }],
  [B(41.4), 'price', 'thud'], [B(44.8), 'per siswa', 'tick'], [B(49.3), 'end', 'bell', { pitch: 'D6' }],
]

// ---------------------------------------------------------------- timeline
const SCENES = [
  [0, 10.3, sceneHook], [10.3, 15.05, sceneReveal], [15.05, 17.35, sceneCheckout], [17.35, 19.75, sceneAccounts],
  [19.75, 29.95, sceneStudent], [29.95, 36.8, sceneDashboard], [36.8, 40.4, sceneFokus], [40.4, 46.8, scenePrice], [46.8, 99, sceneEnd],
]
const XF = 0.35
M.film({
  fonts: [fd(96), font(40, 500, U), font(40, 800, U)],
  images: { logo: 'assets/logo-mark.svg' },
  hits: HITS,
  samples: 8,
  draw(ctx, u, t, IMG) {
    background(ctx, t)
    for (const [a, b, fn] of SCENES) {
      if (t < a - XF || t > b + 0.001) continue
      const alpha = a === 0 ? clamp((b - t) / XF) : clamp((t - (a - XF)) / XF) * clamp((b - t) / XF)
      if (alpha <= 0) continue
      ctx.save(); ctx.globalAlpha = alpha; fn(ctx, t, IMG); ctx.restore()
    }
    const bm = clamp((t - 15.05) / .4) * clamp((46.7 - t) / .3)
    if (bm > 0) brandMark(ctx, IMG, 90, 150, 46, bm * .9)
  },
});
