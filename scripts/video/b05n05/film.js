// B05-05 · Gaya Penggerak Lempeng · OSNGEO.id — Bab 5 (kit4): globe gerak lempeng, Atlantik membuka, konveksi mantel (panci + penampang), slab pull (penampang + taplak), ridge push (gravitasi), Fuji 3-D, laju Pasifik vs Eurasia di globe, gagasan Wegener.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as DR from './lib/drift.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { COL, arrow, dot, pill, line, star } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 298.7;
const ACC = '#8A4B22', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418', HOT = '#D8553A', COLD = '#4A6278';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let S = null, W110 = null;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const mixC = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
// ---------------------------------------------------------------- plate geometry (schematic) on the globe
const TR = { // trenches: [points, tooth side +1/-1]
  aleut: [[[-150, 57], [-160, 54], [-170, 51.5], [-180, 51], [175, 51.5], [165, 54]], 1],
  kuril: [[[163, 55], [158, 50.5], [153, 46], [148, 42.5], [144.5, 40]], 1],
  japan: [[[144.5, 40], [143.5, 36], [142, 34]], 1],
  mariana: [[[142, 34], [142.3, 29], [143, 24], [145.5, 18], [147.5, 13], [144.5, 11.3], [140, 11]], 1],
  tonga: [[[-173, -15], [-173.5, -20], [-175.5, -25], [-177, -30], [-179, -35], [178, -38.5]], -1],
  chile: [[[-82, -3], [-80.5, -8], [-77.5, -13], [-72.5, -18.5], [-71.5, -25], [-72.5, -32], [-74.5, -40], [-76, -46]], -1],
  camer: [[[-106, 19], [-99, 15.5], [-93, 13.5], [-87, 11.5]], -1],
  sunda: [[[94, 6], [96, 1], [100, -5], [105, -9], [112, -10.5], [120, -11.3], [126, -10]], 1],
};
const RG = { // spreading ridges
  mar: [[3.4, -54.4], [-5, -50], [-13, -45], [-14, -35], [-13, -25], [-14, -15], [-13, -5], [-17, 0], [-25, 1], [-30, 3], [-38, 10], [-45, 15], [-46, 22], [-44, 30], [-36, 38], [-30, 45], [-29, 52], [-32, 58], [-22, 63.5], [-17, 67], [-10, 71], [0, 73], [5, 76]],
  epr: [[-108, 21], [-108, 15], [-104, 10], [-103, 5], [-104, 0], [-110, -10], [-112, -20], [-112, -30], [-115, -40], [-118, -50], [-122, -56]],
  pac: [[-122, -56], [-140, -60], [-160, -63], [-175, -63], [175, -61], [160, -60]],
  ind: [[57, -14], [66, -22], [70, -30], [78, -40], [90, -45], [110, -50], [130, -52], [150, -58], [160, -60]],
};
function gline(ctx, g, pts, col, w, p = 1) { const P = pts.map(([a, b]) => g(a, b)); const n = Math.max(2, Math.ceil(P.length * p)); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); let on = false; for (let i = 0; i < n && i < P.length; i++) { const q = P[i]; if (!q) { on = false; continue; } on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = true; } ctx.stroke(); }
function trench(ctx, g, pts, side, col, w = 4, p = 1) { gline(ctx, g, pts, col, w, p); const P = pts.map(([a, b]) => g(a, b)); const n = Math.ceil(P.length * p); ctx.fillStyle = col;
  for (let i = 0; i < n - 1 && i < P.length - 1; i++) { const A = P[i], B = P[i + 1]; if (!A || !B) continue; for (let f = 0.25; f < 1; f += 0.5) { const x = lerp(A[0], B[0], f), y = lerp(A[1], B[1], f); const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1; const nx = -dy / L * side, ny = dx / L * side, tx = dx / L, ty = dy / L; ctx.beginPath(); ctx.moveTo(x + tx * 6, y + ty * 6); ctx.lineTo(x - tx * 6, y - ty * 6); ctx.lineTo(x + nx * 11, y + ny * 11); ctx.closePath(); ctx.fill(); } } }
function plates(ctx, g, t, { kT = 1, kR = 1, glowT = 0 } = {}) {
  for (const k in RG) { gline(ctx, g, RG[k], 'rgba(255,230,190,0.55)', 9, kR); gline(ctx, g, RG[k], RED, 3.5, kR); }
  for (const k in TR) { if (glowT > 0) gline(ctx, g, TR[k][0], `rgba(80,160,255,${0.35 * glowT * (0.6 + 0.4 * Math.sin(t * 5))})`, 18, kT); trench(ctx, g, TR[k][0], TR[k][1], '#1F4E8C', 3.5, kT); } }
// velocity arrows on the globe: dashes stream along a small great-circle step
function vArrows(ctx, g, t, pts, dLon, dLat, col, k = 1, w = 5) { if (k <= 0) return; for (const [lo, la] of pts) { const A = g(lo, la), B = g(lo + dLon, la + dLat); if (!A || !B) continue; const p = ((t * 0.6 + lo * 0.013) % 1 + 1) % 1; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = col; ctx.globalAlpha *= 0.35; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore(); ctx.save(); ctx.globalAlpha *= k; arrow(ctx, A[0], A[1], lerp(A[0], B[0], 0.35 + 0.65 * p), lerp(A[1], B[1], 0.35 + 0.65 * p), col, w, 14 + w); ctx.restore(); } }
const PAC = [[-150, 20], [-135, 5], [-160, -8], [-140, -25], [-170, 12], [-155, 38], [-175, 30], [-125, -40], [-165, -35], [-150, -50]];
const EUR = [[40, 55], [65, 58], [90, 55], [110, 50], [20, 50], [75, 45], [100, 62], [55, 45]];
// ---------------------------------------------------------------- hook
const BOX = { x: 140, y: 240, w: 1000, h: 650 };
function gear(ctx, x, y, r, n, a, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a0 = i * Math.PI / n, rr = i % 2 ? r : r * 1.18; ctx.lineTo(Math.cos(a0 - 0.18) * rr, Math.sin(a0 - 0.18) * rr); ctx.lineTo(Math.cos(a0 + 0.18) * rr, Math.sin(a0 + 0.18) * rr); } ctx.closePath(); ctx.fill(); ctx.fillStyle = D.bg || '#F6F1E6'; ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, 7); ctx.fill(); ctx.restore(); }
function finger(ctx, x, y, k) { // finger with a growing nail
  ctx.fillStyle = '#E9B999'; rrect(ctx, x, y, 150, 360, 75); ctx.fill(); ctx.strokeStyle = '#B98468'; ctx.lineWidth = 3; ctx.stroke();
  const nh = 110 + 50 * k; ctx.fillStyle = '#F8E4DA'; rrect(ctx, x + 25, y + 30 - 50 * k, 100, nh, 40); ctx.fill(); ctx.strokeStyle = '#C79C8C'; ctx.stroke(); ctx.fillStyle = '#FFF8F3'; rrect(ctx, x + 25, y + 30 - 50 * k, 100, 26 + 50 * k, 30); ctx.fill(); }
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    const inA = t < u(2) + 0.2, inB = t >= u(2) - 0.2 && t < u(3) + 0.3;
    if (inA) { ctx.save(); ctx.globalAlpha *= 1 - pe(t, u(2) - 0.2, 0.4); const g = G.globeProj(lerp(-40, -170, ease(clamp((t - a) / 12))), 12, 390, 600, 590); if (W110) G.drawGlobe(ctx, W110, g); plates(ctx, g, t, { kT: pe(t, a + 1, 2), kR: pe(t, a + 1, 2) }); vArrows(ctx, g, t, PAC, -14, 6, SUN, pe(t, a + 2, 1), 6); ctx.restore(); }
    if (inB) { const k = ease(clamp((t - u(2) - 0.4) / 6.5)); ctx.save(); ctx.globalAlpha *= pe(t, u(2) - 0.2, 0.4) * (1 - pe(t, u(3) + 0.1, 0.3)); DR.drift(ctx, BOX, () => k, (c) => DR.LAUR.includes(c) ? '#E8D3A8' : '#D9E3B5', t);
      const A = DR.ptAt(BOX, 'SA', -38, -8, k), B = DR.ptAt(BOX, 'AF', 8, 2, k); arrow(ctx, (A[0] + B[0]) / 2, A[1], A[0] - 20, A[1], RED, 6, 20); arrow(ctx, (A[0] + B[0]) / 2, A[1], B[0] + 20, B[1], RED, 6, 20);
      text(ctx, k < 0.98 ? `± ${Math.round(180 * (1 - k))} juta tahun lalu` : 'kini', BOX.x + 30, BOX.y + BOX.h - 30, fM(26, 700), DARK); if (k > 0.5) pill(ctx, 'ATLANTIK', (A[0] + B[0]) / 2, A[1] - 120, BLU, 28); ctx.restore(); }
    if (t >= u(3) + 0.4) { const k = pe(t, u(3) + 0.4, 0.6); ctx.save(); ctx.globalAlpha *= k; gear(ctx, 560, 560, 170, 10, t * 0.8, '#B4643A'); gear(ctx, 830, 400, 110, 8, -t * 1.2 + 0.2, '#D9A441'); gear(ctx, 820, 760, 90, 7, -t * 1.4, '#7D8A55'); text(ctx, '?', 560, 620, fS(160, 700), '#fff', 'center'); ctx.restore(); }
    if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GERAK LEMPENG', 'Lempeng tempat kamu berdiri bergerak');
    show(ctx, t, u(1), u(2) + 0.2, () => { const x0 = 1150, y0 = 240; panel(ctx, x0, y0, 640, 640, { acc: SUN }); text(ctx, 'LAJU LEMPENG', x0 + 28, y0 + 50, fM(18, 700), SUN); text(ctx, 'beberapa cm / tahun', x0 + 28, y0 + 110, fS(40, 700), D.fg);
      finger(ctx, x0 + 80, y0 + 220, (t * 0.25) % 1); text(ctx, '≈ laju kuku tumbuh', x0 + 270, y0 + 330, fS(32, 700), ACC); text(ctx, '± 3–4 cm / tahun', x0 + 270, y0 + 380, fM(20, 700), D.muted); });
    show(ctx, t, u(2), u(3), () => { const x0 = 1200, y0 = 300; panel(ctx, x0, y0, 580, 330, { acc: BLU }); text(ctx, 'pelan sekali …', x0 + 28, y0 + 80, fS(34, 700), D.muted); text(ctx, '× puluhan juta tahun', x0 + 28, y0 + 150, fS(34, 700), D.fg); text(ctx, '= samudra selebar', x0 + 28, y0 + 230, fS(34, 700), D.fg); text(ctx, 'Atlantik', x0 + 28, y0 + 290, fS(44, 700), BLU); });
    show(ctx, t, u(3) + 0.4, 1e9, () => { const x0 = 1120, y0 = 300; panel(ctx, x0, y0, 660, 180, { acc: ACC }); text(ctx, 'PERTANYAAN WEGENER', x0 + 28, y0 + 50, fM(18, 700), ACC); text(ctx, 'apa mesinnya?', x0 + 28, y0 + 128, fS(54, 700), D.fg); });
    show(ctx, t, u(5), 1e9, () => popAt(ctx, t, u(5), 1450, 640, () => { pill(ctx, 'GAYA PENGGERAK LEMPENG', 0, 0, RED, 34); text(ctx, 'plate driving forces', 0, 80, fF(34), ACC, 'center'); }));
  });
}
// ---------------------------------------------------------------- mantle convection
const MB = { x: 700, y: 250, w: 1080, h: 640 };
function cells(ctx, box, t, { n = 3, col = true, k = 1 } = {}) { const cw = box.w / n, cy = box.y + box.h / 2;
  for (let c = 0; c < n; c++) { const cx = box.x + cw * (c + 0.5), rx = cw * 0.38, ry = box.h * 0.36, dir = c % 2 ? -1 : 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke();
    for (let i = 0; i < 22; i++) { const th = i / 22 * Math.PI * 2 + dir * t * 0.5; const x = cx + rx * Math.cos(th), y = cy + ry * Math.sin(th); const vy = dir * Math.cos(th); // >0 moving down
      const kk = col ? clamp(0.5 + vy * 0.9) : 0.5; ctx.globalAlpha = k; dot(ctx, x, y, 9, mixC('#FFD15A', '#5C8FC6', kk)); ctx.globalAlpha = 1; }
    const th0 = dir * t * 0.5; for (const q of [0, Math.PI]) { const th = th0 + q + 0.3; const x = cx + rx * Math.cos(th), y = cy + ry * Math.sin(th), x2 = cx + rx * Math.cos(th + dir * 0.25), y2 = cy + ry * Math.sin(th + dir * 0.25); ctx.save(); ctx.globalAlpha *= k; arrow(ctx, x, y, x2, y2, '#fff', 5, 16); ctx.restore(); } } }
function pot(ctx, x, y, t, k) { // boiling pot with loop arrows
  const w = 420, h = 300; ctx.fillStyle = '#C7D9E8'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(46,94,154,0.25)'; ctx.fillRect(x, y + 30, w, h - 30);
  for (let i = 0; i < 14; i++) { const q = (t * 0.45 + i / 14) % 1; const bx = x + w / 2 + Math.sin(i * 2.3 + t) * 40 * q; dot(ctx, bx, y + h - 10 - q * (h - 50), 4 + 6 * q, 'rgba(255,255,255,0.85)'); }
  ctx.strokeStyle = '#555'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 6, y - 20); ctx.lineTo(x - 6, y + h + 6); ctx.lineTo(x + w + 6, y + h + 6); ctx.lineTo(x + w + 6, y - 20); ctx.stroke();
  for (let i = 0; i < 7; i++) { const fx = x + 30 + i * 60, fl = 40 + 14 * Math.sin(t * 9 + i * 1.7); ctx.fillStyle = '#F08A24'; ctx.beginPath(); ctx.moveTo(fx - 20, y + h + 70); ctx.quadraticCurveTo(fx, y + h + 70 - fl * 2, fx + 20, y + h + 70); ctx.fill(); ctx.fillStyle = '#FFD15A'; ctx.beginPath(); ctx.moveTo(fx - 9, y + h + 70); ctx.quadraticCurveTo(fx, y + h + 70 - fl, fx + 9, y + h + 70); ctx.fill(); }
  if (k > 0) { ctx.save(); ctx.globalAlpha *= k; const cx = x + w / 2; arrow(ctx, cx, y + h - 40, cx, y + 70, RED, 6, 20); arrow(ctx, cx + 20, y + 60, x + w - 50, y + 80, SUN, 5, 16); arrow(ctx, x + w - 40, y + 100, x + w - 40, y + h - 50, BLU, 6, 20); arrow(ctx, cx - 20, y + 60, x + 50, y + 80, SUN, 5, 16); arrow(ctx, x + 40, y + 100, x + 40, y + h - 50, BLU, 6, 20); ctx.restore(); } }
function sKonveksi(ctx, t) {
  scene(ctx, t, 'konveksi', () => { const a = SC.konveksi[0];
    headline(ctx, 'Arus konveksi mantel', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'mantle convection', 760, 150, fF(34), ACC));
    // mantle cross-section (curved slab of Earth)
    const B = MB; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 22); ctx.clip(); const gr = ctx.createLinearGradient(0, B.y, 0, B.y + B.h); gr.addColorStop(0, '#E9A86A'); gr.addColorStop(1, '#C2412C'); ctx.fillStyle = gr; ctx.fillRect(B.x, B.y, B.w, B.h);
    ctx.fillStyle = '#7A5A3A'; ctx.fillRect(B.x, B.y, B.w, 46); ctx.fillStyle = '#F0A830'; ctx.fillRect(B.x, B.y + B.h - 50, B.w, 50);
    cells(ctx, { x: B.x, y: B.y + 46, w: B.w, h: B.h - 96 }, t, { n: 3, col: t > u(10), k: pe(t, u(8), 1) });
    if (t > u(12)) for (let i = 0; i < 6; i++) { const q = (t * 0.3 + i / 6) % 1; const x = B.x + B.w * (i % 2 ? 0.335 : 0.665); ctx.fillStyle = `rgba(255,90,40,${0.9 * (1 - q)})`; ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 12, B.y + B.h - 60 - q * (B.h - 120), 16 * (1 - q) + 6, 0, 7); ctx.fill(); }
    ctx.restore(); if (PL.on) return;
    show(ctx, t, a + 0.4, 1e9, () => { text(ctx, 'litosfer', B.x + 20, B.y + 32, fM(18, 700), '#fff'); text(ctx, 'inti luar', B.x + 20, B.y + B.h - 16, fM(18, 700), DARK); });
    show(ctx, t, u(7), 1e9, () => tag(ctx, 'MESIN UTAMA: panas dari dalam Bumi', B.x + 20, B.y + B.h + 50, RED, { size: 22 }));
    show(ctx, t, u(9), u(11), () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 520, 620, {}); text(ctx, 'AIR YANG DIREBUS', x0 + 28, y0 + 46, fM(18, 700), ACC); pot(ctx, x0 + 50, y0 + 120, t, pe(t, u(10), 1)); });
    show(ctx, t, u(10), u(11), () => { tag(ctx, 'panas → mengembang → ringan → NAIK', 160, 960, RED, { size: 20 }); tag(ctx, 'dingin → rapat → TURUN', 1240, 960, BLU, { size: 20 }); });
    show(ctx, t, u(11), 1e9, () => { const x0 = 140, y0 = 260; const R = [['batuan PADAT', 'tetapi bersifat plastis', ACC], ['± beberapa cm / tahun', 'sangat lambat', BLU], ['membawa panas ke atas', 'latar semua gerak lempeng', RED]];
      R.forEach(([s, sub, c], i) => show(ctx, t, [u(11), tw('sentimeter', u(11)), u(12)][i], 1e9, () => { const y = y0 + i * 210; panel(ctx, x0, y, 520, 180, { acc: c }); text(ctx, s, x0 + 28, y + 80, fS(32, 700), D.fg); text(ctx, sub, x0 + 28, y + 130, fM(18, 700), D.muted); })); });
  });
}
// ---------------------------------------------------------------- modern view: not a raft
function sModern(ctx, t) {
  scene(ctx, t, 'modern', () => { const a = SC.modern[0];
    const g = G.globeProj(-185 + (t - a) * 3, 5, 330, 1400, 600); if (W110) G.drawGlobe(ctx, W110, g); plates(ctx, g, t, { kT: pe(t, u(14), 1.5), kR: pe(t, u(14), 1.5) });
    if (PL.on) return;
    headline(ctx, 'Bukan rakit di sungai', 140, 150, 58, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 250, w = 820, h = 380; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0 + 10, y0 + 10, w - 20, h - 20, 12); ctx.clip(); ctx.fillStyle = '#8BB7D6'; ctx.fillRect(x0, y0 + 120, w, 200);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let x = 0; x <= w; x += 20) { const xx = x0 + ((x + t * 120 + i * 37) % w), yy = y0 + 140 + i * 30 + 5 * Math.sin(x * 0.05 + t * 3); x ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    const rx = x0 + 120 + ((t - a) * 60) % (w - 300), ry = y0 + 200 + 6 * Math.sin(t * 3); ctx.fillStyle = '#8A5A2B'; for (let i = 0; i < 5; i++) { rrect(ctx, rx, ry + i * 14, 200, 12, 6); ctx.fill(); } ctx.fillStyle = '#7A6A4A'; ctx.fillRect(x0, y0 + 10, w, 110); ctx.fillRect(x0, y0 + 320, w, 60); ctx.restore();
    text(ctx, 'lempeng = rakit yang hanyut?', x0 + 28, y0 + 60, fS(30, 700), '#fff');
    show(ctx, t, u(13) + 2, 1e9, () => { const k = pe(t, u(13) + 2, 0.4); ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x0 + 60, y0 + 90); ctx.lineTo(x0 + 60 + (w - 120) * k, y0 + 90 + (h - 130) * k); ctx.stroke(); if (k >= 1) { ctx.beginPath(); ctx.moveTo(x0 + w - 60, y0 + 90); ctx.lineTo(x0 + 60, y0 + h - 40); ctx.stroke(); } });
    const F = [['1', 'Tarikan lempeng', 'slab pull', '#1F4E8C', u(15) - 2.5], ['2', 'Dorongan punggung', 'ridge push', RED, u(15) - 1.8]];
    show(ctx, t, u(14), 1e9, () => text(ctx, 'dua gaya yang bekerja LANGSUNG pada lempeng:', x0, 700, fS(28, 700), D.fg));
    F.forEach(([n, s, en, c, tt], i) => show(ctx, t, Math.min(tt, u(14) + 0.8 + i * 0.6), 1e9, () => { const y = 740 + i * 120; panel(ctx, x0, y, 820, 104, { acc: c }); text(ctx, n, x0 + 30, y + 70, fS(50, 700), 'rgba(0,0,0,0.15)'); text(ctx, s, x0 + 90, y + 66, fS(32, 700), D.fg); text(ctx, en, x0 + 460, y + 66, fF(30), c); }));
    show(ctx, t, u(14), 1e9, () => { tag(ctx, 'punggung (ridge)', 1180, 950, RED, { size: 18 }); tag(ctx, 'palung subduksi (trench)', 1420, 950, '#1F4E8C', { size: 18 }); });
  });
}
// ---------------------------------------------------------------- slab pull cross-section
const XB = { x: 140, y: 230, w: 1640, h: 720 };
const SEA = 330, XR = 300, XT = 1240;
const floorY = (x) => 380 + 120 * Math.sqrt(clamp((x - XR) / (XT - XR)));
const thick = (x) => 18 + 120 * Math.sqrt(clamp((x - XR) / (XT - XR)));
function slabPath(s) { // centre-line point along the plate, s from 0 at ridge
  const Lh = XT - XR; if (s <= Lh) { const x = XR + s; return [x, floorY(x) + thick(x) / 2, 0]; }
  const q = s - Lh; const a = Math.min(0.85, 0.15 + q / 500); const x = XT + 300 * Math.sin(Math.min(q / 300, 1) * 0.8) + Math.max(0, q - 300) * Math.cos(0.85); const y0 = floorY(XT) + thick(XT) / 2; const y = y0 + q * Math.sin(a * 0.9) * 0.95; return [x, y, a]; }
function slabSection(ctx, t, { pullK = 0, dens = 0, flowK = 1 } = {}) {
  const B = XB; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 22); ctx.clip();
  ctx.fillStyle = '#DCEBF5'; ctx.fillRect(B.x, B.y, B.w, SEA - B.y); ctx.fillStyle = '#6FA3CC'; ctx.fillRect(B.x, SEA, B.w, B.h); // sky + sea
  const ga = ctx.createLinearGradient(0, 500, 0, B.y + B.h); ga.addColorStop(0, '#E9A060'); ga.addColorStop(1, '#C9542F'); ctx.fillStyle = ga; ctx.beginPath(); ctx.moveTo(B.x, B.y + B.h);
  for (let x = B.x; x <= XT; x += 10) ctx.lineTo(x, floorY(x) + thick(x)); ctx.lineTo(B.x + B.w, 560); ctx.lineTo(B.x + B.w, B.y + B.h); ctx.closePath(); ctx.fill(); // asthenosphere (below lith)
  ctx.fillStyle = '#E9A060'; ctx.beginPath(); ctx.moveTo(B.x, floorY(B.x)); for (let x = B.x; x <= XR + 40; x += 10) ctx.lineTo(x, floorY(Math.max(x, XR)) + (x < XR ? (XR - x) * 0.0 : 0)); ctx.lineTo(XR + 40, B.y + B.h); ctx.lineTo(B.x, B.y + B.h); ctx.fill();
  // oceanic plate (horizontal part), coloured by age
  for (let x = XR; x <= XT; x += 6) { const k = (x - XR) / (XT - XR); ctx.fillStyle = mixC(HOT, COLD, k); ctx.fillRect(x, floorY(x), 7, thick(x)); }
  // mirrored young plate left of ridge
  for (let x = B.x; x < XR; x += 6) { const xm = 2 * XR - x; const k = (xm - XR) / (XT - XR); ctx.fillStyle = mixC(HOT, COLD, k); ctx.fillRect(x, floorY(xm), 7, thick(xm)); }
  // slab
  const T = thick(XT); ctx.fillStyle = COLD; ctx.beginPath(); const top = [], bot = []; for (let s = XT - XR; s <= XT - XR + 760; s += 12) { const [x, y, an] = slabPath(s); const nx = -Math.sin(an * 0.9), ny = Math.cos(an * 0.9); top.push([x - nx * T / 2, y - ny * T / 2]); bot.push([x + nx * T / 2, y + ny * T / 2]); }
  top.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); bot.reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
  // overriding continent
  ctx.fillStyle = '#A88760'; ctx.beginPath(); ctx.moveTo(XT - 10, floorY(XT)); ctx.lineTo(XT + 120, SEA - 10); ctx.lineTo(B.x + B.w, SEA - 30); ctx.lineTo(B.x + B.w, 560); ctx.lineTo(XT + 280, 520); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7B5B3B'; ctx.beginPath(); ctx.moveTo(XT + 330, SEA - 24); ctx.lineTo(XT + 380, SEA - 110); ctx.lineTo(XT + 430, SEA - 24); ctx.fill();
  // moving markers on the plate (the conveyor)
  if (flowK > 0) { for (let m = 0; m < 30; m++) { const s = ((t * 45 + m * 70) % 2100); if (s > XT - XR + 700) continue; const [x, y, an] = slabPath(s); const nx = -Math.sin(an * 0.9), ny = Math.cos(an * 0.9), th = s <= XT - XR ? thick(x) : T; ctx.strokeStyle = `rgba(255,255,255,${0.55 * flowK})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - nx * th / 2, y - ny * th / 2); ctx.lineTo(x + nx * th / 2, y + ny * th / 2); ctx.stroke(); }
    for (let m = 0; m < 4; m++) { const s = ((t * 45 + m * 70) % 280); const x = XR - s; ctx.strokeStyle = `rgba(255,255,255,${0.55 * flowK})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, floorY(XR + s)); ctx.lineTo(x, floorY(XR + s) + thick(XR + s)); ctx.stroke(); } }
  if (pullK > 0) { const [x1, y1] = slabPath(XT - XR + 650), [x0, y0] = slabPath(XT - XR + 300); const pul = 0.75 + 0.25 * Math.sin(t * 4); ctx.save(); ctx.globalAlpha *= pullK; arrow(ctx, x0, y0, x1, y1, '#fff', 14, 34, pul); arrow(ctx, XT - 400, floorY(XT - 400) + thick(XT - 400) / 2, XT - 150, floorY(XT - 150) + thick(XT - 150) / 2, '#fff', 10, 26); ctx.restore(); }
  ctx.restore(); }
function cloth(ctx, x, y, t, k) { // tablecloth being pulled by its hanging end
  const tw_ = 300, p = (t * 0.15) % 1; ctx.fillStyle = '#7B5B3B'; ctx.fillRect(x, y + 60, tw_, 16); ctx.fillRect(x + 20, y + 76, 14, 130); ctx.fillRect(x + tw_ - 34, y + 76, 14, 130);
  const hang = 40 + 110 * p, off = 110 * p; ctx.fillStyle = '#C8452B'; ctx.fillRect(x - 10 + off, y + 50, tw_ + 10 - off, 12); ctx.fillRect(x + tw_ - 2, y + 50, 12, hang);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 10; i++) { const xx = x + off + i * 30; if (xx < x + tw_ - 4 && xx > x - 10 + off) ctx.fillRect(xx, y + 50, 12, 12); }
  arrow(ctx, x + tw_ + 4, y + 70 + hang, x + tw_ + 4, y + 130 + hang, RED, 6, 18); arrow(ctx, x + 60, y + 30, x + 160, y + 30, DARK, 4, 14); }
function sSlab(ctx, t) {
  scene(ctx, t, 'slab', () => { const a = SC.slab[0];
    slabSection(ctx, t, { pullK: pe(t, u(19), 1), flowK: 1 }); if (PL.on) return;
    headline(ctx, 'Tarikan lempeng', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'slab pull', 620, 150, fF(36), '#1F4E8C'));
    show(ctx, t, u(16), 1e9, () => { tag(ctx, 'punggung · kerak baru · PANAS', XR - 140, 290, HOT, { size: 20 }); });
    show(ctx, t, u(17), 1e9, () => { arrow(ctx, XR + 120, 610, XT - 120, 610, DARK, 5, 18, pe(t, u(17), 1.5)); text(ctx, 'makin tua → makin DINGIN · TEBAL · RAPAT', XR + 140, 660, fS(28, 700), DARK); });
    show(ctx, t, u(18), 1e9, () => { tag(ctx, 'ρ kerak tua > ρ astenosfer → TENGGELAM', XT - 120, 860, '#1F4E8C', { size: 22 }); tag(ctx, 'zona subduksi (subduction zone)', XT - 30, 290, '#1F4E8C', { size: 18 }); });
    show(ctx, t, u(19), 1e9, () => { const x0 = 1330, y0 = 600; panel(ctx, x0, y0, 420, 240, {}); text(ctx, 'seperti taplak meja', x0 + 20, y0 + 40, fM(18, 700), RED); cloth(ctx, x0 + 40, y0 + 20, t, 1); });
    show(ctx, t, u(20), 1e9, () => popAt(ctx, t, u(20), 700, 900, () => pill(ctx, 'GAYA PENGGERAK TERBESAR', 0, 0, RED, 32)));
  }, { bg: true });
}
// ---------------------------------------------------------------- ridge push
function sRidge(ctx, t) {
  scene(ctx, t, 'ridge', () => { const a = SC.ridge[0];
    const B = XB, cx = 960, half = 760; const fy = (x) => 400 + 210 * Math.sqrt(clamp(Math.abs(x - cx) / half)); const th = (x) => 14 + 110 * Math.sqrt(clamp(Math.abs(x - cx) / half));
    ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 22); ctx.clip(); ctx.fillStyle = '#DCEBF5'; ctx.fillRect(B.x, B.y, B.w, 100); ctx.fillStyle = '#6FA3CC'; ctx.fillRect(B.x, B.y + 100, B.w, B.h); const ga = ctx.createLinearGradient(0, 500, 0, B.y + B.h); ga.addColorStop(0, '#E9A060'); ga.addColorStop(1, '#C9542F'); ctx.fillStyle = ga; ctx.fillRect(B.x, 520, B.w, B.h);
    for (let x = B.x; x <= B.x + B.w; x += 6) { const k = Math.abs(x - cx) / half; ctx.fillStyle = mixC(HOT, COLD, k); ctx.fillRect(x, fy(x), 7, th(x)); }
    for (let m = 0; m < 24; m++) { const s = (t * 40 + m * 64) % 760; for (const sg of [-1, 1]) { const x = cx + sg * s; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, fy(x)); ctx.lineTo(x, fy(x) + th(x)); ctx.stroke(); } }
    ctx.restore(); if (PL.on) return;
    headline(ctx, 'Dorongan punggung', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'ridge push', 760, 150, fF(36), RED));
    show(ctx, t, u(22), 1e9, () => { const k = pe(t, u(22), 1); ctx.strokeStyle = DARK; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(cx - 700, fy(cx - 700)); ctx.lineTo(cx + 700, fy(cx + 700)); ctx.stroke(); ctx.setLineDash([]); arrow(ctx, cx, fy(cx + 700) - 10, cx, fy(cx) + 4, DARK, 4, 14, k); tag(ctx, 'punggung LEBIH TINGGI · batuan panas mengembang', cx - 300, 330, HOT, { size: 20 }); });
    show(ctx, t, u(23), 1e9, () => { for (const sg of [-1, 1]) for (const d of [180, 420]) { const x = cx + sg * d, y = fy(x) - 10; const sl = Math.atan2(fy(x + sg * 30) - fy(x), sg * 30); arrow(ctx, x, y - 50, x, y + 10, '#555', 4, 14); arrow(ctx, x, y - 20, x + Math.cos(sl) * 110, y - 20 + Math.sin(sl) * 110, RED, 7, 22, 0.6 + 0.4 * ((t * 0.8) % 1)); }
      tag(ctx, 'g (gravitasi)', cx + 200, fy(cx + 180) - 90, '#555', { size: 18 }); text(ctx, 'kemiringan dilebih-lebihkan', B.x + 20, B.y + B.h - 20, fM(16, 700), '#fff'); });
    show(ctx, t, tw('lereng', u(23)), 1e9, () => { const x0 = 160, y0 = 680, w = 520, h = 250; panel(ctx, x0, y0, w, h, {}); text(ctx, 'meluncur di lereng sangat landai', x0 + 20, y0 + 40, fM(18, 700), RED); ctx.strokeStyle = DARK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 + 30, y0 + 120); ctx.lineTo(x0 + w - 30, y0 + 210); ctx.stroke();
      const p = (t * 0.2) % 1, bx = lerp(x0 + 70, x0 + w - 120, p), by = lerp(y0 + 120, y0 + 210, (bx - x0 - 30) / (w - 60)); ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(90, w - 60)); ctx.fillStyle = COLD; ctx.fillRect(-40, -44, 80, 42); ctx.restore(); });
    show(ctx, t, u(24), 1e9, () => { const x0 = 1260, y0 = 680; panel(ctx, x0, y0, 500, 250, { acc: GRN }); text(ctx, 'magma mendorong dari bawah', x0 + 24, y0 + 70, fS(26, 700), D.muted); const k = pe(t, u(24), 0.5); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0 + 20, y0 + 62); ctx.lineTo(x0 + 20 + 400 * k, y0 + 62); ctx.stroke(); text(ctx, '✗', x0 + 440, y0 + 76, fS(40, 700), RED);
      show(ctx, t, tw('gravitasi.', u(24)) - 0.3, 1e9, () => { text(ctx, 'GRAVITASI', x0 + 24, y0 + 170, fS(54, 700), GRN); text(ctx, '✓', x0 + 400, y0 + 172, fS(56, 700), GRN); }); });
  });
}
// ---------------------------------------------------------------- Fuji 3-D (Japan, Pacific plate subducting)
const FJ = [138.727, 35.362];
function sFuji(ctx, t) {
  scene(ctx, t, 'fuji', () => { const a = SC.fuji[0], b = SC.fuji[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(S, FJ[0], FJ[1] - 0.01, -0.5, lerp(20, 15, k), lerp(-25, 10, k), lerp(26, 22, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GUNUNG FUJI · JEPANG', 'Di atas lempeng yang menunjam');
    show(ctx, t, a + 1, 1e9, () => { const P = scr(FJ[0], FJ[1], 0.5); tag(ctx, 'Fuji 3.776 m', P[0] + 30, P[1] - 40, RED, { size: 20 }); });
    show(ctx, t, a + 1.5, 1e9, () => { const x0 = W - 660, y0 = 780; panel(ctx, x0, y0, 600, 200, { acc: '#1F4E8C' }); text(ctx, 'TEPI LEMPENG MENUNJAM', x0 + 28, y0 + 46, fM(18, 700), '#1F4E8C'); text(ctx, 'banyak subduksi', x0 + 28, y0 + 104, fS(34, 700), D.fg); text(ctx, '→ lempeng bergerak paling cepat', x0 + 28, y0 + 158, fS(28, 700), RED); });
  }, { bg: false });
}
// ---------------------------------------------------------------- plate speeds on the globe
const mkLaju = (NM) => function (ctx, t) {
  scene(ctx, t, NM, () => { const a = SC[NM][0];
    const k = ease(clamp((t - u(28) + 0.3) / 2.5)); const g = G.globeProj(lerp(-165, 75, k), lerp(5, 30, k), 380, 600, 600); if (W110) G.drawGlobe(ctx, W110, g);
    plates(ctx, g, t, { glowT: 1 - k }); vArrows(ctx, g, t, PAC, -18, 8, SUN, 1 - k, 7); vArrows(ctx, g, t, EUR, 4, 0.6, SUN, k, 6);
    if (PL.on) return;
    headline(ctx, 'Laju lempeng berbeda-beda', 1060, 150, 50, D.fg, t, a + 0.1);
    show(ctx, t, a + 0.6, 1e9, () => { if (k < 0.5) { tag(ctx, 'Lempeng Pasifik', 420, 560, '#9A6A10', { size: 22 }); tag(ctx, 'dikelilingi zona subduksi', 360, 980, '#1F4E8C', { size: 20 }); } else tag(ctx, 'Lempeng Eurasia', 480, 470, '#9A6A10', { size: 22 }); });
    const x0 = 1060, y0 = 260, w = 720; panel(ctx, x0, y0, w, 520, {}); text(ctx, 'KECEPATAN (cm / tahun)', x0 + 28, y0 + 50, fM(18, 700), ACC);
    const BR = [['Pasifik', 10, '#9A6A10', u(27), 'banyak tepi menunjam'], ['Eurasia', 2, '#7D8A55', u(28), 'hampir tanpa tepi menunjam']];
    BR.forEach(([s, v, c, tt, sub], i) => show(ctx, t, tt, 1e9, () => { const y = y0 + 110 + i * 190, p = ease(pe(t, tt, 1.2)); text(ctx, s, x0 + 28, y + 30, fS(32, 700), D.fg); ctx.fillStyle = c; rrect(ctx, x0 + 28, y + 50, 52 * v * p, 56, 8); ctx.fill(); text(ctx, `± ${Math.round(v * p)}`, x0 + 40 + 52 * v * p, y + 92, fS(34, 700), c); text(ctx, sub, x0 + 28, y + 140, fM(18, 700), D.muted); }));
    show(ctx, t, u(29), 1e9, () => { const y = y0 + 540; panel(ctx, x0, y, w, 140, { acc: RED }); text(ctx, 'BUKTI', x0 + 28, y + 46, fM(18, 700), RED); text(ctx, 'tarikan lempeng = gaya dominan', x0 + 28, y + 104, fS(34, 700), D.fg); });
    show(ctx, t, u(25), u(27), () => { const y = y0 + 540; panel(ctx, x0, y, w, 140, {}); text(ctx, 'konveksi · slab pull · ridge push', x0 + 28, y + 86, fS(30, 700), D.fg); });
  });
};
const sLaju = mkLaju('laju'), sLaju1 = mkLaju('laju1');
// ---------------------------------------------------------------- Wegener's forces (too weak)
function sWegener(ctx, t) {
  scene(ctx, t, 'wegener', () => { const a = SC.wegener[0];
    const cx = 560, cy = 600, R = 270; const g = G.globeProj((t - a) * 60, 15, R, cx, cy); if (W110) G.drawGlobe(ctx, W110, g);
    show(ctx, t, tw('sentrifugal', u(31)), 1e9, () => { for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2; const ex = Math.cos(an), x = cx + ex * (R + 10), y = cy + Math.sin(an) * 30; if (Math.abs(ex) < 0.3) continue; arrow(ctx, x, y, x + ex * 70, y, RED, 5, 16, 0.5 + 0.5 * Math.abs(Math.sin(t * 3))); } text(ctx, '↻', cx, cy - R - 30, fS(60, 700), ACC, 'center'); });
    show(ctx, t, tw('pasang', u(31)), 1e9, () => { const ma = t * 0.5; const mx = cx + Math.cos(ma) * 440, my = cy + Math.sin(ma) * 140; const hid = Math.sin(ma) < 0 && Math.abs(mx - cx) < R + 30; if (!hid) dot(ctx, mx, my, 34, '#BFC4CC'); ctx.strokeStyle = 'rgba(46,94,154,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy, R + 40, R + 6, Math.atan2(my - cy, mx - cx), 0, 7); ctx.stroke(); if (!hid) tag(ctx, 'Bulan', mx + 40, my, '#555', { size: 18 }); });
    if (PL.on) return;
    headline(ctx, 'Gagasan Wegener', 140, 150, 58, D.fg, t, a + 0.1);
    const x0 = 1060, y0 = 260, w = 720;
    show(ctx, t, u(31), 1e9, () => { panel(ctx, x0, y0, w, 190, { acc: ACC }); text(ctx, 'DUGAAN WEGENER', x0 + 28, y0 + 46, fM(18, 700), ACC); text(ctx, 'gaya sentrifugal rotasi Bumi', x0 + 28, y0 + 100, fS(30, 700), D.fg); text(ctx, '+ gaya pasang surut', x0 + 28, y0 + 150, fS(30, 700), D.fg); });
    show(ctx, t, u(32), 1e9, () => { const y = y0 + 220; panel(ctx, x0, y, w, 260, {}); text(ctx, 'NYATA, TAPI …', x0 + 28, y + 46, fM(18, 700), RED); const p = ease(pe(t, u(32) + 1, 1.5));
      text(ctx, 'gaya Wegener', x0 + 28, y + 100, fM(18, 700), D.muted); ctx.fillStyle = RED; rrect(ctx, x0 + 28, y + 112, 22, 34, 6); ctx.fill();
      text(ctx, 'yang dibutuhkan: lempeng setebal puluhan km', x0 + 28, y + 186, fM(18, 700), D.muted); ctx.fillStyle = COLD; rrect(ctx, x0 + 28, y + 198, 660 * p, 34, 6); ctx.fill(); show(ctx, t, tw('lemah', u(32)), 1e9, () => tag(ctx, 'TERLALU LEMAH', x0 + 80, y + 128, RED, { size: 20 })); });
    show(ctx, t, u(33), 1e9, () => { const y = y0 + 510; panel(ctx, x0, y, w, 200, { acc: GRN }); const L = [['1912', 'teori ditolak', D.muted], ['1960-an', 'pemekaran dasar samudra + subduksi', GRN]]; L.forEach(([yr, s, c], i) => show(ctx, t, i ? tw('pemekaran', u(33)) : u(33), 1e9, () => { text(ctx, yr, x0 + 28, y + 70 + i * 80, fS(34, 700), c); text(ctx, s, x0 + 190, y + 70 + i * 80, fS(24, 700), D.fg); })); });
  });
}
// ---------------------------------------------------------------- thumbnail plates
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const lon = [-160, -150, 150][k]; const t = 3 + k; const g = G.globeProj(lon, 8, 470, k === 2 ? 1300 : 640, 560); if (W110) G.drawGlobe(ctx, W110, g); plates(ctx, g, t, { glowT: 1 }); vArrows(ctx, g, t, PAC, -18, 8, SUN, 1, 8); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-05', title: 'Gaya Penggerak Lempeng', sub: 'konveksi mantel · tarikan lempeng (slab pull) · dorongan punggung (ridge push) · laju lempeng', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 2 · Lempeng bergerak', next: 'B05-06 · Batas Lempeng Divergen dan Konvergen',
  gl: (t) => ['fuji'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['konveksi', 7], ['modern', 13], ['slab', 15], ['ridge', 21], ['laju1', 25], ['fuji', 26], ['laju', 27], ['wegener', 30], ['soal', 34], ['jebakan', 42], ['ringkas', 50], ['outro', 56]],
  TERMS: [['Arus konveksi mantel', 'mantle convection', '', 8], ['Tarikan lempeng', 'slab pull', '', 15], ['Zona subduksi', 'subduction zone', '', 18], ['Dorongan punggung', 'ridge push', '', 21], ['Gaya sentrifugal', 'centrifugal force', '', 31]],
  soal: {
    q: 'Lempeng Pasifik bergerak jauh lebih cepat daripada Lempeng Eurasia. Penjelasan yang paling tepat adalah …',
    opts: ['Lempeng Pasifik lebih dekat ke khatulistiwa sehingga gaya sentrifugalnya besar', 'Lempeng Pasifik banyak ditarik oleh lempeng samudra yang menunjam di tepinya', 'Lempeng Eurasia tersusun atas kerak samudra yang berat', 'Pasang surut di Samudra Pasifik lebih kuat', 'Lempeng Pasifik tidak memiliki punggung tengah samudra'], ans: 1, optFs: 26,
    ansT: () => u(39),
    steps: () => [[u(39), 'tarikan lempeng (slab pull) di tepinya', 1, 30], [u(40), 'subduksi: Jepang · Mariana · Tonga', 0, 30], [u(41), 'sentrifugal & pasang surut: terlalu lemah', 0, 30], [tw('Eurasia', u(41)), 'Eurasia: sebagian besar kerak benua', 0, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(44), 'Konveksi mantel = gaya terbesar', 'Konveksi = sumber panas; gaya terbesar = tarikan lempeng', u(45)], [u(47), 'Ridge push = magma mendorong dari bawah', 'Ridge push = gravitasi, lempeng meluncur dari punggung', u(48)]] },
  ringkas: { items: () => [[u(52), 'Konveksi mantel membawa panas dari dalam'], [u(53), 'Tarikan lempeng (slab pull): gaya terbesar'], [u(54), 'Dorongan punggung (ridge push): gravitasi'], [u(55), 'Banyak tepi menunjam → paling cepat (Pasifik)']] },
  scenes: { hero: sHero, hook: sHook, konveksi: sKonveksi, modern: sModern, slab: sSlab, ridge: sRidge, laju1: sLaju1, fuji: sFuji, laju: sLaju, wegener: sWegener },
  async init() { W110 = await fetch('assets/world110.json').then((r) => r.json()); DR.setCT(await fetch('assets/continents.json').then((r) => r.json())); await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('fuji'); S = EA.earthSet(Sd, { exag: 1.4, sunEl: 36, sunAz: 140, fogNear: 30, fogFar: 90, exposure: 1.1 }); },
});
