/* wesleyhaines.com: Home's layouts, and the shuffle button that changes between them.
   Home opens on Canvas, which its cursors draw while you watch. Canvas lives in home-views.html with the other layouts, in a frame over the
   page. The page itself is the sentence: it is what stays when the frame can't load, and with no frame at all it is a plain page of links.
   The button deals the same projects into another layout, and never says which: it is a surprise. Sentence there is written with the projects' names first, which turn into its
   words where they stand, and then the frame hands the page back. */
(function () {
  var root = document.documentElement, shuf = document.getElementById('shuf');
  if (!shuf || !window.PointerEvent || !document.body.animate) return;
  var btn = document.getElementById('sbtn'), told = document.getElementById('stold');
  var HOME = 'canvas', LAYOUTS = [['canvas', 'Canvas'], ['sentence', 'Sentence'], ['reeds', 'Reeds']];
  var NAMES = ['etsy', 'instagram', 'duolingo', 'spotify', 'nike', 'capitalone', 'google', 'playstation', 'services', 'me'];
  var keep = function (v) { try { if (v === undefined) return sessionStorage.getItem('homeView'); if (v) sessionStorage.setItem('homeView', v); else sessionStorage.removeItem('homeView'); } catch (e) { return null; } };
  var F = function (n) { return n.toFixed(2); };

  /* ---------- The frame ---------- */
  var cur = 'sentence', deep = false, own = false, frame = null, api = null, next = null, landing = 0, slow = 0;
  var under = function () { return [].filter.call(document.querySelectorAll('.home-main, .sitenav, .sitefoot, .skip'), Boolean); };

  function load(view, intro) {
    if (frame) return;
    frame = document.createElement('iframe'); frame.className = 'views'; frame.title = 'Selected work, in another layout'; frame.dataset.view = view || 'sentence'; if (intro) frame.dataset.intro = ''; else if (view === HOME && !/[?&]static/.test(location.search)) frame.dataset.draws = '';
    frame.addEventListener('load', function () {
      var w = frame.contentWindow; api = w.homeViews; if (!api) { drop(); return; }
      api.on = function (n, two) {   // two: the layout has gone on into its second scene
        cur = n; deep = two; own = n === 'canvas'; keep(n); tell(n);
        clearInterval(landing); if (n === 'sentence' && !two) landing = setInterval(land, 250);
      };
      api.going = function (v) { shuf.classList.toggle('is-away', v); };   // a project's own page is about to open
      api.around = function (c) {   // a project is open: the page around the frame takes its color too, which is what shows through a phone's bars
        if (c) { root.classList.add('around'); root.style.setProperty('--around', c); } else if (!root.classList.contains('film')) root.style.removeProperty('--around');
      };
      api.spot = function (k, p) { noteSpot(k, cur, cur === 'sentence' ? spot(k) : p); };   // where the card stood that a project's page opens out of
      api.theme = function () { document.querySelector('[data-theme-toggle]').click(); };
      if (window.AWAY) api.away(window.AWAY);   // set in inquiry.js
      api.inquiry = function () { document.querySelector('.sitenav [data-inquiry]').click(); };
      w.addEventListener('pointermove', function (e) {   // the glass and the colors behind the page keep leaning toward the pointer
        if (e.pointerType === 'mouse' && !own) frame.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: e.clientX, clientY: e.clientY, pointerType: 'mouse' }));
      }, { passive: true });
      if (api.ready) ready(); else api.onready = ready;
    });
    frame.src = 'home-views.html'; document.body.appendChild(frame);
    slow = setTimeout(function () { if (!api || !api.ready) drop(); }, view ? 5000 : 12000);   // no connection, say: Home is the sentence
  }
  function drop() { clearTimeout(slow); dispatchEvent(new Event('home:ready')); if (frame) frame.remove(); frame = api = next = null; cur = 'sentence'; shuf.classList.remove('is-busy'); over(false); if (back) { root.classList.remove('views-wait'); comeToSay(); } else filmed(function () { root.classList.remove('views-wait'); }); }
  function ready() {
    clearTimeout(slow); shuf.classList.remove('is-busy');
    if (frame.dataset.view !== 'sentence') { var b = back; if (b) comeBack(); over(true); if (!b) filmed(function (f) { root.classList.remove('views-wait'); api.begin(f); if (root.classList.contains('home-late')) { api.rise(); dispatchEvent(new Event('home:ready')); } }); }
    if (next) { var n = next; next = null; if (typeof n === 'function') n(); else go(n[0], n[1]); }
  }
  /* The intro film (film.js) is over Home on every refresh and every new visit. The cursors start once its light has parted, and the logo it flies to the
     corner turns into the one there. */
  function filmed(f) {
    var w = window.WHFilm;
    if (!root.classList.contains('film') || (w && !w.on)) { f(false); return; }
    if (!w) { setTimeout(function () { filmed(f); }, 60); return; }   // still on its way
    addEventListener('film:landed', function () { if (api && api.landed) api.landed(); }, { once: true });
    w.home(function () { f(true); });
  }
  // the arrow keys are for the layout from the first press on, also before anything in it was pressed, or right after a shuffle
  document.addEventListener('keydown', function (e) {
    var on = document.activeElement;
    if (!api || !/^Arrow/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !root.classList.contains('has-views') || root.classList.contains('film') || (on && on !== document.body && !shuf.contains(on))) return;
    var w = frame.contentWindow; e.preventDefault(); w.focus();
    w.document.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: e.key, code: e.code, bubbles: true, cancelable: true }));
  });
  function over(v) {   // v: the frame has the page
    if (v && scrollY) scrollTo({ top: 0, behavior: 'instant' });
    if (v && !root.classList.contains('has-views')) {
      var film = root.classList.contains('film'); root.classList.remove('film');   // which hides the scrollbar
      root.style.setProperty('--bar', innerWidth - root.clientWidth + 'px'); root.classList.toggle('film', film);
    }
    root.classList.toggle('has-views', v); under().forEach(function (e) { e.inert = v; });
  }
  function go(n, shuffled) {
    if (n === cur && !next && !deep && n === 'canvas') return;
    if (!api || !api.ready) { next = [n, shuffled]; shuf.classList.add('is-busy'); load(); return; }
    clearInterval(landing); frame.classList.remove('is-leaving');
    if (!root.classList.contains('has-views')) over(true);
    api.show(n, shuffled);
  }
  /* A word chosen in the sentence grows out of it until it fills the page, with its work beside it. The frame starts out exactly like
     this page, so the word leaves from its own place. */
  var say = document.querySelector('.say'), links = [].slice.call(document.querySelectorAll('.say__link'));
  function grow(i, a, keys) {
    var late = 0;
    var now = function () {
      var peek = document.querySelector('.say-peek.is-on'), at = null;
      if (peek && peek.getAttribute('href') === a.getAttribute('href')) {   // the card may still be on its way out of the line
        var m = new DOMMatrix(getComputedStyle(peek).transform), q = peek.offsetParent.getBoundingClientRect();
        var c = (getComputedStyle(peek.querySelector('.say-peek__card')).clipPath.match(/-?[\d.]+(?=px)/g) || []).map(Number), t = c[0] || 0;
        // inset() is written with as few values as it can be
        var r = c.length > 2 ? c[1] : 0, b = c.length > 3 ? c[2] : t, l = c.length > 4 ? c[3] : r, w = peek.offsetWidth - l - r, h = peek.offsetHeight - t - b;
        at = { x: q.left + m.e + (l + w / 2) * m.a, y: q.top + m.f + (t + h / 2) * m.a, w: w * m.a, h: h * m.a };
      }
      clearTimeout(late); clearInterval(landing); frame.classList.remove('is-leaving');
      over(true); frame.contentWindow.focus();   // so that Escape puts the word back
      api.grow(i, at, keys);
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
    if (!api || !api.calm() || root.classList.contains('has-inquiry')) return;
    clearInterval(landing); frame.classList.add('is-leaving'); over(false); shuf.classList.remove('is-away');
  }
  new MutationObserver(function () { if (api && api.ready) api.setTheme(root.dataset.theme); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- Back from a project ----------
     Its picture is already here, over the bare paper, where it was on the project's page (index.html). Once the layout is ready its own
     card stands under the picture and takes over, and flies home while the rest of the work comes in around it. */
  var back = window.homeBack || null;
  // Spotify's picture on its page has empty space around it that the one on Home doesn't
  function trim(b) { var r = b.r; return b.k === 'spotify' ? { x: r.x + r.w * -.028, y: r.y + r.h * -.0025, w: r.w * .7554, h: r.h * .7326 } : r; }
  function comeBack() {
    var b = back, i = NAMES.indexOf(b.k), had = root.classList.contains('has-views') && !root.classList.contains('views-wait');
    if (i < 0) { arrive(b); return; }
    api.back(i, trim(b.to ? { k: b.k, r: b.to } : b), !had, b.to && { sy: b.sy });
    if (!had) frame.classList.add('is-coming');
    settled(b, had ? 60 : 220, function () { api.home(); arrive(b); frame.classList.remove('is-coming'); root.classList.remove('views-wait'); });
  }
  function settled(b, least, f) {   // once the project's page has faded away, and not sooner than `least`
    setTimeout(function () { var on = Promise.all([b.vt && b.vt.finished, b.to && b.down]); on.then(f, f); }, Math.max(least, 440 - (performance.now() - b.t0)));
  }
  function arrive(b) { b.el.remove(); if (b.card) b.card.remove(); if (back === b) back = null; root.classList.remove('say-away'); setTimeout(function () { root.classList.remove('comes-back'); }, 700); }
  function comeToSay() {   // the same, into the sentence
    var b = back, a = links.filter(function (l) { return l.getAttribute('href') === b.k; })[0], img = a && a.querySelector('.say__chip img');
    if (!img) { arrive(b); return; }
    Promise.race([Promise.all([document.fonts && document.fonts.ready, img.decode ? img.decode().catch(function () {}) : 0]), new Promise(function (r) { setTimeout(r, 900); })]).then(function () {
      var after = function (f) { if (!b.to) return settled(b, 0, f); f(); };   // the page folds into the space beside the word: the words come in meanwhile
      after(function () {
        var r = b.r, t = trim({ k: b.k, r: { x: 0, y: 0, w: 1, h: 1 } }), q = img.getBoundingClientRect(), words = [].slice.call(say.querySelectorAll('.say__w, .say__unit')), s, x, y;
        if (b.k === 'spotify') t = { x: 0, y: 0, w: 1, h: 1 };   // here it is the same picture as on its page
        s = q.width / (r.w * t.w); x = q.left + q.width / 2 - r.x; y = q.top + q.height / 2 - r.y;
        root.classList.remove('say-away');
        words.forEach(function (w) {
          var c = w.getBoundingClientRect(), d = Math.hypot(c.left + c.width / 2 - q.left, c.top + c.height / 2 - q.top) / Math.hypot(innerWidth, innerHeight);
          w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 560, delay: (b.to ? 160 : 260) + d * 420, easing: 'ease', fill: 'backwards' });
        });
        img.style.visibility = 'hidden';
        b.el.classList.remove('carry--in');
        var f = b.to ? { finished: new Promise(function (r) { settled(b, 0, r); }) } : b.el.animate([{ transform: 'none' }, { transform: 'translate(' + F(x) + 'px,' + F(y) + 'px) scale(' + s.toFixed(4) + ')' }], { duration: 980, easing: 'cubic-bezier(.45,0,.1,1)', fill: 'forwards' });
        var end = function () { img.style.visibility = ''; arrive(b); };
        f.finished.then(end, end);
      });
    });
  }
  // Where a project's picture stands in the sentence, for the way back from its page
  function spot(k) {
    var c = document.querySelector('.say__link[href="' + k + '"] .say__chip'), i = c && c.querySelector('img'), r = i && c.getBoundingClientRect(), q = i && i.getBoundingClientRect(), s = i && getComputedStyle(c);
    if (!r || !r.width) return null;
    return { a: { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width, h: q.height }, c: { x: r.left, y: r.top, w: r.width, h: r.height, r: parseFloat(s.borderTopLeftRadius) || 0, c: s.backgroundColor } };
  }
  function noteSpot(k, v, p) { try { if (p) { p.k = k; p.v = v; p.W = innerWidth; p.H = innerHeight; p.th = root.dataset.theme; sessionStorage.setItem('homeSpot', JSON.stringify(p)); } else sessionStorage.removeItem('homeSpot'); } catch (e) {} }
  window.homeCur = function () { return root.classList.contains('has-views') && !(cur === 'sentence' && !deep) ? cur : root.classList.contains('views-wait') && frame ? frame.dataset.view : 'sentence'; };
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.say__link, .say-peek[href]'); if (a && !root.classList.contains('has-views')) noteSpot(a.getAttribute('href'), 'sentence', spot(a.getAttribute('href'))); }, true);
  addEventListener('home:back', function () { back = window.homeBack; if (root.classList.contains('has-views') && api && api.ready) comeBack(); else comeToSay(); });

  // back or forward to Home as the browser kept it, with no picture to carry home
  addEventListener('pageshow', function (e) { if (e.persisted && !window.homeBack && api && api.ready && root.classList.contains('has-views')) api.again(); });

  /* ---------- The button ---------- */
  var bag = [], past = '', asked = false;
  function shuffle() {   // every layout comes up once before any repeats
    if (next) return;
    bag = bag.filter(function (n) { return n !== cur; });
    if (!bag.length) {
      bag = LAYOUTS.map(function (l) { return [Math.random(), l[0]]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (l) { return l[1]; }).filter(function (n) { return n !== cur; });
      if (bag[0] === past) bag.push(bag.shift());   // not straight back to the one before
    }
    past = cur;
    btn.classList.remove('run'); void btn.offsetWidth; btn.classList.add('run');
    asked = true; go(bag.shift(), true);
  }
  function tell(n) {   // screen readers hear which one it was, once it is there
    if (!asked) return;
    asked = false; told.textContent = LAYOUTS.filter(function (l) { return l[0] === n; })[0][1] + ' layout';
  }
  ['pointerenter', 'focus'].forEach(function (t) { btn.addEventListener(t, function () { load(); }); });   // so that the press finds it ready
  btn.addEventListener('click', shuffle);

  shuf.hidden = false;
  // Home opens on Canvas; back on it within the same visit, in the layout it was left in (the head of index.html has worked out which)
  if (back && !root.classList.contains('views-wait')) comeToSay();
  if (root.classList.contains('views-wait')) { cur = LAYOUTS.some(function (l) { return l[0] === keep(); }) ? keep() : HOME; load(cur, cur === HOME && root.classList.contains('draws-in')); }
  else if (root.classList.contains('film')) filmed(function () { dispatchEvent(new Event('film:home')); });   // the film ends in the sentence, which site.js then deals in
})();
