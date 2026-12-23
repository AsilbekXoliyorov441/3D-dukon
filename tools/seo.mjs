// Qidiruv tizimlari uchun matnli sahifalar: `npm run seo`. Mahsulot yoki narx o'zgarsa qayta ishga tushiring.
// Yaratadi: katalog/ (o'zbekcha), ru/ (ruscha), sitemap.xml, robots.txt. Bu fayllarni qo'lda tahrirlamang.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { P, DEPTS, RECIPES, DATE, fmt } from '../js/catalog.js'; import { GROUPS, SORTS } from '../js/groups.js'; import { apply } from '../js/ru.js';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SITE = 'https://3d-online-market.vercel.app';
const SLUG = { ichimlik: ['ichimliklar', 'napitki'], choy: ['choy-qahva', 'chay-kofe'], yorma: ['yorma-un-makaron', 'krupy-muka-makarony'], konserva: ['yog-sous-konserva', 'maslo-sousy-konservy'], shirin: ['shirinliklar', 'sladosti'], gazak: ['gazaklar', 'sneki'], kimyo: ['uy-tozaligi', 'bytovaya-himiya'], gigiyena: ['gigiyena-bolalar', 'gigiena-detyam'], sut: ['sut-mahsulotlari', 'molochnye-produkty'], gosht: ['gosht-baliq', 'myaso-ryba'], muz: ['muzlatilgan', 'zamorozka'], meva: ['meva-sabzavot', 'ovoshchi-frukty'], non: ['novvoyxona', 'vypechka'] };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const webp = f => { const b = fs.readFileSync(path.join(ROOT, f)), t = b.toString('latin1', 12, 16); return t === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : t === 'VP8L' ? [1 + (b.readUInt32LE(21) & 16383), 1 + (b.readUInt32LE(21) >> 14 & 16383)] : [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; };
const plural = n => n % 10 === 1 && n % 100 !== 11 ? 'товар' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'товара' : 'товаров';
const T = {
  uz: { i: 0, root: '/katalog/', app: '/', q: '/?bolim=', og: '/assets/ulashish.jpg', loc: 'uz_UZ', som: 'soʻm', kg: '1 kg narxi', other: 'Русский', n: n => `${n} ta mahsulot`,
    title: 'Supermarket mahsulotlari va narxlari | RASTA', desc: n => `${n} ta haqiqiy mahsulot 13 boʻlimda: ichimlik, sut, goʻsht, meva-sabzavot, non va boshqalar. Narxlar soʻmda, doʻkonni 3D koʻrinishda aylanib chiqish mumkin.`,
    h1: 'Supermarketni uydan aylaning', lead: n => `RASTA brauzerda ochiladigan 3D supermarket. Aravachani olib yoʻlaklarda yurasiz, ${n} ta haqiqiy mahsulotni qoʻlga olib koʻrasiz va kassada chek olasiz.`, go: 'Doʻkonga kirish', depts: 'Boʻlimlar', home: 'Katalog', open: '3D rastada koʻrish',
    dt: (t, n) => `${t}: ${n} ta mahsulot va narxlari | RASTA`, dd: (t, n, g, lo) => `${t}: ${g}. ${n} ta mahsulot, narxi ${lo} soʻmdan. Suratini koʻring yoki 3D supermarketda rastadan oling.`, dl: (n, lo, hi) => `Boʻlimda ${n} ta mahsulot bor, narxi ${lo} soʻmdan ${hi} soʻmgacha.`,
    note: `Nomlar, narxlar va suratlar ${DATE} kuni Yandex Lavka, Korzinka va Alaybazar ochiq kataloglaridan olingan. Narx keyin oʻzgargan boʻlishi mumkin. RASTA demo doʻkon: toʻlov haqiqiy emas, yetkazib berish yoʻq.`,
    faq: [['Dastur oʻrnatish kerakmi?', 'Yoʻq. Havolani telefon yoki kompyuter brauzerida ochasiz, doʻkon shu yerning oʻzida ishlaydi. Xohlasangiz, telefon ekraniga ilova qilib qoʻshish mumkin.'], ['Mahsulotlar haqiqiymi?', 'Ha, mahsulotlar haqiqiy, narxlari esa ochiq kataloglardan olingan. Doʻkonning oʻzi demo: pul yechilmaydi va mahsulot yetkazilmaydi.'], ['Savatni boshqaga yuborsa boʻladimi?', 'Ha. Savatdagi tugma havola yaratadi, uni Telegram orqali yuborasiz. Havolani ochgan odamda shu savat tayyor turadi.'], ['Qaysi tillarda ishlaydi?', 'Oʻzbek va rus tillarida.']], faqT: 'Savollar' },
  ru: { i: 1, root: '/ru/', app: '/?til=ru', q: '/?til=ru&bolim=', og: '/assets/ulashish-ru.jpg', loc: 'ru_RU', som: 'сум', kg: 'Цена за 1 кг', other: 'Oʻzbekcha', n: n => `${n} ${plural(n)}`,
    title: '3D-супермаркет в браузере: товары и цены | RASTA', desc: n => `Пройдитесь по 3D-супермаркету с телефона или компьютера: ${n} ${plural(n)} с ценами в сумах, касса и чек. Без установки. Демо-магазин, оплата ненастоящая.`,
    h1: 'Гуляйте по супермаркету из дома', lead: n => `3D-супермаркет RASTA открывается в браузере. Берёте тележку, идёте между рядами, рассматриваете ${n} настоящих товаров и получаете чек на кассе.`, go: 'Войти в магазин', depts: 'Отделы', home: 'Каталог', open: 'Посмотреть на 3D-полке',
    dt: (t, n) => `${t}: ${n} ${plural(n)} с ценами | RASTA`, dd: (t, n, g, lo) => `${t}: ${g}. ${n} ${plural(n)}, цены от ${lo} сум. Посмотрите фото или возьмите товар с полки в 3D-супермаркете.`, dl: (n, lo, hi) => `В отделе ${n} ${plural(n)}, цены от ${lo} до ${hi} сум.`,
    note: `Названия, цены и фото взяты ${DATE} из открытых каталогов Yandex Lavka, Korzinka и Alaybazar. С тех пор цены могли измениться. RASTA — демо-магазин: оплата ненастоящая, доставки нет.`,
    faq: [['Нужно ли что-то устанавливать?', 'Нет. Откройте ссылку в браузере телефона или компьютера, магазин работает прямо там. При желании его можно добавить на экран телефона как приложение.'], ['Товары настоящие?', 'Да, товары настоящие, а цены взяты из открытых каталогов. Сам магазин демонстрационный: деньги не списываются, доставки нет.'], ['Можно ли отправить корзину другому человеку?', 'Да. Кнопка в корзине создаёт ссылку, её можно отправить в Telegram. У того, кто её откроет, будет готова та же корзина.'], ['На каких языках работает магазин?', 'На узбекском и русском.']], faqT: 'Вопросы' },
};
const MARK = '<svg viewBox="0 0 34 34" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M0 0h10v9H0zM12 0h10v9H12zM24 0h10v9H24zM0 12.500h7v9H0zM9 12.500h16v9H9zM27 12.500h7v9h-7zM0 25h10v9H0zM12 25h10v9H12zM24 25h10v9H24z"/></svg>';
const urls = [], out = (u, s) => { const f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const url = (l, k) => T[l].root + (k ? SLUG[k][T[l].i] + '/' : '');
function page(l, k, { title, desc, body, ld }) {
  const t = T[l], u = SITE + url(l, k), o = l === 'uz' ? 'ru' : 'uz', alt = { uz: SITE + url('uz', k), ru: SITE + url('ru', k) }; urls.push([u, alt]);
  out(url(l, k), `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${u}">
<link rel="alternate" hreflang="uz" href="${alt.uz}"><link rel="alternate" hreflang="ru" href="${alt.ru}"><link rel="alternate" hreflang="x-default" href="${alt.uz}">
<meta property="og:type" content="website"><meta property="og:site_name" content="RASTA"><meta property="og:locale" content="${t.loc}"><meta property="og:url" content="${u}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE + t.og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(t.h1)}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#D4213D"><link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${l === 'ru' ? 'unbounded-cyr' : 'unbounded'}.woff2"><link rel="stylesheet" href="/css/katalog.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header><a class="logo" href="${t.root}">${MARK}RASTA</a><a class="lang" href="${url(o, k)}" hreflang="${o}" lang="${o}">${t.other}</a></header>
<main>
${body}
</main>
<footer><p>${esc(t.note)}</p></footer>
</body>
</html>
`);
}
const tiles = (l, not) => `<ul class="depts">${Object.keys(DEPTS).filter(k => k !== not).map(k => { const L = P.filter(p => p.cat === k), p = L.find(x => !x.kg) || L[0], f = `assets/card/${p.id}.webp`, [w, h] = webp(f); return `<li><a href="${url(l, k)}" style="--c:${DEPTS[k].c}"><img src="/${f}" width="${w}" height="${h}" alt="" loading="lazy"><b>${esc(DEPTS[k].t)}</b><span>${T[l].n(L.length)}</span></a></li>`; }).join('')}</ul>`;
function build(l) {
  const t = T[l], n = P.length, web = { '@type': 'WebSite', '@id': SITE + '/#site', name: 'RASTA', alternateName: 'RASTA 3D supermarket', url: SITE + '/', inLanguage: ['uz', 'ru'] };
  page(l, null, { title: t.title, desc: t.desc(n), ld: [web, { '@type': 'CollectionPage', name: t.h1, url: SITE + url(l), inLanguage: l, isPartOf: { '@id': SITE + '/#site' } }],
    body: `<section class="hero"><div><h1>${esc(t.h1)}</h1><p>${esc(t.lead(n))}</p><a class="go" href="${t.app}">${t.go}</a></div><img src="/assets/dokon.webp" width="1200" height="800" alt="${esc(l === 'ru' ? 'Покупатель с полной тележкой в 3D-супермаркете RASTA' : 'RASTA 3D supermarketida aravachasi toʻla xaridor')}" fetchpriority="high"></section>\n<h2>${t.depts}</h2>\n${tiles(l)}\n<h2>${t.faqT}</h2>\n<div class="faq">${t.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</div>` });
  for (const k in DEPTS) {
    const D = DEPTS[k], L = P.filter(p => p.cat === k), pr = L.map(p => p.price), lo = fmt(Math.min(...pr)), hi = fmt(Math.max(...pr)), gs = D.groups.map(g => GROUPS[g.id]).filter(g => g.items.length); let c = 0;
    page(l, k, { title: t.dt(D.t, L.length), desc: t.dd(D.t, L.length, gs.slice(0, 3).map(g => g.t.toLowerCase()).join(', '), lo),
      ld: [web, { '@type': 'CollectionPage', name: D.t, url: SITE + url(l, k), inLanguage: l, isPartOf: { '@id': SITE + '/#site' } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.home, item: SITE + url(l) }, { '@type': 'ListItem', position: 2, name: D.t, item: SITE + url(l, k) }] }],
      body: `<section class="sign" style="--c:${D.c}"><nav><a href="${url(l)}">${t.home}</a></nav><h1>${esc(D.t)}</h1><p>${t.dl(L.length, lo, hi)}</p><a class="go" href="${t.q}${k}">${t.open}</a></section>\n${gs.map(g => `<h2>${esc(g.t)}</h2>\n<ul class="shelf">${g.items.map(p => { const f = `assets/card/${p.id}.webp`, [w, h] = webp(f), lazy = c++ > 3; return `<li><img src="/${f}" width="${w}" height="${h}" alt="${esc(p.name)}"${lazy ? ' loading="lazy"' : ''}><b>${esc(p.name)}</b><span>${esc(p.kg ? t.kg : p.size)}</span><em>${p.old ? `<s>${fmt(p.old)}</s> ` : ''}${fmt(p.price)} ${t.som}</em></li>`; }).join('')}</ul>`).join('\n')}\n<h2>${t.depts}</h2>\n${tiles(l, k)}` });
  }
}
build('uz'); globalThis.window ??= {}; apply(P, DEPTS, GROUPS, RECIPES, SORTS); build('ru');
const x = (u, alt) => `<url><loc>${u}</loc>${alt ? Object.entries(alt).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join('') : ''}</url>`;
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[x(SITE + '/'), ...urls.map(([u, a]) => x(u, a))].join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${urls.length + 1} sahifa tayyor`);
