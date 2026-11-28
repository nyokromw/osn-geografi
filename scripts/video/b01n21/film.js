// B01-21 · Siklon Tropis dan Cuaca Ekstrem · OSNGEO.id — pure function of time (seconds).
import * as M from './lib/motion.js';
import { C, fD, fU, tw, U_, sp, ap, poly, circle, card, arrowLine, pill, cloud, sun, rain } from './lib/common.js';
import { run, SC, scene } from './lib/kit.js';
import { tag, bigNum, drop, thermo } from './lib/gumpal.js';
import * as G from './lib/geo.js';
const { W, H, E, lerp, clamp, SPRING, text, rrect, hash01, mix } = M;
const DUR = 216.3;
const u = (i) => U_(i).v0;
let W110 = null, IND = null, GLB = null;
const show_ = (ctx, t, a, b, fn) => { const k = ap(t, a, 0.4) * (1 - ap(t, b - 0.3, 0.3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; fn(k); ctx.restore(); };

function stars(ctx, n = 90) { for (let i = 0; i < n; i++) { circle(ctx, hash01(i, 1) * W, hash01(i, 2) * H, 1 + hash01(i, 3) * 1.6); ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * hash01(i, 4)})`; ctx.fill(); } }
// spiral cloud system; dir +1 = counter-clockwise (BBU), -1 = clockwise (BBS)
function hurricane(ctx, x, y, r, t, dir, a = 1, eyeCol = '#5a7fa0') {
  if (a <= 0 || r <= 2) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(-dir * t * 1.2);
  for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const f = i / 40, ang = k * Math.PI / 2 + dir * -f * 3.2, rr = r * (0.15 + 0.85 * f); const px = Math.cos(ang) * rr, py = Math.sin(ang) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.stroke(); }
  circle(ctx, 0, 0, r * 0.24); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(); circle(ctx, 0, 0, r * 0.08); ctx.fillStyle = eyeCol; ctx.fill();
  ctx.restore();
}
function rotArrow(ctx, x, y, r, dir, col, t) { const a0 = t * 2 * dir; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + dir * 4.5, dir < 0); ctx.stroke(); const ae = a0 + dir * 4.5; const ex = x + Math.cos(ae) * r, ey = y + Math.sin(ae) * r; arrowLine(ctx, ex - Math.sin(ae) * -dir * 2, ey + Math.cos(ae) * -dir * 2, ex - Math.sin(ae) * dir * 0.1 + Math.cos(ae + dir * Math.PI / 2) * 18, ey + Math.sin(ae + dir * Math.PI / 2) * 18, col, 6, 20); }
function lamp(ctx, x, y, on, label, sub) { circle(ctx, x, y, 54); ctx.fillStyle = on > 0 ? mix('#3a4a44', C.amber, on) : '#3a4a44'; ctx.fill(); if (on > 0) { const g = ctx.createRadialGradient(x, y, 40, x, y, 120); g.addColorStop(0, `rgba(242,177,58,${0.45 * on})`); g.addColorStop(1, 'rgba(242,177,58,0)'); ctx.fillStyle = g; circle(ctx, x, y, 120); ctx.fill(); } text(ctx, label, x, y + 120, fU(34, 800), C.cream, 'center'); if (sub) text(ctx, sub, x, y + 162, fU(26, 600), '#b9cbc4', 'center'); }

// ---------------------------------------------------------------- hook: Seroja on the globe
function sHook(ctx, t) {
  scene(ctx, t, 'hook', '#0f2233', () => {
    stars(ctx);
    const k = ap(t, 0.2, 3, E.inOutCubic); const lon0 = lerp(80, 122, k) + Math.sin(t * 0.2) * 2, lat0 = lerp(10, -6, k);
    const g = G.globeProj(lon0, lat0, lerp(380, 520, k), W / 2, 600); G.drawGlobe(ctx, GLB, g);
    ctx.save(); circle(ctx, g.cx, g.cy, g.R); ctx.clip();
    const p = g(123.2, -10.4); if (p) hurricane(ctx, p[0], p[1], lerp(60, 120, k), t, -1, ap(t, u(0), 1));
    ctx.restore();
    show_(ctx, t, u(0) + 0.8, 1e9, () => { if (p) { rotArrow(ctx, p[0], p[1], 170, 1, C.amber, t); pill(ctx, 'Siklon Seroja · April 2021 · NTT', p[0], p[1] + 230, fU(30, 800), C.clay, C.cream, 18, 54, 'center'); } });
    show_(ctx, t, u(1), u(2), () => { ['banjir bandang', 'longsor', 'angin kencang'].forEach((s, i) => pill(ctx, s, 400 + i * 560, 150, fU(32, 800), C.forest, C.cream, 20, 58, 'center')); });
    show_(ctx, t, u(2), u(3), () => text(ctx, 'Indonesia aman dari siklon?', W / 2, 160, fD(76), C.cream, 'center'));
    show_(ctx, t, u(3), 1e9, () => text(ctx, 'kapan siklon mengenai Indonesia?', W / 2, 160, fD(76), C.amber, 'center'));
  });
}
// ---------------------------------------------------------------- heat engine cross-section
function sMesin(ctx, t) {
  scene(ctx, t, 'mesin', '#16303f', () => {
    const sea = 820; const g = ctx.createLinearGradient(0, sea, 0, H); g.addColorStop(0, '#e98a4a'); g.addColorStop(1, '#8a3b26'); ctx.fillStyle = g; ctx.fillRect(0, sea, W, H - sea);
    for (let r = 0; r < 2; r++) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = sea + 10 + r * 30 + Math.sin(x / 60 + t * 2 + r) * 5; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    show_(ctx, t, u(5), 1e9, () => text(ctx, 'laut hangat = bahan bakar', 1600, sea + 120, fU(34, 800), C.cream, 'center'));
    // vapour rising
    const v = ap(t, u(5), 1); for (let i = 0; i < 40 * v; i++) { const ph = (t * 0.35 + hash01(i, 2)) % 1; const x = 760 + (hash01(i, 3) - 0.5) * 500 * (1 - ph * 0.6), y = sea - ph * 420; circle(ctx, x, y, 5); ctx.fillStyle = `rgba(220,240,255,${0.7 * (1 - ph)})`; ctx.fill(); }
    // cloud tower
    const tw_ = ap(t, u(6), 3, E.outCubic); if (tw_ > 0) { for (let i = 0; i < 9; i++) { const f = i / 8; if (f > tw_) break; const y = 690 - f * 360, w = 1.6 + f * 0.6 + (f > 0.85 ? 1.2 : 0); cloud(ctx, 760, y, w, mix('#ffffff', '#c3ccd4', f), 'rgba(0,0,0,0)'); } }
    show_(ctx, t, u(6) + 1, 1e9, () => { for (let i = 0; i < 8; i++) { const ph = (t * 0.8 + i / 8) % 1; const x = 760 + Math.cos(i * 1.7) * 140, y = 480 - ph * 260; ctx.fillStyle = `rgba(242,177,58,${1 - ph})`; poly(ctx, [[x, y - 14], [x + 8, y], [x, y + 14], [x - 8, y]]); ctx.fill(); } pill(ctx, 'panas laten dilepas', 1180, 430, fU(32, 800), C.amber, C.ink, 18, 56, 'center'); });
    show_(ctx, t, u(7), 1e9, () => { for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; arrowLine(ctx, 760, 760 - ph * 500, 760, 700 - ph * 500, C.cream, 10, 30); } pill(ctx, 'udara naik makin cepat', 1180, 520, fU(30, 800), C.forest, C.cream, 18, 54, 'center'); });
    show_(ctx, t, u(8), 1e9, () => { for (let i = 0; i < 6; i++) { const ph = (t * 0.5 + i / 6) % 1; const side = i % 2 ? 1 : -1; const x = 760 + side * lerp(820, 140, ph); arrowLine(ctx, x + side * 50, sea - 40, x - side * 10, sea - 40 - ph * 20, '#9fd4f5', 8, 24); } pill(ctx, 'udara permukaan tersedot masuk → berputar', 760, sea - 120, fU(30, 800), '#9fd4f5', C.ink, 18, 54, 'center'); });
    show_(ctx, t, u(4), 1e9, () => tag(ctx, 1450, 150, 'siklon = mesin raksasa', 'tropical cyclone', 1, C.clay));
  });
}
// ---------------------------------------------------------------- four conditions
function sSyarat(ctx, t) {
  scene(ctx, t, 'syarat', '#16303f', () => {
    const L = [[u(10), 'min. 26,5 °C', 'suhu permukaan laut'], [u(11), 'Coriolis cukup', 'lintang > 5°'], [u(13), 'wind shear rendah', 'low wind shear'], [u(14), 'lembap + gangguan', 'kumpulan awan awal']];
    L.forEach(([t0, a, b], i) => lamp(ctx, 300 + i * 440, 330, ap(t, t0, 0.6), a, b));
    // detail panel per condition
    const y0 = 600;
    show_(ctx, t, u(10), u(11), () => { thermo(ctx, W / 2, y0 + 330, 260, 0.8, C.clay, '26,5 °C'); });
    show_(ctx, t, u(12), u(13), () => { const g = G.globeProj(110, 0, 170, W / 2, y0 + 170); G.drawGlobe(ctx, GLB, g); ctx.save(); circle(ctx, g.cx, g.cy, g.R); ctx.clip(); ctx.fillStyle = 'rgba(242,177,58,0.55)'; ctx.beginPath(); for (let lo = 22; lo <= 198; lo += 4) { const p = g(lo, 5); if (p) ctx.lineTo(p[0], p[1]); } for (let lo = 198; lo >= 22; lo -= 4) { const p = g(lo, -5); if (p) ctx.lineTo(p[0], p[1]); } ctx.closePath(); ctx.fill(); ctx.restore(); pill(ctx, '0°–5°: Coriolis nol, siklon hampir tidak terbentuk', W / 2, y0 + 380, fU(28, 800), C.amber, C.ink, 18, 52, 'center'); });
    show_(ctx, t, u(13), u(14), () => { // tower intact vs sheared
      for (let s = 0; s < 2; s++) { const x = 660 + s * 600; for (let i = 0; i < 6; i++) { const f = i / 5; cloud(ctx, x + (s ? f * f * 260 : 0), y0 + 300 - f * 260, 1.0 + f * 0.4, '#e6ecf0', 'rgba(0,0,0,0)'); } if (s) for (let i = 0; i < 3; i++) arrowLine(ctx, x - 150, y0 + 60 + i * 50, x + 150, y0 + 60 + i * 50, C.clay, 6, 18); text(ctx, s ? 'shear kuat: menara terpotong' : 'shear rendah: menara utuh', x + (s ? 120 : 0), y0 + 400, fU(26, 800), s ? C.clay : C.amber, 'center'); }
    });
    show_(ctx, t, u(14), 1e9, () => { cloud(ctx, 760, y0 + 200, 1.3, '#dfe6ea', 'rgba(0,0,0,0)'); cloud(ctx, 960, y0 + 160, 1.6, '#dfe6ea', 'rgba(0,0,0,0)'); cloud(ctx, 1160, y0 + 210, 1.2, '#dfe6ea', 'rgba(0,0,0,0)'); text(ctx, 'gangguan awal: kumpulan awan', W / 2, y0 + 380, fU(30, 800), C.cream, 'center'); });
    show_(ctx, t, u(9), u(10), () => text(ctx, 'mesin hanya menyala kalau syaratnya lengkap', W / 2, 800, fD(64), C.cream, 'center'));
  });
}
// ---------------------------------------------------------------- structure
function sStruktur(ctx, t) {
  scene(ctx, t, 'struktur', '#0f2233', () => {
    stars(ctx, 60);
    const cx = 760, cy = 560, R = 380;
    const g = ctx.createRadialGradient(cx, cy, 30, cx, cy, R * 1.2); g.addColorStop(0, '#2e5a7a'); g.addColorStop(1, 'rgba(15,34,51,0)'); ctx.fillStyle = g; circle(ctx, cx, cy, R * 1.2); ctx.fill();
    hurricane(ctx, cx, cy, R, t * 0.5, 1, ap(t, u(15), 1), '#6fa8d0');
    show_(ctx, t, u(16), 1e9, () => { circle(ctx, cx, cy, R * 0.09); ctx.fillStyle = '#9fd0ee'; ctx.fill(); arrowLine(ctx, 1300, 300, cx + 30, cy - 20, C.amber, 6, 22); pill(ctx, 'mata · eye: tenang & cerah', 1460, 280, fU(30, 800), C.amber, C.ink, 18, 54, 'center'); for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; arrowLine(ctx, cx + 60 + i * 0, cy - 120 + ph * 60, cx + 60, cy - 80 + ph * 60, '#bfe3f7', 4, 12); } });
    show_(ctx, t, u(17), 1e9, () => { ctx.strokeStyle = C.clay; ctx.lineWidth = 10; ctx.setLineDash([24, 14]); ctx.lineDashOffset = -t * 60; circle(ctx, cx, cy, R * 0.3); ctx.stroke(); ctx.setLineDash([]); arrowLine(ctx, 1300, 520, cx + R * 0.3 + 10, cy, C.clay, 6, 22); pill(ctx, 'dinding mata · eyewall: terkuat', 1480, 520, fU(30, 800), C.clay, C.cream, 18, 54, 'center'); });
    show_(ctx, t, u(18), 1e9, () => { arrowLine(ctx, 1300, 760, cx + R * 0.75, cy + R * 0.45, '#cfe3ef', 6, 22); pill(ctx, 'pita hujan · rainbands', 1470, 760, fU(30, 800), '#cfe3ef', C.ink, 18, 54, 'center'); });
    show_(ctx, t, u(19), 1e9, () => { hurricane(ctx, 1380, 950, 60, t, 1); rotArrow(ctx, 1380, 950, 90, -1, C.amber, t); text(ctx, 'BBU', 1380, 1068, fU(26, 800), C.amber, 'center'); hurricane(ctx, 1700, 950, 60, t, -1); rotArrow(ctx, 1700, 950, 90, 1, C.clay, t); text(ctx, 'BBS', 1700, 1068, fU(26, 800), C.clay, 'center'); });
  });
}
// ---------------------------------------------------------------- names + Saffir-Simpson + landfall
function sNama(ctx, t) {
  scene(ctx, t, 'nama', '#cfe3ef', () => {
    const land = t >= u(25) - 0.2;
    if (!land) {
      const pr = G.mapProj({ x: 0, y: 60, w: W, h: H }, [-180, 180, -50, 78]); G.drawMap(ctx, W110, pr, { t, depth: 5 });
      const B = [[u(21), 'hurricane', [[-60, 20], [-115, 15]], 1], [u(22), 'typhoon (topan)', [[140, 18]], 1], [u(23), 'cyclone', [[85, 15], [70, -16], [170, -18]], 0]];
      B.forEach(([t0, n, pts, nh]) => show_(ctx, t, t0, 1e9, () => { pts.forEach(([lo, la]) => { const p = pr(lo, la); hurricane(ctx, p[0], p[1], 46, t, la > 0 ? 1 : -1); }); const p = pr(pts[0][0], pts[0][1]); pill(ctx, n, p[0], p[1] - 80, fU(32, 800), C.forest, C.cream, 18, 56, 'center'); }));
      show_(ctx, t, u(24), 1e9, () => { rrect(ctx, 560, 840, 800, 200, 24); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill(); text(ctx, 'skala Saffir-Simpson', 960, 885, fU(30, 800), C.ink, 'center'); for (let i = 0; i < 5; i++) { const k = ap(t, u(24) + 0.6 + i * 0.25, 0.4); const h = 30 + i * 18; ctx.fillStyle = mix('#f2c94c', '#b3261e', i / 4); ctx.fillRect(650 + i * 130, 1020 - h * k, 100, h * k); text(ctx, `${i + 1}`, 700 + i * 130, 1015 - h * k - 8, fU(26, 800), C.ink, 'center'); } });
    } else {
      const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, [100, 150, 5, 5 + 50 * H / W]); G.drawMap(ctx, W110, pr, { t, depth: 6 });
      const k = ap(t, u(25), 4, E.inOutSine); const p = pr(lerp(138, 121, k), lerp(16, 16.5, k)); const r = lerp(120, 30, clamp((k - 0.5) * 2));
      hurricane(ctx, p[0], p[1], r, t, 1, 1 - clamp((k - 0.85) * 6));
      pill(ctx, 'masuk daratan: bahan bakar terputus, melemah', W / 2, 1000, fU(32, 800), C.forest, C.cream, 20, 58, 'center');
    }
  });
}
// ---------------------------------------------------------------- Indonesia
function sIndo(ctx, t) {
  scene(ctx, t, 'indo', '#cfe3ef', () => {
    const ext = [94, 142, -22, -22 + 48 * H / W]; const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, ext);
    G.drawMap(ctx, IND, pr, { t, depth: 8 });
    const band = (la0, la1, col, k) => { if (k <= 0) return; const a = pr(94, la1), b = pr(142, la0); ctx.fillStyle = col.replace('A', String(0.35 * k)); ctx.fillRect(0, a[1], W, b[1] - a[1]); };
    band(-5, 5, 'rgba(242,177,58,A)', ap(t, u(27), 1));
    show_(ctx, t, u(28), 1e9, () => { const p = pr(100, 1.5); pill(ctx, '±5° dari khatulistiwa: siklon jarang', p[0] + 260, p[1], fU(28, 800), C.amber, C.ink, 18, 52, 'center'); });
    band(-14, -8, 'rgba(224,96,58,A)', ap(t, u(29), 1));
    show_(ctx, t, u(29), 1e9, () => { const p = pr(98, -13); pill(ctx, '±10° LS: masih bisa terkena', p[0] + 140, p[1], fU(28, 800), C.clay, C.cream, 18, 52, 'center'); });
    // Seroja track
    const sk = ap(t, u(30), 3, E.linear); if (sk > 0) { const TR = [[124.5, -8.6], [123.6, -9.6], [123.0, -10.6], [121.5, -12.3], [119, -14.5], [116, -16.8]]; const pts = TR.map(([a, b]) => pr(a, b)); ctx.strokeStyle = C.clayD; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.beginPath(); const n = Math.max(1, Math.floor(sk * (pts.length - 1))); for (let i = 0; i <= n; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.setLineDash([]); const i = Math.min(pts.length - 2, Math.floor(sk * (pts.length - 1))), f = sk * (pts.length - 1) - i; const q = [lerp(pts[i][0], pts[i + 1][0], Math.min(1, f)), lerp(pts[i][1], pts[i + 1][1], Math.min(1, f))]; hurricane(ctx, q[0], q[1], 56, t, -1); const L = pr(126.5, -10.4); pill(ctx, 'Seroja 2021: Laut Sawu → NTT', L[0] + 120, L[1] + 20, fU(26, 800), C.clayD, C.cream, 16, 48, 'center'); }
    show_(ctx, t, u(31), 1e9, () => { const p = pr(110.4, -9.2); hurricane(ctx, p[0], p[1] + 30, 46, t, -1); pill(ctx, 'Cempaka 2017: banjir Pacitan & Yogyakarta', p[0] + 200, p[1] + 120, fU(24, 800), C.clayD, C.cream, 14, 44, 'center'); });
    // ekor siklon
    show_(ctx, t, u(33), 1e9, () => { const p = pr(100, -18.5); hurricane(ctx, p[0], p[1], 70, t, -1); for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i / 4) % 1; const a = pr(lerp(101, 106, ph), lerp(-17, -9, ph)), b = pr(lerp(101, 106, ph) + 0.8, lerp(-17, -9, ph) + 1.2); ctx.globalAlpha = Math.sin(ph * Math.PI); arrowLine(ctx, a[0], a[1], b[0], b[1], C.blue, 8, 24); ctx.globalAlpha = 1; } const s = pr(106, -6.5); cloud(ctx, s[0], s[1] - 30, 1.0, '#c3ccd4'); rain(ctx, s[0], s[1], 90, t, 6); });
    show_(ctx, t, u(34), 1e9, () => tag(ctx, W / 2, 120, 'ekor siklon', 'dampak tidak langsung: hujan lebat, angin, gelombang tinggi', 1, C.blue));
    show_(ctx, t, u(35), 1e9, () => { rrect(ctx, 1460, 640, 420, 330, 24); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill(); cloud(ctx, 1670, 720, 1.2, '#8f9aa3'); ctx.fillStyle = 'rgba(80,90,100,0.75)'; const sw = Math.sin(t * 3) * 10; poly(ctx, [[1620, 760], [1720, 760], [1680 + sw, 860], [1672 + sw, 900], [1664 + sw, 860]]); ctx.fill(); for (let i = 0; i < 6; i++) { const ph = (t * 0.9 + i / 6) % 1; circle(ctx, 1560 + i * 15, 760 + ph * 140, 6); ctx.fillStyle = '#eaf6ff'; ctx.fill(); } text(ctx, 'puting beliung · hujan es', 1670, 945, fU(26, 800), C.ink, 'center'); });
    show_(ctx, t, u(26), u(27), () => text(ctx, 'sekarang Indonesia', W / 2, 140, fD(72), C.forest, 'center'));
  });
}

run({
  DUR, no: 21, code: 'B01-21', chip: 'BAB 1 · IKLIM · OSN GEOGRAFI 2027', title: 'Siklon Tropis dan Cuaca Ekstrem', sub: 'syarat siklon, strukturnya, dan dampaknya bagi Indonesia',
  lt: 'OSNGEO.id  ·  Bab 1 Iklim  ·  Tahap 5: Interaksi Laut–Atmosfer', next: 'B01-22 · Efek Rumah Kaca dan Pemanasan Global',
  badge: true, noCaps: true, cam: true,
  SCN: [['hook', 0], ['mesin', 4], ['syarat', 9], ['struktur', 15], ['nama', 20], ['indo', 26], ['soal', 36], ['jebakan', 40], ['ringkas', 44], ['outro', 47]],
  TERMS: [
    ['Siklon tropis', 'tropical cyclone', '', 4], ['Panas laten', 'latent heat', '', 6], ['Wind shear rendah', 'low wind shear', '', 13],
    ['Mata siklon', 'eye', '', 16], ['Dinding mata', 'eyewall', '', 17], ['Pita hujan', 'rainbands', '', 18], ['Skala Saffir-Simpson', 'Saffir-Simpson scale', '', 24],
  ],
  hook: { cards: [], punch: [3, ''] },
  soal: {
    q: 'Di antara kota berikut, kota yang paling kecil kemungkinannya dilintasi pusat siklon tropis secara langsung adalah …',
    opts: ['Kupang', 'Darwin', 'Manila', 'Pontianak', 'Pacitan'], ans: 3, optFs: 34,
    ansT: () => tw('jawabannya', u(39) - 0.3),
    steps: () => [[u(37), 'siklon perlu Coriolis', C.cream, 40], [tw('lima', u(37)), '> 5° dari khatulistiwa', C.amber, 44], [u(38), 'Pontianak: tepat 0°', C.cream, 40], [tw('kecil', u(38)), 'paling jarang dilintasi', C.amber, 44]],
  },
  jebakan: {
    title: 'Dua jebakan',
    items: () => [[u(41), 'Siklon lahir di khatulistiwa (laut terhangat)', 'Coriolis di khatulistiwa nol: tak bisa berputar', tw('Coriolis', u(41))],
      [u(42), 'Mata siklon = bagian paling ganas', 'Mata tenang; terkuat di dinding mata', u(43)]],
  },
  ringkas: {
    items: () => [[u(45), 'Mesin panas: laut hangat, Coriolis, shear rendah'], [u(46), 'Jarang dilintasi langsung, kecuali selatan (NTT)'], [tw('tidak', u(46)), 'Sering kena dampak tidak langsung (ekor siklon)']],
  },
  scenes: { hook: sHook, mesin: sMesin, syarat: sSyarat, struktur: sStruktur, nama: sNama, indo: sIndo },
  async init() {
    W110 = await fetch('assets/world110.json').then((r) => r.json()); GLB = W110.filter((r) => Math.max(...r.map((q) => q[1])) > -60);
    const W50 = await fetch('assets/world50.json').then((r) => r.json());
    IND = G.subset(W50, [90, 146, -26, 12]);
  },
});
