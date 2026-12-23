// Odamlar: Microsoft Rocketbox avatarlari (MIT). Skelet 23 suyak, animatsiya kvaternion jadvalidan o'qiladi.
import * as THREE from '../vendor/three.module.min.js';
const dec = (s, T) => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); };
let D = null, NB = 23; const people = {}; // odam fayli umumiy fayldan oldin ham kelishi mumkin
const B = {}; // suyak indekslari
const q1 = new THREE.Quaternion, q2 = new THREE.Quaternion, q3 = new THREE.Quaternion, m1 = new THREE.Matrix4, m2 = new THREE.Matrix4;
const v = Array.from({ length: 14 }, () => new THREE.Vector3);
export function initPeople(json) {
  D = json; NB = json.bones.length; D.bones.forEach((b, i) => B[b.replace('Bip01 ', '')] = i);
  D.people = people; const c = D.clips; D.clips = {}; addClips(c);
}
export const addPerson = (n, p) => { people[n] = p; };
export function addClips(L) { for (const k in L) { const c = L[k]; c.Q = dec(c.q, Int16Array); c.T = dec(c.t, Float32Array); c.q = c.t = null; D.clips[k] = c; } }
export const clipInfo = k => D.clips[k];
const geos = {};
function geometry(name) {
  if (geos[name]) return geos[name]; const p = D.people[name], g = new THREE.BufferGeometry, P = dec(p.pos, Int16Array), f = new Float32Array(P.length); for (let i = 0; i < f.length; i++) f[i] = P[i] / 8000;
  g.setAttribute('position', new THREE.BufferAttribute(f, 3)); const n3 = dec(p.nor, Int8Array), n4 = new Int8Array(p.n * 4); for (let i = 0; i < p.n; i++) { n4[i * 4] = n3[i * 3]; n4[i * 4 + 1] = n3[i * 3 + 1]; n4[i * 4 + 2] = n3[i * 3 + 2]; }
  g.setAttribute('normal', new THREE.BufferAttribute(n4, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(dec(p.uv, Uint16Array), 2, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(dec(p.j, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(dec(p.w, Uint8Array), 4, true)); g.setIndex(new THREE.BufferAttribute(dec(p.i, Uint16Array), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.25); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1.9, 1)); return geos[name] = g;
}
export class Person {
  constructor(name, mat) {
    const p = D.people[name]; this.name = name; this.f = name.includes('female') ? 'f' : 'm'; this.g = new THREE.Group; this.h = p.h; this.hf = p.hf;
    this.bones = D.bones.map((b, i) => { const o = new THREE.Bone, r = p.rest[i]; o.position.fromArray(r); o.quaternion.fromArray(r, 3); return o; });
    this.bones.forEach((b, i) => { if (p.par[i] >= 0) this.bones[p.par[i]].add(b); });
    const inv = p.bind.map(r => new THREE.Matrix4().compose(v[0].fromArray(r), q1.fromArray(r, 3), v[1].set(1, 1, 1)).invert());
    this.mesh = new THREE.SkinnedMesh(geometry(name), mat); this.mesh.add(this.bones[0]); this.mesh.bind(new THREE.Skeleton(this.bones, inv), new THREE.Matrix4); this.g.add(this.mesh);
    this.restY = p.rest[0][1]; this.a = 'idle'; this.b = null; this.w = 1; this.ta = Math.random(); this.tb = 0; this.rate = 1; this.ik = 0;
    this.up = [B['L UpperArm'], B['R UpperArm']]; this.fo = [B['L Forearm'], B['R Forearm']]; this.ha = [B['L Hand'], B['R Hand']]; this.arm = null; this.fade = 5; this.headScale = 1;
  }
  clip(k) { return D.clips[this.f + k] || D.clips[k] || D.clips[this.f + 'idle']; }
  play(k, fade = 5) { if (this.a === k) return; this.b = this.a; this.tb = this.ta; this.a = k; const sync = (x) => x === 'walk' || x === 'run'; this.ta = sync(k) && sync(this.b) ? this.tb : (sync(k) ? 0 : Math.random() * .1); this.w = 0; this.fade = fade; }
  sample(k, t, w) { // w=1 to'liq yozish, aks holda aralashtirish
    const c = this.clip(k), n = c.n - 1, x = (t - Math.floor(t)) * n, i = Math.min(n - 1, x | 0), f = x - i, Q = c.Q, o = i * NB * 4, o2 = o + NB * 4, S = 1 / 32767;
    for (let b = 0, j = 0; b < NB; b++, j += 4) {
      let ax = Q[o + j], ay = Q[o + j + 1], az = Q[o + j + 2], aw = Q[o + j + 3]; ax += (Q[o2 + j] - ax) * f; ay += (Q[o2 + j + 1] - ay) * f; az += (Q[o2 + j + 2] - az) * f; aw += (Q[o2 + j + 3] - aw) * f; ax *= S; ay *= S; az *= S; aw *= S;
      const q = this.bones[b].quaternion; if (w >= 1) { const l = 1 / Math.hypot(ax, ay, az, aw); q.set(ax * l, ay * l, az * l, aw * l); }
      else { const d = q.x * ax + q.y * ay + q.z * az + q.w * aw < 0 ? -w : w, e = 1 - w; ax = q.x * e + ax * d; ay = q.y * e + ay * d; az = q.z * e + az * d; aw = q.w * e + aw * d; const l = 1 / Math.hypot(ax, ay, az, aw); q.set(ax * l, ay * l, az * l, aw * l); }
    }
    const T = c.T, s = this.restY / (this.f === 'm' ? .895 : .923), p = this.bones[0].position, o3 = i * 3; const px = (T[o3] + (T[o3 + 3] - T[o3]) * f) * s, py = (T[o3 + 1] + (T[o3 + 4] - T[o3 + 1]) * f) * s, pz = (T[o3 + 2] + (T[o3 + 5] - T[o3 + 2]) * f) * s;
    if (w >= 1) p.set(px, py, pz); else { p.x += (px - p.x) * w; p.y += (py - p.y) * w; p.z += (pz - p.z) * w; }
  }
  update(dt, speed) { // speed: m/s, qadam tezligini moslash uchun
    const r = k => { const c = this.clip(k); return (k === 'walk' || k === 'run') ? speed / c.v / c.d : this.rate / c.d; };
    this.ta += dt * r(this.a); if (this.w < 1) { this.tb += dt * r(this.b); this.w = Math.min(1, this.w + dt * this.fade); const e = this.w * this.w * (3 - 2 * this.w); this.sample(this.b, this.tb, 1); this.sample(this.a, this.ta, e); } else this.sample(this.a, this.ta, 1);
    if (this.headScale !== 1) this.bones[B.Head].scale.setScalar(this.headScale);
  }
  bend(names, axis, ang, part) { // suyaklarni dunyo o'qi atrofida egish; har biriga ulushi
    if (Math.abs(ang) < 1e-4) return; names.forEach((n, i) => { const b = this.bones[B[n]]; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(q3); q1.setFromAxisAngle(axis, ang * part[i]); q2.copy(q3).multiply(b.quaternion).premultiply(q1); b.quaternion.copy(q3.invert().multiply(q2)); b.updateMatrixWorld(true); });
  }
  gaze(at, w, nod = 0) { // boshni nuqtaga burish: bo'yin va bosh bo'lishib oladi, ortiqcha burilmaydi
    const H = this.bones[B.Head]; if (!this.hf0) { const r = D.people[this.name].bind[B.Head]; this.hf0 = new THREE.Vector3(0, 0, 1).applyQuaternion(q1.fromArray(r, 3).invert()); }
    H.updateWorldMatrix(true, false); const o = v[0].setFromMatrixPosition(H.matrixWorld), f = v[1].copy(this.hf0).applyQuaternion(H.getWorldQuaternion(q2)), t = v[2].subVectors(at, o); o.y += .08;
    const yaw0 = Math.atan2(f.x, f.z), body = this.g.rotation.y; let y = Math.atan2(t.x, t.z) - body; while (y > Math.PI) y -= Math.PI * 2; while (y < -Math.PI) y += Math.PI * 2; y = THREE.MathUtils.clamp(y, -1.15, 1.15) + body; const p = THREE.MathUtils.clamp(Math.atan2(t.y - .08, Math.hypot(t.x, t.z)) * .8, -.8, .35) - nod;
    let dy = y - yaw0; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; const dp = p - Math.asin(THREE.MathUtils.clamp(f.y, -1, 1));
    this.bend(['Neck', 'Head'], v[3].set(0, 1, 0), dy * w, [.45, .55]); this.bend(['Neck', 'Head'], v[4].set(-Math.cos(y), 0, Math.sin(y)), dp * w, [.4, .6]);
  }
  // qo'llarni nishonga yetkazish: T = [chap, o'ng] {p:Vector3, F:barmoq yo'nalishi, N:kaft yo'nalishi}
  reach(T, w) {
    if (w <= .001) return; this.g.updateWorldMatrix(true, false); this.mesh.updateMatrixWorld(true);
    for (let s = 0; s < 2; s++) {
      const t = T[s]; if (!t) continue; const wt = w * (t.w == null ? 1 : t.w); if (wt <= .001) continue; const U = this.bones[this.up[s]], F = this.bones[this.fo[s]], H = this.bones[this.ha[s]];
      const S = v[0].setFromMatrixPosition(U.matrixWorld), E = v[1].setFromMatrixPosition(F.matrixWorld), W = v[2].setFromMatrixPosition(H.matrixWorld), a = S.distanceTo(E), b = E.distanceTo(W);
      const dir = v[3].subVectors(t.p, S); let d = dir.length(); const mx = (a + b) * .985; if (d > mx) d = mx; dir.normalize();
      const ca = THREE.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
      const pole = v[4].set(0, -1, 0).addScaledVector(v[5].setFromMatrixColumn(this.g.matrixWorld, 0).normalize(), s ? -.55 : .55).addScaledVector(v[6].setFromMatrixColumn(this.g.matrixWorld, 2).normalize(), -.35); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      const E2 = v[7].copy(S).addScaledVector(dir, a * ca).addScaledVector(pole, a * sa), W2 = v[8].copy(S).addScaledVector(dir, d);
      this.turn(U, v[9].subVectors(E, S).normalize(), v[10].subVectors(E2, S).normalize(), wt); U.updateMatrixWorld(true);
      E.setFromMatrixPosition(F.matrixWorld); W.setFromMatrixPosition(H.matrixWorld); this.turn(F, v[9].subVectors(W, E).normalize(), v[10].subVectors(W2, E).normalize(), wt); F.updateMatrixWorld(true);
      if (t.F) { const h = this.hf[s], da = v[9].set(h[0], h[1], h[2]).normalize(), na = v[10].set(h[3], h[4], h[5]), xa = v[11].crossVectors(da, na).normalize(); na.crossVectors(xa, da); m1.makeBasis(da, na, xa); const db = v[12].copy(t.F).normalize(), nb = v[13].copy(t.N), xb = v[5].crossVectors(db, nb).normalize(); nb.crossVectors(xb, db); m2.makeBasis(db, nb, xb).multiply(m1.transpose()); q1.setFromRotationMatrix(m2); F.getWorldQuaternion(q2).invert(); q1.premultiply(q2); H.quaternion.slerp(q1, wt); }
    }
  }
  turn(bone, from, to, w) { q1.setFromUnitVectors(from, to); if (w < 1) q1.slerp(q3.identity(), 1 - w); bone.getWorldQuaternion(q2); q2.premultiply(q1); bone.parent.getWorldQuaternion(q3).invert(); bone.quaternion.copy(q3.multiply(q2)); }
  head(out) { return out.setFromMatrixPosition(this.bones[B.Head].matrixWorld); }
}
