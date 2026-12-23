// Do'kon binosi: reja, rastalar, muzlatkichlar, kassalar. Hammasi oldindan yig'iladi, o'yin paytida hech narsa qurilmaydi.
import * as THREE from '../vendor/three.module.min.js';
import { P, BY, DEPTS } from './catalog.js';
import { GROUPS } from './groups.js';
import { Geo, product, cell, rgb, mix, mul, AT } from './geo.js';

export const S = { X: 25, Z: 19, H: 5.6 }; // yarim eni, yarim bo'yi, balandligi
const W1 = [1, 1, 1], RED = '#D4213D', INK = '#1D2433', STEEL = '#C4C9CF', WHITE = '#F1F2F0';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const chunks = [], cols = [], lanes = [], kiosks = [], spots = [], locs = {}; // locs[id] = [{x,z,nx,nz}]
export const DOOR = { x: 15, z: S.Z }, SPOT = { x: 20, z: .4 }; // eshik; tarozi joyi (js/scale.js)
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
function plan(pool, shelves) { // har mahsulot bitta tik ustunni egallaydi: tokchalarda bir xil qadoq bir-birining ustida turadi
  const half = pool.length > 5, cut = Math.ceil(pool.length / 2), fit = (p, s, n) => p.h <= s.clear - .025 && p.w <= s.W / n - .02;
  const out = shelves.map((s, j) => { const L = half ? (j % 2 ? pool.slice(cut) : pool.slice(0, cut)) : pool, n = L.length; return L.map((p, k) => { if (fit(p, s, n)) return p; for (let d = 1; d < n; d++) for (const q of [L[k - d], L[k + d]]) if (q && fit(q, s, n)) return q; return pool.find(q => fit(q, s, n)) || null; }); });
  for (const p of pool) if (!out.some(L => L.includes(p))) { // baland qadoq: sigʻadigan tokchada eng koʻp takrorlanganining oʻrniga
    let b = null, bn = 0; out.forEach((L, j) => L.forEach((q, k) => { const n = q ? out.flat().filter(o => o === q).length : 99; if (fit(p, shelves[j], L.length) && n > bn) { bn = n; b = [j, k]; } })); if (b) out[b[0]][b[1]] = p; }
  return out;
}
// bo'lakni guruhlarga bo'lib to'ldirish; shelves: [{y, clear, depth, zf, cells, opt}]
function stock(c, groups, shelves, x0, x1, ok, part) { // part: [nechanchi, nechta] - guruh bir necha qismga boʻlinganda
  const N = groups.length, W = (x1 - x0) / N; groups.forEach((g, i) => {
    const a = x0 + W * i; let pool = GROUPS[g].items.filter(p => !ok || ok(p)); if (part && pool.length >= part[1] * 2) { const q = Math.ceil(pool.length / part[1]); pool = pool.slice(part[0] * q, part[0] * q + q); }
    plan(pool, shelves.map(s => ({ ...s, W }))).forEach((L, j) => { const s = shelves[j]; fillShelf(c, L, s.y, s.clear, s.depth, s.zf, a, a + W, s.opt); }); addSec(c, g, a, a + W, pool);
  });
}
// guruh yozuvlari (rasmi game.js da chiziladi): 4 ustunli atlas
export const SGN = { W: 2048, w: 512, h: 84, get top() { return Math.ceil(Object.keys(GROUPS).length / 4) * this.h; }, aw: 512, ah: 215, get H() { return this.top + this.ah * 2 + 130; } }; // pastida qator va kassa belgilari
const aisleUV = i => { const x = i % 4 * SGN.aw, y = SGN.top + (i / 4 | 0) * SGN.ah; return [(x + 1) / SGN.W, 1 - (y + SGN.ah - 1) / SGN.H, (x + SGN.aw - 1) / SGN.W, 1 - (y + 1) / SGN.H]; }, tillUV = i => { const y = SGN.top + SGN.ah * 2; return [(i * 130 + 1) / SGN.W, 1 - (y + 129) / SGN.H, (i * 130 + 129) / SGN.W, 1 - (y + 1) / SGN.H]; };
export const AISLES = [['gigiyena', 'muz'], ['gigiyena', 'kimyo'], ['gazak', 'shirin'], ['shirin', 'choy'], ['yorma', 'konserva'], ['konserva', 'ichimlik'], ['ichimlik']]; // qator belgilari
export const GX = [-20.8, -17.1, -13.4, -9.7, -6, -2.3], AX = [-22.8, -18.95, -15.25, -11.55, -7.85, -4.15, -.3];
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
      const x = x0 + k * w + .01 + (i + .5) * pitch, L = [], miss = rnd() < .02 ? 1 : 0;
      for (let r = rows - 1; r >= 0; r--) { const m = r === 0 && miss ? 0 : (r === 0 && st > 1 && rnd() < .04 ? st - 1 : st); for (let q = 0; q < m; q++) L.push({ x: x + (rnd() - .5) * .002, y: y + q * p.h, z: zf - pd / 2 - .012 - r * (pd + .006) + (rnd() - .5) * .002, yaw: (rnd() - .5) * (p.shape === 'box' || p.shape === 'carton' ? .02 : .06), r }); }
      c.slot(p, L, [x - pitch / 2, y, zf - depth, x + pitch / 2, y + Math.min(clear, st * p.h + .02), zf + .01], opt.shade || 1);
    }
    c.loc(p, cx);
    const tw = .168, th = .0742, tz = zf + .02, ty = y - .071, u = tagUV(p), nt = w > .75 ? 2 : 1;
    for (let q = 0; q < nt; q++) { const tx = nt === 1 ? cx : cx + (q - .5) * w * .5; c.fix.quad([tx - tw / 2, ty, tz], [tx + tw / 2, ty, tz], [tx + tw / 2, ty + th, tz - .008], [tx - tw / 2, ty + th, tz - .008], W1, u, .1); }
  }
}
const LV = [.15, .55, .92, 1.26, 1.58];
function gondola(x, z, yaw, w, groups, part, o = {}) { // bir tomonlama rasta
  const cat = GROUPS[groups[0]].cat, c = new Chunk(x, z, yaw, w, cat), g = c.fix, d = .46, dc = DEPTS[cat].c; c.front = d; const H = o.H || 1.98, sh = '#E4E6E4';
  g.box(0, 0, d / 2, w, .1, d - .03, INK, { bottom: false, back: false }); // tsokol
  g.quad([-w / 2, .1, .02], [w / 2, .1, .02], [w / 2, H, .02], [-w / 2, H, .02], '#B9BDBD', null, .1, '#D9DBD8'); // orqa devor
  const sv = []; LV.forEach((y, i) => {
    const D = i ? d - .03 : d; g.box(0, y - .03, .02 + (D - .02) / 2, w, .03, D - .02, sh, { back: false, bottom: { c: '#8E9293' }, front: false, top: { c: '#C9CCCA' } }, .2);
    g.quad([-w / 2, y - .05, D + .006], [w / 2, y - .05, D + .006], [w / 2, y + .004, D - .002], [-w / 2, y + .004, D - .002], dc, null, .3);
    sv.push({ y, clear: (LV[i + 1] || H + .02) - y - .03, depth: D - .04, zf: D - .004, cells: i % 2 ? 3 : 2, opt: { shade: 1 } });
  }); stock(c, groups, sv, -w / 2 + .012, w / 2 - .012, null, part);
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
function freezer(x, z, yaw, w, cat, groups, glow, glass, part) { // shisha eshikli muzlatkich
  const c = new Chunk(x, z, yaw, w, cat), g = c.fix, d = .76, H = 2.12; c.front = d;
  g.box(0, 0, d / 2, w, .2, d, '#2B303A', { bottom: false, back: false }, .3); g.box(0, H - .22, d / 2, w, .22, d, WHITE, { back: false, front: { c: DEPTS[cat].c } }, .3);
  g.quad([-w / 2, .2, .06], [w / 2, .2, .06], [w / 2, H - .22, .06], [-w / 2, H - .22, .06], '#B9CBD6', null, .3, '#EDF5FA');
  const sv = [], lv = [.24, .62, .98, 1.32, 1.62]; lv.forEach((y, i) => { g.box(0, y - .016, .06 + .28, w - .05, .016, .56, '#DCE6EC', { back: false, bottom: { c: '#B9C6CE' } }, .5); sv.push({ y, clear: i < 4 ? lv[i + 1] - y - .02 : .26, depth: .4, zf: .62, cells: i % 2 ? 3 : 4, opt: { shade: 1.05 } }); }); stock(c, groups, sv, -w / 2 + .03, w / 2 - .03, null, part); header(c, H - .212, d + .006, .2, false);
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
  gsg = new Geo(1200, 1800); const glow = new Geo(4000, 8000), glass = new Geo(400, 800), sg = new Geo(2000, 3000), env = new Geo(6000, 9000), shadow = new Geo(400, 700), wood = cell(AT.wood);
  const sc = k => { const r = SG.r[k], e = 1; return [(r[0] + e) / SG.W, 1 - (r[1] + r[3] - e) / SG.H, (r[0] + r[2] - e) / SG.W, 1 - (r[1] + e) / SG.H]; };
  const board = (x, y, z, w, h, k, yaw = 0, c = W1) => { const a = Math.cos(yaw) * w / 2, b = -Math.sin(yaw) * w / 2; sg.quad([x - a, y, z - b], [x + a, y, z + b], [x + a, y + h, z + b], [x - a, y + h, z - b], c, sc(k)); };
  const sgx = { board: (c, x, y, z, w, h, k) => { const [X, Z] = c.world(x, z); board(X, y, Z, w, h, k, c.yaw); c.fix.box(x, y - .01, z - .012, w + .02, h + .02, .02, INK); } };
  const blob = (x0, z0, x1, z1, s = .5, k = .5) => { // yumshoq yer soyasi
    const y = .004, c0 = [0, 0, 0], q = (a, b, c, d, ga, gb, gc, gd) => { const i = shadow.nv; [[a, ga], [b, gb], [c, gc], [d, gd]].forEach(([p, g]) => shadow.v(p[0], y, p[1], 0, 1, 0, 0, 0, c0, g * k)); shadow.t(i, i + 1, i + 2); shadow.t(i, i + 2, i + 3); };
    const X0 = x0 - s, X1 = x1 + s, Z0 = z0 - s, Z1 = z1 + s; q([x0, z1], [x1, z1], [x1, z0], [x0, z0], 1, 1, 1, 1); q([X0, Z1], [X1, Z1], [x1, z1], [x0, z1], 0, 0, 1, 1); q([x1, z0], [x0, z0], [X0, Z0], [X1, Z0], 1, 1, 0, 0); const i = 0;
    q([x1, z1], [X1, Z1], [X1, Z0], [x1, z0], 1, 0, 0, 1); q([X0, Z1], [x0, z1], [x0, z0], [X0, Z0], 0, 1, 1, 0);
  };
  // --- quruq rastalar: 6 qator, oʻrtada koʻndalang yoʻlak; har yuzda [orqa 2 qism, orqa 2 qism | oldi 2 qism]
  const CW = 2.75, B0 = -14.4, B1 = -.1, FACES = [
    ['soch', 'tana', 'tish'], ['bola', 'hayvon', 'qogoz'], ['kir', 'idishg', 'tozalash'], ['chips', 'snek', 'yongoqg'], ['quruq', 'konfet', 'zefirg'], ['shok', 'pechene', 'keksg'],
    ['kokch', 'qorach', 'qahvag'], ['un', 'guruch', 'nonushta'], ['don', 'makaron', 'asalg'], ['yog', 'sous', 'sabk'], ['baliqk', 'sovchoy', 'sharbat'], ['suv', 'kola', 'gazli']];
  const promo = P.filter(p => p.old && !p.loose && !['sut', 'gosht', 'muz'].includes(p.cat)); let pi = 0; const nx = () => promo[pi++ % promo.length];
  GX.forEach((gx, i) => {
    for (const s of [0, 1]) FACES[i * 2 + s].forEach((g, k) => { for (let b = 0; b < 2; b++) gondola(gx + (s ? .02 : -.02), (k < 2 ? B0 + CW * (k * 2 + b + .5) : B1 + CW * (b + .5)), s ? Math.PI / 2 : -Math.PI / 2, CW, [g], [s ? 1 - b : b, 2]); });
    for (const [a, L] of [[B0, CW * 4], [B1, CW * 2]]) { addCol(gx - .48, a - .44, gx + .48, a + L + .44, 2); blob(gx - .46, a - .42, gx + .46, a + L + .42, .42, .62); env.box(gx, 1.98, a + L / 2, .1, .03, L, '#D5D8D6'); endcap(gx, a + L, 0, [nx(), nx()], sgx); endcap(gx, a, Math.PI, [nx(), nx()], sgx); }
  });
  // --- muzlatkichlar (chap devor): har guruhga ikki eshik
  ['muzq', 'xamir', 'muzsabz', 'dengiz'].forEach((g, k) => { for (let b = 0; b < 2; b++) freezer(-S.X, -14.4 + CW * (k * 2 + b + .5), Math.PI / 2, CW, 'muz', [g], glow, glass, [1 - b, 2]); });
  addCol(-S.X, -14.45, -S.X + .8, 7.65, 2.1); blob(-S.X, -14.4, -S.X + .78, 7.6, .4, .55);
  // --- orqa devor: sut va goʻsht, har guruh oʻz vitrinasida
  ['sutg', 'qatiqg', 'yogurt', 'sariyogg', 'pishloq', 'tuxumg', 'kolbasa', 'tovuqg', 'molg', 'baliqg'].forEach((g, b) => fridge(-22.2 + CW * b, -S.Z, 0, CW, b < 6 ? 'sut' : 'gosht', [g], glow));
  addCol(-23.6, -S.Z, 3.95, -S.Z + .86, 2.1); blob(-23.6, -S.Z, 3.95, -S.Z + .84, .4, .55);
  // --- novvoyxona: devordagi javonlar va zaldagi ikki tomonlama peshtaxta
  [['nong'], ['buxanka'], ['pishiriq']].forEach((g, i) => breadShelf(6 + i * 2.6, -S.Z, 0, 2.6, g, glow));
  addCol(4.7, -S.Z, 12.5, -S.Z + .64, 2.1); blob(4.7, -S.Z, 12.5, -S.Z + .62, .35, .5);
  for (const [x, a, b] of [[6.2, 'nong', 'pishiriq'], [11.4, 'pishiriq', 'nong']]) { breadShelf(x, -11.6, 0, 2.6, [a], glow); breadShelf(x, -11.6, Math.PI, 2.6, [b], glow); addCol(x - 1.32, -12.22, x + 1.32, -10.98, 2); blob(x - 1.3, -12.2, x + 1.3, -11, .35, .5); }
  { // peshtaxta va tandir
    const env0 = env, glow0 = glow; { const env = new Geo(6000, 9000), glow = new Geo(200, 300);
    const f = { uv: wood, c: '#C99A63' }; env.box(13.2, 0, -10.9, 5.6, 1.02, .6, '#A87A48', { front: f, left: f, right: f }); env.box(13.2, 1.02, -10.9, 5.7, .05, .7, '#F3EFE8', {}, .7); env.box(10.55, 0, -12.2, .5, 1.02, 2.2, '#A87A48', { front: f, left: f, right: f }); env.box(10.55, 1.02, -12.2, .6, .05, 2.3, '#F3EFE8', {}, .7);
    env.box(12.6, 0, -13.55, 1.9, 2.1, .9, '#3A3E46', {}, .6); env.box(15.0, 0, -13.55, 1.9, 2.1, .9, '#3A3E46', {}, .6);
    for (const X of [12.6, 15]) for (const Y of [.35, 1.15]) { env.box(X, Y, -13.08, 1.6, .62, .03, '#15171B', {}, .9); glow.box(X, Y + .08, -13.062, 1.4, .42, .01, '#FFA040'); env.box(X, Y + .66, -13.05, 1.5, .03, .05, '#C9CDD2', {}, .9); }
    const demo = new Geo(4000, 8000); for (let i = 0; i < 9; i++) for (let j = 0; j < 1 + (i % 3); j++) demo.stamp(product(BY[['nontosh', 'patir', 'baton', 'kruass', 'berliner'][i % 5]]), 11.2 + i * .5, 1.07 + j * .035, -10.88 + (i % 2) * .08, i, 1); env.stamp(demo, 0, 0, 0);
    env0.stamp(env, 5.4, 0, -5); glow0.stamp(glow, 5.4, 0, -5); }
    addCol(15.7, -18.4, 16.2, -15.6, 1.1); addCol(15.7, -16.25, 21.6, -15.55, 1.1); blob(15.7, -16.2, 21.5, -15.6, .3, .5);
  }
  // --- meva-sabzavot orollari: 3 qator, bir guruh yonma-yon ikki orol
  const IX = [3.4, 7.6, 11.8, 16], IZ = [4.2, .1, -4];
  [['olmanok', 'olmanok', 'sitrus', 'sitrus'], ['ekzotik', 'ekzotik', 'poliz', 'poliz'], ['sabzavot', 'sabzavot', 'ildiz', 'ildiz']].forEach((L, r) => L.forEach((g, i) => { island(IX[i], IZ[r], g); blob(IX[i] - 1.05, IZ[r] - .74, IX[i] + 1.05, IZ[r] + .74, .35, .55); }));
  // --- aksiya peshtaxtalari: toʻrt tomoni ochiq zalda
  for (const [x, z] of [[3.4, -7.8], [7.6, -7.8], [11.8, -7.8], [16, -7.8], [20, -7.8], [20, -4]]) { endcap(x, z, 0, [nx(), nx()], sgx); endcap(x, z, Math.PI, [nx(), nx()], sgx); addCol(x - .48, z - .44, x + .48, z + .44, 2); blob(x - .46, z - .42, x + .46, z + .42, .35, .55); }
  // --- o'ng devor: sovuq ichimliklar
  ['suv', 'kola', 'gazli', 'sharbat', 'sovchoy'].forEach((g, b) => fridge(S.X, -8.4 + CW * b, -Math.PI / 2, CW, 'ichimlik', [g], glow, p => p.h < .3));
  addCol(S.X - .86, -9.8, S.X, 4, 2.1); blob(S.X - .84, -9.8, S.X, 4, .4, .55);
  // --- kassalar
  const LX = [-20.8, -17.6, -14.4, -11.2, -8, -4.8], tag = (x, y, z, w, h, uv, f = 1) => gsg.quad([x - f * w / 2, y, z], [x + f * w / 2, y, z], [x + f * w / 2, y + h, z], [x - f * w / 2, y + h, z], W1, uv);
  LX.forEach((x, i) => {
    const g = env, zc = 11.9; g.box(x, 0, zc, .62, .82, 3.3, '#E8EAEC', { bottom: false }, .3); g.box(x, 0, zc, .66, .12, 3.34, INK, { bottom: false }); g.box(x, .44, zc, .635, .1, 3.32, RED, {}, .3);
    g.box(x - .33, .82, zc, .04, .1, 3.34, STEEL, {}, .9); g.box(x + .33, .82, zc, .04, .1, 3.34, STEEL, {}, .9);
    g.box(x, .82, zc - .62, .58, .05, 2.02, '#1B1D21', {}, .25); // lenta
    g.box(x, .82, zc + .56, .58, .055, .34, '#B4B9BF', {}, .95); g.box(x, .876, zc + .56, .2, .004, .2, '#0B0C0E', {}, 1); // skaner
    g.box(x, .74, zc + 1.2, .58, .06, .92, '#C4C9CF', {}, .9); // qadoqlash
    g.box(x + .62, .0, zc - .62, .5, .8, 1.0, '#D8DBDE', { bottom: false }, .3); g.box(x + .62, .8, zc - .62, .54, .04, 1.04, '#F2F3F4', {}, .5);
    g.box(x + .6, .84, zc - .24, .04, .24, .04, '#3A3E46'); g.box(x + .6, 1.04, zc - .22, .38, .27, .03, '#22252B', {}, .4); board(x + .6, 1.06, zc - .203, .35, .22, 'scr2');
    g.box(x - .27, .92, zc + .86, .1, .035, .16, '#2A2E36', {}, .4); g.box(x - .27, .955, zc + .84, .075, .006, .06, '#9FD8C0', {}, .5); // POS
    g.box(x + .3, .9, zc - 1.55, .05, 1.65, .05, '#3A3E46', {}, .6); g.box(x + .3, 2.5, zc - 1.55, .34, .34, .1, INK); tag(x + .3, 2.51, zc - 1.609, .32, .32, tillUV(i), -1); tag(x + .3, 2.51, zc - 1.491, .32, .32, tillUV(i));
    addCol(x - .36, zc - 1.68, x + .9, zc + 1.68, 1); blob(x - .33, zc - 1.67, x + .85, zc + 1.67, .3, .55);
    lanes.push({ i, x, z: zc, stand: { x: x - .82, z: zc + .25 }, entry: { x: x - 1.35, z: zc - 2.5 }, exit: { x: x - 1.1, z: zc + 2.6 }, staff: { x: x + .54, z: zc + .66 }, belt0: zc - 1.5, scan: zc + .56, bag: zc + 1.0 });
  });
  // --- o'z-o'ziga xizmat
  for (let i = 0; i < 6; i++) {
    const x = -1.4 + (i % 3) * 2.5, z = i < 3 ? 10.9 : 13.1, g = env, f = 1; g.box(x, 0, z, 1.05, .86, .5, '#EEF0F1', { bottom: false }, .4); g.box(x, 0, z, 1.08, .1, .53, INK, { bottom: false }); g.box(x - .28, .86, z, .4, .03, .42, '#B4B9BF', {}, .9); g.box(x - .28, .892, z + .03, .18, .004, .18, '#0B0C0E', {}, 1); g.box(x + .27, .86, z, .44, .02, .44, '#D3D7DB', {}, .8);
    g.box(x - .02, .86, z - .2, .07, .5, .05, '#3A3E46', {}, .5); g.box(x - .02, 1.22, z - .17, .4, .3, .035, '#22252B', {}, .5); board(x - .02, 1.235, z - .149, .36, .27, 'scr'); g.box(x - .02, 1.52, z - .19, .03, .5, .03, '#3A3E46'); glow.box(x - .02, 2.02, z - .19, .07, .09, .07, '#54D98C');
    g.box(x + .53, .86, z - .18, .02, .5, .02, STEEL, {}, .9); g.box(x + .27, 1.34, z - .18, .5, .02, .02, STEEL, {}, .9);
    addCol(x - .55, z - .28, x + .55, z + .28, 1); blob(x - .52, z - .25, x + .52, z + .25, .25, .5);
    kiosks.push({ i, x, z, stand: { x: x, z: z + .78 }, entry: { x: x, z: z + 1.0 }, exit: { x: x, z: z + 1.3 }, scan: { x: x - .28, z: z + .03 }, bagAt: { x: x + .27, z } });
  }
  { env.box(1.1, 0, 12, 6.4, .5, .06, STEEL, {}, .9); addCol(-2.1, 11.97, 4.3, 12.03, .5); }
  addCol(SPOT.x - .4, SPOT.z - .3, SPOT.x + .4, SPOT.z + .3, 1); blob(SPOT.x - .38, SPOT.z - .28, SPOT.x + .38, SPOT.z + .28, .3, .55); // tarozi (js/scale.js)
  // --- aravachalar turadigan joy
  addCol(19.4, 12.4, 20.6, 17.3, 1);
  for (const X of [19.32, 20.68]) env.box(X, .55, 14.8, .04, .05, 4.8, STEEL, {}, .9), [12.5, 14.8, 17.1].forEach(z => env.box(X, 0, z, .04, .58, .04, STEEL, {}, .9));
  // --- bino
  const { X, Z, H } = S, wall = '#F3F0EA', wall2 = '#E4E0D8';
  const wq = (a, b, k, y0 = 0, y1 = H, c = wall, c2 = '#FBFAF7') => env.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, null, .05, c2);
  const D0 = DOOR.x, gx0 = D0 - 7.2, gx1 = D0 + 7.2;
  wq([-X, -Z], [X, -Z]); wq([-X, Z], [-X, -Z]); wq([X, -Z], [X, Z]); wq([gx0, Z], [-X, Z]); wq([X, Z], [gx1, Z]); wq([gx1, Z], [gx0, Z], 0, 3.5, H);
  const solid = k => { const r = SG.r[k], u = (r[0] + 5) / SG.W, v = 1 - (r[1] + 5) / SG.H; return [u, v, u, v]; };
  const band = (a, b, k, y0 = 2.35, y1 = 3.55, o = .012) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * o, nz = dx / l * o; sg.quad([a[0] + nx, y0, a[1] + nz], [b[0] + nx, y0, b[1] + nz], [b[0] + nx, y1, b[1] + nz], [a[0] + nx, y1, a[1] + nz], W1, solid(k)); };
  band([-23.6, -Z], [-7.1, -Z], 'd_sut'); band([-7.1, -Z], [3.95, -Z], 'd_gosht'); band([4.7, -Z], [X, -Z], 'd_non'); band([-X, 7.6], [-X, -14.4], 'd_muz'); band([X, -9.8], [X, 4], 'd_ichimlik');
  board(-15.35, 2.62, -Z + .03, 5.2, .7, 'd_sut'); board(-1.6, 2.62, -Z + .03, 5.2, .7, 'd_gosht'); board(13, 2.62, -Z + .03, 5.2, .7, 'd_non'); board(-X + .03, 2.62, -3.4, 5.2, .7, 'd_muz', Math.PI / 2); board(X - .03, 2.62, -2.9, 5.2, .7, 'd_ichimlik', -Math.PI / 2);
  board(-8, 2.5, Z - .03, 8, 1.6, 'logo', Math.PI); board(-8, 1.8, Z - .03, 5, .61, 'tagline', Math.PI);
  board(X - .03, 1.2, 7, 1.5, 2, 'p1', -Math.PI / 2); board(X - .03, 1.2, 9.4, 1.5, 2, 'p2', -Math.PI / 2); board(X - .03, 1.2, 11.8, 1.5, 2, 'p3', -Math.PI / 2); board(-X + .03, 1.2, 10.4, 1.5, 2, 'p3', Math.PI / 2); board(-X + .03, 1.2, 13, 1.5, 2, 'p2', Math.PI / 2); board(-20, 1.2, Z - .03, 1.5, 2, 'p1', Math.PI); board(3.6, 1.2, Z - .03, 1.5, 2, 'p2', Math.PI);
  // osma belgilar
  const hang = (x, y, z, w, h, k, yaw = 0) => { const s = Math.sin(yaw), c = Math.cos(yaw); const b = new Geo(60, 90); b.box(0, 0, 0, w + .04, h + .04, .04, INK, {}, .2); for (const e of [-1, 1]) b.box(e * w * .42, h, 0, .012, H - y - h - .1, .012, '#6A6F78'); env.stamp(b, x, y - .02, z, yaw); if (typeof k !== 'string') { tag(x, y, z + .022, w, h, k); tag(x, y, z - .022, w, h, k, -1); return; } board(x + s * .022, y, z + c * .022, w, h, k, yaw); board(x - s * .022, y, z - c * .022, w, h, k, yaw + Math.PI); };
  AX.forEach((x, i) => { for (const z of [6.7, -1.75, -15.4]) hang(x, 2.75, z, 1.8, .756, aisleUV(i)); });
  hang(-12.8, 3.3, 10.2, 3.8, .84, 'kassa'); hang(1.1, 3.3, 10.2, 3.6, .44, 'self'); hang(9.7, 3.3, 7, 4.6, .62, 'd_meva'); hang(8.8, 3.1, -9.7, 4, .54, 'd_non');
  // oldi shisha
  for (let i = 0; i <= 8; i++) { const x = gx0 + (gx1 - gx0) * i / 8; if (Math.abs(x - D0) < .1) continue; env.box(x, 0, Z, .08, 3.5, .1, '#3A3E46', {}, .5); } env.box(D0, 3.42, Z, 14.4, .1, .14, '#3A3E46', {}, .5); env.box(D0, 2.5, Z, 14.4, .06, .1, '#3A3E46', {}, .5);
  const dl = D0 - 1.8, dr = D0 + 1.8, pane = (a, b, y0) => glass.quad([a, y0, Z], [b, y0, Z], [b, 3.45, Z], [a, 3.45, Z], '#DDEEF6', null, 1); pane(gx1, dr, .02); pane(dl, gx0, .02); pane(dr, dl, 2.5);
  board(D0, 2.56, Z - .08, 2.4, .55, 'kirish', Math.PI); addCol(-X, Z - .06, X, Z + 1, 4); addCol(-X - 1, -Z - 1, X + 1, -Z, 4); addCol(-X - 1, -Z, -X, Z, 4); addCol(X, -Z, X + 1, Z, 4);
  env.box(D0, 0, Z - 1.3, 3.4, .012, 2.1, '#34373D', { bottom: false }); // gilam
  // shift, yoritgichlar, quvurlar
  env.quad([-X, H, -Z], [X, H, -Z], [X, H, Z], [-X, H, Z], '#7E848D'); 
  for (let x = -22.5; x <= 22.5; x += 3.75) env.box(x, H - .32, 0, .1, .3, 2 * Z, '#5A5F67', { top: false }); for (let z = -16; z <= 16; z += 4) env.box(0, H - .16, z, 2 * X, .12, .08, '#646973', { top: false });
  const lamp = (x, z, w, d) => { env.box(x, H - .98, z, w + .06, .07, d + .06, '#ECEDEE', { bottom: false }); glow.box(x, H - .985, z, w, .012, d, '#FFFDF6', { top: false }); for (const s of [-1, 1]) env.box(x + (w > d ? s * w * .4 : 0), H - .92, z + (w > d ? 0 : s * d * .4), .01, .6, .01, '#777'); };
  AX.forEach(x => { for (let k = 0; k < 6; k++) lamp(x, -12.6 + k * 3.3, .12, 2.9); }); for (let k = 0; k < 15; k++) lamp(-22 + k * 3.1, -16.9, 2.6, .12); for (let k = 0; k < 15; k++) { lamp(-22 + k * 3.1, 11.4, 2.6, .12); lamp(-22 + k * 3.1, 15.4, 2.6, .12); } for (let k = 0; k < 7; k++) for (const z of [7.6, -6, -10]) lamp(3 + k * 3.1, z, 2.6, .12);
  for (const z of [-11, 13.6]) { const p = []; const du = new Geo(300, 600); du.tube([-24.8, -12, 0, 12, 24.8].map(x => [x, 0, 0, .28, '#B9BEC4']), 12, .7); env.stamp(du, 0, H - .75, z); }
  // meva bo'limi ustidagi yog'och panjara va osma chiroqlar
  for (let i = 0; i < 36; i++) env.box(1.9 + i * .45, 3.85, .1, .05, .16, 11.4, '#C79A64', { top: false }, .1); for (let z = -5; z <= 5.2; z += 2.55) env.box(9.8, 4.01, z, 16.2, .08, .08, '#8A6238');
  const lp = new Geo(200, 300); lp.lathe([[.17, 0, '#2A2D33', .4], [.05, .17, '#2A2D33', .4], [.012, .24, '#2A2D33', .4]], 14, null); const lpi = new Geo(100, 200); lpi.sphere(0, .03, 0, .075, .05, .075, 8, 5, '#FFE6B0');
  for (const z of IZ) for (const X of IX) for (const x of [X - .5, X + .5]) { env.stamp(lp, x, 2.45, z); glow.stamp(lpi, x, 2.45, z); env.box(x, 2.68, z, .008, 1.18, .008, '#333'); }
  for (const x of [17, 18.6, 20.2]) { env.stamp(lp, x, 2.3, -15.9); glow.stamp(lpi, x, 2.3, -15.9); env.box(x, 2.53, -15.9, .008, 2.7, .008, '#333'); }
  // yo'nalish nuqtalari (xaridorlar uchun)
  for (const c of chunks) if (c.cat !== 'meva') { const [wx, wz] = c.world((rnd() - .5) * 1.4, c.front + .72); spots.push({ x: wx, z: wz, nx: c.sn, nz: c.cs }); } else for (const f of [-1, 1]) spots.push({ x: c.x + (rnd() - .5) * 1.2, z: c.z + f * 1.45, nx: 0, nz: f });
  return { glow, glass, sg, gsg, env, shadow, decal: sc('decal') };
}
// bo'lak geometriyasi: uzoq koʻrinish darrov, yaqindagisi xaridor yaqinlashganda yigʻiladi (js/game.js lod)
const sh1 = (s, e, i) => { const k = (i * 37 + s.p.i * 13) % 11 / 11; return s.shade * (s.p.loose ? (e.s || (e.k === 0 ? .8 : 1.03)) : (e.r ? .62 : 1) * (.95 + k * .07)); };
export function buildChunk(c) {
  const F = new Geo(2500, 5000); F.stamp(c.fix, 0, 0, 0);
  for (const s of c.slots) {
    s.rF = []; const n = s.list.length, loose = s.p.loose, t1 = product(s.p, 1);
    s.list.forEach((e, i) => { const far = loose ? (e.k === 0 && s.p.shape !== 'melon' ? (i % 2 === 0) : true) : !e.r; s.rF[i] = far ? F.stamp(e.v ? product(s.p, 1, e.v) : t1, e.x, e.y, e.z, loose ? e.yaw : 0, e.sc || 1, sh1(s, e, i), e.tilt || 0) : null; });
    if (!loose && !s.rF.some(Boolean)) { const e = s.list[n - 1]; s.rF[n - 1] = F.stamp(t1, e.x, e.y, e.z, 0, 1, .7 * s.shade); }
  }
  c.tris = [0, F.ni / 3]; c.far = F.build(); for (const s of c.slots) for (const i of s.hid || []) hide(c.far, s, s.rF[i]);
}
export function buildNear(c, rowsNear = 2) {
  const N = new Geo(9000, 16000); N.stamp(c.fix, 0, 0, 0);
  for (const s of c.slots) { const t0 = product(s.p, 0); s.rN = s.list.map((e, i) => (e.r || 0) >= Math.max(1, rowsNear) ? null : N.stamp(e.v ? product(s.p, 0, e.v) : t0, e.x, e.y, e.z, e.yaw || 0, e.sc || 1, sh1(s, e, i), e.tilt || 0)); }
  c.tris[0] = N.ni / 3; c.near = N.build(); for (const s of c.slots) for (const i of s.hid || []) hide(c.near, s, s.rN[i]); return c.near;
}
function hide(g, s, r) { if (!g || !r) return; const a = g.attributes.position, A = a.array; s.save.push([a, r[0] * 3, A.slice(r[0] * 3, (r[0] + r[1]) * 3)]); A.fill(0, r[0] * 3, (r[0] + r[1]) * 3); a.addUpdateRange(r[0] * 3, r[1] * 3); a.needsUpdate = true; }
export function hideItem(c, s, i) { // olingan mahsulotni yashirish (uchlarni bitta nuqtaga yig'ish)
  if (!s.save) { s.save = []; s.hid = []; } s.hid.push(i); hide(c.near, s, s.rN[i]); hide(c.far, s, s.rF[i]);
}
export function restock(s) { if (!s.save) return; for (const [a, o, d] of s.save) { a.array.set(d, o); a.addUpdateRange(o, d.length); a.needsUpdate = true; } s.save = s.hid = null; s.left = s.list.length; }
