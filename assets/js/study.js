// wesleyhaines.com: the case studies on the Duolingo, Spotify, Instagram and Nike pages.
// One loop. Scroll sets a target, every scene eases to it, and only transforms, opacity and clips move.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)'),
    root = document.documentElement,
    A = [].slice;
  var $ = function (s, r) {
      return A.call((r || document).querySelectorAll(s));
    },
    cl = function (v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    };
  var ease = function (t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  // rests on each step and moves in between
  var hold = function (p, n) {
    var x = p * n - 0.5,
      i = Math.max(0, Math.min(n - 1, Math.floor(x)));
    if (x <= 0) return 0;
    if (i >= n - 1) return n - 1;
    return i + ease(cl((x - i - 0.2) / 0.6));
  };
  var S = $('[data-s]').map(function (el) {
      return { el: el, t: el.dataset.s, n: +el.dataset.n || 0, p: null, on: false };
    }),
    bg = document.querySelector('.bg');
  // pointer and lamps
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches && !calm.matches,
    M = { x: 0, y: 0, tx: 0, ty: 0 },
    cv = bg && bg.querySelector('canvas'),
    lit = null,
    back = document.querySelector('.sitenav__back'),
    nav = document.querySelector('.sitenav'),
    end = document.querySelector('.next');
  var cx = cv && cv.getContext('2d', { alpha: false }),
    pal = null,
    noise = null,
    seen = '';
  var turn = 0, // how far the light has gone over to the next project's
    bare = matchMedia('(hover: none)').matches,
    tint = '',
    // how a lamp falls off: how far out, how much of its second color, how strong
    FALL = [[0, 0, 1], [0.13, 0.18, 0.84], [0.27, 0.42, 0.61], [0.42, 0.72, 0.39], [0.58, 1, 0.2], [0.76, 1, 0.07], [0.9, 1, 0.014], [1, 1, 0]];
  function rgb(c) {
    var n = c.trim().slice(1);
    if (n.length < 5) n = n.replace(/./g, '$&$&');
    return [0, 2, 4].map(function (i) {
      return parseInt(n.substr(i, 2), 16);
    });
  }
  function paint() {
    if (!cx || !lit) return;
    if (!pal) {
      var cs = getComputedStyle(document.body),
        g = function (k, f) {
          var x = cs.getPropertyValue(k).trim();
          return x ? rgb(x) : f;
        };
      pal = { base: cs.getPropertyValue('--base').trim(), lo: +cs.getPropertyValue('--lo'), a: [g('--b1'), g('--b2')] };
      pal.b = [g('--b3', pal.a[0]), g('--b4', pal.a[1])];
      if (end) {
        cs = getComputedStyle(end); // the next project's light, for the sentence that carries over to it
        pal.next = { lo: +cs.getPropertyValue('--lo'), a: [g('--b1', pal.a[0]), g('--b2', pal.a[1])] };
        pal.next.b = [g('--b3', pal.next.a[0]), g('--b4', pal.next.a[1])];
      }
    }
    var to = turn > 0 && pal.next,
      lo = to ? mix(pal.lo, to.lo, turn) : pal.lo,
      hue = function (k, i) {
        return to
          ? pal[k][i].map(function (c, q) {
              return mix(c, to[k][i][q], turn);
            })
          : pal[k][i];
      };
    var W = Math.round(innerWidth / 2.6),
      H = Math.round(innerHeight / 2.6);
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    var R = Math.max(W, H) * 0.68;
    cx.globalAlpha = 1;
    cx.fillStyle = pal.base;
    cx.fillRect(0, 0, W, H);
    for (var i = 0; i < 2; i++) {
      var k = i * 3,
        x = ((lit[k] + M.x * (i ? -3 : 4)) / 100) * W,
        y = ((lit[k + 1] + M.y * (i ? -3 : 4)) / 100) * H,
        o = lo * lit[k + 2],
        A = hue('a', i),
        B = hue('b', i),
        g = cx.createRadialGradient(x, y, 0, x, y, R),
        st = function (p, m, al) {
          g.addColorStop(
            p,
            'rgba(' +
              A.map(function (c, q) {
                return Math.round(c + (B[q] - c) * m);
              }).join() +
              ',' +
              (al * o).toFixed(4) +
              ')',
          );
        };
      FALL.forEach(function (f) {
        st(f[0], f[1], f[2]);
      });
      cx.fillStyle = g;
      cx.fillRect(0, 0, W, H);
    }
    if (noise) {
      cx.globalAlpha = 0.13;
      cx.fillStyle = noise;
      cx.fillRect(0, 0, W, H);
    }
    if (bare) edge(W, R, lo, hue);
  }
  // On a phone the browser's bars are see-through, and what shows behind the clock is the page's own color: the light's, at the top of the window
  function edge(W, R, lo, hue) {
    var c = rgb(pal.base);
    for (var i = 0; i < 2; i++) {
      var k = i * 3,
        d = Math.hypot(((lit[k] + M.x * (i ? -3 : 4)) / 100 - 0.5) * W, ((lit[k + 1] + M.y * (i ? -3 : 4)) / 100) * cv.height) / R,
        j = 1;
      if (d >= 1) continue;
      while (FALL[j][0] < d) j++;
      var a = FALL[j - 1],
        b = FALL[j],
        u = (d - a[0]) / (b[0] - a[0]),
        m = mix(a[1], b[1], u),
        o = mix(a[2], b[2], u) * lo * lit[k + 2],
        A = hue('a', i),
        B = hue('b', i);
      c = c.map(function (v, q) {
        return mix(v, mix(A[q], B[q], m), Math.min(1, o));
      });
    }
    c = 'rgb(' + c.map(Math.round).join() + ')';
    if (c !== tint) root.style.backgroundColor = tint = c; // not the body: that would lie over the light
  }
  if (cx) {
    var gi = new Image();
    gi.onload = function () {
      noise = cx.createPattern(gi, 'repeat');
      paint();
    };
    gi.src = 'assets/img/study/grain.webp';
    new MutationObserver(function () {
      pal = null;
      paint();
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
  var mix = function (a, b, t) {
    return a + (b - a) * t;
  };
  // where each scene keeps its two lamps: x, y (in screen %), strength
  function light(s) {
    var p = s.p || 0,
      v = s.el.dataset.v,
      t = s.t;
    if (t === 'cover') return [80, mix(24, 0, p), 1, mix(56, 70, p), 112, 0.95];
    if (t === 'say') return [mix(8, 30, p), mix(132, 104, p), mix(0.45, 1.15, p), mix(96, 74, p), mix(140, 108, p), mix(0.35, 1.1, p)];
    if (t === 'person') return [84, 34, mix(0.6, 1, p), 96, 104, 1];
    if (t === 'ask') return [6, -6, 0.75, 96, 108, 0.95];
    if (t === 'stage' || t === 'insights') {
      var X = v === 'l' ? 74 : v === 'r' ? 28 : 50;
      if (t === 'stage') {
        var u = 1 - ease(cl(s.y || 0));
        if (u > 0.01) return [mix(X - 16, 34, u), mix(20, 96, u), mix(0.95, 1.15, u), mix(X + 18, 72, u), mix(88, 104, u), mix(0.9, 1.1, u)];
      }
      return [X - 16, mix(20, 46, p), 0.95, X + 18, mix(88, 58, p), 0.9];
    }
    if (t === 'reframe') return [mix(-10, 34, p), 112, mix(0.3, 1.2, p), mix(120, 78, p), mix(110, 86, p), mix(0.3, 1.1, p)];
    if (t === 'path') return [78, 40, 0.85, 92, 84, 0.95];
    if (t === 'journey') return [mix(40, 84, p), 30, 0.9, mix(70, 96, p), 96, 0.95];
    if (t === 'float') return [mix(20, 34, p), 30, 0.9, mix(92, 76, p), 90, 1];
    if (t === 'carry') return [mix(12, 78, p), mix(104, 26, p), 1.05, mix(88, 34, p), mix(20, 108, p), 1];
    if (t === 'credits') return [14, 112, 0.8, 80, 122, 0.8];
    return [24, 4, 0.75, 82, 96, 0.9];
  }

  S.forEach(function (s) {
    var e = s.el;
    if (s.n) e.style.setProperty('--n', s.n);
    s.words = $('.w', e);
    s.btn = $('[data-go]', e);
    s.caps = $('.caps p', e);
    s.li = $('.nums li', e);
    s.cut = $('.cut', e);
    s.roll = e.querySelector('.roll');
    s.ly = $('.art .ly', e);
    s.frame = e.querySelector('.cinema__f');
    s.trk = e.querySelector('.trk');
    s.route = e.querySelector('.route');
    s.ol = e.querySelector('.path ol');
    s.dev =
      $('.stage .dev', document).length && e.matches('.stage')
        ? $('.dev', e).map(function (d) {
            return { el: d, la: $('.la', d), beam: d.querySelector('.beam') };
          })
        : [];
    s.fig = s.t === 'fan' ? $('figure', e) : [];
    s.pic = $('.trk img', e);
    s.who = e.querySelector('.who');
    s.run = e.querySelector('.runner');
    s.viv = e.querySelector('.vivid__bg');
    s.cur = -1;
    s.big = s.t === 'stage';
    s.with = s.big && e.hasAttribute('data-with'); // its name comes in together with its screen, rather than alone before it
    s.ti = e.querySelector('.ti');
    s.pin = e.querySelector('.pin');
    s.fade = s.big ? $((s.with ? '.stage__h h2,' : '') + '.stage__h .lead,.stage__h .shipped,.stage__c', e) : [];
    s.cam = $('[data-cam]', e).map(function (g) {
      var c = g.dataset.cam.split(',');
      g.style.transformOrigin = c[1] + '% ' + c[2] + '%';
      return { el: g, z: +c[0] - 1, i: $('.la', g.parentNode).indexOf(g) };
    });
    s.fp = $('.fg', e).map(function (g) {
      var ph = g.querySelector('.fp--photo'),
        num = function (x, k) {
          return +x.style.getPropertyValue(k);
        };
      return {
        el: g.firstChild,
        it: $('.fp', g).map(function (f) {
          var c = function (x, a, b) {
            return num(x, a) + num(x, b) / 2;
          };
          return {
            el: f,
            z: +f.dataset.z,
            dx: ((c(ph, '--x', '--w') - c(f, '--x', '--w')) / num(f, '--w')) * 62,
            dy: ((c(ph, '--y', '--h') - c(f, '--y', '--h')) / num(f, '--h')) * 62,
          };
        }),
      };
    });
    s.inn = s.t === 'cover' ? e.querySelector('.cover__in') : null;
    s.say = s.t === 'carry' ? e.querySelector('.carry__p') : null;
    // the word of this project and the word of the next, letter by letter, each letter keeping its part of the word's color
    s.vb = $('.carry__v b', e).map(function (b) {
      var L = b.textContent.split('').map(function (c) {
        var l = document.createElement('i');
        l.textContent = c;
        return l;
      });
      b.textContent = '';
      L.forEach(function (l) {
        b.appendChild(l);
      });
      return { el: b, l: L };
    });
    s.nart = s.t === 'next' ? e.querySelector('.art') : null;
    s.btn.forEach(function (b) {
      b.addEventListener('click', function () {
        go(s, +b.dataset.go);
      });
    });
  });
  function pick(s, i) {
    if (s.cur === i) return;
    s.cur = i;
    s.btn.forEach(function (b, j) {
      j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
      b.classList.toggle('past', j <= i);
    });
    s.caps.forEach(function (c, j) {
      c.classList.toggle('on', j === i);
      j === i ? c.removeAttribute('aria-hidden') : c.setAttribute('aria-hidden', 'true');
    });
    s.li.forEach(function (l, j) {
      l.classList.toggle('on', j === i);
    });
  }
  function show(s, v) {
    // one long page: each step is a place on it, and it scrolls from one to the next
    if (s.roll) {
      var q = s.roll.dataset.roll.split(','),
        k = Math.min(q.length - 1, Math.floor(v)),
        to = q[Math.min(q.length - 1, k + 1)];
      s.roll.style.transform = 'translate3d(0,' + (-(s.roll.offsetHeight - s.roll.parentNode.offsetHeight) * mix(+q[k], +to, v - k)).toFixed(1) + 'px,0)';
    }
    s.dev.forEach(function (d, k) {
      d.la.forEach(function (im, j) {
        if (!j) return;
        var t = cl((v - (j - 1)) * 1.16 - k * 0.16);
        im.style.clipPath = 'inset(0 ' + ((1 - t) * 100).toFixed(2) + '% 0 0)';
      });
      var f = cl((v % 1) * 1.16 - k * 0.16),
        b = d.beam;
      if (b) {
        b.style.opacity = f > 0 && f < 1 ? Math.sin(f * Math.PI).toFixed(3) : 0;
        b.style.transform = 'translate3d(' + ((f - 1) * 100).toFixed(2) + '%,0,0)';
      }
    });
  }
  function go(s, i) {
    if (calm.matches) {
      pick(s, i);
      if (s.trk) s.trk.style.transform = 'translateX(' + -i * 100 + '%)';
      show(s, i);
      return;
    }
    var r = s.el.getBoundingClientRect(),
      L = r.height - innerHeight;
    var I = intro(s);
    scrollTo({ top: scrollY + r.top + I + (L - I) * ((i + 0.5) / s.n), behavior: 'smooth' });
  }
  // a product scene opens on its name; the name then steps aside for the work
  function intro(s) {
    return s.big && !s.with ? innerHeight * 0.75 : 0;
  }
  function rest(s) {
    var w = s.ti;
    w.style.transform = 'none';
    var g = document.createRange();
    g.selectNodeContents(w);
    var a = w.getBoundingClientRect(),
      q = g.getBoundingClientRect(),
      b = s.pin.getBoundingClientRect(),
      W = innerWidth,
      H = innerHeight,
      z = Math.min((W * (W < 768 ? 0.88 : 0.8)) / q.width, (H * 0.46) / a.height, W < 768 ? 1.9 : 3.4);
    return (s.r = { x: a.left - b.left, y: a.top - b.top, z: z, tx: (W - q.width * z) / 2, ty: (H - a.height * z) * 0.46 });
  }
  function draw(s, p, y) {
    var e = s.el,
      v;
    if (s.big) {
      var T = s.r || rest(s),
        a = s.with ? 0 : 1 - ease(cl((y - 0.04) / 0.54)),
        f0 = s.with ? cl((y - 0.42) / 0.5) : cl((y - 0.62) / 0.34);
      s.ti.style.transform =
        a < 0.0005
          ? 'none'
          : 'translate3d(' + ((T.tx - T.x) * a).toFixed(2) + 'px,' + ((T.ty - T.y) * a).toFixed(2) + 'px,0) scale(' + (1 + (T.z - 1) * a).toFixed(4) + ')';
      s.fade.forEach(function (g, i) {
        var o = ease(cl(f0 * 1.3 - i * 0.12));
        g.style.opacity = o.toFixed(3);
        g.style.transform = o > 0.999 ? 'none' : 'translate3d(0,' + ((1 - o) * 26).toFixed(1) + 'px,0)';
      });
    }
    // the camera moves in on the part that matters, then pulls back before the next screen
    s.cam.forEach(function (c) {
      var x = p * s.n - c.i,
        last = c.i === s.n - 1,
        w = ease(cl((x - 0.32) / 0.2)) * (last ? 1 : 1 - ease(cl((x - 0.66) / 0.14)));
      c.el.style.transform = w > 0.0005 ? 'scale(' + (1 + c.z * w).toFixed(4) + ')' : 'none';
    });
    if (s.fp.length) {
      var o1 = ease(cl((p - 0.04) / 0.62));
      s.fp.forEach(function (g, i) {
        g.el.style.transform =
          'rotateX(' + (5 * (1 - o1) - M.y * 4).toFixed(2) + 'deg) rotateY(' + ((i ? -1 : 1) * (17 - 9 * o1) + M.x * 7).toFixed(2) + 'deg)';
        g.it.forEach(function (f) {
          var u = 1 - o1;
          f.el.style.transform = 'translate3d(' + (f.dx * u).toFixed(2) + '%,' + (f.dy * u).toFixed(2) + '%,' + (f.z * (0.12 + 0.88 * o1)).toFixed(1) + 'px)';
        });
      });
    }
    if (s.inn) {
      s.inn.style.transform = 'translate3d(0,' + (p * 26).toFixed(2) + 'vh,0)';
      s.inn.style.opacity = cl(1.08 - p * 1.9).toFixed(3);
    }
    if (s.say) {
      if (!s.vw) {
        s.vw = 1;
        s.vb.forEach(function (b) {
          b.el.style.setProperty('--w', b.el.offsetWidth + 'px');
          b.l.forEach(function (l) {
            l.style.setProperty('--x', -l.offsetLeft + 'px');
          });
        });
      }
      var q = cl((p - 0.07) / 0.4), // the word turns, and the light with it
        c = cl((p - 0.375) / 0.625), // then the next cover comes up over the sentence
        r0 = 1 - ease(cl((y - 0.3) / 0.66));
      turn = ease(cl((q - 0.1) / 0.8));
      s.vb.forEach(function (b, k) {
        var N = b.l.length;
        b.l.forEach(function (l, i) {
          var t = ease(cl((q - (k ? 0.16 : 0) - (i / N) * 0.34) / 0.5)),
            h = k ? 1 - t : t;
          l.style.opacity = cl(1 - h * 1.25).toFixed(3);
          l.style.transform = h < 0.0005 ? 'none' : 'translate3d(0,' + ((k ? 0.74 : -0.74) * h).toFixed(4) + 'em,0) rotate(' + ((k ? 5 : -5) * h).toFixed(2) + 'deg)';
        });
      });
      s.say.style.opacity = ((1 - r0) * (1 - ease(cl((c - (innerWidth < 768 && innerHeight > innerWidth ? 0.16 : 0.3)) / 0.36)))).toFixed(3); // it has faded before the card, which has a margin, can leave a sliver of it in sight
      s.say.style.transform = 'translate3d(0,' + (r0 * 9 - c * 13).toFixed(2) + 'svh,0) scale(' + (1 - c * 0.05).toFixed(4) + ')';
    }
    if (s.nart) s.nart.style.transform = 'translate3d(0,' + ((1 - ease(cl(y))) * 9).toFixed(2) + '%,0) scale(' + (0.86 + 0.14 * ease(cl(y))).toFixed(4) + ')';
    // devices turn to face you as they arrive, then lean a little with the pointer
    s.dev.forEach(function (d, k) {
      var q = 1 - ease(s.big ? cl((y - 0.2 - k * 0.06) / 0.74) : cl(y * 1.02)),
        far = s.with ? 24 : s.big ? (s.dev.length > 1 ? 92 : 86) : 16,
        o = s.dev.length > 1 ? (k ? 1 : -1) : e.dataset.v === 'r' ? -1 : 1,
        ph = s.dev.length > 1;
      d.el.style.transform =
        'translate3d(' +
        (o * q * (ph ? 7 : 4)).toFixed(2) +
        '%,' +
        (q * (far + k * 9) - (ph ? (p - 0.5) * (k ? 2.4 : -2.4) : 0)).toFixed(2) +
        '%,0) rotateX(' +
        (q * (s.big ? 26 : 14) - M.y * 3).toFixed(2) +
        'deg) rotateY(' +
        (-o * q * 30 + M.x * (ph ? 6 : 3.4)).toFixed(2) +
        'deg)';
    });
    if (s.who)
      s.who.style.transform = 'translate3d(' + (-M.x * 9).toFixed(1) + 'px,' + (-M.y * 6).toFixed(1) + 'px,0) scale(' + (1.07 - 0.05 * p).toFixed(4) + ')';
    if (s.viv) {
      var w = 1 - ease(cl(y * 1.05));
      s.viv.style.transform = 'scale(' + (1 - w * 0.13).toFixed(4) + ',' + (1 - w * 0.1).toFixed(4) + ')';
    }
    if (s.fig.length && innerWidth > 767) {
      var f = 1 - ease(cl((y - 0.3) / 0.72));
      s.fig.forEach(function (g, i) {
        var z = i - 1.5;
        g.style.transform =
          'translate3d(' +
          (-z * f * 82).toFixed(2) +
          '%,' +
          (Math.abs(z) * (3 + f * 4) - 3).toFixed(2) +
          '%,0) rotate(' +
          (z * (1.6 + f * 4)).toFixed(2) +
          'deg)';
        g.style.zIndex = i;
      });
    }
    if (s.t === 'say' || s.t === 'person' || s.t === 'credits') {
      var N = s.words.length,
        q = s.t === 'credits' ? (p - 0.16) * 3.4 : p * 1.35 - 0.08;
      s.words.forEach(function (w, i) {
        w.style.setProperty('--d', (1 - cl((q * N - i) / 2.2)).toFixed(3));
      });
    } else if (s.t === 'stage' || s.t === 'insights') {
      v = hold(p, s.n);
      show(s, v);
      pick(s, Math.round(v));
      s.btn.forEach(function (b, j) {
        b.style.setProperty('--f', cl(p * s.n - j).toFixed(3));
      });
    } else if (s.t === 'journey') {
      v = hold(p, s.n);
      s.trk.style.transform = 'translate3d(' + (-v * 100).toFixed(3) + '%,0,0)';
      var P = v / s.n + (v >= s.n - 1 ? cl(p * s.n - s.n + 1) / s.n : 0),
        R0 = P * 4,
        sg = Math.min(3, Math.floor(R0)),
        u = R0 - sg;
      s.route.style.setProperty('--p', P.toFixed(4));
      if (s.run)
        s.run.style.transform =
          'translate3d(' + (P * (s.w || (s.w = s.route.offsetWidth - 10))).toFixed(1) + 'px,' + (2 * u * (1 - u) * 40 * (sg % 2 ? 1 : -1)).toFixed(1) + 'px,0)';
      s.pic.forEach(function (g, i) {
        var z = i - v;
        g.style.transform = Math.abs(z) < 1.2 ? 'translate3d(' + (z * 16 - M.x * 1).toFixed(2) + '%,0,0) rotate(' + (z * 5).toFixed(2) + 'deg)' : 'none';
      });
      pick(s, Math.round(v));
    } else if (s.t === 'reframe') {
      e.style.setProperty('--k', ease(cl((p - 0.08) / 0.3)).toFixed(3));
      e.style.setProperty('--m', ease(cl((p - 0.3) / 0.32)).toFixed(3));
    } else if (s.t === 'path') {
      s.cut.forEach(function (l, i) {
        var q = cl((p - 0.1 - i * 0.2) / 0.24);
        l.style.setProperty('--st', ease(cl(q / 0.5)).toFixed(3));
        l.style.setProperty('--co', ease(cl((q - 0.5) / 0.5)).toFixed(3));
      });
      var R = 0;
      s.cut.forEach(function (l, i) {
        R += ease(cl(((p - 0.1 - i * 0.2) / 0.24 - 0.5) / 0.5));
      });
      e.style.setProperty('--r', R.toFixed(3));
      s.ol.style.setProperty('--z', (1 + (innerWidth < 768 ? 0.0 : 0.22) * ease(cl((p - 0.62) / 0.25))).toFixed(4));
    } else if (s.frame) {
      var k = ease(cl(y));
      s.frame.style.transform = 'scale(' + (0.8 + 0.2 * k).toFixed(4) + ')';
      if (e.classList.contains('cinema--full')) s.frame.style.borderRadius = (44 * (1 - k)).toFixed(1) + 'px';
    }
    if (s.ly.length && s.t !== 'next') {
      var h = s.t === 'cover' ? p : y - 0.75;
      s.ly.forEach(function (l) {
        l.style.transform =
          'translate3d(' + (-M.x * 90 * l.dataset.d).toFixed(1) + 'px,' + (-h * l.dataset.d * innerHeight - M.y * 46 * l.dataset.d).toFixed(1) + 'px,0)';
      });
    }
  }
  function read(s) {
    var r = s.el.getBoundingClientRect(),
      H = innerHeight,
      L = r.height - H;
    var I = intro(s);
    if (s.big) return { p: cl((-r.top - I) / (L - I)), y: s.with ? cl((H - r.top) / H) : cl(-r.top / I), v: r.bottom > -H * 0.3 && r.top < H * 1.3 };
    return {
      p: s.t === 'cover' ? cl(-r.top / r.height) : L > 0 ? cl(-r.top / L) : cl((H - r.top) / (H + r.height)),
      y: cl((H - r.top) / (H * 0.95)),
      v: r.bottom > -H * 0.3 && r.top < H * 1.3,
    };
  }
  var run = 0,
    first = true;
  function tick() {
    run = 0;
    var busy = false;
    if (root.classList.contains('goes-in')) {
      M.tx = M.ty = 0;
      busy = true;
    }
    var dx = M.tx - M.x,
      dy = M.ty - M.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.002) {
      M.x += dx * 0.075;
      M.y += dy * 0.075;
      busy = true;
    }
    S.forEach(function (s) {
      var q = read(s);
      if (!q.v && s.p !== null) {
        s.p = q.p;
        s.y = q.y;
        if (s.vis) {
          draw(s, s.p, s.y);
          s.vis = false;
        }
        return;
      }
      s.vis = q.v;
      if (s.p === null || first) {
        s.p = q.p;
        s.y = q.y;
      } else {
        var a = q.p - s.p,
          b = q.y - s.y;
        s.p += a * 0.16;
        s.y += b * 0.16;
        if (Math.abs(a) > 0.0004 || Math.abs(b) > 0.0006) busy = true;
        else {
          s.p = q.p;
          s.y = q.y;
        }
      }
      draw(s, s.p, s.y);
    });
    var mid = innerHeight / 2,
      now = null;
    S.forEach(function (s) {
      if (s.vis) {
        var b = s.el.getBoundingClientRect();
        if (b.top <= mid && b.bottom >= mid) now = s;
      }
    });
    if (now && cx) {
      var T = light(now),
        k = 0;
      if (!lit || first) {
        lit = T.slice();
        k = 1;
      } else
        T.forEach(function (t, i) {
          var g = t - lit[i];
          if (Math.abs(g) > (i % 3 === 2 ? 0.004 : 0.12)) {
            lit[i] += g * 0.07;
            k = 1;
          }
        });
      if (k) busy = true;
      var key = M.x.toFixed(3) + M.y.toFixed(3) + turn.toFixed(3);
      if (k || key !== seen) {
        seen = key;
        paint();
      }
    }
    // the top row's glass has no color of its own over the scenes that are all color
    root.classList.toggle(
      'on-vivid',
      S.some(function (s) {
        var b = s.viv && s.vis && s.el.getBoundingClientRect();
        return b && b.top < 24 && b.bottom > 60;
      }),
    );
    // the ring around the arrow fills as the study is read, and the project's name comes in beside it once the big one has gone
    if (back && end) {
      var full = end.offsetTop - innerHeight * 0.5;
      back.style.setProperty('--read', cl(scrollY / full).toFixed(4));
      back.classList.toggle('is-read', scrollY > innerHeight * 0.4);
    }
    first = false;
    if (busy) kick();
  }
  function kick() {
    if (!run) run = requestAnimationFrame(tick);
  }
  if (!calm.matches) {
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', function () {
      first = true;
      S.forEach(function (s) {
        s.w = 0;
        s.vw = 0;
        s.r = null;
      });
      kick();
    });
    if (document.fonts)
      document.fonts.ready.then(function () {
        S.forEach(function (s) {
          s.r = null;
          s.vw = 0;
        });
        kick();
      });
    if (fine) {
      addEventListener(
        'pointermove',
        function (e) {
          M.tx = (e.clientX / innerWidth) * 2 - 1;
          M.ty = (e.clientY / innerHeight) * 2 - 1;
          kick();
        },
        { passive: true },
      );
      root.addEventListener('pointerleave', function () {
        M.tx = M.ty = 0;
        kick();
      });
      $('.gc,.lv').forEach(function (c) {
        c.addEventListener(
          'pointermove',
          function (e) {
            var r = c.getBoundingClientRect();
            c.style.setProperty('--gx', (e.clientX - r.left).toFixed(0) + 'px');
            c.style.setProperty('--gy', (e.clientY - r.top).toFixed(0) + 'px');
          },
          { passive: true },
        );
        c.addEventListener('pointerleave', function () {
          c.style.removeProperty('--gx');
          c.style.removeProperty('--gy');
        });
      });
    }
    kick();
  } else {
    if (cx) {
      lit = light(S[0]);
      paint();
      addEventListener('resize', paint);
    }
    S.forEach(function (s) {
      s.words.forEach(function (w) {
        w.style.setProperty('--d', 0);
      });
      if (s.btn.length && !s.trk) {
        pick(s, s.t === 'insights' ? 0 : s.n - 1);
        show(s, s.cur);
        s.btn.forEach(function (b) {
          b.style.setProperty('--f', 1);
        });
      } else if (s.trk) pick(s, 0);
      if (s.t === 'reframe') {
        s.el.style.setProperty('--k', 1);
        s.el.style.setProperty('--m', 1);
      }
      if (s.t === 'path')
        s.cut.forEach(function (l) {
          l.style.setProperty('--st', 1);
        });
    });
  }
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (x) {
        if (x.isIntersecting) {
          x.target.classList.add('in');
          io.unobserve(x.target);
        }
      });
    },
    { rootMargin: '0px 0px -9% 0px', threshold: 0.05 },
  );
  $('.rv').forEach(function (e) {
    io.observe(e);
  });
  // figures count up to their value once, when they arrive
  if (!calm.matches) {
    var co = new IntersectionObserver(
      function (es) {
        es.forEach(function (x) {
          if (!x.isIntersecting) return;
          co.unobserve(x.target);
          var el = x.target,
            f = el.textContent,
            m = f.match(/[\d.]+/);
          if (!m) return;
          var to = +m[0],
            dp = (m[0].split('.')[1] || '').length,
            t0 = 0;
          el.setAttribute('aria-label', f);
          (function step(t) {
            t0 = t0 || t;
            var q = cl((t - t0) / 1500),
              k = 1 - Math.pow(1 - q, 4);
            el.textContent = f.replace(m[0], (to * k).toFixed(dp));
            if (q < 1) requestAnimationFrame(step);
            else el.textContent = f;
          })(performance.now());
        });
      },
      { threshold: 0.4 },
    );
    $('[data-count]').forEach(function (e) {
      co.observe(e);
    });
  }
  // screens of a scene load before it arrives, so a wipe never opens onto nothing
  var pre = new IntersectionObserver(
    function (es) {
      es.forEach(function (x) {
        if (x.isIntersecting) {
          $('img[loading]', x.target).forEach(function (i) {
            i.loading = 'eager';
          });
          pre.unobserve(x.target);
        }
      });
    },
    { rootMargin: '120% 0px' },
  );
  S.forEach(function (s) {
    pre.observe(s.el);
  });
  var tag = function () {
    nav.classList.toggle('is-titled', scrollY < innerHeight * 0.6);
  };
  tag();
  addEventListener('scroll', tag, { passive: true });
  // links down the page glide; the next case study takes its picture and its name along (onward.js)
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var h = a.getAttribute('href') || '';
    if (h[0] === '#' && h[1]) {
      var t = document.getElementById(h.slice(1));
      if (!t) return;
      e.preventDefault();
      scrollTo({ top: scrollY + t.getBoundingClientRect().top, behavior: calm.matches ? 'auto' : 'smooth' });
    } else if (a === end)
      try {
        sessionStorage.setItem('studyTo', h);
        window.onward = a;
      } catch (x) {}
  });
})();
