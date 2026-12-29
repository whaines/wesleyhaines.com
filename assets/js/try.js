// wesleyhaines.com: "Your turn", on every case study but Duolingo (why.js). The visitor does the thing the design was for, on its own screens.
(function () {
  var el = document.querySelector('[data-try]');
  if (!el) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)'),
    $ = function (s) { return el.querySelector(s); },
    all = function (s) { return [].slice.call(el.querySelectorAll(s)); },
    does = {}, run = 0;
  function say(k) {
    all('.why__now p').forEach(function (p) { p.classList.toggle('on', p.dataset.k === k); });
    var t = $('.why__now p.on').textContent;
    if ($('[data-live]').textContent !== t) $('[data-live]').textContent = t;
    el.dataset.at = k;
  }
  // the end: the project's real result takes the title's place, counting up
  var big = $('.why__end strong'), sum = big.textContent, sums = $('.why__end p').textContent, up0 = 0;
  function done(on) {
    on = on !== false;
    if (on === el.classList.contains('is-done')) return;
    el.classList.toggle('is-done', on);
    cancelAnimationFrame(up0);
    big.textContent = sum;
    if (!on) return;
    // on a phone the result stands under the device: bring it out from behind the menu
    if (innerWidth < 768) wait(700, function () {
      var d = big.getBoundingClientRect().bottom + 24 - (innerHeight - 96);
      if (d > 0) scrollBy({ top: d, behavior: calm.matches ? 'instant' : 'smooth' });
    });
    $('[data-live]').textContent += ' ' + sum + ' ' + sums;
    var n = +sum.replace(/\D/g, ''), t0 = 0;
    if (calm.matches || n < 10) return;
    (function step(t) {
      if (!t0) t0 = t || 0;
      var k = Math.min(1, t ? (t - t0) / 1300 : 0);
      big.textContent = sum.replace(/\d+/, Math.round(n * (1 - Math.pow(1 - k, 4))));
      if (k < 1) up0 = requestAnimationFrame(step);
    })();
  }
  function wait(ms, fn) { var me = run; setTimeout(function () { if (me === run) fn(); }, calm.matches ? 0 : ms); }
  // a screen comes in over the last one: up from below, from the side, or straight on
  function show(k, from) {
    var a = $('.ts.on'), b = $('.ts[data-scr="' + k + '"]');
    if (a === b) return;
    var had = a.contains(document.activeElement);
    a.classList.remove('on'); a.inert = true;
    b.classList.add('on'); b.inert = false;
    if (!calm.matches && b.animate) {
      // the courier's screens are solid, so one slides over the other; Nike's devices stand on the page, so they cross
      var solid = el.dataset.try === 'shop',
        d = (solid ? { up: ['0,100%', '0,-24%'], side: ['100%,0', '-24%,0'], back: ['-24%,0', '100%,0'] } : { side: ['28%,0', '-14%,0'], back: ['-14%,0', '28%,0'] })[from],
        o = { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)' }, dim = solid ? 1 : 0, over = solid && from === 'back' ? 2 : 0;
      b.animate([{ opacity: dim, transform: 'translate(' + d[0] + ')' }, { opacity: 1, transform: 'none' }], o);
      a.animate([{ opacity: 1, transform: 'none', visibility: 'visible', zIndex: over }, { opacity: dim, transform: 'translate(' + d[1] + ')', visibility: 'visible', zIndex: over }], o);
    }
    if (had) { var f = b.querySelector('[data-next]') || b.querySelector('button') || $('.try__b:not([hidden])'); if (f) f.focus({ preventScroll: true }); }
  }
  // on a phone, the whole screen comes into view with the first touch
  function lift(back) {
    var d = el.lastElementChild.getBoundingClientRect().bottom + 14 - (innerHeight - 84);
    if ((d > 4 || back && d < -4) && innerWidth < 768) scrollTo({ top: scrollY + d, behavior: calm.matches ? 'instant' : 'smooth' });
  }
  el.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]');
    if (!b || !el.contains(b) || !does[b.dataset.do]) return;
    if (!el.classList.contains('is-on')) { el.classList.add('is-on'); lift(); }
    does[b.dataset.do](b);
  });

  /* Google: a way out, without a call */
  if (el.dataset.try === 'shop') {
    var from = 'item', pick = -1;
    var mark = function (i) {
      pick = i;
      all('[data-do="choose"]').forEach(function (b, n) { b.setAttribute('aria-pressed', n === i); b.toggleAttribute('data-next', i < 0); });
      $('[data-do="pick"]').toggleAttribute('data-next', i >= 0);
      $('.tsub').dataset.i = i;
    };
    var ring = $('.try__b');
    does.call = function () { if (!el.classList.contains('is-done')) return say('call'); mark(-1); done(false); ring.textContent = 'Call Jon instead'; show('item', 'back'); say('start'); };
    does.scan = does.adjust = function (b) { from = $('.ts.on').dataset.scr; show(b.dataset.do, 'side'); say(b.dataset.do); };
    does.back = function () { show(from, 'back'); say(from === 'backup' ? 'backup' : 'start'); };
    does.backup = function () { show('backup', 'up'); say('backup'); };
    does.choose = function (b) { mark(+b.dataset.i); say('chosen'); };
    does.reject = function () { mark(-1); say('reject'); };
    does.pick = function () { if (pick < 0) return say('none'); show('done', 'back'); say('done'); done(); ring.textContent = 'Start again'; };
    does.undo = function () { mark(-1); show('backup', 'side'); say('backup'); done(false); ring.textContent = 'Call Jon instead'; };
    mark(-1);
  }

  /* Capital One: the visitor turns the tablet around with their own hand */
  if (el.dataset.try === 'bank') {
    var tab = $('.tab'), z = 180, up = $('.tab__up'), btn = $('.try__b'), spots = all('.tab__s > .hs'), drag = null, raf = 0;
    var put = function () { var f = 1 - Math.abs(((z % 360) + 540) % 360 - 180) / 180; tab.style.setProperty('--z', z.toFixed(2) + 'deg'); tab.style.setProperty('--f', f.toFixed(3)); };
    var faces = function () { return Math.abs(((z % 360) + 540) % 360 - 180) < 1; };
    var settle = function (to) {
      cancelAnimationFrame(raf);
      var v = 0; el.classList.add('is-turning'); var end = function () { el.classList.remove('is-turning'); z = to; put(); var f = faces(); spots.forEach(function (s) { s.inert = !f; }); el.classList.toggle('has-turned', f); btn.textContent = f ? 'Turn it back' : 'Turn it around'; if (f && !el.classList.contains('is-done')) say(el.classList.contains('is-up') ? 'found' : 'turned'); };
      if (calm.matches) return end();
      (function step() { v = v * 0.8 + (to - z) * 0.035; z += v; put(); if (Math.abs(to - z) > 0.6 || Math.abs(v) > 0.3) raf = requestAnimationFrame(step); else end(); })();
    };
    var lift1 = function (on) { el.classList.toggle('is-up', on); up.inert = !on; spots.forEach(function (s) { s.inert = on; }); if (on) up.querySelector('.hs').focus({ preventScroll: true }); };
    var ang = function (e) { var r = $('.tabw').getBoundingClientRect(); return Math.atan2((e.clientY - r.top - r.height / 2) * 1.5, e.clientX - r.left - r.width / 2) * 57.2958; };
    does.turn = function () { if (faces()) { lift1(false); done(false); settle(z + 180); say('look'); } else settle(Math.round((z + 180) / 360) * 360); };
    does.other = function () { say('other'); };
    does.found = function () { lift1(true); say('found'); };
    does.apply = function () { say('done'); done(); btn.textContent = 'Start again'; };
    tab.addEventListener('pointerdown', function (e) {
      if (faces() || e.button) return;
      cancelAnimationFrame(raf); drag = { a: ang(e), z: z, m: 0 }; tab.setPointerCapture(e.pointerId); el.classList.add('is-on', 'is-drag', 'is-turning');
    });
    tab.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var a = ang(e), d = ((a - drag.a + 540) % 360) - 180;
      drag.a = a; drag.m += Math.abs(d); z += d; put();
    });
    var end = function () {
      if (!drag) return;
      var m = drag.m; drag = null; el.classList.remove('is-drag');
      if (m < 6) { el.classList.remove('is-turning'); return say('look'); }
      var home = Math.round(z / 360) * 360;
      settle(Math.abs(z - home) < 110 ? home : Math.round((z - 180) / 360) * 360 + 180);
    };
    tab.addEventListener('pointerup', end); tab.addEventListener('pointercancel', end);
    spots.forEach(function (s) { s.inert = true; });
    put();
  }

  /* PlayStation: the selection moves the way the map says it does */
  if (el.dataset.try === 'play') {
    var T = [[[97, 281, 474, 474], [590, 281, 474, 474], [1084, 281, 474, 474], [1577, 281, 343, 474]], [[97, 883, 474, 197], [589, 883, 474, 197], [1080, 883, 474, 197], [1571, 883, 349, 197]]],
      TINT = [['#4d9be0', '#b0463a', '#d2452e', '#3f8cff'], ['#8c98a6', '#c63a33', '#f2c46a', '#4a6ad8']],
      r = 0, at = [0, 0], been = false, tv = $('.scr'), ring = $('.tvm__ring'), menu = $('.tvm'), game = $('.tvg'), on = false;
    var place = function () {
      var b = T[r][at[r]];
      ring.style.cssText = 'left:' + b[0] / 19.2 + '%;top:' + b[1] / 10.8 + '%;width:' + b[2] / 19.2 + '%;height:' + b[3] / 10.8 + '%';
      el.style.setProperty('--lit', TINT[r][at[r]]);
    };
    var go = function (dx, dy, b) {
      if (on) return;
      var nx = at[r] + dx, ny = r + dy;
      if (nx < 0 || nx > 3 || ny < 0 || ny > 1) { ring.animate && !calm.matches && ring.animate([{ transform: 'none' }, { transform: 'translate(' + dx * 6 + 'px,' + dy * 6 + 'px)' }, { transform: 'none' }], { duration: 220 }); return; }
      if (dy) { r = ny; } else at[r] = nx;
      place();
      if (dy > 0) { been = true; say('down'); } else if (dy < 0 && been) say('saved'); else if (!been && r === 0) say(at[0] ? 'row' : 'start');
    };
    does.up = function () { go(0, -1); }; does.down = function () { go(0, 1); }; does.left = function () { go(-1, 0); }; does.right = function () { go(1, 0); };
    does.press = function () {
      var b = T[r][at[r]], o = $('.pad__o'), had = document.activeElement;
      on = !on;
      el.classList.toggle('is-playing', on);
      o.disabled = !on; all('.pad__x:not(.pad__o), .pad__d button').forEach(function (b) { b.disabled = on; });
      if (had && had.disabled) (on ? o : $('.pad__x')).focus({ preventScroll: true });
      if (on) {
        // the game's own art comes forward until it fills the set
        var s = Math.min(1080 / b[3], 1640 / b[2]);
        game.style.cssText = 'left:' + b[0] / 19.2 + '%;top:' + b[1] / 10.8 + '%;width:' + b[2] / 19.2 + '%;height:' + b[3] / 10.8 + '%;background-size:' + 1920 / b[2] * 100 + '% ' + 1080 / b[3] * 100 + '%;background-position:' + b[0] / (1920 - b[2]) * 100 + '% ' + b[1] / (1080 - b[3]) * 100 + '%';
        game.style.setProperty('--to', 'translate(' + (960 - b[0] - b[2] / 2) / b[2] * 100 + '%,' + (540 - b[1] - b[3] / 2) / b[3] * 100 + '%) scale(' + s + ')');
        $('.tvb i').style.cssText = 'background-size:' + game.style.backgroundSize + ';background-position:' + game.style.backgroundPosition;
        say('done'); done();
      } else { done(false); say(been && at[0] ? 'saved' : at[0] ? 'row' : 'start'); }
    };
    does.exit = function () { if (on) does.press(); };
    tv.addEventListener('click', function (e) {
      if (on) return does.press();
      var q = tv.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 1920, y = (e.clientY - q.top) / q.height * 1080;
      T.forEach(function (row, i) { row.forEach(function (b, j) { if (x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) { if (r === i && at[i] === j) return does.press(); if (i === 1) been = true; r = i; at[i] = j; place(); say(i ? 'down' : been && j ? 'saved' : j ? 'row' : 'start'); } }); });
    });
    el.addEventListener('keydown', function (e) {
      if (!e.target.closest('.scr, .pad')) return;
      var k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
      if (k) { if (on) return; e.preventDefault(); does[k](); all('.pad [data-do="' + k + '"]').forEach(function (b) { b.classList.add('is-hit'); setTimeout(function () { b.classList.remove('is-hit'); }, 160); }); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target === tv) { e.preventDefault(); does.press(); }
      else if (e.key === 'Escape' && on) does.press();
    });
    place();
  }

  /* Spotify: nothing reaches Home unseen */
  if (el.dataset.try === 'merge') {
    var ok = [0, 0, 0, 0], cur = -1, lines = all('[data-do="line"]'), ask = $('.cfgw__ask'), stop = $('.cfgw__stop'), box = $('.cfgw__c');
    all('.cfgw li').forEach(function (l, i) { l.style.setProperty('--l', i); });
    var left = function () { return ok.indexOf(0); };
    var draw = function () { lines.forEach(function (l, i) { l.classList.toggle('is-ok', !!ok[i]); l.classList.toggle('is-open', i === cur); l.toggleAttribute('data-next', cur < 0 && i === left() && el.dataset.at === 'stop'); }); el.classList.toggle('is-ready', left() < 0); };
    var open = function (i, move) {
      cur = i; ask.classList.toggle('on', i >= 0); ask.inert = i < 0;
      if (i >= 0) {
        ask.querySelector('small').textContent = i + 1 + '/4 changes';
        var a = lines[i].getBoundingClientRect(), b = box.getBoundingClientRect(), h = ask.offsetHeight, y = a.bottom - b.top + 8;
        if (y + h > b.height - 6) y = Math.max(6, a.top - b.top - h - 8);
        ask.style.top = y + 'px';
        if (move !== false) ask.querySelector('button').focus({ preventScroll: true });
      }
      draw();
    };
    var halt = function (t) { stop.classList.toggle('on', !!t); if (t) stop.textContent = t; else setTimeout(function () { if (!stop.classList.contains('on')) stop.textContent = ''; }, 350); };
    does.line = function (b) { halt(''); if (el.classList.contains('is-done')) return; open(+b.dataset.i); say('open'); };
    does.yes = function () {
      ok[cur] = 1; var n = left(); halt('');
      if (n < 0) { open(-1); say('ready'); return $('.cfgw__m').focus({ preventScroll: true }); }
      var c = ok.filter(Boolean).length;
      $('.why__now [data-k="next"]').textContent = ['One', 'Two', 'Three'][c - 1] + ' down. ' + (c > 2 ? 'Last one.' : 'The next one is already open.');
      open(n); say('next');
    };
    does.no = function () { ok[cur] = 0; draw(); say('reject'); };
    does.cancel = function () { run++; ok = [0, 0, 0, 0]; halt(''); open(-1); done(false); say('start'); $('.cfgw__m').textContent = 'Finish & Merge'; draw(); };
    does.merge = function (b) {
      if (el.classList.contains('is-done')) return does.cancel();
      if (left() >= 0) { open(-1); halt('Please approve all inline changes before merging.'); say('stop'); return draw(); }
      say('done'); done(); b.textContent = 'Start over';
    };
  }

  /* Instagram: said out loud, checked, then posted */
  if (el.dataset.try === 'say') {
    // the next button takes the focus by itself, so it must be told whether a hand or a key pressed the last one
    el.addEventListener('pointerdown', function () { el.classList.add('by-hand'); });
    addEventListener('keydown', function () { el.classList.remove('by-hand'); });
    var chat = $('.vox__c'), hey = $('[data-do="hey"]'), two = $('.vox__b div'), again = $('.try__b');
    var bub = function (t, me) { var p = document.createElement('p'); p.className = me ? 'me' : 'it'; p.textContent = t; chat.appendChild(p); return p; };
    var think = function (t, ms, fn) { var d = document.createElement('p'); d.className = 'it is-dots'; d.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(d); wait(ms, function () { d.remove(); bub(t); fn(); }); };
    does.hey = function () {
      hey.hidden = true; el.classList.add('is-heard'); say('hear');
      var t = 'Hey Meta, take a video and post it to my story with a sticker.', p = bub(t, 1), w = t.split(' ');
      p.innerHTML = w.map(function (x, i) { return '<span style="--i:' + i + '">' + x + '</span>'; }).join(' ');
      wait(1500, function () { el.classList.remove('is-heard'); think('Got it. I will post a video to your story and will add a sticker with weather and location. Is that right?', 1100, function () { two.hidden = false; say('ask'); two.firstElementChild.focus({ preventScroll: true }); }); });
    };
    does.no = function () { say('no'); };
    does.yes = function () {
      two.hidden = true; bub('Yes', 1); say('yes');
      wait(500, function () { think('Ok, I posted the video to your story with a sticker that has your weather and location.', 1200, function () { wait(1300, function () { el.classList.add('is-posted'); $('.vox__s').setAttribute('aria-hidden', 'false'); say('done'); done(); again.hidden = false; }); }); });
    };
    does.again = function () { run++; chat.textContent = ''; el.classList.remove('is-posted', 'is-heard'); $('.vox__s').setAttribute('aria-hidden', 'true'); done(false); hey.hidden = false; two.hidden = true; again.hidden = true; say('start'); hey.focus({ preventScroll: true }); lift(1); };
  }

  /* Nike: one answer, a different app */
  if (el.dataset.try === 'run') {
    var lev = -1, opt = all('[role="radio"]'), more = $('.try__b'), cont = $('[data-do="go"]');
    var choose = function (i, f) {
      lev = i;
      opt.forEach(function (b, n) { b.setAttribute('aria-checked', n === i); b.tabIndex = n === Math.max(0, i) ? 0 : -1; b.toggleAttribute('data-next', i < 0 && n < 3); });
      cont.toggleAttribute('data-next', i >= 0 && i < 3); el.classList.toggle('has-level', i >= 0); el.classList.toggle('has-runner', i >= 0 && i < 3);
      all('.nkw__p img').forEach(function (p, n) { p.classList.toggle('on', n === i); });
      if (f) opt[i].focus({ preventScroll: true });
    };
    does.level = function (b) { choose(+b.dataset.i); say(lev === 3 ? 'hurt' : 'chosen'); };
    does.go = function () {
      if (lev < 0) return say('start');
      if (lev === 3) return say('hurt');
      var k = ['first', 'recover', 'race'][lev];
      more.hidden = false; show(k, 'side'); say(k); done(k !== 'race');
    };
    does.plan = function () { show('plan', 'side'); say('plan'); done(); };
    does.run = function () { show('run', 'side'); say('run'); done(false); };
    does.again = function () { show('ask', 'back'); more.hidden = true; choose(-1); say('start'); done(false); opt[0].focus({ preventScroll: true }); lift(1); };
    $('[role="radiogroup"]').addEventListener('keydown', function (e) {
      var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault(); choose((Math.max(0, lev) + d + 4) % 4, 1); say(lev === 3 ? 'hurt' : 'chosen');
    });
    choose(-1);
  }
  el.dataset.at = 'start';
})();
