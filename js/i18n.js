/* Nok: matnlar (uz, ru, en) va nok navlari */
(function () {
'use strict';
var T = {
uz: {
  title: 'Nok: osmondan tushgan o‘yin',
  desc: 'Nok osmondan tushadi, Nyuton bog‘i va zavoddan o‘tib, neon avtomatga kiradi. Uni panja bilan yutib oling va wallpaper qilib yuklab oling.',
  page: 'Nok sahifasi', lang: 'Til',
  navKinds: 'Navlar', navGame: 'O‘yin', navPrizes: 'Yutuqlar', soundOff: 'Ovozni yoqish', soundOn: 'Ovoz yoniq', logo: 'Nok, sahifa boshiga',
  h1a: 'Osmondan', h1b: 'tushgan', h1c: 'nok',
  lead: 'Pastga aylantiring: nok bulutlardan, Nyuton bog‘idan va zavoddan o‘tib, o‘yin avtomatiga tushadi.',
  play: 'O‘ynash',
  capA: 'Shoxidan uzildi.', capB: 'Bulut ham ushlab qololmadi.', capC1: 'Har bir nok qo‘lda teriladi', capC2: 'Ezilgan nok tez buziladi, shuning uchun shoshilmaymiz.',
  cap0: 'Qolganini tortishish kuchi qildi', cap1: 'Kimdir egilib, ko‘tarib oldi', cap2: 'Zavodda navbat kutdi', cap3: 'Ishchi eng yaxshisini tanladi', cap4: 'Rastada joyini topdi',
  inside: 'Ichida nima bor?',
  l0: 'Bandi', l0t: 'Atrofini sekin bosing: yumshoq bo‘lsa, nok pishgan.',
  l1: 'Po‘sti', l1t: 'Hidi shu yerda. Yuving, lekin archmang.',
  l2: 'Eti', l2t: 'Nok ichidan pisha boshlaydi, sharbati ham shu yerda.',
  l3: 'O‘zagi', l3t: 'Atrofidagi mayda toshsimon hujayralar tishda qumdek g‘ichirlaydi.',
  l4: 'Urug‘i', l4t: 'O‘ntagacha bo‘ladi. Achchiq, yemang.',
  win1: 'Yutib olish', win2: 'avtomatda bor', won: 'Yutilgan', kinds: 'Nok navlari',
  gTitle: 'Nokni ovlang', gLead: 'Panjani nok ustiga to‘g‘rilang va tushiring. Qaysi navni yutsangiz, o‘sha nok bilan wallpaper olasiz.',
  gMouse: 'Sichqonchani suring, bosib tushiring. Klaviaturada: ← → va bo‘sh joy tugmasi.', gTouch: 'Oynada barmog‘ingizni yon tomonga suring, keyin «Tushirish»ni bosing.',
  gLeft: 'Chapga', gRight: 'O‘ngga', gDrop: 'Tushirish', gSign: 'NOK OVI', gTries: 'Urinish', gWins: 'Yutuq', gSticker: 'yutib ol',
  sIdle: 'Panja tayyor. Nokni tanlang.', sDrop: 'Panja tushyapti…', sHold: 'Ushladi! Endi sirg‘alib ketmasin…', sSlip: 'Sirg‘alib ketdi. Yana bir marta!', sMiss: 'Bo‘sh chiqdi. Nokning o‘rtasiga to‘g‘rilang.', sWin: 'Yutdingiz', sAim: 'Mana shu nokni oling',
  mWin: 'Yutdingiz!', mGold: 'Oltin nok!', mText: 'Bu nok endi sizniki. Uning wallpaperini yuklab oling.', mGoldText: 'Eng kam uchraydigan nok. Uning wallpaperi ham sizniki.', mWall: 'Wallpaper olish', mAgain: 'Yana o‘ynash',
  pTitle: 'Yutuqlaringiz', pEmpty: 'Hozircha bo‘sh. Avtomatdan nok yuting, u shu yerga tushadi.', pCount: '{b} navdan {a} tasi yig‘ildi', pReset: 'Boshidan boshlash', pWall: 'Wallpaper',
  end: 'Qo‘l cho‘zing', endWall: 'Wallpaper yuklab olish', endTop: 'Osmonga qaytish',
  wTitle: 'Wallpaper', wPear: 'Nokni tanlang', wSize: 'O‘lchami', wPc: 'Kompyuter', wPhone: 'Telefon', wLocked: 'Qulflangan noklarni avtomatdan yutib oling.', wSave: 'Yuklab olish', wBusy: 'Tayyorlanyapti…', wDone: 'Yuklandi', wFail: 'Rasm tayyor bo‘lmadi. Yana urinib ko‘ring.',
  wLive: 'Jonli fon', wLiveText: 'Kompyuterda fon qimirlab turishi uchun shu havolani Lively Wallpaper dasturiga qo‘ying.', wCopy: 'Havolani nusxalash', wCopied: 'Nusxalandi', close: 'Yopish', lockTip: 'Avval yutib oling',
  tPull: 'Ushlab torting', tUp: 'Tepaga', tGame: 'O‘yinga', tTake: 'Oling', tDrop: 'Bosing: tushiradi', ground: 'yer', m: 'm',
  aSky: 'Moyli bo‘yoqdagi osmon: bulutlar va qanot qoqayotgan farishtalar', aNewton: 'Nok daraxti ostida kitob o‘qiyotgan Isaak Nyuton', aFactory: 'Eski meva zavodi zali', aStall: 'Yo‘l-yo‘l ayvonli meva rastasi', aWorker: 'Kepkali zavod ishchisi', aPear: 'Tilla rang nok', aHands: 'Ikki qo‘l orasidagi nok', aGame: 'Neon chiroqli uchta nok avtomati. Panjani o‘ng va chapga suring, keyin tushiring.', aPrev: 'Wallpaper ko‘rinishi'
},
ru: {
  title: 'Nok: груша, упавшая с неба',
  desc: 'Груша падает с неба, пролетает сад Ньютона и завод и попадает в неоновый автомат. Поймайте её и скачайте обои.',
  page: 'Страница Nok', lang: 'Язык',
  navKinds: 'Сорта', navGame: 'Игра', navPrizes: 'Призы', soundOff: 'Включить звук', soundOn: 'Звук включён', logo: 'Nok, в начало страницы',
  h1a: 'Груша,', h1b: 'упавшая', h1c: 'с неба',
  lead: 'Листайте вниз: груша пролетит облака, сад Ньютона и завод и попадёт в игровой автомат.',
  play: 'Играть',
  capA: 'Сорвалась с ветки.', capB: 'Даже облако не удержало.', capC1: 'Каждую грушу снимают руками', capC2: 'Помятая груша быстро портится, поэтому мы не спешим.',
  cap0: 'Остальное сделало притяжение', cap1: 'Кто-то нагнулся и поднял', cap2: 'На заводе ждала очереди', cap3: 'Рабочий выбрал лучшую', cap4: 'Нашла место на прилавке',
  inside: 'Что внутри?',
  l0: 'Черешок', l0t: 'Слегка нажмите рядом: мягко, значит груша спелая.',
  l1: 'Кожица', l1t: 'Весь аромат здесь. Мойте, но не чистите.',
  l2: 'Мякоть', l2t: 'Груша зреет изнутри, и сок начинается здесь же.',
  l3: 'Сердцевина', l3t: 'Вокруг неё каменистые клетки, они хрустят на зубах как песок.',
  l4: 'Семечки', l4t: 'Их бывает до десяти. Горькие, не ешьте.',
  win1: 'Выиграть', win2: 'есть в автомате', won: 'Выиграно', kinds: 'Сорта груш',
  gTitle: 'Поймайте грушу', gLead: 'Наведите клешню на грушу и опустите. Какой сорт выиграете, с такой грушей и получите обои.',
  gMouse: 'Ведите мышью, нажмите, чтобы опустить. С клавиатуры: ← → и пробел.', gTouch: 'Ведите пальцем по стеклу в сторону, затем нажмите «Опустить».',
  gLeft: 'Влево', gRight: 'Вправо', gDrop: 'Опустить', gSign: 'ЛОВИ ГРУШУ', gTries: 'Попытки', gWins: 'Призы', gSticker: 'выиграй',
  sIdle: 'Клешня готова. Выбирайте грушу.', sDrop: 'Клешня опускается…', sHold: 'Есть! Только бы не выскользнула…', sSlip: 'Выскользнула. Ещё разок!', sMiss: 'Пусто. Цельтесь в середину груши.', sWin: 'Вы выиграли', sAim: 'Берите вот эту грушу',
  mWin: 'Вы выиграли!', mGold: 'Золотая груша!', mText: 'Эта груша теперь ваша. Скачайте с ней обои.', mGoldText: 'Самая редкая груша. Обои с ней тоже ваши.', mWall: 'Получить обои', mAgain: 'Играть ещё',
  pTitle: 'Ваши призы', pEmpty: 'Пока пусто. Выиграйте грушу в автомате, и она упадёт сюда.', pCount: 'Собрано сортов: {a} из {b}', pReset: 'Начать заново', pWall: 'Обои',
  end: 'Протяните руку', endWall: 'Скачать обои', endTop: 'Вернуться на небо',
  wTitle: 'Обои', wPear: 'Выберите грушу', wSize: 'Размер', wPc: 'Компьютер', wPhone: 'Телефон', wLocked: 'Груши под замком можно выиграть в автомате.', wSave: 'Скачать', wBusy: 'Готовим…', wDone: 'Скачано', wFail: 'Не удалось создать картинку. Попробуйте ещё раз.',
  wLive: 'Живые обои', wLiveText: 'Чтобы фон двигался на компьютере, вставьте эту ссылку в программу Lively Wallpaper.', wCopy: 'Скопировать ссылку', wCopied: 'Скопировано', close: 'Закрыть', lockTip: 'Сначала выиграйте',
  tPull: 'Возьмите и потяните', tUp: 'Наверх', tGame: 'К игре', tTake: 'Берите', tDrop: 'Нажмите, чтобы опустить', ground: 'земля', m: 'м',
  aSky: 'Небо масляными красками: облака и ангелы, взмахивающие крыльями', aNewton: 'Исаак Ньютон читает книгу под грушевым деревом', aFactory: 'Зал старого фруктового завода', aStall: 'Фруктовый прилавок под полосатым навесом', aWorker: 'Рабочий завода в кепке', aPear: 'Золотистая груша', aHands: 'Груша между двумя руками', aGame: 'Три автомата с грушами в неоновом свете. Двигайте клешню влево и вправо, затем опустите.', aPrev: 'Предпросмотр обоев'
},
en: {
  title: 'Nok: the pear that fell from the sky',
  desc: 'A pear falls from the sky, passes Newton’s garden and a factory, and lands in a neon claw machine. Catch it and download it as a wallpaper.',
  page: 'Nok page', lang: 'Language',
  navKinds: 'Varieties', navGame: 'Game', navPrizes: 'Prizes', soundOff: 'Turn sound on', soundOn: 'Sound is on', logo: 'Nok, back to the top',
  h1a: 'The pear', h1b: 'that fell', h1c: 'from the sky',
  lead: 'Scroll down: the pear drops through the clouds, Newton’s garden and a factory, straight into a claw machine.',
  play: 'Play',
  capA: 'It let go of the branch.', capB: 'Not even a cloud could hold it.', capC1: 'Every pear is picked by hand', capC2: 'A bruised pear spoils fast, so we take our time.',
  cap0: 'Gravity did the rest', cap1: 'Someone bent down and picked it up', cap2: 'It waited its turn at the factory', cap3: 'The worker chose the best one', cap4: 'It found its place on the stall',
  inside: 'What’s inside?',
  l0: 'Stem', l0t: 'Press gently beside it. If it gives, the pear is ripe.',
  l1: 'Skin', l1t: 'This is where the scent lives. Wash it, don’t peel it.',
  l2: 'Flesh', l2t: 'A pear ripens from the inside out, and so does its juice.',
  l3: 'Core', l3t: 'Tiny stone cells around it crunch like sand between your teeth.',
  l4: 'Seeds', l4t: 'Up to ten of them. Bitter, so leave them.',
  win1: 'Win it', win2: 'in the machine', won: 'Won', kinds: 'Pear varieties',
  gTitle: 'Catch a pear', gLead: 'Line the claw up over a pear and drop it. Whichever variety you win, you get a wallpaper with that pear.',
  gMouse: 'Move the mouse, click to drop. On the keyboard: ← → and Space.', gTouch: 'Slide your finger sideways across the glass, then tap Drop.',
  gLeft: 'Left', gRight: 'Right', gDrop: 'Drop', gSign: 'PEAR GRAB', gTries: 'Tries', gWins: 'Wins', gSticker: 'win me',
  sIdle: 'The claw is ready. Pick a pear.', sDrop: 'Going down…', sHold: 'Got it! Now don’t let it slip…', sSlip: 'It slipped. One more go!', sMiss: 'Empty. Aim for the middle of the pear.', sWin: 'You won', sAim: 'Go for this one',
  mWin: 'You won!', mGold: 'The golden pear!', mText: 'This pear is yours now. Download its wallpaper.', mGoldText: 'The rarest pear of all. Its wallpaper is yours too.', mWall: 'Get the wallpaper', mAgain: 'Play again',
  pTitle: 'Your prizes', pEmpty: 'Nothing here yet. Win a pear in the machine and it will drop in here.', pCount: '{a} of {b} varieties collected', pReset: 'Start over', pWall: 'Wallpaper',
  end: 'Reach out', endWall: 'Download wallpaper', endTop: 'Back to the sky',
  wTitle: 'Wallpaper', wPear: 'Choose a pear', wSize: 'Size', wPc: 'Computer', wPhone: 'Phone', wLocked: 'Win the locked pears in the machine.', wSave: 'Download', wBusy: 'Painting…', wDone: 'Downloaded', wFail: 'The picture could not be made. Please try again.',
  wLive: 'Live wallpaper', wLiveText: 'For a moving background on your computer, paste this link into the Lively Wallpaper app.', wCopy: 'Copy link', wCopied: 'Copied', close: 'Close', lockTip: 'Win it first',
  tPull: 'Grab and pull', tUp: 'To the top', tGame: 'To the game', tTake: 'Take it', tDrop: 'Click to drop', ground: 'ground', m: 'm',
  aSky: 'An oil-painted sky with clouds and angels beating their wings', aNewton: 'Isaac Newton reading under a pear tree', aFactory: 'The hall of an old fruit factory', aStall: 'A fruit stall under a striped awning', aWorker: 'A factory worker in a flat cap', aPear: 'A golden pear', aHands: 'A pear between two hands', aGame: 'Three neon claw machines full of pears. Move the claw left and right, then drop it.', aPrev: 'Wallpaper preview'
}
};
/* c: to‘qnashuv doiralari [x, y, r], rasm balandligiga nisbatan; gh: avtomatdagi bo‘yi; shop: skrolldagi sahifa */
var P = [
  { id: 'vil', img: 'vilyams', w: 736, h: 1056, gh: 118, c: [[-.012, .167, .266], [-.022, -.17, .108], [-.006, -.02, .18]], bg: [31, 78, 134], fg: '#FFF3D6', sh: 86, shop: 1,
    n: ['Vilyams', 'Вильямс', 'Williams'], t: ['Sharbati iyakdan oqadigan nok. Sarg‘aygan kuni yeng, ertaga kech bo‘ladi.', 'Груша, сок которой течёт по подбородку. Ешьте в тот день, когда пожелтела: завтра будет поздно.', 'The pear that runs down your chin. Eat it the day it turns yellow, tomorrow is too late.'] },
  { id: 'orm', img: 'ormon', w: 683, h: 1000, gh: 110, c: [[-.001, .193, .301], [-.022, -.208, .114], [-.001, -.028, .203]], bg: [143, 183, 201], fg: '#14243A', sh: 80, shop: 1,
    n: ['O‘rmon go‘zali', 'Лесная красавица', 'Forest Beauty'], t: ['Quyosh tekkan yuzi qizaradi. Nordon-shirin, pishgach uzoq turmaydi.', 'Краснеет тот бок, что смотрел на солнце. Кисло-сладкая, спелая долго не лежит.', 'It blushes on the side that saw the sun. Sweet and tart, and it won’t wait once ripe.'] },
  { id: 'kon', img: 'konferensiya', w: 412, h: 1000, gh: 126, c: [[.001, .284, .203], [.008, -.249, .069], [.015, .002, .125]], bg: [226, 169, 59], fg: '#14243A', sh: 86, shop: 1,
    n: ['Konferensiya', 'Конференция', 'Conference'], t: ['Po‘sti dag‘al, eti mayin. Qattiqligidayoq shirin, yo‘lga olish uchun qulay.', 'Кожица грубая, мякоть нежная. Сладкая даже твёрдой, поэтому удобна в дорогу.', 'Rough skin, soft flesh. Sweet even while firm, so it travels well.'] },
  { id: 'aba', img: 'abate', w: 352, h: 1000, gh: 132, c: [[-.002, .298, .173], [-.038, -.299, .063], [-.019, -.013, .102]], bg: [142, 47, 34], fg: '#FFF3D6', sh: 90, shop: 1,
    n: ['Abate Fetel', 'Аббат Фетель', 'Abate Fetel'], t: ['Bo‘yni uzun, hidi asalga yaqin. Pishloq yoniga tilib qo‘ying.', 'Длинная шейка и медовый аромат. Нарежьте к сыру.', 'A long neck and a scent close to honey. Slice it next to cheese.'] },
  { id: 'kom', img: 'komis', w: 793, h: 946, gh: 98, c: [[-.001, .147, .347], [-.038, -.197, .121], [-.001, -.051, .239]], bg: [231, 156, 124], fg: '#14243A', sh: 76, shop: 1,
    n: ['Komis', 'Комис', 'Comice'], t: ['Sariyog‘dek eriydi. Yarmini kesib, qoshiq bilan yesa ham bo‘ladi.', 'Тает как масло. Можно разрезать пополам и есть ложкой.', 'It melts like butter. Cut it in half and eat it with a spoon.'] },
  { id: 'anj', img: 'anju', w: 736, h: 1056, gh: 114, c: [[-.012, .167, .266], [-.022, -.17, .108], [-.006, -.02, .18]], bg: [86, 128, 58], n: ['Yashil Anju', 'Зелёная Анжу', 'Green Anjou'] },
  { id: 'qiz', img: 'qizil', w: 736, h: 1056, gh: 114, c: [[-.012, .167, .266], [-.022, -.17, .108], [-.006, -.02, .18]], bg: [156, 40, 44], n: ['Qizil Vilyams', 'Красный Вильямс', 'Red Williams'] },
  { id: 'bos', img: 'bosk', w: 412, h: 1000, gh: 124, c: [[.001, .284, .203], [.008, -.249, .069], [.015, .002, .125]], bg: [150, 92, 60], n: ['Bosk', 'Боск', 'Bosc'] },
  { id: 'nas', img: 'nashvati', w: 620, h: 750, gh: 88, c: [[0, .115, .37]], bg: [196, 150, 76], n: ['Nashvati', 'Нэши', 'Nashi'] },
  { id: 'for', img: 'forel', w: 573, h: 1000, gh: 104, c: [[-.001, .22, .274], [-.015, -.229, .092], [-.001, -.025, .175]], bg: [140, 44, 70], n: ['Forel', 'Форель', 'Forelle'] },
  { id: 'olt', img: 'oltin', w: 736, h: 1056, gh: 118, c: [[-.012, .167, .266], [-.022, -.17, .108], [-.006, -.02, .18]], bg: [214, 160, 40], n: ['Oltin nok', 'Золотая груша', 'Golden pear'] }
];
P.forEach(function (p) { p.src = 'assets/img/pear-' + p.img + '.webp'; });
var L = ['uz', 'ru', 'en'], store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
var ask = (/[?&]lang=(uz|ru|en)\b/.exec(location.search) || [])[1], saved = store.get('nok-lang'), nav = (navigator.languages || [navigator.language || '']).map(function (s) { return String(s).slice(0, 2); }).filter(function (s) { return L.indexOf(s) >= 0; })[0];
window.NokText = {
  langs: L, pears: P, store: store, lang: ask || (L.indexOf(saved) >= 0 ? saved : nav || 'uz'),
  t: function (k, v) { var s = T[this.lang][k]; if (s == null) s = T.uz[k] || k; if (v) for (var n in v) s = s.replace('{' + n + '}', v[n]); return s; },
  name: function (p) { return p.n[L.indexOf(this.lang)]; },
  text: function (p) { return p.t ? p.t[L.indexOf(this.lang)] : ''; },
  /* data-i18n, data-i18n-alt, data-i18n-label, data-i18n-tip */
  apply: function (root) {
    var me = this; document.documentElement.lang = this.lang; document.title = this.t('title'); var d = document.querySelector('meta[name=description]'); if (d) d.content = this.t('desc');
    root.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = me.t(n.getAttribute('data-i18n')); });
    [['alt', 'alt'], ['label', 'aria-label'], ['tip', 'data-tip']].forEach(function (a) { root.querySelectorAll('[data-i18n-' + a[0] + ']').forEach(function (n) { n.setAttribute(a[1], me.t(n.getAttribute('data-i18n-' + a[0]))); }); });
  }
};
})();
