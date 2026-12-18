// B05-24 · Gerakan Massa · OSNGEO.id — Bab 5 (kit4): perbukitan Karangkobar–Banjarnegara 3-D (citra satelit) di bawah hujan; gaya berat yang terurai di lereng dan air pori; skala kecepatan yang menyertai tiap jenis; rayapan yang memiringkan tiang & membengkokkan pohon, solifluksi di atas permafrost; aliran lumpur, lahar, dan banjir bandang yang mengalir; longsor rotasi yang benar-benar berputar pada bidang cekung (dengan tapal kuda dari atas) dan longsor translasi pada bidang perlapisan; runtuhan batu yang jatuh dan memantul; amblesan karena air tanah disedot hingga laut masuk; tanda-tanda lereng; faktor pengontrol vs pemicu.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 305.8;
const ACC = '#B5632E', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', PUR = '#6A4FB0', WAT = '#4F95C9', SUN = '#E9A520', ORG = '#E07A2E', ICE = '#DDEFFA';
const SOIL = '#A9784E', SOIL2 = '#8E6240', ROCK = '#9C9488', ROCK2 = '#B3AA9C', GRASS = '#7FA05A', MUD = '#7A5A3A';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let SJ = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function hl(ctx, t, t0, s, en, y = 150) { headline(ctx, s, 120, y, 58, D.fg, t, t0); if (!en) return; ctx.save(); ctx.font = fS(58, 700); const w = ctx.measureText(s).width; ctx.restore(); show(ctx, t, t0 + 0.4, 1e9, () => text(ctx, en, 120 + w + 22, y, fF(36), PUR)); }
function poly(ctx, pts, col, st = 'rgba(40,28,16,0.5)', lw = 2) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); if (st) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.stroke(); } }
function line(ctx, pts, col, w = 3) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); }
function rain(ctx, t, k = 1, x0 = 0, y0 = 0, w = W, h = H, n = 140) { ctx.save(); ctx.strokeStyle = `rgba(200,220,240,${0.55 * k})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < n; i++) { const ph = (t * (1.2 + rnd(i) * 0.6) + rnd(i + 7)) % 1; const x = x0 + ((rnd(i + 3) * w + ph * 120) % w), y = y0 + ph * h; ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 28); } ctx.stroke(); ctx.restore(); }
// generic slope: plateau → slope → flat
const SL = { x0: 80, xa: 420, xb: 1120, x1: 1300, ya: 420, yb: 880 };
const sy = (x) => x <= SL.xa ? SL.ya : x >= SL.xb ? SL.yb : lerp(SL.ya, SL.yb, (x - SL.xa) / (SL.xb - SL.xa));
const SD = (() => { const dx = SL.xb - SL.xa, dy = SL.yb - SL.ya, l = Math.hypot(dx, dy); return [dx / l, dy / l]; })();
function slopeGround(ctx, { soil = 90, x0 = SL.x0, x1 = SL.x1, top = GRASS } = {}) {
  const S = []; for (let x = x0; x <= x1; x += 10) S.push([x, sy(x)]);
  poly(ctx, [...S, [x1, 1010], [x0, 1010]], ROCK, null); poly(ctx, [...S, ...S.slice().reverse().map(([x, y]) => [x, y + soil])], SOIL, null); line(ctx, S, top, 8);
}
// speed scale
const SPD = [['rayapan', 0.06], ['solifluksi', 0.18], ['aliran', 0.5], ['longsoran', 0.72], ['runtuhan', 0.95]];
function speedBar(ctx, t, idx, k = 1) { if (k <= 0) return; const X0 = 120, X1 = 1300, Y = 250; ctx.save(); ctx.globalAlpha *= k; const g = ctx.createLinearGradient(X0, 0, X1, 0); g.addColorStop(0, GRN); g.addColorStop(0.5, SUN); g.addColorStop(1, RED); ctx.fillStyle = g; rrect(ctx, X0, Y - 6, X1 - X0, 12, 6); ctx.fill(); text(ctx, 'mm/tahun', X0, Y + 36, fM(16, 700), GRN); text(ctx, 'meter/detik', X1, Y + 36, fM(16, 700), RED, 'right');
  SPD.forEach(([s, f], i) => { const x = lerp(X0, X1, f); ctx.fillStyle = i === idx ? DARK : 'rgba(42,36,24,0.3)'; ctx.beginPath(); ctx.arc(x, Y, i === idx ? 12 : 7, 0, 7); ctx.fill(); if (i === idx) tag(ctx, s, x, Y - 34, DARK, { size: 18, align: 'center' }); }); ctx.restore(); }
// ---------------------------------------------------------------- hook
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SJ, 109.72, -7.272, 0, lerp(13, 8.5, k), lerp(200, 182, k), lerp(42, 28, k)); G3.renderSet(ctx, SJ, t, 0); if (PL.on) return;
    ctx.fillStyle = 'rgba(30,40,60,0.22)'; ctx.fillRect(0, 0, W, H); rain(ctx, t, 1);
    cap(ctx, t, a + 0.2, '12 DESEMBER 2014 · BANJARNEGARA', 'Lereng di atas Dusun Jemblung runtuh');
    show(ctx, t, a + 1, 1e9, () => { const P = scr(SJ, 109.72, -7.272, 0.02); if (P[2] && P[1] > 120 && P[1] < H - 80) { dot(ctx, P[0], P[1], 11, RED); tag(ctx, 'Karangkobar', P[0] + 18, P[1] - 18, RED, { size: 20 }); } });
    show(ctx, t, u(0) + 3, 1e9, () => popAt(ctx, t, u(0) + 3, 1560, 820, () => pill(ctx, 'hujan lebat berhari-hari', 0, 0, BLU, 26)));
    show(ctx, t, u(1), 1e9, () => popAt(ctx, t, u(1), 1560, 890, () => pill(ctx, 'sekitar 100 korban', 0, 0, RED, 26)));
    show(ctx, t, u(2), u(3), () => popAt(ctx, t, u(2), 1560, 960, () => pill(ctx, 'tanpa banjir, tanpa angin', 0, 0, DARK, 26)));
    show(ctx, t, u(3), 1e9, () => popAt(ctx, t, u(3), 1560, 960, () => pill(ctx, 'semata-mata GRAVITASI', 0, 0, ACC, 28)));
  }, { bg: false });
}
// ---------------------------------------------------------------- definition: gravity on a slope
function sDefinisi(ctx, t) {
  scene(ctx, t, 'definisi', () => { const a = SC.definisi[0];
    slopeGround(ctx, { x1: 1200 }); const wet = pe(t, u(10), 0.8); const slide = t > u(10) + 2.2 ? ease(clamp((t - u(10) - 2.2) / 2.5)) : 0;
    const bx = 700 + SD[0] * 260 * slide, by = sy(700) + SD[1] * 260 * slide; ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(SD[1], SD[0])); poly(ctx, [[-90, -110], [90, -110], [90, 0], [-90, 0]], SOIL2); if (wet > 0) { ctx.globalAlpha *= wet; for (let i = 0; i < 16; i++) { ctx.fillStyle = WAT; ctx.beginPath(); ctx.arc(-75 + rnd(i) * 150, -95 + rnd(i + 5) * 85, 6, 0, 7); ctx.fill(); } } ctx.restore();
    show(ctx, t, u(6) + 0.6, 1e9, () => { const c = [bx + SD[1] * 55, by - SD[0] * 55]; arrow(ctx, c[0], c[1], c[0], c[1] + 200, DARK, 7, 20); tag(ctx, 'gaya berat', c[0] + 20, c[1] + 210, DARK, { size: 20 }); arrow(ctx, c[0], c[1], c[0] + SD[0] * 160, c[1] + SD[1] * 160, RED, 7, 20); tag(ctx, 'tarikan menuruni lereng', c[0] + SD[0] * 170 + 10, c[1] + SD[1] * 170 - 10, RED, { size: 20 }); });
    show(ctx, t, u(10), 1e9, () => popAt(ctx, t, u(10), 640, 480, () => pill(ctx, 'air → lebih berat & licin', 0, 0, BLU, 26)));
    show(ctx, t, u(7), 1e9, () => { const X = 1290, Y = 300; panel(ctx, X, Y, 570, 300, { acc: BLU }); text(ctx, 'EROSI', X + 26, Y + 50, fS(30, 700), BLU); text(ctx, 'butuh media pengangkut: air, angin, es', X + 26, Y + 86, fM(16, 700), D.muted); ctx.fillStyle = WAT; rrect(ctx, X + 30, Y + 180, 510, 50, 10); ctx.fill(); for (let i = 0; i < 12; i++) { const ph = (t * 0.3 + i / 12) % 1; ctx.fillStyle = SOIL2; ctx.beginPath(); ctx.arc(X + 40 + ph * 490, Y + 205 + Math.sin(i * 3) * 10, 6, 0, 7); ctx.fill(); } });
    show(ctx, t, u(9), 1e9, () => { const X = 1290, Y = 640; panel(ctx, X, Y, 570, 300, { acc: ACC }); text(ctx, 'GERAKAN MASSA', X + 26, Y + 50, fS(30, 700), ACC); text(ctx, 'mass wasting · digerakkan gravitasi langsung', X + 26, Y + 86, fM(16, 700), D.muted); const ph = ((t - u(9)) * 0.25) % 1; poly(ctx, [[X + 40, Y + 130], [X + 540, Y + 270], [X + 40, Y + 270]], SOIL, null); ctx.save(); ctx.translate(lerp(X + 90, X + 420, ph), lerp(Y + 144, Y + 236, ph)); ctx.rotate(Math.atan2(140, 500)); poly(ctx, [[-30, -40], [30, -40], [30, 0], [-30, 0]], SOIL2); ctx.restore(); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Gerakan massa', 'mass wasting');
  });
}
// ---------------------------------------------------------------- creep + solifluction
function tree(ctx, x, y, lean, curve = 1) { ctx.strokeStyle = '#6B4E2E'; ctx.lineWidth = 12; ctx.lineCap = 'round'; const a = lean; const p1 = [x + Math.sin(a) * 50, y - Math.cos(a) * 50]; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(p1[0], p1[1], p1[0] - Math.sin(a) * 20 * curve, p1[1] - 90); ctx.stroke(); ctx.fillStyle = '#3F7A3E'; ctx.beginPath(); ctx.arc(p1[0] - Math.sin(a) * 20 * curve, p1[1] - 120, 46, 0, 7); ctx.fill(); }
function pole(ctx, x, y, ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = '#5C5650'; ctx.fillRect(-6, -170, 12, 170); ctx.fillRect(-34, -160, 68, 8); ctx.restore(); }
function creep(ctx, t, k, house = 0) {
  slopeGround(ctx); const ang = Math.atan2(SD[1], SD[0]);
  for (let i = 0; i < 6; i++) { const x = 500 + i * 110, y = sy(x); const pts = []; for (let z = 0; z <= 150; z += 10) { const d = z < 90 ? 46 * k * (1 - z / 90) ** 1.4 : 0; pts.push([x + SD[0] * d, y + z + SD[1] * d]); } line(ctx, pts, 'rgba(255,255,255,0.85)', 3); }
  [560, 800, 1020].forEach((x) => pole(ctx, x, sy(x), k * 0.28)); [680, 920].forEach((x) => tree(ctx, x, sy(x), k * 0.4, k));
  // fence
  ctx.strokeStyle = '#6B4E2E'; ctx.lineWidth = 3; ctx.beginPath(); [470, 520, 600, 640, 720].forEach((x, i) => { const tip = [x + Math.sin(k * 0.3) * 50, sy(x) - Math.cos(k * 0.3) * 50]; ctx.moveTo(x, sy(x)); ctx.lineTo(...tip); }); ctx.stroke();
  if (house > 0) { const x = 860, y = sy(x); ctx.save(); ctx.globalAlpha *= house; ctx.translate(x, y); ctx.rotate(ang * 0.15); ctx.fillStyle = '#E7DCC6'; ctx.fillRect(-70, -110, 140, 110); ctx.fillStyle = ACC; ctx.beginPath(); ctx.moveTo(-85, -110); ctx.lineTo(0, -170); ctx.lineTo(85, -110); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, -110); ctx.lineTo(-5, -80); ctx.lineTo(-25, -55); ctx.lineTo(-8, -20); ctx.stroke(); ctx.restore(); }
}
function solif(ctx, t, k) {
  const S = []; for (let x = 80; x <= 1300; x += 10) S.push([x, lerp(400, 860, (x - 80) / 1220) + Math.sin(x / 60) * 4]);
  poly(ctx, [...S, [1300, 1010], [80, 1010]], ICE, null); for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(120,160,190,0.5)'; ctx.fillRect(100 + rnd(i) * 1180, 700 + rnd(i + 3) * 290, 10, 4); }
  const act = S.map(([x, y]) => [x, y + 70]); poly(ctx, [...S, ...act.slice().reverse()], '#8A6A4A', null);
  for (let i = 0; i < 4; i++) { const xc = 360 + i * 230 + ((t * 8) % 40), yc = lerp(400, 860, (xc - 80) / 1220); ctx.fillStyle = '#7A5C3E'; ctx.beginPath(); ctx.ellipse(xc, yc + 6, 70, 22, Math.atan2(460, 1220), 0, Math.PI); ctx.fill(); }
  line(ctx, S, '#C8D8A0', 6); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(80, 300); ctx.lineTo(220, 260); ctx.lineTo(360, 330); ctx.lineTo(80, 380); ctx.fill();
  tag(ctx, 'lapisan aktif jenuh air', 560, 470, ACC, { size: 20 }); tag(ctx, 'permafrost (tanah beku)', 700, 900, BLU, { size: 20 }); }
function sLambat(ctx, t) {
  scene(ctx, t, 'lambat', () => { const a = SC.lambat[0]; const sol = t >= u(15);
    ctx.save(); ctx.globalAlpha *= pe(t, sol ? u(15) : a, 0.5); if (!sol) creep(ctx, t, ease(clamp((t - u(13) - 0.5) / 7)), pe(t, u(14) + 2.5, 0.6)); else solif(ctx, t, 1); ctx.restore();
    speedBar(ctx, t, sol ? 1 : 0, pe(t, u(12), 0.5));
    show(ctx, t, u(13) + 1, u(15), () => { panel(ctx, 1380, 330, 470, 230, { acc: GRN }); text(ctx, 'RAYAPAN', 1406, 384, fS(30, 700), GRN); text(ctx, 'creep', 1406, 418, fF(22), PUR); text(ctx, 'mm–cm per tahun', 1406, 460, fM(18, 700), D.muted); text(ctx, 'sulit diamati langsung', 1406, 492, fM(16, 700), D.muted); });
    show(ctx, t, u(14), u(15), () => { ['tiang & pohon miring', 'pagar condong', 'retak dinding'].forEach((s, i) => popAt(ctx, t, u(14) + i * 1.2, 1615, 620 + i * 70, () => pill(ctx, s, 0, 0, i === 2 ? RED : ACC, 24))); });
    show(ctx, t, u(15), 1e9, () => { panel(ctx, 1380, 330, 470, 230, { acc: BLU }); text(ctx, 'SOLIFLUKSI', 1406, 384, fS(30, 700), BLU); text(ctx, 'solifluction', 1406, 418, fF(22), PUR); text(ctx, 'aliran lambat di atas permafrost', 1406, 460, fM(16, 700), D.muted); text(ctx, 'daerah periglasial', 1406, 492, fM(16, 700), D.muted); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Paling lambat dulu', null);
  });
}
// ---------------------------------------------------------------- flows
function sAliran(ctx, t) {
  scene(ctx, t, 'aliran', () => { const a = SC.aliran[0];
    const V = []; for (let x = 80; x <= 1300; x += 10) V.push([x, x < 300 ? 330 + (x - 80) * 0.2 : lerp(374, 900, (x - 300) / 1000)]);
    poly(ctx, [...V, [1300, 1010], [80, 1010]], '#8F8577', null); line(ctx, V, '#6E8A4E', 8);
    const fk = ((t - u(16)) * 0.13) % 1.25; const front = Math.min(1, fk); const xf = lerp(200, 1300, front);
    const top = V.filter(([x]) => x <= xf).map(([x, y]) => [x, y - 6 - 26 * Math.min(1, (xf - x) / 200) - 6 * Math.sin(x / 30 + t * 6)]); if (top.length > 2) { poly(ctx, [...top, ...V.filter(([x]) => x <= xf).reverse()], MUD, 'rgba(60,40,20,0.6)'); }
    for (let i = 0; i < 26; i++) { const ph = ((t * 0.25 + i / 26) % 1) * front; const x = lerp(220, 1290, ph); if (x > xf) continue; const yb = V[Math.min(V.length - 1, Math.round((x - 80) / 10))][1]; const boulder = i % 4 === 0, log = i % 5 === 1 && t > u(19); ctx.save(); ctx.translate(x, yb - 16); if (log) { ctx.rotate(Math.atan2(526, 1000) + Math.sin(i + t) * 0.3); ctx.fillStyle = '#6B4E2E'; ctx.fillRect(-40, -7, 80, 14); } else { ctx.fillStyle = boulder ? '#8C8579' : '#B08A60'; ctx.beginPath(); ctx.arc(0, 0, boulder ? 12 : 5, 0, 7); ctx.fill(); } ctx.restore(); }
    speedBar(ctx, t, 2, pe(t, a, 0.5));
    show(ctx, t, u(16), 1e9, () => { panel(ctx, 1380, 330, 470, 230, { acc: MUD }); text(ctx, 'ALIRAN TANAH & LUMPUR', 1406, 384, fS(26, 700), MUD); text(ctx, 'earthflow · mudflow', 1406, 418, fF(22), PUR); text(ctx, 'jenuh air → mengalir', 1406, 460, fM(18, 700), D.muted); text(ctx, 'seperti cairan', 1406, 492, fM(16, 700), D.muted); });
    show(ctx, t, u(18), 1e9, () => popAt(ctx, t, u(18), 1615, 640, () => pill(ctx, 'LAHAR di lereng gunung api', 0, 0, RED, 26)));
    show(ctx, t, u(19), 1e9, () => popAt(ctx, t, u(19), 1615, 720, () => pill(ctx, 'banjir bandang: lumpur, batu, kayu', 0, 0, DARK, 24)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Aliran', 'flow');
  });
}
// ---------------------------------------------------------------- slides
const RS = { A: [600, 420], B: [1170, 880], R: 640 };
const rsy = (x) => x <= 560 ? 420 : x >= 1150 ? 880 : lerp(420, 880, (x - 560) / 590);
function circC() { const [ax, ay] = RS.A, [bx, by] = RS.B; const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const h = Math.sqrt(RS.R ** 2 - (d / 2) ** 2); return [mx + (dy / d) * h, my - (dx / d) * h]; }
function rotSlide(ctx, k, { x0 = 80, x1 = 1320 } = {}) {
  const S = []; for (let x = x0; x <= x1; x += 10) S.push([x, rsy(x)]); poly(ctx, [...S, [x1, 1010], [x0, 1010]], SOIL, null); for (let j = 1; j < 5; j++) line(ctx, S.map(([x, y]) => [x, y + j * 55]), 'rgba(80,50,30,0.25)', 2);
  const C = circC(); const aA = Math.atan2(RS.A[1] - C[1], RS.A[0] - C[0]), aB = Math.atan2(RS.B[1] - C[1], RS.B[0] - C[0]); const arc = []; for (let i = 0; i <= 40; i++) { const a = lerp(aA, aB, i / 40); arc.push([C[0] + Math.cos(a) * RS.R, C[1] + Math.sin(a) * RS.R]); }
  const surf = []; for (let x = RS.B[0]; x >= RS.A[0]; x -= 10) surf.push([x, rsy(x)]); const block = [...arc, ...surf];
  poly(ctx, block, '#D9C7A8', null); line(ctx, arc, 'rgba(200,69,43,0.8)', 3);
  const th = -Math.sign(aB - aA) * 0 + (aB - aA) * 0.22 * k; const rot = ([x, y]) => { const c = Math.cos(th), s = Math.sin(th); return [C[0] + (x - C[0]) * c - (y - C[1]) * s, C[1] + (x - C[0]) * s + (y - C[1]) * c]; };
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1010); ctx.clip(); poly(ctx, block.map(rot), SOIL2); line(ctx, surf.map(rot), GRASS, 8); ctx.restore(); line(ctx, S.filter(([x]) => x < RS.A[0] || x > RS.B[0] + 10), GRASS, 8);
  return { C, arc };
}
function transSlide(ctx, k) {
  const L = (x, j) => lerp(400, 880, (x - 200) / 1000) + j * 50; const S = []; for (let x = 80; x <= 1320; x += 10) S.push([x, x < 200 ? 400 : x > 1200 ? 880 : L(x, 0)]);
  poly(ctx, [...S, [1320, 1010], [80, 1010]], ROCK, null); for (let j = 1; j < 9; j++) line(ctx, S.map(([x, y]) => [x, Math.min(1010, y + j * 50)]), 'rgba(60,50,40,0.35)', 2);
  const sx0 = 380, sx1 = 900; const slab = [[sx0, L(sx0, 0)], [sx1, L(sx1, 0)], [sx1, L(sx1, 1)], [sx0, L(sx0, 1)]]; poly(ctx, slab, '#CFC5B4', null); const d = 260 * k, ux = 1000 / Math.hypot(1000, 480), uy = 480 / Math.hypot(1000, 480);
  poly(ctx, slab.map(([x, y]) => [x + ux * d, y + uy * d]), ROCK2); line(ctx, [[sx0 + ux * d, L(sx0, 0) + uy * d], [sx1 + ux * d, L(sx1, 0) + uy * d]], GRASS, 6); line(ctx, [[sx0, L(sx0, 1)], [sx1 + 200, L(sx1 + 200, 1)]], 'rgba(200,69,43,0.85)', 4);
}
function horseshoe(ctx, x, y, w, h, k) { ctx.save(); rrect(ctx, x, y, w, h, 8); ctx.clip(); ctx.fillStyle = '#8FAF6A'; ctx.fillRect(x, y, w, h); const cx = x + w / 2, cy = y + h * 0.38; ctx.fillStyle = '#B8946A'; ctx.beginPath(); ctx.ellipse(cx, cy + h * 0.25 * k, 130, 160 * (0.6 + 0.4 * k), 0, 0, 7); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx, cy, 140, 120, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); arrow(ctx, cx, cy + 20, cx, cy + 150, DARK, 5, 14); ctx.restore(); text(ctx, 'tampak atas', x + 14, y + 30, fM(16, 700), '#fff'); }
function sLongsor(ctx, t) {
  scene(ctx, t, 'longsor', () => { const a = SC.longsor[0]; const tr = t >= u(24);
    ctx.save(); ctx.globalAlpha *= pe(t, tr ? u(24) : a, 0.5); if (!tr) { const k = ease(clamp((t - u(22) - 1) / 3)); rotSlide(ctx, k); if (t > u(22)) tag(ctx, 'bidang gelincir cekung', 720, 760, RED, { size: 20 }); } else transSlide(ctx, ease(clamp((t - u(24) - 1.5) / 4))); ctx.restore();
    speedBar(ctx, t, 3, pe(t, a, 0.5));
    show(ctx, t, u(22), u(24), () => { panel(ctx, 1380, 330, 470, 200, { acc: ACC }); text(ctx, 'LONGSOR ROTASI', 1406, 384, fS(30, 700), ACC); text(ctx, 'rotational slide', 1406, 418, fF(22), PUR); text(ctx, 'bidang cekung · tanah tebal', 1406, 460, fM(17, 700), D.muted); });
    const kh = pe(t, u(23), 0.5) * (1 - pe(t, u(24), 0.3)); if (kh > 0) { ctx.save(); ctx.globalAlpha *= kh; panel(ctx, 1372, 552, 486, 416, { acc: RED }); horseshoe(ctx, 1380, 560, 470, 400, clamp((t - u(23)) / 2)); tag(ctx, 'tebing tapal kuda', 1615, 930, RED, { size: 20, align: 'center' }); ctx.restore(); }
    show(ctx, t, u(24), 1e9, () => { panel(ctx, 1380, 330, 470, 200, { acc: DARK }); text(ctx, 'LONGSOR TRANSLASI', 1406, 384, fS(28, 700), DARK); text(ctx, 'translational slide', 1406, 418, fF(22), PUR); text(ctx, 'bidang datar · perlapisan', 1406, 460, fM(17, 700), D.muted); tag(ctx, 'bidang perlapisan searah lereng', 900, 960, RED, { size: 20, align: 'center' }); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Longsoran', 'slide');
  });
}
// ---------------------------------------------------------------- falls + subsidence
function rockfall(ctx, t) {
  poly(ctx, [[1000, 300], [1320, 300], [1320, 1010], [80, 1010], [80, 900], [760, 900], [1000, 820]], ROCK, null); for (let i = 0; i < 6; i++) line(ctx, [[1000, 340 + i * 80], [1320, 330 + i * 80]], 'rgba(60,50,40,0.3)', 2);
  ctx.fillStyle = '#A29A8C'; ctx.beginPath(); ctx.moveTo(1000, 820); ctx.lineTo(760, 900); ctx.lineTo(1000, 900); ctx.fill();
  for (let i = 0; i < 7; i++) { const per = 2.6, tt = (t + i * 0.73) % per, y0 = 330 + rnd(i) * 300, x0 = 990; let x = x0 - 60 * tt, y = y0 + 0.5 * 520 * tt * tt; const yg = 900 - Math.max(0, (1000 - x) * 0.33); if (y > yg) { const tb = Math.sqrt(2 * (yg - y0) / 520); const r = tt - tb; x = x0 - 60 * tb - 180 * r; y = yg - Math.max(0, 60 * r - 120 * r * r) ; } ctx.save(); ctx.translate(x, y - 12); ctx.rotate(tt * 6); poly(ctx, [[-14, -10], [10, -14], [16, 6], [-6, 14]], '#7E776C'); ctx.restore(); }
}
function subside(ctx, t, s) {
  const sea = 640; const G = []; for (let x = 80; x <= 1320; x += 10) G.push([x, 600 + s * 90 * (1 - Math.abs(x - 600) / 900) + (x > 1150 ? (x - 1150) * 0.5 : 0)]);
  ctx.fillStyle = 'rgba(79,149,201,0.8)'; ctx.fillRect(80, sea, 1240, 120); poly(ctx, [...G, [1320, 1010], [80, 1010]], SOIL, null); const aq = G.map(([x, y]) => [x, y + 200]); poly(ctx, [...aq, ...aq.slice().reverse().map(([x, y]) => [x, y + 90])], `rgba(79,149,201,${0.75 - 0.5 * s})`, null); text(ctx, 'akuifer', 120, aq[0][1] + 55, fM(16, 700), '#fff');
  ctx.save(); ctx.beginPath(); G.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.lineTo(1320, 0); ctx.lineTo(80, 0); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(79,149,201,0.85)'; ctx.fillRect(80, sea, 1240, 400); ctx.restore(); line(ctx, G, GRASS, 6);
  [[420, 120], [640, 160], [860, 110]].forEach(([x, h], i) => { const y = G[Math.round((x - 80) / 10)][1]; ctx.fillStyle = ['#D9CCB4', '#CBBFA8', '#E2D6C0'][i]; ctx.fillRect(x - 50, y - h, 100, h); ctx.fillStyle = 'rgba(60,80,110,0.5)'; for (let r = 0; r < h / 40 - 1; r++) ctx.fillRect(x - 36, y - h + 14 + r * 40, 72, 16); });
  const wx = 300, wy = G[22][1]; ctx.fillStyle = DARK; ctx.fillRect(wx - 5, wy - 60, 10, 60 + 230); ctx.fillRect(wx - 26, wy - 70, 52, 16); for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1; ctx.fillStyle = WAT; ctx.beginPath(); ctx.arc(wx, wy + 220 - ph * 280, 5, 0, 7); ctx.fill(); }
  [500, 760, 1000].forEach((x) => arrow(ctx, x, 470, x, 540, RED, 5, 14));
}
function sRuntuh(ctx, t) {
  scene(ctx, t, 'runtuh', () => { const a = SC.runtuh[0]; const sub = t >= u(27);
    ctx.save(); ctx.globalAlpha *= pe(t, sub ? u(27) : a, 0.5); if (!sub) rockfall(ctx, t); else subside(ctx, t, ease(clamp((t - u(28)) / 6))); ctx.restore();
    speedBar(ctx, t, 4, pe(t, a, 0.5) * (1 - pe(t, u(27), 0.4)));
    show(ctx, t, a + 0.4, u(27), () => { panel(ctx, 1380, 330, 470, 200, { acc: RED }); text(ctx, 'RUNTUHAN', 1406, 384, fS(30, 700), RED); text(ctx, 'fall · rockfall', 1406, 418, fF(22), PUR); text(ctx, 'jatuh bebas dari tebing curam', 1406, 460, fM(16, 700), D.muted); });
    show(ctx, t, u(26) + 1, u(27), () => popAt(ctx, t, u(26) + 1, 1615, 600, () => pill(ctx, 'tebing jalan & tebing pantai', 0, 0, DARK, 24)));
    show(ctx, t, u(27), 1e9, () => { panel(ctx, 1380, 330, 470, 200, { acc: BLU }); text(ctx, 'AMBLESAN', 1406, 384, fS(30, 700), BLU); text(ctx, 'subsidence', 1406, 418, fF(22), PUR); text(ctx, 'permukaan turun VERTIKAL', 1406, 460, fM(16, 700), D.muted); });
    ['air tanah disedot', 'rongga karst runtuh', 'gambut memadat'].forEach((s, i) => show(ctx, t, u(28) + i * 1.2, 1e9, () => popAt(ctx, t, u(28) + i * 1.2, 1615, 580 + i * 64, () => pill(ctx, s, 0, 0, i ? ACC : BLU, 22))));
    show(ctx, t, u(29), 1e9, () => popAt(ctx, t, u(29), 1615, 800, () => pill(ctx, 'pesisir utara Jakarta', 0, 0, RED, 26)));
    show(ctx, t, u(30), 1e9, () => popAt(ctx, t, u(30), 1615, 880, () => pill(ctx, 'likuifaksi → Bab 2', 0, 0, PUR, 22)));
    if (PL.on) return; hl(ctx, t, a + 0.1, sub ? 'Amblesan' : 'Runtuhan', sub ? 'subsidence' : 'fall');
  });
}
// ---------------------------------------------------------------- warning signs
function sTanda(ctx, t) {
  scene(ctx, t, 'tanda', () => { const a = SC.tanda[0];
    slopeGround(ctx, { x1: 1320 }); const T = [tw('retakan', u(32)), tw('keruh', u(32)), tw('miring', u(32)), tw('pintu', u(32))];
    const hx = 840, hy = sy(840); ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.08 * pe(t, T[3], 1)); ctx.fillStyle = '#E7DCC6'; ctx.fillRect(-90, -130, 180, 130); ctx.fillStyle = ACC; ctx.beginPath(); ctx.moveTo(-110, -130); ctx.lineTo(0, -200); ctx.lineTo(110, -130); ctx.fill(); ctx.fillStyle = '#6B4E2E'; ctx.fillRect(-20, -80, 44, 80); ctx.restore();
    show(ctx, t, T[0], 1e9, () => { ctx.strokeStyle = DARK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(430, sy(430) + 10, 150, 40, 0.1, Math.PI * 0.1, Math.PI * 0.9 * pe(t, T[0], 1.2) + Math.PI * 0.1); ctx.stroke(); popAt(ctx, t, T[0], 250, 300, () => pill(ctx, 'retakan melengkung di atas', 0, 0, RED, 22)); });
    show(ctx, t, T[1], 1e9, () => { const x = 1080, y = sy(1080) + 20; for (let i = 0; i < 8; i++) { const ph = (t * 0.6 + i / 8) % 1; ctx.fillStyle = MUD; ctx.beginPath(); ctx.arc(x + ph * 120, y + ph * 30, 6, 0, 7); ctx.fill(); } popAt(ctx, t, T[1], 1120, 1000, () => pill(ctx, 'rembesan air keruh', 0, 0, MUD, 22)); });
    show(ctx, t, T[2], 1e9, () => { pole(ctx, 640, sy(640), 0.3 * pe(t, T[2], 1.5)); tree(ctx, 560, sy(560), 0.45 * pe(t, T[2], 1.5), 1); popAt(ctx, t, T[2], 560, 960, () => pill(ctx, 'pohon & tiang miring', 0, 0, ACC, 22)); });
    show(ctx, t, T[3], 1e9, () => popAt(ctx, t, T[3], 860, 560, () => pill(ctx, 'pintu & jendela macet', 0, 0, DARK, 22)));
    show(ctx, t, u(31), 1e9, () => { panel(ctx, 1380, 330, 470, 200, { acc: SUN }); text(ctx, 'TANDA LERENG', 1406, 384, fS(30, 700), ACC); text(ctx, 'sebelum longsor besar', 1406, 418, fF(22), PUR); text(ctx, 'peringatan dini dari alam', 1406, 460, fM(16, 700), D.muted); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Lereng sering memberi tanda', null);
  });
}
// ---------------------------------------------------------------- controlling vs triggering factors
function miniSlope(ctx, x, y, w, h, opt, t) { ctx.save(); rrect(ctx, x, y, w, h, 8); ctx.clip(); ctx.fillStyle = '#EAF1F5'; ctx.fillRect(x, y, w, h);
  const S = [[x, y + h * 0.3], [x + w * 0.3, y + h * 0.3], [x + w * 0.8, y + h * 0.85], [x + w, y + h * 0.85]]; poly(ctx, [...S, [x + w, y + h], [x, y + h]], ROCK, null);
  for (let j = 1; j < 5; j++) line(ctx, [[x + w * 0.2, y + h * 0.3 + j * 22 - 40], [x + w * 0.9, y + h * 0.85 + j * 22 - 10]], 'rgba(60,50,40,0.35)', 2);
  poly(ctx, [[x + w * 0.3, y + h * 0.3], [x + w * 0.8, y + h * 0.85], [x + w * 0.8, y + h * 0.85 + 30], [x + w * 0.3, y + h * 0.3 + 30]], SOIL, null);
  if (opt.joint) { ctx.strokeStyle = DARK; ctx.lineWidth = 3; [0.45, 0.6].forEach((f) => { ctx.beginPath(); ctx.moveTo(x + w * f, y + h * 0.4); ctx.lineTo(x + w * f + 30, y + h); ctx.stroke(); }); }
  if (opt.rain) rain(ctx, t, opt.rain, x, y, w, h * 0.5, 40);
  if (opt.cut) { ctx.fillStyle = '#EAF1F5'; ctx.beginPath(); ctx.moveTo(x + w * 0.72, y + h * 0.78); ctx.lineTo(x + w * 0.8, y + h * 0.85); ctx.lineTo(x + w * 0.72, y + h * 0.85); ctx.fill(); ctx.fillStyle = '#5E5A55'; ctx.fillRect(x + w * 0.72, y + h * 0.85 - 6, w * 0.28, 6); }
  if (opt.house) { ctx.fillStyle = '#E7DCC6'; ctx.fillRect(x + w * 0.12, y + h * 0.3 - 50, 70, 50); ctx.fillStyle = ACC; ctx.beginPath(); ctx.moveTo(x + w * 0.12 - 8, y + h * 0.3 - 50); ctx.lineTo(x + w * 0.12 + 35, y + h * 0.3 - 80); ctx.lineTo(x + w * 0.12 + 78, y + h * 0.3 - 50); ctx.fill(); }
  if (opt.trees) for (let i = 0; i < 5; i++) { const f = 0.35 + i * 0.09; ctx.fillStyle = '#3F7A3E'; ctx.beginPath(); ctx.arc(x + w * f, y + h * (0.3 + (f - 0.3) * 1.1) - 26, 18, 0, 7); ctx.fill(); }
  ctx.restore(); }
function sFaktor(ctx, t) {
  scene(ctx, t, 'faktor', () => { const a = SC.faktor[0];
    const P = ['kemiringan curam', 'batuan lapuk tebal / berlempung', 'perlapisan searah lereng', 'kekar & sesar'], Q = ['hujan lebat / berkepanjangan', 'gempa bumi', 'pemotongan kaki lereng', 'beban bangunan di puncak', 'penggundulan vegetasi'];
    const tp = (i) => u(36) + i * 1.8, tq = (i) => u(38) + i * 1.8;
    show(ctx, t, u(35), 1e9, () => { panel(ctx, 100, 270, 820, 740, { acc: BLU }); text(ctx, 'FAKTOR PENGONTROL', 130, 322, fS(32, 700), BLU); text(ctx, 'kondisi → lereng RENTAN', 130, 360, fM(18, 700), D.muted); miniSlope(ctx, 130, 390, 760, 300, { joint: t > tp(3) }, t); P.forEach((s, i) => show(ctx, t, tp(i), 1e9, () => { dot(ctx, 150, 740 + i * 62, 8, BLU); text(ctx, s, 172, 748 + i * 62, fS(24, 600), DARK); })); });
    show(ctx, t, u(37), 1e9, () => { const sh = t > tq(1) && t < tq(1) + 2 ? Math.sin(t * 60) * 5 : 0; panel(ctx, 980, 270, 840, 740, { acc: RED }); text(ctx, 'FAKTOR PEMICU', 1010, 322, fS(32, 700), RED); text(ctx, 'kejadian → lereng BERGERAK', 1010, 360, fM(18, 700), D.muted); ctx.save(); ctx.translate(sh, 0); miniSlope(ctx, 1010, 390, 780, 300, { rain: t > tq(0) ? 1 : 0, cut: t > tq(2), house: t > tq(3), trees: t < tq(4) }, t); ctx.restore(); Q.forEach((s, i) => show(ctx, t, tq(i), 1e9, () => { dot(ctx, 1030, 740 + i * 52, 8, RED); text(ctx, s, 1052, 748 + i * 52, fS(24, 600), DARK); })); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Mengapa lereng longsor?', null);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k === 0) { ctx.save(); ctx.translate(300, 0); rotSlide(ctx, 0.8); ctx.restore(); }
  else if (k === 1) { ctx.save(); ctx.translate(300, 0); creep(ctx, 0, 1, 1); ctx.restore(); }
  else { ctx.save(); ctx.translate(300, 0); rockfall(ctx, 1.3); ctx.restore(); } }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-24', title: 'Gerakan Massa', sub: 'gerakan massa vs erosi · rayapan · solifluksi · aliran tanah & lumpur · longsor rotasi & translasi · runtuhan · amblesan · faktor pengontrol vs pemicu', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 6 · Pelapukan, lereng, dan tanah', next: 'B05-25 · Pembentukan Tanah dan Jenis Tanah Indonesia',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['definisi', 6], ['lambat', 11], ['aliran', 16], ['longsor', 20], ['runtuh', 25], ['tanda', 31], ['faktor', 33], ['soal', 39], ['jebakan', 46], ['ringkas', 55], ['outro', 61]],
  TERMS: [['Gerakan massa', 'mass wasting', '', 6], ['Rayapan', 'creep', '', 13], ['Solifluksi', 'solifluction', '', 15], ['Aliran lumpur', 'mudflow · earthflow', '', 16], ['Longsor rotasi', 'rotational slide', '', 22], ['Longsor translasi', 'translational slide', '', 24], ['Runtuhan', 'fall', '', 25], ['Amblesan', 'subsidence', '', 27]],
  soal: {
    q: 'Berikut ini termasuk faktor pemicu longsor, KECUALI …',
    opts: ['Hujan lebat berhari-hari', 'Gempa bumi', 'Pemotongan kaki lereng untuk jalan', 'Perlapisan batuan yang searah lereng', 'Penggundulan hutan di lereng'], ans: 3, optFs: 28,
    ansT: () => u(43),
    steps: () => [[u(44), 'perlapisan sudah ada sejak lama → membuat RENTAN → pengontrol', 1, 26], [u(45), 'empat lainnya = kejadian yang memicu gerak', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(48), 'Tiang listrik miring di lereng = longsoran', 'Longsoran cepat; miring perlahan bertahun-tahun = RAYAPAN', u(49)], [u(52), 'Longsor rotasi sama dengan translasi', 'Rotasi: bidang CEKUNG · translasi: bidang DATAR (perlapisan)', u(53)]] },
  ringkas: { items: () => [[u(56), 'Gerakan massa: material lereng berpindah oleh gravitasi'], [u(57), 'Lambat → cepat: rayapan, solifluksi, aliran'], [u(58), 'Longsoran, runtuhan; amblesan turun vertikal'], [u(59), 'Pengontrol: lereng rentan · pemicu: lereng bergerak'], [u(60), 'Tiang miring di lereng = tanda rayapan']] },
  scenes: { hero: sHero, hook: sHook, definisi: sDefinisi, lambat: sLambat, aliran: sAliran, longsor: sLongsor, runtuh: sRuntuh, tanda: sTanda, faktor: sFaktor },
  async init() {
    await G3.initGL({ exposure: 0.85 });
    const Lj = await EA.loadEarth('jemblung'); SJ = EA.earthSet(Lj, { exag: 1.8, sunEl: 32, sunAz: 120, fogNear: 25, fogFar: 90, exposure: 1.0 }); },
});
