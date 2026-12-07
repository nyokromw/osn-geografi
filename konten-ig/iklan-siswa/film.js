// OSNGEO.id untuk siswa: pure function of time. window.seek(t) paints frame t.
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


// ---------------------------------------------------------------- accents (seconds -> beats on the 112 bpm grid)
const HITS = [
  [B2(0.6), 'bubble 1', 'pop', { pitch: 'E6' }], [B2(1.6), 'bubble 2', 'pop', { pitch: 'A5' }], [B2(3.0), 'reply', 'pop', { pitch: 'D6' }],
  [B2(4.9), 'guru reply', 'pop', { pitch: 'E6' }], [B2(6.18), 'logo', 'bell', { pitch: 'D6' }],
  [B2(9.6), 'play', 'click'], [B2(17.55), 'answer', 'click'], [B2(17.85), 'correct', 'bell', { pitch: 'A5' }],
  [B2(21.42), 'prediksi', 'tick'], [B2(24.1), 'paket', 'whoosh', { len: .35 }],
  [B2(28.34), 'grafik', 'tick'], [B2(29.11), 'peta', 'tick'], [B2(29.78), 'ilustrasi', 'tick'],
  [B2(32.78), 'simulasi', 'thud'], [B2(33.35), 'tap lab', 'click'],
  [B2(34.26), 'el nino', 'click'], [B2(34.82), 'la nina', 'click'], [B2(35.42), 'lempeng', 'whoosh', { len: .35 }],
  [B2(36.53), 'gempa', 'thud'], [B2(37.46), 'tsunami', 'whoosh', { len: .4 }],
  [B2(40.5), 'free 1', 'tick'], [B2(41.67), 'free 2', 'tick'], [B2(42.98), 'free 3', 'tick'],
  [B2(45.54), 'price', 'thud'], [B2(47.1), 'end', 'bell', { pitch: 'D6' }],
]
function B2(t) { return (t - 0.0018) / (60 / 112) }

// ---------------------------------------------------------------- shared stage: a phone in the brand look
function phoneFrame(ctx, x, y, w, h, draw) {
  ctx.save(); ctx.shadowColor = 'rgba(22,41,35,.28)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30
  rrect(ctx, x, y, w, h, 72); ctx.fillStyle = '#0f1d18'; ctx.fill(); ctx.restore()
  const ix = x + 18, iy = y + 18, iw = w - 36, ih = h - 36
  ctx.save(); rrect(ctx, ix, iy, iw, ih, 56); ctx.clip(); ctx.fillStyle = C.sand; ctx.fillRect(ix, iy, iw, ih)
  draw(ix, iy, iw, ih)
  rrect(ctx, x + w / 2 - 70, iy + 14, 140, 34, 17); ctx.fillStyle = '#0f1d18'; ctx.fill()
  ctx.restore()
}
const PH = { x: 210, y: 560, w: 660, h: 1180 }
function phoneIn(t, t0) { return lerp(H + 60, PH.y, inn(t, t0, .7)) }
function head(ctx, t, t0, t1, l1, l2) { superLine(ctx, t, t0, t1, l1, l2, 330) }

// ---------------------------------------------------------------- S1 + S2: the chat hook
function bubble(ctx, x, y, w, text, me, k, size = 40) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 20)
  ctx.font = f(size, 600); const lines = text.split('\n'); const h = 40 + lines.length * size * 1.3
  shadowCard(ctx, x, y, w, h, 30, me ? C.forest : C.cream, { a: .1, sh: 16, oy: 6 })
  lines.forEach((l, i) => T(ctx, l, x + 34, y + 30 + size + i * size * 1.3 - 4, f(size, 600), me ? C.cream : C.ink))
  ctx.restore(); return h
}
function sceneHook(ctx, t, IMG) {
  // frame 0 already shows the chat: the hook is the teacher's message
  const x = 70, w = 940
  shadowCard(ctx, x, 560, w, 1050, 40, C.cream, { a: .1 })
  ctx.beginPath(); ctx.arc(x + 80, 640, 38, 0, M.TAU); ctx.fillStyle = C.clay; ctx.fill(); T(ctx, 'BR', x + 80, 652, f(30, 800), C.ink, 'center')
  T(ctx, 'Bu Rina · Guru Geografi', x + 140, 634, f(32, 800), C.ink); T(ctx, 'online', x + 140, 672, f(24, 600), C.ok)
  ctx.fillStyle = C.line; ctx.fillRect(x + 30, 712, w - 60, 2)
  ctx.save(); ctx.fillStyle = C.sand; rrect(ctx, x + 24, 724, w - 48, 870, 24); ctx.fill(); ctx.restore()
  bubble(ctx, x + 50, 760, 760, 'Kamu ikut tim OSN Geografi\ntahun ini ya.', false, 1)
  bubble(ctx, x + 50, 945, 760, 'Seleksinya mulai bulan depan.', false, inn(t, 1.55, .35))
  // typing dots, then the student's reply
  const typing = t > 2.0 && t < 2.9; if (typing) { shadowCard(ctx, x + w - 240, 1080, 170, 80, 40, C.forest, { a: .1, sh: 10 }); for (let i = 0; i < 3; i++) { const b = Math.sin((t * 8) - i) * 6; ctx.beginPath(); ctx.arc(x + w - 200 + i * 44, 1120 + b, 9, 0, M.TAU); ctx.fillStyle = C.mint2; ctx.fill() } }
  bubble(ctx, x + w - 680, 1080, 630, 'Tapi Bu, aku masih pemula…', true, inn(t, 2.9, .35))
  bubble(ctx, x + 50, 1230, 760, 'Tenang. Belajar di OSNGEO.id aja.', false, inn(t, 4.85, .35))
  // headline: the question, then the answer
  const q = clamp((4.6 - t) / .3)
  if (q > 0) { T(ctx, 'Disuruh ikut OSN,', 90, 330, fd(96), C.forest, 'left', q); T(ctx, 'masih pemula?', 90, 430, fd(96), C.clay, 'left', q * inn(t, 3.3, .45)) }
  const lp = inn(t, 6.1, .5); if (lp > 0) { T(ctx, 'Tenang,', 90, 330, fd(96), C.forest, 'left', inn(t, 4.75, .4)); brandMark(ctx, IMG, 90, 380 + (1 - lp) * 20, 92, lp) }
  else T(ctx, 'Tenang,', 90, 330, fd(96), C.forest, 'left', inn(t, 4.75, .4) * (t > 4.6 ? 1 : 0))
}

// ---------------------------------------------------------------- S3: animated video lessons
function sceneVideo(ctx, t, IMG) {
  head(ctx, t, 7.8, 15.3, 'Mulai dari', 'video animasi.')
  const y = phoneIn(t, 7.7)
  phoneFrame(ctx, PH.x, y, PH.w, PH.h, (ix, iy, iw, ih) => {
    brandMark(ctx, IMG, ix + 30, iy + 70, 40)
    // the video: an animated monsoon diagram on a sea, plays after the tap
    const vx = ix + 24, vy = iy + 140, vw = iw - 48, vh = vw * 9 / 16
    rrect(ctx, vx, vy, vw, vh, 24); ctx.save(); ctx.clip(); ctx.fillStyle = '#163a31'; ctx.fillRect(vx, vy, vw, vh)
    const play = t > 9.75; const pt = Math.max(0, t - 9.75)
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(127,179,217,.25)'; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const xx = vx + k / 40 * vw, yy = vy + 40 + i * 50 + Math.sin(k * .5 + pt * 2 + i) * 6; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy) } ctx.stroke() }
    ctx.fillStyle = '#628775'; rrect(ctx, vx + 40, vy + 70, 170, 70, 30); ctx.fill(); rrect(ctx, vx + 250, vy + 120, 220, 60, 30); ctx.fill(); rrect(ctx, vx + 330, vy + 210, 150, 40, 20); ctx.fill()
    for (let i = 0; i < 4; i++) { const ax = vx + ((pt * 120 + i * 140) % (vw + 100)) - 60, ay = vy + 60 + i * 55
      ctx.strokeStyle = C.clay; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 60, ay + 14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ax + 60, ay + 14); ctx.lineTo(ax + 44, ay); ctx.moveTo(ax + 60, ay + 14); ctx.lineTo(ax + 42, ay + 22); ctx.stroke() }
    T(ctx, 'Angin muson barat', vx + 24, vy + vh - 24, f(24, 800), C.cream, 'left', play ? 1 : 0)
    if (!play) { ctx.fillStyle = 'rgba(15,29,24,.45)'; ctx.fillRect(vx, vy, vw, vh); const pr = pressAt(t, [9.6]); ctx.save(); ctx.translate(vx + vw / 2, vy + vh / 2); ctx.scale(1 - .1 * pr, 1 - .1 * pr)
      ctx.beginPath(); ctx.arc(0, 0, 54, 0, M.TAU); ctx.fillStyle = C.clay; ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, -24); ctx.lineTo(26, 0); ctx.lineTo(-14, 24); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore() }
    ctx.restore()
    // progress bar
    rrect(ctx, vx, vy + vh + 18, vw, 10, 5); ctx.fillStyle = C.sand2; ctx.fill(); rrect(ctx, vx, vy + vh + 18, vw * clamp(pt / 30) + 4, 10, 5); ctx.fillStyle = C.clay; ctx.fill()
    T(ctx, 'Iklim dan Perubahan Iklim', ix + 30, vy + vh + 84, f(34, 800), C.ink); T(ctx, 'Bab 1 · video konsep', ix + 30, vy + vh + 124, f(24, 600), C.muted)
    ;['Unsur cuaca dan iklim', 'Pola angin muson', 'El Niño dan La Niña', 'Klasifikasi iklim Köppen'].forEach((n, i) => {
      const ry = vy + vh + 170 + i * 112; const k = inn(t, 8.6 + i * .12, .4)
      ctx.save(); ctx.globalAlpha *= k; rrect(ctx, ix + 24, ry, iw - 48, 96, 20); ctx.fillStyle = C.cream; ctx.fill()
      rrect(ctx, ix + 44, ry + 18, 100, 60, 12); ctx.fillStyle = C.forest2; ctx.fill(); ctx.beginPath(); ctx.moveTo(ix + 86, ry + 34); ctx.lineTo(ix + 108, ry + 48); ctx.lineTo(ix + 86, ry + 62); ctx.fillStyle = C.cream; ctx.fill()
      T(ctx, n, ix + 166, ry + 58, f(27, 700), C.ink); ctx.restore() })
  })
  // chip: videos live
  const c = inn(t, 9.2, .4); if (c > 0) { ctx.save(); ctx.globalAlpha *= c * clamp((15.3 - t) / .3); shadowCard(ctx, 640, 520, 360, 90, 45, C.clay, { a: .2 }); T(ctx, 'Puluhan video', 820, 578, f(32, 800), C.ink, 'center'); ctx.restore() }
  const [cx, cy] = cursorAt(t, [[8.4, 1000, 1500], [9.45, 540, 870], [11, 600, 990]]); cursor(ctx, cx, cy, pressAt(t, [9.6]), clamp((t - 8.5) / .3) * clamp((11 - t) / .4))
}

// ---------------------------------------------------------------- S4: pendalaman per bab
const BAB = [['Iklim dan Perubahan Iklim', .8], ['Kebencanaan', .6], ['Geologi dan Geomorfologi', .45], ['Perpetaan dan SIG', .3], ['Kependudukan', .2], ['Geografi Kota', .1]]
function scenePendalaman(ctx, t, IMG) {
  head(ctx, t, 15.3, 18.4, 'Lanjut latihan', 'per bab.')
  phoneFrame(ctx, PH.x, PH.y, PH.w, PH.h, (ix, iy, iw, ih) => {
    const sw = eio((t - 16.5) / .5)   // list -> question slide
    ctx.save(); ctx.translate(-sw * iw, 0)
    T(ctx, 'Pendalaman materi', ix + 30, iy + 110, f(38, 800), C.ink); T(ctx, '13 bab · soal dengan pembahasan', ix + 30, iy + 152, f(24, 600), C.muted)
    BAB.forEach(([n, p], i) => { const ry = iy + 190 + i * 140; const k = inn(t, 15.2 + i * .08, .4)
      ctx.save(); ctx.globalAlpha *= k; rrect(ctx, ix + 24, ry, iw - 48, 120, 22); ctx.fillStyle = i === 3 ? C.mint : C.cream; ctx.fill()
      T(ctx, 'Bab ' + (i + 1), ix + 52, ry + 44, f(22, 800), C.clayDeep); T(ctx, n, ix + 52, ry + 80, f(28, 800), C.ink)
      rrect(ctx, ix + 52, ry + 96, iw - 160, 8, 4); ctx.fillStyle = C.sand2; ctx.fill(); rrect(ctx, ix + 52, ry + 96, (iw - 160) * p * eo((t - 15.4) / .8), 8, 4); ctx.fillStyle = C.clay; ctx.fill(); ctx.restore() })
    // the question
    const qx = ix + iw
    T(ctx, 'Perpetaan dan SIG · soal 3', qx + 30, iy + 110, f(24, 800), C.clayDeep)
    T(ctx, 'Peta skala 1:25.000, jarak di', qx + 30, iy + 170, f(34, 800), C.ink); T(ctx, 'peta 8 cm. Jarak sebenarnya?', qx + 30, iy + 214, f(34, 800), C.ink)
    ;['200 m', '2 km', '20 km', '0,2 km'].forEach((o, i) => { const ry = iy + 270 + i * 120; const pick = i === 1 && t > 17.55, ok = i === 1 && t > 17.85
      rrect(ctx, qx + 24, ry, iw - 48, 100, 22); ctx.fillStyle = ok ? 'rgba(63,143,95,.18)' : C.cream; ctx.fill(); ctx.strokeStyle = ok ? C.ok : pick ? C.forest : C.line; ctx.lineWidth = ok || pick ? 4 : 2; ctx.stroke()
      ctx.beginPath(); ctx.arc(qx + 80, ry + 50, 26, 0, M.TAU); ctx.fillStyle = ok ? C.ok : C.sand2; ctx.fill()
      if (ok) I.check(ctx, qx + 80, ry + 50, 30, C.cream, inn(t, 17.85, .3)); else T(ctx, 'ABCD'[i], qx + 80, ry + 60, f(26, 800), C.forest, 'center')
      T(ctx, o, qx + 128, ry + 62, f(32, 700), C.ink) })
    const e = inn(t, 17.95, .35); if (e > 0) { ctx.save(); ctx.globalAlpha *= e; rrect(ctx, qx + 24, iy + 770, iw - 48, 200, 22); ctx.fillStyle = C.mint; ctx.fill()
      T(ctx, 'Pembahasan', qx + 52, iy + 820, f(24, 800), C.forest); T(ctx, '8 × 25.000 = 200.000 cm = 2 km', qx + 52, iy + 870, f(28, 700), C.ink); ctx.restore() }
    ctx.restore()
  })
  const [cx, cy] = cursorAt(t, [[15.6, 1000, 1600], [16.3, 700, 1200], [16.7, 700, 1205], [17.45, 600, 1050]])
  cursor(ctx, cx, cy, Math.max(pressAt(t, [16.35]), pressAt(t, [17.55])), clamp((t - 15.7) / .3) * clamp((18.4 - t) / .3))
}

// ---------------------------------------------------------------- S5: tryout + prediksi with a chart question
function sceneTryout(ctx, t, IMG) {
  head(ctx, t, 18.4, 23.7, 'Uji kemampuan', 'tiap minggu.')
  phoneFrame(ctx, PH.x, PH.y, PH.w, PH.h, (ix, iy, iw, ih) => {
    T(ctx, 'Tryout OSN-K', ix + 30, iy + 108, f(34, 800), C.ink)
    const rem = 7200 - Math.max(0, t - 18.4) * 1 - 2; const hh = String(Math.floor(rem / 3600)).padStart(2, '0'), mm = String(Math.floor(rem % 3600 / 60)).padStart(2, '0'), ss = String(Math.floor(rem % 60)).padStart(2, '0')
    rrect(ctx, ix + iw - 230, iy + 70, 200, 56, 28); ctx.fillStyle = C.mint; ctx.fill(); T(ctx, `${hh}:${mm}:${ss}`, ix + iw - 130, iy + 108, f(28, 800), C.forest, 'center')
    const pb = inn(t, 21.3, .4); if (pb > 0) { ctx.save(); ctx.globalAlpha *= pb; rrect(ctx, ix + 30, iy + 140, 300, 50, 25); ctx.fillStyle = C.clay; ctx.fill(); T(ctx, 'Prediksi OSN 2027', ix + 180, iy + 174, f(24, 800), C.ink, 'center'); ctx.restore() }
    T(ctx, 'Soal 14 dari 100', ix + 30, iy + 240, f(22, 800), C.muted)
    T(ctx, 'Grafik curah hujan bulanan berikut', ix + 30, iy + 290, f(30, 800), C.ink); T(ctx, 'menunjukkan pola hujan tipe…', ix + 30, iy + 330, f(30, 800), C.ink)
    // chart
    const cx0 = ix + 50, cy0 = iy + 690, cw = iw - 100
    rrect(ctx, ix + 24, iy + 370, iw - 48, 360, 22); ctx.fillStyle = C.cream; ctx.fill()
    const vals = [320, 280, 240, 150, 90, 60, 50, 60, 90, 160, 250, 310]
    vals.forEach((v, i) => { const g = eo((t - 19.0 - i * .05) / .6); const bh = v / 340 * 280 * g; const bw = cw / 12 - 10
      ctx.fillStyle = v > 200 ? C.forest2 : C.leaf; rrect(ctx, cx0 + i * cw / 12, cy0 - bh, bw, bh, 6); ctx.fill()
      T(ctx, 'JFMAMJJASOND'[i], cx0 + i * cw / 12 + bw / 2, cy0 + 30, f(18, 700), C.muted, 'center') })
    ;['Monsun', 'Ekuatorial', 'Lokal', 'Campuran'].forEach((o, i) => { const ry = iy + 770 + i * 96
      rrect(ctx, ix + 24, ry, iw - 48, 82, 20); ctx.fillStyle = C.cream; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke()
      T(ctx, 'ABCD'[i] + '.  ' + o, ix + 56, ry + 52, f(28, 700), C.ink) })
  })
}

// ---------------------------------------------------------------- S6: dozens of packages, charts maps illustrations
function scenePaket(ctx, t, IMG) {
  head(ctx, t, 23.7, 30.6, 'Pola soal', 'OSN sungguhan.')
  // fanned stack of package cards, counting up to 39
  const k = inn(t, 23.8, .7)
  for (let i = 5; i >= 0; i--) { const a = (i - 2.5) * 0.06 * k, dx = (i - 2.5) * 34 * k
    ctx.save(); ctx.translate(540 + dx, 1020); ctx.rotate(a); ctx.globalAlpha *= k * clamp((28.0 - t) / .4)
    shadowCard(ctx, -420, -300, 840, 600, 36, i === 0 ? C.forest : C.cream, { a: .14 })
    if (i === 0) { const n = Math.round(39 * eo((t - 24.0) / 1.2)); T(ctx, String(n), -350, 70, f(260, 800), C.clay); T(ctx, 'paket tryout & prediksi', -350, 170, f(46, 700), C.cream) }
    ctx.restore() }
  // grafik · peta · ilustrasi
  const items = [[28.25, 'Grafik'], [29.0, 'Peta'], [29.7, 'Ilustrasi']]
  items.forEach(([t0, label], i) => { const p = inn(t, t0, .45); if (p <= 0) return; const x = 90 + (1 - p) * 80, y = 560 + i * 330
    ctx.save(); ctx.globalAlpha *= p; shadowCard(ctx, x, y, 900, 300, 30, C.cream, { a: .14 })
    const gx = x + 30, gy = y + 30, gw = 240, gh = 240; rrect(ctx, gx, gy, gw, gh, 18); ctx.fillStyle = C.sand; ctx.fill()
    if (i === 0) { [140, 90, 170, 60, 200].forEach((v, j) => { ctx.fillStyle = j % 2 ? C.leaf : C.forest2; rrect(ctx, gx + 20 + j * 44, gy + gh - 20 - v * .9, 32, v * .9, 5); ctx.fill() }) }
    if (i === 1) { ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.ellipse(gx + 90, gy + 110, 70, 40, -.4, 0, M.TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(gx + 170, gy + 170, 50, 26, .3, 0, M.TAU); ctx.fill()
      ctx.strokeStyle = C.clay; ctx.lineWidth = 3; for (let r = 20; r < 70; r += 16) { ctx.beginPath(); ctx.ellipse(gx + 90, gy + 110, r, r * .55, -.4, 0, M.TAU); ctx.stroke() } }
    if (i === 2) { ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.moveTo(gx + 20, gy + 200); ctx.lineTo(gx + 120, gy + 60); ctx.lineTo(gx + 220, gy + 200); ctx.fill(); ctx.fillStyle = C.clay; ctx.beginPath(); ctx.moveTo(gx + 100, gy + 88); ctx.lineTo(gx + 120, gy + 60); ctx.lineTo(gx + 140, gy + 88); ctx.fill()
      ctx.fillStyle = '#7fb3d9'; ctx.fillRect(gx + 20, gy + 200, 200, 20) }
    T(ctx, label, x + 320, y + 150, f(64, 800), C.ink); T(ctx, 'di banyak soal tryout', x + 320, y + 205, f(32, 600), C.muted); ctx.restore() })
}

// ---------------------------------------------------------------- S7: the labs menu
const LABS = ['Lab Iklim', 'Lempeng Tektonik', 'Gempa', 'Gunung Api', 'Tsunami', 'Banjir', 'Longsor']
function sceneLabs(ctx, t, IMG) {
  head(ctx, t, 30.6, 33.65, 'Simulasi', 'interaktif!')
  smallLabel(ctx, 'Baru di OSNGEO.id', 90, 250, inn(t, 30.7, .4) * clamp((33.65 - t) / .3))
  LABS.forEach((n, i) => { const p = inn(t, 31.0 + i * .1, .45); const x = 70 + (i % 2) * 480, y = 560 + Math.floor(i / 2) * 230
    const tap = i === 0 ? pressAt(t, [33.35]) : 0
    ctx.save(); ctx.globalAlpha *= p; ctx.translate(x + 220, y + 100); ctx.scale(1 - .04 * tap, 1 - .04 * tap); ctx.translate(-(x + 220), -(y + 100))
    shadowCard(ctx, x, y + (1 - p) * 40, 460, 200, 28, i === 0 ? C.forest : C.cream, { a: .12 })
    const yy = y + (1 - p) * 40
    // tiny glyph per lab
    ctx.strokeStyle = i === 0 ? C.clay : C.forest2; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath()
    if (i === 0) { ctx.arc(x + 70, yy + 70, 28, 0, M.TAU) } else if (i === 1) { ctx.moveTo(x + 40, yy + 90); ctx.lineTo(x + 100, yy + 60); ctx.moveTo(x + 40, yy + 60); ctx.lineTo(x + 100, yy + 90) }
    else if (i === 2) { for (let r = 10; r < 40; r += 12) ctx.arc(x + 70, yy + 75, r, 0, M.TAU) } else if (i === 3) { ctx.moveTo(x + 40, yy + 100); ctx.lineTo(x + 70, yy + 50); ctx.lineTo(x + 100, yy + 100) }
    else { ctx.moveTo(x + 40, yy + 80); ctx.quadraticCurveTo(x + 70, yy + 40, x + 100, yy + 80) }
    ctx.stroke()
    T(ctx, n, x + 36, yy + 160, f(34, 800), i === 0 ? C.cream : C.ink); ctx.restore() })
  const [cx, cy] = cursorAt(t, [[32.3, 1000, 1700], [33.2, 330, 690], [33.7, 340, 700]]); cursor(ctx, cx, cy, pressAt(t, [33.35]), clamp((t - 32.4) / .3) * clamp((33.75 - t) / .2))
}

// ---------------------------------------------------------------- S8: inside the labs
function pacific(ctx, t, x, y, w, h, enso) {   // enso -1 La Niña .. +1 El Niño (animated)
  rrect(ctx, x, y, w, h, 26); ctx.save(); ctx.clip()
  // sea temperature gradient follows the warm pool
  const wx = lerp(x + w * .18, x + w * .72, (enso + 1) / 2)
  const g = ctx.createRadialGradient(wx, y + h * .55, 10, wx, y + h * .55, w * .55); g.addColorStop(0, '#e98b62'); g.addColorStop(.45, '#c9a27a'); g.addColorStop(1, '#3d7f9e')
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h)
  // land: Indonesia/Australia left, South America right
  ctx.fillStyle = C.leaf; ;[[.08, .45, 70, 30], [.16, .55, 60, 24], [.11, .8, 90, 55]].forEach(([a, b, rx, ry]) => { ctx.beginPath(); ctx.ellipse(x + w * a, y + h * b, rx, ry, -.2, 0, M.TAU); ctx.fill() })
  ctx.beginPath(); ctx.moveTo(x + w * .93, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w * .96, y + h); ctx.quadraticCurveTo(x + w * .88, y + h * .5, x + w * .93, y); ctx.fill()
  T(ctx, 'Indonesia', x + w * .06, y + 40, f(24, 800), C.cream); T(ctx, 'Peru', x + w * .9, y + 40, f(24, 800), C.cream, 'right')
  // rain cloud over the warm pool
  ctx.fillStyle = 'rgba(255,254,250,.9)'; ;[[-40, 0, 46], [10, -14, 56], [60, 4, 40]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(wx + dx, y + h * .3 + dy, r, 0, M.TAU); ctx.fill() })
  ctx.strokeStyle = 'rgba(127,179,217,.95)'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const rx = wx - 50 + i * 22, ry = y + h * .3 + 50 + ((t * 300 + i * 40) % 60); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke() }
  ctx.restore()
}
function sceneLabInside(ctx, t, IMG) {
  // phase A: Lab Iklim ENSO toggle; B: plate cross-section; C: quake rings; D: tsunami
  const A = clamp((35.4 - t) / .3), Bp = clamp((t - 35.25) / .3) * clamp((37.2 - t) / .3), D = clamp((t - 37.1) / .3)
  smallLabel(ctx, t < 35.4 ? 'Lab Iklim' : t < 37.2 ? 'Lab Lempeng Tektonik · Lab Gempa' : 'Lab Tsunami', 90, 280, 1)
  const ens = t < 34.26 ? 0 : t < 34.82 ? eio((t - 34.26) / .45) : 1 - 2 * eio((t - 34.82) / .5)
  T(ctx, t < 34.82 ? 'El Niño' : 'La Niña', 90, 400, fd(110), t < 34.82 ? C.clay : C.forest, 'left', A * inn(t, 33.9, .4))
  if (A > 0) { ctx.save(); ctx.globalAlpha *= A
    shadowCard(ctx, 60, 520, 960, 980, 34, C.cream, { a: .14 })
    pacific(ctx, t, 90, 560, 900, 620, ens)
    // the toggle the cursor uses
    const tx = 150, ty = 1230
    ;['La Niña', 'Normal', 'El Niño'].forEach((l, i) => { const on = (i === 2 && t >= 34.26 && t < 34.82) || (i === 0 && t >= 34.82) || (i === 1 && t < 34.26)
      rrect(ctx, tx + i * 260, ty, 240, 86, 43); ctx.fillStyle = on ? C.forest : C.sand; ctx.fill(); T(ctx, l, tx + i * 260 + 120, ty + 56, f(30, 800), on ? C.cream : C.forest, 'center') })
    T(ctx, t < 34.82 ? (t < 34.26 ? 'Kondisi normal' : 'Indonesia lebih kering') : 'Indonesia lebih basah', 110, 1400, f(34, 800), C.ink)
    T(ctx, 'Geser, lihat, pahami.', 110, 1450, f(26, 600), C.muted)
    ctx.restore()
    const [cx, cy] = cursorAt(t, [[33.6, 900, 1700], [34.1, 790, 1272], [34.65, 270, 1272], [35.3, 300, 1400]]); cursor(ctx, cx, cy, Math.max(pressAt(t, [34.26]), pressAt(t, [34.82])), A)
  }
  if (Bp > 0) { ctx.save(); ctx.globalAlpha *= Bp
    T(ctx, 'Lempeng & gempa', 90, 400, fd(110), C.forest, 'left', inn(t, 35.3, .4))
    shadowCard(ctx, 60, 520, 960, 980, 34, C.cream, { a: .14 })
    const x = 90, y = 560, w = 900, h = 820; rrect(ctx, x, y, w, h, 26); ctx.save(); ctx.clip(); ctx.fillStyle = '#cfe3ef'; ctx.fillRect(x, y, w, h * .3)
    // continental plate (right), oceanic plate subducting from the left, sliding over time
    const s = ((t - 35.3) * 30) % 60
    ctx.fillStyle = '#b7895f'; ctx.beginPath(); ctx.moveTo(x + w * .55, y + h * .3); ctx.lineTo(x + w, y + h * .26); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w * .62, y + h); ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#5f7f74'; ctx.beginPath(); ctx.moveTo(x, y + h * .32); ctx.lineTo(x + w * .55, y + h * .32); ctx.quadraticCurveTo(x + w * .72, y + h * .45, x + w * .85, y + h * .9); ctx.lineTo(x + w * .72, y + h * .95); ctx.quadraticCurveTo(x + w * .6, y + h * .52, x + w * .45, y + h * .45); ctx.lineTo(x, y + h * .45); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = 'rgba(255,254,250,.6)'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const ax = x + 40 + i * 70 + s; ctx.beginPath(); ctx.moveTo(ax, y + h * .385); ctx.lineTo(ax + 34, y + h * .385); ctx.lineTo(ax + 22, y + h * .365); ctx.stroke() }
    T(ctx, 'Lempeng samudra', x + 30, y + h * .52, f(26, 800), C.ink); T(ctx, 'Lempeng benua', x + w - 30, y + h * .6, f(26, 800), C.ink, 'right')
    // quake rings on "gempa"
    const q = t - 36.5; if (q > 0) for (let r = 0; r < 3; r++) { const rr = ((q * 180 + r * 60) % 180); ctx.strokeStyle = `rgba(224,121,79,${1 - rr / 180})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + w * .66, y + h * .52, 20 + rr, 0, M.TAU); ctx.stroke() }
    if (q > 0) { ctx.beginPath(); ctx.arc(x + w * .66, y + h * .52, 14, 0, M.TAU); ctx.fillStyle = C.clay; ctx.fill() }
    ctx.restore(); ctx.restore() }
  if (D > 0) { ctx.save(); ctx.globalAlpha *= D
    T(ctx, 'Tsunami', 90, 400, fd(110), C.forest, 'left', inn(t, 37.2, .4))
    shadowCard(ctx, 60, 520, 960, 980, 34, C.cream, { a: .14 })
    const x = 90, y = 560, w = 900, h = 820; rrect(ctx, x, y, w, h, 26); ctx.save(); ctx.clip(); ctx.fillStyle = '#cfe3ef'; ctx.fillRect(x, y, w, h)
    ctx.fillStyle = '#3d7f9e'; ctx.beginPath(); ctx.moveTo(x, y + h * .5); const wt = clamp((t - 37.3) / 1.8)
    for (let k = 0; k <= 60; k++) { const xx = x + k / 60 * w; const c = x + wt * w * .75; const amp = 30 + 120 * wt; const yy = y + h * .5 - amp * Math.exp(-(((xx - c) / 90) ** 2)); ctx.lineTo(xx, yy) }
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#b7895f'; ctx.beginPath(); ctx.moveTo(x + w * .78, y + h); ctx.lineTo(x + w * .86, y + h * .52); ctx.lineTo(x + w, y + h * .46); ctx.lineTo(x + w, y + h); ctx.fill()
    T(ctx, 'Gelombang mendekati pantai', x + 30, y + 60, f(28, 800), C.ink)
    ctx.restore(); ctx.restore() }
  if (t > 38.2) T(ctx, 'Semua jadi serba mudah.', 90, 1600, f(38, 800), C.forest, 'left', inn(t, 38.25, .4) * clamp((39.4 - t) / .3))
}

// ---------------------------------------------------------------- S9 free, S10 price, S11 end
function sceneFree(ctx, t, IMG) {
  head(ctx, t, 39.3, 44.1, 'Coba gratis', 'dulu.')
  const p = inn(t, 39.3, .5); ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 40)
  shadowCard(ctx, 90, 560, 900, 860, 36, C.cream, { a: .14 })
  smallLabel(ctx, 'Akun gratis', 150, 650); T(ctx, 'Rp0', 150, 760, f(110, 800), C.forest)
  const L = [[40.45, '1 paket tryout dengan pembahasan'], [41.6, '1 paket pendalaman materi'], [42.9, 'Semua video pembelajaran'], [43.5, 'Simulasi interaktif']]
  L.forEach(([t0, s], i) => { const k = inn(t, t0, .4); const y = 880 + i * 120
    ctx.save(); ctx.globalAlpha *= k; ctx.beginPath(); ctx.arc(175, y - 12, 30, 0, M.TAU); ctx.fillStyle = C.ok; ctx.fill(); I.check(ctx, 175, y - 12, 34, C.cream, inn(t, t0 + .05, .3))
    T(ctx, s, 230, y, f(36, 700), C.ink); ctx.restore() })
  ctx.restore()
}
function scenePrice(ctx, t, IMG) {
  head(ctx, t, 44.0, 47.05, 'Mau paket', 'lengkap?')
  const p = inn(t, 44.1, .5); ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 50)
  shadowCard(ctx, 90, 560, 900, 760, 40, C.forest, { a: .3, sh: 60, oy: 30 })
  smallLabel(ctx, ' ', 150, 650); T(ctx, 'Paket Pemula', 150, 680, fd(84), C.cream)
  const n = inn(t, 44.55, .45); T(ctx, 'Rp19.000', 150, 860 + (1 - n) * 20, f(150, 800), C.clay, 'left', n)
  T(ctx, 'sekali bayar · berlaku 1 tahun', 150, 930, f(32, 600), C.mint2, 'left', n)
  ;['9 paket tryout & prediksi', '13 paket pendalaman materi'].forEach((s, i) => { const k = inn(t, 45.9 + i * .25, .4); const y = 1050 + i * 80
    ctx.save(); ctx.globalAlpha *= k; ctx.beginPath(); ctx.arc(170, y - 10, 22, 0, M.TAU); ctx.fillStyle = C.clay; ctx.fill(); I.check(ctx, 170, y - 10, 26, C.ink, 1); T(ctx, s, 214, y, f(34, 700), C.cream); ctx.restore() })
  T(ctx, 'Ada juga Premium & Platinum', 150, 1250, f(26, 600), C.mint2, 'left', inn(t, 46.4, .4))
  ctx.restore()
}
function sceneEnd(ctx, t, IMG) {
  const k = inn(t, 47.05, .6)
  brandMark(ctx, IMG, 90, 520 + (1 - k) * 20, 120, k)
  T(ctx, 'Daftar sekarang,', 90, 860, fd(120), C.forest, 'left', inn(t, 47.2, .5))
  T(ctx, 'gratis.', 90, 990, fd(120), C.clay, 'left', inn(t, 47.35, .5))
  const b = inn(t, 48.2, .5); ctx.save(); ctx.globalAlpha *= b
  shadowCard(ctx, 90, 1120 + (1 - b) * 20, 900, 130, 65, C.forest, { a: .25 })
  T(ctx, 'Daftar gratis di osngeo.id', 540, 1200 + (1 - b) * 20, f(46, 800), C.cream, 'center'); ctx.restore()
  T(ctx, 'Video · latihan per bab · tryout · simulasi', 90, 1350, f(32, 700), C.muted, 'left', inn(t, 48.6, .4))
}

// ---------------------------------------------------------------- timeline
const SCENES = [
  [0, 7.8, sceneHook], [7.8, 15.3, sceneVideo], [15.3, 18.4, scenePendalaman], [18.4, 23.7, sceneTryout], [23.7, 30.6, scenePaket],
  [30.6, 33.65, sceneLabs], [33.65, 39.35, sceneLabInside], [39.35, 44.05, sceneFree], [44.05, 47.05, scenePrice], [47.05, 99, sceneEnd],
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
    const bm = clamp((t - 7.8) / .4) * clamp((47.0 - t) / .3)
    if (bm > 0) brandMark(ctx, IMG, 90, 150, 46, bm * .9)
  },
});
