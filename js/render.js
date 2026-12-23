// Chizish: materiallar, aks etuvchi pol, avtomatik sifat boshqaruvi
import * as THREE from '../vendor/three.module.min.js';
export const Q = { // sifat darajalari
  0: { name: 'Tez', dpr: 1, min: .6, std: false, mirror: false, npc: 5, near: 4.2, aniso: 2, rows: 1 },
  1: { name: 'Oʻrta', dpr: 1.35, min: .7, std: true, mirror: false, npc: 10, near: 6, aniso: 4, rows: 2 },
  2: { name: 'Yuqori', dpr: 1.8, min: .8, std: true, mirror: true, npc: 14, near: 7.5, aniso: 8, rows: 2 },
};
export class View {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.outputColorSpace = THREE.SRGBColorSpace; r.info.autoReset = false;
    this.scene = new THREE.Scene; this.scene.background = new THREE.Color('#BFD9EA'); this.cam = new THREE.PerspectiveCamera(58, 1, .08, 90); this.cam.layers.set(0);
    this.scene.matrixWorldAutoUpdate = true; this.level = 1; this.scale = 1; this.mats = {}; this.times = []; this.ft = 16; this.auto = true; this.good = 0; this.bad = 0; this.maxLevel = 2;
    const s = this.scene; this.hemi = new THREE.HemisphereLight('#FFFFFF', '#C4BDB2', 1.28); this.sun = new THREE.DirectionalLight('#FFF6EA', 1.05); this.sun.position.set(3, 10, 6); this.sun2 = new THREE.DirectionalLight('#EEF4FF', .5); this.sun2.position.set(-5, 6, -7); s.add(this.hemi, this.sun, this.sun2); [this.hemi, this.sun, this.sun2].forEach(l => l.layers.enable(1));
    this.mcam = new THREE.PerspectiveCamera; this.mcam.layers.set(1); this.rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.UnsignedByteType, samples: 0 }); this.rt.texture.colorSpace = THREE.SRGBColorSpace; this.um = { tR: { value: this.rt.texture }, mR: { value: new THREE.Matrix4 }, kR: { value: 0 } };
    this.floors = []; this.env();
  }
  env() { // IBL: yorug' shiftli xona
    const s = new THREE.Scene, b = new THREE.BoxGeometry, add = (x, y, z, w, h, d, c, k = 1) => { const m = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
    add(0, 0, 0, 20, 8, 20, '#8E9196', .75); add(0, -3.9, 0, 19.8, .1, 19.8, '#B9B4AB', .7); for (let i = -4; i <= 4; i++) add(i * 2.1, 3.7, 0, .5, .1, 17, '#FFFFFF', 5.5); for (const x of [-9.8, 9.8]) add(x, -1, 0, .1, 3, 19, x < 0 ? '#C8A58C' : '#9FB4C4', .8); add(0, 1, 9.8, 12, 4, .1, '#DDEBF5', 1.6);
    const p = new THREE.PMREMGenerator(this.r); this.scene.environment = p.fromScene(s, .03).texture; this.scene.environmentIntensity = .5; p.dispose();
  }
  // material: ikki variant (yengil/to'liq), sifat almashganda faqat havola almashadi
  mat(key, base, std = {}, patch) {
    const lo = new THREE.MeshLambertMaterial(base), hi = new THREE.MeshStandardMaterial({ ...base, roughness: .7, ...std }); if (patch) { hi.onBeforeCompile = patch; hi.customProgramCacheKey = () => key; }
    lo.envMap = null; return this.mats[key] = { lo, hi, users: [] };
  }
  use(mesh, key) { const m = this.mats[key]; m.users.push(mesh); mesh.material = Q[this.level].std ? m.hi : m.lo; return mesh; }
  gloss(s) { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float gls = vColor.a; float roughnessFactor = mix(.92,.1,gls);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = smoothstep(.84,1.,gls)*.55;'); }
  floorPatch() {
    return s => { Object.assign(s.uniforms, this.um); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mR; varying vec4 vR; varying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 wq = modelMatrix*vec4(transformed,1.); vR = mR*wq; vW = wq.xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tR; uniform float kR; varying vec4 vR; varying vec3 vW;').replace('#include <opaque_fragment>', `if(kR>0.){ vec2 p=vR.xy/vR.w; vec3 V=normalize(cameraPosition-vW); float d=length(cameraPosition-vW); vec2 o=vec2(.0011,.0032)*(.6+3./(d+.6)); vec3 c=texture2D(tR,p).rgb*.28+(texture2D(tR,p+o).rgb+texture2D(tR,p-o).rgb+texture2D(tR,p+vec2(-o.x,o.y)).rgb+texture2D(tR,p+vec2(o.x,-o.y)).rgb)*.12+(texture2D(tR,p+vec2(0.,o.y*2.2)).rgb+texture2D(tR,p-vec2(0.,o.y*2.2)).rgb)*.12; float f=.07+.62*pow(1.-max(V.y,0.),3.2); outgoingLight=mix(outgoingLight,c,f*kR);} \n#include <opaque_fragment>`); };
  }
  setLevel(l) {
    this.level = l; const q = Q[l]; for (const k in this.mats) { const m = this.mats[k]; for (const u of m.users) u.material = q.std ? m.hi : m.lo; } this.um.kR.value = q.mirror ? 1 : 0; this.hemi.intensity = q.std ? 1.28 : 2.25; this.scale = Math.max(this.scale, .85); this.resize(); this.onLevel && this.onLevel(l, q);
  }
  resize() { const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, q = Q[this.level], d = Math.max(.5, Math.min(devicePixelRatio || 1, q.dpr) * this.scale); if (this._w === w && this._h === h && this._d === d && this._l === this.level) return; this._l = this.level; this._w = w; this._h = h; this._d = d; this.r.setPixelRatio(d); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (q.mirror) this.rt.setSize(Math.max(8, w * d * .5 | 0), Math.max(8, h * d * .5 | 0)); }
  mirror() {
    const c = this.cam, m = this.mcam, e = m.position.setFromMatrixPosition(c.matrixWorld), f = this._f || (this._f = new THREE.Vector3), u = this._u || (this._u = new THREE.Vector3); f.setFromMatrixColumn(c.matrixWorld, 2).negate(); u.setFromMatrixColumn(c.matrixWorld, 1);
    e.y = -e.y; f.y = -f.y; u.y = -u.y; m.up.copy(u).negate(); f.add(e); m.lookAt(f); m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrixInverse.copy(c.projectionMatrixInverse); m.updateMatrixWorld();
    this.um.mR.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(this.scene, m); this.r.setRenderTarget(null);
  }
  draw() { this.r.info.reset(); this.cam.updateMatrixWorld(); if (Q[this.level].mirror) this.mirror(); this.r.render(this.scene, this.cam); }
  // kadr vaqti asosida: avval piksel zichligi, keyin sifat darajasi
  govern(ms) {
    if (ms > 250) return; this.ft += (ms - this.ft) * .06; if (!this.auto) return; this.n = (this.n || 0) + 1; if (this.n < 45) return;
    const q = Q[this.level]; if (this.ft > 21) { this.bad++; this.good = 0; } else if (this.ft < 17.4) { this.good++; this.bad = 0; } else { this.bad = Math.max(0, this.bad - 1); }
    if (this.bad > 24) {
      // foyda bermasa (masalan ekran 30 Hz ga cheklangan) sifatni bekorga tushirmaymiz
      if (this.was && this.ft > this.was * .94) { if (++this.vain >= 2) { this.scale = 1; this.auto = false; this.capped = true; this._w = 0; this.resize(); return; } } else this.vain = 0;
      this.was = this.ft; this.bad = 0; this.n = 0; if (this.scale > q.min + .01) { this.scale = Math.max(q.min, this.scale - (this.ft > 32 ? .2 : .1)); this.resize(); } else if (this.level > 0) { this.maxLevel = this.level - 1; this.scale = .9; this.setLevel(this.level - 1); } }
    else if (this.good > 480 && this.scale < 1) { this.good = 0; this.scale = Math.min(1, this.scale + .05); this.resize(); }
  }
}
