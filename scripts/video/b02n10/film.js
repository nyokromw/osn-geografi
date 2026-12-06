// B02-10 · Sistem Peringatan Dini · OSNGEO.id — Bab 2 dynamic (kit4): real Padang + Anak Krakatau 3-D, warning-chain animations.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import { tw, U_, wrap } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, label, callout, leader, headline, cap, cam2, flow, drawOn, pop, tag, topo } from './lib/kit4.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 302.8;
const ACC = '#D2442A';
const LV = { awas: '#D6302A', siaga: '#EE8A23', waspada: '#E9C23A', ok: '#2E8A5C' };
let S = null, K = null, TEX_HAZ = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0, set = S) => EA.screen(set, set.xyz(lon, lat, up));
const scrSea = (set, lon, lat) => { const v = set.xyz(lon, lat, 0); v.y = set.water ? set.water.position.y + 0.01 : 0; return EA.screen(set, v); };
function geoCam(set, t, a, b, fA, tA, fB, tB, e = ease) { const k = e(clamp((t - a) / (b - a))); const f = [lerp(fA[0], fB[0], k), lerp(fA[1], fB[1], k), lerp(fA[2], fB[2], k)], g = [lerp(tA[0], tB[0], k), lerp(tA[1], tB[1], k), lerp(tA[2], tB[2], k)];
  const P = set.xyz(f[0], f[1], 0); P.y = Math.max(P.y + 0.3, f[2]); EA.lookAlong(set, P, set.xyz(g[0], g[1], g[2])); }
// Padang evacuation routes: from the coast inland (east), roughly perpendicular to the shore
const ROUTES = [[[100.338, -0.875], [100.36, -0.872], [100.385, -0.868]], [[100.345, -0.905], [100.37, -0.903], [100.395, -0.898]], [[100.349, -0.93], [100.372, -0.928], [100.40, -0.925]], [[100.352, -0.95], [100.375, -0.948], [100.405, -0.946]]];
const SHELT = [[100.352, -0.893], [100.357, -0.918], [100.36, -0.94]];
const BAD = [[[100.341, -0.885], [100.344, -0.905], [100.348, -0.925]], [[100.352, -0.962], [100.362, -0.958], [100.375, -0.956]]];
const AK = [105.423, -6.102];

function build() {
  TEX_HAZ = EA.overlay(S, (x, w, h) => { const [lo0, lo1, la0, la1] = S.meta.bbox; const n = 512, cs = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const lon = lo0 + (i + 0.5) / n * (lo1 - lo0), lat = la1 - (j + 0.5) / n * (la1 - la0); if (S.h(lon, lat) <= 0) continue; let e = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) e += Math.max(0, S.h(lon + dx * 0.0008, lat + dy * 0.0008)) / 25;
      x.fillStyle = e < 5 ? 'rgba(214,48,39,0.4)' : e < 10 ? 'rgba(240,130,40,0.34)' : e < 20 ? 'rgba(245,205,60,0.28)' : 'rgba(0,0,0,0)'; x.fillRect(i * cs, j * cs, cs + 0.6, cs + 0.6); } }, 1024);
}
// projected route polyline (ground-following)
const routePts = (r, set = S) => { const out = []; for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 12; k++) { const f = k / 12; const [x, y, ok] = scr(lerp(r[i][0], r[i + 1][0], f), lerp(r[i][1], r[i + 1][1], f), 0.03, set); if (ok) out.push([x, y]); } const l = r[r.length - 1]; const [x, y] = scr(l[0], l[1], 0.03, set); out.push([x, y]); return out; };
function arrowHead(ctx, pts, col, s = 18) { if (pts.length < 2) return; const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]]; const g = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(g); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.6, -s * 0.7); ctx.lineTo(-s * 0.6, s * 0.7); ctx.fill(); ctx.restore(); }
// the 4-icon chain used in the hook and in last-mile
function chain(ctx, t, x0, y, gap, k, items, { broken = -1, speed = 0.5 } = {}) {
  items.forEach(([ic, s], i) => pop(ctx, t, k + i * 0.35, x0 + i * gap, y, () => { const x = x0 + i * gap; ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(x, y, 74, 0, 7); ctx.fill(); ic(x, y); text(ctx, s, x, y + 120, fS(26, 700), '#ffffff', 'center'); }));
  for (let i = 0; i < items.length - 1; i++) { const p = clamp((t - k - 0.4 - i * 0.35) / 0.5); if (p <= 0) continue; const a = [x0 + i * gap + 80, y], b = [x0 + (i + 1) * gap - 80, y];
    if (i === broken) { const m = [(a[0] + b[0]) / 2, y]; drawOn(ctx, [a, [m[0] - 14, y]], p, '#ffffff', 5); drawOn(ctx, [[m[0] + 14, y], b], p, '#ffffff', 5); ctx.save(); ctx.strokeStyle = ACC; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m[0] - 18, y - 18); ctx.lineTo(m[0] + 18, y + 18); ctx.moveTo(m[0] + 18, y - 18); ctx.lineTo(m[0] - 18, y + 18); ctx.stroke(); ctx.restore(); }
    else { drawOn(ctx, [a, b], p, 'rgba(255,255,255,0.7)', 4); if (broken < 0 || i < broken) flow(ctx, [a, b], t, '#FFD27A', { n: 3, speed, r: 7 }); } }
}
// ---------------------------------------------------------------- 3-D Padang
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { S.ovA.value = 0; S.waterT(t);
    geoCam(S, t, 3, SC.hook[1], [100.25, -0.99, 3.2], [100.37, -0.92, 0], [100.30, -0.955, 1.6], [100.37, -0.915, 0]);
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    ctx.fillStyle = 'rgba(12,20,26,0.28)'; ctx.fillRect(0, 0, W, H);
    cap(ctx, t, u(0), 'GEMPA BAWAH LAUT · PADANG', 'Hanya belasan menit');
    show(ctx, t, u(0) + 1.5, 1e9, () => { const left = Math.max(0, 20 * 60 - (t - u(0) - 1.5) * 38); const mm = Math.floor(left / 60), ss = Math.floor(left % 60); panel(ctx, W - 470, 250, 406, 150, { acc: ACC }); text(ctx, 'TSUNAMI TIBA DALAM', W - 440, 300, fM(20, 700), ACC); text(ctx, `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, W - 440, 378, fM(64, 700), D.fg); });
    const IT = [[(x, y) => I.buoy(ctx, x, y + 6, 80, '#1F7FA8'), 'sensor laut'], [(x, y) => I.computer(ctx, x, y, 80, '#1C2A30'), 'pusat data'], [(x, y) => I.tower(ctx, x, y + 6, 90, ACC, { wave: (t * 0.9) % 1 }), 'sirene'], [(x, y) => I.person(ctx, x, y + 4, 90, '#1C2A30', { walk: 0 }), 'nelayan']];
    chain(ctx, t, 460, 760, 330, u(1) + 0.3, IT, { broken: t > u(2) ? 2 : -1 });
    show(ctx, t, u(2), 1e9, () => { panel(ctx, W / 2 - 360, 930, 720, 90, { acc: ACC }); text(ctx, 'satu mata rantai putus → gagal', W / 2, 988, fS(34, 700), D.fg, 'center'); });
  }, { bg: false });
}
function sPeta(ctx, t) {
  scene(ctx, t, 'peta', () => { S.waterT(t); S.ovl.value = TEX_HAZ; S.ovA.value = pe(t, u(31), 1.2);
    const a = SC.peta[0], b = SC.peta[1];
    EA.orbit(S, 100.37, -0.915, 0, lerp(14, 11, ease(clamp((t - a) / (b - a)))), lerp(-118, -80, ease(clamp((t - a) / (b - a)))), lerp(50, 38, ease(clamp((t - a) / (b - a)))));
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    const baca = t >= u(35) - 0.2;
    cap(ctx, t, a + 0.2, 'PADANG · PETA JALUR EVAKUASI', baca ? 'Cara membaca peta' : 'Simbol penting');
    // routes draw on with flowing walkers
    ROUTES.forEach((r, i) => { const k = pe(t, u(32) + i * 0.4, 1.4); if (k <= 0) return; const P = routePts(r); drawOn(ctx, P, k, '#1E9E5A', 9); drawOn(ctx, P, k, '#ffffff', 3, [14, 12]); if (k > 0.98) { arrowHead(ctx, P, '#1E9E5A', 24); flow(ctx, P, t, '#ffffff', { n: 4, speed: 0.25, r: 5 }); } });
    ROUTES.forEach((r, i) => { const l = r[r.length - 1]; pop(ctx, t, u(33) + i * 0.25, ...scr(l[0], l[1], 0.05).slice(0, 2), () => { const [x, y] = scr(l[0], l[1], 0.05); I.flag(ctx, x + 6, y - 36, 70, '#1E9E5A'); }); });
    SHELT.forEach(([lo, la], i) => pop(ctx, t, u(34) + i * 0.3, ...scr(lo, la, 0.05).slice(0, 2), () => { const [x, y] = scr(lo, la, 0.05); ctx.fillStyle = '#ffffff'; rrect(ctx, x - 34, y - 96, 68, 92, 10); ctx.fill(); I.shelter(ctx, x, y - 50, 70, '#1F7FA8'); }));
    if (!baca) {
      show(ctx, t, u(31), 1e9, () => { panel(ctx, W - 520, 250, 456, 200, { acc: LV.awas }); text(ctx, 'ZONA BAHAYA', W - 490, 296, fM(20, 700), LV.awas); [['rgba(214,48,39,0.9)', '< 5 m'], ['rgba(240,130,40,0.9)', '5–10 m'], ['rgba(245,205,60,0.9)', '10–20 m']].forEach(([c, s], i) => { ctx.fillStyle = c; rrect(ctx, W - 490 + i * 140, 330, 40, 32, 6); ctx.fill(); text(ctx, s, W - 440 + i * 140, 356, fS(22, 600), D.fg); }); text(ctx, 'dari elevasi DEM', W - 490, 420, fM(18, 500), D.muted); });
      show(ctx, t, u(32), 1e9, () => { panel(ctx, W - 520, 470, 456, 96, { acc: '#1E9E5A' }); ctx.fillStyle = '#1E9E5A'; rrect(ctx, W - 490, 494, 110, 50, 6); ctx.fill(); text(ctx, '→', W - 435, 530, fS(36, 700), '#ffffff', 'center'); text(ctx, 'rambu jalur evakuasi', W - 360, 528, fS(26, 700), D.fg); });
      show(ctx, t, u(33), 1e9, () => { panel(ctx, W - 520, 586, 456, 96, { acc: '#1E9E5A' }); I.flag(ctx, W - 470, 634, 60, '#1E9E5A'); text(ctx, 'titik kumpul', W - 420, 630, fS(26, 700), D.fg); text(ctx, 'assembly point', W - 420, 664, fF(24), '#1E9E5A'); });
      show(ctx, t, u(34), 1e9, () => { panel(ctx, W - 520, 702, 456, 96, { acc: '#1F7FA8' }); I.shelter(ctx, W - 470, 750, 60, '#1F7FA8'); text(ctx, 'shelter · evakuasi vertikal', W - 420, 746, fS(24, 700), D.fg); text(ctx, 'tempat evakuasi sementara', W - 420, 778, fM(17, 500), D.muted); });
    } else {
      const R = [['menjauhi pantai → tempat tinggi', '#1E9E5A', u(36)], ['tegak lurus garis pantai', '#1E9E5A', tw('tegak', u(36))], ['jalan kaki, bukan kendaraan', '#1E9E5A', u(38)], ['tak sempat? naik ke shelter', '#1F7FA8', u(39)]];
      R.forEach(([s, c, t0], i) => show(ctx, t, t0, 1e9, () => { const y = 250 + i * 92; panel(ctx, W - 560, y, 496, 78, { acc: c }); text(ctx, '✓  ' + s, W - 530, y + 50, fS(26, 700), D.fg); }));
      BAD.forEach((r, i) => { const k = pe(t, u(37) + i * 1.2, 1); if (k <= 0) return; const P = routePts(r); drawOn(ctx, P, k, LV.awas, 7, [12, 10]); if (k > 0.9) { const [x, y] = P[Math.floor(P.length / 2)]; ctx.save(); ctx.strokeStyle = LV.awas; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 20, y - 20); ctx.lineTo(x + 20, y + 20); ctx.moveTo(x + 20, y - 20); ctx.lineTo(x - 20, y + 20); ctx.stroke(); ctx.restore(); } });
      show(ctx, t, u(37), 1e9, () => { const y = 250 + 4 * 92; panel(ctx, W - 560, y, 496, 112, { acc: LV.awas }); text(ctx, '✕  susur pantai · jembatan · tepi sungai', W - 530, y + 46, fS(24, 700), D.fg); text(ctx, 'tsunami masuk jauh lewat sungai', W - 530, y + 86, fM(18, 500), D.muted); });
    }
    show(ctx, t, a + 1, 1e9, () => text(ctx, 'Padang · Sentinel-2 + DEM · jalur & shelter ilustrasi', 64, H - 30, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- 3-D Anak Krakatau
function sSunda(ctx, t) {
  scene(ctx, t, 'sunda', () => { K.waterT(t); const a = SC.sunda[0], b = SC.sunda[1];
    EA.orbit(K, AK[0], AK[1], 0.1, lerp(9, 6.5, ease(clamp((t - a) / (b - a)))), lerp(200, 250, ease(clamp((t - a) / (b - a)))), lerp(30, 22, ease(clamp((t - a) / (b - a)))));
    G3.renderSet(ctx, K, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, '22 DESEMBER 2018 · SELAT SUNDA', 'Gunung Anak Krakatau');
    // flank collapse arrow + expanding ring waves on the sea surface
    const k = pe(t, tw('longsoran', u(26)) - 0.2, 0.8); if (k > 0) { const [x0, y0] = scr(AK[0] - 0.004, AK[1] - 0.001, 0.15, K), [x1, y1] = scr(AK[0] - 0.012, AK[1] - 0.009, 0.02, K); drawOn(ctx, [[x0, y0], [x1, y1]], k, LV.awas, 12); if (k > 0.95) arrowHead(ctx, [[x0, y0], [x1, y1]], LV.awas, 30);
      for (let r = 0; r < 4; r++) { const rad = ((t - tw('longsoran', u(26)) - r * 1.3) * 0.9); if (rad <= 0 || rad > 9) continue; ctx.save(); ctx.globalAlpha *= clamp(1 - rad / 9) * 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); let first = true;
        for (let g = 0; g <= 72; g++) { const an = g / 72 * 6.283; const lo = AK[0] - 0.009 + Math.cos(an) * rad / 110.3, la = AK[1] - 0.006 + Math.sin(an) * rad / 110.57; const [x, y, ok] = scrSea(K, lo, la); if (!ok) { first = true; continue; } first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false; } ctx.stroke(); ctx.restore(); }
      show(ctx, t, tw('longsoran', u(26)), 1e9, () => { const [x, y] = scr(AK[0] - 0.013, AK[1] - 0.01, 0.05, K); leader(ctx, x, y, x - 140, y - 160, '#ffffff'); callout(ctx, x - 140, y - 170, 'PEMICU', 'longsoran tubuh gunung', LV.awas, { align: 'right' }); }); }
    show(ctx, t, u(27), 1e9, () => { panel(ctx, W - 560, 250, 496, 170, { acc: D.muted }); text(ctx, 'SEISMOMETER', W - 530, 296, fM(20, 700), D.muted); I.seismo(ctx, W - 420, 360, 200, D.muted, t, 0.08); text(ctx, 'diam', W - 260, 372, fS(34, 700), D.fg); text(ctx, 'tanpa gempa besar → tak ada peringatan', W - 530, 404, fM(16, 700), LV.awas); });
    show(ctx, t, u(28), 1e9, () => { panel(ctx, W - 560, 440, 496, 120, { acc: '#1F7FA8' }); text(ctx, 'PERLU TAMBAHAN', W - 530, 486, fM(20, 700), '#1F7FA8'); text(ctx, 'alat ukur muka laut', W - 530, 532, fS(30, 700), D.fg); });
    show(ctx, t, tw('tanda', u(28)), 1e9, () => { panel(ctx, W - 560, 580, 496, 96, { acc: '#1E9E5A' }); text(ctx, '+ kenali tanda alam', W - 530, 638, fS(30, 700), D.fg); });
    show(ctx, t, a + 1, 1e9, () => text(ctx, 'Anak Krakatau · Sentinel-2 2022 (sesudah runtuh) · DEM', 64, H - 30, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D
const EL = [['01', 'Pengetahuan risiko', 'risk knowledge', 'bahaya apa · siapa rentan', '#6A55C9'], ['02', 'Pemantauan & layanan peringatan', 'monitoring & warning service', 'pantau gejala alam 24 jam', '#1F7FA8'], ['03', 'Penyebarluasan & komunikasi', 'dissemination & communication', 'jelas dan cepat sampai warga', '#C9821B'], ['04', 'Kemampuan respons', 'response capability', 'warga tahu harus berbuat apa', '#2E8A5C']];
function link(ctx, x, y, col, crack = 0) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 22; rrect(ctx, x - 210, y - 120, 420, 240, 120); ctx.stroke(); if (crack > 0) { ctx.strokeStyle = '#F3F1EC'; ctx.lineWidth = 14 * crack; ctx.beginPath(); ctx.moveTo(x + 200, y - 30); ctx.lineTo(x + 222, y); ctx.lineTo(x + 196, y + 30); ctx.stroke(); } ctx.restore(); }
function sUnsur(ctx, t) {
  scene(ctx, t, 'unsur', () => { const a = SC.unsur[0];
    ctx.save(); cam2(ctx, t, [[a, 1400, 560, 0.6], [u(6) - 0.2, 400, 560, 1.0], [u(7) - 0.2, 1100, 560, 1.0], [u(8) - 0.2, 1800, 560, 1.0], [u(9) - 0.2, 2500, 560, 1.0], [u(10) - 0.2, 1450, 560, 0.62, 1.5]]);
    show(ctx, t, a, 1e9, () => { text(ctx, 'Sistem peringatan dini', 1450, 150, fS(64, 700), D.fg, 'center'); text(ctx, 'early warning system · 4 unsur (PBB)', 1450, 210, fF(38), ACC, 'center'); });
    const weak = clamp((t - u(11)) / 1.2);
    EL.forEach(([n, a1, en, def, col], i) => { const x = 400 + i * 700, y = 560; const t0 = U_(6 + i).v0; const k = pe(t, t0, 0.6); const k0 = pe(t, a + 0.2 + i * 0.15, 0.5);
      ctx.save(); ctx.globalAlpha *= 0.25 + 0.75 * k0; link(ctx, x, y, k > 0 ? (i === 2 && weak > 0 ? mix(col, ACC, weak) : col) : '#D6D0C4', i === 2 ? weak : 0); if (i < 3) { ctx.strokeStyle = '#D6D0C4'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x + 210, y); ctx.lineTo(x + 490, y); ctx.stroke(); } ctx.restore();
      if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; const lt = t - t0;
      if (i === 0) { I.doc(ctx, x - 60, y, 150, '#D8D2C6', { map: true }); ctx.fillStyle = 'rgba(214,48,39,0.6)'; ctx.beginPath(); ctx.arc(x - 70, y + 30, 30 + Math.sin(lt * 3) * 4, 0, 7); ctx.fill(); I.person(ctx, x + 80, y + 10, 100, col, { kind: 'elder' }); }
      if (i === 1) { I.seismo(ctx, x - 50, y, 200, col, t, 1); I.satellite(ctx, x + 120, y - 50 + Math.sin(lt) * 8, 90, col); text(ctx, '24 JAM', x + 120, y + 80, fM(22, 700), col, 'center'); }
      if (i === 2) { I.tower(ctx, x - 90, y + 10, 140, col, { wave: (lt * 0.9) % 1 }); I.phone(ctx, x + 40, y, 70, col, { lit: Math.sin(lt * 6) > 0 }); I.radio(ctx, x + 130, y + 10, 70, col); }
      if (i === 3) { for (let j = 0; j < 4; j++) { const p = clamp((lt - j * 0.3) / 3); I.person(ctx, lerp(x - 140, x + 60, E.inOutSine(p)) + j * 26, y + 20, 90, col, { kind: j === 2 ? 'child' : 'adult', walk: p < 1 ? lt * 9 + j : 0 }); } I.flag(ctx, x + 150, y + 20, 100, col); }
      text(ctx, n, x - 180, y - 160, fM(30, 700), col); text(ctx, a1, x - 180, y + 200, fS(34, 700), D.fg); text(ctx, en, x - 180, y + 244, fF(30), col); text(ctx, def, x - 180, y + 290, fS(24, 600), D.muted); ctx.restore(); });
    show(ctx, t, u(11), 1e9, () => { tag(ctx, 'MATA RANTAI TERLEMAH = KEKUATAN SISTEM', 1450, 980, ACC, { size: 30, align: 'center' }); });
    ctx.restore();
  });
}
function sInatews(ctx, t) {
  scene(ctx, t, 'inatews', () => { const a = SC.inatews[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.0], [u(13), 700, 520, 1.35], [u(14), 900, 560, 1.05, 1.4], [u(15), 1100, 560, 0.92]]);
    const pr = G.mapProj({ x: 100, y: 160, w: 1500, h: 640 }, [93, 142, -12, 7]); G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A' });
    headline(ctx, 'InaTEWS · BMKG', 140, 130, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'Indonesia Tsunami Early Warning System · sejak 2008', 140, 190, fS(28, 500), D.muted));
    const EQ = [97.2, 1.2]; const [ex, ey] = pr(...EQ); const tq = u(13);
    const ST = []; for (let i = 0; i < 70; i++) { const f = hash01(i, 3); const lo = 95 + f * 45, la = f < 0.55 ? lerp(5, -8.5, f / 0.55) + (hash01(i, 5) - 0.5) * 3 : lerp(-8.5, -3, (f - 0.55) / 0.45) + (hash01(i, 6) - 0.5) * 5; ST.push(pr(lo, la)); }
    ST.forEach(([x, y]) => { const d = Math.hypot(x - ex, y - ey); const hitT = tq + 0.5 + d / 450; const lit = t > hitT; ctx.fillStyle = lit ? '#1F7FA8' : '#B7B0A2'; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 8, y + 6); ctx.lineTo(x - 8, y + 6); ctx.fill(); });
    if (t > tq) { pop(ctx, t, tq, ex, ey, () => { ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(ex, ey, 14, 0, 7); ctx.fill(); }); for (let r = 0; r < 3; r++) { const rad = (t - tq - r * 0.6) * 450; if (rad <= 0 || rad > 1500) continue; ctx.save(); ctx.globalAlpha *= clamp(1 - rad / 1500); ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex, ey, rad, 0, 7); ctx.stroke(); ctx.restore(); } }
    const [jx, jy] = pr(106.83, -6.2); show(ctx, t, tq + 2, 1e9, () => { ST.slice(0, 14).forEach(([x, y], i) => flow(ctx, [[x, y], [jx, jy]], t + i * 0.13, 'rgba(31,127,168,0.8)', { n: 1, speed: 0.6, r: 4 })); ctx.fillStyle = D.fg; rrect(ctx, jx - 60, jy - 30, 120, 60, 10); ctx.fill(); text(ctx, 'BMKG', jx, jy + 9, fM(24, 700), '#ffffff', 'center'); });
    show(ctx, t, u(14), 1e9, () => { const p = clamp((t - u(14)) / 3); panel(ctx, 1240, 700, 520, 260, { acc: ACC }); ctx.strokeStyle = '#E4E0D6'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(1330, 790, 54, 0, 7); ctx.stroke(); ctx.strokeStyle = ACC; ctx.beginPath(); ctx.arc(1330, 790, 54, -Math.PI / 2, -Math.PI / 2 + p * 6.283); ctx.stroke(); text(ctx, '±5', 1330, 802, fS(36, 700), D.fg, 'center'); text(ctx, 'menit', 1410, 790, fS(34, 700), D.fg);
      ['magnitudo', 'lokasi', 'kedalaman', 'potensi tsunami'].forEach((s, i) => show(ctx, t, tw(s.split(' ')[0], u(14)), 1e9, () => tag(ctx, s, 1270 + (i % 2) * 240, 886 + Math.floor(i / 2) * 46, i === 3 ? ACC : '#1F7FA8', { size: 18 }))); });
    const CH = [[(x, y) => I.phone(ctx, x, y, 60, D.fg, { lit: 1 }), 'SMS', 'singkat'], [(x, y) => I.computer(ctx, x, y, 66, D.fg), 'aplikasi', 'aplikasi'], [(x, y) => I.tv(ctx, x, y, 66, D.fg), 'televisi', 'televisi'], [(x, y) => I.radio(ctx, x, y, 66, D.fg), 'radio', 'radio'], [(x, y) => I.tower(ctx, x, y + 4, 70, ACC, { wave: (t * 0.9) % 1 }), 'BPBD', 'bpbd']];
    CH.forEach(([ic, s, w], i) => { const tt = tw(w, u(15)); const x = 1880, y = 230 + i * 130; const k = pe(t, tt, 0.5); if (k <= 0) return; drawOn(ctx, [[jx + 60, jy], [x - 90, y]], k, 'rgba(210,68,42,0.5)', 3); flow(ctx, [[jx + 60, jy], [x - 90, y]], t + i * 0.2, ACC, { n: 2, speed: 0.7, r: 5, k }); pop(ctx, t, tt, x, y, () => { ctx.fillStyle = '#ffffff'; rrect(ctx, x - 80, y - 56, 160, 112, 14); ctx.fill(); ic(x, y - 10); text(ctx, s, x, y + 44, fM(18, 700), D.fg, 'center'); }); });
    ctx.restore();
  });
}
// coastal cross-section with rising water for the three levels
function coast(ctx, t, x0, y0, w, h, wl, col) { ctx.save(); rrect(ctx, x0, y0, w, h, 18); ctx.clip(); ctx.fillStyle = '#E6EEF2'; ctx.fillRect(x0, y0, w, h);
  const gy = (x) => y0 + h * 0.78 - Math.max(0, (x - x0 - w * 0.35)) * 0.18; ctx.fillStyle = '#D9CDB8'; ctx.beginPath(); ctx.moveTo(x0, y0 + h); for (let x = x0; x <= x0 + w; x += 10) ctx.lineTo(x, gy(x)); ctx.lineTo(x0 + w, y0 + h); ctx.fill();
  const px = x0 + w * 0.48, M1 = 26; I.person(ctx, px, gy(px) - 46, 92, D.fg); I.house(ctx, x0 + w * 0.66, gy(x0 + w * 0.66) - 90, 180, '#9C8F80');
  const sy = y0 + h * 0.78 - wl * M1; ctx.fillStyle = col; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(x0, y0 + h); for (let x = x0; x <= x0 + w; x += 8) ctx.lineTo(x, Math.min(gy(x) + 1, sy + Math.sin(x * 0.05 + t * 3) * 5)); ctx.lineTo(x0 + w, y0 + h); ctx.fill(); ctx.restore();
  ctx.strokeStyle = D.line2; ctx.lineWidth = 2; rrect(ctx, x0, y0, w, h, 18); ctx.stroke(); }
function sLevel(ctx, t) {
  scene(ctx, t, 'level', () => { const a = SC.level[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(17) - 0.2, 420, 560, 1.12], [u(18) - 0.2, 960, 560, 1.12], [u(19) - 0.2, 1500, 560, 1.12], [u(20), 960, 540, 1.0, 1.4]]);
    headline(ctx, 'Tiga tingkat peringatan tsunami', 960, 150, 58, D.fg, t, a + 0.1, 'center');
    const L = [['AWAS', '> 3 m', 'evakuasi menyeluruh', LV.awas, 5.2, u(17)], ['SIAGA', '0,5 – 3 m', 'evakuasi', LV.siaga, 2.2, u(18)], ['WASPADA', '< 0,5 m', 'jauhi pantai & tepi sungai', LV.waspada, 0.45, u(19)]];
    const end = clamp((t - u(20)) / 2.5);
    L.forEach(([n, hgt, act, col, wl, t0], i) => { const x = 140 + i * 560; const k = pe(t, t0 - 0.2, 0.5); ctx.save(); ctx.globalAlpha *= 0.25 + 0.75 * k; const lvl = wl * E.outCubic(clamp((t - t0) / 2.2)) * (1 - end);
      coast(ctx, t, x, 260, 520, 420, lvl, col); rrect(ctx, x, 700, 520, 220, 18); ctx.fillStyle = k > 0 ? col : '#D6D0C4'; ctx.fill(); text(ctx, n, x + 30, 770, fS(56, 700), '#ffffff'); text(ctx, hgt, x + 490, 770, fM(34, 700), '#ffffff', 'right'); text(ctx, act, x + 30, 850, fS(28, 700), '#ffffff'); ctx.restore(); });
    show(ctx, t, u(20), 1e9, () => tag(ctx, '✓  PERINGATAN TSUNAMI BERAKHIR', 960, 990, LV.ok, { size: 30, align: 'center' }));
    ctx.restore();
  });
}
function sLast(ctx, t) {
  scene(ctx, t, 'last', () => { const a = SC.last[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 520, 1.0], [u(23), 1250, 520, 1.12], [u(24) - 0.2, 960, 760, 0.9, 1.4]]);
    headline(ctx, 'Last mile · kilometer terakhir', 160, 140, 58, D.fg, t, a + 0.1);
    const N = [[260, 'BMKG', (x, y) => I.computer(ctx, x, y, 90, D.fg)], [760, 'BPBD', (x, y) => I.tower(ctx, x, y + 6, 100, '#1F7FA8', { wave: (t * 0.9) % 1 })], [1260, 'desa', (x, y) => I.house(ctx, x, y + 10, 110, '#9C8F80')], [1660, 'warga', (x, y) => I.person(ctx, x, y + 4, 110, D.fg)]];
    N.forEach(([x, s, ic], i) => pop(ctx, t, a + 0.4 + i * 0.3, x, 440, () => { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, 440, 90, 0, 7); ctx.fill(); ic(x, 440); text(ctx, s, x, 580, fS(32, 700), D.fg, 'center'); }));
    show(ctx, t, a + 1.4, 1e9, () => { drawOn(ctx, [[360, 440], [660, 440]], 1, '#1F7FA8', 6); flow(ctx, [[360, 440], [660, 440]], t, '#1F7FA8', { n: 4, speed: 1.2, r: 8 }); text(ctx, 'cepat', 510, 400, fM(22, 700), '#1F7FA8', 'center'); drawOn(ctx, [[860, 440], [1160, 440]], 1, '#C9821B', 6, [6, 14]); flow(ctx, [[860, 440], [1160, 440]], t, '#C9821B', { n: 2, speed: 0.2, r: 8 }); text(ctx, 'lambat', 1010, 400, fM(22, 700), '#C9821B', 'center');
      drawOn(ctx, [[1360, 440], [1440, 440]], 1, ACC, 6); drawOn(ctx, [[1480, 440], [1560, 440]], 1, ACC, 6); text(ctx, 'putus', 1460, 400, fM(22, 700), ACC, 'center'); });
    const P = [['listrik padam', tw('listrik', u(23)), (x, y) => I.bulb(ctx, x, y, 80, '#9AA3A6', 0)], ['sirene rusak', tw('sirene', u(23)), (x, y) => { I.tower(ctx, x, y, 90, '#9AA3A6'); ctx.strokeStyle = ACC; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 30, y - 50); ctx.lineTo(x + 30, y + 10); ctx.stroke(); }], ['tak paham artinya', tw('memahami', u(23)), (x, y) => { I.person(ctx, x, y + 10, 90, D.fg); text(ctx, '?', x + 40, y - 30, fS(56, 700), ACC); }]];
    P.forEach(([s, t0, ic], i) => pop(ctx, t, t0, 1000 + i * 260, 720, () => { const x = 1000 + i * 260; ctx.fillStyle = '#ffffff'; rrect(ctx, x - 115, 630, 230, 200, 16); ctx.fill(); ic(x, 710); text(ctx, s, x, 800, fS(22, 700), D.fg, 'center'); }));
    const TR = [['kentongan', (x, y, lt) => I.kentongan(ctx, x, y + 40, 100, '#8B5A2B', Math.sin(lt * 9) * 0.3)], ['pengeras suara masjid', (x, y, lt) => { I.mosque(ctx, x, y, 110, '#2E8A5C'); for (let k = 0; k < 3; k++) { const ph = (lt * 0.8 + k / 3) % 1; ctx.strokeStyle = `rgba(46,138,92,${1 - ph})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + 48, y - 60, 20 + ph * 50, -0.7, 0.7); ctx.stroke(); } }], ['gempa kuat/lama → lari', (x, y, lt) => { I.seismo(ctx, x - 40, y - 30, 120, ACC, lt, 1); I.person(ctx, x + 60, y + 20, 90, D.fg, { walk: lt * 10 }); }]];
    TR.forEach(([s, ic], i) => { const t0 = i === 0 ? tw('kentongan', u(24)) : i === 1 ? tw('masjid', u(24)) : tw('gempa', u(24)); pop(ctx, t, t0, 560 + i * 420, 980, () => { const x = 560 + i * 420; ctx.fillStyle = '#ffffff'; rrect(ctx, x - 190, 880, 380, 230, 18); ctx.fill(); ic(x, 970, t - t0); text(ctx, s, x, 1080, fS(24, 700), D.fg, 'center'); }); });
    show(ctx, t, u(24), 1e9, () => text(ctx, 'dilengkapi cara tradisional', 960, 850, fS(34, 700), '#2E8A5C', 'center'));
    ctx.restore();
  });
}
// thumbnail hero: Padang evacuation map from above with routes
function sHero(ctx, ts) { const k = Math.round(ts - 1000); S.ovl.value = TEX_HAZ; S.ovA.value = 1; S.waterT(60);
  const C = [[100.37, -0.915, 12, -100, 42], [100.375, -0.92, 9, -120, 34], [100.37, -0.91, 14, -95, 50]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B02-10', title: 'Sistem Peringatan Dini', sub: '4 unsur · InaTEWS · Awas Siaga Waspada · jalur evakuasi', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 4: Manajemen', next: 'B02-11 · Pemetaan Risiko dengan SIG',
  gl: (t) => ['hook', 'sunda', 'peta'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['unsur', 4], ['inatews', 12], ['level', 16], ['last', 21], ['sunda', 25], ['peta', 29], ['soal', 40], ['jebakan', 44], ['ringkas', 49], ['outro', 51]],
  TERMS: [['Sistem peringatan dini', 'early warning system', '', 4], ['Pengetahuan risiko', 'risk knowledge', '', 6], ['Pemantauan', 'monitoring & warning service', '', 7], ['Penyebarluasan', 'dissemination', '', 8], ['Kemampuan respons', 'response capability', '', 9], ['InaTEWS', 'Indonesia Tsunami Early Warning System', '', 12], ['Kilometer terakhir', 'last mile', '', 22], ['Titik kumpul', 'assembly point', '', 33], ['Tempat evakuasi sementara', 'shelter', '', 34]],
  soal: {
    q: 'BMKG memperkirakan tinggi tsunami di sebuah pantai sekitar 2 meter. Tingkat peringatan yang dikeluarkan untuk wilayah tersebut adalah …',
    opts: ['Awas', 'Siaga', 'Waspada', 'Normal', 'Berakhir'], ans: 1, optFs: 34,
    ansT: () => tw('jawabannya', u(43) - 0.3),
    steps: () => [[u(41), '2 m berada di 0,5 – 3 m', 1, 34], [u(42), '= SIAGA → evakuasi', 0, 44]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(45), 'Peringatan dini = alat/sensor', 'Harus sampai ke warga & warga tahu harus apa', u(46)], [u(47), 'Tsunami selalu ada peringatan resmi', 'Tsunami longsor/vulkanik bisa tanpa gempa besar', u(48)]] },
  ringkas: { items: () => [[tw('empat', u(50)), '4 unsur: risiko · pantau · sebar · respons'], [tw('awas', u(50)), 'InaTEWS: Awas > 3 m · Siaga 0,5–3 m · Waspada < 0,5 m'], [tw('last', u(50)), 'Tantangan terbesar: last mile'], [tw('jalur', u(50)), 'Jalur evakuasi: jauhi pantai & sungai, ke tempat tinggi']] },
  scenes: { hero: sHero, hook: sHook, unsur: sUnsur, inatews: sInatews, level: sLevel, last: sLast, sunda: sSunda, peta: sPeta },
  async init() { await G3.initGL({ exposure: 0.78 });
    const Ed = await EA.loadEarth('padang'); for (let i = 0; i < Ed.dem.length; i++) if (Ed.dem[i] < 1.5) Ed.dem[i] = -3; topo(Ed.dem, Ed.meta.n);
    S = EA.earthSet(Ed, { exag: 2.5, sunEl: 34, sunAz: 100, sea: 0, fogNear: 10, fogFar: 40 }); EA.waterTex(S, 60); build();
    const Kd = await EA.loadEarth('krakatau'); for (let i = 0; i < Kd.dem.length; i++) if (Kd.dem[i] < 1) Kd.dem[i] = -20; K = EA.earthSet(Kd, { exag: 2.6, sunEl: 30, sunAz: 120, sea: 0, fogNear: 10, fogFar: 40 }); EA.waterTex(K, 60);
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
