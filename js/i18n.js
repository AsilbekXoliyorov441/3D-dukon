// Til: 'uz' (asosiy) yoki 'ru'. Rus tili tanlansa ru.js yuklanadi va sahifadagi matn shu yerda almashtiriladi.
// Kodda matn oʻzbekcha yoziladi, tarjimasi ru.js dagi UI lugʻatiga qoʻshiladi. Lugʻatda yoʻq matn oʻzbekcha qoladi.
let l = 'uz'; try { l = new URLSearchParams(location.search).get('til') || JSON.parse(localStorage.getItem('rasta-lang')) || 'uz'; } catch (e) {}
export const lang = l === 'ru' ? 'ru' : 'uz';
export const RU = lang === 'ru' ? await import('./ru.js').catch(() => null) : null;
const memo = new Map, clean = s => s.replace(/[\u2060\u200a]/g, '').replace(/\u00a0/g, ' ').trim();
export function tr(s) {
  if (!RU || !s || !/[A-Za-z]/.test(s)) return s;
  let r = memo.get(s); if (r !== undefined) return r;
  const k = clean(s); r = RU.UI[k]; if (r === undefined) for (const [re, to] of RU.RE) if (re.test(k)) { r = k.replace(re, to); break; }
  if (r === undefined) { r = s; if (window.MISS) window.MISS.add(k); } else r = s.match(/^\s*/)[0] + r + s.match(/\s*$/)[0];
  if (memo.size > 4000) memo.clear(); memo.set(s, r); return r;
}
export function setLang(v) { try { localStorage.setItem('rasta-lang', JSON.stringify(v)); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('til'); location.replace(u); }
if (RU) {
  document.documentElement.lang = 'ru'; const AT = ['aria-label', 'title', 'placeholder'];
  const text = n => { const p = n.parentNode && n.parentNode.nodeName; if (p === 'SCRIPT' || p === 'STYLE') return; const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; };
  const attr = (e, a) => { const v = e.getAttribute(a); if (v) { const t = tr(v); if (t !== v) e.setAttribute(a, t); } };
  const walk = n => { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; for (const a of AT) if (n.hasAttribute(a)) attr(n, a); for (const c of n.childNodes) walk(c); };
  walk(document.body); document.title = 'RASTA: 3D-супермаркет';
  new MutationObserver(L => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attr(m.target, m.attributeName); }).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: AT });
}
