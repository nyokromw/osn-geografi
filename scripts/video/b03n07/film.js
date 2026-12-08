// B03-07 · Energi Baru Terbarukan · OSNGEO.id — Bab 3 (kit4): Sidrap 3-D + new vs renewable, solar/wind siting maps, bioenergy, ocean energy, intermittency.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as N from './lib/energy.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, cam2, flow, drawOn, pop, tag, topo, leader } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 360.7;
const ACC = '#2F8A55', SUN = '#E9A520', BLU = '#1F7FA8', WAT = '#5FA8CF', RED = '#C8452B', STEEL = '#5E6B70', DARK = '#1C2A30', PUR = '#6A4C93', BROWN = '#7A5A38';
let S = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const MAPX = [94, 142, -11.5, 6.5];
function imap(ctx, t, x, y, w, ext = MAPX) { const h = w * (ext[3] - ext[2]) / (ext[1] - ext[0]); const pr = G.mapProj({ x, y, w, h }, ext); G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 4 }); return pr; }
function pin(ctx, t, t0, x, y, col, s, side = 1, dy = 0) { const k = pe(t, t0, 0.5); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11 * E.outBack(clamp((t - t0) / 0.5)), 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.arc(x, y, 14 + ((t - t0) * 18) % 26, 0, 7); ctx.stroke(); ctx.globalAlpha /= 0.6; if (s) tag(ctx, s, side > 0 ? x + 20 : x - 20, y - 16 + dy, col, { size: 19, align: side > 0 ? 'left' : 'right' }); ctx.restore(); }
const cloud = (ctx, x, y, s, col = 'rgba(140,150,156,0.85)') => { ctx.fillStyle = col; [[-0.35, 0.05, 0.3], [0, -0.1, 0.38], [0.35, 0.05, 0.28]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(x + a * s, y + b * s, r * s, 0, 7); ctx.fill(); }); ctx.fillRect(x - 0.5 * s, y + 0.05 * s, s, 0.25 * s); };
const arrow = (ctx, x1, y1, x2, y2, col, w = 6) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * 10, y2 + Math.sin(a) * 10); ctx.lineTo(x2 + Math.cos(a + 2.5) * 22, y2 + Math.sin(a + 2.5) * 22); ctx.lineTo(x2 + Math.cos(a - 2.5) * 22, y2 + Math.sin(a - 2.5) * 22); ctx.fill(); };
// ---------------------------------------------------------------- 3-D hook: Sidrap
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 119.76, -3.96, 0, lerp(34, 18, k), lerp(-150, -95, k), lerp(52, 34, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'SIDENRENG RAPPANG · SULAWESI SELATAN', 'PLTB Sidrap');
    { const [x, y, ok] = scr(119.875, -3.98, 0.05); if (ok) show(ctx, t, u(0) + 2, 1e9, () => tag(ctx, 'Danau Sidenreng', x, y, BLU, { size: 19, align: 'center' })); }
    // turbines vs building
    show(ctx, t, u(0) + 0.3, u(3), () => { const x0 = W - 640, y0 = 280; panel(ctx, x0, y0, 580, 440, { acc: ACC }); text(ctx, 'PLTB SIDRAP', x0 + 30, y0 + 46, fM(20, 700), ACC); const gy = y0 + 380;
      ctx.fillStyle = '#E4DACA'; ctx.fillRect(x0 + 20, gy, 540, 30); for (let i = 0; i < 3; i++) N.windT(ctx, x0 + 110 + i * 150, gy, 260, t + i * 0.7, '#F4F6F8', 1.1, '#8A969B');
      show(ctx, t, tw('gedung', u(0)) - 0.2, 1e9, () => { ctx.fillStyle = '#9AA6AB'; ctx.fillRect(x0 + 470, gy - 240, 70, 240); ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let r = 0; r < 12; r++) for (let c = 0; c < 2; c++) ctx.fillRect(x0 + 482 + c * 28, gy - 228 + r * 19, 18, 10); text(ctx, '± 30 lantai', x0 + 505, gy - 256, fM(16, 700), D.fg, 'center'); });
      show(ctx, t, u(2), 1e9, () => { text(ctx, 'pembangkit listrik tenaga bayu', x0 + 30, y0 + 86, fS(24, 600), D.fg); }); });
    show(ctx, t, u(3), 1e9, () => { const x0 = W - 640, y0 = 280; panel(ctx, x0, y0, 580, 300, { acc: ACC }); text(ctx, 'KENAPA DI SINI?', x0 + 30, y0 + 46, fM(20, 700), ACC);
      [['Jakarta', tw('Jakarta', u(3))], ['Bandung', tw('Bandung?', u(3))]].forEach(([s, t0], i) => show(ctx, t, t0, 1e9, () => { const y = y0 + 110 + i * 70; text(ctx, s, x0 + 30, y + 10, fS(32, 700), D.muted); N.xmark(ctx, x0 + 260, y, 36, pe(t, t0 + 0.3, 0.4)); }));
      show(ctx, t, u(4), 1e9, () => { ctx.fillStyle = ACC; rrect(ctx, x0 + 30, y0 + 232, 520, 48, 24); ctx.fill(); text(ctx, 'jawabannya: syarat lokasi', x0 + 290, y0 + 264, fM(20, 700), '#fff', 'center'); }); });
    show(ctx, t, u(5) - 0.2, 1e9, () => { panel(ctx, 64, H - 230, 720, 120, { acc: ACC }); text(ctx, 'Energi baru terbarukan', 100, H - 152, fS(48, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Sidenreng Rappang · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- terms: renewable vs new
function sIstilah(ctx, t) {
  scene(ctx, t, 'istilah', () => { const a = SC.istilah[0]; ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.04], [u(9) - 0.3, 960, 560, 1.0]]);
    headline(ctx, 'Luruskan istilahnya', 140, 160, 60, D.fg, t, a + 0.1);
    // renewable column
    show(ctx, t, u(8), 1e9, () => { const x0 = 140, y0 = 260, w = 800, h = 560; panel(ctx, x0, y0, w, h, { acc: ACC }); text(ctx, 'ENERGI TERBARUKAN', x0 + 30, y0 + 50, fS(32, 700), ACC); text(ctx, 'renewable energy · dipulihkan alam', x0 + 30, y0 + 92, fF(28), D.fg);
      const IT = [['matahari', (x, y) => R.sun(ctx, x, y, 90, SUN, t)], ['angin', (x, y) => N.windT(ctx, x, y + 50, 110, t)], ['air', (x, y) => I.dam(ctx, x, y, 90, STEEL)], ['panas bumi', (x, y) => N.volcano(ctx, x, y + 40, 120, 80, '#8E7C66', 0.8, t)], ['biomassa', (x, y) => N.palm(ctx, x, y + 50, 100)], ['laut', (x, y) => { N.seaBand(ctx, x - 60, x + 60, y, 50, t, WAT, 8); }]];
      IT.forEach(([s, f], i) => { const x = x0 + 140 + (i % 3) * 260, y = y0 + 200 + Math.floor(i / 3) * 190; pop(ctx, t, tw(i === 5 ? 'laut.' : s.split(' ')[0] + (i === 5 ? '' : ','), u(8)) - 0.1, x, y, () => f(x, y)); show(ctx, t, u(8) + 0.4 + i * 0.4, 1e9, () => text(ctx, s, x, y + 92, fM(18, 700), D.fg, 'center')); }); });
    // new energy column
    show(ctx, t, u(9), 1e9, () => { const x0 = 980, y0 = 260, w = 800, h = 560; panel(ctx, x0, y0, w, h, { acc: PUR }); text(ctx, 'ENERGI BARU', x0 + 30, y0 + 50, fS(32, 700), PUR); text(ctx, 'new energy · UU 30/2007 · teknologi baru', x0 + 30, y0 + 92, fF(28), D.fg);
      const IT = [['nuklir', (x, y) => N.atom(ctx, x, y, 110, t, PUR), 'nuklir,'], ['hidrogen', (x, y) => N.h2(ctx, x, y, 110), 'hidrogen,'], ['gas metana batu bara', (x, y) => { R.coal(ctx, x - 20, y + 10, 70); N.puffs(ctx, x + 20, y - 10, 16, t, 'rgba(160,170,175,0.8)', 5, 0.6); }, 'metana'], ['batu bara cair / gas', (x, y) => { R.coal(ctx, x - 30, y, 60); R.barrel(ctx, x + 40, y, 70, DARK, 0.7); }, 'tercairkan,']];
      IT.forEach(([s, f, w_], i) => { const x = x0 + 200 + (i % 2) * 400, y = y0 + 200 + Math.floor(i / 2) * 190; pop(ctx, t, tw(w_, u(9)) - 0.1, x, y, () => f(x, y)); show(ctx, t, tw(w_, u(9)), 1e9, () => text(ctx, s, x, y + 92, fM(18, 700), D.fg, 'center')); }); });
    show(ctx, t, u(10), 1e9, () => { const x = 1180, y = 460; ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 90, 0, 7); ctx.stroke(); tag(ctx, 'baru ✓ · terbarukan ✗', x, y + 130, RED, { size: 22, align: 'center' }); });
    show(ctx, t, u(11), 1e9, () => { ctx.strokeStyle = D.fg; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(160, 860); ctx.lineTo(160, 890); ctx.lineTo(1760, 890); ctx.lineTo(1760, 860); ctx.moveTo(960, 890); ctx.lineTo(960, 920); ctx.stroke(); ctx.fillStyle = D.fg; rrect(ctx, 700, 925, 520, 80, 40); ctx.fill(); text(ctx, 'EBT · energi baru dan terbarukan', 960, 977, fM(22, 700), '#fff', 'center'); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- solar siting map
function sSurya(ctx, t) {
  scene(ctx, t, 'surya', () => { const a = SC.surya[0]; const kp = E.inOutCubic(clamp((t - u(17) + 0.3) / 1.2));
    headline(ctx, 'Energi surya', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, 'solar energy', 140, 205, fF(36), SUN));
    ctx.save(); ctx.translate(lerp(0, -40, kp), lerp(0, -10, kp)); const sc = lerp(1, 0.62, kp); ctx.translate(140, 260); ctx.scale(sc, sc); ctx.translate(-140, -260);
    const pr = imap(ctx, t, 140, 260, 1640);
    // irradiance glow
    show(ctx, t, u(14), 1e9, () => { const [ex0, ey] = pr(94, 0), [ex1] = pr(142, 0); ctx.setLineDash([16, 10]); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex0, ey); ctx.lineTo(ex1, ey); ctx.stroke(); ctx.setLineDash([]); text(ctx, 'khatulistiwa 0°', ex1 - 10, ey - 12, fM(18, 700), RED, 'right'); });
    const kn = pe(t, tw('Nusa', u(16)) - 0.2, 0.8); if (kn > 0) { const [x, y] = pr(122, -9.4); const g = ctx.createRadialGradient(x, y, 10, x, y, 260); g.addColorStop(0, `rgba(233,165,32,${0.75 * kn})`); g.addColorStop(1, 'rgba(233,165,32,0)'); ctx.fillStyle = g; ctx.fillRect(x - 280, y - 280, 560, 560); R.sun(ctx, x - 10, y - 110, 90 * kn, SUN, t); tag(ctx, 'NTT · paling cerah', x - 60, y + 70, '#B07A10', { size: 22, align: 'right' }); }
    const kc = pe(t, tw('awan.', u(15)) - 0.5, 0.6); if (kc > 0) { ctx.save(); ctx.globalAlpha *= kc; [[101.5, 0.5], [113.5, 0.8], [116.5, -1.5], [137.5, -3.8], [104, -2.5]].forEach(([lo, la], i) => { const [x, y] = pr(lo, la); cloud(ctx, x + Math.sin(t * 0.5 + i) * 10, y, 70); }); const [x, y] = pr(113.5, 2.4); tag(ctx, 'sering berawan', x, y - 50, STEEL, { size: 20, align: 'center' }); ctx.restore(); }
    ctx.restore();
    show(ctx, t, u(14) + 0.5, u(17), () => { const x0 = 1300, y0 = 760; panel(ctx, x0, y0, 520, 170, { acc: SUN }); text(ctx, 'PENYINARAN RATA-RATA', x0 + 30, y0 + 44, fM(18, 700), '#B07A10'); text(ctx, '± 4–5 kWh/m²/hari', x0 + 30, y0 + 112, fS(42, 700), D.fg); });
    // usage examples
    if (kp > 0) { ctx.save(); ctx.globalAlpha *= kp; const x0 = 1200, y0 = 260; panel(ctx, x0, y0, 640, 330, { acc: SUN }); text(ctx, 'PLTS TERAPUNG CIRATA', x0 + 30, y0 + 44, fM(18, 700), '#B07A10'); text(ctx, 'salah satu terbesar di Asia Tenggara', x0 + 30, y0 + 84, fS(24, 500), D.fg);
      ctx.fillStyle = 'rgba(95,168,207,0.9)'; ctx.fillRect(x0 + 30, y0 + 110, 580, 190); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) N.panelPV(ctx, x0 + 90 + c * 90 + (r % 2) * 30, y0 + 150 + r * 55 + Math.sin(t * 1.5 + c) * 2, 70, 34, '#23466B', 0.4);
      show(ctx, t, tw('atap', u(17)) - 0.2, 1e9, () => { const x1 = 1200, y1 = 620; panel(ctx, x1, y1, 640, 300, { acc: SUN }); text(ctx, 'PLTS ATAP · rooftop', x1 + 30, y1 + 44, fM(18, 700), '#B07A10'); I.house(ctx, x1 + 320, y1 + 200, 180, '#8C7B66', { roof: '#B5482F' }); ctx.save(); ctx.translate(x1 + 280, y1 + 130); ctx.rotate(-0.42); N.panelPV(ctx, 0, 0, 110, 36, '#23466B', 0.5); ctx.restore(); R.sun(ctx, x1 + 560, y1 + 110, 60, SUN, t); }); ctx.restore(); }
  });
}
// ---------------------------------------------------------------- wind: threshold, doldrums, monsoon siting
function sAngin(ctx, t) {
  scene(ctx, t, 'angin', () => { const a = SC.angin[0]; const km = E.inOutCubic(clamp((t - u(20) + 0.3) / 1.2));
    headline(ctx, 'Energi angin', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, 'wind energy', 140, 205, fF(36), ACC));
    // speed gauge (left)
    { ctx.save(); const cx = lerp(560, 300, km), cy = lerp(700, 560, km), r = lerp(260, 150, km); const v = 2 + 8 * (0.5 + 0.5 * Math.sin((t - a) * 0.8)) * clamp((t - u(19)) / 1.5);
      ctx.lineWidth = r * 0.16; ctx.strokeStyle = '#E4E0D6'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.stroke(); const A = (s) => Math.PI + Math.PI * s / 12;
      ctx.strokeStyle = 'rgba(200,69,43,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, r, A(0), A(5)); ctx.stroke(); ctx.strokeStyle = 'rgba(47,138,85,0.55)'; ctx.beginPath(); ctx.arc(cx, cy, r, A(6), A(12)); ctx.stroke(); ctx.strokeStyle = 'rgba(233,165,32,0.6)'; ctx.beginPath(); ctx.arc(cx, cy, r, A(5), A(6)); ctx.stroke();
      for (let s = 0; s <= 12; s += 2) { const q = A(s); text(ctx, String(s), cx + Math.cos(q) * (r + r * 0.22), cy + Math.sin(q) * (r + r * 0.22) + 8, fM(Math.round(r * 0.09), 700), D.muted, 'center'); }
      ctx.strokeStyle = D.fg; ctx.lineWidth = r * 0.04; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(A(v)) * r * 0.85, cy + Math.sin(A(v)) * r * 0.85); ctx.stroke(); ctx.fillStyle = D.fg; ctx.beginPath(); ctx.arc(cx, cy, r * 0.06, 0, 7); ctx.fill();
      text(ctx, 'm/s', cx, cy + r * 0.25, fM(Math.round(r * 0.1), 700), D.muted, 'center'); show(ctx, t, tw('lima', u(19)) - 0.2, 1e9, () => tag(ctx, 'layak > ± 5–6 m/s', cx, cy + r * 0.55, ACC, { size: Math.round(r * 0.09), align: 'center' }));
      N.windT(ctx, cx + r * 1.4, cy + r * 0.3, r * 1.4, t * (v / 5), '#F4F6F8', 1.2, '#8A969B'); ctx.restore(); }
    // map
    if (km > 0) { ctx.save(); ctx.globalAlpha *= km; const pr = imap(ctx, t, 620, 300, 1200);
      { const [x0, y0] = pr(94, 3), [x1, y1] = pr(142, -3); ctx.fillStyle = 'rgba(95,168,207,0.25)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); text(ctx, 'dekat khatulistiwa · angin lemah & sering tenang', (x0 + x1) / 2, y0 - 10, fM(17, 700), BLU, 'center'); }
      show(ctx, t, u(22), 1e9, () => { for (let i = 0; i < 6; i++) { const ph = ((t - u(22)) * 0.5 + i / 6) % 1; const [sx, sy] = pr(131 - i * 3, -12.5 + (i % 2) * 0.6); const [ex, ey] = pr(123 - i * 3, -8.6 + (i % 2) * 0.6); ctx.save(); ctx.globalAlpha *= 0.4 + 0.6 * (1 - ph); arrow(ctx, lerp(sx, ex, ph * 0.3), lerp(sy, ey, ph * 0.3), lerp(sx, ex, 0.3 + ph * 0.7), lerp(sy, ey, 0.3 + ph * 0.7), ACC, 5); ctx.restore(); } const [x, y] = pr(130, -11.2); tag(ctx, 'angin muson kencang', x, y + 10, ACC, { size: 19, align: 'center' }); });
      [[119.73, -3.95, 'Sidrap', 'Sidrap', 1, 0], [119.70, -5.65, 'Jeneponto', 'Jeneponto', 1, 6]].forEach(([lo, la, s, w_, sd, dy]) => { const [x, y] = pr(lo, la); pin(ctx, t, tw(w_, u(23)) - 0.1, x, y, ACC, s, sd, dy); });
      show(ctx, t, tw('Nusa', u(23)) - 0.1, 1e9, () => { const [x, y] = pr(120, -9.4); ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.ellipse(x, y, 110, 26, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); });
      show(ctx, t, tw('selatan', u(23)) - 0.1, 1e9, () => { const [x, y] = pr(110, -8.4); ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.ellipse(x, y, 130, 18, 0.05, 0, 7); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'pesisir selatan Jawa', x, y + 50, ACC, { size: 18, align: 'center' }); });
      ctx.restore(); }
    show(ctx, t, u(21), 1e9, () => [['daerah terbuka', tw('terbuka,', u(22))], ['perbukitan', tw('perbukitan,', u(22))], ['pesisir · angin muson', tw('pesisir', u(22))]].forEach(([s, t0], i) => pop(ctx, t, t0, 260, 820 + i * 70, () => tag(ctx, s, 140, 840 + i * 70, ACC, { size: 22 }))));
  });
}
// ---------------------------------------------------------------- bioenergy
function sBio(ctx, t) {
  scene(ctx, t, 'bio', () => { const a = SC.bio[0]; ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.04], [u(26) - 0.3, 960, 560, 1.0]]);
    headline(ctx, 'Bioenergi', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, 'bioenergy · energi dari bahan organik', 140, 205, fF(36), ACC));
    const C = [['biomassa padat', 'cangkang sawit · serbuk kayu', 'biomassa'], ['biogas', 'kotoran ternak · limbah cair sawit', 'biogas'], ['bahan bakar nabati', 'biodiesel', 'biodiesel.']];
    C.forEach(([s, e, w_], i) => { const x0 = 140 + i * 560, y0 = 250, w = 520, h = 330, cx = x0 + w / 2, iy = y0 + 140; pop(ctx, t, tw(w_, u(25)) - 0.15, cx, y0 + h / 2, () => { panel(ctx, x0, y0, w, h, { acc: ACC });
      if (i === 0) { for (let k = 0; k < 14; k++) { ctx.fillStyle = k % 2 ? '#7A5A38' : '#A07A50'; ctx.beginPath(); ctx.ellipse(cx - 120 + (k % 7) * 40, iy + 10 + Math.floor(k / 7) * 30, 18, 10, k, 0, 7); ctx.fill(); } N.palm(ctx, cx + 170, iy + 70, 120); }
      if (i === 1) { ctx.fillStyle = '#5E6B70'; ctx.beginPath(); ctx.arc(cx + 60, iy + 40, 70, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - 10, iy + 40, 140, 40); N.puffs(ctx, cx + 60, iy - 34, 16, t, 'rgba(150,200,120,0.85)', 5, 0.4); text(ctx, 'CH₄', cx + 60, iy + 30, fS(28, 700), '#fff', 'center'); ctx.fillStyle = '#7A6A58'; ctx.beginPath(); ctx.ellipse(cx - 120, iy + 50, 70, 36, 0, 0, 7); ctx.fill(); ctx.fillRect(cx - 170, iy + 70, 12, 30); ctx.fillRect(cx - 80, iy + 70, 12, 30); ctx.beginPath(); ctx.ellipse(cx - 190, iy + 30, 26, 20, 0, 0, 7); ctx.fill(); }
      if (i === 2) { N.palm(ctx, cx - 150, iy + 80, 120); text(ctx, '→', cx - 50, iy + 30, fS(50, 700), D.muted, 'center'); R.barrel(ctx, cx + 60, iy + 30, 110, ACC, 0.8, '#C7A43A'); text(ctx, 'B', cx + 60, iy + 44, fS(36, 700), '#fff', 'center'); }
      text(ctx, s, x0 + 30, y0 + 270, fS(30, 700), D.fg); text(ctx, e, x0 + 30, y0 + 308, fS(22, 500), D.muted); }); });
    // B35 / B40 blend bar
    show(ctx, t, u(26), u(28), () => { const x0 = 140, y0 = 640, w = 1640; panel(ctx, x0, y0, w, 300, { acc: ACC }); text(ctx, 'WAJIB CAMPUR BIODIESEL KE SOLAR', x0 + 30, y0 + 46, fM(20, 700), ACC);
      [['B35', 35, tw('B35', u(26))], ['B40', 40, tw('B40,', u(26))]].forEach(([s, v, t0], i) => show(ctx, t, t0 - 0.1, 1e9, () => { const y = y0 + 100 + i * 90, kk = E.outCubic(clamp((t - t0) / 1)); text(ctx, s, x0 + 30, y + 34, fS(40, 700), D.fg); N.hbar(ctx, x0 + 170, y, 1200, 46, 1, '#3A3A38', '#3A3A38'); ctx.fillStyle = '#C7A43A'; rrect(ctx, x0 + 170, y, 1200 * v / 100 * kk, 46, 23); ctx.fill(); text(ctx, `${v}% biodiesel sawit`, x0 + 190, y + 32, fM(20, 700), '#fff'); text(ctx, `${100 - v}% solar`, x0 + 1350, y + 32, fM(20, 700), '#fff', 'right'); })); });
    show(ctx, t, u(27), 1e9, () => { const x0 = 140, y0 = 640; panel(ctx, x0, y0, 800, 300, { acc: ACC }); text(ctx, 'KELEBIHAN', x0 + 30, y0 + 46, fM(20, 700), ACC); R.battery(ctx, x0 + 120, y0 + 170, 110, ACC, 1); text(ctx, 'bisa disimpan', x0 + 230, y0 + 150, fS(36, 700), D.fg); text(ctx, 'dipakai kapan saja', x0 + 230, y0 + 196, fS(28, 500), D.muted); });
    show(ctx, t, u(28), 1e9, () => { const x0 = 980, y0 = 640; panel(ctx, x0, y0, 800, 300, { acc: RED }); text(ctx, 'KEKHAWATIRAN', x0 + 30, y0 + 46, fM(20, 700), RED);
      for (let k = 0; k < 4; k++) R.tree(ctx, x0 + 70 + k * 50, y0 + 190, 60, '#2E7A4A', 1); text(ctx, '→', x0 + 290, y0 + 170, fS(44, 700), D.muted); for (let k = 0; k < 3; k++) N.palm(ctx, x0 + 360 + k * 50, y0 + 200, 70);
      text(ctx, 'pembukaan lahan sawit', x0 + 30, y0 + 250, fS(24, 600), D.fg); show(ctx, t, tw('pangan', u(28)) - 0.2, 1e9, () => { text(ctx, 'food vs fuel', x0 + 650, y0 + 150, fF(34), RED, 'center'); text(ctx, 'pangan vs bahan bakar', x0 + 650, y0 + 200, fS(22, 600), D.fg, 'center'); }); });
    ctx.restore(); });
}
// ---------------------------------------------------------------- ocean energy
function sLaut(ctx, t) {
  scene(ctx, t, 'laut', () => { const a = SC.laut[0];
    headline(ctx, 'Energi laut', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.3, 1e9, () => text(ctx, 'ocean energy · tiga bentuk', 140, 205, fF(36), BLU));
    const C = [['pasang surut', 'tidal energy', u(31)], ['gelombang', 'wave energy', u(32)], ['OTEC', 'ocean thermal energy conversion', u(33)]];
    C.forEach(([s, e, t0], i) => { const x0 = 140 + i * 560, y0 = 250, w = 520, h = 560, cx = x0 + w / 2; pop(ctx, t, t0 - 0.1, cx, y0 + h / 2, () => { panel(ctx, x0, y0, w, h, { acc: BLU }); ctx.save(); rrect(ctx, x0 + 14, y0 + 14, w - 28, 330, 12); ctx.clip();
      if (i === 0) { ctx.fillStyle = WAT; ctx.fillRect(x0, y0, w, 360); ctx.fillStyle = '#D9C9A3'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(cx - 40, y0); ctx.quadraticCurveTo(cx - 60, y0 + 180, cx - 20, y0 + 360); ctx.lineTo(x0, y0 + 360); ctx.fill(); ctx.beginPath(); ctx.moveTo(x0 + w, y0); ctx.lineTo(cx + 40, y0); ctx.quadraticCurveTo(cx + 60, y0 + 180, cx + 20, y0 + 360); ctx.lineTo(x0 + w, y0 + 360); ctx.fill();
        const dir = Math.sin(t * 0.6) > 0 ? 1 : -1; for (let k = 0; k < 4; k++) { const ph = (t * 0.7 + k / 4) % 1; const y = y0 + 40 + ph * 280; arrow(ctx, cx, dir > 0 ? y : y0 + 360 - (y - y0), cx, dir > 0 ? y + 40 : y0 + 320 - (y - y0), '#fff', 5); } N.rotor(ctx, cx, y0 + 180, 30, t, DARK, 5, 6); text(ctx, 'selat sempit', x0 + 30, y0 + 50, fM(18, 700), D.fg); }
      if (i === 1) { ctx.fillStyle = '#BFE3F5'; ctx.fillRect(x0, y0, w, 360); for (let k = 0; k < 3; k++) N.seaBand(ctx, x0, x0 + w, y0 + 140 + k * 50, 300, t * 1.4, `rgba(31,127,168,${0.45 + k * 0.2})`, 20 - k * 4, k); ctx.fillStyle = '#8C8274'; ctx.beginPath(); ctx.moveTo(x0 + w - 120, y0 + 360); ctx.lineTo(x0 + w - 80, y0 + 120); ctx.lineTo(x0 + w, y0 + 100); ctx.lineTo(x0 + w, y0 + 360); ctx.fill(); text(ctx, 'samudra lepas →', x0 + 30, y0 + 50, fM(18, 700), DARK); }
      if (i === 2) { const g = ctx.createLinearGradient(0, y0, 0, y0 + 360); g.addColorStop(0, '#E9A520'); g.addColorStop(0.25, '#5FA8CF'); g.addColorStop(1, '#0E3A5A'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, 360); text(ctx, 'permukaan ± 28 °C', x0 + 30, y0 + 50, fM(20, 700), '#fff'); text(ctx, 'laut dalam ± 5 °C', x0 + 30, y0 + 320, fM(20, 700), '#fff');
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + 140, y0 + 60); ctx.lineTo(cx + 140, y0 + 300); ctx.stroke(); tag(ctx, 'ΔT ≥ ± 20 °C', cx + 120, y0 + 190, RED, { size: 22, align: 'right' }); }
      ctx.restore(); text(ctx, s, x0 + 30, y0 + 410, fS(34, 700), D.fg); text(ctx, e, x0 + 30, y0 + 452, fF(26), BLU);
      const ex = [['Selat Larantuka, Flores', tw('Larantuka', u(31))], ['pantai selatan Jawa · barat Sumatra', tw('selatan', u(32))], ['Bali utara · Sulawesi', tw('Bali', u(34))]][i]; show(ctx, t, ex[1] - 0.2, 1e9, () => tag(ctx, ex[0], x0 + 30, y0 + 512, BLU, { size: 18 })); }); });
    show(ctx, t, u(35), 1e9, () => { ctx.save(); ctx.translate(960, 930); ctx.rotate(-0.04); ctx.strokeStyle = RED; ctx.lineWidth = 6; rrect(ctx, -330, -50, 660, 100, 12); ctx.stroke(); text(ctx, 'MASIH TAHAP UJI COBA', 0, 16, fM(40, 700), RED, 'center'); ctx.restore(); });
  });
}
// ---------------------------------------------------------------- intermittency
function sInter(ctx, t) {
  scene(ctx, t, 'inter', () => { const a = SC.inter[0];
    headline(ctx, 'Masalahnya: intermiten', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(37), 1e9, () => text(ctx, 'intermittent · tidak selalu tersedia', 140, 205, fF(36), RED));
    const x0 = 200, x1 = 1300, yb = 860, yt = 330; const X = (hh) => lerp(x0, x1, hh / 24), Y = (v) => lerp(yb, yt, v);
    show(ctx, t, a + 0.3, 1e9, () => { ctx.fillStyle = 'rgba(28,42,48,0.06)'; ctx.fillRect(X(0), yt, X(6) - X(0), yb - yt); ctx.fillRect(X(18), yt, X(24) - X(18), yb - yt); ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, yt); ctx.lineTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke(); for (const hh of [0, 6, 12, 18, 24]) text(ctx, `${String(hh).padStart(2, '0')}.00`, X(hh), yb + 34, fM(18, 700), D.muted, 'center'); text(ctx, 'malam', X(3), yt + 30, fM(18, 700), D.muted, 'center'); text(ctx, 'malam', X(21), yt + 30, fM(18, 700), D.muted, 'center'); });
    const solar = (hh) => Math.max(0, Math.sin(Math.PI * (hh - 6) / 12)) * 0.85, wind = (hh) => 0.25 + 0.2 * Math.sin(hh * 0.9) + 0.15 * Math.sin(hh * 2.3 + 1) - (hh > 13 && hh < 17 ? 0.25 : 0);
    const curve = (f, col, k, w = 6) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 240 * k; i++) { const hh = i / 10; const x = X(hh), y = Y(clamp(f(hh), 0, 1)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
    show(ctx, t, tw('Matahari', u(38)) - 0.2, 1e9, () => { curve(solar, SUN, clamp((t - tw('Matahari', u(38)) + 0.2) / 1.5)); R.sun(ctx, X(12), Y(0.95), 44, SUN, t); });
    show(ctx, t, tw('angin', u(38)) - 0.2, 1e9, () => { curve(wind, ACC, clamp((t - tw('angin', u(38)) + 0.2) / 1.5)); tag(ctx, 'angin berhenti', X(15), Y(0.02) - 20, ACC, { size: 18, align: 'center' }); });
    show(ctx, t, tw('Matahari', u(38)) + 0.6, 1e9, () => tag(ctx, 'surya = 0 di malam hari', X(21), Y(0.25), SUN, { size: 18, align: 'center' }));
    show(ctx, t, u(39), 1e9, () => { const x = 1520, y = 560; const lvl = clamp(0.5 + 0.45 * Math.sin(t * 0.8), 0.05, 1); panel(ctx, x - 120, y - 230, 380, 520, { acc: ACC }); R.battery(ctx, x + 70, y, 200, ACC, lvl); text(ctx, 'baterai penyimpan', x + 70, y + 170, fS(26, 700), D.fg, 'center'); text(ctx, 'atau pembangkit cadangan', x + 70, y + 210, fS(22, 500), D.muted, 'center'); });
    show(ctx, t, u(40), 1e9, () => { panel(ctx, 200, 930, 1100, 100, { acc: RED }); text(ctx, 'tantangan teknis terbesar menambah porsi EBT', 750, 994, fS(32, 700), D.fg, 'center'); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[119.76, -3.96, 24, -120, 40], [119.72, -3.95, 18, -150, 32], [119.80, -3.98, 28, -95, 46]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-07', title: 'Energi Baru Terbarukan', sub: 'surya · angin · bioenergi · energi laut · syarat lokasi', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 3 · Energi', next: 'B03-08 · Bauran dan Transisi Energi',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['istilah', 7], ['surya', 13], ['angin', 18], ['bio', 24], ['laut', 29], ['inter', 36], ['soal', 41], ['jebakan', 51], ['ringkas', 61], ['outro', 68]],
  TERMS: [['Energi terbarukan', 'renewable energy', '', 8], ['Energi baru', 'new energy', '', 9], ['Energi surya', 'solar energy', '', 13], ['Energi angin', 'wind energy', '', 18], ['Bioenergi', 'bioenergy', '', 24], ['Energi laut', 'ocean energy', '', 29], ['Pasang surut', 'tidal energy', '', 31], ['Gelombang', 'wave energy', '', 32], ['OTEC', 'ocean thermal energy conversion', '', 33], ['Intermiten', 'intermittent', '', 37]],
  soal: {
    q: 'Pemerintah ingin membangun pembangkit listrik tenaga bayu (PLTB). Lokasi yang paling sesuai adalah …',
    opts: ['Pontianak, Kalimantan Barat', 'pesisir selatan Pulau Sumba, NTT', 'Pekanbaru, Riau', 'Putussibau, Kalimantan Barat', 'Kota Jambi, Jambi'], ans: 1, optFs: 28,
    ansT: () => u(46),
    steps: () => [[u(47), 'Pontianak & Pekanbaru: dekat khatulistiwa → angin lemah, sering tenang', 0, 30], [u(48), 'Sumba: terbuka ke Samudra Hindia, dilewati angin muson timur yang kencang', 0, 30], [u(50), 'kunci: kecepatan & kestabilan angin', 1, 32]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(52), 'Nuklir = energi terbarukan', 'Nuklir = energi baru · uranium terbatas', u(54)], [u(56), 'Khatulistiwa pasti terbaik untuk PLTS & PLTB', 'Awan kurangi surya · angin khatulistiwa lemah', u(58)]] },
  ringkas: { items: () => [[u(62), 'Terbarukan ≠ baru · nuklir = energi baru'], [u(63), 'Surya: wilayah cerah & kering seperti NTT'], [u(64), 'Angin > ± 5–6 m/s: Sidrap, Jeneponto'], [u(67), 'Surya & angin intermiten → perlu penyimpanan']] },
  scenes: { hero: sHero, hook: sHook, istilah: sIstilah, surya: sSurya, angin: sAngin, bio: sBio, laut: sLaut, inter: sInter },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('sidrap'); for (let i = 0; i < Sd.dem.length; i++) if (Sd.dem[i] < 2) Sd.dem[i] = 0; topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 2.2, sunEl: 44, sunAz: 120, fogNear: 34, fogFar: 140, exposure: 1.1 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
