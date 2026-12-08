// B03-04 · Batu Bara, Minyak, dan Gas Bumi · OSNGEO.id — Bab 3 (kit4): Mahakam delta 3-D + burial / coalification / petroleum-system cross-sections.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as R from './lib/res.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, cam2, flow, drawOn, pop, tag, topo, leader } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 267.5;
const ACC = '#8A5A2B', OIL = '#3B2A1A', GAS = '#E6A6A0', WAT = '#7FB6D6', BLU = '#1F7FA8', GRN = '#2E8A5C', RED = '#C8452B', SAND = '#E8C877', SHALE = '#6E6A63';
let S = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
function pin(ctx, t, t0, x, y, col, s, side = 1, dy = 0) { const k = pe(t, t0, 0.5); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11 * E.outBack(clamp((t - t0) / 0.5)), 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.arc(x, y, 14 + ((t - t0) * 18) % 26, 0, 7); ctx.stroke(); ctx.globalAlpha /= 0.6; if (s) tag(ctx, s, side > 0 ? x + 20 : x - 20, y - 16 + dy, col, { size: 20, align: side > 0 ? 'left' : 'right' }); ctx.restore(); }
function dino(ctx, x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-60, 10); ctx.quadraticCurveTo(-20, -40, 20, -20); ctx.quadraticCurveTo(40, -70, 60, -80); ctx.quadraticCurveTo(75, -84, 74, -72); ctx.quadraticCurveTo(58, -62, 46, -10); ctx.lineTo(40, 20); ctx.lineTo(28, 20); ctx.lineTo(26, 4); ctx.lineTo(-20, 6); ctx.lineTo(-24, 20); ctx.lineTo(-36, 20); ctx.lineTo(-38, 6); ctx.quadraticCurveTo(-80, 12, -110, 0); ctx.quadraticCurveTo(-80, 0, -60, 10); ctx.fill(); ctx.restore(); }
function drop(ctx, x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s * 0.6); ctx.quadraticCurveTo(x + s * 0.5, y + s * 0.05, x, y + s * 0.45); ctx.quadraticCurveTo(x - s * 0.5, y + s * 0.05, x, y - s * 0.6); ctx.fill(); }
function plankton(ctx, x, y, s, t, i = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.6 + i); ctx.strokeStyle = '#3E9A6E'; ctx.fillStyle = 'rgba(120,200,150,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, s, 0, 7); ctx.fill(); ctx.stroke(); for (let k = 0; k < 6; k++) { const a = k * 1.047; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s, Math.sin(a) * s); ctx.lineTo(Math.cos(a) * s * 1.6, Math.sin(a) * s * 1.6); ctx.stroke(); } ctx.restore(); }
// ---------------------------------------------------------------- 3-D hook: Mahakam delta (Kutai basin)
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 117.45, -0.72, 0, lerp(70, 42, k), lerp(-130, -70, k), lerp(50, 34, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'DELTA MAHAKAM · KALIMANTAN TIMUR', 'Cekungan Kutai · minyak & gas');
    [[117.60, -0.62, 'lapangan gas lepas pantai'], [117.30, -0.62, '']].forEach(([lo, la, s], i) => { const [x, y, ok] = scr(lo, la, 0.05); if (!ok) return; const kk = pe(t, u(0) + 1.2 + i * 0.4, 0.5); if (kk <= 0) return; ctx.save(); ctx.globalAlpha *= kk; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 20 + 6 * Math.sin(t * 3 + i), 0, 7); ctx.stroke(); if (s) tag(ctx, s, x + 32, y - 22, OIL, { size: 22 }); ctx.restore(); });
    // myth: dinosaur -> oil  (crossed)
    show(ctx, t, u(0), u(2), () => { const x0 = W - 640, y0 = 220; panel(ctx, x0, y0, 576, 330, { acc: RED }); text(ctx, 'MITOS', x0 + 30, y0 + 46, fM(20, 700), RED); dino(ctx, x0 + 170, y0 + 210, 120, '#5E6B70'); text(ctx, '→', x0 + 300, y0 + 200, fS(56, 700), D.muted); drop(ctx, x0 + 420, y0 + 190, 90, OIL);
      const kx = pe(t, u(1), 0.4); if (kx > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 12 * kx; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0 + 70, y0 + 90); ctx.lineTo(x0 + 500, y0 + 300); ctx.stroke(); text(ctx, 'KELIRU', x0 + 288, y0 + 300, fS(44, 700), RED, 'center'); } });
    // truth: plankton -> oil & gas, swamp plants -> coal
    show(ctx, t, u(2), 1e9, () => { const x0 = W - 640, y0 = 220; panel(ctx, x0, y0, 576, 470, { acc: ACC }); text(ctx, 'ASAL SEBENARNYA', x0 + 30, y0 + 46, fM(20, 700), ACC);
      for (let i = 0; i < 7; i++) plankton(ctx, x0 + 70 + (i % 4) * 46, y0 + 110 + Math.floor(i / 4) * 50 + Math.sin(t + i) * 6, 12, t, i); text(ctx, 'plankton & alga laut', x0 + 50, y0 + 220, fM(18, 700), GRN);
      text(ctx, '→', x0 + 290, y0 + 150, fS(48, 700), D.muted); drop(ctx, x0 + 390, y0 + 140, 70, OIL); ctx.fillStyle = GAS; ctx.beginPath(); ctx.arc(x0 + 470, y0 + 130, 26, 0, 7); ctx.fill(); text(ctx, 'minyak & gas', x0 + 360, y0 + 220, fM(18, 700), OIL);
      show(ctx, t, u(3), 1e9, () => { for (let i = 0; i < 4; i++) R.tree(ctx, x0 + 80 + i * 52, y0 + 330, 64, '#3E8B4E', 1); ctx.fillStyle = 'rgba(31,127,168,0.4)'; ctx.fillRect(x0 + 50, y0 + 330, 220, 16); text(ctx, 'tumbuhan rawa', x0 + 50, y0 + 380, fM(18, 700), GRN); text(ctx, '→', x0 + 290, y0 + 320, fS(48, 700), D.muted); R.coal(ctx, x0 + 420, y0 + 310, 80); text(ctx, 'batu bara', x0 + 380, y0 + 380, fM(18, 700), D.fg); });
      show(ctx, t, u(4), 1e9, () => { ctx.fillStyle = ACC; rrect(ctx, x0 + 30, y0 + 400, 516, 52, 26); ctx.fill(); text(ctx, 'BAHAN BAKAR FOSIL · fossil fuels', x0 + 288, y0 + 434, fM(20, 700), '#fff', 'center'); }); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Delta Mahakam · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- coalification burial
function sCoal(ctx, t) {
  scene(ctx, t, 'coal', () => { const a = SC.coal[0]; ctx.save(); cam2(ctx, t, [[a, 760, 560, 1.12], [u(8) - 0.3, 860, 560, 1.04], [u(10) - 0.3, 960, 540, 1.0, 1.2]]);
    headline(ctx, 'Batu bara', 140, 160, 64, D.fg, t, a + 0.1); show(ctx, t, tw('pembatubaraan', u(10)), 1e9, () => text(ctx, 'pembatubaraan · coalification', 140, 220, fF(38), ACC));
    const x0 = 240, x1 = 1140, top = 330, bot = 1010; const bur = E.inOutSine(clamp((t - u(8)) / 9)); const nL = 5;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top - 120, x1 - x0, bot - top + 120); ctx.clip();
    ctx.fillStyle = '#E4DACA'; ctx.fillRect(x0, top, x1 - x0, bot - top);
    // peat layer: sinks, thins, darkens
    const peatTop = lerp(top + 120, bot - 120, bur), th = lerp(110, 40, bur); const pc = mix('#6B4A2B', '#1E1E1C', clamp((t - u(9)) / 6) * 0.5 + bur * 0.5);
    const pk = clamp((t - u(7)) / 3); // peat accumulates
    // sediment layers piling on top (burial)
    for (let i = 0; i < nL; i++) { const kk = clamp(bur * nL - i); if (kk <= 0) continue; const y1 = peatTop - (i) * (peatTop - top) / nL, y0 = y1 - (peatTop - top) / nL * kk; ctx.fillStyle = ['#D8C59E', '#C9B58C', '#BFA67A', '#D2BE95', '#C4AE84'][i]; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
    if (pk > 0) { ctx.fillStyle = pc; ctx.fillRect(x0, peatTop - th * pk * (bur > 0 ? 1 : 1), x1 - x0, th * pk); for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(40,25,10,0.4)'; ctx.fillRect(x0 + hash01(i, 2) * (x1 - x0 - 30), peatTop - th * pk + hash01(i, 3) * th * pk, 30, 4); } }
    // swamp water + trees (before burial)
    const sw = 1 - clamp(bur * 3); if (sw > 0) { ctx.save(); ctx.globalAlpha *= sw; ctx.fillStyle = 'rgba(95,168,207,0.55)'; ctx.fillRect(x0, top + 40, x1 - x0, 80); for (let i = 0; i < 7; i++) { const dead = t > u(6) + 1 + i * 0.6; const fall = clamp((t - u(6) - 1 - i * 0.6) / 1.5); ctx.save(); ctx.translate(x0 + 70 + i * 125, top + 120); ctx.rotate(dead ? fall * 1.4 * (i % 2 ? 1 : -1) : 0); R.tree(ctx, 0, 0, 110, mix('#3E8B4E', '#7A6A3A', fall), 1); ctx.restore(); } ctx.restore(); }
    ctx.restore(); ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.strokeRect(x0, top, x1 - x0, bot - top);
    show(ctx, t, tw('oksigen', u(6)) - 0.3, u(8) + 1, () => tag(ctx, 'rawa tergenang · kurang oksigen', x0, top - 30, BLU, { size: 22 }));
    show(ctx, t, tw('gambut,', u(7)) - 0.2, 1e9, () => { tag(ctx, bur > 0.6 ? 'batu bara' : 'gambut · peat', x1 - 70, peatTop - th - 52, pc, { size: 24, align: 'right' }); });
    // depth/heat/pressure meters
    show(ctx, t, u(8), 1e9, () => { const mx = 1300; [['makin dalam', BLU, bur], ['makin panas', RED, bur], ['makin tertekan', '#5E6B70', bur]].forEach(([s, c, v], i) => { const y = 380 + i * 120; text(ctx, s, mx, y, fS(30, 700), c); ctx.fillStyle = '#E4E0D6'; rrect(ctx, mx, y + 20, 460, 24, 12); ctx.fill(); ctx.fillStyle = c; rrect(ctx, mx, y + 20, 460 * clamp(v * 1.05 - i * 0.05), 24, 12); ctx.fill(); });
      ctx.strokeStyle = D.fg; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1 - 40, top + 30); ctx.lineTo(x1 - 40, peatTop - th); ctx.stroke(); });
    show(ctx, t, u(9), 1e9, () => { const mx = 1300, y = 760; panel(ctx, mx - 20, y - 50, 520, 240, { acc: ACC }); text(ctx, 'air & zat terbang', mx + 10, y, fS(28, 700), BLU); text(ctx, '↓ keluar', mx + 330, y, fS(28, 700), BLU); text(ctx, 'kadar karbon', mx + 10, y + 110, fS(28, 700), OIL); text(ctx, '↑ naik', mx + 330, y + 110, fS(28, 700), OIL);
      const kc = clamp((t - u(9)) / 4); ctx.fillStyle = '#E4E0D6'; rrect(ctx, mx + 10, y + 130, 460, 20, 10); ctx.fill(); ctx.fillStyle = OIL; rrect(ctx, mx + 10, y + 130, 460 * lerp(0.5, 0.85, kc), 20, 10); ctx.fill(); ctx.fillStyle = '#E4E0D6'; rrect(ctx, mx + 10, y + 20, 460, 20, 10); ctx.fill(); ctx.fillStyle = BLU; rrect(ctx, mx + 10, y + 20, 460 * lerp(0.7, 0.15, kc), 20, 10); ctx.fill();
      for (let i = 0; i < 12; i++) { const ph = ((t - u(9)) * 0.5 + hash01(i, 5)) % 1; const bx = x0 + 60 + hash01(i, 7) * (x1 - x0 - 120), by = lerp(peatTop - th, top + 10, ph); ctx.strokeStyle = BLU; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx + Math.sin(t * 3 + i) * 5, by, 6, 0, 7); ctx.stroke(); } });
    ctx.restore(); });
}
// ---------------------------------------------------------------- rank ladder + Indonesia coal
const RANK = [['gambut', 'peat', '#7A5A38'], ['lignit', 'lignite · batu bara muda', '#5B4630'], ['subbituminus', 'sub-bituminous', '#3E342A'], ['bituminus', 'bituminous', '#2A2724'], ['antrasit', 'anthracite', '#141518']];
function sRank(ctx, t) {
  scene(ctx, t, 'rank', () => { const a = SC.rank[0]; const pm = E.inOutCubic(clamp((t - u(15) + 0.3) / 1.4));
    ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.05], [u(13) - 0.3, 960, 600, 1.0], [u(14) - 0.3, 900, 560, 1.0], [u(15) - 0.3, 960, 560, 1.0, 1.4]]);
    headline(ctx, 'Peringkat batu bara', 140, 160, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'coal rank · rendah → tinggi', 140, 216, fF(34), ACC));
    const sx = lerp(260, 170, pm), sw = lerp(330, 235, pm);
    RANK.forEach(([n, e, c], i) => { const t0 = tw(n, u(12)) - 0.1; const x = sx + i * sw, h = 120 + i * 70, y = 640 - h; pop(ctx, t, t0, x, 640 - h / 2, () => { ctx.fillStyle = c; rrect(ctx, x - sw * 0.42, y, sw * 0.84, h, 14); ctx.fill(); if (i >= 3) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x - sw * 0.3, y + 12, sw * 0.2, h - 24); } });
      show(ctx, t, t0, 1e9, () => { text(ctx, n.toUpperCase(), x, 680, fS(lerp(28, 22, pm), 700), D.fg, 'center'); text(ctx, e, x, 712, fM(lerp(16, 14, pm), 700), D.muted, 'center'); if (i === 0) tag(ctx, 'belum batu bara', x, y - 30, '#7A5A38', { size: 16, align: 'center' }); }); });
    show(ctx, t, u(13), 1e9, () => { const y = 790; text(ctx, 'kadar air', sx - sw * 0.42, y, fM(20, 700), BLU); text(ctx, 'nilai kalor', sx - sw * 0.42, y + 110, fM(20, 700), RED); const kk = E.outCubic(clamp((t - u(13)) / 2));
      RANK.forEach((r, i) => { const x = sx + i * sw; const wv = [0.9, 0.6, 0.35, 0.15, 0.06][i], kv = [0.3, 0.45, 0.6, 0.85, 1][i]; ctx.fillStyle = BLU; rrect(ctx, x - sw * 0.4, y + 14, sw * 0.8 * wv * kk, 26, 8); ctx.fill(); ctx.fillStyle = RED; rrect(ctx, x - sw * 0.4, y + 124, sw * 0.8 * kv * kk, 26, 8); ctx.fill(); });
      text(ctx, '↓', sx + 4 * sw + sw * 0.5, y + 40, fS(40, 700), BLU); text(ctx, '↑', sx + 4 * sw + sw * 0.5, y + 150, fS(40, 700), RED); });
    show(ctx, t, u(14), 1e9, () => { const xa = sx + sw - sw * 0.46, xb = sx + 2 * sw + sw * 0.46; ctx.strokeStyle = ACC; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); rrect(ctx, xa, 330, xb - xa, 410, 18); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'batu bara Indonesia · Tersier, muda', (xa + xb) / 2, 300, ACC, { size: 22, align: 'center' }); });
    // map
    if (pm > 0) { ctx.save(); ctx.globalAlpha *= pm; const ext = [94, 120, -8, 4]; const x0 = 1290, y0 = 330, w = 580, h = w * 12 / 26; const pr = G.mapProj({ x: x0, y: y0, w, h }, ext); G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 4 }); text(ctx, 'BATU BARA INDONESIA', x0, y0 - 20, fM(18, 700), D.fg);
      [[116.8, 0.4, 'Kaltim', tw('Timur', u(15))], [115.5, -2.9, 'Kalsel', tw('Selatan', u(15))], [104.0, -3.6, 'Sumsel', tw('Sumatra', u(15))]].forEach(([lo, la, s, t0]) => { const [x, y] = pr(lo, la); pin(ctx, t, t0, x, y, '#2A2724', s, s === 'Sumsel' ? 1 : -1, s === 'Kaltim' ? -16 : s === 'Kalsel' ? 16 : 0); });
      show(ctx, t, tw('pengekspor', u(15)), 1e9, () => { panel(ctx, x0, y0 + h + 40, w, 130, { acc: ACC }); text(ctx, 'pengekspor batu bara', x0 + 24, y0 + h + 90, fS(28, 700), D.fg); text(ctx, 'terbesar di dunia', x0 + 24, y0 + h + 130, fS(28, 700), ACC); }); ctx.restore(); }
    ctx.restore(); });
}
// ---------------------------------------------------------------- petroleum system intro
const ELEM = [['BATUAN INDUK', 'source rock', '#2D2A26'], ['BATUAN RESERVOIR', 'reservoir rock', '#D9A520'], ['BATUAN PENUDUNG', 'cap rock', SHALE], ['PERANGKAP', 'trap', RED]];
function sPetsys(ctx, t) {
  scene(ctx, t, 'petsys', () => { const a = SC.petsys[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.06], [SC.petsys[1] - 0.6, 960, 540, 1.0]]);
    headline(ctx, 'Minyak & gas bumi', 960, 220, 64, D.fg, t, a + 0.1, 'center'); show(ctx, t, u(17), 1e9, () => text(ctx, 'sistem minyak bumi · petroleum system', 960, 290, fF(42), ACC, 'center'));
    ELEM.forEach(([n, e, c], i) => { const x = 300 + i * 440, y = 620; pop(ctx, t, tw('empat', u(17)) + 0.2 + i * 0.22, x, y, () => { ctx.fillStyle = '#fff'; rrect(ctx, x - 190, y - 160, 380, 320, 26); ctx.fill(); ctx.fillStyle = c; ctx.fillRect(x - 190, y - 160, 380, 12); text(ctx, String(i + 1), x, y + 0, fS(110, 700), mix(c, '#ffffff', 0.5), 'center'); text(ctx, n, x, y + 80, fS(28, 700), D.fg, 'center'); text(ctx, e, x, y + 120, fF(28), D.muted, 'center'); }); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- source rock: deposition + oil window
function sInduk(ctx, t) {
  scene(ctx, t, 'induk', () => { const a = SC.induk[0]; ctx.save(); cam2(ctx, t, [[a, 700, 580, 1.08], [u(20) - 0.4, 960, 560, 1.0, 1.4], [u(22), 1300, 600, 1.12, 1.2], [u(23) + 0.6, 1300, 640, 1.12]]);
    headline(ctx, '1 · Batuan induk', 140, 160, 56, '#2D2A26', t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'source rock', 140, 214, fF(34), ACC));
    // sea with falling plankton
    const x0 = 140, x1 = 900, top = 300, fl = 880; ctx.fillStyle = '#CFE3EF'; ctx.fillRect(x0, top, x1 - x0, fl - top); const lay = clamp((t - u(19)) / 6);
    ctx.fillStyle = '#B9A88A'; ctx.fillRect(x0, fl, x1 - x0, 140); ctx.fillStyle = '#2D2A26'; ctx.fillRect(x0, fl - 60 * lay, x1 - x0, 60 * lay);
    for (let i = 0; i < 26; i++) { const ph = ((t - a) * 0.12 + hash01(i, 3)) % 1; const px = x0 + 40 + hash01(i, 5) * (x1 - x0 - 80) + Math.sin(t + i) * 10; const py = lerp(top + 20, fl - 60 * lay, ph); plankton(ctx, px, py, 9, t, i); }
    for (let i = 0; i < 20; i++) { const ph = ((t - a) * 0.09 + hash01(i, 13)) % 1; ctx.fillStyle = '#9C8B6E'; ctx.fillRect(x0 + 20 + hash01(i, 15) * (x1 - x0 - 40), lerp(top + 20, fl - 60 * lay, ph), 5, 5); }
    show(ctx, t, tw('mengendap', u(19)), 1e9, () => tag(ctx, 'plankton + lumpur halus mengendap', x0 + 20, top + 30, GRN, { size: 20 }));
    show(ctx, t, tw('serpih', u(19)) - 0.2, 1e9, () => { leader(ctx, x1 - 100, fl - 30, x1 + 30, fl + 70, D.fg); tag(ctx, 'serpih kaya organik', x1 - 260, fl + 80, '#2D2A26', { size: 20 }); });
    // burial / temperature column
    const cx0 = 1060, cx1 = 1800, ct = 300, cb = 1020; const T2y = (T) => lerp(ct, cb, T / 180);
    show(ctx, t, u(20) - 0.4, 1e9, () => { ctx.fillStyle = '#EDE6D8'; ctx.fillRect(cx0, ct, cx1 - cx0, cb - ct); ctx.fillStyle = 'rgba(138,90,43,0.25)'; ctx.fillRect(cx0, T2y(60), cx1 - cx0, T2y(120) - T2y(60)); ctx.fillStyle = 'rgba(230,166,160,0.35)'; ctx.fillRect(cx0, T2y(120), cx1 - cx0, cb - T2y(120));
      ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.strokeRect(cx0, ct, cx1 - cx0, cb - ct); for (const T of [0, 30, 60, 90, 120, 150, 180]) { const y = T2y(T); ctx.beginPath(); ctx.moveTo(cx0 - 10, y); ctx.lineTo(cx0, y); ctx.stroke(); text(ctx, `${T} °C`, cx0 - 16, y + 7, fM(18, 700), T === 60 || T === 120 ? RED : D.muted, 'right'); }
      text(ctx, 'suhu naik ↓ makin dalam', cx0, ct - 20, fM(20, 700), RED);
      show(ctx, t, u(21), 1e9, () => { text(ctx, 'JENDELA MINYAK', cx1 - 20, T2y(80), fS(30, 700), ACC, 'right'); text(ctx, 'oil window', cx1 - 20, T2y(80) + 36, fF(28), ACC, 'right'); });
      show(ctx, t, u(23), 1e9, () => { text(ctx, 'JENDELA GAS', cx1 - 20, T2y(145), fS(30, 700), '#B0605A', 'right'); text(ctx, 'gas window', cx1 - 20, T2y(145) + 36, fF(28), '#B0605A', 'right'); });
      // the source layer descends
      const Tn = t < u(23) ? lerp(15, 100, E.inOutSine(clamp((t - u(20)) / 6))) : lerp(100, 150, E.inOutSine(clamp((t - u(23)) / 2.5))); const y = T2y(Tn); ctx.fillStyle = '#2D2A26'; rrect(ctx, cx0 + 40, y - 22, 300, 44, 10); ctx.fill(); text(ctx, 'batuan induk', cx0 + 190, y + 8, fM(18, 700), '#fff', 'center');
      if (Tn > 60) for (let i = 0; i < 8; i++) { const ph = ((t * 0.5) + hash01(i, 9)) % 1; const gx = cx0 + 60 + hash01(i, 11) * 260, gy = y - 22 - ph * 90; ctx.save(); ctx.globalAlpha *= 1 - ph; if (Tn < 120) drop(ctx, gx, gy, 18, OIL); else { ctx.fillStyle = GAS; ctx.beginPath(); ctx.arc(gx, gy, 9, 0, 7); ctx.fill(); } ctx.restore(); }
      show(ctx, t, tw('dimasak', u(22)), 1e9, () => tag(ctx, 'bahan organik "dimasak" → minyak', cx0 + 360, T2y(110), OIL, { size: 20 })); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- anticline petroleum system
const CX = 960, SG = 360, A0 = 200; const gA = (x) => Math.exp(-(((x - CX) / SG) ** 2));
const surf = (y0, amp = 1) => { const P = []; for (let x = 0; x <= 1920; x += 24) P.push([x, y0 - A0 * amp * gA(x)]); return P; };
const L_CAP = 560, L_RT = 640, L_RB = 750, L_SR = 860, L_SB = 960; const GOC = 500, OWC = 590;
function sMinyak(ctx, t) {
  scene(ctx, t, 'minyak', () => { const a = SC.minyak[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 600, 1.05], [u(25) - 0.3, 1000, 600, 1.08], [u(26) - 0.3, 960, 540, 1.0], [u(27) - 0.3, 960, 500, 1.1], [u(29) - 0.3, 960, 540, 1.0], [u(31) - 0.3, 960, 540, 1.0], [u(32) - 0.3, 960, 500, 1.6, 1.2]]);
    // layers
    ctx.fillStyle = '#D8CBB2'; ctx.fillRect(0, 300, 1920, 780);
    R.band(ctx, surf(380, 0.35), surf(L_CAP - 60, 0.75), '#CDBB98'); R.band(ctx, surf(L_CAP - 60, 0.75), surf(L_CAP, 0.9), '#C2AE88');
    R.band(ctx, surf(L_CAP, 0.9), surf(L_RT), SHALE); R.band(ctx, surf(L_RT), surf(L_RB), SAND); R.band(ctx, surf(L_RB), surf(L_SR, 0.9), '#B0A28A'); R.band(ctx, surf(L_SR, 0.9), surf(L_SB, 0.75), '#2D2A26'); R.band(ctx, surf(L_SB, 0.75), surf(1100, 0.5), '#9A8E7A');
    // sandstone dots
    ctx.fillStyle = 'rgba(150,110,30,0.35)'; for (let i = 0; i < 160; i++) { const x = hash01(i, 3) * 1920, f = hash01(i, 5); ctx.fillRect(x, lerp(L_RT, L_RB, f) - A0 * gA(x) + 2, 4, 4); }
    // trapped fluids (fill grows during migration)
    const fill = clamp((t - u(25) - 2) / 8); const sep = E.inOutCubic(clamp((t - u(32)) / 2.5));
    if (fill > 0) { ctx.save(); ctx.beginPath(); surf(L_RT).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); surf(L_RB).reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.clip();
      const crest = L_RT - A0; const owc = lerp(crest, OWC, fill); ctx.fillStyle = 'rgba(127,182,214,0.75)'; ctx.fillRect(0, owc, 1920, 700); ctx.fillStyle = mix('#4A3524', OIL, sep); ctx.fillRect(0, crest - 10, 1920, owc - crest + 10);
      if (sep > 0) { ctx.fillStyle = GAS; ctx.fillRect(0, crest - 10, 1920, (GOC - crest + 10) * sep); } ctx.restore(); }
    // labels on layers
    const lab = (s, e, x, y, c, t0) => show(ctx, t, t0, 1e9, () => { tag(ctx, s, x, y, c, { size: 22 }); if (e) text(ctx, e, x + 4, y + 44, fF(24), D.fg); });
    lab('batuan induk · serpih', 'source rock', 100, L_SR + 10, '#2D2A26', a + 0.3);
    lab('batuan reservoir · batu pasir / gamping', 'reservoir rock', 100, L_RT + 6, '#9A6A10', tw('batu', u(25)));
    lab('batuan penudung · serpih, lempung, garam', 'cap rock', 100, L_CAP + 8, '#3E3B36', u(27) + 0.3);
    // migration droplets: up from the source, then up-dip along the reservoir to the crest
    if (t > u(25) - 0.5) for (let i = 0; i < 40; i++) { const ph = ((t - u(25)) * 0.12 + hash01(i, 7)) % 1; const sx = (hash01(i, 9) < 0.5 ? lerp(120, 620, hash01(i, 11)) : lerp(1300, 1800, hash01(i, 11))); let x, y;
      const yS = L_SR + 40 - A0 * 0.9 * gA(sx), yR = (L_RT + L_RB) / 2 - A0 * gA(sx); if (ph < 0.35) { x = sx; y = lerp(yS, yR, ph / 0.35); } else { const q = (ph - 0.35) / 0.65; x = lerp(sx, CX + (sx < CX ? -60 : 60) * (1 - q), E.inOutSine(q)); y = (L_RT + 30 + 40 * (1 - q)) - A0 * gA(x); }
      const isGas = i % 4 === 0; ctx.save(); ctx.globalAlpha *= ph > 0.92 ? (1 - ph) / 0.08 : 1; if (isGas) { ctx.fillStyle = GAS; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); } else drop(ctx, x, y, 16, OIL); ctx.restore(); }
    show(ctx, t, tw('bermigrasi', u(25)), 1e9, () => { const x = 520, y = L_RB - A0 * gA(520) + 40; drawOn(ctx, [[x, y + 80], [x, y], [x + 200, y - 120]], clamp((t - tw('bermigrasi', u(25))) / 1.2), OIL, 5); tag(ctx, 'migrasi naik · lebih ringan dari air', x + 20, y + 70, OIL, { size: 20 }); }, 0.4);
    // pore inset
    show(ctx, t, tw('berpori', u(25)), u(27), () => { const px = 1380, py = 210, r = 150; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py + 150, r + 10, 0, 7); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(px, py + 150, r, 0, 7); ctx.clip(); ctx.fillStyle = 'rgba(59,42,26,0.85)'; ctx.fillRect(px - r, py, 2 * r, 2 * r + 10);
      for (let i = 0; i < 26; i++) { const gx = px - r + (i % 6) * 62 + (Math.floor(i / 6) % 2) * 31, gy = py + 20 + Math.floor(i / 6) * 62; ctx.fillStyle = SAND; ctx.beginPath(); ctx.arc(gx, gy, 28, 0, 7); ctx.fill(); ctx.strokeStyle = '#B8902E'; ctx.lineWidth = 2; ctx.stroke(); }
      for (let i = 0; i < 8; i++) { const ph = (t * 0.4 + i / 8) % 1; ctx.fillStyle = '#F0B04A'; ctx.beginPath(); ctx.arc(px - r + 31 + (i % 3) * 62 + Math.sin(ph * 6) * 10, py + 2 * r - ph * 2 * r, 6, 0, 7); ctx.fill(); } ctx.restore();
      ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py + 150, r, 0, 7); ctx.stroke(); leader(ctx, px - r * 0.7, py + 260, 1120, L_RT + 40 - A0 * gA(1120), D.fg); tag(ctx, 'pori-pori · fluida mengalir', px - r, py + 2 * r + 30, '#9A6A10', { size: 20 }); });
    // well at the crest
    show(ctx, t, u(26), 1e9, () => { const wy = 380 - A0 * 0.35; drawOn(ctx, [[CX + 40, wy], [CX + 40, L_RT - A0 + 30]], clamp((t - u(26)) / 1.5), '#1C2A30', 6); R.pumpjack(ctx, CX + 40, wy, 120, '#1C2A30', t); tag(ctx, 'disedot dari reservoir', CX + 130, wy - 60, '#1C2A30', { size: 20 }); });
    // cap stops
    show(ctx, t, tw('mencegah', u(28)), 1e9, () => { for (let i = 0; i < 3; i++) { const x = CX - 120 + i * 120; const y = L_RT - A0 * gA(x) - 6; ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 20, y - 20); ctx.lineTo(x + 20, y - 60); ctx.moveTo(x + 20, y - 20); ctx.lineTo(x - 20, y - 60); ctx.stroke(); } tag(ctx, 'tidak lolos ke permukaan', CX - 200, L_CAP - A0 - 60, RED, { size: 20, align: 'right' }); });
    // trap outline
    show(ctx, t, u(29), 1e9, () => { ctx.save(); ctx.setLineDash([14, 10]); drawOn(ctx, surf(L_RT).filter(([x]) => x > CX - 520 && x < CX + 520), clamp((t - u(29)) / 1.5), RED, 6); ctx.restore(); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(CX - 520, L_RT - A0 * gA(CX - 520)); ctx.lineTo(CX + 520, L_RT - A0 * gA(CX + 520)); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, 'titik limpah · spill point', CX + 530, L_RT - A0 * gA(CX + 520) + 8, fM(18, 700), RED); });
    show(ctx, t, u(30), 1e9, () => tag(ctx, 'PERANGKAP ANTIKLIN · anticline trap', CX, L_SR - A0 * 0.9 + 10, RED, { size: 24, align: 'center' }));
    // fluid labels (zoomed)
    show(ctx, t, u(33) - 0.2, 1e9, () => { const lx = CX + 210; [['gas', tw('gas', u(33)), (L_RT - A0 + GOC) / 2, '#B0605A'], ['minyak', tw('minyak', u(33)), (GOC + OWC) / 2 + 4, OIL], ['air', tw('air', u(33)), OWC + 30, BLU]].forEach(([s, t0, y, c]) => show(ctx, t, t0, 1e9, () => { leader(ctx, CX + 60, y, lx, y, D.fg); tag(ctx, s, lx + 6, y - 16, c, { size: 20 }); })); });
    ctx.restore(); headline(ctx, 'Reservoir · penudung · perangkap', 120, 140, 52, D.fg, t, a + 0.1);
    // other trap types (screen space)
    const kT = pe(t, u(31) - 0.1, 0.5) * (1 - pe(t, u(32) - 0.4, 0.4)); if (kT > 0) { ctx.save(); ctx.globalAlpha *= kT; const T = [['sesar · fault', 'f'], ['kubah garam · salt dome', 's'], ['stratigrafi · pinch-out', 'p']];
      T.forEach(([s, k], i) => { const x0 = 180 + i * 540, y0 = 720, w = 480, h = 300; pop(ctx, t, tw(['sesar,', 'kubah', 'stratigrafi.'][i], u(31)) - 0.2, x0 + w / 2, y0 + h / 2, () => { ctx.fillStyle = '#fff'; rrect(ctx, x0, y0, w, h, 20); ctx.fill(); ctx.save(); rrect(ctx, x0 + 14, y0 + 14, w - 28, h - 80, 12); ctx.clip(); ctx.fillStyle = '#D8CBB2'; ctx.fillRect(x0, y0, w, h);
        if (k === 'f') { ctx.fillStyle = SHALE; ctx.beginPath(); ctx.moveTo(x0, y0 + 70); ctx.lineTo(x0 + 250, y0 + 70); ctx.lineTo(x0 + 220, y0 + 220); ctx.lineTo(x0, y0 + 220); ctx.fill(); ctx.fillStyle = SAND; ctx.fillRect(x0, y0 + 110, 236, 50); ctx.fillStyle = OIL; ctx.fillRect(x0 + 160, y0 + 110, 76, 50); ctx.fillStyle = SAND; ctx.fillRect(x0 + 240, y0 + 170, 300, 50); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0 + 260, y0); ctx.lineTo(x0 + 210, y0 + 240); ctx.stroke(); }
        if (k === 's') { ctx.fillStyle = SAND; ctx.beginPath(); ctx.moveTo(x0, y0 + 160); ctx.lineTo(x0 + 170, y0 + 90); ctx.lineTo(x0 + 170, y0 + 140); ctx.lineTo(x0, y0 + 200); ctx.fill(); ctx.beginPath(); ctx.moveTo(x0 + w, y0 + 160); ctx.lineTo(x0 + 310, y0 + 90); ctx.lineTo(x0 + 310, y0 + 140); ctx.lineTo(x0 + w, y0 + 200); ctx.fill(); ctx.fillStyle = OIL; ctx.beginPath(); ctx.moveTo(x0 + 120, y0 + 110); ctx.lineTo(x0 + 170, y0 + 90); ctx.lineTo(x0 + 170, y0 + 140); ctx.lineTo(x0 + 120, y0 + 158); ctx.fill(); ctx.beginPath(); ctx.moveTo(x0 + 360, y0 + 110); ctx.lineTo(x0 + 310, y0 + 90); ctx.lineTo(x0 + 310, y0 + 140); ctx.lineTo(x0 + 360, y0 + 158); ctx.fill(); ctx.fillStyle = '#F2F2F0'; ctx.beginPath(); ctx.moveTo(x0 + 170, y0 + 240); ctx.lineTo(x0 + 190, y0 + 60); ctx.quadraticCurveTo(x0 + 240, y0 + 20, x0 + 290, y0 + 60); ctx.lineTo(x0 + 310, y0 + 240); ctx.fill(); }
        if (k === 'p') { ctx.fillStyle = SHALE; ctx.fillRect(x0, y0 + 60, w, 180); ctx.fillStyle = SAND; ctx.beginPath(); ctx.moveTo(x0, y0 + 130); ctx.lineTo(x0 + 340, y0 + 150); ctx.lineTo(x0, y0 + 210); ctx.fill(); ctx.fillStyle = OIL; ctx.beginPath(); ctx.moveTo(x0 + 200, y0 + 142); ctx.lineTo(x0 + 340, y0 + 150); ctx.lineTo(x0 + 200, y0 + 175); ctx.fill(); }
        ctx.restore(); text(ctx, s, x0 + w / 2, y0 + h - 24, fS(26, 700), D.fg, 'center'); }); }); ctx.restore(); }
  });
}
// ---------------------------------------------------------------- Indonesian basins
function sCekungan(ctx, t) {
  scene(ctx, t, 'cekungan', () => { const a = SC.cekungan[0]; const ext = [94, 142, -11.5, 7.5]; const x0 = 80, y0 = 260, w = 1760, h = w * 19 / 48; const pr = G.mapProj({ x: x0, y: y0, w, h }, ext);
    const P = (lo, la) => pr(lo, la); const Pm = P(101.3, 1.0), Pk = P(117.4, -0.6), Pc = P(111.6, -7.1), Pn = P(108.8, 4.2), Pb = P(133.2, -2.3);
    ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.0], [tw('Minas', u(35)) - 0.6, Pm[0] + 200, Pm[1] + 40, 1.5], [tw('Kutai', u(35)) - 0.6, Pk[0], Pk[1] + 40, 1.5], [tw('Cepu', u(35)) - 0.6, Pc[0], Pc[1] - 60, 1.5], [tw('Natuna', u(35)) - 0.6, Pn[0], Pn[1] + 60, 1.4], [tw('Bintuni', u(35)) - 0.6, Pb[0] - 150, Pb[1], 1.5], [tw('Tangguh.', u(35)) + 1.5, 960, 560, 1.0, 1.4]]);
    headline(ctx, 'Cekungan sedimen Indonesia', 120, 160, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'sedimentary basins', 120, 214, fF(34), ACC));
    G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 5 });
    const BAS = [[101.4, 1.0, 1.6, 1.0, 0.6], [117.3, -0.6, 1.2, 1.4, 0.2], [111.5, -6.9, 1.8, 0.6, 0.1], [108.5, 4.3, 1.4, 1.1, 0], [133.0, -2.3, 1.3, 0.8, 0], [104.3, -2.8, 1.6, 1.2, 0.5], [106.5, -5.5, 1.2, 0.6, 0.2], [119.0, -8.0, 0, 0, 0]];
    BAS.forEach(([lo, la, rx, ry, rot], i) => { if (!rx) return; const k = pe(t, u(34) + 0.4 + i * 0.12, 0.8); if (k <= 0) return; const [x, y] = pr(lo, la); ctx.save(); ctx.globalAlpha *= k * 0.55; ctx.fillStyle = '#C9A46A'; ctx.beginPath(); ctx.ellipse(x, y, rx * pr.k * k, ry * pr.k * k, rot, 0, 7); ctx.fill(); ctx.restore(); });
    show(ctx, t, u(34) + 1, tw('Minas', u(35)), () => tag(ctx, 'cekungan sedimen = tempat minyak & gas terkumpul', 960, y0 + h + 40, ACC, { size: 22, align: 'center' }));
    const PINS = [[101.45, 0.78, 'Minas', 'Minas', OIL, -1, 14], [101.2, 1.3, 'Duri', 'Duri', OIL, -1, -14], [117.4, -0.6, 'Cekungan Kutai · delta Mahakam', 'Kutai', OIL, 1, 0], [111.6, -7.1, 'Blok Cepu', 'Cepu', OIL, 1, 0], [108.8, 4.2, 'Natuna · gas', 'Natuna', '#B0605A', 1, 0], [133.2, -2.3, 'Teluk Bintuni', 'Bintuni', '#B0605A', -1, 0], [133.0, -2.45, 'LNG Tangguh', 'Tangguh.', BLU, 1, 16]];
    PINS.forEach(([lo, la, s, w_, c, sd, dy]) => { const [x, y] = pr(lo, la); pin(ctx, t, tw(w_, u(35)) - 0.1, x, y, c, s, sd, dy); });
    show(ctx, t, tw('Sumatra', u(35)) - 0.2, 1e9, () => { const [x, y] = pr(101.6, -0.4); tag(ctx, 'Cekungan Sumatra Tengah', x, y, D.fg, { size: 18, align: 'center' }); });
    show(ctx, t, tw('Tangguh.', u(35)) + 0.5, 1e9, () => { R.pumpjack(ctx, Pm[0] + 60, Pm[1] - 50, 50, '#1C2A30', t); });
    ctx.restore(); });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[117.45, -0.72, 45, -110, 38], [117.40, -0.68, 36, -140, 34], [117.50, -0.75, 55, -80, 44]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-04', title: 'Batu Bara, Minyak, dan Gas Bumi', sub: 'pembatubaraan · sistem minyak bumi · perangkap', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 2 · Mineral dan energi fosil', next: 'B03-05 · Cara Kerja Pembangkit Listrik',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['coal', 5], ['rank', 11], ['petsys', 16], ['induk', 18], ['minyak', 24], ['cekungan', 34], ['soal', 36], ['jebakan', 40], ['ringkas', 46], ['outro', 48]],
  TERMS: [['Bahan bakar fosil', 'fossil fuels', '', 4], ['Gambut', 'peat', '', 7], ['Pembatubaraan', 'coalification', '', 10], ['Sistem minyak bumi', 'petroleum system', '', 17], ['Batuan induk', 'source rock', '', 18], ['Jendela minyak', 'oil window', '', 21], ['Batuan penudung', 'cap rock', '', 27], ['Perangkap', 'trap', '', 29]],
  soal: {
    q: 'Dalam sistem minyak bumi, lapisan serpih kedap di atas batu pasir berpori yang mencegah minyak bermigrasi ke permukaan disebut …',
    opts: ['batuan penudung', 'batuan induk', 'batuan reservoir', 'perangkap stratigrafi', 'jendela minyak'], ans: 0,
    ansT: () => u(39),
    steps: () => [[u(37), 'serpih kedap di atas reservoir → menahan minyak', 1, 32], [u(38), '= batuan penudung · cap rock', 0, 32]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(41), 'Batuan induk = batuan reservoir', 'Terbentuk di batuan induk, disedot dari reservoir', u(42)], [u(43), 'Gambut sudah batu bara · lignit paling tinggi', 'Gambut belum batu bara · lignit terendah, antrasit tertinggi', u(44)]] },
  ringkas: { items: () => [[tw('tumbuhan', u(47)), 'Batu bara: tumbuhan rawa → gambut → … → antrasit'], [tw('plankton', u(47)), 'Minyak & gas: plankton di batuan induk'], [tw('reservoir', u(47)), 'Migrasi ke reservoir, ditutup batuan penudung'], [tw('antiklin', u(47)), 'Antiklin: gas atas · minyak tengah · air bawah']] },
  scenes: { hero: sHero, hook: sHook, coal: sCoal, rank: sRank, petsys: sPetsys, induk: sInduk, minyak: sMinyak, cekungan: sCekungan },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('mahakam'); for (let i = 0; i < Sd.dem.length; i++) if (Sd.dem[i] < 1) Sd.dem[i] = -1.5; topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 3, sunEl: 40, sunAz: 120, sea: 0, fogNear: 40, fogFar: 160 }); EA.waterTex(S, 160);
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
