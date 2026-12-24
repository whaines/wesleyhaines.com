/* wesleyhaines.com: the shuffle button on Home.
   Home is the sentence, and stays a plain page. This button deals the same projects into ten other layouts. They live in
   home-views.html, which opens in a frame over the sentence: it is fetched the first time someone reaches for the button, starts
   out looking exactly like the sentence, and hands the page back when the sentence comes round again. */
(function () {
  var root = document.documentElement, shuf = document.getElementById('shuf');
  if (!shuf || !window.PointerEvent || !document.body.animate) return;
  var btn = document.getElementById('sbtn'), menuEl = document.getElementById('smenu');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LAYOUTS = [['sentence', 'Sentence'], ['gallery', 'Gallery'], ['deck', 'Deck'], ['mosaic', 'Mosaic'], ['dial', 'Dial'], ['orbit', 'Orbit'], ['cover', 'Cover'], ['canvas', 'Canvas'], ['layers', 'Layers'], ['book', 'Book'], ['original', 'Original']];
  var NAMES = ['etsy', 'instagram', 'duolingo', 'spotify', 'nike', 'capitalone', 'google', 'playstation', 'services', 'me'];
  var keep = function (v) { try { if (v === undefined) return sessionStorage.getItem('homeView'); if (v) sessionStorage.setItem('homeView', v); else sessionStorage.removeItem('homeView'); } catch (e) { return null; } };
  var F = function (n) { return n.toFixed(2); };

  /* ---------- The frame ---------- */
  var cur = 'sentence', frame = null, api = null, next = null, landing = 0, slow = 0;
  var under = function () { return [].filter.call(document.querySelectorAll('.home-main, .sitenav, .sitefoot, .skip'), Boolean); };

  function load(view) {
    if (frame) return;
    frame = document.createElement('iframe'); frame.className = 'views'; frame.title = 'Selected work, in another layout'; frame.dataset.view = view || 'sentence';
    frame.addEventListener('load', function () {
      var w = frame.contentWindow; api = w.homeViews; if (!api) { drop(); return; }
      api.on = function (n) { cur = n; keep(n === 'sentence' ? null : n); mark(); };
      api.down = function (v) { shuf.classList.toggle('is-away', v); };
      api.theme = function () { document.querySelector('[data-theme-toggle]').click(); };
      api.inquiry = function () { document.querySelector('.sitenav [data-inquiry]').click(); };
      w.addEventListener('pointerdown', function () { menu(false, true); }, true);
      // the site's own pointer keeps following inside the frame; the first Home draws one of its own
      w.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        if (cur === 'original') root.dispatchEvent(new MouseEvent('mouseleave'));
        else frame.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: e.clientX, clientY: e.clientY, pointerType: 'mouse' }));
      }, { passive: true });
      if (api.ready) ready(); else api.onready = ready;
    });
    frame.src = 'home-views.html'; document.body.appendChild(frame);
    slow = setTimeout(function () { if (!api || !api.ready) drop(); }, 12000);   // no connection, say: the sentence simply stays
  }
  function drop() { clearTimeout(slow); if (frame) frame.remove(); frame = api = next = null; cur = 'sentence'; keep(null); root.classList.remove('views-wait'); shuf.classList.remove('is-busy'); over(false); mark(); }
  function ready() {
    clearTimeout(slow); shuf.classList.remove('is-busy');
    if (frame.dataset.view !== 'sentence') { over(true); root.classList.remove('views-wait'); mark(); }
    if (next) { var n = next; next = null; go(n[0], n[1]); }
    else if (open) api.warm();
  }
  function over(v) {   // v: the frame has the page
    if (v && !root.classList.contains('has-views')) root.style.setProperty('--bar', innerWidth - root.clientWidth + 'px');
    root.classList.toggle('has-views', v); under().forEach(function (e) { e.inert = v; });
  }
  function go(n, shuffled) {
    if (n === cur && !next) return;
    if (!api || !api.ready) { next = [n, shuffled]; shuf.classList.add('is-busy'); load(); return; }
    clearInterval(landing); frame.classList.remove('is-leaving');
    if (!root.classList.contains('has-views')) { scrollTo({ top: 0, behavior: 'instant' }); over(true); }
    api.show(n, shuffled);
    if (n === 'sentence') landing = setInterval(land, 250);
  }
  function land() {   // the sentence is back in its place and nobody is pointing at it: give the page back
    if (open || !api.calm() || root.classList.contains('has-inquiry')) return;
    clearInterval(landing); frame.classList.add('is-leaving'); over(false); shuf.classList.remove('is-away');
  }
  new MutationObserver(function () { if (api && api.ready) api.setTheme(root.dataset.theme); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('scroll', function () { if (!root.classList.contains('has-views')) shuf.classList.toggle('is-away', scrollY > 60); }, { passive: true });

  /* ---------- The menu: a small picture of each layout ---------- */
  var MINI=(function(){var a=[0,1,2,3,4,5,6,7],q=[[2,0,2,2],[4,0,2,2],[0,1,1,1],[1,1,1,1],[0,2,1,1],[1,2,1,1],[2,2,1,1],[3,2,1,1]],hang=[42,34,40,46,41,37,43,36,39,34];return{
   gallery:{c:[],s:'<svg viewBox="0 0 84 56"><path class="c-playstation" d="M60.0 23.7Q60.0 21.7 62.0 21.0L75.0 16.2Q77.0 15.5 77.0 17.5V40.5Q77.0 42.5 75.0 43.2L62.0 48.0Q60.0 48.7 60.0 46.7Z" fill="var(--t2)"/><path class="c-google" d="M54.5 23.7Q54.5 21.7 56.5 21.0L69.5 16.2Q71.5 15.5 71.5 17.5V40.5Q71.5 42.5 69.5 43.2L56.5 48.0Q54.5 48.7 54.5 46.7Z" fill="var(--t2)"/><path class="c-capitalone" d="M49.0 23.7Q49.0 21.7 51.0 21.0L64.0 16.2Q66.0 15.5 66.0 17.5V40.5Q66.0 42.5 64.0 43.2L51.0 48.0Q49.0 48.7 49.0 46.7Z" fill="var(--t2)"/><path class="c-nike" d="M43.5 23.7Q43.5 21.7 45.5 21.0L58.5 16.2Q60.5 15.5 60.5 17.5V40.5Q60.5 42.5 58.5 43.2L45.5 48.0Q43.5 48.7 43.5 46.7Z" fill="var(--t2)"/><path class="c-spotify" d="M38.0 23.7Q38.0 21.7 40.0 21.0L53.0 16.2Q55.0 15.5 55.0 17.5V40.5Q55.0 42.5 53.0 43.2L40.0 48.0Q38.0 48.7 38.0 46.7Z" fill="var(--t2)"/><path class="c-duolingo" d="M14.0 23.7Q14.0 21.7 16.0 21.0L29.0 16.2Q31.0 15.5 31.0 17.5V40.5Q31.0 42.5 29.0 43.2L16.0 48.0Q14.0 48.7 14.0 46.7Z" fill="var(--t2)"/><path class="c-instagram" d="M8.5 23.7Q8.5 21.7 10.5 21.0L23.5 16.2Q25.5 15.5 25.5 17.5V40.5Q25.5 42.5 23.5 43.2L10.5 48.0Q8.5 48.7 8.5 46.7Z" fill="var(--t2)"/><path class="c-etsy" d="M3.0 23.7Q3.0 21.7 5.0 21.0L18.0 16.2Q20.0 15.5 20.0 17.5V40.5Q20.0 42.5 18.0 43.2L5.0 48.0Q3.0 48.7 3.0 46.7Z" fill="var(--t2)"/></svg>',t:[[5,4,'']]},
   deck:{c:a.map(function(i){var d=i-3.5;return[33.5+d*8.3,27+d*d*.62,17,38,d*4,3.5]}),t:[[42,6,'c']]},
   sentence:{c:[[42,8,10,7],[70,8,9,7],[31,19,10,7],[60,19,10,7],[21,30,10,7],[51,30,10,7],[12,41,10,7],[42,41,10,7]].map(function(p){return p.concat(0,2.6)}),b:[[5,9.5,34,4],[55,9.5,12,4],[5,20.5,23,4],[44,20.5,13,4],[73,20.5,6,4],[5,31.5,13,4],[34,31.5,14,4],[64,31.5,15,4],[5,42.5,4,4],[25,42.5,14,4],[55,42.5,16,4]]},
   mosaic:{c:[[23.4,5,20.6,28.5],[45.6,25.5,20.4,25.5],[5,17.5,16.8,19],[45.6,5,9.2,18.9],[23.4,35.1,11,15.9],[56.4,5,9.6,18.9],[5,38.1,16.8,12.9],[67.6,5,11.4,24.6]].map(function(p){return p.concat(0,2.8)}),t:[[5,3.6,'s']],b:[[67.6,31.2,11.4,19.8,2.8],[36,35.1,8,15.9,2.8]]},
   orbit:{c:[[34,28,16,20,0,3.4],[54,25,12,16,0,3],[65,20,8,10,0,2],[55,16,6,8,0,1.6],[41,15,5,7,0,1.4],[25,16,6,8,0,1.6],[12,20,8,10,0,2],[18,25,12,16,0,3]],t:[[42,1,'c']]},
   cover:{c:[[27.5,14,29,26,0,3]].concat(a.slice(1).map(function(i){return[23.4+i*4.6+(i>0?3.2:0),47.4,2,2,0,1]})),b:[[23.4,47.4,6.4,2,1]],t:[[42,2.2,'c x','Etsy']]},
   layers:{c:a.map(function(i){return[29,30.8-i*2.5-(i>4?11:0),26,21,'f',2.6]}),b:[[7.6,14.5,13,2.4],[7.6,18.9,9,2.4]],t:[[7,2,'s']]},
   book:{c:[],s:'<svg viewBox="0 0 84 56"><g class="c-duolingo"><path d="M42 10H15a2.4 2.4 0 0 0-2.4 2.4v31.2A2.4 2.4 0 0 0 15 46h27z" fill="var(--t2)" fill-opacity=".45"/><path d="M42 10h27a2.4 2.4 0 0 1 2.4 2.4v31.2A2.4 2.4 0 0 1 69 46H42z" fill="var(--t2)" fill-opacity=".45"/><path d="M42 10C47 5.500 54 4.500 60 6.500V42.500C54 40.500 47 41.500 42 46z" fill="var(--t2)"/><path d="M18 36.500h14M18 40.500h9" stroke="var(--t2)" stroke-width="2.200" stroke-linecap="round"/></g></svg>',t:[[17,18,'s']]},
   canvas:{c:[[6,8,14,16,0,1.4],[23,6,18,14,0,1.4],[44,8,13,12,0,1.4],[63,8,15,15,0,1.4],[6,29,14,16,0,1.4],[23,35,18,13,0,1.4],[44,32,14,16,0,1.4],[63.5,30,14,15,0,1.4]],b:[[6,5,6,1.6],[23,3,9,1.6],[44,5,8,1.6],[63,5,7,1.6],[6,26,9,1.6],[23,32,6,1.6],[44,29,9,1.6]],t:[[23,18.5,'']]},
   dial:{c:[],s:'<svg viewBox="0 0 84 56"><circle cx="30" cy="28" r="22" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="2" pathLength="240" stroke-dasharray="1 3"/><g class="c-etsy"><circle cx="30" cy="28" r="17.5" fill="var(--t2)"/><path d="M57.5 28H76" stroke="var(--t2)" stroke-width="4.6" stroke-linecap="round"/></g><g class="c-instagram"><circle cx="50.7" cy="35.5" r="1.9" fill="var(--t2)"/><path d="M55.4 37.2L65.7 41.0" stroke="var(--t2)" stroke-width="2.6" stroke-linecap="round"/></g><g class="c-duolingo"><circle cx="48.0" cy="40.6" r="1.9" fill="var(--t2)"/><path d="M52.1 43.5L61.1 49.8" stroke="var(--t2)" stroke-width="2.6" stroke-linecap="round"/></g><g class="c-spotify"><circle cx="44.1" cy="44.9" r="1.9" fill="var(--t2)"/><path d="M47.4 48.7L54.4 57.1" stroke="var(--t2)" stroke-width="2.6" stroke-linecap="round"/></g><g class="c-capitalone"><circle cx="44.1" cy="11.1" r="1.9" fill="var(--t2)"/><path d="M47.4 7.3L54.4 -1.1" stroke="var(--t2)" stroke-width="2.6" stroke-linecap="round"/></g><g class="c-google"><circle cx="48.0" cy="15.4" r="1.9" fill="var(--t2)"/><path d="M52.1 12.5L61.1 6.2" stroke="var(--t2)" stroke-width="2.6" stroke-linecap="round"/></g><g class="c-playstation"><circle cx="50.7" cy="20.5" r="1.9" fill="var(--t2)"/><path d="M55.4 18.8L65.7 15.0" stroke="var(--t2)" stroke-width="2.6" stroke-linecap="round"/></g></svg>'},
   original:{w:184,h:56,c:a.map(function(i){return[4+(i+1)*19.75,4,18.2,hang[i+1]*.92,0,2.4]}),b:[[4,4,18.2,hang[0]*.92,2.4],[74,48,32,5,2.5]],t:[[7,41.5,'s']]}}})();
  var ring = document.createElement('span'); ring.className = 'ring'; ring.setAttribute('aria-hidden', 'true'); menuEl.appendChild(ring);
  var tiles = LAYOUTS.map(function (l) {
    var m = MINI[l[0]], W = m.w || 84, H = m.h || 56, b = document.createElement('button');
    var box = function (p, tag, cls) {
      return '<' + tag + ' class="' + cls + '" style="left:' + F(p[0] / W * 100) + '%;top:' + F(p[1] / H * 100) + '%;width:' + F(p[2] / W * 100) + '%;height:' + F(p[3] / H * 100) + '%;border-radius:' + F(p[5] || p[4] || 1.2) + 'px;' + (tag === 'i' && p[4] ? 'transform:' + (p[4] === 'f' ? 'scaleY(.56) rotate(-45deg);' : 'rotate(' + F(p[4]) + 'deg);') : '') + '"></' + tag + '>';
    };
    b.className = 'tile m-' + l[0] + (m.w ? ' wide' : ''); b.type = 'button'; b.dataset.l = l[0];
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
      tiles.forEach(function (t, i) { deal(t, 60 + i * 34); }); if (api && api.ready) setTimeout(api.warm, 520);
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
    if (k === 'ArrowUp' && i < 3) { btn.focus(); return; }
    var j = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'ArrowDown' ? (i === last ? last : Math.min(last, i + 3)) : i - 3;
    tiles[Math.max(0, Math.min(last, j))].focus();
  });
  menuEl.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var q = menuEl.getBoundingClientRect(); menuEl.style.setProperty('--lg-x', Math.round((e.clientX - q.left) / q.width * 100) + '%'); });

  shuf.hidden = false; mark();
  // Back on Home within the same visit: it opens in the layout it was left in
  var left = keep(); if (left && !MINI[left]) { keep(null); root.classList.remove('views-wait'); left = null; }   // a layout that is no longer here
  if (left && root.classList.contains('views-wait')) { cur = left; load(left); }
})();
