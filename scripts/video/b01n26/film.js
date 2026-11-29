// B01-26 · Nexus Pangan–Air–Energi · OSNGEO.id — pure function of time (seconds).
import * as M from './lib/motion.js';
import { C, fD, fU, tw, U_, sp, ap, poly, circle, card, arrowLine, pill, cloud, sun, rain, cross } from './lib/common.js';
import { run, SC, scene } from './lib/kit.js';
import { tag, bigNum, drop } from './lib/gumpal.js';
const { W, H, E, lerp, clamp, SPRING, text, rrect, hash01, mix } = M;
const DUR = 215.0;
const u = (i) => U_(i).v0;
const show_ = (ctx, t, a, b, fn) => { const k = ap(t, a, 0.4) * (1 - ap(t, b - 0.3, 0.3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };
const BLUE = '#2a6fb0', RED = '#c8553d', GOLD = '#e0a526';
const COLS = { pangan: C.forestL, air: BLUE, energi: GOLD };

function bolt(ctx, x, y, s, col = GOLD) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; poly(ctx, [[6, -40], [-18, 6], [0, 6], [-6, 40], [18, -6], [0, -6]]); ctx.fill(); ctx.restore(); }
function rice(ctx, x, y, s, col = '#c9a227') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#4f8a3c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(4, -10, 16, -34); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(10 + i * 2, -6 - i * 5, 5, 8, 0.6, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
// reservoir cross-section; lev 0..1
function reservoir(ctx, x, y, w, h, lev, t) {
  ctx.fillStyle = '#9a7650'; poly(ctx, [[x - w / 2 - 80, y - h], [x - w / 2, y - h], [x - w / 2 + 140, y], [x + w / 2 - 60, y], [x + w / 2, y - h], [x + w / 2 + 40, y - h], [x + w / 2 + 40, y + 60], [x - w / 2 - 80, y + 60]]); ctx.fill();
  const lh = h * lev, yl = y - lh; const frac = lh / h; const xl = lerp(x - w / 2 + 140, x - w / 2, frac), xr = lerp(x + w / 2 - 60, x + w / 2, frac);
  const g = ctx.createLinearGradient(0, yl, 0, y); g.addColorStop(0, '#6cb6e6'); g.addColorStop(1, '#2a6fb0'); ctx.fillStyle = g; poly(ctx, [[xl, yl], [xr, yl], [x + w / 2 - 60, y], [x - w / 2 + 140, y]]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); for (let xx = xl; xx <= xr; xx += 20) { const yy = yl + Math.sin(xx / 40 + t * 2) * 3; xx === xl ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.stroke();
  // dam wall
  ctx.fillStyle = '#8b9196'; poly(ctx, [[x + w / 2, y - h - 20], [x + w / 2 + 40, y - h - 20], [x + w / 2 + 90, y + 60], [x + w / 2 - 10, y + 60]]); ctx.fill();
}
function lever(ctx, x, y, w, h, lev, t) { rrect(ctx, x - w / 2, y - h, w, h, 12); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#5aa8e0'; ctx.fillRect(x - w / 2 + 8, y - 8 - (h - 16) * lev, w - 16, (h - 16) * lev); }

// ---------------------------------------------------------------- hook: Jatiluhur
function sHook(ctx, t) {
  scene(ctx, t, 'hook', '#e3eff6', () => {
    const drop_ = ap(t, u(3), 2.5, E.inOutCubic); const lev = lerp(0.85, 0.35, drop_);
    reservoir(ctx, 760, 760, 900, 360, lev, t);
    show_(ctx, t, u(1), 1e9, () => pill(ctx, 'Waduk Jatiluhur · Sungai Citarum', 760, 300, fU(34, 800), C.forest, C.cream, 22, 62, 'center'));
    const outs = [[tw('sawah', u(2)), 'sawah Karawang–Bekasi', 1500, 380, 'p'], [tw('Jakarta', u(2)), 'air baku Jakarta', 1500, 600, 'a'], [tw('turbin', u(2)), 'turbin PLTA', 1500, 820, 'e']];
    outs.forEach(([t0, s, x, y, kind]) => show_(ctx, t, t0 - 0.2, 1e9, () => { const f = clamp(lev * 1.6 - 0.2); ctx.globalAlpha *= 0.4 + 0.6 * f; ctx.strokeStyle = '#5aa8e0'; ctx.lineWidth = 16 * f + 2; ctx.beginPath(); ctx.moveTo(1260, 760); ctx.bezierCurveTo(1340, 760, 1300, y, x - 150, y); ctx.stroke(); for (let i = 0; i < 3; i++) { const ph = (t * 0.6 * f + i / 3) % 1; drop(ctx, lerp(1300, x - 160, ph), lerp(760, y, ph), 10, '#5aa8e0'); } rrect(ctx, x - 140, y - 70, 380, 140, 22); ctx.fillStyle = '#ffffff'; ctx.fill(); if (kind === 'p') { for (let i = 0; i < 4; i++) rice(ctx, x - 90 + i * 30, y + 10, 0.9); } else if (kind === 'a') { ctx.fillStyle = '#5a6b75'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 110 + i * 26, y - 40 + (i % 2) * 14, 20, 70 - (i % 2) * 14); } else bolt(ctx, x - 60, y, 0.9 * (0.4 + 0.6 * f)); text(ctx, s, x + 60, y + 10, fU(24, 800), C.ink, 'left'); }));
    show_(ctx, t, u(3), 1e9, () => pill(ctx, 'kalau airnya tidak cukup untuk semuanya?', 760, 1010, fU(36, 800), C.clay, C.cream, 22, 64, 'center'));
  });
}
// ---------------------------------------------------------------- blanket
function sSelimut(ctx, t) {
  scene(ctx, t, 'selimut', '#f2efe8', () => {
    const pull = ap(t, u(5), 1.2) * (0.5 + 0.5 * Math.sin((t - u(5)) * 2));
    const P = [['pangan', 560, 620], ['air', 960, 600], ['energi', 1360, 620]];
    ctx.fillStyle = C.clay; poly(ctx, [[460 - pull * 60, 640], [1460 - pull * 120, 640], [1440 - pull * 140, 860], [480 - pull * 40, 860]]); ctx.fill();
    P.forEach(([n, x, y], i) => { const dx = i === 2 ? -pull * 160 : i === 0 ? pull * 20 : 0; circle(ctx, x + dx, y - 60, 90); ctx.fillStyle = COLS[n]; ctx.fill(); if (n === 'pangan') rice(ctx, x + dx - 10, y - 50, 1.4, '#f3e2a0'); else if (n === 'air') drop(ctx, x + dx, y - 60, 40, '#ffffff'); else bolt(ctx, x + dx, y - 60, 1.3, '#ffffff'); text(ctx, n, x + dx, y + 320, fU(40, 800), COLS[n], 'center'); if (pull > 0.3 && i === 0) { text(ctx, 'brr…', x - 140, y - 140, fU(32, 800), BLUE, 'center'); } });
    show_(ctx, t, u(4), u(6), () => text(ctx, 'tiga orang, satu selimut', W / 2, 220, fD(80), C.forest, 'center'));
    show_(ctx, t, u(6), 1e9, () => tag(ctx, W / 2, 200, 'nexus pangan–air–energi', 'water–energy–food nexus', 1, C.forest));
  });
}
// ---------------------------------------------------------------- triangle
function sSegitiga(ctx, t) {
  scene(ctx, t, 'segitiga', '#f2efe8', () => {
    const N = { air: [960, 260], pangan: [520, 860], energi: [1400, 860] };
    const link = (a, b, t0, lab, off = 0) => { const k = ap(t, t0, 0.8); if (k <= 0) return; const [x1, y1] = N[a], [x2, y2] = N[b]; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * off, ny = dx / L * off; const sx = x1 + dx / L * 130 + nx, sy = y1 + dy / L * 130 + ny, ex = x1 + dx / L * (130 + (L - 260) * k) + nx, ey = y1 + dy / L * (130 + (L - 260) * k) + ny; arrowLine(ctx, sx, sy, ex, ey, COLS[a], 10, 30); if (k > 0.7) pill(ctx, lab, (sx + ex) / 2 + nx * 2.4, (sy + ey) / 2 + ny * 2.4, fU(26, 800), COLS[a], a === 'energi' ? C.ink : C.cream, 16, 48, 'center'); };
    link('air', 'pangan', u(8), 'padi: tanaman haus air', 28);
    link('energi', 'pangan', u(10), 'pompa, pupuk, mesin', 28);
    link('air', 'energi', u(11), 'turbin PLTA, pendingin PLTU', -28);
    link('energi', 'air', u(12), 'pompa & olah air', -28);
    Object.entries(N).forEach(([n, [x, y]]) => { const k = sp(t, SC.segitiga[0] + 0.2, SPRING.bouncy); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, 110); ctx.fillStyle = COLS[n]; ctx.fill(); if (n === 'pangan') rice(ctx, -10, 0, 1.6, '#f3e2a0'); else if (n === 'air') drop(ctx, 0, -4, 46, '#ffffff'); else bolt(ctx, 0, 0, 1.5, '#ffffff'); text(ctx, n.toUpperCase(), 0, 160, fU(38, 800), COLS[n], 'center'); ctx.restore(); });
  });
}
// ---------------------------------------------------------------- El Niño chain
function sElnino(ctx, t) {
  scene(ctx, t, 'elnino', '#f6ecdc', () => {
    sun(ctx, 260, 180, 70 + 10 * Math.sin(t * 2), t); pill(ctx, 'El Niño kuat', 260, 300, fU(32, 800), C.clay, C.cream, 18, 56, 'center');
    const lev = lerp(0.85, 0.3, ap(t, u(14), 3.5, E.inOutCubic)); reservoir(ctx, 760, 620, 700, 280, lev, t); lever(ctx, 1220, 620, 60, 280, lev, t);
    show_(ctx, t, u(15), 1e9, () => pill(ctx, 'muka air waduk turun', 760, 280, fU(32, 800), BLUE, C.cream, 20, 58, 'center'));
    const chain = [[u(17), 'listrik PLTA berkurang', GOLD], [u(18), 'jatah irigasi dipotong', BLUE], [u(19), 'tanam ditunda / dikurangi', C.forestL], [u(20), 'produksi beras turun, harga naik', RED]];
    chain.forEach(([t0, s, col], i) => { const k = sp(t, t0 - 0.1, SPRING.bouncy); if (k <= 0) return; const x = 260 + i * 470, y = 940; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rrect(ctx, -210, -60, 420, 120, 20); ctx.fillStyle = col; ctx.fill(); text(ctx, s, 0, 12, fU(26, 800), col === GOLD ? C.ink : C.cream, 'center'); ctx.restore(); if (i < 3 && t > chain[i + 1][0] - 0.2) arrowLine(ctx, x + 215, y, x + 255, y, C.ink, 5, 16); });
    show_(ctx, t, u(16), u(17), () => text(ctx, 'efek berantai', W / 2, 940, fD(80), C.clayD, 'center'));
    // city lights dim
    show_(ctx, t, u(17), 1e9, () => { const dim = 0.3 + 0.7 * lev; for (let i = 0; i < 6; i++) { ctx.fillStyle = '#3d4a52'; ctx.fillRect(1400 + i * 70, 560 - (i % 3) * 60, 56, 200 + (i % 3) * 60); for (let w = 0; w < 6; w++) { ctx.fillStyle = `rgba(255,214,102,${dim * (hash01(i * 7 + w, 3) > 0.35 ? 1 : 0.2)})`; ctx.fillRect(1410 + i * 70 + (w % 2) * 22, 580 - (i % 3) * 60 + Math.floor(w / 2) * 50, 14, 22); } } });
  });
}
// ---------------------------------------------------------------- trade-off scale
function sTrade(ctx, t) {
  scene(ctx, t, 'trade', '#f2efe8', () => {
    const tilt = t < u(23) ? ap(t, u(22), 1) * 0.22 : lerp(0.22, -0.22, ap(t, u(23), 1)); const bal = ap(t, u(24), 1.2); const a = lerp(tilt, 0, bal);
    const cx = W / 2, cy = 420; ctx.fillStyle = C.ink; poly(ctx, [[cx - 50, 900], [cx + 50, 900], [cx + 10, cy], [cx - 10, cy]]); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-520, -12, 1040, 24); ctx.restore();
    const pan = (s, side, col, ic) => { const px = cx + side * 500 * Math.cos(a), py = cy + side * 500 * Math.sin(a); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 120, py + 200); ctx.moveTo(px, py); ctx.lineTo(px + 120, py + 200); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(px, py + 210, 170, 40, 0, 0, Math.PI * 2); ctx.fill(); ic(px, py + 150); text(ctx, s, px, py + 330, fU(36, 800), col, 'center'); };
    pan('listrik (PLTA)', -1, GOLD, (x, y) => bolt(ctx, x, y, 1.4)); pan('air sawah', 1, C.forestL, (x, y) => { for (let i = 0; i < 4; i++) rice(ctx, x - 50 + i * 30, y, 1.1); });
    show_(ctx, t, u(21), 1e9, () => tag(ctx, W / 2, 140, 'pilihan sulit', 'trade-off', 1, C.clay));
    show_(ctx, t, u(24), 1e9, () => pill(ctx, 'kelola waduk dengan menimbang ketiganya', W / 2, 1000, fU(34, 800), C.forest, C.cream, 22, 62, 'center'));
  });
}
// ---------------------------------------------------------------- planting calendar
function sKatam(ctx, t) {
  scene(ctx, t, 'katam', '#f2efe8', () => {
    const x0 = 360, y0 = 330, cw = 100, rh = 110; const kec = ['Kec. A', 'Kec. B', 'Kec. C', 'Kec. D', 'Kec. E'];
    const mon = ['Sep', 'Okt', 'Nov', 'Des', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu'];
    mon.forEach((m, i) => text(ctx, m, x0 + (i + 0.5) * cw, y0 - 20, fU(26, 800), C.gray, 'center'));
    const shift = ap(t, u(27), 1.5, E.inOutCubic);
    kec.forEach((k, r) => { const y = y0 + r * rh; text(ctx, k, x0 - 30, y + 64, fU(28, 800), C.ink, 'right'); for (let i = 0; i < 12; i++) { rrect(ctx, x0 + i * cw + 4, y + 8, cw - 8, rh - 16, 10); ctx.fillStyle = '#ffffff'; ctx.fill(); } const st = [2, 2, 3, 2, 3][r] + shift * [1, 1, 1, 0.5, 1][r]; const kk = ap(t, u(26) + 0.4 + r * 0.25, 0.6); if (kk > 0) { rrect(ctx, x0 + st * cw + 4, y + 8, (4 * cw - 8) * kk, rh - 16, 10); ctx.fillStyle = C.forestL; ctx.fill(); if (kk > 0.9) rice(ctx, x0 + st * cw + 40, y + 60, 0.9, '#f3e2a0'); } });
    show_(ctx, t, u(26), 1e9, () => tag(ctx, W / 2, 140, 'Kalender Tanam Terpadu', 'Kementan + prakiraan musim BMKG', 1, C.forest));
    show_(ctx, t, u(27), 1e9, () => { pill(ctx, 'awal musim hujan mundur → jadwal tanam digeser', W / 2, 960, fU(32, 800), C.clay, C.cream, 22, 60, 'center'); });
    show_(ctx, t, u(25), u(26), () => text(ctx, 'salah satu alatnya', W / 2, 960, fD(70), C.forest, 'center'));
  });
}
// ---------------------------------------------------------------- win-win solutions
function sSolusi(ctx, t) {
  scene(ctx, t, 'solusi', '#e3eff6', () => {
    const cards = [[u(29), 'pengairan berselang', 'hemat air + metana berkurang', C.forestL], [u(30), 'pompa irigasi tenaga surya', 'hemat bahan bakar', GOLD], [u(31), 'PLTS terapung Waduk Cirata', 'listrik tanpa makan lahan', BLUE]];
    cards.forEach(([t0, a, b, col], i) => { const k = sp(t, t0 - 0.2, SPRING.bouncy); if (k <= 0) return; const x = 380 + i * 580, y = 580; ctx.save(); ctx.translate(x, y); ctx.scale(k * 0.92, k * 0.92); rrect(ctx, -270, -300, 540, 600, 30); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.stroke();
      if (i === 0) { const wet = Math.sin(t * 1.5) > 0; ctx.fillStyle = wet ? '#6cb6e6' : '#b8946a'; ctx.fillRect(-220, 0, 440, 120); for (let j = 0; j < 7; j++) rice(ctx, -180 + j * 60, 10, 1.1); text(ctx, wet ? 'digenangi' : 'dikeringkan', 0, -60, fU(28, 800), col, 'center'); }
      if (i === 1) { sun(ctx, -120, -120, 50, t); ctx.fillStyle = '#2d4a6b'; poly(ctx, [[-60, 40], [120, 40], [80, -60], [-100, -60]]); ctx.fill(); ctx.strokeStyle = '#8fb6d6'; ctx.lineWidth = 2; for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(-100 + j * 45, -60); ctx.lineTo(-60 + j * 45, 40); ctx.stroke(); } for (let j = 0; j < 3; j++) { const ph = (t * 0.8 + j / 3) % 1; drop(ctx, lerp(40, 200, ph), 120, 12, '#5aa8e0'); } }
      if (i === 2) { ctx.fillStyle = '#6cb6e6'; ctx.fillRect(-240, -20, 480, 160); for (let j = 0; j < 8; j++) { const bob = Math.sin(t * 2 + j) * 3; ctx.fillStyle = '#2d4a6b'; poly(ctx, [[-220 + j * 56, -10 + bob], [-176 + j * 56, -10 + bob], [-170 + j * 56, 10 + bob], [-226 + j * 56, 10 + bob]]); ctx.fill(); } bolt(ctx, 160, -140, 1.1); }
      text(ctx, a, 0, 200, fU(30, 800), col, 'center'); text(ctx, b, 0, 248, fU(24, 700), C.gray, 'center'); ctx.restore(); });
    show_(ctx, t, u(28), 1e9, () => text(ctx, 'untung lebih dari satu sektor', W / 2, 150, fD(72), C.forest, 'center'));
    show_(ctx, t, u(32), 1e9, () => pill(ctx, '+ penguapan waduk berkurang', 1590, 950, fU(28, 800), BLUE, C.cream, 18, 54, 'center'));
  });
}

run({
  DUR, no: 26, code: 'B01-26', chip: 'BAB 1 · IKLIM · OSN GEOGRAFI 2027', title: 'Nexus Pangan–Air–Energi', sub: 'waduk, PLTA, irigasi, dan kalender tanam',
  lt: 'OSNGEO.id  ·  Bab 1 Iklim  ·  Tahap 7: Terapan dan Data', next: 'B01-27 · Membaca Data Iklim BMKG',
  badge: true, noCaps: true, cam: true,
  SCN: [['hook', 0], ['selimut', 4], ['segitiga', 7], ['elnino', 13], ['trade', 21], ['katam', 25], ['solusi', 28], ['soal', 33], ['jebakan', 38], ['ringkas', 42], ['outro', 44]],
  TERMS: [
    ['Nexus pangan–air–energi', 'water–energy–food nexus', '', 6], ['PLTA', 'hydropower', '', 11], ['Pilihan sulit', 'trade-off', '', 21],
    ['Kalender Tanam Terpadu', 'KATAM Terpadu', '', 26], ['Pengairan berselang', 'alternate wetting and drying', '', 29], ['PLTS terapung', 'floating solar', '', 31],
  ],
  hook: { cards: [], punch: [3, ''] },
  soal: {
    q: 'Saat El Niño kuat melanda Jawa Barat, rangkaian dampak yang paling tepat adalah …',
    opts: ['Hujan naik, waduk penuh, PLTA naik', 'Hujan turun, harga beras turun', 'Waduk naik, irigasi berlebih', 'Waduk turun: PLTA, irigasi, tanam terganggu', 'Suhu laut naik, PLTA berhenti'], ans: 3, optFs: 20,
    ansT: () => tw('jawabannya', u(37) - 0.3),
    steps: () => [[u(34), 'El Niño: hujan turun', C.cream, 40], [tw('waduk', u(34)), 'muka air waduk turun', C.amber, 44], [u(35), 'PLTA + irigasi berkurang', C.cream, 40], [tw('mundur', u(35)), 'jadwal tanam mundur', C.amber, 44]],
  },
  jebakan: {
    title: 'Dua jebakan',
    items: () => [[u(39), 'Pangan, air, energi = tiga masalah terpisah', 'Satu kebijakan berdampak ke dua sektor lain', u(40)],
      [u(41), 'PLTA aman saat kemarau panjang', 'Tetap bergantung pada muka air waduk', tw('rentan', u(41))]],
  },
  ringkas: {
    items: () => [[tw('bergantung', u(43)), 'Pangan, air, energi saling bergantung'], [tw('berantai', u(43)), 'El Niño memicu efek berantai'], [tw('terpadu', u(43)), 'Solusi: kelola terpadu, kalender tanam, teknologi']],
  },
  scenes: { hook: sHook, selimut: sSelimut, segitiga: sSegitiga, elnino: sElnino, trade: sTrade, katam: sKatam, solusi: sSolusi },
});
