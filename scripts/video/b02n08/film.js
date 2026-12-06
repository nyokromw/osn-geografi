// B02-08 · Kekeringan dan Karhutla · OSNGEO.id — Bab 2 near-realistic (real DEM + Sentinel-2, gambut Kahayan, Kalimantan Tengah).
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw, U_, wrap } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, label, callout, leader, headline, cap } from './lib/kit3.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 217.4;
const ACC = D.ember;
let S = null, TEX_BURN = null, TEX_CANAL = null;
const EX = 5;
const ease = E.inOutSine;
function geoCam(t, a, b, fA, tA, fB, tB) { const k = ease(clamp((t - a) / (b - a))); const f = [lerp(fA[0], fB[0], k), lerp(fA[1], fB[1], k), lerp(fA[2], fB[2], k)], g = [lerp(tA[0], tB[0], k), lerp(tA[1], tB[1], k), lerp(tA[2], tB[2], k)];
  const P = S.xyz(f[0], f[1], 0); P.y = Math.max(P.y + 0.3, f[2]); EA.lookAlong(S, P, S.xyz(g[0], g[1], g[2])); }
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// fire fronts in the peat swamp west of the Kahayan (illustrative positions)
const FP = [[114.10, -2.74], [114.13, -2.78], [114.075, -2.795], [114.12, -2.705], [114.09, -2.765], [114.15, -2.735], [114.06, -2.725]];
const CANALS = [[[114.045, -2.90], [114.125, -2.60]], [[114.085, -2.90], [114.165, -2.60]], [[114.0, -2.77], [114.19, -2.80]]];

function build() {
  const canals = (x, px, wdt) => { x.strokeStyle = 'rgba(38,52,48,0.9)'; x.lineWidth = wdt; CANALS.forEach(([a, b]) => { const [X0, Y0] = px(...a), [X1, Y1] = px(...b); x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X1, Y1); x.stroke(); }); };
  TEX_CANAL = EA.overlay(S, (x, w, h, px) => canals(x, px, 3), 2048);
  TEX_BURN = EA.overlay(S, (x, w, h, px) => {
    canals(x, px, 3);
    FP.forEach(([lo, la], i) => { const [X, Y] = px(lo, la); const r = 26 + hash01(i, 4) * 30;
      for (let k = 0; k < 7; k++) { const a = hash01(i, k) * 6.28, d = hash01(i, k + 9) * r * 0.7; const g = x.createRadialGradient(X + Math.cos(a) * d, Y + Math.sin(a) * d, 0, X + Math.cos(a) * d, Y + Math.sin(a) * d, r * 0.8);
        g.addColorStop(0, 'rgba(46,38,34,0.95)'); g.addColorStop(0.7, 'rgba(70,58,46,0.7)'); g.addColorStop(1, 'rgba(70,58,46,0)'); x.fillStyle = g; x.beginPath(); x.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, r * 0.8, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(255,120,40,0.9)'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.283; const rr = r * (1 + 0.18 * Math.sin(a * 5 + i)); k ? x.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr) : x.moveTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr); } x.stroke(); });
  }, 2048);
  // smoke: puffs from each fire, drifting west-north-west and rising
  EA.puffs(S, 220, (i, t) => {
    const f = FP[i % FP.length]; const ph = (t * 0.035 + hash01(i, 1)) % 1; const amt = S.smoke || 0; if (amt <= 0) return null;
    const p = S.xyz(f[0], f[1], 0); p.x += -ph * 9 + (hash01(i, 2) - 0.5) * (0.3 + ph * 2.5); p.z += -ph * 3 + (hash01(i, 3) - 0.5) * (0.3 + ph * 2); p.y += 0.05 + ph * (0.7 + hash01(i, 5) * 0.6);
    const sz = S.smokeS || 1; return { p, s: (0.35 + ph * 3.2) * sz, a: amt * 0.62 * (1 - ph) * Math.min(1, ph * 10), c: 0.86 - 0.18 * hash01(i, 6) - (ph < 0.08 ? 0.2 : 0) };
  });
}
function fireGlow(ctx, t, k) { // flickering glow at the base of each fire, in screen space
  FP.forEach(([lo, la], i) => { const [x, y, ok] = scr(lo, la, 0.02); if (!ok) return; const fl = 0.7 + 0.3 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i); const r = 26 * fl;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, `rgba(255,190,90,${0.9 * k})`); g.addColorStop(0.35, `rgba(255,110,30,${0.55 * k})`); g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill(); ctx.restore(); });
}
// ---------------------------------------------------------------- 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    S.smoke = 1; S.smokeS = 1; S.ovl.value = TEX_BURN; S.ovA.value = 1;
    geoCam(t, 3, SC.hook[1], [114.20, -2.87, 1.1], [114.10, -2.75, 0], [114.18, -2.85, 0.9], [114.095, -2.75, 0]);
    G3.renderSet(ctx, S, t, 0); fireGlow(ctx, t, 1); if (PL.on) return;
    cap(ctx, t, u(0), '2015 · EL NIÑO KUAT', 'Sekitar 2,6 juta hektare terbakar');
    show(ctx, t, u(1), 1e9, () => { panel(ctx, W - 560, 300, 496, 150, { acc: ACC }); text(ctx, 'kabut asap berminggu-minggu', W - 530, 360, fS(30, 700), D.fg); text(ctx, 'Sumatra · Kalimantan · negara tetangga', W - 530, 408, fS(24, 500), D.muted); });
    show(ctx, t, u(2), 1e9, () => { panel(ctx, W / 2 - 330, 930, 660, 90, { acc: ACC }); text(ctx, 'mengapa begitu sulit dipadamkan?', W / 2, 988, fS(34, 600), D.fg, 'center'); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'citra Sentinel-2 · gambut Kahayan, Kalteng · api & asap ilustrasi', 64, H - 40, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
function sGambut(ctx, t) {
  scene(ctx, t, 'gambut', () => {
    S.smoke = 0; S.ovl.value = TEX_CANAL; S.ovA.value = pe(t, u(22) - 0.3, 1);
    geoCam(t, SC.gambut[0], SC.gambut[1], [114.03, -2.86, 3.2], [114.10, -2.74, 0], [114.06, -2.86, 2.4], [114.11, -2.74, 0]);
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(18), 'LAHAN GAMBUT · peatland', 'Hutan rawa gambut Kalimantan');
    show(ctx, t, u(19), 1e9, () => { panel(ctx, W - 640, 290, 576, 190, { acc: D.sand }); text(ctx, 'sisa tumbuhan tak terurai', W - 610, 350, fS(32, 700), D.fg); text(ctx, 'ribuan tahun · selalu tergenang', W - 610, 398, fS(26, 500), D.muted); text(ctx, 'tebal bisa > 3 m', W - 610, 444, fM(22, 700), D.sand); });
    show(ctx, t, u(20), 1e9, () => { panel(ctx, W - 640, 500, 576, 90, { acc: D.green }); text(ctx, 'gudang karbon sangat besar', W - 610, 558, fS(30, 600), D.fg); });
    show(ctx, t, u(22), 1e9, () => { const [x, y] = scr(114.105, -2.75, 0.02); leader(ctx, x, y, x - 160, y + 170, '#ffffff'); callout(ctx, x - 560, y + 180, 'KANAL · drainage canal', 'mengeringkan gambut untuk kebun', ACC); });
  }, { bg: false });
}
function sAsap(ctx, t) {
  scene(ctx, t, 'asap', () => {
    S.smoke = 0.75; S.smokeS = 2.4; S.ovl.value = TEX_BURN; S.ovA.value = 1;
    geoCam(t, SC.asap[0], SC.asap[1], [114.26, -2.90, 4.5], [114.10, -2.74, 0], [114.24, -2.88, 3.8], [114.09, -2.75, 0]);
    G3.renderSet(ctx, S, t, 0); fireGlow(ctx, t, 0.8); if (PL.on) return;
    cap(ctx, t, u(26), 'KABUT ASAP · transboundary haze', 'Asap menyebar lintas negara');
    show(ctx, t, u(27), 1e9, () => { FP.forEach(([lo, la], i) => { const [x, y, ok] = scr(lo, la, 0.02); if (!ok) return; const k = pe(t, u(27) + i * 0.12, 0.4); const pl = (t * 0.8 + i * 0.13) % 1;
        ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = '#FF3B2F'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.stroke(); ctx.globalAlpha *= 1 - pl; ctx.beginPath(); ctx.arc(x, y, 14 + pl * 30, 0, 7); ctx.stroke(); ctx.fillStyle = '#FF3B2F'; ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.restore(); });
      panel(ctx, W - 600, 290, 536, 150, { acc: '#FF3B2F' }); text(ctx, 'TITIK PANAS · hotspot', W - 570, 340, fM(22, 700), '#D8352A'); text(ctx, 'satelit MODIS · VIIRS', W - 570, 400, fS(32, 700), D.fg); });
    show(ctx, t, u(28), 1e9, () => { panel(ctx, W - 600, 460, 536, 90, { acc: ACC }); text(ctx, 'suhu jauh lebih tinggi dari sekitarnya', W - 570, 518, fS(26, 600), D.fg); });
    show(ctx, t, u(29), 1e9, () => { panel(ctx, W - 600, 570, 536, 130, { acc: D.cyan }); text(ctx, 'belum tentu kebakaran', W - 570, 622, fS(30, 700), D.fg); text(ctx, '→ periksa di lapangan', W - 570, 670, fS(26, 500), D.muted); });
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D
function level(ctx, x, y, w, h, v, col) { ctx.fillStyle = '#E4E8EA'; rrect(ctx, x, y, w, h, 8); ctx.fill(); ctx.fillStyle = col; ctx.save(); rrect(ctx, x, y, w, h, 8); ctx.clip(); ctx.fillRect(x, y + h * (1 - v), w, h * v); ctx.restore(); }
function sKering(ctx, t) {
  scene(ctx, t, 'kering', () => {
    headline(ctx, 'Kekeringan · drought', 160, 150, 56, D.fg, t, u(3));
    show(ctx, t, u(4), 1e9, () => text(ctx, 'bukan sekadar tidak hujan · empat jenis yang berurutan', 160, 215, fS(30, 500), D.muted));
    const K = [[u(6), 'METEOROLOGIS', 'meteorological', 'curah hujan jauh di bawah normal', D.cyan], [u(7), 'PERTANIAN', 'agricultural', 'air tanah tak cukup untuk tanaman', D.green], [u(8), 'HIDROLOGIS', 'hydrological', 'debit sungai, waduk & air tanah turun', D.violet], [u(9), 'SOSIAL EKONOMI', 'socio-economic', 'kehidupan & ekonomi warga terganggu', ACC]];
    K.forEach(([t0, a, en, b, col], i) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 160 + i * 410; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x, 290, 380, 600, { acc: col });
      text(ctx, `0${i + 1}`, x + 30, 350, fM(24, 700), D.muted); const v = 1 - 0.75 * ease(clamp((t - t0) / 3)); level(ctx, x + 30, 380, 320, 220, v, col); text(ctx, i === 3 ? 'pasokan air' : ['hujan', 'lengas tanah', 'debit & waduk'][i], x + 46, 590, fM(18, 700), '#ffffff');
      text(ctx, a, x + 30, 670, fS(34, 700), D.fg); text(ctx, en, x + 30, 712, fF(28), col); wrap(ctx, b, fS(24, 500), 320).forEach((l, j) => text(ctx, l, x + 30, 770 + j * 34, fS(24, 500), D.muted));
      if (i < 3) { ctx.fillStyle = D.muted; ctx.beginPath(); ctx.moveTo(x + 392, 580); ctx.lineTo(x + 404, 590); ctx.lineTo(x + 392, 600); ctx.fill(); } ctx.restore(); });
  });
}
function sHTH(ctx, t) {
  scene(ctx, t, 'hth', () => {
    headline(ctx, 'Kemarau panjang', 160, 150, 56, D.fg, t, u(10));
    show(ctx, t, u(10) + 0.5, 1e9, () => { panel(ctx, 160, 220, 640, 80, { acc: ACC }); text(ctx, 'memuncak saat El Niño atau IOD positif', 190, 272, fS(28, 600), D.fg); });
    show(ctx, t, u(11), 1e9, () => { text(ctx, 'HARI TANPA HUJAN BERTURUT-TURUT · HTH', 160, 400, fM(22, 700), ACC);
      const C = [['1–5', 'sangat pendek'], ['6–10', 'pendek'], ['11–20', 'menengah'], ['21–30', 'panjang'], ['31–60', 'sangat panjang'], ['> 60', 'kekeringan ekstrem']]; const cw = 260;
      C.forEach(([a, b], i) => { const x = 160 + i * (cw + 8); const k = clamp((t - u(11) - 0.3 - i * 0.45) / 0.4); const col = mix('#E9D9A6', '#C8452B', i / 5); ctx.fillStyle = '#E8E4DC'; rrect(ctx, x, 440, cw, 120, 8); ctx.fill(); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; rrect(ctx, x, 440, cw, 120, 8); ctx.fill(); ctx.restore();
        text(ctx, a, x + 20, 500, fS(40, 700), k > 0.5 && i > 2 ? '#ffffff' : D.fg); text(ctx, 'hari', x + 20, 540, fM(18, 700), k > 0.5 && i > 2 ? '#ffffff' : D.muted); text(ctx, b, x + 20, 600, fS(24, 600), D.fg); }); });
    show(ctx, t, u(12), 1e9, () => { const k = ease(clamp((t - u(12)) / 3)); ctx.fillStyle = '#E8E4DC'; rrect(ctx, 160, 700, 1600, 26, 13); ctx.fill(); const g = ctx.createLinearGradient(160, 0, 1760, 0); g.addColorStop(0, '#E9C46A'); g.addColorStop(1, '#C8452B'); ctx.fillStyle = g; rrect(ctx, 160, 700, 1600 * k, 26, 13); ctx.fill();
      text(ctx, 'risiko kekeringan & kebakaran', 160, 790, fS(30, 700), D.fg); text(ctx, 'makin panjang HTH → makin tinggi', 1760, 790, fS(28, 500), D.muted, 'right'); });
  });
}
function sApi(ctx, t) {
  scene(ctx, t, 'api', () => {
    headline(ctx, 'Karhutla · segitiga api', 160, 150, 56, D.fg, t, u(13));
    show(ctx, t, u(13) + 0.6, 1e9, () => text(ctx, 'kebakaran hutan dan lahan · forest and land fire', 160, 215, fS(28, 500), D.muted));
    const cx = 620, cy = 640, R = 250; const V = [[cx, cy - R], [cx + R * 0.87, cy + R * 0.5], [cx - R * 0.87, cy + R * 0.5]];
    const L = [['PANAS', 'heat', D.ember, u(15) + 1.2], ['OKSIGEN', 'oxygen', D.cyan, u(15) + 0.6], ['BAHAN BAKAR', 'fuel', D.sand, u(15)]];
    const kt = pe(t, u(14), 0.8); if (kt > 0) { ctx.save(); ctx.globalAlpha *= kt; ctx.strokeStyle = D.fg; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); V.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); ctx.restore(); }
    L.forEach(([a, en, col, t0], i) => { const k = pe(t, t0, 0.5); if (k <= 0) return; const [x, y] = V[i]; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); const dx = i === 0 ? 0 : i === 1 ? 40 : -40; const al = i === 0 ? 'center' : i === 1 ? 'left' : 'right'; const dy = i === 0 ? -96 : 70; text(ctx, a, x + dx, y + dy, fS(34, 700), D.fg, al); text(ctx, en, x + dx, y + dy + 40, fF(28), col, al); ctx.restore(); });
    // flame in the middle
    const kf = pe(t, u(16), 0.6); if (kf > 0) { ctx.save(); ctx.globalAlpha *= kf; for (let j = 0; j < 3; j++) { const fl = Math.sin(t * 8 + j * 2) * 8; const g = ctx.createRadialGradient(cx, cy + 90, 4, cx, cy + 40, 120 - j * 30); g.addColorStop(0, ['#FFE7A8', '#FFB347', '#E8572A'][j]); g.addColorStop(1, 'rgba(232,87,42,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 70 + j * 20, cy + 120); ctx.quadraticCurveTo(cx - 80 + j * 20, cy, cx + fl, cy - 110 + j * 30); ctx.quadraticCurveTo(cx + 80 - j * 20, cy, cx + 70 - j * 20, cy + 120); ctx.fill(); } ctx.restore();
      panel(ctx, 1080, 380, 680, 90, { acc: ACC }); text(ctx, 'segitiga api · fire triangle', 1110, 438, fS(32, 700), D.fg); text(ctx, 'hilangkan satu sisi → api padam', 1080, 520, fS(28, 500), D.muted); }
    show(ctx, t, u(17), 1e9, () => { panel(ctx, 1080, 600, 680, 200, { acc: ACC }); text(ctx, 'PEMICU UTAMA DI INDONESIA', 1110, 650, fM(20, 700), ACC); text(ctx, 'manusia', 1110, 712, fS(44, 700), D.fg); text(ctx, 'membuka lahan dengan membakar', 1110, 764, fS(28, 500), D.muted); });
  });
}
// peat cross-section. wt: water table depth 0 (surface) .. 1 (bottom); smoulder 0..1; block: canal block
function profil(ctx, t, x0, y0, w, h, { wt = 0.1, sm = 0, block = 0, canal = 1 }) {
  ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
  ctx.fillStyle = '#DCE7EE'; ctx.fillRect(x0, y0, w, h);
  const top = y0 + h * 0.36, bot = y0 + h * 0.92, cw = w * 0.1, cx = x0 + w * 0.84;
  // peat body
  const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#7E5A3A'); g.addColorStop(1, '#5A3F2A'); ctx.fillStyle = g; ctx.fillRect(x0, top, w, bot - top);
  ctx.fillStyle = '#8A8A80'; ctx.fillRect(x0, bot, w, y0 + h - bot); text(ctx, 'tanah mineral', x0 + 24, y0 + h - 14, fM(16, 700), '#ffffff');
  // fibres
  ctx.strokeStyle = 'rgba(160,120,80,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = x0 + hash01(i, 1) * w, y = top + 10 + hash01(i, 2) * (bot - top - 20); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18 + hash01(i, 3) * 20, y + (hash01(i, 4) - 0.5) * 8); ctx.stroke(); }
  // dry zone above water table
  const wy = top + (bot - top) * wt; ctx.fillStyle = 'rgba(190,150,100,0.55)'; ctx.fillRect(x0, top, w, wy - top);
  // water-saturated zone tint
  ctx.fillStyle = 'rgba(80,140,195,0.5)'; ctx.fillRect(x0, wy, w, bot - wy);
  // canal
  if (canal) { ctx.fillStyle = '#DCE7EE'; ctx.fillRect(cx - cw / 2, top - 1, cw, (bot - top) * 0.7); ctx.fillStyle = 'rgba(60,120,170,0.85)'; const cl = Math.max(wy, top + (bot - top) * 0.15); ctx.fillRect(cx - cw / 2, cl, cw, top + (bot - top) * 0.7 - cl); }
  if (block > 0) { ctx.fillStyle = '#8B6B45'; ctx.fillRect(cx - cw / 2 - 6, top - 30 * block, cw + 12, (bot - top) * 0.7 + 30 * block); ctx.strokeStyle = '#5A4128'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx - cw / 2 - 6, top - 30 * block + i * 26); ctx.lineTo(cx + cw / 2 + 6, top - 30 * block + i * 26); ctx.stroke(); } }
  // water table line
  ctx.strokeStyle = '#2B7BB0'; ctx.lineWidth = 3; ctx.setLineDash([14, 8]); ctx.beginPath(); ctx.moveTo(x0, wy); ctx.lineTo(canal ? cx - cw / 2 : x0 + w, wy); ctx.stroke(); ctx.setLineDash([]);
  // vegetation on the surface
  for (let i = 0; i < 14; i++) { const x = x0 + 40 + i * (w * 0.74) / 13; const dry = clamp(wt * 1.6 - 0.2) * (1 - block); ctx.fillStyle = '#4A3424'; ctx.fillRect(x - 4, top - 90, 8, 90); ctx.fillStyle = mix('#3F7A3E', '#9C8A4E', dry); ctx.beginPath(); ctx.arc(x, top - 100, 34, 0, 7); ctx.fill(); }
  // smouldering underground: glowing cells spreading sideways in the dry zone, no flame above
  if (sm > 0) { const span = w * 0.8 * sm; const cx0 = x0 + w * 0.12; for (let i = 0; i < 90; i++) { const x = cx0 + hash01(i, 7) * span, y = top + 12 + hash01(i, 8) * Math.max(10, wy - top - 24); const fl = 0.5 + 0.5 * Math.sin(t * (3 + hash01(i, 9) * 4) + i);
      const r = 10 + hash01(i, 10) * 14; const gg = ctx.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, `rgba(255,170,60,${0.9 * fl})`); gg.addColorStop(0.5, `rgba(230,80,30,${0.5 * fl})`); gg.addColorStop(1, 'rgba(200,60,20,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    // grey ash surface, thin smoke wisps
    ctx.fillStyle = 'rgba(120,115,110,0.85)'; ctx.fillRect(cx0, top - 6, span, 8);
    for (let i = 0; i < 16; i++) { const ph = (t * 0.25 + hash01(i, 11)) % 1; const x = cx0 + hash01(i, 12) * span + Math.sin(ph * 6 + i) * 14; const y = top - ph * 200; ctx.fillStyle = `rgba(150,150,150,${0.35 * (1 - ph)})`; ctx.beginPath(); ctx.arc(x, y, 12 + ph * 40, 0, 7); ctx.fill(); } }
  ctx.restore(); ctx.strokeStyle = D.line2; ctx.lineWidth = 2; rrect(ctx, x0, y0, w, h, 10); ctx.stroke();
  return { top, wy, bot, cx };
}
function sProfil(ctx, t) {
  scene(ctx, t, 'profil', () => {
    headline(ctx, 'Gambut basah vs gambut kering', 160, 150, 56, D.fg, t, u(21));
    const wt = t < u(22) ? 0.08 : lerp(0.08, 0.62, ease(clamp((t - u(22)) / 3))); const sm = clamp((t - u(23)) / 6);
    const P = profil(ctx, t, 160, 240, 1600, 640, { wt, sm });
    show(ctx, t, u(21), u(22), () => { panel(ctx, 1210, 270, 520, 90, { acc: D.cyan }); text(ctx, 'basah: sulit terbakar', 1240, 328, fS(30, 700), D.fg); });
    show(ctx, t, u(22), 1e9, () => { text(ctx, 'muka air tanah · water table', 190, P.wy - 14, fM(18, 700), '#ffffff'); text(ctx, 'KANAL', P.cx, P.top - 16, fM(20, 700), D.fg, 'center'); });
    show(ctx, t, u(22) + 0.5, u(23), () => { panel(ctx, 1150, 270, 580, 90, { acc: ACC }); text(ctx, 'dikeringkan → seperti bahan bakar', 1180, 328, fS(28, 700), D.fg); });
    show(ctx, t, u(23), 1e9, () => { panel(ctx, 160, 910, 780, 100, { acc: ACC }); text(ctx, 'MEMBARA · smouldering', 190, 950, fM(20, 700), ACC); text(ctx, 'menjalar di bawah permukaan, tanpa nyala', 190, 992, fS(28, 600), D.fg); });
    show(ctx, t, u(24), 1e9, () => { panel(ctx, 980, 910, 780, 100, { acc: D.muted }); text(ctx, 'PERMUKAAN', 1010, 950, fM(20, 700), D.muted); text(ctx, 'tampak padam, di bawahnya masih terbakar', 1010, 992, fS(28, 600), D.fg); });
    show(ctx, t, u(25), 1e9, () => { panel(ctx, 1150, 270, 580, 90, { acc: ACC }); text(ctx, 'sulit dipadamkan · asap tebal', 1180, 328, fS(30, 700), D.fg); });
  });
}
function sRewet(ctx, t) {
  scene(ctx, t, 'rewet', () => {
    headline(ctx, 'Mitigasi: basahi kembali gambut', 160, 150, 56, D.fg, t, u(30));
    show(ctx, t, u(30) + 0.4, 1e9, () => text(ctx, 'rewetting · sekat kanal · canal blocking', 160, 215, fS(28, 500), D.muted));
    const blk = ease(clamp((t - u(30) - 0.8) / 1.2)); const wt = lerp(0.62, 0.1, ease(clamp((t - u(30) - 2) / 4)));
    const P = profil(ctx, t, 160, 250, 1600, 460, { wt, block: blk });
    show(ctx, t, u(30) + 1, 1e9, () => { const [x, y] = [P.cx, P.top - 40]; panel(ctx, x - 470, y - 120, 360, 80, { acc: D.sand }); text(ctx, 'SEKAT KANAL', x - 440, y - 70, fM(22, 700), D.sand); leader(ctx, x - 110, y - 80, x - 30, y, D.fg); });
    const L = [['patroli', 'darat & udara'], ['larangan', 'membakar lahan'], ['pantau', 'titik panas harian']];
    L.forEach(([a, b], i) => { const k = pe(t, u(31) + i * 0.8, 0.5); if (k <= 0) return; const x = 160 + i * 540; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x, 760, 500, 200, { acc: ACC }); text(ctx, `0${i + 2}`, x + 30, 810, fM(22, 700), ACC); text(ctx, a, x + 30, 880, fS(40, 700), D.fg); text(ctx, b, x + 30, 926, fS(26, 500), D.muted); ctx.restore(); });
  });
}

// thumbnail hero (plates only): close on a peat fire front with dense smoke
function sHero(ctx, ts) { const k = Math.round(ts - 1000); S.smoke = 1.1; S.smokeS = 1.3; S.ovl.value = TEX_BURN; S.ovA.value = 1;
  const C = [[[114.125, -2.775, 0.4], [114.10, -2.742, 0.12]], [[114.15, -2.80, 0.7], [114.11, -2.75, 0.15]], [[114.075, -2.775, 0.45], [114.095, -2.75, 0.12]]][k];
  geoCam(0, 0, 1, C[0], C[1], C[0], C[1]); G3.renderSet(ctx, S, 60, 0); fireGlow(ctx, 60, 1); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B02-08', title: 'Kekeringan dan Karhutla', sub: 'jenis kekeringan · segitiga api · gambut · titik panas', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 3: Hidrometeorologi', next: 'B02-09 · Siklus Manajemen Bencana',
  gl: (t) => ['hook', 'gambut', 'asap'].some((n) => SC[n] && t >= SC[n][0] && t < SC[n][1]),
  SCN: [['hook', 0], ['kering', 3], ['hth', 10], ['api', 13], ['gambut', 18], ['profil', 21], ['asap', 26], ['rewet', 30], ['soal', 32], ['jebakan', 36], ['ringkas', 40], ['outro', 42]],
  TERMS: [['Kekeringan', 'drought', '', 3], ['Kekeringan hidrologis', 'hydrological drought', '', 8], ['Segitiga api', 'fire triangle', '', 16], ['Lahan gambut', 'peatland', '', 18], ['Kabut asap', 'transboundary haze', '', 26], ['Titik panas', 'hotspot', '', 27], ['Pembasahan kembali', 'rewetting', '', 30]],
  soal: {
    q: 'Pada akhir kemarau panjang, debit sungai menurun dan volume waduk menyusut jauh di bawah normal. Jenis kekeringan ini adalah kekeringan …',
    opts: ['meteorologis', 'pertanian', 'hidrologis', 'sosial ekonomi', 'klimatologis'], ans: 2, optFs: 34,
    ansT: () => tw('jawabannya', u(35) - 0.3),
    steps: () => [[u(33), 'sungai & waduk turun', 1, 34], [u(34), '→ persediaan air permukaan & tanah', 1, 32], [tw('hidrologis', u(34)), '= kekeringan hidrologis', 0, 44]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(37), 'Titik panas = titik api', 'Titik panas = anomali suhu, cek lapangan', u(38)], [u(39), 'Permukaan padam = api padam', 'Api gambut bisa membara di bawah tanah', tw('karena', u(39))]] },
  ringkas: { items: () => [[tw('kekeringan', u(41)), 'Meteorologis → pertanian → hidrologis → sosek'], [tw('karhutla', u(41)), 'Dipicu manusia, diperparah El Niño'], [tw('gambut', u(41)), 'Gambut membara → basahi kembali & pantau hotspot']] },
  scenes: { hero: sHero, hook: sHook, kering: sKering, hth: sHTH, api: sApi, gambut: sGambut, profil: sProfil, asap: sAsap, rewet: sRewet },
  async init() { await G3.initGL({ exposure: 0.75 }); const Ed = await EA.loadEarth('gambut'); S = EA.earthSet(Ed, { exag: EX, sunEl: 30, sunAz: 110, fogNear: 7, fogFar: 30 }); build(); },
});
