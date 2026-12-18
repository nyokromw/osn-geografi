// B05-23 · Pelapukan · OSNGEO.id — Bab 5 (kit4): pesisir granit Belitung 3-D (citra satelit) + bongkah granit membulat; batuan yang hancur di tempat vs material yang diangkut; pelapukan mekanis yang benar-benar bekerja (celah membeku–mencair melebar, kubah granit mengelupas, batu memuai–menyusut siang–malam, kristal garam tumbuh); pelapukan kimia (feldspar → lempung, besi berkarat, gamping terlarut) lalu karst Gunung Sewu 3-D; akar membelah batu & lumut di dinding candi; deret Bowen–Goldich; blok granit berkekar yang membulat menjadi bongkah Belitung; tebal regolit tropis vs gurun vs kutub.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 304.2;
const ACC = '#8A5A3B', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', PUR = '#6A4FB0', WAT = '#4F95C9', SUN = '#E9A520', ORG = '#E07A2E', ICE = '#DDEFFA';
const GRA = '#B9B0A4', GRA2 = '#A59C90', LIME = '#E3DAC2', SOIL = '#9A6A44';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let SB = null, SS = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function hl(ctx, t, t0, s, en, y = 150) { headline(ctx, s, 120, y, 58, D.fg, t, t0); if (!en) return; ctx.save(); ctx.font = fS(58, 700); const w = ctx.measureText(s).width; ctx.restore(); show(ctx, t, t0 + 0.4, 1e9, () => text(ctx, en, 120 + w + 22, y, fF(36), PUR)); }
function poly(ctx, pts, col, st = 'rgba(40,28,16,0.55)', lw = 2) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); if (st) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.stroke(); } }
function speckle(ctx, x, y, w, h, seed = 1, n = 160) { const C = ['rgba(40,36,34,0.55)', 'rgba(255,255,255,0.6)', 'rgba(214,150,140,0.55)']; for (let i = 0; i < n; i++) { ctx.fillStyle = C[i % 3]; ctx.fillRect(x + rnd(i + seed) * w, y + rnd(i * 3 + seed + 7) * h, 3 + rnd(i + 5) * 4, 3 + rnd(i + 9) * 3); } }
function ground(ctx, y, x0 = 80, x1 = 1840, col = '#C9B48A') { ctx.fillStyle = col; ctx.fillRect(x0, y, x1 - x0, 1010 - y); ctx.strokeStyle = 'rgba(40,28,16,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
function cards(ctx, t, items, st, { x = 1320, y0 = 290, h = 140, w = 540 } = {}) {
  items.forEach(([ti, s, en, c, d], i) => { const q = pe(t, ti, 0.5); if (q <= 0) return; const y = y0 + i * (h + 14); ctx.save(); ctx.globalAlpha *= q * (i === st ? 1 : 0.42); panel(ctx, x, y, w, h, { acc: i === st ? c : D.line }); text(ctx, s, x + 26, y + 46, fS(28, 700), c); text(ctx, en, x + 26, y + 80, fF(22), PUR); if (d) text(ctx, d, x + 26, y + 116, fM(15, 700), D.muted); ctx.restore(); });
}
// ---------------------------------------------------------------- hook: Belitung
function boulders(ctx, x, y, w, h, t, k = 1) {
  ctx.save(); rrect(ctx, x, y, w, h, 10); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9FD3E8'); g.addColorStop(0.42, '#3F8DB8'); g.addColorStop(0.43, '#F4EEDF'); g.addColorStop(1, '#E8DFC8'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const xx = x + (i / 60) * w; const yy = y + h * 0.43 + Math.sin(i * 0.6 + t * 1.5) * 4; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
  const B = [[0.22, 0.62, 0.17, 0.2], [0.42, 0.55, 0.12, 0.16], [0.6, 0.66, 0.2, 0.22], [0.8, 0.58, 0.11, 0.14], [0.33, 0.8, 0.13, 0.12], [0.72, 0.84, 0.09, 0.08]];
  B.forEach(([bx, by, rx, ry], i) => { const kk = clamp(k * 1.5 - i * 0.1); if (kk <= 0) return; const cx = x + bx * w, cy = y + by * h, RX = rx * w * ease(kk), RY = ry * h * ease(kk); ctx.fillStyle = 'rgba(60,50,40,0.25)'; ctx.beginPath(); ctx.ellipse(cx + 8, cy + RY * 0.7, RX, RY * 0.3, 0, 0, 7); ctx.fill(); const gg = ctx.createRadialGradient(cx - RX * 0.35, cy - RY * 0.4, 4, cx, cy, RX * 1.1); gg.addColorStop(0, '#D9D2C6'); gg.addColorStop(1, '#8E857A'); ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(cx, cy, RX, RY, (i % 3 - 1) * 0.12, 0, 7); ctx.fill(); });
  ctx.restore();
}
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SB, 107.70, -2.585, 0, lerp(20, 12, k), lerp(200, 178, k), lerp(44, 28, k)); G3.renderSet(ctx, SB, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'TANJUNG TINGGI · BELITUNG', 'Batu granit raksasa di pasir putih');
    show(ctx, t, a + 1, 1e9, () => { const P = scr(SB, 107.716, -2.552, 0.01); if (P[2] && P[1] > 120 && P[1] < H - 80 && P[0] > 80 && P[0] < W - 80) { dot(ctx, P[0], P[1], 10, RED); tag(ctx, 'Tanjung Tinggi', P[0] + 18, P[1] - 18, RED, { size: 20 }); } });
    const kb = pe(t, a + 1.6, 0.6); if (kb > 0) { ctx.save(); ctx.globalAlpha *= kb; panel(ctx, 1290, 470, 580, 400, { acc: ACC }); boulders(ctx, 1306, 486, 548, 368, t, clamp((t - a - 1.6) / 2)); ctx.restore(); }
    show(ctx, t, u(1), 1e9, () => popAt(ctx, t, u(1), 1580, 920, () => pill(ctx, 'membulat, seolah dipoles', 0, 0, DARK, 26)));
    show(ctx, t, u(3), 1e9, () => popAt(ctx, t, u(3), 1580, 990, () => pill(ctx, 'sisa yang bertahan jutaan tahun', 0, 0, ACC, 26)));
  }, { bg: false });
}
// ---------------------------------------------------------------- definition: in place vs moved
function crackedRock(ctx, x, y, w, h, k, seed = 3, col = GRA) {
  const nx = 5, ny = 3; const jx = (i, j) => x + (i / nx) * w + (i > 0 && i < nx ? (rnd(i * 7 + j * 13 + seed) - 0.5) * w / nx * 0.5 : 0); const jy = (i, j) => y + (j / ny) * h + (j > 0 && j < ny ? (rnd(i * 11 + j * 5 + seed) - 0.5) * h / ny * 0.5 : 0);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const P = [[jx(i, j), jy(i, j)], [jx(i + 1, j), jy(i + 1, j)], [jx(i + 1, j + 1), jy(i + 1, j + 1)], [jx(i, j + 1), jy(i, j + 1)]]; const cx = P.reduce((s, p) => s + p[0], 0) / 4, cy = P.reduce((s, p) => s + p[1], 0) / 4; const sh = 1 - 0.12 * k; poly(ctx, P.map(([px, py]) => [cx + (px - cx) * sh, cy + (py - cy) * sh + k * 6 * (j / ny)]), col); }
  if (k > 0.05) { ctx.fillStyle = `rgba(150,120,90,${0.5 * k})`; for (let i = 0; i < 40; i++) ctx.fillRect(x + rnd(i + 41) * w, y + h - 6 + rnd(i) * 10, 6, 5); }
}
function sDefinisi(ctx, t) {
  scene(ctx, t, 'definisi', () => { const a = SC.definisi[0];
    ground(ctx, 820, 80, 900);
    const kc = ease(clamp((t - a - 0.8) / 4)); crackedRock(ctx, 230, 520, 520, 300, kc);
    show(ctx, t, u(7), 1e9, () => popAt(ctx, t, u(7), 490, 470, () => pill(ctx, 'DI TEMPAT · in situ', 0, 0, ACC, 28)));
    show(ctx, t, u(8), 1e9, () => { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; arrow(ctx, 520, 900, 820, 900, D.muted, 6, 18); ctx.beginPath(); ctx.moveTo(640, 870); ctx.lineTo(700, 930); ctx.moveTo(700, 870); ctx.lineTo(640, 930); ctx.stroke(); ctx.restore(); tag(ctx, 'tidak memindahkan', 670, 970, RED, { size: 20, align: 'center' }); });
    show(ctx, t, u(9), 1e9, () => { const X0 = 980, X1 = 1840; ctx.fillStyle = '#C9B48A'; ctx.beginPath(); ctx.moveTo(X0, 420); ctx.lineTo(1500, 760); ctx.lineTo(X1, 780); ctx.lineTo(X1, 1010); ctx.lineTo(X0, 1010); ctx.closePath(); ctx.fill(); ctx.fillStyle = WAT; ctx.fillRect(1460, 770, 380, 22);
      for (let i = 0; i < 18; i++) { const ph = ((t * 0.25 + i / 18) % 1); const x = 1470 + ph * 360, y = 778 + Math.sin(i) * 6; ctx.fillStyle = SOIL; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
      const sl = ((t - u(9)) * 0.12) % 1; const bx = lerp(1060, 1400, sl), by = lerp(470, 690, sl); ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(340, 520)); poly(ctx, [[-50, -46], [50, -46], [50, 0], [-50, 0]], GRA2); ctx.restore();
      tag(ctx, 'EROSI · air, angin, es', 1650, 840, BLU, { size: 22, align: 'center' }); tag(ctx, 'GERAKAN MASSA · gravitasi', 1180, 380, ORG, { size: 22, align: 'center' }); arrow(ctx, 1160, 540, 1290, 620, ORG, 6, 16); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Pelapukan', 'weathering');
  });
}
// ---------------------------------------------------------------- mechanical weathering
function splitRock(ctx, cx, y0, y1, xL, xR, wc, depth, col = GRA) { poly(ctx, [[xL, y0], [cx - wc / 2, y0], [cx, y0 + depth], [cx, y1], [xL, y1]], col); poly(ctx, [[cx + wc / 2, y0], [xR, y0], [xR, y1], [cx, y1], [cx, y0 + depth]], col); }
function stFrost(ctx, t, t0) {
  const cyc = Math.max(0, (t - t0) * 0.55), n = Math.floor(cyc), ph = cyc - n, frozen = t > t0 && ph > 0.5; const wc = 16 + 11 * Math.min(n, 6) + (frozen ? 8 * ease(clamp((ph - 0.5) * 4)) : 0);
  const cx = 650, y0 = 420, y1 = 900, dep = 330; splitRock(ctx, cx, y0, y1, 300, 1000, wc, dep); speckle(ctx, 300, y0, 700, y1 - y0, 3, 120);
  const fy = y0 + 150; const fw = wc * (1 - 150 / dep); poly(ctx, [[cx - fw / 2, fy], [cx + fw / 2, fy], [cx, y0 + dep]], frozen ? ICE : WAT, frozen ? '#8FB8D8' : null);
  if (frozen) { arrow(ctx, cx - 10, fy + 50, cx - 110, fy + 50, BLU, 5, 14); arrow(ctx, cx + 10, fy + 50, cx + 110, fy + 50, BLU, 5, 14); }
  const temp = t > t0 ? (frozen ? -6 : 6) : 8; ctx.fillStyle = '#fff'; rrect(ctx, 1120, 420, 40, 400, 20); ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.stroke(); const ly = 820 - (temp + 10) / 20 * 380; ctx.fillStyle = temp < 0 ? BLU : RED; rrect(ctx, 1128, ly, 24, 812 - ly, 12); ctx.fill(); ctx.beginPath(); ctx.arc(1140, 840, 30, 0, 7); ctx.fill(); ctx.strokeStyle = DARK; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(1100, 620); ctx.lineTo(1180, 620); ctx.stroke(); ctx.setLineDash([]); text(ctx, '0°C', 1190, 626, fM(18, 700), DARK);
  text(ctx, frozen ? 'membeku → memuai' : 'mencair → air masuk lebih dalam', 650, 960, fS(26, 700), frozen ? BLU : WAT, 'center');
}
function stExfo(ctx, t, t0) {
  const cx = 650, cy = 900, RX = 400, RY = 360; const ko = 1 - pe(t, t0 + 0.3, 1.8); if (ko > 0) { ctx.save(); ctx.globalAlpha *= ko; poly(ctx, [[150, 380], [1150, 380], [1150, 900], [150, 900]], 'rgba(160,130,95,0.6)'); text(ctx, 'batuan penutup', 650, 430, fM(18, 700), DARK, 'center'); ctx.restore(); }
  const kup = pe(t, t0 + 0.6, 0.5) * (1 - pe(t, t0 + 4, 0.5)); if (kup > 0) { ctx.save(); ctx.globalAlpha *= kup; [480, 650, 820].forEach((x) => arrow(ctx, x, 560, x, 470, ORG, 6, 16)); tag(ctx, 'beban hilang → mengembang', 650, 430, ORG, { size: 22, align: 'center' }); ctx.restore(); }
  const SEG = [[Math.PI, Math.PI * 1.33], [Math.PI * 1.33, Math.PI * 1.67], [Math.PI * 1.67, Math.PI * 2]];
  for (let i = 3; i >= 0; i--) { const r0 = i * 34, th = 30; SEG.forEach(([a0, a1], s) => { const p = t0 + 2.2 + (i === 0 ? 0 : 99) + s * 0.6; const kk = i === 0 ? clamp((t - p) / 1.6) : 0; if (kk >= 1) return; const mid = (a0 + a1) / 2; ctx.save(); ctx.globalAlpha *= 1 - kk; ctx.translate(Math.cos(mid) * kk * 70, Math.sin(mid) * kk * 70 + kk * kk * 160); ctx.beginPath(); ctx.ellipse(cx, cy, RX - r0, RY - r0, 0, a0, a1); ctx.ellipse(cx, cy, RX - r0 - th, RY - r0 - th, 0, a1, a0, true); ctx.closePath(); ctx.fillStyle = i % 2 ? GRA : GRA2; ctx.fill(); ctx.strokeStyle = 'rgba(40,28,16,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }); }
  ctx.beginPath(); ctx.ellipse(cx, cy, RX - 136, RY - 136, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fillStyle = GRA; ctx.fill(); ctx.strokeStyle = 'rgba(40,28,16,0.5)'; ctx.stroke();
  ctx.fillStyle = '#C9B48A'; ctx.fillRect(150, 900, 1000, 110); text(ctx, 'mengelupas seperti kulit bawang', 650, 975, fS(26, 700), ACC, 'center');
}
function stThermal(ctx, t, t0) {
  const ph = ((t - t0) * 0.3) % 1, day = ph < 0.5, q = day ? ph * 2 : (ph - 0.5) * 2; const sx = lerp(260, 1040, q), sy = 420 - Math.sin(q * Math.PI) * 120;
  const g = ctx.createLinearGradient(0, 260, 0, 760); g.addColorStop(0, day ? '#FCE6B0' : '#2B3550'); g.addColorStop(1, day ? '#F6D58E' : '#46506E'); ctx.fillStyle = g; rrect(ctx, 150, 280, 1000, 620, 14); ctx.fill();
  if (day) { ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(sx, sy, 40, 0, 7); ctx.fill(); } else { ctx.fillStyle = '#F2F0E6'; ctx.beginPath(); ctx.arc(sx, sy, 32, 0, 7); ctx.fill(); ctx.fillStyle = '#2B3550'; ctx.beginPath(); ctx.arc(sx + 14, sy - 8, 28, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#D9B98A'; ctx.fillRect(150, 780, 1000, 120); const s = 1 + (day ? 0.025 : -0.015) * Math.sin(q * Math.PI); ctx.save(); ctx.translate(650, 790); ctx.scale(s, s); ctx.fillStyle = day ? '#C99B7A' : '#9C8F84'; rrect(ctx, -260, -230, 520, 230, 60); ctx.fill(); ctx.strokeStyle = 'rgba(40,28,16,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  for (let i = 0; i < 6; i++) { const kk = ((t - t0) * 0.4 + i / 6) % 1; ctx.fillStyle = '#B08A6C'; ctx.save(); ctx.translate(430 + i * 85, 560 + kk * 230); ctx.rotate(kk * 3); ctx.fillRect(-9, -5, 18, 10); ctx.restore(); }
  text(ctx, day ? 'siang ± 45°C → memuai' : 'malam ± 5°C → menyusut', 650, 860, fS(26, 700), day ? RED : BLU, 'center');
}
function stSalt(ctx, t, t0) {
  const k = clamp((t - t0) / 3.5); const wc = 18 + 50 * ease(k); splitRock(ctx, 650, 420, 900, 300, 1000, wc, 330, '#C7B89E'); speckle(ctx, 300, 420, 700, 480, 9, 60);
  for (let i = 0; i < 14; i++) { const kk = clamp(k * 1.6 - i * 0.06); if (kk <= 0) continue; const y = 440 + i * 22, fw = wc * (1 - (y - 420) / 330); const s = Math.min(fw * 0.9, 22) * kk; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#9DB3C4'; ctx.lineWidth = 2; ctx.fillRect(650 - s / 2 + (i % 2 ? 4 : -4), y - s / 2, s, s); ctx.strokeRect(650 - s / 2 + (i % 2 ? 4 : -4), y - s / 2, s, s); }
  for (let i = 0; i < 16; i++) { const ph = ((t * 0.5 + i / 16) % 1); ctx.fillStyle = 'rgba(79,149,201,0.6)'; ctx.beginPath(); ctx.arc(200 + rnd(i) * 900, 300 + ph * 140, 4, 0, 7); ctx.fill(); }
  text(ctx, 'kristal garam tumbuh → celah membelah', 650, 960, fS(26, 700), ACC, 'center');
}
function sMekanis(ctx, t) {
  scene(ctx, t, 'mekanis', () => { const a = SC.mekanis[0]; const T = [u(10), u(15), u(17), u(18)]; const st = t < T[1] ? 0 : t < T[2] ? 1 : t < T[3] ? 2 : 3;
    const F = [stFrost, stExfo, stThermal, stSalt]; const t0s = [u(12), u(15), u(17), u(18)]; ctx.save(); ctx.globalAlpha *= pe(t, T[st], 0.5); F[st](ctx, t, t0s[st]); ctx.restore();
    cards(ctx, t, [[u(10), 'FROST WEDGING', 'beku–cair berulang', BLU, 'daerah dingin'], [u(15), 'EKSFOLIASI', 'exfoliation', ACC, 'beban hilang → kubah granit'], [u(17), 'SUHU SIANG–MALAM', 'thermal expansion', RED, 'gurun'], [u(18), 'KRISTAL GARAM', 'salt crystallization', ORG, 'pesisir & gurun']], st);
    show(ctx, t, u(11), u(12) + 0.3, () => popAt(ctx, t, u(11), 650, 340, () => pill(ctx, 'pecah · komposisi TETAP', 0, 0, DARK, 26)));
    show(ctx, t, u(19), 1e9, () => popAt(ctx, t, u(19), 1590, 950, () => pill(ctx, 'Indonesia: hanya di Puncak Jaya', 0, 0, BLU, 24)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Pelapukan mekanis', 'mechanical weathering');
  });
}
// ---------------------------------------------------------------- chemical weathering
function stHidro(ctx, t, t0) { const k = ease(clamp((t - t0 - 0.5) / 3)); const cx = 650, cy = 640;
  for (let i = 0; i < 14; i++) { const ph = ((t * 0.6 + i / 14) % 1); ctx.fillStyle = WAT; ctx.beginPath(); ctx.ellipse(400 + rnd(i) * 500, 300 + ph * 260, 5, 9, 0, 0, 7); ctx.fill(); }
  const A = [[-170, -40], [-40, -150], [170, -100], [190, 70], [40, 150], [-160, 90]].map(([x, y], i) => [cx + x * (1 - 0.15 * k) + Math.sin(i * 2) * 18 * k, cy + y * (1 - 0.35 * k) + 50 * k]);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 2 + 30 * k; ctx.strokeStyle = `rgb(${lerp(226, 236, k)},${lerp(176, 230, k)},${lerp(170, 214, k)})`; poly(ctx, A, `rgb(${lerp(226, 236, k)},${lerp(176, 230, k)},${lerp(170, 214, k)})`, null); ctx.beginPath(); A.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.stroke(); ctx.restore();
  text(ctx, k < 0.5 ? 'FELDSPAR' : 'KAOLINIT (lempung)', cx, cy + 10 + 40 * k, fS(30, 700), DARK, 'center'); text(ctx, 'feldspar + air → mineral lempung', 650, 960, fS(26, 700), WAT, 'center'); }
function stOksi(ctx, t, t0) { const k = ease(clamp((t - t0 - 0.3) / 3));
  ctx.fillStyle = `rgb(${lerp(150, 176, k)},${lerp(140, 84, k)},${lerp(130, 52, k)})`; ctx.fillRect(150, 780, 1000, 160); text(ctx, 'tanah', 180, 820, fM(18, 700), '#fff');
  ctx.fillStyle = '#8F8A84'; rrect(ctx, 330, 430, 640, 330, 40); ctx.fill(); for (let i = 0; i < 70; i++) { const x = 360 + rnd(i) * 580, y = 450 + rnd(i + 30) * 290; const r = 6 + 10 * k * rnd(i + 3); ctx.fillStyle = k > rnd(i + 8) ? `rgba(190,90,40,0.85)` : '#3A3634'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  text(ctx, 'mineral besi berkarat → tanah merah', 650, 980, fS(26, 700), RED, 'center'); }
function stKarbo(ctx, t, t0) { const k = ease(clamp((t - t0 - 0.3) / 4));
  ctx.fillStyle = LIME; ctx.fillRect(150, 400, 1000, 540); ctx.strokeStyle = 'rgba(120,100,70,0.35)'; ctx.lineWidth = 2; for (let y = 470; y < 940; y += 70) { ctx.beginPath(); ctx.moveTo(150, y); ctx.lineTo(1150, y); ctx.stroke(); }
  ctx.fillStyle = D.bg; ctx.beginPath(); ctx.moveTo(500, 400); ctx.quadraticCurveTo(650, 400 + 160 * k, 800, 400); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#3A3026'; ctx.beginPath(); ctx.ellipse(650, 720, 260 * k, 90 * k, 0, 0, 7); ctx.fill(); if (k > 0.3) { ctx.strokeStyle = WAT; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(650 - 240 * k, 770); ctx.lineTo(650 + 240 * k, 770); ctx.stroke(); }
  for (let i = 0; i < 14; i++) { const ph = ((t * 0.6 + i / 14) % 1); ctx.fillStyle = WAT; ctx.beginPath(); ctx.ellipse(300 + rnd(i) * 700, 290 + ph * 110, 5, 9, 0, 0, 7); ctx.fill(); }
  text(ctx, 'H₂O + CO₂', 1000, 320, fM(22, 700), BLU); if (k > 0.4) { tag(ctx, 'dolina', 650, 440, ACC, { size: 20, align: 'center' }); tag(ctx, 'gua · sungai bawah tanah', 650, 850, DARK, { size: 20, align: 'center' }); } text(ctx, 'batu gamping (CaCO₃) larut', 650, 985, fS(26, 700), ACC, 'center'); }
function sKimia(ctx, t, t0x) {
  scene(ctx, t, 'kimia', () => { const a = SC.kimia[0]; const T = [u(20), u(23), u(24)]; const st = t < T[1] ? 0 : t < T[2] ? 1 : 2; const F = [stHidro, stOksi, stKarbo]; const t0s = [u(22), u(23), u(24)];
    ctx.save(); ctx.globalAlpha *= pe(t, T[st], 0.5); F[st](ctx, t, t0s[st]); ctx.restore();
    cards(ctx, t, [[u(22), 'HIDROLISIS', 'hydrolysis', WAT, 'feldspar → kaolinit'], [u(23), 'OKSIDASI', 'oxidation', RED, 'besi berkarat · tanah merah'], [u(24), 'KARBONASI', 'carbonation · pelarutan', ACC, 'gamping larut → karst']], st);
    show(ctx, t, u(21), u(22) + 0.3, () => popAt(ctx, t, u(21), 1590, 860, () => pill(ctx, 'komposisi mineral BERUBAH', 0, 0, PUR, 26)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Pelapukan kimia', 'chemical weathering');
  });
}
function sKarst(ctx, t) {
  scene(ctx, t, 'karst', () => { const a = SC.karst[0], b = SC.karst[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SS, 110.62, -8.05, 0, lerp(9, 6.5, k), lerp(170, 150, k), lerp(55, 38, k)); G3.renderSet(ctx, SS, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GUNUNG SEWU · SELATAN JAWA', 'Ribuan bukit kerucut karst');
    [['bukit kerucut karst', 0.5, ACC], ['gua', 1.6, DARK], ['dolina', 2.6, BLU], ['sungai bawah tanah', 3.6, WAT]].forEach(([s, d, c], i) => show(ctx, t, a + d, 1e9, () => popAt(ctx, t, a + d, 1600, 760 + i * 70, () => pill(ctx, s, 0, 0, c, 26))));
  }, { bg: false });
}
// ---------------------------------------------------------------- biological weathering
function sBiologis(ctx, t) {
  scene(ctx, t, 'biologis', () => { const a = SC.biologis[0]; const k = ease(clamp((t - u(27)) / 3.5));
    const wc = 10 + 60 * k; splitRock(ctx, 560, 520, 940, 200, 920, wc, 330, '#ADA497'); speckle(ctx, 200, 520, 720, 420, 4, 90);
    // tree + root growing into the crack
    ctx.fillStyle = '#6B4E2E'; ctx.fillRect(540, 340, 40, 180); ctx.fillStyle = '#3F7A3E'; ctx.beginPath(); ctx.arc(560, 330, 110, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(480, 370, 70, 0, 7); ctx.arc(650, 370, 70, 0, 7); ctx.fill();
    const rl = 0.1 + 0.9 * k; ctx.strokeStyle = '#6B4E2E'; ctx.lineCap = 'round'; ctx.lineWidth = 8 + 18 * k; ctx.beginPath(); ctx.moveTo(560, 520); for (let i = 0; i <= 30 * rl; i++) { const y = 520 + i * 11; ctx.lineTo(560 + Math.sin(i * 0.7) * 4, y); } ctx.stroke(); ctx.lineWidth = 6; [[-1, 0.3], [1, 0.5], [-1, 0.7]].forEach(([s, f]) => { if (rl < f) return; const y = 520 + f * 330; ctx.beginPath(); ctx.moveTo(560, y); ctx.quadraticCurveTo(560 + s * 30, y + 20, 560 + s * 60 * (rl - f + 0.3), y + 50); ctx.stroke(); });
    show(ctx, t, u(27), 1e9, () => { arrow(ctx, 530, 760, 430, 760, ORG, 6, 16); arrow(ctx, 590, 760, 690, 760, ORG, 6, 16); tag(ctx, 'akar membelah', 560, 990, ORG, { size: 22, align: 'center' }); });
    const kl = clamp((t - u(28)) / 3); if (kl > 0) for (let i = 0; i < 18; i++) { const r = (10 + rnd(i) * 22) * clamp(kl * 2 - i * 0.05); if (r <= 0) continue; ctx.fillStyle = i % 2 ? 'rgba(196,190,80,0.85)' : 'rgba(150,170,90,0.85)'; ctx.beginPath(); ctx.arc(230 + rnd(i + 3) * 280, 560 + rnd(i + 7) * 330, r, 0, 7); ctx.fill(); }
    show(ctx, t, u(28), 1e9, () => tag(ctx, 'lumut kerak · asam organik', 360, 490, GRN, { size: 20, align: 'center' }));
    show(ctx, t, u(29), 1e9, () => { ctx.fillStyle = '#4A3A2A'; [[800, 900], [860, 870], [760, 860]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 22, 14, 0, 0, 7); ctx.fill(); }); tag(ctx, 'hewan penggali', 810, 820, DARK, { size: 20, align: 'center' }); });
    // temple wall
    const kw = pe(t, u(30), 0.6); if (kw > 0) { const X = 1080, Y = 300, Wd = 780, Hd = 640; ctx.save(); ctx.globalAlpha *= kw; panel(ctx, X - 10, Y - 10, Wd + 20, Hd + 20, { acc: GRN }); ctx.save(); rrect(ctx, X, Y, Wd, Hd, 8); ctx.clip(); ctx.fillStyle = '#6F6A62'; ctx.fillRect(X, Y, Wd, Hd);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const bx = X + c * 140 - (r % 2) * 70, by = Y + r * 80; ctx.fillStyle = `rgb(${120 + rnd(r * 9 + c) * 25},${114 + rnd(r * 9 + c) * 20},${104 + rnd(r * 9 + c) * 15})`; ctx.fillRect(bx + 3, by + 3, 134, 74); }
      const km = clamp((t - u(30)) / 4); for (let i = 0; i < 60; i++) { if (rnd(i + 50) > km) continue; ctx.fillStyle = i % 3 ? 'rgba(70,120,50,0.8)' : 'rgba(130,150,60,0.8)'; ctx.beginPath(); ctx.arc(X + rnd(i) * Wd, Y + 200 + rnd(i + 17) * 440, 8 + rnd(i + 2) * 22, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#5A4128'; ctx.lineWidth = 9; ctx.lineCap = 'round'; const kr = ease(clamp((t - u(30) - 0.5) / 3)); ctx.beginPath(); ctx.moveTo(X + 520, Y); for (let i = 0; i <= 40 * kr; i++) ctx.lineTo(X + 520 + Math.sin(i * 0.4) * 30 - i * 4, Y + i * 15); ctx.stroke();
      ctx.restore(); text(ctx, 'dinding candi · lumut dan akar', X + 20, Y + Hd - 20, fS(24, 700), '#fff'); ctx.restore(); show(ctx, t, u(31), 1e9, () => popAt(ctx, t, u(31), X + Wd / 2, Y + 60, () => pill(ctx, 'perlahan rapuh & mengelupas', 0, 0, ACC, 24))); }
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Pelapukan biologis', 'biological weathering');
  });
}
// ---------------------------------------------------------------- Bowen / Goldich
const BOW = [['Olivin', 520, 340], ['Piroksen', 520, 450], ['Amfibol', 520, 560], ['Biotit', 520, 670], ['Plagioklas Ca', 1000, 340], ['Plagioklas Na', 1000, 600], ['K-feldspar', 760, 760], ['Muskovit', 760, 860], ['Kuarsa', 760, 960]];
function sGoldich(ctx, t) {
  scene(ctx, t, 'goldich', () => { const a = SC.goldich[0];
    const kb = clamp((t - u(33)) / 2.5); ctx.strokeStyle = 'rgba(42,36,24,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(520, 360); ctx.lineTo(520, 670); ctx.lineTo(760, 760); ctx.moveTo(1000, 360); ctx.lineTo(1000, 600); ctx.lineTo(760, 760); ctx.lineTo(760, 960); ctx.stroke();
    BOW.forEach(([s, x, y], i) => { const q = clamp(kb * 2.2 - i * 0.12); if (q <= 0) return; const st = (y - 340) / 620; const decay = clamp((t - u(34) - 0.5 - (1 - st) * 0.2) / 3) * (1 - st); ctx.save(); ctx.globalAlpha *= q * (1 - 0.6 * decay); const c = s === 'Kuarsa' ? GRN : st < 0.4 ? RED : st < 0.7 ? ORG : SUN; pill(ctx, s, x, y, c, 26); ctx.restore(); });
    show(ctx, t, u(33), 1e9, () => { ctx.save(); const g = ctx.createLinearGradient(0, 340, 0, 960); g.addColorStop(0, RED); g.addColorStop(0.6, SUN); g.addColorStop(1, GRN); ctx.fillStyle = g; rrect(ctx, 1190, 330, 26, 640, 13); ctx.fill(); ctx.restore(); text(ctx, 'suhu tinggi', 1230, 352, fM(18, 700), RED); text(ctx, 'suhu rendah', 1230, 970, fM(18, 700), GRN); });
    show(ctx, t, u(34), 1e9, () => { panel(ctx, 1400, 330, 450, 260, { acc: RED }); text(ctx, 'PALING MUDAH LAPUK', 1426, 384, fS(28, 700), RED); text(ctx, 'mengkristal paling awal', 1426, 420, fF(22), PUR); text(ctx, 'paling tak stabil di permukaan', 1426, 460, fM(16, 700), D.muted); });
    show(ctx, t, u(35), 1e9, () => { panel(ctx, 1400, 700, 450, 260, { acc: GRN }); text(ctx, 'PALING TAHAN LAPUK', 1426, 754, fS(28, 700), GRN); text(ctx, 'kuarsa · terbentuk terakhir', 1426, 790, fF(22), PUR); text(ctx, 'tersisa sebagai pasir', 1426, 830, fM(16, 700), D.muted); });
    show(ctx, t, u(36), 1e9, () => popAt(ctx, t, u(36), 1615, 645, () => pill(ctx, 'PRINSIP GOLDICH', 0, 0, PUR, 30)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Mineral mana yang paling cepat lapuk?', null);
  });
}
// ---------------------------------------------------------------- controls + corestones
function corestones(ctx, t, k, wash, { x = 160, y = 360, w = 900, h = 560 } = {}) {
  const nx = 4, ny = 3, cw = w / nx, ch = h / ny;
  ctx.save(); ctx.globalAlpha *= 1 - 0.85 * wash; ctx.fillStyle = SOIL; ctx.fillRect(x, y + (h - ch) * wash, w, h - (h - ch) * wash); ctx.restore();
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const cx = x + (i + 0.5) * cw, cy = y + (j + 0.5) * ch; const sh = 1 - 0.18 * k - 0.05 * (ny - j) * k; const ww = cw * sh, hh = ch * sh; const rr = Math.min(ww, hh) / 2 * ease(k); const yy = cy; ctx.save(); if (j < ny - 1) ctx.globalAlpha *= 1 - wash; ctx.fillStyle = GRA; rrect(ctx, cx - ww / 2, yy - hh / 2, ww, hh, Math.max(4, rr)); ctx.fill(); ctx.strokeStyle = 'rgba(40,28,16,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  if (k < 0.3) { ctx.strokeStyle = WAT; ctx.lineWidth = 6 * (1 - k / 0.3) + 2; for (let i = 1; i < nx; i++) { ctx.beginPath(); ctx.moveTo(x + i * cw, y); ctx.lineTo(x + i * cw, y + h); ctx.stroke(); } for (let j = 1; j < ny; j++) { ctx.beginPath(); ctx.moveTo(x, y + j * ch); ctx.lineTo(x + w, y + j * ch); ctx.stroke(); } }
}
function sKendali(ctx, t) {
  scene(ctx, t, 'kendali', () => { const a = SC.kendali[0];
    ['iklim', 'jenis batuan', 'struktur (kekar)', 'topografi', 'vegetasi'].forEach((s, i) => show(ctx, t, u(37) + i * 0.45, 1e9, () => popAt(ctx, t, u(37) + i * 0.45, 220 + i * 260, 290, () => pill(ctx, s, 0, 0, i === 2 ? RED : ACC, 24))));
    const kj = pe(t, u(38), 0.6); if (kj > 0) { ctx.save(); ctx.globalAlpha *= kj; const k = ease(clamp((t - tw('melapukkan', u(40))) / 4)), wash = ease(clamp((t - u(41) + 1.2) / 2.5)); ctx.fillStyle = '#C9B48A'; ctx.fillRect(140, 920, 940, 80); corestones(ctx, t, t < u(40) ? 0 : k, t < u(40) ? 0 : wash); if (t < u(40)) tag(ctx, 'air meresap lewat kekar', 610, 360, BLU, { size: 22, align: 'center' }); else tag(ctx, k < 0.8 ? 'sudut lapuk lebih cepat → membulat' : 'bongkah granit seperti di Belitung', 610, 360, ACC, { size: 22, align: 'center' }); ctx.restore(); }
    const kr = pe(t, u(41), 0.6); if (kr > 0) { ctx.save(); ctx.globalAlpha *= kr; panel(ctx, 1160, 350, 700, 640, { acc: SOIL }); text(ctx, 'TEBAL REGOLIT', 1186, 400, fS(28, 700), SOIL); text(ctx, 'regolith', 1186, 436, fF(22), PUR); [['tropis lembap', 0.9, '#A35A35'], ['gurun', 0.12, '#D8B67C'], ['kutub', 0.08, '#B9C6CC']].forEach(([s, f, c], i) => { const x = 1220 + i * 210, y0 = 480, hh = 400 * f * ease(clamp((t - u(41)) / 1.6)); ctx.fillStyle = GRA2; ctx.fillRect(x, y0, 150, 420); ctx.fillStyle = c; ctx.fillRect(x, y0, 150, hh); text(ctx, s, x + 75, y0 + 460, fM(17, 700), DARK, 'center'); }); text(ctx, 'puluhan', 1295, 700, fS(24, 700), '#fff', 'center'); text(ctx, 'meter', 1295, 730, fS(24, 700), '#fff', 'center'); ctx.restore(); }
    show(ctx, t, u(42), 1e9, () => popAt(ctx, t, u(42), 1510, 300, () => pill(ctx, 'diagram Peltier → Modul 4', 0, 0, PUR, 22)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Pengendali pelapukan', null);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k === 0) boulders(ctx, 120, 120, 1680, 840, 0, 1);
  else if (k === 1) { ctx.save(); ctx.translate(300, 40); stFrost(ctx, 3.7, 0); ctx.restore(); }
  else { ctx.save(); ctx.translate(300, 40); corestones(ctx, 0, 1, 0.8); ctx.restore(); } }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-23', title: 'Pelapukan', sub: 'pelapukan vs erosi · mekanis: frost wedging, eksfoliasi, suhu, garam · kimia: hidrolisis, oksidasi, karbonasi · biologis · prinsip Goldich · regolit tropis', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 6 · Pelapukan, lereng, dan tanah', next: 'B05-24 · Gerakan Massa',
  gl: (t) => ['hook', 'karst'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['definisi', 6], ['mekanis', 10], ['kimia', 20], ['karst', 25], ['biologis', 26], ['goldich', 32], ['kendali', 37], ['soal', 43], ['jebakan', 52], ['ringkas', 61], ['outro', 67]],
  TERMS: [['Pelapukan', 'weathering', '', 6], ['Pelapukan mekanis', 'mechanical weathering', '', 10], ['Frost wedging', 'beku–cair di celah', '', 14], ['Eksfoliasi', 'exfoliation', '', 16], ['Pelapukan kimia', 'chemical weathering', '', 20], ['Pelapukan biologis', 'biological weathering', '', 26], ['Regolit', 'regolith', '', 41]],
  soal: {
    q: 'Granit tersusun atas kuarsa, feldspar, dan biotit. Setelah granit di Belitung mengalami pelapukan kimia selama jutaan tahun di iklim tropis basah, mineral apa yang paling banyak tersisa sebagai pasir putih di pantainya?',
    opts: ['Olivin', 'Piroksen', 'Biotit', 'Feldspar', 'Kuarsa'], ans: 4, optFs: 28,
    ansT: () => u(48),
    steps: () => [[u(49), 'feldspar → lempung · biotit teroksidasi', 1, 26], [u(50), 'kuarsa paling akhir di deret Bowen → paling tahan', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(54), 'Karbonasi termasuk pelapukan mekanis', 'Karbonasi melarutkan kalsit → pelapukan KIMIA', u(55)], [u(58), 'Pelapukan ikut membawa material ke hilir', 'Pelapukan di tempat; yang memindahkan erosi & gerakan massa', u(59)]] },
  ringkas: { items: () => [[u(62), 'Pelapukan: batuan hancur di tempat, tanpa dipindahkan'], [u(63), 'Mekanis: frost wedging, eksfoliasi, suhu, garam'], [u(64), 'Kimia: hidrolisis, oksidasi, karbonasi'], [u(65), 'Biologis: akar, lumut kerak, hewan'], [u(66), 'Tropis lembap: kimia dominan; kuarsa paling tahan']] },
  scenes: { hero: sHero, hook: sHook, definisi: sDefinisi, mekanis: sMekanis, kimia: sKimia, karst: sKarst, biologis: sBiologis, goldich: sGoldich, kendali: sKendali },
  async init() {
    await G3.initGL({ exposure: 0.85 });
    const Lb = await EA.loadEarth('belitung'); SB = EA.earthSet(Lb, { exag: 4, sunEl: 35, sunAz: 120, fogNear: 30, fogFar: 110, exposure: 1.05 });
    const Ls = await EA.loadEarth('sewu'); SS = EA.earthSet(Ls, { exag: 5, sunEl: 28, sunAz: 110, fogNear: 30, fogFar: 110, exposure: 1.05 }); },
});
