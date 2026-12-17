// B05-17 · Magma dan Tipe Erupsi · OSNGEO.id — Bab 5 (kit4): kaldera Tambora 3-D + awan aerosol 1816 yang menyebar ke belahan Bumi utara, Mauna Loa–Kilauea 3-D dengan sungai lava pijar; dua saluran magma (kental: gas terperangkap → tekanan → meledak; encer: gas lepas → lava mengalir); peta gunung api subduksi vs titik panas; penampang intrusi (batolit, lakolit, sill, dike) dan ekstrusi sentral/linier/areal; satu gunung api yang berganti watak lima kali (Hawaiian → Plinian) dengan penggaris tinggi kolom erupsi.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 290.7;
const ACC = '#C8452B', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0', SUN = '#E9A520', LAVA = '#FF7A1A', ASH = '#6E6862';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let ST = null, SH = null, W50 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
function glow(ctx, pts, w, k = 1) { if (pts.length < 2) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; [[w * 3.2, 'rgba(255,120,30,0.18)'], [w * 1.8, 'rgba(255,110,20,0.45)'], [w, '#FF8A1E'], [w * 0.4, '#FFE08A']].forEach(([lw, c]) => { ctx.strokeStyle = c; ctx.lineWidth = lw * k; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); }); ctx.restore(); }
function puff(ctx, x, y, r, col, a = 1) { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, mixC(col, '#ffffff', 0.25)); g.addColorStop(1, col); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
// ---------------------------------------------------------------- hook: Tambora 3-D → 1816 map → Hawaii lava
const KLAVA = [[-155.56, 19.50], [-155.52, 19.53], [-155.48, 19.555], [-155.44, 19.575], [-155.40, 19.59], [-155.36, 19.61], [-155.32, 19.625]];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0]; const hw = t >= u(2) - 0.3;
    if (!hw) { const k = ease(clamp((t - a) / (u(2) - a))); EA.orbit(ST, 118.0, -8.25, 0, lerp(30, 20, k), lerp(150, 200, k), lerp(46, 34, k)); G3.renderSet(ctx, ST, t, 0); }
    else { const k = ease(clamp((t - u(2)) / 12)); EA.orbit(SH, -155.48, 19.53, 0, lerp(52, 40, k), lerp(110, 150, k), lerp(32, 26, k)); G3.renderSet(ctx, SH, t, 0); }
    if (PL.on) return;
    if (!hw) { cap(ctx, t, a + 0.2, 'GUNUNG TAMBORA · SUMBAWA', 'April 1815 · letusan terbesar dalam sejarah modern'); show(ctx, t, a + 1, 1e9, () => { const P = scr(ST, 118.0, -8.25, 0.05); tag(ctx, 'kaldera ± 6 km', P[0], P[1] - 30, DARK, { size: 20, align: 'center' }); });
      const km = pe(t, u(1), 0.6); if (km > 0) { const MB = { x: 980, y: 250, w: 880, h: 500 }; const ext = [-140, 150, -40, 72]; ctx.save(); ctx.globalAlpha = km; panel(ctx, MB.x - 10, MB.y - 10, MB.w + 20, MB.h + 20, { acc: ASH }); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 10); ctx.clip(); const pj = G.mapProj(MB, ext); if (W50) G.drawMap(ctx, W50, pj, { t, waves: false, depth: 3 }); const s = ease(clamp((t - u(1)) / 5));
        const [tx, ty] = pj(118, -8.25); { const gg = ctx.createLinearGradient(0, ty - 230 * s, 0, ty + 40); gg.addColorStop(0, 'rgba(120,110,100,0)'); gg.addColorStop(0.5, 'rgba(120,110,100,0.3)'); gg.addColorStop(1, 'rgba(120,110,100,0)'); ctx.fillStyle = gg; ctx.fillRect(MB.x, ty - 230 * s, MB.w * s, 270 * s); } for (let i = 0; i < 30; i++) { const x = MB.x + (R(i) * MB.w * s), y = ty - 40 - R(i + 5) * 300 * s; puff(ctx, x, y, 14 + R(i + 3) * 16, '#8A8178', 0.35 * s); }
        dot(ctx, tx, ty, 9, RED); const kc = pe(t, tw('Eropa', u(1)), 0.8); if (kc > 0) [[10, 50, 'Eropa'], [-95, 42, 'Amerika Utara']].forEach(([lo, la, s2]) => { const [x, y] = pj(lo, la); ctx.fillStyle = `rgba(90,150,220,${0.35 * kc})`; ctx.beginPath(); ctx.ellipse(x, y, 90, 50, 0, 0, 7); ctx.fill(); tag(ctx, `${s2} · 1816 ❄`, x, y + 8, BLU, { size: 18, align: 'center' }); }); ctx.restore();
        show(ctx, t, tw('tahun', u(1), 1), 1e9, () => tag(ctx, 'tahun tanpa musim panas · year without a summer', MB.x, MB.y + MB.h + 50, BLU, { size: 20 })); } }
    else { cap(ctx, t, u(2), 'MAUNA LOA & KILAUEA · HAWAII', 'Lava basaltik mengalir seperti sungai pijar');
      const k = clamp((t - u(2) - 0.6) / 4); const P = KLAVA.slice(0, Math.max(2, Math.ceil(KLAVA.length * k))).map(([lo, la]) => scr(SH, lo, la, 0.03)); glow(ctx, P, 7, 1); for (let i = 0; i < 10; i++) { const q = ((t * 0.25 + i / 10) % 1) * k; const n = q * (KLAVA.length - 1), j = Math.floor(n), f = n - j; if (j + 1 >= KLAVA.length) continue; const A = scr(SH, ...KLAVA[j], 0.03), B = scr(SH, ...KLAVA[j + 1], 0.03); dot(ctx, lerp(A[0], B[0], f), lerp(A[1], B[1], f), 4, '#FFF1B0'); }
      show(ctx, t, u(2) + 1, 1e9, () => { const Q = scr(SH, -155.605, 19.475, 0.05); tag(ctx, 'Mauna Loa', Q[0], Q[1] - 20, DARK, { size: 20, align: 'center' }); const K = scr(SH, -155.29, 19.41, 0.02); if (K[0] > 0 && K[0] < W - 80) tag(ctx, 'Kilauea', K[0], K[1], RED, { size: 20, align: 'center' }); }); }
    show(ctx, t, u(3), 1e9, () => { popAt(ctx, t, u(3), 560, 960, () => pill(ctx, 'Tambora · meledak', 0, 0, ASH, 30)); popAt(ctx, t, u(3) + 0.5, 1060, 960, () => pill(ctx, 'Kilauea · mengalir', 0, 0, LAVA, 30)); });
  }, { bg: false });
}
// ---------------------------------------------------------------- viscosity + gas: two conduits
function conduit(ctx, t, x0, kind, t0, tb) { // kind 0 = kental (silica-rich), 1 = encer (basaltic)
  const y0 = 330, w = 300, h = 560, cx = x0 + w / 2; const lt = t - t0;
  ctx.save(); ctx.fillStyle = '#8C7A66'; ctx.fillRect(x0 - 120, y0, w + 240, h); ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 40; i++) ctx.fillRect(x0 - 120 + R(i) * (w + 240), y0 + R(i + 7) * h, 40, 3);
  const mc = kind ? '#FF8A2A' : '#B8442A'; const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, kind ? '#FFC060' : '#D06A3A'); g.addColorStop(1, mc); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
  // bubbles
  const burst = kind ? 0 : clamp((t - tb) / 1.2);
  for (let i = 0; i < 34; i++) { const bx = x0 + 30 + R(i * 3) * (w - 60); let by, r;
    if (kind) { const sp = 120 + R(i) * 80; by = y0 + h - ((lt * sp + R(i + 9) * h) % h); r = 6 + R(i + 2) * 6; }
    else { by = y0 + 60 + R(i + 9) * (h - 100) - Math.min(lt, 6) * 4 * R(i); r = 5 + Math.min(lt, 8) * 1.6 * R(i + 2) + 2; }
    if (burst > 0) continue; ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(255,240,200,0.25)'; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.stroke(); }
  if (kind) { for (let i = 0; i < 8; i++) { const q = (lt * 0.9 + i / 8) % 1; const x = cx + (R(i) - 0.5) * 140, y = y0 - q * 180; ctx.fillStyle = `rgba(230,225,215,${0.6 * (1 - q)})`; ctx.beginPath(); ctx.arc(x, y, 10 + q * 26, 0, 7); ctx.fill(); }
    const ko = clamp((t - (t0 + 3.4)) / 2); if (ko > 0) { const L = [[cx, y0 - 2], [cx + 160 * ko, y0 - 2], [cx + 300 * ko, y0 + 30 * ko]]; glow(ctx, L, 22, 1); const R2 = [[cx, y0 - 2], [cx - 160 * ko, y0 - 2], [cx - 300 * ko, y0 + 30 * ko]]; glow(ctx, R2, 22, 1); } }
  else { ctx.fillStyle = '#4A3F36'; ctx.fillRect(x0 - 20, y0 - 30, w + 40, 34); // stiff plug
    if (burst > 0) { for (let i = 0; i < 60; i++) { const ang = -Math.PI / 2 + (R(i) - 0.5) * 1.2, sp = 200 + R(i + 4) * 300; const tt = (t - tb); const x = cx + Math.cos(ang) * sp * tt, y = y0 - 30 + Math.sin(ang) * sp * tt + 300 * tt * tt; if (y > y0 + 40) continue; dot(ctx, x, y, 4 + R(i + 1) * 6, i % 3 ? '#3A302A' : LAVA); } for (let i = 0; i < 14; i++) puff(ctx, cx + (R(i) - 0.5) * 200 * burst, y0 - 50 - R(i + 3) * 170 * burst, 26 + R(i + 6) * 36 * burst, ASH, 0.9); } }
  ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, w, h);
}
function gauge(ctx, x, y, k, col) { ctx.save(); ctx.strokeStyle = DARK; ctx.lineWidth = 4; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, 46, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, 46, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * k)); ctx.stroke(); const a2 = Math.PI * (0.8 + 1.4 * k); ctx.strokeStyle = DARK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a2) * 40, y + Math.sin(a2) * 40); ctx.stroke(); ctx.restore(); text(ctx, 'tekanan gas', x, y + 92, fM(16, 700), D.muted, 'center'); }
function sWatak(ctx, t) {
  scene(ctx, t, 'watak', () => { const a = SC.watak[0];
    // silica bar
    const kb = pe(t, u(9), 0.6); if (kb > 0) { ctx.save(); ctx.globalAlpha *= kb; const x0 = 560, y0 = 236, w = 760; const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#FF9A3A'); g.addColorStop(1, '#8E3A2A'); ctx.fillStyle = g; rrect(ctx, x0, y0, w, 30, 15); ctx.fill(); [['basaltik ±50% SiO₂', 0.08], ['andesitik ±60%', 0.5], ['riolitik ±70%', 0.92]].forEach(([s, f]) => text(ctx, s, x0 + w * f, y0 + 60, fM(17, 700), DARK, 'center')); text(ctx, 'encer', x0 - 16, y0 + 24, fS(22, 700), LAVA, 'right'); text(ctx, 'kental', x0 + w + 16, y0 + 24, fS(22, 700), BRN); ctx.restore(); }
    const tb = u(12) - 0.2; const kL = pe(t, u(10), 0.6), kR = pe(t, u(13), 0.6);
    if (kL > 0) { ctx.save(); ctx.globalAlpha *= kL; conduit(ctx, t, 340, 0, u(10), tb); ctx.restore(); text(ctx, 'magma KAYA silika · kental', 490, 960, fS(28, 700), BRN, 'center'); text(ctx, 'andesitik – riolitik', 490, 996, fM(18, 700), D.muted, 'center'); gauge(ctx, 120, 720, t < tb ? clamp((t - u(11)) / (tb - u(11))) * 0.95 + 0.05 * Math.sin(t * 20) * (t > u(11) ? 1 : 0) : 0.1, RED); }
    show(ctx, t, tw('terperangkap', u(11)), u(12) - 0.3, () => tag(ctx, 'gas terperangkap', 380, 640, DARK, { size: 22 }));
    show(ctx, t, u(12), 1e9, () => popAt(ctx, t, u(12), 490, 300, () => pill(ctx, 'EKSPLOSIF · explosive', 0, 0, RED, 32)));
    if (kR > 0) { ctx.save(); ctx.globalAlpha *= kR; conduit(ctx, t, 1300, 1, u(13), tb); ctx.restore(); text(ctx, 'magma MISKIN silika · encer', 1450, 960, fS(28, 700), LAVA, 'center'); text(ctx, 'basaltik', 1450, 996, fM(18, 700), D.muted, 'center'); }
    show(ctx, t, tw('lepas', u(14)), u(15), () => tag(ctx, 'gas mudah lepas', 1340, 640, DARK, { size: 22 }));
    show(ctx, t, u(15), 1e9, () => popAt(ctx, t, u(15), 1640, 300, () => pill(ctx, 'EFUSIF · effusive', 0, 0, LAVA, 32)));
    if (PL.on) return; headline(ctx, kb > 0 ? '' : 'Vulkanisme', 120, 150, 58, D.fg, t, a + 0.1); if (kb <= 0) { show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'volcanism', 470, 150, fF(36), PUR)); show(ctx, t, a + 1.2, 1e9, () => { panel(ctx, 120, 260, 1100, 110, { acc: ACC }); text(ctx, 'semua peristiwa naiknya magma ke permukaan Bumi', 150, 328, fS(30, 700), D.fg); }); const k2 = pe(t, u(7), 0.5); if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; text(ctx, 'watak erupsi =', 160, 520, fS(44, 700), D.fg); popAt(ctx, t, tw('viskositas', u(8)), 620, 505, () => pill(ctx, 'viskositas · viscosity', 0, 0, BRN, 34)); popAt(ctx, t, tw('gasnya', u(8)), 1080, 505, () => pill(ctx, '+ gas', 0, 0, ASH, 34)); ctx.restore(); } }
    else text(ctx, 'Silika mengatur kekentalan', 120, 150, fS(48, 700), D.fg);
  });
}
// ---------------------------------------------------------------- tectonic setting map
const SUB = [[110.4, -7.5], [106.5, -6.7], [101.3, -0.5], [98.4, 3.2], [115.5, -8.3], [124.5, 1.3], [127.8, 1.5], [121, 15], [138.7, 35.4], [145, 43], [160, 54], [-122, 46.2], [-73, -38], [-78.4, -0.7], [-70, -16], [-90.9, 14.5], [-61.2, 14.8], [175.6, -39.2], [167, -16]];
const HOT = [[-155.3, 19.4], [-19, 64], [-17, 65], [-91.5, -0.8], [55.7, -21.2], [-28, 38.6], [-25, -37]];
function sTekt(ctx, t) {
  scene(ctx, t, 'tektonik', () => { const a = SC.tektonik[0]; const MB = { x: 60, y: 230, w: 1800, h: 760 }; const ext = [-180, 180, -58, 75];
    ctx.save(); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 12); ctx.clip(); const pj = G.mapProj(MB, ext); if (W50) G.drawMap(ctx, W50, pj, { t, waves: false, depth: 3 }); ctx.restore();
    const k1 = pe(t, u(17), 0.6), k2 = pe(t, u(18), 0.6);
    SUB.forEach(([lo, la], i) => { const k = pp(t, u(17) + i * 0.06); if (k <= 0) return; const [x, y] = pj(lo, la); const r = 9 * k; ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x, y - r * 1.4); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); ctx.fill(); const q = (t * 0.6 + i * 0.13) % 1; ctx.strokeStyle = `rgba(200,69,43,${0.5 * (1 - q)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 8 + q * 24, 0, 7); ctx.stroke(); });
    HOT.forEach(([lo, la], i) => { const k = pp(t, u(18) + 0.4 + i * 0.1); if (k <= 0) return; const [x, y] = pj(lo, la); dot(ctx, x, y, 11 * k, LAVA); const q = (t * 0.6 + i * 0.17) % 1; ctx.strokeStyle = `rgba(255,122,26,${0.6 * (1 - q)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10 + q * 30, 0, 7); ctx.stroke(); });
    if (k1 > 0) { ctx.save(); ctx.globalAlpha *= k1; panel(ctx, 1220, 760, 600, 110, { acc: RED }); text(ctx, '▲ zona subduksi', 1250, 806, fS(28, 700), RED); text(ctx, 'andesitik · eksplosif (Indonesia, Jepang, Andes)', 1250, 846, fM(17, 700), D.muted); ctx.restore(); const [x, y] = pj(112, -10); tag(ctx, 'Indonesia', x, y + 50, RED, { size: 20, align: 'center' }); }
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; panel(ctx, 1220, 880, 600, 100, { acc: LAVA }); text(ctx, '● titik panas & punggung samudra', 1250, 922, fS(26, 700), LAVA); text(ctx, 'basaltik · efusif (Hawaii, Islandia)', 1250, 958, fM(17, 700), D.muted); ctx.restore(); const [hx, hy] = pj(-155.3, 19.4); tag(ctx, 'Hawaii', hx, hy - 30, LAVA, { size: 20, align: 'center' }); const [ix, iy] = pj(-19, 64); tag(ctx, 'Islandia', ix, iy - 30, LAVA, { size: 20, align: 'center' }); }
    if (PL.on) return; headline(ctx, 'Hubungkan dengan tektonik lempeng', 120, 150, 54, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- intrusion vs extrusion
function sEkstrusi(ctx, t) {
  scene(ctx, t, 'ekstrusi', () => { const a = SC.ekstrusi[0]; const yS = 560, X0 = 100, X1 = 1820;
    const sky = ctx.createLinearGradient(0, 240, 0, yS); sky.addColorStop(0, '#D7E6F0'); sky.addColorStop(1, '#EEF3F6'); ctx.fillStyle = sky; ctx.fillRect(X0, 240, X1 - X0, yS - 240);
    const L = ['#C9B184', '#B59A6E', '#A2865E', '#8E7452']; L.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(X0, yS + i * 110, X1 - X0, 110); }); ctx.fillStyle = '#7A6550'; ctx.fillRect(X0, yS + 440, X1 - X0, 60);
    const MAG = '#D2543A';
    // batholith
    const kb = ease(pe(t, tw('batolit,', u(19)), 0.9)); if (kb > 0) { ctx.fillStyle = MAG; ctx.beginPath(); ctx.moveTo(300, 1000); ctx.bezierCurveTo(300, 1000 - 260 * kb, 760, 1000 - 300 * kb, 900, 1000); ctx.closePath(); ctx.fill(); tag(ctx, 'batolit', 740, 960, DARK, { size: 20, align: 'center' }); }
    const kd = ease(pe(t, tw('dike,', u(19)), 0.8)); if (kd > 0) { ctx.fillStyle = MAG; ctx.fillRect(560, yS + 440 - 380 * kd, 24, 380 * kd); tag(ctx, 'dike', 600, yS + 120, DARK, { size: 20 }); }
    const ks = ease(pe(t, tw('sill,', u(19)), 0.8)); if (ks > 0) { ctx.fillStyle = MAG; ctx.fillRect(584, yS + 214, 300 * ks, 20); tag(ctx, 'sill', 700, yS + 270, DARK, { size: 20 }); }
    const kl = ease(pe(t, tw('lakolit,', u(19)), 0.8)); if (kl > 0) { ctx.fillStyle = MAG; ctx.fillRect(400, yS + 330, 24, 110); ctx.beginPath(); ctx.moveTo(300, yS + 330); ctx.quadraticCurveTo(412, yS + 330 - 120 * kl, 524, yS + 330); ctx.closePath(); ctx.fill(); tag(ctx, 'lakolit', 412, yS + 300 - 110 * kl, DARK, { size: 20, align: 'center' }); }
    show(ctx, t, tw('intrusi', u(19)), 1e9, () => { panel(ctx, 110, yS + 16, 420, 70, { acc: MAG }); text(ctx, 'INTRUSI · membeku di dalam kerak', 136, yS + 60, fS(20, 700), D.fg); });
    // extrusions on the surface
    const kc = ease(pe(t, tw('sentral', u(20)), 0.9)); if (kc > 0) { const cx = 1050; ctx.fillStyle = '#6E5A48'; ctx.beginPath(); ctx.moveTo(cx - 170, yS); ctx.quadraticCurveTo(cx - 40, yS - 150 * kc, cx - 16, yS - 200 * kc); ctx.lineTo(cx + 16, yS - 200 * kc); ctx.quadraticCurveTo(cx + 40, yS - 150 * kc, cx + 170, yS); ctx.fill(); ctx.fillStyle = MAG; ctx.fillRect(cx - 7, yS - 190 * kc, 14, 190 * kc + 120); ctx.fillRect(cx - 7, yS + 100, 14, 340); for (let i = 0; i < 6; i++) puff(ctx, cx + (R(i) - 0.5) * 60, yS - 230 * kc - R(i + 2) * 80 - (t * 30 % 40), 22 + R(i + 4) * 20, '#8A8178', 0.7 * kc); tag(ctx, 'sentral · satu kepundan', cx, yS - 330, DARK, { size: 20, align: 'center' }); }
    const kn = pe(t, tw('linier', u(20)), 0.9); if (kn > 0) { const x0 = 1300, x1 = 1520; ctx.fillStyle = MAG; ctx.fillRect(x0, yS - 4, (x1 - x0) * kn, 8); for (let i = 0; i < 26; i++) { const x = x0 + (i / 26) * (x1 - x0) * kn; const hh = 40 + 50 * Math.abs(Math.sin(t * 6 + i)); glow(ctx, [[x, yS], [x, yS - hh]], 6, 1); } ctx.fillStyle = MAG; ctx.fillRect(1400, yS, 14, 440); tag(ctx, 'linier · celah panjang', 1410, yS - 140, DARK, { size: 20, align: 'center' }); show(ctx, t, tw('Laki', u(20)), 1e9, () => tag(ctx, 'Laki, Islandia · 1783', 1410, yS - 200, BLU, { size: 18, align: 'center' })); }
    const ka = pe(t, tw('areal', u(20)), 1.2); if (ka > 0) { const cx = 1700; ctx.save(); ctx.globalAlpha *= ka; glow(ctx, [[cx - 140 * ka, yS - 4], [cx + 120 * ka, yS - 4]], 10, 1); ctx.restore(); tag(ctx, 'areal · meluas', cx - 20, yS - 60, DARK, { size: 20, align: 'center' }); }
    show(ctx, t, tw('ekstrusi', u(19)), 1e9, () => { panel(ctx, 110, 260, 560, 70, { acc: LAVA }); text(ctx, 'EKSTRUSI · keluar ke permukaan', 136, 304, fS(22, 700), D.fg); });
    if (PL.on) return; headline(ctx, 'Intrusi dan ekstrusi', 120, 150, 58, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- five eruption types on one volcano
const TYP = [['Hawaiian', 'efusif · air mancur lava → gunung api perisai', 'Kilauea · Mauna Loa', 0.3, 22, 23], ['Strombolian', 'semburan lava pijar & bom berkala', 'Stromboli (Italia) · Anak Krakatau', 1, 24, 25], ['Vulkanian', 'ledakan kuat membuka sumbat lava · abu & bom', 'Kelud · Semeru', 10, 26, 27], ['Pelean · tipe Merapi', 'kubah lava runtuh → awan panas guguran', 'Merapi · Sinabung · Mont Pelée 1902', 3, 28, 29], ['Plinian', 'kolom erupsi puluhan km · kaya silika & gas', 'Tambora 1815 · Krakatau 1883 · Pinatubo 1991 · Vesuvius 79 M', 40, 30, 32]];
function sTipe(ctx, t) {
  scene(ctx, t, 'tipe', () => { const a = SC.tipe[0]; let k = -1; TYP.forEach((q, i) => { if (t >= u(q[4]) - 0.2) k = i; }); const ki = Math.max(0, k); const lt = k < 0 ? 0 : t - u(TYP[k][4]);
    const yG = 900, cx = 700; const sh = ease(clamp(k <= 0 ? 0 : k === 1 ? lt / 1.2 : 1)); const vw = lerp(1200, 760, sh), vh = lerp(150, 430, sh); const ZK = (km) => yG - vh - Math.pow(km / 40, 0.6) * (yG - vh - 300);
    const sky = ctx.createLinearGradient(0, 200, 0, yG); sky.addColorStop(0, '#B8CFE0'); sky.addColorStop(1, '#E9EEF1'); ctx.fillStyle = sky; ctx.fillRect(0, 200, W, yG - 200);
    // column / cloud behind cone
    if (k === 4) { const hk = ease(clamp(lt / 3.2)); const top = lerp(yG - vh, ZK(40), hk); for (let i = 0; i < 46; i++) { const f = i / 46; const y = lerp(yG - vh, top, f); const r = 30 + f * 70 + 16 * Math.sin(t * 2 + i); puff(ctx, cx + Math.sin(i * 1.7 + t) * 20, y, r, '#7C746C', 0.95); } const um = clamp((lt - 2.6) / 2.5); if (um > 0) for (let i = 0; i < 30; i++) { const x = cx + (i / 30 - 0.5) * 1100 * um; puff(ctx, x, top + Math.sin(i * 2.1) * 20, 60 + R(i) * 30, '#8A827A', 0.95); } if (um > 0) { ctx.fillStyle = 'rgba(110,104,98,0.25)'; for (let i = 0; i < 40; i++) { const x = cx + (R(i) - 0.5) * 1000 * um; ctx.fillRect(x, top + 60, 2, (yG - top - 60) * ((t * 0.7 + R(i + 3)) % 1)); } } }
    if (k === 2) { const p = (lt % 3.6) / 3.6; const top = lerp(yG - vh, ZK(10), ease(clamp(p * 2.2))); for (let i = 0; i < 22; i++) { const f = i / 22; puff(ctx, cx + Math.sin(i * 2.3) * 40 * f, lerp(yG - vh, top, f), 40 + f * 60, i % 3 ? '#4E4842' : '#6A625A', clamp(1.4 - p)); } }
    // cone
    ctx.fillStyle = '#6F5B49'; ctx.beginPath(); ctx.moveTo(cx - vw / 2, yG); ctx.quadraticCurveTo(cx - vw * 0.13, yG - vh * 0.55, cx - vw * 0.05, yG - vh); ctx.lineTo(cx + vw * 0.05, yG - vh); ctx.quadraticCurveTo(cx + vw * 0.13, yG - vh * 0.55, cx + vw / 2, yG); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); const f = i / 6; ctx.moveTo(cx - vw / 2 * f - 10, yG - vh * (1 - f) * 0.98); ctx.lineTo(cx + vw / 2 * f + 10, yG - vh * (1 - f) * 0.98); ctx.globalAlpha = sh * 0.6; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#5A6B3A'; ctx.fillRect(0, yG, W, 160); const vx = cx, vy = yG - vh;
    if (k === 0) { for (let i = 0; i < 70; i++) { const ph = (t * 0.9 + R(i)) % 1; const v = 260 + R(i + 3) * 160, ang = -Math.PI / 2 + (R(i + 5) - 0.5) * 0.5; const x = vx + Math.cos(ang) * v * ph, y = vy + Math.sin(ang) * v * ph + 420 * ph * ph; dot(ctx, x, y, 5 * (1 - ph) + 2, ph < 0.5 ? '#FFE08A' : LAVA); } const fl = clamp(lt / 3); [[-1], [1]].forEach(([s]) => { const P = []; for (let f = 0; f <= fl; f += 0.05) P.push([vx + s * vw * 0.5 * f, vy + vh * f * (1 - 0.1 * Math.sin(f * 6)) + 6]); glow(ctx, P, 9, 1); }); }
    if (k === 1) { const p = (lt % 1.4) / 1.4; for (let i = 0; i < 26; i++) { const v = 300 + R(i + 3) * 260, ang = -Math.PI / 2 + (R(i + 5) - 0.5) * 1.3; const x = vx + Math.cos(ang) * v * p * 1.2, y = vy + Math.sin(ang) * v * p * 1.2 + 520 * p * p; if (y > yG) continue; ctx.strokeStyle = 'rgba(255,140,40,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(ang) * 20, y - Math.sin(ang) * 20 - 520 * p * 0.04); ctx.stroke(); dot(ctx, x, y, 6, '#FFB040'); } puff(ctx, vx, vy - 40 - p * 60, 30 + p * 30, '#8A8178', 0.5 * (1 - p)); }
    if (k === 2) { const p = (lt % 3.6) / 3.6; ctx.fillStyle = '#3E3630'; if (p > 0.08) { for (let i = 0; i < 18; i++) { const tt = p * 3.6; const v = 380 + R(i) * 300, ang = -Math.PI / 2 + (R(i + 1) - 0.5) * 1.6; const x = vx + Math.cos(ang) * v * tt * 0.6, y = vy + Math.sin(ang) * v * tt * 0.6 + 300 * tt * tt * 0.36; if (y < yG) dot(ctx, x, y, 7, '#2E2824'); } } else { ctx.fillRect(vx - vw * 0.05, vy - 10, vw * 0.1, 14); } show(ctx, t, u(26) + 0.3, u(28) - 0.3, () => tag(ctx, 'sumbat lava terlontar', vx + 70, vy - 30, DARK, { size: 18 })); }
    if (k === 3) { const g = clamp(lt / 2.5); const dw = 70 * g, dh = 60 * g; ctx.fillStyle = '#4A3A30'; ctx.beginPath(); ctx.ellipse(vx, vy, dw, dh, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = 'rgba(255,120,30,0.7)'; ctx.lineWidth = 3; ctx.stroke(); const c = clamp((lt - 2.8) / 4); if (c > 0) { for (let i = 0; i < 40; i++) { const f = clamp(c * 1.25 - i / 40 * 0.25); if (f <= 0) continue; const s2 = f; const x = vx + 30 + s2 * vw * 0.45, y = vy + vh * (s2 * s2 * 0.4 + s2 * 0.6) - 20 - R(i) * 40 * (1 - s2 * 0.4); puff(ctx, x + (R(i + 2) - 0.5) * 40, y, 26 + R(i + 5) * 30 + s2 * 30, '#8D857C', 0.85); } tag(ctx, 'awan panas guguran · nuée ardente', vx + vw * 0.2, vy + 40, RED, { size: 20 }); } tag(ctx, 'kubah lava', vx - 200, vy - 40, DARK, { size: 18 }); }
    // ruler
    show(ctx, t, u(21), 1e9, () => { const x = 1330; ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yG); ctx.lineTo(x, ZK(40)); ctx.stroke(); [1, 5, 10, 20, 40].forEach((km) => { const y = ZK(km); ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y); ctx.stroke(); text(ctx, `${km} km`, x + 20, y + 6, fM(16, 700), D.muted); }); text(ctx, 'tinggi kolom erupsi', x - 10, ZK(40) - 26, fM(16, 700), D.muted); if (k >= 0) { const km = TYP[k][3]; const y = k === 4 ? lerp(yG - vh, ZK(km), ease(clamp(lt / 3.2))) : ZK(km); ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 34, y - 12); ctx.lineTo(x - 34, y + 12); ctx.closePath(); ctx.fill(); } });
    // info card + ladder
    if (k >= 0) { const [nm, desc, ex, , ui, ue] = TYP[k]; panel(ctx, 1440, 300, 430, 320, { acc: k < 2 ? LAVA : k === 4 ? DARK : RED }); text(ctx, `TIPE ${k + 1}`, 1470, 346, fM(18, 700), D.muted); text(ctx, nm, 1470, 396, fS(k === 3 ? 30 : 38, 700), D.fg); const ws = desc.split(' · '); ws.forEach((s, i) => text(ctx, s, 1470, 446 + i * 34, fM(17, 700), D.muted)); show(ctx, t, u(ue), 1e9, () => { const ex2 = ex.split(' · '); ex2.forEach((s, i) => text(ctx, '▸ ' + s, 1470, 530 + i * 26, fS(i > 2 ? 17 : 19, 700), RED)); }); }
    const ly = 1000; TYP.forEach(([nm], i) => { const kk = pp(t, u(21) + 0.3 + i * 0.18); if (kk <= 0) return; const x = 160 + i * 340; ctx.save(); ctx.globalAlpha *= Math.min(1, kk); const on = i === k; ctx.fillStyle = on ? (i < 2 ? LAVA : i === 4 ? DARK : RED) : 'rgba(255,255,255,0.9)'; rrect(ctx, x, ly - 36, 300, 60, 30); ctx.fill(); text(ctx, nm.split(' ·')[0], x + 150, ly + 4, fS(24, 700), on ? '#fff' : D.fg, 'center'); if (i < 4) arrow(ctx, x + 304, ly - 6, x + 336, ly - 6, D.muted, 3, 10); ctx.restore(); });
    show(ctx, t, u(21), 1e9, () => { text(ctx, 'paling tenang', 160, ly + 56, fM(16, 700), LAVA); text(ctx, 'paling dahsyat', 1820, ly + 56, fM(16, 700), RED, 'right'); });
    if (PL.on) return; headline(ctx, 'Lima tipe erupsi', 120, 150, 58, D.fg, t, a + 0.1);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  const yG = 900, cx = 960, vw = 900, vh = 480; const sky = ctx.createLinearGradient(0, 0, 0, yG); sky.addColorStop(0, k === 1 ? '#2A2A3A' : '#B8CFE0'); sky.addColorStop(1, k === 1 ? '#6A4A3A' : '#E9EEF1'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  if (k === 0) for (let i = 0; i < 50; i++) { const f = i / 50; puff(ctx, cx + Math.sin(i * 1.7) * 30, lerp(yG - vh, 80, f), 40 + f * 90, '#7C746C', 1); }
  ctx.fillStyle = '#5F4D3E'; ctx.beginPath(); ctx.moveTo(cx - vw / 2, yG); ctx.quadraticCurveTo(cx - vw * 0.13, yG - vh * 0.55, cx - vw * 0.05, yG - vh); ctx.lineTo(cx + vw * 0.05, yG - vh); ctx.quadraticCurveTo(cx + vw * 0.13, yG - vh * 0.55, cx + vw / 2, yG); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#4A5A30'; ctx.fillRect(0, yG, W, H - yG);
  if (k === 1) { for (let i = 0; i < 90; i++) { const ph = R(i * 3); const v = 400 + R(i + 3) * 200, ang = -Math.PI / 2 + (R(i + 5) - 0.5) * 0.6; dot(ctx, cx + Math.cos(ang) * v * ph, yG - vh + Math.sin(ang) * v * ph + 500 * ph * ph, 7 * (1 - ph) + 3, ph < 0.5 ? '#FFE08A' : LAVA); } glow(ctx, [[cx, yG - vh], [cx + 200, yG - 300], [cx + 420, yG]], 16, 1); }
  if (k === 2) for (let i = 0; i < 40; i++) { const s2 = i / 40; puff(ctx, cx + 40 + s2 * 400, yG - vh + vh * (s2 * s2 * 0.4 + s2 * 0.6) - 30, 40 + s2 * 50, '#8D857C', 0.9); } }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-17', title: 'Magma dan Tipe Erupsi', sub: 'viskositas & gas · eksplosif vs efusif · intrusi & ekstrusi · Hawaiian, Strombolian, Vulkanian, Pelean, Plinian', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 5 · Tenaga endogen', next: 'B05-18 · Bentuk Gunung Api',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['watak', 6], ['tektonik', 16], ['ekstrusi', 19], ['tipe', 21], ['soal', 33], ['jebakan', 41], ['ringkas', 50], ['outro', 55]],
  TERMS: [['Vulkanisme', 'volcanism', '', 6], ['Viskositas', 'viscosity', '', 8], ['Erupsi eksplosif', 'explosive eruption', '', 12], ['Erupsi efusif', 'effusive eruption', '', 15], ['Intrusi magma', 'igneous intrusion', '', 19], ['Awan panas guguran', 'nuée ardente', '', 28]],
  soal: {
    q: 'Sebuah gunung api andesitik memiliki kubah lava yang terus tumbuh di puncaknya. Sebagian kubah itu berkali-kali runtuh dan menghasilkan awan panas guguran yang meluncur menuruni lereng. Tipe erupsi gunung api ini adalah?',
    opts: ['Hawaiian', 'Strombolian', 'Pelean', 'Plinian', 'Erupsi linier'], ans: 2, optFs: 32,
    ansT: () => u(39),
    steps: () => [[u(39) + 1.2, 'Pelean = tipe Merapi', 0, 30], [u(40), 'kubah lava tumbuh → runtuh → awan panas guguran', 1, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(43), 'Pelean = Plinian (namanya mirip)', 'Pelean: kubah lava & awan panas guguran · Plinian: kolom erupsi puluhan km', u(44)], [u(47), 'Eksplosif karena magmanya lebih panas', 'Basaltik efusif justru lebih panas; eksplosif karena kental & gas terperangkap', u(48)]] },
  ringkas: { items: () => [[u(51), 'Watak erupsi = viskositas + gas'], [u(52), 'Kaya silika: kental, eksplosif (subduksi) · basaltik: encer, efusif (titik panas)'], [u(53), 'Ekstrusi: sentral · linier · areal'], [u(54), 'Hawaiian → Strombolian → Vulkanian → Pelean (Merapi) → Plinian']] },
  scenes: { hero: sHero, hook: sHook, watak: sWatak, tektonik: sTekt, ekstrusi: sEkstrusi, tipe: sTipe },
  async init() { W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    await G3.initGL({ exposure: 0.85 });
    const Td = await EA.loadEarth('tambora'); for (let i = 0; i < Td.dem.length; i++) if (Td.dem[i] < 1) Td.dem[i] = -1.5; ST = EA.earthSet(Td, { exag: 1.6, sunEl: 40, sunAz: 120, sea: 0, fogNear: 40, fogFar: 140, exposure: 1.05 }); EA.waterTex(ST, 140);
    const Hd = await EA.loadEarth('maunaloa'); for (let i = 0; i < Hd.dem.length; i++) if (Hd.dem[i] < 1) Hd.dem[i] = -1.5; SH = EA.earthSet(Hd, { exag: 1.5, sunEl: 36, sunAz: 120, sea: 0, fogNear: 70, fogFar: 220, exposure: 1.05 }); EA.waterTex(SH, 200); },
});
