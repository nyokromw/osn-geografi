// B03-09 · Tragedi Milik Bersama dan MSY · OSNGEO.id — Bab 3 (kit4): Grand Banks cod collapse, Hardin pasture, logistic growth & MSY, WPP/IUU, sasi (Haruku 3-D).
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
const DUR = 347.8;
const ACC = '#1F6F8B', SEA = '#1F7FA8', WAT = '#5FA8CF', GRASS = '#5E9E4A', RED = '#C8452B', SUN = '#E9A520', DARK = '#1C2A30', STEEL = '#5E6B70', GRN = '#2F8A55';
let S = null, NA = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const MAPX = [94, 142, -11.5, 6.5];
function imap(ctx, t, x, y, w, ext = MAPX, rings = IND) { const h = w * (ext[3] - ext[2]) / (ext[1] - ext[0]); const pr = G.mapProj({ x, y, w, h }, ext); G.drawMap(ctx, rings, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 4 }); return pr; }
function pin(ctx, t, t0, x, y, col, s, side = 1, dy = 0) { const k = pe(t, t0, 0.5); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11 * E.outBack(clamp((t - t0) / 0.5)), 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.arc(x, y, 14 + ((t - t0) * 18) % 26, 0, 7); ctx.stroke(); ctx.globalAlpha /= 0.6; if (s) tag(ctx, s, side > 0 ? x + 20 : x - 20, y - 16 + dy, col, { size: 19, align: side > 0 ? 'left' : 'right' }); ctx.restore(); }
const boat = (ctx, x, y, s, col = RED, t = 0) => { ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * s * 0.04); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-s * 0.5, 0); ctx.lineTo(s * 0.5, 0); ctx.lineTo(s * 0.35, s * 0.22); ctx.lineTo(-s * 0.38, s * 0.22); ctx.fill(); ctx.fillStyle = '#F4F1EA'; ctx.fillRect(-s * 0.15, -s * 0.28, s * 0.3, s * 0.28); ctx.strokeStyle = DARK; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(s * 0.3, 0); ctx.lineTo(s * 0.3, -s * 0.5); ctx.lineTo(s * 0.62, s * 0.1); ctx.stroke(); ctx.restore(); };
const cow = (ctx, x, y, s, col = '#7A5A38') => { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - s * 0.45, s * 0.45, s * 0.25, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + s * 0.48, y - s * 0.6, s * 0.16, s * 0.12, -0.4, 0, 7); ctx.fill(); ctx.fillRect(x - s * 0.35, y - s * 0.3, s * 0.08, s * 0.3); ctx.fillRect(x + s * 0.25, y - s * 0.3, s * 0.08, s * 0.3); ctx.fillStyle = '#F4F1EA'; ctx.beginPath(); ctx.arc(x - s * 0.1, y - s * 0.5, s * 0.1, 0, 7); ctx.fill(); ctx.restore(); };
// logistic helpers (normalised: K = 1, r = 1)
const Nlog = (tt, n0 = 0.03) => 1 / (1 + (1 / n0 - 1) * Math.exp(-tt));
const grow = (n) => n * (1 - n);
// ---------------------------------------------------------------- hook: Grand Banks cod collapse
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0]; const kc = E.inOutCubic(clamp((t - u(2) + 0.3) / 1.2));
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(1), 900, 520, 1.12], [u(2) - 0.3, 900, 520, 1.12]]);
    const ext = [-72, -38, 38, 56]; const pr = imap(ctx, t, lerp(140, 60, kc), 120, lerp(1640, 1000, kc), ext, NA);
    cap(ctx, t, u(0), 'GRAND BANKS · LEPAS PANTAI KANADA', 'Ladang ikan kod terkaya di dunia');
    { const [x, y] = pr(-50.5, 45); const kk = pe(t, u(0) + 1, 0.8); if (kk > 0) { ctx.save(); ctx.globalAlpha *= kk; ctx.fillStyle = 'rgba(31,127,168,0.22)'; ctx.beginPath(); ctx.ellipse(x, y, 150 * lerp(1, 0.62, kc), 90 * lerp(1, 0.62, kc), -0.3, 0, 7); ctx.fill(); ctx.setLineDash([10, 6]); ctx.strokeStyle = SEA; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'Grand Banks', x, y - 110 * lerp(1, 0.62, kc), SEA, { size: 20, align: 'center' }); ctx.restore(); }
      const nf = Math.round(18 * (1 - pe(t, tw('lenyap,', u(2)), 1.5) * 0.92)); for (let i = 0; i < nf; i++) { const fx = x + (hash01(i, 3) - 0.5) * 220 * lerp(1, 0.62, kc) + Math.sin(t * 0.6 + i) * 10, fy = y + (hash01(i, 7) - 0.5) * 120 * lerp(1, 0.62, kc); R.fish(ctx, fx, fy, 30 * lerp(1, 0.7, kc), '#4A6B7A', t + i); }
      show(ctx, t, u(1), 1e9, () => { for (let i = 0; i < 4; i++) boat(ctx, x - 160 + i * 90 + Math.sin(t * 0.3 + i) * 12, y - 140 + (i % 2) * 40, 54 * lerp(1, 0.7, kc), [RED, '#D98E2B', RED, '#B5482F'][i], t); }); }
    { const [x, y] = pr(-57.5, 49.5); tag(ctx, 'Newfoundland', x, y, D.fg, { size: 18, align: 'center' }); }
    ctx.restore();
    if (kc > 0) { ctx.save(); ctx.globalAlpha *= kc; const x0 = 1120, y0 = 260, w = 720, h = 520; panel(ctx, x0, y0, w, h, { acc: RED }); text(ctx, 'STOK IKAN KOD (ILUSTRASI)', x0 + 30, y0 + 46, fM(20, 700), RED);
      const gx0 = x0 + 70, gx1 = x0 + w - 40, gy0 = y0 + 90, gy1 = y0 + h - 70; const X = (yr) => lerp(gx0, gx1, (yr - 1960) / 40), Y = (v) => lerp(gy1, gy0, v);
      ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke(); [1960, 1970, 1980, 1990, 2000].forEach((yr) => text(ctx, String(yr), X(yr), gy1 + 32, fM(16, 700), D.muted, 'center'));
      const f = (yr) => yr < 1968 ? 1 - (yr - 1960) * 0.01 : yr < 1977 ? 0.92 - (yr - 1968) * 0.075 : yr < 1986 ? 0.25 + (yr - 1977) * 0.02 : yr < 1993 ? 0.43 - (yr - 1986) * 0.06 : 0.02 + (yr - 1993) * 0.003;
      const kk = clamp((t - u(2)) / 3); ctx.strokeStyle = SEA; ctx.lineWidth = 6; ctx.beginPath(); for (let yr = 1960; yr <= 1960 + 40 * kk; yr += 0.25) { const p = [X(yr), Y(f(yr))]; yr === 1960 ? ctx.moveTo(...p) : ctx.lineTo(...p); } ctx.stroke();
      show(ctx, t, tw('lenyap,', u(2)), 1e9, () => { ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(X(1992), gy0); ctx.lineTo(X(1992), gy1); ctx.stroke(); ctx.setLineDash([]); tag(ctx, '1992 · moratorium', X(1992) - 10, gy0 + 20, RED, { size: 18, align: 'right' }); });
      show(ctx, t, tw('nelayan', u(2)) - 0.2, 1e9, () => { const n = Math.round(30000 * clamp((t - tw('nelayan', u(2)) + 0.2) / 1.2)); text(ctx, `± ${n.toLocaleString('id-ID')}`, x0 + w - 40, y0 + h + 70, fS(54, 700), RED, 'right'); text(ctx, 'nelayan kehilangan pekerjaan', x0 + w - 40, y0 + h + 110, fS(24, 600), D.fg, 'right'); });
      ctx.restore(); }
    show(ctx, t, u(3), 1e9, () => { const x0 = 64, y0 = H - 360; panel(ctx, x0, y0, 560, 110, { acc: GRN }); R.fish(ctx, x0 + 70, y0 + 56, 70, SEA, t); text(ctx, 'sumber daya terbarukan…', x0 + 130, y0 + 50, fS(28, 700), D.fg); show(ctx, t, u(4), 1e9, () => text(ctx, 'kok bisa habis?', x0 + 130, y0 + 90, fS(26, 700), RED)); });
    show(ctx, t, u(5) - 0.2, 1e9, () => { panel(ctx, 64, H - 230, 860, 120, { acc: ACC }); text(ctx, 'Tragedi milik bersama & MSY', 100, H - 152, fS(48, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- Hardin's pasture
function sHardin(ctx, t) {
  scene(ctx, t, 'hardin', () => { const a = SC.hardin[0];
    headline(ctx, 'Tragedi milik bersama', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(8), 1e9, () => text(ctx, 'The Tragedy of the Commons · Garrett Hardin, 1968', 140, 205, fF(36), ACC));
    const x0 = 140, y0 = 270, w = 1100, h = 640; const ncow = 3 + Math.floor(clamp((t - u(11)) / 9) * 13); const dmg = clamp((t - u(12)) / 5);
    show(ctx, t, u(9) - 0.2, 1e9, () => { panel(ctx, x0, y0, w, h, { acc: GRASS }); ctx.save(); rrect(ctx, x0 + 14, y0 + 14, w - 28, h - 28, 10); ctx.clip(); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(x0, y0, w, 200); ctx.fillStyle = mix('#7FB35E', '#C9B07A', dmg); ctx.fillRect(x0, y0 + 200, w, h - 200);
      for (let i = 0; i < 160; i++) { const gx = x0 + 20 + hash01(i, 1) * (w - 40), gy = y0 + 220 + hash01(i, 2) * (h - 240); if (hash01(i, 5) < dmg) continue; ctx.strokeStyle = '#3E7A35'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 4, gy - 14); ctx.moveTo(gx, gy); ctx.lineTo(gx + 5, gy - 12); ctx.stroke(); }
      for (let i = 0; i < ncow; i++) { const cx = x0 + 100 + (i % 6) * 170 + hash01(i, 9) * 40 + Math.sin(t * 0.4 + i) * 6, cy = y0 + 300 + Math.floor(i / 6) * 120 + hash01(i, 4) * 30; pop(ctx, t, u(11) + (i - 3) * 0.6, cx, cy, () => cow(ctx, cx, cy, 90, ['#7A5A38', '#3A3A38', '#A0784A'][i % 3])); }
      ctx.restore(); text(ctx, `${ncow} sapi`, x0 + w - 30, y0 + 60, fS(36, 700), D.fg, 'right'); });
    show(ctx, t, u(10), 1e9, () => { const x1 = 1280, y1 = 270; panel(ctx, x1, y1, 540, 640, { acc: ACC }); text(ctx, 'HITUNGAN SATU PETERNAK', x1 + 30, y1 + 46, fM(18, 700), ACC); cow(ctx, x1 + 270, y1 + 170, 120);
      show(ctx, t, tw('untungnya', u(11)) - 0.2, 1e9, () => { R.coin(ctx, x1 + 80, y1 + 270, 50); text(ctx, '+ untung', x1 + 120, y1 + 266, fS(30, 700), GRN); text(ctx, 'masuk kantong sendiri', x1 + 120, y1 + 300, fS(22, 500), D.muted); });
      show(ctx, t, tw('kerusakan', u(11)) - 0.2, 1e9, () => { ctx.fillStyle = '#C9B07A'; ctx.fillRect(x1 + 55, y1 + 360, 50, 30); text(ctx, '− rumput rusak', x1 + 120, y1 + 386, fS(30, 700), RED); text(ctx, 'ditanggung bersama', x1 + 120, y1 + 420, fS(22, 500), D.muted); });
      show(ctx, t, u(12) + 1, 1e9, () => { ctx.fillStyle = RED; rrect(ctx, x1 + 30, y1 + 500, 480, 100, 14); ctx.fill(); text(ctx, 'semua peternak rugi', x1 + 270, y1 + 562, fS(32, 700), '#fff', 'center'); }); });
  });
}
// ---------------------------------------------------------------- open access
function sAkses(ctx, t) {
  scene(ctx, t, 'akses', () => { const a = SC.akses[0];
    headline(ctx, 'Kuncinya: dua sifat', 140, 150, 60, D.fg, t, a + 0.1);
    const C = [['SULIT DIBATASI', 'siapa pun bisa masuk', tw('dibatasi', u(14)), (x, y) => { ctx.strokeStyle = STEEL; ctx.lineWidth = 8; ctx.setLineDash([20, 18]); ctx.beginPath(); ctx.moveTo(x - 120, y); ctx.lineTo(x + 120, y); ctx.stroke(); ctx.setLineDash([]); for (let i = 0; i < 3; i++) I.person(ctx, x - 80 + i * 80 + ((t * 30 + i * 40) % 60) - 30, y + 40 - ((t * 20 + i * 30) % 80), 60, ACC); }], ['SALING MENGURANGI', 'jatahku berkurang kalau kamu ambil', tw('mengurangi', u(14)), (x, y) => { const k = 0.5 + 0.5 * Math.sin(t * 1.2); N.donut(ctx, x, y, 80, [[60 + 30 * k, SEA], [40 - 30 * k + 10, RED]], 1, 0.4); }]];
    C.forEach(([s, e, t0, f], i) => { const x0 = 140 + i * 830, y0 = 260; pop(ctx, t, t0 - 0.1, x0 + 400, y0 + 170, () => { panel(ctx, x0, y0, 800, 340, { acc: ACC }); text(ctx, s, x0 + 30, y0 + 50, fM(24, 700), ACC); text(ctx, e, x0 + 30, y0 + 90, fS(26, 500), D.fg); f(x0 + 400, y0 + 220); }); });
    const EX = [['laut lepas', 'Laut', (x, y) => { N.seaBand(ctx, x - 70, x + 70, y, 50, t, WAT, 8); R.fish(ctx, x, y + 25, 40, SEA, t); }], ['udara', 'udara,', (x, y) => { ctx.fillStyle = 'rgba(160,170,175,0.8)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x - 40 + k * 40, y + Math.sin(t + k) * 6, 30, 0, 7); ctx.fill(); } }], ['air tanah', 'air', (x, y) => { ctx.fillStyle = '#C9B48E'; ctx.fillRect(x - 70, y - 30, 140, 70); ctx.fillStyle = WAT; ctx.fillRect(x - 70, y + 10, 140, 30); ctx.strokeStyle = DARK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y - 50); ctx.lineTo(x, y + 25); ctx.stroke(); }], ['hutan tanpa pengelola', 'hutan', (x, y) => { for (let k = 0; k < 3; k++) R.tree(ctx, x - 50 + k * 50, y + 40, 70, '#2E7A4A', 1); }]];
    EX.forEach(([s, w_, f], i) => { const x = 300 + i * 440, y = 740; pop(ctx, t, tw(w_, u(15)) - 0.1, x, y, () => { f(x, y); text(ctx, s, x, y + 90, fM(20, 700), D.fg, 'center'); }); });
    show(ctx, t, u(16), 1e9, () => { ctx.fillStyle = ACC; rrect(ctx, 560, 900, 800, 90, 45); ctx.fill(); text(ctx, 'sumber daya akses terbuka · open access', 960, 958, fS(32, 700), '#fff', 'center'); });
  });
}
// ---------------------------------------------------------------- logistic growth -> growth parabola -> MSY
function sLogis(ctx, t) {
  scene(ctx, t, 'logis', () => { const a = SC.logis[0]; const kp = E.inOutCubic(clamp((t - u(21) + 0.4) / 1.2));
    headline(ctx, 'Pertumbuhan logistik', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(18), 1e9, () => text(ctx, 'logistic growth · populasi punya batas', 140, 205, fF(36), ACC));
    // left: N(t) S-curve
    { const gx0 = lerp(260, 200, kp), gx1 = lerp(1400, 860, kp), gy0 = 320, gy1 = 900; const X = (tt) => lerp(gx0, gx1, tt / 10), Y = (v) => lerp(gy1, gy0 + 40, v);
      show(ctx, t, u(18) + 0.3, 1e9, () => { ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke(); text(ctx, 'waktu →', gx1, gy1 + 36, fM(18, 700), D.muted, 'right'); text(ctx, 'populasi N', gx0 + 10, gy0 + 6, fM(18, 700), D.muted);
        const kk = clamp((t - u(18) - 0.3) / 3); ctx.strokeStyle = SEA; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 200 * kk; i++) { const tt = i / 20; const p = [X(tt), Y(Nlog(tt))]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
        const fx = X(10 * kk), fy = Y(Nlog(10 * kk)); R.fish(ctx, fx, fy - 4, 40, SEA, t); });
      show(ctx, t, u(20), 1e9, () => { ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(gx0, Y(1)); ctx.lineTo(gx1, Y(1)); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'K · daya dukung (carrying capacity)', gx1 - 10, Y(1) - 22, RED, { size: 20, align: 'right' }); });
      show(ctx, t, u(19), u(21), () => { text(ctx, 'tidak tumbuh tanpa batas', X(6), Y(0.55), fS(28, 700), D.fg); }); }
    // right: growth vs population parabola
    if (kp > 0) { ctx.save(); ctx.globalAlpha *= kp; const x0 = 960, y0 = 280, w = 860, h = 680; panel(ctx, x0, y0, w, h, { acc: ACC }); text(ctx, 'PERTAMBAHAN PER TAHUN vs POPULASI', x0 + 30, y0 + 46, fM(18, 700), ACC);
      const gx0 = x0 + 90, gx1 = x0 + w - 60, gy0 = y0 + 110, gy1 = y0 + h - 90; const X = (n) => lerp(gx0, gx1, n), Y = (g) => lerp(gy1, gy0, g / 0.25);
      ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke(); text(ctx, '0', X(0), gy1 + 34, fM(18, 700), D.muted, 'center'); text(ctx, 'K', X(1), gy1 + 34, fM(22, 700), RED, 'center'); text(ctx, 'populasi N →', gx1, gy1 + 64, fM(16, 700), D.muted, 'right'); text(ctx, 'pertambahan', gx0 + 10, gy0 - 14, fM(16, 700), D.muted);
      const kk = clamp((t - u(21)) / 2.5); ctx.strokeStyle = GRN; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const n = i / 100; if (n > 0.15 && t < u(22)) break; if (n > 0.15 + 0.85 * kk && t >= u(22)) break; const p = [X(n), Y(grow(n))]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
      show(ctx, t, u(21), u(23), () => tag(ctx, 'sedikit induk → tumbuh pelan', X(0.08), Y(0.05) - 40, GRN, { size: 18 }));
      show(ctx, t, u(22), u(23), () => tag(ctx, 'sesak → tumbuh pelan', X(0.95), Y(0.04) - 50, RED, { size: 18, align: 'right' }));
      show(ctx, t, u(23), 1e9, () => { const k3 = pe(t, u(23), 0.8); ctx.strokeStyle = SUN; ctx.lineWidth = 4; ctx.setLineDash([10, 6]); ctx.beginPath(); ctx.moveTo(X(0.5), gy1); ctx.lineTo(X(0.5), lerp(gy1, Y(0.25), k3)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(X(0.5), Y(0.25), 14 * k3, 0, 7); ctx.fill(); text(ctx, 'K/2', X(0.5), gy1 + 34, fM(22, 700), '#B07A10', 'center'); tag(ctx, 'pertambahan terbesar', X(0.5), Y(0.25) - 34, '#B07A10', { size: 20, align: 'center' }); });
      ctx.restore(); }
  });
}
// ---------------------------------------------------------------- MSY & overfishing
function sMsy(ctx, t) {
  scene(ctx, t, 'msy', () => { const a = SC.msy[0]; const ko = E.inOutCubic(clamp((t - u(27) + 0.4) / 1.2));
    headline(ctx, ko < 0.5 ? 'MSY' : 'Tangkap lebih', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.2, 1e9, () => text(ctx, ko < 0.5 ? 'maximum sustainable yield · hasil tangkapan maksimum lestari' : 'overfishing · tangkapan > MSY', 140, 205, fF(36), ko < 0.5 ? '#B07A10' : RED));
    const x0 = 140, y0 = 270, w = 980, h = 680; panel(ctx, x0, y0, w, h, { acc: ko < 0.5 ? SUN : RED });
    const gx0 = x0 + 90, gx1 = x0 + w - 60, gy0 = y0 + 80, gy1 = y0 + h - 90; const X = (n) => lerp(gx0, gx1, n), Y = (g) => lerp(gy1, gy0, g / 0.27);
    ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke(); text(ctx, 'K/2', X(0.5), gy1 + 34, fM(22, 700), '#B07A10', 'center'); text(ctx, 'K', X(1), gy1 + 34, fM(22, 700), RED, 'center'); text(ctx, 'populasi N →', gx1, gy1 + 64, fM(16, 700), D.muted, 'right');
    ctx.strokeStyle = GRN; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const n = i / 100; const p = [X(n), Y(grow(n))]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
    // MSY line
    { ctx.strokeStyle = SUN; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(gx0, Y(0.25)); ctx.lineTo(gx1, Y(0.25)); ctx.stroke(); ctx.setLineDash([]); tag(ctx, 'MSY', gx0 + 14, Y(0.25) - 22, '#B07A10', { size: 22 }); }
    // population marker
    let n = 0.5; if (ko > 0) { const p = clamp((t - u(27)) / 12); n = lerp(0.5, 0.12, E.inOutSine(p)); }
    { const x = X(n), y = Y(grow(n)); ctx.fillStyle = SEA; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); R.fish(ctx, x, y - 44, 44, SEA, t);
      show(ctx, t, u(25), 1e9, () => { const hk = 0.5 + 0.5 * Math.sin(t * 2); arrow(ctx, x + 30, y - 10, x + 120, y - 60 - hk * 10, ko > 0.5 ? RED : GRN, 6); tag(ctx, ko > 0.5 ? 'tangkapan > pertambahan' : 'panen = pertambahan alami', x + 130, y - 70, ko > 0.5 ? RED : GRN, { size: 20 }); }); }
    // formula card
    show(ctx, t, u(26), u(27), () => { const x1 = 1160, y1 = 270; panel(ctx, x1, y1, 660, 420, { acc: SUN }); text(ctx, 'RUMUS (MODEL LOGISTIK)', x1 + 30, y1 + 46, fM(20, 700), '#B07A10'); text(ctx, 'MSY = r · K / 4', x1 + 330, y1 + 170, fS(64, 700), D.fg, 'center');
      text(ctx, 'r = laju pertumbuhan intrinsik', x1 + 40, y1 + 260, fS(26, 500), D.fg); text(ctx, 'K = daya dukung', x1 + 40, y1 + 304, fS(26, 500), D.fg); text(ctx, 'dicapai saat N = K/2', x1 + 40, y1 + 360, fS(26, 700), '#B07A10'); });
    show(ctx, t, u(25), u(26), () => { const x1 = 1160, y1 = 270; panel(ctx, x1, y1, 660, 220, { acc: GRN }); text(ctx, 'POPULASI STABIL', x1 + 30, y1 + 46, fM(20, 700), GRN); text(ctx, 'panen = pertambahan', x1 + 30, y1 + 120, fS(36, 700), D.fg); text(ctx, 'tahun demi tahun', x1 + 30, y1 + 166, fS(26, 500), D.muted); });
    // overfishing spiral
    if (ko > 0) { ctx.save(); ctx.globalAlpha *= ko; const x1 = 1160, y1 = 270, cx = x1 + 330, cy = y1 + 330; panel(ctx, x1, y1, 660, 680, { acc: RED }); text(ctx, 'LINGKARAN SETAN', x1 + 30, y1 + 46, fM(20, 700), RED);
      const ST = ['populasi < K/2', 'pertambahan mengecil', 'nelayan menangkap lebih keras', 'populasi makin jatuh']; ST.forEach((s, i) => { const ang = -Math.PI / 2 + i * Math.PI / 2, r = 190; const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r; pop(ctx, t, u(28) + i * 1.4, x, y, () => { ctx.fillStyle = i === 3 ? RED : '#fff'; ctx.strokeStyle = RED; ctx.lineWidth = 3; rrect(ctx, x - 160, y - 34, 320, 68, 34); ctx.fill(); ctx.stroke(); text(ctx, s, x, y + 8, fS(i === 2 ? 18 : 20, 700), i === 3 ? '#fff' : D.fg, 'center'); }); });
      const rot = (t * 0.6) % (Math.PI * 2); ctx.strokeStyle = 'rgba(200,69,43,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 120, rot, rot + Math.PI * 1.5); ctx.stroke();
      show(ctx, t, u(29), 1e9, () => { ctx.fillStyle = DARK; rrect(ctx, x1 + 30, y1 + 590, 600, 64, 32); ctx.fill(); text(ctx, 'ikan kod Grand Banks, 1992', x1 + 330, y1 + 632, fS(26, 700), '#fff', 'center'); }); ctx.restore(); }
  });
}
const arrow = (ctx, x1, y1, x2, y2, col, w = 6) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * 10, y2 + Math.sin(a) * 10); ctx.lineTo(x2 + Math.cos(a + 2.5) * 22, y2 + Math.sin(a + 2.5) * 22); ctx.lineTo(x2 + Math.cos(a - 2.5) * 22, y2 + Math.sin(a - 2.5) * 22); ctx.fill(); };
// ---------------------------------------------------------------- WPP + IUU
const WPP = [['571', 98.0, 4.6], ['572', 97.0, -2.5], ['573', 114.0, -10.4], ['711', 107.5, 2.0], ['712', 111.5, -5.2], ['713', 118.3, -5.6], ['714', 126.5, -5.6], ['715', 126.2, -0.6], ['716', 123.5, 3.2], ['717', 136.5, -0.2], ['718', 136.0, -8.6]];
function sWpp(ctx, t) {
  scene(ctx, t, 'wpp', () => { const a = SC.wpp[0]; const ki = E.inOutCubic(clamp((t - u(32) + 0.3) / 1.2));
    headline(ctx, ki < 0.5 ? 'Pengelolaan perikanan Indonesia' : 'Ancaman: IUU fishing', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.2, 1e9, () => text(ctx, ki < 0.5 ? '11 wilayah pengelolaan perikanan (WPP)' : 'illegal, unreported, and unregulated fishing', 140, 205, fF(36), ki < 0.5 ? ACC : RED));
    const pr = imap(ctx, t, 140, 260, 1640);
    WPP.forEach(([s, lo, la], i) => { const [x, y] = pr(lo, la); pop(ctx, t, u(30) + 0.8 + i * 0.25, x, y, () => { ctx.save(); ctx.globalAlpha *= 1 - ki * 0.6; ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); text(ctx, s, x, y + 8, fM(20, 700), '#fff', 'center'); ctx.restore(); }); });
    show(ctx, t, u(31), u(32), () => { const x0 = 1180, y0 = 760; panel(ctx, x0, y0, 640, 220, { acc: ACC }); text(ctx, 'JUMLAH TANGKAPAN YANG DIPERBOLEHKAN', x0 + 30, y0 + 44, fM(16, 700), ACC); const kk = pe(t, u(31) + 1, 1.2);
      N.hbar(ctx, x0 + 30, y0 + 80, 580, 44, 1, '#E4E0D6', '#E4E0D6'); ctx.fillStyle = GRN; rrect(ctx, x0 + 30, y0 + 80, 580 * 0.8 * kk, 44, 22); ctx.fill(); ctx.strokeStyle = SUN; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 + 610, y0 + 70); ctx.lineTo(x0 + 610, y0 + 134); ctx.stroke(); text(ctx, 'potensi lestari = 100%', x0 + 610, y0 + 164, fM(16, 700), '#B07A10', 'right'); text(ctx, '± 80%', x0 + 50, y0 + 112, fS(26, 700), '#fff'); text(ctx, 'batas aman', x0 + 30, y0 + 196, fS(22, 600), D.fg); });
    if (ki > 0) { ctx.save(); ctx.globalAlpha *= ki; [[108.5, 4.2, 'Laut Natuna', -1, 112.5, 7.5], [136.5, -9.6, 'Laut Arafura', 1, 141.5, -11.2]].forEach(([lo, la, s, sd, slo, sla], j) => { const [x, y] = pr(lo, la), [sx, sy] = pr(slo, sla); const kk = clamp((t - u(33) + 0.3 - j * 0.8) / 2.5); ctx.fillStyle = 'rgba(200,69,43,0.18)'; ctx.beginPath(); ctx.arc(x, y, 110, 0, 7); ctx.fill(); for (let i = 0; i < 3; i++) { const bx = lerp(sx, x, kk) + (i - 1) * 50, by = lerp(sy, y, kk) + (i % 2) * 30; boat(ctx, bx, by, 50, DARK, t); } tag(ctx, s, x + sd * 130, y + 60, RED, { size: 22, align: sd > 0 ? 'left' : 'right' }); }); ctx.restore();
      show(ctx, t, u(33) + 1.5, 1e9, () => { const x0 = 1180, y0 = 250; panel(ctx, x0, y0, 640, 200, { acc: RED }); text(ctx, 'DATA TANGKAPAN KACAU', x0 + 30, y0 + 46, fM(20, 700), RED); text(ctx, 'tangkapan tak tercatat', x0 + 30, y0 + 100, fS(28, 700), D.fg); text(ctx, '→ hitungan MSY meleset', x0 + 30, y0 + 150, fS(28, 700), RED); }); }
  });
}
// ---------------------------------------------------------------- Ostrom + sasi (Haruku 3-D)
function sSasi(ctx, t) {
  scene(ctx, t, 'sasi', () => { const a = SC.sasi[0], b = SC.sasi[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 128.48, -3.57, 0, lerp(26, 16, k), lerp(-150, -100, k), lerp(52, 36, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PULAU HARUKU · MALUKU TENGAH', 'Sasi laut dan sasi ikan lompa');
    show(ctx, t, a + 0.4, 1e9, () => { const x0 = W - 660, y0 = 280; panel(ctx, x0, y0, 600, 300, { acc: GRN }); text(ctx, 'ELINOR OSTROM · NOBEL 2009', x0 + 30, y0 + 46, fM(18, 700), GRN); text(ctx, 'komunitas lokal bisa', x0 + 30, y0 + 120, fS(32, 700), D.fg); text(ctx, 'mengelola sumber daya bersama', x0 + 30, y0 + 166, fS(28, 600), D.fg); text(ctx, 'dengan aturan sendiri', x0 + 30, y0 + 210, fS(28, 600), D.fg); text(ctx, 'tragedi bisa dihindari', x0 + 30, y0 + 264, fF(26), GRN); });
    show(ctx, t, u(36), 1e9, () => { const x0 = W - 660, y0 = 610; panel(ctx, x0, y0, 600, 400, { acc: ACC }); text(ctx, 'HAK ULAYAT LAUT', x0 + 30, y0 + 46, fM(20, 700), ACC);
      [['sasi', 'Maluku & Papua · buka-tutup musim tangkap', tw('sasi', u(37))], ['awig-awig', 'Lombok', tw('awig-awig', u(38))], ['panglima laot', 'Aceh · atur sengketa & cara tangkap', tw('panglima', u(38))]].forEach(([s, e, t0], i) => show(ctx, t, t0 - 0.1, 1e9, () => { const y = y0 + 120 + i * 96; ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(x0 + 50, y - 10, 14, 0, 7); ctx.fill(); text(ctx, s, x0 + 80, y, fS(32, 700), D.fg); text(ctx, e, x0 + 80, y + 36, fS(20, 500), D.muted); }));
      show(ctx, t, u(37) + 1.5, u(38), () => { const sx = x0 + 470, sy = y0 + 140; ctx.fillStyle = '#7A5A38'; ctx.fillRect(sx - 4, sy - 10, 8, 80); ctx.fillStyle = '#F4F1EA'; rrect(ctx, sx - 60, sy - 60, 120, 56, 8); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.stroke(); text(ctx, 'TUTUP', sx, sy - 24, fM(20, 700), RED, 'center'); }); });
    { const [x, y, ok] = scr(128.43, -3.56, 0.02); if (ok) show(ctx, t, a + 1.5, 1e9, () => tag(ctx, 'Pulau Haruku', x, y, ACC, { size: 20, align: 'center' })); }
    show(ctx, t, a + 1, 1e9, () => text(ctx, 'Pulau Haruku · Sentinel-2 + DEM', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[128.48, -3.57, 22, -130, 44], [128.45, -3.58, 18, -100, 36], [128.50, -3.55, 26, -160, 50]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B03-09', title: 'Tragedi Milik Bersama dan MSY', sub: 'tragedy of the commons · kurva logistik · MSY · overfishing · sasi', accent: ACC,
  lt: 'Bab 3 Sumber Daya dan Manajemen Sumber Daya · Tahap 4 · Pengelolaan sumber daya', next: 'B03-10 · Hutan dan Sumber Daya Air',
  gl: (t) => ['sasi'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['hardin', 7], ['akses', 13], ['logis', 17], ['msy', 24], ['wpp', 30], ['sasi', 34], ['soal', 39], ['jebakan', 46], ['ringkas', 56], ['outro', 62]],
  TERMS: [['Tragedi milik bersama', 'tragedy of the commons', '', 8], ['Akses terbuka', 'open access', '', 16], ['Pertumbuhan logistik', 'logistic growth', '', 18], ['Daya dukung', 'carrying capacity', '', 20], ['MSY', 'maximum sustainable yield', '', 24], ['Tangkap lebih', 'overfishing', '', 27], ['WPP', 'fisheries management area', '', 30], ['IUU fishing', 'illegal, unreported, unregulated', '', 32], ['Hak ulayat laut', 'customary marine tenure', '', 36]],
  soal: {
    q: 'Populasi ikan pelagis memiliki daya dukung (K) 800.000 ton dan laju pertumbuhan intrinsik (r) 0,5 per tahun. Hasil tangkapan maksimum lestari (MSY) dan ukuran populasi saat MSY dicapai adalah …',
    opts: ['100.000 ton/tahun · 400.000 ton', '100.000 ton/tahun · 800.000 ton', '200.000 ton/tahun · 400.000 ton', '400.000 ton/tahun · 400.000 ton', '80.000 ton/tahun · 800.000 ton'], ans: 0, optFs: 26,
    ansT: () => u(43),
    steps: () => [[u(43), 'MSY = r · K / 4', 1, 34], [u(43) + 3, '= 0,5 × 800.000 / 4 = 100.000 ton/tahun', 0, 30], [u(44), 'dicapai saat N = K/2 = 400.000 ton', 1, 30], [u(45), 'batas tangkap 80% × MSY = 80.000 ton/tahun', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(47), 'MSY dicapai saat populasi penuh (K)', 'Di K pertambahan ≈ 0 · MSY di K/2', u(49)], [u(51), 'Akses terbuka = milik bersama yang dikelola', 'Tragedi terjadi tanpa aturan · sasi justru lestari', u(53)]] },
  ringkas: { items: () => [[u(57), 'Tragedi: akses terbuka tanpa aturan'], [u(58), 'Kurva logistik dibatasi daya dukung K'], [u(59), 'MSY = rK/4, dicapai saat N = K/2'], [u(61), 'WPP · berantas IUU · hak ulayat (sasi)']] },
  scenes: { hero: sHero, hook: sHook, hardin: sHardin, akses: sAkses, logis: sLogis, msy: sMsy, wpp: sWpp, sasi: sSasi },
  async init() { await G3.initGL({ exposure: 0.9 });
    const Sd = await EA.loadEarth('haruku'); for (let i = 0; i < Sd.dem.length; i++) if (Sd.dem[i] < 2) Sd.dem[i] = 0; topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 2.4, sunEl: 44, sunAz: 120, fogNear: 30, fogFar: 120, exposure: 1.12 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat();
    const W50 = await fetch('assets/world50.json').then((r) => r.json()); NA = G.subset(W50, [-80, -30, 30, 62]); },
});
