// B05-20 · Gaya Tektonik dan Lipatan · OSNGEO.id — Bab 5 (kit4): Pegunungan Zagros 3-D (citra satelit) + penampang lapisan yang dibengkokkan; tiga balok yang benar-benar berubah bentuk (kompresi memendek-menebal, tensional menipis-retak, geser menjadi jajar genjang); kolom kerak: getas di atas patah, lentur di bawah melipat; lipatan beranotasi (antiklin, sinklin, sayap, sumbu) yang lalu tererosi; satu lipatan yang berubah tegak → miring → rebah → lipatan sesar; peta sabuk pegunungan lipatan; perangkap antiklin yang terisi gas–minyak–air.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 294.7;
const ACC = '#A0522D', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0', SUN = '#E9A520', WAT = '#5FA3D0', OIL = '#2E3A22', GAS = '#E58A8A';
const LC = ['#8D6B45', '#CDAA6C', '#A97C48', '#E6D3A6', '#9C7A52', '#D6B072', '#B98B52', '#E2C68E'];
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let SZ = null, W50 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// generic layered fold drawn from a parametric centre curve: x = s + lean*b(s), y = base + A*b(s)
function foldLayers(ctx, B, { A = 0, lean = 0, n = 7, th = 40, w = 0.22, erode = null, thrust = 0, cols = LC, lab = null } = {}) {
  const N = 280; const bump = (s) => Math.exp(-Math.pow(s / w, 2)) - 0.35 * (Math.exp(-Math.pow((s - 2.2 * w) / w, 2)) + Math.exp(-Math.pow((s + 2.2 * w) / w, 2)));
  const curve = (k) => { const P = []; for (let i = 0; i <= N; i++) { const s = -1.3 + i / N * 2.6; const b = bump(s); let x = s + lean * (k * th + A * b - n * th * 0.5) / B.sx, y = k * th + A * b; P.push([B.cx + x * B.sx, B.yb - y]); } return P; };
  const paint = (pad = 0) => {
  ctx.save(); ctx.beginPath(); ctx.rect(B.x - pad, B.y - pad, B.w + 2 * pad, B.h + 2 * pad); ctx.clip(); if (erode != null) { ctx.beginPath(); ctx.rect(B.x, B.yb - erode, B.w, B.h); ctx.clip(); }
  ctx.fillStyle = cols[0]; ctx.fillRect(B.x - pad, B.y - pad, B.w + 2 * pad, B.h + 2 * pad);
  for (let k = 1; k <= n; k++) { const P = curve(k); ctx.fillStyle = k === n ? '#DCE8F0' : cols[k % cols.length]; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.lineTo(B.x + B.w + 400, B.y - 2000); ctx.lineTo(B.x - 400, B.y - 2000); ctx.closePath(); ctx.fill('evenodd'); ctx.strokeStyle = 'rgba(50,35,20,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); }
  ctx.restore(); };
  if (!thrust) paint(); else { const F0 = [B.cx - 0.12 * B.sx, B.yb + 40], F1 = [B.cx + 0.3 * B.sx, B.yb - 520]; const dx = F1[0] - F0[0], dy = F1[1] - F0[1], L2 = Math.hypot(dx, dy), d = 70 * thrust;
    const side = (sgn) => { ctx.beginPath(); ctx.moveTo(F0[0] - dx, F0[1] - dy); ctx.lineTo(F1[0] + dx, F1[1] + dy); ctx.lineTo(F1[0] + dx + sgn * 3000, F1[1] + dy); ctx.lineTo(F0[0] - dx + sgn * 3000, F0[1] - dy); ctx.closePath(); };
    ctx.save(); side(1); ctx.clip(); paint(); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip(); side(-1); ctx.clip(); ctx.translate(dx / L2 * d, dy / L2 * d); paint(200); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...F0); ctx.lineTo(...F1); ctx.stroke(); ctx.restore(); arrow(ctx, F0[0] + dx * 0.45 - 30, F0[1] + dy * 0.45, F0[0] + dx * 0.62 - 30, F0[1] + dy * 0.62, RED, 5, 14); }
  return { curve, bump }; }
// ---------------------------------------------------------------- hook: Zagros 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SZ, 54.05, 28.18, 0, lerp(50, 38, k), lerp(150, 172, k), lerp(62, 50, k)); G3.renderSet(ctx, SZ, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PEGUNUNGAN ZAGROS · IRAN', 'Punggungan lonjong berderet seperti ombak membeku');
    show(ctx, t, a + 1.4, 1e9, () => { [[53.75, 28.32], [53.95, 28.18], [54.12, 28.05]].forEach(([lo, la], i) => { const P = scr(SZ, lo, la, 0.05); if (P[0] > 0 && P[0] < W) tag(ctx, 'antiklin', P[0], P[1], DARK, { size: 18, align: 'center' }); }); });
    const ki = pe(t, u(1), 0.6); if (ki > 0) { const B = { x: 1180, y: 560, w: 680, h: 360 }; ctx.save(); ctx.globalAlpha *= ki; panel(ctx, B.x - 10, B.y - 10, B.w + 20, B.h + 20, { acc: ACC }); ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 8); ctx.clip(); const g = ctx.createLinearGradient(0, B.y, 0, B.y + B.h); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(B.x, B.y, B.w, B.h); const f = ease(clamp((t - u(1) - 0.4) / 3)); foldLayers(ctx, { x: B.x, y: B.y, w: B.w, h: B.h, cx: B.x + B.w / 2, sx: 620, yb: B.y + B.h - 20 }, { A: 140 * f, n: 6, th: 34, w: 0.16 });
      if (t > u(2)) { const kk = clamp((t - u(2)) / 2); ctx.fillStyle = OIL; ctx.beginPath(); ctx.ellipse(B.x + B.w / 2, B.y + B.h - 20 - 4 * 34 - 140 * f + 14, 70 * kk, 12 * kk, 0, 0, 7); ctx.fill(); } ctx.restore();
      arrow(ctx, B.x + 10, B.y + B.h - 100, B.x + 10 + 60 * (1 - f * 0.4), B.y + B.h - 100, RED, 7, 18); arrow(ctx, B.x + B.w - 10, B.y + B.h - 100, B.x + B.w - 10 - 60 * (1 - f * 0.4), B.y + B.h - 100, RED, 7, 18); ctx.restore(); text(ctx, 'dulu mendatar → dibengkokkan tekanan lempeng', B.x, B.y + B.h + 50, fM(18, 700), '#fff'); }
    show(ctx, t, u(2), 1e9, () => popAt(ctx, t, u(2), 560, 960, () => pill(ctx, 'di bawahnya: minyak bumi', 0, 0, OIL, 30)));
  }, { bg: false });
}
// ---------------------------------------------------------------- three stresses on three blocks
function block(ctx, x, y, w, h, kind, k) { // deformable layered block
  const L = 6; ctx.save(); const Pt = (u2, v) => { let X = u2, Y = v; if (kind === 0) { X = 0.5 + (u2 - 0.5) * (1 - 0.3 * k); Y = v * (1 + 0.35 * k) + 0.12 * k * Math.sin(u2 * Math.PI * 3) * (v + 0.2); } if (kind === 1) { X = 0.5 + (u2 - 0.5) * (1 + 0.3 * k); Y = v * (1 - 0.22 * k); } if (kind === 2) { X = u2 + 0.3 * k * (v - 0.5); } return [x + X * w, y + h - Y * h * 0.8]; };
  for (let i = 0; i < L; i++) { ctx.fillStyle = LC[(i + 1) % LC.length]; ctx.beginPath(); for (let j = 0; j <= 30; j++) ctx.lineTo(...Pt(j / 30, i / L)); for (let j = 30; j >= 0; j--) ctx.lineTo(...Pt(j / 30, (i + 1) / L)); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(50,35,20,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
  if (kind === 1 && k > 0.5) { ctx.strokeStyle = DARK; ctx.lineWidth = 4; [0.35, 0.65].forEach((q) => { const a2 = Pt(q, 1), b2 = Pt(q + 0.03, 0.4 + 0.3 * (1 - k)); ctx.beginPath(); ctx.moveTo(...a2); ctx.lineTo(...b2); ctx.stroke(); }); }
  ctx.restore(); }
function sTegasan(ctx, t) {
  scene(ctx, t, 'tegasan', () => { const a = SC.tegasan[0];
    const C = [['KOMPRESI', 'compression', 'menekan · batas KONVERGEN', u(8), RED], ['TENSIONAL', 'tension', 'menarik · batas DIVERGEN & retakan benua', u(9), BLU], ['GESER', 'shear', 'menggeser · batas TRANSFORM', u(10), GRN]];
    C.forEach(([s, en, d, ti, c], i) => { const kk = pp(t, ti); if (kk <= 0) return; const x = 120 + i * 580, y = 300; ctx.save(); ctx.globalAlpha *= Math.min(1, kk); panel(ctx, x, y, 540, 640, { acc: c }); const k = ease(clamp((t - ti - 0.5) / 2.5)) * (0.85 + 0.15 * Math.sin(t * 2)); block(ctx, x + 110, y + 130, 320, 300, i, k);
      if (i === 0) { arrow(ctx, x + 20, y + 330, x + 20 + 70 + 50 * k, y + 330, c, 8, 20); arrow(ctx, x + 520, y + 330, x + 520 - 70 - 50 * k, y + 330, c, 8, 20); }
      if (i === 1) { arrow(ctx, x + 150 - 40 * k, y + 330, x + 40 - 40 * k, y + 330, c, 8, 20); arrow(ctx, x + 390 + 40 * k, y + 330, x + 500 + 40 * k, y + 330, c, 8, 20); }
      if (i === 2) { arrow(ctx, x + 120, y + 120, x + 380, y + 120, c, 8, 20); arrow(ctx, x + 420, y + 470, x + 160, y + 470, c, 8, 20); }
      text(ctx, s, x + 30, y + 540, fS(38, 700), c); text(ctx, en, x + 30, y + 576, fF(26), PUR); text(ctx, d, x + 30, y + 616, fM(17, 700), D.muted); ctx.restore(); });
    if (PL.on) return; headline(ctx, t < u(7) ? 'Deformasi' : 'Tiga jenis tegasan', 120, 150, 58, D.fg, t, t < u(7) ? a + 0.1 : u(7)); show(ctx, t, t < u(7) ? u(6) : u(7) + 0.4, 1e9, () => text(ctx, t < u(7) ? 'deformation' : 'stress', t < u(7) ? 470 : 640, 150, fF(36), PUR));
    show(ctx, t, a + 0.3, u(8), () => { const k = ease(clamp((t - a - 0.3) / 3)); block(ctx, 760, 420, 400, 380, 0, k); arrow(ctx, 640, 700, 700 + 40 * k, 700, RED, 8, 20); arrow(ctx, 1280, 700, 1220 - 40 * k, 700, RED, 8, 20); show(ctx, t, u(6), u(8), () => tag(ctx, 'batuan BERUBAH BENTUK = deformasi', 960, 900, ACC, { size: 22, align: 'center' })); });
  });
}
// ---------------------------------------------------------------- ductile vs brittle in a crust column
function sRespons(ctx, t) {
  scene(ctx, t, 'respons', () => { const a = SC.respons[0]; const X0 = 120, X1 = 1180, yT = 260, yM = 600, yB = 1000;
    const g = ctx.createLinearGradient(0, yT, 0, yB); g.addColorStop(0, '#E9D9B4'); g.addColorStop(1, '#C0704A'); ctx.fillStyle = g; ctx.fillRect(X0, yT, X1 - X0, yB - yT); ctx.setLineDash([12, 8]); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X0, yM); ctx.lineTo(X1, yM); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'dekat permukaan · suhu & tekanan RENDAH', X0 + 20, yT + 36, fM(18, 700), DARK); text(ctx, 'kedalaman · suhu & tekanan TINGGI', X0 + 20, yM + 36, fM(18, 700), '#fff');
    const kf = ease(clamp((t - u(13)) / 3)) + ease(clamp((t - u(16)) / 2)) * 0; // deep fold
    const kd = pe(t, u(12), 0.5); if (kd > 0) { ctx.save(); ctx.globalAlpha *= kd; const B = { x: X0 + 120, y: yM + 60, w: 820, h: 330, cx: X0 + 530, sx: 760, yb: yM + 380 }; foldLayers(ctx, B, { A: 120 * Math.max(kf, ease(clamp((t - u(12)) / 3))), n: 6, th: 36, w: 0.14, lean: 0 }); ctx.restore(); tag(ctx, 'LENTUR · ductile → TERLIPAT', X0 + 650, yM + 90, PUR, { size: 22 }); }
    const kb = pe(t, u(14), 0.5); if (kb > 0) { ctx.save(); ctx.globalAlpha *= kb; const off = 40 * ease(clamp((t - u(14) - 0.5) / 2)); const x0 = X0 + 120, y0 = yT + 70, w = 820, h = 220; for (let i = 0; i < 5; i++) { const y = y0 + i * h / 5; ctx.fillStyle = LC[(i + 2) % LC.length]; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w * 0.5 + 40, y); ctx.lineTo(x0 + w * 0.5 - 20, y + h / 5); ctx.lineTo(x0, y + h / 5); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x0 + w * 0.5 + 40, y - off); ctx.lineTo(x0 + w, y - off); ctx.lineTo(x0 + w, y + h / 5 - off); ctx.lineTo(x0 + w * 0.5 - 20, y + h / 5 - off); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + w * 0.5 + 60, y0 - 40); ctx.lineTo(x0 + w * 0.5 - 40, y0 + h + 10); ctx.stroke(); ctx.restore(); tag(ctx, 'GETAS · brittle → RETAK / PATAH', X0 + 650, yT + 340, RED, { size: 22 }); }
    show(ctx, t, u(16), 1e9, () => { arrow(ctx, X1 + 140, 420, X1 + 30, 420, RED, 8, 20); arrow(ctx, X1 + 140, 800, X1 + 30, 800, RED, 8, 20); panel(ctx, 1260, 520, 580, 180, { acc: ACC }); text(ctx, 'gaya yang SAMA:', 1290, 572, fS(28, 700), D.fg); text(ctx, 'patahan di dekat permukaan', 1290, 620, fM(20, 700), RED); text(ctx, 'lipatan di kedalaman', 1290, 660, fM(20, 700), PUR); });
    show(ctx, t, tw('lambat.', u(13)), 1e9, () => tag(ctx, '…atau deformasi sangat lambat', X0 + 650, yM + 150, PUR, { size: 18 }));
    if (PL.on) return; headline(ctx, 'Lentur atau getas?', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'ductile · brittle', 660, 150, fF(36), PUR));
  });
}
// ---------------------------------------------------------------- annotated fold + erosion
function sLipat(ctx, t) {
  scene(ctx, t, 'lipatan', () => { const a = SC.lipatan[0]; const B = { x: 120, y: 260, w: 1680, h: 720, cx: 760, sx: 1400, yb: 960 };
    const f = ease(clamp((t - a - 0.2) / 2.5)); const er = t >= u(22) ? lerp(1e3, 470, ease(clamp((t - u(22)) / 2))) : null;
    const g = ctx.createLinearGradient(0, B.y, 0, B.yb); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(B.x, B.y, B.w, B.h);
    const F = foldLayers(ctx, B, { A: 250 * f, n: 9, th: 52, w: 0.18, erode: er != null && er < 999 ? er : null });
    if (er != null && er < 999) { ctx.strokeStyle = DARK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(B.x, B.yb - er); ctx.lineTo(B.x + B.w, B.yb - er); ctx.stroke(); }
    arrow(ctx, B.x + 10, B.yb - 120, B.x + 10 + 90 * (1 - f * 0.3), B.yb - 120, RED, 8, 20); arrow(ctx, B.x + B.w - 10, B.yb - 120, B.x + B.w - 10 - 90 * (1 - f * 0.3), B.yb - 120, RED, 8, 20);
    const X = (s) => B.cx + s * B.sx; const topY = (s) => B.yb - (8 * 52 + 250 * f * F.bump(s));
    show(ctx, t, u(18), u(22), () => { tag(ctx, 'ANTIKLIN · melengkung ke atas', X(0), topY(0) - 40, ACC, { size: 22, align: 'center' }); });
    show(ctx, t, u(19), u(22), () => { tag(ctx, 'SINKLIN · melengkung ke bawah', X(0.4), topY(0.4) - 40, BLU, { size: 22, align: 'center' }); tag(ctx, 'SINKLIN', X(-0.4), topY(-0.4) - 40, BLU, { size: 22, align: 'center' }); });
    show(ctx, t, tw('sayap', u(20)), u(22), () => { tag(ctx, 'sayap · limb', X(0.2), topY(0.2) + 90, DARK, { size: 20, align: 'center' }); tag(ctx, 'sayap · limb', X(-0.2), topY(-0.2) + 90, DARK, { size: 20, align: 'center' }); });
    const kx = pe(t, tw('sumbu', u(20)), 0.8); if (kx > 0 && t < u(22)) { ctx.save(); ctx.globalAlpha *= kx; ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.setLineDash([18, 8, 4, 8]); ctx.beginPath(); ctx.moveTo(X(0), topY(0) - 10); ctx.lineTo(X(0), B.yb); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'sumbu lipatan · fold axis', X(0) + 20, B.yb - 160, RED, { size: 20 }); ctx.restore(); }
    show(ctx, t, u(22) + 1.4, 1e9, () => { popAt(ctx, t, u(22) + 1.4, X(0), B.yb - 470 - 50, () => pill(ctx, 'TERTUA di inti antiklin', 0, 0, RED, 26)); });
    show(ctx, t, u(23), 1e9, () => { popAt(ctx, t, u(23), X(0.42), B.yb - 470 - 50, () => pill(ctx, 'TERMUDA di inti sinklin', 0, 0, GRN, 26)); });
    show(ctx, t, u(24), 1e9, () => tag(ctx, 'lapisan terbawah (tertua) ikut terangkat ke puncak antiklin', B.x + 20, B.y + 40, DARK, { size: 20 }));
    show(ctx, t, u(21), u(22) + 0.5, () => popAt(ctx, t, u(21), 1500, 320, () => pill(ctx, 'sering diuji!', 0, 0, RED, 28)));
    if (PL.on) return; headline(ctx, 'Lipatan', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'fold · terbentuk oleh KOMPRESI', 380, 150, fF(36), PUR));
  });
}
// ---------------------------------------------------------------- fold types morph
function sJenis(ctx, t) {
  scene(ctx, t, 'jenis', () => { const a = SC.jenis[0]; const B = { x: 120, y: 260, w: 1100, h: 720, cx: 640, sx: 1000, yb: 920 };
    const st = [u(26), u(27), u(28), u(29)]; let k = -1; st.forEach((x, i) => { if (t >= x - 0.2) k = i; });
    const kk = (i) => ease(clamp((t - st[i] + 0.2) / 1.6)); const lean = k < 1 ? 0 : k === 1 ? lerp(0, 0.5, kk(1)) : k === 2 ? lerp(0.5, 1.6, kk(2)) : 1.6; const A = k < 2 ? 220 : lerp(220, 170, kk(2)); const thr = k === 3 ? kk(3) : 0;
    const g = ctx.createLinearGradient(0, B.y, 0, B.yb); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(B.x, B.y, B.w, B.h);
    foldLayers(ctx, B, { A: A * ease(clamp((t - a) / 1.5)), lean, n: 8, th: 44, w: 0.16, thrust: thr });
    const T = [['Lipatan tegak / simetris', 'kedua sayap miring sama besar', 'upright / symmetrical'], ['Lipatan miring', 'satu sayap lebih curam', 'inclined / asymmetrical'], ['Lipatan rebah', 'tertidur hampir mendatar, satu sayap terbalik', 'recumbent / overturned'], ['Lipatan sesar', 'terus tertekan lalu PATAH', 'fault fold']];
    T.forEach(([s, d, en], i) => { const q = pp(t, st[i]); if (q <= 0) return; const y = 280 + i * 170; ctx.save(); ctx.globalAlpha *= Math.min(1, q) * (i === k ? 1 : 0.5); panel(ctx, 1280, y, 540, 150, { acc: i === k ? (i === 3 ? RED : ACC) : D.line }); text(ctx, `${i + 1}. ${s}`, 1306, y + 46, fS(26, 700), D.fg); text(ctx, d, 1306, y + 84, fM(16, 700), D.muted); text(ctx, en, 1306, y + 120, fF(22), PUR); ctx.restore(); });
    show(ctx, t, a + 0.2, 1e9, () => { arrow(ctx, B.x + 10, B.yb - 100, B.x + 90, B.yb - 100, RED, 8, 20); arrow(ctx, B.x + B.w - 10, B.yb - 100, B.x + B.w - 90, B.yb - 100, RED, 8, 20); });
    if (PL.on) return; headline(ctx, 'Empat jenis lipatan', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'berdasarkan kemiringan sayap', 680, 150, fM(24, 700), D.muted));
  });
}
// ---------------------------------------------------------------- fold mountain belts
const BELT = [['Himalaya', [[73, 35.5], [78, 32.5], [84, 28.8], [88, 27.8], [94, 28.5]], ACC], ['Alpen', [[6, 44.5], [7.5, 46.2], [10, 46.6], [13, 47.2], [16, 47.6]], ACC], ['Zagros', [[45.5, 35.5], [48, 32.5], [51, 30], [54, 28], [57, 27]], RED], ['Kendeng', [[110.8, -7.1], [112, -7.25], [113, -7.35]], GRN], ['Pegunungan Tengah Papua', [[134.5, -3.6], [137, -4], [139.5, -4.3], [141, -4.8]], GRN]];
function sPeg(ctx, t) {
  scene(ctx, t, 'pegunungan', () => { const a = SC.pegunungan[0]; const MB = { x: 60, y: 230, w: 1800, h: 780 }; const ext = [-10, 150, -15, 55];
    ctx.save(); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 12); ctx.clip(); const pj = G.mapProj(MB, ext); if (W50) G.drawMap(ctx, G.subset(W50, ext), pj, { t, waves: false, depth: 3 });
    BELT.forEach(([s, P, c], i) => { const ti = tw(s.split(' ')[s.startsWith('Pegunungan') ? 1 : 0], u(30)); const k = clamp((t - ti) / 1); if (k <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = c; ctx.globalAlpha = 0.35; ctx.lineWidth = 26; ctx.beginPath(); P.slice(0, Math.max(2, Math.ceil(P.length * k))).forEach((q) => ctx.lineTo(...pj(...q))); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); const [x, y] = pj(...P[Math.floor(P.length / 2)]); tag(ctx, s, x, y - 34, c, { size: 22, align: 'center' }); });
    ctx.restore(); if (PL.on) return; headline(ctx, 'Pegunungan lipatan', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'rangkaian antiklin & sinklin', 660, 150, fM(24, 700), D.muted));
  });
}
// ---------------------------------------------------------------- anticlinal trap
function sMigas(ctx, t) {
  scene(ctx, t, 'migas', () => { const a = SC.migas[0]; const B = { x: 120, y: 260, w: 1200, h: 740, cx: 720, sx: 1100, yb: 980 };
    const g = ctx.createLinearGradient(0, B.y, 0, B.yb); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(B.x, B.y, B.w, B.h);
    const cols = ['#8D7B68', '#9A8770', '#A08C74', '#E8CF8E', '#E8CF8E', '#6E6A66', '#6E6A66', '#B59A6E', '#C9B184']; const A = 230;
    const F = foldLayers(ctx, B, { A, n: 9, th: 56, w: 0.2, cols });
    const X = (s) => B.cx + s * B.sx; const Yk = (k, s) => B.yb - (k * 56 + A * F.bump(s));
    // reservoir = between boundary 3 and 5 (sandstone); seal = 5..7 (shale)
    ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip(); ctx.fillStyle = 'rgba(120,90,40,0.35)'; for (let i = 0; i < 260; i++) { const s = (R(i) - 0.5) * 1.4, k = 3 + R(i + 9) * 2; ctx.beginPath(); ctx.arc(X(s), Yk(k, s), 2.2, 0, 7); ctx.fill(); } ctx.restore();
    // fluid fill: water (whole reservoir), oil, gas pooled under the crest
    const fill = (lvl, col) => { ctx.save(); ctx.beginPath(); for (let i = 0; i <= 120; i++) { const s = -0.7 + i / 120 * 1.4; ctx.lineTo(X(s), Yk(5, s)); } for (let i = 120; i >= 0; i--) { const s = -0.7 + i / 120 * 1.4; ctx.lineTo(X(s), Yk(3, s)); } ctx.closePath(); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(B.x, lvl, B.w, B.yb - lvl); ctx.restore(); };
    const kw = pe(t, u(33), 0.6); if (kw > 0) { fill(B.y, `rgba(95,163,208,${0.55 * kw})`); for (let i = 0; i < 24; i++) { const q = (t * 0.25 + R(i)) % 1; const s0 = (R(i + 1) - 0.5) * 1.3; const s = s0 * (1 - q); dot(ctx, X(s), Yk(4, s) + 10, 5, i % 3 ? OIL : GAS); } }
    const crest = Yk(5, 0); const ko = ease(clamp((t - u(34)) / 3)); const resClip = () => { ctx.beginPath(); for (let i = 0; i <= 120; i++) { const s = -0.7 + i / 120 * 1.4; ctx.lineTo(X(s), Yk(5, s)); } for (let i = 120; i >= 0; i--) { const s = -0.7 + i / 120 * 1.4; ctx.lineTo(X(s), Yk(3, s)); } ctx.closePath(); ctx.clip(); };
    if (ko > 0) { ctx.save(); resClip(); ctx.fillStyle = OIL; ctx.fillRect(B.x, B.y, B.w, crest + 150 * ko - B.y); ctx.restore(); }
    const kg = ease(clamp((t - u(35)) / 2));     if (kg > 0) { ctx.save(); resClip(); ctx.fillStyle = GAS; ctx.fillRect(B.x, B.y, B.w, crest + 70 * kg - B.y); ctx.restore();
      [['GAS · paling atas', crest + 34, GAS], ['MINYAK', crest + 110, OIL], ['AIR · paling bawah', crest + 230, WAT]].forEach(([s, y, c], i) => popAt(ctx, t, u(35) + i * 0.6, 1520, y, () => pill(ctx, s, 0, 0, c, 26))); }
    show(ctx, t, tw('kedap', u(34)), 1e9, () => tag(ctx, 'tertahan di PUNCAK antiklin', X(0) - 140, crest - 90, RED, { size: 22 }));
    show(ctx, t, tw('ringan', u(33)), 1e9, () => { arrow(ctx, X(-0.45), Yk(4, -0.45) + 40, X(-0.2), Yk(4, -0.2) + 10, OIL, 5, 14); arrow(ctx, X(0.45), Yk(4, 0.45) + 40, X(0.2), Yk(4, 0.2) + 10, OIL, 5, 14); });
    show(ctx, t, u(31), 1e9, () => { panel(ctx, 1380, 270, 460, 120, { acc: OIL }); text(ctx, 'perangkap antiklin', 1410, 320, fS(30, 700), D.fg); text(ctx, 'anticlinal trap', 1410, 360, fF(24), PUR); });
    show(ctx, t, u(32), 1e9, () => { tag(ctx, 'batupasir berpori · reservoir', X(-0.4), Yk(4, -0.4) - 10, BRN, { size: 18 }); tag(ctx, 'serpih kedap · seal', X(0.3), Yk(6, 0.3) - 6, DARK, { size: 18 }); });
    if (PL.on) return; headline(ctx, 'Lipatan & minyak bumi', 120, 150, 58, D.fg, t, a + 0.1);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const B = { x: 0, y: 0, w: W, h: H, cx: 960, sx: 1500, yb: 1060 }; if (k === 0) foldLayers(ctx, B, { A: 380, n: 9, th: 70, w: 0.16 }); else if (k === 1) foldLayers(ctx, B, { A: 300, lean: 1.2, n: 9, th: 64, w: 0.16 }); else foldLayers(ctx, B, { A: 380, n: 9, th: 70, w: 0.16, erode: 640 }); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-20', title: 'Gaya Tektonik dan Lipatan', sub: 'kompresi · tensional · geser · lentur vs getas · antiklin & sinklin · tegak, miring, rebah, sesar · perangkap minyak', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 5 · Tenaga endogen', next: 'B05-21 · Kekar, Sesar, Horst, dan Graben',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['tegasan', 5], ['respons', 11], ['lipatan', 17], ['jenis', 25], ['pegunungan', 30], ['migas', 31], ['soal', 36], ['jebakan', 44], ['ringkas', 54], ['outro', 60]],
  TERMS: [['Deformasi', 'deformation', '', 6], ['Tegasan', 'stress', '', 7], ['Lentur · getas', 'ductile · brittle', '', 12], ['Lipatan', 'fold', '', 17], ['Antiklin · sinklin', 'anticline · syncline', '', 18], ['Perangkap antiklin', 'anticlinal trap', '', 32]],
  soal: {
    q: 'Pada sebuah penampang lipatan, lapisan batupasir berpori ditutupi lapisan serpih yang kedap. Lokasi pengeboran minyak bumi yang paling tepat adalah?',
    opts: ['Di inti sinklin', 'Di puncak antiklin', 'Di sayap terbawah sinklin', 'Di lapisan serpih di sinklin', 'Di permukaan lapisan serpih yang tersingkap'], ans: 1, optFs: 28,
    ansT: () => u(41),
    steps: () => [[u(42), 'minyak & gas naik dalam batupasir → terkumpul di titik TERTINGGI, ditahan serpih', 1, 26], [u(43), 'sinklin = bagian terendah, tempat air berkumpul', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(46), 'Antiklin selalu bukit, sinklin selalu lembah', 'Puncak antiklin banyak retakan → mudah tererosi jadi lembah; sinklin bisa jadi bukit = pembalikan relief', u(47)], [u(51), 'Lipatan terbentuk oleh gaya tarik', 'Lipatan = KOMPRESI; gaya tarik → sesar normal, graben, horst', u(52)]] },
  ringkas: { items: () => [[u(55), 'Kompresi → konvergen · tensional → divergen · geser → transform'], [u(56), 'Batuan lentur terlipat, batuan getas patah'], [u(57), 'Antiklin: tertua di inti · sinklin: termuda di inti'], [u(58), 'Lipatan tegak, miring, rebah, lipatan sesar'], [u(59), 'Puncak antiklin = perangkap minyak & gas']] },
  scenes: { hero: sHero, hook: sHook, tegasan: sTegasan, respons: sRespons, lipatan: sLipat, jenis: sJenis, pegunungan: sPeg, migas: sMigas },
  async init() { W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    await G3.initGL({ exposure: 0.85 });
    const Zd = await EA.loadEarth('zagros'); SZ = EA.earthSet(Zd, { exag: 2.4, sunEl: 32, sunAz: 120, fogNear: 60, fogFar: 200, exposure: 1.05 }); },
});
