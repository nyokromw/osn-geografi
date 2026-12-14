// B05-03 · Gelombang Seismik, Zona Bayangan, dan Isostasi · OSNGEO.id — Bab 5 (kit4): Lehmann 1936 (globe), gelombang P/S/permukaan, zona bayangan S & P, inti dalam, Moho, isostasi, Skandinavia (peta + Höga Kusten 3-D), delta.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { COL, arrow, dot, pill, band, line, poly, star } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 293.8;
const ACC = '#8A4B22', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418', PCOL = '#2E5E9A', SCOL = '#C8452B';
const ease = E.inOutSine;
let S = null, W110 = null, W50 = null;
const D2R = Math.PI / 180;
function dest(lon, lat, b, d) { const p1 = lat * D2R, l1 = lon * D2R, br = b * D2R, dd = d * D2R; const p2 = Math.asin(Math.sin(p1) * Math.cos(dd) + Math.cos(p1) * Math.sin(dd) * Math.cos(br)); const l2 = l1 + Math.atan2(Math.sin(br) * Math.sin(dd) * Math.cos(p1), Math.cos(dd) - Math.sin(p1) * Math.sin(p2)); return [l2 / D2R, p2 / D2R]; }
// ---------------------------------------------------------------- hook: Lehmann (globe)
const NZ = [172.2, -41.7];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a - 3) / (b - a - 6)));
    const g = G.globeProj(lerp(172, 25, k), lerp(-35, 25, k), 380, 620, 600); if (W110) G.drawGlobe(ctx, W110, g);
    const ep = g(NZ[0], NZ[1]); if (ep) { star(ctx, ep[0], ep[1], 18, RED); }
    for (let r = 0; r < 4; r++) { const d = ((t - a) * 14 + r * 45) % 180; ctx.strokeStyle = `rgba(200,69,43,${0.7 * (1 - d / 180)})`; ctx.lineWidth = 3; ctx.beginPath(); let st = false; for (let bb = 0; bb <= 360; bb += 4) { const [lo, la] = dest(NZ[0], NZ[1], bb, d); const q = g(lo, la); if (!q) { st = false; continue; } st ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); st = true; } ctx.stroke(); }
    [[12.5, 55.7], [-3.7, 40.4], [2.3, 48.9], [13.4, 52.5]].forEach(([lo, la], i) => { const q = g(lo, la); if (!q) return; const f = 0.5 + 0.5 * Math.sin(t * 6 + i); ctx.fillStyle = DARK; ctx.fillRect(q[0] - 7, q[1] - 7, 14, 14); ctx.strokeStyle = `rgba(233,165,32,${f})`; ctx.lineWidth = 3; ctx.strokeRect(q[0] - 12, q[1] - 12, 24, 24); });
    if (PL.on) return;
    cap(ctx, t, a + 0.2, 'INGE LEHMANN · DENMARK · 1936', 'Membaca getaran Bumi');
    show(ctx, t, u(0) + 3, 1e9, () => { const q = g(NZ[0], NZ[1]); if (q) tag(ctx, 'gempa · Selandia Baru', q[0] + 24, q[1] + 10, RED, { size: 20 }); });
    show(ctx, t, u(1), 1e9, () => { const x0 = 1100, y0 = 300, w = 680, h = 330; panel(ctx, x0, y0, w, h, {}); text(ctx, 'SEISMOGRAM · STASIUN EROPA', x0 + 28, y0 + 46, fM(18, 700), ACC);
      const gx = x0 + 30, gw = w - 60, gy = y0 + 190; ctx.fillStyle = 'rgba(46,94,154,0.08)'; ctx.fillRect(gx + gw * 0.3, y0 + 70, gw * 0.35, h - 100); text(ctx, 'seharusnya sunyi', gx + gw * 0.475, y0 + 90, fM(16, 700), BLU, 'center');
      const p = pe(t, u(1), 2.5); ctx.strokeStyle = DARK; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 600 * p; i++) { const s = i / 600, x = gx + s * gw; let A = 2 * Math.sin(i * 1.7); if (s > 0.45 && s < 0.52) A += 22 * Math.sin(i * 1.3) * Math.exp(-(((s - 0.485) / 0.015) ** 2)); if (s > 0.7) A += 70 * Math.sin(i * 0.9) * Math.exp(-(s - 0.7) * 6); i ? ctx.lineTo(x, gy + A) : ctx.moveTo(x, gy + A); } ctx.stroke();
      show(ctx, t, u(1) + 1.6, 1e9, () => { ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx + gw * 0.485, gy, 34, 0, 7); ctx.stroke(); tag(ctx, 'gelombang P lemah', gx + gw * 0.485 - 90, gy + 80, RED, { size: 18 }); }); });
    show(ctx, t, u(2), 1e9, () => { const x0 = 1100, y0 = 660; panel(ctx, x0, y0, 680, 130, { acc: SUN }); text(ctx, '→ ada INTI DALAM yang padat', x0 + 28, y0 + 82, fS(34, 700), D.fg); });
    show(ctx, t, u(3), 1e9, () => pill(ctx, 'tanpa mengebor · hanya membaca getaran', 1440, 870, DARK, 26));
  });
}
// ---------------------------------------------------------------- wave types
function sJenis(ctx, t) {
  scene(ctx, t, 'jenis', () => { const a = SC.jenis[0];
    headline(ctx, 'Tiga jenis gelombang seismik', 140, 150, 56, D.fg, t, a + 0.1);
    const ROWS = [['P', 'primer · longitudinal', PCOL, u(8)], ['S', 'sekunder · transversal', SCOL, u(11)], ['L/R', 'permukaan · Love & Rayleigh', SUN, u(14)]];
    ROWS.forEach(([nm, sub, col, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 140, y0 = 230 + i * 240, w = 1640, h = 220; panel(ctx, x0, y0, w, h, { acc: col }); text(ctx, nm, x0 + 40, y0 + 110, fS(72, 700), col); text(ctx, sub, x0 + 40, y0 + 170, fS(24, 600), D.muted);
      const ax = x0 + 380, aw = 760, ay = y0 + h / 2; ctx.save(); ctx.beginPath(); ctx.rect(ax, y0 + 10, aw, h - 20); ctx.clip();
      if (i === 0) { for (let j = 0; j < 40; j++) { const b0 = j / 40; const x = ax + b0 * aw + Math.sin((b0 * 5 - t * 1.2) * Math.PI * 2) * 12; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, ay - 50); ctx.lineTo(x, ay + 50); ctx.stroke(); } arrow(ctx, ax + aw - 160, y0 + 30, ax + aw - 20, y0 + 30, DARK, 4, 14); show(ctx, t, u(9), 1e9, () => { arrow(ctx, ax + 300, y0 + h - 26, ax + 400, y0 + h - 26, D.muted, 3, 12); arrow(ctx, ax + 400, y0 + h - 26, ax + 300, y0 + h - 26, D.muted, 3, 12); text(ctx, 'getar searah rambatan', ax + 420, y0 + h - 18, fM(16, 700), D.muted); }); }
      if (i === 1) { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); for (let j = 0; j <= 200; j++) { const b0 = j / 200; const yy = ay + Math.sin((b0 * 3 - t * 0.9) * Math.PI * 2) * 55; j ? ctx.lineTo(ax + b0 * aw, yy) : ctx.moveTo(ax, yy); } ctx.stroke(); arrow(ctx, ax + aw - 160, y0 + 30, ax + aw - 20, y0 + 30, DARK, 4, 14); show(ctx, t, u(12), 1e9, () => { arrow(ctx, ax + 40, ay - 10, ax + 40, ay - 80, D.muted, 3, 12); arrow(ctx, ax + 40, ay + 10, ax + 40, ay + 80, D.muted, 3, 12); text(ctx, 'tegak lurus', ax + 60, ay + 80, fM(16, 700), D.muted); }); }
      if (i === 2) { ctx.fillStyle = '#C9A06A'; ctx.beginPath(); ctx.moveTo(ax, y0 + h); for (let j = 0; j <= 100; j++) { const b0 = j / 100; ctx.lineTo(ax + b0 * aw, ay + 10 + Math.sin((b0 * 2.5 - t * 0.6) * Math.PI * 2) * 22); } ctx.lineTo(ax + aw, y0 + h); ctx.fill(); for (let j = 0; j < 4; j++) { const hx = ax + 90 + j * 190, b0 = (hx - ax) / aw; const yy = ay + 10 + Math.sin((b0 * 2.5 - t * 0.6) * Math.PI * 2) * 22; ctx.save(); ctx.translate(hx, yy); ctx.rotate(Math.cos((b0 * 2.5 - t * 0.6) * Math.PI * 2) * 0.25); I.house(ctx, 0, 0, 60, '#5E6B70', { dmg: show ? 0 : 0 }); ctx.restore(); } }
      ctx.restore();
      const SP = [['tercepat', ['padat ✓', 'cair ✓', 'gas ✓'], [1, 1, 1], u(10)], ['lebih lambat', ['padat ✓', 'cair ✗', 'gas ✗'], [1, 0, 0], u(13)], ['paling lambat · paling merusak', [], [], u(14) + 2]][i];
      show(ctx, t, SP[3], 1e9, () => { text(ctx, SP[0], x0 + 1180, y0 + 70, fS(28, 700), col); SP[1].forEach((s, j) => { ctx.fillStyle = SP[2][j] ? 'rgba(47,138,85,0.14)' : 'rgba(200,69,43,0.14)'; rrect(ctx, x0 + 1180 + j * 145, y0 + 100, 130, 50, 10); ctx.fill(); text(ctx, s, x0 + 1245 + j * 145, y0 + 134, fS(24, 700), SP[2][j] ? GRN : RED, 'center'); }); });
      if (i === 1) show(ctx, t, tw('kekakuan', u(13)), 1e9, () => text(ctx, 'cair tak punya kekakuan (rigidity)', x0 + 1180, y0 + 196, fM(16, 700), D.muted)); }));
  });
}
// ---------------------------------------------------------------- ray paths & shadow zones
const CX = 600, CY = 590, RR = 350, RC = 0.545, RI = 0.19;
const ang = (dd) => (-90 + dd) * D2R; const sp = (dd, r = 1) => [CX + Math.cos(ang(dd)) * RR * r, CY + Math.sin(ang(dd)) * RR * r];
function mRay(dd) { const P0 = sp(0), P2 = sp(dd); const bot = Math.cos(dd / 2 * D2R) * 0.88; const rc = 2 * bot - Math.cos(dd / 2 * D2R); const C = sp(dd / 2, rc); const P = []; for (let i = 0; i <= 40; i++) { const s = i / 40; P.push([(1 - s) ** 2 * P0[0] + 2 * (1 - s) * s * C[0] + s * s * P2[0], (1 - s) ** 2 * P0[1] + 2 * (1 - s) * s * C[1] + s * s * P2[1]]); } return P; }
function cRay(dd) { const b = (180 - dd) * 0.9; return [sp(0), sp(b, RC), sp(dd - b, RC), sp(dd)]; }
function travel(ctx, P, p, col, w = 3) { if (p <= 0) return; const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1] * p; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); let hd = P[0]; for (let i = 1; i < P.length; i++) { if (L[i] <= T) { ctx.lineTo(P[i][0], P[i][1]); hd = P[i]; } else { const f = (T - L[i - 1]) / (L[i] - L[i - 1]); hd = [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)]; ctx.lineTo(hd[0], hd[1]); break; } } ctx.stroke(); if (p < 1) dot(ctx, hd[0], hd[1], 6, col); }
function arcZone(ctx, d0, d1, col, r = 1.06, w = 16) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(CX, CY, RR * r, ang(d0), ang(d1)); ctx.stroke(); ctx.beginPath(); ctx.arc(CX, CY, RR * r, ang(360 - d1), ang(360 - d0)); ctx.stroke(); ctx.lineCap = 'round'; }
function sBayangan(ctx, t) {
  scene(ctx, t, 'bayangan', () => { const a = SC.bayangan[0];
    headline(ctx, 'Zona bayangan', 140, 150, 56, D.fg, t, a + 0.1); show(ctx, t, tw('(S-wave', u(17)), 1e9, () => text(ctx, 'shadow zone', 560, 150, fF(34), ACC));
    [[1, COL.mant], [RC, COL.ocore], [RI, COL.icore]].forEach(([f, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(CX, CY, RR * f, 0, 7); ctx.fill(); }); ctx.strokeStyle = COL.crust; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(CX, CY, RR, 0, 7); ctx.stroke();
    text(ctx, 'inti luar cair', CX, CY + RR * 0.38, fS(22, 700), DARK, 'center'); star(ctx, ...sp(0, 1.0), 20, RED); text(ctx, 'episentrum', CX, CY - RR - 34, fM(18, 700), RED, 'center');
    const ph = (t0) => clamp((t - t0) / 3);
    // S rays: through mantle, blocked by core
    show(ctx, t, u(15), 1e9, () => { [30, 60, 90, 103].forEach((dd, i) => { const P = mRay(dd); travel(ctx, P, ph(u(15) + i * 0.3), SCOL, 3); travel(ctx, P.map(([x, y]) => [2 * CX - x, y]), ph(u(15) + i * 0.3), SCOL, 3); });
      show(ctx, t, u(16) + 1, 1e9, () => { [125, 150, 180].forEach((dd, i) => { const [p0, p1] = cRay(dd); const k = ph(u(16) + 1 + i * 0.2); travel(ctx, [p0, p1], k, SCOL, 3); if (k >= 1) { ctx.strokeStyle = DARK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p1[0] - 10, p1[1] - 10); ctx.lineTo(p1[0] + 10, p1[1] + 10); ctx.moveTo(p1[0] + 10, p1[1] - 10); ctx.lineTo(p1[0] - 10, p1[1] + 10); ctx.stroke(); } }); }); });
    show(ctx, t, u(16), 1e9, () => { const k = pe(t, u(16), 1.2); arcZone(ctx, 104, lerp(104, 180, k), 'rgba(200,69,43,0.85)', 1.07, 18); const q = sp(104, 1.16); tag(ctx, '104°', q[0], q[1], RED, { size: 18 }); });
    show(ctx, t, u(19), 1e9, () => { ctx.save(); ctx.globalAlpha *= 0.4 + 0.3 * Math.sin(t * 4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(CX, CY, RR * RC, 0, 7); ctx.stroke(); ctx.restore(); });
    // P rays (refracted) + P shadow
    show(ctx, t, u(21), 1e9, () => { arcZone(ctx, 104, 140, 'rgba(46,94,154,0.9)', 1.13, 14); const q = sp(140, 1.2); tag(ctx, '140°', q[0], q[1], BLU, { size: 18 }); });
    show(ctx, t, u(23), 1e9, () => { [145, 160, 175].forEach((dd, i) => { const P = cRay(dd); travel(ctx, P, ph(u(23) + i * 0.3), PCOL, 3); travel(ctx, P.map(([x, y]) => [2 * CX - x, y]), ph(u(23) + i * 0.3), PCOL, 3); }); });
    // Lehmann reflection
    show(ctx, t, u(24), 1e9, () => { const P = [sp(0), sp(24, RC), sp(62, RI * 1.02), sp(98, RC), sp(122)]; travel(ctx, P, ph(u(24) + 0.3), SUN, 5); if (ph(u(24) + 0.3) >= 1) { const q = sp(122, 1.0); dot(ctx, q[0], q[1], 10, SUN); } });
    show(ctx, t, u(26), 1e9, () => { ctx.save(); ctx.globalAlpha *= 0.5 + 0.4 * Math.sin(t * 4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(CX, CY, RR * RI, 0, 7); ctx.stroke(); ctx.restore(); });
    // right column
    const RP = [[u(16), 'ZONA BAYANGAN S', '> ± 104° tak ada gelombang S', RED], [u(20), 'BUKTI', 'inti luar CAIR', RED], [u(21), 'ZONA BAYANGAN P', '± 104°–140° · dibiaskan', BLU], [u(24), 'LEHMANN 1936', 'P lemah di zona bayangan → inti dalam PADAT', '#B07A10']];
    RP.forEach(([tt, k, s, col], i) => show(ctx, t, tt, 1e9, () => { const x0 = 1080, y0 = 240 + i * 175, w = 700, h = 155; panel(ctx, x0, y0, w, h, { acc: col }); text(ctx, k, x0 + 28, y0 + 46, fM(18, 700), col); text(ctx, s, x0 + 28, y0 + 106, fS(i === 3 ? 26 : 34, 700), D.fg); }));
  });
}
// ---------------------------------------------------------------- Moho velocity jump
function sMoho(ctx, t) {
  scene(ctx, t, 'moho', () => { const a = SC.moho[0];
    headline(ctx, 'Kecepatan melonjak di Moho', 140, 150, 56, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 230, w = 1100, h = 710; panel(ctx, x0, y0, w, h, {}); const gx = x0 + 120, gy = y0 + 80, gw = w - 200, gh = h - 160; const X = (v) => gx + (v - 5) / 4 * gw, Y = (z) => gy + z / 60 * gh;
    ctx.strokeStyle = D.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.stroke();
    for (let v = 5; v <= 9; v++) text(ctx, `${v}`, X(v), gy - 14, fM(18, 700), D.muted, 'center'); text(ctx, 'kecepatan P (km/s) →', gx + gw, gy - 44, fM(18, 700), D.muted, 'right'); for (let z = 0; z <= 60; z += 10) text(ctx, `${z} km`, gx - 16, Y(z) + 6, fM(18, 700), D.muted, 'right');
    ctx.fillStyle = 'rgba(185,138,90,0.18)'; ctx.fillRect(gx, gy, gw, Y(35) - gy); text(ctx, 'KERAK', gx + gw - 20, Y(17), fS(26, 700), COL.crust, 'right'); text(ctx, 'MANTEL', gx + gw - 20, Y(50), fS(26, 700), COL.mant, 'right');
    const p = pe(t, a + 0.6, 3); const P = [[6.0, 0], [6.4, 15], [6.8, 35], [8.0, 35], [8.1, 60]]; const n = Math.floor(p * 4); const pts = P.slice(0, n + 1).map(([v, z]) => [X(v), Y(z)]); if (n < 4) { const f = p * 4 - n; pts.push([lerp(X(P[n][0]), X(P[n + 1][0]), f), lerp(Y(P[n][1]), Y(P[n + 1][1]), f)]); } line(ctx, pts, BLU, 6);
    show(ctx, t, u(28), 1e9, () => { ctx.strokeStyle = SUN; ctx.setLineDash([12, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx, Y(35)); ctx.lineTo(gx + gw, Y(35)); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'MOHO · ± 6,8 → 8 km/s', X(7.0), Y(35) - 30, '#9A6A10', { size: 20 }); });
    show(ctx, t, u(28) + 1.5, 1e9, () => { const x1 = 1280, y1 = 230; panel(ctx, x1, y1, 500, 400, { acc: SUN }); text(ctx, 'MENGAPA?', x1 + 28, y1 + 46, fM(18, 700), '#9A6A10'); text(ctx, 'mantel lebih rapat', x1 + 28, y1 + 120, fS(32, 700), D.fg); text(ctx, 'peridotit vs granit/basal', x1 + 28, y1 + 170, fM(18, 700), D.muted); text(ctx, 'Andrija Mohorovičić', x1 + 28, y1 + 300, fS(28, 700), ACC); text(ctx, 'Kroasia · 1909', x1 + 28, y1 + 340, fM(18, 700), D.muted); });
  });
}
// ---------------------------------------------------------------- isostasy
function sIso(ctx, t) {
  scene(ctx, t, 'iso', () => { const a = SC.iso[0];
    headline(ctx, 'Isostasi', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'isostasy · keseimbangan gravitasi', 420, 150, fF(34), ACC));
    show(ctx, t, u(31), 1e9, () => { const x0 = 140, y0 = 230; panel(ctx, x0, y0, 1640, 120, {}); text(ctx, 'LITOSFER', x0 + 40, y0 + 76, fS(36, 700), '#6E5236'); text(ctx, '“mengapung” di atas', x0 + 360, y0 + 76, fS(30, 500), D.muted); text(ctx, 'ASTENOSFER', x0 + 720, y0 + 76, fS(36, 700), COL.astheno); });
    show(ctx, t, u(32), 1e9, () => { const x0 = 140, y0 = 380, w = 800, h = 560; panel(ctx, x0, y0, w, h, {}); text(ctx, 'BALOK KAYU DI AIR', x0 + 28, y0 + 46, fM(18, 700), ACC); const wl = y0 + 250; ctx.fillStyle = 'rgba(127,182,214,0.55)'; ctx.fillRect(x0 + 10, wl, w - 20, h - 260);
      [90, 160, 250].forEach((hh, i) => { const bx = x0 + 90 + i * 240, bw = 150, bob = Math.sin(t * 1.5 + i) * 4; const top = wl - hh * 0.4 + bob; ctx.fillStyle = ['#C9A06A', '#B08850', '#8C6A40'][i]; rrect(ctx, bx, top, bw, hh, 6); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let j = 1; j < hh / 30; j++) { ctx.beginPath(); ctx.moveTo(bx + 6, top + j * 30); ctx.lineTo(bx + bw - 6, top + j * 30); ctx.stroke(); } });
      line(ctx, poly(x0 + 10, x0 + w - 10, (x) => wl + Math.sin(x / 30 + t * 2) * 3, 80), '#2E7CB0', 3);
      show(ctx, t, u(33), 1e9, () => { const bx = x0 + 570; arrow(ctx, bx + 175, wl - 10, bx + 175, wl - 100, RED, 4, 14); arrow(ctx, bx + 175, wl + 10, bx + 175, wl + 140, BLU, 4, 14); text(ctx, 'menonjol tinggi', x0 + 40, y0 + 110, fS(26, 700), RED); text(ctx, 'tenggelam dalam', x0 + 40, y0 + h - 30, fS(26, 700), BLU); }); });
    show(ctx, t, u(34), 1e9, () => { const x0 = 980, y0 = 380, w = 800, h = 560; panel(ctx, x0, y0, w, h, { acc: COL.astheno }); text(ctx, 'AKAR PEGUNUNGAN', x0 + 28, y0 + 46, fM(18, 700), ACC);
      const er = pe(t, u(36), 2); const base = y0 + 200 + er * 30; ctx.save(); ctx.beginPath(); ctx.rect(x0 + 10, y0 + 70, w - 20, h - 80); ctx.clip(); ctx.fillStyle = COL.astheno; ctx.fillRect(x0, y0, w, h);
      const mt = (x) => base - (1 - 0.5 * er) * 130 * Math.exp(-(((x - (x0 + 400)) / 130) ** 2)); const rt = (x) => base + 90 + (1 - 0.5 * er) * 130 * 1.6 * Math.exp(-(((x - (x0 + 400)) / 150) ** 2)) * pe(t, u(35), 1.5);
      ctx.fillStyle = '#EAF2F7'; ctx.fillRect(x0, y0, w, base - y0); band(ctx, poly(x0, x0 + w, (x) => Math.min(mt(x), base)), poly(x0, x0 + w, rt), COL.crust); ctx.restore();
      show(ctx, t, u(35), 1e9, () => tag(ctx, 'akar kerak · root', x0 + 470, y0 + h - 60, '#6E5236', { size: 20 }));
      show(ctx, t, u(36), 1e9, () => { arrow(ctx, x0 + 700, y0 + 360, x0 + 700, y0 + 260, GRN, 6, 20); tag(ctx, 'beban berkurang → kerak naik', x0 + 40, y0 + 100, GRN, { size: 20 }); }); });
  });
}
// ---------------------------------------------------------------- Scandinavia map: ice and rebound
const EXT = [2, 42, 56, 69];
function sSkandi(ctx, t) {
  scene(ctx, t, 'skandi', () => { const a = SC.skandi[0], b = SC.skandi[1];
    const BOX = { x: 140, y: 230, w: 1100, h: 710 }; const pr = G.mapProj(BOX, EXT); if (W50) G.drawMap(ctx, G.subset(W50, EXT), pr, { t });
    headline(ctx, 'Skandinavia setelah zaman es', 140, 150, 56, D.fg, t, a + 0.1);
    const melt = pe(t, u(39), 3); ctx.save(); M.rrect(ctx, BOX.x, BOX.y, BOX.w, BOX.h, 26); ctx.clip();
    if (melt < 1) { ctx.save(); ctx.globalAlpha *= 0.72 * (1 - melt) * pe(t, u(38), 1); const [ix, iy] = pr(20, 63); const g = ctx.createRadialGradient(ix, iy, 40, ix, iy, 640); g.addColorStop(0, 'rgba(255,255,255,0.96)'); g.addColorStop(0.75, 'rgba(235,245,252,0.9)'); g.addColorStop(1, 'rgba(235,245,252,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ix, iy, 520 * (1 - 0.3 * melt), 420 * (1 - 0.3 * melt), -0.4, 0, 7); ctx.fill(); ctx.restore(); }
    show(ctx, t, u(39) + 2, 1e9, () => { [[9, 0.12], [6, 0.24], [3, 0.38], [0, 0.55]].forEach(([mm, r], i) => { const [ix, iy] = pr(20.5, 63.5); ctx.strokeStyle = i === 3 ? 'rgba(46,94,154,0.6)' : RED; ctx.lineWidth = 3; ctx.setLineDash(i === 3 ? [10, 8] : []); ctx.beginPath(); ctx.ellipse(ix, iy, 900 * r * pe(t, u(39) + 2 + i * 0.3, 0.8), 600 * r * pe(t, u(39) + 2 + i * 0.3, 0.8), -0.5, 0, 7); ctx.stroke(); ctx.setLineDash([]); tag(ctx, `${mm} mm/th`, ix + 900 * r * 0.62, iy - 600 * r * 0.62, i === 3 ? BLU : RED, { size: 16 }); }); });
    ctx.restore();
    show(ctx, t, u(38), 1e9, () => { const x0 = 1280, y0 = 230; panel(ctx, x0, y0, 500, 220, { acc: BLU }); text(ctx, 'ZAMAN ES', x0 + 28, y0 + 46, fM(18, 700), BLU); text(ctx, 'es setebal', x0 + 28, y0 + 110, fS(32, 700), D.fg); text(ctx, 'beberapa km', x0 + 28, y0 + 160, fS(32, 700), D.fg); text(ctx, '→ kerak tertekan', x0 + 28, y0 + 200, fM(18, 700), D.muted); });
    show(ctx, t, u(39), 1e9, () => { const x0 = 1280, y0 = 480; panel(ctx, x0, y0, 500, 220, { acc: RED }); text(ctx, 'SETELAH ES MENCAIR', x0 + 28, y0 + 46, fM(18, 700), RED); text(ctx, 'kerak naik', x0 + 28, y0 + 110, fS(32, 700), D.fg); text(ctx, '± 1 cm / tahun', x0 + 28, y0 + 162, fS(36, 700), RED); });
    show(ctx, t, u(37), 1e9, () => text(ctx, 'juga: Kanada (Teluk Hudson)', 1280, 760, fM(18, 700), D.muted));
  });
}
// ---------------------------------------------------------------- Höga Kusten (3-D)
const HK = [18.45, 63.0];
function sHoga(ctx, t) {
  scene(ctx, t, 'hoga', () => { const a = SC.hoga[0], b = SC.hoga[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, HK[0], HK[1], -0.1, lerp(19, 14, k), lerp(-20, 10, k), lerp(34, 28, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'HÖGA KUSTEN · SWEDIA', 'Pantai yang terus terangkat');
    show(ctx, t, u(40), 1e9, () => { const x0 = W - 620, y0 = 260; panel(ctx, x0, y0, 560, 250, { acc: RED }); text(ctx, 'PENGANGKATAN ISOSTATIK', x0 + 28, y0 + 46, fM(18, 700), RED); text(ctx, 'PASCAGLASIAL', x0 + 28, y0 + 76, fM(18, 700), RED); text(ctx, 'post-glacial rebound', x0 + 28, y0 + 130, fF(30), D.fg); text(ctx, 'garis pantai purba ± 286 m', x0 + 28, y0 + 200, fS(26, 700), D.fg); });
    show(ctx, t, a + 1, 1e9, () => { const x0 = 64, y0 = 860; panel(ctx, x0, y0, 560, 110, {}); text(ctx, 'dulu dasar laut,', x0 + 28, y0 + 48, fS(28, 700), D.fg); text(ctx, 'kini bukit di atas laut', x0 + 28, y0 + 88, fS(28, 700), ACC); });
  }, { bg: false });
}
// ---------------------------------------------------------------- delta subsidence
function sDelta(ctx, t) {
  scene(ctx, t, 'delta', () => { const a = SC.delta[0];
    headline(ctx, 'Sebaliknya: delta besar', 140, 150, 56, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 230, w = 1640, h = 710; panel(ctx, x0, y0, w, h, {}); const k = pe(t, a + 0.5, 5); const base = y0 + 300;
    ctx.save(); ctx.beginPath(); ctx.rect(x0 + 10, y0 + 10, w - 20, h - 20); ctx.clip();
    ctx.fillStyle = COL.astheno; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#EAF2F7'; ctx.fillRect(x0, y0, w, base - y0); ctx.fillStyle = COL.sea; ctx.fillRect(x0 + 700, base - 60, w, 60);
    const sink = (x) => 70 * k * Math.exp(-(((x - (x0 + 1000)) / 320) ** 2));
    const sedTop = (x) => base - 60 + 10 - 60 * k * Math.exp(-(((x - (x0 + 850)) / 300) ** 2)) * (x > x0 + 500 ? 1 : 0.2);
    band(ctx, poly(x0, x0 + w, (x) => x < x0 + 700 ? base - 40 : base), poly(x0, x0 + w, (x) => base + 120 + sink(x)), COL.crust);
    band(ctx, poly(x0 + 500, x0 + w, sedTop), poly(x0 + 500, x0 + w, (x) => base + sink(x)), COL.sed);
    for (let i = 0; i < 4; i++) arrow(ctx, x0 + 820 + i * 120, base + 160, x0 + 820 + i * 120, base + 160 + 60 * k, RED, 5, 16);
    ctx.restore();
    tag(ctx, 'sedimen menumpuk', x0 + 760, y0 + 100, ACC, { size: 22 }); show(ctx, t, a + 2, 1e9, () => tag(ctx, 'kerak turun perlahan (subsiden)', x0 + 760, y0 + h - 80, RED, { size: 22 })); text(ctx, 'contoh: delta Mississippi', x0 + 40, y0 + 60, fM(20, 700), D.muted);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const C = [[1250, 560, 420], [960, 560, 460], [1300, 600, 520]][k]; [[1, COL.mant], [RC, COL.ocore], [RI, COL.icore]].forEach(([f, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(C[0], C[1], C[2] * f, 0, 7); ctx.fill(); });
  for (let i = 0; i < 8; i++) { const dd = 20 + i * 12; const a0 = -Math.PI / 2, a1 = a0 + dd * D2R; ctx.strokeStyle = i < 6 ? SCOL : PCOL; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(C[0], C[1] - C[2]); ctx.quadraticCurveTo(C[0] + Math.cos(a0 + dd * D2R / 2) * C[2] * 0.6, C[1] + Math.sin(a0 + dd * D2R / 2) * C[2] * 0.6, C[0] + Math.cos(a1) * C[2], C[1] + Math.sin(a1) * C[2]); ctx.stroke(); } }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-03', title: 'Gelombang Seismik, Zona Bayangan, dan Isostasi', sub: 'gelombang P, S, permukaan · zona bayangan · inti luar cair · inti dalam padat · Moho · isostasi', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 1 · Fondasi: isi Bumi', next: 'B05-04 · Apungan Benua dan Pemekaran Dasar Samudra',
  gl: (t) => ['hoga'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['jenis', 6], ['bayangan', 15], ['moho', 27], ['iso', 29], ['skandi', 37], ['hoga', 39], ['delta', 41], ['soal', 42], ['jebakan', 51], ['ringkas', 59], ['outro', 65]],
  TERMS: [['Gelombang seismik', 'seismic waves', '', 6], ['Gelombang P', 'primary wave', '', 8], ['Gelombang S', 'secondary wave', '', 11], ['Zona bayangan S', 'S-wave shadow zone', '', 17], ['Isostasi', 'isostasy', '', 30], ['Pengangkatan pascaglasial', 'post-glacial rebound', '', 40]],
  soal: {
    q: 'Stasiun yang berjarak 150° dari episentrum mencatat gelombang P tetapi tidak mencatat gelombang S. Kesimpulan yang paling tepat adalah …',
    opts: ['Inti dalam berwujud cair', 'Gelombang S terlalu lemah untuk jarak jauh', 'Inti luar berwujud cair', 'Kerak samudra lebih tebal dari kerak benua', 'Astenosfer bersifat kaku'], ans: 2, optFs: 30,
    ansT: () => u(48),
    steps: () => [[u(48), 'inti luar berwujud cair', 1, 34], [u(49), 'S tak lewat zat cair → terhalang inti luar', 0, 28], [u(50), 'P tetap tercatat: lewat zat cair', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(53), 'Bayangan S karena jarak jauh / melemah', 'Karena S tak bisa melewati zat cair', u(54)], [u(56), 'Es mencair → kerak turun', 'Beban berkurang → kerak terangkat kembali', u(58)]] },
  ringkas: { items: () => [[u(60), 'P longitudinal · tercepat · lewat semua wujud'], [u(61), 'S transversal · tak lewat zat cair'], [u(63), 'Bayangan S → inti luar cair · Lehmann → inti dalam padat'], [u(64), 'Isostasi: akar gunung · Skandinavia terangkat']] },
  scenes: { hero: sHero, hook: sHook, jenis: sJenis, bayangan: sBayangan, moho: sMoho, iso: sIso, skandi: sSkandi, hoga: sHoga, delta: sDelta },
  async init() { W110 = await fetch('assets/world110.json').then((r) => r.json()); W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; }); await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('hoga'); for (let i = 0; i < Sd.dem.length; i++) { if (Sd.dem[i] < 1) Sd.dem[i] = -4; if (Sd.dem[i] > 380) Sd.dem[i] = 380; } S = EA.earthSet(Sd, { exag: 2.2, sunEl: 30, sunAz: 150, sea: 0, fogNear: 22, fogFar: 70, exposure: 1.05 }); EA.waterTex(S, 60); },
});
