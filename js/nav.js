// Yo'l topish: 0.25 m katakli panjara, A*, yo'lni silliqlash; doira-to'rtburchak to'qnashuvi
export class Nav {
  constructor(cols, X, Z, r = .42, c = .25) {
    this.c = c; this.X = X; this.Z = Z; this.w = Math.ceil(2 * X / c); this.h = Math.ceil(2 * Z / c); const n = this.w * this.h; this.b = new Uint8Array(n); this.cost = new Float32Array(n); this.cols = cols;
    const D = new Float32Array(n).fill(9), R = .85, lim = (v, S, k) => Math.max(0, Math.min(k, Math.floor((v + S) / c))); // har toʻsiq faqat oʻz atrofidagi kataklarni hisoblaydi
    for (const o of cols) for (let j = lim(o.z0 - R, Z, this.h), J = Math.min(this.h - 1, lim(o.z1 + R, Z, this.h)); j <= J; j++) for (let i = lim(o.x0 - R, X, this.w), I = Math.min(this.w - 1, lim(o.x1 + R, X, this.w)); i <= I; i++) { const x = (i + .5) * c - X, z = (j + .5) * c - Z, dx = Math.max(o.x0 - x, 0, x - o.x1), dz = Math.max(o.z0 - z, 0, z - o.z1), d = Math.sqrt(dx * dx + dz * dz), k = j * this.w + i; if (d < D[k]) D[k] = d; }
    for (let k = 0; k < n; k++) { const m = D[k]; this.b[k] = m < r ? 1 : 0; this.cost[k] = m < R ? (R - m) * 3 : 0; }
    this.g = new Float32Array(n); this.from = new Int32Array(n); this.st = new Uint32Array(n); this.stamp = 0; this.heap = new Int32Array(n * 2); this.f = new Float32Array(n);
  }
  idx(x, z) { const i = Math.max(0, Math.min(this.w - 1, (x + this.X) / this.c | 0)), j = Math.max(0, Math.min(this.h - 1, (z + this.Z) / this.c | 0)); return j * this.w + i; }
  near(k) { if (!this.b[k]) return k; const x = k % this.w, y = k / this.w | 0; for (let r = 1; r < 14; r++) { let best = -1, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue; const q = Y * this.w + X; if (!this.b[q] && i * i + j * j < bd) { bd = i * i + j * j; best = q; } } if (best >= 0) return best; } return k; }
  pos(k) { return { x: (k % this.w + .5) * this.c - this.X, z: ((k / this.w | 0) + .5) * this.c - this.Z }; }
  clear(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .1); for (let i = 1; i < n; i++) { const k = this.idx(ax + (bx - ax) * i / n, az + (bz - az) * i / n); if (this.b[k] || this.cost[k] > 1.1) return false; } return true; }
  path(x0, z0, x1, z1) {
    const s = this.near(this.idx(x0, z0)), e = this.near(this.idx(x1, z1)), W = this.w, { g, from, st, heap, f, b } = this, t = ++this.stamp; let n = 0;
    const ex = e % W, ey = e / W | 0, H = k => { const dx = Math.abs(k % W - ex), dy = Math.abs((k / W | 0) - ey); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
    const push = k => { let i = n++; while (i) { const p = (i - 1) >> 1; if (f[heap[p]] <= f[k]) break; heap[i] = heap[p]; i = p; } heap[i] = k; }, pop = () => { const r = heap[0], k = heap[--n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && f[heap[c + 1]] < f[heap[c]]) c++; if (f[heap[c]] >= f[k]) break; heap[i] = heap[c]; i = c; } heap[i] = k; return r; };
    g[s] = 0; st[s] = t; from[s] = -1; f[s] = H(s); push(s); let ok = false, it = 0;
    while (n && it++ < 60000) { const k = pop(); if (k === e) { ok = true; break; } const x = k % W, y = k / W | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j) continue; const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= this.h) continue; const q = Y * W + X; if (b[q] || (i && j && (b[y * W + X] || b[Y * W + x]))) continue; const c = g[k] + (i && j ? 1.414 : 1) + this.cost[q]; if (st[q] !== t || c < g[q] - 1e-4) { st[q] = t; g[q] = c; from[q] = k; f[q] = c + H(q); if (n < heap.length - 2) push(q); } } }
    if (!ok) return null; const p = []; for (let k = e; k >= 0; k = from[k]) p.push(this.pos(k)); p.reverse(); p[0] = { x: x0, z: z0 };
    const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = Math.min(p.length - 1, i + 60); while (j > i + 1 && !this.clear(p[i].x, p[i].z, p[j].x, p[j].z)) j--; o.push(p[j]); i = j; } if (!b[this.idx(x1, z1)]) o[o.length - 1] = { x: x1, z: z1 }; return o;
  }
}
// doirani to'siqlardan itarib chiqarish; out.x/out.z ni o'zgartiradi
export function pushOut(cols, o, r) { let hit = false; for (let k = 0; k < 2; k++) for (let i = 0; i < cols.length; i++) { const c = cols[i], nx = o.x < c.x0 ? c.x0 : o.x > c.x1 ? c.x1 : o.x, nz = o.z < c.z0 ? c.z0 : o.z > c.z1 ? c.z1 : o.z, dx = o.x - nx, dz = o.z - nz, d = dx * dx + dz * dz; if (d >= r * r) continue; hit = true; if (d > 1e-8) { const l = Math.sqrt(d), m = (r - l) / l; o.x += dx * m; o.z += dz * m; } else { const a = o.x - c.x0, b = c.x1 - o.x, e = o.z - c.z0, f = c.z1 - o.z, m = Math.min(a, b, e, f); if (m === a) o.x = c.x0 - r; else if (m === b) o.x = c.x1 + r; else if (m === e) o.z = c.z0 - r; else o.z = c.z1 + r; } } return hit; }
