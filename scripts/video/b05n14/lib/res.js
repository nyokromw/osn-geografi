// res.js — Bab 3 pictograms (resources, energy, mining). All draw centred at (x, y), size s.
import * as M from './motion.js';
const { rrect, text, clamp, lerp } = M;
export function tree(ctx, x, y, s, col = '#2E8A5C', g = 1) { if (g <= 0) return; ctx.save(); ctx.translate(x, y + s * 0.5); ctx.scale(g, g);
  ctx.fillStyle = '#7A5534'; ctx.fillRect(-s * 0.05, -s * 0.35, s * 0.1, s * 0.35);
  ctx.fillStyle = col; [[0, -0.62, 0.3], [-0.16, -0.5, 0.22], [0.16, -0.5, 0.22]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, 7); ctx.fill(); }); ctx.restore(); }
export function fish(ctx, x, y, s, col = '#1F7FA8', t = 0) { ctx.save(); ctx.translate(x, y); const w = Math.sin(t * 6) * 0.08; ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.4, s * 0.2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(s * 0.32, 0); ctx.lineTo(s * 0.55, -s * (0.18 + w)); ctx.lineTo(s * 0.55, s * (0.18 - w)); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.04, s * 0.04, 0, 7); ctx.fill(); ctx.restore(); }
export function sun(ctx, x, y, s, col = '#E9A520', t = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4); ctx.strokeStyle = col; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.32, Math.sin(a) * s * 0.32); ctx.lineTo(Math.cos(a) * s * 0.48, Math.sin(a) * s * 0.48); ctx.stroke(); }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, s * 0.24, 0, 7); ctx.fill(); ctx.restore(); }
export function turbine(ctx, x, y, s, col = '#5E6B70', t = 0) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.lineTo(0, -s * 0.15); ctx.stroke();
  ctx.translate(0, -s * 0.15); ctx.rotate(t * 2.5); ctx.fillStyle = col; for (let i = 0; i < 3; i++) { ctx.rotate(2.094); ctx.beginPath(); ctx.ellipse(0, -s * 0.2, s * 0.045, s * 0.22, 0, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, s * 0.05, 0, 7); ctx.fill(); ctx.restore(); }
export function barrel(ctx, x, y, s, col = '#1C2A30', lvl = 1, liq = '#2B2118') { const w = s * 0.6, h = s * 0.8; ctx.save(); ctx.translate(x - w / 2, y - h / 2);
  ctx.fillStyle = '#E4E0D6'; rrect(ctx, 0, 0, w, h, s * 0.06); ctx.fill(); ctx.save(); rrect(ctx, 0, 0, w, h, s * 0.06); ctx.clip(); ctx.fillStyle = liq; ctx.fillRect(0, h * (1 - lvl), w, h * lvl); ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = s * 0.04; rrect(ctx, 0, 0, w, h, s * 0.06); ctx.stroke(); [0.3, 0.7].forEach((f) => { ctx.beginPath(); ctx.moveTo(0, h * f); ctx.lineTo(w, h * f); ctx.stroke(); }); ctx.restore(); }
export function ore(ctx, x, y, s, col = '#8E8E86', fleck = '#D9A520') { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.beginPath();
  [[-0.42, 0.1], [-0.3, -0.25], [0.05, -0.38], [0.38, -0.18], [0.44, 0.16], [0.18, 0.34], [-0.25, 0.3]].forEach(([a, b], i) => i ? ctx.lineTo(a * s, b * s) : ctx.moveTo(a * s, b * s)); ctx.fill();
  ctx.fillStyle = fleck; [[-0.1, -0.1], [0.15, 0.05], [-0.2, 0.15], [0.2, -0.2]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a * s, b * s, s * 0.06, 0, 7); ctx.fill(); }); ctx.restore(); }
export function coal(ctx, x, y, s) { ore(ctx, x, y, s, '#2A2A28', '#55534E'); }
export function coin(ctx, x, y, s, col = '#D9A520') { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, s * 0.4, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.arc(x, y, s * 0.28, 0, 7); ctx.stroke(); text(ctx, '$', x, y + s * 0.13, `700 ${Math.round(s * 0.38)}px SG`, '#fff', 'center'); ctx.restore(); }
export function drill(ctx, x, y, s, col = '#5E6B70', d = 0) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(-s * 0.25, 0); ctx.lineTo(0, -s * 0.7); ctx.lineTo(s * 0.25, 0); ctx.moveTo(-s * 0.15, -s * 0.28); ctx.lineTo(s * 0.15, -s * 0.28); ctx.stroke();
  if (d > 0) { ctx.strokeStyle = '#1C2A30'; ctx.lineWidth = s * 0.035; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, d); ctx.stroke(); } ctx.restore(); }
export function pumpjack(ctx, x, y, s, col = '#1C2A30', t = 0) { ctx.save(); ctx.translate(x, y); const a = Math.sin(t * 2.2) * 0.28; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = s * 0.05;
  ctx.beginPath(); ctx.moveTo(-s * 0.2, 0); ctx.lineTo(0, -s * 0.45); ctx.lineTo(s * 0.2, 0); ctx.stroke(); ctx.save(); ctx.translate(0, -s * 0.45); ctx.rotate(a); ctx.fillRect(-s * 0.45, -s * 0.04, s * 0.8, s * 0.08);
  ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.1, Math.PI / 2, -Math.PI / 2); ctx.fill(); ctx.restore(); const hx = -s * 0.45 * Math.cos(a), hy = -s * 0.45 - s * 0.45 * Math.sin(-a);
  ctx.beginPath(); ctx.moveTo(hx - s * 0.08, hy); ctx.lineTo(-s * 0.45, 0); ctx.stroke(); ctx.fillRect(-s * 0.55, -s * 0.02, s * 0.85, s * 0.04); ctx.restore(); }
export function truck(ctx, x, y, s, col = '#E9A520') { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.05); ctx.lineTo(-s * 0.4, -s * 0.35); ctx.lineTo(s * 0.18, -s * 0.35); ctx.lineTo(s * 0.18, -s * 0.05); ctx.fill();
  ctx.fillRect(s * 0.2, -s * 0.28, s * 0.25, s * 0.23); ctx.fillStyle = '#1C2A30'; [-0.3, 0.05, 0.32].forEach((f) => { ctx.beginPath(); ctx.arc(f * s, 0, s * 0.1, 0, 7); ctx.fill(); }); ctx.restore(); }
export function battery(ctx, x, y, s, col = '#2E8A5C', lvl = 1) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#1C2A30'; ctx.lineWidth = s * 0.05; rrect(ctx, -s * 0.22, -s * 0.38, s * 0.44, s * 0.76, s * 0.06); ctx.stroke();
  ctx.fillStyle = '#1C2A30'; ctx.fillRect(-s * 0.08, -s * 0.46, s * 0.16, s * 0.08); ctx.fillStyle = col; const h = s * 0.66 * lvl; ctx.fillRect(-s * 0.17, s * 0.33 - h, s * 0.34, h); ctx.restore(); }
export function car(ctx, x, y, s, col = '#1F7FA8') { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; rrect(ctx, -s * 0.5, -s * 0.2, s, s * 0.22, s * 0.06); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.2); ctx.lineTo(-s * 0.18, -s * 0.4); ctx.lineTo(s * 0.2, -s * 0.4); ctx.lineTo(s * 0.32, -s * 0.2); ctx.fill();
  ctx.fillStyle = '#1C2A30'; [-0.3, 0.3].forEach((f) => { ctx.beginPath(); ctx.arc(f * s, s * 0.04, s * 0.11, 0, 7); ctx.fill(); }); ctx.fillStyle = '#E9A520'; ctx.beginPath(); ctx.moveTo(s * 0.02, -s * 0.36); ctx.lineTo(-s * 0.06, -s * 0.24); ctx.lineTo(s * 0.02, -s * 0.24); ctx.lineTo(-s * 0.04, -s * 0.1); ctx.lineTo(s * 0.1, -s * 0.28); ctx.lineTo(s * 0.02, -s * 0.28); ctx.fill(); ctx.restore(); }
export function factory(ctx, x, y, s, col = '#5E6B70', t = 0) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.3); ctx.lineTo(-s * 0.5, -s * 0.05); ctx.lineTo(-s * 0.25, s * 0.08); ctx.lineTo(-s * 0.25, -s * 0.05); ctx.lineTo(0, s * 0.08); ctx.lineTo(0, -s * 0.05); ctx.lineTo(s * 0.25, s * 0.08); ctx.lineTo(s * 0.5, s * 0.08); ctx.lineTo(s * 0.5, s * 0.3); ctx.fill();
  ctx.fillRect(s * 0.3, -s * 0.4, s * 0.1, s * 0.5); for (let i = 0; i < 3; i++) { const k = ((t * 0.5 + i / 3) % 1); ctx.fillStyle = `rgba(150,150,145,${0.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(s * 0.35 + k * s * 0.3, -s * 0.45 - k * s * 0.4, s * (0.06 + k * 0.1), 0, 7); ctx.fill(); } ctx.restore(); }
export function gauge(ctx, x, y, r, v, col = '#D6302A', lbl = '') { ctx.save(); ctx.translate(x, y); ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.strokeStyle = '#E4E0D6'; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, Math.PI + Math.PI * clamp(v)); ctx.stroke(); const a = Math.PI + Math.PI * clamp(v); ctx.strokeStyle = '#1C2A30'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); ctx.stroke();
  ctx.fillStyle = '#1C2A30'; ctx.beginPath(); ctx.arc(0, 0, r * 0.1, 0, 7); ctx.fill(); if (lbl) text(ctx, lbl, 0, r * 0.45, `700 ${Math.round(r * 0.26)}px JB`, '#1C2A30', 'center'); ctx.restore(); }
// sedimentary layer cross-section helper: draws filled band between two polylines
export function band(ctx, top, bot, col) { ctx.fillStyle = col; ctx.beginPath(); top.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath(); ctx.fill(); }
export function wavy(x0, x1, y, amp, n = 60, ph = 0, fn = null) { const P = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); P.push([x, y + (fn ? fn(i / n) : 0) + Math.sin(i / n * 9 + ph) * amp]); } return P; }
