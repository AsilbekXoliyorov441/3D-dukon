// Do'kon binosi: reja, rastalar, muzlatkichlar, kassalar. Hammasi oldindan yig'iladi, o'yin paytida hech narsa qurilmaydi.
import * as THREE from '../vendor/three.module.min.js';
import { P, BY, DEPTS } from './catalog.js';
import { GROUPS } from './groups.js';
import { Geo, product, cell, rgb, mix, mul, AT } from './geo.js';

export const S = { X: 17, Z: 14, H: 4.9 }; // yarim eni, yarim bo'yi, balandligi
const W1 = [1, 1, 1], RED = '#D4213D', INK = '#1D2433', STEEL = '#C4C9CF', WHITE = '#F1F2F0';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const chunks = [], cols = [], lanes = [], kiosks = [], spots = [], locs = {}; // locs[id] = [{x,z,nx,nz}]
export const addCol = (x0, z0, x1, z1, h = 2) => cols.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), h });

// --- bo'lak: rastaning 2.6-2.75 m qismi. Mahalliy koordinata: x eni bo'ylab, z oldinga, burchak yaw
class Chunk {
  constructor(x, z, yaw, w, cat) { Object.assign(this, { x, z, yaw, w, cat, fix: new Geo(800, 1400), items: [], slots: [], near: null, far: null }); this.sn = Math.sin(yaw); this.cs = Math.cos(yaw); chunks.push(this); }
  world(x, z) { return [this.x + x * this.cs + z * this.sn, this.z - x * this.sn + z * this.cs]; }
  // bitta "yuz": mahsulot ustuni. list: [{x,y,z,yaw,sc,tilt}] olinish tartibida oxirgisi birinchi olinadi
  slot(p, list, box, shade = 1) {
    const s = { p, chunk: this, list, box, shade, left: list.length, rN: [], rF: [], t: 0 };
    const [ax, az] = this.world(box[0], box[2]), [bx, bz] = this.world(box[3], box[5]);
    s.min = [Math.min(ax, bx), box[1], Math.min(az, bz)]; s.max = [Math.max(ax, bx), box[4], Math.max(az, bz)];
    this.slots.push(s); return s;
  }
  loc(p, x) { const [wx, wz] = this.world(x, this.front + .75); (locs[p.id] || (locs[p.id] = [])).push({ x: wx, z: wz, nx: this.sn, nz: this.cs }); }
}
const tagUV = p => cell(AT.t[p.id]);
// --- rejalash: har bir javon qismi bitta guruhga tegishli, guruhdagi har mahsulot kamida bitta joy oladi
export const secs = []; // {g: guruh yoki null (aksiya), c: bo'lak, x0, x1, x, z, nx, nz}
function addSec(c, g, x0, x1, ps, face = 1) {
  const m = (x0 + x1) / 2, [x, z] = c.cat === 'meva' ? [c.x + m, c.z + face * 1.5] : c.world(m, c.front + .75), s = { g, c, x0, x1, x, z, nx: c.sn * face, nz: c.cs * face, ps }; if (c.cat === 'meva') { s.nx = 0; s.nz = face; } secs.push(s); (c.secs || (c.secs = [])).push(s); return s;
}
function plan(pool, shelves) { // shelves: [{clear, cells, w}] -> har javon uchun mahsulotlar ketma-ketligi
  const C = [], n = new Map(pool.map(p => [p, 0])); shelves.forEach((s, j) => { for (let k = 0; k < s.cells; k++) C.push({ j, s, p: null }); });
  const fit = (p, c) => p.h <= c.s.clear - .025 && p.w <= c.s.w, put = (c, p) => { c.p = p; n.set(p, n.get(p) + 1); };
  for (const p of [...pool].sort((a, b) => b.h - a.h)) { // avval baland qadoqlar: ularga mos javon kam
    let b = null, bs = 1e9; for (const c of C) if (!c.p && fit(p, c)) { const s = c.s.clear + C.filter(o => o.j === c.j && o.p).length * .05; if (s < bs) { bs = s; b = c; } } if (b) put(b, p);
  }
  for (const c of C) if (!c.p) { let b = null, bs = 1e9; for (const p of pool) if (fit(p, c)) { const s = n.get(p) * 10 + (C.some(o => o.j === c.j && o.p === p) ? 4 : 0) - p.h / c.s.clear * 4; if (s < bs) { bs = s; b = p; } } if (b) put(c, b); }
  return shelves.map((s, j) => C.filter(c => c.j === j).map(c => c.p).sort((a, b) => a && b ? pool.indexOf(a) - pool.indexOf(b) : a ? -1 : 1));
}
// bo'lakni guruhlarga bo'lib to'ldirish; shelves: [{y, clear, depth, zf, cells, opt}]
function stock(c, groups, shelves, x0, x1, ok) {
  const N = groups.length, W = (x1 - x0) / N; groups.forEach((g, i) => {
    const a = x0 + W * i, pool = GROUPS[g].items.filter(p => !ok || ok(p)), sh = shelves.map(s => { const cells = Math.max(1, Math.round(s.cells / N)); return { ...s, cells, w: W / cells }; });
    plan(pool, sh).forEach((L, j) => { const s = sh[j]; fillShelf(c, L, s.y, s.clear, s.depth, s.zf, a, a + W, s.opt); }); addSec(c, g, a, a + W, pool);
  });
}
// guruh yozuvlari (rasmi game.js da chiziladi): 4 ustunli atlas
export const SGN = { W: 2048, w: 512, h: 84, get H() { return Math.ceil(Object.keys(GROUPS).length / 4) * this.h; } };
let gsg = null; const signUV = g => { const n = GROUPS[g].n, x = n % 4 * SGN.w, y = (n / 4 | 0) * SGN.h, e = 1.5; return [(x + e) / SGN.W, 1 - (y + SGN.h - e) / SGN.H, (x + SGN.w - e) / SGN.W, 1 - (y + e) / SGN.H]; };
function header(c, y, z, h, back = true) { // har guruh ustidagi yozuv
  for (const s of c.secs) { const w = Math.min(s.x1 - s.x0 - .06, h * SGN.w / SGN.h), m = (s.x0 + s.x1) / 2, hh = w * SGN.h / SGN.w, a = c.world(m - w / 2, z), b = c.world(m + w / 2, z); gsg.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + hh, b[1]], [a[0], y + hh, a[1]], W1, signUV(s.g)); if (back) c.fix.box(m, y - .01, z - .014, w + .02, hh + .02, .024, INK, {}, .2); }
}
// javonni to'ldirish: L - shu javondagi mahsulotlar, chapdan o'ngga
function fillShelf(c, L0, y, clear, depth, zf, x0, x1, opt = {}) {
  const cells = L0.length, w = (x1 - x0) / cells;
  for (let k = 0; k < cells; k++) {
    const p = L0[k]; if (!p) continue;
    const cx = x0 + (k + .5) * w, gap = p.shape === 'pouch' ? .004 : .009, n = Math.max(1, Math.floor((w - .03) / (p.w + gap))), pitch = (w - .02) / n;
    const st = (['can', 'box', 'cup', 'egg'].includes(p.shape) || p.shape === 'pouch' && p.h <= .1) && !p.o.lean ? Math.min(p.h < .06 ? (p.shape === 'pouch' ? 5 : 4) : 3, Math.max(1, Math.floor((clear - .05) / p.h))) : 1;
    const pd = p.shape === 'tray' ? .13 : p.d, rows = Math.max(1, Math.min(opt.rows || 2, Math.floor(depth / (pd + .006))));
    for (let i = 0; i < n; i++) {
      const x = x0 + k * w + .01 + (i + .5) * pitch, L = [], miss = rnd() < .05 ? 1 : 0;
      for (let r = rows - 1; r >= 0; r--) { const m = r === 0 && miss ? 0 : (r === 0 && st > 1 && rnd() < .12 ? st - 1 : st); for (let q = 0; q < m; q++) L.push({ x: x + (rnd() - .5) * .004, y: y + q * p.h, z: zf - pd / 2 - .012 - r * (pd + .006) + (rnd() - .5) * .006, yaw: (rnd() - .5) * (p.shape === 'box' || p.shape === 'carton' ? .05 : .16), r }); }
      c.slot(p, L, [x - pitch / 2, y, zf - depth, x + pitch / 2, y + Math.min(clear, st * p.h + .02), zf + .01], opt.shade || 1);
    }
    c.loc(p, cx);
    const tw = .168, th = .0742, tz = zf + .02, ty = y - .071, u = tagUV(p), nt = w > .75 ? 2 : 1;
    for (let q = 0; q < nt; q++) { const tx = nt === 1 ? cx : cx + (q - .5) * w * .5; c.fix.quad([tx - tw / 2, ty, tz], [tx + tw / 2, ty, tz], [tx + tw / 2, ty + th, tz - .008], [tx - tw / 2, ty + th, tz - .008], W1, u, .1); }
  }
}
const LV = [.15, .55, .92, 1.26, 1.58];
function gondola(x, z, yaw, w, cat, groups, o = {}) { // bir tomonlama rasta
  const c = new Chunk(x, z, yaw, w, cat), g = c.fix, d = .46, dc = DEPTS[cat].c; c.front = d; const H = o.H || 1.98, sh = '#E4E6E4';
  g.box(0, 0, d / 2, w, .1, d - .03, INK, { bottom: false, back: false }); // tsokol
  g.quad([-w / 2, .1, .02], [w / 2, .1, .02], [w / 2, H, .02], [-w / 2, H, .02], '#B9BDBD', null, .1, '#D9DBD8'); // orqa devor
  const sv = []; LV.forEach((y, i) => {
    const D = i ? d - .03 : d; g.box(0, y - .03, .02 + (D - .02) / 2, w, .03, D - .02, sh, { back: false, bottom: { c: '#8E9293' }, front: false, top: { c: '#C9CCCA' } }, .2);
    g.quad([-w / 2, y - .05, D + .006], [w / 2, y - .05, D + .006], [w / 2, y + .004, D - .002], [-w / 2, y + .004, D - .002], dc, null, .3);
    sv.push({ y, clear: (LV[i + 1] || H + .02) - y - .03, depth: D - .04, zf: D - .004, cells: i % 2 ? 3 : 2, opt: { shade: 1 } });
  }); stock(c, groups, sv, -w / 2 + .012, w / 2 - .012);
  g.box(0, H - .02, .06, w, .1, .1, dc, { bottom: false, back: false }, .3);
  for (const s of [-1, 1]) g.box(s * (w / 2 - .006), .1, d * .25, .012, H - .1, d * .5, '#D5D8D6', { bottom: false, back: false });
  header(c, H + .09, .13, .25);
  return c;
}
function endcap(x, z, yaw, p2, sg) {
  const c = new Chunk(x, z, yaw, .94, p2[0].cat), g = c.fix, d = .42; c.front = d;
  g.box(0, 0, d / 2, .94, .1, d, RED, { bottom: false, back: false }); g.box(0, .1, .02, .94, 1.95, .04, '#E9EAE8', { bottom: false });
  for (const s of [-1, 1]) g.box(s * .465, .1, d / 2, .02, 1.85, d - .04, RED, { bottom: false }, .3);
  [.14, .56, .98, 1.4].forEach((y, i) => { const D = d - .01, a = y; g.box(0, y - .03, D / 2, .92, .03, D, '#ECEDEB', { back: false, bottom: { c: '#999' } }); g.quad([-.46, y - .05, D + .006], [.46, y - .05, D + .006], [.46, y + .004, D - .002], [-.46, y + .004, D - .002], '#FFD21F', null, .3); fillShelf(c, [p2[i >> 1]], a, .37, D - .04, D - .006, -.45, .45, { rows: 2 }); }); addSec(c, null, -.47, .47, [...new Set(p2)]);
  sg.board(c, 0, 1.95, d - .04, .94, .23, 'aksiya');
  return c;
}
function fridge(x, z, yaw, w, cat, groups, glow, ok) { // ochiq vitrina
  const c = new Chunk(x, z, yaw, w, cat), g = c.fix, d = .82, H = 2.12, dc = DEPTS[cat].c; c.front = d;
  g.box(0, 0, d / 2, w, .16, d, '#2B303A', { bottom: false, back: false }, .3); g.box(0, .16, d - .05, w, .2, .1, WHITE, { bottom: false }, .6);
  g.quad([-w / 2, .16, .06], [w / 2, .16, .06], [w / 2, H - .12, .06], [-w / 2, H - .12, .06], '#C6D2DA', null, .3, '#F2F7FA');
  g.box(0, H - .24, d / 2 - .02, w, .24, d - .04, WHITE, { back: false, front: { c: dc }, bottom: { c: '#F4F8FA' } }, .3);
  for (const s of [-1, 1]) g.box(s * (w / 2 - .012), .16, d * .43, .024, H - .3, d * .8, '#DDE4E8', { bottom: false, back: false }, .3);
  const lv = [.38, .76, 1.12, 1.45], sv = [];
  lv.forEach((y, i) => {
    const D = i ? d - .14 - i * .045 : d - .1; g.box(0, y - .022, .06 + (D - .06) / 2, w - .05, .022, D - .06, '#E8EDF0', { back: false, front: false, bottom: { c: '#C9D6DE' } }, .5);
    g.quad([-w / 2 + .025, y - .046, D + .006], [w / 2 - .025, y - .046, D + .006], [w / 2 - .025, y + .004, D - .002], [-w / 2 + .025, y + .004, D - .002], '#EEF1F3', null, .4);
    sv.push({ y, clear: (lv[i + 1] || H - .25) - y - .025, depth: Math.min(.42, D - .1), zf: D - .006, cells: cat === 'gosht' ? 3 : (i % 2 ? 3 : 4), opt: { shade: 1.12 } });
    if (i) glowBar(glow, c, 0, y - .028, D - .02, w - .06, .008, .014, '#EAF6FF');
  });
  stock(c, groups, sv, -w / 2 + .03, w / 2 - .03, ok); header(c, H - .232, d - .034, .216, false); glowBar(glow, c, 0, H - .25, d - .1, w - .06, .012, .03, '#F2FAFF');
  return c;
}
function freezer(x, z, yaw, w, cat, groups, glow, glass) { // shisha eshikli muzlatkich
  const c = new Chunk(x, z, yaw, w, cat), g = c.fix, d = .76, H = 2.12; c.front = d;
  g.box(0, 0, d / 2, w, .2, d, '#2B303A', { bottom: false, back: false }, .3); g.box(0, H - .22, d / 2, w, .22, d, WHITE, { back: false, front: { c: DEPTS[cat].c } }, .3);
  g.quad([-w / 2, .2, .06], [w / 2, .2, .06], [w / 2, H - .22, .06], [-w / 2, H - .22, .06], '#B9CBD6', null, .3, '#EDF5FA');
  const sv = [], lv = [.24, .62, .98, 1.32, 1.62]; lv.forEach((y, i) => { g.box(0, y - .016, .06 + .28, w - .05, .016, .56, '#DCE6EC', { back: false, bottom: { c: '#B9C6CE' } }, .5); sv.push({ y, clear: i < 4 ? lv[i + 1] - y - .02 : .26, depth: .4, zf: .62, cells: i % 2 ? 3 : 4, opt: { shade: 1.05 } }); }); stock(c, groups, sv, -w / 2 + .03, w / 2 - .03); header(c, H - .212, d + .006, .2, false);
  const n = 4, dw = w / n; for (let i = 0; i <= n; i++) { const X = -w / 2 + i * dw; g.box(X, .2, d - .025, i % n ? .05 : .035, H - .42, .05, '#D9DEE2', { bottom: false, top: false }, .7); }
  for (let i = 0; i < n; i++) { const X = -w / 2 + (i + .5) * dw; g.box(X + (i % 2 ? -1 : 1) * (dw / 2 - .07), .85, d + .03, .022, .5, .022, '#8E969E', {}, .9); glowBar(glow, c, X - dw / 2 + .035, .24, d - .06, .01, H - .5, .01, '#EAF6FF'); }
  const [ax, az] = c.world(-w / 2, d), [bx, bz] = c.world(w / 2, d); glass.quad([ax, .2, az], [bx, .2, bz], [bx, H - .22, bz], [ax, H - .22, az], '#DDF0F8', null, 1);
  return c;
}
function glowBar(G, c, x, y, z, w, h, d, col) { const b = new Geo(24, 36); b.box(0, 0, 0, w, h, d, col); const [X, Z] = c.world(x, z); G.stamp(b, X, y, Z, c.yaw); }

function crate(c, p, x, z, face, w, d, y) { // qiya yashik uyumi bilan
  const g = c.fix, wood = cell(AT.wood), t = .22 * face, wd = { uv: wood, c: '#E9D2AE' }, q = new Geo(300, 500), hh = .13;
  q.box(0, 0, 0, w, .02, d, '#8A6238'); for (const s of [-1, 1]) { q.box(0, 0, s * (d / 2 - .009), w, hh, .018, '#D9BC8E', { front: wd, back: wd }); q.box(s * (w / 2 - .009), 0, 0, .018, hh, d, '#C9A874', { left: wd, right: wd }); }
  q.quad([-w / 2 + .02, hh * .72, d / 2 - .02], [w / 2 - .02, hh * .72, d / 2 - .02], [w / 2 - .02, hh * .72, -d / 2 + .02], [-w / 2 + .02, hh * .72, -d / 2 + .02], mul(p.c1, p.shape === 'melon' ? .12 : p.id === 'piyoz' || p.id === 'sarim' ? .55 : .3));
  g.stamp(q, x, y, z, 0, 1, 1, t);
  const r = p.fy / 2, lz = p.fz * 1.03, sw = p.fx * 1.02, ball = p.shape === 'round' && !p.pack;
  let nx = Math.max(1, Math.floor((w - .05) / (2 * sw))), nz = Math.max(1, Math.floor((d - .05) / (2 * lz))); while (nx * nz > 150) { if (nx * sw > nz * lz) nx--; else nz--; }
  const L = [], st = Math.sin(t), ct = Math.cos(t), put = (X, Y, Z, k) => { L.push({ x: x + X, y: y + Y * ct - Z * st, z: z + Y * st + Z * ct, ...lie(), sc: .95 + rnd() * .1, k }); }, lie = () => { const a = (face < 0 ? Math.PI : 0) + (ball ? (rnd() - .5) * 3 : (rnd() - .5) * (p.pack ? .16 : .5)); return { yaw: a, tilt: ball ? .35 + rnd() * .5 : t * Math.cos(a) + (p.pack ? .06 : .12) }; };
  if (p.foto) { // surat qatorlari zina kabi: har qator oldingisining ustidan koʻrinib turadi
    const h = p.fz * 2, n = Math.max(1, Math.floor((w - .05) / (p.fx * (p.shape === 'melon' || p.pack ? 1.95 : 1.75)))), gap = Math.max(h * (p.shape === 'melon' ? .95 : p.pack ? .62 : p.lean < .7 ? .5 : .66), .034), m = Math.max(1, Math.floor((d - .07 - h * Math.cos(p.lean)) / gap) + 1), L = [], st = Math.sin(t), ct = Math.cos(t), pw = (w - .05) / n, D = (m - 1) * gap;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const X = Math.max(-w / 2 + p.fx + .012, Math.min(w / 2 - p.fx - .012, (i + .5 + (j % 2 && n > 2 ? .25 : -.25) * (n > 2)) * pw - (w - .05) / 2 + (rnd() - .5) * pw * .3)), Z = face * (j * gap - D / 2 + (rnd() - .5) * gap * (p.pack ? .2 : .55)), Y = hh * .7 + .03 * (1 - (2 * X / w) ** 2) + rnd() * h * (p.pack ? .04 : .16); L.push({ x: x + X, y: y + Y * ct - Z * st, z: z + Y * st + Z * ct, yaw: (face < 0 ? Math.PI : 0) + (rnd() - .5) * (p.pack ? .2 : .45), tilt: 0, sc: .9 + rnd() * .18, k: 1, s: .74 + rnd() * .22, v: p.pack || p.shape === 'melon' || p.lean < .7 ? 0 : rnd() * 5 | 0 }); }
    c.slot(p, L, [x - w / 2, y, z - d / 2, x + w / 2, y + .34, z + d / 2], 1.02);
  } else {
  const px = (w - .05) / nx, pz = (d - .05) / nz, dome = (X, Z) => .035 * (1 - (2 * X / w) ** 2) * (1 - (2 * Z / d) ** 2);
  const b0 = hh * (p.shape === 'melon' ? .2 : .62);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const X = (i + .5) * px - (w - .05) / 2 + (rnd() - .5) * px * .22, Z = (j + .5) * pz - (d - .05) / 2 + (rnd() - .5) * pz * .22; put(X, b0 + dome(X, Z) + rnd() * r * .25, Z, 0); }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) if (rnd() < .8) { const X = (i + 1) * px - (w - .05) / 2, Z = (j + 1) * pz - (d - .05) / 2; put(X, b0 + dome(X, Z) + r * (p.shape === 'melon' ? 1.25 : 1.15), Z, 1); }
  c.slot(p, L, [x - w / 2, y, z - d / 2, x + w / 2, y + .34, z + d / 2], 1.02); }
  // narx kartochkasi
  const tz = z - face * (d / 2 + .03), ty = y + .44, tw = .3, th = .1325, u = tagUV(p), f = face; g.box(x, y + .02, tz, .012, .44, .012, '#8E969E', {}, .8); g.box(x, ty - .006, tz, tw + .014, th + .012, .01, RED, {}, .2);
  g.quad([x - f * tw / 2, ty, tz + f * .0065], [x + f * tw / 2, ty, tz + f * .0065], [x + f * tw / 2, ty + th, tz + f * .0065], [x - f * tw / 2, ty + th, tz + f * .0065], W1, u, .1);
}
function island(x, z, gid) { // 2x2 yashik, bitta guruh
  const ps = GROUPS[gid].items;
  const c = new Chunk(x, z, 0, 2.2, 'meva'), g = c.fix, wood = cell(AT.wood); c.front = .8;
  g.box(0, 0, 0, 2.16, .08, 1.5, INK, { bottom: false }); const f = { uv: wood, c: '#C99A63' }; for (const i of [-1, 1]) g.box(i * .54, .08, 0, 1.07, .5, 1.56, '#A87A48', { front: f, back: f, left: f, right: f, bottom: false });
  ps.forEach((p, i) => { const face = i < 2 ? 1 : -1, X = (i % 2 ? .54 : -.54); crate(c, p, X, face * .41, face, 1.04, .72, .62); const [wx, wz] = [x + X, z + face * 1.5]; (locs[p.id] || (locs[p.id] = [])).push({ x: wx, z: wz, nx: 0, nz: face }); });
  addSec(c, gid, -1.09, 1.09, ps, 1); for (const s of [-1, 1]) g.box(s * .64, .6, 0, .022, 1.24, .022, '#3A3E46', {}, .5); g.box(0, 1.6, 0, 1.42, .245, .03, INK, {}, .2);
  for (const f of [1, -1]) gsg.quad([x - f * .7, 1.608, z + f * .017], [x + f * .7, 1.608, z + f * .017], [x + f * .7, 1.838, z + f * .017], [x - f * .7, 1.838, z + f * .017], W1, signUV(gid));
  addCol(x - 1.09, z - .82, x + 1.09, z + .82, 1.1);
  return c;
}
function breadShelf(x, z, yaw, w, groups, glow) { // har ustun bitta guruh
  const ps = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const L = GROUPS[groups[k % groups.length]].items; ps.push(L[(groups.length > 1 ? i : i * 2 + k) % L.length]); }
  const c = new Chunk(x, z, yaw, w, 'non'), g = c.fix, wood = cell(AT.wood), d = .6, H = 2.05; c.front = d; const f = { uv: wood, c: '#D8AE78' };
  g.box(0, 0, d / 2, w, .5, d, '#A87A48', { front: f, bottom: false, back: false }); g.quad([-w / 2, .5, .02], [w / 2, .5, .02], [w / 2, H, .02], [-w / 2, H, .02], '#8A6238', wood, .1, '#C79A64'); g.box(0, H, d / 2, w, .08, d, '#A87A48', { front: f });
  for (const s of [-1, 1]) g.box(s * (w / 2 - .02), .5, d / 2 - .04, .04, H - .5, d - .1, '#A87A48', { left: f, right: f });
  const lv = [.6, 1.06, 1.5]; let n = 0;
  lv.forEach((y, i) => {
    const D = d - .04 - i * .05; g.box(0, y - .03, D / 2, w - .06, .03, D, '#C79A64', { front: { uv: wood, c: '#E3BE8C' } });
    for (let k = 0; k < 2; k++) {
      const p = ps[n++ % ps.length], cw = (w - .08) / 2, cx = (k - .5) * cw, L = [], a = p.fx * 2.06, ex = p.foto ? p.fz * Math.cos(p.lean) + .02 : 0, b = p.fz * (p.foto ? .85 : 1.8), nx = Math.max(1, Math.floor((cw - .06) / a)), nz = Math.max(1, Math.floor((D - .08 - ex * 2) / b)), lay = p.foto ? 1 : p.shape === 'flatbread' ? 3 : 2, lh = p.fy * .8;
      const br = '#7A5230'; g.box(cx, y, D - .02, cw - .02, .06, .016, br); g.box(cx, y, .06, cw - .02, .06, .016, br); for (const s of [-1, 1]) g.box(cx + s * (cw / 2 - .015), y, D / 2, .016, .06, D - .06, br);
      for (let q = 0; q < lay; q++) for (let j = 0; j < nz; j++) for (let e = 0; e < nx; e++) { if (q && rnd() < .18) continue; L.push({ x: cx + (e + .5) * (cw - .06) / nx - (cw - .06) / 2 + (rnd() - .5) * .01, y: y + .012 + (p.foto ? 0 : p.fz * .4 + q * lh), z: .07 + ex + (j + .5) * (D - .1 - ex * 2) / nz, yaw: (rnd() - .5) * (p.foto ? .14 : .3), tilt: p.foto ? 0 : .42, k: 1, s: p.foto ? .74 + rnd() * .14 : 1.03, sc: .96 + rnd() * .08 }); }
      c.slot(p, L, [cx - cw / 2, y, .02, cx + cw / 2, y + .3, D], 1.05); c.loc(p, cx);
      const u = tagUV(p), tw = .21, th = .0928; g.quad([cx - tw / 2, y - .02, D + .004], [cx + tw / 2, y - .02, D + .004], [cx + tw / 2, y + th - .02, D + .002], [cx - tw / 2, y + th - .02, D + .002], W1, u, .1);
    }
    glowBar(glow, c, 0, y + .4, .2, w - .2, .01, .02, '#FFDCA0');
  });
  groups.forEach((k, i) => { const W = (w - .08) / groups.length; addSec(c, k, -w / 2 + .04 + W * i, -w / 2 + .04 + W * (i + 1), GROUPS[k].items); }); header(c, H - .02, d + .012, .2);
  return c;
}
export function layout(A, SG) { // SG: belgilar atlasi
  gsg = new Geo(600, 900); const glow = new Geo(4000, 8000), glass = new Geo(400, 800), sg = new Geo(2000, 3000), env = new Geo(6000, 9000), shadow = new Geo(400, 700), wood = cell(AT.wood);
  const sc = k => { const r = SG.r[k], e = 1; return [(r[0] + e) / SG.W, 1 - (r[1] + r[3] - e) / SG.H, (r[0] + r[2] - e) / SG.W, 1 - (r[1] + e) / SG.H]; };
  const board = (x, y, z, w, h, k, yaw = 0, c = W1) => { const a = Math.cos(yaw) * w / 2, b = -Math.sin(yaw) * w / 2; sg.quad([x - a, y, z - b], [x + a, y, z + b], [x + a, y + h, z + b], [x - a, y + h, z - b], c, sc(k)); };
  const sgx = { board: (c, x, y, z, w, h, k) => { const [X, Z] = c.world(x, z); board(X, y, Z, w, h, k, c.yaw); c.fix.box(x, y - .01, z - .012, w + .02, h + .02, .02, INK); } };
  const blob = (x0, z0, x1, z1, s = .5, k = .5) => { // yumshoq yer soyasi
    const y = .004, c0 = [0, 0, 0], q = (a, b, c, d, ga, gb, gc, gd) => { const i = shadow.nv; [[a, ga], [b, gb], [c, gc], [d, gd]].forEach(([p, g]) => shadow.v(p[0], y, p[1], 0, 1, 0, 0, 0, c0, g * k)); shadow.t(i, i + 1, i + 2); shadow.t(i, i + 2, i + 3); };
    const X0 = x0 - s, X1 = x1 + s, Z0 = z0 - s, Z1 = z1 + s; q([x0, z1], [x1, z1], [x1, z0], [x0, z0], 1, 1, 1, 1); q([X0, Z1], [X1, Z1], [x1, z1], [x0, z1], 0, 0, 1, 1); q([x1, z0], [x0, z0], [X0, Z0], [X1, Z0], 1, 1, 0, 0); const i = 0;
    q([x1, z1], [X1, Z1], [X1, Z0], [x1, z0], 1, 0, 0, 1); q([X0, Z1], [x0, z1], [x0, z0], [X0, Z0], 0, 1, 1, 0);
  };
  // --- quruq rastalar
  const GX = [-12.6, -9, -5.4, -1.8], faces = [['gigiyena', 'kimyo'], ['gazak', 'shirin'], ['choy', 'yorma'], ['konserva', 'ichimlik']], CW = 2.75, z0 = -9.6;
  const BAY = { // rastalar rejasi, orqa devordan kassaga qarab; ikki guruh yozilsa qism teng ikkiga bo'linadi
    gigiyena: [['soch'], ['tana'], ['tish'], ['bola', 'hayvon']], kimyo: [['kir'], ['idishg'], ['tozalash'], ['qogoz']],
    gazak: [['chips'], ['snek'], ['yongoqg'], ['quruq']], shirin: [['shok'], ['pechene'], ['keksg', 'zefirg'], ['konfet']],
    choy: [['kokch'], ['qorach'], ['qahvag'], ['qahvag']], yorma: [['un'], ['guruch', 'nonushta'], ['don'], ['makaron']],
    konserva: [['yog', 'baliqk'], ['sous'], ['sabk'], ['asalg']], ichimlik: [['suv'], ['kola'], ['gazli'], ['sharbat', 'sovchoy']],
    muz: [['muzq'], ['muzq'], ['xamir'], ['muzsabz'], ['dengiz']], sut: [['sutg', 'qatiqg'], ['yogurt', 'sariyogg'], ['pishloq'], ['tuxumg']], gosht: [['molg', 'tovuqg'], ['kolbasa'], ['baliqg']],
    sovuq: [['suv', 'sovchoy'], ['kola'], ['gazli'], ['sharbat']],
  };
  GX.forEach((gx, i) => {
    faces[i].forEach((k, s) => { for (let b = 0; b < 4; b++) gondola(gx + (s ? .02 : -.02), z0 + CW * (b + .5), s ? Math.PI / 2 : -Math.PI / 2, CW, k, BAY[k][b]); });
    addCol(gx - .48, z0 - .44, gx + .48, z0 + 11 + .44, 2); blob(gx - .46, z0 - .42, gx + .46, z0 + 11.42, .42, .62);
    env.box(gx, 1.98, z0 + 5.5, .1, .03, 11, '#D5D8D6');
  });
  const promo = P.filter(p => p.old && !p.loose && !['sut', 'gosht', 'muz'].includes(p.cat)); let pi = 0; const nx = () => promo[pi++ % promo.length];
  GX.forEach(gx => { endcap(gx, z0 + 11, 0, [nx(), nx()], sgx); endcap(gx, z0, Math.PI, [nx(), nx()], sgx); });
  // --- muzlatkichlar (chap devor)
  for (let b = 0; b < 5; b++) freezer(-S.X, -8.6 + CW * b + .1, Math.PI / 2, CW, 'muz', BAY.muz[b], glow, glass);
  addCol(-S.X, -9.9, -S.X + .8, 4.05, 2.1); blob(-S.X, -9.9, -S.X + .78, 4.0, .4, .55);
  // --- orqa devor
  for (let b = 0; b < 7; b++) { const k = b < 4 ? 'sut' : 'gosht'; fridge(-14.4 + CW * b, -S.Z, 0, CW, k, BAY[k][b % 4], glow); }
  addCol(-15.8, -S.Z, 3.5, -S.Z + .86, 2.1); blob(-15.8, -S.Z, 3.5, -S.Z + .84, .4, .55);
  // --- novvoyxona
  breadShelf(5.7, -S.Z, 0, 2.6, ['nong', 'buxanka'], glow); breadShelf(8.3, -S.Z, 0, 2.6, ['pishiriq'], glow);
  addCol(4.4, -S.Z, 9.6, -S.Z + .64, 2.1); blob(4.4, -S.Z, 9.6, -S.Z + .62, .35, .5);
  { // peshtaxta va tandir
    const f = { uv: wood, c: '#C99A63' }; env.box(13.2, 0, -10.9, 5.6, 1.02, .6, '#A87A48', { front: f, left: f, right: f }); env.box(13.2, 1.02, -10.9, 5.7, .05, .7, '#F3EFE8', {}, .7); env.box(10.55, 0, -12.2, .5, 1.02, 2.2, '#A87A48', { front: f, left: f, right: f }); env.box(10.55, 1.02, -12.2, .6, .05, 2.3, '#F3EFE8', {}, .7);
    env.box(12.6, 0, -13.55, 1.9, 2.1, .9, '#3A3E46', {}, .6); env.box(15.0, 0, -13.55, 1.9, 2.1, .9, '#3A3E46', {}, .6);
    for (const X of [12.6, 15]) for (const Y of [.35, 1.15]) { env.box(X, Y, -13.08, 1.6, .62, .03, '#15171B', {}, .9); glow.box(X, Y + .08, -13.062, 1.4, .42, .01, '#FFA040'); env.box(X, Y + .66, -13.05, 1.5, .03, .05, '#C9CDD2', {}, .9); }
    const demo = new Geo(4000, 8000); for (let i = 0; i < 9; i++) for (let j = 0; j < 1 + (i % 3); j++) demo.stamp(product(BY[['nontosh', 'patir', 'baton', 'kruass', 'berliner'][i % 5]]), 11.2 + i * .5, 1.07 + j * .035, -10.88 + (i % 2) * .08, i, 1); env.stamp(demo, 0, 0, 0);
    addCol(10.3, -13.4, 10.8, -10.6, 1.1); addCol(10.3, -11.25, 16.2, -10.55, 1.1); blob(10.3, -11.2, 16.1, -10.6, .3, .5);
  }
  // --- meva-sabzavot orollari
  const order = ['olmanok', 'sitrus', 'ekzotik', 'sabzavot', 'ildiz', 'poliz']; let q = 0;
  for (const z of [3.1, -1.1]) for (const x of [4.3, 8.0, 11.7]) { island(x, z, order[q++]); blob(x - 1.05, z - .74, x + 1.05, z + .74, .35, .55); }
  // --- o'ng devor: sovuq ichimliklar
  for (let b = 0; b < 4; b++) fridge(S.X, -7.6 + CW * b, -Math.PI / 2, CW, 'ichimlik', BAY.sovuq[b], glow, p => p.h < .3);
  addCol(S.X - .86, -9, S.X, 2.05, 2.1); blob(S.X - .84, -9, S.X, 2.05, .4, .55);
  // --- kassalar
  const LX = [-14, -10.9, -7.8, -4.7];
  LX.forEach((x, i) => {
    const g = env, zc = 6.9; g.box(x, 0, zc, .62, .82, 3.3, '#E8EAEC', { bottom: false }, .3); g.box(x, 0, zc, .66, .12, 3.34, INK, { bottom: false }); g.box(x, .44, zc, .635, .1, 3.32, RED, {}, .3);
    g.box(x - .33, .82, zc, .04, .1, 3.34, STEEL, {}, .9); g.box(x + .33, .82, zc, .04, .1, 3.34, STEEL, {}, .9);
    g.box(x, .82, zc - .62, .58, .05, 2.02, '#1B1D21', {}, .25); // lenta
    g.box(x, .82, zc + .56, .58, .055, .34, '#B4B9BF', {}, .95); g.box(x, .876, zc + .56, .2, .004, .2, '#0B0C0E', {}, 1); // skaner
    g.box(x, .74, zc + 1.2, .58, .06, .92, '#C4C9CF', {}, .9); // qadoqlash
    g.box(x + .62, .0, zc - .62, .5, .8, 1.0, '#D8DBDE', { bottom: false }, .3); g.box(x + .62, .8, zc - .62, .54, .04, 1.04, '#F2F3F4', {}, .5);
    g.box(x + .6, .84, zc - .24, .04, .24, .04, '#3A3E46'); g.box(x + .6, 1.04, zc - .22, .38, .27, .03, '#22252B', {}, .4); board(x + .6, 1.06, zc - .203, .35, .22, 'scr2');
    g.box(x - .27, .92, zc + .86, .1, .035, .16, '#2A2E36', {}, .4); g.box(x - .27, .955, zc + .84, .075, .006, .06, '#9FD8C0', {}, .5); // POS
    g.box(x + .3, .9, zc - 1.55, .05, 1.65, .05, '#3A3E46', {}, .6); g.box(x + .3, 2.5, zc - 1.55, .34, .34, .1, INK); board(x + .3, 2.51, zc - 1.609, .32, .32, 'k' + (i + 1), Math.PI); board(x + .3, 2.51, zc - 1.491, .32, .32, 'k' + (i + 1));
    addCol(x - .36, zc - 1.68, x + .9, zc + 1.68, 1); blob(x - .33, zc - 1.67, x + .85, zc + 1.67, .3, .55);
    lanes.push({ i, x, z: zc, stand: { x: x - .82, z: zc + .25 }, entry: { x: x - 1.35, z: zc - 2.5 }, exit: { x: x - 1.1, z: zc + 2.6 }, staff: { x: x + .54, z: zc + .66 }, belt0: zc - 1.5, scan: zc + .56, bag: zc + 1.0 });
  });
  // --- o'z-o'ziga xizmat
  for (let i = 0; i < 4; i++) {
    const x = -1.7 + (i % 2) * 2.5, z = i < 2 ? 5.9 : 8.1, g = env, f = 1; g.box(x, 0, z, 1.05, .86, .5, '#EEF0F1', { bottom: false }, .4); g.box(x, 0, z, 1.08, .1, .53, INK, { bottom: false }); g.box(x - .28, .86, z, .4, .03, .42, '#B4B9BF', {}, .9); g.box(x - .28, .892, z + .03, .18, .004, .18, '#0B0C0E', {}, 1); g.box(x + .27, .86, z, .44, .02, .44, '#D3D7DB', {}, .8);
    g.box(x - .02, .86, z - .2, .07, .5, .05, '#3A3E46', {}, .5); g.box(x - .02, 1.22, z - .17, .4, .3, .035, '#22252B', {}, .5); board(x - .02, 1.235, z - .149, .36, .27, 'scr'); g.box(x - .02, 1.52, z - .19, .03, .5, .03, '#3A3E46'); glow.box(x - .02, 2.02, z - .19, .07, .09, .07, '#54D98C');
    g.box(x + .53, .86, z - .18, .02, .5, .02, STEEL, {}, .9); g.box(x + .27, 1.34, z - .18, .5, .02, .02, STEEL, {}, .9);
    addCol(x - .55, z - .28, x + .55, z + .28, 1); blob(x - .52, z - .25, x + .52, z + .25, .25, .5);
    kiosks.push({ i, x, z, stand: { x: x, z: z + .78 }, entry: { x: x, z: z + 1.0 }, exit: { x: x, z: z + 1.3 }, scan: { x: x - .28, z: z + .03 }, bagAt: { x: x + .27, z } });
  }
  { env.box(-.45, 0, 7.0, 4.0, .5, .06, STEEL, {}, .9); addCol(-2.45, 6.97, 1.55, 7.03, .5); }
  addCol(13.8, 1.9, 14.6, 2.5, 1); blob(13.82, 1.92, 14.58, 2.48, .3, .55); // tarozi (js/scale.js)
  // --- aravachalar turadigan joy
  addCol(13.4, 7.4, 14.6, 12.3, 1);
  for (const X of [13.32, 14.68]) env.box(X, .55, 9.8, .04, .05, 4.8, STEEL, {}, .9), [7.5, 9.8, 12.1].forEach(z => env.box(X, 0, z, .04, .58, .04, STEEL, {}, .9));
  // --- bino
  const { X, Z, H } = S, wall = '#F3F0EA', wall2 = '#E4E0D8';
  const wq = (a, b, k, y0 = 0, y1 = H, c = wall, c2 = '#FBFAF7') => env.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, null, .05, c2);
  wq([-X, -Z], [X, -Z]); wq([-X, Z], [-X, -Z]); wq([X, -Z], [X, Z]); wq([1.8, Z], [-X, Z]); wq([X, Z], [16.2, Z]); wq([16.2, Z], [1.8, Z], 0, 3.5, H);
  const solid = k => { const r = SG.r[k], u = (r[0] + 5) / SG.W, v = 1 - (r[1] + 5) / SG.H; return [u, v, u, v]; };
  const band = (a, b, k, y0 = 2.35, y1 = 3.55, o = .012) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * o, nz = dx / l * o; sg.quad([a[0] + nx, y0, a[1] + nz], [b[0] + nx, y0, b[1] + nz], [b[0] + nx, y1, b[1] + nz], [a[0] + nx, y1, a[1] + nz], W1, solid(k)); };
  band([-15.8, -Z], [-4.8, -Z], 'd_sut'); band([-4.8, -Z], [3.5, -Z], 'd_gosht'); band([4.4, -Z], [X, -Z], 'd_non'); band([-X, 4.05], [-X, -9.9], 'd_muz'); band([X, -9], [X, 2.05], 'd_ichimlik');
  board(-10.3, 2.62, -Z + .03, 5.2, .7, 'd_sut'); board(-.65, 2.62, -Z + .03, 5.2, .7, 'd_gosht'); board(10.7, 2.62, -Z + .03, 5.2, .7, 'd_non'); board(-X + .03, 2.62, -2.9, 5.2, .7, 'd_muz', Math.PI / 2); board(X - .03, 2.62, -3.5, 5.2, .7, 'd_ichimlik', -Math.PI / 2);
  board(-6, 2.3, Z - .03, 6.4, 1.28, 'logo', Math.PI); board(-6, 1.72, Z - .03, 4.4, .54, 'tagline', Math.PI);
  board(X - .03, 1.2, 4.2, 1.5, 2, 'p1', -Math.PI / 2); board(X - .03, 1.2, 6.2, 1.5, 2, 'p2', -Math.PI / 2); board(-X + .03, 1.2, 6.3, 1.5, 2, 'p3', Math.PI / 2); board(-X + .03, 1.2, 8.6, 1.5, 2, 'p2', Math.PI / 2); board(-13.4, 1.2, Z - .03, 1.5, 2, 'p1', Math.PI);
  // osma belgilar
  const hang = (x, y, z, w, h, k, yaw = 0) => { const s = Math.sin(yaw), c = Math.cos(yaw); const b = new Geo(60, 90); b.box(0, 0, 0, w + .04, h + .04, .04, INK, {}, .2); for (const e of [-1, 1]) b.box(e * w * .42, h, 0, .012, H - y - h - .1, .012, '#6A6F78'); env.stamp(b, x, y - .02, z, yaw); board(x + s * .022, y, z + c * .022, w, h, k, yaw); board(x - s * .022, y, z - c * .022, w, h, k, yaw + Math.PI); };
  [-14.6, -10.8, -7.2, -3.6, .2].forEach((x, i) => { hang(x, 2.75, 2.6, 1.7, .714, 'a' + (i + 1)); });
  hang(-9.35, 3.15, 5.2, 3.4, .75, 'kassa'); hang(-.45, 3.15, 5.2, 3.6, .44, 'self'); hang(8, 3.1, 5.3, 4.2, .56, 'd_meva'); 
  // oldi shisha
  const gx0 = 1.8, gx1 = 16.2; for (let i = 0; i <= 8; i++) { const x = gx0 + (gx1 - gx0) * i / 8; if (Math.abs(x - 9) < .1) continue; env.box(x, 0, Z, .08, 3.5, .1, '#3A3E46', {}, .5); } env.box(9, 3.42, Z, 14.4, .1, .14, '#3A3E46', {}, .5); env.box(9, 2.5, Z, 14.4, .06, .1, '#3A3E46', {}, .5);
  glass.quad([gx1, .02, Z], [10.8, .02, Z], [10.8, 3.45, Z], [gx1, 3.45, Z], '#DDEEF6', null, 1); glass.quad([7.2, .02, Z], [gx0, .02, Z], [gx0, 3.45, Z], [7.2, 3.45, Z], '#DDEEF6', null, 1); glass.quad([10.8, 2.5, Z], [7.2, 2.5, Z], [7.2, 3.45, Z], [10.8, 3.45, Z], '#DDEEF6', null, 1);
  board(9, 2.56, Z - .08, 2.4, .55, 'kirish', Math.PI); addCol(-X, Z - .06, X, Z + 1, 4); addCol(-X - 1, -Z - 1, X + 1, -Z, 4); addCol(-X - 1, -Z, -X, Z, 4); addCol(X, -Z, X + 1, Z, 4);
  env.box(9, 0, 12.7, 3.4, .012, 2.1, '#34373D', { bottom: false }); // gilam
  // shift, yoritgichlar, quvurlar
  env.quad([-X, H, -Z], [X, H, -Z], [X, H, Z], [-X, H, Z], '#7E848D'); 
  for (let x = -15; x <= 15; x += 3.75) env.box(x, H - .32, 0, .1, .3, 28, '#5A5F67', { top: false }); for (let z = -12; z <= 12; z += 4) env.box(0, H - .16, z, 34, .12, .08, '#646973', { top: false });
  const lamp = (x, z, w, d) => { env.box(x, H - .98, z, w + .06, .07, d + .06, '#ECEDEE', { bottom: false }); glow.box(x, H - .985, z, w, .012, d, '#FFFDF6', { top: false }); for (const s of [-1, 1]) env.box(x + (w > d ? s * w * .4 : 0), H - .92, z + (w > d ? 0 : s * d * .4), .01, .6, .01, '#777'); };
  [-14.6, -10.8, -7.2, -3.6, .2].forEach(x => { for (let k = 0; k < 4; k++) lamp(x, -8.2 + k * 3.1, .12, 2.7); }); for (let k = 0; k < 7; k++) lamp(-14 + k * 2.9, -12, 2.5, .12); for (let k = 0; k < 6; k++) { lamp(-14.5 + k * 3.1, 7.2, 2.6, .12); lamp(-14.5 + k * 3.1, 10.6, 2.6, .12); } for (const x of [4.3, 8, 11.7, 15]) { lamp(x, 7.4, 2.6, .12); lamp(x, 10.8, 2.6, .12); }
  for (const z of [-7.5, 8.9]) { const p = []; const du = new Geo(300, 600); du.tube([-16.8, -8, 0, 8, 16.8].map(x => [x, 0, 0, .24, '#B9BEC4']), 12, .7); env.stamp(du, 0, H - .72, z); }
  // meva bo'limi ustidagi yog'och panjara va osma chiroqlar
  for (let i = 0; i < 24; i++) env.box(2.8 + i * .45, 3.55, 1, .05, .16, 9.2, '#C79A64', { top: false }, .1); for (let z = -3.4; z <= 5.4; z += 2.2) env.box(8, 3.71, z, 11, .08, .08, '#8A6238');
  const lp = new Geo(200, 300); lp.lathe([[.17, 0, '#2A2D33', .4], [.05, .17, '#2A2D33', .4], [.012, .24, '#2A2D33', .4]], 14, null); const lpi = new Geo(100, 200); lpi.sphere(0, .03, 0, .075, .05, .075, 8, 5, '#FFE6B0');
  for (const z of [3.1, -1.1]) for (const x of [3.8, 4.8, 7.5, 8.5, 11.2, 12.2]) { env.stamp(lp, x, 2.35, z); glow.stamp(lpi, x, 2.35, z); env.box(x, 2.58, z, .008, 1, .008, '#333'); }
  for (const x of [11.6, 13.2, 14.8]) { env.stamp(lp, x, 2.3, -10.9); glow.stamp(lpi, x, 2.3, -10.9); env.box(x, 2.53, -10.9, .008, 2, .008, '#333'); }
  // yo'nalish nuqtalari (xaridorlar uchun)
  for (const c of chunks) if (c.cat !== 'meva') { const [wx, wz] = c.world((rnd() - .5) * 1.4, c.front + .72); spots.push({ x: wx, z: wz, nx: c.sn, nz: c.cs }); } else for (const f of [-1, 1]) spots.push({ x: c.x + (rnd() - .5) * 1.2, z: c.z + f * 1.45, nx: 0, nz: f });
  return { glow, glass, sg, gsg, env, shadow, decal: sc('decal') };
}
// bo'lak geometriyasini yig'ish
export function buildChunk(c, rowsNear = 2) {
  const N = new Geo(9000, 16000), F = new Geo(2500, 5000); N.stamp(c.fix, 0, 0, 0); F.stamp(c.fix, 0, 0, 0);
  for (const s of c.slots) {
    s.rN = []; s.rF = []; const n = s.list.length, loose = s.p.loose, t0 = product(s.p, 0), t1 = product(s.p, 1);
    s.list.forEach((e, i) => { const a0 = e.v ? product(s.p, 0, e.v) : t0, a1 = e.v ? product(s.p, 1, e.v) : t1;
      const back = e.r || 0; let sh = s.shade * (loose ? (e.s || (e.k === 0 ? .8 : 1.03)) : (back ? .62 : 1.0) * (.93 + rnd() * .1));
      s.rN[i] = back && back >= rowsNear ? null : N.stamp(a0, e.x, e.y, e.z, e.yaw || 0, e.sc || 1, sh, e.tilt || 0);
      const far = loose ? (e.k === 0 && s.p.shape !== 'melon' ? (i % 2 === 0) : true) : !back; s.rF[i] = far ? F.stamp(a1, e.x, e.y, e.z, loose ? e.yaw : 0, e.sc || 1, sh, e.tilt || 0) : null;
    });
    if (!loose && !s.rF.some(Boolean)) { const e = s.list[n - 1]; s.rF[n - 1] = F.stamp(t1, e.x, e.y, e.z, 0, 1, .7 * s.shade); }
  }
  c.tris = [N.ni / 3, F.ni / 3]; c.near = N.build(); c.far = F.build(); c.fix = null;
}
export function hideItem(c, s, i) { // olingan mahsulotni yashirish (uchlarni bitta nuqtaga yig'ish)
  for (const [g, r] of [[c.near, s.rN[i]], [c.far, s.rF[i]]]) if (r) { const a = g.attributes.position, A = a.array; if (!s.save) s.save = []; s.save.push([a, r[0] * 3, A.slice(r[0] * 3, (r[0] + r[1]) * 3)]); A.fill(0, r[0] * 3, (r[0] + r[1]) * 3); a.addUpdateRange(r[0] * 3, r[1] * 3); a.needsUpdate = true; }
}
export function restock(s) { if (!s.save) return; for (const [a, o, d] of s.save) { a.array.set(d, o); a.addUpdateRange(o, d.length); a.needsUpdate = true; } s.save = null; s.left = s.list.length; }
