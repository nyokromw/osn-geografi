// B04-07 · Pencemaran Air: ppm, BOD, DO, Eutrofikasi · OSNGEO.id — Bab 4 (kit4): Danau Maninjau (3-D), sumber titik vs tersebar, ppm, DO-BOD-COD, lima langkah eutrofikasi, tiga tipe sungai Amazon.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as N from './lib/energy.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 320.5;
const ACC = '#1F6F8B', SEA = '#2F79A8', RED = '#C8452B', GRN = '#2F8A55', ALG = '#7FB03A', DARK = '#1C2A30', SUN = '#E9A520', O2 = '#3B8FC8', BODC = '#8A5A2B';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
const deadFish = (ctx, x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, -1); R.fish(ctx, 0, 0, s, '#B9C2C6', 0); ctx.restore(); ctx.strokeStyle = DARK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - s * 0.35, y - 4); ctx.lineTo(x - s * 0.25, y + 4); ctx.moveTo(x - s * 0.25, y - 4); ctx.lineTo(x - s * 0.35, y + 4); ctx.stroke(); };
const o2bar = (ctx, x, y, w, v, lbl, col = O2) => { ctx.fillStyle = '#E4E0D6'; rrect(ctx, x, y, w, 26, 13); ctx.fill(); ctx.fillStyle = v < 0.35 ? RED : col; rrect(ctx, x, y, Math.max(26, w * v), 26, 13); ctx.fill(); text(ctx, lbl, x, y - 12, fM(16, 700), D.fg); };
// ---------------------------------------------------------------- hook: Danau Maninjau (3-D)
const MJ = [100.19, -0.32];
const KJA = [[100.163, -0.29], [100.168, -0.31], [100.172, -0.345], [100.205, -0.37], [100.214, -0.30], [100.2, -0.265]];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, MJ[0], MJ[1], 0, lerp(30, 21, k), lerp(-170, -135, k), lerp(52, 40, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DANAU MANINJAU · SUMATRA BARAT', 'Ikan mati dalam satu malam');
    KJA.forEach(([lo, la], i) => { const [x, y, ok] = scr(lo, la, 0.02); if (!ok) return; pop(ctx, t, a + 0.8 + i * 0.15, x, y, () => { ctx.strokeStyle = '#F2E6C8'; ctx.lineWidth = 2; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) ctx.strokeRect(x - 18 + c * 12, y - 8 + r * 8, 12, 8); }); });
    { const [x, y, ok] = scr(KJA[2][0], KJA[2][1], 0.02); if (ok) show(ctx, t, a + 1.6, u(2), () => tag(ctx, 'keramba jaring apung', x - 40, y + 30, '#B07A10', { size: 18 })); }
    show(ctx, t, u(1), 1e9, () => { for (let i = 0; i < 14; i++) { const [lo, la] = KJA[i % KJA.length]; const [x, y, ok] = scr(lo + (hash01(i) - 0.5) * 0.01, la + (hash01(i, 2) - 0.5) * 0.01, 0.02); if (ok) pop(ctx, t, u(1) + 0.3 + i * 0.08, x, y, () => deadFish(ctx, x, y, 26)); } });
    show(ctx, t, u(2), 1e9, () => { const x0 = W - 600, y0 = 250; panel(ctx, x0, y0, 540, 220, { acc: GRN }); text(ctx, 'BUKAN RACUN', x0 + 30, y0 + 46, fM(18, 700), GRN); text(ctx, '✗ zat beracun', x0 + 30, y0 + 110, fS(30, 700), D.fg); text(ctx, '✗ limbah pabrik', x0 + 30, y0 + 160, fS(30, 700), D.fg); });
    show(ctx, t, u(3), 1e9, () => { const x0 = W - 600, y0 = 500; panel(ctx, x0, y0, 540, 200, { acc: RED }); text(ctx, 'OKSIGEN TERLARUT', x0 + 30, y0 + 46, fM(18, 700), RED); const v = lerp(0.8, 0.08, pe(t, u(3), 3)); o2bar(ctx, x0 + 30, y0 + 120, 480, v, ''); text(ctx, 'kehabisan oksigen', x0 + 30, y0 + 180, fS(28, 700), RED); });
    show(ctx, t, u(4), 1e9, () => pill(ctx, 'bagaimana bisa?', 360, H - 120, ACC, 32));
  }, { bg: false });
}
// ---------------------------------------------------------------- pollution definition, point vs non-point
function sDef(ctx, t) {
  scene(ctx, t, 'def', () => { const a = SC.def[0];
    headline(ctx, 'Pencemaran & sumbernya', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(7), 1e9, () => { panel(ctx, 140, 250, 1640, 150, { acc: ACC }); text(ctx, 'PENCEMARAN', 170, 296, fM(18, 700), ACC); text(ctx, 'zat · makhluk hidup · energi dari kegiatan manusia', 170, 360, fS(34, 700), D.fg); show(ctx, t, tw('baku', u(7)), 1e9, () => pill(ctx, 'melampaui baku mutu', 1560, 340, RED, 26)); });
    const x0 = 140, y0 = 430;
    show(ctx, t, u(9), 1e9, () => { panel(ctx, x0, y0, 800, 510, { acc: '#5E6B70' }); text(ctx, 'SUMBER TITIK', x0 + 30, y0 + 56, fS(40, 700), DARK); text(ctx, 'point source', x0 + 30, y0 + 100, fF(30), ACC);
      ctx.fillStyle = SEA; ctx.fillRect(x0 + 40, y0 + 380, 720, 90); R.factory(ctx, x0 + 240, y0 + 340, 150, '#5E6B70', t); ctx.fillStyle = '#7A7F82'; ctx.fillRect(x0 + 320, y0 + 330, 140, 22); const pts = [[x0 + 460, y0 + 341], [x0 + 520, y0 + 390], [x0 + 600, y0 + 420]]; flow(ctx, pts, t, '#6A4A2A', { n: 6, speed: 0.6, r: 7 }); show(ctx, t, tw('mudah', u(9)), 1e9, () => pill(ctx, 'mudah dipantau', x0 + 600, y0 + 180, GRN, 24)); });
    show(ctx, t, u(10), 1e9, () => { const x1 = x0 + 840; panel(ctx, x1, y0, 800, 510, { acc: SUN }); text(ctx, 'SUMBER TERSEBAR', x1 + 30, y0 + 56, fS(40, 700), DARK); text(ctx, 'non-point source', x1 + 30, y0 + 100, fF(30), ACC);
      ctx.fillStyle = SEA; ctx.fillRect(x1 + 40, y0 + 400, 720, 70); ctx.fillStyle = '#9DBB6A'; ctx.beginPath(); ctx.moveTo(x1 + 40, y0 + 250); ctx.lineTo(x1 + 760, y0 + 360); ctx.lineTo(x1 + 760, y0 + 400); ctx.lineTo(x1 + 40, y0 + 400); ctx.fill(); for (let i = 0; i < 6; i++) B.rice(ctx, x1 + 90 + i * 110, y0 + 270 + i * 18, 80, t, 0.7, 2);
      for (let i = 0; i < 18; i++) { const ph = (t * 0.25 + hash01(i)) % 1; ctx.fillStyle = 'rgba(190,140,60,0.8)'; ctx.beginPath(); ctx.arc(x1 + 60 + hash01(i, 2) * 680 + ph * 30, y0 + 300 + ph * 110 + hash01(i, 3) * 20, 5, 0, 7); ctx.fill(); }
      show(ctx, t, tw('sulit', u(10)), 1e9, () => pill(ctx, 'sulit dikendalikan', x1 + 600, y0 + 180, RED, 24)); });
  });
}
// ---------------------------------------------------------------- ppm
function sPpm(ctx, t) {
  scene(ctx, t, 'ppm', () => { const a = SC.ppm[0];
    headline(ctx, 'Satuan ppm', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('part', u(11)), 1e9, () => text(ctx, 'part per million · satu per sejuta', 140, 220, fF(30), ACC));
    { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 760, 680, {}); text(ctx, '1 dari 1.000.000', x0 + 30, y0 + 56, fS(40, 700), D.fg);
      // zoom grid: 100x100 cells, each cell = 100 → one red speck
      const g = 100, cs = 6, gx = x0 + 80, gy = y0 + 90; ctx.fillStyle = '#D9E6EE'; ctx.fillRect(gx, gy, g * cs, g * cs); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; for (let i = 0; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(gx + i * 60, gy); ctx.lineTo(gx + i * 60, gy + 600); ctx.moveTo(gx, gy + i * 60); ctx.lineTo(gx + 600, gy + i * 60); ctx.stroke(); }
      show(ctx, t, tw('sejuta', u(11)), 1e9, () => { const b = 0.5 + 0.5 * Math.sin(t * 5); ctx.fillStyle = RED; ctx.fillRect(gx + 37 * cs, gy + 61 * cs, cs * 0.5, cs * 0.5); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx + 37 * cs, gy + 61 * cs, 20 + 10 * b, 0, 7); ctx.stroke(); text(ctx, 'grid ini = 10.000 · butuh 100 grid seperti ini', x0 + 380, y0 + 660, fM(16, 700), D.muted, 'center'); }); }
    show(ctx, t, u(12), 1e9, () => { const x1 = 960, y1 = 260; panel(ctx, x1, y1, 820, 200, { acc: O2 }); text(ctx, 'AIR', x1 + 30, y1 + 46, fM(18, 700), O2); text(ctx, '1 ppm ≈ 1 mg/L', x1 + 30, y1 + 130, fS(56, 700), D.fg); I.drop(ctx, x1 + 720, y1 + 110, 80, O2); });
    show(ctx, t, u(13), 1e9, () => { const x1 = 960, y1 = 480; panel(ctx, x1, y1, 820, 200, { acc: BODC }); text(ctx, 'TANAH / SEDIMEN', x1 + 30, y1 + 46, fM(18, 700), BODC); text(ctx, '1 ppm = 1 mg/kg', x1 + 30, y1 + 130, fS(56, 700), D.fg); ctx.fillStyle = '#8A6A48'; rrect(ctx, x1 + 660, y1 + 80, 120, 80, 10); ctx.fill(); });
    show(ctx, t, u(14), 1e9, () => { const x1 = 960, y1 = 700; panel(ctx, x1, y1, 820, 240, { acc: RED }); text(ctx, 'CONTOH · KADMIUM (Cd)', x1 + 30, y1 + 46, fM(18, 700), RED); text(ctx, '200 ppm = 200 mg Cd per L / kg', x1 + 30, y1 + 110, fS(34, 700), D.fg); show(ctx, t, u(15), 1e9, () => { text(ctx, 'baku mutu air minum ± 0,003 mg/L', x1 + 30, y1 + 160, fS(26, 700), D.muted); pill(ctx, 'tercemar berat', x1 + 680, y1 + 200, RED, 24); }); });
  });
}
// ---------------------------------------------------------------- DO, BOD, COD
function sDo(ctx, t) {
  scene(ctx, t, 'do', () => { const a = SC.do[0];
    headline(ctx, 'DO, BOD, dan COD', 140, 150, 60, D.fg, t, a + 0.1);
    // tank
    const x0 = 140, y0 = 260, w = 960, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    const org = clamp((t - u(21)) / 4) * (t < u(26) ? 1 : 1); const dov = lerp(0.85, 0.25, org * (t > u(22) ? 1 : 0.6));
    ctx.fillStyle = `rgb(${lerp(70, 110, org)},${lerp(140, 120, org)},${lerp(185, 90, org)})`; ctx.fillRect(x0, y0 + 120, w, h - 120);
    text(ctx, 'AIR SUNGAI', x0 + 30, y0 + 60, fM(18, 700), D.fg);
    show(ctx, t, u(17), 1e9, () => { for (let i = 0; i < Math.round(28 * dov); i++) { const ph = (t * 0.2 + hash01(i)) % 1; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x0 + 40 + hash01(i, 2) * (w - 80), y0 + h - 30 - ph * (h - 170), 7, 0, 7); ctx.fill(); text(ctx, 'O₂', x0 + 40 + hash01(i, 2) * (w - 80) + 10, y0 + h - 30 - ph * (h - 170) - 6, fM(12, 700), '#fff'); } for (let i = 0; i < 3; i++) { if (dov > 0.3) R.fish(ctx, x0 + 200 + i * 240 + Math.sin(t + i) * 30, y0 + 360 + i * 80, 70, '#F2E6C8', t + i); else deadFish(ctx, x0 + 200 + i * 240, y0 + 150, 50); } });
    show(ctx, t, u(20), 1e9, () => { for (let i = 0; i < 10; i++) { const x = x0 + 80 + hash01(i, 7) * (w - 160), y = y0 + 220 + hash01(i, 8) * (h - 320); ctx.fillStyle = '#6A4A2A'; ctx.beginPath(); ctx.ellipse(x, y, 16, 10, i, 0, 7); ctx.fill(); B.bacteria(ctx, x + 22, y - 8, 22, t + i); } });
    ctx.restore();
    // gauges on right
    const x1 = 1140;
    show(ctx, t, u(17), 1e9, () => { panel(ctx, x1, 260, 640, 250, { acc: O2 }); text(ctx, 'DO · oksigen terlarut', x1 + 30, 306, fM(18, 700), O2); text(ctx, 'dissolved oxygen', x1 + 610, 306, fF(24), O2, 'right'); o2bar(ctx, x1 + 30, 380, 580, dov, ''); text(ctx, (dov * 9).toFixed(1).replace('.', ',') + ' mg/L', x1 + 30, 460, fS(40, 700), dov < 0.45 ? RED : D.fg);
      show(ctx, t, u(19), 1e9, () => { const xx = x1 + 30 + 580 * 4 / 9; ctx.fillStyle = RED; ctx.fillRect(xx - 2, 366, 4, 54); text(ctx, '< 4 mg/L: ikan kesulitan', x1 + 610, 460, fM(16, 700), RED, 'right'); }); });
    show(ctx, t, u(20), 1e9, () => { panel(ctx, x1, 530, 640, 220, { acc: BODC }); text(ctx, 'BOD', x1 + 30, 576, fM(18, 700), BODC); text(ctx, 'biochemical oxygen demand', x1 + 610, 576, fF(22), BODC, 'right'); text(ctx, 'O₂ yang dipakai mikroba', x1 + 30, 636, fS(28, 700), D.fg); text(ctx, 'mengurai bahan organik · 5 hari', x1 + 30, 680, fS(24, 700), D.muted); const bv = clamp(0.15 + org * 0.8); o2bar(ctx, x1 + 30, 708, 580, bv, '', BODC); });
    show(ctx, t, u(22), 1e9, () => { panel(ctx, x1, 770, 640, 170, { acc: RED }); const k = pe(t, u(23), 0.6); text(ctx, 'BOD', x1 + 60, 860, fS(54, 700), BODC); text(ctx, '↑', x1 + 200, 860, fS(60, 700), BODC); text(ctx, 'DO', x1 + 360, 860, fS(54, 700), O2); ctx.save(); ctx.globalAlpha *= k; text(ctx, '↓', x1 + 470, 860, fS(60, 700), RED); ctx.restore(); text(ctx, 'berlawanan arah', x1 + 320, 910, fM(18, 700), D.muted, 'center'); });
    show(ctx, t, u(24), 1e9, () => { panel(ctx, 140, 790, 960, 150, { acc: '#6A4C93' }); text(ctx, 'COD · chemical oxygen demand', 170, 836, fM(18, 700), '#6A4C93'); text(ctx, 'oksidasi kimia · termasuk yang sulit terurai', 170, 890, fS(28, 700), D.fg); show(ctx, t, u(25), 1e9, () => pill(ctx, 'COD ≥ BOD', 960, 870, '#6A4C93', 30)); });
  });
}
// ---------------------------------------------------------------- eutrophication, five steps
const ST = [['hara berlebih', 'N & P · pupuk, deterjen, pakan', '#C08A2E'], ['ledakan alga', 'algal bloom · eceng gondok', ALG], ['alga mati', 'dalam jumlah besar', '#8A8A5A'], ['bakteri mengurai', 'menghabiskan O₂', BODC], ['ikan mati massal', 'O₂ terlarut anjlok', RED]];
function sEutro(ctx, t) {
  scene(ctx, t, 'eutro', () => { const a = SC.eutro[0];
    headline(ctx, 'Eutrofikasi', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(eutrophication),', u(26)), 1e9, () => text(ctx, 'eutrophication · lima langkah', 140, 220, fF(30), ACC));
    const T = [u(28), u(29), u(30), u(31), u(32)]; const step = T.reduce((s, x, i) => (t >= x - 0.1 ? i + 1 : s), 0);
    // lake cross-section
    const x0 = 140, y0 = 260, w = 1060, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    ctx.fillStyle = '#EAF2F6'; ctx.fillRect(x0, y0, w, 200); const murk = clamp(step / 4); ctx.fillStyle = `rgb(${lerp(70, 95, murk)},${lerp(140, 120, murk)},${lerp(185, 70, murk)})`; ctx.fillRect(x0, y0 + 200, w, h - 260); ctx.fillStyle = '#6A5A40'; ctx.fillRect(x0, y0 + h - 60, w, 60);
    // keramba + farmland
    ctx.strokeStyle = '#F2E6C8'; ctx.lineWidth = 3; for (let c = 0; c < 4; c++) ctx.strokeRect(x0 + 560 + c * 60, y0 + 196, 54, 50); ctx.fillStyle = '#9DBB6A'; ctx.fillRect(x0, y0 + 160, 220, 40); for (let i = 0; i < 3; i++) B.rice(ctx, x0 + 40 + i * 70, y0 + 160, 60, t, 0.7, 2); I.house(ctx, x0 + 980, y0 + 200, 70, '#8A7A6A');
    if (step >= 1) for (let i = 0; i < 26; i++) { const ph = (t * 0.25 + hash01(i)) % 1; const sx = i % 3 === 0 ? x0 + 220 : i % 3 === 1 ? x0 + 650 : x0 + 960; ctx.fillStyle = i % 2 ? '#C08A2E' : '#E0B040'; ctx.beginPath(); ctx.arc(sx + (hash01(i, 2) - 0.5) * 120, y0 + 200 + ph * 300, 5, 0, 7); ctx.fill(); }
    if (step >= 2) { const n = step >= 3 ? 60 : Math.round(60 * clamp((t - T[1]) / 2)); for (let i = 0; i < n; i++) { ctx.fillStyle = ALG; ctx.beginPath(); ctx.arc(x0 + 20 + hash01(i, 4) * (w - 40), y0 + 206 + hash01(i, 5) * 20, 12, 0, 7); ctx.fill(); } }
    if (step >= 3) for (let i = 0; i < 30; i++) { const ph = clamp((t - T[2]) / 4 + hash01(i, 6) * 0.3); ctx.fillStyle = '#7A7A4A'; ctx.beginPath(); ctx.arc(x0 + 40 + hash01(i, 7) * (w - 80), y0 + 230 + ph * (h - 300), 7, 0, 7); ctx.fill(); }
    if (step >= 4) for (let i = 0; i < 12; i++) B.bacteria(ctx, x0 + 60 + hash01(i, 9) * (w - 120), y0 + h - 90 - hash01(i, 8) * 60, 24, t + i);
    const dov = step >= 5 ? 0.06 : step >= 4 ? 0.3 : step >= 2 ? 0.7 : 0.85;
    for (let i = 0; i < 4; i++) { if (step >= 5) deadFish(ctx, x0 + 200 + i * 200, y0 + 222, 46); else R.fish(ctx, x0 + 200 + i * 200 + Math.sin(t + i) * 30, y0 + 380 + (i % 2) * 90, 60, '#F2E6C8', t + i); }
    ctx.restore();
    show(ctx, t, u(28) - 0.2, 1e9, () => { panel(ctx, x0 + 30, y0 + 30, 300, 80, {}); o2bar(ctx, x0 + 50, y0 + 76, 260, dov, 'O₂ terlarut'); });
    // step list
    ST.forEach(([h1, s, col], i) => show(ctx, t, T[i] - 0.1, 1e9, () => { const x1 = 1240, y1 = 260 + i * 124; panel(ctx, x1, y1, 540, 112, { acc: col }); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x1 + 50, y1 + 56, 28, 0, 7); ctx.fill(); text(ctx, String(i + 1), x1 + 50, y1 + 67, fS(30, 700), '#fff', 'center'); text(ctx, h1, x1 + 100, y1 + 52, fS(30, 700), D.fg); text(ctx, s, x1 + 100, y1 + 88, fM(16, 700), D.muted); if (step === i + 1) { ctx.strokeStyle = col; ctx.lineWidth = 4; rrect(ctx, x1, y1, 540, 112, 10); ctx.stroke(); } }));
    show(ctx, t, u(33), u(34), () => { panel(ctx, x0 + 30, y0 + 540, 1000, 110, { acc: SUN }); text(ctx, 'Toba · Maninjau · Cirata', x0 + 60, y0 + 590, fS(30, 700), D.fg); text(ctx, 'keramba jaring apung terlalu padat', x0 + 60, y0 + 630, fM(18, 700), '#B07A10'); });
    show(ctx, t, u(34), 1e9, () => { panel(ctx, x0 + 30, y0 + 540, 1000, 110, { acc: RED }); text(ctx, 'Laut: zona mati', x0 + 60, y0 + 600, fS(34, 700), D.fg); text(ctx, 'dead zone', x0 + 1000, y0 + 600, fF(32), RED, 'right'); });
  });
}
// ---------------------------------------------------------------- Amazon river types
const AM = [['AIR HITAM', 'Rio Negro', 'gelap seperti teh · asam humat · asam, miskin hara', '#2A1E14', '#4A3424'], ['AIR PUTIH', 'Solimões', 'cokelat keruh · sedimen Andes · kaya hara', '#A0784A', '#C49A64'], ['AIR JERNIH', 'Tapajós', 'perisai benua tua · sedimen sedikit', '#2E8A8A', '#5FB0A8']];
function sAmazon(ctx, t) {
  scene(ctx, t, 'amazon', () => { const a = SC.amazon[0];
    headline(ctx, 'Tiga tipe sungai Amazon', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(35), u(36) + 0.3, () => { panel(ctx, 140, 260, 1640, 160, { acc: ACC }); text(ctx, 'warna & kualitas air = cermin daerah alirannya', 170, 360, fS(42, 700), D.fg); });
    AM.forEach(([h1, nm, s, c1, c2], i) => show(ctx, t, u(37 + i) - 0.1, 1e9, () => { const x0 = 140 + i * 556, y0 = 450; panel(ctx, x0, y0, 528, 490, { acc: c1 }); ctx.save(); rrect(ctx, x0 + 24, y0 + 24, 480, 220, 12); ctx.clip(); const g = ctx.createLinearGradient(x0, y0, x0 + 480, y0 + 220); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(x0 + 24, y0 + 24, 480, 220); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let x = 0; x <= 480; x += 12) ctx.lineTo(x0 + 24 + x, y0 + 60 + k * 34 + 5 * Math.sin(x * 0.03 + t * 1.5 + k)); ctx.stroke(); } ctx.restore();
      text(ctx, h1, x0 + 30, y0 + 300, fS(40, 700), c1 === '#2A1E14' ? DARK : c1); text(ctx, nm, x0 + 30, y0 + 350, fF(32), D.muted); const L = s.split(' · '); L.forEach((ln, j) => text(ctx, '· ' + ln, x0 + 30, y0 + 400 + j * 30, fS(22, 700), D.fg)); }));
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[100.19, -0.32, 22, -150, 40], [100.18, -0.33, 16, -180, 32], [100.2, -0.31, 26, -120, 46]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-07', title: 'Pencemaran Air: ppm, BOD, DO, Eutrofikasi', sub: 'sumber titik & tersebar · ppm · DO, BOD, COD · eutrofikasi · tiga tipe sungai Amazon', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 3 · Pencemaran', next: 'Pencemaran Udara dan ISPU',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['def', 7], ['ppm', 11], ['do', 16], ['eutro', 26], ['amazon', 35], ['soal', 40], ['jebakan', 51], ['ringkas', 60], ['outro', 66]],
  TERMS: [['Sumber titik', 'point source', '', 9], ['Sumber tersebar', 'non-point source', '', 10], ['ppm', 'part per million', '', 11], ['Oksigen terlarut', 'dissolved oxygen', '', 17], ['BOD', 'biochemical oxygen demand', '', 20], ['Eutrofikasi', 'eutrophication', '', 26], ['Zona mati', 'dead zone', '', 34]],
  soal: {
    q: 'Hulu: DO 7,5 · BOD 2. Setelah permukiman: DO 4 · BOD 12. Setelah pabrik tahu: DO 1,5 · BOD 45 (mg/L). Pernyataan yang benar …',
    opts: ['DO naik ke hilir karena limbah organik', 'BOD naik, DO turun; terberat setelah pabrik tahu', 'Terberat di hulu karena BOD paling rendah', 'BOD dan DO selalu bergerak searah', 'Pabrik tahu tidak memengaruhi kualitas air'], ans: 1, optFs: 26,
    ansT: () => u(49),
    steps: () => [[u(47), 'Hulu → hilir: BOD naik, DO turun', 0, 32], [u(48), 'Limbah organik → mikroba menghabiskan O₂', 0, 30], [u(49), 'Terberat: setelah pabrik tahu', 1, 34], [u(50), 'Ke hilir DO pulih: self-purification', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(53), 'DO tinggi = BOD tinggi', 'BOD tinggi → oksigen terkuras → DO rendah', u(55)], [u(57), '1 ppm = 1 persen', '1% = 1/100 · 1 ppm = 1/1.000.000 → 1% = 10.000 ppm', u(59)]] },
  ringkas: { items: () => [[u(61), '1 ppm ≈ 1 mg/L (air) · 1 mg/kg (tanah)'], [u(62), 'DO tinggi = sehat · BOD, COD tinggi = tercemar · COD ≥ BOD'], [u(64), 'Eutrofikasi: hara → alga → alga mati → O₂ habis → ikan mati'], [u(65), 'Amazon: air hitam · air putih · air jernih']] },
  scenes: { hero: sHero, hook: sHook, def: sDef, ppm: sPpm, do: sDo, eutro: sEutro, amazon: sAmazon },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('maninjau'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.5, sunEl: 36, sunAz: 110, fogNear: 30, fogFar: 100, exposure: 1.05 }); },
});
