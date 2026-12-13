// B04-10 · Plastik Laut dan Ekosistem Pesisir · OSNGEO.id — Bab 4 (kit4): Wakatobi (3-D), sungai → laut, gyre subtropis & Great Pacific Garbage Patch, mikroplastik, mangrove & karbon biru, pemutihan karang, reklamasi & silvofishery.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 295.1;
const ACC = '#0F7A8A', RED = '#C8452B', GRN = '#2F8A55', DARK = '#1C2A30', SEA = '#2F79A8', SUN = '#E9A520', MUD = '#6E5A44', CORAL = '#E8836A', PLA = ['#E84A5F', '#F2B134', '#3FA7D6', '#F7F7F7', '#7BC47F'];
let S = null, WORLD = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
const bit = (ctx, x, y, s, i, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot + i); ctx.fillStyle = PLA[i % PLA.length]; ctx.beginPath(); ctx.moveTo(-s, -s * 0.4); ctx.lineTo(s * 0.7, -s * 0.7); ctx.lineTo(s, s * 0.5); ctx.lineTo(-s * 0.4, s * 0.7); ctx.closePath(); ctx.fill(); ctx.restore(); };
function whale(ctx, x, y, s, col = '#4A5A66') { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.12); ctx.quadraticCurveTo(x - s * 0.52, y + s * 0.14, x - s * 0.3, y + s * 0.15); ctx.lineTo(x + s * 0.32, y + s * 0.06); ctx.quadraticCurveTo(x + s * 0.42, y + s * 0.02, x + s * 0.45, y - s * 0.06); ctx.lineTo(x + s * 0.58, y - s * 0.16); ctx.lineTo(x + s * 0.55, y + s * 0.02); ctx.lineTo(x + s * 0.6, y + s * 0.12); ctx.lineTo(x + s * 0.42, y + s * 0.02); ctx.quadraticCurveTo(x, y - s * 0.16, x - s * 0.5, y - s * 0.12); ctx.fill(); ctx.restore(); }
// ---------------------------------------------------------------- hook: Wakatobi (3-D)
const WK = [123.555, -5.31], STR = [123.52, -5.375];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, WK[0], WK[1], 0, lerp(34, 24, k), lerp(-160, -125, k), lerp(46, 36, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'WAKATOBI · SULAWESI TENGGARA', 'Paus sperma terdampar · 2018');
    const [sx, sy, ok] = scr(STR[0], STR[1], 0.01); if (ok) pop(ctx, t, a + 1.2, sx, sy, () => { whale(ctx, sx, sy, 150); tag(ctx, 'paus sperma', sx + 40, sy + 50, DARK, { size: 20, align: 'right' }); });
    show(ctx, t, u(1), 1e9, () => { const x0 = W - 560, y0 = 260; panel(ctx, x0, y0, 500, 170, { acc: RED }); text(ctx, 'ISI PERUT', x0 + 28, y0 + 46, fM(18, 700), RED); text(ctx, '± 6 kg plastik', x0 + 28, y0 + 120, fS(50, 700), D.fg); });
    show(ctx, t, u(2), 1e9, () => { const x0 = W - 560, y0 = 450; panel(ctx, x0, y0, 500, 300, {}); const L = [['gelas plastik', '> 100', 'gelas'], ['kantong plastik', 'puluhan', 'kantong'], ['tali rafia', '✓', 'tali'], ['sandal jepit', '✓', 'sandal']]; L.forEach(([nm, n, w], i) => show(ctx, t, tw(w, u(2)), 1e9, () => { text(ctx, nm, x0 + 28, y0 + 60 + i * 64, fS(30, 700), D.fg); text(ctx, n, x0 + 472, y0 + 60 + i * 64, fS(30, 700), RED, 'right'); })); });
    show(ctx, t, u(3), 1e9, () => pill(ctx, 'laut lepas, jauh dari kota', 400, 900, ACC, 30));
    show(ctx, t, u(4), 1e9, () => pill(ctx, 'dari darat?', W - 310, 820, RED, 32));
  }, { bg: false });
}
// ---------------------------------------------------------------- land → river → sea
function sAsal(ctx, t) {
  scene(ctx, t, 'asal', () => { const a = SC.asal[0];
    headline(ctx, 'Dari darat ke laut', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1640, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    ctx.fillStyle = '#EAF2F6'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#D9E3B8'; ctx.beginPath(); ctx.moveTo(x0, y0 + 300); ctx.quadraticCurveTo(x0 + 600, y0 + 360, x0 + 980, y0 + 470); ctx.lineTo(x0 + 980, y0 + h); ctx.lineTo(x0, y0 + h); ctx.fill();
    ctx.fillStyle = SEA; ctx.fillRect(x0 + 980, y0 + 460, w - 980, h - 460); const rv = [[x0 + 40, y0 + 380], [x0 + 300, y0 + 470], [x0 + 560, y0 + 440], [x0 + 800, y0 + 520], [x0 + 990, y0 + 500]]; ctx.strokeStyle = '#6FA8C9'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); rv.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    for (let i = 0; i < 6; i++) I.house(ctx, x0 + 120 + i * 120, y0 + 300 + (i % 2) * 30, 60, '#8A7A6A');
    show(ctx, t, u(7), 1e9, () => { for (let i = 0; i < 26; i++) { const ph = (t * 0.12 + hash01(i)) % 1; const seg = ph * (rv.length - 1), j = Math.floor(seg), f = seg - j; const p = [lerp(rv[j][0], rv[j + 1][0], f), lerp(rv[j][1], rv[j + 1][1], f)]; bit(ctx, p[0], p[1] + (hash01(i, 3) - 0.5) * 14, 8, i, t); } pill(ctx, 'sebagian besar dari darat · lewat sungai', x0 + 480, y0 + 150, RED, 28); });
    show(ctx, t, u(8), 1e9, () => { for (let i = 0; i < 30; i++) { const ph = (t * 0.06 + hash01(i, 5)) % 1; bit(ctx, x0 + 1000 + ph * 620, y0 + 480 + hash01(i, 6) * 30 + 4 * Math.sin(t * 2 + i), 8, i, t * 0.3); } ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x0 + 1100 + k * 160, y0 + 560); ctx.lineTo(x0 + 1220 + k * 160, y0 + 560); ctx.lineTo(x0 + 1205 + k * 160, y0 + 548); ctx.stroke(); } tag(ctx, 'arus permukaan', x0 + 1150, y0 + 620, SEA, { size: 22 }); });
    ctx.restore();
  });
}
// ---------------------------------------------------------------- gyres & garbage patch
const MEXT = [110, 290, -50, 60];
const GY = [[215, 30, 34, 13, 1, 'NP'], [250, -30, 30, 12, -1, 'SP']];
function sGyre(ctx, t) {
  scene(ctx, t, 'gyre', () => { const a = SC.gyre[0];
    headline(ctx, 'Gyre subtropis', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('gyre', u(9)), 1e9, () => text(ctx, 'subtropical gyre · arus berputar raksasa', 140, 220, fF(30), ACC));
    const box = { x: 140, y: 260, w: 1100, h: 672 }; const pr = G.mapProj(box, MEXT);
    G.drawMap(ctx, WORLD, pr, { t });
    ctx.save(); rrect(ctx, box.x, box.y, box.w, box.h, 26); ctx.clip();
    GY.forEach(([lo, la, rx, ry, dir], gi) => { const k = pe(t, u(9) + 0.4 + gi * 0.6, 1); if (k <= 0) return; const [cx, cy] = pr(lo, la); const sx = pr.k * rx, sy = pr.k * ry; ctx.strokeStyle = `rgba(15,122,138,${0.8 * k})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx, cy, sx, sy, 0, 0, 6.283 * k); ctx.stroke();
      for (let j = 0; j < 4; j++) { const ang = (t * 0.4 * dir + j * 1.5708) % 6.283; const x = cx + Math.cos(ang) * sx, y = cy + Math.sin(ang) * sy * (dir > 0 ? 1 : 1); const dx = -Math.sin(ang) * sx * dir, dy = Math.cos(ang) * sy * dir; const L = Math.hypot(dx, dy); ctx.fillStyle = ACC; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -11); ctx.lineTo(-10, 11); ctx.fill(); ctx.restore(); void L; }
      show(ctx, t, u(10) + gi * 2.5, 1e9, () => tag(ctx, dir > 0 ? 'BBU · searah jarum jam' : 'BBS · berlawanan jarum jam', cx - sx * 0.7, cy + sy + 34, ACC, { size: 20 })); });
    // Ekman convergence: debris drifts to the NP gyre centre
    show(ctx, t, u(11), 1e9, () => { const [cx, cy] = pr(215, 31); const p = clamp((t - u(11)) / 8); for (let i = 0; i < 60; i++) { const ang = hash01(i) * 6.283, r0 = 0.4 + 0.6 * hash01(i, 2); const r = r0 * (1 - p * 0.75); bit(ctx, cx + Math.cos(ang + t * 0.2) * pr.k * 34 * r, cy + Math.sin(ang + t * 0.2) * pr.k * 13 * r, 5, i, t * 0.4); } });
    show(ctx, t, u(13), 1e9, () => { const [cx, cy] = pr(215, 31); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.ellipse(cx, cy, pr.k * 12, pr.k * 6, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); const [hx, hy] = pr(205, 20.5); tag(ctx, 'Hawaii', hx - 20, hy + 30, DARK, { size: 18 }); const [kx, ky] = pr(240, 36); tag(ctx, 'California', kx, ky, DARK, { size: 18 }); });
    ctx.restore();
    show(ctx, t, u(11), 1e9, () => { const x1 = 1280, y1 = 260; panel(ctx, x1, y1, 500, 260, { acc: ACC }); text(ctx, 'TRANSPOR EKMAN', x1 + 28, y1 + 46, fM(18, 700), ACC); text(ctx, 'air permukaan', x1 + 28, y1 + 110, fS(32, 700), D.fg); text(ctx, 'dibelokkan ke pusat', x1 + 28, y1 + 156, fS(32, 700), D.fg); text(ctx, '→ benda apung terkumpul', x1 + 28, y1 + 214, fS(24, 700), D.muted); });
    show(ctx, t, u(13), 1e9, () => { const x1 = 1280, y1 = 550; panel(ctx, x1, y1, 500, 382, { acc: RED }); text(ctx, 'GREAT PACIFIC', x1 + 28, y1 + 56, fS(34, 700), DARK); text(ctx, 'GARBAGE PATCH', x1 + 28, y1 + 98, fS(34, 700), DARK);
      show(ctx, t, u(14), 1e9, () => { text(ctx, '✗ pulau sampah padat', x1 + 28, y1 + 170, fS(28, 700), RED); }); show(ctx, t, u(15), 1e9, () => { text(ctx, '✓ "sup" potongan kecil', x1 + 28, y1 + 220, fS(28, 700), GRN); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(x1 + 28, y1 + 250, 444, 100); for (let i = 0; i < 40; i++) bit(ctx, x1 + 40 + hash01(i, 4) * 420, y1 + 262 + hash01(i, 5) * 76, 3 + hash01(i, 6) * 4, i, t * 0.2); }); });
  });
}
// ---------------------------------------------------------------- microplastics
function sMikro(ctx, t) {
  scene(ctx, t, 'mikro', () => { const a = SC.mikro[0];
    headline(ctx, 'Mikroplastik', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(microplastic).', u(17)), 1e9, () => text(ctx, 'microplastic · < 5 mm', 520, 150, fF(36), ACC));
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 300, {}); text(ctx, 'PLASTIK TIDAK HILANG · PECAH', x0 + 30, y0 + 50, fM(18, 700), ACC);
    const p = clamp((t - u(16)) / 5); [140, 70, 34, 16, 7].forEach((s, i) => { const kk = clamp(p * 5 - i); if (kk <= 0) return; const x = x0 + 160 + i * 300; ctx.save(); ctx.globalAlpha *= kk; const n = Math.pow(2, i); for (let j = 0; j < n; j++) bit(ctx, x + (n > 1 ? (hash01(j, i) - 0.5) * 120 : 0), y0 + 170 + (n > 1 ? (hash01(j, i + 9) - 0.5) * 120 : 0), s * 0.5, j + i, 0.3); if (i) text(ctx, '→', x - 150, y0 + 180, fS(40, 700), D.muted, 'center'); ctx.restore(); });
    show(ctx, t, u(16) + 1.5, 1e9, () => { R.sun(ctx, x0 + 1520, y0 + 110, 60, SUN, t); text(ctx, 'UV + ombak', x0 + 1520, y0 + 230, fS(24, 700), D.fg, 'center'); });
    show(ctx, t, u(17), 1e9, () => { ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 1060, y0 + 280); ctx.lineTo(x0 + 1360, y0 + 280); ctx.stroke(); text(ctx, '< 5 mm', x0 + 1210, y0 + 270, fS(26, 700), RED, 'center'); });
    show(ctx, t, u(18), 1e9, () => { const x1 = 140, y1 = 590; panel(ctx, x1, y1, 520, 350, { acc: '#6A4C93' }); text(ctx, 'PRIMER', x1 + 28, y1 + 50, fM(18, 700), '#6A4C93'); text(ctx, 'sejak awal kecil', x1 + 28, y1 + 110, fS(30, 700), D.fg); for (let i = 0; i < 18; i++) { ctx.fillStyle = PLA[i % 5]; ctx.beginPath(); ctx.arc(x1 + 60 + (i % 9) * 48, y1 + 180 + Math.floor(i / 9) * 40, 8, 0, 7); ctx.fill(); } ctx.strokeStyle = '#3FA7D6'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x1 + 60 + i * 70, y1 + 280); ctx.bezierCurveTo(x1 + 80 + i * 70, y1 + 250, x1 + 100 + i * 70, y1 + 310, x1 + 120 + i * 70, y1 + 280); ctx.stroke(); } text(ctx, 'butiran scrub · serat pakaian', x1 + 28, y1 + 330, fM(16, 700), D.muted); });
    show(ctx, t, u(19), 1e9, () => { const x1 = 690, y1 = 590; panel(ctx, x1, y1, 520, 350, { acc: SUN }); text(ctx, 'SEKUNDER', x1 + 28, y1 + 50, fM(18, 700), '#B07A10'); text(ctx, 'pecahan plastik besar', x1 + 28, y1 + 110, fS(30, 700), D.fg); for (let i = 0; i < 22; i++) bit(ctx, x1 + 60 + hash01(i, 2) * 400, y1 + 160 + hash01(i, 3) * 140, 6 + hash01(i, 4) * 8, i, 0.5); });
    show(ctx, t, u(20), 1e9, () => { const x1 = 1240, y1 = 590; panel(ctx, x1, y1, 540, 350, { acc: '#B0279A' }); text(ctx, 'MASUK RANTAI MAKANAN', x1 + 28, y1 + 50, fM(18, 700), '#B0279A'); B.plankton(ctx, x1 + 90, y1 + 160, 70, t); text(ctx, '→', x1 + 170, y1 + 170, fS(40, 700), D.muted); R.fish(ctx, x1 + 270, y1 + 160, 90, '#4F7F9A', t); text(ctx, '→', x1 + 360, y1 + 170, fS(40, 700), D.muted); I.person(ctx, x1 + 450, y1 + 170, 90, DARK); text(ctx, 'menyerap pencemar persisten', x1 + 28, y1 + 270, fS(24, 700), D.fg); show(ctx, t, u(21), 1e9, () => pill(ctx, '↔ biomagnifikasi', x1 + 270, y1 + 320, '#B0279A', 22)); });
  });
}
// ---------------------------------------------------------------- mangrove & blue carbon
function mangrove(ctx, x, y, s, t) { ctx.save(); ctx.strokeStyle = '#6E4A2E'; ctx.lineWidth = s * 0.05; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x, y - s * 0.4); ctx.quadraticCurveTo(x + k * s * 0.1, y - s * 0.15, x + k * s * 0.17, y + s * 0.1); ctx.stroke(); } ctx.fillStyle = '#3E7A3A'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + (k - 2) * s * 0.16, y - s * 0.62 - (k % 2) * s * 0.1 + Math.sin(t + k) * 2, s * 0.2, 0, 7); ctx.fill(); } ctx.restore(); }
function sMangrove(ctx, t) {
  scene(ctx, t, 'mangrove', () => { const a = SC.mangrove[0];
    headline(ctx, 'Mangrove & karbon biru', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1100, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    ctx.fillStyle = '#EAF2F6'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#6FA8C9'; ctx.fillRect(x0, y0 + 360, w, 160); ctx.fillStyle = MUD; ctx.beginPath(); ctx.moveTo(x0, y0 + 470); ctx.lineTo(x0 + 700, y0 + 500); ctx.lineTo(x0 + w, y0 + 560); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0, y0 + h); ctx.fill();
    for (let i = 0; i < 7; i++) mangrove(ctx, x0 + 80 + i * 90, y0 + 470 + i * 4, 200, t);
    // waves hitting from the right, damped by roots
    show(ctx, t, u(24), 1e9, () => { for (let k = 0; k < 4; k++) { const ph = (t * 0.35 + k * 0.25) % 1; const x = x0 + w - ph * 420; const amp = 30 * (x > x0 + 700 ? 1 : Math.max(0.1, (x - x0 - 560) / 140)); ctx.strokeStyle = `rgba(255,255,255,${0.9})`; ctx.lineWidth = 5; ctx.beginPath(); for (let yy = -40; yy <= 40; yy += 8) ctx.lineTo(x + Math.sin(yy * 0.08) * amp * 0.4, y0 + 420 + yy); ctx.stroke(); } tag(ctx, 'gelombang teredam', x0 + 760, y0 + 330, SEA, { size: 20 }); show(ctx, t, tw('asuhan', u(24)), 1e9, () => { for (let i = 0; i < 4; i++) R.fish(ctx, x0 + 200 + i * 120 + Math.sin(t + i) * 10, y0 + 430 + (i % 2) * 30, 34, '#F2E6C8', t + i); tag(ctx, 'tempat asuhan ikan & udang', x0 + 140, y0 + 540, GRN, { size: 20 }); }); });
    // blue carbon in sediment
    show(ctx, t, u(28), 1e9, () => { const p = clamp((t - u(28)) / 3); for (let i = 0; i < Math.round(70 * p); i++) { ctx.fillStyle = 'rgba(20,20,30,0.75)'; ctx.beginPath(); ctx.arc(x0 + 30 + hash01(i, 2) * (w - 60), y0 + 560 + hash01(i, 3) * 100, 5, 0, 7); ctx.fill(); } tag(ctx, 'karbon di sedimen · miskin O₂', x0 + 600, y0 + 640, DARK, { size: 20 }); });
    show(ctx, t, u(30), 1e9, () => { const p = clamp((t - u(30)) / 3); for (let i = 0; i < 16; i++) { const q = clamp(p * 1.4 - hash01(i) * 0.4); text(ctx, 'CO₂', x0 + 300 + hash01(i, 4) * 600, y0 + 560 - q * 380, fS(20, 700), `rgba(200,69,43,${q})`); } });
    ctx.restore();
    show(ctx, t, u(25), 1e9, () => { const x1 = 1280, y1 = 260; panel(ctx, x1, y1, 500, 200, { acc: GRN }); text(ctx, 'INDONESIA', x1 + 28, y1 + 46, fM(18, 700), GRN); text(ctx, 'mangrove terluas', x1 + 28, y1 + 110, fS(36, 700), D.fg); text(ctx, '± 1/5 mangrove dunia', x1 + 28, y1 + 160, fS(26, 700), D.muted); });
    show(ctx, t, u(26), 1e9, () => { const x1 = 1280, y1 = 490; panel(ctx, x1, y1, 500, 450, { acc: ACC }); text(ctx, 'KARBON BIRU', x1 + 28, y1 + 56, fS(38, 700), DARK); show(ctx, t, tw('(blue', u(27)), 1e9, () => text(ctx, 'blue carbon', x1 + 28, y1 + 100, fF(28), ACC)); ['mangrove', 'padang lamun', 'rawa payau'].forEach((s, j) => show(ctx, t, tw(['Mangrove,', 'lamun,', 'payau'][j], u(26)), 1e9, () => text(ctx, '· ' + s, x1 + 28, y1 + 170 + j * 44, fS(28, 700), D.fg)));
      show(ctx, t, u(29), 1e9, () => { text(ctx, 'per hektare', x1 + 28, y1 + 340, fM(18, 700), D.muted); text(ctx, 'mangrove ≫ hutan darat', x1 + 28, y1 + 390, fS(30, 700), ACC); }); });
  });
}
// ---------------------------------------------------------------- coral bleaching
function coral(ctx, x, y, s, col) { ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; const br = (bx, by, ang, len, d) => { if (d > 4) return; const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len; ctx.lineWidth = s * 0.07 * (1 - d * 0.15); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke(); br(ex, ey, ang - 0.45, len * 0.72, d + 1); br(ex, ey, ang + 0.4, len * 0.72, d + 1); }; br(x, y, -1.57, s * 0.32, 0); ctx.restore(); }
function sKarang(ctx, t) {
  scene(ctx, t, 'karang', () => { const a = SC.karang[0];
    headline(ctx, 'Pemutihan karang', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(coral', u(35)), 1e9, () => text(ctx, 'coral bleaching', 690, 150, fF(36), ACC));
    const x0 = 140, y0 = 260, w = 1100, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    const heat = t < u(33) ? 0 : t < u(36) ? clamp((t - u(33)) / 3) : t < u(37) ? 1 - clamp((t - u(36)) / 2) : 1; const dead = t >= u(37) ? clamp((t - u(37)) / 1.5) : 0;
    ctx.fillStyle = `rgb(${lerp(70, 110, heat)},${lerp(150, 150, heat)},${lerp(200, 180, heat)})`; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#D9C49A'; ctx.fillRect(x0, y0 + h - 80, w, 80);
    const bleach = t >= u(34) - 0.2 ? heat : 0; const c = dead > 0 ? `rgb(${lerp(240, 140, dead)},${lerp(236, 130, dead)},${lerp(228, 120, dead)})` : `rgb(${lerp(232, 244, bleach)},${lerp(131, 240, bleach)},${lerp(106, 232, bleach)})`;
    for (let i = 0; i < 6; i++) coral(ctx, x0 + 120 + i * 175, y0 + h - 80, 260 + (i % 2) * 60, c);
    show(ctx, t, u(32), 1e9, () => { const n = Math.round(40 * (1 - bleach)); for (let i = 0; i < n; i++) { const x = x0 + 60 + hash01(i, 3) * (w - 120), y = y0 + 330 + hash01(i, 4) * 230; ctx.fillStyle = '#8A6A2A'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); } if (t >= u(34) - 0.2) for (let i = 0; i < 20; i++) { const ph = (t * 0.25 + hash01(i, 6)) % 1; ctx.fillStyle = `rgba(138,106,42,${1 - ph})`; ctx.beginPath(); ctx.arc(x0 + 100 + hash01(i, 7) * (w - 200), y0 + 500 - ph * 300, 5, 0, 7); ctx.fill(); } });
    ctx.restore();
    show(ctx, t, u(32), 1e9, () => { const x1 = 1280, y1 = 260; panel(ctx, x1, y1, 500, 200, { acc: '#8A6A2A' }); text(ctx, 'SIMBIOSIS', x1 + 28, y1 + 46, fM(18, 700), '#8A6A2A'); text(ctx, 'zooxanthellae', x1 + 28, y1 + 110, fF(38), DARK); text(ctx, 'alga: makanan & warna', x1 + 28, y1 + 160, fS(26, 700), D.muted); });
    show(ctx, t, u(33), 1e9, () => { const x1 = 1280, y1 = 490; panel(ctx, x1, y1, 500, 200, { acc: RED }); text(ctx, 'SUHU LAUT', x1 + 28, y1 + 46, fM(18, 700), RED); text(ctx, '± +1 °C', x1 + 28, y1 + 120, fS(52, 700), RED); text(ctx, 'beberapa minggu', x1 + 28, y1 + 170, fS(26, 700), D.muted); const th = x1 + 420; ctx.fillStyle = '#E4E0D6'; rrect(ctx, th, y1 + 40, 30, 120, 15); ctx.fill(); ctx.fillStyle = RED; rrect(ctx, th, y1 + 160 - 120 * (0.3 + 0.6 * heat), 30, 120 * (0.3 + 0.6 * heat), 15); ctx.fill(); });
    show(ctx, t, u(36), 1e9, () => { const x1 = 1280, y1 = 720; panel(ctx, x1, y1, 500, 220, { acc: GRN }); text(ctx, 'suhu normal cepat', x1 + 28, y1 + 60, fS(28, 700), D.fg); text(ctx, '→ bisa pulih', x1 + 28, y1 + 104, fS(30, 700), GRN); show(ctx, t, u(37), 1e9, () => { text(ctx, 'terlalu lama', x1 + 28, y1 + 156, fS(28, 700), D.fg); text(ctx, '→ mati', x1 + 28, y1 + 198, fS(30, 700), RED); }); });
  });
}
// ---------------------------------------------------------------- reclamation & silvofishery
function sReklamasi(ctx, t) {
  scene(ctx, t, 'reklamasi', () => { const a = SC.reklamasi[0];
    headline(ctx, 'Tekanan di pesisir', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(39), 1e9, () => { const x0 = 140, y0 = 260, w = 800, h = 680; panel(ctx, x0, y0, w, h, { acc: RED }); text(ctx, 'REKLAMASI', x0 + 30, y0 + 60, fS(40, 700), DARK); text(ctx, 'menimbun laut jadi daratan', x0 + 30, y0 + 104, fS(24, 700), D.muted);
      ctx.save(); rrect(ctx, x0 + 30, y0 + 140, w - 60, 320, 10); ctx.clip(); ctx.fillStyle = SEA; ctx.fillRect(x0 + 30, y0 + 140, w - 60, 320); ctx.fillStyle = '#D9C49A'; ctx.fillRect(x0 + 30, y0 + 140, 180, 320); const p = clamp((t - u(39)) / 3); ctx.fillStyle = '#C9B48A'; ctx.fillRect(x0 + 210, y0 + 200, 360 * p, 200); for (let i = 0; i < 4; i++) I.house(ctx, x0 + 260 + i * 80, y0 + 290, 50 * p, '#5E6B70'); ctx.restore();
      ['habitat dasar laut rusak', 'arus & sedimentasi berubah', 'wilayah tangkap nelayan sempit'].forEach((s, j) => show(ctx, t, tw(['merusak', 'mengubah', 'mempersempit'][j], u(39)), 1e9, () => text(ctx, '✗ ' + s, x0 + 30, y0 + 520 + j * 50, fS(28, 700), j === 2 ? RED : D.fg))); });
    show(ctx, t, u(40), 1e9, () => { const x0 = 980, y0 = 260, w = 800, h = 680; panel(ctx, x0, y0, w, h, { acc: GRN }); text(ctx, 'SILVOFISHERY', x0 + 30, y0 + 60, fS(40, 700), DARK); text(ctx, 'wanamina · tambak + mangrove', x0 + 30, y0 + 104, fF(26), ACC);
      ctx.save(); rrect(ctx, x0 + 30, y0 + 140, w - 60, 400, 10); ctx.clip(); ctx.fillStyle = '#C9B48A'; ctx.fillRect(x0 + 30, y0 + 140, w - 60, 400); ctx.fillStyle = '#7FB0C9'; ctx.fillRect(x0 + 90, y0 + 200, w - 180, 280); ctx.fillStyle = '#C9B48A'; ctx.fillRect(x0 + 280, y0 + 280, w - 560, 120); for (let i = 0; i < 4; i++) mangrove(ctx, x0 + 320 + i * 55, y0 + 390, 110, t); for (let i = 0; i < 5; i++) R.fish(ctx, x0 + 150 + ((t * 40 + i * 130) % (w - 300)), y0 + 230 + (i % 2) * 210, 40, '#F2E6C8', t + i); ctx.restore();
      text(ctx, '✓ budidaya ikan tetap jalan', x0 + 30, y0 + 600, fS(28, 700), GRN); text(ctx, '✓ hutan pantai tetap ada', x0 + 30, y0 + 646, fS(28, 700), GRN); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[123.555, -5.31, 30, -150, 36], [123.54, -5.33, 22, -120, 30], [123.57, -5.29, 36, -180, 44]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-10', title: 'Plastik Laut dan Ekosistem Pesisir', sub: 'gyre & garbage patch · mikroplastik · mangrove & karbon biru · pemutihan karang · reklamasi & silvofishery', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 4 · Pesisir dan global', next: 'Perubahan Global dan Perjanjian Lingkungan',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['asal', 7], ['gyre', 9], ['mikro', 16], ['mangrove', 22], ['karang', 31], ['reklamasi', 38], ['soal', 41], ['jebakan', 48], ['ringkas', 56], ['outro', 62]],
  TERMS: [['Gyre subtropis', 'subtropical gyre', '', 9], ['Transpor Ekman', 'Ekman transport', '', 11], ['Mikroplastik', 'microplastic', '', 17], ['Karbon biru', 'blue carbon', '', 27], ['Pemutihan karang', 'coral bleaching', '', 35], ['Wanamina', 'silvofishery', '', 40]],
  soal: {
    q: 'Di Samudra Pasifik Utara, lokasi yang paling mungkin menjadi tempat penumpukan sampah plastik terapung terbesar adalah …',
    opts: ['Pesisir barat Amerika', 'Ekuator Pasifik', 'Pusat gyre subtropis (Hawaii–California)', 'Samudra Arktik', 'Palung Mariana'], ans: 2, optFs: 30,
    ansT: () => u(45),
    steps: () => [[u(45), 'Pusat gyre subtropis', 1, 34], [u(46), 'Arus berputar · transpor Ekman → benda apung ke tengah', 0, 28], [u(47), 'Palung dalam ≠ tempat plastik terapung', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(50), 'Garbage Patch = pulau sampah padat', 'Isinya "sup" potongan kecil di kolom air', u(51)], [u(53), 'Karang memutih = pasti mati', 'Pemutihan = stres · mati jika terlalu lama', u(55)]] },
  ringkas: { items: () => [[u(57), 'Plastik laut dari darat lewat sungai → terkumpul di pusat gyre'], [u(58), 'Mikroplastik < 5 mm · masuk rantai makanan'], [u(59), 'Karbon biru: mangrove, lamun, rawa payau · tersimpan di sedimen'], [u(60), 'Pemutihan karang: suhu naik, zooxanthellae keluar · silvofishery']] },
  scenes: { hero: sHero, hook: sHook, asal: sAsal, gyre: sGyre, mikro: sMikro, mangrove: sMangrove, karang: sKarang, reklamasi: sReklamasi },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('wakatobi'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 2.2, sunEl: 40, sunAz: 110, fogNear: 40, fogFar: 120, exposure: 1.05 });
    WORLD = (await fetch('assets/world110.json').then((r) => r.json())).map((r) => { const xs = r.map((p) => p[0]), mx = Math.max(...xs), mn = Math.min(...xs); if (mx - mn > 180) return Math.abs(r.reduce((q, p) => q + p[1], 0) / r.length) > 70 ? null : r.map(([lo, la]) => [lo < -100 ? lo + 360 : lo, la]); return mx < 0 ? r.map(([lo, la]) => [lo + 360, la]) : r; }).filter(Boolean); },
});
