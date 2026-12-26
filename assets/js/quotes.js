/* ---------- A quote on each project, from someone who was there ----------
   The words lead to the work: pointing at a phrase, pressing it or tabbing to it brings up the piece it names.

   To add one, fill in its line in QUOTES. A project without a quote shows nothing at all.
     quote   what they said, without quotation marks. Square brackets go around words that name a piece of work, and the piece follows
             in round ones: [the words](explain). The pieces are listed under PIECES. Any number of phrases works, also none.
     name    their name
     role    their role at the time, and where
     photo   a square picture of them, such as 'assets/img/their-name.webp'. Leave it empty and the name stands alone.            */
(function () {
  var QUOTES = {
    etsy: { quote: '', name: '', role: '', photo: '' },
    instagram: { quote: '', name: '', role: '', photo: '' },
    duolingo: { quote: '', name: '', role: '', photo: '' },
    spotify: { quote: '', name: '', role: '', photo: '' },
    nike: { quote: '', name: '', role: '', photo: '' },
    capitalone: { quote: '', name: '', role: '', photo: '' },
    google: { quote: '', name: '', role: '', photo: '' },
    playstation: { quote: '', name: '', role: '', photo: '' }
  };
  // piece: [picture in assets/img, width, height, the label under it, what it shows, size against the others]
  var PIECES = {
    etsy: {
      app: ['etsy-card-ec46f3', 2000, 1864, 'Seller app', 'Three phones showing the Etsy seller app: a shop owner’s profile, a list of nine tasks waiting, and a typed request to print shipping labels'],
      web: ['etsy-web-db1f06', 2200, 1287, 'Seller platform, web', 'Two desktop screens showing the Etsy seller platform, with shop statistics and performance scores']
    },
    instagram: {
      glasses: ['instagram-card-593650', 2400, 1729, 'Smart glasses', 'Ray-Ban Meta glasses in an open leather case, beside a phone that is setting them up'],
      orion: ['insta-hero-2-bdc60c', 1887, 1516, 'Hypernova and Orion', 'An Instagram reel floating beside a headset, with comments and friends around it', 1.05]
    },
    duolingo: {
      explain: ['duolingo-card-1a8abf', 1650, 1549, 'Explain My Answer', 'Two phones showing Duolingo Max, with its two characters'],
      call: ['duo-video-calling-edcd11', 864, 590, 'Video calling', 'A character in a chef’s hat, standing on a lesson screen', 1, 1],
      upgrade: ['duo-upgrading-1dd778', 864, 572, 'Upgrading', 'A character celebrating with a golden trophy on a lesson screen', 1, 1]
    },
    spotify: {
      config: ['spotify-home-769056-card', 1180, 1330, 'Home Config, Home Pilot', 'Two phones showing Spotify: a song playing, and the home screen', 1, 1],
      qa: ['spotify-hero-2-3bd961', 1615, 1448, 'Home QA, Home Dashboard', 'A desktop screen showing the tool for checking Spotify’s home, with a keyboard and mouse']
    },
    nike: {
      run: ['nike-card-ea07a4', 1374, 1650, 'Nike Run Club', 'Two phones and a watch showing Nike Run Club: a finished run, and a guided plan'],
      training: ['nike-hero-2-b2ad74', 1217, 1574, 'Nike Training Club', 'Workout covers from Nike Training Club']
    },
    capitalone: {
      customer: ['capitalone-card-fe28b8', 1800, 1403, 'Customer app', 'A tablet on its keyboard asking “Welcome, what can we help you with today?”'],
      branch: ['cap-hero-2-11c6de', 2372, 1707, 'Branch app', 'A tablet reading “I want to save money by opening a savings account”', 1.2]
    },
    google: {
      pick: ['google-card-2b71ca', 2000, 1510, 'Picking and paying', 'Six phones showing the steps of picking and paying for a Google Express order'],
      deliver: ['google-hero-2-12a764', 1887, 2135, 'Packing and delivering', 'Three phones showing an order arriving, its address and the pickup']
    },
    playstation: {
      stream: ['playstation-card-10b65d', 1650, 1615, 'Streaming', 'A television streaming a PlayStation game, with two controllers in front'],
      trials: ['ps-hero-2-8f196f', 1500, 1476, 'Free trials and classic titles', 'A television showing a classic title on PlayStation Now']
    }
  };

  var slug = document.body.dataset.slug, said = QUOTES[slug], pieces = PIECES[slug] || {}, grid = document.querySelector('[data-quote], .cs-grid');
  if (!said || !said.quote.trim() || !grid) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]static\b/.test(location.search);
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  /* ---------- What is on the panel ---------- */
  var box = el('section', 'point'), say = el('figure', 'point__say'), quote = el('blockquote'), line = el('p'), work = el('div', 'point__work');
  var phrases = [], shown = {}, now = null, on = false, turn = 0, wait = 0;
  box.setAttribute('aria-label', 'In their words');
  ('“' + said.quote.trim() + '”').split(/(\[[^\]]+\]\([\w-]+\))/).forEach(function (part) {
    var m = /^\[([^\]]+)\]\(([\w-]+)\)$/.exec(part);
    if (!m || !pieces[m[2]]) { if (part) line.appendChild(document.createTextNode(m ? m[1] : part)); return; }
    var p = el('span', 'point__at', m[1]);   // not a button element: those can't break across lines
    p.tabIndex = 0; p.setAttribute('role', 'button'); p.dataset.piece = m[2];
    line.appendChild(p); phrases.push(p); add(m[2]);
  });
  if (!phrases.length && Object.keys(pieces).length) add(Object.keys(pieces)[0]);   // a quote about the whole of it: the project's own picture
  function add(k) {
    if (shown[k]) return;
    var d = pieces[k], f = shown[k] = el('figure', 'point__piece'), i = el('img'), src = 'assets/img/' + d[0];
    i.alt = d[4]; i.width = d[1]; i.height = d[2]; i.loading = 'lazy'; i.decoding = 'async'; i.style.setProperty('--z', d[5] || 1);
    if (!d[6]) { i.srcset = src + '-sm.webp 800w, ' + src + '.webp ' + d[1] + 'w'; i.sizes = '(min-width: 800px) 45vw, 100vw'; }   // the last field: there is only one size
    i.src = src + '.webp';
    f.appendChild(i); f.appendChild(el('figcaption', 'point__cap', d[3])); work.appendChild(f);
  }
  quote.appendChild(line); say.appendChild(quote);
  var by = el('figcaption', 'point__by'), who = el('p');
  if (said.photo) { var face = el('img'); face.src = said.photo; face.alt = ''; face.width = face.height = 52; by.appendChild(face); }
  if (said.name) who.appendChild(el('span', '', said.name));
  if (said.role) who.appendChild(el('span', '', said.role));
  if (said.name || said.role) { by.appendChild(who); say.appendChild(by); }
  box.appendChild(say); box.appendChild(work); grid.appendChild(box);

  /* ---------- The words as large as the panel allows, whatever their length ---------- */
  var had = 0;
  function fit() {
    var w = innerWidth, two = w >= 800, top = two ? Math.min(w * 0.0515, 116) : Math.min(40, w * 0.1026), low = two ? Math.max(30, w * 0.024) : 26;
    line.style.fontSize = low + 'px';
    var s = getComputedStyle(say), px = function (v) { return parseFloat(v) || 0; };
    var room = two ? px(getComputedStyle(box).minHeight) - px(s.paddingTop) - px(s.paddingBottom) - (by.offsetHeight ? by.offsetHeight + px(s.rowGap) : 0) : 480;
    var ok = function (px) { line.style.fontSize = px + 'px'; return line.offsetHeight <= room && line.scrollWidth <= line.clientWidth + 1; };
    if (ok(top)) return;
    for (var i = 0; i < 7; i++) { var mid = (low + top) / 2; if (ok(mid)) low = mid; else top = mid; }
    line.style.fontSize = low.toFixed(1) + 'px';   // longer still, and the panel grows with it
  }
  fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  addEventListener('resize', function () { if (innerWidth !== had) { had = innerWidth; fit(); } }); had = innerWidth;

  /* ---------- One piece at a time ---------- */
  function show(k) {
    phrases.forEach(function (p) { var hot = p.dataset.piece === k; p.classList.toggle('is-hot', hot); p.setAttribute('aria-pressed', hot); });
    if (k === now) return;
    var was = shown[now]; now = k;
    if (was) { was.classList.remove('is-on'); was.classList.add('was'); setTimeout(function () { was.classList.remove('was'); }, 420); }
    for (var n in shown) shown[n].setAttribute('aria-hidden', n !== k);
    if (shown[k]) { shown[k].classList.remove('was'); shown[k].classList.add('is-on'); }
  }
  function focus(v) { on = v; box.classList.toggle('is-on', v); }   // the rest of the words step back
  function take(p) { halt(); clearTimeout(wait); show(p.dataset.piece); focus(true); }
  function halt() { clearTimeout(turn); turn = -1; box.classList.add('is-drawn'); }
  // on a phone the work is under the words: bring it up if most of it is off the screen, but never lose the phrase
  function reveal(p) {
    if (innerWidth >= 800) return;
    var r = work.getBoundingClientRect(), over = r.bottom - (innerHeight - 92), can = p.getBoundingClientRect().top - 72;
    if (over > r.height * 0.3 && can > 0) scrollBy({ top: Math.min(over, can), behavior: still ? 'auto' : 'smooth' });
  }
  phrases.forEach(function (p) {
    p.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') { clearTimeout(wait); wait = setTimeout(take, 70, p); } });
    p.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') { clearTimeout(wait); wait = setTimeout(focus, 90, false); } });
    p.addEventListener('focus', function () { if (p.matches(':focus-visible')) take(p); });
    p.addEventListener('blur', function () { focus(false); });
    p.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.pointerType === 'touch' && on && now === p.dataset.piece) { halt(); focus(false); return; }   // tapped again: all the words come back
      take(p); reveal(p);
    });
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); take(p); reveal(p); } if (e.key === 'Escape') focus(false); });
  });
  document.addEventListener('click', function () { if (on) focus(false); });

  /* ---------- Coming into view, it goes through the phrases once, then rests on the first ---------- */
  var first = phrases.length ? phrases[0].dataset.piece : Object.keys(shown)[0];
  if (still || !('IntersectionObserver' in window)) { box.classList.add('is-in', 'is-drawn'); show(first); return; }
  function play(i) {
    if (turn === -1) return;
    if (i === phrases.length) { halt(); show(first); return; }
    phrases[i].classList.add('is-drawn'); show(phrases[i].dataset.piece);
    turn = setTimeout(play, 1500, i + 1);
  }
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      if (e.target === box) { box.classList.add('is-in'); seen.unobserve(box); }
      else { seen.disconnect(); box.classList.add('is-in'); if (turn !== -1) { if (phrases.length) turn = setTimeout(play, 350, 0); else show(first); } }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  seen.observe(box); seen.observe(work);
})();
