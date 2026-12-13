// B04-01 · Konsep Dasar: Ekosistem sebagai Sistem · OSNGEO.id — Bab 4 (kit4): sawah tanpa ular, komponen biotik–abiotik (3-D lereng Merapi), produsen–konsumen–pengurai, tingkat organisasi, habitat vs relung, interaksi, efek berantai, peta materi Bab 4.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 344.8;
const ACC = '#2E7D5B', SEA = '#1F7FA8', RED = '#C8452B', SUN = '#E9A520', GRN = '#2F8A55', SOIL = '#7A5A3C', DARK = '#1C2A30', VIO = '#6A55C9';
let S = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26, align = 'center') => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; const x0 = align === 'center' ? x - w / 2 : x; ctx.fillStyle = col; rrect(ctx, x0, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x0 + w / 2, y + size * 0.3, fS(size, 700), '#fff', 'center'); return w; };
const curve = (ctx, x1, y1, cx, cy, x2, y2, col, p = 1, w = 6) => { const pts = []; for (let i = 0; i <= 30; i++) { const f = i / 30; pts.push([(1 - f) ** 2 * x1 + 2 * (1 - f) * f * cx + f * f * x2, (1 - f) ** 2 * y1 + 2 * (1 - f) * f * cy + f * f * y2]); } drawOn(ctx, pts, p, col, w); if (p >= 1) { const [ax, ay] = pts[28], [bx, by] = pts[30]; B.chainArrow(ctx, ax, ay, bx, by, col, w, 1); } return pts; };
// ---------------------------------------------------------------- hook: sawah tanpa ular
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0];
    headline(ctx, 'Sawah tanpa ular', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1640, h = 520; panel(ctx, x0, y0, w, h, { acc: ACC });
    ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#DCEAF2'); g.addColorStop(0.45, '#EEF3E6'); g.addColorStop(0.46, '#9DBB6A'); g.addColorStop(1, '#7FA04E'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = '#B7C7A0'; ctx.beginPath(); ctx.moveTo(x0, y0 + 240); ctx.lineTo(x0 + 300, y0 + 150); ctx.lineTo(x0 + 560, y0 + 240); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x0 + 900, y0 + 240); ctx.lineTo(x0 + 1240, y0 + 110); ctx.lineTo(x0 + 1600, y0 + 240); ctx.closePath(); ctx.fill();
    const tRat = u(3), tGone = u(1), kRat = clamp((t - tRat) / 4), eaten = clamp((t - tRat - 1.2) / 4);
    for (let i = 0; i < 22; i++) { const x = x0 + 60 + i * 72, y = y0 + 470 + (i % 2) * 14; const dead = hash01(i, 4) < eaten; if (dead) { ctx.save(); ctx.globalAlpha *= 0.6; ctx.strokeStyle = '#8E7A4A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y - 18); ctx.stroke(); ctx.restore(); } else B.rice(ctx, x, y, 120, t, 0.8, 2); }
    // snakes: present, then hunted
    [[x0 + 380, y0 + 400], [x0 + 860, y0 + 420], [x0 + 1320, y0 + 395]].forEach(([x, y], i) => { const gone = clamp((t - tGone - i * 0.35) / 0.8); if (gone >= 1) return; ctx.save(); ctx.globalAlpha *= 1 - gone; B.snake(ctx, x + Math.sin(t * 0.8 + i) * 20, y, 170, B.COL.snake, t + i, i % 2 ? -1 : 1); ctx.restore(); if (t > tGone + i * 0.35) { ctx.save(); ctx.globalAlpha *= 1 - clamp((t - tGone - 1.4) / 0.6); I.cross ? null : null; ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x - 50, y - 60); ctx.lineTo(x + 50, y + 20); ctx.moveTo(x + 50, y - 60); ctx.lineTo(x - 50, y + 20); ctx.stroke(); ctx.restore(); } });
    // rats multiply
    const nR = t < tRat ? 0 : Math.round(2 + 22 * kRat);
    for (let i = 0; i < nR; i++) { const sp = 40 + hash01(i, 2) * 60; const x = x0 + 40 + ((hash01(i, 7) * w + (t - tRat) * sp) % (w - 80)); const y = y0 + 360 + hash01(i, 9) * 150; B.rat(ctx, x, y, 62, B.COL.rat, t + i, 1); }
    ctx.restore();
    show(ctx, t, u(2), 1e9, () => pill(ctx, 'beberapa bulan kemudian…', x0 + 1400, y0 + 60, DARK, 24));
    // counters
    show(ctx, t, u(4), 1e9, () => { const C = [['ular', '↓', RED], ['tikus', '↑', RED], ['padi', '↓', RED]]; C.forEach(([s, ar, c], i) => pop(ctx, t, u(4) + i * 0.3, 260 + i * 360, 870, () => { panel(ctx, 140 + i * 360, 810, 330, 110, { acc: c }); text(ctx, s, 175 + i * 360, 882, fS(40, 700), D.fg); text(ctx, ar, 420 + i * 360, 885, fS(60, 700), c, 'center'); })); });
    show(ctx, t, u(5), 1e9, () => { panel(ctx, 1240, 810, 540, 110, { acc: ACC }); text(ctx, 'KITA BAHAS', 1270, 848, fM(18, 700), ACC); text(ctx, 'Ekosistem sebagai sistem', 1270, 898, fS(36, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- definition over Merapi foothills (3-D)
const SPOTS = [[110.446, -7.542, 'gunung · batuan', '#7A6A58', 0.25], [110.425, -7.60, 'hutan', GRN, 0.05], [110.395, -7.685, 'sawah', '#9A9A2A', 0.03], [110.47, -7.69, 'sungai · air', SEA, 0.03], [110.50, -7.62, 'permukiman', '#8A5A4A', 0.03]];
function sDef(ctx, t) {
  scene(ctx, t, 'def', () => { const a = SC.def[0], b = SC.def[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 110.44, -7.63, 0, lerp(30, 20, k), lerp(-150, -110, k), lerp(44, 32, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'EKOSISTEM · ECOSYSTEM', 'Makhluk hidup + lingkungannya');
    const P = SPOTS.map(([lo, la, s, c, up], i) => { const [x, y, ok] = scr(lo, la, up); return { x, y, ok, s, c, i }; });
    show(ctx, t, u(9), 1e9, () => { const k2 = clamp((t - u(9)) / 2); ctx.save(); ctx.globalAlpha *= 0.85; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const p = P[i], q = P[j]; if (!p.ok || !q.ok) continue; drawOn(ctx, [[p.x, p.y], [q.x, q.y]], k2, 'rgba(255,255,255,0.8)', 3, [8, 8]); if (k2 >= 1) flow(ctx, [[p.x, p.y], [q.x, q.y]], t + i + j, '#FFFFFF', { n: 2, speed: 0.25, r: 5 }); } ctx.restore(); });
    P.forEach((p, i) => { if (p.ok) show(ctx, t, a + 1 + i * 0.4, 1e9, () => tag(ctx, p.s, p.x, p.y, p.c, { size: 20, align: 'center' })); });
    show(ctx, t, u(9), 1e9, () => { const x0 = W - 640, y0 = 700; panel(ctx, x0, y0, 580, 250, { acc: ACC }); text(ctx, 'KATA KUNCI', x0 + 30, y0 + 46, fM(18, 700), ACC); text(ctx, 'interaksi', x0 + 30, y0 + 130, fS(64, 700), D.fg); show(ctx, t, u(10), 1e9, () => text(ctx, 'komponen saling memengaruhi', x0 + 30, y0 + 200, fS(28, 600), D.muted)); });
  }, { bg: false });
}
// ---------------------------------------------------------------- abiotik vs biotik
function sKomp(ctx, t) {
  scene(ctx, t, 'komp', () => { const a = SC.komp[0];
    headline(ctx, 'Dua komponen', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(12), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 760, 680, { acc: SOIL }); text(ctx, 'ABIOTIK · tak hidup', x0 + 30, y0 + 50, fM(22, 700), SOIL);
      const L = [['cahaya', (x, y) => R.sun(ctx, x, y, 90, SUN, t)], ['suhu', (x, y) => { ctx.fillStyle = RED; rrect(ctx, x - 12, y - 50, 24, 80, 12); ctx.fill(); ctx.beginPath(); ctx.arc(x, y + 34, 22, 0, 7); ctx.fill(); }], ['air', (x, y) => I.drop(ctx, x, y, 80, SEA)], ['udara', (x, y) => { ctx.strokeStyle = '#8FA7B5'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(x - 50, y - 30 + j * 26); ctx.bezierCurveTo(x - 10, y - 50 + j * 26 + Math.sin(t * 2 + j) * 8, x + 10, y - 10 + j * 26, x + 50, y - 30 + j * 26); ctx.stroke(); } }], ['tanah', (x, y) => { ctx.fillStyle = SOIL; rrect(ctx, x - 60, y - 20, 120, 60, 8); ctx.fill(); ctx.fillStyle = '#5A3E28'; for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.arc(x - 40 + j * 16, y + (j % 2) * 16, 5, 0, 7); ctx.fill(); } }], ['mineral', (x, y) => R.ore(ctx, x, y, 80)]];
      L.forEach(([s, f], i) => { const cx = x0 + 140 + (i % 3) * 240, cy = y0 + 230 + Math.floor(i / 3) * 260; pop(ctx, t, tw(s, u(12)) - 0.1, cx, cy, () => { f(cx, cy - 10); text(ctx, s, cx, cy + 100, fS(30, 700), D.fg, 'center'); }); }); });
    show(ctx, t, u(13), 1e9, () => { const x0 = 1020, y0 = 260; panel(ctx, x0, y0, 760, 680, { acc: GRN }); text(ctx, 'BIOTIK · makhluk hidup', x0 + 30, y0 + 50, fM(22, 700), GRN);
      const L = [['tumbuhan', (x, y) => B.bigTree(ctx, x, y + 60, 160)], ['hewan', (x, y) => B.deer(ctx, x, y + 60, 160, t * 0.3)], ['manusia', (x, y) => I.person(ctx, x, y + 50, 120, DARK)], ['jamur', (x, y) => B.mushroom(ctx, x, y + 50, 120)], ['bakteri', (x, y) => B.bacteria(ctx, x, y, 140, t)], ['alga', (x, y) => B.plankton(ctx, x, y, 140, t, '#3E8B4E')]];
      L.forEach(([s, f], i) => { const cx = x0 + 140 + (i % 3) * 240, cy = y0 + 230 + Math.floor(i / 3) * 260; pop(ctx, t, u(13) + 0.3 + i * 0.25, cx, cy, () => { f(cx, cy - 10); text(ctx, s, cx, cy + 100, fS(30, 700), D.fg, 'center'); }); }); });
    show(ctx, t, u(13) + 1.5, 1e9, () => { ctx.save(); ctx.translate(960, 600); ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; const r = t * 1.5; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(0, 0, 30, r + k * Math.PI, r + k * Math.PI + 2.2); ctx.stroke(); } ctx.restore(); text(ctx, 'interaksi', 960, 690, fM(20, 700), ACC, 'center'); });
  });
}
// ---------------------------------------------------------------- produsen → konsumen → pengurai → hara
function sPeran(ctx, t) {
  scene(ctx, t, 'peran', () => { const a = SC.peran[0];
    headline(ctx, 'Tiga peran makhluk hidup', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 700, {});
    const Pp = [470, 520], Kp = [1260, 520], Dp = [865, 830];
    show(ctx, t, u(15), 1e9, () => { R.sun(ctx, 240, 340, 70, SUN, t); B.chainArrow(ctx, 290, 370, Pp[0] - 140, Pp[1] - 90, SUN, 5, clamp((t - u(15)) / 1)); B.bigTree(ctx, Pp[0] - 60, Pp[1] + 80, 200); B.rice(ctx, Pp[0] + 90, Pp[1] + 80, 150, t, 0.2, 3);
      text(ctx, 'PRODUSEN', Pp[0], Pp[1] + 130, fS(34, 700), GRN, 'center'); text(ctx, 'fotosintesis', Pp[0], Pp[1] + 170, fM(20, 700), D.muted, 'center'); });
    show(ctx, t, u(16), 1e9, () => { curve(ctx, Pp[0] + 170, Pp[1] - 40, 865, 330, Kp[0] - 190, Kp[1] - 40, SUN, clamp((t - u(16)) / 1)); text(ctx, 'makanan · energi', 865, 360, fM(20, 700), '#B07A10', 'center');
      text(ctx, 'KONSUMEN', Kp[0], Kp[1] + 130, fS(34, 700), RED, 'center');
      const C = [['herbivor', tw('herbivor', u(17)), (x, y) => B.deer(ctx, x, y, 110, t * 0.5)], ['karnivor', tw('karnivor', u(17)), (x, y) => B.tiger(ctx, x, y, 120, t * 0.5)], ['omnivor', tw('omnivor', u(17)), (x, y) => I.person(ctx, x, y - 6, 90, DARK)]];
      C.forEach(([s, t0, f], i) => { const cx = Kp[0] - 200 + i * 200, cy = Kp[1] + 40; if (t < t0 - 0.1) { if (i === 0) B.rat(ctx, Kp[0], Kp[1] + 40, 120, B.COL.rat, t); return; } pop(ctx, t, t0 - 0.1, cx, cy - 40, () => { f(cx, cy); pill(ctx, s, cx, cy - 130, RED, 18); }); }); });
    show(ctx, t, u(18), 1e9, () => { const k = clamp((t - u(18)) / 1); curve(ctx, Pp[0] + 40, Pp[1] + 190, 560, 820, Dp[0] - 130, Dp[1], '#8E7A5A', k, 5); curve(ctx, Kp[0] - 40, Kp[1] + 190, 1170, 820, Dp[0] + 130, Dp[1], '#8E7A5A', k, 5);
      text(ctx, 'sisa · bangkai · serasah', 865, 700, fM(20, 700), '#8E7A5A', 'center');
      B.mushroom(ctx, Dp[0] - 40, Dp[1] + 30, 90); B.mushroom(ctx, Dp[0] + 20, Dp[1] + 30, 60, '#B88A5A'); B.bacteria(ctx, Dp[0] + 80, Dp[1], 90, t); text(ctx, 'PENGURAI', Dp[0], Dp[1] + 90, fS(34, 700), VIO, 'center'); });
    show(ctx, t, tw('hara', u(18)), 1e9, () => { const k = clamp((t - tw('hara', u(18))) / 1.2); const pts = curve(ctx, Dp[0] - 160, Dp[1] + 60, 220, 930, Pp[0] - 160, Pp[1] + 150, GRN, k, 7); text(ctx, 'hara kembali ke tanah', 300, 920, fM(20, 700), GRN);
      if (k >= 1 && t < u(19)) flow(ctx, pts, t, GRN, { n: 6, speed: 0.4, r: 7 });
      if (t > u(19)) { const q = clamp((t - u(19)) / 0.6); ctx.save(); ctx.globalAlpha *= q; ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(250, 780); ctx.lineTo(350, 880); ctx.moveTo(350, 780); ctx.lineTo(250, 880); ctx.stroke(); ctx.restore();
        const n = Math.round(14 * clamp((t - u(19)) / 3)); for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? '#9A7A4A' : '#7A6A3A'; ctx.beginPath(); ctx.ellipse(Dp[0] - 260 + hash01(i, 3) * 120, Dp[1] - 60 - hash01(i, 5) * 50, 22, 9, hash01(i, 8) * 3, 0, 7); ctx.fill(); } } });
    show(ctx, t, u(20), 1e9, () => pill(ctx, 'kunci siklus materi', 1480, 900, VIO, 28));
  });
}
// ---------------------------------------------------------------- levels of organisation
const LV = [['individu', 'individual'], ['populasi', 'population'], ['komunitas', 'community'], ['ekosistem', 'ecosystem'], ['bioma', 'biome'], ['biosfer', 'biosphere']];
function sTingkat(ctx, t) {
  scene(ctx, t, 'tingkat', () => { const a = SC.tingkat[0];
    headline(ctx, 'Tingkatan organisasi', 140, 150, 60, D.fg, t, a + 0.1);
    const T0 = [u(22), u(23), u(24), u(25), u(26), u(27)]; let lv = -1; T0.forEach((x, i) => { if (t >= x - 0.1) lv = i; });
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1000, 700, {}); const cx = 640, cy = 620;
    ctx.save(); rrect(ctx, x0, y0, 1000, 700, 10); ctx.clip();
    const glob = lv >= 5 ? E.inOutCubic(clamp((t - T0[5]) / 1.2)) : 0;
    if (glob < 1) { ctx.save(); ctx.globalAlpha *= 1 - glob; const z = 1 - glob * 0.7; ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
      if (lv >= 4) { const k = pe(t, T0[4], 0.8); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = '#DDEBD8'; ctx.fillRect(x0, y0, 1000, 700); for (let i = 0; i < 26; i++) { const ang = i / 26 * Math.PI * 2; B.bigTree(ctx, cx + Math.cos(ang) * 420, cy + Math.sin(ang) * 300 + 40, 90 + hash01(i) * 40, '#2F7A45'); } text(ctx, 'hutan hujan tropis', cx, y0 + 60, fS(30, 700), GRN, 'center'); ctx.restore(); }
      if (lv >= 3) { const k = pe(t, T0[3], 0.8); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = '#EAF1F5'; ctx.beginPath(); ctx.arc(cx, cy, 330, 0, 7); ctx.fill(); R.sun(ctx, cx + 220, cy - 220, 60, SUN, t); I.drop(ctx, cx - 250, cy - 170, 50, SEA); ctx.fillStyle = SOIL; ctx.fillRect(cx - 330, cy + 210, 660, 40); text(ctx, '+ abiotik', cx + 160, cy + 290, fM(22, 700), SOIL, 'center'); ctx.restore(); }
      [[2, 260, '#F3EFE0'], [1, 175, '#F7F3E8'], [0, 85, '#FFFFFF']].forEach(([i, r, c]) => { if (lv >= i) { const k = pe(t, T0[i], 0.6); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r * (0.6 + 0.4 * k), 0, 7); ctx.fill(); ctx.strokeStyle = [ACC, SEA, SUN][i]; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.restore(); } });
      if (lv >= 2) { const k = pe(t, T0[2], 0.6); ctx.save(); ctx.globalAlpha *= k; B.tiger(ctx, cx + 170, cy + 120, 110, t * 0.4, -1); B.bigTree(ctx, cx - 200, cy + 110, 120); B.eagle(ctx, cx + 60, cy - 200, 110, t * 0.6); B.grass(ctx, cx - 60, cy + 210, 60, t); ctx.restore(); }
      if (lv >= 1) { [[-110, 20], [110, 30], [-60, -110], [70, -100]].forEach(([dx, dy], i) => pop(ctx, t, T0[1] + i * 0.12, cx + dx, cy + dy, () => B.deer(ctx, cx + dx + 30, cy + dy + 40, 80, t * 0.4, i % 2 ? -1 : 1))); }
      if (lv >= 0) pop(ctx, t, T0[0], cx, cy, () => B.deer(ctx, cx + 40, cy + 50, 110, t * 0.4));
      ctx.restore(); }
    if (glob > 0) { ctx.save(); ctx.globalAlpha *= glob; const r = 260; const g = ctx.createRadialGradient(cx - 80, cy - 90, 40, cx, cy, r); g.addColorStop(0, '#5FA8D3'); g.addColorStop(1, '#1F5F8A'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.fillStyle = '#5E9A52'; [[-90, -80, 110, 70], [80, 40, 90, 120], [-40, 120, 70, 50], [130, -120, 60, 40]].forEach(([dx, dy, rx, ry]) => { ctx.beginPath(); ctx.ellipse(cx + dx + Math.sin(t * 0.2) * 20, cy + dy, rx, ry, 0.4, 0, 7); ctx.fill(); }); ctx.restore();
      ctx.strokeStyle = 'rgba(120,190,230,0.6)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, 7); ctx.stroke(); text(ctx, 'semua bagian bumi yang dihuni', cx, y0 + 670, fS(26, 600), D.muted, 'center'); ctx.restore(); }
    ctx.restore();
    LV.forEach(([s, en], i) => { const y = y0 + i * 117; const on = lv === i, done = lv > i; show(ctx, t, T0[i] - 0.1, 1e9, () => { panel(ctx, 1180, y, 600, 100, { acc: on ? ACC : null, stroke: on ? ACC : null }); text(ctx, String(i + 1).padStart(2, '0'), 1210, y + 62, fM(28, 700), on ? ACC : D.dim); text(ctx, s, 1280, y + 58, fS(36, 700), done ? D.muted : D.fg); text(ctx, en, 1750, y + 60, fF(26), ACC, 'right'); if (i < 5) { ctx.fillStyle = D.line2; ctx.fillRect(1238, y + 100, 4, 17); } }); });
  });
}
// ---------------------------------------------------------------- habitat vs niche
function sNiche(ctx, t) {
  scene(ctx, t, 'niche', () => { const a = SC.niche[0];
    headline(ctx, 'Habitat vs relung', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(29), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 800, 230, { acc: SEA }); text(ctx, 'HABITAT · habitat', x0 + 30, y0 + 48, fM(20, 700), SEA); text(ctx, 'tempat hidup', x0 + 30, y0 + 120, fS(48, 700), D.fg); text(ctx, '= alamat rumah', x0 + 30, y0 + 180, fS(32, 600), D.muted);
      ctx.save(); ctx.translate(x0 + 680, y0 + 130); ctx.fillStyle = SEA; ctx.beginPath(); ctx.arc(0, -30, 42, Math.PI, 0); ctx.lineTo(0, 50); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -30, 16, 0, 7); ctx.fill(); ctx.restore(); });
    show(ctx, t, u(30), 1e9, () => { const x0 = 980, y0 = 260; panel(ctx, x0, y0, 800, 230, { acc: ACC }); text(ctx, 'RELUNG · niche', x0 + 30, y0 + 48, fM(20, 700), ACC); text(ctx, 'peran & cara hidup', x0 + 30, y0 + 120, fS(48, 700), D.fg); text(ctx, '= pekerjaan', x0 + 30, y0 + 180, fS(32, 600), D.muted);
      ctx.save(); ctx.translate(x0 + 690, y0 + 130); ctx.fillStyle = ACC; rrect(ctx, -50, -30, 100, 70, 10); ctx.fill(); ctx.strokeStyle = ACC; ctx.lineWidth = 8; rrect(ctx, -22, -52, 44, 30, 8); ctx.stroke(); ctx.restore(); });
    show(ctx, t, u(31), 1e9, () => { const x0 = 140, y0 = 530, w = 1640, h = 420; ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip();
      const sp = E.inOutCubic(clamp((t - u(31)) / 1)); ctx.fillStyle = '#1E2A44'; ctx.fillRect(x0, y0, w / 2, h); ctx.fillStyle = '#E4EEF4'; ctx.fillRect(x0 + w / 2, y0, w / 2, h);
      for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x0 + hash01(i, 3) * w / 2, y0 + hash01(i, 5) * 200, 3, 3); }
      ctx.fillStyle = '#F4F1DA'; ctx.beginPath(); ctx.arc(x0 + 120, y0 + 90, 40, 0, 7); ctx.fill(); ctx.fillStyle = '#1E2A44'; ctx.beginPath(); ctx.arc(x0 + 140, y0 + 80, 36, 0, 7); ctx.fill(); R.sun(ctx, x0 + w - 130, y0 + 90, 60, SUN, t);
      ctx.fillStyle = '#3A5A3A'; ctx.fillRect(x0, y0 + h - 50, w / 2, 50); ctx.fillStyle = '#7FA04E'; ctx.fillRect(x0 + w / 2, y0 + h - 50, w / 2, 50);
      B.bigTree(ctx, x0 + w / 2, y0 + h - 40, 320, '#2F6A40');
      B.owl(ctx, x0 + w / 2 - 230, y0 + 250, 120); B.eagle(ctx, x0 + w / 2 + 300 + Math.sin(t) * 40, y0 + 150, 200, t * 0.8);
      const rx = x0 + 300 + (t * 60) % 400; B.rat(ctx, rx, y0 + h - 50, 60, '#5A4E44', t); B.snake(ctx, x0 + w - 340, y0 + h - 52, 150, B.COL.snake, t);
      ctx.restore(); ctx.save(); ctx.globalAlpha *= sp; pill(ctx, 'burung hantu · berburu malam', x0 + w / 4, y0 + h - 90, DARK, 24); pill(ctx, 'elang · berburu siang', x0 + w * 3 / 4, y0 + h - 90, '#B07A10', 24); pill(ctx, 'habitat sama · relung beda', x0 + w / 2, y0 + 50, ACC, 26); ctx.restore(); });
  });
}
// ---------------------------------------------------------------- interactions
function sInter(ctx, t) {
  scene(ctx, t, 'inter', () => { const a = SC.inter[0];
    headline(ctx, 'Interaksi antarorganisme', 140, 150, 60, D.fg, t, a + 0.1);
    const card = (i, t0, title, en, sign, col, art) => { const cx = 140 + (i % 3) * 553, cy = 260 + Math.floor(i / 3) * 360; pop(ctx, t, t0 - 0.1, cx + 260, cy + 170, () => { panel(ctx, cx, cy, 520, 330, { acc: col }); text(ctx, title, cx + 30, cy + 56, fS(36, 700), D.fg); text(ctx, en, cx + 30, cy + 94, fF(26), col); if (sign) { ctx.font = fM(30, 700); text(ctx, sign, cx + 490, cy + 60, fM(30, 700), col, 'right'); } art(cx, cy); }); };
    card(0, u(33), 'Predasi', 'predation', '+ / −', RED, (x, y) => { B.snake(ctx, x + 200, y + 270, 220, B.COL.snake, t); B.rat(ctx, x + 400 - (t % 2) * 10, y + 280, 90, B.COL.rat, t); });
    card(1, u(34), 'Kompetisi', 'competition', '− / −', SUN, (x, y) => { B.deer(ctx, x + 150, y + 300, 130, t * 0.3, 1); B.deer(ctx, x + 380, y + 300, 130, t * 0.3, -1); B.grass(ctx, x + 262, y + 300, 70, t); });
    card(2, u(35), 'Simbiosis', 'symbiosis', '', VIO, (x, y) => { text(ctx, 'hidup bersama,', x + 30, y + 190, fS(32, 600), D.fg); text(ctx, 'hubungan erat', x + 30, y + 236, fS(32, 600), D.fg); });
    card(3, u(36), 'Mutualisme', 'mutualism', '+ / +', GRN, (x, y) => { B.flower(ctx, x + 200, y + 310, 220); B.bee(ctx, x + 330 + Math.sin(t * 2) * 30, y + 200 + Math.cos(t * 3) * 14, 90, t); });
    card(4, u(37), 'Komensalisme', 'commensalism', '+ / 0', SEA, (x, y) => { ctx.fillStyle = '#6E4A2E'; ctx.fillRect(x + 220, y + 120, 50, 200); B.flower(ctx, x + 300, y + 230, 110, '#C46BD0'); B.flower(ctx, x + 320, y + 260, 90, '#C46BD0'); tag(ctx, 'anggrek', x + 340, y + 160, '#9A4AA8', { size: 18 }); });
    card(5, u(38), 'Parasitisme', 'parasitism', '+ / −', RED, (x, y) => { B.bigTree(ctx, x + 260, y + 320, 220, '#4F8A4E'); ctx.fillStyle = '#B5A24A'; [[200, 190], [230, 175], [215, 205]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 26, 12, 0.5, 0, 7); ctx.fill(); }); tag(ctx, 'benalu', x + 100, y + 150, '#8A7A2A', { size: 18 }); });
  });
}
// ---------------------------------------------------------------- disturbance cascades
const CH = [['padi', 'produsen', (ctx, x, y, t) => B.rice(ctx, x, y, 130, t, 0.8, 3)], ['tikus', 'konsumen I', (ctx, x, y, t) => B.rat(ctx, x, y, 110, B.COL.rat, t)], ['ular', 'konsumen II', (ctx, x, y, t) => B.snake(ctx, x, y, 160, B.COL.snake, t)], ['elang', 'konsumen III', (ctx, x, y, t) => B.eagle(ctx, x, y - 60, 150, t * 0.6)]];
function sRambat(ctx, t) {
  scene(ctx, t, 'rambat', () => { const a = SC.rambat[0];
    headline(ctx, 'Gangguan merambat', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 700, {});
    const tx = u(41); const kill = clamp((t - tx) / 0.8), boom = clamp((t - tw('meledak,', tx)) / 1.5), crash = clamp((t - tw('habis.', tx) + 0.6) / 1.5);
    const V = [lerp(1, 0.25, crash), lerp(0.6, 1, boom), lerp(0.35, 0, kill), lerp(0.2, 0.12, boom)];
    CH.forEach(([s, r, f], i) => { const cx = 330 + i * 420, cy = 540; pop(ctx, t, a + 0.3 + i * 0.3, cx, cy, () => { ctx.save(); if (i === 2) ctx.globalAlpha *= 1 - 0.7 * kill; f(ctx, cx, cy, t); ctx.restore(); text(ctx, s, cx, cy + 70, fS(36, 700), D.fg, 'center'); text(ctx, r, cx, cy + 106, fM(18, 700), D.muted, 'center');
      const bh = 220 * V[i]; ctx.fillStyle = '#E4E0D6'; ctx.fillRect(cx - 50, 700, 100, 220); ctx.fillStyle = i === 2 ? RED : i === 1 && boom > 0 ? RED : i === 0 && crash > 0 ? SUN : ACC; ctx.fillRect(cx - 50, 920 - bh, 100, bh); });
      if (i < 3) B.chainArrow(ctx, cx + 90, cy - 40, cx + 300, cy - 40, D.line2, 5, clamp((t - a - 0.6 - i * 0.3) / 0.6)); });
    if (kill > 0) { ctx.save(); ctx.globalAlpha *= kill; ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(1090 - 80, 460); ctx.lineTo(1090 + 80, 600); ctx.moveTo(1090 + 80, 460); ctx.lineTo(1090 - 80, 600); ctx.stroke(); ctx.restore(); }
    show(ctx, t, tw('meledak,', tx), 1e9, () => pill(ctx, 'meledak ↑', 750, 360, RED, 26)); show(ctx, t, tw('habis.', tx) - 0.4, 1e9, () => pill(ctx, 'habis ↓', 330, 360, RED, 26));
    show(ctx, t, u(39), 1e9, () => text(ctx, 'semua komponen saling terhubung', 960, 320, fM(22, 700), ACC, 'center'));
  });
}
// ---------------------------------------------------------------- OSN map of chapter 4
function sPeta(ctx, t) {
  scene(ctx, t, 'peta', () => { const a = SC.peta[0];
    headline(ctx, 'Peta materi Bab 4 di OSN', 140, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(61), 1e9, () => { const x0 = 140, y0 = 260; panel(ctx, x0, y0, 1640, 250, { acc: RED }); text(ctx, 'PALING SERING · pencemaran', x0 + 30, y0 + 50, fM(22, 700), RED);
      const C = [['ppm', 'ppm'], ['BOD & DO', 'BOD'], ['ISPU', 'indeks'], ['biomagnifikasi', 'biomagnifikasi,'], ['fitoremediasi', 'fitoremediasi.']]; let x = x0 + 40;
      C.forEach(([s, w]) => { const t0 = tw(w, u(62)); ctx.font = fS(32, 700); const ww = ctx.measureText(s).width + 46; pop(ctx, t, t0 - 0.1, x + ww / 2, y0 + 160, () => { ctx.fillStyle = RED; rrect(ctx, x, y0 + 120, ww, 76, 38); ctx.fill(); text(ctx, s, x + ww / 2, y0 + 170, fS(32, 700), '#fff', 'center'); }); x += ww + 24; });
      ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * Math.abs(Math.sin(t * 2)); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x0 + 1590, y0 + 44, 10, 0, 7); ctx.fill(); ctx.restore(); });
    show(ctx, t, u(63), 1e9, () => { const x0 = 140, y0 = 540; panel(ctx, x0, y0, 1640, 300, { acc: SUN }); text(ctx, 'JUGA SERING', x0 + 30, y0 + 50, fM(22, 700), '#B07A10');
      const C = [['aliran energi · 10%', 'aliran', 'B04-02'], ['siklus biogeokimia', 'siklus', 'B04-03'], ['bioma', 'bioma,', 'B04-04'], ['Gersmehl & Peltier', 'Gersmehl', 'B04-05'], ['ekosistem pesisir', 'pesisir,', 'B04-10'], ['perubahan global', 'global,', 'B04-11'], ['penduduk & lingkungan', 'penduduk', 'B04-12']];
      C.forEach(([s, w, c], i) => { const t0 = tw(w, u(64)); const cx = x0 + 40 + (i % 4) * 400, cy = y0 + 90 + Math.floor(i / 4) * 100; pop(ctx, t, t0 - 0.1, cx + 180, cy + 35, () => { ctx.fillStyle = '#FBF3E0'; rrect(ctx, cx, cy, 380, 80, 12); ctx.fill(); ctx.strokeStyle = SUN; ctx.lineWidth = 2; ctx.stroke(); text(ctx, s, cx + 20, cy + 50, fS(26, 700), D.fg); text(ctx, c, cx + 365, cy + 50, fM(16, 700), '#B07A10', 'right'); }); }); });
    show(ctx, t, u(65), 1e9, () => { const x0 = 140, y0 = 870; ctx.fillStyle = DARK; rrect(ctx, x0, y0, 1640, 84, 42); ctx.fill(); const k = clamp((t - u(65)) / 2); for (let i = 0; i < 12; i++) { const x = x0 + 120 + i * 128; ctx.fillStyle = i / 11 <= k ? ACC : '#4A5A60'; ctx.beginPath(); ctx.arc(x, y0 + 42, 16, 0, 7); ctx.fill(); text(ctx, String(i + 1).padStart(2, '0'), x, y0 + 50, fM(14, 700), '#fff', 'center'); if (i < 11) { ctx.fillStyle = '#4A5A60'; ctx.fillRect(x + 18, y0 + 40, 92, 4); } } text(ctx, 'jalur belajar Bab 4', x0 + 1620, y0 - 14, fM(18, 700), ACC, 'right'); });
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[110.44, -7.60, 24, -140, 34], [110.43, -7.62, 20, -165, 30], [110.45, -7.60, 28, -110, 40]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-01', title: 'Ekosistem sebagai Sistem', sub: 'biotik–abiotik · produsen–konsumen–pengurai · tingkatan · relung · interaksi', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 1 · Ekosistem', next: 'Aliran Energi dan Aturan 10%',
  gl: (t) => ['def'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['def', 7], ['komp', 11], ['peran', 14], ['tingkat', 21], ['niche', 28], ['inter', 32], ['rambat', 39], ['soal', 42], ['jebakan', 52], ['peta', 60], ['ringkas', 66], ['outro', 72]],
  TERMS: [['Ekosistem', 'ecosystem', '', 8], ['Abiotik', 'abiotic', '', 12], ['Biotik', 'biotic', '', 13], ['Produsen', 'producer', '', 15], ['Konsumen', 'consumer', '', 16], ['Pengurai', 'decomposer', '', 18], ['Relung', 'ecological niche', '', 30], ['Simbiosis', 'symbiosis', '', 35]],
  soal: {
    q: 'Dalam ekosistem sawah terdapat rantai makanan padi → tikus → ular → elang. Jika ular diburu habis, yang paling mungkin terjadi dalam jangka pendek adalah …',
    opts: ['tikus turun, padi naik', 'tikus naik, padi turun', 'elang naik, tikus turun', 'padi dan tikus sama-sama turun', 'tidak ada perubahan'], ans: 1, optFs: 28,
    ansT: () => u(51),
    steps: () => [[u(47), 'Mangsa ular = tikus → tikus naik', 0, 32], [u(48), 'Tikus makan padi → padi turun', 0, 32], [u(49), 'Elang kehilangan makanan → bisa turun', 0, 32], [u(51), 'Tikus naik, padi turun', 1, 34]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(53), 'Pengurai = konsumen biasa', 'Pengurai mengembalikan hara · semua tingkat', u(55)], [u(56), 'Habitat = relung', 'Habitat = tempat · relung = peran', u(58)]] },
  ringkas: { items: () => [[u(67), 'Ekosistem = biotik + abiotik yang berinteraksi'], [u(68), 'Biotik: produsen, konsumen, pengurai'], [u(69), 'Individu → populasi → komunitas → ekosistem → bioma → biosfer'], [u(70), 'Habitat = tempat · relung = peran']] },
  scenes: { hero: sHero, hook: sHook, def: sDef, komp: sKomp, peran: sPeran, tingkat: sTingkat, niche: sNiche, inter: sInter, rambat: sRambat, peta: sPeta },
  async init() { await G3.initGL({ exposure: 0.8 });
    const Sd = await EA.loadEarth('merapi'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.5, sunEl: 34, sunAz: 110, fogNear: 30, fogFar: 110, exposure: 1.0 }); },
});
