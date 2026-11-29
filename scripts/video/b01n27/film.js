// B01-27 · Membaca Data Iklim BMKG · OSNGEO.id — pure function of time (seconds).
import * as M from './lib/motion.js';
import { C, fD, fU, tw, U_, sp, ap, poly, circle, card, arrowLine, pill, cloud, sun, rain, cross, check } from './lib/common.js';
import { run, SC, scene } from './lib/kit.js';
import { tag, bigNum } from './lib/gumpal.js';
import * as G from './lib/geo.js';
const { W, H, E, lerp, clamp, SPRING, text, rrect, hash01, mix } = M;
const DUR = 232.6;
const u = (i) => U_(i).v0;
let JAVA = null;
const show_ = (ctx, t, a, b, fn) => { const k = ap(t, a, 0.4) * (1 - ap(t, b - 0.3, 0.3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };
const BLUE = '#2a6fb0', RED = '#c8553d', GREEN = '#3f8f5a';

function bars(ctx, x0, y0, bw, vals, labels, k, hl = () => null, sc = 3.2) {
  ctx.strokeStyle = C.gray; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0 - 300); ctx.lineTo(x0, y0); ctx.lineTo(x0 + bw * vals.length, y0); ctx.stroke();
  vals.forEach((v, i) => { const h = v * sc * clamp(k * 2 - i * 0.12); const c = hl(i, v) || (v >= 50 ? '#5aa8e0' : '#c9b38a'); ctx.fillStyle = c; ctx.fillRect(x0 + i * bw + 12, y0 - h, bw - 24, h); if (k > 0.5) text(ctx, `${v}`, x0 + (i + 0.5) * bw, y0 - h - 14, fU(26, 800), C.ink, 'center'); text(ctx, labels[i], x0 + (i + 0.5) * bw, y0 + 36, fU(24, 800), C.gray, 'center'); });
  const ly = y0 - 50 * sc; ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x0 + bw * vals.length + 20, ly); ctx.stroke(); ctx.setLineDash([]); pill(ctx, '50 mm', x0 + bw * vals.length + 80, ly, fU(26, 800), RED, C.cream, 14, 44, 'center');
}

// ---------------------------------------------------------------- hook: forecast news
function sHook(ctx, t) {
  scene(ctx, t, 'hook', '#1d2b33', () => {
    const k = sp(t, u(0), SPRING.gentle); ctx.save(); ctx.translate(W / 2, 520 + (1 - k) * 160); rrect(ctx, -760, -360, 1520, 720, 30); ctx.fillStyle = '#0f3a52'; ctx.fill(); ctx.strokeStyle = '#4c7a93'; ctx.lineWidth = 6; ctx.stroke();
    text(ctx, 'PRAKIRAAN MUSIM', -700, -280, fU(40, 800), C.amber, 'left'); text(ctx, 'BMKG', 700, -280, fU(40, 800), '#9fd4f5', 'right');
    const H1 = [[u(0) + 1, 'awal musim hujan: MUNDUR', C.clay], [tw('bawah', u(0)), 'sifat hujan: BAWAH NORMAL', C.amber]];
    H1.forEach(([t0, s, col], i) => { const kk = ap(t, t0, 0.6); if (kk <= 0) return; rrect(ctx, -700, -190 + i * 150, 1400 * kk, 110, 18); ctx.fillStyle = col; ctx.fill(); if (kk > 0.8) text(ctx, s, -660, -120 + i * 150, fU(48, 800), C.ink, 'left'); });
    show_(ctx, t, u(2), 1e9, () => { const cells = ['ZOM', 'dasarian', 'sifat', '% normal', 'HTH', 'SPI']; cells.forEach((c, i) => { rrect(ctx, -700 + i * 236, 160, 220, 120, 14); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill(); text(ctx, c, -590 + i * 236, 232, fU(30, 800), '#cfe6f2', 'center'); }); });
    ctx.restore();
    show_(ctx, t, u(1), u(2), () => text(ctx, 'apa arti kata-kata itu?', W / 2, 1000, fD(72), C.cream, 'center'));
    show_(ctx, t, u(2), 1e9, () => text(ctx, 'soal OSN sering memberi tabel BMKG', W / 2, 1000, fD(64), C.amber, 'center'));
  });
}
// ---------------------------------------------------------------- ZOM map
const SEEDS = []; for (let i = 0; i < 46; i++) SEEDS.push([lerp(105.2, 114.6, hash01(i, 11)), lerp(-8.8, -5.9, hash01(i, 12))]);
const ZCOL = ['#7fb3d5', '#a3c9a8', '#f1c27d', '#d9a5b3', '#b4a7d6', '#9fd4c8', '#e6b89c'];
function sZom(ctx, t) {
  scene(ctx, t, 'zom', '#cfe3ef', () => {
    const ext = [104.6, 115.2, -9.8, -9.8 + 10.6 * H / W]; const pr = G.mapProj({ x: 0, y: 40, w: W, h: H }, ext);
    G.drawMap(ctx, JAVA, pr, { t, depth: 8 });
    const k = ap(t, u(4), 2.5);
    if (k > 0) { ctx.save(); ctx.beginPath(); for (const r of JAVA) { r.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); } ctx.clip(); const step = 14; const inv = (x, y) => [ext[0] + (x / W) * (ext[1] - ext[0]), ext[3] - ((y - 40) / H) * (ext[3] - ext[2])];
      for (let y = 300; y < 820; y += step) for (let x = 0; x < W; x += step) { const [lo, la] = inv(x, y); let bi = 0, bd = 1e9; SEEDS.forEach(([a, b], i) => { const d = (a - lo) ** 2 + ((b - la) * 1.6) ** 2; if (d < bd) { bd = d; bi = i; } }); if (hash01(bi, 5) > k * 1.2) continue; ctx.fillStyle = ZCOL[bi % ZCOL.length]; ctx.fillRect(x, y, step, step); }
      ctx.restore(); G.drawMap(ctx, JAVA, pr, { t, depth: 0, sea: 'rgba(0,0,0,0)', waves: false, land: 'rgba(0,0,0,0)', shadow: 'rgba(0,0,0,0)' }); }
    show_(ctx, t, u(3), u(4), () => pill(ctx, 'bukan per provinsi', W / 2, 960, fU(40, 800), C.clay, C.cream, 24, 70, 'center'));
    show_(ctx, t, u(4), 1e9, () => tag(ctx, W / 2, 180, 'zona musim (ZOM)', 'ratusan zona di seluruh Indonesia', 1, C.forest));
    show_(ctx, t, u(5), 1e9, () => { const a = pr(110.4, -7.0), b = pr(110.9, -7.5); circle(ctx, a[0], a[1], 14); ctx.fillStyle = C.ink; ctx.fill(); circle(ctx, b[0], b[1], 14); ctx.fill(); pill(ctx, 'ZOM 1: hujan mulai Okt', a[0] - 260, a[1] - 160, fU(28, 800), BLUE, C.cream, 18, 52, 'center'); pill(ctx, 'ZOM 2: hujan mulai Nov', b[0] + 300, b[1] + 160, fU(28, 800), C.clayD, C.cream, 18, 52, 'center'); pill(ctx, 'pola hujan mirip dalam satu zona', W / 2, 960, fU(34, 800), C.forest, C.cream, 22, 62, 'center'); });
  });
}
// ---------------------------------------------------------------- dasarian calendar
function sDasarian(ctx, t) {
  scene(ctx, t, 'dasarian', '#f2efe8', () => {
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']; const x0 = 120, cw = 140;
    const split = ap(t, u(6) + 1, 1.5);
    mon.forEach((m, i) => { const x = x0 + i * cw; rrect(ctx, x + 4, 420, cw - 8, 180, 14); ctx.fillStyle = '#ffffff'; ctx.fill(); text(ctx, m, x + cw / 2, 400, fU(28, 800), C.ink, 'center'); if (split > 0) for (let d = 0; d < 3; d++) { ctx.globalAlpha = split; const kk = ap(t, u(7) + (i * 3 + d) * 0.08, 0.3); rrect(ctx, x + 10 + d * (cw - 20) / 3, 430, (cw - 20) / 3 - 6, 160, 8); ctx.fillStyle = kk > 0 ? mix('#cfe6f2', '#5aa8e0', kk) : '#e8eef1'; ctx.fill(); text(ctx, ['I', 'II', 'III'][d], x + 10 + (d + 0.5) * (cw - 20) / 3 - 3, 520, fU(22, 800), C.ink, 'center'); ctx.globalAlpha = 1; } });
    show_(ctx, t, u(6), 1e9, () => tag(ctx, W / 2, 200, 'dasarian = 10 hari', '1 bulan = 3 dasarian', 1, C.forest));
    show_(ctx, t, u(7), 1e9, () => { const n = Math.min(36, Math.floor((t - u(7)) / 0.08) + 1); bigNum(ctx, W / 2, 820, n, ' dasarian', 1, 110, BLUE); text(ctx, 'dalam setahun', W / 2, 900, fU(34, 800), C.gray, 'center'); });
  });
}
// ---------------------------------------------------------------- onset rule
function sAwal(ctx, t) {
  scene(ctx, t, 'awal', '#f2efe8', () => {
    const dry = t >= u(11) - 0.2;
    if (!dry) {
      const V = [20, 35, 62, 40, 55, 70, 80, 95], L = ['S I', 'S II', 'S III', 'O I', 'O II', 'O III', 'N I', 'N II'];
      const ok = ap(t, u(9) + 3, 0.8), bad = ap(t, u(10), 0.6);
      bars(ctx, 260, 860, 160, V, L, ap(t, u(8) + 0.3, 2), (i) => (ok > 0 && i >= 4 && i <= 6 ? GREEN : bad > 0 && i === 2 ? RED : null));
      if (ok > 0) { ctx.strokeStyle = GREEN; ctx.lineWidth = 6; rrect(ctx, 260 + 4 * 160, 540, 480, 360, 20); ctx.stroke(); pill(ctx, 'awal musim hujan: O II', 260 + 4 * 160 + 240, 500, fU(32, 800), GREEN, C.cream, 20, 58, 'center'); }
      if (bad > 0) { pill(ctx, '1 dasarian basah saja: belum', 260 + 2.5 * 160, 420, fU(30, 800), RED, C.cream, 18, 56, 'center'); cross(ctx, 260 + 2.5 * 160, 610, 30, RED, 10); }
      show_(ctx, t, u(9), 1e9, () => tag(ctx, W / 2, 150, 'awal musim hujan', '≥ 50 mm, lalu 2 dasarian berikutnya juga ≥ 50 mm'.replace(/≥/g, 'min.'), 1, BLUE));
    } else {
      const V = [95, 80, 60, 45, 30, 20, 10, 5], L = ['A I', 'A II', 'A III', 'M I', 'M II', 'M III', 'J I', 'J II'];
      bars(ctx, 260, 860, 160, V, L, ap(t, u(11), 2), (i) => (i >= 3 && i <= 5 && t > u(12) + 1 ? C.clay : null));
      show_(ctx, t, u(12) + 1, 1e9, () => { ctx.strokeStyle = C.clay; ctx.lineWidth = 6; rrect(ctx, 260 + 3 * 160, 560, 480, 340, 20); ctx.stroke(); pill(ctx, 'awal kemarau: M I', 260 + 3 * 160 + 240, 520, fU(32, 800), C.clay, C.cream, 20, 58, 'center'); });
      show_(ctx, t, u(11), 1e9, () => tag(ctx, W / 2, 150, 'awal musim kemarau', 'kurang dari 50 mm, 3 dasarian berturut-turut', 1, C.clay));
    }
  });
}
// ---------------------------------------------------------------- rainfall category gauge
function sSifat(ctx, t) {
  scene(ctx, t, 'sifat', '#f2efe8', () => {
    const cx = 720, cy = 740, R = 340; const a = (p) => Math.PI + (Math.min(200, p) / 200) * Math.PI;
    const zone = (p0, p1, col, lab, t0) => { const k = ap(t, t0, 0.6); if (k <= 0) return; ctx.strokeStyle = col; ctx.lineWidth = 70; ctx.beginPath(); ctx.arc(cx, cy, R, a(p0), a(p0 + (p1 - p0) * k)); ctx.stroke(); const m = a((p0 + p1) / 2); if (k > 0.8) { const lp = p0 === 0 ? [cx - R, cy + 80] : p0 === 85 ? [cx, cy - R - 70] : [cx + R, cy + 80]; text(ctx, lab, lp[0], lp[1], fU(30, 800), col, 'center'); } };
    zone(0, 85, '#c9a46a', 'bawah normal < 85%', u(17)); zone(85, 115, GREEN, 'normal 85–115%', u(16)); zone(115, 200, BLUE, 'atas normal > 115%', u(15));
    [85, 115].forEach((p) => { if (t > u(16)) text(ctx, `${p}%`, cx + Math.cos(a(p)) * (R - 80), cy + Math.sin(a(p)) * (R - 80), fU(24, 800), C.ink, 'center'); });
    const pk = ap(t, u(19), 1.5, E.outBack || E.outCubic); const p = lerp(100, 70, pk); const ang = a(p); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (R - 40), cy + Math.sin(ang) * (R - 40)); ctx.stroke(); circle(ctx, cx, cy, 20); ctx.fillStyle = C.ink; ctx.fill();
    show_(ctx, t, u(14), u(15), () => tag(ctx, cx, 220, 'sifat hujan', 'dibanding normal = rata-rata 30 tahun', 1, C.forest));
    // example bars
    show_(ctx, t, u(18), 1e9, () => { const x = 1300, y0 = 860, sc = 1.4; ctx.fillStyle = '#bfd3dd'; ctx.fillRect(x, y0 - 300 * sc, 160, 300 * sc); text(ctx, 'normal 300', x + 80, y0 + 40, fU(28, 800), C.ink, 'center'); const k = ap(t, u(18) + 1, 1); ctx.fillStyle = '#c9a46a'; ctx.fillRect(x + 220, y0 - 210 * sc * k, 160, 210 * sc * k); text(ctx, 'Januari 210', x + 300, y0 + 40, fU(28, 800), C.ink, 'center'); });
    show_(ctx, t, u(19), 1e9, () => pill(ctx, '210 ÷ 300 = 70% → bawah normal'.replace('÷', '/'), 1480, 260, fU(32, 800), '#a8803f', C.cream, 20, 58, 'center'));
    show_(ctx, t, u(20), 1e9, () => { const x = 1300, y0 = 860, sc = 1.4; arrowLine(ctx, x + 400, y0 - 300 * sc, x + 400, y0 - 210 * sc, RED, 6, 20); pill(ctx, 'anomali -90 mm', x + 400, y0 - 300 * sc - 40, fU(30, 800), RED, C.cream, 18, 54, 'center'); });
  });
}
// ---------------------------------------------------------------- consecutive dry days
function sHth(ctx, t) {
  scene(ctx, t, 'hth', '#f6ecdc', () => {
    const L = [['1–5', 'sangat pendek'], ['6–10', 'pendek'], ['11–20', 'menengah'], ['21–30', 'panjang'], ['31–60', 'sangat panjang'], ['> 60', 'kekeringan ekstrem']];
    const t0 = u(22), t1 = u(23) - 1;
    L.forEach(([d, s], i) => { const k = sp(t, lerp(t0, t1, i / 6), SPRING.bouncy); if (k <= 0) return; const x = 230 + i * 292, h = 120 + i * 90; ctx.save(); ctx.translate(x, 900); ctx.scale(1, k); ctx.fillStyle = mix('#f2d27a', '#8b2a1c', i / 5); ctx.fillRect(-120, -h, 240, h); ctx.restore(); if (k > 0.6) { text(ctx, d, x, 900 - h - 60, fU(40, 800), C.ink, 'center'); text(ctx, 'hari', x, 900 - h - 22, fU(24, 700), C.gray, 'center'); text(ctx, s, x, 950, fU(26, 800), mix('#a8803f', '#8b2a1c', i / 5), 'center'); } });
    sun(ctx, 1700, 170, 60, t);
    show_(ctx, t, u(21), 1e9, () => tag(ctx, 700, 170, 'hari tanpa hujan berturut-turut', 'HTH · consecutive dry days', 1, C.clayD));
  });
}
// ---------------------------------------------------------------- SPI scale
function sSpi(ctx, t) {
  scene(ctx, t, 'spi', '#f2efe8', () => {
    const x0 = 210, x1 = 1710, y = 620; const X = (v) => lerp(x0, x1, (v + 3) / 6);
    for (let i = 0; i < 60; i++) { const v = -3 + i / 10; ctx.fillStyle = v < 0 ? mix('#f2e3c0', '#8b2a1c', Math.min(1, -v / 2.5)) : mix('#e3f0e6', '#1f5f8f', Math.min(1, v / 2.5)); ctx.fillRect(X(v), y - 60, (x1 - x0) / 60 + 1, 120); }
    [-3, -2, -1, 0, 1, 2, 3].forEach((v) => text(ctx, `${v > 0 ? '+' : ''}${v}`, X(v), y + 110, fU(32, 800), C.ink, 'center'));
    const n = t < u(25) ? 1.2 : t < u(26) ? lerp(1.2, 0, ap(t, u(25), 1)) : t < u(27) ? lerp(0, -1.2, ap(t, u(26), 1)) : lerp(-1.2, -2.3, ap(t, u(27), 1));
    poly(ctx, [[X(n), y - 80], [X(n) - 24, y - 130], [X(n) + 24, y - 130]]); ctx.fillStyle = C.ink; ctx.fill();
    show_(ctx, t, u(24), 1e9, () => tag(ctx, W / 2, 200, 'SPI', 'Standardized Precipitation Index', 1, C.forest));
    show_(ctx, t, u(25), 1e9, () => pill(ctx, '0 = normal', X(0), y + 190, fU(30, 800), C.forest, C.cream, 18, 54, 'center'));
    show_(ctx, t, u(26), 1e9, () => pill(ctx, 'makin negatif = makin kering', X(-1.2), y - 190, fU(30, 800), '#a8803f', C.cream, 18, 54, 'center'));
    show_(ctx, t, u(27), 1e9, () => pill(ctx, '≤ -2: amat sangat kering'.replace('≤', 'di bawah'), X(-2.3), y + 190, fU(30, 800), '#8b2a1c', C.cream, 18, 54, 'center'));
    show_(ctx, t, u(23), u(24), () => text(ctx, 'indeks kekeringan', W / 2, 300, fD(80), C.forest, 'center'));
  });
}
// ---------------------------------------------------------------- trend
function sTren(ctx, t) {
  scene(ctx, t, 'tren', '#f2efe8', () => {
    const x0 = 200, y0 = 860, w = 1520, n = 45; const v = (i) => 0.4 + i * 0.022 + (hash01(i, 21) - 0.5) * 0.5;
    const k = ap(t, u(28) + 0.3, 3, E.linear);
    ctx.strokeStyle = C.gray; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0 - 560); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke();
    for (let i = 0; i < n * k; i++) { const h = v(i) * 300; const hl = t > u(29) && i === 31; ctx.fillStyle = hl ? C.clay : mix('#9fd4f5', '#c8553d', i / n); ctx.fillRect(x0 + i * w / n + 4, y0 - h, w / n - 8, h); }
    text(ctx, '1980', x0, y0 + 40, fU(26, 800), C.gray, 'center'); text(ctx, '2024', x0 + w, y0 + 40, fU(26, 800), C.gray, 'center'); text(ctx, 'suhu rata-rata Indonesia (ilustrasi)', x0 + 10, y0 - 580, fU(26, 800), C.gray, 'left');
    show_(ctx, t, u(29), 1e9, () => { const x = x0 + 31.5 * w / n; pill(ctx, 'satu tahun ≠ perubahan iklim'.replace('≠', 'bukan bukti'), x, y0 - v(31) * 300 - 60, fU(28, 800), C.clay, C.cream, 18, 52, 'center'); });
    show_(ctx, t, u(30), 1e9, () => { const p = ap(t, u(30), 1.5); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x0, y0 - v(0) * 300 + 40); ctx.lineTo(lerp(x0, x0 + w, p), y0 - (0.4 + p * n * 0.022) * 300); ctx.stroke(); tag(ctx, 1280, 200, 'tren puluhan tahun', 'trend', 1, C.forest); });
  });
}

run({
  DUR, no: 27, code: 'B01-27', chip: 'BAB 1 · IKLIM · OSN GEOGRAFI 2027', title: 'Membaca Data Iklim BMKG', sub: 'zona musim, dasarian, sifat hujan, dan SPI',
  lt: 'OSNGEO.id  ·  Bab 1 Iklim  ·  Tahap 7: Terapan dan Data', next: 'Latihan soal Bab 1 di OSNGEO.id',
  badge: true, noCaps: true, cam: true,
  SCN: [['hook', 0], ['zom', 3], ['dasarian', 6], ['awal', 8], ['sifat', 13], ['hth', 21], ['spi', 23], ['tren', 28], ['soal', 31], ['jebakan', 36], ['ringkas', 41], ['outro', 43]],
  TERMS: [
    ['Zona Musim (ZOM)', 'seasonal zone', '', 4], ['Dasarian', '10-day period', '', 6], ['Awal musim', 'season onset', '', 9], ['Sifat hujan', 'rainfall category', '', 14],
    ['Anomali', 'anomaly', '', 20], ['Hari tanpa hujan', 'consecutive dry days', '', 21], ['SPI', 'Standardized Precipitation Index', '', 24], ['Tren', 'trend', '', 30],
  ],
  hook: { cards: [], punch: [2, ''] },
  soal: {
    q: 'Curah hujan dasarian suatu ZOM: Okt I 30 mm, Okt II 55 mm, Okt III 40 mm, Nov I 60 mm, Nov II 70 mm, Nov III 85 mm. Menurut kriteria BMKG, awal musim hujan jatuh pada …',
    opts: ['Oktober dasarian I', 'Oktober dasarian II', 'November dasarian I', 'November dasarian II', 'November dasarian III'], ans: 2, optFs: 26,
    ansT: () => tw('jawabannya', u(35) - 0.3),
    steps: () => [[u(32), 'Okt II 55, tapi Okt III 40', C.cream, 38], [tw('syarat', u(32)), 'belum memenuhi syarat', C.amber, 40], [u(33), 'Nov I 60, 70, 85', C.cream, 40], [u(34), 'awal musim hujan: Nov I', C.amber, 44]],
  },
  jebakan: {
    title: 'Dua jebakan',
    items: () => [[u(37), 'Satu dasarian basah = musim hujan', 'Syarat: tiga dasarian berturut-turut', u(38)],
      [u(39), 'Bawah normal = kemarau', 'Dibanding normal daerah itu sendiri', u(40)]],
  },
  ringkas: {
    items: () => [[tw('zona', u(42)), 'Zona musim (ZOM) dan dasarian'], [tw('tiga', u(42)), 'Awal musim: 3 dasarian berturut-turut'], [tw('normal', u(42)), 'Sifat hujan: dibanding normal 30 tahun'], [tw('SPI', u(42)), 'Kekeringan: hari tanpa hujan dan SPI']],
  },
  scenes: { hook: sHook, zom: sZom, dasarian: sDasarian, awal: sAwal, sifat: sSifat, hth: sHth, spi: sSpi, tren: sTren },
  async init() {
    const W50 = await fetch('assets/world50.json').then((r) => r.json());
    JAVA = G.subset(W50, [102, 118, -12, -3]);
  },
});
