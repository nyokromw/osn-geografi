// B05-19 · Produk, Gejala Pascavulkanik, dan Manfaat · OSNGEO.id — Bab 5 (kit4): Dataran Tinggi Dieng 3-D dengan CO₂ dari Kawah Sinila yang mengalir ke cekungan (1979); tefra yang jatuh lalu tersortir menurut ukuran (abu–lapili–bom & blok, bom berputar membulat vs blok bersudut) + molekul gas; satu bentang gunung api untuk bahaya: awan panas, lahar letusan & lahar hujan, hujan abu, tsunami, aerosol stratosfer + grafik suhu; lima gejala pascavulkanik hidup (mofet: CO₂ tenggelam, O₂ turun); peta 127 gunung api aktif + status Level I–IV + tipe A/B/C dengan garis waktu sejak 1600; Dieng 3-D untuk manfaat.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC, grain } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 345.6;
const ACC = '#B8452B', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0', SUN = '#E9A520', LAVA = '#FF7A1A', ASH = '#6E6862', MAG = '#D2543A', WAT = '#5FA3D0', CO2 = '#8E7CC3';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let SD = null, W50 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
function puff(ctx, x, y, r, col, a = 1) { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, mixC(col, '#ffffff', 0.25)); g.addColorStop(1, col); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
function glow(ctx, pts, w) { if (pts.length < 2) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; [[w * 2.6, 'rgba(255,120,30,0.25)'], [w, '#FF8A1E'], [w * 0.4, '#FFE08A']].forEach(([lw, c]) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); }); ctx.restore(); }
// ---------------------------------------------------------------- hook: Dieng, Sinila 1979
const SIN = [109.861, -7.206]; const CO2P = [[109.861, -7.206], [109.866, -7.213], [109.872, -7.219], [109.879, -7.224], [109.886, -7.228]];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SD, 109.875, -7.212, 0, lerp(12, 8, k), lerp(160, 205, k), lerp(42, 30, k)); G3.renderSet(ctx, SD, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DIENG · JAWA TENGAH', '20 Februari 1979 · Kawah Sinila');
    show(ctx, t, a + 1, 1e9, () => { const P = scr(SD, ...SIN, 0.04); tag(ctx, 'Kawah Sinila', P[0], P[1] - 24, RED, { size: 20, align: 'center' }); for (let i = 0; i < 6; i++) { const q = (t * 0.5 + i / 6) % 1; puff(ctx, P[0] + (R(i) - 0.5) * 30, P[1] - 20 - q * 90, 10 + q * 26, '#E8E4DE', 0.7 * (1 - q)); } });
    const kf = clamp((t - u(1)) / 4); if (kf > 0) { const P = CO2P.map(([lo, la]) => scr(SD, lo, la, 0.01)); for (let i = 0; i < 60; i++) { const f = ((t * 0.12 + R(i)) % 1) * kf; const n = f * (P.length - 1), j = Math.floor(n), fr = n - j; if (j + 1 >= P.length) continue; const x = lerp(P[j][0], P[j + 1][0], fr) + (R(i + 3) - 0.5) * 50, y = lerp(P[j][1], P[j + 1][1], fr) + (R(i + 5) - 0.5) * 20; ctx.fillStyle = `rgba(142,124,195,${0.35})`; ctx.beginPath(); ctx.arc(x, y, 10 + R(i + 7) * 12, 0, 7); ctx.fill(); } const E2 = P[P.length - 1]; show(ctx, t, tw('cekungan,', u(1)), 1e9, () => tag(ctx, 'cekungan', E2[0], E2[1] + 50, DARK, { size: 20, align: 'center' })); }
    show(ctx, t, u(2), 1e9, () => popAt(ctx, t, u(2), 600, 960, () => pill(ctx, 'bukan lava, bukan ledakan', 0, 0, DARK, 30)));
    show(ctx, t, tw('gas', u(2)), 1e9, () => popAt(ctx, t, tw('gas', u(2)), 1240, 960, () => pill(ctx, 'gas tak berwarna & tak berbau', 0, 0, CO2, 30)));
  }, { bg: false });
}
// ---------------------------------------------------------------- products: lava, tephra sorting, gas
function sProduk(ctx, t) {
  scene(ctx, t, 'produk', () => { const a = SC.produk[0]; const yb = 820, cx = 420;
    // volcano + three product chips
    ctx.fillStyle = '#6E5A48'; ctx.beginPath(); ctx.moveTo(cx - 330, yb); ctx.quadraticCurveTo(cx - 60, yb - 220, cx - 30, yb - 300); ctx.lineTo(cx + 30, yb - 300); ctx.quadraticCurveTo(cx + 60, yb - 220, cx + 330, yb); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5A6B3A'; ctx.fillRect(80, yb, 900, 30);
    const kl = clamp((t - u(6)) / 3); if (kl > 0) { const P = []; for (let f = 0; f <= kl; f += 0.04) P.push([cx + 20 + f * 300, yb - 300 + f * 290 + Math.sin(f * 9) * 6]); glow(ctx, P, 12); show(ctx, t, u(6), 1e9, () => tag(ctx, '1 · LAVA', cx + 180, yb - 120, LAVA, { size: 22 })); }
    const kt = clamp((t - u(7)) / 1.5); if (kt > 0) { for (let i = 0; i < 40; i++) { const ph = (t * 0.5 + R(i)) % 1; const ang = -Math.PI / 2 + (R(i + 1) - 0.5) * 1.3, v = 360 + R(i + 2) * 200; const x = cx + Math.cos(ang) * v * ph, y = yb - 300 + Math.sin(ang) * v * ph + 520 * ph * ph; if (y < yb) dot(ctx, x, y, 2 + R(i + 4) * 7, '#4A403A'); } for (let i = 0; i < 10; i++) puff(ctx, cx + (R(i) - 0.5) * 50, yb - 320 - R(i + 1) * 160, 26 + R(i + 2) * 26, ASH, 0.8 * kt); show(ctx, t, u(7), 1e9, () => tag(ctx, '2 · PIROKLASTIK / TEFRA', cx - 340, yb - 420, ASH, { size: 22 })); }
    const kg = pe(t, u(13), 0.6); if (kg > 0) { const G2 = [['H₂O', 'uap air'], ['CO₂', 'karbon dioksida'], ['SO₂', 'sulfur dioksida'], ['H₂S', 'hidrogen sulfida']]; G2.forEach(([f, n], i) => { const ti = tw(['uap', 'karbon', 'sulfur', 'hidrogen'][i], u(13)); popAt(ctx, t, ti, 150 + i * 230, 960, () => { ctx.fillStyle = i === 1 ? CO2 : i >= 2 ? SUN : WAT; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fill(); text(ctx, f, 0, 10, fS(28, 700), '#fff', 'center'); text(ctx, n, 0, 76, fM(15, 700), D.muted, 'center'); }); }); tag(ctx, '3 · GAS', 120, 880, SUN, { size: 22 }); }
    // tephra sorting by size (right)
    const ks = pe(t, u(8), 0.6); if (ks > 0) { const X0 = 1060, Y0 = 270; ctx.save(); ctx.globalAlpha *= ks; panel(ctx, X0, Y0, 780, 600, { acc: ASH }); text(ctx, 'tefra dibagi menurut UKURAN', X0 + 30, Y0 + 50, fS(26, 700), D.fg);
      const BIN = [['ABU', '< 2 mm', u(9), 3], ['LAPILI', '2 – 64 mm', u(10), 10], ['BOM & BLOK', '> 64 mm', u(11), 26]]; BIN.forEach(([s, r, ti, rad], i) => { const bx = X0 + 40 + i * 250, by = Y0 + 380; const k = pe(t, ti, 0.5); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.strokeRect(bx, by, 220, 150); ctx.save(); ctx.globalAlpha *= Math.max(0.25, k); text(ctx, s, bx + 110, by + 186, fS(24, 700), D.fg, 'center'); text(ctx, r, bx + 110, by + 214, fM(18, 700), RED, 'center'); ctx.restore();
        if (k > 0) { const n = i === 0 ? 70 : i === 1 ? 16 : 3; for (let j = 0; j < n; j++) { const fall = clamp((t - ti - j * 0.03) / 0.9); const x = bx + 20 + R(j * 7 + i) * 180, yT = by + 140 - R(j * 3 + i) * (i === 0 ? 30 : i === 1 ? 50 : 40); const y = lerp(Y0 + 80, yT, E.outCubic(fall)); if (fall <= 0) continue; if (i === 2 && j === 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3); ctx.fillStyle = '#3A302A'; ctx.beginPath(); ctx.ellipse(0, 0, rad * 1.4, rad * 0.8, 0, 0, 7); ctx.fill(); ctx.restore(); } else if (i === 2) grain(ctx, x, y, rad, '#5A4E44', j * 13, { n: 6, jag: 0.6 }); else dot(ctx, x, y, rad * (0.6 + R(j) * 0.6), i ? '#5A4E44' : '#9A928A'); } } });
      show(ctx, t, tw('membulat,', u(12)), 1e9, () => { tag(ctx, 'BOM: terlontar CAIR → membulat', X0 + 30, Y0 + 120, RED, { size: 20 }); }); show(ctx, t, tw('blok', u(12)), 1e9, () => { tag(ctx, 'BLOK: terlontar PADAT → menyudut', X0 + 30, Y0 + 180, DARK, { size: 20 }); }); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Tiga produk gunung api', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, tw('tefra', u(7)), 1e9, () => text(ctx, 'tephra', 820, 150, fF(36), PUR));
  });
}
// ---------------------------------------------------------------- hazards on one landscape
function sBahaya(ctx, t) {
  scene(ctx, t, 'bahaya', () => { const a = SC.bahaya[0]; const yb = 820, cx = 560, top = 330;
    const sky = ctx.createLinearGradient(0, 230, 0, yb); sky.addColorStop(0, '#C6D8E6'); sky.addColorStop(1, '#ECEFF0'); ctx.fillStyle = sky; ctx.fillRect(60, 230, 1180, yb - 230);
    const hY = (x) => (x < cx ? yb - (yb - top) * Math.pow(clamp(1 - (cx - x) / 480), 1.7) : yb - (yb - top) * Math.pow(clamp(1 - (x - cx) / 560), 1.7));
    ctx.fillStyle = '#6E5A48'; ctx.beginPath(); ctx.moveTo(60, yb); for (let x = 60; x <= 1240; x += 10) ctx.lineTo(x, hY(x)); ctx.lineTo(1240, yb); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5A6B3A'; ctx.fillRect(60, yb, 1180, 150);
    // sea on the right for tsunami
    ctx.fillStyle = WAT; ctx.fillRect(1100, yb + 10, 140, 140);
    // village
    for (let i = 0; i < 6; i++) { const x = 880 + i * 34, y = yb + 40 + (i % 2) * 20; ctx.fillStyle = '#E8DCC8'; ctx.fillRect(x, y, 24, 18); ctx.fillStyle = '#A0522D'; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 12, y - 12); ctx.lineTo(x + 28, y); ctx.closePath(); ctx.fill(); }
    const L = [['awan panas', u(15), RED], ['lahar', u(17), BRN], ['hujan abu', tw('hujan', u(20)), ASH], ['gas beracun', tw('gas', u(20)), CO2], ['tsunami vulkanik', tw('tsunami', u(20)), BLU], ['pendinginan iklim', u(21), PUR]];
    let cur = -1; L.forEach((q, i) => { if (t >= q[1]) cur = i; });
    // pyroclastic flow
    const kp = t > u(15) && t < u(17) + 1 ? clamp((t - u(15) - 0.5) / 5) : 0; if (kp > 0) { for (let i = 0; i < 44; i++) { const f = clamp(kp * 1.3 - i / 44 * 0.3); if (f <= 0) continue; const x = cx + 30 + f * 480; puff(ctx, x + (R(i) - 0.5) * 40, hY(x) - 20 - R(i + 2) * 50 * (1 - f * 0.4), 26 + R(i + 5) * 30 + f * 30, '#8D857C', 0.9); } show(ctx, t, u(15) + 1, u(17), () => tag(ctx, 'ratusan °C · meluncur sangat cepat', cx + 160, top + 40, RED, { size: 20 })); show(ctx, t, u(16), u(17), () => popAt(ctx, t, u(16), cx, 290, () => pill(ctx, 'PALING MEMATIKAN', 0, 0, RED, 28))); }
    // lahar: crater lake (u18) then rain (u19)
    const kL = t > u(17) - 0.2 && t < u(20) ? 1 : 0; if (kL) { const sp = clamp((t - u(18) - 0.6) / 3), rain = clamp((t - u(19)) / 1); ctx.fillStyle = sp < 0.5 ? WAT : '#7A6048'; ctx.beginPath(); ctx.ellipse(cx, top + 6, 40, 10, 0, 0, 7); ctx.fill(); if (rain > 0) { ctx.strokeStyle = 'rgba(46,94,154,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 80; i++) { const x = 100 + R(i) * 1100, y = 240 + ((t * 600 + R(i + 1) * 600) % 580); if (y < hY(x)) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16); ctx.stroke(); } } } const fl = Math.max(sp, clamp((t - u(19) - 1) / 4)); if (fl > 0) { ctx.strokeStyle = '#6B4F35'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); for (let f = 0; f <= fl; f += 0.02) { const x = cx - 40 - f * 440; ctx.lineTo(x, hY(x) + 6); } ctx.stroke(); ctx.lineCap = 'butt'; }
      show(ctx, t, u(17) + 0.4, 1e9, () => tag(ctx, 'lahar = aliran lumpur vulkanik', 80, 270, BRN, { size: 20 })); show(ctx, t, u(18), u(19), () => tag(ctx, 'lahar letusan · danau kawah tumpah (Kelud 1919)', cx - 300, top - 40, BRN, { size: 20 })); show(ctx, t, u(19), 1e9, () => tag(ctx, 'lahar hujan · bisa berbulan-bulan setelah erupsi', 80, 330, BRN, { size: 20 })); }
    // ash fall, gas, tsunami
    if (t >= tw('hujan', u(20)) && t < u(21)) { for (let i = 0; i < 120; i++) { const x = cx + 40 + R(i) * 600, y = 260 + ((t * 120 + R(i + 1) * 600) % 600); if (y < yb + 60) dot(ctx, x, y, 2, '#7A746E'); } for (let i = 0; i < 14; i++) puff(ctx, cx + i * 40, 280 + Math.sin(i) * 20, 40, '#8A827A', 0.8);
      show(ctx, t, tw('pesawat,', u(20)), u(21), () => { const x = 700 + ((t - tw('pesawat,', u(20))) * 120) % 500; ctx.fillStyle = DARK; ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x - 60, 292); ctx.lineTo(x - 60, 308); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 40, 284, 12, 32); });
      show(ctx, t, tw('gas', u(20)), u(21), () => { for (let i = 0; i < 20; i++) { ctx.fillStyle = 'rgba(142,124,195,0.3)'; ctx.beginPath(); ctx.arc(cx - 140 - R(i) * 200, yb + 20 - R(i + 1) * 40, 18, 0, 7); ctx.fill(); } });
      show(ctx, t, tw('tsunami', u(20)), u(21), () => { const k = (t - tw('tsunami', u(20))) % 2.5 / 2.5; ctx.strokeStyle = '#1F4E7A'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = 1100; x <= 1240; x += 4) ctx.lineTo(x, yb + 20 - 26 * Math.exp(-Math.pow((x - lerp(1240, 1100, k)) / 18, 2))); ctx.stroke(); tag(ctx, 'Krakatau 1883', 1080, yb + 150, BLU, { size: 18 }); }); }
    // climate: aerosols + temperature chart
    const kc = pe(t, u(21), 0.6); if (kc > 0) { ctx.save(); ctx.globalAlpha *= kc; ctx.fillStyle = 'rgba(233,165,32,0.22)'; ctx.fillRect(60, 330, 1180, 50); text(ctx, 'aerosol sulfat di stratosfer', 80, 362, fM(18, 700), SUN); for (let i = 0; i < 6; i++) { const x = 200 + i * 180; arrow(ctx, x, 236, x + 20, 326, SUN, 4, 12); arrow(ctx, x + 20, 330, x + 60, 250, SUN, 3, 10, clamp((t - u(21) - 0.6) / 1)); } ctx.restore(); }
    // hazard list
    L.forEach(([s, ti, c], i) => { const k = pp(t, ti); if (k <= 0) return; const y = 300 + i * 100; ctx.save(); ctx.globalAlpha *= Math.min(1, k) * (i === cur ? 1 : 0.5); panel(ctx, 1300, y, 520, 80, { acc: c }); dot(ctx, 1340, y + 40, 14, c); text(ctx, s, 1370, y + 50, fS(28, 700), D.fg); ctx.restore(); });
    show(ctx, t, u(21) + 2, 1e9, () => { const C = { x: 1300, y: 920, w: 520, h: 120 }; ctx.strokeStyle = DARK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(C.x, C.y + C.h); ctx.lineTo(C.x + C.w, C.y + C.h); ctx.stroke(); ctx.strokeStyle = PUR; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const x = i / 100; ctx.lineTo(C.x + x * C.w, C.y + 40 + (x > 0.3 ? 50 * Math.exp(-(x - 0.3) * 6) * (x - 0.3 < 0.04 ? (x - 0.3) / 0.04 : 1) : 0) + Math.sin(i) * 3); } ctx.stroke(); text(ctx, 'suhu global turun beberapa tahun', C.x + 10, C.y - 10, fM(16, 700), PUR); });
    if (PL.on) return; headline(ctx, 'Bahaya utama gunung api', 120, 150, 58, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- post-volcanic manifestations
function sPasca(ctx, t) {
  scene(ctx, t, 'pasca', () => { const a = SC.pasca[0]; const yb = 560;
    const IT = [['Solfatara', 'gas belerang', u(23), SUN], ['Fumarol', 'uap air', u(24), '#9FB3C0'], ['Mofet', 'karbon dioksida', u(25), CO2], ['Geiser', 'air panas berkala', u(26), BLU], ['Sumber air panas', 'hot spring', u(27), GRN]];
    IT.forEach(([s, d, ti, c], i) => { const k = pp(t, ti); if (k <= 0) return; const x = 120 + i * 345, w = 320; ctx.save(); ctx.globalAlpha *= Math.min(1, k); panel(ctx, x, 260, w, 420, { acc: c }); ctx.save(); rrect(ctx, x, 260, w, 300, 10); ctx.clip(); const g = ctx.createLinearGradient(0, 260, 0, 560); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#EDEAE2'); ctx.fillStyle = g; ctx.fillRect(x, 260, w, 300); ctx.fillStyle = '#9A8462'; ctx.fillRect(x, yb - 60, w, 60); const vx = x + w / 2, vy = yb - 60; const lt = t - ti;
      if (i === 0) { ctx.fillStyle = '#E8C93A'; ctx.beginPath(); ctx.ellipse(vx, vy + 4, 60, 12, 0, 0, 7); ctx.fill(); for (let j = 0; j < 12; j++) { const q = (lt * 0.6 + j / 12) % 1; puff(ctx, vx + (R(j) - 0.5) * 40 + q * 30, vy - q * 200, 10 + q * 30, '#F2E08A', 0.7 * (1 - q)); } }
      if (i === 1) for (let j = 0; j < 14; j++) { const q = (lt * 0.7 + j / 14) % 1; puff(ctx, vx + (R(j) - 0.5) * 30 + q * 20, vy - q * 230, 12 + q * 34, '#FFFFFF', 0.8 * (1 - q)); }
      if (i === 2) { for (let j = 0; j < 26; j++) { const q = (lt * 0.25 + R(j)) % 1; const x2 = vx + (R(j + 1) - 0.5) * 40 + q * 120 * (R(j + 2) > 0.5 ? 1 : -1); ctx.fillStyle = 'rgba(142,124,195,0.35)'; ctx.beginPath(); ctx.arc(x2, vy - 6 + q * 2, 10, 0, 7); ctx.fill(); } text(ctx, 'tak terlihat', vx, vy - 120, fM(16, 700), CO2, 'center'); }
      if (i === 3) { const ph = (lt % 3) / 3; const hh = ph < 0.4 ? Math.sin(ph / 0.4 * Math.PI) * 220 : 0; ctx.fillStyle = 'rgba(150,200,235,0.9)'; ctx.fillRect(vx - 8, vy - hh, 16, hh); for (let j = 0; j < 10; j++) if (hh > 20) puff(ctx, vx + (R(j) - 0.5) * 40, vy - hh + R(j + 1) * 30, 12 + R(j + 2) * 12, '#FFFFFF', 0.8); }
      if (i === 4) { ctx.fillStyle = '#7FC4C8'; ctx.beginPath(); ctx.ellipse(vx, vy + 10, 110, 22, 0, 0, 7); ctx.fill(); for (let j = 0; j < 8; j++) { const q = (lt * 0.4 + j / 8) % 1; puff(ctx, vx + (R(j) - 0.5) * 160, vy - q * 120, 10 + q * 20, '#FFFFFF', 0.5 * (1 - q)); } }
      ctx.restore(); text(ctx, s, x + 24, 610, fS(i === 4 ? 26 : 30, 700), D.fg); text(ctx, d, x + 24, 648, fM(18, 700), c === '#9FB3C0' ? D.muted : c); ctx.restore(); });
    // mofet danger: CO2 sinks into hollow, O2 meter drops
    const km = pe(t, u(28), 0.6); if (km > 0) { const B = { x: 120, y: 720, w: 1700, h: 300 }; ctx.save(); ctx.globalAlpha *= km; panel(ctx, B.x, B.y, B.w, B.h, { acc: CO2 }); const hy = (x) => B.y + 150 + 90 * Math.exp(-Math.pow((x - 860) / 260, 2)); ctx.fillStyle = '#9A8462'; ctx.beginPath(); ctx.moveTo(B.x + 20, B.y + B.h - 20); for (let x = B.x + 20; x <= B.x + 1300; x += 10) ctx.lineTo(x, hy(x)); ctx.lineTo(B.x + 1300, B.y + B.h - 20); ctx.closePath(); ctx.fill(); const fill = clamp((t - u(28)) / 5); ctx.save(); ctx.beginPath(); for (let x = B.x + 20; x <= B.x + 1300; x += 10) ctx.lineTo(x, hy(x)); ctx.lineTo(B.x + 1300, B.y); ctx.lineTo(B.x + 20, B.y); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(142,124,195,0.55)'; ctx.fillRect(B.x, B.y + 240 - 110 * fill, 1300, 200); ctx.restore(); for (let j = 0; j < 30; j++) { const q = (t * 0.3 + R(j)) % 1; const x = 400 + R(j + 1) * 300 + q * 300, y = B.y + 150 + q * 60; ctx.fillStyle = 'rgba(142,124,195,0.6)'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
      text(ctx, 'CO₂ lebih BERAT dari udara → mengumpul di cekungan', B.x + 40, B.y + 50, fS(26, 700), CO2); const ox = 1500, oy = B.y + 60; text(ctx, 'O₂ di dasar cekungan', ox, oy, fM(18, 700), D.muted); const lv = lerp(21, 6, fill); ctx.fillStyle = '#E8E4DA'; ctx.fillRect(ox, oy + 20, 260, 34); ctx.fillStyle = lv < 12 ? RED : GRN; ctx.fillRect(ox, oy + 20, 260 * lv / 21, 34); text(ctx, `${lv.toFixed(0)}%`, ox + 270, oy + 48, fS(26, 700), lv < 12 ? RED : GRN); show(ctx, t, u(29), 1e9, () => tag(ctx, '← Kawah Sinila 1979: 149 orang meninggal', ox - 100, oy + 150, RED, { size: 20 })); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Gejala pascavulkanik', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'post-volcanic activity', 720, 150, fF(36), PUR));
  });
}
// ---------------------------------------------------------------- 127 volcanoes, status levels, types A/B/C
const ARCS = [[[95.4, 5.4], [97.5, 3.2], [99.6, 0.2], [101.6, -2.5], [103.6, -4.2], [104.6, -5.6]], [[105.4, -6.1], [107.0, -6.9], [109.0, -7.2], [110.5, -7.6], [112.5, -7.9], [114.3, -8.2]], [[115.4, -8.3], [116.5, -8.4], [119.0, -8.4], [121.0, -8.7], [123.5, -8.4], [125.0, -8.1]], [[126.6, -7.6], [128.6, -6.6], [129.6, -4.6]], [[124.6, 1.0], [125.0, 2.0], [125.4, 3.6]], [[127.3, 0.6], [127.6, 1.4], [127.9, 2.3]], [[120.0, 1.4], [121.8, 0.8]]];
let VOL = [];
function buildVol() { const seg = []; let tot = 0; ARCS.forEach((A) => { for (let i = 1; i < A.length; i++) { const d = Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]); seg.push([A[i - 1], A[i], d]); tot += d; } }); for (let k = 0; k < 127; k++) { let s = (k + 0.5) / 127 * tot; for (const [p, q, d] of seg) { if (s <= d) { const f = s / d; VOL.push([lerp(p[0], q[0], f) + (R(k) - 0.5) * 0.5, lerp(p[1], q[1], f) + (R(k + 9) - 0.5) * 0.4]); break; } s -= d; } } }
function sStatus(ctx, t) {
  scene(ctx, t, 'status', () => { const a = SC.status[0]; const AX = [94, 142, -12, 7]; const typ = t >= u(34) - 0.3;
    if (!typ) { const MB = { x: 60, y: 220, w: 1800, h: 520 }; ctx.save(); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 12); ctx.clip(); const pj = G.mapProj(MB, AX); if (W50) G.drawMap(ctx, G.subset(W50, AX), pj, { t, waves: false, depth: 3 }); const n = Math.round(127 * clamp((t - u(30) - 0.2) / 3)); VOL.slice(0, n).forEach(([lo, la], i) => { const [x, y] = pj(lo, la); ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 7, y + 5); ctx.lineTo(x - 7, y + 5); ctx.closePath(); ctx.fill(); }); ctx.restore();
        panel(ctx, 80, 240, 330, 120, { acc: RED }); text(ctx, String(n), 110, 330, fS(70, 700), RED); text(ctx, 'gunung api aktif', 250, 312, fM(16, 700), D.muted); text(ctx, 'terbanyak di dunia', 250, 338, fM(16, 700), D.muted);
        const LV = [['I', 'Normal', '#4C9A5B'], ['II', 'Waspada', '#E9C23A'], ['III', 'Siaga', '#E98A2A'], ['IV', 'Awas', '#C8452B']]; LV.forEach(([r, s, c], i) => { const ti = tw(['satu', 'dua', 'tiga', 'empat'][i], u(32)); const k = pp(t, Math.min(ti, u(31) + 0.5 + i * 0.5)); if (k <= 0) return; const x = 80 + i * 440, y = 780; ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.fillStyle = c; rrect(ctx, x, y, 420, 130, 14); ctx.fill(); text(ctx, `LEVEL ${r}`, x + 30, y + 52, fM(22, 700), 'rgba(255,255,255,0.9)'); text(ctx, s.toUpperCase(), x + 30, y + 108, fS(46, 700), '#fff'); ctx.restore(); });
        show(ctx, t, u(31), 1e9, () => text(ctx, 'Status aktivitas · PVMBG', 80, 1000, fM(20, 700), D.muted)); show(ctx, t, u(33), 1e9, () => popAt(ctx, t, u(33), 1400, 990, () => pill(ctx, 'AWAS → penduduk KRB mengungsi', 0, 0, RED, 28)));
        if (PL.on) return; headline(ctx, 'Status gunung api Indonesia', 120, 150, 56, D.fg, t, a + 0.1); return; }
    // types A/B/C with timeline since 1600
    const X0 = 760, X1 = 1800; const yr = (y) => X0 + (y - 1600) / 426 * (X1 - X0);
    show(ctx, t, u(34), 1e9, () => { ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X0, 880); ctx.lineTo(X1, 880); ctx.stroke(); [1600, 1700, 1800, 1900, 2000].forEach((y) => { ctx.beginPath(); ctx.moveTo(yr(y), 870); ctx.lineTo(yr(y), 890); ctx.stroke(); text(ctx, String(y), yr(y), 920, fM(18, 700), D.muted, 'center'); }); ctx.fillStyle = 'rgba(200,69,43,0.08)'; ctx.fillRect(X0, 260, X1 - X0, 610); text(ctx, 'sejak tahun 1600 →', X0 + 10, 250, fM(18, 700), RED); });
    const TY = [['A', 'pernah erupsi sejak 1600', u(35), RED, [1672, 1768, 1822, 1872, 1930, 1994, 2010]], ['B', 'tak tercatat erupsi sejak 1600 · masih ada solfatara/fumarol', u(36), SUN, []], ['C', 'tak punya catatan erupsi · hanya lapangan solfatara/fumarol', u(37), '#8E8478', []]];
    TY.forEach(([s, d, ti, c, ev], i) => { const k = pp(t, ti); if (k <= 0) return; const y = 330 + i * 190; ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.fillStyle = c; rrect(ctx, 120, y, 120, 120, 16); ctx.fill(); text(ctx, s, 180, y + 84, fS(72, 700), '#fff', 'center'); text(ctx, `TIPE ${s}`, 270, y + 44, fS(30, 700), D.fg); const ws = d.split(' · '); ws.forEach((q, j) => text(ctx, q, 270, y + 82 + j * 28, fM(19, 700), D.muted)); ev.forEach((e, j) => { const kk = pp(t, ti + 0.3 + j * 0.15); if (kk > 0) { const x = yr(e); ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x, y + 40 - 26 * kk); ctx.lineTo(x + 14, y + 70); ctx.lineTo(x - 14, y + 70); ctx.closePath(); ctx.fill(); } }); if (i === 1) for (let j = 0; j < 8; j++) { const q = (t * 0.5 + j / 8) % 1; puff(ctx, yr(1780) + j * 70, y + 70 - q * 50, 8 + q * 10, '#F2E08A', 0.7 * (1 - q)); } if (i === 2) for (let j = 0; j < 5; j++) { const q = (t * 0.5 + j / 5) % 1; puff(ctx, yr(1900) + j * 40, y + 70 - q * 50, 8 + q * 10, '#F2E08A', 0.6 * (1 - q)); } ctx.restore(); });
    show(ctx, t, u(38), 1e9, () => tag(ctx, 'Kawasan Rawan Bencana (KRB) → Bab 2', 120, 1000, BLU, { size: 22 }));
    if (PL.on) return; headline(ctx, 'Tipe gunung api Indonesia', 120, 150, 56, D.fg, t, u(34) - 0.2);
  });
}
// ---------------------------------------------------------------- benefits on Dieng 3-D
function sManfaat(ctx, t) {
  scene(ctx, t, 'manfaat', () => { const a = SC.manfaat[0], b = SC.manfaat[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SD, 109.905, -7.205, 0, lerp(14, 10, k), lerp(230, 280, k), lerp(36, 28, k)); G3.renderSet(ctx, SD, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DIENG · TINGGAL DI LERENG GUNUNG API', 'Kenapa orang tetap tinggal?');
    show(ctx, t, tw('panas', u(41)), 1e9, () => { const P = scr(SD, 109.903, -7.218, 0.05); tag(ctx, 'PLTP Dieng · panas bumi', P[0], P[1] - 30, RED, { size: 20, align: 'center' }); });
    show(ctx, t, tw('wisata', u(41)), 1e9, () => { const P = scr(SD, 109.915, -7.213, 0.02); tag(ctx, 'Telaga Warna · wisata', P[0], P[1], BLU, { size: 20, align: 'center' }); });
    const C = [['tanah vulkanis subur', 'tanah', GRN], ['bahan galian: pasir, batu, belerang', 'bahan', BRN], ['panas bumi: Kamojang, Dieng', 'panas', RED], ['wisata', 'wisata', BLU]];
    C.forEach(([s, w, c], i) => { const ti = tw(w, u(41)); show(ctx, t, ti, 1e9, () => popAt(ctx, t, ti, 420, 300 + i * 110, () => { panel(ctx, -300, -40, 600, 80, { acc: c }); text(ctx, s, -270, 12, fS(26, 700), D.fg); })); });
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  const yb = 900, cx = 760; ctx.fillStyle = '#C6D8E6'; ctx.fillRect(0, 0, W, yb); ctx.fillStyle = '#6E5A48'; ctx.beginPath(); ctx.moveTo(cx - 700, yb); ctx.quadraticCurveTo(cx - 120, yb - 420, cx - 60, yb - 560); ctx.lineTo(cx + 60, yb - 560); ctx.quadraticCurveTo(cx + 120, yb - 420, cx + 800, yb); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5A6B3A'; ctx.fillRect(0, yb, W, H - yb);
  if (k === 0) for (let i = 0; i < 50; i++) { const f = clamp(1 - i / 50 * 0.2); const x = cx + 60 + (i / 50) * 700; const y = yb - 560 + (i / 50) * 560 - 30; puff(ctx, x, y - R(i) * 40, 40 + R(i + 1) * 40 + i, '#8D857C', 0.9 * f); }
  if (k === 1) for (let i = 0; i < 20; i++) { const q = i / 20; puff(ctx, cx + Math.sin(i) * 30, yb - 560 - q * 400, 30 + q * 60, '#F2E08A', 0.8); }
  if (k === 2) { ctx.strokeStyle = '#6B4F35'; ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 60, yb - 540); ctx.quadraticCurveTo(cx - 300, yb - 200, cx - 700, yb + 40); ctx.stroke(); } }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-19', title: 'Produk, Gejala Pascavulkanik, dan Manfaat', sub: 'lava · tefra (abu, lapili, bom & blok) · gas · awan panas & lahar · solfatara–mofet · Level I–IV · tipe A, B, C', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 5 · Tenaga endogen', next: 'B05-20 · Gaya Tektonik dan Lipatan',
  gl: (t) => ['hook', 'manfaat'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['produk', 5], ['bahaya', 14], ['pasca', 22], ['status', 30], ['manfaat', 39], ['soal', 42], ['jebakan', 51], ['ringkas', 60], ['outro', 66]],
  TERMS: [['Tefra', 'tephra', '', 7], ['Awan panas', 'pyroclastic flow', '', 15], ['Lahar', 'lahar', '', 17], ['Gejala pascavulkanik', 'post-volcanic activity', '', 22], ['Mofet', 'mofette', '', 25], ['Panas bumi', 'geothermal energy', '', 40]],
  soal: {
    q: 'Sebuah gunung api tidak memiliki catatan erupsi sejak tahun 1600, tetapi di puncaknya masih terdapat aktivitas solfatara dan fumarol. Menurut klasifikasi gunung api Indonesia, gunung api ini termasuk?',
    opts: ['Tipe A', 'Tipe B', 'Tipe C', 'Gunung api yang sudah padam sama sekali', 'Gunung api titik panas'], ans: 1, optFs: 30,
    ansT: () => u(47),
    steps: () => [[u(48), 'Tipe A: pernah erupsi sejak 1600', 0, 28], [u(49), 'Tipe C: tanpa catatan erupsi, hanya lapangan solfatara/fumarol', 0, 28], [u(50), 'tak erupsi sejak 1600 + masih aktif → TIPE B', 1, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(53), 'Lahar = lava', 'Lava: batuan cair pijar · Lahar: lumpur air + material vulkanik, bisa dingin & datang lama setelah erupsi', u(54)], [u(57), 'Mofet berbahaya karena baunya menyengat', 'CO₂ tak berbau & tak berwarna → tak terdeteksi, mengumpul di cekungan', u(58)]] },
  ringkas: { items: () => [[u(61), 'Produk: lava · tefra (abu, lapili, bom & blok) · gas'], [u(62), 'Bahaya: awan panas, lahar, hujan abu, gas, tsunami vulkanik'], [u(63), 'Pascavulkanik: solfatara, fumarol, mofet, geiser, air panas'], [u(64), 'Status Normal → Waspada → Siaga → Awas · tipe A, B, C'], [u(65), 'Manfaat: tanah subur, bahan galian, panas bumi, wisata']] },
  scenes: { hero: sHero, hook: sHook, produk: sProduk, bahaya: sBahaya, pasca: sPasca, status: sStatus, manfaat: sManfaat },
  async init() { buildVol(); W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    await G3.initGL({ exposure: 0.85 });
    const Dd = await EA.loadEarth('dieng'); SD = EA.earthSet(Dd, { exag: 1.6, sunEl: 40, sunAz: 120, fogNear: 14, fogFar: 50, exposure: 1.1 }); },
});
