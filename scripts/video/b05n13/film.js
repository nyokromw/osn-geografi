// B05-13 · Batuan Metamorf · OSNGEO.id — Bab 5 (kit4): Tulungagung 3-D (gamping → marmer berubah di depan mata), panas-tekanan-fluida, protolit, rekristalisasi padat, intrusi yang memanggang aureol, tiga pasangan kontak, tumbukan lempeng yang memutar mika jadi sejajar, tangga sabak→gneis, zona sesar yang menggerus jadi milonit, diagram alir foto batuan + uji asam, Karangsambung 3-D.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC, rockTex, specimen, grain, lath, layerBox, LAY, KIND } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 324.1;
const ACC = '#6A4FB0', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0', SUN = '#E9A520';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let ST = null, SK = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const SP = (ctx, x, y, w, h, kind, t, o = {}) => specimen(ctx, x, y, w, h, kind, { t, fS, fF, ...o });
function spec(ctx, t, t0, x, y, w, h, kind, o = {}) { const k = pp(t, t0, 0.55); if (k <= 0) return; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-x - w / 2, -y - h / 2); SP(ctx, x, y, w, h, kind, t, o); ctx.restore(); }
// morph one texture into another inside a box (crystal-growth wipe)
function morph(ctx, B, a, b, k, t, seed = 3, z = 1) { ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 14); ctx.clip(); rockTex(ctx, B, a, seed, t, z); if (k > 0) { ctx.save(); ctx.beginPath(); const n = 40; for (let i = 0; i < n; i++) { const cx = B.x + R(i * 3 + seed) * B.w, cy = B.y + R(i * 5 + seed) * B.h, r = Math.max(0, (k * 1.6 - R(i + 9) * 0.6)) * Math.max(B.w, B.h) * 0.22; if (r > 0) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, 7); } } ctx.clip(); rockTex(ctx, B, b, seed + 1, t, z); ctx.restore(); } ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; rrect(ctx, B.x, B.y, B.w, B.h, 14); ctx.stroke(); }
// ---------------------------------------------------------------- hook: Tulungagung 3-D, limestone → marble
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(ST, 111.87, -8.22, 0, lerp(20, 13, k), lerp(170, 215, k), lerp(36, 26, k)); G3.renderSet(ctx, ST, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'TULUNGAGUNG · JAWA TIMUR', 'Dari batu gamping menjadi marmer');
    show(ctx, t, a + 0.8, 1e9, () => { const P = scr(ST, 111.835, -8.185, 0.03); dot(ctx, P[0], P[1], 9, RED); tag(ctx, 'Campurdarat · tambang marmer', P[0] + 16, P[1] - 14, RED, { size: 20 }); const Q = scr(ST, 111.92, -8.305, 0); tag(ctx, 'Samudra Hindia', Q[0], Q[1], BLU, { size: 18, align: 'center' }); });
    const x0 = W - 640; show(ctx, t, u(1), 1e9, () => { panel(ctx, x0, 260, 580, 700, { acc: ACC }); const mk = ease(pe(t, u(3), 4)); morph(ctx, { x: x0 + 40, y: 300, w: 500, h: 420 }, 'gamping', 'marmer', mk, t, 5, 1.3); text(ctx, mk < 0.5 ? 'Batu gamping' : 'Marmer', x0 + 290, 780, fS(40, 700), DARK, 'center'); text(ctx, mk < 0.5 ? 'sisa terumbu & cangkang' : 'kristal kalsit tumbuh ulang', x0 + 290, 826, fM(20, 700), D.muted, 'center');
      const hk = pe(t, u(2), 0.8); if (hk > 0) { for (let i = 0; i < 7; i++) { const ph = (t * 0.7 + i / 7) % 1; ctx.strokeStyle = `rgba(232,90,40,${0.7 * hk * (1 - ph)})`; ctx.lineWidth = 4; ctx.beginPath(); const x = x0 + 80 + i * 70; ctx.moveTo(x, 940 - ph * 90); ctx.quadraticCurveTo(x + 14, 920 - ph * 90, x, 900 - ph * 90); ctx.stroke(); } text(ctx, 'panas dari dalam Bumi', x0 + 290, 940, fM(18, 700), RED, 'center'); } });
    show(ctx, t, tw('meleleh,', u(3)), 1e9, () => popAt(ctx, t, tw('meleleh,', u(3)), 600, 1000, () => pill(ctx, 'TIDAK meleleh · tumbuh ulang dalam keadaan padat', 0, 0, DARK, 26)));
  }, { bg: false });
}
// ---------------------------------------------------------------- definition: agents, protolith, solid-state
function sJudul(ctx, t) {
  scene(ctx, t, 'judul', () => { const a = SC.judul[0];
    [['PANAS', 'heat', RED, 'panas'], ['TEKANAN', 'pressure', BLU, 'tekanan,'], ['FLUIDA', 'fluids', GRN, 'fluida']].forEach(([s, en, col, w], i) => { const ti = tw(w, u(6)); const k = pp(t, ti); if (k <= 0) return; const cx = 260 + i * 330, cy = 360; ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
      if (i === 0) { for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.moveTo(-30 + q * 30, 40); ctx.quadraticCurveTo(-10 + q * 30 + 10 * Math.sin(t * 4 + q), 0, -30 + q * 30, -40); ctx.stroke(); } }
      if (i === 1) { const s2 = 1 + 0.08 * Math.sin(t * 3); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => arrow(ctx, dx * 70 * s2, dy * 70 * s2, dx * 24, dy * 24, '#fff', 6, 14)); }
      if (i === 2) { for (let q = 0; q < 5; q++) { const ph = (t * 0.6 + q / 5) % 1; dot(ctx, -40 + q * 20, 40 - ph * 80, 8, `rgba(255,255,255,${1 - ph})`); } }
      ctx.restore(); text(ctx, s, cx, cy + 150, fS(30, 700), col, 'center'); text(ctx, en, cx, cy + 186, fF(22), PUR, 'center'); });
    show(ctx, t, tw('melebur.', u(6)), 1e9, () => tag(ctx, 'tanpa melebur', 160, 600, DARK, { size: 22 }));
    // protolith diagram
    const kp = pp(t, u(7)); if (kp > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, kp); panel(ctx, 1160, 220, 660, 400, { acc: ACC }); text(ctx, 'PROTOLIT · protolith', 1190, 270, fM(20, 700), ACC); ['granit', 'gamping', 'sekis'].forEach((k, i) => { const ti = tw(['beku,', 'sedimen,', 'metamorf'][i], u(8)); if (t < ti) return; ctx.save(); rrect(ctx, 1190, 300 + i * 100, 130, 80, 10); ctx.clip(); rockTex(ctx, { x: 1190, y: 300 + i * 100, w: 130, h: 80 }, k, i + 2, t, 0.6); ctx.restore(); text(ctx, ['batuan beku', 'batuan sedimen', 'batuan metamorf lain'][i], 1340, 350 + i * 100, fS(26, 700), D.fg); arrow(ctx, 1620, 340 + i * 100, 1700, 440, ACC, 4, 12); }); text(ctx, 'metamorf', 1720, 450, fS(26, 700), ACC); ctx.restore(); }
    // solid-state recrystallisation
    const kr = pe(t, u(9), 0.6); if (kr > 0) { const B = { x: 1160, y: 680, w: 660, h: 300 }; ctx.save(); ctx.globalAlpha = kr; ctx.fillStyle = '#fff'; rrect(ctx, B.x, B.y, B.w, B.h, 16); ctx.fill(); ctx.strokeStyle = D.line; ctx.stroke(); const g = ease(clamp((t - u(9)) / 4)); const n = Math.round(lerp(60, 14, g)); for (let q = 0; q < n; q++) { const cols = Math.ceil(Math.sqrt(n * 2.2)), rows = Math.ceil(n / cols); const cw = (B.w - 40) / cols, ch = (B.h - 40) / rows; grain(ctx, B.x + 20 + (q % cols + 0.5) * cw, B.y + 20 + (Math.floor(q / cols) + 0.5) * ch, Math.min(cw, ch) * 0.52, mixC('#E8E2D6', '#CFC6B4', R(q)), q, { jag: 0.15, n: 6, hl: 0.5 }); } text(ctx, 'mineral tumbuh ulang — tetap PADAT', B.x + 20, B.y + B.h + 36, fM(20, 700), DARK); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Batuan metamorf', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'metamorphic rock', 640, 150, fF(36), PUR));
  });
}
// ---------------------------------------------------------------- contact metamorphism section
function contactSection(ctx, B, t, { aure = 1, glow = 1 } = {}) { ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); const n = 6; const cols = ['#C9C2B0', '#E2C68E', '#8C8A86', '#C9C2B0', '#E2C68E', '#8C8A86']; for (let k = 0; k < n; k++) { ctx.fillStyle = cols[k]; ctx.fillRect(B.x, B.y + k * B.h / n, B.w, B.h / n + 1); ctx.strokeStyle = 'rgba(60,40,20,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(B.x, B.y + k * B.h / n); ctx.lineTo(B.x + B.w, B.y + k * B.h / n); ctx.stroke(); }
  const cx = B.x + B.w * 0.5, cy = B.y + B.h + 40; if (aure > 0) { for (let r = 3; r >= 1; r--) { ctx.fillStyle = `rgba(${[0, 210, 230, 245][r]},${[0, 80, 140, 190][r]},${[0, 40, 80, 120][r]},${0.38 * aure})`; ctx.beginPath(); ctx.ellipse(cx, cy, (240 + r * 110) * aure, (330 + r * 95) * aure, 0, 0, 7); ctx.fill(); } }
  const g = ctx.createRadialGradient(cx, cy - 100, 20, cx, cy, 300); g.addColorStop(0, '#FFCE6A'); g.addColorStop(1, '#C2401C'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 240, 330, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 3) * glow; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx, cy - 120, 120, 120, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.stroke(); return [cx, cy]; }
function sKontak(ctx, t) {
  scene(ctx, t, 'kontak', () => { const a = SC.kontak[0]; const B = { x: 120, y: 250, w: 1080, h: 760 };
    const [cx, cy] = contactSection(ctx, B, t, { aure: ease(pe(t, u(11), 2)) });
    show(ctx, t, u(11), 1e9, () => tag(ctx, 'intrusi magma', cx, cy - 250, RED, { size: 22, align: 'center' }));
    // non-aligned minerals lens
    const kl = pp(t, u(13)); if (kl > 0) { const lx = 1520, ly = 560, r = 230 * kl; ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, r, 0, 7); ctx.clip(); ctx.fillStyle = '#EDE7DC'; ctx.fillRect(lx - r, ly - r, 2 * r, 2 * r); for (let q = 0; q < 26; q++) lath(ctx, lx - 200 + R(q) * 400, ly - 200 + R(q + 5) * 400, 60, 18, mixC('#7A6A5A', '#B9AA94', R(q + 2)), R(q + 7) * Math.PI); ctx.restore(); ctx.strokeStyle = DARK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(lx, ly, r + 4, 0, 7); ctx.stroke(); text(ctx, 'mineral ACAK, tidak sejajar', lx, ly + 290, fS(26, 700), DARK, 'center'); text(ctx, 'tidak berfoliasi · non-foliated', lx, ly + 330, fM(20, 700), PUR, 'center'); }
    show(ctx, t, tw('panas,', u(12)), 1e9, () => { panel(ctx, 1280, 230, 500, 110, { acc: RED }); text(ctx, 'panas = penyebab utama', 1300, 278, fS(28, 700), RED); text(ctx, 'tekanan tidak terarah', 1300, 318, fM(18, 700), D.muted); });
    if (PL.on) return; headline(ctx, 'Metamorfisme kontak', 140, 150, 56, D.fg, t, a + 0.1); show(ctx, t, tw('termal.', u(10)), 1e9, () => text(ctx, 'contact / thermal', 760, 150, fF(34), PUR));
  });
}
function sPasang(ctx, t) {
  scene(ctx, t, 'pasang', () => { const a = SC.pasang[0];
    [['gamping', 'marmer', 15, 'Batu gamping', 'Marmer', 'marble'], ['pasir', 'kuarsit', 16, 'Batupasir kuarsa', 'Kuarsit', 'quartzite'], ['serpih', 'hornfels', 17, 'Serpih', 'Hornfels', 'hornfels']].forEach(([p, q, ui, s1, s2, en], i) => { const ti = u(ui); const k = pp(t, Math.min(ti, a + 0.3 + i * 0.3)); if (k <= 0) return; const y = 250 + i * 260; ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.fillStyle = '#fff'; rrect(ctx, 140, y, 1640, 230, 18); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); rrect(ctx, 170, y + 20, 300, 190, 12); ctx.clip(); rockTex(ctx, { x: 170, y: y + 20, w: 300, h: 190 }, p, i + 3, t, 1); ctx.restore(); text(ctx, s1, 500, y + 100, fS(32, 700), D.fg); text(ctx, 'protolit', 500, y + 140, fM(18, 700), D.muted);
      const mk = ease(pe(t, ti + 0.3, 1.4)); arrow(ctx, 860, y + 115, 1060, y + 115, RED, 7, 20, Math.min(1, mk * 1.5)); text(ctx, 'panas', 960, y + 90, fM(18, 700), RED, 'center');
      morph(ctx, { x: 1090, y: y + 20, w: 300, h: 190 }, p, q, mk, t, i + 3, 1); text(ctx, s2, 1420, y + 100, fS(36, 700), ACC); text(ctx, en, 1420, y + 144, fF(26), PUR); ctx.restore(); });
    if (PL.on) return; headline(ctx, 'Tiga pasangan wajib hafal', 140, 150, 56, D.fg, t, a + 0.1);
  });
}
function sAureol(ctx, t) {
  scene(ctx, t, 'aureol', () => { const a = SC.aureol[0]; const B = { x: 120, y: 250, w: 1680, h: 760 }; const [cx, cy] = contactSection(ctx, B, t, { aure: 1 });
    const kk = ease(pe(t, u(19), 1.5)); if (kk > 0) { for (let i = 0; i < 4; i++) { const x = cx + 240 + i * 110 + 40, col = mixC('#F5B36A', '#C9C2B0', i / 3); ctx.fillStyle = col; rrect(ctx, x - 40, 300, 80, 46, 8); ctx.fill(); ctx.globalAlpha = kk; text(ctx, ['sangat kuat', 'kuat', 'lemah', 'asli'][i], x, 380, fM(16, 700), DARK, 'center'); ctx.globalAlpha = 1; } arrow(ctx, cx + 760, 430, cx + 300, 430, RED, 6, 18, kk); text(ctx, 'makin dekat → makin kuat', cx + 300, 480, fS(26, 700), RED); }
    show(ctx, t, a + 0.4, 1e9, () => { tag(ctx, 'aureol kontak · contact aureole', cx - 520, cy - 330, ACC, { size: 24 }); });
    if (PL.on) return; headline(ctx, 'Aureol kontak', 140, 150, 56, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- regional: collision rotates mica
function sRegional(ctx, t) {
  scene(ctx, t, 'regional', () => { const a = SC.regional[0]; const sq = ease(pe(t, a + 0.4, 6)); const B = { x: 120, y: 250, w: 1000, h: 740 };
    ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); ctx.fillStyle = '#DCEBF3'; ctx.fillRect(B.x, B.y, B.w, B.h); const top = (x) => B.y + 380 - 260 * sq * Math.exp(-(((x - B.x - B.w / 2) / 200) ** 2)); ctx.fillStyle = '#B88A6A'; ctx.beginPath(); for (let x = B.x; x <= B.x + B.w; x += 10) ctx.lineTo(x, top(x)); ctx.lineTo(B.x + B.w, B.y + B.h); ctx.lineTo(B.x, B.y + B.h); ctx.fill();
    for (let k = 1; k < 6; k++) { ctx.strokeStyle = 'rgba(80,50,30,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = B.x; x <= B.x + B.w; x += 10) { const u0 = (x - B.x - B.w / 2) / 200; ctx.lineTo(x, top(x) + k * 70 + 30 * sq * Math.sin(u0 * 3 + k)); } ctx.stroke(); }
    const rg = ctx.createRadialGradient(B.x + B.w / 2, B.y + 640, 10, B.x + B.w / 2, B.y + 640, 260); rg.addColorStop(0, `rgba(230,90,40,${0.55 * sq})`); rg.addColorStop(1, 'rgba(230,90,40,0)'); ctx.fillStyle = rg; ctx.fillRect(B.x, B.y, B.w, B.h); ctx.restore();
    const off = 20 * Math.sin(t * 2); arrow(ctx, B.x - 10 + off, B.y + 560, B.x + 200, B.y + 560, BLU, 10, 26); arrow(ctx, B.x + B.w + 10 - off, B.y + 560, B.x + B.w - 200, B.y + 560, BLU, 10, 26); show(ctx, t, a + 0.5, 1e9, () => tag(ctx, 'zona tumbukan lempeng', B.x + 30, B.y + 40, DARK, { size: 22 }));
    // lens: mica rotates perpendicular to stress
    const kl = pp(t, u(22) - 0.3); if (kl > 0) { const lx = 1500, ly = 560, r = 250 * kl; const al = ease(clamp((t - u(22)) / 3)); ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, r, 0, 7); ctx.clip(); ctx.fillStyle = '#E3DED3'; ctx.fillRect(lx - r, ly - r, 2 * r, 2 * r); for (let q = 0; q < 36; q++) { const r0 = R(q + 7) * Math.PI; const tgt = Math.PI / 2; lath(ctx, lx - 220 + (q % 6) * 88 + R(q) * 20, ly - 220 + Math.floor(q / 6) * 88 + R(q + 3) * 20, 70, 14, mixC('#3A3330', '#9C8F7E', R(q + 2)), lerp(r0, tgt, al)); } ctx.restore(); ctx.strokeStyle = DARK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(lx, ly, r + 4, 0, 7); ctx.stroke(); arrow(ctx, lx - r - 110, ly, lx - r - 16, ly, BLU, 8, 20); arrow(ctx, lx + r + 110, ly, lx + r + 16, ly, BLU, 8, 20); text(ctx, 'mika berjajar ⟂ arah tekanan', lx, ly + 310, fS(26, 700), DARK, 'center'); }
    show(ctx, t, tw('berfoliasi', u(23)), 1e9, () => popAt(ctx, t, tw('berfoliasi', u(23)), 1500, 960, () => pill(ctx, 'BERFOLIASI · foliated', 0, 0, ACC, 28)));
    if (PL.on) return; headline(ctx, 'Metamorfisme regional', 140, 150, 56, D.fg, t, a + 0.1); show(ctx, t, tw('dinamotermal.', u(20)), 1e9, () => text(ctx, 'regional / dynamothermal', 790, 150, fF(32), PUR));
  });
}
// ---------------------------------------------------------------- grade ladder
const GR = [['sabak', 'Sabak', 'slate', 'sangat halus · mudah dibelah', 25], ['filit', 'Filit', 'phyllite', 'berkilau seperti satin', 26], ['sekis', 'Sekis', 'schist', 'kristal mika terlihat', 27], ['gneis', 'Gneis', 'gneiss', 'jalur terang–gelap', 28]];
function sDerajat(ctx, t) {
  scene(ctx, t, 'derajat', () => { const a = SC.derajat[0];
    const kx = ease(pe(t, a + 0.3, 1)); ctx.save(); rrect(ctx, 140, 290, 280, 380, 14); ctx.clip(); rockTex(ctx, { x: 140, y: 290, w: 280, h: 380 }, 'serpih', 2, t, 1); ctx.restore(); text(ctx, 'Serpih', 280, 710, fS(28, 700), D.fg, 'center'); text(ctx, 'protolit', 280, 744, fM(18, 700), D.muted, 'center');
    GR.forEach(([k, s, en, d, ui], i) => { const ti = Math.min(u(ui), tw(s.toLowerCase(), u(24))); const kk = pp(t, ti); if (kk <= 0) return; const x = 470 + i * 345, y = 290, w = 310, h = 380; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(kk, kk); ctx.translate(-x - w / 2, -y - h / 2); ctx.save(); rrect(ctx, x, y, w, h, 14); ctx.clip(); rockTex(ctx, { x, y, w, h }, k, i + 3, t, 1); if (i === 0 && t > u(25)) { const sp = ease(clamp((t - u(25) - 1) / 2)); ctx.fillStyle = D.bg; ctx.fillRect(x, y + h * 0.48, w, 10 * sp); } if (i === 1 || i === 2) { const sh = ((t * 0.4 + i * 0.3) % 1.6) - 0.3; const g = ctx.createLinearGradient(x + sh * w - 80, 0, x + sh * w + 80, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); } ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; rrect(ctx, x, y, w, h, 14); ctx.stroke(); text(ctx, s, x + w / 2, y + h + 46, fS(34, 700), t > u(ui) - 0.1 && t < (GR[i + 1] ? u(GR[i + 1][4]) : u(29)) ? ACC : D.fg, 'center'); text(ctx, en, x + w / 2, y + h + 84, fF(24), PUR, 'center'); show(ctx, t, u(ui), 1e9, () => text(ctx, d, x + w / 2, y + h + 120, fM(18, 700), D.muted, 'center')); ctx.restore(); });
    const ka = ease(pe(t, a + 1, 3)); if (ka > 0) { const g = ctx.createLinearGradient(470, 0, 1820, 0); g.addColorStop(0, '#F3D9A0'); g.addColorStop(1, '#C8452B'); ctx.fillStyle = g; rrect(ctx, 470, 900, 1350 * ka, 30, 15); ctx.fill(); text(ctx, 'derajat metamorfisme ↑ (suhu & tekanan)', 470, 970, fM(20, 700), RED); show(ctx, t, tw('melebur.', u(28)), 1e9, () => text(ctx, '→ setelah ini batuan melebur', 1820, 970, fM(20, 700), RED, 'right')); }
    if (PL.on) return; headline(ctx, 'Urutan derajat dari serpih', 140, 150, 56, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- dynamic: shear zone → mylonite
function sDinamik(ctx, t) {
  scene(ctx, t, 'dinamik', () => { const a = SC.dinamik[0]; const B = { x: 140, y: 260, w: 1100, h: 720 }; const sl = (t - a) * 18; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip();
    const fx = (y) => B.x + B.w / 2 + (y - B.y - B.h / 2) * 0.35; ctx.save(); ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.lineTo(fx(B.y) - 40, B.y); ctx.lineTo(fx(B.y + B.h) - 40, B.y + B.h); ctx.lineTo(B.x, B.y + B.h); ctx.clip(); ctx.translate(0, -sl % 200); layerBox(ctx, { x: B.x, y: B.y - 200, w: B.w, h: B.h + 400 }, 10, {}); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(B.x + B.w, B.y); ctx.lineTo(fx(B.y) + 40, B.y); ctx.lineTo(fx(B.y + B.h) + 40, B.y + B.h); ctx.lineTo(B.x + B.w, B.y + B.h); ctx.clip(); ctx.translate(0, sl % 200 - 200); layerBox(ctx, { x: B.x, y: B.y - 200, w: B.w, h: B.h + 400 }, 10, {}); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(fx(B.y) - 40, B.y); ctx.lineTo(fx(B.y) + 40, B.y); ctx.lineTo(fx(B.y + B.h) + 40, B.y + B.h); ctx.lineTo(fx(B.y + B.h) - 40, B.y + B.h); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#7A746C'; ctx.fillRect(B.x, B.y, B.w, B.h); for (let q = 0; q < 140; q++) { const y = B.y + ((R(q) * B.h + sl * (R(q + 1) - 0.5) * 2) % B.h + B.h) % B.h; ctx.strokeStyle = 'rgba(230,225,215,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx(y) - 30, y); ctx.lineTo(fx(y) + 30, y + 22); ctx.stroke(); } ctx.restore(); ctx.restore();
    arrow(ctx, B.x + 250, B.y + 300, B.x + 250, B.y + 160, BLU, 8, 20); arrow(ctx, B.x + B.w - 250, B.y + 420, B.x + B.w - 250, B.y + 560, BLU, 8, 20); show(ctx, t, a + 0.5, 1e9, () => tag(ctx, 'zona sesar · gesekan', fx(B.y + 100) + 60, B.y + 100, DARK, { size: 22 }));
    spec(ctx, t, tw('milonit', u(30)), 1340, 320, 440, 440, 'milonit', { size: 30 });
    if (PL.on) return; headline(ctx, 'Metamorfisme dinamik', 140, 150, 56, D.fg, t, a + 0.1); show(ctx, t, tw('kataklastik,', u(29)), 1e9, () => text(ctx, 'dynamic / cataclastic', 780, 150, fF(32), PUR));
  });
}
// ---------------------------------------------------------------- photo strategy flowchart + acid test
function sFoto(ctx, t) {
  scene(ctx, t, 'foto', () => { const a = SC.foto[0];
    const box = (x, y, w, h, s, col, ti, sub) => { const k = pp(t, ti); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k); panel(ctx, x, y, w, h, { acc: col }); text(ctx, s, x + 24, y + 50, fS(30, 700), col); if (sub) text(ctx, sub, x + 24, y + 92, fM(18, 700), D.muted); ctx.restore(); };
    box(140, 230, 560, 110, 'TEKSTUR dulu, warna kemudian', DARK, u(32), null);
    box(140, 420, 560, 130, 'Berkilau sejajar / berjalur?', ACC, u(33), 'foliasi');
    box(140, 640, 560, 130, 'Mozaik kristal saling mengunci?', RED, u(34), 'tanpa foliasi · dekat intrusi');
    if (t > u(33)) { arrow(ctx, 720, 485, 820, 485, ACC, 5, 14); ['sabak', 'filit', 'sekis', 'gneis'].forEach((k, i) => { ctx.save(); rrect(ctx, 840 + i * 130, 430, 116, 110, 10); ctx.clip(); rockTex(ctx, { x: 840 + i * 130, y: 430, w: 116, h: 110 }, k, i, t, 0.6); ctx.restore(); }); text(ctx, 'METAMORF REGIONAL', 840, 410, fM(18, 700), ACC); }
    if (t > u(34)) { arrow(ctx, 720, 705, 820, 705, RED, 5, 14); ['marmer', 'kuarsit', 'hornfels'].forEach((k, i) => { ctx.save(); rrect(ctx, 840 + i * 130, 650, 116, 110, 10); ctx.clip(); rockTex(ctx, { x: 840 + i * 130, y: 650, w: 116, h: 110 }, k, i + 4, t, 0.6); ctx.restore(); }); text(ctx, 'METAMORF KONTAK', 840, 630, fM(18, 700), RED); }
    // acid test
    const ka = pp(t, u(35)); if (ka > 0) { const x0 = 1400, y0 = 230; ctx.save(); ctx.globalAlpha *= Math.min(1, ka); panel(ctx, x0, y0, 400, 780, { acc: BLU }); text(ctx, 'UJI CEPAT', x0 + 24, y0 + 44, fM(18, 700), BLU);
      [['marmer', 'Marmer', 'berbuih'], ['kuarsit', 'Kuarsit', 'tidak bereaksi']].forEach(([k, s, d], i) => { const y = y0 + 80 + i * 260; ctx.save(); rrect(ctx, x0 + 24, y + 60, 352, 130, 10); ctx.clip(); rockTex(ctx, { x: x0 + 24, y: y + 60, w: 352, h: 130 }, k, i + 6, t, 0.7); if (i === 0) { for (let q = 0; q < 26; q++) { const ph = (t * 0.8 + R(q)) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - ph)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x0 + 150 + R(q + 2) * 100, y + 110 - ph * 50, 4 + 6 * ph, 0, 7); ctx.stroke(); } } ctx.restore(); const dy = ((t * 1.2) % 1); ctx.fillStyle = '#7FB3D5'; ctx.beginPath(); ctx.arc(x0 + 200, y + 10 + dy * 40, 9, 0, 7); ctx.fill(); text(ctx, 'asam encer (HCl)', x0 + 230, y + 30, fM(16, 700), BLU); text(ctx, s + ': ' + d, x0 + 24, y + 228, fS(24, 700), i ? D.fg : GRN); });
      show(ctx, t, tw('kaca.', u(35)), 1e9, () => { text(ctx, 'kuarsit menggores kaca', x0 + 24, y0 + 640, fS(24, 700), DARK); ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); const p = ((t * 0.7) % 1); ctx.moveTo(x0 + 60, y0 + 700); ctx.lineTo(x0 + 60 + 280 * p, y0 + 700 + 30 * p); ctx.stroke(); text(ctx, 'kekerasan 7 > kaca ±5,5', x0 + 24, y0 + 760, fM(16, 700), D.muted); });
      ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Soal foto batuan: strateginya', 140, 150, 54, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- Karangsambung 3-D
function sKarang(ctx, t) {
  scene(ctx, t, 'karang', () => { const a = SC.karang[0], b = SC.karang[1], k = ease(clamp((t - a) / (b - a + 1.5)));
    EA.orbit(SK, 109.675, -7.555, 0, lerp(14, 9, k), lerp(200, 250, k), lerp(40, 30, k)); G3.renderSet(ctx, SK, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'KARANGSAMBUNG · KEBUMEN', 'Laboratorium alam batuan Indonesia');
    show(ctx, t, a + 0.7, 1e9, () => { const P = scr(SK, 109.668, -7.553, 0.03); dot(ctx, P[0], P[1], 9, RED); tag(ctx, 'Kampus Lapangan Karangsambung', P[0] + 16, P[1] - 14, RED, { size: 20 }); const Q = scr(SK, 109.688, -7.585, 0.01); tag(ctx, 'Sungai Luk Ulo', Q[0], Q[1], BLU, { size: 18, align: 'center' }); });
    const x0 = W - 600; show(ctx, t, tw('Bayat,', u(36)), 1e9, () => { panel(ctx, x0, 640, 540, 140, { acc: ACC }); text(ctx, 'juga: Perbukitan Jiwo, Bayat', x0 + 24, 696, fS(28, 700), D.fg); text(ctx, 'Klaten, Jawa Tengah', x0 + 24, 740, fM(18, 700), D.muted); });
    show(ctx, t, u(37), 1e9, () => { panel(ctx, x0, 800, 540, 150, { acc: BRN }); ctx.save(); rrect(ctx, x0 + 24, 822, 150, 106, 10); ctx.clip(); rockTex(ctx, { x: x0 + 24, y: 822, w: 150, h: 106 }, 'marmer', 3, t, 0.7); ctx.restore(); text(ctx, 'tambang marmer:', x0 + 200, 864, fM(18, 700), D.muted); text(ctx, 'Tulungagung · Lampung', x0 + 200, 908, fS(28, 700), D.fg); });
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  if (k === 0) { ['sabak', 'filit', 'sekis', 'gneis'].forEach((q, i) => SP(ctx, 140 + i * 420, 260, 380, 520, q, t, { label: 0 })); return; }
  if (k === 1) { contactSection(ctx, { x: 160, y: 140, w: 1600, h: 800 }, t, { aure: 1, glow: 0 }); return; }
  SP(ctx, 200, 200, 700, 680, 'gamping', t, { label: 0, z: 1.4 }); SP(ctx, 1020, 200, 700, 680, 'marmer', t, { label: 0, z: 1.4 }); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-13', title: 'Batuan Metamorf', sub: 'protolit · kontak (marmer, kuarsit, hornfels) · regional (sabak→gneis) · dinamik (milonit)', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 3 · Mineral dan batuan', next: 'B05-14 · Prinsip Stratigrafi dan Ketidakselarasan',
  gl: (t) => ['hook', 'karang'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['judul', 4], ['kontak', 10], ['pasang', 14], ['aureol', 18], ['regional', 20], ['derajat', 24], ['dinamik', 29], ['foto', 31], ['karang', 36], ['soal', 38], ['jebakan', 47], ['ringkas', 54], ['outro', 60]],
  TERMS: [['Batuan metamorf', 'metamorphic rock', '', 6], ['Protolit', 'protolith', '', 7], ['Tak berfoliasi', 'non-foliated', '', 13], ['Aureol kontak', 'contact aureole', '', 18], ['Berfoliasi', 'foliated', '', 23], ['Sabak · filit', 'slate · phyllite', '', 24], ['Milonit', 'mylonite', '', 30]],
  soal: {
    q: 'Sebuah intrusi granit menerobos lapisan batu gamping. Batuan yang paling mungkin ditemukan tepat di bidang kontak antara granit dan batu gamping adalah …',
    opts: ['Sekis', 'Kuarsit', 'Marmer', 'Gneis', 'Sabak'], ans: 2, optFs: 30,
    ansT: () => u(43),
    steps: () => [[u(44), 'panas intrusi → metamorfisme kontak pada gamping → marmer', 1, 26], [u(45), 'kuarsit berasal dari batupasir kuarsa, bukan gamping', 0, 26], [u(46), 'sekis, gneis, sabak: berfoliasi (regional)', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(49), 'Sabak dianggap batuan sedimen karena berlembar', 'Belahan sabak mengikuti foliasi, bukan perlapisan', u(50)], [u(52), 'Semua batuan metamorf berfoliasi', 'Marmer, kuarsit, hornfels (kontak) tidak berfoliasi', u(53)]] },
  ringkas: { items: () => [[u(55), 'Metamorf: protolit + panas, tekanan, fluida — tanpa melebur'], [u(56), 'Kontak (dekat intrusi) → tak berfoliasi'], [u(57), 'Gamping → marmer · batupasir kuarsa → kuarsit · serpih → hornfels'], [u(58), 'Regional (tumbukan) → berfoliasi: sabak → filit → sekis → gneis'], [u(59), 'Dinamik (zona sesar) → milonit']] },
  scenes: { hero: sHero, hook: sHook, judul: sJudul, kontak: sKontak, pasang: sPasang, aureol: sAureol, regional: sRegional, derajat: sDerajat, dinamik: sDinamik, foto: sFoto, karang: sKarang },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Td = await EA.loadEarth('tulung'); for (let i = 0; i < Td.dem.length; i++) if (Td.dem[i] < 1) Td.dem[i] = -1.5; ST = EA.earthSet(Td, { exag: 2.2, sunEl: 40, sunAz: 120, sea: 0, fogNear: 25, fogFar: 80, exposure: 1.1 }); EA.waterTex(ST, 80);
    const Kd = await EA.loadEarth('karangs'); SK = EA.earthSet(Kd, { exag: 2.2, sunEl: 40, sunAz: 120, fogNear: 16, fogFar: 55, exposure: 1.1 }); },
});
