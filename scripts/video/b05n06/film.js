// B05-06 · Batas Lempeng Divergen dan Konvergen · OSNGEO.id — Bab 5 (kit4): Palung Mariana vs Everest, globe 7 lempeng + gempa, punggung & rifting (peta Afrika Timur–Laut Merah), tiga tipe konvergen (penampang animasi + globe), Wadati–Benioff, susunan busur, Nias 3-D.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as T from './lib/tect.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 309.7;
const ACC = '#1F4E8C', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418', BRN = '#7A4A20';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let S = null, W110 = null, W50 = null;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const tri = (ctx, x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.9, y + r * 0.6); ctx.lineTo(x - r * 0.9, y + r * 0.6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); };
// ---------------------------------------------------------------- hook: Mariana vs Everest
const MR = [142.2, 11.35];
function profile(ctx, x0, y0, w, h, t, k) { // depth profile: sea level, trench to 11 km; Everest drops in
  const sl = y0 + 90, km = (h - 120) / 11.5; ctx.fillStyle = '#DCEBF5'; ctx.fillRect(x0, y0, w, sl - y0); ctx.fillStyle = T.TC.sea; ctx.fillRect(x0, sl, w, h - 90);
  const tx = x0 + w * 0.55, fl = sl + 5.5 * km, bot = sl + 10.99 * km; ctx.fillStyle = '#5B6770'; ctx.beginPath(); ctx.moveTo(x0, fl); ctx.lineTo(tx - 140, fl + 30); ctx.lineTo(tx - 30, bot); ctx.lineTo(tx + 20, bot); ctx.lineTo(tx + 120, fl - 40); ctx.lineTo(x0 + w, fl - 60); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0, y0 + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5; for (const d of [0, 2, 4, 6, 8, 10]) { const y = sl + d * km; ctx.beginPath(); ctx.moveTo(x0 + 10, y); ctx.lineTo(x0 + 90, y); ctx.stroke(); text(ctx, `${d} km`, x0 + 14, y - 5, fM(14, 700), '#fff'); } ctx.setLineDash([]);
  text(ctx, '10.994 m', tx + 30, bot - 6, fM(18, 700), '#fff'); dot(ctx, tx - 5, bot, 6, RED);
  if (k > 0) { const e = ease(clamp(k)); const hb = 8.85 * km, yb = lerp(sl - hb - 30, bot, e); ctx.fillStyle = 'rgba(122,74,32,0.92)'; ctx.beginPath(); ctx.moveTo(tx - 5 - 70, yb); ctx.lineTo(tx - 5, yb - hb); ctx.lineTo(tx - 5 + 70, yb); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#F2F5F8'; ctx.beginPath(); ctx.moveTo(tx - 5 - 14, yb - hb + 32); ctx.lineTo(tx - 5, yb - hb); ctx.lineTo(tx - 5 + 14, yb - hb + 32); ctx.fill();
    if (e > 0.98) { const top = yb - hb; ctx.strokeStyle = SUN; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx + 90, sl); ctx.lineTo(tx + 90, top); ctx.stroke(); arrow(ctx, tx + 90, sl + 10, tx + 90, sl, SUN, 4, 10); text(ctx, '± 2,1 km', tx + 104, (sl + top) / 2 + 8, fS(28, 700), '#fff'); } }
}
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    const ph = t < u(2) ? 0 : t < u(3) + 0.3 ? 1 : 2; const BX = { x: 140, y: 230, w: 1000, h: 700 };
    if (ph === 0) { const k = ease(clamp((t - a) / 7)); const g = G.globeProj(lerp(60, MR[0], k), lerp(20, MR[1] + 8, k), 360, 640, 590); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { only: ['mariana', 'japan'], glowT: 1, kT: pe(t, a + 2, 1.5) }); show(ctx, t, a + 3.5, 1e9, () => { const q = g(MR[0], MR[1]); if (q) { const r = 12 + 6 * Math.sin(t * 5); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.stroke(); dot(ctx, q[0], q[1], 6, RED); tag(ctx, 'Challenger Deep', q[0] + 24, q[1] + 30, RED, { size: 20 }); } }); }
    else if (ph === 1) { ctx.save(); ctx.globalAlpha *= pe(t, u(2), 0.4); panel(ctx, BX.x, BX.y, BX.w, BX.h, {}); ctx.save(); rrect(ctx, BX.x + 8, BX.y + 8, BX.w - 16, BX.h - 16, 12); ctx.clip(); profile(ctx, BX.x + 8, BX.y + 8, BX.w - 16, BX.h - 16, t, pe(t, u(2) + 1, 2.5)); ctx.restore(); text(ctx, 'Everest 8.849 m', BX.x + 40, BX.y + 60, fS(26, 700), BRN); ctx.restore(); }
    else { const G0 = T.subGeom(BX, 'oo'); ctx.save(); ctx.globalAlpha *= pe(t, u(3) + 0.3, 0.5); T.subd(ctx, G0, t, { prism: 0, basin: 0, erupt: 0.6 }); ctx.restore(); show(ctx, t, u(4), 1e9, () => { const [x, y] = G0.top(G0.depthS(60)); arrow(ctx, x - 140, y - 60, x + 20, y + 40, '#fff', 8, 24, pe(t, u(4), 1)); tag(ctx, 'lempeng menukik (menunjam)', x - 300, y - 80, ACC, { size: 20 }); }); }
    if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PALUNG MARIANA', 'Titik terdalam di permukaan Bumi');
    show(ctx, t, u(1), u(3), () => { const x0 = 1200, y0 = 260; panel(ctx, x0, y0, 580, 190, { acc: ACC }); text(ctx, 'KEDALAMAN', x0 + 28, y0 + 50, fM(18, 700), ACC); text(ctx, '± 11.000 m', x0 + 28, y0 + 134, fS(64, 700), D.fg); });
    show(ctx, t, u(2), u(3), () => { const x0 = 1200, y0 = 480; panel(ctx, x0, y0, 580, 190, { acc: BRN }); text(ctx, 'EVEREST DIMASUKKAN', x0 + 28, y0 + 50, fM(18, 700), BRN); text(ctx, 'puncaknya masih', x0 + 28, y0 + 104, fS(32, 700), D.fg); text(ctx, 'terendam > 2 km', x0 + 28, y0 + 152, fS(32, 700), ACC); });
    show(ctx, t, u(3), 1e9, () => { const x0 = 1200, y0 = 260; panel(ctx, x0, y0, 580, 160, {}); text(ctx, 'terbentuk oleh erosi', x0 + 28, y0 + 92, fS(32, 700), D.muted); const k = pe(t, u(3) + 0.8, 0.4); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 20, y0 + 82); ctx.lineTo(x0 + 20 + 360 * k, y0 + 82); ctx.stroke(); text(ctx, '✗', x0 + 420, y0 + 100, fS(48, 700), RED); });
    show(ctx, t, u(4), 1e9, () => { const x0 = 1200, y0 = 450; panel(ctx, x0, y0, 580, 160, { acc: ACC }); text(ctx, 'satu lempeng menukik', x0 + 28, y0 + 74, fS(32, 700), D.fg); text(ctx, 'ke bawah lempeng lain', x0 + 28, y0 + 124, fS(32, 700), ACC); });
    show(ctx, t, u(5), 1e9, () => popAt(ctx, t, u(5), 1490, 720, () => { pill(ctx, 'BATAS DIVERGEN & KONVERGEN', 0, 0, RED, 30); text(ctx, 'divergent · convergent boundaries', 0, 70, fF(28), ACC, 'center'); }));
  });
}
// ---------------------------------------------------------------- the plates on a globe
const PLN = [['Pasifik', -150, 5, 0], ['Amerika Utara', -100, 48, 0], ['Eurasia', 75, 50, 0], ['Afrika', 18, 3, 0], ['Antarktika', 30, -75, 0], ['Indo-Australia', 105, -25, 0], ['Amerika Selatan', -58, -18, 0], ['Filipina', 132, 15, 1], ['Nazca', -88, -18, 1], ['Karibia', -75, 15, 1]];
function sLempeng(ctx, t) {
  scene(ctx, t, 'lempeng', () => { const a = SC.lempeng[0];
    const lon = -110 + (t - a) * 13; const g = G.globeProj(lon, 8, 400, 620, 590); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { kT: pe(t, a + 0.5, 2), kR: pe(t, a + 0.5, 2), kC: pe(t, a + 0.5, 2) }); T.globeQuakes(ctx, g, t, pe(t, u(9), 2));
    PLN.forEach(([s, lo, la, mn]) => show(ctx, t, tw(s.split(' ')[0].replace('-Australia', ''), u(8)), 1e9, () => { const q = g(lo, la); if (q) pill(ctx, s, q[0], q[1], mn ? '#6A6A6A' : '#9A6A10', mn ? 18 : 22); }));
    if (PL.on) return;
    headline(ctx, 'Tektonik lempeng', 1120, 150, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'plate tectonics', 1120, 210, fF(32), ACC));
    show(ctx, t, a + 1, 1e9, () => { const x0 = 1120, y0 = 260; panel(ctx, x0, y0, 660, 170, {}); text(ctx, 'menyatukan', x0 + 28, y0 + 50, fM(18, 700), ACC); text(ctx, 'apungan benua', x0 + 28, y0 + 100, fS(30, 700), D.fg); text(ctx, '+ pemekaran dasar samudra', x0 + 28, y0 + 145, fS(30, 700), D.fg); });
    show(ctx, t, u(8), 1e9, () => { const x0 = 1120, y0 = 460; panel(ctx, x0, y0, 660, 230, { acc: '#9A6A10' }); text(ctx, '7 LEMPENG BESAR', x0 + 28, y0 + 50, fM(18, 700), '#9A6A10'); text(ctx, '+ lempeng kecil: Filipina, Nazca, Karibia', x0 + 28, y0 + 200, fM(17, 700), D.muted);
      PLN.slice(0, 7).forEach(([s], i) => show(ctx, t, tw(s.split(' ')[0].replace('-Australia', ''), u(8)), 1e9, () => text(ctx, s, x0 + 28 + (i % 3) * 210, y0 + 96 + Math.floor(i / 3) * 34, fS(22, 700), D.fg))); });
    show(ctx, t, u(9), 1e9, () => { const x0 = 1120, y0 = 720; panel(ctx, x0, y0, 660, 180, { acc: RED }); text(ctx, 'DI BATAS LEMPENG', x0 + 28, y0 + 50, fM(18, 700), RED); text(ctx, 'gempa · gunung api ·', x0 + 28, y0 + 104, fS(32, 700), D.fg); text(ctx, 'pegunungan muda', x0 + 28, y0 + 150, fS(32, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- divergent: ocean ridge
function sDivergen(ctx, t) {
  scene(ctx, t, 'divergen', () => { const a = SC.divergen[0];
    const BX = { x: 140, y: 240, w: 1000, h: 560 }; T.ridgeSec(ctx, BX, t);
    const g = G.globeProj(-25 + Math.sin(t * 0.3) * 6, 30, 250, 1500, 700); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { only: ['mar'], kR: pe(t, u(11), 1.5) });
    if (PL.on) return;
    headline(ctx, 'Batas divergen', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'divergent boundary', 560, 150, fF(34), RED));
    show(ctx, t, a + 1, 1e9, () => { tag(ctx, 'lempeng saling MENJAUH', 160, 860, DARK, { size: 24 }); });
    show(ctx, t, u(11), 1e9, () => { tag(ctx, 'magma naik → kerak samudra baru', 560, 760, RED, { size: 20 }); tag(ctx, 'punggung tengah samudra', 520, 290, RED, { size: 20 }); const q = g(-19, 64.5); if (q) { dot(ctx, q[0], q[1], 9, RED); tag(ctx, 'Islandia', q[0] + 16, q[1] - 14, RED, { size: 18 }); } const p = g(-30, 20); if (p) tag(ctx, 'Punggung Atlantik Tengah', p[0] - 120, p[1] + 60, RED, { size: 18 }); });
  });
}
// ---------------------------------------------------------------- continental rift → Red Sea (map)
const RIFT = [[[39.5, 13.5], [40.5, 11], [39.5, 8.5], [38.5, 6.5], [37.5, 4], [36.5, 1.5], [36, -1.5], [35.8, -4], [35.5, -7], [34.5, -10], [34.5, -14]], [[33, 2.5], [30, 0], [29.5, -3], [29.5, -6], [30.5, -8.5], [32, -10]]];
const RED_S = [[32.5, 30], [34, 27.5], [37, 22.5], [39.5, 18], [42, 15], [43.3, 12.7]], ADEN = [[43.3, 12.5], [46, 12.6], [50, 13.8], [53, 14.5]];
function sRift(ctx, t) {
  scene(ctx, t, 'rift', () => { const a = SC.rift[0];
    const BX = { x: 140, y: 240, w: 900, h: 600 }; T.rift(ctx, BX, t, ease(pe(t, a + 0.3, 3)), ease(pe(t, u(13), 2.5)));
    const mb = { x: 1100, y: 230, w: 680, h: 760 }, ext = [24, 58, -16, 32]; panel(ctx, mb.x - 10, mb.y - 10, mb.w + 20, mb.h + 20, {}); ctx.save(); rrect(ctx, mb.x, mb.y, mb.w, mb.h, 12); ctx.clip(); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(mb.x, mb.y, mb.w, mb.h);
    const pj = G.mapProj(mb, ext); if (W50) G.drawMap(ctx, G.subset(W50, ext), pj, { t });
    const L = (pts, col, w, p) => { const P = pts.map(([x, y]) => pj(x, y)); const n = Math.max(2, Math.ceil(P.length * p)); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); P.slice(0, n).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
    RIFT.forEach((r) => { L(r, 'rgba(255,255,255,0.7)', 12, pe(t, a + 1, 2)); L(r, RED, 5, pe(t, a + 1, 2)); }); show(ctx, t, u(13), 1e9, () => { L(RED_S, 'rgba(255,255,255,0.7)', 12, pe(t, u(13), 1.5)); L(RED_S, BLU, 5, pe(t, u(13), 1.5)); L(ADEN, BLU, 5, pe(t, u(13) + 0.6, 1)); });
    ctx.restore(); if (PL.on) return;
    headline(ctx, 'Divergen di benua', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'rift valley', 640, 150, fF(34), RED));
    show(ctx, t, a + 1.5, 1e9, () => { tag(ctx, 'kerak benua retak & amblas → lembah retakan', 160, 880, DARK, { size: 20 }); const [x, y] = pj(37, -1); tag(ctx, 'Lembah Retak Afrika Timur', x - 300, y + 40, RED, { size: 18 }); });
    show(ctx, t, u(13), 1e9, () => { tag(ctx, 'retakan melebar → laut masuk', 160, 930, BLU, { size: 20 }); const [x, y] = pj(38, 20); tag(ctx, 'Laut Merah', x + 10, y, BLU, { size: 20 }); });
  });
}
// ---------------------------------------------------------------- convergent: three types (cards)
function sKonvergen(ctx, t) {
  scene(ctx, t, 'konvergen', () => { const a = SC.konvergen[0];
    headline(ctx, 'Batas konvergen', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'convergent boundary', 620, 150, fF(34), ACC));
    const C = [['samudra', 'benua', 'subduksi → palung + busur gunung api'], ['samudra', 'samudra', 'subduksi → palung + busur kepulauan'], ['benua', 'benua', 'kolisi → pegunungan lipatan']];
    C.forEach(([l, r, res], i) => show(ctx, t, a + 0.8 + i * 0.5, 1e9, () => { const x0 = 140 + i * 560, y0 = 260, w = 520, h = 520; panel(ctx, x0, y0, w, h, { acc: [ACC, BLU, BRN][i] }); const k = 0.5 + 0.5 * Math.sin(t * 1.5 + i), gap = 30 + 40 * k;
      const blk = (x, kind, dir) => { const thk = kind === 'benua' ? 110 : 50; ctx.fillStyle = kind === 'benua' ? T.TC.cont : T.TC.oc; ctx.fillRect(x, y0 + 200 - (kind === 'benua' ? 40 : 0), 200, thk); text(ctx, kind, x + 100, y0 + 190 - (kind === 'benua' ? 40 : 0) - 10, fM(18, 700), D.fg, 'center'); arrow(ctx, x + 100 - dir * 50, y0 + 130 - (kind === 'benua' ? 40 : 0) - 30, x + 100 + dir * 30, y0 + 130 - (kind === 'benua' ? 40 : 0) - 30, DARK, 4, 14); };
      blk(x0 + w / 2 - gap - 200, l, 1); blk(x0 + w / 2 + gap, r, -1);
      text(ctx, `${l} – ${r}`, x0 + 28, y0 + 400, fS(32, 700), D.fg); show(ctx, t, u(15), 1e9, () => text(ctx, res, x0 + 28, y0 + 460, fM(17, 700), [ACC, BLU, BRN][i])); }));
    show(ctx, t, u(15), 1e9, () => popAt(ctx, t, u(15), 960, 880, () => pill(ctx, 'TENTUKAN JENIS KERAKNYA DULU', 0, 0, RED, 32)));
  });
}
// ---------------------------------------------------------------- ocean–continent subduction (Sunda)
const SBOX = { x: 140, y: 240, w: 1000, h: 700 };
const VOL = [[98.39, 3.17], [100.47, -0.38], [101.26, -1.7], [104.2, -4.1], [105.42, -6.1], [107.73, -7.18], [109.21, -7.24], [110.44, -7.54], [112.31, -7.93], [112.92, -8.11], [114.04, -8.06], [115.51, -8.34], [116.46, -8.41]];
function sOC(ctx, t) {
  scene(ctx, t, 'oc', () => { const a = SC.oc[0];
    const G0 = T.subGeom(SBOX, 'oc'); T.subd(ctx, G0, t, { erupt: pe(t, u(18), 1) }); T.melt(ctx, G0, t, pe(t, u(18), 1));
    const k = ease(clamp((t - tw('Andes.', u(19)) + 1.2) / 2.5)); const g = G.globeProj(lerp(108, -70, k), lerp(-4, -15, k), 300, 1480, 620); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { only: ['sunda', 'chile'], glowT: 1 });
    VOL.forEach(([lo, la], i) => show(ctx, t, u(19) - 1 + i * 0.12, 1e9, () => { const q = g(lo, la); if (q && k < 0.5) tri(ctx, q[0], q[1], 9, RED); }));
    if (PL.on) return;
    headline(ctx, 'Samudra – benua', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, u(17), 1e9, () => text(ctx, 'subduction', 690, 150, fF(36), ACC));
    show(ctx, t, u(16), 1e9, () => { const [x, y] = G0.top(G0.depthS(40)); tag(ctx, 'kerak samudra lebih RAPAT → menunjam', x - 120, y + 70, ACC, { size: 20 }); tag(ctx, 'kerak benua', SBOX.x + SBOX.w - 220, G0.sy + 60, BRN, { size: 20 }); });
    show(ctx, t, u(18), 1e9, () => { tag(ctx, 'palung', G0.xt - 50, G0.fl + 60, ACC, { size: 22 }); tag(ctx, 'busur gunung api', G0.arcX - 100, G0.sy - 140, RED, { size: 22 }); });
    show(ctx, t, u(19), 1e9, () => { if (k < 0.5) tag(ctx, 'Palung Sunda · Sumatra–Jawa–Bali–Lombok', 1180, 960, RED, { size: 18 }); else tag(ctx, 'Pegunungan Andes', 1360, 960, RED, { size: 20 }); });
  });
}
// ---------------------------------------------------------------- ocean–ocean (Mariana, Japan, Aleut)
function sOO(ctx, t) {
  scene(ctx, t, 'oo', () => { const a = SC.oo[0];
    const G0 = T.subGeom(SBOX, 'oo'); T.subd(ctx, G0, t, { prism: 0.6, basin: 0 }); T.melt(ctx, G0, t, pe(t, a + 1, 1));
    const g = G.globeProj(160 + Math.sin(t * 0.3) * 8, 32, 320, 1480, 620); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { only: ['mariana', 'japan', 'kuril', 'aleut'], glowT: 1, kT: pe(t, u(21), 2) });
    if (PL.on) return;
    headline(ctx, 'Samudra – samudra', 140, 150, 58, D.fg, t, a + 0.1);
    show(ctx, t, a + 1.5, 1e9, () => { tag(ctx, 'palung', G0.xt - 50, G0.fl + 60, ACC, { size: 22 }); tag(ctx, 'busur kepulauan gunung api', G0.arcX - 140, G0.sy - 160, RED, { size: 22 }); tag(ctx, 'island arc', G0.arcX - 60, G0.sy - 112, ACC, { size: 18 }); });
    show(ctx, t, u(21), 1e9, () => { const L = [['Mariana', 145, 16], ['Jepang', 140, 37], ['Aleut', -175, 53]]; L.forEach(([s, lo, la]) => { const q = g(lo, la); if (q) tag(ctx, s, q[0] + 14, q[1], ACC, { size: 18 }); }); tag(ctx, 'Pasifik menunjam di bawah Filipina', 1180, 960, ACC, { size: 18 }); });
  });
}
// ---------------------------------------------------------------- continent–continent collision
function sCC(ctx, t) {
  scene(ctx, t, 'cc', () => { const a = SC.cc[0];
    const BX = { x: 140, y: 240, w: 1000, h: 680 }; const k = ease(clamp((t - a) / 9)); const C = T.collision(ctx, BX, t, k);
    if (k < 0.98) { arrow(ctx, BX.x + 120, C.sy - 60, BX.x + 300, C.sy - 60, DARK, 6, 20); arrow(ctx, BX.x + BX.w - 120, C.sy - 60, BX.x + BX.w - 300, C.sy - 60, DARK, 6, 20); }
    const kk = ease(clamp((t - u(25) + 0.5) / 2)); const g = G.globeProj(lerp(82, 140, kk), lerp(25, -2, kk), 300, 1480, 620); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { only: [], kC: pe(t, a + 1, 2) });
    show(ctx, t, a + 1, 1e9, () => { const p = g(80, 15), q = g(80, 24); if (p && q && kk < 0.5) arrow(ctx, p[0], p[1], q[0], q[1], SUN, 7, 20, 0.5 + 0.5 * ((t * 0.6) % 1)); });
    if (PL.on) return;
    headline(ctx, 'Benua – benua', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, u(24), 1e9, () => text(ctx, 'collision', 560, 150, fF(36), BRN));
    show(ctx, t, u(22), 1e9, () => { tag(ctx, 'keduanya terlalu RINGAN untuk menunjam dalam', 160, 960, DARK, { size: 20 }); });
    show(ctx, t, u(23), 1e9, () => { tag(ctx, 'terlipat · tersesarkan · menebal', C.cx - 160, C.sy - C.hM - 40, BRN, { size: 20 }); });
    show(ctx, t, u(25), 1e9, () => { const L = [['Himalaya', u(25)], ['Alpen', tw('Alpen,', u(25))], ['Pegunungan Tengah Papua', tw('Papua.', u(25))]]; L.forEach(([s, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 1180, y0 = 260 + i * 70; pill(ctx, s, x0 + 150, y0, BRN, 22); })); });
  });
}
// ---------------------------------------------------------------- Wadati–Benioff zone + arc magma
const WBOX = { x: 140, y: 230, w: 1640, h: 720 };
function sWB(ctx, t) {
  scene(ctx, t, 'wb', () => { const a = SC.wb[0];
    const G0 = T.subGeom(WBOX, 'oc'); T.subd(ctx, G0, t, { erupt: pe(t, u(30), 1) }); T.quakes(ctx, G0, t, pe(t, u(27), 5), { n: 40, maxKm: 270 });
    show(ctx, t, u(29), 1e9, () => { T.depthLines(ctx, G0, [100, 150]); T.melt(ctx, G0, t, pe(t, u(29) + 1, 1.5)); });
    if (PL.on) return;
    headline(ctx, 'Zona subduksi lebih dekat', 140, 150, 56, D.fg, t, a + 0.1);
    show(ctx, t, u(28), 1e9, () => { const [x, y] = G0.top(G0.depthS(220)); popAt(ctx, t, u(28), x + 120, y - 40, () => pill(ctx, 'ZONA WADATI–BENIOFF', 0, 0, ACC, 28)); });
    show(ctx, t, u(27), 1e9, () => { const x0 = WBOX.x + 20, y0 = WBOX.y + WBOX.h - 70; [['dangkal', '#E2452B'], ['menengah', '#E9A520'], ['dalam', '#2E5E9A']].forEach(([s, c], i) => { dot(ctx, x0 + 14 + i * 160, y0 + 30, 8, c); text(ctx, s, x0 + 30 + i * 160, y0 + 37, fM(18, 700), '#fff'); }); tag(ctx, 'gempa makin dalam ke arah daratan →', x0 + 500, y0 + 14, DARK, { size: 18 }); });
    show(ctx, t, u(29), 1e9, () => { const [x, y] = G0.top(G0.depthS(125)); tag(ctx, 'air dari lempeng → titik lebur mantel turun', x - 560, y - 120, BLU, { size: 18 }); });
    show(ctx, t, u(30), 1e9, () => { tag(ctx, 'meleleh sebagian → magma naik → busur gunung api', G0.arcX - 200, G0.sy - 140, RED, { size: 18 }); });
  });
}
// ---------------------------------------------------------------- landform sequence sea → land
function sSusun(ctx, t) {
  scene(ctx, t, 'susun', () => { const a = SC.susun[0];
    const G0 = T.subGeom(WBOX, 'oc'); T.subd(ctx, G0, t, {});
    if (PL.on) return;
    headline(ctx, 'Dari laut ke darat', 140, 150, 56, D.fg, t, a + 0.1);
    arrow(ctx, WBOX.x + 40, WBOX.y + 40, WBOX.x + 400, WBOX.y + 40, DARK, 5, 18, pe(t, a + 0.5, 1)); text(ctx, 'laut → darat', WBOX.x + 420, WBOX.y + 48, fM(20, 700), DARK);
    const { xt, arcX, fl, sy, B } = G0; const L = [['1 · palung', xt - 30, fl + 70, ACC, 'palung,'], ['2 · prisma akresi', xt + B.w * 0.06 - 60, sy - 70, '#9A6A10', 'akresi'], ['3 · cekungan busur muka', xt + B.w * 0.13, sy + 90, '#6A5A3A', 'muka,'], ['4 · busur gunung api', arcX - 80, sy - 150, RED, 'api,'], ['5 · cekungan busur belakang', arcX + 120, sy - 60, '#556B2F', 'belakang.']];
    L.forEach(([s, x, y, c, w]) => show(ctx, t, tw(w, u(32)), 1e9, () => popAt(ctx, t, tw(w, u(32)), x, y, () => tag(ctx, s, 0, 0, c, { size: 20 }))));
    show(ctx, t, tw('punggung', u(32)), 1e9, () => tag(ctx, '(punggung busur luar · outer-arc ridge)', xt + B.w * 0.03, sy - 30, '#9A6A10', { size: 16 }));
  });
}
// ---------------------------------------------------------------- Nias 3-D (outer-arc ridge)
const NI = [97.6, 1.1];
function sNias(ctx, t) {
  scene(ctx, t, 'nias', () => { const a = SC.nias[0], b = SC.nias[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(S, NI[0], NI[1] - 0.05, -0.5, lerp(70, 50, k), lerp(-30, 10, k), lerp(42, 34, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PULAU NIAS · BARAT SUMATRA', 'Punggung busur luar (outer-arc ridge)');
    show(ctx, t, a + 1, 1e9, () => { const P = scr(97.6, 1.1, 0.3); tag(ctx, 'Nias', P[0], P[1], '#9A6A10', { size: 22 }); });
    show(ctx, t, u(34), 1e9, () => { const x0 = W - 680, y0 = 760; panel(ctx, x0, y0, 620, 220, { acc: '#9A6A10' }); text(ctx, 'BUKAN GUNUNG API', x0 + 28, y0 + 50, fM(18, 700), RED); text(ctx, 'sedimen yang terkerok', x0 + 28, y0 + 108, fS(32, 700), D.fg); text(ctx, 'dan terlipat (prisma akresi)', x0 + 28, y0 + 160, fS(32, 700), D.fg); });
    show(ctx, t, a + 1.5, 1e9, () => { const x0 = 64, y0 = 860; panel(ctx, x0, y0, 560, 120, {}); text(ctx, 'Simeulue · Nias · Mentawai', x0 + 28, y0 + 74, fS(30, 700), D.fg); });
  }, { bg: false });
}
// ---------------------------------------------------------------- thumbnails
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 4 + k; if (k === 2) { const g = G.globeProj(150, 15, 470, 1300, 560); if (W110) G.drawGlobe(ctx, W110, g); T.plates(ctx, g, t, { glowT: 1, kC: 1 }); return; } const G0 = T.subGeom({ x: 0, y: 0, w: W, h: H }, k ? 'oo' : 'oc'); T.subd(ctx, G0, t, { erupt: 1 }); T.quakes(ctx, G0, t, 1, { n: 40, maxKm: 270 }); T.melt(ctx, G0, t, 1); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-06', title: 'Batas Lempeng Divergen dan Konvergen', sub: 'divergen · subduksi samudra–benua & samudra–samudra · kolisi · Wadati–Benioff · susunan busur', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 3 · Batas lempeng', next: 'B05-07 · Batas Transform, Titik Panas, dan Siklus Wilson',
  gl: (t) => ['nias'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['lempeng', 7], ['divergen', 10], ['rift', 12], ['konvergen', 14], ['oc', 16], ['oo', 20], ['cc', 22], ['wb', 26], ['susun', 31], ['nias', 33], ['soal', 35], ['jebakan', 41], ['ringkas', 49], ['outro', 53]],
  TERMS: [['Tektonik lempeng', 'plate tectonics', '', 7], ['Batas divergen', 'divergent boundary', '', 10], ['Lembah retakan', 'rift valley', '', 12], ['Batas konvergen', 'convergent boundary', '', 14], ['Subduksi', 'subduction', '', 17], ['Kolisi', 'collision', '', 24], ['Zona Wadati–Benioff', 'Wadati–Benioff zone', '', 28], ['Prisma akresi', 'accretionary prism', '', 32]],
  soal: {
    q: 'Pada penampang dari Samudra Hindia ke Pulau Sumatra, urutan bentang lahan yang benar adalah …',
    opts: ['palung – busur gunung api – prisma akresi – cekungan busur muka', 'palung – prisma akresi – cekungan busur muka – busur gunung api', 'prisma akresi – palung – busur gunung api – cekungan busur muka', 'busur gunung api – palung – prisma akresi – cekungan busur belakang', 'palung – cekungan busur belakang – busur gunung api – prisma akresi'], ans: 1, optFs: 24,
    ansT: () => u(39),
    steps: () => [[u(39), 'palung → prisma akresi → busur muka → gunung api', 1, 28], [u(40), 'magma baru terbentuk saat lempeng ≥ 100 km', 0, 28], [tw('lebih.', u(40)), 'gunung api jauh di daratan', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(43), 'Palung Mariana = samudra–benua', 'Samudra–samudra → busur kepulauan', u(44)], [u(46), 'Mencari gunung api di Himalaya', 'Kolisi benua: lipatan tanpa gunung api aktif', u(47)]] },
  ringkas: { items: () => [[u(50), 'Divergen: punggung tengah samudra · lembah retakan'], [u(51), 'Samudra–benua / samudra–samudra: palung + busur'], [tw('benua', tw('dengan', tw('samudra,', u(51)) + 0.5)), 'Benua–benua: pegunungan lipatan, tanpa gunung api'], [u(52), 'Palung → prisma akresi → busur muka → gunung api']] },
  scenes: { hero: sHero, hook: sHook, lempeng: sLempeng, divergen: sDivergen, rift: sRift, konvergen: sKonvergen, oc: sOC, oo: sOO, cc: sCC, wb: sWB, susun: sSusun, nias: sNias },
  async init() { W110 = await fetch('assets/world110.json').then((r) => r.json()); W50 = await fetch('assets/world50.json').then((r) => r.json()); W50 = W50.map((r) => { const xs = r.map((p) => p[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    await G3.initGL({ exposure: 0.85 }); const Sd = await EA.loadEarth('nias'); S = EA.earthSet(Sd, { exag: 3.0, sunEl: 40, sunAz: 120, fogNear: 60, fogFar: 200, exposure: 1.15 }); },
});
