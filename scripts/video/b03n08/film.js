// B03-08 · Bauran dan Transisi Energi · OSNGEO.id — Bab 3 (kit4): Suralaya 3-D + energy pie, primary vs electricity mix, targets, electrification, JETP, trilemma.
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
const DUR = 352.7;
const ACC = '#2E6F8E', COAL = '#3A3A38', OIL = '#8A5A2B', GAS = '#4C8FBF', EBT = '#2F8A55', SUN = '#E9A520', RED = '#C8452B', STEEL = '#5E6B70', BLU = '#1F7FA8', PUR = '#6A4C93';
let S = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const MAPX = [94, 142, -11.5, 6.5];
function imap(ctx, t, x, y, w, ext = MAPX) { const h = w * (ext[3] - ext[2]) / (ext[1] - ext[0]); const pr = G.mapProj({ x, y, w, h }, ext); G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 4 }); return pr; }
// donut with labels; parts = [[v, col, label]]
function pie(ctx, t, x, y, r, parts, k, lbl = 1, fs = 26) { const mids = N.donut(ctx, x, y, r, parts.map((p) => [p[0], p[1]]), k, 0.52); if (!lbl) return mids;
  parts.forEach((p, i) => { const kk = clamp(k * parts.length - i); if (kk <= 0 || !p[2]) return; const a = mids[i], rr = r * 0.76; ctx.save(); ctx.globalAlpha *= kk; text(ctx, p[2], x + Math.cos(a) * rr, y + Math.sin(a) * rr + fs * 0.36, fS(fs, 700), '#fff', 'center'); ctx.restore(); }); return mids; }
function legend(ctx, x, y, items, fs = 22) { items.forEach(([c, s], i) => { ctx.fillStyle = c; rrect(ctx, x, y + i * 44 - 18, 26, 26, 6); ctx.fill(); text(ctx, s, x + 40, y + i * 44 + 2, fS(fs, 600), D.fg); }); }
const stamp = (ctx, s, x, y, col, k = 1, rot = -0.06, fs = 40) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const sc = lerp(1.6, 1, E.outCubic(clamp(k))); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(k * 2); ctx.font = fM(fs, 700); const w = ctx.measureText(s).width + 50; ctx.strokeStyle = col; ctx.lineWidth = 6; rrect(ctx, -w / 2, -fs * 0.9, w, fs * 1.8, 10); ctx.stroke(); text(ctx, s, 0, fs * 0.36, fM(fs, 700), col, 'center'); ctx.restore(); };
const P1 = [[40, COAL, '40%'], [30, OIL, '30%'], [16.5, GAS, '16–17%'], [13.5, EBT, '13–14%']];
const P2 = [[67, COAL, '± 2/3'], [17, GAS, '17%'], [2, OIL, ''], [14, EBT, '14%']];
// ---------------------------------------------------------------- 3-D hook: Suralaya + the energy cake
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 106.03, -5.93, 0, lerp(26, 13, k), lerp(-160, -110, k), lerp(50, 32, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'SURALAYA · CILEGON · BANTEN', 'PLTU batu bara terbesar di Indonesia');
    { const [x, y, ok] = scr(106.03, -5.893, 0.05); if (ok) { const kk = pe(t, u(0) + 1.4, 0.5); if (kk > 0) { ctx.save(); ctx.globalAlpha *= kk; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 26 + 6 * Math.sin(t * 3), 0, 7); ctx.stroke(); tag(ctx, 'PLTU Suralaya', x + 36, y - 26, COAL, { size: 20 }); N.puffs(ctx, x, y - 40, 22, t, 'rgba(235,238,240,0.85)', 6, 0.8); ctx.restore(); } } }
    { const [x, y, ok] = scr(105.97, -5.90, 0.02); if (ok) show(ctx, t, u(0) + 2, 1e9, () => tag(ctx, 'Selat Sunda', x - 30, y - 40, BLU, { size: 19, align: 'right' })); }
    // the energy cake
    show(ctx, t, u(0) + 0.4, 1e9, () => { const x0 = W - 660, y0 = 280, w = 600, h = 560; panel(ctx, x0, y0, w, h, { acc: ACC }); text(ctx, 'SEMUA ENERGI SETAHUN', x0 + 30, y0 + 46, fM(20, 700), ACC);
      const cx = x0 + w / 2, cy = y0 + 250, r = 150; const sliced = pe(t, u(2), 1.2);
      if (sliced <= 0) { ctx.fillStyle = '#E0D6C2'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.fillStyle = '#C9B48E'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.52, 0, 7); ctx.fill(); text(ctx, '?', cx, cy + 22, fS(64, 700), '#fff', 'center'); }
      else { pie(ctx, t, cx, cy, r, P1.map((p) => [p[0], p[1], '']), sliced, 0); text(ctx, '?', cx, cy + 22, fS(64, 700), D.fg, 'center'); }
      const IC = [['bensin', (x, y) => R.car(ctx, x, y, 70, RED), 'Bensin'], ['solar', (x, y) => R.truck(ctx, x, y, 70, SUN), 'solar'], ['gas', (x, y) => { ctx.fillStyle = GAS; rrect(ctx, x - 18, y - 34, 36, 60, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 8, y - 44, 16, 12); }, 'gas'], ['batu bara', (x, y) => R.coal(ctx, x, y, 60), 'batu'], ['surya', (x, y) => N.panelPV(ctx, x - 34, y - 18, 68, 34, '#23466B', 0.5), 'panel']];
      IC.forEach(([s, f, w_], i) => { const x = x0 + 80 + i * 110, y = y0 + 470, t0 = tw(w_, u(1)); const fly = E.inOutCubic(clamp((t - t0 - 0.6) / 0.8)); pop(ctx, t, t0 - 0.1, x, y, () => { ctx.save(); ctx.globalAlpha *= 1 - fly * 0.85; ctx.translate(lerp(0, cx - x, fly * 0.6), lerp(0, cy - y, fly * 0.6)); f(x, y); ctx.restore(); }); show(ctx, t, t0, 1e9, () => text(ctx, s, x, y0 + 535, fM(16, 700), D.fg, 'center')); }); });
    show(ctx, t, u(3), 1e9, () => { const x0 = W - 660, y0 = 860; panel(ctx, x0, y0, 600, 90, { acc: EBT }); text(ctx, 'seberapa kecil potongan EBT?', x0 + 300, y0 + 58, fS(28, 700), D.fg, 'center'); });
    show(ctx, t, u(4) - 0.2, 1e9, () => { panel(ctx, 64, H - 230, 760, 120, { acc: ACC }); text(ctx, 'Bauran & transisi energi', 100, H - 152, fS(48, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Suralaya · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- terms: energy mix, primary vs electricity
function sIstilah(ctx, t) {
  scene(ctx, t, 'istilah', () => { const a = SC.istilah[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.04], [u(9) - 0.3, 960, 560, 1.0]]);
    headline(ctx, 'Bauran energi', 140, 160, 60, D.fg, t, a + 0.1); show(ctx, t, u(7), 1e9, () => text(ctx, 'energy mix · komposisi (%) tiap sumber energi', 140, 215, fF(36), ACC));
    // definition strip
    show(ctx, t, u(7) + 0.5, u(9), () => { const x0 = 140, y0 = 300, w = 1640; panel(ctx, x0, y0, w, 220, { acc: ACC }); const kk = E.outCubic(clamp((t - u(7) - 0.8) / 1.5)); let x = x0 + 40; P1.forEach(([v, c, s]) => { const ww = (w - 80) * v / 100 * kk; ctx.fillStyle = c; ctx.fillRect(x, y0 + 70, ww, 90); if (kk > 0.9) text(ctx, s, x + ww / 2, y0 + 126, fS(28, 700), '#fff', 'center'); x += ww; }); text(ctx, 'total penggunaan energi suatu wilayah = 100%', x0 + 40, y0 + 200, fS(22, 500), D.muted); });
    // primary
    show(ctx, t, u(9), 1e9, () => { const x0 = 140, y0 = 280, w = 800, h = 620; panel(ctx, x0, y0, w, h, { acc: ACC }); text(ctx, 'BAURAN ENERGI PRIMER', x0 + 30, y0 + 50, fS(30, 700), ACC); text(ctx, 'primary energy mix · semua energi', x0 + 30, y0 + 92, fF(28), D.fg);
      const IT = [['transportasi', (x, y) => R.car(ctx, x, y, 90, RED), 'transportasi,'], ['industri', (x, y) => R.factory(ctx, x, y + 30, 100, STEEL, t), 'industri,'], ['rumah tangga', (x, y) => I.house(ctx, x, y + 40, 100, '#8C7B66', { roof: '#B5482F' }), 'rumah'], ['listrik', (x, y) => N.bolt(ctx, x, y, 80, SUN), 'listrik.']];
      IT.forEach(([s, f, w_], i) => { const x = x0 + 220 + (i % 2) * 360, y = y0 + 220 + Math.floor(i / 2) * 200; pop(ctx, t, tw(w_, u(9)) - 0.1, x, y, () => f(x, y)); show(ctx, t, tw(w_, u(9)), 1e9, () => text(ctx, s, x, y + 105, fM(18, 700), D.fg, 'center')); }); });
    // electricity
    show(ctx, t, u(10), 1e9, () => { const x0 = 980, y0 = 280, w = 800, h = 620; panel(ctx, x0, y0, w, h, { acc: SUN }); text(ctx, 'BAURAN LISTRIK', x0 + 30, y0 + 50, fS(30, 700), '#B07A10'); text(ctx, 'electricity mix · hanya untuk listrik', x0 + 30, y0 + 92, fF(28), D.fg);
      const cy = y0 + 330; [[COAL, 'batu bara'], [GAS, 'gas'], [EBT, 'EBT']].forEach(([c, s], i) => { const y = cy - 130 + i * 130; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x0 + 140, y, 44, 0, 7); ctx.fill(); text(ctx, s, x0 + 140, y + 74, fM(16, 700), D.fg, 'center'); flow(ctx, [[x0 + 200, y], [x0 + 380, cy]], t, c, { n: 3, r: 5 }); });
      N.plant(ctx, x0 + 470, cy + 70, 150, t); flow(ctx, [[x0 + 560, cy], [x0 + 650, cy]], t, SUN, { n: 3, r: 5 }); N.bolt(ctx, x0 + 700, cy, 90, SUN);
      text(ctx, 'transportasi & dapur tidak dihitung', x0 + 400, y0 + h - 40, fS(22, 600), D.muted, 'center'); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- primary mix pie + electricity mix pie
function sMix(ctx, t) {
  scene(ctx, t, 'mix', () => { const a = SC.mix[0]; const kc = E.inOutCubic(clamp((t - u(14) + 0.3) / 1.2));
    headline(ctx, kc < 0.5 ? 'Bauran energi primer Indonesia' : 'Primer vs listrik', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, 'perkiraan · angka bulat untuk diingat', 140, 205, fF(34), ACC));
    const cx = lerp(620, 520, kc), cy = lerp(600, 610, kc), r = lerp(280, 230, kc);
    const k1 = clamp((t - tw('batu', u(12)) + 0.2) / 9.5); const kk = Math.min(1, k1 * 1.02);
    // reveal one slice per spoken source
    const tS = [tw('batu', u(12)), tw('minyak', u(12)), tw('gas', u(12)), tw('energi', u(12))]; let nk = 0; tS.forEach((t0, i) => { nk += clamp((t - t0 + 0.1) / 0.8) * P1[i][0]; });
    const tot = P1.reduce((s, p) => s + p[0], 0);
    if (nk > 0) { const parts = P1.map((p, i) => [p[0] * clamp((t - tS[i] + 0.1) / 0.8), p[1], clamp((t - tS[i] - 0.5) / 0.4) > 0 ? p[2] : '']); const rem = tot - parts.reduce((s, p) => s + p[0], 0); const mids = N.donut(ctx, cx, cy, r, [...parts.map((p) => [p[0], p[1]]), [rem, 'rgba(0,0,0,0)']], 1, 0.52);
      parts.forEach((p, i) => { if (!p[2]) return; const aa = mids[i], rr = r * 0.76; text(ctx, p[2], cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr + 9, fS(Math.round(r * 0.09), 700), '#fff', 'center'); }); }
    show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'ENERGI PRIMER', cx, cy + 10, fM(Math.round(r * 0.075), 700), D.fg, 'center'));
    if (kc < 0.5) { ctx.save(); ctx.globalAlpha *= 1 - kc * 2; legend(ctx, 1040, 420, [[COAL, 'batu bara ± 40%'], [OIL, 'minyak bumi ± 30%'], [GAS, 'gas bumi ± 16–17%'], [EBT, 'EBT ± 13–14%']], 30);
      show(ctx, t, u(13), 1e9, () => { const x0 = 1040, y0 = 640; panel(ctx, x0, y0, 720, 200, { acc: COAL }); text(ctx, 'FOSIL', x0 + 30, y0 + 50, fM(22, 700), COAL); text(ctx, '> 85%', x0 + 30, y0 + 150, fS(90, 700), D.fg); text(ctx, 'batu bara + minyak + gas', x0 + 330, y0 + 140, fS(24, 600), D.muted);
        const aa = pe(t, u(13), 1); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r + 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.865 * aa); ctx.stroke(); }); ctx.restore(); }
    // electricity pie
    if (kc > 0) { ctx.save(); ctx.globalAlpha *= kc; const ex = 1380, ey = 610, er = 230; pie(ctx, t, ex, ey, er, P2, clamp((t - u(14)) / 1.6), 1, 22); text(ctx, 'LISTRIK', ex, ey + 8, fM(18, 700), D.fg, 'center');
      text(ctx, 'bauran energi primer', cx, cy + r + 60, fS(26, 700), D.fg, 'center'); text(ctx, 'bauran listrik', ex, ey + er + 60, fS(26, 700), D.fg, 'center');
      show(ctx, t, tw('dua', u(14)) - 0.1, 1e9, () => { ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(ex, ey, er + 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.67 * pe(t, tw('dua', u(14)), 1)); ctx.stroke(); tag(ctx, 'batu bara ± 2/3', ex + er + 10, ey - er + 10, COAL, { size: 22 }); });
      show(ctx, t, u(15), 1e9, () => { const x0 = 760, y0 = 300; panel(ctx, x0, y0, 400, 170, { acc: OIL }); R.barrel(ctx, x0 + 70, y0 + 100, 70, OIL, 0.8); text(ctx, 'minyak →', x0 + 130, y0 + 80, fS(26, 700), D.fg); text(ctx, 'transportasi', x0 + 130, y0 + 120, fS(26, 700), D.fg); R.car(ctx, x0 + 340, y0 + 100, 60, RED); });
      show(ctx, t, u(16), 1e9, () => { panel(ctx, 340, 960, 1240, 80, { acc: RED }); text(ctx, 'cek dulu: bauran mana yang sedang dibaca?', 960, 1012, fS(30, 700), D.fg, 'center'); }); ctx.restore(); }
  });
}
// ---------------------------------------------------------------- targets
function sTarget(ctx, t) {
  scene(ctx, t, 'target', () => { const a = SC.target[0];
    headline(ctx, 'Target EBT', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(18), 1e9, () => text(ctx, 'Kebijakan Energi Nasional · PP 79/2014', 140, 205, fF(36), EBT));
    const x0 = 240, yb = 880, sc = 16; const BAR = [['2014', 6, '± 6%', D.muted, u(18)], ['2025 target', 23, '23%', EBT, tw('dua', u(18))], ['2025 realisasi', 14, '± 14%', SUN, u(19)], ['2050 target', 31, '31%', EBT, tw('lima', u(18), 1)]];
    show(ctx, t, a + 0.3, 1e9, () => { ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 - 40, yb); ctx.lineTo(x0 + 1100, yb); ctx.stroke(); text(ctx, 'porsi EBT dalam bauran energi primer', x0 - 40, 300, fM(20, 700), D.muted); });
    BAR.forEach(([s, v, lb, c, t0], i) => show(ctx, t, t0 - 0.1, 1e9, () => { const x = x0 + i * 280, kk = E.outCubic(clamp((t - t0) / 1)); const h = v * sc * kk; if (i === 1 || i === 3) { ctx.save(); ctx.setLineDash([12, 8]); ctx.strokeStyle = c; ctx.lineWidth = 4; rrect(ctx, x, yb - h, 180, h, 8); ctx.stroke(); ctx.restore(); ctx.fillStyle = 'rgba(47,138,85,0.12)'; ctx.fillRect(x, yb - h, 180, h); } else { ctx.fillStyle = c; rrect(ctx, x, yb - h, 180, h, 8); ctx.fill(); }
      text(ctx, lb, x + 90, yb - h - 18, fS(40, 700), i === 2 ? '#B07A10' : D.fg, 'center'); text(ctx, s, x + 90, yb + 40, fM(20, 700), D.fg, 'center'); }));
    show(ctx, t, u(19) + 0.3, 1e9, () => { const x = x0 + 560 + 90; ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(x - 200, yb - 23 * sc); ctx.lineTo(x + 120, yb - 23 * sc); ctx.stroke(); ctx.setLineDash([]); stamp(ctx, 'TIDAK TERCAPAI', 1560, 440, RED, pe(t, u(19) + 0.3, 0.5), -0.08, 40); text(ctx, '→ target direvisi', 1560, 540, fS(30, 700), D.fg, 'center'); });
  });
}
// ---------------------------------------------------------------- electrification ratio
function sElek(ctx, t) {
  scene(ctx, t, 'elek', () => { const a = SC.elek[0]; const kz = E.inOutCubic(clamp((t - u(22) + 0.3) / 1.2));
    headline(ctx, 'Rasio elektrifikasi', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, 'electrification ratio', 140, 205, fF(36), SUN));
    show(ctx, t, a + 0.4, 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 110, { acc: SUN }); text(ctx, 'rumah tangga berlistrik', x0 + 40, y0 + 46, fS(28, 700), D.fg); ctx.fillStyle = D.fg; ctx.fillRect(x0 + 40, y0 + 62, 330, 3); text(ctx, 'seluruh rumah tangga', x0 + 40, y0 + 98, fS(28, 700), D.fg); text(ctx, '× 100%', x0 + 400, y0 + 82, fS(36, 700), SUN); });
    // 100 homes
    { const gx = lerp(560, 300, kz), gy = 440, cs = lerp(62, 44, kz); const lit = clamp((t - u(21)) / 2.5) * 99;
      for (let i = 0; i < 100; i++) { const x = gx + (i % 20) * cs, y = gy + Math.floor(i / 20) * cs * 1.15 + cs; N.home(ctx, x, y, cs * 0.8, i < lit ? 1 : 0, i === 99 ? RED : STEEL); }
      show(ctx, t, u(21), 1e9, () => { text(ctx, '± 99%', gx + 10 * cs, gy + cs * 7.6, fS(lerp(80, 60, kz), 700), '#B07A10', 'center'); }); }
    show(ctx, t, u(22), 1e9, () => { ctx.save(); ctx.globalAlpha *= kz; const x0 = 1260, y0 = 400; panel(ctx, x0, y0, 560, 560, { acc: RED }); text(ctx, 'TERSAMBUNG ≠ BERKUALITAS', x0 + 30, y0 + 46, fM(20, 700), RED);
      ctx.fillStyle = '#BFE3F5'; ctx.fillRect(x0 + 20, y0 + 70, 520, 250); ctx.fillStyle = '#D9C9A3'; ctx.beginPath(); ctx.ellipse(x0 + 280, y0 + 300, 210, 60, 0, Math.PI, 0); ctx.fill(); R.tree(ctx, x0 + 150, y0 + 270, 50, '#2E7A4A', 1); for (let k = 0; k < 3; k++) N.home(ctx, x0 + 230 + k * 60, y0 + 280, 50, (u(23) < t && Math.sin(t * 1.2) > 0.6) ? 1 : 0, STEEL);
      show(ctx, t, u(23), 1e9, () => { const cx = x0 + 160, cy = y0 + 440, r = 80; ctx.fillStyle = '#E4E0D6'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.fillStyle = SUN; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2 + Math.PI * 2 * 18 / 24, -Math.PI / 2 + Math.PI * 2 * 24 / 24 * pe(t, u(23), 1)); ctx.closePath(); ctx.fill(); text(ctx, '24 jam', cx, cy + 8, fM(16, 700), D.fg, 'center');
        text(ctx, 'listrik menyala', x0 + 260, y0 + 420, fS(24, 600), D.fg); text(ctx, 'hanya beberapa jam', x0 + 260, y0 + 460, fS(26, 700), RED); text(ctx, 'desa pulau terpencil', x0 + 260, y0 + 498, fS(20, 500), D.muted); }); ctx.restore(); });
  });
}
// ---------------------------------------------------------------- transition: NZE 2060, JETP, early retirement
function sTransisi(ctx, t) {
  scene(ctx, t, 'transisi', () => { const a = SC.transisi[0];
    headline(ctx, 'Transisi energi', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, 'energy transition · fosil → rendah karbon', 140, 205, fF(36), EBT));
    // fossil → low carbon morph strip
    show(ctx, t, a + 0.6, 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 220, { acc: EBT }); const kk = 0.5 + 0.5 * Math.sin((t - a) * 0.7 - 1.5);
      N.plant(ctx, x0 + 170, y0 + 190, 140, t, 1 - kk * 0.8); R.coal(ctx, x0 + 330, y0 + 160, 60); flow(ctx, [[x0 + 430, y0 + 120], [x0 + 1100, y0 + 120]], t, EBT, { n: 6, r: 6 }); text(ctx, 'peralihan', x0 + 765, y0 + 100, fM(20, 700), EBT, 'center');
      N.windT(ctx, x0 + 1250, y0 + 200, 150, t); N.panelPV(ctx, x0 + 1340, y0 + 140, 110, 50, '#23466B', 0.5); I.dam(ctx, x0 + 1540, y0 + 140, 90, STEEL); });
    // timeline
    const tx0 = 240, tx1 = 1680, ty = 640; const X = (yr) => lerp(tx0, tx1, (yr - 2015) / 50);
    show(ctx, t, u(25) - 0.2, 1e9, () => { const kk = E.outCubic(clamp((t - u(25) + 0.2) / 1.2)); ctx.strokeStyle = D.fg; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx0, ty); ctx.lineTo(lerp(tx0, tx1, kk), ty); ctx.stroke();
      [2015, 2025, 2035, 2045, 2055, 2065].forEach((yr) => { if (X(yr) <= lerp(tx0, tx1, kk)) { ctx.fillStyle = D.fg; ctx.fillRect(X(yr) - 2, ty - 12, 4, 24); text(ctx, String(yr), X(yr), ty + 46, fM(18, 700), D.muted, 'center'); } }); });
    pop(ctx, t, tw('enam', u(25)) - 0.1, X(2060), ty - 90, () => { ctx.fillStyle = EBT; ctx.beginPath(); ctx.arc(X(2060), ty, 16, 0, 7); ctx.fill(); ctx.fillStyle = EBT; rrect(ctx, X(2060) - 150, ty - 170, 300, 120, 16); ctx.fill(); text(ctx, 'NET ZERO', X(2060), ty - 120, fM(26, 700), '#fff', 'center'); text(ctx, 'emisi nol bersih · 2060', X(2060), ty - 80, fS(20, 600), '#fff', 'center'); });
    pop(ctx, t, tw('JETP,', u(26)) - 0.1, X(2022), ty - 90, () => { ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(X(2022), ty, 16, 0, 7); ctx.fill(); rrect(ctx, X(2022) - 40, ty - 200, 500, 150, 16); ctx.fill(); text(ctx, 'JETP · 2022', X(2022) - 10, ty - 150, fM(24, 700), '#fff'); text(ctx, 'Just Energy Transition Partnership', X(2022) - 10, ty - 112, fF(22), '#fff');
      show(ctx, t, tw('miliar', u(26)) - 0.2, 1e9, () => { for (let k = 0; k < 5; k++) R.coin(ctx, X(2022) + 20 + k * 22, ty - 70 - k * 4, 34); text(ctx, '± US$ 20 miliar', X(2022) + 160, ty - 62, fS(26, 700), '#fff'); }); });
    show(ctx, t, u(27), 1e9, () => { const x0 = 140, y0 = 760; panel(ctx, x0, y0, 1640, 200, { acc: RED }); N.plant(ctx, x0 + 170, y0 + 180, 140, t, Math.max(0, 1 - (t - u(27)) / 2)); stamp(ctx, 'PENSIUN DINI', x0 + 520, y0 + 100, RED, pe(t, u(27) + 0.5, 0.5), -0.06, 36); text(ctx, 'PLTU batu bara ditutup lebih awal', x0 + 820, y0 + 90, fS(32, 700), D.fg); text(ctx, 'early retirement · salah satu program JETP', x0 + 820, y0 + 136, fF(26), RED); });
  });
}
// ---------------------------------------------------------------- trilemma triangle
function sTrilema(ctx, t) {
  scene(ctx, t, 'trilema', () => { const a = SC.trilema[0]; const kr = E.inOutCubic(clamp((t - u(37) + 0.3) / 1.2));
    headline(ctx, 'Trilema energi', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(29), 1e9, () => text(ctx, 'energy trilemma · tiga tujuan yang tarik-menarik', 140, 205, fF(36), PUR));
    const cx = lerp(960, 600, kr), cy = 640, R_ = lerp(330, 250, kr); const V = [[cx, cy - R_], [cx - R_ * 0.95, cy + R_ * 0.6], [cx + R_ * 0.95, cy + R_ * 0.6]];
    show(ctx, t, u(29) + 0.3, 1e9, () => { const kk = pe(t, u(29) + 0.3, 1.2); ctx.fillStyle = 'rgba(106,76,147,0.07)'; ctx.beginPath(); V.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); drawOn(ctx, [...V, V[0]], kk, PUR, 5); });
    const VX = [['Ketahanan', 'energy security', 'pasokan aman & cukup', u(30), BLU, 0, -1], ['Keterjangkauan', 'energy equity', 'harga terjangkau', u(32), SUN, -1, 1], ['Keberlanjutan', 'environmental sustainability', 'emisi turun', u(34), EBT, 1, 1]];
    VX.forEach(([s, e, d, t0, c, sx, sy], i) => { const [x, y] = V[i]; pop(ctx, t, t0 - 0.1, x, y, () => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 50, 0, 7); ctx.fill();
      if (i === 0) I.shield(ctx, x, y, 50, '#fff'); if (i === 1) R.coin(ctx, x, y, 46); if (i === 2) R.tree(ctx, x, y + 22, 50, '#fff', 1);
      const lx = x + sx * 70, ly = sy < 0 ? y - 80 : y + 90, al = sx < 0 ? 'right' : sx > 0 ? 'left' : 'center'; text(ctx, s, sx === 0 ? x + 80 : lx, sy < 0 ? y - 10 : ly, fS(lerp(32, 28, kr), 700), D.fg, sx === 0 ? 'left' : al); text(ctx, e, sx === 0 ? x + 80 : lx, (sy < 0 ? y - 10 : ly) + 36, fF(24), c, sx === 0 ? 'left' : al);
      show(ctx, t, VX[i][3] + 2.2, 1e9, () => text(ctx, d, sx === 0 ? x + 80 : lx, (sy < 0 ? y - 10 : ly) + 70, fS(22, 500), D.muted, sx === 0 ? 'left' : al)); }); });
    // coal marker
    show(ctx, t, u(36), 1e9, () => { const k = E.inOutCubic(clamp((t - u(36)) / 1.5)); const tx = lerp(cx, (V[0][0] + V[1][0]) / 2 - 10, k), ty = lerp(cy, (V[0][1] + V[1][1]) / 2 + 10, k); R.coal(ctx, tx, ty, 70); tag(ctx, 'batu bara', tx + 50, ty - 30, COAL, { size: 22 });
      show(ctx, t, tw('buruk', u(36)) - 0.1, 1e9, () => { const [x, y] = V[2]; N.xmark(ctx, x, y, 90, pe(t, tw('buruk', u(36)), 0.5)); }); });
    // extra hurdles
    if (kr > 0) { ctx.save(); ctx.globalAlpha *= kr; const x0 = 1270, y0 = 300; panel(ctx, x0, y0, 580, 660, { acc: RED }); text(ctx, 'TANTANGAN TAMBAHAN', x0 + 30, y0 + 46, fM(20, 700), RED);
      ctx.fillStyle = '#BFE3F5'; ctx.fillRect(x0 + 30, y0 + 80, 520, 230); [[0.15, 0.5, 70], [0.45, 0.35, 90], [0.78, 0.6, 60]].forEach(([fx, fy, r], i) => { ctx.fillStyle = '#EFE5CF'; ctx.beginPath(); ctx.ellipse(x0 + 30 + fx * 520, y0 + 80 + fy * 230, r, r * 0.55, 0, 0, 7); ctx.fill(); N.pylon(ctx, x0 + 30 + fx * 520, y0 + 80 + fy * 230 + 10, 36); });
      ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 + 140, y0 + 190); ctx.lineTo(x0 + 280, y0 + 170); ctx.moveTo(x0 + 370, y0 + 170); ctx.lineTo(x0 + 450, y0 + 210); ctx.stroke(); ctx.restore(); N.xmark(ctx, x0 + 210, y0 + 180, 30, 1); N.xmark(ctx, x0 + 410, y0 + 190, 30, 1);
      text(ctx, 'negara kepulauan', x0 + 30, y0 + 360, fS(30, 700), D.fg); text(ctx, 'jaringan antarpulau sulit disambung', x0 + 30, y0 + 398, fS(22, 500), D.muted);
      show(ctx, t, tw('intermiten.', u(37)) - 0.2, 1e9, () => { R.sun(ctx, x0 + 90, y0 + 510, 60, SUN, t); N.windT(ctx, x0 + 200, y0 + 560, 110, t * 0.5); text(ctx, 'surya & angin', x0 + 270, y0 + 500, fS(28, 700), D.fg); text(ctx, 'intermiten', x0 + 270, y0 + 538, fS(28, 700), D.fg); text(ctx, 'perlu penyimpanan', x0 + 270, y0 + 576, fS(22, 500), D.muted); }); ctx.restore(); }
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[106.03, -5.92, 18, -140, 40], [106.02, -5.93, 14, -110, 32], [106.05, -5.95, 22, -170, 46]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-08', title: 'Bauran dan Transisi Energi', sub: 'bauran energi primer · bauran listrik · target EBT · trilema energi', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 3 · Energi', next: 'B03-09 · Tragedi Milik Bersama dan MSY',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['istilah', 6], ['mix', 11], ['target', 17], ['elek', 20], ['transisi', 24], ['trilema', 28], ['soal', 38], ['jebakan', 48], ['ringkas', 59], ['outro', 66]],
  TERMS: [['Bauran energi', 'energy mix', '', 7], ['Bauran energi primer', 'primary energy mix', '', 9], ['Bauran listrik', 'electricity mix', '', 10], ['Rasio elektrifikasi', 'electrification ratio', '', 20], ['Transisi energi', 'energy transition', '', 24], ['Emisi nol bersih', 'net zero emission', '', 25], ['Trilema energi', 'energy trilemma', '', 29], ['Ketahanan energi', 'energy security', '', 30], ['Keterjangkauan', 'energy equity', '', 32], ['Keberlanjutan', 'environmental sustainability', '', 34], ['Poin persentase', 'percentage points', '', 51]],
  soal: {
    q: 'Konsumsi energi primer suatu negara 1.000 juta SBM (setara barel minyak) dengan porsi EBT 13%. Jika total konsumsi tetap, berapa persen jumlah EBT harus ditambah agar porsinya menjadi 23%?',
    opts: ['10%', '23%', '± 43%', '± 77%', '± 130%'], ans: 3,
    ansT: () => u(45),
    steps: () => [[u(42), 'EBT sekarang = 13% × 1.000 = 130 juta SBM', 0, 30], [u(43), 'Target = 23% × 1.000 = 230 juta SBM', 0, 30], [u(44), 'Tambahan = 230 − 130 = 100 juta SBM', 0, 30], [u(45), '100 ÷ 130 ≈ 77%', 1, 34], [u(46), 'porsi +10 poin persentase · jumlah +77%', 1, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(49), 'Naik 13% → 23% = naik 10%', 'Naik 10 poin persentase (percentage points)', u(51)], [u(54), 'Batu bara ± 2/3 = bauran energi primer', '2/3 = bauran listrik · ± 40% = energi primer', u(56)]] },
  ringkas: { items: () => [[u(60), 'Bedakan bauran energi primer vs bauran listrik'], [u(61), 'Energi primer > 85% fosil · batu bara terbesar'], [u(62), 'Target EBT 23% (2025) tidak tercapai'], [u(64), 'Net zero 2060 · seimbangkan trilema energi']] },
  scenes: { hero: sHero, hook: sHook, istilah: sIstilah, mix: sMix, target: sTarget, elek: sElek, transisi: sTransisi, trilema: sTrilema },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('suralaya'); for (let i = 0; i < Sd.dem.length; i++) if (Sd.dem[i] < 2) Sd.dem[i] = 0; topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 2.4, sunEl: 44, sunAz: 120, fogNear: 30, fogFar: 120, exposure: 1.12 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
