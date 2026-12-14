// B05-08 · Kerangka Tektonik Indonesia · OSNGEO.id — Bab 5 (kit4): peta Indonesia layar penuh dengan kamera bergerak (Aceh 2004 + tsunami, Palu 2018), tiga lempeng + panah gerak, Palung Sunda & megathrust, subduksi miring → Sesar Semangko, Busur Banda (dalam vulkanik / luar nonvulkanik), Sulawesi–Maluku (subduksi ganda), Palu-Koro 3-D, Puncak Jaya 3-D, Kalimantan stabil.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as T from './lib/tect.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 280.0;
const ACC = '#1F4E8C', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418', BRN = '#7A4A20', OCE = '#1F4E8C';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let SP = null, SJ = null, W50 = null, BORNEO = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// ---------------------------------------------------------------- tectonic lines (approximate, schematic)
const SUNDA = [[92.5, 14], [93, 10], [93.8, 6.5], [95, 3.5], [96.5, 1], [98.5, -2], [100.5, -4.5], [102.5, -6.5], [105, -8.2], [108, -9.6], [111, -10.3], [114, -10.8], [117, -11.2], [120, -11.3]];
const BANDA = [[120, -11.3], [122.5, -11], [125, -10.4], [127.5, -9.7], [130, -8.9], [132, -7.6], [133, -6], [132.6, -4.6], [131, -3.7], [129, -3.4], [127.6, -3.6]];
const NSUL = [[120.3, 1.5], [122, 1.75], [124, 1.95]], PHIL = [[126.8, 10], [126.9, 8], [127.3, 5.8], [127.9, 4.2]], NGT = [[133.5, -0.2], [136, -0.6], [139, -1.5], [142, -2.4]];
const SANG = [[124.9, 0.6], [125.1, 2], [125.3, 3.6], [125.5, 5]], HALM = [[126.3, 0.4], [126.2, 2], [126.1, 3.5], [126.2, 5]];
const SEMANGKO = [[95.3, 5.6], [96.5, 4.4], [97.6, 3.2], [98.6, 2.2], [99.6, 0.8], [100.5, -0.6], [101.5, -2.1], [102.6, -3.5], [103.6, -4.6], [104.6, -5.6]];
const PALUKORO = [[119.72, 0.4], [119.85, -0.6], [120.0, -1.3], [120.25, -2.1]], MATANO = [[120.25, -2.1], [121.3, -2.5], [122.3, -2.8]], SORONG = [[121.8, -1.9], [124, -1.8], [126.5, -1.7], [129, -1.0], [131, -0.9], [133, -0.6]];
const PAPFOLD = [[133.5, -3.3], [136, -3.9], [138, -4.1], [141, -4.7]];
const VOLS = [[95.66, 5.45], [98.39, 3.17], [99.54, 1.81], [100.47, -0.38], [101.26, -1.7], [103.13, -4.03], [104.2, -5.2], [105.42, -6.1], [107.73, -7.18], [109.21, -7.24], [110.44, -7.54], [112.31, -7.93], [112.92, -8.11], [114.04, -8.06], [115.51, -8.34], [116.46, -8.41], [118.0, -8.25], [119.06, -8.2], [121.0, -8.8], [121.7, -8.77], [122.78, -8.54]];
const VOLB = [[124.13, -8.5], [126.65, -7.6], [128.67, -7.15], [129.13, -6.92], [129.5, -6.73], [130.0, -6.3], [130.3, -5.53], [129.88, -4.52]];
const VOLN = [[124.79, 1.36], [124.73, 1.11], [125.4, 2.78], [125.45, 3.67], [127.33, 0.8], [127.53, 1.38], [127.88, 1.69]];
const OUTER = [['Timor', 125, -9.3], ['Tanimbar', 131.5, -7.6], ['Seram', 129.4, -3.1]];
const tri = (ctx, x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.9, y + r * 0.6); ctx.lineTo(x - r * 0.9, y + r * 0.6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); };
const FULL = { x: 0, y: 0, w: W, h: H };
const cam = (cx, cy, span) => { const sl = span * H / W; return [cx - span / 2, cx + span / 2, cy - sl / 2, cy + sl / 2]; };
const lerpCam = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));
function pl(ctx, pj, pts, col, w, p = 1, dash = null) { const P = pts.map(([a, b]) => pj(a, b)); const n = Math.max(2, Math.ceil(P.length * clamp(p))); if (p <= 0) return; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); P.slice(0, n).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); }
function trenchL(ctx, pj, pts, side, col, w, p = 1, glow = 0, t = 0) { if (p <= 0) return; if (glow > 0) pl(ctx, pj, pts, `rgba(80,160,255,${0.4 * glow * (0.6 + 0.4 * Math.sin(t * 5))})`, w * 5, p); const g = (lo, la) => pj(lo, la); T.trench(ctx, g, pts, side, col, w, p); }
function faultL(ctx, pj, pts, p, t, col = '#B0252B') { pl(ctx, pj, pts, 'rgba(255,255,255,0.75)', 9, p); pl(ctx, pj, pts, col, 4, p, [14, 8]); }
function shear(ctx, pj, pts, t, col = '#B0252B', k = 1) { if (k <= 0) return; const P = pts.map(([a, b]) => pj(a, b)); const i = Math.floor(P.length / 2); const A = P[i - 1], B = P[i]; const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); const ux = dx / L, uy = dy / L, nx = -uy, ny = ux; const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; const s = 40 + 10 * Math.sin(t * 3);
  ctx.save(); ctx.globalAlpha *= k; arrow(ctx, m[0] + nx * 22 - ux * s, m[1] + ny * 22 - uy * s, m[0] + nx * 22 + ux * s, m[1] + ny * 22 + uy * s, col, 5, 14); arrow(ctx, m[0] - nx * 22 + ux * s, m[1] - ny * 22 + uy * s, m[0] - nx * 22 - ux * s, m[1] - ny * 22 - uy * s, col, 5, 14); ctx.restore(); }
function vols(ctx, pj, L, p, r = 9, col = RED) { const n = Math.ceil(L.length * clamp(p)); L.slice(0, n).forEach(([lo, la]) => { const [x, y] = pj(lo, la); tri(ctx, x, y, r, col); }); }
function quakeDots(ctx, pj, t, k, lines, { inland = 1.2, n = 4, seed = 1 } = {}) { if (k <= 0) return; let i = seed * 100; for (const L of lines) for (let j = 0; j < L.length - 1; j++) for (let f = 0; f < n; f++) { i++; const h = Math.abs((Math.sin(i * 91.7) * 43758.55) % 1); if (h > k) continue; const r = Math.abs((Math.sin(i * 17.3) * 9631.1) % 1); const lo = lerp(L[j][0], L[j + 1][0], (f + 0.5) / n), la = lerp(L[j][1], L[j + 1][1], (f + 0.5) / n); const dx = L[j + 1][0] - L[j][0], dy = L[j + 1][1] - L[j][1], d = Math.hypot(dx, dy) || 1; const off = r * inland; const [x, y] = pj(lo - dy / d * off, la + dx / d * off);
    const pu = (t * 0.7 + h * 3) % 1; const col = r < 0.35 ? '#E2452B' : r < 0.7 ? '#E9A520' : '#2E5E9A'; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); ctx.strokeStyle = col; ctx.globalAlpha = 0.6 * (1 - pu); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 5 + pu * 12, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } }
// base map with a camera ext; returns projection
function base(ctx, ext, t, { dim = 0 } = {}) { const pj = G.mapProj(FULL, ext); if (W50) G.drawMap(ctx, G.subset(W50, ext), pj, { t }); if (dim > 0) { ctx.fillStyle = `rgba(246,241,230,${dim})`; ctx.fillRect(0, 0, W, H); } return pj; }
function allLines(ctx, pj, t, { tr = 1, fa = 0, vo = 0, gl = 0 } = {}) { trenchL(ctx, pj, SUNDA, 1, '#1F4E8C', 4, tr, gl, t); trenchL(ctx, pj, BANDA, 1, '#1F4E8C', 4, tr, gl, t); trenchL(ctx, pj, NSUL, 1, '#1F4E8C', 3, tr); trenchL(ctx, pj, PHIL, 1, '#1F4E8C', 3, tr); trenchL(ctx, pj, NGT, -1, '#1F4E8C', 3, tr); trenchL(ctx, pj, SANG, -1, '#1F4E8C', 3, tr); trenchL(ctx, pj, HALM, 1, '#1F4E8C', 3, tr); pl(ctx, pj, PAPFOLD, '#7A4A20', 5, tr);
  if (fa > 0) { faultL(ctx, pj, SEMANGKO, fa, t); faultL(ctx, pj, PALUKORO, fa, t); faultL(ctx, pj, MATANO, fa, t); faultL(ctx, pj, SORONG, fa, t); } if (vo > 0) { vols(ctx, pj, VOLS, vo, 8); vols(ctx, pj, VOLB, vo, 8); vols(ctx, pj, VOLN, vo, 8); } }
const card = (ctx, x0, y0, w, h, kick, l1, l2, col) => { panel(ctx, x0, y0, w, h, { acc: col }); text(ctx, kick, x0 + 28, y0 + 46, fM(18, 700), col); text(ctx, l1, x0 + 28, y0 + 102, fS(32, 700), D.fg); if (l2) text(ctx, l2, x0 + 28, y0 + 150, fS(26, 700), col); };
// ---------------------------------------------------------------- hook: Aceh 2004 → Palu 2018
const ACEH = [95.98, 3.3], PALU = [119.84, -0.18], RUP = [[95.6, 2.6], [94.8, 4], [94.2, 5.6], [93.6, 7.4], [93.2, 9.2], [92.9, 11], [92.8, 12.6]];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    const kz = ease(clamp((t - u(2) + 0.6) / 3)); const ext = lerpCam(cam(90, 4, 46), cam(119.9, -0.6, 6), kz); const pj = base(ctx, ext, t);
    if (kz < 0.7) { trenchL(ctx, pj, SUNDA, 1, '#1F4E8C', 4, 1); pl(ctx, pj, RUP, 'rgba(255,255,255,0.8)', 18, pe(t, a + 1, 6)); pl(ctx, pj, RUP, RED, 9, pe(t, a + 1, 6));
      const [ex, ey] = pj(...ACEH); show(ctx, t, a + 0.5, 1e9, () => { T.TC && null; ctx.fillStyle = RED; ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 10 : 24; ctx.lineTo(ex + Math.cos(an) * r, ey + Math.sin(an) * r); } ctx.closePath(); ctx.fill(); });
      show(ctx, t, u(1), 1e9, () => { const k = pj.k; for (let i = 0; i < 6; i++) { const rr = ((t - u(1)) * 1.6 + i * 1.5) * k; if (rr <= 0) continue; ctx.strokeStyle = `rgba(46,94,154,${Math.max(0, 0.8 - rr / (30 * k))})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex, ey, rr, 0, 7); ctx.stroke(); } }); }
    else { faultL(ctx, pj, PALUKORO, 1, t); shear(ctx, pj, PALUKORO, t, '#B0252B', pe(t, u(3), 0.6)); const [px, py] = pj(...PALU); const r = 14 + 6 * Math.sin(t * 6); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke(); dot(ctx, px, py, 8, RED); }
    if (PL.on) return;
    if (kz < 0.5) { cap(ctx, t, a + 0.2, '26 DESEMBER 2004 · ACEH', 'Dasar laut patah ratusan kilometer'); show(ctx, t, u(1), 1e9, () => card(ctx, 1240, 700, 560, 200, 'GEMPA & TSUNAMI', 'M 9,1', 'melanda belasan negara', RED)); }
    else { cap(ctx, t, u(2), '28 SEPTEMBER 2018 · PALU', 'Mekanisme yang sama sekali berbeda'); show(ctx, t, u(3), 1e9, () => card(ctx, 1240, 700, 560, 200, 'SESAR PALU-KORO', 'bergeser mendatar', 'dua blok batuan', '#B0252B')); }
    show(ctx, t, u(4), 1e9, () => popAt(ctx, t, u(4), 960, 560, () => { pill(ctx, 'DUA GEMPA · DUA MESIN TEKTONIK', 0, 0, DARK, 34); }));
    show(ctx, t, u(5), 1e9, () => popAt(ctx, t, u(5), 960, 640, () => pill(ctx, 'KERANGKA TEKTONIK INDONESIA', 0, 0, ACC, 30)));
  }, { bg: false });
}
// ---------------------------------------------------------------- three plates
const PLT = [['LEMPENG INDO-AUSTRALIA', 108, -15, OCE, [108, -16, 110, -11]], ['LEMPENG EURASIA', 106, 6.5, BRN, [104, 6, 106.5, 6]], ['LEMPENG PASIFIK', 139, 5.5, '#9A6A10', [140, 4, 135, 5]], ['LEMPENG FILIPINA', 131, 8.5, '#6A6A6A', [131, 9, 128, 9]]];
function sTiga(ctx, t) {
  scene(ctx, t, 'tiga', () => { const a = SC.tiga[0];
    const ext = cam(117 + Math.sin(t * 0.1) * 0.5, -2.5, 54); const pj = base(ctx, ext, t); allLines(ctx, pj, t, { tr: pe(t, a + 0.5, 3), fa: pe(t, a + 2, 2) });
    PLT.forEach(([s, lo, la, c, v], i) => show(ctx, t, i < 3 ? tw(['Indo-Australia,', 'Eurasia,', 'Pasifik,'][i], u(7)) : tw('Filipina', u(7)), 1e9, () => { const [x, y] = pj(lo, la); pill(ctx, s, x, y, c, 22); const A = pj(v[0], v[1]), B = pj(v[2], v[3]); const p = 0.4 + 0.6 * ((t * 0.5 + i * 0.3) % 1); arrow(ctx, A[0], A[1] + 40, lerp(A[0], B[0], p), lerp(A[1], B[1], p) + 40, c, 7, 22); }));
    if (PL.on) return;
    headline(ctx, 'Pertemuan tiga lempeng besar', 80, 120, 50, D.fg, t, a + 0.1);
    show(ctx, t, u(8), 1e9, () => card(ctx, 1260, 820, 600, 200, 'HAMPIR SELURUHNYA', 'aktif secara tektonik', '… dengan satu pengecualian', RED));
  }, { bg: false });
}
// ---------------------------------------------------------------- Sunda arc: subduction, volcanoes, megathrust
function sSunda(ctx, t) {
  scene(ctx, t, 'sunda', () => { const a = SC.sunda[0];
    const ext = lerpCam(cam(117, -2.5, 54), cam(106, -3.5, 34), ease(clamp((t - a) / 4))); const pj = base(ctx, ext, t); trenchL(ctx, pj, SUNDA, 1, '#1F4E8C', 5, 1, 1, t);
    show(ctx, t, u(10), 1e9, () => { const A = pj(101, -12), B = pj(103, -8.5), C = pj(110, -15), Dd = pj(111, -11.5); const p = 0.4 + 0.6 * ((t * 0.5) % 1); arrow(ctx, A[0], A[1], lerp(A[0], B[0], p), lerp(A[1], B[1], p), OCE, 8, 24); arrow(ctx, C[0], C[1], lerp(C[0], Dd[0], p), lerp(C[1], Dd[1], p), OCE, 8, 24); });
    show(ctx, t, u(12), 1e9, () => { vols(ctx, pj, VOLS, pe(t, u(12), 3), 10); quakeDots(ctx, pj, t, pe(t, u(12), 3), [SUNDA.slice(2)], { inland: 2.2, n: 3 }); });
    if (PL.on) return;
    headline(ctx, 'Jalur barat dan selatan', 80, 120, 50, D.fg, t, a + 0.1);
    show(ctx, t, u(10), 1e9, () => { const [x, y] = pj(97, -6); pill(ctx, 'PALUNG SUNDA', x, y, OCE, 24); const [x2, y2] = pj(104, -14); tag(ctx, 'Indo-Australia menunjam di bawah Eurasia', x2 - 200, y2, OCE, { size: 20 }); });
    show(ctx, t, u(11), 1e9, () => card(ctx, 1260, 290, 600, 170, 'LAJU PENUNJAMAN', '± 5–7 cm / tahun', '', OCE));
    show(ctx, t, u(12), 1e9, () => card(ctx, 1260, 480, 600, 170, 'HASILNYA', 'jalur gempa + busur gunung api', 'Sumatra → Nusa Tenggara', RED));
    show(ctx, t, u(13), 1e9, () => { const x0 = 1260, y0 = 600, w = 600, h = 380; panel(ctx, x0, y0, w, h, { acc: RED }); const B = { x: x0 + 14, y: y0 + 60, w: w - 28, h: h - 74 }; const G0 = T.subGeom(B, 'oc'); T.subd(ctx, G0, t, { prism: 0.8, basin: 0.6, erupt: 0.5 }); const s0 = G0.depthS(8), s1 = G0.depthS(45); ctx.strokeStyle = SUN; ctx.lineWidth = 7; ctx.beginPath(); for (let s = s0; s <= s1; s += 4) { const [x, y] = G0.top(s); s === s0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); text(ctx, 'MEGATHRUST · bidang pertemuan lempeng', x0 + 28, y0 + 42, fM(18, 700), RED); const [mx, my] = G0.top(G0.depthS(25)); dot(ctx, mx, my, 8, RED); });
  }, { bg: false });
}
// ---------------------------------------------------------------- oblique subduction → Semangko
function sMiring(ctx, t) {
  scene(ctx, t, 'miring', () => { const a = SC.miring[0];
    const ext = lerpCam(cam(106, -3.5, 34), cam(103.5, -3, 24), ease(clamp((t - a) / 3))); const pj = base(ctx, ext, t); trenchL(ctx, pj, SUNDA, 1, '#1F4E8C', 5, 1); vols(ctx, pj, VOLS, 1, 8, 'rgba(200,69,43,0.6)');
    const vec = (lo, la, ang, len, col, w, p = 1) => { const [x, y] = pj(lo, la); const r = ang * Math.PI / 180; arrow(ctx, x, y, x + Math.sin(r) * len, y - Math.cos(r) * len, col, w, 22, p); return [x, y]; };
    // Sumatra: plate motion ~N10E, trench normal ~N45E → normal + parallel components
    show(ctx, t, u(15), 1e9, () => { const p = pe(t, u(15), 0.8); const [x, y] = vec(97.2, -3.2, 10, 220, OCE, 9, p); text(ctx, 'gerak lempeng', x - 170, y + 40, fM(18, 700), OCE); });
    show(ctx, t, u(16), 1e9, () => { const p = pe(t, u(16), 0.8); const L = 220; const r = 10 * Math.PI / 180, n = 45 * Math.PI / 180; const cn = Math.cos(r - n) * L, cp = Math.sin(r - n) * L; vec(97.2, -3.2, 45, cn, '#2F8A55', 7, p); vec(97.2, -3.2, -45, -cp, SUN, 7, p); const [x, y] = pj(97.2, -3.2); text(ctx, 'menunjam', x + 120, y - 120, fS(24, 700), GRN); text(ctx, 'geser mendatar', x - 260, y - 150, fS(24, 700), '#B37A10'); });
    show(ctx, t, u(18), 1e9, () => { faultL(ctx, pj, SEMANGKO, pe(t, u(18), 2), t); shear(ctx, pj, SEMANGKO, t, '#B0252B', pe(t, u(18) + 1, 0.6)); const [x, y] = pj(100.6, -0.4); tag(ctx, 'Sesar Besar Sumatra (Semangko)', x + 30, y - 10, '#B0252B', { size: 20 }); const A = pj(95.3, 5.6), B = pj(104.6, -5.6); tag(ctx, 'Aceh', A[0] + 10, A[1] - 16, DARK, { size: 16 }); tag(ctx, 'Lampung', B[0] + 10, B[1] + 20, DARK, { size: 16 }); });
    show(ctx, t, u(19), 1e9, () => { const [x, y] = vec(111, -13, 2, 200, OCE, 9, pe(t, u(19), 0.8)); tag(ctx, 'Jawa: hampir TEGAK LURUS → tanpa sesar geser besar', x - 300, y + 50, OCE, { size: 18 }); });
    if (PL.on) return;
    headline(ctx, 'Sumatra vs Jawa', 80, 120, 50, D.fg, t, a + 0.1);
    show(ctx, t, u(15), 1e9, () => card(ctx, 1260, 290, 600, 170, 'BARAT SUMATRA', 'penunjaman MIRING', 'oblique subduction', OCE));
  }, { bg: false });
}
// ---------------------------------------------------------------- Banda arc
function sBanda(ctx, t) {
  scene(ctx, t, 'banda', () => { const a = SC.banda[0];
    const ext = lerpCam(cam(103.5, -3, 24), cam(126, -6.8, 17), ease(clamp((t - a) / 3))); const pj = base(ctx, ext, t); trenchL(ctx, pj, SUNDA, 1, '#1F4E8C', 4, 1); trenchL(ctx, pj, BANDA, 1, '#1F4E8C', 5, 1, 1, t);
    show(ctx, t, u(21), 1e9, () => { const A = pj(131, -15), B = pj(129.5, -11.2); const p = 0.4 + 0.6 * ((t * 0.5) % 1); arrow(ctx, A[0], A[1], lerp(A[0], B[0], p), lerp(A[1], B[1], p), BRN, 9, 26); const [x, y] = pj(129, -13.8); tag(ctx, 'tepi benua Australia', x - 260, y + 30, BRN, { size: 20 }); });
    show(ctx, t, u(23), 1e9, () => { vols(ctx, pj, [...VOLS.slice(-4), ...VOLB], pe(t, u(23), 2), 12); const [x, y] = pj(127.5, -6.2); tag(ctx, 'BUSUR DALAM · vulkanik', x - 420, y - 30, RED, { size: 20 }); const B1 = pj(129.88, -4.52); tag(ctx, 'Banda Api', B1[0] + 16, B1[1] - 6, RED, { size: 16 }); const W1 = pj(126.65, -7.6); tag(ctx, 'Wetar', W1[0] - 30, W1[1] + 30, RED, { size: 16 }); });
    show(ctx, t, u(24), 1e9, () => { OUTER.forEach(([s, lo, la], i) => show(ctx, t, tw(s, u(24)), 1e9, () => { const [x, y] = pj(lo, la); const r = 34 + 4 * Math.sin(t * 4 + i); ctx.strokeStyle = BRN; ctx.lineWidth = 5; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); tag(ctx, s, x + r + 6, y + 8, BRN, { size: 18 }); })); });
    if (PL.on) return;
    headline(ctx, 'Busur Banda', 80, 120, 50, D.fg, t, a + 0.1);
    show(ctx, t, u(21), 1e9, () => card(ctx, 1260, 290, 600, 170, 'BUSUR KEPULAUAN × BENUA AUSTRALIA', 'busur melengkung tajam', '', BRN));
    show(ctx, t, u(25), 1e9, () => card(ctx, 1260, 820, 600, 200, 'BUSUR LUAR · NONVULKANIK', 'sedimen & potongan kerak', 'yang terangkat', BRN));
  }, { bg: false });
}
// ---------------------------------------------------------------- Sulawesi–Maluku
function doubleSub(ctx, B, t) { const sy = B.y + B.h * 0.3, cx = B.x + B.w / 2; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 12); ctx.clip(); ctx.fillStyle = T.TC.sky; ctx.fillRect(B.x, B.y, B.w, B.h); ctx.fillStyle = T.TC.sea; ctx.fillRect(B.x, sy, B.w, B.h); const g = ctx.createLinearGradient(0, sy, 0, B.y + B.h); g.addColorStop(0, T.TC.mant); g.addColorStop(1, T.TC.mantD); ctx.fillStyle = g; ctx.fillRect(B.x, sy + 60, B.w, B.h);
  ctx.fillStyle = T.TC.oc; ctx.beginPath(); ctx.moveTo(cx - 120, sy + 40); ctx.lineTo(cx + 120, sy + 40); ctx.lineTo(cx + 200, B.y + B.h); ctx.lineTo(cx + 140, B.y + B.h); ctx.lineTo(cx, sy + 100); ctx.lineTo(cx - 140, B.y + B.h); ctx.lineTo(cx - 200, B.y + B.h); ctx.closePath(); ctx.fill();
  for (let m = 0; m < 10; m++) { const q = ((t * 0.15 + m / 10) % 1); for (const sg of [-1, 1]) { const x = cx + sg * (q < 0.4 ? q / 0.4 * 120 : 120 + (q - 0.4) / 0.6 * 60), y = q < 0.4 ? sy + 40 : sy + 40 + (q - 0.4) / 0.6 * (B.y + B.h - sy - 40); dot(ctx, x, y + 6, 4, 'rgba(255,255,255,0.6)'); } }
  ctx.fillStyle = T.TC.cont; ctx.fillRect(B.x, sy + 20, cx - 140 - B.x, 70); ctx.fillRect(cx + 140, sy + 20, B.x + B.w - cx - 140, 70); T.volcano(ctx, cx - 230, sy + 20, 90, 50, t, 0.6); T.volcano(ctx, cx + 230, sy + 20, 90, 50, t, 0.6); ctx.restore();
  text(ctx, 'Sangihe', cx - 280, sy - 50, fM(16, 700), RED); text(ctx, 'Halmahera', cx + 180, sy - 50, fM(16, 700), RED); text(ctx, 'Lempeng Laut Maluku', cx - 90, sy + 30, fM(14, 700), '#fff'); }
function sSulmal(ctx, t) {
  scene(ctx, t, 'sulmal', () => { const a = SC.sulmal[0];
    const ext = lerpCam(cam(126, -6.8, 17), cam(123, 0, 15), ease(clamp((t - a) / 3))); const pj = base(ctx, ext, t); allLines(ctx, pj, t, { tr: 1, fa: 1, vo: 1 });
    show(ctx, t, u(27), 1e9, () => { shear(ctx, pj, PALUKORO, t, '#B0252B', 1); const [x, y] = pj(119.9, -0.9); tag(ctx, 'Sesar Palu-Koro', x - 240, y, '#B0252B', { size: 20 }); const [x2, y2] = pj(127, -1.7); tag(ctx, 'Sesar Sorong', x2, y2 + 30, '#B0252B', { size: 18 }); const [x3, y3] = pj(121.3, -2.5); tag(ctx, 'Matano', x3, y3 + 30, '#B0252B', { size: 18 }); });
    if (PL.on) return;
    headline(ctx, 'Sulawesi dan Maluku', 80, 120, 50, D.fg, t, a + 0.1); show(ctx, t, a + 0.6, 1e9, () => tag(ctx, 'kawasan tumbukan paling rumit', 84, 170, DARK, { size: 20 }));
    show(ctx, t, u(28), 1e9, () => { const x0 = 1240, y0 = 560, w = 620, h = 420; panel(ctx, x0, y0, w, h, { acc: OCE }); text(ctx, 'LAUT MALUKU · SUBDUKSI GANDA', x0 + 28, y0 + 42, fM(18, 700), OCE); doubleSub(ctx, { x: x0 + 14, y: y0 + 60, w: w - 28, h: h - 74 }, t); });
  }, { bg: false });
}
// ---------------------------------------------------------------- Palu 3-D
function sPalu(ctx, t) {
  scene(ctx, t, 'palu', () => { const a = SC.palu[0], b = SC.palu[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SP, 119.9, -0.93, -0.2, lerp(34, 26, k), lerp(-10, 15, k), lerp(38, 32, k)); G3.renderSet(ctx, SP, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'LEMBAH PALU · SULAWESI TENGAH', 'Lembah lurus Sesar Palu-Koro');
    show(ctx, t, a + 0.8, 1e9, () => { const A = scr(SP, 119.86, -0.72, 0.2), B = scr(SP, 119.98, -1.15, 0.2); ctx.save(); ctx.setLineDash([14, 8]); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke(); ctx.restore(); const P = scr(SP, 119.87, -0.89, 0.1); tag(ctx, 'Kota Palu', P[0] + 20, P[1], DARK, { size: 20 }); tag(ctx, 'Sesar Palu-Koro', B[0] + 20, B[1] - 30, RED, { size: 20 }); });
    show(ctx, t, a + 1.5, 1e9, () => { const x0 = W - 660, y0 = 800; panel(ctx, x0, y0, 600, 180, { acc: RED }); text(ctx, 'GEMPA PALU 2018 · M 7,5', x0 + 28, y0 + 50, fM(18, 700), RED); text(ctx, 'sesar geser + likuefaksi', x0 + 28, y0 + 118, fS(34, 700), D.fg); });
  }, { bg: false });
}
// ---------------------------------------------------------------- Papua / Puncak Jaya 3-D
function sPapua(ctx, t) {
  scene(ctx, t, 'papua', () => { const a = SC.papua[0], b = SC.papua[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SJ, 137.16, -4.07, 0.5, lerp(26, 19, k), lerp(170, 200, k), lerp(30, 26, k)); G3.renderSet(ctx, SJ, t, 1); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PUNCAK JAYA · PEGUNUNGAN TENGAH PAPUA', 'Terbentuk oleh tumbukan');
    show(ctx, t, tw('Puncak', u(30)), 1e9, () => { const P = scr(SJ, 137.158, -4.079, 4.8); tag(ctx, 'Puncak Jaya 4.884 m', P[0] + 20, P[1] - 30, BRN, { size: 22 }); });
    show(ctx, t, u(30), 1e9, () => { const x0 = W - 660, y0 = 800; panel(ctx, x0, y0, 600, 180, { acc: BRN }); text(ctx, 'PAPUA', x0 + 28, y0 + 50, fM(18, 700), BRN); text(ctx, 'utara: Pasifik & Karolina', x0 + 28, y0 + 104, fS(28, 700), D.fg); text(ctx, 'tengah: pegunungan tumbukan', x0 + 28, y0 + 150, fS(28, 700), BRN); });
  }, { bg: false });
}
// ---------------------------------------------------------------- Kalimantan, the stable exception
function sKalim(ctx, t) {
  scene(ctx, t, 'kalim', () => { const a = SC.kalim[0];
    const ext = cam(116, -2, 40); const pj = base(ctx, ext, t); allLines(ctx, pj, t, { tr: 1, fa: 1, vo: 1 }); quakeDots(ctx, pj, t, 0.8, [SUNDA.slice(2), BANDA, PALUKORO, SORONG, SANG, HALM], { inland: 2, n: 3 });
    if (BORNEO) { const k = pe(t, u(31), 1); ctx.save(); ctx.globalAlpha *= k * (0.6 + 0.2 * Math.sin(t * 2)); ctx.fillStyle = 'rgba(47,138,85,0.55)'; ctx.beginPath(); BORNEO.forEach(([lo, la], i) => { const [x, y] = pj(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.strokeStyle = GRN; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
    show(ctx, t, u(32), 1e9, () => { ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(47,138,85,0.8)'; ctx.lineWidth = 3; const [x0, y0] = pj(100, 6), [x1, y1] = pj(118, -7.5); rrect(ctx, x0, y0, x1 - x0, y1 - y0, 40); ctx.stroke(); ctx.restore(); const [x, y] = pj(104.5, 5); tag(ctx, 'Paparan Sunda (Sunda Shelf)', x, y, GRN, { size: 18 }); });
    if (PL.on) return;
    headline(ctx, 'Pengecualian: Kalimantan', 80, 120, 50, D.fg, t, a + 0.1);
    show(ctx, t, u(31) + 0.6, 1e9, () => { const [x, y] = pj(114, 0.5); pill(ctx, 'RELATIF STABIL', x, y, GRN, 26); });
    show(ctx, t, u(33), 1e9, () => card(ctx, 1260, 820, 600, 200, 'KALIMANTAN', 'hampir tanpa gunung api aktif', 'gempa besar jarang', GRN));
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; const ext = [cam(117, -2.5, 52), cam(104, -3, 26), cam(125, -5, 22)][k]; const pj = base(ctx, ext, t); allLines(ctx, pj, t, { tr: 1, fa: 1, vo: 1, gl: 1 }); quakeDots(ctx, pj, t, 0.8, [SUNDA.slice(2), BANDA, PALUKORO, SORONG], { inland: 2, n: 3 }); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-08', title: 'Kerangka Tektonik Indonesia', sub: 'tiga lempeng · Palung Sunda & megathrust · Sesar Semangko · Busur Banda · Palu-Koro · Papua · Kalimantan', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 3 · Batas lempeng', next: 'B05-09 · Mineral dan Deret Reaksi Bowen',
  gl: (t) => ['palu', 'papua'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['tiga', 7], ['sunda', 9], ['miring', 14], ['banda', 20], ['sulmal', 26], ['palu', 27], ['sulmal2', 28], ['papua', 29], ['kalim', 31], ['soal', 34], ['jebakan', 42], ['ringkas', 49], ['outro', 54]],
  TERMS: [['Megathrust', 'megathrust', '', 13], ['Subduksi miring', 'oblique subduction', '', 15], ['Sesar geser', 'strike-slip fault', '', 18], ['Busur luar nonvulkanik', 'non-volcanic outer arc', '', 24], ['Subduksi ganda', 'double subduction', '', 28]],
  soal: {
    q: 'Pulau Flores memiliki banyak gunung api aktif, sedangkan Pulau Timor di tenggaranya tidak memiliki gunung api aktif. Penjelasan yang paling tepat adalah …',
    opts: ['Timor di atas titik panas yang sudah padam', 'Timor = busur luar nonvulkanik', 'Timor terletak di batas divergen', 'Timor tersusun atas kerak samudra muda', 'Magma di bawah Timor sudah habis'], ans: 1, optFs: 26,
    ansT: () => u(39),
    steps: () => [[u(39), 'Timor = busur luar nonvulkanik', 1, 30], [u(40), 'di antara palung dan busur gunung api', 0, 28], [tw('belum', u(40)), 'lempeng belum cukup dalam → belum ada magma', 0, 28], [u(41), 'busur gunung api: Flores · Alor · Wetar', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(44), 'Semangko dari subduksi tegak lurus', 'Semangko dari subduksi MIRING (gaya geser)', u(45)], [u(47), 'Kalimantan bebas gempa sama sekali', 'Relatif stabil; gempa kecil di sesar lokal', u(48)]] },
  ringkas: { items: () => [[u(50), 'Indo-Australia · Eurasia · Pasifik · Filipina'], [u(51), 'Palung Sunda: gempa + gunung api; miring → Semangko'], [u(52), 'Busur Banda: dalam vulkanik, luar nonvulkanik'], [u(53), 'Sulawesi–Maluku sesar aktif · Papua tumbukan · Kalimantan stabil']] },
  scenes: { hero: sHero, hook: sHook, tiga: sTiga, sunda: sSunda, miring: sMiring, banda: sBanda, sulmal: sSulmal, palu: sPalu, sulmal2: (ctx, t) => sSulmal2(ctx, t), papua: sPapua, kalim: sKalim },
  async init() { W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    BORNEO = W50.filter((r) => { const xs = r.map((q) => q[0]), ys = r.map((q) => q[1]); const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2; return cx > 110 && cx < 116 && cy > -1 && cy < 3 && r.length > 50; }).sort((a, b) => b.length - a.length)[0] || null;
    await G3.initGL({ exposure: 0.85 }); const Pd = await EA.loadEarth('palu'); SP = EA.earthSet(Pd, { exag: 1.6, sunEl: 38, sunAz: 110, fogNear: 40, fogFar: 130, exposure: 1.1 });
    const Jd = await EA.loadEarth('jaya'); SJ = EA.earthSet(Jd, { exag: 1.2, sunEl: 40, sunAz: 120, fogNear: 30, fogFar: 100, exposure: 1.05 }); },
});
function sSulmal2(ctx, t) { // second half of the Sulawesi–Maluku map after the Palu 3-D shot
  scene(ctx, t, 'sulmal2', () => { const a = SC.sulmal2[0];
    const ext = cam(124, 1, 13); const pj = base(ctx, ext, t); allLines(ctx, pj, t, { tr: 1, fa: 1, vo: 1, gl: 0 }); trenchL(ctx, pj, SANG, -1, '#1F4E8C', 5, 1, 1, t); trenchL(ctx, pj, HALM, 1, '#1F4E8C', 5, 1, 1, t);
    const [x, y] = pj(125.7, 2.5); const p = 0.5 + 0.5 * ((t * 0.5) % 1); arrow(ctx, x, y, x - 70 * p, y, OCE, 6, 18); arrow(ctx, x + 20, y, x + 20 + 70 * p, y, OCE, 6, 18);
    if (PL.on) return;
    headline(ctx, 'Laut Maluku', 80, 120, 50, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'double subduction', 420, 120, fF(32), ACC));
    const x0 = 1240, y0 = 520, w = 620, h = 440; panel(ctx, x0, y0, w, h, { acc: OCE }); text(ctx, 'SATU LEMPENG MENUNJAM KE DUA ARAH', x0 + 28, y0 + 42, fM(18, 700), OCE); doubleSub(ctx, { x: x0 + 14, y: y0 + 60, w: w - 28, h: h - 74 }, t);
  }, { bg: false });
}
