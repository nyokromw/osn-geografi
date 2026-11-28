// B01-19 · Sirkulasi Termohalin dan ARLINDO · OSNGEO.id — pure function of time (seconds).
import * as M from './lib/motion.js';
import { C, fD, fU, tw, U_, sp, ap, poly, circle, card, arrowLine, pill, cloud, sun } from './lib/common.js';
import { run, SC, scene } from './lib/kit.js';
import { tag, bigNum, drop } from './lib/gumpal.js';
import * as G from './lib/geo.js';
const { W, H, E, lerp, clamp, SPRING, text, rrect, hash01, mix } = M;
const DUR = 239.9;
const u = (i) => U_(i).v0;
let WW = null, IND = null;
const show_ = (ctx, t, a, b, fn) => { const k = ap(t, a, 0.4) * (1 - ap(t, b - 0.3, 0.3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };
const WARM = '#e0603a', DEEP = '#1f5f8f', COLD = '#2f7fc4';

function seaSection(ctx, top, bot = H) { const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#4aa3cf'); g.addColorStop(0.3, '#1f5f8f'); g.addColorStop(1, '#0a2238'); ctx.fillStyle = g; ctx.fillRect(0, top, W, bot - top); }
// polyline helpers
function plen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function pat(pts, d) { for (let i = 1; i < pts.length; i++) { const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= s) { const f = d / s; return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; } d -= s; } const n = pts.length - 1; return [pts[n][0], pts[n][1], 0]; }
function ribbon(ctx, pts, k, col, w, t, speed = 60, gap = 70) {
  const L = plen(pts) * clamp(k); if (L <= 0) return;
  ctx.strokeStyle = col; ctx.globalAlpha *= 0.35; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); let d = 0; ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d + s > L) { const p = pat(pts, L); ctx.lineTo(p[0], p[1]); break; } d += s; ctx.lineTo(pts[i][0], pts[i][1]); } ctx.stroke(); ctx.globalAlpha /= 0.35;
  for (let x = (t * speed) % gap; x < L; x += gap) { const [px, py, a] = pat(pts, x); arrowLine(ctx, px - Math.cos(a) * 16, py - Math.sin(a) * 16, px + Math.cos(a) * 16, py + Math.sin(a) * 16, col, w * 0.45, w * 1.1); }
}

// ---------------------------------------------------------------- hook: ocean depth
function sHook(ctx, t) {
  scene(ctx, t, 'hook', '#dbeef7', () => {
    seaSection(ctx, 260, H);
    const deep = ap(t, u(4), 2);
    for (let i = 0; i < 16; i++) { const ph = (t * 0.4 + i / 16) % 1; const x = lerp(-80, W + 80, ph), y = 280 + (i % 3) * 22; arrowLine(ctx, x - 40, y, x + 40, y, '#ffffff', 5, 16); }
    for (let i = 0; i < 80; i++) { const x = ((hash01(i, 2) * W + t * 8 * deep * (0.5 + hash01(i, 5))) % W), y = 400 + hash01(i, 3) * 640; circle(ctx, x, y, 3); ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.35 * deep})`; ctx.fill(); }
    show_(ctx, t, u(0) + 0.5, 1e9, () => { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, 260, W, 70); pill(ctx, 'arus permukaan: ratusan meter', 1500, 370, fU(28, 800), C.amber, C.ink, 16, 50, 'center'); });
    show_(ctx, t, u(1), 1e9, () => { ctx.strokeStyle = C.cream; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(140, 270); ctx.lineTo(140, 1040); ctx.stroke(); for (let k = 0; k <= 4; k++) { const y = lerp(270, 1040, k / 4); ctx.beginPath(); ctx.moveTo(130, y); ctx.lineTo(150, y); ctx.stroke(); text(ctx, `${k} km`, 170, y + 9, fU(26, 700), C.cream, 'left'); } });
    show_(ctx, t, u(2), u(4), () => text(ctx, 'air di kedalaman diam saja?', W / 2, 720, fD(84), C.cream, 'center'));
    show_(ctx, t, u(4), 1e9, () => pill(ctx, 'bergerak sangat lambat, bukan karena angin', W / 2, 720, fU(36, 800), C.forest, C.cream, 22, 64, 'center'));
  });
}
// ---------------------------------------------------------------- density: oil/water, cold-salty glass
function glass(ctx, x, y, w, h) { ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x - w / 2 + 14, y); ctx.lineTo(x + w / 2 - 14, y); ctx.lineTo(x + w / 2, y - h); ctx.stroke(); }
function sPadat(ctx, t) {
  scene(ctx, t, 'padat', '#f2efe8', () => {
    const two = t >= u(8) - 0.2;
    if (!two) { const x = W / 2, y = 860; ctx.fillStyle = '#7fc4e6'; ctx.fillRect(x - 200, y - 260, 400, 260); const k = ap(t, u(6), 1.5); ctx.fillStyle = '#e8b93c'; ctx.fillRect(x - 200, y - 260 - 90 * k, 400, 90 * k); glass(ctx, x, y, 420, 440); show_(ctx, t, u(6), 1e9, () => { pill(ctx, 'minyak: ringan', x + 380, y - 320, fU(30, 800), C.amber, C.ink, 18, 54, 'center'); pill(ctx, 'air: lebih berat', x + 380, y - 150, fU(30, 800), C.blue, C.cream, 18, 54, 'center'); }); }
    else {
      [[560, 'dingin + asin', '#2a6fb0', u(10)], [1360, 'hangat + tawar', '#8fd0ef', u(10) + 0.6]].forEach(([x, lab, col, t0], i) => {
        const y = 900; ctx.fillStyle = '#cfe8f4'; ctx.fillRect(x - 220, y - 420, 440, 420); glass(ctx, x, y, 460, 500);
        const k = ap(t, t0, 3.5, E.inOutCubic); const dy = i === 0 ? k * 360 : k * 40; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - 400 + dy, 50 + (i ? k * 60 : 0), 34, 0, 0, Math.PI * 2); ctx.fill();
        if (i === 0 && k > 0) { ctx.strokeStyle = 'rgba(42,111,176,0.4)'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(x, y - 400); ctx.lineTo(x, y - 400 + dy); ctx.stroke(); }
        show_(ctx, t, t0 - 0.3, 1e9, () => pill(ctx, lab, x, y + 60, fU(34, 800), i ? WARM : DEEP, C.cream, 20, 60, 'center'));
        show_(ctx, t, t0 + 2, 1e9, () => text(ctx, i ? 'mengapung' : 'tenggelam', x, y - 470, fU(36, 800), i ? WARM : DEEP, 'center'));
      });
      show_(ctx, t, u(9), u(11), () => text(ctx, 'makin padat = makin berat', W / 2, 200, fD(80), C.forest, 'center'));
      show_(ctx, t, u(11), 1e9, () => { pill(ctx, 'thermo = panas/suhu', 560, 200, fU(34, 800), DEEP, C.cream, 20, 62, 'center'); pill(ctx, 'haline = garam', 1360, 200, fU(34, 800), DEEP, C.cream, 20, 62, 'center'); });
      show_(ctx, t, u(12), 1e9, () => tag(ctx, W / 2, 110, 'sirkulasi termohalin', 'thermohaline circulation', 1, DEEP));
    }
    show_(ctx, t, u(5), u(8) - 0.3, () => text(ctx, 'percobaan sederhana', W / 2, 200, fD(80), C.forest, 'center'));
  });
}
// ---------------------------------------------------------------- North Atlantic sinking
function sSink(ctx, t) {
  scene(ctx, t, 'sink', '#dbe9f2', () => {
    const top = 420; seaSection(ctx, top);
    ctx.fillStyle = '#eef3f6'; poly(ctx, [[0, 0], [520, 0], [520, 240], [380, 330], [0, 360]]); ctx.fill(); text(ctx, 'Greenland', 230, 200, fU(40, 800), C.forest, 'center');
    for (let i = 0; i < 30; i++) { const x = hash01(i, 2) * W, y = hash01(i, 3) * 380; circle(ctx, x, y, 3); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(); }
    const ice = ap(t, u(16), 2); if (ice > 0) { for (let i = 0; i < 9; i++) { const x = 620 + i * 130; ctx.fillStyle = '#ffffff'; poly(ctx, [[x, top], [x + 110 * ice, top], [x + 95 * ice, top - 26 * ice], [x + 12, top - 22 * ice]]); ctx.fill(); } text(ctx, 'air laut membeku', 1220, top - 60, fU(32, 800), C.forest, 'center'); }
    const salt = ap(t, u(16) + 1.5, 2); if (salt > 0) for (let i = 0; i < 40; i++) { const ph = ((t * 0.3 + hash01(i, 5)) % 1); const x = 640 + hash01(i, 4) * 1150, y = top + 10 + ph * 120; ctx.fillStyle = `rgba(255,255,255,${salt * (1 - ph)})`; ctx.fillRect(x, y, 7, 7); }
    show_(ctx, t, u(16) + 1.5, 1e9, () => pill(ctx, 'garam tertinggal: air makin asin', 1220, top + 170, fU(30, 800), C.cream, C.ink, 18, 54, 'center'));
    const sk = ap(t, u(17), 3, E.inOutCubic); if (sk > 0) { const x = 1220; const g = ctx.createLinearGradient(0, top, 0, top + 620 * sk); g.addColorStop(0, 'rgba(10,30,70,0.0)'); g.addColorStop(1, 'rgba(10,30,70,0.85)'); ctx.fillStyle = g; ctx.fillRect(x - 160, top + 220, 320, 400 * sk); for (let i = 0; i < 4; i++) { const ph = (t * 0.4 + i / 4) % 1; arrowLine(ctx, x - 90 + i * 60, top + 260 + ph * 300 * sk, x - 90 + i * 60, top + 320 + ph * 300 * sk, '#bfe3f7', 7, 22); } }
    show_(ctx, t, u(17), 1e9, () => pill(ctx, 'dingin + asin = berat → tenggelam', 1220, 1010, fU(32, 800), DEEP, C.cream, 18, 58, 'center'));
    show_(ctx, t, u(13), u(16), () => text(ctx, 'paling dingin dan paling asin?', W / 2 + 200, 700, fD(76), C.cream, 'center'));
    show_(ctx, t, u(14), 1e9, () => pill(ctx, 'Atlantik Utara', 760, 470, fU(30, 800), C.forest, C.cream, 18, 54, 'center'));
  });
}
// ---------------------------------------------------------------- global conveyor belt
const DEEPP = [[-30, 63], [-45, 38], [-32, 5], [-20, -35], [10, -55], [70, -56], [130, -55], [180, -48], [205, -25], [200, 0], [185, 12]];
const SURF = [[185, 12], [160, 6], [135, 3], [119, -2], [117, -9], [100, -14], [70, -18], [45, -33], [18, -36], [3, -12], [-30, 8], [-62, 25], [-50, 42], [-30, 63]];
function sKonveyor(ctx, t) {
  scene(ctx, t, 'konveyor', '#cfe3ef', () => {
    const ext = [-100, 220, -64, -64 + 320 * H / W]; const pr = G.mapProj({ x: 0, y: 40, w: W, h: H }, ext);
    G.drawMap(ctx, WW, pr, { t, depth: 5 });
    const dp = DEEPP.map(([a, b]) => pr(a, b)), sp_ = SURF.map(([a, b]) => pr(a, b));
    const slow = 1 - 0.75 * ap(t, u(30), 2);
    ribbon(ctx, dp, ap(t, u(19), 5, E.linear), DEEP, 18, t * slow);
    ribbon(ctx, sp_, ap(t, u(20), 4, E.linear), WARM, 18, t * slow);
    show_(ctx, t, u(19), 1e9, () => { const p = pr(-25, -20); pill(ctx, 'arus dalam (dingin)', p[0], p[1], fU(26, 800), DEEP, C.cream, 16, 48, 'center'); });
    show_(ctx, t, u(20), 1e9, () => { const p = pr(75, -8); pill(ctx, 'naik, kembali di permukaan', p[0], p[1], fU(26, 800), WARM, C.cream, 16, 48, 'center'); });
    show_(ctx, t, u(21), 1e9, () => tag(ctx, W / 2, 110, 'sabuk konveyor global', 'global conveyor belt', 1, DEEP));
    show_(ctx, t, u(22), 1e9, () => { pill(ctx, '1 putaran: ±1.000 tahun', 1650, 960, fU(32, 800), C.forest, C.cream, 20, 60, 'center'); });
    // AMOC focus
    show_(ctx, t, u(24), 1e9, () => { const p = pr(-40, 30); pill(ctx, 'AMOC', p[0] - 90, p[1], fU(34, 800), C.clay, C.cream, 18, 58, 'center'); });
    show_(ctx, t, u(25), 1e9, () => { const a = pr(-20, 40), b = pr(5, 52); arrowLine(ctx, a[0], a[1], b[0], b[1], C.amber, 12, 34); const e = pr(10, 50); circle(ctx, e[0], e[1], 26); ctx.fillStyle = C.amber; ctx.fill(); pill(ctx, 'panas ke utara', e[0] + 10, e[1] - 60, fU(26, 800), C.amber, C.ink, 16, 48, 'center'); });
    show_(ctx, t, u(26), 1e9, () => { const e = pr(5, 50), c = pr(-62, 57); pill(ctx, 'Eropa barat: lebih hangat', e[0] + 40, e[1] + 50, fU(24, 800), WARM, C.cream, 14, 44, 'center'); pill(ctx, 'Kanada (lintang sama): dingin', Math.max(c[0], 250), c[1] + 60, fU(24, 800), COLD, C.cream, 14, 44, 'center'); });
    show_(ctx, t, u(28), 1e9, () => { const g = pr(-42, 72); for (let i = 0; i < 8; i++) { const ph = (t * 0.6 + i / 8) % 1; drop(ctx, g[0] + (i % 4 - 1.5) * 26, g[1] + 20 + ph * 70, 12, '#bfe8ff'); } pill(ctx, 'es Greenland mencair: air tawar', g[0] + 300, g[1] + 20, fU(24, 800), C.forest, C.cream, 14, 44, 'center'); });
    show_(ctx, t, u(30), 1e9, () => pill(ctx, 'sabuk konveyor melemah', W / 2, 960, fU(36, 800), C.clayD, C.cream, 22, 64, 'center'));
  });
}
// ---------------------------------------------------------------- Arlindo
const R_MAK = [[125.5, 4.5], [120.5, 2.4], [118.9, 0.5], [118.2, -3], [117.8, -5.5], [116.4, -7.3], [115.7, -8.8], [115.3, -11.5]];
const R_OMB = [[117.8, -5.5], [121, -7], [124, -7.6], [125.1, -8.3], [124.6, -9.6], [123.5, -11.5]];
const R_TIM = [[121, -7], [125, -6.4], [128, -6.2], [129.3, -8.3], [128.8, -10.4], [127.5, -12.5]];
const R_MAL = [[128.5, 4], [126.8, 0], [127.3, -3], [127.8, -5.5], [128, -6.2]];
function tubs(ctx, x, y, t, k) {
  ctx.save(); ctx.globalAlpha *= k;
  rrect(ctx, x - 470, y - 230, 940, 420, 26); ctx.fillStyle = 'rgba(255,255,255,0.93)'; ctx.fill();
  const tank = (cx, lev, lab, col) => { ctx.fillStyle = col; ctx.fillRect(cx - 150, y + 120 - lev, 300, lev); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 150, y - 140); ctx.lineTo(cx - 150, y + 120); ctx.lineTo(cx + 150, y + 120); ctx.lineTo(cx + 150, y - 140); ctx.stroke(); text(ctx, lab, cx, y - 170, fU(30, 800), C.ink, 'center'); };
  tank(x - 250, 220, 'Pasifik', '#5aa8e0'); tank(x + 250, 170, 'Hindia', '#8fc7ea');
  ctx.fillStyle = '#5aa8e0'; ctx.fillRect(x - 100, y + 70, 200, 36); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.strokeRect(x - 100, y + 70, 200, 36);
  for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; const px = x - 90 + ph * 180; arrowLine(ctx, px - 20, y + 88, px + 20, y + 88, '#ffffff', 5, 14); }
  text(ctx, 'perairan Indonesia', x, y + 160, fU(26, 800), C.forest, 'center');
  ctx.restore();
}
function sArlindo(ctx, t) {
  scene(ctx, t, 'arlindo', '#cfe3ef', () => {
    const ext = [104, 140, -14.5, -14.5 + 36 * H / W]; const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, ext);
    G.drawMap(ctx, IND, pr, { t, depth: 9 });
    const lev = ap(t, u(33), 1.5);
    if (lev > 0) { const p = pr(131, -0.5), q = pr(108, -12); pill(ctx, 'Samudra Pasifik: permukaan lebih tinggi', p[0], p[1], fU(28, 800), C.blue, C.cream, 18, 52, 'center'); pill(ctx, 'Samudra Hindia', q[0], q[1], fU(28, 800), C.forest, C.cream, 18, 52, 'center'); }
    const tk = ap(t, u(34), 0.8) * (1 - ap(t, u(36), 0.6)); if (tk > 0) tubs(ctx, W / 2, 560, t, tk);
    const fl = ap(t, u(37), 6, E.linear);
    if (fl > 0) { const P = (r) => r.map(([a, b]) => pr(a, b)); ribbon(ctx, P(R_MAK), fl * 1.3, '#1d6fb8', 14, t, 50, 60); ribbon(ctx, P(R_OMB), fl * 1.2 - 0.25, '#1d6fb8', 9, t, 50, 60); ribbon(ctx, P(R_TIM), fl * 1.2 - 0.3, '#1d6fb8', 9, t, 50, 60); ribbon(ctx, P(R_MAL), fl * 1.2 - 0.1, '#1d6fb8', 7, t, 50, 60); }
    const lab = (n, lo, la, t0, col = C.forest) => show_(ctx, t, t0, 1e9, () => { const p = pr(lo, la); pill(ctx, n, p[0], p[1], fU(24, 800), col, C.cream, 14, 44, 'center'); });
    lab('Selat Makassar', 116.0, -1.8, tw('Makassar', u(37)), C.clayD); lab('Laut Flores', 120.5, -8.6, tw('Flores', u(37))); lab('Laut Banda', 127.5, -4.8, tw('Banda', u(37)));
    lab('Selat Lombok', 113.6, -9.4, tw('Lombok', u(37)), C.clayD); lab('Selat Ombai', 124.2, -12.4, tw('Ombai', u(37)), C.clayD); lab('Laut Timor', 129.6, -11.6, tw('Timor', u(37)), C.clayD);
    show_(ctx, t, u(38), 1e9, () => tag(ctx, W / 2, 110, 'Arus Lintas Indonesia (Arlindo)', 'Indonesian Throughflow', 1, DEEP));
    show_(ctx, t, u(39), u(42), () => { rrect(ctx, 1400, 600, 480, 250, 24); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill(); bigNum(ctx, 1640, 720, 15 * ap(t, u(39), 1.5), ' Sv', 1, 96, C.blue); show_(ctx, t, u(40), 1e9, () => text(ctx, '1 Sv = 1 juta m³/detik', 1640, 790, fU(28, 800), C.ink, 'center')); show_(ctx, t, u(41), 1e9, () => text(ctx, '= 15 juta m³ tiap detik', 1640, 832, fU(28, 800), C.clayD, 'center')); });
    show_(ctx, t, u(42), 1e9, () => pill(ctx, 'satu-satunya jalur antarsamudra di tropis', W / 2, 200, fU(32, 800), C.forest, C.cream, 20, 58, 'center'));
    show_(ctx, t, u(43), 1e9, () => pill(ctx, 'El Niño: Arlindo melemah', 1600, 900, fU(30, 800), C.clay, C.cream, 18, 54, 'center'));
    show_(ctx, t, u(31), u(33), () => text(ctx, 'pertemuan dua samudra', W / 2, 1000, fD(72), C.forest, 'center'));
  });
}

run({
  DUR, no: 19, code: 'B01-19', chip: 'BAB 1 · IKLIM · OSN GEOGRAFI 2027', title: 'Sirkulasi Termohalin dan ARLINDO', sub: 'sabuk konveyor laut dan Arus Lintas Indonesia',
  lt: 'OSNGEO.id  ·  Bab 1 Iklim  ·  Tahap 5: Interaksi Laut–Atmosfer', next: 'B01-20 · El Niño, La Niña, dan IOD',
  badge: true, noCaps: true, cam: true,
  SCN: [['hook', 0], ['padat', 5], ['sink', 13], ['konveyor', 18], ['arlindo', 31], ['soal', 44], ['jebakan', 48], ['ringkas', 52], ['outro', 54]],
  TERMS: [
    ['Sirkulasi termohalin', 'thermohaline circulation', '', 12], ['Sabuk konveyor global', 'global conveyor belt', '', 21],
    ['AMOC', 'Atlantic Meridional Overturning Circulation', '', 24], ['Arlindo', 'Indonesian Throughflow (ITF)', '', 38], ['Sverdrup (Sv)', '1 juta m³ per detik', '', 40],
  ],
  hook: { cards: [], punch: [2, ''] },
  soal: {
    q: 'Arus Lintas Indonesia (Arlindo) membawa massa air dari Samudra Pasifik ke Samudra Hindia. Jalur masuk utama dan salah satu jalur keluarnya secara berurutan adalah …',
    opts: ['Selat Makassar – Selat Lombok', 'Selat Malaka – Selat Sunda', 'Selat Lombok – Selat Makassar', 'Laut Jawa – Selat Sunda', 'Laut Arafura – Laut Timor'], ans: 0, optFs: 21,
    ansT: () => tw('jawabannya', u(47) - 0.3),
    steps: () => [[u(45), 'Pasifik lebih tinggi', C.cream, 40], [tw('Hindia', u(45)), '→ mengalir ke Hindia', C.amber, 44], [u(46), 'masuk: Selat Makassar', C.cream, 40], [tw('Lombok', u(46)), 'keluar: Lombok, Ombai, Timor', C.amber, 38]],
  },
  jebakan: {
    title: 'Dua jebakan',
    items: () => [[u(49), 'Termohalin digerakkan angin', 'Digerakkan kepadatan: suhu + salinitas', u(50)],
      [u(51), 'Arlindo dari Hindia ke Pasifik', 'Dari Pasifik ke Samudra Hindia', tw('bukan', u(51))]],
  },
  ringkas: {
    items: () => [[tw('tenggelam', u(53)), 'Dingin + asin tenggelam: sabuk konveyor'], [tw('AMOC', u(53)), 'AMOC membawa panas ke utara'], [tw('Arlindo', u(53)), 'Arlindo: Pasifik → Hindia lewat Indonesia']],
  },
  scenes: { hook: sHook, padat: sPadat, sink: sSink, konveyor: sKonveyor, arlindo: sArlindo },
  async init() {
    const W110 = await fetch('assets/world110.json').then((r) => r.json());
    WW = W110.concat(W110.map((r) => r.map(([a, b]) => [a + 360, b])));
    const W50 = await fetch('assets/world50.json').then((r) => r.json());
    IND = G.subset(W50, [98, 146, -18, 12]);
  },
});
