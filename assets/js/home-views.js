/* wesleyhaines.com: Home's other layouts.
   One engine places the same eight projects many ways. Each layout has geo(), which measures once per size, and place(), which runs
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
    grid = el('canvas', 'grid'), // the dotted paper under Canvas
    pickd = el('div', 'pickd', '<i></i><i></i><i></i><i></i><b></b>'), // the outline round what you point at
    ruleV = el('div', 'rule'), // and the lines that show when things line up
    ruleH = el('div', 'rule'),
    mate = el(
      'div',
      'mate',
      '<svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="M2.4 2.2l16.4 7.1c1.2.5 1.1 2.2-.1 2.6l-6.6 2.1-3.3 6.2c-.6 1.1-2.2.9-2.5-.3L.9 3.6C.7 2.6 1.5 1.8 2.4 2.2z"/></svg><b>Wes</b>',
    ),
    cov = el('div', 'cov', '<i class="cov__f"></i><i class="cov__lead"></i><p class="cov__q"></p><p class="cov__m"></p>'), // the lines about the chosen project
    dialE = el(
      'div',
      'dial',
      '<svg viewBox="-100 -100 200 200"><circle r="97" pathLength="1200" class="dial__s"/><circle r="96" pathLength="1200" class="dial__l"/></svg><i class="dial__h"></i>',
    ),
    dialS = $('svg', dialE),
    bookE = el('div', 'book', '<div class="pg pg--l"></div><div class="pg pg--r"></div><div class="leaf"></div>'),
    covF = $('.cov__f', cov),
    covQ = $('.cov__q', cov),
    covM = $('.cov__m', cov);
  function lines(d) {
    covQ.textContent = d.q;
    covM.innerHTML = '<span>' + d.c + '</span><span>' + d.r + '</span><span>' + d.l + '</span>';
  }
  // Canvas has tools, along the top
  var tools = el(
      'div',
      'tools glass',
      '<button type="button" data-t="move" aria-pressed="true" aria-label="Move" title="Move (V)"><svg viewBox="0 0 24 24"><path d="M5.6 4.5l12.6 5.4c.9.4.8 1.7-.1 2l-5 1.6-2.5 4.7c-.5.9-1.7.7-1.9-.2L4.5 5.6c-.2-.8.4-1.4 1.1-1.1z"/></svg></button><button type="button" data-t="box" aria-pressed="false" aria-label="Draw a box" title="Draw a box (B)"><svg viewBox="0 0 24 24"><path d="M8 3.5v17M16 3.5v17M3.5 8h17M3.5 16h17"/></svg></button><i></i><button type="button" data-t="undo" aria-label="Undo" title="Undo (Ctrl or Cmd Z)" disabled><svg viewBox="0 0 24 24"><path d="M8.5 5L4.5 9l4 4M5 9h9a5 5 0 0 1 0 10h-3"/></svg></button><button type="button" data-t="tidy" class="tools__t" title="Put everything back" disabled>Tidy up</button><span class="tools__say">Drag anything, or draw a box</span>',
    ),
    toolB = {};
  tools.setAttribute('role', 'toolbar');
  tools.setAttribute('aria-label', 'Canvas tools');
  $$('button', tools).forEach(function (b) {
    toolB[b.dataset.t] = b;
    b.addEventListener('click', function () {
      var L = LAY.canvas,
        t = b.dataset.t;
      L.stop();
      t === 'undo' || t === 'tidy' ? L[t]() : L.use(t);
    });
  });
  stage.parentNode.insertBefore(tools, stage);
  [orb, dialE, bookE, grid, pickd, ruleV, ruleH, mate, cov].forEach(function (e) {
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
  // Work opens a panel of every project, over the menu, which itself never changes. Its pictures are the ones in the rest of the site.
  var ROUND = {
    etsy: ['assets/icons/ig-150985.svg', 'assets/icons/ig-42374a.svg'],
    instagram: ['assets/icons/ig-c9ac03.svg', 'assets/icons/ig-82ad7b.svg'],
    duolingo: ['assets/icons/duo-c0628c.svg', 'assets/icons/duo-1f6d3a.svg'],
    spotify: ['assets/icons/spotify-48fa72.svg', 'assets/icons/spotify-da019b.svg'],
    nike: ['assets/icons/nike-699ecb.svg', 'assets/icons/nike-d9c029.svg'],
    capitalone: ['assets/icons/capone-ffffd5.svg', 'assets/icons/capone-6927c2.svg'],
    google: ['assets/img/google-logo-729d6a.webp'],
    playstation: ['assets/icons/ps-33aac9.svg', 'assets/icons/ps-278edf.svg'],
  };
  D.slice(0, N).forEach(function (d, i) {
    var b = el(
      'button',
      '',
      '<i>' +
        ROUND[d.k]
          .map(function (f, i, all) {
            return '<img class="' + (all[1] ? ['fl', 'fd'][i] : 'g') + '" src="' + f + '" alt="" draggable="false">';
          })
          .join('') +
        '</i><span>' +
        d.n +
        '</span>',
    );
    b.type = 'button';
    b.dataset.i = i;
    b.style.setProperty('--d', i);
    apps.appendChild(b);
  });
  var appB = $$('button', apps),
    workB = $('.work', dock),
    workA = $('.navart', workB),
    backB = $('#back'),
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
    'pv',
    'sq',
    'nq',
    'up',
    'sx',
    'sk',
    'nc',
    'nk',
  ];
  var HARD = ['x', 'y', 'w', 'h', 'r', 'rad', 'ax', 'ay', 'aw', 'nx', 'ny', 'ns', 'nr', 'fl', 'pv', 'mdx', 'mdy']; // what a moving layout decides outright, once a card has landed in it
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
      pv: 1300,
      sq: 1, // how far a card lies back, its name with it, and whether its artwork stands up on it
      nq: 1,
      up: 0,
      sx: 1, // and the same for one that stands turned to the side: how narrow it looks, and how steep
      sk: 0,
      nc: 1,
      nk: 0,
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

  /* ---------- shared by the layouts that move ---------- */
  // either side of the menu, as with the sentence; answers with the height that is left above
  function beside() {
    var ph = V.phone,
      W = V.W,
      side = W / 2 - V.m - 20 - 262, // the room either side of the menu
      bar = side >= 210,
      vw = ph ? W - 2 * V.m : W > 2100 ? 400 : bar ? Math.min(300, side) : 300,
      vh = voiceH(vw),
      hs = ph ? 40 : 48,
      row = ph ? vh : Math.max(hs, vh),
      y = bar ? V.H - 50 - row / 2 : V.H - V.bot - row - (ph ? 2 : 6);
    // on a phone the greeting has the top corner, across from the shuffle button
    HB = { x: V.m - 2, y: ph ? V.top + 2 : y + row / 2 - hs * 0.53, s: hs, ax: 0, max: ph ? W - 32 - V.sb : bar ? side : W - vw - 60 };
    VB = { x: ph ? V.m : W - V.m - vw, y: y + (row - vh) / 2, w: vw, a: ph ? 'left' : 'right' };
    return bar ? V.H - V.bot + 4 : y - 10;
  }
  // how much a card is being pointed at, eased, for the layouts that move by themselves
  function near(i, dt) {
    var c = cards[i];
    return (c.nr = (c.nr || 0) + ((i === hov ? 1 : 0) - (c.nr || 0)) * (RM ? 1 : 1 - Math.exp(-dt * 11)));
  }
  // a card that is still on its way in can already be the one the keyboard is on
  function onto(i) {
    cards[i].s.o.v = Math.max(cards[i].s.o.v, 0.05);
    cards[i].s.o.u = 0;
    cards[i].at = 0;
    put(cards[i], 'v', cards[i].el, 'visibility', 'visible');
    cards[i].el.focus({ preventScroll: true });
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
      if (s.o.v > 0.3 && Math.abs(u) < (s.w.v / 2) * Math.cos(s.fl.v * rad) && Math.abs(v) < s.h.v / 2 && c.z >= z) {
        best = i;
        z = c.z;
      }
    }
    return best;
  }

  var LAY = {
    /* Layers on its side: the sheets stand in a row, seen a little from the left, with a name up the edge of each. The open one has room in front of
       it for its work to step into. */
    gallery: {
      sticky: true,
      taps: true,
      glow: true,
      auto: false,
      geo: function () {
        var W = V.W,
          m = V.m,
          ph = V.phone,
          wide = V.wide && W >= 1200,
          pan = ph || W < 700, // too narrow for the whole row, which then slides along behind the open sheet
          low = beside() - (wide ? 8 : ph ? 58 : 74),
          top = ph ? V.top + 58 : V.top - (wide ? 10 : 4),
          hc = wide ? clamp((low - top) * 0.24, 112, W > 2100 ? 270 : 190) : clamp(V.H * 0.1, 62, 120),
          a = 0.6,
          k = Math.tan(-21 * rad),
          dw = pan ? W * 0.32 : clamp(W * (wide ? 0.17 : 0.2), 130, 420),
          g = pan ? W * 0.115 : (W - 2 * m) * (wide ? 0.056 : 0.06),
          S = -k * dw,
          y0 = top + hc + (wide ? 6 : 12),
          h = low - y0 - S;
        if (pan) {
          h = Math.min(h, W * 1.02);
          y0 += (low - y0 - S - h) * 0.42;
        }
        G = { a: a, k: k, dw: dw, w: dw / a, h: h, g: g, S: S, wide: wide, pan: pan, mid: !wide, hc: hc, top: top, y0: y0, cy: y0 + (h + S) / 2 };
        G.E = pan ? W * 0.56 : W - 2 * m - 7 * g - dw;
        G.band = g / a; // the strip of a sheet that shows, in the sheet's own measure
        G.ns = Math.min(G.band * 0.68, (h * 0.86) / maxNW());
        cov.style.cssText = wide
          ? 'left:0;top:' + top + 'px;width:' + (Math.min(dw, 340) + 6) + 'px;height:' + (hc + S + 6) + 'px;right:auto'
          : 'left:' + m + 'px;right:' + m + 'px;top:0;height:' + (low + (ph ? 48 : 58)) + 'px';
        this.lx = null;
        this.held = null;
        this.free = pan;
        cov.at = '';
        this.picked(true);
      },
      // the left edge of a sheet
      at: function (i) {
        var x = i * G.g + (i >= sel ? G.E : 0);
        if (!G.pan) return V.m + x;
        return V.W / 2 - sel * G.g - (G.E + G.dw) / 2 + x + (this.held ? (P.x - this.held.x) * 0.5 : 0);
      },
      place: function (now) {
        var out = [],
          lx = RM ? 0 : P.lx - 0.5,
          ly = RM ? 0 : P.ly - 0.5,
          sk = (this.sk = -21 + ly * 5),
          a = (this.a = G.a - lx * 0.05),
          k = Math.tan(sk * rad);
        if (hov >= 0 || down || open >= 0 || kb || panel || sy > 4 || piled) this.t = now;
        if (this.auto && now - this.t > 3200) pick((sel + 1) % N);
        for (var i = 0; i < N; i++) {
          var on = i === sel,
            l = this.at(i),
            t = T0({
              x: l + G.dw / 2 + (RM || i >= sel ? 0 : Math.sin(now / 1300 + i * 0.3) * 1.6),
              y: G.cy,
              w: G.w,
              h: G.h,
              sx: a,
              sk: sk,
              rad: Math.min(22, G.w * 0.06),
              z: on ? 30 : 20 - i,
              att: 0,
              up: on ? 1 : 0,
            });
          if (on) {
            var al = l - G.E + (i ? G.dw - G.g + 4 : 0), // the room in front of it, and a little of the sheet itself
              ar = l + G.dw * 0.62,
              room = G.pan ? V.W * 0.84 : ar - al,
              ah = Math.min((G.h + G.S) * 0.96, room / ratio[i]),
              dx = G.pan ? -G.E / 2 - lx * 14 : (al + ar) / 2 - t.x - lx * 14,
              dy = (G.h + G.S - ah) * 0.12 + (RM ? 0 : Math.sin(now / 1000) * 3);
            t.aw = ah * ratio[i];
            t.ax = dx / a;
            t.ay = dy - dx * k;
            if (G.wide) {
              t.ns = Math.min((G.E - 26) / (NW[i] - 0.08), G.hc * 0.98);
              t.nx = l - 20 - (NW[i] - 0.08) * t.ns;
              t.ny = G.top + (G.hc - t.ns * 1.12) / 2;
            } else {
              t.ns = Math.min((V.W - 2 * V.m - 8) / NW[i], G.hc * 1.1);
              t.nx = V.W / 2 - ((NW[i] - 0.08) * t.ns) / 2;
              t.ny = G.y0 - G.hc - t.ns * 0.08;
            }
          } else {
            artIn(t, i, G.w * 0.06, G.h * 0.08, G.w - G.band - G.w * 0.08, G.h * 0.62);
            var u = G.w / 2 - G.band / 2 - G.ns * 0.58,
              v = G.h / 2 - G.h * 0.055;
            t.nx = t.x + u * a;
            t.ny = t.y + v + u * a * k;
            t.ns = G.ns;
            t.nr = -90;
            t.nc = a;
            t.nk = sk;
          }
          out.push(t);
        }
        return out;
      },
      after: function () {
        if (!G.wide) return;
        var x = this.at(sel);
        this.lx = this.lx == null || RM ? x : this.lx + (x - this.lx) * E12;
        var t = 'translateX(' + F(this.lx) + 'px)';
        if (cov.at !== t) cov.style.transform = cov.at = t;
      },
      hit: function (x, y) {
        for (var i = 0; i < N; i++) {
          var l = this.at(i),
            d = x - l - G.dw / 2;
          if (Math.abs(d) < G.dw / 2 && Math.abs(y - G.cy - d * G.k) < G.h / 2) return i;
        }
        // the room in front of the open sheet, where its work stands
        var r = this.at(sel);
        return x < r + G.dw && x > r - G.E + (sel ? G.dw - G.g : 0) && y > G.y0 && y < G.y0 + G.h + G.S ? sel : -1;
      },
      grab: function () {
        this.held = { x: P.x };
      },
      pull: function () {},
      drop: function () {
        var d = P.x - this.held.x;
        this.held = null;
        if (Math.abs(d) > 36) pick(clamp(sel + (d < 0 ? 1 : -1), 0, N - 1));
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

    /* Panes of uneven size that fill the page between them, like a window. Point at one and the leading moves: its column widens, its row
       deepens, and every other pane gives a little. */
    mosaic: {
      q: true,
      all: true,
      geo: function () {
        var W = V.W,
          H = V.H,
          ph = V.phone,
          wide = V.wide,
          m = ph ? 10 : V.m,
          g = ph ? 7 : W > 2100 ? 14 : 10,
          top = V.top - (ph ? 4 : 10),
          low = H - V.bot + (ph ? 0 : 6),
          bw = wide ? 0 : ph ? W - 28 : Math.min(560, W - 60),
          hs,
          tree;
        if (wide) {
          var col = ((W - 2 * m - 3 * g) * 1.06) / 4.5;
          bw = Math.min(col * 0.9, W > 2100 ? 430 : 320);
          hs = Math.min(col * 0.235, H * 0.12, 130);
          HB = { x: m - 2, y: top + 2, s: hs, ax: 0, max: col * 0.92 };
          VB = { x: m + 3, y: top + hs * 1.12 + 8, w: bw, a: 'left' };
          tree = [
            { w: 1.06, rows: [{ px: hs * 1.12 + 8 + voiceH(bw) + 16 }, { i: 2, w: 1.18 }, { i: 6, w: 0.9 }] },
            {
              w: 1.3,
              rows: [
                { i: 0, w: 1.7 },
                {
                  w: 1,
                  cols: [
                    { i: 4, w: 1 },
                    { i: 9, w: 0.86 },
                  ],
                },
              ],
            },
            {
              w: 1.24,
              rows: [
                {
                  w: 0.92,
                  cols: [
                    { i: 3, w: 0.86 },
                    { i: 5, w: 1 },
                  ],
                },
                { i: 1, w: 1.42 },
              ],
            },
            {
              w: 0.9,
              rows: [
                { i: 7, w: 1.12 },
                { i: 8, w: 1 },
              ],
            },
          ];
          tree = { cols: tree };
        } else {
          hs = ph ? clamp(H * 0.08, 50, 68) : Math.min(120, H * 0.09);
          HB = { x: m + (ph ? 2 : -2), y: top, s: hs, ax: 0, max: W - 2 * m - (V.sb ? V.sb - m + 8 : 0) - 8 };
          VB = { x: m + (ph ? 4 : 3), y: top + hs * 1.05 + 8, w: bw, a: 'left' };
          tree = {
            rows: [
              { px: hs * 1.05 + 8 + voiceH(bw) + (ph ? 14 : 20) },
              {
                w: 1,
                cols: ph
                  ? [
                      {
                        w: 1,
                        rows: [
                          { i: 0, w: 1.3 },
                          { i: 3, w: 1 },
                          { i: 5, w: 0.94 },
                          { i: 6, w: 1.04 },
                        ],
                      },
                      {
                        w: 1,
                        rows: [
                          { i: 1, w: 1 },
                          { i: 2, w: 1.28 },
                          { i: 4, w: 1.12 },
                          { i: 7, w: 0.88 },
                        ],
                      },
                    ]
                  : [
                      {
                        w: 1.1,
                        rows: [
                          { i: 0, w: 1.6 },
                          { i: 4, w: 1.1 },
                          { i: 8, w: 0.9 },
                        ],
                      },
                      {
                        w: 1.15,
                        rows: [
                          { i: 3, w: 0.95 },
                          { i: 1, w: 1.5 },
                          { i: 6, w: 1.1 },
                        ],
                      },
                      {
                        w: 1,
                        rows: [
                          { i: 2, w: 1.35 },
                          { i: 5, w: 1 },
                          { i: 7, w: 1 },
                          { i: 9, w: 0.8 },
                        ],
                      },
                    ],
              },
            ],
          };
        }
        G = { tree: tree, x: m, y: top, w: W - 2 * m, h: low - top, g: g };
      },
      split: function (n, x, y, w, h, out) {
        var kids = n.cols || n.rows,
          self = this,
          g = G.g,
          has = function (k) {
            return hov >= 0 && !V.phone && (k.i === hov || (k.cols || k.rows || []).some(has));
          },
          room = (n.cols ? w : h) - g * (kids.length - 1),
          sum = 0,
          ws;
        kids.forEach(function (k) {
          if (k.px) room -= k.px;
        });
        ws = kids.map(function (k) {
          var v = k.px ? 0 : k.w * (has(k) ? (n.cols ? (n.w ? 1.3 : 1.26) : 1.5) : 1);
          sum += v;
          return v;
        });
        kids.forEach(function (k, j) {
          var q = k.px || (ws[j] / sum) * room,
            b = n.cols ? [x, y, q, h] : [x, y, w, q];
          if (k.i != null) out[k.i] = b;
          else if (!k.px) self.split(k, b[0], b[1], b[2], b[3], out);
          if (n.cols) x += q + g;
          else y += q + g;
        });
        return out;
      },
      place: function () {
        var B = this.split(G.tree, G.x, G.y, G.w, G.h, []),
          ph = V.phone,
          big = V.W > 2100,
          out = [];
        for (var i = 0; i < ALL; i++) {
          var b = B[i];
          if (!b) {
            out.push(tuck(i));
            continue;
          }
          var w = b[2],
            h = b[3],
            on = i === hov,
            pad = ph ? 13 : big ? 28 : clamp(Math.min(w, h) * 0.075, 14, 22),
            ns = Math.min(ph ? 32 : clamp(Math.min(w * 0.2, h * 0.22), 26, big ? 120 : 84), (w - pad * 2) / NW[i], h * 0.34),
            head = ph ? pad * 0.6 : pad + (big ? 26 : 22),
            foot = h - pad - ns * 1.02,
            t = T0({
              x: b[0] + w / 2,
              y: b[1] + h / 2,
              w: w,
              h: h,
              rad: ph ? 14 : big ? 26 : 18,
              z: on ? 6 : 2,
              tilt: 0.3,
              go: on && i < N ? 1 : 0,
              mo: ph || MW[i] > w - pad * 2 - (on ? 46 : 0) ? 0 : 1,
              att: 0.4,
            });
          if (i < N) {
            artIn(t, i, w * 0.07, head, w * 0.86, foot - head - (ph ? 0 : 2));
            t.ar = on ? -2 : 0;
          }
          nameAt(t, pad - ns * 0.02, h - pad - ns * 0.99, ns);
          t.mdx = ns * 0.02;
          t.mdy = -(h - pad * 2 - ns * 0.99) - 2;
          out.push(t);
        }
        return out;
      },
    },

    /* ---------- the layouts that move ---------- */
    // These run by their own rules rather than by the springs: place() hands back cards marked "hard", which go exactly where it says once
    // they have landed. grab(), pull() and drop() are what a drag does to them; nudge() is what keyboard focus does.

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
            m = 1 + 0.07 * near(i, dt),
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

    /* One project at a time, like the front of a magazine: the name across the top, the work in front of it. */
    /* One project at a time, like the front of a magazine. All eight arrive as a curved wall with you in the middle of it; then they
       minimize into Work, in the menu, and the covers turn: each one leaves for Work as the next comes out of it. */
    cover: {
      free: true,
      taps: true,
      get flood() {
        return !this.wall; // the page takes the colour of the cover, once there is one
      },
      auto: false, // the covers turn by themselves until someone reaches for one
      wall: 0, // when the wall went up, while it stands
      a: null,
      v: 0,
      last: {},
      geo: function () {
        var W = V.W,
          ph = V.phone,
          mid = !V.wide, // the question goes under the work
          m = V.m,
          low = beside(),
          top = ph ? V.top + 68 : V.top - 48,
          bot = low - (ph ? 20 : mid ? 28 : 18),
          self = this;
        G = { at: [], bot: bot, wall: this.build(ph ? V.top + 50 : V.top - 6, low - (ph ? 6 : 0)) };
        cov.style.cssText = 'left:' + m + 'px;right:' + m + 'px;top:0;height:' + bot + 'px';
        cov.classList.toggle('mid', mid);
        this.dots(low);
        if (mid) bot -= (ph ? 40 : 46) + 16;
        var A = bot - top,
          em = function (t) {
            gc.font = 'italic 100px "Instrument Serif", ui-serif, Georgia, serif';
            if ('letterSpacing' in gc) gc.letterSpacing = '-4px';
            return gc.measureText(t).width / 100;
          };
        D.slice(0, N).forEach(function (d, i) {
          lines(d);
          var qr = m + covQ.offsetWidth + 16,
            ml = W - m - covM.offsetWidth - 16,
            qt = bot - covQ.offsetHeight - 6,
            mt = bot - covM.offsetHeight - 6,
            // do the letters, or the tail of a p or a y, run into the lines set beside the work?
            meets = function (ns, y) {
              var x0 = W / 2 - ((NW[i] - 0.08) * ns) / 2;
              return (
                !mid &&
                d.n.split('').some(function (l, j) {
                  var a = x0 + em(d.n.slice(0, j)) * ns,
                    b = x0 + em(d.n.slice(0, j + 1)) * ns,
                    low = y + (/[gpy]/.test(l) ? 1 : 0.7) * ns;
                  return (a < qr && low > qt) || (b > ml && low > mt);
                })
              );
            };
          var ns = Math.min((W - 2 * m - (ph ? 4 : 44)) / (NW[i] - 0.02), A * (mid ? 0.6 : 0.9)),
            wide = !ph && NW[i] * ns > W - 2 * (m + 250), // clear of the corners
            y = wide ? Math.max(top, V.top + 4) : top;
          while (ns > 60 && meets(ns, y)) ns *= 0.98;
          var ay = y + ns * 0.69 * (mid ? 0.62 : 0.36),
            ah = Math.min(bot - 16 - ay, A * 0.82),
            aw = Math.min(ah * ratio[i], W * (mid ? 0.86 : 0.48));
          ah = aw / ratio[i];
          G.at[i] = { ns: ns, x: W / 2 - ((NW[i] - 0.08) * ns) / 2, y: y - ns * 0.135, aw: aw, ah: ah, ay: bot - 16 - ah / 2, foot: bot - 16 };
        });
        this.picked(true);
      },
      // The wall: every card is where a real one would put it. The camera stands K radii back, and each card is turned and foreshortened
      // to match, so the wall narrows to nothing at the sides and nothing is ever cut off.
      build: function (top, bot) {
        var ph = V.phone,
          K = ph ? 2.3 : 2,
          end = Math.acos(-1 / K) - 0.13, // where the wall would be seen edge on, less a little
          step = (2 * end) / (ph ? 3.5 : V.wide ? 7.15 : 4.5),
          hw = Math.tan(step / 2) * 0.95,
          reach = 0,
          tall = 0,
          f,
          i;
        for (i = 0; i <= 60; i++) {
          // how far out, and how tall, the near edge of a card gets on its way round
          var e = (end * i) / 60,
            z = K + Math.cos(e) - hw * Math.sin(e);
          reach = Math.max(reach, (Math.sin(e) + hw * Math.cos(e)) / z);
          tall = Math.max(tall, 1 / z);
        }
        f = (V.W / 2 - (ph ? 8 : V.m)) / reach;
        return { K: K, end: end, step: step, f: f, cy: (top + bot) / 2, h: Math.min((bot - top) / (f * tall), 2 * hw * (ph ? 2.4 : 1.9)), w: 2 * hw };
      },
      enter: function () {
        this.auto = !RM;
        this.raise();
      },
      raise: function () {
        this.wall = RM ? 0 : performance.now();
        this.t = this.wall;
        this.a = null;
        this.v = 0;
        this.fell = 0;
        walls();
      },
      fall: function (i) {
        // down comes the wall: seven cards into Work, and the eighth is the first cover
        if (!this.wall) return;
        if (i >= 0) sel = i;
        this.wall = 0;
        this.fell = performance.now();
        soften = this.fell + 1300;
        walls();
        mood();
        this.picked(true);
      },
      picked: function (now) {
        var a = G.at[sel],
          d = D[sel],
          self = this,
          f = function () {
            cov.className = 'cov c-' + d.k + (V.wide ? '' : ' mid') + (self.wall ? ' off' : '');
            covF.style.cssText = 'left:' + (V.W / 2 - V.m) + 'px;top:' + a.foot + 'px;width:' + a.aw * 0.94 + 'px';
            lines(d);
          };
        this.t = performance.now();
        clearTimeout(this.w);
        if (now || RM) f();
        else {
          cov.classList.add('off');
          this.w = setTimeout(f, 260);
        }
      },
      keys: function (d) {
        if (this.wall) this.fall();
        this.auto = false;
        pick((sel + d + N) % N);
        onto(sel);
      },
      icon: function (i) {
        // where a minimized card goes: into Work, out of sight once it is there
        var r = workR(),
          s = cards[i].s,
          at = s && s.w.v > r.w * 1.5,
          t = T0({ x: r.x, y: r.y + sy, w: r.w, h: r.w, rad: 12, no: 0, z: 9, att: 0, o: at ? 1 : 0 });
        if (this.fell && !at && this.took[i] === false && !RM && workA.animate) {
          this.took[i] = true;
          workA.animate([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 340, easing: 'cubic-bezier(.22,1,.36,1)' });
        } else if (at && this.fell) this.took[i] = false;
        return artIn(t, i, r.w * 0.1, r.w * 0.1, r.w * 0.8, r.w * 0.8);
      },
      took: {},
      dots: function (low) {
        dots.style.cssText = 'left:0;width:' + V.W + 'px;top:' + (low - (V.phone ? 8 : 12)) + 'px';
      },
      place: function (now) {
        var out = [],
          W = V.W,
          lx = RM ? 0 : P.lx - 0.5,
          ly = RM ? 0 : P.ly - 0.5,
          i;
        if (this.wall) {
          if (piled) this.wall = now;
          else if (now - this.wall > (hov >= 0 || panel ? 6000 : 3500) || sy > 4) this.fall();
          if (this.wall) return this.round(now);
        }
        if (down || open >= 0 || kb || panel || sy > 4 || now < this.fell + 600) this.t = now;
        var turn = this.auto && !piled ? clamp((now - this.t) / 4600, 0, 1) : 0;
        if (turn === 1) pick((sel + 1) % N);
        put(this, 'p', dots, '--p', this.auto ? (turn * 100).toFixed(1) + '%' : '100%');
        for (i = 0; i < N; i++) {
          var a = G.at[i],
            t;
          if (i === sel) {
            var dx = this.held ? P.x - this.held.x : 0;
            t = T0({
              x: W / 2 - lx * 30 + dx * 0.24,
              y: a.ay - ly * 14 + (RM ? 0 : Math.sin(now / 1100) * 4),
              w: a.aw,
              h: a.ah,
              fa: 0,
              z: 12,
              tilt: 0.8,
              rad: 20,
              att: 0,
            });
            artIn(t, i, 0, 0, t.w, t.h);
            t.nx = a.x + lx * 16 + dx * 0.12;
          } else {
            var wait = this.fell + ((i - sel + N) % N) * 70; // one after another, off the wall
            t = now < wait && cards[i].T ? Object.assign({}, cards[i].T, { hard: false, no: 0 }) : this.icon(i);
            t.nx = a.x + ((i - sel + N) % N > N / 2 ? -1 : 1) * W * 0.05;
          }
          t.ny = a.y;
          t.ns = a.ns;
          t.nr = 0;
          if (i !== sel && cards[i].T && cards[i].s.no.v > 0.02 && cards[i].s.ns.v < a.ns * 0.6)
            ['nx', 'ny', 'ns', 'nr'].forEach(function (k) {
              t[k] = cards[i].T[k];
            });
          out.push(t);
        }
        return out;
      },
      round: function (now) {
        var dt = clamp((now - (this.rt || now)) / 1000, 0, 0.034),
          L = G.wall,
          span = N * L.step,
          K = L.K,
          out = [],
          home = -(sel - (N - 1) / 2) * L.step, // the first cover ends up straight ahead
          d;
        if (this.a == null) this.a = home + 1.5;
        d = home - this.a;
        this.rt = now;
        d -= Math.round(d / span) * span;
        if (!this.held && !piled) {
          if (hov >= 0)
            this.v *= Math.pow(0.0004, dt); // it stops for a pointer
          else this.v += (d * 3.2 - this.v * 3.4) * dt;
          this.a += this.v * dt;
        }
        for (var i = 0; i < N; i++) {
          var th = (i - (N - 1) / 2) * L.step + this.a + (RM ? 0 : (P.lx - 0.5) * -0.3);
          th -= Math.round(th / span) * span;
          var e = clamp(th, -L.end, L.end),
            z = K + Math.cos(e),
            s = L.f / z,
            m = near(i, dt),
            c = clamp((K * Math.cos(e) + 1) / z, 0, 1),
            w = L.w * s * (1 + 0.06 * m * c),
            h = L.h * s * (1 + 0.06 * m * c),
            ns = Math.min(h * 0.2, (w - (V.phone ? 16 : 28)) / NW[i], w * 0.36),
            t = T0({
              x: V.W / 2 + s * Math.sin(e),
              y: L.cy + (RM ? 0 : (P.ly - 0.5) * -14 * (s / L.f)),
              w: w,
              h: h,
              rad: clamp(w * 0.07, 10, 26),
              fl: (-(e < 0 ? -1 : 1) * Math.acos(c) * (1 - 0.3 * m)) / rad,
              pv: (L.f * Math.sqrt(K * K - 1)) / z,
              z: 2 + Math.round(Math.abs(e) * 10) + (i === hov ? 30 : 0),
              sh: m * 1.3,
              att: 0,
              o: clamp((L.end - Math.abs(th)) / 0.22, 0, 1),
              hard: true,
            });
          t.no = t.o;
          artIn(t, i, w * 0.08, h * 0.07, w * 0.84, h * 0.82 - ns * 1.1);
          nameAt(t, midX(i, w, ns), h - ns * 1.32 - h * 0.02, ns);
          out.push(t);
        }
        return out;
      },
      hit: function (x, y) {
        if (this.wall) return inside(x, y);
        var a = G.at[sel];
        return Math.abs(x - V.W / 2) < a.aw / 2 && Math.abs(y - a.ay) < a.ah / 2 ? sel : -1;
      },
      tap: function () {
        if (!this.wall) return false;
        this.fall(hov >= 0 ? hov : inside(P.x, P_y()));
        return true;
      },
      grab: function () {
        this.held = { x: P.x, a: this.a };
        this.auto = this.auto && !!this.wall;
      },
      pull: function () {
        if (this.wall) this.a = this.held.a + (P.x - this.held.x) / (V.W * 0.36);
      },
      drop: function () {
        var dx = P.x - this.held.x;
        this.held = null;
        if (this.wall) {
          // whatever was turned to the front becomes the first cover
          var s = G.wall.step,
            i = Math.round((N - 1) / 2 - this.a / s);
          sel = ((i % N) + N) % N;
          this.v = 0;
          return;
        }
        if (Math.abs(dx) > 44) pick((sel + (dx < 0 ? 1 : -1) + N) % N);
      },
      again: function () {
        this.auto = !RM;
        this.raise();
        mood();
        cov.classList.add('off');
        soften = performance.now() + 1100;
        cards.forEach(function (c) {
          c.at = 0;
          c.back = performance.now();
        });
      },
    },

    /* Eight sheets stacked in the air. The one you point at opens: everything above it lifts, its work stands up on it, and its name
       comes off the sheet to the size of a headline. Lower sheets never move, so the one under the pointer stays under the pointer.
       Left alone, they open in turn. */
    layers: {
      sticky: true,
      taps: true,
      glow: true,
      auto: false, // the sheets open one after another by themselves, and wait while someone is looking at one
      enter: function () {
        this.auto = !RM;
        this.t = performance.now();
      },
      geo: function () {
        var W = V.W,
          H = V.H,
          ph = V.phone,
          wide = V.wide && W >= 1000,
          m = V.m,
          sq = 0.56,
          low = wide ? H - V.bot + 6 : beside(),
          top = ph ? V.top + 62 : V.top - (wide ? 20 : 6),
          nh = wide ? 0 : clamp(H * 0.1, 62, 120), // on a narrow page the headline goes above the stack
          A,
          k = wide ? [0.36, 0.33] : [0.34, 0.35];
        top += nh * 1.02;
        A = low - top - (wide ? 6 : 4);
        var dh = A * k[0],
          g = (A * k[1]) / (N - 1),
          E = A - dh - g * (N - 1),
          sum = Math.min(dh / (Math.SQRT1_2 * sq), ((W - 2 * m) * (wide ? 0.4 : 0.94)) / Math.SQRT1_2),
          w = sum * 0.55,
          h = sum * 0.45;
        dh = sum * Math.SQRT1_2 * sq;
        G = { sq: sq, w: w, h: h, g: g, E: E, y0: top + dh / 2, dh: dh, dw: sum * Math.SQRT1_2, cx: wide ? W * 0.485 : W / 2, wide: wide, nh: nh };
        G.band = (g / sq) * Math.SQRT1_2;
        G.ns = Math.min(G.band * 0.8, (w * 0.86) / maxNW(), 60);
        G.rx = G.cx + G.dw / 2 + clamp(W * 0.03, 28, 70); // the headline's column
        G.rw = W - m - G.rx;
        if (wide) {
          var vw = Math.min(G.cx - G.dw / 2 - m - 30, W > 2100 ? 420 : 300),
            vh = voiceH(vw),
            hw = G.cx - G.dw / 2 - m - 10,
            hs = Math.min(hw / 3.9, H * 0.16, 190),
            y = top + (A - hs - 14 - vh) * 0.5;
          HB = { x: m - 2, y: y, s: hs, ax: 0, max: hw };
          VB = { x: m + 2, y: y + hs + 14, w: vw, a: 'left' };
        }
        cov.style.cssText = wide ? 'left:' + G.rx + 'px;width:' + G.rw + 'px;right:auto;top:0' : 'display:none';
        cov.style.setProperty('--lead', G.rx - G.cx - G.dw / 2 + 'px');
        this.ly = null;
        cov.at = '';
        this.picked(true);
      },
      picked: function (now) {
        var f = function () {
          cov.className = 'cov c-' + D[sel].k + (G.mid ? ' mid' : '');
          lines(D[sel]);
        };
        this.t = performance.now();
        clearTimeout(this.w);
        if (now || RM) f();
        else {
          cov.classList.add('off');
          this.w = setTimeout(f, 170);
        }
        mood();
      },
      at: function (i) {
        return G.y0 + i * G.g + (i >= sel ? G.E : 0);
      },
      place: function (now) {
        var out = [],
          lx = RM ? 0 : P.lx - 0.5,
          ly = RM ? 0 : P.ly - 0.5,
          r = (this.r = -45 + lx * 11),
          sq = (this.sq = G.sq - ly * 0.05),
          C = Math.cos(r * rad),
          S = Math.sin(r * rad),
          on = function (t, x, y) {
            return [t.x + x * C - y * S, t.y + (x * S + y * C) * sq];
          };
        if (hov >= 0 || down || open >= 0 || kb || panel || sy > 4 || piled) this.t = now;
        if (this.auto && now - this.t > 3200) pick((sel + 1) % N);
        for (var i = 0; i < N; i++) {
          var a = i === sel,
            t = T0({
              x: G.cx,
              y: this.at(i) + (RM || i >= sel ? 0 : Math.sin(now / 1300 + i * 0.3) * 1.6),
              w: G.w,
              h: G.h,
              r: r,
              sq: sq,
              rad: Math.min(22, G.w * 0.05),
              z: 20 - i,
              att: 0,
              up: a ? 1 : 0,
            }),
            ns = G.ns,
            q;
          if (a) {
            var top = this.at(i) - (i ? G.g + G.E - G.dh * 0.5 : G.E + G.dh * 0.32),
              foot = this.at(i) + G.dh * (i ? 0.3 : 0.24),
              ah = Math.min(foot - top - 4, G.dw * 0.8),
              aw = Math.min(ah * ratio[i], G.dw * 0.8),
              dy = (foot - aw / ratio[i] / 2 - t.y - (RM ? 0 : Math.sin(now / 1000) * 3)) / sq,
              dx = -lx * 14;
            t.aw = aw;
            t.ax = dx * C + dy * S;
            t.ay = -dx * S + dy * C;
            t.nr = 0;
            t.nq = 1;
            if (G.wide) {
              t.ns = Math.min(G.rw / (NW[i] - 0.02), V.H * 0.2, 210);
              t.nx = G.rx - t.ns * 0.02;
              t.ny = this.at(i) - t.ns * 1.02 - 4;
            } else {
              t.ns = Math.min((V.W - 2 * V.m - 8) / NW[i], G.nh * 1.16);
              t.nx = V.W / 2 - ((NW[i] - 0.08) * t.ns) / 2;
              t.ny = G.y0 - G.dh / 2 - G.nh * 1.02 - t.ns * 0.1;
            }
          } else {
            artIn(t, i, G.w * 0.14, G.h * 0.08, G.w * 0.72, G.h * 0.6);
            q = on(t, -G.w / 2 + G.band * 0.5, G.h / 2 - G.band * 0.46 - ns * 0.56);
            t.nx = q[0];
            t.ny = q[1];
            t.ns = ns;
            t.nr = r;
            t.nq = sq;
          }
          out.push(t);
        }
        return out;
      },
      after: function () {
        if (!G.wide) return;
        var y = cards[sel].T ? this.at(sel) : 0;
        this.ly = this.ly == null || RM ? y : this.ly + (y - this.ly) * E12;
        var t = 'translateY(' + F(this.ly) + 'px)';
        if (cov.at !== t) cov.style.transform = cov.at = t;
      },
      hit: function (x, y) {
        var C = Math.cos(this.r * rad),
          S = Math.sin(this.r * rad),
          self = this,
          on = function (i, cy) {
            var dx = x - G.cx,
              dy = (y - cy) / self.sq;
            return Math.abs(dx * C + dy * S) < G.w / 2 && Math.abs(-dx * S + dy * C) < G.h / 2;
          };
        for (var i = 0; i < N; i++) if (on(i, this.at(i))) return i;
        // the open sheet's own air, where its work stands
        return Math.abs(x - G.cx) < G.dw / 2 && y > this.at(sel) - G.E - G.dh * 0.4 && y < this.at(sel) ? sel : -1;
      },
      keys: function (d) {
        pick((sel + d + N) % N);
        cards[sel].el.focus({ preventScroll: true });
      },
    },

    /* A finely marked ring with a bead on it for each project. It turns, and the bead that comes round opens into a disc with the work on it. */
    dial: {
      free: true,
      steps: true,
      glow: true,
      auto: false,
      pos: 0,
      geo: function () {
        var W = V.W,
          m = V.m,
          ph = V.phone,
          wide = V.wide && W >= 1000,
          low = beside() - (wide ? 6 : ph ? 58 : 72),
          top = ph ? V.top + 58 : V.top - (wide ? 24 : 4),
          nh = wide ? 0 : clamp(V.H * 0.1, 62, 120),
          A = low - top - nh * 1.06,
          R = wide ? Math.min(A / 2, W * 0.232) : Math.min(A / 2, W / 2 - m - 6);
        G = { wide: wide, mid: !wide, nh: nh, top: top, R: R, cx: wide ? W * 0.45 : W / 2, cy: low - A / 2, d: R * 0.86, r0: R * 1.13, ns: R * 0.135 };
        G.max = W - m - G.cx - G.r0 - 4; // the room for the chosen name
        cov.style.cssText = wide
          ? 'left:' + (m + 2) + 'px;width:' + (G.cx - R - m - R * 0.13) + 'px;right:auto;top:' + G.cy + 'px'
          : 'left:' + m + 'px;right:' + m + 'px;top:0;height:' + (low + (ph ? 48 : 58)) + 'px';
        dialE.style.cssText = 'left:' + (G.cx - R) + 'px;top:' + (G.cy - R) + 'px;width:' + 2 * R + 'px;height:' + 2 * R + 'px';
        this.held = null;
        this.pos = sel;
        this.picked(true);
      },
      enter: function () {
        this.auto = !RM;
        this.t = performance.now();
      },
      keys: function (d) {
        pick((sel + d + N) % N);
        onto(sel);
      },
      place: function (now) {
        var out = [],
          dt = clamp((now - (this.last || now)) / 1000, 0, 0.04),
          i;
        this.last = now;
        if (hov >= 0 || down || open >= 0 || kb || panel || sy > 4 || piled || now < soften) this.t = now;
        if (this.auto && now - this.t > 3200) pick((sel + 1) % N);
        var to = sel - this.pos;
        to -= Math.round(to / N) * N;
        if (!this.held) this.pos += to * (RM ? 1 : 1 - Math.exp(-dt * 5.5));
        for (i = 0; i < N; i++) {
          var d = i - this.pos;
          d -= Math.round(d / N) * N;
          var ad = Math.abs(d),
            s = clamp(1 - ad, 0, 1),
            e = s * s * s * (s * (s * 6 - 15) + 10),
            g = Math.pow(e, 1.7),
            an = G.wide ? d * 12.4 + clamp(d, -1, 1) * 4.6 : -90 + d * 45,
            C = Math.cos(an * rad),
            S = Math.sin(an * rad),
            n = RM ? 0 : near(i, dt),
            b = clamp(G.R * 0.05, 11, 22) * (1 + n * 0.5),
            r = G.R * 0.965,
            w = b + (2 * G.d - b) * g,
            t = T0({ x: G.cx + C * r * (1 - g), y: G.cy + S * r * (1 - g), w: w, h: w, rad: w / 2, z: g > 0.02 ? 12 : 6, att: 0, up: 1, hard: true }), // a bead is its color, a disc is paper
            box = 2 * G.d;
          t.aw = Math.min(box * 1.04, box * 0.84 * ratio[i]) * Math.max(0.001, (g - 0.04) / 0.96);
          t.fa = clamp(g * 12, 0, 1);
          t.ay = RM ? 0 : Math.sin(now / 1100) * 4 * g;
          t.o = G.wide ? clamp((3.9 - ad) * 2, 0, 1) : 1;
          if (G.wide) {
            var big = Math.min(G.max / (NW[i] - 0.02), G.R * 0.46),
              ns = G.ns * (1 + n * 0.1) + (big - G.ns) * e,
              r0 = G.r0 + n * 6 * (1 - e),
              y0 = -ns * 0.57;
            t.nx = G.cx + r0 * C - y0 * S;
            t.ny = G.cy + r0 * S + y0 * C;
            t.ns = ns;
            t.nr = an;
            t.no = clamp((3.5 - ad) * 2, 0, 1);
          } else {
            t.ns = Math.min((V.W - 2 * V.m - 8) / NW[i], G.nh * 1.1);
            t.nx = V.W / 2 - ((NW[i] - 0.08) * t.ns) / 2;
            t.ny = G.top - t.ns * 0.08;
            t.no = clamp(s * 5 - 4, 0, 1);
          }
          out.push(t);
        }
        var tr = 'rotate(' + F(-this.pos * (G.wide ? 12.4 : 45)) + 'deg)';
        if (dialE.at !== tr) dialS.style.transform = dialE.at = tr;
        return out;
      },
      hit: function (x, y) {
        var dx = x - G.cx,
          dy = y - G.cy,
          r = Math.hypot(dx, dy),
          a = Math.atan2(dy, dx) / rad;
        if (r < G.d) return sel;
        for (var i = 0; i < N; i++) {
          var d = i - this.pos;
          d -= Math.round(d / N) * N;
          if (!G.wide) {
            var an = (-90 + d * 45) * rad;
            if (Math.hypot(dx - Math.cos(an) * G.R, dy - Math.sin(an) * G.R) < 28) return i;
          } else if (Math.abs(d) < 3.4) {
            var h = Math.abs(d) < 0.5 ? 9 : 6.2;
            if (Math.abs(a - d * 12.4 - clamp(d, -1, 1) * 4.6) < h && r < G.r0 + NW[i] * cards[i].s.ns.v + 12) return i;
          }
        }
        return -1;
      },
      turn: function () {
        // how far round the pointer is, in projects
        return G.wide ? (P.x - G.cx) / 260 + (P_y() - G.cy) / (G.R * 0.26) : (P.x - G.cx) / 92;
      },
      grab: function () {
        this.held = { a: this.turn(), p: this.pos, v: 0, l: this.pos };
      },
      pull: function () {
        var h = this.held;
        this.pos = h.p - this.turn() + h.a;
        h.v += (this.pos - h.l - h.v) * 0.4;
        h.l = this.pos;
        pick(((Math.round(this.pos) % N) + N) % N);
      },
      drop: function () {
        var q = Math.round(this.pos + clamp(this.held.v * 5, -1.5, 1.5));
        this.held = null;
        pick(((q % N) + N) % N);
      },
    },

    /* An open book of the work: a name and its question on one page, the work on the other. The pages bend as they turn, by themselves or by hand. */
    book: {
      free: true,
      glow: true,
      auto: false,
      shown: -1,
      n: 7, // how many strips a page bends in
      geo: function () {
        var W = V.W,
          m = V.m,
          ph = V.phone,
          two = V.wide,
          low = beside() - (two ? 16 : 14),
          top = ph ? V.top + 62 : V.top - (two ? 12 : 0),
          A = low - top,
          h = two ? Math.min(A, W * 0.46) : Math.min(A, (W - 2 * m - 22) * 1.62),
          w = two ? Math.min(h * 0.86, (W - 2 * m - 90) / 2) : Math.min(W - 2 * m - 22, h * 0.8);
        G = { two: two, w: w, h: h, x: two ? W / 2 : (W - w) / 2, y: top + (A - h) / 2 };
        cov.style.cssText = 'display:none';
        bookE.style.cssText =
          'left:' + G.x + 'px;top:' + G.y + 'px;width:' + w + 'px;height:' + h + 'px;--pw:' + w + 'px;perspective:' + Math.round(Math.max(1800, w * 7)) + 'px';
        bookE.classList.toggle('one', !two);
        this.build();
        this.rest(sel);
      },
      enter: function () {
        this.auto = !RM;
        this.born = this.t = performance.now();
      },
      // where things go on a page, in the page's own measure
      nameIn: function (i) {
        var w = G.w,
          h = G.h,
          ns = Math.min((w * 0.84) / (NW[i] - 0.06), h * (G.two ? 0.27 : 0.19));
        return G.two ? { s: ns, x: w * 0.085, y: h * 0.47 - ns * 1.02 } : { s: ns, x: (w - (NW[i] - 0.08) * ns) / 2, y: h * 0.045 };
      },
      artIn: function (i) {
        var w = G.w,
          h = G.h,
          aw = Math.min(w * 0.88, h * (G.two ? 0.8 : 0.54) * ratio[i]);
        return { w: aw, x: w / 2, y: G.two ? h / 2 : h * 0.52 };
      },
      page: function (kind, i) {
        var d = D[i],
          o = '<div class="pp pp--' + kind + ' c-' + d.k + '" style="width:' + F(G.w) + 'px;height:' + F(G.h) + 'px">',
          n = this.nameIn(i),
          a = this.artIn(i);
        if (kind !== 'r' && kind !== 'x') {
          var nm = cards[i].nm.cloneNode(true);
          nm.style.cssText = 'transform:translate(' + F(n.x) + 'px,' + F(n.y) + 'px) scale(' + (n.s / 100).toFixed(4) + ')';
          o += nm.outerHTML + '<p class="pp__q">' + d.q + '</p><p class="pp__m"><span>' + d.c + '</span><span>' + d.r + '</span><span>' + d.l + '</span></p>';
        }
        if (kind === 'r' || kind === 's')
          o +=
            '<img alt="" decoding="sync" draggable="false" src="' +
            (cards[i].art.currentSrc || cards[i].art.src) +
            '" style="width:' +
            F(a.w) +
            'px;left:' +
            F(a.x) +
            'px;top:' +
            F(a.y) +
            'px">';
        return o + '</div>';
      },
      put: function (e, kind, i) {
        var k = kind + i + '|' + G.w + '|' + G.h;
        if (e.at !== k) {
          e.at = k;
          e.innerHTML = this.page(kind, i) + '<b></b>';
        }
      },
      build: function () {
        // the page that turns: strips, each hinged on the one before
        var self = this,
          leaf = $('.leaf', bookE),
          at = leaf,
          lap = 1.5, // strips overlap a little, so no light shows between them
          cut = function (k) {
            return Math.round((k * G.w) / self.n);
          };
        leaf.textContent = '';
        this.st = [];
        for (var k = 0; k < this.n; k++) {
          var s = el('div', 'st', '<div class="lf"><div></div><u></u></div><div class="lf lf--b"><div></div><u></u></div>');
          s.style.cssText = 'width:' + (cut(k + 1) - cut(k) + (k < this.n - 1 ? lap : 0)) + 'px;left:' + (k ? cut(k) - cut(k - 1) : 0) + 'px';
          var f = s.firstChild,
            b = f.nextSibling;
          f.firstChild.style.left = -cut(k) + 'px';
          b.firstChild.style.left = cut(k + 1) - G.w + (k < this.n - 1 ? lap : 0) + 'px';
          // the shade runs on from one strip to the next
          var dim = function (e, way, x, y) {
            e.style.background = 'linear-gradient(' + way + 'deg,rgba(var(--shadow),' + x.toFixed(3) + '),rgba(var(--shadow),' + y.toFixed(3) + '))';
          };
          dim(f.lastChild, 90, 0.03 + (0.17 * k) / this.n, 0.03 + (0.17 * (k + 1)) / this.n);
          dim(b.lastChild, -90, 0.2 - (0.17 * k) / this.n, 0.2 - (0.17 * (k + 1)) / this.n);
          at.appendChild(s);
          this.st.push({ e: s, f: f.firstChild, b: b.firstChild, fs: f.lastChild, bs: b.lastChild });
          at = s;
        }
        this.leaf = leaf;
        this.L = $('.pg--l', bookE);
        this.R = $('.pg--r', bookE);
      },
      rest: function (i) {
        this.shown = i;
        this.go = null;
        if (G.two) this.put(this.L, 'l', i);
        this.put(this.R, G.two ? 'r' : 's', i);
        this.leaf.style.visibility = 'hidden';
        this.R.lastChild.style.opacity = 0;
        if (G.two) this.L.lastChild.style.opacity = 0;
      },
      // take hold of the page between the one that shows and another
      start: function (b, way) {
        var a = this.shown,
          fw = way > 0,
          two = G.two,
          front = this.page(two ? 'r' : 's', fw ? a : b),
          back = two ? this.page('l', fw ? b : a) : this.page('x', fw ? a : b);
        this.st.forEach(function (s) {
          s.f.innerHTML = front;
          s.b.innerHTML = back;
        });
        if (two) this.put(this.L, 'l', fw ? a : b);
        this.put(this.R, two ? 'r' : 's', fw ? b : a);
        this.go = { b: b, way: way, q: 0, v: 0, to: 0 };
        this.bend();
        this.leaf.style.visibility = 'visible';
      },
      bend: function () {
        var g = this.go,
          q = clamp(g.q, 0, 1),
          p = g.way > 0 ? q : 1 - q,
          s = Math.sin(Math.PI * p),
          B = s * 27 * g.way,
          n = this.n,
          self = this;
        this.st.forEach(function (o, k) {
          o.e.style.transform = 'rotateY(' + F(k ? (2 * B) / (n - 1) : -180 * p - B) + 'deg)';
          o.fs.style.opacity = o.bs.style.opacity = F(s);
        });
        this.R.lastChild.style.opacity = F(s * (1 - p) * 1.3);
        if (G.two) this.L.lastChild.style.opacity = F(s * p * 1.3);
        if (!G.two) self.leaf.style.opacity = F(clamp((1 - p) * 4, 0, 1));
      },
      picked: function () {
        this.t = performance.now();
        mood();
        if (this.shown === sel && !this.go) return;
        if (RM || cur !== 'book') return this.rest(sel);
        var g = this.go;
        if (g && g.b === sel) {
          g.to = 1;
          return;
        }
        if (g) {
          if (g.to) this.rest(g.b);
          else this.rest(this.shown);
          if (this.shown === sel) return;
        }
        var d = sel - this.shown;
        d -= Math.round(d / N) * N;
        this.start(sel, d < 0 ? -1 : 1);
        this.go.to = 1;
      },
      keys: function (d) {
        pick((sel + d + N) % N);
        onto(sel);
      },
      place: function (now) {
        if (piled) this.born = now;
        var out = [],
          dt = clamp((now - (this.last || now)) / 1000, 0, 0.034),
          lit = !piled && open < 0 && (RM || now - this.born > 1150),
          g = this.go,
          n = this.nameIn(sel),
          a = this.artIn(sel);
        this.last = now;
        if (hov >= 0 || this.edge || down || open >= 0 || kb || panel || sy > 4 || piled || now < soften || g) this.t = now;
        if (this.auto && now - this.t > 3000) pick((sel + 1) % N);
        flag('lit', body, 'is-lit', lit);
        if (g && !this.held) {
          var w = g.to === 1 ? 4.6 : 10;
          g.v += (w * w * (g.to - g.q) - 2 * w * g.v) * dt;
          g.q += g.v * dt;
          if (g.to === 1 && g.q > 0.996) this.rest(g.b);
          else if (g.to === 0 && g.q < 0.003 && g.v <= 0) this.rest(this.shown);
          else this.bend();
        }
        for (var i = 0; i < N; i++) {
          var on = i === sel,
            x0 = G.two ? G.x - G.w : G.x,
            W = G.two ? 2 * G.w : G.w,
            t = T0({ x: x0 + W / 2, y: G.y + G.h / 2, w: W, h: G.h, rad: 8, fa: 0, att: 0, o: on ? 1 : 0, no: on ? 1 : 0, z: on ? 12 : 2 });
          t.aw = a.w;
          t.ax = G.x + a.x - t.x;
          t.ay = G.y + a.y - t.y;
          t.nx = x0 + n.x;
          t.ny = G.y + n.y;
          t.ns = n.s;
          if (!on && now < soften && cards[i].T) t = Object.assign({}, cards[i].T, { o: 0, no: 0, mo: 0, go: 0, st: 0, sh: 0, hard: false, lock: false }); // on the way in, the others go quietly from where they were
          out.push(t);
        }
        return out;
      },
      // the outer edges are for turning the page
      side: function (x, y) {
        if (y < G.y || y > G.y + G.h) return 0;
        var l = G.two ? G.x - G.w : G.x,
          r = G.x + G.w,
          e = G.w * (G.two ? 0.13 : 0.17);
        return x > r - e && x < r + 40 ? 1 : x < l + e && x > l - 40 ? -1 : 0;
      },
      hit: function (x, y) {
        var e = this.side(x, y),
          g = this.go;
        this.edge = e;
        if (!P.touch && !RM) {
          // the page lifts a little to say so
          if (e && !g) {
            this.start((this.shown + e + N) % N, e);
            this.go.to = 0.045;
          } else if (g && g.to < 1 && !this.held) g.to = e === g.way ? 0.045 : 0;
        }
        if (e) return -2;
        return x > (G.two ? G.x - G.w : G.x) && x < G.x + G.w && y > G.y && y < G.y + G.h ? sel : -1;
      },
      // the pointer has gone: a lifted page lies down again
      leave: function () {
        this.edge = 0;
        if (this.go && this.go.to < 1) this.go.to = 0;
      },
      tap: function () {
        var e = this.side(P.x, P_y());
        if (!e) return false;
        pick((sel + e + N) % N);
        return true;
      },
      grab: function () {
        this.held = { x: P.x, q: 0, l: 0, v: 0 };
        if (this.go && this.go.to === 1) this.rest(this.go.b);
      },
      pull: function () {
        var h = this.held,
          d = P.x - h.x,
          way = d < 0 ? 1 : -1,
          q = clamp(Math.abs(d) / (G.w * (G.two ? 1.7 : 1.05)), 0, 0.98);
        if (RM) return;
        if (!this.go || this.go.way !== way) {
          this.rest(this.shown);
          this.start((this.shown + way + N) % N, way);
        }
        h.v += (q - h.l - h.v) * 0.4;
        h.l = q;
        this.go.q = q;
        this.go.v = 0;
        this.bend();
      },
      drop: function () {
        var h = this.held,
          g = this.go;
        this.held = null;
        if (RM) {
          var d = P.x - h.x;
          if (Math.abs(d) > 40) pick((sel + (d < 0 ? 1 : -1) + N) % N);
          return;
        }
        if (!g) return;
        g.to = 0;
        if (g.q > 0.3 || (h.v > 0.006 && g.q > 0.05)) {
          g.v = 0.6;
          pick(g.b);
        }
      },
    },

    /* A design file to work in. Everything on the paper can be picked up, moved and resized, the greeting and the intro too, and a drag on
       bare paper draws a new box to write in. Things line up with each other as they pass, stay on the page, and are kept for the visit. */
    canvas: {
      q: true,
      free: true,
      keep: true,
      paper: true,
      top: 0,
      tool: 'move',
      geo: function () {
        var ph = V.phone || !V.wide, // two columns, on anything taller than it is wide
          // x, y, w, h on a 1392 by 726 sheet (358 by 676 in two columns): the projects in order, Services, Read.me, the greeting, the intro
          S = ph ? [358, 676] : [1392, 726],
          L = ph
            ? [
                [0, 6, 166, 138],
                [184, 0, 174, 132],
                [0, 160, 178, 140],
                [196, 148, 162, 152],
                [0, 424, 166, 120],
                [184, 418, 174, 126],
                [0, 558, 178, 118],
                [196, 558, 162, 118],
                null,
                null,
                [0, 308, 330, 44],
                [2, 354, 354, 56],
              ]
            : [
                [0, 22, 244, 316],
                [282, 0, 330, 270],
                [650, 22, 226, 248],
                [914, 0, 212, 270],
                [1164, 22, 228, 330],
                [0, 376, 244, 278],
                [282, 482, 330, 244],
                [650, 482, 226, 244],
                [1164, 390, 228, 264],
                [914, 482, 212, 244],
                [282, 302, 596, 148],
                [914, 316, 214, 130],
              ],
          i;
        this.all = !ph; // Services and Read.me join in where there is room
        G = { x: V.m, y: V.phone ? V.top + 62 : V.top - 2, w: V.W - 2 * V.m, tall: ph, n: V.phone ? 19 : clamp(Math.min(V.W * 0.017, V.H * 0.03), 20, 40) };
        G.h = V.H - V.bot - (V.phone ? 2 : -6) - G.y;
        G.nh = G.n * 1.24;
        this.way = ph ? 'tall' : 'wide';
        var b = L[11];
        if (ph) {
          // the intro takes the lines it needs, and the frames under it share what is left
          b[3] = (voiceH((b[2] / S[0]) * G.w) / G.h) * S[1];
          for (i = 4; i < N; i++) {
            var y2 = b[1] + b[3] + 10,
              r = (S[1] - y2) / (S[1] - 418);
            L[i][1] = y2 + (L[i][1] - 418) * r;
            L[i][3] *= r;
          }
        }
        // where each thing is, as a share of the sheet: the frame itself, without its label
        G.home = L.map(function (c, i) {
          if (!c) return null;
          var o = [c[0] / S[0], c[1] / S[1], c[2] / S[0], c[3] / S[1]];
          if (i < ALL) {
            o[1] += G.nh / G.h;
            o[3] -= G.nh / G.h;
          }
          return o;
        });
        G.home[10][3] *= ph ? 0.94 : 0.9;
        root.style.setProperty('--label', G.n + 'px');
        this.store();
        this.text();
      },
      /* what has been changed: kept for the visit, one set for each shape of page */
      store: function (save) {
        if (!this.kept) {
          try {
            this.kept = JSON.parse(sessionStorage.getItem('homeCanvas')) || {};
          } catch (e) {
            this.kept = {};
          }
        }
        var k = (this.set = this.kept[this.way] = this.kept[this.way] || { at: {}, box: [], z: [] });
        if (save)
          try {
            sessionStorage.setItem('homeCanvas', JSON.stringify(this.kept));
          } catch (e) {}
        this.boxes();
        var ch = !!(Object.keys(k.at).length || k.box.length);
        flag('cch', tools, 'changed', ch);
        toolB.undo.disabled = !(this.past && this.past.length);
        toolB.tidy.disabled = !ch;
      },
      snap: function () {
        this.past = this.past || [];
        this.past.push(JSON.stringify([this.way, this.set]));
        if (this.past.length > 60) this.past.shift();
      },
      undo: function () {
        var p = this.past && this.past.pop();
        if (!p) return;
        p = JSON.parse(p);
        this.kept[p[0]] = p[1];
        this.settle('Undone');
      },
      tidy: function () {
        this.snap();
        this.kept[this.way] = null;
        this.settle('Everything is back in its place');
      },
      settle: function (said) {
        this.pick(-1);
        soften = performance.now() + 700;
        this.store(true);
        this.text(true);
        live.textContent = said;
      },
      // the frame of thing i, in pixels
      box: function (i) {
        var c = i > 11 ? this.set.box[i - 12].c : this.set.at[i] || G.home[i];
        if (!c) return null;
        var b = { l: G.x + c[0] * G.w, t: G.y + c[1] * G.h, w: c[2] * G.w, h: c[3] * G.h };
        if (i === 10) b.w = (b.h * gauge.fit * gauge.px) / 100;
        if (i === 11) b.h = bioP.offsetHeight;
        return b;
      },
      put: function (i, b) {
        var c = [(b.l - G.x) / G.w, (b.t - G.y) / G.h, b.w / G.w, b.h / G.h];
        if (i > 11) this.set.box[i - 12].c = c;
        else this.set.at[i] = c;
        if (i === 10 || i === 11) this.text();
      },
      ids: function () {
        var o = [];
        for (var i = 0; i < 12 + this.set.box.length; i++) if (i > 11 || G.home[i]) o.push(i);
        return o;
      },
      rank: function (i) {
        return this.set.z.indexOf(this.id(i));
      },
      id: function (i) {
        return i > 11 ? 'b' + this.set.box[i - 12].n : i;
      },
      front: function (i) {
        var z = this.set.z,
          k = this.id(i),
          a = z.indexOf(k);
        if (a >= 0) z.splice(a, 1);
        z.push(k);
      },
      // the greeting and the intro
      text: function (ease) {
        var g = this.box(10),
          v = this.box(11);
        HB = { x: g.l, y: g.t, s: g.h, ax: 0, max: Math.min(G.x + G.w - g.l, G.home[10][2] * G.w * Math.max(1, g.h / (G.home[10][3] * G.h))) };
        VB = { x: v.l, y: v.t, w: v.w, a: 'left' };
        if (cur !== 'canvas' || !ready) return;
        setHello();
        if (!hop && !ease && !RM && this.op && this.op.i === 10)
          ['x', 'y', 's'].forEach(function (k) {
            HS[k].v = HS[k].t;
            HS[k].u = 0;
          });
        if (this.op || ease) {
          voice.style.left = VB.x + 'px';
          voice.style.top = VB.y + 'px';
          voice.style.width = VB.w + 'px';
        }
      },
      /* the boxes people draw */
      boxes: function () {
        var self = this,
          want = this.set.box,
          have = (this.els = this.els || {});
        Object.keys(have).forEach(function (n) {
          if (
            !want.some(function (b) {
              return String(b.n) === n;
            })
          ) {
            var e = have[n];
            delete have[n];
            e.classList.add('gone');
            setTimeout(function () {
              e.remove();
            }, 320);
          }
        });
        want.forEach(function (b) {
          var e = have[b.n];
          if (!e) {
            e = have[b.n] = el(
              'div',
              'made c-' + b.k,
              '<span class="made__n sf"></span><p class="made__t sf" role="textbox" aria-multiline="true" spellcheck="false"></p><button class="made__x" type="button" title="Delete"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg></button>',
            );
            e.dataset.n = b.n;
            e.firstChild.textContent = 'Box ' + b.n;
            e.lastChild.setAttribute('aria-label', 'Delete box ' + b.n);
            var p = e.children[1];
            p.tabIndex = 0;
            p.setAttribute('aria-label', 'Box ' + b.n + ', write a note');
            p.addEventListener('focus', function () {
              self.write(b.n);
            });
            p.addEventListener('input', function () {
              if (p.textContent.length > 160) {
                p.textContent = p.textContent.slice(0, 160);
                getSelection().selectAllChildren(p);
                getSelection().collapseToEnd();
              }
              if (!p.textContent.trim()) p.textContent = '';
              self.fit(b.n);
            });
            p.addEventListener('blur', function () {
              e.classList.remove('writing');
              p.removeAttribute('contenteditable');
              var q = self.find(b.n);
              if (q && q.txt !== p.textContent) {
                self.snap();
                q.txt = p.textContent;
                self.store(true);
              }
            });
            e.lastChild.addEventListener('click', function (ev) {
              ev.stopPropagation();
              self.bin(b.n);
            });
            stage.insertBefore(e, dots);
          }
          var t = e.children[1];
          if (!e.classList.contains('writing') && t.textContent !== (b.txt || '')) t.textContent = b.txt || '';
        });
      },
      find: function (n) {
        return this.set.box.filter(function (b) {
          return b.n === +n;
        })[0];
      },
      write: function (n) {
        var e = this.els[n],
          p = e && e.children[1];
        if (!p || e.classList.contains('writing')) return;
        e.classList.add('writing');
        p.contentEditable = 'plaintext-only';
        if (p.contentEditable !== 'plaintext-only') p.contentEditable = 'true';
        p.focus({ preventScroll: true });
        getSelection().selectAllChildren(p);
        getSelection().collapseToEnd();
        this.pick(12 + this.set.box.indexOf(this.find(n)));
      },
      bin: function (n) {
        this.snap();
        this.set.box = this.set.box.filter(function (b) {
          return b.n !== +n;
        });
        this.pick(-1);
        this.store(true);
        live.textContent = 'Box ' + n + ' deleted';
      },
      fit: function (n) {
        // the note is set as large as its box allows
        var b = this.find(n),
          e = this.els[n];
        if (!b || !e) return;
        var p = e.children[1],
          w = b.c[2] * G.w - 32,
          h = b.c[3] * G.h - 28,
          s = clamp(Math.min(h * 0.6, w * 0.24), 15, 88);
        p.style.width = Math.max(20, w) + 'px';
        for (; s > 15; s -= s > 40 ? 3 : 1.5) {
          p.style.fontSize = s + 'px';
          if (p.offsetHeight <= h && p.scrollWidth <= w + 1) break;
        }
        p.style.fontSize = s + 'px';
      },
      /* pointing */
      pick: function (i) {
        this.on = i;
      },
      over: function (x, y) {
        // the topmost thing under a point
        var self = this,
          b = -1,
          z = -9;
        this.ids().forEach(function (i) {
          var q = self.box(i),
            r = i === 10 || i === 11 ? -8 : i > 11 ? 200 + self.rank(i) : self.rank(i),
            lab = i < ALL || i > 11 ? G.nh : 0;
          if (x > q.l - 2 && x < q.l + q.w + 2 && y > q.t - lab && y < q.t + q.h + 2 && r >= z) {
            b = i;
            z = r;
          }
        });
        return b;
      },
      edge: function (x, y, touch) {
        // which corner or side of the picked thing a point is on
        var i = this.on;
        if (!(i >= 0)) return '';
        var q = this.box(i),
          r = touch ? 22 : 11,
          s = touch ? 12 : 6;
        if (!q) return '';
        var L = Math.abs(x - q.l),
          R = Math.abs(x - q.l - q.w),
          T = Math.abs(y - q.t),
          B = Math.abs(y - q.t - q.h),
          inX = x > q.l - r && x < q.l + q.w + r,
          inY = y > q.t - r && y < q.t + q.h + r;
        if (!inX || !inY) return '';
        var cx = L < r ? 'w' : R < r ? 'e' : '',
          cy = T < r ? 'n' : B < r ? 's' : '';
        if (i === 11) return L < r ? 'w' : R < r ? 'e' : '';
        if (cx && cy) return cy + cx;
        if (i === 10) return '';
        return L < s ? 'w' : R < s ? 'e' : B < s ? 's' : T < s && q.h > 60 ? 'n' : '';
      },
      hit: function (x, y) {
        if (this.op) return -1;
        this.say = '';
        if (sy > V.H * 0.05) return -1;
        if (this.tool === 'box') {
          stage.style.cursor = 'crosshair';
          return -1;
        }
        if (P.touch) return this.over(x, y); // a finger picks things up by tapping them, not by passing over them
        var e = this.edge(x, y);
        if (!e) this.pick(this.over(x, y));
        var i = this.on;
        stage.style.cursor = e
          ? { nw: 'nwse', se: 'nwse', ne: 'nesw', sw: 'nesw', n: 'ns', s: 'ns', e: 'ew', w: 'ew' }[e] + '-resize'
          : i < 0
            ? 'crosshair'
            : i > 11
              ? 'text'
              : i > 9
                ? 'move'
                : 'pointer';
        return i < ALL ? i : -1;
      },
      press: function (e) {
        // answers true when this finger is about to work on something rather than scroll the page
        this.stop();
        var x = P.x,
          y = P_y(),
          t = e.pointerType === 'touch',
          was = this.on,
          w = document.activeElement;
        this.ready = null;
        if (sy > V.H * 0.05 || open >= 0 || y > G.y + G.h + 30) return false;
        if (w && w.isContentEditable && !e.target.closest('.writing')) w.blur();
        if (e.target.closest('.made__x')) return false;
        if (this.tool !== 'box') {
          var g = this.edge(x, y, t),
            i = g ? this.on : this.over(x, y);
          if (e.target.closest('.writing') && !g) return false;
          if (i >= 0) {
            this.ready = { type: g ? 'size' : 'move', i: i, g: g, x: x, y: y, b: this.box(i), was: was };
            return !t || !!g || i === was;
          }
        }
        this.ready = { type: 'draw', x: x, y: y, was: was };
        return !t || this.tool === 'box';
      },
      grab: function () {
        var r = this.ready;
        if (!r) return;
        this.used = true;
        tools.classList.add('used');
        this.snap();
        if (r.type === 'draw') {
          var n = 1,
            ks = ['spotify', 'duolingo', 'instagram', 'playstation', 'etsy', 'nike'];
          this.set.box.forEach(function (b) {
            n = Math.max(n, b.n + 1);
          });
          this.set.box.push({ n: n, k: ks[(n - 1) % ks.length], c: [0, 0, 0, 0], txt: '' });
          r.i = 11 + this.set.box.length;
          r.n = n;
          r.b = { l: clamp(r.x, G.x, G.x + G.w), t: clamp(r.y, G.y + G.nh, G.y + G.h), w: 0, h: 0 };
          this.put(r.i, r.b);
          this.boxes();
        }
        this.op = r;
        this.front(r.i);
        this.pick(r.i);
        this.pull();
      },
      pull: function () {
        var o = this.op;
        if (!o) return;
        var dx = P.x - o.x,
          dy = P_y() - o.y,
          b = o.b,
          lab = o.i < ALL || o.i > 11 ? G.nh : 0,
          X0 = G.x,
          X1 = G.x + G.w,
          Y0 = G.y + lab,
          Y1 = G.y + G.h,
          l = b.l,
          t = b.t,
          r = b.l + b.w,
          d = b.t + b.h;
        if (o.type === 'move') {
          l = clamp(l + dx, X0, Math.max(X0, X1 - b.w));
          t = clamp(t + dy, Y0, Math.max(Y0, Y1 - b.h));
          r = l + b.w;
          d = t + b.h;
          var m = this.lines(o.i, [l, (l + r) / 2, r], [t, (t + d) / 2, d]);
          l = clamp(l + m[0], X0, Math.max(X0, X1 - b.w));
          t = clamp(t + m[1], Y0, Math.max(Y0, Y1 - b.h));
          this.put(o.i, { l: l, t: t, w: b.w, h: b.h });
        } else if (o.i === 10) {
          // the greeting keeps its proportions
          var up = /n/.test(o.g),
            k = clamp((b.h + (up ? -dy : dy) + (/w/.test(o.g) ? -dx : dx) * (b.h / b.w)) / b.h / 1, 0.2, 9),
            h = clamp((b.h * k - b.h) / 2 + b.h, 30, Math.min(G.h * 0.7, (b.h * (/w/.test(o.g) ? r - X0 : X1 - l)) / b.w, up ? d - Y0 : Y1 - t)),
            w = (b.w * h) / b.h;
          this.put(10, { l: /w/.test(o.g) ? r - w : l, t: up ? d - h : t, w: w, h: h });
        } else {
          var mw = o.i === 11 ? 150 : o.type === 'draw' ? 0 : 84,
            mh = o.type === 'draw' ? 0 : 66,
            g = o.type === 'draw' ? (dy < 0 ? 'n' : 's') + (dx < 0 ? 'w' : 'e') : o.g,
            W = /w/.test(g),
            E = /e/.test(g),
            U = /n/.test(g),
            S = /s/.test(g),
            q;
          if (W) l = clamp(l + dx, X0, r - mw);
          if (E) r = clamp(r + dx, l + mw, X1);
          if (U) t = clamp(t + dy, Y0, d - mh);
          if (S) d = clamp(d + dy, t + mh, Y1);
          q = this.lines(o.i, W ? [l] : E ? [r] : [], U ? [t] : S ? [d] : []);
          if (W) l = clamp(l + q[0], X0, r - mw);
          if (E) r = clamp(r + q[0], l + mw, X1);
          if (U) t = clamp(t + q[1], Y0, d - mh);
          if (S) d = clamp(d + q[1], t + mh, Y1);
          this.put(o.i, { l: l, t: t, w: r - l, h: d - t });
          if (o.i > 11) this.fit(this.set.box[o.i - 12].n);
        }
        this.rule(o.i);
      },
      // how far to go to line up with something else on the page
      lines: function (me, xs, ys) {
        var self = this,
          near = V.phone ? 5 : 6,
          best = [near, near],
          out = [0, 0];
        this.ids().forEach(function (i) {
          if (i === me) return;
          var q = self.box(i);
          [
            [xs, [q.l, q.l + q.w / 2, q.l + q.w]],
            [ys, [q.t, q.t + q.h / 2, q.t + q.h]],
          ].forEach(function (p, a) {
            p[0].forEach(function (v) {
              p[1].forEach(function (u) {
                if (Math.abs(u - v) < Math.abs(best[a])) {
                  best[a] = Math.abs(u - v);
                  out[a] = u - v;
                }
              });
            });
          });
        });
        return out;
      },
      // the pink lines, drawn wherever two things agree
      rule: function (me) {
        var self = this,
          a = this.box(me),
          v = null,
          h = null;
        this.ids().forEach(function (i) {
          if (i === me) return;
          var q = self.box(i);
          [a.l, a.l + a.w / 2, a.l + a.w].forEach(function (x) {
            [q.l, q.l + q.w / 2, q.l + q.w].forEach(function (u) {
              if (Math.abs(u - x) < 0.6 && (!v || Math.abs(v[0] - u) < 1))
                v = [u, Math.min(v ? v[1] : 1e5, a.t, q.t), Math.max(v ? v[2] : 0, a.t + a.h, q.t + q.h)];
            });
          });
          [a.t, a.t + a.h / 2, a.t + a.h].forEach(function (y) {
            [q.t, q.t + q.h / 2, q.t + q.h].forEach(function (u) {
              if (Math.abs(u - y) < 0.6 && (!h || Math.abs(h[0] - u) < 1))
                h = [u, Math.min(h ? h[1] : 1e5, a.l, q.l), Math.max(h ? h[2] : 0, a.l + a.w, q.l + q.w)];
            });
          });
        });
        ruleV.style.cssText = v ? 'opacity:1;left:' + px(v[0]) + 'px;top:' + v[1] + 'px;height:' + (v[2] - v[1]) + 'px' : '';
        ruleH.style.cssText = h ? 'opacity:1;top:' + px(h[0]) + 'px;left:' + h[1] + 'px;width:' + (h[2] - h[1]) + 'px' : '';
      },
      drop: function () {
        var o = this.op;
        ruleV.style.cssText = ruleH.style.cssText = '';
        if (!o) return;
        this.op = null;
        var b = this.box(o.i);
        this.ring = { x: b.l + b.w / 2, y: b.t + b.h / 2, r: Math.max(b.w, b.h) / 2, t: performance.now() };
        if (o.type === 'draw') {
          if (b.w < 26 || b.h < 26) {
            this.past.pop();
            this.set.box.pop();
            this.set.z.pop();
            this.pick(-1);
            this.store(true);
            return;
          }
          if (b.w < 84 || b.h < 60) {
            b.w = Math.max(84, b.w);
            b.h = Math.max(60, b.h);
            b.l = Math.min(b.l, G.x + G.w - b.w);
            b.t = Math.min(b.t, G.y + G.h - b.h);
            this.put(o.i, b);
          }
          this.use('move');
          this.fit(o.n);
          live.textContent = 'Box ' + o.n + ' drawn';
          if (!o.demo && performance.now() - lastTouch > 900) this.write(o.n);
        }
        this.store(true);
      },
      tap: function (touch) {
        var r = this.ready;
        this.ready = null;
        if (!r || r.type === 'draw') {
          this.pick(-1);
          return true;
        }
        if (r.type === 'size') return true;
        this.pick(r.i);
        if (r.i > 11) {
          if (!touch || r.was === r.i) this.write(this.set.box[r.i - 12].n);
          return true;
        }
        if (r.i > 9) return true;
        return touch && r.was !== r.i; // on a touch screen the first tap picks a frame up, the second opens it
      },
      use: function (t) {
        this.tool = t;
        toolB.move.setAttribute('aria-pressed', t === 'move');
        toolB.box.setAttribute('aria-pressed', t === 'box');
        stage.style.cursor = t === 'box' ? 'crosshair' : '';
        if (t === 'box') this.pick(-1);
      },
      nudge: function (i) {
        this.pick(i);
      },
      key: function (e) {
        // the keyboard can do all of it: Shift with the arrows moves what has focus, plus and minus resize it, B draws a box
        var k = e.key,
          f = document.activeElement,
          c = f && f.closest ? f.closest('.card') : null,
          i = c ? +c.dataset.i : -1,
          self = this,
          by = function (fn) {
            self.stop();
            self.snap();
            var b = self.box(i),
              lab = G.nh;
            fn(b);
            b.w = clamp(b.w, 84, G.w);
            b.h = clamp(b.h, 66, G.h - lab);
            b.l = clamp(b.l, G.x, G.x + G.w - b.w);
            b.t = clamp(b.t, G.y + lab, G.y + G.h - b.h);
            self.front(i);
            self.pick(i);
            self.put(i, b);
            self.store(true);
            e.preventDefault();
            return true;
          };
        if ((e.metaKey || e.ctrlKey) && !e.shiftKey && k.toLowerCase() === 'z') {
          e.preventDefault();
          this.undo();
          return true;
        }
        if (e.metaKey || e.ctrlKey || e.altKey) return false;
        if (k === 'v' || k === 'V') return (this.use('move'), true);
        if (k === 'b' || k === 'B') return (this.use('box'), true);
        if (k === 'Escape' && this.tool === 'box') return (this.use('move'), true);
        if (i < 0) return false;
        if (e.shiftKey && /^Arrow/.test(k))
          return by(function (b) {
            b.l += k === 'ArrowLeft' ? -16 : k === 'ArrowRight' ? 16 : 0;
            b.t += k === 'ArrowUp' ? -16 : k === 'ArrowDown' ? 16 : 0;
          });
        if (k === '+' || k === '=' || k === '-' || k === '_')
          return by(function (b) {
            var q = k === '-' || k === '_' ? 1 / 1.1 : 1.1;
            b.l -= (b.w * (q - 1)) / 2;
            b.t -= (b.h * (q - 1)) / 2;
            b.w *= q;
            b.h *= q;
          });
        return false;
      },
      /* someone shows how it works, once a visit: a pointer comes in, moves a frame until it lines up, draws a box, and leaves */
      enter: function () {
        this.use('move');
        this.pick(-1);
        this.op = null;
        clearTimeout(this.w);
        this.show = null;
        if (!RM && !this.used && !this.shown) this.show = { at: performance.now() + 2100 };
      },
      stop: function () {
        if (!this.show) return;
        if (this.show.on) {
          if (this.op) this.drop();
          P.x = this.show.px;
          P.cy = this.show.py;
        }
        this.show = null;
        this.shown = true;
        mate.className = 'mate';
      },
      play: function (now) {
        var s = this.show,
          self = this;
        if (!s || now < s.at || piled || open >= 0) return;
        if (P.on || down || kb || sy > 4) return this.stop();
        if (!s.on) {
          // there is only something to show while nothing has been changed
          if (this.set.box.length || Object.keys(this.set.at).length) return this.stop();
          s.on = true;
          s.px = P.x;
          s.py = P.cy;
          s.f = V.phone || G.tall ? 3 : 7;
          var b = this.box(s.f),
            c = this.box(V.phone || G.tall ? 2 : 6);
          s.b = b;
          s.c = c;
          s.way = [
            [0, G.x + G.w * 0.98, G.y + G.h * 0.62],
            [0.9, b.l + b.w * 0.6, b.t + b.h * 0.55],
            [1.15, 0, 0, 'take'],
            [2.0, b.l + b.w * 0.6 + G.w * 0.045, b.t + b.h * 0.55 - G.h * 0.05],
            [2.9, b.l + b.w * 0.6, b.t + b.h * 0.55],
            [3.15, 0, 0, 'leave'],
            [4.2, G.x + G.w * 1.08, G.y + G.h * 0.9],
          ];
          s.t0 = now;
          mate.className = 'mate on';
        }
        var T = (now - s.t0) / 1000,
          w = s.way,
          a = w[0],
          z,
          i;
        for (i = 1; i < w.length; i++) {
          if (w[i][3]) {
            if (T >= w[i][0] && !w[i][4]) {
              w[i][4] = 1;
              if (w[i][3] === 'take') {
                this.ready = { type: 'move', i: s.f, g: '', x: s.x, y: s.y, b: this.box(s.f) };
                P.x = s.x;
                P.cy = s.y - sy;
                var u = this.used;
                this.grab();
                this.used = u;
                tools.classList.remove('used');
              } else {
                this.drop();
                this.past.pop();
                delete this.set.at[s.f];
                this.set.z = [];
                this.store();
                setTimeout(function () {
                  if (!self.op) self.pick(-1);
                }, 260);
              }
            }
            continue;
          }
          if (T < w[i][0]) {
            z = w[i];
            break;
          }
          a = w[i];
        }
        if (!z) return this.stop();
        var hold = a[0] > 0.8 && a[0] < 1 ? 1.15 : a[0] > 2.8 && a[0] < 3 ? 3.15 : a[0],
          p = ease(clamp((T - hold) / (z[0] - hold), 0, 1));
        s.x = a[1] + (z[1] - a[1]) * p;
        s.y = a[2] + (z[2] - a[2]) * p - Math.sin(p * Math.PI) * 14;
        mate.style.transform = 'translate(' + F(s.x) + 'px,' + F(s.y) + 'px)';
        flag('mt', mate, 'by', T > 4);
        if (this.op) {
          P.x = s.x;
          P.cy = s.y - sy;
          this.pull();
        }
      },
      place: function (now) {
        this.play(now);
        // what is carried hangs back a little, like a sheet of paper held at the top
        var out = [],
          o = this.op,
          vx = o && o.type === 'move' && o.i !== 10 && o.i !== 11 && !RM ? P.x - (this.wasX == null ? P.x : this.wasX) : 0;
        this.wasX = o ? P.x : null;
        this.sway = (this.sway || 0) + (clamp(vx * 0.34, -4.5, 4.5) - (this.sway || 0)) * E12;
        for (var i = 0; i < ALL; i++) {
          if (!G.home[i]) {
            out.push(null);
            continue;
          }
          var b = this.box(i),
            held = this.op && this.op.i === i,
            t = T0({
              x: b.l + b.w / 2,
              y: b.t + b.h / 2,
              w: b.w,
              h: b.h,
              rad: 14,
              z: held ? 60 : 6 + this.rank(i),
              att: 0,
              lock: held,
              r: held ? this.sway : 0,
              sh: held ? 2.4 : i === this.on ? 0.9 : 0.35,
            });
          if (i < N) artIn(t, i, t.w * 0.07, t.h * 0.07, t.w * 0.86, t.h * 0.86);
          nameAt(t, 1, -G.nh, Math.min(G.n, (b.w - 4) / NW[i]));
          t.mdy = 0;
          out.push(t);
        }
        return out;
      },
      after: function () {
        var now = performance.now(),
          self = this,
          live2 = open < 0 && !piled && sy < V.H * 0.05,
          i = live2 ? this.on : -1,
          // the boxes
          k = RM ? 1 : 0.3;
        this.set.box.forEach(function (b, j) {
          var e = self.els[b.n],
            q = self.box(12 + j),
            s = e.s || (e.s = { l: q.l, t: q.t, w: q.w, h: q.h }),
            held = self.op && self.op.i === 12 + j;
          s.r = held ? self.sway : Math.abs(s.r || 0) < 0.02 ? 0 : s.r * 0.86;
          for (var p in q) {
            s[p] = held || Math.abs(q[p] - s[p]) < 0.1 ? q[p] : s[p] + (q[p] - s[p]) * k;
          }
          var id = [F(s.l), F(s.t), F(s.w), F(s.h), F(s.r), held, self.rank(12 + j)].join();
          if (e.id2 !== id) {
            if (e.sz !== q.w + '.' + q.h) {
              e.sz = q.w + '.' + q.h;
              self.fit(b.n);
            }
            e.id2 = id;
            e.style.transform = 'translate(' + F(s.l) + 'px,' + F(s.t) + 'px) rotate(' + F(s.r) + 'deg)';
            e.style.width = F(s.w) + 'px';
            e.style.height = F(s.h) + 'px';
            e.style.zIndex = held ? 61 : 6 + self.rank(12 + j);
            e.classList.toggle('held', !!held);
          }
          e.classList.toggle('on', i === 12 + j);
        });
        // the outline, with the size while it is changing
        if (i >= 0 && this.box(i)) {
          var q = this.box(i),
            c = i < ALL ? cards[i].s : null,
            b = i > 11 ? this.set.box[i - 12] : null,
            sizing = this.op && this.op.type !== 'move',
            tx = sizing && i !== 10 ? Math.round(q.w) + ' × ' + Math.round(q.h) : i < ALL ? D[i].c : '',
            cn = 'pickd on c-' + (i < ALL ? D[i].k : b ? b.k : 'none') + (tx ? '' : ' bare') + (i === 11 ? ' sides' : '') + (this.op ? ' busy' : '');
          if (c) q = { l: c.x.v - c.w.v / 2, t: c.y.v - c.h.v / 2, w: c.w.v, h: c.h.v, r: c.r.v };
          else if (b) q = this.els[b.n].s;
          else if (i === 10) q = { l: HS.x.v - 6, t: HS.y.v, w: (HS.s.v * gauge.px) / 100 + 8, h: HS.s.v * 1.14 };
          else q = { l: q.l - 8, t: q.t - 6, w: q.w + 16, h: q.h + 12 };
          pickd.style.width = F(q.w) + 'px';
          pickd.style.height = F(q.h) + 'px';
          pickd.style.transform = 'translate(' + F(q.l) + 'px,' + F(q.t) + 'px) rotate(' + F(q.r || 0) + 'deg)';
          if (pickd.tx !== tx) pickd.lastChild.textContent = pickd.tx = tx;
          if (pickd.className !== cn) pickd.className = cn;
        } else if (/ on/.test(pickd.className)) pickd.classList.remove('on');
        this.dots(now, live2);
      },
      dots: function (now, on) {
        // the paper: its dots swell under the pointer, and run outward from whatever is put down
        var s = this.ink || (this.ink = { x: 0, y: 0, o: 0 }),
          want = on && P.on && !RM ? 1 : 0,
          gap = V.phone ? 20 : 24,
          R = 120,
          ring = this.ring && now - this.ring.t < 900 && !RM ? this.ring : null;
        if (s.o < 0.02 && want) {
          s.x = P.x;
          s.y = P_y();
        }
        s.x += (P.x - s.x) * 0.24;
        s.y += (P_y() - s.y) * 0.24;
        s.o += (want - s.o) * 0.12;
        var id = [Math.round(s.x), Math.round(s.y), s.o.toFixed(2), root.dataset.theme, V.W, V.H, G.y].join();
        if (grid.at === id && !ring && !grid.busy) return;
        grid.at = id;
        grid.busy = !!ring;
        if (grid.sz !== V.W + 'x' + V.H + DP + root.dataset.theme) {
          grid.sz = V.W + 'x' + V.H + DP + root.dataset.theme;
          grid.style.height = V.H + 'px';
          grid.style.backgroundSize = gap + 'px ' + gap + 'px';
          grid.style.backgroundPosition = (G.x % gap) - gap / 2 + 'px ' + ((G.y % gap) - gap / 2) + 'px';
          grid.width = Math.round(V.W * DP);
          grid.height = Math.round(V.H * DP);
          grid.ink = getComputedStyle(grid).color;
        }
        var x = grid.getContext('2d'),
          dot = function (cx, cy, r) {
            x.beginPath();
            x.arc(cx, cy, r, 0, 7);
            x.fill();
          },
          i,
          j,
          d,
          a;
        x.setTransform(DP, 0, 0, DP, 0, 0);
        x.clearRect(0, 0, V.W, V.H);
        x.fillStyle = grid.ink;
        if (s.o > 0.02)
          for (i = Math.ceil((s.x - R - G.x) / gap); i * gap + G.x < s.x + R; i++)
            for (j = Math.ceil((s.y - R - G.y) / gap); j * gap + G.y < s.y + R; j++) {
              d = Math.hypot(i * gap + G.x - s.x, j * gap + G.y - s.y) / R;
              if (d < 1) dot(i * gap + G.x, j * gap + G.y, 1 + 1.7 * s.o * (1 - d * d) * (1 - d * d));
            }
        if (ring) {
          a = (now - ring.t) / 900;
          var far = ring.r + 260 * (1 - Math.pow(1 - a, 3));
          for (i = Math.ceil((ring.x - far - 60 - G.x) / gap); i * gap + G.x < ring.x + far + 60; i++)
            for (j = Math.ceil((ring.y - far - 60 - G.y) / gap); j * gap + G.y < ring.y + far + 60; j++) {
              d = Math.abs(Math.hypot(i * gap + G.x - ring.x, j * gap + G.y - ring.y) - far) / 46;
              if (d < 1) dot(i * gap + G.x, j * gap + G.y, 1 + 1.9 * (1 - d) * (1 - a));
            }
        }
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
  LAY.dial.picked = LAY.layers.picked;
  ['enter', 'picked', 'keys'].forEach(function (f) {
    LAY.gallery[f] = LAY.layers[f];
  });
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
  // where Work's pictures are, in the menu
  function workR() {
    var r = workR.r;
    if (!r) {
      var q = workA.getBoundingClientRect();
      r = workR.r = { x: q.left + q.width / 2, y: q.top + q.height / 2, w: 34 };
    }
    return r;
  }
  // a project chosen from the panel comes out of its own place there
  function iconT(i) {
    var q = panel ? appB[i].firstChild.getBoundingClientRect() : null,
      r = q ? { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width } : workR(),
      t = T0({ x: r.x, y: r.y + sy, w: r.w, h: r.w, rad: r.w / 2, no: 0, z: 66, att: 0 });
    artIn(t, i, r.w * 0.1, r.w * 0.1, r.w * 0.8, r.w * 0.8);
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
      bot = V.bot,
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
    workR.r = null;
    root.style.setProperty('--dw', dock.offsetWidth + 'px');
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
    var SH = fy + foot.offsetHeight + V.bot + (ph ? 14 : 20),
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
  function putVoice(now) {
    clearTimeout(putVoice.t);
    voice.classList.add('off');
    var f = function () {
      voice.at = '';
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
    var m = gc.measureText(w);
    gauge.px = ls ? m.width + 34 : m.width * 0.98 + 16;
    gauge.fit = Math.min(1, 0.8 / (m.actualBoundingBoxAscent / 100), 0.27 / Math.max(0.01, m.actualBoundingBoxDescent / 100));
    setHello();
    if (!ready || RM)
      for (var k in HS) {
        HS[k].v = HS[k].t;
        HS[k].u = 0;
      }
  }
  function setHello() {
    // the greeting goes where the layout put it, at a size that fits the language it is in
    var s = Math.min(HB.s * gauge.fit, ((HB.max || V.W - (V.phone ? 32 : 80)) / gauge.px) * 100);
    HS.s.t = s;
    HS.y.t = HB.y + (HB.s - s) * 0.78;
    HS.x.t = HB.x;
    HS.ax.t = HB.ax;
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
    if (c.far && now > c.at + 120 && Math.abs(c.s.x.v - T.x) < 24 && Math.abs(c.s.y.v - T.y) < 24) c.far = false; // it has arrived
    if (!RM && cur === 'gallery' && c.i < N && (Math.abs(c.s.nr.v - T.nr) > 4 || c.far)) {
      // a name goes away before it turns, and comes back where it is going
      c.s.no.t = 0;
      if (c.s.no.v < 0.04)
        ['nx', 'ny', 'ns', 'nr', 'nc', 'nk'].forEach(function (k) {
          c.s[k].v = c.s[k].t;
          c.s[k].u = 0;
        });
    }
    if (!RM && now < soften && c.i < N && (Math.abs(c.s.nr.v - T.nr) > 9 || (!LAY[cur].list && Math.abs(c.s.h.v - T.h) > T.h * 0.22))) c.s.no.t = c.s.mo.t = 0;
    if (T.z >= c.z || (T.zn && now > soften - 600)) setZ(c, T.z);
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
          t.sh = 2.4;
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
        if (c.fresh && now >= c.at && now >= hold) {
          c.fresh = false;
          jump(c);
          c.s.o.v = c.s.no.v = 0;
        }
        if (t.lock)
          HARD.forEach(function (k) {
            c.s[k].v = c.s[k].t; // in the hand, it goes exactly where the hand goes
            c.s[k].u = 0;
          });
        // the springs bring a card in, then hand over to the layout's own movement without a step
        var hd = t.hard && !(c.p > 0) && i !== open ? clamp((now - Math.max(c.at, c.back || 0) - 380) / 560, 0, 1) : 0;
        if (hd)
          HARD.forEach(function (k) {
            var q = c.s[k];
            if (hd === 1) {
              q.v = q.t;
              q.u = 0;
            } else q.v += (q.t - q.v) * hd * hd;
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
  function side(x, k) {
    return x === 1 && k === 0 ? '' : ' skewY(' + F(k) + 'deg) scaleX(' + x.toFixed(4) + ')';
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
            (c.rx || ry ? ' perspective(' + F(s.pv.v) + 'px) rotateX(' + F(c.rx) + 'deg) rotateY(' + F(ry) + 'deg)' : '') +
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
    put(
      c,
      'bt',
      c.bg,
      'transform',
      'translate(' +
        F(x - w / 2) +
        'px,' +
        F(y - h / 2) +
        'px)' +
        (s.sq.v === 1 ? '' : ' scaleY(' + s.sq.v.toFixed(4) + ')') +
        side(s.sx.v, s.sk.v) +
        ' rotate(' +
        F(s.r.v) +
        'deg)',
    );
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
      var ups = clamp(s.up.v, 0, 1); // standing up on a sheet that lies back
      put(c, 'ov', c.bg, 'overflow', s.fa.v < 0.03 || ups > 0.02 ? 'visible' : 'hidden');
      put(
        c,
        'art',
        c.art,
        'transform',
        'translate(' +
          F(s.ax.v + px + lag) +
          'px,' +
          F(s.ay.v + py) +
          'px)' +
          (ups > 0.002
            ? ' rotate(' +
              F(-s.r.v * ups) +
              'deg) scaleY(' +
              (1 / (1 + (s.sq.v - 1) * ups)).toFixed(4) +
              ') scaleX(' +
              (1 / (1 + (s.sx.v - 1) * ups)).toFixed(4) +
              ') skewY(' +
              F(-s.sk.v * ups) +
              'deg)'
            : '') +
          ' rotate(' +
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
      'translate(' +
        F(s.nx.v) +
        'px,' +
        F(s.ny.v) +
        'px)' +
        (s.nq.v === 1 ? '' : ' scaleY(' + s.nq.v.toFixed(4) + ')') +
        side(s.nc.v, s.nk.v) +
        ' rotate(' +
        F(s.nr.v) +
        'deg) scale(' +
        (Math.max(1, s.ns.v) / 100).toFixed(4) +
        ')',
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
    if (offT && now > offT) setHov(-1, true);
    P.lx += ((P.on ? P.x / V.W : 0.5) - P.lx) * e7;
    P.ly += ((P.on ? P.cy / V.vh : 0.5) - P.ly) * e7;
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
      var d = drag && drag.card === c.i;
      if (!RM)
        KEYS.forEach(function (q) {
          q === 'fl'
            ? step(c.s.fl, dt, 78, 15.5)
            : q === 'st'
              ? step(c.s.st, dt, 260, 17)
              : q === 'no' && c.s.no.t < 0.5
                ? step(c.s.no, dt, 640, 50)
                : step(c.s[q], dt, d ? 420 : FAST[q] ? 190 : k, d ? 34 : FAST[q] ? 30 : cc);
        });
      render(c, now);
      if (c.i >= N) return;
      var L1 = list ? !piled && now > c.at : (c.p || 0) > 0.5;
      flag('l' + c.i, c.el, 'lst', L1 && open !== c.i);
      flag('h' + c.i, c.el, 'hov', c.i === hov || c.i === open);
      flag('r' + c.i, rows[c.i], 'on', list ? L1 : (c.p || 0) > 0.62);
      flag('ra' + c.i, rows[c.i], 'a', c.i === hov && (list || (c.p || 0) > 0.9));
      flag('d' + c.i, dotE[c.i], 'a', c.i === sel);
    });
    HS.o.t = HB.o === 0 ? 0 : 1;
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
    flag('do', dots, 'on', up && cur === 'cover' && !LAY.cover.wall && sy < V.H * 0.2);
    flag('lh', lh, 'on', sy > V.H * 0.18);
    if (open >= 0) {
      if (fc.fx !== FY.x) focus.style.left = (fc.fx = FY.x) + 'px';
      if (fc.fy !== FY.y) focus.style.top = (fc.fy = FY.y) + 'px';
    }
    if (LAY[cur].after) LAY[cur].after();
    requestAnimationFrame(frame);
  }
  /* ---------- actions ---------- */
  function mood() {
    var dk = root.dataset.theme === 'dark',
      flood = LAY[cur].flood,
      paper = LAY[cur].paper && open < 0 ? (dk ? '#0c0b10' : '#f6f5f9') : '',
      i = open >= 0 ? open : flood || LAY[cur].glow ? sel : hov < N ? hov : -1,
      st = skyE.style,
      b = dk ? '#000' : '#fff';
    if (i < 0) {
      ['--s1', '--s2', '--s3'].forEach(function (p) {
        st.removeProperty(p);
      });
      paper ? root.style.setProperty('--page', paper) : root.style.removeProperty('--page');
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
    else if (flood) root.style.setProperty('--page', m(dk ? 24 : 17));
    else if (cur === 'sentence' && sy < V.H * 0.2) root.style.setProperty('--page', m(dk ? 14 : 10));
    else paper ? root.style.setProperty('--page', paper) : root.style.removeProperty('--page');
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
    if (LAY[cur].flood) mood();
    if (LAY[cur].picked) LAY[cur].picked();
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
    c.back = performance.now();
    soften = c.back + 900;
    clearTimeout(openP.t);
    clearTimeout(choose.t);
    focus.classList.remove('on');
    lock(false);
    body.classList.remove('is-open');
    press();
    mood();
    if (LAY[cur].picked) LAY[cur].picked(true);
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
  function walls() {
    body.classList.toggle('is-wall', cur === 'cover' && !!LAY.cover.wall);
  }
  // which project is open, in the panel
  function press() {
    appB.forEach(function (b, i) {
      i === open ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    });
    backB.tabIndex = open >= 0 ? 0 : -1;
  }
  /* ---------- Work: every project, whenever ---------- */
  var panel = false;
  function show(v, focus) {
    if (panel === v) return;
    panel = v;
    apps.classList.toggle('on', v);
    workB.setAttribute('aria-expanded', v);
    if (v && focus) (appB[open] || appB[0]).focus({ preventScroll: true });
    if (!v && focus) workB.focus({ preventScroll: true });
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
      c.far = true;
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
    if (LAY[cur].again && !first) {
      LAY[cur].again(); // Cover puts its wall up again
      return;
    }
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
    walls();
    if (cur !== 'canvas') stage.style.cursor = '';
    if (api.on) api.on(cur);
    $('h1').hidden = cur === 'original';
    if (open < 0) mood();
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
    show(false);
    var now = performance.now(),
      was = cur;
    if (was === 'original') ogLeave();
    if (was === 'book')
      cards.forEach(function (c) {
        c.fresh = c.i < N && c.i !== sel; // out of sight there, so they appear in place
      });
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
        c.far = true;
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
    P.touch = e.pointerType === 'touch';
  }
  var OUT = '.focus,.lh a,.foot a,.made__x',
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
        if (LAY[cur].grab && (down.i >= 0 || LAY[cur].free) && (mouse || down.hold || (Math.abs(dx) > Math.abs(dy) && !LAY[cur].press))) {
          down.mode = 'play';
          hov = LAY[cur].free && !LAY[cur].keep ? -1 : down.i;
          offT = 0;
          LAY[cur].grab(down.i);
          stage.classList.add('grabbing');
        } else if (mouse && cur === 'deck' && !V.phone && down.i >= 0 && down.i < N) {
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
      return;
    }
    if (mouse && open < 0) {
      setHov(hit());
      var h = hov;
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
    var hold = open < 0 && LAY[cur].press && LAY[cur].press(e);
    down = { x: e.clientX, y: e.clientY, i: open < 0 ? hit() : -1, hold: hold };
  });
  addEventListener('pointerup', function (e) {
    if (!down) return;
    var d = down;
    down = null;
    far = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 9;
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
    if (down && down.mode === 'play') LAY[cur].drop();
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
      if ((open >= 0 || (down && (down.hold || down.mode === 'play'))) && e.cancelable) e.preventDefault();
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
    if (LAY[cur].leave) LAY[cur].leave();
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
    if (sy < V.H * 0.05 && LAY[cur].tap && LAY[cur].tap(touch)) return;
    if (i < 0) return;
    if (prog(0) < 0.05 && i < N && i !== sel && (LAY[cur].steps || (LAY[cur].taps && (touch || V.phone)) || (cur === 'deck' && V.phone))) {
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
    if (i < N && (V.phone || LAY[cur].sticky || LAY[cur].steps)) pick(i);
    var rowY = LAY[cur].list ? -1 : i < N ? Q.ly + i * Q.rh : -1;
    if (rowY >= 0 && (prog(i) > 0.5 || (cur === 'sentence' && a.classList.contains('card')))) {
      if (rowY < sy + 20 || rowY + Q.rh > sy + V.vh - 110) scrollTo({ top: rowY - V.vh / 2 });
    }
    if (LAY[cur].nudge) LAY[cur].nudge(i);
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
  workB.addEventListener('click', function (e) {
    show(!panel, e.detail === 0);
  });
  apps.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var i = +b.dataset.i;
    if (e.detail === 0) {
      kb = true;
      workB.focus({ preventScroll: true });
    }
    open >= 0 ? choose(i) : openP(i);
    show(false);
  });
  // it stays until a project is chosen, someone presses elsewhere or tabs past it, or Escape
  addEventListener(
    'pointerdown',
    function (e) {
      if (panel && !apps.contains(e.target) && !workB.contains(e.target)) show(false);
    },
    true,
  );
  [apps, workB].forEach(function (n) {
    n.addEventListener('focusout', function (e) {
      var t = e.relatedTarget;
      if (t && !apps.contains(t) && t !== workB) show(false);
    });
  });
  backB.addEventListener('click', closeP);
  addEventListener('keydown', function (e) {
    var k = e.key;
    if (e.target.isContentEditable) {
      if (k === 'Escape') e.target.blur();
      return;
    }
    if (open < 0 && sy < V.H * 0.05 && LAY[cur].key && LAY[cur].key(e)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (open >= 0 && (/^(Page|Home|End|ArrowUp|ArrowDown)/.test(k) || (k === ' ' && !e.target.closest('a,button')))) e.preventDefault();
    var d =
      k === 'ArrowRight' || (k === 'ArrowDown' && LAY[cur].list && open < 0) ? 1 : k === 'ArrowLeft' || (k === 'ArrowUp' && LAY[cur].list && open < 0) ? -1 : 0;
    if (panel && (d || k === 'ArrowDown' || k === 'ArrowUp' || k === 'Escape')) {
      e.preventDefault();
      if (k === 'Escape') show(false, true);
      else appB[(appB.indexOf(document.activeElement) + (d || (k === 'ArrowDown' ? 2 : -2)) + N) % N].focus();
    } else if (k === 'Escape') {
      kb = true;
      closeP();
    } else if (d && cur !== 'original') {
      e.preventDefault();
      if (open >= 0) choose((open + d + N) % N);
      else if (LAY[cur].keys && sy < V.H * 0.05) {
        kb = true;
        LAY[cur].keys(d);
      } else {
        var f = document.activeElement,
          i = f && f.dataset && f.dataset.i != null ? +f.dataset.i : d > 0 ? -1 : N;
        kb = true;
        focEl((i + d + N) % N).focus({ preventScroll: true });
      }
    }
  });
  var hlE = $('.hl', dock);
  function hiDock(t) {
    var w = t || workB;
    hlE.style.opacity = 1;
    hlE.style.width = w.offsetWidth + 'px';
    hlE.style.transform = 'translateX(' + w.offsetLeft + 'px)';
  }
  $$('.t', dock).forEach(function (a) {
    a.addEventListener('pointerenter', function () {
      hiDock(a);
    });
  });
  dock.addEventListener('pointerleave', function () {
    hiDock();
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
      tab();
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
    if ('auto' in LAY[cur]) LAY[cur].auto = !RM;
    walls();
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
