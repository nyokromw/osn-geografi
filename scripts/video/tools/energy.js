// Shared energy pictograms for Bab 3 energy films (B03-05..08). All draw in canvas units, centred where noted.
import * as M from './motion.js';
const { E, lerp, clamp, text, rrect, hash01, mix } = M;
export const COL = { steel: '#5E6B70', dark: '#1C2A30', coal: '#2A2724', steam: '#F4F6F8', water: '#5FA8CF', deep: '#1F7FA8', fire: '#E8742A', sun: '#E9A520', pv: '#23466B', grn: '#2E8A5C', red: '#C8452B', earth: '#B9A27A', magma: '#D9481F' };
const C = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); };
// steam/smoke puff column rising from (x,y)
export function puffs(ctx, x, y, s, t, col = 'rgba(244,246,248,0.9)', n = 7, spread = 1) { ctx.save(); for (let i = 0; i < n; i++) { const ph = (t * 0.35 + i / n) % 1; ctx.globalAlpha = (1 - ph) * 0.85; ctx.fillStyle = col; C(ctx, x + Math.sin(i * 2.3 + t) * s * 0.25 * spread + ph * s * 0.6 * spread, y - ph * s * 2.4, s * (0.25 + ph * 0.55)); ctx.fill(); } ctx.restore(); }
// turbine wheel (side view = disc with blades) rotating
export function rotor(ctx, x, y, r, t, col = COL.steel, speed = 3, n = 10) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#E4E0D6'; C(ctx, 0, 0, r); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = r * 0.08; ctx.stroke(); ctx.rotate(t * speed); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { ctx.rotate(Math.PI * 2 / n); ctx.beginPath(); ctx.moveTo(r * 0.18, -r * 0.06); ctx.quadraticCurveTo(r * 0.6, -r * 0.3, r * 0.9, -r * 0.12); ctx.lineTo(r * 0.9, r * 0.04); ctx.quadraticCurveTo(r * 0.55, -r * 0.08, r * 0.18, r * 0.06); ctx.fill(); }
  C(ctx, 0, 0, r * 0.2); ctx.fill(); ctx.restore(); }
// generator box with coil glyph; glow when on
export function genBox(ctx, x, y, w, h, on = 1, t = 0, acc = COL.sun) { ctx.save(); ctx.fillStyle = COL.dark; rrect(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.fill(); ctx.strokeStyle = mix('#ffffff', acc, 0.4); ctx.lineWidth = 4; ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const f = i / 40; const xx = x - w * 0.32 + f * w * 0.64, yy = y + Math.sin(f * Math.PI * 8 + t * 6) * h * 0.18; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
  if (on > 0) { ctx.globalAlpha = on * (0.5 + 0.5 * Math.sin(t * 8)); ctx.fillStyle = acc; C(ctx, x + w / 2 - 18, y - h / 2 + 18, 8); ctx.fill(); } ctx.restore(); }
// lightning bolt
export function bolt(ctx, x, y, s, col = COL.sun) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + s * 0.1, y - s * 0.5); ctx.lineTo(x - s * 0.25, y + s * 0.05); ctx.lineTo(x, y + s * 0.05); ctx.lineTo(x - s * 0.1, y + s * 0.5); ctx.lineTo(x + s * 0.25, y - s * 0.08); ctx.lineTo(x, y - s * 0.08); ctx.closePath(); ctx.fill(); ctx.restore(); }
// transmission pylon (x = centre, y = ground)
export function pylon(ctx, x, y, s, col = COL.steel) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, s * 0.03); ctx.beginPath(); ctx.moveTo(x - s * 0.25, y); ctx.lineTo(x, y - s); ctx.lineTo(x + s * 0.25, y); ctx.moveTo(x - s * 0.18, y - s * 0.3); ctx.lineTo(x + s * 0.18, y - s * 0.3); ctx.moveTo(x - s * 0.35, y - s * 0.7); ctx.lineTo(x + s * 0.35, y - s * 0.7); ctx.moveTo(x - s * 0.25, y - s * 0.85); ctx.lineTo(x + s * 0.25, y - s * 0.85);
  ctx.moveTo(x - s * 0.18, y - s * 0.3); ctx.lineTo(x + s * 0.1, y - s * 0.55); ctx.moveTo(x + s * 0.18, y - s * 0.3); ctx.lineTo(x - s * 0.1, y - s * 0.55); ctx.stroke(); ctx.restore(); }
// coal power plant: building + chimney (+ smoke) ; y = ground
export function plant(ctx, x, y, s, t, smoke = 1, col = COL.steel) { ctx.save(); ctx.fillStyle = col; ctx.fillRect(x - s * 0.5, y - s * 0.35, s * 0.6, s * 0.35); ctx.fillRect(x - s * 0.5, y - s * 0.5, s * 0.25, s * 0.15); ctx.fillStyle = mix(col, '#ffffff', 0.15); ctx.beginPath(); ctx.moveTo(x + s * 0.15, y); ctx.lineTo(x + s * 0.22, y - s * 0.95); ctx.lineTo(x + s * 0.32, y - s * 0.95); ctx.lineTo(x + s * 0.39, y); ctx.fill();
  ctx.fillStyle = COL.red; ctx.fillRect(x + s * 0.215, y - s * 0.9, s * 0.11, s * 0.05); ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 3; i++) ctx.fillRect(x - s * 0.42 + i * s * 0.17, y - s * 0.25, s * 0.1, s * 0.1); ctx.restore(); if (smoke > 0) { ctx.save(); ctx.globalAlpha *= smoke; puffs(ctx, x + s * 0.27, y - s * 0.97, s * 0.16, t, 'rgba(120,120,118,0.75)', 7, 1.4); ctx.restore(); } }
// cooling-tower style stack (geothermal) ; y = ground
export function coolTower(ctx, x, y, s, t, col = '#C9CFD2') { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.4, y); ctx.quadraticCurveTo(x - s * 0.18, y - s * 0.5, x - s * 0.28, y - s); ctx.lineTo(x + s * 0.28, y - s); ctx.quadraticCurveTo(x + s * 0.18, y - s * 0.5, x + s * 0.4, y); ctx.fill(); ctx.restore(); puffs(ctx, x, y - s, s * 0.3, t, 'rgba(250,250,250,0.92)', 8, 0.8); }
// solar panel (tilted rectangle grid) centred at x,y
export function panelPV(ctx, x, y, w, h, col = COL.pv, glint = 0) { ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -0.35, 1, 0, 0); ctx.fillStyle = col; rrect(ctx, -w / 2, -h / 2, w, h, 4); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + w * i / 4, -h / 2); ctx.lineTo(-w / 2 + w * i / 4, h / 2); ctx.stroke(); } for (let j = 1; j < 3; j++) { ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + h * j / 3); ctx.lineTo(w / 2, -h / 2 + h * j / 3); ctx.stroke(); }
  if (glint > 0) { ctx.globalAlpha = glint; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; rrect(ctx, -w / 2, -h / 2, w, h, 4); ctx.fill(); } ctx.restore(); }
// big wind turbine; y = ground
export function windT(ctx, x, y, s, t, col = '#EEF1F2', speed = 1.2, edge = '#9AA6AB') { ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - s * 0.025, y); ctx.lineTo(x - s * 0.012, y - s); ctx.lineTo(x + s * 0.012, y - s); ctx.lineTo(x + s * 0.025, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.translate(x, y - s); ctx.rotate(t * speed); for (let i = 0; i < 3; i++) { ctx.rotate(2.094); ctx.beginPath(); ctx.moveTo(-s * 0.02, 0); ctx.quadraticCurveTo(-s * 0.04, -s * 0.25, 0, -s * 0.5); ctx.quadraticCurveTo(s * 0.02, -s * 0.25, s * 0.02, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = edge; C(ctx, 0, 0, s * 0.03); ctx.fill(); ctx.restore(); }
// volcano cone with optional glow ; y = base
export function volcano(ctx, x, y, w, h, col = '#7A6A58', glow = 0, t = 0) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * 0.12, y - h * 0.7, x - w * 0.07, y - h); ctx.lineTo(x + w * 0.07, y - h); ctx.quadraticCurveTo(x + w * 0.12, y - h * 0.7, x + w / 2, y); ctx.fill();
  if (glow > 0) { ctx.globalAlpha = glow; ctx.fillStyle = COL.magma; ctx.beginPath(); ctx.ellipse(x, y - h, w * 0.07, h * 0.04, 0, 0, 7); ctx.fill(); puffs(ctx, x, y - h, w * 0.06, t, 'rgba(200,200,200,0.8)', 6, 1); } ctx.restore(); }
// cargo ship (barge) ; y = waterline
export function ship(ctx, x, y, s, col = COL.dark, cargo = COL.coal) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.12); ctx.lineTo(x + s * 0.5, y - s * 0.12); ctx.lineTo(x + s * 0.4, y + s * 0.06); ctx.lineTo(x - s * 0.45, y + s * 0.06); ctx.fill(); ctx.fillStyle = cargo; ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.12); ctx.quadraticCurveTo(x - s * 0.1, y - s * 0.32, x + s * 0.3, y - s * 0.12); ctx.fill(); ctx.restore(); }
// photon arrow (wavy) from a to b, phase p
export function photon(ctx, ax, ay, bx, by, p, col = COL.sun) { const n = 30, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= n; i++) { const f = i / n * p; const w = Math.sin(f * L / 14) * 8; const x = ax + ux * f * L - uy * w, y = ay + uy * f * L + ux * w; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
// pie / donut chart. parts: [[value, col, label]] ; k = draw progress
export function donut(ctx, x, y, r, parts, k = 1, hole = 0.55, start = -Math.PI / 2) { const tot = parts.reduce((s, p) => s + p[0], 0); let a = start; const out = [];
  parts.forEach(([v, c]) => { const da = (v / tot) * Math.PI * 2 * k; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a, a + da); ctx.closePath(); ctx.fill(); out.push(a + da / 2); a += (v / tot) * Math.PI * 2; });
  ctx.fillStyle = M.D ? M.D.bg : '#F3F1EC'; if (hole > 0) { ctx.fillStyle = '#F3F1EC'; C(ctx, x, y, r * hole); ctx.fill(); } return out; }
// horizontal bar
export function hbar(ctx, x, y, w, h, f, col, bg = '#E4E0D6') { ctx.fillStyle = bg; rrect(ctx, x, y, w, h, h / 2); ctx.fill(); if (f > 0) { ctx.fillStyle = col; rrect(ctx, x, y, Math.max(h, w * f), h, h / 2); ctx.fill(); } }
// big red X
export function xmark(ctx, x, y, s, k = 1, col = COL.red) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - s / 2, y - s / 2); ctx.lineTo(x - s / 2 + s * Math.min(1, k * 2), y - s / 2 + s * Math.min(1, k * 2)); if (k > 0.5) { const q = (k - 0.5) * 2; ctx.moveTo(x + s / 2, y - s / 2); ctx.lineTo(x + s / 2 - s * q, y - s / 2 + s * q); } ctx.stroke(); ctx.restore(); }
// small house with lit window
export function home(ctx, x, y, s, lit = 0, col = '#5E6B70') { ctx.save(); ctx.fillStyle = col; ctx.fillRect(x - s * 0.4, y - s * 0.5, s * 0.8, s * 0.5); ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.5); ctx.lineTo(x, y - s * 0.9); ctx.lineTo(x + s * 0.5, y - s * 0.5); ctx.fill(); ctx.fillStyle = lit > 0 ? mix('#3A4246', '#F6C343', lit) : '#3A4246'; ctx.fillRect(x - s * 0.15, y - s * 0.38, s * 0.3, s * 0.22); ctx.restore(); }
// palm tree (oil palm) ; y = ground
export function palm(ctx, x, y, s, col = '#3E8B4E') { ctx.save(); ctx.strokeStyle = '#7A5A38'; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * 0.05, y - s * 0.5, x, y - s * 0.8); ctx.stroke(); ctx.fillStyle = col;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45; ctx.save(); ctx.translate(x, y - s * 0.8); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(s * 0.25, 0, s * 0.28, s * 0.06, 0.25, 0, 7); ctx.fill(); ctx.restore(); } ctx.fillStyle = '#C8452B'; C(ctx, x, y - s * 0.76, s * 0.06); ctx.fill(); ctx.restore(); }
// atom glyph
export function atom(ctx, x, y, s, t, col = '#6A4C93') { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = s * 0.05; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y, s * 0.5, s * 0.18, i * 1.047 + t * 0.4, 0, 7); ctx.stroke(); } ctx.fillStyle = col; C(ctx, x, y, s * 0.1); ctx.fill(); ctx.restore(); }
// H2 bubble
export function h2(ctx, x, y, s, col = '#3B8FC8') { ctx.save(); ctx.fillStyle = col; C(ctx, x - s * 0.18, y, s * 0.28); ctx.fill(); C(ctx, x + s * 0.18, y, s * 0.28); ctx.fill(); text(ctx, 'H₂', x, y + s * 0.12, `700 ${Math.round(s * 0.34)}px "Space Grotesk"`, '#fff', 'center'); ctx.restore(); }
// sea wave band
export function seaBand(ctx, x0, x1, y, h, t, col = COL.water, amp = 8, ph = 0) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y + h); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 2 + ph) * amp); ctx.lineTo(x1, y + h); ctx.closePath(); ctx.fill(); ctx.restore(); }
