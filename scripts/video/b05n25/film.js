// B05-25 · Pembentukan Tanah dan Jenis Tanah Indonesia · OSNGEO.id — Bab 5 (kit4): Dataran Tinggi Dieng 3-D (citra satelit) dan hutan Kalimantan yang dibuka; gumpalan tanah yang diperbesar dan donat komposisinya; lima faktor pembentuk tanah (CLORPT) yang masing-masing dihidupkan; lubang galian yang membuka horizon O–A–E–B–C–R dengan butir liat yang tercuci dari E ke B; tiga tabung tekstur yang diguyur air; peta Indonesia dengan pin jenis tanah; siklus hara hutan hujan yang putus saat ditebang.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 318.4;
const ACC = '#7A5230', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', PUR = '#6A4FB0', WAT = '#4F95C9', SUN = '#E9A520', LEAF = '#3F7A3E';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let SD = null, W50 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function hl(ctx, t, t0, s, en, y = 150) { headline(ctx, s, 120, y, 58, D.fg, t, t0); if (!en) return; ctx.save(); ctx.font = fS(58, 700); const w = ctx.measureText(s).width; ctx.restore(); show(ctx, t, t0 + 0.4, 1e9, () => text(ctx, en, 120 + w + 22, y, fF(36), PUR)); }
function poly(ctx, pts, col, st = null, lw = 2) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); if (st) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.stroke(); } }
function line(ctx, pts, col, w = 3) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); }
function rain(ctx, t, k = 1, x0 = 0, y0 = 0, w = W, h = H, n = 120) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = `rgba(79,149,201,${0.6 * k})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < n; i++) { const ph = (t * (1.1 + rnd(i) * 0.6) + rnd(i + 7)) % 1; const x = x0 + rnd(i + 3) * w, y = y0 + ph * h; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 20); } ctx.stroke(); ctx.restore(); }
function treeC(ctx, x, y, s, col = LEAF) { ctx.fillStyle = '#6B4E2E'; ctx.fillRect(x - s * 0.08, y - s * 0.9, s * 0.16, s * 0.9); ctx.fillStyle = col; [[0, -1.25, 0.5], [-0.32, -1.0, 0.36], [0.32, -1.0, 0.36]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(x + a * s, y + b * s, r * s, 0, 7); ctx.fill(); }); }
// ---------------------------------------------------------------- hook
function forestInset(ctx, t, x, y, w, h, cut) { ctx.save(); rrect(ctx, x, y, w, h, 10); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#CFE3EF'); g.addColorStop(1, '#EAF1F5'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const gy = y + h * 0.72; ctx.fillStyle = lerp(0, 1, cut) > 0.5 ? '#B8573A' : '#6B4E2E'; ctx.fillStyle = cut > 0 ? `rgb(${Math.round(lerp(107, 190, cut))},${Math.round(lerp(78, 92, cut))},${Math.round(lerp(46, 58, cut))})` : '#6B4E2E'; ctx.fillRect(x, gy, w, h - (gy - y));
  for (let i = 0; i < 14; i++) { const tx = x + 20 + i * (w - 40) / 13, gone = cut > (i + 1) / 15; if (gone) { ctx.fillStyle = '#6B4E2E'; ctx.fillRect(tx - 7, gy - 12, 14, 12); continue; } treeC(ctx, tx, gy, 70 + rnd(i) * 30, ['#2F6B35', LEAF, '#4E8A44'][i % 3]); }
  if (cut > 0.9) rain(ctx, t, 1, x, y, w, gy - y, 40); ctx.restore(); text(ctx, 'Kalimantan · hutan hujan', x + 16, y + 34, fM(18, 700), DARK); }
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SD, 109.905, -7.205, 0, lerp(15, 9.5, k), lerp(20, 2, k), lerp(46, 30, k)); G3.renderSet(ctx, SD, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DATARAN TINGGI DIENG · JAWA TENGAH', 'Tanah gembur dan hitam di lereng gunung api');
    show(ctx, t, a + 1, 1e9, () => { const P = scr(SD, 109.905, -7.205, 0.02); if (P[2] && P[1] > 120 && P[1] < H - 80) { dot(ctx, P[0], P[1], 11, ACC); tag(ctx, 'Dieng', P[0] + 18, P[1] - 18, ACC, { size: 20 }); } });
    show(ctx, t, u(0) + 3, 1e9, () => popAt(ctx, t, u(0) + 3, 330, 960, () => pill(ctx, 'sayur hampir sepanjang tahun', 0, 0, GRN, 26)));
    show(ctx, t, u(1), 1e9, () => { const cut = ease(clamp((t - u(1) - 3.5) / 3)); panel(ctx, 1290, 330, 560, 430, { acc: RED }); forestInset(ctx, t, 1300, 340, 540, 410, cut); });
    show(ctx, t, u(1) + 5, 1e9, () => popAt(ctx, t, u(1) + 5, 1570, 820, () => pill(ctx, 'dibuka → cepat tidak subur', 0, 0, RED, 24)));
    show(ctx, t, u(2), 1e9, () => popAt(ctx, t, u(2), 1570, 900, () => pill(ctx, 'hutan lebat, tanahnya miskin?', 0, 0, DARK, 26)));
  }, { bg: false });
}
// ---------------------------------------------------------------- composition
function clod(ctx, t, cx, cy, R, k) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.fillStyle = '#F4EEE4'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  for (let i = 0; i < 70; i++) { const x = cx - R + rnd(i) * 2 * R, y = cy - R + rnd(i + 11) * 2 * R, r = 18 + rnd(i + 5) * 30; ctx.fillStyle = ['#B48A5E', '#A77B52', '#C79C6C', '#9C7450'][i % 4]; ctx.beginPath(); for (let j = 0; j < 7; j++) { const an = j / 7 * 6.283 + rnd(i + j); const rr = r * (0.75 + 0.3 * rnd(i * 3 + j)); j ? ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : ctx.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); }
  const wk = clamp(k * 3 - 1); ctx.strokeStyle = `rgba(79,149,201,${0.8 * wk})`; ctx.lineWidth = 9; for (let i = 0; i < 26; i++) { const x = cx - R + rnd(i + 40) * 2 * R, y = cy - R + rnd(i + 60) * 2 * R; ctx.beginPath(); ctx.arc(x, y, 22 + rnd(i) * 10, rnd(i) * 6, rnd(i) * 6 + 2 + Math.sin(t * 2 + i) * 0.2); ctx.stroke(); }
  const ok = clamp(k * 3 - 0.4); ctx.fillStyle = `rgba(40,28,18,${0.9 * ok})`; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(cx - R + rnd(i + 90) * 2 * R, cy - R + rnd(i + 99) * 2 * R, 14, 6, rnd(i) * 3, 0, 7); ctx.fill(); }
  const ak = clamp(k * 3 - 1.6); for (let i = 0; i < 16; i++) { const x = cx - R + rnd(i + 140) * 2 * R, y = cy - R + rnd(i + 160) * 2 * R + Math.sin(t * 1.5 + i) * 3; ctx.fillStyle = `rgba(255,255,255,${0.95 * ak})`; ctx.beginPath(); ctx.arc(x, y, 10 + rnd(i) * 8, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(150,170,190,${ak})`; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore(); ctx.strokeStyle = DARK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); }
const COMP = [['mineral', 45, '#B48A5E'], ['bahan organik', 5, '#3A2A1C'], ['air', 25, WAT], ['udara', 25, '#C9D6E0']];
function donut(ctx, t, cx, cy, R, t0) { let a0 = -Math.PI / 2; COMP.forEach(([s, v, c], i) => { const k = pe(t, t0 + i * 1.4, 0.9); if (k <= 0) { a0 += v / 100 * 6.283; return; } const a1 = a0 + v / 100 * 6.283 * k; ctx.strokeStyle = c; ctx.lineWidth = 70; ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.stroke(); const am = (a0 + a0 + v / 100 * 6.283) / 2; ctx.save(); ctx.globalAlpha *= k; const lx = cx + Math.cos(am) * (R + 80), ly = cy + Math.sin(am) * (R + 80); text(ctx, `${v}%`, lx, ly, fS(34, 700), c === '#C9D6E0' ? '#7C93A6' : c, 'center'); text(ctx, s, lx, ly + 30, fM(18, 700), D.muted, 'center'); ctx.restore(); a0 += v / 100 * 6.283; }); }
function sKomposisi(ctx, t) {
  scene(ctx, t, 'komposisi', () => { const a = SC.komposisi[0];
    show(ctx, t, a + 0.3, 1e9, () => { const kz = pe(t, a + 0.3, 1.2); clod(ctx, t, 520, 600, 330 * kz, clamp((t - u(7)) / 6)); });
    show(ctx, t, u(6) + 2, 1e9, () => popAt(ctx, t, u(6) + 2, 520, 990, () => pill(ctx, 'hasil pelapukan + bahan organik', 0, 0, ACC, 24)));
    show(ctx, t, u(7), 1e9, () => donut(ctx, t, 1350, 600, 220, u(7) + 1.5));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Tanah', 'soil');
  });
}
// ---------------------------------------------------------------- five factors (CLORPT)
const FAC = [['Iklim', 'climate', SUN], ['Organisme', 'organisms', GRN], ['Relief', 'relief', BLU], ['Bahan induk', 'parent material', ACC], ['Waktu', 'time', PUR]];
function profileCol(ctx, x, y, w, depth, { org = 0.15 } = {}) { ctx.fillStyle = '#8F877A'; ctx.fillRect(x, y, w, 360); ctx.fillStyle = '#A9784E'; ctx.fillRect(x, y, w, depth); ctx.fillStyle = '#4A3424'; ctx.fillRect(x, y, w, depth * org); ctx.fillStyle = '#7FA05A'; ctx.fillRect(x, y - 8, w, 8); }
function facDiagram(ctx, t, idx, k) { const X0 = 100, X1 = 1820, Y0 = 300;
  if (idx === 0) { // climate
    [[420, 'tropis basah', 1, 260], [1000, 'gurun kering', 0, 70]].forEach(([cx, s, wet, d], i) => { ctx.save(); ctx.globalAlpha *= pe(t, u(12) + i * 0.6, 0.5); profileCol(ctx, cx - 160, 420, 320, 40 + (d - 40) * ease(clamp((t - u(12)) / 3)), { org: 0.12 }); if (wet) rain(ctx, t, 1, cx - 160, 300, 320, 110, 30); else { ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(cx + 100, 340, 34, 0, 7); ctx.fill(); } text(ctx, s, cx, 820, fS(26, 700), DARK, 'center'); ctx.restore(); });
    show(ctx, t, u(12) + 1.5, 1e9, () => popAt(ctx, t, u(12) + 1.5, 1450, 520, () => pill(ctx, 'mengatur pelapukan & pencucian', 0, 0, SUN, 24)));
  } else if (idx === 1) { // organisms
    profileCol(ctx, 300, 520, 900, 260, { org: clamp(0.08 + (t - u(13)) * 0.06, 0.08, 0.32) }); for (let i = 0; i < 6; i++) treeC(ctx, 360 + i * 160, 512, 80, ['#2F6B35', LEAF][i % 2]);
    for (let i = 0; i < 14; i++) { const ph = (t * 0.25 + rnd(i)) % 1; ctx.save(); ctx.translate(320 + rnd(i + 3) * 860, 340 + ph * 180); ctx.rotate(t * 2 + i); ctx.fillStyle = ['#C9A43A', '#A86A2E', '#7FA05A'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 10, 5, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = '#C97A7A'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x0 = 420 + i * 280 + Math.sin(t + i) * 30, y0 = 600 + i * 30; ctx.beginPath(); for (let j = 0; j < 10; j++) { const x = x0 + j * 8, y = y0 + Math.sin(j * 0.9 + t * 4 + i) * 6; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    show(ctx, t, u(13) + 0.6, 1e9, () => popAt(ctx, t, u(13) + 0.6, 1450, 560, () => pill(ctx, 'menyumbang HUMUS', 0, 0, GRN, 26)));
  } else if (idx === 2) { // relief
    const S = [[120, 420], [420, 420], [860, 820], [1300, 820]]; const sy = (x) => x <= 420 ? 420 : x >= 860 ? 820 : lerp(420, 820, (x - 420) / 440); const th = (x) => x <= 420 ? 90 : x >= 860 ? 170 : 26;
    const top = [], bot = []; for (let x = 120; x <= 1300; x += 10) { top.push([x, sy(x)]); bot.push([x, sy(x) + th(x)]); } poly(ctx, [...top, [1300, 1010], [120, 1010]], '#8F877A'); poly(ctx, [...top, ...bot.reverse()], '#A9784E'); line(ctx, top, '#7FA05A', 8);
    for (let i = 0; i < 12; i++) { const ph = ((t * 0.3 + i / 12) % 1); const x = lerp(440, 860, ph); ctx.fillStyle = '#7A5230'; ctx.beginPath(); ctx.arc(x, sy(x) - 8, 6, 0, 7); ctx.fill(); }
    show(ctx, t, u(15), 1e9, () => { popAt(ctx, t, u(15), 640, 520, () => pill(ctx, 'lereng curam: TIPIS', 0, 0, RED, 24)); });
    show(ctx, t, u(15) + 2.2, 1e9, () => { popAt(ctx, t, u(15) + 2.2, 1080, 760, () => pill(ctx, 'lembah: TEBAL', 0, 0, GRN, 24)); });
  } else if (idx === 3) { // parent material
    [['abu vulkanik', '#3B3631', '#3E2F25', 'andosol hitam'], ['batu gamping', '#E6E0D2', '#A63A24', 'tanah merah'], ['granit', '#D9B9A0', '#D8C49A', 'tanah berpasir']].forEach(([r, rc, sc, s], i) => { const x = 260 + i * 380; ctx.save(); ctx.globalAlpha *= pe(t, u(16) + i * 0.5, 0.5); ctx.fillStyle = rc; rrect(ctx, x - 130, 560, 260, 180, 12); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; ctx.stroke(); text(ctx, r, x, 790, fS(24, 700), DARK, 'center'); arrow(ctx, x, 540, x, 470, DARK, 5, 14); ctx.fillStyle = sc; rrect(ctx, x - 130, 340, 260, 110, 12); ctx.fill(); text(ctx, s, x, 420, fS(22, 700), i < 2 ? '#fff' : DARK, 'center'); ctx.restore(); });
  } else { // time
    [['muda', 40], ['berkembang', 140], ['matang', 260]].forEach(([s, d], i) => { const x = 260 + i * 380; ctx.save(); ctx.globalAlpha *= pe(t, u(17) + i * 0.6, 0.5); profileCol(ctx, x - 120, 400, 240, d * ease(clamp((t - u(17) - i * 0.6) / 1.5)), { org: 0.18 }); text(ctx, s, x, 800, fS(26, 700), DARK, 'center'); ctx.restore(); }); arrow(ctx, 200, 860, 1200, 860, PUR, 6, 18, pe(t, u(17), 1.5)); text(ctx, 'waktu', 1220, 868, fF(28), PUR);
  }
}
function sFaktor(ctx, t) {
  scene(ctx, t, 'faktor', () => { const a = SC.faktor[0];
    const act = t >= u(17) ? 4 : t >= u(16) ? 3 : t >= u(14) ? 2 : t >= u(13) ? 1 : t >= u(12) ? 0 : -1;
    if (act < 0) { // pentagon of factors around a soil block
      const cx = 700, cy = 600; ctx.save(); ctx.globalAlpha *= pe(t, a + 0.3, 0.6); profileCol(ctx, cx - 110, cy - 70, 220, 120); ctx.restore();
      FAC.forEach(([s, en, c], i) => { const an = -Math.PI / 2 + i / 5 * 6.283, x = cx + Math.cos(an) * 300, y = cy + Math.sin(an) * 270; const t0 = u(9) + i * 1.15; show(ctx, t, t0, 1e9, () => { arrow(ctx, x - Math.cos(an) * 10, y - Math.sin(an) * 10, cx + Math.cos(an) * 150, cy + Math.sin(an) * 120, c, 5, 14, pe(t, t0, 0.6)); popAt(ctx, t, t0, x, y, () => pill(ctx, s, 0, 0, c, 26)); }); });
    } else { ctx.save(); ctx.globalAlpha *= pe(t, [u(12), u(13), u(14), u(16), u(17)][act], 0.4); facDiagram(ctx, t, act); ctx.restore(); }
    show(ctx, t, u(8) + 1, 1e9, () => { panel(ctx, 1380, 330, 470, 600, { acc: ACC }); text(ctx, 'FAKTOR PEMBENTUK', 1406, 384, fS(26, 700), ACC); text(ctx, 'Hans Jenny', 1406, 416, fF(22), PUR);
      FAC.forEach(([s, en, c], i) => { const y = 470 + i * 88, on = i === act; show(ctx, t, u(9) + i * 1.15, 1e9, () => { if (on) { ctx.fillStyle = c + '22'; rrect(ctx, 1396, y - 34, 438, 76, 10); ctx.fill(); } dot(ctx, 1424, y - 6, 9, c); text(ctx, s, 1446, y, fS(26, on ? 700 : 600), DARK); show(ctx, t, u(11) + i * 0.8, 1e9, () => { text(ctx, en, 1446, y + 30, fF(20), PUR); text(ctx, ['CL', 'O', 'R', 'P', 'T'][i], 1810, y + 4, fS(30, 700), c, 'right'); }); }); }); });
    show(ctx, t, u(10), 1e9, () => popAt(ctx, t, u(10), 1615, 980, () => pill(ctx, 'CLORPT', 0, 0, DARK, 30)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Lima faktor pembentuk tanah', null);
  });
}
// ---------------------------------------------------------------- soil profile
const HZ = [['O', 'serasah & bahan organik', 300, 345, '#3A2A1C'], ['A', 'tanah atas (topsoil) · humus', 345, 480, '#5A3E28'], ['E', 'pucat · tercuci (eluviasi)', 480, 570, '#D9C9A8'], ['B', 'penimbunan (iluviasi)', 570, 730, '#A55E35'], ['C', 'bahan induk setengah lapuk', 730, 870, '#B9A486'], ['R', 'batuan dasar', 870, 1010, '#8A8378']];
function sProfil(ctx, t) {
  scene(ctx, t, 'profil', () => { const a = SC.profil[0]; const X0 = 330, X1 = 860;
    const TH = [u(19), u(20), u(21), tw('b', u(23)) || u(23) + 2, tw('c', u(24)) || u(24) + 1, tw('r', u(24)) || u(24) + 4];
    // surrounding ground (uncut)
    ctx.fillStyle = '#8F877A'; ctx.fillRect(100, 300, 1220, 710); ctx.fillStyle = '#A9784E'; ctx.fillRect(100, 300, 1220, 430); line(ctx, [[100, 296], [1320, 296]], '#7FA05A', 10); for (let i = 0; i < 14; i++) treeC(ctx, 130 + i * 86 + (i > 2 && i < 9 ? 1e4 : 0), 296, 46, LEAF);
    const dig = pe(t, a + 0.4, 1.2);
    HZ.forEach(([h, s, y0, y1, c], i) => { const k = pe(t, TH[i], 0.6); ctx.fillStyle = c; ctx.fillRect(X0, y0, (X1 - X0) * dig, y1 - y0); ctx.save(); ctx.beginPath(); ctx.rect(X0, y0, (X1 - X0) * dig, y1 - y0); ctx.clip(); for (let j = 0; j < 40; j++) { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.arc(X0 + rnd(j + i * 50) * (X1 - X0), y0 + rnd(j + i * 70) * (y1 - y0), i === 5 ? 18 : i === 4 ? 10 : 3, 0, 7); ctx.fill(); } ctx.restore();
      if (k > 0) { ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(X0, y1); ctx.lineTo(X1 + 40, y1); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = i === 2 ? BLU : i === 3 ? RED : DARK; rrect(ctx, X1 + 30, (y0 + y1) / 2 - 26, 52, 52, 10); ctx.fill(); text(ctx, h, X1 + 56, (y0 + y1) / 2 + 12, fS(32, 700), '#fff', 'center'); text(ctx, s, X1 + 100, (y0 + y1) / 2 + 9, fS(24, 600), DARK); ctx.restore(); } });
    // eluviation: clay/iron particles washed from E down into B
    const ek = pe(t, u(21) + 1.5, 0.6); if (ek > 0) { ctx.save(); ctx.globalAlpha *= ek; rain(ctx, t, 1, X0, 230, X1 - X0, 60, 26); for (let i = 0; i < 26; i++) { const ph = (t * 0.35 + rnd(i)) % 1; const x = X0 + 30 + rnd(i + 4) * (X1 - X0 - 60), y = lerp(490, 650, ph); ctx.fillStyle = i % 3 ? '#B0552F' : '#7A5230'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
      arrow(ctx, X0 - 50, 500, X0 - 50, 680, BLU, 6, 18); ctx.restore(); }
    show(ctx, t, u(22), 1e9, () => popAt(ctx, t, u(22), 200, 520, () => pill(ctx, 'eluviasi', 0, 0, BLU, 24)));
    show(ctx, t, u(23) + 1.5, 1e9, () => popAt(ctx, t, u(23) + 1.5, 200, 660, () => pill(ctx, 'iluviasi', 0, 0, RED, 24)));
    show(ctx, t, u(18) + 3, 1e9, () => popAt(ctx, t, u(18) + 3, 1615, 980, () => pill(ctx, 'profil tanah (soil profile)', 0, 0, ACC, 24)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Horizon tanah', 'soil horizons');
  });
}
// ---------------------------------------------------------------- texture jars
const TX = [['PASIR', 'sand', 20, 1.0, 0.15, '#D9BE8A'], ['LIAT', 'clay', 4, 0.12, 0.85, '#A0704A'], ['LEMPUNG', 'loam', 10, 0.5, 0.5, '#8E6A46']];
function sTekstur(ctx, t) {
  scene(ctx, t, 'tekstur', () => { const a = SC.tekstur[0]; const pour = u(26) - 0.3;
    TX.forEach(([s, en, gr, inf, keep, col], i) => { const x = 160 + i * 400, y = 380, w = 300, h = 360; const t0 = [u(26), u(27), u(28)][i]; const kk = pe(t, a + 0.3 + i * 0.3, 0.5); if (kk <= 0) return; ctx.save(); ctx.globalAlpha *= kk;
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; rrect(ctx, x, y - 120, w, h + 120, 14); ctx.fill(); ctx.save(); rrect(ctx, x, y, w, h, 10); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, w, h); for (let j = 0; j < 900 / gr; j++) { ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.arc(x + rnd(j + i * 400) * w, y + rnd(j * 3 + i) * h, gr * 0.45 * (0.6 + rnd(j) * 0.6), 0, 7); ctx.fill(); }
      const pt = clamp((t - Math.max(pour, t0 - 0.5)) / 6); const front = Math.min(1, pt * inf * 2.4); ctx.fillStyle = 'rgba(79,149,201,0.45)'; ctx.fillRect(x, y, w, h * front); ctx.restore();
      const pond = clamp(pt * 2) * keep * (1 - front * 0.6) * 90; if (pond > 1) { ctx.fillStyle = 'rgba(79,149,201,0.8)'; ctx.fillRect(x + 4, y - pond, w - 8, pond); }
      const drip = clamp(front - 0.95) * 20 * inf; ctx.fillStyle = WAT; for (let d = 0; d < 6 && pt > 0.15 && inf > 0.3; d++) { const ph = (t * 1.4 + d / 6) % 1; ctx.beginPath(); ctx.arc(x + w / 2, y + h + 10 + ph * 60, 5, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(79,149,201,0.85)'; const tray = clamp(pt * inf * 1.6) * 40; ctx.fillRect(x + 30, y + h + 110 - tray, w - 60, tray); ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.strokeRect(x + 30, y + h + 70, w - 60, 40);
      text(ctx, s, x + w / 2, y - 70, fS(32, 700), i === 2 ? GRN : DARK, 'center'); text(ctx, en, x + w / 2, y - 36, fF(22), PUR, 'center'); ctx.restore(); });
    if (t > pour) for (let i = 0; i < 3; i++) rain(ctx, t, pe(t, pour, 0.5) * (1 - pe(t, pour + 7, 1)), 170 + i * 400, 220, 280, 140, 16);
    show(ctx, t, u(26) + 1, 1e9, () => popAt(ctx, t, u(26) + 1, 310, 1000, () => pill(ctx, 'cepat meresap, cepat kering', 0, 0, SUN, 20)));
    show(ctx, t, u(27) + 1, 1e9, () => popAt(ctx, t, u(27) + 1, 710, 1000, () => pill(ctx, 'menahan air, mudah tergenang', 0, 0, BLU, 20)));
    show(ctx, t, u(28) + 1, 1e9, () => popAt(ctx, t, u(28) + 1, 1110, 1000, () => pill(ctx, 'seimbang · ideal untuk pertanian', 0, 0, GRN, 20)));
    show(ctx, t, u(25) + 1, 1e9, () => { panel(ctx, 1380, 330, 470, 230, { acc: ACC }); text(ctx, 'TEKSTUR TANAH', 1406, 384, fS(28, 700), ACC); text(ctx, 'soil texture', 1406, 418, fF(22), PUR); text(ctx, 'perbandingan pasir · debu · liat', 1406, 462, fM(16, 700), D.muted); [['pasir', 2, '#D9BE8A'], ['debu', 0.05, '#BFA27A'], ['liat', 0.002, '#A0704A']].forEach(([s, mm, c], i) => { dot(ctx, 1420 + i * 150, 510, 9, c); text(ctx, s, 1436 + i * 150, 516, fM(16, 700), DARK); }); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Tekstur tanah', 'soil texture');
  });
}
// ---------------------------------------------------------------- soil types of Indonesia
const ST = [
  ['Andosol', 'abu vulkanik · gembur & subur', '#3E2F25', 30, [[109.9, -7.2], [110.44, -7.54], [98.4, 3.1], [107.6, -6.85], [115.2, -8.3], [124.8, 1.3]]],
  ['Latosol', 'merah–kuning · tua & tercuci', '#B8462E', 32, [[106.8, -6.6], [104.5, -4.5], [119.9, -4.9], [111.5, -7.6]]],
  ['Podzolik merah kuning', 'Kalimantan & Sumatra · miskin hara', '#D19A3C', 34, [[113.5, -0.5], [116.0, 1.5], [101.8, -1.6], [111.5, 0.4]]],
  ['Organosol (gambut)', 'timbunan bahan organik di rawa', '#2B1F17', 35, [[102.3, 0.6], [114.0, -2.6], [105.2, -2.6], [139.5, -7.5]]],
  ['Aluvial', 'endapan sungai · dataran banjir, delta', '#8E8C7C', 36, [[117.4, -0.6], [108.2, -6.35], [112.6, -6.95], [104.2, -2.9], [137.8, -4.4]]],
  ['Regosol', 'pasir muda · pesisir', '#E0CFA2', 37, [[110.33, -8.02], [106.1, -6.9]]],
  ['Grumusol', 'liat mengembang–merekah', '#55504A', 38, [[111.9, -7.3], [121.8, -9.6], [119.5, -8.7]]],
  ['Mediteran (terra rossa)', 'merah · di atas batu gamping', '#A63A24', 39, [[110.6, -8.0], [120.3, -10.0]]],
];
const IDX = [94, 142, -11.5, 7.5];
function sJenis(ctx, t) {
  scene(ctx, t, 'jenis', () => { const a = SC.jenis[0]; const MB = { x: 60, y: 300, w: 1290, h: Math.round(1290 * 19 / 48 * 1.05) }; const pj = G.mapProj(MB, IDX);
    ctx.save(); ctx.globalAlpha *= pe(t, a + 0.2, 0.6); if (W50) G.drawMap(ctx, G.subset(W50, IDX), pj, { t, land: '#EFE6D2' }); ctx.restore();
    let cur = -1; ST.forEach(([s, d, c, ui, P], i) => { const t0 = u(ui); if (t >= t0) cur = i; P.forEach(([lo, la], j) => { const k = pe(t, t0 + j * 0.25, 0.5); if (k <= 0) return; const [x, y] = pj(lo, la); const on = i === cur; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, (on ? 16 : 11) * (0.6 + 0.4 * k) + (on ? 3 * Math.sin(t * 4) : 0), 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }); });
    show(ctx, t, u(29) + 0.5, 1e9, () => { panel(ctx, 1380, 300, 470, 720, { acc: ACC }); text(ctx, 'JENIS TANAH', 1406, 352, fS(28, 700), ACC); text(ctx, 'Indonesia', 1406, 384, fF(22), PUR);
      ST.forEach(([s, d, c, ui], i) => { const y = 440 + i * 72; show(ctx, t, u(ui), 1e9, () => { const on = i === cur; if (on) { ctx.fillStyle = c + '26'; rrect(ctx, 1396, y - 30, 438, 66, 10); ctx.fill(); } ctx.fillStyle = c; rrect(ctx, 1408, y - 22, 34, 34, 7); ctx.fill(); text(ctx, s, 1456, y, fS(22, on ? 700 : 600), DARK); if (on) text(ctx, d, 1456, y + 24, fM(14, 700), D.muted); }); }); });
    show(ctx, t, u(31), u(32), () => popAt(ctx, t, u(31), 560, 960, () => pill(ctx, 'rahasia kebun sayur Dieng', 0, 0, GRN, 24)));
    show(ctx, t, u(33), u(34), () => popAt(ctx, t, u(33), 560, 960, () => pill(ctx, 'LATERISASI: tersisa besi & aluminium', 0, 0, RED, 24)));
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Jenis tanah di Indonesia', null);
  });
}
// ---------------------------------------------------------------- nutrient cycle of the rainforest
function sHutan(ctx, t) {
  scene(ctx, t, 'hutan', () => { const a = SC.hutan[0]; const cut = ease(clamp((t - u(43) - 0.8) / 2)); const gy = 760;
    const g = ctx.createLinearGradient(0, 260, 0, gy); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F1EEE6'); ctx.fillStyle = g; ctx.fillRect(100, 260, 1220, gy - 260);
    ctx.fillStyle = '#C9894F'; ctx.fillRect(100, gy, 1220, 70); ctx.fillStyle = '#B8573A'; ctx.fillRect(100, gy + 70, 1220, 180); ctx.fillStyle = '#5A3E28'; ctx.fillRect(100, gy, 1220, 14 * (1 - cut));
    for (let i = 0; i < 7; i++) { const x = 190 + i * 170; if (cut > (i + 1) / 8) { ctx.fillStyle = '#6B4E2E'; ctx.fillRect(x - 12, gy - 18, 24, 18); continue; } treeC(ctx, x, gy, 200 + rnd(i) * 60, ['#2F6B35', LEAF, '#4E8A44'][i % 3]); ctx.strokeStyle = '#6B4E2E'; ctx.lineWidth = 4; for (let r = -1; r <= 1; r += 2) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.quadraticCurveTo(x + r * 30, gy + 30, x + r * 60, gy + 40); ctx.stroke(); } }
    // nutrient loop (canopy → litter → roots → canopy)
    const loop = (ph, x) => { const p = ph % 1; if (p < 0.35) return [x + 50 * Math.sin(p * 9), lerp(gy - 300, gy - 6, p / 0.35)]; if (p < 0.55) return [x + lerp(50, 20, (p - 0.35) / 0.2), lerp(gy - 6, gy + 30, (p - 0.35) / 0.2)]; return [x, lerp(gy + 30, gy - 300, (p - 0.55) / 0.45)]; };
    const nk = pe(t, u(41), 0.6) * (1 - cut); if (nk > 0) { ctx.save(); ctx.globalAlpha *= nk; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const [x, y] = loop(t * 0.18 + j / 5 + rnd(i) * 0.2, 190 + i * 170); ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); } ctx.restore(); }
    if (cut > 0.5) { rain(ctx, t, cut, 100, 260, 1220, gy - 260, 90); for (let i = 0; i < 30; i++) { const ph = (t * 0.3 + rnd(i)) % 1; const x = 150 + rnd(i + 2) * 1100 + ph * 120, y = gy + 20 + ph * 200; ctx.fillStyle = `rgba(47,138,85,${0.9 * (1 - ph)})`; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); } }
    show(ctx, t, u(40) + 0.5, 1e9, () => { panel(ctx, 1380, 330, 470, 270, { acc: GRN }); text(ctx, 'HARA HUTAN HUJAN', 1406, 384, fS(26, 700), GRN); text(ctx, 'tersimpan di TUMBUHAN,', 1406, 432, fS(24, 600), DARK); text(ctx, 'bukan di tanah', 1406, 466, fS(24, 600), DARK); dot(ctx, 1420, 520, 8, GRN); text(ctx, 'daun gugur → terurai → diserap', 1436, 526, fM(15, 700), D.muted); });
    show(ctx, t, u(43), 1e9, () => { panel(ctx, 1380, 640, 470, 200, { acc: RED }); text(ctx, 'HUTAN DITEBANG', 1406, 694, fS(26, 700), RED); text(ctx, 'siklus putus', 1406, 738, fS(24, 600), DARK); text(ctx, 'hujan mencuci tanah', 1406, 772, fS(24, 600), DARK); });
    if (PL.on) return; hl(ctx, t, a + 0.1, 'Hutan lebat, tanah miskin', null);
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCE8F0'); g.addColorStop(1, '#F3F1EA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k === 0) { ctx.save(); ctx.translate(420, 0); sProfilStatic(ctx); ctx.restore(); }
  else if (k === 1) { clod(ctx, 3, 1260, 560, 420, 1); }
  else { ctx.save(); ctx.translate(520, 0); sProfilStatic(ctx); ctx.restore(); } }
function sProfilStatic(ctx) { const X0 = 330, X1 = 1100; ctx.fillStyle = '#8F877A'; ctx.fillRect(100, 300, 1400, 780); HZ.forEach(([h, s, y0, y1, c]) => { ctx.fillStyle = c; ctx.fillRect(X0, y0, X1 - X0, y1 - y0 + (y1 === 1010 ? 70 : 0)); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(X0, y1 - 1, X1 - X0, 2); }); line(ctx, [[100, 296], [1500, 296]], '#7FA05A', 10); for (let i = 0; i < 6; i++) treeC(ctx, 380 + i * 140, 296, 70, LEAF); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-25', title: 'Pembentukan Tanah dan Jenis Tanah Indonesia', sub: 'komposisi tanah · lima faktor pembentuk (CLORPT) · horizon O–A–E–B–C–R · eluviasi & iluviasi · tekstur · andosol, latosol, podzolik, organosol, aluvial, regosol, grumusol, mediteran', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 6 · Pelapukan, lereng, dan tanah', next: 'B05-26 · DAS dan Kerja Sungai',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['komposisi', 6], ['faktor', 8], ['profil', 18], ['tekstur', 25], ['jenis', 29], ['hutan', 40], ['soal', 44], ['jebakan', 52], ['ringkas', 61], ['outro', 65]],
  TERMS: [['Tanah', 'soil', '', 6], ['Profil tanah', 'soil profile', '', 18], ['Eluviasi', 'eluviation', '', 22], ['Iluviasi', 'illuviation', '', 23], ['Lempung', 'loam', '', 28], ['Andosol', 'andisol', '', 30], ['Laterisasi', 'laterization', '', 33], ['Organosol', 'histosol · peat', '', 35]],
  soal: {
    q: 'Pada profil tanah di daerah tropis basah, lapisan berwarna pucat di bawah tanah atas, karena liat, besi, dan haranya tercuci ke lapisan di bawahnya, adalah …',
    opts: ['Horizon O', 'Horizon A', 'Horizon E', 'Horizon B', 'Horizon C'], ans: 2, optFs: 30,
    ansT: () => u(49),
    steps: () => [[u(50), 'E = eluviasi = pencucian', 1, 28], [u(51), 'bahan yang tercuci menumpuk di horizon B (iluviasi)', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(53), 'Hutan lebat pasti di tanah subur', 'Hara disimpan di TUMBUHAN; tanah tropis sangat tercuci', u(55)], [u(57), 'Horizon E sama dengan horizon B', 'E kehilangan bahan (eluviasi) · B menerima (iluviasi)', u(59)]] },
  ringkas: { items: () => [[u(62), 'Faktor: iklim, organisme, relief, bahan induk, waktu'], [u(63), 'Profil: horizon O, A, E, B, C, R'], [u(64), 'Andosol dari abu vulkanik paling subur'], [u(64) + 3.5, 'Latosol & podzolik tropis sangat tercuci'], [u(64) + 7, 'Organosol = gambut · aluvial = endapan sungai']] },
  scenes: { hero: sHero, hook: sHook, komposisi: sKomposisi, faktor: sFaktor, profil: sProfil, tekstur: sTekstur, jenis: sJenis, hutan: sHutan },
  async init() {
    await G3.initGL({ exposure: 0.85 });
    W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    const Ld = await EA.loadEarth('dieng'); SD = EA.earthSet(Ld, { exag: 1.6, sunEl: 34, sunAz: 120, fogNear: 25, fogFar: 90, exposure: 1.0 }); },
});
