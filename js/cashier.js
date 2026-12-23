// Kassir va qahramonning kassadagi harakatlari: qoʻl, gavda va bosh bitta maqsadga birga boʻysunadi.
import * as THREE from '../vendor/three.module.min.js';
const V3 = THREE.Vector3, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), UP = new V3(0, 1, 0), a1 = new V3, a2 = new V3, a3 = new V3;
const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
// ---- qoʻl-gavda-bosh boshqaruvi ----
export class Arms {
  constructor(m) { this.m = m; this.h = [0, 1].map(() => ({ p: new V3, F: new V3(0, 0, 1), N: new V3(0, -1, 0), w: 0, to: new V3, tF: new V3(0, 0, 1), tN: new V3(0, -1, 0), on: false, k: 13 })); this.lean = 0; this.twist = 0; this.eye = new V3; this.look = null; this.lw = 0; this.nod = 0; this.t = Math.random() * 9; this.base = .05; this.arm = [0, 1].map(s => m.bones[m.fo[s]].position.length() + m.bones[m.ha[s]].position.length()); }
  hand(s, x, y, z, F, N, k = 13) { const h = this.h[s]; h.to.set(x, y, z); h.tF.copy(F); h.tN.copy(N); h.k = k; h.on = true; if (h.w < .02) { h.p.setFromMatrixPosition(this.m.bones[this.m.ha[s]].matrixWorld); h.F.copy(F); h.N.copy(N); } }
  free(s) { this.h[s].on = false; }
  // m.update() dan keyin chaqiriladi: skelet har kadr asosiy animatsiyadan boshlanadi
  apply(dt) {
    const m = this.m, g = m.g, y = g.rotation.y, fx = Math.sin(y), fz = Math.cos(y); this.t += dt; let busy = 0, side = 0, over = -.2;
    g.updateWorldMatrix(true, false); m.mesh.updateMatrixWorld(true);
    this.h.forEach((h, s) => {
      h.w += ((h.on ? 1 : 0) - h.w) * (1 - Math.exp(-dt * 9)); const e = 1 - Math.exp(-dt * h.k); h.p.lerp(h.to, e); h.F.lerp(h.tF, e); h.N.lerp(h.tN, e); if (!h.on) return;
      const dx = h.to.x - g.position.x, dz = h.to.z - g.position.z, w = h.k > 13 ? 1 : .35; side += (dx * fz - dz * fx) * w; busy += w;
      over = Math.max(over, a1.setFromMatrixPosition(m.bones[m.up[s]].matrixWorld).distanceTo(h.to) - this.arm[s] * .9);
    });
    // qoʻl yetmasa gavda egiladi: qoʻl toʻliq choʻzilib, qotib qolmaydi
    const want = busy ? clamp(this.lean + over * 1.3, this.base, .55) : 0, tw = busy ? clamp(side / busy * .95, -.5, .5) : 0; this.lean += (want - this.lean) * (1 - Math.exp(-dt * 7)); this.twist += (tw - this.twist) * (1 - Math.exp(-dt * 6));
    const L = this.lean + Math.sin(this.t * 1.5) * .008; a2.set(fz, 0, -fx); m.bend(['Spine', 'Spine1', 'Spine2'], a2, L, [.4, .35, .25]); m.bend(['Spine', 'Spine1', 'Spine2'], UP, this.twist, [.25, .35, .4]);
    this.lw += ((this.look ? 1 : 0) - this.lw) * (1 - Math.exp(-dt * 5)); if (this.look) { if (this.lw < .05) this.eye.copy(this.look); this.eye.lerp(this.look, 1 - Math.exp(-dt * 8)); }
    this.nod = Math.max(0, this.nod - dt * 1.6); if (this.lw > .01) m.gaze(this.eye, this.lw, Math.sin(this.nod * Math.PI) * .22);
    m.reach(this.h, 1);
  }
}
// ushlash: kaft mahsulot yonidan, barmoqlar oldinga. d: xodimdan mahsulotga qaragan yoʻnalish belgisi (x boʻyicha)
const F = [new V3(-.95, -.28, -.12), new V3(-.95, -.28, .12)], N = [new V3(0, -.25, -1), new V3(0, -.25, 1)], FR = new V3(-1, -.12, 0), DN = new V3(0, -1, 0), OF = new V3(-1, .02, 0), OUP = new V3(0, 1, -.35);
const Y = .882, SPEED = .72; // lenta balandligi va tezligi (m/s)
export class Cashier {
  constructor(G, m, lane) {
    this.G = G; this.m = m; this.l = lane; this.A = new Arms(m); this.jobs = []; this.speed = 1; this.mode = 'off'; this.moving = false; this.on = {}; this.cust = new V3(lane.stand.x, 1.6, lane.stand.z); this.seq = null; this.lookT = 0; this.gl = new V3; m.ctl = this;
    this.pick = lane.scan - .27; this.z0 = lane.belt0 + .14; m.g.position.set(lane.staff.x, 0, lane.staff.z);
  }
  get free() { return !this.jobs.length; }
  canPlace() { const j = this.jobs.at(-1); return this.jobs.filter(j => j.st === 'belt' || j.st === 'put').length < 7 && (!j || j.st !== 'put' && (j.st !== 'belt' || j.z > this.z0 + j.r + .1)); }
  // mahsulotni lentaga qoʻyish; from - aravacha yoki xaridor qoʻli
  feed(mesh, p, q, from) { const B = mesh.bag, r = B ? clamp(B.d / 2, .04, .15) : clamp((p.loose ? (p.fz || p.w) : p.w / 2), .03, .15), n = this.jobs.length; const j = { m: mesh, p, q, r, h: B ? clamp(B.h, .06, .34) : clamp(p.loose ? (p.fy || p.w) : p.h, .03, .34), st: 'put', t: 0, z: this.z0, x: this.l.x + ((this.n = (this.n || 0) + 1) % 3 - 1) * .05, yaw: -Math.PI / 2 + (this.n % 5 - 2) * .12, from: from.clone(), big: B && B.w > .13 || r > .115 || p.w * p.h > .05 || q >= 2 && p.kg }; mesh.position.copy(from); this.jobs.push(j); return j; }
  clear() { for (const j of this.jobs) this.on.gone ? this.on.gone(j) : this.G.unprop(j.m); this.jobs.length = 0; this.cur = null; }
  play(k) { this.m.play(k); }
  set(mode) { this.mode = mode; this.seq = null; if (mode === 'off') { this.A.free(0); this.A.free(1); this.A.look = null; this.speed = 1; } this.show(null); }
  greet() { this.A.nod = 1; }
  show(k) { for (const n in this.G.tillProps) if (this.G.tillProps[n].owner === this) this.G.tillProps[n].mesh.visible = false, this.G.tillProps[n].owner = null; this.prop = k ? this.G.tillProps[k] : null; if (this.prop) { this.prop.owner = this; this.prop.mesh.visible = true; } }
  // ketma-ket harakatlar: [{d, L, R, look, prop, at}] ; L/R: [x, y, z] kassaga nisbatan
  run(seq, end) { this.seq = { S: seq, i: -1, t: 0, d: 0, end }; }
  tick(dt) {
    const d = Math.min(dt, .12) * this.speed, A = this.A, l = this.l; this.belt(d); if (this.mode === 'off') { this.idle(dt); A.apply(dt); return; }
    if (this.seq) this.script(d); else this.scan(d); A.apply(dt * Math.max(1, this.speed));
    if (this.prop) { const h = A.h[0], w = a1.setFromMatrixPosition(this.m.bones[this.m.ha[0]].matrixWorld), o = this.prop.mesh; o.position.copy(w).addScaledVector(h.F, .13); o.position.y += .015; o.rotation.set(0, Math.PI / 2, 0); }
  }
  idle(dt) { // xaridor yoʻq: qoʻllar tushgan, atrofga qarab turadi, yaqinlashganga qaraydi
    const p = this.G.p, l = this.l, near = Math.hypot(p.x - l.x, p.z - l.z) < 3.6 && this.G.mode !== 'menu'; if (near) { this.gl.set(p.x, 1.6, p.z); this.A.look = this.gl; if (!this.seen) { this.seen = true; this.greet(); } } else { this.seen = false; if ((this.lookT -= dt) < 0) { this.lookT = 2.5 + Math.random() * 4; this.gl.set(l.x - 3 - Math.random() * 3, 1.1 + Math.random() * .6, l.z - 3 + Math.random() * 6); this.A.look = Math.random() < .3 ? null : this.gl; } }
  }
  belt(d) { // lenta: mahsulot kassir oldida navbat kutadi, ortidagilar unga tegmay toʻxtaydi
    let stop = this.pick; this.moving = false; for (const j of this.jobs) {
      if (j.st === 'put') { j.t += d; const e = ease(Math.min(1, j.t / .5)); j.m.position.set(lerp(j.from.x, j.x, e), lerp(j.from.y, Y, e) + Math.sin(e * Math.PI) * .2, lerp(j.from.z, this.z0, e)); j.m.rotation.y = j.yaw * e; if (j.t >= .5) j.st = 'belt'; }
      else if (j.st === 'belt') { const z = Math.min(stop, j.z + SPEED * d); if (z > j.z + 1e-5) { j.z = z; this.moving = true; } j.m.position.set(j.x, Y, j.z); stop = j.z - j.r * 2 - .05; }
    }
  }
  rest(s) { const l = this.l, g = this.m.g.position; this.A.hand(s, l.x + .31, .95, g.z + (s ? -.17 : .17), FR, DN, 9); }
  grip(s, j, k = 34) { const p = j.m.position, o = Math.min(j.r, .12) + .02; this.A.hand(s, p.x + .1, p.y + clamp(j.h * .5, .04, .15) + .02, p.z + (s ? -o : o), F[s], N[s], k); }
  scan(d) {
    const l = this.l, A = this.A, heavy = j => j.p.kg ? .42 : 0; let R = null, L = null, eye = null;
    if (!this.cur || this.cur.t > .82 + heavy(this.cur)) { const n = this.jobs.find(j => j.st === 'belt'); if (n && n.z > this.pick - .02) { n.st = 'hand'; n.t = 0; this.cur = n; } }
    for (let i = this.jobs.length - 1; i >= 0; i--) {
      const j = this.jobs[i]; if (j.st !== 'hand') continue; j.t += d; const w = heavy(j), t = j.t, m = j.m, sx = l.x + .02, by = .83; // vaqtlar: olish .24, koʻtarish .4, skaner .6, uzatish .8, paket 1.3
      if (t < .6 + w) { const u = seg(t, .24, .4), s = seg(t, .34, .6); m.position.set(lerp(j.x, sx, u), Y + u * .075 - (w ? seg(t, .56, .66) * .06 * (1 - seg(t, .5 + w, .6 + w)) : 0), lerp(this.pick, l.scan, s)); m.rotation.z = u * .16; m.rotation.y = lerp(j.yaw, -Math.PI / 2, u); }
      else { const s = seg(t, .6 + w, .8 + w), c = seg(t, .78 + w, 1.08 + w), f = seg(t, 1.06 + w, 1.32 + w), top = 1.19; m.position.set(lerp(sx, l.x - .03, c), lerp(lerp(Y + .075, top, c), by, f), lerp(lerp(l.scan, l.scan + .13, s), l.bag, c)); m.rotation.z = .16 * (1 - c); if (f > .55) m.scale.setScalar(Math.max(.4, 1 - (f - .55) * .9)); }
      if (t >= .6 + w * .85 && !j.b) { j.b = 1; this.on.beep && this.on.beep(j); }
      if (t < .8 + w) { R = j; if (j.big || t > .56 + w) L = j; } else if (t < 1.2 + w) { L = j; }
      if (t < .95 + w && (!eye || j === this.cur)) eye = j; if (t >= 1.32 + w) { this.jobs.splice(i, 1); if (this.cur === j) this.cur = null; this.on.gone ? this.on.gone(j) : this.G.unprop(m); this.G.crinkle && this.G.crinkle(l); }
    }
    if (R) this.grip(1, R, R.t < .24 ? 17 : 40); else { const n = this.jobs.find(j => j.st === 'belt' && j.z > this.pick - .3); if (n) this.A.hand(1, n.m.position.x + .12, Y + .13, this.pick - n.r - .02, F[1], N[1], 11); else this.rest(1); }
    if (L) this.grip(0, L, L.t < .66 ? 17 : 38); else this.rest(0);
    if (eye) { A.look = this.gl.copy(eye.m.position); this.gl.y += .08; } else A.look = this.cust;
  }
  script(d) { // toʻlov: terminalni koʻrsatish, pul olish, qaytim, chek berish
    const q = this.seq, l = this.l, A = this.A; q.t += d; while (q.t >= q.d) { q.t -= q.d; q.i++; const s = q.S[q.i]; if (!s) { this.seq = null; this.show(null); q.end && q.end(); return; } q.d = s.d; s.at && s.at(); if (s.prop !== undefined) this.show(s.prop); if (s.nod) A.nod = 1; }
    const s = q.S[q.i]; for (const [k, i] of [['L', 0], ['R', 1]]) { const p = s[k]; if (p) A.hand(i, l.x + p[0], p[1], l.scan + p[2], s.up ? OF : FR, s.up && !i ? OUP : DN, 8.5); else this.rest(i); }
    if (s.look === 'hand') { A.look = this.gl.copy(A.h[s.R && !s.L ? 1 : 0].p); } else if (s.look === 'pos') { A.look = this.gl.set(l.x - .27, .95, l.scan + .28); } else A.look = this.cust;
  }
  // tayyor koʻrinishlar
  card(end) { this.run([{ d: .5, L: [.06, 1.08, .28], up: 1, nod: 1 }, { d: .9, L: [.04, 1.07, .28], up: 1, look: 'pos' }], end); }
  cash(back, end) { const S = [{ d: .55, L: [-.02, 1.12, .1], up: 1 }, { d: .3, L: [-.02, 1.12, .1], up: 1, prop: 'cash', look: 'hand' }, { d: .45, L: [.27, 1.02, .02], R: [.27, 1.02, -.1], look: 'hand' }, { d: .55, L: [.27, 1.03, -.02], R: [.3, .98, -.24], look: 'hand' }]; if (back) S.push({ d: .5, L: [.1, 1.08, .08], up: 1, look: 'hand' }, { d: .75, L: [-.04, 1.12, .12], up: 1, nod: 1 }); S.push({ d: .2, prop: null }); this.run(S, end); }
  give(end) { this.run([{ d: .5, L: [.22, 1.0, .3], look: 'hand' }, { d: .1, prop: 'slip', L: [.22, 1.0, .3], look: 'hand' }, { d: .5, L: [.0, 1.14, .14], up: 1, look: 'hand' }, { d: 1.3, L: [-.05, 1.15, .14], up: 1, nod: 1 }, { d: .3, prop: null }], end); }
}
