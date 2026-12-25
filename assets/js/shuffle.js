/* wesleyhaines.com: Home's layouts, and the shuffle button that changes between them.
   Home opens on Canvas, which its cursors draw while you watch. Canvas lives in home-views.html with the other layouts, in a frame over the
   page. The page itself is the sentence: it is what stays when the frame can't load, and with no frame at all it is a plain page of links.
   The button deals the same projects into the next layout. Sentence there is written with the projects' names first, which turn into its
   words where they stand, and then the frame hands the page back. */
(function () {
  var root = document.documentElement, shuf = document.getElementById('shuf');
  if (!shuf || !window.PointerEvent || !document.body.animate) return;
  var btn = document.getElementById('sbtn'), menuEl = document.getElementById('smenu');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOME = 'canvas', LAYOUTS = [['canvas', 'Canvas'], ['sentence', 'Sentence'], ['gallery', 'Gallery'], ['silk', 'Silk']];
  var NAMES = ['etsy', 'instagram', 'duolingo', 'spotify', 'nike', 'capitalone', 'google', 'playstation', 'services', 'me'];
  var keep = function (v) { try { if (v === undefined) return sessionStorage.getItem('homeView'); if (v) sessionStorage.setItem('homeView', v); else sessionStorage.removeItem('homeView'); } catch (e) { return null; } };
  var F = function (n) { return n.toFixed(2); };
  // the cloth of Silk is drawn by the graphics card, so the layout is only offered where there is one
  if (!window.WebGL2RenderingContext) { LAYOUTS.pop(); if (keep() === 'silk') keep(''); }

  /* ---------- The frame ---------- */
  var cur = 'sentence', deep = false, own = false, frame = null, api = null, next = null, landing = 0, slow = 0;
  var under = function () { return [].filter.call(document.querySelectorAll('.home-main, .sitenav, .sitefoot, .skip'), Boolean); };

  function load(view, intro) {
    if (frame) return;
    frame = document.createElement('iframe'); frame.className = 'views'; frame.title = 'Selected work, in another layout'; frame.dataset.view = view || 'sentence'; if (intro) frame.dataset.intro = '';
    frame.addEventListener('load', function () {
      var w = frame.contentWindow; api = w.homeViews; if (!api) { drop(); return; }
      api.on = function (n, two) {   // two: the layout has gone on into its second scene
        cur = n; deep = two; own = n === 'canvas'; keep(n); mark();
        clearInterval(landing); if (n === 'sentence' && !two) landing = setInterval(land, 250);
        if (own && !shuf.matches(':hover')) root.dispatchEvent(new MouseEvent('mouseleave'));
      };
      api.down = function (v) { shuf.classList.toggle('is-away', v); };
      api.theme = function () { document.querySelector('[data-theme-toggle]').click(); };
      api.inquiry = function () { document.querySelector('.sitenav [data-inquiry]').click(); };
      w.addEventListener('pointerdown', function () { menu(false, true); }, true);
      // the site's own pointer keeps following inside the frame, unless the layout has one
      var round = root.classList.contains('has-cursor') && document.querySelector('.cursor'); if (round) w.document.documentElement.classList.add('round');
      w.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        if (own) root.dispatchEvent(new MouseEvent('mouseleave'));
        else {
          frame.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: e.clientX, clientY: e.clientY, pointerType: 'mouse' }));
          if (round) round.classList.toggle('is-hover', !!e.target.closest('a, button, .stage.point'));
        }
      }, { passive: true });
      if (api.ready) ready(); else api.onready = ready;
    });
    frame.src = 'home-views.html'; document.body.appendChild(frame);
    slow = setTimeout(function () { if (!api || !api.ready) drop(); }, view ? 5000 : 12000);   // no connection, say: Home is the sentence
  }
  function drop() { clearTimeout(slow); if (frame) frame.remove(); frame = api = next = null; cur = 'sentence'; root.classList.remove('views-wait'); shuf.classList.remove('is-busy'); over(false); mark(); }
  function ready() {
    clearTimeout(slow); shuf.classList.remove('is-busy');
    if (frame.dataset.view !== 'sentence') { over(true); root.classList.remove('views-wait'); mark(); if (api.begin) api.begin(); }
    if (next) { var n = next; next = null; if (typeof n === 'function') n(); else go(n[0], n[1]); }
  }
  function over(v) {   // v: the frame has the page
    if (v && scrollY) scrollTo({ top: 0, behavior: 'instant' });
    if (v && !root.classList.contains('has-views')) root.style.setProperty('--bar', innerWidth - root.clientWidth + 'px');
    root.classList.toggle('has-views', v); under().forEach(function (e) { e.inert = v; });
  }
  function go(n, shuffled) {
    if (n === cur && !next && !deep && n === 'canvas') return;   // the others open again from the beginning
    if (!api || !api.ready) { next = [n, shuffled]; shuf.classList.add('is-busy'); load(); return; }
    clearInterval(landing); frame.classList.remove('is-leaving');
    if (!root.classList.contains('has-views')) over(true);
    api.show(n, shuffled);
  }
  /* A word chosen in the sentence grows out of it until it fills the page, with its work beside it. The frame starts out exactly like
     this page, so the word leaves from its own place. */
  var say = document.querySelector('.say'), links = [].slice.call(document.querySelectorAll('.say__link'));
  function grow(i, a, keys) {
    var peek = document.querySelector('.say-peek.is-on'), late = 0;
    var now = function () {
      clearTimeout(late); clearInterval(landing); frame.classList.remove('is-leaving');
      over(true); api.grow(i, !!peek && peek.getAttribute('href') === a.getAttribute('href'), keys);
    };
    if (api && api.ready) { now(); return; }
    next = now; shuf.classList.add('is-busy'); load();
    late = setTimeout(function () { next = null; location.href = a.href; }, 4000);   // a slow connection: straight to the project
  }
  if (say) {
    ['pointerover', 'pointerdown', 'focusin'].forEach(function (t) { say.addEventListener(t, function (e) { if (e.target.closest('.say__link')) load(); }, { passive: true }); });
    say.addEventListener('click', function (e) {
      var a = e.target.closest('.say__link');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault(); e.stopPropagation(); grow(links.indexOf(a), a, e.detail === 0);
    });
  }
  function land() {   // the sentence is back in its place and nobody is pointing at it: give the page back
    if (open || !api || !api.calm() || root.classList.contains('has-inquiry')) return;
    clearInterval(landing); frame.classList.add('is-leaving'); over(false); shuf.classList.remove('is-away');
  }
  new MutationObserver(function () { if (api && api.ready) api.setTheme(root.dataset.theme); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('scroll', function () { if (!root.classList.contains('has-views')) shuf.classList.toggle('is-away', scrollY > 60); }, { passive: true });

  /* ---------- The menu: a small picture of each layout ---------- */
  var MINI=(function(){return{
   sentence:{c:[[25,8.6,10.5,7.4,0,2.2],[50.5,8.6,10.5,7.4,0,2.2],[6,19,10.5,7.4,0,2.2],[33.5,19,10.5,7.4,0,2.2],[6,29.4,10.5,7.4,0,2.2],[31.5,29.4,10.5,7.4,0,2.2],[6,39.8,10.5,7.4,0,2.2],[32.5,39.8,10.5,7.4,0,2.2]],b:[[6,10.8,3,3.4,1.4],[12,10.8,10,3.4,1.4],[37.5,10.8,9,3.4,1.4],[63.0,10.8,10,3.4,1.4],[18.5,21.2,11,3.4,1.4],[46.0,21.2,10,3.4,1.4],[60.0,21.2,9,3.4,1.4],[18.5,31.6,9,3.4,1.4],[44.0,31.6,12,3.4,1.4],[18.5,42.0,10,3.4,1.4],[45.0,42.0,11,3.4,1.4]]},
   gallery:{c:[],s:'<svg viewBox="0 0 84 56"><path class="c-playstation" d="M60.0 23.7Q60.0 21.7 62.0 21.0L75.0 16.2Q77.0 15.5 77.0 17.5V40.5Q77.0 42.5 75.0 43.2L62.0 48.0Q60.0 48.7 60.0 46.7Z" fill="var(--t2)"/><path class="c-google" d="M54.5 23.7Q54.5 21.7 56.5 21.0L69.5 16.2Q71.5 15.5 71.5 17.5V40.5Q71.5 42.5 69.5 43.2L56.5 48.0Q54.5 48.7 54.5 46.7Z" fill="var(--t2)"/><path class="c-capitalone" d="M49.0 23.7Q49.0 21.7 51.0 21.0L64.0 16.2Q66.0 15.5 66.0 17.5V40.5Q66.0 42.5 64.0 43.2L51.0 48.0Q49.0 48.7 49.0 46.7Z" fill="var(--t2)"/><path class="c-nike" d="M43.5 23.7Q43.5 21.7 45.5 21.0L58.5 16.2Q60.5 15.5 60.5 17.5V40.5Q60.5 42.5 58.5 43.2L45.5 48.0Q43.5 48.7 43.5 46.7Z" fill="var(--t2)"/><path class="c-spotify" d="M38.0 23.7Q38.0 21.7 40.0 21.0L53.0 16.2Q55.0 15.5 55.0 17.5V40.5Q55.0 42.5 53.0 43.2L40.0 48.0Q38.0 48.7 38.0 46.7Z" fill="var(--t2)"/><path class="c-duolingo" d="M14.0 23.7Q14.0 21.7 16.0 21.0L29.0 16.2Q31.0 15.5 31.0 17.5V40.5Q31.0 42.5 29.0 43.2L16.0 48.0Q14.0 48.7 14.0 46.7Z" fill="var(--t2)"/><path class="c-instagram" d="M8.5 23.7Q8.5 21.7 10.5 21.0L23.5 16.2Q25.5 15.5 25.5 17.5V40.5Q25.5 42.5 23.5 43.2L10.5 48.0Q8.5 48.7 8.5 46.7Z" fill="var(--t2)"/><path class="c-etsy" d="M3.0 23.7Q3.0 21.7 5.0 21.0L18.0 16.2Q20.0 15.5 20.0 17.5V40.5Q20.0 42.5 18.0 43.2L5.0 48.0Q3.0 48.7 3.0 46.7Z" fill="var(--t2)"/></svg>',t:[[5,4,'']]},
   silk:{c:[],s:'<svg viewBox="0 0 84 56"><linearGradient id="silkfold" gradientUnits="userSpaceOnUse" x1="8" y1="20" x2="76" y2="34"><stop offset="0.02" stop-color="#000" stop-opacity="0.0"/><stop offset="0.14" stop-color="#fff" stop-opacity="0.5"/><stop offset="0.25" stop-color="#fff" stop-opacity="0"/><stop offset="0.33" stop-color="#000" stop-opacity="0.13"/><stop offset="0.4" stop-color="#000" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.6"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/><stop offset="0.68" stop-color="#000" stop-opacity="0.15"/><stop offset="0.75" stop-color="#000" stop-opacity="0"/><stop offset="0.85" stop-color="#fff" stop-opacity="0.5"/><stop offset="0.97" stop-color="#000" stop-opacity="0.06"/></linearGradient><rect class="c-duolingo" x="24" y="13" width="36" height="30" rx="3.4" fill="var(--t2)"/><g class="c-instagram"><path d="M31 9.5C40 8 53 10.6 71.5 8.2C73.8 7.9 74.7 9 74.3 11C72.6 19 76 27 73.8 35.5C72.9 39 75 42.5 73.6 45.4C72.6 47.4 69 46.2 65 47C55 49 47 45.4 37 47.4C29 49 21 46.6 12.6 47.8C10.2 48.1 9.3 47 9.8 45C10.8 41 9.4 37.4 10.4 33.4Z" fill="var(--t2)"/><path d="M31 9.5C40 8 53 10.6 71.5 8.2C73.8 7.9 74.7 9 74.3 11C72.6 19 76 27 73.8 35.5C72.9 39 75 42.5 73.6 45.4C72.6 47.4 69 46.2 65 47C55 49 47 45.4 37 47.4C29 49 21 46.6 12.6 47.8C10.2 48.1 9.3 47 9.8 45C10.8 41 9.4 37.4 10.4 33.4Z" fill="url(#silkfold)"/><path d="M31 9.5C33.6 16.6 32.4 21 35.4 27.4C36.4 29.7 35 31.2 32.8 30.8C25 29.4 19 33.4 10.4 33.4C15 26 24 17 31 9.5Z" fill="var(--fold)"/></g></svg>'},
   canvas:{c:[[5,6.6,15.2,19.1,0,1.6],[21.5,6.6,29.8,24,0,1.6],[52.5,6.6,13.5,19.7,0,1.6],[37,40.8,14.2,10.2,0,1.6],[67.3,6.6,11.7,19.7,0,1.6],[5,28.8,15.2,11.6,0,1.6],[21.5,40.8,14.2,10.2,0,1.6],[52.5,29.4,26.5,21.6,0,1.6]],b:[[5,42.6,15.2,8.4,1.6]],t:[[21.5,31,'h']]}}})();
  var ring = document.createElement('span'); ring.className = 'ring'; ring.setAttribute('aria-hidden', 'true'); menuEl.appendChild(ring);
  var tiles = LAYOUTS.map(function (l) {
    var m = MINI[l[0]], W = m.w || 84, H = 56, b = document.createElement('button');
    var box = function (p, tag, cls) {
      return '<' + tag + ' class="' + cls + '" style="left:' + F(p[0] / W * 100) + '%;top:' + F(p[1] / H * 100) + '%;width:' + F(p[2] / W * 100) + '%;height:' + F(p[3] / H * 100) + '%;border-radius:' + F(p[5] || p[4] || 1.2) + 'px;' + (tag === 'i' && p[4] ? 'transform:' + (p[4] === 'f' ? 'scaleY(.56) rotate(-45deg);' : 'rotate(' + F(p[4]) + 'deg);') : '') + '"></' + tag + '>';
    };
    b.className = 'tile m-' + l[0]; b.type = 'button'; b.dataset.l = l[0];
    b.innerHTML = '<span class="mini" aria-hidden="true">' + (m.s || '') + (m.b || []).map(function (p) { return box(p, 'b', ''); }).join('') + m.c.map(function (p, i) { return box(p, 'i', 'c-' + NAMES[i]); }).join('') +
      (m.t || []).map(function (p) { return '<em class="' + p[2] + '" style="left:' + F(p[0] / W * 100) + '%;top:' + F(p[1] / H * 100) + '%">' + (p[3] || 'Hello') + '</em>'; }).join('') + '</span><span class="tile__name">' + l[1] + '</span>';
    menuEl.appendChild(b); return b;
  });
  var hint = document.createElement('p'); hint.className = 'hint'; menuEl.appendChild(hint);

  var open = false, timer = 0, touch = false, keys = false, hush = false, bag = [];
  function shuffle() {   // every layout comes up once before any repeats
    if (next) return;
    bag = bag.filter(function (n) { return n !== cur; });
    if (!bag.length) bag = LAYOUTS.map(function (l) { return l[0]; }).filter(function (n) { return n !== cur; }).sort(function () { return Math.random() - .5; });
    btn.classList.remove('run'); void btn.offsetWidth; btn.classList.add('run');
    go(bag.shift(), true);
  }
  function mark(now) {
    root.classList.toggle('on-canvas', cur === 'canvas');   // which has a pointer of its own (shuffle.css)
    tiles.forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.l === cur); });
    var t = tiles.filter(function (b) { return b.dataset.l === cur; })[0]; if (!t.offsetWidth) return;
    if (now) ring.style.transition = 'none';
    ring.style.width = t.offsetWidth + 'px'; ring.style.height = t.offsetHeight + 'px'; ring.style.transform = 'translate(' + t.offsetLeft + 'px,' + t.offsetTop + 'px)';
    if (now) { void ring.offsetWidth; ring.style.transition = ''; }
  }
  function deal(t, wait) {   // the cards in a small picture fly out from its middle
    if (still) return;
    var m = t.querySelector('.mini'), W = m.offsetWidth, H = m.offsetHeight;
    [].forEach.call(m.querySelectorAll('i'), function (e, i) {
      var x = W / 2 - (e.offsetLeft + e.offsetWidth / 2), y = H * .55 - (e.offsetTop + e.offsetHeight / 2);
      e.animate([{ transform: 'translate(' + F(x) + 'px,' + F(y) + 'px) rotate(' + (i * 9 - 30) + 'deg) scale(.55)', opacity: wait ? 0 : 1 }, { transform: e.style.transform || 'none', opacity: 1 }], { duration: 680, delay: wait + i * 20, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    });
  }
  function menu(v, now) {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (open === v) return;
      open = v; shuf.classList.toggle('open', v); btn.setAttribute('aria-expanded', v);
      if (!v) return;
      load(); hint.textContent = touch ? 'Tap the button to shuffle' : 'Click the button to shuffle'; mark(true);
      tiles.forEach(function (t, i) { deal(t, 60 + i * 34); });
    }, now ? 0 : v ? 60 : 260);
  }
  shuf.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { touch = keys = false; menu(true); } });
  shuf.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !(keys && shuf.contains(document.activeElement))) menu(false); });
  shuf.addEventListener('focusin', function (e) { if (!hush && e.target.matches(':focus-visible')) { touch = false; keys = true; menu(true, true); } });
  shuf.addEventListener('focusout', function (e) { if (keys && !shuf.contains(e.relatedTarget)) menu(false, true); });
  btn.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; });
  btn.addEventListener('click', function (e) { if (e.detail && touch && !open) { menu(true, true); return; } shuffle(); });   // the first tap shows the choices
  tiles.forEach(function (t) {
    t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && open) deal(t, 0); });
    t.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; });
    t.addEventListener('click', function (e) { go(t.dataset.l); if (e.detail && touch) { clearTimeout(timer); timer = setTimeout(function () { menu(false, true); }, 360); } });
  });
  addEventListener('pointerdown', function (e) { if (open && !shuf.contains(e.target)) menu(false, true); }, true);
  shuf.addEventListener('keydown', function (e) {
    var k = e.key, i = tiles.indexOf(document.activeElement), last = tiles.length - 1;
    if (k === 'Escape' && open) { e.stopPropagation(); menu(false, true); hush = true; btn.focus({ preventScroll: true }); hush = false; return; }
    if (k.slice(0, 5) !== 'Arrow') return;
    e.preventDefault(); e.stopPropagation(); keys = true; if (!open) menu(true, true);
    if (i < 0) { tiles.filter(function (b) { return b.dataset.l === cur; })[0].focus(); return; }
    if (k === 'ArrowRight' || k === 'ArrowLeft') { tiles[Math.max(0, Math.min(last, i + (k === 'ArrowRight' ? 1 : -1)))].focus(); return; }
    // up or down: the nearest one in the next row
    var at = tiles[i], mid = at.offsetLeft + at.offsetWidth / 2, up = k === 'ArrowUp';
    var j = tiles.filter(function (t) { return up ? t.offsetTop < at.offsetTop : t.offsetTop > at.offsetTop; })
      .sort(function (a, b) { return Math.abs(a.offsetLeft + a.offsetWidth / 2 - mid) - Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid); })[0];
    if (j) j.focus(); else if (up) btn.focus();
  });
  menuEl.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var q = menuEl.getBoundingClientRect(); menuEl.style.setProperty('--lg-x', Math.round((e.clientX - q.left) / q.width * 100) + '%'); });

  shuf.hidden = false; mark();
  // Home opens on Canvas; back on it within the same visit, in the layout it was left in (the head of index.html has worked out which)
  if (root.classList.contains('views-wait')) { cur = MINI[keep()] ? keep() : HOME; load(cur, cur === HOME && root.classList.contains('draws-in')); mark(); }
})();
