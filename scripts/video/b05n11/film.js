// B05-11 · Batuan Beku · OSNGEO.id — Bab 5 (kit4): Belitung 3-D (granit) vs obsidian, dua laju pendinginan berdampingan, pluton dalam kerak (kristal tumbuh ribuan tahun), lava di permukaan (kristal halus, gelas, batu apung mengapung), porfiritik dua tahap, tabel silika yang terisi, Merapi 3-D (andesit Borobudur), Soroako 3-D (peridotit → nikel laterit), hubungan dengan Bowen, blok tubuh intrusi digambar satu per satu.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC, rockTex, specimen, lath, grain, KIND } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 314.0;
const ACC = '#B4552E', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let SB = null, SM = null, SS = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const SP = (ctx, x, y, w, h, kind, t, o = {}) => specimen(ctx, x, y, w, h, kind, { t, fS, fF, ...o });
// pop-in specimen with label at time t0
function spec(ctx, t, t0, x, y, w, h, kind, o = {}) { const k = pp(t, t0, 0.55); if (k <= 0) return; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-x - w / 2, -y - h / 2); SP(ctx, x, y, w, h, kind, t, o); ctx.restore(); }
// ---------------------------------------------------------------- hook: Belitung granite 3-D + obsidian
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SB, 107.80, -2.56, 0, lerp(18, 10, k), lerp(150, 200, k), lerp(34, 24, k)); G3.renderSet(ctx, SB, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'BELITUNG · PULAU GRANIT', 'Granit dan obsidian — dari magma yang mirip');
    show(ctx, t, a + 0.8, 1e9, () => { const P = scr(SB, 107.765, -2.556, 0.05); dot(ctx, P[0], P[1], 8, '#fff'); tag(ctx, 'bongkah granit', P[0] + 16, P[1] - 14, BRN, { size: 22 }); });
    const x0 = W - 720; show(ctx, t, a + 0.4, 1e9, () => { const p = pp(t, a + 0.4); ctx.save(); ctx.globalAlpha *= Math.min(1, p); panel(ctx, x0, 210, 660, 760, { acc: ACC }); ctx.restore(); });
    spec(ctx, t, a + 0.6, x0 + 40, 260, 280, 280, 'granit', { size: 28 }); spec(ctx, t, tw('obsidian', u(1)), x0 + 340, 260, 280, 280, 'obsidian', { size: 28, z: 1.4 });
    show(ctx, t, tw('kristal', u(1)), 1e9, () => tag(ctx, 'kristal besar, berkilau', x0 + 40, 640, BRN, { size: 20 })); show(ctx, t, tw('mulus', u(1)), 1e9, () => tag(ctx, 'mulus seperti kaca', x0 + 340, 640, DARK, { size: 20 }));
    show(ctx, t, u(2), 1e9, () => popAt(ctx, t, u(2), x0 + 330, 790, () => pill(ctx, 'bahan mirip → hasil beda', 0, 0, RED, 30)));
    show(ctx, t, u(3), 1e9, () => popAt(ctx, t, u(3), x0 + 330, 890, () => pill(ctx, 'kuncinya: LAJU PENDINGINAN', 0, 0, DARK, 28)));
  }, { bg: false });
}
// ---------------------------------------------------------------- two cooling speeds side by side
function coolBox(ctx, x, y, w, h, t, t0, slow) { ctx.save(); rrect(ctx, x, y, w, h, 20); ctx.clip(); const f = clamp((t - t0) / (slow ? 6 : 1.2)); const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * 0.7); g.addColorStop(0, mixC('#FFC067', slow ? '#C9BDB2' : '#1A1A1E', f)); g.addColorStop(1, mixC('#E2531F', slow ? '#8F857C' : '#0B0B0D', f)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (slow) { for (let i = 0; i < 26; i++) { const ti = t0 + R(i) * 4.2; const s = clamp((t - ti) / 1.8); if (s <= 0) continue; const c = R(i * 3) < 0.3 ? '#F3F1EA' : R(i * 3) < 0.6 ? '#E4A48A' : R(i * 3) < 0.85 ? '#D8DCE2' : '#2B2420'; grain(ctx, x + 40 + R(i + 1) * (w - 80), y + 40 + R(i + 2) * (h - 80), 44 * ease(s), c, i, { hl: 0.6 }); } }
  else { for (let i = 0; i < 400; i++) { const ti = t0 + R(i) * 0.9; if (t < ti) continue; ctx.fillStyle = R(i * 3) < 0.5 ? 'rgba(90,90,100,0.6)' : 'rgba(40,40,46,0.7)'; ctx.fillRect(x + R(i + 1) * w, y + R(i + 2) * h, 2.2, 2.2); } if (f > 0.9) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(x + w * 0.35, y + h * 0.3, w * 0.25, h * 0.08, -0.4, 0, 7); ctx.fill(); } }
  ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; rrect(ctx, x, y, w, h, 20); ctx.stroke(); return f; }
function clock(ctx, x, y, r, t, sp, col) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); const a = t * sp; ctx.strokeStyle = DARK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - Math.PI / 2) * r * 0.75, y + Math.sin(a - Math.PI / 2) * r * 0.75); ctx.stroke(); ctx.lineCap = 'butt'; }
function sLaju(ctx, t) {
  scene(ctx, t, 'laju', () => { const a = SC.laju[0];
    const t0 = a + 0.6; coolBox(ctx, 180, 300, 640, 520, t, t0, true); coolBox(ctx, 1100, 300, 640, 520, t, t0, false);
    clock(ctx, 760, 360, 40, t, 0.4, GRN); clock(ctx, 1680, 360, 40, t, 9, RED);
    text(ctx, 'mendingin LAMBAT', 500, 880, fS(40, 700), GRN, 'center'); text(ctx, 'kristal sempat tumbuh besar', 500, 925, fM(20, 700), D.muted, 'center');
    text(ctx, 'mendingin CEPAT', 1420, 880, fS(40, 700), RED, 'center'); text(ctx, 'kristal halus / gelas', 1420, 925, fM(20, 700), D.muted, 'center');
    if (PL.on) return;
    headline(ctx, 'Seberapa cepat magma mendingin?', 140, 150, 58, D.fg, t, a + 0.1);
    show(ctx, t, u(5), 1e9, () => popAt(ctx, t, u(5), 960, 1010, () => pill(ctx, 'BATUAN BEKU · igneous rock', 0, 0, ACC, 34)));
  });
}
// ---------------------------------------------------------------- definition + two properties
function sJudul(ctx, t) {
  scene(ctx, t, 'judul', () => { const a = SC.judul[0];
    // left: magma freezing into rock
    const f = ease(pe(t, a + 0.3, 3)); ctx.save(); rrect(ctx, 140, 280, 620, 620, 24); ctx.clip(); ctx.fillStyle = mixC('#F0742B', '#C9BDB2', f); ctx.fillRect(140, 280, 620, 620); ctx.globalAlpha = f; rockTex(ctx, { x: 140, y: 280, w: 620, h: 620 }, 'granit', 5, t, 1.6); ctx.globalAlpha = 1; for (let i = 0; i < 12; i++) { const ph = (t * 0.3 + R(i)) % 1; ctx.fillStyle = `rgba(255,230,150,${0.5 * (1 - ph) * (1 - f)})`; ctx.beginPath(); ctx.arc(160 + R(i + 3) * 580, 880 - ph * 600, 10, 0, 7); ctx.fill(); } ctx.restore();
    text(ctx, f < 0.5 ? 'magma …' : '… membeku = batuan beku', 450, 950, fS(30, 700), f < 0.5 ? RED : DARK, 'center');
    [['TEKSTUR', 'texture', 'ukuran kristal', 'tekstur,'], ['KOMPOSISI', 'composition', 'kandungan silika (SiO₂)', 'komposisi,']].forEach(([s, en, d, w], i) => { const ti = tw(w, u(9)); const k = pp(t, ti); if (k <= 0) return; const x0 = 900, y0 = 300 + i * 320; ctx.save(); ctx.translate(x0 + 420, y0 + 130); ctx.scale(k, k); ctx.translate(-x0 - 420, -y0 - 130); panel(ctx, x0, y0, 840, 270, { acc: i ? BLU : ACC }); text(ctx, s, x0 + 36, y0 + 70, fS(48, 700), i ? BLU : ACC); text(ctx, en, x0 + 36, y0 + 116, fF(28), PUR); text(ctx, d, x0 + 36, y0 + 200, fS(32, 600), D.fg);
      if (!i) { [10, 22, 40].forEach((r, q) => grain(ctx, x0 + 560 + q * 90, y0 + 150, r, '#E4A48A', q + 3, { hl: 0.5 })); } else { const v = 0.45 + 0.25 * Math.sin(t * 1.3); ctx.fillStyle = '#E5E0D6'; rrect(ctx, x0 + 540, y0 + 130, 260, 36, 18); ctx.fill(); const g = ctx.createLinearGradient(x0 + 540, 0, x0 + 800, 0); g.addColorStop(0, '#2F2F33'); g.addColorStop(1, '#F1ECE2'); ctx.fillStyle = g; rrect(ctx, x0 + 540, y0 + 130, 260 * v, 36, 18); ctx.fill(); text(ctx, `${Math.round(lerp(40, 75, v))}% SiO₂`, x0 + 670, y0 + 210, fM(22, 700), D.muted, 'center'); }
      ctx.restore(); });
    if (PL.on) return; headline(ctx, 'Batuan beku', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'igneous rock', 520, 150, fF(36), PUR));
    show(ctx, t, u(8), 1e9, () => tag(ctx, 'OSN memakai DUA sifat', 900, 250, DARK, { size: 22 }));
  });
}
// ---------------------------------------------------------------- crust section helper
function crust(ctx, t, { lava = 0, pluton = 1, vk = 1, conduit = 0, plume = 0 } = {}) { const sky = ctx.createLinearGradient(0, 0, 0, 420); sky.addColorStop(0, '#CFE3EF'); sky.addColorStop(1, '#F3EFE6'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const gy = (x) => 420 - 230 * vk * Math.exp(-(((x - 760) / 240) ** 2)); const g = ctx.createLinearGradient(0, 300, 0, H); g.addColorStop(0, '#B79A72'); g.addColorStop(1, '#6E563E'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, gy(x)); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  for (let i = 1; i < 6; i++) { ctx.strokeStyle = 'rgba(80,60,40,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, gy(x) + i * 120); ctx.stroke(); }
  if (conduit > 0) { ctx.fillStyle = '#E2531F'; ctx.beginPath(); ctx.moveTo(745, gy(760) + 4); ctx.lineTo(775, gy(760) + 4); ctx.lineTo(790, 820); ctx.lineTo(730, 820); ctx.closePath(); ctx.globalAlpha = conduit; ctx.fill(); ctx.globalAlpha = 1; }
  if (pluton > 0) { const pg = ctx.createRadialGradient(760, 900, 20, 760, 900, 300); pg.addColorStop(0, '#FFB347'); pg.addColorStop(1, '#C2401C'); ctx.fillStyle = pg; ctx.globalAlpha = pluton; ctx.beginPath(); ctx.ellipse(760, 920, 300, 130, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (lava > 0) { ctx.strokeStyle = '#F0742B'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); const n = Math.floor(lava * 40); for (let i = 0; i <= n; i++) { const x = 760 + i * 12; ctx.lineTo(x, gy(x) - 10); } ctx.stroke(); ctx.strokeStyle = 'rgba(255,220,120,0.8)'; ctx.lineWidth = 8; ctx.stroke(); ctx.lineCap = 'butt'; }
  if (plume > 0) { for (let i = 0; i < 10; i++) { const ph = (t * 0.25 + R(i)) % 1; ctx.fillStyle = `rgba(110,105,100,${0.45 * (1 - ph) * plume})`; ctx.beginPath(); ctx.arc(760 + (R(i + 1) - 0.5) * 120 * ph, gy(760) - 20 - ph * 200, 30 + 50 * ph, 0, 7); ctx.fill(); } }
  return gy; }
function lens(ctx, cx, cy, r, fn) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(cx + 8, cy + 12, r + 12, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); fn(); ctx.restore(); ctx.strokeStyle = DARK; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, 7); ctx.stroke(); ctx.strokeStyle = '#C9B48A'; ctx.lineWidth = 3; ctx.stroke(); }
function sIntrusif(ctx, t) {
  scene(ctx, t, 'intrusif', () => { const a = SC.intrusif[0]; crust(ctx, t, { pluton: 1 });
    const lk = pp(t, a + 0.6, 0.6); if (lk > 0) { ctx.strokeStyle = '#fff'; ctx.setLineDash([8, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(900, 900); ctx.lineTo(1320, 700); ctx.stroke(); ctx.setLineDash([]); lens(ctx, 1500, 640, 250 * lk, () => { const B = { x: 1250, y: 390, w: 500, h: 500 }; ctx.fillStyle = '#D35A2A'; ctx.fillRect(B.x, B.y, B.w, B.h); for (let i = 0; i < 36; i++) { const s = ease(clamp((t - a - 0.8 - R(i) * 4) / 6)); if (s <= 0) continue; const c = R(i * 3) < 0.3 ? '#F3F1EA' : R(i * 3) < 0.6 ? '#E4A48A' : R(i * 3) < 0.85 ? '#D8DCE2' : '#2B2420'; grain(ctx, B.x + 40 + R(i + 1) * 420, B.y + 40 + R(i + 2) * 420, 58 * s, c, i, { hl: 0.6 }); } }); }
    const yrs = Math.round(lerp(0, 9000, clamp((t - a - 0.8) / 9)) / 100) * 100; show(ctx, t, a + 0.8, 1e9, () => { panel(ctx, 1300, 930, 400, 90, { acc: GRN }); text(ctx, `${yrs.toLocaleString('id-ID')} tahun`, 1500, 990, fS(36, 700), GRN, 'center'); });
    tag(ctx, 'magma di dalam kerak', 520, 1050, RED, { size: 20 });
    if (PL.on) return;
    headline(ctx, 'Membeku pelan di dalam kerak', 140, 150, 54, D.fg, t, a + 0.1);
    show(ctx, t, tw('faneritik', u(13)), 1e9, () => { panel(ctx, 120, 220, 640, 200, { acc: ACC }); text(ctx, 'FANERITIK · phaneritic', 150, 270, fM(20, 700), ACC); text(ctx, 'kristal kasar, terlihat mata', 150, 320, fS(30, 700), D.fg); show(ctx, t, tw('intrusif', u(13)), 1e9, () => { text(ctx, 'beku intrusif / plutonik', 150, 380, fS(28, 600), BRN); }); });
    ['granit', 'diorit', 'gabro'].forEach((k, i) => { const ti = tw(k, u(14)); const kk = pp(t, ti); if (kk <= 0) return; const x = 120 + i * 220; ctx.save(); ctx.translate(x + 90, 560); ctx.scale(kk, kk); ctx.translate(-x - 90, -560); SP(ctx, x, 470, 180, 180, k, t, { size: 24 }); ctx.restore(); });
  }, { bg: false });
}
function sEkstrusif(ctx, t) {
  scene(ctx, t, 'ekstrusif', () => { const a = SC.ekstrusif[0]; const lv = ease(pe(t, a + 0.3, 3)); crust(ctx, t, { pluton: 0.5, lava: lv, conduit: 1, plume: lv });
    const lk = pp(t, a + 1.5, 0.6); if (lk > 0) { ctx.strokeStyle = '#fff'; ctx.setLineDash([8, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1000, 260); ctx.lineTo(1290, 420); ctx.stroke(); ctx.setLineDash([]); lens(ctx, 1500, 560, 230 * lk, () => { const B = { x: 1270, y: 330, w: 460, h: 460 }; const f = ease(pe(t, a + 1.6, 1.2)); ctx.fillStyle = mixC('#E2531F', '#4A4A4E', f); ctx.fillRect(B.x, B.y, B.w, B.h); ctx.globalAlpha = f; rockTex(ctx, B, 'basalt', 7, t, 1.5); ctx.globalAlpha = 1; }); }
    show(ctx, t, a + 0.6, 1e9, () => tag(ctx, 'lava di permukaan', 900, 300, RED, { size: 20 }));
    if (PL.on) return;
    headline(ctx, 'Membeku cepat di permukaan', 140, 150, 54, D.fg, t, a + 0.1);
    show(ctx, t, tw('afanitik', u(17)), 1e9, () => { panel(ctx, 120, 470, 640, 200, { acc: ACC }); text(ctx, 'AFANITIK · aphanitic', 150, 520, fM(20, 700), ACC); text(ctx, 'kristal halus, tak terlihat mata', 150, 570, fS(30, 700), D.fg); show(ctx, t, tw('ekstrusif', u(17)), 1e9, () => text(ctx, 'beku ekstrusif / vulkanik', 150, 630, fS(28, 600), BRN)); });
    ['riolit', 'andesit', 'basalt'].forEach((k, i) => { const ti = tw(k, u(18)); const kk = pp(t, ti); if (kk <= 0) return; const x = 120 + i * 220; ctx.save(); ctx.translate(x + 90, 790); ctx.scale(kk, kk); ctx.translate(-x - 90, -790); SP(ctx, x, 700, 180, 180, k, t, { size: 24 }); ctx.restore(); });
  }, { bg: false });
}
function sGelas(ctx, t) {
  scene(ctx, t, 'gelas', () => { const a = SC.gelas[0];
    spec(ctx, t, a + 0.3, 160, 280, 640, 520, 'obsidian', { size: 40, z: 2 });
    show(ctx, t, tw('gelas', u(19)), 1e9, () => { pill(ctx, 'GELAS VULKANIK · tanpa kristal', 480, 960, DARK, 26); });
    // pumice floats in water
    const k = pp(t, u(20)); if (k > 0) { const x0 = 1000, y0 = 280; ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.fillStyle = '#fff'; rrect(ctx, x0, y0, 760, 600, 24); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); const wy = y0 + 330; ctx.fillStyle = '#9CC6E0'; ctx.fillRect(x0 + 30, wy, 700, 240); ctx.strokeStyle = '#5E9CC4'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = x0 + 30; x <= x0 + 730; x += 10) ctx.lineTo(x, wy + Math.sin(x * 0.03 + t * 2) * 5); ctx.stroke();
      const bob = Math.sin(t * 1.8) * 8; ctx.save(); ctx.beginPath(); ctx.ellipse(x0 + 380, wy - 20 + bob, 150, 80, 0, 0, 7); ctx.clip(); rockTex(ctx, { x: x0 + 230, y: wy - 100 + bob, w: 300, h: 160 }, 'apung', 9, t, 1.2); ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x0 + 380, wy - 20 + bob, 150, 80, 0, 0, 7); ctx.stroke();
      text(ctx, 'BATU APUNG · pumice', x0 + 40, y0 + 60, fS(36, 700), DARK); text(ctx, 'penuh lubang gas → mengapung', x0 + 40, y0 + 110, fM(22, 700), D.muted); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Obsidian dan batu apung', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => tag(ctx, 'pendinginan SANGAT cepat', 160, 240, RED, { size: 20 }));
  });
}
// ---------------------------------------------------------------- porphyritic: two-stage
function sPorfir(ctx, t) {
  scene(ctx, t, 'porfir', () => { const a = SC.porfir[0]; const tU = u(24); const rise = ease(pe(t, tU, 1.6));
    // column: chamber (bottom) → rises to surface
    const cx = 520, cy = lerp(840, 420, rise), rx = 260, ry = 160; ctx.fillStyle = '#B79A72'; rrect(ctx, 140, 260, 760, 760, 24); ctx.fill(); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(140, 260, 760, 90); text(ctx, 'permukaan', 160, 380, fM(18, 700), DARK); text(ctx, 'di dalam kerak', 160, 1000, fM(18, 700), DARK);
    const fz = ease(pe(t, tU + 1.4, 1.2)); ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.clip(); ctx.fillStyle = mixC('#E2531F', '#6E6F73', fz); ctx.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry); if (fz > 0) { ctx.globalAlpha = fz; rockTex(ctx, { x: cx - rx, y: cy - ry, w: 2 * rx, h: 2 * ry }, 'andesit', 4, t, 0.6); ctx.globalAlpha = 1; }
    for (let i = 0; i < 16; i++) { const s = ease(clamp((t - u(23) - R(i) * 2) / 2.5)); if (s <= 0) continue; lath(ctx, cx + (R(i) - 0.5) * rx * 1.5, cy + (R(i + 4) - 0.5) * ry * 1.4, 70 * s, 26 * s, '#F1EFE7', R(i + 7) * 3); } ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke(); if (rise > 0 && rise < 1) arrow(ctx, cx, cy - ry - 10, cx, cy - ry - 80, RED, 8, 22);
    // steps
    [['1', 'lambat di dalam', 'kristal besar tumbuh', u(23), GRN], ['2', 'naik, lalu cepat', 'sisanya membeku halus', tU, RED]].forEach(([n, s, d, ti, col], i) => { const k = pp(t, ti); if (k <= 0) return; const x0 = 980, y0 = 280 + i * 210; ctx.save(); ctx.globalAlpha *= Math.min(1, k); panel(ctx, x0, y0, 800, 180, { acc: col }); dot(ctx, x0 + 60, y0 + 90, 34, col); text(ctx, n, x0 + 60, y0 + 104, fS(40, 700), '#fff', 'center'); text(ctx, s, x0 + 120, y0 + 80, fS(36, 700), D.fg); text(ctx, d, x0 + 120, y0 + 130, fM(22, 700), D.muted); ctx.restore(); });
    spec(ctx, t, tU + 2.2, 1180, 720, 420, 220, 'porfir', { size: 26 });
    if (PL.on) return; headline(ctx, 'Tekstur porfiritik', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'porphyritic texture', 640, 150, fF(36), PUR));
    show(ctx, t, u(22), 1e9, () => tag(ctx, 'DUA tahap pendinginan', 980, 240, RED, { size: 22 }));
  });
}
// ---------------------------------------------------------------- composition table
const ROWS = [['Felsik (asam)', '> 65%', 'granit', 'riolit', 0.9, 'terang · kaya kuarsa & K-feldspar'], ['Intermediet', '52–65%', 'diorit', 'andesit', 0.62, 'abu-abu · khas busur subduksi'], ['Mafik (basa)', '45–52%', 'gabro', 'basalt', 0.42, 'gelap · kaya piroksen & olivin'], ['Ultramafik', '< 45%', 'peridotit', null, 0.2, 'sangat gelap · penyusun mantel']];
function table(ctx, t, T, hi = -1) { const x0 = 120, y0 = 300, rh = 170; text(ctx, 'KOMPOSISI', x0 + 20, y0 - 20, fM(18, 700), D.muted); text(ctx, 'SiO₂', 620, y0 - 20, fM(18, 700), D.muted); text(ctx, 'INTRUSIF (kasar)', 1000, y0 - 20, fM(18, 700), D.muted, 'center'); text(ctx, 'EKSTRUSIF (halus)', 1300, y0 - 20, fM(18, 700), D.muted, 'center');
  ROWS.forEach(([s, si, a, b, v, d], i) => { const k = pp(t, T[i]); if (k <= 0) return; const y = y0 + i * rh; ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.fillStyle = i === hi ? 'rgba(233,165,32,0.18)' : '#fff'; rrect(ctx, x0, y, 1700, rh - 16, 16); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke();
    const c = mixC('#2B2A2C', '#F3EEE4', v); ctx.fillStyle = c; rrect(ctx, x0 + 16, y + 16, 26, rh - 48, 8); ctx.fill(); text(ctx, s, x0 + 64, y + 66, fS(34, 700), D.fg); text(ctx, d, x0 + 64, y + 110, fM(18, 700), D.muted);
    ctx.fillStyle = '#ECE7DD'; rrect(ctx, 600, y + 50, 300, 30, 15); ctx.fill(); const pv = ease(pe(t, T[i], 1)); ctx.fillStyle = BLU; rrect(ctx, 600, y + 50, 300 * lerp(0, v * 0.9 + 0.1, pv), 30, 15); ctx.fill(); text(ctx, si, 750, y + 120, fS(28, 700), BLU, 'center');
    ctx.save(); rrect(ctx, 920, y + 14, 160, rh - 44, 12); ctx.clip(); rockTex(ctx, { x: 920, y: y + 14, w: 160, h: rh - 44 }, a, i + 2, t, 0.8); ctx.restore(); text(ctx, KIND[a][0], 1100, y + 80, fS(26, 700), D.fg);
    if (b) { ctx.save(); rrect(ctx, 1220, y + 14, 160, rh - 44, 12); ctx.clip(); rockTex(ctx, { x: 1220, y: y + 14, w: 160, h: rh - 44 }, b, i + 5, t, 0.8); ctx.restore(); text(ctx, KIND[b][0], 1400, y + 80, fS(26, 700), D.fg); } else text(ctx, '(komatiit, langka)', 1230, y + 80, fM(18, 700), D.muted);
    ctx.restore(); });
  const ka = pp(t, T[0] + 1); if (ka > 0) { const g = ctx.createLinearGradient(0, y0, 0, y0 + 4 * rh); g.addColorStop(0, '#F3EEE4'); g.addColorStop(1, '#2B2A2C'); ctx.fillStyle = g; rrect(ctx, 1840, y0, 30, 4 * rh - 16, 15); ctx.fill(); text(ctx, 'terang', 1855, y0 - 14, fM(16, 700), D.muted, 'center'); text(ctx, 'gelap', 1855, y0 + 4 * rh + 14, fM(16, 700), D.muted, 'center'); } }
const tT = () => [u(26), u(29), u(32), u(33)];
function sKom1(ctx, t) { scene(ctx, t, 'kom1', () => { const a = SC.kom1[0]; table(ctx, t, tT(), t > u(29) ? 1 : 0); if (PL.on) return; headline(ctx, 'Komposisi: kandungan silika', 140, 150, 54, D.fg, t, a + 0.1); show(ctx, t, tw('K-feldspar.', u(27)), u(29), () => tag(ctx, 'kuarsa · K-feldspar', 1500, 250, BRN, { size: 20 })); }); }
function sKom2(ctx, t) { scene(ctx, t, 'kom2', () => { const a = SC.kom2[0]; table(ctx, t, tT(), t > u(33) ? 3 : 2); if (PL.on) return; headline(ctx, 'Komposisi: kandungan silika', 140, 150, 54, D.fg, t, a - 30); show(ctx, t, tw('mantel.', u(33)), 1e9, () => tag(ctx, 'mantel Bumi', 1500, 250, GRN, { size: 20 })); }); }
// ---------------------------------------------------------------- Merapi 3-D: andesite of Borobudur
function sBoro(ctx, t) {
  scene(ctx, t, 'boro', () => { const a = SC.boro[0], b = SC.boro[1], k = ease(clamp((t - a) / (b - a + 1.5)));
    EA.orbit(SM, 110.44, -7.55, 0.3, lerp(22, 16, k), lerp(-40, -5, k), lerp(32, 26, k)); G3.renderSet(ctx, SM, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'MERAPI · BUSUR GUNUNG API JAWA', 'Andesit — batuan khas zona subduksi');
    show(ctx, t, a + 0.6, 1e9, () => { const P = scr(SM, 110.446, -7.542, 0.1); dot(ctx, P[0], P[1], 9, RED); tag(ctx, 'lava andesitik', P[0] + 18, P[1] - 14, RED, { size: 22 }); });
    show(ctx, t, u(31), 1e9, () => { const x0 = W - 640, y0 = 640; panel(ctx, x0, y0, 580, 360, { acc: ACC }); text(ctx, 'CANDI BOROBUDUR', x0 + 28, y0 + 46, fM(18, 700), ACC); ctx.save(); rrect(ctx, x0 + 28, y0 + 70, 220, 220, 14); ctx.clip(); rockTex(ctx, { x: x0 + 28, y: y0 + 70, w: 220, h: 220 }, 'andesit', 11, t, 1.3); ctx.restore(); text(ctx, 'batu andesit', x0 + 280, y0 + 150, fS(34, 700), D.fg); text(ctx, 'dari aliran lava', x0 + 280, y0 + 200, fM(20, 700), D.muted); text(ctx, 'gunung api sekitar', x0 + 280, y0 + 232, fM(20, 700), D.muted); });
  }, { bg: false });
}
function sSoroako(ctx, t) {
  scene(ctx, t, 'soroako', () => { const a = SC.soroako[0], b = SC.soroako[1], k = ease(clamp((t - a) / (b - a + 1.5)));
    EA.orbit(SS, 121.37, -2.53, 0, lerp(22, 14, k), lerp(-160, -120, k), lerp(42, 32, k)); G3.renderSet(ctx, SS, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'SOROAKO · SULAWESI SELATAN', 'Peridotit lapuk → bijih nikel laterit');
    show(ctx, t, a + 0.5, 1e9, () => { const P = scr(SS, 121.40, -2.475, 0.05); tag(ctx, 'Danau Matano', P[0], P[1], BLU, { size: 20, align: 'center' }); const Q = scr(SS, 121.36, -2.53, 0.05); dot(ctx, Q[0], Q[1], 8, '#fff'); tag(ctx, 'Soroako', Q[0] + 14, Q[1] - 12, DARK, { size: 20 }); });
    show(ctx, t, tw('nikel', u(34)), 1e9, () => { const x0 = W - 640, y0 = 650; panel(ctx, x0, y0, 580, 340, { acc: GRN }); ctx.save(); rrect(ctx, x0 + 28, y0 + 30, 200, 130, 12); ctx.clip(); rockTex(ctx, { x: x0 + 28, y: y0 + 30, w: 200, h: 130 }, 'peridotit', 4, t, 0.9); ctx.restore(); arrow(ctx, x0 + 250, y0 + 95, x0 + 320, y0 + 95, BRN, 6, 16); const g = ctx.createLinearGradient(0, y0 + 30, 0, y0 + 160); g.addColorStop(0, '#B5532E'); g.addColorStop(1, '#7A3A1E'); ctx.fillStyle = g; rrect(ctx, x0 + 340, y0 + 30, 200, 130, 12); ctx.fill(); text(ctx, 'peridotit', x0 + 128, y0 + 200, fM(20, 700), D.fg, 'center'); text(ctx, 'tanah laterit', x0 + 440, y0 + 200, fM(20, 700), D.fg, 'center'); text(ctx, 'pelapukan tropis memekatkan nikel', x0 + 28, y0 + 280, fS(26, 700), GRN); });
  }, { bg: false });
}
// ---------------------------------------------------------------- link to Bowen
function sBowen(ctx, t) {
  scene(ctx, t, 'bowen', () => { const a = SC.bowen[0];
    const L = [['Olivin', '#86A03C'], ['Piroksen', '#45513A'], ['Amfibol', '#2E372C'], ['Biotit', '#3B2718']], Rr = [['K-feldspar', '#E6AA90'], ['Muskovit', '#D3CBA8'], ['Kuarsa', '#F4F1E8']];
    const g = ctx.createLinearGradient(0, 300, 0, 950); g.addColorStop(0, '#C8452B'); g.addColorStop(1, '#E9C47A'); ctx.fillStyle = g; rrect(ctx, 150, 300, 16, 650, 8); ctx.fill(); text(ctx, '1.200 °C', 180, 320, fM(18, 700), RED); text(ctx, '700 °C', 180, 950, fM(18, 700), BRN);
    L.forEach(([s, c], i) => { const k = pp(t, a + 0.3 + i * 0.25); if (k <= 0) return; const y = 340 + i * 90; grain(ctx, 290, y, 30 * k, c, i + 1, { n: 6, jag: 0.1, hl: 0.4 }); text(ctx, s, 340, y + 10, fS(28, 700), D.fg); });
    Rr.forEach(([s, c], i) => { const k = pp(t, a + 1.4 + i * 0.25); if (k <= 0) return; const y = 760 + i * 80; grain(ctx, 290, y, 28 * k, c, i + 9, { n: 6, jag: 0.1, hl: 0.4 }); text(ctx, s, 340, y + 10, fS(28, 700), D.fg); });
    const p1 = ease(pe(t, tw('gelap,', u(36)), 0.8)), p2 = ease(pe(t, tw('terang.', u(36)), 0.8));
    if (p1 > 0) { arrow(ctx, 600, 470, 860, 470, '#45513A', 7, 20, p1); SP(ctx, 900, 340, 260, 260, 'gabro', t, { size: 24 }); SP(ctx, 1220, 340, 260, 260, 'basalt', t, { size: 24 }); text(ctx, 'batuan GELAP (mafik)', 1580, 480, fS(30, 700), '#45513A'); }
    if (p2 > 0) { arrow(ctx, 600, 840, 860, 840, BRN, 7, 20, p2); SP(ctx, 900, 710, 260, 260, 'granit', t, { size: 24 }); SP(ctx, 1220, 710, 260, 260, 'riolit', t, { size: 24 }); text(ctx, 'batuan TERANG (felsik)', 1580, 850, fS(30, 700), BRN); }
    if (PL.on) return; headline(ctx, 'Hubungan dengan deret Bowen', 140, 150, 56, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- intrusion bodies block diagram
const IB = [['Batolit', 'batholith', '> 100 km² · sangat besar', 38], ['Lakolit', 'laccolith', 'lensa cembung, mengangkat lapisan', 39], ['Sill', 'sill', 'lembaran SEJAJAR perlapisan', 40], ['Dike (gang)', 'dike', 'lembaran MEMOTONG perlapisan', 41], ['Diatrema', 'diatreme', 'pipa menuju kawah', 42]];
function intrusionBlock(ctx, t, T, { x0 = 120, y0 = 250, w = 1080, h = 780, glow = -1 } = {}) { ctx.save(); rrect(ctx, x0, y0, w, h, 20); ctx.clip(); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(x0, y0, w, h);
  const lak = ease(pe(t, T[1], 1.5)); const top = (x) => y0 + 170 - 60 * lak * Math.exp(-(((x - (x0 + 300)) / 130) ** 2)) - 120 * Math.exp(-(((x - (x0 + 800)) / 110) ** 2));
  const NL = 7, LH = 60; const yl = (k, x) => top(x) + k * LH * (k > 0 ? 1 : 1) + (k > 0 ? 0 : 0) + (lak * 60 * Math.exp(-(((x - (x0 + 300)) / 130) ** 2))) * clamp(1 - (k - 3) / 1) * (k <= 3 ? 0 : 0);
  const COL = ['#D9C08A', '#B98B52', '#E6D3A6', '#9C7A52', '#D6B072', '#A97C48', '#CDAA6C'];
  for (let k = 0; k < NL; k++) { ctx.fillStyle = COL[k]; ctx.beginPath(); for (let x = x0; x <= x0 + w; x += 10) { const bump = k < 3 ? 60 * lak * Math.exp(-(((x - (x0 + 300)) / 130) ** 2)) : 0; ctx.lineTo(x, top(x) + k * LH + (k < 3 ? 0 : 60 * lak * Math.exp(-(((x - (x0 + 300)) / 130) ** 2))) - (k < 3 ? 0 : 0) + 0 * bump); } for (let x = x0 + w; x >= x0; x -= 10) { const kk = k + 1; ctx.lineTo(x, top(x) + kk * LH + (kk < 3 ? 0 : 60 * lak * Math.exp(-(((x - (x0 + 300)) / 130) ** 2)))); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.3)'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.fillStyle = '#8C7A66'; ctx.fillRect(x0, top(x0) + NL * LH + 60, w, h);
  const mag = (a) => { const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, `rgba(226,83,31,${a})`); g.addColorStop(1, `rgba(180,50,20,${a})`); return g; };
  // batholith
  const kb = ease(pe(t, T[0], 1.4)); if (kb > 0) { ctx.fillStyle = mag(1); ctx.beginPath(); ctx.ellipse(x0 + w * 0.55, y0 + h + 60, w * 0.5 * kb, 260 * kb, 0, Math.PI, 2 * Math.PI); ctx.fill(); }
  // laccolith
  if (lak > 0) { ctx.fillStyle = mag(1); ctx.beginPath(); const cx = x0 + 300, yb = top(cx) + 3 * LH + 60; ctx.moveTo(cx - 170, yb); ctx.quadraticCurveTo(cx, yb - 120 * lak, cx + 170, yb); ctx.closePath(); ctx.fill(); }
  // sill
  const ks = ease(pe(t, T[2], 1.2)); if (ks > 0) { ctx.fillStyle = mag(1); const ys = (x) => top(x) + 5 * LH + 60 * lak * Math.exp(-(((x - (x0 + 300)) / 130) ** 2)); ctx.beginPath(); const xa = x0 + 520, xb = lerp(xa, x0 + 1000, ks); for (let x = xa; x <= xb; x += 10) ctx.lineTo(x, ys(x) - 9); for (let x = xb; x >= xa; x -= 10) ctx.lineTo(x, ys(x) + 9); ctx.closePath(); ctx.fill(); }
  // dike
  const kd = ease(pe(t, T[3], 1.2)); if (kd > 0) { ctx.fillStyle = mag(1); const xb = x0 + 640, yb = y0 + h - 80, yt = lerp(yb, top(xb + 40) + 10, kd); ctx.beginPath(); ctx.moveTo(xb, yb); ctx.lineTo(xb + 28, yb); ctx.lineTo(xb + 28 + (yb - yt) * 0.25, yt); ctx.lineTo(xb + (yb - yt) * 0.25, yt); ctx.closePath(); ctx.fill(); }
  // diatreme + volcano
  const kz = ease(pe(t, T[4], 1.2)); if (kz > 0) { ctx.fillStyle = mag(1); const xc = x0 + 800; ctx.beginPath(); ctx.moveTo(xc - 20, y0 + h - 60); ctx.lineTo(xc + 20, y0 + h - 60); ctx.lineTo(xc + 40, lerp(y0 + h - 60, top(xc) + 10, kz)); ctx.lineTo(xc - 40, lerp(y0 + h - 60, top(xc) + 10, kz)); ctx.closePath(); ctx.fill(); if (kz > 0.9) { for (let i = 0; i < 6; i++) { const ph = (t * 0.4 + R(i)) % 1; ctx.fillStyle = `rgba(110,105,100,${0.5 * (1 - ph)})`; ctx.beginPath(); ctx.arc(xc + (R(i + 2) - 0.5) * 60 * ph, top(xc) - 20 - ph * 120, 20 + 30 * ph, 0, 7); ctx.fill(); } } }
  ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; rrect(ctx, x0, y0, w, h, 20); ctx.stroke();
  const LB = [[x0 + w * 0.55, y0 + h - 60], [x0 + 300, top(x0 + 300) + 3 * LH + 30], [x0 + 900, top(x0 + 900) + 5 * LH - 20], [x0 + 700, y0 + h - 200], [x0 + 860, top(x0 + 800) + 120]];
  IB.forEach(([s], i) => { if (t < T[i] + 0.4) return; const [x, y] = LB[i]; tag(ctx, s, x, y, i === glow ? RED : DARK, { size: 22, align: 'center' }); }); }
function sIntrusi(ctx, t) {
  scene(ctx, t, 'intrusi', () => { const a = SC.intrusi[0]; const T = IB.map((r) => u(r[3])); let cur = -1; T.forEach((x, i) => { if (t >= x) cur = i; });
    intrusionBlock(ctx, t, T, { glow: cur });
    IB.forEach(([s, en, d], i) => { const k = pp(t, T[i]); if (k <= 0) return; const x0 = 1260, y0 = 250 + i * 156; ctx.save(); ctx.globalAlpha *= Math.min(1, k) * (i === cur ? 1 : 0.55); panel(ctx, x0, y0, 560, 140, { acc: i === cur ? RED : ACC }); text(ctx, s, x0 + 28, y0 + 52, fS(32, 700), D.fg); text(ctx, en, x0 + 300, y0 + 52, fF(24), PUR); text(ctx, d, x0 + 28, y0 + 104, fM(19, 700), D.muted); ctx.restore(); });
    if (PL.on) return; headline(ctx, 'Bentuk tubuh intrusi', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'intrusive bodies', 740, 150, fF(36), PUR));
  });
}
const ALLT = [-9, -9, -9, -9, -9];
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  if (k === 0) { [['granit', 'riolit'], ['diorit', 'andesit'], ['gabro', 'basalt']].forEach(([p, q], i) => { SP(ctx, 260 + i * 480, 160, 380, 300, p, t, { label: 0 }); SP(ctx, 260 + i * 480, 560, 380, 300, q, t, { label: 0 }); }); return; }
  if (k === 1) { intrusionBlock(ctx, t, ALLT, { x0: 160, y0: 120, w: 1600, h: 840 }); return; }
  SP(ctx, 200, 200, 700, 680, 'obsidian', t, { label: 0, z: 2 }); SP(ctx, 1020, 200, 700, 680, 'granit', t, { label: 0, z: 1.4 }); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-11', title: 'Batuan Beku', sub: 'tekstur faneritik, afanitik, gelas, porfiritik · felsik–mafik · bentuk tubuh intrusi', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 3 · Mineral dan batuan', next: 'B05-12 · Batuan Sedimen dan Cekungan Sedimen',
  gl: (t) => ['hook', 'boro', 'soroako'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['laju', 3], ['judul', 7], ['intrusif', 10], ['ekstrusif', 15], ['gelas', 19], ['porfir', 21], ['kom1', 25], ['boro', 30], ['kom2', 32], ['soroako', 34], ['bowen', 35], ['intrusi', 37], ['soal', 43], ['jebakan', 51], ['ringkas', 61], ['outro', 67]],
  TERMS: [['Batuan beku', 'igneous rock', '', 7], ['Faneritik', 'phaneritic', '', 13], ['Afanitik', 'aphanitic', '', 17], ['Batu apung', 'pumice', '', 20], ['Porfiritik', 'porphyritic', '', 21], ['Felsik · mafik', 'felsic · mafic', '', 26], ['Sill · dike', 'sill · dike', '', 40]],
  soal: {
    q: 'Sebuah batuan memiliki kristal plagioklas berukuran besar yang tertanam dalam massa dasar berbutir sangat halus. Kesimpulan yang paling tepat adalah …',
    opts: ['Batuan membeku seluruhnya di dalam kerak', 'Batuan mengalami dua tahap pendinginan', 'Batuan terbentuk dari endapan butiran di laut', 'Batuan mengalami metamorfisme regional', 'Batuan terbentuk dari lava yang kaya gas'], ans: 1, optFs: 28,
    ansT: () => u(48),
    steps: () => [[u(49), 'kristal besar + massa dasar halus = porfiritik', 0, 28], [u(50), 'kristal besar: lambat di dalam kerak', 0, 28], [tw('halus', u(50)), 'massa dasar: cepat setelah magma naik', 1, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(52), 'Obsidian hitam pasti mafik', 'Obsidian umumnya felsik; hitam karena gelas', u(54)], [u(57), 'Sill dan dike tertukar', 'Sill sejajar lapisan · dike memotong', u(60)]] },
  ringkas: { items: () => [[u(62), 'Batuan beku: dikelompokkan menurut tekstur & komposisi'], [u(63), 'Lambat di dalam → faneritik · cepat di permukaan → afanitik / gelas'], [u(64), 'Porfiritik = dua tahap pendinginan'], [u(65), 'Felsik terang (> 65% SiO₂) · mafik gelap · andesit khas Indonesia'], [u(66), 'Sill sejajar perlapisan · dike memotong perlapisan']] },
  scenes: { hero: sHero, hook: sHook, laju: sLaju, judul: sJudul, intrusif: sIntrusif, ekstrusif: sEkstrusif, gelas: sGelas, porfir: sPorfir, kom1: sKom1, boro: sBoro, kom2: sKom2, soroako: sSoroako, bowen: sBowen, intrusi: sIntrusi },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Bd = await EA.loadEarth('belitung'); SB = EA.earthSet(Bd, { exag: 3.0, sunEl: 42, sunAz: 120, fogNear: 25, fogFar: 90, exposure: 1.1 });
    const Md = await EA.loadEarth('merapi'); SM = EA.earthSet(Md, { exag: 1.4, sunEl: 40, sunAz: 120, fogNear: 30, fogFar: 100, exposure: 1.1 });
    const Sd = await EA.loadEarth('soroako'); SS = EA.earthSet(Sd, { exag: 1.8, sunEl: 38, sunAz: 120, sea: 0, fogNear: 16, fogFar: 70 }); },
});
