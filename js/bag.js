// Vaznli mahsulot paketi: ogʻirlikka mos dona, ichi koʻrinadigan yupqa paket, tugun va tarozi yorligʻi.
import * as THREE from '../vendor/three.module.min.js';
import { fmt } from './catalog.js';
import { Geo, whole } from './geo.js';
import { tr } from './i18n.js';
// bitta donaning oʻrtacha vazni, gramm (suratda bir nechta boʻlsa, oʻshalarning jami)
export const GRAM = { olmaq: 190, olmay: 165, nok: 230, banan: 620, apelsin: 210, xurmo: 200, kivi: 95, pomidor: 340, piyoz: 130, sabzi: 110, baqlajon: 280, mandarin: 80, bodring: 100, bulgor: 170, sarim: 50, qulup: 18, uzum: 500 };
const LONG = new Set(['sabzi', 'bodring', 'baqlajon']), NET = 'kartosh', MAX = 3; // bitta paketga koʻpi bilan 3 kg solinadi
export const bagged = p => !!GRAM[p.id] || p.id === NET;
const grams = (p, q) => p.kg ? q * 1000 : p.unit ? p.price / p.unit.v * 1000 * q : GRAM[p.id] * q;
export const pieces = (p, q) => GRAM[p.id] ? Math.max(1, Math.round(grams(p, q) / GRAM[p.id])) : 0;
export function parts(p, q) { // 7 kg -> uchta teng paket; yigʻindisi aynan q
  if (!p.kg) return Array(q).fill(1); const n = Math.max(1, Math.ceil(q / MAX - 1e-6)), g = Math.round(q * 1000), a = Math.floor(g / n), r = g - a * n; return Array.from({ length: n }, (_, i) => (a + (i < r ? 1 : 0)) / 1000);
}
let sd = 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
function settle(n, r, long) { // donalar paketga tushib, bir-biriga tegib joylashadi
  const R = long ? r * (.5 + .95 * Math.sqrt(n)) : r * (.55 + 1.05 * Math.cbrt(n)), A = Math.max(1e-4, R - r), P = Array.from({ length: n }, (_, i) => ({ x: long ? 0 : (rnd() - .5) * A * 1.4, y: r + i * r * (long ? .5 : .45), z: (rnd() - .5) * A * 1.4 }));
  for (let k = 0; k < 220; k++) {
    for (const p of P) p.y -= r * .06;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = P[i], b = P[j]; let x = b.x - a.x, y = b.y - a.y, z = b.z - a.z; if (long) x = 0; const d = Math.hypot(x, y, z) || 1e-6, m = r * 1.94 - d; if (m > 0) { const f = m / d / 2; a.x -= x * f; a.y -= y * f; a.z -= z * f; b.x += x * f; b.y += y * f; b.z += z * f; } }
    for (const p of P) { const d = Math.hypot(p.x, p.z); if (d > A) { p.x *= A / d; p.z *= A / d; } const f = r + Math.min(1, d / R) ** 2 * R * .3; if (p.y < f) p.y = f; }
  }
  const lo = Math.min(...P.map(p => p.y)) - r; for (const p of P) p.y -= lo; return P.sort((a, b) => a.y - b.y);
}
const N = 24; // paket aylanasidagi boʻlaklar
function film(S, H, open) { // plyonka donalarga yopishib turadi, tepasi yigʻilib tugiladi
  const at = (h, i) => { const t = i / N * 6.28318, c = Math.sin(t), s = Math.cos(t); let m = 0; for (const b of S) { const y = h - b.y; if (Math.abs(y) < b.r) m = Math.max(m, b.x * c + b.z * s + Math.sqrt(b.r * b.r - y * y)); } return m; };
  const ys = [.03, .1, .2, .32, .44, .56, .68, .8, .9, .98].map(v => v * H); let R = ys.map(h => Array.from({ length: N }, (_, i) => at(h, i)));
  R = R.map((r, j) => r.map((v, i) => Math.max(v, (r[(i + 1) % N] + r[(i + N - 1) % N]) / 2, j && j < R.length - 1 ? (R[j - 1][i] + R[j + 1][i]) / 2 : 0) + .003));
  const T = R.at(-2), avg = T.reduce((a, b) => a + b) / N, add = (y, f) => { ys.push(y); R.push(T.map((v, i) => f(v, i))); };
  if (open) { R[R.length - 1] = T.map(v => v * .98 + .004); add(H + .05, v => (v + avg) / 2 * 1.02 + .006); add(H + .12, (v, i) => avg * 1.06 + .008 + Math.sin(i * 2.6) * .004); }
  else { add(H + .02, (v, i) => v * .55 + Math.sin(i * 3.1) * .003); add(H + .045, (v, i) => avg * .22 + .004 + (i % 2) * .004); add(H + .062, (v, i) => .008 + (i % 2) * .002); add(H + .074, (v, i) => .008 + (i % 2) * .002); add(H + .1, (v, i) => .024 + (i % 2) * .009); add(H + .135, (v, i) => .04 + (i % 3) * .009); }
  const p = [0, .001, 0], u = [.5, 0], x = [], M = ys.length; for (let j = 0; j < M; j++) for (let i = 0; i <= N; i++) { const t = i / N * 6.28318, r = R[j][i % N]; p.push(Math.sin(t) * r, ys[j] + (open || j < M - 1 ? 0 : Math.sin(i * 1.9) * .008), Math.cos(t) * r); u.push(i / N * 2, ys[j] / .3); }
  for (let i = 0; i < N; i++) x.push(0, 2 + i, 1 + i); for (let j = 0; j < M - 1; j++) for (let i = 0; i < N; i++) { const a = 1 + j * (N + 1) + i, b = a + N + 1; x.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(x); g.computeVertexNormals(); g.computeBoundingSphere(); g.front = h => { let k = 0; while (k < 8 && ys[k + 1] < h) k++; return R[k][0]; }; return g;
}
function crinkle() { // plyonka yuzasi: deyarli shaffof, burmalarida oq yaltiroq chiziqlar
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); sd = 77; x.fillStyle = 'rgba(236,244,250,.13)'; x.fillRect(0, 0, 256, 256); x.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const a = rnd() * 256, b = rnd() * 256, l = 20 + rnd() * 70, k = (rnd() - .5) * 46; x.strokeStyle = `rgba(255,255,255,${.12 + rnd() * .3})`; x.lineWidth = .7 + rnd() * 2.4; for (const o of [-256, 0, 256]) { x.beginPath(); x.moveTo(a + o, b); x.quadraticCurveTo(a + o + k, b + l * .5, a + o + k * .4, b + l); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const LW = .078, LH = .05;
export class Bags {
  constructor(view) { this.v = view; this.S = new Map; this.fm = new THREE.MeshStandardMaterial({ map: crinkle(), transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .16, metalness: 0, envMapIntensity: 1.5 }); this.lg = new THREE.PlaneGeometry(LW, LH); this.one = new Map; }
  fruit(p) { let g = this.one.get(p.id); if (!g) { const a = whole(p, LONG.has(p.id)); this.one.set(p.id, g = { a, b: a.build() }); } return g; } // markazi nolda turgan bitta dona
  shape(p, q) {
    const net = p.id === NET, n = pieces(p, q), k = p.id + (net ? Math.round(q * 10) : n); let s = this.S.get(k); if (s) return s; sd = 31 + n * 7 + p.i;
    if (net) { const f = Math.cbrt(Math.max(.3, q) / 3), g = new Geo(300, 600), h = p.fz * 2 * f; g.stamp(this.fruit(p).a, 0, h / 2, 0, 0, f); s = { n: 1, pos: [], geo: g.build(), w: p.fx * 2 * f, h, d: p.fy * f, ly: h * .45, lz: p.fy * f / 2 + .006 }; this.S.set(k, s); return s; }
    const long = LONG.has(p.id), r = long ? p.fx : n === 1 ? Math.max(p.fx, p.fz) : (p.fx + p.fz) / 2, P = settle(n, r, long), F = this.fruit(p).a, g = new Geo(F.nv * n + 80, F.ni * n + 120), B = [];
    for (const e of P) { e.yaw = p.id === 'banan' || p.id === 'uzum' ? (n > 1 ? rnd() * 6.283 : 0) : long ? (rnd() - .5) * .16 + (rnd() < .5 ? Math.PI : 0) : rnd() * 6.283; e.tilt = long || n === 1 ? 0 : (rnd() - .5) * .9; if (long) e.x = (rnd() - .5) * .012; g.stamp(F, e.x, e.y, e.z, e.yaw, 1, .86 + rnd() * .14, e.tilt); if (long) for (const o of [-1, -.5, 0, .5, 1]) B.push({ x: e.x + o * (p.fz - r), y: e.y, z: e.z, r }); else B.push({ ...e, r }); }
    const H = Math.max(...B.map(b => b.y + b.r)); g.box(0, H + .063, 0, .019, .009, .019, '#D4213D', {}, .4); const fl = film(B, H, false), w = Math.max(...B.map(b => Math.abs(b.x) + b.r)) * 2, d = Math.max(...B.map(b => Math.abs(b.z) + b.r)) * 2;
    s = { n, pos: P, geo: g.build(), film: fl, open: film(B, H, true), w: w + .008, h: H + .05, d: d + .008, ly: H * .52, lz: fl.front(H * .52) + .004 }; this.S.set(k, s); return s;
  }
  label(p, q) { // tarozidan chiqqan yorliq: nomi, vazni, narxi
    const c = document.createElement('canvas'); c.width = 312; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 312, 200); x.fillStyle = '#D4213D'; x.fillRect(0, 0, 312, 30); x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '800 19px Onest, sans-serif'; x.fillText('RASTA', 12, 16); x.fillStyle = '#1D2433'; let f = 25; do x.font = `700 ${f}px Onest, sans-serif`; while (x.measureText(p.name).width > 290 && --f > 13); x.fillText(p.name, 12, 52);
    x.font = '800 42px Onest, sans-serif'; x.fillText(p.kg ? `${q.toFixed(3).replace('.', ',')} ${tr('kg')}` : p.size, 12, 94); x.font = '700 27px Onest, sans-serif'; x.fillText(`${fmt(p.price * q)} ${tr('soʻm')}`, 12, 133); let X = 12; for (let i = 0; X < 298; i++) { const w = 1 + (i * 7 + p.i * 5 + Math.round(q * 100)) % 4; if (i % 2 === 0) x.fillRect(X, 154, w, 38); X += w + 1; }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t, color: '#E6E6E6', toneMapped: false });
  }
  make(p, q) { const s = this.shape(p, q), m = this.v.use(new THREE.Mesh(s.geo), 'A'); m.bag = s; if (s.film) { const f = new THREE.Mesh(s.film, this.fm); f.renderOrder = 4; m.add(f); m.fl = f; } const l = new THREE.Mesh(this.lg, this.label(p, q)); l.position.set(0, s.ly, s.lz); m.add(l); m.lb = l; return m; }
  free(m) { if (m.parent) m.parent.remove(m); const u = this.v.mats.A.users, i = u.indexOf(m); if (i >= 0) u.splice(i, 1); if (m.lb) { m.lb.material.map.dispose(); m.lb.material.dispose(); m.lb = null; } }
}
