// B03-12 · Hitungan Sumber Daya · OSNGEO.id — Bab 3 (kit4): R/P reserve life, hydropower P = ρgQhη (Cirata 3-D), electrification ratio, Falkenmark with population doubling, unit traps.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as N from './lib/energy.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 297.3;
const ACC = '#7A4FA0', OIL = '#1C2A30', SEA = '#1F7FA8', RED = '#C8452B', SUN = '#E9A520', GRN = '#2F8A55', STEEL = '#5E6B70', DARK = '#1C2A30';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const fmt = (v, d = 0) => v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
const arrow = (ctx, x1, y1, x2, y2, col, w = 6) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * 10, y2 + Math.sin(a) * 10); ctx.lineTo(x2 + Math.cos(a + 2.5) * 22, y2 + Math.sin(a + 2.5) * 22); ctx.lineTo(x2 + Math.cos(a - 2.5) * 22, y2 + Math.sin(a - 2.5) * 22); ctx.fill(); };
const pill = (ctx, s, x, y, col, size = 26, align = 'center') => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; const x0 = align === 'center' ? x - w / 2 : x; ctx.fillStyle = col; rrect(ctx, x0, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x0 + w / 2, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
// ---------------------------------------------------------------- hook: four problems, units matter
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    headline(ctx, 'Takut soal hitungan?', 140, 150, 60, D.fg, t, a + 0.1);
    const P = [['umur cadangan', 'R/P', (x, y) => R.barrel(ctx, x, y + 40, 80)], ['daya PLTA', 'P = ρgQhη', (x, y) => I.dam(ctx, x, y + 20, 110, STEEL)], ['rasio elektrifikasi', '%', (x, y) => I.bulb(ctx, x, y + 10, 80, SUN, 1)], ['indeks Falkenmark', 'm³/orang', (x, y) => I.drop(ctx, x, y + 10, 80, SEA)]];
    P.forEach(([s, f, g], i) => { const x0 = 140 + i * 420, y0 = 270; pop(ctx, t, u(0) + 0.6 + i * 0.5, x0 + 190, y0 + 200, () => { panel(ctx, x0, y0, 380, 420, { acc: ACC }); text(ctx, `SOAL ${i + 1}`, x0 + 30, y0 + 46, fM(18, 700), ACC); g(x0 + 190, y0 + 170); text(ctx, s, x0 + 30, y0 + 320, fS(28, 700), D.fg); text(ctx, f, x0 + 30, y0 + 366, fM(24, 700), ACC); }); });
    show(ctx, t, u(1), 1e9, () => { const x0 = 140, y0 = 730; const k1 = pe(t, tw('sedikit,', u(1)), 0.5), k2 = pe(t, tw('satuannya.', u(1)), 0.5);
      ctx.save(); ctx.globalAlpha *= k1; panel(ctx, x0, y0, 780, 150, { acc: GRN }); text(ctx, 'rumusnya sedikit', x0 + 30, y0 + 90, fS(40, 700), GRN); ctx.restore();
      ctx.save(); ctx.globalAlpha *= k2; panel(ctx, x0 + 820, y0, 820, 150, { acc: RED }); text(ctx, 'yang sering salah:', x0 + 850, y0 + 64, fS(26, 600), D.muted); ['juta', 'miliar', 'W', 'MW', '%'].forEach((s, i) => pill(ctx, s, x0 + 900 + i * 140, y0 + 112, RED, 26)); ctx.restore(); });
    show(ctx, t, u(3), 1e9, () => { ctx.save(); ctx.translate(1700, 200); ctx.rotate(-0.5); ctx.fillStyle = SUN; ctx.fillRect(-90, -10, 180, 20); ctx.fillStyle = '#F2C9A0'; ctx.beginPath(); ctx.moveTo(90, -10); ctx.lineTo(130, 0); ctx.lineTo(90, 10); ctx.fill(); ctx.restore(); });
    show(ctx, t, u(4) + 0.3, 1e9, () => { panel(ctx, 64, H - 180, 760, 120, { acc: ACC }); text(ctx, 'Hitungan sumber daya', 100, H - 102, fS(48, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- R/P intro
function sRp(ctx, t) {
  scene(ctx, t, 'rp', () => { const a = SC.rp[0];
    headline(ctx, 'Soal 1 · Umur cadangan', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(7), 1e9, () => text(ctx, 'reserve-to-production ratio · R/P', 140, 205, fF(36), ACC));
    { const x0 = 140, y0 = 270; panel(ctx, x0, y0, 760, 640, { acc: OIL }); text(ctx, 'CADANGAN TERBUKTI', x0 + 30, y0 + 46, fM(20, 700), OIL);
      const kk = clamp((t - u(9)) / 5); const n = 20, left = Math.round(n * (1 - kk));
      for (let i = 0; i < n; i++) { const x = x0 + 90 + (i % 5) * 140, y = y0 + 210 + Math.floor(i / 5) * 105; R.barrel(ctx, x, y, 70, i < left ? OIL : '#D8D4CC', i < left ? 1 : 0); }
      show(ctx, t, u(9), 1e9, () => { text(ctx, `tahun ke-${Math.round(kk * 20)}`, x0 + 30, y0 + 610, fS(30, 700), RED); text(ctx, 'produksi tetap tiap tahun', x0 + 730, y0 + 610, fS(22, 600), D.muted, 'right'); }); }
    show(ctx, t, u(8), 1e9, () => { const x0 = 960, y0 = 270; panel(ctx, x0, y0, 820, 400, { acc: ACC }); text(ctx, 'RUMUS', x0 + 30, y0 + 46, fM(20, 700), ACC);
      text(ctx, 'R/P =', x0 + 40, y0 + 226, fS(48, 700), ACC); text(ctx, 'cadangan terbukti', x0 + 480, y0 + 180, fS(40, 700), D.fg, 'center'); ctx.fillStyle = D.fg; ctx.fillRect(x0 + 200, y0 + 205, 560, 5); text(ctx, 'produksi per tahun', x0 + 480, y0 + 266, fS(40, 700), D.fg, 'center');
      show(ctx, t, u(9), 1e9, () => pill(ctx, 'hasil = tahun', x0 + 410, y0 + 350, GRN, 28)); });
    show(ctx, t, u(9) + 1, 1e9, () => { const x0 = 960, y0 = 700; panel(ctx, x0, y0, 820, 210, { acc: SUN }); text(ctx, 'barel ÷ (barel/tahun)', x0 + 40, y0 + 100, fM(32, 700), D.fg); text(ctx, '= tahun', x0 + 40, y0 + 160, fM(32, 700), GRN); });
  });
}
// ---------------------------------------------------------------- R/P is an assumption
function sRpCat(ctx, t) {
  scene(ctx, t, 'rpcat', () => { const a = SC.rpcat[0];
    headline(ctx, 'R/P bukan ramalan pasti', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1100, h = 640; panel(ctx, x0, y0, w, h, { acc: ACC }); text(ctx, 'SISA CADANGAN (miliar barel)', x0 + 30, y0 + 46, fM(18, 700), ACC);
    const px = x0 + 100, py = y0 + 560, pw = w - 160, ph = 460; const X = (yr) => px + yr / 35 * pw, Y = (v) => py - v / 3 * ph;
    ctx.strokeStyle = D.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py - ph); ctx.lineTo(px, py); ctx.lineTo(px + pw, py); ctx.stroke(); [0, 10, 20, 30].forEach((yr) => text(ctx, String(yr), X(yr), py + 34, fM(20, 700), D.fg, 'center')); text(ctx, 'tahun', px + pw, py + 34, fM(18, 700), D.muted, 'right'); [1, 2, 3].forEach((v) => text(ctx, String(v), px - 16, Y(v) + 6, fM(18, 700), D.fg, 'right'));
    const line = (col, t0, fn, end, lab) => { const k = clamp((t - t0) / 1.8); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 100 * k; i++) { const yr = end * i / 100; const v = fn(yr); i ? ctx.lineTo(X(yr), Y(v)) : ctx.moveTo(X(yr), Y(v)); } ctx.stroke(); if (k >= 1) pill(ctx, lab, X(end), py - 30, col, 20); };
    line(STEEL, a + 0.4, (yr) => 3 - 0.15 * yr, 20, '20 th');
    show(ctx, t, u(16), 1e9, () => line(RED, u(16), (yr) => 3 - 0.15 * yr - 0.006 * yr * yr, 14.6, '± 15 th'));
    show(ctx, t, u(17), 1e9, () => line(GRN, u(17), (yr) => (yr < 8 ? 3 - 0.15 * yr : 3 - 0.15 * yr + 1.2), 28, '± 28 th'));
    const C = [[u(16), RED, 'produksi naik', 'umur lebih pendek'], [u(17), GRN, 'cadangan baru ditemukan', 'umur lebih panjang'], [u(18), ACC, 'R/P = anggapan', 'produksi dianggap tetap']];
    C.forEach(([t0, c, l1, l2], i) => pop(ctx, t, t0 - 0.1, 1520, 340 + i * 220, () => { panel(ctx, 1280, 260 + i * 220, 500, 190, { acc: c }); text(ctx, l1, 1310, 340 + i * 220, fS(28, 700), c); text(ctx, l2, 1310, 390 + i * 220, fS(26, 600), D.fg); }));
  });
}
// ---------------------------------------------------------------- PLTA givens over Cirata (3-D)
function sPlta(ctx, t) {
  scene(ctx, t, 'plta', () => { const a = SC.plta[0], b = SC.plta[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 107.335, -6.70, 0, lerp(24, 14, k), lerp(-130, -90, k), lerp(46, 30, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'SOAL 2 · DAYA PLTA', 'hydropower · contoh: Waduk Cirata');
    show(ctx, t, u(20), 1e9, () => { const x0 = W - 720, y0 = 260; panel(ctx, x0, y0, 660, 170, { acc: SEA }); text(ctx, 'RUMUS', x0 + 30, y0 + 44, fM(18, 700), SEA); text(ctx, 'P = ρ · g · Q · h · η', x0 + 30, y0 + 120, fS(52, 700), D.fg); });
    const G = [['Q', '50 m³/s', 'debit', tw('debit', u(21))], ['h', '80 m', 'tinggi jatuh', tw('tinggi', u(21))], ['η', '85% = 0,85', 'efisiensi', tw('efisiensi', u(21))], ['ρ', '1.000 kg/m³', 'massa jenis air', tw('Massa', u(22))], ['g', '9,8 m/s²', 'gravitasi', tw('gravitasi', u(22))]];
    G.forEach(([s, v, d, t0], i) => pop(ctx, t, t0 - 0.1, W - 390, 500 + i * 86, () => { const x0 = W - 720, y = 460 + i * 86; ctx.fillStyle = 'rgba(255,255,255,0.95)'; rrect(ctx, x0, y, 660, 72, 12); ctx.fill(); text(ctx, s, x0 + 30, y + 50, fS(36, 700), SEA); text(ctx, v, x0 + 100, y + 48, fM(30, 700), D.fg); text(ctx, d, x0 + 630, y + 46, fS(22, 600), D.muted, 'right'); }));
    show(ctx, t, u(23), 1e9, () => pill(ctx, 'Berapa MW?', W - 390, 940, RED, 34));
    { const [x, y, ok] = scr(107.335, -6.70, 0.03); if (ok) show(ctx, t, a + 1, 1e9, () => tag(ctx, 'Waduk Cirata', x, y, SEA, { size: 20, align: 'center' })); }
  }, { bg: false });
}
// ---------------------------------------------------------------- PLTA calculation chain
function sPltaHit(ctx, t) {
  scene(ctx, t, 'pltahit', () => { const a = SC.pltahit[0]; const kq = E.inOutCubic(clamp((t - u(31) + 0.3) / 1.2));
    headline(ctx, kq < 0.5 ? 'Kalikan satu per satu' : 'Cara cepat', 140, 150, 60, D.fg, t, a + 0.1);
    if (kq < 1) { ctx.save(); ctx.globalAlpha *= 1 - kq; const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 660, { acc: SEA });
      const ST = [[u(25), '1.000 × 9,8', '= 9.800'], [u(26), '× 50', '= 490.000'], [u(27), '× 80', '= 39.200.000'], [u(28), '× 0,85', '= 33.320.000 W'], [u(29), '÷ 1.000.000', '= 33,32 MW']];
      ST.forEach(([t0, l, r], i) => pop(ctx, t, t0 - 0.1, x0 + 400, y0 + 90 + i * 100, () => { const y = y0 + 60 + i * 100; text(ctx, l, x0 + 80, y + 50, fM(40, 700), D.fg); text(ctx, r, x0 + 560, y + 50, fM(40, 700), i === 4 ? SEA : i === 3 ? D.fg : D.muted); if (i === 3) tag(ctx, 'watt', x0 + 1160, y + 36, STEEL, { size: 20 }); if (i === 4) tag(ctx, 'W → MW', x0 + 1160, y + 36, RED, { size: 20 }); }));
      show(ctx, t, u(30), 1e9, () => pill(ctx, '≈ 33 MW', x0 + 1300, y0 + 590, GRN, 44)); ctx.restore(); }
    if (kq > 0) { ctx.save(); ctx.globalAlpha *= kq; const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 300, { acc: GRN }); text(ctx, 'UNTUK AIR: ρ × g ≈ 1.000 × 10 = 10.000', x0 + 30, y0 + 50, fM(22, 700), GRN);
      text(ctx, 'P (kW) ≈ 10 × Q × h × η', x0 + 820, y0 + 190, fS(72, 700), D.fg, 'center');
      show(ctx, t, u(33), 1e9, () => { const x1 = 140, y1 = 600; panel(ctx, x1, y1, 1640, 300, { acc: SEA }); text(ctx, '10 × 50 × 80 × 0,85', x1 + 60, y1 + 130, fM(48, 700), D.fg); text(ctx, '= 34.000 kW', x1 + 60, y1 + 220, fM(48, 700), SEA); text(ctx, '≈ 34 MW', x1 + 820, y1 + 220, fS(48, 700), GRN);
        show(ctx, t, u(34), 1e9, () => { ctx.fillStyle = '#EEF3EE'; rrect(ctx, x1 + 1120, y1 + 60, 480, 180, 16); ctx.fill(); text(ctx, 'hasil teliti 33,3 MW', x1 + 1150, y1 + 130, fS(26, 700), D.fg); text(ctx, 'cukup untuk', x1 + 1150, y1 + 176, fS(24, 600), D.muted); text(ctx, 'memilih jawaban', x1 + 1150, y1 + 210, fS(24, 600), D.muted); }); }); ctx.restore(); }
  });
}
// ---------------------------------------------------------------- electrification ratio
function sElek(ctx, t) {
  scene(ctx, t, 'elek', () => { const a = SC.elek[0];
    headline(ctx, 'Soal 3 · Rasio elektrifikasi', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 900, 680, { acc: SUN }); text(ctx, '1 RUMAH = 250 RUMAH TANGGA', x0 + 30, y0 + 46, fM(18, 700), '#B07A10');
    const lit = t < u(37) ? 0 : Math.round(43 * clamp((t - u(37)) / 2)); const extra = t < u(41) ? 0 : Math.round(4.5 * clamp((t - u(41)) / 1.5));
    for (let i = 0; i < 50; i++) { const c = i % 10, r = Math.floor(i / 10); const x = x0 + 100 + c * 78, y = y0 + 150 + r * 86; const on = i < lit, add = !on && i < 43 + extra; pop(ctx, t, u(36) + i * 0.02, x, y, () => { I.house(ctx, x, y + 30, 60, on ? SUN : add ? GRN : '#C9C4BA'); if (on) { ctx.fillStyle = 'rgba(255,220,120,0.5)'; ctx.beginPath(); ctx.arc(x, y + 10, 34, 0, 7); ctx.fill(); } }); }
    show(ctx, t, u(36), 1e9, () => text(ctx, `total ${fmt(12500)} RT`, x0 + 30, y0 + 680 - 40, fS(28, 700), D.fg));
    show(ctx, t, u(37), 1e9, () => text(ctx, `berlistrik ${fmt(Math.round(lit * 250))} RT`, x0 + 870, y0 + 680 - 40, fS(28, 700), '#B07A10', 'right'));
    show(ctx, t, u(39), 1e9, () => { const x1 = 1080, y1 = 260; panel(ctx, x1, y1, 700, 300, { acc: ACC }); text(ctx, 'RASIO ELEKTRIFIKASI', x1 + 30, y1 + 46, fM(18, 700), ACC); text(ctx, '10.750 ÷ 12.500 × 100%', x1 + 30, y1 + 130, fM(34, 700), D.fg); show(ctx, t, tw('persen.', u(39)) - 0.5, 1e9, () => text(ctx, '= 86%', x1 + 30, y1 + 230, fS(72, 700), ACC)); });
    show(ctx, t, u(40), 1e9, () => { const x1 = 1080, y1 = 590; panel(ctx, x1, y1, 700, 350, { acc: GRN }); text(ctx, 'TARGET 95%', x1 + 30, y1 + 46, fM(18, 700), GRN); text(ctx, '95% × 12.500 = 11.875', x1 + 30, y1 + 120, fM(34, 700), D.fg);
      show(ctx, t, u(41), 1e9, () => { text(ctx, '11.875 − 10.750', x1 + 30, y1 + 190, fM(34, 700), D.fg); text(ctx, '= 1.125 RT lagi', x1 + 30, y1 + 280, fS(56, 700), GRN); }); });
  });
}
// ---------------------------------------------------------------- Falkenmark with doubling
const FK = [[0, 500, '#8E2A1E', 'kelangkaan mutlak'], [500, 1000, RED, 'kelangkaan air'], [1000, 1700, SUN, 'tekanan air'], [1700, 2400, GRN, 'cukup']];
function sFalk(ctx, t) {
  scene(ctx, t, 'falk', () => { const a = SC.falk[0];
    headline(ctx, 'Soal 4 · Gabungan', 140, 150, 60, D.fg, t, a + 0.1);
    { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 760, 420, { acc: SEA }); text(ctx, 'PULAU', x0 + 30, y0 + 46, fM(18, 700), SEA); ctx.fillStyle = '#9CC9E0'; ctx.fillRect(x0 + 20, y0 + 70, 720, 330); ctx.fillStyle = '#E4D7B5'; ctx.beginPath(); ctx.ellipse(x0 + 380, y0 + 250, 300, 130, -0.1, 0, 7); ctx.fill();
      show(ctx, t, u(43), 1e9, () => { I.drop(ctx, x0 + 200, y0 + 230, 70, SEA); text(ctx, '2,4 miliar m³/th', x0 + 120, y0 + 330, fS(24, 700), SEA); });
      const doub = clamp((t - u(44)) / 2); const n = 4 + Math.round(4 * doub); for (let i = 0; i < n; i++) I.person(ctx, x0 + 380 + (i % 4) * 50, y0 + 230 + Math.floor(i / 4) * 80, 50, i < 4 ? STEEL : RED);
      show(ctx, t, u(43) + 1, 1e9, () => text(ctx, doub > 0.5 ? '4 juta jiwa (30 th lagi)' : '2 juta jiwa', x0 + 600, y0 + 390, fS(22, 700), doub > 0.5 ? RED : D.fg, 'center')); }
    show(ctx, t, u(46), 1e9, () => { const x0 = 940, y0 = 260; panel(ctx, x0, y0, 840, 420, { acc: ACC }); text(ctx, 'HITUNG', x0 + 30, y0 + 46, fM(18, 700), ACC);
      text(ctx, 'sekarang: 2,4 miliar ÷ 2 juta', x0 + 30, y0 + 110, fM(28, 700), D.fg); show(ctx, t, tw('ratus', u(46)), 1e9, () => { text(ctx, '= 1.200 m³/orang/th', x0 + 30, y0 + 160, fM(30, 700), SUN); });
      show(ctx, t, u(47), 1e9, () => { text(ctx, '30 th lagi: 2,4 miliar ÷ 4 juta', x0 + 30, y0 + 260, fM(28, 700), D.fg); show(ctx, t, tw('enam', u(47)), 1e9, () => text(ctx, '= 600 m³/orang/th', x0 + 30, y0 + 310, fM(30, 700), RED)); }); });
    { const x0 = 140, y0 = 760, w = 1640, h = 90; const X = (v) => x0 + w * v / 2400; FK.forEach(([p, q, c, s]) => { ctx.fillStyle = c; ctx.fillRect(X(p), y0, X(q) - X(p), h); text(ctx, s, (X(p) + X(q)) / 2, y0 + 56, fS(24, 700), '#fff', 'center'); }); [500, 1000, 1700].forEach((v) => text(ctx, fmt(v), X(v), y0 + h + 30, fM(20, 700), D.fg, 'center'));
      const mk = (v, t0, col, lab) => show(ctx, t, t0, 1e9, () => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(X(v), y0 - 4); ctx.lineTo(X(v) - 16, y0 - 34); ctx.lineTo(X(v) + 16, y0 - 34); ctx.fill(); pill(ctx, lab, X(v), y0 - 60, col, 22); });
      show(ctx, t, tw('tekanan', u(46)), 1e9, () => { const v = t < tw('enam', u(47)) ? 1200 : lerp(1200, 600, E.inOutCubic(clamp((t - tw('enam', u(47))) / 1.5))); mk(v, 0, v > 1000 ? '#B07A10' : RED, v > 1000 ? 'sekarang 1.200' : '30 th lagi 600'); }); }
    show(ctx, t, u(48), 1e9, () => { const x0 = 140, y0 = 920; ctx.fillStyle = DARK; rrect(ctx, x0, y0, 1640, 80, 40); ctx.fill(); text(ctx, 'sumber daya tetap + penduduk naik → per kapita turun', x0 + 820, y0 + 52, fS(32, 700), '#fff', 'center'); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[107.335, -6.70, 20, -120, 40], [107.31, -6.71, 16, -150, 34], [107.34, -6.69, 24, -90, 46]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-12', title: 'Hitungan Sumber Daya', sub: 'umur cadangan R/P · daya PLTA · rasio elektrifikasi · indeks Falkenmark', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 5 · Terapan dan hitungan', next: 'Bab 4 · sampai jumpa di bab berikutnya',
  gl: (t) => ['plta'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['rp', 6], ['soal', 10], ['rpcat', 15], ['plta', 19], ['pltahit', 24], ['elek', 35], ['falk', 42], ['jebakan', 50], ['ringkas', 61], ['outro', 67]],
  TERMS: [['Rasio cadangan-produksi', 'reserve-to-production ratio', '', 7], ['Daya PLTA', 'hydropower output', '', 20], ['Efisiensi', 'efficiency (η)', '', 21], ['Rasio elektrifikasi', 'electrification ratio', '', 35], ['Indeks Falkenmark', 'Falkenmark indicator', '', 45]],
  soal: {
    q: 'Sebuah negara memiliki cadangan minyak terbukti 3 miliar barel dan memproduksi 150 juta barel per tahun. Umur cadangannya adalah …',
    opts: ['2 tahun', '20 tahun', '200 tahun', '0,05 tahun', '50 tahun'], ans: 1, optFs: 28,
    ansT: () => u(14),
    steps: () => [[u(13), '3 miliar = 3.000 juta barel', 0, 34], [u(14), '3.000 juta ÷ 150 juta = 20 tahun', 1, 34]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(52), 'Salah satuan (juta/miliar, W/MW, MW/MWh)', 'Tulis satuan tiap langkah · 1 m³ = 1.000 L', u(55)], [u(58), 'Efisiensi 85% dikali 85', 'Tulis 0,85 · kalau lupa hasil 100× lipat', u(59)]] },
  ringkas: { items: () => [[u(62), 'Umur cadangan = cadangan ÷ produksi/tahun'], [u(63), 'PLTA: P = ρgQhη ≈ 10·Q·h·η kW'], [u(64), 'Elektrifikasi = RT berlistrik ÷ seluruh RT'], [u(65), 'Falkenmark = air terbarukan ÷ penduduk']] },
  scenes: { hero: sHero, hook: sHook, rp: sRp, rpcat: sRpCat, plta: sPlta, pltahit: sPltaHit, elek: sElek, falk: sFalk },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('cirata'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 2.2, sunEl: 48, sunAz: 120, fogNear: 30, fogFar: 120, exposure: 1.15 }); },
});
