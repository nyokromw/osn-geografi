// B05-10 · Siklus Batuan · OSNGEO.id — Bab 5 (kit4): Merapi 3-D (lava → batu sungai), perjalanan sebutir batuan, tiga kelompok batuan (animasi pembentukan), penampang lanskap dengan "paket batuan" yang berkeliling siklus + diagram siklus menyala, jalan pintas, dua sumber energi (Bumi terpotong + globe disinari matahari), subduksi & tumbukan, Puncak Jaya 3-D.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as T from './lib/tect.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag } from './lib/kit4.js';
import { arrow, dot, pill } from './lib/geo5.js';
const { W, H, E, lerp, clamp, text, rrect } = M;
const DUR = 308.2;
const ACC = '#2F7A6A', RED = '#C8452B', BLU = '#2E5E9A', GRN = '#2F8A55', SUN = '#E9A520', DARK = '#2A2418', BRN = '#7A4A20', OCE = '#1F4E8C', MET = '#5B5F8A';
const ease = E.inOutSine;
const popAt = (ctx, t, t0, x, y, fn, d = 0.5) => pop(ctx, t, t0, x, y, () => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); }, d);
let SM = null, SJ = null, W110 = null;
const scr = (S, lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mixC = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
const pp = (t, t0, d = 0.5) => (pe(t, t0, d) <= 0 ? 0 : E.outBack(pe(t, t0, d)));
// ---------------------------------------------------------------- rock icons
const RC = { magma: ['Magma', '#E2531F'], beku: ['Batuan beku', '#B9A9A0'], sedimen: ['Sedimen', '#D9C08A'], sed: ['Batuan sedimen', '#CDAA6C'], met: ['Batuan metamorf', '#7D7F9C'] };
function rockIcon(ctx, x, y, r, ty, t = 0) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  if (ty === 'magma') { const g = ctx.createRadialGradient(x, y - r * 0.3, 2, x, y, r); g.addColorStop(0, '#FFD27A'); g.addColorStop(0.6, '#F0742B'); g.addColorStop(1, '#A8301A'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); for (let i = 0; i < 6; i++) { const ph = (t * 0.4 + R(i)) % 1; ctx.fillStyle = `rgba(255,240,180,${0.6 * (1 - ph)})`; ctx.beginPath(); ctx.arc(x + (R(i + 3) - 0.5) * r * 1.4, y + r - ph * 2 * r, r * 0.08, 0, 7); ctx.fill(); } }
  else if (ty === 'beku') { ctx.fillStyle = '#C9BBB2'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); for (let i = 0; i < 60; i++) { const c = R(i * 3) < 0.25 ? '#2A2420' : R(i * 3) < 0.55 ? '#E6A58E' : '#F2F0EA'; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + (R(i) - 0.5) * 2 * r, y + (R(i + 50) - 0.5) * 2 * r, r * (0.05 + 0.07 * R(i + 9)), 0, 7); ctx.fill(); } }
  else if (ty === 'sedimen') { ctx.fillStyle = '#EADCB8'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); for (let i = 0; i < 40; i++) { ctx.fillStyle = mixC('#C9A66B', '#8E6B3E', R(i + 2)); ctx.beginPath(); ctx.arc(x + (R(i) - 0.5) * 2 * r, y + (R(i + 40) - 0.5) * 2 * r, r * (0.07 + 0.06 * R(i + 7)), 0, 7); ctx.fill(); } }
  else if (ty === 'sed') { const B = ['#E2C68E', '#C9A465', '#B78B52', '#DDBB7C', '#A97C48', '#D6B072']; for (let i = 0; i < 8; i++) { ctx.fillStyle = B[i % B.length]; ctx.fillRect(x - r, y - r + i * r / 4, 2 * r, r / 4 + 1); } ctx.fillStyle = 'rgba(80,60,30,0.5)'; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.arc(x + (R(i) - 0.5) * 2 * r, y + (R(i + 5) - 0.5) * 2 * r, r * 0.03, 0, 7); ctx.fill(); } }
  else { ctx.fillStyle = '#8D8FAA'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 2 ? '#4E5070' : '#C9CADB'; ctx.lineWidth = r * 0.1; ctx.beginPath(); for (let xx = -r; xx <= r; xx += r / 10) { const yy = y - r + i * r / 4 + Math.sin(xx / r * 4 + i) * r * 0.08; xx === -r ? ctx.moveTo(x + xx, yy) : ctx.lineTo(x + xx, yy); } ctx.stroke(); } }
  ctx.restore(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
// ---------------------------------------------------------------- the cycle diagram
const CN = ['magma', 'beku', 'sedimen', 'sed', 'met'];
const CE = [['kristalisasi', 'crystallization'], ['pelapukan & erosi', 'weathering & erosion'], ['litifikasi', 'lithification'], ['metamorfisme', 'metamorphism'], ['peleburan', 'melting']];
const cpos = (cx, cy, r, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
function curve(ctx, A, B, bend, col, w, p, hs = 16) { if (p <= 0) return; const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1]; const C = [mx - dy * bend, my + dx * bend]; const q = (s) => [(1 - s) * (1 - s) * A[0] + 2 * (1 - s) * s * C[0] + s * s * B[0], (1 - s) * (1 - s) * A[1] + 2 * (1 - s) * s * C[1] + s * s * B[1]]; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); for (let s = 0; s <= p + 1e-6; s += 0.02) { const [x, y] = q(Math.min(s, p)); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.lineCap = 'butt'; const [x1, y1] = q(p), [x0, y0] = q(Math.max(0, p - 0.03)); const an = Math.atan2(y1 - y0, x1 - x0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1 + Math.cos(an) * hs * 0.4, y1 + Math.sin(an) * hs * 0.4); ctx.lineTo(x1 - Math.cos(an - 0.5) * hs, y1 - Math.sin(an - 0.5) * hs); ctx.lineTo(x1 - Math.cos(an + 0.5) * hs, y1 - Math.sin(an + 0.5) * hs); ctx.closePath(); ctx.fill(); return q(0.5); }
function cycleD(ctx, cx, cy, r, t, { on = -1, k = 1, sc = 1, labels = 1, spin = 0, nodesK = null } = {}) { ctx.save(); ctx.globalAlpha *= k; const nr = 62 * sc;
  CN.forEach((_, i) => { const A = cpos(cx, cy, r, i), B = cpos(cx, cy, r, (i + 1) % 5); const ux = B[0] - A[0], uy = B[1] - A[1], L = Math.hypot(ux, uy); const A2 = [A[0] + ux / L * (nr + 8), A[1] + uy / L * (nr + 8)], B2 = [B[0] - ux / L * (nr + 14), B[1] - uy / L * (nr + 14)]; const hot = i === on; const p = spin ? clamp(((t * 0.5 - i * 0.2) % 1.6)) : 1;
    const m = curve(ctx, A2, B2, -0.18, hot ? RED : '#9B9080', (hot ? 9 : 5) * sc, spin ? 1 : 1, 18 * sc); if (hot) { const ph = (t * 0.8) % 1; const s = ph; const mx = (A2[0] + B2[0]) / 2, my = (A2[1] + B2[1]) / 2, dx = B2[0] - A2[0], dy = B2[1] - A2[1]; const C = [mx + dy * 0.18, my - dx * 0.18]; const x = (1 - s) * (1 - s) * A2[0] + 2 * (1 - s) * s * C[0] + s * s * B2[0], y = (1 - s) * (1 - s) * A2[1] + 2 * (1 - s) * s * C[1] + s * s * B2[1]; dot(ctx, x, y, 8 * sc, '#fff'); dot(ctx, x, y, 5 * sc, RED); }
    if (labels && m) { const ox = m[0] - cx, oy = m[1] - cy, ol = Math.hypot(ox, oy) || 1; const lx = m[0] + ox / ol * 40 * sc, ly = m[1] + oy / ol * 40 * sc; ctx.font = fM(17 * sc, 700); text(ctx, CE[i][0], lx, ly, fM(17 * sc, 700), hot ? RED : D.muted, 'center'); if (hot) text(ctx, CE[i][1], lx, ly + 24 * sc, fF(18 * sc), ACC, 'center'); } });
  CN.forEach((ty, i) => { const [x, y] = cpos(cx, cy, r, i); const kk = nodesK ? nodesK[i] : 1; if (kk <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(kk, kk); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, nr + 6, 0, 7); ctx.fill(); rockIcon(ctx, 0, 0, nr, ty, t); ctx.restore(); if (labels) { ctx.globalAlpha *= 1; tag(ctx, RC[ty][0], x, y + nr + 30 * sc, ty === 'magma' ? RED : DARK, { size: 18 * sc, align: 'center' }); } });
  ctx.restore(); }
// ---------------------------------------------------------------- hook: Merapi 3-D
function sMerapi(ctx, t) {
  scene(ctx, t, 'merapi', () => { const a = SC.merapi[0], b = SC.merapi[1], k = ease(clamp((t - a) / (b - a + 2)));
    EA.orbit(SM, 110.445, -7.56, 0.3, lerp(20, 15, k), lerp(-20, 10, k), lerp(30, 24, k)); G3.renderSet(ctx, SM, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'GUNUNG MERAPI · YOGYAKARTA', 'Dari lava menyala … ke batu di sungai');
    show(ctx, t, a + 0.6, 1e9, () => { const P = scr(SM, 110.446, -7.542, 0.1); const p = (t * 0.9) % 1; ctx.strokeStyle = '#F08A24'; ctx.globalAlpha = 1 - p; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(P[0], P[1], 12 + p * 30, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; dot(ctx, P[0], P[1], 9, RED); tag(ctx, 'kawah · lava', P[0] + 18, P[1] - 14, RED, { size: 22 }); });
    show(ctx, t, a + 1.6, 1e9, () => { const P = scr(SM, 110.474, -7.604, 0.05); dot(ctx, P[0], P[1], 8, '#fff'); tag(ctx, 'Kali Gendol · batu & pasir', P[0] + 16, P[1] - 14, BRN, { size: 22 }); const L = scr(SM, 110.40, -7.565, 0.05); dot(ctx, L[0], L[1], 8, '#fff'); tag(ctx, 'endapan aliran lava', L[0] - 16, L[1] - 14, DARK, { size: 20, align: 'right' }); });
  }, { bg: false });
}
// journey strip
const JR = [['lava', 'magma'], ['batu sungai', 'beku'], ['pasir dasar laut', 'sedimen'], ['batu baru', 'sed'], ['terlipat di pegunungan', 'met']];
function sJalan1(ctx, t) {
  scene(ctx, t, 'jalan1', () => { const a = SC.jalan1[0]; const TT = [a + 0.2, a + 1.0, tw('pasir', u(1)), tw('batu', tw('pasir', u(1))), tw('terlipat', u(1))];
    const y = 560; ctx.strokeStyle = D.line2; ctx.lineWidth = 6; ctx.setLineDash([2, 14]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(240, y); ctx.lineTo(1680, y); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
    let px = 240; JR.forEach(([s, ty], i) => { const x = 240 + i * 360; const k = pp(t, TT[i], 0.6); if (t >= TT[i]) px = lerp(px, x, 1); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 112, 0, 7); ctx.fill(); rockIcon(ctx, 0, 0, 104, ty, t); ctx.restore(); text(ctx, s, x, y + 170, fS(28, 700), D.fg, 'center'); text(ctx, RC[ty][0].toLowerCase(), x, y + 206, fM(18, 700), D.muted, 'center'); });
    let ix = 0; TT.forEach((x, i) => { if (t >= x) ix = i; }); const pr = ease(pe(t, TT[ix], 0.8)); const xx = 240 + Math.max(0, ix - 1) * 360 + (ix ? pr * 360 : 0); dot(ctx, xx, y - 150, 12, RED); arrow(ctx, xx, y - 140, xx, y - 118, RED, 4, 12);
    ctx.fillStyle = D.muted; text(ctx, 'jutaan tahun →', 1680, y + 290, fM(22, 700), D.muted, 'right'); const g = ctx.createLinearGradient(240, 0, 1680, 0); g.addColorStop(0, '#E2531F'); g.addColorStop(1, MET); ctx.fillStyle = g; rrect(ctx, 240, y + 250, 1440 * clamp((t - a) / (u(2) - a)), 10, 5); ctx.fill();
    if (PL.on) return; headline(ctx, 'Perjalanan sebutir batuan', 140, 150, 58, D.fg, t, a + 0.1);
  });
}
function sJudul(ctx, t) {
  scene(ctx, t, 'judul', () => { const a = SC.judul[0];
    ctx.save(); ctx.translate(1300, 600); ctx.rotate(t * 0.12); ctx.translate(-1300, -600); cycleD(ctx, 1300, 600, 300, t, { labels: 0, nodesK: CN.map((_, i) => pp(t, a + 0.2 + i * 0.25, 0.6)) }); ctx.restore();
    if (PL.on) return;
    show(ctx, t, a + 0.1, 1e9, () => { text(ctx, 'Batuan tidak abadi.', 140, 420, fS(72, 700), D.fg); }); show(ctx, t, u(3), 1e9, () => text(ctx, 'Terus berubah wujud — sangat pelan.', 140, 500, fS(36, 500), D.muted));
    show(ctx, t, u(5), 1e9, () => { popAt(ctx, t, u(5), 340, 680, () => pill(ctx, 'SIKLUS BATUAN', 0, 0, ACC, 44)); text(ctx, 'rock cycle', 140, 800, fF(44), ACC); });
  });
}
// ---------------------------------------------------------------- three groups (formation animations)
function formAnim(ctx, i, x, y, w, h, t) { ctx.save(); rrect(ctx, x, y, w, h, 14); ctx.clip(); const cx = x + w / 2, cy = y + h / 2;
  if (i === 0) { const ph = (t * 0.25) % 1; ctx.fillStyle = '#3A2F2A'; ctx.fillRect(x, y, w, h); const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 160); g.addColorStop(0, mixC('#FFD27A', '#9C8F88', ph)); g.addColorStop(1, mixC('#E2531F', '#6E6460', ph)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 190, 120, 0, 0, 7); ctx.fill(); for (let k = 0; k < 40; k++) { if (R(k) > ph * 1.2) continue; const c = R(k * 3) < 0.3 ? '#1F1B18' : R(k * 3) < 0.6 ? '#E6A58E' : '#F2F0EA'; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + (R(k + 1) - 0.5) * 320, cy + (R(k + 2) - 0.5) * 190, 6 + 6 * R(k + 4), 0, 7); ctx.fill(); } text(ctx, `${Math.round(lerp(1150, 650, ph))} °C`, x + 20, y + 40, fM(22, 700), '#FFD27A'); }
  else if (i === 1) { ctx.fillStyle = '#BFDCEB'; ctx.fillRect(x, y, w, h); const ph = (t * 0.2) % 1; const nl = Math.floor(ph * 8); const B = ['#E2C68E', '#C9A465', '#B78B52', '#DDBB7C', '#A97C48', '#D6B072', '#C8A96E', '#B58E5A']; for (let k = 0; k < nl; k++) { ctx.fillStyle = B[k]; ctx.fillRect(x, y + h - (k + 1) * 26, w, 26); } for (let k = 0; k < 30; k++) { const fy = ((t * 0.6 + R(k)) % 1) * (h - nl * 26); ctx.fillStyle = mixC('#C9A66B', '#7E5B32', R(k + 3)); ctx.beginPath(); ctx.arc(x + R(k + 7) * w, y + fy, 5, 0, 7); ctx.fill(); } }
  else { ctx.fillStyle = '#E9E6EE'; ctx.fillRect(x, y, w, h); const sq = 0.5 + 0.5 * Math.sin(t * 1.2); const bw = lerp(300, 220, sq), bh = lerp(160, 210, sq); ctx.fillStyle = '#9D9FB8'; ctx.fillRect(cx - bw / 2, cy - bh / 2, bw, bh); for (let k = 0; k < 8; k++) { ctx.strokeStyle = k % 2 ? '#4E5070' : '#D4D5E4'; ctx.lineWidth = lerp(3, 9, sq); ctx.beginPath(); for (let xx = -bw / 2; xx <= bw / 2; xx += 10) { const yy = cy - bh / 2 + (k + 0.5) * bh / 8 + Math.sin(xx * 0.05 + k) * 6 * sq; xx === -bw / 2 ? ctx.moveTo(cx + xx, yy) : ctx.lineTo(cx + xx, yy); } ctx.stroke(); } arrow(ctx, x + 10, cy, cx - bw / 2 - 8, cy, RED, 8, 22); arrow(ctx, x + w - 10, cy, cx + bw / 2 + 8, cy, RED, 8, 22); ctx.fillStyle = `rgba(232,90,40,${0.25 + 0.2 * sq})`; ctx.fillRect(x, y + h - 30, w, 30); text(ctx, 'panas + tekanan · tetap padat', cx, y + h - 9, fM(16, 700), '#fff', 'center'); }
  ctx.restore(); }
const TG = [['Batuan beku', 'igneous rock', 'magma / lava membeku', 'beku'], ['Batuan sedimen', 'sedimentary rock', 'endapan → dipadatkan', 'sed'], ['Batuan metamorf', 'metamorphic rock', 'panas & tekanan, tanpa melebur', 'met']];
function sTiga(ctx, t) {
  scene(ctx, t, 'tiga', () => { const a = SC.tiga[0];
    TG.forEach(([s, en, d, ty], i) => { const ti = u(7 + i); const k = pp(t, ti, 0.6); if (k <= 0) return; const x0 = 140 + i * 570, y0 = 260; ctx.save(); ctx.translate(x0 + 260, y0 + 300); ctx.scale(k, k); ctx.translate(-x0 - 260, -y0 - 300); ctx.fillStyle = '#fff'; rrect(ctx, x0, y0, 520, 640, 20); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); formAnim(ctx, i, x0 + 16, y0 + 16, 488, 330, t); rockIcon(ctx, x0 + 80, y0 + 430, 54, ty, t); text(ctx, s, x0 + 160, y0 + 420, fS(34, 700), D.fg); text(ctx, en, x0 + 160, y0 + 458, fF(26), ACC); text(ctx, d, x0 + 30, y0 + 560, fM(20, 700), D.muted); ctx.restore(); });
    if (PL.on) return;
    headline(ctx, 'Tiga kelompok batuan', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.6, 1e9, () => tag(ctx, 'dikelompokkan berdasarkan CARA TERBENTUK', 820, 140, DARK, { size: 20 }));
  });
}
// ---------------------------------------------------------------- the journey through a landscape (with live cycle diagram)
const LW = 1380;
const sf = (x) => x < 880 ? 610 - 270 * Math.exp(-(((x - 330) / 170) ** 2)) - 30 * Math.exp(-(((x - 600) / 90) ** 2)) : x < 1000 ? lerp(610, 790, ease((x - 880) / 120)) : 790;
const RIV = [[390, 380], [520, 520], [680, 595], [860, 612], [960, 720], [1150, 782]];
function along(P, s) { const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; } let r = s * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i]) { const k = r / L[i]; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; } r -= L[i]; } return P[P.length - 1]; }
function landscape(ctx, t, { layers = 0, cement = 0, heat = 0, squeeze = 0, rain = 0 } = {}) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, LW, H); ctx.clip();
  const sky = ctx.createLinearGradient(0, 0, 0, 640); sky.addColorStop(0, '#CFE3EF'); sky.addColorStop(1, '#F1F0EA'); ctx.fillStyle = sky; ctx.fillRect(0, 0, LW, H);
  ctx.fillStyle = '#6FA7C9'; ctx.fillRect(880, 640, LW - 880, 200);
  const g = ctx.createLinearGradient(0, 300, 0, H); g.addColorStop(0, '#B98F5E'); g.addColorStop(1, '#6E4A2E'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= LW; x += 10) ctx.lineTo(x, sf(x)); ctx.lineTo(LW, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7FA35A'; ctx.beginPath(); for (let x = 0; x <= 880; x += 10) ctx.lineTo(x, sf(x) - 1); for (let x = 880; x >= 0; x -= 10) ctx.lineTo(x, sf(x) + 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4F8FC0'; ctx.lineWidth = 6; ctx.beginPath(); RIV.slice(0, 4).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  const B = ['#E2C68E', '#C9A465', '#B78B52', '#DDBB7C', '#A97C48', '#D6B072', '#C8A96E']; for (let k = 0; k < layers; k++) { const kk = clamp(layers - k); ctx.fillStyle = B[k % B.length]; ctx.globalAlpha = kk; ctx.fillRect(980, 790 - (k + 1) * 18, LW - 980, 18); ctx.globalAlpha = 1; }
  const mg = ctx.createRadialGradient(330, 940, 10, 330, 940, 200); mg.addColorStop(0, '#FFD27A'); mg.addColorStop(0.5, '#F0742B'); mg.addColorStop(1, 'rgba(200,60,30,0)'); ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(330, 950, 230, 110, 0, 0, 7); ctx.fill();
  if (heat > 0) { const hg = ctx.createRadialGradient(1150, 990, 10, 1150, 990, 220); hg.addColorStop(0, `rgba(255,140,60,${0.7 * heat})`); hg.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = hg; ctx.fillRect(900, 780, 480, 300); }
  if (squeeze > 0) { const s = 20 * Math.sin(t * 3); arrow(ctx, 960 + s, 990, 1060, 990, RED, 8, 22, squeeze); arrow(ctx, LW - 20 - s, 990, 1240, 990, RED, 8, 22, squeeze); arrow(ctx, 1150, 840, 1150, 920, '#5B3A1E', 7, 20, squeeze); }
  if (rain > 0) { ctx.strokeStyle = `rgba(46,94,154,${0.6 * rain})`; ctx.lineWidth = 2; for (let i = 0; i < 50; i++) { const x = 150 + R(i) * 500, y = 120 + ((t * 400 + R(i + 9) * 400) % 300); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18); ctx.stroke(); } ctx.fillStyle = `rgba(160,170,180,${0.8 * rain})`; [[260, 110, 70], [340, 95, 90], [440, 115, 70]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, 7); ctx.fill(); }); }
  ctx.restore(); }
function sJalan(ctx, t) {
  scene(ctx, t, 'jalan', () => { const a = SC.jalan[0];
    const t12 = u(12), t14 = u(14), t15 = u(15), t16 = u(16), t17 = u(17), t18 = u(18), t19 = u(19), t21 = u(21), t22 = u(22), t24 = u(24);
    const layers = 7 * ease(pe(t, t16 + 2.5, t18 - t16 - 2.5)); const cement = pe(t, t18 + 1, 2); const heat = pe(t, t21 + 1, 2) * (1 - 0.0 * pe(t, t24, 1)); const squeeze = pe(t, t21 + 3, 1) * (1 - pe(t, t24, 1)); const rain = pe(t, t15 - 0.3, 0.6) * (1 - pe(t, t16 + 1, 1));
    landscape(ctx, t, { layers, cement, heat, squeeze, rain });
    // parcel
    let P = [330, 930], ty = 'magma', grains = 0, lab = null, en = '', on = -1;
    if (t >= t12) { ty = t >= u(13) ? 'beku' : 'magma'; lab = 'kristalisasi'; en = 'crystallization'; on = 0; }
    if (t >= t14) { const k = ease(pe(t, t14, 2.5)); P = [330, lerp(930, 370, k)]; lab = 'pengangkatan'; en = 'uplift'; }
    if (t >= t15) { grains = 1; ty = 'sedimen'; lab = 'pelapukan & erosi'; en = 'weathering & erosion'; on = 1; P = [380, 385]; }
    if (t >= t16) { P = along(RIV, ease(pe(t, t16, 3.5))); lab = 'pengangkutan & pengendapan'; en = 'transport & deposition'; }
    if (t >= t17) { lab = 'pemadatan'; en = 'compaction'; on = 2; P = [1150, 776]; }
    if (t >= t18) { lab = 'penyemenan'; en = 'cementation'; }
    if (t >= t19) { grains = 0; ty = 'sed'; lab = 'litifikasi → batuan sedimen'; en = 'lithification'; }
    if (t >= t21) { const k = ease(pe(t, t21, 3)); P = [1150, lerp(776, 990, k)]; lab = 'terkubur · panas & tekanan'; en = 'burial'; on = 3; }
    if (t >= t22) { ty = 'met'; lab = 'metamorfisme → batuan metamorf'; en = 'metamorphism'; }
    if (t >= t24) { const k = ease(pe(t, t24, 4)); P = [lerp(1150, 330, k), lerp(990, 940, k) + 40 * Math.sin(k * Math.PI)]; lab = 'peleburan → magma lagi'; en = 'melting'; on = 4; if (k > 0.6) ty = 'magma'; }
    if (grains) { for (let i = 0; i < 6; i++) { const ox = (R(i) - 0.5) * 50 * (t >= t17 ? lerp(1, 0.6, pe(t, t17, 2)) : 1), oy = (R(i + 4) - 0.5) * 30; ctx.fillStyle = mixC('#D9C08A', '#8E6B3E', R(i + 2)); ctx.beginPath(); ctx.arc(P[0] + ox, P[1] + oy - 8, 9, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.5; ctx.stroke(); } if (cement > 0) { ctx.fillStyle = `rgba(120,170,200,${0.45 * cement})`; ctx.beginPath(); ctx.ellipse(P[0], P[1] - 8, 38, 24, 0, 0, 7); ctx.fill(); } }
    else { const g0 = ctx.createRadialGradient(P[0], P[1], 10, P[0], P[1], 70); g0.addColorStop(0, 'rgba(255,255,255,0.7)'); g0.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(P[0], P[1], 70, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(P[0], P[1], 40, 0, 7); ctx.fill(); rockIcon(ctx, P[0], P[1], 36, ty, t); }
    if (lab && !PL.on) { const lx = clamp(P[0], 240, LW - 260), ly = P[1] < 500 ? P[1] + 100 : P[1] - 80; tag(ctx, lab, lx, ly, on === 4 || on === 3 ? RED : DARK, { size: 22, align: 'center' }); text(ctx, en, lx, ly + 34, fF(22), on === 3 ? '#fff' : ACC, 'center'); }
    // live diagram
    ctx.fillStyle = '#fff'; rrect(ctx, 1400, 280, 500, 720, 22); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); cycleD(ctx, 1650, 650, 170, t, { on, sc: 0.62, labels: 1 });
    if (PL.on) return; text(ctx, 'SIKLUS BATUAN', 1430, 330, fM(18, 700), ACC);
    headline(ctx, 'Satu perjalanan', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, u(10), 1e9, () => text(ctx, 'rock cycle', 640, 150, fF(36), ACC));
  });
}
// ---------------------------------------------------------------- shortcuts
const SH = [[1, 4, 'beku → metamorf', 27], [4, 2, 'metamorf → sedimen', 28], [3, 2, 'sedimen → sedimen baru', 29]];
function sPintas(ctx, t) {
  scene(ctx, t, 'pintas', () => { const a = SC.pintas[0]; const cx = 820, cy = 600, r = 300;
    cycleD(ctx, cx, cy, r, t, { sc: 1, labels: 1 });
    SH.forEach(([i, j, s, un], q) => { const ti = u(un); const p = ease(pe(t, ti, 1)); if (p <= 0) return; const A = cpos(cx, cy, r, i), B = cpos(cx, cy, r, j); const ux = B[0] - A[0], uy = B[1] - A[1], L = Math.hypot(ux, uy); const A2 = [A[0] + ux / L * 80, A[1] + uy / L * 80], B2 = [B[0] - ux / L * 86, B[1] - uy / L * 86]; const bend = q === 2 ? 0.55 : 0.12; curve(ctx, A2, B2, bend, [SUN, GRN, OCE][q], 8, p, 22);
      const x0 = 1300, y0 = 290 + q * 170; panel(ctx, x0, y0, 520, 140, { acc: [SUN, GRN, OCE][q] }); text(ctx, 'JALAN PINTAS', x0 + 28, y0 + 44, fM(16, 700), [SUN, GRN, OCE][q]); text(ctx, s, x0 + 28, y0 + 100, fS(32, 700), D.fg); });
    show(ctx, t, u(30), 1e9, () => { const k = 0.5 + 0.5 * Math.sin(t * 4); CN.forEach((_, i) => { const [x, y] = cpos(cx, cy, r, i); ctx.strokeStyle = `rgba(47,122,106,${0.3 + 0.5 * k})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 80 + 6 * k, 0, 7); ctx.stroke(); }); pill(ctx, 'semua jenis → jenis lainnya', 1560, 860, ACC, 26); });
    if (PL.on) return;
    headline(ctx, 'Tidak harus berurutan', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, u(26), 1e9, () => tag(ctx, 'banyak jalan pintas', 860, 140, RED, { size: 22 }));
  });
}
// ---------------------------------------------------------------- two energy sources
function earthCut(ctx, cx, cy, r, t) { const L = [[1, '#8B6B48'], [0.94, '#E0782F'], [0.55, '#F2A43A'], [0.19, '#FFE08A']]; L.forEach(([f, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r * f, 0, 7); ctx.fill(); });
  for (let i = 0; i < 4; i++) { const a0 = i * Math.PI / 2 + t * 0.4; const rr = r * 0.75; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx + Math.cos(a0) * rr * 0.0, cy, rr, a0, a0 + 1.0); ctx.stroke(); const ae = a0 + 1.0; const x = cx + Math.cos(ae) * rr, y = cy + Math.sin(ae) * rr; arrow(ctx, x - Math.sin(ae) * -2, y, x - Math.sin(ae) * 14, y + Math.cos(ae) * 14, '#fff', 4, 14); } }
function sEnergi(ctx, t) {
  scene(ctx, t, 'energi', () => { const a = SC.energi[0]; const t33 = u(33), t34 = u(34);
    const kL = pp(t, a + 0.4, 0.7), kR = pp(t, a + 0.9, 0.7);
    if (kL > 0) { ctx.save(); ctx.translate(500, 560); ctx.scale(kL, kL); earthCut(ctx, 0, 0, 280, t); ctx.restore(); }
    if (kR > 0) { ctx.save(); ctx.translate(1380, 600); ctx.scale(kR, kR); const g = G.globeProj(115 + t * 4, 5, 250, 0, 0); if (W110) G.drawGlobe(ctx, W110, g); const sh = ctx.createLinearGradient(250, -250, -250, 250); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(10,20,40,0.55)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, 250, 0, 7); ctx.fill(); ctx.restore();
      const sx = 1740, sy = 290; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + t * 0.2; ctx.strokeStyle = 'rgba(233,165,32,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx + Math.cos(an) * 80, sy + Math.sin(an) * 80); ctx.lineTo(sx + Math.cos(an) * 110, sy + Math.sin(an) * 110); ctx.stroke(); } const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 72); sg.addColorStop(0, '#FFF3B0'); sg.addColorStop(1, '#F2A520'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 70, 0, 7); ctx.fill();
      for (let i = 0; i < 5; i++) { const p = ((t * 0.5 + i * 0.2) % 1); arrow(ctx, lerp(sx - 90, 1560, p) , lerp(sy + 60, 470, p), lerp(sx - 90, 1560, p) - 26, lerp(sy + 60, 470, p) + 20, `rgba(233,165,32,${1 - p})`, 4, 12); } }
    show(ctx, t, t33, 1e9, () => { ['peleburan', 'metamorfisme', 'pengangkatan'].forEach((s, i) => popAt(ctx, t, t33 + 0.5 + i * 0.6, 300 + i * 200, 900, () => pill(ctx, s, 0, 0, RED, 22))); });
    show(ctx, t, t34, 1e9, () => { ['pelapukan', 'erosi', 'pengangkutan'].forEach((s, i) => popAt(ctx, t, t34 + 0.5 + i * 0.6, 1180 + i * 200, 920, () => pill(ctx, s, 0, 0, BLU, 22))); });
    show(ctx, t, a + 0.6, 1e9, () => { text(ctx, 'ENERGI DALAM BUMI', 500, 250, fM(22, 700), RED, 'center'); text(ctx, 'panas · gerak lempeng', 500, 1000, fM(20, 700), D.muted, 'center'); });
    show(ctx, t, a + 1.1, 1e9, () => { text(ctx, 'ENERGI MATAHARI', 1380, 300, fM(22, 700), SUN, 'center'); text(ctx, 'iklim · air · angin', 1380, 1000, fM(20, 700), D.muted, 'center'); });
    show(ctx, t, u(35), 1e9, () => popAt(ctx, t, u(35), 940, 560, () => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fill(); ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.stroke(); text(ctx, 'endogen', 0, -18, fS(28, 700), RED, 'center'); text(ctx, '+', 0, 14, fS(28, 700), D.muted, 'center'); text(ctx, 'eksogen', 0, 48, fS(28, 700), BLU, 'center'); }));
    if (PL.on) return;
    headline(ctx, 'Apa penggeraknya?', 140, 150, 58, D.fg, t, a + 0.1); show(ctx, t, u(32), 1e9, () => tag(ctx, 'dua sumber energi', 780, 140, DARK, { size: 22 }));
  });
}
// ---------------------------------------------------------------- plate tectonics in the cycle
function sTekto(ctx, t) {
  scene(ctx, t, 'tekto', () => { const a = SC.tekto[0]; const B = { x: 140, y: 250, w: 1160, h: 680 }; const t38 = u(38);
    if (t < t38 - 0.2) { const G0 = T.subGeom(B, 'oc'); T.subd(ctx, G0, t, { erupt: 1 }); T.melt(ctx, G0, t, pe(t, u(37), 1.5)); show(ctx, t, u(37), 1e9, () => tag(ctx, 'batuan melebur → magma busur gunung api', B.x + 30, B.y + B.h - 40, RED, { size: 20 })); }
    else { T.collision(ctx, B, t, 0.3 + 0.6 * ease(pe(t, t38 - 0.2, 3))); const cx = B.x + B.w / 2, cy = B.y + B.h * 0.62; const k = pe(t, t38 + 0.8, 1); ctx.save(); ctx.globalAlpha *= k * (0.6 + 0.3 * Math.sin(t * 4)); ctx.strokeStyle = MET; ctx.lineWidth = 6; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.ellipse(cx, cy, 200, 110, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); show(ctx, t, t38 + 0.8, 1e9, () => tag(ctx, 'terjepit → termetamorfkan', cx - 150, cy + 150, MET, { size: 20 })); }
    ctx.fillStyle = '#fff'; rrect(ctx, 1340, 280, 540, 660, 22); ctx.fill(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.stroke(); cycleD(ctx, 1610, 630, 170, t, { on: t < t38 - 0.2 ? 4 : 3, sc: 0.62 });
    if (PL.on) return;
    headline(ctx, t < t38 - 0.2 ? 'Zona subduksi' : 'Zona tumbukan', 140, 150, 58, D.fg, t, a + 0.1); text(ctx, t < t38 - 0.2 ? 'subduction zone' : 'collision zone', 640, 150, fF(36), ACC);
  });
}
function sJaya(ctx, t) {
  scene(ctx, t, 'jaya', () => { const a = SC.jaya[0], b = SC.jaya[1], k = ease(clamp((t - a) / (b - a + 2)));
    EA.orbit(SJ, 137.16, -4.07, 0.5, lerp(24, 18, k), lerp(160, 195, k), lerp(30, 25, k)); G3.renderSet(ctx, SJ, t, 1); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PEGUNUNGAN TENGAH PAPUA', 'Terangkat → tersingkap → dilapukkan');
    show(ctx, t, a + 0.8, 1e9, () => { const P = scr(SJ, 137.158, -4.078, 0.2); dot(ctx, P[0], P[1], 9, '#fff'); tag(ctx, 'Puncak Jaya · batu gamping laut di 4.884 m', P[0] + 18, P[1] - 14, BRN, { size: 20 }); });
    show(ctx, t, a + 1.6, 1e9, () => { const x0 = W - 680, y0 = 820; panel(ctx, x0, y0, 620, 170, { acc: GRN }); text(ctx, 'PENGANGKATAN (uplift)', x0 + 28, y0 + 50, fM(18, 700), GRN); text(ctx, 'batuan tersingkap ke permukaan', x0 + 28, y0 + 116, fS(32, 700), D.fg); });
  }, { bg: false });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const t = 6 + k; ctx.fillStyle = D.bg; ctx.fillRect(0, 0, W, H);
  if (k === 0) { cycleD(ctx, W / 2 + 280, H / 2, 330, t, { labels: 0, sc: 1.25 }); return; }
  if (k === 1) { landscape(ctx, t, { layers: 6 }); cycleD(ctx, 1650, 560, 190, t, { labels: 0, sc: 0.75 }); return; }
  TG.forEach((_, i) => formAnim(ctx, i, 60 + i * 620, 300, 560, 480, t + i)); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B05-10', title: 'Siklus Batuan', sub: 'batuan beku · sedimen · metamorf · kristalisasi · litifikasi · metamorfisme · jalan pintas · energi endogen & eksogen', accent: ACC,
  lt: 'Bab 5 Geologi, Geomorfologi, dan Penggunaan Lahan · Tahap 4 · Mineral dan batuan', next: 'B05-11 · Batuan Beku',
  gl: (t) => ['merapi', 'jaya'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['merapi', 0], ['jalan1', 1], ['judul', 2], ['tiga', 6], ['jalan', 10], ['pintas', 25], ['energi', 31], ['tekto', 36], ['jaya', 39], ['soal', 40], ['jebakan', 50], ['ringkas', 58], ['outro', 62]],
  TERMS: [['Batuan beku', 'igneous rock', '', 7], ['Batuan sedimen', 'sedimentary rock', '', 8], ['Batuan metamorf', 'metamorphic rock', '', 9], ['Siklus batuan', 'rock cycle', '', 10], ['Litifikasi', 'lithification', '', 19], ['Metamorfisme', 'metamorphism', '', 23]],
  soal: {
    q: 'Granit tersingkap lalu lapuk dan tererosi. Butiran kuarsanya terendap di pantai, dipadatkan dan disemen menjadi batupasir kuarsa, lalu terkubur dalam serta terkena panas dan tekanan tinggi tanpa melebur. Batuan yang terbentuk paling akhir adalah …',
    opts: ['Marmer', 'Basalt', 'Kuarsit', 'Batu sabak', 'Granit kembali'], ans: 2, optFs: 32,
    ansT: () => u(46),
    steps: () => [[u(47), 'batupasir kuarsa + panas & tekanan → KUARSIT', 1, 30], [u(48), 'lapuk → erosi → endap → litifikasi → metamorfisme', 0, 26], [u(49), 'marmer ← gamping · sabak ← lempung · granit ← lebur dulu', 0, 26]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(52), 'Metamorfisme = batuan melebur', 'Melebur → magma; metamorfisme tetap PADAT', u(53)], [u(56), 'Siklus harus beku → sedimen → metamorf', 'Setiap jenis bisa ke jenis lain (jalan pintas)', u(57)]] },
  ringkas: { items: () => [[u(59), 'Beku ← magma/lava membeku'], [tw('sedimen', u(59)), 'Sedimen ← endapan + litifikasi'], [tw('metamorf', u(59)), 'Metamorf ← panas & tekanan, tanpa melebur'], [u(60), 'Tanpa harus berurutan · energi dalam Bumi + matahari']] },
  scenes: { hero: sHero, merapi: sMerapi, jalan1: sJalan1, judul: sJudul, tiga: sTiga, jalan: sJalan, pintas: sPintas, energi: sEnergi, tekto: sTekto, jaya: sJaya },
  async init() { W110 = await fetch('assets/world110.json').then((r) => r.json()); await G3.initGL({ exposure: 0.85 });
    const Md = await EA.loadEarth('merapi'); SM = EA.earthSet(Md, { exag: 1.4, sunEl: 40, sunAz: 120, fogNear: 30, fogFar: 100, exposure: 1.1 });
    const Jd = await EA.loadEarth('jaya'); SJ = EA.earthSet(Jd, { exag: 1.2, sunEl: 40, sunAz: 120, fogNear: 30, fogFar: 100, exposure: 1.05 }); },
});
