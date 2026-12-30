'use strict';

const X = window.NokText;

class NokShop {
  constructor(el, props) {
    this.el = el; this.props = props; this.Q = {};
    let won = {}; try { won = JSON.parse(X.store.get('nok-won')) || {}; } catch (e) { won = {}; }
    X.pears.forEach((p) => { won[p.id] = Math.max(0, Math.min(99, Math.floor(Number(won[p.id]) || 0))); if (!won[p.id]) delete won[p.id]; });
    this.state = { won, snd: false }; this.lastWon = X.store.get('nok-last');
    this.TT = 15.6;
    this.arN = 1.1852; this.arF = 1.7273; this.arS = 1.7273; this.head = [0.7680, 0.4370, 0.8940]; this.slot = [0.5140, 0.6640]; this.slotH = 0.2450; this.grip = [0.1465, 0.8983, 0.3912, 1.5335];
    this.data = X.pears.filter((p) => p.shop);
  }
  pear(id) { return X.pears.find((p) => p.id === id); }
  pk() { return this.el && this.el.offsetWidth > 760 ? 1.84 : 1.2; }
  q(n) { return this.Q[n] || (this.Q[n] = this.el.querySelector('[data-x=' + n + ']')); }
  fmt(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'); }
  /* sarlavha shrifti: Caprasimo’da kirill yo‘q, rus tilida Bitter ishlaydi */
  font(z) { return X.lang === 'ru' ? '900 ' + z + 'px Bitter, Georgia, serif' : '400 ' + z + 'px Caprasimo, "Cooper Black", Georgia, serif'; }
  setState(patch) {
    Object.assign(this.state, patch);
    this.render();
    this.didUpdate();
  }
  /* ---------- til ---------- */
  setLang(l) {
    X.lang = l; X.store.set('nok-lang', l); X.apply(document); this.words();
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)));
    this.render(); this.alt = null; this.dirty = true; if (this.wallp && this.wallp.el.open) this.wallp.show();
    const go = () => { if (X.lang !== l) return; this.words(); if (this.game) this.game.skin(); this.dirty = true; };
    if (document.fonts && document.fonts.load) document.fonts.load(this.font(40), X.t('gSign') + X.t('end')).then(go, go); else go();
  }
  /* nav nomlari ustunga aniq sig‘adigan o‘lchamda */
  words() {
    const c = this.mc || (this.mc = document.createElement('canvas').getContext('2d')); c.font = this.font(100);
    /* bosh sarlavha: desktopda bir qatorga, mobilda eng uzun so‘z sig‘adi */
    const h = this.el.querySelector('.sky-h1-1'), hw = c.measureText(['h1a', 'h1b', 'h1c'].map((k) => X.t(k)).join(' ')).width / 100, hm = Math.max(...['h1a', 'h1b', 'h1c'].map((k) => c.measureText(X.t(k)).width)) / 100;
    h.style.setProperty('--h1', Math.min(7.4, 87 / hw).toFixed(2)); this.el.querySelector('.endh').style.setProperty('--h2m', Math.min(12.8, 86 / (c.measureText(X.t('end')).width / 100)).toFixed(2)); h.style.setProperty('--h1m', Math.min(15.6, 84 / hm).toFixed(2));
    this.data.forEach((p, i) => {
      const n = this.el.querySelector('[data-pname="' + i + '"]'), name = X.name(p), w = Math.max(...name.split(' ').map((a) => c.measureText(a).width)) / 100;
      n.textContent = name; n.style.setProperty('--fs', Math.min(13.4, 47 / w).toFixed(2)); n.style.setProperty('--fsm', Math.min(14.5, 77 / w).toFixed(2));
      this.el.querySelector('[data-ptext="' + i + '"]').textContent = X.text(p);
      const im = this.el.querySelector('[data-pp="' + i + '"]'); im.alt = name; im.setAttribute('data-tip', name);
    });
  }
  /* ---------- yutuqlar ko‘rinishi ---------- */
  render() {
    const { snd, won } = this.state, el = this.el, rows = X.pears.filter((p) => won[p.id]), sum = rows.reduce((a, p) => a + won[p.id], 0);
    const show = (name, on) => el.querySelectorAll('[data-if=' + name + ']').forEach((n) => { n.hidden = !on; });
    this.data.forEach((p, i) => { el.querySelector('[data-has="' + i + '"]').hidden = !won[p.id]; el.querySelector('[data-qty="' + i + '"]').textContent = won[p.id] || 0; });
    show('empty', !sum); show('filled', sum > 0);
    el.querySelector('[data-kg]').textContent = sum ? ' ' + sum : '';
    el.querySelector('[data-count]').textContent = X.t('pCount', { a: rows.length, b: X.pears.length });
    this.q('tries').textContent = this.game ? this.game.tries : 0; this.q('wins').textContent = sum;
    const s = el.querySelector('[data-act=toggleSound]'); s.setAttribute('aria-label', X.t(snd ? 'soundOn' : 'soundOff')); s.setAttribute('data-tip', X.t(snd ? 'soundOn' : 'soundOff')); s.setAttribute('aria-pressed', String(snd));
    this.q('say').textContent = this.said ? X.t(this.said[0]) + (this.said[1] ? ': ' + X.name(this.said[1]) : '') : X.t('sIdle');
    if (this.prize) this.prizeText();
    this.sync(el.querySelector('[data-rows]'), 'data-row', rows.map((r) => r.id), (id) => this.makeRow(id));
    rows.forEach((r) => { const n = el.querySelector('[data-row="' + r.id + '"]'); n.querySelector('[data-rname]').textContent = X.name(r); n.querySelector('[data-rqty]').textContent = '× ' + won[r.id]; const b = n.querySelector('[data-wall]'); b.textContent = X.t('pWall'); b.setAttribute('aria-label', X.t('pWall') + ': ' + X.name(r)); });
    const pile = []; rows.forEach((r) => { for (let k = 0; k < Math.min(3, won[r.id]) && pile.length < 24; k++) pile.push(r.id + '-' + k); });
    this.sync(this.q('pile'), 'data-b', pile, (id) => this.makePear(id));
  }
  /* mavjud elementlarni saqlab, ro‘yxatni yangilaydi */
  sync(box, attr, keys, make) {
    const have = new Map();
    box.querySelectorAll('[' + attr + ']').forEach((n) => { const k = n.getAttribute(attr); if (keys.includes(k)) have.set(k, n); else n.remove(); });
    let prev = null;
    keys.forEach((k) => {
        const n = have.get(k) || make(k), next = prev ? prev.nextSibling : box.querySelector('[' + attr + ']') || null;
        if (n !== next) box.insertBefore(n, next);
        prev = n;
    });
  }
  makeRow(id) {
    const n = document.getElementById('row-tpl').content.firstElementChild.cloneNode(true);
    n.setAttribute('data-row', id); n.querySelector('img').src = this.pear(id).src; n.querySelector('[data-wall]').setAttribute('data-wall', id);
    return n;
  }
  makePear(id) {
    const n = document.createElement('img');
    n.className = 'cart-pic-2'; n.setAttribute('data-b', id); n.setAttribute('data-hit', 'pile'); n.src = this.pear(id.split('-')[0]).src; n.alt = ''; n.style.transform = 'translateY(-600px)';
    return n;
  }
  bind() {
    const el = this.el;
    el.addEventListener('pointerdown', (e) => this.down(e));
    el.addEventListener('click', (e) => {
        const t = e.target.closest('[data-act],[data-aim],[data-wall],[data-lang],[data-mv]'); if (!t) return;
        if (t.hasAttribute('data-aim')) { const g = this.arcade(); this.closeWin(); this.toGame(); g.want(this.data[t.getAttribute('data-aim')].id); return; }
        if (t.hasAttribute('data-wall')) return this.wallp.open(t.getAttribute('data-wall'));
        if (t.hasAttribute('data-lang')) return this.setLang(t.getAttribute('data-lang'));
        if (t.hasAttribute('data-mv')) { if (!e.detail) { const g = this.arcade(); g.key = Number(t.getAttribute('data-mv')); g.nudge(.1); g.key = 0; } return; }
        const act = t.getAttribute('data-act');
        if (act === 'goTop') this.go(0); else if (act === 'goShop') this.showPanel(0, true); else if (act === 'goGame') this.toGame(); else if (act === 'goCart') this.go(this.off.cart); else if (act === 'toggleSound') this.sound(!this.state.snd);
        else if (act === 'drop') this.arcade().drop(); else if (act === 'again') this.closeWin(); else if (act === 'wall') this.wallp.open(this.lastWon); else if (act === 'wallWon') { const p = this.prize; this.closeWin(); this.wallp.open(p && p.id); }
        else if (act === 'reset') { X.store.set('nok-last', ''); this.lastWon = null; X.store.set('nok-won', '{}'); this.setState({ won: {} }); this.setEnd(X.pears[0]); }
    });
    el.querySelectorAll('[data-mv]').forEach((b) => { const up = () => { if (this.game) this.game.key = 0; }; b.addEventListener('pointerdown', () => { this.arcade().key = Number(b.getAttribute('data-mv')); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => b.addEventListener(n, up)); });
    el.addEventListener('focusin', (e) => { const t = e.target.closest('[data-focus]'); if (t) this.showPanel(Number(t.getAttribute('data-focus'))); });
    addEventListener('keydown', (e) => {
      if (!this.inGame || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && this.prize) return this.closeWin(); if (this.prize) return;
      const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) { this.arcade().key = d; e.preventDefault(); }
      else if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); if (!e.repeat) this.arcade().drop(); }
    });
    addEventListener('keyup', (e) => { if (this.game && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) this.game.key = 0; });
    addEventListener('blur', () => { if (this.game) this.game.key = 0; });
    this.wallp = new window.NokWall(document.querySelector('[data-dlg=wall]'), { won: () => this.state.won, tick: () => this.tick(900, .08), no: () => this.knock(.6), done: () => this.bell([659, 784, 1047], .08) });
  }
  mount() { this.bind(); this.setLang(X.lang); this.didMount(); }
  /* ---------- avtomat ---------- */
  arcade() {
    if (this.game) return this.game;
    this.game = new window.NokGame(this.q('gcv'), {
      pears: X.pears, t: (k) => X.t(k), font: (z) => this.font(z), calm: () => this.mq.matches,
      say: (k, p) => { this.said = [k, p === true ? null : p]; this.q('say').textContent = X.t(k); this.q('tries').textContent = this.game ? this.game.tries : 0; },
      win: (p) => this.win(p),
      sfx: { tick: (f, g) => this.tick(f, g), knock: (v) => this.knock(v), whoosh: () => this.puff({ f: 900, to: 300, g: .3, d: .5, a: .08, q: .8 }), slip: () => { this.tone(420, { to: 170, g: .16, d: .35, type: 'triangle' }); this.puff({ f: 500, g: .2, d: .12 }); } }
    });
    const b = this.q('gbox'); if (b.clientWidth) this.fitGame(b);
    return this.game;
  }
  fitGame(b) { this.game.size(b.clientWidth, b.clientHeight); b.classList.toggle('g-one', this.game.small); }
  toGame() { this.arcade(); this.go(this.off.game + (this.off.gameH - this.vh) * .5); }
  win(p) {
    const won = { ...this.state.won }; won[p.id] = Math.min(99, (won[p.id] || 0) + 1); this.prize = p; this.game.hold = true; this.said = ['sWin', p]; this.lastWon = p.id;
    X.store.set('nok-won', JSON.stringify(won)); X.store.set('nok-last', p.id);
    this.q('prize').src = p.src; this.q('win').style.setProperty('--glow', 'rgb(' + p.bg.join() + ')'); this.q('win').hidden = false; this.setState({ won }); this.setEnd(p);
    this.bell(p.id === 'olt' ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047], .08);
    if (this.inGame) this.q('win').querySelector('button').focus({ preventScroll: true });
  }
  prizeText() { const g = this.prize.id === 'olt'; this.q('wtitle').textContent = X.t(g ? 'mGold' : 'mWin'); this.q('wname').textContent = X.name(this.prize); this.q('wname').hidden = g; this.q('wtext').textContent = X.t(g ? 'mGoldText' : 'mText'); }
  closeWin() { if (!this.prize) return; this.prize = null; this.q('win').hidden = true; this.game.hold = false; this.said = null; this.q('say').textContent = X.t('sIdle'); }
  /* yakuniy sahnadagi nok: oxirgi yutuq */
  setEnd(p) {
    const f = this.eg = window.NokWall.fit(p), im = this.q('epic'); if (im.getAttribute('src') !== p.src) im.src = p.src;
    im.style.left = ((f.x - f.w / 2 + .337) / .697 * 100) + '%'; im.style.top = ((f.y - f.s / 2 + .5) * 100) + '%'; im.style.width = (f.w / .697 * 100) + '%'; im.style.height = f.s * 100 + '%'; this.dirty = true;
  }
  /* ---------- hayot sikli ---------- */
  didMount() {
    this.cur = -1; this.vel = 0; this.mx = -99; this.my = -99; this.tx = 0; this.ty = 0; this.box = null; this.press = 0;
    this.mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.scr = this.q('scr'); const all = (s) => [...this.el.querySelectorAll(s)];
    this.E = { cap: all('[data-cap]'), pp: all('[data-pp]'), pt: all('[data-pt]'), gear: all('[data-gear]'), fly: all('[data-fly]'), w: all('[data-w]'), ride: [...this.q('ride').children], fb: all('[data-fb]') };
    /* ?wallpaper yoki ?wallpaper=nok: faqat yakuniy sahna, jonli fon uchun */
    const wp = /[?&]wallpaper(?:=(\w+))?(?:&|$)/.exec(location.search); this.wall = !!wp; if (wp) document.documentElement.classList.add('wall');
    this.setEnd(this.pear(wp && wp[1]) || !wp && this.pear(this.lastWon) || X.pears[0]);
    this.onMove = (e) => {
      const r = this.el.getBoundingClientRect(), k = r.width / this.el.offsetWidth || 1;
      this.k = k; this.moved = performance.now(); this.mx = (e.clientX - r.left) / k; this.my = (e.clientY - r.top) / k;
      if (e.pointerType === 'mouse' && this.props.crosshair !== false && !this.wall) { if (!this.fine) { this.fine = true; this.el.classList.add('fine'); this.q('cross').style.opacity = 1; } }
      const t = e.target.closest && e.target.closest('button,input,[data-hit]');
      if (t !== this.hot) { this.hot = t; if (t) this.tick(1500, .05); }
      if (this.game && t && t.getAttribute('data-hit') === 'game') { const g = t.getBoundingClientRect(); this.game.point((e.clientX - g.left) / k, (e.clientY - g.top) / k); }
    };
    this.onLeave = () => { this.onUp && this.onUp(); this.fine = false; this.hot = null; this.el.classList.remove('fine'); this.q('cross').style.opacity = 0; };
    this.el.addEventListener('pointermove', this.onMove);
    this.el.addEventListener('pointerleave', this.onLeave);
    this.ro = new ResizeObserver(() => { this.dirty = true; }); this.ro.observe(this.el);
    /* bo‘lim balandligi o‘zgarsa, faqat joylashuv qayta o‘lchanadi */
    this.ro2 = new ResizeObserver(() => { this.meas = true; }); ['cart', 'game', 'gbox', 'pile'].forEach((n) => this.ro2.observe(this.q(n)));
    this.dirty = true;
    const Sp = window.NokSpring;
    if (Sp) this.sp = { x: new Sp(58, 3.6), y: new Sp(58, 3.6), r: new Sp(44, 2.6), leaf: new Sp(80, 3.2), sq: new Sp(300, 10), bk: new Sp(190, 7), lx: new Sp(48, 5), ly: new Sp(48, 5), rx: new Sp(48, 5), ry: new Sp(48, 5) };
    if (Sp) this.cl = all('img[src*="cloud-"]').map((n) => ({ n, low: !!n.closest('.x-bank,.x-ebank'), x: new Sp(16, 5.5), y: new Sp(16, 5.5), on: false }));
    if (window.NokGL) { this.fx = new window.NokGL(this.q('gl')); this.fx.load('sky', 'assets/img/sky-clean.webp'); this.fx.load('skyw', 'assets/img/sky-wings.webp', true); this.fx.load('skym', 'assets/img/sky-mask.webp'); this.C2 = {}; ['egl', 'sgl', 'cgl', 'agl'].forEach((n) => { this.C2[n] = this.q(n).getContext('2d'); }); }
    if (window.NokAir) this.air = new window.NokAir(this.q('air'));
    if (Sp) { this.wob = this.data.map(() => new Sp(40, 2.4)); this.wrd = [0, 1, 2].map(() => ({ x: new Sp(70, 6), y: new Sp(70, 6) })); this.sx2 = new Sp(30, 5); this.sy2 = new Sp(30, 5); }
    this.onUp = () => { this.hold = false; if (this.pileW) this.pileW.pin = null; if (this.drag) { this.drag = null; this.whoosh(); } };
    this.el.addEventListener('pointerup', this.onUp); this.el.addEventListener('pointercancel', this.onUp);
    this.didUpdate();
    /* keyingi sahnalar bo‘sh vaqtda tayyorlanadi, skroll paytida qotmaydi */
    const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 300), jobs = [() => this.scene2(1), () => this.scene2(2), () => this.scene2(3), () => this.scene2(4)]; if (!this.wall) { jobs.push(() => this.arcade()); for (let i = 0; i < 9; i++) jobs.push(() => { if (!this.game.seen) this.game.settle(70); }); jobs.push(() => this.game.warm()); }
    const next = () => { const j = jobs.shift(); if (j) { j(); setTimeout(() => idle(next), jobs.length > 9 ? 260 : 60); } }; setTimeout(() => idle(next), 1900);
    let last = performance.now();
    const loop = (t) => { this.raf = requestAnimationFrame(loop); const dt = Math.max(1, Math.min(50, t - last)); last = t; if (window.anime && this.el) this.frame(dt, t); };
    this.raf = requestAnimationFrame(loop);
  }
  scene2(n) { if (!this.fx) return; const a = [['nwd', 'newton'], ['nwu', 'newton-up'], ['fac', 'factory'], ['stall', 'stall']][n - 1]; this.fx.load(a[0], 'assets/img/' + a[1] + '.webp'); }
  /* yutilgan noklar uyumi */
  didUpdate() {
    if (this.master) this.master.gain.value = this.vol();
    if (!this.E) return;
    const P = this.q('pile'), W = P.offsetWidth, H = P.offsetHeight - 14, w = this.pileW || (this.pileW = new window.NokWorld({ x0: 0, x1: W, fl: H, g: 2300, hit: (v) => { if (performance.now() - (this.kt || 0) > 60) { this.kt = performance.now(); this.knock(v * .7); } } })), have = {};
    w.o.x1 = W; w.o.fl = H; const kids = [...P.querySelectorAll('[data-b]')], ids = kids.map((n) => n.getAttribute('data-b'));
    w.B.slice().forEach((b) => { if (!ids.includes(b.id) || b.pk !== this.pk()) w.drop(b); else have[b.id] = b; });
    kids.forEach((n, i) => {
      const id = ids[i], p = this.pear(id.split('-')[0]); let b = have[id];
      if (!b) { const h = p.gh * this.pk(); b = window.NokWorld.body(p, h, W * (.22 + Math.random() * .56), -h * .7 - i * 90, Math.random() * 2 - 1); b.id = id; b.pk = this.pk(); w.add(b); }
      b.n = n; const iw = b.h * p.w / p.h; n.style.height = b.h + 'px'; n.style.width = iw + 'px'; b.cx = iw / 2 + b.ox; b.cy = b.h / 2 + b.oy; n.style.transformOrigin = b.cx + 'px ' + b.cy + 'px';
    });
    w.wake(); this.meas = true;
  }
  measure() {
    this.meas = false; const q = (n) => this.q(n); this.off = { shop: q('shop').offsetTop, shopH: q('shop').offsetHeight, game: q('game').offsetTop, gameH: q('game').offsetHeight, cart: q('cart').offsetTop, cartH: q('cart').offsetHeight, end: q('end').offsetTop };
    const b = q('gbox'); if (this.game && b.clientWidth && (this.game.cw !== b.clientWidth || this.game.ch !== b.clientHeight)) this.fitGame(b);
    const P = q('pile'); if (this.pileW && (this.pileW.o.x1 !== P.offsetWidth || this.pileW.o.fl !== P.offsetHeight - 14)) this.didUpdate();
  }
  /* ---------- skroll sahnasi (anime.js timeline) ---------- */
  build() {
    const { createTimeline, animate, stagger } = window.anime, q = (n) => this.q(n);
    const vw = this.vw = this.el.offsetWidth, vh = this.vh = this.el.offsetHeight, small = this.small = vw <= 760; this.measure();
    const ph = this.ph = Math.min(vh * .62, vw * 1.18), k = Math.max(.5, Math.min(1, vw / (1.5 * ph)));
    if (this.tl) this.tl.revert(); if (this.tl2) this.tl2.revert();
    const make = (len) => { const tl = createTimeline({ autoplay: false, defaults: { ease: 'linear' } }); tl.add({ z: 0 }, { z: 1, duration: len * 1000 }, 0); return tl; };
    /* K: [vaqt, qiymat, ease] nuqtalari bo'yicha bitta xossa */
    const K = (tl, el, prop, pts) => { if (!el) return; const u = prop.startsWith('translate') ? (v) => v + 'px' : (v) => v, kf = []; for (let i = 1; i < pts.length; i++) kf.push({ from: u(pts[i - 1][1]), to: u(pts[i][1]), duration: Math.max(1, (pts[i][0] - pts[i - 1][0]) * 1000), ease: pts[i][2] || 'linear' }); tl.add(el, { [prop]: kf }, pts[0][0] * 1000); };
    const TT = this.TT, D = 5.7, U = this.U = vh * .8, tl = this.tl = make(TT), H = vh / 100, W = vw / 100;
    K(tl, q('bg'), 'translateY', [[0, 0], [3.6, -18 * H], [7, -22 * H]]);
    K(tl, q('bg'), 'scale', [[0, 1], [3.3, 1.1], [7, 1.2]]);
    K(tl, q('bank'), 'translateY', [[0, 0], [1.25, -165 * H, 'in(1.3)'], [7, -165 * H]]);
    [0, 1, 2].forEach((i) => { const w = this.el.querySelector('[data-w="' + i + '"]'); w.style.display = 'inline-block'; K(tl, w, 'translateY', [[0, 0], [1.1, -(6 + i * 13) * H], [7, -(6 + i * 13) * H]]); K(tl, w, 'rotate', [[0, 0], [1.1, [-7, 5, -14][i]], [7, 0]]); });
    K(tl, q('far1'), 'translateY', [[0, 105 * H], [2.6, -60 * H], [7, -60 * H]]);
    K(tl, q('far2'), 'translateY', [[0, 118 * H], [.5, 100 * H], [3, -70 * H], [7, -70 * H]]);
    K(tl, q('rush1'), 'translateY', [[0, 150 * H], [.55, 130 * H], [1.45, -130 * H], [7, -130 * H]]);
    K(tl, q('rush2'), 'translateY', [[0, 150 * H], [1.5, 130 * H], [2.35, -120 * H], [7, -120 * H]]);
    K(tl, q('capa'), 'translateY', [[0, 125 * H], [.65, 115 * H], [1.15, (small ? 66 : 42) * H, 'out(2)'], [1.5, (small ? 58 : 30) * H], [2, -90 * H, 'in(2)'], [7, -90 * H]]);
    K(tl, q('capb'), 'translateY', [[0, 130 * H], [1.25, 120 * H], [1.75, (small ? 62 : 40) * H, 'out(2)'], [2.1, (small ? 55 : 28) * H], [2.6, -110 * H, 'in(2)'], [7, -110 * H]]);
    K(tl, q('capc'), 'translateY', [[0, 75 * H], [2.6, 75 * H], [3.15, 0, 'out(3)'], [3.75, 0], [4.2, -170 * H, 'in(2)'], [7, -170 * H]]);
    /* nok */
    K(tl, q('rig'), 'scale', [[0, small ? .82 : 1], [1.6, small ? .82 : .86], [2.6, k], [4.2, k]]);
    K(tl, q('rig'), 'translateY', [[0, 0], [1, 5 * H], [2.4, small ? -4 * H : -3 * H], [4.2, -3 * H]]);
    K(tl, q('pear'), 'rotate', [[0, 0], [.7, -9], [1.4, 11], [2.1, -7], [2.8, 0], [4.2, 0]]);
    K(tl, q('leaf'), 'rotate', [[0, 0], [.5, 26, 'out(2)'], [2.3, 30], [3, 0, 'inOut(2)'], [4.3, 0], [4.9, 34, 'out(2)'], [5.4, 40], [5.6, 0, 'out(2)'], [7, 0]]);
    /* qo'llar */
    const out = Math.max(1.05 * ph, vw * .62 / k);
    K(tl, q('hl'), 'translateX', [[0, -out], [2.25, -out], [3.2, .098 * ph, 'out(3)'], [3.65, .098 * ph], [4.15, -out, 'in(2)'], [7, -out]]);
    K(tl, q('hl'), 'translateY', [[0, .5 * ph], [2.25, .5 * ph], [3.2, 0, 'out(2)'], [3.65, 0], [4.15, .4 * ph, 'in(2)'], [7, .4 * ph]]);
    K(tl, q('hl'), 'rotate', [[0, 10], [2.25, 10], [3.2, 0, 'out(3)'], [7, 0]]);
    K(tl, q('hr'), 'translateX', [[0, out], [2.35, out], [3.3, -.088 * ph, 'out(3)'], [3.65, -.088 * ph], [4.15, out, 'in(2)'], [7, out]]);
    K(tl, q('hr'), 'translateY', [[0, -.5 * ph], [2.35, -.5 * ph], [3.3, 0, 'out(2)'], [3.65, 0], [4.15, -.4 * ph, 'in(2)'], [7, -.4 * ph]]);
    K(tl, q('hr'), 'rotate', [[0, 9], [2.35, 9], [3.3, 0, 'out(3)'], [7, 0]]);
    K(tl, q('ring'), 'opacity', [[0, 0], [3.28, 0], [3.3, .95], [3.75, 0], [7, 0]]);
    K(tl, q('ring'), 'scale', [[0, .5], [3.28, .5], [3.75, 2.3, 'out(3)'], [7, 2.3]]);
    /* bo'laklar */
    K(tl, q('whole'), 'opacity', [[0, 1], [4.2 + D, 1], [4.21 + D, 0], [6.3 + D, 0], [6.31 + D, 1], [TT, 1]]);
    K(tl, q('dark'), 'opacity', [[0, 0], [3.95 + D, 0], [4.35 + D, .93], [6.25 + D, .93], [6.6 + D, 0], [TT, 0]]);
    const g = .088 * ph;
    for (let i = 0; i < 6; i++) { const s = this.el.querySelector('[data-s="' + i + '"]'), a = 4.2 + D + Math.abs(i - 2.5) * .06, o = (i - 2.5) * g; K(tl, s, 'translateY', [[0, 0], [a, 0], [a + .6, o, 'out(4)'], [5.95 + D + i * .03, o], [6.3 + D, 0, 'in(3)'], [TT, 0]]); }
    K(tl, q('inh'), 'opacity', [[0, 0], [4.3 + D, 0], [4.55 + D, 1], [5.95 + D, 1], [6.1 + D, 0], [TT, 0]]);
    K(tl, q('inh'), 'translateY', [[0, 60], [4.3 + D, 60], [4.6 + D, 0, 'out(3)'], [TT, 0]]);
    const cx = vw / 2, cy = vh * .45 + 6 * H, S = .95 * ph;
    const L = [[.12, -2.5, .05, 1], [.4, -1.5, .17, -1], [.455, -.5, .185, 1], [.564, .5, .25, -1], [.674, 1.5, .275, 1]];
    this.el.querySelectorAll('[data-lab]').forEach((n, i) => {
        const [f, o, hw, side] = L[i], y = cy + (f - .5) * S + o * g * .95, gap = .43 * S, line = n.querySelector('i');
        if (!small) { n.style.top = (y - 17) + 'px'; n.style.left = side > 0 ? (cx + gap + 14) + 'px' : (cx - gap - 14 - 250) + 'px'; n.style.textAlign = side > 0 ? 'left' : 'right'; line.style.top = '16px'; line.style.width = (gap - hw * S) + 'px'; line.style[side > 0 ? 'right' : 'left'] = '100%'; line.style[side > 0 ? 'marginRight' : 'marginLeft'] = '12px'; line.style.transformOrigin = side > 0 ? '0 0' : '100% 0'; K(tl, line, 'scaleX', [[0, 0], [4.6 + D + i * .2, 0], [4.8 + D + i * .2, 1, 'out(3)'], [TT, 1]]); }
        const t = 4.6 + D + i * .2, end = small && i < 4 ? t + .2 : 5.9 + D;
        K(tl, n, 'opacity', [[0, 0], [t, 0], [t + .06, 1], [end, 1], [end + .05, 0], [TT, 0]]);
        K(tl, n, 'translateY', [[0, 26], [t, 26], [t + .18, 0, 'out(3)'], [TT, 0]]);
    });
    K(tl, q('rush3'), 'translateY', [[0, 150 * H], [4.25, 130 * H], [5.05, -130 * H], [TT, -130 * H]]);
    K(tl, q('scan'), 'translateX', [[0, .3 * vw], [9.45, .3 * vw], [9.85, .7 * vw, 'inOut(2)'], [TT, .7 * vw]]);
    K(tl, q('scan'), 'opacity', [[0, 0], [9.42, 0], [9.5, 1], [9.8, 1], [9.88, 0], [TT, 0]]);
    [[small ? 6.2 : 5.62, 6.98], [7.45, 8.1], [8.95, 9.6], [12.5, 13.15], [14.15, 99]].forEach(([a, b], i) => { const n = this.el.querySelector('[data-cap="' + i + '"]'), e = b > TT; K(tl, n, 'opacity', e ? [[0, 0], [a, 0], [a + .12, 1], [TT, 1]] : [[0, 0], [a, 0], [a + .12, 1], [b, 1], [b + .12, 0], [TT, 0]]); K(tl, n, 'translateY', e ? [[0, 70], [a, 70], [a + .3, 0, 'out(3)'], [TT, 0]] : [[0, 70], [a, 70], [a + .3, 0, 'out(3)'], [b, 0], [b + .15, -50, 'in(2)'], [TT, -50]]); });
    /* yakuniy sahna */
    const t2 = this.tl2 = make(1);
    K(t2, q('ebg'), 'translateY', [[0, 4 * H], [1, -4 * H]]);
    K(t2, q('erig'), 'scale', [[0, k * .7], [1, k, 'out(2)']]);
    K(t2, q('ehl'), 'translateX', [[0, -out], [.15, -out], [1, (.098 + this.eg.L) * ph, 'out(3)']]);
    K(t2, q('ehr'), 'translateX', [[0, out], [.15, out], [1, (-.088 + this.eg.R) * ph, 'out(3)']]);
    K(t2, q('epear'), 'translateY', [[0, -90 * H], [.6, 0, 'out(2)'], [1, 0]]);
    K(t2, q('ebank'), 'translateY', [[0, 24 * H], [.8, 0, 'out(3)'], [1, 0]]);
    if (!this.intro && !this.mq.matches && this.scr.scrollTop < 10) { animate(q('tilt'), { translateY: [-vh * .9, 0], rotate: [-24, 0], duration: 1700, ease: 'outBounce' }); }
    this.intro = true; this.dirty = false; this.cur = -1; this.drawn = null;
  }
  frame(dt, now) {
    const hit0 = (a, b) => (t) => Math.abs(b - a) < .8 && ((a < t && b >= t) || (a > t && b <= t));
    if (this.dirty) this.build(); else if (this.meas) this.measure();
    if (this.wall) { const m = this.scr.scrollHeight - this.vh; if (Math.abs(this.scr.scrollTop - m) > 1) { this.scr.scrollTop = m; this.cur = -1; } }
    const s = this.scr, y = s.scrollTop, calm = this.mq.matches, vh = this.vh, vw = this.vw;
    if (this.cur < 0) this.cur = y;
    const prev = this.cur; this.cur += (y - this.cur) * (calm ? 1 : 1 - Math.pow(.000008, dt / 1000)); if (Math.abs(y - this.cur) < .3) this.cur = y;
    const moved = Math.abs(this.cur - prev) > .01 || this.drawn !== this.cur; this.vel += ((this.cur - prev) / dt - this.vel) * .12;
    const U = this.U, TT = this.TT, sky = TT * U, off = this.off, c = this.cur;
    if (moved) {
      this.drawn = c;
      const p = Math.max(0, Math.min(TT, c / U)), was = this.p == null ? p : this.p; this.p = p;
      if (c < sky + vh * 1.2 || was < TT) { this.tl.seek(p * 1000); this.story(p, hit0(was, p)); }
      const hit = hit0(was, p);
      if (hit(3.2)) this.poke(1); if (hit(3.3)) this.poke(-1);
      if (hit(3.25)) this.bell([523, 659, 784, 1047], .05);
      for (let i = 0; i < 6; i++) if (hit(10 + i * .09)) this.pluck([262, 294, 330, 392, 440, 523][i]);
      if (hit(11.98)) this.knock(1); if (hit(4.6)) this.whoosh();
      /* navlar */
      const n = this.data.length, st = off.shop, span = off.shopH - vh, sp = Math.max(0, Math.min(1, (c - st) / span)) * (n - 1);
      const fl = Math.min(n - 2, Math.floor(sp)), fr = sp - fl, e = fr < .22 ? 0 : fr > .78 ? 1 : (fr - .22) / .56, x = fl + e * e * (3 - 2 * e);
      if (c > st - vh * 1.2 && c < st + span + vh * 1.2) {
        this.q('track').style.transform = 'translateX(' + (-x * vw) + 'px)';
        const a = this.data[Math.floor(Math.min(n - 1, x))].bg, b = this.data[Math.min(n - 1, Math.floor(x) + 1)].bg, m = x - Math.floor(x);
        this.shopCol = a.map((v, i) => v + (b[i] - v) * m); this.shopX = x;
        this.q('shopbg').style.background = 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * m)).join() + ')';
        const enter = Math.max(0, Math.min(1, (st - c) / vh));
        this.E.pp.forEach((im, i) => { const d = i - x + (i === 0 ? enter : 0); im.style.transform = 'translateY(' + (-d * vh * 1.05) + 'px) rotate(' + (d * -58) + 'deg)'; im.style.visibility = Math.abs(d) > 1.1 ? 'hidden' : 'visible'; });
        this.E.pt.forEach((im, i) => { im.style.transform = 'translateX(' + ((i - x) * vw * .28) + 'px)'; });
        const near = Math.round(x); if (this.near != null && near !== this.near && c > st) this.pluck([330, 392, 440, 523, 587][near]); this.near = near;
      }
      if (this.q('shopbg').scrollLeft) this.q('shopbg').scrollLeft = 0;
      const ep = Math.max(0, Math.min(1, (c - off.end + vh * .35) / (vh * 1.3)));
      if (ep > 0 || this.ep > 0) this.tl2.seek(ep * 1000);
      if (this.ep < .93 && ep >= .93) this.bell([392, 523, 659, 1047], .07); this.ep = ep;
      /* balandlik */
      const fall = Math.min(1, c / (U * 6.6)), max = s.scrollHeight - vh, e0 = off.end - vh * .5, up = Math.max(0, (c - e0) / Math.max(1, max - e0)), alt = Math.round((up > 0 ? up : 1 - fall) * 900) * 10;
      if (alt !== this.alt) { const mk = this.q('mark'); mk.textContent = alt ? this.fmt(alt) + '\u00a0' + X.t('m') : X.t('ground'); mk.style.top = (100 - alt / 90) + '%'; if (Math.floor(alt / 200) !== Math.floor((this.alt || 0) / 200)) this.tick(900 + alt / 6, .035); this.alt = alt; }
    }
    if (this.windG) { const v = Math.min(1, Math.abs(this.vel) / 5), air = c < off.game - vh * .4 ? 1 : .35; this.windG.gain.setTargetAtTime(v * .34 * air, this.ac.currentTime, .09); this.windF.frequency.setTargetAtTime(260 + v * 1500, this.ac.currentTime, .12); }
    /* sichqoncha: nok egilishi va nishon */
    if (!calm && this.mx > -50) {
      this.tx += ((this.mx / vw - .5) - this.tx) * .07; this.ty += ((this.my / vh - .5) - this.ty) * .07;
      const r = this.q('rig'); r.style.marginLeft = (this.tx * -14) + 'px'; r.style.marginTop = (this.ty * -18) + 'px';
      this.q('bg').style.marginLeft = '0px'; this.q('erig').style.marginLeft = (this.tx * -26) + 'px';
    }
    const busy = this.hold || this.moved && now - this.moved < 2600;
    this.press = this.hold ? 1 : Math.max(0, this.press - dt / 360); if (this.fx) this.fx.press = this.press;
    const ig = c > off.game - vh * .6 && c < off.game + off.gameH - vh * .4; if (ig !== this.inGame) { this.inGame = ig; this.el.classList.toggle('ingame', ig); }
    if (c > off.shop && c > off.game - vh * 1.6 && c < off.cart + vh * .1 && !this.wall) { const g = this.arcade(); g.seen = this.inGame; if (!this.inGame) g.key = 0; if (c > off.game - vh && c < off.game + off.gameH) g.frame(Math.min(.05, dt / 1000)); }
    if (this.fx && this.fx.ok && !calm) { const s1 = now / 1000, gx = busy ? this.mx / vw : .5 + .34 * Math.sin(s1 * .47) * Math.cos(s1 * .19), gy = busy ? this.my / vh : .46 + .28 * Math.sin(s1 * .61 + 1); this.fx.stir(gx, gy, vw / vh, dt / 1000); this.fx.pace(dt); }
    this.live(dt, now, calm); if (!calm && this.fc !== undefined) this.flap(now);
    if (!calm) this.react(dt, now, busy);
    if (this.fine) this.cross(dt, calm);
    if (c > off.cart - vh * .75 && c < off.cart + off.cartH) this.physics(dt, calm);
  }
  /* sahna qatlamlari sichqonchaga va vaqtga javob beradi */
  react(dt, now, busy) {
    const c = this.cur, vw = this.vw, vh = this.vh, t = now / 1000, h = Math.min(.033, dt / 1000), st = this.st || {}, p = this.p || 0, shop = this.off.shop, game = this.off.game, cart = this.off.cart, end = this.off.end, f = (n) => n.toFixed(2);
    const scene = this.scene = c > end - vh * .6 ? 'sky' : c > cart - vh * .5 ? 'shop' : c > game - vh * .5 ? 'arcade' : c > shop - vh * .5 ? 'shop' : st.m3 > .5 ? 'stall' : st.m2 > .5 ? 'factory' : st.m1 > .5 ? 'meadow' : 'sky';
    if (this.air) this.air.step(h, { scene, x: this.mx, y: this.my, w: vw, h: vh, on: !!busy, v: this.vel });
    const mvx = this.pmx == null || !busy ? 0 : this.mx - this.pmx, mvy = this.pmy == null || !busy ? 0 : this.my - this.pmy; this.pmx = this.mx; this.pmy = this.my;
    /* sahifa surilganda kursor ostidagi narsa yangilanadi */
    if (this.fine && Math.abs(c - (this.hc || 0)) > 24 && now - (this.ht || 0) > 140) { this.hc = c; this.ht = now; const a = this.el.getBoundingClientRect(), k = this.k || 1, o = this.el.getRootNode().elementFromPoint(this.mx * k + a.left, this.my * k + a.top), n = o && o.closest ? o.closest('button,input,[data-hit]') : null; if (n !== this.hot) this.hot = n; }
    if (!this.wob) return; const X = this.sx2, Y = this.sy2; X.to = this.tx * 2; Y.to = this.ty * 2; X.step(h); Y.step(h);
    /* sarlavha so'zlari kursordan qochadi */
    if (p < 1.3 && c < shop) { const a = this.el.getBoundingClientRect(), k = this.k || 1, rs = this.E.w.map((n) => n.getBoundingClientRect()); this.wrd.forEach((w, i) => { const r = rs[i], dx = (r.left + r.width / 2 - a.left) / k - this.mx, dy = (r.top + r.height / 2 - a.top) / k - this.my, d = Math.hypot(dx, dy * 1.8) || 1, R = r.width / k * .5 + 120, g = busy && d < R ? 1 - d / R : 0; w.x.to = dx / d * g * 46; w.y.to = dy / d * g * 60 + Math.sin(t * 1.3 + i) * 3; w.x.step(h); w.y.step(h); const n = this.E.w[i]; n.style.translate = f(w.x.x) + 'px ' + f(w.y.x) + 'px'; n.style.rotate = f(w.x.x * .10) + 'deg'; }); }
    this.scatter(h, mvx, mvy);
    if (c < shop) {
      this.E.cap.forEach((n, i) => { n.style.translate = f(X.x * -16) + 'px ' + f(Y.x * -12 + Math.sin(t * .9 + i) * 5) + 'px'; });
      if (p > 7.2 && p < 14.7) { const a = f(X.x * 9 + Math.sin(t * 1.1) * 3) + 'px ' + f(Y.x * 7 + Math.sin(t * 1.5) * 4) + 'px'; ['h1', 'h1k', 'h2', 'h2k'].forEach((n) => { this.q(n).style.translate = a; }); const c1 = (v) => Math.max(0, Math.min(1, v)), g = Math.max(c1((p - 7.72) / .12) * c1((8.88 - p) / .12), c1((p - 12.78) / .12) * c1((14.16 - p) / .12)); this.q('rig').style.translate = f((X.x * 9 + Math.sin(t * 1.1) * 3) * g) + 'px ' + f((Y.x * 7 + Math.sin(t * 1.5) * 4) * g) + 'px'; } else this.q('rig').style.translate = '0px 0px';
      if (p > 8 && p < 13.8) {
        const mv = this.lastB == null ? 0 : (this.beltB || 0) - this.lastB; this.lastB = this.beltB || 0; this.ridV = (this.ridV || 0) * .9 + mv * .1;
        this.E.ride.forEach((n, i) => { n.style.transformOrigin = '50% 96%'; n.style.rotate = f(Math.sin(t * 2.1 + i * 1.7) * .9 - this.ridV * 1.6) + 'deg'; n.style.scale = '1 ' + f(1 + Math.sin(t * 2.6 + i) * .008 + Math.abs(this.ridV) * .004); });
        this.E.gear.forEach((n, i) => { n.style.rotate = f(Math.sin(t * 1.7 + i * 2) * 5) + 'deg'; });
        const w = this.q('work'); w.style.translate = f(X.x * -13) + 'px ' + f(Math.sin(t * 1.4) * 4 + Y.x * -5) + 'px'; w.style.transformOrigin = '50% 100%'; w.style.scale = '1 ' + (1 + Math.sin(t * 1.4) * .006).toFixed(4);
      }
    }
    /* do'kondagi noklar: kursor tekkanda tebranadi */
    if (c > shop - vh && c < game) this.wob.forEach((w, i) => { const n = this.E.pp[i]; if (n.style.visibility === 'hidden') return; if (this.hot === n) { w.v = Math.max(-90, Math.min(90, w.v + mvx * 1.1)); } w.to = X.x * 5 + Math.sin(t * .9 + i) * 1.6; w.step(h); n.style.rotate = f(w.x) + 'deg'; n.style.scale = f(1 + Math.min(.05, Math.abs(w.v) * .0004)) + ' ' + f(1 - Math.min(.04, Math.abs(w.v) * .0003)); n.style.marginLeft = f(X.x * 26) + 'px'; n.style.marginTop = f(Y.x * 18 + Math.sin(t * 1.2 + i) * 7) + 'px'; });
    /* magnit tugmalar */
    const b = this.hot && this.hot.tagName === 'BUTTON' ? this.hot : null; if (this.mag && this.mag !== b) { this.mag.style.translate = ''; this.mag = null; }
    if (b && busy) { this.mag = b; const r = b.getBoundingClientRect(), a = this.el.getBoundingClientRect(), k = this.k || 1, o = b.__o || (b.__o = [0, 0]), cx = (r.left + r.width / 2 - a.left) / k - o[0], cy = (r.top + r.height / 2 - a.top) / k - o[1]; o[0] += ((this.mx - cx) * .28 - o[0]) * .2; o[1] += ((this.my - cy) * .34 - o[1]) * .2; b.style.translate = f(o[0]) + 'px ' + f(o[1]) + 'px'; }
  }
  /* jonli fon va nok fizikasi */
  live(dt, now, calm) {
    const c = this.cur, vh = this.vh, vw = this.vw, p = this.p || 0, fx = this.fx, o = this.off, inEnd = this.ep > .02 && c > o.end - vh, inSky = c < o.shop, inCart = c > o.cart - vh && c < o.cart + vh, inGame = c > o.game - vh && c < o.game + o.gameH, inShop = c > o.shop - vh * 1.3 && c < o.game;
    if (fx && fx.ok && (inSky || inEnd || inShop || inGame || inCart) && (!calm || this.drawn2 !== c || this.calmN < 40)) {
      this.calmN = this.drawn2 === c ? (this.calmN || 0) + 1 : 0; this.drawn2 = c; fx.size(vw, vh);
      const v = vw / vh, t = calm ? 4 : now / 1000, ms = calm ? [0, 0] : [this.tx, this.ty], k = Math.min(1, p / 4);
      const GL = window.NokGL, e = Math.min(1, Math.max(0, this.ep || 0)), g = this.st || {}, vel = Math.max(-1, Math.min(1, this.vel / 7)), bk = this.sp ? this.sp.bk.x : 0, lamp = this.fine ? 1 : .35, wing = fx.ready('skyw') ? 1 : 0, sky = fx.ready('sky') && fx.ready('skym') && (wing || now > 9000);
      const copy = (n) => { const q = this.q(n); if (q.width !== fx.cv.width || q.height !== fx.cv.height) { q.width = fx.cv.width; q.height = fx.cv.height; } else this.C2[n].clearRect(0, 0, q.width, q.height); this.C2[n].drawImage(fx.cv, 0, 0); };
      const paint = (n, x, col, lm) => { fx.clear(); fx.draw({ tex: 'sky', cam: GL.cam(1.7778, v, x, .5, 1.25), kind: 4, col, ms, t, lamp: lm }); copy(n); };
      if (fx.ready('sky')) {
        if (inShop && this.shopCol) paint('sgl', .5 + (this.shopX - 2) * .05, this.shopCol, lamp * Math.max(.3, 1.15 - (this.shopCol[0] + this.shopCol[1] + this.shopCol[2]) / 640));
        if (inGame) paint('agl', .5, [62 + 16 * Math.sin(t * .23), 26, 118 + 14 * Math.sin(t * .17 + 1)], lamp * .9);
        if (inCart) paint('cgl', .56, [191, 211, 219], lamp * .3);
      }
      if (inEnd) { if (sky) { fx.clear(); fx.draw({ tex: 'sky', mask: 'skym', alt: 'skyw', glow: wing, cam: GL.cam(1.7778, v, .5, .56 - .02 * e, 1.22 - .1 * e), kind: 0, vel, ms, t, lamp }); copy('egl'); } }
      else if (inSky) {
        fx.clear();
        if (p > 2.2) { this.scene2(1); this.scene2(2); } if (p > 5) this.scene2(3); if (p > 8) this.scene2(4);
        if (sky && (g.m1 == null || g.m1 < 1 || !fx.ready('nwd'))) fx.draw({ tex: 'sky', mask: 'skym', alt: 'skyw', glow: wing, cam: GL.cam(1.7778, v, .5, .5 + .075 * k + Math.max(0, p - 4.1) * .12, 1.16 + .12 * k), kind: 0, vel, ms, t, lamp });
        if (g.m1 > 0 && g.m2 < 1) fx.draw({ tex: 'nwd', alt: 'nwu', cam: g.cn, kind: 1, mix: g.m1, eyes: g.eyes, bonk: bk, hot: [.758, .555], ms, t, lamp: lamp * .6 });
        if (g.m2 > 0 && g.m3 < 1) fx.draw({ tex: 'fac', cam: g.cf, kind: 2, mix: g.m2, ms, t, lamp: lamp * .75 });
        if (g.m3 > 0) fx.draw({ tex: 'stall', cam: g.cs, kind: 3, mix: g.m3, glow: g.glow, hot: this.slot, ms, t, lamp });
        if (this.fbOn) { this.fbOn = false; this.E.fb.forEach((n) => { n.style.opacity = 0; }); }
      }
    } else if ((!fx || fx.dead) && inSky && this.st) { this.fbOn = true; [['nwd', this.st.cn, this.st.m1], ['fac', this.st.cf, this.st.m2], ['stall', this.st.cs, this.st.m3]].forEach(([n, a, m]) => { const im = this.el.querySelector('[data-fb=' + n + ']'), w = vw / a[2], h = vh / a[3]; im.style.width = w + 'px'; im.style.height = h + 'px'; im.style.transform = 'translate(' + (vw / 2 - a[0] * w) + 'px,' + (vh / 2 - a[1] * h) + 'px)'; im.style.opacity = m; }); }
    const S = this.sp; if (!S || calm || !(inSky || inEnd)) return;
    const ph = this.ph, ac = Math.max(-1.6, Math.min(1.6, this.vel - (this.lv || 0))); this.lv = this.vel;
    S.y.v -= ac * 120; S.r.v += ac * 26; S.leaf.v -= ac * 60 + (this.mx - (this.lmx || this.mx)) * .06; this.lmx = this.mx;
    if (this.drag) { const L = .5 * ph, dx = this.mx - this.drag.x, dy = this.my - this.drag.y, d = Math.hypot(dx, dy) || 1, m = L * (1 - Math.exp(-d / L)) / d; S.x.to = dx * m; S.y.to = dy * m; S.x.k = S.y.k = 380; S.x.d = S.y.d = 26; S.r.to = Math.max(-34, Math.min(34, S.x.x / ph * 70)); } else { S.x.to = S.y.to = S.r.to = 0; S.x.k = S.y.k = 58; S.x.d = S.y.d = 3.6; }
    const s = now / 1000, near = p > 2.2 && p < 3.8 || inEnd;
    S.lx.to = S.x.x * .3 + this.tx * 26 + Math.sin(s * 1.1) * 4; S.ly.to = S.y.x * .3 + this.ty * 22 + Math.sin(s * .8) * 6;
    S.rx.to = S.x.x * .3 + this.tx * 26 + Math.sin(s * .9 + 2) * 4; S.ry.to = S.y.x * .3 + this.ty * 22 + Math.sin(s * 1.2 + 1) * 6;
    S.leaf.to = Math.sin(s * 2.1) * 3 - S.x.v * .012;
    const touch = p > 3.12 && p < 3.72 || inEnd && this.ep > .9, h = Math.min(.04, dt / 1000) / 4;
    for (let i = 0; i < 4; i++) {
      if (touch) [[-.306, .212, S.lx, S.ly, 'hitL'], [.208, -.112, S.rx, S.ry, 'hitR']].forEach(([tx, ty, hx, hy, id]) => {
          const E = inEnd ? this.eg : null, ax = tx + (E ? id === 'hitL' ? E.L : E.R : 0) + hx.x / ph, ay = ty + hy.x / ph; let on = false;
          (E ? E.C : [[0, .17, .272], [0, -.1, .152]]).forEach(([cx, cy, R]) => { const dx = cx + S.x.x / ph - ax, dy = cy + S.y.x / ph - ay, d = Math.hypot(dx, dy) || 1, o = R + .014 - d; if (o > 0) { on = true; const f = o * ph * 900 * h, nx = dx / d, ny = dy / d; S.x.v += nx * f; S.y.v += ny * f; S.r.v += nx * f * .16 - ny * f * .05 * Math.sign(dx); hx.v -= nx * f * 1.2; hy.v -= ny * f * 1.2; } });
          if (on && !this[id]) { const hard = Math.min(1, Math.hypot(S.x.v, S.y.v) / 500); if (hard > .12) { this.knock(hard); S.sq.v += hard * 3; } } this[id] = on;
      });
      for (const n in S) S[n].step(h);
    }
    const f = (n) => n.toFixed(2), q = Math.max(-.25, Math.min(.25, S.sq.x)), tr = 'translate(' + f(S.x.x) + 'px,' + f(S.y.x) + 'px) rotate(' + f(S.r.x) + 'deg) scale(' + f(1 + q) + ',' + f(1 - q) + ')', lt = 'translate(' + f(S.lx.x) + 'px,' + f(S.ly.x) + 'px) rotate(' + f(S.ly.x * .05) + 'deg)', rt = 'translate(' + f(S.rx.x) + 'px,' + f(S.ry.x) + 'px) rotate(' + f(-S.ry.x * .05) + 'deg)';
    if (inSky) { this.q('phys').style.transform = tr; this.q('leafp').style.transform = 'rotate(' + f(S.leaf.x) + 'deg)'; if (near) { this.q('hlp').style.transform = lt; this.q('hrp').style.transform = rt; } }
    if (inEnd) { this.q('ephys').style.transform = tr; this.q('ehlp').style.transform = lt; this.q('ehrp').style.transform = rt; }
  }
  /* hikoya: Nyuton, zavod, rasta. t - skroll vaqti */
  story(t, hit) {
    const vw = this.vw, vh = this.vh, ph = this.ph, small = this.small, v = vw / vh, GL = window.NokGL;
    const cl = (a) => Math.max(0, Math.min(1, a)), sg = (a, b) => cl((t - a) / (b - a)), io = (q) => q * q * (3 - 2 * q), o3 = (q) => 1 - Math.pow(1 - q, 3), lp = (a, b, q) => a + (b - a) * q;
    const key = (K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lp(K[i - 1][1], K[i][1], io((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
    const cam = GL ? GL.cam : (a, b, x, y) => [x, y, 1, 1], A = this.arN, F = this.arF, R = this.arS;
    const st = this.st = { m1: sg(4.4, 5.05), m2: sg(8, 8.55), m3: sg(13.2, 13.8), eyes: sg(5.5, 5.54) * (1 - sg(6.25, 6.4)), glow: io(sg(14.1, 14.4)) };
    st.cn = cam(A, v, key([[4.2, .74], [5.7, .74], [6.2, .62], [7.2, .3], [7.8, .2]]), key([[4.2, .1], [5.35, .52], [6.15, .58], [7.1, .72], [7.8, .84], [8.5, .6]]), key([[4.2, 1.06], [5.5, 1.04], [7, 1.12], [7.8, 1.95]]));
    st.cf = cam(F, v, key([[8, .42], [9.7, .5], [12.2, .5], [13.4, .6]]), key([[8, .42], [9, .5]]), key([[8, 1.35], [9, 1.12], [12.3, 1.12], [13.4, 1.25]]));
    st.cs = cam(R, v, small ? .5 : key([[13.2, .46], [14.3, .47], [15.6, .5]]), key([[13.2, .4], [14.2, .52], [15.6, .58]]), key([[13.2, 1.05], [14.2, 1.12], [15.6, small ? 1.3 : 1.5]]));
    if (t < 4.2) { ['h1', 'h2', 'h1k', 'h2k', 'belt', 'work'].forEach((n) => { this.q(n).style.visibility = 'hidden'; }); ['hl', 'hr', 'ring'].forEach((n) => { this.q(n).style.visibility = 'visible'; }); this.flies(null); return; }
    ['hl', 'hr', 'ring'].forEach((n) => { this.q(n).style.visibility = 'hidden'; });
    const at = (c, x, y) => [((x - c[0]) / c[2] + .5) * vw, ((y - c[1]) / c[3] + .5) * vh], kS = Math.max(.5, Math.min(1, vw / (1.5 * ph)));
    /* Nyuton sahnasi: nok markazi rasm koordinatasida */
    const hx = this.head[0], hy = this.head[1], gy = this.head[2], pN = .118 * vh / st.cn[3] / ph;
    let X, Y, s, rr = 0;
    const X0 = vw / 2, Y0 = vh * .42 + .17 * ph * kS;
    if (t < 5.5) { const h = at(st.cn, hx, hy), q = io(sg(4.2, 5)), z = sg(4.95, 5.5); X = lp(X0, h[0], q) + Math.sin(sg(4.2, 5.5) * 9) * 14 * (1 - z); Y = lp(lp(Y0, vh * .24, q), h[1], z * z); s = lp(kS, pN, io(sg(4.2, 5.3))); rr = 360 * io(sg(4.25, 5.5)); }
    else if (t < 7.85) {
      let u, w; const roll = (x) => -300 - 420 * (.43 - x) / .225;
      if (t < 5.78) { const q = sg(5.5, 5.78); u = hx; w = hy - .05 * 4 * q * (1 - q); rr = 14 * Math.sin(q * 6.28) * (1 - q); }
      else if (t < 6.12) { const q = sg(5.78, 6.12); u = hx - .012 * q * q; w = hy; rr = 5 * Math.sin(q * 11) * (1 - q) - 20 * q * q; }
      else if (t < 6.6) { const q = sg(6.12, 6.6); u = lp(hx - .012, .43, q); w = lp(hy, gy, q * q) - .045 * Math.sin(Math.PI * q); rr = lp(-20, -300, q); }
      else if (t < 6.86) { const q = sg(6.6, 6.86); u = lp(.43, .33, q); w = gy - .075 * 4 * q * (1 - q); rr = roll(u); }
      else if (t < 7.03) { const q = sg(6.86, 7.03); u = lp(.33, .272, q); w = gy - .024 * 4 * q * (1 - q); rr = roll(u); }
      else { const q = sg(7.03, 7.35); u = lp(.272, .205, 1 - (1 - q) * (1 - q)); w = gy; rr = roll(u); }
      [X, Y] = at(st.cn, u, w); s = pN;
    }
    /* zavod */
    const pF = Math.min(.37 * vh, .8 * vw), sF = pF / ph, bT = .74 * vh, bY = bT - .255 * pF + .008 * vh, B = vw * (.23 * io(sg(8.95, 9.6)) + .22 * io(sg(12.3, 12.72))), bx = .27 * vw + B, cS = small ? .7 : .95;
    if (t >= 7.85 && t < 12.95) {
      const g = at(st.cn, .205, gy), q = io(sg(7.85, 8.5)), z = sg(8.5, 8.85); X = lp(lp(g[0], .31 * vw, q), .27 * vw, io(z)) + B; Y = lp(lp(g[1], .42 * vh, q), bY, z * z); s = lp(pN, sF, q); rr = Math.sin(sg(7.85, 8.85) * 12) * 5 * (1 - z) * q;
      const ex = io(sg(9.62, 10)) * (1 - io(sg(12.02, 12.32))); X = lp(X, vw / 2, ex); Y = lp(Y, vh * (.45 + (small ? -.02 : .06)) + .17 * ph * cS, ex); s = lp(s, cS, ex);
    }
    /* rasta */
    if (t >= 12.95) { const a = at(st.cs, this.slot[0], this.slot[1]), pS = this.slotH * vh / st.cs[3] / ph, q = io(sg(12.95, 13.9)), z = sg(13.9, 14.12); X = lp(.72 * vw, a[0], q); Y = lp(lp(bY, a[1] - .13 * vh, io(sg(12.95, 13.45))), a[1], z * z); if (t < 13.45) Y = lp(bY, a[1] - .13 * vh, io(sg(12.95, 13.45))); s = lp(sF, pS, q); rr = Math.sin(sg(12.95, 14.1) * 11) * 5 * (1 - z); }
    const rig = this.q('rig'), pear = this.q('pear'); rig.style.transform = 'translate(' + (X - vw / 2 + .012 * ph * s) + 'px,' + (Y - vh * .45 - .17 * ph * s) + 'px) scale(' + s + ')'; pear.style.transformOrigin = '48% 67%'; pear.style.transform = 'rotate(' + rr + 'deg)';
    /* qo'llar: tasvirdagi nok markazi (gx, gy), nok bo'yi / rasm eni = gk */
    const hand = (n, dx, dy, on) => { [n + 'k', n].forEach((i) => { const e = this.q(i); e.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; const w = s * ph / this.grip[2], hh = w * this.grip[3]; const L = 1.52 * w, a0 = .441, up = Y + dy - L * Math.cos(a0), ex = Math.max(0, Math.min(.75, Math.asin(Math.max(0, Math.min(1, (vw - X - dx + 14) / L))) - a0)) * Math.max(0, Math.min(1, 1 + up / (.1 * vh))); e.style.width = w + 'px'; e.style.transform = 'translate(' + (X + dx - this.grip[0] * w) + 'px,' + (Y + dy - this.grip[1] * hh) + 'px) rotate(' + (rr * .5 + ex * 57.3) + 'deg)'; e.style.transformOrigin = this.grip[0] * 100 + '% ' + this.grip[1] * 100 + '%'; }); };
    const i1 = 1 - o3(sg(7.3, 7.66)), o1 = io(sg(8.92, 9.24)), i2 = 1 - o3(sg(12.4, 12.74)), o2 = io(sg(14.2, 14.5)), m1 = i1 + o1, m2 = i2 + o2;
    hand('h1', m1 * .85 * vw, m1 * -.34 * vh, t > 7.3 && t < 9.24);
    hand('h2', m2 * .7 * vw, m2 * -.42 * vh, t > 12.4 && t < 14.5);
    /* bulut: bo'sh kaftni yopadi, tarqalganda nok qo'lda turadi */
    const pf = this.q('puff'), first = t < 11, tp = first ? sg(7.64, 7.96) : sg(12.72, 13.02), gt = first ? sg(8.8, 8.92) : sg(14.1, 14.2), po = Math.max(1 - tp, io(gt)), mm = first ? m1 : m2, pon = first ? t > 7.3 && t < 9.24 : t > 12.4 && t < 14.5; pf.style.visibility = pon && po > .01 ? 'visible' : 'hidden';
    if (pon) { const wd = s * ph * 1.75; pf.style.width = wd + 'px'; pf.style.opacity = po; pf.style.transform = 'translate(' + (X + mm * (first ? .85 : .7) * vw - wd * .47) + 'px,' + (Y + mm * -(first ? .34 : .42) * vh - wd * .56) + 'px) scale(' + (gt > 0 ? .7 + .3 * io(gt) : 1 + .7 * o3(tp)) + ') rotate(' + (tp * 24 - gt * 14) + 'deg)'; }
    /* lenta va ishchi */
    const be = 1 - o3(sg(8.3, 8.72)) + io(sg(13.2, 13.6)), belt = this.q('belt'), on = be < 1 && t < 13.7; belt.style.visibility = on ? 'visible' : 'hidden'; this.beltB = B;
    if (on) { belt.style.transform = 'translateY(' + (be * .5 * vh) + 'px)'; this.q('ride').style.transform = 'translateX(' + bx + 'px)'; this.q('slat').style.backgroundPositionX = B + 'px'; this.E.gear.forEach((g) => { g.style.transform = 'rotate(' + (B / (vh * .095) * 57.3 * g.getAttribute('data-gear')) + 'deg)'; }); const step = Math.floor(B / 74); if (step !== this.bs) { this.bs = step; this.tick(420, .06); } }
    const wk = this.q('work'), wo = 1 - o3(sg(12.1, 12.55)), wd = io(sg(13.2, 13.55)); wk.style.visibility = t > 12.1 && t < 13.6 ? 'visible' : 'hidden'; if (t > 12.1 && t < 13.6) wk.style.transform = 'translate(' + ((small ? .5 : .56) * vw - .39 * vh + wo * .6 * vw) + 'px,' + (.055 * vh + wd * vh) + 'px) rotate(' + (3 * Math.sin(sg(12.55, 13.1) * 9.4)) + 'deg)';
    this.flies(st.m1 > .6 && st.m2 < .5 ? st.cn : null);
    /* zarbalar */
    const S = this.sp, calm = this.mq.matches;
    if (hit(5.5)) { this.knock(1.6); this.tone(330, { to: 140, g: .22, d: .4, type: 'triangle', rev: true }); if (S && !calm) { S.bk.v += 13; S.sq.v += 4; } this.burst(X, Y + .2 * ph * s, 9, 'star'); this.burst(X, vh * .06, 14, 'leaf'); }
    if (hit(6.6)) { this.knock(1.1); if (S && !calm) S.sq.v += 3.4; this.burst(X, Y + .25 * ph * s, 12, 'grass'); }
    if (hit(6.86)) { this.knock(.6); if (S && !calm) S.sq.v += 1.8; this.burst(X, Y + .25 * ph * s, 6, 'grass'); }
    if (hit(7.8) || hit(12.84)) { this.puff({ f: 900, g: .25, d: .12 }); if (S && !calm) S.sq.v += 1.4; }
    if (hit(8.86)) { this.knock(1); this.tone(180, { g: .12, d: .5, type: 'square', rev: true }); if (S && !calm) S.sq.v += 2.4; }
    if (hit(9.5)) this.tone(880, { to: 1760, g: .08, d: .5, rev: true });
    if (hit(14.12)) { this.bell([523, 659, 784, 1047, 1319], .06); if (S && !calm) S.sq.v += 2.6; this.burst(X, Y, 16, 'star'); }
  }
  flies(c) {
    this.fc = c;
  }
  flap(now) {
    const c = this.fc, vw = this.vw, vh = this.vh, t = now / 1000;
    this.E.fly.forEach((n, i) => { if (!c) { n.style.visibility = 'hidden'; return; } const u = [.30, .52][i] + .05 * Math.sin(t * .5 + i * 3) + .02 * Math.sin(t * 1.7), w = [.62, .56][i] + .035 * Math.sin(t * .8 + i) + .01 * Math.sin(t * 3.1), f = .35 + .65 * Math.abs(Math.sin(t * 9 + i)); n.style.visibility = 'visible'; n.style.transform = 'translate(' + ((u - c[0]) / c[2] + .5) * vw + 'px,' + ((w - c[1]) / c[3] + .5) * vh + 'px) rotate(' + (14 * Math.sin(t * .7 + i * 2)) + 'deg)'; n.querySelector('[data-w1]').setAttribute('transform', 'scale(' + f + ',1)'); n.querySelector('[data-w2]').setAttribute('transform', 'scale(' + f + ',1)'); });
  }
  poke(d) {
    const S = this.sp; if (!S || this.mq.matches) return; S.x.v += d * 520; S.r.v += d * 70; S.y.v -= 120; S.sq.v += 2.4; (d > 0 ? S.lx : S.rx).v -= d * 260; this.knock(.8);
    const r = this.q('rig').getBoundingClientRect(), a = this.el.getBoundingClientRect(), k = (this.k || 1), sc = Math.min(1, this.vw / (1.5 * this.ph)); this.burst((r.left - a.left) / k + (d > 0 ? -.3 : .21) * this.ph * sc, (r.top - a.top) / k + (d > 0 ? .21 : -.11) * this.ph * sc, 12);
  }
  cross(dt, calm) {
    const f = calm ? 1 : 1 - Math.pow(1e-11, dt / 1000);
    let w = 34, h = 34, x = this.mx - 17, y = this.my - 17, tip = '';
    if (this.hot && this.hot.isConnected) {
      tip = this.hot.getAttribute('data-tip') || '';
      if (!this.hot.hasAttribute('data-hit')) { const a = this.el.getBoundingClientRect(), r = this.hot.getBoundingClientRect(), k = this.k || 1; w = r.width / k + 14; h = r.height / k + 14; x = (r.left - a.left) / k - 7; y = (r.top - a.top) / k - 7; } else { w = h = 74; x = this.mx - 37; y = this.my - 37; }
    }
    if (!this.box) this.box = { x, y, w, h };
    const b = this.box; b.x += (x - b.x) * f; b.y += (y - b.y) * f; b.w += (w - b.w) * f; b.h += (h - b.h) * f;
    const cb = this.q('cb'); cb.style.transform = 'translate(' + b.x + 'px,' + b.y + 'px)'; cb.style.width = b.w + 'px'; cb.style.height = b.h + 'px';
    this.q('cx').style.transform = 'translateX(' + this.mx + 'px)'; this.q('cy').style.transform = 'translateY(' + this.my + 'px)';
    const ct = this.q('ct'); if (tip) ct.textContent = tip; ct.style.opacity = tip ? 1 : 0;
  }
  down(e) {
    if (!this.wall && this.wantSound === undefined && !(e.target.closest && e.target.closest('[data-snd]'))) this.sound(true);
    this.onMove(e); if (this.fx && !this.mq.matches) this.fx.ripple(this.mx / this.vw, this.my / this.vh);
    const t = e.target.closest && e.target.closest('[data-hit]'), hit = t && t.getAttribute('data-hit'), btn = e.target.closest && e.target.closest('button');
    if (hit === 'game') { const g = this.arcade(); if (e.pointerType === 'mouse') { if (e.button === 0) g.drop(); } else { const r = t.getBoundingClientRect(), k = this.k || 1, w = g.where((e.clientX - r.left) / k, (e.clientY - r.top) / k); if (w.i !== g.act) g.bay(w.i); g.point((e.clientX - r.left) / k, (e.clientY - r.top) / k); } return; }
    if (hit === 'pile') { const w = this.pileW, r = this.q('pile').getBoundingClientRect(), k = this.k || 1, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, b = w.at(x, y); this.knock(.7); if (b && e.pointerType === 'mouse') { const c = Math.cos(-b.a), s = Math.sin(-b.a), dx = x - b.x, dy = y - b.y; w.pin = { b, x: dx * c - dy * s, y: dx * s + dy * c, tx: x, ty: y }; e.preventDefault(); } else if (b) { b.vy -= 620; b.vx += (b.x - x) * 9; b.w += Math.random() * 6 - 3; w.wake(); } return; }
    if (t && window.anime) {
      if (hit === 'pear' && e.pointerType !== 'touch' && this.sp) { this.drag = { x: this.mx - this.sp.x.x, y: this.my - this.sp.y.x }; e.preventDefault(); }
      this.knock(1.2); this.burst(this.mx, this.my, 16);
      if (hit === 'pear' && this.sp && !this.mq.matches) { this.sp.sq.v += 3.6; this.sp.r.v += this.mx > this.vw / 2 ? -60 : 60; this.sp.leaf.v += 160; }
    } else if (!btn && this.scene === 'sky' && !this.mq.matches) { this.hold = true; if (this.air) this.air.scatter(this.mx, this.my, 16); this.puff({ f: 420, to: 150, g: .5, d: .7, a: .05, q: .6 }); }
    else if (window.anime) this.burst(this.mx, this.my, 5);
  }
  /* bosilganda bulutlar kursordan qochadi, qo‘yib yuborilgach sekin qaytadi */
  scatter(h, mvx, mvy) {
    if (!this.cl) return; const go = this.press > 0 && this.scene === 'sky'; if (!go && !this.clOn) return;
    if (this.hold && this.air && Math.hypot(mvx, mvy) > 7) this.air.scatter(this.mx, this.my, 1);
    const a = this.el.getBoundingClientRect(), k = this.k || 1; this.clOn = go;
    this.cl.forEach((c) => {
      let x = 0, y = 0;
      if (go) { const r = c.n.getBoundingClientRect(); if (r.width && r.bottom > a.top && r.top < a.bottom && r.right > a.left && r.left < a.right) { const w = r.width / k, dx = (r.left + r.width / 2 - a.left) / k - c.x.x - this.mx, dy = (r.top + r.height / 2 - a.top) / k - c.y.x - this.my, d = Math.hypot(dx, dy) || 1, g = Math.max(0, 1 - d / (w * .55 + 240)); x = dx / d * g * (150 + w * .22); y = dy / d * g * (90 + w * .10); if (c.low) { x *= 1.35; y = Math.abs(y) * .55; } } }
      if (!x && !c.on) return; c.x.to = x; c.y.to = y; c.x.k = c.y.k = go ? 46 : 7; c.x.d = c.y.d = go ? 9 : 4.6; c.x.step(h); c.y.step(h);
      c.on = Math.abs(c.x.x) + Math.abs(c.y.x) + Math.abs(c.x.v) > .4; this.clOn = this.clOn || c.on; const m = Math.hypot(c.x.x, c.y.x);
      c.n.style.translate = c.on ? c.x.x.toFixed(1) + 'px ' + c.y.x.toFixed(1) + 'px' : ''; c.n.style.opacity = c.on ? (1 - Math.min(.5, m / 420)).toFixed(3) : '';
    });
  }
  burst(x, y, n, kind) {
    if (!window.anime || !this.el || this.mq.matches || x < -50) return;
    const box = this.q('drops');
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'), z = 6 + Math.random() * 12, a = Math.random() * 6.283, v = 40 + Math.random() * 130;
      const big = kind === 'star' ? 1.9 : kind === 'leaf' ? 1.7 : 1, col = kind === 'leaf' ? ['#6E8B2F', '#8FA63D', '#55702A'] : kind === 'grass' ? ['#7E9A38', '#5E7B2C', '#C9B45A'] : ['#F3C24A', '#FFF3D6', '#D9971A'];
      d.style.cssText = 'position:absolute;left:' + (x - z / 2 + (kind === 'leaf' ? (Math.random() - .5) * 420 : 0)) + 'px;top:' + (y - z / 2) + 'px;width:' + z * big + 'px;height:' + z * big * (kind === 'leaf' ? .55 : kind === 'grass' ? .35 : 1) + 'px;background:' + col[i % 3] + (kind === 'star' ? ';clip-path:polygon(50% 0,61% 36%,98% 36%,68% 58%,79% 94%,50% 72%,21% 94%,32% 58%,2% 36%,39% 36%)' : ';border-radius:' + (kind === 'leaf' ? '80% 0 80% 0' : '50% 50% 50% 8%'));
      box.appendChild(d);
      if (kind === 'leaf') { window.anime.animate(d, { translateX: Math.cos(a) * 160, translateY: this.vh * (.5 + Math.random() * .4), rotate: Math.random() * 900 - 450, opacity: [{ to: 1, duration: 1600 }, { to: 0, duration: 600 }], duration: 2200, ease: 'inOut(1.4)', onComplete: () => d.remove() }); box.appendChild(d); continue; }
      window.anime.animate(d, { rotate: Math.random() * 360, translateX: { to: Math.cos(a) * v, ease: 'out(3)' }, translateY: [{ to: Math.sin(a) * v - 70, ease: 'out(2)', duration: 280 }, { to: Math.sin(a) * v + 260, ease: 'in(2)', duration: 520 }], scale: { to: .2, ease: 'in(3)' }, duration: 800, onComplete: () => d.remove() });
    }
  }
  physics(dt, calm) {
    const w = this.pileW; if (!w || !w.B.length) return; const P = this.q('pile'), pr = P.getBoundingClientRect(), er = this.el.getBoundingClientRect(), k = this.k || 1, mx = this.mx - (pr.left - er.left) / k, my = this.my - (pr.top - er.top) / k;
    w.push = this.fine && !calm && !w.pin && this.hot && this.hot.getAttribute('data-hit') !== 'pile' && mx > 0 && mx < w.o.x1 && my > 0 && my < w.o.fl ? [mx, my, 26] : null;
    if (w.pin) { w.pin.tx = Math.max(0, Math.min(w.o.x1, mx)); w.pin.ty = Math.min(w.o.fl, my); }
    if (w.asleep && !w.pin && !w.push && this.placed) return;
    if (calm) { for (let n = 0; n < 900 && !w.asleep; n++) w.step(1 / 120); } else { this.pa = Math.min(.05, (this.pa || 0) + dt / 1000); let n = 0; while (this.pa >= 1 / 120 && n++ < 6) { this.pa -= 1 / 120; w.step(1 / 120); } }
    w.B.forEach((b) => { b.n.style.transform = 'translate(' + (b.x - b.cx).toFixed(2) + 'px,' + (b.y - b.cy).toFixed(2) + 'px) rotate(' + b.a.toFixed(4) + 'rad)'; }); this.placed = true;
  }
  /* ---------- o'tish ---------- */
  go(y) { this.scr.scrollTo({ top: y, behavior: this.mq.matches ? 'auto' : 'smooth' }); }
  showPanel(i, force) {
    const span = this.off.shopH - this.vh, y = this.off.shop + span * i / (this.data.length - 1);
    if (force || Math.abs(this.scr.scrollTop - y) > this.vh * .5) this.go(y + 1);
  }
  /* ---------- ovoz (WebAudio, fayl yo'q) ---------- */
  vol() { return this.state.snd ? (this.props.volume ?? 60) / 100 : 0; }
  sound(on) {
    this.wantSound = on;
    if (on && !this.ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const ac = this.ac = new C(), sr = ac.sampleRate; this.master = ac.createGain(); const cp = ac.createDynamicsCompressor(); this.master.connect(cp); cp.connect(ac.destination);
      const nb = this.noise = ac.createBuffer(1, sr * 2, sr), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = ac.createBuffer(2, sr * 2.4, sr); for (let c = 0; c < 2; c++) { const a = ir.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3); }
      this.rev = ac.createConvolver(); this.rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .5; this.rev.connect(rg); rg.connect(this.master);
      const w = ac.createBufferSource(); w.buffer = nb; w.loop = true; this.windF = ac.createBiquadFilter(); this.windF.type = 'bandpass'; this.windF.Q.value = .8; this.windF.frequency.value = 300; this.windG = ac.createGain(); this.windG.gain.value = 0; w.connect(this.windF); this.windF.connect(this.windG); this.windG.connect(this.master); w.start();
    }
    if (this.ac) this.ac.resume();
    if (this.master) this.master.gain.value = on ? (this.props.volume ?? 60) / 100 : 0;
    this.setState({ snd: on }); if (on) this.bell([523, 784], .09);
  }
  tone(f, o) {
    if (!this.ac || !this.state.snd && !this.wantSound) return;
    const ac = this.ac, t = ac.currentTime + (o.t || 0), s = ac.createOscillator(), g = ac.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.g, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d); s.connect(g); g.connect(this.master); if (o.rev) g.connect(this.rev); s.start(t); s.stop(t + o.d + .05);
  }
  puff(o) {
    if (!this.ac || !this.wantSound) return;
    const ac = this.ac, t = ac.currentTime + (o.t || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.g, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d); s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + o.d + .05);
  }
  bell(fs, gap) { fs.forEach((f, i) => [[1, .13, 2.4], [2.01, .05, 1.6], [3.02, .025, 1], [4.2, .014, .6]].forEach(([m, g, d]) => this.tone(f * m, { t: i * gap, g, d, rev: true }))); }
  pluck(f) { this.tone(f, { g: .22, d: .55, type: 'triangle', rev: true }); this.tone(f * 2, { g: .05, d: .2 }); this.puff({ f: 2600, g: .1, d: .05 }); }
  knock(v) { this.tone(190, { to: 80, g: .4 * v, d: .16 }); this.puff({ f: 700, g: .12 * v, d: .05 }); }
  tick(f, g) { this.tone(f, { g, d: .035, type: 'triangle', a: .001 }); }
  crunch() { for (let i = 0; i < 7; i++) this.puff({ t: i * .022 + Math.random() * .012, f: 1500 + Math.random() * 3200, g: .5 - i * .05, d: .035 + Math.random() * .03, q: 2 }); this.pluck(392); }
  whoosh() { this.puff({ f: 1600, to: 220, g: .5, d: .8, a: .12, q: .7 }); }
}

new NokShop(document.querySelector('.nok'), { crosshair: true, volume: 60 }).mount();
