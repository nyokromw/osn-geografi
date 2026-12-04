// B02-01 · Mengapa Indonesia Rawan Bencana · OSNGEO.id — Bab 2 "Ruang Pantau" look.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import { tw, U_ } from './lib/common.js';
import * as G from './lib/geo.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, panel, label, callout, leader, headline, stripes, bgFill, grid } from './lib/kit2.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 250.1;
let IND = null, ISL = null;
const ACC = D.amber;

// ---------------------------------------------------------------- shared 2-D map helpers (dark style)
const EXT = [94, 142, -16, -16 + 48 * H / W];
const PR = () => G.mapProj({ x: 0, y: 0, w: W, h: H }, EXT);
function darkMap(ctx, pr, rings = IND, { land = '#1A2731', edge = '#3A5161', sea = null } = {}) {
  if (sea) { ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H); }
  ctx.beginPath(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); }
  ctx.fillStyle = land; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1.4; ctx.stroke();
}
function graticule(ctx, pr, a = 0.08) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = D.fg; ctx.lineWidth = 1; ctx.setLineDash([4, 8]); for (let lo = 95; lo <= 140; lo += 5) { const a1 = pr(lo, EXT[2]), b1 = pr(lo, EXT[3]); ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke(); } for (let la = -15; la <= 10; la += 5) { const a1 = pr(EXT[0], la), b1 = pr(EXT[1], la); ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke(); } ctx.setLineDash([]); ctx.restore(); }
function poly(pts, pr) { return pts.map(([a, b]) => pr(a, b)); }
function pathLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function strokePart(ctx, P, k) { const L = pathLen(P) * clamp(k); let d = 0; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const s = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d + s >= L) { const f = (L - d) / s; ctx.lineTo(lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)); break; } d += s; ctx.lineTo(P[i][0], P[i][1]); } ctx.stroke(); }
// deterministic "events of a year": [lon, lat, type, dayOfYear]  type: 0 flood/rain(cyan) 1 quake(amber) 2 volcano(ember) 3 landslide(sand)
const EV = []; for (let i = 0; i < 420; i++) { const r = hash01(i, 3); const type = r < 0.62 ? 0 : r < 0.82 ? 3 : r < 0.95 ? 1 : 2; const isl = [[95, 106, -6, 5], [105, 115, -8.6, -6], [108, 118, -4, 2], [119, 125, -5.5, 1.5], [115, 125, -10, -8], [130, 141, -8, -1], [122, 129, -9, -2]][Math.floor(hash01(i, 5) * 7)]; EV.push([lerp(isl[0], isl[1], hash01(i, 7)), lerp(isl[2], isl[3], hash01(i, 9)), type, hash01(i, 11) * 365]); }
const TCOL = [D.cyan, D.amber, D.ember, D.sand];

// ---------------------------------------------------------------- hook: a year of events
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    const pr = PR(); graticule(ctx, pr); darkMap(ctx, pr);
    const day = 365 * clamp((t - 3.2) / 12);
    EV.forEach(([lo, la, ty, d], i) => { if (d > day) return; const [x, y] = pr(lo, la); const age = (day - d) / 365 * 12; const big = ty === 1 || ty === 2; const pulse = Math.max(0, 1 - age * 1.6);
      const hl = t > u(1) && t < u(2) + 3 && (ty === 0 || ty === 3) ? 1 : t > u(2) && (ty === 1 || ty === 2) ? 1 : 0.7;
      ctx.globalAlpha = 0.5 + 0.5 * hl; ctx.fillStyle = TCOL[ty]; ctx.beginPath(); ctx.arc(x, y, big ? 5 : 3.5, 0, 7); ctx.fill();
      if (pulse > 0) { ctx.strokeStyle = TCOL[ty]; ctx.lineWidth = 2; ctx.globalAlpha = pulse * 0.8; ctx.beginPath(); ctx.arc(x, y, (big ? 40 : 18) * (1 - pulse) + 4, 0, 7); ctx.stroke(); } });
    ctx.globalAlpha = 1;
    // month ruler
    const mon = 'JAN FEB MAR APR MEI JUN JUL AGU SEP OKT NOV DES'.split(' '); const x0 = 720, x1 = W - 160, y0 = H - 110;
    ctx.fillStyle = D.line2; ctx.fillRect(x0, y0, x1 - x0, 2); ctx.fillStyle = ACC; ctx.fillRect(x0, y0, (x1 - x0) * day / 365, 2);
    mon.forEach((m, i) => text(ctx, m, lerp(x0, x1, (i + 0.5) / 12), y0 + 34, fM(16, 700), i < day / 30.4 ? D.fg : D.dim, 'center'));
    // legend
    show(ctx, t, u(1) - 0.3, 1e9, () => { [['banjir · cuaca ekstrem', D.cyan], ['tanah longsor', D.sand], ['gempa · tsunami', D.amber], ['gunung api', D.ember]].forEach(([s, c], i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(1460, 760 + i * 40, 7, 0, 7); ctx.fill(); text(ctx, s, 1480, 767 + i * 40, fM(20, 500), D.fg); }); });
    show(ctx, t, u(0), u(3), () => headline(ctx, 'Ribuan kejadian bencana setiap tahun', 160, 230, 64, D.fg, t, u(0)));
    show(ctx, t, u(3), 1e9, () => headline(ctx, 'Mengapa Indonesia begitu rawan?', 160, 230, 72, D.fg, t, u(3)));
  });
}

// ---------------------------------------------------------------- 3-D diorama: hazard vs disaster
function islandSet() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0a1016, 30, 80);
  const cam = G3.camera(30, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0x9fb8d0, 0x0b0f12, 0.55));
  const sun = new THREE.DirectionalLight(0xffe2c0, 2.2); sun.position.set(-14, 18, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 16, bottom: -16, near: 1, far: 70 }); scene.add(sun);
  // ocean
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(140, 80, 1, 1), new THREE.MeshStandardMaterial({ color: 0x0f3550, roughness: 0.35, metalness: 0.1 })); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; scene.add(sea);
  const islandGeo = (r, h, seed) => { const g = new THREE.CylinderGeometry(0.15 * r, r, h, 72, 12, false); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x); const n = 1 + 0.12 * Math.sin(a * 5 + seed) + 0.07 * Math.sin(a * 11 + seed * 2) + 0.05 * Math.sin(y * 3 + a * 3); p.setXYZ(i, x * n, y, z * n); } g.computeVertexNormals(); return g; };
  const rock = new THREE.MeshStandardMaterial({ color: 0x3a332e, roughness: 0.95, flatShading: true });
  const green = new THREE.MeshStandardMaterial({ color: 0x3d5a3a, roughness: 0.9, flatShading: true });
  const mk = (x, z, r, h, seed) => { const m = new THREE.Mesh(islandGeo(r, h, seed), rock); m.position.set(x, h / 2 - 0.4, z); m.castShadow = m.receiveShadow = true; scene.add(m); const skirt = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.35, 0.6, 64), green); skirt.position.set(x, 0.0, z); skirt.receiveShadow = true; scene.add(skirt); const crater = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * r, 0.12 * r, 0.1, 24), new THREE.MeshBasicMaterial({ color: 0xff6a3a })); crater.position.set(x, h - 0.38, z); scene.add(crater); return m; };
  mk(-14, -2, 5, 6.5, 1); mk(12, -3, 5, 6.5, 3);
  // town around island 2 (instanced houses) on a flat apron
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(12, 12.5, 0.5, 64), new THREE.MeshStandardMaterial({ color: 0x5c6650, roughness: 0.95 })); apron.position.set(12, -0.05, 4.5); apron.scale.z = 0.55; apron.receiveShadow = true; scene.add(apron);
  const N = 260, houses = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ roughness: 0.7 }), N); houses.castShadow = true; houses.receiveShadow = true;
  const HS = []; for (let i = 0; i < N; i++) { const a = hash01(i, 1) * Math.PI * 2, r = 6.2 + hash01(i, 2) * 5; const x = 12 + Math.cos(a) * r, z = 4.5 + Math.sin(a) * r * 0.55 + 1.2; if (z < 1.8) { HS.push(null); continue; } HS.push([x, z, 0.6 + hash01(i, 3) * 0.9, hash01(i, 4)]); }
  scene.add(houses);
  // eruption ash: instanced puffs (deterministic)
  const P = 160, ash = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshStandardMaterial({ color: 0x6f6a66, roughness: 1, transparent: true, opacity: 0.85 }), P); scene.add(ash);
  const glow = new THREE.PointLight(0xff5a2a, 0, 14, 2); scene.add(glow);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
  return { scene, camera: cam, bloom: 0.35, bloomThreshold: 0.8,
    update(t) {
      // which volcano erupts: island 1 until u(10), island 2 after
      const second = t >= u(10) - 0.5; const vx = second ? 12 : -14, vz = second ? -3 : -2; const t0 = second ? u(10) + 1.5 : u(5) + 0.8;
      const e = clamp((t - t0) / 6);
      for (let i = 0; i < P; i++) { const life = ((t - t0) * 0.35 + hash01(i, 8)) % 1; const on = t > t0 + hash01(i, 8) * 1.5; const h = 6.2 + life * 9; const spread = life * (2.5 + hash01(i, 9) * 2.5); const a = hash01(i, 10) * Math.PI * 2;
        v.set(vx + Math.cos(a) * spread + life * 3, h, vz + Math.sin(a) * spread * 0.7); const sc = on ? (0.4 + life * 2.2) * (1 - Math.pow(life, 3)) : 0; s.set(sc, sc, sc); m4.compose(v, q, s); ash.setMatrixAt(i, m4); }
      ash.instanceMatrix.needsUpdate = true;
      glow.position.set(vx, 7.5, vz); glow.intensity = t > t0 ? 160 * (0.8 + 0.2 * Math.sin(t * 9)) : 0;
      const dmg = clamp((t - u(11)) / 2.5);
      HS.forEach((h_, i) => { if (!h_) { m4.makeScale(0, 0, 0); houses.setMatrixAt(i, m4); return; } const [x, z, hh, r] = h_; const hit_ = second && r < 0.45 * dmg / 1 + 0.0 && dmg > 0; v.set(x, 0.2 + hh * 0.25 * (hit_ ? 0.4 : 1), z); s.set(1, hh * (hit_ ? 0.4 : 1), 1); m4.compose(v, q, s); houses.setMatrixAt(i, m4);
        col.set(hit_ ? 0xff6a4d : r > 0.5 ? 0xd9d2c4 : 0xb8b0a2); houses.setColorAt(i, col); });
      houses.instanceMatrix.needsUpdate = true; if (houses.instanceColor) houses.instanceColor.needsUpdate = true;
      // camera: wide on island 1 → push to island 2 town
      const k = E.inOutCubic(prog(t, u(10) - 0.6, u(10) + 2.4));
      const pos = [lerp(-38, 28, k), lerp(13, 9, k), lerp(34, 26, k)], tgt = [lerp(-14, 12, k), lerp(4, 2.5, k), lerp(-2, 1.5, k)];
      const dr = (t - SC.bahaya[0]) * 0.25; G3.lookFrom(cam, [pos[0] + Math.sin(dr) * 1.5, pos[1], pos[2]], tgt);
    } };
}
function sBahaya(ctx, t) {
  scene(ctx, t, 'bahaya', () => {
    G3.renderSet(ctx, ISL, t, 0);
    show(ctx, t, u(6), u(10), () => { label(ctx, 'PULAU KOSONG  ·  0 PENDUDUK', 230, 220, D.muted, 22); });
    show(ctx, t, u(9), u(10), () => callout(ctx, W - 120, 300, 'BAHAYA', 'hazard', D.amber, { align: 'right' }));
    show(ctx, t, u(10), 1e9, () => label(ctx, 'KOTA PADAT  ·  RUMAH RAPUH', 230, 220, D.muted, 22));
    show(ctx, t, u(12), 1e9, () => callout(ctx, W - 120, 300, 'BENCANA', 'disaster', D.ember, { align: 'right' }));
    show(ctx, t, u(13), 1e9, () => { panel(ctx, 1100, 820, 700, 110, { acc: ACC }); text(ctx, 'BAHAYA  +  RENTAN  =  BENCANA', 1450, 890, fM(32, 700), D.fg, 'center'); });
    show(ctx, t, u(7), u(9), () => headline(ctx, 'Apakah itu bencana?', 1100, 230, 60, D.fg, t, u(7)));
  }, { gridA: 0 });
}

// ---------------------------------------------------------------- UU 24/2007: three kinds
function sUU(ctx, t) {
  scene(ctx, t, 'uu', () => {
    show(ctx, t, u(14), 1e9, () => { label(ctx, 'UU NO. 24 TAHUN 2007', 200, 180, ACC, 24); headline(ctx, 'Tiga kelompok bencana', 180, 270, 72, D.fg, t, u(14) + 0.2); });
    const C3 = [[u(15), 'ALAM', 'natural disaster', ['gempa bumi', 'tsunami', 'letusan gunung api', 'banjir · kekeringan', 'angin topan', 'tanah longsor'], D.cyan],
      [u(16), 'NONALAM', 'non-natural disaster', ['gagal teknologi', 'gagal modernisasi', 'epidemi', 'wabah penyakit'], D.violet],
      [u(17), 'SOSIAL', 'social disaster', ['konflik sosial', 'antarkelompok', 'teror'], D.ember]];
    C3.forEach(([t0, n, en, items, col], i) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 180 + i * 540; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 30);
      panel(ctx, x, 340, 500, 600, { acc: col }); text(ctx, `0${i + 1}`, x + 32, 400, fM(22, 700), col); text(ctx, n, x + 32, 470, fS(56, 700), D.fg); text(ctx, en, x + 32, 512, fF(28), col);
      ctx.fillStyle = D.line; ctx.fillRect(x + 32, 545, 436, 1);
      items.forEach((s, j) => { const kk = pe(t, t0 + 0.3 + j * 0.18, 0.4); if (kk <= 0) return; ctx.save(); ctx.globalAlpha *= kk; ctx.fillStyle = col; ctx.fillRect(x + 32, 590 + j * 56 - 8, 8, 8); text(ctx, s, x + 56, 590 + j * 56, fS(28, 500), D.fg); ctx.restore(); });
      ctx.restore(); });
  });
}

// ---------------------------------------------------------------- reason 1: plates + ring of fire
const TRENCH = [[[94, 4], [96.5, -1.5], [101, -6.2], [106, -9.6], [112, -10.6], [120, -11.2], [126, -10.6], [131, -8.4], [133.2, -6], [132.2, -4], [129.4, -3.6]], [[127, 11], [127.4, 6], [128, 1.5]], [[131.5, 0.2], [136, -1.2], [141.5, -2.6]]];
const ARCS = [[[95.4, 5.3], [98, 2.5], [101.2, -2], [104.4, -5.4]], [[105.5, -6.8], [110, -7.6], [114.6, -8.1]], [[115.6, -8.4], [120, -8.6], [124.2, -8.4]], [[125.2, -7.2], [128.4, -6.6], [129.6, -4.6]], [[124.4, 0.8], [125.4, 3.8]], [[127.4, 2.2], [127.8, -0.6]]];
const VOLC = (() => { const out = []; const Ls = ARCS.map((a) => { let L = 0; for (let i = 1; i < a.length; i++) L += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]); return L; }); const tot = Ls.reduce((a, b) => a + b, 0); let n = 0; ARCS.forEach((a, k) => { const m = k === ARCS.length - 1 ? 127 - n : Math.round(127 * Ls[k] / tot); n += m; for (let j = 0; j < m; j++) { let d = (j + 0.5) / m * Ls[k]; for (let i = 1; i < a.length; i++) { const s = Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]); if (d <= s) { const f = d / s; out.push([lerp(a[i - 1][0], a[i][0], f) + (hash01(out.length, 3) - 0.5) * 0.5, lerp(a[i - 1][1], a[i][1], f) + (hash01(out.length, 4) - 0.5) * 0.5]); break; } d -= s; } } }); return out; })();
function sGeologi(ctx, t) {
  scene(ctx, t, 'geologi', () => {
    const pr = PR(); graticule(ctx, pr); darkMap(ctx, pr);
    const k = pe(t, u(21), 2.2);
    ctx.strokeStyle = D.ember; ctx.lineWidth = 4; TRENCH.forEach((L) => strokePart(ctx, poly(L, pr), k));
    if (k > 0.1) TRENCH.forEach((L) => { const P = poly(L, pr); for (let i = 0; i < P.length - 1; i += 1) { const [ax, ay] = P[i], [bx, by] = P[i + 1]; const mx = (ax + bx) / 2, my = (ay + by) / 2, a = Math.atan2(by - ay, bx - ax); ctx.fillStyle = D.ember; ctx.beginPath(); ctx.moveTo(mx + Math.cos(a - 1.57) * 14, my + Math.sin(a - 1.57) * 14); ctx.lineTo(mx - Math.cos(a) * 8, my - Math.sin(a) * 8); ctx.lineTo(mx + Math.cos(a) * 8, my + Math.sin(a) * 8); ctx.fill(); } });
    const plates = [[tw('Indo', u(22)), 'LEMPENG INDO-AUSTRALIA', 108, -14.5, [0, -1]], [tw('Eurasia', u(22)), 'LEMPENG EURASIA', 106, 6.5, null], [tw('Pasifik', u(22)), 'LEMPENG PASIFIK', 137, 5.5, null], [tw('Filipina', u(22)), 'LEMPENG LAUT FILIPINA', 131, 8.6, null]];
    plates.forEach(([t0, s, lo, la]) => show(ctx, t, t0 - 0.1, 1e9, () => { const [x, y] = pr(lo, la); text(ctx, s, x, y, fM(22, 700), D.fg, 'center'); }));
    // motion arrows
    show(ctx, t, u(23), 1e9, () => { const ph = (t * 0.4) % 1; [[[108, -13.5], [108, -11.8]], [[139.5, 4.6], [136, 3.4]]].forEach(([a, b]) => { const A = pr(a[0], a[1]), B = pr(b[0], b[1]); const oy = ph * 10; ctx.strokeStyle = D.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(A[0], A[1] - oy * (B[1] < A[1] ? 1 : 0)); ctx.lineTo(B[0], B[1]); ctx.stroke(); const an = Math.atan2(B[1] - A[1], B[0] - A[0]); ctx.fillStyle = D.fg; ctx.beginPath(); ctx.moveTo(B[0] + Math.cos(an) * 12, B[1] + Math.sin(an) * 12); ctx.lineTo(B[0] + Math.cos(an + 2.5) * 12, B[1] + Math.sin(an + 2.5) * 12); ctx.lineTo(B[0] + Math.cos(an - 2.5) * 12, B[1] + Math.sin(an - 2.5) * 12); ctx.fill(); }); });
    // ring of fire volcanoes
    const kv = clamp((t - tw('api', u(24))) / 2.5);
    VOLC.forEach(([lo, la], i) => { const f = clamp(kv * 1.3 - i / VOLC.length); if (f <= 0) return; const [x, y] = pr(lo, la); ctx.fillStyle = D.ember; ctx.globalAlpha = f; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 7, y + 5); ctx.lineTo(x - 7, y + 5); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; });
    show(ctx, t, tw('Ring', u(24)), 1e9, () => callout(ctx, 760, 960, 'CINCIN API', 'Pacific Ring of Fire', D.ember));
    show(ctx, t, u(25), 1e9, () => { panel(ctx, W - 520, 760, 400, 180, { acc: D.ember }); text(ctx, 'GUNUNG API AKTIF', W - 490, 806, fM(20, 700), D.ember); text(ctx, `${Math.round(127 * pe(t, u(25), 1.2))}`, W - 490, 900, fS(96, 700), D.fg); });
    show(ctx, t, u(20), 1e9, () => { label(ctx, 'ALASAN 1', 200, 180, ACC, 22); headline(ctx, 'Geologi', 180, 260, 64, D.fg, t, u(20)); });
  });
}
// ---------------------------------------------------------------- reason 2: climate
function sIklim(ctx, t) {
  scene(ctx, t, 'iklim', () => {
    show(ctx, t, u(26), 1e9, () => { label(ctx, 'ALASAN 2', 200, 180, ACC, 22); headline(ctx, 'Iklim', 180, 260, 64, D.fg, t, u(26)); });
    const halves = [[u(27), 'MONSUN · HUJAN LEBAT', 'banjir · longsor', D.cyan, 0], [tw('kemarau', u(28)), 'EL NIÑO · KEMARAU PANJANG', 'kekeringan · karhutla', D.ember, 1]];
    halves.forEach(([t0, a, b, col, i]) => { const k = pe(t, t0 - 0.2, 0.6); if (k <= 0) return; const x = 180 + i * 800; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x, 330, 760, 600, { acc: col });
      ctx.save(); rrect(ctx, x + 2, 332, 756, 440, 6); ctx.clip();
      if (i === 0) { const g = ctx.createLinearGradient(0, 332, 0, 772); g.addColorStop(0, '#13283a'); g.addColorStop(1, '#0b1820'); ctx.fillStyle = g; ctx.fillRect(x, 332, 760, 440); for (let j = 0; j < 140; j++) { const ph = (t * 1.6 + hash01(j, 2)) % 1; const rx = x + hash01(j, 3) * 760, ry = 332 + ph * 460; ctx.strokeStyle = 'rgba(70,199,229,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 26); ctx.stroke(); } ctx.fillStyle = 'rgba(70,199,229,0.25)'; const lv = 60 + 30 * Math.sin(t); ctx.fillRect(x, 772 - lv, 760, lv); }
      else { const g = ctx.createRadialGradient(x + 560, 420, 10, x + 560, 420, 380); g.addColorStop(0, '#5a2a16'); g.addColorStop(1, '#170f0c'); ctx.fillStyle = g; ctx.fillRect(x, 332, 760, 440); ctx.fillStyle = D.ember; ctx.beginPath(); ctx.arc(x + 560, 430, 54 + 4 * Math.sin(t * 2), 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,106,77,0.5)'; ctx.lineWidth = 2; for (let j = 0; j < 18; j++) { const cx = x + 40 + hash01(j, 4) * 680, cy = 700 + hash01(j, 5) * 60; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (hash01(j, 6) - 0.5) * 90, cy + (hash01(j, 7) - 0.5) * 30); ctx.stroke(); } }
      ctx.restore(); text(ctx, a, x + 32, 830, fM(22, 700), col); text(ctx, b, x + 32, 890, fS(40, 700), D.fg); ctx.restore(); });
  });
}
// ---------------------------------------------------------------- reason 3: social (people in hazard zones, Java)
const JX = [104.8, 115.8, -10.6, -10.6 + 11 * H / W];
function sSosial(ctx, t) {
  scene(ctx, t, 'sosial', () => {
    const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, JX); darkMap(ctx, pr, IND, { land: '#18242D' });
    // population dots (dense on Java), deterministic
    const k = pe(t, u(29), 2);
    for (let i = 0; i < 1400 * k; i++) { const lo = lerp(105.3, 114.5, hash01(i, 21)), la = lerp(-8.2, -6.1, hash01(i, 22)); const [x, y] = pr(lo, la); ctx.fillStyle = 'rgba(233,238,241,0.55)'; ctx.fillRect(x, y, 2, 2); }
    const zones = [[tw('lereng', u(30)), 'LERENG GUNUNG API', 110.44, -7.54, D.ember, 1], [tw('banjir', u(30)), 'DATARAN BANJIR', 106.85, -6.25, D.cyan, 1], [tw('pesisir', u(30)), 'PESISIR AMBLES', 109.67, -6.88, D.violet, -1]];
    zones.forEach(([t0, s, lo, la, col, dr]) => show(ctx, t, t0 - 0.1, 1e9, (kk) => { const [x, y] = pr(lo, la); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 24 + 36 * kk, 0, 7); ctx.stroke(); ctx.fillStyle = col; ctx.globalAlpha *= 0.15; ctx.fill(); ctx.globalAlpha /= 0.15; leader(ctx, x, y + dr * 64, x, y + dr * 150, col); text(ctx, s, x, y + dr * 150 + (dr > 0 ? 30 : -14), fM(22, 700), col, 'center'); }));
    show(ctx, t, u(31), 1e9, () => callout(ctx, W - 80, 960, 'HUTAN DITEBANG', 'banjir & longsor makin besar', D.green, { align: 'right' }));
    show(ctx, t, u(29), 1e9, () => { label(ctx, 'ALASAN 3', 200, 180, ACC, 22); headline(ctx, 'Sosial', 180, 260, 64, D.fg, t, u(29)); });
  });
}
// ---------------------------------------------------------------- two groups + landslide moves
function sKelompok(ctx, t) {
  scene(ctx, t, 'kelompok', () => {
    show(ctx, t, u(32), 1e9, () => { label(ctx, 'UNTUK OSN', 200, 180, ACC, 22); headline(ctx, 'Dua kelompok bencana alam', 180, 260, 64, D.fg, t, u(32)); });
    const cols = [[u(33), 'GEOLOGI', 'geological', 'dari dalam bumi', ['gempa', 'tsunami', 'letusan gunung api', 'gerakan tanah'], D.amber, 180], [u(34), 'HIDROMETEOROLOGI', 'hydrometeorological', 'dari air dan cuaca', ['banjir', 'kekeringan', 'cuaca ekstrem', 'gelombang ekstrem', 'abrasi', 'karhutla'], D.cyan, 980]];
    cols.forEach(([t0, n, en, sub, items, col, x]) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x, 330, 760, 560, { acc: col }); text(ctx, n, x + 32, 400, fS(48, 700), D.fg); text(ctx, en, x + 32, 440, fF(28), col); text(ctx, sub, x + 32, 480, fM(20, 500), D.muted);
      items.forEach((s, j) => { const kk = pe(t, t0 + 0.4 + j * 0.15, 0.4); if (kk <= 0) return; const cx = x + 32 + (j % 2) * 360, cy = 540 + Math.floor(j / 2) * 80; ctx.save(); ctx.globalAlpha *= kk; rrect(ctx, cx, cy, 330, 60, 6); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); text(ctx, s, cx + 20, cy + 40, fS(26, 500), D.fg); ctx.restore(); }); ctx.restore(); });
    // landslide chip travels from geologi to hidro
    const mv = E.inOutCubic(prog(t, u(36) + 2, u(36) + 3.6)); const k0 = pe(t, u(35), 0.5);
    if (k0 > 0) { const x = lerp(212, 1012 + 360, mv), y = lerp(790, 780, mv) - Math.sin(mv * Math.PI) * 120; ctx.save(); ctx.globalAlpha *= k0; rrect(ctx, x, y, 330, 60, 6); ctx.fillStyle = mix(D.amber, D.cyan, mv); ctx.fill(); text(ctx, 'tanah longsor', x + 20, y + 40, fS(26, 700), D.bg); ctx.restore(); if (mv > 0.95) text(ctx, 'dipicu hujan → data BNPB: hidrometeorologi', 1012, 925, fM(20, 500), D.cyan); }
    show(ctx, t, u(37), 1e9, () => { panel(ctx, W - 520, 120, 360, 170, { acc: D.cyan }); text(ctx, 'PORSI KEJADIAN', W - 490, 166, fM(18, 700), D.cyan); text(ctx, '> 90%', W - 490, 250, fS(80, 700), D.fg); });
  });
}

run({
  DUR, plates: [['bahaya', 52], ['bahaya', 40], ['bahaya', 26]], code: 'B02-01', title: 'Mengapa Indonesia Rawan Bencana', sub: 'bahaya vs bencana · UU 24/2007 · tiga alasan', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 1: Konsep Risiko', next: 'B02-02 · Rumus Risiko Bencana',
  gl: (t) => SC.bahaya && t >= SC.bahaya[0] && t < SC.bahaya[1],
  SCN: [['hook', 0], ['bahaya', 4], ['uu', 14], ['geologi', 18], ['iklim', 26], ['sosial', 29], ['kelompok', 32], ['soal', 38], ['jebakan', 43], ['ringkas', 48], ['outro', 50]],
  TERMS: [['Bahaya', 'hazard', '', 9], ['Bencana', 'disaster', '', 12], ['Bencana nonalam', 'non-natural disaster', '', 16], ['Bencana sosial', 'social disaster', '', 17],
    ['Cincin api Pasifik', 'Pacific Ring of Fire', '', () => tw('Ring', u(24))], ['Bencana geologi', 'geological disaster', '', 33], ['Bencana hidrometeorologi', 'hydrometeorological disaster', '', 34]],
  soal: {
    q: 'Menurut UU No. 24 Tahun 2007, peristiwa berikut yang termasuk bencana nonalam adalah …',
    opts: ['Gempa bumi', 'Konflik sosial antarkelompok', 'Epidemi dan wabah penyakit', 'Banjir rob', 'Kebakaran hutan saat El Niño'], ans: 2, optFs: 30,
    ansT: () => tw('jawabannya', u(42) - 0.3),
    steps: () => [[u(39), 'gempa · rob · karhutla = bencana alam', 0, 32], [u(40), 'konflik = bencana sosial', 0, 32], [u(41), 'epidemi / wabah = NONALAM', 1, 38]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(44), 'Setiap bahaya pasti menjadi bencana', 'Bencana hanya jika bahaya mengenai manusia rentan', u(45)], [u(46), 'Konflik dan teror = bencana nonalam', 'Konflik & teror = sosial · epidemi = nonalam', u(47)]] },
  ringkas: { items: () => [[tw('bencana', u(49)), 'Bencana = bahaya bertemu kerentanan'], [tw('alam', u(49)), 'UU 24/2007: alam, nonalam, sosial'], [tw('geologi', u(49)), 'Rawan karena geologi, iklim, sosial']] },
  scenes: { hook: sHook, bahaya: sBahaya, uu: sUU, geologi: sGeologi, iklim: sIklim, sosial: sSosial, kelompok: sKelompok },
  async init() {
    const W50 = await fetch('assets/world50.json').then((r) => r.json()); IND = G.subset(W50, [90, 146, -20, 14]);
    await G3.initGL({ exposure: 1.0 }); ISL = islandSet();
  },
});
