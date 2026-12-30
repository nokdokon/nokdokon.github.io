/* Nok: yutilgan nokdan wallpaper chizadi va yuklab beradi */
(function () {
'use strict';
var X = window.NokText, IMG = {}, BASE = { sky: 'sky', hl: 'hand-left', hr: 'hand-right', c1: 'cloud-1', c2: 'cloud-2', c3: 'cloud-3', c4: 'cloud-4', c5: 'cloud-5' };
var SIZE = { pc: [2560, 1440], ph: [1170, 2532] };
function img(src) { return IMG[src] || (IMG[src] = new Promise(function (ok, no) { var m = new Image(); m.onload = function () { ok(m); }; m.onerror = function () { delete IMG[src]; no(new Error(src)); }; m.src = src; })); }
/* nokning y balandlikdagi yon chegarasi (d: -1 chap, 1 o‘ng), rasm bo‘yiga nisbatan */
function edge(p, y, d) { var c = p.c.slice().sort(function (a, b) { return a[1] - b[1]; }), best = null, i, k; for (i = 0; i < c.length; i++) for (k = 0; k <= 8; k++) { var a = c[i], b = c[Math.min(i + 1, c.length - 1)], q = k / 8, x = a[0] + (b[0] - a[0]) * q, cy = a[1] + (b[1] - a[1]) * q, r = a[2] + (b[2] - a[2]) * q, z = r * r - (y - cy) * (y - cy); if (z > 0) { x += d * Math.sqrt(z); if (best === null || x * d > best * d) best = x; } } return best === null ? 0 : best; }
/* nokni ikki qo‘l orasiga joylash: s bo‘yi, x va y markazi, L va R qo‘llar siljishi (ph birligida) */
function fit(p) {
  var v = X.pears[0], s = Math.max(.8, Math.min(1.14, .266 / p.c[0][2]));
  var y = .433 - (p.c[0][1] + p.c[0][2]) * s, x = -p.c[0][0] * s;
  var L = x + s * edge(p, (.2 - y) / s, -1) - edge(v, .2, -1), R = x + s * edge(p, (-.1 - y) / s, 1) - edge(v, -.1, 1);
  return { s: s, x: x, y: y, w: s * p.w / p.h, L: L, R: R, C: (p.c.length > 1 ? [p.c[0], [0, 1, 2].map(function (i) { return (p.c[1][i] + p.c[2][i]) / 2; })] : [p.c[0]]).map(function (c) { return [x + c[0] * s, y + c[1] * s, c[2] * s + .006]; }) };
}
function paint(g, W, H, p, m) {
  var ph = Math.min(H * .62, W * 1.18), k = Math.max(.5, Math.min(1, W / (1.5 * ph))), f = fit(p), cx = W / 2, cy = H * (W > H ? .455 : .45), u = Math.max(W, H * .74), b = p.bg, i;
  g.save(); g.imageSmoothingQuality = 'high';
  /* osmon */
  var z = Math.max(W / m.sky.width, H / m.sky.height) * 1.12, sw = m.sky.width * z, sh = m.sky.height * z; g.drawImage(m.sky, cx - sw * .5, Math.min(0, Math.max(H - sh, H * .5 - sh * .53)), sw, sh);
  g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(' + b + ',.62)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  function glow(r, st, op) { var a = g.createRadialGradient(cx, cy, 0, cx, cy, r); st.forEach(function (s) { a.addColorStop(s[0], s[1]); }); g.globalCompositeOperation = op; g.fillStyle = a; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  glow(ph * k * 1.05, [[0, 'rgba(255,242,205,.92)'], [.42, 'rgba(255,226,160,.55)'], [1, 'rgba(255,220,150,0)']], 'screen'); glow(ph * k * .80, [[0, 'rgba(' + b + ',0)'], [.62, 'rgba(' + b + ',.0)'], [.8, 'rgba(' + b + ',.30)'], [1, 'rgba(' + b + ',0)']], 'screen');
  g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'screen'; for (i = 0; i < 26; i++) { var a = i * 2.399 + b[0], w = .010 + .028 * Math.abs(Math.sin(i * 7.7 + b[1])), r = ph * k * (1 + .7 * Math.abs(Math.sin(i * 3.1))), q = g.createRadialGradient(0, 0, ph * k * .3, 0, 0, r); q.addColorStop(0, 'rgba(255,238,190,.20)'); q.addColorStop(1, 'rgba(255,238,190,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * r, Math.sin(a - w) * r); g.lineTo(Math.cos(a + w) * r, Math.sin(a + w) * r); g.fill(); } g.restore();
  function pic(n, x, y, w, o, up) { var h = w * m[n].height / m[n].width; g.save(); g.globalAlpha = o; g.translate(x, y); if (up) g.scale(1, -1); g.drawImage(m[n], 0, up ? -h : 0, w, h); g.restore(); }
  pic('c3', cx - u * .62, H * .60, u * .5, .8); pic('c4', cx + u * .16, H * .58, u * .46, .85);
  /* qo‘llar va nok */
  g.save(); g.translate(cx, cy); g.scale(k, k);
  function hand(n, c, x, y, cxo, cyo, cw) { var hw = 1.636 * ph; g.drawImage(m[n], x * ph, y * ph, hw, hw * m[n].height / m[n].width); g.drawImage(m[c], x * ph + cxo * hw, y * ph + cyo * hw * m[n].height / m[n].width, cw * hw, cw * hw * m[c].height / m[c].width); }
  hand('hl', 'c5', -1.924 + .098 + f.L, .0758, -.24, .38, .52); hand('hr', 'c4', .227 - .088 + f.R, -.894, .68, -.04, .58);
  g.shadowColor = 'rgba(40,18,6,.45)'; g.shadowBlur = ph * k * .07; g.shadowOffsetY = ph * k * .02; g.drawImage(m.pear, (f.x - f.w / 2) * ph, (f.y - f.s / 2) * ph, f.w * ph, f.s * ph); g.restore();
  /* pastki bulutlar */
  pic('c1', cx - u * .66, H - u * .235, u * .74, 1); pic('c2', cx + u * .02, H - u * .30, u * .72, 1); pic('c4', cx - u * .30, H - u * .15, u * .62, 1);
  if (p.id === 'olt') { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#FFF3B8'; for (i = 0; i < 46; i++) { var an = i * 2.4, rd = ph * k * (.28 + .5 * ((i * .618) % 1)), sx = cx + Math.cos(an) * rd, sy = cy + Math.sin(an) * rd * .95, zz = W * .001 * (2 + 5 * ((i * .37) % 1)) + 1; g.globalAlpha = .55 + .45 * Math.sin(i); g.beginPath(); [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (j) { var rr = j % 2 ? zz * .3 : zz * 1.7; g.lineTo(sx + Math.cos(j * Math.PI / 4) * rr, sy + Math.sin(j * Math.PI / 4) * rr); }); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  var vg = g.createRadialGradient(cx, H * .46, Math.min(W, H) * .4, cx, H * .5, Math.hypot(W, H) * .56); vg.addColorStop(0, 'rgba(24,12,8,0)'); vg.addColorStop(1, 'rgba(24,12,8,.38)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
}
function all(p) { var k = Object.keys(BASE); return Promise.all(k.map(function (n) { return img('assets/img/' + BASE[n] + '.webp'); }).concat(img(p.src))).then(function (r) { var m = { pear: r[k.length] }; k.forEach(function (n, i) { m[n] = r[i]; }); return m; }); }
function make(p, kind) { return all(p).then(function (m) { var c = document.createElement('canvas'), s = SIZE[kind]; c.width = s[0]; c.height = s[1]; paint(c.getContext('2d'), s[0], s[1], p, m); return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error('blob')); }, 'image/jpeg', .93); }); }); }

/* ---------- oyna ---------- */
function Wall(el, o) {
  var me = this; this.el = el; this.o = o; this.p = X.pears[0]; this.kind = window.innerWidth < 760 ? 'ph' : 'pc'; this.cv = el.querySelector('canvas'); this.job = 0;
  el.addEventListener('click', function (e) {
    if (e.target === el) return el.close(); var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.pear) { if (t.getAttribute('aria-disabled') === 'true') { me.note(X.t('wLocked')); o.no(); return; } me.p = X.pears.filter(function (p) { return p.id === t.dataset.pear; })[0]; me.show(); o.tick(); }
    else if (t.dataset.size) { me.kind = t.dataset.size; me.show(); o.tick(); } else if (t.dataset.w === 'save') me.save(); else if (t.dataset.w === 'copy') me.copy(); else if (t.dataset.w === 'close') el.close();
  });
}
Wall.prototype.has = function (p) { return p === X.pears[0] || !!this.o.won()[p.id]; };
Wall.prototype.open = function (id) { var me = this, won = this.o.won(), p = X.pears.filter(function (q) { return q.id === id; })[0]; if (p && this.has(p)) this.p = p; else if (!this.has(this.p)) this.p = X.pears[0]; this.note(''); this.show(); if (!this.el.open) { if (this.el.showModal) this.el.showModal(); else this.el.setAttribute('open', ''); } return me && won; };
Wall.prototype.note = function (s) { this.el.querySelector('[data-w=note]').textContent = s; };
Wall.prototype.link = function () { return location.origin + location.pathname.replace(/index\.html$/, '') + '?wallpaper=' + this.p.id; };
Wall.prototype.show = function () {
  var me = this, list = this.el.querySelector('[data-w=list]'), job = ++this.job; 
  if (!list.children.length) X.pears.forEach(function (p) { var b = document.createElement('button'), m = document.createElement('img'), s = document.createElement('span'); b.type = 'button'; b.dataset.pear = p.id; m.src = p.src; m.alt = ''; b.append(m, s); list.append(b); });
  [].forEach.call(list.children, function (b, i) { var p = X.pears[i], ok = me.has(p); b.setAttribute('aria-disabled', String(!ok)); b.setAttribute('aria-pressed', String(p === me.p)); b.lastChild.textContent = X.name(p); b.title = ok ? '' : X.t('lockTip'); });
  this.el.querySelectorAll('[data-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.size === me.kind)); });
  this.el.querySelector('[data-w=url]').textContent = this.link().replace(/^https?:\/\//, ''); this.el.querySelector('[data-w=name]').textContent = X.name(this.p); this.el.setAttribute('data-kind', this.kind);
  all(this.p).then(function (m) { if (job !== me.job) return; var s = SIZE[me.kind], k = me.kind === 'pc' ? .4 : .32; me.cv.width = s[0] * k; me.cv.height = s[1] * k; paint(me.cv.getContext('2d'), me.cv.width, me.cv.height, me.p, m); }, function () { me.note(X.t('wFail')); });
};
Wall.prototype.save = function () {
  var me = this, b = this.el.querySelector('[data-w=save]'), p = this.p, kind = this.kind; if (b.disabled) return; b.disabled = true; this.note(X.t('wBusy'));
  /* yozuv ekranga chiqib ulgurishi uchun bir oz kutamiz */
  setTimeout(function () { make(p, kind).then(function (blob) { var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = 'nok-' + p.img + '-' + SIZE[kind].join('x') + '.jpg'; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000); me.note(X.t('wDone')); me.o.done(); }, function () { me.note(X.t('wFail')); }).then(function () { b.disabled = false; }); }, 60);
};
Wall.prototype.copy = function () { var me = this, u = this.link(), ok = function () { me.note(X.t('wCopied')); }; function old() { var i = document.createElement('textarea'); i.value = u; me.el.append(i); i.select(); try { document.execCommand('copy'); ok(); } catch (e) { me.note(u); } i.remove(); } if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, old); else old(); };
window.NokWall = Wall; Wall.fit = fit; Wall.paint = paint; Wall.make = make; Wall.all = all;
})();
