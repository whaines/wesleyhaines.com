/* wesleyhaines.com: the working together page. One card grows from program to program as you scroll (together.css has the three layouts).
   Between two of them the old words and picture are gone before the new ones come, and only the card's color blends. */
(function () {
  // Come from the line on Home: the arrow goes back there
  var from = window.navigation && navigation.currentEntry && navigation.entries()[navigation.currentEntry.index - 1], back = document.querySelector('.sitenav__back');
  from = (from && from.url || document.referrer).split(/[?#]/)[0];
  if (from.indexOf(location.origin) === 0 && /^\/((index|home-views)(\.html)?)?$/.test(from.slice(location.origin.length))) { back.setAttribute('href', './'); back.setAttribute('aria-label', 'Back to Home'); }
  // ...and from the end of a project, to that project
  var work = /^\/(etsy|instagram|duolingo|spotify|nike|capitalone|google|playstation)(\.html)?$/.exec(from.slice(location.origin.length));
  if (work && from.indexOf(location.origin) === 0) { back.setAttribute('href', work[1]); back.setAttribute('aria-label', 'Back to the project'); }
  // The page people come from is there just as it was left
  back.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || !window.navigation || !navigation.currentEntry) return;
    var was = navigation.entries()[navigation.currentEntry.index - 1];
    if (was && was.url && was.url.split(/[?#]/)[0].replace(/\.html$/, '') === this.href.replace(/\.html$/, '')) { e.preventDefault(); history.back(); }
  });

  var G = document.querySelector('.grow'), root = document.documentElement;
  var may = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px) and (min-width: 340px)');
  if (!G || !G.animate) return;
  var pin = G.querySelector('.grow__pin'), card = G.querySelector('.grow__card'), fill = card.firstElementChild, inks = fill.children;
  var steps = [].map.call(G.querySelectorAll('.step'), function (el) {
    return { el: el, box: el.querySelector('.step__box'), art: el.querySelector('.step__art'), title: el.querySelector('.step__big'),
      says: [].filter.call(el.querySelectorAll('.step__name, .step__say > p, .step__facts > div, .step__say > .step__big'), function (e) { return e.offsetParent !== null || 1; }) };
  });
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, mix = function (a, b, t) { return a + (b - a) * t; };
  var part = function (t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };          // soft at both ends
  var out = function (t, a, b) { t = clamp((t - a) / (b - a)); return 1 - Math.pow(1 - t, 3); };        // quick, then settles
  var glide = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  // Where on the way each change happens. The rest of the way, everything stands still to be read
  var ONE = [.07, .36], TWO = [.52, .83];
  var live = false, at = -1, want = 0, R = [], over = 0, under = 0, raf = 0, last = 0, fine = matchMedia('(hover: hover) and (pointer: fine)');

  function put(e, y, s, o) { e.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0) scale(' + s.toFixed(4) + ')'; e.style.opacity = o.toFixed(3); }
  function measure() {
    var css = getComputedStyle(root), p = pin.getBoundingClientRect(), probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;visibility:hidden;width:0;height:var(--under)'; pin.appendChild(probe); under = probe.offsetHeight; probe.remove();
    over = parseFloat(css.getPropertyValue('--over')) || 0;
    R = steps.map(function (s, i) {
      var b = s.box.getBoundingClientRect();
      return i === 2 ? { x: 0, y: -over, w: p.width, h: p.height + over + under, r: 0 } : { x: b.left - p.left, y: b.top - p.top, w: b.width, h: b.height, r: parseFloat(getComputedStyle(s.box).borderTopLeftRadius) };
    });
  }
  function draw(y) {
    var a = clamp((y - ONE[0]) / (ONE[1] - ONE[0])), b = clamp((y - TWO[0]) / (TWO[1] - TWO[0])), t = b > 0 ? b : a, i = b > 0 ? 1 : 0;
    var A = R[i], B = R[i + 1], g = glide(clamp((t - .12) / .76)), H = pin.clientHeight;
    // the card
    var w = mix(A.w, B.w, g), h = mix(A.h, B.h, g), x = mix(A.x, B.x, g), top = mix(A.y, B.y, g);
    card.style.width = w.toFixed(2) + 'px'; card.style.height = h.toFixed(2) + 'px'; card.style.transform = 'translate3d(' + (x - pin.clientWidth / 2).toFixed(2) + 'px,' + top.toFixed(2) + 'px,0)';
    card.style.borderRadius = mix(A.r, B.r, i ? part(g, .6, 1) : g).toFixed(1) + 'px';
    card.style.setProperty('--lift', i ? (1 - part(g, .2, .8)).toFixed(3) : 1);
    fill.style.setProperty('--melt', i ? (part(g, .45, 1) * (H * .3 + under)).toFixed(1) + 'px' : '0px');
    inks[1].style.opacity = part(a, .3, .66).toFixed(3); inks[2].style.opacity = part(b, .3, .66).toFixed(3);
    inks[3].style.opacity = (Math.max(Math.sin(Math.PI * clamp((a - .26) / .44)), Math.sin(Math.PI * clamp((b - .26) / .44))) * .55).toFixed(3);
    // the words and the pictures
    steps.forEach(function (s, n) {
      var inT = n === 0 ? 1 : n === 1 ? a : b, outT = n === 0 ? a : n === 1 ? b : 0, on = inT > .4 && outT < .42;
      s.el.classList.toggle('is-on', on); if (!on) return;
      var leave = part(outT, 0, .3), come = out(inT, .56, .98);
      put(s.art, mix(n ? H * .1 : 0, 0, come) - leave * H * .05, mix(n ? .86 : 1, 1, come) * mix(1, 1.05, leave), (n ? part(inT, .56, .8) : 1) * (1 - part(outT, .06, .38)));
      var parts = s.title && s.says.indexOf(s.title) < 0 ? [s.title].concat(s.says) : s.says;
      parts.forEach(function (e, k) {
        var c = n ? .54 + k * .045 : 0, q = n ? out(inT, c, c + .28) : 1, l = part(outT, k * .012, .24 + k * .012);
        put(e, (1 - q) * 34 - l * 26, 1, (n ? part(inT, c, c + .2) : 1) * (1 - l));
      });
    });
    root.classList.toggle('in-grow', G.getBoundingClientRect().bottom > H * .9);
  }
  function aim() { var r = G.getBoundingClientRect(); want = clamp(-r.top / (r.height - pin.clientHeight)); }
  function tick(now) {
    var dt = Math.min(64, now - last || 16); last = now; raf = 0;
    at = !fine.matches || at < 0 ? want : mix(at, want, 1 - Math.exp(-dt / 90));   // a wheel moves in steps; the card doesn't
    if (Math.abs(at - want) < .0004) at = want;
    draw(at); if (at !== want) raf = requestAnimationFrame(tick);
  }
  function go() { if (!live) return; aim(); if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function set() {
    var was = live; live = may.matches; G.classList.toggle('is-live', live);
    if (!live) {
      if (was) steps.forEach(function (s) { s.says.concat(s.art, s.title).forEach(function (e) { e.style.transform = e.style.opacity = ''; }); });
      root.classList.remove('in-grow'); return;
    }
    steps.forEach(function (s) { s.art.style.transform = ''; }); measure(); at = -1; aim(); at = want; draw(at);
  }
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', set); addEventListener('load', set);
  if (document.fonts) document.fonts.ready.then(set);
  // #bet, #launch and #stay: the programs share one window, so a link to one goes to the place on the way where it stands still
  var REST = { bet: 0, launch: .44, stay: 1 };
  function to(id, smooth) {
    if (!live || !(id in REST)) return false;
    var r = G.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + REST[id] * (r.height - pin.clientHeight), behavior: smooth ? 'smooth' : 'instant' }); return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && !e.metaKey && !e.ctrlKey && to(a.hash.slice(1), true)) { e.preventDefault(); if (window.history) history.replaceState(history.state, '', a.hash); }
  });
  may.addEventListener('change', set);
  set();
  var asked = location.hash.slice(1), fresh = (performance.getEntriesByType('navigation')[0] || {}).type === 'navigate';
  if (asked in REST && fresh) { to(asked); at = -1; go(); addEventListener('load', function () { requestAnimationFrame(function () { to(asked); }); }, { once: true }); }
})();
