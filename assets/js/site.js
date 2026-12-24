/* wesleyhaines.com — small progressive enhancements. The page works without this file. */
(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (/[?&]static\b/.test(location.search)) {   // preview/screenshot mode: everything at rest, images eager
    reduceMotion = true;
    root.classList.remove('js');
    document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });
  }
  var on = function (flag) { return !reduceMotion && root.classList.contains('m-' + flag); };
  var raf = window.requestAnimationFrame.bind(window);

  /* ---------- Light / dark (7: the new theme dissolves in slowly) ---------- */
  function setTheme(t) {
    root.classList.add('theme-switching');   // fills follow the new theme at once rather than easing behind the page
    root.dataset.theme = t;
    raf(function () { raf(function () { root.classList.remove('theme-switching'); }); });
    try { localStorage.setItem('theme', t); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!on('wipe') || !document.startViewTransition) { setTheme(next); return; }
    var go = function () {
      root.classList.add('theme-dissolve');
      var t = document.startViewTransition(function () { setTheme(next); });
      var off = function () { root.classList.remove('theme-dissolve'); };
      t.finished.then(off, off);
    };
    go();
  });

  /* ---------- "View All" project menu ---------- */
  document.querySelectorAll('[data-viewall]').forEach(function (el) {
    var btn = el.querySelector('button');
    // In flow (the CSS sets --viewall-flow), ease the box from one size to the other so the things beside it glide rather than jump.
    function toggle(open) {
      if (el.classList.contains('is-open') === open) return;
      var flow = getComputedStyle(el).getPropertyValue('--viewall-flow').trim() === '1';
      if (!flow || reduceMotion) { el.classList.toggle('is-open', open); return; }
      var a = el.getBoundingClientRect();
      el.style.transition = 'none'; el.style.width = ''; el.style.height = '';
      el.classList.toggle('is-open', open);
      el.classList.add('is-sizing');
      var b = el.getBoundingClientRect();
      el.style.width = a.width + 'px'; el.style.height = a.height + 'px';
      el.offsetWidth;
      el.style.transition = 'width .7s var(--ease), height .7s var(--ease)';
      el.style.width = b.width + 'px'; el.style.height = b.height + 'px';
      clearTimeout(el._sz);
      el._sz = setTimeout(function () { el.style.transition = el.style.width = el.style.height = ''; el.classList.remove('is-sizing'); }, 720);
    }
    function close() { toggle(false); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !el.classList.contains('is-open');
      toggle(open);
      btn.setAttribute('aria-expanded', String(open));
    });
    // It stays open until a project is chosen, someone clicks elsewhere or tabs past it, or Escape is pressed
    el.addEventListener('focusout', function (e) { if (e.relatedTarget && !el.contains(e.relatedTarget)) close(); });
    document.addEventListener('click', function (e) { if (!el.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  });

  /* ---------- Scroll-in animations (gallery cards stagger in reading order) ---------- */
  var appear = document.querySelectorAll('[data-appear]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      var cards = entries.filter(function (en) { return en.isIntersecting && en.target.classList.contains('gcard'); })
        .map(function (en) { return en.target; })
        .sort(function (a, b) { var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (ra.top - rb.top) || (ra.left - rb.left); });
      var opening = root.classList.contains('first-visit') && !root.classList.contains('arrived') && document.querySelector('.arrive');
      cards.forEach(function (el, k) { el.style.setProperty('--appear-delay', (k * (opening ? 0.07 : 0.12)) + 's'); });
      // Read.me logo tiles arrive the same way, a little quicker since there are ten of them.
      entries.filter(function (en) { return en.isIntersecting && en.target.classList.contains('logo-tile'); })
        .map(function (en) { return en.target; })
        .sort(function (a, b) { var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (ra.top - rb.top) || (ra.left - rb.left); })
        .forEach(function (el, k) { el.style.setProperty('--appear-delay', (k * 0.07) + 's'); });
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          el.classList.add('is-in'); io.unobserve(el);
          var done = function (ev) { if (ev.target === el && ev.propertyName === 'opacity') { el.classList.add('settled'); el.removeEventListener('transitionend', done); } };
          el.addEventListener('transitionend', done);
        }
      });
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0.05 });
    appear.forEach(function (el) { io.observe(el); });
  } else {
    appear.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 1–2: remember which card was opened, for the page transition ---------- */
  document.addEventListener('click', function (e) {
    var card = e.target.closest('a.gcard, a.next__card, a[data-index-row], a[data-say], a.say-peek');
    if (!card || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    document.querySelectorAll('.vt-active').forEach(function (c) { c.classList.remove('vt-active'); });
    if (card.hasAttribute('data-say')) card = document.querySelector('.say-peek.is-on') || card;   // a word on Home: the card it has opened, if any
    card.classList.add('vt-active');
    if (!card.classList.contains('gcard')) {   // a project on Home, a next-project card, or a project in the footer with its image showing
      var plate = card.hasAttribute('data-index-row') ? document.querySelector('.index__art.is-on .index__plate.is-on') : null, slug = card.getAttribute('href');
      [card, plate].forEach(function (x) {
        if (!x) return;
        x.classList.add('vt-active');
        ['card', 'mock', 'title'].forEach(function (k) { x.style.setProperty('--vt-' + k, k + '-' + slug); });
      });
    }
    try { sessionStorage.setItem('vtTo', card.getAttribute('href')); sessionStorage.setItem('vtTitle', card.getAttribute('href')); } catch (err) {}
  });
  window.addEventListener('pageshow', function () {   // back/forward cache: clear the old marker
    setTimeout(function () { document.querySelectorAll('.vt-active').forEach(function (c) { c.classList.remove('vt-active'); }); }, 900);
  });

  /* ---------- "Hello world" typewriter (8: the visitor's own language first) ---------- */
  var HELLOS = [
    'Hello\nworld', 'Bonjour\nle monde', 'Hola\nMundo', 'Hallo\nWelt', 'Ciao\nMondo', 'こんにちは\n世界', '你好\n世界',
    '안녕하세요\n세계', 'नमस्ते\nदुनिया', 'Olá\nMundo', 'হ্যালো\nবিশ্ব', 'Привет\nмир', 'Merhaba\nDünya', 'Xin chào\nThế giới', 'Hej\nvärlden'
  ];
  var LANG = { fr: 1, es: 2, de: 3, it: 4, ja: 5, zh: 6, ko: 7, hi: 8, pt: 9, bn: 10, ru: 11, tr: 12, vi: 13, sv: 14 };
  var first = 0;
  if (on('hello')) {
    var langs = navigator.languages || [navigator.language || 'en'];
    for (var li = 0; li < langs.length; li++) { var code = String(langs[li]).slice(0, 2).toLowerCase(); if (code === 'en') break; if (LANG[code]) { first = LANG[code]; break; } }
  }
  var shuffled = HELLOS.map(function (s, k) { return k; }).filter(function (k) { return k !== first; }).sort(function () { return Math.random() - 0.5; });
  document.querySelectorAll('[data-typewriter]').forEach(function (el) {
    var twoLines = el.hasAttribute('data-two-lines');
    var list = HELLOS.map(function (s) { return twoLines ? s : s.replace('\n', ' '); });
    var out = el.querySelector('[data-typewriter-text]') || el;
    if (reduceMotion) { out.textContent = list[0]; return; }
    var order = [list[first]].concat(shuffled.map(function (k) { return list[k]; }));
    var i = 0, n = 0, deleting = false, ruler = null;
    // Phones: a greeting wider than the screen is set smaller, so it always keeps to its two lines
    function fit(word) {
      if (!twoLines || !el.clientWidth) return;
      el.style.fontSize = '';
      ruler = ruler || document.createElement('canvas').getContext('2d');
      var cs = getComputedStyle(el); ruler.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var wide = Math.max.apply(null, word.split('\n').map(function (l) { return ruler.measureText(l).width; }));
      var room = el.clientWidth - 24;
      if (wide > room) el.style.fontSize = Math.floor(parseFloat(cs.fontSize) * room / wide) + 'px';
    }
    function tick() {
      var word = order[i];
      if (!deleting) {
        if (n === 0) fit(word);
        n++;
        if (n > word.length) { deleting = true; setTimeout(tick, 2000); return; }
      } else {
        n--;
        if (n < 0) { deleting = false; n = 0; i = (i + 1) % order.length; }
      }
      out.textContent = word.slice(0, n);
      setTimeout(tick, deleting ? 50 : 100);
    }
    if (root.classList.contains('returning')) {   // back on Home: the greeting is already written, and carries on from there
      n = order[0].length; deleting = true; out.textContent = order[0];
      setTimeout(tick, 2600);
      return;
    }
    out.textContent = '';
    if (root.classList.contains('first-visit') && on('intro') && document.querySelector('.arrive')) {   // after the opening lifts
      document.addEventListener('home:arrived', function () { setTimeout(tick, 800); }, { once: true });
      return;
    }
    // start once the serif has loaded, so no letters swap typeface mid-word
    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function () { setTimeout(tick, 500); });
  });

  // Animated text: screen readers get the sentence once; the animated pieces sit in one hidden wrapper.
  function spoken(el, text) {
    el.textContent = '';
    var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text;
    var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    el.appendChild(sr); el.appendChild(vis);
    return vis;
  }

  /* ---------- Titles rise from behind a mask, line by line; the plain title goes back once the last line lands ---------- */
  var arrived = null;   // a title that flew in from its gallery card stays where it landed
  try { arrived = sessionStorage.getItem('vtTitle'); sessionStorage.removeItem('vtTitle'); } catch (e) {}
  var here = (location.pathname.replace(/\/$/, '').split('/').pop() || '').replace(/\.html$/, '');
  if (on('vt') && arrived && arrived === here && document.startViewTransition !== undefined) {
    var ht = document.querySelector('.cs-header__title');
    if (ht) { ht.classList.add('is-in', 'settled', 'vt-landed'); }
  }
  if (on('rise')) {
    document.querySelectorAll('.cs-header__title:not(.svc-hero__title):not(.vt-landed), .section-head__title').forEach(function (t) {
      var html = t.innerHTML;
      var parts = html.split(/<br\s*\/?>/i);
      var tmp = document.createElement('div');
      var words = parts.map(function (p) { tmp.innerHTML = p; return tmp.textContent.trim(); }).join(' ');
      var vis = spoken(t, words);
      parts.forEach(function (p, k) {
        var line = document.createElement('span'), inner = document.createElement('span');
        line.className = 'rise-line'; inner.className = 'rise-line__in';
        inner.style.setProperty('--line', k); inner.innerHTML = p;
        line.appendChild(inner); vis.appendChild(line);
      });
      t.classList.add('is-rise');
      vis.lastChild.firstChild.addEventListener('animationend', function () { t.innerHTML = html; t.classList.remove('is-rise'); }, { once: true });
    });
  }

  /* ---------- Photos and mockups fade in once loaded instead of popping in ---------- */
  if (!reduceMotion) {
    document.querySelectorAll('.gcard__img, .gcard__photo, .gcard__holo, .say__chip img, .cs-hero img, .photo img, .cv-sheet img').forEach(function (img) {
      if (img.complete || img.hasAttribute('data-lqip')) return;   // gallery images show a blurred placeholder instead   // loaded, or already failed: either way nothing more will arrive
      img.classList.add('img-wait');
      var go = function () { img.classList.remove('img-wait'); };
      img.addEventListener('load', go, { once: true });
      img.addEventListener('error', go, { once: true });
    });
  }

  /* ---------- Captions: each fact sets in letter by letter ---------- */
  if (on('type')) {
    document.querySelectorAll('.caption__row').forEach(function (row) {
      [].slice.call(row.children).forEach(function (span, k) {
        var text = span.textContent, vis = spoken(span, text);
        text.split('').forEach(function (c, j) {
          var ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c;
          ch.style.animationDelay = (0.55 + k * 0.18 + j * 0.022).toFixed(3) + 's';
          vis.appendChild(ch);
        });
      });
    });
  }

  /* ---------- Images open from a band as they scroll in ---------- */
  if (on('reveal') && 'IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; rio.unobserve(el);
        el.classList.add('revealed');
        setTimeout(function () { el.classList.add('settled'); }, 1700);
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });   // the visible sliver is at the top, so this fires as the picture comes into view
    document.querySelectorAll('.photo, .cv-sheet').forEach(function (el) {   // case-study heroes arrive whole, as before
      if (el.closest('.vt-pair') || el.hasAttribute('data-vt-first') && root.classList.contains('vt-pair')) return;
      el.classList.add('reveal'); rio.observe(el);
    });
  }

  /* ---------- Letter-by-letter reveal ---------- */
  document.querySelectorAll('[data-letters]').forEach(function (el) {
    if (reduceMotion || root.classList.contains('returning')) return;
    var text = el.textContent, vis = spoken(el, text);
    text.split('').forEach(function (ch, k) {
      var s = document.createElement('span');
      s.className = 'letter';
      s.style.animationDelay = (0.1 + k * 0.05) + 's';
      s.textContent = ch;
      vis.appendChild(s);
    });
  });

  if (reduceMotion) return;

  /* ---------- Project cards: a soft light follows the pointer ---------- */
  if (on('glow') && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.gallery .gcard').forEach(function (card) {
      var g = document.createElement('span'); g.className = 'gcard__glow'; g.setAttribute('aria-hidden', 'true');
      card.appendChild(g);
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--gx', (e.clientX - r.left).toFixed(0) + 'px');
        card.style.setProperty('--gy', (e.clientY - r.top).toFixed(0) + 'px');
      }, { passive: true });
    });
  }

  /* ---------- 4: mockups float slightly behind their cards ---------- */
  var floaters = [].slice.call(document.querySelectorAll('.cs-hero img, .gcard__img'));
  var pending = false;
  function float() {
    pending = false;
    if (!on('parallax')) return;
    var vw = innerWidth, vh = innerHeight;
    // Read every position first, then write, so one scroll frame forces layout once rather than once per image.
    var moves = [];
    floaters.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200 || r.right < -200 || r.left > vw + 200) return;
      moves.push([el, -(r.top + r.height / 2 - vh / 2) * 0.05, -(r.left + r.width / 2 - vw / 2) * 0.04]);
    });
    moves.forEach(function (m) {
      m[0].style.setProperty('--py', m[1].toFixed(1) + 'px');
      m[0].style.setProperty('--px', m[2].toFixed(1) + 'px');
    });
  }
  function onScrollFloat() { if (!pending) { pending = true; raf(float); } }

  /* ---------- 10: mockups sway inside their cards as you scroll ---------- */
  // Scroll velocity feeds a target; each frame the sway eases toward it and the target decays,
  // so the lean builds gently with speed and floats back to rest after the scroll stops.
  var MAX_LEAN = 1.5, MAX_LAG = 6;
  var sway = new Map();           // gallery -> { pos, t, target, lean, running, horizontal }
  function lean(scroller, gallery, pos, horizontal) {
    if (!on('lean') || !gallery) return;
    var now = performance.now(), s = sway.get(gallery);
    if (!s) { s = { pos: pos, t: now, target: 0, lean: 0, running: false }; sway.set(gallery, s); }
    var v = (pos - s.pos) / Math.max(now - s.t, 8);                   // px per ms, signed
    s.target = Math.max(-1, Math.min(1, s.target * 0.5 + v * 0.35));  // -1..1, smoothed across events
    s.pos = pos; s.t = now; s.horizontal = horizontal;
    if (!s.running) { s.running = true; raf(function frame() { step(gallery, s, frame); }); }
  }
  function step(gallery, s, frame) {
    s.lean += (s.target - s.lean) * 0.12;       // ease toward the target
    s.target *= 0.9;                            // and let the target fade back to rest
    var deg = s.lean * MAX_LEAN, lag = -s.lean * MAX_LAG;
    gallery.style.setProperty('--lean', deg.toFixed(3) + 'deg');
    gallery.style.setProperty('--lag-x', (s.horizontal ? lag : 0).toFixed(2) + 'px');
    gallery.style.setProperty('--lag-y', (s.horizontal ? 0 : lag).toFixed(2) + 'px');
    if (Math.abs(s.lean) < 0.002 && Math.abs(s.target) < 0.002) {
      s.running = false;
      gallery.style.setProperty('--lean', '0deg'); gallery.style.setProperty('--lag-x', '0px'); gallery.style.setProperty('--lag-y', '0px');
      return;
    }
    raf(frame);
  }

  document.addEventListener('scroll', function (e) {
    onScrollFloat();
    var t = e.target;
    if (t === document) {
      var g = document.querySelector('.gallery');
      if (g && g.scrollHeight <= g.clientHeight + 1 && g.scrollWidth <= g.clientWidth + 1) lean(window, g, scrollY, false);
    } else if (t.classList && t.classList.contains('gallery')) {
      var h = t.scrollWidth > t.clientWidth + 1; lean(t, t, h ? t.scrollLeft : t.scrollTop, h);
    }
  }, { capture: true, passive: true });
  addEventListener('resize', onScrollFloat);
  float();

  /* ---------- the framing question arrives word by word ---------- */
  if (on('words')) {
    document.querySelectorAll('.cs-header__question').forEach(function (q) {
      var text = q.textContent, vis = spoken(q, text);
      text.split(/(\s+)/).forEach(function (part, k) {
        if (/^\s+$/.test(part)) { vis.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement('span');
        w.className = 'w';
        w.style.animationDelay = (0.55 + (k / 2) * 0.045).toFixed(3) + 's';
        w.textContent = part;
        vis.appendChild(w);
      });
    });
  }

  /* ---------- case-study chapters — hero first, then its cards ---------- */
  if (on('chapters') && matchMedia('(min-width: 1280px)').matches) {
    document.querySelectorAll('.cs-group').forEach(function (g) {
      var hero = g.querySelector('.cs-hero');
      if (hero) hero.style.setProperty('--appear-delay', '0s');
      g.querySelectorAll('.cs-card').forEach(function (c, k) { c.style.setProperty('--appear-delay', (0.22 + k * 0.2) + 's'); });
    });
  }

  /* ---------- previous and next projects' tints rise from their own sides near the end ---------- */
  var footer = document.querySelector('.cs-footer'), bleeds = [];
  if (on('bleed') && footer) {
    [['prev', '.next__card--prev'], ['next', '.next__card--next']].forEach(function (pair) {
      var card = document.querySelector(pair[1]);
      if (!card) return;
      var b = document.createElement('div');
      b.className = 'next-bleed next-bleed--' + pair[0]; b.setAttribute('aria-hidden', 'true');
      b.style.setProperty('--bleed-tint', card.style.getPropertyValue('--card-tint'));
      document.body.appendChild(b);
      bleeds.push(b);
    });
  }
  var bleedPending = false;
  function bleedStep() {
    bleedPending = false;
    var f = footer.getBoundingClientRect(), vh = innerHeight;
    var o = Math.max(0, Math.min(1, (vh - f.top + 120) / (vh * 0.7)));
    bleeds.forEach(function (b) { b.style.setProperty('--bleed-o', (o * 0.95).toFixed(3)); });
  }
  if (bleeds.length) {
    addEventListener('scroll', function () { if (!bleedPending) { bleedPending = true; raf(bleedStep); } }, { passive: true });
    bleedStep();
  }

  /* ---------- Read.me photos develop like film ---------- */
  if (on('develop') && 'IntersectionObserver' in window) {
    var dio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('developed'); dio.unobserve(en.target); } });
    }, { threshold: 0.3 });
    document.querySelectorAll('.photo').forEach(function (p) { dio.observe(p); });
  }

})();

/* ---------- First visit is remembered after this page ---------- */
try { localStorage.setItem('visited', '1'); } catch (e) {}

/* ---------- Liquid glass on the nav ----------
   Every browser gets the frosted, glossy version from CSS. Chromium browsers can also refract what is behind the glass,
   so they get .lg-refract and an edge lens: for each piece of glass we draw a displacement map the size of that piece,
   flat in the middle and bending steeply toward the rim (following its rounded shape), and use it as a backdrop filter.
   The map is redrawn whenever the piece changes size (View All opening, for example). */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('m-glass')) return;
  var brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
  var chromium = brands.some(function (b) { return /Chromium/.test(b.brand); });
  if (!chromium || !window.ResizeObserver || window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return;

  var NS = 'http://www.w3.org/2000/svg';
  var holder = document.createElementNS(NS, 'svg');
  holder.setAttribute('width', '0'); holder.setAttribute('height', '0'); holder.setAttribute('aria-hidden', 'true');
  holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.appendChild(holder);
  root.classList.add('lg-refract');

  var BEZEL = 16;    // how far in from the rim the bend reaches, in px
  var STRENGTH = 34; // the largest shift, at the very rim, in px
  var cache = {};

  // Signed distance from a point to a rounded rectangle (negative inside)
  function sdf(x, y, w, h, r) {
    var qx = Math.abs(x - w / 2) - (w / 2 - r), qy = Math.abs(y - h / 2) - (h / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function lens(w, h, r) {
    var key = w + 'x' + h + 'r' + Math.round(r);
    if (cache[key]) return cache[key];
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
    for (var py = 0; py < h; py++) {
      for (var px = 0; px < w; px++) {
        var x = px + .5, y = py + .5, k = (py * w + px) * 4;
        var depth = -sdf(x, y, w, h, r), vx = 0, vy = 0;
        if (depth > 0 && depth < BEZEL) {
          var gx = sdf(x + .5, y, w, h, r) - sdf(x - .5, y, w, h, r), gy = sdf(x, y + .5, w, h, r) - sdf(x, y - .5, w, h, r);
          var len = Math.hypot(gx, gy) || 1, t = 1 - depth / BEZEL, mag = t * t * (3 - 2 * t);   // smooth, steepest at the rim
          vx = -gx / len * mag; vy = -gy / len * mag;                                           // sample from further inside
        }
        d[k] = 128 + vx * 127; d[k + 1] = 128 + vy * 127; d[k + 2] = 128; d[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    var id = 'lg-' + key;
    var f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id); f.setAttribute('x', '0'); f.setAttribute('y', '0');
    f.setAttribute('width', w); f.setAttribute('height', h);
    f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = '<feImage href="' + c.toDataURL() + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="map"/>'
      + '<feDisplacementMap in="SourceGraphic" in2="map" scale="' + STRENGTH + '" xChannelSelector="R" yChannelSelector="G"/>';
    holder.appendChild(f);
    return (cache[key] = id);
  }
  function apply(el) {
    var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h) return;
    var r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2);
    el.style.setProperty('--lg-lens', 'url(#' + lens(w, h, r) + ')');
  }
  // While a piece is animating its size (View All opening), wait until it settles, so one lens is drawn per size it rests at
  var ro = new ResizeObserver(function (es) {
    es.forEach(function (e) {
      var el = e.target;
      clearTimeout(el._lg);
      el._lg = setTimeout(function () { apply(el); }, 140);
    });
  });
  document.querySelectorAll('.sitenav__menu, .sitenav__back, .sitenav .chip')
    .forEach(function (el) { apply(el); ro.observe(el); });

  // The bottom edge of the window: a strip of glass that bends the page more and more toward the very bottom
  var edge = document.querySelector('.edge > i'), EDGE = 120, BEND = 72;   // BEND: twice the largest shift, in px
  if (edge) {
    var c = document.createElement('canvas'); c.width = 4; c.height = EDGE;
    var ctx = c.getContext('2d');
    for (var y = 0; y < EDGE; y++) { var t = (y + .5) / EDGE; ctx.fillStyle = 'rgb(128,' + Math.round(128 - 127 * t * t * t) + ',128)'; ctx.fillRect(0, y, 4, 1); }
    var map = c.toDataURL(), old = null;
    var bend = function () {
      var w = document.documentElement.clientWidth, id = 'lg-edge-' + w;
      if (old && old.id === id) return;
      var f = document.createElementNS(NS, 'filter');
      f.setAttribute('id', id); f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', w); f.setAttribute('height', EDGE);
      f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
      f.innerHTML = '<feImage href="' + map + '" x="0" y="0" width="' + w + '" height="' + EDGE + '" preserveAspectRatio="none" result="map"/>'
        + '<feDisplacementMap in="SourceGraphic" in2="map" scale="' + BEND + '" xChannelSelector="R" yChannelSelector="G"/>';
      holder.appendChild(f); edge.style.backdropFilter = 'url(#' + id + ')';
      if (old) old.remove();
      old = f;
    };
    var later; bend();
    addEventListener('resize', function () { clearTimeout(later); later = setTimeout(bend, 140); });
  }
})();

/* ---------- Motion, third pass ----------
   follow:  the aura drifts a little toward the pointer
   glint:   the light on the glass nav moves with the pointer
   slide:   the Scope and Timing selection glides between options */
(function () {
  var root = document.documentElement;
  var on = function (f) { return root.classList.contains('m-' + f); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Aura follows the pointer, slowly
  var auras = [].slice.call(document.querySelectorAll('.aura'));
  if (auras.length && fine && on('follow') && !reduce) {
    var tx = 0, ty = 0, ax = 0, ay = 0, moving = false;
    var drift = function () {
      ax += (tx - ax) * 0.04; ay += (ty - ay) * 0.04;
      auras.forEach(function (a) { a.style.setProperty('--ax', ax.toFixed(2) + '%'); a.style.setProperty('--ay', ay.toFixed(2) + '%'); });
      if (Math.abs(tx - ax) > 0.01 || Math.abs(ty - ay) > 0.01) requestAnimationFrame(drift); else moving = false;
    };
    document.addEventListener('pointermove', function (e) {
      tx = (e.clientX / innerWidth - 0.5) * 6; ty = (e.clientY / innerHeight - 0.5) * 6;   // up to 3% either way
      if (!moving) { moving = true; requestAnimationFrame(drift); }
    }, { passive: true });
  }

  // The glass nav's highlight leans toward the pointer
  if (fine && on('glint') && on('glass') && !reduce) {
    var glass = [].slice.call(document.querySelectorAll('.sitenav__menu, .sitenav__back, .sitenav .chip'));
    var gp = false, px = 0;
    var tilt = function () {
      gp = false;
      glass.forEach(function (el) {
        var r = el.getBoundingClientRect(); if (!r.width) return;
        var x = (px - r.left) / r.width;                     // where the pointer sits relative to this piece
        x = Math.max(-0.2, Math.min(1.2, x));
        el.style.setProperty('--lg-x', (15 + x * 70).toFixed(1) + '%');
      });
    };
    document.addEventListener('pointermove', function (e) { px = e.clientX; if (!gp) { gp = true; requestAnimationFrame(tilt); } }, { passive: true });
  }

  // Scope and Timing: one highlight that glides to the chosen option
  if (on('slide')) {
    document.querySelectorAll('.choices').forEach(function (set) {
      var glider = document.createElement('span');
      glider.className = 'choices__glider'; glider.setAttribute('aria-hidden', 'true');
      set.prepend(glider); set.classList.add('has-glider');
      var place = function (instant) {
        var chosen = set.querySelector('.choice__input:checked');
        if (!chosen) { glider.style.opacity = 0; return; }
        var lab = chosen.nextElementSibling, s = set.getBoundingClientRect(), r = lab.getBoundingClientRect();
        if (!r.width) return;
        if (instant) glider.style.transition = 'none';
        glider.style.opacity = 1;
        glider.style.transform = 'translate(' + (r.left - s.left) + 'px,' + (r.top - s.top) + 'px)';
        glider.style.width = r.width + 'px'; glider.style.height = r.height + 'px';
        if (instant) { glider.offsetWidth; glider.style.transition = ''; }
      };
      set.addEventListener('change', function () { place(false); });
      if (window.ResizeObserver) new ResizeObserver(function () { place(true); }).observe(set);
      var form = set.closest('form');
      if (form) form.addEventListener('reset', function () { setTimeout(function () { place(false); }, 0); });
      place(true);
    });
  }
})();

/* ---------- Project cards follow the pointer, like Apple TV's focus ----------
   The card tips toward the cursor in 3D and lifts a little; its mockup slides further than the card does,
   so the art seems to float above it, and the card's light (gcard__glow) tracks the pointer. On leaving, it eases flat. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('m-tv')) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.gallery .gcard').forEach(function (card) {
    var raf = 0, nx = 0, ny = 0;
    var paint = function () {
      raf = 0;
      card.style.setProperty('--rx', (-ny * 5).toFixed(2) + 'deg');   // tip up/down
      card.style.setProperty('--ry', (nx * 7).toFixed(2) + 'deg');    // tip left/right
      card.style.setProperty('--ix', (nx * 12).toFixed(1) + 'px');    // the mockup travels further than the card
      card.style.setProperty('--iy', (ny * 10).toFixed(1) + 'px');
    };
    card.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      card.classList.add('is-tv');
    });
    card.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = card.getBoundingClientRect();
      nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    card.addEventListener('pointerleave', function () {
      nx = ny = 0; paint();
      card.classList.remove('is-tv');
    });
  });
})();

/* ---------- Case studies: a hero image opens larger over a frosted backdrop ----------
   Click (or Enter / Space) on a hero: it grows from where it sits into a large view, with the project and the features
   beside it underneath. Clicking anywhere but the image, pressing Escape, or the close button shrinks it back into place. */
(function () {
  var heroes = [].slice.call(document.querySelectorAll('.case .cs-hero'));
  if (!heroes.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  var project = (document.title.split(' — ')[0] || '').trim();

  var lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', project + ' image');
  lb.innerHTML = '<div class="lb__backdrop"></div>'
    + '<figure class="lb__stage"><img class="lb__img" alt=""><figcaption class="lb__info"></figcaption></figure>'
    + '<button class="lb__close" type="button" aria-label="Close">'
    + '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
  document.body.appendChild(lb);
  var bg = lb.querySelector('.lb__backdrop'), img = lb.querySelector('.lb__img'), info = lb.querySelector('.lb__info'), closeBtn = lb.querySelector('.lb__close');
  var current = null, busy = false;

  var scratch = document.createElement('div');
  var text = function (el) {   // the card titles break lines with <br>, which should read as a space here
    if (!el) return '';
    scratch.innerHTML = el.innerHTML.replace(/<br[^>]*>/gi, ' ');
    return scratch.textContent.replace(/\s+/g, ' ').trim();
  };
  function details(hero) {
    var cards = hero.parentNode ? [].slice.call(hero.parentNode.querySelectorAll('.cs-card')) : [];
    return '<p class="lb__project">' + project + '</p>' + (cards.length ? '<div class="lb__cards">' + cards.map(function (c) {
      return '<div class="lb__card"><p class="lb__label">' + text(c.querySelector('.cs-card__label')) + '</p>'
        + '<p class="lb__title">' + text(c.querySelector('.cs-card__title')) + '</p>'
        + '<p class="lb__body">' + text(c.querySelector('.cs-card__body')) + '</p></div>';
    }).join('') + '</div>' : '');
  }
  // where the hero sits, as a transform for the large image
  function fromHero(hero) {
    var a = hero.getBoundingClientRect(), b = img.getBoundingClientRect();
    var s = Math.min(a.width / b.width, a.height / b.height);
    return 'translate(' + (a.left + a.width / 2 - (b.left + b.width / 2)) + 'px,' + (a.top + a.height / 2 - (b.top + b.height / 2)) + 'px) scale(' + s + ')';
  }

  function open(hero) {
    if (busy || current) return;
    var src = hero.querySelector('img');
    if (!src) return;
    current = hero;
    img.src = src.currentSrc || src.src;
    if (src.srcset) { img.srcset = src.srcset; img.sizes = '(min-width: 800px) 80vw, 96vw'; }
    info.innerHTML = details(hero);
    lb.style.setProperty('--tint', getComputedStyle(document.body).getPropertyValue('--tint'));
    lb.hidden = false;
    document.documentElement.classList.add('lb-open');
    closeBtn.focus({ preventScroll: true });
    if (reduce || !img.animate) return;
    busy = true;
    hero.style.visibility = 'hidden';
    bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease' });
    info.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 250, easing: EASE, fill: 'backwards' });
    closeBtn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 300, fill: 'backwards' });
    var a = img.animate([{ transform: fromHero(hero), opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: EASE });
    var done = function () { busy = false; };
    a.finished.then(done, done);
  }
  var closing = false;
  function close() {
    if (!current || closing) return;
    closing = true;
    // closing during the opening animation picks up from wherever the image has got to
    [bg, info, closeBtn].forEach(function (el) { el.getAnimations().forEach(function (x) { x.finish(); }); });
    img.getAnimations().forEach(function (x) { x.cancel(); });
    var hero = current;
    var finish = function () {
      lb.hidden = true; current = null; busy = false; closing = false;
      hero.style.visibility = '';
      document.documentElement.classList.remove('lb-open');
      img.removeAttribute('srcset'); img.src = '';
      hero.focus({ preventScroll: true });
    };
    if (reduce || !img.animate) { finish(); return; }
    busy = true;
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease', fill: 'forwards' });
    info.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    closeBtn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    var a = img.animate([{ transform: 'none' }, { transform: fromHero(hero) }], { duration: 520, easing: EASE, fill: 'forwards' });
    a.finished.then(function () {
      [bg, info, closeBtn, img].forEach(function (el) { el.getAnimations().forEach(function (x) { x.cancel(); }); });
      finish();
    }, finish);
  }

  heroes.forEach(function (hero) {
    hero.setAttribute('role', 'button'); hero.tabIndex = 0;
    hero.setAttribute('aria-label', 'View this ' + project + ' image larger');
    hero.addEventListener('click', function () { open(hero); });
    hero.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(hero); } });
  });
  // anywhere but the image closes it
  lb.addEventListener('click', function (e) { if (e.target !== img) close(); });
  document.addEventListener('keydown', function (e) {
    if (!current) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }   // the close button is the only stop inside the view
  });
})();

/* ---------- Home arrival ----------
   - First visit: the avatar mark and name hold on the aura for a moment; then the color sinks into the page's glow and
     the mark travels to its place in the layout (any scroll, click or key starts that right away).
   - Once per visit: coming back to Home, everything is already in place (.returning, set in the head).
   - Gallery cards wait until their own art has decoded (or a moment has passed), so no card shows up half-empty;
     their blurred placeholders sharpen as the real images arrive. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Placeholders: a gallery image still loading shows its tiny blurred stand-in
  document.querySelectorAll('img[data-lqip]').forEach(function (img) {
    if (img.complete && img.naturalWidth) return;
    img.classList.add('is-lqip');
    var done = function () { img.classList.remove('is-lqip'); };
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });

  // The other theme's photos load only when someone reaches for the theme switch
  var warm = function (e) {
    if (!e.target.closest || !e.target.closest('[data-theme-toggle]')) return;
    document.querySelectorAll('.gallery img.for-light[loading="lazy"], .gallery img.for-dark[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });
    ['pointerover', 'pointerdown', 'focusin'].forEach(function (t) { document.removeEventListener(t, warm); });
  };
  ['pointerover', 'pointerdown', 'focusin'].forEach(function (t) { document.addEventListener(t, warm, { passive: true }); });

  if (document.querySelector('.home-main')) { try { sessionStorage.setItem('homeSeen', '1'); } catch (e) {} }

  // Cards reveal with their art
  var cards = [].slice.call(document.querySelectorAll('.gallery .gcard'));
  if (root.classList.contains('returning')) cards.forEach(function (c) { c.classList.add('is-in', 'is-ready', 'settled'); });
  else if (cards.length) {
    if (reduce || !('IntersectionObserver' in window)) cards.forEach(function (c) { c.classList.add('is-ready'); });
    else {
      var ready = function (c) { c.classList.add('is-ready'); };
      cards.forEach(function (c) {
        var img = [].slice.call(c.querySelectorAll('.gcard__img, .gcard__photo, .gcard__holo')).filter(function (i) { return i.offsetParent !== null; })[0];
        if (!img || (img.complete && img.naturalWidth)) { ready(c); return; }
        (img.decode ? img.decode() : Promise.resolve()).then(function () { ready(c); }, function () { ready(c); });
      });
      // whatever happens, a card that is on screen shows within a moment
      var wait = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          wait.unobserve(e.target);
          setTimeout(function () { ready(e.target); }, 1100);
        });
      });
      cards.forEach(function (c) { if (!c.classList.contains('is-ready')) wait.observe(c); });
    }
  }

  // First-visit opening
  var veil = document.querySelector('.arrive');
  if (!veil) return;
  var showing = root.classList.contains('first-visit') && root.classList.contains('m-intro') && !reduce;
  if (!showing) { veil.remove(); return; }
  var shown = function (sel) { return [].slice.call(document.querySelectorAll(sel)).filter(function (i) { return i.getClientRects().length; })[0]; };
  var small = window.matchMedia('(max-width: 799px)').matches;
  root.classList.add(small ? 'flight-sm' : 'flight-lg');   // which of the page's own marks stays hidden until this one lands on it

  // The mark's flight: across and down run on slightly different curves, so it travels on a gentle arc
  function fly() {
    var mark = shown('.arrive__logo'), home = shown(small ? '.sitenav__home img' : '.home-me img');
    var land = function () { root.classList.add('landed'); fly1.style.visibility = 'hidden'; };
    var fly1 = veil.querySelector('.arrive__fly'), fly2 = fly1.firstElementChild;
    if (home && window.WHOpening && root.classList.contains('gl-on')) {   // the shader flies it: to where the sunburst sits in the mark
      window.WHOpening.leave(function () {
        var r = home.getBoundingClientRect();
        if (small) return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width * .667 };   // phones show the sunburst alone
        return { x: r.left + r.width * .7041, y: r.top + r.height * .4906, d: r.width * .3217 };
      }, land);
      return;
    }
    if (!mark || !home || !fly1.animate) { land(); return; }
    var a = mark.getBoundingClientRect(), b = home.getBoundingClientRect();
    var rising = parseFloat((getComputedStyle(fly1).translate || '').split(' ')[1]) || 0;   // if skipped while still rising in
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2) + rising, s = b.width / a.width;
    var T = 1200;
    fly1.animate([{ transform: 'none' }, { transform: 'translateX(' + dx + 'px)' }], { duration: T, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' });
    fly2.animate([{ transform: 'none' }, { transform: 'translateY(' + dy + 'px) scale(' + s + ')' }], { duration: T, easing: 'cubic-bezier(.55, 0, .16, 1)', fill: 'forwards' });
    if (!small) {   // the place it lands scrolls with the page
      var y0 = window.scrollY, box = veil.querySelector('.arrive__mark');
      addEventListener('scroll', function () { box.style.translate = '0 ' + (y0 - window.scrollY) + 'px'; }, { passive: true });
    }
    setTimeout(land, T);
  }
  var gone = false;
  var lift = function () {
    if (gone) return;
    gone = true;
    fly();
    root.classList.add('arrived');
    document.dispatchEvent(new Event('home:arrived'));
    setTimeout(function () { if (window.WHOpening) window.WHOpening.stop(); veil.remove(); cards.forEach(function (c) { if (c.classList.contains('is-in')) c.classList.add('settled'); }); }, 1700);
  };
  var first = shown('.say__chip img');
  // The shader opening needs about two and a half seconds from its first frame to form the mark and write the name; the simple one, one
  var shader = root.classList.contains('m-gl');
  var minWait = new Promise(function (r) {
    if (!shader) { setTimeout(r, 950); return; }
    var asked = Date.now();
    (function check() {
      if (root.classList.contains('gl-on')) setTimeout(r, 2650);
      else if (!root.classList.contains('m-gl') || Date.now() - asked > 2500) setTimeout(r, 950);
      else setTimeout(check, 40);
    })();
  });
  var art = first && first.decode ? first.decode().catch(function () {}) : Promise.resolve();
  Promise.all([minWait, Promise.race([art, new Promise(function (r) { setTimeout(r, shader ? 3600 : 1800); })])]).then(lift);
  ['wheel', 'pointerdown', 'keydown', 'touchstart'].forEach(function (t) { addEventListener(t, lift, { once: true, passive: true }); });
})();

/* ---------- Home: the sentence ----------
   - Once per visit, and whenever the mark is clicked, its pictures are dealt into it from a small deck while its words come into focus.
   - With a mouse, pointing at a project's word opens its picture into a card in the clearest space nearby, tints the page with the
     project's color and asks the project's question. The card can be pointed at and clicked too. Escape puts it away.
   - Touch screens have neither: a tap goes straight to the project, and its small picture grows into the page. */
(function () {
  var say = document.querySelector('.say');
  if (!say) return;
  var root = document.documentElement, main = document.querySelector('.home-main'), bio = main.querySelector('.home-bio');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]static\b/.test(location.search);
  var links = [].slice.call(say.querySelectorAll('.say__link')), chips = links.map(function (l) { return l.querySelector('.say__chip'); });
  var words = [].slice.call(say.querySelectorAll('.say__w, .say__unit'));
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* Dealing: each picture starts in the deck, face down, and turns over on its way to its place in the line */
  var dealing = false, EASE = 'cubic-bezier(.22, 1, .36, 1)';
  words.forEach(function (w, k) { w.style.setProperty('--d', k); });
  var flat = 'translate(0px, 0px) rotate(0deg) scale(1, 1) perspective(900px) rotateY(0deg)';
  function deck() {
    var x = innerWidth / 2, y = Math.min(innerHeight, main.offsetHeight) * .58, h = clamp(Math.min(innerWidth, innerHeight) * .2, 84, 190);
    return chips.map(function (c, i) {
      var r = c.getBoundingClientRect(), lean = (i % 2 ? -1 : 1) * (1.5 + i * .7);
      return 'translate(' + (x - r.left - r.width / 2).toFixed(1) + 'px, ' + (y - r.top - r.height / 2 + i * 1.5).toFixed(1) + 'px) rotate(' + lean + 'deg) scale(' +
        (h * 1.4 / r.width).toFixed(3) + ', ' + (h / r.height).toFixed(3) + ') perspective(900px) rotateY(180deg)';
    });
  }
  function backs() {
    chips.forEach(function (c, i) {
      c.style.setProperty('--z', chips.length - i);
      if (c.querySelector('.say__back')) return;
      var b = document.createElement('span'); b.className = 'say__back'; c.appendChild(b);
    });
  }
  // The back shows for the first half of the turn and the picture for the second; both run on one clock, so they swap edge-on
  function turn(c, from, to, opt, up) {
    c.lastElementChild.animate([{ opacity: up ? 1 : 0 }, { opacity: up ? 1 : 0, offset: .5 }, { opacity: up ? 0 : 1, offset: .5 }, { opacity: up ? 0 : 1 }], opt);
    return c.animate([{ transform: from }, { transform: to }], opt);
  }
  function deal(lead) {
    dealing = true; light(-1);
    backs();
    say.classList.add('is-in', 'is-away');
    var from = deck(), gather = say.classList.contains('is-gathered');
    chips.forEach(function (c, i) {
      if (!gather) c.animate([{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }], { duration: 520, delay: (chips.length - i) * 22, easing: EASE, fill: 'backwards' });
      var a = turn(c, from[i], flat, { duration: 1150, delay: lead + i * 72, easing: EASE, fill: 'backwards' }, true);
      if (i === chips.length - 1) a.finished.then(done, done);
    });
    say.style.setProperty('--lead', (lead - 120) / 1000 + 's');
    say.offsetWidth;   // the words start from away
    say.classList.remove('is-away', 'is-gathered'); say.classList.add('is-dealing');
    setTimeout(done, lead + 2600);
    function done() {
      if (!dealing) return;
      dealing = false;
      say.classList.remove('is-dealing');
      chips.forEach(function (c) { var b = c.querySelector('.say__back'); if (b) b.remove(); });
      stale = true;
      links.some(function (l, i) { if (l.matches(':hover') && hover) { light(i); return true; } });
    }
  }
  function again() {
    if (dealing || still || !say.animate) return;
    dealing = true; light(-1);
    setTimeout(function () {   // any open card goes home first
      backs();
      say.classList.add('is-away', 'is-gathered');
      var to = deck(), n = chips.length, last;
      chips.forEach(function (c, i) { last = turn(c, flat, to[i], { duration: 640, delay: (n - 1 - i) * 26, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'both' }, false); if (i === 0) last.finished.then(next, next); });
      function next() {
        var old = say.getAnimations({ subtree: true }).filter(function (a) { return a.effect.getTiming().fill === 'both'; });
        deal(140);
        old.forEach(function (a) { a.cancel(); });
      }
    }, now < 0 && !document.querySelector('.say-peek.is-up') ? 0 : 420);
  }
  [].forEach.call(document.querySelectorAll('.home-me, .sitenav__home'), function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (scrollY > 8) window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); else again();
    });
  });

  /* Pointing at a word */
  var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var now = -1, wait = 0, stale = true, peeks = [], spots = [], W = 0, H = 0, pw = 0, ph = 0, ns = 0, low = 0, tokens = [], corners = [];
  var glow, ask;
  function at(e) { var m = main.getBoundingClientRect(), r = e.getBoundingClientRect(); return { e: e, x: r.left - m.left, y: r.top - m.top, w: r.width, h: r.height }; }
  function measure() {
    stale = false; spots = [];
    W = main.clientWidth; H = main.clientHeight;
    pw = Math.round(Math.min(clamp(W * .21, 220, 400), H * .31)); ph = Math.round(pw * 1.24); ns = Math.round(Math.min(W > 1500 ? 64 : 52, pw * .2));
    main.style.setProperty('--pw', pw + 'px'); main.style.setProperty('--ph', ph + 'px'); main.style.setProperty('--ns', ns + 'px');
    tokens = words.map(at);
    corners = [at(main.querySelector('.home-me')), at(main.querySelector('.home-theme'))];
    low = Math.min(at(main.querySelector('.home-hello')).y, at(bio).y) - 24;
  }
  var over = function (t, x, y, w, h, by) { return t.x < x + w + by && t.x + t.w > x - by && t.y < y + h + by && t.y + t.h > y - by; };
  // The clearest space near a word: never over the word itself or the corners, and over as few other words as possible
  function spot(i) {
    if (spots[i]) return spots[i];
    var me = tokens.filter(function (t) { return t.e.contains(links[i]); })[0], best = null, pad = tokens[0].x, x, y;
    var word = { x: me.x, y: me.y + me.h * .08, w: me.w, h: me.h * .88 };
    for (y = 20; y <= Math.max(20, low - ph) + .1; y += Math.max(6, (low - ph - 20) / 26)) for (x = pad; x <= W - pad - pw + .1; x += (W - 2 * pad - pw) / 44) {
      var c = Math.hypot(x + pw / 2 - me.x - me.w / 2, y + ph / 2 - me.y - me.h / 2) / me.h * .62;
      if (over(word, x, y, pw, ph, 8)) c += 60;
      corners.forEach(function (t) { if (t.w && over(t, x, y, pw, ph, 14)) c += 60; });
      tokens.forEach(function (t) {
        var ox = Math.min(x + pw + 14, t.x + t.w) - Math.max(x - 14, t.x), oy = Math.min(y + ph, t.y + t.h) - Math.max(y, t.y);
        if (ox > 0 && oy > 0) c += t.w * t.h * (t.e.classList.contains('say__w') ? .8 : 1) / (pw * ph);
      });
      if (!best || c < best.c) best = { c: c, x: x, y: y };
    }
    best.lean = best.x + pw / 2 < me.x ? -2 : 2;
    best.covers = tokens.filter(function (t) { return t !== me && over(t, best.x, best.y, pw, ph, 4); }).map(function (t) { return t.e; });
    return (spots[i] = best);
  }
  function make(i) {
    var l = links[i], p = document.createElement('a'), img = chips[i].querySelector('img');
    p.className = 'say-peek' + (l.classList.contains('say__link--grad') ? ' say-peek--grad' : '');
    p.setAttribute('href', l.getAttribute('href')); p.setAttribute('aria-hidden', 'true'); p.tabIndex = -1; p.draggable = false;
    p.style.cssText = l.style.cssText;   // the same colors and page-transition names
    p.innerHTML = '<span class="say-peek__tilt"><span class="say-peek__shade"></span><span class="say-peek__card"><span class="say-peek__art"></span><span class="say-peek__name"></span><span class="say-peek__field"></span></span></span>';
    p.querySelector('.say-peek__art').appendChild(img.cloneNode());
    p.querySelector('.say-peek__name').textContent = l.dataset.name;
    p.querySelector('.say-peek__field').textContent = l.dataset.field;
    p.addEventListener('pointerenter', function () { if (now === i) clearTimeout(wait); });
    p.addEventListener('pointerleave', leave);
    main.appendChild(p);
    return (peeks[i] = p);
  }
  function put(p, x, y, s, edge, round, lean) {
    p.style.transform = 'translate(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')';
    p.firstElementChild.style.transform = 'rotate(' + lean + 'deg)';
    p.querySelector('.say-peek__card').style.clipPath = 'inset(' + edge + ' round ' + round + ')';
    p.querySelector('.say-peek__shade').style.inset = edge;   // the shadow hugs the card as it opens
  }
  // Tucked in: the card shrunk and cropped to exactly the small picture in the line, so nothing jumps as it leaves or lands
  function tuck(i) {
    var c = at(chips[i]), img = chips[i].querySelector('img'), k = img.getAttribute('width') / img.getAttribute('height');
    var ah = ph * .95 - ns - 58, ax = pw / 2, ay = ph * .05 + ah / 2;
    var s = Math.min(c.w * .88, c.h * .86 * k) / Math.min(pw * .88, ah * .86 * k), w = c.w / s, h = c.h / s;
    var edge = [ay - h / 2, pw - ax - w / 2, ph - ay - h / 2, ax - w / 2].map(function (v) { return v.toFixed(1) + 'px'; }).join(' ');
    put(peeks[i], c.x + c.w / 2 - ax * s, c.y + c.h / 2 - ay * s, s, edge, (parseFloat(getComputedStyle(chips[i]).borderTopLeftRadius) / s).toFixed(1) + 'px', 0);
  }
  function open(i) {
    var p = peeks[i] || make(i), b = spot(i);
    clearTimeout(p.timer);
    if (!p.classList.contains('is-up') && !still) { tuck(i); p.classList.add('is-up'); p.offsetWidth; p.classList.add('is-moving'); }
    p.classList.add('is-up', 'is-on'); chips[i].classList.add('is-out', 'is-open');
    put(p, b.x, b.y, 1, '0px 0px 0px 0px', '12px', b.lean);
    b.covers.forEach(function (e) { e.classList.add('is-gone'); });
  }
  function close(i) {
    var p = peeks[i];
    if (!p) return;
    p.classList.remove('is-on'); chips[i].classList.remove('is-open');
    say.querySelectorAll('.is-gone').forEach(function (e) { e.classList.remove('is-gone'); });
    var home = function () { p.classList.remove('is-up', 'is-moving'); chips[i].classList.remove('is-out'); };
    if (still) { home(); return; }
    tuck(i); p.timer = setTimeout(home, 760);
  }
  function light(i) {
    clearTimeout(wait);
    if (i === now || !hover || (i >= 0 && dealing)) return;
    var was = now, roomy = innerWidth >= 800;
    now = i;
    if (stale && i >= 0) measure();
    if (was >= 0) close(was);
    say.classList.toggle('is-lit', i >= 0);
    links.forEach(function (l, k) { l.parentNode.classList.toggle('is-on', k === i); });
    bio.classList.toggle('is-asking', i >= 0 && roomy);
    if (i >= 0) {
      if (!glow.classList.contains('is-on')) glow.style.transition = 'none';   // from nothing: straight to this color, rather than from the last one
      glow.style.setProperty('--light', getComputedStyle(links[i]).getPropertyValue('--wash'));
      glow.offsetWidth; glow.style.transition = '';
      if (roomy) { ask.textContent = links[i].dataset.ask; ask.style.setProperty('--ink', links[i].style.getPropertyValue('--ink')); open(i); }
    }
    glow.classList.toggle('is-on', i >= 0);
  }
  function leave() { clearTimeout(wait); wait = setTimeout(function () { light(-1); }, 130); }   // a moment's grace, to cross from word to word or word to card
  if (hover) {
    glow = document.createElement('div'); glow.className = 'home-light'; glow.setAttribute('aria-hidden', 'true');
    document.querySelector('.sky').insertAdjacentElement('afterend', glow);
    ask = document.createElement('span'); ask.className = 'home-bio__line home-bio__ask'; ask.setAttribute('aria-hidden', 'true'); bio.appendChild(ask);
    links.forEach(function (l, i) {
      l.draggable = false;
      l.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') light(i); });
      l.addEventListener('pointerleave', leave);
      l.addEventListener('focus', function () { if (l.matches(':focus-visible')) light(i); });
      l.addEventListener('blur', leave);
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') light(-1); });
    addEventListener('resize', function () { light(-1); stale = true; });
    addEventListener('pageshow', function (e) { if (e.persisted) light(-1); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { stale = true; });
  }

  /* When to start: once the opening lifts, or as soon as the type and pictures are here */
  if (still || !root.classList.contains('m-arrive') || !say.animate) { say.classList.add('is-in'); return; }
  var ready = Promise.race([
    Promise.all([document.fonts && document.fonts.ready].concat(chips.map(function (c) { var i = c.querySelector('img'); return i.decode ? i.decode().catch(function () {}) : null; }))),
    new Promise(function (r) { setTimeout(r, 1200); })
  ]);
  if (root.classList.contains('first-visit') && root.classList.contains('m-intro') && document.querySelector('.arrive')) {
    document.addEventListener('home:arrived', function () { ready.then(function () { deal(620); }); }, { once: true });
  } else ready.then(function () { deal(420); });
})();

/* ---------- Services tiles: load one after another, each as a skeleton first ---------- */
(function () {
  var tiles = [].slice.call(document.querySelectorAll('.svc-tile'));
  if (!tiles.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var run = function () {
    tiles.forEach(function (t, i) {
      setTimeout(function () { t.classList.add('is-shown'); }, i * 120);
      setTimeout(function () { t.classList.add('is-loaded'); }, i * 120 + 260);   // a glimpse of the skeleton, never a wait
    });
  };
  if (reduce || !('IntersectionObserver' in window)) { tiles.forEach(function (t) { t.classList.add('is-shown', 'is-loaded'); }); return; }
  var io = new IntersectionObserver(function (es) {
    if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); run(); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  io.observe(tiles[0].parentNode);
})();

/* ---------- Services inquiry card: the same skeleton-then-content load, when it scrolls into view ---------- */
(function () {
  var card = document.querySelector('.svc-formcard');
  if (!card) return;
  var load = function () {
    card.classList.add('is-shown');
    setTimeout(function () { card.classList.add('is-loaded'); }, 260);
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { card.classList.add('is-shown', 'is-loaded'); return; }
  // arriving at the form directly (#inquiry, or a "Start with this" button), it should already be there
  if (location.hash === '#inquiry') { card.classList.add('is-shown', 'is-loaded'); return; }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href="#inquiry"]') && !card.classList.contains('is-loaded')) load();
  });
  var io = new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { io.disconnect(); load(); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  io.observe(card);
})();

/* ---------- Services: inquiry form ----------
   Sends the answers straight to Wes's inbox as a markdown email through FormSubmit (the site has no server).
   If sending fails, the visitor can fall back to their own mail app with the same message. */
(function () {
  var form = document.getElementById('inquiry-form');
  if (!form) return;
  form.noValidate = true;
  var TO = 'ahaines90@gmail.com';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || form).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || form).querySelectorAll(s)); };
  var body = $('.svc-form__body'), errors = $('#inquiry-errors'), done = $('#inquiry-done');
  var card = form.closest('.svc-formcard') || form;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  // Swap one view of the card for another: the old view fades out, the card eases to its new height, the new view fades up.
  function swap(hide, show, after) {
    var instant = function () {
      hide.forEach(function (el) { el.hidden = true; });
      show.forEach(function (el) { el.hidden = false; });
      if (after) after();
    };
    if (reduce || !card.animate) { instant(); return; }
    var h0 = card.offsetHeight;
    var outs = hide.filter(function (el) { return !el.hidden; })
      .map(function (el) { return el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease', fill: 'forwards' }); });
    Promise.all(outs.map(function (a) { return a.finished; })).then(function () {
      instant();
      outs.forEach(function (a) { a.cancel(); });
      if (card._h) card._h.cancel();
      var h1 = card.offsetHeight;
      if (Math.abs(h1 - h0) > 1) {
        card.style.overflow = 'clip';
        var a = card._h = card.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 600, easing: EASE });
        var reset = function () { if (card._h === a) { card.style.overflow = ''; card._h = null; } };
        a.finished.then(reset, reset);
      }
      show.forEach(function (el) {
        el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: EASE, delay: 80, fill: 'backwards' });
      });
    });
  }
  // The error summary opens and closes in place rather than appearing all at once.
  var summaryAnim = null, summaryToken = 0;
  function openSummary() {
    if (reduce || !errors.animate) return;
    var h = errors.offsetHeight;
    errors.style.overflow = 'hidden';
    errors.animate([
      { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: '-24px', opacity: 0 },
      { height: h + 'px', paddingTop: '24px', paddingBottom: '24px', marginBottom: '0px', opacity: 1 }
    ], { duration: 550, easing: EASE }).finished.then(function () { errors.style.overflow = ''; }, function () { errors.style.overflow = ''; });
  }
  function closeSummary(then) {
    if (reduce || !errors.animate) { then(); return; }
    var id = ++summaryToken;
    var h = errors.offsetHeight;
    errors.style.overflow = 'hidden';
    summaryAnim = errors.animate([
      { height: h + 'px', paddingTop: '24px', paddingBottom: '24px', marginBottom: '0px', opacity: 1 },
      { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: '-24px', opacity: 0 }
    ], { duration: 400, easing: EASE });
    var settle = function () { if (id !== summaryToken) return; errors.style.overflow = ''; summaryAnim = null; then(); };
    summaryAnim.finished.then(settle, settle);
  }
  var status = $('#inquiry-status'), preview = $('#inquiry-preview'), details = $('#f-details');
  var say = function (msg) { status.textContent = ''; setTimeout(function () { status.textContent = msg; }, 30); };
  var val = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
  var LINK = /^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i;

  var RULES_UNORDERED = [
    { id: 'f-details', name: 'details', check: function (v) {
      if (!v) return 'Tell me a little about the project.';
      if (v.length < 20) return 'Add a bit more, at least 20 characters.';
    } },
    { id: 'f-link', name: 'link', check: function (v) { if (v && !LINK.test(v)) return 'Enter a link like company.com, or leave this blank.'; } },
    { id: 'f-name', name: 'name', check: function (v) { if (!v) return 'Enter your name.'; } },
    { id: 'f-company', name: 'company', check: function (v) { if (!v) return 'Enter your company or project.'; } },
    { id: 'f-email', name: 'email', check: function (v) {
      if (!v) return 'Enter your email so I can reply.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter an email like you@company.com.';
    } }
  ];
  var RULES = ['f-name', 'f-company', 'f-email', 'f-link', 'f-details'].map(function (id) { return RULES_UNORDERED.filter(function (r) { return r.id === id; })[0]; });
  var tried = false;

  function setError(rule, msg) {
    var input = document.getElementById(rule.id), out = document.getElementById(rule.id + '-error');
    if (msg) { input.setAttribute('aria-invalid', 'true'); out.innerHTML = '<span class="sr-only">Error: </span>' + msg; }
    else { input.removeAttribute('aria-invalid'); out.textContent = ''; }
  }
  function renderSummary(list) {
    var wasOpen = !errors.hidden;
    if (!list.length) {
      var clear = function () { errors.hidden = true; errors.innerHTML = ''; };
      if (wasOpen) closeSummary(clear); else clear();
      return;
    }
    errors.innerHTML = '<h3 class="svc-errors__title" id="inquiry-errors-title">' + (list.length === 1 ? '1 thing to fix' : list.length + ' things to fix') + '</h3>'
      + '<ul role="list">' + list.map(function (e) { return '<li><a class="svc-link" href="#' + e.rule.id + '">' + e.msg + '</a></li>'; }).join('') + '</ul>';
    var closing = summaryAnim && summaryAnim.playState === 'running';
    if (closing) { summaryToken++; summaryAnim.cancel(); summaryAnim = null; errors.style.overflow = ''; }
    errors.hidden = false;
    if (!wasOpen || closing) openSummary();
  }
  function validate() {
    var list = [];
    RULES.forEach(function (r) { var m = r.check(val(r.id)); setError(r, m); if (m) list.push({ rule: r, msg: m }); });
    return list;
  }
  // After a failed submit, fields re-check as they change: an error can clear or change its message, but no new error appears while typing.
  RULES.forEach(function (r) {
    var el = document.getElementById(r.id);
    var recheck = function () {
      if (!tried || el.getAttribute('aria-invalid') !== 'true') return;
      var m = r.check(val(r.id)) || null;
      if (m !== document.getElementById(r.id + '-error').textContent.replace(/^Error: /, '')) {
        setError(r, m);
        renderSummary(RULES.filter(function (x) { return document.getElementById(x.id).getAttribute('aria-invalid') === 'true'; })
          .map(function (x) { return { rule: x, msg: document.getElementById(x.id + '-error').textContent.replace(/^Error: /, '') }; }));
      }
    };
    el.addEventListener('input', recheck);
    el.addEventListener('blur', recheck);
  });
  errors.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    var el = document.getElementById(a.getAttribute('href').slice(1));
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });

  // Character count near the limit; screen readers only hear the thresholds.
  var count = $('#f-details-count'), live = $('#f-details-live'), lastLive = '';
  details.addEventListener('input', function () {
    var n = details.value.length;
    count.textContent = n >= 800 ? n.toLocaleString() + ' of 1,000 characters' : '';
    var msg = n >= 1000 ? 'No characters left' : n >= 900 ? '100 characters left' : '';
    if (msg !== lastLive) { live.textContent = msg; lastLive = msg; }
  });

  var ENDPOINT = 'https://formsubmit.co/ajax/' + TO;
  var submit = $('.svc-submit');

  // The email Wes receives: markdown, readable as plain text in any mail app.
  function compose() {
    var radio = function (n) { var r = $('input[name="' + n + '"]:checked'); return r ? r.value : ''; };
    var v = { interest: val('f-interest'), name: val('f-name'), email: val('f-email'), company: val('f-company'), link: val('f-link'), budget: val('f-budget'),
              scope: radio('Scope'), timing: radio('Timing'), details: val('f-details').replace(/\r\n?/g, '\n') };
    var row = function (k, x) { return '**' + k + ':** ' + (x || '—'); };
    var md = ['## New project inquiry', '',
      row('Interested in', v.interest), row('Name', v.name), row('Email', v.email), row('Company', v.company), row('Link', v.link), row('Budget', v.budget),
      row('Scope', v.scope), row('Timing', v.timing), '',
      '### Project', '', v.details, '', '---', '_Sent from wesleyhaines.com/services_'].join('\n');
    return { v: v, subject: 'Project inquiry' + (v.interest ? ': ' + v.interest : '') + ' — ' + (v.company || v.name), md: md };
  }
  var mailto = function (subject, text) { return 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text); };

  function show(state, m, then) {
    swap([body, errors], [done], function () {
      $$('[data-done]', done).forEach(function (el) { el.hidden = el.getAttribute('data-done') !== state; });
      var title = $('#inquiry-done-title');
      title.textContent = state === 'sent' ? 'Sent' : 'Not sent yet';
      if (state === 'sent') $('[data-sent-to]', done).textContent = m.v.email;
      else { $('[data-reopen]', done).href = mailto(m.subject, m.md); preview.value = 'To: ' + TO + '\nSubject: ' + m.subject + '\n\n' + m.md; }
      if (then) then();
      title.focus({ preventScroll: true });
      if (!card.classList.contains('is-celebrating')) title.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });   // else the card is already being brought up
    });
  }

  // Sent: the opening's silk runs through the card, the sunburst forms in it and lands above the word (opening.js, fetched once
  // someone starts writing). Without it, the message simply appears.
  var card = form.closest('.svc-formcard'), scene = null;
  function fetchScene() {
    if (!scene) scene = new Promise(function (ok) {
      if (reduce || !window.WebGL2RenderingContext) { ok(null); return; }
      if (window.WHScene) { ok(window.WHScene); return; }
      var s = document.createElement('script'); s.src = 'assets/js/opening.js';
      s.onload = function () { ok(window.WHScene || null); }; s.onerror = function () { ok(null); };
      document.head.appendChild(s);
    });
    return scene;
  }
  form.addEventListener('focusin', fetchScene, { once: true });
  function celebrate(then) {
    Promise.race([fetchScene(), new Promise(function (r) { setTimeout(r, 1200, null); })]).then(function (make) {
      var reveal = function () { card.classList.add('is-sent'); then(); };
      if (!make) { reveal(); return; }
      var host = document.createElement('div'); host.className = 'svc-silk'; host.setAttribute('aria-hidden', 'true'); card.appendChild(host);
      card.style.minHeight = card.offsetHeight + 'px';                        // hold the card's size while its contents change
      card.scrollIntoView({ block: 'start', behavior: 'smooth' });
      var play = make(host, { local: true, cy: Math.min(card.offsetHeight, innerHeight - 90) * .46 });
      if (!play) { host.remove(); card.style.minHeight = ''; reveal(); return; }
      card.classList.add('is-celebrating');
      requestAnimationFrame(function () { host.classList.add('is-on'); });
      setTimeout(reveal, 800);
      setTimeout(function () {
        var mark = $('.svc-done__mark', done);
        play.leave(function () {
          var a = host.getBoundingClientRect(), r = mark.getBoundingClientRect();
          return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, d: r.width };
        }, function () {
          card.classList.remove('is-celebrating');
          setTimeout(function () {
            play.stop(); host.remove(); card.style.minHeight = '';
            var top = card.getBoundingClientRect().top;
            if (top < -8 || top > innerHeight * .5) card.scrollIntoView({ block: 'start', behavior: 'auto' });   // the card is shorter now: keep it in view
          }, 120);
        });
      }, 2250);
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submit.disabled) return;
    tried = true;
    var list = validate();
    renderSummary(list);
    if (list.length) { errors.focus({ preventScroll: true }); errors.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); return; }
    if ($('input[name="_honey"]').value) return;   // bots fill the hidden field; people never see it
    var m = compose();
    submit.disabled = true; submit.textContent = 'Sending…'; say('Sending your inquiry.');
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: m.subject, _template: 'basic', _captcha: 'false', name: m.v.name, email: m.v.email, message: m.md,
        // The confirmation the sender gets back
        _autoresponse: 'Hi ' + m.v.name.split(' ')[0] + ',\n\nThanks for reaching out. Your inquiry came through and I’ll reply within 2 business days.\n\nWes\nwesleyhaines.com' })
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === 'false') throw new Error(j.message || r.status); }); })
      .then(function () { celebrate(function () { show('sent', m, function () { form.reset(); setInterest(''); ready(); }); }); }, function () { show('failed', m, ready); });
    function ready() { submit.disabled = false; submit.textContent = 'Send inquiry'; }
  });

  // On this computer only: /services?sent plays the sent moment without sending anything
  if (/[?&]sent\b/.test(location.search) && /^(localhost|127\.)/.test(location.hostname)) {
    setTimeout(function () { celebrate(function () { show('sent', { v: { email: 'you@example.com' } }); }); }, 1800);
  }

  // "Ask about this" on an offer card marks the inquiry with that service and brings up the form.
  var interest = document.querySelector('.svc-interest');
  function setInterest(name) {
    $('#f-interest').value = name;
    interest.hidden = !name;
    if (name) interest.querySelector('[data-interest-name]').textContent = name;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-service]');
    if (!a) return;
    e.preventDefault();
    setInterest(a.getAttribute('data-service'));
    var focusName = function () { $('#f-name').focus({ preventScroll: true }); };
    if (!done.hidden) { card.classList.remove('is-sent'); swap([done], [body], focusName); } else focusName();
    document.getElementById('inquiry').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    say(a.getAttribute('data-service') + ' added to your inquiry.');
  });
  interest.querySelector('[data-interest-clear]').addEventListener('click', function () { setInterest(''); $('#f-name').focus(); });

  var copyTimer;
  done.addEventListener('click', function (e) {
    var copy = e.target.closest('[data-copy]'), edit = e.target.closest('[data-edit]');
    if (copy) {
      var fallback = function () {
        $('.svc-done__preview', done).hidden = false;
        preview.focus(); preview.select();
        say('Your message is below and selected. Press Ctrl+C or ⌘+C to copy it.');
      };
      if (!navigator.clipboard || !navigator.clipboard.writeText) { fallback(); return; }
      navigator.clipboard.writeText(preview.value).then(function () {
        clearTimeout(copyTimer);
        copy.textContent = 'Copied';
        copyTimer = setTimeout(function () { copy.textContent = 'Copy message'; }, 2000);
        say('Copied. Paste it into a new email to ' + TO + '.');
      }, fallback);
    }
    if (edit) {
      swap([done], [body], function () {
        card.classList.remove('is-sent');
        $('.svc-done__preview', done).hidden = true;
        $('#f-name').focus();
      });
    }
  });
})();

/* ---------- Services: headline stickers cycle through every case-study mockup ----------
   Each slot steps through the same list from its own starting point, a beat apart, so no two show the same mockup.
   Images load just before their turn; slots rest while off screen, in a hidden tab, or under reduced motion. */
(function () {
  var slots = [].slice.call(document.querySelectorAll('[data-rotor]'));
  if (!slots.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var PERIOD = 3200, visible = true;
  slots.forEach(function (slot, n) {
    var list = JSON.parse(slot.getAttribute('data-rotor')), i = +slot.getAttribute('data-start') || 0;
    var imgs = {}; imgs[i] = slot.querySelector('img');
    function load(k) {
      if (imgs[k]) return Promise.resolve(imgs[k]);
      var im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = list[k];
      imgs[k] = im; slot.appendChild(im);
      return (im.decode ? im.decode() : Promise.resolve()).then(function () { return im; }, function () { return im; });
    }
    function step() {
      if (!visible || document.hidden) return;
      var next = (i + 1) % list.length;
      load(next).then(function (im) {
        imgs[i].classList.remove('is-on');
        im.classList.add('is-on');
        i = next;
        load((i + 1) % list.length);   // warm the one after
      });
    }
    load((i + 1) % list.length);
    setTimeout(function () { setInterval(step, PERIOD); }, 1200 + n * (PERIOD / slots.length));
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(slots[0].closest('h1') || slots[0]);
  }
})();

/* ---------- Finding your way: the menu's highlight, the project's name and ring, the statement ---------- */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]static\b/.test(location.search);
  var keep = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };

  // One highlight glides to whatever is pointed at and rests on the current section. On a new page it starts where it was on the last.
  var menu = document.querySelector('.sitenav__menu');
  if (menu) {
    var work = menu.querySelector('.viewall'), things = [menu.querySelector('.viewall__btn')].concat([].slice.call(menu.querySelectorAll(':scope > .pill')));
    var here = things.filter(function (t) { return t.hasAttribute('aria-current'); })[0] || null, at = here;
    var glider = document.createElement('span'); glider.className = 'sitenav__glider is-still'; glider.setAttribute('aria-hidden', 'true');
    menu.appendChild(glider); menu.classList.add('has-glider');
    var put = function (el, still) {
      at = el;
      var gone = !el || (el === things[0] && work.classList.contains('is-open') && getComputedStyle(work).getPropertyValue('--viewall-flow').trim() === '1');   // Work has opened out in its place
      glider.classList.toggle('is-on', !gone);
      if (gone) return;
      var fresh = !glider.offsetWidth;
      glider.classList.toggle('is-still', !!still || fresh || reduce);
      var m = menu.getBoundingClientRect(), r = el.getBoundingClientRect();
      glider.style.width = r.width + 'px'; glider.style.height = r.height + 'px';
      glider.style.transform = 'translate(' + (r.left - m.left) + 'px,' + (r.top - m.top) + 'px)';
    };
    var was = keep('navAt'), from = was !== null && things[+was] ? things[+was] : null;
    if (from && here && from !== here && !reduce) { put(from, true); setTimeout(function () { if (at === from) put(here); }, 160); }
    else put(here, true);
    things.forEach(function (t) {
      t.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') put(t); });
      t.addEventListener('focus', function () { if (t.matches(':focus-visible')) put(t); });
      t.addEventListener('blur', function () { put(here); });
    });
    menu.addEventListener('pointerleave', function () { put(here); });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { put(at, true); }); ro.observe(menu); things.forEach(function (t) { ro.observe(t); }); }
    new MutationObserver(function () { put(at); }).observe(work, { attributes: true, attributeFilter: ['class'] });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (at === here) put(here, true); });
    addEventListener('pagehide', function () { keep('navAt', here ? things.indexOf(here) : -1); });
  }

  // Home: once the greeting has scrolled away, the mark and the theme button join the menu's row
  var homeNav = document.querySelector('.home .sitenav');
  if (homeNav) {
    var past = function () { homeNav.classList.toggle('is-past', scrollY > 72); };
    addEventListener('scroll', past, { passive: true }); past();
  }

  // A project: its name opens beside the back button once the big title has gone; a ring there fills as the project is read
  var nav = document.querySelector('.sitenav'), title = document.querySelector('.cs-header__title'), chip = nav && nav.querySelector('.topnav__chip');
  if (chip && title && 'IntersectionObserver' in window) {
    nav.classList.add('is-titled');
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      nav.classList.toggle('is-titled', e.isIntersecting || e.boundingClientRect.top > 0);
    }, { rootMargin: '-24px 0px 0px 0px', threshold: 0 }).observe(title);
  }
  var back = nav && nav.querySelector('.sitenav__back'), ring = back && back.querySelector('.sitenav__ring'), body = document.querySelector('.cs-body');
  var line = document.querySelector('.cs-say:not(.cs-say--quote) .cs-say__line'), words = [];
  if (line && !reduce) {   // the statement, word by word; read out as one sentence
    var text = line.textContent, sr = document.createElement('span'), vis = document.createElement('span');
    sr.className = 'sr-only'; sr.textContent = text; vis.setAttribute('aria-hidden', 'true'); line.textContent = ''; line.appendChild(sr); line.appendChild(vis);
    text.split(' ').forEach(function (w, k, all) {
      var s = document.createElement('span'); s.className = 'w'; s.textContent = w; vis.appendChild(s); words.push(s);
      if (k < all.length - 1) vis.appendChild(document.createTextNode(' '));
    });
  }
  if ((ring && body) || words.length) {
    var due = false, read = function () {
      due = false;
      var vh = innerHeight;
      if (ring && body) {
        var b = body.getBoundingClientRect(), p = Math.max(0, Math.min(1, scrollY / Math.max(1, b.bottom + scrollY - vh)));
        back.style.setProperty('--read', p.toFixed(4)); back.classList.toggle('is-read', p > .012);
      }
      if (words.length) {
        var r = line.getBoundingClientRect(), q = (vh * .88 - r.top) / (vh * .42 + r.height * .5), n = words.length, soft = 4;
        words.forEach(function (w, k) { w.style.opacity = (.16 + .84 * Math.max(0, Math.min(1, (q * (n + soft) - k) / soft))).toFixed(3); });
      }
    };
    var ask = function () { if (!due) { due = true; requestAnimationFrame(read); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); read();
  }
})();

/* ---------- Footer: the time in New York ---------- */
(function () {
  var el = document.querySelector('[data-ny-time]');
  if (!el || !window.Intl) return;
  var show = function () {
    try { el.textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date()); } catch (e) { return; }
    setTimeout(show, 60000 - Date.now() % 60000);   // again as the minute turns
  };
  show();
})();

/* ---------- Footer index: the hovered project's hero image ----------
   One small plate per project, stacked in a frame that glides after the pointer. Moving to another project wipes its plate in
   from the side you are heading, while its image settles back a touch. Images load only once the list comes into view. */
(function () {
  var nav = document.querySelector('[data-index]');
  if (!nav || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var art = nav.querySelector('.index__art'), plates = [].slice.call(art.children), rows = [].slice.call(nav.querySelectorAll('[data-index-row]'));
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';

  var load = function () { plates.forEach(function (p) { var i = p.firstElementChild; if (i.dataset.src) { i.src = i.dataset.src; i.removeAttribute('data-src'); } }); };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { load(); io.disconnect(); } });
    io.observe(nav);
  } else load();

  var now = -1, on = false, x = 0, y = 0, r = 0, tx = 0, ty = 0, running = false, last = 0;
  function place() {
    art.style.setProperty('--x', x.toFixed(1) + 'px'); art.style.setProperty('--y', y.toFixed(1) + 'px'); art.style.setProperty('--r', r.toFixed(2) + 'deg');
  }
  function aim(cx, cy) {
    var b = nav.getBoundingClientRect(), h = art.offsetHeight;
    ty = Math.max(-24, Math.min(b.height - h + 24, cy - b.top - h / 2));
    tx = cx === null ? 0 : ((cx - b.left) / b.width - .5) * 24;      // a slight drift with the pointer, never over the text
    if (reduce || !on) { x = tx; y = ty; r = 0; place(); return; }
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(glide); }
  }
  function glide(t) {
    var k = 1 - Math.exp(-Math.max(1, Math.min(120, t - last)) / 130), dy = ty - y;   // by elapsed time, so every screen glides alike
    last = t;
    x += (tx - x) * k; y += dy * k;
    r += (Math.max(-3, Math.min(3, dy * .035)) - r) * k;             // leans into the move, then levels out
    place();
    if (Math.abs(dy) < .2 && Math.abs(tx - x) < .2 && Math.abs(r) < .02) { r = 0; place(); running = false; return; }
    requestAnimationFrame(glide);
  }
  function show(k) {
    if (k === now && on) return;
    var from = now, next = plates[k];
    plates.forEach(function (p, i) { p.classList.toggle('is-on', i === k); p.classList.toggle('was-on', on && i === from && i !== k); });
    if (on && !reduce && next.animate && from !== k) {
      var down = k > from;
      next.animate([{ clipPath: down ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 650, easing: EASE });
      next.firstElementChild.animate([{ transform: 'translateY(' + (down ? 28 : -28) + 'px) scale(1.12)' }, { transform: 'none' }], { duration: 900, easing: EASE });
    }
    now = k;
  }
  function hide() { on = false; art.classList.remove('is-on'); }
  rows.forEach(function (row, k) {
    row.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      load(); show(k); aim(e.clientX, e.clientY);
      on = true; art.classList.add('is-on');
    });
    row.addEventListener('focus', function () {
      if (!row.matches(':focus-visible')) return;
      var b = row.getBoundingClientRect();
      load(); show(k); aim(null, b.top + b.height / 2);
      on = true; art.classList.add('is-on');
    });
    row.addEventListener('blur', hide);
  });
  nav.addEventListener('pointermove', function (e) { if (on && e.pointerType !== 'touch') aim(e.clientX, e.clientY); }, { passive: true });
  nav.addEventListener('pointerleave', hide);
})();

/* ---------- Cursor: a small circle that follows the pointer and opens up over anything you can click ----------
   Mouse and trackpad only. Text fields keep the system text cursor. Under reduced motion it follows without easing. */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var INTERACTIVE = 'a[href], button, [role="button"], label, select, summary, .choice, .gcard';
  var TEXT = 'input:not([type="radio"]):not([type="checkbox"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';
  var dot = document.createElement('div');
  dot.className = 'cursor';
  dot.setAttribute('aria-hidden', 'true');
  var label = document.createElement('span');
  label.className = 'cursor__label';
  dot.appendChild(label);
  document.body.appendChild(dot);
  var lastCard = null;
  root.classList.add('has-cursor');

  var x = -100, y = -100, cx = x, cy = y, shown = false, running = false, then = 0;
  function frame(t) {
    var k = reduce ? 1 : 1 - Math.exp(-Math.max(1, Math.min(50, t - then)) / 47);   // by elapsed time: the same trail at 60 and 120Hz
    then = t;
    cx += (x - cx) * k;
    cy += (y - cy) * k;
    dot.style.transform = 'translate(' + cx.toFixed(1) + 'px, ' + cy.toFixed(1) + 'px)';
    if (Math.abs(x - cx) > 0.1 || Math.abs(y - cy) > 0.1) requestAnimationFrame(frame); else running = false;
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; cx = x; cy = y; dot.classList.add('is-on'); }
    update(e.target);
    if (!running) { running = true; then = performance.now(); requestAnimationFrame(frame); }
  }, { passive: true });
  function update(target) {
    var t = target && target.closest ? target : null;
    var card = t && t.closest('.gallery .gcard, .say-peek');
    if (card && card !== lastCard) {   // the circle carries the project's round logo, the one from its chip in the Work menu (Wes's own mark on Services and Read.me)
      var logo = document.querySelector('.viewall__menu a[href="' + card.getAttribute('href') + '"] .viewall__icon') || document.querySelector('.sitenav__mark--sm');
      label.innerHTML = logo ? logo.innerHTML : '';
    }
    lastCard = card;
    dot.classList.toggle('is-card', !!card);
    dot.classList.toggle('is-text', !!(t && t.closest(TEXT)));
    dot.classList.toggle('is-hover', !!(t && !card && !t.closest(TEXT) && t.closest(INTERACTIVE)));
  }
  var probe = false;
  addEventListener('scroll', function () {
    if (!shown || probe) return;
    probe = true;
    requestAnimationFrame(function () { probe = false; update(document.elementFromPoint(x, y)); });
  }, { capture: true, passive: true });
  document.addEventListener('pointerdown', function () { dot.classList.add('is-down'); });
  document.addEventListener('pointerup', function () { dot.classList.remove('is-down'); });
  document.documentElement.addEventListener('mouseleave', function () { shown = false; dot.classList.remove('is-on'); });
  window.addEventListener('blur', function () { shown = false; dot.classList.remove('is-on'); });
})();
