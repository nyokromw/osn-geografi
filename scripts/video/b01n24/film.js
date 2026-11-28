// B01-24 · Paleoklimat dan Siklus Milankovitch · OSNGEO.id — pure function of time (seconds).
import * as M from './lib/motion.js';
import { C, fD, fU, tw, U_, sp, ap, poly, circle, card, arrowLine, pill, cloud, sun } from './lib/common.js';
import { run, SC, scene } from './lib/kit.js';
import { tag, bigNum } from './lib/gumpal.js';
import * as G from './lib/geo.js';
const { W, H, E, lerp, clamp, SPRING, text, rrect, hash01, mix } = M;
const DUR = 252.3;
const u = (i) => U_(i).v0;
let IND = null, W110 = null, GLB = null;
const show_ = (ctx, t, a, b, fn) => { const k = ap(t, a, 0.4) * (1 - ap(t, b - 0.3, 0.3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };
const ICE = '#e9f4fb', BLUE = '#2a6fb0';
// approximate exposed shelves at the Last Glacial Maximum (−120 m)
const SUNDA = [[95, 6], [99, 9], [103, 13], [109, 12], [110.5, 8], [114, 6.5], [117, 6.8], [119, 5], [118.3, 1], [117.2, -2], [116.6, -4], [116.9, -8.5], [114.2, -8.9], [106, -7.6], [104, -6.6], [100.5, -3.5], [96, 1.5]];
const SAHUL = [[129.5, -10], [131.5, -7.6], [135, -5.6], [138, -7.6], [141, -9], [143.5, -9.6], [146, -12], [136, -12.5], [131, -11.8]];

function lgmMap(ctx, t, pr, k, lines = 0) {
  if (k > 0) { ctx.save(); ctx.globalAlpha *= k; [SUNDA, SAHUL].forEach((P) => { ctx.fillStyle = '#e8d9ad'; poly(ctx, P.map(([a, b]) => pr(a, b))); ctx.fill(); ctx.strokeStyle = '#b39d6c'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]); }); ctx.restore(); }
  G.drawMap(ctx, IND, pr, { t, depth: 6, sea: 'rgba(0,0,0,0)', waves: false });
  if (lines > 0) { ctx.save(); ctx.globalAlpha *= lines; ctx.lineWidth = 5; ctx.setLineDash([16, 10]); [[[120.5, 8], [118.6, 1], [117.7, -4], [116.0, -8.2], [115.6, -10]], [[129, 3], [128.5, -1], [131, -6], [130.5, -9], [129, -12]]].forEach((L, i) => { ctx.strokeStyle = i ? C.clayD : BLUE; ctx.beginPath(); L.forEach(([a, b], j) => { const p = pr(a, b); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); }); ctx.setLineDash([]); ctx.restore(); }
}
function seaBg(ctx, low) { ctx.fillStyle = mix('#cfe3ef', '#9fc4dc', low); ctx.fillRect(0, 0, W, H); }

// ---------------------------------------------------------------- hook: walking across Sundaland
function sHook(ctx, t) {
  scene(ctx, t, 'hook', '#cfe3ef', () => {
    const k = ap(t, u(0) + 0.5, 2.5, E.inOutCubic); seaBg(ctx, k);
    const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, [92, 142, -16, -16 + 50 * H / W]); lgmMap(ctx, t, pr, k);
    const path = [[101, 0.5], [104.5, 0.5], [108, 0.5], [111, -1], [112, -4], [110.8, -6.8]]; const pk = ap(t, u(0) + 2.5, 5, E.linear);
    if (pk > 0) { const pts = path.map(([a, b]) => pr(a, b)); ctx.strokeStyle = C.clay; ctx.lineWidth = 6; ctx.setLineDash([4, 14]); ctx.lineCap = 'round'; ctx.beginPath(); const n = pk * (pts.length - 1); for (let i = 0; i <= Math.floor(n); i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]); const i = Math.min(pts.length - 2, Math.floor(n)), f = n - i; const q = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.setLineDash([]);
      // walker
      ctx.save(); ctx.translate(q[0], q[1] - 30); const st = Math.sin(t * 8) * 6; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; circle(ctx, 0, -26, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 8); ctx.moveTo(0, 8); ctx.lineTo(-st, 26); ctx.moveTo(0, 8); ctx.lineTo(st, 26); ctx.moveTo(0, -8); ctx.lineTo(-st, 6); ctx.moveTo(0, -8); ctx.lineTo(st, 6); ctx.stroke(); ctx.restore(); }
    [['Sumatra', 101.5, -1.5], ['Kalimantan', 113.5, 0.8], ['Jawa', 110, -8.4]].forEach(([n, lo, la]) => { const p = pr(lo, la); pill(ctx, n, p[0], p[1], fU(26, 800), C.forest, C.cream, 14, 44, 'center'); });
    show_(ctx, t, u(0), u(2), () => pill(ctx, '20.000 tahun lalu', W / 2, 120, fU(40, 800), C.forest, C.cream, 26, 70, 'center'));
    show_(ctx, t, u(2), u(3), () => pill(ctx, 'puncak zaman es', W / 2, 120, fU(40, 800), BLUE, C.cream, 26, 70, 'center'));
    show_(ctx, t, u(3), 1e9, () => pill(ctx, 'bagaimana kita tahu, tanpa termometer?', W / 2, 120, fU(40, 800), C.clay, C.cream, 26, 70, 'center'));
  });
}
// ---------------------------------------------------------------- proxies: ice core
function sProksi(ctx, t) {
  scene(ctx, t, 'proksi', '#dfeef6', () => {
    const top = 330; // ice sheet section
    for (let i = 0; i < 26; i++) { const y = top + i * 28; ctx.fillStyle = mix('#f4fafd', '#9cc3dd', i / 26) ; ctx.fillRect(0, y, 1150, 28); ctx.fillStyle = 'rgba(120,160,190,0.25)'; ctx.fillRect(0, y + 26, 1150, 2); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, top - 40, 1150, 40); text(ctx, 'Antartika', 200, top - 60, fU(36, 800), C.forest, 'center');
    const snow = ap(t, u(7), 2); for (let i = 0; i < 40 * snow; i++) { const ph = (t * 0.3 + hash01(i, 2)) % 1; circle(ctx, hash01(i, 3) * 1150, ph * (top - 40), 4); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    // drill
    const d = ap(t, u(9), 3, E.inOutCubic); if (d > 0) { const x = 600; ctx.fillStyle = '#5b6770'; ctx.fillRect(x - 10, top - 200, 20, 160 + d * 640); poly(ctx, [[x - 60, top - 200], [x + 60, top - 200], [x + 30, top - 260], [x - 30, top - 260]]); ctx.fill(); text(ctx, `${(d * 3).toFixed(1).replace('.', ',')} km`, x + 50, top - 40 + d * 640, fU(30, 800), C.ink, 'left'); }
    // core sample + bubbles
    show_(ctx, t, u(8), 1e9, () => { const x = 1480, y0 = 260, h = 700; rrect(ctx, x - 70, y0, 140, h, 60); ctx.fillStyle = '#eaf5fb'; ctx.fill(); ctx.strokeStyle = '#8fb6cf'; ctx.lineWidth = 3; ctx.stroke(); for (let i = 1; i < 14; i++) { ctx.fillStyle = 'rgba(120,160,190,0.4)'; ctx.fillRect(x - 70, y0 + i * 50, 140, 3); } for (let i = 0; i < 22; i++) { const r = 4 + hash01(i, 7) * 7 + Math.sin(t * 2 + i) * 1; circle(ctx, x - 50 + hash01(i, 5) * 100, y0 + 30 + hash01(i, 6) * (h - 60), r); ctx.strokeStyle = '#6aa0c4'; ctx.lineWidth = 2; ctx.stroke(); } pill(ctx, 'gelembung udara purba', x, y0 + h + 50, fU(28, 800), C.forest, C.cream, 18, 52, 'center'); });
    show_(ctx, t, u(9) + 1, 1e9, () => { pill(ctx, 'kadar CO2 + suhu', 1000, 230, fU(30, 800), C.amber, C.ink, 18, 54, 'center'); });
    show_(ctx, t, tw('delapan', u(9)), 1e9, () => { rrect(ctx, 250, 740, 700, 160, 24); ctx.fillStyle = C.forest; ctx.fill(); bigNum(ctx, 600, 840, 800 * ap(t, tw('delapan', u(9)), 1.4), '.000 tahun', 1, 70, C.cream); });
    show_(ctx, t, u(10), u(11), () => pill(ctx, 'suhu: rasio isotop oksigen (O-18 / O-16)', 600, 990, fU(28, 800), BLUE, C.cream, 18, 52, 'center'));
    show_(ctx, t, u(11), 1e9, () => { ['lingkaran tahun pohon', 'karang', 'serbuk sari', 'endapan dasar laut'].forEach((s, i) => { const k = sp(t, u(11) + 0.3 + i * 0.35, SPRING.bouncy); if (k <= 0) return; ctx.save(); ctx.translate(240 + i * 300, 990); ctx.scale(k, k); pill(ctx, s, 0, 0, fU(24, 800), C.clay, C.cream, 14, 46, 'center'); ctx.restore(); }); });
    show_(ctx, t, u(4), u(7), () => { rrect(ctx, 380, 470, 1160, 300, 30); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(); text(ctx, 'petunjuk yang tersimpan di alam', W / 2, 600, fD(66), C.forest, 'center'); text(ctx, 'proksi iklim · climate proxy', W / 2, 680, fU(36, 800), C.clay, 'center'); });
  });
}
// ---------------------------------------------------------------- 800 kyr sawtooth
function temp800(f) { // f: 0 = 800 kyr ago, 1 = today
  const x = f * 8; let v = 0.25; const ph = x % 1; v += ph < 0.88 ? -0.55 * ph / 0.88 : -0.55 + 0.55 * (ph - 0.88) / 0.12; v += 0.06 * Math.sin(f * 2 * Math.PI * 19.5) + 0.04 * Math.sin(f * 2 * Math.PI * 36); return v; }
function sGrafik(ctx, t) {
  scene(ctx, t, 'grafik', '#f2efe8', () => {
    const x0 = 160, x1 = 1760, yM = 560, A = 520; const k = ap(t, u(12), 4.5, E.linear);
    ctx.strokeStyle = C.gray; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, 260); ctx.lineTo(x0, 880); ctx.lineTo(x1, 880); ctx.stroke();
    [800, 600, 400, 200, 0].forEach((v, i) => text(ctx, v ? `${v}.000 th lalu` : 'sekarang', lerp(x0, x1, i / 4), 925, fU(24, 800), C.gray, 'center'));
    ctx.beginPath(); for (let i = 0; i <= 400 * k; i++) { const f = i / 400; const x = lerp(x0, x1, f), y = yM - temp800(f) * A; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = C.forest; ctx.lineWidth = 5; ctx.stroke();
    show_(ctx, t, u(14), 1e9, () => { for (let c = 0; c < 8; c++) { const f = (c + 0.85) / 8; const x = lerp(x0, x1, f); circle(ctx, x, yM - temp800(f) * A, 12); ctx.fillStyle = BLUE; ctx.fill(); const g = (c + 0.99) / 8; circle(ctx, lerp(x0, x1, g), yM - temp800(g) * A, 12); ctx.fillStyle = C.clay; ctx.fill(); } pill(ctx, 'zaman es · glacial', 520, 830, fU(30, 800), BLUE, C.cream, 18, 54, 'center'); pill(ctx, 'masa hangat · interglacial', 1150, 300, fU(30, 800), C.clay, C.cream, 18, 54, 'center'); });
    show_(ctx, t, tw('seratus', u(14)), 1e9, () => { const a = lerp(x0, x1, 5.99 / 8), b = lerp(x0, x1, 6.99 / 8); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a, 240); ctx.lineTo(b, 240); ctx.stroke(); arrowLine(ctx, (a + b) / 2, 240, a, 240, C.ink, 3, 14); arrowLine(ctx, (a + b) / 2, 240, b, 240, C.ink, 3, 14); pill(ctx, '± 100.000 tahun', (a + b) / 2, 200, fU(28, 800), C.forest, C.cream, 16, 50, 'center'); });
    show_(ctx, t, u(15), 1e9, () => { const x = x1, y = yM - temp800(1) * A; circle(ctx, x, y, 18); ctx.fillStyle = C.amber; ctx.fill(); pill(ctx, 'kita di sini', x - 60, y - 60, fU(28, 800), C.amber, C.ink, 16, 50, 'center'); });
    show_(ctx, t, u(13), 1e9, () => text(ctx, 'suhu bumi', x0 + 20, 245, fU(28, 800), C.forest, 'left'));
  });
}
// ---------------------------------------------------------------- Milankovitch
function dial(ctx, x, y, r, a, lab, period, col, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, r); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.stroke(); for (let i = 0; i < 12; i++) { const b = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(b) * r * 0.82, Math.sin(b) * r * 0.82); ctx.lineTo(Math.cos(b) * r * 0.92, Math.sin(b) * r * 0.92); ctx.strokeStyle = C.gray; ctx.lineWidth = 3; ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - Math.PI / 2) * r * 0.75, Math.sin(a - Math.PI / 2) * r * 0.75); ctx.stroke(); circle(ctx, 0, 0, 10); ctx.fillStyle = col; ctx.fill(); text(ctx, lab, 0, r + 50, fU(32, 800), col, 'center'); text(ctx, period, 0, r + 90, fU(28, 700), C.gray, 'center'); ctx.restore(); }
function earth(ctx, x, y, r, tilt, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); circle(ctx, 0, 0, r); const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#8fc7ea'); g.addColorStop(1, '#2a6fb0'); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = '#9bc58a'; ctx.beginPath(); ctx.ellipse(Math.sin(t) * r * 0.3, -r * 0.2, r * 0.35, r * 0.25, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -r * 1.5); ctx.lineTo(0, r * 1.5); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); ctx.restore(); }
function sMilank(ctx, t) {
  scene(ctx, t, 'milank', '#f2efe8', () => {
    const phase = t < u(19) ? 0 : t < u(21) ? 1 : t < u(24) ? 2 : t < u(27) ? 3 : 4;
    const D = [['eksentrisitas', '±100.000 th', C.clay, 0.15], ['obliquity', '±41.000 th', BLUE, 0.4], ['presesi', '±26.000 th', C.forestL, 0.65]];
    if (phase === 0 || phase === 4) {
      show_(ctx, t, u(17), u(18), () => { rrect(ctx, W / 2 - 420, 380, 840, 260, 30); ctx.fillStyle = C.forest; ctx.fill(); text(ctx, 'Milutin Milankovitch', W / 2, 500, fD(72), C.cream, 'center'); text(ctx, 'ilmuwan Serbia · gerakan bumi', W / 2, 570, fU(32, 700), C.amber, 'center'); });
      if (t >= u(18)) D.forEach(([n, p, col, sp_], i) => dial(ctx, 480 + i * 480, phase === 4 ? 400 : 520, 170, t * sp_ * 3, n, p, col, sp(t, u(18) + 0.3 + i * 0.3, SPRING.bouncy)));
      if (phase === 4) {
        show_(ctx, t, u(27), u(28), () => tag(ctx, W / 2, 120, 'siklus Milankovitch', 'Milankovitch cycles', 1, C.forest));
        // NH ice cap growing
        show_(ctx, t, u(28), 1e9, () => { const g = G.globeProj(-40, 70, 160, W / 2, 900); G.drawGlobe(ctx, GLB, g); const ic = ap(t, u(30), 3); ctx.save(); circle(ctx, g.cx, g.cy, g.R); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); for (let lo = -180; lo <= 180; lo += 5) { const p = g(lo, lerp(72, 48, ic)); if (p) ctx.lineTo(p[0], p[1]); } ctx.closePath(); ctx.fill(); ctx.restore(); });
        show_(ctx, t, u(28), u(29), () => pill(ctx, 'sinar matahari musim panas di belahan bumi utara', W / 2, 700, fU(30, 800), C.amber, C.ink, 18, 54, 'center'));
        show_(ctx, t, u(29), u(30), () => pill(ctx, 'musim panas sejuk: salju tidak mencair', W / 2, 700, fU(30, 800), BLUE, C.cream, 18, 54, 'center'));
        show_(ctx, t, u(30), 1e9, () => { ['es menumpuk', 'albedo naik', 'makin dingin', 'zaman es'].forEach((s, i) => { const k = sp(t, u(30) + 0.3 + i * 0.6, SPRING.bouncy); if (k <= 0) return; ctx.save(); ctx.translate(330 + i * 420, 700); ctx.scale(k, k); pill(ctx, s, 0, 0, fU(32, 800), i === 3 ? BLUE : C.forest, C.cream, 18, 58, 'center'); ctx.restore(); if (i < 3) arrowLine(ctx, 330 + i * 420 + 120, 700, 330 + i * 420 + 290, 700, C.gray, 4, 14); }); });
      }
    }
    if (phase === 1) { // eccentricity
      const e = 0.5 + 0.5 * Math.sin((t - u(19)) * 0.9); const a = 560, b = a * (1 - 0.35 * e); const cx = W / 2, cy = 560;
      ctx.strokeStyle = C.clay; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(cx, cy, a, b * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); const f = Math.sqrt(Math.max(0, a * a - b * b)); sun(ctx, cx - f * 0.6, cy, 60, t); const th = t * 1.2; earth(ctx, cx + Math.cos(th) * a, cy + Math.sin(th) * b * 0.62, 30, 0.41, t);
      text(ctx, e > 0.5 ? 'lebih lonjong' : 'hampir bulat', cx, cy + b * 0.62 + 90, fU(36, 800), C.clay, 'center');
      dial(ctx, 220, 220, 100, t * 0.45, 'eksentrisitas', '±100.000 th', C.clay, 1);
      tag(ctx, W / 2, 110, 'eksentrisitas', 'eccentricity', 1, C.clay);
    }
    if (phase === 2) { // obliquity
      const ob = 23.3 + 1.2 * Math.sin((t - u(21)) * 1.1); earth(ctx, W / 2, 580, 190, ob * Math.PI / 180, t);
      ctx.strokeStyle = C.gray; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2, 260); ctx.lineTo(W / 2, 900); ctx.stroke(); ctx.setLineDash([]);
      pill(ctx, `${ob.toFixed(1).replace('.', ',')}°`, W / 2 + 320, 360, fU(48, 800), BLUE, C.cream, 24, 76, 'center');
      show_(ctx, t, u(22), 1e9, () => pill(ctx, 'antara 22,1° dan 24,5°', W / 2 + 320, 460, fU(30, 800), C.forest, C.cream, 18, 54, 'center'));
      show_(ctx, t, u(23), 1e9, () => pill(ctx, 'makin miring: musim makin ekstrem', W / 2, 990, fU(32, 800), C.clay, C.cream, 20, 58, 'center'));
      dial(ctx, 220, 220, 100, t * 1.2, 'obliquity', '±41.000 th', BLUE, 1);
      tag(ctx, W / 2, 110, 'kemiringan sumbu', 'obliquity', 1, BLUE);
    }
    if (phase === 3) { // precession: wobbling top
      const a = (t - u(24)) * 1.6; const cx = W / 2, cy = 600, r = 170, tilt = 0.41;
      ctx.strokeStyle = 'rgba(80,120,90,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.ellipse(cx, cy - r * 1.5 * Math.cos(tilt), r * 1.5 * Math.sin(tilt), 30, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      earth(ctx, cx, cy, r, tilt * Math.cos(a), t);
      show_(ctx, t, u(25), 1e9, () => pill(ctx, 'bergoyang seperti gasing', cx + 420, 420, fU(32, 800), C.forestL, C.cream, 18, 58, 'center'));
      show_(ctx, t, u(26), 1e9, () => pill(ctx, 'menentukan musim saat bumi terdekat ke matahari', cx, 990, fU(30, 800), C.forest, C.cream, 18, 56, 'center'));
      dial(ctx, 220, 220, 100, t * 2, 'presesi', '±26.000 th', C.forestL, 1);
      tag(ctx, W / 2, 110, 'presesi', 'precession', 1, C.forestL);
    }
    show_(ctx, t, u(16), u(17), () => text(ctx, 'apa yang mengatur irama ini?', W / 2, 540, fD(84), C.forest, 'center'));
  });
}
// ---------------------------------------------------------------- sea level drop + shelves
function sLaut(ctx, t) {
  scene(ctx, t, 'laut', '#cfe3ef', () => {
    const k = ap(t, u(32), 3, E.inOutCubic); seaBg(ctx, k);
    const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, [92, 148, -18, -18 + 56 * H / W]); lgmMap(ctx, t, pr, ap(t, u(33), 2), ap(t, u(36), 1.5));
    // sea-level gauge
    show_(ctx, t, u(31), 1e9, () => { const x = 1760, y0 = 260, h = 420; rrect(ctx, x - 70, y0 - 40, 140, h + 100, 20); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(); ctx.fillStyle = '#5aa8e0'; const lv = h * (0.85 - 0.6 * k); ctx.fillRect(x - 40, y0 + h - lv, 80, lv); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(x - 40, y0, 80, h); ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(x - 60, y0 + h * 0.15); ctx.lineTo(x + 60, y0 + h * 0.15); ctx.stroke(); ctx.setLineDash([]); text(ctx, 'kini', x, y0 + h * 0.15 - 12, fU(22, 800), C.ink, 'center'); if (k > 0.1) text(ctx, `-${Math.round(120 * k)} m`, x, y0 + h + 44, fU(32, 800), C.clayD, 'center'); });
    show_(ctx, t, u(31), u(33), () => pill(ctx, 'air laut terkunci jadi es di daratan', W / 2, 120, fU(36, 800), BLUE, C.cream, 22, 64, 'center'));
    show_(ctx, t, u(34), 1e9, () => { const p = pr(104, 6.5); tag(ctx, p[0], p[1], 'Paparan Sunda', 'Sunda Shelf', 1, BLUE); });
    show_(ctx, t, u(35), 1e9, () => { const p = pr(137, -10.5); tag(ctx, p[0], p[1], 'Paparan Sahul', 'Sahul Shelf', 1, C.clayD); });
    show_(ctx, t, u(36), 1e9, () => { const p = pr(123.5, -3); pill(ctx, 'Wallacea: tetap terpisah laut dalam', p[0], p[1] - 330, fU(28, 800), C.forest, C.cream, 18, 52, 'center'); const a = pr(119.8, 5.8), b = pr(130.5, 2.6); text(ctx, 'garis Wallace', a[0], a[1], fU(24, 800), BLUE, 'center'); text(ctx, 'garis Lydekker', b[0], b[1], fU(24, 800), C.clayD, 'center'); });
    show_(ctx, t, u(37), 1e9, () => { const a = pr(103, -7), b = pr(140, -13.5); pill(ctx, 'mirip Asia: harimau, gajah', a[0], a[1] + 60, fU(28, 800), BLUE, C.cream, 18, 52, 'center'); pill(ctx, 'mirip Australia: kanguru, kasuari', b[0] - 60, b[1] + 50, fU(28, 800), C.clayD, C.cream, 18, 52, 'center'); });
  });
}

run({
  DUR, no: 24, code: 'B01-24', chip: 'BAB 1 · IKLIM · OSN GEOGRAFI 2027', title: 'Paleoklimat dan Siklus Milankovitch', sub: 'inti es, zaman es, dan Paparan Sunda–Sahul',
  lt: 'OSNGEO.id  ·  Bab 1 Iklim  ·  Tahap 6: Perubahan Iklim', next: 'B01-25 · Evapotranspirasi dan Neraca Air',
  badge: true, noCaps: true, cam: true,
  SCN: [['hook', 0], ['proksi', 4], ['grafik', 12], ['milank', 16], ['laut', 31], ['soal', 38], ['jebakan', 43], ['ringkas', 48], ['outro', 50]],
  TERMS: [
    ['Paleoklimatologi', 'paleoclimatology', '', 4], ['Proksi iklim', 'climate proxy', '', 5], ['Inti es', 'ice core', '', 6], ['Glasial / interglasial', 'glacial / interglacial period', '', 14],
    ['Eksentrisitas', 'eccentricity', '', 19], ['Kemiringan sumbu', 'obliquity', '', 21], ['Presesi', 'precession', '', 24], ['Paparan Sunda', 'Sunda Shelf', '', 34], ['Paparan Sahul', 'Sahul Shelf', '', 35],
  ],
  hook: { cards: [], punch: [3, ''] },
  soal: {
    q: 'Pada puncak zaman es terakhir, muka laut sekitar 120 m lebih rendah daripada sekarang. Pasangan pulau yang saat itu terhubung oleh daratan adalah …',
    opts: ['Kalimantan dan Jawa', 'Kalimantan dan Sulawesi', 'Bali dan Lombok', 'Sulawesi dan Papua', 'Jawa dan Sumba'], ans: 0, optFs: 28,
    ansT: () => tw('jawabannya', u(42) - 0.3),
    steps: () => [[u(39), 'Laut Jawa dangkal: Paparan Sunda', C.cream, 36], [u(40), 'muka laut -120 m: menyatu', C.amber, 40], [u(41), 'Selat Makassar dalam', C.cream, 36], [tw('terpisah', u(41)), 'Sulawesi tetap terpisah', C.amber, 40]],
  },
  jebakan: {
    title: 'Dua jebakan',
    items: () => [[u(44), 'Milankovitch penyebab pemanasan sekarang', 'Terlalu lambat; kini akibat gas rumah kaca', u(45)],
      [u(46), 'Paparan Sunda dan Sahul tertukar', 'Sunda: barat–Asia · Sahul: Papua–Australia', tw('Sahul', u(46))]],
  },
  ringkas: {
    items: () => [[tw('proksi', u(49)), 'Iklim lampau dibaca dari proksi (inti es)'], [tw('Milankovitch', u(49)), 'Zaman es mengikuti 3 siklus Milankovitch'], [tw('Sunda', u(49)), 'Laut turun: Paparan Sunda & Sahul jadi daratan']],
  },
  scenes: { hook: sHook, proksi: sProksi, grafik: sGrafik, milank: sMilank, laut: sLaut },
  async init() {
    W110 = await fetch('assets/world110.json').then((r) => r.json()); GLB = W110.filter((r) => Math.max(...r.map((q) => q[1])) > -60);
    const W50 = await fetch('assets/world50.json').then((r) => r.json());
    IND = G.subset(W50, [88, 150, -24, 16]);
  },
});
