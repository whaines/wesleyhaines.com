/* wesleyhaines.com: what the pointer does over things you can use.
   The site's pointer is Canvas's arrow, and the browser draws it (see site.css). Over something you can click, drag or write in, this file
   puts a live arrow in its place, the same shape on the same spot: it springs up, takes the color of what it is over, sparks at the tip,
   and says what a press will do where the thing itself doesn't, on the same kind of tag as the cursors that draw Canvas. Off it again, it
   settles back into the plain arrow and the browser takes over. A mouse only; touch and the keyboard never see it. With reduced motion the
   color and the words still change, without the movement. */
(function () {
  if (!window.PointerEvent || !matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) return;
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  // each project's ink, for light and for dark: the colors of the cursors on Canvas (.c-… in home-views.css)
  var INK = {
    etsy: ['#993e01', '#f7924e'], instagram: ['#9d014f', '#f96cb3'], duolingo: ['#684c94', '#b094dc'], spotify: ['#116d32', '#58cb80'],
    nike: ['#7b5632', '#cfa57b'], google: ['#854061', '#cc8aaa'], playstation: ['#086a86', '#49cdf4'], capitalone: ['#004977', '#8cc4ea'],
  };
  var Q = { orange: 'etsy', pink: 'instagram', purple: 'duolingo', green: 'spotify', brown: 'nike', rose: 'google', blue: 'playstation', capital: 'capitalone', gold: 'nike' };
  var ROUND = ['instagram', 'playstation', 'etsy', 'duolingo', 'spotify'], turn = 0;   // for things that belong to no project: a new color each time
  var THINGS = 'a[href], button, summary, select, input, textarea, label, [role="button"], [contenteditable]:not([contenteditable="false"]), .case .cs-hero, [data-piece][tabindex], .lb, .film-veil, .try--bank .tab';
  var WRITE = 'textarea, [contenteditable]:not([contenteditable="false"]), input:not([type="radio"]):not([type="checkbox"]):not([type="button"]):not([type="submit"])';
  // what the tag says. Only where the thing under the pointer doesn't already say it.
  var SAYS = [
    ['[data-theme-toggle], #theme', function () { return root.dataset.theme === 'dark' ? 'Lights on' : 'Lights off'; }],
    ['.sitenav__back, .sitenav__home, .home-me, .inq__me[href]', 'Home'],
    ['.tab', function () { return document.querySelector('#try.has-turned') ? '' : 'Turn'; }],
    ['#back', 'All work'],
    ['#sun', 'Deal again'],
    ['.lb__close, .inq__x, .lb', 'Close'],
    ['.made__x', 'Delete'],
    ['.inq__un', 'Remove'],
    ['[data-t="move"]', 'Move'],
    ['[data-t="box"]', 'Draw'],
    ['.film-veil', 'Skip'],
    ['.cs-hero', 'Zoom in'],
    ['a[href*="figma.com"]', 'Figma'],
    ['a[href^="mailto:"]', 'Say hi'],
    ['.next__card, .gcard, .svc-work', 'Open'],
  ];

  var css = document.createElement('style');
  css.textContent =
    'html.cur-live,html.cur-live *,html.cur-live ::before,html.cur-live ::after{cursor:none!important}' +
    '.cur{position:fixed;inset:auto;left:0;top:0;z-index:2147483000;width:0;height:0;margin:0;padding:0;border:0;background:none;overflow:visible;pointer-events:none;display:block;visibility:hidden;' +
      '--k:#000;--p:#fff;color:var(--p);contain:layout style}' +
    '[data-theme="dark"] .cur{--k:#fff;--p:#000}.cur.on{visibility:visible}' +
    '.cur svg{position:absolute;left:-2px;top:-3px;overflow:visible;transform-origin:2px 3px;will-change:transform}' +
    '.cur path{fill:var(--k);stroke:var(--p);stroke-width:1.5;transition:fill .18s ease-out}.cur.hot path{fill:var(--c)}' +
    '.cur i{position:absolute;left:0;top:0;width:2.5px;height:8px;margin:-4px 0 0 -1.25px;border-radius:2px;background:var(--c);opacity:0}' +
    '.cur b{position:absolute;left:18px;top:21px;padding:6px 11px 7px;border-radius:4px 14px 14px;background:var(--c);color:var(--p);font:500 14px/1.1 Inter,system-ui,sans-serif;letter-spacing:-.01em;' +
      'white-space:nowrap;transform-origin:0 0;opacity:0;transition:opacity .12s,background-color .18s;will-change:transform}' +
    '.cur.says b{opacity:1}.cur.lf b{left:auto;right:6px;border-radius:14px 4px 14px 14px;transform-origin:100% 0}.cur.up b{top:auto;bottom:8px;border-radius:14px 14px 14px 4px;transform-origin:0 100%}' +
    '.cur.lf.up b{border-radius:14px 14px 4px;transform-origin:100% 100%}' +
    '.cur.write b::after{content:"";display:inline-block;width:1.5px;height:1em;margin:0 0 -.15em 3px;background:currentColor;animation:cur-blink 1.06s steps(1) infinite}' +
    '@keyframes cur-blink{50%{opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.cur path,.cur b{transition:none}.cur.write b::after{animation:none}}' +
    '@media print{.cur{display:none}}';
  document.head.appendChild(css);
  var me = document.createElement('div');
  me.className = 'cur'; me.setAttribute('aria-hidden', 'true'); me.setAttribute('data-over-inquiry', '');   // the inquiry puts the rest of the page to sleep, but not this
  if (me.showPopover) me.popover = 'manual';   // above everything, open dialogs too
  me.innerHTML = '<svg width="24" height="26" viewBox="0 0 24 26"><path transform="translate(1 1)" d="M2.4 2.2l16.4 7.1c1.2.5 1.1 2.2-.1 2.6l-6.6 2.1-3.3 6.2c-.6 1.1-2.2.9-2.5-.3L.9 3.6C.7 2.6 1.5 1.8 2.4 2.2z"/></svg>' +
    '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><b></b>';
  document.body.appendChild(me);
  var arrow = me.querySelector('svg'), tag = me.querySelector('b'), rays = [].slice.call(me.querySelectorAll('i'));

  var x = 0, y = 0, mouse = false, down = false, now = null, live = false, raf = 0, last = 0, left = 0, checked = 0, wide = 0;
  // springs: how big the arrow is, how far it leans, how much of the tag is out, how far the tag swings
  var S = { s: [1, 0, 1, 520, 24], r: [0, 0, 0, 260, 20], t: [0, 0, 0, 460, 26], w: [0, 0, 0, 170, 12] }, vx = 0, px = 0;

  function project(t) {
    var a = t.closest('a[href]'), k = a && a.getAttribute('href').split(/[?#]/)[0].split('/').pop().replace(/\.html$/, ''), q;
    if (INK[k]) return k;
    q = /(?:^|\s)q-(\w+)/.exec((t.closest('[class*="q-"]') || t).className);
    if (q && Q[q[1]]) return Q[q[1]];
    q = /case--([\w-]+)/.exec(document.body.className);
    return q && INK[q[1].replace('-', '')] ? q[1].replace('-', '') : '';
  }
  // what is under the pointer: null, or { el, c: a project's color, say, write }
  function look(el) {
    var v = window.homeViews, stage = v && v.under && el && el.closest && el.closest('#stage'), o;
    if (stage && (o = v.under(el)) !== undefined) return o;   // Home's layouts are drawn by hand, and know what is where
    var t = el && el.closest && el.closest(THINGS);
    if (!t || t.closest('[disabled], [aria-disabled="true"], [inert]')) return null;
    if (t.tagName === 'LABEL' && !t.control) return null;
    if (t.matches('.lb') && el.closest('.lb__img')) return null;
    if (t.matches(WRITE)) return { el: t, c: project(t), say: 'Type', write: true };
    var say = '';
    SAYS.some(function (s) { if (!t.matches(s[0])) return false; say = typeof s[1] === 'function' ? s[1]() : s[1]; return true; });
    return { el: t, c: project(t), say: say };
  }

  function wear(o) {   // the color and the words
    o.ink = o.c || o.ink || ROUND[turn++ % ROUND.length];
    var c = INK[o.ink];
    me.style.setProperty('--c', c[root.dataset.theme === 'dark' ? 1 : 0]);
    if (o.say && tag.textContent !== o.say) tag.textContent = o.say;
    if (o.say) wide = tag.offsetWidth;
    me.classList.toggle('says', !!o.say); me.classList.toggle('write', !!o.write);
  }
  function spark(all) {
    if (calm.matches || !me.animate) return;
    rays.forEach(function (r, i) {
      if (!all && i > 2) return;
      var a = all ? -135 + (i - 3) * 38 : -135 + (i - 1) * 42, to = all ? 25 : 15;   // around the tip, on the side the arrow points
      var at = function (d, k) { return 'rotate(' + (a + 90) + 'deg) translateY(' + -d + 'px) scaleY(' + k + ')'; };
      r.getAnimations && r.getAnimations().forEach(function (n) { n.cancel(); });
      r.animate([{ transform: at(6, .1), opacity: 1 }, { transform: at(to * .72, 1), opacity: 1, offset: .45 }, { transform: at(to, .1), opacity: 0 }],
        { duration: all ? 460 : 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  }
  function set(o) {
    if (!o && !now) return;
    if (o && now && now.el === o.el && now.c === o.c) {   // still the same thing, though it may say something else by now
      if (now.say !== o.say || !now.hold !== !o.hold) { o.ink = now.ink; now = o; wear(o); }
      aim(); return;
    }
    if (o) {
      if (!live) {   // the same arrow, on the same spot, before anything moves
        live = true; S.s[0] = 1; S.s[1] = S.r[0] = S.r[1] = S.t[0] = S.t[1] = S.w[0] = S.w[1] = 0;
        if (me.showPopover) { try { me.hidePopover(); } catch (e) {} try { me.showPopover(); } catch (e) {} }
        px = x; vx = 0; put();   // also when it is the page that moved, and the pointer has not
        root.classList.add('cur-live'); me.classList.add('on');
      }
      wear(o); now = o; me.classList.add('hot'); spark(false);
    } else { now = null; left = performance.now(); me.classList.remove('hot', 'says', 'write'); }
    aim();
  }
  function aim() {
    S.s[2] = !now ? 1 : down ? 1.02 : 1.28; S.r[2] = !now ? 0 : now.hold ? -4 : -9; S.t[2] = now && now.say ? 1 : 0;
    if (calm.matches) for (var k in S) { S[k][0] = k === 'r' || k === 'w' ? 0 : S[k][2]; S[k][1] = 0; if (k === 'r') S.r[2] = 0; }
    if (!raf && live) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function put() { me.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
  function off() { live = false; now = null; me.classList.remove('on', 'hot', 'says', 'write'); root.classList.remove('cur-live'); if (me.hidePopover) try { me.hidePopover(); } catch (e) {} }
  function tick(t) {
    raf = 0;
    if (!live) return;
    var dt = Math.min(.034, Math.max(.001, (t - last) / 1000)), k, q, n, busy = false; last = t;
    vx += ((x - px) / dt - vx) * Math.min(1, dt * 14); px = x;   // how fast it is going, smoothed
    if (!calm.matches) {
      S.w[2] = Math.max(-16, Math.min(16, -vx * .012));
      for (k in S) { q = S[k]; for (n = 0; n < 4; n++) { q[1] += ((q[2] - q[0]) * q[3] - q[1] * q[4]) * dt / 4; q[0] += q[1] * dt / 4; } if (Math.abs(q[1]) > .02 || Math.abs(q[2] - q[0]) > .004) busy = true; }
    }
    var lf = x + 34 + wide > innerWidth, up = y + 62 > innerHeight;
    me.classList.toggle('lf', lf); me.classList.toggle('up', up);
    arrow.style.transform = 'scale(' + S.s[0].toFixed(3) + ') rotate(' + S.r[0].toFixed(2) + 'deg)';
    tag.style.transform = 'scale(' + Math.max(0, .5 + S.t[0] * .5).toFixed(3) + ') rotate(' + ((lf !== up ? -1 : 1) * S.w[0]).toFixed(2) + 'deg)';
    if (now && t - checked > 140) { checked = t; again(); }   // the page can change under a pointer that is holding still
    if (!now && (calm.matches || (t - left > 190 && Math.abs(S.s[0] - 1) < .012 && Math.abs(S.r[0]) < .4))) { off(); return; }
    if (live && !raf) raf = requestAnimationFrame(tick);
  }
  function again() { if (mouse) set(look(document.elementFromPoint(x, y))); }

  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') { mouse = false; if (live) off(); return; }
    x = e.clientX; y = e.clientY; mouse = true; down = e.buttons > 0;
    if (live) put();
    set(look(e.target.nodeType === 1 ? e.target : null));
  }, { passive: true });
  addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; if (now) { if (!now.write) spark(true); if (!calm.matches) S.s[1] -= 5; aim(); } }, true);
  addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') return; down = false; if (now && !calm.matches) S.s[1] += 3; aim(); setTimeout(again, 60); }, true);
  addEventListener('scroll', function () { if (mouse) again(); }, { passive: true, capture: true });
  document.addEventListener('pointerout', function (e) { if (!e.relatedTarget && e.pointerType === 'mouse') { mouse = false; if (live) off(); } });
  addEventListener('point:look', again);
  addEventListener('blur', function () { mouse = false; if (live) off(); });
  addEventListener('pagehide', function () { if (live) off(); });
  new MutationObserver(function () { if (now) { wear(now); again(); } }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();
