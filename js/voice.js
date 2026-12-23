// Ovoz bilan qidirish: gapdan mahsulot nomini ajratib, rastasigacha olib boradi
import { search, norm, GROUPS } from './groups.js';
import { el, svg } from './shop.js';
import { lang } from './i18n.js';
import { dialog } from './extras.js';
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const STOP = new Set('qayerda qayerdan qaerda qayer qani bormi bor kerak menga manga bering ber oling olib bor topib top korsat korsating iltimos qaysi rastada rasta turadi sotib olmoqchiman olaman bizga yoqmi edi ekan va ham bitta gde gdye mne nujno nujen nujna est li kupit pokaji naydi hochu pojaluysta najdi u vas i gde-to where is the'.split(' '));
const stem = w => w.replace(/(larni|lar|ning|ni|dan|ga|da)$/, '');
const has = (s, t) => norm(s || '').split(/[^a-z0-9]+/).some(w => w === t || t.length > 3 && w.startsWith(t.slice(0, -1)));
const rank = (L, t) => { const r = p => { const g = GROUPS[p.g]; return p.loose && (has(p.name, t) || has(p.uz, t)) ? 0 : has(g.t, t) || has(g.uz, t) ? 1 : 2; }; return L.map((p, i) => [r(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); }; // "sut" desa sut rastasi, "kartoshka" desa yangi kartoshka birinchi
export function find(text) { // avval to'liq gap, keyin keraksiz so'zlarsiz, keyin qo'shimchasiz
  const w = norm(text).split(/[^a-z0-9.]+/).filter(Boolean), k = w.filter(x => !STOP.has(x)); for (const t of [k.join(' '), k.map(x => x.length > 4 ? stem(x) : x).join(' '), ...k.filter(x => x.length > 2).sort((a, b) => b.length - a.length)]) { const L = t ? rank(search(t), t) : []; if (L.length) return { q: t, L }; } return { q: k.join(' ') || text, L: [] };
}
const ERR = { 'not-allowed': 'Mikrofonga ruxsat berilmagan. Brauzer sozlamalaridan yoqing.', 'service-not-allowed': 'Mikrofonga ruxsat berilmagan. Brauzer sozlamalaridan yoqing.', 'no-speech': 'Ovoz eshitilmadi, qaytadan urinib koʻring.', 'language-not-supported': 'Bu til brauzeringizda tanilmaydi, yozib qidiring.' };
export class Voice {
  constructor(D) { this.D = D; const b = document.querySelector('#mic'); if (!SR) return b.remove(); b.innerHTML = svg('mic', 21); b.onclick = () => this.start(); }
  start() {
    const S = this.D.shop; S.close(); const o = el('div', 'mic-o'), h = el('b', 'mic-h', 'Gapiring, eshityapman'), t = el('p', 'mic-t', 'Masalan: «sut qayerda?»'), again = el('button', 'btn', 'Qaytadan'); again.hidden = true; o.innerHTML = svg('mic', 40);
    const d = dialog('Ovoz bilan qidirish', [o, h, t, again, el('small', '', 'Ovoz brauzeringizning nutq xizmatida matnga aylantiriladi. Biz uni saqlamaymiz.')], () => { this.r?.abort(); this.r = null; }, 'mic');
    const run = () => { const r = this.r = new SR; let got = '', err = ''; r.lang = lang === 'ru' ? 'ru-RU' : 'uz-UZ'; r.interimResults = true; r.maxAlternatives = 1; o.classList.add('on'); again.hidden = true; h.textContent = 'Gapiring, eshityapman';
      r.onresult = e => { got = [...e.results].map(x => x[0].transcript).join(' '); t.textContent = got; }; r.onerror = e => { err = e.error; };
      r.onend = () => { if (this.r !== r) return; o.classList.remove('on'); if (got.trim()) { this.r = null; d.close(); return this.go(got); } h.textContent = ERR[err] || (err ? 'Nutq xizmati ishlamadi. Internetni tekshiring yoki yozib qidiring.' : ERR['no-speech']); again.hidden = false; };
      try { r.start(); } catch (e) { h.textContent = 'Nutq xizmati ishlamadi. Internetni tekshiring yoki yozib qidiring.'; again.hidden = false; } }; again.onclick = run; run();
  }
  go(text) { const S = this.D.shop, { q, L } = find(text); if (L.length && (L.length === 1 || L.length < 4 || L[0].g === L[1].g)) return S.guide(L[0]); document.querySelector('#q').value = L.length ? q : text; S.renderCat(); S.open('#cat'); }
}
