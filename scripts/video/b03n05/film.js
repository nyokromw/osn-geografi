// B03-05 · Cara Kerja Pembangkit Listrik · OSNGEO.id — Bab 3 (kit4): Cirata reservoir 3-D + animated generator / PLTU / PLTA / PLTP / PLTS schematics.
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
const DUR = 383.8;
const ACC = '#C9821A', BLU = '#1F7FA8', WAT = '#5FA8CF', RED = '#C8452B', GRN = '#2E8A5C', STEEL = '#5E6B70', DARK = '#1C2A30', MAG = '#D9481F';
let S = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
function pin(ctx, t, t0, x, y, col, s, side = 1, dy = 0) { const k = pe(t, t0, 0.5); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11 * E.outBack(clamp((t - t0) / 0.5)), 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.arc(x, y, 14 + ((t - t0) * 18) % 26, 0, 7); ctx.stroke(); ctx.globalAlpha /= 0.6; if (s) tag(ctx, s, side > 0 ? x + 20 : x - 20, y - 16 + dy, col, { size: 19, align: side > 0 ? 'left' : 'right' }); ctx.restore(); }
const chip = (ctx, x, y, w, s, col, sub) => { panel(ctx, x, y, w, sub ? 110 : 80, { acc: col }); text(ctx, s, x + 26, y + 50, fS(28, 700), D.fg); if (sub) text(ctx, sub, x + 26, y + 88, fF(24), col); };
// ---------------------------------------------------------------- 3-D hook: Cirata reservoir (PLTA + floating PV)
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 107.335, -6.70, 0, lerp(30, 15, k), lerp(-150, -95, k), lerp(52, 32, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'WADUK CIRATA · JAWA BARAT', 'PLTA + PLTS terapung');
    { const [x, y, ok] = scr(107.331, -6.700, 0.05); if (ok) { const kk = pe(t, u(0) + 1.4, 0.5); if (kk > 0) { ctx.save(); ctx.globalAlpha *= kk; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 26 + 6 * Math.sin(t * 3), 0, 7); ctx.stroke(); tag(ctx, 'panel surya terapung', x + 36, y - 26, ACC, { size: 20 }); ctx.restore(); } } }
    { const [x, y, ok] = scr(107.331, -6.700, 0.05); if (ok) show(ctx, t, u(0) + 2, 1e9, () => tag(ctx, 'Waduk Cirata', x - 30, y + 80, BLU, { size: 20, align: 'right' })); }
    // where does electricity come from
    show(ctx, t, u(1), u(3) + 0.5, () => { const x0 = W - 640, y0 = 290; panel(ctx, x0, y0, 580, 420, { acc: ACC }); text(ctx, 'LISTRIK DATANG DARI …', x0 + 30, y0 + 46, fM(20, 700), ACC);
      I.bulb(ctx, x0 + 290, y0 + 130, 90, '#5E6B70', pe(t, tw('menyala.', u(1)), 0.3));
      [['PLTU', (x, y) => N.plant(ctx, x, y + 50, 110, t), tw('PLTU', u(2))], ['bendungan', (x, y) => I.dam(ctx, x, y + 10, 100, STEEL), tw('bendungan', u(2))], ['uap panas bumi', (x, y) => { N.volcano(ctx, x, y + 50, 140, 80, '#7A6A58'); N.puffs(ctx, x + 20, y + 10, 18, t); }, tw('uap', u(2))]].forEach(([s, f, t0], i) => { const x = x0 + 100 + i * 190, y = y0 + 280; pop(ctx, t, t0 - 0.1, x, y, () => f(x, y)); show(ctx, t, t0, 1e9, () => text(ctx, s, x, y0 + 395, fM(17, 700), D.fg, 'center')); }); });
    show(ctx, t, u(3), 1e9, () => { const x0 = W - 640, y0 = 290; panel(ctx, x0, y0, 580, 300, { acc: ACC }); text(ctx, 'PRINSIP YANG SAMA', x0 + 30, y0 + 46, fM(20, 700), ACC);
      N.rotor(ctx, x0 + 130, y0 + 170, 70, t, STEEL); text(ctx, 'turbin', x0 + 130, y0 + 278, fM(18, 700), D.fg, 'center'); flow(ctx, [[x0 + 215, y0 + 170], [x0 + 300, y0 + 170]], t, ACC, { n: 3, r: 5 }); N.genBox(ctx, x0 + 400, y0 + 170, 150, 100, 1, t, ACC); text(ctx, 'generator', x0 + 400, y0 + 278, fM(18, 700), D.fg, 'center'); N.bolt(ctx, x0 + 520, y0 + 170, 60, ACC); });
    show(ctx, t, u(4) - 0.2, 1e9, () => { panel(ctx, 64, H - 230, 840, 120, { acc: ACC }); text(ctx, 'Bagaimana listrik dibangkitkan?', 100, H - 152, fS(46, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Waduk Cirata · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- generator: electromagnetic induction
function sGen(ctx, t) {
  scene(ctx, t, 'gen', () => { const a = SC.gen[0]; ctx.save(); cam2(ctx, t, [[a, 900, 560, 1.12], [u(8) - 0.3, 960, 540, 1.0], [u(10) - 0.3, 960, 560, 1.0]]);
    headline(ctx, 'Turbin + generator', 140, 160, 64, D.fg, t, a + 0.1); show(ctx, t, u(7), 1e9, () => text(ctx, 'induksi elektromagnetik · electromagnetic induction', 140, 220, fF(36), ACC));
    // magnet + rotating coil
    const mx = 520, my = 470, sp = clamp((t - u(7)) / 1.5) * 4; const ang = (t - u(7)) * sp;
    ctx.fillStyle = RED; rrect(ctx, mx - 330, my - 120, 150, 240, 16); ctx.fill(); ctx.fillStyle = BLU; rrect(ctx, mx + 180, my - 120, 150, 240, 16); ctx.fill(); text(ctx, 'U', mx - 255, my + 22, fS(64, 700), '#fff', 'center'); text(ctx, 'S', mx + 255, my + 22, fS(64, 700), '#fff', 'center');
    ctx.strokeStyle = 'rgba(28,42,48,0.18)'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(mx - 180, my + i * 40); ctx.lineTo(mx + 180, my + i * 40); ctx.stroke(); }
    const cw = 130 * Math.abs(Math.cos(ang)) + 6; ctx.strokeStyle = '#C9821A'; ctx.lineWidth = 10; ctx.strokeRect(mx - cw, my - 100, cw * 2, 200); ctx.strokeStyle = DARK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(mx, my + 100); ctx.lineTo(mx, my + 200); ctx.stroke();
    show(ctx, t, tw('kumparan', u(8)), 1e9, () => { tag(ctx, 'kumparan berputar', mx, my - 150, '#C9821A', { size: 22, align: 'center' }); tag(ctx, 'medan magnet', mx, my + 250, STEEL, { size: 20, align: 'center' }); });
    // oscilloscope
    show(ctx, t, tw('arus', u(8)) - 0.3, 1e9, () => { const x0 = 1040, y0 = 300, w = 760, h = 340; panel(ctx, x0, y0, w, h, { acc: ACC }); text(ctx, 'ARUS LISTRIK', x0 + 30, y0 + 44, fM(20, 700), ACC); ctx.strokeStyle = D.line || '#D8D2C6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 30, y0 + 200); ctx.lineTo(x0 + w - 30, y0 + 200); ctx.stroke();
      const pk = clamp((t - tw('arus', u(8))) / 2); ctx.strokeStyle = ACC; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 200 * pk; i++) { const f = i / 200; const xx = x0 + 30 + f * (w - 60), yy = y0 + 200 - Math.sin(f * Math.PI * 6 - (t - u(7)) * sp * 0.5) * 100; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); });
    // chain: input → turbine → generator → grid
    show(ctx, t, u(9), 1e9, () => { const y = 860; N.rotor(ctx, 800, y, 92, t, STEEL, 3); text(ctx, 'TURBIN', 800, y + 140, fM(20, 700), D.fg, 'center'); flow(ctx, [[900, y], [1060, y]], t, ACC, { n: 4, r: 6 }); N.genBox(ctx, 1180, y, 220, 130, 1, t, ACC); text(ctx, 'GENERATOR', 1180, y + 140, fM(20, 700), D.fg, 'center');
      flow(ctx, [[1300, y], [1460, y]], t, ACC, { n: 4, r: 6 }); N.pylon(ctx, 1540, y + 90, 200, STEEL); N.home(ctx, 1720, y + 80, 110, 0.5 + 0.5 * Math.sin(t * 3) ** 2); text(ctx, 'LISTRIK', 1630, y + 140, fM(20, 700), D.fg, 'center'); });
    show(ctx, t, u(10), 1e9, () => { const L = [['uap', 'steam', '#9AA6AB', tw('uap,', u(11))], ['air', 'water', WAT, tw('air,', u(11))], ['angin', 'wind', GRN, tw('angin,', u(11))], ['gas panas', 'hot gas', RED, tw('gas', u(11))]];
      L.forEach(([s, e, c, t0], i) => { const x = 180, y = 700 + i * 92; pop(ctx, t, t0 - 0.15, x + 140, y, () => { ctx.fillStyle = c; rrect(ctx, x, y - 34, 280, 68, 34); ctx.fill(); text(ctx, s, x + 30, y + 10, fS(28, 700), '#fff'); text(ctx, e, x + 250, y + 9, fF(22), '#fff', 'right'); }); if (t > t0) flow(ctx, [[x + 290, y], [700, 860]], t + i * 0.2, c, { n: 3, r: 5, speed: 0.6 }); });
      show(ctx, t, u(10) + 0.2, 1e9, () => tag(ctx, 'apa yang memutar turbin?', 180, 640, ACC, { size: 22 })); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- PLTU schematic + coastal siting
function sPltu(ctx, t) {
  scene(ctx, t, 'pltu', () => { const a = SC.pltu[0]; const km = E.inOutCubic(clamp((t - u(16) + 0.3) / 1.2));
    ctx.save(); ctx.translate(lerp(0, 40, km), lerp(0, 230, km)); ctx.scale(lerp(1, 0.6, km), lerp(1, 0.6, km));
    if (km < 1) { ctx.save(); ctx.globalAlpha *= 1 - km; headline(ctx, 'PLTU · pembangkit listrik tenaga uap', 140, 160, 56, D.fg, t, a + 0.1); text(ctx, 'steam power plant', 140, 216, fF(34), ACC); ctx.restore(); }
    const SEA = 960; N.seaBand(ctx, 0, 1920, SEA, 140, t, 'rgba(95,168,207,0.75)', 6); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'LAUT', 1820, SEA + 70, fM(22, 700), '#fff', 'right'));
    ctx.fillStyle = '#E4DACA'; ctx.fillRect(0, 880, 1920, SEA - 880 + 4);
    // coal pile + conveyor
    const kc = pe(t, u(13) - 0.4, 0.5); if (kc > 0) { ctx.save(); ctx.globalAlpha *= kc; ctx.fillStyle = '#2A2724'; ctx.beginPath(); ctx.moveTo(90, 880); ctx.quadraticCurveTo(190, 740, 290, 880); ctx.fill(); text(ctx, 'batu bara', 190, 920, fM(20, 700), D.fg, 'center'); flow(ctx, [[240, 800], [380, 760]], t, '#2A2724', { n: 4, r: 8, speed: 0.5 }); ctx.restore(); }
    // boiler + chimney
    ctx.fillStyle = '#7A8A90'; ctx.fillRect(560, 330, 56, 260); ctx.fillStyle = RED; ctx.fillRect(560, 350, 56, 18);
    ctx.fillStyle = STEEL; rrect(ctx, 360, 560, 240, 320, 14); ctx.fill(); text(ctx, 'BOILER', 480, 600, fM(20, 700), '#fff', 'center');
    if (kc > 0) for (let i = 0; i < 6; i++) { const fx = 400 + i * 32, fh = 50 + 30 * Math.sin(t * 9 + i * 1.7); ctx.fillStyle = i % 2 ? '#E8742A' : '#F2B13A'; ctx.beginPath(); ctx.moveTo(fx - 16, 850); ctx.quadraticCurveTo(fx, 850 - fh * 2, fx + 16, 850); ctx.fill(); }
    // water drum inside boiler
    ctx.fillStyle = WAT; rrect(ctx, 390, 640, 180, 80, 16); ctx.fill(); if (t > u(13)) for (let i = 0; i < 8; i++) { const ph = (t * 0.8 + i / 8) % 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(410 + hash01(i, 3) * 140, 715 - ph * 70, 5, 0, 7); ctx.stroke(); }
    const smk = 0.35 + 0.65 * pe(t, u(19), 0.6); N.puffs(ctx, 588, 330, 34, t, `rgba(110,110,108,${0.6 * smk + 0.2})`, 8, 1.5);
    // steam pipe to turbine
    const sp = [[480, 560], [480, 470], [780, 470], [780, 600]]; drawOn(ctx, sp, clamp((t - u(14) + 0.6) / 0.8), '#9AA6AB', 26);
    if (t > u(14)) flow(ctx, sp, t, '#F4F6F8', { n: 10, r: 9, speed: 0.6 }); show(ctx, t, u(14), 1e9, () => tag(ctx, 'uap bertekanan tinggi', 520, 440, '#5E6B70', { size: 20 }));
    const spin = t > u(14) ? 4 : 0.3; N.rotor(ctx, 880, 600, 100, t * (spin / 3), STEEL, 3); text(ctx, 'TURBIN', 880, 740, fM(20, 700), D.fg, 'center');
    ctx.strokeStyle = DARK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(980, 600); ctx.lineTo(1070, 600); ctx.stroke(); N.genBox(ctx, 1180, 600, 220, 140, t > u(14) ? 1 : 0, t, ACC); text(ctx, 'GENERATOR', 1180, 700, fM(20, 700), D.fg, 'center');
    N.pylon(ctx, 1500, 880, 300, STEEL); if (t > u(14) + 0.5) flow(ctx, [[1290, 600], [1440, 620], [1620, 640]], t, ACC, { n: 5, r: 6 }); N.home(ctx, 1720, 880, 120, t > u(14) + 1 ? 1 : 0);
    // condenser + cooling water from the sea
    show(ctx, t, u(15) - 0.2, 1e9, () => { ctx.fillStyle = '#8FA3AA'; rrect(ctx, 780, 780, 200, 90, 12); ctx.fill(); text(ctx, 'KONDENSOR', 880, 835, fM(18, 700), '#fff', 'center'); drawOn(ctx, [[880, 700], [880, 780]], 1, '#9AA6AB', 16);
      const lp = [[1000, SEA + 30], [1000, 830], [980, 830]], rp = [[780, 810], [700, SEA + 30]]; drawOn(ctx, lp, 1, BLU, 10); drawOn(ctx, rp, 1, BLU, 10); flow(ctx, lp, t, '#BFE3F5', { n: 5, r: 6, speed: 0.6 }); flow(ctx, rp, t, '#BFE3F5', { n: 5, r: 6, speed: 0.6 });
      const bk = [[780, 850], [600, 850]]; drawOn(ctx, bk, 1, WAT, 8); flow(ctx, bk, t, '#fff', { n: 4, r: 4 });
      tag(ctx, 'air pendingin dari laut', 1030, SEA - 20, BLU, { size: 20 }); });
    // ship at the jetty
    show(ctx, t, tw('pelabuhan', u(18)) - 0.3, 1e9, () => { const sx = lerp(-200, 220, E.outCubic(clamp((t - tw('pelabuhan', u(18)) + 0.3) / 2.5))); N.ship(ctx, sx, SEA + 30, 220); tag(ctx, 'tongkang batu bara', sx - 60, SEA + 110, DARK, { size: 18 }); });
    // emissions
    show(ctx, t, u(19), 1e9, () => [['CO₂', tw('karbon', u(19))], ['SO₂', tw('sulfur', u(19))], ['debu halus', tw('debu', u(19))]].forEach(([s, t0], i) => pop(ctx, t, t0, 700, 250 + i * 70, () => tag(ctx, s, 660 + i * 10, 250 + i * 70, '#6E6A63', { size: 24 }))));
    ctx.restore();
    // right column after zoom-out
    if (km > 0) { ctx.save(); ctx.globalAlpha *= km; headline(ctx, 'PLTU dibangun di pesisir', 120, 150, 54, D.fg, t, u(16)); const ext = [104.5, 115.5, -9.2, -5.2]; const x0 = 1240, y0 = 230, w = 620, h = w * 4 / 11; panel(ctx, x0 - 20, y0 - 20, w + 40, h + 80, {}); const pr = G.mapProj({ x: x0, y: y0 + 30, w, h }, ext); G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 3 }); text(ctx, 'PLTU BESAR DI JAWA', x0, y0 + 14, fM(18, 700), D.fg);
      [[106.03, -5.89, 'Suralaya', 'Suralaya', 1, -10], [109.88, -6.88, 'Batang', 'Batang', 1, -10], [113.58, -7.71, 'Paiton', 'Paiton', -1, 22]].forEach(([lo, la, s, w_, sd, dy]) => { const [x, y] = pr(lo, la); pin(ctx, t, tw(w_, u(16)) - 0.1, x, y, DARK, s, sd, dy); });
      show(ctx, t, u(17), 1e9, () => { chip(ctx, 1240, 560, 300, 'air pendingin', BLU, 'cooling water'); }); show(ctx, t, tw('pelabuhan', u(18)), 1e9, () => chip(ctx, 1560, 560, 300, 'pelabuhan', DARK, 'kapal batu bara'));
      show(ctx, t, u(20), 1e9, () => { panel(ctx, 1240, 720, 620, 230, { acc: '#2A2724' }); const kk = E.outCubic(clamp((t - u(20)) / 1.5)); N.donut(ctx, 1360, 835, 85, [[66, '#2A2724'], [34, '#D8D2C6']], kk, 0.5); text(ctx, '≈ 2/3', 1360, 848, fS(30, 700), D.fg, 'center'); text(ctx, 'listrik Indonesia', 1480, 810, fS(30, 700), D.fg); text(ctx, 'dari batu bara', 1480, 852, fS(30, 700), '#2A2724'); show(ctx, t, u(21), 1e9, () => text(ctx, 'polusi udara · perubahan iklim', 1480, 900, fM(18, 700), RED)); });
      ctx.restore(); }
  });
}
// ---------------------------------------------------------------- PLTA cross-section + formula
const PS = [[700, 600], [760, 640], [1000, 880]];
function sPlta(ctx, t) {
  scene(ctx, t, 'plta', () => { const a = SC.plta[0]; ctx.save(); cam2(ctx, t, [[a, 900, 600, 1.08], [u(24) - 0.3, 960, 560, 1.0], [u(26) - 0.3, 960, 540, 1.0]]);
    headline(ctx, 'PLTA · pembangkit listrik tenaga air', 140, 160, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'hydroelectric power plant', 140, 216, fF(34), BLU));
    // terrain
    ctx.fillStyle = '#CDBB98'; ctx.beginPath(); ctx.moveTo(0, 400); ctx.lineTo(120, 380); ctx.lineTo(130, 660); ctx.quadraticCurveTo(420, 700, 700, 660); ctx.lineTo(760, 660); ctx.lineTo(1000, 900); ctx.lineTo(1920, 940); ctx.lineTo(1920, 1080); ctx.lineTo(0, 1080); ctx.fill();
    // reservoir water
    ctx.fillStyle = 'rgba(95,168,207,0.85)'; ctx.beginPath(); ctx.moveTo(126, 430); ctx.lineTo(700, 430); ctx.lineTo(700, 660); ctx.quadraticCurveTo(420, 700, 130, 660); ctx.fill(); N.seaBand(ctx, 126, 700, 430, 20, t, 'rgba(95,168,207,0.9)', 4);
    text(ctx, 'WADUK', 400, 540, fM(24, 700), '#fff', 'center');
    // dam
    ctx.fillStyle = '#A9B1B4'; ctx.beginPath(); ctx.moveTo(690, 390); ctx.lineTo(740, 390); ctx.lineTo(800, 700); ctx.lineTo(690, 700); ctx.fill(); text(ctx, 'bendungan', 760, 370, fM(18, 700), D.fg, 'center');
    // penstock
    drawOn(ctx, PS, 1, '#7A8A90', 30); if (t > u(23)) flow(ctx, PS, t, '#BFE3F5', { n: 9, r: 9, speed: 0.7 });
    show(ctx, t, u(23), 1e9, () => tag(ctx, 'air jatuh dari ketinggian', 840, 700, BLU, { size: 20 }));
    // powerhouse
    ctx.fillStyle = STEEL; rrect(ctx, 990, 830, 180, 120, 12); ctx.fill(); N.rotor(ctx, 1060, 890, 46, t, '#fff', t > u(23) ? 4 : 0.5, 8); N.genBox(ctx, 1260, 890, 120, 80, 1, t, ACC); N.pylon(ctx, 1420, 940, 220, STEEL);
    // tailrace river
    ctx.fillStyle = 'rgba(95,168,207,0.85)'; ctx.fillRect(1170, 930, 750, 20); if (t > u(23)) flow(ctx, [[1170, 940], [1920, 950]], t, '#E2F2FA', { n: 8, r: 5, speed: 0.4 });
    // head arrow
    show(ctx, t, tw('tinggi', u(25)) - 0.2, 1e9, () => { const x = 1180; const k = clamp((t - tw('tinggi', u(25)) + 0.2) / 0.8); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(700, 430); ctx.lineTo(x, 430); ctx.stroke(); ctx.setLineDash([]); drawOn(ctx, [[x, 430], [x, 880]], k, RED, 6);
      ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x - 14, 860); ctx.lineTo(x + 14, 860); ctx.lineTo(x, 885); ctx.fill(); tag(ctx, 'h · tinggi jatuh (head)', x - 20, 640, RED, { size: 22, align: 'right' }); });
    show(ctx, t, tw('debit', u(25)) - 0.2, 1e9, () => tag(ctx, 'Q · debit (discharge) m³/s', 300, 760, BLU, { size: 22 }));
    // formula panel
    show(ctx, t, u(26), 1e9, () => { const x0 = 1300, y0 = 290; panel(ctx, x0, y0, 560, 470, { acc: ACC }); text(ctx, 'DAYA PLTA', x0 + 30, y0 + 46, fM(20, 700), ACC); text(ctx, 'P = ρ · g · Q · h · η', x0 + 280, y0 + 130, fS(52, 700), D.fg, 'center');
      [['ρ', 'massa jenis air · 1.000 kg/m³', 'massa'], ['g', 'gravitasi · 9,8 m/s²', 'gravitasi'], ['Q', 'debit · m³/s', 'debit'], ['h', 'tinggi jatuh · m', 'tinggi'], ['η', 'efisiensi · 0–1', 'efisiensi.']].forEach(([s, d, w_], i) => show(ctx, t, tw(w_, u(26)) - 0.1, 1e9, () => { const y = y0 + 200 + i * 52; text(ctx, s, x0 + 50, y, fS(32, 700), ACC); text(ctx, d, x0 + 100, y, fS(24, 500), D.fg); })); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- PLTA siting: Citarum cascade + impacts
function sCitarum(ctx, t) {
  scene(ctx, t, 'citarum', () => { const a = SC.citarum[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.04], [u(31) - 0.3, 960, 560, 1.0], [u(32) - 0.3, 960, 560, 1.0]]);
    headline(ctx, 'Syarat lokasi PLTA', 140, 160, 60, D.fg, t, a + 0.1);
    const ki = 1 - pe(t, u(32) - 0.2, 0.5);
    if (ki > 0) { ctx.save(); ctx.globalAlpha *= ki;
      [['debit besar & stabil', 'sepanjang tahun', WAT, tw('debit', u(29))], ['beda tinggi besar', 'lembah sempit pegunungan', RED, tw('beda', u(29))], ['DAS berhutan', 'watershed terjaga', GRN, tw('hutannya', u(30))]].forEach(([s, e, c, t0], i) => pop(ctx, t, t0 - 0.1, 140 + i * 560 + 260, 300, () => chip(ctx, 140 + i * 560, 250, 520, s, c, e)));
      // cascade profile
      show(ctx, t, u(31), 1e9, () => { const x0 = 140, x1 = 1460, y0 = 470, y1 = 900; panel(ctx, x0 - 20, y0 - 60, x1 - x0 + 40, y1 - y0 + 110, {}); text(ctx, 'SUNGAI CITARUM · WADUK BERTINGKAT (cascade)', x0 + 10, y0 - 18, fM(18, 700), BLU);
        const prof = (x) => lerp(y0 + 40, y1 - 20, (x - x0) / (x1 - x0)) + Math.sin((x - x0) / 120) * 8; ctx.fillStyle = '#E4DACA'; ctx.beginPath(); ctx.moveTo(x0, y1 + 30); for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, prof(x)); ctx.lineTo(x1, y1 + 30); ctx.fill();
        const RES = [['Saguling', 0.26, 'Saguling,'], ['Cirata', 0.56, 'Cirata,'], ['Jatiluhur', 0.86, 'Jatiluhur,']];
        RES.forEach(([n, f, w_], i) => { const t0 = tw(w_, u(31)) - 0.15; const xd = x0 + f * (x1 - x0), yd = prof(xd); pop(ctx, t, t0, xd, yd - 40, () => { ctx.fillStyle = 'rgba(95,168,207,0.85)'; ctx.beginPath(); ctx.moveTo(xd - 220, yd - 70); ctx.lineTo(xd, yd - 70); ctx.lineTo(xd, prof(xd)); for (let x = xd; x >= xd - 220; x -= 10) ctx.lineTo(x, Math.min(prof(x), yd - 70 + (prof(x) - (yd - 70)))); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#A9B1B4'; ctx.fillRect(xd - 6, yd - 90, 18, 100); });
          show(ctx, t, t0, 1e9, () => { tag(ctx, n, xd - 110, yd - 110, BLU, { size: 20, align: 'center' }); text(ctx, `${i + 1}`, xd - 110, yd - 30, fS(30, 700), '#fff', 'center'); }); });
        show(ctx, t, tw('Saguling,', u(31)), 1e9, () => { text(ctx, 'hulu', x0 + 10, y1 + 30, fM(18, 700), D.muted); text(ctx, 'hilir', x1 - 10, y1 + 30, fM(18, 700), D.muted, 'right'); });
        if (t > tw('Jatiluhur,', u(31))) flow(ctx, [[x0 + 20, prof(x0 + 20) - 6], [x1 - 20, prof(x1 - 20) - 6]], t, '#5FA8CF', { n: 10, r: 5, speed: 0.15 }); });
      show(ctx, t, tw('Sigura-gura', u(31)) - 0.3, 1e9, () => { const x0 = 1520, y0 = 410; panel(ctx, x0, y0, 330, 550, { acc: BLU }); text(ctx, 'SUMATRA UTARA', x0 + 24, y0 + 40, fM(17, 700), BLU); ctx.fillStyle = 'rgba(95,168,207,0.85)'; ctx.beginPath(); ctx.ellipse(x0 + 165, y0 + 150, 120, 60, 0, 0, 7); ctx.fill(); text(ctx, 'Danau Toba', x0 + 165, y0 + 158, fS(24, 700), '#fff', 'center');
        drawOn(ctx, [[x0 + 165, y0 + 210], [x0 + 140, y0 + 300], [x0 + 190, y0 + 380], [x0 + 165, y0 + 440]], 1, WAT, 10); flow(ctx, [[x0 + 165, y0 + 210], [x0 + 140, y0 + 300], [x0 + 190, y0 + 380], [x0 + 165, y0 + 440]], t, '#fff', { n: 5, r: 4 }); text(ctx, 'S. Asahan', x0 + 210, y0 + 320, fM(16, 700), BLU);
        N.rotor(ctx, x0 + 165, y0 + 480, 34, t, STEEL, 4, 8); text(ctx, 'PLTA Sigura-gura', x0 + 165, y0 + 535, fS(22, 700), D.fg, 'center'); });
      ctx.restore(); }
    // impacts
    show(ctx, t, u(32), 1e9, () => { const x0 = 140, x1 = 1780, top = 330, bot = 900; const rise = E.inOutSine(clamp((t - tw('menenggelamkan', u(33)) + 0.5) / 3));
      const fl = (x) => { const q = (x - x0) / (x1 - x0); return top + 2 * q * (1 - q) * (bot + 120 - top); };
      ctx.fillStyle = '#E4DACA'; ctx.beginPath(); ctx.moveTo(x0, top); ctx.quadraticCurveTo((x0 + x1) / 2, bot + 120, x1, top); ctx.lineTo(x1, bot + 60); ctx.lineTo(x0, bot + 60); ctx.fill();
      [330, 500, 1420, 1600].forEach((x) => R.tree(ctx, x, fl(x), 70, '#3E8B4E', 1)); for (let i = 0; i < 5; i++) { const hx = 660 + i * 150; I.house(ctx, hx, fl(hx) - 35, 70, '#8C7B66', { roof: '#B5482F' }); }
      const wl = lerp(fl(960) + 10, 540, rise); ctx.save(); ctx.beginPath(); ctx.moveTo(x0, top); ctx.quadraticCurveTo((x0 + x1) / 2, bot + 120, x1, top); ctx.lineTo(x1, wl); ctx.lineTo(x0, wl); ctx.clip(); ctx.fillStyle = 'rgba(95,168,207,0.82)'; ctx.fillRect(x0, wl, x1 - x0, bot + 120 - wl); ctx.restore();
      if (rise > 0.3) tag(ctx, 'desa & lahan tenggelam', 960, wl - 30, BLU, { size: 22, align: 'center' });
      show(ctx, t, tw('dipindahkan,', u(33)) - 0.2, 1e9, () => { for (let i = 0; i < 4; i++) { const k = clamp((t - tw('dipindahkan,', u(33)) - i * 0.2) / 2); const px = lerp(820 + i * 90, 1560 + i * 60, E.outCubic(k)); I.person(ctx, px, fl(px) - 32, 60, D.fg, { walk: t * 4 }); } tag(ctx, 'warga dipindahkan', 1180, 330, D.fg, { size: 20 }); });
      show(ctx, t, tw('sedimen', u(33)) - 0.2, 1e9, () => { const sk = clamp((t - tw('sedimen', u(33))) / 3); const xa = 560, xb = 560 + 520 * sk; ctx.fillStyle = '#9C7A52'; ctx.beginPath(); for (let x = xa; x <= xb; x += 10) ctx.lineTo(x, fl(x) - 50 * sk * (1 - (x - xa) / (xb - xa + 1))); for (let x = xb; x >= xa; x -= 10) ctx.lineTo(x, fl(x) + 2); ctx.fill(); tag(ctx, 'sedimen dari hulu yang gundul → waduk dangkal', 160, 470, '#7A5A38', { size: 20 }); });
      show(ctx, t, u(34), 1e9, () => { panel(ctx, 520, 940, 880, 100, { acc: ACC }); text(ctx, 'tanpa asap ≠ tanpa dampak', 960, 1004, fS(40, 700), D.fg, 'center'); }); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- PLTP
function sPltp(ctx, t) {
  scene(ctx, t, 'pltp', () => { const a = SC.pltp[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.06], [u(37) - 0.3, 900, 620, 1.05], [u(38) - 0.3, 960, 540, 1.0]]);
    headline(ctx, 'PLTP · pembangkit listrik tenaga panas bumi', 140, 160, 52, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'geothermal power plant', 140, 214, fF(34), MAG));
    const GR = 560; ctx.fillStyle = '#D8CBB2'; ctx.fillRect(0, GR, 1920, 520); R.band(ctx, R.wavy(0, 1920, 700, 14), R.wavy(0, 1920, 760, 14, 60, 1), '#8C8274'); text(ctx, 'batuan penudung', 80, 742, fM(18, 700), '#fff');
    ctx.fillStyle = '#C9A46A'; ctx.fillRect(0, 760, 1920, 140); text(ctx, 'reservoir · air panas & uap', 80, 840, fM(18, 700), D.fg);
    const mg = ctx.createRadialGradient(1500, 1060, 20, 1500, 1060, 420); mg.addColorStop(0, '#F2B13A'); mg.addColorStop(0.4, MAG); mg.addColorStop(1, 'rgba(217,72,31,0)'); ctx.fillStyle = mg; ctx.fillRect(900, 760, 1020, 320); text(ctx, 'magma · sumber panas', 1500, 1040, fM(20, 700), '#fff', 'center');
    N.volcano(ctx, 1500, GR, 760, 300, '#8E7C66', 0.8, t);
    // well + steam
    drawOn(ctx, [[600, GR], [600, 820]], clamp((t - a - 0.4) / 1), DARK, 16); if (t > u(37) - 0.4) flow(ctx, [[600, 820], [600, GR - 40], [800, GR - 40]], t, '#F4F6F8', { n: 9, r: 9, speed: 0.6 });
    show(ctx, t, tw('sumur.', u(37)) - 0.5, 1e9, () => tag(ctx, 'sumur produksi', 620, 660, DARK, { size: 20 }));
    N.coolTower(ctx, 420, GR, 170, t); ctx.fillStyle = STEEL; rrect(ctx, 760, GR - 120, 300, 120, 10); ctx.fill(); N.rotor(ctx, 860, GR - 60, 44, t, '#fff', t > u(37) ? 4 : 0.5, 8); N.genBox(ctx, 990, GR - 60, 100, 70, 1, t, ACC); N.pylon(ctx, 1160, GR, 200, STEEL);
    // comparison
    show(ctx, t, u(36), 1e9, () => { const x0 = 140, y0 = 270; panel(ctx, x0, y0, 560, 200, { acc: '#2A2724' }); text(ctx, 'PLTU', x0 + 30, y0 + 52, fS(32, 700), D.fg); text(ctx, 'uap dari membakar batu bara', x0 + 30, y0 + 96, fS(24, 500), D.muted);
      show(ctx, t, u(37), 1e9, () => { text(ctx, 'PLTP', x0 + 30, y0 + 146, fS(32, 700), MAG); text(ctx, 'uap langsung dari perut bumi', x0 + 140, y0 + 146, fS(24, 500), D.fg); }); });
    show(ctx, t, tw('gunung', u(38)) - 0.2, 1e9, () => tag(ctx, 'hanya di jalur gunung api', 1500, 220, MAG, { size: 24, align: 'center' }));
    show(ctx, t, u(39), 1e9, () => { panel(ctx, 1240, 300, 520, 100, { acc: MAG }); text(ctx, 'BERIKUTNYA → B03-06', 1270, 342, fM(18, 700), MAG); text(ctx, 'Panas Bumi dan Cincin Api', 1270, 382, fS(28, 700), D.fg); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- PLTS
function sPlts(ctx, t) {
  scene(ctx, t, 'plts', () => { const a = SC.plts[0]; const kf = E.inOutCubic(clamp((t - u(46) + 0.4) / 1.2));
    ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.05], [u(43) - 0.3, 960, 540, 1.0]]);
    headline(ctx, 'PLTS · pembangkit listrik tenaga surya', 140, 160, 54, D.fg, t, a + 0.1); show(ctx, t, tw('fotovoltaik', u(42)) - 0.2, 1e9, () => text(ctx, 'fotovoltaik · photovoltaic', 140, 216, fF(34), ACC));
    if (kf < 1) { ctx.save(); ctx.globalAlpha *= 1 - kf;
      R.sun(ctx, 260, 360, 140, '#E9A520', t);
      for (let i = 0; i < 4; i++) { const ph = ((t - a) * 0.6 + i / 4) % 1; N.photon(ctx, 320 + i * 20, 400 + i * 10, 640 + i * 70, 620 + i * 25, ph, '#E9A520'); }
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) N.panelPV(ctx, 720 + c * 170, 650 + r * 120, 150, 100, '#23466B', 0.5 + 0.5 * Math.sin(t * 2 + c));
      ctx.fillStyle = STEEL; ctx.fillRect(790, 780, 12, 140); ctx.fillRect(1090, 780, 12, 140);
      drawOn(ctx, [[1150, 760], [1300, 760], [1300, 880], [1420, 880]], 1, DARK, 6); if (t > tw('mengubah', u(43))) flow(ctx, [[1150, 760], [1300, 760], [1300, 880], [1420, 880]], t, ACC, { n: 6, r: 6, speed: 0.6 }); I.bulb(ctx, 1480, 880, 110, '#5E6B70', t > tw('listrik', u(43)) ? 1 : 0);
      show(ctx, t, tw('pengecualian.', u(41)) - 0.3, 1e9, () => { const x = 1560, y = 400; panel(ctx, x - 150, y - 130, 300, 280, { acc: RED }); N.rotor(ctx, x, y, 80, 0, STEEL, 0); N.xmark(ctx, x, y, 170, clamp((t - tw('tidak', u(42))) / 0.6)); text(ctx, 'TANPA TURBIN', x, y + 130, fM(22, 700), RED, 'center'); });
      show(ctx, t, u(43), 1e9, () => { tag(ctx, 'cahaya → listrik langsung', 720, 560, ACC, { size: 22 }); });
      show(ctx, t, u(44), 1e9, () => tag(ctx, 'tidak ada yang berputar', 1400, 600, RED, { size: 22 }));
      show(ctx, t, u(45), 1e9, () => [['penyinaran tinggi', ACC, tw('penyinaran', u(45))], ['jarang berawan', BLU, tw('berawan,', u(45))], ['lahan luas / permukaan air', GRN, tw('lahan', u(45))]].forEach(([s, c, t0], i) => pop(ctx, t, t0, 140 + 270, 980, () => tag(ctx, s, 140 + i * 520, 990, c, { size: 24 }))));
      ctx.restore(); }
    // floating PV on a PLTA reservoir
    if (kf > 0) { ctx.save(); ctx.globalAlpha *= kf; const top = 520; ctx.fillStyle = '#CDBB98'; ctx.fillRect(0, top - 20, 1920, 600); ctx.fillStyle = 'rgba(95,168,207,0.9)'; ctx.fillRect(100, top, 1400, 380); N.seaBand(ctx, 100, 1500, top, 30, t, 'rgba(95,168,207,0.95)', 5);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { const x = 230 + c * 140 + (r % 2) * 50, y = top + 60 + r * 90 + Math.sin(t * 1.5 + c + r) * 3; pop(ctx, t, u(46) + 0.2 + (r * 8 + c) * 0.03, x, y, () => N.panelPV(ctx, x, y, 110, 50, '#23466B', 0.4)); }
      ctx.fillStyle = '#A9B1B4'; ctx.beginPath(); ctx.moveTo(1490, top - 60); ctx.lineTo(1560, top - 60); ctx.lineTo(1640, top + 400); ctx.lineTo(1490, top + 400); ctx.fill(); N.rotor(ctx, 1720, top + 330, 50, t, STEEL, 4, 8);
      tag(ctx, 'PLTS terapung', 520, top - 40, ACC, { size: 24 }); tag(ctx, 'PLTA', 1600, top - 90, BLU, { size: 24 });
      show(ctx, t, u(47), 1e9, () => { panel(ctx, 460, 950, 1000, 100, { acc: ACC }); text(ctx, 'satu waduk · dua jenis pembangkit', 960, 1014, fS(40, 700), D.fg, 'center'); }); ctx.restore(); }
    ctx.restore(); });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[107.335, -6.70, 20, -120, 40], [107.31, -6.71, 16, -150, 34], [107.34, -6.69, 24, -90, 46]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-05', title: 'Cara Kerja Pembangkit Listrik', sub: 'turbin & generator · PLTU · PLTA · PLTP · PLTS', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 3 · Energi', next: 'B03-06 · Panas Bumi dan Cincin Api',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['gen', 6], ['pltu', 12], ['plta', 22], ['citarum', 28], ['pltp', 35], ['plts', 40], ['soal', 48], ['jebakan', 58], ['ringkas', 70], ['outro', 77]],
  TERMS: [['Turbin', 'turbine', '', 6], ['Induksi elektromagnetik', 'electromagnetic induction', '', 7], ['PLTU', 'steam power plant', '', 12], ['PLTA', 'hydroelectric power plant', '', 22], ['Debit', 'discharge', '', () => tw('debit', u(25))], ['Tinggi jatuh', 'head', '', () => tw('tinggi', u(25))], ['Daerah aliran sungai', 'watershed', '', 30], ['PLTP', 'geothermal power plant', '', 35], ['Fotovoltaik', 'photovoltaic', '', 42], ['Faktor kapasitas', 'capacity factor', '', 68]],
  soal: {
    q: 'Sebuah PLTA memiliki debit 100 m³/s, tinggi jatuh 50 m, dan efisiensi 90%. Dengan ρ air 1.000 kg/m³ dan g = 9,8 m/s², daya listriknya sekitar …',
    opts: ['4,4 MW', '44,1 MW', '49 MW', '441 MW', '4.410 MW'], ans: 1,
    ansT: () => u(55),
    steps: () => [[u(53), 'P = ρ · g · Q · h · η', 1, 34], [u(54), '1.000 × 9,8 × 100 × 50 × 0,9', 0, 32], [u(55), '= 44.100.000 W ≈ 44,1 MW', 1, 34], [u(56), 'h dua kali lipat → P dua kali lipat', 0, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(59), 'Semua pembangkit memakai turbin', 'PLTS fotovoltaik: tanpa turbin, tanpa generator berputar', u(61)], [u(63), 'Kapasitas (MW) = energi (MWh)', 'MW = daya maksimum · MWh = listrik yang dihasilkan', u(65)]] },
  ringkas: { items: () => [[u(71), 'Turbin memutar generator · induksi elektromagnetik'], [u(72), 'PLTU di pesisir: air pendingin + pelabuhan'], [u(73), 'PLTA: P = ρ · g · Q · h · η'], [u(75), 'PLTS tanpa turbin · MW ≠ MWh']] },
  scenes: { hero: sHero, hook: sHook, gen: sGen, pltu: sPltu, plta: sPlta, citarum: sCitarum, pltp: sPltp, plts: sPlts },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('cirata'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 2.2, sunEl: 48, sunAz: 120, fogNear: 30, fogFar: 120, exposure: 1.15 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
