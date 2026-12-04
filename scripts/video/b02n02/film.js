// B02-02 · Rumus Risiko Bencana · OSNGEO.id — Bab 2 "Ruang Pantau" look.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import { tw, U_ } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, panel, label, callout, leader, headline, stripes } from './lib/kit2.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 250.8;
const ACC = D.violet;
let VAL = null;
const CH = { H: D.amber, V: D.ember, C: D.green, R: D.violet };

// ---------------------------------------------------------------- 3-D: one river, two villages, same flood
function valleySet() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0a1016, 40, 95);
  const cam = G3.camera(32, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xa9c2db, 0x0d1013, 0.6));
  const sun = new THREE.DirectionalLight(0xdfe8ff, 1.8); sun.position.set(-10, 20, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 }); scene.add(sun);
  // valley ground: x across river, z along river; height rises away from river; right bank has a hill
  const g = new THREE.PlaneGeometry(60, 40, 160, 100); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  const hgt = (x, z) => { const d = Math.abs(x); let h = d < 3 ? -1.2 : Math.min(3, (d - 3) * 0.12) - 0.2; if (x > 3) h += 1.3 * clamp((x - 3) / 3); if (x > 0) h += 5.5 * Math.exp(-((x - 17) ** 2 + (z + 2) ** 2) / 40); h += 0.15 * Math.sin(x * 0.7) * Math.cos(z * 0.5); return h; };
  for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3b4a37, roughness: 0.95, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0x1f6f99, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.82 })); water.rotation.x = -Math.PI / 2; scene.add(water);
  const N = 150, houses = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), new THREE.MeshStandardMaterial({ roughness: 0.75 }), N); houses.castShadow = true; scene.add(houses);
  const HS = []; for (let i = 0; i < N; i++) { const side = i < N / 2 ? -1 : 1; const x = side * (4.5 + hash01(i, 1) * 8), z = -12 + hash01(i, 2) * 24; HS.push([x, z, hgt(x, z), side, hash01(i, 3)]); }
  const P = 90, people = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.16, 0.35, 3, 6), new THREE.MeshBasicMaterial({ color: 0x58d39b }), P); scene.add(people);
  const PP = []; for (let i = 0; i < P; i++) { const h = HS[N / 2 + (i % (N / 2))]; PP.push([h[0], h[1], 15 + hash01(i, 5) * 3, -3 + hash01(i, 6) * 3, hash01(i, 7)]); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
  return { scene, camera: cam, bloom: 0, update(t) {
    const fl = E.inOutSine(clamp((t - u(0) - 1.5) / 7)); water.position.y = lerp(-0.9, 0.75, fl);
    HS.forEach(([x, z, y, side, r], i) => { const wet = fl > 0.4 && y < water.position.y + 0.2; const tilt = side < 0 && wet ? 0.25 * (r - 0.5) * clamp((t - u(1)) / 2) : 0; q.setFromAxisAngle(v.set(0, 0, 1), tilt); v.set(x, y + 0.4 - (side < 0 && wet ? 0.25 * clamp((t - u(1)) / 2) : 0), z); s.set(1, 0.8 + r * 0.6, 1); m4.compose(v, q, s); houses.setMatrixAt(i, m4);
      col.set(side < 0 && wet && t > u(1) ? 0xff6a4d : 0xd8d0c0); houses.setColorAt(i, col); });
    houses.instanceMatrix.needsUpdate = true; if (houses.instanceColor) houses.instanceColor.needsUpdate = true; q.identity();
    const ev = clamp((t - u(0) - 0.5) / 6);
    PP.forEach(([x0, z0, x1, z1, r], i) => { const k = E.inOutSine(clamp(ev * 1.4 - r * 0.4)); const x = lerp(x0, x1, k), z = lerp(z0, z1, k); v.set(x, hgt(x, z) + 0.45, z); const sc = t > u(0) ? 1 : 0; s.set(sc, sc, sc); m4.compose(v, q, s); people.setMatrixAt(i, m4); });
    people.instanceMatrix.needsUpdate = true;
    const a = -0.35 + (t - 3) * 0.012; G3.lookFrom(cam, [Math.sin(a) * 40, 22, Math.cos(a) * 40], [1, 0, 0]);
  } };
}
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    G3.renderSet(ctx, VAL, t, 0);
    show(ctx, t, u(1), 1e9, () => callout(ctx, 150, 330, 'DESA 1', 'rusak berat', D.ember));
    show(ctx, t, u(2), 1e9, () => callout(ctx, W - 150, 330, 'DESA 2', 'sudah mengungsi', D.green, { align: 'right' }));
    show(ctx, t, u(3), 1e9, () => { panel(ctx, W / 2 - 430, 880, 860, 100, { acc: ACC }); text(ctx, 'BAHAYA SAMA  ·  AKIBAT BERBEDA', W / 2, 943, fM(30, 700), D.fg, 'center'); });
    show(ctx, t, u(0), u(1), () => label(ctx, 'SATU SUNGAI  ·  BANJIR 2 METER', 200, 180, D.muted, 22));
  }, { gridA: 0 });
}
// ---------------------------------------------------------------- the formula
function letter(ctx, ch, x, y, size, col, k) { if (k <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(x - size, y - size * 1.05, size * 2, size * 1.3); ctx.clip(); text(ctx, ch, x, y + (1 - k) * size, fS(size, 700), col, 'center'); ctx.restore(); }
function formula(ctx, t, cx, cy, size, t0, { cScale = 1, rScale = 1 } = {}) {
  const k = (i) => pe(t, t0 + i * 0.12, 0.6);
  letter(ctx, 'R', cx - size * 2.3, cy, size * rScale, CH.R, k(0)); letter(ctx, '=', cx - size * 1.3, cy, size * 0.8, D.muted, k(1));
  letter(ctx, 'H', cx - size * 0.45, cy - size * 0.62, size, CH.H, k(2)); letter(ctx, '×', cx + size * 0.35, cy - size * 0.62, size * 0.7, D.muted, k(3)); letter(ctx, 'V', cx + size * 1.15, cy - size * 0.62, size, CH.V, k(4));
  const bar = k(5); ctx.fillStyle = D.fg; ctx.fillRect(cx - size * 1.05, cy - size * 0.33, size * 2.8 * bar, 5);
  letter(ctx, 'C', cx + size * 0.35, cy + size * 0.72, size * cScale, CH.C, k(6));
}
function sRumus(ctx, t) {
  scene(ctx, t, 'rumus', () => {
    show(ctx, t, u(5), u(7), () => headline(ctx, 'Bukan hanya soal bahayanya', W / 2, 560, 80, D.fg, t, u(5), 'center'));
    show(ctx, t, u(6), 1e9, () => { label(ctx, 'RISIKO BENCANA', 200, 180, ACC, 24); text(ctx, 'disaster risk', 200, 228, fF(40), mix(ACC, '#ffffff', 0.25)); });
    formula(ctx, t, W / 2 + 80, 600, 190, u(7) + 0.2);
    const legend = [['H', 'bahaya', 'hazard', CH.H], ['V', 'kerentanan', 'vulnerability', CH.V], ['C', 'kapasitas', 'capacity', CH.C]];
    legend.forEach(([L, id, en, col], i) => show(ctx, t, u(8) + 0.4 + i * 0.3, 1e9, () => { const y = 850 + i * 0; const x = 330 + i * 460; text(ctx, L, x, 940, fS(48, 700), col); text(ctx, id, x + 50, 922, fS(28, 600), D.fg); text(ctx, en, x + 50, 958, fF(26), col); }));
  });
}
// ---------------------------------------------------------------- H: how often, how strong
function sHazard(ctx, t) {
  scene(ctx, t, 'hazard', () => {
    show(ctx, t, u(9), 1e9, () => { text(ctx, 'H', 180, 290, fS(200, 700), CH.H); text(ctx, 'bahaya', 330, 220, fS(48, 700), D.fg); text(ctx, 'hazard', 330, 270, fF(36), CH.H); });
    // flood record over 30 years: spikes every ~5 years
    const x0 = 260, x1 = 1660, y0 = 860, k = pe(t, u(10), 2.6);
    ctx.fillStyle = D.line2; ctx.fillRect(x0, y0, x1 - x0, 2);
    for (let yr = 0; yr <= 30; yr++) { const x = lerp(x0, x1, yr / 30); if (yr % 5 === 0) text(ctx, `${2000 + yr}`, x, y0 + 40, fM(18, 700), D.muted, 'center'); const big = yr % 5 === 2; const h = (big ? 300 : 40 + 60 * hash01(yr, 2)) * clamp(k * 2 - yr / 30); ctx.fillStyle = big ? CH.H : D.line2; ctx.fillRect(x - 10, y0 - h, 20, h); if (big && h > 250) text(ctx, '2 m', x, y0 - h - 16, fM(20, 700), CH.H, 'center'); }
    show(ctx, t, tw('lima', u(10)), 1e9, () => { panel(ctx, 1180, 330, 560, 150, { acc: CH.H }); text(ctx, 'SEBERAPA SERING  ×  SEBERAPA KUAT', 1210, 380, fM(20, 700), CH.H); text(ctx, 'banjir 2 m tiap ±5 tahun', 1210, 440, fS(34, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- V: four vulnerabilities
function icon(ctx, kind, x, y, s, col, t) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  if (kind === 0) { ctx.beginPath(); ctx.moveTo(-s, s * 0.6); ctx.lineTo(-s, -s * 0.2); ctx.lineTo(0, -s); ctx.lineTo(s, -s * 0.2); ctx.lineTo(s, s * 0.6); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.8); ctx.lineTo(s * 0.15, -s * 0.2); ctx.lineTo(-s * 0.15, s * 0.1); ctx.lineTo(s * 0.1, s * 0.6); ctx.stroke(); }
  if (kind === 1) { [[-0.6, 0.9, 0.55], [0, 1, 0.75], [0.6, 0.9, 0.5]].forEach(([dx, sc, hh]) => { ctx.beginPath(); ctx.arc(dx * s, -s * 0.45 * sc, s * 0.2 * sc, 0, 7); ctx.fill(); ctx.fillRect(dx * s - s * 0.18 * sc, -s * 0.2, s * 0.36 * sc, s * hh); }); }
  if (kind === 2) { ctx.strokeRect(-s, -s * 0.55, s * 2, s * 1.2); ctx.beginPath(); ctx.arc(s * 0.45, s * 0.05, s * 0.16, 0, 7); ctx.stroke(); ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.05); ctx.lineTo(s * 0.1, s * 0.05); ctx.stroke(); ctx.setLineDash([]); }
  if (kind === 3) { ctx.beginPath(); ctx.moveTo(-s * 1.1, s * 0.6); ctx.lineTo(-s * 0.2, -s * 0.7); ctx.lineTo(s * 0.6, s * 0.1); ctx.lineTo(s * 1.1, s * 0.6); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.9 + i * 0.25 * s, s * 0.5); ctx.lineTo(-s * 0.9 + i * 0.25 * s, s * 0.3); ctx.stroke(); } }
  ctx.restore();
}
function sVuln(ctx, t) {
  scene(ctx, t, 'vuln', () => {
    show(ctx, t, u(11), 1e9, () => { text(ctx, 'V', 180, 290, fS(200, 700), CH.V); text(ctx, 'kerentanan', 330, 220, fS(48, 700), D.fg); text(ctx, 'vulnerability', 330, 270, fF(36), CH.V); });
    const T4 = [[u(13), 'FISIK', 'rumah tidak tahan gempa'], [u(14), 'SOSIAL', 'lansia, anak, disabilitas'], [u(15), 'EKONOMI', 'miskin, tanpa tabungan'], [u(16), 'LINGKUNGAN', 'hutan hulu gundul']];
    T4.forEach(([t0, n, d], i) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 180 + i * 400; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 30); panel(ctx, x, 400, 370, 470, { acc: CH.V }); icon(ctx, i, x + 185, 560, 70, CH.V, t); text(ctx, `0${i + 1}`, x + 28, 440, fM(20, 700), D.dim); text(ctx, n, x + 28, 730, fS(36, 700), D.fg); M.wrap ? 0 : 0; text(ctx, d, x + 28, 780, fS(24, 500), D.muted); ctx.restore(); });
  });
}
// ---------------------------------------------------------------- exposure: who sits inside the hazard zone
function sExpo(ctx, t) {
  scene(ctx, t, 'expo', () => {
    show(ctx, t, u(17), 1e9, () => { label(ctx, 'SEBELUM RENTAN, HARUS TERPAPAR', 200, 180, ACC, 22); });
    const x0 = 260, y0 = 300, w = 1400, h = 620; panel(ctx, x0, y0, w, h, {});
    // river + flood zone
    const k = pe(t, u(17) + 0.5, 1.2); ctx.save(); rrect(ctx, x0 + 2, y0 + 2, w - 4, h - 4, 4); ctx.clip();
    ctx.fillStyle = 'rgba(70,199,229,0.18)'; ctx.beginPath(); ctx.moveTo(x0, y0 + 180); for (let x = 0; x <= w; x += 20) ctx.lineTo(x0 + x, y0 + 200 + 40 * Math.sin(x / 160) - 120 * k); for (let x = w; x >= 0; x -= 20) ctx.lineTo(x0 + x, y0 + 420 + 40 * Math.sin(x / 160) + 120 * k); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = D.cyan; ctx.lineWidth = 10; ctx.beginPath(); for (let x = 0; x <= w; x += 20) { const y = y0 + 310 + 40 * Math.sin(x / 160); x ? ctx.lineTo(x0 + x, y) : ctx.moveTo(x0 + x, y); } ctx.stroke();
    let inside = 0; const kd = pe(t, u(18), 1.5);
    for (let i = 0; i < 160; i++) { const x = x0 + 30 + hash01(i, 1) * (w - 60), y = y0 + 30 + hash01(i, 2) * (h - 60); const c = y0 + 310 + 40 * Math.sin((x - x0) / 160); const inz = Math.abs(y - c) < 110 + 120 * k - 10; if (inz) inside++; ctx.fillStyle = inz && kd > 0 ? mix('#d8d0c0', D.ember, kd) : '#d8d0c0'; ctx.fillRect(x - 7, y - 7, 14, 14); }
    ctx.restore();
    show(ctx, t, u(18), 1e9, () => { callout(ctx, x0 + w - 20, y0 + h + 110, 'DI ZONA BAHAYA', `${inside} bangunan`, D.ember, { align: 'right' }); });
    show(ctx, t, u(19), 1e9, () => { panel(ctx, x0, y0 + h + 30, 760, 90, { acc: ACC }); text(ctx, 'rumus sederhana: exposure  ⊂  V'.replace('⊂', 'masuk ke'), x0 + 30, y0 + h + 88, fM(26, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- C: capacity in the denominator
function sCap(ctx, t) {
  scene(ctx, t, 'cap', () => {
    show(ctx, t, u(20), 1e9, () => { text(ctx, 'C', 180, 290, fS(200, 700), CH.C); text(ctx, 'kapasitas', 330, 220, fS(48, 700), D.fg); text(ctx, 'capacity', 330, 270, fF(36), CH.C); });
    const L = ['peringatan dini', 'jalur evakuasi', 'latihan rutin', 'relawan desa'];
    L.forEach((s, i) => show(ctx, t, u(21) + 0.4 + i * 0.6, 1e9, (k) => { const y = 420 + i * 92; panel(ctx, 180, y, 560, 72, { stroke: CH.C }); M.text(ctx, '+', 210, y + 50, fM(32, 700), CH.C); text(ctx, s, 250, y + 48, fS(30, 600), D.fg); }));
    // live formula: C grows, R shrinks
    const g = t > u(23) ? 0.5 + 0.5 * Math.sin((t - u(23)) * 1.6 - 1.57) : 0; const cS = 1 + 0.45 * g, rS = 1 - 0.35 * g;
    if (t > u(22) - 0.3) formula(ctx, t, 1340, 600, 130, u(22) - 0.3, { cScale: cS, rScale: rS });
    show(ctx, t, u(22), 1e9, () => { leader(ctx, 1385, 760, 1385, 860, CH.C); text(ctx, 'di penyebut', 1385, 900, fM(24, 700), CH.C, 'center'); });
    show(ctx, t, u(23), 1e9, () => { panel(ctx, 1050, 930, 640, 80, { acc: ACC }); text(ctx, 'C naik  →  R turun', 1370, 985, fM(30, 700), D.fg, 'center'); });
  });
}
// ---------------------------------------------------------------- worked example: X vs Y
function bars(ctx, x, y, name, H_, V_, C_, t, t0, tR) {
  panel(ctx, x, y, 760, 470, { acc: ACC }); text(ctx, name, x + 30, y + 64, fS(44, 700), D.fg);
  [['H', H_, CH.H], ['V', V_, CH.V], ['C', C_, CH.C]].forEach(([L, v, col], i) => { const k = pe(t, t0 + 0.4 + i * 0.6, 0.6); const yy = y + 120 + i * 70; text(ctx, L, x + 30, yy + 28, fS(34, 700), col); ctx.fillStyle = D.line; ctx.fillRect(x + 80, yy, 500, 36); ctx.fillStyle = col; ctx.fillRect(x + 80, yy, 500 * v * k, 36); if (k > 0.5) text(ctx, v.toFixed(1).replace('.', ','), x + 600, yy + 28, fM(28, 700), D.fg); });
  const R = H_ * V_ / C_; const kr = pe(t, tR, 0.9);
  if (kr > 0) { const yy = y + 360; ctx.fillStyle = D.line2; ctx.fillRect(x + 30, yy - 10, 700, 1); text(ctx, 'R', x + 30, yy + 64, fS(54, 700), CH.R); ctx.fillStyle = mix(CH.R, '#000', 0.4); ctx.fillRect(x + 100, yy + 22, 420, 44); ctx.fillStyle = CH.R; ctx.fillRect(x + 100, yy + 22, 420 * (R / 1.2) * kr, 44); text(ctx, (R * kr).toFixed(1).replace('.', ','), x + 600, yy + 60, fS(48, 700), D.fg); }
}
function sHitung(ctx, t) {
  scene(ctx, t, 'hitung', () => {
    show(ctx, t, u(24), 1e9, () => label(ctx, 'MARI KITA HITUNG', 200, 180, ACC, 24));
    if (t > u(25) - 0.3) bars(ctx, 160, 300, 'Desa X', 0.8, 0.6, 0.4, t, u(25) - 0.3, tw('dua', u(26)));
    if (t > u(27) - 0.3) bars(ctx, 1000, 300, 'Desa Y', 0.6, 0.8, 0.8, t, u(27) - 0.3, tw('enam', u(28), 1));
    show(ctx, t, u(26), u(27), () => { text(ctx, '0,8 × 0,6 = 0,48   ÷ 0,4   = 1,2', 160, 860, fM(34, 700), D.fg); });
    show(ctx, t, u(28), u(29), () => { text(ctx, '0,6 × 0,8 ÷ 0,8 = 0,6', 1000, 860, fM(34, 700), D.fg); });
    show(ctx, t, u(29), 1e9, () => { panel(ctx, 560, 840, 800, 110, { acc: CH.C }); text(ctx, 'kapasitas 2×  →  risiko ½', 960, 910, fM(36, 700), D.fg, 'center'); });
  });
}
// ---------------------------------------------------------------- three levers
function sTuas(ctx, t) {
  scene(ctx, t, 'tuas', () => {
    show(ctx, t, u(30), 1e9, () => { label(ctx, 'TIGA CARA MENURUNKAN RISIKO', 200, 180, ACC, 22); });
    const L = [[u(31), 'H', 'kurangi bahaya', 'sering tidak mungkin', CH.H, 0, true], [u(32), 'V', 'kurangi kerentanan', 'bangunan tahan gempa · tata ruang', CH.V, -1], [u(33), 'C', 'tingkatkan kapasitas', 'latihan evakuasi · peringatan dini', CH.C, 1]];
    L.forEach(([t0, s, a, b, col, dir, lock], i) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 300 + i * 560; ctx.save(); ctx.globalAlpha *= k;
      ctx.fillStyle = D.line2; ctx.fillRect(x - 6, 300, 12, 420); const mv = pe(t, t0 + 0.8, 0.8) * dir; const ky = 510 - mv * 160; ctx.fillStyle = col; rrect(ctx, x - 70, ky - 36, 140, 72, 8); ctx.fill(); text(ctx, s, x, ky + 18, fS(48, 700), D.bg, 'center');
      if (lock) { ctx.strokeStyle = D.muted; ctx.lineWidth = 6; rrect(ctx, x + 90, ky - 20, 56, 44, 6); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 118, ky - 20, 18, Math.PI, 0); ctx.stroke(); }
      if (dir) { ctx.fillStyle = col; ctx.beginPath(); const ay = dir < 0 ? 770 : 270; ctx.moveTo(x, ay + (dir < 0 ? 30 : -30)); ctx.lineTo(x - 18, ay); ctx.lineTo(x + 18, ay); ctx.fill(); }
      text(ctx, a, x, 830, fS(32, 700), D.fg, 'center'); text(ctx, b, x, 874, fS(22, 500), D.muted, 'center'); ctx.restore(); });
    show(ctx, t, u(34), 1e9, () => { stripes(ctx, 0, 960, W, 10, ACC, 0.8); text(ctx, 'INTI MITIGASI BENCANA', W / 2, 1020, fM(28, 700), D.fg, 'center'); });
  });
}

run({
  DUR, plates: [['hook', 15], ['hook', 9], ['hook', 12]], code: 'B02-02', title: 'Rumus Risiko Bencana', sub: 'R = H × V ÷ C · kerentanan · kapasitas', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 1: Konsep Risiko', next: 'B02-03 · Gempa Bumi',
  gl: (t) => SC.hook && t >= SC.hook[0] && t < SC.hook[1],
  SCN: [['hook', 0], ['rumus', 5], ['hazard', 9], ['vuln', 11], ['expo', 17], ['cap', 20], ['hitung', 24], ['tuas', 30], ['soal', 35], ['jebakan', 44], ['ringkas', 49], ['outro', 51]],
  TERMS: [['Risiko bencana', 'disaster risk', '', 6], ['Bahaya', 'hazard', '', 9], ['Kerentanan', 'vulnerability', '', 11], ['Keterpaparan', 'exposure', '', 18], ['Kapasitas', 'capacity', '', 20]],
  soal: {
    q: 'Nilai komponen risiko (0–1): Desa X (H 0,8; V 0,6; C 0,4), Desa Y (H 0,6; V 0,8; C 0,8), Desa Z (H 0,9; V 0,5; C 0,5). Dengan R = H × V ÷ C, desa dengan risiko tertinggi adalah …',
    opts: ['Desa X', 'Desa Y', 'Desa Z', 'Desa X dan Z sama', 'Ketiganya sama'], ans: 0, optFs: 30,
    ansT: () => tw('jawabannya', u(43) - 0.3),
    steps: () => [[u(37), 'X = 0,8 × 0,6 ÷ 0,4 = 1,2', 1, 34], [u(39), 'Y = 0,6 × 0,8 ÷ 0,8 = 0,6', 1, 34], [u(41), 'Z = 0,9 × 0,5 ÷ 0,5 = 0,9', 1, 34], [u(42), 'tertinggi: Desa X', 0, 40]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(45), 'Bahaya tertinggi = risiko tertinggi', 'Desa Z bahaya terbesar, tapi risikonya kalah dari X', u(46)], [u(47), 'Kapasitas tinggi menghilangkan bahaya', 'Risiko turun, bahayanya tetap datang', u(48)]] },
  ringkas: { items: () => [[tw('risiko', u(50)), 'R = H × V ÷ C'], [tw('fisik', u(50)), 'Kerentanan: fisik, sosial, ekonomi, lingkungan'], [tw('mitigasi', u(50)), 'Mitigasi: turunkan V, naikkan C']] },
  scenes: { hook: sHook, rumus: sRumus, hazard: sHazard, vuln: sVuln, expo: sExpo, cap: sCap, hitung: sHitung, tuas: sTuas },
  async init() { await G3.initGL({ exposure: 1.0 }); VAL = valleySet(); },
});
