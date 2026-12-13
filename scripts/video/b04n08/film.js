// B04-08 · Pencemaran Udara dan ISPU · OSNGEO.id — Bab 4 (kit4): London 1952, pencemar utama & ukuran PM, ozon baik vs buruk, ISPU & parameter kritis, lima kategori, inversi suhu di Cekungan Bandung (3-D), smog klasik vs fotokimia, faktor cuaca & kabut asap lintas batas.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 327.1;
const ACC = '#4A6A8A', RED = '#C8452B', GRN = '#2F8A55', DARK = '#1C2A30', SUN = '#E9A520', FOG = '#C9B27A', SMOKE = '#6E6A62', UV = '#7A4FB0';
let S = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
const puff = (ctx, x, y, r, col, a = 0.5) => { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); };
// ISPU categories (Indonesia): baik hijau, sedang biru, tidak sehat kuning, sangat tidak sehat merah, berbahaya hitam
const CAT = [['BAIK', '0–50', 0, 50, '#2F9E4F'], ['SEDANG', '51–100', 51, 100, '#2F6FB5'], ['TIDAK SEHAT', '101–200', 101, 200, '#E2B21C'], ['SANGAT TIDAK SEHAT', '201–300', 201, 300, '#C8452B'], ['BERBAHAYA', '> 300', 301, 400, '#1C1C1C']];
// ---------------------------------------------------------------- hook: London, Desember 1952
function skyline(ctx, y, col) { ctx.fillStyle = col; const B = [[0, 160], [90, 230], [170, 190], [260, 300], [330, 210], [420, 250], [520, 180], [600, 420], [640, 420], [680, 200], [780, 260], [880, 170], [960, 240], [1080, 200], [1180, 280], [1280, 190], [1380, 230], [1480, 170], [1600, 260], [1700, 200], [1820, 240], [1920, 180]];
  ctx.beginPath(); ctx.moveTo(0, y); B.forEach(([x, h], i) => { const nx = B[i + 1] ? B[i + 1][0] : W; ctx.lineTo(x, y - h); ctx.lineTo(nx, y - h); }); ctx.lineTo(W, y); ctx.fill();
  // clock tower spire
  ctx.beginPath(); ctx.moveTo(596, y - 420); ctx.lineTo(620, y - 500); ctx.lineTo(644, y - 420); ctx.fill(); ctx.fillStyle = 'rgba(255,230,160,0.35)'; ctx.beginPath(); ctx.arc(620, y - 380, 16, 0, 7); ctx.fill();
  for (const [x, h] of [[300, 300], [1200, 280]]) { ctx.fillStyle = col; ctx.fillRect(x, y - h - 90, 18, 90); }
}
function bus(ctx, x, y, s) { ctx.save(); ctx.fillStyle = '#7A2A22'; rrect(ctx, x - s * 0.5, y - s * 0.55, s, s * 0.5, s * 0.04); ctx.fill(); ctx.fillStyle = 'rgba(255,225,150,0.55)'; for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) ctx.fillRect(x - s * 0.45 + c * s * 0.15, y - s * 0.5 + r * s * 0.22, s * 0.11, s * 0.13); ctx.fillStyle = '#222'; for (const dx of [-0.32, 0.32]) { ctx.beginPath(); ctx.arc(x + dx * s, y - s * 0.04, s * 0.07, 0, 7); ctx.fill(); } puff(ctx, x + s * 0.52, y - s * 0.3, s * 0.12, 'rgba(255,220,120,1)', 0.8); ctx.restore(); }
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5E5438'); g.addColorStop(1, '#8A7A4E'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    skyline(ctx, 820, '#3A3426'); ctx.fillStyle = '#2E2A20'; ctx.fillRect(0, 820, W, 260);
    // lampposts
    for (let i = 0; i < 5; i++) { const x = 200 + i * 400; ctx.fillStyle = '#1E1C16'; ctx.fillRect(x - 4, 640, 8, 190); puff(ctx, x, 640, 60, 'rgba(255,215,120,1)', 0.6); }
    // bus crawling, guided by a person with a torch
    const bx = lerp(-200, 900, clamp((t - u(1) + 1) / 14)); show(ctx, t, u(1) - 0.5, 1e9, () => { bus(ctx, bx, 880, 260); const px = bx + 240; I.person(ctx, px, 850, 70, '#1E1C16', { walk: t * 3 }); ctx.fillStyle = '#1E1C16'; ctx.fillRect(px + 18, 800, 5, 34); puff(ctx, px + 20, 796, 34, 'rgba(255,170,60,1)', 0.9 + 0.1 * Math.sin(t * 20)); });
    // the fog: drifting yellow layers
    for (let i = 0; i < 9; i++) { const yy = 260 + i * 90, ph = t * (8 + i * 2) + hash01(i) * 900; ctx.save(); ctx.globalAlpha = 0.16 + 0.04 * (i % 3); ctx.fillStyle = FOG; ctx.beginPath(); ctx.moveTo(0, yy); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, yy + 18 * Math.sin((x + ph) * 0.006)); ctx.lineTo(W, yy + 90); ctx.lineTo(0, yy + 90); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = 'rgba(201,178,122,0.28)'; ctx.fillRect(0, 0, W, H);
    cap(ctx, t, a + 0.2, 'LONDON · DESEMBER 1952', 'Kabut kuning lima hari');
    show(ctx, t, tw('lima', u(0)), 1e9, () => { const x0 = W - 520, y0 = 110; panel(ctx, x0, y0, 456, 120, { acc: FOG }); text(ctx, 'DURASI', x0 + 28, y0 + 42, fM(18, 700), '#8A6A20'); text(ctx, '5 hari', x0 + 28, y0 + 96, fS(44, 700), D.fg); });
    show(ctx, t, tw('meninggal', u(1)), 1e9, () => { const x0 = W - 520, y0 = 250; panel(ctx, x0, y0, 456, 120, { acc: RED }); text(ctx, 'KORBAN', x0 + 28, y0 + 42, fM(18, 700), RED); text(ctx, 'ribuan jiwa', x0 + 28, y0 + 96, fS(44, 700), D.fg); });
    show(ctx, t, u(2), 1e9, () => { const x0 = W - 520, y0 = 390; panel(ctx, x0, y0, 456, 120, { acc: SMOKE }); text(ctx, 'ASAP BATU BARA', x0 + 28, y0 + 42, fM(18, 700), SMOKE); text(ctx, 'ada setiap hari', x0 + 28, y0 + 96, fS(40, 700), D.fg); });
    show(ctx, t, u(3), 1e9, () => pill(ctx, 'kenapa tiba-tiba mematikan?', 420, 300, RED, 34));
  });
}
// ---------------------------------------------------------------- pollutants & PM size
const POL = [['PM2,5 · PM10', 'kendaraan · pembangkit · industri · kebakaran', '#6E6A62', 7], ['SO₂ · sulfur dioksida', 'batu bara · gunung api → hujan asam', '#B08A1C', 9], ['NOₓ · nitrogen oksida', 'kendaraan bermotor', '#B0562A', 10], ['CO · karbon monoksida', 'pembakaran tak sempurna · ikat hemoglobin', RED, 11]];
function sPencemar(ctx, t) {
  scene(ctx, t, 'pencemar', () => { const a = SC.pencemar[0];
    headline(ctx, 'Pencemar udara utama', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 800, h = 680; show(ctx, t, u(7) - 0.2, 1e9, () => { panel(ctx, x0, y0, w, h, {}); text(ctx, 'UKURAN PARTIKEL', x0 + 30, y0 + 50, fM(18, 700), ACC);
      // hair cross-section (70 µm) as a big arc, PM10 and PM2.5 to scale
      const sc = 7.2, cx = x0 + 300, cy = y0 + 390; ctx.fillStyle = '#E8D7BC'; ctx.beginPath(); ctx.arc(cx, cy, 35 * sc, 0, 7); ctx.fill(); text(ctx, 'rambut ± 70 µm', cx, cy - 35 * sc - 16, fS(24, 700), '#8A6A48', 'center');
      pop(ctx, t, u(7) + 0.6, cx + 120, cy + 40, () => { ctx.fillStyle = SMOKE; ctx.beginPath(); ctx.arc(cx + 120, cy + 40, 5 * sc, 0, 7); ctx.fill(); text(ctx, 'PM10', cx + 120, cy + 40 + 5 * sc + 30, fS(24, 700), D.fg, 'center'); });
      pop(ctx, t, tw('dua', u(8)), cx - 80, cy + 60, () => { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(cx - 80, cy + 60, 1.25 * sc, 0, 7); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx - 80, cy + 60, 22, 0, 7); ctx.stroke(); text(ctx, 'PM2,5', cx - 80, cy + 120, fS(24, 700), RED, 'center'); });
      show(ctx, t, tw('paru-paru', u(8)), 1e9, () => { const lx = x0 + 660, ly = y0 + 300; ctx.fillStyle = '#E79A8E'; ctx.beginPath(); ctx.ellipse(lx - 40, ly, 36, 70, -0.15, 0, 7); ctx.ellipse(lx + 40, ly, 36, 70, 0.15, 0, 7); ctx.fill(); ctx.strokeStyle = '#B5574A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lx, ly - 110); ctx.lineTo(lx, ly - 40); ctx.stroke(); text(ctx, 'paru-paru', lx, ly + 110, fS(24, 700), D.fg, 'center'); });
      show(ctx, t, tw('darah.', u(8)), 1e9, () => pill(ctx, 'sampai aliran darah', x0 + 640, y0 + 520, RED, 24)); });
    POL.forEach(([h1, s, col, k], i) => show(ctx, t, u(k) - 0.1, 1e9, () => { const x1 = 980, y1 = 260 + i * 172; panel(ctx, x1, y1, 800, 156, { acc: col }); text(ctx, h1, x1 + 30, y1 + 64, fS(36, 700), D.fg); text(ctx, s, x1 + 30, y1 + 112, fS(24, 700), D.muted);
      if (i === 0) { R.car(ctx, x1 + 620, y1 + 70, 60, '#5E6B70'); R.factory(ctx, x1 + 720, y1 + 60, 70, '#5E6B70', t); }
      if (i === 1) for (let j = 0; j < 5; j++) { const ph = (t * 0.6 + j * 0.2) % 1; I.drop(ctx, x1 + 640 + j * 26, y1 + 30 + ph * 90, 16, '#B08A1C'); }
      if (i === 2) R.car(ctx, x1 + 680, y1 + 76, 70, '#B0562A');
      if (i === 3) { ctx.fillStyle = RED; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(x1 + 640 + j * 50, y1 + 78, 20, 12, 0, 0, 7); ctx.fill(); } text(ctx, 'Hb', x1 + 690, y1 + 130, fM(16, 700), RED, 'center'); } }));
  });
}
// ---------------------------------------------------------------- ozone: good up there, bad down here
function sOzon(ctx, t) {
  scene(ctx, t, 'ozon', () => { const a = SC.ozon[0];
    headline(ctx, 'Ozon: baik atau buruk?', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1000, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#1E2E54'); g.addColorStop(0.5, '#5C86B8'); g.addColorStop(1, '#BFD8EA'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = '#7FA05A'; ctx.fillRect(x0, y0 + h - 70, w, 70);
    // ozone layer band
    const oy = y0 + 170; ctx.fillStyle = 'rgba(120,200,210,0.55)'; ctx.fillRect(x0, oy - 30, w, 60); text(ctx, 'LAPISAN OZON · STRATOSFER', x0 + 30, oy + 8, fM(18, 700), '#fff');
    show(ctx, t, u(13), 1e9, () => { for (let i = 0; i < 6; i++) { const x = x0 + 120 + i * 150, ph = (t * 0.8 + i * 0.17) % 1; const yy = y0 + ph * 150; ctx.strokeStyle = UV; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k < 8; k++) ctx.lineTo(x + (k % 2 ? 10 : -10), Math.min(yy + k * 12, oy - 30)); ctx.stroke(); } tag(ctx, 'UV tertahan', x0 + 700, y0 + 60, UV, { size: 20 }); });
    // surface: cars + sun → O3
    show(ctx, t, u(14), 1e9, () => { R.sun(ctx, x0 + 860, y0 + 330, 90, SUN, t); for (let i = 0; i < 4; i++) R.car(ctx, x0 + 120 + i * 170 + ((t * 40) % 170), y0 + h - 70, 70, ['#5E6B70', '#B0562A', '#2F6FB5', '#5E6B70'][i]); for (let i = 0; i < 16; i++) { const ph = (t * 0.2 + hash01(i)) % 1; puff(ctx, x0 + 80 + hash01(i, 2) * (w - 160), y0 + h - 90 - ph * 200, 40, 'rgba(170,150,110,1)', 0.35 * (1 - ph)); } tag(ctx, 'O₃ permukaan', x0 + 60, y0 + h - 160, RED, { size: 22 }); });
    ctx.restore();
    show(ctx, t, u(13), 1e9, () => { const x1 = 1180, y1 = 260; panel(ctx, x1, y1, 600, 280, { acc: GRN }); text(ctx, 'OZON STRATOSFER', x1 + 30, y1 + 50, fM(18, 700), GRN); text(ctx, 'baik', x1 + 30, y1 + 130, fS(60, 700), GRN); text(ctx, 'melindungi dari ultraviolet', x1 + 30, y1 + 200, fS(28, 700), D.fg); I.shield(ctx, x1 + 500, y1 + 120, 100, GRN); });
    show(ctx, t, u(14), 1e9, () => { const x1 = 1180, y1 = 570; panel(ctx, x1, y1, 600, 370, { acc: RED }); text(ctx, 'OZON PERMUKAAN', x1 + 30, y1 + 50, fM(18, 700), RED); text(ctx, 'pencemar', x1 + 30, y1 + 130, fS(60, 700), RED); show(ctx, t, tw('hidrokarbon', u(14)), 1e9, () => text(ctx, 'NOₓ + hidrokarbon + matahari', x1 + 30, y1 + 200, fS(28, 700), D.fg)); show(ctx, t, tw('mengiritasi', u(14)), 1e9, () => text(ctx, 'iritasi mata & paru-paru', x1 + 30, y1 + 250, fS(28, 700), D.muted)); show(ctx, t, tw('mengiritasi', u(14)) + 0.6, 1e9, () => pill(ctx, 'zat sama · lokasi beda', x1 + 300, y1 + 320, ACC, 26)); });
  });
}
// ---------------------------------------------------------------- ISPU & critical parameter
const PAR = [['PM2,5', 95], ['PM10', 70], ['SO₂', 22], ['NO₂', 41], ['CO', 15], ['O₃', 58], ['HC', 12]];
function sIspu(ctx, t) {
  scene(ctx, t, 'ispu', () => { const a = SC.ispu[0];
    headline(ctx, 'ISPU', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(air', u(15)), 1e9, () => text(ctx, 'air quality index', 300, 150, fF(36), ACC));
    show(ctx, t, tw('Indeks', u(15)), 1e9, () => { panel(ctx, 140, 220, 1640, 110, { acc: ACC }); text(ctx, 'Indeks Standar Pencemar Udara', 170, 292, fS(40, 700), D.fg); show(ctx, t, tw('tanpa', u(16)), 1e9, () => pill(ctx, 'angka tanpa satuan', 1580, 280, ACC, 26)); });
    const x0 = 140, y0 = 360, w = 1640, h = 580; show(ctx, t, tw('parameter,', u(16)), 1e9, () => { panel(ctx, x0, y0, w, h, {}); text(ctx, 'INDEKS PER PARAMETER', x0 + 30, y0 + 50, fM(18, 700), ACC);
      const bw = 150, gap = 70, base = y0 + 500, sc = 3.4; const crit = pe(t, u(18), 0.6);
      PAR.forEach(([nm, v], i) => { const x = x0 + 110 + i * (bw + gap); const k = pe(t, tw('parameter,', u(16)) + 0.6 + i * 0.5, 0.6); const isMax = i === 0; const col = isMax && crit > 0 ? `rgb(${lerp(74, 200, crit)},${lerp(106, 69, crit)},${lerp(138, 43, crit)})` : '#8FA6BC';
        ctx.fillStyle = col; const hh = v * sc * pe(t, u(17), 1.0); ctx.fillRect(x, base - hh, bw, hh); text(ctx, nm, x + bw / 2, base + 40, fS(28, 700), D.fg, 'center'); ctx.save(); ctx.globalAlpha *= k; ctx.restore();
        show(ctx, t, u(17) + 0.4, 1e9, () => text(ctx, String(v), x + bw / 2, base - hh - 14, fS(30, 700), isMax && crit > 0 ? RED : D.fg, 'center')); });
      show(ctx, t, u(18), 1e9, () => { const x = x0 + 110; ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(x - 20, base - 95 * sc - 50); ctx.lineTo(x0 + w - 40, base - 95 * sc - 50); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'ISPU = 95', x0 + w - 60, base - 95 * sc - 80, RED, { size: 26, align: 'right' }); });
      show(ctx, t, tw('kritis.', u(18)), 1e9, () => { const x = x0 + 110 + 75; pill(ctx, 'parameter kritis', x + 130, base - 95 * sc - 130, RED, 24); }); });
  });
}
// ---------------------------------------------------------------- five categories
function sKategori(ctx, t) {
  scene(ctx, t, 'kategori', () => { const a = SC.kategori[0];
    headline(ctx, 'Lima kategori ISPU', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 300, w = 1640, sc = w / 400;
    CAT.forEach(([nm, rg, lo, hi, col], i) => show(ctx, t, u(20 + i) - 0.1, 1e9, (k) => { const xa = x0 + (i ? lo - 1 : 0) * sc, xb = x0 + hi * sc; ctx.fillStyle = col; ctx.fillRect(xa, y0, (xb - xa) * k, 90); text(ctx, rg, xa + 16, y0 + 140, fS(30, 700), D.fg);
      const cy = 560 + (i % 2) * 0; const cw = 300, cx = x0 + i * 335; panel(ctx, cx, 520, cw, 300, { acc: col }); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + 60, 600, 34, 0, 7); ctx.fill(); text(ctx, ['☺', '◡', '!', '!!', '☠'][i], cx + 60, 612, fS(30, 700), '#fff', 'center');
      const L = nm.split(' '); const lines = L.length > 2 ? [L.slice(0, 2).join(' '), L.slice(2).join(' ')] : [nm]; lines.forEach((ln, j) => text(ctx, ln, cx + 24, 690 + j * 44, fS(32, 700), i === 4 ? D.fg : col)); text(ctx, rg, cx + 24, 790, fM(22, 700), D.muted); }));
    show(ctx, t, u(19) + 0.3, 1e9, () => { for (const v of [0, 100, 200, 300, 400]) { const x = x0 + v * sc; ctx.fillStyle = D.muted; ctx.fillRect(x - 1, y0 - 20, 2, 20); text(ctx, v === 400 ? '' : String(v), x, y0 - 30, fM(18, 700), D.muted, 'center'); } });
    show(ctx, t, u(22) + 0.6, 1e9, () => { const x = x0 + 100.5 * sc; ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y0 - 10); ctx.lineTo(x, y0 + 100); ctx.stroke(); tag(ctx, '> 100 = tidak sehat', x + 12, y0 + 200, RED, { size: 22 }); });
  });
}
// ---------------------------------------------------------------- temperature inversion: Cekungan Bandung (3-D)
const BDG = [107.61, -6.93];
function sInversi(ctx, t) {
  scene(ctx, t, 'inversi', () => { const a = SC.inversi[0], b = SC.inversi[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, BDG[0], BDG[1], 0, lerp(70, 52, k), lerp(-160, -125, k), lerp(40, 30, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'CEKUNGAN BANDUNG · JAWA BARAT', 'Inversi suhu');
    const [cx, cy, ok] = scr(BDG[0], BDG[1], 0.05); const inv = pe(t, u(27), 1.2);
    if (ok) {
      // city smoke: rises freely before the inversion, pools under the lid after it
      const lid = cy - 150; const n = 40;
      for (let i = 0; i < n; i++) { const ph = (t * 0.18 + hash01(i)) % 1; const sx = cx + (hash01(i, 2) - 0.5) * 520; const free = cy - ph * 520, trap = cy - Math.min(ph * 520, 130 + 20 * Math.sin(t + i)); const yy = lerp(free, trap, inv); const sp = (hash01(i, 3) - 0.5) * 160 * inv * ph; puff(ctx, sx + sp, yy, 46 + ph * 40, 'rgba(150,135,110,1)', (0.45 + 0.3 * inv) * (1 - ph * (1 - inv) * 0.9)); }
      show(ctx, t, u(28), 1e9, () => { ctx.strokeStyle = SUN; ctx.lineWidth = 6; ctx.setLineDash([22, 12]); ctx.beginPath(); ctx.moveTo(cx - 420, lid); ctx.quadraticCurveTo(cx, lid - 40, cx + 420, lid); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'lapisan hangat = tutup panci', cx - 200, lid - 70, '#B07A10', { size: 22 }); });
      show(ctx, t, tw('cekungan', u(30)), 1e9, () => tag(ctx, 'kota di cekungan', cx - 120, cy + 70, ACC, { size: 22 }));
    }
    // temperature profile
    show(ctx, t, u(26), 1e9, () => { const x0 = W - 560, y0 = 270, w = 500, h = 470; panel(ctx, x0, y0, w, h, { acc: inv > 0.5 ? RED : ACC }); text(ctx, 'PROFIL SUHU', x0 + 28, y0 + 44, fM(18, 700), ACC);
      const gx = x0 + 70, gy = y0 + 80, gw = 380, gh = 320; ctx.strokeStyle = D.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke(); text(ctx, 'tinggi', gx - 10, gy - 8, fM(16, 700), D.muted); text(ctx, 'suhu →', gx + gw, gy + gh + 30, fM(16, 700), D.muted, 'right');
      const norm = [[gx + gw * 0.9, gy + gh], [gx + gw * 0.15, gy]]; const invP = [[gx + gw * 0.45, gy + gh], [gx + gw * 0.8, gy + gh * 0.6], [gx + gw * 0.15, gy]];
      ctx.save(); ctx.globalAlpha *= 1 - 0.65 * inv; drawOn(ctx, norm, pe(t, u(26), 1.2), ACC, 5); ctx.restore(); text(ctx, 'normal', gx + gw * 0.62, gy + gh * 0.3, fS(22, 700), ACC);
      if (inv > 0) { drawOn(ctx, invP, inv, RED, 6); show(ctx, t, u(27) + 0.8, 1e9, () => { ctx.fillStyle = 'rgba(233,165,32,0.18)'; ctx.fillRect(gx + 2, gy + gh * 0.45, gw, gh * 0.3); text(ctx, 'inversi', gx + gw * 0.82, gy + gh * 0.58, fS(22, 700), RED); }); }
      text(ctx, inv > 0.5 ? 'hangat di atas dingin' : 'makin tinggi makin dingin', x0 + 28, y0 + h - 22, fS(24, 700), inv > 0.5 ? RED : D.fg); });
    show(ctx, t, u(29), 1e9, () => { const x0 = W - 560, y0 = 760; panel(ctx, x0, y0, 500, 120, { acc: RED }); text(ctx, 'asap terperangkap', x0 + 28, y0 + 74, fS(34, 700), RED); });
    show(ctx, t, u(30), 1e9, () => pill(ctx, 'pagi cerah & tenang', W - 310, 950, ACC, 26));
  }, { bg: false });
}
// ---------------------------------------------------------------- classic vs photochemical smog
function smogPanel(ctx, t, x0, y0, w, h, kind) { panel(ctx, x0, y0, w, h, { acc: kind ? SUN : SMOKE }); ctx.save(); rrect(ctx, x0 + 24, y0 + 120, w - 48, 360, 10); ctx.clip();
  const g = ctx.createLinearGradient(0, y0 + 120, 0, y0 + 480); if (kind) { g.addColorStop(0, '#E9C27A'); g.addColorStop(1, '#C48A4A'); } else { g.addColorStop(0, '#8A8270'); g.addColorStop(1, '#B9AE8A'); } ctx.fillStyle = g; ctx.fillRect(x0, y0 + 120, w, 360);
  ctx.fillStyle = kind ? '#7A5A3A' : '#3A3426'; for (let i = 0; i < 8; i++) { const bh = 60 + hash01(i, kind + 3) * 120; ctx.fillRect(x0 + 40 + i * 92, y0 + 480 - bh, 70, bh); }
  if (kind) { R.sun(ctx, x0 + w - 120, y0 + 200, 90, SUN, t); for (let i = 0; i < 5; i++) R.car(ctx, x0 + 80 + ((i * 160 + t * 60) % (w - 100)), y0 + 470, 60, '#5E6B70'); }
  else { for (let i = 0; i < 4; i++) { const x = x0 + 120 + i * 180; ctx.fillStyle = '#2A2620'; ctx.fillRect(x, y0 + 280, 22, 200); for (let j = 0; j < 4; j++) { const ph = (t * 0.3 + j * 0.25 + i * 0.1) % 1; puff(ctx, x + 11 + ph * 40, y0 + 270 - ph * 120, 30 + ph * 30, 'rgba(60,56,50,1)', 0.7 * (1 - ph)); } } }
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = kind ? '#D9A85A' : FOG; ctx.fillRect(x0, y0 + 150 + i * 60 + 8 * Math.sin(t + i), w, 34); ctx.restore(); }
  ctx.restore(); }
function sSmog(ctx, t) {
  scene(ctx, t, 'smog', () => { const a = SC.smog[0];
    headline(ctx, 'Dua jenis smog', 140, 150, 60, D.fg, t, a + 0.1);
    const w = 800, y0 = 260, h = 680;
    show(ctx, t, u(32) - 0.3, 1e9, () => { smogPanel(ctx, t, 140, y0, w, h, 0); text(ctx, 'SMOG KLASIK', 170, y0 + 56, fS(40, 700), DARK); text(ctx, 'London 1952', 170, y0 + 100, fF(28), ACC); show(ctx, t, tw('inversi,', u(32)), 1e9, () => { ctx.strokeStyle = SUN; ctx.lineWidth = 5; ctx.setLineDash([18, 10]); ctx.beginPath(); ctx.moveTo(164, y0 + 170); ctx.lineTo(140 + w - 24, y0 + 170); ctx.stroke(); ctx.setLineDash([]); });
      show(ctx, t, u(34), 1e9, () => { text(ctx, 'asap batu bara + kabut', 170, y0 + 560, fS(34, 700), D.fg); text(ctx, 'SO₂ · partikel · musim dingin', 170, y0 + 610, fM(20, 700), D.muted); }); });
    show(ctx, t, u(33), 1e9, () => { const x1 = 980; smogPanel(ctx, t, x1, y0, w, h, 1); text(ctx, 'SMOG FOTOKIMIA', x1 + 30, y0 + 56, fS(40, 700), DARK); text(ctx, 'photochemical smog · Los Angeles', x1 + 30, y0 + 100, fF(28), ACC);
      show(ctx, t, u(35), 1e9, () => { text(ctx, 'kendaraan + matahari', x1 + 30, y0 + 560, fS(34, 700), D.fg); text(ctx, 'NOₓ + hidrokarbon → O₃ · siang terik', x1 + 30, y0 + 610, fM(20, 700), D.muted); }); });
  });
}
// ---------------------------------------------------------------- other factors & transboundary haze
const MEXT = [94, 120, -6, 8];
function sFaktor(ctx, t) {
  scene(ctx, t, 'faktor', () => { const a = SC.faktor[0];
    headline(ctx, 'Faktor cuaca lain', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(37), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 560, 320, { acc: ACC }); text(ctx, 'ANGIN LEMAH', x0 + 30, y0 + 50, fM(18, 700), ACC); for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#9DB2C6'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = 0; x <= 180; x += 10) ctx.lineTo(x0 + 60 + x, y0 + 110 + i * 34 + 4 * Math.sin(x * 0.05 + t)); ctx.stroke(); } for (let i = 0; i < 8; i++) puff(ctx, x0 + 330 + hash01(i) * 160, y0 + 110 + hash01(i, 2) * 110, 34, 'rgba(120,110,95,1)', 0.55); text(ctx, 'pencemar tidak tersebar', x0 + 30, y0 + 280, fS(28, 700), D.fg); });
    show(ctx, t, u(38), 1e9, () => { const x0 = 140, y0 = 610; panel(ctx, x0, y0, 560, 330, { acc: '#2F6FB5' }); text(ctx, 'HUJAN', x0 + 30, y0 + 50, fM(18, 700), '#2F6FB5'); for (let i = 0; i < 14; i++) { const ph = (t * 1.2 + hash01(i)) % 1; I.drop(ctx, x0 + 50 + hash01(i, 3) * 460, y0 + 80 + ph * 120, 16, '#2F6FB5'); } text(ctx, 'mencuci pencemar dari udara', x0 + 30, y0 + 250, fS(28, 700), D.fg); show(ctx, t, tw('kemarau.', u(38)), 1e9, () => text(ctx, 'Jakarta: lebih buruk saat kemarau', x0 + 30, y0 + 296, fS(24, 700), RED)); });
    show(ctx, t, u(39), 1e9, () => { const x0 = 740, y0 = 260, w = 1040, h = 680; panel(ctx, x0, y0, w, h, { acc: RED }); text(ctx, 'KABUT ASAP LINTAS BATAS', x0 + 30, y0 + 50, fM(18, 700), RED); text(ctx, 'transboundary haze', x0 + w - 30, y0 + 50, fF(26), RED, 'right');
      const mx = x0 + 24, my = y0 + 80, mw = w - 48, mh = mw * (MEXT[3] - MEXT[2]) / (MEXT[1] - MEXT[0]); const pr = G.mapProj({ x: mx, y: my, w: mw, h: mh }, MEXT);
      ctx.save(); rrect(ctx, mx, my, mw, mh, 10); ctx.clip(); ctx.fillStyle = '#C9DDE8'; ctx.fillRect(mx, my, mw, mh); ctx.beginPath(); for (const r of IND) { r.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); } ctx.fillStyle = '#EFE5CF'; ctx.fill(); ctx.strokeStyle = '#B9A27A'; ctx.lineWidth = 1.4; ctx.stroke();
        // fires and haze plume drifting NE toward Singapore / Malaysia
        const FIRE = [[103.5, -2.6], [104.6, -3.2], [102.5, -1.6], [113.8, -2.2], [114.6, -2.9], [111.5, -1.2]]; const p = pe(t, u(39) + 0.8, 4);
        FIRE.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); for (let j = 0; j < 7; j++) { const q = clamp(p * 1.2 - j * 0.1); if (q <= 0) continue; const [tx, ty] = pr(lerp(lo, lo < 108 ? 103.8 : 108.5, q * (j / 6)), lerp(la, lo < 108 ? 1.4 : 2.8, q * (j / 6))); puff(ctx, tx, ty, 40 + j * 8, 'rgba(140,120,95,1)', 0.45); } ctx.fillStyle = '#E2551C'; ctx.beginPath(); ctx.arc(x, y, 9 + 2 * Math.sin(t * 9 + i), 0, 7); ctx.fill(); });
        ctx.restore();
      const lbl = (s, lo, la, col) => { const [x, y] = pr(lo, la); tag(ctx, s, x, y, col, { size: 20 }); };
      lbl('SUMATRA', 100.2, -1.0, '#8A6A48'); lbl('KALIMANTAN', 112.2, 0.3, '#8A6A48'); show(ctx, t, u(39) + 2.5, 1e9, () => { lbl('SINGAPURA', 104.2, 1.0, RED); lbl('MALAYSIA', 101.2, 4.2, RED); });
      show(ctx, t, u(40), 1e9, () => { panel(ctx, x0 + 30, y0 + h - 130, w - 60, 100, { acc: ACC }); text(ctx, 'ASEAN Agreement on Transboundary Haze Pollution', x0 + 60, y0 + h - 68, fS(30, 700), D.fg); }); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[107.61, -6.93, 58, -150, 34], [107.6, -6.95, 46, -120, 28], [107.62, -6.9, 64, -180, 40]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-08', title: 'Pencemaran Udara dan ISPU', sub: 'pencemar utama · ozon · ISPU & parameter kritis · inversi suhu · smog klasik & fotokimia · kabut asap lintas batas', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 3 · Pencemaran', next: 'Biomagnifikasi dan Remediasi',
  gl: (t) => ['inversi'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['pencemar', 6], ['ozon', 12], ['ispu', 15], ['kategori', 19], ['inversi', 25], ['smog', 31], ['faktor', 36], ['soal', 41], ['jebakan', 49], ['ringkas', 58], ['outro', 63]],
  TERMS: [['Partikulat halus', 'fine particulate matter', '', 7], ['ISPU', 'air quality index', '', 15], ['Parameter kritis', 'critical parameter', '', 18], ['Inversi suhu', 'temperature inversion', '', 27], ['Smog fotokimia', 'photochemical smog', '', 33], ['Kabut asap lintas batas', 'transboundary haze', '', 39]],
  soal: {
    q: 'Indeks per parameter hari ini: PM2,5 = 142 · PM10 = 88 · SO₂ = 35 · NO₂ = 52 · CO = 20 · O₃ = 61. Nilai ISPU dan kategorinya …',
    opts: ['66 · sedang', '142 · tidak sehat', '88 · sedang', '142 · sangat tidak sehat', '398 · berbahaya'], ans: 1,
    ansT: () => u(47),
    steps: () => [[u(45), 'ISPU = indeks tertinggi = 142', 0, 32], [u(46), 'Parameter kritis: PM2,5', 0, 32], [u(47), '101–200 → tidak sehat', 1, 34], [u(48), 'Anak, lansia, penderita asma: kurangi aktivitas luar', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(51), 'ISPU = rata-rata semua parameter (≈ 66, sedang)', 'ISPU = indeks tertinggi → 142, tidak sehat', u(53)], [u(55), 'Ozon selalu baik / selalu buruk', 'Stratosfer: pelindung UV · permukaan: pencemar', u(57)]] },
  ringkas: { items: () => [[u(59), 'Pencemar utama: PM2,5 · PM10 · SO₂ · NOₓ · CO · O₃ permukaan'], [u(60), 'ISPU = parameter kritis (indeks tertinggi) · > 100 tidak sehat'], [u(61), 'Inversi suhu memerangkap pencemar dekat permukaan'], [u(62), 'Smog klasik: batu bara + kabut · fotokimia: kendaraan + matahari']] },
  scenes: { hero: sHero, hook: sHook, pencemar: sPencemar, ozon: sOzon, ispu: sIspu, kategori: sKategori, inversi: sInversi, smog: sSmog, faktor: sFaktor },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('bandung'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.6, sunEl: 34, sunAz: 110, fogNear: 60, fogFar: 180, exposure: 1.05 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
