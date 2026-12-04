// B02-04 · Tsunami · OSNGEO.id — Bab 2 "Ruang Pantau" look.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import { tw, U_ } from './lib/common.js';
import * as G from './lib/geo.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, panel, label, callout, leader, headline, stripes } from './lib/kit2.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 214.3;
const ACC = D.cyan;
let SEA = null, AC = null;

// radical sign drawn by hand (fonts lack U+221A)
function sqrtExpr(ctx, x, y, body, size, col, bodyCol = col) { ctx.font = fS(size, 700); const w = ctx.measureText(body).width; ctx.strokeStyle = col; ctx.lineWidth = size * 0.07; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x, y - size * 0.32); ctx.lineTo(x + size * 0.16, y - size * 0.42); ctx.lineTo(x + size * 0.36, y + size * 0.08); ctx.lineTo(x + size * 0.62, y - size * 0.92); ctx.lineTo(x + size * 0.78 + w, y - size * 0.92); ctx.stroke(); text(ctx, body, x + size * 0.72, y, fS(size, 700), bodyCol); return size * 0.8 + w; }

// ---------------------------------------------------------------- hook: Aceh 2004, Simeulue
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, [91.5, 100.5, 0, 9 * H / W]);
    ctx.beginPath(); for (const r of AC) { r.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); } ctx.fillStyle = '#1A2731'; ctx.fill(); ctx.strokeStyle = '#3A5161'; ctx.lineWidth = 1.5; ctx.stroke();
    const ep = pr(95.98, 3.3); const k = clamp((t - 3.4) / 14);
    for (let i = 0; i < 4; i++) { const r = (k * 1400 - i * 90); if (r <= 0) continue; ctx.strokeStyle = `rgba(70,199,229,${Math.max(0, 0.8 - r / 1500)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ep[0], ep[1], r, 0, 7); ctx.stroke(); }
    ctx.fillStyle = D.ember; ctx.beginPath(); ctx.arc(ep[0], ep[1], 10 + 3 * Math.sin(t * 6), 0, 7); ctx.fill();
    show(ctx, t, u(0), 1e9, () => { leader(ctx, ep[0], ep[1], ep[0] - 120, ep[1] - 140, D.ember); callout(ctx, ep[0] - 130, ep[1] - 150, '26 DES 2004', 'gempa barat Aceh', D.ember, { align: 'right' }); });
    const sim = pr(96.1, 2.6);
    show(ctx, t, u(1), 1e9, () => { ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(sim[0], sim[1], 150, 70, -0.6, 0, 7); ctx.stroke(); leader(ctx, sim[0] + 120, sim[1] + 50, sim[0] + 260, sim[1] + 150, ACC); callout(ctx, sim[0] + 270, sim[1] + 210, 'PULAU SIMEULUE', 'warga lari ke bukit', ACC); });
    show(ctx, t, u(2), u(3), () => { text(ctx, 'smong', W - 160, 330, fF(150), mix(ACC, '#ffffff', 0.3), 'right'); text(ctx, 'gelombang besar setelah gempa', W - 160, 390, fM(24, 700), D.muted, 'right'); });
    show(ctx, t, u(3), 1e9, () => { panel(ctx, W - 700, 200, 560, 160, { acc: D.green }); text(ctx, 'KORBAN JIWA DI SIMEULUE', W - 670, 250, fM(20, 700), D.green); text(ctx, 'sangat sedikit', W - 670, 320, fS(56, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- 3-D: seafloor uplift pushes the whole water column
function seaSet() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0a1016, 40, 90);
  const cam = G3.camera(30, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xbfd8ee, 0x0c0d10, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(-10, 16, 14); scene.add(key);
  const L = 40, Z = 10;
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x4a3f36, roughness: 0.95, flatShading: true });
  const left = new THREE.Mesh(new THREE.BoxGeometry(L / 2, 3, Z), floorMat); left.position.set(-L / 4, -6.5, 0); scene.add(left);
  const right = new THREE.Mesh(new THREE.BoxGeometry(L / 2, 3, Z), floorMat); right.position.set(L / 4, -6.5, 0); scene.add(right);
  const NX = 240, geo = new THREE.BoxGeometry(L, 5, Z, NX, 1, 1); const P = geo.attributes.position; const base = Float32Array.from(P.array);
  const water = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x1b6c99, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.1, side: THREE.DoubleSide })); water.position.y = -2.5; scene.add(water);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(L, Z, NX, 1), new THREE.MeshStandardMaterial({ color: 0x46c7e5, roughness: 0.25, transparent: true, opacity: 0.5, side: THREE.DoubleSide })); surf.rotation.x = -Math.PI / 2; scene.add(surf); const SP = surf.geometry.attributes.position; const sbase = Float32Array.from(SP.array);
  const t0 = () => u(4) + 1.0;
  return { scene, camera: cam, bloom: 0, update(t) {
    const up = E.outCubic(clamp((t - t0()) / 0.8)); right.position.y = -6.5 + up * 0.9;
    const tt = Math.max(0, t - t0());
    const h = (x) => { if (t < t0()) return 0; const a = 1.5 * up * Math.exp(-tt * 0.05); const c = Math.max(0, tt - 0.8) * 2.6; const g = (d) => Math.exp(-(d * d) / 10); return a * 0.6 * (g(x - 4 - c) + g(x - 4 + c)); };
    for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; P.setY(i, y > 0 ? y + h(x) : y + (x > 0 ? up * 0.9 : 0)); } P.needsUpdate = true; geo.computeVertexNormals();
    for (let i = 0; i < SP.count; i++) { const x = sbase[i * 3]; SP.setZ(i, h(x)); } SP.needsUpdate = true; surf.position.y = 0.01;
    const a = -0.5 + (t - SC.mekanisme[0]) * 0.012; G3.lookFrom(cam, [Math.sin(a) * 40, 7, Math.cos(a) * 40], [0, -3, 0]);
  } };
}
function sMek(ctx, t) {
  scene(ctx, t, 'mekanisme', () => {
    G3.renderSet(ctx, SEA, t, 0);
    show(ctx, t, u(4), 1e9, () => label(ctx, 'DASAR LAUT BERGESER TIBA-TIBA', 200, 180, ACC, 22));
    show(ctx, t, u(4) + 1.2, u(6), () => { const ph = ((t - u(4)) * 0.8) % 1; for (let i = 0; i < 4; i++) { const x = 1010 + i * 70, y = 760 - ph * 120; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.strokeStyle = D.fg; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 60); ctx.lineTo(x, y); ctx.lineTo(x - 12, y + 14); ctx.moveTo(x, y); ctx.lineTo(x + 12, y + 14); ctx.stroke(); } ctx.globalAlpha = 1; text(ctx, 'seluruh kolom air terdorong', 1120, 880, fM(24, 700), D.fg, 'center'); });
    show(ctx, t, u(5), u(6), () => callout(ctx, 200, 940, 'PENYEBAB UTAMA', 'gempa subduksi naik-turun', ACC));
    const ins = [[u(6), 'LONGSOR BAWAH LAUT', 'submarine landslide'], [u(7), 'SELAT SUNDA 2018', 'tubuh Anak Krakatau runtuh']];
    ins.forEach(([t0, a, b], i) => show(ctx, t, t0, 1e9, () => { const x = 760 + i * 560; panel(ctx, x, 830, 520, 130, { acc: i ? D.ember : D.violet }); text(ctx, a, x + 28, 878, fM(20, 700), i ? D.ember : D.violet); text(ctx, b, x + 28, 930, fS(32, 600), D.fg); }));
  }, { gridA: 0 });
}
// ---------------------------------------------------------------- wave vs tsunami
function column(ctx, x0, y0, w, h, t, deep, col) {
  ctx.save(); rrect(ctx, x0, y0, w, h, 4); ctx.clip(); const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#16465f'); g.addColorStop(1, '#081a26'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
  for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) { const yy = y0 + 40 + r * (h - 60) / 6, xx = x0 + 40 + c * (w - 80) / 8; const amp = deep ? 22 : 26 * Math.exp(-r * 0.9); const ph = t * 2.2 - c * 0.7; ctx.strokeStyle = 'rgba(233,238,241,0.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(xx, yy, Math.max(1, amp), 0, 7); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(xx + Math.cos(ph) * amp, yy + Math.sin(ph) * amp * (deep ? 0.35 : 1), 5, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.strokeStyle = D.line2; ctx.lineWidth = 1.5; rrect(ctx, x0, y0, w, h, 4); ctx.stroke();
}
function sBeda(ctx, t) {
  scene(ctx, t, 'beda', () => {
    show(ctx, t, u(9) - 0.3, 1e9, () => { column(ctx, 180, 280, 740, 500, t, false, D.fg); text(ctx, 'OMBAK BIASA', 180, 255, fM(22, 700), D.muted); text(ctx, 'hanya permukaan', 180, 830, fS(34, 700), D.fg); });
    show(ctx, t, u(10) - 0.3, 1e9, () => { column(ctx, 1000, 280, 740, 500, t, true, ACC); text(ctx, 'TSUNAMI', 1000, 255, fM(22, 700), ACC); text(ctx, 'permukaan sampai dasar', 1000, 830, fS(34, 700), D.fg); });
    show(ctx, t, tw('panjang', u(10)), 1e9, () => callout(ctx, W - 160, 1010, 'PANJANG GELOMBANG', 'ratusan km', ACC, { align: 'right' }));
    show(ctx, t, u(8), 1e9, () => label(ctx, 'TSUNAMI BUKAN OMBAK BIASA', 200, 180, ACC, 22));
  });
}
// ---------------------------------------------------------------- speed depends on depth (profile)
function sCepat(ctx, t) {
  scene(ctx, t, 'cepat', () => {
    // formula
    show(ctx, t, u(12), u(16), () => { text(ctx, 'v =', 200, 300, fS(84, 700), D.fg); const w = sqrtExpr(ctx, 350, 300, 'g · d', 84, ACC, D.fg); text(ctx, 'g gravitasi · d kedalaman laut', 200, 360, fM(22, 500), D.muted); });
    // depth profile: deep (left) → shore (right)
    const x0 = 140, x1 = 1780, ys = 520; const depth = (f) => f < 0.6 ? 4000 : lerp(4000, 20, ((f - 0.6) / 0.4) ** 0.7); const yb = (f) => ys + 20 + depth(f) / 4000 * 380;
    ctx.fillStyle = '#0d2a3a'; ctx.beginPath(); ctx.moveTo(x0, ys); for (let i = 0; i <= 100; i++) { const f = i / 100; ctx.lineTo(lerp(x0, x1, f), yb(f)); } ctx.lineTo(x0, yb(0)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a231d'; ctx.beginPath(); ctx.moveTo(x0, 1080); for (let i = 0; i <= 100; i++) { const f = i / 100; ctx.lineTo(lerp(x0, x1, f), yb(f)); } ctx.lineTo(x1 + 140, ys - 40); ctx.lineTo(x1 + 140, 1080); ctx.closePath(); ctx.fill();
    // traveling pulse: position fraction p over [u(14), u(17)+4]
    const p = clamp((t - u(14) + 0.5) / (u(17) + 5 - u(14))); const ff = p; const xx = lerp(x0, x1, ff); const d = depth(ff); const v = Math.sqrt(9.8 * d); const amp = 10 + 150 * Math.pow(Math.max(0, (ff - 0.6) / 0.4), 2.2);
    ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 300; i++) { const X = lerp(x0, x1, i / 300); const dx = (X - xx) / (60 + 200 * (1 - Math.max(0, (ff - 0.6) / 0.4))); const y = ys - amp * Math.exp(-dx * dx); i ? ctx.lineTo(X, y) : ctx.moveTo(X, y); } ctx.stroke();
    if (t > u(14) - 0.3) { panel(ctx, 1460, 150, 300, 150, { acc: ACC }); text(ctx, `d = ${Math.round(d).toLocaleString('id-ID')} m`, 1484, 200, fM(22, 700), D.muted); text(ctx, `${Math.round(v)} m/s`, 1484, 270, fS(52, 700), D.fg); }
    show(ctx, t, tw('jet', u(14)), u(16), () => callout(ctx, 200, 980, '4.000 m', '±200 m/s · setara jet', ACC));
    show(ctx, t, u(15), u(16), () => { const sx = lerp(x0, x1, 0.25); const bob = Math.sin(t * 2) * 4; ctx.fillStyle = D.fg; ctx.beginPath(); ctx.moveTo(sx - 40, ys - 6 + bob); ctx.lineTo(sx + 40, ys - 6 + bob); ctx.lineTo(sx + 28, ys + 12 + bob); ctx.lineTo(sx - 28, ys + 12 + bob); ctx.fill(); text(ctx, 'kapal: hampir tak terasa · puluhan cm', sx, ys - 40, fM(20, 700), D.fg, 'center'); });
    show(ctx, t, u(16), 1e9, () => callout(ctx, W - 160, 980, 'DEKAT PANTAI', 'melambat · makin tinggi', D.ember, { align: 'right' }));
    show(ctx, t, u(11), u(12), () => label(ctx, 'KECEPATAN BERGANTUNG KEDALAMAN', 200, 180, ACC, 22));
  });
}
// ---------------------------------------------------------------- travel time and golden time
function sWaktu(ctx, t) {
  scene(ctx, t, 'waktu', () => {
    show(ctx, t, u(19), 1e9, () => { text(ctx, 't = s ÷ v', 200, 360, fS(110, 700), D.fg); text(ctx, 'waktu = jarak ÷ kecepatan', 204, 420, fM(24, 500), D.muted); });
    show(ctx, t, u(20), 1e9, () => { const cx = 1400, cy = 560, R = 220; const k = clamp((t - u(20)) / 9); ctx.strokeStyle = D.line2; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.strokeStyle = D.amber; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k)); ctx.stroke(); const left = Math.ceil(15 * (1 - k)); text(ctx, `${String(left).padStart(2, '0')}:00`, cx, cy + 30, fM(84, 700), D.fg, 'center'); text(ctx, 'GOLDEN TIME', cx, cy + 90, fM(22, 700), D.amber, 'center'); });
    show(ctx, t, u(21), 1e9, () => callout(ctx, 200, 900, 'PANTAI DEKAT SUMBER', 'hanya belasan menit', D.amber));
    show(ctx, t, u(18), u(19), () => headline(ctx, 'Kapan tsunami tiba?', 180, 360, 80, D.fg, t, u(18)));
  });
}
// ---------------------------------------------------------------- natural warning signs
function sTanda(ctx, t) {
  scene(ctx, t, 'tanda', () => {
    show(ctx, t, u(22), 1e9, () => label(ctx, 'KENALI TANDA ALAM', 200, 180, D.amber, 24));
    const S3 = [[tw('kuat', u(23)), 'GEMPA KUAT / LAMA', 0], [tw('surut', u(23)), 'AIR LAUT SURUT', 1], [tw('gemuruh', u(23)), 'SUARA GEMURUH', 2]];
    S3.forEach(([t0, s, k], i) => { const kk = pe(t, t0 - 0.2, 0.5); if (kk <= 0) return; const x = 180 + i * 540; ctx.save(); ctx.globalAlpha *= kk; panel(ctx, x, 300, 500, 460, { acc: D.amber }); const cx = x + 250, cy = 500;
      if (k === 0) { ctx.strokeStyle = D.amber; ctx.lineWidth = 3; ctx.beginPath(); for (let j = 0; j <= 200; j++) { const X = x + 40 + j * 2.1; const Y = cy + Math.sin(j * 0.6 + t * 10) * 70 * Math.exp(-Math.abs(j - 100) / 60); j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); }
      if (k === 1) { const r = 0.5 + 0.5 * Math.sin((t - t0) * 0.8); ctx.fillStyle = '#2a231d'; ctx.fillRect(x + 30, cy + 20, 440, 120); ctx.fillStyle = '#1b6c99'; ctx.fillRect(x + 30 + 300 * r, cy - 20, 440 - 300 * r, 40); ctx.fillStyle = D.sand; ctx.fillRect(x + 30, cy + 20, 300 * r, 6); text(ctx, '← surut', x + 200, cy - 60, fM(22, 700), D.fg, 'center'); }
      if (k === 2) { for (let j = 0; j < 5; j++) { const ph = ((t * 0.8 + j / 5) % 1); ctx.strokeStyle = `rgba(255,181,71,${1 - ph})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx - 80, cy, 30 + ph * 170, -0.6, 0.6); ctx.stroke(); } }
      text(ctx, s, x + 32, 820, fS(32, 700), D.fg); ctx.restore(); });
    show(ctx, t, u(24), 1e9, () => { stripes(ctx, 0, 900, W, 12, D.amber, 0.9); text(ctx, 'SEGERA LARI · JANGAN MENUNGGU SIRENE', W / 2, 980, fM(34, 700), D.fg, 'center'); });
  });
}
// ---------------------------------------------------------------- evacuation side view
function sEvak(ctx, t) {
  scene(ctx, t, 'evakuasi', () => {
    show(ctx, t, u(25), 1e9, () => label(ctx, 'DUA CARA EVAKUASI', 200, 180, ACC, 24));
    const yg = 820; ctx.fillStyle = '#1b6c99'; ctx.fillRect(0, yg - 10, 380, 300); ctx.fillStyle = '#2a231d'; ctx.beginPath(); ctx.moveTo(380, yg); ctx.lineTo(1300, yg); ctx.quadraticCurveTo(1560, yg - 10, 1720, yg - 330); ctx.lineTo(1920, yg - 360); ctx.lineTo(1920, 1080); ctx.lineTo(380, 1080); ctx.fill();
    // town
    for (let i = 0; i < 9; i++) { const x = 450 + i * 70; ctx.fillStyle = '#3a4a56'; ctx.fillRect(x, yg - 50 - (i % 3) * 14, 50, 50 + (i % 3) * 14); }
    // tall shelter
    const bx = 1080; ctx.fillStyle = '#d9d2c4'; ctx.fillRect(bx, yg - 360, 120, 360); for (let r = 0; r < 6; r++) { ctx.fillStyle = '#3a4a56'; ctx.fillRect(bx + 16, yg - 340 + r * 56, 88, 30); }
    const hz = pe(t, u(26), 0.6), vt = pe(t, u(27), 0.6);
    if (hz > 0) { ctx.strokeStyle = D.green; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(600, yg - 20); ctx.lineTo(1300, yg - 20); ctx.quadraticCurveTo(1550, yg - 30, 1700, yg - 350); ctx.stroke(); ctx.setLineDash([]); for (let i = 0; i < 6; i++) { const ph = ((t - u(26)) * 0.12 + i / 6) % 1; const X = lerp(600, 1700, ph), Y = ph < 0.64 ? yg - 32 : lerp(yg - 32, yg - 362, (ph - 0.64) / 0.36); ctx.fillStyle = D.green; ctx.beginPath(); ctx.arc(X, Y - 10, 8, 0, 7); ctx.fill(); ctx.fillRect(X - 4, Y - 2, 8, 18); }
      callout(ctx, 1700, yg - 420, 'HORIZONTAL', 'menjauh ke tempat tinggi', D.green, { align: 'right' }); }
    if (vt > 0) { for (let i = 0; i < 4; i++) { const ph = ((t - u(27)) * 0.2 + i / 4) % 1; const Y = lerp(yg - 20, yg - 380, ph); ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(bx + 60, Y - 10, 8, 0, 7); ctx.fill(); ctx.fillRect(bx + 56, Y - 2, 8, 18); } callout(ctx, bx - 40, yg - 440, 'VERTIKAL', 'naik gedung tinggi kokoh', ACC, { align: 'right' }); }
  });
}

run({
  DUR, plates: [['mekanisme', 30], ['mekanisme', 33], ['evakuasi', 131]], code: 'B02-04', title: 'Tsunami', sub: 'smong · v = akar(g·d) · golden time · evakuasi', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 2: Bencana Geologi', next: 'B02-05 · Gunung Api',
  gl: (t) => SC.mekanisme && t >= SC.mekanisme[0] && t < SC.mekanisme[1],
  SCN: [['hook', 0], ['mekanisme', 4], ['beda', 8], ['cepat', 11], ['waktu', 18], ['tanda', 22], ['evakuasi', 25], ['soal', 28], ['jebakan', 33], ['ringkas', 38], ['outro', 40]],
  TERMS: [['Smong', 'tsunami (bahasa Simeulue)', '', 2], ['Longsor bawah laut', 'submarine landslide', '', 6], ['Panjang gelombang', 'wavelength', '', () => tw('panjang', u(10))], ['Golden time', 'waktu emas evakuasi', '', 20],
    ['Tanda alam', 'natural warning signs', '', 22], ['Evakuasi horizontal', 'horizontal evacuation', '', 26], ['Evakuasi vertikal', 'vertical evacuation', '', 27]],
  soal: {
    q: 'Gempa di laut menimbulkan tsunami 60 km dari sebuah kota pantai. Kedalaman rata-rata laut di antaranya 1.000 m dan g = 10 m/s². Perkiraan waktu tiba tsunami di kota itu adalah …',
    opts: ['6 menit', '10 menit', '16 menit', '60 menit', '100 menit'], ans: 1, optFs: 32,
    ansT: () => tw('jawabannya', u(32) - 0.3),
    steps: () => [[u(29), 'v = akar(10 × 1.000) = 100 m/s', 1, 30], [u(30), 's = 60 km = 60.000 m', 1, 30], [u(31), 't = 60.000 ÷ 100 = 600 s', 1, 30], [tw('sepuluh', u(31)), '= 10 menit', 0, 44]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(34), 'Tsunami hanya satu gelombang', 'Rangkaian gelombang · pertama belum tentu terbesar', u(35)], [u(36), 'Semua gempa besar memicu tsunami', 'Gempa mendatar, terlalu dalam, atau di darat: biasanya tidak', u(37)]] },
  ringkas: { items: () => [[tw('dasar', u(39)), 'Dasar laut bergeser tiba-tiba'], [tw('akar', u(39)), 'v = akar(g · d): laut dalam = cepat'], [tw('lambat', u(39)), 'Dekat pantai melambat tapi meninggi'], [tw('tanda', u(39)), 'Tanda alam, golden time, evakuasi']] },
  scenes: { hook: sHook, mekanisme: sMek, beda: sBeda, cepat: sCepat, waktu: sWaktu, tanda: sTanda, evakuasi: sEvak },
  async init() {
    const W50 = await fetch('assets/world50.json').then((r) => r.json()); AC = G.subset(W50, [88, 104, -4, 10]);
    await G3.initGL({ exposure: 1.0 }); SEA = seaSet();
  },
});
