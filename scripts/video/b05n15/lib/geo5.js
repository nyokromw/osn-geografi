// Bab 5 geology drawing helpers (cross-sections, volcano, earth cutaway, arrows, waves).
import * as M from './motion.js';
import { D, fS, fM, fF } from './kit4.js';
const { text, clamp, lerp, rrect } = M;
export const COL = { crust: '#B98A5A', ocrust: '#5B6770', lmant: '#A4563A', mant: '#D06A3A', astheno: '#E08A4A', ocore: '#F0A830', icore: '#F7D774', sea: '#7FB6D6', sed: '#D9C08A', lime: '#E6DDC2', magma: '#E2452B', rock: '#8C7A66' };
export function arrow(ctx, x0, y0, x1, y1, col, w = 6, hs = 18, p = 1) { if (p <= 0) return; const x = lerp(x0, x1, p), y = lerp(y0, y1, p); const a = Math.atan2(y - y0, x - x0);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x - Math.cos(a) * hs * 0.6, y - Math.sin(a) * hs * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a - 0.45) * hs, y - Math.sin(a - 0.45) * hs); ctx.lineTo(x - Math.cos(a + 0.45) * hs, y - Math.sin(a + 0.45) * hs); ctx.closePath(); ctx.fill(); }
export function dot(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
export function pill(ctx, s, x, y, col, size = 26) { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); }
// filled polygon from top polyline down to bottom polyline
export function band(ctx, top, bot, col) { ctx.fillStyle = col; ctx.beginPath(); top.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath(); ctx.fill(); }
export function line(ctx, pts, col, w = 2, dash = null) { ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); }
export function poly(x0, x1, f, n = 80) { const P = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); P.push([x, f(x)]); } return P; }
// strato volcano silhouette; erupt 0..1 adds plume
export function volcano(ctx, cx, yb, w, h, col, t = 0, erupt = 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - w / 2, yb); ctx.quadraticCurveTo(cx - w * 0.12, yb - h * 0.55, cx - w * 0.06, yb - h); ctx.lineTo(cx + w * 0.06, yb - h); ctx.quadraticCurveTo(cx + w * 0.12, yb - h * 0.55, cx + w / 2, yb); ctx.closePath(); ctx.fill();
  if (erupt > 0) { ctx.save(); ctx.globalAlpha *= erupt; for (let i = 0; i < 9; i++) { const k = ((t * 0.35 + i / 9) % 1); const r = w * (0.05 + 0.12 * k); ctx.fillStyle = `rgba(90,85,80,${0.55 * (1 - k)})`; ctx.beginPath(); ctx.arc(cx + Math.sin(i * 2.1 + t) * w * 0.05 * k + k * w * 0.1, yb - h - k * h * 1.1, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = COL.magma; ctx.beginPath(); ctx.moveTo(cx - w * 0.06, yb - h); ctx.lineTo(cx + w * 0.06, yb - h); ctx.lineTo(cx + w * 0.02, yb - h - h * 0.12); ctx.lineTo(cx - w * 0.03, yb - h - h * 0.08); ctx.closePath(); ctx.fill(); ctx.restore(); } }
// earth cutaway (quarter wedge removed); layers: [[rFrac, col, name]] outer→inner
export function earthCut(ctx, cx, cy, R, layers, { open = 1, a0 = -Math.PI / 2, a1 = 0 } = {}) {
  ctx.save(); ctx.fillStyle = '#3F78A8'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.1, cx, cy, R); g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  if (open > 0) { const b = lerp(a0, a1, open); layers.forEach(([f, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * f, a0, b); ctx.closePath(); ctx.fill(); }); }
  ctx.restore(); }
// seismic waves
export function pWave(ctx, x0, y, w, t, col, amp = 30) { // compression: vertical lines dense/sparse
  ctx.strokeStyle = col; ctx.lineWidth = 3; for (let i = 0; i < 48; i++) { const b = i / 48; const x = x0 + b * w + Math.sin((b * 6 - t * 1.2) * Math.PI * 2) * w * 0.012; ctx.beginPath(); ctx.moveTo(x, y - amp); ctx.lineTo(x, y + amp); ctx.stroke(); } }
export function sWave(ctx, x0, y, w, t, col, amp = 30) { ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const b = i / 200; const yy = y + Math.sin((b * 4 - t * 0.8) * Math.PI * 2) * amp; i ? ctx.lineTo(x0 + b * w, yy) : ctx.moveTo(x0, yy); } ctx.stroke(); }
export function star(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
export function card(ctx, x, y, w, h, kick, title, col, en = null) { ctx.fillStyle = '#fff'; rrect(ctx, x, y, w, h, 12); ctx.fill(); ctx.fillStyle = col; rrect(ctx, x, y, 10, h, 5); ctx.fill(); text(ctx, kick, x + 30, y + 42, fM(17, 700), col); text(ctx, title, x + 30, y + 92, fS(34, 700), D.fg); if (en) text(ctx, en, x + 30, y + 128, fF(24), D.muted); }
