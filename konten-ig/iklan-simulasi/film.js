// OSNGEO.id simulasi interaktif: pure function of time. window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Scenes timed against the placed VO (vo_src + 0.3 s), accents on the 112 bpm grid.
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

// ---------------------------------------------------------------- S1 hook: rote learning
function sceneHook(ctx, t, IMG) {
  // a textbook page, highlighted and dull: the thing we are replacing
  const out = eio((t - 2.8) / .9)
  ctx.save(); ctx.translate(540, 1050); ctx.rotate(-.03 - out * .12); ctx.scale(1 - out * .12, 1 - out * .12); ctx.translate(-540, -1050); ctx.globalAlpha *= 1 - out * .85
  shadowCard(ctx, 110, 560, 860, 960, 18, '#fbf8f1', { a: .14 })
  ctx.strokeStyle = 'rgba(224,121,79,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(190, 560); ctx.lineTo(190, 1520); ctx.stroke()
  T(ctx, 'BAB 3 · IKLIM', 230, 650, f(24, 800), C.muted)
  T(ctx, 'El Niño dan La Niña', 230, 720, f(46, 800), C.ink)
  const lines = [.95, .88, .92, .7, .96, .9, .85, .93, .6, .91, .87, .94, .5]
  lines.forEach((l, i) => { const ly = 800 + i * 52; if (i === 1 || i === 2) { ctx.fillStyle = 'rgba(240,220,90,.55)'; ctx.fillRect(225, ly - 22, 680 * l, 34) }
    ctx.fillStyle = 'rgba(22,41,35,.22)'; rrect(ctx, 230, ly - 12, 670 * l, 14, 7); ctx.fill() })
  // a hand-written "hafalkan!!" note
  T(ctx, 'hafalkan!!', 610, 1480, fd(64), C.clayDeep, 'left', .85)
  ctx.restore()
  headSwap(ctx, t, [[-1, 3.9, 'Belajar El Niño', C.forest]], 340)
  const q = fadeIO(t, .75, 3.9); if (q > 0) T(ctx, 'cuma dari hafalan?', 90, 450 + (1 - inn(t, .75, .45)) * 26, fd(104), C.clay, 'left', q * inn(t, .75, .45))
  // "Coba yang ini." tag
  const c = inn(t, 2.75, .4); if (c > 0) { ctx.save(); ctx.globalAlpha *= c * clamp((3.95 - t) / .3); shadowCard(ctx, 560, 1560 - (1 - c) * 20, 430, 100, 50, C.forest, { a: .25 }); T(ctx, 'Coba yang ini →', 775, 1625 - (1 - c) * 20, f(38, 800), C.cream, 'center'); ctx.restore() }
}

// ---------------------------------------------------------------- S2 brand + the lab grid
const LABS = [['Lab Iklim Bumi', 'Atmosfer & Iklim'], ['Lempeng Tektonik', 'Litosfer'], ['Gempa & Gelombang', 'Litosfer'], ['Gunung Api', 'Litosfer'], ['Tsunami', 'Mitigasi bencana'], ['Banjir', 'Hidrosfer'], ['Longsor', 'Mitigasi bencana']]
function labGlyph(ctx, i, cx, cy, s, c, t) {
  ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = s * .09; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath()
  if (i === 0) { ctx.arc(cx, cy, s * .38, 0, M.TAU); ctx.moveTo(cx - s * .38, cy); ctx.bezierCurveTo(cx - s * .1, cy - s * .2, cx + s * .1, cy + s * .2, cx + s * .38, cy) }
  else if (i === 1) { ctx.moveTo(cx - s * .45, cy - s * .1); ctx.lineTo(cx, cy - s * .1); ctx.lineTo(cx + s * .4, cy + s * .35); ctx.moveTo(cx + s * .05, cy - s * .25); ctx.lineTo(cx + s * .45, cy - s * .25) }
  else if (i === 2) { ctx.moveTo(cx - s * .45, cy); for (let k = 0; k <= 12; k++) ctx.lineTo(cx - s * .45 + k * s * .075, cy + (k % 2 ? -1 : 1) * s * (k > 3 && k < 9 ? .32 : .08)) }
  else if (i === 3) { ctx.moveTo(cx - s * .45, cy + s * .35); ctx.lineTo(cx - s * .1, cy - s * .2); ctx.lineTo(cx + s * .1, cy - s * .2); ctx.lineTo(cx + s * .45, cy + s * .35); ctx.moveTo(cx - s * .05, cy - s * .32); ctx.lineTo(cx - s * .15, cy - s * .48); ctx.moveTo(cx + s * .08, cy - s * .32); ctx.lineTo(cx + s * .18, cy - s * .48) }
  else if (i === 4) { ctx.moveTo(cx - s * .45, cy + s * .2); ctx.bezierCurveTo(cx - s * .2, cy + s * .2, cx - s * .1, cy - s * .4, cx + s * .25, cy - s * .3); ctx.bezierCurveTo(cx + s * .05, cy - s * .2, cx + s * .1, cy + s * .2, cx + s * .45, cy + s * .2) }
  else if (i === 5) { for (let k = 0; k < 3; k++) { const yy = cy - s * .2 + k * s * .22; ctx.moveTo(cx - s * .45, yy); ctx.bezierCurveTo(cx - s * .2, yy - s * .1, cx, yy + s * .1, cx + s * .45, yy) } }
  else { ctx.moveTo(cx - s * .45, cy - s * .35); ctx.lineTo(cx + s * .45, cy + s * .35); ctx.moveTo(cx - s * .05, cy + s * .05); ctx.arc(cx + s * .05, cy + s * .2, s * .1, 0, M.TAU) }
  ctx.stroke(); ctx.restore()
}
function labTile(ctx, t, i, x, y, w, h, k, dark = false, glyphS = 64) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 40)
  shadowCard(ctx, x, y, w, h, 28, dark ? C.forest : C.cream, { a: .12 })
  ctx.beginPath(); ctx.arc(x + 62, y + 66, 38, 0, M.TAU); ctx.fillStyle = dark ? C.forest2 : C.mint; ctx.fill()
  labGlyph(ctx, i, x + 62, y + 66, glyphS, dark ? C.clay : C.forest, t)
  T(ctx, LABS[i][1].toUpperCase(), x + 26, y + h - 70, f(18, 800), dark ? C.mint2 : C.clayDeep)
  T(ctx, LABS[i][0], x + 26, y + h - 30, f(32, 800), dark ? C.cream : C.ink); ctx.restore()
}
function sceneBrand(ctx, t, IMG) {
  const lp = inn(t, 4.3, .5)
  T(ctx, 'Di', 90, 340, fd(104), C.forest, 'left', inn(t, 4.0, .35))
  brandMark(ctx, IMG, 200, 262 + (1 - lp) * 20, 96, lp)
  const g = inn(t, 5.45, .45); T(ctx, 'kamu yang gerakin!', 90, 470 + (1 - g) * 26, fd(104), C.clay, 'left', g)
  // the /simulasi grid: seven labs
  LABS.forEach((_, i) => { const col = i % 2, row = Math.floor(i / 2); const x = 70 + col * 480, y = 600 + row * 250
    const tap = i === 0 ? pressAt(t, [6.95]) : 0
    ctx.save(); ctx.translate(x + 230, y + 110); ctx.scale(1 - .04 * tap, 1 - .04 * tap); ctx.translate(-(x + 230), -(y + 110))
    labTile(ctx, t, i, x, y, 460, 220, inn(t, 4.1 + i * .09, .45), i === 0); ctx.restore() })
  const [cx, cy] = cursorAt(t, [[5.4, 1000, 1700], [6.3, 520, 1240], [6.8, 300, 720], [7.4, 320, 740]])
  cursor(ctx, cx, cy, pressAt(t, [6.95]), clamp((t - 5.5) / .3))
}

// ---------------------------------------------------------------- S3 Lab Iklim (ENSO + monsoon)
const T_EL = 8.72, T_LA = 13.35, T_MONTH = 16.05
function ensoAt(t) { if (t < T_EL + .2) return 0; if (t < T_LA) return eio((t - (T_EL + .9)) / 1.6); return 1 - 2 * eio((t - (T_LA + .5)) / 1.3) }
function sceneIklim(ctx, t, IMG) {
  smallLabel(ctx, 'Simulasi · Atmosfer & Iklim', 90, 250, 1)
  headSwap(ctx, t, [[7.45, T_EL + .1, 'Lab Iklim Bumi', C.forest], [T_EL + .1, T_LA, 'El Niño', C.clay, 130], [T_LA, T_MONTH - .1, 'La Niña', '#2f5f8a', 130], [T_MONTH - .1, 99, 'Angin muson', C.forest]], 350)
  const e = ensoAt(t)
  if (!card(ctx, 50, 400, 980, 1130, inn(t, 7.45, .55))) return
  pacificMap(ctx, t, 80, 430, 920, 440, e, { wind: t > T_MONTH - .2 ? [lerp(.12, Math.PI + .25, eio((t - (T_MONTH + .35)) / .9)), clamp((t - (T_MONTH - .2)) / .3)] : null })
  walker(ctx, t, 80, 890, 920, 190, e)
  // toggle row exactly like the lab: La Niña · Normal · El Niño
  const on = t >= T_LA ? 0 : t >= T_EL ? 2 : 1
  ;['La Niña', 'Normal', 'El Niño'].forEach((l, i) => { const x = 80 + i * 310, y = 1100; const pr = (i === 2 ? pressAt(t, [T_EL]) : i === 0 ? pressAt(t, [T_LA]) : 0)
    ctx.save(); ctx.translate(x + 145, y + 42); ctx.scale(1 - .05 * pr, 1 - .05 * pr); ctx.translate(-(x + 145), -(y + 42))
    rrect(ctx, x, y, 290, 84, 42); ctx.fillStyle = on === i ? (i === 0 ? '#2f5f8a' : i === 2 ? C.clay : C.forest) : C.sand; ctx.fill(); T(ctx, l, x + 145, y + 54, f(32, 800), on === i ? C.cream : C.forest, 'center'); ctx.restore() })
  // impact readout
  const wet = t >= T_LA + .6, dry = t >= T_EL + 1.6 && !wet
  T(ctx, 'Dampak curah hujan saat ini', 90, 1240, f(24, 800), C.muted)
  const msg = wet ? 'Indonesia lebih basah' : dry ? 'Indonesia lebih kering' : 'Kondisi normal'
  const mk = wet ? inn(t, T_LA + .6, .35) : dry ? inn(t, T_EL + 1.6, .35) : 1
  rrect(ctx, 90, 1262, 560, 76, 38); ctx.fillStyle = wet ? 'rgba(47,95,138,.15)' : dry ? 'rgba(224,121,79,.18)' : C.sand; ctx.fill()
  T(ctx, msg, 120, 1312, f(34, 800), wet ? '#2f5f8a' : dry ? C.clayDeep : C.forest, 'left', mk)
  // month slider (Bulan) drives the monsoon arrows
  const mv = lerp(0, 6 / 11, eio((t - (T_MONTH + .35)) / .9)), mName = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Math.round(mv * 11)]
  const sk = clamp((t - (T_MONTH - .4)) / .3)
  let knob = null
  if (sk > 0) { ctx.save(); ctx.globalAlpha *= sk; knob = slider(ctx, 90, 1390, 900, 'Bulan', mv, 'Jan', 'Des', mName + (mv > .3 ? ' · muson timur' : ' · muson barat')); ctx.restore() }
  // cursor: El Niño, La Niña, then drag the month
  const keys = [[7.6, 980, 1650], [8.55, 880, 1150], [9.3, 900, 1200], [13.15, 230, 1150], [14.6, 260, 1240], [15.95, 92, 1438], [16.4, 92, 1438], [17.3, 92 + 900 * 6 / 11, 1438], [18.6, 700, 1600]]
  const [cx, cy] = cursorAt(t, keys)
  const drag = t > 16.3 && t < 17.35 ? .5 : 0
  cursor(ctx, cx, cy, Math.max(pressAt(t, [T_EL, T_LA]), drag), clamp((t - 7.7) / .3) * clamp((18.7 - t) / .3))
  ctx.restore()
}

// ---------------------------------------------------------------- S4 Lab Gunung Api
const T_VIS = 20.55, T_GAS = 21.75, T_ERUPT = 22.7, T_VEI = 24.6
function sceneGunung(ctx, t, IMG) {
  smallLabel(ctx, 'Simulasi · Litosfer', 90, 250, 1)
  headSwap(ctx, t, [[18.75, T_ERUPT, 'Lab Gunung Api', C.forest], [T_ERUPT, T_VEI, 'Seberapa besar?', C.clay], [T_VEI, 99, 'Skala VEI', C.forest]], 350)
  if (!card(ctx, 50, 400, 980, 1130, inn(t, 18.75, .55))) return
  const visc = lerp(.25, .9, eio((t - T_VIS) / .8)), gas = lerp(.2, .95, eio((t - T_GAS) / .7))
  // cross-section: sky, cone, chamber, conduit
  const x = 80, y = 430, w = 920, h = 560; rrect(ctx, x, y, w, h, 24); ctx.save(); ctx.clip()
  const sky = ctx.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#cfe3ef'); sky.addColorStop(1, '#f2ede3'); ctx.fillStyle = sky; ctx.fillRect(x, y, w, h)
  const er = clamp((t - T_ERUPT) / 2.2), big = .55 + .45 * gas * visc
  // plume: stacked billows rising, column then umbrella
  if (er > 0) { const top = y + h * .42 - er * h * .4 * big
    for (let i = 0; i < 26; i++) { const k = i / 25, py = lerp(y + h * .44, top, k), spread = 20 + k * k * 260 * big * er
      const wob = Math.sin(i * 1.7 + t * 1.5) * 14, r = 26 + k * 50 * big
      ctx.fillStyle = M.mix('#8d8478', '#c9c1b5', k); ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(x + w * .5 + wob - spread * .25, py, r, 0, M.TAU); ctx.arc(x + w * .5 + wob + spread * .25, py + 6, r * .9, 0, M.TAU); ctx.fill() }
    ctx.globalAlpha = 1
    // ash fall streaks downwind
    ctx.strokeStyle = 'rgba(120,110,100,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const ax = x + w * .55 + i * 22, ph = (t * .8 + i * .13) % 1; ctx.beginPath(); ctx.moveTo(ax, top + 60 + ph * 200); ctx.lineTo(ax - 10, top + 90 + ph * 200); ctx.stroke() } }
  // cone
  ctx.fillStyle = '#7d6a58'; ctx.beginPath(); ctx.moveTo(x, y + h * .9); ctx.lineTo(x + w * .43, y + h * .44); ctx.lineTo(x + w * .57, y + h * .44); ctx.lineTo(x + w, y + h * .9); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.fill()
  ctx.fillStyle = '#958169'; ctx.beginPath(); ctx.moveTo(x + w * .2, y + h * .7); ctx.lineTo(x + w * .43, y + h * .44); ctx.lineTo(x + w * .47, y + h * .44); ctx.lineTo(x + w * .3, y + h * .72); ctx.fill()
  // crust below ground line, chamber and conduit; magma darkens and thickens with viscosity
  ctx.fillStyle = '#5a4a3d'; ctx.fillRect(x, y + h * .9, w, h * .1)
  const mag = M.mix('#f08a3c', '#a8321e', visc), fill = .35 + .65 * Math.max(gas * .9, er)
  ctx.fillStyle = mag; ctx.beginPath(); ctx.ellipse(x + w * .5, y + h * .97, 150, 46, 0, 0, M.TAU); ctx.fill()
  ctx.fillRect(x + w * .5 - 14, y + h * .44 + (1 - fill) * h * .5, 28, h * .53 * fill)
  // bubbles = gas pressure
  ctx.fillStyle = 'rgba(255,240,200,.85)'; for (let i = 0; i < Math.round(4 + gas * 14); i++) { const bx = x + w * .5 - 120 + M.hash01(i, 3) * 240, ph = (t * (.5 + gas) + M.hash01(i, 7)) % 1; ctx.beginPath(); ctx.arc(bx, y + h * .99 - ph * 40, 4 + M.hash01(i, 9) * 4, 0, M.TAU); ctx.fill() }
  T(ctx, 'Dapur magma', x + w * .5 + 170, y + h * .975, f(22, 800), C.cream)
  ctx.restore()
  // controls, labelled as in the lab
  const [k1x, k1y] = slider(ctx, 90, 1040, 900, 'Kekentalan magma', visc, 'Encer (basaltik)', 'Kental (andesitik)')
  const [k2x, k2y] = slider(ctx, 90, 1180, 900, 'Tekanan gas', gas, 'Rendah', 'Tinggi')
  // result: VEI scale
  T(ctx, 'Hasil', 90, 1340, f(24, 800), C.muted)
  const vei = Math.round(lerp(1, 6, eio((t - T_VEI) / .9))), vk = clamp((t - (T_VEI - .3)) / .3)
  for (let i = 0; i <= 8; i++) { const bx = 90 + i * 100, on = vk > 0 && i <= vei
    rrect(ctx, bx, 1362, 90, 64, 14); ctx.fillStyle = on ? M.mix('#e9b07f', '#9e3a26', i / 8) : C.sand; ctx.fill(); T(ctx, String(i), bx + 45, 1406, f(28, 800), on ? C.cream : C.muted, 'center') }
  T(ctx, `VEI ${vei} · contoh: Krakatau 1883`, 90, 1480, f(32, 800), C.ink, 'left', vk * clamp((t - (T_VEI + .8)) / .3))
  const keys = [[19.0, 980, 1650], [20.35, k1x, k1y], [20.5, 90 + 900 * .25, 1084], [21.35, 90 + 900 * .9, 1084], [21.55, 90 + 900 * .2, 1224], [22.45, 90 + 900 * .95, 1224], [23.4, 960, 1500]]
  const [cx, cy] = cursorAt(t, keys)
  cursor(ctx, cx, cy, (t > 20.5 && t < 21.4) || (t > 21.7 && t < 22.5) ? .5 : 0, clamp((t - 19.2) / .3) * clamp((23.6 - t) / .3))
  ctx.restore()
}

// ---------------------------------------------------------------- S5 Lab Gempa
const T_WAVE = 27.6, T_CALC = 30.15
function sceneGempa(ctx, t, IMG) {
  smallLabel(ctx, 'Simulasi · Litosfer', 90, 250, 1)
  headSwap(ctx, t, [[26.15, T_WAVE, 'Lab Gempa', C.forest], [T_WAVE, T_CALC, 'Gelombang P & S', C.forest], [T_CALC, 99, 'Hitung jaraknya', C.clay]], 350)
  if (!card(ctx, 50, 400, 980, 1130, inn(t, 26.15, .55))) return
  // Earth cross-section with P (fast) and S (slow, stopped by the liquid outer core)
  const cx = 540, cy = 760, R = 310
  const ex = cx, ey = cy - R
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, M.TAU); ctx.fillStyle = '#e8d9bf'; ctx.fill(); ctx.clip()
  ctx.beginPath(); ctx.arc(cx, cy, R * .55, 0, M.TAU); ctx.fillStyle = '#e9a26f'; ctx.fill()
  ctx.beginPath(); ctx.arc(cx, cy, R * .2, 0, M.TAU); ctx.fillStyle = '#d9693f'; ctx.fill()
  const wt = Math.max(0, t - T_WAVE)
  const rp = Math.min(wt * 330, 2 * R + 40), rs = Math.min(wt * 190, 2 * R + 40)
  ctx.lineWidth = 7
  if (wt > 0) { ctx.strokeStyle = '#2f5f8a'; ctx.beginPath(); ctx.arc(ex, ey, rp, 0, M.TAU); ctx.stroke()
    ctx.save(); ctx.beginPath(); ctx.rect(cx - R, cy - R, 2 * R, 2 * R); ctx.arc(cx, cy, R * .55, 0, M.TAU, true); ctx.clip('evenodd')
    ctx.strokeStyle = C.clay; ctx.beginPath(); ctx.arc(ex, ey, rs, 0, M.TAU); ctx.stroke(); ctx.restore() }
  ctx.restore()
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, M.TAU); ctx.strokeStyle = C.forest; ctx.lineWidth = 3; ctx.stroke()
  star(ctx, ex, ey, 26, C.clay); T(ctx, 'Episentrum', ex + 36, ey - 12, f(24, 800), C.ink)
  // station on the surface
  const sa = -Math.PI / 2 + .75, sx = cx + Math.cos(sa) * R, sy = cy + Math.sin(sa) * R
  ctx.beginPath(); ctx.moveTo(sx, sy - 24); ctx.lineTo(sx + 20, sy + 12); ctx.lineTo(sx - 20, sy + 12); ctx.closePath(); ctx.fillStyle = C.forest; ctx.fill(); T(ctx, 'Stasiun', sx + 28, sy + 8, f(24, 800), C.ink)
  T(ctx, 'Inti luar cair', cx, cy + 10, f(22, 800), C.cream, 'center')
  // legend
  ;[['#2f5f8a', 'Gelombang P (lebih cepat)'], [C.clay, 'Gelombang S (tidak lewat inti cair)']].forEach(([c, s], i) => { ctx.fillStyle = c; ctx.fillRect(90, 1104 + i * 40, 40, 8); T(ctx, s, 145, 1114 + i * 40, f(24, 700), C.ink) })
  // seismogram: P arrives, then S; S−P = 50 s
  const gx = 90, gy = 1200, gw = 900, gh = 150; rrect(ctx, gx, gy, gw, gh, 18); ctx.fillStyle = C.sand; ctx.fill()
  const pX = gx + 160, sX = gx + 160 + 500, prog2 = clamp((t - (T_WAVE + .9)) / 1.6)
  ctx.save(); rrect(ctx, gx, gy, gw * prog2, gh, 18); ctx.clip(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath()
  for (let k = 0; k <= 450; k++) { const xx = gx + k * 2, a = xx > sX ? 52 * Math.exp(-(xx - sX) / 160) : xx > pX ? 20 * Math.exp(-(xx - pX) / 300) : 2
    const yy = gy + gh / 2 + a * Math.sin(k * 1.3) * (0.6 + .4 * Math.sin(k * .21)); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy) } ctx.stroke(); ctx.restore()
  if (prog2 > .2) { ctx.fillStyle = '#2f5f8a'; ctx.fillRect(pX - 2, gy + 10, 4, gh - 20); T(ctx, 'P', pX + 10, gy + 36, f(26, 800), '#2f5f8a') }
  if (prog2 > .75) { ctx.fillStyle = C.clay; ctx.fillRect(sX - 2, gy + 10, 4, gh - 20); T(ctx, 'S', sX + 10, gy + 36, f(26, 800), C.clayDeep) }
  // the calculation, as the lab teaches it
  const c = inn(t, T_CALC, .4); if (c > 0) { ctx.save(); ctx.globalAlpha *= c
    ctx.strokeStyle = C.forest; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pX, gy + gh - 24); ctx.lineTo(sX, gy + gh - 24); ctx.stroke(); T(ctx, 'S − P = 50 detik', (pX + sX) / 2, gy + gh - 34, f(24, 800), C.forest, 'center')
    rrect(ctx, 90, 1380, 900, 110, 24); ctx.fillStyle = C.mint; ctx.fill()
    T(ctx, 'Jarak ≈ 8 × (S − P)', 120, 1428, f(28, 700), C.forest); T(ctx, '= 8 × 50 = 400 km', 120, 1470, f(34, 800), C.ink, 'left', inn(t, T_CALC + .6, .35)); ctx.restore() }
  ctx.restore()
}

// ---------------------------------------------------------------- S6 Lab Tsunami + 20-20-20
const T_PICK = 33.45, T_20 = [38.1, 38.78, 39.46]
function sceneTsunami(ctx, t, IMG) {
  smallLabel(ctx, 'Simulasi · Mitigasi bencana', 90, 250, 1)
  headSwap(ctx, t, [[31.95, 36.4, 'Lab Tsunami', C.forest], [36.4, 99, 'Evakuasi 20-20-20', C.clay, 96]], 350)
  if (!card(ctx, 50, 400, 980, 1130, inn(t, 31.95, .55))) return
  // sea floor depth map: deep trench offshore, shelf near the coast (top right is land)
  const x = 80, y = 430, w = 920, h = 520; rrect(ctx, x, y, w, h, 24); ctx.save(); ctx.clip()
  const g = ctx.createLinearGradient(x, y + h, x + w, y); g.addColorStop(0, '#173f5f'); g.addColorStop(.55, '#2f6f99'); g.addColorStop(.8, '#8fc1d6'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h)
  const coast = (u) => [x + w * (.55 + u * .45), y + h * (.0 + u * .0) + (1 - u) * 0]   // not used
  ctx.fillStyle = '#7f9a7c'; ctx.beginPath(); ctx.moveTo(x + w * .52, y); ctx.bezierCurveTo(x + w * .66, y + h * .25, x + w * .8, y + h * .42, x + w, y + h * .62); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill()
  T(ctx, 'Daratan', x + w * .86, y + 60, f(24, 800), C.ink, 'center')
  // trench line
  ctx.setLineDash([14, 10]); ctx.strokeStyle = 'rgba(255,254,250,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w * .15, y); ctx.bezierCurveTo(x + w * .3, y + h * .4, x + w * .5, y + h * .7, x + w * .72, y + h); ctx.stroke(); ctx.setLineDash([])
  T(ctx, 'Palung', x + w * .22, y + 40, f(22, 800), 'rgba(255,254,250,.8)')
  // the chosen quake and its wave fronts (slow down in shallow water: rings compress toward the coast)
  const qx = x + w * .38, qy = y + h * .46, wt = t - (T_PICK + .2)
  if (t > T_PICK) { star(ctx, qx, qy, 26 * inn(t, T_PICK, .3), C.clay) }
  if (wt > 0) for (let r = 0; r < 4; r++) { const age = wt - r * .45; if (age <= 0) continue; const rr = 30 + age * 210
      ctx.strokeStyle = `rgba(255,254,250,${clamp(1 - age / 3.2) * .95})`; ctx.lineWidth = 6; ctx.beginPath()
      for (let k = 0; k <= 80; k++) { const a = k / 80 * M.TAU, toward = Math.max(0, Math.cos(a + .75)); const rad = rr * (1 - .32 * toward)
        const px = qx + Math.cos(a) * rad, py = qy + Math.sin(a) * rad * .8; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py) } ctx.stroke() }
  ctx.restore()
  // waktu sejak gempa
  const mins = Math.max(0, Math.floor((t - T_PICK) * 6)); const tk = clamp((t - T_PICK) / .3)
  rrect(ctx, 90, 970, 420, 70, 35); ctx.fillStyle = C.sand; ctx.fill(); T(ctx, 'Waktu sejak gempa', 120, 1015, f(24, 700), C.muted)
  T(ctx, `${String(Math.min(mins, 35)).padStart(2, '0')} menit`, 490, 1015, f(28, 800), C.forest, 'right', tk)
  ;[['rgba(255,254,250,1)', 'Muka gelombang tsunami']].forEach(([c, s]) => { ctx.strokeStyle = C.forest; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(570, 1005, 14, 0, M.TAU); ctx.stroke(); T(ctx, s, 600, 1015, f(24, 700), C.ink) })
  // 20-20-20 cards, one per "dua puluh"
  const E3 = [['20 detik', 'Gempa terasa kuat atau lama? Itu peringatan alami.'], ['20 menit', 'Segera jauhi pantai, jangan tunggu sirene.'], ['20 meter', 'Naik ke tempat setinggi minimal 20 m.']]
  const ek = clamp((t - 36.5) / .35)
  if (ek > 0) { ctx.save(); ctx.globalAlpha *= ek; T(ctx, 'Evakuasi mandiri', 90, 1100, f(26, 800), C.clayDeep); ctx.restore() }
  E3.forEach(([a, b], i) => { const k = inn(t, T_20[i] - .05, .4); if (k <= 0) return; const yy = 1125 + i * 128
    ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 60, 0); rrect(ctx, 90, yy, 900, 112, 24); ctx.fillStyle = i === 0 ? C.forest : i === 1 ? C.forest2 : '#2f5a4e'; ctx.fill()
    T(ctx, a, 120, yy + 72, f(44, 800), C.clay); T(ctx, b, 340, yy + 68, f(25, 700), C.cream); ctx.restore() })
  const [cx, cy] = cursorAt(t, [[32.3, 980, 1650], [33.3, qx, qy], [34.3, qx + 40, qy + 80]])
  cursor(ctx, cx, cy, pressAt(t, [T_PICK]), clamp((t - 32.5) / .3) * clamp((34.6 - t) / .3))
  ctx.restore()
}

// ---------------------------------------------------------------- S7 three more labs
const T_MORE = [41.05, 41.75, 42.4]
function miniScene(ctx, t, i, x, y, w, h) {
  rrect(ctx, x, y, w, h, 20); ctx.save(); ctx.clip(); ctx.fillStyle = '#e6eef0'; ctx.fillRect(x, y, w, h)
  if (i === 0) {   // subduction, sliding
    const s = (t * 30) % 50
    ctx.fillStyle = '#b7895f'; ctx.beginPath(); ctx.moveTo(x + w * .5, y + h * .38); ctx.lineTo(x + w, y + h * .3); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w * .6, y + h); ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#5f7f74'; ctx.beginPath(); ctx.moveTo(x, y + h * .4); ctx.lineTo(x + w * .5, y + h * .4); ctx.quadraticCurveTo(x + w * .68, y + h * .55, x + w * .78, y + h); ctx.lineTo(x + w * .64, y + h); ctx.quadraticCurveTo(x + w * .56, y + h * .65, x + w * .42, y + h * .6); ctx.lineTo(x, y + h * .6); ctx.fill()
    for (let k = 0; k < 4; k++) arrow(ctx, x + 40 + k * 70 + s, y + h * .5, 0, 34, C.cream, 4)
  } else if (i === 1) {   // flood: river rising over the plain
    const lv = .55 - .2 * (0.5 + 0.5 * Math.sin(t * 1.4))
    ctx.fillStyle = '#9fbf8a'; ctx.beginPath(); ctx.moveTo(x, y + h * .5); ctx.quadraticCurveTo(x + w * .3, y + h * .62, x + w * .5, y + h * .7); ctx.quadraticCurveTo(x + w * .7, y + h * .62, x + w, y + h * .5); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.fill()
    ctx.fillStyle = 'rgba(63,127,159,.85)'; ctx.fillRect(x, y + h * lv + h * .2, w, h)
    for (let k = 0; k < 3; k++) { ctx.fillStyle = C.cream; ctx.fillRect(x + w * (.15 + k * .3), y + h * .42, 34, 30); ctx.fillStyle = C.clay; ctx.beginPath(); ctx.moveTo(x + w * (.15 + k * .3) - 6, y + h * .42); ctx.lineTo(x + w * (.15 + k * .3) + 17, y + h * .32); ctx.lineTo(x + w * (.15 + k * .3) + 40, y + h * .42); ctx.fill() }
  } else {   // landslide: a block sliding down the slope
    const s = ((t * .5) % 1)
    ctx.fillStyle = '#8c7a62'; ctx.beginPath(); ctx.moveTo(x, y + h * .15); ctx.lineTo(x + w, y + h * .85); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.fill()
    ctx.save(); ctx.translate(x + w * (.2 + s * .5), y + h * (.15 + .7 * (.2 + s * .5)) - 26); ctx.rotate(Math.atan2(h * .7, w)); ctx.fillStyle = '#a5896a'; rrect(ctx, -50, -10, 100, 36, 8); ctx.fill(); ctx.restore()
    ctx.strokeStyle = C.clay; ctx.lineWidth = 4; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(x + w * .12, y + h * .2); ctx.quadraticCurveTo(x + w * .45, y + h * .7, x + w * .8, y + h * .8); ctx.stroke(); ctx.setLineDash([])
  }
  ctx.restore()
}
function sceneMore(ctx, t, IMG) {
  headSwap(ctx, t, [[40.3, 99, 'Masih ada lagi:', C.forest]], 340)
  ;[[1, 'Lab Lempeng Tektonik', 'Subduksi, sesar, batas lempeng'], [5, 'Lab Banjir', 'Daerah aliran sungai & curah hujan'], [6, 'Lab Longsor', 'Lereng, tanah, dan air']].forEach(([li, n, s], i) => {
    const k = inn(t, T_MORE[i] - .1, .45); if (k <= 0) return; const y = 420 + i * 370
    ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 90, 0); shadowCard(ctx, 70, y, 940, 340, 34, C.cream, { a: .14 })
    miniScene(ctx, t, i, 100, y + 30, 380, 280)
    T(ctx, LABS[li][1].toUpperCase(), 520, y + 110, f(20, 800), C.clayDeep); T(ctx, n.replace('Lab ', ''), 520, y + 170, f(48, 800), C.ink)
    T(ctx, s, 520, y + 222, f(26, 600), C.muted); ctx.restore() })
}

// ---------------------------------------------------------------- S8 seven labs, all free
function sceneGratis(ctx, t, IMG) {
  const n = inn(t, 43.2, .5)
  T(ctx, '7', 90, 700 + (1 - n) * 30, fd(460), C.clay, 'left', n)
  T(ctx, 'simulasi', 330, 560 + (1 - n) * 30, fd(120), C.forest, 'left', n); T(ctx, 'interaktif', 330, 680 + (1 - n) * 30, fd(120), C.forest, 'left', inn(t, 43.35, .5))
  // seven tiles gather in a row
  LABS.forEach((_, i) => { const k = inn(t, 43.3 + i * .06, .4); const x = 90 + (i % 4) * 230, y = 820 + Math.floor(i / 4) * 230
    if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 30); shadowCard(ctx, x, y, 200, 200, 30, i === 0 ? C.forest : C.cream, { a: .12 })
    labGlyph(ctx, i, x + 100, y + 100, 110, i === 0 ? C.clay : C.forest, t); ctx.restore() })
  // the free stamp lands on "gratis"
  const g = clamp((t - 44.55) / .45); if (g > 0) { const s = 1.25 - .25 * eo(g) + .03 * Math.sin(g * Math.PI) * (1 - g)
    ctx.save(); ctx.translate(540, 1370); ctx.rotate(-.05); ctx.scale(s, s); ctx.globalAlpha *= clamp(g * 2)
    shadowCard(ctx, -260, -85, 520, 170, 34, C.clay, { a: .3, sh: 40, oy: 16 }); T(ctx, 'GRATIS', 0, 30, f(96, 800), C.ink, 'center'); ctx.restore() }
  T(ctx, 'Semua lab terbuka untuk akun gratis.', 540, 1520, f(32, 700), C.muted, 'center', inn(t, 44.9, .4))
}

// ---------------------------------------------------------------- S9 made for OSN: a question that uses the lab
function sceneOSN(ctx, t, IMG) {
  headSwap(ctx, t, [[45.6, 99, 'Persiapan OSN', C.forest]], 340)
  const g = inn(t, 45.75, .4); T(ctx, 'Geografi.', 90, 450 + (1 - g) * 26, fd(104), C.clay, 'left', g)
  if (!card(ctx, 70, 540, 940, 900, inn(t, 45.7, .5))) return
  rrect(ctx, 110, 580, 300, 50, 25); ctx.fillStyle = C.clay; ctx.fill(); T(ctx, 'Prediksi OSN 2027', 260, 614, f(24, 800), C.ink, 'center')
  T(ctx, 'Soal 22 · Iklim', 110, 690, f(24, 800), C.muted)
  T(ctx, 'Saat El Niño menguat, curah hujan', 110, 750, f(36, 800), C.ink); T(ctx, 'di sebagian besar Indonesia', 110, 798, f(36, 800), C.ink); T(ctx, 'cenderung…', 110, 846, f(36, 800), C.ink)
  ;['Meningkat', 'Menurun', 'Tetap', 'Tidak terpengaruh'].forEach((o, i) => { const y = 900 + i * 118, pick = i === 1 && t > 46.9, ok = i === 1 && t > 47.15
    rrect(ctx, 110, y, 860, 100, 22); ctx.fillStyle = ok ? 'rgba(63,143,95,.18)' : C.cream; ctx.fill(); ctx.strokeStyle = ok ? C.ok : pick ? C.forest : C.line; ctx.lineWidth = ok || pick ? 4 : 2; ctx.stroke()
    ctx.beginPath(); ctx.arc(166, y + 50, 26, 0, M.TAU); ctx.fillStyle = ok ? C.ok : C.sand2; ctx.fill()
    if (ok) I.check(ctx, 166, y + 50, 30, C.cream, inn(t, 47.15, .3)); else T(ctx, 'ABCD'[i], 166, y + 60, f(26, 800), C.forest, 'center')
    T(ctx, o, 214, y + 62, f(34, 700), C.ink) })
  const e = inn(t, 47.35, .35); if (e > 0) T(ctx, 'Sudah kamu lihat sendiri di Lab Iklim.', 110, 1400, f(28, 800), C.ok, 'left', e)
  const [cx, cy] = cursorAt(t, [[46.0, 980, 1650], [46.8, 420, 1170], [47.6, 460, 1250]])
  cursor(ctx, cx, cy, pressAt(t, [46.9]), clamp((t - 46.1) / .3) * clamp((48.3 - t) / .3))
  ctx.restore()
}

// ---------------------------------------------------------------- S10 end card
function sceneEnd(ctx, t, IMG) {
  const k = inn(t, 48.35, .6)
  brandMark(ctx, IMG, 90, 520 + (1 - k) * 20, 120, k)
  T(ctx, 'Daftar sekarang,', 90, 860, fd(120), C.forest, 'left', inn(t, 48.45, .5))
  T(ctx, 'gratis.', 90, 990, fd(120), C.clay, 'left', inn(t, 48.6, .5))
  const b = inn(t, 49.2, .5); ctx.save(); ctx.globalAlpha *= b
  shadowCard(ctx, 90, 1120 + (1 - b) * 20, 900, 130, 65, C.forest, { a: .25 })
  T(ctx, 'Coba simulasinya di osngeo.id', 540, 1200 + (1 - b) * 20, f(44, 800), C.cream, 'center'); ctx.restore()
  T(ctx, '7 simulasi · video · latihan per bab · tryout', 90, 1350, f(30, 700), C.muted, 'left', inn(t, 49.6, .4))
}

// ---------------------------------------------------------------- accents (seconds -> beats on the 112 bpm grid)
const HITS = [
  [B2(.8), 'hafalan', 'tick'], [B2(2.75), 'coba', 'pop', { pitch: 'A5' }], [B2(4.35), 'logo', 'bell', { pitch: 'D6' }],
  [B2(4.2), 'tiles', 'whoosh', { len: .35 }], [B2(6.95), 'tap lab', 'click'],
  [B2(T_EL), 'el nino', 'click'], [B2(T_EL + 1.6), 'kering', 'tick'], [B2(T_LA), 'la nina', 'click'], [B2(T_LA + .6), 'basah', 'tick'],
  [B2(T_MONTH + .3), 'drag', 'tick'],
  [B2(18.8), 'gunung', 'whoosh', { len: .35 }], [B2(T_VIS), 'kental', 'tick'], [B2(T_GAS), 'gas', 'tick'], [B2(T_ERUPT), 'erupt', 'thud'], [B2(T_VEI), 'vei', 'tick'],
  [B2(26.2), 'gempa', 'whoosh', { len: .35 }], [B2(T_WAVE), 'wave', 'thud'], [B2(T_CALC + .6), '400 km', 'bell', { pitch: 'A5' }],
  [B2(32.0), 'tsunami', 'whoosh', { len: .35 }], [B2(T_PICK), 'pick', 'click'],
  [B2(T_20[0]), '20 a', 'pop', { pitch: 'D6' }], [B2(T_20[1]), '20 b', 'pop', { pitch: 'E6' }], [B2(T_20[2]), '20 c', 'pop', { pitch: 'A6' }],
  [B2(T_MORE[0]), 'lempeng', 'tick'], [B2(T_MORE[1]), 'banjir', 'tick'], [B2(T_MORE[2]), 'longsor', 'tick'],
  [B2(43.2), 'tujuh', 'thud'], [B2(44.55), 'gratis', 'bell', { pitch: 'D6' }],
  [B2(46.9), 'answer', 'click'], [B2(47.15), 'correct', 'bell', { pitch: 'A5' }], [B2(48.4), 'end', 'bell', { pitch: 'D6' }],
]

// ---------------------------------------------------------------- timeline
const SCENES = [
  [0, 3.9, sceneHook], [3.9, 7.45, sceneBrand], [7.45, 18.75, sceneIklim], [18.75, 26.15, sceneGunung], [26.15, 31.95, sceneGempa],
  [31.95, 40.3, sceneTsunami], [40.3, 43.15, sceneMore], [43.15, 45.65, sceneGratis], [45.65, 48.35, sceneOSN], [48.35, 99, sceneEnd],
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
    const bm = clamp((t - 7.45) / .4) * clamp((48.3 - t) / .3)
    if (bm > 0) brandMark(ctx, IMG, 90, 150, 46, bm * .9)
  },
});
