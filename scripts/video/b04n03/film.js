// B04-03 · Siklus Biogeokimia · OSNGEO.id — Bab 4 (kit4): bintil akar kacang, energi mengalir vs materi berputar, siklus gas vs sedimen, karbon, lima proses nitrogen, fosfor tanpa fase gas, sulfur & hujan asam (3-D Kawah Ijen).
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as N from './lib/energy.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 351.9;
const ACC = '#2E6FA0', SEA = '#1F7FA8', RED = '#C8452B', SUN = '#E9A520', GRN = '#2F8A55', SOIL = '#7A5A3C', DARK = '#1C2A30', CC = '#4A4A4A', NC = '#3B6FC8', PC = '#C46B2A', SC_ = '#C9A820';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26, align = 'center') => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; const x0 = align === 'center' ? x - w / 2 : x; ctx.fillStyle = col; rrect(ctx, x0, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x0 + w / 2, y + size * 0.3, fS(size, 700), '#fff', 'center'); return w; };
const qcurve = (x1, y1, cx, cy, x2, y2) => { const p = []; for (let i = 0; i <= 30; i++) { const f = i / 30; p.push([(1 - f) ** 2 * x1 + 2 * (1 - f) * f * cx + f * f * x2, (1 - f) ** 2 * y1 + 2 * (1 - f) * f * cy + f * f * y2]); } return p; };
const arc = (ctx, t, t0, pts, col, w = 6, dots = true, d = 0.9) => { const k = clamp((t - t0) / d); if (k <= 0) return; drawOn(ctx, pts, k, col, w); if (k >= 1) { const [ax, ay] = pts[pts.length - 3], [bx, by] = pts[pts.length - 1]; B.chainArrow(ctx, ax, ay, bx, by, col, w, 1); if (dots) flow(ctx, pts, t, col, { n: 3, speed: 0.45, r: 6 }); } };
const chip = (ctx, s, x, y, col, size = 30) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + 40; ctx.fillStyle = '#fff'; rrect(ctx, x - w / 2, y - size, w, size * 1.8, 12); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke(); text(ctx, s, x, y + size * 0.35, fS(size, 700), col, 'center'); };
const num = (ctx, n, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.fill(); text(ctx, String(n), x, y + 8, fM(22, 700), '#fff', 'center'); };
// ---------------------------------------------------------------- hook: legumes after rice
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    headline(ctx, 'Rahasia kacang-kacangan', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1000, 680, {}); ctx.save(); rrect(ctx, x0, y0, 1000, 680, 10); ctx.clip();
    ctx.fillStyle = '#E3EEF4'; ctx.fillRect(x0, y0, 1000, 330); ctx.fillStyle = '#8A6A48'; ctx.fillRect(x0, y0 + 330, 1000, 350);
    const ph = t < u(1) ? 0 : t < u(2) ? 1 : 2; // 0 rice, 1 legume, 2 rice again (taller)
    for (let i = 0; i < 9; i++) { const x = x0 + 80 + i * 105; if (ph === 1) { ctx.strokeStyle = GRN; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y0 + 330); ctx.lineTo(x, y0 + 210); ctx.stroke(); ctx.fillStyle = '#4F9A4E'; [[-24, 240], [24, 225], [-20, 205], [20, 190]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(x + dx, y0 + dy, 22, 12, dx > 0 ? -0.5 : 0.5, 0, 7); ctx.fill(); }); }
      else B.rice(ctx, x, y0 + 330, ph === 2 ? 220 * (0.8 + 0.2 * pe(t, u(2), 1.2)) : 170, t, ph === 2 ? 0.9 : 0.8, 2); }
    // root cross-section with nodules
    show(ctx, t, u(1) + 0.5, u(2) + 0.2, () => { const rx = x0 + 500, ry = y0 + 330; ctx.strokeStyle = '#E8D9B8'; ctx.lineWidth = 8; ctx.lineCap = 'round'; [[0, 260], [-120, 200], [130, 220], [-60, 120], [70, 140]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + dx * 0.4, ry + dy * 0.5, rx + dx, ry + dy); ctx.stroke(); });
      [[-80, 150], [90, 170], [10, 200], [-40, 90], [50, 110]].forEach(([dx, dy], i) => pop(ctx, t, u(1) + 1 + i * 0.2, rx + dx, ry + dy, () => { ctx.fillStyle = '#E79A9A'; ctx.beginPath(); ctx.arc(rx + dx, ry + dy, 16, 0, 7); ctx.fill(); })); });
    show(ctx, t, u(3), 1e9, () => { const rx = x0 + 500, ry = y0 + 330; for (let i = 0; i < 5; i++) { const ph2 = ((t * 0.5 + i / 5) % 1); const x = rx - 300 + i * 150, y = y0 + 60 + ph2 * 300; ctx.save(); ctx.globalAlpha *= Math.sin(ph2 * Math.PI); chip(ctx, 'N₂', x, y, NC, 24); ctx.restore(); } tag(ctx, 'bintil akar · Rhizobium', rx - 150, ry + 300, '#B05A5A', { size: 20 }); });
    ctx.restore();
    show(ctx, t, u(2), 1e9, () => { const x1 = 1180, y1 = 260; panel(ctx, x1, y1, 600, 400, { acc: GRN }); text(ctx, 'PADI MUSIM BERIKUTNYA', x1 + 30, y1 + 46, fM(18, 700), GRN);
      [[x1 + 120, 'tanpa kacang', 0.55, '#9AA3A6'], [x1 + 380, 'setelah kacang', 0.95, GRN]].forEach(([x, s, v, c]) => { const k = pe(t, u(2) + 0.3, 1); ctx.fillStyle = c; ctx.fillRect(x, y1 + 320 - 230 * v * k, 120, 230 * v * k); text(ctx, s, x + 60, y1 + 360, fS(24, 700), D.fg, 'center'); });
      show(ctx, t, tw('pupuknya', u(2)), 1e9, () => pill(ctx, 'pupuk tidak ditambah', x1 + 300, y1 + 90, DARK, 22)); });
    show(ctx, t, u(4), 1e9, () => { panel(ctx, 1180, 700, 600, 140, { acc: ACC }); text(ctx, 'KITA BAHAS', 1210, 744, fM(18, 700), ACC); text(ctx, 'Siklus biogeokimia', 1210, 806, fS(44, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- energy flows, matter cycles
function sBeda(ctx, t) {
  scene(ctx, t, 'beda', () => { const a = SC.beda[0];
    headline(ctx, 'Energi mengalir, materi berputar', 140, 150, 60, D.fg, t, a + 0.1);
    { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 760, 680, { acc: SUN }); text(ctx, 'ENERGI · satu arah', x0 + 30, y0 + 50, fM(22, 700), '#B07A10');
      const pts = [[x0 + 80, y0 + 360], [x0 + 680, y0 + 360]]; drawOn(ctx, pts, pe(t, u(6), 1.2), SUN, 14); flow(ctx, pts, t, '#fff', { n: 5, speed: 0.4, r: 6, k: pe(t, u(6), 1.2) }); B.chainArrow(ctx, x0 + 640, y0 + 360, x0 + 690, y0 + 360, SUN, 14, pe(t, u(6), 1.2));
      R.sun(ctx, x0 + 120, y0 + 250, 70, SUN, t); [0, 1, 2].forEach((i) => { ctx.save(); ctx.globalAlpha *= pe(t, u(6) + 0.6 + i * 0.4); ctx.strokeStyle = RED; ctx.lineWidth = 5; const x = x0 + 280 + i * 160; for (let j = 0; j < 3; j++) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const yy = y0 + 330 - k * 10 - ((t * 30) % 20); ctx.lineTo(x + (j - 1) * 16 + Math.sin(k + t * 4) * 5, yy); } ctx.stroke(); } ctx.restore(); });
      show(ctx, t, tw('panas.', u(6)), 1e9, () => text(ctx, 'hilang sebagai panas', x0 + 380, y0 + 470, fS(32, 700), RED, 'center')); }
    show(ctx, t, u(7), 1e9, () => { const x0 = 1020, y0 = 260; panel(ctx, x0, y0, 760, 680, { acc: ACC }); text(ctx, 'MATERI · berputar', x0 + 30, y0 + 50, fM(22, 700), ACC);
      const cx = x0 + 380, cy = y0 + 380, r = 210; ctx.strokeStyle = '#C9D9E6'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
      const rot = t * 0.5; for (let i = 0; i < 3; i++) { const an = rot + i * 2.09; B.chainArrow(ctx, cx + Math.cos(an) * r, cy + Math.sin(an) * r, cx + Math.cos(an + 0.3) * r, cy + Math.sin(an + 0.3) * r, ACC, 8, 1); }
      B.bigTree(ctx, cx - 120, cy - 40, 100); B.deer(ctx, cx + 100, cy - 10, 90, t * 0.4); ctx.fillStyle = SOIL; rrect(ctx, cx - 120, cy + 40, 240, 50, 10); ctx.fill(); text(ctx, 'tanah · udara · air', cx, cy + 74, fM(16, 700), '#fff', 'center');
      const EL = [['C', 'karbon', CC], ['N', 'nitrogen', NC], ['P', 'fosfor', PC], ['S', 'sulfur', SC_]]; EL.forEach(([s, w, c], i) => { const t0 = tw(w, u(8)); const an = rot * 0.6 + i * Math.PI / 2; const x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r; pop(ctx, t, t0 - 0.1, x, y, () => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 38, 0, 7); ctx.fill(); text(ctx, s, x, y + 14, fS(40, 700), '#fff', 'center'); }); });
      show(ctx, t, u(9), 1e9, () => text(ctx, 'biogeochemical cycle', cx, y0 + 650, fF(34), ACC, 'center')); });
  });
}
// ---------------------------------------------------------------- gas vs sedimentary
function sTipe(ctx, t) {
  scene(ctx, t, 'tipe', () => { const a = SC.tipe[0];
    headline(ctx, 'Siklus dibagi dua', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(11), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 790, 560, { acc: NC }); text(ctx, 'SIKLUS GAS', x0 + 30, y0 + 56, fS(40, 700), NC); text(ctx, 'cadangan utama: atmosfer', x0 + 30, y0 + 104, fM(22, 700), D.muted);
      ctx.fillStyle = '#E6EEF8'; rrect(ctx, x0 + 40, y0 + 140, 710, 200, 16); ctx.fill(); for (let i = 0; i < 12; i++) { const x = x0 + 80 + ((i * 63 + t * 120) % 640), y = y0 + 180 + (i % 4) * 40; ctx.fillStyle = i % 2 ? CC : NC; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); }
      show(ctx, t, tw('cepat,', u(11)), 1e9, () => pill(ctx, 'relatif cepat', x0 + 160, y0 + 400, NC, 26)); show(ctx, t, tw('karbon', u(11)), 1e9, () => { chip(ctx, 'C karbon', x0 + 200, y0 + 490, CC); chip(ctx, 'N nitrogen', x0 + 520, y0 + 490, NC); }); });
    show(ctx, t, u(12), 1e9, () => { const x0 = 990, y0 = 260; panel(ctx, x0, y0, 790, 560, { acc: PC }); text(ctx, 'SIKLUS SEDIMEN', x0 + 30, y0 + 56, fS(40, 700), PC); text(ctx, 'cadangan utama: batuan', x0 + 30, y0 + 104, fM(22, 700), D.muted);
      [['#B9A48A', 0], ['#A08C70', 1], ['#8E7A5E', 2], ['#7A6A4E', 3]].forEach(([c, i]) => { ctx.fillStyle = c; ctx.fillRect(x0 + 40, y0 + 150 + i * 48, 710, 48); }); const sn = (t * 0.05) % 1; ctx.fillStyle = PC; ctx.beginPath(); ctx.arc(x0 + 120 + sn * 560, y0 + 230, 12, 0, 7); ctx.fill();
      show(ctx, t, tw('lambat,', u(12)), 1e9, () => pill(ctx, 'sangat lambat', x0 + 170, y0 + 400, PC, 26)); show(ctx, t, tw('fosfor.', u(12)), 1e9, () => chip(ctx, 'P fosfor', x0 + 380, y0 + 490, PC)); });
    show(ctx, t, u(13), 1e9, () => { const k = pe(t, u(13), 0.6); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = SC_; rrect(ctx, 760, 850, 400, 90, 45); ctx.fill(); text(ctx, 'S sulfur: keduanya', 960, 908, fS(34, 700), '#fff', 'center'); ctx.strokeStyle = SC_; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(760, 895); ctx.lineTo(600, 830); ctx.moveTo(1160, 895); ctx.lineTo(1320, 830); ctx.stroke(); ctx.restore(); });
  });
}
// ---------------------------------------------------------------- carbon cycle
function sKarbon(ctx, t) {
  scene(ctx, t, 'karbon', () => { const a = SC.karbon[0];
    headline(ctx, 'Siklus karbon', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1640, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    ctx.fillStyle = '#EAF1F6'; ctx.fillRect(x0, y0, w, 330); ctx.fillStyle = '#9DBB6A'; ctx.fillRect(x0, y0 + 330, 1050, 30); ctx.fillStyle = '#8A6A48'; ctx.fillRect(x0, y0 + 360, 1050, 320); ctx.fillStyle = '#2F79A8'; ctx.fillRect(x0 + 1050, y0 + 340, 590, 340);
    const lvl = 1 + 0.6 * clamp((t - u(19)) / 4); const co2 = (x, y, s) => { ctx.fillStyle = 'rgba(74,74,74,0.85)'; ctx.beginPath(); ctx.arc(x, y, 16 * s, 0, 7); ctx.fill(); text(ctx, 'CO₂', x, y + 6 * s, fS(14 * s, 700), '#fff', 'center'); };
    for (let i = 0; i < Math.round(10 * lvl); i++) co2(x0 + 100 + ((i * 151 + t * 25) % 1440), y0 + 70 + (i % 3) * 60, 1.4);
    text(ctx, 'ATMOSFER · CO₂', x0 + 30, y0 + 40, fM(20, 700), CC);
    B.bigTree(ctx, x0 + 260, y0 + 340, 240); B.deer(ctx, x0 + 560, y0 + 340, 140, t * 0.4);
    arc(ctx, t, u(15), qcurve(x0 + 160, y0 + 120, x0 + 150, y0 + 200, x0 + 200, y0 + 230), GRN); show(ctx, t, u(15), 1e9, () => tag(ctx, 'fotosintesis', x0 + 30, y0 + 270, GRN, { size: 18 }));
    arc(ctx, t, u(16), qcurve(x0 + 330, y0 + 220, x0 + 440, y0 + 170, x0 + 500, y0 + 240), SUN); show(ctx, t, u(16), 1e9, () => tag(ctx, 'makanan', x0 + 380, y0 + 160, '#B07A10', { size: 18 }));
    arc(ctx, t, tw('respirasi', u(16)), qcurve(x0 + 600, y0 + 220, x0 + 650, y0 + 150, x0 + 640, y0 + 110), CC); show(ctx, t, tw('respirasi', u(16)), 1e9, () => tag(ctx, 'respirasi', x0 + 670, y0 + 160, CC, { size: 18 }));
    arc(ctx, t, tw('penguraian.', u(16)), qcurve(x0 + 860, y0 + 400, x0 + 900, y0 + 250, x0 + 880, y0 + 110), '#8E7A5A'); show(ctx, t, tw('penguraian.', u(16)), 1e9, () => { B.mushroom(ctx, x0 + 860, y0 + 345, 50); tag(ctx, 'penguraian', x0 + 900, y0 + 240, '#8E7A5A', { size: 18 }); });
    const ST = [['batu bara', 'bara,', (x, y) => R.coal(ctx, x, y, 70)], ['minyak bumi', 'minyak', (x, y) => R.barrel(ctx, x, y, 60)], ['batu gamping', 'gamping.', (x, y) => { ctx.fillStyle = '#D9D2BF'; rrect(ctx, x - 40, y - 26, 80, 52, 8); ctx.fill(); }]];
    ST.forEach(([s, wd, f], i) => { const x = x0 + 200 + i * 300, y = y0 + 520; pop(ctx, t, tw(wd, u(17)) - 0.1, x, y, () => { f(x, y); text(ctx, s, x, y + 80, fS(24, 700), '#fff', 'center'); }); });
    show(ctx, t, u(17), 1e9, () => text(ctx, 'simpanan sangat lama', x0 + 30, y0 + 400, fM(18, 700), '#F3E6CF'));
    show(ctx, t, u(18), 1e9, () => { arc(ctx, t, u(18), qcurve(x0 + 1320, y0 + 140, x0 + 1360, y0 + 260, x0 + 1340, y0 + 400), SEA, 8); text(ctx, 'lautan menyerap CO₂', x0 + 1340, y0 + 470, fS(28, 700), '#fff', 'center'); });
    show(ctx, t, u(19), 1e9, () => { N.plant(ctx, x0 + 1000, y0 + 340, 120, t, 1); for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; ctx.save(); ctx.globalAlpha *= 1 - ph; co2(x0 + 980 + Math.sin(i) * 30, y0 + 220 - ph * 160, 1.2); ctx.restore(); }
      ctx.fillStyle = 'rgba(230,110,40,0.8)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x0 + 400 + i * 30, y0 + 320 - Math.abs(Math.sin(t * 6 + i)) * 20, 14, 30, 0, 0, 7); ctx.fill(); } pill(ctx, 'lebih cepat dari yang bisa diserap', x0 + 820, y0 + 60, RED, 24); });
    ctx.restore();
  });
}
// ---------------------------------------------------------------- nitrogen cycle, five processes
function sNitro(ctx, t) {
  scene(ctx, t, 'nitro', () => { const a = SC.nitro[0];
    headline(ctx, 'Siklus nitrogen', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1640, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    ctx.fillStyle = '#E8EEF8'; ctx.fillRect(x0, y0, w, 240); ctx.fillStyle = '#9DBB6A'; ctx.fillRect(x0, y0 + 400, w, 20); ctx.fillStyle = '#A0805A'; ctx.fillRect(x0, y0 + 420, w, 260);
    text(ctx, 'ATMOSFER', x0 + 30, y0 + 40, fM(18, 700), NC); text(ctx, 'TANAH', x0 + 30, y0 + 460, fM(18, 700), '#F3E6CF');
    show(ctx, t, u(21), 1e9, () => { chip(ctx, 'N₂ · 78% udara', x0 + 820, y0 + 110, NC, 34); });
    const P = { n2: [x0 + 820, y0 + 110], amon: [x0 + 380, y0 + 560], nit2: [x0 + 820, y0 + 600], nit3: [x0 + 1240, y0 + 560], plant: [x0 + 1240, y0 + 330], dead: [x0 + 300, y0 + 360] };
    B.bigTree(ctx, P.plant[0], y0 + 410, 180); show(ctx, t, u(26), 1e9, () => { ctx.fillStyle = '#8A6A3A'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(P.dead[0] - 60 + i * 22, y0 + 400 - (i % 2) * 8, 20, 8, i, 0, 7); ctx.fill(); } text(ctx, 'sisa makhluk hidup', P.dead[0], y0 + 360, fM(16, 700), D.fg, 'center'); });
    show(ctx, t, tw('amonium', u(24)), 1e9, () => chip(ctx, 'NH₄⁺ amonium', ...P.amon, '#8A4FA0', 26)); show(ctx, t, tw('nitrit', u(28)), 1e9, () => chip(ctx, 'NO₂⁻ nitrit', ...P.nit2, '#B05A2A', 26)); show(ctx, t, tw('nitrat.', u(28)), 1e9, () => chip(ctx, 'NO₃⁻ nitrat', ...P.nit3, '#2F8A55', 26));
    const PR = [[1, 'fiksasi', u(23), qcurve(x0 + 700, y0 + 150, x0 + 420, y0 + 200, x0 + 380, y0 + 510), NC, [x0 + 420, y0 + 270]], [2, 'amonifikasi', u(25), qcurve(x0 + 300, y0 + 410, x0 + 280, y0 + 480, x0 + 300, y0 + 540), '#8A4FA0', [x0 + 60, y0 + 520]], [3, 'nitrifikasi', u(27), qcurve(x0 + 520, y0 + 580, x0 + 620, y0 + 640, x0 + 700, y0 + 610), '#B05A2A', [x0 + 520, y0 + 660]], [3, '', tw('nitrat.', u(28)), qcurve(x0 + 940, y0 + 610, x0 + 1040, y0 + 640, x0 + 1120, y0 + 580), '#B05A2A', null], [4, 'asimilasi', u(29), qcurve(x0 + 1240, y0 + 520, x0 + 1260, y0 + 460, x0 + 1240, y0 + 420), GRN, [x0 + 1290, y0 + 380]], [5, 'denitrifikasi', u(31), qcurve(x0 + 1340, y0 + 540, x0 + 1500, y0 + 300, x0 + 960, y0 + 130), RED, [x0 + 1420, y0 + 230]]];
    PR.forEach(([n, s, t0, pts, col, lp]) => { arc(ctx, t, t0, pts, col, 7); if (lp) show(ctx, t, t0, 1e9, () => { num(ctx, n, lp[0], lp[1] - 8, col); text(ctx, s, lp[0] + 30, lp[1], fS(28, 700), col); }); });
    show(ctx, t, u(24), 1e9, () => { ctx.strokeStyle = '#F6D24A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 560, y0 + 40); ctx.lineTo(x0 + 530, y0 + 110); ctx.lineTo(x0 + 560, y0 + 110); ctx.lineTo(x0 + 520, y0 + 200); ctx.stroke(); text(ctx, 'petir', x0 + 600, y0 + 90, fM(16, 700), '#B0901A');
      ctx.strokeStyle = '#E8D9B8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 520, y0 + 420); ctx.lineTo(x0 + 500, y0 + 600); ctx.stroke(); [[x0 + 490, y0 + 500], [x0 + 512, y0 + 560]].forEach(([x, y]) => { ctx.fillStyle = '#E79A9A'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); }); text(ctx, 'Rhizobium', x0 + 540, y0 + 520, fM(16, 700), '#F3E6CF'); });
    show(ctx, t, tw('tergenang', u(32)), 1e9, () => { ctx.fillStyle = 'rgba(70,120,170,0.45)'; ctx.fillRect(x0 + 1420, y0 + 420, 220, 50); text(ctx, 'tergenang · miskin O₂', x0 + 1530, y0 + 520, fM(16, 700), '#fff', 'center'); });
    ctx.restore();
    show(ctx, t, u(33), 1e9, () => pill(ctx, 'N kembali ke udara → denitrifikasi', 1400, 205, RED, 26));
  });
}
// ---------------------------------------------------------------- phosphorus: no gas phase
function sFosfor(ctx, t) {
  scene(ctx, t, 'fosfor', () => { const a = SC.fosfor[0];
    headline(ctx, 'Siklus fosfor', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1640, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    ctx.fillStyle = '#EEF2F5'; ctx.fillRect(x0, y0, w, 200); ctx.fillStyle = '#9DBB6A'; ctx.fillRect(x0, y0 + 360, 1000, 20); ctx.fillStyle = '#A0805A'; ctx.fillRect(x0, y0 + 380, 1000, 300); ctx.fillStyle = '#2F79A8'; ctx.fillRect(x0 + 1000, y0 + 400, 640, 200); ctx.fillStyle = '#B9A48A'; ctx.fillRect(x0 + 1000, y0 + 600, 640, 80);
    show(ctx, t, u(35), 1e9, () => { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); rrect(ctx, x0 + 400, y0 + 40, 800, 120, 16); ctx.stroke(); ctx.restore(); text(ctx, 'ATMOSFER: tidak ada fase gas', x0 + 800, y0 + 112, fS(34, 700), RED, 'center'); });
    // rock
    ctx.fillStyle = '#8E8E86'; ctx.beginPath(); ctx.moveTo(x0 + 60, y0 + 380); ctx.lineTo(x0 + 140, y0 + 230); ctx.lineTo(x0 + 240, y0 + 280); ctx.lineTo(x0 + 300, y0 + 380); ctx.fill(); text(ctx, 'batuan', x0 + 180, y0 + 420, fS(22, 700), '#fff', 'center');
    const ST = [[tw('pelapukan', u(36)), 'pelapukan', qcurve(x0 + 300, y0 + 340, x0 + 340, y0 + 440, x0 + 420, y0 + 450)], [tw('tumbuhan,', u(36)), 'diserap tumbuhan', qcurve(x0 + 440, y0 + 450, x0 + 470, y0 + 400, x0 + 480, y0 + 350)], [tw('hewan,', u(36)), 'ke hewan', qcurve(x0 + 520, y0 + 260, x0 + 600, y0 + 220, x0 + 680, y0 + 280)], [tw('laut', u(36)), 'terbawa ke laut', qcurve(x0 + 780, y0 + 380, x0 + 900, y0 + 420, x0 + 1060, y0 + 450)], [tw('sedimen.', u(36)), 'mengendap', qcurve(x0 + 1200, y0 + 460, x0 + 1240, y0 + 540, x0 + 1220, y0 + 610)]];
    ST.forEach(([t0, s, pts], i) => { arc(ctx, t, t0 - 0.2, pts, PC, 6); show(ctx, t, t0 - 0.2, 1e9, () => { const [x, y] = pts[15]; tag(ctx, s, x - 40, y - 24, PC, { size: 16 }); }); });
    B.bigTree(ctx, x0 + 470, y0 + 365, 150); B.deer(ctx, x0 + 720, y0 + 365, 110, t * 0.4); for (let i = 0; i < 4; i++) R.fish(ctx, x0 + 1150 + i * 110, y0 + 470 + (i % 2) * 40, 40, '#BFE0F0', t + i);
    show(ctx, t, u(37), 1e9, () => { const k = clamp((t - u(37)) / 3); const pts = qcurve(x0 + 1400, y0 + 620, x0 + 900, y0 + 760, x0 + 160, y0 + 400); drawOn(ctx, pts, k, '#7A6A4E', 8, [16, 12]); if (k >= 1) B.chainArrow(ctx, pts[28][0], pts[28][1], pts[30][0], pts[30][1], '#7A6A4E', 8, 1); pill(ctx, 'terangkat tektonik · jutaan tahun', x0 + 820, y0 + 640, '#7A6A4E', 24); });
    ctx.restore();
    show(ctx, t, u(38), u(39), () => { panel(ctx, 1260, 280, 500, 200, { acc: PC }); text(ctx, 'FAKTOR PEMBATAS', 1290, 326, fM(18, 700), PC); text(ctx, 'fosfor tersedia', 1290, 386, fS(32, 700), D.fg); text(ctx, 'sedikit', 1290, 432, fS(32, 700), PC); });
    show(ctx, t, u(39), 1e9, () => { const x1 = 1260, y1 = 280; panel(ctx, x1, y1, 500, 300, { acc: GRN }); text(ctx, 'FOSFAT BERLEBIH → DANAU', x1 + 30, y1 + 46, fM(18, 700), GRN); const g = clamp((t - u(39) - 1) / 3); ctx.fillStyle = `rgb(${lerp(60, 70, g)},${lerp(130, 150, g)},${lerp(180, 60, g)})`; rrect(ctx, x1 + 40, y1 + 90, 420, 120, 14); ctx.fill(); for (let i = 0; i < Math.round(30 * g); i++) { ctx.fillStyle = '#8FC34A'; ctx.beginPath(); ctx.arc(x1 + 60 + hash01(i) * 380, y1 + 100 + hash01(i, 3) * 100, 8, 0, 7); ctx.fill(); } text(ctx, 'eutrofikasi', x1 + 30, y1 + 262, fS(36, 700), GRN); text(ctx, '→ B04-07', x1 + 470, y1 + 262, fM(18, 700), D.muted, 'right'); });
  });
}
// ---------------------------------------------------------------- sulfur & acid rain over Kawah Ijen (3-D)
const IJ = [114.242, -8.058];
function sSulfur(ctx, t) {
  scene(ctx, t, 'sulfur', () => { const a = SC.sulfur[0], b = SC.sulfur[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, IJ[0], IJ[1], 0, lerp(9, 6, k), lerp(-150, -100, k), lerp(42, 30, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'SIKLUS SULFUR · KAWAH IJEN', 'Gas belerang dari gunung api');
    const [cx, cy, ok] = scr(IJ[0], IJ[1], 0.25);
    if (ok) { for (let i = 0; i < 26; i++) { const ph = (t * 0.12 + hash01(i, 2)) % 1; const x = cx + Math.sin(i * 2.1) * 30 + ph * 220, y = cy - ph * 300; ctx.save(); ctx.globalAlpha *= 0.3 * Math.sin(ph * Math.PI); ctx.fillStyle = '#F2F0E0'; ctx.beginPath(); ctx.arc(x, y, 30 + ph * 70, 0, 7); ctx.fill(); ctx.restore(); }
      show(ctx, t, tw('dioksida.', u(41)), 1e9, () => tag(ctx, 'SO₂', cx + 140, cy - 220, SC_, { size: 26 })); show(ctx, t, a + 1, 1e9, () => tag(ctx, 'Kawah Ijen', cx, cy + 40, DARK, { size: 20, align: 'center' })); }
    show(ctx, t, tw('pembakaran', u(41)), 1e9, () => { const x0 = 64, y0 = 230; panel(ctx, x0, y0, 360, 200, { acc: CC }); N.plant(ctx, x0 + 120, y0 + 170, 90, t, 1); text(ctx, 'batu bara', x0 + 200, y0 + 110, fS(24, 700), D.fg); text(ctx, '& minyak', x0 + 200, y0 + 146, fS(24, 700), D.fg); });
    show(ctx, t, u(42), 1e9, () => { const x0 = W - 680, y0 = 230; panel(ctx, x0, y0, 620, 330, { acc: SC_ }); text(ctx, 'DI ATMOSFER', x0 + 30, y0 + 46, fM(18, 700), '#9A8010'); text(ctx, 'SO₂ + NOₓ + H₂O', x0 + 30, y0 + 120, fS(40, 700), D.fg); show(ctx, t, tw('asam,', u(42)), 1e9, () => text(ctx, '→ asam sulfat & nitrat', x0 + 30, y0 + 180, fS(32, 700), RED));
      show(ctx, t, tw('turun', u(42)), 1e9, () => { for (let i = 0; i < 20; i++) { const ph = (t * 1.2 + hash01(i)) % 1; ctx.strokeStyle = '#8FB34A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 40 + hash01(i, 4) * 540, y0 + 210 + ph * 90); ctx.lineTo(x0 + 34 + hash01(i, 4) * 540, y0 + 226 + ph * 90); ctx.stroke(); } text(ctx, 'acid rain', x0 + 590, y0 + 46, fF(26), RED, 'right'); }); });
    show(ctx, t, u(43), 1e9, () => { const x0 = W - 680, y0 = 590; panel(ctx, x0, y0, 620, 200, { acc: RED }); text(ctx, 'SKALA pH', x0 + 30, y0 + 46, fM(18, 700), RED); for (let i = 0; i < 14; i++) { const c = i < 7 ? `hsl(${i * 14},75%,55%)` : `hsl(${100 + (i - 7) * 25},55%,50%)`; ctx.fillStyle = c; ctx.fillRect(x0 + 30 + i * 40, y0 + 80, 40, 40); } const X = x0 + 30 + 5.6 * 40; ctx.fillStyle = DARK; ctx.fillRect(X - 3, y0 + 70, 6, 60); text(ctx, 'pH < 5,6 = hujan asam', x0 + 30, y0 + 170, fS(30, 700), D.fg); text(ctx, '5,6', X, y0 + 64, fM(18, 700), DARK, 'center'); });
    show(ctx, t, u(44), 1e9, () => { const L = [['hutan rusak', 'hutan,'], ['danau asam', 'danau,'], ['bangunan lapuk', 'melapukkan']]; L.forEach(([s, wd], i) => show(ctx, t, tw(wd, u(44)), 1e9, () => pill(ctx, s, 260 + i * 300, H - 120, RED, 24))); });
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[114.242, -8.058, 7, -130, 34], [114.24, -8.06, 5.5, -160, 28], [114.245, -8.055, 9, -100, 42]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-03', title: 'Siklus Biogeokimia', sub: 'siklus gas vs sedimen · karbon · lima proses nitrogen · fosfor · sulfur & hujan asam', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 1 · Ekosistem', next: 'Bioma Dunia dan Garis Wallace–Weber',
  gl: (t) => ['sulfur'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['beda', 6], ['tipe', 10], ['karbon', 14], ['nitro', 20], ['fosfor', 34], ['sulfur', 40], ['soal', 45], ['jebakan', 54], ['ringkas', 63], ['outro', 68]],
  TERMS: [['Siklus biogeokimia', 'biogeochemical cycle', '', 9], ['Fotosintesis', 'photosynthesis', '', 15], ['Fiksasi nitrogen', 'nitrogen fixation', '', 23], ['Nitrifikasi', 'nitrification', '', 27], ['Denitrifikasi', 'denitrification', '', 31], ['Faktor pembatas', 'limiting factor', '', 38], ['Hujan asam', 'acid rain', '', 42]],
  soal: {
    q: 'Satu-satunya siklus biogeokimia yang senyawanya tidak pernah berwujud gas adalah daur …',
    opts: ['fosfor', 'sulfur', 'nitrogen', 'karbon', 'besi'], ans: 0, optFs: 32,
    ansT: () => u(52),
    steps: () => [[u(49), 'Karbon: CO₂, metana → ada gas', 0, 32], [u(50), 'Nitrogen: N₂, amonia → ada gas', 0, 32], [u(51), 'Sulfur: SO₂, H₂S → ada gas', 0, 32], [u(52), 'Fosfor: tanpa fase gas', 1, 34], [u(53), 'Soal asli OSN-K 2025', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(55), 'Fiksasi melepas N ke udara', 'Fiksasi menangkap · denitrifikasi melepaskan', u(57)], [u(60), 'Hujan asam berasal dari CO₂', 'Terutama dari SO₂ dan NOₓ', u(62) + 3]] },
  ringkas: { items: () => [[u(64), 'Energi mengalir, materi berputar'], [u(65), 'Siklus gas: C, N · sedimen: P tanpa fase gas'], [u(66), 'N: fiksasi → amonifikasi → nitrifikasi → asimilasi → denitrifikasi'], [u(67), 'Hujan asam: pH < 5,6 · dari SO₂ dan NOₓ']] },
  scenes: { hero: sHero, hook: sHook, beda: sBeda, tipe: sTipe, karbon: sKarbon, nitro: sNitro, fosfor: sFosfor, sulfur: sSulfur },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('ijen'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.5, sunEl: 36, sunAz: 110, fogNear: 20, fogFar: 80, exposure: 1.05 }); },
});
