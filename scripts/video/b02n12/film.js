// B02-12 · Kapasitas dan Kelompok Rentan · OSNGEO.id — Bab 2 dynamic (kit4): Aceh 2004 + Simeulue (smong) 3-D, people-centred animations.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import { tw, U_, wrap } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, label, callout, leader, headline, cap, cam2, flow, drawOn, pop, tag, topo } from './lib/kit4.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 292.2;
const ACC = '#2E8A5C';
const PINK = '#C2407A', VIO = '#6A55C9';
let A = null, ARR = null, S = null, RUN = [];
const ease = E.inOutSine;
const scrS = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
function geoCam(set, t, a, b, fA, tA, fB, tB, e = ease) { const k = e(clamp((t - a) / (b - a))); const f = [lerp(fA[0], fB[0], k), lerp(fA[1], fB[1], k), lerp(fA[2], fB[2], k)], g = [lerp(tA[0], tB[0], k), lerp(tA[1], tB[1], k), lerp(tA[2], tB[2], k)];
  const P = set.xyz(f[0], f[1], 0); P.y = Math.max(P.y + 0.3, f[2]); EA.lookAlong(set, P, set.xyz(g[0], g[1], g[2])); }
// steepest ascent from coastal cells to the hills: villagers running uphill (smong)
function ascents() { const [lo0, lo1, la0, la1] = S.meta.bbox; const out = [];
  for (let k = 0; k < 4000 && out.length < 70; k++) { const lon = lo0 + hash01(k, 7) * (lo1 - lo0), lat = la0 + hash01(k, 8) * (la1 - la0); const h = S.h(lon, lat); if (h < 2 || h > 30) continue;
    const pts = [[lon, lat]]; let x = lon, y = lat; for (let i = 0; i < 60; i++) { let best = null, bh = S.h(x, y); for (let a = 0; a < 12; a++) { const an = a / 12 * 6.283; const nx = x + Math.cos(an) * 0.004, ny = y + Math.sin(an) * 0.004; const hh = S.h(nx, ny); if (hh > bh) { bh = hh; best = [nx, ny]; } } if (!best) break; x = best[0]; y = best[1]; pts.push([x, y]); if (bh > 150) break; }
    if (pts.length > 8) out.push(pts); } RUN = out; }
// ---------------------------------------------------------------- 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { A.waterT(t, 2); A.ovl.value = ARR.tex; A.ovT.value = lerp(0.35, 0.8, clamp((t - 3) / 25));
    geoCam(A, t, 3, SC.hook[1], [95.36, 5.67, 2.4], [95.31, 5.55, 0], [95.33, 5.625, 1.3], [95.31, 5.553, 0]);
    G3.renderSet(ctx, A, t, 0); if (PL.on) return; ctx.fillStyle = 'rgba(12,20,26,0.25)'; ctx.fillRect(0, 0, W, H);
    cap(ctx, t, u(0), 'TSUNAMI 2004 · DESA-DESA DI ACEH', 'Korban tidak sama');
    // pictogram: 1 man vs 3-4 women
    const k = pe(t, tw('perempuan', u(0)), 0.6); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; panel(ctx, W - 720, 250, 656, 330, { acc: PINK }); text(ctx, 'PERBANDINGAN KORBAN', W - 690, 296, fM(20, 700), PINK);
      I.person(ctx, W - 620, 400, 110, '#5E6B70'); text(ctx, 'laki-laki', W - 620, 490, fM(18, 700), D.muted, 'center');
      for (let i = 0; i < 4; i++) pop(ctx, t, tw('tiga', u(0)) + i * 0.25, W - 470 + i * 100, 400, () => { ctx.globalAlpha *= i === 3 ? 0.45 : 1; I.person(ctx, W - 470 + i * 100, 400, 110, PINK, { kind: 'woman' }); });
      text(ctx, 'perempuan', W - 320, 490, fM(18, 700), PINK, 'center'); text(ctx, '3 – 4 ×', W - 690, 552, fS(44, 700), D.fg); ctx.restore(); }
    const R = [['di rumah menjaga anak', (x, y) => { I.house(ctx, x - 14, y + 4, 44, D.fg); I.person(ctx, x + 22, y + 8, 30, PINK, { kind: 'child' }); }, tw('rumah', u(1))], ['tak sempat lari', (x, y) => I.person(ctx, x, y + 4, 44, D.fg, { walk: 0.5 }), tw('sempat', u(1))], ['tak bisa berenang', (x, y) => I.wave(ctx, x, y, 44, '#1F7FA8', t), tw('berenang', u(1))]];
    R.forEach(([s, ic, t0], i) => show(ctx, t, t0, 1e9, () => { const y = 600 + i * 84; panel(ctx, W - 720, y, 656, 72, { acc: PINK }); ic(W - 670, y + 34); text(ctx, s, W - 620, y + 46, fS(28, 700), D.fg); }));
    show(ctx, t, u(2), 1e9, () => { panel(ctx, 64, 930, 900, 90, { acc: ACC }); text(ctx, 'bencana yang sama · dampak tidak sama', 94, 988, fS(32, 700), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'Banda Aceh · Sentinel-2 + DEM · genangan ilustrasi', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
function sSmong(ctx, t) {
  scene(ctx, t, 'smong', () => { S.waterT(t); const a = SC.smong[0], b = SC.smong[1];
    EA.orbit(S, 96.12, 2.63, 0, lerp(48, 34, ease(clamp((t - a) / (b - a)))), lerp(-150, -120, ease(clamp((t - a) / (b - a)))), lerp(30, 24, ease(clamp((t - a) / (b - a)))));
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'PULAU SIMEULUE · ACEH', 'Smong · kearifan lokal');
    const tr = tw('surut', u(28)); RUN.forEach((r, i) => { const k = clamp((t - tr - hash01(i, 2) * 1.5) / 4); if (k <= 0) return; const P = r.map(([lo, la]) => { const [x, y, ok] = scrS(lo, la, 0.05); return [x, y, ok]; }).filter((p) => p[2]); if (P.length < 2) return; drawOn(ctx, P, k, 'rgba(255,255,255,0.85)', 4); const j = Math.min(P.length - 1, Math.floor(k * (P.length - 1))); ctx.fillStyle = '#FFD27A'; ctx.beginPath(); ctx.arc(P[j][0], P[j][1], 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#1C2A30'; ctx.lineWidth = 2; ctx.stroke(); });
    // syair card: earthquake → sea recedes → run uphill (with a tiny animated profile)
    show(ctx, t, u(28), 1e9, () => { panel(ctx, W - 640, 250, 576, 380, { acc: ACC }); text(ctx, 'PESAN SMONG · sejak 1907', W - 610, 296, fM(20, 700), ACC);
      const st = [['gempa kuat', tw('gempa', u(28))], ['air laut surut', tw('surut', u(28))], ['lari ke bukit', tw('bukit', u(28))]];
      st.forEach(([s, t0], i) => { const k = pe(t, t0, 0.4); ctx.save(); ctx.globalAlpha *= 0.25 + 0.75 * k; ctx.fillStyle = k > 0.5 ? ACC : '#D6D0C4'; ctx.beginPath(); ctx.arc(W - 590, 350 + i * 54, 14, 0, 7); ctx.fill(); text(ctx, `${i + 1}. ${s}`, W - 560, 360 + i * 54, fS(30, 700), D.fg); ctx.restore(); });
      // profile: sea level drops then the person runs up the slope
      const x0 = W - 610, y0 = 520, w = 516; const sr = clamp((t - tw('surut', u(28))) / 1.5); const ru = clamp((t - tw('bukit', u(28))) / 2.5);
      ctx.fillStyle = '#9BC9DD'; ctx.fillRect(x0, y0 + 20 + sr * 26, w * 0.45, 70 - sr * 26); ctx.fillStyle = '#C8B48E'; ctx.beginPath(); ctx.moveTo(x0, y0 + 90); ctx.lineTo(x0 + w * 0.45, y0 + 50); ctx.lineTo(x0 + w, y0 - 20); ctx.lineTo(x0 + w, y0 + 90); ctx.fill();
      I.person(ctx, lerp(x0 + w * 0.5, x0 + w * 0.9, E.inOutSine(ru)), lerp(y0 + 26, y0 - 40, E.inOutSine(ru)), 44, D.fg, { walk: ru < 1 ? t * 10 : 0 }); });
    show(ctx, t, u(29), 1e9, () => { panel(ctx, W - 640, 650, 576, 160, { acc: ACC }); text(ctx, '2004 · dekat pusat gempa', W - 610, 696, fM(20, 700), ACC); text(ctx, 'korban jiwa hanya', W - 610, 746, fS(32, 700), D.fg); text(ctx, 'beberapa orang', W - 610, 790, fS(32, 700), ACC); });
    show(ctx, t, a + 1, 1e9, () => text(ctx, 'Simeulue · komposit Sentinel-2 + DEM · jalur lari ilustrasi', 64, H - 24, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D
const GR = [['bayi, balita & anak', (x, y, s) => { I.person(ctx_, x - s * 0.28, y + s * 0.18, s * 0.9, VIO, { kind: 'child' }); I.person(ctx_, x + s * 0.2, y + s * 0.3, s * 0.9, VIO, { kind: 'baby' }); }, 'balita'], ['ibu hamil / menyusui', (x, y, s) => I.person(ctx_, x, y, s, PINK, { kind: 'pregnant' }), 'mengandung'], ['penyandang disabilitas', (x, y, s) => I.wheelchair(ctx_, x, y, s, '#1F7FA8'), 'disabilitas'], ['orang lanjut usia', (x, y, s) => I.person(ctx_, x, y, s, '#C9821B', { kind: 'elder' }), 'lanjut']];
let ctx_ = null;
function sRentan(ctx, t) { ctx_ = ctx;
  scene(ctx, t, 'rentan', () => { const a = SC.rentan[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(5), 960, 560, 1.0], [u(6) - 0.2, 960, 600, 0.9, 1.3]]);
    headline(ctx, 'Kelompok rentan', 160, 150, 64, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => { text(ctx, 'vulnerable groups', 160, 214, fF(40), ACC); tag(ctx, 'UU No. 24 / 2007', 1760, 150, D.fg, { size: 24, align: 'right' }); });
    const go = E.inOutCubic(clamp((t - u(6) - 0.3) / 2));
    GR.forEach(([s, ic, w], i) => { const t0 = tw(w, u(5)); const x = lerp(300 + i * 440, 330 + i * 280, go), y = lerp(560, 520, go); pop(ctx, t, t0, x, y, () => { ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(28,42,48,0.14)'; ctx.shadowBlur = 24; rrect(ctx, x - 190 + go * 50, y - 210, 380 - go * 100, 400, 26); ctx.fill(); ctx.shadowColor = 'transparent'; ic(x, y - 30, 200 - go * 40); wrap(ctx, s, fS(30, 700), 320 - go * 90).forEach((l, j) => text(ctx, l, x, y + 130 + j * 36, fS(30 - go * 4, 700), D.fg, 'center')); }); });
    // priority lane after u6
    if (go > 0) { ctx.save(); ctx.globalAlpha *= go; const S2 = [['penyelamatan', (x, y) => I.truck(ctx, x, y, 70, ACC), 'penyelamatan'], ['evakuasi', (x, y) => I.flag(ctx, x, y, 70, ACC), 'evakuasi'], ['kesehatan', (x, y) => I.cross(ctx, x, y, 60, ACC), 'kesehatan'], ['psikososial', (x, y) => { ctx.fillStyle = ACC; ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.bezierCurveTo(x - 50, y - 10, x - 20, y - 44, x, y - 18); ctx.bezierCurveTo(x + 20, y - 44, x + 50, y - 10, x, y + 24); ctx.fill(); }, 'psikososial']];
      text(ctx, 'DIDAHULUKAN', 1540, 330, fM(26, 700), ACC); S2.forEach(([s, ic, w], i) => pop(ctx, t, tw(w, u(6)), 1600, 410 + i * 120, () => { ctx.fillStyle = '#fff'; rrect(ctx, 1500, 360 + i * 120, 340, 100, 16); ctx.fill(); ic(1560, 410 + i * 120); text(ctx, s, 1620, 420 + i * 120, fS(28, 700), D.fg); }));
      drawOn(ctx, [[1330, 520], [1470, 520]], go, ACC, 8); ctx.restore(); }
    ctx.restore();
  });
}
function bar(ctx, x, y, w, v, col) { ctx.fillStyle = '#E4E0D6'; rrect(ctx, x, y, w, 30, 15); ctx.fill(); ctx.fillStyle = col; rrect(ctx, x, y, w * v, 30, 15); ctx.fill(); }
function sGender(ctx, t) {
  scene(ctx, t, 'gender', () => { const a = SC.gender[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(9), 960, 560, 1.0], [u(10) - 0.2, 1060, 560, 1.0], [u(11) - 0.2, 960, 1080, 1.0, 1.4]]);
    headline(ctx, 'Gender & kerentanan', 160, 150, 64, D.fg, t, a + 0.1);
    // two figures, roles assigned by society (bubbles) vs biology
    const kf = pe(t, u(8), 0.6); if (kf > 0) { ctx.save(); ctx.globalAlpha *= kf; I.person(ctx, 360, 470, 230, '#5E6B70'); I.person(ctx, 640, 470, 230, PINK, { kind: 'woman' });
      [['kerja di luar', 360, '#5E6B70'], ['urus rumah & anak', 640, PINK]].forEach(([s, x, c], i) => pop(ctx, t, u(8) + 0.8 + i * 0.4, x, 290, () => { ctx.fillStyle = '#fff'; rrect(ctx, x - 130, 250, 260, 64, 32); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke(); text(ctx, s, x, 292, fS(24, 700), c, 'center'); }));
      text(ctx, 'peran dibentuk masyarakat,', 500, 670, fS(30, 700), D.fg, 'center'); text(ctx, 'bukan biologi', 500, 710, fS(30, 700), PINK, 'center'); ctx.restore(); }
    // access bars
    const ka = pe(t, u(9), 0.6); if (ka > 0) { ctx.save(); ctx.globalAlpha *= ka; text(ctx, 'AKSES', 960, 300, fM(24, 700), D.muted); const AC = [['informasi peringatan', 'informasi'], ['pelatihan', 'pelatihan'], ['keputusan', 'keputusan']];
      AC.forEach(([s, w], i) => { const k = E.outCubic(clamp((t - tw(w, u(9))) / 1)); const y = 340 + i * 110; text(ctx, s, 960, y + 6, fS(28, 700), D.fg); bar(ctx, 960, y + 24, 640, 0.85 * k, '#5E6B70'); bar(ctx, 960, y + 60, 640, 0.45 * k, PINK); });
      I.person(ctx, 1660, 380, 50, '#5E6B70'); I.person(ctx, 1660, 450, 50, PINK, { kind: 'woman' }); ctx.restore(); }
    pop(ctx, t, u(10), 1460, 780, () => { ctx.fillStyle = '#fff'; rrect(ctx, 1220, 690, 480, 200, 20); ctx.fill(); I.tent(ctx, 1320, 790, 140, '#9C8F80'); ctx.fillStyle = '#E9C23A'; ctx.beginPath(); ctx.moveTo(1470, 740); ctx.lineTo(1510, 810); ctx.lineTo(1430, 810); ctx.fill(); text(ctx, '!', 1470, 802, fS(40, 700), D.fg, 'center'); text(ctx, 'pengungsian: risiko kekerasan', 1460, 870, fS(22, 700), D.fg, 'center'); });
    const MS = [['toilet terpisah & terang', (x, y) => { I.toilet(ctx, x - 20, y, 80, VIO); I.bulb(ctx, x + 50, y - 10, 50, '#9AA3A6', 1); }, 'toilet'], ['ruang ramah perempuan & anak', (x, y) => { I.house(ctx, x - 20, y, 90, PINK); I.person(ctx, x + 50, y + 10, 50, PINK, { kind: 'child' }); }, 'ruang'], ['perempuan ikut merencanakan', (x, y) => { ctx.fillStyle = '#C9B79C'; rrect(ctx, x - 70, y + 10, 140, 26, 8); ctx.fill(); [-50, 0, 50].forEach((d, j) => I.person(ctx, x + d, y - 16, 56, j === 1 ? PINK : '#5E6B70', { kind: j === 1 ? 'woman' : 'adult' })); }, 'melibatkan']];
    show(ctx, t, u(11), 1e9, () => text(ctx, 'pengarusutamaan gender', 960, 1000, fS(40, 700), PINK, 'center'));
    MS.forEach(([s, ic, w], i) => pop(ctx, t, tw(w, u(11)), 500 + i * 460, 1150, () => { const x = 500 + i * 460; ctx.fillStyle = '#fff'; rrect(ctx, x - 200, 1050, 400, 220, 20); ctx.fill(); ic(x, 1130); text(ctx, s, x, 1240, fS(24, 700), D.fg, 'center'); }));
    ctx.restore();
  });
}
function sInklusif(ctx, t) {
  scene(ctx, t, 'inklusif', () => { const a = SC.inklusif[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(13), 960, 560, 0.97], [tw('pendataan', u(13)) - 0.2, 960, 600, 0.95], [u(14), 960, 560, 1.0, 1.3]]);
    headline(ctx, 'Penanggulangan bencana inklusif', 160, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.6, 1e9, () => text(ctx, 'disability-inclusive disaster risk reduction', 160, 210, fF(34), '#1F7FA8'));
    // multi-channel warning for a deaf person
    const kw = pe(t, u(13), 0.6); if (kw > 0) { ctx.save(); ctx.globalAlpha *= kw; ctx.fillStyle = '#fff'; rrect(ctx, 240, 300, 920, 440, 26); ctx.fill(); const lt = t - u(13);
      I.tower(ctx, 380, 520, 170, '#9AA3A6', { wave: (lt * 0.9) % 1 }); text(ctx, 'suara', 380, 660, fM(22, 700), D.muted, 'center');
      const kl = clamp((t - tw('lampu', u(13))) / 0.4); I.bulb(ctx, 620, 520, 130, '#9AA3A6', kl * (Math.sin(lt * 10) > 0 ? 1 : 0.2)); text(ctx, '+ lampu', 620, 660, fM(22, 700), '#C9821B', 'center');
      if (t > tw('getaran', u(13))) I.vibe(ctx, 840, 520, 130, '#1F7FA8', t); text(ctx, '+ getaran', 840, 660, fM(22, 700), '#1F7FA8', 'center');
      I.person(ctx, 1060, 520, 170, D.fg); text(ctx, 'penyandang tuli', 1060, 660, fM(20, 700), D.muted, 'center'); ctx.restore(); }
    // ramp route with a wheelchair moving along
    const kr = pe(t, tw('kursi', u(13)), 0.6); if (kr > 0) { ctx.save(); ctx.globalAlpha *= kr; ctx.fillStyle = '#fff'; rrect(ctx, 1220, 300, 560, 440, 26); ctx.fill(); ctx.fillStyle = '#D9CDB8'; ctx.beginPath(); ctx.moveTo(1260, 660); ctx.lineTo(1520, 660); ctx.lineTo(1700, 480); ctx.lineTo(1740, 480); ctx.lineTo(1740, 700); ctx.lineTo(1260, 700); ctx.fill(); I.flag(ctx, 1720, 430, 80, ACC);
      const p = clamp((t - tw('kursi', u(13)) - 0.5) / 4); const px = p < 0.55 ? lerp(1300, 1520, p / 0.55) : lerp(1520, 1690, (p - 0.55) / 0.45), py = p < 0.55 ? 620 : lerp(620, 445, (p - 0.55) / 0.45); I.wheelchair(ctx, px, py, 80, '#1F7FA8'); text(ctx, 'jalur bisa dilalui kursi roda', 1500, 290 + 480, fS(24, 700), D.fg, 'center'); ctx.restore(); }
    pop(ctx, t, tw('pendataan', u(13)), 960, 900, () => { ctx.fillStyle = '#fff'; rrect(ctx, 640, 810, 640, 180, 20); ctx.fill(); I.doc(ctx, 720, 900, 110, VIO); ['warga perlu dibantu', 'saat evakuasi'].forEach((s, i) => text(ctx, s, 800, 890 + i * 40, fS(28, 700), D.fg)); });
    // they plan too
    show(ctx, t, u(14), 1e9, () => { ctx.fillStyle = 'rgba(243,241,236,0.92)'; ctx.fillRect(-500, -500, 3000, 2200); });
    const kp = pe(t, u(14), 0.6); if (kp > 0) { ctx.save(); ctx.globalAlpha *= kp; const cx = 960, cy = 560; ctx.fillStyle = '#C9B79C'; ctx.beginPath(); ctx.ellipse(cx, cy, 300, 120, 0, 0, 7); ctx.fill(); I.doc(ctx, cx, cy - 10, 120, '#fff', { map: true });
      const P = [[-330, -60, (x, y) => I.wheelchair(ctx, x, y, 110, '#1F7FA8')], [-200, -170, (x, y) => I.person(ctx, x, y, 120, PINK, { kind: 'pregnant' })], [0, -200, (x, y) => I.person(ctx, x, y, 120, '#5E6B70')], [200, -170, (x, y) => I.person(ctx, x, y, 120, '#C9821B', { kind: 'elder' })], [330, -60, (x, y) => I.person(ctx, x, y, 120, PINK, { kind: 'woman' })]];
      P.forEach(([dx, dy, ic], i) => pop(ctx, t, u(14) + 0.3 + i * 0.15, cx + dx, cy + dy, () => ic(cx + dx, cy + dy)));
      text(ctx, 'bukan sekadar penerima bantuan', cx, cy + 230, fS(40, 700), D.fg, 'center'); show(ctx, t, u(15), 1e9, () => text(ctx, 'ikut merencanakan · paling tahu kebutuhannya', cx, cy + 290, fS(32, 700), ACC, 'center')); ctx.restore(); }
    ctx.restore();
  });
}
function sKapasitas(ctx, t) {
  scene(ctx, t, 'kapasitas', () => { const a = SC.kapasitas[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.1], [u(18), 960, 540, 1.0], [u(20), 960, 640, 0.95, 1.3]]);
    headline(ctx, 'Kapasitas', 960, 170, 76, D.fg, t, a + 0.1, 'center'); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'capacity', 960, 236, fF(44), ACC, 'center'));
    const c = 1 + 1.4 * E.inOutCubic(clamp((t - u(19)) / 3)); const ks = pe(t, u(17), 0.6);
    if (ks > 0) { ctx.save(); ctx.globalAlpha *= ks; text(ctx, 'H × V', 760, 430, fS(90, 700), D.fg, 'center'); ctx.fillStyle = D.fg; ctx.fillRect(560, 470, 400, 8); ctx.save(); ctx.translate(760, 590); ctx.scale(0.7 + 0.3 * c, 0.7 + 0.3 * c); text(ctx, 'C', 0, 30, fS(110, 700), ACC, 'center'); ctx.restore(); text(ctx, 'R =', 480, 500, fS(90, 700), D.fg, 'right');
      show(ctx, t, u(18), 1e9, () => { leader(ctx, 830, 590, 1000, 650, ACC); text(ctx, 'penyebut', 1010, 660, fM(26, 700), ACC); });
      const r = 1 / c; ctx.fillStyle = '#E4E0D6'; rrect(ctx, 1240, 330, 110, 380, 16); ctx.fill(); ctx.fillStyle = mix(ACC, '#D6302A', r); rrect(ctx, 1240, 330 + 380 * (1 - r), 110, 380 * r, 16); ctx.fill(); text(ctx, 'risiko', 1295, 760, fM(24, 700), D.muted, 'center');
      ctx.fillStyle = '#E4E0D6'; rrect(ctx, 1420, 330, 110, 380, 16); ctx.fill(); ctx.fillStyle = ACC; rrect(ctx, 1420, 330 + 380 * (1 - (c - 1) / 1.4 * 0.9 - 0.1), 110, 380 * ((c - 1) / 1.4 * 0.9 + 0.1), 16); ctx.fill(); text(ctx, 'kapasitas', 1475, 760, fM(24, 700), ACC, 'center'); ctx.restore(); }
    const V = [['mencegah', (x, y) => I.shield(ctx, x, y, 90, ACC)], ['menghadapi', (x, y) => { I.person(ctx, x - 20, y, 90, ACC); I.flag(ctx, x + 36, y, 70, ACC); }], ['pulih', (x, y) => I.house(ctx, x, y, 90, ACC)]];
    V.forEach(([s, ic], i) => pop(ctx, t, tw(s, u(20)), 620 + i * 340, 960, () => { const x = 620 + i * 340; ctx.fillStyle = '#fff'; rrect(ctx, x - 150, 870, 300, 200, 20); ctx.fill(); ic(x, 940); text(ctx, s, x, 1040, fS(30, 700), D.fg, 'center'); }));
    show(ctx, t, u(20), 1e9, () => text(ctx, 'kekuatan & sumber daya masyarakat untuk', 960, 840, fS(30, 700), D.muted, 'center'));
    ctx.restore();
  });
}
// a stylised village; capacity features pop onto it
function village(ctx, t, x0, y0, w, h) { ctx.save(); ctx.fillStyle = '#E8E4D4'; rrect(ctx, x0, y0, w, h, 26); ctx.fill(); ctx.clip();
  ctx.fillStyle = '#CFE0C0'; ctx.beginPath(); ctx.moveTo(x0 + w * 0.62, y0 + h); ctx.bezierCurveTo(x0 + w * 0.7, y0 + h * 0.4, x0 + w * 0.85, y0 + h * 0.1, x0 + w, y0); ctx.lineTo(x0 + w, y0 + h); ctx.fill();
  ctx.fillStyle = '#B9D0A6'; ctx.beginPath(); ctx.ellipse(x0 + w * 0.86, y0 + h * 0.28, w * 0.12, h * 0.16, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8CC0DA'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x0 + w * 0.05, y0); ctx.bezierCurveTo(x0 + w * 0.25, y0 + h * 0.4, x0 + w * 0.12, y0 + h * 0.7, x0 + w * 0.3, y0 + h); ctx.stroke();
  for (let i = 0; i < 14; i++) { const x = x0 + w * (0.25 + hash01(i, 2) * 0.4), y = y0 + h * (0.2 + hash01(i, 3) * 0.65); I.house(ctx, x, y, 46, mix('#B49A7A', '#8E7A62', hash01(i, 4)), { roof: '#8A4B2E' }); }
  ctx.restore(); }
function sDestana(ctx, t) {
  scene(ctx, t, 'destana', () => { const a = SC.destana[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(23), 1000, 560, 0.95], [u(24) - 0.2, 960, 600, 0.9, 1.3], [u(25) - 0.2, 1400, 900, 1.0, 1.3]]);
    headline(ctx, 'Desa Tangguh Bencana · Destana', 160, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.6, 1e9, () => tag(ctx, 'Perka BNPB No. 1 / 2012', 1760, 150, D.fg, { size: 22, align: 'right' }));
    const vx = 160, vy = 240, vw = 1100, vh = 700; village(ctx, t, vx, vy, vw, vh);
    show(ctx, t, u(22), u(23), () => { ['kenali ancaman', 'kelola sumber daya', 'kurangi kerentanan', 'naikkan kapasitas'].forEach((s, i) => tag(ctx, s, 1320, 300 + i * 70, ACC, { size: 22 })); });
    const F = [['kajian risiko desa', 'kajian', (x, y) => I.doc(ctx, x, y, 70, '#D6302A', { map: true }), [0.5, 0.18]], ['rencana kontinjensi', 'kontinjensi', (x, y) => I.doc(ctx, x, y, 70, VIO), [0.42, 0.45]], ['forum PRB', 'forum', (x, y) => { [-22, 0, 22].forEach((d) => I.person(ctx, x + d, y, 56, '#1F7FA8')); }, [0.3, 0.72]], ['tim relawan', 'relawan', (x, y) => I.person(ctx, x, y, 70, '#EE8A23'), [0.6, 0.62]], ['peringatan dini', 'peringatan', (x, y) => I.tower(ctx, x, y, 80, '#D6302A', { wave: (t * 0.9) % 1 }), [0.55, 0.85]], ['jalur evakuasi', 'jalur', null, [0.7, 0.5]], ['latihan rutin', 'latihan', (x, y) => { [0, 1, 2].forEach((j) => I.person(ctx, x - 30 + j * 30 + Math.sin(t * 2 + j) * 6, y, 52, ACC, { walk: t * 9 + j })); }, [0.82, 0.3]]];
    F.forEach(([s, w, ic, [fx, fy]], i) => { const t0 = tw(w, u(23)); const x = vx + fx * vw, y = vy + fy * vh;
      if (!ic) { const k = pe(t, t0, 1.2); if (k > 0) { const P = [[vx + 0.35 * vw, vy + 0.55 * vh], [vx + 0.62 * vw, vy + 0.45 * vh], [vx + 0.84 * vw, vy + 0.3 * vh]]; drawOn(ctx, P, k, '#1E9E5A', 12); drawOn(ctx, P, k, '#fff', 3, [12, 10]); flow(ctx, P, t, '#fff', { n: 3, k, r: 5 }); I.flag(ctx, vx + 0.86 * vw, vy + 0.24 * vh, 70, '#1E9E5A'); } }
      else pop(ctx, t, t0, x, y, () => { ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(x, y, 58, 0, 7); ctx.fill(); ic(x, y); });
      show(ctx, t, t0, 1e9, () => { const yy = 300 + i * 62; ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(1340, yy - 8, 16, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1332, yy - 8); ctx.lineTo(1338, yy - 1); ctx.lineTo(1350, yy - 16); ctx.stroke(); text(ctx, s, 1370, yy, fS(28, 700), D.fg); }); });
    const LV = [['PRATAMA', '#B07A4A'], ['MADYA', '#9AA3A6'], ['UTAMA', '#D9A520']];
    LV.forEach(([s, c], i) => pop(ctx, t, tw(s.toLowerCase(), u(24)), 1360 + i * 200, 860, () => { const x = 1360 + i * 200; ctx.fillStyle = c; ctx.beginPath(); for (let k = 0; k < 10; k++) { const an = -Math.PI / 2 + k * Math.PI / 5; const r = k % 2 ? 34 : 76; k ? ctx.lineTo(x + Math.cos(an) * r, 860 + Math.sin(an) * r) : ctx.moveTo(x + Math.cos(an) * r, 860 + Math.sin(an) * r); } ctx.fill(); text(ctx, s, x, 980, fS(28, 700), D.fg, 'center'); }));
    pop(ctx, t, u(25), 1400, 1160, () => { ctx.fillStyle = '#fff'; rrect(ctx, 1080, 1090, 640, 150, 22); ctx.fill(); I.house(ctx, 1170, 1170, 100, '#1F7FA8', { roof: '#164F70' }); I.book(ctx, 1170, 1150, 40, '#fff'); text(ctx, 'Satuan Pendidikan', 1250, 1150, fS(32, 700), D.fg); text(ctx, 'Aman Bencana · SPAB', 1250, 1196, fS(30, 700), '#1F7FA8'); });
    ctx.restore();
  });
}
function sAdat(ctx, t) {
  scene(ctx, t, 'adat', () => { const a = SC.adat[0];
    ctx.save(); cam2(ctx, t, [[a, 700, 560, 1.05], [tw('panggung', u(30)) - 0.3, 1250, 560, 1.05, 1.3]]);
    headline(ctx, 'Rumah adat tahan bencana', 160, 150, 60, D.fg, t, a + 0.1);
    // Omo Hada: house on many wooden posts with diagonal braces, swaying elastically under shaking
    const sh = Math.sin(t * 7) * 18 * clamp((t - a - 1.5) / 1) * (0.6 + 0.4 * Math.sin(t * 0.9)); const gx = 600, gy = 820;
    ctx.fillStyle = '#D9CDB8'; ctx.fillRect(gx - 380 + sh * 0.3, gy, 760, 30);
    ctx.strokeStyle = '#6B4A2B'; ctx.lineWidth = 14; for (let i = 0; i < 7; i++) { const x = gx - 300 + i * 100; ctx.beginPath(); ctx.moveTo(x + sh * 0.3, gy); ctx.lineTo(x + sh, gy - 220); ctx.stroke(); }
    ctx.lineWidth = 9; for (let i = 0; i < 6; i++) { const x = gx - 300 + i * 100; ctx.beginPath(); ctx.moveTo(x + sh * 0.3, gy); ctx.lineTo(x + 100 + sh, gy - 220); ctx.stroke(); }
    ctx.save(); ctx.translate(gx + sh, gy - 220); ctx.fillStyle = '#8B5A2B'; ctx.fillRect(-340, -150, 680, 150); ctx.fillStyle = '#5A3A1E'; ctx.beginPath(); ctx.moveTo(-380, -150); ctx.lineTo(0, -400); ctx.lineTo(380, -150); ctx.fill(); ctx.fillStyle = '#C9A27A'; for (let i = 0; i < 5; i++) ctx.fillRect(-280 + i * 120, -110, 60, 70); ctx.restore();
    show(ctx, t, a + 0.6, 1e9, () => { text(ctx, 'Omo Hada · Nias', gx, 930, fS(44, 700), D.fg, 'center'); text(ctx, 'tiang kayu · lentur saat diguncang', gx, 980, fS(28, 600), D.muted, 'center'); });
    // rumah panggung in flood
    const kp = pe(t, tw('panggung', u(30)), 0.6); if (kp > 0) { ctx.save(); ctx.globalAlpha *= kp; const hx = 1350, hy = 820; const wl = 90 * (0.5 + 0.5 * Math.sin(t * 0.8)); ctx.fillStyle = '#D9CDB8'; ctx.fillRect(hx - 260, hy, 520, 30); I.house(ctx, hx, hy - 160, 360, '#8B5A2B', { stilts: 1, roof: '#5A3A1E' }); ctx.fillStyle = 'rgba(31,127,168,0.45)'; ctx.fillRect(hx - 300, hy - wl, 600, wl + 30); text(ctx, 'rumah panggung', hx, 930, fS(44, 700), D.fg, 'center'); text(ctx, 'aman dari banjir', hx, 980, fS(28, 600), D.muted, 'center'); ctx.restore(); }
    ctx.restore();
  });
}
// thumbnail hero: Simeulue island from the sea with villagers' routes to the hills
function sHero(ctx, ts) { const k = Math.round(ts - 1000); S.waterT(60); const C = [[96.12, 2.63, 36, -140, 26], [96.06, 2.70, 30, -160, 22], [96.15, 2.60, 44, -125, 32]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B02-12', title: 'Kapasitas dan Kelompok Rentan', sub: 'kelompok rentan · gender · inklusif · Destana · smong', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 4: Manajemen', next: 'Bab 3 · Sumber Daya dan Energi',
  gl: (t) => ['hook', 'smong'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['rentan', 4], ['gender', 7], ['inklusif', 12], ['kapasitas', 16], ['destana', 21], ['smong', 26], ['adat', 30], ['soal', 31], ['jebakan', 35], ['ringkas', 40], ['outro', 42]],
  TERMS: [['Kelompok rentan', 'vulnerable groups', '', 4], ['Gender', '', '', 7], ['Penanggulangan bencana inklusif', 'disability-inclusive DRR', '', 12], ['Kapasitas', 'capacity', '', 16], ['Desa Tangguh Bencana', 'Destana', '', 21], ['Kearifan lokal', 'local wisdom', '', 26]],
  soal: {
    q: 'Menurut UU No. 24 Tahun 2007, kelompok berikut termasuk kelompok rentan dalam bencana, kecuali …',
    opts: ['balita', 'ibu menyusui', 'penyandang disabilitas', 'orang lanjut usia', 'laki-laki dewasa yang sehat'], ans: 4, optFs: 32,
    ansT: () => tw('jawabannya', u(34) - 0.3),
    steps: () => [[u(32), 'rentan: bayi · balita · anak · ibu hamil/menyusui · disabilitas · lansia', 1, 30], [u(33), 'laki-laki dewasa sehat → tidak termasuk', 0, 36]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(36), 'Kapasitas = kerentanan', 'Kerentanan di pembilang ↑, kapasitas di penyebut ↓', u(37)], [u(38), 'Rentan = tidak berdaya', 'Kelompok rentan ikut merencanakan', u(39)]] },
  ringkas: { items: () => [[tw('kelompok', u(41)), 'Rentan: anak · ibu hamil/menyusui · disabilitas · lansia'], [tw('gender', u(41)), 'Penanggulangan bencana peka gender & inklusif'], [tw('tangguh', u(41)), 'Destana: pratama · madya · utama'], [tw('smong', u(41)), 'Kearifan lokal (smong) menyelamatkan nyawa']] },
  scenes: { hero: sHero, hook: sHook, rentan: sRentan, gender: sGender, inklusif: sInklusif, kapasitas: sKapasitas, destana: sDestana, smong: sSmong, adat: sAdat },
  async init() { await G3.initGL({ exposure: 0.78 });
    const Ad = await EA.loadEarth('aceh'); for (let i = 0; i < Ad.dem.length; i++) if (Ad.dem[i] < 1.5) Ad.dem[i] = -3; A = EA.earthSet(Ad, { exag: 3, sunEl: 34, sunAz: 120, sea: 0, fogNear: 8, fogFar: 36 }); A.water.position.y = 0.0015; EA.waterTex(A, 60); ARR = EA.arrival(A, Ad.dem, Ad.meta.n, 9);
    const Sd = await EA.loadEarth('simeulue'); for (let i = 0; i < Sd.dem.length; i++) if (Sd.dem[i] < 1.5) Sd.dem[i] = -8; topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 4, sunEl: 32, sunAz: 120, sea: 0, fogNear: 30, fogFar: 120 }); EA.waterTex(S, 120); ascents(); },
});
