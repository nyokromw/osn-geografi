// B04-09 · Biomagnifikasi dan Remediasi · OSNGEO.id — Bab 4 (kit4): Teluk Minamata (3-D), bioakumulasi vs biomagnifikasi, tiga syarat, aturan 10% dan racun, DDT di estuari, limbah B3, plume air tanah, bio- vs fitoremediasi.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 322.8;
const ACC = '#7A3E8A', RED = '#C8452B', GRN = '#2F8A55', DARK = '#1C2A30', SEA = '#2F79A8', SUN = '#E9A520', HG = '#9AA3AD', TOX = '#B0279A', SOIL = '#8A6A48';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
const puff = (ctx, x, y, r, col, a = 0.5) => { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); };
const dots = (ctx, x, y, rx, ry, n, seed = 0, r = 4, col = TOX) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = hash01(i, seed) * 6.283, d = Math.sqrt(hash01(i, seed + 1)); ctx.beginPath(); ctx.arc(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, r, 0, 7); ctx.fill(); } };
const bird = (ctx, x, y, s, col = '#E8E2D6') => { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, s * 0.42, s * 0.2, -0.1, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + s * 0.38, y - s * 0.14, s * 0.13, 0, 7); ctx.fill(); ctx.fillStyle = SUN; ctx.beginPath(); ctx.moveTo(x + s * 0.5, y - s * 0.16); ctx.lineTo(x + s * 0.72, y - s * 0.1); ctx.lineTo(x + s * 0.5, y - s * 0.08); ctx.fill(); ctx.fillStyle = '#5E6B70'; ctx.beginPath(); ctx.moveTo(x - s * 0.15, y - s * 0.05); ctx.lineTo(x + s * 0.15, y - s * 0.05); ctx.lineTo(x - s * 0.1, y - s * 0.45); ctx.fill(); ctx.fillStyle = DARK; ctx.fillRect(x - s * 0.05, y + s * 0.18, 4, s * 0.25); ctx.fillRect(x + s * 0.08, y + s * 0.18, 4, s * 0.25); ctx.restore(); };
const plank = (ctx, x, y, s, t) => B.plankton(ctx, x, y, s, t);
// ---------------------------------------------------------------- hook: Teluk Minamata (3-D)
const MB = [130.385, 32.2], OUT = [130.398, 32.197];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, MB[0], MB[1], 0, lerp(26, 18, k), lerp(-150, -120, k), lerp(48, 38, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'TELUK MINAMATA · JEPANG', 'Tahun 1950-an');
    const [ox, oy, ok] = scr(OUT[0], OUT[1], 0.01);
    if (ok) { show(ctx, t, u(2), 1e9, () => { const p = clamp((t - u(2)) / 6); for (let i = 0; i < 26; i++) { const q = clamp(p * 1.3 - hash01(i) * 0.3); const ang = 2.6 + (hash01(i, 2) - 0.5) * 1.2; puff(ctx, ox + Math.cos(ang) * q * 260, oy + Math.sin(ang) * q * 110, 26 + q * 30, 'rgba(176,39,154,1)', 0.35 * (1 - q * 0.5)); } R.factory(ctx, ox + 40, oy - 40, 90, '#4A4A4A', t); tag(ctx, 'limbah merkuri (Hg)', ox + 90, oy - 70, TOX, { size: 20 }); }); }
    show(ctx, t, u(0) + 3, 1e9, () => { const x0 = W - 540, y0 = 260; panel(ctx, x0, y0, 480, 150, { acc: SUN }); text(ctx, 'KUCING "MENARI"', x0 + 28, y0 + 46, fM(18, 700), '#B07A10'); text(ctx, 'lalu mati', x0 + 28, y0 + 110, fS(40, 700), D.fg); });
    show(ctx, t, u(1), 1e9, () => { const x0 = W - 540, y0 = 430; panel(ctx, x0, y0, 480, 150, { acc: RED }); text(ctx, 'NELAYAN & ANAK', x0 + 28, y0 + 46, fM(18, 700), RED); text(ctx, 'kejang, lumpuh', x0 + 28, y0 + 110, fS(40, 700), D.fg); });
    show(ctx, t, u(3), 1e9, () => { const x0 = 64, y0 = 640; panel(ctx, x0, y0, 560, 140, { acc: SEA }); text(ctx, 'HG DI AIR LAUT', x0 + 28, y0 + 46, fM(18, 700), SEA); text(ctx, 'sangat kecil', x0 + 28, y0 + 106, fS(40, 700), D.fg); });
    show(ctx, t, u(4), 1e9, () => { const x0 = 64, y0 = 800; panel(ctx, x0, y0, 560, 140, { acc: TOX }); text(ctx, 'IKAN · KUCING · MANUSIA', x0 + 28, y0 + 46, fM(18, 700), TOX); text(ctx, 'ribuan kali lipat', x0 + 28, y0 + 106, fS(40, 700), TOX); });
    show(ctx, t, u(5), 1e9, () => pill(ctx, 'encer → pekat?', W - 300, 660, ACC, 34));
  }, { bg: false });
}
// ---------------------------------------------------------------- bioaccumulation vs biomagnification
const CH = [['plankton', 0], ['ikan kecil', 1], ['ikan besar', 2], ['burung', 3]];
function chainIcon(ctx, i, x, y, s, t) { if (i === 0) plank(ctx, x, y, s, t); else if (i === 3) bird(ctx, x, y, s); else R.fish(ctx, x, y, s * (i === 1 ? 0.7 : 1.1), i === 1 ? '#8FB5C9' : '#4F7F9A', t + i); }
function sIstilah(ctx, t) {
  scene(ctx, t, 'istilah', () => { const a = SC.istilah[0];
    headline(ctx, 'Dua istilah yang sering tertukar', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(9), 1e9, () => { const x0 = 140, y0 = 260, w = 640, h = 680; panel(ctx, x0, y0, w, h, { acc: SUN }); text(ctx, 'BIOAKUMULASI', x0 + 30, y0 + 60, fS(40, 700), DARK); text(ctx, 'bioaccumulation', x0 + 30, y0 + 104, fF(28), ACC);
      const age = clamp((t - u(9) - 1) / 6); [0.2, 0.55, 0.95].forEach((s, j) => { const x = x0 + 120 + j * 200, y = y0 + 330; const sz = 70 + j * 35; R.fish(ctx, x, y, sz, '#8FB5C9', t + j); ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, sz * 0.32, sz * 0.16, 0, 0, 7); ctx.clip(); dots(ctx, x, y, sz * 0.3, sz * 0.15, Math.round(4 + 26 * Math.min(age, s + 0.05) * (j + 1) / 3), j * 5, 3); ctx.restore(); text(ctx, ['muda', 'dewasa', 'tua'][j], x, y + 90, fM(18, 700), D.muted, 'center'); });
      drawOn(ctx, [[x0 + 60, y0 + 470], [x0 + 580, y0 + 470]], age, D.muted, 3); text(ctx, 'umur →', x0 + 580, y0 + 500, fM(16, 700), D.muted, 'right');
      text(ctx, 'masuk > keluar', x0 + 30, y0 + 570, fS(30, 700), D.fg); show(ctx, t, u(11), 1e9, () => pill(ctx, 'satu individu', x0 + 320, y0 + 630, SUN, 26)); });
    show(ctx, t, u(10), 1e9, () => { const x0 = 820, y0 = 260, w = 960, h = 680; panel(ctx, x0, y0, w, h, { acc: TOX }); text(ctx, 'BIOMAGNIFIKASI', x0 + 30, y0 + 60, fS(40, 700), DARK); text(ctx, 'biomagnification', x0 + 30, y0 + 104, fF(28), ACC);
      CH.forEach(([nm, i]) => { const kk = pe(t, u(10) + 0.6 + i * 0.6, 0.5); if (kk <= 0) return; const x = x0 + 130 + i * 230, y = y0 + 500 - i * 90; ctx.save(); ctx.globalAlpha *= kk; chainIcon(ctx, i, x, y, 90 + i * 12, t); dots(ctx, x, y - 70, 40, 14, [2, 6, 18, 50][i], i * 9, 3.5); text(ctx, nm, x, y + 80, fS(24, 700), D.fg, 'center'); if (i) { ctx.strokeStyle = D.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 160, y + 70); ctx.lineTo(x - 60, y + 10); ctx.stroke(); } ctx.restore(); });
      show(ctx, t, u(11) + 1.5, 1e9, () => pill(ctx, 'sepanjang rantai makanan', x0 + 480, y0 + 630, TOX, 26)); });
  });
}
// ---------------------------------------------------------------- three conditions
function sSyarat(ctx, t) {
  scene(ctx, t, 'syarat', () => { const a = SC.syarat[0];
    headline(ctx, 'Tiga syarat biomagnifikasi', 140, 150, 60, D.fg, t, a + 0.1);
    const C = [['PERSISTEN', 'tidak mudah terurai', 14, '#5E6B70'], ['LARUT LEMAK', 'tersimpan di jaringan lemak', 15, SUN], ['BERACUN', 'merusak makhluk hidup', 16, RED]];
    C.forEach(([h1, s, k, col], i) => show(ctx, t, u(k) - 0.1, 1e9, () => { const x0 = 140 + i * 556, y0 = 260; panel(ctx, x0, y0, 528, 420, { acc: col }); const cx = x0 + 264, cy = y0 + 160;
      if (i === 0) { ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, 80, 0, 7); ctx.stroke(); const ang = t * 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * 60, cy + Math.sin(ang) * 60); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 45); ctx.stroke(); text(ctx, '∞', cx + 110, cy - 50, fS(48, 700), col); }
      if (i === 1) { ctx.fillStyle = '#F2D27A'; ctx.beginPath(); ctx.ellipse(cx, cy, 120, 80, 0, 0, 7); ctx.fill(); dots(ctx, cx, cy, 100, 60, 26, 3, 6); I.drop(ctx, cx + 170, cy + 20, 60, '#9DC3DC'); text(ctx, 'urin ✗', cx + 170, cy + 90, fM(18, 700), RED, 'center'); }
      if (i === 2) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy - 10, 70, 0, 7); ctx.fill(); ctx.fillRect(cx - 40, cy + 40, 80, 40); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - 26, cy - 14, 16, 0, 7); ctx.arc(cx + 26, cy - 14, 16, 0, 7); ctx.fill(); }
      text(ctx, String(i + 1) + ' · ' + h1, x0 + 30, y0 + 320, fS(38, 700), DARK); text(ctx, s, x0 + 30, y0 + 370, fS(26, 700), D.muted); }));
    show(ctx, t, u(17), 1e9, () => { const x0 = 140, y0 = 710; panel(ctx, x0, y0, 1640, 230, { acc: TOX }); text(ctx, 'CONTOH', x0 + 30, y0 + 50, fM(18, 700), TOX); ['DDT', 'PCB', 'metilmerkuri'].forEach((s, j) => pop(ctx, t, tw(['DDT,', 'PCB,', 'metilmerkuri.'][j], u(17)), x0 + 160 + j * 240, y0 + 120, () => pill(ctx, s, x0 + 160 + j * 240, y0 + 120, TOX, 30)));
      show(ctx, t, u(18), 1e9, () => { const x1 = x0 + 900; text(ctx, 'Hg', x1, y0 + 130, fS(60, 700), HG); drawOn(ctx, [[x1 + 110, y0 + 110], [x1 + 300, y0 + 110]], pe(t, u(18) + 0.5, 1), DARK, 5); B.bacteria(ctx, x1 + 205, y0 + 160, 40, t); text(ctx, 'CH₃Hg⁺', x1 + 330, y0 + 130, fS(56, 700), TOX); text(ctx, 'bakteri di sedimen · paling mudah diserap', x1, y0 + 200, fM(18, 700), D.muted); }); });
  });
}
// ---------------------------------------------------------------- why concentration rises
function sNaik(ctx, t) {
  scene(ctx, t, 'naik', () => { const a = SC.naik[0];
    headline(ctx, 'Kenapa makin ke atas makin pekat?', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1100, h = 680; panel(ctx, x0, y0, w, h, {});
    show(ctx, t, u(21), 1e9, () => { const p = clamp((t - u(21) - 0.5) / 7); const bx = x0 + 820, by = y0 + 340;
      for (let i = 0; i < 40; i++) { const sx = x0 + 80 + (i % 8) * 70, sy = y0 + 110 + Math.floor(i / 8) * 110; const q = clamp(p * 1.6 - (i / 40) * 0.6); const x = lerp(sx, bx, E.inCubic(q)), y = lerp(sy, by, E.inCubic(q)); if (q < 1) { ctx.save(); ctx.globalAlpha *= 1 - q * 0.7; R.fish(ctx, x, y, 46, '#8FB5C9', t + i); ctx.restore(); ctx.fillStyle = TOX; ctx.beginPath(); ctx.arc(x, y - 4, 4.5, 0, 7); ctx.fill(); } }
      R.fish(ctx, bx, by, 230, '#4F7F9A', t); ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, 72, 36, 0, 0, 7); ctx.clip(); dots(ctx, bx, by, 70, 34, Math.round(40 * p), 11, 5); ctx.restore(); text(ctx, 'ikan besar', bx, by + 150, fS(28, 700), D.fg, 'center'); text(ctx, '± 40 ikan kecil', x0 + 330, y0 + 650, fM(18, 700), D.muted, 'center'); });
    show(ctx, t, u(22), 1e9, () => { const x1 = 1280; panel(ctx, x1, 260, 500, 320, { acc: SUN }); text(ctx, 'ENERGI', x1 + 30, 306, fM(18, 700), '#B07A10'); text(ctx, 'hilang ± 90%', x1 + 30, 380, fS(40, 700), D.fg); text(ctx, 'sebagai panas', x1 + 30, 430, fS(26, 700), D.muted); for (let i = 0; i < 5; i++) { const ph = (t * 0.5 + i * 0.2) % 1; ctx.strokeStyle = `rgba(233,165,32,${1 - ph})`; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(x1 + 320 + i * 30 + (k % 2 ? 8 : -8), 540 - ph * 120 - k * 12); ctx.stroke(); } });
    show(ctx, t, tw('racunnya', u(22)), 1e9, () => { const x1 = 1280; panel(ctx, x1, 610, 500, 330, { acc: TOX }); text(ctx, 'RACUN', x1 + 30, 656, fM(18, 700), TOX); text(ctx, 'tertinggal', x1 + 30, 730, fS(40, 700), TOX); text(ctx, 'menumpuk di pemangsa', x1 + 30, 780, fS(26, 700), D.muted); show(ctx, t, u(23), 1e9, () => pill(ctx, 'energi turun · racun naik', x1 + 250, 880, TOX, 24)); });
  });
}
// ---------------------------------------------------------------- DDT in an estuary
const DDT = [['air', 0.00005, 25, '0,00005'], ['plankton', 0.04, 26, '0,04'], ['ikan kecil', 0.5, 27, '0,5'], ['ikan besar', 2, 28, '2'], ['burung pemakan ikan', 25, 29, '25']];
function sDdt(ctx, t) {
  scene(ctx, t, 'ddt', () => { const a = SC.ddt[0];
    headline(ctx, 'DDT di sebuah estuari', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(24) + 1, 1e9, () => text(ctx, 'Long Island, Amerika Serikat · ppm', 140, 220, fF(30), ACC));
    const x0 = 140, y0 = 260, w = 1160, h = 680; panel(ctx, x0, y0, w, h, {}); text(ctx, 'KONSENTRASI DDT (ppm) · skala logaritma', x0 + 30, y0 + 50, fM(18, 700), ACC);
    const lx = x0 + 330, lw = 760, lg = (v) => (Math.log10(v) + 5) / 6.6; // 1e-5 .. ~40
    show(ctx, t, u(25) - 0.2, 1e9, () => { [0.0001, 0.01, 1, 100].forEach((v) => { if (lg(v) > 1) return; const x = lx + lg(v) * lw; ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, y0 + 80, 1, 520); text(ctx, String(v).replace('.', ','), x, y0 + 630, fM(16, 700), D.muted, 'center'); }); });
    DDT.forEach(([nm, v, k, lbl], i) => show(ctx, t, u(k) - 0.1, 1e9, () => { const y = y0 + 110 + i * 100; const ww = lw * lg(v) * pe(t, u(k), 0.8); const col = i === 4 ? TOX : i === 0 ? SEA : '#9A6AA8'; ctx.fillStyle = col; rrect(ctx, lx, y, Math.max(8, ww), 56, 8); ctx.fill(); text(ctx, nm, lx - 20, y + 38, fS(26, 700), D.fg, 'right'); text(ctx, lbl, lx + ww + 14, y + 40, fS(30, 700), col);
      if (i === 0) plank(ctx, -100, -100, 1, t); }));
    show(ctx, t, u(29) + 1.2, 1e9, () => { const x1 = 1340; panel(ctx, x1, 260, 440, 300, { acc: TOX }); text(ctx, 'AIR → BURUNG', x1 + 30, 306, fM(18, 700), TOX); text(ctx, '500.000×', x1 + 30, 400, fS(64, 700), TOX); text(ctx, '25 ÷ 0,00005', x1 + 30, 460, fM(22, 700), D.muted); });
    show(ctx, t, u(30), 1e9, () => { const x1 = 1340; panel(ctx, x1, 580, 440, 360, { acc: SUN }); const cx = x1 + 140, cy = 760; ctx.fillStyle = '#EFE6D2'; ctx.beginPath(); ctx.ellipse(cx, cy, 60, 80, 0, 0, 7); ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 55, cy); ctx.lineTo(cx - 25, cy - 18); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx + 25, cy - 14); ctx.lineTo(cx + 58, cy + 4); ctx.stroke(); text(ctx, 'cangkang', x1 + 230, 730, fS(28, 700), D.fg); text(ctx, 'tipis, pecah', x1 + 230, 770, fS(28, 700), RED);
      show(ctx, t, u(31), 1e9, () => { I.book(ctx, x1 + 80, 890, 70, '#2F6F5A'); text(ctx, 'Silent Spring · 1962', x1 + 140, 900, fS(26, 700), D.fg); text(ctx, 'Rachel Carson', x1 + 140, 928, fF(22), ACC); }); });
  });
}
// ---------------------------------------------------------------- B3 hazardous waste
const HZ = [['mudah meledak', 'meledak,'], ['mudah menyala', 'menyala,'], ['reaktif', 'reaktif,'], ['infeksius', 'infeksius,'], ['korosif', 'korosif,'], ['beracun', 'beracun.']];
function hzIcon(ctx, i, x, y, s) { ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = DARK; ctx.strokeStyle = DARK; ctx.lineWidth = 4; const r = s * 0.38;
  if (i === 0) { ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.fill(); }
  if (i === 1) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + r, y, x + r * 0.5, y + r); ctx.lineTo(x - r * 0.5, y + r); ctx.quadraticCurveTo(x - r, y, x, y - r); ctx.fill(); }
  if (i === 2) { ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.stroke(); }
  if (i === 3) { for (let k = 0; k < 3; k++) { const a = k * 2.094 - 1.57; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.45, 0, 7); ctx.stroke(); } }
  if (i === 4) { ctx.fillRect(x - r, y + r * 0.5, r * 2, r * 0.3); for (let k = 0; k < 3; k++) I.drop(ctx, x - r * 0.6 + k * r * 0.6, y - r * 0.2, r * 0.6, DARK); }
  if (i === 5) { ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.6, 0, 7); ctx.fill(); ctx.fillRect(x - r * 0.35, y + r * 0.2, r * 0.7, r * 0.4); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.22, y - r * 0.25, r * 0.16, 0, 7); ctx.arc(x + r * 0.22, y - r * 0.25, r * 0.16, 0, 7); ctx.fill(); }
  ctx.restore(); }
function sB3(ctx, t) {
  scene(ctx, t, 'b3', () => { const a = SC.b3[0];
    headline(ctx, 'Limbah B3', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('berbahaya', u(32)), 1e9, () => text(ctx, 'bahan berbahaya dan beracun', 450, 150, fF(36), ACC));
    show(ctx, t, u(32), 1e9, () => { panel(ctx, 140, 260, 1640, 120, { acc: TOX }); text(ctx, 'merkuri · DDT · logam berat · oli bekas · limbah rumah sakit', 170, 335, fS(34, 700), D.fg); });
    HZ.forEach(([nm, w], i) => show(ctx, t, tw(w, u(33)) - 0.1, 1e9, () => { const x0 = 140 + i * 276, y0 = 410; panel(ctx, x0, y0, 252, 330, {}); pop(ctx, t, tw(w, u(33)) - 0.1, x0 + 126, y0 + 140, () => hzIcon(ctx, i, x0 + 126, y0 + 140, 82)); const L = nm.split(' '); L.forEach((ln, j) => text(ctx, ln, x0 + 126, y0 + 270 + j * 36, fS(28, 700), D.fg, 'center')); }));
    show(ctx, t, u(34), 1e9, () => { panel(ctx, 140, 770, 1640, 170, { acc: RED }); text(ctx, 'wajib dikelola khusus', 170, 845, fS(40, 700), D.fg); text(ctx, 'tidak boleh dibuang ke lingkungan', 170, 900, fS(28, 700), RED); });
  });
}
// ---------------------------------------------------------------- groundwater plume
function sPlume(ctx, t) {
  scene(ctx, t, 'plume', () => { const a = SC.plume[0];
    headline(ctx, 'Plume: rembesan di air tanah', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1640, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    const gs = (x) => y0 + 200 + (x - x0) * 0.04; const wt = (x) => y0 + 330 + (x - x0) * 0.14;
    ctx.fillStyle = '#EAF2F6'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#D9C49A'; ctx.beginPath(); ctx.moveTo(x0, gs(x0)); ctx.lineTo(x0 + w, gs(x0 + w)); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0, y0 + h); ctx.fill();
    ctx.fillStyle = '#8DB6D0'; ctx.beginPath(); ctx.moveTo(x0, wt(x0)); ctx.lineTo(x0 + w, wt(x0 + w)); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0, y0 + h); ctx.fill(); ctx.strokeStyle = SEA; ctx.lineWidth = 3; ctx.setLineDash([14, 8]); ctx.beginPath(); ctx.moveTo(x0, wt(x0)); ctx.lineTo(x0 + w, wt(x0 + w)); ctx.stroke(); ctx.setLineDash([]); text(ctx, 'muka air tanah', x0 + 30, wt(x0) - 14, fM(18, 700), SEA);
    for (let i = 0; i < 8; i++) { const ph = (t * 0.15 + i / 8) % 1; const x = x0 + ph * w, y = wt(x) + 120 + (i % 3) * 60; ctx.fillStyle = 'rgba(31,95,140,0.6)'; ctx.beginPath(); ctx.moveTo(x + 18, y); ctx.lineTo(x - 6, y - 10); ctx.lineTo(x - 6, y + 10); ctx.fill(); }
    // septic tank
    const sx = x0 + 520; ctx.fillStyle = '#6E6A62'; ctx.fillRect(sx - 60, gs(sx) + 10, 120, 90); text(ctx, 'tangki septik', sx, gs(sx) - 16, fS(24, 700), D.fg, 'center');
    show(ctx, t, u(36), 1e9, () => { const p = clamp((t - u(36)) / 10); const len = 80 + 900 * p; ctx.save(); ctx.globalAlpha *= 0.7; const g = ctx.createLinearGradient(sx, 0, sx + len, 0); g.addColorStop(0, 'rgba(120,80,40,0.95)'); g.addColorStop(1, 'rgba(120,80,40,0.05)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - 30, gs(sx) + 100); ctx.quadraticCurveTo(sx + len * 0.5, wt(sx + len * 0.5) - 20 - len * 0.04, sx + len, wt(sx + len) + 40); ctx.quadraticCurveTo(sx + len * 0.5, wt(sx + len * 0.5) + 60 + len * 0.12, sx - 30, wt(sx) + 40); ctx.fill(); ctx.restore(); show(ctx, t, tw('plume.', u(36)), 1e9, () => tag(ctx, 'PLUME', sx + len * 0.5, wt(sx + len * 0.5) + 20, '#7A4A20', { size: 22 })); });
    show(ctx, t, u(37), 1e9, () => { const ax = x0 + 1200; ctx.strokeStyle = SEA; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ax - 140, wt(ax - 140) - 60); ctx.lineTo(ax + 60, wt(ax + 60) - 60); ctx.stroke(); ctx.fillStyle = SEA; ctx.beginPath(); ctx.moveTo(ax + 80, wt(ax + 80) - 60); ctx.lineTo(ax + 50, wt(ax + 50) - 76); ctx.lineTo(ax + 54, wt(ax + 54) - 42); ctx.fill(); text(ctx, 'aliran air tanah', ax - 60, wt(ax) - 90, fS(24, 700), SEA, 'center'); });
    const well = (x, ok, lbl) => { ctx.fillStyle = '#5E6B70'; ctx.fillRect(x - 10, gs(x) - 40, 20, wt(x) - gs(x) + 140); ctx.fillStyle = ok ? GRN : RED; ctx.beginPath(); ctx.arc(x, gs(x) - 70, 30, 0, 7); ctx.fill(); text(ctx, ok ? '✓' : '✗', x, gs(x) - 58, fS(32, 700), '#fff', 'center'); text(ctx, lbl, x, gs(x) - 116, fS(24, 700), ok ? GRN : RED, 'center'); };
    show(ctx, t, u(38), 1e9, () => { well(x0 + 220, true, 'sumur hulu · aman'); well(x0 + 1000, false, 'sumur hilir · berisiko'); });
    ctx.restore();
  });
}
// ---------------------------------------------------------------- bio vs phyto remediation
function plant(ctx, x, y, s, t, hl = -1) { ctx.save(); ctx.strokeStyle = '#3E7A3A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s); ctx.stroke(); ctx.fillStyle = hl === 0 ? '#7FB03A' : '#5E9A3A'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + (k % 2 ? 50 : -50), y - s * 0.4 - k * s * 0.15, 46, 18, (k % 2 ? -0.5 : 0.5), 0, 7); ctx.fill(); } ctx.strokeStyle = '#B08A5A'; ctx.lineWidth = 5; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (k - 3) * 30, y + 60, x + (k - 3) * 46, y + 110 + (k % 2) * 30); ctx.stroke(); } ctx.restore(); }
function sRemed(ctx, t) {
  scene(ctx, t, 'remed', () => { const a = SC.remed[0];
    headline(ctx, 'Remediasi: memulihkan', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(40), 1e9, () => { const x0 = 140, y0 = 260, w = 600, h = 680; panel(ctx, x0, y0, w, h, { acc: '#6A4C93' }); text(ctx, 'BIOREMEDIASI', x0 + 30, y0 + 60, fS(40, 700), DARK); text(ctx, 'bioremediation · mikroba', x0 + 30, y0 + 104, fF(26), ACC);
      ctx.fillStyle = '#8DB6D0'; ctx.fillRect(x0 + 30, y0 + 160, w - 60, 340); const p = clamp((t - u(40) - 1) / 6); for (let i = 0; i < 14; i++) { const r = 30 * (1 - p * (0.4 + 0.6 * hash01(i, 5))); if (r > 2) { ctx.fillStyle = '#2A2620'; ctx.beginPath(); ctx.ellipse(x0 + 70 + hash01(i, 2) * (w - 140), y0 + 200 + hash01(i, 3) * 260, r * 1.3, r * 0.6, 0, 0, 7); ctx.fill(); } }
      for (let i = 0; i < 10; i++) B.bacteria(ctx, x0 + 80 + hash01(i, 7) * (w - 160), y0 + 220 + hash01(i, 8) * 240, 28, t + i); text(ctx, 'bakteri & jamur mengurai', x0 + 30, y0 + 560, fS(28, 700), D.fg); text(ctx, 'contoh: tumpahan minyak', x0 + 30, y0 + 610, fS(24, 700), D.muted); });
    show(ctx, t, u(41), 1e9, () => { const x0 = 780, y0 = 260, w = 1000, h = 680; panel(ctx, x0, y0, w, h, { acc: GRN }); text(ctx, 'FITOREMEDIASI', x0 + 30, y0 + 60, fS(40, 700), DARK); text(ctx, 'phytoremediation · tumbuhan', x0 + 30, y0 + 104, fF(26), ACC);
      const px = x0 + 260, py = y0 + 420; ctx.fillStyle = '#C9A877'; ctx.fillRect(x0 + 30, py, 460, 220); ctx.fillStyle = 'rgba(176,39,154,0.25)'; ctx.fillRect(x0 + 30, py + 100, 460, 120); plant(ctx, px, py, 240, t);
      const step = t >= u(45) - 0.1 ? 3 : t >= u(44) - 0.1 ? 2 : t >= u(43) - 0.1 ? 1 : 0;
      if (step === 1) for (let i = 0; i < 10; i++) { const ph = (t * 0.4 + i / 10) % 1; ctx.fillStyle = TOX; ctx.beginPath(); ctx.arc(px + (hash01(i) - 0.5) * 30, lerp(py + 140, py - 200, ph), 6, 0, 7); ctx.fill(); }
      if (step === 2) dots(ctx, px, py + 70, 120, 50, 40, 4, 5);
      if (step === 3) { ctx.fillStyle = '#8DB6D0'; ctx.fillRect(x0 + 30, py + 100, 460, 120); for (let i = 0; i < 12; i++) { const ph = (t * 0.3 + i / 12) % 1; ctx.fillStyle = TOX; ctx.beginPath(); ctx.arc(lerp(x0 + 40, px - 20, ph), py + 120 + (i % 4) * 25, 5, 0, 7); ctx.fill(); } }
      const S3 = [['Fitoekstraksi', 'serap → timbun di daun → panen', 43], ['Fitostabilisasi', 'ditahan di akar', 44], ['Rizofiltrasi', 'akar menyaring air', 45]];
      S3.forEach(([h1, s, k], i) => show(ctx, t, u(k) - 0.1, 1e9, () => { const x1 = x0 + 520, y1 = y0 + 150 + i * 130; panel(ctx, x1, y1, 450, 112, { acc: step === i + 1 ? TOX : GRN }); text(ctx, h1, x1 + 24, y1 + 48, fS(30, 700), D.fg); text(ctx, s, x1 + 24, y1 + 88, fM(17, 700), D.muted); }));
      show(ctx, t, u(46), 1e9, () => pill(ctx, 'hiperakumulator', x0 + 745, y0 + 570, TOX, 26));
      show(ctx, t, u(47), 1e9, () => { text(ctx, 'eceng gondok · kolam limbah', x0 + 520, y0 + 630, fS(22, 700), D.fg); text(ctx, 'akar wangi · bekas tambang', x0 + 520, y0 + 660, fS(22, 700), D.fg); }); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[130.385, 32.2, 22, -140, 40], [130.38, 32.205, 16, -170, 34], [130.39, 32.195, 28, -115, 46]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-09', title: 'Biomagnifikasi dan Remediasi', sub: 'bioakumulasi vs biomagnifikasi · DDT & Minamata · limbah B3 · plume · bio- & fitoremediasi', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 3 · Pencemaran', next: 'Plastik Laut dan Ekosistem Pesisir',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['istilah', 8], ['syarat', 12], ['naik', 19], ['ddt', 24], ['b3', 32], ['plume', 35], ['remed', 39], ['soal', 48], ['jebakan', 55], ['ringkas', 64], ['outro', 70]],
  TERMS: [['Bioakumulasi', 'bioaccumulation', '', 9], ['Biomagnifikasi', 'biomagnification', '', 10], ['Plume', 'contaminant plume', '', 36], ['Bioremediasi', 'bioremediation', '', 40], ['Fitoremediasi', 'phytoremediation', '', 41], ['Hiperakumulator', 'hyperaccumulator', '', 46]],
  soal: {
    q: 'Di sebuah estuari, konsentrasi DDT pada plankton 0,04 ppm dan pada burung pemakan ikan 25 ppm. Faktor biomagnifikasi dari plankton ke burung adalah …',
    opts: ['62,5 kali', '625 kali', '25 kali', '6.250 kali', '0,0016 kali'], ans: 1, optFs: 32,
    ansT: () => u(53),
    steps: () => [[u(52), 'Faktor = konsentrasi atas ÷ konsentrasi bawah', 0, 30], [u(53), '25 ÷ 0,04 = 625 kali', 1, 36], [u(54), 'Burung di puncak · DDT persisten & larut lemak', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(57), 'Racun naik sepanjang rantai = bioakumulasi', 'Itu biomagnifikasi · bioakumulasi = satu individu', u(59)], [u(61), 'Bioremediasi = memakai tumbuhan', 'Bio: mikroba · fito: tumbuhan', u(63)]] },
  ringkas: { items: () => [[u(65), 'Bioakumulasi: satu organisme · biomagnifikasi: naik tiap tingkat trofik'], [u(66), 'Syarat: persisten · larut lemak · beracun (DDT, PCB, metilmerkuri)'], [u(67), 'Faktor biomagnifikasi = konsentrasi atas ÷ bawah'], [u(68), 'Plume searah aliran air tanah · bio: mikroba · fito: tumbuhan']] },
  scenes: { hero: sHero, hook: sHook, istilah: sIstilah, syarat: sSyarat, naik: sNaik, ddt: sDdt, b3: sB3, plume: sPlume, remed: sRemed },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('minamata'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.6, sunEl: 36, sunAz: 120, fogNear: 30, fogFar: 100, exposure: 1.05 }); },
});
