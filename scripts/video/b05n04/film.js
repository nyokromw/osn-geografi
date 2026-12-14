// B05-04 · Apungan Benua dan Pemekaran Dasar Samudra · OSNGEO.id — Bab 5 (kit4): Wegener (globe Greenland), animasi Pangea→kini, bukti fosil/batuan/glasiasi di peta Pangea, Thingvellir 3-D, pita magnetik (conveyor), umur dasar samudra Atlantik (globe), laju pemekaran.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { COL, arrow, dot, pill, band, line, poly, star } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 294.9;
const ACC = '#8A4B22', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418';
const ease = E.inOutSine;
let S = null, W110 = null, CT = null;
const D2R = Math.PI / 180;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// ---------------------------------------------------------------- sphere rotations (quaternions) for the drift map
const V = (lo, la) => [Math.cos(la * D2R) * Math.cos(lo * D2R), Math.cos(la * D2R) * Math.sin(lo * D2R), Math.sin(la * D2R)];
const LL = (p) => [Math.atan2(p[1], p[0]) / D2R, Math.asin(clamp(p[2], -1, 1)) / D2R];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const qax = (ax, an) => { const n = Math.hypot(...ax) || 1, s = Math.sin(an / 2); return [Math.cos(an / 2), ax[0] / n * s, ax[1] / n * s, ax[2] / n * s]; };
const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const qrot = (q, p) => { const [w, x, y, z] = q, uu = [x, y, z]; const d = dotp(uu, p), c = cross(uu, p), s = w * w - dotp(uu, uu); return [2 * d * x + s * p[0] + 2 * w * c[0], 2 * d * y + s * p[1] + 2 * w * c[1], 2 * d * z + s * p[2] + 2 * w * c[2]]; };
const qpow = (q, f) => { const an = 2 * Math.acos(clamp(q[0], -1, 1)), s = Math.sin(an / 2); if (Math.abs(s) < 1e-9) return [1, 0, 0, 0]; return qax([q[1] / s, q[2] / s, q[3] / s], an * f); };
const PG = { AF: [20, 0, 20, 0, 0], EU: [60, 50, 60, 50, 0], SA: [-58, -15, -9, -6, -48], NA: [-95, 45, -50, 36, -18], IN: [78, 20, 55, -30, -80], AU: [134, -25, 102, -45, 50], AN: [30, -85, 35, -57, 10] };
const QP = {}; for (const k in PG) { const [a1, a2, b1, b2, sp] = PG[k]; const A = V(a1, a2), B = V(b1, b2); const ax = cross(A, B); const qm = Math.hypot(...ax) > 1e-9 ? qax(ax, Math.acos(clamp(dotp(A, B), -1, 1))) : [1, 0, 0, 0]; QP[k] = qmul(qax(B, sp * D2R), qm); }
const LAUR = ['NA', 'EU'];
const XT = [-130, 110, -75, 85];
function mp(box, lon, lat) { return [box.x + (lon - XT[0]) / (XT[1] - XT[0]) * box.w, box.y + (XT[3] - lat) / (XT[3] - XT[2]) * box.h]; }
function ptAt(box, c, lon, lat, k) { const q = qpow(QP[c], 1 - k); const [lo, la] = LL(qrot(q, V(lon, lat))); return mp(box, lo, la); }
function drift(ctx, box, kf, colf, t) { ctx.save(); rrect(ctx, box.x, box.y, box.w, box.h, 22); ctx.clip(); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = box.y + (i + 0.5) * box.h / 12; ctx.beginPath(); for (let x = box.x; x <= box.x + box.w; x += 24) { const yy = y + 4 * Math.sin(x * 0.02 + t * 0.8 + i); x === box.x ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
  if (CT) for (const c in CT) { const k = kf(c), q = qpow(QP[c], 1 - k); ctx.beginPath(); for (const r of CT[c]) { let pl = null; r.forEach(([lo, la], i) => { let [x, y] = LL(qrot(q, V(lo, la))); if (pl !== null) { while (x - pl > 180) x -= 360; while (x - pl < -180) x += 360; } pl = x; const [X, Y] = mp(box, x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); }
    ctx.save(); ctx.translate(4, 6); ctx.fillStyle = 'rgba(29,65,56,0.18)'; ctx.fill(); ctx.restore(); ctx.fillStyle = colf(c); ctx.fill(); ctx.strokeStyle = '#A8916A'; ctx.lineWidth = 1.2; ctx.stroke(); }
  ctx.restore(); }
const LAND = '#F3E6C4';
// ---------------------------------------------------------------- hook: Wegener & Greenland (globe)
const GL = [-40, 72];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1]; const k1 = ease(clamp((t - a) / 10)), k2 = ease(clamp((t - u(3)) / 3));
    const g = G.globeProj(lerp(lerp(10, GL[0], k1), -30, k2), lerp(lerp(30, 60, k1), 10, k2), 400, 620, 600); if (W110) G.drawGlobe(ctx, W110, g);
    show(ctx, t, u(2), u(3) + 0.5, () => { const q = g(GL[0], GL[1]); if (q) { const r = 14 + 6 * Math.sin(t * 5); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.stroke(); dot(ctx, q[0], q[1], 7, RED); tag(ctx, 'Greenland · 1930', q[0] + 24, q[1] - 24, RED, { size: 20 }); } });
    show(ctx, t, u(3), 1e9, () => { const P = MAR.map(([lo, la]) => g(lo, la)).filter(Boolean); const p = pe(t, u(3) + 1, 2.5); const n = Math.floor(P.length * p); ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = 12; ctx.beginPath(); P.slice(0, n).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.stroke(); if (p > 0.6) tag(ctx, 'punggung tengah Atlantik', 700, 820, RED, { size: 20 }); });
    if (PL.on) return;
    cap(ctx, t, a + 0.2, 'ALFRED WEGENER · 1912', '“Benua-benua bergerak”');
    show(ctx, t, u(0) + 3, 1e9, () => { const x0 = 1120, y0 = 290; panel(ctx, x0, y0, 660, 200, { acc: ACC }); text(ctx, 'METEOROLOG · JERMAN', x0 + 28, y0 + 46, fM(18, 700), ACC); text(ctx, 'continental drift', x0 + 28, y0 + 110, fF(40), D.fg); text(ctx, 'apungan benua', x0 + 28, y0 + 160, fS(30, 700), D.muted); });
    show(ctx, t, u(1), 1e9, () => pop(ctx, t, u(1), 1450, 580, () => { ctx.save(); ctx.translate(1450, 580); ctx.rotate(-0.1); ctx.strokeStyle = RED; ctx.lineWidth = 6; rrect(ctx, -230, -50, 460, 100, 12); ctx.stroke(); text(ctx, 'DITERTAWAKAN', 0, 16, fS(46, 700), RED, 'center'); ctx.restore(); }));
    show(ctx, t, u(3), 1e9, () => { const x0 = 1120, y0 = 700; panel(ctx, x0, y0, 660, 140, { acc: GRN }); text(ctx, '± 30 tahun kemudian', x0 + 28, y0 + 56, fM(20, 700), GRN); text(ctx, 'dasar samudra membuktikannya', x0 + 28, y0 + 108, fS(32, 700), D.fg); });
  });
}
const MAR = [[3.4, -54.4], [-5, -50], [-13, -45], [-14, -35], [-13, -25], [-14, -15], [-13, -5], [-17, 0], [-25, 1], [-30, 3], [-38, 10], [-45, 15], [-46, 22], [-44, 30], [-36, 38], [-30, 45], [-29, 52], [-32, 58], [-22, 63.5], [-17, 67], [-10, 71], [0, 73], [5, 76], [8, 79]];
// ---------------------------------------------------------------- Pangea animation
const BOX = { x: 140, y: 230, w: 1100, h: 710 };
function sPangea(ctx, t) {
  scene(ctx, t, 'pangea', () => { const a = SC.pangea[0];
    const k0 = 1 - ease(clamp((t - u(6) - 1) / 6)); const k8 = ease(clamp((t - u(8)) / 6)) * 0.55; const kk = Math.max(k0, k8);
    const split = pe(t, u(8), 1.2); drift(ctx, BOX, () => kk, (c) => split > 0 ? (LAUR.includes(c) ? '#E8D3A8' : '#D9E3B5') : LAND, t);
    headline(ctx, 'Apungan benua', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'continental drift', 600, 150, fF(34), ACC));
    show(ctx, t, tw('Pangea,', u(6)), u(8) + 0.3, () => { const [x, y] = mp(BOX, 15, 5); pill(ctx, 'PANGEA', x, y, ACC, 34); });
    show(ctx, t, u(7), 1e9, () => { pill(ctx, 'Panthalassa', BOX.x + 220, BOX.y + 420, BLU, 26); });
    show(ctx, t, u(8) + 0.4, 1e9, () => { const [x1, y1] = ptAt(BOX, 'EU', 40, 55, kk); pill(ctx, 'LAURASIA', x1, y1 - 20, '#9A6A10', 28); const [x2, y2] = ptAt(BOX, 'AF', 22, -12, kk); pill(ctx, 'GONDWANA', x2, y2, GRN, 28); });
    const TL = [['± 300–200 juta th lalu', u(6)], ['Pangea pecah', u(8)], ['→ benua-benua kini', tw('kemudian', u(8))]];
    TL.forEach(([s, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 1280, y0 = 260 + i * 150; panel(ctx, x0, y0, 500, 130, { acc: [ACC, RED, GRN][i] }); text(ctx, s, x0 + 28, y0 + 78, fS(32, 700), D.fg); }));
    show(ctx, t, u(6), 1e9, () => { const x0 = 1280, y0 = 740; panel(ctx, x0, y0, 500, 200, {}); text(ctx, 'superbenua', x0 + 28, y0 + 70, fS(30, 700), ACC); text(ctx, 'supercontinent', x0 + 28, y0 + 120, fF(28), D.muted); text(ctx, 'animasi skematis', x0 + 28, y0 + 170, fM(16, 700), D.dim); });
  });
}
// ---------------------------------------------------------------- Wegener's evidence on the Pangea map
function sBukti(ctx, t) {
  scene(ctx, t, 'bukti', () => { const a = SC.bukti[0];
    const kSA = 0.35 * (1 - ease(clamp((t - u(10) - 0.5) / 3)));
    drift(ctx, BOX, (c) => c === 'SA' ? kSA : 0, (c) => LAUR.includes(c) ? '#E8D3A8' : '#D9E3B5', t);
    headline(ctx, 'Empat bukti Wegener', 140, 150, 56, D.fg, t, a + 0.1);
    const P = (c, lo, la) => ptAt(BOX, c, lo, la, c === 'SA' ? kSA : 0);
    show(ctx, t, u(10), 1e9, () => { const pts = [[-35, -5], [-38, -12], [-40, -20], [-48, -27]].map(([lo, la]) => P('SA', lo, la)); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); });
    show(ctx, t, u(12), 1e9, () => { const A = P('SA', -48, -24), B = P('AF', 17, -25); ctx.fillStyle = 'rgba(46,94,154,0.35)'; ctx.beginPath(); ctx.ellipse((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.hypot(B[0] - A[0], B[1] - A[1]) / 2 + 30, 34, Math.atan2(B[1] - A[1], B[0] - A[0]), 0, 7); ctx.fill(); [A, B].forEach(([x, y]) => dot(ctx, x, y, 8, BLU)); tag(ctx, 'Mesosaurus', B[0] + 20, B[1] + 34, BLU, { size: 18 }); });
    show(ctx, t, u(14), 1e9, () => { [['SA', -55, -32], ['AF', 25, -22], ['IN', 78, 20], ['AU', 135, -28], ['AN', 50, -75]].forEach(([c, lo, la], i) => show(ctx, t, tw(['Amerika', 'Afrika,', 'India,', 'Australia,', 'Antarktika,'][i], u(14)), 1e9, () => { const [x, y] = P(c, lo, la); ctx.fillStyle = 'rgba(47,138,85,0.45)'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); dot(ctx, x, y, 7, GRN); })); const [x, y] = P('IN', 78, 20); tag(ctx, 'Glossopteris', x + 30, y, GRN, { size: 18 }); });
    show(ctx, t, u(15), 1e9, () => { [['NA', [[-86, 34], [-81, 37], [-77, 40], [-73, 43], [-68, 46], [-60, 48]]], ['EU', [[-5, 56], [-3, 58], [6, 60], [10, 63], [15, 67], [19, 69]]]].forEach(([c, L]) => { const pts = L.map(([lo, la]) => P(c, lo, la)); const p = pe(t, u(15), 1.5); ctx.strokeStyle = '#7A4A20'; ctx.lineWidth = 7; ctx.beginPath(); pts.slice(0, Math.max(1, Math.ceil(pts.length * p))).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }); const [x, y] = P('NA', -73, 43); tag(ctx, 'Appalachia ↔ Skotlandia–Skandinavia', x - 140, y - 40, '#7A4A20', { size: 18 }); });
    show(ctx, t, u(17), 1e9, () => { const C0 = P('AN', 30, -80); [['SA', -50, -28], ['AF', 25, -28], ['IN', 78, 22], ['AU', 135, -25]].forEach(([c, lo, la]) => { const [x, y] = P(c, lo, la); const an = Math.atan2(y - C0[1], x - C0[0]); arrow(ctx, x - Math.cos(an) * 30, y - Math.sin(an) * 30, x + Math.cos(an) * 30, y + Math.sin(an) * 30, '#3A6EA5', 5, 16); }); [[150, -82], [165, -80], [120, -83]].forEach(([lo, la]) => { const [x, y] = P('AN', lo, la); ctx.fillStyle = '#111'; ctx.fillRect(x - 7, y - 7, 14, 14); }); const [x, y] = P('AN', 150, -82); tag(ctx, 'batu bara', x + 14, y + 20, DARK, { size: 18 }); });
    const EV = [['1', 'Kecocokan garis pantai', 'tepi paparan benua (continental shelf)', u(10)], ['2', 'Fosil yang sama', 'Mesosaurus · Glossopteris', u(11)], ['3', 'Batuan & pegunungan bersambung', 'Appalachia ↔ Kaledonia', u(15)], ['4', 'Iklim purba (paleoklimat)', 'goresan gletser · batu bara', u(16)]];
    EV.forEach(([n, s, sub, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 1280, y0 = 230 + i * 180, w = 500, h = 160; panel(ctx, x0, y0, w, h, { acc: [RED, GRN, '#7A4A20', BLU][i] }); text(ctx, n, x0 + 28, y0 + 90, fS(56, 700), 'rgba(0,0,0,0.15)'); text(ctx, s, x0 + 80, y0 + 66, fS(26, 700), D.fg); text(ctx, sub, x0 + 80, y0 + 110, fM(16, 700), D.muted); }));
    show(ctx, t, u(13), 1e9, () => pill(ctx, 'hewan air tawar tak bisa menyeberangi samudra', 690, 1000, BLU, 24));
  });
}
// ---------------------------------------------------------------- why rejected
function sTolak(ctx, t) {
  scene(ctx, t, 'tolak', () => { const a = SC.tolak[0];
    headline(ctx, 'Mengapa ditolak?', 140, 150, 60, D.fg, t, a + 0.1);
    const cx = 560, cy = 590; if (W110) G.drawGlobe(ctx, W110, G.globeProj(-20 + (t - a) * 20, 10, 280, cx, cy));
    show(ctx, t, u(19), 1e9, () => { const p = pe(t, u(19), 0.6); ctx.save(); ctx.globalAlpha *= p; text(ctx, '?', cx + 320, cy - 160, fS(220, 700), RED, 'center'); ctx.restore(); tag(ctx, 'gaya apa yang menggeser benua?', 160, 960, RED, { size: 24 }); });
    const F = [['gaya sentrifugal rotasi Bumi', tw('sentrifugal', u(20))], ['gaya pasang surut', tw('pasang', u(20))]];
    F.forEach(([s, tt], i) => show(ctx, t, tt, 1e9, () => { const x0 = 1100, y0 = 300 + i * 220; panel(ctx, x0, y0, 680, 180, {}); text(ctx, 'DUGAAN WEGENER', x0 + 28, y0 + 46, fM(18, 700), ACC); text(ctx, s, x0 + 28, y0 + 116, fS(34, 700), D.fg);
      show(ctx, t, tw('lemah.', u(20)), 1e9, () => { const k = pe(t, tw('lemah.', u(20)), 0.5); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 20, y0 + 104); ctx.lineTo(x0 + 20 + 640 * k, y0 + 104); ctx.stroke(); tag(ctx, 'terlalu lemah', x0 + 470, y0 + 160, RED, { size: 20 }); }); }));
  });
}
// ---------------------------------------------------------------- Thingvellir (3-D)
const TV = [-21.12, 64.24];
function sThing(ctx, t) {
  scene(ctx, t, 'thing', () => { const a = SC.thing[0], b = SC.thing[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, TV[0], TV[1], -0.2, lerp(16, 11.5, k), lerp(-15, 15, k), lerp(36, 30, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'THINGVELLIR · ISLANDIA', 'Punggung tengah samudra di daratan');
    show(ctx, t, a + 1.2, 1e9, () => { const A = scr(-21.25, 64.2, 0.3), B = scr(-20.98, 64.28, 0.3), C = scr(TV[0], TV[1], 0.3); const p = 0.55 * pe(t, a + 1.2, 1); arrow(ctx, C[0] - 40, C[1], lerp(C[0] - 40, A[0], p), lerp(C[1], A[1], p), '#fff', 8, 26); arrow(ctx, C[0] + 40, C[1], lerp(C[0] + 40, B[0], p), lerp(C[1], B[1], p), '#fff', 8, 26);
      tag(ctx, '← Lempeng Amerika Utara', lerp(C[0] - 40, A[0], p) - 60, lerp(C[1], A[1], p) + 40, BLU, { size: 20 }); tag(ctx, 'Lempeng Eurasia →', lerp(C[0] + 40, B[0], p) - 160, lerp(C[1], B[1], p) - 40, RED, { size: 20 }); });
    show(ctx, t, u(22), 1e9, () => { const x0 = W - 640, y0 = 820; panel(ctx, x0, y0, 580, 150, { acc: RED }); text(ctx, 'HESS & DIETZ · 1960-an', x0 + 28, y0 + 46, fM(18, 700), RED); text(ctx, 'sea-floor spreading', x0 + 28, y0 + 96, fF(32), D.fg); text(ctx, 'pemekaran dasar samudra', x0 + 28, y0 + 134, fM(18, 700), D.muted); });
    show(ctx, t, a + 2, 1e9, () => tag(ctx, 'melebar ± 2 cm per tahun', 64, 900, DARK, { size: 22 }));
  }, { bg: false });
}
// ---------------------------------------------------------------- ridge + magnetic stripes (conveyor)
const REV = [0, 0.8, 1.3, 2.6, 3.1, 4.4, 5.6, 6.1, 7.5, 8.4, 9.7, 10.2, 11.8, 13.0, 13.6, 15.1, 16.4, 17.2, 18.9, 20.0, 21.3, 22.1, 23.9, 25.0, 26.2, 27.5, 28.4, 30.0, 31.6, 32.3, 34.0];
const pol = (tt) => { let n = 0; const x = ((tt % 34) + 34) % 34; for (let i = 0; i < REV.length; i++) if (REV[i] <= x) n = i; return n % 2 === 0; };
function sRidge(ctx, t) {
  scene(ctx, t, 'ridge', () => { const a = SC.ridge[0];
    headline(ctx, 'Pemekaran dasar samudra', 140, 150, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'mid-ocean ridge', 820, 150, fF(34), ACC));
    const x0 = 140, y0 = 230, w = 1640, h = 710, cx = x0 + w / 2; panel(ctx, x0, y0, w, h, {});
    const mag = pe(t, u(25), 1); const v = 40, half = w / 2 - 20, top = y0 + 300, th = 90;
    ctx.save(); ctx.beginPath(); ctx.rect(x0 + 10, y0 + 10, w - 20, h - 20); ctx.clip();
    ctx.fillStyle = COL.astheno; ctx.fillRect(x0, top + th, w, h); ctx.fillStyle = COL.sea; ctx.fillRect(x0, y0 + 160, w, top - y0 - 160);
    for (let px = 0; px < half; px += 3) { const age = px / v; const n = pol(t - age); const col = mag > 0 ? (n ? '#3A3A3A' : '#E8E2D6') : '#45505A'; ctx.fillStyle = col; const yy = top - 40 * Math.exp(-((px / 260) ** 2)); ctx.fillRect(cx + px, yy, 3.5, top + th - yy); ctx.fillRect(cx - px - 3, yy, 3.5, top + th - yy); }
    for (let i = 0; i < 10; i++) { const q = (t * 0.25 + i / 10) % 1; const r = 12 * (1 - q) + 4; dot(ctx, cx + Math.sin(i * 3.1 + t) * 30 * (1 - q), top + th + 260 - q * 300, r, `rgba(226,69,43,${0.9 * (1 - q * 0.5)})`); }
    ctx.restore();
    show(ctx, t, u(23), 1e9, () => { tag(ctx, 'magma naik dari mantel', cx + 60, top + th + 200, RED, { size: 20 }); });
    show(ctx, t, u(24), 1e9, () => { arrow(ctx, cx - 120, top - 80, cx - 400, top - 80, DARK, 6, 22); arrow(ctx, cx + 120, top - 80, cx + 400, top - 80, DARK, 6, 22); tag(ctx, 'kerak samudra baru', cx - 120, y0 + 200, DARK, { size: 20 }); });
    show(ctx, t, u(26), 1e9, () => { const n = pol(t); const bx = x0 + 120, by = y0 + 100; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 50, 0, 7); ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.translate(bx, by); ctx.rotate(n ? 0 : Math.PI); ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(10, 0); ctx.lineTo(-10, 0); ctx.fill(); ctx.fillStyle = '#888'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(10, 0); ctx.lineTo(-10, 0); ctx.fill(); ctx.restore(); text(ctx, n ? 'NORMAL' : 'TERBALIK', bx + 70, by + 10, fS(28, 700), n ? DARK : RED); text(ctx, 'magnetit merekam arah medan', bx + 70, by + 44, fM(16, 700), D.muted); });
    show(ctx, t, u(27), 1e9, () => { const gy = y0 + h - 140; ctx.strokeStyle = D.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + 20, gy); ctx.lineTo(x0 + w - 20, gy); ctx.stroke(); ctx.strokeStyle = BLU; ctx.lineWidth = 3; ctx.beginPath(); for (let px = -half; px <= half; px += 3) { const age = Math.abs(px) / v; const yy = gy - (pol(t - age) ? 40 : -40) * (0.6 + 0.4 * Math.exp(-((px / 300) ** 2))); px === -half ? ctx.moveTo(cx + px, yy) : ctx.lineTo(cx + px, yy); } ctx.stroke(); text(ctx, 'anomali magnetik', x0 + 30, gy - 56, fM(16, 700), BLU);
      dot(ctx, x0 + 40, y0 + h - 40, 10, '#3A3A3A'); text(ctx, 'normal', x0 + 60, y0 + h - 33, fM(18, 700), D.fg); ctx.fillStyle = '#E8E2D6'; ctx.beginPath(); ctx.arc(x0 + 200, y0 + h - 40, 10, 0, 7); ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 1; ctx.stroke(); text(ctx, 'terbalik', x0 + 220, y0 + h - 33, fM(18, 700), D.fg); });
    show(ctx, t, u(28), 1e9, () => pill(ctx, 'SIMETRIS kiri–kanan punggung', cx, top + th + 60, RED, 26));
    show(ctx, t, u(29), 1e9, () => tag(ctx, 'Vine & Matthews · 1963', x0 + w - 330, y0 + h - 56, ACC, { size: 22 }));
  });
}
// ---------------------------------------------------------------- age of the Atlantic floor (globe)
const AGEC = ['#D7301F', '#F46D43', '#FDAE61', '#A6D96A', '#66BD63', '#3288BD', '#5E4FA2'];
function landOnly(ctx, g) { const { R, cx, cy } = g; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.beginPath(); for (const r of W110) { let any = false; const pts = r.map(([lo, la]) => { const q = g.raw(lo, la); if (q[2] >= 0) { any = true; return [q[0], q[1]]; } const dx = q[0] - cx, dy = q[1] - cy, m = Math.hypot(dx, dy) || 1; return [cx + dx / m * R, cy + dy / m * R]; }); if (!any) continue; pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } ctx.fillStyle = LAND; ctx.fill(); ctx.strokeStyle = '#A8916A'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); }
function sUmur(ctx, t) {
  scene(ctx, t, 'umur', () => { const a = SC.umur[0];
    headline(ctx, 'Umur dasar samudra', 140, 150, 56, D.fg, t, a + 0.1);
    const g = G.globeProj(-30 + Math.sin((t - a) * 0.2) * 6, 10, 390, 560, 600); if (!W110) return; G.drawGlobe(ctx, W110, g);
    const p = pe(t, u(31), 4); ctx.save(); ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R, 0, 7); ctx.clip();
    for (let i = 6; i >= 0; i--) { if (p * 7 < i) continue; [-1, 1].forEach((sd) => { const off = (j) => MAR.map(([lo, la]) => [lo + sd * j * 4.2 / Math.max(0.35, Math.cos(la * D2R)), la]); const A = off(i), B = off(i + 1); ctx.fillStyle = AGEC[i]; ctx.beginPath(); let ok = false; [...A, ...B.reverse()].forEach(([lo, la]) => { const q = g(lo, la); if (!q) return; ok ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); ok = true; }); ctx.closePath(); ctx.fill(); }); }
    ctx.restore(); landOnly(ctx, g); const P = MAR.map(([lo, la]) => g(lo, la)).filter(Boolean); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    show(ctx, t, u(31), 1e9, () => { const x0 = 1040, y0 = 240; panel(ctx, x0, y0, 740, 120, {}); text(ctx, 'UMUR (juta tahun)', x0 + 28, y0 + 40, fM(16, 700), ACC); AGEC.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x0 + 28 + i * 98, y0 + 58, 96, 26); text(ctx, `${[0, 20, 40, 70, 100, 140, 170][i]}`, x0 + 28 + i * 98, y0 + 106, fM(15, 700), D.muted); }); text(ctx, '200', x0 + 28 + 7 * 98 - 20, y0 + 106, fM(15, 700), D.muted); });
    show(ctx, t, tw('sedimen', u(31)), 1e9, () => { const x0 = 1040, y0 = 390, w = 740, h = 330; panel(ctx, x0, y0, w, h, {}); text(ctx, 'MENJAUHI PUNGGUNG', x0 + 28, y0 + 40, fM(16, 700), ACC); const cx = x0 + w / 2, base = y0 + 250;
      ctx.fillStyle = '#45505A'; ctx.beginPath(); ctx.moveTo(x0 + 20, base + 40); for (let x = x0 + 20; x <= x0 + w - 20; x += 6) ctx.lineTo(x, base - 50 * Math.exp(-(((x - cx) / 120) ** 2))); ctx.lineTo(x0 + w - 20, base + 40); ctx.fill();
      ctx.fillStyle = COL.sed; ctx.beginPath(); for (let x = x0 + 20; x <= x0 + w - 20; x += 6) { const b0 = base - 50 * Math.exp(-(((x - cx) / 120) ** 2)); const s = Math.abs(x - cx) / (w / 2) * 34; x === x0 + 20 ? ctx.moveTo(x, b0 - s) : ctx.lineTo(x, b0 - s); } for (let x = x0 + w - 20; x >= x0 + 20; x -= 6) ctx.lineTo(x, base - 50 * Math.exp(-(((x - cx) / 120) ** 2))); ctx.fill();
      text(ctx, 'sedimen makin tebal →', x0 + w - 30, base + 70, fM(16, 700), ACC, 'right');
      show(ctx, t, tw('aliran', u(31)), 1e9, () => { ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); for (let x = x0 + 20; x <= x0 + w - 20; x += 6) { const y = y0 + 170 - 90 * Math.exp(-(((x - cx) / 90) ** 2)); x === x0 + 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); text(ctx, 'aliran panas tertinggi di punggung', x0 + 28, y0 + 70, fM(16, 700), RED); }); });
    show(ctx, t, u(32), 1e9, () => { const x0 = 1040, y0 = 750; panel(ctx, x0, y0, 740, 190, { acc: RED }); text(ctx, 'kerak samudra tertua', x0 + 28, y0 + 60, fS(30, 700), D.fg); text(ctx, '± 200 juta tahun', x0 + 28, y0 + 116, fS(40, 700), RED); text(ctx, 'yang lebih tua didaur ulang di zona subduksi', x0 + 28, y0 + 164, fM(16, 700), D.muted); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const B2 = { x: 0, y: 0, w: W, h: H }; drift(ctx, B2, () => [0, 0.5, 0.25][k], (c) => LAUR.includes(c) ? '#E8D3A8' : '#D9E3B5', 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-04', title: 'Apungan Benua dan Pemekaran Dasar Samudra', sub: 'Wegener · Pangea · bukti fosil & batuan · Hess–Dietz · pita magnetik · umur dasar samudra', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 2 · Lempeng bergerak', next: 'B05-05 · Gaya Penggerak Lempeng',
  gl: (t) => ['thing'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['pangea', 6], ['bukti', 9], ['tolak', 18], ['thing', 21], ['ridge', 23], ['umur', 30], ['soal', 33], ['jebakan', 42], ['ringkas', 50], ['outro', 54]],
  TERMS: [['Apungan benua', 'continental drift', '', 6], ['Superbenua', 'supercontinent', '', 7], ['Pemekaran dasar samudra', 'sea-floor spreading', '', 22], ['Punggung tengah samudra', 'mid-ocean ridge', '', 23], ['Pembalikan magnetik', 'magnetic reversal', '', 27]],
  soal: {
    q: 'Basalt berumur 3 juta tahun ditemukan 90 km di timur punggung tengah samudra, dan basalt berumur sama 90 km di baratnya. Laju gerak satu lempeng dan laju pemekaran totalnya adalah …',
    opts: ['1,5 cm/th dan 3 cm/th', '3 cm/th dan 3 cm/th', '3 cm/th dan 6 cm/th', '6 cm/th dan 12 cm/th', '30 cm/th dan 60 cm/th'], ans: 2, optFs: 32,
    ansT: () => u(37),
    steps: () => [[u(37), 'laju = jarak ÷ umur', 0, 32], [u(38), '90 km = 9.000.000 cm', 0, 32], [u(39), '9.000.000 ÷ 3.000.000 = 3 cm/th', 1, 32], [u(41), 'total 2 × 3 = 6 cm/th', 1, 34]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(44), 'Laju satu lempeng = laju pemekaran', 'Pemekaran total = jumlah kedua sisi', u(46)], [u(48), 'Pita magnetik: benua melewati kutub', 'Medan magnet berbalik + kerak baru terus terbentuk', u(49)]] },
  ringkas: { items: () => [[u(51), 'Wegener: Pangea → Laurasia + Gondwana'], [tw('fosil', u(51)), 'Bukti: pantai · fosil · batuan · glasiasi purba'], [u(52), 'Hess–Dietz: pita magnetik simetris, umur makin tua'], [u(53), 'Laju = jarak ÷ umur · total = 2 × satu sisi']] },
  scenes: { hero: sHero, hook: sHook, pangea: sPangea, bukti: sBukti, tolak: sTolak, thing: sThing, ridge: sRidge, umur: sUmur },
  async init() { W110 = await fetch('assets/world110.json').then((r) => r.json()); CT = await fetch('assets/continents.json').then((r) => r.json()); await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('thingvellir'); S = EA.earthSet(Sd, { exag: 2.0, sunEl: 38, sunAz: 150, fogNear: 22, fogFar: 70, exposure: 1.3 }); },
});
