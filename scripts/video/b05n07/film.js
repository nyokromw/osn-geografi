// B05-07 · Batas Transform, Titik Panas, dan Siklus Wilson · OSNGEO.id — Bab 5 (kit4): globe Hawaii, sesar geser (jalan terpotong), San Andreas 3-D, punggung bertangga, titik panas (konveyor gunung api), Hawaii 3-D, rantai Hawaii–Kaisar di globe, siklus Wilson 6 tahap, superbenua.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as T from './lib/tect.js';
import * as DR from './lib/drift.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 307.0;
const ACC = '#B4472A', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418', BRN = '#7A4A20', OCE = '#1F4E8C';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let S1 = null, S2 = null, W110 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const HW = [-155.5, 19.6];
const glowDot = (ctx, x, y, t, col = '#F08A24', r = 10) => { const p = (t * 0.9) % 1; ctx.strokeStyle = col; ctx.globalAlpha = 1 - p; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + p * 26, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; dot(ctx, x, y, r, col); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); };
// ---------------------------------------------------------------- Hawaiian–Emperor chain
const CH = [['Hawaii', -155.5, 19.6, 0], ['Maui', -156.3, 20.8, 1], ['Oahu', -158, 21.5, 3], ['Necker', -164.7, 23.6, 10], ['Midway', -177.4, 28.2, 28], ['belokan', 171.6, 32.4, 47], ['Suiko', 170.3, 44.5, 61], ['Detroit', 167.5, 51.0, 76], ['Meiji', 164.5, 53.2, 82]];
function chain(ctx, g, t, p, { labels = 1, bend = 0 } = {}) { const P = CH.map(([, lo, la]) => g(lo, la)); const n = Math.max(1, Math.ceil(P.length * p));
  ctx.strokeStyle = 'rgba(255,240,210,0.65)'; ctx.lineWidth = 10; ctx.beginPath(); P.slice(0, n).forEach((q, i) => { if (q) i ? ctx.lineTo(...q) : ctx.moveTo(...q); }); ctx.stroke(); ctx.strokeStyle = BRN; ctx.lineWidth = 3; ctx.stroke();
  CH.slice(0, n).forEach(([s, , , age], i) => { const q = P[i]; if (!q) return; const c = T.mixC('#E2452B', '#3A4A60', Math.min(1, age / 60)); if (i === 0) glowDot(ctx, q[0], q[1], t, '#E2452B', 9); else dot(ctx, q[0], q[1], 7, c); if (labels && (i < 1 || i === 3 || i === 5 || i === 6 || i === 9)) tag(ctx, `${s} · ${age ? `± ${age} jt th` : 'aktif'}`, q[0] + 14, q[1] + (i === 6 ? 24 : -8), i === 6 ? RED : DARK, { size: 16 }); });
  if (bend > 0 && P[6]) { ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.globalAlpha = bend; ctx.beginPath(); ctx.arc(P[6][0], P[6][1], 22 + 4 * Math.sin(t * 5), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } }
// ---------------------------------------------------------------- hook
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    const k = ease(clamp((t - a) / 8)); const g = G.globeProj(lerp(-175, -168, k), lerp(0, 28, k), 400, 620, 590); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { kT: 1, kR: 1, kC: 1 });
    show(ctx, t, a + 2, 1e9, () => { const q = g(...HW); if (q) { glowDot(ctx, q[0], q[1], t, '#E2452B', 10); tag(ctx, 'Hawaii', q[0] + 20, q[1] + 30, RED, { size: 22 }); } });
    show(ctx, t, u(3), 1e9, () => chain(ctx, g, t, pe(t, u(3), 2.5), { labels: 0 }));
    if (PL.on) return;
    cap(ctx, t, a + 0.2, 'KEPULAUAN HAWAII', 'Gunung api di tengah Samudra Pasifik');
    show(ctx, t, u(1), 1e9, () => { const x0 = 1180, y0 = 260; panel(ctx, x0, y0, 600, 180, { acc: OCE }); text(ctx, 'HAMPIR SEMUA GUNUNG API', x0 + 28, y0 + 50, fM(18, 700), OCE); text(ctx, 'ada di batas lempeng', x0 + 28, y0 + 120, fS(36, 700), D.fg); });
    show(ctx, t, u(2), 1e9, () => { const x0 = 1180, y0 = 470; panel(ctx, x0, y0, 600, 160, { acc: RED }); text(ctx, 'Hawaii berbeda?', x0 + 28, y0 + 100, fS(44, 700), RED); });
    show(ctx, t, u(3), 1e9, () => { const x0 = 1180, y0 = 660; panel(ctx, x0, y0, 600, 160, { acc: BRN }); text(ctx, 'makin TUA', x0 + 28, y0 + 70, fS(36, 700), BRN); text(ctx, 'ke arah barat laut ↖', x0 + 28, y0 + 124, fS(30, 700), D.fg); });
    show(ctx, t, u(4), 1e9, () => popAt(ctx, t, u(4), 1480, 900, () => pill(ctx, 'TRANSFORM · TITIK PANAS · SIKLUS WILSON', 0, 0, ACC, 26)));
  });
}
// ---------------------------------------------------------------- transform: top view, a road offset by the fault
function sTransform(ctx, t) {
  scene(ctx, t, 'transform', () => { const a = SC.transform[0];
    const B = { x: 140, y: 240, w: 1000, h: 640 }, fy = B.y + B.h / 2, off = clamp((t - a - 1) / 20) * 260, v = off / 2;
    ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); ctx.fillStyle = '#C9B98A'; ctx.fillRect(B.x, B.y, B.w, B.h / 2); ctx.fillStyle = '#B9A577'; ctx.fillRect(B.x, fy, B.w, B.h / 2);
    for (let i = -2; i < 14; i++) { ctx.fillStyle = i % 2 ? 'rgba(90,120,60,0.25)' : 'rgba(90,120,60,0.12)'; const x1 = B.x + i * 90 + v; ctx.fillRect(x1, B.y, 90, B.h / 2); const x2 = B.x + i * 90 - v; ctx.fillRect(x2, fy, 90, B.h / 2); }
    ctx.strokeStyle = '#555'; ctx.lineWidth = 16; const rx = B.x + B.w / 2; ctx.beginPath(); ctx.moveTo(rx + v, B.y); ctx.lineTo(rx + v, fy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(rx - v, fy); ctx.lineTo(rx - v, B.y + B.h); ctx.stroke(); ctx.strokeStyle = '#F2E2A0'; ctx.lineWidth = 2; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(rx + v, B.y); ctx.lineTo(rx + v, fy); ctx.moveTo(rx - v, fy); ctx.lineTo(rx - v, B.y + B.h); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(B.x, fy); ctx.lineTo(B.x + B.w, fy); ctx.stroke();
    if (t > u(9)) for (let i = 0; i < 4; i++) { const ph = ((t - u(9)) * 0.7 + i * 0.27) % 1, x = B.x + B.w * ((Math.sin(i * 7.3 + Math.floor((t - u(9)) * 0.7 + i * 0.27) * 3.1) * 0.5 + 0.5)); ctx.strokeStyle = `rgba(200,69,43,${1 - ph})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, fy, 10 + ph * 60, 0, 7); ctx.stroke(); dot(ctx, x, fy, 7, RED); }
    ctx.restore(); arrow(ctx, B.x + 80, B.y + 70, B.x + 300, B.y + 70, DARK, 7, 22); arrow(ctx, B.x + B.w - 80, B.y + B.h - 70, B.x + B.w - 300, B.y + B.h - 70, DARK, 7, 22);
    if (PL.on) return;
    headline(ctx, 'Batas transform', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'transform boundary', 590, 150, fF(34), ACC));
    tag(ctx, 'sesar (fault)', B.x + 20, fy - 20, RED, { size: 18 }); show(ctx, t, a + 3, 1e9, () => tag(ctx, 'jalan tergeser', rx + v + 20, B.y + 160, DARK, { size: 18 }));
    const R = [['bergeser MENDATAR', '', DARK, u(7)], ['kerak tidak dibuat', 'dan tidak dimusnahkan', BRN, u(8)], ['tanpa gunung api', 'gempa DANGKAL', RED, u(9)]];
    R.forEach(([s, s2, c, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 1180, y0 = 250 + i * 210; panel(ctx, x0, y0, 600, 180, { acc: c }); text(ctx, s, x0 + 28, y0 + 80, fS(34, 700), D.fg); if (s2) text(ctx, s2, x0 + 28, y0 + 132, fS(28, 700), c); }));
  });
}
// ---------------------------------------------------------------- San Andreas 3-D (Carrizo Plain)
const SA = [-119.72, 35.2];
function sSanand(ctx, t) {
  scene(ctx, t, 'sanand', () => { const a = SC.sanand[0], b = SC.sanand[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(S2, SA[0], SA[1], -0.3, lerp(26, 20, k), lerp(-35, -5, k), lerp(40, 34, k)); G3.renderSet(ctx, S2, t, 1); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'SESAR SAN ANDREAS · CARRIZO PLAIN', 'Lempeng Pasifik ↔ Amerika Utara');
    show(ctx, t, a + 1, 1e9, () => { const A = scr(S2, -119.86, 35.3, 0.3), Bq = scr(S2, -119.58, 35.1, 0.3); ctx.save(); ctx.setLineDash([12, 8]); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...Bq); ctx.stroke(); ctx.restore();
      const P = scr(S2, -119.78, 35.16, 0.3), N = scr(S2, -119.64, 35.25, 0.3); const p = 0.5 + 0.5 * ((t * 0.5) % 1); const dx = (A[0] - Bq[0]), dy = (A[1] - Bq[1]), L = Math.hypot(dx, dy); const ux = dx / L * 120, uy = dy / L * 120; arrow(ctx, P[0], P[1], P[0] + ux * p, P[1] + uy * p, '#fff', 7, 22); arrow(ctx, N[0], N[1], N[0] - ux * p, N[1] - uy * p, '#fff', 7, 22);
      tag(ctx, 'Lempeng Pasifik', P[0] - 120, P[1] + 50, OCE, { size: 20 }); tag(ctx, 'Lempeng Amerika Utara', N[0] - 60, N[1] - 40, BRN, { size: 20 }); });
    show(ctx, t, tw('Alpine', u(10)), 1e9, () => { const x0 = W - 640, y0 = 860; panel(ctx, x0, y0, 580, 120, {}); text(ctx, '+ Sesar Alpine, Selandia Baru', x0 + 28, y0 + 74, fS(30, 700), D.fg); });
  }, { bg: false });
}
// ---------------------------------------------------------------- ridge offset by transforms (staircase, top view)
function sRidgeTF(ctx, t) {
  scene(ctx, t, 'ridgetf', () => { const a = SC.ridgetf[0];
    const B = { x: 140, y: 240, w: 1640, h: 680 }; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); ctx.fillStyle = '#3F6E98'; ctx.fillRect(B.x, B.y, B.w, B.h);
    const SEG = [[B.x + 640, B.y, B.y + 230], [B.x + 860, B.y + 230, B.y + 470], [B.x + 760, B.y + 470, B.y + B.h]];
    SEG.forEach(([x, y0, y1]) => { for (let m = 0; m < 16; m++) { const s = (t * 26 + m * 50) % 800; for (const sg of [-1, 1]) { ctx.fillStyle = `rgba(255,255,255,${0.12 * (1 - s / 800)})`; ctx.fillRect(x + sg * s - 2, y0, 4, y1 - y0); } } });
    ctx.restore();
    SEG.forEach(([x, y0, y1], i) => { ctx.strokeStyle = 'rgba(255,230,190,0.6)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.stroke(); arrow(ctx, x - 30, (y0 + y1) / 2, x - 150, (y0 + y1) / 2, '#fff', 5, 16); arrow(ctx, x + 30, (y0 + y1) / 2, x + 150, (y0 + y1) / 2, '#fff', 5, 16); });
    const TF = [[SEG[0][0], SEG[1][0], B.y + 230], [SEG[2][0], SEG[1][0], B.y + 470]]; const k = pe(t, a + 1, 1);
    TF.forEach(([x0, x1, y]) => { ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(B.x, y); ctx.lineTo(B.x + B.w, y); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = SUN; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      const xm = (x0 + x1) / 2; for (let i = 0; i < 2; i++) { const ph = (t * 0.8 + i * 0.5) % 1; ctx.strokeStyle = `rgba(233,165,32,${1 - ph})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(xm, y, 8 + ph * 34, 0, 7); ctx.stroke(); } });
    if (PL.on) return;
    headline(ctx, 'Punggung bertangga', 140, 150, 58, D.fg, t, a + 0.1);
    show(ctx, t, a + 1, 1e9, () => { tag(ctx, 'punggung (ridge)', SEG[0][0] + 20, B.y + 40, RED, { size: 20 }); tag(ctx, 'sesar transform', (SEG[0][0] + SEG[1][0]) / 2 - 80, B.y + 196, SUN, { size: 20 }); tag(ctx, 'zona rekahan (fracture zone) · tidak aktif', B.x + 30, B.y + 196, '#555', { size: 16 }); tag(ctx, 'tampak atas', B.x + B.w - 170, B.y + B.h - 30, DARK, { size: 16 }); });
  });
}
// ---------------------------------------------------------------- hotspot conveyor (cross-section)
function hotspot(ctx, B, t, { k = 1, plate = 1 } = {}) { const sy = B.y + B.h * 0.32, pt = sy + 46, th = 80, xh = B.x + B.w * 0.72, v = 34 * plate, P = 7.5;
  ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); ctx.fillStyle = T.TC.sky; ctx.fillRect(B.x, B.y, B.w, sy - B.y); ctx.fillStyle = T.TC.sea; ctx.fillRect(B.x, sy, B.w, B.h); const g = ctx.createLinearGradient(0, pt + th, 0, B.y + B.h); g.addColorStop(0, T.TC.mant); g.addColorStop(1, T.TC.mantD); ctx.fillStyle = g; ctx.fillRect(B.x, pt + th, B.w, B.h);
  // plume
  ctx.save(); ctx.globalAlpha *= k; const pg = ctx.createLinearGradient(0, B.y + B.h, 0, pt + th); pg.addColorStop(0, 'rgba(255,90,40,0.9)'); pg.addColorStop(1, 'rgba(255,170,60,0.9)'); ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(xh - 34, B.y + B.h); ctx.bezierCurveTo(xh - 30, pt + th + 120, xh - 130, pt + th + 60, xh - 120, pt + th + 4); ctx.lineTo(xh + 120, pt + th + 4); ctx.bezierCurveTo(xh + 130, pt + th + 60, xh + 30, pt + th + 120, xh + 34, B.y + B.h); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 10; i++) { const q = (t * 0.35 + i / 10) % 1; dot(ctx, xh + Math.sin(i * 3 + t) * 14, B.y + B.h - q * (B.y + B.h - pt - th), 9 * (1 - q) + 4, `rgba(255,230,150,${0.9 * (1 - q)})`); } ctx.restore();
  // plate with moving stripes
  ctx.fillStyle = T.TC.oc; ctx.fillRect(B.x, pt, B.w, th); for (let m = 0; m < 30; m++) { const x = B.x + B.w - ((t * v + m * 70) % (B.w + 70)); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, pt); ctx.lineTo(x, pt + th); ctx.stroke(); }
  // volcanoes born at the hotspot, carried away, dying, eroding, sinking
  const n0 = Math.floor(t / P); const out = [];
  for (let n = n0; n > n0 - 14; n--) { const age = t - n * P; if (age < 0) continue; const x = xh - v * age; if (x < B.x - 120) break; const grow = clamp(age / 2.5), die = clamp((age - 4) / 22); const hh = (150 + (n % 3) * 20) * grow * (1 - 0.75 * die); const sink = die * 60; const yb = pt + sink * 0.3; const w = 150 + 60 * grow;
    ctx.fillStyle = T.mixC('#6B4A30', '#4A5560', die); ctx.beginPath(); ctx.moveTo(x - w / 2, pt + 2); ctx.quadraticCurveTo(x - w * 0.2, yb - hh, x, yb - hh - sink * 0.2 + sink * 0.2); ctx.quadraticCurveTo(x + w * 0.2, yb - hh, x + w / 2, pt + 2); ctx.closePath(); ctx.fill();
    if (age < 4.5 && k > 0) { for (let i = 0; i < 5; i++) { const q = (t * 0.7 + i / 5) % 1; ctx.fillStyle = `rgba(90,85,80,${0.45 * (1 - q)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i + t) * 10 * q, yb - hh - 16 - q * 90, 8 + 20 * q, 0, 7); ctx.fill(); } ctx.strokeStyle = 'rgba(226,69,43,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(xh, pt + th); ctx.lineTo(x, yb - hh + 4); ctx.stroke(); }
    out.push([x, yb - hh, age]); }
  ctx.restore(); return { sy, pt, th, xh, out }; }
function sHotspot(ctx, t) {
  scene(ctx, t, 'hotspot', () => { const a = SC.hotspot[0];
    const B = { x: 140, y: 230, w: 1640, h: 720 }; const R = hotspot(ctx, B, t, { k: pe(t, u(13), 1.5), plate: t > u(14) ? 1 : 0.15 });
    if (PL.on) return;
    headline(ctx, 'Titik panas', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'hotspot', 480, 150, fF(36), ACC));
    show(ctx, t, u(13), 1e9, () => { tag(ctx, 'mantle plume · dari mantel dalam', R.xh + 60, B.y + B.h - 120, ACC, { size: 20 }); });
    show(ctx, t, u(14), 1e9, () => { pill(ctx, 'TITIK PANAS TETAP', R.xh, R.pt + R.th + 40, RED, 20); arrow(ctx, B.x + B.w - 160, R.pt + R.th / 2, B.x + B.w - 420, R.pt + R.th / 2, '#fff', 8, 26); tag(ctx, 'lempeng bergerak', B.x + B.w - 400, R.pt - 30, OCE, { size: 18 }); });
    show(ctx, t, u(15), 1e9, () => { const o = R.out.filter(([x, , ag]) => ag > 6 && x > B.x + 80); if (o.length) tag(ctx, 'padam, terbawa lempeng', o[0][0] - 100, o[0][1] - 40, '#555', { size: 18 }); });
    show(ctx, t, u(17), 1e9, () => { arrow(ctx, R.xh - 60, B.y + 50, B.x + 120, B.y + 50, DARK, 5, 18, pe(t, u(17), 1)); text(ctx, 'makin TUA →', B.x + 130, B.y + 90, fS(26, 700), DARK); text(ctx, 'muda', R.xh - 30, B.y + 90, fS(26, 700), RED); });
  });
}
// ---------------------------------------------------------------- Hawaii 3-D
function sHawaii(ctx, t) {
  scene(ctx, t, 'hawaii', () => { const a = SC.hawaii[0], b = SC.hawaii[1], k = ease(clamp((t - a) / (b - a + 2)));
    EA.orbit(S1, -155.45, 19.45, 0, lerp(95, 75, k), lerp(150, 120, k), lerp(34, 30, k)); G3.renderSet(ctx, S1, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PULAU HAWAII · UJUNG TENGGARA', 'Termuda dan masih aktif');
    show(ctx, t, a + 1, 1e9, () => { const K = scr(S1, -155.28, 19.41, 1.2), L = scr(S1, -155.6, 19.47, 4.2); glowDot(ctx, K[0], K[1], t, '#E2452B', 8); tag(ctx, 'Kīlauea · aktif', K[0] + 18, K[1] + 26, RED, { size: 20 }); tag(ctx, 'Mauna Loa 4.169 m', L[0] - 80, L[1] - 40, BRN, { size: 20 }); });
  }, { bg: false });
}
// ---------------------------------------------------------------- Hawaiian–Emperor chain on the globe
function sChain(ctx, t) {
  scene(ctx, t, 'chain', () => { const a = SC.chain[0];
    const g = G.globeProj(-178 + Math.sin(t * 0.2) * 4, 34, 420, 640, 600); if (W110) G.drawGlobe(ctx, W110, g); chain(ctx, g, t, pe(t, a, 4), { bend: pe(t, u(20), 0.5) });
    show(ctx, t, u(21), 1e9, () => { const A = g(-170, 22), B2 = g(178, 26), C = g(166, 38), D2 = g(164, 46); const p = pe(t, u(21), 1); if (A && B2) arrow(ctx, A[0], A[1], B2[0], B2[1], SUN, 8, 24, p); if (C && D2) arrow(ctx, C[0], C[1], D2[0], D2[1], '#7D8A55', 8, 24, p); });
    if (PL.on) return;
    headline(ctx, 'Rantai Hawaii–Kaisar', 140, 150, 50, D.fg, t, a + 0.1);
    show(ctx, t, a + 1, 1e9, () => { const x0 = 1140, y0 = 260; panel(ctx, x0, y0, 640, 200, { acc: BRN }); text(ctx, 'makin ke barat laut:', x0 + 28, y0 + 60, fM(18, 700), BRN); text(ctx, 'tua · tererosi · tenggelam', x0 + 28, y0 + 118, fS(32, 700), D.fg); text(ctx, 'Emperor Seamounts', x0 + 28, y0 + 170, fF(28), ACC); });
    show(ctx, t, u(20), 1e9, () => { const x0 = 1140, y0 = 490; panel(ctx, x0, y0, 640, 160, { acc: RED }); text(ctx, 'BELOKAN', x0 + 28, y0 + 50, fM(18, 700), RED); text(ctx, '± 47 juta tahun lalu', x0 + 28, y0 + 116, fS(36, 700), D.fg); });
    show(ctx, t, u(21), 1e9, () => { const x0 = 1140, y0 = 680; panel(ctx, x0, y0, 640, 200, { acc: SUN }); text(ctx, 'ARAH GERAK LEMPENG PASIFIK', x0 + 28, y0 + 50, fM(18, 700), SUN); text(ctx, 'pernah berubah', x0 + 28, y0 + 112, fS(36, 700), D.fg); text(ctx, 'utara → barat laut', x0 + 28, y0 + 164, fM(20, 700), D.muted); });
  });
}
// ---------------------------------------------------------------- intraplate volcanoes (globe tour)
const HS = [['Hawaii', -155.5, 19.6], ['Islandia', -19, 64.8], ['Yellowstone', -110.6, 44.4]];
function sIntra(ctx, t) {
  scene(ctx, t, 'intra', () => { const a = SC.intra[0];
    const k1 = ease(clamp((t - tw('Islandia,', u(24)) + 0.6) / 2)), k2 = ease(clamp((t - tw('Yellowstone,', u(24)) + 0.6) / 2)); const k0 = ease(clamp((t - u(23) + 0.4) / 2)) * (1 - k1);
    const lon = lerp(lerp(lerp(-160, 115, k0), -20, k1), -105, k2), lat = lerp(lerp(lerp(15, -5, k0), 55, k1), 42, k2); const g = G.globeProj(lon, lat, 400, 620, 590); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { kT: 1, kR: 1, kC: 1, glowT: k0 });
    HS.forEach(([s, lo, la]) => { const q = g(lo, la); if (q) { glowDot(ctx, q[0], q[1], t, '#F08A24', 10); tag(ctx, s, q[0] + 18, q[1] - 16, '#B4642A', { size: 20 }); } });
    if (PL.on) return;
    headline(ctx, 'Gunung api tengah lempeng', 140, 150, 46, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'intraplate volcano', 140, 205, fF(32), ACC));
    show(ctx, t, a + 0.8, 1e9, () => { const x0 = 1120, y0 = 260; panel(ctx, x0, y0, 660, 170, { acc: '#F08A24' }); text(ctx, 'TITIK PANAS', x0 + 28, y0 + 50, fM(18, 700), '#B4642A'); text(ctx, 'di tengah lempeng', x0 + 28, y0 + 120, fS(36, 700), D.fg); });
    show(ctx, t, u(23), 1e9, () => { const x0 = 1120, y0 = 460; panel(ctx, x0, y0, 660, 170, { acc: OCE }); text(ctx, 'GUNUNG API INDONESIA', x0 + 28, y0 + 50, fM(18, 700), OCE); text(ctx, 'zona subduksi', x0 + 28, y0 + 120, fS(36, 700), D.fg); });
    show(ctx, t, u(24), 1e9, () => { const x0 = 1120, y0 = 660; panel(ctx, x0, y0, 660, 240, {}); text(ctx, 'Islandia', x0 + 28, y0 + 64, fS(30, 700), D.fg); text(ctx, 'punggung + titik panas', x0 + 28, y0 + 102, fM(18, 700), RED); text(ctx, 'Yellowstone', x0 + 28, y0 + 164, fS(30, 700), D.fg); text(ctx, 'di bawah kerak benua Amerika Utara', x0 + 28, y0 + 202, fM(18, 700), BRN); });
  });
}
// ---------------------------------------------------------------- Wilson cycle (6 stages)
function passive(ctx, B, t) { const R = T.ridgeSec(ctx, B, t); const sy = R.sy; ctx.fillStyle = T.TC.cont; ctx.beginPath(); ctx.moveTo(B.x, sy - 20); ctx.lineTo(B.x + 150, sy - 20); ctx.lineTo(B.x + 260, sy + 120); ctx.lineTo(B.x, sy + 160); ctx.fill(); ctx.beginPath(); ctx.moveTo(B.x + B.w, sy - 20); ctx.lineTo(B.x + B.w - 150, sy - 20); ctx.lineTo(B.x + B.w - 260, sy + 120); ctx.lineTo(B.x + B.w, sy + 160); ctx.fill(); }
const WS = [['Benua retak', 'Lembah Retak Afrika Timur'], ['Laut sempit', 'Laut Merah'], ['Samudra luas', 'Samudra Atlantik'], ['Mulai menunjam', 'tepi Samudra Pasifik'], ['Samudra menyempit', 'Laut Tengah'], ['Benua bertumbukan', 'Himalaya']];
function sWilson(ctx, t) {
  scene(ctx, t, 'wilson', () => { const a = SC.wilson[0];
    const ts = [u(27), u(28), u(29), u(30), u(31), u(32)]; let st = -1; ts.forEach((x, i) => { if (t >= x - 0.2) st = i; });
    const B = { x: 140, y: 230, w: 1640, h: 560 }; const kk = st >= 0 ? pe(t, ts[st] - 0.2, 0.5) : 0;
    ctx.save(); ctx.globalAlpha *= st < 0 ? 1 : 1;
    if (st < 0) { const k = (Math.sin(t * 0.6) + 1) / 2; T.collision(ctx, B, t, 0.2 + 0.6 * k); }
    else if (st === 0) T.rift(ctx, B, t, ease(pe(t, ts[0], 3)), 0);
    else if (st === 1) T.rift(ctx, B, t, 1, ease(pe(t, ts[1], 3)));
    else if (st === 2) passive(ctx, B, t);
    else if (st === 3) { const G0 = T.subGeom(B, 'oc'); T.subd(ctx, G0, t, {}); }
    else if (st === 4) T.collision(ctx, B, t, 0.15 + 0.3 * ease(pe(t, ts[4], 3)));
    else T.collision(ctx, B, t, 0.45 + 0.55 * ease(pe(t, ts[5], 3)));
    ctx.restore();
    if (st >= 0) { ctx.save(); ctx.globalAlpha *= kk; pill(ctx, `${st + 1} · ${WS[st][0]}`, B.x + 260, B.y + 50, ACC, 26); tag(ctx, `contoh: ${WS[st][1]}`, B.x + 30, B.y + B.h - 40, DARK, { size: 20 }); ctx.restore(); }
    // cycle ring
    const cx = 960, cy = 900, r = 0; WS.forEach(([s], i) => { const x = 160 + i * 275, y = 830; const on = i === st, done = i < st; ctx.fillStyle = on ? ACC : done ? '#E9D3C8' : '#fff'; rrect(ctx, x, y, 255, 110, 14); ctx.fill(); ctx.strokeStyle = on ? ACC : '#D8CFC0'; ctx.lineWidth = 2; ctx.stroke(); text(ctx, `${i + 1}`, x + 20, y + 70, fS(44, 700), on ? '#fff' : 'rgba(0,0,0,0.2)'); text(ctx, s, x + 70, y + 64, fS(19, 700), on ? '#fff' : D.fg); if (i < 5) arrow(ctx, x + 255, y + 55, x + 274, y + 55, '#B8AE9C', 3, 8); });
    if (PL.on) return;
    headline(ctx, 'Siklus Wilson', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'Wilson cycle', 520, 150, fF(36), ACC)); show(ctx, t, a + 1.5, ts[0], () => tag(ctx, 'lahir dan matinya samudra · ratusan juta tahun', 1100, 140, DARK, { size: 20 }));
  });
}
// ---------------------------------------------------------------- supercontinents
function sSuperb(ctx, t) {
  scene(ctx, t, 'superb', () => { const a = SC.superb[0];
    const BX = { x: 140, y: 230, w: 1100, h: 700 }; const k = 1 - ease(clamp((t - a - 0.5) / 5)) + ease(clamp((t - u(34) + 0.5) / 3)); DR.drift(ctx, BX, () => clamp(k), (c) => DR.LAUR.includes(c) ? '#E8D3A8' : '#D9E3B5', t);
    if (PL.on) return;
    headline(ctx, 'Superbenua', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'supercontinent', 520, 150, fF(34), ACC));
    const L = [['Rodinia', '± 1 miliar tahun lalu', tw('Rodinia', u(33))], ['Pangea', '± 300 juta tahun lalu', tw('Pangea', u(33))], ['superbenua baru?', '± 250 juta tahun lagi', u(34)]];
    L.forEach(([s, s2, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 1280, y0 = 250 + i * 220; panel(ctx, x0, y0, 500, 190, { acc: [BRN, ACC, GRN][i] }); text(ctx, s, x0 + 28, y0 + 84, fS(40, 700), D.fg); text(ctx, s2, x0 + 28, y0 + 140, fM(20, 700), [BRN, ACC, GRN][i]); }));
    show(ctx, t, tw('Pangea', u(33)), u(34), () => { const [x, y] = DR.mp(BX, 15, 5); pill(ctx, 'PANGEA', x, y, ACC, 32); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 5 + k * 3; if (k === 1) { ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const g = G.globeProj(-178, 34, 480, 1300, 560); if (W110) G.drawGlobe(ctx, W110, g); chain(ctx, g, t, 1, { labels: 0, bend: 1 }); return; } hotspot(ctx, { x: 0, y: 0, w: W, h: H }, t + 30 * k, {}); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-07', title: 'Batas Transform, Titik Panas, dan Siklus Wilson', sub: 'sesar transform · San Andreas · hotspot Hawaii–Kaisar · laju lempeng · siklus Wilson · superbenua', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 3 · Batas lempeng', next: 'B05-08 · Kerangka Tektonik Indonesia',
  gl: (t) => ['sanand', 'hawaii'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['transform', 6], ['sanand', 10], ['ridgetf', 11], ['hotspot', 12], ['hawaii', 18], ['chain', 19], ['intra', 22], ['wilson', 25], ['superb', 33], ['soal', 35], ['jebakan', 43], ['ringkas', 51], ['outro', 56]],
  TERMS: [['Batas transform', 'transform boundary', '', 6], ['Titik panas', 'hotspot', '', 13], ['Gunung bawah laut', 'seamount', '', 19], ['Gunung api tengah lempeng', 'intraplate volcano', '', 22], ['Siklus Wilson', 'Wilson cycle', '', 25]],
  soal: {
    q: 'Sebuah gunung bawah laut berumur 12 juta tahun berjarak 960 km dari titik panas yang masih aktif. Berapa laju gerak lempengnya?',
    opts: ['0,8 cm/tahun', '1,25 cm/tahun', '8 cm/tahun', '12,5 cm/tahun', '80 cm/tahun'], ans: 2, optFs: 32,
    ansT: () => u(41),
    steps: () => [[u(39), 'laju = jarak ÷ umur', 0, 32], [u(40), '960 km = 96.000.000 cm', 0, 32], [u(41), '96.000.000 ÷ 12.000.000 = 8 cm/th', 1, 32], [u(42), 'arah: titik panas → gunung api lebih tua', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(45), 'Titik panas bergerak, lempeng diam', 'Titik panas tetap; lempengnya yang bergerak', u(46)], [u(49), 'Batas transform menghasilkan gunung api', 'Transform: gempa dangkal, bukan gunung api', u(50)]] },
  ringkas: { items: () => [[u(52), 'Transform: bergeser mendatar (San Andreas)'], [u(53), 'Titik panas tetap → rantai pulau makin tua'], [u(54), 'Laju lempeng = jarak ÷ umur'], [u(55), 'Siklus Wilson: lahir → melebar → menyempit → tertutup']] },
  scenes: { hero: sHero, hook: sHook, transform: sTransform, sanand: sSanand, ridgetf: sRidgeTF, hotspot: sHotspot, hawaii: sHawaii, chain: sChain, intra: sIntra, wilson: sWilson, superb: sSuperb },
  async init() { W110 = await fetch('assets/world110.json').then((r) => r.json()); DR.setCT(await fetch('assets/continents.json').then((r) => r.json())); await G3.initGL({ exposure: 0.85 });
    const Hd = await EA.loadEarth('hawaii'); S1 = EA.earthSet(Hd, { exag: 1.6, sunEl: 40, sunAz: 120, fogNear: 80, fogFar: 260, exposure: 1.1 });
    const Sd = await EA.loadEarth('sanand'); S2 = EA.earthSet(Sd, { exag: 2.0, sunEl: 35, sunAz: 140, fogNear: 30, fogFar: 100, exposure: 1.1 }); },
});
