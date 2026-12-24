/* wesleyhaines.com: Home's other layouts.
   One engine places the same eight projects seven ways. Each layout has geo(), which measures once per size, and place(), which runs
   every frame and says where everything wants to be; springs carry the cards there. "Original" is the first Home, in a layer of its own.
   Runs in home-views.html, inside Home's frame. Home talks to it through window.homeViews (see the end of the file). */
(function () {
  'use strict';
  var A = {
    etsy: 'assets/img/etsy-card-ec46f3-card.webp',
    instagram: 'assets/img/instagram-card-593650-card.webp',
    duolingo: 'assets/img/duolingo-card-1a8abf-card.webp',
    spotify: 'assets/img/spotify-card-c0eeb6-card.webp',
    nike: 'assets/img/nike-card-ea07a4-card.webp',
    capitalone: 'assets/img/capitalone-card-fe28b8-card.webp',
    google: 'assets/img/google-card-2b71ca-card.webp',
    playstation: 'assets/img/playstation-card-10b65d-card.webp',
    'etsy-i': 'assets/icons/ig-150985.svg',
    'instagram-i': 'assets/icons/glyph-variant-glyph-c01cae.svg',
    'duolingo-i': 'assets/icons/icon-ad1fb9.svg',
    'spotify-i': 'assets/icons/shape-e149dc.svg',
    'nike-i': 'assets/icons/gsx-448d1d.svg',
    'capitalone-i': 'assets/icons/capone-6927c2.svg',
    'google-i': 'assets/icons/group-9c3a4d.svg',
    'playstation-i': 'assets/icons/ps-278edf.svg',
    services: 'assets/img/services-card-5090fe-card.webp',
    'services-dark': 'assets/img/services-card-dark-f92ce1-card.webp',
    me: 'assets/img/holo-light-2f53ff.webp',
  };
  function mountOriginal(host, css, html, onTheme, cls) {
    var D = window.document,
      sr = host.attachShadow({ mode: 'open' });
    sr.innerHTML = '<style>' + css + '</style><div class="R ' + cls + '"><div class="home">' + html + '</div></div>';
    var R = sr.querySelector('.R'),
      H = R.firstChild;
    [].forEach.call(R.querySelectorAll('img'), function (i) {
      i.draggable = false;
    });
    R.dataset.theme = D.documentElement.dataset.theme;
    var document = {
      documentElement: R,
      body: H,
      fonts: D.fonts,
      querySelector: function (s) {
        return R.querySelector(s);
      },
      querySelectorAll: function (s) {
        return R.querySelectorAll(s);
      },
      createElement: D.createElement.bind(D),
      createElementNS: D.createElementNS.bind(D),
      createTextNode: D.createTextNode.bind(D),
      elementFromPoint: function (x, y) {
        return sr.elementFromPoint(x, y);
      },
      addEventListener: function (t, f, o) {
        if (t === 'keydown') {
          D.addEventListener(t, f, o);
          return;
        }
        sr.addEventListener(t, f, o);
        if (t === 'scroll') D.addEventListener(t, f, o);
      },
      removeEventListener: function (t, f, o) {
        sr.removeEventListener(t, f, o);
      },
    };
    (function () {
      var root = document.documentElement;
      var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var on = function (flag) {
        return !reduceMotion && root.classList.contains('m-' + flag);
      };
      var raf = window.requestAnimationFrame.bind(window);
      document.addEventListener('click', function (e) {
        if (e.target.closest('[data-theme-toggle]')) onTheme();
      });
      document.querySelectorAll('[data-viewall]').forEach(function (el) {
        var btn = el.querySelector('button');
        function toggle(open) {
          if (el.classList.contains('is-open') === open) return;
          var flow = getComputedStyle(el).getPropertyValue('--viewall-flow').trim() === '1';
          if (!flow || reduceMotion) {
            el.classList.toggle('is-open', open);
            return;
          }
          var a = el.getBoundingClientRect();
          el.style.transition = 'none';
          el.style.width = '';
          el.style.height = '';
          el.classList.toggle('is-open', open);
          el.classList.add('is-sizing');
          var b = el.getBoundingClientRect();
          el.style.width = a.width + 'px';
          el.style.height = a.height + 'px';
          el.offsetWidth;
          el.style.transition = 'width .7s var(--ease), height .7s var(--ease)';
          el.style.width = b.width + 'px';
          el.style.height = b.height + 'px';
          clearTimeout(el._sz);
          el._sz = setTimeout(function () {
            el.style.transition = el.style.width = el.style.height = '';
            el.classList.remove('is-sizing');
          }, 720);
        }
        function close() {
          toggle(false);
          btn.setAttribute('aria-expanded', 'false');
        }
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var open = !el.classList.contains('is-open');
          toggle(open);
          btn.setAttribute('aria-expanded', String(open));
        });
        el.addEventListener('focusout', function (e) {
          if (e.relatedTarget && !el.contains(e.relatedTarget)) close();
        });
        document.addEventListener('click', function (e) {
          if (!el.contains(e.target)) close();
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') close();
        });
      });

      var appear = document.querySelectorAll('[data-appear]');
      if ('IntersectionObserver' in window && !reduceMotion) {
        var io = new IntersectionObserver(
          function (entries) {
            var cards = entries
              .filter(function (en) {
                return en.isIntersecting && en.target.classList.contains('gcard');
              })
              .map(function (en) {
                return en.target;
              })
              .sort(function (a, b) {
                var ra = a.getBoundingClientRect(),
                  rb = b.getBoundingClientRect();
                return ra.top - rb.top || ra.left - rb.left;
              });
            var opening = root.classList.contains('first-visit') && !root.classList.contains('arrived') && document.querySelector('.arrive');
            cards.forEach(function (el, k) {
              el.style.setProperty('--appear-delay', k * (opening ? 0.07 : 0.12) + 's');
            });
            entries
              .filter(function (en) {
                return en.isIntersecting && en.target.classList.contains('logo-tile');
              })
              .map(function (en) {
                return en.target;
              })
              .sort(function (a, b) {
                var ra = a.getBoundingClientRect(),
                  rb = b.getBoundingClientRect();
                return ra.top - rb.top || ra.left - rb.left;
              })
              .forEach(function (el, k) {
                el.style.setProperty('--appear-delay', k * 0.07 + 's');
              });
            entries.forEach(function (en) {
              if (en.isIntersecting) {
                var el = en.target;
                el.classList.add('is-in');
                io.unobserve(el);
                var done = function (ev) {
                  if (ev.target === el && ev.propertyName === 'opacity') {
                    el.classList.add('settled');
                    el.removeEventListener('transitionend', done);
                  }
                };
                el.addEventListener('transitionend', done);
              }
            });
          },
          { rootMargin: '0px 0px -5% 0px', threshold: 0.05 },
        );
        appear.forEach(function (el) {
          io.observe(el);
        });
      } else {
        appear.forEach(function (el) {
          el.classList.add('is-in');
        });
      }

      var HELLOS = [
        'Hello\nworld',
        'Bonjour\nle monde',
        'Hola\nMundo',
        'Hallo\nWelt',
        'Ciao\nMondo',
        'こんにちは\n世界',
        '你好\n世界',
        '안녕하세요\n세계',
        'नमस्ते\nदुनिया',
        'Olá\nMundo',
        'হ্যালো\nবিশ্ব',
        'Привет\nмир',
        'Merhaba\nDünya',
        'Xin chào\nThế giới',
        'Hej\nvärlden',
      ];
      var LANG = { fr: 1, es: 2, de: 3, it: 4, ja: 5, zh: 6, ko: 7, hi: 8, pt: 9, bn: 10, ru: 11, tr: 12, vi: 13, sv: 14 };
      var first = 0;
      if (on('hello')) {
        var langs = navigator.languages || [navigator.language || 'en'];
        for (var li = 0; li < langs.length; li++) {
          var code = String(langs[li]).slice(0, 2).toLowerCase();
          if (code === 'en') break;
          if (LANG[code]) {
            first = LANG[code];
            break;
          }
        }
      }
      var shuffled = HELLOS.map(function (s, k) {
        return k;
      })
        .filter(function (k) {
          return k !== first;
        })
        .sort(function () {
          return Math.random() - 0.5;
        });
      document.querySelectorAll('[data-typewriter]').forEach(function (el) {
        var twoLines = el.hasAttribute('data-two-lines');
        var list = HELLOS.map(function (s) {
          return twoLines ? s : s.replace('\n', ' ');
        });
        var out = el.querySelector('[data-typewriter-text]') || el;
        if (reduceMotion) {
          out.textContent = list[0];
          return;
        }
        var order = [list[first]].concat(
          shuffled.map(function (k) {
            return list[k];
          }),
        );
        var i = 0,
          n = 0,
          deleting = false,
          ruler = null;
        function fit(word) {
          if (!twoLines || !el.clientWidth) return;
          el.style.fontSize = '';
          ruler = ruler || document.createElement('canvas').getContext('2d');
          var cs = getComputedStyle(el);
          ruler.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
          var wide = Math.max.apply(
            null,
            word.split('\n').map(function (l) {
              return ruler.measureText(l).width;
            }),
          );
          var room = el.clientWidth - 24;
          if (wide > room) el.style.fontSize = Math.floor((parseFloat(cs.fontSize) * room) / wide) + 'px';
        }
        function tick() {
          var word = order[i];
          if (!deleting) {
            if (n === 0) fit(word);
            n++;
            if (n > word.length) {
              deleting = true;
              setTimeout(tick, 2000);
              return;
            }
          } else {
            n--;
            if (n < 0) {
              deleting = false;
              n = 0;
              i = (i + 1) % order.length;
            }
          }
          out.textContent = word.slice(0, n);
          setTimeout(tick, deleting ? 50 : 100);
        }
        if (root.classList.contains('returning')) {
          // back on Home: the greeting is already written, and carries on from there
          n = order[0].length;
          deleting = true;
          out.textContent = order[0];
          setTimeout(tick, 2600);
          return;
        }
        out.textContent = '';
        if (false) {
          // after the opening lifts
          document.addEventListener(
            'home:arrived',
            function () {
              setTimeout(tick, 800);
            },
            { once: true },
          );
          return;
        }
        var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        fontsReady.then(function () {
          setTimeout(tick, 500);
        });
      });
      function spoken(el, text) {
        el.textContent = '';
        var sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = text;
        var vis = document.createElement('span');
        vis.setAttribute('aria-hidden', 'true');
        el.appendChild(sr);
        el.appendChild(vis);
        return vis;
      }

      document.querySelectorAll('[data-letters]').forEach(function (el) {
        if (reduceMotion || root.classList.contains('returning')) return;
        var text = el.textContent,
          vis = spoken(el, text);
        text.split('').forEach(function (ch, k) {
          var s = document.createElement('span');
          s.className = 'letter';
          s.style.animationDelay = 0.1 + k * 0.05 + 's';
          s.textContent = ch;
          vis.appendChild(s);
        });
      });
      if (reduceMotion) return;

      var floaters = [].slice.call(document.querySelectorAll('.cs-hero img, .gcard__img'));
      var pending = false;
      function float() {
        pending = false;
        if (!on('parallax')) return;
        var vw = innerWidth,
          vh = innerHeight;
        var moves = [];
        floaters.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.bottom < -200 || r.top > vh + 200 || r.right < -200 || r.left > vw + 200) return;
          moves.push([el, -(r.top + r.height / 2 - vh / 2) * 0.05, -(r.left + r.width / 2 - vw / 2) * 0.04]);
        });
        moves.forEach(function (m) {
          m[0].style.setProperty('--py', m[1].toFixed(1) + 'px');
          m[0].style.setProperty('--px', m[2].toFixed(1) + 'px');
        });
      }
      function onScrollFloat() {
        if (!pending) {
          pending = true;
          raf(float);
        }
      }

      var MAX_LEAN = 1.5,
        MAX_LAG = 6;
      var sway = new Map(); // gallery -> { pos, t, target, lean, running, horizontal }
      function lean(scroller, gallery, pos, horizontal) {
        if (!on('lean') || !gallery) return;
        var now = performance.now(),
          s = sway.get(gallery);
        if (!s) {
          s = { pos: pos, t: now, target: 0, lean: 0, running: false };
          sway.set(gallery, s);
        }
        var v = (pos - s.pos) / Math.max(now - s.t, 8); // px per ms, signed
        s.target = Math.max(-1, Math.min(1, s.target * 0.5 + v * 0.35)); // -1..1, smoothed across events
        s.pos = pos;
        s.t = now;
        s.horizontal = horizontal;
        if (!s.running) {
          s.running = true;
          raf(function frame() {
            step(gallery, s, frame);
          });
        }
      }
      function step(gallery, s, frame) {
        s.lean += (s.target - s.lean) * 0.12; // ease toward the target
        s.target *= 0.9; // and let the target fade back to rest
        var deg = s.lean * MAX_LEAN,
          lag = -s.lean * MAX_LAG;
        gallery.style.setProperty('--lean', deg.toFixed(3) + 'deg');
        gallery.style.setProperty('--lag-x', (s.horizontal ? lag : 0).toFixed(2) + 'px');
        gallery.style.setProperty('--lag-y', (s.horizontal ? 0 : lag).toFixed(2) + 'px');
        if (Math.abs(s.lean) < 0.002 && Math.abs(s.target) < 0.002) {
          s.running = false;
          gallery.style.setProperty('--lean', '0deg');
          gallery.style.setProperty('--lag-x', '0px');
          gallery.style.setProperty('--lag-y', '0px');
          return;
        }
        raf(frame);
      }
      document.addEventListener(
        'scroll',
        function (e) {
          onScrollFloat();
          var t = e.target;
          if (t === document) {
            var g = document.querySelector('.gallery');
            if (g && g.scrollHeight <= g.clientHeight + 1 && g.scrollWidth <= g.clientWidth + 1) lean(window, g, scrollY, false);
          } else if (t.classList && t.classList.contains('gallery')) {
            var h = t.scrollWidth > t.clientWidth + 1;
            lean(t, t, h ? t.scrollLeft : t.scrollTop, h);
          }
        },
        { capture: true, passive: true },
      );
      addEventListener('resize', onScrollFloat);
      function rest() {
        R.classList.add('meas');
        float();
        float();
        R.classList.add('meas2');
        R.classList.remove('meas');
        void R.offsetWidth;
        R.classList.remove('meas2');
      }
      rest();
      host.addEventListener('og:show', rest);
    })();
    (function () {
      var root = document.documentElement;
      if (!root.classList.contains('m-glass')) return;
      var brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
      var chromium = brands.some(function (b) {
        return /Chromium/.test(b.brand);
      });
      if (!chromium || !window.ResizeObserver || window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
      var NS = 'http://www.w3.org/2000/svg';
      var holder = document.createElementNS(NS, 'svg');
      holder.setAttribute('width', '0');
      holder.setAttribute('height', '0');
      holder.setAttribute('aria-hidden', 'true');
      holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      document.body.appendChild(holder);
      root.classList.add('lg-refract');
      var BEZEL = 16; // how far in from the rim the bend reaches, in px
      var STRENGTH = 34; // the largest shift, at the very rim, in px
      var cache = {};
      function sdf(x, y, w, h, r) {
        var qx = Math.abs(x - w / 2) - (w / 2 - r),
          qy = Math.abs(y - h / 2) - (h / 2 - r);
        return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      }
      function lens(w, h, r) {
        var key = w + 'x' + h + 'r' + Math.round(r);
        if (cache[key]) return cache[key];
        var c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        var ctx = c.getContext('2d'),
          img = ctx.createImageData(w, h),
          d = img.data;
        for (var py = 0; py < h; py++) {
          for (var px = 0; px < w; px++) {
            var x = px + 0.5,
              y = py + 0.5,
              k = (py * w + px) * 4;
            var depth = -sdf(x, y, w, h, r),
              vx = 0,
              vy = 0;
            if (depth > 0 && depth < BEZEL) {
              var gx = sdf(x + 0.5, y, w, h, r) - sdf(x - 0.5, y, w, h, r),
                gy = sdf(x, y + 0.5, w, h, r) - sdf(x, y - 0.5, w, h, r);
              var len = Math.hypot(gx, gy) || 1,
                t = 1 - depth / BEZEL,
                mag = t * t * (3 - 2 * t); // smooth, steepest at the rim
              vx = (-gx / len) * mag;
              vy = (-gy / len) * mag; // sample from further inside
            }
            d[k] = 128 + vx * 127;
            d[k + 1] = 128 + vy * 127;
            d[k + 2] = 128;
            d[k + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);
        var id = 'lg-' + key;
        var f = document.createElementNS(NS, 'filter');
        f.setAttribute('id', id);
        f.setAttribute('x', '0');
        f.setAttribute('y', '0');
        f.setAttribute('width', w);
        f.setAttribute('height', h);
        f.setAttribute('filterUnits', 'userSpaceOnUse');
        f.setAttribute('color-interpolation-filters', 'sRGB');
        f.innerHTML =
          '<feImage href="' +
          c.toDataURL() +
          '" x="0" y="0" width="' +
          w +
          '" height="' +
          h +
          '" preserveAspectRatio="none" result="map"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="map" scale="' +
          STRENGTH +
          '" xChannelSelector="R" yChannelSelector="G"/>';
        holder.appendChild(f);
        return (cache[key] = id);
      }
      function apply(el) {
        var w = Math.round(el.offsetWidth),
          h = Math.round(el.offsetHeight);
        if (!w || !h) return;
        var r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2);
        el.style.setProperty('--lg-lens', 'url(#' + lens(w, h, r) + ')');
      }
      var ro = new ResizeObserver(function (es) {
        es.forEach(function (e) {
          var el = e.target;
          clearTimeout(el._lg);
          el._lg = setTimeout(function () {
            apply(el);
          }, 140);
        });
      });
      document.querySelectorAll('.sitenav__menu, .sitenav__back, .sitenav .chip').forEach(function (el) {
        apply(el);
        ro.observe(el);
      });
      var edge = document.querySelector('.edge > i'),
        EDGE = 120,
        BEND = 72; // BEND: twice the largest shift, in px
      if (edge) {
        var c = document.createElement('canvas');
        c.width = 4;
        c.height = EDGE;
        var ctx = c.getContext('2d');
        for (var y = 0; y < EDGE; y++) {
          var t = (y + 0.5) / EDGE;
          ctx.fillStyle = 'rgb(128,' + Math.round(128 - 127 * t * t * t) + ',128)';
          ctx.fillRect(0, y, 4, 1);
        }
        var map = c.toDataURL(),
          old = null;
        var bend = function () {
          var w = document.documentElement.clientWidth,
            id = 'lg-edge-' + w;
          if (old && old.id === id) return;
          var f = document.createElementNS(NS, 'filter');
          f.setAttribute('id', id);
          f.setAttribute('x', '0');
          f.setAttribute('y', '0');
          f.setAttribute('width', w);
          f.setAttribute('height', EDGE);
          f.setAttribute('filterUnits', 'userSpaceOnUse');
          f.setAttribute('color-interpolation-filters', 'sRGB');
          f.innerHTML =
            '<feImage href="' +
            map +
            '" x="0" y="0" width="' +
            w +
            '" height="' +
            EDGE +
            '" preserveAspectRatio="none" result="map"/>' +
            '<feDisplacementMap in="SourceGraphic" in2="map" scale="' +
            BEND +
            '" xChannelSelector="R" yChannelSelector="G"/>';
          holder.appendChild(f);
          edge.style.backdropFilter = 'url(#' + id + ')';
          if (old) old.remove();
          old = f;
        };
        var later;
        bend();
        host.addEventListener('og:show', bend);
        addEventListener('resize', function () {
          clearTimeout(later);
          later = setTimeout(bend, 140);
        });
      }
    })();
    (function () {
      var root = document.documentElement;
      if (!root.classList.contains('m-tv')) return;
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      document.querySelectorAll('.gallery .gcard').forEach(function (card) {
        var raf = 0,
          nx = 0,
          ny = 0;
        var paint = function () {
          raf = 0;
          card.style.setProperty('--rx', (-ny * 5).toFixed(2) + 'deg'); // tip up/down
          card.style.setProperty('--ry', (nx * 7).toFixed(2) + 'deg'); // tip left/right
          card.style.setProperty('--ix', (nx * 12).toFixed(1) + 'px'); // the mockup travels further than the card
          card.style.setProperty('--iy', (ny * 10).toFixed(1) + 'px');
        };
        card.addEventListener('pointerenter', function (e) {
          if (e.pointerType !== 'mouse') return;
          card.classList.add('is-tv');
        });
        card.addEventListener(
          'pointermove',
          function (e) {
            if (e.pointerType !== 'mouse') return;
            var r = card.getBoundingClientRect();
            nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
            ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
            if (!raf) raf = requestAnimationFrame(paint);
          },
          { passive: true },
        );
        card.addEventListener('pointerleave', function () {
          nx = ny = 0;
          paint();
          card.classList.remove('is-tv');
        });
      });
    })();
    (function () {
      var g = document.querySelector('.home-main > .gallery');
      if (!g) return;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var sideways = function () {
        return getComputedStyle(g).overflowX === 'auto' && g.scrollWidth > g.clientWidth + 1;
      };
      var max = function () {
        return g.scrollWidth - g.clientWidth;
      };
      var target = null,
        gliding = false,
        pos = 0,
        then = 0;
      function glide(t) {
        if (target === null) {
          gliding = false;
          return;
        }
        var k = 1 - Math.exp(-Math.max(1, Math.min(50, t - then)) / 84),
          d = target - pos; // by elapsed time, so 60 and 120Hz screens glide alike
        then = t;
        if (Math.abs(d) < 0.5) {
          g.scrollLeft = target;
          target = null;
          gliding = false;
          return;
        }
        pos += d * k;
        g.scrollLeft = pos; // the position is kept here, unrounded, so small steps neither stall nor stutter
        requestAnimationFrame(glide);
      }
      document.querySelector('.home-main').addEventListener(
        'wheel',
        function (e) {
          if (e.ctrlKey || !sideways()) return;
          var dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? g.clientWidth : 1);
          if (Math.abs(e.deltaX) >= Math.abs(dy)) {
            target = null;
            return;
          } // already a sideways swipe: the browser handles it
          if (window.scrollY > 0) {
            target = null;
            return;
          } // down at the footer: the page scrolls until it is back at the top
          var at = target === null ? g.scrollLeft : target;
          if ((dy < 0 && at <= 0) || (dy > 0 && at >= max() - 1)) return; // at an end: let the page scroll
          e.preventDefault();
          var notched = e.deltaMode !== 0 || (Math.abs(dy) >= 50 && dy % 1 === 0);
          if (!notched || reduce) {
            target = null;
            g.scrollLeft += dy;
            return;
          }
          target = Math.max(0, Math.min(max(), at + dy * 1.1));
          if (!gliding) {
            gliding = true;
            pos = g.scrollLeft;
            then = performance.now();
            requestAnimationFrame(glide);
          }
        },
        { passive: false },
      );
      addEventListener('pagehide', function () {
        try {
          sessionStorage.setItem('homeRow', sideways() ? Math.round(g.scrollLeft) : 0);
        } catch (e) {}
      });
      document.querySelector('.sitenav__home').addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        target = null;
        var how = reduce ? 'auto' : 'smooth';
        g.scrollTo({ left: 0, behavior: how });
        window.scrollTo({ top: 0, behavior: how });
      });
      var down = null,
        dragged = false,
        v = 0,
        lastX = 0,
        lastT = 0;
      g.addEventListener('dragstart', function (e) {
        e.preventDefault();
      });
      g.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !sideways()) return;
        target = null;
        down = { x: e.clientX, left: g.scrollLeft, id: e.pointerId };
        dragged = false;
        v = 0;
        lastX = e.clientX;
        lastT = performance.now();
      });
      addEventListener('pointermove', function (e) {
        if (!down || e.pointerId !== down.id) return;
        var dx = e.clientX - down.x;
        if (!dragged && Math.abs(dx) < 6) return;
        if (!dragged) {
          dragged = true;
          g.classList.add('is-dragging');
        }
        g.scrollLeft = down.left - dx;
        var now = performance.now();
        v = Math.max(-40, Math.min(40, ((lastX - e.clientX) / Math.max(now - lastT, 8)) * 16)); // px per frame, kept gentle
        lastX = e.clientX;
        lastT = now;
      });
      function release() {
        if (!down) return;
        down = null;
        if (!dragged) return;
        var swallow = function (e) {
          e.preventDefault();
          e.stopPropagation();
        };
        addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(function () {
          removeEventListener('click', swallow, { capture: true });
          g.classList.remove('is-dragging');
        }, 0);
        if (reduce) return;
        if (performance.now() - lastT > 90) return; // held still before letting go: stay put
        var at = g.scrollLeft,
          before = performance.now();
        requestAnimationFrame(function coast(t) {
          if (Math.abs(v) < 0.25 || down || target !== null) return;
          var n = Math.max(1, Math.min(50, t - before)) / 16.67;
          before = t; // by elapsed time, as above
          at = Math.max(0, Math.min(max(), at + v * n));
          g.scrollLeft = at;
          v *= Math.pow(0.92, n);
          requestAnimationFrame(coast);
        });
      }
      addEventListener('pointerup', release);
      addEventListener('pointercancel', release);
    })();

    (function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]static\b/.test(location.search);
      var keep = function (k, v) {
        try {
          if (v === undefined) return sessionStorage.getItem(k);
          sessionStorage.setItem(k, v);
        } catch (e) {
          return null;
        }
      };
      var menu = document.querySelector('.sitenav__menu');
      if (menu) {
        var work = menu.querySelector('.viewall'),
          things = [menu.querySelector('.viewall__btn')].concat([].slice.call(menu.querySelectorAll(':scope > .pill')));
        var here =
            things.filter(function (t) {
              return t.hasAttribute('aria-current');
            })[0] || null,
          at = here;
        var glider = document.createElement('span');
        glider.className = 'sitenav__glider is-still';
        glider.setAttribute('aria-hidden', 'true');
        menu.appendChild(glider);
        menu.classList.add('has-glider');
        var put = function (el, still) {
          at = el;
          var gone =
            !el || (el === things[0] && work.classList.contains('is-open') && getComputedStyle(work).getPropertyValue('--viewall-flow').trim() === '1'); // Work has opened out in its place
          glider.classList.toggle('is-on', !gone);
          if (gone) return;
          var fresh = !glider.offsetWidth;
          glider.classList.toggle('is-still', !!still || fresh || reduce);
          var m = menu.getBoundingClientRect(),
            r = el.getBoundingClientRect();
          glider.style.width = r.width + 'px';
          glider.style.height = r.height + 'px';
          glider.style.transform = 'translate(' + (r.left - m.left) + 'px,' + (r.top - m.top) + 'px)';
        };
        var was = keep('navAt'),
          from = was !== null && things[+was] ? things[+was] : null;
        if (from && here && from !== here && !reduce) {
          put(from, true);
          setTimeout(function () {
            if (at === from) put(here);
          }, 160);
        } else put(here, true);
        things.forEach(function (t) {
          t.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'touch') put(t);
          });
          t.addEventListener('focus', function () {
            if (t.matches(':focus-visible')) put(t);
          });
          t.addEventListener('blur', function () {
            put(here);
          });
        });
        menu.addEventListener('pointerleave', function () {
          put(here);
        });
        if (window.ResizeObserver) {
          var ro = new ResizeObserver(function () {
            put(at, true);
          });
          ro.observe(menu);
          things.forEach(function (t) {
            ro.observe(t);
          });
        }
        new MutationObserver(function () {
          put(at);
        }).observe(work, { attributes: true, attributeFilter: ['class'] });
        if (document.fonts && document.fonts.ready)
          document.fonts.ready.then(function () {
            if (at === here) put(here, true);
          });
        addEventListener('pagehide', function () {
          keep('navAt', here ? things.indexOf(here) : -1);
        });
      }
      var homeNav = document.querySelector('.home .sitenav');
      if (homeNav) {
        var past = function () {
          homeNav.classList.toggle('is-past', scrollY > 60);
        };
        addEventListener('scroll', past, { passive: true });
        past();
      }
    })();
    (function () {
      var el = document.querySelector('[data-ny-time]');
      if (!el || !window.Intl) return;
      var show = function () {
        try {
          el.textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date());
        } catch (e) {
          return;
        }
        setTimeout(show, 60000 - (Date.now() % 60000)); // again as the minute turns
      };
      show();
    })();

    (function () {
      var nav = document.querySelector('[data-index]');
      if (!nav || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var art = nav.querySelector('.index__art'),
        plates = [].slice.call(art.children),
        rows = [].slice.call(nav.querySelectorAll('[data-index-row]'));
      var EASE = 'cubic-bezier(.22, 1, .36, 1)';
      var load = function () {
        plates.forEach(function (p) {
          var i = p.firstElementChild;
          if (i.dataset.src) {
            i.src = i.dataset.src;
            i.removeAttribute('data-src');
          }
        });
      };
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          if (
            es.some(function (e) {
              return e.isIntersecting;
            })
          ) {
            load();
            io.disconnect();
          }
        });
        io.observe(nav);
      } else load();
      var now = -1,
        on = false,
        x = 0,
        y = 0,
        r = 0,
        tx = 0,
        ty = 0,
        running = false,
        last = 0;
      function place() {
        art.style.setProperty('--x', x.toFixed(1) + 'px');
        art.style.setProperty('--y', y.toFixed(1) + 'px');
        art.style.setProperty('--r', r.toFixed(2) + 'deg');
      }
      function aim(cx, cy) {
        var b = nav.getBoundingClientRect(),
          h = art.offsetHeight;
        ty = Math.max(-24, Math.min(b.height - h + 24, cy - b.top - h / 2));
        tx = cx === null ? 0 : ((cx - b.left) / b.width - 0.5) * 24; // a slight drift with the pointer, never over the text
        if (reduce || !on) {
          x = tx;
          y = ty;
          r = 0;
          place();
          return;
        }
        if (!running) {
          running = true;
          last = performance.now();
          requestAnimationFrame(glide);
        }
      }
      function glide(t) {
        var k = 1 - Math.exp(-Math.max(1, Math.min(120, t - last)) / 130),
          dy = ty - y; // by elapsed time, so every screen glides alike
        last = t;
        x += (tx - x) * k;
        y += dy * k;
        r += (Math.max(-3, Math.min(3, dy * 0.035)) - r) * k; // leans into the move, then levels out
        place();
        if (Math.abs(dy) < 0.2 && Math.abs(tx - x) < 0.2 && Math.abs(r) < 0.02) {
          r = 0;
          place();
          running = false;
          return;
        }
        requestAnimationFrame(glide);
      }
      function show(k) {
        if (k === now && on) return;
        var from = now,
          next = plates[k];
        plates.forEach(function (p, i) {
          p.classList.toggle('is-on', i === k);
          p.classList.toggle('was-on', on && i === from && i !== k);
        });
        if (on && !reduce && next.animate && from !== k) {
          var down = k > from;
          next.animate([{ clipPath: down ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 650, easing: EASE });
          next.firstElementChild.animate([{ transform: 'translateY(' + (down ? 28 : -28) + 'px) scale(1.12)' }, { transform: 'none' }], {
            duration: 900,
            easing: EASE,
          });
        }
        now = k;
      }
      function hide() {
        on = false;
        art.classList.remove('is-on');
      }
      rows.forEach(function (row, k) {
        row.addEventListener('pointerenter', function (e) {
          if (e.pointerType === 'touch') return;
          load();
          show(k);
          aim(e.clientX, e.clientY);
          on = true;
          art.classList.add('is-on');
        });
        row.addEventListener('focus', function () {
          if (!row.matches(':focus-visible')) return;
          var b = row.getBoundingClientRect();
          load();
          show(k);
          aim(null, b.top + b.height / 2);
          on = true;
          art.classList.add('is-on');
        });
        row.addEventListener('blur', hide);
      });
      nav.addEventListener(
        'pointermove',
        function (e) {
          if (on && e.pointerType !== 'touch') aim(e.clientX, e.clientY);
        },
        { passive: true },
      );
      nav.addEventListener('pointerleave', hide);
    })();

    (function () {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var root = document.documentElement;
      var INTERACTIVE = 'a[href], button, [role="button"], label, select, summary, .choice, .gcard';
      var TEXT = 'input:not([type="radio"]):not([type="checkbox"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';
      var dot = document.createElement('div');
      dot.className = 'cursor';
      dot.setAttribute('aria-hidden', 'true');
      var label = document.createElement('span');
      label.className = 'cursor__label';
      dot.appendChild(label);
      document.body.appendChild(dot);
      var lastCard = null;
      root.classList.add('has-cursor');
      var x = -100,
        y = -100,
        cx = x,
        cy = y,
        shown = false,
        running = false,
        then = 0;
      function frame(t) {
        var k = reduce ? 1 : 1 - Math.exp(-Math.max(1, Math.min(50, t - then)) / 47); // by elapsed time: the same trail at 60 and 120Hz
        then = t;
        cx += (x - cx) * k;
        cy += (y - cy) * k;
        dot.style.transform = 'translate(' + cx.toFixed(1) + 'px, ' + cy.toFixed(1) + 'px)';
        if (Math.abs(x - cx) > 0.1 || Math.abs(y - cy) > 0.1) requestAnimationFrame(frame);
        else running = false;
      }
      document.addEventListener(
        'pointermove',
        function (e) {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          x = e.clientX;
          y = e.clientY;
          if (!shown) {
            shown = true;
            cx = x;
            cy = y;
            dot.classList.add('is-on');
          }
          update(e.target);
          if (!running) {
            running = true;
            then = performance.now();
            requestAnimationFrame(frame);
          }
        },
        { passive: true },
      );
      function update(target) {
        var t = target && target.closest ? target : null;
        var card = t && t.closest('.gallery .gcard');
        if (card && card !== lastCard) {
          // the circle carries the project's round logo, the one from its chip in the Work menu (Wes's own mark on Services and Read.me)
          var logo =
            document.querySelector('.viewall__menu a[href="' + card.getAttribute('href') + '"] .viewall__icon') || document.querySelector('.sitenav__mark--sm');
          label.innerHTML = logo ? logo.innerHTML : '';
        }
        lastCard = card;
        dot.classList.toggle('is-card', !!card);
        dot.classList.toggle('is-text', !!(t && t.closest(TEXT)));
        dot.classList.toggle('is-hover', !!(t && !card && !t.closest(TEXT) && t.closest(INTERACTIVE)));
      }
      var probe = false;
      addEventListener(
        'scroll',
        function () {
          if (!shown || probe) return;
          probe = true;
          requestAnimationFrame(function () {
            probe = false;
            update(document.elementFromPoint(x, y));
          });
        },
        { capture: true, passive: true },
      );
      document.addEventListener('pointerdown', function () {
        dot.classList.add('is-down');
      });
      document.addEventListener('pointerup', function () {
        dot.classList.remove('is-down');
      });
      document.documentElement.addEventListener('mouseleave', function () {
        shown = false;
        dot.classList.remove('is-on');
      });
      window.addEventListener('blur', function () {
        shown = false;
        dot.classList.remove('is-on');
      });
    })();
    return {
      R: R,
      cards: function () {
        return [].map.call(R.querySelectorAll('.gallery > .gcard'), function (c) {
          return { k: c.getAttribute('href').split('/').pop(), el: c, img: c.querySelector('.gcard__img'), h: c.querySelector('.gcard__title') };
        });
      },
      hello: function () {
        return [].filter.call(R.querySelectorAll('.hello'), function (h) {
          return h.offsetWidth;
        })[0];
      },
      still: function () {
        [].forEach.call(R.querySelectorAll('.gcard'), function (c) {
          c.classList.add('is-in', 'settled', 'is-ready');
        });
        R.classList.remove('m-focus', 'm-settle');
      },
      theme: function (t) {
        R.classList.add('theme-switching');
        R.dataset.theme = t;
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            R.classList.remove('theme-switching');
          });
        });
      },
    };
  }

  var U = '',
    NY = 'New York, NY';
  var D = [
    {
      k: 'etsy',
      v: 'sell',
      n: 'Etsy',
      c: 'Productivity',
      r: 'Sr. Staff Designer',
      l: NY,
      q: 'How might we build a seller’s professional studio, assisting every decision at the workshop?',
    },
    {
      k: 'instagram',
      v: 'share',
      n: 'Instagram',
      c: 'Extended Reality',
      r: 'Staff Designer',
      l: NY,
      q: 'How can we shape the next evolution of Instagram with spatial computing and extended reality?',
    },
    {
      k: 'duolingo',
      v: 'learn',
      n: 'Duolingo',
      c: 'AI & Learning',
      r: 'Staff Designer',
      l: NY,
      q: 'How can we evolve Duolingo’s premium product offering through AI and personalization?',
    },
    {
      k: 'spotify',
      v: 'listen',
      n: 'Spotify',
      c: 'Music Personalization',
      r: 'Lead Designer',
      l: NY,
      q: 'How might we leverage machine learning and personalization to discover new listening habits?',
    },
    {
      k: 'nike',
      v: 'run',
      n: 'Nike',
      c: 'Sports Personalization',
      r: 'Lead Designer',
      l: NY,
      q: 'How might we acquire, retain, and empower new runners and athletes on Nike Sport apps?',
    },
    {
      k: 'capitalone',
      v: 'bank',
      n: 'Capital One',
      c: 'Banking',
      r: 'Senior Designer',
      l: 'McLean, VA',
      q: 'How might we re-imagine banking and financial planning to fit the needs of every customer?',
    },
    {
      k: 'google',
      v: 'shop',
      n: 'Google',
      c: 'Shopping',
      r: 'Designer',
      l: 'Mountain View, CA',
      q: 'How can we improve the courier experience while growing the business with better service?',
    },
    {
      k: 'playstation',
      v: 'play',
      n: 'PlayStation',
      c: 'Gaming',
      r: 'Designer',
      l: 'San Francisco, CA',
      q: 'How might we make streaming a video game just as simple as streaming a movie?',
    },
    { k: 'services', n: 'Services', c: 'Start an inquiry', photo: 1 },
    { k: 'me', n: 'Read.me', c: 'About', photo: 1 },
  ];
  var N = 8,
    ALL = 10,
    BIO = 'I am a designer from the Bay Area 🌉, went to school in DC 🏛️, started out in LA 🌴, currently based in NYC\u00a0🗽';
  var HELLOS = [
    'Hello world',
    'Bonjour le monde',
    'Hola Mundo',
    'Hallo Welt',
    'Ciao Mondo',
    'こんにちは 世界',
    '你好 世界',
    '안녕하세요 세계',
    'नमस्ते दुनिया',
    'Olá Mundo',
    'হ্যালো বিশ্ব',
    'Привет мир',
    'Merhaba Dünya',
    'Xin chào Thế giới',
    'Hej världen',
  ];
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s, r) {
      return (r || document).querySelector(s);
    },
    $$ = function (s, r) {
      return [].slice.call((r || document).querySelectorAll(s));
    };
  var clamp = function (v, a, b) {
      return Math.max(a, Math.min(b, v));
    },
    rad = Math.PI / 180,
    F = function (n) {
      return n.toFixed(2);
    };
  var root = document.documentElement,
    body = document.body,
    stage = $('#stage'),
    dock = $('#dock'),
    apps = $('#apps'),
    ogH = $('#og'),
    live = $('#live'),
    skyE = $('.sky');
  var el = function (t, c, h) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (h != null) e.innerHTML = h;
    return e;
  };
  var ARR =
    '<svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 10.5l8-8M4 2.5h6.5V9"/></svg>';
  var BR = {
      etsy: '#F36302',
      instagram: '#F5017C',
      duolingo: '#9069CD',
      spotify: '#1DB954',
      nike: '#BE854D',
      capitalone: '#004977',
      google: '#B65885',
      playstation: '#0FBDF0',
      services: '#8C78A4',
      me: '#8C78A4',
    },
    FX = [0.5, 0.44, 0.42, 0.5, 0.6, 0.62, 0.49, 0.68]; // FX: the part of each artwork worth keeping when a card crops it

  /* ---------- elements ---------- */
  var cards = D.map(function (d, i) {
    var a = el('a', 'card c-' + d.k + (d.photo ? ' ph' : ''));
    a.href = U + d.k;
    a.dataset.i = i;
    a.draggable = false;
    a.setAttribute('aria-label', d.photo ? d.n + ', ' + d.c : [d.n, d.c, d.r, d.l].join(', '));
    var bg = el('span', 'bg'),
      face = el('span', 'face'),
      art,
      more,
      go = el('span', 'go', ARR),
      bk = el('span', 'back', '<i></i>'),
      ic = el('span', 'ic', d.photo ? '' : '<img src="' + A[d.k + '-i'] + '" alt="">'),
      nm = el('span', 'name sf', '<span>' + d.n + '</span>'),
      mt = el('span', 'meta', d.c);
    bg.appendChild(face);
    if (d.photo)
      [
        ['fl', d.k],
        ['fd', d.k === 'services' ? 'services-dark' : 'me'],
      ].forEach(function (p) {
        var im = el('img', 'photo ' + p[0]);
        im.src = A[p[1]];
        im.alt = '';
        im.draggable = false;
        bg.appendChild(im);
      });
    else {
      art = el('img', 'art');
      art.src = A[d.k];
      art.alt = '';
      art.draggable = false;
      bg.appendChild(art);
      more = el('span', 'more', '<span>' + d.q + '</span><span class="btn">View project</span>');
      bg.appendChild(more);
      bg.appendChild(go);
    }
    bg.appendChild(bk);
    [bg, nm, mt].concat(d.photo ? [] : ic).forEach(function (e) {
      a.appendChild(e);
    });
    return {
      i: i,
      d: d,
      el: a,
      bg: bg,
      face: face,
      art: art,
      more: more,
      go: go,
      bk: bk,
      ic: ic,
      nm: nm,
      mt: mt,
      col: BR[d.k],
      s: null,
      T: null,
      z: 0,
      at: 0,
      thr: 0,
      last: {},
      rx: 0,
      ry: 0,
    };
  });
  var hello = el(
    'div',
    'hello sf',
    '<span class="sr">Hello world</span><span aria-hidden="true"><span class="ty">Hello world</span><span class="caret">|</span></span>',
  );
  var voice = el('div', 'voice off', '<p class="bio"><b>Wesley Haines, Product Designer. </b>' + BIO + '</p><p class="ask" aria-hidden="true"></p>'),
    ask = $('.ask', voice),
    bioP = $('.bio', voice);
  var sent = el('p', 'sent sf'),
    words = [],
    slots = [];
  var dots = el(
    'div',
    'dots',
    D.slice(0, N)
      .map(function (d) {
        return '<i class="c-' + d.k + '"></i>';
      })
      .join(''),
  );
  dots.setAttribute('aria-hidden', 'true');
  var dotE = $$('i', dots);
  var lh = el(
    'div',
    'lh',
    '<h2>Selected work</h2><a class="link" href="' +
      U +
      'services#inquiry">Start an inquiry<svg width="15" height="12" viewBox="0 0 15 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h12.5M9 1.5 13.5 6 9 10.5"/></svg></a>',
  );
  var rows = D.slice(0, N).map(function (d) {
    var r = el('div', 'row c-' + d.k, '<span>' + d.c + '</span><span>' + d.r + '</span><span>' + d.l + '</span>');
    r.setAttribute('aria-hidden', 'true');
    return r;
  });
  var foot = el(
    'footer',
    'foot',
    '<div><a class="link" href="mailto:ahaines90@gmail.com">Email</a><a class="link" href="https://www.linkedin.com/in/wesleyhaines/" target="_blank" rel="noopener">LinkedIn</a><a class="link" href="' +
      U +
      'cv">CV</a></div><span class="clock"></span><span>Wesley Haines © 2026</span>',
  );
  var focus = el('section', 'focus');
  focus.setAttribute('aria-label', 'Project');
  var orb = el('div', 'orb', '<i></i>'), // the sunburst that Orbit turns around
    strings = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), // what Chimes hangs from
    lines = D.slice(0, N).map(function () {
      return strings.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
    });
  strings.setAttribute('class', 'strings');
  [orb, strings].forEach(function (e) {
    e.setAttribute('aria-hidden', 'true');
    stage.appendChild(e);
  });
  [sent, hello, voice].concat(rows).forEach(function (e) {
    stage.appendChild(e);
  });
  cards.forEach(function (c) {
    stage.appendChild(c.el);
  });
  [dots, lh, foot, focus].forEach(function (e) {
    stage.appendChild(e);
  });
  D.slice(0, N).forEach(function (d, i) {
    var b = el('button', '', '<img src="' + A[d.k + '-i'] + '" alt="" draggable="false">');
    b.type = 'button';
    b.dataset.i = i;
    b.title = d.n;
    b.setAttribute('aria-label', d.n);
    b.style.setProperty('--d', i);
    apps.appendChild(b);
  });
  var appB = $$('button', apps),
    workB = $('.work', dock),
    allB = $('.all', dock),
    tabs = $$('a.t', dock);

  /* ---------- state ---------- */
  var OGC = '',
    api = {},
    V = {},
    G = {},
    HB = {},
    VB = {},
    cur = 'sentence',
    sel = 0,
    hov = -1,
    offT = 0,
    RD = 12,
    DP = 1,
    open = -1,
    prev = -1,
    prevT = 0,
    drag = null,
    down = null,
    sy = 0,
    P = { x: 0, cy: 0, lx: 0.5, ly: 0.5, on: false },
    NW = [],
    MW = [],
    ratio = [],
    iconR = [],
    iconH = [],
    car = { t: 0, g: 0 },
    piled = true,
    ready = false,
    kb = false,
    FY = { x: 0, y: 0, h: 0 },
    soften = 0,
    frames = 0,
    bare = false;
  var KEYS = [
    'x',
    'y',
    'w',
    'h',
    'r',
    'rad',
    'o',
    'fa',
    'ax',
    'ay',
    'aw',
    'ar',
    'nx',
    'ny',
    'ns',
    'nr',
    'no',
    'mdx',
    'mdy',
    'mo',
    'go',
    'qo',
    'st',
    'ix',
    'iy',
    'sh',
    'att',
    'bob',
    'fl',
  ];
  var HARD = ['x', 'y', 'r', 'nx', 'ny', 'nr'],
    HARD2 = HARD.concat(['w', 'h', 'rad', 'ax', 'ay', 'aw', 'ns', 'fl']); // what a simulation decides outright, at once and after the cards have landed
  var FAST = { o: 1, no: 1, mo: 1, go: 1, qo: 1 };
  function T0(o) {
    var t = {
      x: 0,
      y: 0,
      w: 100,
      h: 100,
      r: 0,
      rad: RD,
      o: 1,
      fa: 1,
      ax: 0,
      ay: 0,
      aw: 80,
      ar: 0,
      nx: 0,
      ny: 0,
      ns: 40,
      nr: 0,
      no: 1,
      mdx: 2,
      mdy: 44,
      mo: 0,
      go: 0,
      qo: 0,
      st: 0,
      ix: 0,
      iy: 0,
      sh: 0,
      att: 1,
      bob: 0,
      fl: 0,
      z: 1,
      tilt: 0,
    };
    for (var k in o) t[k] = o[k];
    return t;
  }
  function artIn(t, i, x0, y0, w, h) {
    t.aw = Math.min(w, h * ratio[i]);
    t.ax = x0 + w / 2 - t.w / 2;
    t.ay = y0 + h / 2 - t.h / 2;
    return t;
  } // fit the art in a box, in card px
  function nameAt(t, lx, ly, ns, nr) {
    var a = t.r * rad,
      dx = lx - t.w / 2,
      dy = ly - t.h / 2,
      c = Math.cos(a),
      s = Math.sin(a);
    t.nx = t.x + dx * c - dy * s;
    t.ny = t.y + dx * s + dy * c;
    t.ns = ns;
    t.nr = t.r + (nr || 0);
    t.mdy = ns * 1.05 + 3;
    return t;
  }
  function over(t, x, y, w, h) {
    return x < t.x + t.w + 5 && x + w > t.x - 5 && y < t.y + t.h * 0.98 && y + h > t.y + t.h * 0.06;
  }
  function midX(i, w, ns) {
    return (w - (NW[i] - 0.08) * ns) / 2 - ns * 0.015;
  } // where a name starts when it is centered, the way the live cards set it
  function midMeta(t, i) {
    t.mdx = ((NW[i] - 0.08) * t.ns - MW[i]) / 2;
    return t;
  }
  function moreH(i, w) {
    var c = cards[i];
    if (c.mw !== w) {
      c.more.style.width = w + 'px';
      c.mw = w;
      c.mh = c.more.offsetHeight;
    }
    return c.mh;
  }
  function P_y() {
    return P.cy + sy;
  }
  function maxNW() {
    return Math.max.apply(null, NW.slice(0, N));
  }
  function fs0() {
    return V.W > 2100 ? 21 : 16;
  }
  function voiceH(w) {
    voice.style.width = w + 'px';
    voice.style.fontSize = fs0() + 'px';
    return bioP.offsetHeight;
  }

  /* ---------- shared by the layouts to play with ---------- */
  var touching = false; // a finger is on a card
  // the greeting and intro in the middle, at the top
  function crown() {
    var ph = V.phone,
      hs = ph ? clamp(V.H * 0.1, 58, 92) : clamp(Math.min(V.W * 0.13, V.H * 0.21), 84, 260),
      vw = ph ? V.W - 44 : Math.min(520, V.W - 80),
      y = V.top + (ph ? (V.sb ? 40 : 0) : -22);
    HB = { x: V.W / 2, y: y, s: hs, ax: 0.5, max: V.W - 40 };
    VB = { x: (V.W - vw) / 2, y: y + hs * 1.06 + 6, w: vw, a: 'center' };
    return VB.y + voiceH(vw);
  }
  // the greeting on the left and the intro on the right, on one line at the top (one under the other on phones)
  function shelf() {
    var ph = V.phone,
      W = V.W,
      hs = ph ? clamp(Math.min(W * 0.2, V.H * 0.095), 54, 84) : clamp(Math.min(W * 0.092, V.H * 0.15), 72, 170),
      vw = ph ? W - 2 * V.m : 340,
      vh = voiceH(vw);
    HB = { x: V.m, y: ph ? V.top : V.top - 14, s: hs, ax: 0, max: ph ? W - V.m - (V.sb ? V.sb + 8 : V.m) : W - 2 * V.m - vw - 24 };
    VB = ph ? { x: V.m, y: V.top + hs + 8, w: vw, a: 'left' } : { x: W - V.m - vw, y: HB.y + hs * 0.94 - vh, w: vw, a: 'left' };
    return ph ? VB.y + vh : HB.y + hs * 1.1;
  }
  // either side of the menu, as with the sentence; answers with the height that is left above
  function beside() {
    var ph = V.phone,
      W = V.W,
      bar = W >= 1080,
      vw = ph ? W - 2 * V.m : W > 2100 ? 400 : 300,
      vh = voiceH(vw),
      hs = ph ? 34 : bar ? 48 : 56,
      row = ph ? hs + 6 + vh : Math.max(hs, vh),
      y = bar ? V.H - 50 - row / 2 : V.H - V.bot - row - (ph ? 2 : 6);
    HB = { x: V.m - 2, y: ph ? y : y + row / 2 - hs * 0.53, s: hs, ax: 0, max: ph ? W - 32 : bar ? W / 2 - V.m - 200 : W - vw - 60 };
    VB = { x: ph ? V.m : W - V.m - vw, y: ph ? y + hs + 6 : y + (row - vh) / 2, w: vw, a: ph ? 'left' : 'right' };
    return bar ? V.H - V.bot + 4 : y - 10;
  }
  // the frontmost card under a point, turned cards included
  function inside(x, y) {
    var best = -1,
      z = -1;
    for (var i = 0; i < N; i++) {
      var c = cards[i],
        s = c.s,
        a = -s.r.v * rad,
        dx = x - s.x.v,
        dy = y - s.y.v,
        u = dx * Math.cos(a) - dy * Math.sin(a),
        v = dx * Math.sin(a) + dy * Math.cos(a);
      if (Math.abs(u) < (s.w.v / 2) * Math.cos(s.fl.v * rad) && Math.abs(v) < s.h.v / 2 && c.z >= z) {
        best = i;
        z = c.z;
      }
    }
    return best;
  }
  /* A heap of rounded blocks. Each small step moves them, pushes apart what overlaps, and reads the speed back from how far they
     really went; bounce and grip are then settled where they touch. */
  function heap(b, dt, held) {
    var n = 6,
      h = dt / n,
      R = V.phone ? 16 : 24,
      live = b.filter(function (o) {
        return o.on;
      }),
      turn = function (o, rx, ry, nx, ny) {
        return rx * ny - ry * nx;
      },
      corners = function (o) {
        var c = Math.cos(o.a),
          s = Math.sin(o.a),
          x = o.W / 2 - R,
          y = o.H / 2 - R;
        return [
          [x, y],
          [-x, y],
          [-x, -y],
          [x, -y],
        ].map(function (p) {
          return [o.x + p[0] * c - p[1] * s, o.y + p[0] * s + p[1] * c];
        });
      },
      speed = function (o, rx, ry) {
        return [o.vx - o.w * ry, o.vy + o.w * rx];
      };
    while (n--) {
      var hits = [];
      live.forEach(function (o) {
        o.vy += 2500 * h;
        if (Math.abs(o.vx) + Math.abs(o.vy) > 70) o.w -= Math.sin(o.a) * 24 * h; // bottom-heavy, so most land the right way up
        o.px = o.x;
        o.py = o.y;
        o.pa = o.a;
        o.x += o.vx * h;
        o.y += o.vy * h;
        o.a += o.w * h;
      });
      if (held && held.o.on) {
        var o = held.o,
          c = Math.cos(o.a),
          s = Math.sin(o.a),
          rx = held.lx * c - held.ly * s,
          ry = held.lx * s + held.ly * c,
          ew = Math.abs(c) * (o.W / 2 - R) + Math.abs(s) * (o.H / 2 - R) + R,
          eh = Math.abs(s) * (o.W / 2 - R) + Math.abs(c) * (o.H / 2 - R) + R,
          ex = clamp(P.x - rx, G.l + ew, G.r - ew) - o.x, // it stays on the page, however far the hand goes
          ey = clamp(P_y() - ry, eh + 8, G.f - eh + 8) - o.y,
          l = Math.hypot(ex, ey);
        if (l > 0.01) {
          ex /= l;
          ey /= l;
          var t = turn(o, rx, ry, ex, ey),
            q = (Math.min(l, 90) * 0.16) / (o.im + o.ii * t * t);
          o.x += ex * q * o.im;
          o.y += ey * q * o.im;
          o.a += t * q * o.ii;
        }
      }
      // push a out of b (or out of a wall) along n, at the point p
      var push = function (a, z, px, py, nx, ny, d) {
        d = Math.min(d, 7);
        var ax = px - a.x,
          ay = py - a.y,
          ta = turn(a, ax, ay, nx, ny),
          w = a.im + a.ii * ta * ta,
          bx = 0,
          by = 0,
          tb = 0;
        if (z) {
          bx = px - z.x;
          by = py - z.y;
          tb = turn(z, bx, by, nx, ny);
          w += z.im + z.ii * tb * tb;
        }
        var q = (d * 0.8) / w,
          va = speed(a, ax, ay),
          vb = z ? speed(z, bx, by) : [0, 0];
        a.x -= nx * q * a.im;
        a.y -= ny * q * a.im;
        a.a -= ta * q * a.ii;
        if (z) {
          z.x += nx * q * z.im;
          z.y += ny * q * z.im;
          z.a += tb * q * z.ii;
        }
        hits.push([a, z, ax, ay, bx, by, nx, ny, q, (vb[0] - va[0]) * nx + (vb[1] - va[1]) * ny]);
      };
      live.forEach(function (o) {
        corners(o).forEach(function (p) {
          if (p[1] + R > G.f) push(o, null, p[0], p[1] + R, 0, 1, p[1] + R - G.f);
          if (p[0] - R < G.l) push(o, null, p[0] - R, p[1], -1, 0, G.l - p[0] + R);
          if (p[0] + R > G.r) push(o, null, p[0] + R, p[1], 1, 0, p[0] + R - G.r);
        });
      });
      for (var i = 0; i < live.length; i++)
        for (var j = i + 1; j < live.length; j++) {
          var A = live[i],
            B = live[j],
            dx = B.x - A.x,
            dy = B.y - A.y;
          if (dx * dx + dy * dy > Math.pow((Math.hypot(A.W, A.H) + Math.hypot(B.W, B.H)) / 2, 2)) continue;
          var ca = corners(A),
            cb = corners(B),
            best = null;
          [A.a, A.a + Math.PI / 2, B.a, B.a + Math.PI / 2].every(function (g) {
            var nx = Math.cos(g),
              ny = Math.sin(g);
            if (nx * dx + ny * dy < 0) {
              nx = -nx;
              ny = -ny;
            }
            var hi = -1e9,
              lo = 1e9;
            ca.forEach(function (p) {
              hi = Math.max(hi, p[0] * nx + p[1] * ny);
            });
            cb.forEach(function (p) {
              lo = Math.min(lo, p[0] * nx + p[1] * ny);
            });
            hi += R;
            lo -= R;
            if (hi <= lo) return false;
            if (!best || hi - lo < best.d - 0.2) best = { d: hi - lo, nx: nx, ny: ny, hi: hi, lo: lo };
            return true;
          }) || (best = null);
          if (!best) continue;
          var nx = best.nx,
            ny = best.ny,
            within = function (o, p) {
              var c = Math.cos(o.a),
                s = Math.sin(o.a),
                x = p[0] - o.x,
                y = p[1] - o.y;
              return Math.abs(x * c + y * s) < o.W / 2 + 1 && Math.abs(-x * s + y * c) < o.H / 2 + 1;
            },
            any = false;
          cb.forEach(function (p) {
            var q = [p[0] - nx * R, p[1] - ny * R],
              d = best.hi - (q[0] * nx + q[1] * ny);
            if (d > 0 && within(A, q)) {
              any = true;
              push(A, B, q[0], q[1], nx, ny, d);
            }
          });
          ca.forEach(function (p) {
            var q = [p[0] + nx * R, p[1] + ny * R],
              d = q[0] * nx + q[1] * ny - best.lo;
            if (d > 0 && within(B, q)) {
              any = true;
              push(A, B, q[0], q[1], nx, ny, d);
            }
          });
        }
      live.forEach(function (o) {
        o.vx = clamp((o.x - o.px) / h, -3200, 3200);
        o.vy = clamp((o.y - o.py) / h, -3200, 3200);
        o.w = clamp((o.a - o.pa) / h, -14, 14) * 0.9985;
      });
      hits.forEach(function (k) {
        var a = k[0],
          z = k[1],
          nx = k[6],
          ny = k[7],
          va = speed(a, k[2], k[3]),
          vb = z ? speed(z, k[4], k[5]) : [0, 0],
          rx = vb[0] - va[0],
          ry = vb[1] - va[1],
          kick = function (ux, uy, dv) {
            var ta = turn(a, k[2], k[3], ux, uy),
              tb = z ? turn(z, k[4], k[5], ux, uy) : 0,
              p = dv / (a.im + a.ii * ta * ta + (z ? z.im + z.ii * tb * tb : 0));
            a.vx -= ux * p * a.im;
            a.vy -= uy * p * a.im;
            a.w -= ta * p * a.ii;
            if (z) {
              z.vx += ux * p * z.im;
              z.vy += uy * p * z.im;
              z.w += tb * p * z.ii;
            }
          },
          vn = rx * nx + ry * ny,
          want = k[9] < -150 ? -k[9] * 0.3 : 0,
          tx = rx - vn * nx,
          ty = ry - vn * ny,
          vt = Math.hypot(tx, ty);
        kick(nx, ny, want - vn);
        if (vt > 0.01) kick(tx / vt, ty / vt, -Math.min(vt, vt * 0.22 + 3));
      });
    }
    live.forEach(function (o) {
      var e = Math.abs(Math.cos(o.a)) * (o.W / 2 - R) + Math.abs(Math.sin(o.a)) * (o.H / 2 - R) + R + 4;
      o.x = clamp(o.x, e, V.W - e); // even a hard shove leaves it on the page
    });
  }
  /* ---------- the layouts: nine on this engine, and the original home ---------- */
  // geo() measures once per size, place() runs every frame and returns where everything wants to be.
  var LAY = {
    gallery: {
      sticky: true,
      geo: function () {
        var W = V.W,
          H = V.H,
          m = V.m,
          i,
          g;
        if (V.phone) {
          var hs = clamp(Math.min(W * 0.2, H * 0.095), 54, 84),
            vw = W - 2 * m;
          HB = { x: m, y: V.top, s: hs, ax: 0, max: W - m - (V.sb ? V.sb + 8 : m) };
          VB = { x: m, y: V.top + hs + 8, w: vw, a: 'left' };
          var y0 = VB.y + voiceH(vw) + 18,
            cw = Math.min(W * 0.77, 330);
          G = { cw: cw, y0: y0, h: H - V.bot - 22 - y0, mh: [] };
          for (i = 0; i < N; i++) G.mh.push(moreH(i, cw - 24));
          dots.style.cssText = 'left:0;width:' + W + 'px;top:' + (H - V.bot - 10) + 'px';
          return;
        }
        var hs2 = clamp(Math.min(W * (V.wide ? 0.092 : 0.125), H * 0.17), 76, 184),
          span = W - 2 * m;
        g = V.wide ? 8 : 10;
        var ow = clamp(span * (V.wide ? 0.25 : 0.4), 300, W > 2100 ? 660 : 480),
          rw = (span - ow - g * (V.wide ? 7 : 3)) / (V.wide ? 7 : 3),
          nc = V.wide ? (2 * rw + g < 340 ? 3 : 2) : 0,
          bw = V.wide ? nc * rw + (nc - 1) * g : 320,
          bh = voiceH(bw),
          gy = V.top + Math.max(hs2, bh) + (W > 1500 ? 32 : 22);
        HB = { x: m - 3, y: gy - hs2 - (W > 1500 ? 22 : 14), s: hs2, ax: 0, max: span - bw - 24 };
        VB = { x: W - m - bw, y: gy - bh - (W > 1500 ? 30 : 20), w: bw, a: 'left' };
        G = { g: g, gy: gy, ow: ow, rows: V.wide ? 1 : 2, mh: [] };
        G.rh = (H - V.bot - gy - g * (G.rows - 1)) / G.rows;
        for (i = 0; i < N; i++) G.mh.push(moreH(i, ow - 24));
      },
      place: function () {
        var W = V.W,
          H = V.H,
          m = V.m,
          out = [],
          i,
          g = G.g;
        if (V.phone) {
          for (i = 0; i < N; i++) {
            var d = i - car.t,
              ad = Math.min(1, Math.abs(d)),
              s = 1 - ad * 0.07,
              t = T0({ x: W / 2 + d * (G.cw + 4), y: G.y0 + G.h / 2, w: G.cw * s, h: G.h * s, z: 20 - Math.abs(i - sel) }),
              mh = G.mh[i],
              ns = 56;
            artIn(t, i, t.w * 0.07, 18, t.w * 0.86, t.h - mh - ns - 58);
            t.ax += d * 42;
            t.ar = d * 4;
            nameAt(t, midX(i, t.w, ns), t.h - 12 - mh - 10 - ns, ns);
            t.qo = 1 - ad;
            out.push(t);
          }
          return out;
        }
        var per = N / G.rows,
          rh = G.rh,
          span = W - 2 * m;
        for (var r = 0; r < G.rows; r++) {
          var has = Math.floor(sel / per) === r,
            ow = has ? G.ow : 0,
            rw = has ? (span - ow - g * (per - 1)) / (per - 1) : (span - g * (per - 1)) / per,
            x = m;
          for (var j = 0; j < per; j++) {
            i = r * per + j;
            var on = i === sel,
              w = on ? ow : rw,
              t2 = T0({ x: x + w / 2, y: G.gy + r * (rh + g) + rh / 2, w: w, h: rh, z: on ? 12 : 4, tilt: on ? 0.8 : 0 });
            if (on) {
              var n1 = Math.min(W > 2100 ? 84 : W > 1500 ? 64 : 52, rh * 0.15);
              artIn(t2, i, ow * 0.06, 20, ow * 0.88, rh - G.mh[i] - n1 - 58);
              nameAt(t2, midX(i, w, n1), rh - 12 - G.mh[i] - 4 - n1 * 1.15, n1);
              t2.qo = 1;
              t2.go = V.wide ? 0 : 1;
            } else if (V.wide) {
              var n2 = Math.min(w * 0.52, (rh * 0.5) / maxNW());
              artIn(t2, i, w * 0.08, rh * 0.05, w * 0.84, rh * 0.36);
              nameAt(t2, (w - n2 * 1.04) / 2, rh - 18, n2, -90);
            } else {
              var n3 = Math.min(50, (w - 34) / maxNW());
              artIn(t2, i, w * 0.09, rh * 0.07, w * 0.82, rh * 0.9 - n3 - 52);
              nameAt(t2, midX(i, w, n3), rh - 20 - n3 - 20, n3);
              midMeta(t2, i);
              t2.mo = MW[i] > w - 16 ? 0 : 1;
            }
            out.push(t2);
            x += w + g;
          }
        }
        return out;
      },
    },

    deck: {
      gather: true,
      q: true,
      geo: function () {
        var W = V.W,
          H = V.H,
          ph = V.phone,
          wide = V.wide,
          y0 = ph ? V.top + (bare ? 0 : 50) : V.ctr,
          hs = ph ? clamp(H * 0.084, 52, 74) : Math.min(W * (wide ? 0.135 : 0.18), H * (wide ? 0.225 : 0.15), 260),
          vw = ph ? W - 44 : Math.min(560, W - 80),
          vy = y0 + hs * (ph ? 1.02 : 1.07) + (ph ? 6 : 10),
          vb = vy + voiceH(vw);
        HB = { x: W / 2, y: y0, s: hs, ax: 0.5, max: ph ? W - 32 : W - 2 * (V.m + (W < 1080 ? 170 : 272)) };
        VB = { x: (W - vw) / 2, y: vy, w: vw, a: 'center' };
        G = {};
        if (ph) {
          G.top = vb + 16;
          var av = H - V.bot + 8 - G.top;
          G.p = clamp(av * 0.088, 40, 60);
          G.oh = av - G.p * 7;
          G.ns = Math.min(36, G.p * 0.72);
        } else if (wide) {
          G.top = vb + clamp(H * 0.07, 34, 80);
          G.cw = Math.min(W * 0.162, H * 0.34);
          G.ch = Math.max(G.cw * 1.6, H - G.top + 70);
          G.R = W * 2.3;
          G.sp = Math.min(G.cw * 0.84, (W - G.cw - G.ch * 0.17 - 20) / 7);
          G.vis = H - G.top - (W > 1500 ? 96 : 86);
        } else {
          G.top = vb + 34;
          G.rh = (H - V.bot - G.top + 44) / 2;
          G.ch = G.rh + 30;
          G.cw = W * 0.285;
          G.sp = (W - G.cw - 60) / 3;
          G.R = W * 2.6;
          G.vis = G.rh - 16;
        }
        G.lift = Math.min(H * 0.04, G.top - vb - 14);
      },
      // One fan. The span never changes: when a card is lifted its neighbours close up, so the end cards stay on screen.
      fan: function (ids, top, ch, vis, out, z0) {
        var n = ids.length,
          cx = V.W / 2,
          sp = G.sp,
          cw = G.cw,
          R = G.R,
          h = ids.indexOf(hov),
          lift = h >= 0,
          cwh = cw * 1.18,
          rest = sp,
          shown = sp;
        if (lift) {
          if (h < n - 1) {
            shown = cwh * 0.985;
            rest = (sp * (n - 1) - shown) / (n - 2);
          } else rest = (sp * (n - 1) - (cwh - cw)) / (n - 1);
        }
        var X = cx - (sp * (n - 1) + cw) / 2,
          sway = P.on && !RM ? (P.lx - 0.5) * 1.3 : 0,
          dn = Math.min(58, (sp - 22) / 3.9);
        ids.forEach(function (i, j) {
          var is = lift && j === h,
            w = is ? cwh : cw,
            x = X + w / 2,
            a = Math.asin(clamp((x - cx) / R, -1, 1)),
            strip = j === n - 1 ? w : j === h ? shown : rest,
            t = T0({ x: x, y: top + ch / 2 + R * (1 - Math.cos(a)), w: w, h: ch, r: a / rad + sway, z: z0 + j, sh: 1, bob: 3.5, tilt: is ? 1 : 0 });
          if (is) {
            t.h = ch * 1.05;
            t.y = top - G.lift + t.h / 2;
            t.r *= 0.12;
            t.z = z0 + (V.wide || z0 > 5 ? 20 : n);
            t.sh = 1.9;
            var RE = x + w / 2;
            t.bob = 0;
            t.mo = 1;
            t.go = 1;
            t.st = 1;
          }
          if (is) G.re = RE;
          var nx = 18;
          if (lift && j === h + 1) nx = Math.max(18, G.re + 12 - (x - (w / 2) * Math.cos(t.r * rad) + (ch / 2 - 46) * Math.sin(t.r * rad)));
          var ns = is ? Math.min(64, (w - 78) / NW[i]) : lift && j < n - 1 ? Math.min(dn, (strip - 28 - nx) / NW[i]) : dn,
            ay = 16 + ns + (is ? 34 : 12),
            vs = j === n - 1 ? w : strip,
            aw = is ? w * 0.9 : Math.min(vs * 0.84, sp * (j === n - 1 ? 1 : 0.88));
          artIn(t, i, is ? w * 0.05 : (vs - aw) * 0.48 + (nx - 18) * 0.3, ay, aw, Math.max(80, (vis - ay) * (is ? 0.96 : 0.84) + (is ? G.lift : 0)));
          t.ar = is ? 0 : -2;
          t.ix = w / 2 - 38;
          t.iy = -t.h / 2 + vis * 0.94;
          nameAt(t, nx, 16, ns);
          out[i] = t;
          X += strip;
        });
      },
      place: function () {
        var W = V.W,
          out = [],
          i,
          g = G;
        if (V.phone) {
          var y = g.top;
          for (i = 0; i < N; i++) {
            var on = i === sel,
              hh = on ? g.oh : g.p,
              ex = i < N - 1 ? 26 : 0,
              t = T0({ x: W / 2, y: y + (hh + ex) / 2, w: W - 16, h: hh + ex, z: i + 1, sh: 0.5, mo: 1, go: on ? 1 : 0 });
            artIn(t, i, (W - 16) * 0.12, g.p - 2, (W - 16) * 0.76, g.oh - g.p - 6);
            if (!on) t.ay += 26;
            nameAt(t, 18, (g.p - g.ns) / 2, g.ns);
            t.mdx = W - 16 - 36 - MW[i];
            t.mdy = g.ns * 0.5 - 8;
            out.push(t);
            y += hh;
          }
          return out;
        }
        if (V.wide) this.fan([0, 1, 2, 3, 4, 5, 6, 7], g.top, g.ch, g.vis, out, 1);
        else {
          this.fan([0, 1, 2, 3], g.top, g.ch, g.vis, out, 1);
          this.fan([4, 5, 6, 7], g.top + g.rh, g.ch + 90, g.vis, out, 10);
        }
        return out;
      },
    },

    sentence: {
      q: true,
      geo: function () {
        // the home: greeting and intro sit either side of the nav, as on the live site, and the sentence gets the rest
        var ph = V.phone,
          bar = V.W >= 1080,
          xx = V.W > 2100,
          W = V.W - 2 * V.m - (ph ? 0 : 4),
          vw = ph ? W : xx ? 400 : 300,
          vh = voiceH(vw),
          hs = ph ? 32 : xx ? 84 : V.W > 1500 ? 64 : bar ? 48 : 56,
          rowH = ph ? vh : Math.max(hs, vh),
          gap = bar ? 0 : ph ? 14 : clamp(V.H * 0.03, 16, 34),
          tp = V.top + (ph ? 54 : 0),
          H = V.H - tp - V.bot - (bar ? clamp(V.H * 0.022, 10, 30) : rowH + gap),
          real = theSentence(),
          f = setSentence(W, H, ph ? 96 : V.wide ? V.W * 0.13 : 150, real),
          lh = clamp(H / f.n / f.s, 1, ph ? 1.06 : 1.12),
          h = f.n * f.s * lh,
          top = tp + (H - h) * (bar ? 0.42 : 0.4),
          ry = bar ? V.H - 50 : top + h + gap + rowH / 2;
        sent.style.left = V.m + 'px';
        sent.style.top = top + 'px';
        sent.style.lineHeight = f.s * lh + 'px';
        HB = ph
          ? { x: V.m - 1, y: V.top + 7, s: hs, ax: 0, max: W - V.sb - 4 }
          : { x: V.m - 2, y: ry - hs * 0.53, s: hs, ax: 0, max: bar ? V.W / 2 - V.m - 200 : W - vw - 40 };
        VB = ph ? { x: V.m + 1, y: top + h + gap, w: vw, a: 'left' } : { x: V.W - V.m - vw, y: ry - vh / 2, w: vw, a: 'right' };
        if (real) {
          lh = real.lh / f.s;
          top = matchSentence(real);
          if (real.hello) HB = { x: real.hello.x, y: real.hello.y, s: real.hello.s, ax: 0, max: HB.max };
          if (real.bio) VB = { x: real.bio.x, y: real.bio.y, w: real.bio.w, a: VB.a, s: real.bio.s };
        }
        G = { slots: [], words: [], lh: f.s * lh };
        slots.forEach(function (s, i) {
          var x = 0,
            y = 0,
            e = s;
          while (e && e !== sent) {
            x += e.offsetLeft;
            y += e.offsetTop;
            e = e.offsetParent;
          }
          G.slots.push({ x: V.m + x + s.offsetWidth / 2, y: top + y + s.offsetHeight / 2, w: s.offsetWidth, h: s.offsetHeight });
          var w = words[i];
          x = 0;
          y = 0;
          e = w;
          while (e && e !== sent) {
            x += e.offsetLeft;
            y += e.offsetTop;
            e = e.offsetParent;
          }
          G.words.push({ x: V.m + x, y: top + y, w: w.offsetWidth, h: w.offsetHeight });
        });
        G.tok = $$('.ln>*', sent).map(function (e) {
          var x = 0,
            q = e;
          while (q && q !== sent) {
            x += q.offsetLeft;
            q = q.offsetParent;
          }
          var a = $('a', e),
            i = a ? +a.dataset.i : -1,
            ln = $$('.ln', sent).indexOf(e.parentNode);
          return { e: e, i: i, x: V.m + x, w: e.offsetWidth, y: top + ln * G.lh, h: G.lh };
        });
        G.spot = {};
        G.pw = Math.min(clamp(V.W * 0.21, 220, 400), V.H * 0.31);
        G.ph = G.pw * 1.24;
      },
      spot: function (i) {
        if (G.spot[i]) return G.spot[i];
        var W = V.W,
          pw = G.pw,
          ph = G.ph,
          me = G.tok.filter(function (t) {
            return t.i === i;
          })[0],
          s = G.slots[i],
          best = null,
          x,
          y,
          lo = Math.min(V.H - V.bot + 20, HB.y, VB.y) - 16 - ph;
        for (y = 22; y <= lo + 0.1; y += Math.max(6, (lo - 22) / 26))
          for (x = V.m; x <= W - V.m - pw + 0.1; x += (W - 2 * V.m - pw) / 44) {
            if (y < 78 && (x < V.m + 290 || x + pw > W - V.m - 150)) continue;
            if (x < me.x + me.w + 10 && x + pw > me.x - 14 && y < me.y + me.h * 0.98 + 6 && y + ph > me.y + me.h * 0.06 - 6) continue;
            var c = 0;
            G.tok.forEach(function (t) {
              if (over(t, x, y, pw, ph)) c += t.w * t.h * (t.i < 0 ? 0.8 : 1);
            });
            var dx = x + pw / 2 - (me.x + me.w / 2),
              dy = y + ph / 2 - (me.y + me.h / 2);
            c = c / (pw * ph) + (Math.hypot(dx, dy) / G.lh) * 0.62;
            if (!best || c < best.c) best = { c: c, x: x + pw / 2, y: y + ph / 2 };
          }
        best = best || { x: s.x, y: s.y - ph / 2 - G.lh * 0.5 };
        best.off = G.tok.filter(function (t) {
          return t.i !== i && over(t, best.x - pw / 2, best.y - ph / 2, pw, ph);
        });
        return (G.spot[i] = best);
      },
      place: function () {
        var W = V.W,
          H = V.H,
          out = [];
        for (var i = 0; i < N; i++) {
          var s = G.slots[i],
            on = i === hov,
            t = T0({ x: s.x, y: s.y, w: s.w, h: s.h, rad: Math.min(RD, s.h * 0.2), z: on ? 40 : 2, no: 0 });
          if (on && !V.phone) {
            var pw = G.pw,
              ph = G.ph,
              b = this.spot(i),
              ns = Math.min(W > 1500 ? 64 : 52, pw * 0.2);
            t.w = pw;
            t.h = ph;
            t.x = b.x;
            t.y = b.y;
            t.r = b.x < s.x ? -2 : 2;
            t.rad = RD;
            t.sh = 1.3;
            t.no = 1;
            t.mo = 1;
            t.bob = 3;
            t.tilt = 0.8;
            artIn(t, i, pw * 0.07, ph * 0.06, pw * 0.86, ph * 0.94 - ns - 62);
            nameAt(t, midX(i, pw, ns), ph - 42 - ns, ns);
            midMeta(t, i);
          } else {
            artIn(t, i, s.w * 0.06, s.h * 0.07, s.w * 0.88, s.h * 0.86);
            if (hov >= 0)
              t.o =
                !V.phone &&
                this.spot(hov).off.some(function (q) {
                  return q.i === i;
                })
                  ? 0
                  : 0.22;
            nameAt(t, 4, t.h * 0.2, s.h * 0.5);
          }
          out.push(t);
        }
        return out;
      },
      hit: function (x, y) {
        if (hov >= 0 && !V.phone && G.spot[hov]) {
          var b = G.spot[hov],
            c = cards[hov].s;
          if (Math.abs(x - b.x) < G.pw / 2 + 4 && Math.abs(y - b.y) < G.ph / 2 + 4 && Math.abs(c.x.v - b.x) < G.pw * 0.5) return hov;
        }
        for (var i = 0; i < N; i++) {
          var r = G.words[i];
          if (x >= r.x - 6 && x <= r.x + r.w + 6 && y >= r.y && y <= r.y + r.h) return i;
        }
        return -1;
      },
    },

    mosaic: {
      q: true,
      all: true,
      geo: function () {
        var W = V.W,
          H = V.H,
          g = V.phone ? 7 : 10,
          m = V.phone ? 10 : V.m,
          cw,
          rw,
          M,
          big = { 0: 1, 1: 1 };
        if (V.wide) {
          M = {
            h: [0, 0, 2, 1],
            2: [0, 1, 1, 1],
            3: [1, 1, 1, 1],
            0: [2, 0, 2, 2],
            1: [4, 0, 2, 2],
            4: [0, 2, 1, 1],
            5: [1, 2, 1, 1],
            6: [2, 2, 1, 1],
            7: [3, 2, 1, 1],
            8: [4, 2, 1, 1],
            9: [5, 2, 1, 1],
          };
          cw = [1, 1, 1, 1, 1, 1];
          rw = [1.06, 1, 1];
        } else if (!V.phone) {
          M = {
            h: [0, 0, 4, 1],
            0: [0, 1, 2, 1],
            1: [2, 1, 2, 1],
            2: [0, 2, 1, 1],
            3: [1, 2, 1, 1],
            4: [2, 2, 1, 1],
            5: [3, 2, 1, 1],
            6: [0, 3, 1, 1],
            7: [1, 3, 1, 1],
            8: [2, 3, 1, 1],
            9: [3, 3, 1, 1],
          };
          cw = [1, 1, 1, 1];
          rw = [0.75, 1.7, 1, 1];
        } else {
          M = { h: [0, 0, 2, 1] };
          for (var z = 0; z < N; z++) M[z] = [z % 2, 1 + (z >> 1), 1, 1];
          cw = [1, 1];
          big = {};
        }
        var base = (W - 2 * m - g * 5) / 3,
          bw = V.wide ? Math.min(400, base - 30) : V.phone ? W - 28 : Math.min(560, W - 60),
          hs = V.wide ? Math.min(base * 0.262, H * 0.17, 160) : V.phone ? clamp(H * 0.08, 50, 68) : Math.min(126, H * 0.1),
          vh = voiceH(bw),
          top = V.top - 4;
        HB = { x: m + (V.phone ? 2 : -2), y: top, s: hs, ax: 0, max: (V.wide ? base : W - 2 * m - (V.sb ? V.sb - m + 8 : 0)) - 8 };
        VB = { x: m + (V.phone ? 4 : 3), y: top + hs * 1.05 + (V.wide ? Math.min(16, H * 0.013) : 8), w: bw, a: 'left' };
        var need = VB.y + vh + (V.phone ? 14 : 18) - top - g,
          tot = H - V.bot + 4 - top - g * ((V.phone ? 5 : rw.length) - 1);
        if (V.phone) {
          var rest = tot - need;
          rw = [need, rest * 0.28, rest * 0.24, rest * 0.24, rest * 0.24];
        } else {
          var u = rw.reduce(function (a, b) {
              return a + b;
            }, 0),
            oth = u - rw[0];
          rw[0] = Math.max(rw[0], (need / (tot - need)) * oth);
        }
        G = { M: M, cw: cw, rw: rw, g: g, m: m, big: big, base: base, top: top };
      },
      place: function () {
        var W = V.W,
          H = V.H,
          g = G.g,
          m = G.m,
          M = G.M,
          cw = G.cw.slice(),
          rw = G.rw.slice(),
          c,
          q = M[hov],
          out = [];
        if (hov >= 0 && !V.phone && q) {
          for (c = 0; c < cw.length; c++) cw[c] *= c >= q[0] && c < q[0] + q[2] ? (q[2] > 1 ? 1.12 : 1.4) : 0.93;
          for (c = 0; c < rw.length; c++) rw[c] *= c >= q[1] && c < q[1] + q[3] ? (q[3] > 1 ? 1.06 : 1.24) : 0.95;
        }
        var sum = function (a) {
            return a.reduce(function (x, y) {
              return x + y;
            }, 0);
          },
          tw = W - 2 * m - g * (cw.length - 1),
          th = H - V.bot + 4 - G.top - g * (rw.length - 1),
          sc = sum(cw),
          sr = sum(rw);
        cw = cw.map(function (v) {
          return (v / sc) * tw;
        });
        rw = rw.map(function (v) {
          return (v / sr) * th;
        });
        var X = function (n) {
            return m + sum(cw.slice(0, n)) + g * n;
          },
          Y = function (n) {
            return G.top + sum(rw.slice(0, n)) + g * n;
          };
        for (var i = 0; i < ALL; i++) {
          var a = M[i];
          if (!a) {
            out.push(tuck(i));
            continue;
          }
          var x = X(a[0]),
            y = Y(a[1]),
            w = sum(cw.slice(a[0], a[0] + a[2])) + g * (a[2] - 1),
            h = sum(rw.slice(a[1], a[1] + a[3])) + g * (a[3] - 1),
            on = i === hov,
            B = G.big[i],
            t = T0({ x: x + w / 2, y: y + h / 2, w: w, h: h, z: on ? 6 : 2, tilt: B ? 0.6 : 0.35, go: on && i < N ? 1 : 0, mo: 1 });
          var pad = V.phone ? 14 : 18,
            mh = V.phone ? 17 : W > 2100 ? 26 : 20,
            ns = Math.min(V.phone ? 33 : B ? G.base * 0.21 : G.base * 0.112, (w - pad * 2) / NW[i], h * 0.36);
          if (V.phone) {
            t.mo = 0;
            artIn(t, i, w * 0.1, 10, w * 0.8, h - pad - ns - 10);
            t.ar = 0;
            nameAt(t, midX(i, w, ns), h - pad + 4 - ns, ns);
            out.push(t);
            continue;
          } else if (i < N) {
            var fr = h - pad - mh - ns * (B ? 0.98 : 1.05) - (V.phone ? 0 : 4);
            artIn(t, i, w * 0.08, h * 0.04 + 8, w * 0.84, Math.max(h * 0.3, fr - h * 0.04 - 10));
            t.ar = on ? -2.5 : 0;
          }
          nameAt(t, midX(i, w, ns), h - pad - mh - ns + 2, ns);
          midMeta(t, i);
          if (MW[i] > w - 16) t.mo = 0;
          out.push(t);
        }
        return out;
      },
    },

    dock: {
      q: true,
      geo: function () {
        // the hello comes first: eight objects adrift around it, the dock already open
        var W = V.W,
          H = V.H,
          ph = V.phone,
          wide = V.wide,
          y0 = ph ? V.top - 8 + (V.sb ? 44 : 0) : V.top - 14,
          y1 = H - V.bot - (V.stack ? (ph ? 58 : 70) : 0) + (ph ? 0 : 8),
          A = y1 - y0,
          vw = ph ? W - 52 : Math.min(520, W - 80),
          vh = voiceH(vw),
          hs = ph ? clamp(H * 0.088, 56, 82) : clamp(Math.min(W * (wide ? 0.118 : 0.17), H * (wide ? 0.2 : 0.14)), 84, 230),
          gp = ph ? 10 : 14 + hs * 0.05,
          blk = hs + gp + vh,
          cy = (y0 + y1) / 2,
          h = (A - blk) / 2;
        HB = { x: W / 2, y: cy - blk / 2, s: hs, ax: 0.5 };
        VB = { x: (W - vw) / 2, y: cy - blk / 2 + hs + gp, w: vw, a: 'center' };
        G = {
          cy: cy,
          pos: wide
            ? [
                [0.12, -1.2, 1.12],
                [0.365, -1.54, 0.84],
                [0.635, -1.52, 0.84],
                [0.88, -1.14, 1.12],
                [0.115, 1.14, 1.12],
                [0.38, 1.54, 0.84],
                [0.63, 1.54, 0.86],
                [0.885, 1.2, 1.06],
              ].map(function (p) {
                var s = p[2] > 1 ? Math.min(h * p[2], (blk + h * 0.34) * 0.96) : h * p[2];
                return [W * p[0], p[1] < 0 ? cy - blk / 2 - h * (-p[1] - 1) : cy + blk / 2 + h * (p[1] - 1), Math.min(s * 1.25, W * 0.212), s];
              })
            : [
                [0.27, 0.27],
                [0.73, 0.24],
                [0.24, 0.76],
                [0.74, 0.74],
                [0.27, 0.26],
                [0.74, 0.25],
                [0.25, 0.76],
                [0.73, 0.74],
              ].map(function (p, i) {
                return [
                  W * (ph ? (i === 1 ? 0.7 : p[0]) : 0.5 + (p[0] - 0.5) * 1.04),
                  i < 4 ? y0 + h * p[1] : cy + blk / 2 + h * p[1] + (ph ? 4 : 16),
                  W * (ph && i === 1 ? 0.35 : 0.4),
                  h * (ph ? 0.47 : 0.48),
                ];
              }),
        };
        G.pos.forEach(function (p, i) {
          var aw = Math.min(p[2], p[3] * ratio[i]) / 2 + (ph ? 8 : 32);
          p[0] = clamp(p[0], aw, W - aw);
        });
        G.h = h;
      },
      place: function () {
        var out = [],
          W = V.W;
        for (var i = 0; i < N; i++) {
          var p = G.pos[i],
            on = i === hov,
            dep = 0.5 + ((i * 37) % 8) / 8,
            k = on ? (V.wide ? 1.24 : 1.03) : hov >= 0 ? 0.86 : 1,
            x = p[0],
            y = p[1];
          if (!RM) {
            x += (P.lx - 0.5) * -(18 + dep * 34);
            y += (P.ly - 0.5) * -(12 + dep * 22);
          }
          if (hov >= 0 && !on) {
            x += (x - W / 2) * 0.05;
            y += (y - G.cy) * 0.07;
          }
          if (on && V.wide) {
            x += (W / 2 - x) * 0.06;
            y += (G.cy - y) * 0.05;
          }
          var hw = Math.min(p[2] * k, p[3] * k * ratio[i]) / 2 + (V.phone ? 6 : 16);
          x = clamp(x, hw, W - hw);
          var t = T0({
            x: x,
            y: y,
            w: p[2] * k,
            h: p[3] * k,
            fa: 0,
            z: on ? 20 : 2,
            no: on ? 1 : 0,
            bob: V.phone ? 5 : 9,
            o: hov >= 0 && !on ? 0.5 : 1,
            att: 0.5,
            tilt: on ? 1 : 0,
          });
          artIn(t, i, 0, 0, t.w, t.h);
          t.ar = (((i * 53) % 7) - 3) * 1.1;
          var ns = Math.min(HB.s, (W * 0.6) / NW[i]) * (on ? 1 : 0.9);
          if (on) {
            t.ns = ns;
            t.nx = W / 2 - (NW[i] * ns) / 2;
            t.ny = HB.y + (HB.s - ns) * 0.78;
          } else {
            t.ns = ns * 0.42;
            t.nx = x - (NW[i] * t.ns) / 2;
            t.ny = y - t.ns / 2;
          }
          out.push(t);
        }
        return out;
      },
    },

    /* ---------- four layouts to play with ---------- */
    // These move by their own rules rather than by the springs: place() runs a small simulation, and hands back cards marked "hard",
    // which go exactly where it says. grab(), pull() and drop() are what a drag does to them; nudge() is what keyboard focus does.

    toss: {
      q: true,
      grip: true,
      geo: function () {
        // a heap on top of the menu: pick one up, throw it, it lands where it lands
        crown();
        var a = Math.sqrt(V.W * (V.H - V.top - V.bot)),
          b = V.phone ? a * 0.208 : clamp(a * 0.192, 118, 330),
          self = this;
        G = { l: V.phone ? 6 : V.m, r: V.W - (V.phone ? 6 : V.m), f: V.H - V.bot + (V.phone ? 4 : 10) };
        if (!this.b)
          this.b = D.slice(0, N).map(function () {
            return { on: false, x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0 };
          });
        this.b.forEach(function (o, i) {
          var k = [1.06, 0.98, 1, 0.92, 0.94, 1.08, 1.06, 1][i],
            R = clamp(ratio[i], 0.86, 1.22);
          o.W = b * k * Math.sqrt(R);
          o.H = (b * k * 1.1) / Math.sqrt(R);
          o.im = 40000 / (o.W * o.H);
          o.ii = (12 * o.im) / (o.W * o.W + o.H * o.H);
        });
        this.wake = 0;
        if (RM) {
          this.b.forEach(function (o, i) {
            o.on = true;
            o.x = G.l + ((i % 4) + 0.5) * ((G.r - G.l) / 4);
            o.y = G.f - 200 - (i >> 2) * b * 1.3;
            o.a = (i % 3) * 0.12 - 0.12;
            o.vx = o.vy = o.w = 0;
          });
          for (var n = 0; n < 260; n++) heap(self.b, 1 / 60);
        }
      },
      enter: function () {
        if (this.b)
          this.b.forEach(function (o) {
            o.on = false;
          });
        this.held = null;
      },
      place: function (now) {
        var self = this,
          dt = clamp((now - (this.t || now)) / 1000, 0, 0.03),
          out = [];
        this.t = now;
        this.b.forEach(function (o, i) {
          var c = cards[i];
          if (o.on || piled || now < c.at || now < hold) return;
          o.on = true;
          o.x = c.s.x.v;
          o.y = c.s.y.v;
          o.a = c.s.r.v * rad;
          o.vx = (Math.random() - 0.5) * V.W * 0.9;
          o.vy = -240 - Math.random() * V.H * 0.5;
          o.w = (Math.random() - 0.5) * 5;
          self.wake = now;
        });
        if (dt && !piled && !(RM && !this.held)) {
          var quick = this.b.some(function (o) {
            return Math.abs(o.vx) + Math.abs(o.vy) > 9 || Math.abs(o.w) > 0.06;
          });
          if (quick || this.held) this.wake = now;
          if (now - this.wake < 450) heap(this.b, dt, this.held); // at rest, it stays at rest
        }
        for (var i = 0; i < N; i++) {
          var o = this.b[i],
            up = this.held && this.held.o === o,
            ns = Math.min(o.H * 0.2, (o.W - 24) / NW[i]),
            t = T0({
              x: o.x,
              y: o.y,
              w: o.W,
              h: o.H,
              r: o.a / rad,
              rad: V.phone ? 16 : 24,
              z: up ? 40 : i === hov ? 12 : 3,
              sh: up ? 2.2 : 0.5,
              att: 0,
              hard: o.on,
              go: i === hov && !V.phone && o.W > 170 ? 1 : 0,
            });
          artIn(t, i, o.W * 0.08, o.H * 0.06, o.W * 0.84, o.H * 0.9 - ns * 1.15);
          nameAt(t, midX(i, o.W, ns), o.H - ns * 1.28, ns);
          out.push(t);
        }
        return out;
      },
      hit: function (x, y) {
        return inside(x, y);
      },
      grab: function (i) {
        var o = this.b[i],
          c = Math.cos(o.a),
          s = Math.sin(o.a),
          dx = P.x - o.x,
          dy = P_y() - o.y;
        this.held = { o: o, lx: dx * c + dy * s, ly: -dx * s + dy * c };
      },
      pull: function () {},
      drop: function () {
        this.held = null;
        this.wake = performance.now();
      },
      nudge: function (i) {
        var o = this.b[i];
        o.vy -= 520;
        o.w += (Math.random() - 0.5) * 3;
        this.wake = performance.now();
      },
    },

    orbit: {
      q: true,
      free: true,
      geo: function () {
        // the projects go round the sunburst: behind the greeting, then in front of it
        var W = V.W,
          H = V.H,
          ph = V.phone,
          low = beside(),
          top = ph ? V.top + 4 : V.top - 18,
          hs = ph ? clamp(H * 0.092, 56, 84) : clamp(Math.min(W * (V.wide ? 0.15 : 0.18), H * 0.24), 84, 300);
        HB = { x: W / 2, y: top + (ph ? (V.sb ? 34 : 0) : 0), s: hs, ax: 0.5, max: W - 32 };
        var y0 = HB.y + hs * 0.95,
          y1 = low - (ph ? 4 : 14),
          h = Math.min((y1 - y0) * (ph ? 0.6 : 0.68), ph ? W * 0.62 : W * 0.3),
          Ry = (y1 - y0 - h) * (ph ? 0.5 : 0.42);
        G = { cx: W / 2, h: h, w: h * 0.8, Rx: ph ? W / 2 - h * 0.19 - 8 : Math.min(W / 2 - h * 0.3 - V.m, H * 1.05), Ry: Ry, cy: y1 - h / 2 - Ry };
        var s = Math.min(G.h * 1.5, W * 0.8);
        orb.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (G.cx - s / 2) + 'px;top:' + (G.cy - s / 2) + 'px';
      },
      a: 0,
      v: 0,
      enter: function () {
        this.v = RM ? 0 : 2.6;
        this.a = 0;
        this.to = null;
      },
      place: function (now) {
        var dt = clamp((now - (this.t || now)) / 1000, 0, 0.034),
          out = [];
        this.t = now;
        if (this.to != null) {
          var d = this.to - this.a;
          d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
          this.a += d * (RM ? 1 : 1 - Math.exp(-dt * 7));
          this.v = 0;
        } else if (!this.held && !piled) {
          var rest = RM || hov >= 0 || open >= 0 ? 0 : 0.13;
          this.v += (rest - this.v) * (1 - Math.exp(-dt * (Math.abs(this.v) > 0.5 ? 1.5 : 4)));
          this.a += this.v * dt;
        }
        var lift = RM || V.phone ? 1 : 0.72 + P.ly * 0.56;
        for (var i = 0; i < N; i++) {
          var th = this.a + (i / N) * 2 * Math.PI + Math.PI / 2,
            z = (Math.sin(th) + 1) / 2,
            k = 0.36 + 0.64 * z * (0.4 + 0.6 * z),
            on = i === hov,
            m = on ? 1.07 : 1,
            w = G.w * k * m,
            h = G.h * k * m,
            ns = Math.min(h * 0.17, (w - 16) / NW[i]),
            t = T0({
              x: G.cx + Math.cos(th) * G.Rx,
              y: G.cy + Math.sin(th) * G.Ry * lift,
              w: w,
              h: h,
              rad: 8 + 18 * k,
              fl: Math.cos(th) * 38,
              z: z > 0.5 ? 30 + Math.round(z * 20) : 1 + Math.round(z * 10),
              sh: z * 1.2,
              att: 0,
              no: clamp(z * 2.4 - 0.5, 0, 1),
              hard: true,
            });
          artIn(t, i, w * 0.08, h * 0.05, w * 0.84, h * 0.88 - ns * 1.15);
          nameAt(t, midX(i, w, ns), h - ns * 1.32, ns);
          out.push(t);
        }
        if (orb.last !== this.a) orb.firstChild.style.transform = 'rotate(' + F((-(orb.last = this.a) / rad) * 0.5) + 'deg)';
        return out;
      },
      hit: function (x, y) {
        return inside(x, y);
      },
      grab: function () {
        this.to = null;
        this.held = { a: this.a, x: P.x, px: P.x, pt: performance.now(), v: 0 };
      },
      pull: function () {
        var h = this.held,
          n = performance.now();
        this.a = h.a - (P.x - h.x) / G.Rx;
        if (n > h.pt) h.v = h.v * 0.5 + (-(P.x - h.px) / G.Rx / ((n - h.pt) / 1000)) * 0.5;
        h.px = P.x;
        h.pt = n;
      },
      drop: function () {
        this.v = performance.now() - this.held.pt > 90 ? 0 : clamp(this.held.v, -9, 9);
        this.held = null;
      },
      nudge: function (i) {
        this.to = (-i / N) * 2 * Math.PI;
      },
    },

    bubbles: {
      q: true,
      grip: true,
      all: true,
      geo: function () {
        // foam: whatever you come near swells, and the rest make room
        var W = V.W,
          ph = V.phone,
          y0 = shelf() + (ph ? 6 : 10),
          y1 = V.H - V.bot + (ph ? 6 : 10),
          rows = ph ? [2, 3, 2, 3] : V.wide ? [5, 5] : [3, 4, 3],
          wide = V.wide ? 5.5 : Math.max.apply(null, rows),
          s = Math.min((W - 2 * (ph ? 8 : V.m)) / wide, (y1 - y0) / (1 + (rows.length - 1) * 0.87)),
          sx = (W - 2 * (ph ? 8 : V.m)) / wide,
          sy = rows.length > 1 ? (y1 - y0 - s) / (rows.length - 1) : 0,
          at = [],
          self = this;
        rows.forEach(function (n, r) {
          for (var j = 0; j < n; j++)
            at.push([
              W / 2 + (j - (n - 1) / 2 + (V.wide ? (r % 2 ? 0.25 : -0.25) : 0)) * sx,
              y0 + (y1 - y0 - (rows.length - 1) * Math.min(sy, s * 0.93)) / 2 + r * Math.min(sy, s * 0.93),
            ]);
        });
        G = { s: s, y0: y0, y1: y1, x0: ph ? 6 : 14, x1: W - (ph ? 6 : 14) };
        var order = ph ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : V.wide ? [0, 1, 2, 3, 8, 9, 4, 5, 6, 7] : [0, 1, 2, 8, 3, 4, 9, 5, 6, 7];
        if (!this.b)
          this.b = cards.map(function () {
            return { on: false, x: 0, y: 0, vx: 0, vy: 0, r: 20, q: 0, qv: 0 };
          });
        order.forEach(function (i, n) {
          var o = self.b[i];
          o.hx = at[n][0];
          o.hy = at[n][1];
          o.k = [1.05, 0.94, 0.98, 1.04, 0.92, 1, 1.03, 0.95, 0.9, 0.88][i];
        });
      },
      enter: function () {
        if (this.b)
          this.b.forEach(function (o) {
            o.on = false;
          });
        this.held = null;
      },
      place: function (now) {
        var dt = clamp((now - (this.t || now)) / 1000, 0, 0.032),
          self = this,
          out = [],
          near = hov >= 0 && !this.held,
          b = this.b,
          i,
          j,
          n;
        this.t = now;
        b.forEach(function (o, i) {
          var c = cards[i];
          if (o.on || piled || now < c.at || now < hold) return;
          o.on = true;
          o.x = c.s.x.v;
          o.y = c.s.y.v;
          o.r = Math.min(c.s.w.v, c.s.h.v) / 2;
          o.vx = (Math.random() - 0.5) * 500;
          o.vy = (Math.random() - 0.5) * 500;
        });
        for (n = 0; n < 3; n++) {
          var h = dt / 3;
          b.forEach(function (o, i) {
            if (!o.on) return;
            var base = G.s * 0.5 * o.k,
              d = P.on || touching ? Math.hypot(P.x - o.hx, P_y() - o.hy) / G.s : 9,
              want = base * (near && i === hov ? (V.phone ? 1.42 : 1.44) : near || self.held ? 0.88 + 0.16 * Math.exp(-d * d) : 1),
              x = o.hx + (RM ? 0 : Math.sin(now / 1700 + i * 1.9) * G.s * 0.018),
              y = o.hy + (RM ? 0 : Math.cos(now / 1450 + i * 2.3) * G.s * 0.022),
              mine = self.held && self.held.o === o;
            if (RM) {
              o.x = x;
              o.y = y;
              o.r = want;
              return;
            }
            if (mine) {
              x = clamp(P.x - self.held.dx, G.x0 + o.r, G.x1 - o.r); // it stays on the page, however far the hand goes
              y = clamp(P_y() - self.held.dy, o.r + 8, V.H - o.r - 8);
            }
            var k = mine ? 420 : 46,
              c = mine ? 34 : 6.4;
            o.vx += (k * (x - o.x) - c * o.vx) * h;
            o.vy += (k * (y - o.y) - c * o.vy) * h;
            o.x += o.vx * h;
            o.y += o.vy * h;
            o.r += (want - o.r) * (1 - Math.exp(-h * 11));
            // a wobble, set off by being pushed or thrown
            o.qv += (-190 * o.q - 9 * o.qv + clamp(Math.abs(o.vx) - Math.abs(o.vy), -900, 900) * 0.014) * h;
            o.q += o.qv * h;
          });
          for (i = 0; i < ALL; i++)
            for (j = i + 1; j < ALL; j++) {
              var p = b[i],
                q = b[j];
              if (!p.on || !q.on) continue;
              var dx = q.x - p.x,
                dy = q.y - p.y,
                l = Math.hypot(dx, dy) || 1,
                gap = p.r + q.r + (V.phone ? 3 : 6) - l;
              if (gap <= 0) continue;
              dx /= l;
              dy /= l;
              var pw = i === hov || (self.held && self.held.o === p) ? 0.12 : j === hov || (self.held && self.held.o === q) ? 0.88 : 0.5,
                firm = clamp((now - Math.max(cards[i].at, cards[j].at) - 250) / 900, 0, 1), // fresh ones slip past each other to their places
                f = RM ? 1 : 0.34 * firm,
                rv = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy;
              p.x -= dx * gap * f * pw;
              p.y -= dy * gap * f * pw;
              q.x += dx * gap * f * (1 - pw);
              q.y += dy * gap * f * (1 - pw);
              if (rv < 0 && firm === 1) {
                p.vx += dx * rv * 0.8 * pw;
                p.vy += dy * rv * 0.8 * pw;
                q.vx -= dx * rv * 0.8 * (1 - pw);
                q.vy -= dy * rv * 0.8 * (1 - pw);
              }
            }
          b.forEach(function (o) {
            if (!o.on || (self.held && self.held.o === o)) return;
            var lo = G.x0 + o.r,
              hi = G.x1 - o.r;
            if (o.x < lo) {
              o.x = lo;
              o.vx = Math.abs(o.vx) * 0.5;
            } else if (o.x > hi) {
              o.x = hi;
              o.vx = -Math.abs(o.vx) * 0.5;
            }
            if (o.y > G.y1 - o.r + 6) {
              o.y = G.y1 - o.r + 6;
              o.vy = -Math.abs(o.vy) * 0.5;
            } else if (o.y < G.y0 + o.r - 8) {
              o.y += (G.y0 + o.r - 8 - o.y) * 0.3;
              if (o.vy < 0) o.vy *= 0.6;
            }
          });
        }
        for (i = 0; i < ALL; i++) {
          var o = b[i],
            e = clamp(o.q, -0.09, 0.09),
            w = o.r * 2 * (1 + e),
            hh = o.r * 2 * (1 - e),
            on = i === hov,
            ns = Math.min(o.r * 0.36, (o.r * 1.42) / NW[i]),
            t = T0({ x: o.x, y: o.y, w: w, h: hh, rad: Math.max(w, hh) / 2, z: on ? 20 : 3, sh: on ? 1.1 : 0.35, att: 0, hard: o.on });
          artIn(t, i, w * 0.17, hh * 0.09, w * 0.66, hh * 0.56);
          nameAt(t, midX(i, w, ns), hh * 0.67, ns);
          out.push(t);
        }
        return out;
      },
      hit: function (x, y) {
        for (var i = 0; i < ALL; i++) if (Math.hypot(x - this.b[i].x, y - this.b[i].y) < this.b[i].r) return i;
        return -1;
      },
      grab: function (i) {
        var o = this.b[i];
        this.held = { o: o, dx: P.x - o.x, dy: P_y() - o.y };
      },
      pull: function () {},
      drop: function () {
        this.held = null;
      },
    },

    chimes: {
      q: true,
      grip: true,
      geo: function () {
        // eight tags on strings: brush through them, or pull one down and let go
        var W = V.W,
          H = V.H,
          ph = V.phone,
          low = beside(),
          y0 = ph ? V.top + 58 : V.top - 4,
          rows = V.wide ? 2 : 3,
          p = V.wide ? (W - 2 * V.m) / 8 : (W - 2 * (ph ? 10 : V.m)) / 3,
          h = Math.min(((low - y0) / rows) * (V.wide ? 0.86 : 0.9), (V.wide ? p * 1.16 : p * 0.84) * 1.24),
          w = h / 1.24,
          left = low - y0 - rows * h,
          self = this,
          at = V.wide
            ? [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) {
                return [V.m + (i + 0.5) * p, i % 2, [0.04, 0.42, 0.2, 0.96, 0.08, 0.5, 0.22, 0.88][i]];
              })
            : [
                [0.5, 0, 0.1],
                [1.5, 0, 0.35],
                [2.5, 0, 0],
                [0.97, 1, 0.55],
                [2.03, 1, 0.35],
                [0.5, 2, 0.85],
                [1.5, 2, 1],
                [2.5, 2, 0.8],
              ].map(function (a) {
                return [(ph ? 10 : V.m) + a[0] * p, a[1], a[2]];
              });
        G = { w: w, h: h };
        if (!this.b)
          this.b = at.map(function () {
            return { on: false, a: 0, v: 0, l: 0, lv: 0, s: 0, sv: 0 };
          });
        at.forEach(function (q, i) {
          var o = self.b[i];
          var e = w / 2 + (ph ? 14 : V.m + w * 0.14); // room to swing before it meets the edge of the screen
          o.x = clamp(q[0], e, W - e);
          o.L = y0 + q[1] * h + left * q[2] + h / 2 + 14;
        });
      },
      enter: function () {
        if (this.b)
          this.b.forEach(function (o) {
            o.on = false;
          });
        this.held = null;
        this.px = null;
      },
      place: function (now) {
        var dt = clamp((now - (this.t || now)) / 1000, 0, 0.032),
          self = this,
          out = [],
          x = P.x,
          y = P_y(),
          from = this.px;
        this.t = now;
        this.px = P.on || touching ? x : null;
        this.b.forEach(function (o, i) {
          var c = cards[i];
          if (!o.on && !piled && now >= c.at && now >= hold) {
            o.on = true;
            var dx = c.s.x.v - o.x,
              dy = c.s.y.v + 14;
            o.a = RM ? 0 : clamp(Math.atan2(dx, dy), -1.3, 1.3);
            o.l = RM ? o.L : Math.hypot(dx, dy);
            o.v = o.lv = o.s = o.sv = 0;
          }
          if (!o.on || RM) return;
          var mine = self.held && self.held.i === i;
          if (mine) {
            var tx = x - self.held.dx - o.x,
              ty = Math.max(60, y - self.held.dy + 14),
              a = clamp(Math.atan2(tx, ty), -1.35, 1.35);
            o.v = dt ? clamp((a - o.a) / dt, -9, 9) * 0.5 : 0;
            o.a += (a - o.a) * (1 - Math.exp(-dt * 26));
            o.lv = 0;
            o.l += (Math.min(Math.hypot(tx, ty), o.L + 190) - o.l) * (1 - Math.exp(-dt * 26));
          } else {
            // brushed: the pointer went through the string, or is moving across the tag
            if (from != null && dt && !self.held && x !== from && sy < V.H * 0.08) {
              var at = o.x + Math.tan(o.a) * (y + 14),
                tag = Math.abs(x - (o.x + Math.sin(o.a) * o.l)) < G.w / 2 && Math.abs(y - (Math.cos(o.a) * o.l - 14)) < G.h / 2;
              if (tag || (y < o.l * Math.cos(o.a) - G.h / 2 && (from - at) * (x - at) <= 0))
                o.v += (clamp((x - from) / dt, -2200, 2200) / o.l) * (tag ? 0.05 : 0.22);
            }
            for (var n = 0; n < 4; n++) {
              var h = dt / 4;
              o.v += (-(2600 / o.L) * Math.sin(o.a) - 1.15 * o.v + Math.sin(now / 1900 + o.x * 0.006) * 0.05) * h;
              o.a = clamp(o.a + o.v * h, -1.35, 1.35);
              o.lv += (-150 * (o.l - o.L) - 7 * o.lv) * h;
              o.l += o.lv * h;
            }
          }
          // the tag trails its string a little
          o.sv += (-120 * o.s - 8 * o.sv - o.v * 26) * dt;
          o.s += o.sv * dt;
        });
        for (var i = 0; i < N; i++) {
          var o = this.b[i],
            on = i === hov,
            k = on && !this.held ? 1.06 : 1,
            w = G.w * k,
            h = G.h * k,
            r = -o.a + clamp(o.s, -0.5, 0.5),
            tx = o.x + Math.sin(o.a) * (o.l - G.h / 2),
            ty = Math.cos(o.a) * (o.l - G.h / 2) - 14,
            ns = Math.min(h * 0.17, (w - 18) / NW[i]),
            t = T0({
              x: tx - Math.sin(r) * (h / 2),
              y: ty + Math.cos(r) * (h / 2),
              w: w,
              h: h,
              r: r / rad,
              rad: V.phone ? 14 : 20,
              z: this.held && this.held.i === i ? 30 : on ? 20 : 3,
              sh: on ? 1.3 : 0.7,
              att: 0,
              hard: o.on,
            });
          artIn(t, i, w * 0.08, h * 0.1, w * 0.84, h * 0.84 - ns * 1.15);
          nameAt(t, midX(i, w, ns), h - ns * 1.32, ns);
          // the edges of the screen are walls: a tag bumps into them and never leaves the page
          var half = (w / 2) * Math.abs(Math.cos(r)) + (h / 2) * Math.abs(Math.sin(r)),
            wall = clamp(t.x, 6 + half, V.W - 6 - half);
          if (o.on && wall !== t.x) {
            if (o.v * (t.x - wall) > 0) o.v *= -0.35;
            t.x = wall;
          }
          t.top = [tx, ty];
          out.push(t);
        }
        return out;
      },
      after: function () {
        // the strings, drawn to wherever the tags ended up
        for (var i = 0; i < N; i++) {
          var o = this.b[i],
            s = cards[i].s,
            a = s.r.v * rad,
            x = s.x.v + (Math.sin(a) * s.h.v) / 2,
            y = s.y.v - (Math.cos(a) * s.h.v) / 2,
            show = o.on && !piled && open !== i && !((cards[i].p || 0) > 0),
            d = show ? 'M' + F(o.x) + ' -14Q' + F((o.x + x) / 2 - clamp(o.v * o.l * 0.05, -60, 60)) + ' ' + F((y - 14) / 2) + ' ' + F(x) + ' ' + F(y + 3) : '';
          if (o.d !== d) lines[i].setAttribute('d', (o.d = d));
        }
      },
      hit: function (x, y) {
        return inside(x, y);
      },
      grab: function (i) {
        this.held = { i: i, dx: P.x - cards[i].s.x.v, dy: P_y() - cards[i].s.y.v };
      },
      pull: function () {},
      drop: function () {
        this.held = null;
      },
      nudge: function (i) {
        this.b[i].v += 1.6;
      },
    },

    original: {
      og: true,
      geo: function () {
        // the real page sits underneath; the cards fly to where its own cards are, then hand over to it
        var out = [],
          by = {};
        og.cards().forEach(function (c) {
          by[c.k] = c;
        });
        D.forEach(function (d, i) {
          var c = by[d.k],
            r = c.el.getBoundingClientRect(),
            h = c.h.getBoundingClientRect(),
            fs = parseFloat(getComputedStyle(c.h).fontSize),
            t = T0({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, rad: 12, z: 2, att: 0.25 });
          if (c.img) {
            var a = c.img.getBoundingClientRect();
            t.aw = a.width;
            t.ax = a.left + a.width / 2 - t.x;
            t.ay = a.top + a.height / 2 - t.y;
          }
          t.ns = fs;
          t.nx = h.left + h.width / 2 - (NW[i] * fs) / 2 + fs * 0.04;
          t.ny = h.top;
          t.mdy = fs;
          out.push(t);
        });
        G = { out: out };
        var e = og.hello(),
          q = e && e.getBoundingClientRect(),
          s = e ? parseFloat(getComputedStyle(e).fontSize) : 60;
        HB =
          e && !V.phone && !e.classList.contains('hello--stacked')
            ? { x: q.left, y: q.top + (q.height - s) / 2, s: s, ax: 0, max: q.width, o: 0 }
            : { x: V.W / 2, y: 150, s: 90, ax: 0.5, o: 0 };
        VB = { x: V.m, y: V.H - 140, w: 300, a: 'left' };
      },
      place: function () {
        return G.out;
      },
      hit: function () {
        return -1;
      },
    },
  };
  function hitCards(x, y) {
    var b = -1,
      z = -1;
    for (var i = 0; i < ALL; i++) {
      var t = cards[i].T;
      if (!t || t.o < 0.05) continue;
      var dx = x - t.x,
        top = t.y - t.h / 2 + Math.tan(t.r * rad) * dx;
      if (Math.abs(dx) <= t.w / 2 && y >= top - 2 && y <= t.y + t.h / 2 + (cur === 'deck' ? 40 : 0) && t.z > z) {
        b = i;
        z = t.z;
      }
    }
    return b;
  }

  /* the sentence is set by hand: try every number of lines, keep the breaks that allow the largest type */
  /* Home's own sentence lies under this page. Read where it is, so that this one starts and ends exactly on top of it. */
  function theSentence() {
    try {
      if (parent === window) return null;
      var d = parent.document,
        say = d.querySelector('.say'),
        at = function (e) {
          var x = 0,
            y = 0,
            q = e;
          while (q) {
            x += q.offsetLeft;
            y += q.offsetTop;
            q = q.offsetParent;
          }
          return { x: x, y: y, w: e.offsetWidth, h: e.offsetHeight };
        },
        size = function (e) {
          return parseFloat(parent.getComputedStyle(e).fontSize);
        },
        units = [].slice.call(say.querySelectorAll('.say__w, .say__unit')).map(function (e) {
          var o = at(e),
            chip = e.querySelector('.say__chip'),
            link = e.querySelector('.say__word');
          o.chip = chip && at(chip);
          o.word = link && at(link);
          o.dot = chip && at(e.querySelector('.say__dot'));
          if (o.word) o.word.x += parseFloat(parent.getComputedStyle(link).paddingLeft) || 0;
          return o;
        }),
        words = units.filter(function (u) {
          return !u.chip;
        }),
        hello = d.querySelector('.home-hello'),
        bio = d.querySelector('.home-bio'),
        br = [],
        from = 0,
        mid = function (u) {
          return u.y + u.h / 2;
        };
      if (units.length !== N + 5 || !words[0].w) return null;
      // "and" and the last word travel together here: they are one piece, the twelfth
      var pieces = units.slice(0, N + 3).concat([units[N + 4]]);
      if (Math.abs(mid(units[N + 3]) - mid(units[N + 4])) > units[0].h * 0.5) return null;
      pieces.forEach(function (u, i) {
        if (i && mid(u) - mid(pieces[i - 1]) > units[0].h * 0.5) {
          br.push([from, i]);
          from = i;
        }
      });
      br.push([from, pieces.length]);
      var last = pieces[pieces.length - 1],
        hs = size(hello),
        ha = at(hello),
        ba = at(bio);
      return {
        s: size(say),
        n: br.length,
        br: br,
        lh: br.length > 1 ? (mid(last) - mid(words[0])) / (br.length - 1) : words[0].h,
        units: units,
        hello: { x: ha.x, y: ha.y + (ha.h - hs) / 2, s: hs },
        bio: { x: ba.x, y: ba.y, w: ba.w, s: size(bio) },
      };
    } catch (e) {
      return null;
    }
  }
  // the two round buttons beside the menu on phones
  function matchCorners() {
    try {
      var d = parent.document,
        a = d.querySelector('.sitenav__home').getBoundingClientRect(),
        b = d.querySelector('.sitenav__end .icon-btn').getBoundingClientRect();
      if (parent === window || !a.width || !b.width) return;
      root.style.setProperty('--mark-x', a.left + 'px');
      root.style.setProperty('--theme-x', root.clientWidth - b.right + 'px');
    } catch (e) {}
  }
  function matchSentence(real) {
    var units = $$('.w,.nw', sent),
      u = real.units,
      off = function (e) {
        var x = 0,
          y = 0;
        while (e && e !== sent) {
          x += e.offsetLeft;
          y += e.offsetTop;
          e = e.offsetParent;
        }
        return { x: x, y: y };
      },
      top;
    sent.style.lineHeight = real.lh + 'px';
    slots.forEach(function (s, i) {
      var r = u.filter(function (q) {
        return q.chip;
      })[i];
      s.style.width = r.chip.w + 'px';
      s.style.height = r.chip.h + 'px';
      s.style.marginRight = r.word.x - r.chip.x - r.chip.w + 'px';
    });
    top = u[0].y + u[0].h / 2 - (off(units[0]).y + units[0].offsetHeight / 2);
    units.forEach(function (e, i) {
      e.style.position = 'relative';
      e.style.left = u[i].x - V.m - off(e).x + 'px';
    });
    slots.forEach(function (s, i) {
      var r = u.filter(function (q) {
        return q.chip;
      })[i];
      s.style.position = 'relative';
      s.style.top = r.chip.y - top - off(s).y + 'px';
      [
        [s.nextElementSibling, r.word.x],
        [s.nextElementSibling.nextElementSibling, r.dot.x],
      ].forEach(function (q) {
        var e = q[0];
        e.style.position = 'relative';
        e.style.left = q[1] - V.m - off(e).x - (parseFloat(getComputedStyle(e).paddingLeft) || 0) + 'px';
      });
    });
    sent.style.top = top + 'px';
    return top;
  }
  function setSentence(W, H, max, real) {
    var n = 0,
      tk = ['I', 'design', 'how', 'people'].map(function (w) {
        return '<span class="w">' + w + '</span>';
      });
    D.slice(0, N).forEach(function (d, i) {
      tk.push(
        (i === N - 1 ? '<span class="w">and</span>' : '') +
          '<span class="nw c-' +
          d.k +
          '"><span class="slot" style="width:' +
          clamp((ratio[i] || 1) * 0.66 + 0.24, 0.86, 1.2).toFixed(3) +
          'em"></span><a href="' +
          U +
          d.k +
          '" data-i="' +
          i +
          '" draggable="false">' +
          d.v +
          '</a><i>' +
          (i < N - 1 ? ',' : '.') +
          '</i></span>',
      );
    });
    sent.style.lineHeight = '1';
    sent.style.fontSize = '100px';
    sent.innerHTML = tk
      .map(function (t) {
        return '<span class="ln" style="width:max-content">' + t + '</span>';
      })
      .join('');
    var w = $$('.ln', sent).map(function (e) {
        return e.offsetWidth;
      }),
      K = w.length,
      best = null; // each width includes its trailing space
    for (n = 2; n <= K; n++) {
      var C = [[0]],
        B = [];
      for (var j = 1; j <= K; j++) C[0][j] = 1e9;
      for (var l = 1; l <= n; l++) {
        C[l] = [];
        B[l] = [];
        for (j = 0; j <= K; j++) {
          C[l][j] = 1e9;
          var s = 0;
          for (var q = j - 1; q >= 0; q--) {
            s += w[q];
            var v = Math.max(C[l - 1][q], s - 20);
            if (v < C[l][j]) {
              C[l][j] = v;
              B[l][j] = q;
            }
          }
        }
      }
      // at this many lines, set the most even breaks, then weigh evenness against size
      var f = Math.min((W / C[n][K]) * 100, H / n, max),
        M = C[n][K] + 1,
        Z = [0],
        Y = [0],
        nl = [0],
        a,
        b,
        ss,
        br = [],
        z = K,
        rg = 0;
      for (a = 1; a <= K; a++) {
        Z[a] = 1e15;
        for (b = a - 1, ss = 0; b >= 0; b--) {
          ss += w[b];
          if (ss - 20 > M) break;
          var rag = (M - ss + 20) / M,
            co = Z[b] + rag * rag * (a === K ? 0.5 : 1) + (b > 0 && b < 4 ? 0.12 : b === 4 ? -0.05 : 0);
          if (co < Z[a] && nl[b] + 1 <= n) {
            Z[a] = co;
            Y[a] = b;
            nl[a] = nl[b] + 1;
          }
        }
      }
      if (Z[K] > 1e14) continue;
      while (z > 0) {
        br.unshift([Y[z], z]);
        z = Y[z];
      }
      var score = f * (1 - 0.55 * Math.sqrt(Math.max(0, Z[K]) / br.length));
      if (!best || score > best.score) best = { s: Math.floor(f), n: br.length, br: br, score: score };
    }
    if (real) best = real;
    sent.style.fontSize = best.s + 'px';
    sent.innerHTML = best.br
      .map(function (b) {
        return '<span class="ln">' + tk.slice(b[0], b[1]).join('') + '</span>';
      })
      .join('');
    $$('.w,.nw', sent).forEach(function (e, i) {
      e.style.setProperty('--d', i);
    });
    words = $$('.nw', sent);
    slots = $$('.slot', sent);
    return best;
  }

  /* ---------- the same cards, dealt into the list ---------- */
  var Q = {};
  function listT(i) {
    var y = Q.ly + i * Q.rh + Q.rh / 2,
      th = Q.rh - (V.phone ? 12 : 18),
      tw = th * (V.phone ? 1.05 : 1.32),
      is = i === hov && !V.touch,
      m = V.m,
      t = T0({ x: m + tw / 2, y: y, w: tw, h: th, rad: V.phone ? 9 : 12, z: is ? 20 : 2 });
    if (is) {
      t.w *= 1.3;
      t.h *= 1.3;
      t.r = -4;
      t.sh = 1.2;
      t.x += tw * 0.1;
    }
    artIn(t, i, t.w * 0.07, t.h * 0.07, t.w * 0.86, t.h * 0.86);
    t.nx = m + tw + (V.phone ? 14 : 24) + (is ? tw * 0.26 : 0);
    t.ny = y - Q.ns * 0.53;
    t.ns = Q.ns;
    t.mdy = Q.ns;
    t.no = hov >= 0 && !is && !V.touch ? 0.32 : 1;
    t.att = 0;
    return t;
  }
  var cutT = 0;
  function pile(i) {
    var j = i;
    if (cur === 'sentence') i = N - 1 - i;
    var w = Math.min(V.W * (cutT ? 0.36 : 0.44), V.H * 0.3, 250),
      h = w * 1.42,
      t = T0({ x: V.W / 2 + (i - 3.5) * 1.2, y: V.H * (V.phone ? 0.56 : 0.6) - (i - 3.5) * 1.2, w: w, h: h, r: (i - 3.5) * 1.1, z: i + 1, sh: 0.6, fl: 180 });
    if (cutT && performance.now() - cutT < CUT + i * RIF) {
      var sd = i % 2 ? 1 : -1;
      t.x += sd * w * 0.6;
      t.r += sd * 9;
      t.y -= (i >> 1) * 2.4;
      t.sh = 1.1;
    }
    i = j;
    artIn(t, i, w * 0.07, h * 0.24, w * 0.86, h * 0.6);
    return nameAt(t, 16, 14, Math.min(46, (w - 32) / NW[i]));
  }
  var CUT = 330,
    RIF = 36;
  function iconT(i) {
    var r = iconR[i],
      t = T0({ x: r.x, y: r.y + sy, w: r.w, h: r.h, rad: 14, no: 0, z: 66, att: 0 });
    artIn(t, i, r.w * 0.1, r.h * 0.1, r.w * 0.8, r.h * 0.8);
    return nameAt(t, 4, 10, 12);
  }
  function tuck(i) {
    var t = T0({ x: V.W / 2 + (i === 8 ? 36 : 112) * (V.phone ? 0.8 : 1), y: sy + V.vh - 48, w: 60, h: 40, rad: 20, o: 0, no: 0, z: 0 });
    return nameAt(t, 4, 10, 10);
  }
  /* ---------- a card that has become the page ---------- */
  function full(i, z) {
    var W = V.W,
      H = V.vh,
      t = T0({ x: W / 2, y: sy + H / 2, w: W + 140, h: H + 140, rad: 0, z: z, att: 0 }),
      bot = V.bot + (V.stack ? (V.phone ? 62 : 72) : 0),
      top,
      ns,
      L,
      R = ratio[i],
      fh = FY.h;
    if (V.wide) {
      L = clamp(W * 0.075, 48, 170);
      ns = Math.min(clamp(W * 0.128, 96, 250), H * 0.27, (W * 0.4) / NW[i], Math.max(64, H - V.bot - fh - 70));
      top = clamp((H - V.bot * 0.5) / 2 - (ns + 24 + fh) / 2, 30, H);
      t.aw = Math.min(W * 0.48, (H - V.bot - 40) * R);
      t.ax = W * 0.235;
      t.ay = 20 + (H - V.bot) / 2 - H / 2;
    } else {
      L = V.phone ? 20 : 48;
      ns = Math.min(V.phone ? W * 0.23 : 150, (W - 2 * L) / NW[i], H * 0.13);
      top = H - bot - fh - ns - (V.phone ? 26 : 46);
      var a0 = V.phone ? V.top + (bare ? -2 : 26) : bare ? 40 : 94,
        ah = top - a0 - 10;
      t.aw = Math.min(W * 0.88, ah * R);
      t.ax = 0;
      t.ay = a0 + ah / 2 - H / 2;
    }
    t.nx = L;
    t.ny = sy + top;
    t.ns = ns;
    FY.x = L;
    FY.y = sy + top + ns + (V.phone ? 12 : 22);
    return t;
  }
  function fillFocus(i) {
    var d = D[i];
    focus.className = 'focus c-' + d.k;
    focus.style.width = (V.wide ? Math.min(V.W * 0.4, 560) : V.W - (V.phone ? 40 : 96)) + 'px';
    focus.innerHTML =
      '<p class="q" style="--d:0">' +
      d.q +
      '</p><dl style="--d:1"><div><dt class="sr">Focus</dt><dd>' +
      d.c +
      '</dd></div><div><dt class="sr">Role</dt><dd>' +
      d.r +
      '</dd></div><div><dt class="sr">Location</dt><dd>' +
      d.l +
      '</dd></div></dl><div class="act" style="--d:2"><a class="btn" href="' +
      U +
      d.k +
      '" target="_blank" rel="noopener">View project' +
      ARR +
      '</a></div>';
    FY.h = focus.offsetHeight;
  }

  /* ---------- measuring ---------- */
  function measure() {
    var W = root.clientWidth,
      vh = innerHeight,
      ph = W < 800,
      wide = W >= 1000 || (W >= 760 && W > vh * 1.12),
      H = Math.max($('#probe').offsetHeight || vh, ph ? 620 : wide ? 660 : 760);
    RD = W > 2100 ? 18 : 12;
    DP = (devicePixelRatio || 1) >= 1.75 ? 2 : 1;
    V = {
      W: W,
      H: H,
      vh: vh,
      phone: ph,
      wide: wide,
      stack: W < 760,
      top: ph ? 14 : W > 1500 ? 96 : 84,
      ctr: clamp(H * 0.07, 46, 92),
      sb: ph && !bare ? 64 : 0,
      bot: ph ? 84 : 100,
      m: ph ? 16 : wide ? clamp(W * 0.018, 18, 34) : 24,
    };
    root.style.setProperty('--pad', V.m + 'px');
    if (ph) matchCorners();
    body.classList.toggle('is-m', ph);
    body.classList.toggle('is-t', !ph && W < 1080);
    body.classList.toggle('is-w', wide);
    body.classList.toggle('is-xl', W >= 1500);
    body.classList.toggle('is-xxl', W > 2100);
    cards.forEach(function (c) {
      c.mw = 0;
      NW[c.i] = c.nm.offsetWidth / 100;
      MW[c.i] = c.mt.offsetWidth;
      if (c.art) ratio[c.i] = c.art.naturalWidth / c.art.naturalHeight || 1;
    });
    // where the icons sit in the dock, with "All work" beside them or with Services and About
    var sm = W < 385,
      bw = V.stack ? (sm ? 36 : 39) : 48,
      g = V.stack ? (sm ? 4 : 5) : 6,
      tot = bw * 8 + g * 7,
      db = parseFloat(getComputedStyle(dock).bottom) || 18,
      i;
    [
      [iconR, DW[0]],
      [iconH, DW[1]],
    ].forEach(function (o) {
      var left = V.stack ? W / 2 - tot / 2 : W / 2 - (12 + 9 + tot + o[1]) / 2 + 9,
        y = V.stack ? vh - db - (ph ? 62 : 72) - 29 : vh - db - 32;
      for (i = 0; i < N; i++) o[0][i] = { x: left + bw / 2 + i * (bw + g), y: y, w: bw, h: V.stack ? 44 : bw };
    });
    lay();
  }
  function lay() {
    // everything that depends on the layout
    var ph = V.phone,
      W = V.W,
      H = V.H,
      m = V.m,
      L = LAY[cur];
    L.geo();
    var lw = W - 2 * m,
      fy;
    Q = { lh: H + (ph ? 26 : 56) };
    Q.ly = Q.lh + (ph ? 50 : 60);
    Q.rh = ph ? 68 : clamp(H * 0.105, 78, 108);
    Q.ns = ph ? 36 : Math.min(Q.rh * 0.72, W * 0.072);
    if (L.list) {
      fy = V.H + (ph ? 10 : 14);
      rows.forEach(function (r, i) {
        r.style.cssText = 'left:' + m + 'px;width:' + G.lw + 'px;top:' + (G.y0 + i * G.rh) + 'px;height:' + G.rh + 'px';
      });
    } else {
      fy = Q.ly + N * Q.rh;
      rows.forEach(function (r, i) {
        r.style.cssText = 'left:' + m + 'px;width:' + lw + 'px;top:' + (Q.ly + i * Q.rh) + 'px;height:' + Q.rh + 'px';
      });
    }
    lh.style.cssText = 'left:' + m + 'px;top:' + Q.lh + 'px;width:' + lw + 'px;height:44px';
    foot.style.cssText = 'left:' + m + 'px;width:' + lw + 'px;top:' + fy + 'px;padding-top:' + (ph ? 12 : 20) + 'px';
    var SH = fy + foot.offsetHeight + V.bot + (ph ? 14 : 20) + (V.stack && cur === 'dock' ? (ph ? 58 : 70) : 0),
      mx = Math.max(200, SH - V.vh);
    stage.style.height = SH + 'px';
    Q.len = Math.min(V.vh * 0.36, mx * 0.4);
    Q.go = Math.max(24, Q.ly - V.vh * 1.04);
    Q.st = Math.max(4, Math.min(Q.rh * 0.82, (mx - 14 - Q.len - Q.go) / (N - 1)));
    gauge(word);
    if (open >= 0) {
      fillFocus(open);
      focus.classList.add('on');
    }
  }
  var DW = [0, 0];
  function dockW() {
    var f = function (n) {
      var c = n.cloneNode(true);
      c.style.cssText = 'position:absolute;visibility:hidden;max-width:none;padding:0 18px;height:52px;transition:none';
      dock.appendChild(c);
      var w = c.offsetWidth;
      c.remove();
      return w;
    };
    DW = [f(allB), f(tabs[0]) + f(tabs[1]) + f(tabs[2]) + 4];
  }
  function putVoice(now) {
    clearTimeout(putVoice.t);
    voice.classList.add('off');
    var f = function () {
      voice.style.cssText = 'left:' + VB.x + 'px;top:' + VB.y + 'px;width:' + VB.w + 'px;text-align:' + VB.a + ';font-size:' + (VB.s || fs0()) + 'px';
      void voice.offsetWidth;
      if (!piled && !LAY[cur].og) voice.classList.remove('off');
    };
    now || RM ? f() : (putVoice.t = setTimeout(f, 250));
  }

  /* ---------- greeting ---------- */
  var word = HELLOS[0],
    gc = document.createElement('canvas').getContext('2d'),
    HS = { x: { v: 0, u: 0, t: 0 }, ax: { v: 0, u: 0, t: 0 }, s: { v: 0, u: 0, t: 0 }, y: { v: 0, u: 0, t: 0 }, o: { v: 0, u: 0, t: 0 } };
  var hop = 0,
    hopT = 0;
  function gauge(w) {
    word = w;
    gc.font = 'italic 100px "Instrument Serif", ui-serif, Georgia, serif';
    var ls = 'letterSpacing' in gc;
    if (ls) gc.letterSpacing = '-4px';
    var px = ls ? gc.measureText(w).width + 34 : gc.measureText(w).width * 0.98 + 16,
      m = gc.measureText(w),
      up = m.actualBoundingBoxAscent / 100,
      dn = m.actualBoundingBoxDescent / 100,
      s = Math.min(HB.s, ((HB.max || V.W - (V.phone ? 32 : 80)) / px) * 100, HB.s * Math.min(1, 0.8 / up, 0.27 / Math.max(0.01, dn)));
    HS.s.t = s;
    HS.y.t = HB.y + (HB.s - s) * 0.78;
    HS.x.t = HB.x;
    HS.ax.t = HB.ax;
    if (!ready || RM)
      for (var k in HS) {
        HS[k].v = HS[k].t;
        HS[k].u = 0;
      }
  }
  var ty = $('.ty', hello),
    tt = 0;
  function type() {
    var o = HELLOS.slice(1).sort(function () {
      return Math.random() - 0.5;
    });
    o.unshift(HELLOS[0]);
    var i = 0,
      n = 0,
      del = false;
    ty.textContent = '\u200b';
    (function tick() {
      var w = Array.from(o[i]);
      if (!del) {
        n++;
        if (n > w.length) {
          del = true;
          tt = setTimeout(tick, i ? 2600 : 4200);
          return;
        }
      } else {
        n--;
        if (n < 0) {
          del = false;
          n = 0;
          i = (i + 1) % o.length;
          gauge(o[i]);
        }
      }
      ty.textContent = w.slice(0, n).join('') || '\u200b';
      tt = setTimeout(tick, del ? 45 : i ? 95 : 62);
    })();
  }

  /* ---------- springs ---------- */
  function mk(T) {
    var s = {};
    KEYS.forEach(function (k) {
      s[k] = { v: T[k], u: 0, t: T[k] };
    });
    return s;
  }
  function step(p, dt, k, c) {
    if (p.v === p.t && !p.u) return;
    var n = Math.max(1, Math.ceil(dt / 0.008)),
      h = dt / n;
    while (n--) {
      p.u += (-k * (p.v - p.t) - c * p.u) * h;
      p.v += p.u * h;
    }
    if (Math.abs(p.v - p.t) < 0.004 && Math.abs(p.u) < 0.02) {
      p.v = p.t;
      p.u = 0;
    }
  }
  function jump(c, T) {
    if (T) {
      c.T = T;
      if (!c.s) c.s = mk(T);
      KEYS.forEach(function (k) {
        c.s[k].t = T[k];
      });
      setZ(c, T.z);
    }
    KEYS.forEach(function (k) {
      c.s[k].v = c.s[k].t;
      c.s[k].u = 0;
    });
  }
  function setZ(c, z) {
    if (c.z !== z) {
      c.z = z;
      c.el.style.zIndex = z;
    }
    c.zt = 0;
  }
  function px(v) {
    return Math.round(v * DP) / DP;
  }
  function apply(c, T, now) {
    if (!T.r && !T.fl && !T.bob && cur !== 'original') {
      var w = px(T.w),
        h = px(T.h);
      T.x = px(T.x - T.w / 2) + w / 2;
      T.y = px(T.y - T.h / 2) + h / 2;
      T.w = w;
      T.h = h;
      if (!T.nr) {
        T.nx = px(T.nx);
        T.ny = px(T.ny);
      }
    }
    c.T = T;
    KEYS.forEach(function (k) {
      c.s[k].t = T[k];
    });
    if (!RM && now < soften && c.i < N && (Math.abs(c.s.nr.v - T.nr) > 9 || (!LAY[cur].list && Math.abs(c.s.h.v - T.h) > T.h * 0.22))) c.s.no.t = c.s.mo.t = 0;
    if (T.z >= c.z) setZ(c, T.z);
    else if (!c.zt) c.zt = now + (c.zl || 170);
    else if (now > c.zt) {
      setZ(c, T.z);
      c.zl = 0;
    }
  }

  /* ---------- targets, every frame ---------- */
  function ease(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  // a card leaves the hand as its own row comes into view, and is home before the row is a third of the way up
  function prog(i) {
    if (LAY[cur].list) return 0;
    var a = Q.go + i * Q.st;
    return RM ? (sy > a + Q.len * 0.5 ? 1 : 0) : clamp((sy - a) / Q.len, 0, 1);
  }
  function targets(now) {
    var H = LAY[cur].place(now);
    for (var i = 0; i < ALL; i++) {
      var c = cards[i],
        t;
      c.p = 0;
      if (now < hold && c.T) t = c.T;
      else if (piled) t = i < N ? pile(i) : tuck(i);
      else if (now < c.at && c.T) t = c.T;
      else {
        t = H[i] || tuck(i);
        if (drag && drag.card === i) {
          var ox = t.nx - t.x,
            oy = t.ny - t.y;
          t.x = P.x - drag.ox;
          t.y = P_y() - drag.oy;
          t.nx = t.x + ox;
          t.ny = t.y + oy;
          t.z = 40;
          t.sh = cur === 'dock' ? 0 : 2.4;
          t.st = 0;
        } else if (i < N) {
          var p = prog(i);
          if (p > 0) {
            var e = ease(p),
              b = listT(i);
            if (p < 1) {
              var no = p < 0.5 ? t.no * clamp(1 - p * 3.2, 0, 1) : b.no * clamp((p - 0.7) / 0.28, 0, 1);
              if (p >= 0.5 || t.no < 0.05) {
                t.nx = b.nx;
                t.ny = b.ny;
                t.ns = b.ns;
                t.nr = 0;
              }
              for (var k = 0; k < KEYS.length; k++) {
                var q = KEYS[k];
                t[q] += (b[q] - t[q]) * e;
              }
              t.no = no;
              t.z = p > 0.45 ? 2 : t.z;
              t.tilt = 0;
              t.mo *= 1 - Math.min(1, p * 4);
              t.qo *= 1 - Math.min(1, p * 4);
            } else t = b;
          }
          c.p = p;
        }
      }
      if (i === open) t = full(i, 72);
      else if (i === prev) {
        if (now < prevT) t = full(i, 68);
        else {
          prev = -1;
          jump(c, t);
          continue;
        }
      }
      if (RM) jump(c, t);
      else {
        apply(c, t, now);
        if (t.hard && !(c.p > 0) && i !== open)
          (now > c.at + 900 ? HARD2 : HARD).forEach(function (k) {
            c.s[k].v = c.s[k].t;
            c.s[k].u = 0;
          });
      }
    }
  }

  /* ---------- render ---------- */
  function put(c, k, e, p, v) {
    if (c.last[k] !== v) {
      c.last[k] = v;
      p.slice(0, 2) === '--' ? e.style.setProperty(p, v) : (e.style[p] = v);
    }
  }
  function render(c, now) {
    var s = c.s,
      x = s.x.v,
      y = s.y.v,
      w = Math.max(1, s.w.v),
      h = Math.max(1, s.h.v),
      big = clamp(1 - (w - 460) / 300, 0, 1),
      fl = s.fl.v;
    var lean = RM ? 0 : clamp(s.x.u * 0.0042, -9, 9) * s.att.v * big,
      bob = RM ? 0 : Math.sin((now / 1000) * 1.1 + c.i * 0.8) * s.bob.v,
      tx = 0,
      ty2 = 0;
    if (c.T.tilt && P.on && open < 0 && !drag && Math.abs(P.x - x) < w * 0.6 && c.i === hov) {
      ty2 = clamp((P.x - x) / w, -0.5, 0.5) * 12 * c.T.tilt;
      tx = -clamp((P_y() - y) / h, -0.5, 0.5) * 9 * c.T.tilt;
    }
    c.rx += (tx - c.rx) * E12;
    c.ry += (ty2 - c.ry) * E12;
    if (Math.abs(c.rx) + Math.abs(c.ry) < 0.01) c.rx = c.ry = 0;
    var ry = c.ry + fl,
      face = Math.cos(fl * rad) >= 0;
    put(
      c,
      'el',
      c.el,
      'transform',
      bob || c.rx || ry || Math.abs(lean) > 0.01
        ? 'translate(' +
            F(x) +
            'px,' +
            F(y + bob) +
            'px)' +
            (c.rx || ry ? ' perspective(1300px) rotateX(' + F(c.rx) + 'deg) rotateY(' + F(ry) + 'deg)' : '') +
            ' rotate(' +
            F(lean) +
            'deg) translate(' +
            F(-x) +
            'px,' +
            F(-y) +
            'px)'
        : 'none',
    );
    var mv =
      bob ||
      c.rx ||
      ry ||
      lean ||
      KEYS.some(function (k) {
        return s[k].u !== 0;
      });
    if (mv) c.rt = 0;
    else if (!c.rt) c.rt = now;
    put(c, 'wc', c.el, 'willChange', !mv && now - c.rt > 60 ? 'auto' : 'transform');
    put(c, 'bw', c.bg, 'width', F(w) + 'px');
    put(c, 'bh', c.bg, 'height', F(h) + 'px');
    put(c, 'br', c.bg, 'borderRadius', F(Math.max(0, s.rad.v)) + 'px');
    put(c, 'bt', c.bg, 'transform', 'translate(' + F(x - w / 2) + 'px,' + F(y - h / 2) + 'px) rotate(' + F(s.r.v) + 'deg)');
    put(c, 'sh', c.bg, '--sh', F(Math.max(0, s.sh.v)));
    put(c, 'bk', c.bk, 'opacity', face ? '0' : '1');
    var o = clamp(s.o.v, 0, 1);
    put(c, 'bo', c.bg, 'opacity', F(o));
    put(c, 'v', c.el, 'visibility', o < 0.01 && s.no.v < 0.01 ? 'hidden' : 'visible');
    if (c.art) {
      put(c, 'fa', c.face, 'opacity', F(clamp(s.fa.v, 0, 1)));
      var pw = clamp(w / 300, 0.1, 1.6) * clamp(s.fa.v, 0, 1),
        px = RM ? 0 : (P.lx - 0.5) * -13 * pw,
        py = RM ? 0 : (P.ly - 0.5) * -9 * pw,
        lag = RM ? 0 : clamp(s.x.u * -0.01, -w * 0.05, w * 0.05) * big * s.att.v;
      put(c, 'ov', c.bg, 'overflow', s.fa.v < 0.03 ? 'visible' : 'hidden');
      put(
        c,
        'art',
        c.art,
        'transform',
        'translate(' +
          F(s.ax.v + px + lag) +
          'px,' +
          F(s.ay.v + py) +
          'px) rotate(' +
          F(s.ar.v - lean * 0.4) +
          'deg) scale(' +
          (s.aw.v / (c.art.naturalWidth || 1000)).toFixed(4) +
          ') translate(-50%,-50%)',
      );
      var qo = clamp(s.qo.v, 0, 1);
      put(c, 'qo', c.more, 'opacity', F(clamp(qo * 1.6 - 0.6, 0, 1)));
      put(c, 'qt', c.more, 'transform', 'translateY(' + F((1 - qo) * 24) + 'px)');
      var g = clamp(s.go.v, 0, 1.2);
      put(c, 'go', c.go, 'transform', 'scale(' + F(Math.max(0.01, g)) + ') rotate(' + F((1 - g) * -70) + 'deg)');
      put(c, 'goo', c.go, 'opacity', F(clamp(g * 1.5, 0, 1)));
      var st = clamp(s.st.v, 0, 1.3);
      put(c, 'icv', c.ic, 'visibility', st > 0.02 ? 'visible' : 'hidden');
      if (st > 0.02)
        put(
          c,
          'ict',
          c.ic,
          'transform',
          'translate(' + F(x + s.ix.v - 30) + 'px,' + F(y + s.iy.v - 30 + (1 - st) * 40) + 'px) rotate(' + F(14 - (1 - st) * 60) + 'deg) scale(' + F(st) + ')',
        );
    }
    put(
      c,
      'nt',
      c.nm,
      'transform',
      'translate(' + F(s.nx.v) + 'px,' + F(s.ny.v) + 'px) rotate(' + F(s.nr.v) + 'deg) scale(' + (Math.max(1, s.ns.v) / 100).toFixed(4) + ')',
    );
    put(c, 'no', c.nm, 'opacity', face ? F(clamp(s.no.v, 0, 1)) : '0');
    put(
      c,
      'mt',
      c.mt,
      'transform',
      'translate(' + F(s.nx.v) + 'px,' + F(s.ny.v) + 'px) rotate(' + F(s.nr.v) + 'deg) translate(' + F(s.mdx.v) + 'px,' + F(s.mdy.v) + 'px)',
    );
    put(c, 'mo', c.mt, 'opacity', face ? F(clamp(s.mo.v, 0, 1)) : '0');
  }
  var fc = {},
    lastT = 0,
    E12 = 0.12;
  function per(k, dt) {
    return 1 - Math.pow(1 - k, dt * 60);
  }
  function flag(k, e, cl, v) {
    if (fc[k] !== v) {
      fc[k] = v;
      e.classList.toggle(cl, v);
    }
  }
  function frame(now) {
    var dt = clamp((now - lastT) / 1000, 0.001, 0.034);
    lastT = now;
    frames++;
    var e7 = per(0.07, dt);
    E12 = per(0.12, dt);
    E22 = per(0.22, dt);
    if (offT && now > offT) setHov(-1, true);
    P.lx += ((P.on ? P.x / V.W : 0.5) - P.lx) * e7;
    P.ly += ((P.on ? P.cy / V.vh : 0.5) - P.ly) * e7;
    if (!(down && down.mode === 'car')) {
      car.t += (car.g - car.t) * (RM ? 1 : 1 - Math.exp(-dt * 11));
      if (Math.abs(car.t - car.g) < 0.001) car.t = car.g;
    }
    if (ogS === 2) {
      requestAnimationFrame(frame);
      return;
    }
    targets(now);
    if (ogS === 1 && ogAt && now > ogAt && ogLanded()) ogShow();
    var soft = now < soften,
      k = soft ? 112 : 185,
      cc = soft ? 20.2 : 26.4,
      list = LAY[cur].list,
      up = !piled && open < 0;
    cards.forEach(function (c) {
      var d = drag && drag.card === c.i,
        car1 = down && down.mode === 'car';
      if (!RM)
        KEYS.forEach(function (q) {
          q === 'fl'
            ? step(c.s.fl, dt, 78, 15.5)
            : q === 'st'
              ? step(c.s.st, dt, 260, 17)
              : q === 'no' && c.s.no.t < 0.5
                ? step(c.s.no, dt, 640, 50)
                : step(c.s[q], dt, d || car1 ? 420 : FAST[q] ? 190 : k, d || car1 ? 34 : FAST[q] ? 30 : cc);
        });
      render(c, now);
      if (c.i >= N) return;
      var L1 = list ? !piled && now > c.at : (c.p || 0) > 0.5;
      flag('l' + c.i, c.el, 'lst', L1 && open !== c.i);
      flag('h' + c.i, c.el, 'hov', c.i === hov || c.i === open || (cur === 'gallery' && c.i === sel && !V.phone && (c.p || 0) < 0.5));
      flag('r' + c.i, rows[c.i], 'on', list ? L1 : (c.p || 0) > 0.62);
      flag('ra' + c.i, rows[c.i], 'a', c.i === hov && (list || (c.p || 0) > 0.9));
      flag('d' + c.i, dotE[c.i], 'a', c.i === sel);
    });
    HS.o.t = HB.o === 0 || (cur === 'dock' && hov >= 0 && sy < V.H * 0.08) ? 0 : 1;
    if (hop) {
      HS.o.t = 0;
      if (hop === 1 && HS.o.v < 0.05) {
        HS.x.v = HS.x.t;
        HS.s.v = HS.s.t;
        HS.ax.v = HS.ax.t;
        HS.y.v = HS.y.t + 14;
        HS.o.v = 0;
        for (var u in HS) HS[u].u = 0;
        hop = 2;
        hopT = Math.max(now + 170, hold);
      } else if (hop === 2 && now > hopT) hop = 0;
    }
    for (var q in HS) {
      if (hop === 1 && q !== 'o') continue;
      if (hop === 2 && q !== 'o') {
        HS[q].v = HS[q].t + (q === 'y' ? 14 : 0);
        continue;
      }
      if (RM) {
        HS[q].v = HS[q].t;
        HS[q].u = 0;
      } else step(HS[q], dt, q === 'o' ? (hop === 1 ? 900 : 260) : k, q === 'o' ? (hop === 1 ? 60 : 32) : cc);
    }
    var ht = 'translate(' + F(HS.x.v) + 'px,' + F(HS.y.v) + 'px) scale(' + (HS.s.v / 100).toFixed(4) + ') translate(' + F(-HS.ax.v * 100) + '%,0)';
    if (fc.ht !== ht) hello.style.transform = fc.ht = ht;
    var ho = F(clamp(HS.o.v, 0, 1));
    if (fc.ho !== ho) hello.style.opacity = fc.ho = ho;
    var so = cur === 'sentence' && !piled;
    flag('so', sent, 'on', so);
    flag('sd', sent, 'dim', so && hov >= 0);
    if (cur === 'sentence')
      words.forEach(function (w, i) {
        var v = i === hov;
        if (w._a !== v) {
          w._a = v;
          w.classList.toggle('a', v);
        }
      });
    if (cur === 'sentence' && G.tok) {
      var off = so && hov >= 0 && !V.phone && G.spot[hov] ? G.spot[hov].off : [];
      G.tok.forEach(function (q) {
        var v = off.indexOf(q) >= 0;
        if (q.e._o !== v) {
          q.e._o = v;
          q.e.classList.toggle('gone', v);
        }
      });
    }
    flag('do', dots, 'on', cur === 'gallery' && V.phone && up);
    flag('lh', lh, 'on', sy > V.H * 0.18);
    if (open >= 0) {
      if (fc.fx !== FY.x) focus.style.left = (fc.fx = FY.x) + 'px';
      if (fc.fy !== FY.y) focus.style.top = (fc.fy = FY.y) + 'px';
    }
    if (LAY[cur].after) LAY[cur].after();
    if ((open >= 0 || cur === 'dock') && !V.stack) magnify();
    requestAnimationFrame(frame);
  }
  var E22 = 0.22,
    mg = [1, 1, 1, 1, 1, 1, 1, 1],
    magOn = false,
    dockP = null;
  function magnify() {
    var ex = 0,
      any = false,
      I = open >= 0 ? iconR : iconH;
    for (var i = 0; i < N; i++) {
      var d = dockP == null ? 1e4 : Math.abs(dockP - I[i].x),
        t = RM ? 1 : 1 + 0.42 * Math.exp((-d * d) / 4200);
      mg[i] += (t - mg[i]) * E22;
      if (Math.abs(mg[i] - 1) < 0.002 && t < 1.002) mg[i] = 1;
      else any = true;
      ex += (mg[i] - 1) * 48;
    }
    if (any || magOn) {
      appB.forEach(function (b, i) {
        b.style.setProperty('--g', mg[i].toFixed(3));
      });
      apps.style.setProperty('--x', ex.toFixed(1) + 'px');
      apps.classList.toggle('mag', any);
      magOn = any;
    }
  }
  dock.addEventListener('pointermove', function (e) {
    dockP = e.pointerType === 'touch' ? null : e.clientX;
  });
  dock.addEventListener('pointerleave', function () {
    dockP = null;
    hiDock();
  });

  /* ---------- actions ---------- */
  function mood() {
    var dk = root.dataset.theme === 'dark',
      i = open >= 0 ? open : hov < N ? hov : -1,
      st = skyE.style,
      b = dk ? '#000' : '#fff';
    if (i < 0) {
      ['--s1', '--s2', '--s3'].forEach(function (p) {
        st.removeProperty(p);
      });
      root.style.removeProperty('--page');
      return;
    }
    var m = function (p) {
      return 'color-mix(in srgb,' + cards[i].col + ' ' + p + '%,' + b + ')';
    };
    st.setProperty('--s1', m(dk ? 40 : 34));
    st.setProperty('--s2', m(dk ? 24 : 20));
    st.setProperty('--s3', m(dk ? 46 : 42));
    if (open >= 0)
      root.style.setProperty(
        '--page',
        'color-mix(in srgb,' + (dk && D[i].k === 'capitalone' ? '#0a6cab' : cards[i].col) + ' ' + (dk ? 33 : 23) + '%,' + b + ')',
      );
    else if ((cur === 'sentence' || cur === 'dock') && sy < V.H * 0.2) root.style.setProperty('--page', m(dk ? 14 : 10));
    else root.style.removeProperty('--page');
  }
  function say(i) {
    // the line under the greeting speaks for the project you are pointing at
    var on = i >= 0 && i < N && LAY[cur].q && sy < V.H * 0.2 && !V.phone;
    if (on) {
      ask.textContent = D[i].q;
      ask.className = 'ask c-' + D[i].k;
    }
    voice.classList.toggle('q', !!on);
  }
  function pick(i) {
    if (i === sel) return;
    sel = i;
    car.g = i;
  }
  function setHov(i, now) {
    if (i === -1 && hov >= 0 && !now && !RM) {
      if (!offT) offT = performance.now() + 130;
      return;
    }
    offT = 0;
    if (i === hov) return;
    hov = i;
    if (i >= 0 && i < N && LAY[cur].sticky && !V.phone && prog(0) < 0.05) pick(i);
    stage.classList.toggle('point', i >= 0 || i === -2);
    if (i === -2) hov = -1;
    say(hov);
    mood();
  }
  function hit() {
    if (piled || cur === 'original' || performance.now() < soften - 900) return -1;
    var x = P.x,
      y = P_y(),
      p = sy / V.H,
      L = LAY[cur];
    if (!L.list) {
      if (y > Q.ly && y < Q.ly + Q.rh * N) {
        var ro = Math.floor((y - Q.ly) / Q.rh);
        if (prog(ro) > 0.9) return x > V.m - 10 && x < V.W - V.m + 10 ? ro : -1;
      }
      if (p > 0.08 || prog(0) > 0.02) return -1;
    }
    return L.hit ? L.hit(x, y) : hitCards(x, y);
  }
  function still(e) {
    if (!e.ctrlKey && e.cancelable) e.preventDefault();
  }
  function lock(v) {
    removeEventListener('wheel', still);
    if (v) addEventListener('wheel', still, { passive: false });
  }
  var pushed = false;
  function note(m) {
    try {
      history[m + 'State'](m === 'push' ? { project: 1 } : null, '');
      return true;
    } catch (e) {
      return false;
    }
  }
  function openP(i, quiet) {
    if (i < 0 || open >= 0 || piled) return;
    if (i >= N) {
      top.location.href = U + D[i].k;
      return;
    }
    setHov(-1, true);
    open = i;
    sel = i;
    car.g = car.t = i;
    soften = performance.now() + 900;
    fillFocus(i);
    full(i, 72);
    lock(true);
    body.classList.add('is-open');
    press();
    mood();
    clearTimeout(openP.t);
    openP.t = setTimeout(
      function () {
        focus.classList.add('on');
      },
      RM ? 0 : 150,
    );
    live.textContent = D[i].n + ' project';
    hiDock();
    tab();
    if (!quiet) {
      pushed = note('push');
    }
  }
  function closeNow() {
    if (open < 0) return;
    var i = open,
      c = cards[i];
    open = -1;
    prev = -1;
    c.zl = 430;
    soften = performance.now() + 900;
    clearTimeout(openP.t);
    clearTimeout(choose.t);
    focus.classList.remove('on');
    lock(false);
    body.classList.remove('is-open');
    press();
    mood();
    hiDock();
    tab();
    if (kb) focEl(i).focus({ preventScroll: true });
    live.textContent = 'All work';
  }
  function closeP() {
    if (open < 0) return;
    if (pushed) {
      pushed = false;
      history.back();
      setTimeout(function () {
        if (open >= 0) closeNow();
      }, 120);
    } else {
      closeNow();
    }
  }
  addEventListener('popstate', function () {
    pushed = false;
    closeNow();
  });
  function choose(i) {
    if (i === open || open < 0) return;
    var c = cards[i];
    prev = open;
    prevT = performance.now() + (RM ? 0 : 640);
    open = sel = i;
    car.g = car.t = i;
    soften = performance.now() + 1000;
    focus.classList.remove('on');
    if (!RM) {
      jump(c, iconT(i));
      setZ(c, 72);
    }
    clearTimeout(choose.t);
    choose.t = setTimeout(
      function () {
        if (open !== i) return;
        fillFocus(i);
        void focus.offsetWidth;
        focus.classList.add('on');
      },
      RM ? 0 : 190,
    );
    press();
    mood();
    live.textContent = D[i].n + ' project';
    try {
      history.replaceState(history.state, '', hash(i));
    } catch (e) {}
  }
  function press() {
    appB.forEach(function (b, i) {
      b.setAttribute('aria-pressed', i === open);
      b.tabIndex = open >= 0 || cur === 'dock' ? 0 : -1;
    });
  }
  function tab() {
    var off = open >= 0;
    cards.forEach(function (c) {
      c.el.tabIndex = off || (c.i >= N && !LAY[cur].all) || (c.i >= N && V.phone) ? -1 : 0;
      off || (c.i >= N && !LAY[cur].all) ? c.el.setAttribute('aria-hidden', 'true') : c.el.removeAttribute('aria-hidden');
    });
    $$('a', sent).forEach(function (a) {
      a.tabIndex = !off && cur === 'sentence' ? 0 : -1;
    });
    $$('a', lh)
      .concat($$('a', foot))
      .forEach(function (a) {
        a.tabIndex = off ? -1 : 0;
      });
  }
  function dealOut(st) {
    var t = performance.now();
    cards.forEach(function (c) {
      c.at = c.i < N ? t + (cur === 'sentence' ? 120 + c.i * st * 0.95 : (N - 1 - c.i) * st) : t;
    });
    piled = false;
    soften = t + 1500;
    setTimeout(function () {
      if (!piled && !LAY[cur].og) voice.classList.remove('off');
    }, 240);
  }
  function deal(first) {
    // gather face down, then deal from the top of the pile
    if (open >= 0 || (piled && !first) || RM || cur === 'original') return;
    cutT = 0;
    spin();
    setHov(-1, true);
    if (sy > V.H * 0.05 && !first) toTop();
    piled = true;
    var w = first ? 0 : 620;
    soften = performance.now() + w + 1500;
    voice.classList.add('off');
    clearTimeout(deal.t);
    deal.t = setTimeout(function () {
      dealOut(62);
    }, w);
  }
  function toTop() {
    scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  }
  function classes() {
    Object.keys(LAY).forEach(function (l) {
      body.classList.toggle('is-' + l, l === cur);
    });
    if (api.on) api.on(cur);
    $('h1').hidden = cur === 'original';
  }
  function setLayout(n, cut) {
    if (n === cur) return;
    if (open >= 0) closeNow();
    pushed = false;
    setHov(-1, true);
    drag = null;
    down = null;
    clearTimeout(deal.t);
    clearTimeout(ogT);
    var now = performance.now(),
      was = cur;
    if (was === 'original') ogLeave();
    if (sy > 0) {
      cards.forEach(function (c) {
        ['y', 'ny'].forEach(function (k) {
          c.s[k].v -= sy;
          c.s[k].t -= sy;
          c.T[k] -= sy;
        });
      });
      HS.y.v -= sy;
      scrollTo({ top: 0, behavior: 'instant' });
      sy = 0;
      dir();
    }
    cur = n;
    if (LAY[n].enter) LAY[n].enter();
    classes();
    sent.classList.remove('live');
    clearTimeout(setLayout.l);
    setLayout.l = setTimeout(function () {
      sent.classList.add('live');
    }, 1100);
    piled = false;
    cutT = 0;
    if (n === 'original') ogEnter();
    lay();
    if (!RM && (Math.hypot(HS.x.t - HS.x.v, HS.y.t - HS.y.v) > 50 || Math.abs(HS.ax.t - HS.ax.v) > 0.1 || Math.abs(HS.s.t / HS.s.v - 1) > 0.3)) hop = 1;
    car.t = car.g = sel;
    press();
    tab();
    soften = now + 1300;
    var wait = 0;
    now = Math.max(now, hold);
    if (cut && !RM) {
      piled = true;
      cutT = now;
      wait = CUT + N * RIF + 130 + Math.max(0, now - performance.now());
      soften = now + wait + 1300;
      voice.classList.add('off');
      deal.t = setTimeout(function () {
        dealOut(44);
      }, wait);
      wait += N * 44;
    } else if (LAY[n].gather && !RM) {
      piled = true;
      voice.classList.add('off');
      deal.t = setTimeout(function () {
        dealOut(50);
      }, 480);
    } else {
      cards.forEach(function (c) {
        c.at = now + (RM ? 0 : c.i * 24);
      });
      wait = ALL * 24;
    }
    if (n === 'original') {
      if (RM) ogShow();
      else {
        ogAt = now + wait + 160;
        ogT = setTimeout(ogShow, wait + 1500);
      }
    }
    putVoice();
    hiDock();
  }

  /* ---------- the original home: the site's own markup, styles and scripts, in a layer of its own ---------- */
  var og = null,
    ogS = 0,
    ogT = 0,
    ogF = 0,
    ogAt = 0,
    hold = 0; // ogS: 0 away, 1 cards on their way, 2 on screen
  function ogMount() {
    if (og) return og;
    og = mountOriginal(
      ogH,
      OGC,
      $('#original').innerHTML,
      ogTheme,
      'js m-vt m-drift m-parallax m-draw m-wipe m-hello m-settle m-focus m-reveal m-glass m-zoom m-peek m-slide m-ring m-wave m-tv m-arrive m-rise m-snap m-develop arrived landed',
    );
    return og;
  }
  function ogWarm() {
    ogMount()
      .cards()
      .forEach(function (c) {
        if (c.img && c.img.decode) c.img.decode().catch(function () {});
      });
  }
  function ogEnter() {
    ogMount();
    clearTimeout(ogF);
    og.still();
    ogH.hidden = false;
    ogH.className = '';
    ogH.style.top = '';
    $('.gallery', og.R).scrollLeft = 0;
    ogH.dispatchEvent(new Event('og:show'));
    ogS = 1;
  }
  function ogLanded() {
    for (var i = 0; i < ALL; i++) {
      var c = cards[i],
        s = c.s,
        t = c.T;
      if (t.x - t.w / 2 > V.W + 40 || t.y - t.h / 2 > V.vh + 40) continue;
      if (Math.abs(s.x.v - t.x) + Math.abs(s.y.v - t.y) + Math.abs(s.w.v - t.w) + Math.abs(s.r.v) * 4 + Math.abs(s.fl.v) > 2.4 || s.o.v < 0.97) return false;
    }
    return true;
  }
  function ogShow() {
    clearTimeout(ogT);
    ogAt = 0;
    ogH.className = 'on';
    ogT = setTimeout(
      function () {
        if (cur === 'original') {
          ogS = 2;
          body.classList.add('og-on');
        }
      },
      RM ? 0 : 430,
    );
  }
  function ogLeave() {
    ogAt = 0;
    if (!RM && ogH.className) hold = performance.now() + 120; // pick the cards up from exactly where the page left them
    if (ogS === 2) {
      LAY.original.geo();
      cards.forEach(function (c) {
        jump(c, G.out[c.i]);
      });
      HS.x.v = HB.x;
      HS.y.v = HB.y;
      HS.s.v = HB.s;
      HS.ax.v = HB.ax;
      HS.o.v = 0;
      for (var k in HS) HS[k].u = 0;
    }
    body.classList.remove('og-on');
    ogH.style.top = -sy + 'px';
    ogH.className = ogH.className ? 'on out' : 'out';
    ogS = 0;
    scrollTo({ top: 0, behavior: 'instant' });
    sy = 0;
    dir();
    void ogH.offsetWidth;
    ogH.className = 'out';
    ogF = setTimeout(
      function () {
        ogH.hidden = true;
      },
      RM ? 0 : 260,
    );
  }

  function focEl(i) {
    return cur === 'sentence' && prog(i) < 0.5 ? $('a', words[i]) : cards[i].el;
  }

  /* ---------- pointer, keys ---------- */
  function pt(e) {
    P.x = e.clientX - stage.getBoundingClientRect().left;
    P.cy = e.clientY;
  }
  var OUT = '.focus,.lh a,.foot a',
    upT = 0,
    lastTouch = 0;
  stage.addEventListener('pointermove', function (e) {
    pt(e);
    var mouse = e.pointerType !== 'touch';
    if (mouse) P.on = true;
    kb = false;
    if (down) {
      var dx = e.clientX - down.x,
        dy = e.clientY - down.y;
      if (!down.mode && Math.hypot(dx, dy) > 7 && open < 0 && sy < V.H * 0.05) {
        if (cur === 'gallery' && V.phone) {
          if (Math.abs(dx) > Math.abs(dy)) {
            down.mode = 'car';
            down.c = car.t;
            down.px = e.clientX;
            down.pt = e.timeStamp;
            down.vx = 0;
          }
        } else if (LAY[cur].grab && (down.i >= 0 || LAY[cur].free) && (mouse || down.grip || Math.abs(dx) > Math.abs(dy))) {
          down.mode = 'play';
          hov = LAY[cur].free ? -1 : down.i;
          offT = 0;
          LAY[cur].grab(down.i);
          stage.classList.add('grabbing');
        } else if (mouse && (cur === 'deck' || cur === 'dock') && !V.phone && down.i >= 0 && down.i < N) {
          down.mode = 'card';
          var c = cards[down.i];
          drag = { card: down.i, ox: P.x - c.s.x.v, oy: P_y() - c.s.y.v };
          hov = down.i;
          stage.classList.add('grabbing');
        }
        if (down.mode)
          try {
            stage.setPointerCapture(e.pointerId);
          } catch (_) {}
      }
      if (down.mode === 'play') LAY[cur].pull();
      if (down.mode === 'car') {
        car.t = clamp(down.c - dx / G.cw, -0.35, N - 0.65);
        down.vx = (e.clientX - down.px) / Math.max(1, e.timeStamp - down.pt);
        down.px = e.clientX;
        down.pt = e.timeStamp;
        sel = clamp(Math.round(car.t), 0, N - 1);
        car.g = sel;
      }
      return;
    }
    if (mouse && open < 0) {
      setHov(hit());
      var h = hov >= 0 ? hov : cur === 'gallery' ? sel : -1;
      if (h >= 0) {
        var s = cards[h].s,
          b = cards[h].bg.style;
        b.setProperty('--mx', P.x - s.x.v + s.w.v / 2 + 'px');
        b.setProperty('--my', P_y() - s.y.v + s.h.v / 2 + 'px');
      }
    }
  });
  var far = false;
  stage.addEventListener('pointerdown', function (e) {
    far = false;
    if (e.button || e.target.closest(OUT)) return;
    pt(e);
    kb = false;
    if (e.pointerType === 'touch') lastTouch = performance.now();
    down = { x: e.clientX, y: e.clientY, i: open < 0 ? hit() : -1 };
    if (e.pointerType === 'touch' && LAY[cur].grip && down.i >= 0) {
      down.grip = touching = true; // this finger holds a card, so it doesn't scroll the page
      setHov(down.i);
    }
  });
  addEventListener('pointerup', function (e) {
    if (!down) return;
    var d = down;
    down = null;
    far = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 9;
    if (d.mode === 'car') {
      sel = car.g = clamp(Math.round(car.t - clamp(d.vx * 1.1, -1, 1) * 0.6), 0, N - 1);
    }
    touching = false;
    if (d.mode === 'play') {
      LAY[cur].drop();
      stage.classList.remove('grabbing');
      if (e.pointerType === 'touch') setHov(-1, true);
    }
    if (d.mode === 'card') {
      drag = null;
      stage.classList.remove('grabbing');
      pt(e);
      hov = -1;
      offT = 0;
      setHov(hit());
    }
    if (d.mode) upT = performance.now();
  });
  addEventListener('pointercancel', function () {
    if (down && down.mode === 'car') car.g = sel;
    if (down && down.mode === 'play') LAY[cur].drop();
    touching = false;
    down = null;
    drag = null;
    stage.classList.remove('grabbing');
  });
  // swipes, for the open project
  var ts = null;
  stage.addEventListener(
    'touchstart',
    function (e) {
      ts = open >= 0 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    },
    { passive: true },
  );
  stage.addEventListener(
    'touchmove',
    function (e) {
      if ((open >= 0 || (down && (down.grip || down.mode === 'play'))) && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  stage.addEventListener('touchend', function (e) {
    if (!ts || open < 0) return;
    var dx = e.changedTouches[0].clientX - ts.x,
      dy = e.changedTouches[0].clientY - ts.y;
    ts = null;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) {
      upT = performance.now();
      choose((open + (dx < 0 ? 1 : -1) + N) % N);
    } else if (dy > 90) {
      upT = performance.now();
      closeP();
    }
  });
  stage.addEventListener('pointerleave', function () {
    if (down) return;
    P.on = false;
    setHov(-1);
  });
  stage.addEventListener('click', function (e) {
    if (e.target.closest(OUT)) return;
    if (e.detail && far) {
      far = false;
      e.preventDefault();
      return;
    }
    var a = e.target.closest('[data-i]');
    if (a && (e.metaKey || e.ctrlKey || e.shiftKey)) return;
    e.preventDefault();
    if (performance.now() - upT < 60 || open >= 0) return;
    if (e.detail === 0 && a) {
      kb = true;
      openP(+a.dataset.i);
      return;
    }
    pt(e);
    var i = hit(),
      touch = performance.now() - lastTouch < 900;
    if (i === -2) i = sel;
    if (i < 0) return;
    if (prog(0) < 0.05 && i < N && i !== sel && ((cur === 'gallery' && (touch || V.phone)) || (cur === 'deck' && V.phone))) {
      pick(i);
      return;
    }
    openP(i);
  });
  stage.addEventListener('focusin', function (e) {
    var a = e.target.closest('[data-i]');
    if (!a || !a.matches(':focus-visible') || open >= 0) return;
    kb = true;
    var i = +a.dataset.i;
    if (i < N && (V.phone || LAY[cur].sticky)) pick(i);
    var rowY = LAY[cur].list ? -1 : i < N ? Q.ly + i * Q.rh : -1;
    if (rowY >= 0 && (prog(i) > 0.5 || (cur === 'sentence' && a.classList.contains('card')))) {
      if (rowY < sy + 20 || rowY + Q.rh > sy + V.vh - 110) scrollTo({ top: rowY - V.vh / 2 });
    }
    if (LAY[cur].nudge && i < N && !RM) LAY[cur].nudge(i);
    else if (cur === 'orbit' && i < N) LAY.orbit.nudge(i);
    setHov(i);
  });
  stage.addEventListener('focusout', function () {
    if (kb && open < 0) setHov(-1);
  });
  var dy0 = 0;
  function dir() {
    var dn = sy > 70 && (sy > dy0 ? true : sy < dy0 - 2 ? false : fc.dn);
    dy0 = sy;
    flag('dn', body, 'is-down', !!dn);
    if (api.down) api.down(!!dn && open < 0);
  }
  addEventListener(
    'scroll',
    function () {
      sy = Math.max(0, scrollY);
      dir();
      if (open >= 0) return;
      if (P.on && !drag) setHov(hit());
      else if (!kb && hov >= 0 && !P.on) setHov(-1);
      say(hov);
    },
    { passive: true },
  );
  apps.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var i = +b.dataset.i;
    open >= 0 ? choose(i) : openP(i);
  });
  apps.addEventListener('pointerover', function (e) {
    var b = e.target.closest('button');
    if (b && e.pointerType !== 'touch' && cur === 'dock' && open < 0 && sy < V.H * 0.08) setHov(+b.dataset.i);
  });
  apps.addEventListener('pointerleave', function () {
    if (cur === 'dock' && open < 0) setHov(-1);
  });
  apps.addEventListener('focusin', function (e) {
    var b = e.target.closest('button');
    if (b && b.matches(':focus-visible') && cur === 'dock' && open < 0) {
      kb = true;
      setHov(+b.dataset.i);
    }
  });
  apps.addEventListener('focusout', function () {
    if (kb && cur === 'dock' && open < 0) setHov(-1);
  });
  workB.addEventListener('click', function () {
    if (LAY[cur].list) {
      deal();
      return;
    }
    sy > V.H * 0.3 ? toTop() : scrollTo({ top: Q.lh - (V.phone ? 16 : 28), behavior: RM ? 'auto' : 'smooth' });
  });
  allB.addEventListener('click', closeP);
  addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (open >= 0 && (/^(Page|Home|End|ArrowUp|ArrowDown)/.test(k) || (k === ' ' && !e.target.closest('a,button')))) e.preventDefault();
    var d =
      k === 'ArrowRight' || (k === 'ArrowDown' && LAY[cur].list && open < 0) ? 1 : k === 'ArrowLeft' || (k === 'ArrowUp' && LAY[cur].list && open < 0) ? -1 : 0;
    if (k === 'Escape') {
      kb = true;
      closeP();
    } else if (d && cur !== 'original') {
      e.preventDefault();
      if (open >= 0) choose((open + d + N) % N);
      else {
        var f = document.activeElement,
          i = f && f.dataset && f.dataset.i != null ? +f.dataset.i : d > 0 ? -1 : N;
        kb = true;
        focEl((i + d + N) % N).focus({ preventScroll: true });
      }
    }
  });
  var hlE = $('.hl', dock);
  function hiDock(t) {
    if ((open >= 0 || cur === 'dock') && !t) {
      hlE.style.opacity = 0;
      return;
    }
    var w = t || workB;
    hlE.style.opacity = 1;
    hlE.style.width = w.offsetWidth + 'px';
    hlE.style.transform = 'translateX(' + w.offsetLeft + 'px)';
  }
  $$('.t', dock).forEach(function (a) {
    a.addEventListener('pointerenter', function () {
      if (a !== allB) hiDock(a);
    });
  });
  dock.addEventListener('transitionend', function (e) {
    if (e.propertyName === 'max-width') hiDock();
  });
  $('#theme').addEventListener('click', ogTheme);
  $$('.glass').forEach(function (g) {
    g.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var q = g.getBoundingClientRect();
      g.style.setProperty('--lg-x', clamp(((e.clientX - q.left) / q.width) * 100, 0, 100).toFixed(0) + '%');
    });
    g.addEventListener('pointerleave', function () {
      g.style.removeProperty('--lg-x');
    });
  });
  function theme(n) {
    root.dataset.theme = n;
    if (og) og.theme(n);
    mood();
  }
  function ogTheme() {
    api.theme ? api.theme() : theme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  } // Home switches the whole site
  var suns = $$('.badge .sun i').concat($$('.back i')),
    turn = 0;
  function spin() {
    turn += 360;
    suns.forEach(function (s) {
      s.animate([{ transform: 'rotate(' + (turn - 360) + 'deg)' }, { transform: 'rotate(' + turn + 'deg)' }], {
        duration: 1500,
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'forwards',
      });
    });
  }
  $('#sun').addEventListener('click', function () {
    open >= 0 ? closeP() : deal();
  });
  var roll = $('.roll');
  if (!RM)
    setInterval(function () {
      roll.classList.toggle('b');
    }, 5200);
  function clock() {
    try {
      $('.clock').textContent = 'New York, ' + new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
    } catch (e) {}
  }
  clock();
  setInterval(clock, 15000);
  var tR,
    oW = 0;
  addEventListener('resize', function () {
    clearTimeout(tR);
    tR = setTimeout(function () {
      V.vh = innerHeight;
      oW = innerWidth;
      setHov(-1, true);
      measure();
      putVoice(true);
      hiDock();
    }, 80);
  });

  /* ---------- starting: exactly where Home already is, with nothing playing ---------- */
  function start() {
    var want = (window.frameElement && frameElement.dataset.view) || 'sentence';
    cur = LAY[want] ? want : 'sentence';
    oW = innerWidth;
    body.classList.add('is-still');
    if (cur === 'original') {
      ogMount();
      ogH.hidden = false;
      ogH.className = 'on now';
      ogH.dispatchEvent(new Event('og:show'));
    }
    piled = false;
    classes();
    dockW();
    measure();
    press();
    tab();
    hiDock();
    mood();
    cards.forEach(function (c) {
      jump(c, c.i < N ? pile(c.i) : tuck(c.i));
    });
    gauge(word);
    putVoice(true);
    ready = true;
    lastT = performance.now();
    if (cur === 'original') {
      cards.forEach(function (c) {
        jump(c, G.out[c.i]);
      });
      og.still();
      ogS = 2;
      body.classList.add('og-on');
      requestAnimationFrame(frame);
    } else {
      requestAnimationFrame(function (t) {
        frame(t);
        cards.forEach(function (c) {
          jump(c);
        });
        ['x', 'y', 's', 'ax', 'o'].forEach(function (k) {
          if (HS[k]) {
            HS[k].v = HS[k].t;
            HS[k].u = 0;
          }
        });
      });
    }
    setTimeout(function () {
      body.classList.remove('is-still');
      sent.classList.add('live');
      if (!RM) type();
      api.ready = true;
      if (api.onready) api.onready();
    }, 120);
  }
  /* What Home (assets/js/shuffle.js) can ask of this page, and what it is told */
  api = window.homeViews = {
    ready: false,
    onready: null,
    on: null,
    down: null,
    theme: null,
    inquiry: null,
    show: function (n, shuffled) {
      setLayout(n, shuffled);
    },
    setTheme: theme,
    warm: function () {
      ogWarm();
    },
    calm: function () {
      return cur === 'sentence' && open < 0 && hov < 0 && sy < 1 && !drag && !down && performance.now() > soften;
    },
  };
  document.addEventListener(
    'click',
    function (e) {
      var a = e.composedPath().filter(function (n) {
        return n.tagName === 'A' && n.getAttribute('href') === 'services#inquiry';
      })[0];
      if (a && api.inquiry && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        api.inquiry();
      }
    },
    true,
  );
  Promise.all(
    [
      fetch('assets/css/home-original.css')
        .then(function (r) {
          return r.text();
        })
        .then(function (t) {
          OGC = t.replace(/\.\.\//g, 'assets/');
        }),
      document.fonts.load('italic 100px "Instrument Serif"'),
      document.fonts.load('500 16px Inter'),
    ].concat(
      cards
        .filter(function (c) {
          return c.art;
        })
        .map(function (c) {
          return c.art.decode ? c.art.decode().catch(function () {}) : 0;
        }),
    ),
  ).then(start);
})();
