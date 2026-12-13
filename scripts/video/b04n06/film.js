// B04-06 · Suksesi, Keanekaragaman Hayati, dan Jasa Ekosistem · OSNGEO.id — Bab 4 (kit4): Krakatau 1883 (3-D), suksesi primer vs sekunder, tiga tingkat biodiversitas, megabiodiversitas & hotspot, HIPPO, IUCN, empat jasa ekosistem MEA.
import * as M from './lib/motion.js';
import * as G3 from './lib/gl.js';
import * as EA from './lib/earth.js';
import * as G from './lib/geo.js';
import * as I from './lib/icons.js';
import * as R from './lib/res.js';
import * as N from './lib/energy.js';
import * as B from './lib/bio.js';
import { tw } from './lib/common.js';
import { run, SC, D, fS, fM, fF, pe, u, show, scene, PL, panel, headline, cap, pop, tag, topo, flow, drawOn } from './lib/kit4.js';
const { W, H, E, lerp, clamp, text, rrect, hash01 } = M;
const DUR = 359.6;
const ACC = '#3E8A4A', GRN = '#2F8A55', RED = '#C8452B', SEA = '#1F7FA8', DARK = '#1C2A30', SUN = '#E9A520', SOIL = '#7A5A3C', ROCK = '#5E5A55';
let S = null, IND = null;
const ease = E.inOutSine;
const scr = (lon, lat, up = 0) => EA.screen(S, S.xyz(lon, lat, up));
const pill = (ctx, s, x, y, col, size = 26) => { ctx.font = fS(size, 700); const w = ctx.measureText(s).width + size * 1.4; ctx.fillStyle = col; rrect(ctx, x - w / 2, y - size, w, size * 1.7, size * 0.85); ctx.fill(); text(ctx, s, x, y + size * 0.3, fS(size, 700), '#fff', 'center'); };
const SUNDA = [[95, 5.5], [97.5, 8], [104, 8], [109, 8], [116.5, 7.6], [119, 5.2], [118.6, 1.2], [117.6, -1.2], [117, -4.2], [116.4, -7], [115.75, -8.9], [112, -8.7], [108, -8.1], [105, -7], [102, -5], [99, -2.5], [96.5, 1], [95, 3]];
const WALLACEA = [[116.2, -9.4], [117.4, -5], [118.6, -1], [119.6, 2.6], [121, 5.5], [127.5, 5.5], [129.6, 1], [131.2, -2.4], [132.8, -6.2], [129.6, -9.4], [125.4, -11], [119, -10.6]];
// small plant glyphs for succession
const lichen = (ctx, x, y, s, k = 1) => { ctx.save(); ctx.globalAlpha *= k; ['#C9B458', '#9DB26A', '#D8C27A'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x - s * 0.3 + i * s * 0.3, y - 4, s * 0.22, s * 0.1, 0, 0, 7); ctx.fill(); }); ctx.restore(); };
const moss = (ctx, x, y, s, k = 1) => { ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = '#5F9A3A'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(x - s * 0.45 + i * s * 0.15, y - 6, s * 0.12, Math.PI, 0); ctx.fill(); } ctx.restore(); };
const shrub = (ctx, x, y, s) => { ctx.fillStyle = '#4E8A3E'; [[-0.3, 0.45], [0, 0.6], [0.3, 0.45]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * s, y - dy * s, s * 0.32, 0, 7); ctx.fill(); }); };
// ---------------------------------------------------------------- hook: Krakatau (3-D)
const AK = [105.423, -6.101];
function sHook(ctx, t) {
  scene(ctx, t, 'hook', () => { const a = SC.hook[0], b = SC.hook[1], k = ease(clamp((t - a) / (b - a)));
    EA.orbit(S, 105.41, -6.11, 0, lerp(22, 15, k), lerp(-160, -120, k), lerp(46, 34, k)); G3.renderSet(ctx, S, t, 0); if (PL.on) return;
    // ash veil that clears as life returns
    const ash = 1 - clamp((t - u(2)) / (u(4) - u(2))); if (ash > 0) { ctx.save(); ctx.globalAlpha = 0.72 * ash; ctx.fillStyle = '#5C5650'; ctx.fillRect(0, 0, W, H); ctx.restore(); for (let i = 0; i < 40; i++) { const ph = (t * 0.08 + hash01(i)) % 1; ctx.save(); ctx.globalAlpha = 0.5 * ash; ctx.fillStyle = '#CFC8BE'; ctx.beginPath(); ctx.arc(hash01(i, 3) * W, ph * H, 2 + hash01(i, 5) * 3, 0, 7); ctx.fill(); ctx.restore(); } }
    cap(ctx, t, a + 0.2, 'KEPULAUAN KRAKATAU · SELAT SUNDA', 'Kehidupan kembali dari nol');
    { const [x, y, ok] = scr(AK[0], AK[1], 0.35); if (ok) show(ctx, t, a + 1, 1e9, () => tag(ctx, 'Anak Krakatau', x, y - 40, DARK, { size: 20, align: 'center' })); }
    // timeline chips
    const TL = [[u(0), '1883', 'letusan · semua musnah', RED], [u(2), '1886', 'lumut & paku-pakuan', '#7A9A3A'], [u(3), '± 1933', 'kembali menjadi hutan', GRN]];
    TL.forEach(([t0, y_, s, c], i) => show(ctx, t, t0 + 0.2, 1e9, () => { const x0 = W - 560, y0 = 250 + i * 150; panel(ctx, x0, y0, 500, 120, { acc: c }); text(ctx, y_, x0 + 30, y0 + 72, fS(44, 700), c); text(ctx, s, x0 + 190, y0 + 70, fS(24, 700), D.fg); }));
    show(ctx, t, u(4), 1e9, () => pill(ctx, 'bagaimana kehidupan kembali sendiri?', 560, H - 120, ACC, 30));
  }, { bg: false });
}
// ---------------------------------------------------------------- primary succession strip
const STG = [['batuan gundul', 0], ['lumut kerak', 1], ['lumut & rumput', 2], ['semak', 3], ['pohon · klimaks', 4]];
function stage(ctx, x, y, w, i, t) { ctx.fillStyle = ROCK; rrect(ctx, x, y + 150, w, 40, 6); ctx.fill(); const soil = [0, 6, 14, 24, 34][i]; if (soil) { ctx.fillStyle = SOIL; ctx.fillRect(x, y + 150 - soil, w, soil); }
  const gy = y + 150 - soil; if (i === 1) for (let j = 0; j < 4; j++) lichen(ctx, x + 40 + j * 70, gy, 50); if (i === 2) { for (let j = 0; j < 4; j++) moss(ctx, x + 40 + j * 70, gy, 40); for (let j = 0; j < 3; j++) B.grass(ctx, x + 70 + j * 80, gy, 50, t); }
  if (i === 3) { for (let j = 0; j < 3; j++) shrub(ctx, x + 60 + j * 90, gy, 70); B.grass(ctx, x + 250, gy, 50, t); } if (i === 4) { B.bigTree(ctx, x + 90, gy, 150); B.bigTree(ctx, x + 210, gy, 120, '#3E8A4A'); shrub(ctx, x + 280, gy, 50); } }
function sSuksesi(ctx, t) {
  scene(ctx, t, 'suksesi', () => { const a = SC.suksesi[0];
    headline(ctx, 'Suksesi ekologi', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(ecological', u(7)), 1e9, () => text(ctx, 'ecological succession', 140, 220, fF(30), ACC));
    const T0 = [u(10), tw('pionir,', u(11)), tw('lumut,', u(13)), tw('semak,', u(13)), tw('pohon.', u(13))];
    show(ctx, t, u(9), 1e9, () => { panel(ctx, 140, 260, 1640, 330, { acc: ROCK }); text(ctx, 'SUKSESI PRIMER · lahan belum pernah bertanah', 170, 306, fM(20, 700), ROCK);
      STG.forEach(([s, i]) => { const x = 170 + i * 322, y = 330; show(ctx, t, T0[i] - 0.2, 1e9, () => { stage(ctx, x, y, 300, i, t); text(ctx, s, x + 150, y + 232, fS(24, 700), i === 4 ? GRN : D.fg, 'center'); if (i < 4) B.chainArrow(ctx, x + 292, y + 100, x + 318, y + 100, '#9AA3A6', 5, 1); }); });
      show(ctx, t, u(10), 1e9, () => { const L = ['lava baru', 'bekas gletser', 'Anak Krakatau']; L.forEach((s, i) => show(ctx, t, tw(s.split(' ')[1] || s, u(10)) - 0.3, 1e9, () => tag(ctx, s, 1060 + i * 230, 306 - 24, ROCK, { size: 16 }))); });
      show(ctx, t, u(12), u(14), () => pill(ctx, 'lumut kerak melapukkan batuan → tanah tipis', 960, 640, '#8A7A2E', 26)); });
    show(ctx, t, u(8), u(9) + 0.2, () => { panel(ctx, 560, 400, 800, 200, { acc: GRN }); text(ctx, 'KEADAAN AKHIR', 600, 450, fM(18, 700), GRN); text(ctx, 'komunitas klimaks', 600, 530, fS(56, 700), D.fg); });
    // secondary succession
    show(ctx, t, u(14), 1e9, () => { const x0 = 140, y0 = 620; panel(ctx, x0, y0, 1000, 320, { acc: SUN }); text(ctx, 'SUKSESI SEKUNDER · tanah masih ada', x0 + 30, y0 + 46, fM(20, 700), '#B07A10');
      const g = clamp((t - u(14) - 1) / 6); ctx.fillStyle = SOIL; ctx.fillRect(x0 + 40, y0 + 250, 920, 40); for (let j = 0; j < 9; j++) { const x = x0 + 80 + j * 100; if (g < 0.25) { ctx.fillStyle = '#3A3330'; ctx.fillRect(x - 4, y0 + 190, 8, 60); } else if (g < 0.6) { B.grass(ctx, x, y0 + 250, 60, t); } else if (j % 2) shrub(ctx, x, y0 + 250, 80); else B.bigTree(ctx, x, y0 + 250, 110 * (0.7 + 0.3 * g)); }
      text(ctx, g < 0.25 ? 'bekas kebakaran' : g < 0.6 ? 'rumput & semak tumbuh lagi' : 'hutan pulih lebih cepat', x0 + 30, y0 + 110, fS(30, 700), D.fg);
      show(ctx, t, u(15), 1e9, () => pill(ctx, 'lebih cepat: tanah & biji sudah ada', x0 + 700, y0 + 100, '#B07A10', 22)); });
    show(ctx, t, u(16), 1e9, () => { const x0 = 1180, y0 = 620; panel(ctx, x0, y0, 600, 320, { acc: ACC }); text(ctx, 'SELAMA SUKSESI', x0 + 30, y0 + 46, fM(18, 700), ACC);
      const L = [['N & bahan organik tanah', '↑', GRN, 'nitrogen'], ['tanah makin asam (pH)', '↓', RED, 'asam,'], ['keanekaragaman & biomassa', '↑', GRN, 'keanekaragaman'], ['jaring makanan', 'rumit', GRN, 'jaring']];
      L.forEach(([s, v, c, wd], i) => show(ctx, t, tw(wd, u(16)) - 0.1, 1e9, () => { text(ctx, s, x0 + 30, y0 + 110 + i * 56, fS(26, 700), D.fg); text(ctx, v, x0 + 570, y0 + 110 + i * 56, fS(30, 700), c, 'right'); })); });
  });
}
// ---------------------------------------------------------------- three levels of biodiversity
function sBio(ctx, t) {
  scene(ctx, t, 'bio', () => { const a = SC.bio[0];
    headline(ctx, 'Keanekaragaman hayati', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.8, 1e9, () => text(ctx, 'biodiversity · tiga tingkat', 140, 220, fF(30), ACC));
    const C = [[u(19), 'GENETIK', 'variasi dalam satu spesies', '#C08A2E'], [u(20), 'SPESIES', 'variasi jenis di satu wilayah', GRN], [u(21), 'EKOSISTEM', 'variasi ekosistem', SEA]];
    C.forEach(([t0, h, s, col], i) => show(ctx, t, t0 - 0.1, 1e9, () => { const x0 = 140 + i * 556, y0 = 260; panel(ctx, x0, y0, 528, 660, { acc: col }); text(ctx, String(i + 1), x0 + 30, y0 + 80, fS(64, 700), col); text(ctx, h, x0 + 100, y0 + 76, fS(40, 700), D.fg); text(ctx, s, x0 + 30, y0 + 140, fS(26, 700), D.muted);
      const cx = x0 + 264, cy = y0 + 470;
      if (i === 0) { ['#C9A83A', '#8A6A2E', '#B85A3A', '#6A8A3A'].forEach((c, j) => { B.rice(ctx, cx - 180 + j * 120, cy + 120, 200, t + j, 0.9, 2); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx - 180 + j * 120, cy - 120, 20, 0, 7); ctx.fill(); }); text(ctx, 'varietas padi', cx, cy + 165, fM(18, 700), D.muted, 'center'); }
      else if (i === 1) { B.tiger(ctx, cx - 120, cy - 60, 110, t * 0.4); B.deer(ctx, cx + 120, cy - 60, 100, t * 0.5); B.eagle(ctx, cx - 110, cy + 90, 80, undefined, Math.sin(t * 4)); B.owl(ctx, cx + 120, cy + 90, 80); }
      else { const T = [['hutan hujan', GRN], ['mangrove', '#5E8A4A'], ['terumbu karang', '#E07A6A'], ['danau', SEA]]; T.forEach(([s, c], j) => { const x = x0 + 40 + (j % 2) * 230, y = y0 + 220 + Math.floor(j / 2) * 210; ctx.fillStyle = c; rrect(ctx, x, y, 210, 180, 14); ctx.fill(); text(ctx, s, x + 105, y + 160, fS(22, 700), '#fff', 'center'); if (j === 0) B.bigTree(ctx, x + 105, y + 130, 90, '#1E5A34'); if (j === 3) R.fish(ctx, x + 105, y + 80, 50, '#BFE0F0', t); if (j === 2) for (let q = 0; q < 5; q++) { ctx.fillStyle = '#FFD6C8'; ctx.beginPath(); ctx.arc(x + 40 + q * 32, y + 110 - (q % 2) * 20, 12, 0, 7); ctx.fill(); } if (j === 1) for (let q = 0; q < 3; q++) { ctx.strokeStyle = '#3A2A1A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 50 + q * 55, y + 130); ctx.lineTo(x + 60 + q * 55, y + 70); ctx.stroke(); ctx.fillStyle = '#2E6A3A'; ctx.beginPath(); ctx.arc(x + 60 + q * 55, y + 60, 26, 0, 7); ctx.fill(); } }); } }));
  });
}
// ---------------------------------------------------------------- megabiodiversity & hotspots
const MEXT = [94, 142, -12, 8];
function sMega(ctx, t) {
  scene(ctx, t, 'mega', () => { const a = SC.mega[0];
    headline(ctx, 'Indonesia: megabiodiversitas', 140, 150, 60, D.fg, t, a + 0.1);
    const x0 = 140, y0 = 260, w = 1640, h = w * 20 / 48; const pr = G.mapProj({ x: x0, y: y0, w, h }, MEXT);
    ctx.save(); rrect(ctx, x0, y0, w, h, 26); ctx.clip(); ctx.fillStyle = '#C9DDE8'; ctx.fillRect(x0, y0, w, h);
    const poly = (P, col) => { ctx.fillStyle = col; ctx.beginPath(); P.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); };
    const hs = pe(t, tw('Sundaland', u(24)) - 0.2, 0.8), hw = pe(t, tw('Wallacea.', u(24)) - 0.2, 0.8);
    if (hs > 0) { ctx.save(); ctx.globalAlpha *= hs * 0.55; poly(SUNDA, '#E9A06A'); ctx.restore(); } if (hw > 0) { ctx.save(); ctx.globalAlpha *= hw * 0.55; poly(WALLACEA, '#7FC2B5'); ctx.restore(); }
    ctx.beginPath(); for (const r of IND) { r.forEach(([lo, la], i) => { const [x, y] = pr(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); } ctx.fillStyle = '#EFE5CF'; ctx.fill(); ctx.strokeStyle = '#B9A27A'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
    show(ctx, t, tw('Sundaland', u(24)), 1e9, () => { const [x, y] = pr(103, 3.5); tag(ctx, 'HOTSPOT SUNDALAND', x, y, '#B8602A', { size: 22 }); });
    show(ctx, t, tw('Wallacea.', u(24)), 1e9, () => { const [x, y] = pr(121.5, 3.8); tag(ctx, 'HOTSPOT WALLACEA', x, y, '#2E8A7A', { size: 22 }); });
    // stats panel
    show(ctx, t, u(23), u(24) + 0.5, () => { const px = 1200, py = 680; panel(ctx, px, py, 580, 260, { acc: ACC }); text(ctx, 'PORSI INDONESIA DI DUNIA', px + 30, py + 44, fM(16, 700), ACC);
      [['daratan', 1.3, tw('daratan', u(23)), '#9AA3A6'], ['mamalia', 12, tw('mamalia', u(23)), GRN], ['burung', 17, tw('burung', u(23)), SEA]].forEach(([s, v, t0, c], i) => { const k = pe(t, t0 - 0.2, 0.9); const y = py + 90 + i * 56; text(ctx, s, px + 30, y + 22, fS(24, 700), D.fg); ctx.fillStyle = '#E4E0D6'; ctx.fillRect(px + 160, y, 300, 30); ctx.fillStyle = c; ctx.fillRect(px + 160, y, 300 * v / 20 * k, 30); text(ctx, (v + '%').replace('.', ','), px + 550, y + 24, fS(26, 700), c, 'right'); }); });
    show(ctx, t, u(25), 1e9, () => { const px = 1180, py = 700; panel(ctx, px, py, 600, 240, { acc: RED }); text(ctx, 'SYARAT HOTSPOT (Myers)', px + 30, py + 46, fM(18, 700), RED);
      show(ctx, t, tw('seribu', u(25)), 1e9, () => text(ctx, '≥ 1.500 tumbuhan endemik', px + 30, py + 110, fS(32, 700), D.fg)); show(ctx, t, tw('tujuh', u(25)), 1e9, () => text(ctx, '≥ 70% habitat asli hilang', px + 30, py + 170, fS(32, 700), RED)); });
    show(ctx, t, u(26), 1e9, () => pill(ctx, 'kaya sekaligus terancam', 1480, 662, RED, 28));
  });
}
// ---------------------------------------------------------------- HIPPO
const HP = [['H', 'habitat loss', 'hilangnya habitat · TERBESAR', RED], ['I', 'invasive species', 'spesies asing invasif', '#8A4FA0'], ['P', 'pollution', 'pencemaran', '#5E6B70'], ['P', 'population', 'penduduk & konsumsi', '#C08A2E'], ['O', 'overexploitation', 'perburuan · tangkap berlebih', '#2E6FA0']];
function sHippo(ctx, t) {
  scene(ctx, t, 'hippo', () => { const a = SC.hippo[0];
    headline(ctx, 'Penyebab kepunahan: HIPPO', 140, 150, 60, D.fg, t, a + 0.1);
    HP.forEach(([L, en, id, col], i) => show(ctx, t, u(28 + i) - 0.1, 1e9, () => { const x0 = 140 + i * 332, y0 = 270; panel(ctx, x0, y0, 310, 640, { acc: col }); text(ctx, L, x0 + 155, y0 + 190, fS(170, 700), col, 'center'); text(ctx, en, x0 + 155, y0 + 270, fF(en.length > 13 ? 25 : 30), col, 'center');
      ctx.font = fS(24, 700); const words = id.split(' · '); words.forEach((s, j) => text(ctx, s, x0 + 155, y0 + 330 + j * 36, fS(j ? 22 : 24, 700), s === 'TERBESAR' ? RED : D.fg, 'center'));
      const cx = x0 + 155, cy = y0 + 520;
      if (i === 0) { for (let j = 0; j < 5; j++) B.bigTree(ctx, cx - 100 + j * 50, cy + 60, 70); ctx.fillStyle = '#C9A76E'; rrect(ctx, cx - 40, cy - 30, 80, 100, 6); ctx.fill(); R.truck(ctx, cx + 70, cy + 70, 60); }
      else if (i === 1) { ctx.fillStyle = SEA; rrect(ctx, cx - 120, cy - 20, 240, 90, 12); ctx.fill(); for (let j = 0; j < 7; j++) { ctx.fillStyle = '#4E9A3E'; ctx.beginPath(); ctx.arc(cx - 100 + j * 34, cy - 18, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#B98AD0'; ctx.beginPath(); ctx.arc(cx - 100 + j * 34, cy - 34, 7, 0, 7); ctx.fill(); } text(ctx, 'eceng gondok', cx, cy + 110, fM(16, 700), D.muted, 'center'); }
      else if (i === 2) { R.factory(ctx, cx, cy + 70, 110, '#5E6B70', t); }
      else if (i === 3) { for (let j = 0; j < 9; j++) I.person(ctx, cx - 100 + (j % 5) * 50, cy + 10 + Math.floor(j / 5) * 70, 44, '#8A7A5A'); }
      else { R.fish(ctx, cx - 50, cy, 60, SEA, t); R.fish(ctx, cx + 50, cy + 40, 50, SEA, t + 1); ctx.strokeStyle = DARK; ctx.lineWidth = 2; for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.moveTo(cx - 120 + j * 48, cy - 70); ctx.lineTo(cx - 120 + j * 48, cy + 90); ctx.stroke(); } } }));
  });
}
// ---------------------------------------------------------------- IUCN red list
const IU = [['LC', 'risiko rendah', '#4E9A5A'], ['NT', 'hampir terancam', '#9AB04A'], ['VU', 'rentan', '#E0B030'], ['EN', 'genting', '#E07A30'], ['CR', 'kritis', '#C8452B'], ['EW', 'punah di alam liar', '#5A3A6A'], ['EX', 'punah', '#1C1C1C']];
function sIucn(ctx, t) {
  scene(ctx, t, 'iucn', () => { const a = SC.iucn[0];
    headline(ctx, 'Daftar Merah IUCN', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, a + 0.6, 1e9, () => text(ctx, 'IUCN Red List', 140, 220, fF(30), RED));
    const x0 = 140, y0 = 300, cw = 234; show(ctx, t, u(34), 1e9, () => text(ctx, 'paling aman →', x0, y0 - 14, fM(18, 700), D.muted));
    IU.forEach(([c, s, col], i) => { const wd = s.split(' ')[0] + (s.includes(' ') ? '' : ','); const t0 = i === 6 ? tw('liar,', u(35)) + 0.7 : tw(s.split(' ')[0], u(35)); pop(ctx, t, t0 - 0.15, x0 + i * cw + 110, y0 + 90, () => { const x = x0 + i * cw; ctx.fillStyle = col; rrect(ctx, x, y0, cw - 14, 180, 12); ctx.fill(); text(ctx, c, x + (cw - 14) / 2, y0 + 100, fS(64, 700), '#fff', 'center'); s.split(' ').reduce((acc, w) => { const L = acc.length ? acc : ['']; if ((L[L.length - 1] + ' ' + w).length > 12 && L[L.length - 1]) L.push(w); else L[L.length - 1] = (L[L.length - 1] + ' ' + w).trim(); return L; }, []).forEach((ln, j) => text(ctx, ln, x + (cw - 14) / 2, y0 + 220 + j * 30, fS(22, 700), D.fg, 'center')); }); });
    show(ctx, t, tw('genting,', u(35)), 1e9, () => { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); rrect(ctx, x0 + 2 * cw - 8, y0 - 8, 3 * cw + 2, 196, 16); ctx.stroke(); ctx.restore(); text(ctx, 'terancam (threatened)', x0 + 3.5 * cw - 7, y0 + 300, fM(18, 700), RED, 'center'); });
    show(ctx, t, u(36), 1e9, () => { const px = 140, py = 640; panel(ctx, px, py, 1640, 280, { acc: RED }); text(ctx, 'CONTOH STATUS KRITIS (CR)', px + 30, py + 46, fM(18, 700), RED); text(ctx, 'Badak jawa', px + 30, py + 130, fS(60, 700), D.fg); text(ctx, 'Taman Nasional Ujung Kulon · tinggal puluhan ekor', px + 30, py + 190, fS(30, 700), D.muted);
      const tx = px + 1240, ty = py + 220; ctx.fillStyle = '#6E6A64'; ctx.beginPath(); ctx.ellipse(tx, ty - 60, 150, 70, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(tx + 150, ty - 70, 60, 42, -0.2, 0, 7); ctx.fill(); ctx.fillStyle = '#5A564F'; [-100, -40, 60, 110].forEach((dx) => ctx.fillRect(tx + dx, ty - 20, 30, 60)); ctx.fillStyle = '#E8E0D0'; ctx.beginPath(); ctx.moveTo(tx + 195, ty - 92); ctx.lineTo(tx + 215, ty - 140); ctx.lineTo(tx + 222, ty - 86); ctx.fill(); pill(ctx, 'CR', tx - 210, ty - 120, RED, 26); });
  });
}
// ---------------------------------------------------------------- ecosystem services (MEA)
const JS = [['PENYEDIAAN', 'provisioning', 'pangan · kayu · air bersih · obat', '#C08A2E'], ['PENGATURAN', 'regulating', 'banjir · penyerbukan · mangrove peredam gelombang', '#2E6FA0'], ['BUDAYA', 'cultural', 'rekreasi · ekowisata · nilai spiritual', '#8A4FA0'], ['PENDUKUNG', 'supporting', 'pembentukan tanah · siklus hara', SOIL]];
function sJasa(ctx, t) {
  scene(ctx, t, 'jasa', () => { const a = SC.jasa[0];
    headline(ctx, 'Jasa ekosistem', 140, 150, 60, D.fg, t, a + 0.1); show(ctx, t, tw('(ecosystem', u(38)), 1e9, () => text(ctx, 'ecosystem services', 140, 220, fF(30), ACC));
    show(ctx, t, u(37), u(38) + 0.3, () => { panel(ctx, 460, 420, 1000, 260, { acc: ACC }); text(ctx, 'KENAPA DIJAGA?', 500, 480, fM(20, 700), ACC); text(ctx, 'ekosistem memberi manfaat', 500, 570, fS(52, 700), D.fg); });
    show(ctx, t, u(39), 1e9, () => { pill(ctx, 'Millennium Ecosystem Assessment · 2005', 1380, 210, DARK, 22); });
    JS.forEach(([h, en, s, col], i) => show(ctx, t, u(40 + i) - 0.1, 1e9, () => { const x0 = 140 + (i % 2) * 830, y0 = 270 + Math.floor(i / 2) * 340; panel(ctx, x0, y0, 810, 320, { acc: col }); text(ctx, h, x0 + 30, y0 + 64, fS(44, 700), col); text(ctx, en, x0 + 30, y0 + 110, fF(30), col); text(ctx, s, x0 + 30, y0 + 280, fS(26, 700), D.fg);
      const cx = x0 + 640, cy = y0 + 150;
      if (i === 0) { R.fish(ctx, cx - 60, cy, 60, SEA, t); I.drop(ctx, cx + 60, cy, 60, SEA); B.rice(ctx, cx, cy + 90, 120, t, 1, 2); }
      else if (i === 1) { ctx.fillStyle = '#7FB7E0'; ctx.fillRect(cx - 140, cy + 30, 280, 60); for (let q = 0; q < 4; q++) { ctx.strokeStyle = '#3A2A1A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 20 + q * 40, cy + 70); ctx.lineTo(cx - 10 + q * 40, cy - 10); ctx.stroke(); ctx.fillStyle = '#2E6A3A'; ctx.beginPath(); ctx.arc(cx - 10 + q * 40, cy - 22, 28, 0, 7); ctx.fill(); } const wv = (t * 0.6) % 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = 0; x < 120; x += 6) ctx.lineTo(cx - 140 + x, cy + 40 + Math.sin(x * 0.12 + t * 5) * 10 * (1 - x / 140)); ctx.stroke(); }
      else if (i === 2) { I.person(ctx, cx - 40, cy + 80, 80, '#8A4FA0', { walk: t }); ctx.fillStyle = '#6A8AB0'; ctx.beginPath(); ctx.moveTo(cx + 10, cy + 90); ctx.lineTo(cx + 90, cy - 30); ctx.lineTo(cx + 170, cy + 90); ctx.fill(); }
      else { ctx.fillStyle = '#5A3E26'; ctx.fillRect(cx - 120, cy, 240, 30); ctx.fillStyle = '#A0582E'; ctx.fillRect(cx - 120, cy + 30, 240, 40); ctx.fillStyle = '#7E7E78'; ctx.fillRect(cx - 120, cy + 70, 240, 30); B.grass(ctx, cx - 60, cy, 50, t); B.grass(ctx, cx + 40, cy, 50, t); } }));
  });
}
function sHero(ctx, ts) { const k = Math.round(ts - 1000); const C = [[105.415, -6.105, 15, -140, 36], [105.42, -6.10, 10, -170, 30], [105.41, -6.11, 20, -110, 44]][k]; EA.orbit(S, C[0], C[1], 0, C[2], C[3], C[4]); G3.renderSet(ctx, S, 60, 0); }
run({
  DUR, plates: [['hero', 1000], ['hero', 1001], ['hero', 1002]], code: 'B04-06', title: 'Suksesi, Keanekaragaman Hayati, dan Jasa Ekosistem', sub: 'suksesi primer & sekunder · tiga tingkat biodiversitas · HIPPO · IUCN · jasa ekosistem', accent: ACC,
  lt: 'Bab 4 Geografi Lingkungan dan Pembangunan Berkelanjutan · Tahap 2 · Bioma dan tanah', next: 'Pencemaran Air: ppm, BOD, DO, Eutrofikasi',
  gl: (t) => ['hook'].some((n) => SC[n] && t >= SC[n][0] - 0.1 && t < SC[n][1] + 0.8),
  SCN: [['hook', 0], ['suksesi', 7], ['bio', 17], ['mega', 22], ['hippo', 27], ['iucn', 33], ['jasa', 37], ['soal', 44], ['jebakan', 53], ['ringkas', 63], ['outro', 69]],
  TERMS: [['Suksesi ekologi', 'ecological succession', '', 7], ['Suksesi primer', 'primary succession', '', 10], ['Suksesi sekunder', 'secondary succession', '', 14], ['Keanekaragaman hayati', 'biodiversity', '', 17], ['Daftar Merah IUCN', 'IUCN Red List', '', 33], ['Jasa ekosistem', 'ecosystem services', '', 38]],
  soal: {
    q: 'Hutan mangrove melindungi permukiman dari gelombang dan abrasi. Manfaat ini termasuk jasa ekosistem …',
    opts: ['penyediaan', 'pengaturan', 'budaya', 'pendukung', 'ekonomi'], ans: 1, optFs: 32,
    ansT: () => u(51),
    steps: () => [[u(49), 'Tidak diambil produknya · bukan nonmateri', 0, 32], [u(50), 'Mengatur proses alam: meredam gelombang', 0, 32], [u(51), 'Jawaban: jasa pengaturan', 1, 34], [u(52), 'Kayu mangrove untuk arang → penyediaan', 0, 28]],
  },
  jebakan: { title: 'Dua jebakan', items: () => [[u(55), 'Bekas kebakaran = suksesi primer', 'Tanah masih ada → suksesi sekunder', u(56) + 1], [u(59), 'Pendukung = pengaturan', 'Pendukung: proses dasar · pengaturan: manfaat terasa', u(61) + 1]] },
  ringkas: { items: () => [[u(64), 'Primer: tanpa tanah, pionir lumut kerak · sekunder: tanah ada'], [u(65), 'Biodiversitas: genetik · spesies · ekosistem'], [u(67), 'HIPPO · hilangnya habitat penyebab terbesar'], [u(68), 'Jasa: penyediaan · pengaturan · budaya · pendukung']] },
  scenes: { hero: sHero, hook: sHook, suksesi: sSuksesi, bio: sBio, mega: sMega, hippo: sHippo, iucn: sIucn, jasa: sJasa },
  async init() { await G3.initGL({ exposure: 0.85 });
    const Sd = await EA.loadEarth('krakatau'); topo(Sd.dem, Sd.meta.n); S = EA.earthSet(Sd, { exag: 1.6, sunEl: 36, sunAz: 110, fogNear: 22, fogFar: 70, exposure: 1.05 });
    const ind = await fetch('assets/indo.json').then((r) => r.json()); IND = Object.values(ind).flat(); },
});
