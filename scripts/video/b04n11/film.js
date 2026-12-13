// B04-11 · Perubahan Global dan Perjanjian Lingkungan · OSNGEO.id — Bab 4 (kit4): Mauna Loa (3-D) & kurva Keeling, penipisan ozon & Protokol Montreal, batas planet, UNFCCC–Kyoto–Paris, Ramsar/CITES/Basel/Minamata/CBD, UU 32/2009 & AMDAL.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 332.2;
const ACC = '#2E5E9A', RED = '#C8452B', GRN = '#2F8A55', DARK = '#1C2A30', SUN = '#E9A520', UV = '#7A4FB0', OZ = '#5FB0C0';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
const co2 = (y) => { const d = y - 1958; return 315 + 0.8 * d + 0.0125 * d * d + 3 * Math.cos(2 * Math.PI * ((y % 1) - 0.37)); };
function keeling(ctx, x0, y0, w, h, p, { y1 = 2025, lo = 305, hi = 430, axes = true, col = RED, lw = 2 } = {}) {
  const X = (y) => x0 + (y - 1958) / (y1 - 1958) * w, Y = (v) => y0 + h - (v - lo) / (hi - lo) * h;
  if (axes) { ctx.strokeStyle = D.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + h); ctx.lineTo(x0 + w, y0 + h); ctx.stroke(); for (const v of [320, 360, 400]) { ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(x0, Y(v), w, 1); text(ctx, String(v), x0 - 10, Y(v) + 6, fM(16, 700), D.muted, 'right'); } for (const y of [1960, 1980, 2000, 2020]) text(ctx, String(y), X(y), y0 + h + 28, fM(16, 700), D.muted, 'center'); }
  const ye = 1958 + (y1 - 1958) * p; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let y = 1958; y <= ye; y += 1 / 12) { const x = X(y), v = Y(co2(y)); y === 1958 ? ctx.moveTo(x, v) : ctx.lineTo(x, v); } ctx.stroke(); return { X, Y }; }
// ---------------------------------------------------------------- hook: Mauna Loa (3-D)
const ML = [-155.59, 19.5], OBS = [-155.576, 19.536];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, ML[0], ML[1], 0, lerp(70, 54, k), lerp(-150, -115, k), lerp(34, 28, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'MAUNA LOA · HAWAII', 'Charles David Keeling · 1958');
    const [ox, oy, ok] = scr(OBS[0], OBS[1], 0.05); if (ok) pop(ctx, t, a + 1.2, ox, oy, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ox, oy, 10, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - 70); ctx.stroke(); tag(ctx, 'observatorium · 3.400 m', ox + 12, oy - 70, DARK, { size: 20 }); });
    show(ctx, t, u(1), 1e9, () => { const x0 = W - 640, y0 = 260, w = 580, h = 420; panel(ctx, x0, y0, w, h, { acc: RED }); text(ctx, 'CO₂ (ppm)', x0 + 28, y0 + 44, fM(18, 700), RED); const p = t < u(2) ? 0.02 : clamp((t - u(2)) / 3); keeling(ctx, x0 + 80, y0 + 80, w - 120, h - 150, Math.max(0.02, p));
      text(ctx, '315', x0 + 100, y0 + h - 100, fS(30, 700), D.fg); show(ctx, t, u(2), 1e9, () => text(ctx, '> 420', x0 + w - 40, y0 + 120, fS(36, 700), RED, 'right')); });
    show(ctx, t, u(3), 1e9, () => pill(ctx, 'naik · tapi bergerigi', W - 350, 740, ACC, 30));
  }, { bg: false });
}
// ---------------------------------------------------------------- the Keeling curve
function sKeeling(ctx, t) {
  scene(ctx, t, 'keeling', () => { const a = SC.keeling[0];
    headline(ctx, 'Kurva Keeling', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(Keeling', u(7)), 1e9, () => text(ctx, 'Keeling curve', 560, 150, fF(36), ACC));
    const x0 = 140, y0 = 260, w = 1100, h = 680; panel(ctx, x0, y0, w, h, {}); text(ctx, 'CO₂ MAUNA LOA (ppm)', x0 + 30, y0 + 50, fM(18, 700), RED);
    const K = keeling(ctx, x0 + 110, y0 + 90, w - 170, h - 190, pe(t, a + 0.3, 3));
    show(ctx, t, u(8), 1e9, () => { ctx.strokeStyle = DARK; ctx.lineWidth = 5; ctx.setLineDash([16, 10]); ctx.beginPath(); for (let y = 1958; y <= 2025; y += 0.5) { const d = y - 1958; const v = 315 + 0.8 * d + 0.0125 * d * d; y === 1958 ? ctx.moveTo(K.X(y), K.Y(v)) : ctx.lineTo(K.X(y), K.Y(v)); } ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'tren: bahan bakar fosil + deforestasi', x0 + 140, y0 + 140, DARK, { size: 20 }); });
    // zoom inset: two years
    show(ctx, t, u(9), 1e9, () => { const zx = x0 + 600, zy = y0 + 380, zw = 440, zh = 190; panel(ctx, zx, zy, zw, zh, { acc: GRN }); const X = (f) => zx + 30 + f / 2 * (zw - 60), Y = (v) => zy + zh / 2 - v * 18; ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); for (let f = 0; f <= 2; f += 0.02) { const v = 3 * Math.cos(2 * Math.PI * (f - 0.37)); f === 0 ? ctx.moveTo(X(f), Y(v)) : ctx.lineTo(X(f), Y(v)); } ctx.stroke(); text(ctx, 'dua tahun', zx + 20, zy + 26, fM(14, 700), D.muted);
      show(ctx, t, u(10), 1e9, () => { const xm = X(0.75); ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(xm, Y(3 * Math.cos(2 * Math.PI * 0.38)), 9, 0, 7); ctx.fill(); text(ctx, 'musim panas utara ↓', xm, zy + zh - 12, fM(15, 700), GRN, 'center'); });
      show(ctx, t, u(11), 1e9, () => { const xm = X(1.37); ctx.fillStyle = '#8A6A48'; ctx.beginPath(); ctx.arc(xm, Y(3), 9, 0, 7); ctx.fill(); text(ctx, 'musim dingin ↑', xm, zy + 48, fM(15, 700), '#8A6A48', 'center'); }); });
    show(ctx, t, u(9), 1e9, () => { const x1 = 1280, y1 = 260; panel(ctx, x1, y1, 500, 330, { acc: GRN }); text(ctx, 'KENAPA BERGERIGI?', x1 + 28, y1 + 46, fM(18, 700), GRN); text(ctx, 'belahan bumi utara:', x1 + 28, y1 + 110, fS(28, 700), D.fg); text(ctx, 'daratan & hutan lebih luas', x1 + 28, y1 + 152, fS(28, 700), D.fg);
      const cx = x1 + 250, cy = y1 + 250; ctx.fillStyle = '#9DC3DC'; ctx.beginPath(); ctx.arc(cx, cy, 60, 0, 7); ctx.fill(); ctx.fillStyle = '#7FB03A'; ctx.beginPath(); ctx.arc(cx, cy, 60, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.fillStyle = '#9DC3DC'; ctx.fillRect(cx - 60, cy - 6, 120, 6); });
    show(ctx, t, u(10), 1e9, () => { const x1 = 1280, y1 = 620; panel(ctx, x1, y1, 500, 150, { acc: GRN }); text(ctx, 'MUSIM PANAS', x1 + 28, y1 + 44, fM(18, 700), GRN); text(ctx, 'fotosintesis → CO₂ turun', x1 + 28, y1 + 108, fS(28, 700), D.fg); R.tree(ctx, x1 + 440, y1 + 80, 70, GRN); });
    show(ctx, t, u(11), 1e9, () => { const x1 = 1280, y1 = 790; panel(ctx, x1, y1, 500, 150, { acc: '#8A6A48' }); text(ctx, 'MUSIM DINGIN', x1 + 28, y1 + 44, fM(18, 700), '#8A6A48'); text(ctx, 'daun terurai → CO₂ naik', x1 + 28, y1 + 108, fS(28, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- ozone depletion & Montreal
function sOzon(ctx, t) {
  scene(ctx, t, 'ozon', () => { const a = SC.ozon[0];
    headline(ctx, 'Penipisan ozon', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 760, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#1E2E54'); g.addColorStop(1, '#BFD8EA'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = 'rgba(95,176,192,0.6)'; ctx.fillRect(x0, y0 + 140, w, 60); text(ctx, 'O₃ · STRATOSFER', x0 + w - 24, y0 + 130, fM(18, 700), '#fff', 'right'); if (0) text(ctx, '', 0, 0, fM(18, 700), '#fff');
    show(ctx, t, u(13), 1e9, () => { ctx.fillStyle = '#E8E8E8'; rrect(ctx, x0 + 80, y0 + h - 200, 110, 170, 10); ctx.fill(); ctx.fillStyle = '#B9C2C6'; ctx.fillRect(x0 + 92, y0 + h - 130, 86, 4); rrect(ctx, x0 + 260, y0 + h - 120, 160, 70, 10); ctx.fillStyle = '#E8E8E8'; ctx.fill(); ctx.fillStyle = '#C8452B'; rrect(ctx, x0 + 500, y0 + h - 170, 50, 130, 10); ctx.fill(); text(ctx, 'kulkas · AC · aerosol', x0 + 80, y0 + h - 220, fM(18, 700), DARK);
      for (let i = 0; i < 10; i++) { const ph = (t * 0.18 + i / 10) % 1; text(ctx, 'CFC', x0 + 100 + hash01(i) * 520, lerp(y0 + h - 240, y0 + 210, ph), fS(22, 700), `rgba(28,42,48,${1 - ph * 0.4})`); }
      show(ctx, t, tw('klorinnya', u(13)), 1e9, () => { for (let i = 0; i < 6; i++) { const x = x0 + 100 + i * 110; pop(ctx, t, tw('klorinnya', u(13)) + i * 0.2, x, y0 + 170, () => { text(ctx, 'Cl', x, y0 + 176, fS(26, 700), RED, 'center'); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y0 + 168, 26, 0, 7); ctx.stroke(); }); } }); });
    ctx.restore();
    // timeline
    const T = [[1985, 'lubang ozon Antartika', 14, UV], [1987, 'Protokol Montreal', 15, GRN], [2066, 'pulih (± 2060-an)', 18, ACC]];
    show(ctx, t, u(14), 1e9, () => { const x1 = 940, y1 = 260; panel(ctx, x1, y1, 840, 330, {}); text(ctx, 'LINIMASA', x1 + 28, y1 + 46, fM(18, 700), ACC); ctx.strokeStyle = D.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1 + 60, y1 + 90); ctx.lineTo(x1 + 60, y1 + 290); ctx.stroke();
      T.forEach(([y, s, k, col], i) => show(ctx, t, u(k), 1e9, () => { const yy = y1 + 110 + i * 85; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x1 + 60, yy, 13, 0, 7); ctx.fill(); text(ctx, y === 2066 ? '2060-an' : String(y), x1 + 100, yy + 12, fS(34, 700), col); text(ctx, s, x1 + 290, yy + 11, fS(30, 700), D.fg); })); });
    show(ctx, t, u(16), 1e9, () => { const x1 = 940, y1 = 620; panel(ctx, x1, y1, 840, 140, { acc: GRN }); text(ctx, 'perjanjian lingkungan paling berhasil', x1 + 28, y1 + 84, fS(34, 700), GRN); });
    show(ctx, t, u(17), 1e9, () => { const x1 = 940, y1 = 790; panel(ctx, x1, y1, 840, 150, { acc: SUN }); text(ctx, 'PULIH LAMBAT', x1 + 28, y1 + 46, fM(18, 700), '#B07A10'); text(ctx, 'CFC bertahan puluhan – > 100 tahun', x1 + 28, y1 + 110, fS(32, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- planetary boundaries
const PB = [['perubahan iklim', 1.6], ['integritas biosfer', 2.6], ['nitrogen & fosfor', 2.3], ['perubahan lahan', 1.4], ['air tawar', 1.5], ['entitas baru', 2.0], ['pengasaman laut', 1.08], ['aerosol', 0.8], ['ozon', 0.45]];
function sBatas(ctx, t) {
  scene(ctx, t, 'batas', () => { const a = SC.batas[0];
    headline(ctx, 'Batas planet', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(planetary', u(19)), 1e9, () => text(ctx, 'planetary boundaries · Rockström 2009', 520, 150, fF(34), ACC));
    const cx = 640, cy = 600, r0 = 200; panel(ctx, 140, 260, 1000, 680, {}); text(ctx, 'ILUSTRASI · KAJIAN TERBARU', 170, 920, fM(18, 700), D.muted);
    const grow = pe(t, u(20), 2), crossK = pe(t, u(22), 1.5);
    PB.forEach(([nm, v], i) => { const a0 = -Math.PI / 2 + i * 2 * Math.PI / 9 + 0.03, a1 = a0 + 2 * Math.PI / 9 - 0.06; const rr = r0 * Math.min(v, 1.45) * grow; const over = v > 1; ctx.fillStyle = over ? `rgba(200,69,43,${0.35 + 0.5 * crossK})` : 'rgba(47,138,85,0.75)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, Math.max(4, rr), a0, a1); ctx.closePath(); ctx.fill();
      show(ctx, t, u(20) + i * 0.35, 1e9, () => { const am = (a0 + a1) / 2, lx = cx + Math.cos(am) * (r0 * 1.62), ly = cy + Math.sin(am) * (r0 * 1.6); text(ctx, nm, lx, ly + 8, fS(20, 700), over && crossK > 0.5 ? RED : D.fg, Math.cos(am) > 0.2 ? 'left' : Math.cos(am) < -0.2 ? 'right' : 'center'); }); });
    ctx.strokeStyle = GRN; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(cx, cy, r0, 0, 7); ctx.stroke(); ctx.setLineDash([]); show(ctx, t, u(21), 1e9, () => tag(ctx, 'ruang aman', cx + 60, cy - r0 - 6, GRN, { size: 18 }));
    show(ctx, t, u(20), 1e9, () => { const x1 = 1180, y1 = 260; panel(ctx, x1, y1, 600, 200, { acc: ACC }); text(ctx, '9 BATAS', x1 + 28, y1 + 46, fM(18, 700), ACC); text(ctx, 'ambang aman sistem bumi', x1 + 28, y1 + 120, fS(32, 700), D.fg); });
    show(ctx, t, u(21), 1e9, () => { const x1 = 1180, y1 = 490; panel(ctx, x1, y1, 600, 200, { acc: RED }); text(ctx, 'DILAMPAUI', x1 + 28, y1 + 46, fM(18, 700), RED); text(ctx, 'berubah tak terkendali', x1 + 28, y1 + 120, fS(32, 700), D.fg); });
    show(ctx, t, u(22), 1e9, () => { const x1 = 1180, y1 = 720; panel(ctx, x1, y1, 600, 220, { acc: GRN }); text(ctx, '> separuh terlampaui', x1 + 28, y1 + 80, fS(34, 700), RED); text(ctx, 'ozon: masih aman', x1 + 28, y1 + 150, fS(34, 700), GRN); });
  });
}
// ---------------------------------------------------------------- climate treaties
function sIklim(ctx, t) {
  scene(ctx, t, 'iklim', () => { const a = SC.iklim[0];
    headline(ctx, 'Perjanjian iklim', 140, 150, 60, D.fg, t, a + 0.1);
    const C = [['UNFCCC', '1992', 'Konvensi Kerangka Kerja PBB tentang Perubahan Iklim', 'dasar', 23, ACC], ['Protokol Kyoto', '1997', 'wajib turun emisi:', 'hanya negara maju', 24, SUN], ['Perjanjian Paris', '2015', 'semua negara · target sendiri (NDC)', '< 2 °C · upaya 1,5 °C', 25, GRN]];
    C.forEach(([h1, y, s1, s2, k, col], i) => show(ctx, t, u(k) - 0.1, 1e9, () => { const x0 = 140 + i * 556, y0 = 300; panel(ctx, x0, y0, 528, 560, { acc: col }); text(ctx, y, x0 + 30, y0 + 90, fS(64, 700), col); text(ctx, h1, x0 + 30, y0 + 170, fS(40, 700), DARK);
      const L = s1.length > 30 ? [s1.slice(0, s1.indexOf(' ', 24)), s1.slice(s1.indexOf(' ', 24) + 1)] : [s1]; L.forEach((ln, j) => text(ctx, ln, x0 + 30, y0 + 240 + j * 36, fS(24, 700), D.muted)); text(ctx, s2, x0 + 30, y0 + 340, fS(30, 700), D.fg);
      if (i === 1) { for (let j = 0; j < 6; j++) { const on = j < 2; I.flag(ctx, x0 + 60 + j * 70, y0 + 450, 60, on ? SUN : '#D0CBC0'); } text(ctx, 'maju', x0 + 60, y0 + 520, fM(16, 700), SUN); }
      if (i === 2) { for (let j = 0; j < 6; j++) I.flag(ctx, x0 + 60 + j * 70, y0 + 450, 60, GRN); text(ctx, 'semua negara', x0 + 60, y0 + 520, fM(16, 700), GRN); }
      if (i > 0) { ctx.fillStyle = D.muted; ctx.beginPath(); ctx.moveTo(x0 - 20, y0 + 270); ctx.lineTo(x0 - 6, y0 + 280); ctx.lineTo(x0 - 20, y0 + 290); ctx.fill(); } }));
  });
}
// ---------------------------------------------------------------- other conventions
const CV = [['Ramsar', '1971', 'lahan basah penting', 'Indonesia: TN Berbak, Jambi', 27, '#2E8A7A'], ['CITES', '1973', 'perdagangan satwa & tumbuhan liar', 'terancam punah', 28, '#B0562A'], ['Basel', '1989', 'limbah B3 antarnegara', 'perpindahan lintas batas', 29, RED], ['Minamata', '2013', 'merkuri', '', 30, '#6A4C93'], ['CBD', '1992', 'keanekaragaman hayati', 'Convention on Biological Diversity', 31, GRN]];
function sKonvensi(ctx, t) {
  scene(ctx, t, 'konvensi', () => { const a = SC.konvensi[0];
    headline(ctx, 'Pasangan yang sering ditanya', 140, 150, 60, D.fg, t, a + 0.1);
    CV.forEach(([nm, y, s1, s2, k, col], i) => show(ctx, t, u(k) - 0.1, 1e9, () => { const y0 = 260 + i * 138; panel(ctx, 140, y0, 1640, 122, { acc: col }); text(ctx, nm, 180, y0 + 76, fS(44, 700), col); text(ctx, y, 520, y0 + 76, fM(24, 700), D.muted); text(ctx, '→', 640, y0 + 76, fS(40, 700), D.muted); text(ctx, s1, 720, y0 + 70, fS(36, 700), D.fg); if (s2) text(ctx, s2, 1740, y0 + 72, fF(24), col, 'right'); }));
  });
}
// ---------------------------------------------------------------- UU 32/2009 & AMDAL
const AM = [['Penapisan', 'wajib AMDAL?'], ['Kerangka Acuan', 'KA · ruang lingkup'], ['ANDAL', 'analisis dampak penting'], ['RKL-RPL', 'pengelolaan & pemantauan'], ['Persetujuan', 'lingkungan']];
function sAmdal(ctx, t) {
  scene(ctx, t, 'amdal', () => { const a = SC.amdal[0];
    headline(ctx, 'Di Indonesia: AMDAL', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(32), 1e9, () => { panel(ctx, 140, 260, 1640, 150, { acc: ACC }); text(ctx, 'UU No. 32 Tahun 2009', 170, 330, fS(40, 700), D.fg); text(ctx, 'Perlindungan dan Pengelolaan Lingkungan Hidup', 170, 380, fS(26, 700), D.muted); I.book(ctx, 1680, 335, 90, ACC); });
    show(ctx, t, u(33), 1e9, () => text(ctx, 'AMDAL · analisis mengenai dampak lingkungan · usaha berdampak penting', 140, 470, fM(20, 700), ACC));
    const tt = [tw('penapisan,', u(35)), tw('kerangka', u(35)), tw('ANDAL,', u(35)), tw('RKL-RPL,', u(35)), tw('persetujuan', u(35))];
    AM.forEach(([h1, s], i) => show(ctx, t, tt[i] - 0.1, 1e9, () => { const x0 = 140 + i * 332, y0 = 510; panel(ctx, x0, y0, 300, 230, { acc: i === 3 ? SUN : ACC }); text(ctx, String(i + 1), x0 + 26, y0 + 60, fS(44, 700), i === 3 ? SUN : ACC); text(ctx, h1, x0 + 26, y0 + 130, fS(30, 700), D.fg); text(ctx, s, x0 + 26, y0 + 180, fM(16, 700), D.muted); if (i) { ctx.fillStyle = D.muted; ctx.beginPath(); ctx.moveTo(x0 - 26, y0 + 105); ctx.lineTo(x0 - 8, y0 + 115); ctx.lineTo(x0 - 26, y0 + 125); ctx.fill(); } }));
    show(ctx, t, u(36), 1e9, () => { panel(ctx, 140, 780, 1640, 160, { acc: GRN }); text(ctx, 'dampak lebih kecil →', 170, 875, fS(36, 700), D.fg); text(ctx, 'UKL-UPL', 620, 875, fS(48, 700), GRN); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[-155.59, 19.5, 64, -150, 30], [-155.6, 19.48, 50, -120, 26], [-155.58, 19.52, 72, -180, 36]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-11', title: 'Perubahan Global dan Perjanjian Lingkungan', sub: 'kurva Keeling · ozon & Montreal · batas planet · Kyoto & Paris · Ramsar, CITES, Basel · AMDAL', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 4 · Pesisir dan global', next: 'Teori Penduduk–Lingkungan dan Skenario Masa Depan',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['keeling', 7], ['ozon', 12], ['batas', 19], ['iklim', 23], ['konvensi', 26], ['amdal', 32], ['soal', 37], ['jebakan', 44], ['ringkas', 53], ['outro', 59]],
  TERMS: [['Kurva Keeling', 'Keeling curve', '', 7], ['Penipisan ozon', 'ozone depletion', '', 12], ['Batas planet', 'planetary boundaries', '', 19], ['Kontribusi nasional', 'NDC', '', 25], ['Lahan basah', 'wetland (Ramsar)', '', 27], ['AMDAL', 'environmental impact assessment', '', 33]],
  soal: {
    q: 'Indonesia menetapkan Taman Nasional Berbak sebagai lahan basah penting internasional. Perjanjian yang menjadi dasarnya adalah …',
    opts: ['Konvensi Ramsar', 'CITES', 'Konvensi Basel', 'Protokol Montreal', 'Protokol Kyoto'], ans: 0, optFs: 32,
    ansT: () => u(42),
    steps: () => [[u(42), 'Ramsar: khusus lahan basah', 1, 34], [u(43), 'CITES: satwa · Basel: limbah B3 · Montreal: ozon · Kyoto: gas rumah kaca', 0, 24]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(46), 'Lubang ozon penyebab pemanasan global', 'Ozon: UV masuk · pemanasan: gas rumah kaca', u(48)], [u(50), 'Kyoto = Paris', 'Kyoto: negara maju · Paris: semua negara (NDC)', u(52)]] },
  ringkas: { items: () => [[u(54), 'Kurva Keeling: naik (fosil) · bergerigi (musim tumbuh BBU)'], [u(55), 'Montreal menghentikan CFC · ozon pulih lambat · batas planet sebagian terlampaui'], [u(57), 'Ramsar lahan basah · CITES satwa · Basel B3 · Montreal ozon'], [u(58), 'AMDAL: penapisan → KA → ANDAL → RKL-RPL']] },
  scenes: { hero: sHero, hook: sHook, keeling: sKeeling, ozon: sOzon, batas: sBatas, iklim: sIklim, konvensi: sKonvensi, amdal: sAmdal },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('maunaloa'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.4, sunEl: 34, sunAz: 120, fogNear: 60, fogFar: 200, exposure: 1.05 }); },
});
