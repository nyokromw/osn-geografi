// B05-09 · Mineral dan Deret Reaksi Bowen · OSNGEO.id — Bab 5 (kit4): peta → Belitung 3-D + kaca pembesar pasir, dapur magma mengkristal, kisi kristal, tetrahedron SiO4, granit di-zoom, sifat fisik (animasi), skala Mohs, diagram Bowen bertahap, prinsip Goldich (batuan lapuk di bawah hujan), Belitung 3-D.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 314.7;
const ACC = '#6A4FB0', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418', BRN = '#7A4A20', OCE = '#1F4E8C';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let S1 = null, W50 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FULL = { x: 0, y: 0, w: W, h: H };
const cam = (cx, cy, span) => { const sl = span * H / W; return [cx - span / 2, cx + span / 2, cy - sl / 2, cy + sl / 2]; };
const lerpCam = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));
// ---------------------------------------------------------------- minerals
const MIN = { olv: ['Olivin', '#86A03C'], pyx: ['Piroksen', '#45513A'], amf: ['Amfibol', '#2E372C'], bio: ['Biotit', '#3B2718'], plag: ['Plagioklas', '#D4D9E0'], kf: ['K-feldspar', '#E6AA90'], mus: ['Muskovit', '#D3CBA8'], qz: ['Kuarsa', '#F4F1E8'] };
const mixC = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
function grain(ctx, x, y, r, col, s, { edge = 'rgba(60,45,30,0.55)', hl = 1 } = {}) { if (r <= 0.5) return; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + R(s) * 3; const rr = r * (0.72 + 0.34 * R(s * 7 + i)); i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1.5; ctx.stroke(); if (hl) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.3, r * 0.28, r * 0.15, -0.5, 0, 7); ctx.fill(); } }
function xtal(ctx, x, y, r, col, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.25); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(0, -r * 1.25); ctx.lineTo(r * 0.87, -r * 0.62); ctx.lineTo(0, 0); ctx.lineTo(-r * 0.87, -r * 0.62); ctx.closePath(); ctx.fill(); ctx.restore(); }
// ---------------------------------------------------------------- hook: map zoom to Belitung
const BEL = [107.9, -2.75];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    const k = ease(clamp((t - a - 0.3) / 3)); const ext = lerpCam(cam(114, -3, 30), cam(107.9, -2.8, 4), k); const pj = G.mapProj(FULL, ext); if (W50) G.drawMap(ctx, G.subset(W50, ext), pj, { t });
    const [x, y] = pj(...BEL); const p = (t * 0.8) % 1; ctx.strokeStyle = RED; ctx.globalAlpha = 1 - p; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 14 + p * 40, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; dot(ctx, x, y, 10, RED);
    tag(ctx, 'Belitung', x + 24, y - 14, RED, { size: 24 }); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PANTAI PASIR PUTIH', 'Putih kekuningan — dari mana asalnya?');
  });
}
// sand under a magnifier (3-D Belitung behind)
function sandLens(ctx, cx, cy, r, t, k = 1) { ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(cx + 10, cy + 14, r + 14, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.fillStyle = '#E8DCC0'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); const s = r / 300; const dx = Math.sin(t * 0.3) * 20;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const id = i * 12 + j; const x = cx - r + (i + 0.5 + (R(id) - 0.5) * 0.6) * 2 * r / 12 + dx * s, y = cy - r + (j + 0.5 + (R(id + 99) - 0.5) * 0.6) * 2 * r / 12; const h = R(id * 3 + 1); const col = h < 0.84 ? mixC('#F6F0DF', '#E9D7A8', R(id + 5)) : h < 0.92 ? '#E4A98E' : h < 0.96 ? '#F7F7F2' : '#2C2A28'; grain(ctx, x, y, 22 * s * (0.8 + 0.4 * R(id + 7)), col, id); }
  ctx.restore(); ctx.strokeStyle = '#2A2418'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, 7); ctx.stroke(); ctx.strokeStyle = '#C9B48A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#2A2418'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - r * 0.74, cy + r * 0.74); ctx.lineTo(cx - r * 1.15, cy + r * 1.15); ctx.stroke(); ctx.restore(); }
function graniteBox(ctx, B, t, z = 1, n = 14) { ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 16); ctx.clip(); ctx.fillStyle = '#D9D5CC'; ctx.fillRect(B.x, B.y, B.w, B.h); const cx = B.x + B.w / 2, cy = B.y + B.h / 2; ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  const m = Math.round(n * B.h / B.w); const C = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const id = i * 31 + j; const x = B.x + (i + 0.5 + (R(id) - 0.5) * 0.5) * B.w / n, y = B.y + (j + 0.5 + (R(id + 50) - 0.5) * 0.5) * B.h / m; const h = R(id * 5 + 3); const ty = h < 0.3 ? 'qz' : h < 0.6 ? 'kf' : h < 0.85 ? 'plag' : 'bio'; C.push([x, y, ty]); grain(ctx, x, y, B.w / n * 0.68, MIN[ty][1], id, { hl: ty !== 'bio' }); }
  ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; rrect(ctx, B.x, B.y, B.w, B.h, 16); ctx.stroke(); return C.map(([x, y, ty]) => [cx + (x - cx) * z, cy + (y - cy) * z, ty]); }
function sBelitung(ctx, t) {
  scene(ctx, t, 'belitung', () => { const a = SC.belitung[0], b = SC.belitung[1], k = ease(clamp((t - a) / (b - a + 1.5)));
    EA.orbit(S1, 107.76, -2.56, 0, lerp(16, 9, k), lerp(160, 195, k), lerp(30, 22, k)); G3.renderSet(ctx, S1, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'BELITUNG · PANTAI UTARA', 'Pasir putih di antara batu granit');
    show(ctx, t, a + 0.8, 1e9, () => { const P = scr(S1, 107.765, -2.556, 0.05); dot(ctx, P[0], P[1], 8, '#fff'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(1180, 600); ctx.stroke(); ctx.setLineDash([]); });
    const kl = E.outBack(clamp((t - a - 0.8) / 0.7)); if (kl > 0) { sandLens(ctx, 1440, 520, 300 * kl, t, Math.min(1, kl)); }
    show(ctx, t, tw('kuarsa.', u(1)), 1e9, () => { pill(ctx, 'hampir semuanya KUARSA (quartz)', 1440, 880, ACC, 26); });
    show(ctx, t, u(2), 1e9, () => { const x0 = 64, y0 = 640; panel(ctx, x0, y0, 520, 360, { acc: BRN }); text(ctx, 'BATUAN ASAL · GRANIT', x0 + 28, y0 + 44, fM(18, 700), BRN); graniteBox(ctx, { x: x0 + 28, y: y0 + 70, w: 464, h: 200 }, t, 1, 12); text(ctx, 'campuran banyak mineral', x0 + 28, y0 + 320, fS(28, 700), D.fg); });
    show(ctx, t, u(3), 1e9, () => popAt(ctx, t, u(3), 1440, 160, () => pill(ctx, 'Ke mana mineral lainnya?', 0, 0, RED, 32)));
  }, { bg: false });
}
// ---------------------------------------------------------------- magma chamber crystallising in order
const ORD = ['olv', 'pyx', 'amf', 'bio', 'plag', 'kf', 'mus', 'qz'];
function chamber(ctx, cx, cy, rx, ry, t, t0, dt, { melt = 1 } = {}) { const f = clamp((t - t0) / (dt * 8)); const g = ctx.createRadialGradient(cx, cy - ry * 0.3, 20, cx, cy, Math.max(rx, ry)); g.addColorStop(0, mixC('#FFB347', '#B4552E', f)); g.addColorStop(1, mixC('#E2531F', '#6E2A18', f));
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(80,30,10,0.6)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx - 6, ry - 6, 0, 0, 7); ctx.clip(); for (let b = 0; b < 14; b++) { const ph = (t * 0.25 + R(b)) % 1; ctx.fillStyle = `rgba(255,230,150,${0.35 * (1 - ph) * (1 - f)})`; ctx.beginPath(); ctx.arc(cx + (R(b + 3) - 0.5) * rx * 1.6, cy + ry - ph * ry * 2, 6 + 6 * R(b + 9), 0, 7); ctx.fill(); }
  ORD.forEach((m, i) => { const ts = t0 + i * dt; for (let j = 0; j < 7; j++) { const tj = ts + j * dt / 7; if (t < tj) break; const s = E.outBack(clamp((t - tj) / 0.5)); const id = i * 10 + j; const ang = R(id) * 7, rr = Math.sqrt(R(id + 33)) * 0.85; xtal(ctx, cx + Math.cos(ang) * rx * rr, cy + Math.sin(ang) * ry * rr, (14 + 8 * R(id + 4)) * s, MIN[m][1], R(id + 8) * 3); } });
  ctx.restore(); return f; }
function thermo(ctx, x, y0, y1, T, lo = 600, hi = 1250) { ctx.fillStyle = '#fff'; rrect(ctx, x - 18, y0 - 10, 36, y1 - y0 + 20, 18); ctx.fill(); ctx.strokeStyle = '#8A7F6E'; ctx.lineWidth = 2; ctx.stroke(); const k = clamp((T - lo) / (hi - lo)); const yy = lerp(y1, y0, k); ctx.fillStyle = mixC('#E9A520', '#C8452B', k); rrect(ctx, x - 9, yy, 18, y1 - yy, 9); ctx.fill(); dot(ctx, x, y1 + 16, 26, mixC('#E9A520', '#C8452B', k)); text(ctx, `${Math.round(T / 10) * 10} °C`, x + 40, yy + 10, fM(30, 700), D.fg); }
function sMagma(ctx, t) {
  scene(ctx, t, 'magma', () => { const a = SC.magma[0], b = SC.magma[1];
    ctx.fillStyle = '#C9B38E'; ctx.fillRect(0, 250, W, H - 250); for (let i = 0; i < 9; i++) { ctx.strokeStyle = 'rgba(120,90,50,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 300 + i * 90 + Math.sin(i) * 20); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 300 + i * 90 + Math.sin(x * 0.004 + i) * 24); ctx.stroke(); }
    const dt = (b - a - 0.5) / 8; const f = chamber(ctx, 760, 660, 470, 290, t, a + 0.3, dt);
    thermo(ctx, 1380, 330, 860, lerp(1250, 650, f));
    ORD.forEach((m, i) => show(ctx, t, a + 0.3 + i * dt, 1e9, () => { const x = 1560, y = 330 + i * 70; xtal(ctx, x, y, 16, MIN[m][1]); text(ctx, MIN[m][0], x + 34, y + 9, fM(22, 700), D.fg); }));
    if (PL.on) return;
    headline(ctx, 'Mineral dan deret reaksi Bowen', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, u(6), 1e9, () => text(ctx, "Bowen's reaction series", 140, 215, fF(36), ACC));
    show(ctx, t, a + 0.6, 1e9, () => tag(ctx, 'magma mendingin → mineral membeku BERURUTAN', 360, 980, DARK, { size: 22 }));
  });
}
// ---------------------------------------------------------------- definition: amorphous → ordered lattice
function lattice(ctx, cx, cy, sc, t, kk) { const P = []; const n = 4; let id = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) { const L = [i - 1.5, j - 1.5, l - 1.5]; const Q = [(R(id) - 0.5) * 4, (R(id + 70) - 0.5) * 4, (R(id + 140) - 0.5) * 4]; P.push({ p: L.map((v, q) => lerp(Q[q], v, kk)), c: (i + j + l) % 2, L }); id++; }
  const ay = t * 0.45, ax = 0.45; const pr = (v) => { const x1 = v[0] * Math.cos(ay) + v[2] * Math.sin(ay), z1 = -v[0] * Math.sin(ay) + v[2] * Math.cos(ay); const y1 = v[1] * Math.cos(ax) - z1 * Math.sin(ax), z2 = v[1] * Math.sin(ax) + z1 * Math.cos(ax); const s = 6 / (6 + z2); return [cx + x1 * sc * s, cy + y1 * sc * s, z2, s]; };
  const S = P.map((o) => ({ ...o, q: pr(o.p) }));
  if (kk > 0.85) { ctx.strokeStyle = `rgba(90,80,70,${(kk - 0.85) * 4})`; ctx.lineWidth = 2; for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { const d = S[a].L.reduce((s, v, i) => s + Math.abs(v - S[b].L[i]), 0); if (d === 1) { ctx.beginPath(); ctx.moveTo(S[a].q[0], S[a].q[1]); ctx.lineTo(S[b].q[0], S[b].q[1]); ctx.stroke(); } } }
  S.sort((x, y) => y.q[2] - x.q[2]).forEach((o) => { const [x, y, , s] = o.q; const r = (o.c ? 20 : 13) * s * sc / 80; const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(1, o.c ? '#6A4FB0' : '#2F8A55'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }); }
const SY = [['padat & anorganik', 'solid, inorganic', 'padat'], ['terbentuk alami', 'naturally occurring', 'alami,'], ['komposisi kimia tertentu', 'definite chemical composition', 'komposisi'], ['struktur kristal teratur', 'ordered crystal structure', 'struktur']];
function sMineral(ctx, t) {
  scene(ctx, t, 'mineral', () => { const a = SC.mineral[0]; const tk = tw('struktur', u(7)); const kk = ease(pe(t, tk, 1.6));
    ctx.fillStyle = '#fff'; rrect(ctx, 140, 260, 720, 640, 24); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); lattice(ctx, 500, 580, 95, t, kk);
    tag(ctx, kk < 0.5 ? 'acak (amorf) — BUKAN kristal' : 'kisi kristal teratur', 170, 870, kk < 0.5 ? '#777' : ACC, { size: 20 });
    if (PL.on) return;
    headline(ctx, 'Apa itu mineral?', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'mineral', 640, 150, fF(36), ACC));
    SY.forEach(([s, en, w], i) => { const ti = tw(w, u(7)); show(ctx, t, ti, 1e9, () => { const x0 = 960, y0 = 270 + i * 150, p = E.outBack(pe(t, ti, 0.5)); panel(ctx, x0, y0, 820, 126, { acc: ACC }); ctx.save(); ctx.translate(x0 + 60, y0 + 63); ctx.scale(p, p); dot(ctx, 0, 0, 26, GRN); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-3, 9); ctx.lineTo(12, -9); ctx.stroke(); ctx.restore(); text(ctx, s, x0 + 110, y0 + 58, fS(34, 700), D.fg); text(ctx, en, x0 + 110, y0 + 98, fF(24), ACC); }); });
    show(ctx, t, u(8), 1e9, () => popAt(ctx, t, u(8), 1370, 900, () => pill(ctx, 'SEMUA syarat wajib terpenuhi', 0, 0, RED, 28)));
  });
}
// ---------------------------------------------------------------- rock = mixture of minerals (granite zoom)
function sBatuan(ctx, t) {
  scene(ctx, t, 'batuan', () => { const a = SC.batuan[0]; const z = lerp(1, 2.6, ease(pe(t, a + 0.6, 3)));
    const B = { x: 140, y: 250, w: 820, h: 620 }; const C = graniteBox(ctx, B, t, z, 16);
    const want = [['qz', -150, -110], ['kf', 140, -40], ['bio', -60, 150]]; if (z > 2.2) want.forEach(([ty, ox, oy], i) => { const cx = B.x + B.w / 2 + ox, cy = B.y + B.h / 2 + oy; let best = null, bd = 1e9; C.forEach(([x, y, tt]) => { if (tt !== ty) return; const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = [x, y]; } }); if (best) show(ctx, t, a + 3.4 + i * 0.3, 1e9, () => { dot(ctx, best[0], best[1], 7, '#fff'); tag(ctx, MIN[ty][0], best[0] + 14, best[1] - 14, ty === 'bio' ? DARK : ty === 'kf' ? BRN : ACC, { size: 22 }); }); });
    tag(ctx, `GRANIT · perbesaran ${z.toFixed(1)}×`, B.x + 20, B.y + B.h - 24, DARK, { size: 18 });
    if (PL.on) return;
    headline(ctx, 'Mineral vs batuan', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'mineral vs rock', 660, 150, fF(36), ACC));
    show(ctx, t, a + 0.4, 1e9, () => { const x0 = 1040, y0 = 290; panel(ctx, x0, y0, 740, 200, { acc: BRN }); text(ctx, 'BATUAN (rock)', x0 + 28, y0 + 48, fM(18, 700), BRN); text(ctx, 'kumpulan ≥ 1 mineral', x0 + 28, y0 + 118, fS(38, 700), D.fg); });
    show(ctx, t, u(10), 1e9, () => { const y = 600; [['qz', 'kuarsa'], ['kf', 'feldspar'], ['bio', 'biotit']].forEach(([m, s], i) => { const p = E.outBack(pe(t, u(10) + i * 0.35, 0.5)); const x = 1080 + i * 200; ctx.save(); ctx.translate(x + 40, y); ctx.scale(p, p); xtal(ctx, 0, 0, 30, MIN[m][1]); ctx.restore(); text(ctx, s, x + 40, y + 70, fM(20, 700), D.fg, 'center'); if (i < 2) text(ctx, '+', x + 140, y + 14, fS(44, 700), D.muted, 'center'); });
      show(ctx, t, u(10) + 1.4, 1e9, () => { text(ctx, '=', 1700, 614, fS(44, 700), D.muted, 'center'); }); show(ctx, t, u(10) + 1.6, 1e9, () => { pill(ctx, 'GRANIT', 1410, 760, BRN, 34); text(ctx, 'mineral = bahan penyusun · batuan = campurannya', 1410, 860, fM(20, 700), D.muted, 'center'); }); });
  });
}
// ---------------------------------------------------------------- silicates: SiO4 tetrahedron + share + other groups
function tetra(ctx, cx, cy, sc, t) { const V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]; const ay = t * 0.6, ax = 0.5 + 0.2 * Math.sin(t * 0.4); const pr = (v) => { const x1 = v[0] * Math.cos(ay) + v[2] * Math.sin(ay), z1 = -v[0] * Math.sin(ay) + v[2] * Math.cos(ay); const y1 = v[1] * Math.cos(ax) - z1 * Math.sin(ax), z2 = v[1] * Math.sin(ax) + z1 * Math.cos(ax); const s = 5 / (5 + z2); return [cx + x1 * sc * s, cy + y1 * sc * s, z2, s]; };
  const O = V.map(pr), Si = pr([0, 0, 0]); ctx.strokeStyle = 'rgba(106,79,176,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(O[i][0], O[i][1]); ctx.lineTo(O[j][0], O[j][1]); ctx.stroke(); }
  const items = O.map((q) => ({ q, r: 0.62, c: '#D2553A', l: 'O' })).concat([{ q: Si, r: 0.38, c: '#3C6FB0', l: 'Si' }]); items.sort((a, b) => b.q[2] - a.q[2]).forEach(({ q, r, c, l }) => { const rr = r * sc * q[3]; const g = ctx.createRadialGradient(q[0] - rr * 0.35, q[1] - rr * 0.35, rr * 0.1, q[0], q[1], rr); g.addColorStop(0, '#fff'); g.addColorStop(1, c); ctx.fillStyle = g; ctx.globalAlpha = l === 'O' ? 0.88 : 1; ctx.beginPath(); ctx.arc(q[0], q[1], rr, 0, 7); ctx.fill(); ctx.globalAlpha = 1; text(ctx, l, q[0], q[1] + 9, fS(26 * q[3], 700), '#fff', 'center'); }); }
const GRP = [['KARBONAT', 'kalsit · dolomit', 'carbonate', '#3C8D9A', 'karbonat'], ['OKSIDA', 'hematit · magnetit', 'oxide', '#A0432A', 'oksida'], ['SULFIDA', 'pirit · galena', 'sulfide', '#B48A1E', 'sulfida'], ['SULFAT', 'gipsum', 'sulfate', '#6B7F8E', 'sulfat']];
function sSilikat(ctx, t) {
  scene(ctx, t, 'silikat', () => { const a = SC.silikat[0]; const k2 = ease(pe(t, u(13) - 0.3, 1));
    ctx.fillStyle = '#fff'; rrect(ctx, 140, 250, 640, 560, 24); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); tetra(ctx, 460, 540, 105, t);
    text(ctx, 'tetrahedron silika', 170, 300, fM(18, 700), ACC); text(ctx, 'SiO', 600, 780, fS(40, 700), D.fg); text(ctx, '4', 672, 792, fS(26, 700), D.fg); text(ctx, '4−', 690, 760, fS(22, 700), D.fg);
    const SL = ['kuarsa', 'feldspar', 'mika', 'amfibol', 'piroksen', 'olivin']; SL.forEach((s, i) => show(ctx, t, tw(s, u(12)), 1e9, () => popAt(ctx, t, tw(s, u(12)), 140 + (i % 3) * 215 + 100, 870 + Math.floor(i / 3) * 70, () => pill(ctx, s, 0, 0, ACC, 22))));
    ctx.save(); ctx.globalAlpha *= 1 - k2; const p = ease(pe(t, a + 0.8, 2.5)); const cx = 1300, cy = 560, r = 240; ctx.lineWidth = 70; ctx.strokeStyle = '#E4DED2'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.strokeStyle = ACC; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.92 * p); ctx.stroke();
    text(ctx, `> ${Math.round(90 * p)}%`, cx, cy + 10, fS(84, 700), D.fg, 'center'); text(ctx, 'kerak Bumi = silikat', cx, cy + 66, fM(22, 700), D.muted, 'center'); text(ctx, 'silikon + oksigen', cx, cy - 80, fM(20, 700), ACC, 'center'); ctx.restore();
    GRP.forEach(([s, ex, en, col, w], i) => { const ti = tw(w, u(13)); show(ctx, t, ti, 1e9, () => { const x0 = 900 + (i % 2) * 450, y0 = 280 + Math.floor(i / 2) * 290, q = E.outBack(pe(t, ti, 0.5)); ctx.save(); ctx.translate(x0 + 200, y0 + 120); ctx.scale(q, q); ctx.translate(-x0 - 200, -y0 - 120); panel(ctx, x0, y0, 410, 250, { acc: col }); text(ctx, s, x0 + 28, y0 + 56, fS(36, 700), col); text(ctx, en, x0 + 28, y0 + 96, fF(26), D.muted); for (let k = 0; k < 3; k++) xtal(ctx, x0 + 60 + k * 70, y0 + 160, 22, col, k * 0.4 + t * 0.2); text(ctx, ex, x0 + 28, y0 + 228, fM(20, 700), D.fg); ctx.restore(); }); });
    if (PL.on) return;
    headline(ctx, 'Mineral silikat', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'silicate minerals', 590, 150, fF(36), ACC));
  });
}
// ---------------------------------------------------------------- physical properties (animated tiles)
const PR = [['warna', 'color', 'warna,'], ['cerat', 'streak', 'cerat'], ['kilap', 'luster', 'kilap,'], ['belahan & pecahan', 'cleavage & fracture', 'belahan'], ['berat jenis', 'specific gravity', 'berat'], ['kekerasan', 'hardness', 'kekerasan.']];
function propAnim(ctx, i, x, y, w, h, t) { const cx = x + w / 2, cy = y + h / 2;
  if (i === 0) { ['#9B6FC8', '#F2B8C6', '#F4F1E8', '#6E5A48'].forEach((c, k) => { const bob = Math.sin(t * 2 + k) * 6; xtal(ctx, cx - 150 + k * 100, cy + bob, 30, c, 0.2); }); text(ctx, 'kuarsa bisa berbagai warna', cx, y + h - 6, fM(16, 700), D.muted, 'center'); }
  else if (i === 1) { ctx.fillStyle = '#FBFAF6'; rrect(ctx, x + 30, cy - 40, w - 60, 80, 8); ctx.fill(); ctx.strokeStyle = '#CFC8BA'; ctx.lineWidth = 2; ctx.stroke(); const ph = (t * 0.45) % 1; const px = lerp(x + 60, x + w - 80, ph); ctx.strokeStyle = 'rgba(150,50,35,0.85)'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 60, cy + 6); ctx.lineTo(px, cy + 6); ctx.stroke(); ctx.lineCap = 'butt'; xtal(ctx, px + 10, cy - 30, 26, '#5A5E66', 0.6); text(ctx, 'hematit abu-abu → cerat merah', cx, y + h - 6, fM(16, 700), D.muted, 'center'); }
  else if (i === 2) { ctx.save(); ctx.fillStyle = '#9EA4AA'; rrect(ctx, cx - 70, cy - 60, 140, 120, 10); ctx.fill(); ctx.clip(); const gx = cx - 140 + ((t * 120) % 360); const g = ctx.createLinearGradient(gx - 40, 0, gx + 40, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 70, cy - 60, 140, 120); ctx.restore(); text(ctx, 'logam · kaca · tanah', cx, y + h - 6, fM(16, 700), D.muted, 'center'); }
  else if (i === 3) { const s = 6 + 18 * (0.5 + 0.5 * Math.sin(t * 2)); for (let k = 0; k < 3; k++) { ctx.fillStyle = ['#CBB7E0', '#B9A3D6', '#A68FCB'][k]; ctx.beginPath(); const yy = cy - 60 + k * (40 + s); ctx.moveTo(cx - 90, yy); ctx.lineTo(cx + 70, yy); ctx.lineTo(cx + 90, yy + 36); ctx.lineTo(cx - 70, yy + 36); ctx.closePath(); ctx.fill(); } text(ctx, 'membelah sejajar bidang', cx, y + h - 6, fM(16, 700), D.muted, 'center'); }
  else if (i === 4) { const a = 0.18 * Math.sin(t * 1.5) + 0.12; ctx.save(); ctx.translate(cx, cy - 10); ctx.fillStyle = '#7A6A55'; ctx.fillRect(-6, 0, 12, 70); ctx.rotate(a); ctx.fillStyle = '#5B4D3C'; ctx.fillRect(-150, -6, 300, 10); ctx.fillStyle = '#4A4E55'; rrect(ctx, 100, -56, 56, 50, 6); ctx.fill(); ctx.fillStyle = '#F2EFE6'; rrect(ctx, -160, -56, 56, 50, 6); ctx.fill(); ctx.strokeStyle = '#999'; ctx.strokeRect(-160, -56, 56, 50); ctx.restore(); text(ctx, 'volume sama, massa beda', cx, y + h - 6, fM(16, 700), D.muted, 'center'); }
  else { ctx.fillStyle = '#C7D3DA'; rrect(ctx, x + 40, cy - 30, w - 80, 70, 8); ctx.fill(); const ph = (t * 0.6) % 1; const px = lerp(x + 60, x + w - 60, ph); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 60, cy + 5); ctx.lineTo(px, cy + 5); ctx.stroke(); ctx.fillStyle = '#3A3A3A'; ctx.beginPath(); ctx.moveTo(px, cy + 2); ctx.lineTo(px + 30, cy - 70); ctx.lineTo(px + 48, cy - 62); ctx.closePath(); ctx.fill(); text(ctx, 'yang lebih keras menggores', cx, y + h - 6, fM(16, 700), D.muted, 'center'); } }
function sSifat(ctx, t) {
  scene(ctx, t, 'sifat', () => { const a = SC.sifat[0];
    PR.forEach(([s, en, w], i) => { const ti = Math.min(tw(w, u(15)), u(15) + 0.9 * i + 0.2); const x0 = 140 + (i % 3) * 560, y0 = 270 + Math.floor(i / 3) * 380; if (pe(t, ti, 0.55) <= 0) return; const p = E.outBack(pe(t, ti, 0.55)); ctx.save(); ctx.globalAlpha *= Math.min(1, p * 2); ctx.translate(x0 + 260, y0 + 170); ctx.scale(p, p); ctx.translate(-x0 - 260, -y0 - 170);
      ctx.fillStyle = '#fff'; rrect(ctx, x0, y0, 520, 340, 18); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); propAnim(ctx, i, x0 + 10, y0 + 20, 500, 220, t); text(ctx, s, x0 + 28, y0 + 290, fS(32, 700), D.fg); text(ctx, en, x0 + 28, y0 + 325, fF(22), ACC); ctx.restore(); });
    if (PL.on) return;
    headline(ctx, 'Mengenali mineral', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'physical properties', 690, 150, fF(36), ACC));
  });
}
// ---------------------------------------------------------------- Mohs scale
const MO = ['talk', 'gipsum', 'kalsit', 'fluorit', 'apatit', 'ortoklas', 'kuarsa', 'topaz', 'korundum', 'intan'];
const MOC = ['#D9D2C0', '#EDE6D6', '#E8D9B5', '#9B7FC2', '#6FA27A', '#E3A98F', '#F4F1E8', '#E9B54A', '#B84A4A', '#BFE3F2'];
function mohsBars(ctx, t, T0, { lines = [], hi = {} } = {}) { const bx = (i) => 200 + i * 140, by = 900, hh = 52;
  ctx.strokeStyle = D.line2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(170, by); ctx.lineTo(1580, by); ctx.stroke();
  MO.forEach((s, i) => { if (pe(t, T0[i], 0.6) <= 0) return; const p = E.outBack(pe(t, T0[i], 0.6)); const x = bx(i), h = (i + 1) * hh * p; const glow = hi[i] ? hi[i] : 0; if (glow) { ctx.fillStyle = `rgba(233,165,32,${0.35 * glow})`; rrect(ctx, x - 12, by - h - 12, 134, h + 24, 16); ctx.fill(); }
    const g = ctx.createLinearGradient(x, by - h, x + 110, by); g.addColorStop(0, '#fff'); g.addColorStop(1, MOC[i]); ctx.fillStyle = g; rrect(ctx, x, by - h, 110, h, 10); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `${i + 1}`, x + 55, by - h + 46, fS(38, 700), D.fg, 'center'); text(ctx, s, x + 55, by + 40, fM(20, 700), D.fg, 'center'); });
  lines.forEach(([v, s, col, k]) => { if (k <= 0) return; const y = by - v * hh; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(180, y); ctx.lineTo(lerp(180, 1585, k), y); ctx.stroke(); ctx.setLineDash([]); tag(ctx, `${s} ≈ ${String(v).replace('.', ',')}`, 1595, y + 8, col, { size: 20 }); ctx.restore(); }); }
function sMohs(ctx, t) {
  scene(ctx, t, 'mohs', () => { const a = SC.mohs[0]; const T0 = MO.map((s) => tw(s, u(17)));
    const L = [[2.5, 'kuku jari', GRN, pe(t, tw('kuku', u(18)), 0.8)], [3.5, 'koin tembaga', BRN, pe(t, tw('koin', u(18)), 0.8)], [5.5, 'kaca', BLU, pe(t, tw('kaca', u(18)), 0.8)]];
    const g1 = pe(t, tw('talk', u(19)), 0.5), g2 = pe(t, tw('kuarsa', u(19)), 0.5); mohsBars(ctx, t, T0, { lines: L, hi: { 0: g1, 1: g1, 6: g2 } });
    show(ctx, t, tw('talk', u(19)), 1e9, () => tag(ctx, 'tergores kuku', 220, 950 + 40, GRN, { size: 20 })); show(ctx, t, tw('kuarsa', u(19)), 1e9, () => { arrow(ctx, 1095, 440, 1095, 600, BLU, 6, 18, pe(t, tw('kuarsa', u(19)), 0.6)); tag(ctx, 'kuarsa menggores kaca', 1000, 420, BLU, { size: 20 }); });
    if (PL.on) return;
    headline(ctx, 'Skala Mohs', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'Mohs hardness scale', 480, 150, fF(36), ACC)); show(ctx, t, a + 1, 1e9, () => tag(ctx, '1 (paling lunak) → 10 (paling keras)', 140, 230, DARK, { size: 20 }));
  });
}
// ---------------------------------------------------------------- Bowen's reaction series
const N = { olv: [470, 340], pyx: [600, 460], amf: [730, 580], bio: [860, 700], pt: [1340, 340], pb: [1060, 700], kf: [960, 800], mus: [960, 890], qz: [960, 980] };
const ty = (T) => lerp(340, 800, (1200 - T) / 500);
function node(ctx, m, t, t0, { lab = 1, r = 26, side = 'r' } = {}) { if (pe(t, t0, 0.5) <= 0) return; const p = E.outBack(pe(t, t0, 0.5)); const [x, y] = N[m]; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); xtal(ctx, 0, 0, r, MIN[m][1]); ctx.restore(); if (lab) { const L = MIN[m][0]; side === 'l' ? tag(ctx, L, x - 40, y + 8, DARK, { size: 22, align: 'right' }) : tag(ctx, L, x + 40, y + 8, DARK, { size: 22 }); } }
function bowen(ctx, t, T, { axis = 1, temp = null } = {}) {
  if (axis) { const ax = 150; ctx.strokeStyle = D.line2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, 320); ctx.lineTo(ax, 1000); ctx.stroke(); [1200, 1000, 800, 700].forEach((v) => { const y = ty(v); ctx.beginPath(); ctx.moveTo(ax - 10, y); ctx.lineTo(ax + 10, y); ctx.stroke(); text(ctx, `${v} °C`, ax + 18, y + 8, fM(18, 700), D.muted); });
    const g = ctx.createLinearGradient(0, 320, 0, 1000); g.addColorStop(0, '#C8452B'); g.addColorStop(1, '#E9C47A'); ctx.fillStyle = g; rrect(ctx, ax - 6, 320, 12, 680, 6); ctx.fill(); text(ctx, 'panas', ax - 20, 312, fM(16, 700), RED, 'right'); text(ctx, 'dingin', ax - 20, 1000, fM(16, 700), BRN, 'right');
    if (temp != null) { const y = ty(temp); ctx.fillStyle = '#fff'; ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(150, y, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(200,69,43,0.35)'; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(165, y); ctx.lineTo(1500, y); ctx.stroke(); ctx.setLineDash([]); } }
  const seg = (A, B, t0, col = '#5E5446') => { const p = ease(pe(t, t0, 0.6)); if (p > 0) arrow(ctx, A[0] + (B[0] - A[0]) * 0.18, A[1] + (B[1] - A[1]) * 0.18, A[0] + (B[0] - A[0]) * 0.82, A[1] + (B[1] - A[1]) * 0.82, col, 5, 16, p); };
  seg(N.olv, N.pyx, T.pyx); seg(N.pyx, N.amf, T.amf); seg(N.amf, N.bio, T.bio);
  const pp = ease(pe(t, T.plag, 2.5)); if (pp > 0) { const [x0, y0] = N.pt, [x1, y1] = N.pb; const xe = lerp(x0, x1, pp), ye = lerp(y0, y1, pp); ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke(); const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#8E9DB2'); g.addColorStop(1, '#F1EEE6'); ctx.strokeStyle = g; ctx.lineWidth = 34; ctx.stroke(); ctx.lineCap = 'butt';
    tag(ctx, 'kaya Ca', x0 + 34, y0 - 10, '#5D6E86', { size: 20 }); if (pp > 0.9) tag(ctx, 'kaya Na', x1 + 34, y1 + 6, '#9A8F78', { size: 20 }); text(ctx, 'Plagioklas', lerp(x0, x1, 0.45) + 50, lerp(y0, y1, 0.45) + 10, fS(28, 700), D.fg); }
  seg(N.bio, N.kf, T.kf); seg(N.pb, N.kf, T.kf); seg(N.kf, N.mus, T.mus); seg(N.mus, N.qz, T.qz);
  node(ctx, 'olv', t, T.olv); node(ctx, 'pyx', t, T.pyx); node(ctx, 'amf', t, T.amf); node(ctx, 'bio', t, T.bio, { side: 'l' }); node(ctx, 'kf', t, T.kf); node(ctx, 'mus', t, T.mus); node(ctx, 'qz', t, T.qz);
  show(ctx, t, T.disc, 1e9, () => { tag(ctx, 'seri tidak kontinu', 330, 640, '#45513A', { size: 22 }); text(ctx, 'discontinuous series', 330, 690, fF(24), ACC); });
  show(ctx, t, T.cont, 1e9, () => { tag(ctx, 'seri kontinu', 1250, 600, '#5D6E86', { size: 22 }); text(ctx, 'continuous series', 1250, 650, fF(24), ACC); });
  show(ctx, t, T.maf, 1e9, () => tag(ctx, 'MAFIK · kaya Fe, Mg · gelap', 300, 270, '#45513A', { size: 22 }));
  show(ctx, t, T.fel, 1e9, () => tag(ctx, 'FELSIK · kaya Si · terang', 520, 930, '#B4642A', { size: 22 })); }
const bT = () => ({ olv: tw('olivin,', u(23)), pyx: tw('piroksen,', u(23)), amf: tw('amfibol,', u(23)), bio: tw('biotit.', u(23)), disc: tw('kontinu.', u(24)), plag: tw('plagioklas', u(25)), cont: tw('kontinu.', u(26)), kf: tw('K-feldspar,', u(28)), mus: tw('muskovit,', u(28)), qz: tw('kuarsa.', u(28)), maf: tw('mafik', u(22)), fel: tw('felsik', u(27)) });
const ALL = { olv: -9, pyx: -9, amf: -9, bio: -9, disc: -9, plag: -9, cont: -9, kf: -9, mus: -9, qz: -9, maf: -9, fel: -9 };
function sBowen(ctx, t) {
  scene(ctx, t, 'bowen', () => { const a = SC.bowen[0], T = bT();
    const K = [[a, 1260], [u(22), 1200], [T.olv, 1200], [T.pyx, 1100], [T.amf, 1000], [T.bio, 900], [u(27), 760], [T.kf, 720], [T.qz, 650]]; let temp = K[0][1]; for (let i = 0; i < K.length - 1; i++) if (t >= K[i][0]) temp = lerp(K[i][1], K[i + 1][1], ease(clamp((t - K[i][0]) / Math.max(0.3, K[i + 1][0] - K[i][0])))); if (t >= K[K.length - 1][0]) temp = K[K.length - 1][1];
    bowen(ctx, t, T, { temp: t > u(21) ? clamp(temp, 640, 1260) : null });
    // cooling chamber (right)
    ctx.save(); const cx = 1720, cy = 560; ctx.fillStyle = '#fff'; rrect(ctx, 1560, 300, 320, 470, 20); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); const f = clamp((1260 - temp) / 610); const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 170); g.addColorStop(0, mixC('#FFB347', '#A8532E', f)); g.addColorStop(1, mixC('#E2531F', '#5E2616', f)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 130, 180, 0, 0, 7); ctx.fill();
    ['olv', 'pyx', 'amf', 'bio', 'plag', 'kf', 'mus', 'qz'].forEach((m, i) => { const t0 = m === 'plag' ? T.plag : T[m]; for (let j = 0; j < 5; j++) { const s = E.outBack(pe(t, t0 + j * 0.15, 0.4)); if (s <= 0) continue; const id = i * 9 + j, ang = R(id) * 7, rr = Math.sqrt(R(id + 3)) * 0.8; xtal(ctx, cx + Math.cos(ang) * 130 * rr, cy + Math.sin(ang) * 180 * rr, 11 * s, MIN[m][1], R(id + 5) * 3); } });
    text(ctx, `${Math.round(temp / 10) * 10} °C`, cx, 350, fM(28, 700), D.fg, 'center'); text(ctx, 'magma mendingin', cx, 750, fM(18, 700), D.muted, 'center'); ctx.restore();
    if (PL.on) return;
    headline(ctx, 'Deret reaksi Bowen', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, "Bowen's reaction series", 680, 150, fF(36), ACC));
    show(ctx, t, u(21), u(22), () => popAt(ctx, t, u(21), 820, 250, () => pill(ctx, 'tidak bersamaan — BERURUTAN', 0, 0, RED, 26)));
  });
}
// ---------------------------------------------------------------- Goldich: weathering order + rock under rain
function sGoldich(ctx, t) {
  scene(ctx, t, 'goldich', () => { const a = SC.goldich[0];
    ctx.save(); ctx.translate(40, 260); ctx.scale(0.6, 0.6); ctx.translate(0, -300); bowen(ctx, t, ALL, { axis: 0 }); ctx.restore();
    const sp = (x, y) => [40 + x * 0.6, 260 + (y - 300) * 0.6]; const [ax, ay0] = sp(1580, 340), [, ay1] = sp(0, 980); const pg = ease(pe(t, a + 1, 1.5));
    if (pg > 0) { const g = ctx.createLinearGradient(0, ay0, 0, ay1); g.addColorStop(0, '#C8452B'); g.addColorStop(1, '#2F8A55'); ctx.strokeStyle = g; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(ax, ay0); ctx.lineTo(ax, lerp(ay0, ay1, pg)); ctx.stroke(); if (pg > 0.95) { ctx.fillStyle = '#2F8A55'; ctx.beginPath(); ctx.moveTo(ax - 20, ay1); ctx.lineTo(ax + 20, ay1); ctx.lineTo(ax, ay1 + 30); ctx.closePath(); ctx.fill(); }
      show(ctx, t, tw('Olivin', u(31)), 1e9, () => tag(ctx, 'paling mudah lapuk', ax - 20, ay0 - 20, RED, { size: 20, align: 'right' })); show(ctx, t, tw('Kuarsa', u(32)), 1e9, () => tag(ctx, 'paling tahan lapuk', ax - 30, ay1 + 20, GRN, { size: 20, align: 'right' })); }
    // rock under rain (right)
    const B = { x: 1060, y: 330, w: 720, h: 470 }; ctx.fillStyle = '#E4EAF0'; rrect(ctx, B.x - 20, B.y - 70, B.w + 40, B.h + 100, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(46,94,154,0.55)'; ctx.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = B.x + R(i) * B.w, y = B.y - 60 + ((t * 420 + R(i + 9) * 600) % (B.h + 60)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 20); ctx.stroke(); }
    const t1 = tw('Olivin', u(31)), t2 = tw('Kuarsa', u(32)); const TY = ['olv', 'pyx', 'plag', 'qz']; for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) { const id = i * 13 + j; const tyy = TY[Math.floor(R(id * 3 + 2) * 4)]; const x = B.x + (i + 0.5) * B.w / 11 + (R(id) - 0.5) * 20, y = B.y + (j + 0.5) * B.h / 7 + (R(id + 4) - 0.5) * 20; let s = 1, col = MIN[tyy][1];
      if (tyy === 'olv') s = 1 - ease(pe(t, t1 - 0.4, 1.6)); else if (tyy === 'pyx') s = 1 - 0.85 * ease(pe(t, t1 + 0.8, 2)); else if (tyy === 'plag') { col = mixC(MIN.plag[1], '#A9784E', ease(pe(t, t1 + 1.6, 2))); s = 1 - 0.35 * ease(pe(t, t1 + 1.6, 2)); }
      grain(ctx, x, y, 30 * s, col, id, { hl: tyy !== 'pyx' }); if (tyy === 'qz' && t > t2) { ctx.strokeStyle = `rgba(47,138,85,${0.8 * pe(t, t2, 0.6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke(); } }
    show(ctx, t, t1 + 1.6, 1e9, () => tag(ctx, 'feldspar → lempung', B.x + 20, B.y + B.h + 14, BRN, { size: 18 })); show(ctx, t, t2, 1e9, () => tag(ctx, 'tersisa: KUARSA', B.x + B.w - 220, B.y + B.h + 14, GRN, { size: 18 }));
    tag(ctx, 'pelapukan di permukaan', B.x, B.y - 40, BLU, { size: 18 });
    if (PL.on) return;
    headline(ctx, 'Bowen & pelapukan', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'Goldich stability series', 690, 150, fF(36), ACC));
    show(ctx, t, u(30), 1e9, () => { const x0 = 120, y0 = 880; panel(ctx, x0, y0, 880, 150, { acc: RED }); text(ctx, 'terbentuk paling panas', x0 + 28, y0 + 60, fS(32, 700), D.fg); text(ctx, '= paling jauh dari kondisi permukaan → tidak stabil', x0 + 28, y0 + 110, fM(20, 700), RED); });
  });
}
// ---------------------------------------------------------------- back to Belitung (3-D)
function sPasir(ctx, t) {
  scene(ctx, t, 'pasir', () => { const a = SC.pasir[0], b = SC.pasir[1], k = ease(clamp((t - a) / (b - a + 1.5)));
    EA.orbit(S1, 107.80, -2.545, 0, lerp(11, 8, k), lerp(215, 185, k), lerp(26, 20, k)); G3.renderSet(ctx, S1, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'BELITUNG · PULAU GRANIT', 'Pasir pantai = kuarsa sisa pelapukan');
    show(ctx, t, a + 0.8, 1e9, () => { const P = scr(S1, 107.765, -2.556, 0.03); dot(ctx, P[0], P[1], 8, '#fff'); tag(ctx, 'pasir kuarsa', P[0] + 16, P[1] - 14, ACC, { size: 22 }); const Q = scr(S1, 107.80, -2.6, 0.1); dot(ctx, Q[0], Q[1], 8, '#fff'); tag(ctx, 'granit lapuk', Q[0] + 16, Q[1] - 14, BRN, { size: 22 }); });
    show(ctx, t, tw('punggungan', u(33)), 1e9, () => { const x0 = W - 760, y0 = 800; panel(ctx, x0, y0, 700, 190, { acc: GRN }); text(ctx, 'BATUAN KAYA KUARSA', x0 + 28, y0 + 50, fM(18, 700), GRN); text(ctx, 'punggungan tahan erosi', x0 + 28, y0 + 116, fS(36, 700), D.fg); text(ctx, 'resistant ridge', x0 + 28, y0 + 162, fF(24), ACC); });
    show(ctx, t, a + 1.5, 1e9, () => { const x0 = 64, y0 = 860; ['granit', 'lapuk', 'sungai', 'pantai'].forEach((s, i) => { const p = pe(t, a + 1.5 + i * 0.5, 0.4); if (p <= 0) return; ctx.globalAlpha = p; pill(ctx, s, x0 + 90 + i * 190, y0 + 60, i === 3 ? ACC : DARK, 24); if (i < 3) arrow(ctx, x0 + 160 + i * 190, y0 + 60, x0 + 205 + i * 190, y0 + 60, '#fff', 4, 12); ctx.globalAlpha = 1; }); });
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  if (k === 0) { ctx.save(); ctx.translate(230, 60); ctx.scale(0.95, 0.95); bowen(ctx, t, ALL, { axis: 0 }); ctx.restore(); return; }
  if (k === 1) { sandLens(ctx, W / 2 + 300, H / 2, 470, t, 1); xtal(ctx, 380, 420, 120, MIN.qz[1], 0.2); xtal(ctx, 300, 700, 80, MIN.olv[1], -0.3); xtal(ctx, 520, 760, 70, MIN.kf[1], 0.5); return; }
  mohsBars(ctx, t, MO.map(() => -9), { hi: { 6: 1 } }); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-09', title: 'Mineral dan Deret Reaksi Bowen', sub: 'definisi mineral · silikat · sifat fisik · skala Mohs · deret Bowen · prinsip Goldich', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 4 · Mineral dan batuan', next: 'B05-10 · Siklus Batuan',
  gl: (t) => ['belitung', 'pasir'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['belitung', 1], ['magma', 4], ['mineral', 7], ['batuan', 9], ['silikat', 11], ['sifat', 14], ['mohs', 16], ['bowen', 20], ['goldich', 29], ['pasir', 33], ['soal', 34], ['jebakan', 42], ['ringkas', 51], ['outro', 56]],
  TERMS: [['Mineral', 'mineral', '', 7], ['Mineral silikat', 'silicate mineral', '', 11], ['Cerat', 'streak', '', 14], ['Skala Mohs', 'Mohs hardness scale', '', 16], ['Deret reaksi Bowen', "Bowen's reaction series", '', 20], ['Seri tidak kontinu', 'discontinuous series', '', 24], ['Prinsip Goldich', 'Goldich stability series', '', 29]],
  soal: {
    q: 'Pasir di banyak pantai didominasi butiran kuarsa, walaupun batuan asalnya mengandung olivin, piroksen, dan feldspar. Penjelasan yang paling tepat adalah …',
    opts: ['Kuarsa terbentuk paling panas → paling keras', 'Kuarsa membeku paling akhir → paling tahan lapuk', 'Olivin terbawa angin ke laut lepas', 'Kuarsa berasal dari cangkang organisme laut', 'Feldspar berubah menjadi kuarsa di pantai'], ans: 1, optFs: 26,
    ansT: () => u(39),
    steps: () => [[u(39), 'Bowen: kuarsa membeku paling akhir (± 700 °C)', 0, 28], [u(40), 'olivin & piroksen lapuk dulu; feldspar → lempung', 0, 28], [u(41), 'butiran yang tersisa = kuarsa', 1, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(44), 'Kuarsa terbentuk pada suhu paling tinggi', 'Olivin paling awal (tertinggi); kuarsa paling akhir', u(46)], [u(48), 'Warna = ciri mineral paling andal', 'Cerat, belahan, kekerasan lebih andal', u(50)]] },
  ringkas: { items: () => [[u(52), 'Mineral: padat, anorganik, alami, komposisi tertentu, kristal teratur'], [u(53), '> 90% kerak Bumi = mineral silikat'], [u(54), 'Mohs: talk 1 … kuarsa 7 … intan 10'], [u(55), 'Bowen: olivin (panas) → kuarsa (dingin); terakhir = paling tahan lapuk']] },
  scenes: { hero: sHero, hook: sHook, belitung: sBelitung, magma: sMagma, mineral: sMineral, batuan: sBatuan, silikat: sSilikat, sifat: sSifat, mohs: sMohs, bowen: sBowen, goldich: sGoldich, pasir: sPasir },
  async init() { W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; }); await G3.initGL({ exposure: 0.85 });
    const Bd = await EA.loadEarth('belitung'); S1 = EA.earthSet(Bd, { exag: 3.0, sunEl: 42, sunAz: 120, fogNear: 25, fogFar: 90, exposure: 1.1 }); },
});
