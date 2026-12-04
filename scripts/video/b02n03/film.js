// B02-03 · Gempa Bumi · OSNGEO.id — Bab 2 "Ruang Pantau" look.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import { tw, U_ } from './lib/common.js';
import * as G from './lib/geo.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, panel, label, callout, leader, headline, stripes } from './lib/kit2.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 254.8;
const ACC = D.ember;
let SLAB = null, IND = null;

// seismogram trace (pure): P at tp, S at ts (seconds of trace), returns amplitude
function trace(x, tp, ts, seed = 1) { let y = 0.04 * Math.sin(x * 37 + seed) + 0.03 * Math.sin(x * 91 + seed * 3); if (x > tp) y += 0.3 * Math.exp(-(x - tp) * 0.9) * Math.sin((x - tp) * 22); if (x > ts) y += 1.0 * Math.exp(-(x - ts) * 0.45) * Math.sin((x - ts) * 11 + 0.3 * Math.sin((x - ts) * 3)); return y; }
function scope(ctx, x0, y0, w, h, tp, ts, span, k, col = ACC, seed = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 - h, w * k, h * 2); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.beginPath(); for (let i = 0; i <= 900; i++) { const f = i / 900; const x = x0 + f * w; const y = y0 - trace(f * span, tp, ts, seed) * h * 0.85; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
}

// ---------------------------------------------------------------- hook: the drum
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    const k = clamp((t - 3.2) / 9); const x0 = 160, y0 = 560, w = 1600;
    ctx.fillStyle = D.line; for (let i = 0; i <= 10; i++) ctx.fillRect(x0 + i * w / 10, y0 - 220, 1, 440); ctx.fillRect(x0, y0, w, 1);
    scope(ctx, x0, y0, w, 240, 2.2, 6.4, 10, k);
    const px = x0 + w * 0.22, sx = x0 + w * 0.64;
    show(ctx, t, u(1) - 0.2, 1e9, () => { ctx.setLineDash([6, 8]); ctx.strokeStyle = D.fg; ctx.lineWidth = 1.5; [px, sx].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, y0 - 300); ctx.lineTo(x, y0 + 260); ctx.stroke(); }); ctx.setLineDash([]); text(ctx, 'P', px + 12, y0 - 270, fS(48, 700), D.fg); text(ctx, 'kecil · cepat', px + 12, y0 - 232, fM(20, 500), D.muted); });
    show(ctx, t, tw('kedua', u(1)), 1e9, () => { text(ctx, 'S', sx + 12, y0 - 270, fS(48, 700), ACC); text(ctx, 'besar', sx + 12, y0 - 232, fM(20, 500), D.muted); });
    show(ctx, t, u(2), 1e9, () => { const k2 = pe(t, u(2), 0.8); ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, y0 + 300); ctx.lineTo(lerp(px, sx, k2), y0 + 300); ctx.stroke(); text(ctx, 'S - P  =  jarak ke pusat gempa', (px + sx) / 2, y0 + 350, fM(28, 700), D.fg, 'center'); });
    show(ctx, t, u(0), 1e9, () => label(ctx, 'STASIUN BMKG  ·  SEISMOGRAM', 200, 180, ACC, 22));
  });
}

// ---------------------------------------------------------------- 3-D subduction block
function slabSet() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0a1016, 40, 90);
  const cam = G3.camera(30, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xbfd2e6, 0x120c0a, 0.7));
  const key = new THREE.DirectionalLight(0xfff0dc, 2.2); key.position.set(-8, 14, 16); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -20, right: 20, top: 14, bottom: -14, near: 1, far: 60 }); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff9a70, 0.8); rim.position.set(10, 4, -10); scene.add(rim);
  const Z = 9;
  const ext = (pts, mat, z0 = -Z / 2) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(sh, { depth: Z, bevelEnabled: false, steps: 1 }); g.translate(0, 0, z0); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  // slab top line: y = f(x)
  const top = (x) => x < -3 ? -0.6 : -0.6 - (x + 3) * 0.62 - Math.max(0, x - 4) * 0.25;
  const slabPts = []; for (let x = -13; x <= 12; x += 0.5) slabPts.push([x, top(x)]); for (let x = 12; x >= -13; x -= 0.5) slabPts.push([x, top(x) - 1.3]);
  ext(slabPts, new THREE.MeshStandardMaterial({ color: 0x33506a, roughness: 0.6 }));
  // continental wedge above the slab, right of the trench
  const cont = [[-3, -0.6], [-1, 0.2], [2, 0.6], [4, 1.6], [5, 1.0], [7, 1.3], [12, 1.2], [12, -3.5]]; for (let x = 12; x >= -3; x -= 0.5) cont.push([x, Math.max(top(x) + 0.02, -3.5)]);
  ext(cont, new THREE.MeshStandardMaterial({ color: 0x6b5843, roughness: 0.9, flatShading: true }));
  // mantle under everything
  const mant = [[-13, -1.95], [12, -1.95]]; ext([[-13, -9], [12, -9], [12, -3.6], ...(() => { const a = []; for (let x = 12; x >= -13; x -= 0.5) a.push([x, Math.min(-1.95, top(x) - 1.32)]); return a; })()], new THREE.MeshStandardMaterial({ color: 0x3a1c14, roughness: 1, emissive: 0x200805 }));
  // ocean water above slab left of trench
  const sea = new THREE.Mesh(new THREE.BoxGeometry(10, 0.9, Z), new THREE.MeshStandardMaterial({ color: 0x1a5f88, transparent: true, opacity: 0.7, roughness: 0.2 })); sea.position.set(-8, -0.15, 0); scene.add(sea);
  // hypocenters along the slab
  const N = 220, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }), N); dots.renderOrder = 10; scene.add(dots);
  const HY = []; for (let i = 0; i < N; i++) { const x = -3.5 + Math.pow(hash01(i, 1), 0.8) * 15; const y = top(Math.min(x, 12)) - 0.2 - hash01(i, 2) * 0.6; HY.push([x, y, (hash01(i, 3) - 0.5) * (Z - 1), -y]); }
  const col = new THREE.Color(); HY.forEach(([, , , d], i) => { col.set(d < 2 ? 0xffb547 : d < 5 ? 0xff6a4d : 0xa08cff); dots.setColorAt(i, col); });
  // rupture
  const burst = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0.8, depthTest: false })); burst.renderOrder = 11; scene.add(burst);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffb547, transparent: true, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; scene.add(ring);
  const hyp = new THREE.Vector3(-0.6, top(-0.6) - 0.1, 0); const epi = new THREE.Vector3(-0.6, 0.35, 0);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const set = { scene, camera: cam, bloom: 0.3, bloomThreshold: 0.85, hyp, epi,
    update(t) {
      const benioff = t >= SC.benioff[0];
      const kd = benioff ? clamp((t - u(9)) / 3) : 0;
      HY.forEach(([x, y, z], i) => { const on = kd > hash01(i, 4) ? 1 : 0; v.set(x, y, z); s.setScalar(on); m4.compose(v, q, s); dots.setMatrixAt(i, m4); }); dots.instanceMatrix.needsUpdate = true;
      const tb = u(5) + 1.2; const b = !benioff && t > tb ? clamp((t - tb) / 1.2) : 0;
      burst.position.copy(hyp); burst.scale.setScalar(0.2 + b * 1.6); burst.material.opacity = b > 0 ? 0.85 * (1 - b) + 0.15 : 0; burst.visible = b > 0 || (!benioff && t > tb);
      if (!benioff && t > tb) { burst.material.opacity = Math.max(0.25, 0.85 * (1 - b)); burst.scale.setScalar(b < 1 ? 0.2 + b * 1.6 : 0.35 + 0.05 * Math.sin(t * 6)); }
      const rk = !benioff && t > tb ? ((t - tb) * 0.5) % 1 : 0; ring.position.set(epi.x, 0.45, 0); ring.scale.setScalar(0.5 + rk * 9); ring.material.opacity = rk > 0 ? (1 - rk) * 0.9 : 0;
      if (!benioff) { const a = -0.55 + (t - SC.tekto[0]) * 0.01; G3.lookFrom(cam, [Math.sin(a) * 30 - 2, 9, Math.cos(a) * 30], [0, -1.5, 0]); }
      else { const k = E.inOutCubic(prog(t, SC.benioff[0], SC.benioff[0] + 3)); const a = lerp(-0.55, -0.02, k); G3.lookFrom(cam, [Math.sin(a) * 34 + 1.5, lerp(9, -1.5, k), Math.cos(a) * 34], [1.5, -3.8, 0]); }
    } };
  return set;
}
const proj = (v3) => { const p = v3.clone().project(SLAB.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function sTekto(ctx, t) {
  scene(ctx, t, 'tekto', () => {
    G3.renderSet(ctx, SLAB, t, 0);
    show(ctx, t, u(3), u(6), () => label(ctx, 'GEMPA TEKTONIK  ·  BATAS LEMPENG', 200, 180, ACC, 22));
    // ruler analogy inset
    show(ctx, t, u(4), u(6), () => { panel(ctx, W - 620, 150, 480, 220, { acc: ACC }); const bend = Math.min(1, (t - u(4)) / 5); const snap = t > u(5) + 1.2; const cx = W - 380, cy = 270; ctx.strokeStyle = D.sand; ctx.lineWidth = 12; ctx.lineCap = 'round';
      if (!snap) { ctx.beginPath(); ctx.moveTo(cx - 180, cy); ctx.quadraticCurveTo(cx, cy - 90 * bend, cx + 180, cy); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(cx - 180, cy); ctx.lineTo(cx - 10, cy - 20); ctx.moveTo(cx + 10, cy - 20); ctx.lineTo(cx + 180, cy); ctx.stroke(); for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 30, cy - 20 + Math.sin(a) * 30); ctx.lineTo(cx + Math.cos(a) * 60, cy - 20 + Math.sin(a) * 60); ctx.stroke(); } }
      text(ctx, snap ? 'patah → energi dilepas' : 'energi tersimpan', W - 380, 345, fM(20, 700), snap ? ACC : D.muted, 'center'); });
    show(ctx, t, u(6), 1e9, () => { const [x, y] = proj(SLAB.hyp); leader(ctx, x, y, x + 220, y + 120, ACC); callout(ctx, x + 230, y + 180, 'HIPOSENTRUM', 'hypocenter', ACC); });
    show(ctx, t, u(7), 1e9, () => { const [x, y] = proj(SLAB.epi), [hx, hy] = proj(SLAB.hyp); ctx.setLineDash([8, 8]); ctx.strokeStyle = D.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(hx, hy); ctx.stroke(); ctx.setLineDash([]); leader(ctx, x, y, x - 200, y - 150, D.amber); callout(ctx, x - 210, y - 160, 'EPISENTRUM', 'epicenter', D.amber, { align: 'right' }); });
  }, { gridA: 0 });
}
function sBenioff(ctx, t) {
  scene(ctx, t, 'benioff', () => {
    G3.renderSet(ctx, SLAB, t, 0);
    show(ctx, t, u(8), 1e9, () => { label(ctx, 'ZONA SUBDUKSI', 200, 180, ACC, 22); text(ctx, 'Indo-Australia menunjam ke bawah Eurasia', 200, 230, fS(32, 500), D.fg); });
    show(ctx, t, u(10), 1e9, () => callout(ctx, 260, 560, 'DEKAT PALUNG', 'dangkal', D.amber));
    show(ctx, t, u(11), 1e9, () => callout(ctx, W - 200, 900, 'BAWAH JAWA', 'dalam · ratusan km', D.violet, { align: 'right' }));
    show(ctx, t, u(12), 1e9, () => { panel(ctx, W - 760, 140, 620, 130, { acc: ACC }); text(ctx, 'ZONA BENIOFF', W - 730, 186, fM(22, 700), ACC); text(ctx, 'Wadati–Benioff zone', W - 730, 240, fF(40), D.fg); });
    show(ctx, t, u(9) + 1, 1e9, () => { [['< 70 km', D.amber], ['70–300 km', D.ember], ['> 300 km', D.violet]].forEach(([s, c], i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(230, 760 + i * 44, 9, 0, 7); ctx.fill(); text(ctx, s, 254, 768 + i * 44, fM(22, 500), D.fg); }); text(ctx, 'KEDALAMAN', 220, 720, fM(18, 700), D.muted); });
  }, { gridA: 0 });
}
// ---------------------------------------------------------------- seismic waves
function sWaves(ctx, t) {
  scene(ctx, t, 'waves', () => {
    show(ctx, t, u(13), 1e9, () => label(ctx, 'GELOMBANG SEISMIK', 200, 180, ACC, 22));
    const rows = [[u(14), 'P', 'primer · paling cepat', 'menekan–meregang · padat & cair', D.amber, 0], [u(16), 'S', 'sekunder · lebih lambat', 'naik–turun · hanya padat', ACC, 1], [u(18), 'L / R', 'permukaan · Love & Rayleigh', 'paling merusak', D.violet, 2]];
    rows.forEach(([t0, n, a, b, col, kind], r) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const y = 330 + r * 230; ctx.save(); ctx.globalAlpha *= k;
      text(ctx, n, 200, y + 30, fS(64, 700), col); text(ctx, a, 200, y + 76, fM(20, 700), D.fg); text(ctx, b, 200, y + 106, fM(18, 500), D.muted);
      const x0 = 640, x1 = 1760, ph = (t - t0) * (kind === 0 ? 3 : kind === 1 ? 2 : 1.2);
      if (kind === 0) { for (let i = 0; i < 70; i++) { const base = x0 + i * (x1 - x0) / 70; const dx = 9 * Math.sin(i * 0.5 - ph * 4); ctx.fillStyle = col; ctx.fillRect(base + dx, y - 30, 3, 80); } }
      if (kind === 1) { const stop = t > u(17) + 1.5 ? 0.62 : 1; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); for (let x = x0; x <= lerp(x0, x1, stop); x += 6) { const yy = y + 10 + 36 * Math.sin((x - x0) / 40 - ph * 4); x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
        if (t > u(17) + 1.0) { const cx = lerp(x0, x1, 0.64); ctx.fillStyle = 'rgba(70,199,229,0.22)'; ctx.fillRect(cx, y - 40, x1 - cx, 100); text(ctx, 'CAIR', (cx + x1) / 2, y + 22, fM(26, 700), D.cyan, 'center'); } }
      if (kind === 2) { ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); for (let x = x0; x <= x1; x += 6) { const yy = y + 10 + 18 * Math.sin((x - x0) / 90 - ph * 3) + 10 * Math.sin((x - x0) / 30 - ph * 5); x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
      ctx.restore(); });
  });
}
// ---------------------------------------------------------------- Laska
function sLaska(ctx, t) {
  scene(ctx, t, 'laska', () => {
    // three traces at growing distance
    const k = pe(t, u(19), 2.5);
    [[1.2, 2.8, 'dekat'], [1.6, 4.6, 'sedang'], [2.0, 6.6, 'jauh']].forEach(([tp, ts, s], i) => { const y0 = 300 + i * 150; const x0 = 200, w = 900; ctx.fillStyle = D.line; ctx.fillRect(x0, y0, w, 1); scope(ctx, x0, y0, w, 60, tp, ts, 9, k, i === 2 ? ACC : D.amber, i + 2); text(ctx, s, x0 - 30, y0 + 8, fM(18, 700), D.muted, 'right');
      show(ctx, t, u(20), 1e9, () => { const px = x0 + w * tp / 9, sx = x0 + w * ts / 9; ctx.fillStyle = 'rgba(255,106,77,0.18)'; ctx.fillRect(px, y0 - 60, (sx - px) * pe(t, u(20) + i * 0.3, 0.6), 120); }); });
    show(ctx, t, u(21), 1e9, () => { panel(ctx, 1170, 230, 620, 470, { acc: ACC }); label(ctx, 'RUMUS LASKA', 1216, 290, ACC, 22); text(ctx, 'Jarak = ((S - P) - 1) × 1.000 km', 1200, 380, fM(28, 700), D.fg); text(ctx, 'S - P dalam menit', 1200, 430, fM(20, 500), D.muted); });
    show(ctx, t, u(23), 1e9, () => { text(ctx, 'P  08.14.20', 1200, 500, fM(30, 700), D.amber); text(ctx, 'S  08.17.35', 1200, 548, fM(30, 700), ACC); });
    show(ctx, t, u(24), 1e9, () => text(ctx, 'S - P = 3 mnt 15 dtk = 3,25 menit', 1200, 610, fM(28, 700), D.fg));
    show(ctx, t, u(25), 1e9, () => { text(ctx, '(3,25 - 1) × 1.000', 1200, 660, fM(28, 700), D.fg); panel(ctx, 200, 790, 900, 160, { acc: ACC }); text(ctx, 'JARAK EPISENTRUM', 236, 840, fM(20, 700), ACC); text(ctx, `${Math.round(2250 * pe(t, u(25) + 1.5, 1.5)).toLocaleString('id-ID')} km`, 236, 925, fS(76, 700), D.fg); });
  });
}
// ---------------------------------------------------------------- triangulation
function sTriang(ctx, t) {
  scene(ctx, t, 'triang', () => {
    const pr = G.mapProj({ x: 0, y: 0, w: W, h: H }, [94, 142, -16, -16 + 48 * H / W]);
    ctx.beginPath(); for (const r of IND) { r.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); } ctx.fillStyle = '#1A2731'; ctx.fill(); ctx.strokeStyle = '#3A5161'; ctx.lineWidth = 1.4; ctx.stroke();
    const EP = pr(101.5, -4.2); const ST = [['PADANG', 100.35, -0.95], ['JAKARTA', 106.8, -6.2], ['PALEMBANG', 104.75, -2.98]];
    ST.forEach(([n, lo, la], i) => { const [x, y] = pr(lo, la); const r = Math.hypot(EP[0] - x, EP[1] - y); const k = pe(t, u(28) + i * 0.5, 1.6); ctx.fillStyle = D.fg; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 10, y + 8); ctx.lineTo(x - 10, y + 8); ctx.fill(); text(ctx, n, x + 16, y - 10, fM(20, 700), D.fg);
      if (k > 0) { ctx.strokeStyle = [D.amber, D.cyan, D.violet][i]; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.stroke(); } });
    show(ctx, t, u(26), u(28), () => { const [x, y] = pr(106.8, -6.2); ctx.strokeStyle = D.amber; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(x, y, Math.hypot(EP[0] - x, EP[1] - y), 0, 7); ctx.stroke(); ctx.setLineDash([]); text(ctx, 'satu stasiun: jaraknya tahu, arahnya belum', W / 2, 960, fM(26, 700), D.fg, 'center'); });
    show(ctx, t, u(29), 1e9, () => { const p = 1 + 0.3 * Math.sin(t * 5); ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(EP[0], EP[1], 12 * p, 0, 7); ctx.fill(); leader(ctx, EP[0], EP[1], EP[0] + 80, EP[1] + 170, ACC); callout(ctx, EP[0] + 60, EP[1] + 260, 'EPISENTRUM', 'titik potong', ACC); });
    show(ctx, t, u(30), 1e9, () => { label(ctx, 'TRIANGULASI', 200, 180, ACC, 22); text(ctx, 'triangulation', 200, 228, fF(40), D.fg); });
  });
}
// ---------------------------------------------------------------- magnitude vs intensity
function sSkala(ctx, t) {
  scene(ctx, t, 'skala', () => {
    show(ctx, t, u(32), 1e9, () => { panel(ctx, 160, 200, 760, 740, { acc: D.amber }); text(ctx, 'MAGNITUDO', 196, 256, fM(22, 700), D.amber); text(ctx, 'magnitude', 196, 300, fF(36), D.fg); text(ctx, 'energi di sumber · 1 gempa = 1 nilai', 196, 344, fM(18, 500), D.muted);
      for (let m = 5; m <= 8; m++) { const i = m - 5; const kk = pe(t, u(33) + i * 0.4, 0.5); const hh = [24, 70, 160, 360][i] * kk; ctx.fillStyle = mix(D.amber, D.ember, i / 3); ctx.fillRect(250 + i * 160, 880 - hh, 110, hh); text(ctx, `M${m}`, 305 + i * 160, 916, fM(22, 700), D.fg, 'center'); if (i > 0 && kk > 0.6) text(ctx, '×32', 225 + i * 160, 880 - hh - 14, fM(18, 700), D.amber, 'center'); } });
    show(ctx, t, u(34), 1e9, () => { panel(ctx, 1000, 200, 760, 740, { acc: ACC }); text(ctx, 'INTENSITAS (MMI)', 1036, 256, fM(22, 700), ACC); text(ctx, 'intensity', 1036, 300, fF(36), D.fg); text(ctx, 'dampak di suatu tempat · I – XII', 1036, 344, fM(18, 500), D.muted);
      const cx = 1380, cy = 650; const R = ['VIII', 'VI', 'IV', 'II']; for (let i = 3; i >= 0; i--) { const kk = pe(t, u(35) + (3 - i) * 0.0 + i * 0.3, 0.6); const r = (60 + i * 70) * kk; ctx.fillStyle = mix(ACC, '#16232c', i / 3.3); ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.25, r, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; if (kk > 0.8) text(ctx, R[i], cx + (60 + i * 70) * 1.25 - 40, cy + 8, fM(22, 700), D.fg, 'center'); } ctx.fillStyle = D.fg; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 7); ctx.fill(); });
    show(ctx, t, u(31), u(32), () => headline(ctx, 'Kekuatan berbeda dengan dampak', W / 2, 560, 72, D.fg, t, u(31), 'center'));
  });
}

run({
  DUR, plates: [['benioff', 68], ['tekto', 42], ['tekto', 34]], code: 'B02-03', title: 'Gempa Bumi', sub: 'zona Benioff · gelombang P & S · rumus Laska · MMI', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 2: Bencana Geologi', next: 'B02-04 · Tsunami',
  gl: (t) => SC.tekto && t >= SC.tekto[0] && t < SC.benioff[1],
  SCN: [['hook', 0], ['tekto', 3], ['benioff', 8], ['waves', 13], ['laska', 19], ['triang', 26], ['skala', 31], ['soal', 36], ['jebakan', 41], ['ringkas', 46], ['outro', 48]],
  TERMS: [['Hiposentrum', 'hypocenter', '', 6], ['Episentrum', 'epicenter', '', 7], ['Zona Benioff', 'Wadati–Benioff zone', '', 12], ['Gelombang P', 'P wave (primary)', '', 14], ['Gelombang S', 'S wave (secondary)', '', 16],
    ['Gelombang permukaan', 'surface wave', '', 18], ['Triangulasi', 'triangulation', '', 30], ['Magnitudo', 'magnitude', '', 32], ['Intensitas (MMI)', 'Modified Mercalli Intensity', '', 34]],
  soal: {
    q: 'Seismogram di Stasiun Q mencatat gelombang P tiba pukul 08.14.20 dan gelombang S tiba pukul 08.17.35. Dengan rumus Laska, jarak episentrum dari Stasiun Q adalah …',
    opts: ['1.250 km', '2.000 km', '2.250 km', '3.250 km', '4.250 km'], ans: 2, optFs: 32,
    ansT: () => tw('jawabannya', u(40) - 0.3),
    steps: () => [[u(37), 'S - P = 3 mnt 15 dtk = 3,25 menit', 1, 32], [u(38), '3,25 - 1 = 2,25', 1, 32], [u(39), '2,25 × 1.000 km = 2.250 km', 0, 40]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(42), 'Magnitudo sama dengan intensitas', '1 gempa = 1 magnitudo, intensitasnya beda tiap tempat', u(43)], [u(44), 'Gelombang S menembus zat cair', 'S hanya lewat padat, tak menembus inti luar cair', u(45)]] },
  ringkas: { items: () => [[tw('lempeng', u(47)), 'Gempa tektonik di batas lempeng'], [tw('Benioff', u(47)), 'Zona Benioff makin dalam ke daratan'], [tw('Laska', u(47)), 'P tiba dulu · jarak dengan rumus Laska'], [tw('magnitudo', u(47)), 'Magnitudo berbeda dengan intensitas']] },
  scenes: { hook: sHook, tekto: sTekto, benioff: sBenioff, waves: sWaves, laska: sLaska, triang: sTriang, skala: sSkala },
  async init() {
    const W50 = await fetch('assets/world50.json').then((r) => r.json()); IND = G.subset(W50, [90, 146, -20, 14]);
    await G3.initGL({ exposure: 1.0 }); SLAB = slabSet();
  },
});
