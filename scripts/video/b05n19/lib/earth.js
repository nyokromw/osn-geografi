// earth.js — near-realistic terrain sets from real data (DEM + Sentinel-2) for Bab 2 films.
// One set = { scene, camera, bloom:0, update(t) }. Terrain units: 1 = 1 km, height in km * exaggeration.
import * as G3 from './gl.js';
import { Sky } from 'three/addons/objects/Sky.js';
const { THREE } = G3;

export async function loadEarth(name) {
  const meta = await fetch(`assets/${name}.json`).then((r) => r.json());
  const dem = new Float32Array(await fetch(`assets/${name}_dem.bin`).then((r) => r.arrayBuffer()));
  const tex = await new THREE.TextureLoader().loadAsync(`assets/${name}_tex.jpg`);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { meta, dem, tex };
}
function puffTexture(seed = 1) {
  // cauliflower billow: many lobes, lit from above (bright crown, dark belly), crisp-ish edges
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  let r0 = seed * 9301 + 49297; const rnd = () => ((r0 = (r0 * 9301 + 49297) % 233280) / 233280);
  const lobes = []; for (let i = 0; i < 34; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 62; lobes.push([128 + Math.cos(a) * d, 138 + Math.sin(a) * d * 0.75, 22 + rnd() * 30]); }
  lobes.sort((p, q) => q[1] - p[1]);
  for (const [cx, cy, rr] of lobes) { const g = x.createRadialGradient(cx - rr * 0.35, cy - rr * 0.45, rr * 0.05, cx, cy, rr);
    const lit = Math.max(0, Math.min(1, 1 - (cy - 70) / 140)); const hi = Math.round(150 + 95 * lit), lo = Math.round(70 + 60 * lit);
    g.addColorStop(0, `rgba(${hi},${hi - 4},${hi - 10},0.95)`); g.addColorStop(0.55, `rgba(${lo + 34},${lo + 30},${lo + 24},0.75)`); g.addColorStop(1, `rgba(${lo},${lo - 4},${lo - 10},0)`);
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let PUFFS = null;
// terrain + sky + light. opts: exag, sunEl (deg), sunAz (deg), fog, seaLevel (m) water plane or null
export function earthSet(E, { exag = 1.6, sunEl = 24, sunAz = 115, fogNear = 9, fogFar = 34, sea = null, exposure = 0.75 } = {}) {
  const { meta, dem, tex } = E; const N = meta.n; const KX = meta.kmx, KY = meta.kmy;
  const scene = new THREE.Scene(); const cam = G3.camera(38, 0.05, 600);
  // sky
  const sky = new Sky(); sky.scale.setScalar(500); sky.visible = false;
  { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#8fb2d4'); g.addColorStop(0.42, '#c6d6e4'); g.addColorStop(0.58, '#d2dde6'); g.addColorStop(1, '#d2dde6'); x.fillStyle = g; x.fillRect(0, 0, 4, 512); const bt = new THREE.CanvasTexture(c); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt; }
  const U = sky.material.uniforms; U.turbidity.value = 6; U.rayleigh.value = 1.6; U.mieCoefficient.value = 0.004; U.mieDirectionalG.value = 0.82;
  const sunV = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - sunEl), THREE.MathUtils.degToRad(sunAz)); U.sunPosition.value.copy(sunV);
  scene.fog = new THREE.Fog(0xd2dde6, fogNear, fogFar); sky.material.fog = false;
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x5a5040, 0.9));
  const sun = new THREE.DirectionalLight(0xfff2df, 2.6); sun.position.copy(sunV).multiplyScalar(80); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -KX * 0.6, right: KX * 0.6, top: KY * 0.6, bottom: -KY * 0.6, near: 1, far: 300 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun);
  // terrain mesh
  const geo = new THREE.PlaneGeometry(KX, KY, N - 1, N - 1); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, (dem[i] / 1000) * exag);
  geo.computeVertexNormals();
  const ovl = { value: null }, ovA = { value: 0 }, ovT = { value: -1 }, uT = { value: 0 };
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0 });
  mat.onBeforeCompile = (sh) => { sh.uniforms.ovl = ovl; sh.uniforms.ovA = ovA; sh.uniforms.ovT = ovT; sh.uniforms.uT = uT;
    sh.fragmentShader = 'uniform sampler2D ovl; uniform float ovA; uniform float ovT; uniform float uT;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if (ovT >= 0.0) { vec4 o = texture2D(ovl, vMapUv); float fa = smoothstep(ovT + 0.015, ovT - 0.015, o.r) * step(0.5, o.g); float fr = smoothstep(ovT - 0.05, ovT, o.r) * fa; float st = 0.5 + 0.5 * sin(vMapUv.y * 900.0 + vMapUv.x * 300.0 - uT * 6.0); vec3 mud = vec3(0.105, 0.088, 0.062) + 0.025 * st; diffuseColor.rgb = mix(diffuseColor.rgb, mix(mud, vec3(0.55, 0.52, 0.46), fr * 0.8), fa * 0.92); }\n else if (ovA > 0.0) { vec4 o = texture2D(ovl, vMapUv); diffuseColor.rgb = mix(diffuseColor.rgb, o.rgb, o.a * ovA); }\n'); };
  const terrain = new THREE.Mesh(geo, mat); terrain.receiveShadow = true; terrain.castShadow = true; scene.add(terrain);
  // apron so block edges never show: far plane tinted to the average texture, sits at the block's lowest height
  { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(tex.image, 0, 0, 1, 1); const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
    const ap = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ color: new THREE.Color(r / 255, g / 255, b / 255).convertSRGBToLinear(), roughness: 1 })); ap.rotation.x = -Math.PI / 2; ap.position.y = (meta.min / 1000) * exag - 0.01; ap.receiveShadow = true; scene.add(ap); }
  let water = null;
  if (sea !== null) { water = new THREE.Mesh(new THREE.PlaneGeometry(KX * 3, KY * 3), new THREE.MeshStandardMaterial({ color: 0x3d7f98, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.72 })); water.rotation.x = -Math.PI / 2; water.position.y = (sea / 1000) * exag; scene.add(water); }
  // geo helpers
  const [lo0, lo1, la0, la1] = meta.bbox;
  const h = (lon, lat) => { const fx = (lon - lo0) / (lo1 - lo0) * (N - 1), fy = (la1 - lat) / (la1 - la0) * (N - 1); const ix = Math.max(0, Math.min(N - 2, Math.floor(fx))), iy = Math.max(0, Math.min(N - 2, Math.floor(fy))); const ax = fx - ix, ay = fy - iy; const v = dem[iy * N + ix] * (1 - ax) * (1 - ay) + dem[iy * N + ix + 1] * ax * (1 - ay) + dem[(iy + 1) * N + ix] * (1 - ax) * ay + dem[(iy + 1) * N + ix + 1] * ax * ay; return v; };
  const xyz = (lon, lat, up = 0) => new THREE.Vector3((lon - lo0) / (lo1 - lo0) * KX - KX / 2, (h(lon, lat) / 1000) * exag + up, -((lat - la0) / (la1 - la0) * KY - KY / 2));
  const set = { scene, camera: cam, bloom: 0, terrain, water, sun, sky, ovl, ovA, ovT, uT, h, xyz, meta, exag, KX, KY, exposure, hooks: [],
    update(t) { G3.R.toneMappingExposure = exposure; uT.value = t; for (const f of set.hooks) f(t); } };
  return set;
}
// overlay canvas texture in the terrain's UV space (u = lon, v = lat). draw(ctx, w, h, px) with px(lon,lat)->[x,y]
export function overlay(set, draw, size = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  const [lo0, lo1, la0, la1] = set.meta.bbox; const px = (lon, lat) => [(lon - lo0) / (lo1 - lo0) * size, (la1 - lat) / (la1 - la0) * size];
  draw(x, size, size, px); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; return t;
}
// steepest-descent path over the DEM from a start point (a real valley)
export function descent(set, lon, lat, steps = 400, stepDeg = 0.0006) {
  const pts = [[lon, lat]]; let x = lon, y = lat;
  for (let i = 0; i < steps; i++) { let best = null, bh = set.h(x, y); for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; const nx = x + Math.cos(an) * stepDeg, ny = y + Math.sin(an) * stepDeg; const hh = set.h(nx, ny); if (hh < bh - 0.01) { bh = hh; best = [nx, ny]; } } if (!best) { // flat: keep heading
      const [px, py] = pts[Math.max(0, pts.length - 2)]; best = [x + (x - px), y + (y - py)]; }
    x = best[0]; y = best[1]; pts.push([x, y]); }
  return pts;
}
// soft volumetric-looking particle cloud (billboards). spec(i, t) -> {p: Vector3, s: size, a: alpha, c: grey 0..1} or null
export function puffs(set, n, spec, { lit = true } = {}) {
  PUFFS = PUFFS || [1, 2, 3, 4].map((k) => puffTexture(k));
  const mats = []; const group = new THREE.Group(); set.scene.add(group);
  const sprites = []; for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: PUFFS[i % 4], color: 0xffffff, transparent: true, depthWrite: false, fog: true }); const s = new THREE.Sprite(m); s.visible = false; group.add(s); sprites.push(s); }
  set.hooks.push((t) => { for (let i = 0; i < n; i++) { const r = spec(i, t); const s = sprites[i]; if (!r) { s.visible = false; continue; } s.visible = true; s.position.copy(r.p); s.scale.setScalar(r.s); s.material.opacity = r.a; const g = r.c ?? 0.75; s.material.color.setRGB(g, g * 0.97, g * 0.93); s.material.rotation = Math.sin(i * 1.7) * 0.25; } });
  return sprites;
}
export function lookAlong(set, from, to, roll = 0) { G3.lookFrom(set.camera, [from.x, from.y, from.z], [to.x, to.y, to.z], roll); }
// project a world point to screen
export function screen(set, v) { const p = v.clone().project(set.camera); return [(p.x + 1) / 2 * 1920, (1 - p.y) / 2 * 1080, p.z < 1]; }

// densify a hand-traced polyline (lon,lat) and snap each point sideways to the valley floor in the DEM
export function valley(set, pts, step = 0.0004, search = 0.003) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1]; const L = Math.hypot(c - a, d - b); const n = Math.max(1, Math.ceil(L / step));
    const nx = -(d - b) / L, ny = (c - a) / L;
    for (let k = 0; k < n; k++) { const x = a + (c - a) * k / n, y = b + (d - b) * k / n; let best = [x, y], bh = set.h(x, y); for (let s = -search; s <= search; s += search / 12) { const hh = set.h(x + nx * s, y + ny * s); if (hh < bh) { bh = hh; best = [x + nx * s, y + ny * s]; } } out.push(best); } }
  // light smoothing
  return out.map((p, i) => { const q = out.slice(Math.max(0, i - 3), i + 4); return [q.reduce((s, v) => s + v[0], 0) / q.length, q.reduce((s, v) => s + v[1], 0) / q.length]; });
}

// orbit camera around a geographic target: dist (km), az (deg, 0 = from south, 90 = from east), el (deg above horizon)
export function orbit(set, lon, lat, up, dist, az, el) { const c = set.xyz(lon, lat, up); const a = az * Math.PI / 180, b = el * Math.PI / 180;
  const p = new THREE.Vector3(c.x + Math.sin(a) * Math.cos(b) * dist, c.y + Math.sin(b) * dist, c.z + Math.cos(a) * Math.cos(b) * dist);
  const gy = (set.h((p.x + set.KX / 2) / set.KX * (set.meta.bbox[1] - set.meta.bbox[0]) + set.meta.bbox[0], set.meta.bbox[2] + (-p.z + set.KY / 2) / set.KY * (set.meta.bbox[3] - set.meta.bbox[2])) / 1000) * set.exag;
  p.y = Math.max(p.y, gy + 0.25); lookAlong(set, p, c); }

// moving surface streaks for the water plane (call once; then set.waterT(t) each frame)
export function waterTex(set, rep = 50) { if (!set.water) return; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { const y = (i * 53.7) % 256, x0 = (i * 97.3) % 256, l = 30 + (i * 13) % 70; x.strokeStyle = `rgba(170,185,195,${0.08 + (i % 5) * 0.03})`; x.lineWidth = 1.5 + (i % 3); x.beginPath(); x.moveTo(x0, y); x.bezierCurveTo(x0 + l * 0.3, y - 3, x0 + l * 0.7, y + 3, x0 + l, y); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; set.water.material.map = t; set.water.material.needsUpdate = true;
  set.waterT = (tt, sp = 1) => { t.offset.set(tt * 0.004 * sp, tt * 0.011 * sp); }; }

// inundation arrival map: BFS from the sea through land below maxH (m). r = arrival 0..1, g = 1 where flooded. Use with set.ovT (front 0..1).
export function arrival(set, dem, n, maxH = 10) { const D = new Float32Array(n * n).fill(-1); const q = []; for (let i = 0; i < n * n; i++) if (dem[i] <= 0) { D[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) { const i = q[h], x = i % n, y = (i / n) | 0; for (const [dx, dy, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const j = Y * n + X; if (D[j] >= 0 || dem[j] > maxH) continue; D[j] = D[i] + c; q.push(j); } }
  let mx = 1; for (let i = 0; i < n * n; i++) if (D[i] > mx) mx = D[i];
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); const im = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const fl = D[i] > 0; im.data[i * 4] = fl ? Math.round(D[i] / mx * 255) : 255; im.data[i * 4 + 1] = fl ? 255 : 0; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.flipY = true; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return { tex: t, max: mx }; }
