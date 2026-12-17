// B05-16 · Membaca Peta dan Penampang Geologi · OSNGEO.id — Bab 5 (kit4): antiklin Sheep Mountain 3-D (citra satelit), peta geologi yang "dicetak" satuan demi satuan + kolom stratigrafi, lapisan miring 3-D yang dipotong bidang air → jurus, kemiringan, lalu kamera naik tegak lurus sehingga semuanya menjadi simbol T; blok diagram lipatan (peta di atas, penampang di depan) yang berubah antiklin → sinklin → tersesar; penampang 5 langkah.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
import { R, mixC } from './lib/rock5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 314.0;
const ACC = '#B5562B', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', DARK = '#2A2418', BRN = '#7A4A20', PUR = '#6A4FB0', SUN = '#E9A520', WAT = '#5FA3D0';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
let SS = null, MAP = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// geologic units, youngest (0) → oldest
const UN = [['Qa', 'Aluvium', 'Holosen', '#F4EDB8'], ['Tmu', 'Fm. Kalibeng', 'Miosen Atas', '#F7D46E'], ['Tml', 'Fm. Penosogan', 'Miosen Bawah', '#F0B65A'], ['To', 'Fm. Totogan', 'Oligosen', '#E38E4E'], ['Te', 'Fm. Karangsambung', 'Eosen', '#CF6F4A'], ['K', 'Kompleks Melange', 'Kapur', '#79B867']];
function tSym(ctx, x, y, ang, dip, s = 1, col = DARK, num = true) { // strike line along ang, tick toward dip direction (ang + 90°)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.strokeStyle = col; ctx.lineWidth = 4 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-22 * s, 0); ctx.lineTo(22 * s, 0); ctx.moveTo(0, 0); ctx.lineTo(0, 12 * s); ctx.stroke(); ctx.restore(); if (num) text(ctx, String(dip), x + 14 * s * Math.cos(ang + 0.9), y + 14 * s * Math.sin(ang + 0.9) + 20 * s, fM(17 * s, 700), col, 'center'); }
// ---------------------------------------------------------------- map field (generated once)
const MW = 960, MH = 560;
const fieldV = (x, y) => { const xw = x + 0.05 * Math.sin(y * 7.1) + 0.025 * Math.sin(y * 17 + 1.3); const fault = xw > 0.74 + 0.18 * (y - 0.5) ? -0.9 : 0; return 4.4 * Math.exp(-Math.pow((xw - 0.42) / 0.2, 2)) + 0.9 + (0.55 - y) * 1.6 * (xw < 0.74 ? 1 : 0.6) + fault + 0.25 * Math.sin(x * 23 + y * 11); };
const unitAt = (x, y) => { const v = fieldV(x, y); if (y > 0.86 && x > 0.08 && x < 0.62 && Math.abs(y - 0.95 + 0.06 * Math.sin(x * 9)) < 0.05) return 0; return clamp(Math.floor(v), 0, 5); };
function buildMap() { const c = document.createElement('canvas'); c.width = MW; c.height = MH; const x = c.getContext('2d'); const im = x.createImageData(MW, MH); const rgb = UN.map((q) => [1, 3, 5].map((i) => parseInt(q[3].slice(i, i + 2), 16)));
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const k = unitAt(i / MW, j / MH); const o = (j * MW + i) * 4; const n = (R(i * 13 + j * 7) - 0.5) * 8; im.data[o] = rgb[k][0] + n; im.data[o + 1] = rgb[k][1] + n; im.data[o + 2] = rgb[k][2] + n; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); // contacts
  x.fillStyle = 'rgba(40,30,20,0.85)'; for (let j = 1; j < MH; j++) for (let i = 1; i < MW; i++) { const k = unitAt(i / MW, j / MH); if (k !== unitAt((i - 1) / MW, j / MH) || k !== unitAt(i / MW, (j - 1) / MH)) x.fillRect(i - 0.6, j - 0.6, 1.6, 1.6); }
  return c; }
function geoMap(ctx, t, B, reveal, { tsym = 1, fault = 1, axis = 1, codes = 1 } = {}) {
  ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 12); ctx.clip(); ctx.fillStyle = '#F6F1E6'; ctx.fillRect(B.x, B.y, B.w, B.h);
  ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w * reveal, B.h); ctx.clip(); if (MAP) ctx.drawImage(MAP, B.x, B.y, B.w, B.h); ctx.restore();
  const P = (x, y) => [B.x + x * B.w, B.y + y * B.h];
  if (reveal < 1) { const [sx] = P(reveal, 0); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(sx - 3, B.y, 6, B.h); }
  if (fault > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); for (let y = 0; y <= fault; y += 0.02) ctx.lineTo(...P(0.74 + 0.18 * (y - 0.5) - 0.05 * Math.sin(y * 7.1) - 0.025 * Math.sin(y * 17 + 1.3), y)); ctx.stroke(); }
  if (axis > 0) { ctx.strokeStyle = DARK; ctx.lineWidth = 4; ctx.setLineDash([22, 8, 4, 8]); ctx.beginPath(); for (let y = 0.04; y <= 0.04 + 0.9 * axis; y += 0.02) ctx.lineTo(...P(0.42 - 0.05 * Math.sin(y * 7.1) - 0.025 * Math.sin(y * 17 + 1.3), y)); ctx.stroke(); ctx.setLineDash([]); if (axis > 0.95) { const [ax, ay] = P(0.42 - 0.05 * Math.sin(0.1 * 7.1), 0.1); arrow(ctx, ax, ay, ax - 40, ay, DARK, 4, 12); arrow(ctx, ax, ay, ax + 40, ay, DARK, 4, 12); } }
  if (tsym > 0) [[0.3, 0.3, -25], [0.27, 0.62, -18], [0.55, 0.35, 30], [0.58, 0.68, 22], [0.85, 0.45, 15], [0.15, 0.45, -10]].forEach(([x, y, d], i) => { if (i / 6 >= tsym) return; const [px, py] = P(x, y); tSym(ctx, px, py, Math.PI / 2 - 0.08, Math.abs(d), 0.9, DARK); ctx.save(); ctx.translate(px, py); ctx.rotate(d < 0 ? Math.PI : 0); ctx.restore(); });
  if (codes > 0) [[0.42, 0.5, 4], [0.33, 0.25, 3], [0.53, 0.25, 3], [0.2, 0.2, 2], [0.62, 0.55, 2], [0.12, 0.7, 1], [0.86, 0.75, 1], [0.35, 0.95, 0]].forEach(([x, y, k], i) => { const kk = pp(0, 0) || 1; const [px, py] = P(x, y); ctx.save(); ctx.globalAlpha *= codes; text(ctx, UN[k][0], px, py, fM(20, 700), DARK, 'center'); ctx.restore(); });
  ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; rrect(ctx, B.x, B.y, B.w, B.h, 12); ctx.stroke(); }
// ---------------------------------------------------------------- hook: Sheep Mountain 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a + 1)));
    EA.orbit(SS, -108.168, 44.628, 0, lerp(16, 10.5, k), lerp(200, 250, k), lerp(42, 30, k)); G3.renderSet(ctx, SS, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'SHEEP MOUNTAIN · WYOMING, AS', 'Antiklin yang tersingkap utuh');
    show(ctx, t, a + 1.2, 1e9, () => { const P = scr(SS, -108.168, 44.629, 0.05); tag(ctx, 'punggung antiklin', P[0], P[1] - 20, DARK, { size: 20, align: 'center' }); const Q = scr(SS, -108.113, 44.69, 0.02); if (Q[0] > 0 && Q[0] < W) tag(ctx, 'Sungai Bighorn', Q[0], Q[1], BLU, { size: 18, align: 'center' }); });
    const kp = pe(t, u(1), 0.7); if (kp > 0) { const B = { x: W - 820, y: 210, w: 760, h: 444 }; ctx.save(); ctx.globalAlpha = kp; ctx.translate((1 - kp) * 200, 0); panel(ctx, B.x - 12, B.y - 12, B.w + 24, B.h + 24, { acc: ACC }); geoMap(ctx, t, B, ease(clamp((t - u(1)) / 2.4)), { tsym: clamp((t - tw('simbol', u(1))) / 1.2), fault: clamp((t - tw('garis', u(1))) / 1.2), axis: clamp((t - tw('garis', u(1))) / 1.2), codes: 0 }); ctx.restore(); }
    const Q4 = [['batuan apa?', tw('batuan', u(3)), BRN], ['berapa umurnya?', tw('berapa', u(3)), PUR], ['miring ke mana?', tw('ke', u(3)), BLU], ['di mana patah?', tw('di', u(3)), RED]];
    Q4.forEach(([s, ti, c], i) => show(ctx, t, ti, 1e9, () => popAt(ctx, t, ti, W - 820 + 190 + (i % 2) * 380, 760 + Math.floor(i / 2) * 84, () => pill(ctx, s, 0, 0, c, 28))));
  }, { bg: false });
}
// ---------------------------------------------------------------- peta geologi + legend + strat column
function sPeta(ctx, t) {
  scene(ctx, t, 'peta', () => { const a = SC.peta[0]; const B = { x: 120, y: 230, w: 1080, h: 630 };
    const rv = ease(clamp((t - a - 0.3) / 3.2)); geoMap(ctx, t, B, rv, { tsym: clamp((t - tw('jurus', u(8))) / 1.6), fault: clamp((t - tw('sesar,', u(8))) / 1.2), axis: clamp((t - tw('sumbu', u(8))) / 1.2), codes: pe(t, u(7), 0.6) });
    // legend (u7): colour + code
    UN.forEach(([c, nm, age, col], i) => { const ti = u(7) + 0.3 + i * 0.35; const k = pp(t, ti); if (k <= 0) return; const y = 260 + i * 70; ctx.save(); ctx.globalAlpha *= Math.min(1, k); ctx.fillStyle = col; rrect(ctx, 1250, y, 70, 50, 6); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.stroke(); text(ctx, c, 1285, y + 33, fM(20, 700), DARK, 'center'); text(ctx, nm, 1340, y + 22, fS(22, 700), D.fg); text(ctx, age, 1340, y + 46, fM(16, 700), D.muted); ctx.restore(); });
    // symbols legend (u8)
    const ks = pe(t, tw('jurus', u(8)), 0.5); if (ks > 0) { ctx.save(); ctx.globalAlpha *= ks; const y0 = 700; tSym(ctx, 1290, y0, 0, 30, 1.1, DARK, false); text(ctx, 'jurus & kemiringan', 1340, y0 + 8, fM(18, 700), D.fg); ctx.restore(); }
    show(ctx, t, tw('sesar,', u(8)), 1e9, () => { ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1262, 760); ctx.lineTo(1318, 760); ctx.stroke(); text(ctx, 'sesar · fault', 1340, 768, fM(18, 700), D.fg); });
    show(ctx, t, tw('sumbu', u(8)), 1e9, () => { ctx.strokeStyle = DARK; ctx.lineWidth = 4; ctx.setLineDash([16, 6, 4, 6]); ctx.beginPath(); ctx.moveTo(1262, 820); ctx.lineTo(1318, 820); ctx.stroke(); ctx.setLineDash([]); text(ctx, 'sumbu antiklin', 1340, 828, fM(18, 700), D.fg); });
    // strat column builds bottom → top
    const kc = pe(t, tw('kolom', u(8)), 0.5); if (kc > 0) { const x0 = 1600, yb = 880, hh = 96; ctx.save(); ctx.globalAlpha *= kc; text(ctx, 'kolom stratigrafi', x0 - 10, 250, fM(18, 700), ACC); for (let i = 5; i >= 0; i--) { const ti = tw('tertua', u(8)) + (5 - i) * 0.45; const k = ease(pe(t, ti, 0.5)); if (k <= 0) continue; const y = yb - (6 - i) * hh; ctx.fillStyle = UN[i][3]; ctx.fillRect(x0, y + hh * (1 - k), 150, hh * k); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y + hh * (1 - k), 150, hh * k); if (k > 0.8) text(ctx, UN[i][0], x0 + 75, y + hh / 2 + 8, fM(22, 700), DARK, 'center'); }
      show(ctx, t, tw('tertua', u(8)), 1e9, () => text(ctx, 'tertua ↓', x0 + 160, yb - 20, fM(18, 700), RED)); show(ctx, t, tw('termuda', u(8)), 1e9, () => text(ctx, 'termuda ↑', x0 + 160, yb - 6 * hh + 30, fM(18, 700), GRN)); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Peta geologi', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'geologic map', 500, 150, fF(36), PUR));
    show(ctx, t, tw('warna', u(7)), 1e9, () => tag(ctx, 'satu warna + satu kode = satu satuan batuan', 120, 920, ACC, { size: 22 }));
  });
}
// ---------------------------------------------------------------- strike & dip in 3-D → T symbol
const STK = 40 * Math.PI / 180, DIP = 30 * Math.PI / 180;
function sJurus(ctx, t) {
  scene(ctx, t, 'jurus', () => { const a = SC.jurus[0]; const cx = 860, cy = 610;
    const top = ease(pe(t, u(14) + 0.2, 2.4)); // camera rises to map view
    const yaw = lerp(lerp(-0.55, 0.25, clamp((t - a) / 22)), 0, top); const pit = lerp(0.42, Math.PI / 2, top); const S = lerp(300, 240, top);
    const P = (x, y, z) => { const x1 = x * Math.cos(yaw) - z * Math.sin(yaw), z1 = x * Math.sin(yaw) + z * Math.cos(yaw); return [cx + x1 * S, cy - (y * Math.cos(pit) + z1 * Math.sin(pit)) * S]; };
    const sv = [Math.sin(STK), 0, Math.cos(STK)], dv = [Math.cos(STK), 0, -Math.sin(STK)]; // x=east, z=north
    const dd = [dv[0] * Math.cos(DIP), -Math.sin(DIP), dv[2] * Math.cos(DIP)]; const Lp = 1.1;
    const LP = (s, b) => P(sv[0] * s * Lp + dd[0] * b * Lp, dd[1] * b * Lp, sv[2] * s * Lp + dd[2] * b * Lp);
    const quad = (pts, fill, stroke) => { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); } };
    const hW = lerp(-0.7, 0, ease(pe(t, u(10) + 1.2, 2.2))); const wOn = pe(t, u(10) + 0.8, 0.6); const bCut = clamp(-hW / (Lp * Math.sin(DIP)), -1, 1);
    const layer = (b0, b1, a_) => { ctx.save(); ctx.globalAlpha *= a_; quad([LP(-1, b0), LP(1, b0), LP(1, b1), LP(-1, b1)], '#D9B77A', 'rgba(90,60,30,0.5)'); ctx.strokeStyle = 'rgba(120,80,40,0.35)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { const b = lerp(b0, b1, i / 6); ctx.beginPath(); ctx.moveTo(...LP(-1, b)); ctx.lineTo(...LP(1, b)); ctx.stroke(); } ctx.restore(); };
    const kL = pe(t, a + 0.3, 0.8); const fadeL = 1 - 0.75 * top;
    // north arrow on the horizontal plane
    const kN = pe(t, u(12), 0.5); if (kN > 0) { ctx.save(); ctx.globalAlpha *= kN; const o = P(0, 0, 0), n = P(0, 0, 1.5); arrow(ctx, o[0], o[1], n[0], n[1], DARK, 5, 18); text(ctx, 'U', n[0] + 26, n[1] + 10, fS(30, 700), DARK, 'center'); ctx.restore(); }
    if (kL > 0) layer(bCut, 1, kL * fadeL); // part below water first
    if (wOn > 0) { ctx.save(); ctx.globalAlpha *= wOn * (1 - 0.6 * top); const Lw = 1.55; quad([P(-Lw, hW, -Lw), P(Lw, hW, -Lw), P(Lw, hW, Lw), P(-Lw, hW, Lw)], 'rgba(95,163,208,0.55)', 'rgba(46,94,154,0.6)'); ctx.restore(); }
    if (kL > 0) layer(-1, bCut, kL * fadeL);
    // strike line
    const kS = pe(t, u(11), 0.8); if (kS > 0) { const A0 = LP(-1.25 * kS, 0), A1 = LP(1.25 * kS, 0); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...A0); ctx.lineTo(...A1); ctx.stroke(); ctx.lineCap = 'butt'; if (top < 0.5) { ctx.save(); ctx.globalAlpha *= 1 - top * 2; tag(ctx, 'JURUS · strike', A1[0] + 16, A1[1], RED, { size: 22 }); ctx.restore(); } }
    // azimuth arc N → strike
    const kA = pe(t, tw('utara', u(12)), 0.9); if (kA > 0 && top < 0.98) { ctx.save(); ctx.globalAlpha *= kA * (1 - top); ctx.strokeStyle = SUN; ctx.lineWidth = 5; ctx.beginPath(); for (let q = 0; q <= STK * kA; q += 0.02) ctx.lineTo(...P(Math.sin(q) * 0.75, 0, Math.cos(q) * 0.75)); ctx.stroke(); const m = P(Math.sin(STK / 2) * 0.95, 0, Math.cos(STK / 2) * 0.95); tag(ctx, 'U 40° T · N40°E', m[0] + 10, m[1] - 10, SUN, { size: 22 }); ctx.restore(); }
    // dip: vertical triangle perpendicular to strike
    const kD = pe(t, u(13), 0.9); if (kD > 0) { const h0 = P(0, 0, 0), h1 = P(dv[0] * 0.9, 0, dv[2] * 0.9), d1 = P(dd[0] * 0.9 / Math.cos(DIP), dd[1] * 0.9 / Math.cos(DIP), dd[2] * 0.9 / Math.cos(DIP)); ctx.save(); ctx.globalAlpha *= kD * (1 - top); ctx.fillStyle = 'rgba(106,79,176,0.18)'; ctx.beginPath(); ctx.moveTo(...h0); ctx.lineTo(...h1); ctx.lineTo(...d1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = PUR; ctx.lineWidth = 4; ctx.setLineDash([10, 6]); ctx.beginPath(); ctx.moveTo(...h0); ctx.lineTo(...h1); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...h0); ctx.lineTo(...d1); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); for (let q = 0; q <= DIP; q += 0.02) { const r = 0.4; ctx.lineTo(...P(dv[0] * Math.cos(q) * r, -Math.sin(q) * r, dv[2] * Math.cos(q) * r)); } ctx.stroke(); const m = P(dv[0] * 0.55, -0.12, dv[2] * 0.55); tag(ctx, 'KEMIRINGAN 30° · dip', m[0] + 20, m[1] + 40, PUR, { size: 22 }); const q = P(0.1, 0, 0.0); show(ctx, t, tw('tegak', u(13)), 1e9, () => { ctx.strokeStyle = PUR; ctx.lineWidth = 3; const c0 = P(dv[0] * 0.12, 0, dv[2] * 0.12), c1 = P(dv[0] * 0.12 + sv[0] * 0.12, 0, dv[2] * 0.12 + sv[2] * 0.12), c2 = P(sv[0] * 0.12, 0, sv[2] * 0.12); ctx.beginPath(); ctx.moveTo(...c0); ctx.lineTo(...c1); ctx.lineTo(...c2); ctx.stroke(); text(ctx, '⊥ jurus', q[0] - 60, q[1] + 50, fM(20, 700), PUR); }); ctx.restore(); }
    // the T forms from the top view
    if (top > 0.6) { const kT = clamp((top - 0.6) / 0.4); const o = P(0, 0, 0), e = P(dv[0] * 0.45, 0, dv[2] * 0.45); ctx.save(); ctx.globalAlpha *= kT; ctx.strokeStyle = DARK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...LP(-0.7, 0)); ctx.lineTo(...LP(0.7, 0)); ctx.moveTo(...o); ctx.lineTo(...e); ctx.stroke(); ctx.lineCap = 'butt'; text(ctx, '30', e[0] + 30, e[1] + 46, fS(56, 700), DARK, 'center'); ctx.restore();
      show(ctx, t, tw('panjang', u(15)), 1e9, () => { const A1 = LP(0.7, 0); tag(ctx, 'garis panjang = arah jurus', A1[0] + 20, A1[1] - 20, RED, { size: 22 }); });
      show(ctx, t, tw('pendek', u(15)), 1e9, () => tag(ctx, 'garis pendek = arah miring', e[0] + 40, e[1] - 10, PUR, { size: 22 }));
      show(ctx, t, tw('angkanya', u(15)), 1e9, () => tag(ctx, 'angka = besar sudut', e[0] + 70, e[1] + 60, DARK, { size: 22 })); }
    if (PL.on) return; headline(ctx, 'Jurus dan kemiringan', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'strike and dip', 760, 150, fF(36), PUR));
    show(ctx, t, u(14), 1e9, () => { panel(ctx, 1440, 830, 400, 130, { acc: DARK }); text(ctx, 'simbol di peta', 1470, 880, fM(18, 700), D.muted); tSym(ctx, 1510, 925, 0, 30, 1.2, DARK, false); text(ctx, '= huruf T', 1580, 935, fS(30, 700), DARK); });
  });
}
// ---------------------------------------------------------------- fold block diagram: map on top, cross-section on the front
function foldBlock(ctx, t, { amp = 1, thr = 0, ox = 380, oy = 470, w = 1100, h = 360, dpx = 300, dpy = -190, tsym = 1, labels = 1 } = {}) {
  const NL = 7, th = 70; const ytop = 150; // block height axis: y=0 bottom, up positive (px)
  const yk = (k, x) => k * th - 120 + amp * 150 * Math.cos((x - 0.5) * Math.PI * 2) + (x > 0.74 ? thr : 0); // boundary below layer k
  const unitTop = (x) => { for (let k = NL - 1; k >= 0; k--) if (yk(k, x) <= ytop) return k; return 0; };
  const col = (k) => UN[clamp(5 - k, 0, 5)][3];
  const F = (x, y) => [ox + x * w, oy + h - y * (h / ytop)];
  // top face (skewed): strips across x, constant along depth (cylindrical fold)
  const T = (x, z) => [ox + x * w + z * dpx, oy + z * dpy];
  const N = 120; for (let i = 0; i < N; i++) { const x0 = i / N, x1 = (i + 1) / N; ctx.fillStyle = col(unitTop((x0 + x1) / 2)); ctx.beginPath(); ctx.moveTo(...T(x0, 0)); ctx.lineTo(...T(x1, 0)); ctx.lineTo(...T(x1, 1)); ctx.lineTo(...T(x0, 1)); ctx.closePath(); ctx.fill(); }
  // contacts on the top face
  ctx.strokeStyle = 'rgba(40,30,20,0.7)'; ctx.lineWidth = 2; for (let i = 1; i < 400; i++) { const x = i / 400; if (unitTop(x) !== unitTop(x - 1 / 400)) { ctx.beginPath(); ctx.moveTo(...T(x, 0)); ctx.lineTo(...T(x, 1)); ctx.stroke(); } }
  // right face
  const Rf = (y, z) => [ox + w + z * dpx, oy + h - y * (h / ytop) + z * dpy];
  for (let k = 0; k < NL; k++) { const y0 = k === 0 ? 0 : clamp(yk(k, 1), 0, ytop), y1 = clamp(k < NL - 1 ? yk(k + 1, 1) : ytop, 0, ytop); if (y1 <= y0) continue; ctx.fillStyle = mixC(col(k).slice(0, 7), '#000000', 0.18); ctx.beginPath(); ctx.moveTo(...Rf(y0, 0)); ctx.lineTo(...Rf(y1, 0)); ctx.lineTo(...Rf(y1, 1)); ctx.lineTo(...Rf(y0, 1)); ctx.closePath(); ctx.fill(); }
  // front face: layers clipped to the block
  ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, w, h); ctx.clip(); ctx.fillStyle = col(0); ctx.fillRect(ox, oy, w, h);
  for (let k = 1; k < NL; k++) { ctx.fillStyle = col(k); ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200; ctx.lineTo(...F(x, yk(k, x))); } ctx.lineTo(...F(1, ytop + 400)); ctx.lineTo(...F(0, ytop + 400)); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,20,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200; ctx.lineTo(...F(x, yk(k, x))); } ctx.stroke(); }
  ctx.restore();
  if (thr !== 0) { ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...F(0.74, 0)); ctx.lineTo(...F(0.74, ytop)); ctx.lineTo(...T(0.74, 1)); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(ox, oy, w, h); ctx.beginPath(); ctx.moveTo(...T(0, 0)); ctx.lineTo(...T(0, 1)); ctx.lineTo(...T(1, 1)); ctx.lineTo(...Rf(0, 1)); ctx.lineTo(...Rf(0, 0)); ctx.moveTo(...T(1, 1)); ctx.lineTo(...T(1, 0)); ctx.stroke();
  // dip symbols on the top face (dip direction from the fold limb slope)
  if (tsym > 0) [0.12, 0.3, 0.7, 0.88].forEach((x, i) => { const s = -Math.sin((x - 0.5) * Math.PI * 2) * amp; if (Math.abs(s) < 0.2) return; const [px, py] = T(x, 0.5); ctx.save(); ctx.globalAlpha *= tsym; ctx.strokeStyle = DARK; ctx.lineWidth = 5; ctx.lineCap = 'round'; const sx = dpx / Math.hypot(dpx, dpy) * 26, sy = dpy / Math.hypot(dpx, dpy) * 26; ctx.beginPath(); ctx.moveTo(px - sx, py - sy); ctx.lineTo(px + sx, py + sy); ctx.moveTo(px, py); ctx.lineTo(px + (s > 0 ? -1 : 1) * 20, py); ctx.stroke(); ctx.lineCap = 'butt'; ctx.restore(); });
  if (labels) { const k0 = unitTop(0.5); return { mid: T(0.5, 0.5), k0, F, T }; } return { F, T };
}
function sLipat(ctx, t) {
  scene(ctx, t, 'lipatan', () => { const a = SC.lipatan[0];
    const toSyn = ease(pe(t, u(19) + 0.4, 2.2)); const amp = lerp(1, -1, toSyn) * ease(pe(t, a + 0.2, 1.4)); const thr = -70 * ease(pe(t, u(20) + 0.8, 1.6));
    const r = foldBlock(ctx, t, { amp, thr, tsym: pe(t, u(17) + 1.6, 0.6) });
    const kk = UN[clamp(5 - r.k0, 0, 5)];
    show(ctx, t, tw('simetris', u(17)), u(19) + 0.3, () => { const L = r.T(0.18, 1.05), Rr = r.T(0.82, 1.05); tag(ctx, 'berulang', L[0], L[1] - 20, DARK, { size: 20, align: 'center' }); tag(ctx, 'berulang', Rr[0], Rr[1] - 20, DARK, { size: 20, align: 'center' }); });
    show(ctx, t, tw('menjauhi', u(17)), u(19) + 0.3, () => { const [x, y] = r.T(0.5, -0.12); tag(ctx, '← miring menjauhi garis tengah →', x, y + 70, BLU, { size: 22, align: 'center' }); });
    show(ctx, t, u(18), u(19) + 0.3, () => { const [x, y] = r.mid; popAt(ctx, t, u(18), x, y - 70, () => pill(ctx, `${kk[2]} · TERTUA di tengah`, 0, 0, RED, 28)); });
    show(ctx, t, u(19) + 1.6, u(20) + 0.6, () => { const [x, y] = r.mid; tag(ctx, '→ miring menuju tengah ←', x, y + 160, BLU, { size: 22, align: 'center' }); popAt(ctx, t, u(19) + 1.6, x, y - 70, () => pill(ctx, `${kk[2]} · TERMUDA di tengah`, 0, 0, GRN, 28)); });
    show(ctx, t, u(20) + 1.2, 1e9, () => { const [x, y] = r.F(0.74, 0); tag(ctx, 'SESAR · satuan terputus & tergeser', x - 200, y + 60, RED, { size: 22 }); });
    const nm = t < u(19) + 1 ? ['ANTIKLIN', 'anticline', ACC] : ['SINKLIN', 'syncline', BLU];
    if (PL.on) return; headline(ctx, 'Lipatan dari peta', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, u(17), 1e9, () => { text(ctx, nm[0], 760, 150, fS(52, 700), nm[2]); text(ctx, nm[1], 1040, 150, fF(30), PUR); });
    show(ctx, t, a + 0.6, 1e9, () => { text(ctx, 'PETA (permukaan)', 1500, 330, fM(18, 700), D.muted); text(ctx, 'PENAMPANG (irisan tegak)', 380, 870, fM(18, 700), D.muted); });
  });
}
// ---------------------------------------------------------------- cross-section, five steps
const LC = ['#E2C68E', '#B98B52', '#D6B072', '#9C7A52'];
function section(ctx, t, B, { hiL = 0, hiCut = 0, hiEro = 0, hiAur = 0, chain = 0, lab = 1 } = {}) {
  const X = (x) => B.x + x * B.w, Y = (y) => B.y + B.h - y * B.h; // y in 0..1 up
  const ero = 0.66; const tilt = 0.22; const yb = (k, x) => (k >= 4 ? 2 : 0.1 + k * 0.17 + tilt * (x - 0.5) + (x > 0.62 ? -0.09 : 0));
  ctx.save(); rrect(ctx, B.x, B.y, B.w, B.h, 8); ctx.clip(); ctx.fillStyle = '#7E6A55'; ctx.fillRect(B.x, B.y, B.w, B.h);
  for (let k = 0; k < 4; k++) { ctx.fillStyle = LC[k]; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const x = i / 100; ctx.lineTo(X(x), Y(Math.min(ero, yb(k, x)))); } for (let i = 100; i >= 0; i--) { const x = i / 100; ctx.lineTo(X(x), Y(Math.min(ero, yb(k + 1, x)))); } ctx.closePath(); ctx.fill(); if (hiL > 0 && hiL < 2) { ctx.fillStyle = `rgba(255,255,255,${0.25 * Math.sin(Math.PI * clamp(hiL - k * 0.2))})`; ctx.fill(); } }
  // erosion surface + young cover E
  ctx.fillStyle = '#EAD9A8'; ctx.fillRect(X(0), Y(0.86), B.w, Y(ero) - Y(0.86)); ctx.strokeStyle = hiEro > 0 ? mixC('#3A2A1A', '#C8452B', hiEro) : '#3A2A1A'; ctx.lineWidth = hiEro > 0 ? 7 : 4; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const x = i / 60; ctx.lineTo(X(x), Y(ero + 0.008 * Math.sin(x * 40))); } ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 70; i++) { ctx.beginPath(); ctx.arc(X(R(i)), Y(ero + 0.02 + R(i + 9) * 0.17), 3, 0, 7); ctx.fill(); }
  // fault (cuts A–D, not E)
  ctx.strokeStyle = hiCut > 0 ? mixC('#3A2A1A', '#C8452B', hiCut) : '#3A2A1A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X(0.62), Y(0)); ctx.lineTo(X(0.62), Y(ero)); ctx.stroke();
  // aureole + dike (cuts everything incl. E)
  if (hiAur > 0) { ctx.fillStyle = `rgba(200,69,43,${0.35 * hiAur})`; ctx.beginPath(); ctx.moveTo(X(0.27), Y(0)); ctx.lineTo(X(0.36), Y(0.86)); ctx.lineTo(X(0.21), Y(0.86)); ctx.lineTo(X(0.17), Y(0)); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#B5443A'; ctx.beginPath(); ctx.moveTo(X(0.215), Y(0)); ctx.lineTo(X(0.235), Y(0)); ctx.lineTo(X(0.30), Y(0.86)); ctx.lineTo(X(0.27), Y(0.86)); ctx.closePath(); ctx.fill(); if (hiCut > 0) { ctx.strokeStyle = `rgba(232,69,43,${hiCut})`; ctx.lineWidth = 5; ctx.stroke(); }
  ctx.fillStyle = '#CFE3EF'; ctx.fillRect(X(0), B.y, B.w, Y(0.86) - B.y); ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; rrect(ctx, B.x, B.y, B.w, B.h, 8); ctx.stroke();
  if (lab) { [['A', 0], ['B', 1], ['C', 2], ['D', 3]].forEach(([s, k]) => { const kk = hiL > k * 0.2 ? 1 : 0.0; if (kk <= 0) return; const x = 0.8; text(ctx, s, X(x), Y((yb(k, x) + Math.min(ero, yb(k + 1, x))) / 2) + 12, fS(34, 700), DARK, 'center'); }); if (lab > 1) { text(ctx, 'E', X(0.8), Y(0.77), fS(36, 700), DARK, 'center'); text(ctx, 'I', X(0.255) + 34, Y(0.3), fS(36, 700), '#fff', 'center'); text(ctx, 'F', X(0.62) + 30, Y(0.2), fS(36, 700), '#fff', 'center'); } } }
function sPenampang(ctx, t) {
  scene(ctx, t, 'penampang', () => { const a = SC.penampang[0]; const B = { x: 120, y: 250, w: 1040, h: 640 };
    const rv = ease(pe(t, a + 0.2, 1.6)); ctx.save(); ctx.beginPath(); ctx.rect(B.x - 10, B.y + B.h * (1 - rv) - 10, B.w + 20, B.h * rv + 20); ctx.clip();
    section(ctx, t, B, { hiL: t > u(23) ? (t - u(23)) * 0.5 : 0, hiCut: t > u(24) && t < u(25) ? 0.5 + 0.5 * Math.sin((t - u(24)) * 5) : 0, hiEro: t > u(25) && t < u(26) ? 0.5 + 0.5 * Math.sin((t - u(25)) * 5) : 0, hiAur: clamp((t - u(26)) / 0.8) * (t < u(28) ? 1 : 0.5), lab: t > u(24) ? 2 : 1 }); ctx.restore();
    show(ctx, t, a + 0.4, 1e9, () => tag(ctx, 'irisan tegak di bawah permukaan', B.x, B.y - 20, ACC, { size: 20 }));
    const ST = [['1', 'superposisi: bawah → atas', u(23), 'A → B → C → D'], ['2', 'yang memotong lebih muda', u(24), 'sesar F, intrusi I'], ['3', 'bidang erosi / ketidakselarasan', u(25), 'E lebih muda dari semua di bawahnya'], ['4', 'efek kontak', u(26), 'hornfels / marmer di sekitar I'], ['5', 'tulis urutan dengan panah', u(28), 'baru pilih jawaban']];
    ST.forEach(([n, s, ti, sub], i) => { const k = pp(t, ti); if (k <= 0) return; const y = 260 + i * 128; const on = t >= ti && (i === 4 || t < ST[i + 1][2]); ctx.save(); ctx.globalAlpha *= Math.min(1, k) * (on ? 1 : 0.55); panel(ctx, 1220, y, 600, 110, { acc: on ? ACC : D.line }); ctx.fillStyle = on ? ACC : '#B8AE9C'; ctx.beginPath(); ctx.arc(1275, y + 55, 30, 0, 7); ctx.fill(); text(ctx, n, 1275, y + 67, fS(32, 700), '#fff', 'center'); text(ctx, s, 1325, y + 48, fS(25, 700), D.fg); text(ctx, sub, 1325, y + 84, fM(18, 700), D.muted); ctx.restore(); });
    show(ctx, t, tw('marmer', u(27)), u(28), () => { tag(ctx, 'batuan terpanggang → intrusi lebih muda', B.x + 160, B.y + B.h + 50, RED, { size: 22 }); });
    const kc = pe(t, u(28) + 0.8, 0.5); if (kc > 0) { const L = ['A', 'B', 'C', 'D', 'F', 'erosi', 'E', 'I']; ctx.save(); ctx.globalAlpha *= kc; panel(ctx, 120, 930, 1700, 100, { acc: DARK }); let x = 160; L.forEach((s, i) => { const k = pp(t, u(28) + 0.9 + i * 0.32); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k); text(ctx, s, x, 994, fS(40, 700), i === 5 ? RED : DARK); ctx.font = fS(40, 700); const w = ctx.measureText(s).width; if (i < L.length - 1) arrow(ctx, x + w + 18, 980, x + w + 80, 980, ACC, 5, 14); ctx.restore(); ctx.font = fS(40, 700); x += ctx.measureText(s).width + 110; }); ctx.restore(); }
    if (PL.on) return; headline(ctx, 'Penampang geologi', 120, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'geologic cross-section', 670, 150, fF(36), PUR));
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  if (k === 0) { foldBlock(ctx, t, { amp: 1, ox: 360, oy: 380, w: 1100, h: 380, tsym: 1 }); return; }
  if (k === 1) { geoMap(ctx, t, { x: 0, y: 0, w: W, h: H }, 1, { tsym: 1, fault: 1, axis: 1, codes: 0 }); return; }
  section(ctx, t, { x: 160, y: 140, w: 1600, h: 800 }, { hiL: 1, lab: 2 }); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-16', title: 'Membaca Peta dan Penampang Geologi', sub: 'warna & kode satuan · jurus dan kemiringan · antiklin vs sinklin · sesar · penampang 5 langkah', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 4 · Waktu geologi', next: 'B05-17 · Magma dan Tipe Erupsi',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['peta', 6], ['jurus', 9], ['lipatan', 16], ['penampang', 21], ['soal', 29], ['jebakan', 39], ['ringkas', 49], ['outro', 54]],
  TERMS: [['Peta geologi', 'geologic map', '', 6], ['Jurus & kemiringan', 'strike and dip', '', 9], ['Antiklin', 'anticline', '', 17], ['Sinklin', 'syncline', '', 19], ['Sesar', 'fault', '', 20], ['Penampang geologi', 'geologic cross-section', '', 21]],
  soal: {
    q: 'Pada sebuah peta geologi, satuan batuan berumur Oligosen tersingkap di bagian tengah, diapit satuan berumur Miosen di sisi barat dan timur. Simbol kemiringan di kedua sisi menunjukkan lapisan miring menjauhi bagian tengah. Struktur geologi di daerah itu adalah?',
    opts: ['Sinklin', 'Antiklin', 'Graben', 'Ketidakselarasan bersudut', 'Sesar geser'], ans: 1, optFs: 32,
    ansT: () => u(35),
    steps: () => [[u(36), 'Oligosen lebih TUA daripada Miosen → tertua di tengah', 0, 28], [u(37), 'miring menjauhi tengah → antiklin yang puncaknya tererosi', 1, 28], [u(38), 'termuda di tengah + miring menuju tengah → sinklin', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(41), 'Aliran lava = sill (sama-sama lembaran sejajar lapisan)', 'Sill memanggang atas & bawah; lava hanya bawah, lapisan atasnya memuat pecahan lava', u(43)], [u(47), 'Kemiringan diukur searah jurus', 'Kemiringan diukur TEGAK LURUS jurus; jurus = garis horizontal', u(48)]] },
  ringkas: { items: () => [[u(50), 'Peta geologi: warna & kode satuan, simbol T, sesar, lipatan, kolom stratigrafi'], [u(51), 'Jurus = perpotongan lapisan dengan bidang horizontal; kemiringan ⊥ jurus'], [u(52), 'Antiklin: tertua di tengah, miring menjauh · Sinklin: termuda di tengah'], [u(53), 'Penampang: superposisi → potong-memotong → ketidakselarasan → efek kontak → panah']] },
  scenes: { hero: sHero, hook: sHook, peta: sPeta, jurus: sJurus, lipatan: sLipat, penampang: sPenampang },
  async init() { MAP = buildMap();
    await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('sheepm'); SS = EA.earthSet(Sd, { exag: 2.2, sunEl: 34, sunAz: 120, fogNear: 14, fogFar: 46, exposure: 1.05 }); },
});
