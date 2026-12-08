// B03-01 · Sumber Daya vs Cadangan · OSNGEO.id — Bab 3 (kit4): Sangatta coal mines 3-D + animated resource tanks, McKelvey box.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, cam2, flow, drawOn, pop, tag, topo, leader } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 292.4;
const ACC = '#C9821B', GRN = '#2E8A5C', BLU = '#1F7FA8', RED = '#C8452B', COAL = '#2A2A28';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// ---------------------------------------------------------------- 3-D hook: Sangatta open-pit coal mines
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 117.515, 0.575, 0, lerp(26, 15, k), lerp(-160, -100, k), lerp(42, 30, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'SANGATTA · KALIMANTAN TIMUR', 'Tambang batu bara terbuka');
    // pins on the pits
    [[117.505, 0.595, 'lubang tambang'], [117.578, 0.617, '']].forEach(([lo, la, s], i) => { const [x, y, ok] = scr(lo, la, 0.05); if (!ok) return; const kk = pe(t, u(0) + 1 + i * 0.4, 0.5); if (kk <= 0) return; ctx.save(); ctx.globalAlpha *= kk; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 18 + 6 * Math.sin(t * 3), 0, 7); ctx.stroke(); if (s) tag(ctx, s, x + 30, y - 20, COAL, { size: 22 }); ctx.restore(); });
    // peat swamp still forming (u1-u2): small cross-section inset
    show(ctx, t, u(1), u(3) + 0.2, () => { const x0 = W - 640, y0 = 250; panel(ctx, x0, y0, 576, 330, { acc: GRN }); text(ctx, 'RAWA GAMBUT HARI INI', x0 + 30, y0 + 44, fM(20, 700), GRN);
      const g = clamp((t - u(2)) / 5); ctx.fillStyle = '#8CC0DA'; ctx.fillRect(x0 + 30, y0 + 150, 516, 40); for (let i = 0; i < 7; i++) R.tree(ctx, x0 + 70 + i * 72, y0 + 120, 70, '#3E8B4E', 1);
      ctx.fillStyle = '#5A4630'; ctx.fillRect(x0 + 30, y0 + 190, 516, 30 + 60 * g); ctx.fillStyle = '#8C7A5E'; ctx.fillRect(x0 + 30, y0 + 220 + 60 * g, 516, 90 - 60 * g);
      for (let i = 0; i < 6; i++) { const yy = y0 + 160 + ((t * 18 + i * 9) % 40); ctx.fillStyle = '#6B4A2B'; ctx.fillRect(x0 + 60 + i * 85, yy, 16, 5); }
      text(ctx, 'gambut menebal ± 1 mm / tahun', x0 + 30, y0 + 310, fM(18, 700), D.fg); });
    // the speed mismatch
    show(ctx, t, u(4) - 0.2, 1e9, () => { const x0 = W - 640, y0 = 250; panel(ctx, x0, y0, 576, 420, { acc: ACC });
      text(ctx, 'TERBENTUK', x0 + 30, y0 + 48, fM(20, 700), GRN); text(ctx, 'jutaan tahun', x0 + 30, y0 + 96, fS(40, 700), D.fg);
      const hg = (t - u(4)) * 0.02; ctx.fillStyle = '#E4E0D6'; rrect(ctx, x0 + 30, y0 + 120, 516, 22, 11); ctx.fill(); ctx.fillStyle = GRN; rrect(ctx, x0 + 30, y0 + 120, 516 * clamp(0.02 + hg * 0.05), 22, 11); ctx.fill();
      text(ctx, 'DITAMBANG', x0 + 30, y0 + 210, fM(20, 700), RED); const n = Math.round(775 * clamp((t - tw('menambangnya', u(4))) / 3)); text(ctx, `${n} juta ton / tahun`, x0 + 30, y0 + 258, fS(40, 700), D.fg);
      ctx.fillStyle = '#E4E0D6'; rrect(ctx, x0 + 30, y0 + 282, 516, 22, 11); ctx.fill(); ctx.fillStyle = RED; rrect(ctx, x0 + 30, y0 + 282, 516 * E.outCubic(clamp((t - tw('menambangnya', u(4))) / 3)), 22, 11); ctx.fill();
      show(ctx, t, u(5), 1e9, () => { text(ctx, '→ tidak terbarukan', x0 + 30, y0 + 370, fS(36, 700), ACC); }); });
    for (let i = 0; i < 4; i++) { const k2 = ((t * 0.12 + i * 0.25) % 1); const [x, y, ok] = scr(lerp(117.50, 117.53, k2), lerp(0.595, 0.55, k2), 0.06); if (ok && t > u(4)) R.truck(ctx, x, y, 34, '#E9A520'); }
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Sangatta · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D
function sSda(ctx, t) {
  scene(ctx, t, 'sda', () => { const a = SC.sda[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.08], [u(7), 960, 540, 1.0, 1.2]]);
    headline(ctx, 'Sumber daya alam', 960, 200, 72, D.fg, t, a + 0.1, 'center'); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'natural resources', 960, 262, fF(44), ACC, 'center'));
    const cx = 960, cy = 620; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 120 * pe(t, a + 0.3, 0.6), 0, 7); ctx.fill(); I.person(ctx, cx, cy, 150 * pe(t, a + 0.3, 0.6), D.fg);
    const IT = [(x, y) => R.tree(ctx, x, y, 90), (x, y) => R.fish(ctx, x, y, 90, BLU, t), (x, y) => I.drop(ctx, x, y, 70, BLU), (x, y) => R.ore(ctx, x, y, 80), (x, y) => R.sun(ctx, x, y, 90, '#E9A520', t), (x, y) => R.coal(ctx, x, y, 80), (x, y) => R.turbine(ctx, x, y, 100, '#5E6B70', t)];
    IT.forEach((f, i) => { const an = i / IT.length * 6.283 + t * 0.15; const r = 300; const x = cx + Math.cos(an) * r * 1.25, y = cy + Math.sin(an) * r * 0.75; pop(ctx, t, a + 1.2 + i * 0.3, x, y, () => { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x, y, 64, 0, 7); ctx.fill(); f(x, y); });
      if (t > a + 1.5 + i * 0.3) flow(ctx, [[x, y], [cx, cy]], t, ACC, { n: 2, r: 4, k: 1 }); });
    show(ctx, t, u(7), 1e9, () => text(ctx, 'dibagi menurut kemungkinan habisnya →', 960, 1000, fS(34, 700), D.muted, 'center'));
    ctx.restore(); });
}
function tank(ctx, x, y, w, h, lvl, col) { ctx.fillStyle = '#fff'; rrect(ctx, x, y, w, h, 24); ctx.fill(); ctx.save(); rrect(ctx, x + 10, y + 10, w - 20, h - 20, 18); ctx.clip(); ctx.fillStyle = mix(col, '#ffffff', 0.25); ctx.fillRect(x, y + 10 + (h - 20) * (1 - lvl), w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 3; i++) ctx.fillRect(x, y + 10 + (h - 20) * (1 - lvl) + i * 3, w, 1); ctx.restore(); ctx.strokeStyle = D.line2; ctx.lineWidth = 3; rrect(ctx, x + 10, y + 10, w - 20, h - 20, 18); ctx.stroke(); }
function sTiga(ctx, t) {
  scene(ctx, t, 'tiga', () => { const a = SC.tiga[0];
    ctx.save(); cam2(ctx, t, [[a, 420, 560, 1.35], [u(10) - 0.3, 420, 600, 1.25], [u(11) - 0.3, 960, 560, 1.35], [u(12) - 0.3, 1500, 560, 1.35], [u(13) + 0.6, 960, 560, 1.0, 1.5]]);
    const L = [{ x: 420, n: 'TERBARUKAN', e: 'renewable', col: GRN }, { x: 960, n: 'TIDAK TERBARUKAN', e: 'non-renewable', col: COAL }, { x: 1500, n: 'TIDAK HABIS', e: 'perpetual', col: '#E9A520' }];
    const t0s = [u(8), u(11), u(12)];
    L.forEach((l, i) => { const k = pe(t, t0s[i] - 0.2, 0.6); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; text(ctx, l.n, l.x, 240, fS(40, 700), l.col === COAL ? D.fg : l.col, 'center'); text(ctx, l.e, l.x, 290, fF(34), D.muted, 'center');
      let lvl = 1; const tx = l.x - 150, ty = 470, tw_ = 300, th = 400;
      if (i === 0) { const over = clamp((t - tw('ditebang', u(10))) / 5); lvl = 0.82 + 0.04 * Math.sin(t * 1.5) - 0.62 * over; tank(ctx, tx, ty, tw_, th, lvl, l.col);
        const nT = Math.round(lerp(5, 1, over)); for (let j = 0; j < 5; j++) R.tree(ctx, tx + 30 + j * 60, ty - 70, 80, GRN, j < nT ? 1 : 0.0001);
        // inflow (regrowth) vs outflow (use)
        ctx.lineCap = 'round'; ctx.strokeStyle = GRN; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(tx - 80, ty + 40); ctx.lineTo(tx - 10, ty + 40); ctx.stroke(); text(ctx, 'pulih', tx - 90, ty + 20, fM(20, 700), GRN, 'right');
        const ow = lerp(12, 34, over); ctx.strokeStyle = RED; ctx.lineWidth = ow; ctx.beginPath(); ctx.moveTo(tx + tw_ + 10, ty + th - 40); ctx.lineTo(tx + tw_ + 80, ty + th - 40); ctx.stroke(); text(ctx, 'dipakai', tx + tw_ + 90, ty + th - 60, fM(20, 700), RED);
        show(ctx, t, u(9), 1e9, () => { panel(ctx, l.x - 220, 920, 440, 110, { acc: GRN }); text(ctx, 'syarat: laju pakai', l.x, 965, fS(28, 700), D.fg, 'center'); text(ctx, '≤ laju pulih', l.x, 1005, fS(30, 700), GRN, 'center'); });
        const ex = [['hutan', (x, y) => R.tree(ctx, x, y, 50)], ['ikan', (x, y) => R.fish(ctx, x, y, 50, BLU, t)], ['tanah', (x, y) => { ctx.fillStyle = '#8C6A44'; ctx.fillRect(x - 20, y - 10, 40, 20); }], ['air', (x, y) => I.drop(ctx, x, y, 40, BLU)]];
        ex.forEach(([w, f], j) => pop(ctx, t, tw(w, u(8)), l.x - 150 + j * 100, 340, () => f(l.x - 150 + j * 100, 340)));
      } else if (i === 1) { lvl = 1 - 0.7 * E.inOutSine(clamp((t - u(11) - 2) / 22)); tank(ctx, tx, ty, tw_, th, lvl, '#3A332A');
        ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx + tw_ + 10, ty + th - 40); ctx.lineTo(tx + tw_ + 80, ty + th - 40); ctx.stroke(); text(ctx, 'dipakai', tx + tw_ + 90, ty + th - 60, fM(20, 700), RED);
        text(ctx, 'pulih ≈ 0', tx - 20, ty + 40, fM(22, 700), D.muted, 'right');
        const ex = [['minyak', (x, y) => R.barrel(ctx, x, y, 60, D.fg, 0.8)], ['gas', (x, y) => { ctx.fillStyle = BLU; ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.quadraticCurveTo(x + 22, y + 4, x, y + 22); ctx.quadraticCurveTo(x - 22, y + 4, x, y - 24); ctx.fill(); }], ['batu', (x, y) => R.coal(ctx, x, y, 56)], ['nikel', (x, y) => R.ore(ctx, x, y, 56, '#8E8E86', '#9BC9B0')]];
        ex.forEach(([w, f], j) => pop(ctx, t, tw(w, u(11)), l.x - 150 + j * 100, 400, () => f(l.x - 150 + j * 100, 400)));
      } else { tank(ctx, tx, ty, tw_, th, 1, '#F4D27A'); R.sun(ctx, l.x - 90, 390, 90, '#E9A520', t); R.turbine(ctx, l.x + 10, 400, 110, '#5E6B70', t); I.wave(ctx, l.x + 100, 400, 60, BLU, t);
        text(ctx, '∞', l.x, ty + th / 2 + 40, fS(140, 700), '#fff', 'center'); show(ctx, t, u(13), 1e9, () => { panel(ctx, l.x - 220, 920, 440, 110, { acc: '#E9A520' }); text(ctx, 'dipakai hari ini,', l.x, 965, fS(28, 700), D.fg, 'center'); text(ctx, 'besok tetap ada', l.x, 1005, fS(30, 700), '#C9821B', 'center'); }); }
      ctx.restore(); });
    ctx.restore(); });
}
function sAsal(ctx, t) {
  scene(ctx, t, 'asal', () => { const a = SC.asal[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.05], [u(16) + 2, 960, 560, 1.0, 1.5]]);
    headline(ctx, 'Menurut asalnya', 960, 190, 64, D.fg, t, a + 0.1, 'center');
    const B = [[520, GRN, 'HAYATI', 'biotik', u(15)], [1400, '#8C6A44', 'NONHAYATI', 'abiotik', u(16)]];
    B.forEach(([x, c, n, e, t0]) => show(ctx, t, t0, 1e9, () => { ctx.fillStyle = '#fff'; rrect(ctx, x - 280, 560, 560, 380, 28); ctx.fill(); ctx.fillStyle = c; ctx.fillRect(x - 280, 560, 560, 12); text(ctx, n, x, 1010, fS(44, 700), c, 'center'); text(ctx, e, x, 1060, fF(36), D.muted, 'center'); }));
    const IT = [['hutan', u(15), 0, (x, y) => R.tree(ctx, x, y, 110)], ['ikan', u(15), 0, (x, y) => R.fish(ctx, x, y, 110, BLU, t)], ['air', u(16), 1, (x, y) => I.drop(ctx, x, y, 80, BLU)], ['tanah', u(16), 1, (x, y) => { ctx.fillStyle = '#8C6A44'; rrect(ctx, x - 50, y - 25, 100, 50, 10); ctx.fill(); }], ['tambang', u(16), 1, (x, y) => R.ore(ctx, x, y, 100)]];
    let c0 = 0, c1 = 0; IT.forEach(([w, af, side, f]) => { const t0 = tw(w, af); const k = E.inOutCubic(clamp((t - t0) / 1.1)); if (t < t0 - 0.3) return; const j = side ? c1++ : c0++; const tx = (side ? 1400 : 520) + (j - (side ? 1 : 0.5)) * 160, ty = 760;
      const x = lerp(960, tx, k), y = lerp(420, ty, k) - Math.sin(k * Math.PI) * 160; f(x, y); });
    ctx.restore(); });
}
function sCad(ctx, t) {
  scene(ctx, t, 'cad', () => { const a = SC.cad[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(21) - 0.3, 960, 560, 0.97], [u(22) + 4, 960, 560, 0.95, 1.4]]);
    headline(ctx, 'Sumber daya ≠ cadangan', 160, 160, 64, D.fg, t, a + 0.1);
    // nested: resources (big) and reserves (inside)
    const kr = E.outCubic(pe(t, u(19), 0.9)), kc = E.outCubic(pe(t, u(20), 0.9)); const x0 = 160, y0 = 260, w = 760, h = 640;
    if (kr > 0) { ctx.save(); ctx.globalAlpha *= kr; ctx.fillStyle = '#E7DDCB'; rrect(ctx, x0, y0, w * kr, h, 28); ctx.fill(); text(ctx, 'SUMBER DAYA', x0 + 36, y0 + 60, fS(40, 700), '#8A6A3A'); text(ctx, 'resources · diketahui + diduga', x0 + 36, y0 + 100, fM(20, 700), D.muted); ctx.restore();
      for (let i = 0; i < 9; i++) { const xx = x0 + 120 + (i % 3) * 230, yy = y0 + 200 + Math.floor(i / 3) * 140; const kn = pe(t, u(19) + 0.6 + i * 0.12, 0.4); if (kn > 0) { ctx.save(); ctx.globalAlpha *= kn * kr; i < 2 ? R.coal(ctx, xx, yy, 80) : (ctx.fillStyle = 'rgba(138,106,58,0.4)', text(ctx, '?', xx, yy + 20, fS(70, 700), '#A88A5C', 'center')); ctx.restore(); } } }
    if (kc > 0) { ctx.save(); ctx.globalAlpha *= kc; ctx.strokeStyle = ACC; ctx.lineWidth = 6; ctx.fillStyle = 'rgba(201,130,27,0.18)'; rrect(ctx, x0 + 40, y0 + 130, 500 * kc, 170, 20); ctx.fill(); ctx.stroke(); text(ctx, 'CADANGAN · reserves', x0 + 70, y0 + 300 - 14, fM(22, 700), ACC);
      R.drill(ctx, x0 + 440, y0 + 230, 70, D.fg, 30); R.coin(ctx, x0 + 500, y0 + 180, 60); ctx.restore(); }
    show(ctx, t, u(20) + 1.2, 1e9, () => { [['pasti diketahui', u(20) + 1.4], ['menguntungkan · teknologi & harga kini', u(20) + 2.4]].forEach(([s, t0], i) => show(ctx, t, t0, 1e9, () => tag(ctx, s, x0, y0 + h + 60 + i * 56, ACC, { size: 24 }))); });
    // grid of 100 cubes: Indonesian coal
    const kg = pe(t, u(21), 0.5); if (kg > 0) { ctx.save(); ctx.globalAlpha *= kg; const gx = 1080, gy = 300; text(ctx, 'BATU BARA INDONESIA', gx, gy - 30, fM(24, 700), D.fg); const n100 = clamp((t - tw('seratus', u(22))) / 1.5) * 97, n32 = clamp((t - tw('tiga', u(22))) / 1.5) * 32;
      for (let i = 0; i < 100; i++) { const cx = gx + (i % 10) * 64, cy = gy + Math.floor(i / 10) * 64; const on = i < n100; const res = i < n32; ctx.fillStyle = res ? ACC : on ? '#D9CBB0' : '#EEEAE1'; rrect(ctx, cx, cy, 56, 56, 8); ctx.fill(); }
      show(ctx, t, tw('seratus', u(22)), 1e9, () => { text(ctx, '≈ 97 miliar ton', gx, gy + 690, fS(36, 700), '#8A6A3A'); text(ctx, 'sumber daya', gx, gy + 730, fM(20, 700), D.muted); });
      show(ctx, t, tw('tiga', u(22)), 1e9, () => { text(ctx, '≈ 32 miliar ton', gx + 340, gy + 690, fS(36, 700), ACC); text(ctx, 'cadangan', gx + 340, gy + 730, fM(20, 700), ACC); });
      show(ctx, t, tw('sepertiganya', u(22)), 1e9, () => { ctx.fillStyle = D.fg; rrect(ctx, gx + 420, gy - 80, 200, 70, 35); ctx.fill(); text(ctx, '≈ 1/3', gx + 520, gy - 32, fS(40, 700), '#fff', 'center'); }); ctx.restore(); }
    ctx.restore(); });
}
// McKelvey box drawer. resv = how many rows from the top count as reserves (1 = economic only, 1.5 = + half of marginal, 0.6 = shrunk)
const COLW = [0.2, 0.2, 0.2, 0.2, 0.2], ROWH = [0.42, 0.18, 0.4];
function mck(ctx, t, x, y, w, h, o = {}) { const { kA = 1, kAx = 1, kCols = 1, kRows = 1, resv = 0, kRes = 0, split = 0, hiCol = -1, hiRow = -1 } = o;
  ctx.save(); ctx.globalAlpha *= kA; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(28,42,48,0.14)'; ctx.shadowBlur = 24; ctx.fillRect(x, y, w, h); ctx.shadowColor = 'transparent';
  // shade: undiscovered side lighter, subeconomic lower greyer
  ctx.fillStyle = 'rgba(138,106,58,0.08)'; ctx.fillRect(x + w * 0.6, y, w * 0.4, h); ctx.fillStyle = 'rgba(94,107,112,0.08)'; ctx.fillRect(x, y + h * 0.6, w, h * 0.4);
  if (hiCol >= 0) { ctx.fillStyle = 'rgba(31,127,168,0.12)'; ctx.fillRect(x + (hiCol ? w * 0.6 : 0), y, hiCol ? w * 0.4 : w * 0.6, h); }
  if (hiRow >= 0) { ctx.fillStyle = 'rgba(46,138,92,0.12)'; ctx.fillRect(x, y + (hiRow ? h * 0.6 : 0), w, hiRow ? h * 0.4 : h * 0.42); }
  // reserves block
  if (kRes > 0) { const rh = resv <= 1 ? h * ROWH[0] * resv : h * (ROWH[0] + ROWH[1] * (resv - 1)); ctx.fillStyle = `rgba(201,130,27,${0.85 * kRes})`; ctx.fillRect(x, y, w * 0.4, rh);
    if (split > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(x + w * 0.2, y); ctx.lineTo(x + w * 0.2, y + rh * split); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.globalAlpha *= split; text(ctx, 'TERBUKTI', x + w * 0.1, y + rh / 2, fS(26, 700), '#fff', 'center'); text(ctx, 'proven', x + w * 0.1, y + rh / 2 + 32, fF(24), '#fff', 'center'); text(ctx, 'TERKIRA', x + w * 0.3, y + rh / 2, fS(26, 700), '#fff', 'center'); text(ctx, 'probable', x + w * 0.3, y + rh / 2 + 32, fF(24), '#fff', 'center'); ctx.restore(); }
    else { ctx.save(); ctx.globalAlpha *= kRes; text(ctx, 'CADANGAN', x + w * 0.2, y + Math.min(rh, h * 0.42) / 2 + 12, fS(36, 700), '#fff', 'center'); ctx.restore(); } }
  ctx.strokeStyle = D.line2; ctx.lineWidth = 2; let cx = x; COLW.forEach((c, i) => { cx += c * w; if (i < 4 && kCols > 0) { ctx.save(); ctx.globalAlpha *= kCols; ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + h); ctx.lineWidth = i === 2 ? 5 : 2; ctx.strokeStyle = i === 2 ? D.fg : D.line2; ctx.stroke(); ctx.restore(); } });
  let ry = y; ROWH.forEach((r, i) => { ry += r * h; if (i < 2 && kRows > 0) { ctx.save(); ctx.globalAlpha *= kRows; ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + w, ry); ctx.lineWidth = i === 0 ? 5 : 2; ctx.strokeStyle = i === 0 ? D.fg : D.line2; ctx.stroke(); ctx.restore(); } });
  ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  // headings
  if (kCols > 0) { ctx.save(); ctx.globalAlpha *= kCols; text(ctx, 'TERIDENTIFIKASI', x + w * 0.3, y - 64, fS(28, 700), BLU, 'center'); text(ctx, 'identified', x + w * 0.3, y - 30, fF(24), D.muted, 'center'); text(ctx, 'BELUM DITEMUKAN', x + w * 0.8, y - 64, fS(28, 700), '#8A6A3A', 'center'); text(ctx, 'undiscovered', x + w * 0.8, y - 30, fF(24), D.muted, 'center');
    ['terukur', 'tertunjuk', 'tereka', 'hipotetis', 'spekulatif'].forEach((s, i) => text(ctx, s, x + w * (0.1 + 0.2 * i), y + h + 34, fM(19, 700), D.muted, 'center')); ctx.restore(); }
  if (kRows > 0) { ctx.save(); ctx.globalAlpha *= kRows; [['EKONOMIS', 0.21, GRN], ['marginal', 0.51, D.muted], ['SUBEKONOMIS', 0.8, '#5E6B70']].forEach(([s, f, c]) => text(ctx, s, x - 24, y + h * f + 8, fS(24, 700), c, 'right')); ctx.restore(); }
  if (kAx > 0) { ctx.save(); ctx.globalAlpha *= kAx; ctx.strokeStyle = BLU; ctx.lineWidth = 5; drawArrow(ctx, x, y - 120, x + w * kAx, y - 120, BLU); text(ctx, 'kepastian geologi makin rendah', x, y - 140, fM(20, 700), BLU);
    drawArrow(ctx, x - 250, y, x - 250, y + h * kAx, GRN); ctx.save(); ctx.translate(x - 270, y); ctx.rotate(Math.PI / 2); text(ctx, 'kelayakan ekonomi makin rendah', 0, 0, fM(20, 700), GRN); ctx.restore(); ctx.restore(); }
  ctx.restore(); }
function drawArrow(ctx, x0, y0, x1, y1, c) { ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - 0.4) * 22, y1 - Math.sin(a - 0.4) * 22); ctx.lineTo(x1 - Math.cos(a + 0.4) * 22, y1 - Math.sin(a + 0.4) * 22); ctx.fill(); }
function sMck(ctx, t) {
  scene(ctx, t, 'mck', () => { const a = SC.mck[0]; const X = 560, Y = 340, Wb = 1100, Hb = 600;
    ctx.save(); cam2(ctx, t, [[a, 1060, 560, 0.94], [u(25) - 0.2, 1000, 580, 1.0], [u(26) - 0.2, 1120, 580, 1.0], [u(27) - 0.2, 1060, 600, 0.97], [u(29) - 0.2, 1000, 560, 1.03], [u(31) + 1, 1040, 560, 0.97, 1.3]]);
    headline(ctx, 'Kotak McKelvey', 160, 140, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'McKelvey box', 160, 196, fF(36), ACC));
    const kA = pe(t, a + 0.4, 0.6), kAx = E.outCubic(clamp((t - u(24)) / 1.2)), kCols = pe(t, u(25), 0.6), kRows = pe(t, u(28), 0.6);
    const hiCol = t > u(25) && t < u(27) ? (t > u(26) ? 1 : 0) : -1, hiRow = t > u(28) && t < u(29) ? (t > tw('bawah', u(28)) ? 1 : 0) : -1;
    mck(ctx, t, X, Y, Wb, Hb, { kA, kAx, kCols, kRows, resv: 1, kRes: pe(t, u(29), 0.8), split: E.outCubic(clamp((t - u(31)) / 1)), hiCol, hiRow });
    // drills in identified column, question marks in undiscovered
    if (t > u(25) && t < u(27) + 1) for (let i = 0; i < 3; i++) { const d = clamp((t - u(25) - i * 0.3) / 1.5) * 160; R.drill(ctx, X + Wb * (0.1 + i * 0.2), Y + 150, 80, D.fg, d); }
    if (t > u(26) && t < u(27) + 1) for (let i = 0; i < 2; i++) pop(ctx, t, u(26) + 0.3 + i * 0.3, X + Wb * (0.7 + i * 0.2), Y + 300, () => text(ctx, '?', X + Wb * (0.7 + i * 0.2), Y + 330, fS(110, 700), '#A88A5C', 'center'));
    if (t > u(28) && t < u(29) + 1) { for (let i = 0; i < 5; i++) pop(ctx, t, u(28) + 0.3 + i * 0.12, X + Wb * (0.1 + i * 0.2), Y + 120, () => R.coin(ctx, X + Wb * (0.1 + i * 0.2), Y + 120, 60)); }
    show(ctx, t, u(29) + 0.6, 1e9, () => { leader(ctx, X + Wb * 0.4 + 10, Y + 60, X + Wb * 0.4 + 140, Y - 0, ACC); tag(ctx, 'teridentifikasi + ekonomis', X + Wb * 0.4 + 150, Y - 10, ACC, { size: 22 }); });
    ctx.restore(); });
}
function sGeser(ctx, t) {
  scene(ctx, t, 'geser', () => { const a = SC.geser[0]; const X = 360, Y = 300, Wb = 880, Hb = 540;
    ctx.save(); cam2(ctx, t, [[a, 960, 560, 0.98], [u(34) - 0.3, 1000, 570, 1.0], [u(35) - 0.3, 960, 560, 0.98, 1.2]]);
    headline(ctx, 'Batas cadangan bisa bergeser', 160, 150, 56, D.fg, t, a + 0.1);
    const up = E.inOutCubic(clamp((t - u(33)) / 2)), dn = E.inOutCubic(clamp((t - u(35)) / 2)); const tech = E.inOutCubic(clamp((t - u(34) - 1) / 2));
    const resv = 1 + 0.9 * up + 0.4 * tech - 1.9 * dn * 0.8; mck(ctx, t, X, Y, Wb, Hb, { kAx: 0, resv: Math.max(0.45, resv), kRes: 1 });
    // price gauge
    const price = 0.35 + 0.45 * up - 0.6 * dn; R.gauge(ctx, 1500, 420, 130, price, price > 0.5 ? GRN : RED, 'harga'); text(ctx, price > 0.6 ? 'harga naik ↑' : price < 0.3 ? 'harga jatuh ↓' : '', 1500, 520, fS(32, 700), price > 0.5 ? GRN : RED, 'center');
    // fracking inset
    const kf = pe(t, u(34), 0.6) * (1 - pe(t, u(35), 0.5)); if (kf > 0) { ctx.save(); ctx.globalAlpha *= kf; const fx = 1300, fy = 600, fw = 520, fh = 360; ctx.fillStyle = '#fff'; rrect(ctx, fx, fy, fw, fh, 20); ctx.fill();
      ctx.fillStyle = '#D9CDB8'; ctx.fillRect(fx + 20, fy + 60, fw - 40, 120); ctx.fillStyle = '#6B6258'; ctx.fillRect(fx + 20, fy + 180, fw - 40, 70); ctx.fillStyle = '#CDBFA6'; ctx.fillRect(fx + 20, fy + 250, fw - 40, 90); text(ctx, 'batuan serpih (shale)', fx + 30, fy + 240, fM(18, 700), '#fff');
      const p = clamp((t - u(34) - 0.5) / 2.5); ctx.strokeStyle = D.fg; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(fx + 90, fy + 30); ctx.lineTo(fx + 90, fy + 30 + 185 * Math.min(1, p * 2)); if (p > 0.5) ctx.quadraticCurveTo(fx + 90, fy + 215, fx + 90 + (p - 0.5) * 2 * 360, fy + 215); ctx.stroke();
      if (p > 0.7) for (let i = 0; i < 6; i++) { const xx = fx + 160 + i * 55; const kk = clamp((p - 0.7) / 0.3); ctx.strokeStyle = '#E9A520'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xx, fy + 215 - 30 * kk); ctx.lineTo(xx, fy + 215 + 30 * kk); ctx.stroke(); }
      R.drill(ctx, fx + 90, fy + 60, 60, D.fg); text(ctx, 'FRACKING · rekah hidraulik', fx + 20, fy + 40, fM(20, 700), ACC); ctx.restore(); }
    show(ctx, t, u(33) + 1.5, u(35), () => tag(ctx, 'cadangan bertambah · tanpa penemuan baru', X, Y + Hb + 90, GRN, { size: 24 }));
    show(ctx, t, u(35) + 1, 1e9, () => tag(ctx, 'sebagian cadangan → kembali jadi sumber daya', X, Y + Hb + 90, RED, { size: 24 }));
    ctx.restore(); });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[117.515, 0.585, 15, -120, 34], [117.53, 0.60, 12, -150, 30], [117.50, 0.57, 20, -100, 40]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-01', title: 'Konsep Dasar: Sumber Daya vs Cadangan', sub: 'terbarukan · tidak terbarukan · kotak McKelvey', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 1 · Konsep sumber daya', next: 'B03-02 · Umur Cadangan dan Puncak Hubbert',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['sda', 6], ['tiga', 8], ['asal', 14], ['cad', 17], ['mck', 23], ['geser', 32], ['soal', 36], ['jebakan', 41], ['ringkas', 47], ['outro', 49]],
  TERMS: [['Sumber daya alam', 'natural resources', '', 6], ['Terbarukan', 'renewable', '', 8], ['Tidak habis', 'perpetual', '', 12], ['Cadangan', 'reserves', '', 20], ['Kotak McKelvey', 'McKelvey box', '', 23], ['Cadangan terbukti', 'proven reserves', '', 31]],
  soal: {
    q: 'Sebuah endapan nikel laterit sudah dibor rapat dan volumenya terukur. Namun biaya penambangan dan pengolahannya lebih tinggi daripada harga nikel saat ini. Dalam kotak McKelvey, endapan ini termasuk …',
    opts: ['cadangan terbukti', 'cadangan terkira', 'sumber daya teridentifikasi subekonomis', 'sumber daya hipotetis', 'sumber daya spekulatif'], ans: 2, optFs: 30,
    ansT: () => u(40),
    steps: () => [[u(37), 'sudah dibor & diukur → teridentifikasi', 1, 32], [u(38), 'biaya > harga → subekonomis', 0, 32]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(42), 'Terbarukan = tidak bisa habis', 'Bisa habis jika dipakai lebih cepat dari laju pulih', u(43)], [u(44), 'Cadangan hanya naik jika ada penemuan', 'Harga & teknologi juga menaikkan cadangan', u(45)]] },
  ringkas: { items: () => [[tw('terbarukan', u(48)), 'Terbarukan · tidak terbarukan · tidak habis'], [tw('seluruh', u(48)), 'Sumber daya = seluruh endapan diketahui + diduga'], [tw('ekonomis', u(48)), 'Cadangan = teridentifikasi + ekonomis'], [tw('harga', u(48)), 'Batas cadangan ikut harga & teknologi']] },
  scenes: { hero: sHero, hook: sHook, sda: sSda, tiga: sTiga, asal: sAsal, cad: sCad, mck: sMck, geser: sGeser },
  async init() { await G3.initGL({ exposure: 0.78 });
    const Sd = await EA.loadEarth('sangatta'); for (let i = 0; i < Sd.dem.length; i++) if (Sd.dem[i] < 1) Sd.dem[i] = -4; topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 3, sunEl: 34, sunAz: 120, sea: 0, fogNear: 14, fogFar: 60 }); EA.waterTex(S, 60); },
});
