// Bab 5 tectonics cross-sections: subduction (ocean–continent / ocean–ocean), collision, rifts, ridge, plate globe lines.
import * as M from './motion.js';
import { fM, fS } from './kit4.js';
import { arrow, dot } from './geo5.js';
const { text, clamp, lerp, rrect } = M;
export const TC = { sky: '#DCEBF5', sea: '#6FA3CC', seaD: '#4F86B4', oc: '#4A6278', ocH: '#D8553A', cont: '#A88760', contD: '#8A6B48', sed: '#D9C08A', sedL: '#B59B63', mant: '#E9A060', mantD: '#C9542F', magma: '#E2452B', water: '#3D8FD6', vol: '#7B5B3B' };
export const mixC = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
const poly = (ctx, P, col) => { ctx.fillStyle = col; ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
export function volcano(ctx, x, yb, w, h, t, erupt = 0) { poly(ctx, [[x - w / 2, yb], [x - w * 0.08, yb - h], [x + w * 0.08, yb - h], [x + w / 2, yb]], TC.vol);
  if (erupt > 0) { for (let i = 0; i < 7; i++) { const q = (t * 0.6 + i / 7) % 1; ctx.fillStyle = `rgba(90,85,80,${0.5 * (1 - q) * erupt})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2 + t) * 20 * q, yb - h - 20 - q * 120, 10 + 26 * q, 0, 7); ctx.fill(); } ctx.fillStyle = TC.magma; ctx.fillRect(x - 5, yb - h - 4, 10, 8); } }
// geometry of a subduction section in box B. type 'oc' (ocean→continent) or 'oo' (ocean→ocean)
export function subGeom(B, type = 'oc') {
  const sy = B.y + B.h * 0.24, km = (B.y + B.h - sy) / 300; // px per km below sea level
  const xt = B.x + B.w * 0.38, fl = sy + 5 * km, th = 70 * km * 0.6; // ocean floor depth (5 km, exaggerated), plate thickness
  const Rb = B.w * 0.3, amax = 0.72;
  const L0 = xt - B.x;
  const P = (s) => { if (s <= L0) return [B.x + s, fl + th / 2, 0]; const q = s - L0, arcL = Rb * amax; if (q <= arcL) { const a = q / Rb; return [xt + Rb * Math.sin(a), fl + th / 2 + Rb * (1 - Math.cos(a)), a]; } const x0 = xt + Rb * Math.sin(amax), y0 = fl + th / 2 + Rb * (1 - Math.cos(amax)), r = q - arcL; return [x0 + r * Math.cos(amax), y0 + r * Math.sin(amax), amax]; };
  const top = (s) => { const [x, y, a] = P(s); return [x + Math.sin(a) * th / 2, y - Math.cos(a) * th / 2]; };
  const depthS = (dkm) => { let lo = L0, hi = L0 + B.w * 2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; (top(m)[1] - sy) / km < dkm ? lo = m : hi = m; } return lo; };
  const arcS = depthS(115), arcX = top(arcS)[0];
  return { B, type, sy, km, xt, fl, th, P, top, depthS, arcX, L0 };
}
export function subd(ctx, G, t, { flow = 1, erupt = 1, prism = 1, basin = 1, hot = 0 } = {}) {
  const { B, type, sy, km, xt, fl, th, P, arcX, L0 } = G; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip();
  ctx.fillStyle = TC.sky; ctx.fillRect(B.x, B.y, B.w, sy - B.y); ctx.fillStyle = TC.sea; ctx.fillRect(B.x, sy, B.w, B.h);
  const g = ctx.createLinearGradient(0, fl, 0, B.y + B.h); g.addColorStop(0, TC.mant); g.addColorStop(1, TC.mantD); ctx.fillStyle = g; ctx.fillRect(B.x, fl + th - 2, B.w, B.h);
  // overriding plate
  const right = B.x + B.w, ob = fl + th * (type === 'oc' ? 1.9 : 1.0);
  if (type === 'oc') { const land = sy - 14; poly(ctx, [[xt + 8, fl + 2], [xt + B.w * 0.16, sy + 26], [arcX - B.w * 0.06, sy + 8], [arcX - B.w * 0.035, land], [right, land - 6], [right, ob + 30], [arcX, ob + 20], [xt + B.w * 0.12, fl + th * 0.9]], TC.cont); poly(ctx, [[arcX - B.w * 0.03, land + 30], [right, land + 24], [right, ob + 30], [arcX, ob + 20]], TC.contD); }
  else { poly(ctx, [[xt + 8, fl + 2], [right, fl - 4], [right, fl + th * 1.05], [xt + B.w * 0.1, fl + th * 0.9]], TC.oc); }
  // forearc basin sediments
  if (basin > 0) { ctx.save(); ctx.globalAlpha *= basin; const b0 = xt + B.w * 0.11, b1 = arcX - B.w * 0.045; const by = type === 'oc' ? sy + 24 : fl - 6; poly(ctx, [[b0, by - 4], [b1, by - 8], [b1 - 20, by + 34], [b0 + 20, by + 36]], TC.sedL); ctx.restore(); }
  // accretionary prism (wedge of scraped sediment) + outer-arc ridge
  if (prism > 0) { ctx.save(); ctx.globalAlpha *= prism; const p0 = xt - 4, p1 = xt + B.w * 0.12, ph = (fl - sy) + 22; poly(ctx, [[p0, fl + 2], [p0 + (p1 - p0) * 0.55, fl - ph], [p1, fl - ph * 0.55], [p1, fl + th * 0.7]], TC.sed);
    ctx.strokeStyle = 'rgba(120,90,40,0.6)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(p0 + i * 14, fl); ctx.quadraticCurveTo(p0 + (p1 - p0) * 0.5, fl - ph * (0.25 + i * 0.15), p1, fl - ph * 0.3 + i * 10); ctx.stroke(); } ctx.restore(); }
  // down-going plate (sea floor sediments on top)
  const T = [], Bt = [], s1 = L0 + B.w * 1.2; for (let s = 0; s <= s1; s += 8) { const [x, y, a] = P(s); const nx = Math.sin(a), ny = -Math.cos(a); T.push([x + nx * th / 2, y + ny * th / 2]); Bt.push([x - nx * th / 2, y - ny * th / 2]); }
  ctx.fillStyle = TC.oc; ctx.beginPath(); T.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); Bt.slice().reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
  if (hot > 0) { ctx.save(); ctx.globalAlpha *= hot; for (let i = 0; i < T.length - 1; i += 1) { const k = i / T.length; ctx.strokeStyle = mixC('#4A6278', '#E9A060', clamp((k - 0.45) * 2.2)); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...T[i]); ctx.lineTo(...Bt[i]); ctx.stroke(); } ctx.restore(); }
  ctx.strokeStyle = TC.sed; ctx.lineWidth = 4; ctx.beginPath(); T.slice(0, Math.ceil(L0 / 8)).forEach(([x, y], i) => i ? ctx.lineTo(x, y - 2) : ctx.moveTo(x, y - 2)); ctx.stroke();
  if (flow > 0) for (let m = 0; m < 40; m++) { const s = (t * 32 + m * 60) % (s1 + 200); if (s > s1) continue; const [x, y, a] = P(s); const nx = Math.sin(a), ny = -Math.cos(a); ctx.strokeStyle = `rgba(255,255,255,${0.45 * flow})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + nx * th / 2, y + ny * th / 2); ctx.lineTo(x - nx * th / 2, y - ny * th / 2); ctx.stroke(); }
  // arc volcano (land or island)
  const vb = type === 'oc' ? sy - 14 : fl; volcano(ctx, arcX, vb, type === 'oc' ? 170 : 220, type === 'oc' ? 90 : (fl - sy) + 70, t, erupt);
  ctx.restore(); }
// earthquakes along the slab top: k 0..1 reveals shallow→deep
export function quakes(ctx, G, t, k, { n = 34, maxKm = 300 } = {}) { if (k <= 0) return; const { top, depthS, sy, km } = G;
  for (let i = 0; i < n; i++) { const f = i / (n - 1), d = 5 + f * (maxKm - 5); if (f > k) break; const s = depthS(d); const [x, y] = top(s); const j = Math.sin(i * 12.9898) * 43758.5453 % 1, jj = Math.sin(i * 78.233) * 12345.678 % 1; const yy = y + 6 + Math.abs(jj) * 26, xx = x + j * 18;
    const col = d < 70 ? '#E2452B' : d < 300 * 0.55 ? '#E9A520' : '#2E5E9A'; const pulse = (t * 0.8 + i * 0.37) % 1;
    ctx.strokeStyle = col; ctx.globalAlpha = 0.6 * (1 - pulse); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xx, yy, 6 + pulse * 16, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(xx, yy, 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); } }
// water released from the slab at 100–150 km, partial melt, magma rising to the arc
export function melt(ctx, G, t, k) { if (k <= 0) return; const { top, depthS, arcX, sy, type, fl } = G; ctx.save(); ctx.globalAlpha *= k;
  const s0 = depthS(100), s1 = depthS(150); for (let i = 0; i < 14; i++) { const q = (t * 0.5 + i / 14) % 1; const s = lerp(s0, s1, (i * 0.37) % 1); const [x, y] = top(s); dot(ctx, x - 10 - q * 30, y - 10 - q * 60, 5, `rgba(61,143,214,${1 - q})`); }
  const [mx, my] = top(depthS(120)); const vb = type === 'oc' ? sy - 14 : fl; for (let i = 0; i < 12; i++) { const q = (t * 0.3 + i / 12) % 1; const x = lerp(mx - 50, arcX, q) + Math.sin(i * 2 + t) * 8, y = lerp(my - 70, vb + 10, q); ctx.fillStyle = `rgba(226,69,43,${0.9 - 0.4 * q})`; ctx.beginPath(); ctx.arc(x, y, 14 - 6 * q, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(226,69,43,0.35)'; ctx.beginPath(); ctx.ellipse(mx - 50, my - 80, 60, 30, -0.4, 0, 7); ctx.fill(); ctx.restore(); }
export function depthLines(ctx, G, kms, col = 'rgba(255,255,255,0.7)') { const { B, sy, km } = G; ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = col; ctx.lineWidth = 1.5; for (const d of kms) { const y = sy + d * km; ctx.beginPath(); ctx.moveTo(B.x + 10, y); ctx.lineTo(B.x + B.w - 10, y); ctx.stroke(); text(ctx, `${d} km`, B.x + 16, y - 6, fM(15, 700), col); } ctx.restore(); }
// continent–continent collision: k 0..1 brings blocks together and raises a fold mountain
export function collision(ctx, B, t, k) { const sy = B.y + B.h * 0.42; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); ctx.fillStyle = TC.sky; ctx.fillRect(B.x, B.y, B.w, B.h); const g = ctx.createLinearGradient(0, sy, 0, B.y + B.h); g.addColorStop(0, TC.mant); g.addColorStop(1, TC.mantD); ctx.fillStyle = g; ctx.fillRect(B.x, sy + 90, B.w, B.h);
  const cx = B.x + B.w / 2, gap = (1 - k) * B.w * 0.18, hM = k * B.h * 0.34, w = B.w * 0.16 * (0.4 + k * 0.6), th = 110;
  ctx.fillStyle = TC.sea; ctx.fillRect(cx - gap - 10, sy - 6, gap * 2 + 20, 30);
  poly(ctx, [[B.x, sy], [cx - gap, sy], [cx - gap + 10, sy + th], [B.x, sy + th]], '#C39A62'); poly(ctx, [[cx + gap, sy], [B.x + B.w, sy], [B.x + B.w, sy + th], [cx + gap - 10, sy + th]], TC.cont);
  if (k > 0) { const P = [[cx - w * 1.6, sy], [cx - w * 0.6, sy - hM * 0.6], [cx - w * 0.15, sy - hM], [cx + w * 0.3, sy - hM * 0.85], [cx + w * 1.6, sy], [cx + w * 1.4, sy + th + hM * 0.9], [cx - w * 1.4, sy + th + hM * 0.9]]; poly(ctx, P, '#9C7A52');
    ctx.strokeStyle = 'rgba(70,50,25,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let x = -w * 1.4; x <= w * 1.4; x += 8) { const y = sy + th * (i / 6) - hM * 0.5 * Math.cos(x / w * 1.1) * (1 - i / 8) + 10 * Math.sin(x * 0.05 + i) * k; x === -w * 1.4 ? ctx.moveTo(cx + x, y) : ctx.lineTo(cx + x, y); } ctx.stroke(); }
    if (hM > 60) { ctx.fillStyle = '#F2F5F8'; ctx.beginPath(); ctx.moveTo(cx - w * 0.45, sy - hM * 0.72); ctx.lineTo(cx - w * 0.15, sy - hM); ctx.lineTo(cx + w * 0.3, sy - hM * 0.85); ctx.lineTo(cx + w * 0.45, sy - hM * 0.7); ctx.closePath(); ctx.fill(); } }
  ctx.restore(); return { sy, cx, hM }; }
// continental rift → narrow sea. k1: split + graben drop, k2: sea floods
export function rift(ctx, B, t, k1, k2 = 0) { const sy = B.y + B.h * 0.45, cx = B.x + B.w / 2, th = 120; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); ctx.fillStyle = TC.sky; ctx.fillRect(B.x, B.y, B.w, B.h); const g = ctx.createLinearGradient(0, sy, 0, B.y + B.h); g.addColorStop(0, TC.mant); g.addColorStop(1, TC.mantD); ctx.fillStyle = g; ctx.fillRect(B.x, sy + th * 0.6, B.w, B.h);
  const gap = k1 * 90 + k2 * 120, drop = k1 * 60 + k2 * 40, bulge = 26 * k1;
  // magma upwelling under rift
  for (let i = 0; i < 10; i++) { const q = (t * 0.35 + i / 10) % 1; ctx.fillStyle = `rgba(226,69,43,${0.8 * (1 - q) * k1})`; ctx.beginPath(); ctx.arc(cx + Math.sin(i * 3 + t) * 30 * (1 - q), B.y + B.h - 20 - q * (B.h * 0.4), 16 * (1 - q) + 5, 0, 7); ctx.fill(); }
  const sh = (x) => -bulge * Math.exp(-(((x - cx) / (B.w * 0.25)) ** 2));
  poly(ctx, [[B.x, sy + sh(B.x)], [cx - gap - 40, sy + sh(cx - gap - 40)], [cx - gap + 10, sy + th], [B.x, sy + th]], TC.cont); poly(ctx, [[cx + gap + 40, sy + sh(cx + gap + 40)], [B.x + B.w, sy + sh(B.x + B.w)], [B.x + B.w, sy + th], [cx + gap - 10, sy + th]], TC.cont);
  if (k1 > 0) { poly(ctx, [[cx - gap - 40, sy + sh(cx) + drop * 0.5], [cx + gap + 40, sy + sh(cx) + drop * 0.5], [cx + gap - 10, sy + th], [cx - gap + 10, sy + th]], TC.contD); ctx.strokeStyle = '#5A4128'; ctx.lineWidth = 3; [[-1, cx - gap - 40], [1, cx + gap + 40]].forEach(([sg, x]) => { ctx.beginPath(); ctx.moveTo(x, sy + sh(x) - 4); ctx.lineTo(x + sg * -50, sy + th); ctx.stroke(); }); }
  if (k2 > 0) { ctx.fillStyle = `rgba(79,134,180,${0.9 * k2})`; ctx.fillRect(cx - gap - 30, sy + sh(cx) + drop * 0.5 - 30 * k2, gap * 2 + 60, 30 * k2); poly(ctx, [[cx - 30 * k2, sy + sh(cx) + drop * 0.5], [cx + 30 * k2, sy + sh(cx) + drop * 0.5], [cx + 60 * k2, sy + th], [cx - 60 * k2, sy + th]], TC.oc); }
  ctx.restore(); if (k1 > 0) { arrow(ctx, cx - 160, sy - 70, cx - 320, sy - 70, '#2A2418', 6, 20, clamp(k1 * 2)); arrow(ctx, cx + 160, sy - 70, cx + 320, sy - 70, '#2A2418', 6, 20, clamp(k1 * 2)); } return { sy, cx }; }
// mid-ocean ridge section with upwelling and spreading markers
export function ridgeSec(ctx, B, t) { const sy = B.y + B.h * 0.22, cx = B.x + B.w / 2, half = B.w / 2; const fy = (x) => sy + 70 + 120 * Math.sqrt(clamp(Math.abs(x - cx) / half)); const th = (x) => 12 + 70 * Math.sqrt(clamp(Math.abs(x - cx) / half));
  ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); ctx.fillStyle = TC.sky; ctx.fillRect(B.x, B.y, B.w, sy - B.y); ctx.fillStyle = TC.sea; ctx.fillRect(B.x, sy, B.w, B.h); const g = ctx.createLinearGradient(0, sy + 120, 0, B.y + B.h); g.addColorStop(0, TC.mant); g.addColorStop(1, TC.mantD); ctx.fillStyle = g; ctx.fillRect(B.x, sy + 150, B.w, B.h);
  for (let x = B.x; x <= B.x + B.w; x += 5) { ctx.fillStyle = mixC(TC.ocH, TC.oc, Math.abs(x - cx) / half); ctx.fillRect(x, fy(x), 6, th(x) + 60); }
  for (let m = 0; m < 20; m++) { const s = (t * 30 + m * 50) % half; for (const sg of [-1, 1]) { const x = cx + sg * s; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, fy(x)); ctx.lineTo(x, fy(x) + th(x) + 60); ctx.stroke(); } }
  for (let i = 0; i < 10; i++) { const q = (t * 0.35 + i / 10) % 1; ctx.fillStyle = `rgba(226,69,43,${0.9 * (1 - q)})`; ctx.beginPath(); ctx.arc(cx + Math.sin(i * 3 + t) * 20 * (1 - q), B.y + B.h - 10 - q * (B.y + B.h - fy(cx) - 10), 14 * (1 - q) + 4, 0, 7); ctx.fill(); }
  ctx.restore(); arrow(ctx, cx - 80, sy + 30, cx - 260, sy + 30, '#2A2418', 6, 20); arrow(ctx, cx + 80, sy + 30, cx + 260, sy + 30, '#2A2418', 6, 20); return { sy, cx, fy }; }
// ---------------------------------------------------------------- globe plate lines (schematic)
export const TR = { aleut: [[[-150, 57], [-160, 54], [-170, 51.5], [-180, 51], [175, 51.5], [165, 54]], 1], kuril: [[[163, 55], [158, 50.5], [153, 46], [148, 42.5], [144.5, 40]], 1], japan: [[[144.5, 40], [143.5, 36], [142, 34]], 1],
  mariana: [[[142, 34], [142.3, 29], [143, 24], [145.5, 18], [147.5, 13], [144.5, 11.3], [140, 11]], 1], tonga: [[[-173, -15], [-173.5, -20], [-175.5, -25], [-177, -30], [-179, -35], [178, -38.5]], -1],
  chile: [[[-82, -3], [-80.5, -8], [-77.5, -13], [-72.5, -18.5], [-71.5, -25], [-72.5, -32], [-74.5, -40], [-76, -46]], -1], camer: [[[-106, 19], [-99, 15.5], [-93, 13.5], [-87, 11.5]], -1],
  sunda: [[[92, 14], [93, 9], [94, 6], [96, 1], [100, -5], [105, -9], [112, -10.5], [120, -11.3], [126, -10]], 1], philip: [[[127, 13], [127, 8], [128, 4]], 1], cascadia: [[[-127, 49], [-126, 44], [-125, 40.5]], -1] };
export const RG = { mar: [[3.4, -54.4], [-5, -50], [-13, -45], [-14, -35], [-13, -25], [-14, -15], [-13, -5], [-17, 0], [-25, 1], [-30, 3], [-38, 10], [-45, 15], [-46, 22], [-44, 30], [-36, 38], [-30, 45], [-29, 52], [-32, 58], [-22, 63.5], [-17, 67], [-10, 71], [0, 73], [5, 76]],
  epr: [[-108, 21], [-108, 15], [-104, 10], [-103, 5], [-104, 0], [-110, -10], [-112, -20], [-112, -30], [-115, -40], [-118, -50], [-122, -56]], pac: [[-122, -56], [-140, -60], [-160, -63], [-175, -63], [175, -61], [160, -60]],
  ind: [[57, -14], [66, -22], [70, -30], [78, -40], [90, -45], [110, -50], [130, -52], [150, -58], [160, -60]], cind: [[57, -14], [62, -5], [66, 2], [60, 10], [52, 13], [44, 12]], redsea: [[44, 12], [40, 16], [37, 21], [34, 27.5]], afr: [[40, 12], [39, 8], [37, 3], [36, -3], [35, -9], [34, -15]] };
export const COLL = [[[62, 30], [68, 33], [74, 35], [80, 32], [86, 28.5], [92, 28], [96, 27]], [[-8, 36], [0, 37], [8, 38], [14, 41], [20, 41], [27, 38], [35, 37], [44, 37], [52, 32], [58, 27], [62, 25]], [[132, -3], [137, -4], [141, -4.5]]];
export function gline(ctx, g, pts, col, w, p = 1) { const P = pts.map(([a, b]) => g(a, b)); const n = Math.max(2, Math.ceil(P.length * p)); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); let on = false; for (let i = 0; i < n && i < P.length; i++) { const q = P[i]; if (!q) { on = false; continue; } on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = true; } ctx.stroke(); }
export function trench(ctx, g, pts, side, col, w = 4, p = 1) { gline(ctx, g, pts, col, w, p); const P = pts.map(([a, b]) => g(a, b)); const n = Math.ceil(P.length * p); ctx.fillStyle = col;
  for (let i = 0; i < n - 1 && i < P.length - 1; i++) { const A = P[i], Bq = P[i + 1]; if (!A || !Bq) continue; for (let f = 0.25; f < 1; f += 0.5) { const x = lerp(A[0], Bq[0], f), y = lerp(A[1], Bq[1], f); const dx = Bq[0] - A[0], dy = Bq[1] - A[1], L = Math.hypot(dx, dy) || 1; const nx = -dy / L * side, ny = dx / L * side, tx = dx / L, ty = dy / L; ctx.beginPath(); ctx.moveTo(x + tx * 6, y + ty * 6); ctx.lineTo(x - tx * 6, y - ty * 6); ctx.lineTo(x + nx * 11, y + ny * 11); ctx.closePath(); ctx.fill(); } } }
export function plates(ctx, g, t, { kT = 1, kR = 1, kC = 0, glowT = 0, only = null } = {}) {
  for (const k in RG) { if (only && !only.includes(k)) continue; gline(ctx, g, RG[k], 'rgba(255,230,190,0.55)', 9, kR); gline(ctx, g, RG[k], '#C8452B', 3.5, kR); }
  if (kC > 0) for (const L of COLL) { gline(ctx, g, L, 'rgba(255,255,255,0.5)', 9, kC); gline(ctx, g, L, '#7A4A20', 4, kC); }
  for (const k in TR) { if (only && !only.includes(k)) continue; if (glowT > 0) gline(ctx, g, TR[k][0], `rgba(80,160,255,${0.35 * glowT * (0.6 + 0.4 * Math.sin(t * 5))})`, 18, kT); trench(ctx, g, TR[k][0], TR[k][1], '#1F4E8C', 3.5, kT); } }
// pseudo-random quake dots along all plate lines (on a globe)
export function globeQuakes(ctx, g, t, k) { if (k <= 0) return; let i = 0; const all = [...Object.values(TR).map((x) => x[0]), ...Object.values(RG), ...COLL];
  for (const L of all) for (let j = 0; j < L.length - 1; j++) for (let f = 0; f < 1; f += 0.34) { i++; const h = (Math.sin(i * 91.7) * 43758.55) % 1; if (Math.abs(h) > k) continue; const lo = lerp(L[j][0], L[j + 1][0], f) + h * 2.5, la = lerp(L[j][1], L[j + 1][1], f) + ((Math.sin(i * 17.3) * 9631.1) % 1) * 2; const q = g(lo, la); if (!q) continue; const pu = (t * 0.7 + Math.abs(h) * 3) % 1; ctx.fillStyle = `rgba(226,69,43,${0.85})`; ctx.beginPath(); ctx.arc(q[0], q[1], 3.5, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(226,69,43,${0.5 * (1 - pu)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q[0], q[1], 4 + pu * 10, 0, 7); ctx.stroke(); } }
