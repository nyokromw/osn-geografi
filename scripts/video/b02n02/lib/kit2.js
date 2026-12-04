// OSNGEO.id · Bab 2 "Ruang Pantau" kit — premium dark documentary look, distinct from Bab 1.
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
  bg: '#0A1016', bg2: '#0E161D', panel: '#121C24', panel2: '#17232D', line: '#24343F', line2: '#2F4351',
  fg: '#E9EEF1', muted: '#8C9DA9', dim: '#5B6D79',
  amber: '#FFB547', cyan: '#46C7E5', ember: '#FF6A4D', green: '#58D39B', violet: '#A08CFF', sand: '#D9B98A',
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
export const exitP = (t, n, d = 0.3) => E.inCubic(prog(t, SC[n][1] - d, SC[n][1]));
export function bgFill(ctx, c1 = D.bg, c2 = D.bg2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c2); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
export function grid(ctx, a = 0.05, step = 80) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = D.fg; ctx.lineWidth = 1; for (let x = step; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = step; y < H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.restore(); }
export function vignette(ctx, a = 0.55) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
export function scene(ctx, t, n, fn, { bg = true, gridA = 0.045 } = {}) { if (bg) { bgFill(ctx); grid(ctx, gridA); } const ex = exitP(t, n); ctx.save(); ctx.globalAlpha = 1 - ex; fn(); ctx.restore(); }
// thin panel with corner brackets
export function panel(ctx, x, y, w, h, { fill_ = 'rgba(18,28,36,0.86)', stroke = D.line, acc = null, r = 6 } = {}) { if (PL.on) return;
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = fill_; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
  if (acc) { ctx.strokeStyle = acc; ctx.lineWidth = 3; const L = 18; [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([cx, cy, sx, sy]) => { ctx.beginPath(); ctx.moveTo(cx, cy + sy * L); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * L, cy); ctx.stroke(); }); }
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

let CFG = null;
function buildScenes() {
  SC.intro = [0, 3.0];
  const S = CFG.SCN;
  S.forEach(([n, ui], i) => { SC[n] = [i === 0 ? 3.0 : U_(ui).v0 - 0.2, i < S.length - 1 ? U_(S[i + 1][1]).v0 - 0.2 : CFG.DUR]; });
}
const acc = () => CFG.accent || D.amber;

// ---------------------------------------------------------------- chrome
function hud(ctx, t, S) {
  const a = S === 'intro' || S === 'outro' ? 0 : 1; if (!a) return;
  ctx.save();
  // top-left breadcrumb (mono), fades in once
  const k = pe(t, 3.2, 0.6); ctx.globalAlpha *= k;
  text(ctx, 'OSNGEO', 64, 62, fM(20, 700), D.fg); ctx.font = fM(20, 700); const w0 = ctx.measureText('OSNGEO').width;
  text(ctx, `/  BAB 02 MITIGASI BENCANA  /  ${CFG.code}`, 64 + w0 + 14, 62, fM(20, 500), D.muted);
  // top-right: scene index ticks
  const keys = CFG.SCN.map((s) => s[0]).filter((n) => n !== 'outro'); const idx = keys.indexOf(S);
  keys.forEach((n, i) => { const x = W - 64 - (keys.length - 1 - i) * 26; ctx.fillStyle = i === idx ? acc() : i < idx ? D.muted : D.line2; ctx.fillRect(x - 8, 50, 16, 4); });
  ctx.restore();
  // corner brackets of the frame
  ctx.save(); ctx.globalAlpha *= 0.55 * k; ctx.strokeStyle = D.muted; ctx.lineWidth = 2; const L = 26, m = 30;
  [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.beginPath(); ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y); ctx.lineTo(x + sx * L, y); ctx.stroke(); });
  ctx.restore();
}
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
    const w = Math.max(w1, w2) + 64, x = 64 - (1 - p) * 30, y = H - 196;
    panel(ctx, x, y, w, 132, { acc: acc() });
    text(ctx, `ISTILAH ${String(i + 1).padStart(2, '0')}`, x + 26, y + 34, fM(18, 700), acc());
    text(ctx, term, x + 26, y + 76, fS(34, 700), D.fg); if (eng) text(ctx, eng, x + 26, y + 114, fF(30), mix(acc(), '#ffffff', 0.25));
    ctx.restore();
  }
}
// intro 3 s: hairline sweep, code, title words, mono subtitle
function intro(ctx, t) {
  bgFill(ctx); grid(ctx, 0.04);
  const sw = pe(t, 0.1, 0.8); ctx.fillStyle = acc(); ctx.fillRect(160, 470, (W - 320) * sw, 2);
  ctx.save(); ctx.globalAlpha *= pe(t, 0.3, 0.4); text(ctx, `${CFG.code}  ·  BAB 02  ·  MITIGASI BENCANA`, 160, 440, fM(24, 700), acc()); ctx.restore();
  headline(ctx, CFG.title, 160, 590, 104, D.fg, t, 0.55);
  ctx.save(); ctx.globalAlpha *= pe(t, 1.1, 0.5); text(ctx, CFG.sub, 162, 660, fM(28, 500), D.muted); ctx.restore();
  ctx.save(); ctx.globalAlpha *= pe(t, 1.3, 0.5); logo(ctx, W - 160 - 72, 160, 72, 0, 1); text(ctx, 'OSN GEOGRAFI 2027', W - 160, 280, fM(20, 700), D.muted, 'right'); ctx.restore();
  vignette(ctx, 0.5);
  const out = E.inCubic(prog(t, 2.7, 3.0)); if (out > 0) { ctx.fillStyle = `rgba(10,16,22,${out})`; ctx.fillRect(0, 0, W, H); }
}
function outro(ctx, t) {
  const lt = t - SC.outro[0]; bgFill(ctx); grid(ctx, 0.04);
  ctx.fillStyle = acc(); ctx.fillRect(160, 380, (W - 320) * pe(lt, 0.1, 0.8), 2);
  headline(ctx, 'Latihan soalnya di OSNGEO.id', 160, 520, 92, D.fg, lt, 0.3);
  ctx.save(); ctx.globalAlpha *= pe(lt, 0.9, 0.5); text(ctx, 'MENU SOAL PENDALAMAN MATERI  ·  BAB 02', 162, 590, fM(26, 700), acc()); ctx.restore();
  ctx.save(); ctx.globalAlpha *= pe(lt, 1.2, 0.5); panel(ctx, 160, 700, 900, 120, { acc: acc() }); text(ctx, 'BERIKUTNYA', 190, 742, fM(18, 700), D.muted); text(ctx, CFG.next, 190, 792, fS(36, 700), D.fg); ctx.restore();
  ctx.save(); ctx.globalAlpha *= pe(lt, 0.6, 0.6); logo(ctx, W - 160 - 220, 640, 220, 0, 1); ctx.restore();
  vignette(ctx, 0.45);
}
function lowerThird(ctx, t) {
  const p = pe(t, 4.6, 0.5), q = E.inCubic(prog(t, 9.6, 10.0)); if (p <= 0 || q >= 1) return;
  ctx.save(); ctx.globalAlpha *= p * (1 - q); const x = 64, y = H - 120;
  ctx.fillStyle = acc(); ctx.fillRect(x, y - 30, 4, 56); text(ctx, 'VIDEO KONSEP OSN GEOGRAFI', x + 20, y - 6, fM(18, 700), acc()); text(ctx, CFG.lt, x + 20, y + 22, fS(24, 500), D.fg); ctx.restore();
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
    stripes(ctx, 0, 120, W * k0, 16, D.amber, 0.9);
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
      if (cfg.plates && t >= cfg.DUR + 100) { const [n, ts] = cfg.plates[Math.min(cfg.plates.length - 1, Math.floor(t - cfg.DUR - 100))]; PL.on = true; const ft = ctx.fillText; ctx.fillText = () => {}; DRAW[n](ctx, ts); ctx.fillText = ft; PL.on = false; vignette(ctx, 0.3); return; }
      const S = Object.keys(SC).find((k) => t >= SC[k][0] && t < SC[k][1]) || 'outro';
      if (S === 'intro') intro(ctx, t);
      else if (S === 'outro') outro(ctx, t);
      else if (!['soal', 'jebakan', 'ringkas'].includes(S)) { const [a, b] = SC[S]; const k = prog(t, a, b); const z = 1 + 0.035 * k; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); DRAW[S](ctx, t); ctx.restore(); vignette(ctx, 0.35); }
      else DRAW[S](ctx, t);
      if (S !== 'intro' && S !== 'outro') { hud(ctx, t, S); if (S !== 'ringkas') termBadge(ctx, t); lowerThird(ctx, t); }
      // film grain, subliminal
      ctx.save(); ctx.globalAlpha = 0.035; const f = Math.floor(t * 12); for (let i = 0; i < 260; i++) { ctx.fillStyle = hash01(i, f) > 0.5 ? '#ffffff' : '#000000'; ctx.fillRect(hash01(i, f + 7) * W, hash01(i, f + 13) * H, 2, 2); } ctx.restore();
    },
  });
}
