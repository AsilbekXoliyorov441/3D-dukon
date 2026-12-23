// Meva bo'limidagi o'ziga xizmat tarozisi: donalab qo'yiladi, gramm va narx jonli o'zgaradi, yorliq bilan savatga tushadi
import * as THREE from '../vendor/three.module.min.js';
import { P, fmt } from './catalog.js';
import { Geo } from './geo.js';
import { V3, ease, clamp } from './game.js';
import { el, thumb, svg } from './shop.js';
import { tr } from './i18n.js';
import { SPOT } from './store.js';
import { GRAM as GR } from './bag.js';
export const AT = SPOT; const TOP = .985, FZ = .09;
const MAX = 14, ITEMS = P.filter(p => p.kg && GR[p.id]), $ = s => document.querySelector(s), gram = g => (g / 1000).toFixed(3).replace('.', ',');
export const canWeigh = p => p.kg && !!GR[p.id];
export function ean(p, g) { // do'kon ichki shtrix-kodi: 21 + mahsulot + gramm + nazorat raqami
  const s = '21' + String(p.i + 1).padStart(5, '0') + String(g).padStart(5, '0'); let n = 0; for (let i = 0; i < 12; i++) n += +s[i] * (i % 2 ? 3 : 1); return s + (10 - n % 10) % 10;
}
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], inv = s => s.replace(/./g, c => 1 - c), PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
export const bars = c => '101' + [...c.slice(1, 7)].map((d, i) => PAR[+c[0]][i] === 'L' ? L[d] : [...inv(L[d])].reverse().join('')).join('') + '01010' + [...c.slice(7)].map(d => inv(L[d])).join('') + '101';
export class Scale {
  constructor(D) {
    this.D = D; this.on = false; this.ps = []; this.shown = 0; const v = D.view, s = D.game.scene, { x, z } = AT, add = (g, key = 'A') => { const m = v.use(new THREE.Mesh(g.build()), key); m.layers.enable(1); s.add(m); return m; };
    const g = new Geo(400, 700); g.box(x, 0, z, .74, .1, .56, '#1D2433', { bottom: false }); g.box(x, .1, z, .7, .76, .52, '#EEF0F1', { bottom: false }, .3); g.box(x, .5, z + .262, .7, .07, .006, '#D4213D'); g.box(x, .86, z, .78, .035, .6, '#C99A63', {}, .3);
    g.box(x, .895, z + .02, .4, .06, .34, '#2A2E36', {}, .4); g.box(x, .96, z + .02, .46, .02, .38, '#C4C9CF', {}, .95); g.box(x, .895, z - .235, .05, .5, .04, '#3A3E46', {}, .5); g.box(x, 1.36, z - .22, .44, .25, .04, '#22252B', {}, .4); g.box(x + .33, .895, z - .1, .1, .12, .16, '#22252B', {}, .4); g.box(x + .33, .93, z - .018, .07, .01, .01, '#fff');
    for (const q of [-1, 1]) g.box(x + q * .32, .895, z - .26, .03, 1.2, .03, '#3A3E46', {}, .5); g.box(x, 2.09, z - .26, .74, .24, .04, '#3E9B3A', {}, .2); add(g);
    const face = (w, h, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); s.add(m); return { x: c.getContext('2d'), t, m }; };
    this.dsp = face(.41, .22, 410, 220); this.dsp.m.position.set(x, 1.485, z - .199); const n = face(.7, .2, 420, 120); n.m.position.set(x, 2.21, z - .239); const X = n.x; X.fillStyle = '#3E9B3A'; X.fillRect(0, 0, 420, 120); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; document.fonts.load('900 66px Unbounded', 'ВTa').catch(() => {}).then(() => { X.font = '900 58px Unbounded, Onest, sans-serif'; X.fillText(tr('TAROZI'), 210, 64); n.t.needsUpdate = true; });
    this.draw(); this.ui();
  }
  near() { const p = this.D.game.p; return !this.on && Math.hypot(p.x - AT.x, p.z - (AT.z + .85)) < 1.15; }
  hit(ray) { const r = new THREE.Ray(ray.origin, ray.direction), b = new THREE.Box3(new V3(AT.x - .4, 0, AT.z - .32), new V3(AT.x + .4, 2.3, AT.z + .32)), q = r.intersectBox(b, new V3); return q ? q.distanceTo(ray.origin) : 1e9; }
  go(p) { const G = this.D.game, S = this.D.shop; S.close(); if (G.inspect) S.closeCard(); S.dropBusy(); G.guide = null; if (G.mode !== 'walk') return; S.toast('Taroziga boryapmiz'); if (!G.goTo(AT.x, AT.z + .85, { face: Math.PI, end: () => this.open(p) })) this.open(p); }
  // ---- panel ----
  ui() {
    const e = $('#sc'), h = el('header'), x = el('button', 'close'), pick = this.pk = el('div', 'sc-p'), st = el('div', 'sc-s'), v = el('div', 'sc-v'), bs = el('div', 'sc-b'); x.innerHTML = svg('x'); x.setAttribute('aria-label', 'Tarozidan ketish'); x.onclick = () => this.close(); h.append(el('b', '', 'Tarozi'), x);
    for (const p of ITEMS) { const b = el('button'); b.append(thumb(p, 48), el('span', '', p.name)); b.onclick = () => this.choose(p); b.p = p; pick.append(b); }
    this.wT = el('b', 'sc-w'); this.pT = el('b', 'sc-c'); const a = el('div'), c = el('div'); a.append(el('small', '', 'Vazni'), this.wT); c.append(el('small', '', 'Jami'), this.pT); v.append(a, c); this.uT = el('small', 'sc-u');
    this.mi = el('button', 'btn2'); this.mi.innerHTML = svg('minus', 24); this.mi.setAttribute('aria-label', 'Bittasini olish'); this.pl = el('button', 'btn2'); this.pl.innerHTML = svg('plus', 24); this.pl.append(el('span', '', 'Yana qoʻyish')); this.ok = el('button', 'btn', 'Yorliq chiqarish'); this.mi.onclick = () => this.less(); this.pl.onclick = () => this.more(); this.ok.onclick = () => this.print(); bs.append(this.mi, this.pl, this.ok);
    this.lab = el('div', 'sc-l'); st.append(v, this.uT, bs); e.append(h, pick, st, this.lab); this.box = e;
    addEventListener('keydown', k => { if (!this.on) return; if (k.code === 'Escape') this.close(); else if (k.code === 'Space' || k.code === 'Enter') { if (k.target.tagName === 'BUTTON') { k.stopImmediatePropagation(); return; } if (this.p) this.more(); } else if (k.code === 'Tab') return; k.preventDefault(); k.stopImmediatePropagation(); }, true);
  }
  open(p) {
    const { game: G, shop: S } = this.D; if (this.on || G.mode !== 'walk') return; this.on = true; G.stop(); S.tip(null); G.keys = {}; G.stick.x = G.stick.y = 0; G.box.visible = false; G.p.x = AT.x - .92; G.p.z = AT.z + .25; G.p.yaw = Math.PI / 2; G.p.speed = 0; G.cartHeld = false; G.cart.position.set(AT.x - 1.5, 0, AT.z + 1.1); G.cart.rotation.y = Math.PI;
    const m = innerWidth < 760; G.fly2(new V3(AT.x + (m ? 0 : .12), 1.5, AT.z + (m ? 1.75 : 1.35)), new V3(AT.x, m ? 1.17 : 1.22, AT.z - .05), .9, m ? 50 : 46); S.offset(true); document.body.classList.add('till', 'scaling'); this.box.classList.add('on'); this.lab.textContent = ''; this.choose(p || null);
  }
  close() {
    if (!this.on) return; this.unwrap(); const { game: G, shop: S } = this.D; this.on = false; this.clear(); this.p = null; this.draw(); this.box.classList.remove('on'); document.body.classList.remove('till', 'scaling'); S.offset(false); G.p.x = AT.x; G.p.z = AT.z + 1.45; G.p.yaw = Math.PI; G.cartHeld = true; const c = G.c; c.yaw = Math.PI; c.tx = G.p.x; c.tz = G.p.z; c.d = c.dist; G.mode = 'walk'; G.view.cam.fov = 58; G.view.cam.updateProjectionMatrix();
  }
  choose(p) { this.clear(); this.p = p; this.box.classList.toggle('has', !!p); for (const b of this.pk.children) b.setAttribute('aria-pressed', b.p === p); if (p) { const b = [...this.pk.children].find(b => b.p === p); this.pk.scrollLeft = b.offsetLeft - this.pk.clientWidth / 2 + 40; this.more(); } this.sync(); }
  kill(o) { this.D.game.scene.remove(o.m); const u = this.D.view.mats.A.users, i = u.indexOf(o.m); if (i >= 0) u.splice(i, 1); }
  clear() { this.ps.forEach(o => this.kill(o)); this.ps = []; }
  spot(i) { // pastdan yuqoriga 4-3-4-3 qator
    if (this.p.shape === 'carrot') return { x: AT.x + (i % 2 ? .035 : -.035), y: TOP + this.p.fx + (i / 4 | 0) * this.p.fx * 1.5, z: AT.z + FZ - (i % 4) * .045, k: 1 };
    const p = this.p, n = [4, 3, 4, 3], w = Math.min(.115, .42 / 4); let r = 0; while (i >= n[r]) i -= n[r++]; const k = Math.min(1, w / (p.fx * 2)), h = Math.min(p.fy, p.fx * 2); return { x: AT.x + (i - (n[r] - 1) / 2) * w, y: TOP + r * h * k * .66, z: AT.z + FZ - r * .035 + (i % 2) * .012, k: Math.max(k, .8) };
  }
  more() { const p = this.p; if (!p) return; this.unwrap(); if (this.ps.length >= MAX) return this.D.shop.toast('Tarozi toʻldi'); this.lab.textContent = ''; const m = this.D.view.use(new THREE.Mesh(this.D.game.prodGeo(p, -2)), 'A'), q = this.spot(this.ps.length); m.scale.setScalar(q.k); const lie = p.shape === 'carrot'; m.rotation.z = (lie ? 1.45 : 0) + (Math.random() - .5) * .3; if (lie) q.x += p.fy * q.k * .5; m.position.set(q.x, q.y + .3, q.z); this.D.game.scene.add(m); this.ps.push({ m, q, t: 0, g: Math.round(GR[p.id] * (.84 + Math.random() * .32) / 5) * 5 }); this.D.shop.s.pick(); this.sync(); }
  less() { const o = this.ps.pop(); if (!o) return; this.kill(o); this.D.shop.s.drop(); this.sync(); }
  get g() { return this.ps.reduce((n, o) => n + o.g, 0); }
  sync() { const n = this.ps.length; this.mi.disabled = this.ok.disabled = !n; this.pl.disabled = !this.p || n >= MAX; this.uT.textContent = this.p ? `${fmt(this.p.price)} soʻm / kg` : 'Mahsulotni tanlang'; }
  tick(dt) {
    if (this.bg) { const m = this.bg; m.t += dt; m.scale.setScalar(Math.min(1, .7 + m.t * 2)); if (m.t > 1.7) this.unwrap(); }
    if (!this.on) return; for (const o of this.ps) if (o.t < 1) { o.t = Math.min(1, o.t + dt * 3.2); o.m.position.y = o.q.y + (1 - ease(o.t)) * .3; if (o.t === 1) this.D.shop.s.noise(.05, 380, .3); }
    const w = this.ps.reduce((n, o) => n + (o.t === 1 ? o.g : 0), 0); this.shown += (w - this.shown) * Math.min(1, dt * 11); if (Math.abs(w - this.shown) < 3) this.shown = w; const s = Math.round(this.shown / 5) * 5; if (s !== this.last || this.p !== this.lp) { this.last = s; this.lp = this.p; this.draw(); }
  }
  draw() { // tarozi ekrani va panel raqamlari
    const g = this.on ? Math.max(0, Math.round(this.shown / 5) * 5) : 0, p = this.p, sum = p ? fmt(p.price * g / 1000) : '0', x = this.dsp.x; x.fillStyle = '#0E1D3A'; x.fillRect(0, 0, 410, 220); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#9FC0F2'; x.font = '600 25px Onest, sans-serif'; let t = p ? p.name : tr('Taroziga qoʻying'); while (x.measureText(t).width > 370 && t.length > 4) t = t.slice(0, -2) + '…'; x.fillText(t, 20, 34); x.fillStyle = '#7CE0A3'; x.font = '800 74px Onest, sans-serif'; x.textAlign = 'right'; x.fillText(gram(g), 318, 100); x.font = '600 30px Onest, sans-serif'; x.fillText(tr('kg'), 390, 114); x.fillStyle = '#fff'; x.font = '800 42px Onest, sans-serif'; x.fillText(sum + tr(' soʻm'), 390, 180); this.dsp.t.needsUpdate = true;
    if (this.wT) { this.wT.textContent = gram(g) + ' kg'; this.pT.textContent = sum + ' soʻm'; }
  }
  wrap(p, kg) { // tortilgan mahsulot paketga solinib, yorligʻi yopishtiriladi
    if (this.bg) this.unwrap(); const m = this.bg = this.D.game.prop(p, Math.min(3, kg)); m.position.set(AT.x, TOP, AT.z + .04); m.t = 0;
  }
  unwrap() { if (this.bg) this.D.game.unprop(this.bg); this.bg = null; }
  print() {
    const p = this.p, g = this.g, S = this.D.shop; if (!p || !g) return; const kg = g / 1000, had = S.items.get(p.id) || 0; if (had + kg > 20) return S.toast('Tarozi toʻldi'); const c = ean(p, g), k = el('canvas'), b = bars(c); k.width = 95 * 3; k.height = 64; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, 64); x.fillStyle = '#1D2433'; [...b].forEach((v, i) => { if (v === '1') x.fillRect(i * 3, 0, 3, 64); });
    const l = el('div', 'sc-t'), row = (a, d) => { const r = el('div'); r.append(el('span', '', a), el('b', '', d)); return r; }; l.append(el('b', '', p.name), row('Vazni', gram(g) + ' kg'), row('1 kg narxi', fmt(p.price) + ' soʻm'), row('Jami', fmt(p.price * kg) + ' soʻm'), k, el('small', '', c)); this.clear(); this.shown = 0; S.add(p, kg); this.wrap(p, kg); S.s.print(); this.lab.textContent = ''; this.lab.append(l, el('p', 'sc-ok', 'Savatga solindi')); this.lab.scrollIntoView({ block: 'nearest' }); this.sync(); this.draw();
  }
}
