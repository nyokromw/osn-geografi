// B02-11 · Pemetaan Risiko dengan SIG · OSNGEO.id — Bab 2 dynamic (kit4): real Banjarnegara DEM, 3-D layer stack, live GIS operations.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as I from './lib/icons.js';
import { tw, U_, wrap } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, label, callout, leader, headline, cap, cam2, flow, drawOn, pop, tag, topo } from './lib/kit4.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 310.9;
const ACC = '#6A55C9';
const CL = ['#2E8A5C', '#9BC46A', '#F2C94C', '#EE8A23', '#D6302A']; // score 1..5
const CLS = ['#2E8A5C', '#F2C94C', '#D6302A']; // rendah, sedang, tinggi
const EX = 1.4;
let S = null, ED = null, LAY = [], TEX_RISK = null, HILL = null, RIVER = null, N = 128, SC5 = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));

// ---------------------------------------------------------------- data: real slope + illustrative rain/soil, weighted overlay
function rasters() {
  const n = ED.meta.n, dem = ED.dem, kx = ED.meta.kmx * 1000 / (n - 1), ky = ED.meta.kmy * 1000 / (n - 1); const st = (n - 1) / (N - 1);
  const g = (i, j) => dem[Math.min(n - 1, Math.max(0, Math.round(j * st))) * n + Math.min(n - 1, Math.max(0, Math.round(i * st)))];
  const slope = [], rain = [], soil = [], risk = []; const seeds = []; for (let k = 0; k < 14; k++) seeds.push([hash01(k, 3) * N, hash01(k, 4) * N, 1 + Math.floor(hash01(k, 5) * 5)]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dzx = (g(i + 1, j) - g(i - 1, j)) / (2 * kx * st), dzy = (g(i, j + 1) - g(i, j - 1)) / (2 * ky * st); const deg = Math.atan(Math.hypot(dzx, dzy)) * 180 / Math.PI;
    const s = deg < 8 ? 1 : deg < 15 ? 2 : deg < 25 ? 3 : deg < 40 ? 4 : 5; slope.push(s);
    const r = 1 + Math.min(4, Math.floor((g(i, j) - 230) / 1930 * 3.2 + (1 - j / N) * 1.6 + Math.sin(i * 0.08 + j * 0.05) * 0.5)); rain.push(Math.max(1, r));
    let best = 1e9, sv = 1; for (const [x, y, v] of seeds) { const d = (x - i) ** 2 + (y - j) ** 2; if (d < best) { best = d; sv = v; } } soil.push(sv);
    const v = 0.4 * rain[rain.length - 1] + 0.35 * s + 0.25 * sv; risk.push(v < 2.33 ? 0 : v < 3.67 ? 1 : 2); }
  SC5 = { slope, rain, soil, risk };
}
function rasterCanvas(arr, cols, { grid = false, alpha = 1 } = {}) { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const cs = 512 / N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { x.fillStyle = cols[arr[j * N + i] - (cols.length === 3 ? 0 : 1)]; x.globalAlpha = alpha; x.fillRect(i * cs, j * cs, cs + 0.5, cs + 0.5); }
  if (grid) { x.globalAlpha = 0.25; x.strokeStyle = '#ffffff'; x.lineWidth = 1; for (let k = 0; k <= N; k += 4) { x.beginPath(); x.moveTo(k * cs, 0); x.lineTo(k * cs, 512); x.moveTo(0, k * cs); x.lineTo(512, k * cs); x.stroke(); } } return c; }
function build() {
  rasters();
  const mk = (arr, cols) => { const t = new THREE.CanvasTexture(rasterCanvas(arr, cols)); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const L = [['CURAH HUJAN', 'rainfall', mk(SC5.rain, ['#E3EEF7', '#B5D3EA', '#7FB2DA', '#3F82BF', '#1C4F8E'])], ['KEMIRINGAN LERENG', 'slope · dari DEM nyata', mk(SC5.slope, CL)], ['JENIS TANAH', 'soil', mk(SC5.soil, ['#E9DCC0', '#D4B483', '#B98B54', '#8E6239', '#5E3F25'])], ['PENGGUNAAN LAHAN', 'land use · Sentinel-2', ED.tex]];
  L.forEach(([a, b, tex], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(S.KX, S.KY), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 10 + i; S.scene.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(S.KX, S.KY)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); e.rotation.x = -Math.PI / 2; S.scene.add(e); LAY.push({ m, e, a, b }); });
  TEX_RISK = new THREE.CanvasTexture(rasterCanvas(SC5.risk, CLS, { alpha: 0.62 })); TEX_RISK.colorSpace = THREE.SRGBColorSpace;
  // 2-D hillshade base map for the flat scenes (real relief) + a real valley line for the river
  const n = ED.meta.n, hs = document.createElement('canvas'); hs.width = hs.height = 512; const x = hs.getContext('2d'); const im = x.createImageData(512, 512);
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const a = ED.dem[j * n + i], dx = ED.dem[j * n + Math.min(n - 1, i + 1)] - a, dy = ED.dem[Math.min(n - 1, j + 1) * n + i] - a; const sh = clamp(0.62 + (-dx * 0.7 - dy * 0.7) / 40, 0.25, 1); const e = (a - 230) / 1930;
    const base = [lerp(222, 188, e), lerp(228, 196, e), lerp(206, 170, e)]; const k = (j * 512 + i) * 4; im.data[k] = base[0] * sh; im.data[k + 1] = base[1] * sh; im.data[k + 2] = base[2] * sh; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); HILL = hs;
  const [lo0, lo1, la0, la1] = ED.meta.bbox; const p = EA.valley(S, [[109.625, -7.215], [109.66, -7.25], [109.70, -7.27], [109.74, -7.31], [109.795, -7.345]], 0.0005, 0.006); RIVER = p.map(([lo, la]) => [(lo - lo0) / (lo1 - lo0), (la1 - la) / (la1 - la0)]).filter(([a, b]) => a > 0 && a < 1 && b > 0 && b < 1);
}
// layer stack: lift 0..1 per layer, spread gap (km units)
function stack(t, lifts, { gap = 2.6, base = 0.8, op = 0.92 } = {}) { const top = (ED.meta.max / 1000) * EX;
  LAY.forEach(({ m, e }, i) => { const k = lifts[i] || 0; m.visible = k > 0.001; m.material.opacity = op * clamp(k * 1.6); e.material.opacity = 0.9 * clamp(k * 1.6); m.position.y = e.position.y = top + base + (LAY.length - 1 - i) * gap * k + (1 - k) * -0.5; }); }
// ---------------------------------------------------------------- 3-D
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1];
    const lifts = LAY.map((_, i) => E.outCubic(clamp((t - tw(['hujan', 'kemiringan', 'tanah', 'penggunaan'][i], u(1)) + 0.1) / 1.2)) * (1 - E.inOutCubic(clamp((t - u(3) - 0.5) / 2.2))));
    stack(t, lifts); S.ovl.value = TEX_RISK; S.ovA.value = E.inOutCubic(clamp((t - u(3) - 2.2) / 1.2));
    EA.orbit(S, 109.71, -7.28, 2.5, lerp(42, 34, ease(clamp((t - a) / (b - a)))), lerp(-150, -105, ease(clamp((t - a) / (b - a)))), lerp(22, 30, ease(clamp((t - a) / (b - a)))));
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, u(0), 'KABUPATEN BANJARNEGARA · JAWA TENGAH', 'Desa mana paling rawan longsor?');
    LAY.forEach(({ m, a: A, b: B }, i) => { const k = lifts[i]; if (k < 0.3) return; const v = new THREE.Vector3(-S.KX / 2, m.position.y, -S.KY / 2); const [x, y] = EA.screen(S, v); ctx.save(); ctx.globalAlpha *= clamp((k - 0.3) / 0.4); tag(ctx, A, x - 20, y, ['#3F82BF', '#D6302A', '#8E6239', '#2E8A5C'][i], { size: 20, align: 'right' }); ctx.restore(); });
    show(ctx, t, u(2), u(3) + 0.5, () => { panel(ctx, W / 2 - 330, 930, 660, 90, { acc: ACC }); text(ctx, 'tiap peta hanya menjawab sebagian', W / 2, 988, fS(32, 700), D.fg, 'center'); });
    show(ctx, t, u(3) + 2.6, 1e9, () => { panel(ctx, W - 470, 250, 406, 190, { acc: ACC }); text(ctx, 'PETA RAWAN LONGSOR', W - 440, 296, fM(20, 700), ACC); ['rendah', 'sedang', 'tinggi'].forEach((s, i) => { ctx.fillStyle = CLS[i]; rrect(ctx, W - 440, 320 + i * 38, 36, 26, 5); ctx.fill(); text(ctx, s, W - 390, 341 + i * 38, fS(24, 600), D.fg); }); });
    show(ctx, t, u(4), 1e9, () => { panel(ctx, W / 2 - 360, 930, 720, 90, { acc: ACC }); text(ctx, 'Sistem Informasi Geografis', W / 2, 988, fS(36, 700), D.fg, 'center'); });
    show(ctx, t, a + 1, 1e9, () => text(ctx, 'DEM & citra Sentinel-2 nyata · lereng dihitung dari DEM · hujan & tanah ilustrasi', 64, H - 30, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
function sHasil(ctx, t) {
  scene(ctx, t, 'hasil', () => { const a = SC.hasil[0], b = SC.hasil[1]; stack(t, [0, 0, 0, 0]); S.ovl.value = TEX_RISK; S.ovA.value = 1;
    EA.orbit(S, 109.71, -7.285, 0.3, lerp(19, 15, ease(clamp((t - a) / (b - a)))), lerp(-60, -20, ease(clamp((t - a) / (b - a)))), lerp(40, 30, ease(clamp((t - a) / (b - a)))));
    G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    cap(ctx, t, a + 0.2, 'HASIL PEMBOBOTAN · weighted overlay', 'Nilai → kelas kerawanan');
    show(ctx, t, a + 0.6, 1e9, () => { panel(ctx, W - 470, 250, 406, 200, { acc: ACC }); text(ctx, 'NILAI AKHIR → KELAS', W - 440, 296, fM(20, 700), ACC); [['rendah', '1 – 2,33'], ['sedang', '2,33 – 3,67'], ['tinggi', '3,67 – 5']].forEach(([s, r], i) => { ctx.fillStyle = CLS[i]; rrect(ctx, W - 440, 322 + i * 40, 36, 26, 5); ctx.fill(); text(ctx, s, W - 390, 343 + i * 40, fS(24, 700), D.fg); text(ctx, r, W - 96, 343 + i * 40, fM(20, 700), D.muted, 'right'); }); });
    const [vx, vy, ok] = scr(109.705, -7.30, 0.05); if (ok) pop(ctx, t, a + 1.2, vx, vy, () => { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(vx, vy, 12, 0, 7); ctx.fill(); ctx.strokeStyle = D.fg; ctx.lineWidth = 4; ctx.stroke(); leader(ctx, vx, vy, vx - 120, vy - 140, '#ffffff'); callout(ctx, vx - 120, vy - 150, 'DESA KITA', 'nilai 3,1', CLS[1], { align: 'right' }); });
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D on a real hillshade
const MAP = { x: 0, y: 0, w: 900, h: 800 };
function base(ctx, x, y, w, h, k = 1) { ctx.save(); ctx.globalAlpha *= k; ctx.shadowColor = 'rgba(28,42,48,0.2)'; ctx.shadowBlur = 30; rrect(ctx, x, y, w, h, 18); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent'; rrect(ctx, x, y, w, h, 18); ctx.clip(); ctx.drawImage(HILL, x, y, w, h); ctx.restore(); }
const riv = (x, y, w, h) => RIVER.map(([a, b]) => [x + a * w, y + b * h]);
function sSig(ctx, t) {
  scene(ctx, t, 'sig', () => { const a = SC.sig[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(6) - 0.2, 1500, 600, 0.75, 1.3], [u(7), 1060, 1120, 0.95], [u(8), 1960, 1120, 0.95], [u(9), 1500, 1180, 0.68, 1.3]]);
    headline(ctx, 'Sistem Informasi Geografis · SIG', 160, 150, 56, D.fg, t, a + 0.1); show(ctx, t, a + 0.6, 1e9, () => text(ctx, 'geographic information system', 160, 210, fF(36), ACC));
    const V = [['simpan', (x, y) => { ctx.fillStyle = ACC; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y - 30 + i * 28, 50, 16, 0, 0, 7); ctx.fill(); } }], ['olah', (x, y) => { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5); ctx.fillStyle = ACC; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-10, -52, 20, 22); } ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.restore(); }], ['analisis', (x, y) => { ctx.fillStyle = ACC; [30, 60, 45, 80].forEach((h, i) => ctx.fillRect(x - 50 + i * 26, y + 40 - h * (0.6 + 0.4 * Math.abs(Math.sin(t + i))), 18, h * (0.6 + 0.4 * Math.abs(Math.sin(t + i))))); }], ['tampilkan', (x, y) => I.doc(ctx, x, y, 110, ACC, { map: true })]];
    V.forEach(([s, ic], i) => pop(ctx, t, tw(s === 'simpan' ? 'menyimpan' : s === 'olah' ? 'mengolah' : s === 'analisis' ? 'menganalisis' : 'menampilkan', u(5)), 300 + i * 420, 480, () => { const x = 300 + i * 420; ctx.fillStyle = '#fff'; rrect(ctx, x - 150, 340, 300, 280, 22); ctx.fill(); ic(x, 450); text(ctx, s, x, 580, fS(36, 700), D.fg, 'center'); if (i < 3) { drawOn(ctx, [[x + 160, 480], [x + 260, 480]], 1, D.dim, 4); flow(ctx, [[x + 160, 480], [x + 260, 480]], t, ACC, { n: 2, r: 6 }); } }));
    show(ctx, t, tw('lokasi', u(5)), 1e9, () => tag(ctx, 'data yang punya lokasi', 960, 720, ACC, { size: 28, align: 'center' }));
    // vector vs raster on the same real map
    const vx = 650, vy = 820, rx = 1550; const kv = pe(t, u(7), 0.6), kr = pe(t, u(8), 0.6);
    if (kv > 0) { base(ctx, vx, vy, 820, 700, kv); ctx.save(); ctx.globalAlpha *= kv; ctx.beginPath(); rrect(ctx, vx, vy, 820, 700, 18); ctx.clip();
      drawOn(ctx, riv(vx, vy, 820, 700), pe(t, tw('garis', u(7)), 1.2), '#1F7FA8', 7);
      const pk = pe(t, tw('poligon', u(7)), 1); if (pk > 0) { ctx.fillStyle = 'rgba(106,85,201,0.22)'; ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.beginPath(); [[0.55, 0.3], [0.8, 0.28], [0.86, 0.55], [0.66, 0.66], [0.5, 0.5]].forEach(([a, b], i) => i ? ctx.lineTo(vx + a * 820, vy + b * 700) : ctx.moveTo(vx + a * 820, vy + b * 700)); ctx.closePath(); ctx.globalAlpha *= pk; ctx.fill(); ctx.stroke(); }
      [[0.3, 0.3], [0.62, 0.4], [0.4, 0.75], [0.75, 0.75]].forEach(([a, b], i) => pop(ctx, t, tw('titik', u(7)) + i * 0.15, vx + a * 820, vy + b * 700, () => { ctx.fillStyle = D.ember; ctx.beginPath(); ctx.arc(vx + a * 820, vy + b * 700, 14, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); })); ctx.restore();
      ctx.save(); ctx.globalAlpha *= kv; text(ctx, 'DATA VEKTOR', vx, vy - 30, fS(40, 700), D.fg); text(ctx, 'vector · titik · garis · poligon', vx + 300, vy - 30, fF(30), ACC); ctx.restore(); }
    if (kr > 0) { ctx.save(); ctx.globalAlpha *= kr; base(ctx, rx, vy, 820, 700); const px = Math.round(lerp(4, 22, clamp((t - u(8) - 0.5) / 2))); const cs = 820 / (128 / px * 1.0); ctx.beginPath(); rrect(ctx, rx, vy, 820, 700, 18); ctx.clip();
      for (let j = 0; j < 128; j += px) for (let i = 0; i < 128; i += px) { const v = SC5.slope[j * N + i]; ctx.fillStyle = CL[v - 1]; ctx.globalAlpha = kr * 0.75; ctx.fillRect(rx + i / 128 * 820, vy + j / 128 * 700, px / 128 * 820 + 0.5, px / 128 * 700 + 0.5); }
      ctx.globalAlpha = kr * 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; for (let i = 0; i <= 128; i += px) { ctx.beginPath(); ctx.moveTo(rx + i / 128 * 820, vy); ctx.lineTo(rx + i / 128 * 820, vy + 700); ctx.stroke(); } for (let j = 0; j <= 128; j += px) { ctx.beginPath(); ctx.moveTo(rx, vy + j / 128 * 700); ctx.lineTo(rx + 820, vy + j / 128 * 700); ctx.stroke(); } ctx.restore();
      ctx.save(); ctx.globalAlpha *= kr; text(ctx, 'DATA RASTER', rx, vy - 30, fS(40, 700), D.fg); text(ctx, 'raster · sel / piksel', rx + 300, vy - 30, fF(30), ACC); ctx.restore(); }
    pop(ctx, t, u(9), 1500, 1620, () => { ctx.fillStyle = D.ember; rrect(ctx, 1150, 1560, 700, 120, 60); ctx.fill(); text(ctx, 'InaRISK · BNPB', 1500, 1610, fS(44, 700), '#fff', 'center'); text(ctx, 'peta risiko bencana seluruh daerah', 1500, 1652, fM(20, 700), '#fff', 'center'); });
    ctx.restore();
  });
}
function sBuffer(ctx, t) {
  scene(ctx, t, 'buffer', () => { const a = SC.buffer[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 560, 1.0], [u(13), 760, 600, 1.15], [tw('kawah', u(13)) - 0.3, 1200, 520, 1.15], [u(14), 960, 560, 1.0, 1.3]]);
    headline(ctx, '01 · Buffer', 160, 150, 60, D.fg, t, a + 0.1); show(ctx, t, u(12), 1e9, () => text(ctx, 'zona penyangga · jarak tertentu di sekeliling objek', 160, 210, fS(30, 500), D.muted));
    const mx = 360, my = 260, mw = 1200, mh = 760; base(ctx, mx, my, mw, mh, pe(t, a + 0.2, 0.6)); ctx.save(); rrect(ctx, mx, my, mw, mh, 18); ctx.clip();
    const R = riv(mx, my, mw, mh); const kb = clamp((t - tw('seratus', u(13))) / 1.6); if (kb > 0) { ctx.save(); ctx.strokeStyle = 'rgba(31,127,168,0.35)'; ctx.lineWidth = 70 * E.outCubic(kb); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); R.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([12, 10]); ctx.strokeStyle = '#1F7FA8'; ctx.lineWidth = 3; ctx.restore(); }
    drawOn(ctx, R, pe(t, a + 0.4, 1.5), '#1F7FA8', 7);
    const cx = mx + 0.72 * mw, cy = my + 0.34 * mh; const kc = clamp((t - tw('kawah', u(13))) / 1.6);
    pop(ctx, t, tw('kawah', u(13)) - 0.4, cx, cy, () => { ctx.fillStyle = D.ember; ctx.beginPath(); ctx.moveTo(cx - 30, cy + 20); ctx.lineTo(cx, cy - 26); ctx.lineTo(cx + 30, cy + 20); ctx.fill(); });
    if (kc > 0) { ctx.fillStyle = 'rgba(200,69,43,0.22)'; ctx.strokeStyle = D.ember; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.arc(cx, cy, 220 * E.outCubic(kc), 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); drawOn(ctx, [[cx, cy], [cx + 220 * E.outCubic(kc), cy]], 1, D.ember, 3); text(ctx, '5 km', cx + 110, cy - 14, fM(24, 700), D.ember, 'center'); }
    ctx.restore();
    show(ctx, t, tw('seratus', u(13)) + 0.6, 1e9, () => { const [x, y] = R[Math.floor(R.length * 0.35)]; leader(ctx, x, y, x - 120, y + 160, D.fg); callout(ctx, x - 120, y + 170, 'BUFFER 100 m', 'rawan banjir', '#1F7FA8', { align: 'right' }); });
    show(ctx, t, tw('kawah', u(13)) + 0.8, 1e9, () => callout(ctx, cx + 240, cy + 40, 'BUFFER 5 km', 'zona bahaya', D.ember));
    show(ctx, t, u(14), 1e9, () => { panel(ctx, 1620, 380, 280, 170, { acc: D.ember }); ctx.fillStyle = 'rgba(200,69,43,0.3)'; ctx.beginPath(); ctx.arc(1700, 465, 44, 0, 7); ctx.fill(); ctx.fillStyle = D.ember; ctx.beginPath(); ctx.arc(1700, 465, 8, 0, 7); ctx.fill(); text(ctx, 'titik →', 1760, 450, fS(24, 700), D.fg); text(ctx, 'lingkaran', 1760, 484, fS(24, 700), D.ember);
      panel(ctx, 1620, 570, 280, 170, { acc: '#1F7FA8' }); ctx.strokeStyle = 'rgba(31,127,168,0.35)'; ctx.lineWidth = 50; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1660, 690); ctx.quadraticCurveTo(1700, 600, 1740, 640); ctx.stroke(); ctx.strokeStyle = '#1F7FA8'; ctx.lineWidth = 5; ctx.stroke(); text(ctx, 'garis →', 1760, 640, fS(24, 700), D.fg); text(ctx, 'koridor', 1760, 674, fS(24, 700), '#1F7FA8'); });
    ctx.restore();
  });
}
// overlay: two tilted layers slide together; intersect / union / clip
function blob(ctx, cx, cy, r, seed) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283; const rr = r * (1 + 0.18 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + seed * 2)); i ? ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.closePath(); }
function sOverlay(ctx, t) {
  scene(ctx, t, 'overlay', () => { const a = SC.overlay[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(17), 1280, 600, 0.86, 1.3]]);
    headline(ctx, '02 · Overlay · tumpang susun', 160, 140, 58, D.fg, t, a + 0.1);
    // tilted stack (isometric), merges at u(16)
    const mg = E.inOutCubic(clamp((t - u(16) - 0.5) / 1.8)); const tilt = (y, k) => { ctx.translate(960, y); ctx.transform(1, 0, -0.9 * (1 - k * 0), 0.5, 0, 0); };
    const top = E.inOutCubic(clamp((t - u(17)) / 1.2)); // after: shrink stack to the left
    ctx.save(); ctx.globalAlpha *= 1 - top;
    const L = [['lereng curam', 'rgba(214,48,39,0.55)', 900, 640, 380, 1], ['tanah lempung', 'rgba(142,98,57,0.55)', 1040, 760, 380, 4]];
    L.forEach(([s, col, x, y, r, sd], i) => { const yy = lerp(330 + i * 300, 560, mg); const k = pe(t, a + 0.3 + i * 0.4, 0.6); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; tilt(yy, 0); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.strokeStyle = D.line2; ctx.lineWidth = 3; ctx.fillRect(-420, -300, 840, 600); ctx.strokeRect(-420, -300, 840, 600); ctx.fillStyle = col; blob(ctx, i ? 80 : -60, i ? 40 : -30, 220, sd); ctx.fill(); ctx.restore(); if (mg < 0.5) text(ctx, s, 1480, yy + 10, fS(30, 700), i ? '#8E6239' : '#D6302A'); });
    ctx.restore();
    // operations
    const OP = [['INTERSECT', 'hanya bagian yang tumpang tindih', u(18)], ['UNION', 'gabungkan seluruh wilayah', u(20)], ['CLIP', 'potong mengikuti batas lain', u(21)]];
    OP.forEach(([n, d, t0], i) => { const k = pe(t, t0, 0.6); if (k <= 0) return; const x = 760 + i * 520, y = 560; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 50); ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(28,42,48,0.15)'; ctx.shadowBlur = 24; rrect(ctx, x - 240, y - 330, 480, 760, 22); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.save(); ctx.translate(x, y - 60); ctx.scale(0.55, 0.55);
      if (i < 2) { ctx.save(); blob(ctx, -60, -30, 220, 1); if (i === 0) { ctx.clip(); blob(ctx, 80, 40, 220, 4); ctx.fillStyle = ACC; ctx.fill(); } else { ctx.fillStyle = ACC; ctx.fill(); blob(ctx, 80, 40, 220, 4); ctx.fill(); } ctx.restore(); ctx.strokeStyle = D.dim; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); blob(ctx, -60, -30, 220, 1); ctx.stroke(); blob(ctx, 80, 40, 220, 4); ctx.stroke(); ctx.setLineDash([]); }
      else { const kk = clamp((t - tw('memotong', u(21))) / 1.5); ctx.save(); ctx.beginPath(); ctx.moveTo(-300, -260); ctx.lineTo(240, -300); ctx.lineTo(300, 120); ctx.lineTo(60, 300); ctx.lineTo(-280, 200); ctx.closePath(); if (kk > 0.5) ctx.clip(); ['#E9DCC0', '#D4B483', '#B98B54', '#8E6239'].forEach((c, j) => { ctx.fillStyle = c; ctx.fillRect(-380 + j * 190, -380, 190, 760); }); ctx.restore(); ctx.strokeStyle = D.fg; ctx.lineWidth = 6; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(-300, -260); ctx.lineTo(240, -300); ctx.lineTo(300, 120); ctx.lineTo(60, 300); ctx.lineTo(-280, 200); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore(); text(ctx, n, x, y + 230, fM(44, 700), ACC, 'center'); wrap(ctx, d, fS(28, 600), 400).forEach((l, j) => text(ctx, l, x, y + 290 + j * 36, fS(28, 600), D.fg, 'center')); ctx.restore(); });
    show(ctx, t, u(19), 1e9, () => tag(ctx, 'curam DAN lempung', 760, 1010, '#D6302A', { size: 24, align: 'center' }));
    show(ctx, t, tw('kabupaten', u(21)), 1e9, () => tag(ctx, 'tanah ✂ batas kabupaten', 1800, 1010, D.fg, { size: 24, align: 'center' }));
    ctx.restore();
  });
}
// scoring & weighting, worked example, class interval
function sSkor(ctx, t) {
  scene(ctx, t, 'skor', () => { const a = SC.skor[0];
    ctx.save(); cam2(ctx, t, [[a, 900, 480, 1.15], [u(23), 640, 420, 1.3], [u(24), 960, 540, 1.0, 1.3], [u(27), 960, 560, 1.0], [u(29) - 0.3, 900, 600, 1.05]]);
    headline(ctx, '03 · Skoring & pembobotan', 160, 140, 58, D.fg, t, a + 0.1); show(ctx, t, a + 0.5, 1e9, () => text(ctx, 'scoring and weighting', 160, 200, fF(36), ACC));
    // score scale
    show(ctx, t, u(23), u(27), () => { CL.forEach((c, i) => { const k = pe(t, u(23) + 0.3 + i * 0.18, 0.4); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = c; rrect(ctx, 160 + i * 170, 290, 160, 120, 14); ctx.fill(); text(ctx, String(i + 1), 240 + i * 170, 372, fS(60, 700), '#fff', 'center'); ctx.restore(); }); text(ctx, 'rendah', 160, 450, fM(22, 700), D.muted); text(ctx, 'sangat tinggi', 990, 450, fM(22, 700), D.muted, 'right'); });
    // weights donut
    const F = [['curah hujan', 0.4, '#3F82BF', 3], ['kemiringan lereng', 0.35, '#D6302A', 4], ['jenis tanah', 0.25, '#8E6239', 2]];
    const kw = pe(t, u(24), 0.6); if (kw > 0) { const cx = 1460, cy = 520, R = 190; let s0 = -Math.PI / 2; F.forEach(([n, w, c], i) => { const k = clamp((t - (t < u(27) ? u(24) + 0.6 : tw(['hujan', 'kemiringan', 'tanah'][i], u(27))) - i * (t < u(27) ? 0.5 : 0)) / 0.9); const s1 = s0 + w * 6.283 * E.outCubic(k); ctx.strokeStyle = c; ctx.lineWidth = 80; ctx.beginPath(); ctx.arc(cx, cy, R, s0, s1); ctx.stroke(); if (k > 0.6 && t > u(27)) { const m = (s0 + s0 + w * 6.283) / 2; text(ctx, String(w).replace('.', ','), cx + Math.cos(m) * (R + 90), cy + Math.sin(m) * (R + 90) + 12, fM(32, 700), c, 'center'); } s0 += w * 6.283; });
      ctx.save(); ctx.globalAlpha *= kw; text(ctx, 'Σ bobot', cx, cy - 10, fM(26, 700), D.muted, 'center'); text(ctx, '= 1', cx, cy + 46, fS(56, 700), D.fg, 'center'); text(ctx, 'atau 100 %', cx, cy + 86, fM(20, 700), D.muted, 'center'); ctx.restore(); }
    // formula
    show(ctx, t, u(25), u(27), () => { panel(ctx, 160, 560, 980, 150, { acc: ACC }); text(ctx, 'NILAI AKHIR', 190, 610, fM(22, 700), ACC); text(ctx, 'Σ ( bobot × skor )', 190, 680, fS(52, 700), D.fg); });
    // worked example table
    if (t > u(27) - 0.2) { F.forEach(([n, w, c, sk], i) => { const y = 330 + i * 150; const k = pe(t, tw(['hujan', 'kemiringan', 'tanah'][i], u(27)), 0.5); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = '#fff'; rrect(ctx, 160, y, 960, 120, 16); ctx.fill(); ctx.fillStyle = c; rrect(ctx, 160, y, 10, 120, 5); ctx.fill(); text(ctx, n, 200, y + 52, fS(32, 700), D.fg); text(ctx, 'bobot ' + String(w).replace('.', ','), 200, y + 94, fM(22, 700), c);
        const ks = pe(t, tw(['tiga', 'empat', 'dua'][i], u(28)), 0.4); if (ks > 0) { ctx.globalAlpha = k * ks; ctx.fillStyle = CL[sk - 1]; rrect(ctx, 600, y + 20, 80, 80, 12); ctx.fill(); text(ctx, String(sk), 640, y + 78, fS(48, 700), '#fff', 'center'); text(ctx, 'skor', 640, y + 18, fM(16, 700), D.muted, 'center'); }
        const kp = pe(t, tw('yaitu', u(29), i), 0.4); if (kp > 0) { ctx.globalAlpha = k * kp; text(ctx, '=', 740, y + 76, fS(48, 700), D.muted, 'center'); text(ctx, ['1,2', '1,4', '0,5'][i], 1080, y + 78, fS(56, 700), D.fg, 'right'); } ctx.restore(); });
      const kt = pe(t, u(30), 0.5); if (kt > 0) { ctx.save(); ctx.globalAlpha *= kt; ctx.fillStyle = D.fg; ctx.fillRect(760, 790, 360, 4); text(ctx, 'TOTAL', 760, 860, fM(28, 700), D.muted); text(ctx, '3,1', 1080, 880, fS(96, 700), ACC, 'right'); ctx.restore(); } }
    ctx.restore();
  });
}
function sKelas(ctx, t) {
  scene(ctx, t, 'kelas', () => { const a = SC.kelas[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.0], [u(33), 960, 600, 1.05], [u(35), 1100, 640, 1.15]]);
    headline(ctx, 'Interval kelas', 160, 150, 60, D.fg, t, a + 0.1);
    show(ctx, t, u(32), 1e9, () => { panel(ctx, 160, 230, 1100, 140, { acc: ACC }); text(ctx, 'interval =', 200, 318, fS(44, 700), D.fg); text(ctx, '( nilai tertinggi − terendah ) ÷ jumlah kelas', 430, 318, fS(36, 600), D.fg); });
    show(ctx, t, u(33), 1e9, () => { text(ctx, '( 5 − 1 ) ÷ 3 = 4 ÷ 3 ≈ 1,33', 1300, 318, fS(44, 700), ACC); });
    const x0 = 260, x1 = 1660, y = 660; const V = (v) => lerp(x0, x1, (v - 1) / 4); const kl = pe(t, u(33) + 1, 0.8);
    if (kl > 0) { ctx.save(); ctx.globalAlpha *= kl; [[1, 2.33], [2.33, 3.67], [3.67, 5]].forEach(([p, q], i) => { const k = clamp((t - tw(['rendah', 'sedang', 'tinggi'][i], u(34))) / 0.6); ctx.fillStyle = '#E4E0D6'; rrect(ctx, V(p) + 4, y - 40, V(q) - V(p) - 8, 80, 12); ctx.fill(); ctx.fillStyle = CLS[i]; ctx.globalAlpha = kl * k; rrect(ctx, V(p) + 4, y - 40, V(q) - V(p) - 8, 80, 12); ctx.fill(); ctx.globalAlpha = kl; text(ctx, ['RENDAH', 'SEDANG', 'TINGGI'][i], (V(p) + V(q)) / 2, y + 12, fS(36, 700), k > 0.5 ? '#fff' : D.muted, 'center'); });
      ['1', '2,33', '3,67', '5'].forEach((s, i) => { const v = [1, 2.33, 3.67, 5][i]; ctx.fillStyle = D.fg; ctx.fillRect(V(v) - 2, y + 44, 4, 24); text(ctx, s, V(v), y + 108, fM(30, 700), D.fg, 'center'); }); ctx.restore(); }
    const km = pe(t, u(35), 0.5); if (km > 0) { const mv = lerp(1, 3.1, E.inOutCubic(clamp((t - u(35)) / 1.6))); const x = V(mv); ctx.save(); ctx.globalAlpha *= km; ctx.fillStyle = D.fg; ctx.beginPath(); ctx.moveTo(x, y - 50); ctx.lineTo(x - 22, y - 92); ctx.lineTo(x + 22, y - 92); ctx.fill(); tag(ctx, 'desa kita · ' + mv.toFixed(1).replace('.', ','), x, y - 120, D.fg, { size: 26, align: 'center' }); ctx.restore(); }
    ctx.restore();
  });
}
function sRisiko(ctx, t) {
  scene(ctx, t, 'risiko', () => { const a = SC.risiko[0];
    ctx.save(); cam2(ctx, t, [[a, 960, 540, 1.05], [u(40) - 0.2, 1160, 560, 1.0, 1.3]]);
    headline(ctx, 'Dari bahaya ke risiko', 160, 140, 58, D.fg, t, a + 0.1);
    // formula + stacked layers
    show(ctx, t, u(37), 1e9, () => { text(ctx, 'R = H × V / C', 160, 250, fS(64, 700), D.fg); });
    const LL = [['bahaya', D.ember, tw('bahaya', u(39))], ['kerentanan · kepadatan penduduk', ACC, tw('kerentanan', u(39))], ['kapasitas', '#2E8A5C', tw('kapasitas', u(39))]];
    LL.forEach(([s, c, t0], i) => { const k = pe(t, t0, 0.6); if (k <= 0) return; const y = 420 + i * 120; ctx.save(); ctx.globalAlpha *= k; ctx.translate(160, y); ctx.transform(1, 0, -0.8, 0.45, 0, 0); ctx.fillStyle = c; ctx.globalAlpha *= 0.75; ctx.fillRect(0, -110, 460, 220); ctx.restore(); ctx.save(); ctx.globalAlpha *= k; text(ctx, s, 640, y + 10, fS(30, 700), c); ctx.restore(); });
    // matrix
    const km = pe(t, u(40), 0.6); if (km > 0) { const mx = 1180, my = 300, cs = 200; ctx.save(); ctx.globalAlpha *= km; const RC = [[0, 0, 1], [0, 1, 2], [1, 2, 2]];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const k = clamp((t - u(41) - (r + c) * 0.2) / 0.5); ctx.fillStyle = k > 0 ? CLS[RC[2 - r][c]] : '#E4E0D6'; rrect(ctx, mx + c * (cs + 8), my + r * (cs + 8), cs, cs, 14); ctx.fill(); }
      text(ctx, 'BAHAYA →', mx, my + 3 * (cs + 8) + 50, fM(26, 700), D.ember); ['rendah', 'sedang', 'tinggi'].forEach((s, i) => { text(ctx, s, mx + i * (cs + 8) + cs / 2, my + 3 * (cs + 8) + 10, fM(20, 700), D.muted, 'center'); text(ctx, s, mx - 16, my + (2 - i) * (cs + 8) + cs / 2 + 8, fM(20, 700), D.muted, 'right'); });
      ctx.save(); ctx.translate(mx - 140, my + 1.5 * (cs + 8)); ctx.rotate(-Math.PI / 2); text(ctx, 'KERENTANAN →', 0, 0, fM(26, 700), ACC, 'center'); ctx.restore(); text(ctx, 'matriks risiko · risk matrix', mx, my - 30, fF(34), ACC);
      pop(ctx, t, u(42), mx + 2 * (cs + 8) + cs / 2, my + cs / 2, () => { const x = mx + 2 * (cs + 8) + cs / 2, y = my + cs / 2; text(ctx, 'TINGGI', x, y + 14, fS(40, 700), '#fff', 'center'); ctx.strokeStyle = D.fg; ctx.lineWidth = 8; rrect(ctx, x - cs / 2 - 6, y - cs / 2 - 6, cs + 12, cs + 12, 18); ctx.stroke(); });
      pop(ctx, t, u(43), mx + 2 * (cs + 8) + cs / 2, my + 2 * (cs + 8) + cs / 2, () => { const x = mx + 2 * (cs + 8) + cs / 2, y = my + 2 * (cs + 8) + cs / 2; ctx.strokeStyle = D.fg; ctx.lineWidth = 8; rrect(ctx, x - cs / 2 - 6, y - cs / 2 - 6, cs + 12, cs + 12, 18); ctx.stroke(); ctx.fillStyle = '#fff'; I.house(ctx, x, y - 10, 70, 'rgba(255,255,255,0.4)'); text(ctx, 'tanpa penduduk', x, y + 70, fM(18, 700), '#fff', 'center'); });
      ctx.restore(); }
    ctx.restore();
  });
}
// thumbnail hero: exploded layer stack over the real terrain
function sHero(ctx, ts) { const k = Math.round(ts - 1000); stack(0, [1, 1, 1, 1], { gap: 1.4 }); S.ovl.value = TEX_RISK; S.ovA.value = 1;
  const C = [[24, -140, 26], [22, -120, 22], [26, -150, 30]][k]; EA.orbit(S, 109.71, -7.28, 1.5, C[0], C[1], C[2]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B02-11', title: 'Pemetaan Risiko dengan SIG', sub: 'vektor & raster · buffer · overlay · skoring & pembobotan', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 4: Manajemen', next: 'B02-12 · Kapasitas dan Kelompok Rentan',
  gl: (t) => ['hook', 'hasil'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['sig', 5], ['buffer', 10], ['overlay', 15], ['skor', 22], ['hasil', 31], ['kelas', 32], ['risiko', 36], ['soal', 44], ['jebakan', 49], ['ringkas', 54], ['outro', 56]],
  TERMS: [['SIG', 'geographic information system', '', 5], ['Data vektor', 'vector data', '', 7], ['Data raster', 'raster data', '', 8], ['Buffer', 'zona penyangga', '', 12], ['Overlay', 'tumpang susun', '', 15], ['Skoring & pembobotan', 'scoring and weighting', '', 22], ['Matriks risiko', 'risk matrix', '', 40]],
  soal: {
    q: 'Kerawanan banjir dihitung dari tiga faktor dengan bobot curah hujan 0,5, kemiringan lereng 0,3, dan jenis tanah 0,2. Sebuah desa memiliki skor curah hujan 4, lereng 3, dan tanah 2. Nilai kerawanannya adalah …',
    opts: ['2,7', '3,0', '3,3', '3,6', '9,0'], ans: 2, optFs: 34,
    ansT: () => tw('jawabannya', u(48) - 0.3),
    steps: () => [[u(45), 'Σ ( bobot × skor )', 1, 34], [tw('nol', u(46)), '0,5 × 4 = 2', 1, 32], [tw('nol', u(46), 1), '0,3 × 3 = 0,9', 1, 32], [tw('nol', u(46), 3), '0,2 × 2 = 0,4', 1, 32], [u(47), '= 3,3', 0, 48]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(50), 'Intersect = union', 'Intersect: penuhi semua syarat · union: gabung semua', u(51)], [u(52), 'Nilai akhir = rata-rata skor', 'Skor × bobot dulu, Σ bobot = 1', u(53)]] },
  ringkas: { items: () => [[tw('vektor', u(55)), 'Data SIG: vektor (titik, garis, poligon) & raster'], [tw('buffer', u(55)), 'Buffer = zona di sekitar objek'], [tw('overlay', u(55)), 'Overlay: intersect · union · clip'], [tw('bobot', u(55)), 'Nilai = Σ bobot × skor → interval kelas → matriks risiko']] },
  scenes: { hero: sHero, hook: sHook, sig: sSig, buffer: sBuffer, overlay: sOverlay, skor: sSkor, hasil: sHasil, kelas: sKelas, risiko: sRisiko },
  async init() { await G3.initGL({ exposure: 0.78 }); ED = await EA.loadEarth('banjar'); topo(ED.dem, ED.meta.n);
    S = EA.earthSet(ED, { exag: EX, sunEl: 32, sunAz: 120, fogNear: 30, fogFar: 90 }); build(); },
});
