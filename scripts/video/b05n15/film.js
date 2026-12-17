// B05-15 · Umur Batuan dan Skala Waktu Geologi · OSNGEO.id — Bab 5 (kit4): Toba 3-D + peta sebaran abu, umur relatif vs absolut, fosil indeks (rentang hidup singkat, sebaran luas), atom yang meluruh di depan mata + kurva waktu paruh, tiga jam radiometrik, pita skala waktu 4,6 miliar tahun dengan perbesaran Fanerozoikum, peta Paparan Sunda & Sahul yang muncul saat muka laut turun 120 m.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC, LAY } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 357.9;
const ACC = '#2F8A55', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0', SUN = '#E9A520';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let ST = null, W50 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// ---------------------------------------------------------------- hook: Toba 3-D + ash map
const AX = [68, 125, -12, 28];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(ST, 98.85, 2.6, 0, lerp(80, 55, k), lerp(160, 210, k), lerp(48, 34, k)); G3.renderSet(ctx, ST, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DANAU TOBA · SUMATRA UTARA', 'Kaldera letusan ± 74.000 tahun lalu');
    show(ctx, t, a + 0.8, 1e9, () => { const P = scr(ST, 98.72, 2.6, 0.05); tag(ctx, 'Pulau Samosir', P[0], P[1], DARK, { size: 20, align: 'center' }); const Q = scr(ST, 98.95, 2.48, 0.02); tag(ctx, 'kaldera Toba', Q[0], Q[1], BLU, { size: 20, align: 'center' }); });
    const kp = pe(t, u(1), 0.6); if (kp > 0) { const MB = { x: W - 760, y: 230, w: 700, h: 500 }; ctx.save(); ctx.globalAlpha = kp; panel(ctx, MB.x - 10, MB.y - 10, MB.w + 20, MB.h + 20, { acc: RED }); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 10); ctx.clip(); const pj = G.mapProj(MB, AX); if (W50) G.drawMap(ctx, G.subset(W50, AX), pj, { t, waves: false }); const s = ease(clamp((t - u(1)) / 3)); const [tx, ty] = pj(98.8, 2.6); const g = ctx.createRadialGradient(tx, ty, 5, tx, ty, 420 * s); g.addColorStop(0, 'rgba(110,100,95,0.75)'); g.addColorStop(1, 'rgba(110,100,95,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(tx - 120 * s, ty - 40 * s, 420 * s, 230 * s, -0.25, 0, 7); ctx.fill(); dot(ctx, tx, ty, 8, RED); ctx.restore(); if (s > 0.6) { const [ix, iy] = pj(79, 21); tag(ctx, 'India', ix, iy, DARK, { size: 18, align: 'center' }); const [cx, cy] = pj(113, 12); tag(ctx, 'Laut Cina Selatan', cx, cy, BLU, { size: 18, align: 'center' }); } }
    show(ctx, t, u(2), 1e9, () => popAt(ctx, t, u(2), 560, 900, () => pill(ctx, 'dari mana angka 74.000 tahun?', 0, 0, DARK, 30)));
    show(ctx, t, u(4), 1e9, () => popAt(ctx, t, u(4), 560, 1000, () => pill(ctx, 'jam alami di dalam batuan', 0, 0, GRN, 30)));
  }, { bg: false });
}
// ---------------------------------------------------------------- relative vs absolute
function sJudul(ctx, t) {
  scene(ctx, t, 'judul', () => { const a = SC.judul[0];
    const k1 = pp(t, u(8)); if (k1 > 0) { const x0 = 140, y0 = 260; ctx.save(); ctx.globalAlpha *= Math.min(1, k1); panel(ctx, x0, y0, 780, 700, { acc: BLU }); text(ctx, 'UMUR RELATIF', x0 + 30, y0 + 60, fS(40, 700), BLU); text(ctx, 'relative age', x0 + 30, y0 + 104, fF(28), PUR); const L = ['#E6D3A6', '#CDAA6C', '#B98B52', '#9C7A52']; L.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x0 + 60, y0 + 160 + i * 100, 360, 100); }); arrow(ctx, x0 + 480, y0 + 540, x0 + 480, y0 + 180, BLU, 6, 18); text(ctx, 'lebih muda', x0 + 510, y0 + 200, fS(26, 700), GRN); text(ctx, 'lebih tua', x0 + 510, y0 + 540, fS(26, 700), RED); text(ctx, 'tanpa angka tahun', x0 + 60, y0 + 640, fM(22, 700), D.muted); ctx.restore(); }
    const k2 = pp(t, u(9)); if (k2 > 0) { const x0 = 1000, y0 = 260; ctx.save(); ctx.globalAlpha *= Math.min(1, k2); panel(ctx, x0, y0, 780, 700, { acc: GRN }); text(ctx, 'UMUR ABSOLUT', x0 + 30, y0 + 60, fS(40, 700), GRN); text(ctx, 'absolute age', x0 + 30, y0 + 104, fF(28), PUR); const n = Math.round(74000 * ease(clamp((t - u(9)) / 2.5)) / 100) * 100; text(ctx, n.toLocaleString('id-ID'), x0 + 390, y0 + 400, fS(120, 700), DARK, 'center'); text(ctx, 'tahun', x0 + 390, y0 + 470, fS(40, 700), D.muted, 'center'); text(ctx, 'dalam satuan tahun', x0 + 60, y0 + 640, fM(22, 700), D.muted); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Dua cara menyatakan umur batuan', 140, 150, 54, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- index fossils
function trilobite(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#5A4A3A'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 24, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#D9C9A4'; ctx.lineWidth = 2; for (let i = -2; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-14, i * 6); ctx.lineTo(14, i * 6); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-5, -22); ctx.lineTo(-5, 22); ctx.moveTo(5, -22); ctx.lineTo(5, 22); ctx.stroke(); ctx.restore(); }
function ammonite(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#8A6A4A'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#E8D9B0'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let a2 = 0; a2 < 14; a2 += 0.2) { const r = 22 * a2 / 14; ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r); } ctx.stroke(); ctx.restore(); }
function sFosil(ctx, t) {
  scene(ctx, t, 'fosil', () => { const a = SC.fosil[0];
    // range chart: time vs species
    const B = { x: 140, y: 280, w: 900, h: 600 }; ctx.fillStyle = '#fff'; rrect(ctx, B.x, B.y, B.w, B.h, 16); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); text(ctx, 'tua', B.x + 20, B.y + B.h - 16, fM(16, 700), RED); text(ctx, 'muda', B.x + 20, B.y + 34, fM(16, 700), GRN);
    const SPx = [[0.1, 0.95, 'spesies A', 0], [0.45, 0.58, 'FOSIL INDEKS', 1], [0.2, 0.8, 'spesies C', 0], [0.05, 0.6, 'spesies D', 0]];
    SPx.forEach(([y0, y1, s, idx], i) => { const k = pe(t, a + 0.4 + i * 0.3, 0.8); if (k <= 0) return; const x = B.x + 180 + i * 180; const ya = B.y + B.h - 40 - y0 * (B.h - 80), yb = B.y + B.h - 40 - lerp(y0, y1, ease(k)) * (B.h - 80); ctx.strokeStyle = idx ? RED : '#B8AE9C'; ctx.lineWidth = idx ? 26 : 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, ya); ctx.lineTo(x, yb); ctx.stroke(); ctx.lineCap = 'butt'; text(ctx, s, x, B.y + B.h + 30, fM(16, 700), idx ? RED : D.muted, 'center'); });
    show(ctx, t, tw('singkat', u(11)), 1e9, () => tag(ctx, 'rentang hidup SINGKAT', B.x + 380, B.y + 220, RED, { size: 20 }));
    // wide distribution map
    const k2 = pe(t, tw('luas.', u(11)), 0.6); if (k2 > 0) { const MB = { x: 1120, y: 280, w: 660, h: 380 }; const ext = [-170, 180, -60, 75]; ctx.save(); ctx.globalAlpha = k2; rrect(ctx, MB.x, MB.y, MB.w, MB.h, 14); ctx.clip(); const pj = G.mapProj(MB, ext); if (W50) G.drawMap(ctx, W50, pj, { t, waves: false, depth: 3 }); [[-100, 40], [10, 50], [120, 35], [-60, -20], [140, -25], [30, 0], [80, 20]].forEach(([lo, la], i) => { const kk = pp(t, tw('luas.', u(11)) + i * 0.12); if (kk > 0) dot(ctx, ...pj(lo, la), 10 * kk, RED); }); ctx.restore(); text(ctx, 'tersebar LUAS', MB.x, MB.y + MB.h + 40, fS(28, 700), RED); }
    show(ctx, t, tw('seumur.', u(12)), 1e9, () => { panel(ctx, 1120, 760, 660, 120, { acc: GRN }); text(ctx, 'fosil indeks sama → lapisan SEUMUR', 1144, 830, fS(26, 700), GRN); });
    const k3 = pp(t, u(13)); if (k3 > 0) { ctx.fillStyle = 'rgba(246,241,230,0.94)'; ctx.fillRect(0, 900, W, 180); trilobite(ctx, 300, 990, 2.4 * k3); text(ctx, 'Trilobita → Paleozoikum', 380, 1004, fS(30, 700), D.fg); show(ctx, t, tw('amonit', u(13)), 1e9, () => { ammonite(ctx, 1080, 990, 2.4); text(ctx, 'Amonit → Mesozoikum', 1160, 1004, fS(30, 700), D.fg); }); }
    if (PL.on) return; headline(ctx, 'Fosil indeks', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'index fossil', 520, 150, fF(36), PUR));
  });
}
// ---------------------------------------------------------------- radiometric: atoms decaying + curve
function sRadio(ctx, t) {
  scene(ctx, t, 'radio', () => { const a = SC.radio[0]; const t0 = u(15); const HL = 3.2; const nT = Math.max(0, (t - t0) / HL); const shownN = t > u(19) ? Math.min(3, (t - u(19)) / 2.6) : Math.min(nT, 3);
    const B = { x: 140, y: 280, w: 640, h: 640 }; ctx.fillStyle = '#fff'; rrect(ctx, B.x, B.y, B.w, B.h, 16); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke();
    let left = 0; for (let i = 0; i < 64; i++) { const life = -Math.log(1 - (R(i * 7 + 3) * 0.999)) / Math.LN2; const alive = life > shownN; if (alive) left++; const x = B.x + 50 + (i % 8) * 77, y = B.y + 50 + Math.floor(i / 8) * 77; const fl = !alive && life > shownN - 0.15 ? 1 : 0; dot(ctx, x, y, 26, alive ? GRN : '#C9C2B0'); if (fl) { ctx.strokeStyle = SUN; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke(); } }
    text(ctx, `sisa induk: ${Math.round(100 * Math.pow(0.5, shownN))}%`, B.x, B.y + B.h + 50, fS(32, 700), GRN); dot(ctx, B.x + 440, B.y + B.h + 40, 14, GRN); text(ctx, 'induk', B.x + 462, B.y + B.h + 48, fM(18, 700), D.muted); dot(ctx, B.x + 560, B.y + B.h + 40, 14, '#C9C2B0'); text(ctx, 'anak', B.x + 582, B.y + B.h + 48, fM(18, 700), D.muted);
    // curve
    const C = { x: 900, y: 300, w: 880, h: 460 }; const kc = pe(t, u(16), 0.6); if (kc > 0) { ctx.save(); ctx.globalAlpha = kc; ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(C.x, C.y + C.h); ctx.lineTo(C.x + C.w, C.y + C.h); ctx.stroke(); text(ctx, '100%', C.x - 12, C.y + 8, fM(16, 700), D.muted, 'right'); text(ctx, 'jumlah waktu paruh (n)', C.x + C.w, C.y + C.h + 44, fM(18, 700), D.muted, 'right'); for (let n = 1; n <= 4; n++) text(ctx, String(n), C.x + n * C.w / 4, C.y + C.h + 28, fM(18, 700), D.muted, 'center');
      ctx.strokeStyle = GRN; ctx.lineWidth = 6; ctx.beginPath(); const nn = Math.max(shownN, 0.01); for (let s = 0; s <= nn; s += 0.02) ctx.lineTo(C.x + s * C.w / 4, C.y + C.h - Math.pow(0.5, s) * C.h); ctx.stroke(); [1, 2, 3].forEach((n) => { if (shownN < n) return; const x = C.x + n * C.w / 4, y = C.y + C.h - Math.pow(0.5, n) * C.h; ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, C.y + C.h); ctx.lineTo(x, y); ctx.lineTo(C.x, y); ctx.stroke(); ctx.setLineDash([]); dot(ctx, x, y, 10, RED); tag(ctx, ['50%', '25%', '12,5%'][n - 1], x + 14, y - 30, RED, { size: 20 }); }); ctx.restore(); text(ctx, 'waktu paruh · half-life', C.x, C.y - 24, fS(28, 700), ACC); }
    const kf = pp(t, u(17)); if (kf > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, kf); panel(ctx, 900, 840, 880, 170, { acc: DARK }); text(ctx, 'N = N₀ × (½)ⁿ', 930, 912, fS(46, 700), DARK); show(ctx, t, tw('n', u(18)), 1e9, () => text(ctx, 'n = umur ÷ waktu paruh', 930, 972, fM(24, 700), BLU)); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Penanggalan radiometrik', 140, 150, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'radiometric dating', 860, 150, fF(34), PUR)); show(ctx, t, tw('tetap.', u(15)), 1e9, () => tag(ctx, 'meluruh dengan laju TETAP', 140, 240, GRN, { size: 20 }));
  });
}
function sMetode(ctx, t) {
  scene(ctx, t, 'metode', () => { const a = SC.metode[0];
    const C = [['Uranium–timbal', 'U–Pb', 'waktu paruh: miliaran tahun', 'batuan sangat tua', BLU, tw('uranium-timbal', u(20))], ['Kalium–argon', 'K–Ar', 'waktu paruh: ±1,3 miliar tahun', 'batuan vulkanik tua', PUR, tw('kalium-argon,', u(20))], ['Karbon-14', 'C-14', 'waktu paruh: ±5.730 tahun', 'kayu, arang, tulang, cangkang · di bawah ±50.000 tahun', GRN, u(21)]];
    C.forEach(([s, sym, hl, use, col, ti], i) => { const k = pp(t, ti); if (k <= 0) return; const y = 260 + i * 250; ctx.save(); ctx.globalAlpha *= Math.min(1, k); panel(ctx, 140, y, 1640, 220, { acc: col }); ctx.fillStyle = col; rrect(ctx, 170, y + 30, 220, 160, 16); ctx.fill(); text(ctx, sym, 280, y + 132, fS(56, 700), '#fff', 'center'); text(ctx, s, 430, y + 82, fS(40, 700), D.fg); text(ctx, hl, 430, y + 136, fM(22, 700), col); text(ctx, use, 430, y + 180, fM(20, 700), D.muted); const sp = i === 2 ? 0.4 : 0.03; const ang = t * sp * 6; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(1660, y + 110, 60, 0, 7); ctx.stroke(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1660, y + 110); ctx.lineTo(1660 + Math.cos(ang - 1.57) * 48, y + 110 + Math.sin(ang - 1.57) * 48); ctx.stroke(); ctx.lineCap = 'butt'; ctx.restore(); });
    if (PL.on) return; headline(ctx, 'Tiga jam radiometrik', 140, 150, 56, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- geologic time scale
const ERA = [['Prakambrium', 4600, 541, '#B5677A'], ['Paleozoikum', 541, 252, '#5E9C82'], ['Mesozoikum', 252, 66, '#6FA7C7'], ['Kenozoikum', 66, 0, '#E9B44C']];
const EV = [[['pembentukan Bumi', 'kerak benua pertama', 'kehidupan bersel tunggal', 'oksigen di atmosfer'], 24], [['ledakan kehidupan Kambrium', 'ikan · tumbuhan darat', 'hutan rawa → batu bara', 'Pangea terbentuk', '☠ kepunahan akhir Perm'], 26], [['dinosaurus', 'Trias · Jura · Kapur', 'Pangea pecah', '☄ meteor Chicxulub'], 29], [['mamalia & manusia', 'Tersier: Himalaya terangkat, batuan & migas Indonesia', 'Kuarter: zaman es, manusia modern'], 32]];
function timeBar(ctx, t, cur, { y = 300, zoom = 1 } = {}) { const X0 = 140, XW = 1640; const tx = (ma) => X0 + (4600 - ma) / 4600 * XW; ERA.forEach(([s, a0, a1, c], i) => { const x0 = tx(a0), x1 = tx(a1); ctx.fillStyle = c; ctx.globalAlpha = cur < 0 || cur === i ? 1 : 0.45; ctx.fillRect(x0, y, x1 - x0, 80); ctx.globalAlpha = 1; }); text(ctx, '4,6 miliar th', X0, y - 16, fM(16, 700), D.muted); text(ctx, 'sekarang', X0 + XW, y - 16, fM(16, 700), D.muted, 'right'); text(ctx, 'Prakambrium · hampir 90% sejarah Bumi', X0 + 20, y + 50, fS(26, 700), '#fff');
  if (zoom > 0) { const zx0 = tx(541); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.moveTo(zx0, y + 80); ctx.lineTo(X0 + XW, y + 80); ctx.lineTo(X0 + XW, y + 140); ctx.lineTo(X0, y + 140); ctx.closePath(); ctx.globalAlpha = zoom; ctx.fill(); const zt = (ma) => X0 + (541 - ma) / 541 * XW; ERA.slice(1).forEach(([s, a0, a1, c], j) => { const i = j + 1; const x0 = zt(a0), x1 = zt(a1); ctx.fillStyle = c; ctx.globalAlpha = zoom * (cur < 0 || cur === i ? 1 : 0.45); ctx.fillRect(x0, y + 140, x1 - x0, 90); ctx.globalAlpha = zoom; text(ctx, s, (x0 + x1) / 2, y + 196, fS(26, 700), '#fff', 'center'); text(ctx, `${a0} jt`, x0 + 6, y + 260, fM(16, 700), D.muted); }); text(ctx, '0', X0 + XW, y + 260, fM(16, 700), D.muted, 'right'); [[252, '☠ Perm'], [66, '☄ Chicxulub']].forEach(([ma, s]) => { const x = zt(ma); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 130); ctx.lineTo(x, y + 240); ctx.stroke(); }); ctx.globalAlpha = 1; } }
function sSkala(ctx, t) {
  scene(ctx, t, 'skala', () => { const a = SC.skala[0]; const TT = [u(23), u(25), u(28), u(31)]; let cur = -1; TT.forEach((x, i) => { if (t >= x) cur = i; });
    timeBar(ctx, t, cur, { zoom: ease(pe(t, a + 1.2, 1)) });
    if (cur >= 0) { const [s, a0, a1, c] = ERA[cur]; const x0 = 140, y0 = 640; panel(ctx, x0, y0, 1640, 380, { acc: c }); text(ctx, s, x0 + 30, y0 + 66, fS(48, 700), D.fg); text(ctx, a1 ? `${a0 >= 1000 ? (a0 / 1000).toLocaleString('id-ID') + ' miliar' : a0 + ' juta'} – ${a1} juta tahun lalu` : `${a0} juta tahun lalu – sekarang`, x0 + 30, y0 + 112, fM(22, 700), D.muted);
      const [L, ui] = EV[cur]; L.forEach((e, i) => { const ti = TT[cur] + 0.6 + i * Math.max(0.5, (u(ui) + 2 - TT[cur]) / L.length); const k = pp(t, Math.min(ti, u(ui) + i * 0.7)); if (k <= 0) return; popAt(ctx, t, Math.min(ti, u(ui) + i * 0.7), x0 + 60 + (i % 2) * 800, y0 + 180 + Math.floor(i / 2) * 80, () => { dot(ctx, 0, -8, 9, e.startsWith('☠') || e.startsWith('☄') ? RED : c); text(ctx, e, 24, 0, fS(28, 700), D.fg); }); }); }
    if (PL.on) return; headline(ctx, 'Skala waktu geologi', 140, 150, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'geologic time scale', 740, 150, fF(34), PUR));
  });
}
// ---------------------------------------------------------------- Sunda & Sahul
const SX = [92, 152, -14, 14];
const SUNDA = [[95, 6], [98, 8.5], [100, 13], [103, 12], [106, 10], [109, 11], [110, 7], [113, 5], [116, 7.5], [119, 5.5], [118.5, 1], [117.6, -2], [116.6, -4.5], [117.5, -8.6], [115, -9], [110, -8.6], [105, -6.8], [102, -4.8], [99.5, -1.5], [97, 1.2], [95, 3.5]];
const SAHUL = [[130.2, -8.6], [131.8, -4.6], [134, -3.8], [138, -5.2], [141, -2.4], [145, -4], [148, -8], [147.5, -10.6], [143.5, -11], [142.5, -13.8], [136, -12], [131, -13.2], [126, -13.8], [124, -14], [123.5, -12.5], [127, -10.8]];
const WALL = [[115.7, -9.5], [115.8, -8.3], [116.9, -4], [118.3, -1], [119.5, 1.5], [120, 4], [120.6, 7.5]];
const RIV = [[[105.5, -5.5], [108, -4.8], [111, -5], [114, -5.5], [116.5, -6.4]], [[104.5, -1], [106, 1], [107, 4], [107.5, 7]], [[110, 1.5], [108.5, 3.5], [107.5, 5.5]]];
function sSunda(ctx, t) {
  scene(ctx, t, 'sunda', () => { const a = SC.sunda[0]; const MB = { x: 0, y: 0, w: W, h: H }; const pj = G.mapProj(MB, SX); const kL = ease(pe(t, u(36) + 0.6, 3));
    ctx.fillStyle = '#CFE3EF'; ctx.fillRect(0, 0, W, H); [SUNDA, SAHUL].forEach((P, i) => { const ti = i === 0 ? tw('Sunda,', u(37)) : tw('Sahul,', u(37)); const k = Math.min(kL, ease(pe(t, Math.min(ti, u(36) + 1 + i), 1.2))); if (k <= 0) return; ctx.fillStyle = mixC('#CFE3EF', '#D9C69A', k); ctx.beginPath(); P.forEach(([lo, la]) => ctx.lineTo(...pj(lo, la))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = `rgba(168,145,106,${k})`; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); });
    if (W50) G.drawMap(ctx, G.subset(W50, SX), pj, { t, sea: 'rgba(0,0,0,0)', waves: false });
    const kr = pe(t, tw('sungai', u(38)), 1.5); if (kr > 0) RIV.forEach((r) => { ctx.strokeStyle = '#3E7FB8'; ctx.lineWidth = 5; ctx.beginPath(); const n = Math.max(2, Math.ceil(r.length * kr)); r.slice(0, n).forEach(([lo, la]) => ctx.lineTo(...pj(lo, la))); ctx.stroke(); });
    if (kr > 0) { const P = pj(111, -4.4); tag(ctx, 'lembah sungai purba (dasar Laut Jawa)', P[0], P[1], BLU, { size: 20, align: 'center' }); }
    const kw = pe(t, u(38), 1.2); if (kw > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.setLineDash([16, 10]); ctx.beginPath(); WALL.forEach(([lo, la], i) => { if (i / WALL.length <= kw) ctx.lineTo(...pj(lo, la)); }); ctx.stroke(); ctx.setLineDash([]); const A = pj(103, 5.2), B = pj(136, 1); tag(ctx, 'fauna mirip ASIA', A[0], A[1], GRN, { size: 24, align: 'center' }); tag(ctx, 'fauna mirip AUSTRALIA', B[0], B[1], BRN, { size: 24, align: 'center' }); }
    if (kL > 0) { const S = pj(106, 2.5); tag(ctx, 'PAPARAN SUNDA', S[0], S[1], DARK, { size: 26, align: 'center' }); const Q = pj(137, -9.5); tag(ctx, 'PAPARAN SAHUL', Q[0], Q[1], DARK, { size: 26, align: 'center' }); }
    // sea-level gauge
    show(ctx, t, u(36), 1e9, () => { const x0 = W - 300, y0 = 260; panel(ctx, x0, y0, 240, 520, { acc: BLU }); const lv = ease(clamp((t - u(36)) / 3)); ctx.fillStyle = '#9CC6E0'; ctx.fillRect(x0 + 60, y0 + 80 + lv * 320, 120, 400 - lv * 320); ctx.strokeStyle = DARK; ctx.lineWidth = 2; ctx.strokeRect(x0 + 60, y0 + 80, 120, 400); text(ctx, `−${Math.round(120 * lv)} m`, x0 + 120, y0 + 60, fS(36, 700), BLU, 'center'); text(ctx, 'muka laut', x0 + 120, y0 + 510, fM(16, 700), D.muted, 'center'); });
    if (PL.on) return; cap(ctx, t, a + 0.2, 'ZAMAN ES PLEISTOSEN', 'Paparan Sunda dan Sahul menjadi daratan');
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  if (k === 0) { timeBar(ctx, t, -1, { y: 340, zoom: 1 }); return; }
  if (k === 1) { const C = { x: 260, y: 200, w: 1400, h: 680 }; ctx.strokeStyle = DARK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(C.x, C.y + C.h); ctx.lineTo(C.x + C.w, C.y + C.h); ctx.stroke(); ctx.strokeStyle = GRN; ctx.lineWidth = 12; ctx.beginPath(); for (let s = 0; s <= 4; s += 0.02) ctx.lineTo(C.x + s * C.w / 4, C.y + C.h - Math.pow(0.5, s) * C.h); ctx.stroke(); [1, 2, 3].forEach((n) => dot(ctx, C.x + n * C.w / 4, C.y + C.h - Math.pow(0.5, n) * C.h, 20, RED)); return; }
  const pj = G.mapProj({ x: 0, y: 0, w: W, h: H }, SX); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(0, 0, W, H); [SUNDA, SAHUL].forEach((P) => { ctx.fillStyle = '#D9C69A'; ctx.beginPath(); P.forEach(([lo, la]) => ctx.lineTo(...pj(lo, la))); ctx.closePath(); ctx.fill(); }); if (W50) G.drawMap(ctx, G.subset(W50, SX), pj, { t, sea: 'rgba(0,0,0,0)', waves: false }); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-15', title: 'Umur Batuan dan Skala Waktu Geologi', sub: 'umur relatif & fosil indeks · waktu paruh & C-14 · Prakambrium → Kenozoikum · Paparan Sunda–Sahul', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 4 · Waktu geologi', next: 'B05-16 · Membaca Peta dan Penampang Geologi',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['judul', 5], ['fosil', 10], ['radio', 14], ['metode', 20], ['skala', 22], ['sunda', 35], ['soal', 39], ['jebakan', 47], ['ringkas', 56], ['outro', 62]],
  TERMS: [['Umur relatif', 'relative age', '', 8], ['Umur absolut', 'absolute age', '', 9], ['Fosil indeks', 'index fossil', '', 10], ['Penanggalan radiometrik', 'radiometric dating', '', 14], ['Waktu paruh', 'half-life', '', 16], ['Skala waktu geologi', 'geologic time scale', '', 22]],
  soal: {
    q: 'Sisa kayu yang tertimbun endapan lahar mengandung 25% karbon-14 dibandingkan kayu segar. Jika waktu paruh karbon-14 adalah 5.730 tahun, berapa umur endapan lahar itu?',
    opts: ['2.865 tahun', '5.730 tahun', '11.460 tahun', '17.190 tahun', '22.920 tahun'], ans: 2, optFs: 30,
    ansT: () => u(44),
    steps: () => [[u(45), '25% = (½)² → n = 2 waktu paruh', 0, 30], [u(46), '2 × 5.730 = 11.460 tahun (akhir Pleistosen)', 1, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(49), 'Peluruhan dianggap lurus: 2 waktu paruh = habis', 'Tiap waktu paruh hilang separuh dari SISA → tersisa 25%', u(50)], [u(53), 'C-14 untuk batuan beku berumur jutaan tahun', 'C-14 hanya organik di bawah ±50.000 th; batuan tua: U–Pb / K–Ar', u(54)]] },
  ringkas: { items: () => [[u(57), 'Umur relatif: stratigrafi + fosil indeks (trilobita, amonit)'], [u(58), 'Umur absolut: penanggalan radiometrik'], [u(59), 'N = N₀ × (½)ⁿ · waktu paruh C-14 ±5.730 tahun'], [u(60), 'Prakambrium → Paleozoikum → Mesozoikum → Kenozoikum'], [u(61), 'Pleistosen: Paparan Sunda & Sahul menjadi daratan']] },
  scenes: { hero: sHero, hook: sHook, judul: sJudul, fosil: sFosil, radio: sRadio, metode: sMetode, skala: sSkala, sunda: sSunda },
  async init() { W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    await G3.initGL({ exposure: 0.85 });
    const Td = await EA.loadEarth('toba'); ST = EA.earthSet(Td, { exag: 2.0, sunEl: 38, sunAz: 120, fogNear: 60, fogFar: 220, exposure: 1.1 }); },
});
