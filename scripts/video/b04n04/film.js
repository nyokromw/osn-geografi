// B04-04 · Bioma Dunia dan Garis Wallace–Weber · OSNGEO.id — Bab 4 (kit4): Selat Lombok (3-D), diagram Whittaker, keliling bioma dunia, zonasi vertikal Jayawijaya, Paparan Sunda–Wallacea–Sahul, garis Wallace, Weber, Lydekker.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn, cam2 } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 383.6;
const ACC = '#2E7A6A', SEA = '#1F7FA8', RED = '#C8452B', SUN = '#E9A520', GRN = '#2F8A55', DARK = '#1C2A30', ASIA = '#C46B2A', AUS = '#6A55C9', WAL = '#2E8A8A';
let S = null, IND = null, WORLD = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26, align = 'center') => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; const x0 = align === 'center' ? x - w / 2 : x; ctx.fillStyle = col; rrect(ctx, x0, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x0 + w / 2, y + size * 0.3, fS(size, 700), '#fff', 'center'); return w; };
// small vegetation glyphs
const conifer = (ctx, x, y, s, col = '#2F5A3F') => { ctx.fillStyle = '#5A3E28'; ctx.fillRect(x - s * 0.05, y - s * 0.2, s * 0.1, s * 0.2); ctx.fillStyle = col; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x, y - s * (1 - i * 0.22)); ctx.lineTo(x - s * (0.22 + i * 0.08), y - s * (0.45 - i * 0.12)); ctx.lineTo(x + s * (0.22 + i * 0.08), y - s * (0.45 - i * 0.12)); ctx.fill(); } };
const cactus = (ctx, x, y, s, col = '#5F8F4A') => { ctx.fillStyle = col; rrect(ctx, x - s * 0.08, y - s * 0.8, s * 0.16, s * 0.8, s * 0.08); ctx.fill(); rrect(ctx, x - s * 0.32, y - s * 0.55, s * 0.12, s * 0.3, s * 0.06); ctx.fill(); ctx.fillRect(x - s * 0.32, y - s * 0.3, s * 0.3, s * 0.1); rrect(ctx, x + s * 0.2, y - s * 0.65, s * 0.12, s * 0.3, s * 0.06); ctx.fill(); ctx.fillRect(x + s * 0.02, y - s * 0.4, s * 0.3, s * 0.1); };
const acacia = (ctx, x, y, s) => { ctx.strokeStyle = '#6E4A2E'; ctx.lineWidth = s * 0.06; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.5); ctx.lineTo(x - s * 0.2, y - s * 0.7); ctx.moveTo(x, y - s * 0.5); ctx.lineTo(x + s * 0.2, y - s * 0.7); ctx.stroke(); ctx.fillStyle = '#6F8F3A'; ctx.beginPath(); ctx.ellipse(x, y - s * 0.75, s * 0.45, s * 0.12, 0, 0, 7); ctx.fill(); };
const decid = (ctx, x, y, s) => { ctx.fillStyle = '#6E4A2E'; ctx.fillRect(x - s * 0.05, y - s * 0.5, s * 0.1, s * 0.5); ctx.fillStyle = '#C8892E'; ctx.beginPath(); ctx.arc(x, y - s * 0.7, s * 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#B5652A'; ctx.beginPath(); ctx.arc(x + s * 0.15, y - s * 0.6, s * 0.18, 0, 7); ctx.fill(); };
const moss = (ctx, x, y, s) => { ctx.fillStyle = '#8FA36A'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x - s * 0.4 + i * s * 0.2, y - s * 0.05, s * 0.12, s * 0.07, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#E8F0F4'; ctx.fillRect(x - s * 0.5, y, s, s * 0.08); };
const bird = (ctx, x, y, s, col, crest = false) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, s * 0.35, s * 0.22, -0.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + s * 0.3, y - s * 0.18, s * 0.15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - s * 0.3, y); ctx.lineTo(x - s * 0.62, y + s * 0.12); ctx.lineTo(x - s * 0.3, y + s * 0.12); ctx.fill();
  ctx.fillStyle = '#2A2A2A'; ctx.beginPath(); ctx.moveTo(x + s * 0.43, y - s * 0.2); ctx.lineTo(x + s * 0.56, y - s * 0.14); ctx.lineTo(x + s * 0.43, y - s * 0.1); ctx.fill(); ctx.beginPath(); ctx.arc(x + s * 0.34, y - s * 0.22, s * 0.03, 0, 7); ctx.fill();
  if (crest) { ctx.fillStyle = '#F2C230'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + s * 0.24, y - s * 0.3); ctx.lineTo(x + s * (0.05 + i * 0.06), y - s * (0.62 - i * 0.04)); ctx.lineTo(x + s * 0.32, y - s * 0.3); ctx.fill(); } } };
const BIO = [['hutan hujan tropis', '#2F7A45', (ctx, x, y, s) => { B.bigTree(ctx, x - s * 0.25, y, s * 0.8); B.bigTree(ctx, x + s * 0.2, y, s, '#236A3A'); }], ['sabana', '#B5A24A', (ctx, x, y, s) => { acacia(ctx, x, y, s); B.grass(ctx, x - s * 0.4, y, s * 0.3); }], ['gurun', '#D9B57A', (ctx, x, y, s) => { cactus(ctx, x, y, s * 0.9); }], ['padang rumput & hutan gugur', '#C8892E', (ctx, x, y, s) => { decid(ctx, x + s * 0.2, y, s * 0.8); B.grass(ctx, x - s * 0.3, y, s * 0.4); }], ['taiga', '#2F5A3F', (ctx, x, y, s) => { conifer(ctx, x - s * 0.2, y, s * 0.8); conifer(ctx, x + s * 0.2, y, s); }], ['tundra', '#8FA3A6', (ctx, x, y, s) => moss(ctx, x, y, s)]];
// ---------------------------------------------------------------- hook (3-D Selat Lombok)
const BALI = [115.45, -8.40], LOMBOK = [116.12, -8.62], STR = [115.75, -8.62];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 115.80, -8.58, 0, lerp(95, 72, k), lerp(-10, 15, k), lerp(55, 42, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'SELAT LOMBOK', 'Selat sempit, dua dunia hewan');
    const P = (p, up = 0.05) => scr(p[0], p[1], up);
    { const [x, y, ok] = P(BALI); if (ok) show(ctx, t, a + 0.8, 1e9, () => tag(ctx, 'Bali', x, y, ASIA, { size: 26, align: 'center' })); }
    { const [x, y, ok] = P(LOMBOK); if (ok) show(ctx, t, a + 1.1, 1e9, () => tag(ctx, 'Lombok', x, y, AUS, { size: 26, align: 'center' })); }
    { const [x1, y1, o1] = P([115.62, -8.62]); const [x2, y2, o2] = P([116.04, -8.62]); if (o1 && o2) show(ctx, t, u(0) + 1, 1e9, () => { const kk = clamp((t - u(0) - 1) / 1); drawOn(ctx, [[x1, y1], [x2, y2]], kk, '#fff', 4); [x1, x2].forEach((x, i) => { ctx.fillStyle = '#fff'; ctx.fillRect((i ? x2 : x1) - 2, (i ? y2 : y1) - 14, 4, 28); }); if (kk >= 1) tag(ctx, '± 35 km', (x1 + x2) / 2, (y1 + y2) / 2 - 24, DARK, { size: 22, align: 'center' }); }); }
    show(ctx, t, u(1), 1e9, () => { const x0 = 64, y0 = 230; panel(ctx, x0, y0, 470, 150, { acc: ACC }); text(ctx, 'PERTENGAHAN ABAD KE-19', x0 + 30, y0 + 46, fM(18, 700), ACC); text(ctx, 'Alfred Russel Wallace', x0 + 30, y0 + 96, fS(32, 700), D.fg); text(ctx, 'naturalis', x0 + 30, y0 + 130, fF(24), D.muted); });
    show(ctx, t, u(2), 1e9, () => { const [bx, by, ob] = P([115.3, -8.25], 0.3); const [lx, ly, ol] = P([116.25, -8.35], 0.3);
      const card = (x, y, col, s, crest, lab) => { panel(ctx, x - 150, y - 150, 300, 190, { acc: col }); bird(ctx, x - 20, y - 50, 110, crest ? '#F4F4F0' : '#8A6A48', crest); text(ctx, lab, x, y + 20, fS(24, 700), col, 'center'); };
      pop(ctx, t, u(2), 260, 760, () => card(260, 820, ASIA, 0, false, 'Bali: mirip Asia')); pop(ctx, t, tw('kakatua', u(2)) - 0.1, W - 260, 760, () => card(W - 260, 820, AUS, 0, true, 'Lombok: kakatua')); });
    show(ctx, t, u(3), 1e9, () => { const pts = []; for (let i = 0; i <= 20; i++) { const la = lerp(-8.25, -9.0, i / 20); const [x, y, ok] = scr(115.85 + Math.sin(i * 0.4) * 0.02, la, 0.05); if (ok) pts.push([x, y]); } drawOn(ctx, pts, clamp((t - u(3)) / 1.5), RED, 6, [18, 12]); });
    show(ctx, t, u(4), 1e9, () => pill(ctx, 'bioma dunia · garis Wallace & Weber', W / 2, H - 130, ACC, 30));
  }, { bg: false });
}
// ---------------------------------------------------------------- Whittaker
const WH = [['tundra', '#8FA3A6', [[-15, 0], [-5, 0], [-5, 60], [-15, 30]]], ['taiga', '#2F5A3F', [[-5, 30], [-5, 60], [5, 200], [5, 30]]], ['padang rumput', '#B5A24A', [[0, 25], [5, 25], [20, 70], [20, 25]]], ['hutan gugur', '#C8892E', [[5, 60], [5, 200], [20, 250], [20, 70]]], ['gurun', '#D9B57A', [[20, 0], [30, 0], [30, 50], [20, 25]]], ['sabana', '#B5A24A', [[20, 25], [30, 50], [30, 150], [20, 80]]], ['hutan hujan tropis', '#2F7A45', [[20, 250], [30, 450], [30, 150], [20, 80]]]];
function whittaker(ctx, t, x0, y0, w, h, t0, hl = null) { const X = (T) => x0 + 90 + (T + 15) / 45 * (w - 130), Y = (P) => y0 + h - 70 - P / 450 * (h - 120);
  ctx.strokeStyle = D.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(-15), Y(450)); ctx.lineTo(X(-15), Y(0)); ctx.lineTo(X(30), Y(0)); ctx.stroke();
  [-15, 0, 15, 30].forEach((v) => text(ctx, v + '°C', X(v), Y(0) + 32, fM(18, 700), D.fg, 'center')); [0, 150, 300, 450].forEach((v) => text(ctx, String(v), X(-15) - 12, Y(v) + 6, fM(16, 700), D.fg, 'right'));
  text(ctx, 'suhu rata-rata tahunan →', X(30), Y(0) + 60, fM(18, 700), D.muted, 'right'); ctx.save(); ctx.translate(x0 + 24, Y(225)); ctx.rotate(-Math.PI / 2); text(ctx, 'curah hujan (cm/tahun) →', 0, 0, fM(18, 700), D.muted, 'center'); ctx.restore();
  WH.forEach(([s, c, poly], i) => { const k = pe(t, t0 + i * 0.35, 0.6); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k * (hl && hl !== s ? 0.35 : 0.9); ctx.fillStyle = c; ctx.beginPath(); poly.forEach(([T, P], j) => (j ? ctx.lineTo(X(T), Y(P)) : ctx.moveTo(X(T), Y(P)))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    const cx = poly.reduce((q, p) => q + X(p[0]), 0) / poly.length, cy = poly.reduce((q, p) => q + Y(p[1]), 0) / poly.length; ctx.save(); ctx.globalAlpha *= k; text(ctx, s, cx, cy + 6, fS(s.length > 12 ? 17 : 19, 700), '#fff', 'center'); ctx.restore(); });
  return { X, Y }; }
function sBioma(ctx, t) {
  scene(ctx, t, 'bioma', () => { const a = SC.bioma[0];
    headline(ctx, 'Bioma dikendalikan iklim', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(7), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 620, 680, { acc: ACC }); text(ctx, 'BIOMA · biome', x0 + 30, y0 + 50, fM(20, 700), ACC); text(ctx, 'ekosistem sangat luas', x0 + 30, y0 + 120, fS(34, 700), D.fg); text(ctx, 'dengan vegetasi khas', x0 + 30, y0 + 165, fS(34, 700), D.fg);
      show(ctx, t, tw('iklim,', u(7)), 1e9, () => { text(ctx, 'PENGENDALI UTAMA: IKLIM', x0 + 30, y0 + 260, fM(18, 700), RED); R.sun(ctx, x0 + 130, y0 + 380, 70, SUN, t); text(ctx, 'suhu', x0 + 130, y0 + 480, fS(30, 700), D.fg, 'center'); show(ctx, t, tw('hujan.', u(7)), 1e9, () => { for (let i = 0; i < 9; i++) { const ph = (t * 1.3 + i / 9) % 1; ctx.strokeStyle = SEA; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 + 380 + (i % 3) * 40, y0 + 330 + ph * 90); ctx.lineTo(x0 + 372 + (i % 3) * 40, y0 + 350 + ph * 90); ctx.stroke(); } ctx.fillStyle = '#C9D5DE'; ctx.beginPath(); ctx.ellipse(x0 + 420, y0 + 320, 90, 36, 0, 0, 7); ctx.fill(); text(ctx, 'curah hujan', x0 + 420, y0 + 480, fS(30, 700), D.fg, 'center'); }); }); });
    show(ctx, t, u(8), 1e9, () => { const x0 = 800, y0 = 260; panel(ctx, x0, y0, 980, 680, {}); text(ctx, 'DIAGRAM WHITTAKER', x0 + 30, y0 + 46, fM(18, 700), ACC); whittaker(ctx, t, x0, y0 + 30, 980, 650, u(9)); });
  });
}
// ---------------------------------------------------------------- around the world
const LAT = [[-10, 10, [[114, 0], [-62, -4], [22, 0]], 'Kalimantan · Amazon · Kongo'], [-18, 15, [[36, -2], [122, -9.5]], 'Afrika Timur · NTT'], [15, 32, [[10, 24], [135, -24]], 'Sahara · Australia'], [35, 55, [[-100, 45], [80, 48]], 'prairi · stepa'], [50, 66, [[100, 60], [-100, 56]], 'Siberia · Kanada'], [66, 78, [[-150, 69], [120, 72]], 'Arktik']];
function sDunia(ctx, t) {
  scene(ctx, t, 'dunia', () => { const a = SC.dunia[0];
    headline(ctx, 'Keliling bioma dunia', 140, 150, 60, D.fg, t, a + 0.1);
    const T0 = [u(11), u(12), u(13), u(14), u(15), u(16)]; let cur = -1; T0.forEach((x, i) => { if (t >= x - 0.2) cur = i; });
    const ext = [-170, 180, -45, 80], x0 = 140, y0 = 260, w = 1100, h = 420; const pr = G.mapProj({ x: x0, y: y0, w, h }, ext); G.drawMap(ctx, WORLD, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A', depth: 3, waves: false });
    ctx.save(); M.rrect(ctx, x0, y0, w, h, 26); ctx.clip(); const [, ye] = pr(0, 0); ctx.strokeStyle = RED; ctx.setLineDash([10, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, ye); ctx.lineTo(x0 + w, ye); ctx.stroke(); ctx.setLineDash([]); text(ctx, 'khatulistiwa', x0 + 12, ye - 10, fM(16, 700), RED);
    if (cur >= 0) { const [la0, la1, pts] = LAT[cur]; const [, ya] = pr(0, la1), [, yb] = pr(0, la0); ctx.fillStyle = BIO[cur][1] + '55'; ctx.fillRect(x0, ya, w, yb - ya); pts.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); const k = pe(t, T0[cur] + 0.4 + i * 0.4, 0.5); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = BIO[cur][1]; ctx.beginPath(); ctx.arc(x, y, 12 + 4 * Math.sin(t * 4), 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }); }
    ctx.restore();
    if (cur >= 0) { const [s, c, f] = BIO[cur]; const k = pe(t, T0[cur], 0.5); const x1 = 1280, y1 = 260; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x1, y1, 500, 420, { acc: c }); text(ctx, String(cur + 1).padStart(2, '0'), x1 + 30, y1 + 50, fM(22, 700), c); ctx.font = fS(34, 700); text(ctx, s, x1 + 80, y1 + 52, fS(s.length > 18 ? 26 : 34, 700), D.fg); ctx.fillStyle = c + '22'; rrect(ctx, x1 + 30, y1 + 90, 440, 220, 12); ctx.fill(); f(ctx, x1 + 250, y1 + 290, 200); text(ctx, LAT[cur][3], x1 + 30, y1 + 370, fS(26, 700), c); ctx.restore(); }
    const FACT = [[tw('tertinggi', u(11)), 0, 'keanekaragaman hayati tertinggi'], [tw('kemarau', u(12)), 1, 'pohon jarang · kemarau tegas'], [tw('dua', u(13)), 2, '< 250 mm/tahun'], [tw('subur,', u(14)), 3, 'tanah sangat subur · daun rontok'], [tw('jarum', u(15)), 4, 'pohon jarum · musim dingin panjang'], [tw('permafrost,', u(16)), 5, 'permafrost · tanpa pohon']];
    BIO.forEach(([s, c, f], i) => { const x = 140 + i * 276, y = 720; show(ctx, t, T0[i] - 0.2, 1e9, () => { const on = cur === i; panel(ctx, x, y, 256, 220, { acc: on ? c : null, stroke: on ? c : null }); f(ctx, x + 128, y + 130, 100); ctx.font = fS(20, 700); text(ctx, s.replace(' & ', '/'), x + 128, y + 168, fS(s.length > 16 ? 15 : 20, 700), on ? c : D.fg, 'center'); const ft = FACT[i]; if (t > ft[0] - 0.2) text(ctx, ft[2], x + 128, y + 200, fM(s.length > 0 ? 12 : 12, 700), D.muted, 'center'); }); });
  });
}
// ---------------------------------------------------------------- altitudinal zonation
const ZN = [[0, 1000, '#2F7A45', 'hutan hujan tropis', 'khatulistiwa'], [1000, 2400, '#3F8A55', 'hutan pegunungan', 'lintang sedang'], [2400, 3400, '#2F5A3F', 'hutan subalpin', 'taiga'], [3400, 4500, '#8FA36A', 'padang alpin', 'tundra'], [4500, 4884, '#F4F7FA', 'salju abadi', 'kutub']];
function sVertikal(ctx, t) {
  scene(ctx, t, 'vertikal', () => { const a = SC.vertikal[0];
    headline(ctx, 'Pola vertikal', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1640, h = 680; panel(ctx, x0, y0, w, h, {}); ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip(); ctx.fillStyle = '#E6EEF4'; ctx.fillRect(x0, y0, w, h);
    const base = y0 + h - 30, top = y0 + 70, Y = (m) => base - m / 4884 * (base - top), cx = x0 + 640;
    const prof = (m) => { const f = 1 - m / 4884; return 560 * Math.pow(f, 0.85); };
    const climb = clamp((t - u(18)) / 6);
    ZN.forEach(([m0, m1, c, s], i) => { const k = pe(t, a + 0.4 + i * 0.35, 0.6); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = c; ctx.beginPath(); for (let m = m0; m <= m1; m += 50) ctx.lineTo(cx - prof(m), Y(m)); for (let m = m1; m >= m0; m -= 50) ctx.lineTo(cx + prof(m), Y(m)); ctx.closePath(); ctx.fill(); ctx.restore(); });
    ZN.forEach(([m0, m1, c, s, eq], i) => { const ym = Y((m0 + m1) / 2); show(ctx, t, a + 0.6 + i * 0.35, 1e9, () => { ctx.strokeStyle = D.line2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + prof((m0 + m1) / 2) + 10, ym); ctx.lineTo(x0 + 1100, ym); ctx.stroke(); text(ctx, s, x0 + 1120, ym - 4, fS(28, 700), D.fg); text(ctx, `${m0.toLocaleString('id-ID')}–${m1.toLocaleString('id-ID')} m`, x0 + 1120, ym + 26, fM(16, 700), D.muted); });
      show(ctx, t, u(18) + 0.6 + i * 0.5, 1e9, () => pill(ctx, '≈ ' + eq, x0 + 1540, ym - 4, i === 4 ? '#7A9AB0' : c, 18)); });
    show(ctx, t, u(18), 1e9, () => { const m = climb * 4800; I.person(ctx, cx - prof(m) * 0.5, Y(m), 40, DARK); const T = 27 - m / 1000 * 6; panel(ctx, x0 + 40, y0 + 40, 300, 110, { acc: RED }); text(ctx, 'SUHU', x0 + 70, y0 + 80, fM(18, 700), RED); text(ctx, `${Math.round(T)} °C`, x0 + 70, y0 + 132, fS(40, 700), D.fg); text(ctx, '± 0,6 °C / 100 m', x0 + 320, y0 + 132, fM(14, 700), D.muted, 'right'); });
    show(ctx, t, u(19), 1e9, () => tag(ctx, 'Puncak Jaya · 4.884 m · Pegunungan Jayawijaya', cx, top - 14, DARK, { size: 20, align: 'center' }));
    ctx.restore();
  });
}
// ---------------------------------------------------------------- Indonesia: shelves and lines
const SUNDA = [[95, 5.5], [97.5, 8], [104, 8], [109, 8], [116.5, 7.6], [119, 5.2], [118.6, 1.2], [117.6, -1.2], [117, -4.2], [116.4, -7], [115.75, -8.9], [112, -8.7], [108, -8.1], [105, -7], [102, -5], [99, -2.5], [96.5, 1], [95, 3]];
const SAHUL = [[130.8, -1.2], [134, -0.8], [138, -1.6], [142, -2.6], [142, -12], [127.2, -12], [127.8, -10.8], [130.2, -9.2], [132.6, -6.4], [133.4, -4.2], [131.6, -2.6]];
const WALLACEA = [[116.2, -9.4], [117.4, -5], [118.6, -1], [119.6, 2.6], [121, 5.5], [127.5, 5.5], [129.6, 1], [131.2, -2.4], [132.8, -6.2], [129.6, -9.4], [125.4, -11], [119, -10.6]];
const LW = [[115.75, -10.5], [115.7, -8.3], [116.9, -6], [118.2, -3], [118.9, 0], [119.6, 3], [121, 5.8], [122.5, 8]];
const LWB = [[127.6, -10.5], [127.2, -8.3], [127.9, -6], [128.4, -4.2], [127.5, -2], [127, 0.5], [126.8, 3.5], [127.3, 6.5]];
const LLY = [[133.4, -10.5], [133, -6.6], [133.3, -4.2], [131.4, -2.4], [130.1, -1], [129.8, 1], [130.2, 3.5]];
const MEXT = [94, 142, -12, 8];
function imap(ctx, t, { shelf = 0, wal = 0, lines = [0, 0, 0], zoom = null } = {}) { const x0 = 140, y0 = 260, w = 1640, h = w * 20 / 48;
  const pr = G.mapProj({ x: x0, y: y0, w, h }, MEXT); ctx.save(); M.rrect(ctx, x0, y0, w, h, 26); ctx.clip(); if (zoom) cam2(ctx, t, zoom);
  ctx.fillStyle = '#C9DDE8'; ctx.fillRect(x0 - 400, y0 - 400, w + 800, h + 800);
  const poly = (P, col) => { ctx.fillStyle = col; ctx.beginPath(); P.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); };
  if (shelf > 0) { ctx.save(); ctx.globalAlpha *= shelf; poly(SUNDA, '#F1DCC2'); poly(SAHUL, '#E3DAF1'); ctx.restore(); }
  if (wal > 0) { ctx.save(); ctx.globalAlpha *= wal * 0.5; poly(WALLACEA, '#B9E0DA'); ctx.restore(); }
  ctx.beginPath(); for (const r of IND) { r.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); } ctx.fillStyle = '#EFE5CF'; ctx.fill(); ctx.strokeStyle = '#B9A27A'; ctx.lineWidth = 1.4; ctx.stroke();
  [[LW, RED], [LWB, '#2E8A8A'], [LLY, AUS]].forEach(([L, c], i) => { if (lines[i] > 0) drawOn(ctx, L.map(([lo, la]) => pr(lo, la)), lines[i], c, 6, [16, 10]); });
  ctx.restore(); return pr; }
function sPaparan(ctx, t) {
  scene(ctx, t, 'paparan', () => { const a = SC.paparan[0];
    headline(ctx, 'Indonesia di zaman es', 140, 150, 60, D.fg, t, a + 0.1);
    const sh = pe(t, u(21) + 0.5, 2.5), wal = pe(t, u(24), 1);
    const pr = imap(ctx, t, { shelf: sh, wal, zoom: [[a, 960, 600, 1], [u(24), 1000, 620, 1.05]] });
    show(ctx, t, u(21), 1e9, () => { const x0 = 160, y0 = 900; ctx.fillStyle = DARK; rrect(ctx, x0, y0, 470, 52, 26); ctx.fill(); text(ctx, `muka laut turun ± ${Math.round(120 * sh)} m`, x0 + 235, y0 + 35, fS(24, 700), '#fff', 'center'); });
    show(ctx, t, u(22), 1e9, () => { const [x, y] = pr(106, 0.5); pill(ctx, 'Paparan Sunda → Asia', x, y, ASIA, 26); });
    show(ctx, t, u(23), 1e9, () => { const [x, y] = pr(137.5, -7); pill(ctx, 'Paparan Sahul → Australia', x, y, AUS, 26); });
    show(ctx, t, u(24), 1e9, () => { const [x, y] = pr(124, -4.5); pill(ctx, 'Wallacea · laut dalam', x, y, WAL, 26); text(ctx, 'Sulawesi · Nusa Tenggara · Maluku', x, y + 44, fM(18, 700), WAL, 'center'); });
  });
}
function sWallace(ctx, t) {
  scene(ctx, t, 'wallace', () => { const a = SC.wallace[0];
    headline(ctx, 'Garis Wallace', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'Wallace line', 560, 150, fF(40), RED));
    const pr = imap(ctx, t, { shelf: 1, wal: 1, lines: [clamp((t - u(25)) / 2), 0, 0] });
    show(ctx, t, tw('Sunda', u(25)), 1e9, () => { const [x, y] = pr(108, -2); pill(ctx, 'Sunda', x, y, ASIA, 24); const [x2, y2] = pr(122, -2); pill(ctx, 'Wallacea', x2, y2, WAL, 24); });
  });
}
function sSelat(ctx, t) {
  scene(ctx, t, 'selat', () => { const a = SC.selat[0], b = SC.selat[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 115.85, -8.6, 0, lerp(60, 45, k), lerp(-20, 10, k), lerp(48, 38, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GARIS WALLACE', 'Lewat Selat Lombok');
    const pts = []; for (let i = 0; i <= 24; i++) { const la = lerp(-8.22, -8.95, i / 24); const [x, y, ok] = scr(115.85, la, 0.05); if (ok) pts.push([x, y]); } drawOn(ctx, pts, clamp((t - a - 0.3) / 1.5), RED, 7, [18, 12]);
    const [bx, by, ob] = scr(BALI[0], BALI[1], 0.05), [lx, ly, ol] = scr(LOMBOK[0], LOMBOK[1], 0.05);
    if (ob) show(ctx, t, a + 0.8, 1e9, () => tag(ctx, 'Bali · Sunda', bx, by, ASIA, { size: 24, align: 'center' })); if (ol) show(ctx, t, a + 1.1, 1e9, () => tag(ctx, 'Lombok · Wallacea', lx, ly, WAL, { size: 24, align: 'center' }));
    show(ctx, t, tw('Makassar', u(26)), 1e9, () => { const x0 = W - 560, y0 = H - 230; panel(ctx, x0, y0, 500, 150, { acc: RED }); text(ctx, 'LALU KE UTARA', x0 + 30, y0 + 46, fM(18, 700), RED); text(ctx, 'Selat Makassar', x0 + 30, y0 + 96, fS(34, 700), D.fg); text(ctx, 'Kalimantan | Sulawesi', x0 + 30, y0 + 132, fM(18, 700), D.muted); });
  }, { bg: false });
}
function faunaCard(ctx, t, x, y, w, col, title, items, t0, wd) { show(ctx, t, t0, 1e9, () => { panel(ctx, x, y, w, 46 + items.length * 40 + 20, { acc: col }); text(ctx, title, x + 24, y + 36, fM(18, 700), col); items.forEach((s, i) => show(ctx, t, tw(wd[i], t0) - 0.1, 1e9, () => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 32, y + 72 + i * 40, 6, 0, 7); ctx.fill(); text(ctx, s, x + 50, y + 80 + i * 40, fS(24, 700), D.fg); })); }); }
function sFauna(ctx, t) {
  scene(ctx, t, 'fauna', () => { const a = SC.fauna[0];
    headline(ctx, 'Tiga wilayah fauna', 140, 150, 60, D.fg, t, a + 0.1);
    const lines = [1, clamp((t - u(30)) / 2), clamp((t - u(28)) / 2)];
    const pr = imap(ctx, t, { shelf: 1, wal: 1, lines });
    faunaCard(ctx, t, 170, 560, 290, ASIA, 'ASIATIS · barat', ['harimau', 'gajah', 'orangutan', 'badak'], u(27), ['harimau,', 'gajah,', 'orangutan,', 'badak.']);
    faunaCard(ctx, t, 1470, 290, 290, AUS, 'AUSTRALIS · timur', ['kanguru pohon', 'kasuari', 'cenderawasih', 'berkantung'], u(29), ['kanguru', 'kasuari,', 'cenderawasih,', 'berkantung.']);
    faunaCard(ctx, t, 700, 290, 300, WAL, 'ENDEMIK WALLACEA', ['anoa', 'babirusa', 'komodo', 'tarsius'], u(31), ['anoa,', 'babirusa,', 'komodo,', 'tarsius.']);
    const lab = (L, i, s, col, t0) => show(ctx, t, t0, 1e9, () => { const [x, y] = pr(...L[i]); tag(ctx, s, x, y, col, { size: 18, align: 'center' }); });
    lab(LW, 6, 'Wallace', RED, u(27)); lab(LLY, 6, 'Lydekker', AUS, u(28) + 1.5); lab(LWB, 7, 'Weber', '#2E8A8A', u(30) + 1.5);
    show(ctx, t, u(30) + 2, 1e9, () => { const [x, y] = pr(128.6, -6.2); pill(ctx, 'fauna Asiatis ≈ Australis', x, y + 50, '#2E8A8A', 20); });
    show(ctx, t, u(31), 1e9, () => { const [x, y] = pr(123, 2.8); pill(ctx, 'wilayah peralihan', x, y, WAL, 24); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[115.8, -8.6, 80, 0, 46], [115.85, -8.6, 60, -20, 38], [115.8, -8.58, 90, 20, 52]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-04', title: 'Bioma Dunia dan Garis Wallace–Weber', sub: 'diagram Whittaker · tujuh bioma · zonasi vertikal · Sunda–Wallacea–Sahul', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 2 · Bioma dan tanah', next: 'Siklus Hara Gersmehl dan Pelapukan Peltier',
  gl: (t) => ['hook', 'selat'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['bioma', 6], ['dunia', 10], ['vertikal', 17], ['paparan', 20], ['wallace', 25], ['selat', 26], ['fauna', 27], ['soal', 32], ['jebakan', 39], ['ringkas', 50], ['outro', 54]],
  TERMS: [['Bioma', 'biome', '', 7], ['Diagram Whittaker', 'Whittaker biome diagram', '', 8], ['Hutan hujan tropis', 'tropical rainforest', '', 11], ['Sabana', 'savanna', '', 12], ['Taiga', 'boreal forest', '', 15], ['Tundra', 'tundra · permafrost', '', 16], ['Garis Wallace', 'Wallace line', '', 25], ['Garis Weber', 'Weber line', '', 30]],
  soal: {
    q: 'Suatu wilayah memiliki suhu rata-rata tahunan −5 °C, curah hujan ± 300 mm/tahun, tanah membeku hampir sepanjang tahun, dan tidak ada pohon. Bioma wilayah tersebut adalah …',
    opts: ['hutan hujan tropis', 'sabana', 'taiga', 'tundra', 'stepa'], ans: 3, optFs: 30,
    ansT: () => u(37),
    steps: () => [[u(36), 'Sangat dingin + kering → pojok dingin Whittaker', 0, 32], [u(37), 'Tanpa pohon + permafrost → tundra', 1, 34], [u(38), 'Masih ada pohon jarum → taiga', 0, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(40), 'Garis Wallace memisahkan Jawa–Bali', 'Lewat Selat Lombok · Bali masih Paparan Sunda', u(42)], [u(44), 'Garis Weber = garis Lydekker', 'Barat → timur: Wallace, Weber, Lydekker', u(48)]] },
  ringkas: { items: () => [[u(51), 'Bioma dikendalikan iklim: suhu & curah hujan'], [u(52), 'Hutan hujan → sabana → gurun → padang rumput/gugur → taiga → tundra'], [u(53), 'Sunda (Asiatis) · Wallacea (peralihan) · Sahul (Australis)'], [tw('dibatasi', u(53)), 'Garis Wallace → Weber → Lydekker']] },
  scenes: { hero: sHero, hook: sHook, bioma: sBioma, dunia: sDunia, vertikal: sVertikal, paparan: sPaparan, wallace: sWallace, selat: sSelat, fauna: sFauna },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('lombok'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 3, sunEl: 40, sunAz: 110, sea: 0, fogNear: 120, fogFar: 320, exposure: 1.05 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); WORLD = await fetch('assets/world50.json').then((r) => r.json()); },
});
