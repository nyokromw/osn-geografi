// B01-25 · Evapotranspirasi dan Neraca Air · OSNGEO.id — pure function of time (seconds).
import * as M from './lib/motion.js';
import { C, fD, fU, tw, U_, sp, ap, poly, circle, card, arrowLine, pill, cloud, sun, rain, cross } from './lib/common.js';
import { run, SC, scene } from './lib/kit.js';
import { tag, bigNum, thermo, drop } from './lib/gumpal.js';
const { W, H, E, lerp, clamp, SPRING, text, rrect, hash01, mix } = M;
const DUR = 251.7;
const u = (i) => U_(i).v0;
const show_ = (ctx, t, a, b, fn) => { const k = ap(t, a, 0.4) * (1 - ap(t, b - 0.3, 0.3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };
const BLUE = '#2a6fb0', RED = '#c8553d';
const KUP_P = [390, 350, 230, 60, 20, 5, 5, 2, 5, 25, 90, 240], KUP_E = [130, 120, 135, 140, 145, 135, 140, 150, 160, 170, 160, 140];
const IND_P = [300, 300, 210, 150, 130, 90, 60, 50, 60, 110, 140, 200], IND_E = [120, 110, 120, 125, 125, 115, 120, 130, 135, 140, 130, 120];

function vapor(ctx, x, y, w, t, n = 10, col = 'rgba(160,200,230,0.8)', h = 240) { for (let i = 0; i < n; i++) { const ph = (t * 0.35 + hash01(i, 3)) % 1; const xx = x + (hash01(i, 4) - 0.5) * w + Math.sin(t * 2 + i) * 8; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k < 10; k++) { const yy = y - ph * h - k * 6; const xk = xx + Math.sin(k * 0.9 + t * 3) * 6; k ? ctx.lineTo(xk, yy) : ctx.moveTo(xk, yy); } ctx.stroke(); } ctx.globalAlpha = 1; }
function plant(ctx, x, y, s, t, dry = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = mix('#4f8a3c', '#a88a4a', dry); ctx.lineWidth = 5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 10, -40, i * 22 + Math.sin(t * 1.5 + i) * 3, -70 + Math.abs(i) * 8 + dry * 30); ctx.stroke(); } ctx.restore(); }
function field(ctx, x, y, w, h, t, dry) { ctx.fillStyle = mix('#7fae5a', '#c9a46a', dry); ctx.fillRect(x, y, w, h); if (dry > 0.3) { ctx.strokeStyle = `rgba(110,80,40,${dry})`; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const cx = x + hash01(i, 1) * w, cy = y + hash01(i, 2) * h; ctx.beginPath(); ctx.moveTo(cx, cy); for (let k = 0; k < 4; k++) ctx.lineTo(cx + (hash01(i, k + 3) - 0.5) * 80, cy + (hash01(i, k + 9) - 0.5) * 50); ctx.stroke(); } } for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) plant(ctx, x + 40 + c * (w - 80) / 8, y + 30 + r * (h - 40) / 3, 0.55, t, dry); }
function gauge(ctx, x, y, k, label) { rrect(ctx, x - 40, y - 220, 80, 220, 14); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#5aa8e0'; ctx.fillRect(x - 32, y - 8 - 190 * k, 64, 190 * k); text(ctx, label, x, y + 40, fU(28, 800), C.ink, 'center'); }
// bucket with level 0..1, overflow, deficit
function bucket(ctx, x, y, lev, t, { over = 0, empty = 0 } = {}) {
  const w1 = 260, w0 = 200, h = 300;
  ctx.save(); poly(ctx, [[x - w1 / 2, y - h], [x + w1 / 2, y - h], [x + w0 / 2, y], [x - w0 / 2, y]]); ctx.clip();
  ctx.fillStyle = '#8b6a45'; ctx.fillRect(x - w1, y - h, w1 * 2, h); const lh = h * clamp(lev); const g = ctx.createLinearGradient(0, y - lh, 0, y); g.addColorStop(0, '#6cb6e6'); g.addColorStop(1, '#2a6fb0'); ctx.fillStyle = g; ctx.fillRect(x - w1, y - lh, w1 * 2, lh);
  ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; poly(ctx, [[x - w1 / 2, y - h], [x + w1 / 2, y - h], [x + w0 / 2, y], [x - w0 / 2, y]]); ctx.stroke();
  text(ctx, `${Math.round(100 * clamp(lev))} mm`, x, y + 50, fU(34, 800), C.ink, 'center');
  if (over > 0) { ctx.globalAlpha = over; for (let i = 0; i < 8; i++) { const ph = (t * 1.2 + i / 8) % 1; drop(ctx, x + w1 / 2 + 10 + ph * 120, y - h + ph * ph * 260, 12, '#5aa8e0'); } ctx.globalAlpha = 1; }
  if (empty > 0) { ctx.globalAlpha = empty; text(ctx, 'ember kosong', x, y - h - 30, fU(30, 800), RED, 'center'); ctx.globalAlpha = 1; }
}

// ---------------------------------------------------------------- hook: two rice fields
function sHook(ctx, t) {
  scene(ctx, t, 'hook', '#dcecf4', () => {
    const sky = ctx.createLinearGradient(0, 0, 0, 560); sky.addColorStop(0, '#bfe0f2'); sky.addColorStop(1, '#eef6fa'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const dry = ap(t, u(1), 2.5);
    field(ctx, 80, 560, 820, 420, t, 0); field(ctx, 1020, 560, 820, 420, t, dry);
    text(ctx, 'Indramayu', 490, 520, fD(64), C.forest, 'center'); text(ctx, 'Kupang', 1430, 520, fD(64), C.clayD, 'center');
    show_(ctx, t, u(0) + 0.8, 1e9, () => { gauge(ctx, 820, 470, 0.75, '±1.500 mm/th'); gauge(ctx, 1760, 470, 0.75, '±1.500 mm/th'); });
    sun(ctx, 1430, 140, 50 + 30 * dry, t);
    show_(ctx, t, u(3), 1e9, () => { vapor(ctx, 490, 560, 700, t, 8); vapor(ctx, 1430, 560, 700, t, 18, 'rgba(160,200,230,0.95)', 320); pill(ctx, 'air yang hilang kembali ke udara', W / 2, 140, fU(36, 800), C.forest, C.cream, 22, 64, 'center'); });
    show_(ctx, t, u(1), u(3), () => pill(ctx, 'Kupang jauh lebih sering kekeringan', W / 2, 140, fU(36, 800), C.clay, C.cream, 22, 64, 'center'));
  });
}
// ---------------------------------------------------------------- evaporation + transpiration
function sDua(ctx, t) {
  scene(ctx, t, 'dua', '#e6f1f7', () => {
    ctx.fillStyle = '#9a7650'; ctx.fillRect(0, 760, W, 320); ctx.fillStyle = '#5aa8e0'; ctx.fillRect(160, 760, 520, 50);
    // tree
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(1290, 480, 40, 290); circle(ctx, 1310, 420, 190); ctx.fillStyle = '#4f8a3c'; ctx.fill(); circle(ctx, 1200, 470, 110); ctx.fill(); circle(ctx, 1420, 470, 110); ctx.fill();
    sun(ctx, 960, 140, 60, t);
    show_(ctx, t, u(5), 1e9, () => { vapor(ctx, 420, 760, 560, t, 12); pill(ctx, 'evaporasi: dari tanah & air', 420, 900, fU(32, 800), BLUE, C.cream, 20, 60, 'center'); });
    show_(ctx, t, u(6), 1e9, () => { vapor(ctx, 1310, 330, 400, t, 12, 'rgba(140,200,140,0.9)', 220); pill(ctx, 'transpirasi: dari daun', 1310, 900, fU(32, 800), C.forestL, C.cream, 20, 60, 'center'); });
    show_(ctx, t, u(7), 1e9, () => tag(ctx, W / 2, 330, 'evapotranspirasi', 'evapotranspiration', 1, C.forest));
    show_(ctx, t, u(4), u(5), () => text(ctx, 'dua jalan pulang ke udara', W / 2, 330, fD(78), C.forest, 'center'));
  });
}
// ---------------------------------------------------------------- sponge
function sSpons(ctx, t) {
  scene(ctx, t, 'spons', '#e6f1f7', () => {
    const f = ap(t, u(9), 6, E.linear); const pull = 0.3 + 0.7 * f;
    ctx.fillStyle = '#9a7650'; ctx.fillRect(0, 860, W, 220);
    ctx.save(); ctx.translate(W / 2, 280 + Math.sin(t * 1.5) * 8); rrect(ctx, -330, -110, 660, 220, 40); ctx.fillStyle = mix('#f2d27a', '#d9a94a', f); ctx.fill(); for (let i = 0; i < 24; i++) { circle(ctx, -290 + hash01(i, 2) * 580, -80 + hash01(i, 3) * 160, 8 + hash01(i, 4) * 10); ctx.fillStyle = 'rgba(140,100,30,0.35)'; ctx.fill(); } text(ctx, 'udara', 0, 18, fD(70), C.ink, 'center'); ctx.restore();
    for (let i = 0; i < Math.round(10 + 24 * pull); i++) { const ph = (t * (0.3 + 0.5 * pull) + hash01(i, 6)) % 1; const x = 300 + hash01(i, 7) * 1320; drop(ctx, lerp(x, W / 2 + (x - W / 2) * 0.4, ph), lerp(860, 400, ph), 12, '#5aa8e0'); }
    [['makin panas', ''], ['makin kering', ''], ['angin kencang', ''], ['matahari lama', '']].forEach(([s], i) => { const k = sp(t, u(9) + 0.3 + i * 1.6, SPRING.bouncy); if (k <= 0) return; ctx.save(); ctx.translate(330 + i * 420, 1000); ctx.scale(k, k); pill(ctx, s, 0, 0, fU(32, 800), [C.clay, C.amber, BLUE, C.clayD][i], i === 1 ? C.ink : C.cream, 20, 60, 'center'); ctx.restore(); });
    show_(ctx, t, u(9), 1e9, () => pill(ctx, 'makin kuat menyedot', W / 2, 480, fU(34, 800), C.forest, C.cream, 20, 60, 'center'));
  });
}
// ---------------------------------------------------------------- PET vs AET
function glassW(ctx, x, y, w, h, lev, col, lab, sub) { ctx.fillStyle = '#eaf4fa'; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - h * lev, w, h * lev); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h - 20); ctx.lineTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w / 2, y - h - 20); ctx.stroke(); text(ctx, lab, x, y + 60, fU(38, 800), C.ink, 'center'); text(ctx, sub, x, y + 104, fU(28, 700), C.gray, 'center'); }
function sPet(ctx, t) {
  scene(ctx, t, 'pet', '#f2efe8', () => {
    const a = ap(t, u(11), 1.5), b = ap(t, u(13), 1.5), dry = ap(t, u(14), 2);
    if (a > 0) glassW(ctx, 620, 760, 300, 440, 0.85 * a, '#5aa8e0', 'ET potensial (PET)', 'kalau air selalu ada = kebutuhan');
    if (b > 0) glassW(ctx, 1300, 760, 300, 440, lerp(0.85, 0.4, dry) * b, '#8fc7ea', 'ET aktual (AET)', 'yang benar-benar hilang');
    show_(ctx, t, u(12), 1e9, () => pill(ctx, 'kebutuhan air', 620, 250, fU(32, 800), BLUE, C.cream, 20, 60, 'center'));
    show_(ctx, t, u(14), 1e9, () => { ctx.fillStyle = '#c9a46a'; ctx.fillRect(1130, 860, 340, 40); pill(ctx, 'tanah kering: AET < PET', 1300, 250, fU(32, 800), RED, C.cream, 20, 60, 'center'); });
    show_(ctx, t, u(10), u(11), () => text(ctx, 'dua ukuran yang berbeda', W / 2, 540, fD(80), C.forest, 'center'));
  });
}
// ---------------------------------------------------------------- methods
function sMetode(ctx, t) {
  scene(ctx, t, 'metode', '#f2efe8', () => {
    const c1 = sp(t, u(17) - 0.2, SPRING.bouncy), c2 = sp(t, u(18) - 0.2, SPRING.bouncy);
    if (c1 > 0) { ctx.save(); ctx.translate(560, 520); ctx.scale(c1, c1); rrect(ctx, -330, -260, 660, 520, 30); ctx.fillStyle = '#ffffff'; ctx.fill(); text(ctx, 'Thornthwaite', 0, -180, fD(64), C.forest, 'center'); thermo(ctx, -130, 160, 260, 0.7, C.clay, 'suhu bulanan'); ctx.restore(); show_(ctx, t, u(17) + 1.5, 1e9, () => { ctx.save(); ctx.translate(560, 520); circle(ctx, 140, 20, 90); ctx.strokeStyle = BLUE; ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.ellipse(140, 20, 90, 30, 0, 0, Math.PI * 2); ctx.stroke(); text(ctx, '+ koreksi lintang', 140, 170, fU(26, 800), BLUE, 'center'); ctx.restore(); }); }
    if (c2 > 0) { ctx.save(); ctx.translate(1360, 520); ctx.scale(c2, c2); rrect(ctx, -330, -260, 660, 520, 30); ctx.fillStyle = '#ffffff'; ctx.fill(); text(ctx, 'Blaney-Criddle', 0, -180, fD(64), C.forest, 'center'); thermo(ctx, -130, 160, 260, 0.7, C.clay, 'suhu'); sun(ctx, 140, 10, 60, t); text(ctx, '% lama penyinaran', 140, 170, fU(26, 800), C.clayD, 'center'); ctx.restore(); }
    show_(ctx, t, u(19), u(20), () => pill(ctx, 'datanya mudah didapat', W / 2, 920, fU(34, 800), C.forest, C.cream, 22, 62, 'center'));
    show_(ctx, t, u(20), 1e9, () => pill(ctx, 'dataran rendah Indonesia: PET 120–150 mm/bulan', W / 2, 920, fU(34, 800), BLUE, C.cream, 22, 62, 'center'));
    show_(ctx, t, u(15), u(17), () => text(ctx, 'dua metode favorit OSN', W / 2, 540, fD(80), C.forest, 'center'));
  });
}
// ---------------------------------------------------------------- water balance bucket
function sNeraca(ctx, t) {
  scene(ctx, t, 'neraca', '#e6f1f7', () => {
    const x = W / 2, y = 860;
    // level script
    let lev = 0.35; const fill = ap(t, u(27), 3), dr = ap(t, u(30), 4, E.linear);
    lev = lerp(0.35, 1, fill); lev = lerp(lev, 0, dr);
    const wet = t >= u(26) - 0.3 && t < u(29), dry = t >= u(29);
    if (t >= u(22)) { cloud(ctx, x - 40, 140, 1.5, wet || !dry ? '#c3ccd4' : '#e6ecf0'); if (!dry) rain(ctx, x - 40, 170, 160, t, 9); else if (t < u(31)) rain(ctx, x - 40, 170, 60, t, 3); }
    if (dry) sun(ctx, 1500, 160, 60, t);
    bucket(ctx, x, y, lev, t, { over: wet ? ap(t, u(28), 0.8) : 0, empty: ap(t, u(31), 0.6) });
    show_(ctx, t, u(23), 1e9, () => { vapor(ctx, x - 300, 700, 120, t, 5); text(ctx, 'menguap', x - 300, 760, fU(26, 800), BLUE, 'center'); arrowLine(ctx, x - 200, 920, x - 470, 1000, '#5aa8e0', 8, 24); text(ctx, 'limpasan · runoff', x - 480, 1030, fU(26, 800), BLUE, 'center'); });
    show_(ctx, t, u(24), u(26), () => pill(ctx, 'tanah = ember ±100 mm', x + 420, 640, fU(32, 800), C.forest, C.cream, 20, 60, 'center'));
    show_(ctx, t, u(26), u(29), () => pill(ctx, 'bulan basah: hujan > PET', x + 420, 560, fU(32, 800), BLUE, C.cream, 20, 60, 'center'));
    show_(ctx, t, u(28), u(29), () => tag(ctx, x + 420, 700, 'surplus air', 'water surplus → sungai & air tanah', 1, BLUE));
    show_(ctx, t, u(29), 1e9, () => pill(ctx, 'bulan kering: hujan < PET', x + 420, 560, fU(32, 800), C.clay, C.cream, 20, 60, 'center'));
    show_(ctx, t, u(30), 1e9, () => { plant(ctx, x + 380, 860, 1.6, t, ap(t, u(31), 2)); arrowLine(ctx, x + 150, 760, x + 330, 760, '#5aa8e0', 7, 22); });
    show_(ctx, t, u(31), 1e9, () => tag(ctx, x + 420, 700, 'defisit air', 'water deficit', 1, RED));
    show_(ctx, t, u(21), u(22) + 1, () => tag(ctx, W / 2, 330, 'neraca air', 'water balance', 1, C.forest));
  });
}
// ---------------------------------------------------------------- monthly water balance chart
function sGrafik(ctx, t) {
  scene(ctx, t, 'grafik', '#f2efe8', () => {
    const indK = ap(t, u(37), 1.2, E.inOutCubic); const P = KUP_P.map((v, i) => lerp(v, IND_P[i], indK)), PE = KUP_E.map((v, i) => lerp(v, IND_E[i], indK));
    const x0 = 220, y0 = 900, w = 1480, h = 600, bw = w / 12, sc = h / 420;
    ctx.strokeStyle = C.gray; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0 - h); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke();
    const k = ap(t, u(33) + 0.3, 2.5);
    // storage simulation: start full? simple bucket model
    let s = 100; const sur = [], def = [];
    for (let i = 0; i < 12; i++) { const d = P[i] - PE[i]; if (d >= 0) { const add = Math.min(d, 100 - s); s += add; sur.push(d - add); def.push(0); } else { const take = Math.min(-d, s); s -= take; sur.push(0); def.push(-d - take); } }
    P.forEach((v, i) => { const bh = v * sc * clamp(k * 1.5 - i * 0.05); ctx.fillStyle = 'rgba(90,168,224,0.85)'; ctx.fillRect(x0 + i * bw + 14, y0 - bh, bw - 28, bh); text(ctx, 'JFMAMJJASOND'[i], x0 + (i + 0.5) * bw, y0 + 36, fU(26, 800), C.gray, 'center'); });
    const ks = ap(t, u(34), 1.5); if (ks > 0) sur.forEach((v, i) => { if (v <= 0) return; ctx.fillStyle = `rgba(42,111,176,${0.9 * ks})`; ctx.fillRect(x0 + i * bw + 14, y0 - P[i] * sc, bw - 28, v * sc); });
    const kd = ap(t, u(36), 1.5); if (kd > 0) def.forEach((v, i) => { if (v <= 0) return; ctx.fillStyle = `rgba(200,85,61,${0.8 * kd})`; ctx.fillRect(x0 + i * bw + 14, y0 - PE[i] * sc, bw - 28, v * sc); });
    if (k > 0.3) { ctx.strokeStyle = C.clayD; ctx.lineWidth = 6; ctx.beginPath(); PE.forEach((v, i) => { const xx = x0 + (i + 0.5) * bw, yy = y0 - v * sc; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }); ctx.stroke(); pill(ctx, 'PET', x0 + w + 50, y0 - PE[11] * sc, fU(28, 800), C.clayD, C.cream, 14, 46, 'center'); }
    text(ctx, indK > 0.5 ? 'Indramayu' : 'Kupang', x0 + 20, y0 - h - 20, fD(60), indK > 0.5 ? C.forest : C.clayD, 'left');
    show_(ctx, t, u(34), 1e9, () => pill(ctx, 'surplus: terbuang ke sungai', 1300, 190, fU(28, 800), BLUE, C.cream, 18, 54, 'center'));
    show_(ctx, t, u(36), 1e9, () => pill(ctx, 'defisit: berbulan-bulan', 1300, 260, fU(28, 800), RED, C.cream, 18, 54, 'center'));
    show_(ctx, t, u(37), 1e9, () => pill(ctx, 'hujan tersebar + irigasi', 760, 190, fU(28, 800), C.forest, C.cream, 18, 54, 'center'));
  });
}

run({
  DUR, no: 25, code: 'B01-25', chip: 'BAB 1 · IKLIM · OSN GEOGRAFI 2027', title: 'Evapotranspirasi dan Neraca Air', sub: 'PET, AET, surplus, dan defisit air',
  lt: 'OSNGEO.id  ·  Bab 1 Iklim  ·  Tahap 7: Terapan dan Data', next: 'B01-26 · Nexus Pangan–Air–Energi',
  badge: true, noCaps: true, cam: true,
  SCN: [['hook', 0], ['dua', 4], ['spons', 8], ['pet', 10], ['metode', 15], ['neraca', 21], ['grafik', 33], ['soal', 38], ['jebakan', 45], ['ringkas', 50], ['outro', 52]],
  TERMS: [
    ['Evapotranspirasi', 'evapotranspiration', '', 7], ['ET potensial (PET)', 'potential evapotranspiration', '', 11], ['ET aktual (AET)', 'actual evapotranspiration', '', 13],
    ['Neraca air', 'water balance', '', 21], ['Limpasan', 'runoff', '', 23], ['Surplus air', 'water surplus', '', 28], ['Defisit air', 'water deficit', '', 31],
  ],
  hook: { cards: [], punch: [3, ''] },
  soal: {
    q: 'Pada suatu bulan, curah hujan 40 mm dan evapotranspirasi potensial 130 mm. Pada awal bulan, cadangan air tanah 60 mm (kapasitas 100 mm). Dengan model ember sederhana, defisit air bulan itu adalah …',
    opts: ['0 mm', '30 mm', '60 mm', '90 mm', '130 mm'], ans: 1, optFs: 36,
    ansT: () => tw('jawabannya', u(44) - 0.3),
    steps: () => [[u(39), 'butuh 130, hujan 40', C.cream, 40], [u(40), 'kurang 90 mm', C.amber, 44], [u(41), 'pakai cadangan 60', C.cream, 40], [u(42), '90 - 60 = 30 mm', C.amber, 50]],
  },
  jebakan: {
    title: 'Dua jebakan',
    items: () => [[u(46), 'Defisit = hujan dikurangi kebutuhan', 'Cadangan air tanah dipakai dulu', u(47)],
      [u(48), 'ET aktual bisa lebih besar dari potensial', 'Aktual tidak pernah melebihi potensial', u(49)]],
  },
  ringkas: {
    items: () => [[tw('evapotranspirasi', u(51)), 'Evapotranspirasi: air kembali ke udara'], [tw('potensial', u(51)), 'PET = kebutuhan, AET = yang benar-benar hilang'], [tw('neraca', u(51)), 'Neraca air: kapan surplus, kapan defisit']],
  },
  scenes: { hook: sHook, dua: sDua, spons: sSpons, pet: sPet, metode: sMetode, neraca: sNeraca, grafik: sGrafik },
});
