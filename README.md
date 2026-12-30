# Nok: osmondan tushgan o‘yin

Jonli sayt: **https://nokdokon.github.io/** ([RU](https://nokdokon.github.io/?lang=ru), [EN](https://nokdokon.github.io/?lang=en))

Skrollga bog‘langan hikoyali bir sahifalik sayt: nok osmondan tushadi, Nyuton bog‘i, zavod va rastadan o‘tib, neon o‘yin avtomatiga yetadi. Avtomatdan nok yutib olinadi, har bir yutilgan nok o‘z wallpaperini ochadi. Portfolio namunasi: hech narsa sotilmaydi, hech qanday ma’lumot yuborilmaydi.

Framework va build bosqichisiz: oddiy HTML, CSS va JavaScript.

## Nimalar bor

- **Uch til:** o‘zbek, rus, ingliz. Tanlov brauzerda saqlanadi, `?lang=ru` bilan havola qilsa bo‘ladi
- **O‘yin avtomati:** uch bo‘lim, 11 xil nok, qattiq jism fizikasi, mayatnikli panja. Sichqoncha, klaviatura va barmoq bilan o‘ynaladi
- **Wallpaper:** yutilgan nok bilan kompyuter (2560×1440) va telefon (1170×2532) uchun JPEG brauzerning o‘zida chiziladi
- **Jonli fon:** `?wallpaper=anj` faqat osmon, qo‘llar va tanlangan nokni ko‘rsatadi (Lively Wallpaper kabi dasturlar uchun)
- **WebGL osmon:** qanot qoqadigan farishtalar, bosilganda tarqaladigan bulutlar, sahnalar o‘tishi
- [anime.js](https://animejs.com) 5.1.0 (MIT) bilan skroll timeline
- WebAudio bilan sintez qilingan ovoz (audio fayllarsiz)
- Desktop va mobil moslashuv, `prefers-reduced-motion` qo‘llab-quvvatlanadi

## Ishga tushirish

WebGL teksturalari `fetch` bilan yuklanadi, shuning uchun faylni to‘g‘ridan-to‘g‘ri ochmang, lokal server kerak:

```sh
python -m http.server 8765
```

So‘ng `http://localhost:8765` manzilini oching.

## Tuzilishi

```
index.html        sahifa belgilanishi
css/style.css     uslublar
js/i18n.js        uch tildagi matnlar va noklar ro‘yxati
js/app.js         sahifa mantig‘i: skroll, sahnalar, ovoz, yutuqlar
js/nok-fx.js      WebGL, zarrachalar, prujinalar
js/nok-game.js    fizika va o‘yin avtomati
js/nok-wall.js    wallpaper chizish va yuklab olish
assets/img/       rasmlar
assets/js/        anime.js
```
