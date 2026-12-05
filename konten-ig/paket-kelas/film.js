// Paket Kelas OSNGEO.id: pure function of time. window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Scenes are timed in seconds against the placed VO (audio/vo_words.json),
// accents (HITS) are converted to beats on the measured grid.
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
const HITS = [
  [B(0.62), 'paper', 'tick'],
  [B(7.04), 'q1 card', 'pop', { pitch: 'A5' }],
  [B(8.52), 'q2 card', 'pop', { pitch: 'D6' }],
  [B(11.0), 'chips dock', 'thud'],
  [B(12.04), 'logo', 'bell', { pitch: 'D6' }],
  [B(15.45), 'click bayar', 'click'],
  [B(16.45), 'paid', 'bell', { pitch: 'A5' }],
  [B(19.4), 'rows', 'tick'],
  [B(22.75), 'reveal pw', 'click'],
  [B(23.62), 'click cetak', 'click'],
  [B(25.05), 'click salin', 'click'],
  [B(25.6), 'chat', 'pop', { pitch: 'E6' }],
  [B(29.72), 'platinum', 'bell', { pitch: 'D6' }],
  [B(30.56), '39', 'tick'], [B(32.6), '78', 'tick'], [B(34.72), '13', 'tick'], [B(36.12), 'video', 'tick'],
  [B(39.84), 'kpi aktif', 'tick'], [B(40.6), 'kpi akurasi', 'tick'], [B(42.76), 'weak', 'tick'],
  [B(46.1), 'reset click', 'click'], [B(46.75), 'new pw', 'bell', { pitch: 'A5' }],
  [B(48.84), 'price', 'thud'],
  [B(52.4), 'end', 'bell', { pitch: 'D6' }],
];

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

// ---------------------------------------------------------------- S1 + S2: the roster
function roster(ctx, t, IMG, blur = 0) {
  const x = 90, y = 560, w = 900, h = 1000
  ctx.save(); if (blur > 0) ctx.filter = `blur(${blur}px)`
  shadowCard(ctx, x, y, w, h, 28, C.cream, { a: .12 })
  // ruled paper
  ctx.strokeStyle = 'rgba(29,65,56,.10)'; ctx.lineWidth = 2
  for (let ry = y + 170; ry < y + h - 40; ry += 76) { ctx.beginPath(); ctx.moveTo(x + 30, ry); ctx.lineTo(x + w - 30, ry); ctx.stroke() }
  ctx.strokeStyle = 'rgba(224,121,79,.35)'; ctx.beginPath(); ctx.moveTo(x + 96, y + 30); ctx.lineTo(x + 96, y + h - 30); ctx.stroke()
  T(ctx, 'Tim OSN Geografi', x + 120, y + 92, fd(62), C.forest)
  T(ctx, 'Nama', x + 120, y + 150, f(28, 700), C.muted); T(ctx, 'Tryout?', x + 505, y + 150, f(28, 700), C.muted); T(ctx, 'Bab lemah?', x + 680, y + 150, f(28, 700), C.muted)
  NAMES.forEach((n, i) => {
    const t0 = 0.15 + i * 0.28, ry = y + 230 + i * 76
    const p = clamp((t - t0) / 0.5); if (p <= 0) return
    ctx.save(); ctx.beginPath(); ctx.rect(x + 110, ry - 52, 380 * p + 2, 70); ctx.clip()
    T(ctx, (i + 1) + '. ' + n, x + 120, ry - 8, fd(52), C.ink); ctx.restore()
    const q = clamp((t - 3.7 - i * 0.12) / 0.35)
    if (q > 0) { T(ctx, '?', x + 560, ry - 6 + (1 - q) * 12, fd(54), C.clay, 'center', q); T(ctx, '?', x + 760, ry - 6 + (1 - q) * 12, fd(54), C.clay, 'center', q) }
  })
  ctx.restore()
}
function opener(ctx, t) {
  const a = clamp((3.75 - t) / .35); if (a <= 0) return
  smallLabel(ctx, 'Untuk guru pembina OSN Geografi', 90, 250, a)
  T(ctx, 'Bapak dan Ibu', 90, 350, fd(96), C.forest, 'left', a)
  T(ctx, 'pembina OSN…', 90, 450, fd(96), C.clay, 'left', a)
}
function sceneProblem(ctx, t, IMG) {
  opener(ctx, t)
  // gentle push on the roster
  const z = Math.exp(lerp(0, Math.log(1.06), eio(t / 10)))
  ctx.save(); ctx.translate(W / 2, 1060); ctx.scale(z, z); ctx.translate(-W / 2, -1060)
  const bl = 8 * eio((t - 6.7) / 0.6)
  roster(ctx, t, IMG, bl); ctx.restore()
  superLine(ctx, t, 3.75, 6.8, 'Menyiapkan tim OSN', 'itu tidak mudah.', 350)
  // the two questions
  const qs = [[7.04 - .1, 'Siapa yang sudah berlatih?', 700], [8.52 - .1, 'Bab mana yang masih lemah?', 1020]]
  qs.forEach(([t0, s, y], i) => { const p = inn(t, t0, .5); if (p <= 0) return
    const a = clamp((10.75 - t) / .35); const x = 90 + (1 - p) * (i ? 120 : -120)
    ctx.save(); ctx.globalAlpha = p * a; shadowCard(ctx, x, y, 900, 190, 30, C.forest, { a: .25, sh: 40, oy: 18 })
    T(ctx, s, x + 56, y + 118, fd(66), C.cream); ctx.restore() })
}

// ---------------------------------------------------------------- S3: chips dock into the class card
function sceneReveal(ctx, t, IMG) {
  const cardX = 90, cardY = 640, cw = 900, ch = 560
  const cp = inn(t, 10.4, .6)
  ctx.save(); ctx.globalAlpha = cp; shadowCard(ctx, cardX, cardY + (1 - cp) * 60, cw, ch, 34, C.cream, { a: .14 }); ctx.restore()
  smallLabel(ctx, 'Paket Kelas · Platinum', cardX + 60, cardY + 92, cp)
  T(ctx, 'Tim OSN Geografi', cardX + 60, cardY + 168, f(58, 800), C.forest, 'left', cp)
  T(ctx, '1 guru + 10 siswa · akses 1 tahun', cardX + 60, cardY + 222, f(30, 500), C.muted, 'left', inn(t, 10.8, .5))
  // 11 chips: start on a loose grid (from the roster rows), arc into two docked rows
  for (let i = 0; i < 11; i++) {
    const guru = i === 0, k = inn(t, 10.5 + i * 0.06, .9)
    const sx = 140 + (i % 4) * 250, sy = 1400 + Math.floor(i / 4) * 150
    const dx = cardX + 60 + (guru ? 0 : (i - 1) % 5 * 150 + 170), dy = cardY + 300 + (guru ? 60 : Math.floor((i - 1) / 5) * 140)
    const x = lerp(sx, dx, k), y = lerp(sy, dy, k) - Math.sin(k * Math.PI) * 120
    const r = guru ? 62 : 54
    ctx.save(); ctx.globalAlpha = clamp((t - 10.3) / .3); ctx.shadowColor = 'rgba(22,41,35,.18)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6
    ctx.beginPath(); ctx.arc(x + r, y + r, r, 0, M.TAU); ctx.fillStyle = guru ? C.clay : C.forest2; ctx.fill(); ctx.restore()
    ctx.save(); ctx.globalAlpha = clamp((t - 10.3) / .3)
    if (guru) { T(ctx, 'Guru', x + r, y + r + 10, f(26, 800), C.ink, 'center') }
    else { const n = NAMES[i - 1].split(' '); T(ctx, n[0][0] + n[1][0], x + r, y + r + 11, f(30, 800), C.cream, 'center') }
    ctx.restore()
  }
  // logo lockup lands on "OSNGEO.id"
  const lp = inn(t, 12.0, .5); brandMark(ctx, IMG, 90, 380 + (1 - lp) * 20, 92, lp)
  T(ctx, 'Kenalkan,', 90, 330, fd(64), C.muted, 'left', inn(t, 10.2, .4) * clamp((14.3 - t) / .3))
}

// ---------------------------------------------------------------- S4: checkout
function sceneCheckout(ctx, t, IMG) {
  const x = 90, y = 560, w = 900, h = 860, p = inn(t, 14.3, .5)
  superLine(ctx, t, 14.3, 17.95, 'Sekali bayar,', 'kelas langsung jadi.', 330)
  ctx.save(); ctx.globalAlpha = p; ctx.translate(0, (1 - p) * 50)
  shadowCard(ctx, x, y, w, h, 34, C.cream)
  const paid = clamp((t - 16.3) / .45)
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
  // button: idle -> pressed -> processing -> success
  const press = pressAt(t, [15.45]); const proc = t > 15.6 && t < 16.3
  const bx = x + 60, by = y + h - 220, bw = w - 120, bh = 120
  ctx.save(); const s = 1 - .03 * press; ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(s, s); ctx.translate(-(bx + bw / 2), -(by + bh / 2))
  rrect(ctx, bx, by, bw, bh, 26); ctx.fillStyle = paid > 0 ? C.ok : C.forest; ctx.fill()
  if (paid > 0) { I.check(ctx, bx + bw / 2 - 250, by + bh / 2, 46, C.cream, paid); T(ctx, 'Pembayaran berhasil', bx + bw / 2 + 20, by + bh / 2 + 13, f(38, 800), C.cream, 'center', paid) }
  else if (proc) { ctx.save(); ctx.translate(bx + bw / 2 - 150, by + bh / 2); ctx.rotate((t - 15.6) * 8); ctx.strokeStyle = C.cream; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 1.4); ctx.stroke(); ctx.restore()
    T(ctx, 'Memproses…', bx + bw / 2 + 20, by + bh / 2 + 13, f(38, 800), C.cream, 'center') }
  else T(ctx, 'Bayar Rp990.000', bx + bw / 2, by + bh / 2 + 13, f(40, 800), C.cream, 'center')
  ctx.restore()
  T(ctx, 'Kelas & 10 akun siswa dibuat otomatis', x + w / 2, by - 36, f(28, 700), C.ok, 'center', clamp((t - 16.6) / .4))
  ctx.restore()
  const [cx, cy] = cursorAt(t, [[14.5, 1000, 1700], [15.25, x + w / 2 + 120, by + 60], [17, x + w / 2 + 140, by + 70]])
  cursor(ctx, cx, cy, press, clamp((t - 14.5) / .3) * clamp((17.9 - t) / .3))
}

// ---------------------------------------------------------------- S5 + S6: class panel, accounts, print, copy
function classPanel(ctx, t, IMG, { rowsFrom = 19.4, reveal = 22.75 } = {}) {
  const x = 60, y = 520, w = 960, h = 1250
  shadowCard(ctx, x, y, w, h, 30, C.cream)
  smallLabel(ctx, 'Paket Kelas · Platinum', x + 50, y + 70)
  T(ctx, 'Tim OSN Geografi', x + 50, y + 132, f(48, 800), C.forest); ctx.font = f(48, 800); I.pencil(ctx, x + 70 + ctx.measureText('Tim OSN Geografi').width, y + 116, 30, C.leaf)
  T(ctx, '10 siswa · berlaku sampai 5 Des 2027', x + 50, y + 180, f(26, 500), C.muted)
  const pc = pressAt(t, [23.62]), ps = pressAt(t, [25.05])
  pill(ctx, x + 50, y + 214, 300, 66, 'Cetak kartu login', { size: 24, press: pc, icon: (c, ix, iy, s, col) => I.printer(c, ix, iy, s, col) })
  pill(ctx, x + 370, y + 214, 300, 66, 'Salin daftar login', { size: 24, press: ps, icon: (c, ix, iy, s, col) => I.copy(c, ix, iy, s, col) })
  // table header
  const ty = y + 330
  ctx.fillStyle = C.sand; rrect(ctx, x + 30, ty, w - 60, 60, 14); ctx.fill()
  T(ctx, 'Siswa', x + 60, ty + 40, f(26, 800), C.muted); T(ctx, 'Login', x + 450, ty + 40, f(26, 800), C.muted)
  // guru row
  const gp = inn(t, 18.05, .4)
  ctx.save(); ctx.globalAlpha = gp; const gy = ty + 72
  rrect(ctx, x + 30, gy, w - 60, 66, 14); ctx.fillStyle = 'rgba(224,121,79,.12)'; ctx.fill()
  I.user(ctx, x + 72, gy + 34, 38, C.clay); T(ctx, 'Akun guru (Anda)', x + 106, gy + 45, f(30, 800), C.ink); T(ctx, 'dashboard kelas', x + 450, gy + 45, f(28, 600), C.muted); ctx.restore()
  for (let i = 0; i < 10; i++) {
    const rp = inn(t, rowsFrom + i * 0.14, .35); if (rp <= 0) continue
    const ry = ty + 150 + i * 72
    ctx.save(); ctx.globalAlpha = rp; ctx.translate((1 - rp) * 24, 0)
    if (i % 2 === 0) { rrect(ctx, x + 30, ry, w - 60, 72, 10); ctx.fillStyle = 'rgba(247,241,232,.6)'; ctx.fill() }
    T(ctx, 'Belum mengisi nama', x + 60, ry + 46, f(27, 500), '#8a948f')
    const hl = i === 0 ? clamp((t - 21.2) / .3) * clamp((23.4 - t) / .3) : 0
    if (hl > 0) { ctx.save(); ctx.globalAlpha *= hl; rrect(ctx, x + 435, ry + 10, 215, 52, 10); ctx.fillStyle = 'rgba(224,121,79,.18)'; ctx.fill(); ctx.restore() }
    T(ctx, user(i), x + 450, ry + 47, f(31, 800), C.forest)
    const show = i === 0 && t > reveal
    I.eye(ctx, x + 690, ry + 36, 34, C.leaf, show ? 1 : 0)
    if (show) T(ctx, PW[0], x + 724, ry + 47, f(30, 700), C.clayDeep, 'left', inn(t, reveal, .3)); else dots(ctx, x + 734, ry + 36, 8, 5, C.muted)
    ctx.restore()
  }
}
function sceneAccounts(ctx, t, IMG) {
  superLine(ctx, t, 17.9, 23.4, '1 guru + 10 siswa,', 'akun langsung siap.', 330)
  const p = inn(t, 17.75, .5)
  ctx.save(); ctx.globalAlpha = p; ctx.translate(0, (1 - p) * 40); classPanel(ctx, t, IMG); ctx.restore()
  const [cx, cy] = cursorAt(t, [[19.5, 980, 1800], [22.3, 760, 1008], [22.9, 752, 1010], [23.45, 230, 770]])
  cursor(ctx, cx, cy, pressAt(t, [22.75]), clamp((t - 19.6) / .3))
}
function scenePrint(ctx, t, IMG) {
  // panel stays; camera eases up a little to make room for the sheet
  const cam = eio((t - 23.5) / .8) * -60
  ctx.save(); ctx.translate(0, cam); classPanel(ctx, t, IMG, { rowsFrom: -10, reveal: -10 }); ctx.restore()
  const scrim = Math.max(inn(t, 23.8, .5) * (1 - eio((t - 24.95) / .5)), inn(t, 25.4, .5)) * clamp((27.7 - t) / .3)
  if (scrim > 0) { ctx.save(); ctx.globalAlpha *= scrim * .75; ctx.fillStyle = C.sand; ctx.fillRect(0, 480, W, H); ctx.restore() }
  superLine(ctx, t, 23.5, 27.6, 'Cetak kartu login,', 'atau kirim ke grup.', 330)
  // printed sheet: 10 login cards slide up from the bottom
  const sp = inn(t, 23.8, .7) * (1 - eio((t - 24.95) / .5))
  if (sp > 0) { const sy = lerp(H + 40, 760, sp)
    ctx.save(); ctx.translate(30, 0); shadowCard(ctx, 40, sy, 940, 1060, 10, '#ffffff', { a: .22, sh: 50, oy: 24 })
    for (let i = 0; i < 10; i++) { const cx = 70 + (i % 2) * 450, cy = sy + 40 + Math.floor(i / 2) * 200
      ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = C.line; ctx.lineWidth = 2; rrect(ctx, cx, cy, 430, 180, 14); ctx.stroke(); ctx.restore()
      T(ctx, 'OSNGEO.id · Tim OSN Geografi', cx + 24, cy + 40, f(21, 800), C.clayDeep)
      T(ctx, user(i), cx + 24, cy + 96, f(38, 800), C.forest); T(ctx, PW[i], cx + 24, cy + 142, f(30, 600), C.ink); T(ctx, 'osngeo.id/login', cx + 250, cy + 142, f(20, 600), C.muted) }
    ctx.restore() }
  // toast + chat bubble
  const tp = inn(t, 25.2, .4) * clamp((27.7 - t) / .3)
  if (tp > 0) { ctx.save(); ctx.globalAlpha = tp; shadowCard(ctx, 90, 1520 + (1 - tp) * 30, 900, 92, 46, C.forest, { a: .25 })
    I.check(ctx, 150, 1566 + (1 - tp) * 30, 34, C.mint2); T(ctx, 'Daftar login disalin. Tempel ke grup WhatsApp kelas.', 190, 1576 + (1 - tp) * 30, f(26, 700), C.cream); ctx.restore() }
  const bp = inn(t, 25.6, .5)
  if (bp > 0) { ctx.save(); ctx.globalAlpha = bp; const by = 860 + (1 - bp) * 50
    T(ctx, 'Grup Tim OSN Geografi', 130, by - 24, f(24, 800), C.muted)
    shadowCard(ctx, 110, by, 760, 600, 34, '#dff3e3', { a: .18 })
    T(ctx, 'Login OSNGEO.id · Tim OSN Geografi', 150, by + 66, f(32, 800), C.ink); T(ctx, 'osngeo.id/login', 150, by + 114, f(30, 600), C.forest)
    for (let i = 0; i < 6; i++) T(ctx, `${user(i)} / ${PW[i]}`, 150, by + 190 + i * 58, f(32, 600), C.ink, 'left', inn(t, 25.8 + i * .08, .3))
    T(ctx, '…', 150, by + 186 + 6 * 58 - 10, f(28, 700), C.muted); T(ctx, '07.15', 830, by + 570, f(20, 600), C.muted, 'right'); ctx.restore() }
  const [cx, cy] = cursorAt(t, [[23.4, 230, 770], [23.62, 210, 710], [24.6, 210, 712], [25.0, 520, 710], [27.5, 900, 1500]])
  cursor(ctx, cx, cy + cam, Math.max(pressAt(t, [23.62]), pressAt(t, [25.05])), clamp((27.6 - t) / .3))
}

// ---------------------------------------------------------------- S7: student side, Platinum
function phone(ctx, t, x, y, w, h, IMG) {
  ctx.save(); ctx.shadowColor = 'rgba(22,41,35,.3)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30
  rrect(ctx, x, y, w, h, 70); ctx.fillStyle = '#0f1d18'; ctx.fill(); ctx.restore()
  const ix = x + 18, iy = y + 18, iw = w - 36, ih = h - 36
  ctx.save(); rrect(ctx, ix, iy, iw, ih, 54); ctx.clip(); ctx.fillStyle = C.sand; ctx.fillRect(ix, iy, iw, ih)
  rrect(ctx, x + w / 2 - 70, iy + 14, 140, 34, 17); ctx.fillStyle = '#0f1d18'; ctx.fill()
  brandMark(ctx, IMG, ix + 30, iy + 70, 44)
  // greeting card
  const gy = iy + 150; rrect(ctx, ix + 24, gy, iw - 48, 300, 30); ctx.fillStyle = C.forest; ctx.fill()
  T(ctx, 'Halo, Rani!', ix + 56, gy + 82, fd(64), C.cream); T(ctx, 'Tim OSN Geografi', ix + 56, gy + 128, f(24, 600), C.mint2)
  const bp = inn(t, 29.6, .45); ctx.save(); ctx.globalAlpha = .35 + .65 * bp
  rrect(ctx, ix + 56, gy + 160, 250, 54, 27); ctx.fillStyle = bp > .5 ? C.clay : 'rgba(255,254,250,.15)'; ctx.fill(); I.lock(ctx, ix + 86, gy + 186, 28, C.ink, bp)
  T(ctx, 'Akses Platinum', ix + 112, gy + 196, f(24, 800), C.ink); ctx.restore()
  T(ctx, 'Berlaku sampai 5 Des 2027', ix + 56, gy + 260, f(22, 600), C.mint2, 'left', bp)
  // list rows unlocking
  ;[['Tryout & prediksi', 'Soal Latihan OSN-K Paket 13'], ['Pendalaman materi', 'Iklim dan perubahan iklim'], ['Modul belajar', 'Perpetaan dan SIG'], ['Video konsep', 'Membaca data iklim BMKG']].forEach(([a, b], i) => {
    const ry = gy + 340 + i * 130; rrect(ctx, ix + 24, ry, iw - 48, 112, 22); ctx.fillStyle = C.cream; ctx.fill()
    T(ctx, a, ix + 56, ry + 48, f(26, 800), C.ink); T(ctx, b, ix + 56, ry + 84, f(22, 500), C.muted)
    const u = inn(t, 29.9 + i * .12, .4); I.lock(ctx, ix + iw - 80, ry + 52, 30, u > .5 ? C.ok : C.muted, u) })
  ctx.restore()
}
function sceneStudent(ctx, t, IMG) {
  smallLabel(ctx, 'Dari sisi siswa', 90, 300, inn(t, 27.6, .4))
  T(ctx, 'Langsung berlatih.', 90, 400, fd(96), C.forest, 'left', inn(t, 27.7, .5))
  const p = inn(t, 27.6, .7); const px = 90, py = lerp(H, 470, p), pw = 560, ph = 1060
  phone(ctx, t, px, py, pw, ph, IMG)
  // stat tiles stacked to the right of the phone, each on its word
  const S = [[30.0, '39', 'tryout &', 'prediksi'], [32.04, '78', 'pendalaman', 'materi'], [34.16, '13', 'modul', 'belajar'], [35.56, 'Semua', 'video', 'pembelajaran']]
  S.forEach(([t0, n, a, b], i) => { const k = inn(t, t0, .45); if (k <= 0) return
    const tx = 690, ty = 520 + i * 240
    ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * 60, 0)
    shadowCard(ctx, tx, ty, 320, 210, 26, i === 3 ? C.clay : C.cream, { a: .14 })
    const num = n === 'Semua' ? n : String(Math.round(Number(n) * eo((t - t0) / .5)))
    T(ctx, num, tx + 30, ty + (n === 'Semua' ? 96 : 110), f(n === 'Semua' ? 64 : 92, 800), i === 3 ? C.ink : C.forest)
    T(ctx, a, tx + 30, ty + 152, f(26, 700), i === 3 ? C.ink : C.muted); T(ctx, b, tx + 30, ty + 184, f(26, 700), i === 3 ? C.ink : C.muted)
    ctx.restore() })
}

// ---------------------------------------------------------------- S8 + S9: teacher dashboard
const KPI = [['Siswa aktif 7 hari', '9/10', 'mengerjakan tryout atau latihan', 38.9], ['Rata-rata akurasi tryout', '71%', '38 sesi tryout', 39.9], ['Sesi pendalaman', '46', 'latihan per topik', 41.0], ['Belum mulai', '1', 'siswa', 41.4]]
const WEAK = [['Perpetaan dan Interpretasi Informasi Geospasial', 48], ['Iklim dan Perubahan Iklim', 57], ['Kependudukan dan Dinamika Penduduk', 63]]
const ROWS = [['Rani Pratiwi', 'timosn01', '3×', '82%', 'Iklim', '5 Des'], ['Dimas Pratama', 'timosn04', '2×', '64%', 'Perpetaan', '4 Des'], ['Nadia Putri', 'timosn03', '3×', '77%', 'Kependudukan', '5 Des'], ['Fajar Nugroho', 'timosn02', '1×', '58%', 'Perpetaan', '2 Des']]
function dashboard(ctx, t, IMG) {
  // KPI grid
  KPI.forEach(([l, v, hnt, t0], i) => { const k = inn(t, 37.4 + i * .08, .5)
    const x = 60 + (i % 2) * 490, y = 600 + Math.floor(i / 2) * 250
    const hl = clamp((t - t0) / .3) * clamp((t0 + 1.6 - t) / .3)
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 30)
    shadowCard(ctx, x, y, 470, 220, 26, C.cream, { a: .12, stroke: hl > 0 ? `rgba(224,121,79,${hl})` : null })
    T(ctx, l, x + 34, y + 60, f(28, 700), C.muted)
    T(ctx, v, x + 34, y + 150, f(84, 800), hl > 0 ? C.clayDeep : C.forest); T(ctx, hnt, x + 34, y + 196, f(23, 500), C.muted)
    ctx.restore() })
  // weakest topics
  const wp = inn(t, 42.2, .5)
  ctx.save(); ctx.globalAlpha = wp; ctx.translate(0, (1 - wp) * 30)
  shadowCard(ctx, 60, 1110, 960, 400, 26, C.cream, { a: .12, stroke: clamp((t - 42.76) / .3) > 0 ? `rgba(224,121,79,${clamp((t - 42.76) / .3) * clamp((44.3 - t) / .3)})` : null })
  T(ctx, 'Topik terlemah kelas', 100, 1176, f(32, 800), C.ink)
  WEAK.forEach(([n, a], i) => { const y = 1240 + i * 88, fill = eo((t - 42.8 - i * .12) / .7)
    T(ctx, n, 100, y, f(24, 600), C.ink); T(ctx, Math.round(a * fill) + '%', 980, y, f(24, 800), C.clayDeep, 'right')
    rrect(ctx, 100, y + 18, 880, 14, 7); ctx.fillStyle = C.sand2; ctx.fill(); rrect(ctx, 100, y + 18, 880 * a / 100 * fill, 14, 7); ctx.fillStyle = C.clay; ctx.fill() })
  ctx.restore()
}
function table(ctx, t, x, y, IMG) {
  shadowCard(ctx, x, y, 960, 560, 26, C.cream, { a: .14 })
  ctx.fillStyle = C.sand; rrect(ctx, x + 24, y + 24, 912, 58, 12); ctx.fill()
  ;[['Siswa', 52], ['Tryout', 380], ['Topik terlemah', 530], ['', 780]].forEach(([h, dx]) => T(ctx, h, x + dx, y + 62, f(21, 800), C.muted))
  ROWS.forEach((r, i) => { const ry = y + 100 + i * 110; const target = i === 1
    const hov = target ? clamp((t - 44.6) / .3) : 0
    if (hov > 0) { ctx.save(); ctx.globalAlpha = hov; rrect(ctx, x + 24, ry, 912, 100, 14); ctx.fillStyle = 'rgba(224,121,79,.10)'; ctx.fill(); ctx.restore() }
    T(ctx, r[0], x + 52, ry + 44, f(27, 800), C.ink); T(ctx, r[1], x + 52, ry + 80, f(21, 600), C.muted)
    T(ctx, r[2], x + 380, ry + 44, f(27, 800), C.ink); T(ctx, 'akurasi ' + r[3], x + 380, ry + 80, f(20, 500), C.muted)
    T(ctx, r[4], x + 530, ry + 58, f(24, 600), C.ink)
    // reset button with states on the target row
    const bx = x + 760, by = ry + 24, bw = 170, bh = 54
    const press = target ? pressAt(t, [46.1]) : 0, proc = target && t > 46.25 && t < 46.75, done = target && t >= 46.75
    if (!done) { ctx.save(); const s = 1 - .05 * press; ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(s, s); ctx.translate(-(bx + bw / 2), -(by + bh / 2))
      rrect(ctx, bx, by, bw, bh, 27); ctx.fillStyle = C.cream; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke()
      I.reset(ctx, bx + 32, by + bh / 2, 30, C.forest, proc ? (t - 46.25) * 10 : 0); T(ctx, proc ? 'Memproses' : 'Reset sandi', bx + 54, by + 35, f(19, 800), C.forest); ctx.restore() }
    else { const k = inn(t, 46.75, .4); ctx.save(); ctx.globalAlpha = k
      rrect(ctx, bx - 40, by - 6, bw + 50, bh + 12, 16); ctx.fillStyle = C.mint; ctx.fill()
      I.eye(ctx, bx - 10, by + bh / 2, 26, C.forest, 1); T(ctx, 'k7Rm2pQa', bx + 14, by + 36, f(24, 800), C.clayDeep); ctx.restore() }
  })
}
function sceneDashboard(ctx, t, IMG) {
  smallLabel(ctx, 'Dashboard guru · Tampilan ilustrasi', 90, 300, inn(t, 37.3, .4) * clamp((43.9 - t) / .3))
  const hdr = clamp((43.9 - t) / .3)
  ctx.save(); ctx.globalAlpha *= hdr; T(ctx, 'Pantau tiap siswa.', 90, 400, fd(96), C.forest, 'left', inn(t, 37.4, .5)); ctx.restore()
  // the dashboard steps back; the student table rises into place for the reset beat
  const out = 1 - eio((t - 43.5) / .5)
  if (out > 0) { ctx.save(); ctx.globalAlpha *= out; ctx.translate(0, (1 - out) * -60); dashboard(ctx, t, IMG); ctx.restore() }
  const ty = lerp(1700, 620, eio((t - 43.6) / .8))
  ctx.save(); ctx.globalAlpha *= clamp((t - 43.6) / .4); table(ctx, t, 60, ty, IMG); ctx.restore()
  superLine(ctx, t, 44.1, 47.75, 'Lupa sandi?', 'Reset sekali klik.', 330)
  const note = inn(t, 46.9, .4) * clamp((47.8 - t) / .3)
  T(ctx, 'Kata sandi baru langsung tampil di dashboard,', 90, 1270, f(32, 600), C.muted, 'left', note)
  T(ctx, 'tinggal dibagikan ke siswa.', 90, 1316, f(32, 600), C.muted, 'left', note)
  T(ctx, 'Tampilan ilustrasi', 90, 1390, f(22, 600), '#9aa39f', 'left', clamp((t - 44.2) / .4) * clamp((47.8 - t) / .3))
  const [cx, cy] = cursorAt(t, [[44.3, 900, 1700], [45.8, 905, 620 + 100 + 110 + 52], [47.6, 1000, 1500]])
  cursor(ctx, cx, cy, pressAt(t, [46.1]), clamp((t - 44.1) / .3) * clamp((47.8 - t) / .3))
}

// ---------------------------------------------------------------- S10 price + S11 end
function scenePrice(ctx, t, IMG) {
  const p = inn(t, 47.7, .6)
  ctx.save(); ctx.globalAlpha = p; ctx.translate(0, (1 - p) * 60)
  shadowCard(ctx, 90, 560, 900, 820, 40, C.forest, { a: .3, sh: 60, oy: 30 })
  T(ctx, 'Paket Kelas', 150, 690, fd(84), C.cream)
  const n = inn(t, 48.3, .5); T(ctx, 'Rp990.000', 150, 860 + (1 - n) * 20, f(128, 800), C.clay, 'left', n)
  T(ctx, 'sekali bayar · berlaku 1 tahun', 150, 930, f(32, 600), C.mint2, 'left', n)
  ;['1 akun guru + 10 akun siswa', 'Akses Platinum untuk semua akun', 'Dashboard guru: pantau nilai tiap siswa'].forEach((s, i) => {
    const k = inn(t, 48.9 + i * .25, .4); const y = 1040 + i * 80
    ctx.save(); ctx.globalAlpha *= k; ctx.beginPath(); ctx.arc(170, y - 10, 22, 0, M.TAU); ctx.fillStyle = C.clay; ctx.fill(); I.check(ctx, 170, y - 10, 26, C.ink, 1)
    T(ctx, s, 214, y, f(32, 700), C.cream); ctx.restore() })
  T(ctx, 'sekitar Rp90.000 per akun', 150, 1310, f(32, 700), C.clay, 'left', inn(t, 49.9, .4))
  ctx.restore()
}
function sceneEnd(ctx, t, IMG) {
  const k = inn(t, 52.4, .6)
  brandMark(ctx, IMG, 90, 520 + (1 - k) * 20, 120, k)
  T(ctx, 'Siapkan tim', 90, 860, fd(120), C.forest, 'left', inn(t, 52.6, .5))
  T(ctx, 'OSN Geografi Anda.', 90, 990, fd(120), C.clay, 'left', inn(t, 52.75, .5))
  const b = inn(t, 54.2, .5); ctx.save(); ctx.globalAlpha = b
  shadowCard(ctx, 90, 1120 + (1 - b) * 20, 900, 130, 65, C.forest, { a: .25 })
  T(ctx, 'Pesan Paket Kelas di osngeo.id', 540, 1200 + (1 - b) * 20, f(42, 800), C.cream, 'center'); ctx.restore()
  T(ctx, 'Rp990.000 · 1 guru + 10 siswa · 1 tahun', 90, 1350, f(36, 700), C.muted, 'left', inn(t, 54.5, .4))
  T(ctx, 'Tampilan ilustrasi', 90, 1410, f(22, 600), '#9aa39f', 'left', inn(t, 54.8, .4))
}

// ---------------------------------------------------------------- timeline
const SCENES = [
  [0, 10.3, sceneProblem], [10.3, 14.3, sceneReveal], [14.3, 17.9, sceneCheckout], [17.9, 23.5, sceneAccounts],
  [23.5, 27.6, scenePrint], [27.6, 37.3, sceneStudent], [37.3, 47.8, sceneDashboard], [47.8, 52.4, scenePrice], [52.4, 99, sceneEnd],
]
const XF = 0.35   // crossfade length (s): incoming scene is already moving on its first frame
M.film({
  fonts: [fd(96), font(40, 500, U), font(40, 800, U)],
  images: { logo: 'assets/logo-mark.svg' },
  hits: HITS,
  samples: 8,
  draw(ctx, u, t, IMG) {
    background(ctx, t)
    for (const [a, b, fn] of SCENES) {
      const alpha = clamp((t - a) / XF + 1) * clamp((b - t) / XF)
      if (t < a - XF || t > b + 0.001 || alpha <= 0) continue
      ctx.save(); ctx.globalAlpha = a === 0 ? clamp((b - t) / XF) : clamp((t - (a - XF)) / XF) * clamp((b - t) / XF); fn(ctx, t, IMG); ctx.restore()
    }
    // quiet brand mark top-left on product scenes
    const bm = clamp((t - 14.3) / .4) * clamp((52.3 - t) / .3)
    if (bm > 0) brandMark(ctx, IMG, 90, 150, 46, bm * .9)
  },
});
