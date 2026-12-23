// Bo'limlarning ichki tartibi: guruhlar, joylashuv, birlik narxi va qidiruv.
// Rastalar, katalog, xarita va karta shu bitta manbadan o'qiydi. Yangi mahsulot qo'shilsa, id sini shu yerdagi guruhga yozing.
import { P, BY, DEPTS, RECIPES, uz } from './catalog.js';
import { RU } from './i18n.js';
// guruh: [id, nomi, mahsulotlar, qidiruv uchun qo'shimcha so'zlar (ruscha va so'zlashuvdagi nomlar)]
const G = {
  ichimlik: [
    ['suv', "Suv", 'suv05 suv15 bonaq suvgaz chortoq borjomi', 'voda mineralka gazsiz gazli'],
    ['kola', "Kola", 'kola05 kola1 kola15 kolac kola33 kolaz pepsi1', 'cola koka gazirovka'],
    ['gazli', "Gazli ichimliklar", 'fanta05 apelg fanta15 fanta45 fanta33 sprite limonad tarxun', 'gazirovka limonad'],
    ['sharbat', "Sharbat va nektar", 'dovcha shapel sholma shgilos shshaft shmulti shanor', 'sok juice'],
    ['sovchoy', "Sovuq choy", 'choysov choyshaf choymang', 'holodniy chay ays ti'],
  ],
  choy: [
    ['kokch', "Ko'k choy", 'kokchoy choypak yasmin flirt', 'zeleniy chay jasmin'],
    ['qorach', "Qora choy", 'qorachoy qorapak green mevchoy', 'cherniy chay'],
    ['qahvag', "Qahva va kakao", 'qahva qahvag jacobs qahvad kapuch kakao', 'kofe coffee'],
  ],
  yorma: [
    ['un', "Un, shakar, tuz", 'un1 un2 shakar tuz', 'muka sahar sol'],
    ['guruch', "Guruch", 'lazer alanga', 'ris osh palov'],
    ['nonushta', "Nonushta bodrog'i", 'suli makkad shokobod', 'hlopya ovsyanka sharik'],
    ['don', "Yorma va dukkaklilar", 'grechka mosh noxat yasmiq manna bulgur', 'krupa grechixa goroh mash chechevitsa'],
    ['makaron', "Makaron va ugra", 'spagetti pero spiral vermish lagmon', 'makaroni pasta lapsha'],
  ],
  konserva: [
    ['yog', "O'simlik yog'i", 'kunyog milter zayyog', 'maslo podsolnechnoe olivkovoe'],
    ['baliqk', "Baliq konservalari", 'tunets shprot', 'riba tunec'],
    ['sous', "Sous va mayonez", 'tpasta ketchup kechach mayon soya', 'sous tomat mayonez'],
    ['sabk', "Sabzavot konservalari", 'bodkons pomkons makkons noxkons lovkons zaytun', 'konserva kukuruza goroshek olivki tuzlama'],
    ['asalg', "Asal, murabbo, pasta", 'asal murqul muror sgush nutella', 'myod med varenye dzhem sguschenka'],
  ],
  shirin: [
    ['shok', "Shokolad", 'shsut shqora shyong alpen kinder snick', 'shokolad batonchik'],
    ['pechene', "Pechenye va vafli", 'pech pechshok oreo vafli vaflish', 'pechene vafli'],
    ['keksg', "Keks va pirojniy", 'chocopie keks', 'tort biskvit'],
    ['zefirg', "Zefir va holva", 'zefir halva', 'halva zefir'],
    ['konfet', "Konfet va marmelad", 'konf karamel marmel', 'konfeti jele'],
  ],
  gazak: [
    ['chips', "Chipslar", 'chpish chpiy chtuz chkab pring', 'chipsi'],
    ['snek', "Snek, suxarik, popkorn", 'cheet popkk flint kraker', 'suhariki popcorn kreker'],
    ['yongoqg', "Yong'oq va pista", 'yongoq keshyu pista yeryong semechka', 'orehi arahis fistashki'],
    ['quruq', "Quruq meva va qurt", 'mayiz turshak qurt', 'izyum kuraga suhofrukti'],
  ],
  kimyo: [
    ['kir', "Kir yuvish", 'kir3 kirr kirgel kondits', 'poroshok stirka'],
    ['idishg', "Idish yuvish", 'idish idisho gubka', 'posuda gubka'],
    ['tozalash', "Tozalash vositalari", 'oyna domest utyon', 'chistka unitaz steklo'],
    ['qogoz', "Qog'oz va qoplar", 'qogoz4 sochiq salfet axlat', 'tualet bumaga salfetki paket musor'],
  ],
  gigiyena: [
    ['soch', "Shampunlar", 'shamp shampk pantene', 'shampun volosi'],
    ['tana', "Sovun, dush, krem", 'sovun dove suyuq dushgel krem salf', 'milo mylo gel krem'],
    ['tish', "Tish parvarishi", 'tpasta2 splat tcho', 'zubnaya pasta shetka'],
    ['bola', "Bolalar uchun", 'taglik pyure', 'pampers podguzniki detskoe'],
    ['hayvon', "Uy hayvonlari", 'mushuk it', 'korm koshka sobaka'],
  ],
  sut: [
    ['sutg', "Sut", 'sut2 sut32 musaf', 'moloko milk'],
    ['qatiqg', "Qatiq, kefir, qaymoq", 'kefir qatiq smetana qaymoq', 'kefir smetana slivki kaymak'],
    ['yogurt', "Yogurtlar", 'yogqul yogsh yogkok', 'yogurt'],
    ['sariyogg', "Sariyog' va tvorog", 'sariyog tvorog', 'maslo slivochnoe'],
    ['pishloq', "Pishloqlar", 'pishgol pishtil', 'sir cheese'],
    ['tuxumg', "Tuxum", 'tuxum', 'yaytsa yayco'],
  ],
  gosht: [
    ['molg', "Mol go'shti", 'mol yumsh', 'myaso govyadina'],
    ['tovuqg', "Tovuq go'shti", 'tovuq boldir', 'kuritsa kurica file'],
    ['kolbasa', "Kolbasa va sosiska", 'kolb doktor sosis', 'kolbasa sosiski'],
    ['baliqg', "Baliq", 'baliq seld', 'riba losos seledka'],
  ],
  muz: [
    ['muzq', "Muzqaymoqlar", 'muzvan muzshok muzqul monter', 'morojenoe'],
    ['xamir', "Chuchvara, manti, xamir", 'chuch manti qatlama', 'pelmeni testo'],
    ['muzsabz', "Kartoshka va sabzavot", 'fri muzsab brokk', 'kartofel ovoshi'],
    ['dengiz', "Baliq va krevetka", 'krevet nagget', 'krevetki riba naggetsi'],
  ],
  meva: [
    ['olmanok', "Olma, nok, uzum", 'olmaq olmay nok uzum', 'yabloko grusha vinograd frukti'],
    ['sitrus', "Sitrus va banan", 'apelsin mandarin limon banan', 'frukti'],
    ['ekzotik', "Rezavor va ekzotik", 'qulup kivi xurmo avokado', 'klubnika hurma frukti'],
    ['sabzavot', "Yangi sabzavotlar", 'pomidor bodring bulgor baqlajon', 'ogurets ovoshi perets'],
    ['ildiz', "Ildizmevalar", 'kartosh piyoz sabzi lavlagi', 'kartoshka luk morkov svekla ovoshi'],
    ['poliz', "Poliz, sarimsoq, ko'kat", 'tarvuz qovoq sarim kokat', 'arbuz tikva chesnok ukrop zelen'],
  ],
  non: [
    ['nong', "Non va patir", 'nontosh patir xorazm', 'hleb lepyoshka lepeshka'],
    ['buxanka', "Baton va qora non", 'baton qora', 'hleb buhanka'],
    ['pishiriq', "Pishiriqlar", 'kruass berliner somsa', 'vipechka samsa bulochka'],
  ],
};
// bo'lim zalning qayerida; osma belgilardagi qator raqamlari bilan bir xil
const WHERE = { gigiyena: "1 va 2-qator", muz: "1-qator, chap devor", kimyo: "2-qator", gazak: "3-qator", shirin: "3 va 4-qator", choy: "4-qator", yorma: "5-qator", konserva: "5 va 6-qator", ichimlik: "6 va 7-qator, o'ng devor", sut: "Orqa devor", gosht: "Orqa devor", non: "Orqa devor, o'ng burchak", meva: "Zalning o'ng tomoni" };
export const GROUPS = {}, SOM = ' soʻm';
for (const k in DEPTS) {
  DEPTS[k].where = uz(WHERE[k]); DEPTS[k].groups = [];
  for (const [id, t, ids, words] of G[k]) {
    const g = GROUPS[id] = { id, cat: k, t: uz(t), words, items: [], n: Object.keys(GROUPS).length }; DEPTS[k].groups.push(g);
    for (const i of ids.split(' ')) { const p = BY[i]; if (!p || p.g || p.cat !== k) { console.error('Guruh xatosi:', id, i); continue; } p.g = id; g.items.push(p); }
  }
}
for (const p of P) if (!p.g) { console.error('Guruhsiz mahsulot:', p.id); const g = DEPTS[p.cat].groups.at(-1); p.g = g.id; g.items.push(p); }
export const place = p => DEPTS[p.cat].where;
// ---- birlik narxi: turli hajmdagi qadoqlarni solishtirish uchun ----
const UNIT = { l: [1, 'L'], ml: [.001, 'L'], kg: [1, 'kg'], g: [.001, 'kg'], dona: [1, 'dona'] };
for (const p of P) {
  const m = /^([\d.,]+)\s*(kg|g|ml|l|dona)$/i.exec(p.size || ''); if (!m) continue;
  const [k, per] = UNIT[m[2].toLowerCase()], n = parseFloat(m[1].replace(',', '.')) * k; if (n > 0) p.unit = { v: p.price / n, per, one: Math.abs(n - 1) < 1e-6 };
}
for (const p of P) if (p.kg) p.size = '1 kg narxi'; // vazni xaridorga bogʻliq, "1 kg" deb turmasin
const rank = p => p.unit ? ['kg', 'L', 'dona'].indexOf(p.unit.per) : 3; // kg, litr va dona o'zaro solishtirilmaydi, alohida turadi
export const cheaper = (a, b) => rank(a) - rank(b) || (a.unit ? a.unit.v - b.unit.v : a.price - b.price);
export const SORTS = { asl: ["Odatiy tartib", null], arzon: ["Avval arzon", (a, b) => a.price - b.price], qimmat: ["Avval qimmat", (a, b) => b.price - a.price], birlik: ["1 kg / 1 L narxi", cheaper], chegirma: ["Katta chegirma", (a, b) => off(b) - off(a)] };
export const off = p => p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
// ---- qidiruv: lotin, kirill, ruscha nom va bitta harf xatosi ----
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', ғ: 'g', қ: 'q', ҳ: 'h' };
export const norm = s => s.toLowerCase().replace(/[ʻʼ'‘’`]/g, '').replace(/[а-яёўғқҳ]/g, c => CYR[c] ?? c).replace(/x/g, 'h').replace(/(\d),(\d)/g, '$1.$2');
if (RU) RU.apply(P, DEPTS, GROUPS, RECIPES, SORTS); // nomlar ruschaga, oʻzbekchasi qidiruvda qoladi
const words = s => norm(s).split(/[^a-z0-9.]+/).filter(Boolean);
const IDX = P.map(p => ({ p, f: [[3, words(`${p.name} ${p.uz || ''}`)], [2, words(`${p.brand} ${p.art} ${p.sub} ${p.size}`)], [1, words(`${GROUPS[p.g].t} ${GROUPS[p.g].uz || ''} ${DEPTS[p.cat].t} ${DEPTS[p.cat].uz || ''} ${GROUPS[p.g].words}`)]] }));
function near1(a, b) { // ko'pi bilan bitta harf farqi (tushib qolgan, ortiqcha, almashgan yoki o'rni almashgan)
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
export function search(text) {
  const T = words(text); if (!T.length) return [];
  for (const fuzzy of [false, true]) {
    const R = []; for (const { p, f } of IDX) {
      let sum = 0; for (const t of T) { let best = 0; for (const [w, list] of f) for (const x of list) { const s = x === t ? 10 : x.startsWith(t) ? 7 : !fuzzy ? 0 : t.length > 3 && near1(t, x) ? 4 : t.length > 3 && x.length > t.length && near1(t, x.slice(0, t.length)) ? 3 : w > 1 && t.length > 2 && x.includes(t) ? 2 : 0; if (s * w > best) best = s * w; } if (!best) { sum = 0; break; } sum += best; }
      if (sum) R.push([sum, p]);
    }
    if (R.length) return R.sort((a, b) => b[0] - a[0] || a[1].i - b[1].i).map(r => r[1]);
  }
  return [];
}
