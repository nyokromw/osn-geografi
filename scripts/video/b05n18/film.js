// B05-18 · Bentuk Gunung Api · OSNGEO.id — Bab 5 (kit4): Danau Toba 3-D + penampang mini puncak yang runtuh ke dapur magma; enam bentuk, masing-masing di medan nyata: Merapi (strato) dengan penampang lapisan lava–piroklastik yang tumbuh, Mauna Loa (perisai) dengan perbandingan lereng berskala sama, Gunung Batok di kaldera Tengger (kerucut sinder) dengan hujan skoria, kubah lava Merapi yang tumbuh lalu runtuh, urutan empat tahap pembentukan kaldera → Toba & Samosir → Tengger–Bromo, maar dari ledakan freatomagmatik.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 292.6;
const ACC = '#8A5A2B', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0', SUN = '#E9A520', LAVA = '#FF7A1A', ASH = '#6E6862', MAG = '#D2543A', WAT = '#5FA3D0';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let ST = null, SM = null, SH = null, SB = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
function puff(ctx, x, y, r, col, a = 1) { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, mixC(col, '#ffffff', 0.25)); g.addColorStop(1, col); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
function inset(ctx, x, y, w, h, k, acc, fn) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 60); panel(ctx, x - 10, y - 10, w + 20, h + 20, { acc }); rrect(ctx, x, y, w, h, 8); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); fn(); ctx.restore(); }
// cone profile y(x) for a given shape
const cone = (x, cx, hw, hh, pw = 1.6) => { const d = Math.abs(x - cx) / hw; return d >= 1 ? 0 : hh * Math.pow(1 - d, pw); };
// ---------------------------------------------------------------- hook
function caldMini(ctx, x, y, w, h, k) { // k 0..1: full mountain → erupt → collapse
  const yb = y + h * 0.62, cx = x + w / 2; const hw = w * 0.42, mh = h * 0.42; const coll = ease(clamp((k - 0.5) / 0.35)); const empt = clamp((k - 0.12) / 0.38);
  ctx.fillStyle = '#9A8462'; ctx.fillRect(x, yb, w, y + h - yb);
  ctx.fillStyle = '#7A6450'; ctx.beginPath(); ctx.moveTo(x, yb); for (let i = 0; i <= 80; i++) { const xx = x + i / 80 * w; let yy = cone(xx, cx, hw, mh, 1.5); if (Math.abs(xx - cx) < w * 0.2) yy = lerp(yy, -h * 0.1, coll); ctx.lineTo(xx, yb - yy); } ctx.lineTo(x + w, yb); ctx.closePath(); ctx.fill();
  if (coll > 0) { ctx.fillStyle = '#7A6450'; ctx.fillRect(cx - w * 0.2, yb, w * 0.4, h * 0.1 * coll + 2); }
  const chH = h * 0.11 * (1 - empt * 0.85); ctx.fillStyle = MAG; ctx.beginPath(); ctx.ellipse(cx, yb + h * 0.1 + h * 0.12, w * 0.22, Math.max(3, chH), 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, yb + h * 0.22, w * 0.22, h * 0.11, 0, 0, 7); ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
  if (coll < 0.3) { ctx.fillStyle = MAG; ctx.fillRect(cx - 4, yb - mh, 8, mh + h * 0.12); }
  if (coll > 0.2) { ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); [-1, 1].forEach((s) => { ctx.beginPath(); ctx.moveTo(cx + s * w * 0.2, yb - cone(cx + s * w * 0.2, cx, hw, mh, 1.5)); ctx.lineTo(cx + s * w * 0.2, yb + h * 0.2); ctx.stroke(); }); ctx.setLineDash([]); }
  if (empt > 0 && coll < 1) for (let i = 0; i < 16; i++) puff(ctx, cx + (R(i) - 0.5) * w * 0.14, yb - mh - R(i + 3) * h * 0.3 * Math.min(1, empt * 2), w * 0.04 + R(i + 5) * w * 0.05, ASH, 0.9 * (1 - coll)); }
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(ST, 98.82, 2.62, 0, lerp(95, 62, k), lerp(170, 220, k), lerp(50, 36, k)); G3.renderSet(ctx, ST, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DANAU TOBA · SUMATRA UTARA', 'Panjang ± 100 km');
    show(ctx, t, tw('Samosir', u(0)), 1e9, () => { const P = scr(ST, 98.72, 2.6, 0.05); tag(ctx, 'Pulau Samosir ≈ luas Singapura', P[0], P[1], DARK, { size: 20, align: 'center' }); });
    inset(ctx, 1300, 620, 560, 340, pe(t, u(2), 0.6), RED, () => { caldMini(ctx, 1300, 620, 560, 340, clamp((t - u(2)) / 5.5)); });
    show(ctx, t, u(2) + 0.6, 1e9, () => text(ctx, 'puncak runtuh ke dapur magmanya sendiri', 1300, 1010, fM(18, 700), '#fff'));
    show(ctx, t, u(1), 1e9, () => popAt(ctx, t, u(1), 560, 960, () => pill(ctx, 'bukan kawah biasa', 0, 0, DARK, 30)));
  }, { bg: false });
}
// ---------------------------------------------------------------- watak: magma → form
function sWatak(ctx, t) {
  scene(ctx, t, 'watak', () => { const a = SC.watak[0]; const yb = 760;
    const k1 = ease(pe(t, Math.min(u(6), a + 0.6), 1.6)), k2 = ease(pe(t, Math.min(u(7), a + 1.4), 1.6));
    if (k1 > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, k1 * 2); ctx.fillStyle = '#6E5A48'; ctx.beginPath(); ctx.moveTo(120, yb); for (let i = 0; i <= 100; i++) { const x = 120 + i * 8; ctx.lineTo(x, yb - cone(x, 520, 390 * k1 + 10, 110 * k1, 1.2)); } ctx.lineTo(920, yb); ctx.fill(); ctx.restore(); text(ctx, 'magma ENCER → landai & luas', 520, yb + 70, fS(30, 700), LAVA, 'center'); }
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, k2 * 2); ctx.fillStyle = '#5F4D3E'; ctx.beginPath(); ctx.moveTo(1000, yb); for (let i = 0; i <= 100; i++) { const x = 1000 + i * 8; ctx.lineTo(x, yb - cone(x, 1400, 260, 380 * k2, 1.6)); } ctx.lineTo(1800, yb); ctx.fill(); ctx.restore(); text(ctx, 'magma KENTAL + eksplosif → curam', 1400, yb + 70, fS(30, 700), RED, 'center');
      const kx = pe(t, tw('menghancurkan', u(7)), 1); if (kx > 0) { for (let i = 0; i < 18; i++) puff(ctx, 1400 + (R(i) - 0.5) * 120, yb - 400 - R(i + 2) * 240 * kx, 30 + R(i + 4) * 34, ASH, 0.9); ctx.fillStyle = D.bg; ctx.beginPath(); ctx.moveTo(1330, yb - 270); ctx.lineTo(1470, yb - 270); ctx.lineTo(1420, yb - 380 * k2 - 4); ctx.lineTo(1380, yb - 380 * k2 - 4); ctx.closePath(); ctx.globalAlpha = kx; ctx.fill(); ctx.globalAlpha = 1; } }
    if (PL.on) return; headline(ctx, 'Bentuk mengikuti watak magma', 120, 150, 56, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- strato: Merapi
function sStrato(ctx, t) {
  scene(ctx, t, 'strato', () => { const a = SC.strato[0], b = SC.strato[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SM, 110.446, -7.541, 0.2, lerp(20, 14, k), lerp(-30, 10, k), lerp(26, 20, k)); G3.renderSet(ctx, SM, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GUNUNG MERAPI · JAWA TENGAH', '1 · Gunung api strato · stratovolcano');
    inset(ctx, 1260, 300, 600, 420, pe(t, u(9), 0.6), BRN, () => { const yb = 690, cx = 1560; const n = Math.floor(clamp((t - u(9)) / 4) * 10); for (let i = 10; i >= 0; i--) { if (i > n) continue; const f = (i + 1) / 11; ctx.fillStyle = i % 2 ? '#B5443A' : '#A89880'; ctx.beginPath(); ctx.moveTo(cx - 280 * f, yb); for (let j = 0; j <= 40; j++) { const x = cx - 280 * f + j / 40 * 560 * f; ctx.lineTo(x, yb - cone(x, cx, 280 * f, 340 * f, 1.25)); } ctx.closePath(); ctx.fill(); } ctx.fillStyle = MAG; ctx.fillRect(cx - 5, yb - 340 * (n + 1) / 11, 10, 340 * (n + 1) / 11); text(ctx, 'lava', 1290, 360, fM(18, 700), '#B5443A'); text(ctx, 'piroklastik', 1290, 386, fM(18, 700), '#7A6A58'); });
    show(ctx, t, tw('berlapis.', u(9)), 1e9, () => tag(ctx, 'selang-seling lava & piroklastik = BERLAPIS', 1260, 780, BRN, { size: 20 }));
    show(ctx, t, u(10), 1e9, () => tag(ctx, 'kerucut curam & simetris', 1260, 840, DARK, { size: 20 }));
    show(ctx, t, u(11), 1e9, () => tag(ctx, 'khas zona subduksi', 1260, 900, RED, { size: 20 }));
    show(ctx, t, u(12), 1e9, () => { const L = ['Merapi', 'Semeru', 'Sindoro', 'Fuji (Jepang)']; L.forEach((s, i) => popAt(ctx, t, u(12) + i * 0.4, 200 + i * 300, 960, () => pill(ctx, s, 0, 0, i ? DARK : RED, 26))); });
    show(ctx, t, u(13), 1e9, () => tag(ctx, 'sebagian besar gunung api Indonesia', 120, 880, BRN, { size: 22 }));
  }, { bg: false });
}
// ---------------------------------------------------------------- shield: Mauna Loa
function sPerisai(ctx, t) {
  scene(ctx, t, 'perisai', () => { const a = SC.perisai[0], b = SC.perisai[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SH, -155.605, 19.475, 0, lerp(75, 62, k), lerp(60, 95, k), lerp(16, 12, k)); G3.renderSet(ctx, SH, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'MAUNA LOA · HAWAII', '2 · Gunung api perisai · shield volcano');
    inset(ctx, 120, 700, 1680, 300, pe(t, u(15), 0.6), LAVA, () => { const yb = 960; const s = ease(clamp((t - u(15)) / 2)); ctx.fillStyle = '#5B4636'; ctx.beginPath(); ctx.moveTo(160, yb); for (let i = 0; i <= 160; i++) { const x = 160 + i * 10; ctx.lineTo(x, yb - cone(x, 960, 800 * s + 1, 90 * s, 1.05)); } ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(130,100,80,0.9)'; ctx.beginPath(); ctx.moveTo(1580, yb); for (let i = 0; i <= 40; i++) { const x = 1580 + i * 5; ctx.lineTo(x, yb - cone(x, 1680, 100, 110, 1.3)); } ctx.closePath(); ctx.fill(); text(ctx, 'strato (skala sama)', 1680, 760, fM(16, 700), D.muted, 'center');
      const kf = clamp((t - u(16)) / 4); if (kf > 0) { ctx.strokeStyle = LAVA; ctx.lineWidth = 6; ctx.lineCap = 'round'; [-1, 1].forEach((sg) => { ctx.beginPath(); for (let f = 0; f <= kf; f += 0.02) { const x = 960 + sg * 790 * f; ctx.lineTo(x, yb - cone(x, 960, 800, 90, 1.05) - 4); } ctx.stroke(); }); ctx.lineCap = 'butt'; }
      text(ctx, 'lereng hanya beberapa derajat', 300, 790, fS(26, 700), DARK); });
    show(ctx, t, tw('perisai', u(15)), 1e9, () => tag(ctx, 'seperti perisai yang diletakkan di tanah', 120, 640, DARK, { size: 22 }));
    show(ctx, t, u(16), 1e9, () => tag(ctx, 'lava basaltik encer mengalir sangat jauh', 120, 580, LAVA, { size: 22 }));
    show(ctx, t, u(17), 1e9, () => { const P = scr(SH, -155.605, 19.475, 0.1); tag(ctx, 'Mauna Loa · terbesar di Bumi (volume)', P[0], P[1] - 30, RED, { size: 22, align: 'center' }); });
  }, { bg: false });
}
// ---------------------------------------------------------------- cinder cone: Batok in Tengger
function sSinder(ctx, t) {
  scene(ctx, t, 'sinder', () => { const a = SC.sinder[0], b = SC.sinder[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SB, 112.948, -7.948, 0, lerp(9, 6.5, k), lerp(150, 200, k), lerp(30, 24, k)); G3.renderSet(ctx, SB, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GUNUNG BATOK · KALDERA TENGGER', '3 · Kerucut sinder · cinder cone');
    show(ctx, t, a + 0.8, 1e9, () => { const P = scr(SB, 112.9475, -7.9505, 0.05); tag(ctx, 'Batok', P[0], P[1] - 20, DARK, { size: 22, align: 'center' }); const Q = scr(SB, 112.953, -7.942, 0.05); tag(ctx, 'kawah Bromo', Q[0], Q[1] - 20, RED, { size: 20, align: 'center' }); });
    inset(ctx, 1300, 300, 560, 380, pe(t, u(19), 0.6), ASH, () => { const yb = 640, cx = 1580; const g = ease(clamp((t - u(19)) / 5)); ctx.fillStyle = '#4A3E36'; ctx.beginPath(); ctx.moveTo(cx - 230, yb); ctx.lineTo(cx - 40, yb - 190 * g); ctx.lineTo(cx + 40, yb - 190 * g); ctx.lineTo(cx + 230, yb); ctx.closePath(); ctx.fill(); for (let i = 0; i < 40; i++) { const ph = (t * 0.8 + R(i)) % 1; const ang = -Math.PI / 2 + (R(i + 1) - 0.5) * 1.4, v = 300 + R(i + 2) * 120; const x = cx + Math.cos(ang) * v * ph, y = yb - 190 * g + Math.sin(ang) * v * ph + 560 * ph * ph; if (y < yb) dot(ctx, x, y, 4 + R(i + 3) * 4, ph < 0.4 ? LAVA : '#3A302A'); } text(ctx, 'lapili & skoria jatuh di sekitar lubang', 1320, 670, fM(17, 700), '#fff'); });
    show(ctx, t, tw('kecil', u(19)), 1e9, () => tag(ctx, 'kecil · curam · piroklastik lepas', 1300, 760, DARK, { size: 22 }));
    show(ctx, t, u(20), 1e9, () => tag(ctx, 'sering muncul di lereng gunung api yang lebih besar', 120, 960, BRN, { size: 22 }));
  }, { bg: false });
}
// ---------------------------------------------------------------- lava dome on Merapi
function sKubah(ctx, t) {
  scene(ctx, t, 'kubah', () => { const a = SC.kubah[0], b = SC.kubah[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SM, 110.446, -7.541, 0.25, lerp(6, 4.2, k), lerp(160, 200, k), lerp(30, 24, k)); G3.renderSet(ctx, SM, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PUNCAK MERAPI', '4 · Kubah lava · lava dome');
    inset(ctx, 120, 560, 900, 420, pe(t, u(22), 0.6), RED, () => { const yb = 900, cx = 520; ctx.fillStyle = '#6E5A48'; ctx.beginPath(); ctx.moveTo(140, yb); ctx.lineTo(cx - 90, 700); ctx.lineTo(cx + 90, 700); ctx.lineTo(1000, yb); ctx.closePath(); ctx.fill(); ctx.fillStyle = MAG; ctx.fillRect(cx - 10, 700, 20, 300);
      const g = ease(clamp((t - u(22)) / 4)); const col = clamp((t - u(23) - 0.8) / 3.5); ctx.fillStyle = '#3E302A'; ctx.beginPath(); ctx.ellipse(cx, 700, 120 * g, 90 * g, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = 'rgba(255,120,30,0.8)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx, 700, (30 + i * 22) * g, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      if (col > 0) { ctx.fillStyle = '#F1EEE8'; ctx.beginPath(); ctx.moveTo(cx + 20, 700 - 90 * g); ctx.lineTo(cx + 130 * g, 700); ctx.lineTo(cx + 40, 700); ctx.closePath(); ctx.globalAlpha = col; ctx.fill(); ctx.globalAlpha = 1; for (let i = 0; i < 34; i++) { const f = clamp(col * 1.3 - i / 34 * 0.3); if (f <= 0) continue; const x = cx + 110 + f * 360, y = 700 + f * 200 - R(i) * 40; puff(ctx, x + (R(i + 2) - 0.5) * 40, y, 22 + R(i + 5) * 24 + f * 24, '#8D857C', 0.85); } tag(ctx, 'awan panas guguran', cx + 220, 640, RED, { size: 20 }); }
      text(ctx, 'lava sangat kental menumpuk di atas kepundan', 150, 600, fM(18, 700), DARK); });
  }, { bg: false });
}
// ---------------------------------------------------------------- caldera: 4 stages → Toba → Tengger
function sKaldera(ctx, t) {
  scene(ctx, t, 'kaldera', () => { const a = SC.kaldera[0];
    if (t < u(27) - 0.2) { ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
      const STG = [['1', 'dapur magma penuh', a + 0.4], ['2', 'letusan besar mengosongkan dapur', tw('besar', u(25))], ['3', 'atap tak tertopang → runtuh', tw('runtuh', u(25))], ['4', 'cekungan besar · sering terisi air', tw('runtuhan,', u(26))]];
      STG.forEach(([n, s, ti], i) => { const kk = pp(t, ti); if (kk <= 0) return; const x = 120 + i * 430, y = 290, w = 400, h = 400; ctx.save(); ctx.globalAlpha *= Math.min(1, kk); panel(ctx, x - 6, y - 6, w + 12, h + 80, { acc: i === 2 ? RED : BRN }); ctx.save(); rrect(ctx, x, y, w, h, 8); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); const kk2 = i === 0 ? 0 : i === 1 ? 0.2 + 0.25 * clamp((t - ti) / 3) : i === 2 ? 0.5 + 0.4 * clamp((t - ti) / 3) : 1; caldMini(ctx, x, y, w, h, kk2); if (i === 3) { ctx.fillStyle = WAT; const cx = x + w / 2, yb = y + h * 0.62; ctx.fillRect(cx - w * 0.2, yb + h * 0.03, w * 0.4, h * 0.07); } ctx.restore(); ctx.fillStyle = i === 2 ? RED : BRN; ctx.beginPath(); ctx.arc(x + 30, y + h + 40, 22, 0, 7); ctx.fill(); text(ctx, n, x + 30, y + h + 49, fS(26, 700), '#fff', 'center'); text(ctx, s, x + 64, y + h + 48, fS(19, 700), D.fg); ctx.restore(); });
      show(ctx, t, tw('beberapa', u(25)), 1e9, () => tag(ctx, 'diameter beberapa – puluhan km', 120, 860, DARK, { size: 22 }));
      show(ctx, t, u(26), 1e9, () => popAt(ctx, t, u(26), 960, 960, () => pill(ctx, 'kaldera = RUNTUHAN, bukan ledakan yang melubangi', 0, 0, RED, 30)));
      if (PL.on) return; headline(ctx, '5 · Kaldera', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'caldera', 470, 150, fF(36), PUR)); return; }
    if (t < u(29) - 0.2) { const k = ease(clamp((t - u(27)) / 10)); EA.orbit(ST, 98.75, 2.6, 0, lerp(70, 48, k), lerp(230, 260, k), lerp(34, 26, k)); G3.renderSet(ctx, ST, t, 0); if (PL.on) return;
      cap(ctx, t, u(27), 'DANAU TOBA', 'Kaldera Kuarter terbesar · ± 74.000 tahun lalu');
      show(ctx, t, u(28), 1e9, () => { const P = scr(ST, 98.72, 2.6, 0.05); popAt(ctx, t, u(28), P[0], P[1] - 40, () => pill(ctx, 'Samosir · dasar kaldera yang terangkat lagi', 0, 0, DARK, 24)); const k2 = clamp((t - u(28)) / 2); for (let i = 0; i < 3; i++) arrow(ctx, P[0] - 60 + i * 60, P[1] + 140, P[0] - 60 + i * 60, P[1] + 140 - 70 * k2, MAG, 6, 16); }); return; }
    const k = ease(clamp((t - u(29)) / 8)); EA.orbit(SB, 112.95, -7.94, 0, lerp(22, 16, k), lerp(200, 230, k), lerp(42, 32, k)); G3.renderSet(ctx, SB, t, 0); if (PL.on) return;
    cap(ctx, t, u(29), 'KALDERA TENGGER · JAWA TIMUR', 'Bromo tumbuh di dalam kaldera');
    show(ctx, t, u(29) + 0.4, 1e9, () => { const P = scr(SB, 112.953, -7.942, 0.05); tag(ctx, 'Bromo', P[0], P[1] - 20, RED, { size: 22, align: 'center' }); const Q = scr(SB, 112.925, -7.935, 0.02); tag(ctx, 'lautan pasir (dasar kaldera)', Q[0], Q[1], DARK, { size: 20, align: 'center' }); });
    show(ctx, t, tw('Batur', u(29)), 1e9, () => { ['Batur · Bali', 'Rinjani · Segara Anak', 'Tambora'].forEach((s, i) => popAt(ctx, t, tw('Batur', u(29)) + i * 0.8, 340 + i * 420, 980, () => pill(ctx, s, 0, 0, DARK, 26))); });
  }, { bg: false });
}
// ---------------------------------------------------------------- maar
function sMaar(ctx, t) {
  scene(ctx, t, 'maar', () => { const a = SC.maar[0]; const yS = 560, X0 = 120, X1 = 1800, cx = 900;
    const sky = ctx.createLinearGradient(0, 240, 0, yS); sky.addColorStop(0, '#D7E6F0'); sky.addColorStop(1, '#EEF3F6'); ctx.fillStyle = sky; ctx.fillRect(X0, 240, X1 - X0, yS - 240);
    ctx.fillStyle = '#B9A27A'; ctx.fillRect(X0, yS, X1 - X0, 120); ctx.fillStyle = '#8FB3C8'; ctx.fillRect(X0, yS + 120, X1 - X0, 110); ctx.fillStyle = '#9A8462'; ctx.fillRect(X0, yS + 230, X1 - X0, 250);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(X0 + R(i) * (X1 - X0), yS + 130 + R(i + 4) * 90, 14, 3); }
    text(ctx, 'air tanah', X1 - 160, yS + 186, fM(18, 700), BLU);
    const kr = ease(pe(t, u(31), 2.2)); const dyk = lerp(yS + 480, yS + 140, kr); ctx.fillStyle = MAG; ctx.fillRect(cx - 14, dyk, 28, yS + 480 - dyk);
    const kx = clamp((t - tw('ledakan', u(31))) / 2.2); const kc = clamp((t - u(32)) / 2.5);
    if (kx > 0) { const rr = 170 * Math.min(1, kx * 1.4); ctx.fillStyle = '#E8DCC0'; ctx.beginPath(); ctx.moveTo(cx - rr - 120, yS); ctx.quadraticCurveTo(cx - rr - 40, yS - 40, cx - rr, yS - 30); ctx.lineTo(cx - rr * 0.8, yS + 20); ctx.quadraticCurveTo(cx, yS + 130 * Math.min(1, kx * 1.4), cx + rr * 0.8, yS + 20); ctx.lineTo(cx + rr, yS - 30); ctx.quadraticCurveTo(cx + rr + 40, yS - 40, cx + rr + 120, yS); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#EEF3F6'; ctx.beginPath(); ctx.moveTo(cx - rr * 0.8, yS + 20); ctx.quadraticCurveTo(cx, yS + 130 * Math.min(1, kx * 1.4), cx + rr * 0.8, yS + 20); ctx.lineTo(cx + rr, yS - 30); ctx.lineTo(cx - rr, yS - 30); ctx.closePath(); ctx.fill();
      if (kx < 1) for (let i = 0; i < 24; i++) puff(ctx, cx + (R(i) - 0.5) * 260 * kx, yS - 40 - R(i + 2) * 300 * kx, 24 + R(i + 4) * 40, i % 2 ? '#F4F4F2' : '#A8A098', 1 - kx);
      if (kc > 0) { ctx.fillStyle = WAT; ctx.beginPath(); ctx.moveTo(cx - rr * 0.72, yS + 30); ctx.quadraticCurveTo(cx, yS + 30 + 90 * kc, cx + rr * 0.72, yS + 30); ctx.closePath(); ctx.fill(); }
      show(ctx, t, tw('tanggul', u(32)), 1e9, () => tag(ctx, 'tanggul rendah (tuff ring)', cx + rr + 40, yS - 60, DARK, { size: 20 })); show(ctx, t, tw('dangkal,', u(32)), 1e9, () => tag(ctx, 'kawah dangkal', cx - 90, yS + 170, BRN, { size: 20 })); }
    show(ctx, t, tw('bertemu', u(31)), tw('ledakan', u(31)) + 1.5, () => tag(ctx, 'magma bertemu air tanah → uap meledak', cx + 60, yS + 120, RED, { size: 22 }));
    show(ctx, t, u(31), 1e9, () => { panel(ctx, 120, 260, 720, 80, { acc: RED }); text(ctx, 'satu letusan FREATOMAGMATIK', 150, 312, fS(28, 700), RED); });
    show(ctx, t, u(33), 1e9, () => { ['Ranu-ranu G. Lamongan', 'Danau maar Eifel, Jerman'].forEach((s, i) => popAt(ctx, t, u(33) + i * 1.2, 520 + i * 760, 1000, () => pill(ctx, s, 0, 0, i ? DARK : BLU, 28))); });
    if (PL.on) return; headline(ctx, '6 · Maar', 120, 150, 58, D.fg, t, a + 0.1);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  if (k === 0) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); caldMini(ctx, 160, 140, 1600, 900, 1); ctx.fillStyle = WAT; ctx.fillRect(960 - 320, 140 + 900 * 0.65, 640, 60); return; }
  const yb = 980; const P = k === 1 ? [[960, 900, 220, 1.05, '#5B4636']] : [[420, 220, 640, 1.3, '#5F4D3E'], [1000, 520, 240, 1.2, '#4A3E36'], [1520, 360, 380, 1.5, '#6E5A48']]; P.forEach(([cx, hw, hh, pw, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - hw * 1.6, yb); for (let i = 0; i <= 120; i++) { const x = cx - hw * 1.6 + i / 120 * hw * 3.2; ctx.lineTo(x, yb - cone(x, cx, k === 1 ? 900 : hw * 1.3, hh, pw)); } ctx.closePath(); ctx.fill(); }); ctx.fillStyle = '#4A5A30'; ctx.fillRect(0, yb, W, H - yb); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-18', title: 'Bentuk Gunung Api', sub: 'strato · perisai · kerucut sinder · kubah lava · kaldera · maar', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 5 · Tenaga endogen', next: 'B05-19 · Produk, Gejala Pascavulkanik, dan Manfaat',
  gl: (t) => ['hook', 'strato', 'perisai', 'sinder', 'kubah', 'kaldera'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8) && !(SC.kaldera && t >= SC.kaldera[0] - 0.1 && t < u(27) - 0.2),
  SCN: [['hook', 0], ['watak', 5], ['strato', 8], ['perisai', 14], ['sinder', 18], ['kubah', 21], ['kaldera', 24], ['maar', 30], ['soal', 34], ['jebakan', 41], ['ringkas', 50], ['outro', 57]],
  TERMS: [['Gunung api strato', 'stratovolcano', '', 8], ['Gunung api perisai', 'shield volcano', '', 14], ['Kerucut sinder', 'cinder cone', '', 18], ['Kubah lava', 'lava dome', '', 21], ['Kaldera', 'caldera', '', 24], ['Maar', 'maar', '', 30]],
  soal: {
    q: 'Danau Toba di Sumatra Utara terbentuk sebagai?',
    opts: ['Maar akibat satu letusan freatomagmatik', 'Kawah puncak gunung api strato', 'Kaldera akibat runtuhnya puncak setelah dapur magma kosong', 'Danau tektonik murni tanpa aktivitas vulkanik', 'Kerucut sinder yang terisi air'], ans: 2, optFs: 26,
    ansT: () => u(38),
    steps: () => [[u(39), 'letusan ± 74.000 th lalu mengosongkan dapur magma → atap runtuh', 0, 26], [u(40), 'dikontrol juga oleh sesar → kaldera vulkanotektonik', 1, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(43), 'Kaldera = kawah', 'Kawah: lubang keluarnya material, kecil · Kaldera: jauh lebih besar, terbentuk karena RUNTUHAN', u(44)], [u(47), 'Gunung api perisai itu kecil karena lerengnya landai', 'Justru termasuk gunung api TERBESAR; landai karena lava encer mengalir jauh', u(48)]] },
  ringkas: { items: () => [[u(51), 'Strato: berlapis, curam, khas subduksi (Merapi)'], [u(52), 'Perisai: landai & luas, lava basaltik encer (Mauna Loa)'], [u(53), 'Kerucut sinder kecil, piroklastik lepas · kubah lava: lava sangat kental'], [u(55), 'Kaldera: puncak runtuh (Toba, Tengger, Rinjani) · maar: satu letusan freatomagmatik']] },
  scenes: { hero: sHero, hook: sHook, watak: sWatak, strato: sStrato, perisai: sPerisai, sinder: sSinder, kubah: sKubah, kaldera: sKaldera, maar: sMaar },
  async init() {
    await G3.initGL({ exposure: 0.85 });
    const Td = await EA.loadEarth('toba'); ST = EA.earthSet(Td, { exag: 2.0, sunEl: 38, sunAz: 120, fogNear: 60, fogFar: 220, exposure: 1.1 });
    const Md = await EA.loadEarth('merapi'); SM = EA.earthSet(Md, { exag: 1.4, sunEl: 40, sunAz: 120, fogNear: 30, fogFar: 100, exposure: 1.1 });
    const Hd = await EA.loadEarth('maunaloa'); for (let i = 0; i < Hd.dem.length; i++) if (Hd.dem[i] < 1) Hd.dem[i] = -1.5; SH = EA.earthSet(Hd, { exag: 1.6, sunEl: 34, sunAz: 120, sea: 0, fogNear: 90, fogFar: 260, exposure: 1.05 }); EA.waterTex(SH, 200);
    const Bd = await EA.loadEarth('bromo'); SB = EA.earthSet(Bd, { exag: 1.6, sunEl: 40, sunAz: 120, fogNear: 20, fogFar: 70, exposure: 1.1 }); },
});
