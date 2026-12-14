// B05-02 · Lapisan Bumi dan Litosfer–Astenosfer · OSNGEO.id — Bab 5 (kit4): Kola Superdeep, komposisi vs sifat fisik, kerak benua vs samudra, mantel–inti, Moho/Gutenberg/Lehmann, litosfer–astenosfer, gradien panas bumi.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { COL, arrow, dot, pill, band, line, poly, earthCut } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 303.2;
const ACC = '#8A4B22', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418';
const ease = E.inOutSine;
let S = null, W110 = null;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const KOLA = [30.6, 69.4];
const LAY = [[1, COL.crust], [0.994, COL.mant], [0.545, COL.ocore], [0.19, COL.icore]];
function cutGlobe(ctx, cx, cy, R, open, lon0, lat0) { if (!W110) { earthCut(ctx, cx, cy, R, LAY, { open }); return; } G.drawGlobe(ctx, W110, G.globeProj(lon0, lat0, R, cx, cy), { glow: false });
  if (open > 0) { const a0 = -Math.PI / 2, b = lerp(a0, 0, open); LAY.forEach(([f, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * f, a0, b); ctx.closePath(); ctx.fill(); }); } }
// ---------------------------------------------------------------- hook: Kola Superdeep zoom-out
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    const k = ease(clamp((t - u(1)) / 6)); const s = Math.exp(lerp(Math.log(42), Math.log(0.06), k)); const sy = 230, cx = 760, cy = sy + 6371 * s;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 160, W, H - 160); ctx.clip();
    if (6371 * s < 4000) cutGlobe(ctx, cx, cy, 6371 * s, pe(t, u(3), 1.2), KOLA[0] - 25, KOLA[1] - 90 + 8); else { ctx.fillStyle = COL.crust; ctx.fillRect(0, sy, W, H); ctx.fillStyle = COL.mant; ctx.fillRect(0, sy + 35 * s, W, H); }
    ctx.fillStyle = '#5E8C3A'; if (6371 * s > 4000) ctx.fillRect(0, sy - 8, W, 10);
    ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, sy); ctx.lineTo(cx, sy + Math.max(4, 12.2 * s * pe(t, a + 0.4, 2.5))); ctx.stroke();
    const rk = 1 - k; if (rk > 0.05) { ctx.save(); ctx.globalAlpha *= rk; ctx.strokeStyle = DARK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 30, sy); ctx.lineTo(cx, sy - 110); ctx.lineTo(cx + 30, sy); ctx.moveTo(cx - 20, sy - 40); ctx.lineTo(cx + 20, sy - 40); ctx.moveTo(cx - 12, sy - 75); ctx.lineTo(cx + 12, sy - 75); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha *= rk; for (let d = 2; d <= 12; d += 2) { text(ctx, `${d} km`, cx + 24, sy + d * s + 6, fM(18, 700), '#fff'); } ctx.restore(); }
    ctx.restore();
    const gf = 1 - pe(t, u(1) - 0.8, 0.9); if (gf > 0 && W110) { ctx.save(); ctx.globalAlpha *= gf; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const gk = ease(clamp((t - a) / 7)); const g = G.globeProj(lerp(110, KOLA[0], gk), lerp(5, 52, gk), lerp(330, 400, gk), 760, 600); G.drawGlobe(ctx, W110, g);
      const q = g(KOLA[0], KOLA[1]); if (q && t > a + 4) { const pk = pe(t, a + 4, 0.5); const r = 14 + 10 * Math.sin(t * 5); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q[0], q[1], r * pk, 0, 7); ctx.stroke(); dot(ctx, q[0], q[1], 8, RED); tag(ctx, 'Semenanjung Kola · Rusia', q[0] + 24, q[1] - 30, RED, { size: 22 }); } ctx.restore(); }
    cap(ctx, t, a + 0.2, 'KOLA SUPERDEEP BOREHOLE · RUSIA', 'Lubang bor terdalam: ± 12 km');
    show(ctx, t, u(1), 1e9, () => { const x0 = 1360, y0 = 300; panel(ctx, x0, y0, 440, 200, { acc: ACC }); text(ctx, 'JARI-JARI BUMI', x0 + 28, y0 + 46, fM(18, 700), ACC); text(ctx, '6.371 km', x0 + 28, y0 + 130, fS(64, 700), D.fg); });
    show(ctx, t, u(2), 1e9, () => { const x0 = 1360, y0 = 530; panel(ctx, x0, y0, 440, 220, { acc: RED }); text(ctx, '12 ÷ 6.371', x0 + 28, y0 + 70, fM(26, 700), D.muted); text(ctx, '≈ 0,19 %', x0 + 28, y0 + 160, fS(70, 700), RED); });
    show(ctx, t, u(3), 1e9, () => pill(ctx, 'tak pernah dilihat langsung · tapi berlapis', 760, 1010, DARK, 28));
  });
}
// ---------------------------------------------------------------- two ways to divide
function stack(ctx, x, y, w, L) { let yy = y; L.forEach(([nm, h, col, fg]) => { ctx.fillStyle = col; ctx.fillRect(x, yy, w, h); text(ctx, nm, x + w / 2, yy + h / 2 + 10, fS(26, 700), fg || '#fff', 'center'); yy += h; }); }
function sDua(ctx, t) {
  scene(ctx, t, 'dua', () => { const a = SC.dua[0];
    headline(ctx, 'Dua cara membagi lapisan Bumi', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, tw('komposisi', u(7)), 1e9, () => { const x0 = 140, y0 = 240; panel(ctx, x0, y0, 800, 700, { acc: ACC }); text(ctx, '1 · KOMPOSISI KIMIA', x0 + 30, y0 + 50, fM(20, 700), ACC); text(ctx, 'tersusun dari bahan apa?', x0 + 30, y0 + 96, fS(30, 500), D.muted);
      stack(ctx, x0 + 120, y0 + 140, 560, [['kerak', 50, COL.crust], ['mantel', 230, COL.mant], ['inti luar', 140, COL.ocore, DARK], ['inti dalam', 100, COL.icore, DARK]]); });
    show(ctx, t, tw('fisik', u(7)), 1e9, () => { const x0 = 980, y0 = 240; panel(ctx, x0, y0, 800, 700, { acc: BLU }); text(ctx, '2 · SIFAT FISIK / MEKANIS', x0 + 30, y0 + 50, fM(20, 700), BLU); text(ctx, 'kaku, plastis, cair, atau padat?', x0 + 30, y0 + 96, fS(30, 500), D.muted);
      stack(ctx, x0 + 120, y0 + 140, 560, [['litosfer · kaku', 80, '#7A5C40'], ['astenosfer · plastis', 90, COL.astheno], ['mesosfer', 180, COL.mant], ['inti luar · cair', 100, COL.ocore, DARK], ['inti dalam · padat', 70, COL.icore, DARK]]); });
    show(ctx, t, u(8), 1e9, () => pill(ctx, 'sering tertukar!', 960, 1000, RED, 30));
  });
}
// ---------------------------------------------------------------- crust: continental vs oceanic
function sKerak(ctx, t) {
  scene(ctx, t, 'kerak', () => { const a = SC.kerak[0];
    headline(ctx, 'Kerak', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'crust · lapisan paling luar', 340, 150, fF(34), ACC));
    const x0 = 140, y0 = 220, w = 1640, h = 340; panel(ctx, x0, y0, w, h, {}); const p = pe(t, u(10), 1.2);
    ctx.save(); ctx.beginPath(); ctx.rect(x0 + 10, y0 + 10, w - 20, h - 20); ctx.clip(); const xm = x0 + 900;
    const top = (x) => x < xm ? y0 + 120 - 50 * Math.exp(-(((x - (x0 + 400)) / 160) ** 2)) : y0 + 170;
    const bot = (x) => x < xm ? y0 + 120 + 170 * p : y0 + 170 + 50 * p; const sm = (x) => x < xm - 120 ? bot(x) : x > xm + 120 ? bot(xm + 200) : lerp(bot(x0), bot(xm + 200), ease((x - xm + 120) / 240));
    const tp = (x) => x < xm - 100 ? top(x) : x > xm + 100 ? y0 + 170 : lerp(y0 + 120, y0 + 170, ease((x - xm + 100) / 200));
    ctx.fillStyle = COL.mant; ctx.fillRect(x0, y0, w, h); band(ctx, poly(x0, x0 + w, () => y0), poly(x0, x0 + w, tp), '#EAF2F7'); ctx.fillStyle = COL.sea; ctx.fillRect(xm - 60, y0 + 110, w, 60);
    band(ctx, poly(x0, xm + 100, tp), poly(x0, xm + 100, sm), '#C98F7A'); band(ctx, poly(xm - 100, x0 + w, tp), poly(xm - 100, x0 + w, sm), '#45505A');
    band(ctx, poly(x0, xm - 100, tp), poly(x0, xm - 100, sm), '#C98F7A'); ctx.restore();
    show(ctx, t, u(11), 1e9, () => { tag(ctx, 'KERAK BENUA · granitik', x0 + 60, y0 + 50, '#A0604A', { size: 22 }); });
    show(ctx, t, u(12), 1e9, () => { tag(ctx, 'KERAK SAMUDRA · basaltik', x0 + 1140, y0 + 50, '#45505A', { size: 22 }); });
    show(ctx, t, u(10), 1e9, () => text(ctx, 'mantel', x0 + w - 40, y0 + h - 30, fS(26, 700), '#fff', 'right'));
    const ROW = [['tebal', '25–70 km', '5–10 km', tw('tebalnya', u(11)), tw('tipis,', u(12))], ['komposisi', 'SIAL (Si + Al)', 'SIMA (Si + Mg)', tw('sial,', u(11)), tw('sima,', u(12))], ['batuan', 'granitik', 'basaltik', tw('granitik,', u(11)), tw('basaltik', u(12))], ['densitas', '± 2,7 g/cm³', '± 3,0 g/cm³', tw('densitasnya', u(11)), tw('densitasnya', u(12))], ['umur', '> 4 miliar th', '≤ 200 juta th', tw('umurnya', u(11)), tw('umurnya', u(12))]];
    show(ctx, t, u(11), 1e9, () => { const tx = 140, ty = 590; panel(ctx, tx, ty, 1640, 350, {}); text(ctx, 'BENUA', tx + 640, ty + 46, fM(20, 700), '#A0604A', 'center'); show(ctx, t, u(12), 1e9, () => text(ctx, 'SAMUDRA', tx + 1240, ty + 46, fM(20, 700), '#45505A', 'center'));
      ROW.forEach(([nm, c, o, t1, t2], i) => { const y = ty + 100 + i * 52; show(ctx, t, t1, 1e9, () => { text(ctx, nm, tx + 40, y, fM(20, 700), D.muted); text(ctx, c, tx + 640, y, fS(30, 700), D.fg, 'center'); }); show(ctx, t, t2, 1e9, () => text(ctx, o, tx + 1240, y, fS(30, 700), D.fg, 'center')); }); });
  });
}
// ---------------------------------------------------------------- layers + discontinuities
function halfEarth(ctx, cx, cy, R, t, k) { const F = [[1, COL.crust], [0.985, COL.mant], [0.545, COL.ocore], [0.19, COL.icore]]; F.forEach(([f, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - R * f, cy); ctx.arc(cx, cy, R * f * k, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fill(); }); }
function sLapisan(ctx, t) {
  scene(ctx, t, 'lapisan', () => { const a = SC.lapisan[0];
    headline(ctx, 'Isi Bumi berdasarkan komposisi', 140, 150, 56, D.fg, t, a + 0.1);
    const cx = 680, cy = 960, Rr = 620; ctx.save(); ctx.beginPath(); ctx.rect(0, 200, W, 780); ctx.clip(); halfEarth(ctx, cx, cy, Rr, t, pe(t, a + 0.3, 1.2));
    // mantle convection
    show(ctx, t, tw('konveksi.', u(14)), 1e9, () => { [[-0.55, 0.77], [0, 0.77], [0.55, 0.77]].forEach(([dx], i) => { const ang = Math.PI * 1.5 + dx * 1.2; const rr = Rr * 0.77; const x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (i % 2 ? -0.8 : 0.8)); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 4.6); ctx.stroke(); arrow(ctx, 60 * Math.cos(4.4), 60 * Math.sin(4.4), 60 * Math.cos(4.7), 60 * Math.sin(4.7), 'rgba(255,255,255,0.9)', 5, 18); ctx.restore(); }); });
    show(ctx, t, u(16), 1e9, () => { for (let i = 0; i < 26; i++) { const ang = Math.PI + ((i / 26 + t * 0.06 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 * Math.PI; const rr = Rr * (0.24 + 0.27 * ((i * 0.37) % 1)); dot(ctx, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 5, 'rgba(255,255,255,0.75)'); } });
    show(ctx, t, u(16) + 1, 1e9, () => { ctx.strokeStyle = 'rgba(46,94,154,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(cx - Rr * 0.4 * i * 0.6 - 20, cy, Rr * 0.4 * i * 0.6, Rr * 0.5 * i * 0.55, 0, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx + Rr * 0.4 * i * 0.6 + 20, cy, Rr * 0.4 * i * 0.6, Rr * 0.5 * i * 0.55, 0, Math.PI, 2 * Math.PI); ctx.stroke(); } ctx.setLineDash([]); });
    show(ctx, t, u(19), 1e9, () => { for (let i = 0; i < 7; i++) { const ang = Math.PI + (i + 0.5) / 7 * Math.PI; const r1 = Rr * 0.32, r0 = Rr * 0.21 + Math.sin(t * 5) * 4; arrow(ctx, cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1, cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0, DARK, 5, 16); } });
    // discontinuities
    const DS = [[0.99, 'Moho', 'kerak | mantel', u(21)], [0.545, 'Gutenberg · 2.900 km', 'mantel | inti luar', u(22)], [0.19, 'Lehmann · 5.150 km', 'inti luar | inti dalam', u(23)]];
    DS.forEach(([f, nm, sub, tt], i) => show(ctx, t, tt, 1e9, () => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, Rr * f, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.strokeStyle = SUN; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.arc(cx, cy, Rr * f, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
      const ang = Math.PI * (1.12 + i * 0.1), x = cx + Math.cos(ang) * Rr * f, y = cy + Math.sin(ang) * Rr * f; dot(ctx, x, y, 9, SUN); tag(ctx, nm, x + 14, y - 14 + (i === 0 ? -6 : 0), '#9A6A10', { size: 20 }); }));
    ctx.restore();
    const L = [['Mantel', 'mantle', 's.d. ± 2.900 km', 'peridotit (Fe, Mg) · konveksi lambat', COL.mant, u(13)], ['Inti luar', 'outer core', '2.900–5.150 km', 'Fe–Ni CAIR → medan magnet', '#C98A10', u(15)], ['Inti dalam', 'inner core', '5.150–6.371 km', 'PADAT · ± 5.000–6.000 °C', '#B09020', u(18)]];
    L.forEach(([nm, en, dpt, desc, col, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 1330, y0 = 240 + i * 232, w = 450, h = 212; panel(ctx, x0, y0, w, h, { acc: col }); text(ctx, nm, x0 + 28, y0 + 56, fS(36, 700), D.fg); text(ctx, en, x0 + 28, y0 + 92, fF(24), D.muted); text(ctx, dpt, x0 + 28, y0 + 140, fM(22, 700), col); text(ctx, desc, x0 + 28, y0 + 184, fS(21, 600), D.fg); }));
    show(ctx, t, u(17), 1e9, () => tag(ctx, 'efek dinamo · dynamo effect', 1330, 960, BLU, { size: 22 }));
    show(ctx, t, u(19), 1e9, () => tag(ctx, 'padat karena TEKANAN, bukan dingin', 140, 960, RED, { size: 22 }));
  });
}
// ---------------------------------------------------------------- lithosphere / asthenosphere
function sFisik(ctx, t) {
  scene(ctx, t, 'fisik', () => { const a = SC.fisik[0];
    headline(ctx, 'Berdasarkan sifat fisik', 140, 150, 56, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 230, w = 760, h = 710; panel(ctx, x0, y0, w, h, {}); const gy = y0 + 60, gh = h - 100, Y = (km) => gy + km / 400 * gh;
    for (let d = 0; d <= 400; d += 100) { text(ctx, `${d} km`, x0 + 30, Y(d) + 6, fM(18, 700), D.muted); ctx.strokeStyle = D.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + 110, Y(d)); ctx.lineTo(x0 + w - 20, Y(d)); ctx.stroke(); }
    const cA = x0 + 130, cB = x0 + 430, cw = 280;
    text(ctx, 'KOMPOSISI', cA + cw / 2, gy - 18, fM(18, 700), ACC, 'center'); ctx.fillStyle = COL.crust; ctx.fillRect(cA, Y(0), cw, Y(35) - Y(0)); ctx.fillStyle = COL.mant; ctx.fillRect(cA, Y(35), cw, Y(400) - Y(35)); text(ctx, 'kerak', cA + cw / 2, Y(17) + 8, fS(22, 700), '#fff', 'center'); text(ctx, 'mantel', cA + cw / 2, Y(220), fS(26, 700), '#fff', 'center');
    show(ctx, t, u(25), 1e9, () => { text(ctx, 'SIFAT FISIK', cB + cw / 2, gy - 18, fM(18, 700), BLU, 'center'); ctx.fillStyle = '#6E5236'; ctx.fillRect(cB, Y(0), cw, (Y(100) - Y(0)) * pe(t, u(25), 0.8)); text(ctx, 'LITOSFER', cB + cw / 2, Y(50) - 4, fS(28, 700), '#fff', 'center'); text(ctx, 'kaku · rigid', cB + cw / 2, Y(50) + 26, fM(18, 700), '#fff', 'center'); });
    show(ctx, t, u(28), 1e9, () => { ctx.fillStyle = COL.astheno; ctx.fillRect(cB, Y(100), cw, (Y(350) - Y(100)) * pe(t, u(28), 0.8)); text(ctx, 'ASTENOSFER', cB + cw / 2, Y(220) - 4, fS(28, 700), '#fff', 'center'); text(ctx, 'plastis', cB + cw / 2, Y(220) + 26, fM(18, 700), '#fff', 'center'); ctx.fillStyle = COL.mant; ctx.fillRect(cB, Y(350), cw, Y(400) - Y(350)); text(ctx, 'mesosfer', cB + cw / 2, Y(380), fM(18, 700), '#fff', 'center'); });
    show(ctx, t, u(26), 1e9, () => { ctx.strokeStyle = SUN; ctx.lineWidth = 4; ctx.setLineDash([10, 6]); ctx.strokeRect(cA - 6, Y(0) - 4, cw + 12, Y(100) - Y(0) + 8); ctx.setLineDash([]); tag(ctx, 'kerak + mantel paling atas', cA + 10, Y(100) + 30, '#9A6A10', { size: 18 }); });
    // plates on asthenosphere
    const px = 940, py = 230, pw = 840, ph = 710; show(ctx, t, u(27), 1e9, () => { panel(ctx, px, py, pw, ph, { acc: BLU }); text(ctx, 'LEMPENG BERGERAK DI ATAS ASTENOSFER', px + 28, py + 46, fM(18, 700), BLU);
      ctx.save(); ctx.beginPath(); ctx.rect(px + 10, py + 70, pw - 20, ph - 80); ctx.clip(); const base = py + 360;
      ctx.fillStyle = COL.astheno; ctx.fillRect(px, base, pw, ph); for (let i = 0; i < 6; i++) { const y = base + 60 + i * 50; line(ctx, poly(px, px + pw, (x) => y + Math.sin(x / 50 + t * 1.2 + i) * 8, 60), 'rgba(255,255,255,0.35)', 3); }
      const sh = pe(t, u(30), 3) * 60 + Math.sin(t * 0.8) * 6; const P = [[px - 40, px + 380 - sh, -1], [px + 400 + sh, px + pw + 40, 1]];
      P.forEach(([a1, b1, dir], i) => { ctx.fillStyle = i ? '#7A5C40' : '#6E5236'; rrect(ctx, a1, base - 110, b1 - a1, 110, 6); ctx.fill(); ctx.fillStyle = COL.crust; ctx.fillRect(a1, base - 110, b1 - a1, 30); arrow(ctx, (a1 + b1) / 2 - 50 * dir, base - 170, (a1 + b1) / 2 + 50 * dir, base - 170, DARK, 6, 20); });
      text(ctx, 'lempeng (litosfer)', px + 40, base - 200, fS(26, 700), D.fg); ctx.restore();
      show(ctx, t, tw('aspal', u(29)), 1e9, () => tag(ctx, 'mengalir pelan · seperti aspal panas', px + 40, py + ph - 70, '#B0602A', { size: 22 })); show(ctx, t, u(28), 1e9, () => text(ctx, '± 100–350 km', px + pw - 40, py + ph - 40, fM(22, 700), '#fff', 'right')); });
  });
}
// ---------------------------------------------------------------- geothermal gradient
function sGradien(ctx, t) {
  scene(ctx, t, 'gradien', () => { const a = SC.gradien[0];
    headline(ctx, 'Gradien panas bumi', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(32) + 3, 1e9, () => text(ctx, 'geothermal gradient', 720, 150, fF(34), ACC));
    const x0 = 140, y0 = 230, w = 1640, h = 710; panel(ctx, x0, y0, w, h, {}); const gx = x0 + 120, gy = y0 + 80, gw = 900, gh = h - 160;
    const X = (T) => gx + T / 200 * gw, Y = (z) => gy + z / 5 * gh;
    ctx.strokeStyle = D.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.stroke();
    for (let T = 0; T <= 200; T += 50) text(ctx, `${T}`, X(T), gy - 14, fM(18, 700), D.muted, 'center'); text(ctx, 'suhu °C →', gx + gw, gy - 44, fM(18, 700), D.muted, 'right');
    for (let z = 0; z <= 5; z++) text(ctx, `${z} km`, gx - 16, Y(z) + 6, fM(18, 700), D.muted, 'right');
    show(ctx, t, u(32), 1e9, () => { const p = pe(t, u(32), 2.5); ctx.fillStyle = 'rgba(200,69,43,0.15)'; ctx.beginPath(); ctx.moveTo(X(27), Y(0)); ctx.lineTo(X(27 + 150 * p), Y(5 * p)); ctx.lineTo(X(27 + 125 * p), Y(5 * p)); ctx.closePath(); ctx.fill();
      line(ctx, [[X(27), Y(0)], [X(27 + 150 * p), Y(5 * p)]], RED, 5); line(ctx, [[X(27), Y(0)], [X(27 + 125 * p), Y(5 * p)]], SUN, 5);
      for (let z = 1; z <= 4; z++) if (p * 5 >= z) { dot(ctx, X(27 + 30 * z), Y(z), 8, RED); }
      show(ctx, t, u(32) + 2.5, 1e9, () => { const x1 = gx + gw + 120, y1 = gy + 60; panel(ctx, x1, y1, 440, 130, { acc: RED }); text(ctx, '+25–30 °C', x1 + 28, y1 + 64, fS(40, 700), RED); text(ctx, 'setiap 1 km ke bawah', x1 + 28, y1 + 104, fM(18, 700), D.muted); });
      show(ctx, t, u(32) + 3.5, 1e9, () => { const x1 = gx + gw + 120, y1 = gy + 220; panel(ctx, x1, y1, 440, 360, {}); text(ctx, 'CONTOH · 25 °C + 25 °C/km', x1 + 28, y1 + 44, fM(17, 700), ACC); for (let z = 0; z <= 4; z++) show(ctx, t, u(32) + 3.8 + z * 0.5, 1e9, () => { const y = y1 + 100 + z * 56; text(ctx, `${z} km`, x1 + 40, y, fM(22, 700), D.muted); const T = 25 + 25 * z; ctx.fillStyle = `rgb(${200},${Math.round(160 - z * 25)},${Math.round(120 - z * 20)})`; rrect(ctx, x1 + 140, y - 24, T * 1.2, 30, 6); ctx.fill(); text(ctx, `${T} °C`, x1 + 150 + T * 1.2, y, fS(26, 700), D.fg); }); }); });
  });
}
// ---------------------------------------------------------------- Dieng geothermal field (3-D)
const DG = [109.905, -7.21];
function sPltp(ctx, t) {
  scene(ctx, t, 'pltp', () => { const a = SC.pltp[0], b = SC.pltp[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, DG[0], DG[1], -0.4, lerp(12, 8.5, k), lerp(-30, 15, k), lerp(30, 24, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DATARAN TINGGI DIENG · JAWA TENGAH', 'Panas bumi jadi listrik');
    const P = [[109.9047, -7.2167, 'Kawah Sikidang', RED, a + 0.8], [109.893, -7.203, 'PLTP Dieng', GRN, a + 1.6]];
    P.forEach(([lo, la, nm, col, tt]) => show(ctx, t, tt, 1e9, () => { const [x, y] = scr(lo, la, 0.02); for (let i = 0; i < 5; i++) { const q = (t * 0.35 + i / 5) % 1; ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - q)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2 + t) * 8, y - q * 110, 10 + 24 * q, 0, 7); ctx.fill(); }
      dot(ctx, x, y, 9, col); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y - 70); ctx.stroke(); tag(ctx, nm, x + 42, y - 84, col, { size: 22 }); }));
    show(ctx, t, a + 2.4, 1e9, () => { const x0 = W - 620, y0 = 820; panel(ctx, x0, y0, 560, 150, { acc: GRN }); text(ctx, 'gradien panas tinggi', x0 + 28, y0 + 62, fS(32, 700), D.fg); text(ctx, 'uap → turbin → listrik · contoh lain: Kamojang', x0 + 28, y0 + 110, fM(17, 700), D.muted); });
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const C = [[1300, 560, 470], [960, 620, 520], [1250, 700, 640]][k]; cutGlobe(ctx, C[0], C[1], C[2], 1, [60, 110, 20][k], [10, -5, 20][k]); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-02', title: 'Lapisan Bumi dan Litosfer–Astenosfer', sub: 'kerak · mantel · inti · Moho, Gutenberg, Lehmann · litosfer & astenosfer · gradien panas bumi', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 1 · Fondasi: isi Bumi', next: 'B05-03 · Gelombang Seismik, Zona Bayangan, dan Isostasi',
  gl: (t) => ['pltp'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['dua', 6], ['kerak', 9], ['lapisan', 13], ['fisik', 24], ['gradien', 31], ['pltp', 33], ['soal', 34], ['jebakan', 42], ['ringkas', 51], ['outro', 56]],
  TERMS: [['Kerak', 'crust', '', 9], ['Mantel', 'mantle', '', 13], ['Inti luar', 'outer core', '', 15], ['Inti dalam', 'inner core', '', 18], ['Diskontinuitas Moho', 'Mohorovičić discontinuity', '', 21], ['Litosfer', 'lithosphere', '', 25], ['Astenosfer', 'asthenosphere', '', 28], ['Gradien panas bumi', 'geothermal gradient', '', 33]],
  soal: {
    q: 'Suhu rata-rata permukaan suatu daerah 27 °C dan gradien panas buminya 30 °C/km. Berapa suhu batuan pada kedalaman 4 km?',
    opts: ['120 °C', '147 °C', '157 °C', '177 °C', '207 °C'], ans: 1, optFs: 34,
    ansT: () => u(39),
    steps: () => [[u(39), 'ΔT = 4 km × 30 °C/km = 120 °C', 1, 32], [u(40), 'T = 27 + 120 = 147 °C', 1, 34], [u(41), 'jangan lupa suhu permukaan', 0, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(43), 'Litosfer = kerak', 'Litosfer = kerak + mantel paling atas (kaku)', u(45)], [u(47), 'Inti dalam padat karena lebih dingin', 'Sangat panas · padat karena tekanan sangat tinggi', u(49)]] },
  ringkas: { items: () => [[u(52), 'Kerak · mantel · inti luar cair · inti dalam padat'], [tw('Moho,', u(52)), 'Batas: Moho · Gutenberg · Lehmann'], [u(54), 'Litosfer kaku di atas astenosfer plastis'], [u(55), 'Gradien panas bumi ± 25–30 °C per km']] },
  scenes: { hero: sHero, hook: sHook, dua: sDua, kerak: sKerak, lapisan: sLapisan, fisik: sFisik, gradien: sGradien, pltp: sPltp },
  async init() { W110 = await fetch('assets/world110.json').then((r) => r.json()); await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('dieng'); S = EA.earthSet(Sd, { exag: 1.6, sunEl: 36, sunAz: 110, fogNear: 18, fogFar: 60, exposure: 1.05 }); },
});
