// B04-05 · Siklus Hara Gersmehl dan Pelapukan Peltier · OSNGEO.id — Bab 4 (kit4): hutan Barito (3-D), model B-L-S, empat bioma, diagram Peltier, faktor & profil tanah.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as R from './lib/res.js';
import * as N from './lib/energy.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 326.8;
const ACC = '#8A5A2B', GRN = '#2F8A55', LIT = '#C08A2E', SOIL = '#6B4A2E', RED = '#C8452B', SEA = '#1F7FA8', DARK = '#1C2A30', ICE = '#5D8FC9';
const CB = '#2F8A55', CL = '#C08A2E', CS = '#6B4A2E';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
const ring = (ctx, lon, lat, rkm, col, p = 1, fill = null) => { const pts = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; const [x, y, ok] = scr(lon + Math.cos(a) * rkm / 111, lat + Math.sin(a) * rkm / 111, 0.03); if (ok) pts.push([x, y]); } if (pts.length < 3) return; if (fill && p >= 1) { ctx.save(); ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill(); ctx.restore(); } drawOn(ctx, pts, p, col, 5); };
const bars = (ctx, x, y, vals, col, k, lbl) => { vals.forEach((v, i) => { const h = 170 * v * clamp(k * vals.length - i); ctx.fillStyle = col; ctx.fillRect(x + i * 70, y - h, 46, h); text(ctx, lbl[i], x + i * 70 + 23, y + 28, fM(16, 700), D.muted, 'center'); }); };
// Gersmehl diagram: B top, L bottom-left, S bottom-right; v = [B, L, S] 0..1, wv = transfer widths [B→L, L→S, S→B]
function gers(ctx, cx, cy, sc, v, k = 1, wv = [0.5, 0.5, 0.5], lab = true) {
  const P = [[cx, cy - 110 * sc], [cx - 112 * sc, cy + 100 * sc], [cx + 112 * sc, cy + 100 * sc]], C = [CB, CL, CS], L = ['B', 'L', 'S'];
  const rr = v.map((x) => (16 + 56 * x) * sc * clamp(k * 1.4));
  const arrow = (i, j, w) => { const [x1, y1] = P[i], [x2, y2] = P[j]; const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; const a = [x1 + ux * (rr[i] + 10), y1 + uy * (rr[i] + 10)], b = [x2 - ux * (rr[j] + 14), y2 - uy * (rr[j] + 14)]; const kk = clamp(k * 1.6 - 0.4); if (kk <= 0) return; B.chainArrow(ctx, a[0], a[1], lerp(a[0], b[0], kk), lerp(a[1], b[1], kk), '#5E6B70', 3 + 14 * w * sc, 1); };
  arrow(0, 1, wv[0]); arrow(1, 2, wv[1]); arrow(2, 0, wv[2]);
  P.forEach(([x, y], i) => { ctx.fillStyle = C[i]; ctx.beginPath(); ctx.arc(x, y, rr[i], 0, 7); ctx.fill(); if (lab && rr[i] > 16) text(ctx, L[i], x, y + 13 * Math.min(1.6, sc * 1.2), fS(Math.max(20, 36 * sc), 700), '#fff', 'center'); });
}
// ---------------------------------------------------------------- hook: Barito rainforest (3-D)
const BT = [114.89, -0.93];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, BT[0], BT[1], 0, lerp(34, 24, k), lerp(-150, -115, k), lerp(50, 38, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'HUTAN HUJAN TROPIS · DAS BARITO, KALIMANTAN TENGAH', 'Hutan paling lebat, tanahnya?');
    show(ctx, t, u(1), 1e9, () => { ring(ctx, 114.905, -0.962, 2.6, '#FFB347', clamp((t - u(1)) / 1.2), 'rgba(255,170,60,0.22)'); const [x, y, ok] = scr(114.905, -0.962, 0.05); if (ok) tag(ctx, 'lahan bukaan · permukiman', x, y - 70, '#B85A10', { size: 20, align: 'center' }); });
    show(ctx, t, tw('subur', u(1)), 1e9, () => { const x0 = W - 600, y0 = 240; panel(ctx, x0, y0, 540, 300, { acc: RED }); text(ctx, 'HASIL PANEN · BEKAS HUTAN HUJAN', x0 + 30, y0 + 44, fM(16, 700), RED); bars(ctx, x0 + 60, y0 + 250, [0.95, 0.9, 0.55, 0.3, 0.2], RED, pe(t, tw('subur', u(1)), 2.5), ['th1', 'th2', 'th3', 'th4', 'th5']); });
    show(ctx, t, u(2), 1e9, () => { const x0 = W - 600, y0 = 570; panel(ctx, x0, y0, 540, 300, { acc: GRN }); text(ctx, 'PADANG RUMPUT UKRAINA', x0 + 30, y0 + 44, fM(16, 700), GRN); bars(ctx, x0 + 60, y0 + 250, [0.9, 0.9, 0.88, 0.9, 0.89], SOIL, pe(t, u(2), 2.5), ['', '', 'ratusan', 'tahun', '']); text(ctx, 'tanah hitam subur', x0 + 510, y0 + 44, fS(22, 700), SOIL, 'right'); });
    show(ctx, t, u(3), 1e9, () => pill(ctx, 'di mana hara disimpan?', 420, H - 120, ACC, 32));
  }, { bg: false });
}
// ---------------------------------------------------------------- Gersmehl model: B, L, S
function sGers(ctx, t) {
  scene(ctx, t, 'gers', () => { const a = SC.gers[0];
    headline(ctx, 'Model siklus hara Gersmehl', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, a + 0.6, 1e9, () => text(ctx, 'Gersmehl nutrient cycle model · 1976', 140, 220, fF(30), ACC));
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1000, 680, {}); ctx.save(); rrect(ctx, x0, y0, 1000, 680, 10); ctx.clip();
    ctx.fillStyle = '#EAF2EC'; ctx.fillRect(x0, y0, 1000, 470); ctx.fillStyle = '#9DBB6A'; ctx.fillRect(x0, y0 + 470, 1000, 16); ctx.fillStyle = '#8A6A48'; ctx.fillRect(x0, y0 + 486, 1000, 194);
    const cx = x0 + 500, cy = y0 + 330;
    // big model drawn as pieces appear
    const P = [[cx, cy - 170], [cx - 260, cy + 120], [cx + 260, cy + 120]];
    const tB = tw('Biomassa,', u(8)), tL = tw('Serasah,', u(9)), tS = tw('tanah,', u(10));
    pop(ctx, t, tB, ...P[0], () => { ctx.fillStyle = CB; ctx.beginPath(); ctx.arc(P[0][0], P[0][1], 86, 0, 7); ctx.fill(); text(ctx, 'B', P[0][0], P[0][1] + 18, fS(56, 700), '#fff', 'center'); });
    show(ctx, t, tB + 0.3, 1e9, () => { B.bigTree(ctx, P[0][0] + 180, P[0][1] + 70, 120); text(ctx, 'biomassa', P[0][0] - 110, P[0][1] + 10, fS(28, 700), CB, 'right'); });
    pop(ctx, t, tL, ...P[1], () => { ctx.fillStyle = CL; ctx.beginPath(); ctx.arc(P[1][0], P[1][1], 70, 0, 7); ctx.fill(); text(ctx, 'L', P[1][0], P[1][1] + 16, fS(50, 700), '#fff', 'center'); });
    show(ctx, t, tL + 0.3, 1e9, () => { text(ctx, 'serasah · litter', P[1][0], P[1][1] + 110, fS(26, 700), '#F3E6CF', 'center'); for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#B07A2E' : '#8A5A1E'; ctx.beginPath(); ctx.ellipse(P[1][0] + 100 + i * 18, y0 + 465 - (i % 3) * 5, 14, 6, i, 0, 7); ctx.fill(); } });
    pop(ctx, t, tS, ...P[2], () => { ctx.fillStyle = CS; ctx.beginPath(); ctx.arc(P[2][0], P[2][1], 70, 0, 7); ctx.fill(); text(ctx, 'S', P[2][0], P[2][1] + 16, fS(50, 700), '#fff', 'center'); });
    show(ctx, t, tS + 0.3, 1e9, () => text(ctx, 'tanah · soil', P[2][0], P[2][1] + 110, fS(26, 700), '#F3E6CF', 'center'));
    // size meaning
    show(ctx, t, u(12), 1e9, () => { const s = 1 + 0.12 * Math.sin((t - u(12)) * 3) * (t < u(13) ? 1 : 0); ctx.save(); ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(P[0][0], P[0][1], 100 * s, 0, 7); ctx.stroke(); ctx.restore(); });
    const AR = [[0, 1, 'gugur'], [1, 2, 'terurai'], [2, 0, 'diserap akar']];
    show(ctx, t, u(13), 1e9, () => { AR.forEach(([i, j, s], n) => { const [x1, y1] = P[i], [x2, y2] = P[j]; const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; const r1 = i ? 78 : 94, r2 = j ? 82 : 98; const pts = [[x1 + ux * r1, y1 + uy * r1], [x2 - ux * r2, y2 - uy * r2]]; const kk = pe(t, u(13) + n * 0.3, 0.8); drawOn(ctx, pts, kk, '#5E6B70', 6 + n * 5); if (kk >= 1) { B.chainArrow(ctx, ...pts[0], ...pts[1], '#5E6B70', 6 + n * 5, 1); flow(ctx, pts, t, '#fff', { n: 3, speed: 0.4, r: 5 }); } text(ctx, s, (pts[0][0] + pts[1][0]) / 2 + (n === 1 ? 0 : n ? 70 : -70), (pts[0][1] + pts[1][1]) / 2 + (n === 1 ? -26 : 0), fM(18, 700), D.fg, 'center'); }); });
    ctx.restore();
    // legend panel
    show(ctx, t, u(11), 1e9, () => { const x1 = 1200, y1 = 260; panel(ctx, x1, y1, 580, 400, { acc: ACC }); text(ctx, 'CARA MEMBACA', x1 + 30, y1 + 46, fM(18, 700), ACC);
      show(ctx, t, u(12), 1e9, () => { ctx.fillStyle = CB; ctx.beginPath(); ctx.arc(x1 + 70, y1 + 120, 18, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x1 + 130, y1 + 120, 32, 0, 7); ctx.fill(); text(ctx, 'lingkaran = banyak hara', x1 + 180, y1 + 130, fS(26, 700), D.fg); });
      show(ctx, t, u(13), 1e9, () => { ctx.fillStyle = '#5E6B70'; ctx.fillRect(x1 + 50, y1 + 200, 40, 4); ctx.fillRect(x1 + 110, y1 + 194, 50, 16); text(ctx, 'panah = laju pindah', x1 + 180, y1 + 212, fS(26, 700), D.fg); });
      show(ctx, t, u(14), 1e9, () => { text(ctx, 'MASUK', x1 + 30, y1 + 290, fM(16, 700), GRN); text(ctx, 'pelapukan batuan · hujan', x1 + 120, y1 + 290, fS(22, 700), D.fg); text(ctx, 'KELUAR', x1 + 30, y1 + 340, fM(16, 700), RED); text(ctx, 'limpasan · pencucian', x1 + 120, y1 + 340, fS(22, 700), D.fg); }); });
    show(ctx, t, u(14), 1e9, () => { const k = pe(t, u(14), 0.8); B.chainArrow(ctx, x0 + 940, y0 + 660, x0 + 840, y0 + 560, GRN, 10, k); B.chainArrow(ctx, x0 + 600, y0 + 560, x0 + 560, y0 + 660, RED, 10, k); });
  });
}
// ---------------------------------------------------------------- four biomes
const BIO = [['Hutan hujan tropis', [1, 0.22, 0.25], [0.6, 1, 1], 'hutan', GRN], ['Taiga', [0.55, 1, 0.3], [0.5, 0.25, 0.3], 'taiga', '#3E6A5A'], ['Padang rumput', [0.3, 0.3, 1], [0.6, 0.6, 0.6], 'padang', '#A08A2E'], ['Gurun', [0.12, 0.06, 0.18], [0.15, 0.15, 0.15], 'gurun', '#C08A4E']];
function sBioma(ctx, t) {
  scene(ctx, t, 'bioma', () => { const a = SC.bioma[0];
    headline(ctx, 'Empat bioma, empat bentuk', 140, 150, 60, D.fg, t, a + 0.1);
    const T0 = [u(16), u(21), u(23), u(25)];
    BIO.forEach(([nm, v, wv, , col], i) => { const x0 = 140 + i * 418, y0 = 260; show(ctx, t, T0[i] - 0.2, 1e9, () => { panel(ctx, x0, y0, 390, 560, { acc: col }); text(ctx, nm, x0 + 24, y0 + 50, fS(30, 700), col);
      gers(ctx, x0 + 195, y0 + 290, 0.95, v, pe(t, T0[i], 1.6), wv);
      const big = ['biomassa besar', 'serasah besar', 'tanah besar', 'semua kecil'][i]; show(ctx, t, T0[i] + 1, 1e9, () => pill(ctx, big, x0 + 195, y0 + 500, col, 24)); }); });
    // explanations under panels
    show(ctx, t, u(17), u(21), () => { panel(ctx, 140, 850, 1640, 100, { acc: GRN }); const s = t < u(18) ? 'panas + lembap → serasah cepat terurai → hara langsung diserap akar' : t < u(19) ? 'hampir semua hara ada di dalam pohon' : t < u(20) ? 'ditebang & dibakar → hara hilang · tercuci hujan' : 'ladang berpindah butuh masa bera panjang'; text(ctx, s, 170, 912, fS(32, 700), D.fg); });
    show(ctx, t, u(22), u(23), () => { panel(ctx, 140, 850, 1640, 100, { acc: '#3E6A5A' }); text(ctx, 'dingin + daun jarum asam → terurai lambat → serasah menumpuk', 170, 912, fS(32, 700), D.fg); });
    show(ctx, t, u(24), u(25), () => { panel(ctx, 140, 850, 1640, 100, { acc: '#A08A2E' }); text(ctx, 'akar rumput mati tiap tahun → tanah hitam subur', 170, 912, fS(32, 700), D.fg); text(ctx, 'chernozem', 1750, 912, fF(34), SOIL, 'right'); });
    show(ctx, t, u(25), 1e9, () => { panel(ctx, 140, 850, 1640, 100, { acc: '#C08A4E' }); text(ctx, 'tumbuhan sedikit → semua simpanan kecil', 170, 912, fS(32, 700), D.fg); });
    // rainforest clearing animation inside first panel
    show(ctx, t, u(19), u(21), () => { const x0 = 140, y0 = 260; const k = pe(t, u(19), 1.5); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(200,69,43,0.85)'; rrect(ctx, x0 + 230, y0 + 70, 140, 44, 22); ctx.fill(); text(ctx, 'ditebang', x0 + 300, y0 + 100, fS(22, 700), '#fff', 'center'); ctx.restore(); });
  });
}
// ---------------------------------------------------------------- Peltier diagram
const zoneP = (T, P) => { if (P < 250 || T < -12) return 0; if (T >= 18 && P >= 1000) return 1; if (T < 4 && P >= 300 && P <= 1600) return 2; if (T >= 4 && P >= 500) return 3; return 4; };
const ZC = ['#E9E2CF', '#3F8F5C', '#7FA8D9', '#A7CBA0', '#E8D3A0'], ZN = ['pelapukan lemah', 'kimia kuat', 'pembekuan (frost action)', 'kimia sedang', 'mekanis · garam'];
function peltier(ctx, x0, y0, w, h, kz = 1, labels = true) {
  const pX = (P) => x0 + (P / 2000) * w, pY = (T) => y0 + h - ((T + 15) / 45) * h;
  ctx.save(); ctx.globalAlpha *= kz; const n = 40; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const P = (i + 0.5) / n * 2000, T = 30 - (j + 0.5) / n * 45; ctx.fillStyle = ZC[zoneP(T, P)]; ctx.fillRect(x0 + i * w / n, y0 + j * h / n, w / n + 1, h / n + 1); } ctx.restore();
  ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, w, h);
  [0, 500, 1000, 1500, 2000].forEach((P) => text(ctx, String(P), pX(P), y0 + h + 30, fM(16, 700), D.muted, 'center')); [-10, 0, 10, 20, 30].forEach((T) => text(ctx, T + '°', x0 - 12, pY(T) + 6, fM(16, 700), D.muted, 'right'));
  text(ctx, 'curah hujan tahunan (mm) →', x0 + w / 2, y0 + h + 62, fM(18, 700), D.fg, 'center');
  ctx.save(); ctx.translate(x0 - 70, y0 + h / 2); ctx.rotate(-Math.PI / 2); text(ctx, 'suhu rata-rata tahunan (°C) →', 0, 0, fM(18, 700), D.fg, 'center'); ctx.restore();
  return { pX, pY };
}
function sPeltier(ctx, t) {
  scene(ctx, t, 'peltier', () => { const a = SC.peltier[0];
    headline(ctx, 'Pelapukan & diagram Peltier', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(26), u(27) + 0.5, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 640, { acc: SOIL }); text(ctx, 'HARA DI TANAH BERASAL DARI', x0 + 30, y0 + 50, fM(18, 700), SOIL); text(ctx, 'pelapukan batuan', x0 + 30, y0 + 120, fS(56, 700), D.fg);
      ctx.fillStyle = '#8E8E86'; ctx.beginPath(); ctx.moveTo(x0 + 700, y0 + 560); ctx.lineTo(x0 + 860, y0 + 260); ctx.lineTo(x0 + 1060, y0 + 330); ctx.lineTo(x0 + 1160, y0 + 560); ctx.fill(); for (let i = 0; i < 24; i++) { const ph = (t * 0.4 + hash01(i)) % 1; ctx.fillStyle = '#A0805A'; ctx.beginPath(); ctx.arc(x0 + 760 + hash01(i, 2) * 380, y0 + 400 + ph * 160, 6, 0, 7); ctx.fill(); } });
    show(ctx, t, u(27) + 0.3, 1e9, () => { const x0 = 300, y0 = 270, w = 820, h = 560; panel(ctx, 140, 250, 1080, 700, {}); const kz = pe(t, u(28) - 0.3, 1.2); const { pX, pY } = peltier(ctx, x0, y0, w, h, 0.35 + 0.65 * kz, true);
      const Z = [[u(28), 1, 1600, 24], [u(30), 2, 900, -4], [u(31), 0, 120, 10], [u(32), 4, 380, 24]];
      Z.forEach(([t0, z, P, T]) => show(ctx, t, t0, 1e9, () => { const x = pX(P), y = pY(T); ctx.fillStyle = '#fff'; ctx.font = fS(24, 700); const s = ZN[z]; const ww = ctx.measureText(s).width + 28; rrect(ctx, x - ww / 2, y - 22, ww, 40, 20); ctx.fill(); ctx.strokeStyle = ZC[z] === '#E9E2CF' ? '#B0A27A' : ZC[z]; ctx.lineWidth = 3; ctx.stroke(); text(ctx, s, x, y + 8, fS(24, 700), DARK, 'center'); }));
      show(ctx, t, u(34), 1e9, () => { const P = 1300, T = 26; const x = pX(P), y = pY(T); const k = pe(t, u(34), 1); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x, k), y); ctx.moveTo(x, y0 + h); ctx.lineTo(x, lerp(y0 + h, y, k)); ctx.stroke(); ctx.setLineDash([]); if (k >= 1) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); tag(ctx, '26 °C · 1.300 mm', x + 20, y + 24, RED, { size: 18 }); } }); });
    // process cards on right
    const CARD = [[u(29), 'KIMIA KUAT', 'hidrolisis · oksidasi · pelarutan', 'tanah tebal & laterit', '#3F8F5C'], [u(30), 'PEMBEKUAN', 'air beku-cair di celah batuan', 'batuan retak', '#5D8FC9'], [u(32), 'GURUN PANAS', 'suhu siang–malam · garam', 'pelapukan mekanis', '#C08A4E']];
    CARD.forEach(([t0, h1, s1, s2, col], i) => show(ctx, t, t0, CARD[i + 1] ? CARD[i + 1][0] : 1e9, () => { const x1 = 1260, y1 = 260; panel(ctx, x1, y1, 520, 380, { acc: col }); text(ctx, h1, x1 + 30, y1 + 50, fM(20, 700), col); text(ctx, s1, x1 + 30, y1 + 110, fS(26, 700), D.fg); text(ctx, '→ ' + s2, x1 + 30, y1 + 160, fS(28, 700), col);
      const cx = x1 + 260, cy = y1 + 280; if (i === 0) { for (let j = 0; j < 6; j++) { const ph = (t * 0.8 + j / 6) % 1; ctx.fillStyle = '#7FB7E0'; ctx.beginPath(); ctx.arc(cx - 120 + j * 48, cy - 60 + ph * 80, 7, 0, 7); ctx.fill(); } ctx.fillStyle = '#B5562E'; rrect(ctx, cx - 160, cy + 20, 320, 60, 8); ctx.fill(); text(ctx, 'laterit', cx, cy + 60, fS(24, 700), '#fff', 'center'); }
      else if (i === 1) { const fr = Math.sin(t * 2.5) > 0; ctx.fillStyle = '#8E8E86'; rrect(ctx, cx - 150, cy - 50, 300, 120, 10); ctx.fill(); ctx.fillStyle = fr ? '#DDEEFF' : '#7FB7E0'; ctx.beginPath(); ctx.moveTo(cx - 10, cy - 50); ctx.lineTo(cx + 10, cy - 50); ctx.lineTo(cx + (fr ? 14 : 4), cy + 50); ctx.lineTo(cx - (fr ? 14 : 4), cy + 50); ctx.fill(); text(ctx, fr ? 'beku → memuai' : 'cair', cx, cy + 110, fM(18, 700), DARK, 'center'); }
      else { R.sun(ctx, cx - 90, cy - 20, 40, '#E9A520', t); ctx.fillStyle = '#C9A76E'; rrect(ctx, cx - 20, cy - 30, 160, 90, 10); ctx.fill(); ctx.strokeStyle = '#7A5A2E'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 10, cy - 10); ctx.quadraticCurveTo(cx + 60, cy - 40 + 10 * Math.sin(t), cx + 130, cy - 6); ctx.stroke(); text(ctx, 'eksfoliasi', cx + 60, cy + 100, fM(18, 700), DARK, 'center'); } }));
    show(ctx, t, u(31), u(32), () => { const x1 = 1260, y1 = 670; panel(ctx, x1, y1, 520, 160, { acc: '#B0A27A' }); text(ctx, 'SANGAT KERING / SANGAT DINGIN', x1 + 30, y1 + 50, fM(18, 700), '#8A7A4A'); text(ctx, 'pelapukan sangat lemah', x1 + 30, y1 + 110, fS(30, 700), D.fg); });
    show(ctx, t, u(33), 1e9, () => { const x1 = 1260, y1 = 670; panel(ctx, x1, y1, 520, 230, { acc: RED }); text(ctx, 'CARA MENJAWAB', x1 + 30, y1 + 50, fM(18, 700), RED); text(ctx, '1 · plot suhu & hujan', x1 + 30, y1 + 110, fS(28, 700), D.fg); text(ctx, '2 · baca zonanya', x1 + 30, y1 + 160, fS(28, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- soil factors & profile
const HZ = [['O', 'bahan organik', '#3A2A1A', 50], ['A', 'tanah atas · humus', '#5A3E26', 90], ['E', 'zona pencucian', '#B9A88A', 60], ['B', 'penimbunan liat & besi', '#A0582E', 100], ['C', 'bahan induk setengah lapuk', '#B49A76', 90], ['R', 'batuan induk', '#7E7E78', 80]];
function sTanah(ctx, t) {
  scene(ctx, t, 'tanah', () => { const a = SC.tanah[0];
    headline(ctx, 'Pembentukan & profil tanah', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(36), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 900, 640, { acc: ACC }); text(ctx, 'HANS JENNY · 1941', x0 + 30, y0 + 50, fM(18, 700), ACC); text(ctx, 'Tanah = f (', x0 + 30, y0 + 130, fS(50, 700), D.fg);
      const F = [['iklim', 'iklim,'], ['organisme', 'organisme,'], ['relief', 'relief,'], ['bahan induk', 'induk,'], ['waktu', 'waktu.']]; const FC = ['#2E6FA0', GRN, '#7A6A4E', '#8A5A2B', '#6A4C93'];
      F.forEach(([s, wd], i) => pop(ctx, t, tw(wd, u(37)) - 0.15, x0 + 60 + (i % 2) * 400 + 150, y0 + 230 + Math.floor(i / 2) * 110, () => { const x = x0 + 60 + (i % 2) * 400, y = y0 + 200 + Math.floor(i / 2) * 110; ctx.fillStyle = FC[i]; rrect(ctx, x, y, 340, 70, 35); ctx.fill(); text(ctx, s, x + 170, y + 47, fS(32, 700), '#fff', 'center'); }));
      show(ctx, t, tw('waktu.', u(37)), 1e9, () => text(ctx, ')', x0 + 830, y0 + 130, fS(50, 700), D.fg, 'right')); });
    show(ctx, t, u(38), 1e9, () => { const x0 = 1100, y0 = 260; panel(ctx, x0, y0, 680, 690, { acc: SOIL }); text(ctx, 'PROFIL TANAH', x0 + 30, y0 + 50, fM(18, 700), SOIL);
      let y = y0 + 90; const k = pe(t, u(38), 1.2); B.grass(ctx, x0 + 150, y, 40, t); HZ.forEach(([h, s, c, hh], i) => { const t0 = i === 0 ? tw('O', u(40)) : tw(h, u(40)); ctx.fillStyle = c; ctx.save(); ctx.globalAlpha *= k; ctx.fillRect(x0 + 40, y, 220, hh * k); ctx.restore();
        show(ctx, t, t0 - 0.1, 1e9, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x0 + 150, y + hh / 2, 24, 0, 7); ctx.fill(); text(ctx, h, x0 + 150, y + hh / 2 + 10, fS(28, 700), c, 'center'); text(ctx, s, x0 + 290, y + hh / 2 + 10, fS(26, 700), D.fg); });
        if (h === 'E' || h === 'B') show(ctx, t, tw('B', u(40)), 1e9, () => { if (h === 'E') for (let j = 0; j < 4; j++) { const ph = (t * 0.6 + j / 4) % 1; ctx.fillStyle = '#A0582E'; ctx.beginPath(); ctx.arc(x0 + 80 + j * 50, y + ph * (hh + 40), 6, 0, 7); ctx.fill(); } });
        y += hh; }); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[114.88, -0.93, 26, -140, 40], [114.86, -0.90, 20, -170, 32], [114.90, -0.95, 30, -110, 46]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-05', title: 'Siklus Hara Gersmehl dan Pelapukan Peltier', sub: 'model B-L-S · empat bioma · diagram Peltier · faktor & profil tanah', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 2 · Bioma dan tanah', next: 'Suksesi, Keanekaragaman Hayati, dan Jasa Ekosistem',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['gers', 6], ['bioma', 15], ['peltier', 26], ['tanah', 35], ['soal', 41], ['jebakan', 52], ['ringkas', 61], ['outro', 66]],
  TERMS: [['Model Gersmehl', 'nutrient cycle model', '', 6], ['Serasah', 'litter', '', 9], ['Chernozem', 'black earth', '', 24], ['Diagram Peltier', 'Peltier diagram', '', 27], ['Pelapukan pembekuan', 'frost action', '', 30], ['Profil tanah', 'soil profile', '', 38]],
  soal: {
    q: 'Diagram Gersmehl: lingkaran serasah (L) paling besar, biomassa (B) sedang, tanah (S) kecil. Bioma apakah ini?',
    opts: ['hutan hujan tropis', 'sabana', 'padang rumput', 'taiga', 'gurun'], ans: 3, optFs: 32,
    ansT: () => u(48),
    steps: () => [[u(46), 'Serasah besar → penguraian sangat lambat', 0, 32], [u(47), 'Iklim dingin · daun jarum asam', 0, 32], [u(48), 'Jawaban: taiga', 1, 34], [u(49), 'B besar → hutan hujan tropis', 0, 28], [u(50), 'S besar → padang rumput', 0, 28], [u(51), 'semua kecil → gurun', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(53), 'Hutan hujan = tanah paling subur', 'Haranya di pohon, bukan di tanah', u(56) + 2], [u(57), 'Menebak zona Peltier dari posisi', 'Sumbu bisa terbalik · baca angkanya dulu', u(60) + 3]] },
  ringkas: { items: () => [[u(62), 'Gersmehl: biomassa (B), serasah (L), tanah (S)'], [u(63), 'Hutan hujan B · taiga L · padang rumput S · gurun kecil'], [u(64), 'Peltier: kimia kuat tropis basah · pembekuan di dingin'], [u(65), 'Profil tanah: O · A · E · B · C · R']] },
  scenes: { hero: sHero, hook: sHook, gers: sGers, bioma: sBioma, peltier: sPeltier, tanah: sTanah },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('kalteng'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 5, sunEl: 36, sunAz: 110, fogNear: 34, fogFar: 120, exposure: 1.05 }); },
});
