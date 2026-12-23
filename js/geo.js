// Geometriya yig'uvchi: hamma statik narsa bitta material va kam sonli draw call bilan chiziladi.
import * as THREE from '../vendor/three.module.min.js';
const lin = new Float32Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; lin[i] = c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
const cache = {};
export function rgb(hex) { // '#rrggbb' -> chiziqli [r,g,b]
  if (Array.isArray(hex)) return hex;
  if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  return cache[hex] || (cache[hex] = [1, 3, 5].map(i => lin[parseInt(hex.slice(i, i + 2), 16)]));
}
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const mul = (a, k) => { a = rgb(a); return [a[0] * k, a[1] * k, a[2] * k]; };
export let WHITE = [0, 0];
export let AT = null;
export function setAtlas(a) { AT = a; WHITE = [(a.white[0] + a.white[2] / 2) / a.W, 1 - (a.white[1] + a.white[3] / 2) / a.H]; }
export function cell(r) { // atlas to'rtburchagi -> [u0,v0,u1,v1], v0 past
  const e = .75; return [(r[0] + e) / AT.W, 1 - (r[1] + r[3] - e) / AT.H, (r[0] + r[2] - e) / AT.W, 1 - (r[1] + e) / AT.H];
}
export class Geo {
  constructor(v = 1024, i = 1536) { this.nv = 0; this.ni = 0; this.p = new Float32Array(v * 3); this.n = new Int8Array(v * 4); this.u = new Uint16Array(v * 2); this.c = new Uint8Array(v * 4); this.x = new Uint32Array(i); }
  need(v, i) {
    if ((this.nv + v) * 3 > this.p.length) {
      const k = Math.max(this.p.length / 3 * 2, this.nv + v) | 0, g = (a, m) => { const b = new a.constructor(k * m); b.set(a); return b; };
      this.p = g(this.p, 3); this.n = g(this.n, 4); this.u = g(this.u, 2); this.c = g(this.c, 4);
    }
    if (this.ni + i > this.x.length) { const b = new Uint32Array(Math.max(this.x.length * 2, this.ni + i)); b.set(this.x); this.x = b; }
  }
  v(x, y, z, nx, ny, nz, u, v, c, gloss = 0) {
    if ((this.nv + 1) * 3 > this.p.length) this.need(1, 0);
    const i = this.nv++; this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z;
    this.n[i * 4] = nx * 127; this.n[i * 4 + 1] = ny * 127; this.n[i * 4 + 2] = nz * 127;
    this.u[i * 2] = u * 65535; this.u[i * 2 + 1] = v * 65535;
    this.c[i * 4] = Math.min(255, c[0] * 255); this.c[i * 4 + 1] = Math.min(255, c[1] * 255); this.c[i * 4 + 2] = Math.min(255, c[2] * 255); this.c[i * 4 + 3] = gloss * 255;
    return i;
  }
  t(a, b, c) { if (this.ni + 3 > this.x.length) this.need(0, 3); this.x[this.ni++] = a; this.x[this.ni++] = b; this.x[this.ni++] = c; }
  // to'rt nuqta: a past-chap, b past-o'ng, c yuqori-o'ng, d yuqori-chap
  quad(a, b, c, d, col, uv = null, gloss = 0, col2 = null) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const w = uv || [WHITE[0], WHITE[1], WHITE[0], WHITE[1]]; col = rgb(col); const c2 = col2 ? rgb(col2) : col;
    const i = this.v(...a, nx, ny, nz, w[0], w[1], col, gloss); this.v(...b, nx, ny, nz, w[2], w[1], col, gloss); this.v(...c, nx, ny, nz, w[2], w[3], c2, gloss); this.v(...d, nx, ny, nz, w[0], w[3], c2, gloss);
    this.t(i, i + 1, i + 2); this.t(i, i + 2, i + 3);
  }
  // x,y,z = markaz-past; f = {front,back,left,right,top,bottom} : {uv,c} yoki false
  box(x, y, z, w, h, d, col, f = {}, gloss = 0) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, g = z + d / 2, t = y + h, o = k => f[k] === false ? null : (f[k] || {});
    let s;
    if (s = o('front')) this.quad([a, y, g], [b, y, g], [b, t, g], [a, t, g], s.c || col, s.uv, gloss, s.c2);
    if (s = o('back')) this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], s.c || col, s.uv, gloss, s.c2);
    if (s = o('right')) this.quad([b, y, g], [b, y, e], [b, t, e], [b, t, g], s.c || col, s.uv, gloss, s.c2);
    if (s = o('left')) this.quad([a, y, e], [a, y, g], [a, t, g], [a, t, e], s.c || col, s.uv, gloss, s.c2);
    if (s = o('top')) this.quad([a, t, g], [b, t, g], [b, t, e], [a, t, e], s.c || col, s.uv, gloss, s.c2);
    if (s = o('bottom')) this.quad([a, y, e], [b, y, e], [b, y, g], [a, y, g], s.c || col, s.uv, gloss, s.c2);
  }
  // aylanma jism. pr: [[r,y,color,gloss,vTex|null]...], uvc: katak; front art har yarim aylanada takrorlanadi
  lathe(pr, seg, uvc, sx = 1, sz = 1, x = 0, y = 0, z = 0) {
    const m = pr.length;
    for (let k = 0; k < m - 1; k++) {
      const A = pr[k], B = pr[k + 1]; if (A.brk) continue;
      const dr = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dr, dy) || 1; let nr = dy / L, ny = -dr / L;
      const prev = k && !pr[k - 1].brk ? pr[k - 1] : null, next = k + 2 < m && !B.brk ? pr[k + 2] : null;
      const sm = (P, Q, S) => { if (!P || !S) return null; const a = [Q[1] - P[1], -(Q[0] - P[0])], b = [S[1] - Q[1], -(S[0] - Q[0])], la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1; if ((a[0] * b[0] + a[1] * b[1]) / la / lb < .55) return null; const c = [a[0] / la + b[0] / lb, a[1] / la + b[1] / lb], l = Math.hypot(...c) || 1; return [c[0] / l, c[1] / l]; };
      const na = sm(prev, A, B) || [nr, ny], nb = sm(A, B, next) || [nr, ny];
      const tex = A[4] != null && B[4] != null && uvc, base = this.nv, ca = rgb(A[2]), cb = rgb(tex ? B[2] : (B.lo || A[2])), W1 = [1, 1, 1];
      for (let s = 0; s <= seg; s++) {
        const th = s / seg * Math.PI * 2, sn = Math.sin(th), cs = Math.cos(th); // s=0 oldinga (+z)
        let u = WHITE[0], va = WHITE[1], vb = WHITE[1];
        if (tex) { let q = (s / seg * 2 + .5) % 1; if (s === seg / 4 || s === seg * 3 / 4) q = 1; u = uvc[0] + (uvc[2] - uvc[0]) * q; va = uvc[1] + (uvc[3] - uvc[1]) * A[4]; vb = uvc[1] + (uvc[3] - uvc[1]) * B[4]; }
        const N = (a) => { let x = a[0] * sn / sx, z = a[0] * cs / sz, y = a[1], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }, p = N(na), q = N(nb);
        this.v(x + sn * A[0] * sx, y + A[1], z + cs * A[0] * sz, ...p, u, va, tex ? W1 : ca, A[3] || 0);
        this.v(x + sn * B[0] * sx, y + B[1], z + cs * B[0] * sz, ...q, u, vb, tex ? W1 : cb, B[3] || 0);
        if (tex && (s === seg / 4 || s === seg * 3 / 4)) { // chok: rasm boshidan
          this.v(x + sn * A[0] * sx, y + A[1], z + cs * A[0] * sz, ...p, uvc[0], va, W1, A[3] || 0);
          this.v(x + sn * B[0] * sx, y + B[1], z + cs * B[0] * sz, ...q, uvc[0], vb, W1, B[3] || 0);
        }
      }
      let i = base; for (let s = 0; s < seg; s++) { if (tex && (s === seg / 4 || s === seg * 3 / 4)) i += 2; this.t(i, i + 2, i + 1); this.t(i + 1, i + 2, i + 3); i += 2; }
    }
  }
  sphere(x, y, z, rx, ry, rz, a, b, colf, gloss = .3) {
    const base = this.nv;
    for (let j = 0; j <= b; j++) { const ph = j / b * Math.PI, sp = Math.sin(ph), cp = Math.cos(ph); for (let i = 0; i <= a; i++) { const th = i / a * Math.PI * 2, X = Math.sin(th) * sp, Z = Math.cos(th) * sp; let nx = X / rx, ny = cp / ry, nz = Z / rz, l = Math.hypot(nx, ny, nz) || 1; this.v(x + X * rx, y + cp * ry, z + Z * rz, nx / l, ny / l, nz / l, WHITE[0], WHITE[1], typeof colf === 'function' ? colf(i / a, j / b, i) : rgb(colf), gloss); } }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = base + j * (a + 1) + i; if (j) this.t(k, k + a + 1, k + 1); if (j < b - 1) this.t(k + 1, k + a + 1, k + a + 2); }
  }
  // egri nay: pts [[x,y,z,r,color]]
  tube(pts, seg, gloss = .3) {
    const base = this.nv, n = pts.length, T = new THREE.Vector3, U = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3, V = new THREE.Vector3;
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], p = pts[k]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (Math.abs(T.y) > .95) U.set(1, 0, 0); else U.set(0, 1, 0);
      S.crossVectors(U, T).normalize(); V.crossVectors(T, S);
      for (let s = 0; s <= seg; s++) { const th = s / seg * 6.28318, c = Math.cos(th), q = Math.sin(th), nx = S.x * c + V.x * q, ny = S.y * c + V.y * q, nz = S.z * c + V.z * q; this.v(p[0] + nx * p[3], p[1] + ny * p[3], p[2] + nz * p[3], nx, ny, nz, WHITE[0], WHITE[1], rgb(p[4]), gloss); }
    }
    for (let k = 0; k < n - 1; k++) for (let s = 0; s < seg; s++) { const i = base + k * (seg + 1) + s; this.t(i, i + 1, i + seg + 1); this.t(i + 1, i + seg + 2, i + seg + 1); }
  }
  // tayyor shaklni joylash; qaytaradi: [boshlanish vertex, soni]
  stamp(g, x, y, z, yaw = 0, sc = 1, shade = 1, tilt = 0) {
    this.need(g.nv, g.ni); const s = Math.sin(yaw), c = Math.cos(yaw), b = this.nv, P = this.p, N = this.n, C = this.c, st = Math.sin(tilt), ct = Math.cos(tilt);
    for (let i = 0; i < g.nv; i++) {
      const j = b + i, i3 = i * 3, j3 = j * 3, i4 = i * 4, j4 = j * 4; let X = g.p[i3] * sc, Y = g.p[i3 + 1] * sc, Z = g.p[i3 + 2] * sc, nx = g.n[i4], ny = g.n[i4 + 1], nz = g.n[i4 + 2];
      if (tilt) { let t = Y * ct - Z * st; Z = Y * st + Z * ct; Y = t; t = ny * ct - nz * st; nz = ny * st + nz * ct; ny = t; }
      P[j3] = x + X * c + Z * s; P[j3 + 1] = y + Y; P[j3 + 2] = z - X * s + Z * c;
      N[j4] = nx * c + nz * s; N[j4 + 1] = ny; N[j4 + 2] = -nx * s + nz * c;
      this.u[j * 2] = g.u[i * 2]; this.u[j * 2 + 1] = g.u[i * 2 + 1];
      C[j4] = Math.min(255, g.c[i4] * shade); C[j4 + 1] = Math.min(255, g.c[i4 + 1] * shade); C[j4 + 2] = Math.min(255, g.c[i4 + 2] * shade); C[j4 + 3] = g.c[i4 + 3];
    }
    for (let i = 0; i < g.ni; i++) this.x[this.ni + i] = g.x[i] + b;
    this.nv += g.nv; this.ni += g.ni; return [b, g.nv];
  }
  transform(m) { const v = new THREE.Vector3, nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < this.nv; i++) { v.fromArray(this.p, i * 3).applyMatrix4(m).toArray(this.p, i * 3); v.set(this.n[i * 4], this.n[i * 4 + 1], this.n[i * 4 + 2]).applyMatrix3(nm).normalize(); this.n[i * 4] = v.x * 127; this.n[i * 4 + 1] = v.y * 127; this.n[i * 4 + 2] = v.z * 127; } return this; }
  build(target) {
    const g = target || new THREE.BufferGeometry, big = this.nv > 65535;
    g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, this.nv * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.n.slice(0, this.nv * 4), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(this.u.slice(0, this.nv * 2), 2, true));
    g.setAttribute('color', new THREE.BufferAttribute(this.c.slice(0, this.nv * 4), 4, true));
    const x = this.x.subarray(0, this.ni); g.setIndex(new THREE.BufferAttribute(big ? x.slice() : Uint16Array.from(x), 1));
    g.computeBoundingSphere(); return g;
  }
}
// ---------- mahsulot shakllari (oldi +z, asosi y=0) ----------
// Har mahsulotning sirti haqiqiy surat, hajmi esa suratdagi kontur boʻyicha quriladi. Kesim turi:
//   cyl: butilka, banka, stakan; box: quti, karton, xalta; puff: yumshoq paket; blob: yumaloq meva; flat: yassi qadoq va non
const KIND = { popkk: 'cyl', kefir: 'cyl', tunets: 'box', shprot: 'box', tvorog: 'puff', muzvan: 'puff', muzshok: 'puff', muzqul: 'puff', axlat: 'puff', krem: 'puff', splat: 'puff', dove: 'puff', kapuch: 'puff', halva: 'puff', pishgol: 'puff', pishtil: 'puff', makkad: 'puff', shokobod: 'puff', lagmon: 'box', gubka: 'box', salfet: 'box' };
const DIM = { tunets: [.1, .1, .04], shprot: [.1, .1, .03], mol: [.2, .13, .035], yumsh: [.2, .13, .035], tovuq: [.155, .21, .035], boldir: [.155, .21, .035], tuxum: [.25, .1, .07], lagmon: [.13, .16, .05], salfet: [.13, .13, .08], halva: [.15, .08, .04], sovun: [.095, .06, .03], dove: [.11, .07, .03], sariyog: [.115, .07, .035], baliq: [.13, .19, .025], tvorog: [.13, .1, .05], muzvan: [.1, .1, .07], muzshok: [.1, .1, .07], muzqul: [.1, .1, .07], krem: [.05, .15, .035] };
// savdodagi yarim uzunlik va qalinlik (metr); yo'q bo'lsa shakldan olinadi
const LAY = { banan: [.1, .07], uzum: [.085, .065], limon: [.09, .05], avokado: [.075, .06], lavlagi: [.13, .06], kartosh: [.15, .08], kokat: [.13, .03], baton: [.16, .085], qora: [.1, .09], kruass: [.08, .05], berliner: [.045, .055], somsa: [.065, .035], nontosh: [.115, .045], patir: [.13, .035], xorazm: [.15, .028], qulup: [.022, .03] };
const PACK = new Set(['kartosh', 'limon', 'avokado', 'lavlagi', 'kokat']), FLAT = new Set(['kartosh', 'limon', 'avokado', 'lavlagi', 'kokat', 'nontosh', 'patir', 'xorazm', 'somsa']);
// 3D hajmda shakli buziladigan mahsulotlar: rastada yassi, konturi kesilgan surat, qoʻlda esa assets/hd dagi toʻliq surat (roʻyxat atlas.json `hd` da)
const LEAN = { bodring: .6, sabzi: .6, baqlajon: .65, banan: .8, tarvuz: 1.15, qovoq: 1.15, limon: .8, avokado: .8, lavlagi: .8, kokat: .7, kartosh: .85, baton: .75 };
export function fit(P) { // oʻlchamlarni surat nisbatiga moslash: yuzasi saqlanadi, surat choʻzilmaydi
  for (const p of P) {
    const m = AT.m[p.id]; if (!m) continue; const a = m.a; p.foto = AT.hd && AT.hd[p.id] || 0; p.lean = LEAN[p.id] || .95;
    if (p.loose) {
      const L = LAY[p.id], s = L ? L[0] : p.shape === 'pearlike' ? .046 : p.shape === 'melon' ? Math.max(p.w, p.h) : ['round', 'bun', 'flatbread'].includes(p.shape) ? p.w : p.h;
      p.fz = a > 1 ? s / a : s; p.fx = a > 1 ? s : s * a; p.fy = L ? L[1] : Math.min(p.fx, p.fz) * 1.94; p.pack = PACK.has(p.id); p.kind = FLAT.has(p.id) ? 'flat' : 'blob';
    } else {
      p.kind = KIND[p.id] || ('pet can jar cup jug'.includes(p.shape) ? 'cyl' : p.shape === 'pouch' ? 'puff' : 'box');
      const D = DIM[p.id], A = D ? D[0] * D[1] : p.w * p.h, r = p.shape === 'jug' ? Math.min(.85, Math.max(.55, p.d / p.w)) : 1, h0 = p.h; let h = Math.sqrt(A / a); h = Math.min(h, Math.max(h0, .3));
      p.h = h; p.w = h * a; p.d = p.kind === 'cyl' ? p.w * r : Math.min(D ? D[2] : p.d, p.w * .95, h * .95); if (D || p.kind === 'puff' && p.shape === 'cup') p.o.lean = 1;
    }
  }
}
const tpl = {};
const ROLL = [0, .55, -.6, .28, -.3]; // mevalar bir xil turmasin: surat oʻz tekisligida biroz buriladi
export function product(p, lod = 0, v = 0) { // lod: 1 uzoq, 0 oddiy, -1 yaqin, -2 qoʻlda koʻrish (sochma mahsulot ham tik turadi)
  const k = p.id + lod + '_' + v; if (tpl[k]) return tpl[k];
  const g = new Geo(256, 512); if (p.o.ph) photo(g, p, lod); else if (p.foto) card(g, p, lod, ROLL[v]); else solid(g, p, lod); return tpl[k] = g;
}
// kesimning old yarmi: [x, z, nx, nz], x va z -1..1
function half(kind, far, hi, p) {
  if (kind === 'cyl' || kind === 'blob') { const n = far ? 4 : hi ? 16 : kind === 'blob' ? 5 : 8, o = []; for (let i = 0; i <= n; i++) { const t = (i / n - .5) * Math.PI; o.push([Math.sin(t), Math.cos(t), Math.sin(t), Math.cos(t)]); } return o; }
  if (kind === 'box') {
    const z0 = far ? -1 : 0; if (far) return [[-1, z0, -1, 0], [-1, 1, -1, 0], [-1, 1, 0, 1], [1, 1, 0, 1], [1, 1, 1, 0], [1, z0, 1, 0]];
    const c = ['bag', 'roll'].includes(p.shape) ? .012 : .0035, a = Math.min(.4, c * 2 / p.w), b = Math.min(.8, c * 2 / p.d), q = .7071; return [[-1, 0, -1, 0], [-1, 1 - b, -1, 0], [-1 + a * .29, 1 - b * .29, -q, q], [-1 + a, 1, 0, 1], [1 - a, 1, 0, 1], [1 - a * .29, 1 - b * .29, q, q], [1, 1 - b, 1, 0], [1, 0, 1, 0]];
  }
  const X = far ? [-1, -.55, .55, 1] : hi ? [-1, -.97, -.9, -.78, -.6, -.4, -.2, 0, .2, .4, .6, .78, .9, .97, 1] : [-1, -.94, -.75, -.4, 0, .4, .75, .94, 1];
  return X.map(x => [x, Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x), 2.6))), 0, 1]);
}
function card(g, p, lod, roll = 0) { // yassi surat, orqasidan ham oʻngidek koʻrinadi
  const m = AT.m[p.id], F = cell(AT.f[p.id]), R = m.r[lod > 0 ? 1 : lod < 0 ? 2 : 0], lay = p.loose && lod !== -2, w = p.loose ? p.fx * 2 : p.w, h = p.loose ? p.fz * 2 : p.h, W1 = [1, 1, 1];
  const S = lay ? Math.sin(p.lean) : 1, C = lay ? Math.cos(p.lean) : 0, cr = Math.cos(roll), sr = Math.sin(roll), z0 = lay ? h * C / 2 : p.loose ? 0 : p.d * .3;
  for (const s of p.loose || lod < 0 ? [1, -1] : [1]) {
    const b = g.nv; for (const r of R) for (const k of [1, 2]) { const x0 = (r[k] - .5) * w, y0 = (r[0] - .5) * h, q = Math.min(1, .5 + r[0] * .7), x = x0 * cr - y0 * sr, y = x0 * sr + y0 * cr + h / 2; g.v(s * x, y * S, z0 - y * C + (s < 0 ? -.0015 : 0), s * (k * 2 - 3) * .22, lay ? .3 : .1, s * (lay ? .88 : .96), F[0] + (F[2] - F[0]) * Math.min(.995, Math.max(.005, r[k] + (k === 1 ? .006 : -.006))), F[1] + (F[3] - F[1]) * (.004 + r[0] * .992), lay ? [q, q, q] : W1, .06); }
    for (let j = 0; j < R.length - 1; j++) { const a = b + j * 2; g.t(a, a + 1, a + 3); g.t(a, a + 3, a + 2); }
  }
}
export function whole(p, long) { // paket uchun bitta dona: tik turadi, markazi nolda; uzunlari yonboshlaydi
  const g = new Geo(256, 512); solid(g, p, 0, true); g.transform(new THREE.Matrix4().makeRotationZ(long ? Math.PI / 2 : 0).multiply(new THREE.Matrix4().makeTranslation(0, -p.fz, 0))); return g;
}
function solid(g, p, lod, stand) {
  const m = AT.m[p.id], F = cell(AT.f[p.id]), far = lod > 0, hi = lod < 0, loose = p.loose, kind = p.kind, soft = kind === 'puff' || kind === 'flat', W1 = [1, 1, 1];
  const w = loose ? p.fx * 2 : p.w, h = loose ? p.fz * 2 : p.h, d = loose ? p.fy : p.d, H = half(kind, far, hi, p), nx = H.length;
  let R = m.r[far ? 1 : hi ? 2 : 0]; const at = v => { let i = 1; while (i < R.length - 1 && R[i][0] < v) i++; const a = R[i - 1], b = R[i], t = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0] || 1))); return [v, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  if (soft || kind === 'blob') R = (far ? (soft ? [0, .12, .88, 1] : [0, .1, .32, .68, .9, 1]) : hi ? [0, .01, .03, .07, .13, .2, .3, .4, .5, .6, .7, .8, .87, .93, .97, .99, 1] : kind === 'blob' ? [0, .03, .13, .32, .5, .68, .87, .97, 1] : [0, .02, .08, .2, .38, .62, .8, .92, .98, 1]).map(at); // yumshoq sirtga oraliq qatorlar kerak
  const mw = Math.max(...R.map(r => r[2] - r[1])) || 1, n = R.length, G = kind === 'cyl' ? (p.shape === 'can' ? .5 : .4) : kind === 'puff' ? .38 : p.loose ? .3 : .18, lay = loose && lod !== -2 && !stand;
  const dep = (r) => { const q = (r[2] - r[1]); if (kind === 'cyl') return q * w / 2 * (d / w); if (kind === 'blob') return d / 2 * q / mw; if (kind === 'box') return d / 2; return d / 2 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * r[0] - 1), kind === 'flat' ? 2.6 : 4))) + .0012; };
  const put = (x, y, z, a, b, c, u, v, col, gl) => lay ? g.v(x, z + d / 2, h / 2 - y, a, c, -b, u, v, col, gl) : g.v(x, y, z, a, b, c, u, v, col, gl);
  for (const s of far ? [1] : [1, -1]) {
    const pos = (j, i) => { const r = R[j], q = (r[2] - r[1]) / 2 * w, c = ((r[1] + r[2]) / 2 - .5) * w; return [c + s * H[i][0] * q, r[0] * h, s * H[i][1] * dep(r)]; }, b0 = g.nv;
    for (let j = 0; j < n; j++) for (let i = 0; i < nx; i++) {
      const r = R[j], q = H[i], P = pos(j, i), j0 = Math.max(0, j - 1), j1 = Math.min(n - 1, j + 1), hw = (r[2] - r[1]) / 2 * w; let N;
      if (kind === 'box') N = [q[2] * s, 0, q[3] * s];
      else if (soft) { const A = pos(j, Math.max(0, i - 1)), B = pos(j, Math.min(nx - 1, i + 1)), C = pos(j0, i), D = pos(j1, i), a = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], b = [D[0] - C[0], D[1] - C[1], D[2] - C[2]]; N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
      else { const e = dep(r) || 1e-5, sl = -((R[j1][2] - R[j1][1]) - (R[j0][2] - R[j0][1])) / 2 * w / ((R[j1][0] - R[j0][0]) * h || 1), L = Math.hypot(q[2], q[3] * Math.max(hw, 1e-5) / e) || 1; N = [s * q[2] / L, Math.max(-3, Math.min(3, sl)), s * q[3] * Math.max(hw, 1e-5) / e / L]; }
      const l = Math.hypot(...N) || 1, back = loose && s < 0 ? -1 : 1, t = r[1] + (r[2] - r[1]) * (.5 + q[0] * back * .488), v = .004 + r[0] * .992;
      put(P[0], P[1], P[2], N[0] / l, N[1] / l, N[2] / l, F[0] + (F[2] - F[0]) * t, F[1] + (F[3] - F[1]) * v, W1, G);
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = b0 + j * nx + i; g.t(a, a + 1, a + nx + 1); g.t(a, a + nx + 1, a + nx); }
  }
  if (kind === 'cyl' || kind === 'box') for (const top of lod < 0 ? [1, 0] : [1]) { // qopqoq va tag
    const r = top ? R[n - 1] : R[0], q = (r[2] - r[1]) / 2 * w, c = ((r[1] + r[2]) / 2 - .5) * w, e = dep(r), col = rgb(top ? m.t : mul(m.s, .7)), o = []; for (const s of [1, -1]) for (const a of H) if (a[1] >= 0) o.push([c + s * a[0] * q, s * a[1] * e]);
    const y = r[0] * h, b = g.v(c, y, 0, 0, top ? 1 : -1, 0, WHITE[0], WHITE[1], col, .25); for (const a of o) g.v(a[0], y, a[1], 0, top ? 1 : -1, 0, WHITE[0], WHITE[1], col, .25);
    for (let i = 0; i < o.length; i++) { const a = b + 1 + i, z = b + 1 + (i + 1) % o.length; top ? g.t(b, a, z) : g.t(b, z, a); }
  }
  if (p.shape === 'tray' && lod !== -2) { const M = new THREE.Matrix4().makeRotationX(-.28).setPosition(0, d / 2 * Math.sin(.28), -.012); g.transform(M); }
}
// haqiqiy suratdan olingan qadoq: surat konturi boʻyicha aylanma shakl, suratda yoʻq qismlar (qopqoq, tub) rang bilan
function photo(g, p, lod) {
  const J = AT.p[p.o.ph], ky = p.h / (J.b - J.a), kr = p.w / 2 / J.k, W1 = [1, 1, 1], G = p.shape === 'can' ? .5 : .3, pr = [], far = lod > 0;
  const add = R => { for (const q of R) { const t = [q[0] * kr, (q[1] - J.a) * ky, q[2], q[3]]; if (q[4]) t.brk = 1; pr.push(t); } };
  if (!far) add(J.lo); for (const [y, r] of J.pr[lod < 0 ? 0 : far ? 2 : 1]) pr.push([r * kr, (y - J.a) * ky, W1, G, (y - J.y0) / (1 - J.y0)]); pr[pr.length - 1].brk = 1;
  if (far) { let q = []; J.hi.forEach((r, i) => { q.push(r); const e = i === J.hi.length - 1; if (r[4] || e) { add(e ? [q[0], q[q.length - 2], r] : [q[0], r]); q = []; } }); } else add(J.hi);
  g.lathe(pr, far ? 8 : lod < 0 ? 40 : 16, cell(J.c));
}
