// OSNGEO.id "males baca buku": pure function of time. Scenes timed to the placed VO (vo_src + 0.3 s).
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

// ---------------------------------------------------------------- the Pacific: sea temperature field drawn as a fine grid
const LON0 = 92, LON1 = 290, LAT0 = 24, LAT1 = -24
const LAND = [
  [[95, 5.5], [98, 4], [104, -2], [106, -6], [104, -5.6], [100, -1], [95.5, 3]],                                   // Sumatra
  [[105.5, -6], [108, -6.5], [112, -6.8], [114.5, -7.5], [114, -8.6], [110, -8.1], [106, -7.2]],                     // Java
  [[115, -8.3], [119, -8.4], [123, -8.4], [125, -8.6], [124, -9.8], [119, -9.6], [115.5, -8.9]],                     // Nusa Tenggara
  [[109, 1.5], [111, -3], [114.5, -4], [116.5, -3], [118.5, 1], [117.5, 4.5], [116, 7], [113, 3], [110, 2]],         // Borneo
  [[119, -5.5], [120.5, -5.5], [120.3, -2], [121.5, -1], [123, -.8], [121, .5], [124.5, 1.5], [120.5, .8], [119.8, -1], [119.2, -3]], // Sulawesi
  [[127.5, 1.5], [128.5, 2.2], [128.8, -.5], [127.8, -.3]], [[126, -3], [130, -2.8], [130.5, -3.8], [126.2, -3.9]],   // Halmahera, Seram
  [[131, -1], [135, -3], [141, -2.5], [147, -6], [150.5, -10.5], [146, -8.5], [141, -9], [138, -8], [135, -4.5], [132, -2.5]], // New Guinea
  [[114, -22], [122, -17], [130, -12], [136, -12], [137, -15], [140, -17.5], [142, -11], [145, -15], [150, -22], [153.5, -28], [153, -32], [116, -32]], // Australia
  [[120, 18.5], [122.3, 18.5], [122, 14], [124.2, 13], [121, 13.6]], [[122, 8], [126.5, 7.5], [126, 5.8], [125.5, 9.6]], // Philippines
  [[118.5, 24], [121.8, 24], [121.5, 22], [120.2, 22.5]],                                                            // Taiwan
  [[246, 24], [252, 24], [258, 19], [265, 16], [272, 13], [276, 9], [278, 8], [282, 9], [283, 7], [282, 1], [279, -2.5], [281, -6], [283, -12], [289, -18], [290, -18], [290, 24]], // the Americas
]
function sst(lon, lat, e) {     // degrees C; e: -1 La Niña .. 0 normal .. +1 El Niño
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
  const eq = Math.exp(-((lat / 11) ** 2))
  let v = 29.6 - .11 * Math.abs(lat) - 4.6 * ss(165, 265, lon) * Math.exp(-(((lat + 1) / 9) ** 2)) - 1.4 * ss(200, 290, lon) * (Math.abs(lat) / 24)
  if (e > 0) v += e * (2.5 * Math.exp(-(((lon - 230) / 45) ** 2)) * eq - .6 * Math.exp(-(((lon - 130) / 25) ** 2)) * eq)
  else v += e * (2.0 * Math.exp(-(((lon - 220) / 50) ** 2)) * eq - .7 * Math.exp(-(((lon - 125) / 22) ** 2)) * eq)
  return v
}
const RAMP = [[21, '#2f5f8a'], [24, '#4f8fb0'], [26, '#a9c9c4'], [27.5, '#e9d9b0'], [29, '#e9a26f'], [30.2, '#d9693f'], [31.5, '#9e3a26']]
function rampColor(v) { if (v <= RAMP[0][0]) return RAMP[0][1]; for (let i = 1; i < RAMP.length; i++) if (v <= RAMP[i][0]) return M.mix(RAMP[i - 1][1], RAMP[i][1], (v - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0])); return RAMP[RAMP.length - 1][1] }
function pacificMap(ctx, t, x, y, w, h, e, { cloud = true, wind = null } = {}) {
  const P = (lon, lat) => [x + (lon - LON0) / (LON1 - LON0) * w, y + (lat - LAT0) / (LAT1 - LAT0) * h]
  rrect(ctx, x, y, w, h, 24); ctx.save(); ctx.clip()
  const nx = 88, ny = 40, cw = w / nx, ch = h / ny
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const lon = LON0 + (i + .5) / nx * (LON1 - LON0), lat = LAT0 + (j + .5) / ny * (LAT1 - LAT0)
    ctx.fillStyle = rampColor(sst(lon, lat, e)); ctx.fillRect(x + i * cw, y + j * ch, cw + .6, ch + .6) }
  // equator
  ctx.setLineDash([10, 10]); ctx.strokeStyle = 'rgba(255,254,250,.5)'; ctx.lineWidth = 2; const [, ey] = P(0, 0); ctx.beginPath(); ctx.moveTo(x, ey); ctx.lineTo(x + w, ey); ctx.stroke(); ctx.setLineDash([])
  ctx.fillStyle = '#7f9a7c'; ctx.strokeStyle = 'rgba(22,41,35,.35)'; ctx.lineWidth = 1.5
  for (const poly of LAND) { ctx.beginPath(); poly.forEach(([lo, la], k) => { const [px, py] = P(lo, la); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py) }); ctx.closePath(); ctx.fill(); ctx.stroke() }
  // Indonesia highlight
  ctx.save(); const [ix, iy] = P(112, 4); T(ctx, 'Indonesia', ix, iy - 70, f(26, 800), C.ink); ctx.restore()
  const [px, py] = P(281, 2); T(ctx, 'Peru', px - 20, py + 140, f(26, 800), C.ink, 'right')
  T(ctx, 'Samudra Pasifik', P(205, 0)[0], P(0, 18)[1], f(26, 700), 'rgba(22,41,35,.55)', 'center')
  // convection: cloud and rain follow the warmest water
  if (cloud) { const lonC = e >= 0 ? lerp(132, 192, e) : lerp(132, 122, -e), amt = 1 + Math.max(0, -e) * .35
    const [cx, cy] = P(lonC, 2)
    ctx.strokeStyle = 'rgba(70,120,170,.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round'
    for (let i = 0; i < 9; i++) { const rx = cx - 90 + i * 22, ph = ((t * 1.6 + i * .37) % 1); const ry = cy - 10 + ph * 70; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 20); ctx.stroke() }
    ctx.globalAlpha = 1
    ctx.save(); ctx.shadowColor = 'rgba(22,41,35,.25)'; ctx.shadowBlur = 18; ctx.fillStyle = 'rgba(255,254,250,.96)'
    ;[[-70, -10, 40], [-25, -34, 56], [30, -26, 50], [72, -6, 36], [0, -2, 48]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(cx + dx * amt, cy - 40 + dy * amt, r * amt, 0, M.TAU); ctx.fill() }); ctx.restore() }
  if (wind) { const [ang, k] = wind; ctx.save(); ctx.globalAlpha *= k
    for (let i = 0; i < 6; i++) { const lo = 98 + i * 6.5 + ((t * 3) % 6.5) * Math.cos(ang), la = -4 + (i % 3 - 1) * 4.5
      const [ax, ay] = P(lo, la); arrow(ctx, ax, ay, ang, 64, '#fffefa', 9); arrow(ctx, ax, ay, ang, 64, C.forest, 5) } ctx.restore() }
  ctx.restore()
  // legend
  const lg = ctx.createLinearGradient(x + 20, 0, x + 300, 0); RAMP.forEach(([v, c]) => lg.addColorStop((v - 21) / 10.5, c))
}
function walker(ctx, t, x, y, w, h, e) {   // equatorial cross-section: air above, sea below, thermocline
  rrect(ctx, x, y, w, h, 20); ctx.save(); ctx.clip(); ctx.fillStyle = '#eaf2f3'; ctx.fillRect(x, y, w, h)
  const sea = y + h * .52; ctx.fillStyle = '#3f7f9f'; ctx.fillRect(x, sea, w, h)
  // warm layer above thermocline: deep in the west in La Niña, flat in El Niño
  const tw = lerp(.34, .2, (e + 1) / 2), te = lerp(.06, .26, (e + 1) / 2)
  ctx.fillStyle = '#e39a6c'; ctx.beginPath(); ctx.moveTo(x, sea); ctx.lineTo(x + w, sea); ctx.lineTo(x + w, sea + h * te); ctx.bezierCurveTo(x + w * .6, sea + h * te, x + w * .4, sea + h * tw, x, sea + h * tw); ctx.closePath(); ctx.fill()
  T(ctx, 'termoklin', x + w * .5, sea + h * lerp(tw, te, .5) + 30, f(20, 700), C.cream, 'center')
  // Walker loop: rising over the warm pool
  const rx = x + w * (e >= 0 ? lerp(.22, .55, e) : lerp(.22, .15, -e)); ctx.strokeStyle = C.forest; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 40
  ctx.beginPath(); ctx.ellipse((rx + x + w * .9) / 2, sea - 10, (x + w * .9 - rx) / 2, h * .36, 0, Math.PI, 0); ctx.stroke(); ctx.setLineDash([])
  arrow(ctx, rx, sea - h * .2, -Math.PI / 2, 40, C.forest, 4)
  T(ctx, 'Penampang khatulistiwa', x + 20, y + 34, f(20, 800), C.muted)
  ctx.restore()
}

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

// ---------------------------------------------------------------- S1 hook: lost in 13 topics  (VO 0.3–3.86)
function sceneHook(ctx, t) {
  headSwap(ctx, t, [[-1, 2.17, 'Mau latihan', C.forest], [2.17, 99, 'Tapi bingung', C.forest]], 340)
  line2(ctx, t, [[.55, 2.17, 'OSN Geografi?', C.clay], [2.3, 99, 'mulai dari mana?', C.clay]])
  const lost = eo((t - 2.17) / .8)
  const POS = [[90, 640], [430, 610], [700, 700], [120, 800], [520, 820], [80, 960], [420, 990], [700, 1110], [110, 1140], [430, 1190], [640, 1320], [130, 1330], [380, 1460]]
  TOPICS.forEach((s, i) => { const [px, py] = POS[i], r2 = M.hash01(i, 7)
    const x = px + Math.sin(t * .7 + i) * 14, y = py + Math.cos(t * .6 + i * 1.7) * 10
    ctx.save(); ctx.translate(x + 120, y + 40); ctx.rotate((r2 - .5) * .3 * lost + Math.sin(t * .8 + i) * .02); ctx.translate(-(x + 120), -(y + 40))
    chip(ctx, x, y, s, inn(t, .2 + i * .07, .45), { size: 38 }); ctx.restore() })
  // question marks appear with "bingung"
  ;[[930, 640, 150], [930, 1010, 110], [900, 1560, 140], [180, 1560, 100]].forEach(([x, y, s], i) => { const k = inn(t, 2.25 + i * .12, .4)
    if (k <= 0) return; T(ctx, '?', x, y - k * 20 + Math.sin(t * 2 + i) * 6, fd(s), i % 2 ? C.forest : C.clay, 'center', k * .85) })
}

// ---------------------------------------------------------------- S2 books: mahal, males  (VO 3.86–9.37)
function sceneBuku(ctx, t) {
  headSwap(ctx, t, [[3.86, 6.34, 'Mau beli buku?', C.forest], [6.34, 99, 'Udah dibeli…', C.forest]], 340)
  line2(ctx, t, [[5.2, 6.34, 'Mahal.', C.clay], [8.3, 99, 'males bacanya.', C.clay]])
  const open = eio((t - 6.3) / .7)
  // the stack drops in (one by one), then slides away for the open book
  const stackK = 1 - open
  if (stackK > 0) for (let i = 0; i < 5; i++) { const t0 = 3.95 + i * .13, d = clamp((t - t0) / .45)
    if (d <= 0) continue; const fall = 1 - (1 - d) ** 3, bounce = Math.sin(clamp((t - t0 - .45) / .3) * Math.PI) * 8 * (1 - clamp((t - t0 - .45) / .3))
    const w = 640 - (i % 2) * 50 + (i === 3 ? 30 : 0), h = 118, y = 1500 - i * h - (1 - fall) * 900 - bounce, x = 540 - w / 2 + (M.hash01(i, 5) - .5) * 60
    ctx.save(); ctx.globalAlpha *= fall * stackK; ctx.translate(-open * 300, 0); bookFlat(ctx, x, y, w, h, i); ctx.restore() }
  // price tag swings on "mahal"
  const g = clamp((t - 5.2) / 1.2); if (g > 0 && stackK > 0) { const sw = Math.exp(-3.5 * g) * Math.sin(g * 14) * .35
    ctx.save(); ctx.globalAlpha *= clamp(g * 4) * stackK; ctx.translate(800, 880); ctx.rotate(sw - .12)
    ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(-90, 110); ctx.lineTo(-50, 70); ctx.lineTo(50, 70); ctx.lineTo(90, 110); ctx.lineTo(90, 260); ctx.lineTo(-90, 260); ctx.closePath()
    ctx.fillStyle = C.clay; ctx.fill(); ctx.beginPath(); ctx.arc(0, 100, 10, 0, M.TAU); ctx.fillStyle = C.sand; ctx.fill()
    T(ctx, 'Rp', 0, 175, fd(64), C.ink, 'center'); arrow(ctx, -40, 220, -Math.PI / 2, 40, C.ink, 6); arrow(ctx, 0, 220, -Math.PI / 2, 40, C.ink, 6); arrow(ctx, 40, 220, -Math.PI / 2, 40, C.ink, 6)
    ctx.restore() }
  // the open book: dense, small, grey
  if (open > 0) { const blur = eio((t - 8.3) / .8), tilt = blur * .05
    ctx.save(); ctx.globalAlpha *= open; ctx.translate(540, 1080); ctx.rotate(-tilt); ctx.scale(.9 + .1 * open, .9 + .1 * open); ctx.translate(-540, -1080)
    shadowCard(ctx, 90, 640, 900, 860, 16, '#fbf8f1', { a: .18 })
    ctx.fillStyle = 'rgba(22,41,35,.08)'; ctx.fillRect(536, 650, 8, 840)
    ;[110, 560].forEach((px, side) => { T(ctx, side ? 'hal. 247' : 'BAB 9', px + 30, 700, f(20, 800), C.muted)
      for (let k = 0; k < 26; k++) { const l = .55 + .45 * M.hash01(k + side * 40, 9); ctx.fillStyle = `rgba(22,41,35,${.28 - blur * .14})`
        rrect(ctx, px + 30, 730 + k * 28, 370 * (k % 9 === 8 ? .5 : l), 9, 4); ctx.fill() } })
    ctx.restore()
    // zzz drifts up while reading stalls
    for (let i = 0; i < 3; i++) { const z = clamp((t - 8.45 - i * .3) / 1.4); if (z <= 0) continue
      T(ctx, 'z', 820 + i * 50 + Math.sin(z * 5) * 10, 760 - z * 160 - i * 40, fd(70 + i * 22), C.forest, 'center', Math.sin(z * Math.PI) * .9) }
  }
}

// ---------------------------------------------------------------- S3 the book becomes a phone  (VO 9.37–12.97)
const T_BRAND = 11.07
function sceneBrand(ctx, t, IMG) {
  headSwap(ctx, t, [[9.45, 99, 'Udah, pakai', C.forest]], 340)
  const lp = inn(t, T_BRAND - .1, .5); brandMark(ctx, IMG, 90, 382 + (1 - lp) * 20, 100, lp)
  const m = eio((t - 9.5) / 1.3)                  // morph: closed book -> phone
  const w = lerp(560, 480, m), h = lerp(700, 960, m), cx = 540, cy = 1110
  if (m < 1) { ctx.save(); ctx.globalAlpha *= 1 - m; rrect(ctx, cx - w / 2, cy - h / 2, w, h, 18); ctx.fillStyle = C.forest; ctx.fill()
    ctx.fillStyle = '#f4ecdc'; ctx.fillRect(cx + w / 2 - 26, cy - h / 2 + 12, 16, h - 24); T(ctx, 'GEOGRAFI OSN', cx - 10, cy, f(44, 800), C.cream, 'center'); ctx.restore() }
  if (m > 0) { const s = phone(ctx, cx, cy, w, h, m)
    ctx.save(); rrect(ctx, ...s, 44); ctx.clip(); ctx.globalAlpha *= m
    const k = inn(t, T_BRAND, .5); if (IMG.logo) { ctx.save(); ctx.globalAlpha *= k; ctx.drawImage(IMG.logo, cx - 90, cy - 220 + (1 - k) * 20, 180, 180); ctx.restore() }
    T(ctx, 'OSNGEO.id', cx, cy + 40, f(60, 800), C.forest, 'center', k); T(ctx, 'Latihan OSN Geografi', cx, cy + 100, f(30, 700), C.muted, 'center', inn(t, T_BRAND + .3, .4))
    const b = inn(t, 12.0, .4); ctx.save(); ctx.globalAlpha *= b; rrect(ctx, cx - 170, cy + 200, 340, 90, 45); ctx.fillStyle = C.clay; ctx.fill()
    T(ctx, 'Mulai latihan', cx, cy + 257, f(32, 800), C.ink, 'center'); ctx.restore(); ctx.restore() }
}

// ---------------------------------------------------------------- S4 39 tryouts with pembahasan  (VO 12.97–17.03)
const T_39 = 13.95, T_BAHAS = 15.5
function sceneTryout(ctx, t) {
  smallLabel(ctx, 'Tryout', 90, 260, inn(t, 13.0, .4))
  const n = inn(t, 13.5, .4); T(ctx, String(counter(t, 13.5, T_39 + .2, 39)), 80, 560 + (1 - n) * 30, fd(300), C.clay, 'left', n)
  T(ctx, 'paket', 470, 440, fd(104), C.forest, 'left', inn(t, 13.75, .45)); T(ctx, 'tryout', 470, 545, fd(104), C.forest, 'left', inn(t, 13.85, .45))
  let x = 90; ;[['24 OSN-K', C.forest, C.cream], ['10 OSN-P', C.forest, C.cream], ['5 Prediksi 2027', C.clay, C.ink]].forEach(([s, bg, fg], i) => { x += 16 + chip(ctx, x, 610, s, inn(t, 14.3 + i * .12, .4), { bg, fg, border: null, size: 28 }) })
  if (!card(ctx, 70, 740, 940, 860, inn(t, 13.4, .5))) return
  T(ctx, 'Soal 14 · OSN-K', 110, 810, f(24, 800), C.muted)
  T(ctx, 'Angin yang bertiup dari Australia', 110, 870, f(36, 800), C.ink); T(ctx, 'ke Asia pada bulan April–Oktober', 110, 918, f(36, 800), C.ink); T(ctx, 'disebut angin…', 110, 966, f(36, 800), C.ink)
  const pick = t > 14.9
  ;['Muson barat', 'Muson timur', 'Pasat timur laut'].forEach((o, i) => { const y = 1010 + i * 104, ok = i === 1 && pick
    rrect(ctx, 110, y, 860, 88, 20); ctx.fillStyle = ok ? 'rgba(63,143,95,.16)' : C.cream; ctx.fill(); ctx.strokeStyle = ok ? C.ok : C.line; ctx.lineWidth = ok ? 4 : 2; ctx.stroke()
    ctx.beginPath(); ctx.arc(160, y + 44, 24, 0, M.TAU); ctx.fillStyle = ok ? C.ok : C.sand2; ctx.fill()
    if (ok) I.check(ctx, 160, y + 44, 28, C.cream, inn(t, 14.9, .3)); else T(ctx, 'ABC'[i], 160, y + 53, f(24, 800), C.forest, 'center')
    T(ctx, o, 204, y + 56, f(32, 700), C.ink) })
  // pembahasan slides open
  const b = eio((t - T_BAHAS) / .6); if (b > 0) { ctx.save(); rrect(ctx, 110, 1330, 860, 230 * b, 20); ctx.clip()
    rrect(ctx, 110, 1330, 860, 230, 20); ctx.fillStyle = C.mint; ctx.fill(); ctx.fillStyle = C.ok; ctx.fillRect(110, 1330, 8, 230)
    T(ctx, 'PEMBAHASAN', 145, 1382, f(22, 800), C.ok)
    T(ctx, 'April–Oktober matahari di belahan bumi utara.', 145, 1432, f(28, 600), C.ink); T(ctx, 'Australia bertekanan tinggi, Asia rendah,', 145, 1474, f(28, 600), C.ink)
    T(ctx, 'maka angin bergerak dari Australia ke Asia.', 145, 1516, f(28, 600), C.ink); ctx.restore() }
  const [cx, cy] = cursorAt(t, [[13.6, 980, 1700], [14.7, 520, 1150], [15.2, 560, 1290], [15.5, 600, 1300], [16.9, 700, 1700]])
  cursor(ctx, cx, cy, pressAt(t, [14.85, 15.45]), clamp((t - 13.7) / .3) * clamp((16.95 - t) / .3))
  ctx.restore()
}

// ---------------------------------------------------------------- S5 78 pendalaman, iklim … perpetaan  (VO 17.03–22.72)
const T_78 = 18.9, T_SWEEP = [20.95, 22.45]
function scenePendalaman(ctx, t) {
  headSwap(ctx, t, [[17.05, 99, 'Fokus per materi?', C.forest]], 340)
  const n = inn(t, 18.5, .4)
  T(ctx, String(counter(t, 18.5, T_78 + .2, 78)), 90, 600 + (1 - n) * 26, fd(190), C.clay, 'left', n)
  T(ctx, 'paket pendalaman', 330, 520, fd(70), C.forest, 'left', inn(t, 19.4, .45)); T(ctx, '13 bab · 10 soal per paket', 334, 584, f(30, 700), C.muted, 'left', inn(t, 19.7, .4))
  TOPICS.forEach((s, i) => { const col = i % 2, row = Math.floor(i / 2), x = 70 + col * 480, y = 680 + row * 136, w = i === 12 ? 940 : 460
    const k = inn(t, 17.3 + i * .06, .45); if (k <= 0) return
    const lit = clamp((t - lerp(T_SWEEP[0], T_SWEEP[1], i / 12)) / .25)
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 30)
    shadowCard(ctx, x, y, w, 116, 26, M.mix(C.cream, C.forest, lit), { a: .1, sh: 20, oy: 8 })
    T(ctx, String(i + 1).padStart(2, '0'), x + 30, y + 72, f(30, 800), M.mix(C.clayDeep, C.clay, lit))
    T(ctx, s, x + 92, y + 72, f(34, 800), M.mix(C.ink, C.cream, lit))
    if (lit > 0) I.check(ctx, x + w - 50, y + 58, 34, C.clay, lit)
    ctx.restore() })
}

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

// ---------------------------------------------------------------- S7 13 modul on the phone  (VO 26.59–30.86)
const T_13 = 28.1, FLIPS = [29.35, 29.85, 30.35]
function sceneModul(ctx, t) {
  headSwap(ctx, t, [[26.85, 99, 'Butuh teori?', C.forest]], 340)
  const n = inn(t, 27.8, .4); T(ctx, String(counter(t, 27.8, T_13 + .2, 13)), 90, 470 + (1 - n) * 26, fd(104), C.clay, 'left', n)
  ctx.font = fd(104); T(ctx, 'modul lengkap.', 90 + ctx.measureText('13').width + 30, 470, fd(104), C.clay, 'left', inn(t, 28.3, .45))
  const pk = inn(t, 26.9, .55); const s = phone(ctx, 540, 1120 + (1 - pk) * 60, 520, 1000, pk)
  ctx.save(); rrect(ctx, ...s, 50); ctx.clip()
  const page = FLIPS.reduce((a, f0) => a + eio((t - f0) / .4), 0)
  for (let p = 0; p < 4; p++) { const ox = (p - page) * s[2]; if (Math.abs(ox) > s[2]) continue
    ctx.save(); ctx.translate(ox, 0); const x = s[0] + 34, y = s[1] + 90
    T(ctx, ['Modul 01 · Iklim', 'B5. Sirkulasi Global', 'B7. Klasifikasi Iklim', 'B8. ENSO, IOD, MJO'][p], x, y, f(26, 800), C.clayDeep)
    T(ctx, ['Peta Materi', 'Sel Hadley', 'Schmidt-Ferguson', 'El Niño'][p], x, y + 60, f(44, 800), C.forest)
    for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(22,41,35,.18)'; rrect(ctx, x, y + 110 + k * 30, (s[2] - 68) * (k === 5 ? .5 : .9 - .1 * M.hash01(k + p * 9, 2)), 12, 6); ctx.fill() }
    // a small figure on each page
    const fy = y + 310; rrect(ctx, x, fy, s[2] - 68, 300, 20); ctx.fillStyle = C.mint; ctx.fill()
    ctx.strokeStyle = C.forest; ctx.lineWidth = 5
    if (p === 0) { for (let r = 0; r < 4; r++) { ctx.fillStyle = r % 2 ? C.cream : 'rgba(255,255,255,.5)'; ctx.fillRect(x + 20, fy + 30 + r * 62, s[2] - 108, 50) } }
    else if (p === 1) { for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.ellipse(x + (s[2] - 68) / 2, fy + 60 + c * 90, 150, 36, 0, 0, M.TAU); ctx.stroke(); arrow(ctx, x + (s[2] - 68) / 2, fy + 24 + c * 90, c % 2 ? Math.PI : 0, 40, C.clay, 5) } }
    else if (p === 2) { for (let m = 0; m < 12; m++) { const v = .3 + .65 * Math.abs(Math.cos(m / 12 * Math.PI)); ctx.fillStyle = v > .5 ? BLUE : C.clay; ctx.fillRect(x + 22 + m * 32, fy + 270 - v * 220, 22, v * 220) } }
    else { ctx.beginPath(); for (let k = 0; k <= 40; k++) { const xx = x + 20 + k * 9.5, yy = fy + 150 - Math.sin(k / 40 * M.TAU * 1.5) * 90; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy) } ctx.strokeStyle = C.clay; ctx.stroke() }
    ctx.restore() }
  rrect(ctx, s[0] + s[2] / 2 - 80, s[1] + s[3] - 80, 160, 48, 24); ctx.fillStyle = C.sand2; ctx.fill()
  T(ctx, `hal. ${[5, 17, 24, 27][Math.min(3, Math.round(page))]}`, s[0] + s[2] / 2, s[1] + s[3] - 46, f(24, 800), C.forest, 'center')
  ctx.restore()
  T(ctx, 'langsung di HP', 540, 1690, f(34, 800), C.muted, 'center', inn(t, 29.3, .4))
}

// ---------------------------------------------------------------- S8 video + lab El Niño  (VO 30.86–36.69)
const T_VID = 30.95, T_LAB = 32.2, T_ENSO = [33.75, 34.75], T_HAFAL = 35.3
function sceneLab(ctx, t) {
  headSwap(ctx, t, [[30.9, T_ENSO[0], 'Plus video', C.forest], [T_ENSO[0], 99, 'Bikin El Niño', C.forest]], 340)
  line2(ctx, t, [[T_LAB - .1, T_ENSO[0], '& lab simulasi.', C.clay], [T_ENSO[0] + .15, 99, 'sendiri.', C.clay]])
  // video card
  if (card(ctx, 70, 540, 940, 330, inn(t, T_VID, .5))) {
    rrect(ctx, 100, 570, 420, 270, 20); ctx.fillStyle = C.forest; ctx.fill()
    ctx.save(); rrect(ctx, 100, 570, 420, 270, 20); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 2
    for (let r = 40; r < 400; r += 40) { ctx.beginPath(); ctx.arc(420, 640, r, 0, M.TAU); ctx.stroke() } ctx.restore()
    ctx.beginPath(); ctx.arc(310, 705, 50, 0, M.TAU); ctx.fillStyle = C.clay; ctx.fill(); ctx.beginPath(); ctx.moveTo(295, 680); ctx.lineTo(332, 705); ctx.lineTo(295, 730); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill()
    const pr = clamp((t - T_VID) / 5); rrect(ctx, 120, 815, 380, 8, 4); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill(); rrect(ctx, 120, 815, 380 * (.1 + .4 * pr), 8, 4); ctx.fillStyle = C.clay; ctx.fill()
    T(ctx, 'VIDEO', 550, 620, f(22, 800), C.clayDeep); T(ctx, 'Angin muson', 550, 676, f(38, 800), C.ink); T(ctx, 'dalam 6 menit', 550, 722, f(30, 600), C.muted)
    chip(ctx, 550, 760, 'Iklim', 1, { size: 24 }); ctx.restore() }
  // lab card with the Pacific
  const e = eio((t - T_ENSO[0]) / (T_ENSO[1] - T_ENSO[0]))
  if (card(ctx, 70, 910, 940, 690, inn(t, T_LAB, .5))) {
    T(ctx, 'LAB IKLIM BUMI', 110, 965, f(22, 800), C.clayDeep)
    pacificMap(ctx, t, 100, 990, 880, 380, e)
    const [kx, ky] = slider(ctx, 110, 1420, 860, 'Kekuatan El Niño', e, 'Normal', 'El Niño kuat', e > .5 ? 'Indonesia kering' : 'normal')
    const [cx, cy] = cursorAt(t, [[32.6, 980, 1750], [33.5, 110, 1464], [T_ENSO[0], 110, 1464], [T_ENSO[1], 970, 1464], [36.6, 900, 1750]])
    const drag = t > T_ENSO[0] - .1 && t < T_ENSO[1] + .05 ? .5 : 0
    cursor(ctx, cx, cy, Math.max(drag, pressAt(t, [T_ENSO[0] - .15])), clamp((t - 32.7) / .3) * clamp((36.6 - t) / .3))
    ctx.restore() }
  // "bukan cuma ngapalin"
  const h = clamp((t - T_HAFAL) / .45); if (h > 0) { ctx.save(); ctx.globalAlpha *= h; ctx.translate(540, 1690 + (1 - eo(h)) * 20)
    shadowCard(ctx, -330, -50, 660, 100, 50, C.forest, { a: .25 }); T(ctx, 'bukan cuma ngapalin', 0, 14, f(38, 800), C.cream, 'center'); ctx.restore() }
}

// ---------------------------------------------------------------- S9 4.000+ soal, Rp149.000  (VO 36.69–43.29)
const T_4K = [37.6, 38.6], T_PRICE = 39.75, T_SEKALI = 41.35, T_SETAHUN = 42.25
function scenePrice(ctx, t) {
  headSwap(ctx, t, [[36.75, 99, 'Semuanya,', C.forest]], 340)
  // the parts fly into one number
  const parts = ['39 tryout', '78 pendalaman', '13 modul', 'drill harian']
  const gather = eio((t - 37.45) / .6)
  parts.forEach((s, i) => { const k = inn(t, 36.85 + i * .1, .35) * (1 - gather)
    const x0 = 90 + (i % 2) * 470, y0 = 520 + Math.floor(i / 2) * 110; ctx.save(); ctx.translate(lerp(0, 380 - x0, gather), lerp(0, 700 - y0, gather))
    chip(ctx, x0, y0, s, k, { size: 34 }); ctx.restore() })
  const n = clamp((t - T_4K[0]) / .25); if (n > 0) {
    const v = counter(t, T_4K[0], T_4K[1], 4000)
    T(ctx, v.toLocaleString('id-ID') + (t > T_4K[1] ? '+' : ''), 90, 720 + (1 - eo(n)) * 20, fd(200), C.forest, 'left', n)
    T(ctx, 'soal dengan pembahasan', 96, 800, f(36, 800), C.muted, 'left', inn(t, T_4K[0] + .3, .4)) }
  // price card
  const p = clamp((t - (T_PRICE - .55)) / .5); if (p > 0) { ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - eo(p)) * 40)
    shadowCard(ctx, 70, 890, 940, 470, 40, C.forest, { a: .3, sh: 60, oy: 26 })
    T(ctx, 'PLATINUM · cuma', 130, 980, f(28, 800), C.mint2)
    const pk = clamp((t - T_PRICE) / .5), s = 1.1 - .1 * eo(pk)
    ctx.save(); ctx.translate(130, 1180); ctx.scale(s, s); T(ctx, 'Rp149.000', 0, 0, fd(200), C.clay, 'left', clamp(pk * 2)); ctx.restore()
    let x = 130; ;[['Sekali bayar', T_SEKALI], ['Berlaku 1 tahun', T_SETAHUN]].forEach(([s2, t0]) => { x += 20 + chip(ctx, x, 1270, s2, inn(t, t0, .4), { bg: C.forest2, fg: C.cream, border: 'rgba(255,255,255,.25)', size: 32 }) })
    ctx.restore() }
  T(ctx, 'Video & 7 lab simulasi gratis untuk semua akun.', 540, 1440, f(28, 700), C.muted, 'center', inn(t, 42.6, .4))
}

// ---------------------------------------------------------------- S10 a pile of books vs one phone  (VO 43.29–46.6)
const T_PILE = 43.4, T_HP = 44.95
function sceneCompare(ctx, t, IMG) {
  headSwap(ctx, t, [[43.35, T_HP, 'Nggak perlu', C.forest], [T_HP, 99, 'Cukup', C.forest]], 340)
  line2(ctx, t, [[43.6, T_HP, 'tumpukan buku.', C.clay], [T_HP + .1, 99, 'satu HP.', C.clay]])
  const fade = eio((t - T_HP) / .6)
  for (let i = 0; i < 8; i++) { const d = clamp((t - (T_PILE + i * .07)) / .35); if (d <= 0) continue
    const y = 1600 - i * 108 - (1 - eo(d)) * 300, w = 380 - (i % 3) * 30, x = 80 + (M.hash01(i, 11) - .5) * 40
    ctx.save(); ctx.globalAlpha *= clamp(d * 2) * (1 - .65 * fade); bookFlat(ctx, x, y, w, 100, i); ctx.restore() }
  const pk = inn(t, T_HP - .1, .5); if (pk > 0) { ctx.save(); ctx.translate(0, (1 - pk) * 40)
    const s = phone(ctx, 770, 1210, 360, 700, pk); ctx.save(); rrect(ctx, ...s, 34); ctx.clip(); ctx.globalAlpha *= pk
    if (IMG.logo) ctx.drawImage(IMG.logo, 770 - 60, 1040, 120, 120)
    T(ctx, 'OSNGEO.id', 770, 1220, f(40, 800), C.forest, 'center')
    ;['Tryout', 'Pendalaman', 'Modul', 'Drill', 'Lab'].forEach((s2, i) => { rrect(ctx, 640, 1260 + i * 58, 260, 46, 23); ctx.fillStyle = i ? C.sand : C.forest; ctx.fill(); T(ctx, s2, 770, 1292 + i * 58, f(24, 800), i ? C.forest : C.cream, 'center') })
    ctx.restore(); ctx.restore() }
}

// ---------------------------------------------------------------- S11 end card  (VO 46.6–50.2)
function sceneEnd(ctx, t, IMG) {
  const k = inn(t, 46.65, .6)
  brandMark(ctx, IMG, 90, 520 + (1 - k) * 20, 120, k)
  T(ctx, 'Daftar gratis', 90, 860, fd(120), C.forest, 'left', inn(t, 46.8, .5))
  T(ctx, 'dulu.', 90, 990, fd(120), C.clay, 'left', inn(t, 47.0, .5))
  const b = inn(t, 48.15, .5); ctx.save(); ctx.globalAlpha *= b
  shadowCard(ctx, 90, 1120 + (1 - b) * 20, 900, 130, 65, C.forest, { a: .25 })
  T(ctx, 'osngeo.id', 540, 1203 + (1 - b) * 20, f(56, 800), C.cream, 'center'); ctx.restore()
  T(ctx, '39 tryout · 78 pendalaman · 13 modul', 90, 1350, f(30, 700), C.muted, 'left', inn(t, 48.8, .4))
  T(ctx, 'drill harian · video · lab simulasi', 90, 1400, f(30, 700), C.muted, 'left', inn(t, 49.0, .4))
}

// ---------------------------------------------------------------- accents (seconds -> beats on the 112 bpm grid)
const HITS = [
  [B2(2.25), 'bingung', 'tick'], [B2(4.0), 'books', 'thud'], [B2(5.25), 'mahal', 'pop', { pitch: 'A5' }], [B2(6.35), 'open', 'whoosh', { len: .35 }],
  [B2(9.5), 'morph', 'whoosh', { len: .4 }], [B2(T_BRAND), 'logo', 'bell', { pitch: 'D6' }],
  [B2(T_39), '39', 'pop', { pitch: 'D6' }], [B2(14.85), 'answer', 'click'], [B2(T_BAHAS), 'bahas', 'tick'],
  [B2(17.1), 'tiles', 'whoosh', { len: .35 }], [B2(T_78), '78', 'pop', { pitch: 'E6' }], [B2(T_SWEEP[1] - .05), 'perpetaan', 'tick'],
  [B2(T_10), '10 soal', 'tick'], [B2(T_KELAR), 'kelar', 'bell', { pitch: 'A5' }],
  [B2(26.9), 'phone', 'whoosh', { len: .35 }], [B2(T_13), '13', 'pop', { pitch: 'D6' }], [B2(FLIPS[0]), 'flip1', 'tick'], [B2(FLIPS[1]), 'flip2', 'tick'], [B2(FLIPS[2]), 'flip3', 'tick'],
  [B2(T_VID), 'video', 'click'], [B2(T_LAB), 'lab', 'whoosh', { len: .35 }], [B2(T_ENSO[1]), 'el nino', 'tick'],
  [B2(37.5), 'gather', 'whoosh', { len: .35 }], [B2(T_4K[1]), '4000', 'thud'], [B2(T_PRICE), 'price', 'bell', { pitch: 'D6' }], [B2(T_SEKALI), 'sekali', 'tick'], [B2(T_SETAHUN), 'setahun', 'tick'],
  [B2(T_PILE), 'pile', 'thud'], [B2(T_HP), 'hp', 'pop', { pitch: 'A5' }], [B2(46.7), 'end', 'bell', { pitch: 'D6' }],
]

// ---------------------------------------------------------------- timeline
const SCENES = [
  [0, 3.86, sceneHook], [3.86, 9.4, sceneBuku], [9.4, 12.97, sceneBrand], [12.97, 17.03, sceneTryout], [17.03, 22.72, scenePendalaman],
  [22.72, 26.62, sceneDrill], [26.62, 30.86, sceneModul], [30.86, 36.69, sceneLab], [36.69, 43.29, scenePrice], [43.29, 46.62, sceneCompare], [46.62, 99, sceneEnd],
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
    const bm = clamp((t - 12.9) / .4) * clamp((46.5 - t) / .3)
    if (bm > 0) brandMark(ctx, IMG, 90, 150, 46, bm * .9)
  },
});
