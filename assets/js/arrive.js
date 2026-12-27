/* wesleyhaines.com: opening a project from Home. The picture, the color of the page and the bottom bar are on this page from its first moment,
   exactly as they were on that one (home-views.js notes where, in leave()). Then the color clears, and the picture settles into its own place
   further down while the words arrive. When the card on Home had time to become the whole cover (leaf.js), all of it is simply there. Loaded in the head of the project pages, before anything is drawn. Without a note, or with reduced
   motion, it does nothing. The way back is in index.html and shuffle.js. */
(function () {
  var root = document.documentElement, b = null;
  try { b = JSON.parse(sessionStorage.getItem('homeTo')); sessionStorage.removeItem('homeTo'); } catch (e) {}
  if (!b || !b.s || Date.now() - b.t > 8000 || location.hash || !root.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (location.pathname.replace(/\/$/, '').replace(/\.html$/, '').split('/').pop() !== b.k) return;
  var EASE = 'cubic-bezier(.45,0,.1,1)', r = b.r, hold = document.createElement('div'), pic = document.createElement('img');
  root.classList.add('goes-in');
  // b.l: on Home the card had already become this cover, light and words too (leaf.js). Then nothing here arrives: all of it is in place
  if (b.l) { root.classList.add('in-place'); root.style.setProperty('--lit', 'url(' + b.l + ')'); }
  else root.style.setProperty('--goes', b.c);
  hold.className = 'goes'; hold.setAttribute('aria-hidden', 'true');
  pic.className = 'goes-pic'; pic.alt = ''; pic.decoding = 'sync'; pic.fetchPriority = 'high'; pic.src = b.s;
  pic.style.cssText = 'left:' + r.x + 'px;top:' + r.y + 'px;width:' + r.w + 'px;height:' + r.h + 'px';
  hold.appendChild(pic); root.appendChild(hold);
  // the first look at this page waits until the picture's place is known, where the browser can
  var wait = document.createElement('link'); wait.rel = 'expect'; wait.href = '#like-title'; wait.setAttribute('blocking', 'render'); document.head.appendChild(wait);
  // and the bar's little pictures (.navart in site.css) come first, so that the bar doesn't blink
  var bits = ['icons/ig-c9ac03.svg', 'icons/duo-c0628c.svg', 'icons/nike-699ecb.svg', 'icons/spotify-48fa72.svg', 'img/google-logo-729d6a.webp', 'img/nav-places.webp', 'img/wes-memoji-27422f.webp'].map(function (u) { var i = new Image(); i.src = 'assets/' + u; return i; });
  // both pages look the same right now, so there is nothing to fade between them
  // (unless the picture is a moment late: then the page before stays up under this one until it is there)
  addEventListener('pagereveal', function (e) {
    var v = e.viewTransition;
    if (!v) return;
    v.ready.catch(function () {});
    if (pic.complete && !b.l) v.skipTransition();
    else { var on = function () { root.classList.remove('goes-late', 'goes-on'); }; root.classList.add('goes-late'); there(function () { small(function () { root.classList.add('goes-on'); }); }); v.finished.then(on, on); }
  });

  function there(f) {   // once the picture can be drawn, or after a while in any case
    var n = 0, once = function () { if (!n++) f(); };
    if (pic.complete) once(); else { pic.decode().then(once, once); setTimeout(once, 700); }
  }
  // and, where the whole cover is carried over, the small pictures in it and in the two bars: until they are drawn the page before stays up
  function small(f) {
    if (!b.l) return f();
    var all = [].slice.call(document.querySelectorAll('.cover__in img, .sitenav__end img')).filter(function (i) { return i.getClientRects().length; }).concat(bits), n = 0, once = function () { if (!n++) f(); };
    Promise.all(all.map(function (i) { return i.decode().catch(function () {}); })).then(once); setTimeout(once, 500);
  }
  var img = null, over = false;
  function done() {
    if (over) return; over = true;
    root.classList.remove('goes-in'); root.classList.add('went-in');   // that one stays: it keeps the picture from arriving a second time
    if (!img || !img.closest('.lands')) { hold.remove(); return; }
    // a case study: once the cover's own picture, exactly under this one, is ready to be drawn, this one fades off it
    var off = function () { hold.remove(); }, own = [].slice.call(document.querySelectorAll('.cover .art > .ly:not(.lands)'));
    var fade = function () { requestAnimationFrame(function () { requestAnimationFrame(function () {
      pic.animate([{ opacity: 1 }, { opacity: 0 }], { duration: img.closest('[data-soft]') ? 620 : 240, easing: 'ease', fill: 'forwards' }).finished.then(off, off);
    }); }); };
    Promise.race([Promise.all(own.map(function (i) { return i.decode().catch(function () {}); })), new Promise(function (r) { setTimeout(r, 1200); })]).then(fade);
  }
  // the words, where this window lays them out a little differently (a scrollbar, say)
  function still() {
    var t = document.querySelector('.cover__in > .t1'), n = t && t.getBoundingClientRect(), x = n && b.h.x - n.left, y = n && b.h.y - n.top;
    if (!n || Math.abs(x) + Math.abs(y) < 1) return;
    [].forEach.call(document.querySelectorAll('.cover__in, .cover .facts'), function (e) { e.animate([{ translate: x + 'px ' + y + 'px' }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' }); });
  }
  function start() {
    img = document.querySelector('.case [data-vt-first] img');
    if (!img) return done();
    var menu = document.querySelector('.sitenav__menu'), m = menu.getBoundingClientRect(), q;
    if (b.m) {   // the bar, where it isn't in the same place on both
      var dx = b.m.x - (m.left + m.width / 2), dy = b.m.y - (m.top + m.height / 2);
      if (Math.abs(dx) + Math.abs(dy) > 1) menu.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 620, easing: EASE });
    }
    if (b.m && b.m.w && Math.abs(b.m.w - m.width) > 24) menu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' });   // or the same size
    if (b.l) still(); else {
    root.style.removeProperty('--goes');   // the page's own color, which the one it came with clears into
    // (asked of the root, once: the body has a transition of its own on it, which can answer with a color from halfway, close to black)
    var paper = getComputedStyle(root).backgroundColor;
    [root, document.body].forEach(function (e) { e.animate([{ backgroundColor: b.c }, { backgroundColor: paper }], { duration: 820, easing: 'ease' }); });
    }
    // it lies on the page, not on the window, so scrolling on the way takes it along
    q = img.getBoundingClientRect();
    var land = function (from, ms) {
      q = img.getBoundingClientRect();
      var x = q.left + scrollX + q.width / 2 - (r.x + r.w / 2), y = q.top + scrollY + q.height / 2 - (r.y + r.h / 2);
      var to = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + (q.width / r.w).toFixed(5) + ')';
      var a = pic.animate([{ transform: from }, { transform: to }], { duration: ms, easing: ms > 400 ? EASE : 'ease-out', fill: 'forwards' });
      a.finished.then(function () {
        var p = pic.getBoundingClientRect(), n = img.getBoundingClientRect();
        // the page may have changed under it (a font, the window's size)
        if (ms > 400 && Math.abs(p.left - n.left) + Math.abs(p.top - n.top) + Math.abs(p.width - n.width) > 1.5) land(to, 240); else done();
      }, done);
    };
    // it left Home on its way to this very place, so there is little left to go: the less, the sooner
    var near = Math.abs(q.left - r.x) + Math.abs(q.top - r.y) + Math.abs(q.width - r.w) < 6;
    land('none', b.l && near ? 60 : Math.round(Math.min(960, 440 + 1.6 * Math.hypot(q.left + q.width / 2 - r.x - r.w / 2, q.top + q.height / 2 - r.y - r.h / 2) + .8 * Math.abs(q.width - r.w))));
  }
  function go() { requestAnimationFrame(function () { there(start); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  addEventListener('pagehide', done);
  setTimeout(done, 5000);
})();
