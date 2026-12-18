// B05-26 · DAS dan Kerja Sungai · OSNGEO.id — Bab 5 (kit4): DAS Ciliwung 3-D (citra satelit) dari Gunung Gede–Pangrango sampai Teluk Jakarta, hujan di Puncak dan alur sungai yang mengalir ke utara; peta DAS dengan igir, jaringan sungai, dan tetes hujan yang memilih sisi; penampang intersepsi–infiltrasi–limpasan dan penampang debit Q = A × v; hidrograf yang tergambar dengan lag time hutan vs kota; dua DAS jarang vs rapat (Dd) dan DAS membulat vs memanjang; empat cara erosi sungai, lembah V vs pelebaran lateral; traksi, saltasi, suspensi, larutan, dan pengendapan berurutan saat arus melambat.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, flow, drawOn } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 330.5;
const ACC = '#2E6E9A', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', PUR = '#6A4FB0', WAT = '#4F95C9', SUN = '#E9A520', LEAF = '#3F7A3E', SOIL = '#A9784E', ROCK = '#9C9488', MUDW = '#8C7A5E';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let SC3 = null; const TEXR = [];
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function hl(ctx, t, t0, s, en, y = 150) { headline(ctx, s, 120, y, 58, D.fg, t, t0); if (!en) return; ctx.save(); ctx.font = fS(58, 700); const w = ctx.measureText(s).width; ctx.restore(); show(ctx, t, t0 + 0.4, 1e9, () => text(ctx, en, 120 + w + 22, y, fF(36), PUR)); }
function poly(ctx, pts, col, st = null, lw = 2) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); if (st) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.stroke(); } }
function line(ctx, pts, col, w = 3, dash = null) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.setLineDash([]); }
function rain(ctx, t, k = 1, x0 = 0, y0 = 0, w = W, h = H, n = 120, col = '79,149,201') { if (k <= 0) return; ctx.save(); ctx.strokeStyle = `rgba(${col},${0.65 * k})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < n; i++) { const ph = (t * (1.1 + rnd(i) * 0.6) + rnd(i + 7)) % 1; const x = x0 + rnd(i + 3) * w, y = y0 + ph * h; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 20); } ctx.stroke(); ctx.restore(); }
function treeC(ctx, x, y, s, col = LEAF) { ctx.fillStyle = '#6B4E2E'; ctx.fillRect(x - s * 0.08, y - s * 0.9, s * 0.16, s * 0.9); ctx.fillStyle = col; [[0, -1.25, 0.5], [-0.32, -1.0, 0.36], [0.32, -1.0, 0.36]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(x + a * s, y + b * s, r * s, 0, 7); ctx.fill(); }); }
function house(ctx, x, y, s, col = '#E2D6C0') { ctx.fillStyle = col; ctx.fillRect(x - s / 2, y - s * 0.7, s, s * 0.7); ctx.fillStyle = '#B5632E'; ctx.beginPath(); ctx.moveTo(x - s * 0.6, y - s * 0.7); ctx.lineTo(x, y - s * 1.1); ctx.lineTo(x + s * 0.6, y - s * 0.7); ctx.fill(); }
// ---------------------------------------------------------------- hook: Ciliwung basin in 3-D
const CIL = [[106.955, -6.735], [106.935, -6.70], [106.90, -6.675], [106.865, -6.655], [106.84, -6.63], [106.815, -6.60], [106.81, -6.56], [106.83, -6.50], [106.835, -6.44], [106.84, -6.38], [106.855, -6.32], [106.865, -6.27], [106.865, -6.23], [106.85, -6.205], [106.835, -6.17], [106.815, -6.13], [106.81, -6.105]];
const DASP = [[106.80, -6.10], [106.86, -6.13], [106.89, -6.22], [106.895, -6.33], [106.88, -6.45], [106.90, -6.57], [106.96, -6.62], [107.02, -6.68], [107.0, -6.765], [106.94, -6.78], [106.88, -6.72], [106.80, -6.67], [106.77, -6.60], [106.785, -6.48], [106.80, -6.36], [106.81, -6.24], [106.79, -6.15]];
function makeTex(S, k) { return EA.overlay(S, (x, w, h, px) => {
  x.fillStyle = 'rgba(46,110,154,0.16)'; x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineWidth = 7; x.setLineDash([22, 14]); x.beginPath(); DASP.forEach(([a, b], i) => { const [X, Y] = px(a, b); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); if (k >= 1) { x.fill(); x.stroke(); } x.setLineDash([]);
  const n = Math.max(2, Math.round(CIL.length * Math.min(1, k))); x.strokeStyle = 'rgba(79,170,230,1)'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < n; i++) { const [X, Y] = px(CIL[i][0], CIL[i][1]); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }, 2048); }
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SC3, lerp(106.90, 106.87, k), lerp(-6.60, -6.50, k), 0, lerp(34, 50, k), lerp(10, 2, k), lerp(32, 26, k));
    const rk = clamp((t - u(1)) / 7); const dk = t >= u(4) ? 1.01 : 0; const ti = dk ? 12 : Math.round(rk * 11); if (TEXR[ti]) { SC3.ovl.value = TEXR[ti]; SC3.ovA.value = t >= u(1) - 0.5 ? 1 : 0; }
    G3.renderSet(ctx, SC3, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DAS CILIWUNG · JAWA BARAT – DKI JAKARTA', 'Hujan di Puncak, air naik di Jakarta');
    const pin = (lo, la, s, col, dx = 18) => { const P = scr(SC3, lo, la, 0.05); if (P[2] && P[1] > 120 && P[1] < H - 60) { dot(ctx, P[0], P[1], 10, col); tag(ctx, s, P[0] + dx, P[1] - 18, col, { size: 20 }); } return P; };
    const Pp = scr(SC3, 106.97, -6.72, 1.5); if (Pp[2]) { const rk2 = pe(t, a + 0.6, 0.8) * (1 - pe(t, u(2) + 2, 1.5)); rain(ctx, t, rk2, Pp[0] - 260, Pp[1] - 220, 520, 300, 90, '220,235,250'); }
    show(ctx, t, a + 1, 1e9, () => pin(106.97, -6.715, 'Puncak', SUN));
    show(ctx, t, u(1), 1e9, () => pin(106.83, -6.18, 'Jakarta', RED));
    show(ctx, t, u(1) + 2, 1e9, () => pin(106.80, -6.595, 'Bogor', ACC));
    show(ctx, t, u(1) + 1, 1e9, () => popAt(ctx, t, u(1) + 1, 330, 760, () => pill(ctx, 'Sungai Ciliwung', 0, 0, ACC, 26)));
    show(ctx, t, u(2) + 1, 1e9, () => popAt(ctx, t, u(2) + 1, 330, 830, () => pill(ctx, 'puluhan kilometer', 0, 0, DARK, 24)));
    show(ctx, t, u(4), 1e9, () => popAt(ctx, t, u(4), 330, 900, () => pill(ctx, 'satu daerah aliran sungai', 0, 0, GRN, 26)));
  }, { bg: false });
}
// ---------------------------------------------------------------- basin map: divide, network, outlet
function netGen(x, y, ang, len, depth, out, seed = 1) { const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; const P = []; for (let i = 0; i <= 6; i++) { const f = i / 6; P.push([lerp(x, x2, f) + Math.sin(f * 6 + seed) * len * 0.05, lerp(y, y2, f) + Math.cos(f * 5 + seed) * len * 0.04]); } out.push({ P, d: depth });
  if (depth <= 0) return; const n = 2; for (let j = 0; j < n; j++) { const f = 0.45 + j * 0.4; const bx = lerp(x, x2, f), by = lerp(y, y2, f); const s = j % 2 ? 1 : -1; netGen(bx, by, ang + s * (0.75 + rnd(seed + j) * 0.3), len * 0.62, depth - 1, out, seed * 3 + j + 1); } netGen(x2, y2, ang + (rnd(seed) - 0.5) * 0.4, len * 0.7, depth - 1, out, seed * 7 + 2); }
function basinPath(cx, cy, rx, ry, squash = 0) { const P = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * 6.283; const r = 1 + 0.07 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9); let x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; if (Math.sin(a) > 0.9) { x = lerp(x, cx, (Math.sin(a) - 0.9) * 6); } P.push([x, y]); } return P; }
const NET1 = []; netGen(650, 965, -Math.PI / 2, 330, 3, NET1, 2);
function basinMap(ctx, t, { cx = 650, cy = 640, rx = 330, ry = 330, net = NET1, k = 1, zones = 0, col = '#EDE6D6' } = {}) {
  const B = basinPath(cx, cy, rx, ry); poly(ctx, B, col); ctx.save(); ctx.beginPath(); B.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.clip();
  for (let i = 0; i < 9; i++) { ctx.strokeStyle = 'rgba(120,100,70,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy + 40, rx * (1 - i * 0.1), ry * (1 - i * 0.1) * 0.95, 0, 0, 7); ctx.stroke(); }
  if (zones > 0) { [['HULU', cy - ry, cy - ry / 3, 'rgba(47,138,85,0.16)'], ['TENGAH', cy - ry / 3, cy + ry / 3, 'rgba(233,165,32,0.14)'], ['HILIR', cy + ry / 3, cy + ry, 'rgba(46,94,154,0.14)']].forEach(([s, y0, y1, c], i) => { const z = pe(t, zones + i * 0.8, 0.5); if (z <= 0) return; ctx.globalAlpha = z; ctx.fillStyle = c; ctx.fillRect(cx - rx - 40, y0, 2 * rx + 80, y1 - y0); ctx.globalAlpha = 1; }); }
  net.forEach(({ P, d }, i) => drawOn(ctx, P, clamp(k * 1.6 - (3 - d) * 0.25), WAT, 2 + d * 1.6)); ctx.restore();
  if (zones > 0) [['HULU', cy - ry * 0.7], ['TENGAH', cy], ['HILIR', cy + ry * 0.7]].forEach(([s, y], i) => show(ctx, t, zones + i * 0.8, 1e9, () => tag(ctx, s, cx + rx + 30, y, [GRN, SUN, BLU][i], { size: 20 })));
  return B; }
function sDas(ctx, t) {
  scene(ctx, t, 'das', () => { const a = SC.das[0];
    // neighbour basins
    ctx.save(); ctx.globalAlpha *= 0.55; poly(ctx, basinPath(150, 540, 150, 260), '#E4DCCB'); poly(ctx, basinPath(1150, 560, 150, 280), '#E4DCCB'); ctx.restore();
    const B = basinMap(ctx, t, { k: clamp((t - a - 0.3) / 3), zones: u(10) });
    show(ctx, t, u(8), 1e9, () => { drawOn(ctx, B, pe(t, u(8), 2.5), '#8A6A3A', 7, [18, 12]); popAt(ctx, t, u(8) + 1.5, 650, 285, () => pill(ctx, 'igir · pemisah air (drainage divide)', 0, 0, '#8A6A3A', 22)); });
    show(ctx, t, a + 2.5, 1e9, () => { dot(ctx, 650, 968, 14, RED); popAt(ctx, t, a + 2.5, 650, 1020, () => pill(ctx, 'outlet', 0, 0, RED, 22)); });
    // raindrops either side of the divide
    show(ctx, t, u(9), 1e9, () => { const kk = (t - u(9)) % 4.5; const fall = clamp(kk / 0.8); [[700, 318, [[700, 330], [690, 400], [665, 470], [650, 560], [650, 700], [650, 968]], ACC], [760, 300, [[760, 300], [830, 260], [920, 240], [1010, 300]], RED]].forEach(([x, y, path, c], i) => { if (fall < 1) { dot(ctx, x, lerp(y - 160, y, fall), 10, c); } else { const s = clamp((kk - 0.8) / 3.2); flow(ctx, path, s * 0.999, c, { n: 1, speed: 1, r: 10 }); } });
      popAt(ctx, t, u(9) + 1.2, 1080, 220, () => pill(ctx, 'ke DAS tetangga', 0, 0, RED, 20)); });
    show(ctx, t, u(7) + 1, 1e9, () => { panel(ctx, 1380, 330, 470, 330, { acc: ACC }); text(ctx, 'DAERAH ALIRAN SUNGAI', 1406, 384, fS(25, 700), ACC); text(ctx, 'drainage basin · watershed', 1406, 418, fF(21), PUR); text(ctx, 'catchment area', 1406, 446, fF(21), PUR); text(ctx, 'menampung air hujan', 1406, 494, fM(17, 700), D.muted); text(ctx, '→ satu sungai utama', 1406, 524, fM(17, 700), D.muted); text(ctx, '→ satu titik keluar (outlet)', 1406, 554, fM(17, 700), D.muted); });
    show(ctx, t, u(8) + 3, 1e9, () => popAt(ctx, t, u(8) + 3, 1615, 720, () => pill(ctx, 'batas DAS ≠ sungai', 0, 0, RED, 26)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Daerah aliran sungai', 'drainage basin');
  });
}
// ---------------------------------------------------------------- where rain goes
function sSiklus(ctx, t) {
  scene(ctx, t, 'siklus', () => { const a = SC.siklus[0]; const gy = (x) => x < 200 ? 520 : x > 1080 ? 820 : lerp(520, 820, (x - 200) / 880);
    const G = []; for (let x = 100; x <= 1320; x += 10) G.push([x, x > 1110 && x < 1290 ? 860 + Math.sin((x - 1110) / 180 * Math.PI) * 60 : gy(Math.min(x, 1100))]); const top = G.map(([x, y]) => [x, x > 1100 ? Math.min(y, 830) : y]);
    poly(ctx, [...G, [1320, 1010], [100, 1010]], ROCK); poly(ctx, [...G, ...G.slice().reverse().map(([x, y]) => [x, Math.min(1010, y + 140)])], SOIL); ctx.fillStyle = 'rgba(79,149,201,0.85)'; ctx.fillRect(1110, 830, 180, 80); line(ctx, G.filter(([x]) => x <= 1100), '#7FA05A', 8);
    treeC(ctx, 330, gy(330), 190); treeC(ctx, 520, gy(520), 150, '#4E8A44');
    rain(ctx, t, pe(t, a + 0.2, 0.6), 120, 230, 1180, 260, 150);
    show(ctx, t, u(12), 1e9, () => { for (let i = 0; i < 18; i++) { const x = 250 + rnd(i) * 170 + (i % 2 ? 190 : 0), y = (i % 2 ? gy(520) - 230 : gy(330) - 300) + rnd(i + 5) * 90; dot(ctx, x, y, 7, WAT); } popAt(ctx, t, u(12), 430, 250, () => pill(ctx, 'intersepsi: ditahan daun', 0, 0, GRN, 22)); });
    show(ctx, t, u(13), 1e9, () => { for (let i = 0; i < 16; i++) { const x = 620 + i * 26, ph = (t * 0.5 + rnd(i)) % 1; const y0 = gy(x); dot(ctx, x, y0 + 10 + ph * 220, 6, WAT); } [700, 820].forEach((x) => arrow(ctx, x, gy(x) - 10, x, gy(x) + 170, BLU, 5, 14)); popAt(ctx, t, u(13), 760, gy(760) + 250, () => pill(ctx, 'infiltrasi: meresap', 0, 0, BLU, 22)); });
    show(ctx, t, u(14), 1e9, () => { const P = []; for (let x = 860; x <= 1180; x += 20) P.push([x, (x > 1100 ? 840 : gy(x)) - 8]); flow(ctx, P, t, WAT, { n: 12, speed: 0.5, r: 7 }); popAt(ctx, t, u(14), 1000, 620, () => pill(ctx, 'limpasan permukaan (surface runoff)', 0, 0, ACC, 22)); });
    show(ctx, t, u(15), 1e9, () => { const X = 1380, Y = 330; panel(ctx, X, Y, 470, 420, { acc: ACC }); text(ctx, 'DEBIT', X + 26, Y + 54, fS(30, 700), ACC); text(ctx, 'discharge', X + 26, Y + 88, fF(22), PUR);
      ctx.fillStyle = '#C8B38E'; ctx.beginPath(); ctx.moveTo(X + 40, Y + 140); ctx.quadraticCurveTo(X + 235, Y + 330, X + 430, Y + 140); ctx.lineTo(X + 430, Y + 300); ctx.lineTo(X + 40, Y + 300); ctx.fill(); ctx.fillStyle = 'rgba(79,149,201,0.85)'; ctx.beginPath(); ctx.moveTo(X + 70, Y + 170); ctx.quadraticCurveTo(X + 235, Y + 315, X + 400, Y + 170); ctx.closePath(); ctx.fill(); text(ctx, 'A', X + 235, Y + 215, fS(30, 700), '#fff', 'center');
      show(ctx, t, u(15) + 2, 1e9, () => { text(ctx, 'Q = A × v', X + 26, Y + 360, fS(40, 700), DARK); text(ctx, 'm³/detik', X + 300, Y + 360, fM(20, 700), D.muted); }); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Ke mana air hujan pergi?', null);
  });
}
// ---------------------------------------------------------------- hydrograph
function sHidrograf(ctx, t) {
  scene(ctx, t, 'hidrograf', () => { const a = SC.hidrograf[0]; const X0 = 200, X1 = 1250, Y0 = 330, Y1 = 940; const tx = (h) => lerp(X0, X1, h / 24), qy = (q) => lerp(Y1, Y0 + 160, q);
    ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X0, Y0 + 120); ctx.lineTo(X0, Y1); ctx.lineTo(X1, Y1); ctx.stroke(); text(ctx, 'waktu (jam)', X1, Y1 + 44, fM(18, 700), D.muted, 'right'); ctx.save(); ctx.translate(X0 - 44, Y1 - 160); ctx.rotate(-Math.PI / 2); text(ctx, 'debit (m³/detik)', 0, 0, fM(18, 700), ACC); ctx.restore();
    // rain bars (hyetograph) hanging from the top
    const RB = [0.2, 0.55, 1, 0.75, 0.35, 0.1]; RB.forEach((v, i) => { const k = pe(t, a + 0.5 + i * 0.15, 0.4); ctx.fillStyle = 'rgba(46,94,154,0.75)'; ctx.fillRect(tx(1 + i) + 6, Y0, tx(1) - tx(0) - 12, 120 * v * k); }); show(ctx, t, a + 1, 1e9, () => text(ctx, 'curah hujan', tx(7.3), Y0 + 30, fM(18, 700), BLU));
    const hyd = (h, pk, peak, w) => { const z = (h - pk) / w; return 0.08 + peak * (z < 0 ? Math.exp(-z * z * 2.2) : Math.exp(-z * 0.9) * (1 + z * 0.3) / (1 + z * 0.3 * 0.9)); };
    const P1 = [], P2 = []; for (let h = 0; h <= 24; h += 0.2) { P1.push([tx(h), qy(hyd(h, 11, 0.45, 3.2))]); P2.push([tx(h), qy(hyd(h, 6.5, 0.85, 1.8))]); }
    drawOn(ctx, P1, clamp((t - u(16) - 0.5) / 3), GRN, 7); show(ctx, t, u(16) + 2.5, 1e9, () => tag(ctx, 'lahan bervegetasi', tx(13.5), qy(0.42), GRN, { size: 20 }));
    show(ctx, t, u(17) + 1, 1e9, () => { const y = Y0 + 140; ctx.strokeStyle = 'rgba(42,36,24,0.4)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; [3.5, 11].forEach((h) => { ctx.beginPath(); ctx.moveTo(tx(h), Y0 + 120); ctx.lineTo(tx(h), Y1); ctx.stroke(); }); ctx.setLineDash([]); arrow(ctx, tx(3.5), y + 20, tx(11), y + 20, DARK, 4, 14, pe(t, u(17) + 1, 1)); popAt(ctx, t, u(17) + 2, tx(7.25), y - 8, () => pill(ctx, 'lag time (waktu tunda)', 0, 0, DARK, 22)); });
    show(ctx, t, u(18) + 2, 1e9, () => { drawOn(ctx, P2, clamp((t - u(18) - 2) / 2.5), RED, 7); show(ctx, t, u(18) + 4, 1e9, () => tag(ctx, 'lahan terbangun', tx(8), qy(0.86), RED, { size: 20 })); });
    show(ctx, t, u(19), 1e9, () => { ctx.strokeStyle = 'rgba(200,69,43,0.5)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx(6.5), Y0 + 120); ctx.lineTo(tx(6.5), Y1); ctx.stroke(); ctx.setLineDash([]); arrow(ctx, tx(3.5), Y0 + 210, tx(6.5), Y0 + 210, RED, 4, 12, pe(t, u(19), 0.8)); popAt(ctx, t, u(19) + 0.6, tx(5), Y0 + 250, () => pill(ctx, 'lebih pendek', 0, 0, RED, 20)); });
    show(ctx, t, u(16) + 0.5, 1e9, () => { panel(ctx, 1380, 330, 470, 250, { acc: ACC }); text(ctx, 'HIDROGRAF', 1406, 384, fS(30, 700), ACC); text(ctx, 'hydrograph', 1406, 418, fF(22), PUR); text(ctx, 'perubahan debit setelah hujan', 1406, 462, fM(16, 700), D.muted); });
    show(ctx, t, u(18), 1e9, () => { const X = 1380, Y = 620; panel(ctx, X, Y, 470, 300, { acc: RED }); for (let i = 0; i < 4; i++) treeC(ctx, X + 50 + i * 50, Y + 140, 44, LEAF); arrow(ctx, X + 250, Y + 110, X + 300, Y + 110, DARK, 4, 12); const k = pe(t, u(18) + 0.5, 1); for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha *= k; house(ctx, X + 340 + i * 44, Y + 140, 34); ctx.restore(); } ctx.fillStyle = '#5E5A55'; ctx.fillRect(X + 310, Y + 140, 140, 8); text(ctx, 'air sulit meresap', X + 26, Y + 210, fS(24, 600), DARK); text(ctx, 'puncak lebih TINGGI & CEPAT', X + 26, Y + 250, fS(22, 700), RED); });
    show(ctx, t, u(20), 1e9, () => popAt(ctx, t, u(20), 700, 1010, () => pill(ctx, 'banjir datang lebih cepat dan lebih besar', 0, 0, RED, 24)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Hidrograf', 'hydrograph');
  });
}
// ---------------------------------------------------------------- drainage density and basin shape
const NETS = []; netGen(0, 0, -Math.PI / 2, 230, 1, NETS, 5);
const NETD = []; netGen(0, 0, -Math.PI / 2, 230, 4, NETD, 5);
function miniBasin(ctx, t, cx, cy, net, k, { rx = 230, ry = 250, col = '#EDE6D6', label = null, lc = DARK, drops = 0 } = {}) { const B = basinPath(cx, cy, rx, ry); poly(ctx, B, col, '#8A6A3A', 4); ctx.save(); ctx.beginPath(); B.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.clip();
  net.forEach(({ P, d }) => { const Q = P.map(([x, y]) => [cx + x, cy + ry * 0.95 + y]); drawOn(ctx, Q, clamp(k * 1.6 - (4 - d) * 0.15), WAT, 1.6 + d * 1.2); if (drops > 0 && d <= 1) flow(ctx, Q.slice().reverse(), t, '#1F4E7A', { n: 2, speed: drops, r: 6 }); }); ctx.restore(); dot(ctx, cx, cy + ry * 0.95, 10, RED); if (label) tag(ctx, label, cx, cy - ry - 30, lc, { size: 22, align: 'center' }); }
function sDd(ctx, t) {
  scene(ctx, t, 'dd', () => { const a = SC.dd[0]; const shp = t >= u(26);
    if (!shp) { ctx.save(); ctx.globalAlpha *= 1 - pe(t, u(26) - 0.4, 0.4);
      miniBasin(ctx, t, 380, 640, NETS, clamp((t - a - 0.3) / 2), { label: 'Dd RENDAH', lc: GRN, drops: t > u(25) ? 0.15 : 0 }); miniBasin(ctx, t, 1000, 640, NETD, clamp((t - a - 0.6) / 3), { label: 'Dd TINGGI', lc: RED, drops: t > u(23) ? 0.5 : 0 });
      show(ctx, t, u(23) + 1, 1e9, () => popAt(ctx, t, u(23) + 1, 1000, 960, () => pill(ctx, 'air cepat sampai sungai → banjir cepat', 0, 0, RED, 20)));
      show(ctx, t, u(24), 1e9, () => popAt(ctx, t, u(24), 1000, 1020, () => pill(ctx, 'batuan kedap air · vegetasi jarang', 0, 0, DARK, 20)));
      show(ctx, t, u(25), 1e9, () => popAt(ctx, t, u(25) + 0.5, 380, 960, () => pill(ctx, 'batuan permeabel · karst', 0, 0, GRN, 20)));
      ctx.restore(); }
    else { const k = pe(t, u(26), 0.6); ctx.save(); ctx.globalAlpha *= k; const NR = [], NL = []; for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + (i - 3) * 0.42; NR.push({ P: [[0, 0], [Math.cos(an) * 120, Math.sin(an) * 120], [Math.cos(an) * 230, Math.sin(an) * 230]], d: 2 }); } for (let i = 0; i < 6; i++) { const y = -60 - i * 70, s = i % 2 ? 1 : -1; NL.push({ P: [[0, y], [s * 60, y - 30], [s * 110, y - 50]], d: 1 }); } NL.push({ P: [[0, 0], [0, -470]], d: 3 });
      miniBasin(ctx, t, 380, 600, NR, 1, { rx: 250, ry: 240, label: 'membulat', lc: RED, drops: 0.45 }); miniBasin(ctx, t, 980, 610, NL, 1, { rx: 130, ry: 260, label: 'memanjang', lc: GRN, drops: 0.2 });
      const gx = 1180, gy0 = 860; ctx.strokeStyle = DARK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy0 - 200); ctx.lineTo(gx, gy0); ctx.lineTo(gx + 140, gy0); ctx.stroke(); const pr = clamp((t - u(27) - 1) / 2.5); const H1 = [], H2 = []; for (let i = 0; i <= 40; i++) { const h = i / 40; H1.push([gx + h * 140, gy0 - 180 * Math.exp(-(((h - 0.3) / 0.12) ** 2))]); H2.push([gx + h * 140, gy0 - 80 * Math.exp(-(((h - 0.55) / 0.25) ** 2))]); } drawOn(ctx, H1, pr, RED, 4); drawOn(ctx, H2, pr, GRN, 4);
      ctx.restore(); show(ctx, t, u(27) + 2, 1e9, () => popAt(ctx, t, u(27) + 2, 380, 960, () => pill(ctx, 'air tiba hampir BERSAMAAN', 0, 0, RED, 22))); }
    show(ctx, t, u(21) + 1, 1e9, () => { const X = 1380, Y = 330; panel(ctx, X, Y, 470, 300, { acc: ACC }); text(ctx, 'KERAPATAN ALIRAN', X + 26, Y + 54, fS(26, 700), ACC); text(ctx, 'drainage density · Dd', X + 26, Y + 88, fF(22), PUR);
      show(ctx, t, u(22), 1e9, () => { text(ctx, 'Dd =', X + 26, Y + 180, fS(40, 700), DARK); text(ctx, 'panjang total sungai', X + 140, Y + 160, fS(22, 600), DARK); ctx.fillStyle = DARK; ctx.fillRect(X + 140, Y + 172, 300, 3); text(ctx, 'luas DAS', X + 240, Y + 204, fS(22, 600), DARK); text(ctx, 'km / km²', X + 26, Y + 260, fM(20, 700), D.muted); }); });
    if (PL.on) return; hl(ctx, t, a + 0.1, shp ? 'Bentuk DAS' : 'Kerapatan aliran', shp ? null : 'drainage density');
  });
}
// ---------------------------------------------------------------- river erosion
const ER = [['Tenaga hidrolik', 'hydraulic action', 32], ['Abrasi / korasi', 'abrasion', 33], ['Atrisi', 'attrition', 34], ['Korosi / pelarutan', 'solution', 35]];
function channel(ctx, t, act) { const top = 420, bed = (x) => 820 + Math.sin(x / 90) * 14; const B = []; for (let x = 100; x <= 1320; x += 10) B.push([x, bed(x)]);
  ctx.fillStyle = 'rgba(79,149,201,0.75)'; ctx.fillRect(100, top, 1220, 420); poly(ctx, [...B, [1320, 1010], [100, 1010]], '#B9A486'); line(ctx, B, '#8A7A5E', 5);
  for (let i = 0; i < 10; i++) { const y = top + 40 + i * 36, ph = (t * 0.6 + rnd(i)) % 1; arrow(ctx, 120 + ph * 1100, y, 190 + ph * 1100, y, 'rgba(255,255,255,0.6)', 3, 10); }
  // 0 hydraulic: water hits a cracked bank block on the right wall
  const z = (i, x0, x1) => { if (act !== i) return; ctx.strokeStyle = SUN; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); rrect(ctx, x0, top - 20, x1 - x0, 450, 16); ctx.stroke(); ctx.setLineDash([]); };
  ctx.fillStyle = '#B9A486'; ctx.fillRect(100, top - 80, 130, 520); const pk = act === 0 ? clamp((t - u(32) - 1.5) / 2) : act > 0 ? 1 : 0; ctx.save(); ctx.translate(230 + pk * 120, 520 + pk * 260); ctx.rotate(pk * 0.8); poly(ctx, [[-30, -60], [10, -60], [10, 40], [-30, 40]], '#A8936F'); ctx.restore(); if (act === 0) for (let i = 0; i < 3; i++) arrow(ctx, 420, 480 + i * 70, 250, 500 + i * 70, '#fff', 6, 18, pe(t, u(32) + i * 0.2, 0.5));
  z(0, 110, 470);
  // 1 abrasion: pebbles scraping the bed with scratches
  for (let i = 0; i < 5; i++) { const x = 520 + ((t * 70 + i * 60) % 260), y = bed(x) - 14; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); poly(ctx, [[-14, -10], [12, -12], [14, 8], [-10, 12]], '#7E776C'); ctx.restore(); if (act === 1) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 30, y + 18); ctx.lineTo(x - 6, y + 16); ctx.stroke(); } } z(1, 500, 800);
  // 2 attrition: two stones collide and round off
  const ak = act === 2 ? clamp((t - u(34)) / 4) : act > 2 ? 1 : 0; const ph = (t * 0.8) % 1, gap = Math.abs(Math.sin(ph * Math.PI)) * 60; [[900 - 30 - gap, 600, 1], [900 + 30 + gap, 610, -1]].forEach(([x, y, s]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(s * t); ctx.fillStyle = '#8C8579'; ctx.beginPath(); const n = 6; for (let j = 0; j <= 48; j++) { const an = j / 48 * 6.283; const r = 34 * (1 + (1 - ak) * 0.28 * Math.abs(Math.cos(an * n / 2))); j ? ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r) : ctx.moveTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.fill(); ctx.restore(); }); if (act === 2 && gap < 6) { ctx.fillStyle = SUN; for (let j = 0; j < 6; j++) dot(ctx, 900 + Math.cos(j) * 20, 605 + Math.sin(j) * 20, 4, SUN); } z(2, 810, 1010);
  // 3 solution: limestone dissolving into ions
  const sk = act === 3 ? clamp((t - u(35)) / 5) : act > 3 ? 1 : 0; ctx.fillStyle = '#E6E0D2'; rrect(ctx, 1090, bed(1150) - 110 + sk * 40, 130, 110 - sk * 40, 8); ctx.fill(); if (act >= 3) for (let i = 0; i < 12; i++) { const p2 = (t * 0.4 + rnd(i)) % 1; const x = 1150 + p2 * 160 + Math.sin(i + t) * 10, y = bed(1150) - 120 - p2 * 200 + rnd(i) * 60; ctx.fillStyle = 'rgba(255,255,255,0.9)'; text(ctx, i % 2 ? 'Ca²⁺' : 'HCO₃⁻', x, y, fM(15, 700), '#fff', 'center'); } z(3, 1030, 1310); }
function valleyX(ctx, t, lat) { const cx = 700; if (!lat) { const k = clamp((t - u(36)) / 3); const d = 260 + k * 160; poly(ctx, [[150, 360], [cx - 40, 360 + d], [cx + 40, 360 + d], [1250, 360], [1250, 1010], [150, 1010]], '#B9A486'); poly(ctx, [[150, 300], [cx - 40, 360 + d], [cx + 40, 360 + d], [1250, 300], [1250, 360], [150, 360]], 'rgba(0,0,0,0)'); ctx.fillStyle = '#7FA05A'; ctx.fillRect(150, 352, cx - 300, 8); ctx.fillRect(cx + 150, 352, 1250 - cx - 150, 8); poly(ctx, [[cx - 40, 360 + d - 30], [cx + 40, 360 + d - 30], [cx + 30, 360 + d], [cx - 30, 360 + d]], WAT); arrow(ctx, cx, 360 + d - 140, cx, 360 + d - 50, RED, 7, 22); text(ctx, 'lembah V', cx + 140, 560, fS(30, 700), DARK); }
  else { const k = clamp((t - u(37)) / 3); const w = 260 + k * 240; poly(ctx, [[150, 520], [cx - w, 560], [cx - w + 60, 700], [cx + w - 60, 700], [cx + w, 560], [1250, 520], [1250, 1010], [150, 1010]], '#C9B590'); poly(ctx, [[cx - w + 60, 660], [cx + w - 60, 660], [cx + w - 70, 700], [cx - w + 70, 700]], WAT); arrow(ctx, cx - 100, 640, cx - w + 40, 640, RED, 7, 22); arrow(ctx, cx + 100, 640, cx + w - 40, 640, RED, 7, 22); text(ctx, 'melebar ke samping', cx, 470, fS(30, 700), DARK, 'center'); } }
function sKerja(ctx, t) {
  scene(ctx, t, 'kerja', () => { const a = SC.kerja[0]; const act = t >= u(36) ? 9 : t >= u(35) ? 3 : t >= u(34) ? 2 : t >= u(33) ? 1 : t >= u(32) ? 0 : -1;
    if (t < u(31) + 1.5) { ['EROSI', 'TRANSPORTASI', 'SEDIMENTASI'].forEach((s, i) => { const t0 = tw(['erosi', 'transportasi', 'sedimentasi'][i], u(30)) || u(30) + i; show(ctx, t, t0, 1e9, () => { popAt(ctx, t, t0, [230, 690, 1150][i], 600, () => pill(ctx, s, 0, 0, [RED, SUN, BLU][i], 34)); if (i > 0) arrow(ctx, [0, 330, 870][i], 600, [0, 500, 975][i], 600, DARK, 6, 18, pe(t, t0, 0.5)); }); }); show(ctx, t, u(29), 1e9, () => text(ctx, 'tiga kerja sungai', 700, 460, fS(34, 700), D.muted, 'center')); }
    else if (act !== 9) { ctx.save(); ctx.globalAlpha *= pe(t, u(31) + 1.5, 0.5); channel(ctx, t, act); ctx.restore(); }
    else { const lat = t >= u(37); ctx.save(); ctx.globalAlpha *= pe(t, lat ? u(37) : u(36), 0.5); valleyX(ctx, t, lat); ctx.restore(); popAt(ctx, t, lat ? u(37) : u(36), 700, 1000, () => pill(ctx, lat ? 'HILIR: erosi lateral' : 'HULU: erosi vertikal', 0, 0, lat ? BLU : RED, 28)); }
    show(ctx, t, u(31), 1e9, () => { panel(ctx, 1380, 330, 470, 440, { acc: RED }); text(ctx, 'EROSI SUNGAI', 1406, 384, fS(28, 700), RED); text(ctx, 'empat cara', 1406, 418, fF(22), PUR);
      ER.forEach(([s, en, ui], i) => { const y = 480 + i * 74, on = act === i; show(ctx, t, u(ui), 1e9, () => { if (on) { ctx.fillStyle = 'rgba(233,165,32,0.18)'; rrect(ctx, 1396, y - 32, 438, 68, 10); ctx.fill(); } text(ctx, `${i + 1}`, 1418, y, fS(26, 700), RED); text(ctx, s, 1450, y, fS(24, on ? 700 : 600), DARK); text(ctx, en, 1450, y + 26, fF(19), PUR); }); }); });
    if (PL.on) return; hl(ctx, t, a + 0.1, act === 9 ? 'Arah erosi' : 'Kerja sungai', null);
  });
}
// ---------------------------------------------------------------- transport + deposition
const TR = [['Traksi', 'traction', 'menggelinding & bergeser', 39], ['Saltasi', 'saltation', 'meloncat-loncat', 40], ['Suspensi', 'suspension', 'melayang → air keruh', 41], ['Larutan', 'solution', 'mineral terlarut', 42]];
function sAngkut(ctx, t) {
  scene(ctx, t, 'angkut', () => { const a = SC.angkut[0]; const dep = clamp((t - u(43) - 0.5) / 5); const bedY = 860, top = 360; const spd = (x) => dep > 0 ? lerp(1, 0.25, clamp((x - 100) / 1200) * dep) : 1;
    const turb = pe(t, u(41), 1) * 0.5; ctx.fillStyle = `rgba(${Math.round(lerp(79, 140, turb))},${Math.round(lerp(149, 122, turb))},${Math.round(lerp(201, 94, turb))},0.8)`; ctx.fillRect(100, top, 1220, bedY - top); ctx.fillStyle = '#B9A486'; ctx.fillRect(100, bedY, 1220, 150);
    if (dep > 0) { const wedge = (x0, x1, h, col) => { const Q = []; for (let x = x0; x <= x1; x += 10) Q.push([x, bedY - h * dep * Math.sin((x - x0) / (x1 - x0) * Math.PI)]); poly(ctx, [...Q, [x1, bedY], [x0, bedY]], col); }; wedge(200, 560, 60, '#7E776C'); wedge(520, 960, 40, '#D9BE8A'); wedge(900, 1320, 26, '#8C6E50'); [['kerikil', 380], ['pasir', 740], ['lumpur', 1110]].forEach(([s, x], i) => show(ctx, t, u(43) + 1.5 + i * 0.8, 1e9, () => tag(ctx, s, x, bedY + 60, DARK, { size: 20, align: 'center' }))); }
    for (let i = 0; i < 8; i++) { const y = top + 30 + i * 52, ph = (t * 0.5 + rnd(i)) % 1, x = 120 + ph * 1100, L = 70 * spd(x); arrow(ctx, x, y, x + L, y, 'rgba(255,255,255,0.55)', 3, 10); }
    // traction: boulders rolling
    show(ctx, t, u(39), 1e9, () => { for (let i = 0; i < 3; i++) { const x = 150 + ((t * 40 + i * 330) % (dep > 0 ? 420 : 1100)); ctx.save(); ctx.translate(x, bedY - 30); ctx.rotate(t * 1.4 + i); poly(ctx, [[-30, -22], [24, -28], [32, 14], [-12, 30], [-32, 10]], '#7E776C'); ctx.restore(); } });
    // saltation: sand hopping arcs
    show(ctx, t, u(40), 1e9, () => { for (let i = 0; i < 9; i++) { const per = 1.4, ph = ((t + rnd(i) * per) % per) / per, x0 = 160 + ((i * 120 + Math.floor((t + rnd(i) * per) / per) * 70) % 1000); const x = x0 + ph * 120, y = bedY - 8 - Math.sin(ph * Math.PI) * 90; dot(ctx, x, y, 7, '#D9BE8A'); ctx.strokeStyle = 'rgba(217,190,138,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let j = 0; j <= 10; j++) { const q = ph * j / 10; const xx = x0 + q * 120, yy = bedY - 8 - Math.sin(q * Math.PI) * 90; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } });
    // suspension: fine particles drifting high in the flow
    show(ctx, t, u(41), 1e9, () => { for (let i = 0; i < 70; i++) { const x = 100 + ((rnd(i) * 1220 + t * 70) % 1220), y = top + 30 + rnd(i + 9) * 380 + Math.sin(t + i) * 8; dot(ctx, x, y, 3, '#8C6E50'); } });
    // solution: ions
    show(ctx, t, u(42), 1e9, () => { for (let i = 0; i < 10; i++) { const x = 100 + ((rnd(i + 30) * 1220 + t * 60) % 1220), y = top + 60 + rnd(i + 40) * 300; text(ctx, i % 2 ? 'Ca²⁺' : 'Na⁺', x, y, fM(15, 700), '#fff', 'center'); } });
    show(ctx, t, u(43), 1e9, () => { arrow(ctx, 300, top - 40, 1150, top - 40, DARK, 4, 14, pe(t, u(43), 1)); text(ctx, 'arus melambat', 1150, top - 60, fM(18, 700), DARK, 'right'); });
    show(ctx, t, u(38), 1e9, () => { panel(ctx, 1380, 330, 470, 440, { acc: SUN }); text(ctx, 'TRANSPORTASI', 1406, 384, fS(28, 700), '#B07A10'); text(ctx, 'empat cara', 1406, 418, fF(22), PUR);
      TR.forEach(([s, en, d, ui], i) => { const y = 480 + i * 74; show(ctx, t, u(ui), 1e9, () => { text(ctx, s, 1406, y, fS(25, 700), DARK); text(ctx, en, 1406 + 150, y, fF(19), PUR); text(ctx, d, 1406, y + 28, fM(15, 700), D.muted); }); }); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Sungai mengangkut', null);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k === 0) { ctx.save(); ctx.translate(620, -60); ctx.scale(1.15, 1.15); basinMap(ctx, 50, { k: 1 }); ctx.restore(); }
  else if (k === 1) { ctx.save(); ctx.translate(560, 0); channel(ctx, 2, -1); ctx.restore(); }
  else { ctx.save(); ctx.translate(560, 0); miniBasin(ctx, 3, 380, 620, NETD, 1, {}); ctx.restore(); } }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-26', title: 'DAS dan Kerja Sungai', sub: 'DAS & igir · intersepsi, infiltrasi, limpasan · debit · hidrograf & lag time · kerapatan aliran (Dd) · bentuk DAS · erosi sungai · traksi, saltasi, suspensi, larutan', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 7 · Sungai', next: 'B05-27 · Kurva Hjulström',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['das', 7], ['siklus', 11], ['hidrograf', 16], ['dd', 21], ['kerja', 28], ['angkut', 38], ['soal', 44], ['jebakan', 53], ['ringkas', 62], ['outro', 68]],
  TERMS: [['DAS', 'drainage basin', '', 7], ['Igir', 'drainage divide', '', 8], ['Infiltrasi', 'infiltration', '', 13], ['Limpasan', 'surface runoff', '', 14], ['Debit', 'discharge', '', 15], ['Waktu tunda', 'lag time', '', 17], ['Kerapatan aliran', 'drainage density', '', 21], ['Saltasi', 'saltation', '', 40]],
  soal: {
    q: 'DAS P luasnya 200 km² dengan panjang total sungai 600 km. DAS Q luasnya 400 km² dengan panjang total sungai 400 km. DAS yang lebih cepat banjir setelah hujan lebat adalah …',
    opts: ['Q, dengan Dd = 1', 'P, dengan Dd = ⅓', 'P, dengan Dd = 3', 'Q, dengan Dd = 4', 'Keduanya sama'], ans: 2, optFs: 30,
    ansT: () => u(50),
    steps: () => [[u(51), 'P: 600 ÷ 200 = 3  ·  Q: 400 ÷ 400 = 1', 1, 28], [u(52), 'jaringan sungai P lebih rapat → air hujan cepat terkumpul', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(55), 'Batas DAS adalah sungai', 'Batas DAS = punggung bukit (IGIR); sungai di tengah DAS', u(56)], [u(59), 'Traksi sama dengan saltasi', 'Traksi: menggelinding & bergeser · saltasi: meloncat', u(60)]] },
  ringkas: { items: () => [[u(63), 'DAS dibatasi igir, mengalir ke satu outlet'], [u(64), 'Debit Q = luas penampang × kecepatan'], [u(65), 'Lahan terbangun: lag time pendek, puncak tinggi'], [u(66), 'Dd = panjang total sungai ÷ luas DAS'], [u(67), 'Angkut: traksi, saltasi, suspensi, larutan']] },
  scenes: { hero: sHero, hook: sHook, das: sDas, siklus: sSiklus, hidrograf: sHidrograf, dd: sDd, kerja: sKerja, angkut: sAngkut },
  async init() {
    await G3.initGL({ exposure: 0.85 });
    const Lc = await EA.loadEarth('ciliwung'); SC3 = EA.earthSet(Lc, { exag: 2.2, sunEl: 34, sunAz: 120, fogNear: 45, fogFar: 140, exposure: 1.0 });
    for (let i = 0; i <= 11; i++) TEXR.push(makeTex(SC3, (i + 1) / 12 * 0.999)); TEXR.push(makeTex(SC3, 1)); },
});
