// bio.js — flat silhouettes of organisms for Bab 4 (ekosistem) films. All draw centred at (x, y) = feet/base centre, size s ≈ body length.
const TAU = Math.PI * 2;
const P = (ctx, f) => { ctx.beginPath(); f(); };
export const COL = { rice: '#B8A23A', leaf: '#3E8B4E', rat: '#7D6E62', snake: '#4F7A3A', eagle: '#5A4030', owl: '#8A6A48', tiger: '#D9822B', deer: '#A0704A', soil: '#7A5A3C', fung: '#C9A27A', bact: '#6A55C9', bee: '#E9B320', plank: '#4FA39A' };
// rice stalks swaying, ripe = 0 (green) .. 1 (golden)
export function rice(ctx, x, y, s, t = 0, ripe = 1, n = 3) {
  for (let k = 0; k < n; k++) { const dx = (k - (n - 1) / 2) * s * 0.18, sw = Math.sin(t * 1.3 + k * 1.7 + x * 0.01) * s * 0.06;
    ctx.strokeStyle = ripe > 0.5 ? '#8E9A3A' : COL.leaf; ctx.lineWidth = s * 0.035; ctx.lineCap = 'round';
    P(ctx, () => { ctx.moveTo(x + dx, y); ctx.quadraticCurveTo(x + dx, y - s * 0.6, x + dx + sw + s * 0.12, y - s * 0.95); }); ctx.stroke();
    ctx.strokeStyle = COL.leaf; ctx.lineWidth = s * 0.03; P(ctx, () => { ctx.moveTo(x + dx, y - s * 0.2); ctx.quadraticCurveTo(x + dx - s * 0.2, y - s * 0.5, x + dx - s * 0.3, y - s * 0.55); }); ctx.stroke();
    ctx.fillStyle = ripe > 0.5 ? '#D9B23A' : '#9CBF5A';
    for (let g = 0; g < 6; g++) { const gx = x + dx + sw + s * (0.12 + g * 0.03), gy = y - s * (0.95 - g * 0.07); P(ctx, () => ctx.ellipse(gx, gy, s * 0.03, s * 0.05, 0.6, 0, TAU)); ctx.fill(); } }
}
export function rat(ctx, x, y, s, col = COL.rat, t = 0, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); const b = Math.sin(t * 9) * s * 0.02;
  ctx.strokeStyle = col; ctx.lineWidth = s * 0.04; ctx.lineCap = 'round'; P(ctx, () => { ctx.moveTo(-s * 0.4, -s * 0.15); ctx.bezierCurveTo(-s * 0.7, -s * 0.1, -s * 0.75, -s * 0.4, -s * 0.95, -s * 0.3); }); ctx.stroke();
  ctx.fillStyle = col; P(ctx, () => ctx.ellipse(-s * 0.05, -s * 0.2 + b, s * 0.38, s * 0.2, 0, 0, TAU)); ctx.fill();
  P(ctx, () => { ctx.moveTo(s * 0.2, -s * 0.32 + b); ctx.quadraticCurveTo(s * 0.55, -s * 0.25 + b, s * 0.5, -s * 0.12 + b); ctx.lineTo(s * 0.2, -s * 0.08 + b); }); ctx.fill();
  ctx.fillStyle = '#C9A9A0'; P(ctx, () => ctx.arc(s * 0.22, -s * 0.36 + b, s * 0.09, 0, TAU)); ctx.fill();
  ctx.fillStyle = '#1C2A30'; P(ctx, () => ctx.arc(s * 0.36, -s * 0.24 + b, s * 0.03, 0, TAU)); ctx.fill();
  ctx.restore();
}
export function snake(ctx, x, y, s, col = COL.snake, t = 0, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pts = []; for (let i = 0; i <= 40; i++) { const f = i / 40; pts.push([-s * 0.5 + f * s, -s * 0.06 - Math.sin(f * 9 - t * 4) * s * 0.08 * (0.3 + f * 0.7)]); }
  for (let i = 1; i < pts.length; i++) { ctx.lineWidth = s * (0.03 + 0.06 * (i / pts.length)); P(ctx, () => { ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); }); ctx.stroke(); }
  const [hx, hy] = pts[pts.length - 1]; ctx.fillStyle = col; P(ctx, () => ctx.ellipse(hx + s * 0.05, hy, s * 0.09, s * 0.06, 0, 0, TAU)); ctx.fill();
  ctx.fillStyle = '#F3F1EC'; P(ctx, () => ctx.arc(hx + s * 0.08, hy - s * 0.02, s * 0.018, 0, TAU)); ctx.fill();
  ctx.strokeStyle = '#C8452B'; ctx.lineWidth = s * 0.012; P(ctx, () => { ctx.moveTo(hx + s * 0.14, hy); ctx.lineTo(hx + s * 0.2, hy); ctx.lineTo(hx + s * 0.22, hy - s * 0.02); ctx.moveTo(hx + s * 0.2, hy); ctx.lineTo(hx + s * 0.22, hy + s * 0.02); }); ctx.stroke();
  ctx.restore();
}
// soaring raptor seen from below/side; flap 0..1
export function eagle(ctx, x, y, s, col = COL.eagle, flap = 0) {
  ctx.save(); ctx.translate(x, y); const w = Math.sin(flap * TAU) * s * 0.15; ctx.fillStyle = col;
  P(ctx, () => { ctx.moveTo(-s * 0.08, 0); ctx.quadraticCurveTo(-s * 0.3, -s * 0.12 - w, -s * 0.55, -s * 0.05 - w * 1.4); ctx.lineTo(-s * 0.42, s * 0.02 - w); ctx.lineTo(-s * 0.5, s * 0.06 - w); ctx.quadraticCurveTo(-s * 0.25, s * 0.06, -s * 0.06, s * 0.08);
    ctx.lineTo(-s * 0.05, s * 0.2); ctx.lineTo(s * 0.05, s * 0.2); ctx.lineTo(s * 0.06, s * 0.08); ctx.quadraticCurveTo(s * 0.25, s * 0.06, s * 0.5, s * 0.06 - w); ctx.lineTo(s * 0.42, s * 0.02 - w); ctx.lineTo(s * 0.55, -s * 0.05 - w * 1.4); ctx.quadraticCurveTo(s * 0.3, -s * 0.12 - w, s * 0.08, 0); ctx.closePath(); }); ctx.fill();
  ctx.fillStyle = '#F3EEE2'; P(ctx, () => ctx.arc(0, -s * 0.04, s * 0.07, 0, TAU)); ctx.fill(); ctx.fillStyle = '#E9A520'; P(ctx, () => { ctx.moveTo(0, -s * 0.0); ctx.lineTo(s * 0.03, s * 0.02); ctx.lineTo(-s * 0.03, s * 0.02); }); ctx.fill();
  ctx.restore();
}
export function owl(ctx, x, y, s, col = COL.owl) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; P(ctx, () => ctx.ellipse(0, -s * 0.4, s * 0.28, s * 0.4, 0, 0, TAU)); ctx.fill();
  P(ctx, () => { ctx.moveTo(-s * 0.24, -s * 0.7); ctx.lineTo(-s * 0.2, -s * 0.9); ctx.lineTo(-s * 0.08, -s * 0.74); ctx.moveTo(s * 0.24, -s * 0.7); ctx.lineTo(s * 0.2, -s * 0.9); ctx.lineTo(s * 0.08, -s * 0.74); }); ctx.fill();
  ctx.fillStyle = '#F3EEE2'; P(ctx, () => ctx.ellipse(0, -s * 0.3, s * 0.17, s * 0.24, 0, 0, TAU)); ctx.fill();
  [-1, 1].forEach((d) => { ctx.fillStyle = '#FFF6D8'; P(ctx, () => ctx.arc(d * s * 0.1, -s * 0.6, s * 0.09, 0, TAU)); ctx.fill(); ctx.fillStyle = '#1C2A30'; P(ctx, () => ctx.arc(d * s * 0.1, -s * 0.6, s * 0.045, 0, TAU)); ctx.fill(); });
  ctx.fillStyle = '#E9A520'; P(ctx, () => { ctx.moveTo(-s * 0.03, -s * 0.52); ctx.lineTo(s * 0.03, -s * 0.52); ctx.lineTo(0, -s * 0.44); }); ctx.fill(); ctx.restore();
}
// quadruped base used by tiger / deer
function quad(ctx, x, y, s, col, t, dir, { neck = 0.1, legs = 0.3, head = 0.13, tail = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  const g = Math.sin(t * 6) * 0.25; ctx.lineWidth = s * 0.07;
  [[-0.3, g], [-0.22, -g], [0.25, -g], [0.32, g]].forEach(([lx, a]) => { P(ctx, () => { ctx.moveTo(s * lx, -s * legs); ctx.lineTo(s * lx + Math.sin(a) * s * legs, 0); }); ctx.stroke(); });
  P(ctx, () => ctx.ellipse(0, -s * (legs + 0.08), s * 0.42, s * 0.14, 0, 0, TAU)); ctx.fill();
  P(ctx, () => ctx.ellipse(s * 0.42, -s * (legs + 0.12 + neck), s * head * 1.1, s * head, 0, 0, TAU)); ctx.fill();
  if (tail) { ctx.lineWidth = s * 0.04; P(ctx, () => { ctx.moveTo(-s * 0.4, -s * (legs + 0.1)); ctx.quadraticCurveTo(-s * 0.6, -s * (legs + 0.05) + Math.sin(t * 3) * s * 0.05, -s * 0.62 * tail, -s * (legs + 0.25 * tail)); }); ctx.stroke(); }
  ctx.restore();
}
export function tiger(ctx, x, y, s, t = 0, dir = 1) {
  quad(ctx, x, y, s, COL.tiger, t, dir, { neck: 0.04, legs: 0.26, head: 0.14 });
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.strokeStyle = '#2A1C12'; ctx.lineWidth = s * 0.03; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const sx = -s * 0.3 + i * s * 0.12; P(ctx, () => { ctx.moveTo(sx, -s * 0.47); ctx.quadraticCurveTo(sx + s * 0.03, -s * 0.38, sx - s * 0.01, -s * 0.3); }); ctx.stroke(); }
  ctx.fillStyle = '#F6E8D0'; P(ctx, () => ctx.ellipse(s * 0.5, -s * 0.38, s * 0.07, s * 0.05, 0, 0, TAU)); ctx.fill();
  ctx.fillStyle = '#2A1C12'; P(ctx, () => ctx.arc(s * 0.46, -s * 0.47, s * 0.018, 0, TAU)); ctx.fill();
  ctx.fillStyle = COL.tiger; [0.36, 0.48].forEach((ex) => { P(ctx, () => ctx.arc(s * ex, -s * 0.54, s * 0.04, 0, TAU)); ctx.fill(); });
  ctx.restore();
}
export function deer(ctx, x, y, s, t = 0, dir = 1) {
  quad(ctx, x, y, s, COL.deer, t, dir, { neck: 0.22, legs: 0.36, head: 0.09, tail: 0.3 });
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.strokeStyle = COL.deer; ctx.lineWidth = s * 0.06; P(ctx, () => { ctx.moveTo(s * 0.3, -s * 0.48); ctx.lineTo(s * 0.4, -s * 0.66); }); ctx.stroke();
  ctx.strokeStyle = '#6E4A2E'; ctx.lineWidth = s * 0.022; ctx.lineCap = 'round';
  P(ctx, () => { ctx.moveTo(s * 0.4, -s * 0.78); ctx.lineTo(s * 0.34, -s * 0.98); ctx.moveTo(s * 0.36, -s * 0.9); ctx.lineTo(s * 0.26, -s * 0.96); ctx.moveTo(s * 0.44, -s * 0.78); ctx.lineTo(s * 0.52, -s * 0.98); ctx.moveTo(s * 0.5, -s * 0.9); ctx.lineTo(s * 0.6, -s * 0.94); }); ctx.stroke();
  ctx.fillStyle = '#1C2A30'; P(ctx, () => ctx.arc(s * 0.46, -s * 0.72, s * 0.014, 0, TAU)); ctx.fill(); ctx.restore();
}
export function grass(ctx, x, y, s, t = 0, col = COL.leaf) { ctx.strokeStyle = col; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const dx = (i - 3) * s * 0.1, h = s * (0.5 + 0.4 * ((i * 37) % 5) / 5), sw = Math.sin(t * 1.5 + i) * s * 0.05; P(ctx, () => { ctx.moveTo(x + dx, y); ctx.quadraticCurveTo(x + dx, y - h * 0.6, x + dx + sw + (i - 3) * s * 0.03, y - h); }); ctx.stroke(); } }
export function mushroom(ctx, x, y, s, col = COL.fung) { ctx.fillStyle = '#EFE6D6'; ctx.fillRect(x - s * 0.08, y - s * 0.45, s * 0.16, s * 0.45);
  ctx.fillStyle = col; P(ctx, () => { ctx.ellipse(x, y - s * 0.45, s * 0.36, s * 0.26, 0, Math.PI, TAU); }); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; [[-0.15, -0.58], [0.1, -0.62], [0.2, -0.5]].forEach(([a, b]) => { P(ctx, () => ctx.arc(x + s * a, y + s * b, s * 0.04, 0, TAU)); ctx.fill(); }); }
export function bacteria(ctx, x, y, s, t = 0, col = COL.bact) { for (let i = 0; i < 5; i++) { const a = i * 1.3 + t * 0.4, r = s * 0.3 * ((i * 7) % 4) / 3; const bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r * 0.6;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(a); ctx.fillStyle = col; P(ctx, () => ctx.roundRect(-s * 0.12, -s * 0.045, s * 0.24, s * 0.09, s * 0.045)); ctx.fill(); ctx.restore(); } }
export function bee(ctx, x, y, s, t = 0) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(220,235,245,0.85)'; const w = Math.abs(Math.sin(t * 30)) * 0.6 + 0.4;
  P(ctx, () => ctx.ellipse(-s * 0.08, -s * 0.22, s * 0.14, s * 0.2 * w, -0.4, 0, TAU)); ctx.fill(); P(ctx, () => ctx.ellipse(s * 0.08, -s * 0.22, s * 0.14, s * 0.2 * w, 0.4, 0, TAU)); ctx.fill();
  ctx.fillStyle = COL.bee; P(ctx, () => ctx.ellipse(0, 0, s * 0.3, s * 0.18, 0, 0, TAU)); ctx.fill(); ctx.fillStyle = '#1C2A30'; [-0.1, 0.06].forEach((b) => ctx.fillRect(s * b, -s * 0.17, s * 0.07, s * 0.34)); P(ctx, () => ctx.arc(s * 0.3, 0, s * 0.1, 0, TAU)); ctx.fill(); ctx.restore(); }
export function flower(ctx, x, y, s, col = '#D9577A') { ctx.strokeStyle = COL.leaf; ctx.lineWidth = s * 0.05; P(ctx, () => { ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.6); }); ctx.stroke();
  ctx.fillStyle = col; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; P(ctx, () => ctx.ellipse(x + Math.cos(a) * s * 0.13, y - s * 0.6 + Math.sin(a) * s * 0.13, s * 0.11, s * 0.07, a, 0, TAU)); ctx.fill(); }
  ctx.fillStyle = '#E9B320'; P(ctx, () => ctx.arc(x, y - s * 0.6, s * 0.07, 0, TAU)); ctx.fill(); }
export function caterpillar(ctx, x, y, s, t = 0, col = '#7AA83A') { for (let i = 0; i < 6; i++) { const bx = x + (i - 2.5) * s * 0.14, by = y - s * 0.08 - Math.abs(Math.sin(t * 3 + i * 0.8)) * s * 0.06; ctx.fillStyle = i === 5 ? '#5C8A2A' : col; P(ctx, () => ctx.arc(bx, by, s * 0.09, 0, TAU)); ctx.fill(); } }
export function plankton(ctx, x, y, s, t = 0, col = COL.plank) { for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * 0.3, r = s * 0.4 * ((i * 5) % 7) / 6; ctx.fillStyle = col; ctx.globalAlpha *= 1; P(ctx, () => ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, s * 0.05, 0, TAU)); ctx.fill(); } }
export function bigTree(ctx, x, y, s, col = '#2F7A45') { ctx.fillStyle = '#6E4A2E'; ctx.fillRect(x - s * 0.06, y - s * 0.5, s * 0.12, s * 0.5);
  ctx.fillStyle = col; [[0, -0.75, 0.32], [-0.22, -0.6, 0.24], [0.22, -0.6, 0.24], [-0.1, -0.95, 0.22], [0.14, -0.9, 0.22]].forEach(([a, b, r]) => { P(ctx, () => ctx.arc(x + s * a, y + s * b, s * r, 0, TAU)); ctx.fill(); }); }
// bracket of a food-chain arrow with energy label
export function chainArrow(ctx, x1, y1, x2, y2, col, w = 5, p = 1) { if (p <= 0) return; const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  P(ctx, () => { ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); }); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); P(ctx, () => { ctx.moveTo(ex + Math.cos(a) * 6, ey + Math.sin(a) * 6); ctx.lineTo(ex + Math.cos(a + 2.5) * 18, ey + Math.sin(a + 2.5) * 18); ctx.lineTo(ex + Math.cos(a - 2.5) * 18, ey + Math.sin(a - 2.5) * 18); }); ctx.fill(); }
