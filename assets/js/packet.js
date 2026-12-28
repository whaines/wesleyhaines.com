// wesleyhaines.com/packet: the sheets fan out, and the documents lie down one on another, signed and stamped as they land
(function () {
  var fan = document.querySelector('.fan'),
    docs = [].slice.call(document.querySelectorAll('.pdoc')),
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fan) return;
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      fan.classList.add('is-out');
      setTimeout(function () {
        fan.classList.add('is-set');
      }, calm ? 0 : 1700);
    });
  });

  // each one stops under the bar, or, when it is taller than the screen, once its last line has been seen
  function size() {
    var H = innerHeight;
    docs.forEach(function (d, i) {
      d.style.setProperty('--top', Math.min(H < 560 ? 70 : 92 + i * 7, H - (H < 560 ? 80 : 118) - d.offsetHeight) + 'px');
    });
    lay();
  }
  var asked = 0;
  function lay() {
    asked = 0;
    if (calm) return;
    docs.forEach(function (d, i) {
      var n = docs[i + 1];
      if (!n) return;
      // how much of this one the next has covered
      var a = d.getBoundingClientRect(),
        k = Math.max(0, Math.min(1, 1 - (n.getBoundingClientRect().top - a.top) / Math.max(1, d.offsetHeight)));
      d.style.transform = k > 0.001 ? 'scale(' + (1 - k * 0.045).toFixed(4) + ')' : '';
    });
  }
  addEventListener(
    'scroll',
    function () {
      asked = asked || requestAnimationFrame(lay);
    },
    { passive: true },
  );
  addEventListener('resize', size);
  size();
  if (document.fonts) document.fonts.ready.then(size);

  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-signed');
        io.unobserve(e.target);
      });
    },
    { threshold: 0.45, rootMargin: '0px 0px -10% 0px' },
  );
  docs.forEach(function (d) {
    io.observe(d);
  });

  var copy = document.querySelector('[data-copy]');
  if (!copy || !navigator.clipboard) {
    if (copy) copy.hidden = true;
    return;
  }
  var said = copy.textContent,
    back = 0;
  copy.addEventListener('click', function () {
    navigator.clipboard.writeText('https://www.wesleyhaines.com/packet').then(
      function () {
        copy.textContent = 'Link copied';
        clearTimeout(back);
        back = setTimeout(function () {
          copy.textContent = said;
        }, 2200);
      },
      function () {},
    );
  });
})();
