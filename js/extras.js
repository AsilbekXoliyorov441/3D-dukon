// Qo'shimcha imkoniyatlar: savatni yuborish, buyurtma, ovoz, tarozi, til va o'rnatish. main.js bitta chaqiriq bilan ulaydi.
import { el, svg, ICON, store } from './shop.js';
import { BY, DEPTS } from './catalog.js';
import { lang, setLang, tr } from './i18n.js';
import { Share } from './share.js';
import { Voice } from './voice.js';
import { Scale, canWeigh } from './scale.js';
import { app } from './app.js';
Object.assign(ICON, { mic: 'M12 3.5a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3ZM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3', send: 'M20.5 4 3.5 11l6 2.5M20.5 4l-4 16-7-6.5M20.5 4l-11 9.5V20l3.2-3.4', bagi: 'M5 8h14l-1 12H6L5 8ZM8.5 8V7a3.5 3.5 0 0 1 7 0v1' });
export function dialog(title, body, onclose, cls = '') { // brauzerning o'z oynasi: fokus va Esc tayyor
  const d = document.createElement('dialog'), h = el('div', 'dh'), x = el('button', 'close'); d.className = 'dl ' + cls; x.innerHTML = svg('x'); x.setAttribute('aria-label', 'Yopish'); x.onclick = () => d.close(); h.append(el('h2', '', tr(title).replace(/ʻ/g, 'ʻ\u2060\u200a\u2060')), x); const b = el('div', 'dl-b'); b.append(...body); d.append(h, b); document.body.append(d);
  d.addEventListener('keydown', e => e.stopPropagation()); d.addEventListener('keyup', e => e.stopPropagation()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { d.remove(); onclose && onclose(); }); const R = window.RASTA; if (R) { R.game.keys = {}; R.game.stick.x = R.game.stick.y = 0; } d.showModal(); return d;
}
export function extras(D) {
  const S = D.shop, $ = s => document.querySelector(s); D.scale = new Scale(D); D.share = new Share(D); D.voice = new Voice(D); app(D);
  S.onChange = () => { D.share.sync(); }; D.share.sync(); const tick = S.tick.bind(S); S.tick = dt => { tick(dt); D.scale.tick(dt); };
  // mahsulot kartasidagi tugma
  const w = el('button', '', 'Tarozida tortish'); $('#pcF').prepend(w); w.onclick = () => { const p = D.game.inspect && D.game.inspect.s.p; if (p) D.scale.go(p); }; const oc = S.openCard.bind(S); S.openCard = s => { w.hidden = !canWeigh(s.p); oc(s); };
  document.querySelectorAll('[data-lang]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.lang === lang); b.onclick = () => { if (b.dataset.lang !== lang) setLang(b.dataset.lang); }; });
  // havola bilan kelganlar: do'konga kirgach ochiladi
  const u = new URL(location.href), cart = u.searchParams.get('savat'), dep = u.searchParams.get('bolim'); if (cart != null || dep != null || u.searchParams.has('oyin')) { u.searchParams.delete('savat'); u.searchParams.delete('oyin'); u.searchParams.delete('bolim'); history.replaceState(history.state, '', u); } if (cart != null) $('#enter').addEventListener('click', () => setTimeout(() => D.share.incoming(cart), 900), { once: true });
  if (dep && Object.hasOwn(DEPTS, dep)) $('#enter').addEventListener('click', () => setTimeout(() => { S.open('#cat'); S.setCat(dep); }, 700), { once: true }); // matnli katalogdan kelganlar
  if (lang === 'ru') $('#katLink').href = '/ru/';
  // olib tashlangan o'yindan qolgan yozuvlar: o'yin paytida yopilgan bo'lsa, xaridorning asl savati qaytadi
  const old = store.get('raceCart', null); if (Array.isArray(old)) { S.items = new Map(old.filter(([i, q]) => BY[i] && q > 0)); S.changed(); S.refill(); } try { for (const k of ['raceCart', 'raceBest']) localStorage.removeItem('rasta-' + k); } catch (e) {}
}
