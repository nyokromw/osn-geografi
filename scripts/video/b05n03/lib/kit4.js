// kit4 (B02-09+): kit3 + push-wipe transitions between scenes, live topographic backdrop, 2-D world camera, flow dots.
// OSNGEO.id · Bab 2 "Lapangan" kit (near-realistic, light documentary) — derived from kit2 — premium dark documentary look, distinct from Bab 1.
// Motion language (motion-art-direction, Premium personality, calm-sharp):
//   ease in  : E.outQuint-like decelerate (PE) for entrances / landings, no overshoot
//   ease out : E.inCubic for exits
//   base unit: 0.4 s (micro 0.2, big 0.8)   stagger: 60 ms   travel <= 40 px   holds >= 0.3 s
//   transitions: hard cut on the narration beat + slow camera push inside each scene
//   one hero per frame; texture (grid, grain, scanline) stays subliminal
import * as M from './motion.js';
import { T, tw, U_, wrap, logo, buildCaps } from './common.js';
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;

export const D = {
  bg: '#F3F1EC', bg2: '#ECE9E2', panel: '#FFFFFF', panel2: '#F6F4EF', line: '#DAD5CB', line2: '#C9C2B5',
  fg: '#1C2A30', muted: '#5E6B70', dim: '#9AA3A6',
  amber: '#C9821B', cyan: '#1F7FA8', ember: '#C8452B', green: '#2E8A5C', violet: '#6A55C9', sand: '#A87B47',
};
export const fS = (s, w = 700) => `${w} ${Math.round(s)}px SG`;   // Space Grotesk — display / headings
export const fM = (s, w = 500) => `${w} ${Math.round(s)}px JB`;   // JetBrains Mono — data, labels, HUD
export const fF = (s) => `italic 500 ${Math.round(s)}px FR`;      // Fraunces italic — English OSN terms
export const PE = (x) => 1 - Math.pow(1 - clamp(x), 4);           // premium decelerate
export const pe = (t, t0, d = 0.4) => PE(prog(t, t0, t0 + d));
export const SC = {};
export const PL = { on: false };
export const HITS = [];
export const hit = (t, label, sfx, o = {}) => HITS.push([t, label, sfx, { gain: 0.5, ...o }]);
export const u = (i) => U_(i).v0;
export const show = (ctx, t, a, b, fn, d = 0.4) => { const k = pe(t, a, d) * (1 - E.inCubic(prog(t, b - 0.3, b))); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };
export const exitP = () => 0; // scenes leave through the push-wipe in run()
let TOPO = null; const TT = { t: 0 };
// contour lines (marching squares) from the film's DEM, drawn faint behind 2-D scenes and drifting slowly
export function topo(dem, n, levels = 14) { const N = 110, st = (n - 1) / (N - 1); const g = new Float32Array(N * N); let mn = 1e9, mx = -1e9;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = dem[Math.round(j * st) * n + Math.round(i * st)]; g[j * N + i] = v; if (v > mx) mx = v; if (v < mn) mn = v; }
  const P = new Path2D(), S = 2400 / (N - 1);
  for (let L = 1; L <= levels; L++) { const lv = mn + (mx - mn) * (L / (levels + 1)) ** 1.4;
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = g[j * N + i], b = g[j * N + i + 1], c = g[(j + 1) * N + i + 1], d = g[(j + 1) * N + i];
      const pts = []; const e = (v0, v1, x0, y0, x1, y1) => { if ((v0 < lv) !== (v1 < lv)) { const f = (lv - v0) / (v1 - v0); pts.push([(x0 + (x1 - x0) * f) * S, (y0 + (y1 - y0) * f) * S]); } };
      e(a, b, i, j, i + 1, j); e(b, c, i + 1, j, i + 1, j + 1); e(d, c, i, j + 1, i + 1, j + 1); e(a, d, i, j, i, j + 1);
      for (let k = 0; k + 1 < pts.length; k += 2) { P.moveTo(pts[k][0], pts[k][1]); P.lineTo(pts[k + 1][0], pts[k + 1][1]); } } }
  TOPO = P; }
export function bgFill(ctx, c1 = D.bg2, c2 = D.bg) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c2); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TOPO) { const t = TT.t; ctx.save(); ctx.translate(W / 2 - 1200 + Math.sin(t * 0.021) * 260, H / 2 - 1200 + Math.cos(t * 0.017) * 200); ctx.strokeStyle = 'rgba(28,42,48,0.075)'; ctx.lineWidth = 1.6; ctx.stroke(TOPO); ctx.restore(); } }
export function grid(ctx, a = 0.05, step = 80) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = D.fg; ctx.lineWidth = 1; for (let x = step; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = step; y < H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.restore(); }
export function vignette(ctx, a = 0.55) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
export function scene(ctx, t, n, fn, { bg = true, gridA = 0 } = {}) { if (bg) { bgFill(ctx); if (gridA) grid(ctx, gridA); } const ex = exitP(t, n); ctx.save(); ctx.globalAlpha = 1 - ex; fn(); ctx.restore(); }
// thin panel with corner brackets
export function panel(ctx, x, y, w, h, { fill_ = 'rgba(255,255,255,0.96)', stroke = null, acc = null, r = 10 } = {}) { if (PL.on) return;
  ctx.save(); ctx.shadowColor = 'rgba(28,42,48,0.16)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; rrect(ctx, x, y, w, h, r); ctx.fillStyle = fill_; ctx.fill(); ctx.restore();
  if (stroke) { rrect(ctx, x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  if (acc) { ctx.save(); rrect(ctx, x, y, w, h, r); ctx.clip(); ctx.fillStyle = acc; ctx.fillRect(x, y, 6, h); ctx.restore(); }
}
// mono label with a small square bullet
export function label(ctx, s, x, y, col = D.muted, size = 22, align = 'left') { if (PL.on) return; ctx.font = fM(size, 700); const w = ctx.measureText(s).width; const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; ctx.fillStyle = col; ctx.fillRect(x0 - size * 0.8, y - size * 0.55, size * 0.38, size * 0.38); text(ctx, s, x0, y, fM(size, 700), col); }
// a value tag: mono key + SG value, used for data callouts in 2-D overlays on 3-D
export function callout(ctx, x, y, key, val, col = D.amber, { align = 'left', k = 1 } = {}) { if (PL.on) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.font = fM(20, 700); const w1 = ctx.measureText(key).width; ctx.font = fS(34, 700); const w2 = ctx.measureText(val).width; const w = Math.max(w1, w2) + 36;
  const x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  panel(ctx, x0, y - 74, w, 92, { acc: col }); text(ctx, key, x0 + 18, y - 42, fM(20, 700), col); text(ctx, val, x0 + 18, y + 2, fS(34, 700), D.fg); ctx.restore();
}
// a hairline leader from (ax,ay) to (bx,by) with a dot
export function leader(ctx, ax, ay, bx, by, col = D.fg, k = 1) { if (PL.on) return; const cx = lerp(ax, bx, k), cy = lerp(ay, by, k); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke(); ctx.beginPath(); ctx.arc(ax, ay, 6, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
// headline: words rise with 60 ms stagger
export function headline(ctx, s, x, y, size, col, t, t0, align = 'left', w8 = 700) { if (PL.on) return;
  ctx.font = fS(size, w8); const words = s.split(' '); const sp_ = ctx.measureText(' ').width; let tot = 0; const ws = words.map((w) => { const m = ctx.measureText(w).width; tot += m; return m; }); tot += sp_ * (words.length - 1);
  let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
  words.forEach((w, i) => { const k = pe(t, t0 + i * 0.06, 0.6); if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(cx - 4, y - size * 1.05, ws[i] + 8, size * 1.35); ctx.clip(); text(ctx, w, cx, y + (1 - k) * size * 0.9, fS(size, w8), col); ctx.restore(); } cx += ws[i] + sp_; });
}
export function stripes(ctx, x, y, w, h, col = D.amber, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = col; for (let i = -h; i < w; i += 28) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + 14, y + h); ctx.lineTo(x + i + 14 + h, y); ctx.lineTo(x + i + h, y); ctx.closePath(); ctx.fill(); } ctx.restore(); }
export function check2(ctx, x, y, s, col, p = 1) { ctx.strokeStyle = col; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round'; ctx.beginPath(); const P = [[x - s * 0.4, y], [x - s * 0.1, y + s * 0.3], [x + s * 0.45, y - s * 0.35]]; ctx.moveTo(P[0][0], P[0][1]); if (p < 0.4) ctx.lineTo(lerp(P[0][0], P[1][0], p / 0.4), lerp(P[0][1], P[1][1], p / 0.4)); else { ctx.lineTo(P[1][0], P[1][1]); const q = (p - 0.4) / 0.6; ctx.lineTo(lerp(P[1][0], P[2][0], q), lerp(P[1][1], P[2][1], q)); } ctx.stroke(); }

// 2-D world camera. keys: [[t, cx, cy, zoom, dur?]] — at key time the camera starts gliding to that framing.
export function cam2(ctx, t, keys) { let x = keys[0][1], y = keys[0][2], z = keys[0][3];
  for (let i = 1; i < keys.length; i++) { const [t0, kx, ky, kz, d = 1.1] = keys[i]; const k = E.inOutCubic(clamp((t - t0) / d)); if (k <= 0) break; x = lerp(x, kx, k); y = lerp(y, ky, k); z = z * Math.pow(kz / z, k); }
  x += Math.sin(t * 0.37) * 10; y += Math.cos(t * 0.29) * 7;
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-x, -y); }
// dots travelling along a polyline (data, water, people)
export function flow(ctx, pts, t, col, { n = 8, speed = 0.35, r = 6, k = 1 } = {}) { if (k <= 0) return; const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  ctx.save(); ctx.fillStyle = col; for (let j = 0; j < n; j++) { let s = (((t * speed + j / n) % 1) * tot); if (s > tot * k) continue; let i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; } const f = Math.min(1, s / L[i]);
    const x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); }
// a stroke that draws on (0..1)
export function drawOn(ctx, pts, p, col, w = 4, dash = null) { if (p <= 0) return; const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let rem = tot * clamp(p); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / L[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); rem -= L[i - 1]; } ctx.stroke(); ctx.restore(); }
// pop-in scale for an element centred on (x, y)
export function pop(ctx, t, t0, x, y, fn, d = 0.5) { const p = clamp((t - t0) / d); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, p * 2.5); ctx.translate(x, y); ctx.scale(Math.max(0.01, E.outBack(p)), Math.max(0.01, E.outBack(p))); ctx.translate(-x, -y); fn(p); ctx.restore(); }
// big mono pill tag
export function tag(ctx, s, x, y, col, { size = 22, fg = '#ffffff', align = 'left' } = {}) { if (PL.on) return; ctx.font = fM(size, 700); const w = ctx.measureText(s).width + size * 1.3; const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  rrect(ctx, x0, y - size * 1.15, w, size * 1.7, size * 0.85); ctx.fillStyle = col; ctx.fill(); text(ctx, s, x0 + size * 0.65, y + size * 0.12, fM(size, 700), fg); }

let CFG = null;
function buildScenes() {
  SC.intro = [0, 3.0];
  const S = CFG.SCN;
  S.forEach(([n, ui], i) => { SC[n] = [i === 0 ? 3.0 : U_(ui).v0 - 0.2, i < S.length - 1 ? U_(S[i + 1][1]).v0 - 0.2 : CFG.DUR]; });
}
const acc = () => CFG.accent || D.amber;

// ---------------------------------------------------------------- chrome
function hud(ctx, t, S) {
  if (S === 'intro' || S === 'outro') return;
  const k = pe(t, 3.2, 0.6); ctx.save(); ctx.globalAlpha *= k * 0.92;
  ctx.font = fM(18, 700); const w = ctx.measureText(`OSNGEO  ·  ${CFG.code}`).width + 92;
  rrect(ctx, W - 48 - w, 40, w, 52, 26); ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill(); logo(ctx, W - 48 - w + 8, 46, 40, 0, 1); text(ctx, `OSNGEO  ·  ${CFG.code}`, W - 48 - w + 60, 73, fM(18, 700), D.fg);
  ctx.restore();
}
// caption card for 3-D shots: small kicker + title on a white card (readable over imagery)
export function cap(ctx, t, t0, kick, title, { x = 64, y = 64, size = 44 } = {}) { if (PL.on) return; const k = pe(t, t0, 0.5); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.font = fS(size, 700); const w = Math.max(ctx.measureText(title).width, (ctx.font = fM(18, 700), ctx.measureText(kick).width)) + 64;
  panel(ctx, x, y, w, size + 76, { acc: acc() }); text(ctx, kick, x + 30, y + 38, fM(18, 700), acc()); text(ctx, title, x + 30, y + 38 + size + 14, fS(size, 700), D.fg); ctx.restore(); }
// bottom-left term badge: index, term, English in Fraunces italic
function termBadge(ctx, t) {
  const TM = CFG.TERMS, N = TM.length;
  for (let i = 0; i < N; i++) {
    const [term, eng, , ui] = TM[i];
    const t0 = typeof ui === 'number' ? U_(ui).v0 : ui();
    const nx = i < N - 1 ? (typeof TM[i + 1][3] === 'number' ? U_(TM[i + 1][3]).v0 : TM[i + 1][3]()) : 1e9;
    const t1 = Math.min(t0 + 6, nx - 0.1, SC.soal[0]);
    if (t < t0 || t > t1 + 0.3) continue;
    const p = pe(t, t0, 0.5), q = E.inCubic(prog(t, t1, t1 + 0.3));
    ctx.save(); ctx.globalAlpha *= p * (1 - q);
    ctx.font = fS(34, 700); const w1 = ctx.measureText(term).width; ctx.font = fF(32); const w2 = eng ? ctx.measureText(eng).width : 0;
    const w = Math.max(w1, w2) + 64, x = W - 48 - w + (1 - p) * 30, y = 112;
    panel(ctx, x, y, w, 132, { acc: acc() });
    text(ctx, `ISTILAH ${String(i + 1).padStart(2, '0')}`, x + 26, y + 34, fM(18, 700), acc());
    text(ctx, term, x + 26, y + 76, fS(34, 700), D.fg); if (eng) text(ctx, eng, x + 26, y + 114, fF(30), acc());
    ctx.restore();
  }
}
// intro 3 s: hairline sweep, code, title words, mono subtitle
function intro(ctx, t) {
  bgFill(ctx);
  const sw = pe(t, 0.1, 0.8); ctx.fillStyle = acc(); ctx.fillRect(160, 470, (W - 320) * sw, 2);
  ctx.save(); ctx.globalAlpha *= pe(t, 0.3, 0.4); text(ctx, `${CFG.code}  ·  BAB ${CFG.code.slice(1,3)}  ·  ${({"1":"IKLIM DAN PERUBAHAN IKLIM","2":"KEBENCANAAN DAN MANAJEMEN BENCANA","3":"SUMBER DAYA DAN MANAJEMEN SUMBER DAYA","4":"LINGKUNGAN DAN PEMBANGUNAN BERKELANJUTAN"})[CFG.code[2]] || ""}`, 160, 440, fM(24, 700), acc()); ctx.restore();
  ctx.font = fS(104, 700); const tsz = Math.min(104, Math.floor(104 * (W - 320) / ctx.measureText(CFG.title).width)); headline(ctx, CFG.title, 160, 590, tsz, D.fg, t, 0.55);
  ctx.save(); ctx.globalAlpha *= pe(t, 1.1, 0.5); text(ctx, CFG.sub, 162, 660, fM(28, 500), D.muted); ctx.restore();
  ctx.save(); ctx.globalAlpha *= pe(t, 1.3, 0.5); logo(ctx, W - 160 - 72, 160, 72, 0, 1); text(ctx, 'OSN GEOGRAFI 2027', W - 160, 280, fM(20, 700), D.muted, 'right'); ctx.restore();
  const out = E.inCubic(prog(t, 2.7, 3.0)); if (out > 0) { ctx.fillStyle = `rgba(243,241,236,${out})`; ctx.fillRect(0, 0, W, H); }
}
function outro(ctx, t) {
  const lt = t - SC.outro[0]; bgFill(ctx);
  ctx.fillStyle = acc(); ctx.fillRect(160, 380, (W - 320) * pe(lt, 0.1, 0.8), 2);
  headline(ctx, 'Latihan soalnya di OSNGEO.id', 160, 520, 92, D.fg, lt, 0.3);
  ctx.save(); ctx.globalAlpha *= pe(lt, 0.9, 0.5); text(ctx, `MENU SOAL PENDALAMAN MATERI  ·  BAB ${CFG.code.slice(1,3)}`, 162, 590, fM(26, 700), acc()); ctx.restore();
  ctx.save(); ctx.globalAlpha *= pe(lt, 1.2, 0.5); panel(ctx, 160, 700, 900, 120, { acc: acc() }); text(ctx, 'BERIKUTNYA', 190, 742, fM(18, 700), D.muted); text(ctx, CFG.next, 190, 792, fS(36, 700), D.fg); ctx.restore();
  ctx.save(); ctx.globalAlpha *= pe(lt, 0.6, 0.6); logo(ctx, W - 160 - 220, 640, 220, 0, 1); ctx.restore();
}
function lowerThird(ctx, t) {
  const p = pe(t, 4.6, 0.5), q = E.inCubic(prog(t, 9.6, 10.0)); if (p <= 0 || q >= 1) return;
  ctx.save(); ctx.globalAlpha *= p * (1 - q); const x = 64, y = H - 120; ctx.font = fS(24, 500); panel(ctx, x - 16, y - 50, Math.max(ctx.measureText(CFG.lt).width, 330) + 60, 100, { acc: acc() }); text(ctx, 'VIDEO KONSEP OSN GEOGRAFI', x + 20, y - 6, fM(18, 700), acc()); text(ctx, CFG.lt, x + 20, y + 22, fS(24, 500), D.fg); ctx.restore();
}

// ---------------------------------------------------------------- soal
function sSoal(ctx, t) {
  const Q = CFG.soal;
  scene(ctx, t, 'soal', () => {
    const [tp0, tp1] = T.tm.pause;
    const dock = PE(prog(t, tp1 + 0.2, tp1 + 0.9));
    const correct = pe(t, Q.ansT(), 0.3);
    const opt = (i, ox, oy, ow, oh, fs) => {
      const on = i === Q.ans && correct > 0; ctx.save(); ctx.globalAlpha *= correct > 0 && i !== Q.ans ? 0.3 : 1;
      rrect(ctx, ox, oy, ow, oh, 6); ctx.fillStyle = on ? acc() : D.panel2; ctx.fill(); ctx.strokeStyle = on ? acc() : D.line; ctx.lineWidth = 1.5; ctx.stroke();
      text(ctx, 'ABCDE'[i], ox + 28, oy + oh / 2 + fs * 0.36, fM(fs, 700), on ? D.bg : acc());
      text(ctx, Q.opts[i], ox + 70, oy + oh / 2 + fs * 0.36, fS(fs, 500), on ? D.bg : D.fg);
      ctx.restore();
    };
    const pq = pe(t, SC.soal[0] + 0.2, 0.6);
    if (pq > 0 && dock < 1) {
      ctx.save(); ctx.globalAlpha *= pq * (1 - dock); ctx.translate(0, (1 - pq) * 30);
      label(ctx, 'CONTOH SOAL OSN', 200, 190, acc(), 24);
      wrap(ctx, Q.q, fS(40, 500), 1460).forEach((l, i) => text(ctx, l, 180, 270 + i * 56, fS(40, 500), D.fg));
      Q.opts.forEach((o, i) => opt(i, 180 + (i % 2) * 760, 520 + Math.floor(i / 2) * 104, 730, 84, Q.optFs || 32));
      ctx.restore();
    }
    if (t > tp0 - 0.2 && t < tp1 + 0.4) {
      const a = 1 - pe(t, tp1, 0.3), p = clamp((t - tp0) / (tp1 - tp0));
      ctx.save(); ctx.globalAlpha *= a * pe(t, tp0 - 0.2, 0.3);
      const cx = 1720, cy = 200; ctx.strokeStyle = D.line2; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = acc(); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); ctx.stroke();
      text(ctx, `${Math.max(1, Math.ceil((tp1 - tp0) - (t - tp0)))}`, cx, cy + 22, fM(60, 700), D.fg, 'center'); text(ctx, 'DETIK', cx, cy + 104, fM(18, 700), D.muted, 'center'); ctx.restore();
    }
    if (dock > 0) {
      ctx.save(); ctx.globalAlpha *= dock;
      panel(ctx, 80, 130, 860, 820, {}); label(ctx, 'CONTOH SOAL OSN', 128, 186, acc(), 20);
      const ql = wrap(ctx, Q.q, fS(28, 500), 780); ql.forEach((l, i) => text(ctx, l, 110, 250 + i * 40, fS(28, 500), D.fg));
      const oy = Math.max(470, 250 + ql.length * 40 + 24);
      Q.opts.forEach((o, i) => opt(i, 110, oy + i * 84, 800, 70, 26));
      panel(ctx, 980, 130, 860, 820, { acc: acc() }); label(ctx, 'PEMBAHASAN', 1028, 186, acc(), 20);
      let y = 262; Q.steps().forEach(([t0, s, hl, size]) => {
        const p = pe(t, t0, 0.5); const lines = wrap(ctx, s, fS(size, 700), 760);
        lines.forEach((l) => { if (p > 0) { ctx.save(); ctx.beginPath(); ctx.rect(1000, y - size - 10, 820, size + 30); ctx.clip(); text(ctx, l, 1030, y + (1 - p) * (size + 20), hl ? fM(size, 700) : fS(size, 700), hl ? acc() : D.fg); ctx.restore(); } y += size + 16; });
        y += 20;
      });
      show(ctx, t, Q.ansT(), 1e9, () => { rrect(ctx, 1030, 850, 300, 70, 6); ctx.fillStyle = acc(); ctx.fill(); text(ctx, `JAWABAN  ${'ABCDE'[Q.ans]}`, 1180, 897, fM(30, 700), D.bg, 'center'); });
      ctx.restore();
    }
  });
}
// ---------------------------------------------------------------- jebakan
function sJebakan(ctx, t) {
  const J = CFG.jebakan;
  scene(ctx, t, 'jebakan', () => {
    const k0 = pe(t, SC.jebakan[0] + 0.05, 0.5);
    ctx.fillStyle = D.amber; ctx.fillRect(180, 120, 120 * k0, 6);
    ctx.save(); ctx.globalAlpha *= k0; label(ctx, 'AWAS JEBAKAN', 200, 220, D.amber, 24); ctx.restore();
    headline(ctx, J.title || 'Dua jebakan', 180, 310, 72, D.fg, t, SC.jebakan[0] + 0.2);
    J.items().forEach(([t0, wrong, right, tfix], i) => {
      const p = pe(t, t0, 0.5); if (p <= 0) return;
      const y = 380 + i * 270; ctx.save(); ctx.globalAlpha *= p; ctx.translate((1 - p) * 30, 0);
      panel(ctx, 180, y, 1560, 230, { acc: i ? D.ember : D.amber });
      text(ctx, String(i + 1).padStart(2, '0'), 230, y + 92, fM(48, 700), D.dim);
      const f = pe(t, tfix - 0.3, 0.5);
      text(ctx, wrong, 340, y + 88, fS(38, 500), f > 0 ? D.dim : D.fg);
      if (f > 0) { ctx.font = fS(38, 500); const w = ctx.measureText(wrong).width; ctx.strokeStyle = D.ember; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(340, y + 74); ctx.lineTo(340 + w * f, y + 74); ctx.stroke(); ctx.save(); ctx.globalAlpha *= f; check2(ctx, 362, y + 158, 34, D.green, f); text(ctx, right, 410, y + 172, fS(38, 700), D.green); ctx.restore(); }
      ctx.restore();
    });
  });
}
// ---------------------------------------------------------------- ringkasan + glosarium
function sRingkas(ctx, t) {
  const R = CFG.ringkas;
  scene(ctx, t, 'ringkas', () => {
    ctx.save(); ctx.globalAlpha *= pe(t, SC.ringkas[0] + 0.05, 0.4); label(ctx, 'RINGKASAN', 200, 190, acc(), 24); ctx.restore();
    headline(ctx, R.title || 'Yang wajib kamu ingat', 180, 280, 72, D.fg, t, SC.ringkas[0] + 0.15);
    R.items().forEach(([t0, s], i) => {
      const k = pe(t, t0, 0.5); if (k <= 0) return;
      const y = 340 + i * 150; ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * -30, 0);
      const live = M.bump(t, t0 + 0.3, 1.4) > 0.1;
      panel(ctx, 180, y, 860, 126, { acc: live ? acc() : null, stroke: live ? acc() : D.line });
      text(ctx, String(i + 1).padStart(2, '0'), 214, y + 78, fM(36, 700), live ? acc() : D.dim);
      wrap(ctx, s, fS(30, 600), 720).forEach((l, j, arr) => text(ctx, l, 290, y + 74 + (j - (arr.length - 1) / 2) * 38, fS(30, 600), D.fg));
      ctx.restore();
    });
    const pg = pe(t, SC.ringkas[0] + 0.4, 0.6);
    if (pg > 0) {
      ctx.save(); ctx.globalAlpha *= pg; panel(ctx, 1090, 330, 690, 620, {}); label(ctx, 'ISTILAH ASING OSN', 1136, 384, acc(), 20);
      const G = CFG.TERMS.filter((x) => x[1]); const lh = Math.min(64, 500 / G.length);
      G.forEach(([id, en], i) => { const y = 440 + i * lh; const k = pe(t, SC.ringkas[0] + 0.6 + i * 0.06, 0.4); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k;
        ctx.fillStyle = D.line; ctx.fillRect(1120, y + lh * 0.32, 630, 1);
        let fs = Math.min(26, lh * 0.48); ctx.font = fS(fs, 600); while (ctx.measureText(id).width > 300 && fs > 15) { fs--; ctx.font = fS(fs, 600); } text(ctx, id, 1120, y, fS(fs, 600), D.fg);
        let fe = Math.min(28, lh * 0.52); ctx.font = fF(fe); while (ctx.measureText(en).width > 320 && fe > 15) { fe--; ctx.font = fF(fe); } text(ctx, en, 1750, y, fF(fe), mix(acc(), '#ffffff', 0.2), 'right'); ctx.restore(); });
      ctx.restore();
    }
  });
}

function addHits() {
  CFG.SCN.forEach(([n], i) => { if (i > 0 && n !== 'outro') hit(SC[n][0] + 0.2, 'scene ' + n, 'whoosh', { len: 0.35, gain: 0.18 }); });
  CFG.TERMS.forEach(([s, , , ui]) => hit(typeof ui === 'number' ? U_(ui).v0 : ui(), 'term ' + s, 'tick', { gain: 0.3 }));
  hit(0.15, 'intro sweep', 'whoosh', { len: 0.8, gain: 0.25 });
  const [p0] = T.tm.pause; for (let k = 0; k < 4; k++) hit(p0 + k, 'timer ' + k, 'blip', { pitch: 660, gain: 0.2 });
  hit(CFG.soal.ansT(), 'answer', 'bell', { pitch: 'E6', gain: 0.35 });
  CFG.ringkas.items().forEach(([t0], i) => hit(t0, 'recap ' + i, 'click', { gain: 0.28 }));
  hit(SC.outro[0] + 0.2, 'outro', 'bell', { pitch: 'D6', gain: 0.35 });
  (CFG.hits || (() => {}))(hit);
  HITS.sort((a, b) => a[0] - b[0]);
}

export function run(cfg) {
  CFG = cfg;
  const DRAW = { soal: sSoal, jebakan: sJebakan, ringkas: sRingkas, ...cfg.scenes };
  M.film({
    fonts: [fS(100, 700), fS(40, 500), fS(40, 600), fM(40, 500), fM(40, 700), fF(40)],
    hits: HITS,
    samples: (t) => (cfg.gl && cfg.gl(t) ? 1 : 2),
    async init() {
      T.tm = await fetch('timing.json').then((r) => r.json());
      if (cfg.init) await cfg.init();
      buildScenes(); buildCaps(); addHits();
    },
    draw(ctx, uu, t) {
      if (cfg.plates && t >= cfg.DUR + 100) { const [n, ts] = cfg.plates[Math.min(cfg.plates.length - 1, Math.floor(t - cfg.DUR - 100))]; PL.on = true; const ft = ctx.fillText; ctx.fillText = () => {}; DRAW[n](ctx, ts); ctx.fillText = ft; PL.on = false; vignette(ctx, 0.12); return; }
      TT.t = t;
      const S = Object.keys(SC).find((k) => t >= SC[k][0] && t < SC[k][1]) || 'outro';
      const one = (n) => { if (n === 'intro') intro(ctx, t); else if (n === 'outro') outro(ctx, t);
        else if (!['soal', 'jebakan', 'ringkas'].includes(n)) { const [a, b] = SC[n]; const k = prog(t, a, b); const z = 1 + 0.045 * k; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); DRAW[n](ctx, t); ctx.restore(); }
        else DRAW[n](ctx, t); };
      const ord = ['intro', ...CFG.SCN.map((x) => x[0])]; const i = ord.indexOf(S); const TR = 0.7; const p = (t - SC[S][0]) / TR;
      if (i > 1 && p < 1) { const e = E.inOutCubic(clamp(p)); const prev = ord[i - 1];
        ctx.save(); ctx.translate(-e * W * 0.35, 0); one(prev); ctx.fillStyle = `rgba(20,28,32,${0.35 * e})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        const X = W * (1 - e); ctx.save(); ctx.beginPath(); ctx.rect(X, 0, W - X + 1, H); ctx.clip(); ctx.translate((1 - e) * W * 0.25, 0); one(S); ctx.restore();
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30; ctx.fillStyle = acc(); ctx.fillRect(X - 10, 0, 10, H); ctx.restore();
      } else one(S);
      if (S !== 'intro' && S !== 'outro') { hud(ctx, t, S); if (S !== 'ringkas') termBadge(ctx, t); lowerThird(ctx, t); }
    },
  });
}
