// B03-10 · Hutan dan Sumber Daya Air · OSNGEO.id — Bab 3 (kit4): peatland 3-D (Kahayan), deforestation vs degradation, forest hydrology, peat fire, freshwater budget, Falkenmark, Java imbalance, Jakarta subsidence.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as N from './lib/energy.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, cam2, flow, drawOn, pop, tag, topo, leader } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 324.4;
const ACC = '#2E7A4A', FOR = '#2E7A4A', WAT = '#5FA8CF', SEA = '#1F7FA8', RED = '#C8452B', SUN = '#E9A520', DARK = '#1C2A30', STEEL = '#5E6B70', PEAT = '#5A3E28', SOIL = '#B08A5A';
let S = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const MAPX = [94, 142, -11.5, 6.5];
function imap(ctx, t, x, y, w, ext = MAPX) { const h = w * (ext[3] - ext[2]) / (ext[1] - ext[0]); const pr = G.mapProj({ x, y, w, h }, ext); G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 4 }); return pr; }
const arrow = (ctx, x1, y1, x2, y2, col, w = 6) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * 10, y2 + Math.sin(a) * 10); ctx.lineTo(x2 + Math.cos(a + 2.5) * 22, y2 + Math.sin(a + 2.5) * 22); ctx.lineTo(x2 + Math.cos(a - 2.5) * 22, y2 + Math.sin(a - 2.5) * 22); ctx.fill(); };
const flame = (ctx, x, y, s, t, i = 0) => { const f = 1 + 0.15 * Math.sin(t * 9 + i * 2); ctx.save(); ctx.translate(x, y); ctx.scale(f, 1 / f); ctx.fillStyle = '#E8582B'; ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.6, -s * 0.3, s * 0.35, 0); ctx.lineTo(-s * 0.35, 0); ctx.quadraticCurveTo(-s * 0.6, -s * 0.3, 0, -s); ctx.fill(); ctx.fillStyle = '#F6C343'; ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.quadraticCurveTo(s * 0.3, -s * 0.15, s * 0.16, 0); ctx.lineTo(-s * 0.16, 0); ctx.quadraticCurveTo(-s * 0.3, -s * 0.15, 0, -s * 0.55); ctx.fill(); ctx.restore(); };
const rain = (ctx, x0, x1, y0, y1, t, n = 30, col = 'rgba(31,127,168,0.6)') => { ctx.strokeStyle = col; ctx.lineWidth = 2; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, hash01(i, 11)), ph = ((t * 1.4 + hash01(i, 12)) % 1); const y = lerp(y0, y1, ph); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16); ctx.stroke(); } };
// ---------------------------------------------------------------- 3-D hook: peat & smoke
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 114.17, -2.86, 0, lerp(30, 16, k), lerp(-150, -95, k), lerp(52, 34, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    const sk = pe(t, u(0), 1.5) * (1 - pe(t, u(3), 1.5) * 0.6); if (sk > 0) { ctx.save(); ctx.globalAlpha *= sk; [[114.08, -2.90], [114.12, -2.93], [114.25, -2.80], [114.06, -2.84], [114.22, -2.92]].forEach(([lo, la], i) => { const [x, y, ok] = scr(lo, la, 0.02); if (!ok) return; flame(ctx, x, y, 18, t, i); N.puffs(ctx, x, y - 30, 40, t + i, 'rgba(190,185,175,0.75)', 8, 1.2); }); ctx.fillStyle = 'rgba(200,190,170,0.25)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    cap(ctx, t, u(0), 'LAHAN GAMBUT · KALIMANTAN TENGAH', 'Kebakaran hutan dan lahan 2015');
    { const [x, y, ok] = scr(114.19, -2.80, 0.02); if (ok) show(ctx, t, u(0) + 2, 1e9, () => tag(ctx, 'Sungai Kahayan', x + 30, y, SEA, { size: 19 })); }
    { const [x, y, ok] = scr(114.08, -2.93, 0.02); if (ok) show(ctx, t, u(0) + 2.5, 1e9, () => tag(ctx, 'kanal-kanal di gambut', x - 30, y + 60, PEAT, { size: 19, align: 'right' })); }
    show(ctx, t, u(1), u(3), () => { const x0 = W - 640, y0 = 280; panel(ctx, x0, y0, 580, 420, { acc: RED }); text(ctx, 'DAMPAK ASAP', x0 + 30, y0 + 46, fM(20, 700), RED);
      [['sekolah libur', tw('diliburkan,', u(1)), (x, y) => { ctx.fillStyle = STEEL; ctx.fillRect(x - 50, y - 30, 100, 60); ctx.beginPath(); ctx.moveTo(x - 60, y - 30); ctx.lineTo(x, y - 70); ctx.lineTo(x + 60, y - 30); ctx.fill(); N.xmark(ctx, x, y, 60, 1); }], ['penerbangan batal', tw('dibatalkan,', u(1)), (x, y) => { ctx.fillStyle = STEEL; ctx.beginPath(); ctx.ellipse(x, y, 60, 12, -0.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x - 30, y + 40); ctx.lineTo(x + 10, y); ctx.lineTo(x - 30, y - 40); ctx.fill(); N.xmark(ctx, x, y, 60, 1); }], ['sampai Singapura & Malaysia', tw('Singapura', u(1)), (x, y) => { N.puffs(ctx, x - 30, y, 30, t, 'rgba(160,150,140,0.85)', 6, 1); arrow(ctx, x - 10, y, x + 60, y - 40, RED, 5); }]].forEach(([s, t0, f], i) => { const x = x0 + 100 + i * 190, y = y0 + 200; pop(ctx, t, t0 - 0.1, x, y, () => f(x, y)); show(ctx, t, t0, 1e9, () => s.split(' & ').forEach((l, j) => text(ctx, l + (j === 0 && s.includes(' & ') ? ' &' : ''), x, y0 + 300 + j * 22, fM(16, 700), D.fg, 'center'))); });
      show(ctx, t, u(2), 1e9, () => { ctx.fillStyle = RED; rrect(ctx, x0 + 30, y0 + 346, 520, 54, 27); ctx.fill(); text(ctx, `> ${(2 * clamp((t - u(2)) / 1)).toFixed(1).replace('.', ',')} juta hektare terbakar`, x0 + 290, y0 + 382, fS(26, 700), '#fff', 'center'); }); });
    show(ctx, t, u(3), 1e9, () => { const x0 = W - 640, y0 = 280; panel(ctx, x0, y0, 580, 330, { acc: SEA }); text(ctx, 'KEMARAU: KURANG AIR BERSIH', x0 + 30, y0 + 46, fM(20, 700), SEA); const x = x0 + 150, y = y0 + 190;
      ctx.fillStyle = STEEL; ctx.fillRect(x - 60, y - 70, 90, 24); ctx.fillRect(x + 10, y - 70, 24, 60); const d = ((t * 0.6) % 1); ctx.fillStyle = WAT; ctx.beginPath(); ctx.arc(x + 22, y - 2 + d * 60, 8 * (1 - d), 0, 7); ctx.fill(); ctx.fillStyle = '#C9B48E'; ctx.fillRect(x - 70, y + 70, 180, 12); text(ctx, 'Jawa & Nusa Tenggara', x0 + 250, y0 + 170, fS(24, 700), D.fg); text(ctx, 'krisis air saat kemarau', x0 + 250, y0 + 206, fS(20, 500), D.muted);
      show(ctx, t, u(4), 1e9, () => { ctx.fillStyle = FOR; rrect(ctx, x0 + 30, y0 + 250, 520, 56, 28); ctx.fill(); text(ctx, 'hutan  ⟷  air', x0 + 290, y0 + 288, fS(28, 700), '#fff', 'center'); }); });
    show(ctx, t, u(5) - 0.2, 1e9, () => { panel(ctx, 64, H - 230, 760, 120, { acc: ACC }); text(ctx, 'Hutan & sumber daya air', 100, H - 152, fS(48, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Pulang Pisau, Kalimantan Tengah · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- deforestation vs degradation + causes
function forest(ctx, x0, y0, w, h, t, mode, k) { // mode 'def' or 'deg'
  ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip(); ctx.fillStyle = '#E4DACA'; ctx.fillRect(x0, y0, w, h); const cols = 9, rows = 4;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = x0 + 40 + c * (w - 80) / (cols - 1), y = y0 + 70 + r * (h - 90) / (rows - 1); const id = r * cols + c;
    if (mode === 'def') { const gone = hash01(id, 3) < k * 1.3 - 0.2 + (c / cols) * 0.3; if (gone && k > 0) { N.palm(ctx, x, y + 26, 46); continue; } }
    if (mode === 'deg') { if (hash01(id, 5) < 0.35 * k) { ctx.fillStyle = '#7A5A38'; ctx.fillRect(x - 5, y + 10, 10, 14); continue; } }
    R.tree(ctx, x, y + 26, 54, '#2E7A4A', 1); }
  ctx.restore(); }
function sIstilah(ctx, t) {
  scene(ctx, t, 'istilah', () => { const a = SC.istilah[0]; const kc = E.inOutCubic(clamp((t - u(10) + 0.3) / 1.2));
    headline(ctx, kc < 0.5 ? 'Deforestasi vs degradasi' : 'Penyebab deforestasi di Indonesia', 140, 150, 60, D.fg, t, a + 0.1);
    if (kc < 1) { ctx.save(); ctx.globalAlpha *= 1 - kc;
      show(ctx, t, u(8), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 800, 640, { acc: RED }); text(ctx, 'DEFORESTASI', x0 + 30, y0 + 50, fS(32, 700), RED); text(ctx, 'deforestation · hutan → bukan hutan (permanen)', x0 + 30, y0 + 92, fF(26), D.fg);
        forest(ctx, x0 + 30, y0 + 120, 740, 380, t, 'def', clamp((t - u(8) - 1) / 4)); text(ctx, 'kebun · tambang · permukiman', x0 + 30, y0 + 560, fS(26, 600), D.fg); text(ctx, 'tutupan hutan hilang', x0 + 30, y0 + 600, fS(22, 500), D.muted); });
      show(ctx, t, u(9), 1e9, () => { const x0 = 980, y0 = 260; panel(ctx, x0, y0, 800, 640, { acc: SUN }); text(ctx, 'DEGRADASI HUTAN', x0 + 30, y0 + 50, fS(32, 700), '#B07A10'); text(ctx, 'forest degradation · hutan masih ada, kualitas turun', x0 + 30, y0 + 92, fF(26), D.fg);
        forest(ctx, x0 + 30, y0 + 120, 740, 380, t, 'deg', clamp((t - u(9) - 1) / 3)); text(ctx, 'pembalakan · kebakaran ringan', x0 + 30, y0 + 560, fS(26, 600), D.fg); text(ctx, 'tegakan hutan tersisa', x0 + 30, y0 + 600, fS(22, 500), D.muted); }); ctx.restore(); }
    if (kc > 0) { ctx.save(); ctx.globalAlpha *= kc; const C = [['kelapa sawit', 'sawit,', (x, y) => { for (let k = 0; k < 3; k++) N.palm(ctx, x - 50 + k * 50, y + 60, 90); }], ['hutan tanaman industri', 'bubur', (x, y) => { for (let k = 0; k < 4; k++) R.tree(ctx, x - 60 + k * 40, y + 50, 70, '#5E9E4A', 1); ctx.fillStyle = '#fff'; ctx.strokeStyle = STEEL; ctx.lineWidth = 2; rrect(ctx, x + 40, y - 70, 50, 64, 4); ctx.fill(); ctx.stroke(); }], ['pertambangan', 'pertambangan,', (x, y) => { R.truck(ctx, x, y + 20, 110, SUN); }], ['pertanian', 'pertanian,', (x, y) => { ctx.fillStyle = '#9DBF5A'; for (let k = 0; k < 4; k++) ctx.fillRect(x - 80, y - 20 + k * 22, 160, 14); }], ['kebakaran hutan & lahan', 'kebakaran', (x, y) => { for (let k = 0; k < 3; k++) flame(ctx, x - 40 + k * 40, y + 40, 50, t, k); }]];
      C.forEach(([s, w_, f], i) => { const x = 250 + i * 355, y = 520; pop(ctx, t, tw(w_, u(10)) - 0.1, x, y, () => { panel(ctx, x - 160, 300, 320, 400, { acc: RED }); f(x, y); text(ctx, s, x, 650, fS(i === 1 || i === 4 ? 22 : 26, 700), D.fg, 'center'); }); }); ctx.restore(); }
  });
}
// ---------------------------------------------------------------- forest functions + watershed hydrology
function slope(ctx, x0, y0, w, h, t, bare, k) { // cross-section hillslope to river on right
  ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip(); ctx.fillStyle = '#DDEBF2'; ctx.fillRect(x0, y0, w, h);
  const gy = (x) => y0 + h * 0.35 + (x - x0) / w * h * 0.4; ctx.fillStyle = bare ? '#C9A46E' : '#8A6A44'; ctx.beginPath(); ctx.moveTo(x0, gy(x0)); for (let x = x0; x <= x0 + w * 0.82; x += 10) ctx.lineTo(x, gy(x)); ctx.lineTo(x0 + w * 0.82, y0 + h); ctx.lineTo(x0, y0 + h); ctx.fill();
  ctx.fillStyle = SEA; ctx.fillRect(x0 + w * 0.82, gy(x0 + w * 0.82) + 20, w * 0.18, h); // river
  rain(ctx, x0, x0 + w * 0.8, y0 + 10, y0 + h * 0.4, t, 26);
  if (!bare) { for (let i = 0; i < 7; i++) { const x = x0 + 50 + i * (w * 0.7) / 6; R.tree(ctx, x, gy(x) + 4, 80, '#2E7A4A', 1); }
    for (let i = 0; i < 5; i++) { const x = x0 + 80 + i * (w * 0.6) / 4, ph = ((t * 0.5 + i * 0.2) % 1); ctx.save(); ctx.globalAlpha *= 1 - ph; arrow(ctx, x, gy(x) + 10 + ph * 60, x, gy(x) + 40 + ph * 60, SEA, 4); ctx.restore(); }
    ctx.fillStyle = 'rgba(95,168,207,0.45)'; ctx.beginPath(); ctx.moveTo(x0, gy(x0) + 120); for (let x = x0; x <= x0 + w * 0.82; x += 10) ctx.lineTo(x, gy(x) + 110 - (x - x0) / w * 40); ctx.lineTo(x0 + w * 0.82, y0 + h); ctx.lineTo(x0, y0 + h); ctx.fill(); }
  else { for (let i = 0; i < 6; i++) { const ph = ((t * 0.7 + i / 6) % 1); const x = x0 + 40 + ph * w * 0.75; ctx.save(); ctx.globalAlpha *= 0.9; arrow(ctx, x, gy(x) - 10, x + 40, gy(x + 40) - 10, '#8A6A44', 5); ctx.restore(); } for (let i = 0; i < 4; i++) { const x = x0 + 100 + i * 120; ctx.fillStyle = '#7A5A38'; ctx.fillRect(x - 6, gy(x) - 16, 12, 16); } }
  ctx.restore(); }
function hydro(ctx, x0, y0, w, h, bare, k, col) { ctx.strokeStyle = D.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + h); ctx.lineTo(x0 + w, y0 + h); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath();
  for (let i = 0; i <= 120 * k; i++) { const m = i / 120 * 12; const wet = Math.max(0, Math.sin(Math.PI * (m - 0.5) / 6)) ; const q = bare ? 0.05 + 0.95 * Math.pow(wet, 3) * (0.7 + 0.3 * Math.sin(m * 7)) : 0.32 + 0.25 * wet; const x = x0 + (m / 12) * w, y = y0 + h - q * h; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
function sFungsi(ctx, t) {
  scene(ctx, t, 'fungsi', () => { const a = SC.fungsi[0]; const kh = E.inOutCubic(clamp((t - u(14) + 0.3) / 1.2));
    headline(ctx, kh < 0.5 ? 'Kenapa hutan penting?' : 'Hutan mengatur tata air', 140, 150, 60, D.fg, t, a + 0.1);
    if (kh < 1) { ctx.save(); ctx.globalAlpha *= 1 - kh; const C = [['menyimpan karbon', 'batang · akar · tanah', u(12), (x, y) => { R.tree(ctx, x, y + 80, 150, '#2E7A4A', 1); const ph = (t * 0.5) % 1; ctx.save(); ctx.globalAlpha *= 1 - ph; text(ctx, 'CO₂', x + 80 - ph * 60, y - 60 + ph * 60, fS(30, 700), STEEL, 'center'); ctx.restore(); }], ['rumah keanekaragaman hayati', 'biodiversity', u(13), (x, y) => { R.tree(ctx, x, y + 80, 150, '#2E7A4A', 1); for (let k = 0; k < 3; k++) { const bx = x - 60 + k * 60 + Math.sin(t * 2 + k) * 10, by = y - 40 + Math.cos(t * 2 + k) * 8; ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 12, by); ctx.quadraticCurveTo(bx - 6, by - 8, bx, by); ctx.quadraticCurveTo(bx + 6, by - 8, bx + 12, by); ctx.stroke(); } }], ['mengatur tata air', 'sering jadi soal!', u(14), (x, y) => { R.tree(ctx, x, y + 80, 150, '#2E7A4A', 1); I.drop(ctx, x + 70, y + 40, 50, SEA); }]];
      C.forEach(([s, e, t0, f], i) => { const x0 = 140 + i * 560, y0 = 270; pop(ctx, t, t0 - 0.1, x0 + 260, y0 + 300, () => { panel(ctx, x0, y0, 520, 560, { acc: i === 2 ? SEA : ACC }); f(x0 + 260, y0 + 220); text(ctx, s, x0 + 30, y0 + 460, fS(30, 700), D.fg); text(ctx, e, x0 + 30, y0 + 502, fS(22, 500), i === 2 ? RED : D.muted); }); }); ctx.restore(); }
    if (kh > 0) { ctx.save(); ctx.globalAlpha *= kh; const kb = E.inOutCubic(clamp((t - u(17) + 0.3) / 1));
      { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 800, 500, { acc: FOR }); text(ctx, 'DAS BERHUTAN', x0 + 30, y0 + 46, fM(20, 700), FOR); slope(ctx, x0 + 20, y0 + 70, 760, 410, t, false, 1);
        show(ctx, t, tw('Tajuk', u(15)) - 0.2, 1e9, () => tag(ctx, 'tajuk menahan hujan', x0 + 60, y0 + 140, FOR, { size: 18 })); show(ctx, t, tw('meresap', u(15)) - 0.2, 1e9, () => tag(ctx, 'meresap → air tanah', x0 + 300, y0 + 400, SEA, { size: 18 })); show(ctx, t, u(16), 1e9, () => tag(ctx, 'dilepas pelan ke sungai', x0 + 560, y0 + 300, SEA, { size: 18, align: 'center' })); }
      if (kb > 0) { ctx.save(); ctx.globalAlpha *= kb; const x0 = 980, y0 = 260; panel(ctx, x0, y0, 800, 500, { acc: RED }); text(ctx, 'DAS GUNDUL', x0 + 30, y0 + 46, fM(20, 700), RED); text(ctx, 'watershed · daerah aliran sungai', x0 + 330, y0 + 46, fF(22), D.muted); slope(ctx, x0 + 20, y0 + 70, 760, 410, t, true, 1);
        tag(ctx, 'limpasan permukaan', x0 + 80, y0 + 200, RED, { size: 18 }); show(ctx, t, u(19), 1e9, () => tag(ctx, 'erosi → sedimen → sungai & waduk dangkal', x0 + 300, y0 + 440, '#8A6A44', { size: 18 })); ctx.restore(); }
      show(ctx, t, u(16) - 0.5, 1e9, () => { const x0 = 140, y0 = 790; panel(ctx, x0, y0, 1640, 210, { acc: SEA }); text(ctx, 'DEBIT SUNGAI SEPANJANG TAHUN', x0 + 30, y0 + 40, fM(18, 700), SEA); hydro(ctx, x0 + 60, y0 + 60, 560, 120, false, clamp((t - u(16) + 0.5) / 2), FOR); text(ctx, 'berhutan: stabil', x0 + 640, y0 + 120, fS(24, 700), FOR);
        show(ctx, t, u(18), 1e9, () => { hydro(ctx, x0 + 860, y0 + 60, 520, 120, true, clamp((t - u(18)) / 2), RED); text(ctx, 'gundul:', x0 + 1400, y0 + 100, fS(24, 700), RED); text(ctx, 'banjir hujan', x0 + 1400, y0 + 136, fS(20, 600), D.fg); text(ctx, 'kering kemarau', x0 + 1400, y0 + 166, fS(20, 600), D.fg); }); });
      ctx.restore(); }
  });
}
// ---------------------------------------------------------------- peat cross-section
function sGambut(ctx, t) {
  scene(ctx, t, 'gambut', () => { const a = SC.gambut[0];
    headline(ctx, 'Hutan gambut', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, 'peat swamp forest · gudang karbon', 140, 205, fF(36), PEAT));
    const x0 = 140, y0 = 260, w = 1640, h = 700; panel(ctx, x0, y0, w, h, { acc: PEAT }); ctx.save(); rrect(ctx, x0 + 20, y0 + 20, w - 40, h - 40, 10); ctx.clip();
    const gs = y0 + 260, pb = y0 + 600; const kd = clamp((t - u(22)) / 4); const wt = lerp(gs + 20, gs + 230, E.inOutSine(kd));
    ctx.fillStyle = '#DDEBF2'; ctx.fillRect(x0, y0, w, gs - y0); ctx.fillStyle = PEAT; ctx.fillRect(x0, gs, w, pb - gs); ctx.fillStyle = '#9A9488'; ctx.fillRect(x0, pb, w, h);
    ctx.fillStyle = 'rgba(95,168,207,0.55)'; ctx.fillRect(x0, wt, w, pb - wt); ctx.fillStyle = 'rgba(200,170,120,0.35)'; ctx.fillRect(x0, gs, w, wt - gs);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(30,20,10,0.35)'; ctx.fillRect(x0 + hash01(i, 1) * w, gs + 20 + hash01(i, 2) * (pb - gs - 40), 30, 4); }
    text(ctx, 'lapisan gambut · sisa tumbuhan', x0 + 60, gs + 120, fS(26, 700), '#fff'); text(ctx, 'tanah mineral', x0 + 60, pb + 50, fS(22, 600), '#fff');
    show(ctx, t, u(21), 1e9, () => { for (let k = 0; k < 6; k++) text(ctx, 'C', x0 + 400 + k * 160, gs + 160 + (k % 2) * 60, fS(40, 700), 'rgba(255,255,255,0.55)', 'center'); tag(ctx, 'karbon sangat besar', x0 + 1200, gs + 130, PEAT, { size: 22 }); });
    const trees = t < u(22) + 1 ? 1 : 0.4; for (let i = 0; i < 9; i++) { const x = x0 + 100 + i * 180; if (i % 3 === 1 && t > u(22) + 1) { N.palm(ctx, x, gs, 120); continue; } R.tree(ctx, x, gs, 150 * (trees > 0.5 ? 1 : 0.9), '#2E7A4A', 1); }
    show(ctx, t, u(22), 1e9, () => { const cx = x0 + 820; ctx.fillStyle = 'rgba(95,168,207,0.9)'; ctx.fillRect(cx - 40, gs, 80, lerp(30, 260, kd)); tag(ctx, 'kanal drainase', cx, gs - 30, SEA, { size: 22, align: 'center' }); text(ctx, 'muka air turun', x0 + 1300, wt - 14, fS(22, 700), SEA);
      show(ctx, t, tw('kering,', u(22)), 1e9, () => tag(ctx, 'gambut kering', x0 + 560, gs + 60, '#B07A10', { size: 22 }));
      show(ctx, t, tw('terbakar,', u(22)), 1e9, () => { for (let k = 0; k < 4; k++) flame(ctx, x0 + 300 + k * 300, gs, 50, t, k); N.puffs(ctx, x0 + 750, gs - 140, 60, t, 'rgba(170,160,150,0.8)', 8, 2); });
      show(ctx, t, tw('merambat', u(22)), 1e9, () => { const ph = (t * 0.25) % 1; for (let k = 0; k < 3; k++) { const x = x0 + 200 + ((ph + k / 3) % 1) * (w - 400), y = gs + 80 + k * 30; const g = ctx.createRadialGradient(x, y, 4, x, y, 70); g.addColorStop(0, 'rgba(255,120,40,0.9)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 70, y - 70, 140, 140); } tag(ctx, 'api merambat di bawah permukaan', x0 + 900, gs + 200, RED, { size: 22 }); }); });
    ctx.restore();
  });
}
// ---------------------------------------------------------------- freshwater budget + Falkenmark scale
const FK = [[0, 500, '#8E2A1E', 'kelangkaan mutlak', 'absolute scarcity'], [500, 1000, RED, 'kelangkaan air', 'water scarcity'], [1000, 1700, SUN, 'tekanan air', 'water stress'], [1700, 2600, '#2F8A55', 'cukup', 'no stress']];
function falkBar(ctx, x0, y0, w, h, upto = 4, fs = 22) { const X = (v) => x0 + w * Math.min(v, 2600) / 2600; FK.forEach(([a, b, c, s, e], i) => { if (i >= upto) return; ctx.fillStyle = c; ctx.fillRect(X(a), y0, X(b) - X(a), h); text(ctx, s, (X(a) + X(b)) / 2, y0 + h / 2 + 2, fS(fs, 700), '#fff', 'center'); text(ctx, e, (X(a) + X(b)) / 2, y0 + h / 2 + fs + 6, fF(fs - 4), 'rgba(255,255,255,0.9)', 'center'); }); [500, 1000, 1700].forEach((v, i) => { if (i >= upto - 1 && upto < 4) return; text(ctx, v.toLocaleString('id-ID'), X(v), y0 + h + 30, fM(20, 700), D.fg, 'center'); }); return X; }
function sAir(ctx, t) {
  scene(ctx, t, 'air', () => { const a = SC.air[0]; const kf = E.inOutCubic(clamp((t - u(26) + 0.3) / 1.2));
    headline(ctx, kf < 0.5 ? 'Air tawar itu sedikit' : 'Indeks Falkenmark', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, kf < 0.5 ? 'dari seluruh air di bumi' : 'Falkenmark water stress indicator · m³ per orang per tahun', 140, 205, fF(34), SEA));
    if (kf < 1) { ctx.save(); ctx.globalAlpha *= 1 - kf; const x0 = 200, y0 = 280, cs = 52; const k1 = clamp((t - u(24)) / 2);
      for (let i = 0; i < 100; i++) { const x = x0 + (i % 10) * cs, y = y0 + Math.floor(i / 10) * cs; const fresh = i >= 97; ctx.fillStyle = fresh ? (k1 > 0.5 ? '#BFE3F5' : SEA) : SEA; if (i === 97 && k1 > 0) ctx.fillStyle = '#BFE3F5'; rrect(ctx, x, y, cs - 6, cs - 6, 6); ctx.fill(); }
      show(ctx, t, tw('tawar,', u(24)) - 0.2, 1e9, () => { leader(ctx, x0 + 9 * cs + 30, y0 + 9 * cs + 20, 840, 700, D.fg, 1); text(ctx, '± 2,5% air tawar', 860, 690, fS(40, 700), D.fg); text(ctx, '97,5% air asin', 860, 380, fS(34, 700), SEA); });
      show(ctx, t, tw('es', u(24)) - 0.2, 1e9, () => { const x1 = 860, y1 = 740, w = 900; const P = [[69, '#E4EEF2', 'es & gletser ± 69%'], [30, '#5FA8CF', 'air tanah ± 30%'], [1, '#1F7FA8', '']]; let x = x1; P.forEach(([v, c, s]) => { const ww = w * v / 100; ctx.fillStyle = c; ctx.fillRect(x, y1, ww, 70); ctx.strokeStyle = D.fg; ctx.lineWidth = 1; ctx.strokeRect(x, y1, ww, 70); if (s) text(ctx, s, x + ww / 2, y1 + 44, fS(22, 700), v > 50 ? D.fg : '#fff', 'center'); x += ww; });
        show(ctx, t, u(25), 1e9, () => { tag(ctx, 'sungai & danau < 1% · yang mudah dipakai', x1 + w, y1 + 110, RED, { size: 20, align: 'right' }); }); }); ctx.restore(); }
    if (kf > 0) { ctx.save(); ctx.globalAlpha *= kf; const x0 = 160, y0 = 400, w = 1600, h = 140; const up = t < u(28) ? 0 : t < u(29) ? 1 : t < u(30) ? 2 : t < u(31) ? 3 : 4; const order = [3, 2, 1, 0];
      const X = (v) => x0 + w * Math.min(v, 2600) / 2600; ctx.fillStyle = '#E4E0D6'; ctx.fillRect(x0, y0, w, h); for (let j = 0; j < up; j++) { const i = order[j]; const [aa, bb, c, s, e] = FK[i]; const kk = pe(t, [u(28), u(29), u(30), u(31)][j], 0.6); ctx.save(); ctx.globalAlpha *= kk; ctx.fillStyle = c; ctx.fillRect(X(aa), y0, X(bb) - X(aa), h); text(ctx, s, (X(aa) + X(bb)) / 2, y0 + h / 2, fS(26, 700), '#fff', 'center'); text(ctx, e, (X(aa) + X(bb)) / 2, y0 + h / 2 + 32, fF(22), 'rgba(255,255,255,0.92)', 'center'); ctx.restore(); }
      [[1700, u(28)], [1000, u(29)], [500, u(30)]].forEach(([v, t0]) => show(ctx, t, t0, 1e9, () => { ctx.fillStyle = D.fg; ctx.fillRect(X(v) - 2, y0 - 16, 4, h + 32); text(ctx, v.toLocaleString('id-ID'), X(v), y0 + h + 50, fS(34, 700), D.fg, 'center'); }));
      text(ctx, 'm³ / orang / tahun →', x0 + w, y0 - 30, fM(18, 700), D.muted, 'right'); show(ctx, t, u(31) + 1, 1e9, () => { ctx.fillStyle = '#2F8A55'; rrect(ctx, x0, y0 + h + 110, w, 80, 40); ctx.fill(); text(ctx, 'makin BESAR angkanya, makin AMAN', x0 + w / 2, y0 + h + 162, fS(32, 700), '#fff', 'center'); });
      show(ctx, t, u(26) + 1, 1e9, () => { const x1 = 160, y1 = 270; text(ctx, 'air terbarukan per tahun ÷ jumlah penduduk', x1, y1 + 50, fS(34, 700), D.fg); }); ctx.restore(); }
  });
}
// ---------------------------------------------------------------- distribution: Java + Jakarta subsidence
function sSebaran(ctx, t) {
  scene(ctx, t, 'sebaran', () => { const a = SC.sebaran[0]; const kj = E.inOutCubic(clamp((t - u(36) + 0.3) / 1.2));
    headline(ctx, kj < 0.5 ? 'Masalahnya: sebaran' : 'Jakarta: menyedot air tanah', 140, 150, 60, D.fg, t, a + 0.1);
    if (kj < 1) { ctx.save(); ctx.globalAlpha *= 1 - kj; const pr = imap(ctx, t, 140, 250, 1200);
      show(ctx, t, a + 0.3, 1e9, () => { const x0 = 1380, y0 = 250; panel(ctx, x0, y0, 440, 200, { acc: '#2F8A55' }); text(ctx, 'INDONESIA', x0 + 30, y0 + 44, fM(18, 700), '#2F8A55'); text(ctx, '± 7.000', x0 + 30, y0 + 120, fS(60, 700), D.fg); text(ctx, 'm³/orang/tahun · cukup', x0 + 30, y0 + 166, fS(22, 600), D.muted); });
      show(ctx, t, u(34) - 0.2, 1e9, () => { const k = pe(t, u(34), 0.8); ctx.save(); ctx.globalAlpha *= k; const [x, y] = pr(110, -7.3); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, 230, 50, 0.08, 0, 7); ctx.stroke(); tag(ctx, 'Pulau Jawa', x, y + 80, RED, { size: 22, align: 'center' }); ctx.restore();
        const x0 = 1380, y0 = 480; panel(ctx, x0, y0, 440, 480, { acc: RED }); text(ctx, 'PULAU JAWA', x0 + 30, y0 + 44, fM(18, 700), RED); const kk = E.outCubic(clamp((t - u(34)) / 1.5));
        [['penduduk', 56, SUN, '> 50%'], ['air tawar', 6, SEA, 'kecil']].forEach(([s, v, c, lb], i) => { const bx = x0 + 90 + i * 190, by = y0 + 380, bh = 280 * v / 60 * kk; ctx.fillStyle = c; rrect(ctx, bx, by - bh, 110, bh, 8); ctx.fill(); text(ctx, lb, bx + 55, by - bh - 14, fS(30, 700), D.fg, 'center'); text(ctx, s, bx + 55, by + 36, fS(22, 700), D.fg, 'center'); });
        show(ctx, t, u(35), 1e9, () => { ctx.fillStyle = SUN; rrect(ctx, x0 + 30, y0 + 430, 380, 36, 18); ctx.fill(); text(ctx, 'per kapita: tertekan', x0 + 220, y0 + 455, fS(20, 700), '#fff', 'center'); }); });
      ctx.restore(); }
    if (kj > 0) { ctx.save(); ctx.globalAlpha *= kj; const x0 = 140, y0 = 250, w = 1640, h = 720; panel(ctx, x0, y0, w, h, { acc: RED }); ctx.save(); rrect(ctx, x0 + 20, y0 + 20, w - 40, h - 40, 10); ctx.clip();
      const ks = clamp((t - u(37)) / 6); const sub = 90 * E.inOutSine(ks); const gs = y0 + 330 + sub; const sea = y0 + 380;
      ctx.fillStyle = '#DDEBF2'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#B08A5A'; ctx.fillRect(x0, gs, w * 0.7, h); ctx.fillStyle = 'rgba(95,168,207,0.35)'; ctx.fillRect(x0, gs + 160, w * 0.7, 200); text(ctx, 'akuifer · air tanah', x0 + 60, gs + 270, fS(24, 700), '#fff');
      ctx.fillStyle = SEA; ctx.fillRect(x0 + w * 0.7, sea, w * 0.3, h); N.seaBand(ctx, x0 + w * 0.7, x0 + w, sea - 6, 30, t, SEA, 6); text(ctx, 'Teluk Jakarta', x0 + w * 0.85, sea + 80, fS(24, 700), '#fff', 'center');
      ctx.fillStyle = STEEL; ctx.fillRect(x0 + w * 0.7 - 30, sea - 70, 30, gs - (sea - 70) + 40); tag(ctx, 'tanggul laut', x0 + w * 0.7 - 15, sea - 100, STEEL, { size: 18, align: 'center' });
      for (let i = 0; i < 5; i++) { const x = x0 + 120 + i * 200; ctx.fillStyle = ['#8C7B66', '#5E6B70', '#A08C70'][i % 3]; ctx.fillRect(x, gs - 140, 120, 140); ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let r = 0; r < 3; r++) ctx.fillRect(x + 16, gs - 120 + r * 40, 88, 14); }
      [x0 + 260, x0 + 660, x0 + 960].forEach((x, i) => { ctx.strokeStyle = DARK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, gs - 40); ctx.lineTo(x, gs + 230); ctx.stroke(); const ph = ((t * 0.8 + i * 0.3) % 1); ctx.fillStyle = SEA; ctx.beginPath(); ctx.arc(x, gs + 230 - ph * 270, 7, 0, 7); ctx.fill(); });
      show(ctx, t, tw('banjir', u(37)), 1e9, () => { const k = pe(t, tw('banjir', u(37)), 1.5); ctx.fillStyle = 'rgba(31,127,168,0.6)'; ctx.fillRect(x0, gs - 50 * k, w * 0.7, 50 * k); tag(ctx, 'banjir rob', x0 + 500, gs - 70, SEA, { size: 22 }); });
      ctx.restore(); show(ctx, t, u(37), 1e9, () => { const bx = x0 + 1180, by = y0 + 60; panel(ctx, bx, by, 420, 200, { acc: RED }); text(ctx, 'PENURUNAN MUKA TANAH', bx + 30, by + 44, fM(16, 700), RED); text(ctx, '> 10 cm/tahun', bx + 30, by + 116, fS(48, 700), D.fg); text(ctx, 'land subsidence · Jakarta Utara', bx + 30, by + 164, fF(22), RED); });
      arrow(ctx, x0 + 1100, y0 + 330, x0 + 1100, y0 + 330 + sub + 20, RED, 6); ctx.restore(); }
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[114.17, -2.86, 22, -130, 44], [114.12, -2.88, 18, -100, 36], [114.20, -2.82, 26, -160, 50]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-10', title: 'Hutan dan Sumber Daya Air', sub: 'deforestasi · gambut · tata air · indeks Falkenmark · krisis air', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 4 · Pengelolaan sumber daya', next: 'B03-11 · Pembangunan Berkelanjutan',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['istilah', 7], ['fungsi', 11], ['gambut', 20], ['air', 23], ['sebaran', 32], ['soal', 38], ['jebakan', 48], ['ringkas', 57], ['outro', 63]],
  TERMS: [['Deforestasi', 'deforestation', '', 8], ['Degradasi hutan', 'forest degradation', '', 9], ['Daerah aliran sungai', 'watershed', '', 17], ['Hutan gambut', 'peat swamp forest', '', 20], ['Indeks Falkenmark', 'Falkenmark water stress indicator', '', 26], ['Tekanan air', 'water stress', '', 29], ['Kelangkaan air', 'water scarcity', '', 30], ['Kelangkaan mutlak', 'absolute scarcity', '', 31], ['Penurunan muka tanah', 'land subsidence', '', 37]],
  soal: {
    q: 'Sebuah wilayah memiliki air terbarukan 6 miliar m³/tahun dan penduduk 4 juta jiwa. Kategori indeks Falkenmark sekarang dan jika penduduk menjadi 7,5 juta jiwa adalah …',
    opts: ['1.500 m³ cukup → 800 m³ tekanan air', '1.500 m³ tekanan air → 800 m³ kelangkaan air', '1.500 m³ kelangkaan air → 800 m³ kelangkaan mutlak', '15.000 m³ cukup → 8.000 m³ cukup', '667 m³ kelangkaan air → 1.250 m³ tekanan air'], ans: 1, optFs: 24,
    ansT: () => u(46),
    steps: () => [[u(43), '6.000.000.000 ÷ 4.000.000 = 1.500 m³/orang/tahun', 0, 28], [u(44), '1.000 – 1.700 → tekanan air', 1, 30], [u(45), '6.000.000.000 ÷ 7.500.000 = 800', 0, 28], [u(46), '500 – 1.000 → kelangkaan air', 1, 30], [u(47), 'air tetap, penduduk naik → kategori memburuk', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(49), 'Indeks Falkenmark besar = buruk', 'Makin besar makin aman (m³ per orang)', u(51)], [u(53), 'Pembalakan pilih = deforestasi', 'Itu degradasi · deforestasi = tutupan hilang permanen', u(55)]] },
  ringkas: { items: () => [[u(58), 'Deforestasi permanen · degradasi = kualitas turun'], [u(59), 'Hutan: karbon, biodiversitas, tata air'], [u(60), 'Gambut dikeringkan → mudah terbakar'], [u(61), 'Falkenmark: 1.700 · 1.000 · 500 m³/orang/tahun']] },
  scenes: { hero: sHero, hook: sHook, istilah: sIstilah, fungsi: sFungsi, gambut: sGambut, air: sAir, sebaran: sSebaran },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('gambut'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 4, sunEl: 44, sunAz: 120, fogNear: 34, fogFar: 140, exposure: 1.12 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
