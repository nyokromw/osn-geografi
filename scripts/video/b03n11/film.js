// B03-11 · Pembangunan Berkelanjutan · OSNGEO.id — Bab 3 (kit4): Bantargebang landfill 3-D, Brundtland, three pillars, SDGs, linear vs circular economy, waste hierarchy, carrying capacity, DDLP, ecological footprint.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as N from './lib/energy.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, leader } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 335.9;
const ACC = '#3A7D44', EKO = '#D9A520', SOS = '#C8452B', LING = '#2E8A5C', SEA = '#1F7FA8', RED = '#C8452B', DARK = '#1C2A30', STEEL = '#5E6B70', SUN = '#E9A520';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const arrow = (ctx, x1, y1, x2, y2, col, w = 6) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * 10, y2 + Math.sin(a) * 10); ctx.lineTo(x2 + Math.cos(a + 2.5) * 22, y2 + Math.sin(a + 2.5) * 22); ctx.lineTo(x2 + Math.cos(a - 2.5) * 22, y2 + Math.sin(a - 2.5) * 22); ctx.fill(); };
const bottle = (ctx, x, y, s, col = '#7FC3E0') => { ctx.fillStyle = col; rrect(ctx, x - s * 0.18, y - s * 0.6, s * 0.36, s * 0.6, s * 0.08); ctx.fill(); ctx.fillRect(x - s * 0.07, y - s * 0.78, s * 0.14, s * 0.2); ctx.fillStyle = '#1F7FA8'; ctx.fillRect(x - s * 0.09, y - s * 0.84, s * 0.18, s * 0.08); };
const wrap = (ctx, x, y, s, col = '#E9A520') => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.4); for (let i = 0; i <= 6; i++) ctx.lineTo(x - s * 0.4 + i * s * 0.8 / 6, y - s * 0.4 + (i % 2 ? -5 : 0)); ctx.lineTo(x + s * 0.4, y); for (let i = 6; i >= 0; i--) ctx.lineTo(x - s * 0.4 + i * s * 0.8 / 6, y + (i % 2 ? 5 : 0)); ctx.fill(); };
const leaf = (ctx, x, y, s, col = '#5E9E4A') => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - s * 0.3, s * 0.22, s * 0.38, 0.5, 0, 7); ctx.fill(); };
const bin = (ctx, x, y, s, col = STEEL) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s); ctx.lineTo(x + s * 0.4, y - s); ctx.lineTo(x + s * 0.32, y); ctx.lineTo(x - s * 0.32, y); ctx.fill(); ctx.fillRect(x - s * 0.48, y - s * 1.1, s * 0.96, s * 0.1); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * s * 0.15, y - s * 0.85); ctx.lineTo(x + k * s * 0.13, y - s * 0.15); ctx.stroke(); } };
// ---------------------------------------------------------------- 3-D hook: Bantargebang
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 106.999, -6.349, 0, lerp(7.5, 4.2, k), lerp(200, 250, k), lerp(48, 30, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'TPST BANTARGEBANG · BEKASI', 'Ke mana sampah kita berakhir?');
    { const [x, y, ok] = scr(106.999, -6.349, 0.04); if (ok) show(ctx, t, u(0) + 1.5, 1e9, () => tag(ctx, 'gunungan sampah', x, y - 40, RED, { size: 20, align: 'center' })); }
    show(ctx, t, u(0) + 0.5, u(4), () => { const x0 = W - 660, y0 = 270; panel(ctx, x0, y0, 600, 500, { acc: STEEL }); text(ctx, 'ISI TEMPAT SAMPAH', x0 + 30, y0 + 46, fM(20, 700), STEEL); bin(ctx, x0 + 120, y0 + 420, 170);
      const IT = [[tw('botol', u(1)), bottle, '#7FC3E0', 'minyak bumi', R.barrel], [tw('bungkus', u(1)), wrap, SUN, 'hutan', R.tree], [tw('sayur', u(1)), leaf, '#5E9E4A', 'tanah pertanian', null]];
      IT.forEach(([t0, f, c, src, g], i) => { const kk = E.outCubic(clamp((t - t0) / 0.8)); if (kk <= 0) return; const x = lerp(x0 + 120, x0 + 250, kk), y = lerp(y0 + 300, y0 + 130 + i * 110, kk); f(ctx, x, y + 20, 60, c);
        show(ctx, t, u(2) + i * 0.6, 1e9, () => { arrow(ctx, x0 + 285, y, x0 + 335, y, D.muted, 3); if (g === R.barrel) R.barrel(ctx, x0 + 375, y + 30, 50); else if (g === R.tree) R.tree(ctx, x0 + 375, y + 30, 60, LING, 1); else { ctx.fillStyle = '#9DBF5A'; for (let q = 0; q < 3; q++) ctx.fillRect(x0 + 350, y - 10 + q * 12, 50, 8); } text(ctx, src, x0 + 415, y + 8, fS(20, 700), D.fg); }); }); });
    show(ctx, t, u(4), 1e9, () => { const x0 = W - 760, y0 = 290; panel(ctx, x0, y0, 700, 300, { acc: RED }); text(ctx, 'POLA KITA', x0 + 30, y0 + 46, fM(20, 700), RED);
      ['ambil', 'buat', 'pakai', 'buang'].forEach((s, i) => { const t0 = tw(['mengambil,', 'membuat,', 'memakai,', 'membuangnya.'][i], u(4)); pop(ctx, t, t0 - 0.1, x0 + 100 + i * 165, y0 + 150, () => { ctx.fillStyle = i === 3 ? RED : DARK; rrect(ctx, x0 + 40 + i * 165, y0 + 110, 120, 70, 35); ctx.fill(); text(ctx, s, x0 + 100 + i * 165, y0 + 155, fS(26, 700), '#fff', 'center'); if (i < 3) arrow(ctx, x0 + 164 + i * 165, y0 + 145, x0 + 200 + i * 165, y0 + 145, D.muted, 4); }); });
      show(ctx, t, u(5), 1e9, () => { const n = 8 * clamp((t - u(5)) / 1.2); text(ctx, `× ${n.toFixed(0)} miliar manusia`, x0 + 40, y0 + 250, fS(34, 700), D.fg); show(ctx, t, tw('cukup?', u(5)), 1e9, () => text(ctx, 'bumi cukup?', x0 + 660, y0 + 250, fS(34, 700), RED, 'right')); }); });
    show(ctx, t, u(6) + 0.3, 1e9, () => { panel(ctx, 64, H - 230, 860, 120, { acc: ACC }); text(ctx, 'Pembangunan berkelanjutan', 100, H - 152, fS(48, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Bantargebang, Bekasi · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- Brundtland + three pillars
function sBrund(ctx, t) {
  scene(ctx, t, 'brund', () => { const a = SC.brund[0]; const kp = E.inOutCubic(clamp((t - u(11) + 0.3) / 1.2));
    headline(ctx, kp < 0.5 ? 'Laporan Brundtland · 1987' : 'Tiga pilar', 140, 150, 60, D.fg, t, a + 0.1);
    if (kp < 1) { ctx.save(); ctx.globalAlpha *= 1 - kp;
      pop(ctx, t, a + 0.4, 400, 560, () => { panel(ctx, 140, 260, 520, 640, { acc: ACC }); ctx.fillStyle = '#E9F1E6'; rrect(ctx, 220, 320, 360, 440, 10); ctx.fill(); ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = ACC; ctx.fillRect(220, 320, 24, 440);
        text(ctx, 'Our Common', 410, 440, fS(38, 700), DARK, 'center'); text(ctx, 'Future', 410, 488, fS(38, 700), DARK, 'center'); ctx.strokeStyle = SEA; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(410, 610, 60, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(410, 610, 25, 60, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(350, 610); ctx.lineTo(470, 610); ctx.stroke();
        text(ctx, 'WCED · 1987', 400, 820, fM(22, 700), D.fg, 'center'); text(ctx, 'Laporan Brundtland', 400, 860, fS(26, 700), ACC, 'center'); });
      show(ctx, t, u(10), 1e9, () => { const x0 = 720, y0 = 260; panel(ctx, x0, y0, 1060, 640, { acc: ACC }); text(ctx, 'SUSTAINABLE DEVELOPMENT', x0 + 30, y0 + 46, fM(20, 700), ACC);
        text(ctx, 'memenuhi kebutuhan generasi sekarang', x0 + 30, y0 + 110, fS(34, 700), D.fg); text(ctx, 'tanpa mengorbankan kemampuan generasi', x0 + 30, y0 + 156, fS(34, 700), D.fg); text(ctx, 'mendatang memenuhi kebutuhan mereka', x0 + 30, y0 + 202, fS(34, 700), D.fg);
        const kk = clamp((t - tw('mengorbankan', u(10))) / 1.5); const cx = x0 + 530, cy = y0 + 420; const tilt = 0.25 * (1 - E.outBack(kk));
        ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = STEEL; ctx.beginPath(); ctx.moveTo(-30, 160); ctx.lineTo(30, 160); ctx.lineTo(0, 0); ctx.fill(); ctx.rotate(tilt); ctx.fillStyle = DARK; ctx.fillRect(-360, -8, 720, 16);
        I.person(ctx, -250, -10, 90, EKO); I.person(ctx, -170, -10, 90, EKO); text(ctx, 'sekarang', -210, 50, fS(24, 700), D.fg, 'center');
        show(ctx, t, tw('generasi', u(10), 1), 1e9, () => { I.person(ctx, 180, -10, 70, LING, { kind: 'child' }); I.person(ctx, 260, -10, 70, LING, { kind: 'child' }); text(ctx, 'mendatang', 220, 50, fS(24, 700), D.fg, 'center'); }); ctx.restore(); }); ctx.restore(); }
    if (kp > 0) { ctx.save(); ctx.globalAlpha *= kp; const cx = 760, cy = 600, r = 190; const kj = E.inOutCubic(clamp((t - u(13)) / 1.2)); const d = lerp(260, 120, kj);
      const P = [[EKO, 'ekonomi', 'economic', -Math.PI / 2, (x, y) => R.coin(ctx, x, y, 60)], [SOS, 'sosial', 'social', Math.PI / 6, (x, y) => { I.person(ctx, x - 25, y + 30, 60, '#fff'); I.person(ctx, x + 25, y + 30, 60, '#fff'); }], [LING, 'lingkungan', 'environmental', 5 * Math.PI / 6, (x, y) => R.tree(ctx, x, y + 40, 80, '#fff', 1)]];
      P.forEach(([c, s, e, ang, f], i) => { const t0 = tw(['ekonomi,', 'sosial,', 'lingkungan.'][i], u(12)); pop(ctx, t, t0 - 0.1, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, () => { const x = cx + Math.cos(ang) * d, y = cy + Math.sin(ang) * d; ctx.save(); ctx.globalAlpha *= 0.82; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); const lx = cx + Math.cos(ang) * (d + 70), ly = cy + Math.sin(ang) * (d + 70); f(lx, ly - 30); text(ctx, s, lx, ly + 50, fS(30, 700), '#fff', 'center'); text(ctx, e, lx, ly + 80, fF(20), 'rgba(255,255,255,0.9)', 'center'); }); });
      show(ctx, t, u(13) + 0.6, 1e9, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, 7); ctx.fill(); text(ctx, 'seimbang', cx, cy + 8, fS(22, 700), DARK, 'center'); });
      show(ctx, t, u(14), 1e9, () => { const x0 = 1260, y0 = 300; [['ekonomi tumbuh,', 'lingkungan rusak', 'merusak'], ['lingkungan dijaga,', 'rakyat miskin', 'miskin.']].forEach(([l1, l2, w], i) => { pop(ctx, t, tw(w, u(14)) - 0.2, x0 + 260, y0 + 120 + i * 300, () => { panel(ctx, x0, y0 + i * 300, 520, 250, { acc: RED }); text(ctx, l1, x0 + 30, y0 + 80 + i * 300, fS(30, 700), D.fg); text(ctx, l2, x0 + 30, y0 + 124 + i * 300, fS(30, 700), RED); N.xmark(ctx, x0 + 440, y0 + 190 + i * 300, 50, 1); text(ctx, 'tidak berkelanjutan', x0 + 30, y0 + 200 + i * 300, fS(22, 600), D.muted); }); }); });
      ctx.restore(); }
  });
}
// ---------------------------------------------------------------- SDGs
const SDGC = ['#C8452B', '#D9A520', '#3A9A4A', '#B8323A', '#E2523A', '#2BA6C9', '#F0B323', '#8E2A4A', '#E8762B', '#D33A7A', '#F09A2B', '#B88A2A', '#3F7A4A', '#1F7FA8', '#5EAA3A', '#1F5A8A', '#1C3F6A'];
const SDGN = { 6: ['air bersih & sanitasi', I.drop], 7: ['energi bersih & terjangkau', null], 12: ['konsumsi & produksi bertanggung jawab', null], 13: ['penanganan perubahan iklim', null], 14: ['ekosistem lautan', null], 15: ['ekosistem daratan', null] };
function sSdg(ctx, t) {
  scene(ctx, t, 'sdg', () => { const a = SC.sdg[0]; const ks = E.inOutCubic(clamp((t - u(20) + 0.3) / 1.2));
    headline(ctx, ks < 0.5 ? 'Sustainable Development Goals' : 'Tujuan yang dekat dengan bab ini', 140, 150, 60, D.fg, t, a + 0.1);
    const t16 = tw('SDGs.', u(16)); const cs = 150, gx = 140, gy = 270;
    for (let i = 0; i < 17; i++) { const r0 = Math.floor(i / 6), c0 = i % 6; const x = gx + c0 * (cs + 14), y = gy + r0 * (cs + 14); const t0 = t16 + i * 0.07;
      const key = [6, 7, 12, 13, 14, 15].indexOf(i + 1); const hit = key >= 0 ? u(20 + key) : 1e9; const dim = ks > 0 && t < hit ? 0.25 : 1;
      pop(ctx, t, t0, x + cs / 2, y + cs / 2, () => { ctx.save(); ctx.globalAlpha *= key < 0 ? lerp(1, 0.18, ks) : dim; ctx.fillStyle = SDGC[i]; rrect(ctx, x, y, cs, cs, 10); ctx.fill(); text(ctx, String(i + 1), x + 18, y + 54, fS(48, 700), '#fff'); ctx.restore(); }); }
    if (ks < 1) { ctx.save(); ctx.globalAlpha *= 1 - ks;
      show(ctx, t, u(17), 1e9, () => { const x0 = 1180, y0 = 270; [['17', 'tujuan', 'goals', tw('tujuan', u(17))], ['169', 'target', 'targets', tw('target,', u(17))], ['2030', 'tenggat', '', tw('tiga', u(17))]].forEach(([n, s, e, t0], i) => pop(ctx, t, t0 - 0.1, x0 + 280, y0 + 70 + i * 140, () => { panel(ctx, x0, y0 + i * 140, 560, 120, { acc: ACC }); text(ctx, n, x0 + 30, y0 + 84 + i * 140, fS(62, 700), D.fg); text(ctx, s, x0 + 230, y0 + 70 + i * 140, fS(28, 700), D.fg); if (e) text(ctx, e, x0 + 230, y0 + 100 + i * 140, fF(22), ACC); })); });
      show(ctx, t, u(18), 1e9, () => { const x0 = 140, y0 = 790, w = 1640; panel(ctx, x0, y0, w, 200, { acc: SEA }); const X = (yr) => x0 + 80 + (yr - 2000) / 30 * (w - 160); const kk = clamp((t - u(18)) / 1.5);
        ctx.fillStyle = '#8A9AA0'; rrect(ctx, X(2000), y0 + 60, (X(2015) - X(2000)) * Math.min(1, kk * 2), 50, 25); ctx.fill(); text(ctx, 'MDGs · 2000–2015', X(2000) + 20, y0 + 94, fS(24, 700), '#fff');
        if (kk > 0.5) { ctx.fillStyle = ACC; rrect(ctx, X(2015), y0 + 60, (X(2030) - X(2015)) * (kk * 2 - 1), 50, 25); ctx.fill(); text(ctx, 'SDGs · 2015–2030', X(2015) + 20, y0 + 94, fS(24, 700), '#fff'); }
        [2000, 2015, 2030].forEach((yr) => text(ctx, String(yr), X(yr), y0 + 150, fM(20, 700), D.fg, 'center'));
        show(ctx, t, u(19), 1e9, () => { ctx.fillStyle = RED; rrect(ctx, x0 + w - 640, y0 + 130, 600, 50, 25); ctx.fill(); text(ctx, 'Indonesia: TPB · Perpres 111/2022', x0 + w - 340, y0 + 164, fS(24, 700), '#fff', 'center'); }); }); ctx.restore(); }
    if (ks > 0) { ctx.save(); ctx.globalAlpha *= ks; const x0 = 1180, y0 = 270; panel(ctx, x0, y0, 600, 720, { acc: SEA });
      [6, 7, 12, 13, 14, 15].forEach((g, i) => show(ctx, t, u(20 + i), 1e9, () => { const y = y0 + 50 + i * 110; const k = pe(t, u(20 + i), 0.5); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = SDGC[g - 1]; rrect(ctx, x0 + 30, y, 90, 90, 10); ctx.fill(); text(ctx, String(g), x0 + 75, y + 60, fS(40, 700), '#fff', 'center');
        const ic = x0 + 520, iy = y + 45; if (g === 6) I.drop(ctx, ic, iy, 50, SEA); else if (g === 7) R.sun(ctx, ic, iy, 40, SUN, t); else if (g === 12) { ctx.strokeStyle = '#B88A2A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(ic - 14, iy, 18, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(ic + 14, iy, 18, 0, 7); ctx.stroke(); } else if (g === 13) { ctx.fillStyle = '#3F7A4A'; ctx.beginPath(); ctx.arc(ic, iy, 30, 0, 7); ctx.fill(); } else if (g === 14) R.fish(ctx, ic, iy, 60, SEA, t); else R.tree(ctx, ic, iy + 30, 60, LING, 1);
        const lines = g === 12 ? [SDGN[g][0].split(' bertanggung')[0], 'bertanggung jawab'] : [SDGN[g][0]]; lines.forEach((l, j) => text(ctx, l, x0 + 140, y + 44 + j * 30 - (lines.length - 1) * 12, fS(24, 700), D.fg)); ctx.restore(); })); ctx.restore(); }
  });
}
// ---------------------------------------------------------------- linear vs circular + hierarchy
function sSirk(ctx, t) {
  scene(ctx, t, 'sirk', () => { const a = SC.sirk[0]; const kh = E.inOutCubic(clamp((t - u(30) + 0.3) / 1.2));
    headline(ctx, kh < 0.5 ? 'Ekonomi linear vs sirkular' : 'Urutan pengelolaan sampah', 140, 150, 60, D.fg, t, a + 0.1);
    if (kh < 1) { ctx.save(); ctx.globalAlpha *= 1 - kh;
      show(ctx, t, u(27), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 800, 560, { acc: RED }); text(ctx, 'EKONOMI LINEAR', x0 + 30, y0 + 46, fM(20, 700), RED); text(ctx, 'linear economy · ambil → buat → buang', x0 + 30, y0 + 86, fF(26), D.fg);
        const st = [[x0 + 110, 'ambil', (x, y) => R.barrel(ctx, x, y + 40, 70)], [x0 + 400, 'buat', (x, y) => R.factory(ctx, x, y + 50, 120, STEEL, t)], [x0 + 680, 'buang', (x, y) => { ctx.fillStyle = '#8A7A5A'; ctx.beginPath(); ctx.moveTo(x - 80, y + 50); ctx.quadraticCurveTo(x, y - 60, x + 80, y + 50); ctx.fill(); }]];
        st.forEach(([x, s, f]) => { f(x, y0 + 280); text(ctx, s, x, y0 + 400, fS(28, 700), D.fg, 'center'); }); arrow(ctx, x0 + 170, y0 + 300, x0 + 320, y0 + 300, D.muted, 4); arrow(ctx, x0 + 480, y0 + 300, x0 + 600, y0 + 300, D.muted, 4);
        const ph = (t * 0.25) % 1; const bx = lerp(x0 + 110, x0 + 680, ph); bottle(ctx, bx, y0 + 230, 50); text(ctx, 'bahan berakhir sebagai sampah', x0 + 30, y0 + 500, fS(24, 600), RED); });
      show(ctx, t, u(28), 1e9, () => { const x0 = 980, y0 = 260; panel(ctx, x0, y0, 800, 560, { acc: LING }); text(ctx, 'EKONOMI SIRKULAR', x0 + 30, y0 + 46, fM(20, 700), LING); text(ctx, 'circular economy · bahan tetap beredar', x0 + 30, y0 + 86, fF(26), D.fg);
        const cx = x0 + 400, cy = y0 + 320, r = 160; ctx.strokeStyle = LING; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2 * clamp((t - u(28)) / 1.5)); ctx.stroke();
        ['desain awet', 'perbaikan', 'pakai ulang', 'daur ulang'].forEach((s, i) => { const ang = -Math.PI / 2 + i * Math.PI / 2; const t0 = tw(['awet,', 'perbaikan,', 'pemakaian', 'daur'][i], u(28)); pop(ctx, t, t0 - 0.1, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, () => { const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r; ctx.fillStyle = LING; rrect(ctx, x - 90, y - 24, 180, 48, 24); ctx.fill(); text(ctx, s, x, y + 8, fS(22, 700), '#fff', 'center'); }); });
        const ang = t * 1.2; bottle(ctx, cx + Math.cos(ang) * (r - 50), cy + Math.sin(ang) * (r - 50) + 20, 46);
        show(ctx, t, u(29), 1e9, () => { ctx.fillStyle = '#E9F1E6'; rrect(ctx, x0 + 30, y0 + 500, 740, 44, 22); ctx.fill(); text(ctx, 'sampah industri A = bahan baku industri B', x0 + 400, y0 + 530, fS(22, 700), LING, 'center'); }); });
      ctx.restore(); }
    if (kh > 0) { ctx.save(); ctx.globalAlpha *= kh; const L = [['1', 'kurangi', 'reduce', tw('mengurangi', u(31)), '#2E8A5C'], ['2', 'pakai ulang', 'reuse', tw('memakai', u(31)), '#5EAA3A'], ['3', 'daur ulang', 'recycle', tw('mendaur', u(31)), '#D9A520'], ['4', 'pemulihan energi', 'energy recovery', tw('pemulihan', u(32)), '#E8762B'], ['5', 'pembuangan ke TPA', 'disposal', tw('pembuangan', u(32)), '#C8452B']];
      const cx = 760, y0 = 280, h = 120; L.forEach(([n, s, e, t0, c], i) => { const w = lerp(1100, 380, i / 4); pop(ctx, t, t0 - 0.15, cx, y0 + i * (h + 10) + h / 2, () => { const y = y0 + i * (h + 10); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.lineTo(cx + w / 2, y); ctx.lineTo(cx + w / 2 - 40, y + h); ctx.lineTo(cx - w / 2 + 40, y + h); ctx.fill(); text(ctx, `${n}  ${s}`, cx, y + 58, fS(34, 700), '#fff', 'center'); text(ctx, e, cx, y + 94, fF(24), 'rgba(255,255,255,0.92)', 'center'); }); });
      show(ctx, t, tw('mengurangi', u(31)) + 0.5, 1e9, () => { const x0 = 1380, y0 = 280; panel(ctx, x0, y0, 400, 230, { acc: LING }); arrow(ctx, x0 + 60, y0 + 190, x0 + 60, y0 + 50, LING, 8); text(ctx, 'paling', x0 + 110, y0 + 100, fS(32, 700), D.fg); text(ctx, 'diutamakan', x0 + 110, y0 + 144, fS(32, 700), LING); });
      show(ctx, t, tw('terakhir', u(32)), 1e9, () => { const x0 = 1380, y0 = 760; panel(ctx, x0, y0, 400, 160, { acc: RED }); text(ctx, 'pilihan', x0 + 40, y0 + 70, fS(32, 700), D.fg); text(ctx, 'terakhir', x0 + 40, y0 + 114, fS(32, 700), RED); });
      ctx.restore(); }
  });
}
// ---------------------------------------------------------------- carrying capacity, DDLP, footprint
function sDaya(ctx, t) {
  scene(ctx, t, 'daya', () => { const a = SC.daya[0]; const kf = E.inOutCubic(clamp((t - u(36) + 0.3) / 1.2));
    headline(ctx, kf < 0.5 ? 'Daya dukung & daya tampung' : 'Daya dukung lahan pertanian', 140, 150, 60, D.fg, t, a + 0.1);
    if (kf < 1) { ctx.save(); ctx.globalAlpha *= 1 - kf;
      show(ctx, t, u(34), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 800, 640, { acc: LING }); text(ctx, 'DAYA DUKUNG', x0 + 30, y0 + 50, fS(32, 700), LING); text(ctx, 'carrying capacity', x0 + 30, y0 + 90, fF(26), D.fg);
        ctx.fillStyle = '#C9D9A0'; ctx.beginPath(); ctx.ellipse(x0 + 400, y0 + 440, 330, 110, 0, 0, 7); ctx.fill(); for (let k = 0; k < 5; k++) R.tree(ctx, x0 + 150 + k * 120, y0 + 400 - (k % 2) * 20, 70, LING, 1);
        const n = Math.floor(1 + 7 * clamp((t - u(34)) / 5)); for (let k = 0; k < n; k++) I.person(ctx, x0 + 170 + k * 70, y0 + 500, 60, k < 6 ? EKO : RED);
        text(ctx, 'kemampuan lingkungan mendukung kehidupan', x0 + 30, y0 + 600, fS(24, 600), D.fg); });
      show(ctx, t, u(35), 1e9, () => { const x0 = 980, y0 = 260; panel(ctx, x0, y0, 800, 640, { acc: SEA }); text(ctx, 'DAYA TAMPUNG', x0 + 30, y0 + 50, fS(32, 700), SEA); text(ctx, 'kemampuan menyerap zat / limbah', x0 + 30, y0 + 90, fF(26), D.fg);
        ctx.fillStyle = SEA; ctx.fillRect(x0 + 40, y0 + 380, 720, 140); N.seaBand(ctx, x0 + 40, x0 + 760, y0 + 376, 20, t, SEA, 5); R.factory(ctx, x0 + 160, y0 + 370, 140, STEEL, t);
        const kk = clamp((t - u(35)) / 4); ctx.fillStyle = `rgba(110,90,50,${0.7 * kk})`; ctx.beginPath(); ctx.ellipse(x0 + 300 + 160 * kk, y0 + 440, 60 + 220 * kk, 40, 0, 0, 7); ctx.fill(); arrow(ctx, x0 + 230, y0 + 350, x0 + 280, y0 + 420, '#6E5A32', 5);
        text(ctx, 'melebihi daya tampung → tercemar', x0 + 30, y0 + 600, fS(24, 600), RED); });
      ctx.restore(); }
    if (kf > 0) { ctx.save(); ctx.globalAlpha *= kf; const kj = E.inOutCubic(clamp((t - u(41) + 0.3) / 1.2));
      if (kj < 1) { ctx.save(); ctx.globalAlpha *= 1 - kj; const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1000, 420, { acc: ACC }); text(ctx, 'RUMUS DDLP', x0 + 30, y0 + 46, fM(20, 700), ACC);
        text(ctx, 'luas lahan panen per kapita', x0 + 550, y0 + 170, fS(36, 700), D.fg, 'center'); ctx.fillStyle = D.fg; ctx.fillRect(x0 + 170, y0 + 200, 760, 5); text(ctx, 'kebutuhan lahan per kapita', x0 + 550, y0 + 260, fS(36, 700), D.fg, 'center'); text(ctx, 'untuk swasembada pangan', x0 + 550, y0 + 306, fS(28, 600), D.muted, 'center'); text(ctx, 'DDLP =', x0 + 30, y0 + 214, fS(30, 700), ACC);
        [['> 1', 'mampu swasembada', LING, u(38)], ['= 1', 'seimbang', SUN, u(39)], ['< 1', 'belum mampu swasembada', RED, u(40)]].forEach(([v, s, c, t0], i) => pop(ctx, t, t0 - 0.1, 1460, 330 + i * 200, () => { panel(ctx, 1180, 260 + i * 200, 600, 170, { acc: c }); text(ctx, v, 1220, 370 + i * 200, fS(64, 700), c); text(ctx, s, 1380, 360 + i * 200, fS(28, 700), D.fg); }));
        show(ctx, t, u(37) + 1, 1e9, () => { const x1 = 140, y1 = 710; panel(ctx, x1, y1, 1000, 190, { acc: SUN }); for (let k = 0; k < 6; k++) { ctx.fillStyle = '#D9B84A'; ctx.fillRect(x1 + 40 + k * 90, y1 + 50, 70, 100); } text(ctx, 'sawah panen ÷ penduduk', x1 + 600, y1 + 90, fS(26, 700), D.fg); text(ctx, 'dibanding kebutuhan', x1 + 600, y1 + 130, fS(26, 700), D.muted); }); ctx.restore(); }
      if (kj > 0) { ctx.save(); ctx.globalAlpha *= kj; const x0 = 140, y0 = 260; panel(ctx, x0, y0, 700, 680, { acc: RED }); text(ctx, 'JEJAK EKOLOGIS', x0 + 30, y0 + 46, fM(20, 700), RED); text(ctx, 'ecological footprint', x0 + 30, y0 + 86, fF(28), D.fg);
        ctx.save(); ctx.translate(x0 + 350, y0 + 400); ctx.fillStyle = '#7A5A38'; ctx.beginPath(); ctx.ellipse(0, 40, 110, 170, 0, 0, 7); ctx.fill(); [[-90, -170], [-40, -200], [10, -205], [60, -190], [100, -160]].forEach(([dx, dy], i) => { ctx.beginPath(); ctx.arc(dx, dy, 24 - i * 2, 0, 7); ctx.fill(); });
        const fill = clamp((t - u(41) - 1) / 3); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 40, 100, 160, 0, 0, 7); ctx.clip(); [['#5E9E4A', 'hutan'], ['#D9B84A', 'lahan pangan'], ['#5FA8CF', 'perairan'], ['#9A9488', 'terbangun']].forEach(([c], i) => { ctx.fillStyle = c; ctx.fillRect(-110, 200 - (i + 1) * 90 * fill, 220, 90 * fill); }); ctx.restore(); ctx.restore();
        [['hutan', '#5E9E4A'], ['lahan pangan', '#D9B84A'], ['perairan', '#5FA8CF'], ['terbangun', '#9A9488']].forEach(([s, c], i) => { ctx.fillStyle = c; ctx.fillRect(x0 + 530, y0 + 520 - i * 50, 24, 24); text(ctx, s, x0 + 564, y0 + 540 - i * 50, fS(18, 600), D.fg); });
        show(ctx, t, u(42), 1e9, () => { const x1 = 880, y1 = 260; panel(ctx, x1, y1, 900, 300, { acc: RED }); text(ctx, 'KONSUMSI MANUSIA vs KEMAMPUAN BUMI', x1 + 30, y1 + 46, fM(18, 700), RED); const kk = E.outCubic(clamp((t - u(42)) / 1.5));
          ctx.fillStyle = LING; ctx.beginPath(); ctx.arc(x1 + 160, y1 + 170, 80, 0, 7); ctx.fill(); text(ctx, '1 bumi', x1 + 160, y1 + 280, fS(22, 700), D.fg, 'center'); ctx.save(); ctx.globalAlpha *= kk; ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x1 + 400, y1 + 170, 80, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x1 + 560, y1 + 170, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.7); ctx.lineTo(x1 + 560, y1 + 170); ctx.fill(); ctx.restore(); text(ctx, '± 1,7 bumi dipakai', x1 + 480, y1 + 280, fS(22, 700), RED, 'center'); text(ctx, 'per tahun', x1 + 720, y1 + 176, fS(22, 600), D.muted); });
        show(ctx, t, u(43), 1e9, () => { const x1 = 880, y1 = 590, w = 900; panel(ctx, x1, y1, w, 350, { acc: SUN }); text(ctx, 'EARTH OVERSHOOT DAY', x1 + 30, y1 + 46, fM(18, 700), '#B07A10'); const bx = x1 + 50, bw = w - 100, by = y1 + 130; const fr = 212 / 365; const kk = clamp((t - u(43)) / 2);
          ctx.fillStyle = LING; ctx.fillRect(bx, by, bw * fr * Math.min(1, kk * 1.3), 60); if (kk > 0.77) { ctx.fillStyle = RED; ctx.fillRect(bx + bw * fr, by, bw * (1 - fr) * (kk - 0.77) / 0.23, 60); }
          'JFMAMJJASOND'.split('').forEach((m, i) => text(ctx, m, bx + bw * (i + 0.5) / 12, by + 94, fM(18, 700), D.fg, 'center')); ctx.fillStyle = DARK; ctx.fillRect(bx + bw * fr - 2, by - 30, 4, 120); text(ctx, 'akhir Juli / awal Agustus', bx + bw * fr, by - 40, fS(22, 700), DARK, 'center');
          text(ctx, 'jatah setahun habis', bx, by + 160, fS(22, 700), LING); text(ctx, 'sisanya: "berutang" pada bumi', bx + bw, by + 160, fS(22, 700), RED, 'right'); }); ctx.restore(); }
      ctx.restore(); }
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[106.999, -6.349, 5, 220, 36], [106.997, -6.347, 4, 250, 30], [107.000, -6.350, 6.5, 190, 44]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-11', title: 'Pembangunan Berkelanjutan', sub: 'Brundtland · tiga pilar · SDGs · ekonomi sirkular · daya dukung', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 4 · Pengelolaan sumber daya', next: 'B03-12 · Hitungan Sumber Daya',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['brund', 9], ['sdg', 15], ['sirk', 26], ['daya', 33], ['soal', 44], ['jebakan', 53], ['ringkas', 62], ['outro', 67]],
  TERMS: [['Pembangunan berkelanjutan', 'sustainable development', '', 10], ['Tujuan Pembangunan Berkelanjutan', 'Sustainable Development Goals', '', 16], ['Ekonomi linear', 'linear economy', '', 27], ['Ekonomi sirkular', 'circular economy', '', 28], ['Reduce · reuse · recycle', 'waste hierarchy', '', 31], ['Daya dukung', 'carrying capacity', '', 34], ['Jejak ekologis', 'ecological footprint', '', 41], ['Hari lampaui bumi', 'Earth Overshoot Day', '', 43]],
  soal: {
    q: 'Sebuah kabupaten memiliki lahan panen 30.000 ha dan penduduk 200.000 jiwa. Kebutuhan lahan untuk swasembada pangan 0,2 ha/orang. Daya dukung lahan pertanian dan penduduk maksimum yang dapat didukung adalah …',
    opts: ['1,33 · mampu swasembada · 150.000 jiwa', '0,75 · belum swasembada · 150.000 jiwa', '0,75 · mampu swasembada · 200.000 jiwa', '0,15 · belum swasembada · 40.000 jiwa', '7,5 · mampu swasembada · 1.500.000 jiwa'], ans: 1, optFs: 24,
    ansT: () => u(51),
    steps: () => [[u(49), '30.000 ÷ 200.000 = 0,15 ha/orang', 0, 30], [u(50), 'DDLP = 0,15 ÷ 0,2 = 0,75', 1, 32], [u(51), '0,75 < 1 → belum swasembada', 0, 30], [u(52), '30.000 ÷ 0,2 = 150.000 jiwa', 1, 32]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(55), 'Berkelanjutan = tidak boleh memakai SDA', 'Boleh dipakai, asal tak melebihi daya dukung', u(56)], [u(58), 'Daur ulang = langkah utama', 'Urutan: reduce → reuse → recycle', u(60)]] },
  ringkas: { items: () => [[u(63), 'Brundtland 1987 · tiga pilar seimbang'], [u(64), 'SDGs: 17 tujuan · 169 target · 2030'], [u(65), 'Sirkular: reduce → reuse → recycle'], [u(66), 'DDLP > 1 → mampu swasembada pangan']] },
  scenes: { hero: sHero, hook: sHook, brund: sBrund, sdg: sSdg, sirk: sSirk, daya: sDaya },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('bantar'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 3, sunEl: 40, sunAz: 130, fogNear: 30, fogFar: 120, exposure: 1.12 }); },
});
