// B02-07 · Banjir dan Rob · OSNGEO.id — Bab 2 near-realistic (real DEM + Sentinel-2 of Semarang–Demak).
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw, U_, wrap } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, label, callout, leader, headline, cap } from './lib/kit3.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 221.2;
const ACC = D.cyan;
let S = null, TEX_DAS = null;
const EX = 2.2;
const ease = E.inOutSine;
function geoCam(t, a, b, fA, tA, fB, tB) { const k = ease(clamp((t - a) / (b - a))); const f = [lerp(fA[0], fB[0], k), lerp(fA[1], fB[1], k), lerp(fA[2], fB[2], k)], g = [lerp(tA[0], tB[0], k), lerp(tA[1], tB[1], k), lerp(tA[2], tB[2], k)];
  const P = S.xyz(f[0], f[1], 0); P.y = Math.max(P.y + 0.3, f[2]); EA.lookAlong(S, P, S.xyz(g[0], g[1], g[2])); }
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const sea = (m) => { if (S.water) S.water.position.y = (m / 1000) * EX; };
const DAS = [[110.33, -7.15], [110.44, -7.15], [110.455, -7.06], [110.435, -6.985], [110.405, -6.965], [110.37, -6.995], [110.34, -7.08]];
const RIV = [[110.392, -7.135], [110.4, -7.09], [110.405, -7.05], [110.41, -7.01], [110.405, -6.975], [110.4, -6.955]];

function build() {
  const R = EA.valley(S, RIV, 0.0004, 0.002);
  TEX_DAS = EA.overlay(S, (x, w, h, px) => { x.fillStyle = 'rgba(70,170,220,0.22)'; x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineWidth = 5; x.setLineDash([18, 12]); x.beginPath(); DAS.forEach(([a, b], i) => { const [X, Y] = px(a, b); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.fill(); x.stroke(); x.setLineDash([]);
    x.strokeStyle = 'rgba(40,140,210,0.95)'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); R.forEach(([a, b], i) => { const [X, Y] = px(a, b); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); }, 1536);
}
// ---------------------------------------------------------------- 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    sea(lerp(1.5, 5.5, ease(clamp((t - u(0)) / 8)))); S.ovA.value = 0;
    geoCam(t, 3, SC.hook[1], [110.47, -7.035, 0.9], [110.45, -6.95, 0], [110.46, -7.02, 0.7], [110.44, -6.95, 0]);
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'PESISIR UTARA JAWA', 'Kampung yang tergenang air laut');
    show(ctx, t, u(1), 1e9, () => { panel(ctx, W - 520, 300, 456, 150, { acc: ACC }); text(ctx, 'tanpa hujan', W - 490, 360, fS(34, 700), D.fg); text(ctx, 'tanpa sungai meluap', W - 490, 410, fS(28, 500), D.muted); });
    show(ctx, t, u(2), 1e9, () => { panel(ctx, W / 2 - 260, 930, 520, 90, { acc: ACC }); text(ctx, 'air datang dari laut', W / 2, 988, fS(34, 600), D.fg, 'center'); });
  }, { bg: false });
}
function sDAS(ctx, t) {
  scene(ctx, t, 'das', () => {
    sea(1.5); S.ovl.value = TEX_DAS; S.ovA.value = pe(t, u(5) + 0.4, 1.2);
    geoCam(t, SC.das[0], SC.das[1], [110.44, -6.86, 6.5], [110.4, -7.05, 0], [110.47, -6.88, 6.0], [110.4, -7.06, 0]);
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(5), 'DAERAH ALIRAN SUNGAI', 'DAS · watershed');
    show(ctx, t, u(5) + 1, 1e9, () => { const [x, y] = scr(110.405, -7.06, 0.1); leader(ctx, x, y, x + 180, y - 120, '#ffffff'); callout(ctx, x + 190, y - 130, 'SUNGAI', 'semua hujan di DAS berkumpul ke sini', ACC); });
    show(ctx, t, u(5) + 1, 1e9, () => text(ctx, 'batas DAS disederhanakan', 64, H - 40, fM(16, 500), '#ffffff'));
    // inset: infiltration vs runoff
    show(ctx, t, u(6), 1e9, () => { const x0 = 64, y0 = 640; panel(ctx, x0, y0, 620, 300, {}); ctx.save(); rrect(ctx, x0, y0, 620, 300, 10); ctx.clip(); ctx.fillStyle = '#CFE0E8'; ctx.fillRect(x0, y0, 620, 140); ctx.fillStyle = '#9C8462'; ctx.fillRect(x0, y0 + 140, 620, 160);
      for (let i = 0; i < 26; i++) { const ph = (t * 1.3 + hash01(i, 2)) % 1; const x = x0 + 20 + hash01(i, 3) * 580; ctx.strokeStyle = 'rgba(52,120,170,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y0 + ph * 120); ctx.lineTo(x - 3, y0 + ph * 120 + 14); ctx.stroke(); }
      const ph = (t * 0.6) % 1; ctx.fillStyle = 'rgba(52,120,170,0.8)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x0 + 90 + i * 30, y0 + 160 + ((ph + i / 5) % 1) * 110, 6, 0, 7); ctx.fill(); } ctx.strokeStyle = 'rgba(52,120,170,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 330, y0 + 136); ctx.lineTo(x0 + 330 + 230 * ph, y0 + 136); ctx.stroke();
      ctx.restore(); text(ctx, 'infiltrasi', x0 + 90, y0 + 290, fS(24, 700), D.fg); text(ctx, 'limpasan · runoff →', x0 + 330, y0 + 120, fS(24, 700), D.fg); });
    show(ctx, t, u(7), 1e9, () => { panel(ctx, W - 560, 880, 496, 90, { acc: ACC }); text(ctx, 'limpasan mengisi sungai', W - 530, 938, fS(30, 600), D.fg); });
  }, { bg: false });
}
function sRob(ctx, t) {
  scene(ctx, t, 'rob', () => {
    const lvl = t < u(23) ? 1.5 : t < u(24) ? lerp(1.5, 3, ease(clamp((t - u(23)) / 3))) : lerp(3, 6, ease(clamp((t - u(24)) / 6))); sea(lvl); S.ovA.value = 0;
    geoCam(t, SC.rob[0], SC.rob[1], [110.52, -7.04, 1.3], [110.5, -6.95, 0], [110.56, -7.03, 1.1], [110.53, -6.95, 0]);
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(20), 'BANJIR ROB · tidal flood', 'Air pasang menggenangi pesisir');
    // inset rates
    show(ctx, t, u(23), 1e9, () => { const x0 = W - 640, y0 = 300; panel(ctx, x0, y0, 576, 420, { acc: ACC }); text(ctx, 'LAJU PER TAHUN', x0 + 30, y0 + 46, fM(20, 700), ACC);
      const k1 = pe(t, u(23) + 0.4, 1); ctx.fillStyle = ACC; ctx.fillRect(x0 + 60, y0 + 340 - 24 * k1, 160, 24 * k1); text(ctx, 'muka laut naik', x0 + 60, y0 + 380, fS(24, 600), D.fg); text(ctx, 'beberapa mm', x0 + 60, y0 + 300 - 24 * k1, fM(22, 700), ACC);
      if (t > u(24)) { const k2 = pe(t, u(25), 1.5); ctx.fillStyle = D.ember; ctx.fillRect(x0 + 330, y0 + 340 - 230 * k2, 160, 230 * k2); text(ctx, 'tanah ambles', x0 + 330, y0 + 380, fS(24, 600), D.fg); text(ctx, 'beberapa cm', x0 + 330, y0 + 300 - 230 * k2, fM(22, 700), D.ember); } });
    show(ctx, t, u(25), 1e9, () => callout(ctx, 64, 980, 'AMBLESAN TANAH · land subsidence', 'air tanah disedot berlebihan', D.ember));
    show(ctx, t, u(26), 1e9, () => { panel(ctx, 64, 250, 560, 100, { acc: D.ember }); text(ctx, 'Jakarta · Semarang · Pekalongan · Demak', 92, 310, fS(26, 600), D.fg); });
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D
function tile(ctx, x0, y0, w, h, kind, t) {
  ctx.save(); rrect(ctx, x0, y0, w, h, 10); ctx.clip(); ctx.fillStyle = '#CFE0E8'; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = kind ? '#8F9399' : '#7D6A50'; ctx.fillRect(x0, y0 + h * 0.62, w, h * 0.38);
  if (!kind) for (let i = 0; i < 8; i++) { const x = x0 + 30 + i * (w - 60) / 7; ctx.fillStyle = '#5A3E28'; ctx.fillRect(x - 4, y0 + h * 0.4, 8, h * 0.22); ctx.fillStyle = '#4E8A45'; ctx.beginPath(); ctx.arc(x, y0 + h * 0.36, 30, 0, 7); ctx.fill(); }
  else for (let i = 0; i < 6; i++) { const x = x0 + 20 + i * (w - 40) / 6; ctx.fillStyle = ['#E8E2D6', '#D9D2C4', '#C9C0B0'][i % 3]; ctx.fillRect(x, y0 + h * (0.3 + 0.06 * (i % 3)), (w - 40) / 6 - 10, h * (0.32 - 0.06 * (i % 3))); }
  for (let i = 0; i < 30; i++) { const ph = (t * 1.3 + hash01(i, 2)) % 1; const x = x0 + 10 + hash01(i, 3) * (w - 20); ctx.strokeStyle = 'rgba(52,120,170,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y0 + ph * h * 0.5); ctx.lineTo(x - 3, y0 + ph * h * 0.5 + 14); ctx.stroke(); }
  const ph = (t * 0.5) % 1;
  if (!kind) { for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(52,120,170,0.8)'; ctx.beginPath(); ctx.arc(x0 + 40 + i * (w - 80) / 8, y0 + h * 0.66 + ((ph + i / 9) % 1) * h * 0.3, 6, 0, 7); ctx.fill(); } }
  else { ctx.fillStyle = 'rgba(52,120,170,0.75)'; ctx.fillRect(x0, y0 + h * 0.6, w * (0.3 + 0.7 * ph), 12); }
  ctx.restore();
}
function sKoef(ctx, t) {
  scene(ctx, t, 'koef', () => {
    headline(ctx, 'Koefisien limpasan · C', 160, 150, 56, D.fg, t, u(8));
    show(ctx, t, u(9) - 0.2, 1e9, () => { tile(ctx, 160, 260, 760, 460, 0, t); text(ctx, 'HUTAN', 160, 780, fM(22, 700), D.green); text(ctx, 'C ≈ 0,1 – 0,2', 160, 840, fS(52, 700), D.fg); text(ctx, 'sebagian besar meresap', 160, 890, fS(26, 500), D.muted); });
    show(ctx, t, u(10) - 0.2, 1e9, () => { tile(ctx, 1000, 260, 760, 460, 1, t); text(ctx, 'PERMUKIMAN · ASPAL', 1000, 780, fM(22, 700), D.ember); text(ctx, 'C ≈ 0,7 – 0,95', 1000, 840, fS(52, 700), D.fg); text(ctx, 'hampir semua jadi limpasan', 1000, 890, fS(26, 500), D.muted); });
    show(ctx, t, u(11), 1e9, () => { panel(ctx, 160, 940, 1600, 80, { acc: ACC }); text(ctx, 'hutan hulu → permukiman: air ke sungai lebih banyak dan lebih cepat', 190, 992, fS(28, 600), D.fg); });
  });
}
function sRasional(ctx, t) {
  scene(ctx, t, 'rasional', () => {
    show(ctx, t, u(12), 1e9, () => { text(ctx, 'METODE RASIONAL · rational method', 160, 200, fM(22, 700), ACC); });
    const parts = [['Q', D.fg, 'debit puncak', 'm³/detik'], ['=', D.muted], ['0,278', D.muted, 'pengubah satuan', ''], ['×', D.muted], ['C', D.green, 'koefisien limpasan', ''], ['×', D.muted], ['I', D.cyan, 'intensitas hujan', 'mm/jam'], ['×', D.muted], ['A', D.sand, 'luas DAS', 'km²']];
    let x = 160; parts.forEach(([s, col, d, un], i) => { const k = pe(t, u(13) + i * 0.25, 0.5); ctx.font = fS(110, 700); let w = ctx.measureText(s).width; if (d) { ctx.font = fS(24, 600); w = Math.max(w, ctx.measureText(d).width); } if (k > 0) { ctx.save(); ctx.globalAlpha *= k; text(ctx, s, x, 560, fS(110, 700), col); if (d) { text(ctx, d, x, 640, fS(24, 600), D.fg); if (un) text(ctx, un, x, 676, fM(20, 700), D.muted); } ctx.restore(); } x += w + (d ? 34 : 24); });
    show(ctx, t, u(15), 1e9, () => { panel(ctx, 200, 780, 900, 90, { acc: ACC }); text(ctx, '0,278 hanya mengubah satuan, bukan bagian dari fisika banjir', 230, 838, fS(26, 600), D.fg); });
  });
}
function sJenis(ctx, t) {
  scene(ctx, t, 'jenis', () => {
    headline(ctx, 'Jenis banjir', 160, 150, 56, D.fg, t, u(16));
    const K = [[u(17), 'KIRIMAN', 'hujan di hulu'], [u(18), 'BANDANG', 'flash flood · tiba-tiba, bawa batu & kayu'], [u(19), 'GENANGAN', 'hujan lokal tak bisa mengalir'], [u(20), 'ROB', 'tidal flood · pasang air laut']];
    K.forEach(([t0, a, b], i) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 160 + i * 410; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x, 280, 380, 520, { acc: i === 3 ? D.ember : ACC }); text(ctx, `0${i + 1}`, x + 30, 340, fM(24, 700), D.muted); text(ctx, a, x + 30, 640, fS(40, 700), D.fg); wrap(ctx, b, fS(24, 500), 320).forEach((l, j) => text(ctx, l, x + 30, 690 + j * 34, fS(24, 500), D.muted));
      const lt = t - t0; ctx.fillStyle = 'rgba(52,120,170,0.75)'; const lv = Math.min(1, lt / 2) * 120; ctx.fillRect(x + 30, 560 - lv, 320, lv); ctx.restore(); });
  });
}
function sAbrasi(ctx, t) {
  scene(ctx, t, 'abrasi', () => {
    headline(ctx, 'Abrasi: pantai dikikis gelombang', 160, 150, 56, D.fg, t, u(27));
    const half = (x0, mangrove) => { ctx.save(); rrect(ctx, x0, 260, 760, 560, 10); ctx.clip(); ctx.fillStyle = '#9FC6DB'; ctx.fillRect(x0, 260, 760, 560); const back = mangrove ? 0 : Math.min(1, Math.max(0, t - u(28)) / 4) * 220;
      ctx.fillStyle = '#D9C59C'; ctx.beginPath(); ctx.moveTo(x0, 820); ctx.lineTo(x0, 560 + back * 0.2); for (let i = 0; i <= 20; i++) { ctx.lineTo(x0 + 380 - back + i * 0, 0); } ctx.restore();
      ctx.save(); rrect(ctx, x0, 260, 760, 560, 10); ctx.clip(); ctx.fillStyle = '#D9C59C'; ctx.fillRect(x0, 260, 360 - back, 560); for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 + 760 - ph * (400 - back), 300 + i * 90); ctx.quadraticCurveTo(x0 + 740 - ph * (400 - back), 330 + i * 90, x0 + 760 - ph * (400 - back), 360 + i * 90); ctx.stroke(); }
      if (mangrove) for (let i = 0; i < 18; i++) { const x = x0 + 300 + (i % 3) * 40, y = 290 + Math.floor(i / 3) * 90; ctx.fillStyle = '#3F7A3E'; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); }
      ctx.restore(); ctx.strokeStyle = D.line2; ctx.lineWidth = 2; rrect(ctx, x0, 260, 760, 560, 10); ctx.stroke(); };
    half(160, true); text(ctx, 'dengan sabuk mangrove: pantai bertahan', 160, 880, fS(28, 600), D.green);
    show(ctx, t, u(28), 1e9, () => { half(1000, false); text(ctx, 'mangrove ditebang: garis pantai mundur', 1000, 880, fS(28, 600), D.ember); });
  });
}
function sMitigasi(ctx, t) {
  scene(ctx, t, 'mitigasi', () => {
    headline(ctx, 'Mitigasi banjir dan rob', 160, 150, 56, D.fg, t, u(29));
    const L = [['hutan hulu', 'menjaga'], ['sumur resapan', 'biopori'], ['normalisasi', 'sungai'], ['tanggul laut', ''], ['kurangi', 'air tanah'], ['tanam kembali', 'mangrove']];
    L.forEach(([a, b], i) => { const t0 = u(30) + i * 1.6; const k = pe(t, t0, 0.5); if (k <= 0) return; const x = 160 + (i % 3) * 540, y = 300 + Math.floor(i / 3) * 300; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x, y, 500, 240, { acc: ACC }); text(ctx, `0${i + 1}`, x + 30, y + 56, fM(22, 700), ACC); text(ctx, a, x + 30, y + 150, fS(38, 700), D.fg); text(ctx, b, x + 30, y + 196, fS(28, 500), D.muted); ctx.restore(); });
  });
}

// thumbnail hero (plates only): coastal kampung under tidal flood
function sHero(ctx, ts) { const k = Math.round(ts - 1000); sea(8.5); S.ovA.value = 0;
  const C = [[[110.45, -7.005, 0.7], [110.43, -6.962, 0]], [[110.47, -7.02, 1.1], [110.44, -6.965, 0]], [[110.43, -7.0, 0.6], [110.445, -6.965, 0]]][k];
  geoCam(0, 0, 1, C[0], C[1], C[0], C[1]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B02-07', title: 'Banjir dan Rob', sub: 'DAS · koefisien limpasan · metode rasional · amblesan', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 3: Hidrometeorologi', next: 'B02-08 · Kekeringan dan Karhutla',
  gl: (t) => ['hook', 'das', 'rob'].some((n) => SC[n] && t >= SC[n][0] && t < SC[n][1]),
  SCN: [['hook', 0], ['das', 4], ['koef', 8], ['rasional', 12], ['jenis', 16], ['rob', 21], ['abrasi', 27], ['mitigasi', 29], ['soal', 31], ['jebakan', 35], ['ringkas', 39], ['outro', 41]],
  TERMS: [['Daerah aliran sungai', 'watershed', '', 5], ['Limpasan', 'runoff', '', 6], ['Koefisien limpasan', 'runoff coefficient', '', 8], ['Metode rasional', 'rational method', '', 12], ['Banjir bandang', 'flash flood', '', 18], ['Banjir rob', 'tidal flood', '', 20], ['Amblesan tanah', 'land subsidence', '', 25], ['Abrasi', 'coastal erosion', '', 27]],
  soal: {
    q: 'Sebuah DAS seluas 10 km² memiliki koefisien limpasan 0,6 dan diguyur hujan dengan intensitas 50 mm/jam. Dengan metode rasional, debit puncaknya adalah …',
    opts: ['30 m³/detik', '83,4 m³/detik', '300 m³/detik', '834 m³/detik', '3.000 m³/detik'], ans: 1, optFs: 30,
    ansT: () => tw('jawabannya', u(34) - 0.3),
    steps: () => [[u(32), 'Q = 0,278 × 0,6 × 50 × 10', 1, 32], [u(33), '= 0,278 × 300', 1, 32], [tw('delapan', u(33)), '= 83,4 m³/detik', 0, 44]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(36), 'Banjir rob butuh hujan', 'Rob = pasang laut di daratan rendah & ambles', u(37)], [u(38), 'Q = C × I × A saja', 'Jangan lupa 0,278 (mm/jam & km²)', tw('karena', u(38))]] },
  ringkas: { items: () => [[tw('tutupan', u(40)), 'Tutupan lahan menentukan C'], [tw('debit', u(40)), 'Q = 0,278 × C × I × A'], [tw('rob', u(40)), 'Rob: pasang + muka laut naik + amblesan']] },
  scenes: { hero: sHero, hook: sHook, das: sDAS, koef: sKoef, rasional: sRasional, jenis: sJenis, rob: sRob, abrasi: sAbrasi, mitigasi: sMitigasi },
  async init() { await G3.initGL({ exposure: 0.75 }); const Ed = await EA.loadEarth('semarang'); for (let i = 0; i < Ed.dem.length; i++) if (Ed.dem[i] < 2) Ed.dem[i] = -3; S = EA.earthSet(Ed, { exag: EX, sunEl: 32, sunAz: 100, sea: 0 }); build(); },
});
