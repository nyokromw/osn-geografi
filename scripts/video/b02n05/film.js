// B02-05 · Gunung Api · OSNGEO.id — Bab 2 near-realistic (real DEM + Sentinel-2 of Merapi).
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import { tw, U_ } from './lib/common.js';
import * as G from './lib/geo.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, panel, label, callout, leader, headline, cap } from './lib/kit3.js';
const { THREE } = G3;
const { W, H, E, prog, lerp, clamp, text, rrect, hash01, mix } = M;
const DUR = 216.4;
const ACC = D.ember;
let S = null, GEN = null, LAH = null, IND = null, TEX_KRB = null, TEX_LAH = null;
const SUM = [110.4456, -7.541];
const GENDOL = [[110.4456, -7.541], [110.452, -7.555], [110.4605, -7.575], [110.4675, -7.595], [110.473, -7.615], [110.478, -7.64], [110.482, -7.665], [110.486, -7.69], [110.49, -7.715], [110.493, -7.735]];
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const ease = E.inOutSine;
// camera keys per scene: [t0, t1, from(lon,lat,hkm), to(lon,lat,hkm)] in geo coords
function geoCam(t, a, b, fA, tA, fB, tB) { const k = ease(clamp((t - a) / (b - a))); const f = [lerp(fA[0], fB[0], k), lerp(fA[1], fB[1], k), lerp(fA[2], fB[2], k)], g = [lerp(tA[0], tB[0], k), lerp(tA[1], tB[1], k), lerp(tA[2], tB[2], k)];
  const P = S.xyz(f[0], f[1], 0); P.y = Math.max(P.y + 0.3, f[2]); const Q = S.xyz(g[0], g[1], g[2]); EA.lookAlong(S, P, Q); }
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
// state the 3-D world reads: which flows are on
const FX = { flow: -1, ash: -1, dome: 0 };

function build() {
  GEN = EA.valley(S, GENDOL, 0.0004, 0.0012).map(([a, b]) => S.xyz(a, b, 0));
  const N = 650;
  EA.puffs(S, N, (i, t) => { if (FX.flow < 0 || t < FX.flow) return null; const L = Math.min(GEN.length, 330); const head = Math.min(L - 1, Math.floor((t - FX.flow) * 34)); const k = Math.floor(((i * 0.618) % 1) * head); const p = GEN[k].clone(); const age = (head - k) / 50;
    const sz = 0.28 + Math.min(1.5, age * 0.6) + ((i * 7) % 5) * 0.04; const sp = 0.12 + Math.min(0.9, age * 0.35);
    p.x += Math.sin(i * 1.3) * sp; p.z += Math.cos(i * 2.1) * sp; p.y += sz * 0.35 + Math.min(1.4, age * 0.45) * ((i % 7) / 7); return { p, s: sz, a: Math.max(0, 0.85 - age * 0.12), c: 0.86 }; });
  // ash column from the summit
  const top = S.xyz(SUM[0], SUM[1], 0);
  EA.puffs(S, 260, (i, t) => { if (FX.ash < 0 || t < FX.ash) return null; const life = ((t - FX.ash) * 0.08 + hash01(i, 3)) % 1; const on = (t - FX.ash) * 0.08 > hash01(i, 3) - 1 + life * 0; const h = life * 7; const p = top.clone(); p.y += 0.2 + h; p.x += Math.sin(i * 2.3) * (0.2 + h * 0.18) + h * 0.35; p.z += Math.cos(i * 1.7) * (0.2 + h * 0.18);
    return { p, s: 0.45 + h * 0.35, a: Math.min(1, (t - FX.ash) * 0.8) * 0.8 * (1 - Math.pow(life, 4)), c: 0.72 }; });
  // lava dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9a8f84, roughness: 1, flatShading: true }));
  { const g = dome.geometry.attributes.position; for (let i = 0; i < g.count; i++) { const n = 1 + 0.15 * Math.sin(g.getX(i) * 40) * Math.cos(g.getZ(i) * 37); g.setXYZ(i, g.getX(i) * n, g.getY(i) * n, g.getZ(i) * n); } dome.geometry.computeVertexNormals(); }
  dome.position.copy(top); dome.position.y -= 0.02; dome.castShadow = true; S.scene.add(dome);
  S.hooks.push((t) => { dome.visible = FX.dome > 0; dome.scale.set(1, FX.dome, 1); });
  // overlays
  const Lp = EA.valley(S, GENDOL, 0.0004, 0.0012);
  TEX_LAH = (k) => EA.overlay(S, (x, w, h, px) => { const n = Math.floor(Lp.length * k); if (n < 2) return; x.strokeStyle = 'rgba(126,98,70,0.95)'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); for (let i = Math.floor(Lp.length * 0.35); i < n; i++) { const [a, b] = px(Lp[i][0], Lp[i][1]); i === Math.floor(Lp.length * 0.35) ? x.moveTo(a, b) : x.lineTo(a, b); } x.stroke(); });
  TEX_KRB = EA.overlay(S, (x, w, h, px) => { const km = (d) => d / 111; const zone = (rk, col) => { x.fillStyle = col; x.beginPath(); for (let a = 0; a <= 64; a++) { const an = a / 64 * Math.PI * 2; const s = Math.sin(an), c = Math.cos(an); const r = rk * (1 + 0.35 * Math.max(0, -s) * (c > -0.2 ? 1 : 0.6)); const [X, Y] = px(SUM[0] + c * km(r), SUM[1] + s * km(r)); a ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.closePath(); x.fill(); };
    zone(13, 'rgba(242,204,64,0.38)'); zone(9, 'rgba(240,140,50,0.42)'); zone(5, 'rgba(214,58,40,0.48)'); });
  S.ovl.value = TEX_KRB;
}

// ---------------------------------------------------------------- 3-D scenes
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => {
    FX.flow = u(0) - 0.5; FX.ash = u(0) - 3; FX.dome = 0; S.ovA.value = 0;
    geoCam(t, 3, SC.hook[1], [110.56, -7.69, 5.2], [110.455, -7.57, 0.4], [110.55, -7.71, 4.6], [110.46, -7.6, 0.2]);
    G3.renderSet(ctx, S, t, 0);
    show(ctx, t, u(0) + 0.3, u(1), () => cap(ctx, t, u(0) + 0.3, 'MERAPI · NOVEMBER 2010', 'Awan panas Kali Gendol'));
    show(ctx, t, tw('lima', u(0)), 1e9, () => { const [x, y] = scr(110.478, -7.64, 0.6); leader(ctx, x, y, x + 120, y - 160, '#ffffff'); callout(ctx, x + 130, y - 170, 'JARAK LUNCUR', '± 15 km', ACC); });
    show(ctx, t, u(1), 1e9, () => callout(ctx, 64, 300, 'KECEPATAN', '> 100 km/jam', ACC));
    show(ctx, t, tw('suhunya', u(1)), 1e9, () => callout(ctx, 64, 420, 'SUHU', 'ratusan °C', ACC));
    show(ctx, t, u(3), 1e9, () => { panel(ctx, W / 2 - 470, 930, 940, 90, { acc: ACC }); text(ctx, 'selamat = sudah pergi sebelum awan panas datang', W / 2, 988, fS(32, 600), D.fg, 'center'); });
  }, { bg: false });
}
function sDome(ctx, t) {
  scene(ctx, t, 'dome', () => {
    const col = t > u(15); FX.dome = col ? Math.max(0.35, 1 - (t - u(15)) * 0.6) : Math.min(1, (t - u(14)) * 0.6 + 0.2); FX.flow = col ? u(15) : -1; FX.ash = -1; S.ovA.value = 0;
    geoCam(t, SC.dome[0], SC.dome[1], [110.405, -7.57, 5.4], [110.4456, -7.541, 0.1], [110.41, -7.585, 5.0], [110.4456, -7.541, 0.1]);
    G3.renderSet(ctx, S, t, 0);
    cap(ctx, t, u(13), 'TIPE LETUSAN', 'Tipe Merapi');
    show(ctx, t, u(14), 1e9, () => { const [x, y] = scr(SUM[0], SUM[1], 0.35); leader(ctx, x, y, x + 200, y - 120, '#ffffff'); callout(ctx, x + 210, y - 130, 'KUBAH LAVA', 'lava dome', ACC); });
    show(ctx, t, u(16), 1e9, () => { panel(ctx, W / 2 - 330, 930, 660, 90, { acc: ACC }); text(ctx, 'kubah runtuh → awan panas guguran', W / 2, 988, fS(32, 600), D.fg, 'center'); });
  }, { bg: false });
}
function sBahaya(ctx, t) {
  scene(ctx, t, 'bahaya', () => {
    const lah = t >= u(20) - 0.2;
    FX.flow = lah ? -1 : u(18); FX.ash = lah ? -1 : u(17); FX.dome = 0;
    if (lah) { const k = clamp((t - u(21)) / 6); S.ovl.value = TEX_LAH(Math.max(0.36, k)); S.ovA.value = 1; } else S.ovA.value = 0;
    if (!lah) geoCam(t, SC.bahaya[0], u(20), [110.52, -7.6, 5.2], [110.45, -7.56, 1.4], [110.53, -7.62, 4.8], [110.455, -7.57, 1.2]);
    else geoCam(t, u(20), SC.bahaya[1], [110.53, -7.73, 2.6], [110.485, -7.68, 0.2], [110.525, -7.7, 2.2], [110.48, -7.66, 0.2]);
    G3.renderSet(ctx, S, t, 0);
    if (!lah) {
      cap(ctx, t, u(18), 'BAHAYA PRIMER', 'Datang saat letusan');
      const L = [['awan panas · pyroclastic flow', tw('awan', u(19)), 110.465, -7.59, 0.5], ['wedhus gembel', tw('wedhus', u(19)), 110.472, -7.61, 0.9], ['abu vulkanik', tw('abu', u(19)), SUM[0] + 0.02, SUM[1], 4.5], ['lontaran batu pijar', tw('lontaran', u(19)), SUM[0] - 0.004, SUM[1] - 0.003, 1.8], ['gas beracun', tw('gas', u(19)), SUM[0] - 0.012, SUM[1] + 0.004, 0.8]];
      L.forEach(([s, t0, lo, la, up], i) => show(ctx, t, t0, 1e9, () => { const [x, y] = scr(lo, la, up); const dx = i % 2 ? 180 : -180; leader(ctx, x, y, x + dx, y - 90, '#ffffff'); ctx.font = fS(26, 600); const w = ctx.measureText(s).width + 40; panel(ctx, dx > 0 ? x + dx : x + dx - w, y - 130, w, 56, { acc: ACC }); text(ctx, s, (dx > 0 ? x + dx : x + dx - w) + 22, y - 93, fS(26, 600), D.fg); }));
    } else {
      cap(ctx, t, u(20), 'BAHAYA SEKUNDER', 'Lahar');
      show(ctx, t, u(21), 1e9, () => { panel(ctx, W - 640, 880, 576, 140, { acc: D.sand }); text(ctx, 'material letusan + air hujan', W - 610, 935, fS(30, 600), D.fg); text(ctx, 'mengalir deras di alur sungai', W - 610, 985, fS(30, 600), D.muted); });
    }
  }, { bg: false });
}
function sKRB(ctx, t) {
  scene(ctx, t, 'krb', () => {
    FX.flow = -1; FX.ash = -1; FX.dome = 0; S.ovl.value = TEX_KRB; S.ovA.value = pe(t, u(22) + 0.5, 1.2);
    geoCam(t, SC.krb[0], SC.krb[1], [110.47, -7.73, 16], [110.452, -7.585, 0], [110.5, -7.72, 14], [110.452, -7.585, 0]);
    G3.renderSet(ctx, S, t, 0);
    cap(ctx, t, u(22), 'TATA RUANG', 'Kawasan Rawan Bencana (KRB)');
    const Z = [[u(23), 'KRB III', 'awan panas · lava · batu pijar · gas', 'rgb(214,58,40)'], [u(24), 'KRB II', 'awan panas · lahar · lontaran batu', 'rgb(240,140,50)'], [u(25), 'KRB I', 'lahar · perluasan awan panas', 'rgb(222,184,40)']];
    Z.forEach(([t0, n, d, col], i) => show(ctx, t, t0, 1e9, () => { const y = 330 + i * 150; panel(ctx, W - 640, y, 576, 124, { acc: col }); text(ctx, n, W - 610, y + 52, fS(38, 700), D.fg); text(ctx, d, W - 610, y + 96, fS(24, 500), D.muted); }));
    show(ctx, t, u(22) + 1, 1e9, () => text(ctx, 'zona disederhanakan dari peta KRB resmi', 64, H - 40, fM(16, 500), '#ffffff'));
  }, { bg: false });
}
// ---------------------------------------------------------------- 2-D scenes (light paper)
const VOLC = [[95.3, 5.4], [97.6, 3.2], [98.4, 3.17], [101.26, -1.06], [101.68, -2.27], [103.62, -4.03], [104.45, -5.0], [105.42, -6.1], [106.74, -6.77], [107.63, -7.32], [107.72, -6.77], [108.06, -7.24], [108.38, -7.29], [109.21, -7.24], [109.92, -7.2], [110.44, -7.54], [111.19, -7.62], [112.31, -7.93], [112.92, -7.94], [113.34, -8.0], [114.04, -8.13], [114.24, -8.06], [115.38, -8.24], [115.51, -8.34], [116.47, -8.42], [118.0, -8.25], [119.07, -8.22], [121.71, -8.73], [122.45, -8.54], [123.59, -8.36]];
function sMagma(ctx, t) {
  scene(ctx, t, 'magma', () => {
    const pr = G.mapProj({ x: 0, y: 140, w: W, h: H - 140 }, [94, 128, -12.5, -12.5 + 34 * (H - 140) / W]);
    ctx.fillStyle = '#D5E3EA'; ctx.fillRect(0, 140, W, H - 140);
    ctx.beginPath(); for (const r of IND) { r.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); } ctx.fillStyle = '#ECE5D4'; ctx.fill(); ctx.strokeStyle = '#B9AE98'; ctx.lineWidth = 1.2; ctx.stroke();
    const k = pe(t, u(5), 2); ctx.strokeStyle = '#6E8796'; ctx.lineWidth = 4; ctx.setLineDash([16, 10]); ctx.beginPath(); [[94, 2], [96.5, -3], [101, -7.6], [106, -10.4], [112, -11.2], [120, -11.6], [126, -11]].forEach(([lo, la], i) => { const [x, y] = pr(lo, la); if (i / 6 > k) return; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]);
    show(ctx, t, u(5) + 1, 1e9, () => { const [x, y] = pr(107, -11.3); text(ctx, 'palung · subduksi', x, y, fM(22, 700), '#4F6877', 'center'); });
    const kv = clamp((t - u(6)) / 3); VOLC.forEach(([lo, la], i) => { if (i / VOLC.length > kv) return; const [x, y] = pr(lo, la); ctx.fillStyle = ACC; ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x + 9, y + 6); ctx.lineTo(x - 9, y + 6); ctx.closePath(); ctx.fill(); });
    show(ctx, t, u(6), 1e9, () => text(ctx, 'gunung api berjajar sejajar palung: Sumatra · Jawa · Nusa Tenggara', W / 2, 1040, fS(28, 600), D.fg, 'center'));
    headline(ctx, 'Dari mana magma datang?', 160, 100, 56, D.fg, t, u(4));
    // inset cross-section
    show(ctx, t, u(5), 1e9, () => { const x0 = 1260, y0 = 200; panel(ctx, x0, y0, 600, 330, {}); ctx.save(); rrect(ctx, x0, y0, 600, 330, 10); ctx.clip();
      ctx.fillStyle = '#BFD7E3'; ctx.fillRect(x0, y0 + 90, 240, 60); ctx.fillStyle = '#8FA7B5'; ctx.beginPath(); ctx.moveTo(x0, y0 + 150); ctx.lineTo(x0 + 240, y0 + 150); ctx.lineTo(x0 + 520, y0 + 330); ctx.lineTo(x0 + 400, y0 + 330); ctx.lineTo(x0, y0 + 190); ctx.fill();
      ctx.fillStyle = '#CDB993'; ctx.beginPath(); ctx.moveTo(x0 + 240, y0 + 150); ctx.lineTo(x0 + 330, y0 + 110); ctx.lineTo(x0 + 400, y0 + 40); ctx.lineTo(x0 + 450, y0 + 110); ctx.lineTo(x0 + 600, y0 + 110); ctx.lineTo(x0 + 600, y0 + 330); ctx.lineTo(x0 + 520, y0 + 330); ctx.fill();
      const ph = (t * 0.4) % 1; for (let i = 0; i < 6; i++) { const f = (ph + i / 6) % 1; const x = lerp(x0 + 450, x0 + 400, f), y = lerp(y0 + 300, y0 + 60, f); ctx.fillStyle = `rgba(200,69,43,${Math.sin(f * Math.PI)})`; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); }
      ctx.restore(); text(ctx, 'lempeng samudra menunjam & meleleh', x0 + 20, y0 + 312, fM(16, 700), D.fg); });
  });
}
function chamber(ctx, x0, y0, t, thick, t0) {
  // cross-section of a vent; thick=false: runny lava, bubbles escape; thick=true: gas trapped then burst
  ctx.save(); rrect(ctx, x0, y0, 760, 560, 10); ctx.clip(); ctx.fillStyle = '#E9EEF1'; ctx.fillRect(x0, y0, 760, 560);
  ctx.fillStyle = '#B8A27F'; ctx.beginPath(); ctx.moveTo(x0, y0 + 560); ctx.lineTo(x0, y0 + 430); ctx.lineTo(x0 + 330, thick ? y0 + 150 : y0 + 330); ctx.lineTo(x0 + 430, thick ? y0 + 150 : y0 + 330); ctx.lineTo(x0 + 760, y0 + 430); ctx.lineTo(x0 + 760, y0 + 560); ctx.fill();
  ctx.fillStyle = thick ? '#B44A2E' : '#E07A2E'; ctx.fillRect(x0 + 350, (thick ? y0 + 160 : y0 + 340), 60, 400);
  const lt = t - t0;
  if (!thick) { for (let i = 0; i < 10; i++) { const f = ((lt * 0.5 + i / 10) % 1); circlef(ctx, x0 + 365 + (i % 3) * 14, lerp(y0 + 540, y0 + 340, f), 6, 'rgba(255,255,255,0.8)'); }
    const fl = clamp(lt / 4); ctx.fillStyle = '#E07A2E'; ctx.beginPath(); ctx.moveTo(x0 + 350, y0 + 335); ctx.quadraticCurveTo(x0 + 200, y0 + 370, x0 + 350 - 300 * fl, y0 + 400 + 40 * fl); ctx.lineTo(x0 + 350, y0 + 360); ctx.fill(); ctx.beginPath(); ctx.moveTo(x0 + 410, y0 + 335); ctx.quadraticCurveTo(x0 + 560, y0 + 370, x0 + 410 + 300 * fl, y0 + 400 + 40 * fl); ctx.lineTo(x0 + 410, y0 + 360); ctx.fill(); }
  else { const cyc = (lt % 5) / 5; const burst = cyc > 0.75; for (let i = 0; i < 14; i++) { const y = lerp(y0 + 540, y0 + 190, ((i * 0.37) % 1) * Math.min(1, cyc * 1.3)); circlef(ctx, x0 + 362 + (i % 3) * 16, y, 4 + cyc * 6, 'rgba(255,255,255,0.85)'); }
    if (burst) { const b = (cyc - 0.75) / 0.25; for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (hash01(i, 2) - 0.5) * 1.6; const r = b * (120 + hash01(i, 3) * 220); circlef(ctx, x0 + 380 + Math.cos(a) * r, y0 + 150 + Math.sin(a) * r, 10 + hash01(i, 4) * 18, `rgba(110,104,98,${1 - b * 0.6})`); } } }
  ctx.restore(); ctx.strokeStyle = D.line; ctx.lineWidth = 2; rrect(ctx, x0, y0, 760, 560, 10); ctx.stroke();
}
function circlef(ctx, x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function sTipe(ctx, t) {
  scene(ctx, t, 'tipe', () => {
    headline(ctx, 'Kekentalan magma & kandungan gas', 160, 150, 56, D.fg, t, u(7));
    show(ctx, t, u(8) - 0.2, 1e9, () => { chamber(ctx, 160, 260, t, false, u(8)); text(ctx, 'EFUSIF', 160, 870, fM(22, 700), D.cyan); text(ctx, 'effusive eruption', 160, 912, fF(34), D.cyan); text(ctx, 'magma encer · gas sedikit · lava meleleh (Hawaii)', 160, 960, fS(26, 500), D.muted); });
    show(ctx, t, u(10) - 0.2, 1e9, () => { chamber(ctx, 1000, 260, t, true, u(10)); text(ctx, 'EKSPLOSIF', 1000, 870, fM(22, 700), ACC); text(ctx, 'explosive eruption', 1000, 912, fF(34), ACC); text(ctx, 'magma kental · gas terperangkap · meledak', 1000, 960, fS(26, 500), D.muted); });
    show(ctx, t, u(12), 1e9, () => { panel(ctx, 1000, 1000, 760, 60, { acc: ACC }); text(ctx, 'sebagian besar gunung api Indonesia: eksplosif', 1030, 1040, fS(26, 600), D.fg); });
  });
}
function sStatus(ctx, t) {
  scene(ctx, t, 'status', () => {
    headline(ctx, 'Empat tingkat status gunung api', 160, 150, 56, D.fg, t, u(26));
    show(ctx, t, u(26), 1e9, () => text(ctx, 'PVMBG · Pusat Vulkanologi dan Mitigasi Bencana Geologi', 162, 200, fM(20, 700), D.muted));
    const L = [['I', 'NORMAL', '#3E9D5C'], ['II', 'WASPADA', '#E2B42C'], ['III', 'SIAGA', '#E07A2E'], ['IV', 'AWAS', '#C8452B']];
    L.forEach(([n, s, col], i) => { const t0 = tw(s.toLowerCase(), u(27)); const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 160 + i * 410, y = 760 - i * 110; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; rrect(ctx, x, y - 120 * (1 - k) * 0, 380, 1000 - y - 60, 10); ctx.fill(); text(ctx, `LEVEL ${n}`, x + 28, y + 48, fM(22, 700), '#ffffff'); text(ctx, s, x + 28, y + 110, fS(56, 700), '#ffffff'); ctx.restore(); });
    show(ctx, t, u(28), 1e9, () => { panel(ctx, 1000, 260, 760, 110, { acc: '#C8452B' }); text(ctx, 'AWAS: warga di zona bahaya wajib mengungsi', 1030, 328, fS(30, 600), D.fg); });
  });
}
function sPrekursor(ctx, t) {
  scene(ctx, t, 'prekursor', () => {
    headline(ctx, 'Tanda awal letusan · prekursor', 160, 150, 56, D.fg, t, u(29));
    const P = [[tw('gempa', u(31)), 'gempa vulkanik makin sering', 0], [tw('menggembung', u(31)), 'tubuh gunung menggembung', 1], [tw('belerang', u(31)), 'gas SO2 meningkat', 2], [tw('suhu', u(31)), 'suhu kawah naik', 3]];
    P.forEach(([t0, s, kind], i) => { const k = pe(t, t0 - 0.2, 0.5); if (k <= 0) return; const x = 160 + i * 410, y = 300; ctx.save(); ctx.globalAlpha *= k; panel(ctx, x, y, 380, 560, { acc: ACC }); const lt = t - t0;
      if (kind === 0) for (let d = 0; d < 10; d++) { const h = 20 + d * d * 3.2 * Math.min(1, lt / 2); ctx.fillStyle = mix('#E2B42C', ACC, d / 9); ctx.fillRect(x + 30 + d * 32, y + 420 - h, 22, h); }
      if (kind === 1) { const g = Math.min(1, lt / 3) * 26; ctx.fillStyle = '#B8A27F'; ctx.beginPath(); ctx.moveTo(x + 30, y + 420); ctx.quadraticCurveTo(x + 190, y + 120 - g, x + 350, y + 420); ctx.fill(); ctx.setLineDash([8, 6]); ctx.strokeStyle = D.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 30, y + 420); ctx.quadraticCurveTo(x + 190, y + 120, x + 350, y + 420); ctx.stroke(); ctx.setLineDash([]); }
      if (kind === 2) { const v = Math.min(1, lt / 3); ctx.strokeStyle = D.line2; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(x + 190, y + 300, 110, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = ACC; ctx.beginPath(); ctx.arc(x + 190, y + 300, 110, Math.PI, Math.PI + Math.PI * (0.2 + 0.7 * v)); ctx.stroke(); text(ctx, 'SO2', x + 190, y + 290, fS(44, 700), D.fg, 'center'); }
      if (kind === 3) { const v = Math.min(1, lt / 3); ctx.fillStyle = D.line; rrect(ctx, x + 170, y + 110, 40, 280, 20); ctx.fill(); ctx.fillStyle = ACC; rrect(ctx, x + 170, y + 390 - 280 * (0.3 + 0.6 * v), 40, 280 * (0.3 + 0.6 * v), 20); ctx.fill(); ctx.beginPath(); ctx.arc(x + 190, y + 400, 36, 0, 7); ctx.fill(); }
      text(ctx, s, x + 26, y + 520, fS(26, 600), D.fg); ctx.restore(); });
  });
}

// thumbnail hero (plates only)
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const T = 60; FX.flow = T - 9; FX.ash = T - 25; FX.dome = 0; S.ovA.value = 0;
  const C = [[[110.53, -7.66, 3.2], [110.455, -7.565, 1.6]], [[110.50, -7.60, 2.4], [110.452, -7.56, 1.2]], [[110.56, -7.69, 5.0], [110.46, -7.585, 0.9]]][k];
  geoCam(0, 0, 1, C[0], C[1], C[0], C[1]); G3.renderSet(ctx, S, T, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B02-05', title: 'Gunung Api', sub: 'tipe letusan · awan panas & lahar · KRB · status', accent: ACC,
  lt: 'Bab 2 Mitigasi Bencana · Tahap 2: Bencana Geologi', next: 'B02-06 · Gerakan Massa dan Likuifaksi',
  gl: (t) => ['hook', 'dome', 'bahaya', 'krb'].some((n) => SC[n] && t >= SC[n][0] && t < SC[n][1]),
  SCN: [['hook', 0], ['magma', 4], ['tipe', 7], ['dome', 13], ['bahaya', 17], ['krb', 22], ['status', 26], ['prekursor', 29], ['soal', 32], ['jebakan', 36], ['ringkas', 41], ['outro', 43]],
  TERMS: [['Letusan efusif', 'effusive eruption', '', 9], ['Letusan eksplosif', 'explosive eruption', '', 11], ['Kubah lava', 'lava dome', '', 14], ['Awan panas', 'pyroclastic flow', '', 19], ['Lahar', 'lahar (volcanic mudflow)', '', 21],
    ['Kawasan Rawan Bencana', 'KRB · hazard zone', '', 22], ['Prekursor', 'precursor', '', 30]],
  soal: {
    q: 'Pada peta Kawasan Rawan Bencana gunung api, wilayah yang sering terlanda awan panas, aliran lava, lontaran batu pijar, dan gas beracun adalah …',
    opts: ['KRB I', 'KRB II', 'KRB III', 'Zona aman', 'Zona lahar'], ans: 2, optFs: 32,
    ansT: () => tw('jawabannya', u(35) - 0.3),
    steps: () => [[u(33), 'awan panas, lava, batu pijar, gas', 0, 32], [tw('dekat', u(33)), '= paling dekat kawah', 1, 34], [u(34), 'KRB III', 0, 48]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(37), 'Lahar sama dengan lava', 'Lava = batuan cair panas · lahar = aliran lumpur & batu', u(38)], [u(39), 'Siaga lebih tinggi dari Awas', 'Siaga = level III · Awas = level IV (tertinggi)', u(40)]] },
  ringkas: { items: () => [[tw('eksplosif', u(42)), 'Eksplosif: magma kental, kaya gas'], [tw('primer', u(42)), 'Primer saat letusan · lahar sesudahnya'], [tw('KRB', u(42)), 'Ruang diatur dengan KRB I–III'], [tw('Normal', u(42)), 'Status: Normal · Waspada · Siaga · Awas']] },
  scenes: { hero: sHero, hook: sHook, magma: sMagma, tipe: sTipe, dome: sDome, bahaya: sBahaya, krb: sKRB, status: sStatus, prekursor: sPrekursor },
  async init() {
    const W50 = await fetch('assets/world50.json').then((r) => r.json()); IND = G.subset(W50, [90, 130, -14, 8]);
    await G3.initGL({ exposure: 0.75 }); const Ed = await EA.loadEarth('merapi'); S = EA.earthSet(Ed, { exag: 1.4, sunEl: 26, sunAz: 105 }); build();
  },
});
