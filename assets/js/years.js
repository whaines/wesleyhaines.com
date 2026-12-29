// wesleyhaines.com: About's years on one line. The line draws itself through every job as it comes into view, and then follows the pointer.
// Where the screen has room, the section holds still and the reader's own scroll carries it through the years, job by job.
(function () {
  var el = document.querySelector('[data-years]');
  if (!el) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    wide = matchMedia('(min-width: 1100px)'),
    box = el.querySelector('.years__b'),
    head = el.querySelector('.section-head'),
    line = el.querySelector('.years__line'),
    at = el.querySelector('.years__at'),
    all = function (s) {
      return [].slice.call(el.querySelectorAll(s));
    },
    num = function (e, k) {
      return +e.style.getPropertyValue(k);
    },
    jobs = all('.years__l li'),
    towns = all('.years__c li'),
    pics = all('.years__p'),
    cols = all('.years__n span'),
    SPAN = 14,
    REST = 12.55, // where it comes to rest: the latest job
    t = calm ? REST : 0,
    to = t,
    far = t, // how much of the line has been drawn
    on = null,
    play = 0,
    run = 0,
    last = 0,
    W = 0,
    held = false,
    shown = 0, // held, the year turns over in its own time, so it never rests between two figures
    HOLD = matchMedia('(min-width: 1100px) and (min-height: 600px), (max-width: 1099px) and (min-height: 540px) and (orientation: portrait)'),
    span = function (i) {
      return i < jobs.length - 1 ? num(jobs[i + 1], '--a') : REST;
    };
  function cl(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // how far through the hold > which year: half by the calendar, half job by job, so a one-year job gets its moment too
  function year(f) {
    var k = Math.min(jobs.length - 1, Math.floor(f * jobs.length)),
      a = num(jobs[k], '--a');
    return 0.5 * f * REST + 0.5 * (a + (span(k) - a) * (f * jobs.length - k));
  }
  function path() {
    var b = box.getBoundingClientRect().top,
      e = el.getBoundingClientRect(),
      len = el.offsetHeight - el.firstElementChild.offsetHeight, // how long it holds
      off = parseFloat(getComputedStyle(el).getPropertyValue('--hh')) || 0;
    return { len: len, gone: -e.top - off, b: b };
  }
  function scrolled() {
    var p = path(),
      f = cl((p.gone + innerHeight * 0.12) / (p.len * 0.9 + innerHeight * 0.12));
    to = year(f);
    if (f >= 1) far = Math.max(far, REST - 0.04);
    kick();
  }
  function hold() {
    held = !calm && HOLD.matches;
    el.classList.toggle('is-held', held);
    el.style.setProperty('--hh', held && !wide.matches ? head.offsetHeight + 28 + 'px' : '0px');
    if (held) play = 0;
  }
  function draw() {
    line.style.setProperty('--p', (far / SPAN).toFixed(4));
    jobs.forEach(function (j) {
      if (far >= num(j, '--a') + 0.12) j.classList.add('is-in');
    });
    if (!wide.matches && !held) return;
    at.style.transform = 'translate3d(' + ((t / SPAN) * W).toFixed(1) + 'px,0,0)';
    // whose years these are: the latest to have begun
    var k = 0;
    jobs.forEach(function (j, i) {
      if (t >= num(j, '--a')) k = i;
    });
    if (k !== on) {
      on = k;
      jobs.forEach(function (j, i) {
        j.classList.toggle('is-on', i === k);
      });
      pics.forEach(function (p, i) {
        p.classList.toggle('is-on', i === k);
      });
      // the year stands on the side with more room: far to it for a picture in the middle
      el.classList.toggle('is-late', num(pics[k], '--m') > SPAN / 2 + 0.5);
      el.classList.toggle('is-mid', Math.abs(num(pics[k], '--m') - SPAN / 2) <= 0.5);
      el.style.setProperty('--now', jobs[k].style.getPropertyValue('--k'));
    }
    towns.forEach(function (c) {
      var a = num(c, '--a');
      c.classList.toggle('is-on', t >= a && t < a + num(c, '--n'));
    });
    // the year rolls over like a counter
    var v = held ? 13 + shown : 13 + Math.min(12, Math.floor(t)) + (t >= 12 ? 0 : Math.pow(cl(((t % 1) - 0.62) / 0.38), 2) * (3 - 2 * cl(((t % 1) - 0.62) / 0.38))),
      ones = v % 10,
      tens = Math.floor(v / 10) + Math.max(0, ones - 9);
    cols[0].style.transform = 'translate3d(0,' + (-(tens - 1) * 0.84).toFixed(4) + 'em,0)';
    cols[1].style.transform = 'translate3d(0,' + (-ones * 0.84).toFixed(4) + 'em,0)';
  }
  function frame(now) {
    run = 0;
    var dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (play) {
      play = Math.min(1, play + dt / 5.2);
      var e = play < 0.5 ? 2 * play * play : 1 - Math.pow(-2 * play + 2, 2) / 2;
      to = t = (0.35 * e + 0.65 * play) * REST;
      if (play === 1) play = 0;
    } else t += (to - t) * (1 - Math.exp(-dt * 9));
    if (held) {
      var y = Math.min(12, Math.floor(t + 0.02));
      shown += (y - shown) * (1 - Math.exp(-dt * 8));
      if (Math.abs(y - shown) < 0.004) shown = y;
      else kick();
    }
    far = Math.max(far, t);
    if (!play && far >= REST - 0.05) far += (SPAN - far) * (1 - Math.exp(-dt * 3)); // and on, into what comes next
    draw();
    if (play || Math.abs(to - t) > 0.002 || (far > REST - 0.1 && far < SPAN - 0.02)) kick();
    else last = 0;
  }
  function kick() {
    if (!run) run = requestAnimationFrame(frame);
  }
  function size() {
    hold();
    W = line.offsetWidth;
    on = null;
    if (held) {
      scrolled();
      if (path().gone > -innerHeight) {
        t = to;
        shown = Math.min(12, Math.floor(t));
      }
    }
    draw();
  }
  // down the screen, the line is drawn by the scroll
  function down() {
    if (held) return scrolled();
    if (wide.matches || calm) return;
    var r = box.getBoundingClientRect();
    far = Math.max(far, cl((innerHeight * 0.78 - r.top) / r.height) * SPAN);
    draw();
  }
  if (calm) far = SPAN;
  size();
  addEventListener('resize', size);
  wide.addEventListener('change', function () {
    if (!HOLD.matches) {
      far = SPAN;
      t = to = REST;
    }
    size();
  });
  if (calm) return;
  addEventListener('scroll', down, { passive: true });
  down();
  new IntersectionObserver(
    function (es, o) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      if (!wide.matches || held) return;
      play = 0.001;
      kick();
    },
    { threshold: 0.6 },
  ).observe(box);
  function point(e) {
    if (!wide.matches || e.pointerType === 'touch') return;
    if (held && !e.target.closest('.years__l, .years__line, .years__c')) return e.type === 'pointermove' && scrolled();
    var r = line.getBoundingClientRect();
    if (play && far < 1) return;
    if (play) far = Math.max(far, REST);
    play = 0;
    to = Math.max(0, Math.min(held ? Math.min(far, REST + 0.4) : REST + 0.4, ((e.clientX - r.left) / r.width) * SPAN));
    kick();
  }
  box.addEventListener('pointermove', point, { passive: true });
  box.addEventListener('pointerleave', function () {
    if (held) return scrolled();
    if (!wide.matches || play) return;
    to = REST;
    kick();
  });
  jobs.forEach(function (j) {
    j.addEventListener('focusin', function (e) {
      if (held && e.target.matches(':focus-visible')) {
        // the page goes to where that job is on
        for (var f = 0; f < 1 && year(f) < num(j, '--a') + 0.3; ) f += 0.005;
        var p = path();
        return scrollTo({ top: scrollY - p.gone - innerHeight * 0.12 + f * (p.len * 0.9 + innerHeight * 0.12), behavior: 'instant' });
      }
      if (!wide.matches || !e.target.matches(':focus-visible')) return;
      play = 0;
      far = Math.max(far, REST);
      to = num(j, '--a') + Math.min(0.55, num(j, '--n') / 2);
      kick();
    });
  });
  // the pictures wait until the line is near
  new IntersectionObserver(
    function (es, o) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      pics.forEach(function (p) {
        p.loading = 'eager';
      });
    },
    { rootMargin: '100% 0px' },
  ).observe(box);
})();
