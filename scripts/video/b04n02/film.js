// B04-02 · Aliran Energi dan Aturan 10% · OSNGEO.id — Bab 4 (kit4): wilayah jelajah harimau vs rusa (3-D Kerinci Seblat), aliran energi, rantai vs jaring, tingkat trofik, aturan 10% Lindeman, tiga piramida, PPK vs PPN.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 308.5;
const ACC = '#C56A1C', SEA = '#1F7FA8', RED = '#C8452B', SUN = '#E9A520', GRN = '#2F8A55', DARK = '#1C2A30', HEAT = '#D9572B';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const fmt = (v, d = 0) => v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
const pill = (ctx, s, x, y, col, size = 26, align = 'center') => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; const x0 = align === 'center' ? x - w / 2 : x; ctx.fillStyle = col; rrect(ctx, x0, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x0 + w / 2, y + size * 0.3, fS(size, 700), '#fff', 'center'); return w; };
const heat = (ctx, x, y, t, k = 1, s = 1) => { ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = HEAT; ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; for (let j = 0; j < 3; j++) { const ph = (t * 0.8 + j / 3) % 1; ctx.globalAlpha *= 1; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const yy = y - i * 6 * s - ph * 30 * s; const xx = x + (j - 1) * 18 * s + Math.sin(i * 0.9 + t * 4) * 6 * s; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); };
// ring of radius r_km on the terrain around (lon, lat)
const ring = (ctx, lon, lat, rkm, col, p = 1, fill = null) => { const pts = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; const [x, y, ok] = scr(lon + Math.cos(a) * rkm / 111, lat + Math.sin(a) * rkm / 111, 0.06); if (ok) pts.push([x, y]); } if (pts.length < 3) return; if (fill && p >= 1) { ctx.save(); ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill(); ctx.restore(); } drawOn(ctx, pts, p, col, 5); };
// ---------------------------------------------------------------- hook (3-D Kerinci Seblat)
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 101.29, -1.73, 0, lerp(40, 30, k), lerp(-160, -125, k), lerp(52, 40, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'TAMAN NASIONAL KERINCI SEBLAT · SUMATRA', 'Kenapa harimau butuh ruang luas?');
    const kT = clamp((t - u(0) - 0.5) / 2.5); ring(ctx, 101.31, -1.76, 7, '#FFB347', kT, 'rgba(255,170,60,0.18)');
    { const [x, y, ok] = scr(101.31, -1.76, 0.06); if (ok && kT > 0.3) { show(ctx, t, u(0) + 1.5, 1e9, () => { B.tiger(ctx, x, y + 10, 90, t * 0.5); tag(ctx, 'harimau · ± 100–400 km²', x, y - 80, '#B85A10', { size: 20, align: 'center' }); }); } }
    show(ctx, t, u(1), 1e9, () => { const kd = clamp((t - u(1)) / 1); ring(ctx, 101.215, -1.795, 1.1, '#FFFFFF', kd, 'rgba(255,255,255,0.25)'); const [x, y, ok] = scr(101.215, -1.795, 0.06); if (ok) { B.deer(ctx, x, y + 6, 60, t * 0.6); tag(ctx, 'rusa · beberapa km²', x, y - 64, GRN, { size: 20, align: 'center' }); } });
    show(ctx, t, u(2), 1e9, () => { const x0 = W - 620, y0 = 640; panel(ctx, x0, y0, 560, 300, { acc: ACC }); text(ctx, 'DI ALAM', x0 + 30, y0 + 46, fM(18, 700), ACC);
      for (let i = 0; i < 18; i++) B.deer(ctx, x0 + 60 + (i % 9) * 56, y0 + 130 + Math.floor(i / 9) * 70, 46, t * 0.3 + i); B.tiger(ctx, x0 + 280, y0 + 270, 80, t * 0.3); text(ctx, 'banyak', x0 + 530, y0 + 46, fS(24, 700), GRN, 'right'); text(ctx, 'sedikit', x0 + 530, y0 + 260, fS(24, 700), RED, 'right'); });
    show(ctx, t, u(3), 1e9, () => pill(ctx, 'jawabannya: aliran energi', 420, H - 120, ACC, 30));
  }, { bg: false });
}
// ---------------------------------------------------------------- energy flows one way
function sAlir(ctx, t) {
  scene(ctx, t, 'alir', () => { const a = SC.alir[0];
    headline(ctx, 'Energi mengalir satu arah', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 680, {});
    const N = [[300, 560, 'matahari', 'energi cahaya', (x, y) => R.sun(ctx, x, y - 40, 120, SUN, t), u(6)], [700, 600, 'produsen', 'energi kimia', (x, y) => { B.grass(ctx, x - 50, y + 40, 110, t); B.bigTree(ctx, x + 40, y + 40, 170); }, u(7)], [1110, 600, 'herbivor', '', (x, y) => B.deer(ctx, x, y + 40, 170, t * 0.4), tw('herbivor', u(8))], [1520, 600, 'karnivor', '', (x, y) => B.tiger(ctx, x, y + 40, 180, t * 0.4), tw('karnivor', u(8))]];
    N.forEach(([x, y, s, sub, f, t0], i) => { pop(ctx, t, t0 - 0.1, x, y, () => { f(x, y); text(ctx, s, x, y + 120, fS(36, 700), D.fg, 'center'); if (sub) text(ctx, sub, x, y + 160, fM(20, 700), ACC, 'center'); });
      if (i > 0) { const [px, py] = N[i - 1]; const k = clamp((t - t0 + 0.4) / 0.8); B.chainArrow(ctx, px + 110, 420, x - 110, 420, ACC, 6, k); if (k >= 1) flow(ctx, [[px + 110, 420], [x - 120, 420]], t, SUN, { n: 3, speed: 0.6, r: 8 }); heat(ctx, x + 70, 400, t + i, clamp((t - t0 - 0.6) / 1) * 0.7, 0.8); } });
    show(ctx, t, u(7) + 1.5, 1e9, () => text(ctx, 'fotosintesis', 500, 395, fM(20, 700), GRN, 'center'));
    show(ctx, t, tw('seterusnya.', u(8)), 1e9, () => { text(ctx, 'panas lepas di setiap langkah', 1600, 320, fM(20, 700), HEAT, 'right'); });
  });
}
// ---------------------------------------------------------------- chain vs web
const WEB = { padi: [330, 760], rumput: [620, 800], pohon: [910, 780], belalang: [380, 590], tikus: [640, 600], rusa: [960, 600], katak: [300, 420], burung: [620, 420], ular: [900, 400], elang: [620, 260 + 40], harimau: [1180, 420] };
const LINKS = [['padi', 'tikus'], ['padi', 'belalang'], ['rumput', 'belalang'], ['rumput', 'rusa'], ['pohon', 'rusa'], ['belalang', 'katak'], ['belalang', 'burung'], ['tikus', 'ular'], ['tikus', 'burung'], ['katak', 'ular'], ['burung', 'elang'], ['ular', 'elang'], ['rusa', 'harimau'], ['tikus', 'elang']];
function sJaring(ctx, t) {
  scene(ctx, t, 'jaring', () => { const a = SC.jaring[0];
    headline(ctx, t < u(10) ? 'Rantai makanan' : 'Jaring makanan', 140, 150, 60, D.fg, t, t < u(10) ? a + 0.1 : u(10));
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 680, {});
    const web = clamp((t - u(10)) / 2.5), cut = clamp((t - tw('putus,', u(11))) / 0.6);
    if (web < 1) { ctx.save(); ctx.globalAlpha *= 1 - web; const C = [['padi', (x, y) => B.rice(ctx, x, y + 40, 120, t, 0.8, 3)], ['tikus', (x, y) => B.rat(ctx, x, y + 30, 110, B.COL.rat, t)], ['ular', (x, y) => B.snake(ctx, x, y + 20, 160, B.COL.snake, t)], ['elang', (x, y) => B.eagle(ctx, x, y - 20, 150, t * 0.6)]];
      C.forEach(([s, f], i) => { const x = 380 + i * 390, y = 580; pop(ctx, t, u(9) + i * 0.4, x, y, () => { f(x, y); text(ctx, s, x, y + 110, fS(34, 700), D.fg, 'center'); }); if (i < 3) B.chainArrow(ctx, x + 100, y - 20, x + 290, y - 20, ACC, 6, clamp((t - u(9) - 0.3 - i * 0.4) / 0.5)); });
      show(ctx, t, u(9) + 2, 1e9, () => text(ctx, 'satu jalur · food chain', 960, 360, fF(34), ACC, 'center')); ctx.restore(); }
    if (web > 0) { ctx.save(); ctx.globalAlpha *= web; const ox = 140;
      LINKS.forEach(([p, q], i) => { const [x1, y1] = WEB[p], [x2, y2] = WEB[q]; const isCut = p === 'tikus' && q === 'ular'; const k = clamp((web * 1.6) - i * 0.04); const col = isCut && cut > 0 ? RED : '#B9A58A'; B.chainArrow(ctx, x1 + ox, y1 - 30, x2 + ox, y2 + 40, col, 4, k);
        if (isCut && cut > 0) { const mx = (x1 + x2) / 2 + ox, my = (y1 + y2) / 2; ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(mx - 26, my - 26); ctx.lineTo(mx + 26, my + 26); ctx.moveTo(mx + 26, my - 26); ctx.lineTo(mx - 26, my + 26); ctx.stroke(); } });
      if (cut >= 1) { const path = [[WEB.tikus[0] + ox, WEB.tikus[1] - 30], [WEB.burung[0] + ox, WEB.burung[1] + 40], [WEB.burung[0] + ox, WEB.burung[1] - 30], [WEB.elang[0] + ox, WEB.elang[1] + 40]]; drawOn(ctx, path, clamp((t - tw('putus,', u(11)) - 0.6) / 1), GRN, 8); flow(ctx, path, t, GRN, { n: 4, speed: 0.5, r: 8 }); }
      Object.entries(WEB).forEach(([s, [x, y]]) => { ctx.fillStyle = '#fff'; rrect(ctx, x + ox - 80, y - 26, 160, 52, 26); ctx.fill(); ctx.strokeStyle = ['padi', 'rumput', 'pohon'].includes(s) ? GRN : s === 'harimau' || s === 'elang' ? RED : ACC; ctx.lineWidth = 3; ctx.stroke(); text(ctx, s, x + ox, y + 10, fS(26, 700), D.fg, 'center'); });
      ctx.restore();
      show(ctx, t, u(11), 1e9, () => { const x1 = 1400, y1 = 300; panel(ctx, x1, y1, 360, 300, { acc: GRN }); text(ctx, 'LEBIH STABIL', x1 + 26, y1 + 46, fM(18, 700), GRN); text(ctx, 'satu jalur putus,', x1 + 26, y1 + 120, fS(28, 700), D.fg); text(ctx, 'masih ada jalur', x1 + 26, y1 + 166, fS(28, 700), D.fg); text(ctx, 'lain', x1 + 26, y1 + 212, fS(28, 700), GRN); }); }
  });
}
// ---------------------------------------------------------------- trophic levels ladder
const TL = [['tingkat trofik 1', 'produsen', GRN, (ctx, x, y, t) => B.grass(ctx, x, y + 30, 90, t)], ['tingkat trofik 2', 'konsumen I · herbivor', '#8AA03A', (ctx, x, y, t) => B.deer(ctx, x, y + 34, 90, t * 0.3)], ['tingkat trofik 3', 'konsumen II · karnivor', SUN, (ctx, x, y, t) => B.snake(ctx, x, y + 20, 110, B.COL.snake, t)], ['tingkat trofik 4', 'konsumen III', RED, (ctx, x, y, t) => B.eagle(ctx, x, y, 110, t * 0.6)]];
function sTrofik(ctx, t) {
  scene(ctx, t, 'trofik', () => { const a = SC.trofik[0];
    headline(ctx, 'Tingkat trofik', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(12), 1e9, () => text(ctx, 'trophic level', 560, 150, fF(40), ACC));
    const T0 = [u(13), u(14), u(15), tw('seterusnya.', u(15))];
    TL.forEach(([l, r, c, f], i) => { const y = 840 - i * 160, w = 1000 - i * 140, x = 960 - w / 2; pop(ctx, t, T0[i] - 0.1, 960, y + 60, () => { ctx.fillStyle = c; rrect(ctx, x, y, w, 130, 14); ctx.fill(); text(ctx, l.toUpperCase(), x + 30, y + 46, fM(18, 700), 'rgba(255,255,255,0.85)'); text(ctx, r, x + 30, y + 98, fS(36, 700), '#fff'); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(x + w - 80, y + 65, 52, 0, 7); ctx.fill(); f(ctx, x + w - 80, y + 65, t); }); });
    show(ctx, t, u(14) + 1, 1e9, () => { ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = D.line2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1520, 900); ctx.lineTo(1520, 380); ctx.stroke(); ctx.restore(); B.chainArrow(ctx, 1520, 900, 1520, 360, ACC, 5, 1); text(ctx, 'arah energi', 1550, 640, fM(20, 700), ACC); });
  });
}
// ---------------------------------------------------------------- Lindeman 10 %
function sLind(ctx, t) {
  scene(ctx, t, 'lind', () => { const a = SC.lind[0];
    headline(ctx, 'Energi tidak berpindah utuh', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1000, 680, {}); text(ctx, 'DARI 100 BAGIAN ENERGI DI SATU TINGKAT', x0 + 30, y0 + 46, fM(18, 700), ACC);
    const cells = 100, kr = clamp((t - u(17)) / 2.5), ku = clamp((t - u(18)) / 1.5), kt = clamp((t - u(19)) / 1);
    for (let i = 0; i < cells; i++) { const c = i % 10, r = Math.floor(i / 10); const x = x0 + 90 + c * 56, y = y0 + 100 + r * 52; let col = SUN; if (i >= 10 && i < 10 + 75 * kr) col = HEAT; if (i >= 85 && i < 85 + 15 * ku) col = '#A89A82'; if (i < 10 && kt > 0) col = mixC(i, kt); ctx.fillStyle = col; rrect(ctx, x, y, 46, 42, 6); ctx.fill(); }
    show(ctx, t, u(17), 1e9, () => { const bx = x0 + 700, by = y0 + 220; heat(ctx, bx + 40, by + 40, t, 1, 1.2); text(ctx, '± 75 panas', bx + 100, by + 20, fS(28, 700), HEAT); text(ctx, 'napas · gerak · suhu tubuh', bx + 100, by + 56, fM(14, 700), D.muted); });
    show(ctx, t, u(18), 1e9, () => { const bx = x0 + 700, by = y0 + 380; ctx.fillStyle = '#A89A82'; rrect(ctx, bx + 20, by, 40, 36, 6); ctx.fill(); text(ctx, '± 15 tak dimakan', bx + 100, by + 20, fS(28, 700), '#7A6A52'); text(ctx, 'tak tercerna', bx + 100, by + 56, fM(16, 700), D.muted); });
    show(ctx, t, u(19), 1e9, () => { const bx = x0 + 700, by = y0 + 520; ctx.fillStyle = GRN; rrect(ctx, bx + 20, by, 40, 36, 6); ctx.fill(); text(ctx, '± 10 naik ke', bx + 100, by + 20, fS(28, 700), GRN); text(ctx, 'tingkat berikutnya', bx + 100, by + 56, fM(16, 700), D.muted); });
    show(ctx, t, u(19), 1e9, () => { const x1 = 1180, y1 = 260; panel(ctx, x1, y1, 600, 330, { acc: ACC }); text(ctx, 'RAYMOND LINDEMAN · 1942', x1 + 30, y1 + 46, fM(18, 700), ACC); text(ctx, '10%', x1 + 30, y1 + 200, fS(150, 700), ACC); show(ctx, t, u(20), 1e9, () => text(ctx, 'ten percent rule', x1 + 330, y1 + 196, fF(34), D.fg)); });
    show(ctx, t, u(21), 1e9, () => { const x1 = 1180, y1 = 620; panel(ctx, x1, y1, 600, 320, { acc: SUN }); text(ctx, 'DI ALAM NYATA', x1 + 30, y1 + 46, fM(18, 700), '#B07A10'); const X = (v) => x1 + 50 + v / 25 * 500; ctx.fillStyle = '#E4E0D6'; ctx.fillRect(X(0), y1 + 150, 500, 30); ctx.fillStyle = SUN; ctx.fillRect(X(5), y1 + 150, X(20) - X(5), 30); ctx.fillStyle = ACC; ctx.fillRect(X(10) - 3, y1 + 130, 6, 70); [0, 5, 10, 20, 25].forEach((v) => text(ctx, v + '%', X(v), y1 + 240, fM(22, 700), D.fg, 'center')); text(ctx, 'efisiensi 5–20%', x1 + 30, y1 + 300, fS(30, 700), D.fg); });
  });
}
const mixC = (i, k) => (k > 0.5 ? GRN : SUN);
// ---------------------------------------------------------------- apex predators: back to the 3-D forest with an energy stack
function sPuncak(ctx, t) {
  scene(ctx, t, 'puncak', () => { const a = SC.puncak[0], b = SC.puncak[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 101.27, -1.70, 0, lerp(26, 20, k), lerp(-100, -70, k), lerp(30, 24, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'AKIBATNYA', 'Makin tinggi tingkat, makin sedikit energi');
    const V = [[1000000, 'produsen', GRN], [100000, 'herbivor', '#8AA03A'], [10000, 'karnivor', SUN], [1000, 'predator puncak', RED]];
    const x0 = W - 760, y0 = 300; panel(ctx, x0, y0, 700, 560, { acc: ACC }); text(ctx, 'ENERGI (kkal)', x0 + 30, y0 + 46, fM(18, 700), ACC);
    V.forEach(([v, s, c], i) => { const t0 = a + 0.5 + i * 0.6; const y = y0 + 420 - i * 110; const w = 600 * Math.pow(v / 1e6, 0.25); show(ctx, t, t0, 1e9, (kk) => { ctx.fillStyle = c; rrect(ctx, x0 + 50 + (600 - w * kk) / 2, y, w * kk, 84, 10); ctx.fill(); text(ctx, fmt(v), x0 + 350, y + 54, fM(26, 700), i === 3 ? '#fff' : '#fff', 'center'); text(ctx, s, x0 + 670, y + 54, fM(18, 700), D.muted, 'right'); }); });
    show(ctx, t, u(23), 1e9, () => { pill(ctx, 'rantai jarang > 4–5 tingkat', 460, H - 210, DARK, 28); pill(ctx, 'predator puncak: sedikit & butuh wilayah luas', 610, H - 120, RED, 28); });
    { const [x, y, ok] = scr(101.30, -1.74, 0.06); if (ok) show(ctx, t, u(23) + 1, 1e9, () => B.tiger(ctx, x, y, 80, t * 0.5)); }
  }, { bg: false });
}
// ---------------------------------------------------------------- three pyramids
function pyr(ctx, cx, by, levels, inv, col, t, k = 1) { levels.forEach((w, i) => { const y = by - (i + 1) * 70; const ww = w * k; ctx.fillStyle = col[i]; rrect(ctx, cx - ww / 2, y, ww, 62, 6); ctx.fill(); }); }
function sPira(ctx, t) {
  scene(ctx, t, 'pira', () => { const a = SC.pira[0];
    headline(ctx, 'Tiga piramida ekologi', 140, 150, 60, D.fg, t, a + 0.1);
    const CL = [GRN, '#8AA03A', SUN, RED];
    const P = [['JUMLAH', 'individu', u(26), u(29), [380, 260, 150, 60], [80, 380, 150, 40], (x, y) => { B.bigTree(ctx, x - 120, y, 90); B.caterpillar(ctx, x + 60, y - 10, 90, t); }, 'satu pohon · ribuan ulat'], ['BIOMASSA', 'massa total', u(27), u(30), [380, 260, 150, 60], [120, 380, 100, 40], (x, y) => { B.plankton(ctx, x - 100, y - 30, 120, t); R.fish(ctx, x + 80, y - 30, 70, SEA, t); }, 'laut: fitoplankton cepat berganti'], ['ENERGI', 'energi', u(28), 1e9, [380, 260, 150, 60], null, null, 'selalu tegak']];
    P.forEach(([h, sub, t0, tinv, up, down, art, note], i) => { const x0 = 140 + i * 553, y0 = 260; show(ctx, t, t0 - 0.1, 1e9, () => { panel(ctx, x0, y0, 520, 680, { acc: i === 2 ? ACC : null }); text(ctx, 'PIRAMIDA ' + h, x0 + 30, y0 + 50, fM(20, 700), i === 2 ? ACC : D.fg); text(ctx, sub, x0 + 30, y0 + 90, fS(26, 600), D.muted);
      const inv = down && t > tinv ? E.inOutCubic(clamp((t - tinv) / 1)) : 0; const lv = up.map((w, j) => lerp(w, down ? down[j] : w, inv)); const cx = x0 + 260, by = y0 + 520; pyr(ctx, cx, by, lv, false, CL, t, pe(t, t0, 0.8));
      if (inv > 0) { ctx.save(); ctx.globalAlpha *= inv; art(cx, y0 + 620); text(ctx, note, cx, y0 + 660, fS(22, 700), RED, 'center'); pill(ctx, 'bisa terbalik', cx, y0 + 140, RED, 22); ctx.restore(); }
      if (i === 2 && t > u(31)) { const kk = pe(t, u(31), 0.5); ctx.save(); ctx.globalAlpha *= kk; pill(ctx, 'tidak pernah terbalik', cx, y0 + 140, ACC, 22); text(ctx, 'energi selalu berkurang', cx, y0 + 620, fS(26, 700), ACC, 'center'); heat(ctx, cx + 200, y0 + 300, t, 1, 0.8); ctx.restore(); } }); });
  });
}
// ---------------------------------------------------------------- GPP / NPP and productivity ranking
const PRD = [['terumbu karang', 2500, '#D9577A'], ['hutan hujan tropis', 2200, GRN], ['estuari', 1800, SEA], ['padang rumput', 600, '#8AA03A'], ['laut lepas', 125, '#2A6FA0'], ['gurun', 90, '#C9A56A']];
function sProd(ctx, t) {
  scene(ctx, t, 'prod', () => { const a = SC.prod[0];
    headline(ctx, 'Produktivitas primer', 140, 150, 60, D.fg, t, a + 0.1);
    { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 760, 680, { acc: GRN }); text(ctx, 'ENERGI DARI FOTOSINTESIS', x0 + 30, y0 + 46, fM(18, 700), GRN);
      const bx = x0 + 90, bw = 160, H0 = 460, by = y0 + 600;
      show(ctx, t, u(33), 1e9, (k) => { ctx.fillStyle = GRN; ctx.fillRect(bx, by - H0 * k, bw, H0 * k); text(ctx, 'PPK', bx + bw / 2, by + 40, fS(30, 700), GRN, 'center'); text(ctx, 'gross', bx + bw / 2, by + 70, fF(22), GRN, 'center'); });
      show(ctx, t, u(34), 1e9, () => { const r = clamp((t - u(34)) / 1.5); ctx.fillStyle = HEAT; ctx.fillRect(bx + 300, by - H0, bw, H0 * 0.45 * r); heat(ctx, bx + 380, by - H0 - 10, t, r, 1); text(ctx, 'respirasi', bx + 380, by - H0 + 110, fS(26, 700), '#fff', 'center');
        ctx.fillStyle = '#7FBF7A'; ctx.fillRect(bx + 300, by - H0 * 0.55 * r, bw, H0 * 0.55 * r); text(ctx, 'PPN', bx + 380, by + 40, fS(30, 700), '#3F8F3A', 'center'); text(ctx, 'net', bx + 380, by + 70, fF(22), '#3F8F3A', 'center'); });
      show(ctx, t, u(35), 1e9, () => { B.deer(ctx, bx + 560, by, 120, t * 0.4); B.chainArrow(ctx, bx + 470, by - 120, bx + 520, by - 120, GRN, 5, 1); text(ctx, 'untuk herbivor', bx + 560, by - 160, fM(18, 700), GRN, 'center'); });
      show(ctx, t, u(34) + 2, 1e9, () => { ctx.fillStyle = D.fg; text(ctx, 'PPN = PPK − respirasi', x0 + 380, y0 + 110, fS(36, 700), D.fg, 'center'); }); }
    show(ctx, t, u(36), 1e9, () => { const x0 = 940, y0 = 260; panel(ctx, x0, y0, 840, 680, { acc: SEA }); text(ctx, 'PRODUKTIVITAS PER m² (g/m²/tahun, kira-kira)', x0 + 30, y0 + 46, fM(18, 700), SEA);
      PRD.forEach(([s, v, c], i) => { const t0 = i < 3 ? tw(s.split(' ')[0], u(36)) : i === 3 ? u(37) : tw(s.split(' ')[0], u(37)); const y = y0 + 80 + i * 84; show(ctx, t, i === 3 ? u(37) : t0 - 0.1, 1e9, (k) => { text(ctx, s, x0 + 30, y + 46, fS(28, 700), D.fg); const w = 420 * v / 2500 * k; ctx.fillStyle = c; rrect(ctx, x0 + 320, y + 16, Math.max(8, w), 44, 6); ctx.fill(); text(ctx, fmt(v), x0 + 330 + w + 10, y + 48, fM(20, 700), D.muted); }); });
      show(ctx, t, u(38), 1e9, () => { const y = y0 + 600; ctx.fillStyle = '#E8F1F6'; rrect(ctx, x0 + 30, y - 20, 780, 80, 12); ctx.fill(); text(ctx, 'laut lepas: per m² rendah, tapi sangat luas', x0 + 50, y + 18, fS(26, 700), '#2A6FA0'); text(ctx, '→ total produktivitas sangat besar', x0 + 50, y + 50, fM(18, 700), D.muted); }); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[101.27, -1.70, 30, -140, 36], [101.26, -1.70, 22, -170, 30], [101.28, -1.71, 36, -110, 44]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-02', title: 'Aliran Energi dan Aturan 10%', sub: 'rantai & jaring makanan · tingkat trofik · Lindeman · piramida ekologi · produktivitas', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 1 · Ekosistem', next: 'Siklus Biogeokimia',
  gl: (t) => ['hook', 'puncak'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['alir', 6], ['jaring', 9], ['trofik', 12], ['lind', 16], ['puncak', 22], ['pira', 24], ['prod', 32], ['soal', 39], ['jebakan', 48], ['ringkas', 58], ['outro', 63]],
  TERMS: [['Rantai makanan', 'food chain', '', 9], ['Jaring makanan', 'food web', '', 10], ['Tingkat trofik', 'trophic level', '', 12], ['Aturan 10%', 'ten percent rule', '', 20], ['Piramida ekologi', 'ecological pyramid', '', 24], ['Produktivitas primer kotor', 'gross primary productivity', '', 33], ['Produktivitas primer bersih', 'net primary productivity', '', 34]],
  soal: {
    q: 'Produsen di sebuah danau menghasilkan 50.000 kkal/m²/tahun. Dengan aturan 10%, energi yang sampai ke ikan predator sebagai konsumen tingkat III adalah …',
    opts: ['5.000 kkal/m²/th', '500 kkal/m²/th', '50 kkal/m²/th', '5 kkal/m²/th', '0,5 kkal/m²/th'], ans: 2, optFs: 30,
    ansT: () => u(46),
    steps: () => [[u(44), 'Konsumen I: 10% × 50.000 = 5.000', 0, 32], [u(45), 'Konsumen II: 10% × 5.000 = 500', 0, 32], [u(46), 'Konsumen III: 10% × 500 = 50', 1, 34], [u(47), 'hanya 0,1% energi produsen', 0, 30]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(49), 'Konsumen III = empat langkah', 'Tiga langkah · hitung panahnya', u(51)], [u(53), 'Semua piramida tak bisa terbalik', 'Hanya piramida energi yang selalu tegak', u(55)]] },
  ringkas: { items: () => [[u(59), 'Energi mengalir satu arah, hilang sebagai panas'], [u(60), 'Aturan 10% Lindeman: ± 10% naik ke tingkat berikutnya'], [u(61), 'Piramida energi selalu tegak'], [u(62), 'PPN = PPK − respirasi']] },
  scenes: { hero: sHero, hook: sHook, alir: sAlir, jaring: sJaring, trofik: sTrofik, lind: sLind, puncak: sPuncak, pira: sPira, prod: sProd },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('kerinci'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.5, sunEl: 36, sunAz: 110, fogNear: 34, fogFar: 120, exposure: 1.05 }); },
});
