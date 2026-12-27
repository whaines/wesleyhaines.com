/* wesleyhaines.com: the light and dark switch. One small sky that changes, rather than two pictures: the sun's rays draw in, a shadow slides over it until
   a moon is left, and the button goes from noon to night by way of a sunset. The other way the shadow leaves and the rays spring back out, one after the other.
   Every part is a spring, so a press halfway turns it round from where it is. Loaded before site.js, which says when (flip). At rest it is drawn exactly like
   frame-11fa85.svg and frame-4ef0a3.svg, which stand there until this file has loaded. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', ids = 0, still = matchMedia('(prefers-reduced-motion: reduce)');
  function spring(k, c) { return { k: k, c: c, x: 0, v: 0, to: 0, wait: 0 }; }
  function step(s, dt) {
    if (s.wait > 0) { s.wait -= dt; return true; }
    for (var n = Math.ceil(dt / .008), h = dt / n; n--;) { s.v += (-s.k * (s.x - s.to) - s.c * s.v) * h; s.x += s.v * h; }
    if (Math.abs(s.x - s.to) < .0006 && Math.abs(s.v) < .004) { s.x = s.to; s.v = 0; return false; }
    return true;
  }
  function el(n, a, on) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (on) on.appendChild(e); return e; }

  function Sky(host) {
    var id = 'sm' + (++ids), doc = host.ownerDocument, dark = false, raf = 0, last = 0, self = this;
    var s = el('svg', { viewBox: '0 0 48 48', 'class': 'sunmoon', 'aria-hidden': 'true', focusable: 'false' }), d = el('defs', {}, s);
    [['a', '#F09819', '#EDDE5D'], ['b', '#F2709C', '#FF9472'], ['c', '#4776E6', '#8E54E9']].forEach(function (g) {
      var e = el('linearGradient', { id: id + g[0], x1: 0, y1: 0, x2: 60.5, y2: 42.1, gradientUnits: 'userSpaceOnUse' }, d);
      el('stop', { 'stop-color': g[1] }, e); el('stop', { offset: 1, 'stop-color': g[2] }, e);
    });
    var m = el('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 48, height: 48 }, d);
    el('rect', { width: 48, height: 48, fill: '#fff' }, m);
    var bite = el('circle', { r: 7.72, fill: '#000' }, m);
    el('circle', { cx: 24, cy: 24, r: 24, fill: 'url(#' + id + 'a)' }, s);
    var dusk = el('circle', { cx: 24, cy: 24, r: 24, fill: 'url(#' + id + 'b)' }, s), night = el('circle', { cx: 24, cy: 24, r: 24, fill: 'url(#' + id + 'c)' }, s);
    var stars = [[34.6, 13.2, 2.5], [38.2, 21.4, 1.5], [12.4, 35.6, 1.7]].map(function (p) {
      return { p: p, e: el('path', { d: 'M0-1C.12-.3.3-.12 1 0 .3.12.12.3 0 1-.12.3-.3.12-1 0-.3-.12-.12-.3 0-1Z', fill: '#fff' }, s) };
    });
    var turn = el('g', {}, s), rays = [], i;
    for (i = 0; i < 8; i++) rays.push({ s: spring(300, 15), e: el('line', { x1: 0, x2: 0, stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', transform: 'rotate(' + i * 45 + ')' }, turn) });
    var ball = el('g', { mask: 'url(#' + id + 'm)' }, el('g', {}, s)), rock = ball.parentNode, disc = el('circle', { cx: 24, cy: 24, fill: '#fff' }, ball);
    var size = spring(150, 17), shade = spring(120, 16), spin = spring(95, 13), sky = spring(60, 15), sway = spring(70, 7), all = [size, shade, spin, sky, sway].concat(rays.map(function (r) { return r.s; }));
    var lit = -1;   // seconds since the stars came out: they twinkle once and go

    function draw() {
      var t = Math.max(0, Math.min(1, sky.x)), b = shade.x;
      night.setAttribute('opacity', Math.max(0, Math.min(1, (t - .45) / .55)).toFixed(3));
      dusk.setAttribute('opacity', Math.min(1, t / .45).toFixed(3));
      disc.setAttribute('r', Math.max(0, 6 + 6 * size.x).toFixed(3));
      bite.setAttribute('cx', (18.85 - 21 * (1 - b)).toFixed(3)); bite.setAttribute('cy', (18.85 - 21 * (1 - b)).toFixed(3));
      rock.setAttribute('transform', 'rotate(' + sway.x.toFixed(2) + ' 24 24)');
      turn.setAttribute('transform', 'translate(24 24) rotate(' + (spin.x * 90).toFixed(2) + ')');
      rays.forEach(function (r) {
        var x = r.s.x, at = 5.2 + 4.4 * x;   // drawn in, a ray ends up under the disc
        r.e.setAttribute('y1', (-at).toFixed(3)); r.e.setAttribute('y2', (-at - 1.2 * Math.max(0, x)).toFixed(3));
        r.e.setAttribute('stroke-width', (2.4 * Math.max(0, Math.min(1, x))).toFixed(3)); r.e.setAttribute('visibility', x < .02 ? 'hidden' : 'inherit');
      });
      stars.forEach(function (o, n) {
        var q = lit < 0 ? 0 : Math.max(0, Math.min(1, (lit - .34 - n * .13) / .8)), k = Math.sin(Math.PI * q);
        o.e.setAttribute('transform', 'translate(' + o.p[0] + ' ' + o.p[1] + ') rotate(' + (q * 80).toFixed(1) + ') scale(' + (o.p[2] * k).toFixed(3) + ')');
        o.e.setAttribute('visibility', k < .01 ? 'hidden' : 'inherit');
      });
    }
    function tick(now) {
      var dt = Math.min(.034, last ? (now - last) / 1000 : .016), go = false; last = now;
      all.forEach(function (a) { if (step(a, dt)) go = true; });
      if (lit >= 0) { lit += dt; if (lit > 1.6) lit = -1; else go = true; }
      draw();
      if (go) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; if (self.done) { var f = self.done; self.done = null; f(); } }
    }
    function aim(n) {
      dark = n; [size, shade, sky].forEach(function (a) { a.to = n ? 1 : 0; }); spin.to = n ? 1 : 0; sway.to = 0;
      rays.forEach(function (r) { r.s.to = n ? 0 : 1; });
    }
    this.el = s;
    this.set = function (n) { aim(n); lit = -1; cancelAnimationFrame(raf); raf = 0; last = 0; all.forEach(function (a) { a.x = a.to; a.v = 0; a.wait = 0; }); draw(); };
    this.go = function (n) {
      if (still.matches) { this.set(n); if (this.done) this.done(); return; }
      if (n === dark && !raf) return;
      aim(n);
      rays.forEach(function (r, k) { r.s.wait = n ? k * .018 : .2 + k * .032; r.s.k = n ? 420 : 300; r.s.c = n ? 34 : 14; });
      size.wait = n ? .08 : .05; shade.wait = n ? .14 : 0; spin.wait = 0; sky.wait = 0; lit = n ? 0 : -1;
      sway.v += n ? -260 : 160;   // a push: the moon rocks like a cradle before it hangs still
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    };
    this.set(doc.documentElement.dataset.theme === 'dark');
    host.textContent = ''; host.appendChild(s); host.sky = this;
  }

  var own = [].slice.call(document.querySelectorAll('[data-theme-toggle]')), root = document.documentElement, held = null;
  own.forEach(function (b) { new Sky(b); });

  // The button people see: this page's own, or the one of the layout that covers Home (shuffle.js)
  function seen() {
    var f = root.classList.contains('has-views') && document.querySelector('iframe.views'), b = f && f.contentDocument && f.contentDocument.getElementById('theme');
    if (b) { if (!b.sky) new Sky(b); return { b: b, inside: true }; }
    b = own.filter(function (x) { return x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'; })[0];
    return b && { b: b };
  }
  /* Ahead of the page's fade (site.js). The browser fades a picture of the page before into the page after, button and all, so the button is lifted out of
     both and plays on its own above them. The one inside a layout can't be: a copy stands over it until it has come to rest. */
  window.WHSunMoon = {
    lift: function () {
      if (held) return;
      var at = seen(); if (!at) return;
      if (!at.inside) { held = { b: at.b, sky: at.b.sky }; at.b.classList.add('sunmoon-up'); return; }
      var r = at.b.getBoundingClientRect(), c = document.createElement('span');
      c.className = 'sunmoon-copy sunmoon-up'; c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      document.body.appendChild(c); held = { b: c, sky: new Sky(c), copy: true };
    },
    to: function (dark) {
      own.forEach(function (b) { if (!held || held.b !== b) b.sky[held ? 'set' : 'go'](dark); });
      var f = document.querySelector('iframe.views'), b = f && f.contentDocument && f.contentDocument.getElementById('theme');
      if (b && !held && !b.sky) new Sky(b);
      if (b && b.sky) b.sky[held ? 'set' : 'go'](dark);
      if (held) held.sky.go(dark);
    },
    drop: function () {   // the fade is over: the page's own button carries on from where it is, a copy leaves once it is still
      var h = held; if (!h) return; held = null;
      h.b.classList.remove('sunmoon-up');
      if (h.copy) { var off = function () { h.b.remove(); }; h.sky.done = off; setTimeout(off, 2400); }
    }
  };
})();
