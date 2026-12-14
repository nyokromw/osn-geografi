// B05-01 · Konsep Dasar: Bumi Dibangun dari Dalam, Dikikis dari Luar · OSNGEO.id — Bab 5 (kit4): Everest 3-D (fosil laut), tenaga endogen vs eksogen, Himalaya, Merapi 3-D, bahan–proses–waktu, peta Bab 5.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as R from './lib/res.js';
import * as I from './lib/icons.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow } from './lib/kit4.js';
import { COL, arrow, dot, pill, band, line, poly, volcano, earthCut, star } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 313.4;
const ACC = '#8A4B22', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418';
let S = null, MP = null;
const ease = E.inOutSine;
const scr = (set, lon, lat, up = 0) => EA.screen(set, set.xyz(lon, lat, up));
function trilobite(ctx, x, y, s, col = '#6B4A2A') { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.6, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#E8D9BE'; ctx.lineWidth = s * 0.03; for (let i = -3; i <= 5; i++) { const yy = i * s * 0.1; const hw = s * 0.42 * Math.sqrt(Math.max(0, 1 - (yy / (s * 0.6)) ** 2)); ctx.beginPath(); ctx.moveTo(-hw, yy); ctx.lineTo(hw, yy); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.55); ctx.lineTo(-s * 0.12, s * 0.55); ctx.moveTo(s * 0.12, -s * 0.55); ctx.lineTo(s * 0.12, s * 0.55); ctx.stroke(); ctx.restore(); }
// ---------------------------------------------------------------- hook: Everest (3-D)
const EV = [86.925, 27.988];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, EV[0], EV[1], -1.2, lerp(17, 11.5, k), lerp(200, 160, k), lerp(20, 26, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GUNUNG EVEREST · 8.849 m', 'Atap dunia');
    const [sx, sy] = scr(S, EV[0], EV[1], 0.05);
    show(ctx, t, u(0) + 3, 1e9, () => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy, 16, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sx + 12, sy - 12); ctx.lineTo(sx + 90, sy - 90); ctx.stroke(); tag(ctx, 'batu gamping laut · marine limestone', sx + 92, sy - 96, ACC, { size: 22 }); });
    show(ctx, t, u(1), 1e9, () => { const x0 = W - 600, y0 = 250; panel(ctx, x0, y0, 540, 300, { acc: ACC }); text(ctx, 'FOSIL DI PUNCAK', x0 + 28, y0 + 46, fM(18, 700), ACC);
      pop(ctx, t, u(1) + 0.2, x0 + 110, y0 + 170, () => trilobite(ctx, x0 + 110, y0 + 170, 120)); text(ctx, 'trilobit, krinoid', x0 + 200, y0 + 140, fS(30, 700), D.fg); text(ctx, 'hewan dasar laut', x0 + 200, y0 + 184, fS(30, 700), D.fg); text(ctx, '± 450 juta tahun lalu', x0 + 200, y0 + 236, fM(20, 700), D.muted); });
    show(ctx, t, u(2), 1e9, () => { const x0 = W - 600, y0 = 580; panel(ctx, x0, y0, 540, 200, {}); const p = pe(t, u(2), 1.6); text(ctx, 'dasar laut', x0 + 40, y0 + 160, fS(28, 700), BLU); text(ctx, '8.849 m', x0 + 380, y0 + 62, fS(32, 700), RED); arrow(ctx, x0 + 200, y0 + 150, x0 + 360, y0 + 60, RED, 6, 22, p); });
    show(ctx, t, u(3), 1e9, () => { const x0 = W - 600, y0 = 810; panel(ctx, x0, y0, 540, 120, {}); text(ctx, '… tapi juga terus terkikis', x0 + 28, y0 + 74, fS(30, 700), BLU); });
    show(ctx, t, u(5), 1e9, () => { pill(ctx, 'tenaga endogen ↑', 300, 960, RED, 30); });
    show(ctx, t, tw('eksogen.', u(6)), 1e9, () => { pill(ctx, 'tenaga eksogen ↓', 720, 960, BLU, 30); });
  }, { bg: false });
}
// ---------------------------------------------------------------- endogen
function fold(ctx, x, y, w, h, k) { const C = ['#C9A06A', '#9C7A52', '#D9C08A', '#8C6A4A']; for (let i = 0; i < 4; i++) { const f = (xx) => y + i * h / 4 - k * h * 0.55 * Math.sin(Math.PI * (xx - x) / w); band(ctx, poly(x, x + w, f, 40), poly(x, x + w, (xx) => f(xx) + h / 4, 40), C[i]); } }
function sEndogen(ctx, t) {
  scene(ctx, t, 'endogen', () => { const a = SC.endogen[0];
    headline(ctx, 'Tenaga endogen', 140, 150, 60, RED, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'endogenic forces · dari dalam Bumi', 640, 150, fF(32), D.muted));
    panel(ctx, 140, 230, 620, 720, {}); const cx = 450, cy = 590, Rr = 250, op = pe(t, a + 0.6, 1.4);
    earthCut(ctx, cx, cy, Rr, [[1, COL.crust], [0.98, COL.mant], [0.55, COL.ocore], [0.19, COL.icore]], { open: op });
    show(ctx, t, u(8), 1e9, () => { const g = 0.5 + 0.5 * Math.sin(t * 3); ctx.fillStyle = `rgba(255,220,120,${0.25 + 0.25 * g})`; ctx.beginPath(); ctx.arc(cx, cy, 70 + 20 * g, 0, 7); ctx.fill();
      text(ctx, 'PANAS DALAM BUMI', 170, 280, fM(18, 700), RED);
      show(ctx, t, tw('sisa', u(8)), 1e9, () => tag(ctx, 'sisa panas pembentukan', 170, 880, ACC, { size: 20 }));
      show(ctx, t, tw('peluruhan', u(8)), 1e9, () => tag(ctx, 'peluruhan radioaktif U · Th · K', 170, 920, RED, { size: 20 })); });
    const CARDS = [['TEKTONISME', 'lipat · patah · angkat', u(10)], ['VULKANISME', 'magma naik ke permukaan', u(11)], ['GEMPA BUMI', 'earthquake', u(12)]];
    show(ctx, t, u(9), 1e9, () => text(ctx, 'WUJUDNYA ADA TIGA', 820, 268, fM(18, 700), RED));
    CARDS.forEach(([k, s, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 820, y0 = 290 + i * 190, w = 960, h = 170; panel(ctx, x0, y0, w, h, { acc: RED }); text(ctx, `${i + 1}`, x0 + 40, y0 + 108, fS(70, 700), 'rgba(200,69,43,0.25)'); text(ctx, k, x0 + 110, y0 + 76, fS(40, 700), D.fg); text(ctx, s, x0 + 110, y0 + 124, fS(26, 500), D.muted);
      const ax = x0 + 640, ay = y0 + 20, aw = 280, ah = 130; ctx.save(); ctx.beginPath(); ctx.rect(ax, ay, aw, ah); ctx.clip(); ctx.fillStyle = '#EAF2F7'; ctx.fillRect(ax, ay, aw, ah);
      if (i === 0) fold(ctx, ax + 10, ay + 60, aw - 20, 60, 0.5 + 0.5 * Math.sin(t * 1.4));
      if (i === 1) { ctx.fillStyle = '#C9A06A'; ctx.fillRect(ax, ay + 112, aw, 18); volcano(ctx, ax + aw / 2, ay + 118, 220, 80, '#6E5A48', t, 1); }
      if (i === 2) { const j = Math.sin(t * 40) * 4 * (0.5 + 0.5 * Math.sin(t * 2)); ctx.fillStyle = '#C9A06A'; ctx.fillRect(ax, ay + 80 + j * 0.3, aw / 2 - 4, 50); ctx.fillRect(ax + aw / 2 + 4, ay + 92 - j * 0.3, aw / 2, 50); I.house(ctx, ax + 70 + j, ay + 80, 50, '#5E6B70'); star(ctx, ax + aw / 2, ay + 112, 14, RED); }
      ctx.restore(); }));
    show(ctx, t, u(13), 1e9, () => { const x0 = 820, y0 = 870; panel(ctx, x0, y0, 960, 80, { acc: RED }); text(ctx, 'membangun relief ↑', x0 + 30, y0 + 54, fS(34, 700), RED);
      const L = [['pegunungan', tw('mengangkat', u(14))], ['palung', tw('palung,', u(14))], ['gunung api', tw('gunung', u(14))]]; L.forEach(([s, tt], i) => show(ctx, t, tt, 1e9, () => tag(ctx, s, x0 + 400 + i * 190, y0 + 26, DARK, { size: 22 }))); });
  });
}
// ---------------------------------------------------------------- eksogen
function sEksogen(ctx, t) {
  scene(ctx, t, 'eksogen', () => { const a = SC.eksogen[0];
    headline(ctx, 'Tenaga eksogen', 140, 150, 60, BLU, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'exogenic forces · dari luar', 640, 150, fF(32), D.muted));
    panel(ctx, 140, 230, 620, 400, {}); text(ctx, 'SUMBER ENERGI', 170, 278, fM(18, 700), BLU);
    show(ctx, t, tw('matahari', u(15)), 1e9, () => { R.sun(ctx, 280, 400, 90, SUN, t); text(ctx, 'energi matahari', 200, 520, fS(26, 700), D.fg); });
    show(ctx, t, tw('gravitasi.', u(15)), 1e9, () => { arrow(ctx, 600, 340, 600, 480, DARK, 8, 26); text(ctx, 'g', 630, 420, fS(48, 700), DARK); text(ctx, 'gravitasi', 540, 520, fS(26, 700), D.fg); });
    show(ctx, t, u(16), 1e9, () => { ['siklus air', 'angin', 'iklim'].forEach((s, i) => show(ctx, t, tw(['air,', 'angin,', 'iklim,'][i], u(16)), 1e9, () => tag(ctx, s, 170 + i * 170, 580, BLU, { size: 20 }))); });
    const P4 = [['pelapukan', 'weathering', tw('pelapukan,', u(17))], ['gerakan massa', 'mass wasting', tw('gerakan', u(17))], ['erosi', 'erosion', tw('erosi,', u(17))], ['pengendapan', 'deposition', tw('pengendapan', u(17))]];
    show(ctx, t, u(17), 1e9, () => { panel(ctx, 800, 230, 980, 400, { acc: BLU }); text(ctx, 'WUJUDNYA', 830, 278, fM(18, 700), BLU); P4.forEach(([s, en, tt], i) => show(ctx, t, tt, 1e9, () => { const x = 830 + (i % 2) * 470, y = 330 + Math.floor(i / 2) * 140; ctx.fillStyle = '#EEF3F8'; rrect(ctx, x, y, 440, 120, 10); ctx.fill(); text(ctx, s, x + 24, y + 54, fS(34, 700), D.fg); text(ctx, en, x + 24, y + 96, fF(26), BLU); }));
      show(ctx, t, tw('sungai,', u(17)), 1e9, () => text(ctx, 'oleh: air sungai · gelombang · angin · es', 830, 610, fM(18, 700), D.muted)); });
    show(ctx, t, u(18), 1e9, () => { const x0 = 140, y0 = 660, w = 1640, h = 280; panel(ctx, x0, y0, w, h, { acc: BLU }); text(ctx, 'meratakan relief ↓', x0 + 30, y0 + 50, fS(32, 700), BLU);
      const k = pe(t, u(19), 3.5); const base = y0 + h - 30; ctx.save(); ctx.beginPath(); ctx.rect(x0 + 10, y0 + 70, w - 20, h - 80); ctx.clip();
      const m = (x) => base - (1 - 0.55 * k) * 170 * Math.exp(-(((x - (x0 + 520)) / 220) ** 2)); band(ctx, poly(x0, x0 + w, m), [[x0, base + 10], [x0 + w, base + 10]], '#9C7A52');
      const basin = (x) => base - 10 - k * 60 * Math.exp(-(((x - (x0 + 1180)) / 240) ** 2)); ctx.fillStyle = COL.sea; ctx.fillRect(x0 + 900, base - 80, 560, 80); band(ctx, poly(x0 + 880, x0 + 1480, basin), [[x0 + 880, base + 10], [x0 + 1480, base + 10]], COL.sed);
      ctx.restore(); show(ctx, t, tw('mengikis', u(19)), 1e9, () => { arrow(ctx, x0 + 640, y0 + 150, x0 + 900, y0 + 210, BLU, 5, 18, pe(t, tw('mengikis', u(19)), 1)); tag(ctx, 'yang tinggi dikikis', x0 + 380, y0 + 100, BLU, { size: 20 }); });
      show(ctx, t, tw('mengisi', u(19)), 1e9, () => tag(ctx, 'yang rendah diisi', x0 + 1100, y0 + 100, ACC, { size: 20 })); });
  });
}
// ---------------------------------------------------------------- tug of war: Himalaya
function sTarik(ctx, t) {
  scene(ctx, t, 'tarik', () => { const a = SC.tarik[0];
    headline(ctx, 'Tarik-menarik dua tenaga', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 230, w = 1640, h = 560; panel(ctx, x0, y0, w, h, {}); const base = y0 + h - 60;
    const up = pe(t, u(22), 2.5), dn = pe(t, u(23), 2.5); const hh = 230 * (1 + 0.35 * up - 0.45 * dn);
    const m = (x) => base - hh * Math.exp(-(((x - 960) / 260) ** 2)) - 18 * Math.sin(x / 37) * Math.exp(-(((x - 960) / 200) ** 2));
    show(ctx, t, u(21), 1e9, () => { ctx.fillStyle = '#C9A06A'; ctx.fillRect(x0 + 10, base, w - 20, 50); band(ctx, poly(x0 + 10, x0 + w - 10, m), [[x0 + 10, base + 2], [x0 + w - 10, base + 2]], '#8C6A4A'); line(ctx, poly(x0 + 10, x0 + w - 10, m), '#5A4330', 3);
      ctx.fillStyle = '#E4ECF2'; ctx.beginPath(); poly(860, 1060, m).forEach(([x, y], i) => { const yy = Math.min(y, base - hh * 0.72); i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }); ctx.closePath(); ctx.fill();
      text(ctx, 'HIMALAYA', 960, base + 38, fM(18, 700), '#fff', 'center');
      const kk = pe(t, u(21), 1.2); text(ctx, 'India', x0 + 140, base - 30, fS(34, 700), RED); arrow(ctx, x0 + 260, base - 40, x0 + 260 + 220 * kk, base - 40, RED, 10, 30); text(ctx, 'Asia', x0 + w - 200, base - 30, fS(34, 700), D.fg);
      for (let i = 0; i < 3; i++) arrow(ctx, 880 + i * 80, base - 20, 880 + i * 80, base - 110, RED, 6, 20, kk);
      show(ctx, t, tw('sungai', u(21)), 1e9, () => { for (let i = 0; i < 4; i++) { const y = ((t * 0.5 + i / 4) % 1); dot(ctx, lerp(1060, 1320, y), m(lerp(1060, 1320, y)) - 6, 6, BLU); } line(ctx, poly(1000, 1340, (x) => m(x) - 2), BLU, 3); tag(ctx, 'sungai & gletser mengikis', 1180, y0 + 90, BLU, { size: 20 }); });
      tag(ctx, 'terangkat (endogen)', 700, y0 + 90, RED, { size: 20 }); });
    show(ctx, t, u(22), 1e9, () => { panel(ctx, 140, 820, 800, 120, { acc: RED }); text(ctx, 'endogen menang → gunung makin tinggi', 170, 894, fS(30, 700), RED); });
    show(ctx, t, u(23), 1e9, () => { panel(ctx, 980, 820, 800, 120, { acc: BLU }); text(ctx, 'eksogen menang → gunung makin rendah', 1010, 894, fS(30, 700), BLU); });
  });
}
// ---------------------------------------------------------------- Merapi (3-D)
const MER = [110.446, -7.541];
const GENDOL = [[110.446, -7.545], [110.452, -7.57], [110.458, -7.60], [110.462, -7.63], [110.466, -7.656]];
const BOYONG = [[110.44, -7.55], [110.425, -7.585], [110.415, -7.62], [110.405, -7.655]];
function sMerapi(ctx, t) {
  scene(ctx, t, 'merapi', () => { const a = SC.merapi[0], b = SC.merapi[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(MP, MER[0], MER[1] - 0.015, -1.2, lerp(21, 17, k), lerp(-12, 10, k), lerp(34, 30, k)); G3.renderSet(ctx, MP, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GUNUNG MERAPI · 2.930 m', 'Dua tenaga, satu tempat');
    const [sx, sy] = scr(MP, MER[0], MER[1], 0.05);
    show(ctx, t, u(25), 1e9, () => { const g = 0.5 + 0.5 * Math.sin(t * 4); ctx.fillStyle = `rgba(226,69,43,${0.35 + 0.3 * g})`; ctx.beginPath(); ctx.arc(sx, sy, 22 + 6 * g, 0, 7); ctx.fill(); tag(ctx, 'letusan → material baru · ENDOGEN', sx + 30, sy - 40, RED, { size: 22 }); });
    show(ctx, t, u(26), 1e9, () => { const k2 = pe(t, u(26), 3); [GENDOL, BOYONG].forEach((P) => { const pts = P.map(([lo, la]) => scr(MP, lo, la, 0.03)); flow(ctx, pts, t, '#3A8BD0', { n: 10, speed: 0.3, r: 7, k: k2 }); });
      const [ex, ey] = scr(MP, 110.46, -7.595, 0.05); tag(ctx, 'lahar & sungai → hilir · EKSOGEN', ex + 40, ey, BLU, { size: 22 });
      show(ctx, t, tw('Yogyakarta,', u(26)), 1e9, () => { const x0 = 64, y0 = 860; panel(ctx, x0, y0, 560, 110, { acc: GRN }); text(ctx, 'diendapkan → dataran subur', x0 + 28, y0 + 50, fS(28, 700), GRN); text(ctx, 'sekitar Yogyakarta ↓', x0 + 28, y0 + 90, fM(18, 700), D.muted); }); });
    show(ctx, t, u(27), 1e9, () => { const x0 = W - 620, y0 = 860; panel(ctx, x0, y0, 560, 110, {}); text(ctx, 'tempat sama,', x0 + 28, y0 + 48, fS(28, 700), D.fg); text(ctx, 'kecepatan & arah berbeda', x0 + 28, y0 + 88, fS(28, 700), ACC); });
  }, { bg: false });
}
// ---------------------------------------------------------------- bahan · proses · waktu
function hourglass(ctx, x, y, s, col, k) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = s * 0.06; ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.6); ctx.lineTo(s * 0.4, -s * 0.6); ctx.lineTo(-s * 0.4, s * 0.6); ctx.lineTo(s * 0.4, s * 0.6); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = SUN; const tp = 1 - k; ctx.beginPath(); ctx.moveTo(-s * 0.34 * tp, -s * 0.55 * tp - 0.0); ctx.lineTo(s * 0.34 * tp, -s * 0.55 * tp); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s * 0.34 * k, s * 0.55); ctx.lineTo(s * 0.34 * k, s * 0.55); ctx.lineTo(0, s * 0.55 * (1 - k)); ctx.closePath(); ctx.fill(); ctx.restore(); }
function sBpw(ctx, t) {
  scene(ctx, t, 'bpw', () => { const a = SC.bpw[0];
    headline(ctx, 'Membaca bentuk lahan', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'landform', 820, 150, fF(34), ACC));
    const C3 = [['BAHAN', 'batuan', ['keras / lunak', 'mudah larut / tidak'], ACC, u(30), u(31)], ['PROSES', 'tenaga yang bekerja', ['lipatan · sungai', 'gelombang · pelarutan'], RED, u(32), u(33)], ['WAKTU', 'lamanya proses', ['ribuan → jutaan tahun'], BLU, u(34), u(34) + 1]];
    show(ctx, t, u(29), 1e9, () => C3.forEach(([k, s, L, col, t1, t2], i) => { const x0 = 140 + i * 556, y0 = 230, w = 528, h = 400; pop(ctx, t, tw(['bahan,', 'proses,', 'waktu.'][i], u(29)), x0 + w / 2, y0 + h / 2, () => { panel(ctx, x0, y0, w, h, { acc: col }); text(ctx, k, x0 + 30, y0 + 70, fS(52, 700), col);
      show(ctx, t, t1, 1e9, () => { text(ctx, s, x0 + 30, y0 + 116, fS(26, 500), D.muted); if (i === 0) { ctx.fillStyle = '#A89A86'; rrect(ctx, x0 + 330, y0 + 60, 150, 110, 12); ctx.fill(); ctx.fillStyle = COL.lime; rrect(ctx, x0 + 380, y0 + 100, 90, 60, 10); ctx.fill(); }
        if (i === 1) { for (let j = 0; j < 3; j++) { const y = y0 + 80 + j * 34, ph = t * 2 + j; line(ctx, poly(x0 + 320, x0 + 490, (x) => y + Math.sin(x / 18 + ph) * 8, 30), col, 4); } }
        if (i === 2) hourglass(ctx, x0 + 420, y0 + 110, 100, col, (t * 0.2) % 1); });
      show(ctx, t, t2, 1e9, () => L.forEach((s2, j) => text(ctx, '· ' + s2, x0 + 30, y0 + 220 + j * 56, fS(30, 700), D.fg))); }); }));
    show(ctx, t, u(35), 1e9, () => { const x0 = 140, y0 = 660, w = 1640, h = 280; panel(ctx, x0, y0, w, h, {}); text(ctx, 'CONTOH', x0 + 30, y0 + 46, fM(18, 700), ACC);
      const Q = [['batu gamping', ACC, tw('gamping', u(35))], ['+ pelarutan air hujan', RED, tw('dilarutkan', u(35))], ['+ ratusan ribu tahun', BLU, tw('ratusan', u(35))]];
      Q.forEach(([s, col, tt], i) => show(ctx, t, tt, 1e9, () => text(ctx, s, x0 + 40 + i * 380, y0 + 116, fS(32, 700), col)));
      show(ctx, t, tw('karst', u(35)), 1e9, () => { text(ctx, '= karst · Gunung Sewu', x0 + 1180, y0 + 116, fS(32, 700), GRN); const base = y0 + h - 30; ctx.fillStyle = '#7D9C5A'; ctx.beginPath(); ctx.moveTo(x0 + 40, base); for (let i = 0; i <= 16; i++) { const x = x0 + 40 + i * 100; ctx.quadraticCurveTo(x + 25, base - 90 - 20 * Math.sin(i * 1.7), x + 50, base - 4); ctx.quadraticCurveTo(x + 75, base, x + 100, base); } ctx.lineTo(x0 + 1640, base); ctx.closePath(); ctx.fill(); });
      show(ctx, t, u(36), 1e9, () => pill(ctx, 'bahan berbeda → hasil berbeda', x0 + w / 2, y0 + 200, DARK, 28)); });
  });
}
// ---------------------------------------------------------------- Bab 5 map
const TH = [['Isi Bumi', 0], ['Lempeng bergerak', 0], ['Mineral & batuan', 0], ['Waktu geologi', 0], ['Tenaga endogen', 0], ['Pelapukan, lereng, tanah', 1], ['Sungai', 1], ['Karst, pesisir, es, angin', 1], ['Bentuk lahan & penggunaan lahan', 2]];
function sPeta(ctx, t) {
  scene(ctx, t, 'peta', () => { const a = SC.peta[0];
    headline(ctx, 'Peta Bab 5', 140, 150, 60, D.fg, t, a + 0.1);
    const tt = [u(38), tw('mineral', u(38)), tw('mineral', u(38)), tw('waktu', u(38)), tw('tenaga', u(38)), u(40), tw('sungai,', u(40)), tw('karst,', u(40)), u(41)];
    const hot = [1, 2, 6]; const hk = pe(t, u(42), 0.6);
    TH.forEach(([s, g], i) => show(ctx, t, tt[i], 1e9, () => { const col = [RED, BLU, GRN][g]; const cx = 170 + (i % 3) * 550, cy = 250 + Math.floor(i / 3) * 210, w = 520, h = 180; const isH = hot.includes(i);
      ctx.save(); ctx.globalAlpha *= (hk > 0 && !isH) ? 1 - 0.55 * hk : 1; panel(ctx, cx, cy, w, h, { acc: col }); text(ctx, `TAHAP ${i + 1}`, cx + 30, cy + 46, fM(18, 700), col); text(ctx, s, cx + 30, cy + 110, fS(i === 8 ? 28 : 36, 700), D.fg); ctx.restore();
      if (isH && hk > 0) { ctx.save(); ctx.globalAlpha *= hk; ctx.strokeStyle = SUN; ctx.lineWidth = 6; rrect(ctx, cx - 6, cy - 6, w + 12, h + 12, 14); ctx.stroke(); tag(ctx, 'SERING MUNCUL', cx + w - 210, cy + 18, '#B07A10', { size: 18 }); ctx.restore(); } }));
    show(ctx, t, u(39), 1e9, () => { tag(ctx, 'tenaga endogen', 170, 900, RED, { size: 22 }); });
    show(ctx, t, u(39), 1e9, () => { tag(ctx, '→ tenaga eksogen', 420, 900, BLU, { size: 22 }); });
    show(ctx, t, u(41), 1e9, () => { tag(ctx, '→ penerapan', 720, 900, GRN, { size: 22 }); });
    show(ctx, t, u(43), 1e9, () => pill(ctx, 'tektonik · mineral & batuan · sungai = wajib kuasai', 1250, 912, '#B07A10', 26));
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[EV[0], EV[1], 13, 175, 22], [EV[0], EV[1], 11, 210, 18], [EV[0], EV[1], 16, 140, 28]][k]; EA.orbit(S, C[0], C[1], -1.2, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-01', title: 'Konsep Dasar: Bumi Dibangun dari Dalam, Dikikis dari Luar', sub: 'tenaga endogen · tenaga eksogen · bahan–proses–waktu · peta Bab 5', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 1 · Fondasi: isi Bumi', next: 'B05-02 · Lapisan Bumi dan Litosfer–Astenosfer',
  gl: (t) => ['hook', 'merapi'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['endogen', 7], ['eksogen', 15], ['tarik', 20], ['merapi', 24], ['bpw', 28], ['peta', 37], ['soal', 44], ['jebakan', 51], ['ringkas', 60], ['outro', 64]],
  TERMS: [['Tenaga endogen', 'endogenic forces', '', 7], ['Tenaga eksogen', 'exogenic forces', '', 15], ['Gerakan massa', 'mass wasting', '', () => tw('gerakan', u(17))], ['Pengendapan', 'deposition', '', () => tw('pengendapan', u(17))], ['Bentuk lahan', 'landform', '', 28]],
  soal: {
    q: 'Manakah peristiwa yang terutama disebabkan oleh tenaga eksogen?',
    opts: ['Terangkatnya Pegunungan Himalaya', 'Terbentuknya Sesar Semangko di Sumatra', 'Letusan Gunung Tambora', 'Terbentuknya Delta Mahakam', 'Intrusi magma di bawah gunung api'], ans: 3, optFs: 30,
    ansT: () => u(48),
    steps: () => [[u(48), 'Delta = pengendapan oleh sungai', 1, 32], [u(49), 'sungai: gravitasi + hujan', 0, 30], [u(49) + 4, 'hujan ← energi matahari', 0, 30], [u(50), 'pilihan lain → endogen', 0, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(52), 'Tenaga eksogen hanya merusak', 'Juga membangun: delta, gumuk pasir, dataran banjir', u(54)], [u(56), 'Longsor akibat gempa = endogen', 'Gempa = pemicu · longsor = gerakan massa (eksogen)', u(58)]] },
  ringkas: { items: () => [[u(61), 'Endogen: panas dalam Bumi → membangun relief'], [u(61) + 3, 'tektonisme · vulkanisme · gempa'], [u(62), 'Eksogen: matahari + gravitasi → meratakan relief'], [u(63), 'Bentuk lahan = bahan + proses + waktu']] },
  scenes: { hero: sHero, hook: sHook, endogen: sEndogen, eksogen: sEksogen, tarik: sTarik, merapi: sMerapi, bpw: sBpw, peta: sPeta },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Md = await EA.loadEarth('merapi'); MP = EA.earthSet(Md, { exag: 1.5, sunEl: 38, sunAz: 110, fogNear: 30, fogFar: 90, exposure: 1.05 });
    const Sd = await EA.loadEarth('everest'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.0, sunEl: 34, sunAz: 120, fogNear: 22, fogFar: 70, exposure: 1.05 }); },
});
