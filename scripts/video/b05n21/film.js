// B05-21 · Kekar, Sesar, Horst, dan Graben · OSNGEO.id — Bab 5 (kit4): gawir Sesar Lembang 3-D (citra satelit) yang tergaris menyala; balok diagram berlapis yang benar-benar retak dan bergeser (kekar → sesar normal → sesar naik → sesar sungkup → sesar geser dengan sungai tergeser → horst & graben); penambang di terowongan untuk hanging wall / foot wall; peta sesar dunia & Indonesia; kembali ke Lembang untuk gawir, faset segitiga, mata air berderet.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 311.7;
const ACC = '#B5472E', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', PUR = '#6A4FB0', WAT = '#4F95C9', SUN = '#E9A520';
const LC = ['#8D6B45', '#CDAA6C', '#A97C48', '#E6D3A6', '#9C7A52', '#D6B072'];
const TOP = '#93AC62', TOPD = '#7E9653';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let SL = null, W50 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// approximate trace of the Lembang fault (W → E) and Tangkuban Parahu
const TRACE = [[107.535, -6.835], [107.57, -6.828], [107.60, -6.822], [107.63, -6.818], [107.66, -6.815], [107.69, -6.812], [107.72, -6.808]];
// ---------------------------------------------------------------- oblique block diagram
// local coords: x across (px), y depth (px, into screen), z up (px). P → screen
function mk(cx, cy) { return (x, y, z) => [cx + x + y * 0.62, cy - z - y * 0.38]; }
function clipZ(poly) { // keep z >= 0 (Sutherland–Hodgman on [x,z])
  const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const ia = a[1] >= 0, ib = b[1] >= 0; if (ia) out.push(a); if (ia !== ib) { const k = a[1] / (a[1] - b[1]); out.push([a[0] + (b[0] - a[0]) * k, 0]); } } return out; }
function quad(ctx, pts, col, stroke = 'rgba(40,28,16,0.55)') { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
// a block = front polygon in (x,z), translated by (dx,dy,dz); faces drawn: top edges, front (layered), right side (x max edge), optional fault face edge index
function drawBlock(ctx, P, B, { dx = 0, dy = 0, dz = 0, Hh, Dp, faces = [], river = null, cracks = 0, side = true }) {
  let poly = clipZ(B.map(([x, z]) => [x + dx, z + dz]));
  const ext = (a, b, y0 = 0, y1 = Dp) => [P(a[0], y0 + dy, a[1]), P(b[0], y0 + dy, b[1]), P(b[0], y1 + dy, b[1]), P(a[0], y1 + dy, a[1])];
  // top: edges whose both z are the max
  const zmax = Math.max(...poly.map((p) => p[1]));
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if (Math.abs(a[1] - zmax) < 0.5 && Math.abs(b[1] - zmax) < 0.5) quad(ctx, ext(a, b), TOP); }
  // extra faces (fault planes facing up/right) given as local edges
  faces.forEach(([a, b, col]) => { const A = [a[0] + dx, Math.max(0, a[1] + dz)], Bq = [b[0] + dx, Math.max(0, b[1] + dz)]; quad(ctx, ext(A, Bq), col); });
  if (side) { const xm = Math.max(...poly.map((p) => p[0])); const sp = poly.filter((p) => Math.abs(p[0] - xm) < 0.5).sort((p, q) => p[1] - q[1]); if (sp.length >= 2) { const z0 = sp[0][1], z1 = sp[sp.length - 1][1]; const n = LC.length; for (let k = 0; k < n; k++) { const a = Math.max(z0, (k / n) * Hh + dz), b = Math.min(z1, ((k + 1) / n) * Hh + dz); if (b <= a) continue; quad(ctx, [P(xm, dy, a), P(xm, dy, b), P(xm, Dp + dy, b), P(xm, Dp + dy, a)], LC[k], 'rgba(40,28,16,0.25)'); } ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); [P(xm, dy, z0), P(xm, dy, z1), P(xm, Dp + dy, z1), P(xm, Dp + dy, z0)].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.fill(); } }
  // front face with layers (layers move with the block)
  ctx.save(); ctx.beginPath(); poly.forEach(([x, z], i) => { const p = P(x, dy, z); i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.closePath(); ctx.clip();
  const n = LC.length; for (let k = 0; k < n; k++) { const z0 = (k / n) * Hh + dz, z1 = ((k + 1) / n) * Hh + dz; ctx.fillStyle = LC[k]; ctx.beginPath(); [P(-2000, dy, z0), P(2000, dy, z0), P(2000, dy, z1), P(-2000, dy, z1)].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.fill(); ctx.strokeStyle = 'rgba(40,28,16,0.25)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  if (cracks > 0) { ctx.strokeStyle = DARK; ctx.lineWidth = 3; [[-0.3, 0.2], [0.05, -0.15], [0.32, 0.1]].forEach(([fx, sk], i) => { const xs = fx * 600; const L = Hh * clamp(cracks * 1.4 - i * 0.2); ctx.beginPath(); ctx.moveTo(...P(xs, dy, Hh)); for (let j = 1; j <= 8; j++) { const z = Hh - (L * j) / 8; ctx.lineTo(...P(xs + sk * (Hh - z) * 0.3 + (j % 2 ? 6 : -6), dy, z)); } ctx.stroke(); }); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,28,16,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); poly.forEach(([x, z], i) => { const p = P(x, dy, z); i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.closePath(); ctx.stroke();
  if (river) { const [x0, x1, yr] = river; ctx.strokeStyle = WAT; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...P(x0 + dx, yr + dy, zmax)); ctx.lineTo(...P(x1 + dx, yr + dy, zmax)); ctx.stroke(); }
  return poly;
}
// fault scene: type 'none' | 'joint' | 'normal' | 'reverse' | 'thrust' | 'strike' | 'graben'; s = slip 0..1
function faultScene(ctx, cx, cy, type, s, { w = 900, Hh = 300, Dp = 380, dip = 0.55, dex = 1, river = false, plane = 0, cracks = 0 } = {}) {
  const P = mk(cx, cy), L = -w / 2, R = w / 2;
  if (type === 'none' || type === 'joint') { drawBlock(ctx, P, [[L, 0], [R, 0], [R, Hh], [L, Hh]], { Hh, Dp, cracks: type === 'joint' ? cracks : 0, river: river ? [L, R, Dp * 0.45] : null }); return P; }
  if (type === 'strike') { const xm = 0; const d = -dex * s * 150; const FW = [[L, 0], [xm, 0], [xm, Hh], [L, Hh]], HW = [[xm, 0], [R, 0], [R, Hh], [xm, Hh]];
    const rv = river ? Dp * 0.5 : null; const draw2 = () => drawBlock(ctx, P, HW, { dy: d, Hh, Dp, river: river ? [xm, R, rv] : null });
    if (d > 0) { draw2(); drawBlock(ctx, P, FW, { Hh, Dp, faces: [[[xm, 0], [xm, Hh], '#B79468']], side: true, river: river ? [L, xm, rv] : null }); } else { drawBlock(ctx, P, FW, { Hh, Dp, faces: [[[xm, 0], [xm, Hh], '#B79468']], river: river ? [L, xm, rv] : null }); draw2(); }
    return P; }
  if (type === 'graben') { const c = 0.5, a = -170, b = 170; const d = s * 110; // two normal faults dipping toward the centre
    const LH = [[L, 0], [a - Hh * c, 0], [a, Hh], [L, Hh]], MID = [[a - Hh * c, 0], [b + Hh * c, 0], [b, Hh], [a, Hh]], RH = [[b + Hh * c, 0], [R, 0], [R, Hh], [b, Hh]];
    drawBlock(ctx, P, LH, { Hh, Dp, faces: [[[a - Hh * c, 0], [a, Hh], '#B79468']], side: false });
    drawBlock(ctx, P, MID, { dz: -d, Hh, Dp, side: false });
    drawBlock(ctx, P, RH, { Hh, Dp });
    return P; }
  // dipping fault: plane passes x = xm at top, dips to the right (toward +x) going down → hanging wall on the right
  const c = type === 'thrust' ? 1.9 : dip, xm = type === 'thrust' ? -260 : -70, xb = xm + Hh * c;
  const FW = [[L, 0], [xb, 0], [xm, Hh], [L, Hh]], HW = [[xb, 0], [R, 0], [R, Hh], [xm, Hh]];
  const len = Math.hypot(c, 1); const sgn = type === 'normal' ? 1 : -1; const amt = s * (type === 'thrust' ? 190 : 110);
  const dx = (sgn * c / len) * amt, dz = (-sgn / len) * amt;
  drawBlock(ctx, P, FW, { Hh, Dp, faces: [[[xb, 0], [xm, Hh], plane ? `rgba(200,69,43,${0.35 + 0.4 * plane})` : '#B79468']], side: false });
  drawBlock(ctx, P, HW, { dx, dz, Hh, Dp });
  return P;
}
// ---------------------------------------------------------------- scenes
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SL, 107.63, -6.80, 0, lerp(34, 22, k), lerp(200, 170, k), lerp(42, 24, k)); G3.renderSet(ctx, SL, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'SESAR LEMBANG · BANDUNG UTARA', 'Tebing lurus ± 29 km dari barat ke timur');
    const kd = clamp((t - u(3)) / 2.5); if (kd > 0) { const P = TRACE.map(([lo, la]) => scr(SL, lo, la, 0.02)); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,90,50,0.35)'; ctx.lineWidth = 22; ctx.beginPath(); const n = Math.max(2, Math.ceil(P.length * kd)); P.slice(0, n).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
      const m = P[3]; if (kd > 0.6) tag(ctx, 'Sesar Lembang', m[0], m[1] - 44, RED, { size: 24, align: 'center' }); }
    show(ctx, t, a + 1.2, 1e9, () => { const T = scr(SL, 107.605, -6.762, 0.05); if (T[0] > 60 && T[0] < W - 60 && T[1] > 60) tag(ctx, 'G. Tangkuban Parahu', T[0], T[1] - 20, DARK, { size: 18, align: 'center' }); const B = scr(SL, 107.62, -6.885, 0); if (B[1] < H - 40 && B[1] > 0) tag(ctx, 'ke Kota Bandung ↓', B[0], B[1], DARK, { size: 18, align: 'center' }); });
    show(ctx, t, u(1), u(3), () => popAt(ctx, t, u(1), 1500, 900, () => pill(ctx, 'seperti bekas sayatan pisau', 0, 0, DARK, 28)));
    show(ctx, t, u(2), u(3) + 0.5, () => popAt(ctx, t, u(2), 1500, 980, () => pill(ctx, 'bukan erosi biasa', 0, 0, RED, 28)));
  }, { bg: false });
}
function sKekar(ctx, t) {
  scene(ctx, t, 'kekar', () => { const a = SC.kekar[0];
    const fold = t < u(7); const kc = clamp((t - u(8)) / 1.2); const ks = ease(clamp((t - u(10) - 0.3) / 1.8));
    if (fold) { const P = mk(780, 860); const k = ease(clamp((t - a) / 2)); // flexible layers bend
      const Hh = 260, n = LC.length; for (let i = 0; i < n; i++) { ctx.fillStyle = LC[i]; ctx.beginPath(); for (let j = 0; j <= 60; j++) { const x = -450 + j * 15; const z = (i / n) * Hh + k * 90 * Math.exp(-Math.pow(x / 200, 2)); ctx.lineTo(...P(x, 0, z)); } for (let j = 60; j >= 0; j--) { const x = -450 + j * 15; const z = ((i + 1) / n) * Hh + k * 90 * Math.exp(-Math.pow(x / 200, 2)); ctx.lineTo(...P(x, 0, z)); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,28,16,0.3)'; ctx.stroke(); }
      arrow(ctx, 160, 760, 260, 760, RED, 8, 20); arrow(ctx, 1400, 760, 1300, 760, RED, 8, 20); tag(ctx, 'LENTUR → terlipat', 780, 420, PUR, { size: 24, align: 'center' }); }
    else if (t < u(10)) { faultScene(ctx, 820, 880, 'joint', 0, { cracks: kc }); arrow(ctx, 120, 720, 220, 720, RED, 8, 20); arrow(ctx, 1640, 560, 1540, 560, RED, 8, 20); show(ctx, t, u(7), 1e9, () => tag(ctx, 'GETAS → retak', 860, 380, RED, { size: 24, align: 'center' })); }
    else { faultScene(ctx, 820, 880, 'normal', ks, { plane: ks }); }
    show(ctx, t, u(9), u(10), () => { panel(ctx, 1380, 300, 460, 150, { acc: DARK }); text(ctx, 'KEKAR', 1410, 360, fS(40, 700), DARK); text(ctx, 'joint · retak tanpa bergeser', 1410, 410, fF(24), PUR); });
    show(ctx, t, u(10), 1e9, () => { panel(ctx, 1380, 300, 460, 150, { acc: RED }); text(ctx, 'SESAR', 1410, 360, fS(40, 700), RED); text(ctx, 'fault · patahan + bergeser', 1410, 410, fF(24), PUR); });
    if (PL.on) return; headline(ctx, t < u(9) ? 'Batuan getas tidak terlipat' : 'Kekar atau sesar?', 120, 150, 58, D.fg, t, t < u(9) ? a + 0.1 : u(9));
  });
}
function miner(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = DARK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(0, -62, 13, Math.PI, 0); ctx.fill(); ctx.fillStyle = DARK; ctx.beginPath(); ctx.arc(0, -52, 10, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, -12); ctx.moveTo(0, -12); ctx.lineTo(-10, 8); ctx.moveTo(0, -12); ctx.lineTo(10, 8); ctx.moveTo(0, -34); ctx.lineTo(-16, -48); ctx.moveTo(0, -34); ctx.lineTo(16, -20); ctx.stroke(); ctx.restore(); }
function sBidang(ctx, t) {
  scene(ctx, t, 'bidang', () => { const a = SC.bidang[0]; const cx = 820, cy = 900;
    const pl = 0.6 + 0.4 * Math.sin(t * 3); faultScene(ctx, cx, cy, 'normal', 0.55, { plane: pl, Hh: 320 });
    const P = mk(cx, cy); const c = 0.55, xm = -70, Hh = 320; const dx = (c / Math.hypot(c, 1)) * 60.5, dz = (-1 / Math.hypot(c, 1)) * 60.5;
    show(ctx, t, u(11), 1e9, () => { const p = P(xm, 0, Hh); tag(ctx, 'bidang sesar · fault plane', p[0] - 30, p[1] - 30, RED, { size: 22, align: 'right' }); });
    show(ctx, t, tw('hanging', u(12)), 1e9, () => { const p = P(260 + dx, 0, 170 + dz); popAt(ctx, t, tw('hanging', u(12)), p[0], p[1], () => pill(ctx, 'HANGING WALL', 0, 0, BLU, 26)); });
    show(ctx, t, tw('foot', u(12)), 1e9, () => { const p = P(-300, 0, 170); popAt(ctx, t, tw('foot', u(12)), p[0], p[1], () => pill(ctx, 'FOOT WALL', 0, 0, GRN, 26)); });
    const km = pe(t, u(14), 0.6); if (km > 0) { ctx.save(); ctx.globalAlpha *= km; const z = 110; const pA = P(-200, 0, z), pB = P(380, 0, z + dz * 0.0); ctx.strokeStyle = 'rgba(20,14,8,0.85)'; ctx.lineWidth = 46; ctx.lineCap = 'butt'; const X = xm + (Hh - z) * c; const m = P(X, 0, z); ctx.beginPath(); ctx.moveTo(pA[0], pA[1]); ctx.lineTo(m[0] + 30, m[1]); ctx.stroke(); miner(ctx, m[0] - 6, m[1] + 20, 0.9);
      show(ctx, t, u(15), 1e9, () => { arrow(ctx, m[0] + 40, m[1] - 150, m[0] + 8, m[1] - 70, BLU, 5, 14); tag(ctx, 'di atas kepala → hanging wall', m[0] + 50, m[1] - 170, BLU, { size: 20 }); arrow(ctx, m[0] - 150, m[1] + 90, m[0] - 20, m[1] + 30, GRN, 5, 14); tag(ctx, 'yang dipijak → foot wall', m[0] - 160, m[1] + 110, GRN, { size: 20, align: 'right' }); });
      ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Bidang sesar', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'fault plane', 510, 150, fF(36), PUR)); show(ctx, t, u(13), 1e9, () => popAt(ctx, t, u(13), 1560, 300, () => pill(ctx, 'cara mengingat', 0, 0, SUN, 26)));
  });
}
const IND = [95, 141, -11, 6.5];
function sJenis(ctx, t) {
  scene(ctx, t, 'jenis', () => { const a = SC.jenis[0];
    const st = t < u(20) ? 0 : t < u(22) ? 1 : 2; const t0 = [u(17), u(20), u(22)][st]; const ks = ease(clamp((t - t0 - 0.6) / 2.2)) * (0.8 + 0.2 * Math.sin(t * 1.6));
    const tp = ['normal', 'reverse', 'thrust'][st]; faultScene(ctx, 700, 900, tp, ks, { plane: 0.6 });
    const ka = 1 - pe(t, u(23), 0.4); ctx.save(); ctx.globalAlpha *= ka; if (st === 0) { arrow(ctx, 200, 640, 60, 640, BLU, 9, 22); arrow(ctx, 1370, 800, 1510, 800, BLU, 9, 22); } else { arrow(ctx, 50, 640, 190, 640, RED, 9, 22); arrow(ctx, 1510, 800, 1370, 800, RED, 9, 22); } ctx.restore();
    const T = [['SESAR NORMAL', 'normal fault · sesar turun', 'hanging wall TURUN · gaya TARIK · kerak memanjang', BLU, u(17)], ['SESAR NAIK', 'reverse fault', 'hanging wall NAIK · gaya TEKAN · kerak memendek', RED, u(20)], ['SESAR SUNGKUP', 'thrust fault', 'sesar naik berbidang sangat landai · zona tumbukan', RED, u(22)]];
    T.forEach(([s, en, d, c, ti], i) => { const q = pe(t, ti, 0.5); if (q <= 0) return; const y = 260 + i * 150; ctx.save(); ctx.globalAlpha *= q * (i === st ? 1 : 0.45); panel(ctx, 1320, y, 540, 130, { acc: i === st ? c : D.line }); text(ctx, s, 1346, y + 46, fS(30, 700), c); text(ctx, en, 1346, y + 82, fF(22), PUR); text(ctx, d, 1346, y + 112, fM(14, 700), D.muted); ctx.restore(); });
    const kf = pe(t, u(23), 0.6); if (kf > 0) { const MB = { x: 1320, y: 720, w: 540, h: 260 }; ctx.save(); ctx.globalAlpha *= kf; panel(ctx, MB.x - 8, MB.y - 8, MB.w + 16, MB.h + 16, { acc: RED }); ctx.save(); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 8); ctx.clip(); const ext = [112, 127, -11, -4]; const pj = G.mapProj(MB, ext); if (W50) G.drawMap(ctx, G.subset(W50, ext), pj, { t, waves: false, depth: 2 }); const F = [[115.5, -7.4], [118, -7.65], [120, -7.75], [122, -7.7], [124, -7.55], [126, -7.6]]; const kk = clamp((t - u(23) - 0.3) / 1.5); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); F.slice(0, Math.max(2, Math.ceil(F.length * kk))).forEach((q, i) => { const [x, y] = pj(...q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); F.forEach((q, i) => { if (i % 2 || i / F.length > kk) return; const [x, y] = pj(...q); ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 14); ctx.closePath(); ctx.fill(); }); ctx.restore(); tag(ctx, 'Sesar Naik Flores', MB.x + 20, MB.y + 34, RED, { size: 20 }); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Tiga jenis sesar', 120, 150, 58, D.fg, t, a + 0.1);
  });
}
const FAULTS = [['San Andreas · dekstral', [[-124.4, 40.2], [-122.5, 37.7], [-120.5, 35.6], [-118.0, 34.4], [-116.0, 33.4]], RED, -122, 37.5], ['Semangko · dekstral', [[95.5, 5.4], [98.5, 2.0], [100.5, -0.5], [102.5, -3.2], [104.6, -5.6]], RED, 99, 1.5], ['Palu-Koro · sinistral', [[119.8, 0.2], [119.9, -0.9], [120.1, -1.6], [120.4, -2.3]], BLU, 94, -10]];
function sGeser(ctx, t) {
  scene(ctx, t, 'geser', () => { const a = SC.geser[0];
    const dex = t < u(28) ? 1 : -1; const s0 = t < u(25) ? 0 : t < u(28) ? ease(clamp((t - u(25)) / 2)) : ease(clamp((t - u(28)) / 1.4)); const mapOn = t >= u(29) - 0.2;
    if (!mapOn) { faultScene(ctx, 720, 880, 'strike', s0, { river: true, dex });
      const P = mk(720, 880); show(ctx, t, u(26), 1e9, () => { const p = P(-250, 190, 300); miner(ctx, p[0], p[1], 1); arrow(ctx, p[0] + 20, p[1] - 40, p[0] + 160, p[1] - 40, DARK, 4, 12); tag(ctx, 'berdiri di sini, lihat ke seberang', p[0] - 60, p[1] - 110, DARK, { size: 18, align: 'center' }); });
      show(ctx, t, u(25), 1e9, () => { const p = P(300, -60, 300); arrow(ctx, p[0] + 80, p[1] + 50, p[0] - 10, p[1] + 105, dex > 0 ? RED : BLU, 7, 18); arrow(ctx, ...P(-320, 420, 300), ...P(-320, 520, 300), DARK, 7, 18); });
      show(ctx, t, u(27), 1e9, () => { panel(ctx, 1320, 300, 520, 140, { acc: RED }); text(ctx, 'DEKSTRAL · menganan', 1346, 354, fS(30, 700), RED); text(ctx, 'blok seberang bergeser ke KANAN', 1346, 400, fM(18, 700), D.muted); });
      show(ctx, t, u(28), 1e9, () => { panel(ctx, 1320, 470, 520, 140, { acc: BLU }); text(ctx, 'SINISTRAL · mengiri', 1346, 524, fS(30, 700), BLU); text(ctx, 'blok seberang bergeser ke KIRI', 1346, 570, fM(18, 700), D.muted); });
      show(ctx, t, u(25), 1e9, () => tag(ctx, 'blok bergeser MENDATAR · sungai ikut tergeser', 720, 1000, DARK, { size: 20, align: 'center' }));
    } else { const MB = { x: 60, y: 230, w: 1800, h: 790 }; const ext = [-135, 150, -35, 55]; ctx.save(); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 12); ctx.clip(); const pj = G.mapProj(MB, ext); if (W50) G.drawMap(ctx, G.subset(W50, ext), pj, { t, waves: false, depth: 3 });
      FAULTS.forEach(([s, P, c, lo, la], i) => { const ti = i < 2 ? u(29) + i * 1.2 : u(30); const k = clamp((t - ti) / 1); if (k <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.beginPath(); P.slice(0, Math.max(2, Math.ceil(P.length * k))).forEach((q, j) => { const [x, y] = pj(...q); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore(); const [x, y] = pj(lo, la); tag(ctx, s, x + 24, y - 10, c, { size: 22 }); });
      ctx.restore(); }
    if (PL.on) return; headline(ctx, mapOn ? 'Sesar geser di dunia' : 'Sesar geser', 120, 150, 58, D.fg, t, mapOn ? u(29) : a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'strike-slip fault', mapOn ? 700 : 470, 150, fF(36), PUR));
  });
}
const RIFT = [[['Lembah Retak Afrika Timur', [[39.5, 13], [40.5, 9], [38.5, 6.5], [36.5, 2.5], [36, -2.5], [35.5, -6], [34.5, -9.5], [34.6, -13]]], [35.5, 31.9, 'Laut Mati']]];
function sHorst(ctx, t) {
  scene(ctx, t, 'horst', () => { const a = SC.horst[0]; const ks = ease(clamp((t - u(32) - 0.5) / 2.5));
    faultScene(ctx, 700, 900, 'graben', ks, { w: 1000, Hh: 300 }); arrow(ctx, 230, 700, 90, 700, BLU, 9, 22); arrow(ctx, 1450, 500, 1590, 500, BLU, 9, 22);
    const P = mk(700, 900); show(ctx, t, u(33), 1e9, () => { const p = P(0, 190, 300 - 110 * ks); popAt(ctx, t, u(33), p[0], p[1], () => pill(ctx, 'GRABEN · terban', 0, 0, BLU, 28)); });
    show(ctx, t, u(34), 1e9, () => { const p = P(-380, 190, 300), q = P(380, 190, 300); popAt(ctx, t, u(34), p[0], p[1] - 10, () => pill(ctx, 'HORST', 0, 0, ACC, 28)); popAt(ctx, t, u(34) + 0.2, q[0], q[1] - 10, () => pill(ctx, 'HORST', 0, 0, ACC, 28)); });
    show(ctx, t, u(32), 1e9, () => tag(ctx, 'sepasang sesar normal yang saling berhadapan', 700, 1010, DARK, { size: 20, align: 'center' }));
    const km = pe(t, u(35), 0.6); if (km > 0) { const MB = { x: 1360, y: 560, w: 500, h: 440 }; ctx.save(); ctx.globalAlpha *= km; panel(ctx, MB.x - 8, MB.y - 8, MB.w + 16, MB.h + 16, { acc: BLU }); ctx.save(); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 8); ctx.clip(); const ext = [20, 55, -16, 36]; const pj = G.mapProj(MB, ext); if (W50) G.drawMap(ctx, G.subset(W50, ext), pj, { t, waves: false, depth: 2 }); const [[nm, R0], [dl, dla, dn]] = RIFT[0]; const k = clamp((t - u(35) - 0.3) / 1.5); ctx.strokeStyle = BLU; ctx.lineWidth = 12; ctx.globalAlpha *= 0.55; ctx.lineCap = 'round'; ctx.beginPath(); R0.slice(0, Math.max(2, Math.ceil(R0.length * k))).forEach((q, i) => { const [x, y] = pj(...q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.globalAlpha /= 0.55; const [x, y] = pj(dl, dla); dot(ctx, x, y, 9, BLU); ctx.restore(); tag(ctx, 'Lembah Retak Afrika Timur', MB.x + 14, MB.y + MB.h - 24, BLU, { size: 18 }); const [x2, y2] = G.mapProj(MB, ext)(dl, dla); tag(ctx, dn, x2 + 14, y2 - 16, BLU, { size: 18 }); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Horst dan graben', 120, 150, 58, D.fg, t, a + 0.1);
  });
}
function sBentang(ctx, t) {
  scene(ctx, t, 'bentang', () => { const a = SC.bentang[0], b = SC.bentang[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SL, 107.64, -6.83, 0, lerp(16, 12, k), lerp(190, 205, k), lerp(20, 15, k)); G3.renderSet(ctx, SL, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'MENGENALI SESAR', 'Gawir Lembang dari arah selatan');
    const P = TRACE.map(([lo, la]) => scr(SL, lo, la, 0.0)); const vis = P.filter((p) => p[2] && p[0] > -50 && p[0] < W + 50);
    show(ctx, t, u(37), 1e9, () => { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.setLineDash([16, 10]); ctx.beginPath(); vis.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore(); popAt(ctx, t, u(37), 1500, 300, () => pill(ctx, 'gawir sesar · fault scarp', 0, 0, RED, 26)); });
    show(ctx, t, u(38), 1e9, () => { vis.slice(1, -1).forEach((p, i) => { if (i % 1) return; const k2 = clamp((t - u(38) - i * 0.25) / 0.5); if (k2 <= 0) return; ctx.save(); ctx.globalAlpha *= k2; ctx.fillStyle = 'rgba(233,165,32,0.55)'; ctx.strokeStyle = SUN; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0] - 36, p[1] + 26); ctx.lineTo(p[0] + 36, p[1] + 26); ctx.lineTo(p[0], p[1] - 34); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }); popAt(ctx, t, u(38), 1500, 380, () => pill(ctx, 'faset segitiga · triangular facet', 0, 0, SUN, 24)); });
    show(ctx, t, tw('mata', u(39)), 1e9, () => { vis.forEach((p, i) => { dot(ctx, p[0] + 20, p[1] + 46, 9, WAT); }); popAt(ctx, t, tw('mata', u(39)), 1500, 460, () => pill(ctx, 'mata air berderet', 0, 0, WAT, 24)); });
    show(ctx, t, tw('tergeser', u(39)), 1e9, () => popAt(ctx, t, tw('tergeser', u(39)), 1500, 540, () => pill(ctx, 'sungai tergeser · offset stream', 0, 0, BLU, 24)));
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k === 0) faultScene(ctx, 900, 980, 'normal', 0.8, { w: 1300, Hh: 420, Dp: 520, plane: 0.7 }); else if (k === 1) faultScene(ctx, 900, 980, 'graben', 0.9, { w: 1400, Hh: 420, Dp: 520 }); else faultScene(ctx, 860, 980, 'strike', 0.9, { w: 1300, Hh: 380, Dp: 600, river: true }); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-21', title: 'Kekar, Sesar, Horst, dan Graben', sub: 'kekar vs sesar · hanging wall & foot wall · sesar normal, naik, sungkup, geser · dekstral & sinistral · horst & graben · gawir & faset segitiga', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 5 · Tenaga endogen', next: 'B05-22 · Gempa Bumi dari Sisi Geologi',
  gl: (t) => ['hook', 'bentang'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['kekar', 6], ['bidang', 11], ['jenis', 16], ['geser', 24], ['horst', 31], ['bentang', 36], ['soal', 40], ['jebakan', 49], ['ringkas', 59], ['outro', 66]],
  TERMS: [['Kekar', 'joint', '', 9], ['Sesar', 'fault', '', 10], ['Bidang sesar', 'fault plane', '', 11], ['Sesar normal · naik', 'normal · reverse fault', '', 17], ['Sesar sungkup', 'thrust fault', '', 22], ['Sesar geser', 'strike-slip fault', '', 24], ['Gawir sesar', 'fault scarp', '', 37], ['Faset segitiga', 'triangular facet', '', 38]],
  soal: {
    q: 'Pada citra satelit, beberapa sungai yang mengalir ke selatan tiba-tiba berbelok ke timur sejauh 200 m tepat di sebuah garis lurus, lalu kembali ke selatan. Bagi pengamat di sisi utara garis itu, blok di seberang bergeser ke kanan. Jenis sesarnya adalah?',
    opts: ['Sesar normal', 'Sesar naik', 'Sesar sungkup', 'Sesar geser dekstral', 'Sesar geser sinistral'], ans: 3, optFs: 28,
    ansT: () => u(46),
    steps: () => [[u(47), 'sungai tergeser → gerak MENDATAR → sesar geser', 1, 26], [u(48), 'blok seberang ke KANAN → dekstral (menganan)', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(51), 'Dekstral atau sinistral bergantung sisi pengamat', 'Dilihat dari sisi mana pun, arahnya sama → tetap dekstral', u(52)], [u(56), 'Horst terangkat oleh gaya tekan', 'Horst dan graben = gaya TARIK; horst tinggi karena tidak ikut turun', u(57)]] },
  ringkas: { items: () => [[u(60), 'Kekar: retak tanpa bergeser · sesar: retak dan bergeser'], [u(61), 'Sesar normal: gaya tarik, hanging wall turun'], [u(62), 'Sesar naik & sungkup: gaya tekan, hanging wall naik'], [u(63), 'Sesar geser: dekstral ke kanan, sinistral ke kiri'], [u(64), 'Graben turun, horst tetap tinggi; dikenali dari gawir & faset segitiga']] },
  scenes: { hero: sHero, hook: sHook, kekar: sKekar, bidang: sBidang, jenis: sJenis, geser: sGeser, horst: sHorst, bentang: sBentang },
  async init() { W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    await G3.initGL({ exposure: 0.85 });
    const Ld = await EA.loadEarth('lembang'); SL = EA.earthSet(Ld, { exag: 2.2, sunEl: 30, sunAz: 200, fogNear: 30, fogFar: 110, exposure: 1.05 }); },
});
