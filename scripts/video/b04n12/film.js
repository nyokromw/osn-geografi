// B04-12 · Teori Penduduk–Lingkungan dan Skenario Masa Depan · OSNGEO.id — Bab 4 (kit4): Ehrlich, Malthus (deret ukur vs hitung, positive/preventive checks), Boserup (Jatiluwih 3-D), Limits to Growth, IPAT, kurva Kuznets lingkungan, Global Scenario Group.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 315.1;
const ACC = '#7A5A1E', RED = '#C8452B', GRN = '#2F8A55', DARK = '#2A2418', BLU = '#2E5E9A', SUN = '#E9A520', PUR = '#6A4C93';
let S = null;
const ease = E.inOutSine;
const pill = (ctx, s, x, y, col, size = 26) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
function axes(ctx, x0, y0, w, h, xl, yl) { ctx.strokeStyle = D.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + h); ctx.lineTo(x0 + w, y0 + h); ctx.stroke(); text(ctx, xl, x0 + w, y0 + h + 34, fM(16, 700), D.muted, 'right'); text(ctx, yl, x0 + 10, y0 - 12, fM(16, 700), D.muted); }
function curve(ctx, f, x0, y0, w, h, p, col, lw = 5, dash = null) { ctx.strokeStyle = col; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.beginPath(); const n = 120; for (let i = 0; i <= n * p; i++) { const s = i / n, x = x0 + s * w, y = y0 + h - f(s) * h; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]); }
// ---------------------------------------------------------------- hook: The Population Bomb
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    cap(ctx, t, a + 0.2, 'PAUL EHRLICH · 1968', 'The Population Bomb');
    pop(ctx, t, a + 0.6, 420, 600, () => { ctx.save(); ctx.translate(420, 600); ctx.rotate(-0.06); ctx.fillStyle = '#1A1A1A'; rrect(ctx, -190, -270, 380, 540, 12); ctx.fill(); ctx.fillStyle = '#E04A2A'; ctx.beginPath(); ctx.arc(0, 40, 110, 0, 7); ctx.fill(); ctx.strokeStyle = '#E04A2A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(60, -50); ctx.quadraticCurveTo(110, -120, 150, -110); ctx.stroke(); const fl = 0.5 + 0.5 * Math.sin(t * 14); ctx.fillStyle = `rgba(255,${180 + 60 * fl},60,1)`; ctx.beginPath(); ctx.arc(152, -112, 12 + 5 * fl, 0, 7); ctx.fill();
      text(ctx, 'THE', 0, -200, fS(34, 700), '#fff', 'center'); text(ctx, 'POPULATION', 0, -156, fS(44, 700), '#fff', 'center'); text(ctx, 'BOMB', 0, -108, fS(44, 700), '#fff', 'center'); text(ctx, '1968', 0, 230, fM(24, 700), '#bbb', 'center'); ctx.restore(); });
    show(ctx, t, u(1), 1e9, () => { const x0 = 760, y0 = 260; panel(ctx, x0, y0, 1020, 200, { acc: RED }); text(ctx, 'RAMALAN', x0 + 28, y0 + 46, fM(18, 700), RED); text(ctx, '“ratusan juta mati kelaparan', x0 + 28, y0 + 108, fS(36, 700), D.fg); text(ctx, 'pada tahun 1970-an”', x0 + 28, y0 + 158, fS(36, 700), D.fg); });
    show(ctx, t, u(2), 1e9, () => pop(ctx, t, u(2), 1500, 330, () => { ctx.save(); ctx.translate(1560, 400); ctx.rotate(-0.12); ctx.strokeStyle = GRN; ctx.lineWidth = 6; rrect(ctx, -170, -46, 340, 92, 12); ctx.stroke(); text(ctx, 'TIDAK TERJADI', 0, 14, fS(38, 700), GRN, 'center'); ctx.restore(); }));
    show(ctx, t, u(3), 1e9, () => { const x0 = 760, y0 = 500, w = 1020, h = 440; panel(ctx, x0, y0, w, h, {}); text(ctx, 'DUNIA 1968 → 2020 (indeks, 1968 = 1)', x0 + 28, y0 + 46, fM(18, 700), ACC); const gx = x0 + 90, gy = y0 + 90, gw = w - 160, gh = h - 170; axes(ctx, gx, gy, gw, gh, 'tahun', ''); const p = pe(t, u(3), 3);
      const Y = (v) => (v - 1) / 2.2; curve(ctx, (s) => Y(1 + 1.2 * s), gx, gy, gw, gh, p, BLU); curve(ctx, (s) => Y(1 + 2.1 * s ** 1.05), gx, gy, gw, gh, p, GRN);
      show(ctx, t, u(3) + 2.4, 1e9, () => { text(ctx, 'penduduk ×2,2', gx + gw - 10, gy + gh - Y(2.2) * gh + 40, fS(26, 700), BLU, 'right'); text(ctx, 'pangan ×3', gx + gw - 10, gy + gh - Y(3.1) * gh - 12, fS(26, 700), GRN, 'right'); });
      text(ctx, '1968', gx, gy + gh + 34, fM(16, 700), D.muted, 'center'); text(ctx, '2020', gx + gw, gy + gh + 60, fM(16, 700), D.muted, 'center'); });
    show(ctx, t, u(4), 1e9, () => pill(ctx, 'siapa yang benar?', 420, 960, ACC, 32));
  });
}
// ---------------------------------------------------------------- Malthus
function sMalthus(ctx, t) {
  scene(ctx, t, 'malthus', () => { const a = SC.malthus[0];
    headline(ctx, 'Thomas Robert Malthus · 1798', 140, 150, 56, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1000, h = 680; panel(ctx, x0, y0, w, h, {});
    const gx = x0 + 90, gy = y0 + 80, gw = w - 160, gh = h - 200; axes(ctx, gx, gy, gw, gh, 'waktu', '');
    const geo = [1, 2, 4, 8, 16], ari = [1, 2, 3, 4, 5]; const X = (i) => gx + i / 4 * gw, Y = (v) => gy + gh - v / 16 * gh;
    show(ctx, t, u(8), 1e9, () => { geo.forEach((v, i) => show(ctx, t, tw(['satu,', 'dua,', 'empat,', 'delapan,', 'enam'][i], u(9)), 1e9, () => { pop(ctx, t, tw(['satu,', 'dua,', 'empat,', 'delapan,', 'enam'][i], u(9)), X(i), Y(v), () => { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(X(i), Y(v), 12, 0, 7); ctx.fill(); text(ctx, String(v), X(i) - 16, Y(v) - 16, fS(28, 700), RED, 'right'); }); if (i) { ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(i - 1), Y(geo[i - 1])); ctx.lineTo(X(i), Y(v)); ctx.stroke(); } })); });
    show(ctx, t, u(10), 1e9, () => { ari.forEach((v, i) => show(ctx, t, tw(['satu,', 'dua,', 'tiga,', 'empat,', 'lima.'][i], u(11)), 1e9, () => { ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(X(i), Y(v), 12, 0, 7); ctx.fill(); text(ctx, String(v), X(i) + 16, Y(v) + 34, fS(28, 700), GRN); if (i) { ctx.strokeStyle = GRN; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(i - 1), Y(ari[i - 1])); ctx.lineTo(X(i), Y(v)); ctx.stroke(); } })); });
    show(ctx, t, u(12), 1e9, () => { ctx.fillStyle = 'rgba(200,69,43,0.12)'; ctx.beginPath(); ctx.moveTo(X(1), Y(2)); for (let i = 1; i <= 4; i++) ctx.lineTo(X(i), Y(geo[i])); for (let i = 4; i >= 1; i--) ctx.lineTo(X(i), Y(ari[i])); ctx.fill(); text(ctx, 'kekurangan pangan', X(3.15), Y(10), fS(26, 700), RED, 'right'); });
    show(ctx, t, u(8), 1e9, () => { text(ctx, 'penduduk · deret ukur (geometrik)', x0 + 40, y0 + h - 70, fS(26, 700), RED); });
    show(ctx, t, u(10), 1e9, () => { text(ctx, 'pangan · deret hitung (aritmetik)', x0 + 40, y0 + h - 30, fS(26, 700), GRN); });
    show(ctx, t, u(14), 1e9, () => { const x1 = 1180, y1 = 260; panel(ctx, x1, y1, 600, 260, { acc: RED }); text(ctx, 'PENGENDALI POSITIF', x1 + 28, y1 + 46, fM(18, 700), RED); text(ctx, 'positive checks', x1 + 28, y1 + 84, fF(26), RED); text(ctx, 'kelaparan · wabah · perang', x1 + 28, y1 + 150, fS(30, 700), D.fg); text(ctx, 'kematian ↑', x1 + 28, y1 + 210, fM(20, 700), D.muted); });
    show(ctx, t, u(15), 1e9, () => { const x1 = 1180, y1 = 550; panel(ctx, x1, y1, 600, 230, { acc: BLU }); text(ctx, 'PENGENDALI PREVENTIF', x1 + 28, y1 + 46, fM(18, 700), BLU); text(ctx, 'preventive checks', x1 + 28, y1 + 84, fF(26), BLU); text(ctx, 'menunda pernikahan', x1 + 28, y1 + 150, fS(30, 700), D.fg); text(ctx, 'kelahiran ↓', x1 + 28, y1 + 200, fM(20, 700), D.muted); });
    show(ctx, t, u(16), 1e9, () => { const x1 = 1180, y1 = 810; panel(ctx, x1, y1, 600, 130, { acc: ACC }); text(ctx, 'Neo-Malthusian', x1 + 28, y1 + 62, fS(34, 700), ACC); text(ctx, 'mis. Ehrlich', x1 + 28, y1 + 104, fM(18, 700), D.muted); });
  });
}
// ---------------------------------------------------------------- Boserup: Jatiluwih (3-D)
const JT = [115.125, -8.372];
function sBoserup(ctx, t) {
  scene(ctx, t, 'boserup', () => { const a = SC.boserup[0], b = SC.boserup[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, JT[0], JT[1], 0, lerp(15, 9.5, k), lerp(-20, 25, k), lerp(32, 24, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'ESTER BOSERUP · 1965', 'kepadatan penduduk → inovasi');
    show(ctx, t, u(18), 1e9, () => { const x0 = W - 660, y0 = 260; panel(ctx, x0, y0, 600, 150, { acc: GRN }); text(ctx, 'penduduk padat', x0 + 28, y0 + 64, fS(32, 700), D.fg); text(ctx, '→ berinovasi', x0 + 28, y0 + 116, fS(32, 700), GRN); });
    const L = [['masa bera diperpendek', tw('memperpendek', u(19))], ['irigasi & terasering', tw('irigasi', u(19))], ['memakai pupuk', tw('pupuk.', u(19))]];
    show(ctx, t, u(19), 1e9, () => { const x0 = W - 660, y0 = 440; panel(ctx, x0, y0, 600, 250, { acc: ACC }); text(ctx, 'INTENSIFIKASI', x0 + 28, y0 + 46, fM(18, 700), ACC); L.forEach(([s, tt], i) => show(ctx, t, tt, 1e9, () => { ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(x0 + 44, y0 + 100 + i * 56, 8, 0, 7); ctx.fill(); text(ctx, s, x0 + 66, y0 + 110 + i * 56, fS(28, 700), D.fg); })); });
    show(ctx, t, u(21), 1e9, () => { pill(ctx, 'sawah berteras · Jatiluwih, Bali (subak)', 560, 960, GRN, 28); });
    show(ctx, t, u(22), 1e9, () => { const x0 = W - 660, y0 = 720; panel(ctx, x0, y0, 600, 130, { acc: SUN }); text(ctx, 'Revolusi Hijau', x0 + 28, y0 + 62, fS(34, 700), '#B07A10'); text(ctx, 'bukti pandangan optimis', x0 + 28, y0 + 104, fM(18, 700), D.muted); });
  }, { bg: false });
}
// ---------------------------------------------------------------- Limits to Growth
function sLimits(ctx, t) {
  scene(ctx, t, 'limits', () => { const a = SC.limits[0];
    headline(ctx, 'Limits to Growth', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.6, 1e9, () => text(ctx, 'Klub Roma · 1972 · model komputer', 680, 150, fF(34), ACC));
    const x0 = 140, y0 = 260, w = 1100, h = 680; panel(ctx, x0, y0, w, h, {}); text(ctx, 'SKENARIO “BUSINESS AS USUAL” · SKEMATIS', x0 + 28, y0 + 46, fM(18, 700), ACC);
    const gx = x0 + 80, gy = y0 + 90, gw = w - 140, gh = h - 190; axes(ctx, gx, gy, gw, gh, '1900 → 2100', ''); const p = pe(t, u(24), 9);
    const g = (c, s) => Math.exp(-((s - c) ** 2) / 0.04);
    const C = [[(s) => 0.95 - 0.8 / (1 + Math.exp(-(s - 0.62) * 14)), '#6A6A6A', 'sumber daya'], [(s) => 0.08 + 0.75 * g(0.6, s) * (s < 0.6 ? 1 : 1), GRN, 'pangan'], [(s) => 0.1 + 0.7 * (s < 0.7 ? 1 / (1 + Math.exp(-(s - 0.48) * 10)) : Math.exp(-((s - 0.7) ** 2) / 0.06) * 0.97), BLU, 'penduduk'], [(s) => 0.02 + 0.6 * g(0.72, s), RED, 'pencemaran']];
    C.forEach(([f, col, nm], i) => { curve(ctx, f, gx, gy, gw, gh, p, col, 5); show(ctx, t, u(24) + 2 + i * 0.6, 1e9, () => text(ctx, nm, gx + gw - 10, gy + 30 + i * 34, fS(24, 700), col, 'right')); });
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2; const xn = gx + gw * 0.6; ctx.beginPath(); ctx.moveTo(xn, gy); ctx.lineTo(xn, gy + gh); ctx.stroke(); ctx.setLineDash([]); text(ctx, '2020-an', xn, gy + gh + 34, fM(16, 700), D.muted, 'center');
    show(ctx, t, u(24), 1e9, () => { const x1 = 1280, y1 = 260; panel(ctx, x1, y1, 500, 330, { acc: RED }); text(ctx, 'JIKA TERUS TUMBUH', x1 + 28, y1 + 46, fM(18, 700), RED); ['penduduk', 'industri', 'pencemaran', 'pemakaian SDA'].forEach((s, i) => text(ctx, '↑ ' + s, x1 + 28, y1 + 110 + i * 52, fS(30, 700), D.fg)); });
    show(ctx, t, u(24) + 6, 1e9, () => { const x1 = 1280, y1 = 620; panel(ctx, x1, y1, 500, 200, { acc: RED }); text(ctx, 'batas tercapai', x1 + 28, y1 + 84, fS(38, 700), RED); text(ctx, '→ overshoot & collapse', x1 + 28, y1 + 146, fF(28), D.fg); });
  });
}
// ---------------------------------------------------------------- IPAT
function sIpat(ctx, t) {
  scene(ctx, t, 'ipat', () => { const a = SC.ipat[0];
    headline(ctx, 'Persamaan IPAT', 140, 150, 60, D.fg, t, a + 0.1);
    const T4 = [['I', 'impact', 'dampak', RED, tw('dampak', u(27))], ['P', 'population', 'penduduk', BLU, tw('penduduk', u(27))], ['A', 'affluence', 'konsumsi / orang', SUN, tw('konsumsi', u(27))], ['T', 'technology', 'teknologi', GRN, tw('teknologi', u(27))]];
    show(ctx, t, u(26), 1e9, () => { panel(ctx, 140, 260, 1640, 330, {}); const xs = [330, 790, 1170, 1550]; T4.forEach(([L, en, id, col, tt], i) => { pop(ctx, t, u(26) + i * 0.35, xs[i], 400, () => { ctx.fillStyle = col; rrect(ctx, xs[i] - 80, 320, 160, 160, 22); ctx.fill(); text(ctx, L, xs[i], 438, fS(110, 700), '#fff', 'center'); }); show(ctx, t, tt, 1e9, () => { text(ctx, id, xs[i], 530, fS(28, 700), col, 'center'); text(ctx, en, xs[i], 566, fF(24), D.muted, 'center'); }); });
      show(ctx, t, u(26) + 0.3, 1e9, () => text(ctx, '=', 560, 432, fS(90, 700), D.fg, 'center')); show(ctx, t, u(26) + 0.6, 1e9, () => { text(ctx, '×', 980, 432, fS(80, 700), D.fg, 'center'); text(ctx, '×', 1360, 432, fS(80, 700), D.fg, 'center'); }); });
    show(ctx, t, u(28), 1e9, () => { panel(ctx, 140, 620, 1640, 320, { acc: ACC }); text(ctx, 'PENDUDUK SAMA, DAMPAK BEDA', 170, 666, fM(18, 700), ACC);
      const B = [['negara X', 1, 1, BLU], ['negara Y', 1, 4, SUN]]; B.forEach(([nm, P, A, col], i) => { const x = 200 + i * 800, y = 720; for (let j = 0; j < 6; j++) I.person(ctx, x + 20 + j * 46, y + 60, 50, BLU); text(ctx, nm, x, y + 160, fS(28, 700), D.fg); const bw = pe(t, u(28) + 0.5 + i * 0.4, 1) * A * 90; ctx.fillStyle = RED; rrect(ctx, x + 330, y + 30, bw, 54, 8); ctx.fill(); text(ctx, 'I', x + 340 + bw, y + 70, fS(30, 700), RED); text(ctx, A === 1 ? 'konsumsi rendah' : 'konsumsi tinggi', x + 330, y + 130, fM(18, 700), D.muted); }); });
  });
}
// ---------------------------------------------------------------- environmental Kuznets curve
function sKuznets(ctx, t) {
  scene(ctx, t, 'kuznets', () => { const a = SC.kuznets[0];
    headline(ctx, 'Kurva Kuznets lingkungan', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(environmental', u(29)), 1e9, () => text(ctx, 'environmental Kuznets curve', 900, 150, fF(34), ACC));
    const x0 = 140, y0 = 260, w = 1100, h = 680; panel(ctx, x0, y0, w, h, {});
    const gx = x0 + 90, gy = y0 + 80, gw = w - 150, gh = h - 190; axes(ctx, gx, gy, gw, gh, 'pendapatan per orang →', 'pencemaran ↑');
    const f = (s) => 0.08 + 0.82 * Math.exp(-((s - 0.48) ** 2) / 0.05);
    curve(ctx, f, gx, gy, gw, gh, pe(t, u(30), 1.8), RED, 6);
    const st = [[0.12, 'agraris', u(31), GRN], [0.48, 'industrialisasi', u(32), RED], [0.86, 'teknologi bersih · aturan', u(33), BLU]];
    st.forEach(([s, nm, tt, col]) => show(ctx, t, tt, 1e9, () => { const x = gx + s * gw, y = gy + gh - f(s) * gh; pop(ctx, t, tt, x, y, () => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); }); text(ctx, nm, x, s > 0.7 ? y + 50 : y - 30, fS(26, 700), col, 'center'); }));
    show(ctx, t, u(30), 1e9, () => pill(ctx, 'U terbalik', gx + gw * 0.48, gy + gh - 40, RED, 26));
    show(ctx, t, u(34), 1e9, () => { curve(ctx, (s) => 0.1 + 0.85 * s ** 1.3, gx, gy, gw, gh, pe(t, u(34), 1.5), '#444', 4, [12, 10]); text(ctx, 'CO₂: terus naik', gx + gw - 10, gy + 20, fS(26, 700), '#444', 'right'); });
    show(ctx, t, u(31), 1e9, () => { const x1 = 1280, y1 = 260; panel(ctx, x1, y1, 500, 330, { acc: BLU }); text(ctx, 'TURUN KARENA', x1 + 28, y1 + 46, fM(18, 700), BLU); show(ctx, t, u(33), 1e9, () => ['teknologi lebih bersih', 'aturan lebih ketat', 'ekonomi beralih ke jasa'].forEach((s, i) => text(ctx, '· ' + s, x1 + 28, y1 + 120 + i * 60, fS(30, 700), D.fg))); });
    show(ctx, t, u(34), 1e9, () => { const x1 = 1280, y1 = 620; panel(ctx, x1, y1, 500, 320, { acc: RED }); text(ctx, 'KETERBATASAN', x1 + 28, y1 + 46, fM(18, 700), RED); text(ctx, 'tak berlaku untuk CO₂', x1 + 28, y1 + 116, fS(30, 700), D.fg);
      show(ctx, t, u(35), 1e9, () => { text(ctx, 'industri kotor dipindah', x1 + 28, y1 + 186, fS(30, 700), D.fg); text(ctx, 'ke negara lain', x1 + 28, y1 + 226, fS(30, 700), D.fg); const k = pe(t, u(35) + 0.5, 1.5); R.factory(ctx, lerp(x1 + 80, x1 + 400, k), y1 + 290, 60, '#555', t); }); });
  });
}
// ---------------------------------------------------------------- Global Scenario Group
function sGsg(ctx, t) {
  scene(ctx, t, 'gsg', () => { const a = SC.gsg[0];
    headline(ctx, 'Skenario masa depan', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.6, 1e9, () => text(ctx, 'Global Scenario Group', 790, 150, fF(34), ACC));
    panel(ctx, 140, 260, 1640, 680, {}); const ox = 300, oy = 600;
    ctx.fillStyle = DARK; ctx.beginPath(); ctx.arc(ox, oy, 18, 0, 7); ctx.fill(); text(ctx, 'sekarang', ox, oy + 56, fS(28, 700), DARK, 'center');
    const B = [[[1000, 380], 'Dunia Konvensional', 'Conventional Worlds', ['pasar bebas', 'reformasi kebijakan'], BLU, u(38)], [[1000, 600], 'Barbarisasi', 'Barbarization', ['keruntuhan', 'Dunia Benteng (Fortress World)'], RED, u(39)], [[1000, 820], 'Transisi Besar', 'Great Transitions', ['nilai berubah', '→ keberlanjutan'], GRN, u(40)]];
    B.forEach(([[ex, ey], nm, en, sub, col, tt]) => show(ctx, t, tt, 1e9, () => { const k = pe(t, tt, 1.2); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(ox, oy); const cx1 = ox + 300, n = 40; for (let i = 1; i <= n * k; i++) { const s = i / n; const x = (1 - s) ** 2 * ox + 2 * (1 - s) * s * cx1 + s * s * ex, y = (1 - s) ** 2 * oy + 2 * (1 - s) * s * oy + s * s * ey; ctx.lineTo(x, y); } ctx.stroke();
      if (k > 0.95) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ex, ey, 16, 0, 7); ctx.fill(); text(ctx, nm, ex + 40, ey - 6, fS(36, 700), col); text(ctx, en, ex + 40, ey + 32, fF(24), D.muted); text(ctx, sub.join(' · '), ex + 40, ey + 70, fM(18, 700), D.fg); } }));
    show(ctx, t, u(37), 1e9, () => text(ctx, '3 kelompok besar', 170, 310, fM(20, 700), ACC));
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[115.125, -8.372, 11, 0, 26], [115.12, -8.37, 9, 40, 22], [115.13, -8.375, 13, -40, 30]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-12', title: 'Teori Penduduk–Lingkungan dan Skenario Masa Depan', sub: 'Malthus · Boserup · Limits to Growth · IPAT · kurva Kuznets lingkungan · Global Scenario Group', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 4 · Pesisir dan global', next: 'Bab 4 selesai · ulangi soalnya, lalu lanjut ke bab berikutnya',
  gl: (t) => ['boserup'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['malthus', 7], ['boserup', 17], ['limits', 23], ['ipat', 25], ['kuznets', 29], ['gsg', 36], ['soal', 41], ['jebakan', 48], ['ringkas', 56], ['outro', 66]],
  TERMS: [['Deret ukur', 'geometric progression', '', 8], ['Pengendali positif', 'positive checks', '', 14], ['Pengendali preventif', 'preventive checks', '', 15], ['Batas pertumbuhan', 'Limits to Growth', '', 23], ['Kurva Kuznets', 'environmental Kuznets curve', '', 29], ['Dunia Benteng', 'Fortress World', '', 39]],
  soal: {
    q: 'Menurut persamaan IPAT, penduduk suatu negara naik dua kali lipat dan konsumsi per orang juga naik dua kali lipat. Agar dampak lingkungan tetap, faktor teknologi harus turun …',
    opts: ['25 %', '50 %', '75 %', '80 %', '400 %'], ans: 2, optFs: 34,
    ansT: () => u(45),
    steps: () => [[u(45), 'P × A = 2 × 2 = 4 kali semula', 1, 34], [u(46), 'I tetap → T = ¼ semula', 1, 34], [u(47), 'T turun 75 % · 4× lebih bersih', 0, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(50), 'Penduduk = deret hitung', 'Penduduk: deret ukur · pangan: deret hitung', u(51)], [u(54), 'Kuznets: ekonomi tumbuh → otomatis bersih', 'Butuh teknologi & kebijakan · tak berlaku untuk CO₂', u(55)]] },
  ringkas: { items: () => [[u(57), 'Malthus: penduduk deret ukur · pangan deret hitung'], [u(59), 'Boserup: tekanan penduduk → inovasi pertanian'], [u(61), 'Limits to Growth (1972) · IPAT: I = P × A × T'], [u(64), 'Kuznets: U terbalik · GSG: konvensional · barbarisasi · transisi besar']] },
  scenes: { hero: sHero, hook: sHook, malthus: sMalthus, boserup: sBoserup, limits: sLimits, ipat: sIpat, kuznets: sKuznets, gsg: sGsg },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('jatiluwih'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.3, sunEl: 40, sunAz: 110, fogNear: 20, fogFar: 60, exposure: 1.05 }); },
});
