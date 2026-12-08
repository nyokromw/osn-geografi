// B03-06 · Panas Bumi dan Cincin Api · OSNGEO.id — Bab 3 (kit4): Kamojang 3-D + subduction map, geothermal-system build-up, manifestations, plant loop, potential.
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
const DUR = 372.9;
const ACC = '#B5482F', MAG = '#D9481F', HOT = '#F2B13A', BLU = '#1F7FA8', WAT = '#5FA8CF', GRN = '#2E8A5C', STEEL = '#5E6B70', DARK = '#1C2A30', CLAY = '#9A8E7A', SULF = '#E3C13B';
let S = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
function pin(ctx, t, t0, x, y, col, s, side = 1, dy = 0) { const k = pe(t, t0, 0.5); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11 * E.outBack(clamp((t - t0) / 0.5)), 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.arc(x, y, 14 + ((t - t0) * 18) % 26, 0, 7); ctx.stroke(); ctx.globalAlpha /= 0.6; if (s) tag(ctx, s, side > 0 ? x + 20 : x - 20, y - 16 + dy, col, { size: 19, align: side > 0 ? 'left' : 'right' }); ctx.restore(); }
const tri = (ctx, x, y, s, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.9, y + s * 0.6); ctx.lineTo(x - s * 0.9, y + s * 0.6); ctx.closePath(); ctx.fill(); };
const badge = (ctx, x, y, n, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); text(ctx, String(n), x, y + 10, fS(28, 700), '#fff', 'center'); };
// ---------------------------------------------------------------- 3-D hook: Kamojang
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 107.80, -7.14, 0, lerp(28, 15, k), lerp(-160, -100, k), lerp(50, 32, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'KAMOJANG · GARUT, JAWA BARAT', 'Lapangan panas bumi');
    { const [x, y, ok] = scr(107.79, -7.135, 0.1); if (ok) { const kk = pe(t, u(1), 0.5); if (kk > 0) { ctx.save(); ctx.globalAlpha *= kk; N.puffs(ctx, x, y, 30, t, 'rgba(255,255,255,0.9)', 8, 0.8); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 28 + 6 * Math.sin(t * 3), 0, 7); ctx.stroke(); tag(ctx, 'PLTP Kamojang', x + 38, y - 30, ACC, { size: 20 }); ctx.restore(); } } }
    { const [x, y, ok] = scr(107.845, -7.145, 0.3); if (ok) show(ctx, t, u(0) + 1.5, 1e9, () => tag(ctx, 'G. Guntur', x, y - 20, DARK, { size: 19, align: 'center' })); }
    show(ctx, t, u(2), u(3), () => { const x0 = W - 620, y0 = 300; panel(ctx, x0, y0, 560, 250, { acc: ACC }); text(ctx, 'PLTP PERTAMA DI INDONESIA', x0 + 30, y0 + 46, fM(20, 700), ACC); text(ctx, 'Kamojang', x0 + 30, y0 + 120, fS(56, 700), D.fg); text(ctx, 'beroperasi sejak 1983', x0 + 30, y0 + 180, fS(30, 500), D.muted); N.coolTower(ctx, x0 + 470, y0 + 220, 110, t); });
    show(ctx, t, u(3), 1e9, () => { const x0 = W - 620, y0 = 300; panel(ctx, x0, y0, 560, 300, { acc: ACC }); text(ctx, 'POTENSI vs TERPAKAI', x0 + 30, y0 + 46, fM(20, 700), ACC); const kk = E.outCubic(clamp((t - u(3) - 0.3) / 1.5));
      text(ctx, 'potensi', x0 + 30, y0 + 116, fS(26, 700), D.fg); N.hbar(ctx, x0 + 170, y0 + 92, 340, 34, kk, ACC); text(ctx, '± 23 GW', x0 + 500, y0 + 158, fM(18, 700), ACC, 'right');
      text(ctx, 'terpakai', x0 + 30, y0 + 226, fS(26, 700), D.fg); N.hbar(ctx, x0 + 170, y0 + 202, 340, 34, kk * 0.11, HOT); text(ctx, '± 2,5 GW', x0 + 170, y0 + 268, fM(18, 700), '#B07A10'); });
    show(ctx, t, u(4) - 0.2, 1e9, () => { panel(ctx, 64, H - 230, 760, 120, { acc: ACC }); text(ctx, 'Panas bumi & cincin api', 100, H - 152, fS(48, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Kamojang · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- subduction map + volcanic arc
const ARC = [[98.4, 3.2], [100.5, -0.4], [101.3, -1.7], [103.6, -4.0], [106.7, -6.75], [107.6, -7.2], [110.4, -7.5], [112.95, -7.94], [114.2, -8.06], [115.5, -8.34], [116.5, -8.42], [118.0, -8.25], [121.8, -8.77], [124.8, 1.36], [125.4, 2.78], [127.3, 0.8]];
const TRENCH = [[93.5, 3], [96, -1], [99, -4.5], [102, -7], [106, -8.8], [110, -9.8], [115, -10.4], [120, -10.6], [124, -10.2]];
function sDef(ctx, t) {
  scene(ctx, t, 'def', () => { const a = SC.def[0]; const ext = [93, 131, -12.5, 6.5]; const x0 = 120, y0 = 250, w = 1680, h = w * 19 / 38; const pr = G.mapProj({ x: x0, y: y0, w, h }, ext);
    const Pj = pr(109, -7.4); ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.0], [u(9) - 0.2, 960, 600, 1.0], [tw('Jawa,', u(9)) - 0.3, Pj[0], Pj[1] + 20, 1.35, 1.4], [u(10) - 0.2, 960, 600, 1.0, 1.4]]);
    G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 4 });
    // plates
    show(ctx, t, u(8), 1e9, () => { const [ex, ey] = pr(112, 3.5), [ax, ay] = pr(112, -11.8); text(ctx, 'LEMPENG EURASIA', ex, ey, fS(30, 700), mix(D.fg, '#ffffff', 0.25), 'center'); text(ctx, 'LEMPENG INDO-AUSTRALIA', ax, ay, fS(30, 700), mix(D.fg, '#ffffff', 0.25), 'center');
      const kt = clamp((t - tw('menunjam', u(8))) / 1.2); const P = TRENCH.map(([lo, la]) => pr(lo, la)); drawOn(ctx, P, kt, DARK, 5);
      if (kt >= 1) for (let i = 1; i < P.length; i++) { const [x1, y1] = P[i - 1], [x2, y2] = P[i]; for (let f = 0.2; f < 1; f += 0.3) { const x = lerp(x1, x2, f), y = lerp(y1, y2, f), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); const nx = -dy / L * 14, ny = dx / L * 14; ctx.fillStyle = DARK; ctx.beginPath(); ctx.moveTo(x + dx / L * 8, y + dy / L * 8); ctx.lineTo(x - dx / L * 8, y - dy / L * 8); ctx.lineTo(x - nx, y - ny); ctx.fill(); } }
      for (let i = 0; i < 4; i++) { const [px, py] = pr(98 + i * 7, -11); const ph = ((t - u(8)) * 0.4 + i * 0.25) % 1; ctx.save(); ctx.globalAlpha *= 1 - ph * 0.6; ctx.fillStyle = BLU; const yy = py - ph * 40; ctx.beginPath(); ctx.moveTo(px, yy - 30); ctx.lineTo(px + 16, yy); ctx.lineTo(px - 16, yy); ctx.fill(); ctx.fillRect(px - 5, yy, 10, 30); ctx.restore(); }
      show(ctx, t, tw('menunjam', u(8)) + 0.8, 1e9, () => { const [x, y] = pr(104, -9.6); tag(ctx, 'zona penunjaman · subduction', x, y + 40, DARK, { size: 20, align: 'center' }); }); });
    // volcanoes along the arc
    ARC.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); const t0 = u(9) + 0.4 + i * 0.32; pop(ctx, t, t0, x, y, () => { tri(ctx, x, y, 16, ACC); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }); });
    show(ctx, t, u(10), 1e9, () => { const [x, y] = pr(110.4, -7.5); for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= (1 - ph) * 0.8; ctx.strokeStyle = MAG; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y + 20, 20 + ph * 60, 0, Math.PI); ctx.stroke(); ctx.restore(); } tag(ctx, 'panas tersimpan di bawah gunung api', x, y + 120, MAG, { size: 20, align: 'center' }); });
    ctx.restore();
    headline(ctx, 'Indonesia di cincin api', 120, 150, 56, D.fg, t, a + 0.1); show(ctx, t, u(8), 1e9, () => text(ctx, 'Pacific Ring of Fire', 120, 205, fF(34), ACC));
    show(ctx, t, u(7), u(8) + 0.5, () => { const x0 = 1140, y0 = 280; panel(ctx, x0, y0, 680, 210, { acc: ACC }); text(ctx, 'PANAS BUMI · geothermal energy', x0 + 30, y0 + 46, fM(20, 700), ACC); text(ctx, 'energi panas di dalam bumi', x0 + 30, y0 + 104, fS(32, 700), D.fg); text(ctx, 'batuan panas + fluida (air & uap)', x0 + 30, y0 + 154, fS(28, 500), D.muted); });
  });
}
// ---------------------------------------------------------------- geothermal system build-up
const GR = 470; const ridge = (x) => GR - 160 * Math.exp(-(((x - 1300) / 260) ** 2)) - 90 * Math.exp(-(((x - 420) / 220) ** 2));
function sSistem(ctx, t) {
  scene(ctx, t, 'sistem', () => { const a = SC.sistem[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.0], [u(13) - 0.3, 1200, 780, 1.12], [u(14) - 0.3, 960, 700, 1.06], [u(15) - 0.3, 960, 620, 1.06], [u(17) - 0.3, 760, 560, 1.06], [u(19) - 0.3, 960, 560, 1.0]]);
    headline(ctx, 'Sistem panas bumi', 140, 140, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'geothermal system · 4 komponen', 140, 194, fF(34), ACC));
    // ground column
    ctx.fillStyle = '#E4DACA'; ctx.beginPath(); ctx.moveTo(0, 1080); for (let x = 0; x <= 1920; x += 16) ctx.lineTo(x, ridge(x)); ctx.lineTo(1920, 1080); ctx.fill();
    const k1 = pe(t, u(13), 0.6), k2 = pe(t, u(14), 0.6), k3 = pe(t, u(15), 0.6), k4 = pe(t, u(17), 0.6);
    // 1 heat source
    if (k1 > 0) { ctx.save(); ctx.globalAlpha *= k1; const g = ctx.createRadialGradient(1300, 1060, 20, 1300, 1060, 360 + Math.sin(t * 2) * 10); g.addColorStop(0, HOT); g.addColorStop(0.45, MAG); g.addColorStop(1, 'rgba(217,72,31,0)'); ctx.fillStyle = g; ctx.fillRect(800, 760, 1000, 320); badge(ctx, 1080, 1010, 1, MAG); text(ctx, 'sumber panas · heat source', 1120, 1020, fS(26, 700), '#fff'); ctx.restore(); }
    // 2 reservoir
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; ctx.fillStyle = '#C9A46A'; ctx.fillRect(0, 690, 1920, 130); ctx.strokeStyle = 'rgba(80,50,20,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = hash01(i, 3) * 1900; ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x + 20, 740); ctx.lineTo(x - 10, 810); ctx.stroke(); }
      for (let i = 0; i < 40; i++) { const ph = (t * 0.25 + hash01(i, 5)) % 1; const x = 600 + hash01(i, 7) * 1200, y = 810 - ph * 110; ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.8)' : 'rgba(95,168,207,0.9)'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
      badge(ctx, 80, 755, 2, '#B07A10'); text(ctx, 'batuan reservoir · berpori & retak, berisi air panas + uap', 120, 765, fS(24, 700), D.fg); ctx.restore(); }
    // 3 cap rock
    if (k3 > 0) { ctx.save(); ctx.globalAlpha *= k3; ctx.fillStyle = CLAY; ctx.fillRect(0, 600, 1920, 90 * k3); badge(ctx, 80, 645, 3, '#5E554A'); text(ctx, 'batuan penudung · lapisan kedap', 120, 655, fS(24, 700), '#fff');
      show(ctx, t, u(15) + 1.5, 1e9, () => { for (let i = 0; i < 5; i++) { const x = 900 + i * 140; ctx.strokeStyle = MAG; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x, 640); ctx.stroke(); N.xmark(ctx, x, 620, 22, 1, MAG); } tag(ctx, 'panas & fluida tertahan', 1600, 590, MAG, { size: 20, align: 'center' }); });
      show(ctx, t, u(16), 1e9, () => tag(ctx, 'batuan terubah → lempung (alterasi)', 420, 590, '#5E554A', { size: 20 })); ctx.restore(); }
    // 4 recharge: rain on the hills, infiltration down to the reservoir
    if (k4 > 0) { ctx.save(); ctx.globalAlpha *= k4; for (let i = 0; i < 50; i++) { const ph = (t * 1.2 + hash01(i, 11)) % 1; const x = 200 + hash01(i, 13) * 500; ctx.strokeStyle = 'rgba(31,127,168,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 320 + ph * 90); ctx.lineTo(x - 6, 340 + ph * 90); ctx.stroke(); }
      ctx.fillStyle = '#9AA6AB'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(300 + i * 160, 300, 110, 40, 0, 0, 7); ctx.fill(); }
      for (let i = 0; i < 3; i++) { const P = [[300 + i * 150, ridge(300 + i * 150) + 10], [360 + i * 170, 590], [420 + i * 200, 740]]; drawOn(ctx, P, 1, 'rgba(31,127,168,0.35)', 8, [10, 8]); flow(ctx, P, t + i * 0.3, BLU, { n: 4, r: 6, speed: 0.4 }); }
      badge(ctx, 180, 470, 4, BLU); text(ctx, 'daerah resapan · recharge area', 220, 480, fS(24, 700), BLU); ctx.restore(); }
    show(ctx, t, u(19), 1e9, () => { for (let i = 0; i < 8; i++) { const x = 230 + i * 60; R.tree(ctx, x, ridge(x) + 4, 54, '#3E8B4E', 1); } tag(ctx, 'hutan menjaga resapan', 1000, 360, GRN, { size: 22, align: 'center' }); });
    // stacked index
    ctx.restore();
    show(ctx, t, u(12), 1e9, () => { const x0 = 1380, y0 = 280; panel(ctx, x0, y0, 440, 220, { acc: ACC }); [['sumber panas', MAG, k1], ['batuan reservoir', '#B07A10', k2], ['batuan penudung', '#5E554A', k3], ['daerah resapan', BLU, k4]].forEach(([s, c, k], i) => { ctx.save(); ctx.globalAlpha *= 0.3 + 0.7 * k; badge(ctx, x0 + 46, y0 + 40 + i * 48, i + 1, c); text(ctx, s, x0 + 86, y0 + 50 + i * 48, fS(26, 700), D.fg); ctx.restore(); }); }); });
}
// ---------------------------------------------------------------- surface manifestations
function sManif(ctx, t) {
  scene(ctx, t, 'manif', () => { const a = SC.manif[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.04], [u(22) - 0.3, 960, 560, 1.0]]);
    headline(ctx, 'Manifestasi permukaan', 140, 160, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'surface manifestation · jejak panas di permukaan', 140, 216, fF(34), ACC));
    const CARD = [['mata air panas', 'hot spring', 'air'], ['fumarol', 'fumarole', 'fumarol'], ['solfatara', 'solfatara', 'solfatara'], ['lumpur panas', 'mud pool', 'lumpur'], ['geyser', 'geyser', 'geyser.']];
    CARD.forEach(([n, e, w_], i) => { const x0 = 140 + i * 336, y0 = 300, w = 310, h = 400, cx = x0 + w / 2, gy = y0 + 270; pop(ctx, t, tw(w_, u(21)) - 0.15, cx, y0 + h / 2, () => { panel(ctx, x0, y0, w, h, { acc: ACC }); ctx.save(); rrect(ctx, x0 + 12, y0 + 12, w - 24, 280, 10); ctx.clip(); ctx.fillStyle = '#D8CBB2'; ctx.fillRect(x0, gy, w, 60); ctx.fillStyle = '#EDE6D8'; ctx.fillRect(x0, y0, w, gy - y0);
        if (i === 0) { ctx.fillStyle = '#7FC3C9'; ctx.beginPath(); ctx.ellipse(cx, gy + 6, 110, 26, 0, 0, 7); ctx.fill(); N.puffs(ctx, cx - 30, gy - 10, 26, t, 'rgba(255,255,255,0.95)', 6, 1); N.puffs(ctx, cx + 40, gy - 10, 20, t + 1, 'rgba(255,255,255,0.95)', 5, 1); }
        if (i === 1) { ctx.fillStyle = '#8C8274'; ctx.beginPath(); ctx.moveTo(cx - 60, gy); ctx.lineTo(cx - 14, gy - 40); ctx.lineTo(cx + 14, gy - 40); ctx.lineTo(cx + 60, gy); ctx.fill(); N.puffs(ctx, cx, gy - 44, 30, t * 1.5, 'rgba(250,250,250,0.95)', 9, 0.6); }
        if (i === 2) { ctx.fillStyle = SULF; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(cx - 90 + k * 22, gy - 6 - hash01(k, 3) * 20, 14, 0, 7); ctx.fill(); } N.puffs(ctx, cx, gy - 20, 24, t, 'rgba(240,230,170,0.85)', 7, 1); text(ctx, 'S', cx + 80, gy - 60, fS(40, 700), '#B0901A', 'center'); }
        if (i === 3) { ctx.fillStyle = '#8A7A66'; ctx.beginPath(); ctx.ellipse(cx, gy + 6, 120, 30, 0, 0, 7); ctx.fill(); for (let k = 0; k < 6; k++) { const ph = (t * 0.9 + k / 6) % 1; ctx.strokeStyle = '#5E5040'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx - 80 + k * 32, gy + 4, 4 + ph * 14, Math.PI, 0); ctx.stroke(); } }
        if (i === 4) { const hgt = 120 + 70 * Math.max(0, Math.sin(t * 1.6)); ctx.fillStyle = 'rgba(190,225,240,0.95)'; ctx.beginPath(); ctx.moveTo(cx - 12, gy); ctx.quadraticCurveTo(cx - 40, gy - hgt, cx, gy - hgt - 20); ctx.quadraticCurveTo(cx + 40, gy - hgt, cx + 12, gy); ctx.fill(); N.puffs(ctx, cx, gy - hgt, 24, t, 'rgba(255,255,255,0.9)', 6, 1); ctx.fillStyle = '#B9A88A'; ctx.beginPath(); ctx.ellipse(cx, gy + 4, 70, 14, 0, 0, 7); ctx.fill(); }
        ctx.restore(); text(ctx, n, cx, y0 + 340, fS(30, 700), D.fg, 'center'); text(ctx, e, cx, y0 + 378, fF(24), ACC, 'center'); }); });
    show(ctx, t, u(22), 1e9, () => { const x0 = 560, y0 = 760; panel(ctx, x0, y0, 800, 180, { acc: ACC }); text(ctx, 'DIENG · JAWA TENGAH', x0 + 30, y0 + 46, fM(20, 700), ACC); text(ctx, 'Kawah Sikidang bergolak', x0 + 30, y0 + 108, fS(40, 700), D.fg); text(ctx, 'tanda ada panas besar di bawahnya', x0 + 30, y0 + 152, fS(24, 500), D.muted); N.puffs(ctx, x0 + 700, y0 + 140, 34, t, 'rgba(160,160,160,0.7)', 8, 1); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- how a PLTP works: production / separator / turbine / reinjection
function sCara(ctx, t) {
  scene(ctx, t, 'cara', () => { const a = SC.cara[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.04], [u(25) - 0.3, 960, 560, 1.0]]);
    headline(ctx, 'Dari uap ke listrik', 140, 150, 56, D.fg, t, a + 0.1);
    const GL = 560; ctx.fillStyle = '#E4DACA'; ctx.fillRect(0, GL, 1920, 520); ctx.fillStyle = CLAY; ctx.fillRect(0, 720, 1920, 60); ctx.fillStyle = '#C9A46A'; ctx.fillRect(0, 780, 1920, 170); text(ctx, 'reservoir', 1820, 880, fM(20, 700), D.fg, 'right');
    const g = ctx.createLinearGradient(0, 950, 0, 1080); g.addColorStop(0, 'rgba(217,72,31,0.2)'); g.addColorStop(1, MAG); ctx.fillStyle = g; ctx.fillRect(0, 950, 1920, 130);
    const prod = [[360, 900], [360, GL - 60], [560, GL - 60]]; drawOn(ctx, [[360, 900], [360, GL]], clamp((t - u(24)) / 1), DARK, 18); if (t > u(24) + 0.5) flow(ctx, prod, t, '#F4F6F8', { n: 9, r: 9, speed: 0.6 });
    show(ctx, t, tw('Sumur', u(24)), 1e9, () => tag(ctx, 'sumur produksi', 380, 640, DARK, { size: 20 }));
    const sep = pe(t, u(26), 0.5); if (sep > 0) { ctx.save(); ctx.globalAlpha *= sep; ctx.fillStyle = '#8FA3AA'; rrect(ctx, 560, GL - 160, 120, 160, 50); ctx.fill(); text(ctx, 'separator', 620, GL - 180, fM(18, 700), D.fg, 'center'); flow(ctx, [[620, GL - 10], [620, GL + 20]], t, WAT, { n: 3, r: 7 }); ctx.restore(); }
    drawOn(ctx, [[560, GL - 60], [800, GL - 60]], 1, '#9AA6AB', 18); if (t > u(24) + 1) flow(ctx, [[560, GL - 60], [800, GL - 60]], t, '#F4F6F8', { n: 5, r: 8, speed: 0.6 });
    ctx.fillStyle = STEEL; rrect(ctx, 790, GL - 170, 380, 170, 12); ctx.fill(); N.rotor(ctx, 880, GL - 85, 60, t, '#fff', t > tw('turbin,', u(24)) ? 4 : 0.4, 8); N.genBox(ctx, 1060, GL - 85, 140, 90, 1, t, HOT); text(ctx, 'turbin · generator', 980, GL - 190, fM(18, 700), D.fg, 'center');
    N.coolTower(ctx, 1300, GL, 200, t); N.pylon(ctx, 1560, GL, 220, STEEL);
    // reinjection
    show(ctx, t, tw('injeksi', u(24)) - 0.4, 1e9, () => { const P = [[1300, GL + 4], [1300, GL + 40], [1700, GL + 40], [1700, 880]]; drawOn(ctx, P, clamp((t - tw('injeksi', u(24)) + 0.4) / 1), BLU, 14); flow(ctx, P, t, '#BFE3F5', { n: 8, r: 6, speed: 0.4 }); tag(ctx, 'sumur injeksi · air kembali ke bumi', 1240, 700, BLU, { size: 20 }); });
    // two field types
    show(ctx, t, u(25), 1e9, () => { const x0 = 140, y0 = 230; const on = t < u(26); panel(ctx, x0, y0, 560, 150, { acc: on ? ACC : D.line }); text(ctx, 'DOMINASI UAP · vapor-dominated', x0 + 26, y0 + 42, fM(18, 700), ACC); text(ctx, 'uap langsung ke turbin', x0 + 26, y0 + 88, fS(28, 700), D.fg); text(ctx, 'Kamojang · Darajat', x0 + 26, y0 + 126, fS(22, 500), D.muted); });
    show(ctx, t, u(26), 1e9, () => { const x0 = 740, y0 = 230; panel(ctx, x0, y0, 580, 150, { acc: BLU }); text(ctx, 'DOMINASI AIR · water-dominated', x0 + 26, y0 + 42, fM(18, 700), BLU); text(ctx, 'air panas dipisahkan dulu', x0 + 26, y0 + 88, fS(28, 700), D.fg); text(ctx, 'sebagian besar lapangan', x0 + 26, y0 + 126, fS(22, 500), D.muted); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- potential, ranking, fields map
const FIELDS = [[107.79, -7.14, 'Kamojang', 'Kamojang,', 1, -14], [107.73, -7.22, 'Darajat', 'Darajat,', 1, 34], [107.63, -7.20, 'Wayang Windu', 'Wayang', -1, 30], [106.70, -6.74, 'Salak', 'Salak', -1, -12], [109.90, -7.20, 'Dieng', 'Dieng', 1, -12], [104.58, -5.30, 'Ulubelu', 'Ulubelu', -1, 0], [99.05, 1.95, 'Sarulla', 'Sarulla', 1, 0], [124.83, 1.27, 'Lahendong', 'Lahendong', -1, 0]];
function sPotensi(ctx, t) {
  scene(ctx, t, 'potensi', () => { const a = SC.potensi[0]; const km = E.inOutCubic(clamp((t - u(31) + 0.3) / 1.2));
    headline(ctx, 'Potensi panas bumi Indonesia', 140, 150, 56, D.fg, t, a + 0.1);
    if (km < 1) { ctx.save(); ctx.globalAlpha *= 1 - km;
      show(ctx, t, u(28), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 800, 420, { acc: ACC }); text(ctx, 'GIGAWATT', x0 + 30, y0 + 46, fM(20, 700), ACC); const bx = x0 + 140, base = y0 + 380, sc = 12;
        const k1 = E.outCubic(clamp((t - u(28) - 0.2) / 1.4)), k2 = E.outCubic(clamp((t - u(29) - 0.2) / 1.2)); ctx.fillStyle = ACC; rrect(ctx, bx, base - 23 * sc * k1, 200, 23 * sc * k1, 10); ctx.fill(); text(ctx, '± 23', bx + 100, base - 23 * sc * k1 - 16, fS(40, 700), ACC, 'center'); text(ctx, 'potensi', bx + 100, base + 30, fM(18, 700), D.fg, 'center');
        if (k2 > 0) { ctx.fillStyle = HOT; rrect(ctx, bx + 330, base - 2.5 * sc * k2, 200, 2.5 * sc * k2, 6); ctx.fill(); text(ctx, '± 2,5', bx + 430, base - 2.5 * sc * k2 - 16, fS(40, 700), '#B07A10', 'center'); text(ctx, 'terpasang', bx + 430, base + 30, fM(18, 700), D.fg, 'center'); show(ctx, t, tw('sepersepuluh', u(29)), 1e9, () => tag(ctx, '≈ 1/10', bx + 430, base - 120, ACC, { size: 30, align: 'center' })); } });
      show(ctx, t, u(30), 1e9, () => { const x0 = 1000, y0 = 260; panel(ctx, x0, y0, 780, 420, { acc: ACC }); text(ctx, 'KAPASITAS TERPASANG · GW (± 2023)', x0 + 30, y0 + 46, fM(18, 700), ACC);
        [['Amerika Serikat', 3.9, STEEL], ['Indonesia', 2.5, ACC], ['Filipina', 1.9, STEEL], ['Turki', 1.7, STEEL], ['Selandia Baru', 1.0, STEEL]].forEach(([n, v, c], i) => { const kk = E.outCubic(clamp((t - u(30) - 0.2 - i * 0.15) / 1)); const y = y0 + 90 + i * 62; text(ctx, `${i + 1}`, x0 + 30, y + 28, fM(22, 700), i === 1 ? ACC : D.muted); text(ctx, n, x0 + 70, y + 28, fS(26, i === 1 ? 700 : 500), D.fg); ctx.fillStyle = c; rrect(ctx, x0 + 330, y + 6, 340 * v / 3.9 * kk, 30, 8); ctx.fill(); if (kk > 0.9) text(ctx, String(v).replace('.', ','), x0 + 340 + 340 * v / 3.9, y + 30, fM(18, 700), D.fg); }); });
      ctx.restore(); }
    if (km > 0) { ctx.save(); ctx.globalAlpha *= km; const ext = [96, 127, -9.5, 4]; const x0 = 140, y0 = 220, w = 1640, h = w * 13.5 / 31; const pr = G.mapProj({ x: x0, y: y0, w, h }, ext); const Pw = pr(107.6, -7.0);
      ctx.save(); cam2(ctx, t, [[u(31), 960, 600, 1.0], [tw('Kamojang,', u(31)) - 0.3, Pw[0] + 40, Pw[1], 1.8, 1.2], [tw('Dieng', u(31)) - 0.4, Pw[0] + 140, Pw[1], 1.5, 1.0], [tw('Ulubelu', u(31)) - 0.4, 960, 600, 1.0, 1.4]]);
      G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 4 });
      ARC.forEach(([lo, la]) => { const [x, y] = pr(lo, la); ctx.save(); ctx.globalAlpha *= 0.35; tri(ctx, x, y, 10, ACC); ctx.restore(); });
      FIELDS.forEach(([lo, la, s, w_, sd, dy]) => { const [x, y] = pr(lo, la); pin(ctx, t, tw(w_, u(31)) - 0.1, x, y, ACC, s, sd, dy); }); ctx.restore(); ctx.restore(); }
  });
}
// ---------------------------------------------------------------- obstacles
function sKendala(ctx, t) {
  scene(ctx, t, 'kendala', () => { const a = SC.kendala[0]; const ku = pe(t, u(38) - 0.2, 0.5) * (1 - pe(t, u(41) - 0.3, 0.4));
    headline(ctx, 'Kenapa baru sepersepuluh?', 140, 150, 60, D.fg, t, a + 0.1);
    const C = [['risiko eksplorasi', 'mahal & belum tentu ada uap', u(34)], ['lokasi terpencil', 'pegunungan, jauh dari jaringan', u(36)], ['kawasan hutan', 'termasuk hutan konservasi', u(37)], ['penolakan warga', 'khawatir air & bau gas', u(41)]];
    C.forEach(([s, e, t0], i) => { const x0 = 140 + i * 420, y0 = 260, w = 390, h = 400, cx = x0 + w / 2; pop(ctx, t, t0, cx, y0 + h / 2, () => { panel(ctx, x0, y0, w, h, { acc: ACC }); text(ctx, String(i + 1).padStart(2, '0'), x0 + 26, y0 + 50, fM(26, 700), ACC);
      const iy = y0 + 170;
      if (i === 0) { N.pylon(ctx, cx - 50, iy + 80, 150, STEEL); drawOn(ctx, [[cx - 50, iy + 80], [cx - 50, iy + 80 + 40 * (0.5 + 0.5 * Math.sin(t * 2))]], 1, DARK, 6); R.coin(ctx, cx + 70, iy - 10, 50); R.coin(ctx, cx + 100, iy + 30, 44); text(ctx, '?', cx + 30, iy + 100, fS(64, 700), ACC, 'center'); }
      if (i === 1) { ctx.fillStyle = '#8E7C66'; ctx.beginPath(); ctx.moveTo(cx - 150, iy + 80); ctx.lineTo(cx - 60, iy - 40); ctx.lineTo(cx + 30, iy + 80); ctx.fill(); N.coolTower(ctx, cx - 60, iy + 80, 50, t); ctx.setLineDash([8, 8]); ctx.strokeStyle = STEEL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 20, iy + 60); ctx.lineTo(cx + 100, iy + 60); ctx.stroke(); ctx.setLineDash([]); N.pylon(ctx, cx + 130, iy + 80, 110, STEEL); }
      if (i === 2) { for (let k = 0; k < 6; k++) R.tree(ctx, cx - 140 + k * 56, iy + 80 - (k % 2) * 16, 80, '#2E7A4A', 1); }
      if (i === 3) { for (let k = 0; k < 3; k++) I.person(ctx, cx - 70 + k * 70, iy + 40, 100, D.fg); ctx.fillStyle = ACC; rrect(ctx, cx - 90, iy - 90, 180, 50, 10); ctx.fill(); text(ctx, 'TOLAK', cx, iy - 54, fM(24, 700), '#fff', 'center'); }
      text(ctx, s, x0 + 26, y0 + 320, fS(30, 700), D.fg); text(ctx, e, x0 + 26, y0 + 362, fS(22, 500), D.muted); }); });
    // UU 21/2014 panel
    if (ku > 0) { ctx.save(); ctx.globalAlpha *= ku; const x0 = 140, y0 = 700; panel(ctx, x0, y0, 1640, 280, { acc: GRN }); I.doc(ctx, x0 + 110, y0 + 140, 140, GRN); text(ctx, 'UU No. 21 Tahun 2014 tentang Panas Bumi', x0 + 220, y0 + 64, fS(34, 700), D.fg);
      text(ctx, 'DULU', x0 + 220, y0 + 130, fM(20, 700), D.muted); text(ctx, 'digolongkan pertambangan', x0 + 220, y0 + 172, fS(30, 600), D.fg); N.xmark(ctx, x0 + 700, y0 + 160, 50, pe(t, tw('tidak', u(38)), 0.5)); text(ctx, 'dilarang di hutan konservasi', x0 + 220, y0 + 216, fS(24, 500), D.muted);
      show(ctx, t, u(40), 1e9, () => { text(ctx, 'KINI', x0 + 860, y0 + 130, fM(20, 700), GRN); text(ctx, 'bukan pertambangan', x0 + 860, y0 + 172, fS(30, 700), GRN); text(ctx, 'boleh di hutan konservasi · izin jasa lingkungan', x0 + 860, y0 + 216, fS(24, 500), D.fg); N.bolt(ctx, x0 + 1580, y0 + 160, 60, GRN); }); ctx.restore(); }
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[107.80, -7.14, 20, -130, 36], [107.79, -7.13, 15, -160, 30], [107.82, -7.15, 24, -100, 44]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-06', title: 'Panas Bumi dan Cincin Api', sub: 'sistem panas bumi · manifestasi · potensi & kendala', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 3 · Energi', next: 'B03-07 · Energi Baru Terbarukan',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['def', 6], ['sistem', 11], ['manif', 20], ['cara', 23], ['potensi', 27], ['kendala', 32], ['soal', 42], ['jebakan', 49], ['ringkas', 60], ['outro', 66]],
  TERMS: [['Panas bumi', 'geothermal energy', '', 7], ['Cincin api Pasifik', 'Pacific Ring of Fire', '', 8], ['Penunjaman', 'subduction', '', 9], ['Sistem panas bumi', 'geothermal system', '', 11], ['Sumber panas', 'heat source', '', 13], ['Batuan reservoir', 'reservoir rock', '', 14], ['Batuan penudung', 'cap rock', '', 15], ['Daerah resapan', 'recharge area', '', 17], ['Manifestasi', 'surface manifestation', '', 20], ['Sumur injeksi', 'reinjection well', '', () => tw('injeksi', u(24))], ['Dominasi uap', 'vapor-dominated', '', 25], ['Dominasi air', 'water-dominated', '', 26]],
  soal: {
    q: 'Mengapa Pulau Kalimantan hampir tidak memiliki potensi panas bumi untuk pembangkit listrik dibandingkan Pulau Jawa?',
    opts: ['curah hujan Kalimantan terlalu tinggi', 'tidak berada di jalur penunjaman lempeng aktif', 'batuan Kalimantan tidak berpori', 'hutan Kalimantan menutupi sumber panas', 'Kalimantan terlalu dekat khatulistiwa'], ans: 1, optFs: 26,
    ansT: () => u(46),
    steps: () => [[u(46), 'Kalimantan jauh dari zona subduksi → hampir tak ada gunung api aktif', 0, 30], [u(47), 'Jawa tepat di atas zona subduksi → deretan gunung api', 0, 30], [u(48), 'kunci: komponen sumber panas', 1, 32]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(50), 'Panas bumi tidak terbarukan', 'Terbarukan: panas terus dipasok, air diisi ulang · asal dikelola', u(52)], [u(55), 'Setiap gunung api = lapangan siap pakai', 'Perlu reservoir permeabel + batuan penudung', u(57)]] },
  ringkas: { items: () => [[u(61), 'Cincin api: penunjaman lempeng → gunung api'], [u(62), 'Sumber panas · reservoir · penudung · resapan'], [u(64), 'Potensi ± 23 GW, terpakai ± 1/10'], [u(65), 'UU 21/2014: panas bumi bukan pertambangan']] },
  scenes: { hero: sHero, hook: sHook, def: sDef, sistem: sSistem, manif: sManif, cara: sCara, potensi: sPotensi, kendala: sKendala },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('kamojang'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.8, sunEl: 44, sunAz: 120, fogNear: 30, fogFar: 120, exposure: 1.1 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
