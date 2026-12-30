# Nok: onlayn do‘kon

Skrollga bog‘langan hikoyali bir sahifalik do‘kon: nok osmondan tushadi, Nyuton bog‘i, zavod va rastadan o‘tib, savatga tushadi. Portfolio namunasi: buyurtma hech qayerga yuborilmaydi.

Framework va build bosqichisiz: oddiy HTML, CSS va JavaScript.

## Nimalar bor

- WebGL effektlar: osmon, nurlar, suv to‘lqini, sahnalar o‘tishi (`js/nok-fx.js`)
- [anime.js](https://animejs.com) 5.1.0 (MIT) bilan skroll timeline
- Prujina fizikasi: nokni ushlab tortish, savatdagi noklar uyumi
- WebAudio bilan sintez qilingan ovoz (audio fayllarsiz)
- Savat va namuna buyurtma formasi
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
js/app.js         sahifa mantig‘i: skroll, fizika, ovoz, savat
js/nok-fx.js      WebGL, zarrachalar, prujinalar
assets/img/       rasmlar
assets/js/        anime.js
```
