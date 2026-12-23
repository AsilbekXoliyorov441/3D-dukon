// Savatni havola qilib yuborish, kelgan savatni ochish va Telegram orqali buyurtma
import { BY, fmt } from './catalog.js';
import { el, thumb, store, qty, svg } from './shop.js';
import { totals, lineSum } from './money.js';
import { tr } from './i18n.js';
import { ORDER_TG } from './config.js';
import { dialog } from './extras.js';
export const base = () => location.origin + location.pathname;
export const encode = a => a.map(([p, q]) => `${p.id}_${+q.toFixed(3)}`).join('~');
export function decode(s) { // begona havola: faqat tanish id va oqilona son o'tadi
  const M = new Map; for (const x of String(s).slice(0, 6000).split('~')) { const m = /^([a-z]+\d*)_(\d+(?:\.\d{1,3})?)$/.exec(x), p = m && Object.hasOwn(BY, m[1]) && BY[m[1]]; if (!p) continue; let q = +m[2]; if (!p.kg) q = Math.round(q); q = Math.min(p.kg ? 20 : 50, q); if (q > 0) M.set(p, q); } return [...M];
}
export const cartLink = shop => `${base()}?savat=${encode(shop.arr())}`;
export const tg = (url, text) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
export const openUrl = u => { const a = el('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.click(); };
export async function copyText(t, btn) { try { await navigator.clipboard.writeText(t); btn.textContent = 'Havola nusxalandi'; } catch (e) { btn.replaceWith(Object.assign(el('input', 'inp'), { value: t, readOnly: true, onfocus: e => e.target.select() })); } }
export function shareRow(url, text) { // Telegram, tizim oynasi, nusxalash
  const r = el('div', 'dl-r'), a = el('button', 'btn', 'Telegramga'), c = el('button', 'btn2', 'Havolani nusxalash'); a.onclick = () => openUrl(tg(url, text)); c.onclick = () => copyText(url, c); r.append(a);
  if (navigator.share) { const n = el('button', 'btn2', 'Boshqa ilova'); n.onclick = () => navigator.share({ title: 'RASTA', text, url }).catch(() => {}); r.append(n); } r.append(c); return r;
}
export function lines(a) { const b = el('div', 'dl-l sc'); for (const [p, q] of a) { const r = el('div'), t = el('span'); t.append(el('b', '', p.name), el('small', '', qty(p, q))); r.append(thumb(p, 40), t, el('em', '', fmt(lineSum(p, q)))); b.append(r); } return b; }
export class Share {
  constructor(D) {
    const S = this.s = D.shop, f = document.querySelector('#cart .ft'), r = el('div', 'two2'); this.D = D;
    const a = this.a = el('button', 'btn2 sm'), o = this.o = el('button', 'btn2 sm'); a.innerHTML = svg('send', 19); a.append(el('span', '', 'Savatni yuborish')); o.innerHTML = svg('bagi', 19); o.append(el('span', '', 'Buyurtma berish')); a.onclick = () => this.send(); o.onclick = () => this.order(); r.append(a, o); f.insertBefore(r, document.querySelector('#clear'));
    this.sync = () => { r.hidden = !S.items.size || !!D.race?.on; }; this.sync();
  }
  send() { const S = this.s, a = S.arr(), t = totals(a); if (!a.length) return; dialog('Savatni yuborish', [el('p', '', 'Havolani ochgan odamda shu savat tayyor turadi.'), lines(a), el('div', 'dl-s', `${fmt(t.sum)} soʻm`), shareRow(cartLink(S), `${tr('RASTA doʻkonidagi savatim')}: ${tr(`${a.length} mahsulot`)}, ${tr(fmt(t.sum) + ' soʻm')}`)]); }
  incoming(raw) {
    const S = this.s, a = decode(raw); if (!a.length) return S.toast('Yuborilgan savat ochilmadi: havola notoʻgʻri.'); const t = totals(a), r = el('div', 'dl-r'), b = el('button', 'btn', 'Savatimga qoʻshish'), l = el('button', 'btn2', 'Roʻyxat qilib, oʻzim yigʻaman'), n = el('button', 'btn2', 'Kerak emas'); r.append(b, l, n);
    const d = dialog('Sizga savat yuborildi', [lines(a), el('div', 'dl-s', `${fmt(t.sum)} soʻm`), r]);
    b.onclick = () => { for (const [p, q] of a) S.items.set(p.id, Math.min(p.kg ? 20 : 50, +((S.items.get(p.id) || 0) + q).toFixed(3))); S.changed(); S.refill(); S.renderList(); d.close(); S.toast('Savat qoʻshildi'); S.s.ok(); };
    l.onclick = () => { S.list = { t: tr('Yuborilgan roʻyxat'), ids: a.map(x => x[0].id) }; S.renderList(); d.close(); S.nextInList(); }; n.onclick = () => d.close();
  }
  order() {
    const S = this.s, a = S.arr(), t = totals(a), v = store.get('order', {}), f = el('form', 'dl-f'), mk = (k, name, type, ac, max) => { const w = el('label'), i = el(k === 'note' || k === 'addr' ? 'textarea' : 'input', 'inp'); if (i.rows) i.rows = 2; else i.type = type; i.name = k; i.autocomplete = ac; i.maxLength = max; i.value = String(v[k] || '').slice(0, max); w.append(el('span', '', name), i); f.append(w); return i; };
    const n = mk('name', 'Ismingiz', 'text', 'name', 60), ph = mk('phone', 'Telefon', 'tel', 'tel', 24), ad = mk('addr', 'Manzil', '', 'street-address', 200), nt = mk('note', 'Izoh (ixtiyoriy)', '', 'off', 300), err = el('p', 'dl-e'); err.setAttribute('role', 'alert'); if (!ph.value) ph.value = '+998 ';
    const b = el('button', 'btn', 'Telegramda ochish'); b.type = 'submit'; f.noValidate = true; f.append(err, b, el('small', '', ORDER_TG ? 'Telegram ochiladi, tayyor xabarni doʻkonga yuborasiz. Narxni doʻkon tasdiqlaydi.' : 'Telegram ochiladi, buyurtmani kimga yuborishni oʻzingiz tanlaysiz. RASTA buyurtma qabul qilmaydi va yetkazib bermaydi.'), el('small', '', 'Ism, telefon va manzil faqat shu qurilmada saqlanadi.'));
    f.onsubmit = e => { e.preventDefault(); const bad = (i, m) => { err.textContent = m; i.focus(); }; if (!n.value.trim()) return bad(n, 'Ismingizni yozing'); if (ph.value.replace(/\D/g, '').length < 9) return bad(ph, 'Telefon raqamini toʻliq yozing'); if (ad.value.trim().length < 4) return bad(ad, 'Manzilni yozing'); err.textContent = '';
      store.set('order', { name: n.value.trim(), phone: ph.value.trim(), addr: ad.value.trim(), note: nt.value.trim() }); openUrl(orderUrl(S, { name: n.value.trim(), phone: ph.value.trim(), addr: ad.value.trim(), note: nt.value.trim() })); };
    dialog('Buyurtma berish', [el('div', 'dl-s', `${a.length} mahsulot, ${fmt(t.sum)} soʻm`), f]);
  }
}
export function orderUrl(S, v) { // uzun savatda qatorlar qisqaradi, to'liq ro'yxat havolada qoladi
  const a = S.arr(), t = totals(a), link = cartLink(S), head = [`${tr('Buyurtma')}: RASTA`, '', `${tr('Ismingiz')}: ${v.name}`, `${tr('Telefon')}: ${v.phone}`, `${tr('Manzil')}: ${v.addr}`, ...(v.note ? [v.note] : []), ''], tail = ['', `${tr('Jami')}: ${tr(fmt(t.sum) + ' soʻm')}`], L = a.map(([p, q], i) => `${i + 1}. ${p.name}, ${p.kg ? tr(qty(p, q)) : `${p.size} × ${q}`} = ${fmt(lineSum(p, q))}`);
  for (let n = L.length; ; n--) { const text = [...head, ...L.slice(0, n), ...(n < L.length ? [`… +${L.length - n}`] : []), ...tail].join('\n').replace(/\u00a0/g, ' '), u = ORDER_TG ? `https://t.me/${ORDER_TG}?text=${encodeURIComponent(text + '\n' + link)}` : tg(link, text); if (u.length < 3800 || !n) return u; }
}
