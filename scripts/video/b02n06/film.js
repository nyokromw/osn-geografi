// B02-06 · Gerakan Massa dan Likuifaksi · OSNGEO.id — Bab 2 near-realistic (real DEM + Sentinel-2 of Palu).
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw, U_ } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, panel, label, callout, leader, headline, cap } from './lib/kit3.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 219.6;
const ACC = D.sand;
let S = null, OV = null;
const PET = [119.905, -0.938], BAL = [119.845, -0.904];
const ease = E.inOutSine;
function geoCam(t, a, b, fA, tA, fB, tB) { const k = ease(clamp((t - a) / (b - a))); const f = [lerp(fA[0], fB[0], k), lerp(fA[1], fB[1], k), lerp(fA[2], fB[2], k)], g = [lerp(tA[0], tB[0], k), lerp(tA[1], tB[1], k), lerp(tA[2], tB[2], k)];
  const P = S.xyz(f[0], f[1], 0); P.y = Math.max(P.y + 0.3, f[2]); EA.lookAlong(S, P, S.xyz(g[0], g[1], g[2])); }
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// liquefaction flow slide areas, grown by k (0..1)
function flowTex(k) {
  return EA.overlay(S, (x, w, h, px) => { const blob = (c, rx, ry, dir, kk) => { if (kk <= 0) return; const [X, Y] = px(c[0], c[1]); const sx = (px(c[0] + rx, c[1])[0] - X), sy = (px(c[0], c[1] - ry)[1] - Y);
      x.save(); x.translate(X, Y); x.rotate(dir); const g = x.createRadialGradient(0, 0, 2, 0, 0, Math.max(sx, sy)); g.addColorStop(0, 'rgba(118,94,68,0.85)'); g.addColorStop(0.75, 'rgba(138,110,80,0.7)'); g.addColorStop(1, 'rgba(140,108,72,0)'); x.fillStyle = g;
      x.beginPath(); for (let a = 0; a <= 48; a++) { const an = a / 48 * Math.PI * 2; const r = 1 + 0.18 * Math.sin(an * 5 + 1) + 0.1 * Math.sin(an * 9); const ex = Math.cos(an) * sx * r * (Math.cos(an) < 0 ? 0.4 + 0.6 * kk : 1), ey = Math.sin(an) * sy * r; a ? x.lineTo(ex, ey) : x.moveTo(ex, ey); } x.fill(); x.restore(); };
    blob(PET, 0.011, 0.007, 0.15, k); blob(BAL, 0.006, 0.005, -0.3, clamp(k * 1.4)); }, 1536);
}
// ---------------------------------------------------------------- 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    const k = clamp((t - u(1)) / 6); if (!OV || OV.k !== Math.round(k * 30)) { OV = { k: Math.round(k * 30), tex: flowTex(Math.round(k * 30) / 30) }; S.ovl.value = OV.tex; } S.ovA.value = k > 0 ? 1 : 0;
    geoCam(t, 3, SC.hook[1], [119.86, -0.79, 4.2], [119.88, -0.93, 0], [119.95, -0.86, 2.6], [119.9, -0.94, 0]);
    G3.renderSet(ctx, S, t, 0);
    cap(ctx, t, u(0), 'PALU · 28 SEPTEMBER 2018', 'Gempa M 7,4');
    show(ctx, t, u(1) + 0.5, 1e9, () => { const [x, y] = scr(PET[0], PET[1], 0.2); leader(ctx, x, y, x + 140, y - 140, '#ffffff'); callout(ctx, x + 150, y - 150, 'PETOBO', 'tanah mengalir', ACC); });
    show(ctx, t, u(1) + 1.2, 1e9, () => { const [x, y] = scr(BAL[0], BAL[1], 0.2); leader(ctx, x, y, x - 140, y - 130, '#ffffff'); callout(ctx, x - 150, y - 140, 'BALAROA', 'tanah amblas & bergeser', ACC, { align: 'right' }); });
    show(ctx, t, tw('landai', u(2)), 1e9, () => { panel(ctx, W / 2 - 330, 930, 660, 90, { acc: ACC }); text(ctx, 'padahal lerengnya landai', W / 2, 988, fS(34, 600), D.fg, 'center'); });
  }, { bg: false });
}
function sPetobo(ctx, t) {
  scene(ctx, t, 'petobo', () => {
    if (!OV || OV.k !== 30) { OV = { k: 30, tex: flowTex(1) }; S.ovl.value = OV.tex; } S.ovA.value = 1;
    geoCam(t, SC.petobo[0], SC.petobo[1], [119.95, -0.995, 3.4], [119.903, -0.938, 0], [119.955, -0.965, 3.0], [119.903, -0.938, 0]);
    G3.renderSet(ctx, S, t, 0);
    cap(ctx, t, SC.petobo[0] + 0.2, 'PETOBO, PALU', 'Likuifaksi aliran');
    show(ctx, t, u(37), 1e9, () => { panel(ctx, W - 640, 880, 576, 140, { acc: D.cyan }); text(ctx, 'tanah jenuh air irigasi', W - 610, 935, fS(30, 600), D.fg); text(ctx, 'mengalir ratusan meter saat gempa', W - 610, 985, fS(28, 500), D.muted); });
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D slope diagram (paper)
function slope(ctx, x0, y0, w, h, ang, o = {}) {
  // cross-section of a hillside; ang in rad; o: wet (0..1), trees (0..1), cut, house, weath
  const top = [x0 + w * 0.15, y0], foot = [x0 + w * 0.15 + h / Math.tan(ang), y0 + h];
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 - 140, w, h + 180); ctx.clip();
  ctx.fillStyle = '#CFE0E8'; ctx.fillRect(x0, y0 - 140, w, h + 180);
  const ground = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(top[0], top[1]); if (o.cut) { const mx = lerp(top[0], foot[0], 0.55), my = lerp(top[1], foot[1], 0.55); ctx.lineTo(mx, my); ctx.lineTo(mx, my + 60); ctx.lineTo(mx + 60, my + 60); } ctx.lineTo(foot[0], foot[1]); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0 + w, y0 + h + 60); ctx.lineTo(x0, y0 + h + 60); ctx.closePath(); };
  ground(); ctx.fillStyle = o.weath ? '#B89A6E' : '#9C8462'; ctx.fill();
  ground(); ctx.save(); ctx.clip(); ctx.fillStyle = '#7E6A4D'; ctx.fillRect(x0, y0 + 90, w, h); if (o.wet > 0) { ctx.fillStyle = `rgba(70,140,185,${0.32 * o.wet})`; ctx.fillRect(x0, y0 + h * (1 - o.wet) - 40, w, h + 80); } ctx.restore();
  ctx.fillStyle = '#7AA05A'; ctx.fillRect(x0, y0 - 8, top[0] - x0, 8);
  const trees = o.trees ?? 1; for (let i = 0; i < 7; i++) { const f = 0.1 + i * 0.12; const tx = lerp(top[0], foot[0], f), ty = lerp(top[1], foot[1], f); if (hash01(i, 3) > trees) { ctx.fillStyle = '#6B5137'; ctx.fillRect(tx - 4, ty - 12, 8, 12); continue; } ctx.fillStyle = '#5A3E28'; ctx.fillRect(tx - 3, ty - 40, 6, 40); ctx.fillStyle = '#4E8A45'; ctx.beginPath(); ctx.arc(tx, ty - 52, 22, 0, 7); ctx.fill(); }
  if (o.house) { const mx = lerp(top[0], foot[0], 0.25), my = lerp(top[1], foot[1], 0.25); ctx.fillStyle = '#F2EEE6'; ctx.fillRect(mx - 30, my - 46, 60, 40); ctx.fillStyle = '#B44A2E'; ctx.beginPath(); ctx.moveTo(mx - 38, my - 46); ctx.lineTo(mx, my - 76); ctx.lineTo(mx + 38, my - 46); ctx.fill(); }
  ctx.restore();
  return { top, foot, ang };
}
function arrow(ctx, x1, y1, x2, y2, col, wdt = 8) { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = wdt; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * 18, y2 + Math.sin(a) * 18); ctx.lineTo(x2 + Math.cos(a + 2.4) * 22, y2 + Math.sin(a + 2.4) * 22); ctx.lineTo(x2 + Math.cos(a - 2.4) * 22, y2 + Math.sin(a - 2.4) * 22); ctx.fill(); }
function sGaya(ctx, t) {
  scene(ctx, t, 'gaya', () => {
    headline(ctx, 'Setiap lereng menahan dua gaya', 160, 150, 56, D.fg, t, u(4));
    const g = slope(ctx, 120, 400, 900, 520, 0.62, {});
    const mx = lerp(g.top[0], g.foot[0], 0.5), my = lerp(g.top[1], g.foot[1], 0.5) - 40; ctx.fillStyle = '#A88A5E'; ctx.save(); ctx.translate(mx, my); ctx.rotate(0.62); rrect(ctx, -70, -40, 140, 70, 6); ctx.fill(); ctx.restore();
    const da = [Math.cos(0.62), Math.sin(0.62)];
    headline(ctx, 'Setiap lereng menahan dua gaya', 160, 150, 56, D.fg, t, u(4));
    show(ctx, t, u(6), 1e9, () => { arrow(ctx, mx, my, mx + da[0] * 190, my + da[1] * 190, D.ember); text(ctx, 'gaya pendorong', mx + da[0] * 200 + 10, my + da[1] * 200 + 36, fS(28, 700), D.ember); });
    show(ctx, t, u(7), 1e9, () => { arrow(ctx, mx, my, mx - da[0] * 170, my - da[1] * 170, D.green); text(ctx, 'gaya penahan', mx - da[0] * 180 - 220, my - da[1] * 180 - 10, fS(28, 700), D.green); });
    show(ctx, t, u(8), 1e9, () => { panel(ctx, 1100, 360, 680, 300, { acc: ACC }); text(ctx, 'FAKTOR KEAMANAN · factor of safety', 1130, 410, fM(20, 700), ACC); text(ctx, 'FS =', 1130, 530, fS(56, 700), D.fg); text(ctx, 'gaya penahan', 1290, 495, fS(34, 700), D.green); ctx.fillStyle = D.fg; ctx.fillRect(1290, 515, 300, 4); text(ctx, 'gaya pendorong', 1290, 565, fS(34, 700), D.ember); });
    show(ctx, t, u(10), 1e9, () => { panel(ctx, 1100, 700, 680, 90, { acc: D.green }); text(ctx, 'FS > 1  →  lereng stabil', 1130, 758, fS(34, 700), D.fg); });
    show(ctx, t, u(11), 1e9, () => { panel(ctx, 1100, 810, 680, 90, { acc: D.ember }); text(ctx, 'FS < 1  →  lereng bergerak', 1130, 868, fS(34, 700), D.fg); });
  });
}
function sFaktor(ctx, t) {
  scene(ctx, t, 'faktor', () => {
    headline(ctx, 'Yang menurunkan faktor keamanan', 160, 150, 56, D.fg, t, u(12));
    const ang = lerp(0.5, 0.78, pe(t, u(13), 1.2)); const wet = pe(t, u(15), 2); const trees = 1 - pe(t, u(16), 1.5);
    slope(ctx, 120, 400, 980, 520, ang, { wet, trees, weath: t > u(14), cut: t > u(17), house: t > u(17) + 0.6 });
    if (wet > 0) for (let i = 0; i < 60; i++) { const ph = (t * 1.4 + hash01(i, 2)) % 1; ctx.strokeStyle = 'rgba(52,120,170,0.6)'; ctx.lineWidth = 2; const x = 140 + hash01(i, 3) * 940, y = 270 + ph * 240; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 18); ctx.stroke(); }
    const L = [[u(13), 'lereng makin curam'], [u(14), 'batuan lapuk'], [u(15), 'air hujan meresap: berat naik, ikatan lemah'], [u(16), 'hutan ditebang: akar hilang'], [u(17), 'lereng dipotong / dibebani bangunan']];
    L.forEach(([t0, s], i) => show(ctx, t, t0, 1e9, () => { const y = 330 + i * 120; panel(ctx, 1160, y, 640, 96, { acc: D.ember }); text(ctx, s, 1190, y + 58, fS(26, 600), D.fg); }));
  });
}
// four kinds of mass movement
function mini(ctx, x0, y0, w, h, kind, lt) {
  ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip(); ctx.fillStyle = '#CFE0E8'; ctx.fillRect(x0, y0, w, h);
  const hill = (sl) => { ctx.fillStyle = '#9C8462'; ctx.beginPath(); ctx.moveTo(x0, y0 + h * 0.25); ctx.lineTo(x0 + w * 0.25, y0 + h * 0.25); ctx.lineTo(x0 + w * (0.25 + sl), y0 + h * 0.85); ctx.lineTo(x0 + w, y0 + h * 0.85); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0, y0 + h); ctx.fill(); };
  if (kind === 0) { ctx.fillStyle = '#8D7A63'; ctx.fillRect(x0, y0 + h * 0.15, w * 0.32, h * 0.85); ctx.fillStyle = '#9C8462'; ctx.fillRect(x0, y0 + h * 0.85, w, h * 0.15); for (let i = 0; i < 5; i++) { const ph = ((lt * 0.5 + i / 5) % 1); const x = x0 + w * 0.34 + ph * 40 + i * 14, y = y0 + h * 0.2 + ph * ph * h * 0.62; ctx.fillStyle = '#6F6152'; ctx.beginPath(); ctx.arc(x, y, 12 + i % 3 * 4, 0, 7); ctx.fill(); } }
  if (kind === 1) { hill(0.45); const ph = (lt * 0.3) % 1; ctx.save(); ctx.translate(x0 + w * (0.38 + 0.2 * ph), y0 + h * (0.5 + 0.25 * ph)); ctx.rotate(0.95); ctx.fillStyle = '#7E6A4D'; ctx.fillRect(-60, -24, 120, 40); ctx.restore(); ctx.strokeStyle = D.ember; ctx.setLineDash([8, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + w * 0.3, y0 + h * 0.4); ctx.lineTo(x0 + w * 0.68, y0 + h * 0.9); ctx.stroke(); ctx.setLineDash([]); }
  if (kind === 2) { hill(0.45); const ph = (lt * 0.35) % 1; ctx.fillStyle = 'rgba(110,86,58,0.95)'; ctx.beginPath(); ctx.moveTo(x0 + w * 0.3, y0 + h * 0.35); for (let i = 0; i <= 20; i++) { const f = i / 20 * (0.3 + 0.7 * ph); ctx.lineTo(x0 + w * (0.3 + 0.62 * f), y0 + h * (0.35 + 0.5 * Math.min(1, f * 1.3)) - 14 * Math.sin(f * 12 - lt * 4)); } ctx.lineTo(x0 + w * (0.3 + 0.62 * (0.3 + 0.7 * ph)), y0 + h * 0.86); ctx.lineTo(x0 + w * 0.3, y0 + h * 0.6); ctx.fill(); }
  if (kind === 3) { hill(0.6); const tilt = Math.min(0.35, lt * 0.05); for (let i = 0; i < 3; i++) { const f = 0.2 + i * 0.25; const bx = x0 + w * (0.25 + 0.6 * f), by = y0 + h * (0.25 + 0.6 * f); ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt); ctx.fillStyle = i === 1 ? '#5E6B70' : '#5A3E28'; ctx.fillRect(-4, -90, 8, 90); if (i !== 1) { ctx.fillStyle = '#4E8A45'; ctx.beginPath(); ctx.arc(0, -100, 26, 0, 7); ctx.fill(); } ctx.restore(); } }
  ctx.restore();
}
function sJenis(ctx, t) {
  scene(ctx, t, 'jenis', () => {
    show(ctx, t, u(18), 1e9, () => { text(ctx, 'GERAKAN MASSA · mass movement', 160, 130, fM(22, 700), ACC); });
    headline(ctx, 'Empat jenis utama', 160, 200, 56, D.fg, t, u(19));
    const K = [[u(20), 'JATUHAN', 'fall'], [u(21), 'LONGSORAN', 'slide'], [u(22), 'ALIRAN', 'flow'], [u(23), 'RAYAPAN', 'creep']];
    K.forEach(([t0, a, b], i) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 160 + i * 410; ctx.save(); ctx.globalAlpha *= k; mini(ctx, x, 280, 380, 420, i, t - t0); text(ctx, a, x, 760, fS(34, 700), D.fg); text(ctx, b, x, 800, fF(32), ACC); ctx.restore(); });
    show(ctx, t, u(23), 1e9, () => text(ctx, 'beberapa mm–cm per tahun', 1390, 850, fS(24, 500), D.muted));
    show(ctx, t, u(24), 1e9, () => { panel(ctx, 1390, 880, 420, 100, { acc: ACC }); text(ctx, 'pohon, tiang, pagar', 1416, 922, fS(26, 600), D.fg); text(ctx, 'miring searah lereng', 1416, 960, fS(24, 500), D.muted); });
  });
}
function sHujan(ctx, t) {
  scene(ctx, t, 'hujan', () => {
    headline(ctx, 'Pemicu utama di Indonesia: hujan', 160, 150, 56, D.fg, t, u(25));
    const wet = pe(t, u(26), 3);
    slope(ctx, 160, 400, 1000, 540, 0.6, { wet });
    for (let i = 0; i < 90; i++) { const ph = (t * 1.6 + hash01(i, 2)) % 1; ctx.strokeStyle = 'rgba(52,120,170,0.55)'; ctx.lineWidth = 2; const x = 180 + hash01(i, 3) * 980, y = 270 + ph * 240; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 18); ctx.stroke(); }
    show(ctx, t, u(26), 1e9, () => { panel(ctx, 1240, 360, 560, 110, { acc: D.cyan }); text(ctx, 'hujan lama → tanah jenuh air', 1270, 428, fS(30, 600), D.fg); });
    show(ctx, t, u(27), 1e9, () => { panel(ctx, 1240, 500, 560, 110, { acc: ACC }); text(ctx, 'puncak musim hujan', 1270, 552, fS(30, 600), D.fg); text(ctx, '= puncak kejadian longsor', 1270, 590, fS(24, 500), D.muted); });
  });
}
// grains + pore water
function grains(ctx, x0, y0, w, h, shake, lt) {
  ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip(); ctx.fillStyle = '#9FC6DB'; ctx.fillRect(x0, y0, w, h);
  const N = 14; const r = w / N / 2 * 0.98;
  for (let j = 0; j < 9; j++) for (let i = 0; i < N; i++) { const ox = (j % 2) * r; let x = x0 + r + i * 2 * r + ox, y = y0 + h - r - j * 1.75 * r; const id = j * N + i;
    if (shake > 0) { x += Math.sin(lt * 18 + id) * 6 * shake; y -= shake * (8 + hash01(id, 2) * 26); } ctx.fillStyle = mix('#C9A66B', '#B38D52', hash01(id, 1)); ctx.beginPath(); ctx.arc(x, y, r * (1 - 0.18 * shake), 0, 7); ctx.fill(); }
  ctx.restore(); ctx.strokeStyle = D.line2; ctx.lineWidth = 2; rrect(ctx, x0, y0, w, h, 10); ctx.stroke();
}
function sLikuif(ctx, t) {
  scene(ctx, t, 'likuif', () => {
    show(ctx, t, u(28), 1e9, () => { text(ctx, 'LIKUIFAKSI · liquefaction', 160, 130, fM(22, 700), ACC); });
    headline(ctx, 'Pasir basah yang digoyang', 160, 200, 56, D.fg, t, u(29));
    const sh = t > u(31) ? Math.min(1, (t - u(31)) / 1.5) : 0; const lt = t - u(31);
    grains(ctx, 160, 300, 760, 520, 0, 0); text(ctx, 'diam: butir saling menopang', 160, 870, fS(28, 600), D.fg);
    show(ctx, t, u(31) - 0.2, 1e9, () => { grains(ctx, 1000, 300, 760, 520, sh, lt); text(ctx, 'diguncang: air pori naik, butir melayang', 1000, 870, fS(28, 600), D.fg);
      // foot
      const sink = Math.min(1, Math.max(0, lt - 0.5) / 2) * 120; ctx.fillStyle = '#E3C2A0'; rrect(ctx, 1330, 180 + sink, 110, 150, 30); ctx.fill(); });
    show(ctx, t, u(33), 1e9, () => { panel(ctx, 160, 920, 1600, 90, { acc: D.cyan }); text(ctx, 'gempa → tekanan air pori naik → kontak antarbutir hilang → tanah seperti cairan', 190, 978, fS(28, 600), D.fg); });
  });
}
function sSyarat(ctx, t) {
  scene(ctx, t, 'syarat', () => {
    headline(ctx, 'Tiga syarat likuifaksi', 160, 150, 56, D.fg, t, u(35));
    const L = [[tw('pasir', u(36)), 'pasir lepas / lanau', D.sand], [tw('jenuh', u(36)), 'jenuh air · muka air tanah dangkal', D.cyan], [tw('diguncang', u(36)), 'guncangan gempa kuat', D.ember]];
    L.forEach(([t0, s, col], i) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 160 + i * 540; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x, 320, 500, 420, { acc: col }); text(ctx, `0${i + 1}`, x + 32, 400, fM(28, 700), col); text(ctx, s, x + 32, 640, fS(26, 700), D.fg); ctx.restore(); });
  });
}

// thumbnail hero (plates only): a real steep slope on the Gawalise ridge above Palu with a landslide scar + dust
let SLIDE = null, SL_TEX = null;
function buildHero() {
  SLIDE = EA.descent(S, 119.793, -0.906, 200, 0.0003); const cut = SLIDE.findIndex(([a, b]) => S.h(a, b) < 160); if (cut > 10) SLIDE = SLIDE.slice(0, cut);
  SL_TEX = EA.overlay(S, (x, w, h, px) => { const P = SLIDE.map(([a, b]) => px(a, b)); const n = P.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const j = Math.min(n - 1, i + 1), q = Math.max(0, i - 1); const dx = P[j][0] - P[q][0], dy = P[j][1] - P[q][1]; const l = Math.hypot(dx, dy) || 1; const f = i / n; const wd = 12 + 34 * Math.pow(f, 0.6) + (f > 0.78 ? (f - 0.78) / 0.22 * 50 : 0); L.push([P[i][0] - dy / l * wd, P[i][1] + dx / l * wd]); R.push([P[i][0] + dy / l * wd, P[i][1] - dx / l * wd]); }
    x.fillStyle = 'rgba(120,84,54,0.98)'; x.beginPath(); L.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); R.reverse().forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill(); x.save(); x.clip(); for (let i = 0; i < 260; i++) { const q = P[Math.floor(hash01(i, 1) * n)]; const r = 0.8 + hash01(i, 2) * 2; x.fillStyle = hash01(i, 3) > 0.5 ? 'rgba(90,62,40,0.45)' : 'rgba(140,104,70,0.45)'; x.beginPath(); x.arc(q[0] + (hash01(i, 4) - 0.5) * 70, q[1] + (hash01(i, 5) - 0.5) * 70, r, 0, 7); x.fill(); } x.restore(); x.strokeStyle = 'rgba(70,48,30,0.95)'; x.lineWidth = 4; x.stroke(); }, 2048);
  EA.puffs(S, 140, (i, t) => { if (!S.dust) return null; const f = hash01(i, 1); const k = Math.min(SLIDE.length - 1, Math.floor((0.15 + f * 0.85) * (SLIDE.length - 1))); const [a, b] = SLIDE[k]; const p = S.xyz(a, b, 0); p.x += (hash01(i, 2) - 0.5) * 0.3 * (0.4 + f); p.z += (hash01(i, 3) - 0.5) * 0.3 * (0.4 + f); p.y += 0.02 + hash01(i, 4) * 0.22 * (0.4 + f); if (f < 0.55) return null; return { p, s: 0.1 + hash01(i, 5) * 0.2 + f * 0.15, a: 0.35 * f, c: 0.82 }; });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); S.dust = 1; S.ovl.value = SL_TEX; S.ovA.value = 1;
  const m = SLIDE[Math.floor(SLIDE.length * 0.5)]; const C = [[[m[0] + 0.035, m[1] - 0.012, 1.2], [m[0], m[1], 0]], [[m[0] + 0.03, m[1] + 0.022, 1.3], [m[0], m[1], 0]], [[m[0] + 0.045, m[1], 0.9], [m[0] - 0.004, m[1], 0.15]]][k];
  geoCam(0, 0, 1, C[0], C[1], C[0], C[1]); G3.renderSet(ctx, S, 60, 0); S.dust = 0; }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B02-06', title: 'Gerakan Massa dan Likuifaksi', sub: 'faktor keamanan · jenis gerakan massa · Petobo', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 2: Bencana Geologi', next: 'B02-07 · Banjir dan Rob',
  gl: (t) => ['hook', 'petobo'].some((n) => SC[n] && t >= SC[n][0] && t < SC[n][1]),
  SCN: [['hook', 0], ['gaya', 4], ['faktor', 12], ['jenis', 18], ['hujan', 25], ['likuif', 28], ['syarat', 35], ['petobo', 37], ['soal', 39], ['jebakan', 43], ['ringkas', 47], ['outro', 49]],
  TERMS: [['Faktor keamanan', 'factor of safety', '', 8], ['Gerakan massa', 'mass movement', '', 18], ['Jatuhan', 'fall', '', 20], ['Longsoran', 'slide', '', 21], ['Aliran', 'flow', '', 22], ['Rayapan', 'creep', '', 23], ['Likuifaksi', 'liquefaction', '', 28]],
  soal: {
    q: 'Sebuah lereng memiliki gaya penahan 900 kN dan gaya pendorong 1.000 kN. Kondisi lereng tersebut adalah …',
    opts: ['Stabil, FS = 1,1', 'Stabil, FS = 1,0', 'Kritis, FS = 1,0', 'Tidak stabil, FS = 0,9', 'Tidak stabil, FS = 0,1'], ans: 3, optFs: 30,
    ansT: () => tw('jawabannya', u(42) - 0.3),
    steps: () => [[u(40), 'FS = 900 ÷ 1.000 = 0,9', 1, 34], [u(41), 'FS < 1 → tidak stabil', 0, 40]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(44), 'Likuifaksi hanya di lereng curam', 'Petobo landai: jenuh air + guncangan cukup', u(45)], [u(46), 'Rayapan tidak berbahaya', 'Lambat, tetapi merusak bangunan & jalan', tw('merusak', u(46))]] },
  ringkas: { items: () => [[tw('stabil', u(48)), 'Stabil jika FS > 1'], [tw('hujan', u(48)), 'Hujan: pemicu utama longsor'], [tw('jatuhan', u(48)), 'Jatuhan · longsoran · aliran · rayapan'], [tw('likuifaksi', u(48)), 'Likuifaksi: pasir jenuh air + gempa']] },
  scenes: { hero: sHero, hook: sHook, gaya: sGaya, faktor: sFaktor, jenis: sJenis, hujan: sHujan, likuif: sLikuif, syarat: sSyarat, petobo: sPetobo },
  async init() { await G3.initGL({ exposure: 0.75 }); const Ed = await EA.loadEarth('palu'); S = EA.earthSet(Ed, { exag: 1.5, sunEl: 30, sunAz: 95, sea: 2 }); buildHero(); },
});
