/* wesleyhaines.com: the working together page. One Duolingo feature goes through every step as you scroll: the same two phones start as a
   sentence someone said and end as the things you keep. This file only says which step it is (data-n on .idea__pin); together.css does the moving. */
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

  var root = document.documentElement, each = function (list, fn) { [].forEach.call(list, fn); };

  /* ---------- Where are you now? ---------- */
  // Pointing at a situation brings its picture, and lights the step it would start at
  var open = document.querySelector('.open'), asks = open.querySelectorAll('.sit'), dots = open.querySelectorAll('.ln li');
  var START = [0, 0, 1, 5], turn = 0, calm = matchMedia('(prefers-reduced-motion: reduce)');
  function now(i) {
    open.dataset.w = i;
    each(dots, function (d, k) { d.classList.toggle('on', k === START[i]); });
  }
  now(0);
  each(asks, function (a, i) {
    ['pointerenter', 'focus'].forEach(function (e) { a.addEventListener(e, function () { clearInterval(turn); now(i); }); });
  });
  // A finger can't point, so there the four take turns until one is touched or the page moves on
  if (matchMedia('(hover: none)').matches && !calm.matches) {
    turn = setInterval(function () { if (!document.hidden && scrollY < innerHeight / 3) now((+open.dataset.w + 1) % asks.length); }, 3600);
  }

  /* ---------- The steps ---------- */
  var idea = document.querySelector('.idea'), pin = idea.querySelector('.idea__pin'), table = pin.querySelector('.tbl'), far = document.querySelector('.far');
  var steps = pin.querySelectorAll('.st'), line = pin.querySelectorAll('.ln li'), KEEP = steps.length, BEATS = KEEP + 1;
  var fits = matchMedia('(min-height: 600px), (min-height: 540px) and (orientation: landscape)'), live = false, at = -1;

  // What you keep: the two phones turn into the four things on the table. Each thing starts exactly over the phone it comes from
  var FROM = [['.k4 .ph', '.b', 1.14, 2], ['.k3 .ph', '.a', 1.04, -5], ['.k2 > div', '.a', .83, -4], ['.k1c', '.b', .8, 4]];
  function fan() {
    table.classList.add('hold');
    FROM.forEach(function (f) {
      var thing = table.querySelector(f[0]), phone = pin.querySelector('.set ' + f[1]), a = thing.getBoundingClientRect(), b = phone.getBoundingClientRect();
      thing.style.setProperty('--f', 'translate(' + (b.left + b.right - a.left - a.right) / 2 + 'px,' + (b.top + b.bottom - a.top - a.bottom) / 2 + 'px) scale(' + phone.offsetWidth * f[2] / thing.offsetWidth + ') rotate(' + f[3] + 'deg)');
    });
    table.classList.add('aim'); table.classList.remove('hold'); table.querySelector('.k4 .ph').getBoundingClientRect(); table.classList.remove('aim');
  }
  function show(n) {
    if (n === KEEP) fan();
    pin.dataset.n = n;
    each(steps, function (s, i) { s.classList.toggle('was', i < n); });
    if (n === 3) crowds.forEach(function (c) { c.fill(); });
  }
  function look() {
    if (far.getBoundingClientRect().top < innerHeight * .55) far.classList.add('is-in');
    if (!live) return;
    var r = idea.getBoundingClientRect(), H = pin.clientHeight, p = Math.max(0, Math.min(.9999, -r.top / (r.height - H))) * BEATS, n = Math.floor(p);
    if (n !== at) show(at = n);
    each(line, function (l, i) {
      l.classList.toggle('on', i === n); l.classList.toggle('was', i < n);
      l.style.setProperty('--p', i < n ? 1 : i === n ? (p - n).toFixed(4) : 0);
    });
    root.classList.toggle('in-grow', r.top <= 0 && r.bottom >= H);   // nothing passes under the top buttons while it stands still
  }

  // Everyone in the test, one dot for a hundred learners, laid like the seeds of a sunflower
  var SEEDS = 2000, SIZE = 900;
  var crowds = [].map.call(pin.querySelectorAll('.crowd canvas'), function (c, k) {
    var x = c.getContext('2d'), full = 0, raf = 0;
    c.width = c.height = SIZE;
    function draw() {
      var ink = k ? x.createLinearGradient(0, 0, SIZE, SIZE) : root.dataset.theme === 'dark' ? 'rgba(255,255,255,.42)' : 'rgba(30,24,50,.34)';
      if (k) { ink.addColorStop(0, '#00c8e6'); ink.addColorStop(1, '#1fce55'); }
      x.clearRect(0, 0, SIZE, SIZE); x.fillStyle = ink;
      for (var i = 0; i < SEEDS * full; i++) {
        var a = i * 2.399963, r = Math.sqrt((i + .5) / SEEDS) * (SIZE / 2 - 8);
        x.beginPath(); x.arc(SIZE / 2 + Math.cos(a) * r, SIZE / 2 + Math.sin(a) * r, 5.6, 0, 7); x.fill();
      }
    }
    return { draw: draw, fill: function () {
      cancelAnimationFrame(raf);
      if (calm.matches) { full = 1; draw(); return; }
      var from = performance.now();
      raf = requestAnimationFrame(function step(t) {
        var u = Math.min(1, Math.max(0, t - from) / 1500);
        full = 1 - Math.pow(1 - u, 3); draw();
        if (u < 1 && at === 3) raf = requestAnimationFrame(step);
      });
    } };
  });
  new MutationObserver(function () { crowds.forEach(function (c) { c.draw(); }); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // In a window too low for a step and its picture, the steps simply stand under each other
  function set() {
    live = fits.matches; at = -1;
    idea.classList.toggle('is-live', live);
    if (!live) { delete pin.dataset.n; root.classList.remove('in-grow'); }
    look();
  }
  addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); fits.addEventListener('change', set);
  set();

  /* ---------- Links into the page ---------- */
  // #sketch is a moment on the way, not a place. The programs are all on one screen, so a link to one (from a project, say) shows them all
  function place(id) {
    if (id === 'bet' || id === 'launch' || id === 'stay') return far.getBoundingClientRect().top + scrollY;
    var r = idea.getBoundingClientRect(), n = { idea: 0, sketch: 1.12 }[id];
    if (!live || n === undefined) return null;
    return r.top + scrollY + n / BEATS * (r.height - pin.clientHeight) + 1;
  }
  function to(id, smooth) {
    var y = place(id);
    if (y === null) return false;
    scrollTo({ top: y, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && !e.metaKey && !e.ctrlKey && to(a.hash.slice(1), true)) { e.preventDefault(); history.replaceState(history.state, '', a.hash); }
  });
  var asked = location.hash.slice(1), fresh = (performance.getEntriesByType('navigation')[0] || {}).type === 'navigate';
  if (asked && fresh && to(asked)) addEventListener('load', function () { requestAnimationFrame(function () { to(asked); }); }, { once: true });
})();
