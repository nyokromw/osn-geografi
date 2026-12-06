// B02-09 · Siklus Manajemen Bencana · OSNGEO.id — Bab 2 dynamic (kit4): real Banda Aceh 3-D + moving-camera diagrams.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import { tw, U_, wrap } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, label, callout, leader, headline, cap, cam2, flow, drawOn, pop, tag, topo } from './lib/kit4.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 337.0;
const ACC = '#1F7FA8';
const C3 = { pra: '#2E8A5C', tgd: '#C8452B', pas: '#C9821B' };
let S = null, ARR = null, TEX_HAZ = null, TEX_STR = null, IND = null, WORLD = null;
const EX = 3;
const ease = E.inOutSine;
const sea = (m) => { if (S.water) S.water.position.y = (m / 1000) * EX; };
function geoCam(t, a, b, fA, tA, fB, tB, e = ease) { const k = e(clamp((t - a) / (b - a))); const f = [lerp(fA[0], fB[0], k), lerp(fA[1], fB[1], k), lerp(fA[2], fB[2], k)], g = [lerp(tA[0], tB[0], k), lerp(tA[1], tB[1], k), lerp(tA[2], tB[2], k)];
  const P = S.xyz(f[0], f[1], 0); P.y = Math.max(P.y + 0.3, f[2]); EA.lookAlong(S, P, S.xyz(g[0], g[1], g[2])); }
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// structural mitigation sites in Banda Aceh (approximate positions)
const SITES = [[95.3005, 5.5636, 'ESCAPE BUILDING', 'shelter tsunami vertikal'], [95.2860, 5.5600, 'TEMBOK LAUT', 'sea wall Ulee Lheue'], [95.3335, 5.5600, 'TANGGUL SUNGAI', 'Krueng Aceh'], [95.3175, 5.5478, 'BANGUNAN TAHAN GEMPA', 'gedung publik']];

function build() {
  // tsunami hazard zones from real elevation: < 5 m red, 5–15 m orange, 15–30 m yellow (land only)
  TEX_HAZ = EA.overlay(S, (x, w, h, px) => { const [lo0, lo1, la0, la1] = S.meta.bbox; const n = 512, cs = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const lon = lo0 + (i + 0.5) / n * (lo1 - lo0), lat = la1 - (j + 0.5) / n * (la1 - la0); if (S.h(lon, lat) <= 0) continue; let e = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) e += Math.max(0, S.h(lon + dx * 0.0012, lat + dy * 0.0012)) / 25;
      x.fillStyle = e < 5 ? 'rgba(214,48,39,0.55)' : e < 15 ? 'rgba(240,130,40,0.5)' : e < 30 ? 'rgba(245,205,60,0.45)' : 'rgba(0,0,0,0)'; x.fillRect(i * cs, j * cs, cs + 0.6, cs + 0.6); } }, 1024);
}
// ---------------------------------------------------------------- 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    sea(0.5); S.water.material.color.set(0x3d7f98); S.water.material.opacity = 0.72; S.waterT(t, 2); S.ovl.value = ARR.tex; S.ovT.value = lerp(-0.01, 1, E.inOutSine(clamp((t - 4.5) / 12)));
    geoCam(t, 3, SC.hook[1], [95.36, 5.685, 2.6], [95.315, 5.55, 0], [95.335, 5.635, 1.5], [95.315, 5.552, 0], E.inOutCubic);
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), '26 DESEMBER 2004 · BANDA ACEH', 'Tsunami Samudra Hindia');
    show(ctx, t, u(0) + 3.5, 1e9, () => { const n = Math.round(160000 * E.outCubic(clamp((t - u(0) - 3.5) / 3.5))); panel(ctx, W - 620, 260, 556, 170, { acc: D.ember }); text(ctx, 'KORBAN JIWA ACEH & NIAS', W - 590, 310, fM(20, 700), D.ember); text(ctx, '> ' + n.toLocaleString('id-ID'), W - 590, 392, fS(72, 700), D.fg); });
    show(ctx, t, u(1), 1e9, () => { panel(ctx, W - 620, 450, 556, 96, { acc: D.muted }); text(ctx, 'belum ada UU khusus bencana', W - 590, 510, fS(30, 700), D.fg); });
    show(ctx, t, u(2), 1e9, () => { panel(ctx, W - 620, 566, 556, 96, { acc: D.muted }); text(ctx, 'bantuan bergerak setelah bencana', W - 590, 626, fS(28, 600), D.fg); });
    show(ctx, t, u(0) + 1, 1e9, () => text(ctx, 'citra Sentinel-2 · DEM nyata · genangan ilustrasi (lahan < 9 m)', 64, H - 40, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
function sMitig(ctx, t) {
  scene(ctx, t, 'mitig', () => {
    sea(0.5); S.water.material.color.set(0x3d7f98); S.water.material.opacity = 0.72; S.waterT(t); S.ovT.value = -1;
    const non = t >= u(25) - 0.2; S.ovl.value = TEX_HAZ; S.ovA.value = non ? pe(t, u(26), 1.4) : 0;
    const a0 = SC.mitig[0];
    if (!non) EA.orbit(S, 95.312, 5.556, 0, lerp(7.5, 5.2, ease(clamp((t - a0) / 15))), lerp(-30, 20, ease(clamp((t - a0) / 15))), lerp(34, 26, clamp((t - a0) / 15)));
    else EA.orbit(S, 95.33, 5.55, 0, lerp(17, 21, clamp((t - u(25)) / 16)), lerp(-10, 12, ease(clamp((t - u(25)) / 16))), lerp(48, 58, ease(clamp((t - u(25)) / 16))));
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    if (!non) {
      cap(ctx, t, u(23), 'MITIGASI STRUKTURAL · structural', 'Bangunan fisik');
      SITES.forEach(([lo, la, a, b], i) => { const t0 = u(24) + i * 1.7; const k = pe(t, t0, 0.5); if (k <= 0) return; const [x, y, ok] = scr(lo, la, 0.02); if (!ok) return;
        ctx.save(); ctx.globalAlpha *= k; const hy = y - 120 - (i % 2) * 70; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, hy + 10); ctx.stroke();
        ctx.fillStyle = C3.pra; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); const pl = (t * 0.9 + i * 0.3) % 1; ctx.strokeStyle = C3.pra; ctx.globalAlpha *= 1 - pl; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 9 + pl * 30, 0, 7); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.globalAlpha *= k; callout(ctx, x, hy, a, b, C3.pra, { align: x > W / 2 ? 'right' : 'left' }); ctx.restore(); });
      show(ctx, t, u(24) + 7.5, 1e9, () => { panel(ctx, 64, 930, 760, 84, { acc: C3.pra }); text(ctx, '+ dam penahan lahar (sabo dam) di gunung api', 94, 984, fS(28, 600), D.fg); });
    } else {
      cap(ctx, t, u(25), 'MITIGASI NONSTRUKTURAL · non-structural', 'Aturan & penyadaran');
      show(ctx, t, u(26), 1e9, () => { panel(ctx, W - 520, 250, 456, 250, { acc: D.ember }); text(ctx, 'PETA RAWAN TSUNAMI', W - 490, 296, fM(20, 700), D.ember);
        [['rgba(214,48,39,0.9)', '< 5 m · zona merah'], ['rgba(240,130,40,0.9)', '5–15 m'], ['rgba(245,205,60,0.9)', '15–30 m']].forEach(([c, s], i) => { ctx.fillStyle = c; rrect(ctx, W - 490, 326 + i * 54, 40, 32, 6); ctx.fill(); text(ctx, s, W - 432, 352 + i * 54, fS(28, 600), D.fg); }); });
      const L = [['tata ruang', 'larang permukiman zona merah', tw('tata', u(26))], ['aturan bangunan', 'building code', tw('aturan', u(26))], ['pendidikan', 'kebencanaan di sekolah', tw('pendidikan', u(26))], ['asuransi', 'bencana', tw('asuransi', u(26))]];
      L.forEach(([a, b, t0], i) => show(ctx, t, t0, 1e9, () => { const y = 540 + i * 92; panel(ctx, W - 520, y, 456, 78, { acc: D.violet }); text(ctx, a, W - 490, y + 36, fS(28, 700), D.fg); text(ctx, b, W - 490, y + 64, fM(17, 500), D.muted); }));
      show(ctx, t, u(27), 1e9, () => { panel(ctx, 64, 900, 980, 110, { acc: ACC }); text(ctx, 'bisa dipegang & dibangun?', 96, 950, fS(30, 700), D.fg); text(ctx, 'YA → struktural   ·   TIDAK → nonstruktural', 96, 992, fM(22, 700), ACC); });
    }
    show(ctx, t, SC.mitig[0] + 1, 1e9, () => text(ctx, 'Banda Aceh · citra Sentinel-2 · zona dari elevasi DEM', 64, H - 30, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D
// UU 24/2007 + paradigm shift: effort blocks slide from after the disaster spike to before it
function sUU(ctx, t) {
  scene(ctx, t, 'uu', () => { const a = SC.uu[0];
    ctx.save(); cam2(ctx, t, [[a, 700, 540, 1.15], [u(4) - 0.4, 960, 560, 1.0, 1.4]]);
    // timeline 2004 → 2007 → 2008
    const T0 = 140, T1 = 1360; drawOn(ctx, [[T0, 300], [T1, 300]], pe(t, a + 0.2, 1.2), D.fg, 4);
    [[2004, 'tsunami Aceh', D.ember, a + 0.3], [2007, 'UU No. 24 / 2007', ACC, u(3)], [2008, 'BNPB dibentuk', C3.pra, u(3) + 2.2]].forEach(([y, s, c, t0]) => { const x = lerp(T0, T1, (y - 2003.5) / 5); pop(ctx, t, t0, x, 300, () => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 300, 18, 0, 7); ctx.fill(); text(ctx, String(y), x, 250, fS(44, 700), D.fg, 'center'); text(ctx, s, x, 370, fS(28, 600), c, 'center'); }); });
    pop(ctx, t, u(3) + 0.6, lerp(T0, T1, 3.5 / 5) - 150, 170, () => I.doc(ctx, lerp(T0, T1, 3.5 / 5) - 150, 170, 110, ACC));
    // shift diagram
    const k = pe(t, u(4), 0.6); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; const ax = 360, bx = 1560, ay = 860, cx = 960;
      drawOn(ctx, [[ax, ay], [bx, ay]], k, D.fg, 4); text(ctx, 'waktu', bx + 20, ay + 10, fM(22, 700), D.muted);
      ctx.fillStyle = D.ember; ctx.beginPath(); ctx.moveTo(cx - 40, ay); ctx.lineTo(cx, ay - 260); ctx.lineTo(cx + 40, ay); ctx.fill(); text(ctx, 'BENCANA', cx, ay - 280, fM(22, 700), D.ember, 'center');
      text(ctx, 'SEBELUM', (ax + cx) / 2, ay + 60, fM(24, 700), C3.pra, 'center'); text(ctx, 'SESUDAH', (cx + bx) / 2, ay + 60, fM(24, 700), D.muted, 'center');
      const sh = E.inOutCubic(clamp((t - tw('menjadi', u(5)) + 0.3) / 1.6));
      for (let i = 0; i < 9; i++) { const x0 = cx + 90 + (i % 3) * 140, x1 = ax + 60 + (i % 3) * 140; const h = 60 + (i >> 1 & 3) * 40; const y = ay - 20 - Math.floor(i / 3) * 0; const x = lerp(x0, x1, clamp(sh * 1.3 - i * 0.04));
        const col = mix('#9AA3A6', C3.pra, sh); ctx.fillStyle = col; rrect(ctx, x, ay - h - Math.floor(i / 3) * 0, 100, h, 6); ctx.globalAlpha = 0.35 + 0.65 * (Math.floor(i / 3) === 0 ? 1 : 0.6); ctx.fill(); ctx.globalAlpha = k; }
      text(ctx, sh < 0.5 ? 'menunggu bencana, lalu menolong' : 'mengurangi risiko sebelum bencana datang', 960, 640, fS(44, 700), sh < 0.5 ? D.muted : C3.pra, 'center'); ctx.restore(); }
    ctx.restore();
  });
}
// R = H × V / C with live bars
function sPRB(ctx, t) {
  scene(ctx, t, 'prb', () => { const a = SC.prb[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 520, 1.12], [u(8), 960, 560, 1.0, 1.2]]);
    headline(ctx, 'Pengurangan risiko bencana', 960, 200, 64, D.fg, t, a + 0.1, 'center');
    show(ctx, t, a + 0.6, 1e9, () => text(ctx, 'disaster risk reduction · DRR', 960, 262, fF(40), ACC, 'center'));
    const v = 1 - 0.55 * E.inOutCubic(clamp((t - tw('kerentanan', u(8))) / 1.6)), c = 1 + 0.9 * E.inOutCubic(clamp((t - tw('kapasitas', u(8))) / 1.6));
    const k = pe(t, u(7), 0.6); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; const y = 560;
      const term = (x, s, col, sc) => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); text(ctx, s, 0, 40, fS(150, 700), col, 'center'); ctx.restore(); };
      term(420, 'R', D.fg, 1); text(ctx, '=', 560, 600, fS(110, 700), D.muted, 'center'); term(720, 'H', D.ember, 1); text(ctx, '×', 860, 600, fS(100, 700), D.muted, 'center'); term(1000, 'V', D.violet, 0.55 + 0.45 * v); text(ctx, '/', 1140, 600, fS(120, 700), D.muted, 'center'); term(1300, 'C', C3.pra, c * 0.75);
      const r = 1 * v / c; ctx.fillStyle = '#E4E8EA'; rrect(ctx, 1480, 380, 80, 360, 12); ctx.fill(); ctx.fillStyle = mix(C3.pra, D.ember, r); rrect(ctx, 1480, 380 + 360 * (1 - r), 80, 360 * r, 12); ctx.fill(); text(ctx, 'risiko', 1520, 790, fM(22, 700), D.muted, 'center');
      show(ctx, t, tw('bahaya', u(8)), 1e9, () => text(ctx, 'bahaya: sulit dicegah', 720, 780, fS(28, 600), D.ember, 'center'));
      show(ctx, t, tw('kerentanan', u(8)), 1e9, () => text(ctx, 'kerentanan ↓', 1000, 830, fS(28, 700), D.violet, 'center'));
      show(ctx, t, tw('kapasitas', u(8)), 1e9, () => text(ctx, 'kapasitas ↑', 1300, 830, fS(28, 700), C3.pra, 'center'));
      ctx.restore(); }
    ctx.restore();
  });
}
// the cycle wheel (shared by siklus + pra)
const ARC = [['PRABENCANA', 'pre-disaster', C3.pra, -Math.PI / 2 - 0.1, Math.PI / 6 - 0.05], ['TANGGAP DARURAT', 'emergency response', C3.tgd, Math.PI / 6 + 0.05, Math.PI * 5 / 6 - 0.05], ['PASCABENCANA', 'post-disaster', C3.pas, Math.PI * 5 / 6 + 0.05, Math.PI * 1.5 - 0.1]];
function wheel(ctx, t, cx, cy, R, ks, rot = 0) {
  ARC.forEach(([a, en, col, s0, s1], i) => { const k = ks[i]; if (k <= 0) return; const e = s0 + (s1 - s0) * E.outCubic(k);
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 70; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(cx, cy, R, s0 + rot, e + rot); ctx.stroke();
    // arrow head
    if (k > 0.95) { const ang = s1 + rot + 0.02; const hx = cx + Math.cos(ang) * R, hy = cy + Math.sin(ang) * R; ctx.translate(hx, hy); ctx.rotate(ang + Math.PI / 2); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-48, -20); ctx.lineTo(48, -20); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    const m = (s0 + s1) / 2 + rot; const lx = cx + Math.cos(m) * (R + 230), ly = cy + Math.sin(m) * (R + 130) + 10;
    ctx.save(); ctx.globalAlpha *= clamp(k * 2 - 0.6); text(ctx, a, lx, ly, fS(40, 700), D.fg, 'center'); text(ctx, en, lx, ly + 44, fF(34), col, 'center'); ctx.restore(); });
}
function sSiklus(ctx, t) {
  scene(ctx, t, 'siklus', () => { const a = SC.siklus[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 560, 0.8], [u(11), 1180, 380, 1.05], [u(12), 1150, 700, 1.05], [u(13), 760, 560, 1.05], [u(14), 960, 560, 0.85, 1.4]]);
    const cx = 960, cy = 560, R = 300;
    const ks = [pe(t, u(11), 1.2), pe(t, u(12), 1.2), pe(t, u(13), 1.2)];
    ctx.save(); ctx.globalAlpha *= pe(t, a, 0.6); ctx.strokeStyle = '#E4E0D6'; ctx.lineWidth = 70; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.restore();
    wheel(ctx, t, cx, cy, R, ks);
    // orbiting marker: loops once all three are in
    const lp = clamp((t - u(14)) / 4.5); if (lp > 0) { const ang = -Math.PI / 2 + lp * Math.PI * 2 + (t > u(14) + 4.5 ? (t - u(14) - 4.5) * 0.8 : 0); const mx = cx + Math.cos(ang) * R, my = cy + Math.sin(ang) * R; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(mx, my, 22, 0, 7); ctx.fill(); ctx.strokeStyle = D.fg; ctx.lineWidth = 5; ctx.stroke(); }
    show(ctx, t, a + 0.2, 1e9, () => { text(ctx, 'SIKLUS', cx, cy - 20, fM(26, 700), D.muted, 'center'); text(ctx, 'manajemen bencana', cx, cy + 26, fS(40, 700), D.fg, 'center'); text(ctx, 'disaster management cycle', cx, cy + 70, fF(28), ACC, 'center'); });
    show(ctx, t, u(14) + 1, 1e9, () => text(ctx, 'bencana berikutnya pasti datang ↻', cx, cy + R + 280, fS(32, 600), D.muted, 'center'));
    ctx.restore();
  });
}
function sPra(ctx, t) {
  scene(ctx, t, 'pra', () => { const a = SC.pra[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1], [u(16) - 0.2, 520, 620, 1.05], [u(17) - 0.2, 1400, 620, 1.05], [u(17) + 5.5, 960, 560, 0.95, 1.4]]);
    headline(ctx, 'Prabencana · dua situasi', 960, 170, 60, D.fg, t, a + 0.1, 'center');
    const branch = (x, t0, title, col, items) => { const k = pe(t, t0, 0.6); if (k <= 0) return; drawOn(ctx, [[960, 220], [960, 300], [x, 300], [x, 380]], k, col, 5);
      ctx.save(); ctx.globalAlpha *= k; text(ctx, title, x, 440, fS(36, 700), col, 'center'); ctx.restore();
      items.forEach(([ic, s, tt], i) => pop(ctx, t, tt, x - 300 + (i % 3) * 300, 560 + Math.floor(i / 3) * 230, () => { const X = x - 300 + (i % 3) * 300, Y = 560 + Math.floor(i / 3) * 230; ctx.fillStyle = '#ffffff'; rrect(ctx, X - 140, Y - 90, 280, 200, 18); ctx.fill(); ic(X, Y - 10); text(ctx, s, X, Y + 90, fS(26, 700), D.fg, 'center'); })); };
    const w0 = u(16);
    branch(500, w0, 'TIDAK ada potensi bencana', D.muted, [[(x, y) => I.doc(ctx, x, y, 90, D.muted), 'perencanaan', tw('perencanaan', w0)], [(x, y) => I.shield(ctx, x, y, 90, D.muted), 'pencegahan', tw('pencegahan', w0)], [(x, y) => { ctx.fillStyle = C3.pra; ctx.fillRect(x - 40, y - 30, 24, 60); ctx.fillRect(x - 10, y - 10, 24, 40); ctx.fillRect(x + 20, y + 10, 24, 20); }, 'kurangi risiko', tw('pengurangan', w0)],
      [(x, y) => I.book(ctx, x, y, 100, D.muted), 'pendidikan', tw('pendidikan', w0)], [(x, y) => I.doc(ctx, x, y, 90, D.muted, { map: true }), 'tata ruang', tw('penataan', w0)]]);
    const w1 = u(17); const st = clamp((t - tw('gunung', w1)) / 2.5);
    branch(1420, w1, 'ADA potensi bencana', D.ember, [[(x, y) => { ctx.fillStyle = mix('#8C7B6B', D.ember, st); ctx.beginPath(); ctx.moveTo(x - 70, y + 40); ctx.lineTo(x - 14, y - 40); ctx.lineTo(x + 14, y - 40); ctx.lineTo(x + 70, y + 40); ctx.fill(); for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; ctx.fillStyle = `rgba(120,120,120,${0.5 * (1 - ph) * st})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2 + ph * 3) * 10, y - 50 - ph * 50, 10 + ph * 14, 0, 7); ctx.fill(); } }, 'status naik', tw('gunung', w1)],
      [(x, y) => { I.person(ctx, x - 30, y, 90, C3.pra, { walk: t * 8 }); I.flag(ctx, x + 40, y, 80, C3.pra); }, 'kesiapsiagaan', tw('kesiapsiagaan', w1)], [(x, y) => I.tower(ctx, x, y + 10, 100, D.ember, { wave: (t * 0.8) % 1 }), 'peringatan dini', tw('peringatan', w1)], [(x, y) => I.wall(ctx, x, y, 90, C3.pra), 'mitigasi', tw('mitigasi', w1)]]);
    ctx.restore();
  });
}
// three terms that get mixed up: one animated vignette each, camera pans across
function sTiga(ctx, t) {
  scene(ctx, t, 'tiga', () => { const a = SC.tiga[0];
    ctx.save(); cam2(ctx, t, [[a, 1500, 540, 0.62], [u(19) - 0.2, 500, 560, 1.05], [u(20) - 0.2, 1500, 560, 1.05], [u(21) - 0.2, 2500, 560, 1.05], [u(21) + 4.5, 1500, 560, 0.62, 1.4]]);
    show(ctx, t, a, 1e9, () => text(ctx, 'tiga istilah yang sering tertukar', 1500, 120, fS(56, 700), D.fg, 'center'));
    const card = (x, col, t0, title, en, def, draw) => { const k = pe(t, t0, 0.6); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k; ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(28,42,48,0.14)'; ctx.shadowBlur = 30; rrect(ctx, x - 420, 200, 840, 760, 28); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = col; rrect(ctx, x - 420, 200, 840, 14, 7); ctx.fill(); draw(x, 470, t - t0); text(ctx, title, x, 760, fS(56, 700), D.fg, 'center'); text(ctx, en, x, 812, fF(38), col, 'center'); wrap(ctx, def, fS(28, 500), 700).forEach((l, i) => text(ctx, l, x, 872 + i * 38, fS(28, 500), D.muted, 'center')); ctx.restore(); };
    card(500, C3.pra, u(19), 'Mitigasi', 'mitigation', 'mengurangi risiko: fisik atau penyadaran', (x, y, lt) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const kk = clamp((lt - 0.4 - (r * 6 + c) * 0.08) / 0.3); if (kk <= 0) continue; ctx.fillStyle = mix('#B8AA96', C3.pra, 0.3); rrect(ctx, x - 270 + c * 90 + (r % 2) * 45, y + 120 - r * 62 - (1 - kk) * 80, 84, 56, 6); ctx.fill(); }
      const wv = (lt * 0.4) % 1; ctx.fillStyle = 'rgba(31,127,168,0.6)'; ctx.beginPath(); ctx.moveTo(x - 380, y + 180); ctx.lineTo(x - 380, y + 60 + Math.sin(lt * 3) * 10); ctx.quadraticCurveTo(x - 330, y + 20, x - 290, y + 60); ctx.lineTo(x - 290, y + 180); ctx.fill(); });
    card(1500, ACC, u(20), 'Kesiapsiagaan', 'preparedness', 'masyarakat siap: simulasi, tas siaga, titik kumpul', (x, y, lt) => { I.flag(ctx, x + 250, y + 40, 160, C3.pra); text(ctx, 'TITIK KUMPUL', x + 290, y + 150, fM(20, 700), C3.pra, 'center');
      for (let i = 0; i < 5; i++) { const p = clamp((lt - i * 0.35) / 4); const px = lerp(x - 330 + i * 30, x + 150 - i * 34, E.inOutSine(p)); I.person(ctx, px, y + 60, 110, i === 2 ? D.ember : D.fg, { kind: i === 3 ? 'child' : i === 1 ? 'woman' : 'adult', walk: p < 1 ? lt * 9 + i : 0 }); }
      ctx.fillStyle = D.amber; rrect(ctx, x - 200, y - 160, 90, 110, 14); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 170, y - 180, 30, 24); text(ctx, 'tas siaga', x - 155, y - 20, fM(18, 700), D.muted, 'center'); });
    card(2500, D.ember, u(21), 'Peringatan dini', 'early warning', 'tanda sesegera mungkin bahwa bencana akan datang', (x, y, lt) => { I.tower(ctx, x, y + 20, 280, D.ember, { wave: (lt * 0.9) % 1 }); });
    ctx.restore();
  });
}
function sTanggap(ctx, t) {
  scene(ctx, t, 'tanggap', () => { const a = SC.tanggap[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(30) - 0.2, 600, 520, 1.15], [u(31) - 0.2, 1240, 520, 1.0], [u(32) - 0.2, 960, 760, 1.05]]);
    headline(ctx, 'Tanggap darurat', 160, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'emergency response', 160, 210, fF(36), C3.tgd));
    // rapid assessment: scanning map
    pop(ctx, t, u(30), 560, 470, () => { ctx.fillStyle = '#ffffff'; rrect(ctx, 340, 300, 440, 340, 20); ctx.fill(); I.doc(ctx, 520, 450, 220, '#D8D2C6', { map: true }); const sx = 360 + ((t * 120) % 400); ctx.fillStyle = 'rgba(200,69,43,0.25)'; ctx.fillRect(sx, 310, 30, 320);
      [[470, 420], [600, 500], [520, 540]].forEach(([x, y], i) => { if (sx > x - 30) { ctx.fillStyle = C3.tgd; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); } }); text(ctx, 'kajian cepat · rapid assessment', 560, 690, fS(30, 700), D.fg, 'center'); text(ctx, 'lokasi · kerusakan · kebutuhan', 560, 730, fM(20, 700), D.muted, 'center'); });
    // rescue flow + basic needs
    show(ctx, t, u(31), 1e9, () => { drawOn(ctx, [[800, 470], [960, 470]], pe(t, u(31), 0.6), D.dim, 4, [10, 10]); flow(ctx, [[800, 470], [960, 470]], t, C3.tgd, { n: 4, r: 7 }); I.truck(ctx, 1000 + Math.sin(t * 2) * 6, 470, 90, C3.tgd); });
    const NEED = [[I.drop, 'air bersih', 'air'], [I.bowl, 'pangan', 'pangan'], [(c, x, y, s, col) => I.person(c, x, y, s, col), 'sandang', 'sandang'], [I.cross, 'kesehatan', 'kesehatan'], [I.tent, 'tempat tinggal sementara', 'tempat']];
    NEED.forEach(([ic, s, w], i) => pop(ctx, t, tw(w, u(31)), 1130 + (i % 3) * 230, 380 + Math.floor(i / 3) * 210, () => { const x = 1130 + (i % 3) * 230, y = 380 + Math.floor(i / 3) * 210; ctx.fillStyle = '#ffffff'; rrect(ctx, x - 100, y - 80, 200, 170, 16); ctx.fill(); ic(ctx, x, y - 10, 80, C3.tgd); wrap(ctx, s, fS(22, 700), 180).forEach((l, j) => text(ctx, l, x, y + 64 + j * 24, fS(22, 700), D.fg, 'center')); }));
    pop(ctx, t, tw('kelompok', u(31)), 1590, 590, () => { ctx.fillStyle = '#ffffff'; rrect(ctx, 1490, 510, 200, 170, 16); ctx.fill(); I.wheelchair(ctx, 1560, 580, 80, D.violet); I.person(ctx, 1625, 580, 80, D.violet, { kind: 'elder' }); text(ctx, 'kelompok rentan', 1590, 655, fS(22, 700), D.fg, 'center'); });
    pop(ctx, t, tw('listrik', u(31)), 1590, 380, () => { ctx.fillStyle = '#ffffff'; rrect(ctx, 1490, 300, 200, 170, 16); ctx.fill(); I.bulb(ctx, 1590, 380, 90, D.muted, clamp((t - tw('listrik', u(31))) * 2)); text(ctx, 'sarana vital', 1590, 445, fS(22, 700), D.fg, 'center'); });
    // status track
    const k = pe(t, u(32), 0.6); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; const y = 860, x0 = 360, x1 = 1560; const ST = [['SIAGA DARURAT', D.amber, 'siaga'], ['TANGGAP DARURAT', C3.tgd, 'tanggap'], ['TRANSISI → PEMULIHAN', C3.pas, 'transisi']];
      ST.forEach(([s, c, w], i) => { const xa = lerp(x0, x1, i / 3), xb = lerp(x0, x1, (i + 1) / 3); const kk = clamp((t - tw(w, u(32))) / 0.8); ctx.fillStyle = '#E4E0D6'; rrect(ctx, xa + 6, y, xb - xa - 12, 60, 30); ctx.fill(); ctx.fillStyle = c; rrect(ctx, xa + 6, y, (xb - xa - 12) * kk, 60, 30); ctx.fill(); text(ctx, s, (xa + xb) / 2, y + 100, fM(22, 700), c, 'center'); });
      text(ctx, 'status keadaan darurat', x0, y - 24, fS(30, 700), D.fg); ctx.restore(); }
    ctx.restore();
  });
}
// rehab vs rekon: two houses side by side
function sPasca(ctx, t) {
  scene(ctx, t, 'pasca', () => { const a = SC.pasca[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 0.95], [u(34) - 0.2, 560, 560, 1.15], [u(36) - 0.2, 1360, 560, 1.15], [u(37), 960, 540, 0.95, 1.4]]);
    headline(ctx, 'Pascabencana · dua kegiatan', 960, 160, 60, D.fg, t, a + 0.1, 'center');
    const ground = (x) => { ctx.fillStyle = '#D9CDB8'; rrect(ctx, x - 330, 700, 660, 30, 10); ctx.fill(); };
    // rehab: cracked, tilted house repaired in place
    const k1 = pe(t, u(34), 0.6); if (k1 > 0) { ctx.save(); ctx.globalAlpha *= k1; ground(560); const fix = E.inOutCubic(clamp((t - u(35)) / 3)); I.house(ctx, 560, 470, 380, mix('#9C8F80', C3.pas, fix), { dmg: 1 - fix, roof: mix('#7A6E62', '#8A4B2E', fix) });
      if (fix > 0 && fix < 1) for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; ctx.fillStyle = `rgba(201,130,27,${0.8 * (1 - ph)})`; ctx.beginPath(); ctx.arc(560 + Math.cos(i * 1.2) * 200 * ph, 420 - ph * 120, 6, 0, 7); ctx.fill(); }
      text(ctx, 'REHABILITASI', 560, 800, fS(50, 700), D.fg, 'center'); text(ctx, 'rehabilitation', 560, 850, fF(34), C3.pas, 'center'); text(ctx, 'pulihkan fungsi → hidup normal kembali', 560, 905, fS(26, 600), D.muted, 'center');
      show(ctx, t, u(35), 1e9, () => { ['rumah rusak ringan', 'sekolah dibuka', 'pemulihan trauma'].forEach((s, i) => tag(ctx, s, 300 + i * 0, 300 + i * 62, C3.pas, { size: 20 })); }); ctx.restore(); }
    // rekon: demolished then rebuilt taller on deep foundation
    const k2 = pe(t, u(36), 0.6); if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; ground(1360); const b = E.inOutCubic(clamp((t - u(36) - 1.5) / 4));
      if (b <= 0) { ctx.fillStyle = '#9C8F80'; for (let i = 0; i < 9; i++) { rrect(ctx, 1220 + (i % 5) * 60, 650 - Math.floor(i / 5) * 40, 56, 38, 6); ctx.fill(); } }
      else { ctx.fillStyle = '#6E6A64'; ctx.fillRect(1180, 700, 360, 40 * b); for (let i = 0; i < 5; i++) ctx.fillRect(1200 + i * 75, 700, 16, 90 * b);
        ctx.save(); ctx.beginPath(); ctx.rect(1100, 700 - 520 * b, 520, 520 * b); ctx.clip(); I.house(ctx, 1360, 455, 430, C3.pra, { roof: '#24624A' }); ctx.fillStyle = '#1B4F3B'; [1185, 1350, 1515].forEach((x) => ctx.fillRect(x, 480, 22, 210)); ctx.fillRect(1180, 478, 360, 16); ctx.restore(); }
      text(ctx, 'REKONSTRUKSI', 1360, 800, fS(50, 700), D.fg, 'center'); text(ctx, 'reconstruction', 1360, 850, fF(34), C3.pra, 'center'); text(ctx, 'bangun kembali permanen, lebih kuat', 1360, 905, fS(26, 600), D.muted, 'center'); ctx.restore(); }
    pop(ctx, t, u(37), 1650, 330, () => { I.shield(ctx, 1650, 330, 150, C3.pra); text(ctx, 'BUILD BACK BETTER', 1650, 450, fM(24, 700), C3.pra, 'center'); });
    ctx.restore();
  });
}
function sLembaga(ctx, t) {
  scene(ctx, t, 'lembaga', () => { const a = SC.lembaga[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 520, 0.9], [u(39), 820, 560, 1.25], [u(40), 960, 520, 1.0, 1.5], [u(41), 960, 600, 0.9]]);
    const pr = G.mapProj({ x: 160, y: 180, w: 1600, h: 680 }, [94, 142, -11.5, 6.5]); G.drawMap(ctx, IND, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A' });
    headline(ctx, 'Siapa yang mengatur?', 200, 140, 56, D.fg, t, a + 0.1);
    const JKT = pr(106.83, -6.2); const PROV = [[98.67, 3.6], [100.35, -0.95], [104.75, -2.98], [110.4, -7.0], [112.75, -7.25], [115.2, -8.65], [116.1, -8.6], [119.4, -5.15], [119.87, -0.9], [124.85, 1.47], [128.18, -3.7], [140.7, -2.53], [109.3, -0.03], [114.6, -3.3], [117.15, -0.5], [95.32, 5.55], [123.6, -10.17], [127.4, 0.78], [122.5, -3.97], [101.45, 0.5]];
    pop(ctx, t, u(39), JKT[0], JKT[1], () => { const pl = (t * 0.7) % 1; ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.globalAlpha *= 1 - pl; ctx.beginPath(); ctx.arc(JKT[0], JKT[1], 20 + pl * 90, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(JKT[0], JKT[1], 20, 0, 7); ctx.fill(); });
    show(ctx, t, u(39), 1e9, () => { panel(ctx, JKT[0] - 470, JKT[1] + 60, 520, 110, { acc: ACC }); text(ctx, 'BNPB · pusat', JKT[0] - 440, JKT[1] + 108, fS(36, 700), D.fg); text(ctx, 'dibentuk 2008', JKT[0] - 440, JKT[1] + 148, fM(20, 700), ACC); });
    PROV.forEach(([lo, la], i) => { const t0 = u(40) + 0.4 + i * 0.12; const k = clamp((t - t0) / 0.8); if (k <= 0) return; const [x, y] = pr(lo, la); drawOn(ctx, [JKT, [x, y]], k, 'rgba(31,127,168,0.5)', 2.5); if (k >= 1) { ctx.fillStyle = C3.pra; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); } });
    show(ctx, t, u(40) + 1, 1e9, () => { const [x, y] = pr(128, 3.6); panel(ctx, x - 40, y - 60, 560, 110, { acc: C3.pra }); text(ctx, 'BPBD · daerah', x - 10, y - 12, fS(36, 700), D.fg); text(ctx, 'provinsi & kabupaten/kota', x - 10, y + 28, fM(20, 700), C3.pra); });
    const ACT = [['masyarakat', (x, y) => { I.person(ctx, x - 26, y, 70, D.fg); I.person(ctx, x + 26, y, 70, D.fg, { kind: 'woman' }); }], ['dunia usaha', (x, y) => { ctx.fillStyle = D.fg; ctx.fillRect(x - 40, y - 34, 80, 70); ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) ctx.fillRect(x - 30 + (i % 3) * 24, y - 24 + Math.floor(i / 3) * 26, 14, 16); }], ['lembaga internasional', (x, y) => { ctx.strokeStyle = D.fg; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.moveTo(x - 34, y); ctx.lineTo(x + 34, y); ctx.moveTo(x, y - 34); ctx.bezierCurveTo(x + 22, y - 10, x + 22, y + 10, x, y + 34); ctx.bezierCurveTo(x - 22, y + 10, x - 22, y - 10, x, y - 34); ctx.stroke(); }]];
    ACT.forEach(([s, ic], i) => pop(ctx, t, tw(s.split(' ')[0], u(41)), 560 + i * 400, 960, () => { const x = 560 + i * 400; ctx.fillStyle = '#ffffff'; rrect(ctx, x - 170, 890, 340, 140, 18); ctx.fill(); ic(x, 935); text(ctx, s, x, 1010, fS(26, 700), D.fg, 'center'); }));
    ctx.restore();
  });
}
function sSendai(ctx, t) {
  scene(ctx, t, 'sendai', () => { const a = SC.sendai[0];
    ctx.save(); cam2(ctx, t, [[a, 1200, 420, 1.3], [u(43), 960, 560, 1.0, 1.4]]);
    const pr = G.mapProj({ x: 80, y: 60, w: 1760, h: 560 }, [60, 175, -20, 52]); G.drawMap(ctx, WORLD, pr, { t, sea: '#DCE8EE', land: '#EFE5CF', edge: '#B9A27A' });
    const [sx, sy] = pr(140.87, 38.27); pop(ctx, t, a + 0.4, sx, sy, () => { ctx.fillStyle = D.ember; ctx.beginPath(); ctx.arc(sx, sy, 16, 0, 7); ctx.fill(); const pl = (t * 0.7) % 1; ctx.strokeStyle = D.ember; ctx.lineWidth = 4; ctx.globalAlpha *= 1 - pl; ctx.beginPath(); ctx.arc(sx, sy, 16 + pl * 70, 0, 7); ctx.stroke(); });
    show(ctx, t, a + 0.6, 1e9, () => { panel(ctx, sx - 720, sy - 150, 640, 150, { acc: D.ember }); text(ctx, 'KERANGKA SENDAI', sx - 690, sy - 104, fM(22, 700), D.ember); text(ctx, 'Sendai Framework for DRR', sx - 690, sy - 56, fF(36), D.fg); text(ctx, '2015 – 2030', sx - 690, sy - 18, fS(30, 700), D.fg); });
    const P = [['Memahami risiko bencana', u(44), (x, y) => I.doc(ctx, x, y, 80, ACC, { map: true })], ['Memperkuat tata kelola risiko', u(45), (x, y) => I.shield(ctx, x, y, 80, ACC)], ['Investasi pengurangan risiko', u(46), (x, y) => { ctx.fillStyle = ACC; [30, 52, 74].forEach((h, i) => { ctx.fillRect(x - 40 + i * 30, y + 36 - h, 22, h); }); }], ['Kesiapsiagaan & build back better', u(47), (x, y) => I.house(ctx, x, y, 80, ACC)]];
    P.forEach(([s, t0, ic], i) => { const k = pe(t, t0, 0.5); if (k <= 0) return; const x = 120 + i * 430, y = 690; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 60); ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(28,42,48,0.14)'; ctx.shadowBlur = 24; rrect(ctx, x, y, 400, 300, 20); ctx.fill(); ctx.shadowColor = 'transparent';
      text(ctx, `0${i + 1}`, x + 30, y + 58, fM(30, 700), ACC); ic(x + 320, y + 70); wrap(ctx, s, fS(32, 700), 340).forEach((l, j) => text(ctx, l, x + 30, y + 170 + j * 42, fS(32, 700), D.fg)); ctx.restore(); });
    ctx.restore();
  });
}
// thumbnail hero: tsunami flooding Banda Aceh from low over the sea
function sHero(ctx, ts) { const k = Math.round(ts - 1000); sea(0.5); S.water.material.color.set(0x3d7f98); S.waterT(60, 2); S.ovl.value = ARR.tex; S.ovT.value = 0.55;
  const C = [[[95.325, 5.60, 0.5], [95.315, 5.555, 0]], [[95.35, 5.655, 1.6], [95.315, 5.55, 0]], [[95.29, 5.595, 0.6], [95.32, 5.555, 0]]][k];
  geoCam(0, 0, 1, C[0], C[1], C[0], C[1]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B02-09', title: 'Siklus Manajemen Bencana', sub: 'prabencana · tanggap darurat · pascabencana · BNPB', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 4: Manajemen', next: 'B02-10 · Sistem Peringatan Dini',
  gl: (t) => ['hook', 'mitig'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['uu', 3], ['prb', 6], ['siklus', 9], ['pra', 15], ['tiga', 18], ['mitig', 22], ['tanggap', 29], ['pasca', 33], ['lembaga', 38], ['sendai', 42], ['soal', 48], ['jebakan', 52], ['ringkas', 57], ['outro', 59]],
  TERMS: [['Pengurangan risiko bencana', 'disaster risk reduction', '', 6], ['Siklus manajemen bencana', 'disaster management cycle', '', 9], ['Mitigasi', 'mitigation', '', 19], ['Kesiapsiagaan', 'preparedness', '', 20], ['Peringatan dini', 'early warning', '', 21], ['Mitigasi struktural', 'structural mitigation', '', 23], ['Mitigasi nonstruktural', 'non-structural mitigation', '', 25], ['Kajian cepat', 'rapid assessment', '', 30], ['Rehabilitasi', 'rehabilitation', '', 34], ['Rekonstruksi', 'reconstruction', '', 36], ['Kerangka Sendai', 'Sendai Framework', '', 42]],
  soal: {
    q: 'Setelah gempa, pemerintah membangun kembali jembatan dan gedung sekolah secara permanen dengan struktur tahan gempa. Kegiatan ini termasuk tahap …',
    opts: ['mitigasi', 'kesiapsiagaan', 'rehabilitasi', 'rekonstruksi', 'tanggap darurat'], ans: 3, optFs: 34,
    ansT: () => tw('jawabannya', u(51) - 0.3),
    steps: () => [[u(49), 'dibangun kembali secara permanen', 1, 34], [tw('lebih', u(49)), '→ lebih baik & tahan gempa', 1, 32], [u(50), '= rekonstruksi', 0, 44]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(53), 'Rehabilitasi = rekonstruksi', 'Rehab memulihkan fungsi, rekon membangun permanen', u(54)], [u(55), 'Mitigasi = kesiapsiagaan', 'Tanggul & peta = mitigasi; simulasi & tas siaga = siaga', u(56)]] },
  ringkas: { items: () => [[tw('siklus', u(58)), 'Siklus: prabencana → tanggap darurat → pascabencana'], [tw('mitigasi', u(58)), 'Mitigasi struktural (dibangun) & nonstruktural (aturan)'], [tw('pascabencana', u(58), 1), 'Pascabencana = rehabilitasi + rekonstruksi'], [tw('bnpb', u(58)), 'BNPB di pusat, BPBD di daerah']] },
  scenes: { hero: sHero, hook: sHook, uu: sUU, prb: sPRB, siklus: sSiklus, pra: sPra, tiga: sTiga, mitig: sMitig, tanggap: sTanggap, pasca: sPasca, lembaga: sLembaga, sendai: sSendai },
  async init() { await G3.initGL({ exposure: 0.78 }); const Ed = await EA.loadEarth('aceh'); for (let i = 0; i < Ed.dem.length; i++) if (Ed.dem[i] < 1.5) Ed.dem[i] = -3; topo(Ed.dem, Ed.meta.n);
    S = EA.earthSet(Ed, { exag: EX, sunEl: 34, sunAz: 120, sea: 0, fogNear: 8, fogFar: 36 }); EA.waterTex(S, 60); ARR = EA.arrival(S, Ed.dem, Ed.meta.n, 9); build();
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat();
    const w = await fetch('assets/world110.json').then((r) => r.json()); WORLD = Array.isArray(w) ? w : Object.values(w).flat(); },
});
