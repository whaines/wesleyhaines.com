// wesleyhaines.com: the second hands-on scene on Nike (run the first Guided Run) and Spotify (rearrange Home).
(function () {
  var el = document.querySelector('[data-play]');
  if (!el) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)'),
    $ = function (s, r) { return (r || el).querySelector(s); },
    all = function (s, r) { return [].slice.call((r || el).querySelectorAll(s)); },
    live = $('[data-live]'), big = $('.why__end strong'), sum = big.textContent;
  function say(k) {
    if (el.dataset.at === k) return;
    el.dataset.at = k;
    all('.why__now p').forEach(function (p) { p.classList.toggle('on', p.dataset.k === k); });
    live.textContent = $('.why__now p.on').textContent;
  }
  function done(on) {
    if (on === el.classList.contains('is-done')) return;
    el.classList.toggle('is-done', on);
    if (!on) return;
    live.textContent += ' ' + sum + ' ' + $('.why__end p').textContent;
    if (innerWidth < 768) setTimeout(function () { // on a phone the result stands under the device: bring it out from behind the menu
      var d = big.getBoundingClientRect().bottom + 24 - (innerHeight - 96), up = el.dataset.play === 'shelves';
      if (up) d = big.getBoundingClientRect().top - 92; // rearranged Home stands under its result
      if (up ? Math.abs(d) > 8 : d > 0) scrollBy({ top: d, behavior: calm.matches ? 'instant' : 'smooth' });
    }, 700);
  }

  /* ---------- Nike: hold Start to run 3.12 miles, let go to rest ---------- */
  function run() {
    var MI = 3.12, wt = $('.wt'), lines = all('.rn__h, .rn__l'), l = $('.rn__l'), sm = $('.wt__p'), dot = $('.rn__d'), n = $('.rn__n b'), wn = $('.wt__n'), ks = $('.rn__k'),
      L = l.getTotalLength(), SL = sm.getTotalLength(), at = 0, v = 0, on = false, held = false, down = 0, raf = 0, was = 0, beat = 0, marks = [];
    [1, 2, 3].forEach(function (m) {
      var p = l.getPointAtLength((m / MI) * L), g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.innerHTML = '<circle r="14"/><g><rect x="-21" y="-11" width="42" height="22" rx="11"/><text y="4.200" text-anchor="middle">' + m + ' mi</text></g>';
      g.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
      ks.appendChild(g);
      marks.push(g);
    });
    lines.forEach(function (e) { e.style.strokeDasharray = L + ' ' + L; });
    sm.style.strokeDasharray = SL + ' ' + SL;
    function draw() {
      var p = l.getPointAtLength(at * L), t = (at * MI).toFixed(2);
      lines.forEach(function (e) { e.style.strokeDashoffset = L * (1 - at); });
      sm.style.strokeDashoffset = SL * (1 - at);
      dot.setAttribute('transform', 'translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ') scale(' + (1 + Math.sin(beat) * 0.11 * v).toFixed(3) + ')');
      if (n.textContent !== t) n.textContent = wn.textContent = t;
      marks.forEach(function (g, i) { g.classList.toggle('on', at * MI >= i + 1); });
    }
    function name() { wt.setAttribute('aria-label', el.classList.contains('is-done') ? 'Run it again' : on ? 'Pause the run' : at ? 'Keep running' : 'Start the run'); }
    function go(x) {
      on = x;
      el.classList.toggle('is-off', at > 0 || x);
      el.classList.toggle('is-going', x);
      if (!x && at > 0 && at < 1) say('rest');
      name();
      if (!raf) { was = 0; raf = requestAnimationFrame(step); }
    }
    function step(t) {
      var dt = was ? Math.min(0.05, (t - was) / 1000) : 0;
      was = t;
      v += ((on ? 1 : 0) - v) * (1 - Math.exp(-dt * (on ? 4 : 3)));
      beat += dt * 17;
      at = Math.min(1, at + (v * dt) / 9);
      if (on) { var m = at * MI; if (m > 0.02) say(m >= 3 ? 'three' : m >= 2 ? 'two' : m >= 1 ? 'one' : 'go'); }
      if (at >= 1) { on = held = false; v = 0; el.classList.remove('is-going'); say('done'); done(true); name(); }
      draw();
      raf = at < 1 && (on || v > 0.004) ? requestAnimationFrame(step) : 0;
    }
    function reset() { at = v = 0; done(false); el.classList.remove('is-off'); say('start'); draw(); name(); }
    function press() {
      if (at >= 1) { reset(); return false; }
      if (calm.matches) { at = 1; el.classList.add('is-off'); draw(); say('done'); done(true); name(); return false; }
      return true;
    }
    // held, it runs for as long as it's held; pressed once, it runs by itself until it's pressed again
    function start() { if (!press()) return; down = performance.now(); held = !on; go(!on); }
    function stop() { if (!down) return; var long = performance.now() - down > 380; down = 0; if (held && long && on) go(false); held = false; }
    wt.addEventListener('pointerdown', function (e) { if (e.button) return; try { wt.setPointerCapture(e.pointerId); } catch (x) {} start(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { wt.addEventListener(k, stop); });
    wt.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    wt.addEventListener('keydown', function (e) { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) start(); });
    wt.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } });
    wt.addEventListener('blur', stop);
    wt.addEventListener('click', function (e) { if (e.detail === 0 && !e.pointerType) { start(); down = 0; held = false; } }); // a screen reader's own press
    new IntersectionObserver(function (x) { if (!x[0].isIntersecting && on) go(false); }).observe(el);
    draw();
  }

  /* ---------- Spotify: reorder the shelves, and Home follows ---------- */
  function shelves() {
    var ol = $('.hp__l ol'), rows = all('li', ol), first = rows.map(key), hm = $('.hm'), pics = {}, again = $('[data-do=again]'), cur = null;
    function key(li) { return li.dataset.k; }
    all('img', hm).forEach(function (i) { pics[i.dataset.k] = { el: i, r: +i.getAttribute('height') / 465 }; });
    function list() { return [].slice.call(ol.children); }
    // each shelf stands under the one above it, in widths of the phone's screen
    function home() {
      var y = 0.200;
      list().forEach(function (li) { var p = pics[key(li)]; p.el.style.setProperty('--y', y.toFixed(4)); y += p.r + 0.044; });
    }
    function mark() {
      list().forEach(function (li, i) {
        var d = first.indexOf(key(li)) - i, c = $('.hp__c', li), g = $('.hp__g', li);
        $('.hp__p', li).textContent = i + 1;
        c.textContent = d ? (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) : '';
        li.classList.toggle('is-moved', d > 0);
        g.setAttribute('aria-label', g.getAttribute('aria-label').replace(/now \d/, 'now ' + (i + 1)));
        $('.hp__u', li).disabled = !i;
      });
    }
    // the shelf being held, or pointed at, stands out on the phone
    function hold(li) {
      hm.classList.toggle('is-held', !!li);
      Object.keys(pics).forEach(function (k) { pics[k].el.classList.toggle('is-it', !!li && k === key(li)); });
    }
    function told() {
      el.classList.add('is-touched');
      var o = list().map(key), same = o.join() === first.join(), win = o[0] === 'shortcuts' && o[1] === 'promo';
      again.hidden = same;
      if (win) { hold(null); say('done'); done(true); return; }
      done(false);
      if (same) say('start');
      else if (o[0] === 'shortcuts') say('top');
      else say(el.dataset.at === 'start' ? 'moved' : 'next');
    }
    // change the order, then let every row travel from where it was
    function move(fn, skip) {
      var L = list(), a = L.map(function (r) { return r.offsetTop; });
      fn();
      mark();
      home();
      if (calm.matches) return;
      L.forEach(function (r, i) {
        var d = a[i] - r.offsetTop;
        if (!d || r === skip) return;
        r.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });
      });
    }
    function shift(li, by) {
      var L = list(), j = L.indexOf(li) + by;
      if (j < 0 || j >= L.length) return;
      var f = document.activeElement;
      move(function () { ol.insertBefore(li, by < 0 ? L[j] : L[j].nextSibling); });
      if (f && li.contains(f)) (f.disabled ? $('.hp__g', li) : f).focus({ preventScroll: true });
      told();
    }
    rows.forEach(function (li) {
      var g = $('.hp__g', li);
      $('.hp__u', li).addEventListener('click', function () { shift(li, -1); });
      g.addEventListener('keydown', function (e) {
        var by = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        if (by) { e.preventDefault(); shift(li, by); }
      });
      li.addEventListener('pointerdown', function (e) {
        if (e.button || cur || e.target.closest('.hp__u') || (e.pointerType !== 'mouse' && !e.target.closest('.hp__g'))) return;
        cur = { li: li, y: e.clientY, top: li.offsetTop, id: e.pointerId, moved: false };
        try { li.setPointerCapture(e.pointerId); } catch (x) {}
      });
      li.addEventListener('pointermove', function (e) {
        if (!cur || cur.li !== li || e.pointerId !== cur.id) return;
        var d = e.clientY - cur.y;
        if (!cur.moved && Math.abs(d) < 4) return;
        if (!cur.moved) { cur.moved = true; hold(li); li.classList.add('is-up'); el.classList.add('is-moving'); }
        var L = list(), i = L.indexOf(li), h = li.offsetHeight, y = Math.max(-10, Math.min(ol.clientHeight - h + 10, cur.top + d)), j = i;
        while (j > 0 && y < L[j - 1].offsetTop + h / 2 && y < L[j].offsetTop) j--;
        while (j < L.length - 1 && y > L[j + 1].offsetTop - h / 2 && y > L[j].offsetTop) j++;
        if (j !== i) move(function () { ol.insertBefore(li, j < i ? L[j] : L[j].nextSibling); }, li);
        li.style.transform = 'translateY(' + (y - li.offsetTop) + 'px) scale(1.02)';
      });
      ['pointerup', 'pointercancel'].forEach(function (k) {
        li.addEventListener(k, function (e) {
          if (!cur || cur.li !== li) return;
          var m = cur.moved, from = li.style.transform;
          cur = null;
          if (e.pointerType !== 'mouse') hold(null);
          if (!m) return;
          li.classList.remove('is-up');
          el.classList.remove('is-moving');
          li.style.transform = '';
          if (!calm.matches) li.animate([{ transform: from }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
          told();
        });
      });
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !cur && !el.classList.contains('is-done')) hold(li); });
      li.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !cur) hold(null); });
      li.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
    again.addEventListener('click', function () {
      move(function () { first.forEach(function (k) { ol.appendChild(rows.find(function (r) { return key(r) === k; })); }); });
      told();
      $('.hp__g', ol).focus({ preventScroll: true });
    });
    mark();
    home();
  }
  if (el.dataset.play === 'run') run(); else shelves();
})();
