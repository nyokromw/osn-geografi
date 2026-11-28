// B01-18 · Arus Laut dan Upwelling · OSNGEO.id — pure function of time (seconds).
import * as M from './lib/motion.js';
import { C, fD, fU, tw, U_, sp, ap, poly, circle, card, arrowLine, pill, cloud, sun, fish } from './lib/common.js';
import { run, SC, scene } from './lib/kit.js';
import { tag } from './lib/gumpal.js';
import * as G from './lib/geo.js';
const { W, H, E, lerp, clamp, SPRING, text, rrect, hash01, mix } = M;
const DUR = JSON.parse('246.1');
const u = (i) => U_(i).v0;
let W110 = null, IND = null;
const show_ = (ctx, t, a, b, fn) => { const k = ap(t, a, 0.4) * (1 - ap(t, b - 0.3, 0.3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };
const WARM = '#e0603a', COLD = '#2f7fc4';

function boat(ctx, x, y, s, t, full = 0) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.8) * 4 * s); ctx.rotate(Math.sin(t * 1.3) * 0.04); ctx.scale(s, s);
  if (full > 0) for (let i = 0; i < 9; i++) { const k = clamp(full * 9 - i); if (k <= 0) continue; fish(ctx, -60 + (i % 5) * 30, -28 - Math.floor(i / 5) * 16 - (1 - k) * 30, 0.8, ['#7aa9c9', '#9bb8a4', '#c9a26b'][i % 3]); }
  ctx.fillStyle = '#9b5b34'; poly(ctx, [[-110, -20], [110, -20], [80, 30], [-80, 30]]); ctx.fill(); ctx.fillStyle = '#c4824f'; ctx.fillRect(-110, -26, 220, 10);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, -26); ctx.lineTo(-10, -150); ctx.stroke(); ctx.fillStyle = '#f2efe8'; poly(ctx, [[-4, -146], [70, -40], [-4, -40]]); ctx.fill();
  ctx.restore();
}
function waves(ctx, y, t, col = 'rgba(255,255,255,0.5)', amp = 8) { ctx.strokeStyle = col; ctx.lineWidth = 3; for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const yy = y + r * 40 + Math.sin(x / 70 + t * 2 + r) * amp; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); } }
function windArrows(ctx, x0, x1, y, t, n = 5, col = 'rgba(255,255,255,0.9)') { for (let i = 0; i < n; i++) { const ph = (t * 0.5 + i / n) % 1; const x = lerp(x0, x1, ph); ctx.globalAlpha = Math.sin(ph * Math.PI); arrowLine(ctx, x - 60, y + (i % 2) * 40, x + 60, y + (i % 2) * 40, col, 7, 22); } ctx.globalAlpha = 1; }
function seaSection(ctx, top, cold = 0) { const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, mix('#4aa3cf', '#2f7fc4', cold)); g.addColorStop(0.35, '#1f5f8f'); g.addColorStop(1, '#0d2c45'); ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top); }

// ---------------------------------------------------------------- hook
function sHook(ctx, t) {
  scene(ctx, t, 'hook', '#cfe3ef', () => {
    const dive = ap(t, u(3), 1.8, E.inOutCubic); const off = dive * 520;
    const sky = ctx.createLinearGradient(0, 0, 0, 600); sky.addColorStop(0, '#9fd0ee'); sky.addColorStop(1, '#e6f2f8'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(0, -off);
    sun(ctx, 1600, 170, 70, t); cloud(ctx, 400, 200, 1.4); cloud(ctx, 1150, 140, 1.0);
    ctx.fillStyle = '#7d9a63'; poly(ctx, [[0, 560], [300, 470], [560, 520], [760, 560]]); ctx.fill(); text(ctx, 'pantai selatan Jawa', 300, 450, fU(30, 800), C.forest, 'center');
    seaSection(ctx, 560); ctx.fillStyle = '#0d2c45'; ctx.fillRect(0, H, W, 700); waves(ctx, 580, t);
    const full = ap(t, u(0) + 1.5, 3, E.linear);
    boat(ctx, 1000 + Math.sin(t * 0.4) * 40, 575, 1.4, t, full);
    // under the surface
    for (let i = 0; i < 24; i++) { const x = (hash01(i, 3) * W + t * (30 + hash01(i, 4) * 40)) % (W + 100) - 50, y = 760 + hash01(i, 5) * 700; fish(ctx, x, y, 0.9 + hash01(i, 6), 'rgba(200,230,240,0.55)'); }
    for (let i = 0; i < 60; i++) { circle(ctx, hash01(i, 8) * W, 700 + ((hash01(i, 9) * 800 - t * 25) % 800 + 800) % 800, 3); ctx.fillStyle = 'rgba(140,220,140,0.6)'; ctx.fill(); }
    ctx.restore();
    show_(ctx, t, u(1), u(3), () => pill(ctx, 'Juli: ikan melimpah', W / 2, 140, fU(40, 800), C.forest, C.cream, 26, 70, 'center'));
    show_(ctx, t, u(3) + 1.2, 1e9, () => text(ctx, 'rahasianya di bawah permukaan', W / 2, 980, fD(78), C.cream, 'center'));
  });
}
// ---------------------------------------------------------------- wind drags surface layer
function sAngin(ctx, t) {
  scene(ctx, t, 'angin', '#e6f2f8', () => {
    const sky = ctx.createLinearGradient(0, 0, 0, 420); sky.addColorStop(0, '#bfe1f3'); sky.addColorStop(1, '#eef7fb'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 420);
    seaSection(ctx, 420);
    const wk = ap(t, u(6), 1); if (wk > 0) { ctx.globalAlpha = wk; windArrows(ctx, 100, 1800, 250, t, 6); ctx.globalAlpha = 1; text(ctx, 'angin', 160, 200, fU(40, 800), C.forest, 'left'); }
    // surface layer moving
    const lk = ap(t, u(7), 1.2); const lay = 150 * lk;
    if (lk > 0) { ctx.fillStyle = 'rgba(120,200,235,0.55)'; ctx.fillRect(0, 420, W, lay); for (let i = 0; i < 14; i++) { const ph = (t * 0.35 + i / 14) % 1; const x = lerp(-100, W + 100, ph), y = 450 + (i % 3) * 40; arrowLine(ctx, x - 50, y, x + 50, y, 'rgba(255,255,255,0.9)', 6, 18); } }
    // deep particles nearly still
    for (let i = 0; i < 50; i++) { circle(ctx, (hash01(i, 2) * W + t * 3) % W, 620 + hash01(i, 3) * 440, 2.5); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(); }
    show_(ctx, t, u(4), u(6), () => text(ctx, 'mengapa laut bisa mengalir?', W / 2, 760, fD(84), C.cream, 'center'));
    show_(ctx, t, u(7), 1e9, () => { pill(ctx, 'lapisan atas ikut terseret', 1500, 640, fU(30, 800), C.amber, C.ink, 18, 54, 'center'); text(ctx, 'laut dalam: hampir diam', 1500, 900, fU(30, 700), 'rgba(255,255,255,0.7)', 'center'); });
    show_(ctx, t, u(8), 1e9, () => tag(ctx, W / 2, 120, 'arus laut', 'ocean current', 1, C.forest));
  });
}
// ---------------------------------------------------------------- gyres on a world map
const GY = [[-40, 30, 34, 13, 1], [-160, 28, 45, 14, 1], [-15, -25, 22, 13, -1], [-110, -28, 40, 13, -1], [80, -25, 30, 12, -1]];
function gyrePt(g, f) { const [cx, cy, a, b, hem] = g; const ang = hem * f * Math.PI * 2; return [cx + Math.cos(ang) * a, cy - Math.sin(ang) * b * -1]; }
function sGyre(ctx, t) {
  scene(ctx, t, 'gyre', '#cfe3ef', () => {
    const ext = [-200, 160, -62, -62 + 360 * H / W]; const pr = G.mapProj({ x: 0, y: 30, w: W, h: H }, ext);
    G.drawMap(ctx, W110, pr, { t, depth: 6 });
    const showC = ap(t, u(9) + 0.5, 1), colK = ap(t, u(15), 1.2);
    GY.forEach((g, gi) => {
      const [cx, cy, a, b, hem] = g; const k = clamp(showC * 1.6 - gi * 0.15); if (k <= 0) return;
      for (let i = 0; i < 26; i++) {
        const ph = ((t * 0.05 * -hem + i / 26) % 1 + 1) % 1; const ang = ph * Math.PI * 2; const lo = cx + Math.cos(ang) * a, la = cy + Math.sin(ang) * b; const ang2 = ang + 0.12 * -hem * -1; const lo2 = cx + Math.cos(ang + 0.14) * a, la2 = cy + Math.sin(ang + 0.14) * b;
        const p = pr(lo, la), q = pr(lo2, la2); const west = Math.cos(ang) < 0; const poleward = west;
        const col = colK > 0 ? mix('#ffffff', west ? WARM : COLD, colK * Math.min(1, Math.abs(Math.cos(ang)) * 1.6)) : '#ffffff';
        ctx.globalAlpha = k; const dir = hem > 0 ? 1 : -1; // NH clockwise: on map (y down) moving east on poleward side
        // direction: NH clockwise => angle decreasing in lon/lat space (lat up). particles: use ang increasing for SH (ccw), decreasing for NH
        if (hem > 0) arrowLine(ctx, q[0], q[1], p[0], p[1], col, 7, 18); else arrowLine(ctx, p[0], p[1], q[0], q[1], col, 7, 18);
        ctx.globalAlpha = 1;
      }
    });
    show_(ctx, t, u(12), 1e9, () => tag(ctx, W / 2, 110, 'gyre', 'lingkaran arus raksasa', 1, C.forest));
    show_(ctx, t, u(13), u(15), () => { const p = pr(-40, 52); pill(ctx, 'BBU: searah jarum jam', p[0], p[1], fU(28, 800), C.forest, C.cream, 16, 50, 'center'); });
    show_(ctx, t, u(14), u(15), () => { const p = pr(-15, -48); pill(ctx, 'BBS: berlawanan arah jarum jam', p[0], p[1], fU(28, 800), C.forest, C.cream, 16, 50, 'center'); });
    show_(ctx, t, u(17), 1e9, () => { [['Arus Teluk', -70, 38], ['Kuroshio', 140, 33]].forEach(([n, lo, la]) => { const p = pr(lo, la); pill(ctx, n, p[0], p[1], fU(24, 800), WARM, C.cream, 14, 44, 'center'); }); });
    show_(ctx, t, u(19), 1e9, () => { [['Humboldt', -84, -22], ['Benguela', 10, -24], ['California', -128, 32]].forEach(([n, lo, la]) => { const p = pr(lo, la); pill(ctx, n, p[0], p[1], fU(24, 800), COLD, C.cream, 14, 44, 'center'); }); });
    show_(ctx, t, u(16), 1e9, () => tag(ctx, 380, 200, 'arus hangat: sisi barat', 'warm current', 1, WARM));
    show_(ctx, t, u(19), 1e9, () => tag(ctx, 1540, 200, 'arus dingin: sisi timur', 'cold current', 1, COLD));
  });
}
// ---------------------------------------------------------------- cold current -> coastal desert
function sGurun(ctx, t) {
  scene(ctx, t, 'gurun', '#e9eef1', () => {
    const sky = ctx.createLinearGradient(0, 0, 0, 640); sky.addColorStop(0, '#c9e3f2'); sky.addColorStop(1, '#f4ede0'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // sea right, desert left
    ctx.fillStyle = COLD; ctx.fillRect(1000, 640, 920, 440); waves(ctx, 660, t, 'rgba(255,255,255,0.4)', 5);
    ctx.fillStyle = '#e8c88e'; poly(ctx, [[0, 640], [1000, 640], [1000, 1080], [0, 1080]]); ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = mix('#e0b876', '#c99a55', i / 4); ctx.beginPath(); ctx.ellipse(160 + i * 230, 650, 160, 60 + i * 6, 0, Math.PI, 0); ctx.fill(); }
    const cold = ap(t, u(21), 1.5);
    // cool stable air layer
    if (cold > 0) { ctx.fillStyle = `rgba(150,200,235,${0.35 * cold})`; ctx.fillRect(0, 470, W, 170); text(ctx, 'udara dingin & stabil: sulit naik', 1460, 520, fU(30, 800), C.blue, 'center'); for (let i = 0; i < 6; i++) { const x = 1100 + i * 140; const y = 620 - 90 * Math.abs(Math.sin(t * 1.2 + i)) * 0.4; arrowLine(ctx, x, 630, x, y, 'rgba(47,127,196,0.7)', 5, 14); } }
    // clouds fade away
    const fade = 1 - ap(t, u(21) + 2, 2); if (fade > 0) { cloud(ctx, 700, 260, 1.6, `rgba(200,210,220,${fade})`); cloud(ctx, 1300, 220, 1.3, `rgba(200,210,220,${fade})`); }
    sun(ctx, 300, 180, 60, t, ap(t, u(22), 1));
    show_(ctx, t, u(20), 1e9, () => { arrowLine(ctx, 1450, 900, 1450, 760, C.cream, 8, 26); pill(ctx, 'arus dingin', 1450, 960, fU(32, 800), C.ink, C.cream, 18, 56, 'center'); });
    show_(ctx, t, u(22), 1e9, () => tag(ctx, 500, 880, 'gurun pesisir', 'coastal desert', 1, C.clayD));
    show_(ctx, t, u(23), 1e9, () => { pill(ctx, 'Atacama (Chile)', 300, 380, fU(30, 800), C.clayD, C.cream, 18, 54, 'center'); pill(ctx, 'Namib (Afrika)', 720, 380, fU(30, 800), C.clayD, C.cream, 18, 54, 'center'); });
  });
}
// ---------------------------------------------------------------- Ekman: card stack (3D)
function sEkman(ctx, t) {
  scene(ctx, t, 'ekman', '#f2efe8', () => {
    const az = -0.55 + 0.12 * Math.sin((t - u(24)) * 0.25); const P = G.iso(820, 320, 1, az, 0.5);
    const n = 8, cs = 220; const push = ap(t, u(26), 2.5, E.inOutCubic);
    const base = ap(t, u(25), 1);
    for (let k = n - 1; k >= 0; k--) {
      const kk = clamp(base * 3 - k * 0.2); if (kk <= 0) continue;
      const ang = -k * 0.28 * clamp(push * 1.2), len = 150 * Math.pow(0.78, k) * push; const dx = Math.cos(ang) * len * 0.5, dy = Math.sin(ang) * len * 0.5; const z = -k * 55;
      const corners = [[-cs + dx, -cs + dy], [cs + dx, -cs + dy], [cs + dx, cs + dy], [-cs + dx, cs + dy]].map(([x, y]) => P(x, y, z));
      ctx.globalAlpha = kk; ctx.fillStyle = mix('#7fc4e6', '#1f5f8f', k / n); poly(ctx, corners); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
      if (push > 0.05) { const a = P(dx, dy, z), b = P(dx + Math.cos(ang) * (len + 40), dy + Math.sin(ang) * (len + 40), z); arrowLine(ctx, a[0], a[1], b[0], b[1], k === 0 ? C.amber : '#ffffff', k === 0 ? 9 : 6, 22); }
      ctx.globalAlpha = 1;
    }
    // wind on top
    show_(ctx, t, u(26) - 0.3, 1e9, () => { const a = P(-260, -40, 120), b = P(160, -40, 120); arrowLine(ctx, a[0], a[1], b[0], b[1], C.forest, 10, 30); text(ctx, 'angin', a[0] - 20, a[1] - 20, fU(34, 800), C.forest, 'right'); });
    // net transport
    show_(ctx, t, u(29), 1e9, () => { const a = P(0, 0, -420), b = P(0, 220, -420); arrowLine(ctx, a[0], a[1], b[0], b[1], C.clay, 14, 38); pill(ctx, 'total: 90° dari arah angin', b[0] + 330, b[1] - 10, fU(32, 800), C.clay, C.cream, 18, 56, 'center'); });
    show_(ctx, t, u(30), 1e9, () => { pill(ctx, 'BBU: ke kanan', 1560, 520, fU(34, 800), C.forest, C.cream, 20, 62, 'center'); pill(ctx, 'BBS: ke kiri', 1560, 610, fU(34, 800), C.clay, C.cream, 20, 62, 'center'); });
    show_(ctx, t, u(24), u(26), () => text(ctx, 'paling sering keluar di OSN', W / 2, 1000, fD(70), C.clay, 'center'));
    show_(ctx, t, u(27), u(29), () => pill(ctx, 'tiap lapisan dibelokkan Coriolis', 1500, 900, fU(30, 800), C.forest, C.cream, 18, 56, 'center'));
    show_(ctx, t, u(31), 1e9, () => tag(ctx, W / 2, 120, 'transpor Ekman', 'Ekman transport', 1, C.clay));
  });
}
// ---------------------------------------------------------------- upwelling cross-section
function sUpw(ctx, t) {
  scene(ctx, t, 'upw', '#e6f2f8', () => {
    const top = 400; ctx.fillStyle = '#d9eef7'; ctx.fillRect(0, 0, W, top); seaSection(ctx, top);
    // coast on left
    ctx.fillStyle = '#c9a979'; poly(ctx, [[0, 300], [300, 330], [420, 400], [560, 1080], [0, 1080]]); ctx.fill(); ctx.fillStyle = '#7d9a63'; poly(ctx, [[0, 300], [300, 330], [320, 345], [0, 330]]); ctx.fill(); text(ctx, 'pantai', 160, 260, fU(32, 800), C.forest, 'center');
    const k = ap(t, u(32), 1.5);
    // surface water pushed offshore
    for (let i = 0; i < 10; i++) { const ph = (t * 0.3 + i / 10) % 1; const x = lerp(520, 1850, ph), y = top + 30 + (i % 2) * 30; ctx.globalAlpha = k * Math.sin(ph * Math.PI); arrowLine(ctx, x - 50, y, x + 50, y, '#ffffff', 6, 18); } ctx.globalAlpha = 1;
    // rising deep water
    const r = ap(t, u(33), 1.5); if (r > 0) for (let i = 0; i < 12; i++) { const ph = (t * 0.22 + i / 12) % 1; const sx = 1200 - i % 4 * 120; const x = lerp(sx, 560 + (i % 3) * 40, Math.min(1, ph * 1.4)), y = lerp(1000, top + 70, ph); ctx.globalAlpha = r * Math.sin(ph * Math.PI); arrowLine(ctx, x + 30, y + 50, x, y, '#74b6e3', 7, 20); circle(ctx, x + 18, y + 10, 6); ctx.fillStyle = '#7ad17a'; ctx.fill(); } ctx.globalAlpha = 1;
    show_(ctx, t, u(32), 1e9, () => pill(ctx, 'air permukaan didorong menjauhi pantai', 1250, 340, fU(30, 800), C.forest, C.cream, 18, 54, 'center'));
    show_(ctx, t, u(34), 1e9, () => pill(ctx, 'air dalam: dingin + kaya nutrien', 1250, 860, fU(30, 800), '#74b6e3', C.ink, 18, 54, 'center'));
    show_(ctx, t, u(35), u(37), () => tag(ctx, W / 2, 120, 'upwelling', 'naiknya air dalam', 1, COLD));
    show_(ctx, t, u(36), u(37), () => { rrect(ctx, 1400, 560, 420, 200, 20); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill(); text(ctx, 'downwelling', 1610, 610, fU(32, 800), C.clayD, 'center'); arrowLine(ctx, 1610, 640, 1610, 730, C.clayD, 8, 24); text(ctx, 'air menumpuk & tenggelam', 1610, 750, fU(22, 600), C.ink, 'center'); });
    // food chain bloom
    const fc = ap(t, u(37), 1); if (fc > 0) { for (let i = 0; i < 70; i++) { circle(ctx, 560 + hash01(i, 4) * 900, top + 20 + hash01(i, 5) * 250, 4 * fc); ctx.fillStyle = 'rgba(110,200,110,0.8)'; ctx.fill(); } }
    const f1 = ap(t, u(38), 1); for (let i = 0; i < 8 * f1; i++) fish(ctx, 700 + (i * 113 + t * 40) % 900, top + 120 + (i % 3) * 60, 0.9, '#c9d8e0');
    const f2 = ap(t, tw('besar', u(38)), 1); if (f2 > 0) { ctx.globalAlpha = f2; fish(ctx, 900 + Math.sin(t) * 60, top + 330, 3.2, '#9bb8c9'); ctx.globalAlpha = 1; }
    show_(ctx, t, u(37), 1e9, () => { text(ctx, 'fitoplankton  →  ikan kecil  →  ikan besar', W / 2, 140, fU(40, 800), C.forest, 'center'); });
    show_(ctx, t, u(39), 1e9, () => pill(ctx, 'ladang ikan dunia: pantai Peru', W / 2, 220, fU(32, 800), C.amber, C.ink, 20, 58, 'center'));
  });
}
// ---------------------------------------------------------------- South Java map
function sJawa(ctx, t) {
  scene(ctx, t, 'jawa', '#cfe3ef', () => {
    const ext = [104, 132, -13.5, -13.5 + 28 * H / W]; const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, ext);
    const cold = ap(t, u(43), 2);
    G.drawMap(ctx, IND, pr, { t, depth: 9 });
    if (cold > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const a = pr(104, -8.2), b = pr(132, -12.5); const g = ctx.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, `rgba(40,110,190,${0.75 * cold})`); g.addColorStop(1, 'rgba(40,110,190,0)'); ctx.fillStyle = g; ctx.fillRect(0, a[1] - 20, W, b[1] - a[1] + 20); ctx.restore(); G.drawMap(ctx, IND.filter((r) => true), pr, { t, depth: 0, sea: 'rgba(0,0,0,0)', waves: false, shadow: 'rgba(0,0,0,0)' }); }
    // SE monsoon wind along the coast (toward west)
    const wk = ap(t, u(41), 1); if (wk > 0) for (let i = 0; i < 9; i++) { const ph = (t * 0.25 + i / 9) % 1; const lo = lerp(128, 107, ph), la = -9.8 - (i % 3) * 0.7 + ph * 1.2; const p = pr(lo, la), q = pr(lo - 1.6, la + 0.35); ctx.globalAlpha = wk * Math.sin(ph * Math.PI); arrowLine(ctx, p[0], p[1], q[0], q[1], C.forest, 8, 24); ctx.globalAlpha = 1; }
    show_(ctx, t, u(41), 1e9, () => { const p = pr(127, -12.4); pill(ctx, 'angin muson timur (dari tenggara)', p[0], p[1], fU(28, 800), C.forest, C.cream, 18, 52, 'center'); });
    // Ekman to the left = south, away from coast
    show_(ctx, t, u(42), 1e9, () => { for (let i = 0; i < 4; i++) { const lo = 108 + i * 5; const p = pr(lo, -8.6), q = pr(lo + 0.2, -11.0); arrowLine(ctx, p[0], p[1], q[0], q[1], C.clay, 11, 30); } const p = pr(110.5, -12.6); pill(ctx, 'Ekman: ke kiri = menjauhi pantai', p[0], p[1], fU(28, 800), C.clay, C.cream, 18, 52, 'center'); });
    show_(ctx, t, u(44), 1e9, () => tag(ctx, W / 2, 120, 'upwelling: Juni–September', 'selatan Jawa, Bali, Nusa Tenggara, Laut Banda', 1, COLD));
    show_(ctx, t, u(45), 1e9, () => { const p = pr(113, -10.4); boat(ctx, p[0], p[1], 0.8, t, 1); });
    show_(ctx, t, u(40), u(41), () => text(ctx, 'kembali ke selatan Jawa', W / 2, 980, fD(72), C.forest, 'center'));
  });
}

run({
  DUR, no: 18, code: 'B01-18', chip: 'BAB 1 · IKLIM · OSN GEOGRAFI 2027', title: 'Arus Laut dan Upwelling', sub: 'gyre, transpor Ekman, dan ladang ikan',
  lt: 'OSNGEO.id  ·  Bab 1 Iklim  ·  Tahap 5: Interaksi Laut–Atmosfer', next: 'B01-19 · Sirkulasi Termohalin dan ARLINDO',
  badge: true, noCaps: true, cam: true,
  SCN: [['hook', 0], ['angin', 4], ['gyre', 9], ['gurun', 20], ['ekman', 24], ['upw', 32], ['jawa', 40], ['soal', 46], ['jebakan', 51], ['ringkas', 56], ['outro', 58]],
  TERMS: [
    ['Arus laut', 'ocean current', '', 8], ['Gyre', 'ocean gyre', '', 12], ['Arus hangat', 'warm current', '', 17], ['Arus dingin', 'cold current', '', 19],
    ['Transpor Ekman', 'Ekman transport', '', 31], ['Upwelling', 'upwelling', '', 35], ['Downwelling', 'downwelling', '', 36],
  ],
  hook: { cards: [], punch: [3, ''] },
  soal: {
    q: 'Pada bulan Juli, hasil tangkapan ikan di perairan selatan Jawa meningkat tajam. Penjelasan yang paling tepat adalah …',
    opts: ['Muson barat, air hangat', 'Arus hangat dari Pasifik', 'Muson timur: upwelling', 'Hujan bawa nutrien sungai', 'Suhu laut naik'], ans: 2, optFs: 28,
    ansT: () => tw('jawabannya', u(50) - 0.3),
    steps: () => [[u(47), 'Juli = muson timur', C.cream, 40], [u(48), 'Ekman menjauhi pantai', C.amber, 44], [u(49), 'air dalam naik: nutrien', C.cream, 40], [tw('ikan', u(49)), 'plankton → ikan', C.amber, 44]],
  },
  jebakan: {
    title: 'Dua jebakan',
    items: () => [[u(52), 'Transpor Ekman searah angin', 'Menyimpang 90°: BBU ke kanan, BBS ke kiri', u(53)],
      [u(54), 'Air upwelling itu hangat', 'Dingin, dan suburnya karena nutrien', u(55)]],
  },
  ringkas: {
    items: () => [[tw('gyre', u(57)), 'Angin menggerakkan arus, membentuk gyre'], [tw('gurun', u(57)), 'Arus dingin melahirkan gurun pesisir'], [tw('upwelling', u(57)), 'Ekman menjauhi pantai: upwelling, kaya ikan']],
  },
  scenes: { hook: sHook, angin: sAngin, gyre: sGyre, gurun: sGurun, ekman: sEkman, upw: sUpw, jawa: sJawa },
  async init() {
    W110 = await fetch('assets/world110.json').then((r) => r.json());
    const W50 = await fetch('assets/world50.json').then((r) => r.json());
    IND = G.subset(W50, [95, 140, -18, 8]);
  },
});
