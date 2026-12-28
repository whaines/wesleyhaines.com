// wesleyhaines.com: Explain My Answer, to use. The exercise, the wrong answer and the steps are the design's own: answer, ask why, answer again.
(function () {
  var el = document.querySelector('[data-why]');
  if (!el) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)'),
    $ = function (s) {
      return el.querySelector(s);
    },
    all = function (s) {
      return [].slice.call(el.querySelectorAll(s));
    },
    RIGHT = ['la', 'lui'],
    slots = all('.lsn__slot'),
    homes = all('.lsn__bank span'),
    tiles = all('.lsn__tile'),
    check = $('[data-check]'),
    res = $('.lsn__up--res'),
    duo = $('.lsn__up--duo'),
    chat = $('.lsn__chat'),
    asked = false,
    run = 0;
  // Duo's words. Voir takes its object directly, sourire takes it with "à".
  var WHY = [
    'Both words mean “her” here. The verb decides which one you need.',
    '<b lang="fr">Voir</b> goes straight to the person: you see her. So it’s <b lang="fr">la</b>.',
    '<b lang="fr">Sourire</b> needs “to”: you smile <em>at</em> her, <span lang="fr">à elle</span>. So it’s <b lang="fr">lui</b>.',
    '<span lang="fr">voir quelqu’un</span><b lang="fr">la</b><span lang="fr">sourire à quelqu’un</span><b lang="fr">lui</b>',
  ];
  function say(k) {
    all('.why__now p').forEach(function (p) {
      p.classList.toggle('on', p.dataset.k === k);
    });
    $('[data-live]').textContent = $('.why__now p.on').textContent;
  }
  function move(t, to) {
    var a = t.getBoundingClientRect(),
      had = document.activeElement === t;
    to.appendChild(t);
    if (had) t.focus({ preventScroll: true });
    var b = t.getBoundingClientRect();
    if (!calm.matches && t.animate) t.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.22,1,.36,1)' });
    check.disabled = slots.some(function (s) {
      return !s.firstChild;
    });
  }
  function home(t) {
    move(t, homes[tiles.indexOf(t)]);
  }
  // on a phone, the whole exercise comes into view with the first word
  function lift() {
    var d = $('.dev').getBoundingClientRect().bottom + 14 - (innerHeight - 84);
    if (d > 4 && innerWidth < 768) scrollTo({ top: scrollY + d, behavior: calm.matches ? 'instant' : 'smooth' });
  }
  tiles.forEach(function (t) {
    t.addEventListener('click', function () {
      if (el.classList.contains('is-checked')) return;
      lift();
      if (t.parentNode.classList.contains('lsn__slot')) return home(t);
      var s = slots.filter(function (x) {
        return !x.firstChild;
      })[0];
      if (s) move(t, s);
    });
  });
  function up(p, on) {
    p.classList.toggle('on', on);
    p.inert = !on;
  }
  function busy(on) {
    $('.lsn__in').inert = on;
  }
  check.addEventListener('click', function () {
    var ok = slots.every(function (s, i) {
      return s.firstChild.textContent === RIGHT[i];
    });
    el.classList.add('is-checked', ok ? 'is-right' : 'is-wrong');
    $('.lsn__up--res h4').textContent = ok ? 'Nice!' : 'Correct answer';
    $('.lsn__go').textContent = ok ? 'Play again' : 'Continue';
    busy(true);
    up(res, true);
    say(ok ? (asked ? 'done' : 'first') : 'wrong');
    if (ok && asked) el.classList.add('is-done');
    $('.lsn__why').focus({ preventScroll: true });
  });
  function again() {
    run++;
    up(res, false);
    up(duo, false);
    busy(false);
    el.classList.remove('is-checked', 'is-right', 'is-wrong');
    tiles.forEach(home);
    tiles[0].focus({ preventScroll: true });
  }
  $('.lsn__go').addEventListener('click', function () {
    if (el.classList.contains('is-right')) {
      asked = false;
      again();
      el.classList.remove('is-done');
      return say('start');
    }
    // going on without asking is what the lesson used to be
    res.classList.remove('is-nudged');
    void res.offsetWidth;
    res.classList.add('is-nudged');
    say('nudge');
  });
  $('.lsn__why').addEventListener('click', function () {
    var me = ++run,
      right = el.classList.contains('is-right');
    asked = true;
    say('asked');
    chat.textContent = '';
    duo.classList.remove('is-said');
    $('[data-again]').textContent = right ? 'Got it' : 'Try it again';
    up(res, false);
    up(duo, true);
    duo.focus({ preventScroll: true });
    (function next(i) {
      if (me !== run) return;
      if (i === WHY.length) {
        duo.classList.add('is-said');
        say(right ? 'done' : 'told');
        if (right) el.classList.add('is-done');
        return $('[data-again]').focus({ preventScroll: true });
      }
      var d = document.createElement('div');
      d.className = 'lsn__dots';
      d.innerHTML = '<i></i><i></i><i></i>';
      chat.appendChild(d);
      setTimeout(
        function () {
          if (me !== run) return;
          var p = document.createElement('p');
          p.innerHTML = WHY[i];
          if (i === WHY.length - 1) p.className = 'lsn__rule';
          d.replaceWith(p);
          setTimeout(next, calm.matches ? 0 : 420, i + 1);
        },
        calm.matches ? 0 : 780,
      );
    })(0);
  });
  $('[data-again]').addEventListener('click', function () {
    var right = el.classList.contains('is-right');
    again();
    if (right) {
      asked = false;
      el.classList.remove('is-done');
      say('start');
    }
  });
})();
