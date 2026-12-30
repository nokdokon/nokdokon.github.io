/* Nok: qattiq jism fizikasi (NokWorld) va neon avtomat (NokGame) */
(function () {
'use strict';
var TAU = Math.PI * 2;
function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(a) { return a[Math.random() * a.length | 0]; }
function io(q) { q = cl(q, 0, 1); return q * q * (3 - 2 * q); }

/* ---------- fizika: har bir nok uchta doiradan yig‘ilgan jism ---------- */
/* o: {x0, x1, fl: pol, g, hole: [a, b] polsiz joy, post: {x, y, r} to‘siq, gate: shu chiziqdan chapga faqat pass belgili jism o‘tadi, hit(kuch)} */
function World(o) { this.B = []; this.o = o; this.g = o.g || 1900; this.pin = null; this.push = null; this.still = 0; this.asleep = false; }
World.body = function (p, h, x, y, a) {
  var m = 0, cx = 0, cy = 0, I = 0, R = 0;
  var c = p.c.map(function (q) { var k = q[2] * h; m += k * k; cx += q[0] * h * k * k; cy += q[1] * h * k * k; return [q[0] * h, q[1] * h, k]; });
  cx /= m; cy /= m;
  c = c.map(function (q) { var dx = q[0] - cx, dy = q[1] - cy, k = q[2] * q[2]; I += k * (k / 2 + dx * dx + dy * dy); R = Math.max(R, Math.hypot(dx, dy) + q[2]); return [dx, dy, q[2]]; });
  return { p: p, h: h, x: x, y: y, a: a || 0, vx: 0, vy: 0, w: 0, im: 1 / m, ii: 1 / I, c: c, W: c.map(function (q) { return [0, 0, q[2]]; }), ox: cx, oy: cy, R: R };
};
World.prototype.add = function (b) { this.B.push(b); this.wake(); return b; };
World.prototype.drop = function (b) { var i = this.B.indexOf(b); if (i >= 0) this.B.splice(i, 1); if (this.pin && this.pin.b === b) this.pin = null; this.wake(); };
World.prototype.wake = function () { this.still = 0; this.asleep = false; };
function place(b) { var c = Math.cos(b.a), s = Math.sin(b.a); for (var i = 0; i < b.c.length; i++) { var q = b.c[i], w = b.W[i]; w[0] = b.x + q[0] * c - q[1] * s; w[1] = b.y + q[0] * s + q[1] * c; } }
/* n: b dan a ga; px, py: tegish nuqtasi */
function touch(C, a, b, nx, ny, px, py, o) {
  var ax = px - a.x, ay = py - a.y, ra = ax * ny - ay * nx, ta = ax * nx + ay * ny, bx = 0, by = 0, rb = 0, tb = 0, im = a.im, vx = a.vx - a.w * ay, vy = a.vy + a.w * ax;
  if (b) { bx = px - b.x; by = py - b.y; rb = bx * ny - by * nx; tb = bx * nx + by * ny; im += b.im; vx -= b.vx - b.w * by; vy -= b.vy + b.w * bx; }
  var vn = vx * nx + vy * ny;
  C.push({ a: a, b: b, nx: nx, ny: ny, ax: ax, ay: ay, bx: bx, by: by, mn: 1 / (im + a.ii * ra * ra + (b ? b.ii * rb * rb : 0)), mt: 1 / (im + a.ii * ta * ta + (b ? b.ii * tb * tb : 0)), jn: 0, jt: 0, e: vn < -110 ? -vn * .2 : 0, o: o });
  return -vn;
}
World.prototype.step = function (h) {
  if (this.asleep && !this.pin && !this.push) return;
  var B = this.B, o = this.o, C = [], hard = 0, i, j, k, l, b, d, it, P = this.pin;
  for (i = 0; i < B.length; i++) { b = B[i]; b.vy += this.g * h; b.vx *= 1 - .25 * h; b.w *= 1 - (P && P.b === b ? 2.6 : 1.1) * h; place(b); }
  if (this.push) for (i = 0; i < B.length; i++) { b = B[i]; for (j = 0; j < b.W.length; j++) { var u = b.W[j], ux = u[0] - this.push[0], uy = u[1] - this.push[1], ul = Math.hypot(ux, uy) || 1, ur = u[2] + this.push[2] - ul; if (ur > 0) { ux /= ul; uy /= ul; b.vx += ux * ur * 26 * h * 60 * .35; b.vy += uy * ur * 26 * h * 60 * .35; b.w += ((u[0] - b.x) * uy - (u[1] - b.y) * ux) * ur * .0006; } } b.vx = cl(b.vx, -1100, 1100); b.vy = cl(b.vy, -1100, 1100); }
  for (i = 0; i < B.length; i++) {
    b = B[i]; if (b.ghost) continue;
    for (j = 0; j < b.W.length; j++) {
      var w = b.W[j], x = w[0], y = w[1], r = w[2], inHole = o.hole && x > o.hole[0] && x < o.hole[1];
      if (y + r > o.fl && !inHole) hard = Math.max(hard, touch(C, b, null, 0, -1, x, o.fl, y + r - o.fl));
      if (o.gate && !b.pass && x - r < o.gate) touch(C, b, null, 1, 0, o.gate, y, o.gate - x + r);
      if (x - r < o.x0) touch(C, b, null, 1, 0, o.x0, y, o.x0 - x + r);
      if (x + r > o.x1) touch(C, b, null, -1, 0, o.x1, y, x + r - o.x1);
      if (o.post) { var qy = Math.max(y, o.post.y), dx = x - o.post.x, dy = y - qy, dl = Math.hypot(dx, dy) || .01, z = r + o.post.r - dl; if (z > 0) touch(C, b, null, dx / dl, dy / dl, o.post.x + dx / dl * o.post.r, qy + dy / dl * o.post.r, z); }
    }
    for (k = i + 1; k < B.length; k++) {
      d = B[k]; if (d.ghost) continue; var ex = b.x - d.x, ey = b.y - d.y, eR = b.R + d.R; if (ex * ex + ey * ey > eR * eR) continue;
      for (j = 0; j < b.W.length; j++) for (l = 0; l < d.W.length; l++) { var p = b.W[j], q = d.W[l], fx = p[0] - q[0], fy = p[1] - q[1], fr = p[2] + q[2], f2 = fx * fx + fy * fy; if (f2 < fr * fr) { var f = Math.sqrt(f2) || .01; fx /= f; fy /= f; hard = Math.max(hard, .8 * touch(C, b, d, fx, fy, q[0] + fx * q[2], q[1] + fy * q[2], fr - f)); } }
    }
  }
  if (P) {
    var s = Math.sin(P.b.a), c = Math.cos(P.b.a), rx = P.x * c - P.y * s, ry = P.x * s + P.y * c, im = P.b.im, ii = P.b.ii, k11 = im + ii * ry * ry, k12 = -ii * rx * ry, k22 = im + ii * rx * rx, det = 1 / (k11 * k22 - k12 * k12);
    var gx = cl((P.tx - P.b.x - rx) * .16 / h, -900, 900) + (P.vx || 0), gy = cl((P.ty - P.b.y - ry) * .16 / h, -900, 900) + (P.vy || 0);
  }
  for (it = 0; it < 9; it++) {
    for (i = 0; i < C.length; i++) {
      var t = C[i], a = t.a; b = t.b;
      var vx = a.vx - a.w * t.ay, vy = a.vy + a.w * t.ax; if (b) { vx -= b.vx - b.w * t.by; vy -= b.vy + b.w * t.bx; }
      var jn = Math.max(0, t.jn + (t.e - vx * t.nx - vy * t.ny) * t.mn), dj = jn - t.jn; t.jn = jn;
      a.vx += t.nx * dj * a.im; a.vy += t.ny * dj * a.im; a.w += (t.ax * t.ny - t.ay * t.nx) * dj * a.ii;
      if (b) { b.vx -= t.nx * dj * b.im; b.vy -= t.ny * dj * b.im; b.w -= (t.bx * t.ny - t.by * t.nx) * dj * b.ii; }
      vx = a.vx - a.w * t.ay; vy = a.vy + a.w * t.ax; if (b) { vx -= b.vx - b.w * t.by; vy -= b.vy + b.w * t.bx; }
      var tx = -t.ny, ty = t.nx, jt = cl(t.jt - (vx * tx + vy * ty) * t.mt, -.42 * jn, .42 * jn); dj = jt - t.jt; t.jt = jt;
      a.vx += tx * dj * a.im; a.vy += ty * dj * a.im; a.w += (t.ax * ty - t.ay * tx) * dj * a.ii;
      if (b) { b.vx -= tx * dj * b.im; b.vy -= ty * dj * b.im; b.w -= (t.bx * ty - t.by * tx) * dj * b.ii; }
    }
    if (P) { b = P.b; var hx = gx - (b.vx - b.w * ry), hy = gy - (b.vy + b.w * rx), px = (k22 * hx - k12 * hy) * det, py = (k11 * hy - k12 * hx) * det; b.vx += px * im; b.vy += py * im; b.w += (rx * py - ry * px) * ii; }
  }
  var e = 0;
  for (i = 0; i < B.length; i++) { b = B[i]; b.w = cl(b.w, -14, 14); b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.w) * b.R); }
  for (i = 0; i < C.length; i++) { t = C[i]; if (t.o < .5) continue; var m = (t.o - .5) * .28 / (t.a.im + (t.b ? t.b.im : 0)); t.a.x += t.nx * m * t.a.im; t.a.y += t.ny * m * t.a.im; if (t.b) { t.b.x -= t.nx * m * t.b.im; t.b.y -= t.ny * m * t.b.im; } }
  if (e < 14 && !P && !this.push) { this.still += h; if (this.still > .5) { this.asleep = true; for (i = 0; i < B.length; i++) { b = B[i]; b.vx = b.vy = b.w = 0; } } } else this.still = 0;
  if (hard > 190 && o.hit) o.hit(Math.min(1, hard / 1100));
};
World.prototype.at = function (x, y) { for (var i = this.B.length; i--;) { var b = this.B[i]; place(b); for (var j = 0; j < b.W.length; j++) if (Math.hypot(b.W[j][0] - x, b.W[j][1] - y) < b.W[j][2] + 4) return b; } return null; };
window.NokWorld = World;

/* ---------- avtomat o‘lchamlari (ichki birlikda) ---------- */
var BW = 362, SIDE = 16, IW = 330, SIGN = 96, GY = 110, GH = 430, PY = 556, PH = 184, TW = 3 * BW + 2 * SIDE, TH = 766, CH = 84, DV = 166, L0 = 46, FL = GH - 12, RAIL = 24;
var SK = [
  { n: '#FF45B5', n2: '#A04BFF', hot: '#FFD9F3', w: ['#FFE9F8', '#F08FDB', '#6E1F86'], bg: '#3A0D44' },
  { n: '#FFC91F', n2: '#FF9A1F', hot: '#FFF7C9', w: ['#FFFCEB', '#F3CE62', '#8A5410'], bg: '#4A2E06' },
  { n: '#8B4DFF', n2: '#5B6BFF', hot: '#E6DBFF', w: ['#F3ECFF', '#AE8FF5', '#3F2390'], bg: '#22104F' }
];
function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function box(g, x, y, w, h, r) { g.beginPath(); rr(g, x, y, w, h, r); }
function lin(g, x0, y0, x1, y1, st) { var a = g.createLinearGradient(x0, y0, x1, y1); st.forEach(function (s, i) { a.addColorStop(i / (st.length - 1), s); }); return a; }
/* neon trubka: keng nur, rangli qobiq, oq o‘zak */
function neon(g, path, c, w, hot, glow) { g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = c; g.shadowColor = glow || c; g.shadowBlur = w * 4.5; g.lineWidth = w; path(); g.stroke(); g.shadowBlur = w * 2; path(); g.stroke(); g.shadowBlur = 0; g.strokeStyle = hot; g.lineWidth = w * .38; path(); g.stroke(); g.restore(); }

/* o: {pears, t(kalit), font(o‘lcham), say(kalit), win(nok), go(harakat), sfx: {tick, knock, whoosh, bell, hum}, calm()} */
function Game(cv, o) {
  var me = this; this.cv = cv; this.g = cv.getContext('2d'); this.o = o; this.act = 1; this.st = 'idle'; this.tm = 0; this.miss = 0; this.tries = 0; this.key = 0; this.cam = 1; this.time = 0; this.conf = []; this.spr = {}; this.acc = 0; this.aim = null; this.last = 0;
  this.bays = [0, 1, 2].map(function (i) { return { i: i, w: new World({ x0: 1, x1: IW - 1, fl: FL, hole: [-99, CH], gate: CH + 3, post: { x: CH, y: FL - DV, r: 3 }, hit: function (v) { if (me.seen && me.time > 1 && me.time - me.last > .05) { me.last = me.time; o.sfx.knock(v * .55); } } }), cx: [206, 206, 206][i], tx: 206, v: 0, L: L0, th: 0, om: 0, open: .72, pz: null, door: 0 }; });
  this.img = {}; o.pears.forEach(function (p) { var m = new Image(); m.decoding = 'async'; m.src = p.src; m.onload = function () { if (p.id === 'qiz' || p.id === 'vil' || p.id === 'anj') { clearTimeout(me.sk); me.sk = setTimeout(function () { me.skin(); }, 60); } }; me.img[p.id] = m; });
  this.stock();
}
Game.prototype.by = function (id) { return this.o.pears.filter(function (p) { return p.id === id; })[0]; };
/* har bir bo‘limda barcha navlar, oltin nok faqat o‘rtada */
Game.prototype.stock = function () {
  var me = this, base = this.o.pears.filter(function (p) { return p.id !== 'olt'; });
  this.bays.forEach(function (b) {
    var set = base.slice().sort(function () { return Math.random() - .5; }); if (b.i === 1) set.push(me.by('olt'));
    set.forEach(function (p, i) { b.w.add(World.body(p, p.gh, rnd(CH + 44, IW - 40), 200 - i * 74, rnd(-1.3, 1.3))); });
  });
};
/* uyumni bo‘sh vaqtda bo‘laklab joylashtiradi, kadrni ushlab turmaydi */
Game.prototype.settle = function (n) { this.bays.forEach(function (b) { for (var k = 0; k < n && !b.w.asleep; k++) b.w.step(1 / 120); }); };
/* rasmlarni oldindan ochib, birinchi kadrni tayyorlab qo‘yadi */
Game.prototype.warm = function () {
  var me = this, L = this.o.pears.slice(), next = function () { var p = L.shift(); if (!p) { if (me.s) me.draw(); return; } var m = me.img[p.id], go = function () { if (me.s && !me.spr[p.id]) me.sprite(p); setTimeout(next, 30); }; m.decode ? m.decode().then(go, go) : go(); };
  next();
};
Game.prototype.bx = function (i) { return SIDE + i * BW + 16; };
Game.prototype.size = function (w, h) {
  var small = w < 620, d = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5); this.small = small; this.cw = w; this.ch = h; this.d = d;
  this.s = small ? Math.min(h / (TH + 6), w / (BW * 1.06)) : Math.min(w / (TW + 26), h / (TH + 6));
  this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.oy = h - (TH + 2) * this.s; this.spr = {}; this.skin();
};
/* qimirlamaydigan qatlamlar bir marta chiziladi */
Game.prototype.skin = function () {
  if (!this.s) return; var k = this.s * this.d, me = this;
  ['back', 'front'].forEach(function (n) { var c = me[n] || (me[n] = document.createElement('canvas')); c.width = Math.ceil((TW + 24) * k); c.height = Math.ceil((TH + 4) * k); var g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 12 * k, 0); me['paint' + n](g); });
};
Game.prototype.paintback = function (g) {
  for (var i = 0; i < 3; i++) {
    var s = SK[i], x = this.bx(i); g.save(); box(g, x - 4, GY - 4, IW + 8, GH + 8, 16); g.clip();
    var a = g.createRadialGradient(x + IW / 2, GY + GH * .36, 20, x + IW / 2, GY + GH * .5, GH * .78); a.addColorStop(0, s.w[0]); a.addColorStop(.5, s.w[1]); a.addColorStop(1, s.w[2]); g.fillStyle = a; g.fillRect(x - 6, GY - 6, IW + 12, GH + 12);
    /* devordagi noklar naqshi */
    g.fillStyle = '#FFFFFF'; g.globalAlpha = .17; for (var r = 0; r < 7; r++) for (var c = 0; c < 6; c++) { g.save(); g.translate(x + 28 + c * 62 + (r % 2 ? 31 : 0), GY + 40 + r * 62); g.rotate((c + r) % 3 * .3 - .3); g.beginPath(); g.arc(0, 6, 11, 0, TAU); g.arc(0, -7, 6.5, 0, TAU); g.fill(); g.fillRect(-1, -20, 2.4, 9); g.restore(); } g.globalAlpha = 1;
    /* burchak chiroqlari */
    [x + 9, x + IW - 9].forEach(function (q) { neon(g, function () { g.beginPath(); g.moveTo(q, GY + 14); g.lineTo(q, GY + GH - 34); }, s.n, 5, '#FFFFFF'); });
    /* pol */
    g.fillStyle = lin(g, 0, GY + FL - 26, 0, GY + GH, ['rgba(20,6,30,0)', 'rgba(20,6,30,.55)']); g.fillRect(x, GY + FL - 26, IW, 60); g.fillStyle = s.w[2]; g.fillRect(x + CH, GY + FL, IW, 20); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + CH, GY + FL, IW, 2.5);
    /* tushish yo‘li */
    g.fillStyle = lin(g, 0, GY + FL - DV, 0, GY + GH, ['rgba(12,4,22,.10)', 'rgba(12,4,22,.92)']); g.fillRect(x - 6, GY + FL - DV, CH + 6, DV + 22);
    g.strokeStyle = s.hot; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; for (r = 0; r < 3; r++) { g.globalAlpha = .28 + r * .22; g.beginPath(); g.moveTo(x + 26, GY + FL - 84 + r * 22); g.lineTo(x + 41, GY + FL - 72 + r * 22); g.lineTo(x + 56, GY + FL - 84 + r * 22); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = lin(g, 0, GY, 0, GY + 70, ['rgba(20,4,34,.62)', 'rgba(20,4,34,0)']); g.fillRect(x - 6, GY - 6, IW + 12, 76);
    /* rels */
    g.fillStyle = lin(g, 0, GY + RAIL - 8, 0, GY + RAIL + 6, ['#F4F1F8', '#8A8496', '#3B3546']); g.fillRect(x - 6, GY + RAIL - 8, IW + 12, 13);
    g.restore();
  }
};
Game.prototype.paintfront = function (g) {
  var i, s, x, me = this;
  /* oq korpus */
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 20; g.shadowOffsetY = 4; g.fillStyle = lin(g, 0, 60, 0, TH, ['#FFFFFF', '#F3EEFA', '#D9CFE8']); g.beginPath(); rr(g, 0, 62, TW, TH - 74, 22); for (i = 0; i < 3; i++) rr(g, this.bx(i), GY, IW, GH, 14); g.fill('evenodd'); g.restore();
  g.fillStyle = lin(g, 0, TH - 26, 0, TH, ['#2A2136', '#0E0915']); box(g, 10, TH - 22, TW - 20, 14, 5); g.fill(); [40, TW / 2 - 130, TW / 2 + 90, TW - 80].forEach(function (q) { box(g, q, TH - 12, 40, 12, 4); g.fill(); });
  for (i = 0; i < 3; i++) {
    s = SK[i]; x = this.bx(i);
    if (i) { g.fillStyle = 'rgba(70,40,110,.16)'; g.fillRect(x - 18, 70, 2.5, TH - 98); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x - 15.500, 70, 1.5, TH - 98); }
    /* tepa yozuv */
    g.fillStyle = lin(g, 0, 4, 0, SIGN, ['#2B2038', '#0C0712']); box(g, x - 10, 6, IW + 20, SIGN - 12, 18); g.fill();
    neon(g, function () { box(g, x - 4, 12, IW + 8, SIGN - 24, 13); }, s.n, 3.4, s.hot);
    var tx = this.o.t('gSign'), fs = 50; g.textAlign = 'center'; g.textBaseline = 'middle'; do { g.font = this.o.font(fs); fs -= 2; } while (g.measureText(tx).width > IW - 74 && fs > 16);
    g.save(); g.shadowColor = s.n; g.shadowBlur = 22; g.fillStyle = s.hot; g.fillText(tx, x + IW / 2, 51); g.shadowBlur = 9; g.fillText(tx, x + IW / 2, 51); g.restore(); g.fillStyle = '#FFFFFF'; g.fillText(tx, x + IW / 2, 50);
    /* oyna romi */
    neon(g, function () { box(g, x - 1, GY - 1, IW + 2, GH + 2, 15); }, lin(g, x, GY, x + IW, GY + GH, [s.n, s.n2]), 9, s.hot, s.n);
    g.save(); box(g, x + 4, GY + 4, IW - 8, GH - 8, 11); g.clip();
    /* shisha to‘siq va yaltirashlar */
    g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x, GY + FL - DV, CH, DV + 22); g.fillStyle = 'rgba(255,255,255,.85)'; box(g, x + CH - 3, GY + FL - DV - 3, 6, DV + 22, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x, GY + FL - DV - 1, CH, 2);
    g.fillStyle = 'rgba(255,255,255,.085)'; [[40, 46], [104, 14], [236, 70]].forEach(function (q) { g.beginPath(); g.moveTo(x + q[0] + 90, GY); g.lineTo(x + q[0] + 90 + q[1], GY); g.lineTo(x + q[0] - 90 + q[1], GY + GH); g.lineTo(x + q[0] - 90, GY + GH); g.fill(); });
    g.restore();
    /* pastki panel: eshikcha, boshqaruv, stiker */
    g.fillStyle = lin(g, 0, PY, 0, PY + PH, ['rgba(255,255,255,.9)', 'rgba(222,210,240,.55)']); box(g, x - 4, PY + 2, IW + 8, PH - 16, 14); g.fill(); g.strokeStyle = 'rgba(90,60,130,.18)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#120A1C'; box(g, x + 14, PY + 20, 132, 128, 14); g.fill(); neon(g, function () { box(g, x + 14, PY + 20, 132, 128, 14); }, s.n, 6, s.hot);
    g.fillStyle = lin(g, 0, PY + 52, 0, PY + 132, ['#2C2338', '#130C1C']); box(g, x + 162, PY + 52, 60, 90, 12); g.fill(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.5; g.stroke();
    /* nok-qahramon stikeri */
    var sx = x + 278, sy = PY + 84, m = this.img[['qiz', 'vil', 'anj'][i]]; g.save(); g.shadowColor = 'rgba(60,20,90,.35)'; g.shadowBlur = 8; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(sx, sy, 46, 0, TAU); g.fill(); g.restore(); g.fillStyle = s.n; g.beginPath(); g.arc(sx, sy, 41, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(sx, sy + 4, 33, 0, TAU); g.fill();
    if (m && m.naturalWidth) { var mh = 78; g.drawImage(m, sx - mh * m.naturalWidth / m.naturalHeight / 2, sy - 47, mh * m.naturalWidth / m.naturalHeight, mh); g.fillStyle = '#24101A'; g.beginPath(); g.arc(sx - 9, sy + 3, 3.4, 0, TAU); g.arc(sx + 7, sy + 3, 3.4, 0, TAU); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(sx - 8, sy + 2, 1.2, 0, TAU); g.arc(sx + 8, sy + 2, 1.2, 0, TAU); g.fill(); g.strokeStyle = '#24101A'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(sx - 1, sy + 7, 5.5, .25, Math.PI - .25); g.stroke(); g.fillStyle = 'rgba(255,90,120,.55)'; g.beginPath(); g.arc(sx - 16, sy + 10, 3.6, 0, TAU); g.arc(sx + 14, sy + 10, 3.6, 0, TAU); g.fill(); }
    var st = this.o.t('gSticker'); g.font = this.o.font(14); var sw = g.measureText(st).width + 18; g.fillStyle = '#17101F'; box(g, sx - sw / 2, sy + 33, sw, 21, 10); g.fill(); g.fillStyle = '#FFF'; g.fillText(st, sx, sy + 44);
  }
};
/* ---------- boshqaruv ---------- */
Game.prototype.where = function (px, py) { var u = (px - this.cw / 2) / this.s + this.cam0(), i = cl(Math.floor((u - SIDE) / BW), 0, 2); return { i: i, x: u - this.bx(i), y: (py - this.oy) / this.s }; };
Game.prototype.cam0 = function () { return this.small ? SIDE + (this.cam + .5) * BW : TW / 2; };
Game.prototype.point = function (px, py) { if (this.st !== 'idle') return; var w = this.where(px, py); if (!this.small && w.i !== this.act) { this.act = w.i; this.o.sfx.tick(700, .06); } this.bays[this.act].tx = cl(w.x, CH + 28, IW - 34); };
Game.prototype.bay = function (i) { if (this.st !== 'idle') return; this.act = cl(i, 0, 2); this.o.bay && this.o.bay(this.act); };
Game.prototype.nudge = function (h) {
  var b = this.bays[this.act]; if (this.st !== 'idle' || !this.key) return; b.tx += this.key * 250 * h;
  if (b.tx < CH + 28 || b.tx > IW - 34) { var n = this.act + this.key; if (n >= 0 && n < 3) { b.tx = cl(b.tx, CH + 28, IW - 34); if (Math.abs(b.cx - b.tx) < 6) { this.bay(n); this.bays[n].tx = this.bays[n].cx = this.key > 0 ? CH + 28 : IW - 34; } } else b.tx = cl(b.tx, CH + 28, IW - 34); }
};
Game.prototype.drop = function () { if (this.st !== 'idle') return false; var b = this.bays[this.act]; this.st = 'drop'; this.tm = 0; this.tries++; this.aim = null; this.o.say('sDrop'); this.o.sfx.whoosh(); b.w.wake(); return true; };
Game.prototype.want = function (id) {
  this.aim = id; if (this.st !== 'idle') return; var me = this, best = null;
  this.bays.forEach(function (b) { b.w.B.forEach(function (q) { if (q.p.id === id && (!best || q.y < best[1].y)) best = [b, q]; }); });
  if (!best) best = [this.bays[1], this.bays[1].w.add(World.body(this.by(id), this.by(id).gh, rnd(150, 280), 60, 0))];
  this.bay(best[0].i); best[0].tx = cl(best[1].x, CH + 28, IW - 34); this.o.say('sAim'); return me;
};
Game.prototype.refill = function (b) {
  var me = this, n = {}, left; this.bays.forEach(function (q) { q.w.B.forEach(function (c) { n[c.p.id] = (n[c.p.id] || 0) + 1; }); });
  left = this.o.pears.filter(function (p) { return p.id !== 'olt'; }).sort(function (p, q) { return (n[p.id] || 0) - (n[q.id] || 0) || Math.random() - .5; });
  var p = !n.olt && Math.random() < .3 ? this.by('olt') : left[0]; /* oltin nok ustiga tushib, uni ko‘mib qo‘ymasin */
  var au = b.w.B.filter(function (c) { return c.p.id === 'olt'; })[0], x = rnd(CH + 60, IW - 50); if (au && Math.abs(au.x - x) < 90) x = au.x > (CH + IW) / 2 ? CH + 60 : IW - 50;
  b.w.add(World.body(p, p.gh, x, -40, rnd(-.6, .6)));
};
Game.prototype.hub = function (b) { return [b.cx + Math.sin(b.th) * b.L, RAIL + Math.cos(b.th) * b.L]; };
Game.prototype.grab = function (b) {
  var H = this.hub(b), gx = H[0], gy = H[1] + 46, best = null, bd = 1e9;
  b.w.B.forEach(function (q) { place(q); q.W.forEach(function (c, j) { var d = Math.hypot((c[0] - gx) * 1.25, c[1] - gy) - c[2] * .75; if (d < bd) { bd = d; best = [q, j, c]; } }); });
  if (!best) return null; var q = best[0], j = best[1], off = Math.abs(best[2][0] - gx), g = 1 - off / 40; if (bd > 22 || g < .06) return null;
  return { b: q, x: q.c[j][0], y: q.c[j][1], r: q.c[j][2], q: g };
};
Game.prototype.tick = function (h) {
  var b = this.bays[this.act], w = b.w, S = this.st, sf = this.o.sfx, want = 0, sp = 9, hold = w.pin; this.tm += h;
  if (S === 'idle') { this.nudge(h); want = cl((b.tx - b.cx) * sp, -430, 430); }
  else if (S === 'drop') {
    if (this.tm > .16) { b.L += 420 * h; b.open = Math.min(1, b.open + h * 4); }
    var H = this.hub(b), hit = b.L > FL - RAIL - 46; w.B.forEach(function (q) { place(q); q.W.forEach(function (c) { if (Math.hypot(c[0] - H[0], c[1] - H[1] - 16) < c[2] + 13) hit = true; }); });
    if (hit) { this.st = 'grab'; this.tm = 0; this.got = this.grab(b); sf.knock(.5); }
  } else if (S === 'grab') {
    var to = this.got ? cl((this.got.r - 6) / 44, .12, .8) : .04; b.open += (to - b.open) * Math.min(1, h * 13);
    if (this.tm > .46) {
      this.st = 'lift'; this.tm = 0; this.pr = 0; sf.tick(260, .14);
      if (this.got) { var p = cl(.44 + .5 * this.got.q + .2 * this.miss - (this.got.b.p.id === 'olt' ? .50 : 0), 0, .97); this.slip = Math.random() < p ? 9 : rnd(.22, .82); this.got.b.pass = true; w.pin = { b: this.got.b, x: this.got.x, y: this.got.y, tx: 0, ty: 0 }; this.aimPin(b, 0); this.o.say('sHold'); }
      else this.o.say('sMiss');
    }
  } else if (S === 'lift') {
    b.L = Math.max(L0, b.L - (hold ? 215 : 330) * h); this.pr = .6 * (1 - (b.L - L0) / (FL - 90));
    if (b.L <= L0) { if (hold) { this.st = 'carry'; this.tm = 0; } else this.lose(); }
  } else if (S === 'carry') {
    want = cl((CH / 2 - 1 - b.cx) * 6, -215, 215); this.pr = .6 + .4 * cl(this.tm / 1.1, 0, 1);
    if (!hold) this.lose(); else if (Math.abs(b.cx - CH / 2 + 1) < 1.6 && Math.abs(b.v) < 9 && (Math.abs(b.om) < .5 || this.tm > 2.6)) { this.st = 'rel'; this.tm = 0; w.pin = null; this.rel = hold.b; hold.b.vx *= .2; sf.tick(520, .14); }
  } else if (S === 'rel') {
    b.open = Math.min(.9, b.open + h * 6); if (this.tm > 1.1 && w.B.indexOf(this.rel) >= 0) { this.rel.ghost = true; this.rel.vx = (CH / 2 - this.rel.x) * 5; } if (this.tm > .7 && w.B.indexOf(this.rel) < 0) { this.st = 'back'; this.tm = 0; this.rel = null; }
  } else if (S === 'back') { b.tx = 206; want = cl((b.tx - b.cx) * 6, -300, 300); b.open += (.72 - b.open) * Math.min(1, h * 6); if (this.tm > .9 && !b.pz) this.st = 'idle'; }
  if (hold && this.pr > this.slip && (S === 'lift' || S === 'carry')) { w.pin = null; hold.b.w += rnd(-3, 3); this.slip = 9; this.miss++; b.open = .5; this.o.say('sSlip'); this.said = true; sf.slip(); }
  /* arava va mayatnik */
  var a = cl((want - b.v) / h, -2300, 2300); b.v += a * h; b.cx += b.v * h;
  b.om += (-(1500 / b.L) * Math.sin(b.th) - a / b.L * Math.cos(b.th) * .55 - b.om * (S === 'drop' ? 9 : 2.2)) * h; b.th = cl(b.th + b.om * h, -.6, .6);
  if (w.pin) this.aimPin(b, h);
  var me = this;
  for (var i = 0; i < 3; i++) {
    var c = this.bays[i], out = null; if (c !== b) { c.om += (-(1500 / c.L) * Math.sin(c.th) - c.om * 2.2) * h; c.th += c.om * h; }
    c.w.step(h); c.w.B.forEach(function (q) { if (q.pass && q !== me.rel && (!c.w.pin || c.w.pin.b !== q) && q.x > CH) q.pass = false; if (q.x < CH && q.y > GH + 34) out = q; else if (q.x < CH && c.w.asleep) c.w.wake(); if (q.x < CH - 4 && (!c.w.pin || c.w.pin.b !== q)) { q.ch = (q.ch || 0) + h; if (q.ch > 1.6 && q.y > FL - 120) { q.ghost = true; q.vx = (CH / 2 - q.x) * 4; } } else q.ch = 0; });
    if (out) { c.w.drop(out); if (c.pz || !out.pass) c.w.add(World.body(out.p, out.p.gh, rnd(CH + 60, IW - 50), -40, 0)); else { c.pz = { p: out.p, t: 0 }; sf.knock(.9); } }
  }
};
Game.prototype.aimPin = function (b, h) { var P = b.w.pin, H = this.hub(b), nx = H[0], ny = H[1] + 20 + this.got.r * .72; P.vx = h ? cl((nx - P.tx) / h, -600, 600) : 0; P.vy = h ? cl((ny - P.ty) / h, -600, 600) : 0; P.tx = nx; P.ty = ny; };
Game.prototype.lose = function () { this.st = 'back'; this.tm = .3; if (!this.said) { this.miss++; this.o.say('sMiss', true); } this.said = false; };
/* ---------- kadr ---------- */
Game.prototype.frame = function (dt) {
  if (!this.s) return; var h = 1 / 120, n = 0, me = this; this.time += dt; this.acc = Math.min(this.acc + dt, .05); while (this.acc >= h && n++ < 6) { this.acc -= h; this.tick(h); }
  this.cam += (this.act - this.cam) * Math.min(1, dt * 7);
  this.bays.forEach(function (b) {
    var z = b.pz; b.door += ((z && z.t > .25 ? 1 : 0) - b.door) * Math.min(1, dt * 9); if (!z) return; var t0 = z.t; z.t += dt;
    if (t0 < .55 && z.t >= .55) { me.o.sfx.knock(.7); me.party(me.bx(b.i) + 80, PY + 80, SK[b.i]); }
    if (t0 < 1.15 && z.t >= 1.15) { me.miss = 0; me.o.win(z.p); }
    if (z.t > 1.15 && !me.hold) { b.pz = null; me.refill(b); }
  });
  this.dt = dt; this.draw();
};
Game.prototype.party = function (x, y, s) { if (this.o.calm()) return; for (var i = 0; i < 70; i++) { var a = rnd(-2.7, -.45), v = rnd(260, 820); this.conf.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: rnd(0, TAU), w: rnd(-9, 9), t: 0, z: rnd(6, 13), c: pick([s.n, s.n2, '#FFF3D6', '#F3C24A', '#9BD04A']) }); } };
/* nok rasmi ekran o‘lchamiga bir marta kichraytiriladi */
Game.prototype.sprite = function (p) {
  var c = this.spr[p.id], m = this.img[p.id]; if (c) return c; if (!m || !m.naturalWidth) return null;
  var k = this.s * this.d, W = p.gh * m.naturalWidth / m.naturalHeight; c = document.createElement('canvas'); c.width = Math.ceil(W * k); c.height = Math.ceil(p.gh * k); var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, c.width, c.height); c.w0 = W; return (this.spr[p.id] = c);
};
Game.prototype.pear = function (g, b) { var s = this.sprite(b.p); if (!s) return; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.drawImage(s, -b.ox - s.w0 / 2, -b.oy - b.h / 2, s.w0, b.h); g.restore(); };
/* panja: tirsakli uchta barmoq */
function finger(g, d, o, c) { var a = .20 + o * .62, b = -.50 + o * .16, x1 = d * (13 + Math.sin(a) * 34), y1 = 10 + Math.cos(a) * 34, x2 = x1 + d * Math.sin(b) * 34, y2 = y1 + Math.cos(b) * 32; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(d * 11, 8); g.lineTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = '#3B3448'; g.lineWidth = 10.5; g.stroke(); g.strokeStyle = '#E9E5F0'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 2; g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x1, y1, 5, 0, TAU); g.fill(); g.strokeStyle = '#3B3448'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#4A4258'; g.beginPath(); g.arc(x2, y2, 4.4, 0, TAU); g.fill(); }
Game.prototype.claw = function (g, b, front) {
  var H = this.hub(b), s = SK[b.i], o = b.open; g.save();
  if (!front) {
    g.strokeStyle = '#2B2436'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(b.cx, RAIL); g.lineTo(H[0], H[1] - 12); g.stroke(); g.strokeStyle = '#BDB6CB'; g.lineWidth = 1.6; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
    g.fillStyle = lin(g, 0, RAIL - 15, 0, RAIL + 12, ['#FFFFFF', '#B9B1C8', '#4A4258']); box(g, b.cx - 27, RAIL - 14, 54, 24, 7); g.fill(); g.fillStyle = '#2B2436'; [-15, 15].forEach(function (q) { g.beginPath(); g.arc(b.cx + q, RAIL - 6, 5, 0, TAU); g.fill(); });
    g.translate(H[0], H[1]); g.rotate(-b.th); g.strokeStyle = '#8C849C'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 52 - o * 8); g.stroke();
  } else {
    g.translate(H[0], H[1]); g.rotate(-b.th); finger(g, -1, o, s.n); finger(g, 1, o, s.n);
    g.fillStyle = lin(g, -19, 0, 19, 0, ['#8A8399', '#FFFFFF', '#CFC8DC', '#6A6279']); box(g, -19, -15, 38, 29, 8); g.fill(); g.fillStyle = s.n; g.fillRect(-19, -4, 38, 7); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-19, -4, 38, 2);
  }
  g.restore();
};
Game.prototype.draw = function () {
  var g = this.g, k = this.s * this.d, t = this.time, calm = this.o.calm(), ox = this.cw / 2 * this.d - this.cam0() * k, oy = this.oy * this.d, i, b, me = this, j;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.drawImage(this.back, Math.round(ox - 12 * k), Math.round(oy)); g.setTransform(k, 0, 0, k, ox, oy);
  for (i = 0; i < 3; i++) {
    b = this.bays[i]; var x = this.bx(i); if (this.small && Math.abs(i - this.cam) > 1.3) continue;
    g.save(); box(g, x, GY, IW, GH, 14); g.clip(); g.translate(x, GY); this.claw(g, b, false);
    var P = b.w.pin && b.w.pin.b; b.w.B.forEach(function (q) { if (q !== P) me.pear(g, q); }); if (P) this.pear(g, P);
    b.w.B.forEach(function (q) { if (q.p.id === 'olt' && !calm) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#FFF6C8'; for (j = 0; j < 4; j++) { var z = Math.max(0, Math.sin(t * 2.6 + j * 1.7)) * 7, zx = q.x + Math.cos(j * 2.4 + 1) * 22, zy = q.y + Math.sin(j * 2.4) * 28; g.beginPath(); g.moveTo(zx - z, zy); g.lineTo(zx, zy - z * .22); g.lineTo(zx + z, zy); g.lineTo(zx, zy + z * .22); g.moveTo(zx, zy - z); g.lineTo(zx + z * .22, zy); g.lineTo(zx, zy + z); g.lineTo(zx - z * .22, zy); g.fill(); } g.restore(); } });
    this.claw(g, b, true);
    if (i === this.act && this.st === 'idle') { /* mo‘ljal chizig‘i */ g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.setLineDash([3, 9]); g.lineDashOffset = -t * 26; g.beginPath(); g.moveTo(b.cx, RAIL + L0 + 62); g.lineTo(b.cx, FL - 6); g.stroke(); g.setLineDash([]); }
    if (this.aim && i === this.act) { var q0 = null; b.w.B.forEach(function (q) { if (q.p.id === me.aim && (!q0 || q.y < q0.y)) q0 = q; }); if (q0) { var ay = q0.y - q0.R - 12 + Math.sin(t * 6) * 5; g.fillStyle = '#FFFFFF'; g.strokeStyle = '#24101A'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(q0.x - 13, ay - 20); g.lineTo(q0.x + 13, ay - 20); g.lineTo(q0.x, ay); g.closePath(); g.stroke(); g.fill(); } }
    g.restore();
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.front, Math.round(ox - 12 * k), Math.round(oy)); g.setTransform(k, 0, 0, k, ox, oy);
  for (i = 0; i < 3; i++) {
    b = this.bays[i]; x = this.bx(i); var s = SK[i], on = i === this.act;
    /* eshikcha va ichidagi nok */
    g.save(); box(g, x + 18, PY + 24, 124, 120, 11); g.clip(); if (b.door > .02) { g.fillStyle = s.n; g.globalAlpha = .32 * b.door; g.fillRect(x + 14, PY + 20, 132, 128); g.globalAlpha = 1; }
    if (b.pz) { var z = b.pz, sp = this.sprite(z.p), q = cl((z.t - .1) / .5, 0, 1), dy = (1 - q * q) * -130 + Math.abs(Math.sin(cl((z.t - .6) / .5, 0, 1) * Math.PI)) * -12; if (sp) { g.save(); g.translate(x + 80, PY + 90 + dy); g.rotate((1 - q) * 1.2 - .12); var zh = Math.min(108, z.p.gh); g.drawImage(sp, -sp.w0 * zh / z.p.gh / 2, -zh / 2, sp.w0 * zh / z.p.gh, zh); g.restore(); } }
    var fh = 120 * (1 - b.door * .9); g.fillStyle = 'rgba(58,44,78,' + (.94 - b.door * .4) + ')'; g.fillRect(x + 18, PY + 24, 124, fh); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 18, PY + 24 + fh - 5, 124, 5); if (b.door < .5) { g.fillStyle = s.hot; g.globalAlpha = .85; g.beginPath(); g.moveTo(x + 66, PY + 78); g.lineTo(x + 94, PY + 78); g.lineTo(x + 80, PY + 94); g.fill(); g.globalAlpha = 1; } g.restore();
    /* joystik va tugma */
    var jx = x + 192, jy = PY + 100, tilt = on ? cl(b.v / 430, -1, 1) * .5 : 0; g.fillStyle = '#4B4160'; g.beginPath(); g.ellipse(jx, jy, 15, 6, 0, 0, TAU); g.fill(); g.strokeStyle = '#D9D3E4'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(jx, jy); g.lineTo(jx + Math.sin(tilt) * 30, jy - Math.cos(tilt) * 30); g.stroke(); g.fillStyle = s.n; g.beginPath(); g.arc(jx + Math.sin(tilt) * 32, jy - Math.cos(tilt) * 32, 9, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(jx + Math.sin(tilt) * 32 - 3, jy - Math.cos(tilt) * 32 - 3, 2.6, 0, TAU); g.fill();
    var dn = on && this.st === 'drop' ? 3 : 0; g.fillStyle = '#6E1212'; g.beginPath(); g.ellipse(jx, PY + 127, 13, 8, 0, 0, TAU); g.fill(); g.fillStyle = on && this.st === 'idle' ? '#FF4A3D' : '#B8281F'; g.beginPath(); g.ellipse(jx, PY + 123 + dn, 12, 7, 0, 0, TAU); g.fill();
    /* yugurib yuradigan chiroqlar */
    for (j = 0; j < 14; j++) { var lit = calm ? 1 : .25 + .75 * Math.pow(.5 + .5 * Math.sin(t * (on ? 7 : 3) - j * .9 + i), 3), up = j < 7, lx = x + 24 + (up ? j : 13 - j) * (IW - 48) / 6, ly = up ? 21 : 81; g.globalAlpha = lit; g.fillStyle = s.hot; g.beginPath(); g.arc(lx, ly, 3, 0, TAU); g.fill(); g.globalAlpha = lit * .3; g.fillStyle = s.n; g.beginPath(); g.arc(lx, ly, 7.500, 0, TAU); g.fill(); } g.globalAlpha = 1;
    if (this.small && !on) { g.fillStyle = 'rgba(16,6,30,' + .42 * Math.min(1, Math.abs(i - this.cam)) + ')'; g.fillRect(SIDE + i * BW, 0, BW, TH); }
  }
  /* bayram qog‘ozlari */
  for (i = this.conf.length; i--;) { var f = this.conf[i], e = this.dt || 1 / 60; f.t += e; f.vy += 980 * e; f.vx *= .985; f.vy *= .985; f.x += f.vx * e; f.y += f.vy * e; f.a += f.w * e; if (f.t > 2.4 || f.y > TH + 40) { this.conf.splice(i, 1); continue; } g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.scale(1, Math.cos(f.t * 9 + f.w)); g.globalAlpha = Math.min(1, (2.4 - f.t) * 2); g.fillStyle = f.c; g.fillRect(-f.z / 2, -f.z / 3, f.z, f.z * .66); g.restore(); }
};
window.NokGame = Game;
})();
