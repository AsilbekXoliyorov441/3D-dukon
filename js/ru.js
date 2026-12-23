// Rus tili: mahsulot nomlari, bo'limlar, tarkib so'zlari va interfeys matni. Faqat rus tili tanlanganda yuklanadi.
const NAMES = `suv05|Вода Hydrolife, негазированная
suv15|Вода Hydrolife, негазированная
bonaq|Вода BonAqua Still
suvgaz|Вода Hydrolife, газированная
chortoq|Минеральная вода Чартак
borjomi|Минеральная вода Borjomi, стекло
kola05|Coca-Cola Classic
kola1|Coca-Cola Classic
kola15|Coca-Cola Classic
kolac|Coca-Cola Classic, банка
kola33|Coca-Cola Classic, банка
kolaz|Coca-Cola без сахара, банка
pepsi1|Pepsi
fanta05|Fanta Orange с витамином C
apelg|Fanta Orange с витамином C
fanta15|Fanta Orange с витамином C
fanta45|Fanta с витамином C, банка
fanta33|Fanta апельсиновая, банка
sprite|Sprite
limonad|Laimon Fresh, среднегазированный
tarxun|Limonati by Borjomi, тархун
dovcha|Напиток Yurtim Довча
shapel|Нектар Dena апельсиновый
sholma|Сок «Сочная Долина» яблочный
shgilos|Нектар Rich вишнёвый
shshaft|Нектар Bliss персик-яблоко
shmulti|Нектар «Сочная Долина» мультифрукт
shanor|Нектар Viko гранатовый
choysov|Холодный зелёный чай Lipton с лимоном
choyshaf|Чёрный чай Fuse Tea с персиком
choymang|Зелёный чай Fuse Tea манго-ромашка
kokchoy|Зелёный чай Ahmad
qorachoy|Чай Ahmad English Breakfast
choypak|Зелёный чай Toza Tea, пакетики
qorapak|Чёрный чай Toza Tea, пакетики
yasmin|Чай Ahmad Jasmine
mevchoy|Чёрный чай Tess Berry Bar
flirt|Зелёный чай Tess Flirt
green|Greenfield Classic Breakfast
qahva|Nescafe Classic
qahvag|Nescafe Gold
jacobs|Jacobs Monarch
qahvad|Lavazza Oro, в зёрнах
kapuch|MacCoffee 3 в 1 Original
kakao|Какао Wawel
lazer|Рис UzRice лазер, высший сорт
alanga|Рис UzRice аланга, высший сорт
grechka|Гречка UzRice, высший сорт
mosh|Маш UzRice
noxat|Нут UzRice, иранский
yasmiq|Чечевица красная UzRice
manna|Манная крупа UzRice
bulgur|Булгур UzRice
suli|Геркулес «Русский Продукт»
makkad|Кукурузные хлопья «Любятово»
shokobod|Шоколадные шарики Nesquik
spagetti|Barilla Spaghetti №5
pero|Макароны Makfa, перья
spiral|Макароны Makfa, спирали
vermish|Вермишель Makfa
lagmon|Лапша Doshirak с говядиной
un1|Мука пшеничная Makfa, высший сорт
un2|Мука пшеничная Turon, высший сорт
shakar|Сахар белый Imperial
tuz|Соль йодированная «Крупная Фабрика»
kunyog|Подсолнечное масло Oleyna
milter|Подсолнечное масло Milter
zayyog|Оливковое масло Borges Extra Virgin
tpasta|Томатная паста Marinelle, 25%
ketchup|Кетчуп Heinz томатный
kechach|Кетчуп «Махеевъ» Чили
mayon|Майонез «Махеевъ» Провансаль, 50,5%
soya|Соевый соус Kikkoman
bodkons|Огурцы маринованные Marinelle
pomkons|Черри маринованные «Из Лавки»
makkons|Кукуруза молодая Bonduelle
noxkons|Горошек зелёный Lorado
lovkons|Фасоль белая Bonduelle в томатном соусе
tunets|Тунец Moemore, кусочки
shprot|Шпроты Riga Gold в масле
zaytun|Маслины Bonduelle без косточек
asal|Мёд цветочный Organic Honey
murqul|Варенье «Из Лавки» клубничное
muror|Варенье «Из Лавки» абрикосовое
sgush|Сгущённое молоко «Алексеевское», 8,5%
nutella|Ореховая паста Nutella
shsut|Шоколад Milka молочный
shqora|Шоколад «Рахат» тёмный, 70%
shyong|Ritter Sport с лесным орехом
alpen|Шоколад Alpen Gold молочный
kinder|Kinder Chocolate
snick|Snickers
vafli|Голландские вафли «Яшкино», карамель
vaflish|Вафли «Яшкино» шоколадные
pech|Печенье «Юбилейное» традиционное
pechshok|«Яшкино» Американское, шоколадное
oreo|Oreo Original
chocopie|Orion Choco-Pie Original
konf|Конфеты Merci Finest Selection
karamel|Карамель «Рахат» Дубок
marmel|Мишки Haribo
zefir|Зефир «Сладкие Истории» ванильный
halva|Халва подсолнечная «Азовская КФ»
keks|Кекс Krember с какао
chpish|Чипсы Cheers, сыр
chpiy|Чипсы Cheers, сметана и зелень
chtuz|Чипсы Lay's с солью
chkab|Чипсы Lay's со вкусом кебаба
pring|Pringles Hot & Spicy
cheet|Снеки Cheetos сырные
popkk|Попкорн «Ширин Шакар» с карамелью
flint|Гренки Flint с чесноком
kraker|Крекер «Любятово» Янтарный, солёный
yongoq|Грецкий орех «Из Лавки»
keshyu|Кешью «Из Лавки»
pista|Фисташки «Из Лавки» Ахмади
yeryong|Арахис «Из Лавки» солёный
mayiz|Изюм «Из Лавки»
turshak|Курага «Из Лавки»
semechka|Семечки «От Мартина», очень солёные
qurt|Курт Ermak
kir3|Стиральный порошок Persil, универсальный
kirr|Стиральный порошок Persil Color
kirgel|Гель для стирки Persil, роза
kondits|Кондиционер Vernel с лавандой
idish|Средство для посуды Fairy, лимон
idisho|Средство для посуды «Капля», яблоко
oyna|Средство для стёкол Grass Clean Glass
domest|Domestos, свежесть Атлантики
utyon|«Туалетный Утёнок», морской
gubka|Губки Vileda Tip Top
qogoz4|Papia Secret Garden, 3-слойная
sochiq|Бумажные полотенца Elma
salfet|Салфетки Elma, 23×23
axlat|Мешки для мусора MirCosmetics, 20 л
shamp|Шампунь Head & Shoulders 2 в 1
shampk|Шампунь Elseve, полное восстановление
pantene|Шампунь Pantene Pro-V
dushgel|Гель для душа Nivea, увлажняющий
sovun|Мыло Palmolive Naturel
dove|Мыло Dove, мягкое очищение
suyuq|Жидкое мыло Dove
tpasta2|Colgate тройного действия, мята
splat|Splat Professional Отбеливание Плюс
tcho|Зубная щётка Colgate Zig-Zag, угольная
krem|Крем для рук Aura Beauty
salf|Влажные салфетки Elma, антибактериальные
taglik|Huggies Dry eXpert 6
pyure|Пюре «ФрутоНяня» яблоко, с 4 месяцев
mushuk|Корм для кошек Felix, кролик
it|Корм для собак Cesar, говядина
sut2|Молоко Lactel, 2%
sut32|Молоко Lactel, 3,2%
musaf|Молоко Musaffo, 3,2%
kefir|Кефир Musaffo, 2,5%
qatiq|Катык Musaffo, 3%
smetana|Сметана President, 20%
qaymoq|Каймак Essi, 45%
yogqul|Йогурт Danone клубничный
yogsh|Йогурт Epica персик-маракуйя
yogkok|Йогурт Kalleh, лесные ягоды
sariyog|Масло «Беловежские сыры», 82,5%
tvorog|Творог President зернёный, 9%
pishgol|Сыр Pure Milky Голландский
pishtil|Сыр President ломтиками, моцарелла
tuxum|Яйца «Из Лавки» отборные
mol|Говядина Spring, кусочками
yumsh|Говядина Spring, мякоть
tovuq|Куриное филе Joja
boldir|Куриные голени Joja
kolb|Колбаса «Тухтаниёз Ота» Московская
doktor|Колбаса «Розметов» Докторская
sosis|Сосиски «Тухтаниёз Ота» с сыром
baliq|Лосось King Salmon слабосолёный
seld|Сельдь «Санта Бремор» традиционная
muzvan|Мороженое «Из Лавки», пломбир
muzshok|Мороженое «Из Лавки», шоколад-фундук
muzqul|Мороженое «Из Лавки», клубника
monter|Мороженое Monterra, клубника-лайм
chuch|Чучвара домашняя Dom Pit
manti|Манты домашние Dom Pit
qatlama|Катлама классическая Mali
fri|Картофель фри Vici
muzsab|Мексиканская смесь Vici
brokk|Брокколи Vici
krevet|Креветки салатные Fish & More
nagget|Рыбные наггетсы Vici Fish Day
olmaq|Яблоки Апорт, красные
olmay|Яблоки Семеренко
nok|Груши китайские
banan|Бананы, Эквадор
apelsin|Апельсины, Иран
mandarin|Мини-мандарины с листьями
limon|Лимоны свежие
uzum|Виноград Ризамат
xurmo|Хурма шоколадная
qulup|Клубника Klubnika King
kivi|Киви Green
tarvuz|Арбуз маленький
qovoq|Тыква жёлтая
avokado|Авокадо, Турция
pomidor|Помидоры сливовидные на ветке
bodring|Огурцы Орзу
kartosh|Картофель жёлтый
piyoz|Лук репчатый
sabzi|Морковь красная, мытая
baqlajon|Баклажаны
bulgor|Перец болгарский красный
lavlagi|Свёкла
sarim|Чеснок
kokat|Укроп свежий
nontosh|Лепёшка
patir|Патыр кокандский
baton|Батон молочный
qora|Хлеб Бородинский
kruass|Круассан
xorazm|Хлеб хорезмский
berliner|Берлинер с фруктовым джемом
somsa|Самса с мясом`;
const DEPT = { ichimlik: 'Напитки', choy: 'Чай и кофе', yorma: 'Крупы, мука, макароны', konserva: 'Масло, соусы, консервы', shirin: 'Сладости', gazak: 'Закуски', kimyo: 'Чистота дома', gigiyena: 'Гигиена, детям', sut: 'Молочные продукты', gosht: 'Мясо и рыба', muz: 'Замороженное', meva: 'Фрукты и овощи', non: 'Пекарня' };
const WHERE = { gigiyena: 'Ряд 1', muz: 'Ряд 1, левая стена', kimyo: 'Ряд 2', gazak: 'Ряд 2', shirin: 'Ряд 3', choy: 'Ряд 3', yorma: 'Ряд 4', konserva: 'Ряд 4', ichimlik: 'Ряд 5 и правая стена', sut: 'Задняя стена', gosht: 'Задняя стена', non: 'Задняя стена, правый угол', meva: 'Правая часть зала' };
const GROUP = { suv: 'Вода', kola: 'Кола', gazli: 'Газированные напитки', sharbat: 'Соки и нектары', sovchoy: 'Холодный чай', kokch: 'Зелёный чай', qorach: 'Чёрный чай', qahvag: 'Кофе и какао', un: 'Мука, сахар, соль', guruch: 'Рис', nonushta: 'Хлопья на завтрак', don: 'Крупы и бобовые', makaron: 'Макароны и лапша', yog: 'Растительное масло', baliqk: 'Рыбные консервы', sous: 'Соусы и майонез', sabk: 'Овощные консервы', asalg: 'Мёд, варенье, паста', shok: 'Шоколад', pechene: 'Печенье и вафли', keksg: 'Кексы и пирожные', zefirg: 'Зефир и халва', konfet: 'Конфеты и мармелад', chips: 'Чипсы', snek: 'Снеки, сухарики, попкорн', yongoqg: 'Орехи и семечки', quruq: 'Сухофрукты и курт', kir: 'Стирка', idishg: 'Мытьё посуды', tozalash: 'Чистящие средства', qogoz: 'Бумага и мешки', soch: 'Шампуни', tana: 'Мыло, душ, крем', tish: 'Уход за зубами', bola: 'Для детей', hayvon: 'Для питомцев', sutg: 'Молоко', qatiqg: 'Катык, кефир, сметана', yogurt: 'Йогурты', sariyogg: 'Масло и творог', pishloq: 'Сыры', tuxumg: 'Яйца', molg: 'Говядина', tovuqg: 'Курица', kolbasa: 'Колбасы и сосиски', baliqg: 'Рыба', muzq: 'Мороженое', xamir: 'Чучвара, манты, тесто', muzsabz: 'Картофель и овощи', dengiz: 'Рыба и креветки', olmanok: 'Яблоки, груши, виноград', sitrus: 'Цитрусы и бананы', ekzotik: 'Ягоды и экзотика', sabzavot: 'Свежие овощи', ildiz: 'Корнеплоды', poliz: 'Бахчевые, чеснок, зелень', nong: 'Лепёшки и патыр', buxanka: 'Батоны и чёрный хлеб', pishiriq: 'Выпечка' };
const LAND = { Oʻzbekiston: 'Узбекистан', Gruziya: 'Грузия', Polsha: 'Польша', Rossiya: 'Россия', Xitoy: 'Китай', BAA: 'ОАЭ', Italiya: 'Италия', Malayziya: 'Малайзия', Ukraina: 'Украина', Ispaniya: 'Испания', Turkiya: 'Турция', Niderlandiya: 'Нидерланды', Vengriya: 'Венгрия', Latviya: 'Латвия', Qozogʻiston: 'Казахстан', Germaniya: 'Германия', AQSH: 'США', Sloveniya: 'Словения', Ruminiya: 'Румыния', Vyetnam: 'Вьетнам', Braziliya: 'Бразилия', Eron: 'Иран', Belarus: 'Беларусь', Ekvador: 'Эквадор' };
// tarkib so'zlari: o'zbekcha=ruscha
const TERMS = `suv=вода|kalsiy=кальций|magniy=магний|natriy=натрий|kaliy=калий|xlorid=хлорид|sulfat=сульфат|gidrokarbonat=гидрокарбонат|kalsiy xlorid=хлорид кальция|magniy xlorid=хлорид магния|natriy gidrokarbonat=гидрокарбонат натрия|sulfat-xlorid natriyli mineral suv=сульфатно-хлоридная натриевая минеральная вода|№32 quduq=скважина №32|tabiiy mineral suv=природная минеральная вода|shakar=сахар|karbonat angidrid=диоксид углерода|shakar koleri=сахарный колер|ortofosfor kislota=ортофосфорная кислота|tabiiy xushboʻy moddalar=натуральные ароматизаторы|kofein=кофеин|shirinlashtirgich=подсластитель|boʻyoq=краситель|kislotalilik regulyatori=регулятор кислотности|xushboʻylantirgich=ароматизатор|tozalangan suv=очищенная вода|apelsin sharbati=апельсиновый сок|kislotalilik regulyatorlari=регуляторы кислотности|C vitamini=витамин C|xushboʻy moddalar=ароматизаторы|stabilizatorlar=стабилизаторы|boʻyoqlar=красители|apelsin sharbati konsentrati=концентрат апельсинового сока|limon va olma kislotasi=лимонная и яблочная кислоты|natriy glyukonat=глюконат натрия|tabiiy xushboʻylantirgichlar=натуральные ароматизаторы|limon kislota=лимонная кислота|natriy sitrat=цитрат натрия|aspartam=аспартам|kaliy atsesulfam=ацесульфам калия|natriy benzoat=бензоат натрия|konsentrlangan sharbatlar=концентрированные соки|ichimlik suvi=питьевая вода|Borjomi mineral suvi=минеральная вода Borjomi|konsentrlangan olma sharbati=концентрированный яблочный сок|olma sharbati=яблочный сок|limon sharbati=лимонный сок|tayyorlangan ichimlik suvi=подготовленная питьевая вода|Yashil oʻrik=Зелёный абрикос|limon kislotasi=лимонная кислота|konservant=консервант|konsentrlangan apelsin sharbati=концентрированный апельсиновый сок|olcha sharbati=вишнёвый сок|konsentratdan=из концентрата|konsentrlangan olma sharbatidan tiklangan=восстановлен из концентрированного яблочного сока|manbada shunday=так в источнике|olma=яблоко|oʻrik=абрикос|shaftoli pyurelari=пюре персика|konsentrlangan anor sharbati=концентрированный гранатовый сок|koʻk choy ekstrakti=экстракт зелёного чая|olma kislota=яблочная кислота|konsentrlangan shaftoli sharbati=концентрированный персиковый сок|qora choy ekstrakti=экстракт чёрного чая|gibiskus ekstrakti=экстракт гибискуса|qand=сахар|yashil choy ekstrakti=экстракт зелёного чая|koʻk choy=зелёный чай|qora choy=чёрный чай|bayxali=байховый|tabiiy eruvchan kukunsimon qahva=натуральный растворимый порошковый кофе|qovurilgan tuyilgan qahva=кофе жареный молотый|tabiiy eruvchan sublimatsiyalangan qahva=натуральный растворимый сублимированный кофе|arabika=арабика|robusta=робуста|100% arabika=100% арабика|qovurilgan don=жареные зёрна|oʻsimlik qaymogʻi=растительные сливки|glyukoza siropi=глюкозный сироп|oʻsimlik moyi=растительное масло|sut oqsili=молочный белок|eruvchan qahva=растворимый кофе|suvsizlantirilgan kakao=обезвоженное какао|yogʻi 10%=жир 10%|guruch=рис|marjumak yormasi=гречневая крупа|mosh=маш|noʻxat=нут|qizil yasmiq=красная чечевица|manna yormasi=манная крупа|bulgʻur=булгур|suli yormasi=овсяная крупа|makkajoʻxori yormasi=кукурузная крупа|arpa solodi ekstrakti=экстракт ячменного солода|tuz=соль|bugʻdoy uni=пшеничная мука|kakao kukuni=какао-порошок|vitamin-mineral majmua=витаминно-минеральный комплекс|oliy navli qattiq bugʻdoy uni=мука твёрдых сортов пшеницы, высший сорт|qattiq bugʻdoyning oliy navli uni=мука твёрдых сортов пшеницы, высший сорт|palma yogʻi=пальмовое масло|kraxmal=крахмал|quritilgan piyoz=сушёный лук|quritilgan laminariya=сушёная ламинария|bugʻdoy=пшеница|oq shakar=белый сахар|osh tuzi=поваренная соль|kaliy yodat=йодат калия|tozalangan=рафинированное|hidsizlantirilgan birinchi navli kungaboqar yogʻi=дезодорированное подсолнечное масло, первый сорт|hidsizlantirilgan kungaboqar yogʻi=дезодорированное подсолнечное масло|tozalanmagan oliy sifatli zaytun yogʻi=нерафинированное оливковое масло высшего качества|tomat pyuresi=томатное пюре|sirka=уксус|ziravor va oʻtlar ekstrakti=экстракт специй и трав|selderey bor=содержит сельдерей|ziravorlar=специи|tomat pastasi=томатная паста|makkajoʻxori kraxmali=кукурузный крахмал|qalampirlar=перцы|piyoz=лук|kungaboqar yogʻi=подсолнечное масло|tuxum sarigʻi=яичный желток|sut kislota=молочная кислота|xantal=горчица|soya=соя|bodring=огурцы|6–9 sm=6–9 см|sirka kislotasi=уксусная кислота|ukrop=укроп|rayhon=базилик|dafna yaprogʻi=лавровый лист|cherri pomidori=помидоры черри|quritilgan sarimsoq=сушёный чеснок|dafna bargi=лавровый лист|ziravorlar ekstrakti=экстракт специй|shirin makkajoʻxori donlari=зёрна сладкой кукурузы|oq loviya=белая фасоль|quyultirgich E1422=загуститель E1422|tunets=тунец|sabzavot qaynatmasi=овощной бульон|baliq=рыба|tozalangan raps moyi=рафинированное рапсовое масло|danaksiz zaytun=маслины без косточек|temir glyukonat=глюконат железа|asal=мёд|fruktoza=фруктоза|glyukoza=глюкоза|saxaroza=сахароза|boshqa qandlar=другие сахара|qulupnay=клубника|quritilgan oʻrik=сушёный абрикос|quyultirilgan limon sharbati=концентрированный лимонный сок|meʼyorlangan sut=нормализованное молоко|sut shakari=молочный сахар|laktoza=лактоза|oʻrmon yongʻogʻi=лесной орех|yogʻsiz quruq sut=сухое обезжиренное молоко|yogʻsizlantirilgan kakao=обезжиренное какао|lesitinlar=лецитины|xushboʻy modda=ароматизатор|kakao moyi=какао-масло|kakao massasi=какао тёртое|sut zardobi=молочная сыворотка|sut yogʻi=молочный жир|soya lesitini=соевый лецитин|funduk pastasi=паста из фундука|tabiiy vanil ekstrakti=натуральный экстракт ванили|sutli shokolad=молочный шоколад|kakao=какао|quruq sut=сухое молоко|maydalangan yongʻoq=дроблёный орех|emulgatorlar=эмульгаторы|ichida=внутри|sut=молоко|shinni=патока|oʻsimlik moylari=растительные масла|raps va palma moyi=рапсовое и пальмовое масло|invert sirop=инвертный сироп|gʻovaklagich=разрыхлитель|oʻsimlik yogʻi=растительный жир|glyukoza-fruktoza qiyomi=глюкозно-фруктозный сироп|qabartma=разрыхлитель|qandolat moyi=кондитерский жир|shokoladli konfetlar=шоколадные конфеты|yongʻoq=орехи|patoka=патока|quyultirilgan sut=сгущённое молоко|yeryongʻoq=арахис|palma moyi=пальмовое масло|etil spirti=этиловый спирт|invertaza=инвертаза|konyak=коньяк|xushboʻylantirgichlar=ароматизаторы|jelatin=желатин|dekstroza=декстроза|meva sharbatlari=фруктовые соки|malina=малина|apelsin=апельсин|limon=лимон|ananas=ананас|olma pyuresi=яблочное пюре|pektin=пектин|quritilgan tuxum oqi=сухой яичный белок|sut va limon kislota=молочная и лимонная кислоты|natriy laktat=лактат натрия|kungaboqar urugʻi=семена подсолнечника|qizilmiya ildizi ekstrakti=экстракт корня солодки|vanilin=ванилин|tuxum=яйцо|glitserin=глицерин|lesitin=лецитин|kartoshka yormasi=картофельная крупка|Pishloq=Сыр|pishloq=сыр|taʼm qoʻshimchasi=вкусовая добавка|makkajoʻxori va guruch kraxmali=кукурузный и рисовый крахмал|Smetana va koʻkat=Сметана и зелень|kartoshka=картофель|sarimsoq=чеснок|taʼm kuchaytirgich=усилитель вкуса|paprika=паприка|chili=чили|emulgator E471=эмульгатор E471|raps moyi=рапсовое масло|xushboʻy moddasi=ароматизатор|xushboʻylantirgichi=ароматизатор|makkajoʻxori doni=зёрна кукурузы|kokos yogʻi=кокосовое масло|popkorn aralashmasi=смесь для попкорна|karamel taʼmli sut zardobi=молочная сыворотка со вкусом карамели|javdar-bugʻdoy noni=ржано-пшеничный хлеб|un=мука|solod=солод|zira=кумин|xamirturush=дрожжи|yogʻ va ziravorlar=масло и специи|invert siropi=инвертный сироп|yongʻoq magʻzi=ядра грецкого ореха|keshyu=кешью|pista=фисташки|mayiz=изюм|oʻrik turshagi=курага|qovurilgan kungaboqar urugʻi=жареные семена подсолнечника|suzma=сузьма|yodlangan tuz=йодированная соль|bifidobakteriyalar=бифидобактерии|anionli sirt-faol moddalar=анионные ПАВ|noionli sirt-faol moddalar=неионогенные ПАВ|natriy xlorid=хлорид натрия|5% dan kam=менее 5%|xlorid kislota=соляная кислота|kationli sirt-faol modda=катионное ПАВ|shakarsiz=без сахара|tabiiy qand bor=содержит природный сахар|goʻsht va subproduktlar=мясо и субпродукты|mol goʻshti bilan=с говядиной|don mahsulotlari=злаки|sabzavotlar=овощи|mineral moddalar=минеральные вещества|meʼyorlangan sigir suti=нормализованное коровье молоко|bakterial achitqi=бактериальная закваска|meʼyorlangan qaymoq=нормализованные сливки|achitqi=закваска|sigir suti qaymogʻi=сливки из коровьего молока|yogʻsiz sut=обезжиренное молоко|qaymoq=сливки|yogurt achitqisi=йогуртовая закваска|qulupnay qoʻshimchasi=клубничный наполнитель|shaftoli-marakuya masalligʻi=наполнитель персик-маракуйя|shaftoli=персик|marakuya sharbati=сок маракуйи|oʻrmon mevalari murabbosi=джем из лесных ягод|pasterlangan sigir suti qaymogʻi=пастеризованные сливки из коровьего молока|sut ivituvchi ferment=молокосвёртывающий фермент|pasterlangan sut=пастеризованное молоко|sariyogʻ=сливочное масло|tvorog=творог|quruq qaymoq=сухие сливки|quyultirgich=загуститель|tovuq tuxumi=куриное яйцо|mol goʻshti=говядина|broyler tovuq filesi=филе цыплёнка-бройлера|broyler tovugʻi boldiri=голень цыплёнка-бройлера|parranda goʻshti=мясо птицы|tovuq yoki kurka terisi=кожа курицы или индейки|mol yogʻi=говяжий жир|soya oqsili=соевый белок|natriy nitrit=нитрит натрия|tovuq terisi=куриная кожа|oqsil=белок|sovitilgan losos=охлаждённый лосось|selyodka filesi=филе сельди|emulgator-stabilizator=эмульгатор-стабилизатор|maltodekstrin=мальтодекстрин|muzqaymoq asosi=основа мороженого|shokolad va funduk kremi=крем из шоколада и фундука|plombir=пломбир|sigir suti=коровье молоко|meva qatlami=фруктовый слой|oliy navli bugʻdoy uni=пшеничная мука высшего сорта|mol goʻshti qiymasi=говяжий фарш|oliy navli un=мука высшего сорта|qiyma=фарш|margarin=маргарин|gidrogenlanmagan palma yogʻi=негидрогенизированное пальмовое масло|sabzi=морковь|qalampir=перец|yashil noʻxat=зелёный горошек|makkajoʻxori=кукуруза|selderey=сельдерей|qizil loviya=красная фасоль|brokkoli=брокколи|qaynatib muzlatilgan tozalangan krevetka=очищенные варёно-мороженые креветки|muz qobigʻi=ледяная глазурь|mintay filesi=филе минтая|soya moyi=соевое масло|mandarin=мандарин|yangi limon=свежий лимон|yangi qulupnay=свежая клубника|yangi sarimsoq=свежий чеснок|shivit=укроп|kunjut=кунжут|yangi sut=свежее молоко|birinchi navli bugʻdoy uni=пшеничная мука первого сорта|yogʻ=жир|meva qiyomi=фруктовый джем|aroniya=арония|qora smorodina=чёрная смородина|goʻsht=мясо|va boshqalar=и др.`;
const T = new Map(TERMS.split('|').map(s => { const i = s.indexOf('='); return [s.slice(0, i), s.slice(i + 1)]; }));
const term = s => { const a = s.trim(); if (!a) return s; let m, r = T.get(a); if (r === undefined && (m = /^(.*?)( va boshqalar)?$/.exec(a)) && m[2]) r = (m[1] ? term(m[1]) : '') + ' и др.'; if (r === undefined && (m = /^(.+?)( \d[\d.,–]*%)$/.exec(a)) && T.has(m[1])) r = T.get(m[1]) + m[2]; if (r === undefined && window.MISS && /[a-z]{3}/.test(a)) window.MISS.add('tarkib: ' + a); return s.replace(a, () => r === undefined ? a : r); };
export const tark = s => s.split(/([;:()"]|,(?!\d))/).map((x, i) => i % 2 ? x : term(x)).join('');
export const size = s => s.replace(/dona$/, 'шт.').replace(/oʻram$/, 'рулон').replace(/kg$/, 'кг').replace(/ml$/, 'мл').replace(/ g$/, ' г').replace(/L$/, 'л');
export function apply(P, DEPTS, GROUPS, RECIPES, SORTS) {
  const N = Object.fromEntries(NAMES.split('\n').map(s => s.split('|')));
  for (const p of P) { p.uz = p.name; p.name = N[p.id] || p.name; p.size = size(p.size); if (p.land) p.land = LAND[p.land] || p.land; if (p.tark) p.tark = tark(p.tark); p.brand = p.brand.replace(/^Iz Lavki$/, 'Из Лавки'); }
  for (const k in DEPTS) { DEPTS[k].uz = DEPTS[k].t; DEPTS[k].t = DEPT[k]; DEPTS[k].where = WHERE[k]; }
  for (const k in GROUPS) { GROUPS[k].uz = GROUPS[k].t; GROUPS[k].t = GROUP[k] || GROUPS[k].t; }
  ['Плов', 'Завтрак', 'Аччик-чучук', 'Детский праздник'].forEach((t, i) => { if (RECIPES[i]) RECIPES[i].t = t; });
  const S = { asl: 'Обычный порядок', arzon: 'Сначала дешёвые', qimmat: 'Сначала дорогие', birlik: 'Цена за 1 кг / 1 л', chegirma: 'Большая скидка' }; for (const k in S) if (SORTS[k]) SORTS[k][0] = S[k];
}
const U = s => s.replace(/soʻm/g, 'сум').replace(/dona/g, 'шт.').replace(/\bkg\b/g, 'кг').replace(/\bL\b/g, 'л').replace(/\bg\b/g, 'г').replace(/\bxil\b/g, 'видов');
export const UI = {
  'Chiroqlar yoqilyapti': 'Включаем свет', 'Mahsulotlar olib kelinyapti': 'Привозим товары', 'Rastalar terilyapti': 'Заполняем полки', 'Narxlar yopishtirilyapti': 'Клеим ценники', 'Xush kelibsiz!': 'Добро пожаловать!', 'Internet sekinroq, yana biroz kuting': 'Интернет медленный, подождите ещё немного', 'Qayta yuklash': 'Перезагрузить',
  'Supermarketni uydan aylaning': 'Гуляйте по супермаркету из дома', 'Aravachani oling, rastalar orasida yuring, mahsulotni qoʻlga olib koʻring va kassada skanerlab chek oling.': 'Возьмите тележку, пройдитесь между полками, рассмотрите товар в руках и получите чек на кассе.', 'Doʻkonga kirish': 'Войти в магазин', 'Qahramonni tanlang': 'Выберите героя', 'Jasur': 'Жасур', 'Nilufar': 'Нилуфар', 'Sardor': 'Сардор', 'Zulayho': 'Зулайхо',
  'Mahsulotlar, narxlar va yaroqlilik muddatlari haqiqiy manbadan: Yandex Lavka, Korzinka va Alaybazar, 23.12.2026. Doʻkonning oʻzi demo, toʻlov haqiqiy emas.': 'Товары, цены и сроки годности из реальных источников: Yandex Lavka, Korzinka и Alaybazar, 23.12.2026. Сам магазин демонстрационный, оплата не настоящая.',
  'Bu brauzerda 3D (WebGL2) yoqilmagan. Chrome, Edge, Safari yoki Firefoxning yangi versiyasida ochib koʻring.': 'В этом браузере не включён 3D (WebGL2). Откройте в новой версии Chrome, Edge, Safari или Firefox.', 'Doʻkon yuklanmadi. Internetni tekshirib, sahifani yangilang.': 'Магазин не загрузился. Проверьте интернет и обновите страницу.', 'Doʻkon yuklanmadi. Sahifani yangilang yoki brauzerni yangi versiyaga oʻtkazing.': 'Магазин не загрузился. Обновите страницу или браузер.',
  'Mahsulot qidirish': 'Поиск товара', 'Doʻkon xaritasi': 'Карта магазина', 'Xarita (M)': 'Карта (M)', 'Koʻrinishni almashtirish': 'Сменить вид', 'Koʻrinish (V)': 'Вид (V)', 'Ovoz': 'Звук', 'Sozlamalar': 'Настройки', 'Grafika sifati': 'Качество графики', 'Avto': 'Авто', 'Tez': 'Быстро', 'Oʻrta': 'Средне', 'Zoʻr': 'Отлично', 'yoqilgan': 'включён', 'oʻchirilgan': 'выключен', 'Litsenziyalar': 'Лицензии', 'Til': 'Язык',
  'Doʻkon xaritasi, bosilgan joyga boriladi': 'Карта магазина, нажмите, чтобы пойти туда', 'yurish': 'идти', 'Sichqoncha': 'Мышь', 'burab qarash': 'осмотреться', 'olish': 'взять', 'xarita': 'карта', 'koʻrinish': 'вид', 'Savatni ochish': 'Открыть корзину', 'bosing': 'нажмите', 'yoki E': 'или E', 'bosing, oʻsha yerga boramiz': 'нажмите, и мы туда пойдём', 'Boʻlimlar': 'Отделы', 'Oldingizdagi rastadagi mahsulotlar': 'Товары на полке перед вами', '3D supermarket zali': 'Зал 3D-супермаркета',
  'Mahsulotlar': 'Товары', 'Yopish': 'Закрыть', 'Masalan: sut, guruch, kola': 'Например: молоко, рис, кола', 'Saralash': 'Сортировка', 'Tayyor roʻyxatlar': 'Готовые списки', 'Savat': 'Корзина', 'Jami': 'Итого', 'JAMI': 'ИТОГО', 'Byudjet, soʻm': 'Бюджет, сум', 'kiritilmagan': 'не указан', 'Kassirga borish': 'К кассиру', 'Oʻzim skanerlayman': 'Сканирую сам', 'Kassaga qoʻyish': 'Выложить на кассу', 'Savatni boʻshatish': 'Очистить корзину', 'Aksiya': 'Акции', 'Mening roʻyxatim': 'Мой список', 'Savat boʻsh': 'Корзина пуста', 'Rastadagi mahsulotni bosing yoki qidiruvdan qoʻshing.': 'Нажмите на товар на полке или добавьте из поиска.', 'Rastadagi mahsulotni bosing yoki yaqinida E tugmasini bosing.': 'Нажмите на товар на полке или клавишу E рядом с ним.', 'Boʻshatilgan savatni qaytarish': 'Вернуть очищенную корзину', 'Kamaytirish': 'Меньше', 'Koʻpaytirish': 'Больше',
  'Bunday mahsulot topilmadi. Boshqa soʻz yozing yoki boʻlimlardan qarang.': 'Такого товара нет. Попробуйте другое слово или посмотрите по отделам.', 'Rastaga borish': 'К полке', 'Roʻyxatni yopish': 'Закрыть список', 'Toʻliq roʻyxat': 'Весь список', 'Hammasi savatda': 'Всё в корзине', 'Eng yaqiniga borish': 'К ближайшему',
  'Mahsulot': 'Товар', 'Savatga': 'В корзину', 'solish': '', 'Qadoqqa oʻz suratimni qoʻyish': 'Поставить своё фото на упаковку', 'Olib tashlash': 'Убрать', 'Tarkibi va manba': 'Состав и источник', 'Vazni boʻyicha sotiladi': 'Продаётся на вес', 'soʻm / kg': 'сум / кг', 'soʻm': 'сум', 'gacha yaroqli': ' годен до этой даты', 'Yaroqlilik muddati': 'Срок годности', 'Manbada koʻrsatilmagan, qadoq yoki yorliqdagi sanaga qarang.': 'В источнике не указан, смотрите дату на упаковке или этикетке.', 'Joyi': 'Место', 'Brend': 'Бренд', 'Davlat': 'Страна', 'Manba': 'Источник', 'Tarkibi': 'Состав', 'manbada koʻrsatilmagan': 'в источнике не указана', 'Shu guruhdan, arzonidan boshlab': 'Похожие, начиная с дешёвых', 'Roʻyxatimga qoʻshish': 'Добавить в мой список', 'Roʻyxatimdan olib tashlash': 'Убрать из моего списка',
  'Suratda doʻkonning 3 kg toʻr qadogʻi, narx esa 1 kg uchun.': 'На фото сетка 3 кг из магазина, а цена за 1 кг.', 'Suratda shu turdagi oʻxshash mahsulot, asli biroz boshqacha boʻlishi mumkin.': 'На фото похожий товар этого вида, настоящий может немного отличаться.', 'Surat doʻkon sahifasidan olingan.': 'Фото со страницы магазина.', 'Qadoqda siz yuborgan surat turibdi, u namuna, sotuvdagi dizayn boshqacharoq boʻlishi mumkin.': 'На упаковке образец фото, дизайн в продаже может отличаться.', 'Qadoqda siz qoʻygan surat turibdi, u faqat shu brauzerda saqlanadi.': 'На упаковке ваше фото, оно хранится только в этом браузере.', 'Qadoq surati mahsulotning doʻkondagi sahifasidan olingan, ishlab chiqaruvchi dizaynni yangilagan boʻlishi mumkin.': 'Фото упаковки со страницы магазина, производитель мог обновить дизайн.',
  'Rastani bosing, ichidagi mahsulotlar chiqadi': 'Нажмите на полку, чтобы увидеть товары', 'Aksiya peshtaxtasi': 'Стойка с акциями', 'Hamma boʻlimlar': 'Все отделы', 'Chegirmadagi mahsulotlar': 'Товары со скидкой', 'Shu yerga borish': 'Пойти сюда', 'Kassalar': 'Кассы', 'Oʻzingiz skanerlang': 'Сканируйте сами', 'Kirish': 'Вход', 'Boʻlimlar rejasi, roʻyxati yonida': 'План отделов, список рядом',
  'Kassa': 'Касса', 'Kassani bekor qilish': 'Отменить кассу', 'Skanerlash': 'Сканировать', 'Boʻsh joy': 'Пробел', 'Tezroq': 'Быстрее', 'Toʻlov usulini tanlang': 'Выберите способ оплаты', 'Karta': 'Карта', 'Naqd': 'Наличные', 'QR kod': 'QR-код', 'karta': 'карта', 'naqd': 'наличные', 'qr kod': 'QR-код', 'Bu demo: pul yechilmaydi, karta raqami soʻralmaydi.': 'Это демо: деньги не списываются, номер карты не нужен.', 'Qancha pul berasiz?': 'Сколько дадите?', 'Orqaga': 'Назад', 'Rasm qilib saqlash': 'Сохранить картинкой', 'Nusxalash': 'Копировать', 'Xaridni davom ettirish': 'Продолжить покупки', 'Oʻz-oʻziga xizmat': 'Самообслуживание', 'Hisoblanmoqda…': 'Считаем…', 'Karta terminalga tekkizildi': 'Карта приложена к терминалу', 'QR kod skanerlandi': 'QR-код отсканирован', 'Qaytim': 'Сдача', 'Rahmat!': 'Спасибо!', 'Toʻlov qabul qilindi': 'Оплата принята', 'Demo doʻkon, haqiqiy chek emas': 'Демо-магазин, чек не настоящий', 'Chegirma': 'Скидка', 'shundan QQS 12%': 'в т. ч. НДС 12%', 'Toʻlandi': 'Оплачено', 'Xaridingiz uchun rahmat!': 'Спасибо за покупку!', 'Chek matni nusxalandi': 'Текст чека скопирован', 'Nusxalab boʻlmadi': 'Не удалось скопировать', 'Saqlanmadi. Matnini nusxalab olishingiz mumkin.': 'Не сохранилось. Можно скопировать текст.', 'RASTA (demo doʻkon, haqiqiy chek emas)': 'RASTA (демо-магазин, чек не настоящий)',
  'Kassalar band, biroz kuting': 'Кассы заняты, подождите немного', 'Oʻz-oʻziga xizmat kassasiga boryapmiz': 'Идём на кассу самообслуживания', 'Kassa bekor qilindi, mahsulotlar savatda': 'Касса отменена, товары в корзине', 'Yana xarid qilishingiz mumkin': 'Можно покупать дальше', 'Yaqinroq keling: rasta uzoqda': 'Подойдите ближе: полка далеко', 'Oʻz koʻzingiz bilan': 'Вид от первого лица', 'Orqadan koʻrinish': 'Вид со спины', 'Videokarta uzildi, sahifa qayta ochilyapti': 'Видеокарта отключилась, перезагружаем',
  'Assalomu alaykum! Mahsulotlarni lentaga qoʻying.': 'Здравствуйте! Выложите товары на ленту.', 'Paket kerakmi? Bizda qogʻoz paket bor.': 'Пакет нужен? У нас есть бумажные.', 'Navbat boʻlsa, oʻzingiz skanerlashingiz ham mumkin.': 'Если очередь, можно отсканировать самому.', 'Issiq non hozirgina tandirdan chiqdi!': 'Горячие лепёшки только из тандыра!', 'Somsa ham bor, tatib koʻring.': 'Есть и самса, попробуйте.', 'Patir ertalab eng mazali boʻladi.': 'Патыр вкуснее всего утром.', 'Xush kelibsiz! Yaxshi xarid qiling.': 'Добро пожаловать! Удачных покупок.', 'Kassalar chap tomonda.': 'Кассы слева.', 'Meva va sabzavot toʻgʻrida.': 'Фрукты и овощи прямо.', 'Bugun olma yaxshi ekan.': 'Сегодня хорошие яблоки.', 'Oshga guruch qidiryapman.': 'Ищу рис для плова.', 'Sariq yorliqlar chegirma degani.': 'Жёлтые ценники значат скидку.', 'Kassada navbat kam ekan bugun.': 'Сегодня на кассе мало людей.', 'Bolalarga muzqaymoq olyapman.': 'Беру детям мороженое.', 'Koʻk choy qaysi rastada edi?': 'На какой полке зелёный чай?', 'Kechirasiz, oʻtib ketsam maylimi?': 'Извините, можно пройти?', 'Asal tugab qolmasidan olib qoʻydim.': 'Взял мёд, пока не закончился.',
  // kassa
  'Skaner': 'Сканер', 'Toʻlov': 'Оплата', 'Chek': 'Чек', 'Toʻlov usuli': 'Способ оплаты', 'Aniq pul': 'Без сдачи', 'Toʻlash kerak': 'К оплате', 'Berildi': 'Дано', 'Yetmaydi': 'Не хватает', 'Tozalash': 'Сбросить', 'Pulni berish': 'Отдать', 'Kupyura qoʻshish': 'Добавить купюру', 'Qaytim kupyuralari': 'Купюры сдачи', 'Mahsulotlar lentaga qoʻyilyapti.': 'Товары выкладываются на ленту.', 'Aravachadagi mahsulotni birma-bir skanerlang.': 'Сканируйте товары из тележки по одному.', 'Kartani terminalga tekkizing': 'Приложите карту к терминалу', 'QR kod skanerlanmoqda': 'Сканируем QR-код', 'Kassir qaytim sanayapti': 'Кассир считает сдачу', 'Kassir pulni qabul qilyapti': 'Кассир принимает деньги', 'Naqd uchun yaxlitlandi': 'Округлено для наличных', 'Kassa hisobi savatga mos emas': 'Счёт кассы не совпал с корзиной', 'Mening roʻyxatimga qoʻshildi': 'Добавлено в мой список', 'Roʻyxatdan olib tashlandi': 'Убрано из списка',
  'Qadoq surati': 'Фото упаковки', 'Suratni qadoqqa joylash': 'Разместить фото на упаковке', 'Suratni surib joylang, kattaligini shu yerda oʻzgartiring': 'Сдвиньте фото, размер меняется здесь', 'Oʻzingiz olgan suratni qoʻying: qadoqning old tomoni toʻliq koʻrinsin. Surat faqat shu brauzerda saqlanadi.': 'Поставьте своё фото: лицевая сторона упаковки должна быть видна целиком. Фото хранится только в этом браузере.', 'Qadoqqa qoʻyish': 'Поставить на упаковку', 'Buyurtma': 'Заказ', 'Oʻzbekcha': 'Oʻzbekcha',
  // yangi imkoniyatlar
  'Ovoz bilan qidirish': 'Поиск голосом', 'Gapiring, eshityapman': 'Говорите, я слушаю', 'Masalan: «sut qayerda?»': 'Например: «где молоко?»', 'Ovoz brauzeringizning nutq xizmatida matnga aylantiriladi. Biz uni saqlamaymiz.': 'Речь распознаёт сервис вашего браузера. Мы её не сохраняем.', 'Bekor qilish': 'Отмена', 'Mikrofonga ruxsat berilmagan. Brauzer sozlamalaridan yoqing.': 'Нет доступа к микрофону. Включите его в настройках браузера.', 'Ovoz eshitilmadi, qaytadan urinib koʻring.': 'Ничего не слышно, попробуйте ещё раз.', 'Nutq xizmati ishlamadi. Internetni tekshiring yoki yozib qidiring.': 'Сервис распознавания не ответил. Проверьте интернет или введите запрос.', 'Bu til brauzeringizda tanilmaydi, yozib qidiring.': 'Браузер не распознаёт этот язык, введите запрос.', 'Qaytadan': 'Ещё раз',
  'Savatni yuborish': 'Отправить корзину', 'Telegramga': 'В Telegram', 'Boshqa ilova': 'Другое', 'Havolani nusxalash': 'Скопировать ссылку', 'Havola nusxalandi': 'Ссылка скопирована', 'Havolani ochgan odamda shu savat tayyor turadi.': 'У того, кто откроет ссылку, будет эта же корзина.', 'Sizga savat yuborildi': 'Вам прислали корзину', 'Savatimga qoʻshish': 'Добавить в мою корзину', 'Roʻyxat qilib, oʻzim yigʻaman': 'Соберу сам по списку', 'Kerak emas': 'Не нужно', 'Yuborilgan roʻyxat': 'Присланный список', 'Savat qoʻshildi': 'Корзина добавлена', 'Yuborilgan savat ochilmadi: havola notoʻgʻri.': 'Корзина не открылась: ссылка неверная.', 'RASTA doʻkonidagi savatim': 'Моя корзина в магазине RASTA',
  'Buyurtma berish': 'Оформить заказ', 'Ismingiz': 'Ваше имя', 'Telefon': 'Телефон', 'Manzil': 'Адрес', 'Izoh (ixtiyoriy)': 'Комментарий (необязательно)', 'Telegramda ochish': 'Открыть в Telegram', 'Telegram ochiladi, buyurtmani kimga yuborishni oʻzingiz tanlaysiz. RASTA buyurtma qabul qilmaydi va yetkazib bermaydi.': 'Откроется Telegram, и вы сами выберете, кому отправить заказ. RASTA не принимает заказы и не доставляет.', 'Telegram ochiladi, tayyor xabarni doʻkonga yuborasiz. Narxni doʻkon tasdiqlaydi.': 'Откроется Telegram с готовым сообщением для магазина. Цену подтверждает магазин.', 'Ism, telefon va manzil faqat shu qurilmada saqlanadi.': 'Имя, телефон и адрес хранятся только на этом устройстве.', 'Ismingizni yozing': 'Напишите имя', 'Telefon raqamini toʻliq yozing': 'Напишите номер полностью', 'Manzilni yozing': 'Напишите адрес',
  'Tarozi': 'Весы', 'TAROZI': 'ВЕСЫ', 'Tarozida tortish': 'Взвесить', 'Mahsulotni tanlang': 'Выберите товар', 'Bittasini olish': 'Убрать одну штуку', 'Yana qoʻyish': 'Положить ещё', 'Yorliq chiqarish': 'Напечатать этикетку', 'Taroziga qoʻying': 'Положите на весы', 'Taroziga boryapmiz': 'Идём к весам', 'Tarozi toʻldi': 'Весы заполнены', 'Savatga solindi': 'Добавлено в корзину', 'Vazni': 'Вес', '1 kg narxi': 'Цена за 1 кг', 'Tarozidan ketish': 'Отойти от весов',
  'Vaqtga qarshi oʻyin': 'Игра на время', 'Vaqtga qarshi': 'На время', 'Roʻyxatni 3 daqiqada yigʻing va byudjetdan oshmang. Qaysi biri arzonroq ekanini oʻzingiz toping.': 'Соберите список за 3 минуты и уложитесь в бюджет. Найдите сами, что дешевле.', 'Har guruhdan bitta mahsulot oling.': 'Возьмите по одному товару из каждой группы.', 'Mahsulot faqat rastadan olinadi, katalogdan emas.': 'Брать можно только с полки, не из каталога.', 'Savatingiz saqlanadi va oʻyindan keyin qaytadi.': 'Ваша корзина сохранится и вернётся после игры.', 'Boshlash': 'Начать', 'Hozir emas': 'Не сейчас', 'Oʻyinni tugatish': 'Закончить игру', 'Oʻyinda mahsulot rastadan olinadi. Yoʻlni koʻrsataman.': 'В игре товар берут с полки. Покажу дорогу.', 'Hammasi yigʻildi, lekin byudjetdan oshdi. Qimmatini arzoniga almashtiring.': 'Всё собрано, но бюджет превышен. Замените дорогое на дешёвое.', 'Uddaladingiz!': 'Получилось!', 'Vaqt tugadi': 'Время вышло', 'Yangi rekord!': 'Новый рекорд!', 'Yana oʻynash': 'Сыграть ещё', 'Doʻstni chaqirish': 'Позвать друга', 'Doʻkonga qaytish': 'Вернуться в магазин', 'Sarflandi': 'Потрачено', 'Vaqt': 'Время', 'Rekord': 'Рекорд', 'Yigʻildi': 'Собрано', 'Byudjet': 'Бюджет', 'Kassada emas, oʻyin tugagach toʻlaysiz': 'Касса доступна после игры',
  'Ilova qilib oʻrnatish': 'Установить как приложение', 'Oʻrnatildi': 'Установлено', 'Ulashish tugmasini, keyin «Bosh ekranga qoʻshish»ni bosing.': 'Нажмите «Поделиться», затем «На экран „Домой“».', 'Internet yoʻq, oxirgi saqlangan doʻkon ochildi': 'Нет интернета, открыта сохранённая версия',
};
// raqam va nom aralashgan matnlar: [naqsh, almashtirish]. Birinchi mosi ishlaydi.
export const RE = [
  [/^Mahsulotlar, (\d+) ta$/, 'Товары: $1'], [/^Skanerlandi: (\d+) \/ (\d+)$/, 'Отсканировано: $1 / $2'], [/^(\d+) dona × (.+), chegirma −(.+)$/, '$1 шт. × $2, скидка −$3'], [/^(.+ kg) × (.+), chegirma −(.+)$/, (m, a, b, c) => `${U(a)} × ${b}, скидка −${c}`], [/^(\d+) dona × (.+)$/, '$1 шт. × $2'], [/^([\d,]+) kg × (.+)$/, '$1 кг × $2'], [/^shu tomonda (\d+) xil$/, 'с этой стороны: $1'], [/^(\d+) xil mahsulot$/, 'Товаров: $1'],
  [/^Jami: (.+)$/, (m, a) => 'Итого: ' + U(a)], [/^shundan QQS 12%: (.+)$/, (m, a) => 'в т. ч. НДС 12%: ' + U(a)], [/^Naqd uchun yaxlitlandi: (.+)$/, (m, a) => 'Округлено для наличных: ' + U(a)], [/^Toʻlov: (.+)$/, (m, a) => 'Оплата: ' + U(a)], [/^Chek №(\S+)  (\S+ \S+)  (.+)$/, (m, a, b, c) => `Чек №${a}  ${b}  ${UI[c] || c.replace(/^(\d+)-kassa$/, 'Касса $1')}`], [/^(Tarkib qisqartirilgan, .+?oʻqing\.) (.+)$/, (m, a, b) => 'Состав сокращён: при аллергии прочитайте полный текст на упаковке. ' + (UI[b] || b)],
  [/^(.+): ([\d,]+ kg|\d+ dona) × (.+)$/, (m, a, b, c) => `${a}: ${U(b)} × ${c}`],
  [/^Muddati (\d+) kun, (\d+) kun qoldi\. Sana namuna partiya uchun\.$/, 'Срок $1 дн., осталось $2 дн. Дата для примерной партии.'],
  [/^Savat, (\d+) xil$/, 'Корзина, $1 поз.'], [/^Savatda: (.+)$/, (m, a) => 'В корзине: ' + U(a)], [/^Tejaldingiz: (.+)$/, (m, a) => 'Вы сэкономили: ' + U(a)],
  [/^Byudjetdan (.+) soʻm oshdi$/, 'Бюджет превышен на $1 сум'], [/^(.+) soʻm oshib ketdi$/, 'Превышение $1 сум'], [/^(.+) soʻm qoldi$/, 'Осталось $1 сум'],
  [/^(.+) savatga solindi$/, '$1: в корзине'], [/^(.+): yoʻl koʻrsatilyapti$/, '$1: показываю дорогу'], [/^(.+): hammasi savatda$/, '$1: всё в корзине'], [/^(.+) rastasiga borish$/, 'К полке: $1'], [/^(.+)\. Rastaga borish$/, (m, a) => U(a) + '. К полке'], [/^(.+) kamaytirish$/, '$1: меньше'], [/^(.+) savatga$/, '$1: в корзину'],
  [/^(\d+) mahsulot, (.+)$/, (m, a, b) => `Товаров: ${a}, ${U(b)}`], [/^(\d+) mahsulot$/, 'Товаров: $1'], [/^(.+?) - ?(\d+) xil$/, '$1 - $2'], [/^(\d+)-kassa$/, 'Касса $1'], [/^(\d+)-kassaga boryapmiz$/, 'Идём к кассе $1'], [/^Qoldi: (\d+)$/, 'Осталось: $1'], [/^Chegirma: (.+)$/, (m, a) => 'Скидка: ' + U(a)], [/^Qaytim: (.+)$/, (m, a) => 'Сдача: ' + U(a)], [/^Chek №(.+)$/, 'Чек №$1'], [/^Toʻlandi \((.+)\)$/, (m, a) => `Оплачено (${UI[a] || a})`],
  [/^Yuklandi: (.+) s\. (\d+) kadr\/s, (.+) sifat, (\d+) chizish chaqiruvi, (\d+) ming uchburchak$/, 'Загрузка: $1 с. $2 кадр/с, вызовов отрисовки: $4, треугольников: $5 тыс.'],
  [/^(.*), yaroqlilik (\d+) kun$/, (m, a, b) => `${U(a)}, срок ${b} дн.`],
  [/^Rekord: (.+)$/, 'Рекорд: $1'], [/^Doʻstingiz (.+) da uddalagan\. Oʻzib keta olasizmi\?$/, 'Друг справился за $1. Обгоните?'], [/^(\d+) \/ (\d+) yigʻildi$/, 'Собрано $1 / $2'], [/^(.+) tejaldi$/, (m, a) => 'Сэкономлено ' + U(a)],
  [/^[\d\s.,×=:/−+%-]*(soʻm|kg|dona|L|g|xil)( ?[/:].*)?$/, m => U(m)], [/^1 (kg|L|dona): .+$/, m => U(m)], [/^.+, 1 (kg|L|dona): .+ soʻm$/, m => U(m)], [/^.+ \/ (kg|L|dona)$/, m => U(m)], [/^(.+), (\d+) xil$/, '$1, товаров: $2'],
];
