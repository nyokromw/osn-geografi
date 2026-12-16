// B05-12 · Batuan Sedimen dan Cekungan Sedimen · OSNGEO.id — Bab 5 (kit4): Tebing Breksi 3-D, tangga ukuran butir (konglomerat→serpih), kolam evaporasi yang mengering, koral/rawa/diatom, butir yang menempuh sungai dan membulat, tiga struktur sedimen bergerak (silang-siur, riak, retakan lumpur), Delta Mahakam 3-D + cekungan yang terus turun, peta Perisai Kanada vs Teluk Meksiko, penampang batas benua pasif, peta cekungan busur belakang Indonesia.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC, rockTex, specimen, grain, layerBox, LAY } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 290.7;
const ACC = '#A8742A', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0', SEA = '#9CC6E0';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let SB = null, SK = null, W50 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const SP = (ctx, x, y, w, h, kind, t, o = {}) => specimen(ctx, x, y, w, h, kind, { t, fS, fF, ...o });
function spec(ctx, t, t0, x, y, w, h, kind, o = {}) { const k = pp(t, t0, 0.55); if (k <= 0) return; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-x - w / 2, -y - h / 2); SP(ctx, x, y, w, h, kind, t, o); ctx.restore(); }
function fossil(ctx, x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = 'rgba(70,50,30,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let a = 0; a < 12; a += 0.2) { const rr = r * a / 12; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.stroke(); ctx.restore(); }
// ---------------------------------------------------------------- hook: Tebing Breksi 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SB, 110.505, -7.775, 0, lerp(9, 5.5, k), lerp(200, 250, k), lerp(36, 26, k)); G3.renderSet(ctx, SB, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'SLEMAN · YOGYAKARTA', 'Tebing Breksi — batu dari pecahan menyudut');
    show(ctx, t, a + 0.8, 1e9, () => { const P = scr(SB, 110.5045, -7.7817, 0.03); dot(ctx, P[0], P[1], 9, RED); tag(ctx, 'Tebing Breksi', P[0] + 16, P[1] - 14, RED, { size: 22 }); const Q = scr(SB, 110.4915, -7.752, 0.02); dot(ctx, Q[0], Q[1], 7, '#fff'); tag(ctx, 'Candi Prambanan', Q[0] + 14, Q[1] - 12, DARK, { size: 18 }); });
    const x0 = W - 600; show(ctx, t, u(1), 1e9, () => { panel(ctx, x0, 300, 540, 620, { acc: ACC }); }); spec(ctx, t, u(1) + 0.2, x0 + 40, 340, 460, 400, 'breksi', { size: 30, z: 1.3 });
    show(ctx, t, tw('menyudut,', u(1)), 1e9, () => tag(ctx, 'pecahan tajam & menyudut', x0 + 40, 800, BRN, { size: 20 }));
    [['dari mana?', tw('mana', u(3))], ['seberapa jauh?', tw('jauh', u(3))], ['lingkungan apa?', tw('lingkungan', u(3))]].forEach(([s, ti], i) => show(ctx, t, ti, 1e9, () => popAt(ctx, t, ti, 300 + i * 360, 1000, () => pill(ctx, s, 0, 0, i === 1 ? RED : DARK, 28))));
  }, { bg: false });
}
// ---------------------------------------------------------------- definition: 75% of land + layers with fossils
function sJudul(ctx, t) {
  scene(ctx, t, 'judul', () => { const a = SC.judul[0];
    const B = { x: 140, y: 300, w: 820, h: 620 }; const up = lerp(0, 8, ease(pe(t, a + 0.3, 4))); ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 20); ctx.clip(); ctx.fillStyle = '#CFE3EF'; ctx.fillRect(B.x, B.y, B.w, B.h); layerBox(ctx, B, 8, { upto: up, tilt: 0.02 }); ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; rrect(ctx, B.x, B.y, B.w, B.h, 20); ctx.stroke();
    const fk = pe(t, tw('fosil.', u(8)), 0.8); if (fk > 0) { ctx.globalAlpha = fk; for (let i = 0; i < 9; i++) fossil(ctx, B.x + 80 + R(i) * 660, B.y + 120 + R(i + 5) * 440, 18 + R(i + 9) * 12, R(i) * 6); ctx.globalAlpha = 1; }
    show(ctx, t, tw('berlapis-lapis,', u(8)), 1e9, () => tag(ctx, 'BERLAPIS · strata', B.x + 20, B.y + 40, BRN, { size: 22 })); show(ctx, t, tw('fosil.', u(8)), 1e9, () => tag(ctx, 'FOSIL', B.x + 20, B.y + 86, GRN, { size: 22 }));
    // stats: volume vs area
    const k6 = pe(t, tw('volumenya', u(6)), 0.6); if (k6 > 0) { const cx = 1240, cy = 560; ctx.globalAlpha = k6; ctx.fillStyle = '#E5E0D6'; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, 7); ctx.fill(); ctx.fillStyle = ACC; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 150, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * 0.08); ctx.fill(); text(ctx, 'volume kerak', cx, cy + 200, fM(20, 700), D.muted, 'center'); text(ctx, 'kecil', cx, cy + 236, fS(30, 700), ACC, 'center'); ctx.globalAlpha = 1; }
    const k7 = pe(t, tw('tujuh', u(6)), 1.2); if (k7 > 0) { const cx = 1640, cy = 560; ctx.fillStyle = '#E5E0D6'; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, 7); ctx.fill(); ctx.fillStyle = ACC; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 150, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * 0.75 * ease(k7)); ctx.fill(); text(ctx, `${Math.round(75 * ease(k7))}%`, cx, cy + 14, fS(54, 700), '#fff', 'center'); text(ctx, 'permukaan daratan', cx, cy + 200, fM(20, 700), D.muted, 'center'); text(ctx, 'tertutup sedimen', cx, cy + 236, fS(30, 700), ACC, 'center'); }
    if (PL.on) return; headline(ctx, 'Batuan sedimen', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'sedimentary rock', 600, 150, fF(36), PUR));
  });
}
// ---------------------------------------------------------------- clastic grain-size ladder
const LAD = [['KERIKIL > 2 mm', 'konglo', 'breksi', 12, 42], ['PASIR 1/16–2 mm', 'pasir', null, 13, 14], ['LANAU 1/256–1/16 mm', 'lanau', null, 14, 6], ['LEMPUNG < 1/256 mm', 'serpih', null, 15, 2.2]];
function sKlastik(ctx, t) {
  scene(ctx, t, 'klastik', () => { const a = SC.klastik[0];
    // three family chips
    [['KLASTIK', 'clastic', u(10)], ['KIMIAWI', 'chemical', u(16)], ['ORGANIK', 'organic', u(18)]].forEach(([s, en, ti], i) => { const k = pp(t, ti > a ? ti : a + 0.3 + i * 0.2); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k) * (i === 0 ? 1 : 0.35); panel(ctx, 140 + i * 300, 210, 280, 80, { acc: [ACC, BLU, GRN][i] }); text(ctx, s, 160 + i * 300, 248, fS(28, 700), [ACC, BLU, GRN][i]); text(ctx, en, 160 + i * 300, 276, fF(20), PUR); ctx.restore(); });
    LAD.forEach(([s, k1, k2, ui, r], i) => { const ti = u(ui); const k = pp(t, ti); if (k <= 0) return; const y = 330 + i * 175; ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.fillStyle = '#fff'; rrect(ctx, 140, y, 1640, 160, 16); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); text(ctx, s, 170, y + 92, fM(22, 700), D.fg);
      ctx.save(); rrect(ctx, 520, y + 14, 420, 132, 10); ctx.clip(); ctx.fillStyle = '#EFE6D4'; ctx.fillRect(520, y + 14, 420, 132); const n = Math.min(160, Math.floor(1600 / (r * r) + 6)); for (let q = 0; q < n; q++) { const rr = r * (0.7 + R(q + i * 50) * 0.6); grain(ctx, 530 + R(q * 3 + i) * 400, y + 24 + R(q * 7 + i) * 112, rr, mixC('#C9A879', '#8C7A66', R(q * 5)), q + i * 9, { jag: i === 0 ? 0.08 : 0.25, n: 7, hl: 0.3 }); } ctx.restore();
      arrow(ctx, 960, y + 80, 1040, y + 80, BRN, 5, 14); ctx.save(); rrect(ctx, 1060, y + 14, 200, 132, 10); ctx.clip(); rockTex(ctx, { x: 1060, y: y + 14, w: 200, h: 132 }, k1, i + 3, t, 0.9); ctx.restore(); text(ctx, ['Konglomerat', 'Batupasir', 'Batulanau', 'Serpih / batulempung'][i], 1280, y + 70, fS(28, 700), D.fg); if (i === 0) text(ctx, 'butir membulat', 1280, y + 110, fM(18, 700), D.muted);
      if (k2 && t > tw('breksi.', u(12)) - 0.2) { ctx.save(); rrect(ctx, 1500, y + 14, 140, 132, 10); ctx.clip(); rockTex(ctx, { x: 1500, y: y + 14, w: 140, h: 132 }, k2, 4, t, 0.9); ctx.restore(); text(ctx, 'Breksi', 1660, y + 70, fS(28, 700), D.fg); text(ctx, 'menyudut', 1660, y + 110, fM(18, 700), D.muted); }
      ctx.restore(); });
    show(ctx, t, u(11), 1e9, () => tag(ctx, 'dinamai menurut UKURAN BUTIR', 1100, 250, RED, { size: 22 }));
    if (PL.on) return; headline(ctx, 'Tiga kelompok batuan sedimen', 140, 150, 54, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- chemical + organic
function sKimia(ctx, t) {
  scene(ctx, t, 'kimia', () => { const a = SC.kimia[0], tO = u(18);
    // evaporation basin
    const B = { x: 140, y: 280, w: 820, h: 400 }; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 20); ctx.clip(); const sk = ctx.createLinearGradient(0, B.y, 0, B.y + B.h); sk.addColorStop(0, '#F7D9A0'); sk.addColorStop(1, '#F3EFE6'); ctx.fillStyle = sk; ctx.fillRect(B.x, B.y, B.w, B.h); ctx.fillStyle = '#E9A520'; ctx.beginPath(); ctx.arc(B.x + B.w - 90, B.y + 80, 44, 0, 7); ctx.fill();
    const ev = ease(pe(t, tw('menguap,', u(17)) - 1, 3)); const bed = (x) => B.y + B.h - 60 - 90 * Math.sin(Math.PI * (x - B.x) / B.w); ctx.fillStyle = '#B79A72'; ctx.beginPath(); ctx.moveTo(B.x, B.y + B.h); for (let x = B.x; x <= B.x + B.w; x += 10) ctx.lineTo(x, bed(x) + 120); ctx.lineTo(B.x + B.w, B.y + B.h); ctx.fill(); const wl = lerp(B.y + 170, B.y + B.h - 80, ev); ctx.fillStyle = 'rgba(110,170,210,0.8)'; ctx.beginPath(); for (let x = B.x; x <= B.x + B.w; x += 10) ctx.lineTo(x, Math.max(wl + Math.sin(x * 0.04 + t * 2) * 3, Math.min(wl, bed(x) + 120))); for (let x = B.x + B.w; x >= B.x; x -= 10) ctx.lineTo(x, bed(x) + 120); ctx.fill();
    for (let i = 0; i < 60; i++) { if (R(i) > ev) continue; const x = B.x + 120 + R(i + 3) * (B.w - 240); const y = bed(x) + 112 - R(i + 7) * 14; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(120,120,130,0.6)'; ctx.lineWidth = 1; ctx.fillRect(x, y, 14, 14); ctx.strokeRect(x, y, 14, 14); }
    for (let i = 0; i < 8; i++) { const ph = (t * 0.4 + R(i)) % 1; if (ev <= 0 || ev >= 1) continue; ctx.strokeStyle = `rgba(150,170,190,${0.5 * (1 - ph)})`; ctx.lineWidth = 3; ctx.beginPath(); const x = B.x + 200 + R(i + 1) * 400; ctx.moveTo(x, wl - ph * 120); ctx.quadraticCurveTo(x + 10, wl - ph * 120 - 15, x, wl - ph * 120 - 30); ctx.stroke(); }
    ctx.restore(); text(ctx, ev > 0.5 ? 'air laut menguap → evaporit' : 'zat terlarut mengendap', B.x + 20, B.y + B.h + 44, fS(28, 700), BLU);
    ['gamping', 'dolomit', 'evaporit', 'rijang'].forEach((k, i) => spec(ctx, t, tw(['gamping', 'dolomit,', 'evaporit', 'rijang.'][i], u(17)), 140 + i * 210, 780, 190, 190, k, { size: 22 }));
    // organic column
    [['terumbu', 'koral', 'karang → gamping terumbu'], ['batubara', 'rawa', 'tumbuhan rawa → batu bara'], ['diatomit', 'diatom', 'cangkang diatom → diatomit']].forEach(([k, w, d], i) => { const ti = tw(w, u(19)); const kk = pp(t, ti); if (kk <= 0) return; const x0 = 1060, y0 = 280 + i * 240; ctx.save(); ctx.globalAlpha *= Math.min(1, kk); panel(ctx, x0, y0, 720, 220, { acc: GRN }); ctx.save(); rrect(ctx, x0 + 24, y0 + 24, 220, 172, 12); ctx.clip(); rockTex(ctx, { x: x0 + 24, y: y0 + 24, w: 220, h: 172 }, k, i + 2, t, 1); ctx.restore(); text(ctx, KIND_ID[k], x0 + 270, y0 + 90, fS(34, 700), D.fg); text(ctx, d, x0 + 270, y0 + 140, fM(20, 700), D.muted); ctx.restore(); });
    if (PL.on) return; headline(ctx, t < tO ? 'Sedimen kimiawi' : 'Sedimen kimiawi & organik', 140, 150, 54, D.fg, t, a + 0.1); show(ctx, t, a + 0.4, 1e9, () => text(ctx, 'chemical', 140, 230, fF(26), PUR)); show(ctx, t, tO, 1e9, () => text(ctx, 'organic', 1060, 250, fF(26), PUR));
  });
}
const KIND_ID = { terumbu: 'Gamping terumbu', batubara: 'Batu bara', diatomit: 'Diatomit' };
// ---------------------------------------------------------------- transport: grain rounds and sorts along the river
function sTransport(ctx, t) {
  scene(ctx, t, 'transport', () => { const a = SC.transport[0];
    const sky = ctx.createLinearGradient(0, 200, 0, 700); sky.addColorStop(0, '#DCEBF3'); sky.addColorStop(1, '#F3EFE6'); ctx.fillStyle = sky; ctx.fillRect(0, 200, W, 520);
    const gy = (x) => 700 - 380 * Math.exp(-(((x - 120) / 330) ** 2)) - 20 * Math.sin(x * 0.01); ctx.fillStyle = '#9E8A6A'; ctx.beginPath(); ctx.moveTo(0, 720); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, gy(x)); ctx.lineTo(W, 720); ctx.fill(); ctx.fillStyle = SEA; ctx.fillRect(1600, 640, 320, 80); text(ctx, 'laut', 1760, 690, fM(20, 700), BLU, 'center');
    ctx.strokeStyle = '#5E9CC4'; ctx.lineWidth = 8; ctx.beginPath(); for (let x = 200; x <= 1600; x += 10) ctx.lineTo(x, gy(x) - 4); ctx.stroke();
    // travelling grain
    const p = clamp((t - a - 0.5) / 9); const gx = lerp(220, 1580, ease(p)); const R0 = lerp(46, 26, p); grain(ctx, gx, gy(gx) - R0 - 6, R0, '#C9A879', 3, { jag: lerp(0.45, 0.02, p), n: lerp(5, 12, p) | 0, rot: t * 2, hl: 0.4 }); text(ctx, `${Math.round(lerp(0, 300, ease(p)))} km`, gx, gy(gx) - 2 * R0 - 30, fM(20, 700), DARK, 'center');
    // two samples
    const S1 = { x: 160, y: 770, w: 560, h: 230 }, S2 = { x: 1200, y: 770, w: 560, h: 230 };
    const k22 = pe(t, u(22), 0.6), k21 = pe(t, u(21), 0.6);
    if (k21 > 0) { ctx.globalAlpha = k21; ctx.save(); rrect(ctx, S2.x, S2.y, S2.w, S2.h, 14); ctx.clip(); ctx.fillStyle = '#EFE6D4'; ctx.fillRect(S2.x, S2.y, S2.w, S2.h); for (let q = 0; q < 70; q++) grain(ctx, S2.x + 20 + (q % 14) * 39 + R(q) * 8, S2.y + 26 + Math.floor(q / 14) * 42 + R(q + 3) * 6, 17, mixC('#C9A879', '#B08E62', R(q)), q, { jag: 0.02, n: 12, hl: 0.4 }); ctx.restore(); text(ctx, 'MEMBULAT · TERPILAH BAIK', S2.x, S2.y - 16, fM(20, 700), GRN); text(ctx, '→ transportasi JAUH', S2.x + S2.w, S2.y + S2.h + 40, fS(28, 700), GRN, 'right'); ctx.globalAlpha = 1; }
    if (k22 > 0) { ctx.globalAlpha = k22; ctx.save(); rrect(ctx, S1.x, S1.y, S1.w, S1.h, 14); ctx.clip(); ctx.fillStyle = '#E3D8C2'; ctx.fillRect(S1.x, S1.y, S1.w, S1.h); for (let q = 0; q < 46; q++) grain(ctx, S1.x + R(q) * S1.w, S1.y + R(q + 9) * S1.h, 6 + R(q + 4) ** 2 * 54, mixC('#8C7A66', '#C9A879', R(q * 2)), q, { jag: 0.5, n: 5, hl: 0.3 }); ctx.restore(); text(ctx, 'MENYUDUT · TIDAK TERPILAH', S1.x, S1.y - 16, fM(20, 700), RED); text(ctx, '→ transportasi DEKAT', S1.x, S1.y + S1.h + 40, fS(28, 700), RED); ctx.globalAlpha = 1; }
    if (PL.on) return; headline(ctx, 'Butiran sebagai petunjuk perjalanan', 140, 150, 54, D.fg, t, a + 0.1); show(ctx, t, tw('terpilah', u(21)), 1e9, () => tag(ctx, 'sorting · roundness', 1300, 150, PUR, { size: 20 }));
  });
}
// ---------------------------------------------------------------- sedimentary structures
function sStruktur(ctx, t) {
  scene(ctx, t, 'struktur', () => { const a = SC.struktur[0]; const C = [[u(24), 'Perlapisan silang', 'cross-bedding', 'arus sungai / angin'], [u(25), 'Riak gelombang', 'ripple marks', 'air dangkal'], [u(26), 'Retakan lumpur', 'mud cracks', 'mengering di udara']];
    C.forEach(([ti, s, en, d], i) => { const k = pp(t, ti); if (k <= 0) return; const x0 = 120 + i * 570, y0 = 260, w = 540, h = 560; ctx.save(); ctx.globalAlpha *= Math.min(1, k); panel(ctx, x0, y0, w, h + 200, { acc: [BRN, BLU, RED][i] }); ctx.save(); rrect(ctx, x0 + 20, y0 + 20, w - 40, h - 40, 12); ctx.clip(); const lt = t - ti;
      if (i === 0) { ctx.fillStyle = '#E8D3A2'; ctx.fillRect(x0, y0, w, h); for (let L = 0; L < 3; L++) { const yb = y0 + h - 40 - L * 150; ctx.strokeStyle = 'rgba(120,80,40,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x0 + w, yb); ctx.stroke(); for (let q = 0; q < 14; q++) { const xs = x0 + 30 + q * 36 + (L === 0 ? (lt * 12) % 36 : 0); if (L === 0 && xs > x0 + 30 + lt * 70) continue; ctx.strokeStyle = 'rgba(140,95,50,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xs, yb - 140); ctx.quadraticCurveTo(xs + 50, yb - 60, xs + 110, yb); ctx.stroke(); } } arrow(ctx, x0 + 60, y0 + 70, x0 + 260, y0 + 70, BLU, 6, 16); text(ctx, 'arus', x0 + 280, y0 + 80, fM(18, 700), BLU); }
      if (i === 1) { ctx.fillStyle = SEA; ctx.fillRect(x0, y0, w, h); const sy = y0 + h * 0.55; ctx.fillStyle = '#E8D3A2'; ctx.beginPath(); ctx.moveTo(x0, y0 + h); for (let x = x0; x <= x0 + w; x += 4) ctx.lineTo(x, sy + 18 * Math.sin((x - x0) * 0.06 + 0.3 * Math.sin(t))); ctx.lineTo(x0 + w, y0 + h); ctx.fill(); for (let q = 0; q < 12; q++) { const px = x0 + 40 + q * 40 + Math.sin(t * 2 + q) * 20; dot(ctx, px, sy - 60 + q % 3 * 20, 3, 'rgba(255,255,255,0.8)'); } ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = x0; x <= x0 + w; x += 6) ctx.lineTo(x, y0 + 60 + 8 * Math.sin(x * 0.03 - t * 3)); ctx.stroke(); arrow(ctx, x0 + w / 2 - 80 * Math.sin(t * 2), sy - 110, x0 + w / 2 + 80 * Math.sin(t * 2), sy - 110, '#fff', 5, 14); }
      if (i === 2) { const dk = clamp(lt / 3); ctx.fillStyle = mixC('#6E5A44', '#C8AE86', dk); ctx.fillRect(x0, y0, w, h); ctx.strokeStyle = '#3B2A1A'; ctx.lineWidth = 2 + 5 * dk; for (let gx = 0; gx < 5; gx++) for (let gy = 0; gy < 5; gy++) { const cx = x0 + 50 + gx * 110 + R(gx * 7 + gy) * 30, cy = y0 + 50 + gy * 110 + R(gx + gy * 5) * 30; ctx.globalAlpha = dk; ctx.beginPath(); for (let v = 0; v < 6; v++) { const ang = v * Math.PI / 3 + R(gx + gy) * 0.5, r = 60 + R(v + gx * 3 + gy) * 14; ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); } ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1; } ctx.fillStyle = '#E9A520'; ctx.beginPath(); ctx.arc(x0 + w - 70, y0 + 70, 34, 0, 7); ctx.fill(); }
      ctx.restore(); text(ctx, s, x0 + 30, y0 + h + 50, fS(34, 700), D.fg); text(ctx, en, x0 + 30, y0 + h + 94, fF(26), PUR); text(ctx, '→ ' + d, x0 + 30, y0 + h + 148, fM(22, 700), [BRN, BLU, RED][i]); ctx.restore(); });
    if (PL.on) return; headline(ctx, 'Struktur sedimen → lingkungan pengendapan', 140, 150, 52, D.fg, t, a + 0.1);
  });
}
// ---------------------------------------------------------------- Mahakam 3-D + subsiding basin
function basinSection(ctx, B, t, k, { label = true } = {}) { ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 16); ctx.clip(); ctx.fillStyle = SEA; ctx.fillRect(B.x, B.y, B.w, B.h); const sub = 0.55 * k; const base = (x) => B.y + 60 + B.h * sub * Math.exp(-(((x - B.x - B.w / 2) / (B.w * 0.32)) ** 2)) + 40; const n = Math.floor(lerp(0, 9, k)); for (let L = 0; L <= n; L++) { const f = L / 9; ctx.fillStyle = LAY[L % LAY.length]; ctx.beginPath(); for (let x = B.x; x <= B.x + B.w; x += 8) ctx.lineTo(x, lerp(base(x), B.y + 100, f)); for (let x = B.x + B.w; x >= B.x; x -= 8) ctx.lineTo(x, lerp(base(x), B.y + 100, Math.max(0, f - 1 / 9))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.3)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.fillStyle = '#6E6460'; ctx.beginPath(); for (let x = B.x; x <= B.x + B.w; x += 8) ctx.lineTo(x, base(x)); ctx.lineTo(B.x + B.w, B.y + B.h); ctx.lineTo(B.x, B.y + B.h); ctx.fill(); ctx.restore();
  if (label) { const yb = base(B.x + B.w / 2); arrow(ctx, B.x + B.w / 2, B.y + 120, B.x + B.w / 2, yb - 10, RED, 5, 16, Math.min(1, k * 2)); text(ctx, 'batuan dasar turun', B.x + B.w / 2 + 20, yb + 40, fM(18, 700), '#fff'); } return base; }
function sCekungan(ctx, t) {
  scene(ctx, t, 'cekungan', () => { const a = SC.cekungan[0], b = SC.cekungan[1], k = ease(clamp((t - a) / (b - a + 1.5)));
    EA.orbit(SK, 117.48, -0.72, 0, lerp(70, 48, k), lerp(160, 200, k), lerp(52, 38, k)); G3.renderSet(ctx, SK, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'DELTA MAHAKAM · CEKUNGAN KUTAI', 'Cekungan sedimen — tempat sedimen tebal menumpuk');
    show(ctx, t, a + 0.6, 1e9, () => { const P = scr(SK, 117.45, -0.62, 0.02); tag(ctx, 'endapan delta', P[0], P[1], BRN, { size: 20, align: 'center' }); });
    const x0 = W - 760, y0 = 300; show(ctx, t, a + 1, 1e9, () => { panel(ctx, x0, y0, 700, 620, { acc: ACC }); const kk = ease(clamp((t - a - 1.2) / 9)); const base = basinSection(ctx, { x: x0 + 24, y: y0 + 24, w: 652, h: 460 }, t, kk); text(ctx, `${Math.round(lerp(0, 50, kk))} juta tahun`, x0 + 40, y0 + 540, fS(30, 700), DARK); text(ctx, 'subsidence · penurunan terus-menerus', x0 + 40, y0 + 590, fM(18, 700), D.muted);
      if (t > u(28)) { ['minyak', 'gas', 'batu bara'].forEach((s, i) => { const ti = tw(s === 'batu bara' ? 'batu' : s + ',', u(28)); if (t < ti) return; popAt(ctx, t, ti, x0 + 160 + i * 190, y0 + 400, () => pill(ctx, s, 0, 0, ['#2A2418', BLU, '#3B3B3B'][i], 22)); }); } });
  }, { bg: false });
}
// ---------------------------------------------------------------- Canadian Shield vs Gulf of Mexico
const NA = [-135, -55, 8, 66];
const SHIELD = [[-112, 62], [-104, 66], [-88, 66], [-78, 62], [-64, 60], [-60, 53], [-66, 50], [-76, 46.5], [-82, 46], [-88, 48], [-95, 49], [-103, 54], [-110, 57]];
function sBanding(ctx, t) {
  scene(ctx, t, 'banding', () => { const a = SC.banding[0]; const MB = { x: 80, y: 200, w: 940, h: 820 }; const pj = G.mapProj(MB, NA); ctx.save(); rrect(ctx, MB.x, MB.y, MB.w, MB.h, 18); ctx.clip(); if (W50) G.drawMap(ctx, G.subset(W50, NA), pj, { t });
    const k1 = pe(t, u(30), 0.8); if (k1 > 0) { ctx.globalAlpha = 0.55 * k1; ctx.fillStyle = '#8A6FB8'; ctx.beginPath(); SHIELD.forEach(([lo, la]) => ctx.lineTo(...pj(lo, la))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; const P = pj(-92, 57); tag(ctx, 'Perisai Kanada', P[0], P[1], PUR, { size: 22, align: 'center' }); }
    const k2 = pe(t, u(32), 0.8); if (k2 > 0) { const P = pj(-90, 25.5); const r = 70 + 10 * Math.sin(t * 2); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.globalAlpha = k2; ctx.beginPath(); ctx.arc(P[0], P[1], r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; tag(ctx, 'Teluk Meksiko', P[0], P[1] + 100, RED, { size: 22, align: 'center' }); }
    ctx.restore();
    // two columns
    const cA = { x: 1100, y: 300, w: 340, h: 560 }, cB = { x: 1500, y: 300, w: 340, h: 560 };
    if (k1 > 0) { ctx.globalAlpha = k1; ctx.fillStyle = '#7C6E86'; rrect(ctx, cA.x, cA.y + 60, cA.w, cA.h - 60, 12); ctx.fill(); for (let i = 0; i < 30; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cA.x + R(i) * cA.w, cA.y + 70 + R(i + 1) * 470); ctx.lineTo(cA.x + R(i + 2) * cA.w, cA.y + 70 + R(i + 3) * 470); ctx.stroke(); } const er = (t * 30) % 40; for (let i = 0; i < 6; i++) dot(ctx, cA.x + 30 + i * 55, cA.y + 40 - er, 5, 'rgba(120,100,80,0.6)'); text(ctx, 'Prakambrium tersingkap', cA.x + cA.w / 2, cA.y + cA.h + 40, fM(18, 700), PUR, 'center'); text(ctx, 'stabil · tererosi', cA.x + cA.w / 2, cA.y + cA.h + 74, fS(26, 700), D.fg, 'center'); show(ctx, t, tw('tererosi', u(31)), 1e9, () => arrow(ctx, cA.x + cA.w / 2, cA.y + 50, cA.x + cA.w / 2, cA.y - 30, BRN, 5, 14)); ctx.globalAlpha = 1; }
    if (k2 > 0) { const kk = ease(clamp((t - u(32)) / 4)); const B = { x: cB.x, y: cB.y, w: cB.w, h: cB.h }; const n = Math.floor(lerp(1, 12, kk)); for (let L = 0; L < n; L++) { ctx.fillStyle = LAY[L % LAY.length]; ctx.fillRect(B.x, B.y + B.h - (L + 1) * B.h / 12, B.w, B.h / 12 + 1); } ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.strokeRect(B.x, B.y, B.w, B.h); arrow(ctx, B.x - 24, B.y + B.h - 10, B.x - 24, B.y + B.h - n * B.h / 12, RED, 5, 14); text(ctx, `±${Math.round(lerp(1, 15, kk))} km`, B.x + B.w / 2, B.y + B.h - n * B.h / 12 - 16, fS(30, 700), RED, 'center'); text(ctx, 'terus turun', cB.x + cB.w / 2, cB.y + cB.h + 40, fM(18, 700), RED, 'center'); text(ctx, 'sedimen menumpuk', cB.x + cB.w / 2, cB.y + cB.h + 74, fS(26, 700), D.fg, 'center'); }
    if (PL.on) return; headline(ctx, 'Bandingkan dua tempat', 140, 150, 54, D.fg, t, a + 0.1); show(ctx, t, tw('kraton', u(30)), 1e9, () => tag(ctx, 'kraton · craton', 1100, 240, PUR, { size: 20 }));
  });
}
// ---------------------------------------------------------------- passive margin section
function sPasif(ctx, t) {
  scene(ctx, t, 'pasif', () => { const a = SC.pasif[0]; const B = { x: 120, y: 250, w: 1680, h: 680 }; ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 18); ctx.clip(); ctx.fillStyle = '#DCEBF3'; ctx.fillRect(B.x, B.y, B.w, B.h);
    const sl = B.y + 170; ctx.fillStyle = SEA; ctx.fillRect(B.x + 600, sl, B.w, B.h);
    const moho = (x) => B.y + B.h - 80 - 220 * clamp(1 - (x - B.x - 500) / 900); ctx.fillStyle = '#B88A6A'; ctx.beginPath(); ctx.moveTo(B.x, B.y + 200); ctx.lineTo(B.x + 560, B.y + 200); for (let x = B.x + 560; x <= B.x + 1500; x += 10) ctx.lineTo(x, lerp(B.y + 200, B.y + 520, (x - B.x - 560) / 940)); ctx.lineTo(B.x + 1500, B.y + B.h); ctx.lineTo(B.x, B.y + B.h); ctx.fill(); text(ctx, 'kerak benua menipis', B.x + 60, B.y + 400, fM(20, 700), '#fff');
    ctx.fillStyle = '#4E5A66'; ctx.fillRect(B.x + 1500, B.y + 520, 200, 200); text(ctx, 'kerak samudra', B.x + 1520, B.y + 600, fM(18, 700), '#fff');
    // rift faults
    for (let i = 0; i < 5; i++) { const x = B.x + 700 + i * 170, kk = pe(t, a + 0.4 + i * 0.15, 0.5); if (kk <= 0) continue; ctx.strokeStyle = '#3B2A1A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, lerp(B.y + 200, B.y + 520, (x - B.x - 560) / 940) - 0); ctx.lineTo(x + 60, lerp(B.y + 200, B.y + 520, (x - B.x - 560) / 940) + 160 * kk); ctx.stroke(); }
    // sediment wedge
    const wk = ease(pe(t, a + 1.2, 3)); for (let L = 0; L < 6; L++) { const f0 = L / 6, f1 = (L + 1) / 6; if (f0 > wk) break; ctx.fillStyle = LAY[L % LAY.length]; ctx.beginPath(); for (let x = B.x + 560; x <= B.x + 1700; x += 10) { const bot = lerp(B.y + 200, B.y + 520, clamp((x - B.x - 560) / 940)); ctx.lineTo(x, lerp(bot, sl + 10, Math.min(f0, wk))); } for (let x = B.x + 1700; x >= B.x + 560; x -= 10) { const bot = lerp(B.y + 200, B.y + 520, clamp((x - B.x - 560) / 940)); ctx.lineTo(x, lerp(bot, sl + 10, Math.min(f1, wk))); } ctx.closePath(); ctx.fill(); }
    const sk = pe(t, a + 3.5, 0.8); if (sk > 0) { ctx.fillStyle = '#F2F2F2'; [1080, 1300].forEach((x) => { ctx.beginPath(); ctx.moveTo(B.x + x - 40, B.y + 470); ctx.quadraticCurveTo(B.x + x, B.y + 470 - 200 * sk, B.x + x + 40, B.y + 470); ctx.fill(); }); tag(ctx, 'kubah garam', B.x + 1160, B.y + 260, '#666', { size: 18 }); }
    ctx.restore();
    show(ctx, t, a + 0.6, 1e9, () => tag(ctx, 'sesar tua bekas retakan', B.x + 700, B.y + 560, DARK, { size: 18 })); show(ctx, t, a + 2, 1e9, () => tag(ctx, 'sedimen laut tebal', B.x + 900, B.y + 230, BRN, { size: 20 }));
    show(ctx, t, tw('tengah', u(33)), 1e9, () => popAt(ctx, t, tw('tengah', u(33)), 1400, 990, () => pill(ctx, 'tidak ada palung · tidak ada busur gunung api', 0, 0, RED, 24)));
    show(ctx, t, tw('Amerika', u(33)), 1e9, () => { panel(ctx, 140, 970, 820, 70, { acc: BLU }); text(ctx, 'contoh: pantai timur Amerika · pantai barat Afrika', 164, 1014, fM(20, 700), BLU); });
    if (PL.on) return; headline(ctx, 'Batas benua pasif', 140, 150, 54, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'passive margin', 620, 150, fF(36), PUR));
  });
}
// ---------------------------------------------------------------- Indonesian back-arc basins
const IDX = [94, 121, -9, 7];
const TRENCH = [[93.5, 5.5], [95.5, 2], [97.5, -1], [100, -4], [102.5, -6.5], [105.5, -8.3], [110, -9.8], [115, -10.6], [121, -11]];
const VOLC = [[98.4, 3.2], [99.6, 1.2], [100.4, -0.4], [101.3, -1.7], [102.6, -3.5], [104.4, -5.0], [107.7, -7.2], [110.4, -7.5], [112.9, -7.9], [115.5, -8.3]];
const BAS = [['Sumatra Tengah', 101.6, 0.8], ['Sumatra Selatan', 104.0, -2.8], ['Kutai', 117.0, -0.4]];
function sIndo(ctx, t) {
  scene(ctx, t, 'indo', () => { const a = SC.indo[0]; const MB = { x: 0, y: 0, w: W, h: H }; const pj = G.mapProj(MB, IDX); if (W50) G.drawMap(ctx, G.subset(W50, IDX), pj, { t });
    ctx.strokeStyle = '#3B3B3B'; ctx.lineWidth = 4; ctx.setLineDash([16, 10]); ctx.beginPath(); TRENCH.forEach(([lo, la]) => ctx.lineTo(...pj(lo, la))); ctx.stroke(); ctx.setLineDash([]); const T0 = pj(96.4, -3.4); tag(ctx, 'palung', T0[0], T0[1], DARK, { size: 20 });
    VOLC.forEach(([lo, la], i) => { const k = pp(t, a + 0.3 + i * 0.08); if (k <= 0) return; const [x, y] = pj(lo, la); ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x, y - 18 * k); ctx.lineTo(x + 13 * k, y + 8); ctx.lineTo(x - 13 * k, y + 8); ctx.fill(); });
    const V0 = pj(100.8, -2.4); show(ctx, t, a + 1, 1e9, () => tag(ctx, 'busur gunung api', V0[0] - 220, V0[1] + 30, RED, { size: 20 }));
    BAS.forEach(([s, lo, la], i) => { const ti = tw(s.split(' ').pop() + (i === 2 ? '' : ','), u(34)); const k = pp(t, Math.min(ti, a + 3 + i)); if (k <= 0) return; const [x, y] = pj(lo, la); ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.fillStyle = 'rgba(122,74,32,0.45)'; ctx.beginPath(); ctx.ellipse(x, y, 110 * k, 70 * k, -0.6, 0, 7); ctx.fill(); ctx.strokeStyle = BRN; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); tag(ctx, 'Cek. ' + s, x, y - 90, BRN, { size: 20, align: 'center' }); });
    show(ctx, t, a + 2, 1e9, () => { const P = pj(100.9, -1.2), Q = pj(105.2, 1.6); arrow(ctx, P[0], P[1], Q[0], Q[1], DARK, 5, 16); text(ctx, 'busur belakang (back-arc)', Q[0] + 16, Q[1] - 10, fS(30, 700), DARK); });
    if (PL.on) return; cap(ctx, t, a + 0.2, 'INDONESIA', 'Cekungan minyak, gas & batu bara di busur belakang');
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  if (k === 0) { ['konglo', 'breksi', 'pasir', 'serpih'].forEach((q, i) => SP(ctx, 140 + i * 420, 260, 380, 520, q, t, { label: 0 })); return; }
  if (k === 1) { basinSection(ctx, { x: 160, y: 140, w: 1600, h: 800 }, t, 1, { label: false }); return; }
  layerBox(ctx, { x: 160, y: 140, w: 1600, h: 800 }, 9, { tilt: 0.04 }); for (let i = 0; i < 14; i++) fossil(ctx, 240 + R(i) * 1440, 220 + R(i + 5) * 640, 26 + R(i + 9) * 16, R(i) * 6); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-12', title: 'Batuan Sedimen dan Cekungan Sedimen', sub: 'klastik · kimiawi · organik · ukuran butir & transportasi · struktur sedimen · cekungan', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 3 · Mineral dan batuan', next: 'B05-13 · Batuan Metamorf',
  gl: (t) => ['hook', 'cekungan'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['judul', 4], ['klastik', 9], ['kimia', 16], ['transport', 20], ['struktur', 23], ['cekungan', 27], ['banding', 29], ['pasif', 33], ['indo', 34], ['soal', 35], ['jebakan', 43], ['ringkas', 54], ['outro', 60]],
  TERMS: [['Batuan sedimen', 'sedimentary rock', '', 6], ['Klastik', 'clastic', '', 10], ['Perlapisan silang', 'cross-bedding', '', 24], ['Riak gelombang', 'ripple marks', '', 25], ['Cekungan sedimen', 'sedimentary basin', '', 27], ['Perisai Kanada', 'Canadian Shield', '', 30], ['Batas benua pasif', 'passive margin', '', 33]],
  soal: {
    q: 'Pengeboran di batas benua pasif, dari garis pantai ke arah laut, kemungkinan besar TIDAK akan menemukan …',
    opts: ['Batuan dasar tersesarkan bekas retakan benua', 'Bidang ketidakselarasan', 'Lapisan sedimen laut yang tebal', 'Kubah garam', 'Busur gunung api aktif dan palung'], ans: 4, optFs: 28,
    ansT: () => u(39),
    steps: () => [[u(40), 'batas benua pasif ≠ batas lempeng', 0, 28], [u(41), 'tak ada penunjaman → tak ada palung & busur gunung api', 1, 28], [u(42), 'ada: sesar tua, endapan rift, sedimen tebal, kubah garam', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(44), 'Konglomerat dan breksi tertukar', 'Konglomerat membulat (jauh) · breksi menyudut (dekat)', u(47)], [u(49), 'Perisai Kanada miskin sedimen karena batuannya muda', 'Batuannya sangat tua; stabil & tererosi, tidak turun', u(51)]] },
  ringkas: { items: () => [[u(55), 'Batuan sedimen: berlapis dan sering berfosil'], [u(56), 'Klastik dinamai menurut ukuran butir: konglomerat/breksi → serpih'], [u(57), 'Kimiawi: gamping, dolomit, evaporit, rijang · organik: terumbu, batu bara, diatomit'], [u(58), 'Membulat & terpilah = transportasi jauh'], [u(59), 'Sedimen tebal di cekungan yang terus turun → minyak, gas, batu bara']] },
  scenes: { hero: sHero, hook: sHook, judul: sJudul, klastik: sKlastik, kimia: sKimia, transport: sTransport, struktur: sStruktur, cekungan: sCekungan, banding: sBanding, pasif: sPasif, indo: sIndo },
  async init() { W50 = (await fetch('assets/world50.json').then((r) => r.json())).map((r) => { const xs = r.map((q) => q[0]); return Math.max(...xs) - Math.min(...xs) > 300 ? r.map(([x, y]) => [x < -169 ? x + 360 : x, y]) : r; });
    await G3.initGL({ exposure: 0.85 });
    const Bd = await EA.loadEarth('breksi'); SB = EA.earthSet(Bd, { exag: 2.2, sunEl: 40, sunAz: 120, fogNear: 14, fogFar: 50, exposure: 1.1 });
    const Kd = await EA.loadEarth('mahakam'); for (let i = 0; i < Kd.dem.length; i++) if (Kd.dem[i] < 1) Kd.dem[i] = -1.5; SK = EA.earthSet(Kd, { exag: 3, sunEl: 40, sunAz: 120, sea: 0, fogNear: 40, fogFar: 160, exposure: 1.05 }); EA.waterTex(SK, 160); },
});
