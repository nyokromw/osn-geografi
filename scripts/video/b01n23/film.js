// B01-23 · Kebijakan Iklim · OSNGEO.id — pure function of time (seconds).
import * as M from './lib/motion.js';
import { C, fD, fU, tw, U_, sp, ap, poly, circle, card, arrowLine, pill, cloud, sun, check, cross } from './lib/common.js';
import { run, SC, scene } from './lib/kit.js';
import { tag, bigNum, thermo } from './lib/gumpal.js';
import * as G from './lib/geo.js';
const { W, H, E, lerp, clamp, SPRING, text, rrect, hash01, mix } = M;
const DUR = 253.6;
const u = (i) => U_(i).v0;
let W110 = null, IND = null, GLB = null;
const show_ = (ctx, t, a, b, fn) => { const k = ap(t, a, 0.4) * (1 - ap(t, b - 0.3, 0.3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };
const BLUE = '#2a6fb0';

function smoke(ctx, x, y, h, t, col = 'rgba(90,90,90,0.55)', seed = 1) { for (let i = 0; i < 8; i++) { const f = i / 7; const r = 14 + f * h * 0.18; const xx = x + Math.sin(t * 1.3 + i + seed) * 10 * f + f * 30; circle(ctx, xx, y - f * h, r); ctx.fillStyle = col; ctx.fill(); } }
function yearBadge(ctx, t, t0, y) { const k = sp(t, t0, SPRING.bouncy); if (k <= 0) return; ctx.save(); ctx.translate(W - 230, 240); ctx.scale(k, k); circle(ctx, 0, 0, 110); ctx.fillStyle = C.forest; ctx.fill(); text(ctx, String(y), 0, 26, fD(74), C.cream, 'center'); ctx.restore(); }
// round table with seats; lit(i) -> 0..1
function table(ctx, cx, cy, rx, ry, n, lit, t, labels = null) {
  const seats = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; seats.push([a, cx + Math.cos(a) * (rx + 70), cy + Math.sin(a) * (ry + 46), i]); }
  const draw = (s) => { const [a, x, y, i] = s; const k = lit(i); circle(ctx, x, y, 34); ctx.fillStyle = mix('#7d8a86', C.amber, k); ctx.fill(); if (k > 0.05) { const g = ctx.createRadialGradient(x, y, 20, x, y, 80); g.addColorStop(0, `rgba(242,177,58,${0.4 * k})`); g.addColorStop(1, 'rgba(242,177,58,0)'); ctx.fillStyle = g; circle(ctx, x, y, 80); ctx.fill(); } if (labels && labels[i]) text(ctx, labels[i], x, y + (Math.sin(a) > 0 ? 70 : -48), fU(22, 800), C.ink, 'center'); };
  seats.filter((s) => Math.sin(s[0]) < 0).forEach(draw);
  ctx.fillStyle = '#8a5a3a'; ctx.beginPath(); ctx.ellipse(cx, cy + 26, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#b07a4f'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  seats.filter((s) => Math.sin(s[0]) >= 0).forEach(draw);
}
const NAMES = ['AS', 'Jepang', 'Jerman', 'Inggris', 'Prancis', 'Kanada', 'Indonesia', 'India', 'Tiongkok', 'Brasil', 'Afrika S.', 'Meksiko'];
const DEV = [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0];

// ---------------------------------------------------------------- hook: emitters
function sHook(ctx, t) {
  scene(ctx, t, 'hook', '#cfe3ef', () => {
    const pr = G.mapProj({ x: 0, y: 40, w: W, h: H }, [-170, 170, -50, 78]); G.drawMap(ctx, W110, pr, { t, depth: 5 });
    const E1 = [[-98, 40, 'AS', 1], [10, 50, 'Eropa', 1], [138, 37, 'Jepang', 1]], E2 = [[105, 33, 'Tiongkok', 0], [78, 22, 'India', 0], [115, -2, 'Indonesia', 0], [-50, -10, 'Brasil', 0]];
    const k0 = ap(t, u(0), 2); E1.forEach(([lo, la, n], i) => { const p = pr(lo, la); smoke(ctx, p[0], p[1], 260 * k0, t, 'rgba(70,70,70,0.5)', i); show_(ctx, t, u(1), 1e9, () => pill(ctx, n + ': sejak revolusi industri', p[0], p[1] + 40, fU(22, 800), C.ink, C.cream, 12, 40, 'center')); });
    const k1 = ap(t, tw('tumbuh', u(1)) - 0.4, 2.5); E2.forEach(([lo, la, n], i) => { const p = pr(lo, la); smoke(ctx, p[0], p[1], 220 * k1, t, 'rgba(130,110,90,0.45)', i + 5); if (k1 > 0.2) pill(ctx, n, p[0], p[1] + 40, fU(22, 800), C.clay, C.cream, 12, 40, 'center'); });
    show_(ctx, t, u(0) + 1, u(2), () => pill(ctx, 'siapa yang harus mengurangi emisi?', W / 2, 990, fU(44, 800), C.forest, C.cream, 30, 80, 'center'));
    show_(ctx, t, u(2), 1e9, () => pill(ctx, 'diperdebatkan lebih dari 30 tahun', W / 2, 990, fU(44, 800), C.clay, C.cream, 30, 80, 'center'));
  });
}
// ---------------------------------------------------------------- IPCC
function sIpcc(ctx, t) {
  scene(ctx, t, 'ipcc', '#f2efe8', () => {
    yearBadge(ctx, t, u(4), 1988);
    const m = ap(t, tw('IPCC', u(4)), 1.5, E.inOutCubic);
    [['WMO', -1], ['UNEP', 1]].forEach(([n, s]) => { const x = W / 2 + s * lerp(320, 0, m), y = 470; ctx.globalAlpha = 1 - m * 0.9; circle(ctx, x, y, 120); ctx.fillStyle = s < 0 ? BLUE : C.forestL; ctx.fill(); text(ctx, n, x, y + 18, fU(48, 800), C.cream, 'center'); ctx.globalAlpha = 1; });
    if (m > 0) { const k = sp(t, tw('IPCC', u(4)) + 1.2, SPRING.bouncy); ctx.save(); ctx.translate(W / 2, 470); ctx.scale(k, k); circle(ctx, 0, 0, 150); ctx.fillStyle = C.forest; ctx.fill(); text(ctx, 'IPCC', 0, 22, fU(64, 800), C.cream, 'center'); ctx.restore(); }
    show_(ctx, t, u(4) + 1.2, 1e9, () => text(ctx, 'dua lembaga PBB', W / 2, 260, fU(34, 800), C.gray, 'center'));
    show_(ctx, t, u(5), u(6), () => { [['meneliti sendiri', 560], ['membuat kebijakan', 1360]].forEach(([s, x]) => { pill(ctx, s, x, 780, fU(36, 800), C.cream, C.ink, 26, 66, 'center'); cross(ctx, x - 200, 780, 26, C.clay, 8); }); });
    // papers fly into report
    const pk = ap(t, u(6), 3, E.inOutCubic); if (pk > 0 && t < u(8)) { for (let i = 0; i < 24; i++) { const sx = hash01(i, 2) * W, sy = 650 + hash01(i, 3) * 400; const x = lerp(sx, W / 2, pk), y = lerp(sy, 830, pk); ctx.save(); ctx.translate(x, y); ctx.rotate((1 - pk) * (hash01(i, 4) - 0.5) * 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(-36, -46, 72, 92); ctx.strokeStyle = '#c9c2b3'; ctx.lineWidth = 2; ctx.strokeRect(-36, -46, 72, 92); ctx.restore(); } if (pk > 0.9) { rrect(ctx, W / 2 - 150, 720, 300, 220, 14); ctx.fillStyle = C.forest; ctx.fill(); text(ctx, 'Assessment', W / 2, 810, fU(34, 800), C.cream, 'center'); text(ctx, 'Report', W / 2, 856, fU(34, 800), C.cream, 'center'); } }
    show_(ctx, t, u(7), 1e9, () => { pill(ctx, 'AR6 · 2021–2023', 520, 830, fU(36, 800), C.clay, C.cream, 22, 64, 'center'); pill(ctx, 'pemanasan oleh aktivitas manusia', 1420, 830, fU(32, 800), C.forest, C.cream, 22, 64, 'center'); });
    show_(ctx, t, u(3), u(4), () => text(ctx, 'semua berawal dari ilmu', W / 2, 820, fD(80), C.forest, 'center'));
  });
}
// ---------------------------------------------------------------- Rio / UNFCCC / COP
function sUnfccc(ctx, t) {
  scene(ctx, t, 'unfccc', '#f2efe8', () => {
    yearBadge(ctx, t, u(9), 1992);
    table(ctx, W / 2, 640, 420, 150, 12, (i) => ap(t, u(9) + 0.5 + i * 0.12, 0.4), t);
    const g = G.globeProj(110 + t * 12, 10, 110, W / 2, 520); G.drawGlobe(ctx, GLB, g, { glow: false });
    show_(ctx, t, u(9) + 0.5, 1e9, () => pill(ctx, 'KTT Bumi · Rio de Janeiro', W / 2, 200, fU(34, 800), C.forest, C.cream, 22, 62, 'center'));
    show_(ctx, t, tw('UNFCCC', u(9)), 1e9, () => tag(ctx, 420, 120, 'UNFCCC', 'UN Framework Convention on Climate Change', 1, BLUE));
    show_(ctx, t, u(10), 1e9, () => { const n = 1 + Math.floor(clamp((t - u(10) - 1.5) / 5) * 27); rrect(ctx, 1200, 900, 400, 120, 24); ctx.fillStyle = C.forest; ctx.fill(); text(ctx, `COP ${n}`, 1400, 980, fD(70), C.cream, 'center'); text(ctx, 'setiap tahun', 1630, 975, fU(30, 800), C.forest, 'left'); });
  });
}
// ---------------------------------------------------------------- Kyoto
function sKyoto(ctx, t) {
  scene(ctx, t, 'kyoto', '#f2efe8', () => {
    yearBadge(ctx, t, u(11), 1997);
    const lit = (i) => DEV[i] ? ap(t, u(12) + i * 0.15, 0.4) : 0;
    table(ctx, 700, 560, 380, 140, 12, lit, t, NAMES);
    show_(ctx, t, u(11) + 0.5, 1e9, () => tag(ctx, 420, 120, 'Protokol Kyoto · COP 3', 'Kyoto Protocol', 1, C.forest));
    show_(ctx, t, u(12), 1e9, () => { // target chart
      const x0 = 1300, y0 = 760; rrect(ctx, x0 - 40, y0 - 380, 580, 470, 24); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
      text(ctx, 'negara maju (Annex I)', x0 + 250, y0 - 330, fU(28, 800), C.ink, 'center');
      ctx.fillStyle = C.gray; ctx.fillRect(x0 + 40, y0 - 260, 160, 260); text(ctx, '1990', x0 + 120, y0 + 40, fU(26, 800), C.ink, 'center');
      const k = ap(t, tw('lima', u(12)), 1.2); ctx.fillStyle = C.forestL; ctx.fillRect(x0 + 290, y0 - 260 * (1 - 0.05 * k * 3), 160, 260 * (1 - 0.05 * k * 3)); text(ctx, '2008–2012', x0 + 370, y0 + 40, fU(26, 800), C.ink, 'center');
      if (k > 0) pill(ctx, '-5%', x0 + 370, y0 - 300, fU(34, 800), C.clay, C.cream, 18, 56, 'center');
    });
    show_(ctx, t, u(13), 1e9, () => { pill(ctx, 'Indonesia: tanpa target wajib', 700, 930, fU(30, 800), C.gray, C.cream, 18, 56, 'center'); });
    show_(ctx, t, u(14), 1e9, () => { rrect(ctx, 80, 230, 560, 150, 20); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(); text(ctx, 'mekanisme pasar:', 360, 280, fU(26, 800), C.gray, 'center'); text(ctx, 'CDM · perdagangan emisi', 360, 335, fU(32, 800), C.forest, 'center'); });
  });
}
// ---------------------------------------------------------------- Paris
function sParis(ctx, t) {
  scene(ctx, t, 'paris', '#f2efe8', () => {
    if (t < u(16) - 0.3) { // developing emissions growing
      const x0 = 360, y0 = 880, w = 1200, h = 560; ctx.strokeStyle = C.gray; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0 - h); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke();
      const k = ap(t, u(15), 2.4, E.linear); const line = (f, col) => { ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i <= 40 * k; i++) { const s = i / 40; const x = x0 + s * w, y = y0 - f(s) * h; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
      line((s) => 0.45 + 0.1 * Math.sin(s * 3) - 0.1 * s, C.forest); line((s) => 0.1 + 0.75 * s * s, C.clay);
      text(ctx, '1990', x0, y0 + 40, fU(26, 800), C.gray, 'center'); text(ctx, '2015', x0 + w, y0 + 40, fU(26, 800), C.gray, 'center');
      if (k > 0.6) { pill(ctx, 'negara berkembang: terus naik', x0 + w - 200, y0 - h - 10, fU(28, 800), C.clay, C.cream, 18, 52, 'center'); pill(ctx, 'negara maju', x0 + w - 80, y0 - 0.36 * h + 50, fU(26, 800), C.forest, C.cream, 16, 48, 'center'); }
      return;
    }
    yearBadge(ctx, t, u(16), 2015);
    table(ctx, 700, 520, 380, 140, 12, (i) => ap(t, u(18) + i * 0.08, 0.4), t, NAMES);
    show_(ctx, t, u(16), 1e9, () => tag(ctx, 420, 120, 'Persetujuan Paris · COP 21', 'Paris Agreement', 1, BLUE));
    show_(ctx, t, u(18), u(20), () => pill(ctx, 'kini semua negara ikut', 700, 860, fU(36, 800), C.amber, C.ink, 22, 64, 'center'));
    show_(ctx, t, u(19), 1e9, () => { const x = 1700, y = 860; thermo(ctx, x, y, 480, lerp(0.2, 0.62, ap(t, u(19), 2)), C.clay, ''); const ly = (v) => y - 480 * v; [[0.7, 'jauh di bawah 2 °C', C.clay], [0.55, 'upaya 1,5 °C', C.amber]].forEach(([v, s, c]) => { ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(x - 90, ly(v)); ctx.lineTo(x + 90, ly(v)); ctx.stroke(); ctx.setLineDash([]); ctx.font = fU(26, 800); const wd = ctx.measureText(s).width + 32; pill(ctx, s, x - 100 - wd, ly(v), fU(26, 800), c, c === C.amber ? C.ink : C.cream, 16, 48); }); text(ctx, 'dibanding praindustri', x, y + 70, fU(24, 700), C.gray, 'center'); });
    show_(ctx, t, u(20), 1e9, () => { ['Indonesia', 'India', 'Jepang', 'Brasil'].forEach((n, i) => { const k = sp(t, u(20) + 1 + i * 0.3, SPRING.bouncy); if (k <= 0) return; ctx.save(); ctx.translate(780 + i * 235, 950); ctx.scale(k, k); ctx.rotate((i - 1.5) * 0.04); rrect(ctx, -110, -70, 220, 140, 12); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = C.forest; ctx.lineWidth = 3; ctx.stroke(); text(ctx, 'NDC', 0, -12, fU(40, 800), C.forest, 'center'); text(ctx, n, 0, 36, fU(24, 800), C.gray, 'center'); ctx.restore(); }); });
    show_(ctx, t, u(21), 1e9, () => { const x = 1250, y = 220; circle(ctx, x, y, 80); ctx.fillStyle = C.forest; ctx.fill(); const a = (t - u(21)) * 1.4; ctx.strokeStyle = C.amber; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - 1.57) * 60, y + Math.sin(a - 1.57) * 60); ctx.stroke(); text(ctx, 'tiap 5 tahun', x, y + 120, fU(26, 800), C.forest, 'center'); pill(ctx, 'global stocktake', x, y + 165, fU(26, 800), C.amber, C.ink, 16, 48, 'center'); });
  });
}
// ---------------------------------------------------------------- Indonesia
function sIndo(ctx, t) {
  scene(ctx, t, 'indo', '#cfe3ef', () => {
    const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, [94, 142, -16, -16 + 48 * H / W]); G.drawMap(ctx, IND, pr, { t, depth: 8 });
    ctx.fillStyle = 'rgba(242,239,232,0.55)'; ctx.fillRect(0, 0, W, H);
    show_(ctx, t, u(22), u(23), () => { rrect(ctx, W / 2 - 420, 430, 840, 200, 24); ctx.fillStyle = C.forest; ctx.fill(); text(ctx, 'UU No. 16 Tahun 2016', W / 2, 515, fD(64), C.cream, 'center'); text(ctx, 'ratifikasi Persetujuan Paris', W / 2, 580, fU(30, 700), C.amber, 'center'); });
    show_(ctx, t, u(23), u(24), () => { // BAU vs targets
      const x0 = 460, y0 = 900, bw = 220; const k = ap(t, u(23) + 1, 2);
      const bars = [['BAU 2030', 1, C.gray, ''], ['usaha sendiri', 1 - 0.3189 * k, C.forestL, '-31,89%'], ['+ dukungan internasional', 1 - 0.432 * k, BLUE, '-43,20%']];
      bars.forEach(([n, v, col, lab], i) => { const x = x0 + i * 380, h = 520 * v; ctx.fillStyle = col; ctx.fillRect(x, y0 - h, bw, h); text(ctx, n, x + bw / 2, y0 + 44, fU(28, 800), C.ink, 'center'); if (lab && k > 0.5) pill(ctx, lab, x + bw / 2, y0 - h - 40, fU(34, 800), col, C.cream, 18, 58, 'center'); });
      text(ctx, 'Enhanced NDC 2022 · target 2030', W / 2, 220, fD(64), C.forest, 'center');
    });
    show_(ctx, t, u(24), u(26), () => { // forest absorbing CO2
      for (let i = 0; i < 14; i++) { const x = 300 + i * 100 + (i % 2) * 30, y = 820 + (i % 3) * 30; ctx.fillStyle = '#6b4a2e'; ctx.fillRect(x - 6, y, 12, 50); circle(ctx, x, y - 10, 46); ctx.fillStyle = mix(C.forestL, C.forest, (i % 3) / 3); ctx.fill(); }
      for (let i = 0; i < 10; i++) { const ph = (t * 0.4 + i / 10) % 1; const x = 320 + i * 140; ctx.globalAlpha = Math.sin(ph * Math.PI); pill(ctx, 'CO2', x, lerp(400, 760, ph), fU(24, 800), C.gray, C.cream, 12, 40, 'center'); arrowLine(ctx, x, lerp(430, 790, ph), x, lerp(470, 830, ph), C.gray, 4, 12); ctx.globalAlpha = 1; }
      text(ctx, 'hutan & lahan: serap > lepas (2030)', W / 2, 260, fD(64), C.forest, 'center');
    });
    show_(ctx, t, u(25), u(26), () => tag(ctx, W / 2, 340, 'FOLU Net Sink 2030', 'Forestry and Other Land Use', 1, C.forest));
    show_(ctx, t, u(26), 1e9, () => { const y = 640; ctx.strokeStyle = C.forest; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(260, y); ctx.lineTo(1660, y); ctx.stroke(); [[2016, 'ratifikasi'], [2030, 'NDC + FOLU Net Sink'], [2060, 'net zero emission']].forEach(([yr, s], i) => { const x = 260 + (yr - 2016) / 44 * 1400; const k = sp(t, u(26) + 0.4 + i * 0.4, SPRING.bouncy); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, 26); ctx.fillStyle = i === 2 ? C.clay : C.forest; ctx.fill(); text(ctx, String(yr), 0, -50, fU(40, 800), C.ink, 'center'); text(ctx, s, 0, 70, fU(28, 800), i === 2 ? C.clay : C.forest, 'center'); ctx.restore(); }); text(ctx, '(atau lebih cepat)', 260 + 1400, y + 112, fU(24, 700), C.gray, 'center'); });
  });
}
// ---------------------------------------------------------------- Nilai Ekonomi Karbon
function sNek(ctx, t) {
  scene(ctx, t, 'nek', '#f2efe8', () => {
    const k = sp(t, u(27), SPRING.bouncy); if (k > 0) { ctx.save(); ctx.translate(W / 2, t < u(28) ? 520 : 330); ctx.scale(k * (t < u(28) ? 1 : 0.7), k * (t < u(28) ? 1 : 0.7)); cloud(ctx, 0, 0, 2.4, '#9aa3a8'); text(ctx, 'CO2', 0, 20, fU(64, 800), C.cream, 'center'); ctx.rotate(0.2); rrect(ctx, 150, -60, 200, 100, 16); ctx.fillStyle = C.amber; ctx.fill(); text(ctx, 'Rp/ton', 250, 4, fU(36, 800), C.ink, 'center'); ctx.restore(); }
    show_(ctx, t, u(27), u(28), () => text(ctx, 'karbon diberi harga', W / 2, 900, fD(80), C.forest, 'center'));
    show_(ctx, t, u(28), 1e9, () => { pill(ctx, 'Perpres No. 98 Tahun 2021 · Nilai Ekonomi Karbon', W / 2, 130, fU(32, 800), C.forest, C.cream, 22, 60, 'center');
      [['perdagangan karbon', 'jual-beli kredit/izin emisi'], ['pungutan atas karbon', 'contoh: pajak karbon'], ['pembayaran berbasis hasil', 'result-based payment']].forEach(([a, b], i) => { const kk = sp(t, tw(a.split(' ')[0], u(28)) - 0.1, SPRING.bouncy); if (kk <= 0) return; ctx.save(); ctx.translate(420 + i * 540, 720); ctx.scale(kk, kk); rrect(ctx, -230, -120, 460, 240, 24); ctx.fillStyle = [C.forest, C.clay, BLUE][i]; ctx.fill(); text(ctx, a, 0, -10, fU(34, 800), C.cream, 'center'); text(ctx, b, 0, 44, fU(26, 600), 'rgba(255,255,255,0.8)', 'center'); ctx.restore(); }); });
    show_(ctx, t, u(29), 1e9, () => { rrect(ctx, W / 2 - 400, 900, 800, 120, 20); ctx.fillStyle = '#1b2a26'; ctx.fill(); ctx.save(); rrect(ctx, W / 2 - 400, 900, 800, 120, 20); ctx.clip(); const s = 'BURSA KARBON INDONESIA · sejak 2023 · IDXCarbon · '; ctx.font = fU(40, 800); const w = ctx.measureText(s).width; for (let x = -((t * 120) % w); x < 800; x += w) text(ctx, s, W / 2 - 400 + x, 975, fU(40, 800), C.amber, 'left'); ctx.restore(); });
  });
}

run({
  DUR, no: 23, code: 'B01-23', chip: 'BAB 1 · IKLIM · OSN GEOGRAFI 2027', title: 'Kebijakan Iklim', sub: 'IPCC, Kyoto, Paris, NDC Indonesia, dan nilai ekonomi karbon',
  lt: 'OSNGEO.id  ·  Bab 1 Iklim  ·  Tahap 6: Perubahan Iklim', next: 'B01-24 · Paleoklimat dan Siklus Milankovitch',
  badge: true, noCaps: true, cam: true,
  SCN: [['hook', 0], ['ipcc', 3], ['unfccc', 8], ['kyoto', 11], ['paris', 15], ['indo', 22], ['nek', 27], ['soal', 30], ['jebakan', 34], ['ringkas', 38], ['outro', 40]],
  TERMS: [
    ['IPCC', 'Intergovernmental Panel on Climate Change', '', 4], ['Laporan penilaian', 'assessment report', '', 6], ['Konferensi Para Pihak', 'Conference of the Parties (COP)', '', 10],
    ['Negara Annex I', 'Annex I countries', '', 12], ['Mekanisme Pembangunan Bersih', 'Clean Development Mechanism', '', 14], ['Persetujuan Paris', 'Paris Agreement', '', 16],
    ['NDC', 'Nationally Determined Contribution', '', 20], ['Global stocktake', 'global stocktake', '', 21], ['FOLU Net Sink', 'Forestry and Other Land Use', '', 25],
    ['Emisi nol bersih', 'net zero emission', '', 26], ['Nilai Ekonomi Karbon', 'carbon pricing', '', 28],
  ],
  hook: { cards: [], punch: [2, ''] },
  soal: {
    q: 'Perbedaan mendasar antara Protokol Kyoto dan Persetujuan Paris adalah …',
    opts: ['Kyoto: semua negara; Paris: negara maju', 'Kyoto: negara maju; Paris: semua (NDC)', 'Kyoto 1,5 °C; Paris 3 °C', 'Kyoto oleh IPCC; Paris oleh WMO', 'Kyoto tanpa pasar karbon'], ans: 1, optFs: 20,
    ansT: () => tw('jawabannya', u(33) - 0.3),
    steps: () => [[u(31), 'Kyoto: wajib negara maju', C.cream, 40], [u(32), 'Paris: semua negara', C.amber, 44], [tw('NDC', u(32)), 'target sendiri = NDC', C.cream, 40]],
  },
  jebakan: {
    title: 'Dua jebakan',
    items: () => [[u(35), 'IPCC membuat kebijakan dan target emisi', 'IPCC lembaga ilmiah: merangkum penelitian', u(36)],
      [u(37), 'NDC dibagikan/diwajibkan oleh PBB', 'NDC ditetapkan sendiri oleh tiap negara', tw('bukan', u(37))]],
  },
  ringkas: {
    items: () => [[tw('IPCC', u(39)), 'IPCC merangkum ilmu; UNFCCC wadah runding'], [tw('Kyoto', u(39)), 'Kyoto: target wajib hanya negara maju'], [tw('Paris', u(39)), 'Paris: semua negara lewat NDC'], [tw('karbon', u(39)), 'Indonesia: nilai ekonomi karbon']],
  },
  scenes: { hook: sHook, ipcc: sIpcc, unfccc: sUnfccc, kyoto: sKyoto, paris: sParis, indo: sIndo, nek: sNek },
  async init() {
    W110 = await fetch('assets/world110.json').then((r) => r.json()); GLB = W110.filter((r) => Math.max(...r.map((q) => q[1])) > -60);
    const W50 = await fetch('assets/world50.json').then((r) => r.json());
    IND = G.subset(W50, [90, 146, -20, 12]);
  },
});
