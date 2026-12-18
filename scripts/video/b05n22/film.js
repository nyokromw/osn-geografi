// B05-22 · Gempa Bumi dari Sisi Geologi · OSNGEO.id — Bab 5 (kit4): Lembah Palu 3-D (citra satelit) dengan jejak Sesar Palu-Koro yang bergeser & mengguncang; teori bingkai elastis sebagai jalan yang melentur lalu patah tergeser (energi regangan + penggaris); penampang hiposentrum/episentrum, pita kedalaman & lempeng menunjam dengan gempa makin dalam ke daratan; gelombang P/S/permukaan yang merambat dan seismogram yang tergambar; magnitudo (kotak energi ×32) vs intensitas (cincin MMI).
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill, pWave, sWave, star } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 285.0;
const ACC = '#B5472E', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', PUR = '#6A4FB0', WAT = '#4F95C9', SUN = '#E9A520', ORG = '#E07A2E';
const TOP = '#93AC62', TOPD = '#86A05A';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let SL = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function hl(ctx, t, t0, s, en, y = 150) { headline(ctx, s, 120, y, 58, D.fg, t, t0); if (!en) return; ctx.save(); ctx.font = fS(58, 700); const w = ctx.measureText(s).width; ctx.restore(); show(ctx, t, t0 + 0.4, 1e9, () => text(ctx, en, 120 + w + 22, y, fF(36), PUR)); }
// approximate trace of the Palu-Koro fault through the Palu valley (N → S)
const TRACE = [[119.842, -0.76], [119.852, -0.82], [119.862, -0.88], [119.872, -0.94], [119.882, -1.00], [119.892, -1.06], [119.90, -1.11]];
// ---------------------------------------------------------------- hook: Palu valley
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    const t3 = u(3), sh = t > t3 ? Math.exp(-(t - t3) * 1.6) * 14 : 0;
    EA.orbit(SL, 119.875, -0.93, 0, lerp(34, 24, k), lerp(22, 6, k), lerp(46, 30, k));
    ctx.save(); if (sh > 0.3) ctx.translate(Math.sin(t * 61) * sh, Math.cos(t * 47) * sh * 0.7); G3.renderSet(ctx, SL, t, 0); ctx.restore(); if (PL.on) return;
    cap(ctx, t, a + 0.2, '28 SEPTEMBER 2018 · SULAWESI TENGAH', 'Gempa Palu · magnitudo 7,4');
    const kd = clamp((t - u(1)) / 2.2); if (kd > 0) { const P = TRACE.map(([lo, la]) => scr(SL, lo, la, 0.02)); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,90,50,0.35)'; ctx.lineWidth = 22; ctx.beginPath(); const n = Math.max(2, Math.ceil(P.length * kd)); P.slice(0, n).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
      const m = P[4]; if (kd > 0.6) tag(ctx, 'Sesar Palu-Koro', m[0] + 30, m[1] - 10, RED, { size: 24 }); }
    show(ctx, t, a + 1.0, 1e9, () => { const C = scr(SL, 119.865, -0.895, 0.03); if (C[2] && C[1] > 80 && C[1] < H - 60) tag(ctx, 'Kota Palu', C[0] - 30, C[1], DARK, { size: 18, align: 'right' }); const B = scr(SL, 119.83, -0.79, 0); if (B[2] && B[1] > 80 && B[1] < H - 60) tag(ctx, 'Teluk Palu', B[0] - 30, B[1], BLU, { size: 18, align: 'right' }); });
    // the two sides slide past each other (sinistral: the east side moves north)
    const kb = pe(t, t3, 0.5); if (kb > 0) { const ph = ((t - t3) * 0.6) % 1; ctx.save(); ctx.globalAlpha *= kb; [[-0.045, -1], [0.045, 1]].forEach(([dl, dir]) => { const la0 = -0.86, la1 = -1.02; const A = scr(SL, 119.87 + dl, dir > 0 ? la1 : la0, 0.03), B2 = scr(SL, 119.87 + dl, dir > 0 ? la0 : la1, 0.03); if (!A[2] || !B2[2]) return; const o = ph * 0.25; const ax = lerp(A[0], B2[0], o), ay = lerp(A[1], B2[1], o); arrow(ctx, ax, ay, lerp(A[0], B2[0], o + 0.7), lerp(A[1], B2[1], o + 0.7), dir > 0 ? BLU : ACC, 8, 22); }); ctx.restore(); }
    show(ctx, t, u(1), 1e9, () => popAt(ctx, t, u(1), 1480, 860, () => pill(ctx, 'sesar geser · strike-slip fault', 0, 0, RED, 28)));
    show(ctx, t, u(2), u(3), () => popAt(ctx, t, u(2), 1480, 940, () => pill(ctx, 'puluhan tahun tampak diam', 0, 0, DARK, 28)));
    show(ctx, t, u(3), 1e9, () => popAt(ctx, t, u(3), 1480, 940, () => pill(ctx, 'bergeser beberapa meter dalam detik', 0, 0, ACC, 28)));
    show(ctx, t, u(4), 1e9, () => popAt(ctx, t, u(4), 1480, 1015, () => pill(ctx, 'dari mana energinya?', 0, 0, PUR, 28)));
  }, { bg: false });
}
// ---------------------------------------------------------------- elastic rebound (map view)
const RB = { x0: 160, x1: 1360, y0: 330, y1: 940, fx: 760 };
function offAt(xx, s, r, D0 = 70, L = 170) { const sg = Math.sign(xx) || 1; return -sg * D0 * lerp(s * (1 - Math.exp(-Math.abs(xx) / L)), 1, r); }
function drawRebound(ctx, t, s, r, vib, { lock = 1, rings = -1 } = {}) {
  const { x0, x1, y0, y1, fx } = RB; const of = (x) => offAt(x - fx, s, r) + vib * Math.sign(x - fx) * 10 * Math.exp(-Math.abs(x - fx) / 300);
  // slab front
  ctx.fillStyle = '#8D6B45'; ctx.fillRect(x0, y1, x1 - x0, 44); ctx.fillStyle = '#A97C48'; ctx.fillRect(x0, y1 + 14, x1 - x0, 12); ctx.strokeStyle = 'rgba(40,28,16,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y1, x1 - x0, 44);
  ctx.fillStyle = TOP; ctx.fillRect(x0, y0, fx - x0, y1 - y0); ctx.fillStyle = TOPD; ctx.fillRect(fx, y0, x1 - fx, y1 - y0);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  // trees & houses ride on the deforming ground
  for (let i = 0; i < 70; i++) { const x = x0 + 20 + rnd(i) * (x1 - x0 - 40), y = y0 + 20 + rnd(i + 99) * (y1 - y0 - 40); if (Math.abs(y - 640) < 50 || Math.abs(x - fx) < 14) continue; const yy = y + of(x); if (i % 5 === 0) { ctx.fillStyle = '#C9B38A'; ctx.fillRect(x - 10, yy - 8, 20, 16); ctx.fillStyle = ACC; ctx.fillRect(x - 10, yy - 12, 20, 6); } else { ctx.fillStyle = 'rgba(40,80,40,0.75)'; ctx.beginPath(); ctx.arc(x, yy, 9 + rnd(i + 7) * 6, 0, 7); ctx.fill(); } }
  // fences and the road
  const seg = (y, side, fn) => { const xs = []; for (let x = side < 0 ? x0 : fx + 0.5; x <= (side < 0 ? fx - 0.5 : x1); x += 6) xs.push([x, y + of(x)]); fn(xs); };
  const path = (xs) => { ctx.beginPath(); xs.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); };
  [470, 810].forEach((y) => [-1, 1].forEach((sd) => seg(y, sd, (xs) => { ctx.strokeStyle = '#6B4E2E'; ctx.lineWidth = 4; path(xs); ctx.stroke(); xs.forEach((p, i) => { if (i % 8) return; ctx.fillStyle = '#6B4E2E'; ctx.fillRect(p[0] - 3, p[1] - 9, 6, 18); }); })));
  [-1, 1].forEach((sd) => seg(640, sd, (xs) => { ctx.lineCap = 'butt'; ctx.strokeStyle = '#5E5A55'; ctx.lineWidth = 40; path(xs); ctx.stroke(); ctx.strokeStyle = '#F2D36B'; ctx.lineWidth = 4; ctx.setLineDash([22, 16]); path(xs); ctx.stroke(); ctx.setLineDash([]); }));
  if (rings >= 0) for (let i = 0; i < 4; i++) { const R = ((rings * 320 + i * 170) % 680); ctx.strokeStyle = `rgba(200,69,43,${0.75 * (1 - R / 680)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(fx, 640, R, 0, 7); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.setLineDash([18, 10]); ctx.beginPath(); ctx.moveTo(fx, y0 - 10); ctx.lineTo(fx, y1 + 44); ctx.stroke(); ctx.restore();
  if (lock > 0) { ctx.save(); ctx.globalAlpha *= lock; const lx = fx, ly = 400, op = (1 - lock) * 26; ctx.strokeStyle = DARK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(lx, ly - 18 - op, 16, Math.PI, 0); ctx.lineTo(lx + 16, ly - op); ctx.moveTo(lx - 16, ly - 18 - op); ctx.lineTo(lx - 16, ly - 4); ctx.stroke(); ctx.fillStyle = SUN; rrect(ctx, lx - 24, ly - 4, 48, 38, 6); ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
}
function ruler(ctx, x, y, w, bend) { const pts = []; for (let i = 0; i <= 40; i++) { const b = i / 40; pts.push([x + b * w, y - Math.sin(b * Math.PI) * bend]); } ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#3A6FB0'; ctx.lineWidth = 26; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; pts.forEach((p, i) => { if (i % 2) return; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 12); ctx.lineTo(p[0], p[1] - (i % 8 ? 4 : 0)); ctx.stroke(); }); ctx.restore(); }
function sRebound(ctx, t) {
  scene(ctx, t, 'rebound', () => { const a = SC.rebound[0]; const ts = tw('tibatiba', u(10)); const sA = u(8) + 0.4;
    const s = ease(clamp((t - sA) / Math.max(1, ts - sA))), r = ease(clamp((t - ts) / 0.25)), vib = t > ts ? Math.exp(-(t - ts) * 2.2) * Math.sin((t - ts) * 32) : 0;
    const shake = t > ts ? Math.exp(-(t - ts) * 2) * 12 : 0;
    ctx.save(); if (shake > 0.3) ctx.translate(Math.sin(t * 57) * shake, Math.cos(t * 43) * shake * 0.6);
    drawRebound(ctx, t, s, r, vib, { lock: 1 - clamp((t - ts) / 0.4), rings: t > u(11) ? t - u(11) : -1 });
    ctx.restore();
    show(ctx, t, u(8), 1e9, () => { arrow(ctx, 230, 760, 230, 560, BLU, 9, 22); arrow(ctx, 1290, 520, 1290, 720, BLU, 9, 22); tag(ctx, 'didorong gerak lempeng', 760, 1015, DARK, { size: 20, align: 'center' }); });
    show(ctx, t, u(8) + 1.5, ts, () => tag(ctx, 'bidang sesar TERKUNCI · gesekan', RB.fx + 40, 400, DARK, { size: 20 }));
    show(ctx, t, ts, 1e9, () => popAt(ctx, t, ts, RB.fx + 170, 400, () => pill(ctx, 'PATAH · bergeser', 0, 0, RED, 28), 0.3));
    // strain energy gauge
    show(ctx, t, u(9), 1e9, () => { const X = 1420, Y = 330; panel(ctx, X, Y, 440, 230, { acc: SUN }); text(ctx, 'ENERGI REGANGAN', X + 26, Y + 50, fS(28, 700), DARK); text(ctx, 'strain energy', X + 26, Y + 86, fF(24), PUR); const e = s * (1 - r); ctx.fillStyle = '#EEE7D8'; rrect(ctx, X + 26, Y + 120, 388, 44, 8); ctx.fill(); ctx.fillStyle = e > 0.75 ? RED : SUN; rrect(ctx, X + 26, Y + 120, Math.max(8, 388 * e), 44, 8); ctx.fill(); text(ctx, t < ts ? 'tersimpan sedikit demi sedikit' : 'dilepas dalam beberapa detik', X + 26, Y + 200, fM(17, 700), D.muted); });
    show(ctx, t, tw('penggaris', u(9)), 1e9, () => { const X = 1420, Y = 590; panel(ctx, X, Y, 440, 280, { acc: BLU }); text(ctx, 'seperti penggaris ditekuk', X + 26, Y + 48, fS(24, 700), DARK); const bend = s * (1 - r) * 90 + vib * 30; ruler(ctx, X + 60, Y + 190, 320, bend); if (t < ts) { arrow(ctx, X + 20, Y + 190, X + 52, Y + 190, RED, 6, 16); arrow(ctx, X + 420, Y + 190, X + 388, Y + 190, RED, 6, 16); } text(ctx, t < ts ? 'melentur…' : 'lepas → kembali lurus', X + 26, Y + 255, fM(17, 700), D.muted); });
    show(ctx, t, u(11), 1e9, () => popAt(ctx, t, u(11), 760, 300, () => pill(ctx, 'gelombang gempa · seismic waves', 0, 0, RED, 26)));
    show(ctx, t, u(12), 1e9, () => popAt(ctx, t, u(12), 1640, 920, () => pill(ctx, 'GEMPA TEKTONIK', 0, 0, ACC, 34)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Teori bingkai elastis', 'elastic rebound theory');
  });
}
// ---------------------------------------------------------------- focus, depth classes, subduction (cross-section)
const SX = { x0: 80, x1: 1840, sy: 400, y1: 1010, kpx: 0.85, tx: 1450 };
const dY = (km) => SX.sy + km * SX.kpx;
const slabY = (x) => SX.sy + (SX.tx - x) * 0.68;
function drawSection(ctx, t, { bands = 0, slab = 0, hypo = 1, epi = 0, quakes = -1, rings = -1, shallow = -1 } = {}) {
  const { x0, x1, sy, y1, tx } = SX; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y1); ctx.clip();
  const g = ctx.createLinearGradient(0, sy, 0, y1); g.addColorStop(0, '#C9A877'); g.addColorStop(1, '#9A5A3A'); ctx.fillStyle = g; rrect(ctx, x0, sy, x1 - x0, y1 - sy, 10); ctx.fill();
  ctx.fillStyle = TOP; ctx.beginPath(); ctx.moveTo(x0, sy); for (let x = x0; x <= tx; x += 20) ctx.lineTo(x, sy - 10 - Math.max(0, Math.sin((x - x0) / 140) * 14) - (x < 700 ? 18 * Math.exp(-((x - 420) ** 2) / 20000) : 0)); ctx.lineTo(tx, sy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(79,149,201,0.85)'; ctx.fillRect(tx, sy - 34, x1 - tx, 34);
  if (bands > 0) { ctx.save(); ctx.globalAlpha *= bands; [[0, 60, 'rgba(233,165,32,0.42)'], [60, 300, 'rgba(224,122,46,0.30)'], [300, 720, 'rgba(160,50,40,0.28)']].forEach(([k0, k1, c]) => { ctx.fillStyle = c; ctx.fillRect(x0, dY(k0), x1 - x0, Math.min(y1, dY(k1)) - dY(k0)); }); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); [60, 300].forEach((k) => { ctx.beginPath(); ctx.moveTo(x0, dY(k)); ctx.lineTo(x1, dY(k)); ctx.stroke(); }); ctx.setLineDash([]); ctx.restore(); }
  if (slab > 0) { const xe = lerp(tx, 560, slab); ctx.save(); ctx.fillStyle = '#5B6770'; ctx.beginPath(); ctx.moveTo(x1, sy); ctx.lineTo(tx, sy); ctx.lineTo(xe, slabY(xe)); ctx.lineTo(xe + 50, slabY(xe) + 40); ctx.lineTo(tx + 60, sy + 70); ctx.lineTo(x1, sy + 70); ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (quakes >= 0) for (let i = 0; i < 12; i++) { const f = 0.04 + i * 0.08; const x = lerp(tx - 20, 600, f), y = slabY(x) + 14; const k = clamp((quakes - i * 0.35) / 0.3); if (k <= 0) continue; const km = (y - sy) / SX.kpx; const c = km < 60 ? SUN : km < 300 ? ORG : RED; ctx.save(); ctx.globalAlpha *= k; star(ctx, x, y, 15, c); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.restore(); }
  if (hypo > 0) { const hx = 900, hy = 620; ctx.save(); ctx.globalAlpha *= hypo; if (rings >= 0) for (let i = 0; i < 3; i++) { const R = (rings * 160 + i * 90) % 270; ctx.strokeStyle = `rgba(200,69,43,${0.7 * (1 - R / 270)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hx, hy, R, 0, 7); ctx.stroke(); } star(ctx, hx, hy, 26, RED);
    if (epi > 0) { ctx.globalAlpha *= epi; ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(hx, hy - 28); ctx.lineTo(hx, sy - 18); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(hx, sy - 54, 18, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(hx, sy - 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, sy - 56, 7, 0, 7); ctx.fill(); }
    ctx.restore(); }
  if (shallow >= 0) { const qx = 400, qy = dY(25); for (let i = 0; i < 3; i++) { const R = (shallow * 220 + i * 110) % 330; ctx.strokeStyle = `rgba(233,165,32,${0.9 * (1 - R / 330)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(qx, qy, R, Math.PI, Math.PI * 2); ctx.stroke(); } star(ctx, qx, qy, 22, SUN); }
  ctx.restore();
}
function sFokus(ctx, t) {
  scene(ctx, t, 'fokus', () => { const a = SC.fokus[0];
    const hyF = 1 - 0.75 * pe(t, u(15), 0.6) - 0.25 * pe(t, u(19), 0.6);
    drawSection(ctx, t, { bands: pe(t, u(15), 0.6), slab: ease(clamp((t - u(19)) / 1.8)), hypo: hyF, epi: pe(t, u(14), 0.5), rings: t - u(13), quakes: t > u(19) + 1 ? (t - u(19) - 1) * 2.2 : -1, shallow: t > u(21) ? t - u(21) : -1 });
    show(ctx, t, u(13), u(15) + 0.4, () => popAt(ctx, t, u(13), 1190, 640, () => pill(ctx, 'HIPOSENTRUM · hypocenter / focus', 0, 0, RED, 26)));
    show(ctx, t, u(14), u(15) + 0.4, () => popAt(ctx, t, u(14), 1060, 300, () => pill(ctx, 'EPISENTRUM · epicenter', 0, 0, ACC, 26)));
    const B = [[u(16), 'DANGKAL < 60 km · shallow', 30, SUN], [u(17), 'MENENGAH 60–300 km · intermediate', 180, ORG], [u(18), 'DALAM > 300 km · deep', 480, RED]];
    B.forEach(([ti, s, km, c]) => show(ctx, t, ti, 1e9, () => popAt(ctx, t, ti, 130, dY(km), () => tag(ctx, s, 0, 0, c, { size: 22 }))));
    show(ctx, t, u(15), 1e9, () => { [[0, '0'], [60, '60 km'], [300, '300 km'], [700, '700 km']].forEach(([km, s]) => text(ctx, s, 1820, Math.min(SX.y1 - 10, dY(km) + 6), fM(16, 700), 'rgba(255,255,255,0.9)', 'right')); });
    show(ctx, t, u(19), 1e9, () => { tag(ctx, 'palung · trench', SX.tx, SX.sy - 60, BLU, { size: 20, align: 'center' }); tag(ctx, 'lempeng menunjam · subducting slab', 1240, 760, DARK, { size: 20 }); });
    show(ctx, t, u(20), 1e9, () => { arrow(ctx, 1380, 290, 820, 290, DARK, 6, 18); tag(ctx, 'ke arah daratan → hiposentrum makin dalam', 1100, 250, DARK, { size: 20, align: 'center' }); });
    show(ctx, t, u(21), 1e9, () => popAt(ctx, t, u(21), 400, 300, () => pill(ctx, 'dangkal = paling merusak', 0, 0, SUN, 26)));
    if (PL.on) return; hl(ctx, t, a + 0.1, u(15) <= t ? 'Kedalaman gempa' : 'Hiposentrum & episentrum', null);
  });
}
// ---------------------------------------------------------------- seismic waves + seismogram
const WV = { sy: 330, gx0: 80, gx1: 1300, gy1: 640, fx: 260, fy: 560, stx: 1160, per: 6.5, vp: 640, vs: 340, vr: 250 };
function sGelombang(ctx, t) {
  scene(ctx, t, 'gelombang', () => { const a = SC.gelombang[0]; const { sy, gx0, gx1, gy1, fx, fy, stx, per, vp, vs, vr } = WV;
    const onS = t >= u(25), onR = t >= u(27); const tau = Math.max(0, (t - u(22)) % per);
    const dist = Math.hypot(stx - fx, sy - fy), tp = dist / vp, tS = dist / vs, tR = (stx - fx) / vr;
    // ground
    const g = ctx.createLinearGradient(0, sy, 0, gy1); g.addColorStop(0, '#C9A877'); g.addColorStop(1, '#A36B45'); ctx.fillStyle = g; rrect(ctx, gx0, sy, gx1 - gx0, gy1 - sy, 10); ctx.fill();
    // surface wave ripple along the ground surface
    ctx.strokeStyle = GRN; ctx.lineWidth = 8; ctx.beginPath(); for (let x = gx0; x <= gx1; x += 6) { let y = sy; if (onR) { const front = fx + tau * vr; const d = front - x; if (x > fx && d > 0 && d < 260) y -= Math.sin(d / 260 * Math.PI) * 16 * Math.sin((x - front) / 30); } x === gx0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(gx0, sy, gx1 - gx0, gy1 - sy); ctx.clip();
    const ring = (R, c, w) => { if (R <= 0) return; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(fx, fy, R, 0, 7); ctx.stroke(); };
    ring(tau * vp, 'rgba(46,94,154,0.9)', 6); ring(tau * vp - 40, 'rgba(46,94,154,0.4)', 4); if (onS) { ring(tau * vs, 'rgba(200,69,43,0.9)', 6); ring(tau * vs - 40, 'rgba(200,69,43,0.4)', 4); }
    ctx.restore(); star(ctx, fx, fy, 22, RED); text(ctx, 'hiposentrum', fx, fy + 50, fM(16, 700), DARK, 'center');
    // station
    ctx.fillStyle = DARK; ctx.beginPath(); ctx.moveTo(stx - 18, sy); ctx.lineTo(stx + 18, sy); ctx.lineTo(stx, sy - 30); ctx.closePath(); ctx.fill(); tag(ctx, 'stasiun seismik', stx, sy - 52, DARK, { size: 18, align: 'center' });
    // seismogram
    const X0 = 80, X1 = 1300, Y = 690, Hh = 310, by = Y + 160; panel(ctx, X0, Y, X1 - X0, Hh, { acc: DARK }); text(ctx, 'SEISMOGRAM', X0 + 26, Y + 40, fM(18, 700), D.muted);
    const tx = (tt) => X0 + 30 + (tt / per) * (X1 - X0 - 60);
    const amp = (tt) => { let v = 3 * Math.sin(tt * 90) * Math.sin(tt * 7); if (tt > tp) v += 26 * Math.exp(-(tt - tp) * 1.4) * Math.sin(tt * 70); if (onS && tt > tS) v += 55 * Math.exp(-(tt - tS) * 1.3) * Math.sin(tt * 42); if (onR && tt > tR) v += 100 * Math.exp(-(tt - tR) * 0.9) * Math.sin(tt * 20); return v; };
    ctx.strokeStyle = DARK; ctx.lineWidth = 2.5; ctx.beginPath(); for (let tt = 0; tt <= tau; tt += 0.004) { const x = tx(tt), y = by - amp(tt); tt ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    const mk = (tt, s, c) => { if (tau < tt) return; ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(tx(tt), Y + 56); ctx.lineTo(tx(tt), Y + Hh - 20); ctx.stroke(); ctx.setLineDash([]); tag(ctx, s, tx(tt) + 8, Y + 70, c, { size: 18 }); };
    mk(tp, 'P', BLU); if (onS) mk(tS, 'S', RED); if (onR) mk(tR, 'permukaan', GRN);
    show(ctx, t, u(26), 1e9, () => { const ya = Y + Hh - 34; arrow(ctx, tx(tp), ya, tx(tS), ya, PUR, 4, 12); arrow(ctx, tx(tS), ya, tx(tp), ya, PUR, 4, 12); tag(ctx, 'S − P → jarak episentrum (rumus Laska, Bab 2)', tx(tS) + 20, ya, PUR, { size: 18 }); });
    // right column: particle motion cards
    const C = [[u(23), 'GELOMBANG P', 'primary wave', BLU, 0, u(24), 'merapat–meregang · lewat padat & cair'], [u(25), 'GELOMBANG S', 'secondary wave', RED, 1, u(25) + 2, 'tegak lurus · TIDAK lewat cairan'], [u(27), 'GELOMBANG PERMUKAAN', 'surface wave', GRN, 2, u(27) + 1.5, 'paling lambat · paling merusak']];
    C.forEach(([ti, s, en, c, k, t2, d], i) => show(ctx, t, ti, 1e9, () => { const X = 1360, Y2 = 300 + i * 240; panel(ctx, X, Y2, 500, 220, { acc: c }); text(ctx, s, X + 26, Y2 + 46, fS(28, 700), c); text(ctx, en, X + 26, Y2 + 80, fF(22), PUR); ctx.save(); ctx.beginPath(); ctx.rect(X + 26, Y2 + 96, 448, 80); ctx.clip(); if (k === 0) pWave(ctx, X + 30, Y2 + 136, 440, t, c, 28); else if (k === 1) sWave(ctx, X + 30, Y2 + 136, 440, t, c, 26); else { ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); for (let j = 0; j <= 120; j++) { const b = j / 120; const ph = (b * 3 - t * 0.6) * Math.PI * 2; const xx = X + 30 + b * 440 + Math.cos(ph) * 10, yy = Y2 + 136 + Math.sin(ph) * 24; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); show(ctx, t, t2, 1e9, () => text(ctx, d, X + 26, Y2 + 202, fM(16, 700), D.muted)); }));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Gelombang gempa', 'seismic waves');
  });
}
// ---------------------------------------------------------------- magnitude vs intensity
function energySquares(ctx, t, k, { x = 120, base = 940, showX = 1 } = {}) {
  const S = [[5, 12], [6, 68], [7, 380]]; let xx = x; S.forEach(([m, side], i) => { const kk = clamp(k * 3 - i); if (kk <= 0) { xx += side + 60; return; } const s2 = side * ease(kk); ctx.fillStyle = [SUN, ORG, RED][i]; ctx.fillRect(xx, base - s2, s2, s2); ctx.strokeStyle = 'rgba(40,28,16,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(xx, base - s2, s2, s2); text(ctx, `M${m}`, xx + Math.max(side, 30) / 2, base + 40, fS(30, 700), DARK, 'center'); if (i && showX) { text(ctx, '×32', xx - 30, base - 20 - Math.min(side, 120) / 2, fM(22, 700), PUR, 'center'); } xx += side + 60; });
}
function sUkuran(ctx, t) {
  scene(ctx, t, 'ukuran', () => { const a = SC.ukuran[0];
    show(ctx, t, u(29), 1e9, () => { panel(ctx, 80, 260, 860, 780, { acc: RED }); text(ctx, 'MAGNITUDO', 110, 316, fS(36, 700), RED); text(ctx, 'magnitude · energi di sumber gempa', 110, 356, fF(24), PUR); });
    show(ctx, t, u(30), 1e9, () => popAt(ctx, t, u(30), 760, 316, () => pill(ctx, '1 gempa = 1 nilai', 0, 0, RED, 22)));
    show(ctx, t, u(31), 1e9, () => { energySquares(ctx, t, clamp((t - u(31)) / 3), { x: 130, base: 960 }); const k2 = pe(t, tw('amplitudo', u(31)), 0.5); ctx.save(); ctx.globalAlpha *= k2; text(ctx, '+1 magnitudo:', 560, 440, fM(20, 700), D.muted); text(ctx, 'amplitudo ×10', 560, 480, fS(30, 700), BLU); ctx.restore(); show(ctx, t, tw('energinya', u(31)), 1e9, () => text(ctx, 'energi ×32', 560, 524, fS(30, 700), RED)); });
    // intensity map
    const ki = pe(t, u(32), 0.6); if (ki > 0) { const X = 980, Y = 260, Wd = 860, Hd = 780; ctx.save(); ctx.globalAlpha *= ki; panel(ctx, X, Y, Wd, Hd, { acc: SUN }); ctx.save(); rrect(ctx, X + 16, Y + 110, Wd - 32, Hd - 126, 8); ctx.clip(); ctx.fillStyle = '#E9E4D2'; ctx.fillRect(X, Y, Wd, Hd); const cx = X + 330, cy = Y + 470;
      const R = [[300, '#F6E3A8', 'IV'], [215, '#F2C46A', 'VI'], [140, '#E8904A', 'VIII'], [70, '#C8452B', 'IX']]; const kr = clamp((t - u(32)) / 2.5);
      const soft = pe(t, u(33) + 0.8, 0.8); if (soft > 0) { ctx.save(); ctx.globalAlpha *= soft; ctx.fillStyle = '#E8904A'; ctx.beginPath(); ctx.ellipse(X + 680, Y + 330, 90, 60, 0.4, 0, 7); ctx.fill(); ctx.restore(); }
      R.forEach(([r, c], i) => { const rr = r * ease(clamp(kr * 1.6 - i * 0.2)); if (rr <= 0) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.fill(); });
      if (soft > 0) { ctx.save(); ctx.globalAlpha *= soft; ctx.strokeStyle = DARK; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.ellipse(X + 680, Y + 330, 90, 60, 0.4, 0, 7); ctx.stroke(); ctx.restore(); }
      R.forEach(([r, c, s], i) => { if (kr * 1.6 - i * 0.2 < 1) return; text(ctx, s, cx + r - 30, cy - 8, fS(24, 700), DARK, 'center'); });
      star(ctx, cx, cy, 22, DARK); ctx.restore();
      text(ctx, 'INTENSITAS', X + 30, Y + 56, fS(36, 700), ORG); text(ctx, 'intensity · skala MMI I–XII · dampak di tiap tempat', X + 30, Y + 94, fF(22), PUR);
      show(ctx, t, u(33), 1e9, () => { ['jarak', 'kedalaman', 'jenis tanah'].forEach((s, i) => popAt(ctx, t, u(33) + i * 0.4, X + 40 + [0, 100, 250][i], Y + 730, () => tag(ctx, s, 0, 0, DARK, { size: 20 }))); });
      show(ctx, t, u(33) + 0.8, 1e9, () => tag(ctx, 'tanah lunak → guncangan lebih kuat', X + 600, Y + 230, ORG, { size: 18, align: 'center' }));
      ctx.restore(); }
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Dua ukuran yang sering tertukar', null);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k === 0) { ctx.save(); ctx.translate(-60, 40); drawRebound(ctx, 0, 1, 1, 0, { lock: 0, rings: 0.9 }); ctx.restore(); }
  else if (k === 1) drawSection(ctx, 0, { bands: 1, slab: 1, hypo: 0, quakes: 99, shallow: 0.6 });
  else { energySquares(ctx, 0, 1, { x: 300, base: 960 }); } }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-22', title: 'Gempa Bumi dari Sisi Geologi', sub: 'teori bingkai elastis · hiposentrum & episentrum · gempa dangkal, menengah, dalam · gelombang P, S, permukaan · magnitudo vs intensitas', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 5 · Tenaga endogen', next: 'B05-23 · Pelapukan',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['rebound', 7], ['fokus', 13], ['gelombang', 22], ['ukuran', 28], ['soal', 34], ['jebakan', 44], ['ringkas', 53], ['outro', 59]],
  TERMS: [['Bingkai elastis', 'elastic rebound theory', '', 7], ['Hiposentrum', 'hypocenter · focus', '', 13], ['Episentrum', 'epicenter', '', 14], ['Gelombang P · S', 'primary · secondary wave', '', 23], ['Gelombang permukaan', 'surface wave', '', 27], ['Magnitudo', 'magnitude', '', 29], ['Intensitas', 'intensity · MMI', '', 32]],
  soal: {
    q: 'Gempa A bermagnitudo 7,0, sedangkan gempa B bermagnitudo 5,0. Energi gempa A kira-kira berapa kali energi gempa B?',
    opts: ['Dua kali', 'Dua puluh kali', 'Enam puluh empat kali', 'Seribu kali', 'Seratus ribu kali'], ans: 3, optFs: 28,
    ansT: () => u(39),
    steps: () => [[u(41), 'selisih 2 magnitudo → 32 × 32', 1, 26], [u(42), '= 1.024 ≈ seribu kali (bukan 32 + 32)', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(46), 'Naik satu magnitudo = energi sepuluh kali', 'Sepuluh kali itu amplitudo; energinya ± tiga puluh dua kali', u(47)], [u(50), 'Magnitudo lebih besar pasti terasa lebih kuat', 'Dampak di suatu tempat ditentukan intensitas', u(52)]] },
  ringkas: { items: () => [[u(54), 'Gempa tektonik: energi regangan sesar terkunci lepas tiba-tiba'], [u(55), 'Hiposentrum di dalam Bumi, episentrum tepat di atasnya'], [u(56), 'Dangkal < 60 km paling merusak; gempa dalam hanya di subduksi'], [u(57), 'P tiba pertama, S tak lewat cairan, permukaan paling merusak'], [u(58), '+1 magnitudo ≈ 32× energi; +2 ≈ 1.000×']] },
  scenes: { hero: sHero, hook: sHook, rebound: sRebound, fokus: sFokus, gelombang: sGelombang, ukuran: sUkuran },
  async init() {
    await G3.initGL({ exposure: 0.85 });
    const Ld = await EA.loadEarth('palu'); SL = EA.earthSet(Ld, { exag: 2.0, sunEl: 30, sunAz: 120, fogNear: 30, fogFar: 120, exposure: 1.05 }); },
});
