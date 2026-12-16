import * as M from './motion.js';
const { clamp, rrect } = M;
const D2R = Math.PI / 180;
let CT = null; export const setCT = (c) => { CT = c; };
// ---------------------------------------------------------------- sphere rotations (quaternions) for the drift map
export const V = (lo, la) => [Math.cos(la * D2R) * Math.cos(lo * D2R), Math.cos(la * D2R) * Math.sin(lo * D2R), Math.sin(la * D2R)];
export const LL = (p) => [Math.atan2(p[1], p[0]) / D2R, Math.asin(clamp(p[2], -1, 1)) / D2R];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const qax = (ax, an) => { const n = Math.hypot(...ax) || 1, s = Math.sin(an / 2); return [Math.cos(an / 2), ax[0] / n * s, ax[1] / n * s, ax[2] / n * s]; };
const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const qrot = (q, p) => { const [w, x, y, z] = q, uu = [x, y, z]; const d = dotp(uu, p), c = cross(uu, p), s = w * w - dotp(uu, uu); return [2 * d * x + s * p[0] + 2 * w * c[0], 2 * d * y + s * p[1] + 2 * w * c[1], 2 * d * z + s * p[2] + 2 * w * c[2]]; };
const qpow = (q, f) => { const an = 2 * Math.acos(clamp(q[0], -1, 1)), s = Math.sin(an / 2); if (Math.abs(s) < 1e-9) return [1, 0, 0, 0]; return qax([q[1] / s, q[2] / s, q[3] / s], an * f); };
export const PG = { AF: [20, 0, 20, 0, 0], EU: [60, 50, 60, 50, 0], SA: [-58, -15, -9, -6, -48], NA: [-95, 45, -50, 36, -18], IN: [78, 20, 55, -30, -80], AU: [134, -25, 102, -45, 50], AN: [30, -85, 35, -57, 10] };
export const QP = {}; for (const k in PG) { const [a1, a2, b1, b2, sp] = PG[k]; const A = V(a1, a2), B = V(b1, b2); const ax = cross(A, B); const qm = Math.hypot(...ax) > 1e-9 ? qax(ax, Math.acos(clamp(dotp(A, B), -1, 1))) : [1, 0, 0, 0]; QP[k] = qmul(qax(B, sp * D2R), qm); }
export const LAUR = ['NA', 'EU'];
export const XT = [-130, 110, -75, 85];
export function mp(box, lon, lat) { return [box.x + (lon - XT[0]) / (XT[1] - XT[0]) * box.w, box.y + (XT[3] - lat) / (XT[3] - XT[2]) * box.h]; }
export function ptAt(box, c, lon, lat, k) { const q = qpow(QP[c], 1 - k); const [lo, la] = LL(qrot(q, V(lon, lat))); return mp(box, lo, la); }
export function drift(ctx, box, kf, colf, t) { ctx.save(); rrect(ctx, box.x, box.y, box.w, box.h, 22); ctx.clip(); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = box.y + (i + 0.5) * box.h / 12; ctx.beginPath(); for (let x = box.x; x <= box.x + box.w; x += 24) { const yy = y + 4 * Math.sin(x * 0.02 + t * 0.8 + i); x === box.x ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
  if (CT) for (const c in CT) { const k = kf(c), q = qpow(QP[c], 1 - k); ctx.beginPath(); for (const r of CT[c]) { let pl = null; r.forEach(([lo, la], i) => { let [x, y] = LL(qrot(q, V(lo, la))); if (pl !== null) { while (x - pl > 180) x -= 360; while (x - pl < -180) x += 360; } pl = x; const [X, Y] = mp(box, x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); }
    ctx.save(); ctx.translate(4, 6); ctx.fillStyle = 'rgba(29,65,56,0.18)'; ctx.fill(); ctx.restore(); ctx.fillStyle = colf(c); ctx.fill(); ctx.strokeStyle = '#A8916A'; ctx.lineWidth = 1.2; ctx.stroke(); }
  ctx.restore(); }
