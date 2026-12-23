// Do'kon xaritasi: burchakdagi kichik xarita va bo'limlari yozilgan katta reja
import { DEPTS, BY, fmt } from './catalog.js';
import { GROUPS } from './groups.js';
import { chunks, cols, lanes, kiosks, secs } from './game.js';
import { S, AX, DOOR } from './store.js';
import { tr } from './i18n.js';
import { el, thumb, svg } from './shop.js';
const $ = s => document.querySelector(s);
// bo'lim yozuvlari: [bo'lim, x, z, burilish]
const LABELS = [['gigiyena', -21.95, -8.9, -1], ['kimyo', -18.25, -8.9, -1], ['gigiyena', -19.65, -8.9, -1], ['gazak', -15.95, -8.9, -1], ['shirin', -14.55, -8.9, -1], ['choy', -10.85, -8.9, -1], ['yorma', -8.55, -8.9, -1], ['konserva', -4.85, -8.9, -1], ['ichimlik', -1.15, -5, -1], ['muz', -23.6, -3.4, -1], ['ichimlik', 23.4, -2.9, -1], ['sut', -15.35, -17.5, 0], ['gosht', -1.6, -17.5, 0], ['non', 8.6, -17.7, 0], ['meva', 9.7, 2.2, 0]];
const rect = s => { const c = s.c; if (c.cat === 'meva') return [c.x - 1.05, c.z - .75, c.x + 1.05, c.z + .75]; const [ax, az] = c.world(s.x0, .02), [bx, bz] = c.world(s.x1, c.front); return [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)]; };
function base(x, k) { // o'zgarmas qism; x - kontekst, k - metrdagi piksel
  const X = v => (v + S.X) * k, Z = v => (v + S.Z) * k, R = (a, b, c, d, f) => { x.fillStyle = f; x.fillRect(X(a), Z(b), (c - a) * k, (d - b) * k); };
  R(-S.X, -S.Z, S.X, S.Z, '#EEF0F3'); for (const o of cols) if (o.h < 3) R(Math.max(-S.X, o.x0), Math.max(-S.Z, o.z0), Math.min(S.X, o.x1), Math.min(S.Z, o.z1), '#C6CCD5');
  for (const s of secs) R(...rect(s), s.g ? DEPTS[s.c.cat].c : '#FFD21F');
  for (const l of lanes) R(l.x - .33, l.z - 1.6, l.x + .37, l.z + 1.6, '#D4213D'); for (const l of kiosks) R(l.x - .5, l.z - .25, l.x + .5, l.z + .25, '#1C6DD0');
}
function live(x, k, game, shop, m) { // yo'l, ro'yxatdagi mahsulotlar va o'zingiz; m - belgi kattaligi
  const X = v => (v + S.X) * k, Z = v => (v + S.Z) * k, R = game.route, p = game.p;
  if (R) { x.strokeStyle = '#D4213D'; x.lineWidth = 4 * m; x.setLineDash([8 * m, 6 * m]); x.beginPath(); x.moveTo(X(p.x), Z(p.z)); for (let i = R.i; i < R.p.length; i++) x.lineTo(X(R.p[i].x), Z(R.p[i].z)); x.stroke(); x.setLineDash([]); }
  const dot = (l, r, f) => { x.beginPath(); x.arc(X(l.x), Z(l.z), r * m, 0, 7); x.fillStyle = f; x.fill(); x.lineWidth = 2.5 * m; x.strokeStyle = '#fff'; x.stroke(); };
  if (shop.list) for (const id of shop.list.ids) if (!shop.items.has(id)) { const l = game.nearestLoc(id); if (l) dot(l, 6, '#1D2433'); }
  if (R) dot(R.p[R.p.length - 1], 8, '#D4213D');
  x.save(); x.translate(X(p.x), Z(p.z)); x.scale(m, m); x.rotate(Math.PI - p.yaw); x.fillStyle = '#1D2433'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -14); x.lineTo(10, 11); x.lineTo(0, 5); x.lineTo(-10, 11); x.closePath(); x.stroke(); x.fill(); x.restore();
}
export function minimap({ game, shop }) {
  const c = $('#map canvas'), x = c.getContext('2d'), k = c.width / (2 * S.X), bg = document.createElement('canvas'); bg.width = c.width; bg.height = c.height; base(bg.getContext('2d'), k);
  c.onclick = e => { const r = c.getBoundingClientRect(); shop.dropBusy(); game.guide = null; game.goTo((e.clientX - r.left) / r.width * 2 * S.X - S.X, (e.clientY - r.top) / r.height * 2 * S.Z - S.Z); };
  return () => { x.drawImage(bg, 0, 0); live(x, k, game, shop, 1); };
}
export class Plan {
  constructor(game, shop) {
    this.g = game; this.shop = shop; this.sel = null; const c = this.c = $('#planC'); this.k = 30; c.width = 2 * S.X * this.k; c.height = 2 * S.Z * this.k; this.x = c.getContext('2d'); this.bg = document.createElement('canvas'); this.bg.width = c.width; this.bg.height = c.height; this.paint(this.bg.getContext('2d'));
    const at = e => { const r = c.getBoundingClientRect(); return this.hit((e.clientX - r.left) / r.width * 2 * S.X - S.X, (e.clientY - r.top) / r.height * 2 * S.Z - S.Z); };
    c.onpointermove = e => { if (e.pointerType !== 'mouse') return; const s = at(e); c.style.cursor = s ? 'pointer' : ''; this.hov = s; this.draw(); $('#planH').textContent = s ? this.title(s) : 'Rastani bosing, ichidagi mahsulotlar chiqadi'; };
    c.onpointerleave = () => { this.hov = null; this.draw(); }; c.onclick = e => { const s = at(e); if (s) this.pick(s); };
    $('#planX').onclick = () => shop.close(); $('#plan').onclick = e => { if (e.target.id === 'plan') shop.close(); }; $('#bMap').onclick = () => this.toggle();
  }
  title(s) { return s.g ? `${GROUPS[s.g].t}: ${DEPTS[s.c.cat].t}` : 'Aksiya peshtaxtasi'; }
  paint(x) {
    const k = this.k; base(x, k); x.strokeStyle = '#fff'; x.lineWidth = 3; for (const s of secs) { const [a, b, c, d] = rect(s); x.strokeRect((a + S.X) * k, (b + S.Z) * k, (c - a) * k, (d - b) * k); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; const put = (t, X, Z, rot, f, col) => { x.save(); x.translate((X + S.X) * k, (Z + S.Z) * k); if (rot) x.rotate(-Math.PI / 2); x.font = f; x.fillStyle = col; x.fillText(tr(String(t)), 0, 0); x.restore(); };
    for (const [d, X, Z, r] of LABELS) put(DEPTS[d].t, X, Z, r, '700 29px Onest, sans-serif', '#1D2433'); put('Kassalar', -12.8, 14.6, 0, '700 29px Onest, sans-serif', '#1D2433'); put('Oʻzingiz skanerlang', 1.1, 15, 0, '700 27px Onest, sans-serif', '#1D2433'); put('Kirish', DOOR.x, DOOR.z - .8, 0, '700 29px Onest, sans-serif', '#B0162F');
    AX.forEach((X, i) => { x.beginPath(); x.arc((X + S.X) * k, (7.3 + S.Z) * k, 25, 0, 7); x.fillStyle = '#D4213D'; x.fill(); put(i + 1, X, 7.35, 0, '800 30px Onest, sans-serif', '#fff'); });
  }
  hit(X, Z) { let b = null, bd = .7; for (const s of secs) { const [a, c, d, e] = rect(s), q = Math.hypot(Math.max(a - X, 0, X - d), Math.max(c - Z, 0, Z - e)); if (q < bd) { bd = q; b = s; } } return b; }
  draw() {
    const x = this.x, k = this.k; x.drawImage(this.bg, 0, 0); for (const [s, f] of [[this.hov, '#1D2433'], [this.sel, '#1D2433']]) if (s) for (const o of s.g ? secs.filter(o => o.g === s.g) : [s]) { const [a, b, c, d] = rect(o); x.strokeStyle = f; x.lineWidth = 7; x.strokeRect((a + S.X) * k, (b + S.Z) * k, (c - a) * k, (d - b) * k); }
    live(x, k, this.g, this.shop, 1.7);
  }
  pick(s) { this.sel = s; this.info(); this.draw(); }
  info() {
    const b = $('#planI'), s = this.sel, sh = this.shop; b.textContent = ''; b.scrollTop = 0;
    if (!s) { for (const k in DEPTS) { const D = DEPTS[k], e = el('button', 'pd'), i = el('i'), t = el('span'); i.style.background = D.c; t.append(el('b', '', D.t), el('small', '', `${D.where}, ${D.groups.reduce((n, g) => n + g.items.length, 0)} xil`)); e.append(i, t); e.onclick = () => this.pick(secs.find(o => o.g === D.groups[0].id)); b.append(e); } return; }
    const D = DEPTS[s.c.cat], back = el('button', 'lnk', 'Hamma boʻlimlar'); back.onclick = () => { this.sel = null; this.info(); this.draw(); }; b.append(back, el('h3', '', s.g ? GROUPS[s.g].t : 'Aksiya'), el('p', '', s.g ? `${D.t}, ${D.where.toLowerCase()}` : 'Chegirmadagi mahsulotlar'));
    if (s.g && D.groups.length > 1) { const c = el('div', 'gs'); for (const g of D.groups) { const e = el('button', '', g.t); e.setAttribute('aria-pressed', g.id === s.g); e.onclick = () => this.pick(secs.find(o => o.g === g.id)); c.append(e); } b.append(c); }
    const go = el('button', 'btn', 'Shu yerga borish'); go.onclick = () => { sh.close(); sh.dropBusy(); s.g ? this.g.goGroup(s.g) : this.g.goSec(s); }; b.append(go);
    for (const p of s.g ? GROUPS[s.g].items : s.ps) { const e = el('button', 'pg'), m = el('span', 'pm'), q = el('span', 'pp'); m.append(el('b', '', p.name), el('small', '', p.size)); q.append(el('b', p.old ? 'sale' : '', fmt(p.price))); e.append(thumb(p, 40), m, q); e.onclick = () => sh.guide(p); b.append(e); }
  }
  toggle() { const o = $('#plan'), was = !o.hidden; this.shop.close(); if (was) return; if (this.g.mode !== 'walk' || this.g.inspect) return; o.hidden = false; document.body.classList.add('panel'); this.sel = this.hov = null; this.g.keys = {}; $('#planH').textContent = 'Rastani bosing, ichidagi mahsulotlar chiqadi'; this.info(); this.draw(); this.shop.s.ui(); $('#planX').focus({ preventScroll: true }); }
}
