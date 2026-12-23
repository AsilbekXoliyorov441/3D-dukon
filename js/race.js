// Vaqtga qarshi o'yin: 10 ta guruhdan bittadan mahsulotni 3 daqiqada, byudjet ichida yig'ish
import { DEPTS, BY, fmt } from './catalog.js';
import { GROUPS } from './groups.js';
import { el, store, svg, thumb } from './shop.js';
import { totals } from './money.js';
import { tr } from './i18n.js';
import { dialog } from './extras.js';
import { shareRow, base } from './share.js';
const TIME = 180, N = 10; export const mmss = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function rng(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function task(seed) { // bitta raqam hammada bir xil topshiriq beradi, do'st bilan bellashish uchun
  const r = rng(seed), D = Object.keys(DEPTS); for (let i = D.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [D[i], D[j]] = [D[j], D[i]]; }
  const g = D.slice(0, N).map(k => { const L = DEPTS[k].groups; return L[r() * L.length | 0]; }), pr = p => p.kg ? p.price * .5 : p.price; let lo = 0, avg = 0; for (const x of g) { const c = x.items.map(pr); lo += Math.min(...c); avg += c.reduce((a, b) => a + b) / c.length; }
  return { seed, g, money: Math.ceil((lo + (avg - lo) * .4 + 2000) / 1000) * 1000 };
}
export class Race {
  constructor(D) {
    this.D = D; this.on = false; this.h = document.querySelector('#race'); const s = store.get('raceCart', null); if (Array.isArray(s)) { this.saved = new Map(s.filter(([i, q]) => BY[i] && q > 0)); this.back(); } // o'yin paytida sahifa yopilgan bo'lsa
  }
  intro(seed, beat) {
    if (this.on) return; const S = this.D.shop; S.close(); if (S.T || this.D.scale.on) return; const t = task(seed || 1 + Math.random() * 1e6 | 0), best = store.get('raceBest', 0), l = el('div', 'rc-g'), b = el('button', 'btn', 'Boshlash'), n = el('button', 'btn2', 'Hozir emas'), r = el('div', 'dl-r'); for (const g of t.g) { const e = el('span'); e.append(thumb(g.items[0], 30), el('b', '', g.t)); l.append(e); } r.append(b, n);
    const u = el('ul'); for (const x of ['Har guruhdan bitta mahsulot oling.', 'Mahsulot faqat rastadan olinadi, katalogdan emas.', 'Savatingiz saqlanadi va oʻyindan keyin qaytadi.']) u.append(el('li', '', x));
    const k = el('div', 'rc-k'), kv = (a, v) => { const e = el('div'); e.append(el('small', '', a), el('b', '', v)); k.append(e); }; kv('Vaqt', mmss(TIME)); kv('Byudjet', fmt(t.money) + ' soʻm'); if (best) kv('Rekord', mmss(best));
    const d = dialog('Vaqtga qarshi oʻyin', [el('p', '', 'Roʻyxatni 3 daqiqada yigʻing va byudjetdan oshmang. Qaysi biri arzonroq ekanini oʻzingiz toping.'), ...(beat ? [el('p', 'rc-b', `Doʻstingiz ${mmss(beat)} da uddalagan. Oʻzib keta olasizmi?`)] : []), k, l, u, r]); n.onclick = () => d.close(); b.onclick = () => { d.close(); this.start(t); };
  }
  start(t) {
    const S = this.D.shop, G = this.D.game; this.t = t; this.on = true; this.saved = new Map(S.items); store.set('raceCart', [...S.items]); this.bud = S.budget; this.list = S.list; S.list = null; S.renderList(); S.items.clear(); S.budget = t.money; S.wasOver = false; document.querySelector('#bud').readOnly = true; G.stop(); G.guide = null; G.p.x = 9; G.p.z = 8.6; G.p.yaw = Math.PI; const c = G.c; c.yaw = Math.PI; c.tx = 9; c.tz = 8.6; G.mode = 'walk';
    S.guard = (p, q, slot) => { if (slot) return true; S.guide(p); S.toast('Oʻyinda mahsulot rastadan olinadi. Yoʻlni koʻrsataman.'); return false; }; S.goTill = () => S.toast('Kassada emas, oʻyin tugagach toʻlaysiz'); S.nearTill = () => null; document.body.classList.add('racing'); this.t0 = performance.now(); this.build(); S.changed(); G.fillCart([]); this.iv = setInterval(() => this.tick(), 200); this.tick(); S.s.ok();
  }
  build() {
    const h = this.h, S = this.D.shop; h.textContent = ''; h.hidden = false; const top = el('div', 'rc-t'), x = el('button'); this.eT = el('b', 'rc-c'); this.eM = el('span', 'rc-m'); this.eN = el('button', 'rc-n'); x.innerHTML = svg('x', 18); x.setAttribute('aria-label', 'Oʻyinni tugatish'); x.onclick = () => this.end(false, true); top.append(this.eT, this.eM, this.eN, x); this.eN.setAttribute('aria-label', 'Toʻliq roʻyxat'); this.eN.onclick = () => h.classList.toggle('open'); const l = el('div', 'rc-l'); this.rows = this.t.g.map(g => { const b = el('button'); b.append(el('i'), el('span', '', g.t)); b.onclick = () => { S.close(); S.dropBusy(); this.D.game.goGroup(g.id); }; l.append(b); return b; }); h.append(top, l);
  }
  left() { return Math.max(0, TIME - (performance.now() - this.t0) / 1000); }
  got() { const s = new Set(this.D.shop.arr().map(([p]) => p.g)); return this.t.g.map(g => s.has(g.id)); }
  tick() { if (!this.on) return; const l = this.left(); this.eT.textContent = mmss(Math.ceil(l)); this.eT.classList.toggle('hot', l < 30); if (l <= 0) this.end(false); }
  sync() { // savat o'zgarganda
    if (!this.on) return; const g = this.got(), n = g.filter(Boolean).length, sum = totals(this.D.shop.arr()).sum, over = sum > this.t.money; this.rows.forEach((b, i) => b.classList.toggle('done', g[i])); this.eN.textContent = `${n}/${N}`; this.eM.textContent = `${fmt(Math.abs(this.t.money - sum))} soʻm ${over ? 'oshib ketdi' : 'qoldi'}`; this.eM.classList.toggle('over', over);
    if (n === N) { if (over) this.D.shop.toast('Hammasi yigʻildi, lekin byudjetdan oshdi. Qimmatini arzoniga almashtiring.'); else setTimeout(() => { if (this.on && this.got().every(Boolean) && totals(this.D.shop.arr()).sum <= this.t.money) this.end(true); }, 700); }
  }
  back() { const S = this.D.shop; S.items = new Map(this.saved); store.set('raceCart', null); S.changed(); S.refill(); }
  end(win, quit) {
    if (!this.on) return; const S = this.D.shop, G = this.D.game, used = Math.max(1, Math.round(TIME - this.left())), sum = totals(S.arr()).sum, n = this.got().filter(Boolean).length, t = this.t; this.on = false; clearInterval(this.iv); this.h.hidden = true; this.h.classList.remove('open'); document.body.classList.remove('racing'); S.close(); if (G.inspect) S.closeCard(); delete S.goTill; delete S.nearTill; S.guard = null; S.budget = this.bud; document.querySelector('#bud').readOnly = false; G.stop(); G.guide = null; S.list = this.list; this.back(); S.renderList(); if (quit) return;
    const best = store.get('raceBest', 0), rec = win && (!best || used < best); if (rec) store.set('raceBest', used); win ? S.s.ok() : S.s.err(); const k = el('div', 'rc-k'), kv = (a, v) => { const e = el('div'); e.append(el('small', '', a), el('b', '', v)); k.append(e); }; kv('Yigʻildi', `${n}/${N}`); kv('Vaqt', mmss(used)); kv('Sarflandi', fmt(sum) + ' soʻm');
    const r = el('div', 'dl-r'), a = el('button', win ? 'btn2' : 'btn', 'Yana oʻynash'), q = el('button', 'btn2', 'Doʻkonga qaytish'), url = `${base()}?oyin=${t.seed}${win ? '.' + used : ''}`, d = dialog(win ? 'Uddaladingiz!' : 'Vaqt tugadi', [...(rec ? [el('p', 'rc-b', 'Yangi rekord!')] : []), k, ...(win ? [el('h3', '', 'Doʻstni chaqirish'), shareRow(url, tr('Vaqtga qarshi oʻyin') + `: ${mmss(used)}`)] : []), r]); r.append(a, q); a.onclick = () => { d.close(); this.intro(win ? 0 : t.seed); }; q.onclick = () => d.close();
  }
}
