// B03-02 · Umur Cadangan dan Puncak Hubbert · OSNGEO.id — Bab 3 (kit4): Duri oilfield 3-D + live charts (R/P tank, Hubbert, Indonesia crossover, US shale).
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, cam2, flow, drawOn, pop, tag, topo, leader } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 260.6;
const ACC = '#9A4B2A', GRN = '#2E8A5C', BLU = '#1F7FA8', RED = '#C8452B', OIL = '#2B2118';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// data (simplified): Indonesia oil production & consumption, million barrels/day
const IP = [[1965, 0.48], [1970, 0.85], [1974, 1.37], [1977, 1.68], [1980, 1.58], [1985, 1.32], [1990, 1.46], [1991, 1.6], [1995, 1.58], [2000, 1.43], [2004, 1.1], [2008, 1.0], [2010, 0.95], [2015, 0.79], [2020, 0.71], [2023, 0.6]];
const IC = [[1965, 0.12], [1970, 0.14], [1975, 0.25], [1980, 0.42], [1985, 0.48], [1990, 0.65], [1995, 0.85], [2000, 1.13], [2004, 1.25], [2008, 1.27], [2010, 1.4], [2015, 1.6], [2020, 1.45], [2023, 1.6]];
const US = [[1950, 5.4], [1955, 6.8], [1960, 7.0], [1965, 7.8], [1970, 9.6], [1975, 8.4], [1980, 8.6], [1985, 9.0], [1990, 7.4], [1995, 6.6], [2000, 5.8], [2005, 5.2], [2008, 5.0], [2010, 5.5], [2012, 6.5], [2014, 8.8], [2015, 9.4], [2017, 9.4], [2019, 12.3], [2020, 11.3], [2023, 12.9]];
const interp = (A, x) => { if (x <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (x <= A[i][0]) return lerp(A[i - 1][1], A[i][1], (x - A[i - 1][0]) / (A[i][0] - A[i - 1][0])); return A[A.length - 1][1]; };
// generic chart frame: returns mapper
function chart(ctx, x, y, w, h, x0, x1, y0, y1, { xt = [], yt = [], ylab = '', k = 1 } = {}) { const mx = (v) => x + (v - x0) / (x1 - x0) * w, my = (v) => y + h - (v - y0) / (y1 - y0) * h;
  ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(255,255,255,0.94)'; rrect(ctx, x - 90, y - 60, w + 130, h + 130, 22); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 1.5;
  yt.forEach((v) => { ctx.beginPath(); ctx.moveTo(x, my(v)); ctx.lineTo(x + w, my(v)); ctx.stroke(); text(ctx, String(v).replace('.', ','), x - 14, my(v) + 7, fM(18, 700), D.muted, 'right'); });
  xt.forEach((v) => text(ctx, String(v), mx(v), y + h + 36, fM(18, 700), D.muted, 'center')); ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.stroke();
  if (ylab) text(ctx, ylab, x, y - 22, fM(18, 700), D.muted); ctx.restore(); return { mx, my }; }
function series(ctx, A, mx, my, upTo, col, w = 6) { const P = []; for (let v = A[0][0]; v <= Math.min(upTo, A[A.length - 1][0]); v += 0.25) P.push([mx(v), my(interp(A, v))]); if (P.length < 2) return P;
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); P.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); const e = P[P.length - 1]; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(e[0], e[1], w * 1.4, 0, 7); ctx.fill(); return P; }
// ---------------------------------------------------------------- 3-D hook: Duri oilfield
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 101.235, 1.31, 0, lerp(24, 15, k), lerp(-140, -95, k), lerp(46, 32, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'LAPANGAN MINYAK DURI · RIAU', 'Dari pengekspor ke pengimpor');
    for (let i = 0; i < 9; i++) { const lo = 101.21 + hash01(i, 3) * 0.06, la = 1.28 + hash01(i, 4) * 0.08; const [x, y, ok] = scr(lo, la, 0.05); if (!ok) continue; pop(ctx, t, u(0) + 0.6 + i * 0.12, x, y, () => { ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.arc(x, y - 22, 40, 0, 7); ctx.fill(); R.pumpjack(ctx, x + 4, y - 4, 52, '#1C2A30', t + i); }); }
    // timeline chart: production vs consumption, years ticking with narration
    const kc = pe(t, u(0) + 0.8, 0.6); if (kc > 0) { const yr = lerp(1965, 2023, clamp((t - u(0) - 1) / (u(2) + 1.5 - u(0) - 1))); const { mx, my } = chart(ctx, W - 690, 300, 560, 330, 1965, 2023, 0, 1.8, { xt: [1970, 1990, 2010], yt: [0.5, 1, 1.5], ylab: 'juta barel / hari', k: kc });
      ctx.save(); ctx.globalAlpha *= kc; series(ctx, IP, mx, my, yr, OIL); if (t > u(2) - 1) series(ctx, IC, mx, my, yr, RED, 5);
      text(ctx, String(Math.floor(yr)), W - 160, 300, fS(44, 700), D.fg, 'right');
      show(ctx, t, u(1), 1e9, () => { tag(ctx, '1,6 juta', mx(1977) - 40, my(1.68) - 26, OIL, { size: 18 }); });
      show(ctx, t, u(2), 1e9, () => tag(ctx, '0,6 juta', mx(2018), my(0.6) + 40, OIL, { size: 18 }));
      show(ctx, t, tw('pengimpor', u(3)), 1e9, () => { ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx(2004), my(1.18), 18 + 3 * Math.sin(t * 4), 0, 7); ctx.stroke(); tag(ctx, '2004 · pengimpor', mx(2004) - 100, my(1.18) - 34, RED, { size: 18 }); });
      text(ctx, '— produksi', W - 690, 720, fM(18, 700), OIL); show(ctx, t, u(2) - 1, 1e9, () => text(ctx, '— konsumsi', W - 520, 720, fM(18, 700), RED)); ctx.restore(); }
    show(ctx, t, tw('membekukan', u(3)), 1e9, () => { panel(ctx, W - 690, 800, 620, 100, { acc: D.muted }); text(ctx, 'OPEC · keanggotaan dibekukan 2009', W - 660, 862, fS(30, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Duri · Sentinel-2 + DEM · ikon pompa ilustrasi', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D
function sRp(ctx, t) {
  scene(ctx, t, 'rp', () => { const a = SC.rp[0]; ctx.save(); cam2(ctx, t, [[a, 960, 520, 1.1], [u(8), 960, 540, 1.0], [u(10) - 0.2, 960, 580, 1.0, 1.2]]);
    headline(ctx, 'Umur cadangan', 960, 170, 68, D.fg, t, a + 0.1, 'center'); show(ctx, t, u(6) + 0.3, 1e9, () => text(ctx, 'reserves-to-production ratio · R/P', 960, 230, fF(38), ACC, 'center'));
    // formula
    const kf = pe(t, u(8), 0.6); if (kf > 0) { ctx.save(); ctx.globalAlpha *= kf; const fy = 360; text(ctx, 'umur =', 700, fy + 20, fS(54, 700), D.fg, 'right'); text(ctx, 'cadangan', 960, fy - 10, fS(50, 700), ACC, 'center'); ctx.fillStyle = D.fg; ctx.fillRect(760, fy + 10, 400, 6); text(ctx, 'produksi / tahun', 960, fy + 70, fS(46, 700), OIL, 'center');
      show(ctx, t, u(9), 1e9, () => { ctx.fillStyle = D.fg; rrect(ctx, 1220, fy - 30, 160, 64, 32); ctx.fill(); text(ctx, 'tahun', 1300, fy + 12, fS(30, 700), '#fff', 'center'); }); ctx.restore(); }
    // big tank = reserves 2.4 billion barrels; outflow = production
    const kt = pe(t, u(11), 0.6); if (kt > 0) { ctx.save(); ctx.globalAlpha *= kt; const tx = 300, ty = 520, tw_ = 320, th = 440; const drain = clamp((t - u(14)) / 4); const lvl = 1 - drain * 0.98;
      ctx.fillStyle = '#fff'; rrect(ctx, tx, ty, tw_, th, 26); ctx.fill(); ctx.save(); rrect(ctx, tx + 12, ty + 12, tw_ - 24, th - 24, 18); ctx.clip(); ctx.fillStyle = OIL; ctx.fillRect(tx, ty + 12 + (th - 24) * (1 - lvl), tw_, th); ctx.restore();
      ctx.strokeStyle = D.line2; ctx.lineWidth = 3; rrect(ctx, tx + 12, ty + 12, tw_ - 24, th - 24, 18); ctx.stroke(); text(ctx, '2,4 miliar barel', tx + tw_ / 2, ty - 24, fS(34, 700), ACC, 'center'); text(ctx, 'cadangan terbukti', tx + tw_ / 2, ty + th + 40, fM(20, 700), D.muted, 'center');
      // pipe + per-day counter
      const kp = pe(t, u(12), 0.5); if (kp > 0) { ctx.fillStyle = D.line2; ctx.fillRect(tx + tw_, ty + th - 60, 140, 30); for (let i = 0; i < 4; i++) { const ph = ((t * 0.8 + i / 4) % 1); ctx.fillStyle = OIL; ctx.beginPath(); ctx.arc(tx + tw_ + ph * 140, ty + th - 45, 8, 0, 7); ctx.fill(); }
        R.barrel(ctx, tx + tw_ + 200, ty + th - 50, 90, D.fg, 0.8, OIL); text(ctx, '600 ribu barel / hari', tx + tw_ + 260, ty + th - 110, fS(30, 700), D.fg); } ctx.restore(); }
    // conversion ×365
    const kx = pe(t, u(13), 0.5); if (kx > 0) { ctx.save(); ctx.globalAlpha *= kx; const x0 = 980, y0 = 600; panel(ctx, x0, y0, 760, 170, { acc: ACC }); text(ctx, '600 ribu × 365', x0 + 30, y0 + 70, fS(44, 700), D.fg);
      const v = Math.round(lerp(0, 219, clamp((t - tw('hasilnya', u(13))) / 1.2))); text(ctx, `= ${v} juta barel / tahun`, x0 + 30, y0 + 130, fS(40, 700), ACC);
      // little calendar flipping
      const day = Math.floor(clamp((t - u(13) - 1) / 4) * 365); ctx.fillStyle = '#fff'; rrect(ctx, x0 + 600, y0 + 30, 120, 110, 12); ctx.fill(); ctx.fillStyle = RED; ctx.fillRect(x0 + 600, y0 + 30, 120, 30); text(ctx, 'hari', x0 + 660, y0 + 52, fM(16, 700), '#fff', 'center'); text(ctx, String(day), x0 + 660, y0 + 118, fS(42, 700), D.fg, 'center'); ctx.restore(); }
    const kr = pe(t, u(14), 0.5); if (kr > 0) { ctx.save(); ctx.globalAlpha *= kr; const x0 = 980, y0 = 810; panel(ctx, x0, y0, 760, 170, { acc: OIL }); text(ctx, '2,4 miliar ÷ 0,22 miliar', x0 + 30, y0 + 70, fS(40, 700), D.fg);
      const yrs = Math.round(lerp(0, 11, clamp((t - tw('hasilnya', u(14))) / 1.2))); text(ctx, `≈ ${yrs} tahun`, x0 + 30, y0 + 140, fS(56, 700), RED); ctx.restore(); }
    ctx.restore(); });
}
function sAsumsi(ctx, t) {
  scene(ctx, t, 'asumsi', () => { const a = SC.asumsi[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(20) - 0.2, 960, 540, 1.0], [u(22) - 0.2, 960, 560, 1.0, 1.2]]);
    headline(ctx, 'Pasti habis 11 tahun lagi?', 160, 160, 60, D.fg, t, a + 0.1); show(ctx, t, u(16), 1e9, () => text(ctx, 'Belum tentu.', 160, 230, fS(40, 700), RED));
    const crack = clamp((t - u(19)) / 0.8), gone = pe(t, u(20) - 0.3, 0.6);
    const AS = [['produksi tetap', 'produksi', (x, y) => R.barrel(ctx, x, y, 80, D.fg, 0.7, OIL)], ['tidak ada penemuan baru', 'penemuan', (x, y) => R.drill(ctx, x, y + 30, 90, D.fg, 0)], ['harga & teknologi tetap', 'harga', (x, y) => R.coin(ctx, x, y, 80)]];
    if (gone < 1) AS.forEach(([s, w, ic], i) => pop(ctx, t, tw(w, u(18)), 360 + i * 600, 520, () => { const x = 360 + i * 600; ctx.save(); ctx.globalAlpha *= 1 - gone; ctx.translate(x, 520); ctx.rotate(crack * (i - 1) * 0.08); ctx.translate(-x, -520 - crack * 30);
      ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(28,42,48,0.14)'; ctx.shadowBlur = 24; rrect(ctx, x - 250, 360, 500, 320, 24); ctx.fill(); ctx.shadowColor = 'transparent'; ic(x, 470); text(ctx, s, x, 620, fS(32, 700), D.fg, 'center');
      if (crack > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 60, 370); ctx.lineTo(x - 20, 470 * 1 + 0); ctx.lineTo(x + 30, 520); ctx.lineTo(x + 10, 670); ctx.stroke(); } ctx.restore(); }));
    // world R/P stays ~40-50 years for decades
    const kw = pe(t, u(20) - 0.2, 0.7) * (1 - pe(t, u(22) - 0.3, 0.5)); if (kw > 0) { const WR = [[1980, 29], [1985, 34], [1990, 43], [1995, 42], [2000, 40], [2005, 41], [2010, 46], [2015, 50], [2020, 53]];
      const { mx, my } = chart(ctx, 420, 340, 1080, 520, 1980, 2020, 0, 70, { xt: [1980, 1990, 2000, 2010, 2020], yt: [20, 40, 60], ylab: 'umur cadangan minyak dunia (tahun)', k: kw }); ctx.save(); ctx.globalAlpha *= kw;
      series(ctx, WR, mx, my, lerp(1980, 2020, clamp((t - u(20)) / 4)), ACC, 7); ctx.fillStyle = 'rgba(201,130,27,0.12)'; ctx.fillRect(mx(1980), my(50), mx(2020) - mx(1980), my(40) - my(50)); show(ctx, t, u(21), 1e9, () => tag(ctx, 'indikator pembanding, bukan tanggal habis', 440, 960, ACC, { size: 24 })); ctx.restore(); }
    // constant vs growing production
    const ke = pe(t, u(22) - 0.2, 0.6); if (ke > 0) { ctx.save(); ctx.globalAlpha *= ke; const { mx, my } = chart(ctx, 420, 340, 1080, 520, 0, 12, 0, 1, { xt: [0, 4, 8, 12], yt: [0.5, 1], ylab: 'sisa cadangan', k: 1 });
      const p = clamp((t - u(22)) / 5) * 12; const C1 = [], C2 = []; for (let x = 0; x <= 12; x += 0.5) { C1.push([x, Math.max(0, 1 - x / 11)]); C2.push([x, Math.max(0, 1 - (Math.exp(0.12 * x) - 1) / (0.12 * 11) * 1.0)]); }
      series(ctx, C1, mx, my, p, OIL); series(ctx, C2, mx, my, p, RED); text(ctx, 'produksi tetap → 11 tahun', mx(5), my(0.72), fM(22, 700), OIL); show(ctx, t, u(23), 1e9, () => text(ctx, 'konsumsi naik eksponensial → lebih cepat habis', mx(0.5), my(0.12), fM(22, 700), RED)); ctx.restore(); }
    ctx.restore(); });
}
function sHubbert(ctx, t) {
  scene(ctx, t, 'hubbert', () => { const a = SC.hubbert[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.05], [u(27), 960, 560, 1.0], [u(28) + 3, 960, 560, 1.0, 1.4]]);
    headline(ctx, 'Kurva Hubbert', 160, 150, 64, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'Hubbert curve · Hubbert peak', 160, 206, fF(36), ACC));
    const { mx, my } = chart(ctx, 300, 330, 1320, 560, 1900, 2040, 0, 1.1, { xt: [1900, 1940, 1956, 1970, 2000, 2040], yt: [], ylab: 'produksi', k: pe(t, a + 0.5, 0.6) });
    const bell = (x) => Math.exp(-Math.pow((x - 1970) / 24, 2)); const B = []; for (let x = 1900; x <= 2040; x += 1) B.push([x, bell(x)]);
    // Hubbert's 1956 forecast
    const k56 = pe(t, u(25), 0.5); if (k56 > 0) { ctx.save(); ctx.globalAlpha *= k56; ctx.strokeStyle = D.muted; ctx.setLineDash([8, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx(1956), my(0)); ctx.lineTo(mx(1956), my(1.08)); ctx.stroke(); ctx.setLineDash([]); I.person(ctx, mx(1956) - 50, my(0.92), 80, D.fg); text(ctx, 'M. King Hubbert · 1956', mx(1956) - 110, my(0.78), fM(20, 700), D.fg, 'right');
      const pf = clamp((t - tw('meramalkan', u(25))) / 3); ctx.setLineDash([12, 10]); series(ctx, B, mx, my, lerp(1956, 2040, pf), ACC, 5); ctx.setLineDash([]);
      for (let x = 1900; x <= 1956; x += 1) {} series(ctx, B, mx, my, 1956, OIL, 6); ctx.restore(); }
    show(ctx, t, tw('tujuh', u(25)) - 0.2, 1e9, () => { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(mx(1970), my(1), 12 + 3 * Math.sin(t * 4), 0, 7); ctx.fill(); tag(ctx, 'puncak ± 1970', mx(1970) + 20, my(1) - 20, RED, { size: 22 }); });
    show(ctx, t, u(26), 1e9, () => { ctx.save(); for (let i = 0; i < 12; i++) { const x = 1950 + i * 4; const y = bell(x) * (0.95 + 0.1 * hash01(i, 2)); pop(ctx, t, u(26) + i * 0.05, mx(x), my(y), () => { ctx.fillStyle = OIL; ctx.beginPath(); ctx.arc(mx(x), my(y), 7, 0, 7); ctx.fill(); }); } text(ctx, '✓ terbukti', mx(2000), my(0.95), fS(34, 700), GRN); ctx.restore(); });
    // half the area at the peak
    const kh = pe(t, tw('separuh', u(28)), 0.8); if (kh > 0) { ctx.save(); ctx.globalAlpha *= kh * 0.85; ctx.fillStyle = 'rgba(154,75,42,0.6)'; ctx.beginPath(); ctx.moveTo(mx(1900), my(0)); B.filter(([x]) => x <= 1970).forEach(([x, y]) => ctx.lineTo(mx(x), my(y))); ctx.lineTo(mx(1970), my(0)); ctx.fill();
      ctx.fillStyle = 'rgba(154,75,42,0.1)'; ctx.beginPath(); ctx.moveTo(mx(1970), my(0)); B.filter(([x]) => x >= 1970).forEach(([x, y]) => ctx.lineTo(mx(x), my(y))); ctx.lineTo(mx(2040), my(0)); ctx.fill(); text(ctx, '½ sudah tersedot', mx(1952), my(0.2), fS(30, 700), '#fff', 'center'); text(ctx, '½ tersisa', mx(1995), my(0.25), fS(30, 700), ACC, 'center'); ctx.restore(); }
    show(ctx, t, u(28), 1e9, () => { [['naik · lapangan baru', 1925, 0.55, GRN], ['', 1970, 1.07, RED], ['turun · lapangan menua', 2012, 0.55, D.muted]].forEach(([s, x, y, c], i) => s && show(ctx, t, u(28) + [0, 0, tw('menurun', u(28)) - u(28)][i], 1e9, () => tag(ctx, s, mx(x) - 90, my(y), c, { size: 20 }))); });
    ctx.restore(); });
}
function sIndo(ctx, t) {
  scene(ctx, t, 'indo', () => { const a = SC.indo[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(32) - 0.2, 1080, 540, 1.1, 1.2], [u(33) + 0.5, 960, 540, 1.0, 1.2]]);
    headline(ctx, 'Indonesia: produksi vs konsumsi minyak', 160, 150, 52, D.fg, t, a + 0.1);
    const { mx, my } = chart(ctx, 300, 300, 1320, 600, 1965, 2023, 0, 1.8, { xt: [1970, 1980, 1990, 2000, 2010, 2020], yt: [0.5, 1, 1.5], ylab: 'juta barel / hari', k: pe(t, a + 0.3, 0.6) });
    const yp = lerp(1965, 2023, clamp((t - u(30)) / 7)), yc = lerp(1965, 2023, clamp((t - u(31)) / 5));
    // export / import shading
    if (t > u(32)) { const k = pe(t, u(32), 0.8); ctx.save(); ctx.globalAlpha *= k * 0.5; for (let x = 1965; x < 2023; x += 0.5) { const p = interp(IP, x), c = interp(IC, x); ctx.fillStyle = p > c ? GRN : RED; ctx.fillRect(mx(x), my(Math.max(p, c)), mx(x + 0.5) - mx(x) + 1, my(Math.min(p, c)) - my(Math.max(p, c))); } ctx.restore();
      ctx.save(); ctx.globalAlpha *= k; text(ctx, 'surplus · ekspor', mx(1980), my(1.0), fS(30, 700), GRN, 'center'); text(ctx, 'defisit · impor', mx(2015), my(1.18), fS(30, 700), RED, 'center'); ctx.restore(); }
    if (t > u(30) - 0.2) series(ctx, IP, mx, my, yp, OIL, 7); if (t > u(31) - 0.2) series(ctx, IC, mx, my, yc, RED, 6);
    show(ctx, t, tw('tujuh', u(30)), 1e9, () => tag(ctx, 'puncak 1977', mx(1977) - 60, my(1.68) - 30, OIL, { size: 20 })); show(ctx, t, tw('sembilan', u(30)), 1e9, () => tag(ctx, 'puncak 1991', mx(1991) - 60, my(1.6) - 30, OIL, { size: 20 }));
    show(ctx, t, u(32), 1e9, () => { const x = mx(2003.5), y = my(1.2); ctx.strokeStyle = D.fg; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 22 + 4 * Math.sin(t * 4), 0, 7); ctx.stroke(); leader(ctx, x + 20, y - 20, x + 120, y - 120, D.fg); tag(ctx, 'titik potong ± 2004', x + 130, y - 130, D.fg, { size: 22 }); });
    text(ctx, '— produksi', 320, 1000, fM(22, 700), OIL); show(ctx, t, u(31), 1e9, () => text(ctx, '— konsumsi', 560, 1000, fM(22, 700), RED));
    ctx.restore(); });
}
function sShale(ctx, t) {
  scene(ctx, t, 'shale', () => { const a = SC.shale[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(35) + 4, 1150, 500, 1.1, 2]]);
    headline(ctx, 'Hubbert juga tidak mutlak', 160, 150, 56, D.fg, t, a + 0.1);
    const { mx, my } = chart(ctx, 300, 300, 1320, 600, 1950, 2023, 0, 14, { xt: [1950, 1970, 1990, 2010, 2023], yt: [5, 10], ylab: 'produksi minyak AS (juta barel / hari)', k: pe(t, a + 0.3, 0.6) });
    const yr = lerp(1950, 2023, clamp((t - u(35)) / 6)); series(ctx, US, mx, my, Math.max(1950.5, yr), OIL, 7);
    if (yr > 1971) tag(ctx, 'puncak 1970', mx(1970) - 60, my(9.6) - 30, OIL, { size: 20 });
    if (yr > 2012) { ctx.fillStyle = 'rgba(201,130,27,0.15)'; ctx.fillRect(mx(2010), my(14), mx(2023) - mx(2010), my(0) - my(14)); tag(ctx, 'fracking', mx(2010) + 10, my(13.4), ACC, { size: 22 }); }
    if (yr > 2019) { ctx.strokeStyle = RED; ctx.setLineDash([8, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx(1970), my(9.6)); ctx.lineTo(mx(2023), my(9.6)); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'melampaui puncak lama', mx(2000), my(10.6), RED, { size: 20 }); }
    show(ctx, t, u(36), 1e9, () => { panel(ctx, 1080, 930, 600, 90, { acc: ACC }); text(ctx, 'teknologi menggeser batas cadangan', 1110, 988, fS(28, 700), D.fg); });
    ctx.restore(); });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[101.235, 1.31, 14, -110, 34], [101.24, 1.32, 11, -140, 30], [101.23, 1.30, 20, -95, 42]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-02', title: 'Umur Cadangan dan Puncak Hubbert', sub: 'rasio R/P · kurva Hubbert · Indonesia jadi pengimpor', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 1 · Konsep sumber daya', next: 'B03-03 · Bahan Tambang Mineral Indonesia',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['rp', 5], ['asumsi', 15], ['hubbert', 24], ['indo', 29], ['shale', 34], ['soal', 37], ['jebakan', 41], ['ringkas', 46], ['outro', 48]],
  TERMS: [['Umur cadangan', 'reserves-to-production ratio', '', 6], ['Kurva Hubbert', 'Hubbert curve', '', 24], ['Puncak produksi', 'peak', '', 28], ['Pengimpor neto', 'net importer', '', 32]],
  soal: {
    q: 'Cadangan batu bara Negara N 31,7 miliar ton dan produksinya 775 juta ton per tahun. Jika produksi tetap dan tidak ada penemuan baru, umur cadangannya sekitar …',
    opts: ['24 tahun', '41 tahun', '52 tahun', '245 tahun', '410 tahun'], ans: 1, optFs: 32,
    ansT: () => u(40),
    steps: () => [[u(38), 'umur = cadangan ÷ produksi per tahun', 1, 32], [u(39), '31,7 ÷ 0,775 ≈ 41 tahun', 0, 40]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(42), 'Langsung membagi tanpa cek satuan', 'Per hari × 365 · samakan miliar & juta', u(43)], [u(44), 'Umur cadangan = tanggal pasti habis', 'Produksi naik → lebih cepat; penemuan → lebih lama', u(45)]] },
  ringkas: { items: () => [[u(47), 'Umur cadangan = cadangan ÷ produksi per tahun'], [tw('tetap', u(47)), 'Berlaku jika produksi tetap & tanpa penemuan baru'], [tw('hubbert', u(47)), 'Kurva Hubbert: naik → puncak → turun'], [tw('pengimpor', u(47)), 'Indonesia pengimpor saat konsumsi > produksi']] },
  scenes: { hero: sHero, hook: sHook, rp: sRp, asumsi: sAsumsi, hubbert: sHubbert, indo: sIndo, shale: sShale },
  async init() { await G3.initGL({ exposure: 0.78 });
    const Sd = await EA.loadEarth('duri'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 6, sunEl: 40, sunAz: 120, fogNear: 14, fogFar: 60, exposure: 0.95 }); },
});
