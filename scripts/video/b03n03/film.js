// B03-03 · Bahan Tambang Mineral Indonesia · OSNGEO.id — Bab 3 (kit4): Soroako nickel + Bangka tin 3-D, animated ore-forming cross-sections.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, cam2, flow, drawOn, pop, tag, topo, leader } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 289.0;
const ACC = '#2F8F83', NI = '#4FA36B', GOLD = '#D9A520', CU = '#C26A3A', RED = '#C8452B', BLU = '#1F7FA8', ROCK = '#8C8274', SAND = '#E2C98F';
let S = null, B = null, IND = null;
const ease = E.inOutSine;
const scr = (set, lon, lat, up = 0) => EA.screen(set, set.xyz(lon, lat, up));
const MAPX = [94, 142, -11.5, 6.5];
function imap(ctx, t, x, y, w, ext = MAPX) { const h = w * (ext[3] - ext[2]) / (ext[1] - ext[0]); const pr = G.mapProj({ x, y, w, h }, ext); G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 4 }); return pr; }
function pin(ctx, t, t0, x, y, col, s, side = 1, dy = 0) { const k = pe(t, t0, 0.5); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11 * E.outBack(clamp((t - t0) / 0.5)), 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.arc(x, y, 14 + ((t - t0) * 18) % 26, 0, 7); ctx.stroke(); ctx.globalAlpha /= 0.6; if (s) tag(ctx, s, side > 0 ? x + 20 : x - 20, y - 16 + dy, col, { size: 19, align: side > 0 ? 'left' : 'right' }); ctx.restore(); }
// ---------------------------------------------------------------- 3-D hook: Soroako nickel laterite mines
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 121.372, -2.545, 0, lerp(24, 13, k), lerp(-170, -110, k), lerp(44, 30, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'SOROAKO · SULAWESI SELATAN', 'Tambang nikel laterit');
    [[121.350, -2.536, 'bukaan tambang nikel'], [121.397, -2.547, ''], [121.370, -2.568, '']].forEach(([lo, la, s], i) => { const [x, y, ok] = scr(S, lo, la, 0.05); if (!ok) return; const kk = pe(t, u(0) + 1.2 + i * 0.35, 0.5); if (kk <= 0) return; ctx.save(); ctx.globalAlpha *= kk; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 20 + 6 * Math.sin(t * 3 + i), 0, 7); ctx.stroke(); if (s) tag(ctx, s, x + 32, y - 22, NI, { size: 22 }); ctx.restore(); });
    { const [x, y, ok] = scr(S, 121.40, -2.475, 0.05); if (ok) show(ctx, t, u(0) + 2, u(5), () => tag(ctx, 'Danau Matano', x, y, BLU, { size: 20, align: 'center' })); }
    // chain: car -> battery -> nickel
    show(ctx, t, u(0), u(2), () => { const x0 = W - 660, y0 = 200; panel(ctx, x0, y0, 600, 250, { acc: NI }); text(ctx, 'RANTAI KEBUTUHAN', x0 + 30, y0 + 44, fM(20, 700), NI);
      const items = [['mobil', (x, y) => R.car(ctx, x, y, 110, BLU), 'mobil listrik'], ['baterai', (x, y) => R.battery(ctx, x, y, 80, NI, 0.5 + 0.5 * Math.sin(t * 2) ** 2), 'baterai'], ['nikel', (x, y) => R.ore(ctx, x, y, 80, '#8E8E86', '#9BC9B0'), 'nikel']];
      items.forEach(([w, f, l], i) => { const x = x0 + 110 + i * 190, y = y0 + 140; pop(ctx, t, tw(w, u(0)), x, y, () => f(x, y)); show(ctx, t, tw(w, u(0)) + 0.2, 1e9, () => text(ctx, l, x, y0 + 222, fM(18, 700), D.fg, 'center')); if (i < 2 && t > tw(items[i + 1][0], u(0))) flow(ctx, [[x + 60, y], [x + 130, y]], t, ACC, { n: 2, r: 5 }); }); });
    show(ctx, t, u(1), u(2), () => { const x0 = W - 660, y0 = 490; panel(ctx, x0, y0, 600, 330, { acc: ACC }); text(ctx, 'CADANGAN NIKEL · juta ton Ni', x0 + 30, y0 + 44, fM(20, 700), ACC);
      [['Indonesia', 55, ACC], ['Australia', 24, ROCK], ['Brasil', 16, ROCK], ['Rusia', 8.3, ROCK]].forEach(([n, v, c], i) => { const kk = E.outCubic(clamp((t - u(1) - 0.3 - i * 0.15) / 1)); const y = y0 + 90 + i * 56; text(ctx, n, x0 + 30, y + 26, fS(26, 700), i ? D.muted : D.fg); ctx.fillStyle = c; rrect(ctx, x0 + 200, y + 4, 330 * v / 55 * kk, 32, 8); ctx.fill(); if (kk > 0.9) text(ctx, String(v).replace('.', ','), x0 + 210 + 330 * v / 55, y + 30, fM(20, 700), D.fg); });
      text(ctx, 'sumber: USGS 2024', x0 + 30, y0 + 312, fM(15, 500), D.muted); });
    show(ctx, t, u(2), u(4) + 1, () => { const x0 = W - 660, y0 = 200; panel(ctx, x0, y0, 600, 420, { acc: RED }); text(ctx, 'SEJAK 2020', x0 + 30, y0 + 48, fM(22, 700), RED); text(ctx, 'ekspor bijih nikel dilarang', x0 + 30, y0 + 98, fS(34, 700), D.fg);
      const sx = x0 + 120, sy = y0 + 190; ctx.fillStyle = '#5E6B70'; ctx.beginPath(); ctx.moveTo(sx - 70, sy); ctx.lineTo(sx + 70, sy); ctx.lineTo(sx + 50, sy + 34); ctx.lineTo(sx - 50, sy + 34); ctx.fill(); R.ore(ctx, sx, sy - 16, 50, '#8E8E86', '#9BC9B0');
      const kx = pe(t, u(2) + 1.2, 0.4); if (kx > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 10 * kx; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx - 70, sy - 50); ctx.lineTo(sx + 70, sy + 50); ctx.moveTo(sx + 70, sy - 50); ctx.lineTo(sx - 70, sy + 50); ctx.stroke(); }
      text(ctx, '→', x0 + 250, sy + 30, fS(56, 700), D.muted); const t1 = tw('smelter', u(2));
      for (let i = 0; i < 8; i++) { const fx = x0 + 340 + (i % 4) * 62, fy = y0 + 170 + Math.floor(i / 4) * 80; pop(ctx, t, t1 - 1.2 + i * 0.15, fx, fy, () => R.factory(ctx, fx, fy, 56, '#5E6B70', t + i)); }
      show(ctx, t, t1, 1e9, () => { text(ctx, 'puluhan smelter', x0 + 330, y0 + 330, fS(30, 700), ACC); text(ctx, 'Sulawesi · Maluku Utara', x0 + 330, y0 + 368, fM(18, 700), D.muted); }); });
    show(ctx, t, u(3), 1e9, () => { panel(ctx, 64, H - 230, 900, 120, { acc: ACC }); text(ctx, 'Mengapa nikel melimpah di sini?', 100, H - 152, fS(46, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Soroako · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- definition: concentration
function sDef(ctx, t) {
  scene(ctx, t, 'def', () => { const a = SC.def[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.06], [u(6) - 0.3, 960, 540, 1.0, 1.2]]);
    headline(ctx, 'Bahan tambang mineral', 960, 170, 68, D.fg, t, a + 0.1, 'center'); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'mineral deposit', 960, 232, fF(42), ACC, 'center'));
    const x0 = 260, y0 = 300, w = 1400, h = 420; const kc = clamp((t - tw('pekat', u(5)) + 1.5) / 3); ctx.fillStyle = '#E4DACA'; rrect(ctx, x0, y0, w, h, 24); ctx.fill(); text(ctx, 'KERAK BUMI', x0 + 30, y0 + 46, fM(20, 700), '#8A6A3A');
    const cx = x0 + w * 0.68, cy = y0 + h * 0.55;
    for (let i = 0; i < 160; i++) { const px = x0 + 40 + hash01(i, 3) * (w - 80), py = y0 + 70 + hash01(i, 5) * (h - 110); const gx = cx + (hash01(i, 7) - 0.5) * 220, gy = cy + (hash01(i, 9) - 0.5) * 120; const kk = E.inOutCubic(clamp(kc * 1.4 - hash01(i, 11) * 0.4));
      const x = lerp(px, gx, kk), y = lerp(py, gy, kk); ctx.fillStyle = NI; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
    show(ctx, t, tw('pekat', u(5)) + 1.2, 1e9, () => { ctx.strokeStyle = ACC; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.ellipse(cx, cy, 170, 100, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'endapan bijih · ore', cx, cy - 120, ACC, { size: 22, align: 'center' }); });
    show(ctx, t, tw('rata-ratanya', u(5)) - 0.3, 1e9, () => { panel(ctx, x0, y0 + h + 40, 640, 120, { acc: ROCK }); text(ctx, 'rata-rata kerak', x0 + 30, y0 + h + 88, fM(20, 700), D.muted); text(ctx, 'Ni ≈ 0,008 %', x0 + 30, y0 + h + 138, fS(40, 700), D.fg);
      panel(ctx, x0 + 760, y0 + h + 40, 640, 120, { acc: NI }); text(ctx, 'bijih nikel laterit', x0 + 790, y0 + h + 88, fM(20, 700), NI); text(ctx, 'Ni ≈ 1,5 %  →  ±200×', x0 + 790, y0 + h + 138, fS(40, 700), D.fg); });
    ctx.restore(); });
}
const PROC = [['MAGMATIK', 'magmatic', RED], ['HIDROTERMAL', 'hydrothermal', CU], ['LATERIT', 'lateritic', NI], ['PLASER', 'placer', GOLD]];
function sEmpat(ctx, t) {
  scene(ctx, t, 'empat', () => { const a = SC.empat[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [SC.empat[1] - 0.8, 420, 560, 1.5, 0.8]]);
    headline(ctx, 'Empat proses pembentukan', 960, 220, 64, D.fg, t, a + 0.1, 'center');
    PROC.forEach(([n, e, c], i) => { const x = 270 + i * 460, y = 580; pop(ctx, t, a + 0.6 + i * 0.25, x, y, () => { ctx.fillStyle = '#fff'; rrect(ctx, x - 200, y - 200, 400, 400, 28); ctx.fill(); ctx.fillStyle = c; ctx.fillRect(x - 200, y - 200, 400, 12);
      text(ctx, String(i + 1), x, y - 30, fS(140, 700), mix(c, '#ffffff', 0.55), 'center'); text(ctx, n, x, y + 90, fS(40, 700), c, 'center'); text(ctx, e, x, y + 140, fF(34), D.muted, 'center'); }); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- 1 magmatic
function crust(ctx, x0, y0, x1, y1) { ctx.fillStyle = '#CDBFA6'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.strokeStyle = 'rgba(120,100,70,0.18)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); R.wavy(x0, x1, y0 + 40 + i * (y1 - y0) / 9, 6, 40, i).forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
  ctx.fillStyle = '#9BB86A'; ctx.fillRect(x0, y0 - 14, x1 - x0, 14); }
function sMag(ctx, t) {
  scene(ctx, t, 'mag', () => { const a = SC.mag[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.0], [u(9) - 0.3, 960, 580, 1.05, 1.4]]);
    headline(ctx, '1 · Proses magmatik', 120, 150, 56, RED, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'magmatic segregation', 120, 204, fF(34), D.muted));
    crust(ctx, 100, 300, 1820, 1040); const cx = 960, cy = 700, rx = 520, ry = 250; const cool = clamp((t - u(8)) / 12);
    const g = ctx.createRadialGradient(cx, cy - 40, 30, cx, cy, rx); g.addColorStop(0, mix('#F2A33A', '#B35A3A', cool)); g.addColorStop(1, mix('#C8452B', '#6E3B33', cool)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill();
    text(ctx, 'dapur magma · magma chamber', cx, cy - ry - 24, fM(22, 700), RED, 'center');
    // crystals: light ones drift, heavy ones (chromite/platinum) sink and pile at the floor
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx - 8, ry - 8, 0, 0, 7); ctx.clip(); let pile = 0;
    for (let i = 0; i < 70; i++) { const heavy = i % 3 === 0; const born = u(8) + hash01(i, 2) * 4; if (t < born) continue; const ax = cx + (hash01(i, 4) - 0.5) * rx * 1.6;
      const fall = heavy ? clamp((t - born - 0.5) / (3 + hash01(i, 6) * 2)) : 0; const floor = cy + ry * Math.sqrt(Math.max(0, 1 - ((ax - cx) / rx) ** 2)) - 18 - (hash01(i, 8) * 30);
      const y0 = cy - ry * 0.6 + hash01(i, 10) * ry * 0.9; const y = heavy ? lerp(y0, floor, E.inQuad(fall)) : y0 + Math.sin(t + i) * 8; const s = heavy ? 11 : 8;
      ctx.fillStyle = heavy ? (i % 2 ? '#2A2A28' : '#C9CCD1') : 'rgba(255,240,200,0.75)'; ctx.save(); ctx.translate(ax + (heavy ? 0 : Math.sin(t * 0.7 + i) * 10), y); ctx.rotate(i); ctx.fillRect(-s / 2, -s / 2, s, s); ctx.restore(); if (fall >= 1) pile++; }
    ctx.restore();
    // thermometer
    show(ctx, t, u(8), 1e9, () => { const tx = 1640, ty = 380; ctx.fillStyle = '#fff'; rrect(ctx, tx - 24, ty, 48, 300, 24); ctx.fill(); ctx.fillStyle = RED; const lv = lerp(260, 90, cool); rrect(ctx, tx - 12, ty + 290 - lv, 24, lv, 12); ctx.fill(); ctx.beginPath(); ctx.arc(tx, ty + 300, 36, 0, 7); ctx.fill(); text(ctx, `${Math.round(lerp(1200, 700, cool))} °C`, tx, ty - 20, fM(24, 700), RED, 'center'); text(ctx, 'mendingin', tx, ty + 380, fM(20, 700), D.muted, 'center'); });
    show(ctx, t, tw('tenggelam', u(9)), 1e9, () => { drawOn(ctx, [[cx + 300, cy - 60], [cx + 300, cy + 120]], clamp((t - tw('tenggelam', u(9))) / 0.8), D.fg, 5); text(ctx, 'mineral berat tenggelam', cx + 320, cy - 40, fM(20, 700), D.fg); });
    show(ctx, t, tw('kromit', u(9)), 1e9, () => { leader(ctx, cx - 120, cy + ry - 30, cx - 420, cy + ry + 70, D.fg); tag(ctx, 'kromit · chromite', cx - 640, cy + ry + 66, '#2A2A28', { size: 22 }); });
    show(ctx, t, tw('platina', u(9)), 1e9, () => { leader(ctx, cx + 120, cy + ry - 30, cx + 380, cy + ry + 70, D.fg); tag(ctx, 'platina · platinum', cx + 390, cy + ry + 66, '#7E8790', { size: 22 }); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- 2 hydrothermal veins
const VEINS = [[[620, 900], [600, 780], [650, 660], [610, 520], [660, 380], [640, 300]], [[820, 880], [860, 760], [820, 640], [880, 500], [850, 380], [900, 300]], [[1020, 900], [1000, 760], [1060, 600], [1030, 450], [1080, 300]], [[720, 880], [760, 740], [700, 600]], [[940, 890], [980, 720], [930, 560]]];
function sHidro(ctx, t) {
  scene(ctx, t, 'hidro', () => { const a = SC.hidro[0]; const panR = E.inOutCubic(clamp((t - u(13) + 0.4) / 1.4));
    ctx.save(); cam2(ctx, t, [[a, 900, 580, 1.04], [u(12) - 0.3, 880, 570, 1.08], [u(13) - 0.4, 960, 540, 1.0, 1.4]]);
    headline(ctx, '2 · Proses hidrotermal', 120, 150, 56, CU, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'hydrothermal', 120, 204, fF(34), D.muted));
    const X1 = lerp(1820, 1180, panR); crust(ctx, 100, 300, X1, 1040);
    ctx.save(); ctx.beginPath(); ctx.rect(100, 286, X1 - 100, 760); ctx.clip();
    const g = ctx.createRadialGradient(830, 1080, 40, 830, 1080, 420); g.addColorStop(0, '#F2A33A'); g.addColorStop(1, '#C8452B'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(830, 1060, 420, 170, 0, 0, 7); ctx.fill(); text(ctx, 'sisa magma · intrusi', 830, 1020, fM(20, 700), '#fff', 'center');
    const kr = clamp((t - u(11) + 0.2) / 1.5), dep = clamp((t - u(12)) / 5);
    VEINS.forEach((v, i) => { drawOn(ctx, v, kr, '#5B4E40', 3); if (dep > 0) drawOn(ctx, v, clamp(dep * 1.3 - i * 0.08), GOLD, 4 + 8 * dep); if (t > u(11)) flow(ctx, v.slice().reverse().reverse(), t, '#F06A2A', { n: 5, r: 6, speed: 0.4, k: 1 - 0.5 * dep }); });
    ctx.restore();
    show(ctx, t, tw('retakan', u(11)), 1e9, () => { leader(ctx, 655, 400, 420, 380, D.fg); tag(ctx, 'retakan', 250, 370, '#5B4E40', { size: 20 }); });
    show(ctx, t, tw('larutan', u(11)), 1e9, () => { leader(ctx, 735, 840, 470, 860, D.fg); tag(ctx, 'larutan panas naik ↑', 180, 850, '#E06A2A', { size: 20 }); });
    show(ctx, t, tw('urat-urat', u(12)) - 0.2, 1e9, () => { leader(ctx, 612, 560, 470, 610, D.fg); tag(ctx, 'urat · vein  Cu · Au', 180, 600, GOLD, { size: 22 }); });
    // map of hydrothermal deposits
    if (panR > 0) { ctx.save(); ctx.globalAlpha *= panR; const pr = imap(ctx, t, 1230, 360, 620); const P = [[137.11, -4.06, 'Grasberg · Cu-Au', CU, u(13), -1], [116.87, -8.97, 'Batu Hijau · Cu-Au', CU, tw('Batu', u(13)), 1], [106.55, -6.65, 'Pongkor · Au', GOLD, u(14), -1]];
      P.forEach(([lo, la, s, c, t0, sd]) => { const [x, y] = pr(lo, la); pin(ctx, t, t0, x, y, c, s, sd); }); text(ctx, 'ENDAPAN HIDROTERMAL', 1230, 340, fM(20, 700), CU); ctx.restore(); }
    ctx.restore(); });
}
// ---------------------------------------------------------------- 3 laterite
function sLat(ctx, t) {
  scene(ctx, t, 'lat', () => { const a = SC.lat[0]; ctx.save(); cam2(ctx, t, [[a, 760, 560, 1.08], [u(18) - 0.4, 960, 540, 1.0, 1.4]]);
    headline(ctx, '3 · Pelapukan laterit', 120, 150, 56, NI, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'lateritic weathering · residual', 120, 204, fF(34), D.muted));
    const x0 = 200, x1 = 820, top = 420, bot = 1000; const wf = E.inOutSine(clamp((t - u(16)) / 12)); // weathering front depth
    // sky: sun + rain
    show(ctx, t, tw('tropis', u(16)) - 0.4, 1e9, () => { R.sun(ctx, x0 + 80, 300, 80, '#E9A520', t); for (let i = 0; i < 14; i++) { const rx = x0 + 200 + i * 30, ry = 260 + ((t * 300 + i * 47) % 140); ctx.strokeStyle = BLU; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 16); ctx.stroke(); } text(ctx, 'panas + basah', x1 - 10, 300, fM(20, 700), BLU, 'right'); });
    const yS = top + 20 + (bot - top - 20) * 0.75 * wf, yL = top + 20 + (yS - top - 20) * 0.55;
    ctx.fillStyle = '#4E6157'; ctx.fillRect(x0, top, x1 - x0, bot - top);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(30,45,38,0.5)'; ctx.fillRect(x0 + hash01(i, 1) * (x1 - x0 - 20), top + hash01(i, 2) * (bot - top - 20), 18, 10); }
    if (wf > 0) { R.band(ctx, R.wavy(x0, x1, yL, 6, 30, 1), R.wavy(x0, x1, yS, 10, 30, 2), '#7E8B4E'); R.band(ctx, [[x0, top], [x1, top]], R.wavy(x0, x1, yL, 6, 30, 1), '#B5532E'); }
    ctx.fillStyle = '#5A3E28'; ctx.fillRect(x0, top - 6, x1 - x0, 26); for (let i = 0; i < 6; i++) R.tree(ctx, x0 + 50 + i * 104, top - 4, 80, '#3E8B4E', 1);
    ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.strokeRect(x0, top - 6, x1 - x0, bot - top + 6);
    text(ctx, 'batuan ultrabasa · peridotit', x0 + 20, bot - 24, fM(19, 700), '#fff');
    if (wf > 0.25) { ctx.save(); ctx.globalAlpha *= clamp((wf - 0.25) * 4); text(ctx, 'limonit · Fe, Ni', x0 + 20, (top + yL) / 2 + 10, fM(19, 700), '#fff'); text(ctx, 'saprolit · Ni ↑', x0 + 20, (yL + yS) / 2 + 10, fM(19, 700), '#fff'); ctx.restore(); }
    // soluble Mg/Si leave with water, Ni stays
    if (t > u(17)) { for (let i = 0; i < 26; i++) { const ph = ((t - u(17)) * 0.25 + hash01(i, 3)) % 1; const sx = x0 + 40 + hash01(i, 5) * (x1 - x0 - 80); const x = ph < 0.6 ? sx : lerp(sx, x1 + 160, (ph - 0.6) / 0.4), y = ph < 0.6 ? lerp(top + 30, yS, ph / 0.6) : yS + (ph - 0.6) * 60; ctx.fillStyle = BLU; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
      const nn = Math.min(30, Math.floor((t - u(17)) * 3)); for (let i = 0; i < nn; i++) { ctx.fillStyle = '#9BE08F'; ctx.beginPath(); ctx.arc(x0 + 40 + hash01(i, 13) * (x1 - x0 - 80), lerp(yL + 8, yS - 8, hash01(i, 17)), 7, 0, 7); ctx.fill(); }
      show(ctx, t, u(17), 1e9, () => { tag(ctx, 'Mg, Si larut → terbawa air', x1 + 20, yS + 20, BLU, { size: 20 }); tag(ctx, 'Ni tertinggal & makin pekat', x1 + 20, (yL + yS) / 2 - 10, NI, { size: 20 }); }); }
    // map: nickel + bauxite
    show(ctx, t, u(18) - 0.2, 1e9, () => { const pr = imap(ctx, t, 1060, 300, 780); text(ctx, 'ENDAPAN LATERIT', 1060, 282, fM(20, 700), NI);
      [[122.0, -4.0, 'Sultra · Ni', tw('Tenggara', u(18)), 1, 16], [121.9, -2.4, 'Sulteng · Ni', tw('Tengah', u(18)), 1, -14], [127.9, 0.45, 'Halmahera · Ni', tw('Halmahera', u(18)), 1, 0]].forEach(([lo, la, s, t0, sd, dy]) => { const [x, y] = pr(lo, la); pin(ctx, t, t0, x, y, NI, s, sd, dy); });
      [[110.3, -0.1, 'Kalbar · bauksit', tw('Kalimantan', u(19)), -1, 18], [104.5, 1.0, 'Kepri · bauksit', tw('Riau', u(19)), -1, -18]].forEach(([lo, la, s, t0, sd, dy]) => { const [x, y] = pr(lo, la); pin(ctx, t, t0, x, y, '#C9821B', s, sd, dy); }); });
    // equation
    show(ctx, t, u(20), 1e9, () => { const y = 860; const bx = (x, w, s, c, t0) => pop(ctx, t, t0, x + w / 2, y + 60, () => { ctx.fillStyle = '#fff'; rrect(ctx, x, y, w, 120, 20); ctx.fill(); ctx.fillStyle = c; ctx.fillRect(x, y, 10, 120); text(ctx, s[0], x + w / 2 + 5, y + 58, fS(30, 700), c, 'center'); text(ctx, s[1], x + w / 2 + 5, y + 96, fM(18, 700), D.muted, 'center'); });
      bx(1060, 240, ['ultrabasa', 'batuan induk'], '#4E6157', u(21)); show(ctx, t, tw('iklim', u(21)), 1e9, () => text(ctx, '+', 1325, y + 76, fS(56, 700), D.fg, 'center')); bx(1360, 240, ['tropis basah', 'iklim'], BLU, tw('iklim', u(21)));
      show(ctx, t, tw('iklim', u(21)) + 0.8, 1e9, () => text(ctx, '=', 1625, y + 76, fS(56, 700), D.fg, 'center')); bx(1660, 200, ['NIKEL', 'laterit'], NI, tw('iklim', u(21)) + 0.9); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- 4 placer
const RIV = [[300, 470], [520, 560], [700, 640], [860, 700], [1040, 720], [1240, 760], [1440, 790], [1640, 820], [1860, 840]];
function sPlaser(ctx, t) {
  scene(ctx, t, 'plaser', () => { const a = SC.plaser[0]; ctx.save(); cam2(ctx, t, [[a, 940, 560, 1.04], [u(23) + 2, 960, 540, 1.0, 2]]);
    headline(ctx, '4 · Proses plaser', 120, 150, 56, GOLD, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'placer', 120, 204, fF(34), D.muted));
    // terrain profile: granite hill -> lowland -> sea
    const surf = [[60, 1040], [60, 420], [200, 330], [320, 360], [520, 540], [700, 630], [860, 700], [1040, 720], [1240, 760], [1440, 790], [1560, 800], [1900, 830], [1900, 1040]];
    ctx.fillStyle = '#CDBFA6'; ctx.beginPath(); surf.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.fill();
    ctx.fillStyle = '#E3A9A0'; ctx.beginPath(); ctx.moveTo(60, 1040); ctx.lineTo(60, 420); ctx.lineTo(200, 330); ctx.lineTo(320, 360); ctx.lineTo(460, 520); ctx.quadraticCurveTo(420, 800, 300, 1040); ctx.fill(); for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#B9786E' : '#F4E6E2'; ctx.fillRect(80 + hash01(i, 1) * 300, 420 + hash01(i, 2) * 560, 8, 8); }
    text(ctx, 'granit · batuan induk', 90, 1010, fM(20, 700), '#7A3E36');
    ctx.fillStyle = 'rgba(31,127,168,0.55)'; ctx.fillRect(1560, 800, 340, 240); text(ctx, 'laut dangkal', 1600, 870, fM(20, 700), '#fff');
    // river line
    ctx.strokeStyle = '#5FA8CF'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); RIV.forEach(([x, y], i) => i ? ctx.lineTo(x, y - 6) : ctx.moveTo(x, y - 6)); ctx.stroke();
    // grains: heavy (cassiterite, dark) drop out early, light (quartz) reach the sea
    const T0 = u(22) + 1; const traps = [[1040, 726], [1240, 766], [1700, 860]]; const piles = [0, 0, 0];
    if (t > T0) for (let i = 0; i < 60; i++) { const heavy = i % 3 !== 0; const ph = (t - T0) * 0.18 - hash01(i, 4) * 3; if (ph <= 0) continue; const trap = heavy ? Math.floor(hash01(i, 6) * 3) : -1; const stop = trap >= 0 ? [0.5, 0.62, 0.92][trap] : 1.2;
      const p = Math.min(ph, stop); const L = RIV.length - 1, fi = clamp(p) * L, j = Math.min(L - 1, Math.floor(fi)), f = fi - j; let x = lerp(RIV[j][0], RIV[j + 1][0], f), y = lerp(RIV[j][1], RIV[j + 1][1], f) - 10;
      if (p >= 1) { x = 1860 + (p - 1) * 300; y = 820 + Math.sin(i) * 20; if (x > 1900) continue; }
      if (ph >= stop && trap >= 0) { const n = piles[trap]++; x = traps[trap][0] - 40 + (n % 8) * 11; y = traps[trap][1] + 8 - Math.floor(n / 8) * 9; }
      ctx.fillStyle = heavy ? '#2A2A28' : '#F7F3E8'; ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, heavy ? 7 : 6, 0, 7); ctx.fill(); ctx.stroke(); }
    show(ctx, t, tw('tererosi', u(23)), 1e9, () => tag(ctx, '① tererosi', 360, 300, '#7A3E36', { size: 22 }));
    show(ctx, t, tw('terangkut', u(23)), 1e9, () => tag(ctx, '② terangkut sungai', 620, 520, BLU, { size: 22 }));
    show(ctx, t, tw('mengendap', u(23)), 1e9, () => { tag(ctx, '③ mengendap · mineral berat', 1000, 640, '#2A2A28', { size: 22 }); });
    show(ctx, t, u(23) + 4, 1e9, () => { panel(ctx, 1240, 300, 600, 220, { acc: GOLD }); text(ctx, 'MINERAL BERAT', 1270, 346, fM(20, 700), GOLD); [['timah · kasiterit', '#2A2A28'], ['emas', GOLD], ['intan', '#9FD3E6']].forEach(([s, c], i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(1290, 396 + i * 40, 10, 0, 7); ctx.fill(); text(ctx, s, 1316, 404 + i * 40, fS(26, 700), D.fg); }); text(ctx, 'berat · tahan lapuk', 1580, 404, fM(18, 700), D.muted); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- 3-D Bangka + tin belt
function sBangka(ctx, t) {
  scene(ctx, t, 'bangka', () => { const a = SC.bangka[0], b = SC.bangka[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(B, 106.14, -2.13, 0, lerp(20, 12, k), lerp(-60, -10, k), lerp(52, 40, k)); G3.renderSet(ctx, B, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'BANGKA · KEP. BANGKA BELITUNG', 'Timah dari endapan plaser');
    { const [x, y, ok] = scr(B, 106.165, -2.125, 0.05); if (ok) show(ctx, t, a + 1, 1e9, () => tag(ctx, 'Pangkalpinang', x, y, D.fg, { size: 20, align: 'center' })); }
    show(ctx, t, u(25) - 0.3, 1e9, () => { const ext = [94, 118, -6, 22]; const x0 = W - 560, y0 = 210, w = 480; panel(ctx, x0 - 20, y0 - 60, w + 40, w * 28 / 24 + 90, { acc: GOLD }); text(ctx, 'SABUK TIMAH ASIA TENGGARA', x0, y0 - 18, fM(18, 700), GOLD);
      const pr = imap(ctx, t, x0, y0, w, ext); const BELT = [[98.5, 16.5], [98.4, 12], [98.3, 8], [100.2, 5.5], [101.8, 3.0], [104.0, 0.5], [106.1, -2.1], [107.8, -2.9]].map(([lo, la]) => pr(lo, la));
      const kb = clamp((t - u(25)) / 4); ctx.save(); ctx.globalAlpha *= 0.5; drawOn(ctx, BELT, kb, GOLD, 26); ctx.restore(); drawOn(ctx, BELT, kb, '#9A6A10', 3, [8, 6]);
      [[97.5, 14.5, 'Myanmar', tw('Myanmar', u(25))], [100.5, 13.5, 'Thailand', tw('Thailand', u(25))], [102.2, 4.5, 'Malaysia', tw('Malaysia', u(25))]].forEach(([lo, la, s, t0]) => { const [x, y] = pr(lo, la); show(ctx, t, t0, 1e9, () => text(ctx, s, s === 'Myanmar' ? x - 14 : x + 14, y, fM(18, 700), D.fg, s === 'Myanmar' ? 'right' : 'left')); });
      { const [x, y] = pr(106.1, -2.1); pin(ctx, t, u(25) - 0.2, x, y, '#2A2A28', 'Bangka', -1); }
      { const [x, y] = pr(114.85, -3.42); pin(ctx, t, tw('Martapura', u(26)), x, y, '#4FA3C8', 'Martapura · intan', -1); } });
    show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'Bangka · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- UU 3/2020
function trefoil(ctx, x, y, s, c) { ctx.fillStyle = c; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, s / 2, -Math.PI / 2 + i * 2.094 - 0.52, -Math.PI / 2 + i * 2.094 + 0.52); ctx.fill(); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, s * 0.13, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, s * 0.09, 0, 7); ctx.fill(); }
function sUU(ctx, t) {
  scene(ctx, t, 'uu', () => { const a = SC.uu[0]; ctx.save(); cam2(ctx, t, [[a, 960, 520, 1.04], [u(29) - 0.3, 960, 600, 1.0, 1.2]]);
    headline(ctx, 'UU No. 3 Tahun 2020 · Minerba', 960, 170, 56, D.fg, t, a + 0.1, 'center'); show(ctx, t, a + 0.6, 1e9, () => text(ctx, 'lima kelompok komoditas tambang', 960, 226, fM(24, 700), D.muted, 'center'));
    const C = [['radioaktif', 'MINERAL RADIOAKTIF', 'uranium · torium', '#C9A21B', (x, y) => trefoil(ctx, x, y, 90, '#1C2A30')], ['logam', 'MINERAL LOGAM', 'nikel · timah · emas', NI, (x, y) => R.ore(ctx, x, y, 90, '#8E8E86', '#9BC9B0')], ['bukan', 'MINERAL BUKAN LOGAM', 'pasir kuarsa · belerang', BLU, (x, y) => R.ore(ctx, x, y, 90, '#E8E4DA', '#B7CFE0')], ['batuan', 'BATUAN', 'andesit · marmer · tanah liat', ROCK, (x, y) => R.ore(ctx, x, y, 90, ROCK, '#B0A694')], ['bara', 'BATU BARA', 'lignit · bituminus', '#2A2A28', (x, y) => R.coal(ctx, x, y, 90)]];
    C.forEach(([w, n, ex, c, f], i) => { const x = 260 + i * 350, y = 520; if (t < tw(w, u(28)) + 0.2) show(ctx, t, a + 0.8 + i * 0.12, 1e9, () => { ctx.strokeStyle = D.line2; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); rrect(ctx, x - 160, y - 190, 320, 380, 24); ctx.stroke(); ctx.setLineDash([]); text(ctx, String(i + 1), x, y + 30, fS(110, 700), D.line, 'center'); });
      pop(ctx, t, tw(w, u(28)) - 0.15, x, y, () => { ctx.fillStyle = '#fff'; rrect(ctx, x - 160, y - 190, 320, 380, 24); ctx.fill(); ctx.fillStyle = c; ctx.fillRect(x - 160, y - 190, 320, 10); f(x, y - 70); text(ctx, String(i + 1), x - 140, y - 140, fS(36, 700), mix(c, '#ffffff', 0.4)); const ws = n.split(' '); const l1 = ws.length > 2 ? ws.slice(0, 2).join(' ') : ws[0], l2 = ws.length > 2 ? ws.slice(2).join(' ') : ws.slice(1).join(' ');
      text(ctx, l1, x, y + 60, fS(26, 700), D.fg, 'center'); text(ctx, l2, x, y + 94, fS(26, 700), D.fg, 'center'); text(ctx, ex, x, y + 150, fM(16, 700), D.muted, 'center'); }); });
    show(ctx, t, u(29), 1e9, () => { const y = 800; panel(ctx, 100, y, 1720, 200, { acc: D.muted }); text(ctx, 'DI SOAL LAMA (UU 11/1967)', 130, y + 46, fM(20, 700), D.muted);
      [['A', 'strategis', tw('strategis', u(29))], ['B', 'vital', tw('vital', u(29))], ['C', 'galian C', tw('C', u(29))]].forEach(([g, s, t0], i) => pop(ctx, t, t0, 400 + i * 480, y + 120, () => { const x = 400 + i * 480; ctx.fillStyle = D.bg2; rrect(ctx, x - 200, y + 70, 400, 100, 16); ctx.fill(); text(ctx, `Golongan ${g}`, x - 170, y + 132, fS(30, 700), D.fg); text(ctx, s, x + 180, y + 132, fM(20, 700), D.muted, 'right'); }));
      show(ctx, t, u(29) + 4, 1e9, () => tag(ctx, 'sudah diganti → gunakan 5 kelompok', 1300, y + 30, RED, { size: 20 })); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- open pit vs underground vs dredge
function sTambang(ctx, t) {
  scene(ctx, t, 'tambang', () => { const a = SC.tambang[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.0], [u(31) - 0.3, 760, 570, 1.1], [u(32) - 0.3, 1200, 590, 1.1], [u(33) - 0.3, 960, 560, 1.0], [u(34) - 0.3, 2200, 600, 1.15, 1.2]]);
    headline(ctx, 'Cara menambang ← kedalaman', 120, 150, 54, D.fg, t, a + 0.1);
    const gy = 380; ctx.fillStyle = '#CDBFA6'; ctx.fillRect(60, gy, 1820, 680); ctx.fillStyle = '#9BB86A'; ctx.fillRect(60, gy - 14, 1820, 14);
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(120,100,70,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); R.wavy(60, 1880, gy + 80 + i * 110, 6, 40, i).forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
    // depth ruler
    ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(90, gy); ctx.lineTo(90, 1040); ctx.stroke(); ['0', '100 m', '500 m', '1 km'].forEach((s, i) => { const y = gy + [0, 150, 400, 640][i]; ctx.beginPath(); ctx.moveTo(84, y); ctx.lineTo(100, y); ctx.stroke(); text(ctx, s, 110, y + 8, fM(16, 700), D.fg); });
    // shallow deposit + open pit benches
    const ore = '#B5532E'; ctx.fillStyle = ore; ctx.beginPath(); ctx.ellipse(520, gy + 90, 300, 70, 0, 0, 7); ctx.fill(); text(ctx, 'dangkal', 520, gy + 210, fM(20, 700), D.fg, 'center');
    const op = E.inOutCubic(clamp((t - u(31)) / 4)); if (op > 0) { ctx.fillStyle = '#F3F1EC'; ctx.beginPath(); const B_ = 4; ctx.moveTo(220, gy - 14); for (let i = 0; i < B_; i++) { const xl = 220 + (i + 1) * 60 * op, y = gy + (i + 1) * 38 * op; ctx.lineTo(xl - 20, y - 38 * op); ctx.lineTo(xl, y); } ctx.lineTo(820 - 4 * 60 * op, gy + 4 * 38 * op); for (let i = B_ - 1; i >= 0; i--) { const xr = 820 - (i + 1) * 60 * op + 60 * op, y = gy + i * 38 * op; ctx.lineTo(xr - 40, y + 38 * op); ctx.lineTo(xr - 20, y); } ctx.lineTo(820, gy - 14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8A6A3A'; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 0; i < 2; i++) { const p = ((t * 0.15 + i * 0.5) % 1); R.truck(ctx, lerp(300, 740, p), gy + 70 * op + Math.sin(p * Math.PI) * -40 * op, 34, '#E9A520'); } }
    show(ctx, t, u(31) + 0.4, 1e9, () => { tag(ctx, 'TAMBANG TERBUKA · open pit', 260, gy - 70, ore, { size: 22 }); text(ctx, 'nikel laterit · batu bara', 260, gy - 100, fM(18, 700), D.muted); });
    // deep orebody + shaft & tunnels
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(1340, gy + 560, 200, 60, 0.2, 0, 7); ctx.fill(); text(ctx, 'dalam', 1340, gy + 660, fM(20, 700), D.fg, 'center');
    const ug = clamp((t - u(32)) / 3); if (ug > 0) { drawOn(ctx, [[1100, gy - 14], [1100, gy + 560]], clamp(ug * 1.6), '#1C2A30', 18); drawOn(ctx, [[1100, gy + 420], [1360, gy + 420]], clamp(ug * 2 - 0.9), '#1C2A30', 12); drawOn(ctx, [[1100, gy + 560], [1500, gy + 560]], clamp(ug * 2 - 1), '#1C2A30', 12);
      ctx.fillStyle = '#5E6B70'; ctx.fillRect(1070, gy - 120, 60, 106); ctx.fillRect(1050, gy - 130, 100, 14); if (ug > 0.6) for (let i = 0; i < 3; i++) { const p = ((t * 0.3 + i / 3) % 1); ctx.fillStyle = '#E9A520'; ctx.fillRect(1092, lerp(gy + 540, gy - 10, p), 16, 16); } }
    show(ctx, t, u(32) + 0.4, 1e9, () => tag(ctx, 'TAMBANG BAWAH TANAH · underground', 1170, gy - 90, '#1C2A30', { size: 22 }));
    show(ctx, t, u(33), 1e9, () => { panel(ctx, 1380, 470, 480, 150, { acc: CU }); text(ctx, 'GRASBERG · PAPUA', 1410, 514, fM(20, 700), CU); text(ctx, 'terbuka → bawah tanah', 1410, 564, fS(32, 700), D.fg); text(ctx, 'bijih dangkal habis → turun', 1410, 600, fM(16, 700), D.muted); });
    // sea + dredge (world x 1880..2700)
    ctx.fillStyle = 'rgba(31,127,168,0.6)'; ctx.fillRect(1880, gy + 20, 900, 260); ctx.fillStyle = '#CDBFA6'; ctx.fillRect(1880, gy + 280, 900, 780); ctx.fillStyle = '#2A2A28'; for (let i = 0; i < 50; i++) ctx.fillRect(1900 + hash01(i, 3) * 860, gy + 290 + hash01(i, 4) * 80, 8, 6);
    const bx = 2200 + Math.sin(t * 0.5) * 30, by = gy + 20 + Math.sin(t * 1.6) * 3; ctx.fillStyle = '#C8452B'; ctx.beginPath(); ctx.moveTo(bx - 160, by - 30); ctx.lineTo(bx + 160, by - 30); ctx.lineTo(bx + 120, by + 20); ctx.lineTo(bx - 120, by + 20); ctx.fill(); ctx.fillStyle = '#E4E0D6'; ctx.fillRect(bx - 60, by - 90, 120, 60);
    ctx.strokeStyle = '#1C2A30'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(bx + 100, by - 20); ctx.lineTo(bx + 240, by + 260); ctx.stroke(); for (let i = 0; i < 6; i++) { const p = ((t * 0.5 + i / 6) % 1); ctx.fillStyle = '#5E6B70'; ctx.fillRect(lerp(bx + 240, bx + 100, p) - 8, lerp(by + 260, by - 20, p) - 8, 16, 16); }
    show(ctx, t, u(34), 1e9, () => { tag(ctx, 'KAPAL KERUK · dredge', 1980, gy - 80, '#C8452B', { size: 24 }); text(ctx, 'timah di laut dangkal Bangka', 1980, gy - 110, fM(18, 700), D.muted); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- downstreaming + impacts
function sHilir(ctx, t) {
  scene(ctx, t, 'hilir', () => { const a = SC.hilir[0]; ctx.save(); cam2(ctx, t, [[a, 960, 470, 1.08], [u(37) - 0.3, 960, 540, 1.0, 1.2]]);
    headline(ctx, 'Hilirisasi', 120, 150, 60, ACC, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'downstreaming', 440, 150, fF(40), D.muted));
    const st = [['bijih', (x, y) => R.ore(ctx, x, y, 90, '#8E8E86', '#9BC9B0'), a + 0.8], ['smelter', (x, y) => R.factory(ctx, x, y, 110, '#5E6B70', t), tw('mengolah', u(35))], ['feronikel', (x, y) => { ctx.fillStyle = '#A9B0B5'; for (let i = 0; i < 3; i++) { rrect(ctx, x - 50 + i * 8, y - 10 - i * 18, 90, 26, 6); ctx.fill(); } }, tw('feronikel', u(36))], ['nikel matte', (x, y) => { ctx.fillStyle = '#6E767B'; rrect(ctx, x - 45, y - 40, 90, 70, 10); ctx.fill(); }, tw('matte', u(36))], ['bahan baterai', (x, y) => R.battery(ctx, x, y, 90, NI, 0.9), tw('baterai', u(36))]];
    st.forEach(([s, f, t0], i) => { const x = 220 + i * 370, y = 320; pop(ctx, t, t0, x, y, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 90, 0, 7); ctx.fill(); f(x, y); }); show(ctx, t, t0, 1e9, () => text(ctx, s, x, y + 130, fS(26, 700), D.fg, 'center'));
      if (i && t > t0) flow(ctx, [[x - 280, y], [x - 100, y]], t, ACC, { n: 3, r: 6 }); const hv = [0.08, 0.2, 0.4, 0.6, 1][i]; const kh = E.outCubic(clamp((t - t0) / 1)); ctx.fillStyle = mix(ACC, '#ffffff', 0.4 - i * 0.08); rrect(ctx, x - 40, 600 - 110 * hv * kh, 80, 110 * hv * kh, 6); ctx.fill(); });
    show(ctx, t, tw('nilai', u(35)), 1e9, () => { ctx.strokeStyle = D.line2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(140, 602); ctx.lineTo(1780, 602); ctx.stroke(); tag(ctx, 'nilai tambah ↑ · dinikmati di dalam negeri', 140, 640, ACC, { size: 22 }); });
    // impacts
    const ky = 720; show(ctx, t, u(37), 1e9, () => { text(ctx, 'MASALAH', 140, ky + 10, fM(22, 700), RED);
      const P = [['hutan dibuka', tw('hutan', u(37)), (x, y) => { R.tree(ctx, x - 40, y + 20, 70, '#3E8B4E', 1); ctx.fillStyle = '#8C6A44'; ctx.fillRect(x + 20, y + 2, 20, 18); ctx.fillRect(x + 60, y + 4, 18, 16); }], ['lumpur ke laut', tw('lumpur', u(37)), (x, y) => { ctx.fillStyle = '#5FA8CF'; rrect(ctx, x - 80, y - 30, 160, 60, 12); ctx.fill(); ctx.fillStyle = '#A3743F'; ctx.beginPath(); ctx.ellipse(x - 60, y, 30 + 40 * ((t * 0.3) % 1), 22, 0, 0, 7); ctx.fill(); }], ['kolong', tw('kolong', u(37)), (x, y) => { ctx.fillStyle = '#C9B48A'; rrect(ctx, x - 80, y - 40, 160, 80, 16); ctx.fill(); ctx.fillStyle = '#3FA6A0'; ctx.beginPath(); ctx.ellipse(x, y, 60, 28, 0, 0, 7); ctx.fill(); }]];
      P.forEach(([s, t0, f], i) => { const x = 340 + i * 450, y = ky + 140; pop(ctx, t, t0, x, y, () => { ctx.fillStyle = '#fff'; rrect(ctx, x - 200, y - 90, 400, 200, 20); ctx.fill(); ctx.fillStyle = RED; ctx.fillRect(x - 200, y - 90, 400, 8); f(x, y - 10); text(ctx, s, x, y + 86, fS(26, 700), D.fg, 'center'); }); }); });
    show(ctx, t, u(38), 1e9, () => { const x = 1700, y = ky + 140; panel(ctx, 1500, ky + 50, 380, 200, { acc: GRN_ }); const g = clamp((t - u(38)) / 3); ctx.fillStyle = '#C9B48A'; rrect(ctx, x - 150, y + 10, 300, 30, 10); ctx.fill(); for (let i = 0; i < 4; i++) R.tree(ctx, x - 110 + i * 74, y + 14, 70 * g, '#2E8A5C', g); text(ctx, 'REKLAMASI · wajib', x, y + 86, fS(26, 700), GRN_, 'center'); });
    ctx.restore(); });
}
const GRN_ = '#2E8A5C';
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[121.37, -2.55, 12, -130, 32], [121.38, -2.52, 16, -160, 38], [121.36, -2.56, 10, -100, 28]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-03', title: 'Bahan Tambang Mineral Indonesia', sub: 'magmatik · hidrotermal · laterit · plaser', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 2 · Mineral dan energi fosil', next: 'B03-04 · Batu Bara, Minyak, dan Gas Bumi',
  gl: (t) => ['hook', 'bangka'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['def', 5], ['empat', 6], ['mag', 7], ['hidro', 10], ['lat', 15], ['plaser', 22], ['bangka', 24], ['uu', 27], ['tambang', 30], ['hilir', 35], ['soal', 39], ['jebakan', 44], ['ringkas', 50], ['outro', 52]],
  TERMS: [['Bahan tambang mineral', 'mineral deposit', '', 5], ['Hidrotermal', 'hydrothermal', '', 10], ['Urat', 'vein', '', 12], ['Laterit', 'lateritic weathering', '', 15], ['Plaser', 'placer', '', 22], ['Tambang terbuka', 'open pit', '', 31], ['Tambang bawah tanah', 'underground mining', '', 32], ['Hilirisasi', 'downstreaming', '', 35]],
  soal: {
    q: 'Timah di Bangka Belitung banyak ditambang dari endapan di lembah sungai purba dan dasar laut dangkal. Endapan ini terbentuk melalui proses …',
    opts: ['magmatik', 'hidrotermal', 'pelapukan laterit', 'plaser', 'metamorfisme kontak'], ans: 3,
    ansT: () => u(43),
    steps: () => [[u(40), 'lembah sungai & dasar laut = tempat endap', 1, 32], [u(41), 'erosi → angkut → endap = plaser', 3, 32]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(45), 'Laterit = plaser', 'Laterit terbentuk di tempat · plaser diangkut air dulu', u(46)], [u(48), 'Jenis mineral menentukan cara menambang', 'Kedalaman & bentuk endapan yang menentukan', u(49)]] },
  ringkas: { items: () => [[tw('magmatik', u(51)), 'Magmatik · hidrotermal · laterit · plaser'], [tw('bauksit', u(51)), 'Nikel & bauksit = laterit, iklim tropis basah'], [tw('timah', u(51)), 'Timah Bangka = endapan plaser'], [tw('hilirisasi', u(51)), 'Hilirisasi = olah di dalam negeri, nilai tambah']] },
  scenes: { hero: sHero, hook: sHook, def: sDef, empat: sEmpat, mag: sMag, hidro: sHidro, lat: sLat, plaser: sPlaser, bangka: sBangka, uu: sUU, tambang: sTambang, hilir: sHilir },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('soroako'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.8, sunEl: 38, sunAz: 120, sea: 0, fogNear: 16, fogFar: 70 });
    const Bd = await EA.loadEarth('bangka'); for (let i = 0; i < Bd.dem.length; i++) if (Bd.dem[i] < 1) Bd.dem[i] = -4; B = EA.earthSet(Bd, { exag: 4, sunEl: 38, sunAz: 120, sea: 0, fogNear: 14, fogFar: 60 }); EA.waterTex(B, 60);
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
