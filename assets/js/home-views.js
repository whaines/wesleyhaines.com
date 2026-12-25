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
    spotify: 'assets/img/spotify-home-769056-card.webp', // the same two phones, without the empty space around them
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
      c: 'Music',
      r: 'Lead Designer',
      l: NY,
      q: 'How might we leverage machine learning and personalization to discover new listening habits?',
    },
    {
      k: 'nike',
      v: 'run',
      n: 'Nike',
      c: 'Sports',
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

  /* ---------- the deck: ace to eight, and a suit for each project ---------- */
  var RANK = ['A', '2', '3', '4', '5', '6', '7', '8'],
    SUIT = 'shchsdcd', // spades, hearts, clubs, diamonds: hearts for the two people like things on, diamonds for the bank
    PIP = {
      s: 'M12 1.500C9.400 6.200 2.500 9.700 2.500 15.100a4.700 4.700 0 0 0 8.300 3c-.2 2-.9 3.400-2.300 4.400h7c-1.400-1-2.100-2.400-2.300-4.400a4.700 4.700 0 0 0 8.300-3C21.500 9.700 14.600 6.200 12 1.500z',
      h: 'M12 22.300C7.600 17.200 2 13.700 2 8.400A5.300 5.300 0 0 1 7.300 3c2.100 0 3.800 1.200 4.700 3.100C12.900 4.200 14.600 3 16.700 3A5.300 5.300 0 0 1 22 8.400c0 5.300-5.600 8.800-10 13.900z',
      c: 'M12 1.500a4.700 4.700 0 0 0-3.800 7.500 4.700 4.700 0 1 0 2.600 8.200c-.2 2.400-.9 4-2.300 5.300h7c-1.400-1.300-2.100-2.900-2.300-5.300A4.700 4.700 0 1 0 15.800 9 4.700 4.700 0 0 0 12 1.500z',
      d: 'M12 .8c2.200 4.200 4.900 7.900 8.300 11.200-3.400 3.300-6.100 7-8.300 11.200C9.800 19 7.100 15.300 3.700 12 7.100 8.700 9.800 5 12 .8z',
    },
    pip = function (i) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + PIP[SUIT[i]] + '"/></svg>';
    };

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
      bg.appendChild(el('span', 'suit', pip(i)));
      ['pi', 'pi pi--b'].forEach(function (k) {
        bg.appendChild(el('span', k, '<b class="sf">' + RANK[i] + '</b>' + pip(i)));
      });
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
      'inquiry">Start an inquiry<svg width="15" height="12" viewBox="0 0 15 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h12.5M9 1.5 13.5 6 9 10.5"/></svg></a>',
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
  var orb = el('div', 'orb', '<i></i>'), // the sunburst that Orbit turns on
    orbS = [], // the shadow under each work on it
    orbN = D.slice(0, N).map(function (d) {
      var s = el('div', 'orb__s');
      s.last = {};
      orbS.push(s);
      return el('div', 'orb__n sf c-' + d.k, '<span>' + d.n + '</span>'); // and its name, across the page
    }),
    grid = el('canvas', 'grid'), // the dotted paper under Canvas
    ARROW = 'M2.4 2.2l16.4 7.1c1.2.5 1.1 2.2-.1 2.6l-6.6 2.1-3.3 6.2c-.6 1.1-2.2.9-2.5-.3L.9 3.6C.7 2.6 1.5 1.8 2.4 2.2z', // the pointer that Canvas has instead of the site's round one
    pickd = el('div', 'pickd', '<i></i><i></i><i></i><i></i><b></b>'), // the outline round what you point at
    ruleV = el('div', 'rule'), // and the lines that show when things line up
    ruleH = el('div', 'rule'),
    mate = el('div', 'mate', '<svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="' + ARROW + '"/></svg><b>You</b>'),
    ghost = el('div', 'ghost sf', '<span>Your idea here</span>'), // the place on Canvas left open for someone else's box
    cov = el('div', 'cov', '<i class="cov__f"></i><i class="cov__lead"></i><p class="cov__q"></p><p class="cov__m"></p>'), // the lines about the chosen project
    covF = $('.cov__f', cov),
    covQ = $('.cov__q', cov),
    covM = $('.cov__m', cov),
    // One word: the line from the sentence with its last word on a reel, and what that word was for
    wordE = el(
      'div',
      'word',
      '<p class="word__line sf">' +
        ['I', 'design', 'how', 'people']
          .map(function (w, i) {
            return '<span style="--d:' + i + '">' + w + '</span>';
          })
          .join(' ') +
        '</p><div class="word__win"><div class="word__in">' +
        D.slice(0, N)
          .map(function (d) {
            return '<span class="verb sf c-' + d.k + '"><span>' + d.v + '.</span></span>';
          })
          .join('') +
        '</div></div><div class="word__cap"><b class="sf"><span></span></b><p></p></div><div class="word__row">' +
        D.slice(0, N)
          .map(function (d) {
            return '<span class="c-' + d.k + '"><i></i><b class="sf">' + d.v + '</b><em>' + d.n + '</em></span>';
          })
          .join('') +
        '</div>',
    ),
    wordL = $('.word__line', wordE),
    wordW = $('.word__win', wordE),
    wordV = $$('.verb', wordE),
    wordC = $('.word__cap', wordE),
    wordR = $('.word__row', wordE), // all eight words in a row, each with its project
    wordT = $$('.word__row > span', wordE),
    // Part: the names again, letter by letter, so that they can come apart
    partE = el(
      'div',
      'part',
      D.slice(0, N)
        .map(function (d) {
          return (
            '<div class="part__n sf c-' +
            d.k +
            '">' +
            d.n
              .split('')
              .map(function (l) {
                return '<span>' + (l === ' ' ? '&nbsp;' : l) + '</span>';
              })
              .join('') +
            '</div>'
          );
        })
        .join(''),
    ),
    partN = $$('.part__n', partE).map(function (e) {
      return { last: {}, e: e, l: $$('span', e) };
    });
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
  mate.last = {};
  var hands = []; // the cursors that draw Canvas when it opens, one for each box
  [orb, grid, ghost, pickd, ruleV, ruleH, mate, cov, wordE, partE].concat(orbS, orbN).forEach(function (e) {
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
  var MOUSE = matchMedia('(hover: hover) and (pointer: fine)').matches;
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
    t.aw = Math.min(w, h * ratio[i]) * (i === 3 && t.fa ? 1.1 : 1); // on a card, Spotify's two crossed phones fill less of it than the rest do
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
  function away(now) {
    return !P.on || now - (P.mt || 0) > 5000; // a pointer left lying on something is not pointing at it
  }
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

  /* Three of the layouts are two scenes of one. A word grows out of the sentence until it fills the page; a hand of cards is dealt out
     into a mosaic; the project at the front of the ring becomes a cover. Choosing a project brings it forward into the second scene,
     and choosing it again opens it. The sentence has an opening as well: Part, whose names turn into its words. */
  var THEN = { sentence: 'word', deck: 'mosaic', orbit: 'cover' },
    BACK = { word: 'sentence', mosaic: 'deck', cover: 'orbit' },
    due = null, // the scene that comes next, from the next frame on
    chose = -1, // the project chosen in the first scene, if one was
    kept = -1, // the name that stays in sight from one scene to the other
    deep = false; // whether the browser's Back button would fold the word away again
  // is anyone doing anything? then the scenes wait
  function busy(now) {
    return (hov >= 0 && !away(now)) || down || drag || open >= 0 || kb || panel || sy > 4 || piled;
  }
  function next(a, b) {
    return THEN[a] === b || BACK[a] === b || (a === 'part' && b === 'sentence') || (a === 'sentence' && b === 'part');
  }
  function flow(n, i, told) {
    if (n === cur || piled || open >= 0) return;
    if (i >= 0) sel = i;
    chose = i >= 0 ? i : -1;
    setLayout(n);
    if (told && n === 'word') deep = note('push');
  }
  function fold() {
    if (cur === 'part') LAY.part.onward(); // the one place that leads on: to the sentence, which is Home
    if (!BACK[cur] || open >= 0) return;
    if (deep) {
      history.back();
      setTimeout(function () {
        if (deep) unfold();
      }, 120);
    } else unfold();
  }
  function unfold() {
    var f = kb && stage.contains(document.activeElement);
    deep = false;
    if (BACK[cur]) flow(BACK[cur]);
    if (f) focEl(sel).focus({ preventScroll: true });
  }
  /* A name turns into its word. The work that stands open in the name leads, and takes its place in the sentence; the letters before it
     fade, and the ones behind it become the word, never out of step with it. Or the other way round. `q` is how far along one is, from
     the name at 0 to the word at 1. */
  var ride = null,
    RIDE = 940,
    STEP = 56;
  function rideAt(i, now) {
    var q = 1 - Math.pow(1 - ease2(clamp((now - ride.t - ride.at[i].n1 * STEP) / RIDE, 0, 1)), 1.7);
    return ride.back ? 1 - q : q;
  }
  function rideOn(slots, back) {
    if (RM) return;
    var A = LAY.part.apart;
    sent.classList.add('ride');
    partE.classList.add('ride');
    ride = { back: back, t: performance.now(), at: [] };
    ride.end = ride.t + (N - 1) * STEP + RIDE;
    partN.forEach(function (n, i) {
      var w = $('a', words[i]),
        a = A[i],
        s = slots[i],
        q,
        k;
      n.e.style.cssText = a.css;
      n.e.classList.add('on');
      n.l.forEach(function (l) {
        l.style.transform = '';
      });
      w.style.transform = 'none';
      q = w.getBoundingClientRect();
      w = ink(w);
      k = ink(n.l[0]);
      ride.at[i] = {
        n1: a.one || (i !== 3 && i !== 4) ? i : 7 - i, // side by side, Nike makes room for Spotify
        a: a,
        slot: s,
        n: { y: k.top - a.y, h: k.height, d: (a.y + a.oy * (1 - a.k) + a.k * (k.top - a.y) - a.chip.y) / (k.height * a.k) }, // the line the letters stand on, seen from the work
        w: { x: q.left, y: q.top, lx: w.left - q.left, ty: w.top - q.top, h: w.height, d: (w.top - s.y) / w.height, gap: (w.left - s.x - s.w / 2) / w.height },
      };
    });
    rideStep(ride.t);
  }
  // the work, on its way: across a little before it goes down, so that it is clear of the line it is leaving
  function rideWork(i, q) {
    var c = ride.at[i].a.chip,
      s = ride.at[i].slot;
    return { x: c.x + (s.x - c.x) * q, y: c.y + (s.y - c.y) * Math.pow(q, 1.8), w: c.w * Math.pow(s.w / c.w, q), h: c.h * Math.pow(s.h / c.h, q) };
  }
  function rideStep(now) {
    partN.forEach(function (n, i) {
      var r = ride.at[i],
        a = r.a,
        w = r.w,
        q = rideAt(i, now),
        c = rideWork(i, q),
        h0 = r.n.h * a.k,
        h = h0 * Math.pow(w.h / h0, q),
        y = c.y + (r.n.d + (w.d - r.n.d) * q) * h,
        k = h / r.n.h,
        g = (c.w / k + a.air) / 2,
        lead = F(1 - ease2(clamp((q - 0.03) / 0.27, 0, 1))),
        e = $('a', words[i]).style;
      n.e.style.transform = 'translate(' + F(c.x - a.x - k * a.at) + 'px,' + F(y - a.y - k * r.n.y) + 'px) scale(' + k.toFixed(4) + ')';
      n.e.style.opacity = F(1 - ease2(clamp((q - 0.24) / 0.3, 0, 1)));
      n.l.forEach(function (l, j) {
        l.style.transform = 'translate(' + F(j < a.cut ? -g : g) + 'px,0)';
        l.style.opacity = j < a.cut ? lead : '';
      });
      k = h / w.h;
      e.transform = 'translate(' + F(c.x + c.w / 2 + w.gap * h - w.x - k * w.lx) + 'px,' + F(y - w.y - k * w.ty) + 'px) scale(' + k.toFixed(4) + ')';
      e.opacity = F(ease2(clamp((q - 0.3) / 0.32, 0, 1)));
    });
    if (now >= ride.end) rideOff();
  }
  function rideCard(t, i, now) {
    var q = rideAt(i, now),
      c = rideWork(i, q);
    t.x = c.x;
    t.y = c.y;
    t.w = c.w;
    t.h = c.h;
    t.rad = Math.min(RD, t.h * 0.2);
    t.r = t.ar = t.tilt = t.bob = t.no = 0;
    t.fa = t.o = t.att = 1;
    t.z = q < 0.94 ? 12 : 2;
    t.jam = true;
    return artIn(t, i, t.w * 0.06, t.h * 0.07, t.w * 0.88, t.h * 0.86);
  }
  function rideOff() {
    if (!ride) return;
    ride = null;
    partN.forEach(function (n, i) {
      n.last = {};
      n.e.style.opacity = $('a', words[i]).style.cssText = '';
      n.l.forEach(function (l) {
        l.style.opacity = '';
      });
      LAY.part.sit(i);
    });
    sent.classList.remove('ride');
    partE.classList.remove('ride');
  }
  // where a word's letters are on the page, whatever they are set in
  function ink(e) {
    var r = document.createRange();
    r.selectNodeContents(e);
    return r.getBoundingClientRect();
  }
  // letters travel to another place, or from one, changing size on the way
  function glide(e, a, back, ms) {
    var b = ink(e),
      q = e.getBoundingClientRect(),
      k = a.height / b.height,
      t = 'translate(' + F(a.left - q.left - k * (b.left - q.left)) + 'px,' + F(a.top - q.top - k * (b.top - q.top)) + 'px) scale(' + k.toFixed(4) + ')';
    e.style.transformOrigin = '0 0';
    return e.animate(back ? [{ transform: 'none' }, { transform: t }] : [{ transform: t }, { transform: 'none' }], {
      duration: ms || 980,
      easing: 'cubic-bezier(.5,0,.1,1)',
      fill: 'both',
    });
  }

  var LAY = {
    /* Sheets of color standing in a row, seen a little from the left, with a name up the edge of each. The open one has room in front of
       it for its work to step into. */
    gallery: {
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
        if (busy(now) || hov >= 0) this.t = now;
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
      keys: function (d) {
        pick((sel + d + N) % N);
        cards[sel].el.focus({ preventScroll: true });
      },
    },

    /* A hand of playing cards: each is as tall as a real one for its width, with its number and suit in opposite corners. On a phone, one
       is on the table and the rest are in the hand below it. Left alone, the cards are dealt out into the mosaic. */
    deck: {
      gather: true,
      q: true,
      enter: function () {
        this.t = performance.now() + 1900; // once they are dealt
      },
      geo: function () {
        var W = V.W,
          H = V.H,
          ph = V.phone,
          wide = V.wide,
          low = H - V.bot - (ph ? 4 : 2), // where the menu begins
          y0 = ph ? V.top + (bare ? 0 : 50) : V.ctr,
          hs = ph ? clamp(H * 0.078, 46, 70) : Math.min(W * (wide ? 0.13 : 0.17), H * (wide ? 0.2 : 0.13), 250),
          vw = ph ? W - 44 : Math.min(560, W - 80),
          vy = y0 + hs * (ph ? 1.02 : 1.07) + (ph ? 6 : 10),
          vb = vy + voiceH(vw),
          room;
        HB = { x: W / 2, y: y0, s: hs, ax: 0.5, max: ph ? W - 32 : W - 2 * (V.m + (W < 1080 ? 170 : 272)) };
        VB = { x: (W - vw) / 2, y: vy, w: vw, a: 'center' };
        G = {};
        if (ph) {
          room = low - vb - 14;
          G.sw = clamp(Math.min(W * 0.31, (room * 0.34) / 1.4), 64, 190); // a card in the hand
          G.sh = G.sw * 1.4;
          G.ch = Math.min(room - G.sh - 34, W * 0.74 * 1.4);
          G.cw = G.ch / 1.4;
          G.top = vb + 14 + Math.max(0, room - G.ch - G.sh - 34) * 0.4;
          G.hy = low - G.sh / 2 - 12;
          G.sp = (W - 20 - G.sw * 1.12) / (N - 2);
          G.R = W * 2.1;
        } else if (wide) {
          room = low - vb;
          G.cw = Math.min(W * 0.205, (room - clamp(H * 0.045, 18, 54)) / 1.4);
          G.R = W * 2.3;
        } else {
          room = (low - vb) / 2;
          G.cw = Math.min(W * 0.3, (room - 26) / 1.4);
          G.R = W * 2.6;
        }
        this.free = ph;
        this.grab = ph ? this.take : null;
        this.held = null;
        if (ph) return;
        G.ch = G.cw * 1.4;
        G.n = wide ? N : N / 2;
        G.sp = Math.min(G.cw * 0.86, (W - G.cw - G.ch * (wide ? 0.17 : 0.12) - 24) / (G.n - 1));
        G.top = vb + (room - G.ch) * (wide ? 0.72 : 0.6);
        G.rh = room;
        G.lift = Math.min(G.ch * 0.1, G.top - vb - 6);
      },
      // What is printed on a card. `vs` is how much of it shows: a covered card keeps its picture and name in the part that can be seen.
      face: function (t, i, vs, on) {
        var w = t.w,
          h = t.h,
          all = vs >= w,
          ns = all ? Math.min(w * (on ? 0.19 : 0.15), (w * 0.62) / NW[i]) : Math.min(w * 0.13, (vs - w * 0.13) / maxNW()),
          aw = all ? w * (on ? 0.76 : 0.7) : vs * 0.86;
        t.rad = w * 0.055;
        artIn(t, i, all ? (w - aw) * 0.52 : vs * 0.08, h * (all ? 0.215 : 0.27), aw, h * (all ? 0.52 : 0.46));
        nameAt(t, all ? midX(i, w, ns) : w * 0.062, h * (on ? 0.83 : 0.86) - ns * (all ? 0.62 : 1.1), ns);
        if (all) midMeta(t, i);
        t.mdy = ns * 1.12 + 1;
        t.mo = on && w > 180 ? 1 : 0;
        t.go = on && V.phone && w > 180 ? 1 : 0;
        return t;
      },
      // One fan. The span never changes: when a card is lifted its neighbours close up, so the end cards stay on screen.
      fan: function (ids, top, out, z0) {
        var n = ids.length,
          cx = V.W / 2,
          sp = G.sp,
          cw = G.cw,
          h = ids.indexOf(hov),
          lift = h >= 0,
          cwh = cw * 1.12,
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
          self = this;
        ids.forEach(function (i, j) {
          var is = lift && j === h,
            w = is ? cwh : cw,
            x = X + w / 2,
            a = Math.asin(clamp((x - cx) / G.R, -1, 1)),
            strip = j === n - 1 ? w : is ? shown : rest,
            t = T0({ x: x, y: top + G.ch / 2 + G.R * (1 - Math.cos(a)), w: w, h: w * 1.4, r: a / rad + sway, z: z0 + j, sh: 1, bob: 3.5, tilt: is ? 1 : 0 });
          if (is) {
            t.y = top - G.lift + t.h / 2;
            t.r *= 0.12;
            t.z = z0 + (V.wide || z0 > 5 ? 20 : n);
            t.sh = 1.9;
            t.bob = 0;
          }
          out[i] = self.face(t, i, is || j === n - 1 ? w : strip - G.ch * (sp / G.R) * 0.5, is);
          X += strip;
        });
      },
      place: function (now) {
        var W = V.W,
          out = [];
        if (busy(now)) this.t = Math.max(this.t || 0, now);
        else if (!RM && now - this.t > 3400) due = 'mosaic';
        if (V.phone) {
          var dx = this.held && !RM ? P.x - this.held.x : 0,
            j = 0;
          for (var i = 0; i < N; i++) {
            var on = i === sel,
              x = W / 2 + (j - (N - 2) / 2) * G.sp,
              a = Math.asin(clamp((x - W / 2) / G.R, -1, 1)),
              t = on
                ? T0({ x: W / 2 + dx * 0.6, y: G.top + G.ch / 2, w: G.cw, h: G.ch, r: dx * 0.03, z: 30, sh: 1.2, bob: 2 })
                : T0({ x: x, y: G.hy + G.R * (1 - Math.cos(a)), w: G.sw, h: G.sh, r: a / rad, z: 1 + i, sh: 0.7 });
            if (on) this.face(t, i, G.cw, true);
            else {
              this.face(t, i, j === N - 2 ? G.sw : G.sp, false);
              t.no = 0;
              if (j < N - 2) artIn(t, i, G.sp * 0.1, G.sh * 0.46, G.sp * 0.84, G.sh * 0.4);
              else artIn(t, i, G.sw * 0.14, G.sh * 0.26, G.sw * 0.72, G.sh * 0.5);
              j++;
            }
            out.push(t);
          }
          return out;
        }
        if (V.wide) this.fan([0, 1, 2, 3, 4, 5, 6, 7], G.top, out, 1);
        else {
          this.fan([0, 1, 2, 3], G.top, out, 1);
          this.fan([4, 5, 6, 7], G.top + G.rh, out, 10);
        }
        return out;
      },
      tap: function () {
        var i = V.phone ? -1 : hit();
        if (i < 0 || i >= N) return false;
        flow('mosaic', i);
        return true;
      },
      // on a phone, the card on the table can be flicked away for the next one
      take: function () {
        this.held = { x: P.x };
      },
      pull: function () {},
      drop: function () {
        var d = P.x - this.held.x;
        this.held = null;
        if (Math.abs(d) > 36) pick((sel + (d < 0 ? 1 : -1) + N) % N);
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
          if (ride) rideCard(t, i, performance.now());
          out.push(t);
        }
        return out;
      },
      leave: function () {
        this.were = G.slots;
      },
      // back into the names it came from
      left: function (n, cut) {
        if (n === 'part' && !cut) LAY.part.from(this.were);
      },
      word: function (x, y) {
        for (var i = 0; i < N; i++) {
          var r = G.words[i];
          if (x >= r.x - 6 && x <= r.x + r.w + 6 && y >= r.y && y <= r.y + r.h) return i;
        }
        return -1;
      },
      // the word itself grows; the card beside it opens the project
      tap: function () {
        var i = this.word(P.x, P_y());
        if (i >= 0) flow('word', i, true);
        return i >= 0;
      },
      flow: function (i) {
        return i === sel ? 0 : 380; // the pictures come back once the word is nearly home
      },
      hit: function (x, y) {
        if (hov >= 0 && !V.phone && G.spot[hov]) {
          var b = G.spot[hov],
            c = cards[hov].s;
          if (Math.abs(x - b.x) < G.pw / 2 + 4 && Math.abs(y - b.y) < G.ph / 2 + 4 && Math.abs(c.x.v - b.x) < G.pw * 0.5) return hov;
        }
        return this.word(x, y);
      },
    },

    /* Panes of uneven size that fill the page between them, like a window. Point at one and the leading moves: its column widens, its row
       deepens, and every other pane gives a little. The hand is dealt into it from the top card down, and a card chosen there has the
       wide pane here. */
    mosaic: {
      q: true,
      all: true,
      on: -1, // the pane that is wide while nobody points at one
      enter: function (was) {
        this.on = was === 'deck' ? chose : -1;
        this.px = P.x;
        this.py = P.cy;
        say(-1);
      },
      leave: function () {
        this.on = -1;
        say(-1);
      },
      // from the top of the hand down, but the chosen card first, and on a phone the one on the table
      flow: function (i) {
        var top = this.on >= 0 ? this.on : V.phone ? sel : N - 1;
        return i === top ? 0 : i < N ? (N - 1 - i + (i < top ? 0 : 1)) * DEAL : N * DEAL + 60 + (i - N) * 70;
      },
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
      // the pane being pointed at, or the chosen one until the pointer goes somewhere
      wide: function () {
        if (this.on >= 0 && hov >= 0 && (kb || Math.hypot(P.x - this.px, P.cy - this.py) > 24)) this.on = -1;
        return this.on >= 0 ? this.on : hov;
      },
      split: function (n, x, y, w, h, out) {
        var kids = n.cols || n.rows,
          self = this,
          g = G.g,
          is = V.phone ? -1 : this.wide(),
          has = function (k) {
            return is >= 0 && (k.i === is || (k.cols || k.rows || []).some(has));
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
            on = i === this.wide(),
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

    /* The works stand on a turntable, the site's own sunburst laid flat, and whichever comes to the front has its name across the page and
       its color in the light. It lingers there, then glides on to the next, in order, round and round; a hand can take it anywhere, and
       pointing at any work names it. */
    orbit: {
      q: true,
      free: true,
      flood: true,
      a: 0,
      v: 0,
      lead: -1,
      kbt: 0,
      geo: function () {
        var W = V.W,
          H = V.H,
          ph = V.phone,
          tall = !V.wide, // room above, but not beside
          low = beside(),
          top = ph ? V.top + 60 : V.top - 2,
          foot = low - (ph ? 10 : V.wide ? 18 : 12), // where the one in front stands
          room = foot - top,
          big = Math.min(room * (tall ? 0.3 : 0.44), W * 0.32); // the tallest a name may be
        G = { low: low, foot: foot, fs: [], nx: [], nw: [], yb: top + big * 0.77 };
        gc.font = 'italic 100px "Instrument Serif", ui-serif, Georgia, serif';
        if ('letterSpacing' in gc) gc.letterSpacing = '-4px';
        for (var i = 0; i < N; i++) {
          var b = gc.measureText(D[i].n),
            l = b.actualBoundingBoxLeft / 100,
            w = l + b.actualBoundingBoxRight / 100;
          G.fs[i] = Math.min(big, ((W - 2 * V.m) * (ph ? 0.95 : 0.92)) / w);
          G.nw[i] = w * G.fs[i];
          G.nx[i] = W / 2 - G.nw[i] / 2 + l * G.fs[i];
          orbN[i].style.cssText += ';font-size:' + F(G.fs[i]) + 'px;left:' + F(G.nx[i]) + 'px;top:' + F(G.yb - G.fs[i] * 0.86) + 'px';
          orbN[i].last = {};
        }
        G.h = Math.min((foot - G.yb) * (tall ? 0.74 : 1.02), W * (tall ? 0.66 : 0.34));
        G.w = G.h * (tall ? 1.2 : 1.34);
        G.Rx = Math.min(W / 2 - G.w * (tall ? 0.18 : 0.27) - (ph ? 4 : V.m), H * 0.95);
        var back = tall ? G.yb + (foot - G.yb) * 0.2 : G.yb - big * 0.05; // and the one at the back
        G.Ry = (foot - back) / 2;
        G.cy = (foot + back) / 2;
        var s = G.Rx * (tall ? 2.7 : 2.5);
        orb.style.cssText = 'width:' + F(s) + 'px;height:' + F(s) + 'px;left:' + F(W / 2 - s / 2) + 'px;top:' + F(G.cy - s / 2) + 'px;--sq:' + F(G.Ry / G.Rx);
      },
      SPEED: 0.27, // it never stops: once round in 23 seconds
      dir: 1,
      flow: function (i) {
        return ((i - sel + N) % N) * 55; // out of Work, one after another
      },
      enter: function (was) {
        var on = was === 'cover';
        this.v = RM ? 0 : on ? this.SPEED * this.dir : 2.9;
        this.a = (sel / N) * 2 * Math.PI - (RM || on ? 0 : 1.5);
        this.to = null;
        this.held = null;
        this.lead = on ? sel : -1;
        this.quick = RM || on ? 0 : 1;
        this.was = open;
        this.born = performance.now();
        this.idle = this.born + (on ? 0 : 1600);
        this.t = 0;
        this.name = on && !RM ? { i: sel, r: ink(cards[sel].nm.firstChild) } : null;
        if (on) orb.className = 'orb c-' + D[sel].k;
        orbN.forEach(function (e, i) {
          e.o = on && i === sel ? 1 : 0;
          e.x = null;
        });
        if (this.name) cards[sel].s.no.v = 0;
      },
      leave: function (n) {
        var i = this.lead,
          self = this;
        this.to = null;
        if (n !== 'cover') return;
        // each of them goes on round until it leaves
        LAY.cover.ring = cards.slice(0, N).map(function (c) {
          var d = self.off(c.i);
          return { T: c.T, x: -Math.cos(d) * G.Rx * self.v, y: -Math.sin(d) * G.Ry * self.v };
        });
        if (i === sel && orbN[i].o > 0.3) {
          // the name across the page is the cover's name
          var b = ink(orbN[i].firstChild),
            c = cards[i],
            r = ink(c.nm.firstChild),
            k = b.height / r.height;
          c.s.ns.v *= k;
          c.s.nx.v = b.left;
          c.s.ny.v = b.top - (r.top - c.s.ny.v) * k;
          c.s.nr.v = 0;
          c.s.no.v = orbN[i].o;
          c.s.nx.u = c.s.ny.u = c.s.ns.u = 0;
          kept = i;
        }
      },
      // how far project i is from the front, either way
      off: function (i) {
        var d = this.a - (i / N) * 2 * Math.PI;
        return d - Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
      },
      place: function (now) {
        var dt = clamp((now - (this.t || now)) / 1000, 0, 0.034),
          out = [],
          step = Math.PI / N,
          i,
          d;
        this.t = now;
        if (kb) this.kbt = now;
        else if (this.to != null && open < 0 && now - this.kbt > 1600) this.free(); // and on again once the keys are put down
        if (this.to != null) {
          // brought to the front; while the keyboard is on it, it sways there
          d = this.to + (RM ? 0 : Math.sin(now / 1500) * 0.07) - this.a;
          d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
          this.a += d * (RM ? 1 : 1 - Math.exp(-dt * 7));
          this.v = 0;
          if (!kb && Math.abs(d) < 0.12) this.free();
        } else if (!this.held && !piled && open < 0) {
          if (RM) this.a = Math.round(this.a / (2 * step)) * 2 * step;
          else {
            // always turning, a little slower under the pointer; thrown, it comes back to its own pace
            var pace = this.dir * this.SPEED * (hov >= 0 && !away(now) ? 0.4 : 1);
            this.v += (pace - this.v) * (1 - Math.exp(-dt * (Math.abs(this.v) > 0.7 ? 1.7 : 2.6)));
            this.a += this.v * dt;
            if (P.on && !P.touch && !kb && !down && !away(now) && now - (this.look || 0) > 90 && sy < 4) {
              this.look = now;
              setHov(hit()); // the ring moved, not the pointer
            }
          }
        }
        if (busy(now)) this.idle = Math.max(this.idle || 0, now);
        else if (!RM && now - this.idle > 9000 && Math.abs(this.off(this.lead)) < step * 0.3) due = 'cover'; // the one in front comes forward
        this.quick += ((Math.abs(this.v) > 1.7 && !this.held ? 1 : 0) - this.quick) * (RM ? 1 : 1 - Math.exp(-dt * 9)); // names wait while it spins
        var lift = RM || V.phone ? 1 : 0.94 + P.ly * 0.12,
          front = 0;
        for (i = 0; i < N; i++) {
          d = this.off(i);
          if (Math.abs(d) < Math.abs(this.off(front))) front = i;
          var z = (Math.cos(d) + 1) / 2,
            k = (0.25 + 0.75 * Math.pow(z, V.wide ? 4 : 6)) * (1 + 0.07 * near(i, dt)),
            w = G.w * k,
            h = G.h * k,
            aw = Math.min(w, h * ratio[i]),
            ah = aw / ratio[i],
            y = G.cy + Math.cos(d) * G.Ry * lift + (1 - lift) * G.Ry,
            t = T0({
              x: V.W / 2 - Math.sin(d) * G.Rx,
              y: y - ah / 2,
              w: aw,
              h: ah,
              fa: 0,
              rad: 12,
              fl: -Math.sin(d) * 26,
              o: Math.max(0.36 + 0.64 * clamp(z * 1.7 - 0.35, 0, 1), near(i, 0)),
              z: z > 0.42 ? 30 + Math.round(z * 20) : 1 + Math.round(z * 10),
              tilt: 0.5,
              att: 0,
              no: 0,
              nx: G.nx[i],
              ny: G.yb - G.fs[i],
              ns: G.fs[i],
              hard: true,
              now: true,
            });
          artIn(t, i, 0, 0, aw, ah);
          if (now - this.born < 500 && cards[i].T)
            ['nx', 'ny', 'ns', 'nr'].forEach(function (q) {
              t[q] = cards[i].s[q].v; // the names it came with fade where they are
            });
          out.push(t);
          // what it stands on is a little darker for it
          var s = orbS[i];
          put(
            s,
            't',
            s,
            'transform',
            'translate3d(' + F(t.x - 100) + 'px,' + F(y - 20 - ah * 0.015) + 'px,0) scale(' + F((aw * 1.16) / 200) + ',' + F((aw * 0.2) / 40) + ')',
          );
          put(s, 'o', s, 'opacity', F(clamp(z * 1.3 - 0.1, 0.12, 1) * (cards[i].s.o.v > 0.3 ? 1 : 0)));
          put(s, 'z', s, 'zIndex', z > 0.42 ? 29 : 1);
        }
        // whose name it is: the work you point at, or else the one in front
        var lead = hov >= 0 && hov < N && !this.held ? hov : front,
          loud = -1;
        for (i = 0; i < N; i++) if (orbN[i].o > 0.1 && i !== lead) loud = i;
        for (i = 0; i < N; i++) {
          var e = orbN[i];
          d = this.off(i);
          var own = hov === i && !this.held,
            far = Math.abs(d) / step,
            want = i !== lead || open >= 0 || piled ? 0 : own ? 1 : RM ? 1 : clamp((1 - far) * 3.4, 0, 1) * (1 - this.quick),
            room = (V.W - G.nw[i]) / 2 - V.m * 0.6, // it goes along with its work, as far as the page allows
            x = own ? 0 : -Math.tanh((Math.sin(d) * G.Rx * (V.wide ? 0.62 : 0.7)) / room) * room;
          if (want > e.o && loud >= 0) want = e.o; // one goes before the next comes
          e.o += (want - e.o) * (RM ? 1 : 1 - Math.exp(-dt * 20));
          if (e.o < 0.03 || e.x == null) e.x = x;
          else if (i === lead) e.x += (x - e.x) * (RM ? 1 : 1 - Math.exp(-dt * (own ? 10 : 30)));
          put(e, 'v', e, 'visibility', e.o < 0.01 ? 'hidden' : 'inherit');
          put(e, 'o', e, 'opacity', F(e.o));
          put(e, 't', e, 'transform', 'translate3d(' + F(e.x) + 'px,' + F((1 - e.o) * G.fs[i] * 0.05) + 'px,0)');
        }
        if (lead !== this.lead && this.quick < 0.5 && open < 0 && !piled) {
          this.lead = lead;
          this.own = true;
          pick(lead);
          this.own = false;
          orb.className = 'orb c-' + D[lead].k;
        }
        if (orb.last !== this.a) orb.firstChild.style.transform = 'rotate(' + F(-(orb.last = this.a) / rad) + 'deg)';
        if (this.was !== open) {
          // the big name and the one beside an open project are never both there
          i = open >= 0 ? open : this.was;
          if (i >= 0 && i < N) cards[i].s.no.v = 0;
          if (open >= 0)
            orbN.forEach(function (e) {
              e.o = 0;
            });
        }
        this.was = open;
        if (this.name) {
          // the name of the cover goes back over the ring
          i = this.name.i;
          d = orbN[i].firstChild;
          var gl = glide(d, this.name.r, false, 1000);
          gl.finished.then(
            function () {
              gl.cancel();
            },
            function () {},
          );
          this.name = null;
        }
        return out;
      },
      tap: function () {
        var i = hit();
        if (i < 0 || i >= N) return false;
        flow('cover', i);
        return true;
      },
      hit: function (x, y) {
        var i = inside(x, y),
          l = this.lead;
        if (i < 0 && l >= 0 && Math.abs(x - V.W / 2) < G.nw[l] / 2 && y < G.yb + G.fs[l] * 0.1 && y > G.yb - G.fs[l] * 0.74) return l;
        return i;
      },
      grab: function () {
        this.to = null;
        say(-1);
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
        if (Math.abs(this.v) > 0.3) this.dir = this.v < 0 ? -1 : 1; // on it goes, the way it was sent
        this.held = null;
      },
      picked: function () {
        if (this.own) return;
        this.to = (sel / N) * 2 * Math.PI;
      },
      free: function () {
        this.to = null;
        this.v = 0;
      },
      nudge: function (i) {
        this.to = (i / N) * 2 * Math.PI;
      },
    },

    /* One project at a time, like the front of a magazine: the name across the top, the work in front of it. The project at the front of
       the ring becomes the first one, and the other seven go into Work, in the menu. Then the covers turn: each leaves for Work as the
       next comes out of it. */
    cover: {
      free: true,
      taps: true,
      flood: true,
      auto: false, // the covers turn by themselves until someone reaches for one
      turns: 0, // and once all eight have, they go back to the ring
      ring: null,
      last: {},
      geo: function () {
        var W = V.W,
          ph = V.phone,
          mid = !V.wide, // the question goes under the work
          m = V.m,
          low = beside(),
          top = ph ? V.top + 68 : V.top - 48,
          bot = low - (ph ? 20 : mid ? 28 : 18);
        G = { at: [], bot: bot };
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
      flow: function () {
        return 0;
      },
      enter: function (was) {
        this.auto = !RM;
        this.turns = 0;
        this.fell = this.t = performance.now();
        this.took = {};
        if (was !== 'orbit') this.ring = null;
      },
      picked: function (now) {
        var a = G.at[sel],
          d = D[sel],
          self = this,
          f = function () {
            cov.className = 'cov c-' + d.k + (V.wide ? '' : ' mid');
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
        if (busy(now)) this.turns = 0;
        if (down || open >= 0 || kb || panel || sy > 4 || now < this.fell + 900) this.t = now;
        var turn = this.auto && !piled ? clamp((now - this.t) / 4600, 0, 1) : 0;
        if (turn === 1) {
          if (++this.turns < N) pick((sel + 1) % N);
          else {
            this.t = now;
            due = 'orbit';
          }
        }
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
            var q = this.ring && this.ring[i],
              gone = now - this.fell;
            // one after another, off the ring, which turns until they have all left it
            t =
              q && gone < ((i - sel + N) % N) * 60
                ? Object.assign({}, q.T, { x: q.T.x + (q.x * gone) / 1000, y: q.T.y + (q.y * gone) / 1000, no: 0 })
                : this.icon(i);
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
      hit: function (x, y) {
        var a = G.at[sel];
        return Math.abs(x - V.W / 2) < a.aw / 2 && Math.abs(y - a.ay) < a.ah / 2 ? sel : -1;
      },
      grab: function () {
        this.held = { x: P.x };
        this.auto = false;
      },
      pull: function () {},
      drop: function () {
        var dx = P.x - this.held.x;
        this.held = null;
        if (Math.abs(dx) > 44) pick((sel + (dx < 0 ? 1 : -1) + N) % N);
      },
    },

    /* One word of the sentence, grown big enough to take hold of. Pull it and the next word comes up in its place, bringing its work
       with it and turning the page its color. The words go round, so there is no end to pull against. */
    word: {
      free: true,
      sticky: true,
      swipe: true,
      flood: true,
      q: true,
      on: -1,
      auto: false, // the words change by themselves, one after another and round again, and wait while someone has hold of one
      p: 0, // where the reel is, in words
      v: 0,
      to: 0,
      r: null,
      last: {},
      flow: function () {
        return 0;
      },
      enter: function (was) {
        this.auto = !RM;
        this.from = null;
        if (was === 'sentence' && !RM && G.words) {
          // out of the sentence it comes, and the words before it go up to the top of the page
          this.tidy();
          this.from = { a: ink(this.mine()), l: this.lead().map(ink) };
          wordE.classList.add('grow');
          this.hide([this.mine()].concat(this.lead()));
          cards.forEach(function (c) {
            if (c.i !== sel) c.s.o.v *= 0.4;
          });
        }
        this.p = this.to = this.r = sel;
        this.v = 0;
        this.held = null;
        this.spun = false;
        this.t = this.born = performance.now();
        this.say(sel);
      },
      // "I design how people", in the sentence: the part of it on the first line. The rest fades, rather than cross it on the way
      lead: function () {
        var l = $$('.w', sent).slice(0, 4);
        return l.filter(function (e) {
          return e.parentNode === l[0].parentNode;
        });
      },
      // the words at the top of the page, on their way there or back
      top: function (at, back, ms) {
        return $$('span', wordL).map(function (e, i) {
          return at[i]
            ? glide(e, at[i], back, ms)
            : e.animate(back ? [{ opacity: 1 }, { opacity: 0, offset: 0.25 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], {
                duration: ms,
                fill: 'both',
              });
        });
      },
      mine: function () {
        return $('a', words[sel]);
      },
      hide: function (l) {
        this.hid = l;
        l.forEach(function (e) {
          e.classList.add('took');
        });
      },
      // when the letters have arrived
      tidy: function () {
        clearTimeout(this.tw);
        wordE.classList.remove('grow');
        (this.hid || []).forEach(function (e) {
          e.style.transition = 'none';
          e.classList.remove('took');
          void e.offsetWidth;
          e.style.transition = '';
        });
        this.hid = null;
      },
      still: function (ms) {
        var self = this;
        clearTimeout(this.tw);
        this.tw = setTimeout(function () {
          self.tidy();
          clearTimeout(self.cw);
          self.cw = setTimeout(function () {
            (self.run || []).forEach(function (a) {
              a.cancel();
            });
            self.run = null;
          }, 320);
        }, ms);
      },
      // and back into it, to the very place it came from
      left: function (n) {
        var self = this,
          v = wordV[this.r].firstChild;
        this.tidy();
        if (n !== 'sentence' || RM) return;
        (this.run || []).forEach(function (x) {
          x.cancel();
        });
        wordE.classList.add('grow');
        this.hide([this.mine()].concat(this.lead()));
        wordV.forEach(function (e, i) {
          if (i !== self.r) e.style.visibility = 'hidden';
          e.last = {};
        });
        this.run = [glide(v, ink(this.mine()), true, 860)].concat(this.top(this.lead().map(ink), true, 860));
        this.still(880);
        // its picture goes with it; the others are waiting in the line
        var T = LAY.sentence.place();
        cards.forEach(function (c) {
          if (c.i >= N || c.i === sel) return;
          jump(c, T[c.i]);
          c.s.o.v = 0;
          c.T = Object.assign({}, T[c.i], { o: 0 });
        });
      },
      leave: function (n) {
        // only the word in front hands its name on
        cards.forEach(function (c) {
          if (c.i < N && (c.i !== sel || n === 'sentence')) c.s.no.v = 0;
        });
        wordL.classList.remove('h');
        root.classList.remove('is-pull');
        this.on = -1;
        say(-1);
      },
      geo: function () {
        var W = V.W,
          H = V.H,
          m = V.m,
          ph = V.phone,
          mid = !V.wide, // the work goes under the word
          low = beside(),
          y0 = ph ? V.top + 58 : V.top + 2,
          ls = mid ? Math.min(W * 0.121, H * 0.068) : clamp(H * 0.086, 44, W * 0.062),
          yl = y0 + ls * 1.06, // the foot of the line
          cs = ph ? clamp(H * 0.044, 30, 40) : clamp(H * 0.05, 34, 64),
          big = W > 2100,
          bare = (W - 2 * m) / N < 96, // no room for the projects' names in the row
          rh = bare ? 34 : big ? 82 : 66,
          rt = low - (ph ? 12 : 20) - rh, // the row of words
          ch = mid ? cs * 1.24 : 0,
          self = this;
        if (this.r == null) this.enter();
        gc.font = 'italic 100px "Instrument Serif", ui-serif, Georgia, serif';
        if ('letterSpacing' in gc) gc.letterSpacing = '-4px';
        G = { low: low, mid: mid, ls: ls, cs: cs, rt: rt, rh: rh, x: [], w: [], at: [], fs: [] };
        G.cw = W - 2 * m;
        wordL.style.cssText = 'left:' + (m - ls * 0.03) + 'px;top:' + y0 + 'px;font-size:' + ls + 'px';
        wordR.className = 'word__row' + (bare ? ' bare' : '');
        wordR.style.cssText =
          'left:' +
          m +
          'px;width:' +
          G.cw +
          'px;top:' +
          rt +
          'px;height:' +
          rh +
          'px;--rs:' +
          (bare ? clamp(W * 0.043, 14, 20) : big ? 34 : 26) +
          'px;--rn:' +
          (big ? 20 : 16) +
          'px';
        G.cy = mid ? rt - ch - (ph ? 10 : 18) : rt;
        wordC.className = 'word__cap mid';
        wordC.style.cssText = mid ? 'left:' + m + 'px;width:' + G.cw + 'px;font-size:' + (ph ? 16 : 20) + 'px;--cs:' + cs + 'px' : 'display:none';
        G.yl = yl;
        G.lw = wordL.offsetWidth;
        this.say(this.r);
        // the word and its work fill the page between them, whichever word it is
        var gap = clamp(H * 0.012, 6, 18),
          room = G.cy - yl - gap,
          top = mid ? 0 : y0 + ls * 0.3,
          max = mid ? room * (ph ? 0.44 : 0.46) : (room - 12) / 0.99;
        D.slice(0, N).forEach(function (d, i) {
          var b = gc.measureText(d.v + '.'),
            wd = b.width / 100,
            lap = i === 3 ? -0.02 : 0.22, // how far the work may stand in over the end of the word; Spotify's low corner would cover the period
            tall = G.cy - top - (mid ? 0 : 26),
            aw = mid ? 0 : Math.min(W * 0.43, tall * 0.94 * ratio[i], tall * 1.25);
          G.fs[i] = mid ? Math.min(max, (W - 2 * m) / wd) : Math.min(max, (W - 2 * m - aw) / (wd - lap));
          G.w[i] = wd * G.fs[i];
          G.x[i] = Math.max(m - G.fs[i] * 0.02, (b.actualBoundingBoxLeft / 100) * G.fs[i] + (ph ? 5 : 8)); // the tail of a p stays on the page
          G.at[i] = { w: aw, h: aw / ratio[i], x: W - m - aw / 2 - Math.max(0, W - 2 * m - aw - (wd - lap) * G.fs[i]) * 0.22 };
        });
        G.fm = Math.max.apply(null, G.fs);
        G.yb = yl + gap + G.fm * 0.75;
        G.L = G.fm * 0.94; // from one word to the next
        G.wt = yl - ls * 0.18;
        G.wh = (mid ? G.yb + G.fm * 0.72 : rt - 4) - G.wt;
        D.slice(0, N).forEach(function (d, i) {
          var a = G.at[i];
          if (mid) {
            var t0 = G.yb + G.fm * (ph ? 0.02 : 0),
              tall = G.cy - (ph ? 8 : 16) - t0;
            a.w = Math.min(W * 0.94, tall * 1.02 * ratio[i]);
            a.h = a.w / ratio[i];
            a.x = W / 2;
            a.y = t0 + tall / 2;
          } else a.y = Math.min(rt - 34 - a.h / 2, top + (rt - top) * 0.52);
          wordV[i].style.left = G.x[i] + 'px';
          wordV[i].style.fontSize = F(G.fs[i]) + 'px';
        });
        wordW.style.cssText = 'top:' + G.wt + 'px;height:' + G.wh + 'px;--f1:' + (yl + gap - G.wt) + 'px;--f2:' + (mid ? G.fm * 0.3 : 24) + 'px';
        self.at = null;
      },
      say: function (i) {
        wordC.firstChild.firstChild.textContent = D[i].n;
        wordC.lastChild.textContent = D[i].c;
        wordC.classList.remove(this.sk);
        wordC.classList.add((this.sk = 'c-' + D[i].k));
        wordT.forEach(function (e, j) {
          e.classList.toggle('on', j === i);
        });
        this.on = i;
        say(-1);
      },
      // the word in the row that is under a point
      // the line at the top, which puts the word back in its sentence
      line: function (x, y) {
        return y > G.yl - G.ls * 1.1 && y < G.yl + 4 && x > V.m - 6 && x < V.m + G.lw + 10;
      },
      cell: function (x, y) {
        return y > G.rt - 6 && y < G.rt + G.rh + 4 && x > V.m && x < V.W - V.m ? Math.floor(((x - V.m) / G.cw) * N) : -1;
      },
      mod: function (i) {
        return ((Math.round(i) % N) + N) % N;
      },
      place: function (now) {
        var dt = clamp((now - (this.n || now)) / 1000, 0, 0.034),
          lx = RM ? 0 : P.lx - 0.5,
          ly = RM ? 0 : P.ly - 0.5,
          out = [],
          i;
        this.n = now;
        if ((hov >= 0 && !away(now)) || down || open >= 0 || kb || panel || sy > 4 || piled || Math.abs(this.p - this.to) > 0.02) this.t = now;
        if (this.auto && now - this.t > 3000) {
          if (hov >= 0) setHov(-1, true);
          this.to += 1;
          this.t = now;
        }
        if (!this.held) {
          if (RM) {
            this.p = this.to;
            this.v = 0;
          } else {
            var k = this.spun ? 16 : 74,
              c = this.spun ? 7.6 : 15.8;
            for (i = 0; i < 4; i++) {
              this.v += (k * (this.to - this.p) - c * this.v) * (dt / 4);
              this.p += this.v * (dt / 4);
            }
            if (Math.abs(this.to - this.p) < 0.0004 && Math.abs(this.v) < 0.004) {
              // home; and the count starts again from the first turn of the reel
              this.p = this.to = this.mod(this.to);
              this.v = 0;
              this.spun = false;
            }
          }
        }
        var r = this.mod(this.p);
        if (r !== this.r) {
          this.r = r;
          this.say(r);
          if (open < 0) {
            this.own = true;
            pick(r);
            this.own = false;
            if (!away(now) && !P.touch && !down && !kb) setHov(hit()); // the page moved, not the pointer
          }
        }
        for (i = 0; i < N; i++) {
          var a = G.at[i],
            d = i - this.p;
          d = clamp(d - Math.round(d / N) * N, -1.25, 1.25);
          var f = Math.abs(d),
            z = 1 - 0.14 * f,
            t = T0({
              x: a.x - lx * 22,
              y: a.y + d * G.L * (V.phone ? 1.5 : 1.05) - ly * 12 + (RM ? 0 : Math.sin(now / 1100) * 4),
              w: a.w * z,
              h: a.h * z,
              fa: 0,
              z: 12 - Math.round(f * 4),
              rad: 20,
              tilt: 0.7,
              ar: d * 5,
              att: 0,
              o: G.mid ? clamp((1 - f) * 4.4 - 2.1, 0, 1) : clamp((1 - f) * 2.8 - 0.62, 0, 1), // under the word, one leaves before the next arrives
              hard: true,
              now: true,
            });
          artIn(t, i, 0, 0, t.w, t.h);
          t.nx = V.m;
          t.ny = G.cy;
          t.ns = G.cs;
          if (f >= 1 && now - this.born < 700 && cards[i].s && cards[i].T) {
            // on the way in, the rest fade where they stand, picture, name and label with them
            HARD.concat('ar').forEach(function (k) {
              t[k] = cards[i].s[k].v;
            });
            t.hard = false;
          }
          out.push(t);
        }
        // the open project says its name where it lands; the one under the word just goes
        if (open >= 0 && this.was !== open && open < N) cards[open].s.no.v = 0;
        this.was = open;
        return out;
      },
      // two colors at once, while the page is between them
      mix: function () {
        var a = Math.floor(this.p),
          f = this.p - a;
        return this.spun || f < 0.002 || f > 0.998 ? null : [this.mod(a), this.mod(a + 1), (1 - f * f * (3 - 2 * f)) * 100];
      },
      after: function () {
        var now = this.n,
          self = this,
          near = Math.round(this.p),
          f = this.p - near;
        put(this, 'd', wordR, '--p', this.auto ? F(clamp((now - this.t) / 30, 0, 100)) + '%' : '100%');
        cards.forEach(function (c) {
          if (c.i < N) flag('mu' + c.i, c.el, 'mute', c.i !== open);
        });
        flag('ow', stage, 'on-word', this.over(P.x, P_y()) && hov >= 0);
        if (this.at === this.p) return;
        // the page turns by hand, not in its own time, once the layout has settled in
        flag('pl', root, 'is-pull', this.at != null && now - this.born > 900 && (!!this.held || this.p !== this.to));
        this.at = this.p;
        wordV.forEach(function (e, i) {
          e.last = e.last || {};
          var d = i - self.p;
          d -= Math.round(d / N) * N;
          var a = Math.abs(d);
          put(e, 'v', e, 'visibility', a < 1 ? 'inherit' : 'hidden');
          if (a >= 1) return;
          put(e, 't', e, 'transform', 'translate3d(0,' + F(G.yb - G.wt - G.fs[i] * 0.84 + d * G.L) + 'px,0)');
          put(e, 'o', e, 'opacity', F(a <= 0.5 ? 1 : clamp(Math.abs(f) * 7, 0, 1) * (d < 0 ? 1.3 - a * 0.6 : 1)));
        });
        if (this.from) {
          var g = this.from,
            v = wordV[this.r].firstChild;
          this.from = null;
          this.run = [glide(v, g.a)].concat(this.top(g.l, false, 980));
          this.still(1000);
        }
        put(this, 'co', wordC, 'opacity', F(clamp(1 - Math.abs(f) * 5, 0, 1)));
        put(this, 'ct', wordC, 'transform', 'translate3d(0,' + F(G.cy - f * G.L * 0.4) + 'px,0)');
        if (open < 0) mood();
      },
      // is this on the word itself, where a finger pulls rather than scrolls?
      over: function (x, y) {
        return this.r != null && G.x && x < G.x[this.r] + G.w[this.r] && y > G.yb - G.fs[this.r] * 0.8 && y < G.yb + G.fs[this.r] * 0.24;
      },
      press: function (e) {
        return e.pointerType === 'touch' && sy < V.H * 0.05 && this.over(P.x, P_y());
      },
      hit: function (x, y) {
        var c = cards[this.r].s,
          art = Math.abs(x - c.x.v) < c.w.v * 0.46 && Math.abs(y - c.y.v) < c.h.v * 0.46;
        var k = this.cell(x, y);
        wordL.classList.toggle('h', this.line(x, y) && !P.touch);
        if (this.line(x, y)) return -2;
        wordT.forEach(function (e, j) {
          e.classList.toggle('h', j === k && !P.touch);
        });
        return k >= 0 ? -2 : art || this.over(x, y) || (G.mid && x > V.m && x < V.m + G.cw && y > G.cy && y < G.rt - 6) ? this.r : -1;
      },
      tap: function () {
        if (open < 0 && this.line(P.x, P_y())) {
          fold();
          return true;
        }
        // a word in the row brings itself up, the short way round
        var k = open < 0 ? this.cell(P.x, P_y()) : -1,
          d;
        if (k < 0) return false;
        this.spun = false;
        d = k - this.mod(this.to);
        this.to = Math.round(this.to) + d - Math.round(d / N) * N;
        return true;
      },
      grab: function () {
        this.spun = false;
        this.held = {
          p: this.p,
          x: P.x,
          y: P.cy,
          side: Math.abs(P.x - down.x) > Math.abs(P.cy - down.y) * 1.2, // a pull to the side turns it too
          lp: this.p,
          lt: performance.now(),
          v: 0,
        };
      },
      pull: function () {
        var h = this.held,
          n = performance.now();
        this.p = h.p - (h.side ? (P.x - h.x) / (V.W * (V.phone ? 0.62 : 0.4)) : (P.cy - h.y) / G.L);
        if (n > h.lt) h.v = h.v * 0.45 + ((this.p - h.lp) / ((n - h.lt) / 1000)) * 0.55;
        h.lp = this.p;
        h.lt = n;
      },
      drop: function () {
        var h = this.held,
          from = Math.round(h.p),
          moved = this.p - h.p,
          v = performance.now() - h.lt > 90 ? 0 : clamp(h.v, -7, 7),
          to = Math.round(this.p + v * 0.2);
        if (to === from && Math.abs(moved) > 0.12 && v * moved >= 0) to += moved < 0 ? -1 : 1; // a small pull is enough
        this.to = clamp(to, from - 3, from + 3);
        this.v = v;
        this.held = null;
      },
      picked: function (now) {
        if (this.own) return;
        var d = sel - this.mod(this.to);
        this.to = Math.round(this.to) + d - Math.round(d / N) * N;
        if (now) {
          this.p = this.to;
          this.v = 0;
          this.r = sel;
          this.say(sel);
        }
      },
      keys: function (d) {
        this.spun = false;
        this.to = Math.round(this.to) + d;
        onto(this.mod(this.to));
      },
      key: function (e) {
        // up and down as well, for someone already going through them by keyboard
        var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (!d || !kb || panel || e.metaKey || e.ctrlKey || e.altKey || !document.activeElement.classList.contains('card')) return false;
        e.preventDefault();
        this.keys(d);
        return true;
      },
      again: function () {
        // once round, through all eight
        this.auto = !RM;
        this.spun = true;
        this.to = Math.round(this.to) + N;
      },
    },

    /* Eight names and nothing else, until one is opened. Point anywhere along it and its letters part there, and the work steps into the
       gap. The gap goes where you point next, letter by letter, and the work can be carried along the name by hand. Where the page is
       narrow the lines part instead. Left alone, one name shows how it is done; then every name comes apart round its work, and they
       turn into the sentence. */
    part: {
      on: -1, // the name that is open
      get glow() {
        return this.on >= 0;
      },
      get q() {
        return !G.side; // the question takes the place of the intro, unless there is room for it beside the name
      },
      ask: true,
      auto: false, // a name opens by itself, unless someone reaches for one first
      au: 2, // which: Duolingo, then another each time
      all: 0, // since when every name has been wanted open, and since when they have been opening
      full: 0,
      home: 0, // since when they are back from the sentence, and may close again
      shut: 0,
      u: 0, // how far they have stepped back to make room
      apart: [], // where everything is when they are all open
      nice: [2, 5, 3, 4, 2, 7, 3, 4], // where each name comes apart when nobody has pointed at a letter: Duo, lingo
      cut: [2, 5, 3, 4, 2, 7, 3, 4],
      off: [],
      mine: [], // whose letters are standing in for the name on the card, once that has landed
      enter: function () {
        var self = this;
        this.auto = !RM;
        this.on = this.lh = -1;
        this.all = this.full = this.home = this.shut = this.u = 0;
        this.t = this.idle = performance.now() + 1400;
        this.wt = 0;
        this.held = null;
        this.fresh = false;
        this.tidy = 0;
        partN.forEach(function (n, i) {
          self.mine[i] = false;
          self.off[i] = n.l.map(function () {
            return { v: 0, u: 0 };
          });
        });
        cov.className = 'cov off';
      },
      geo: function () {
        var W = V.W,
          ph = V.phone,
          m = V.m,
          one = !V.wide,
          low = beside(),
          top = ph ? V.top + 58 : V.top + (one ? 6 : 8),
          bot = low - (ph ? 6 : one ? 20 : 4),
          hh = bot - top,
          self = this;
        if (!this.off.length) this.enter();
        gc.font = 'italic 100px "Instrument Serif", ui-serif, Georgia, serif';
        if ('letterSpacing' in gc) gc.letterSpacing = '-4px';
        if (!this.em)
          this.em = D.slice(0, N).map(function (d) {
            // where every letter starts, in ems, and where the ink ends
            var a = d.n.split('').map(function (l, j) {
              return j ? gc.measureText(d.n.slice(0, j)).width / 100 : 0;
            });
            a.push(gc.measureText(d.n).actualBoundingBoxRight / 100);
            return a;
          });
        G = { one: one, top: top, bot: bot, low: low, at: [], side: !one && W >= 1200, qw: W > 2100 ? 350 : 264 };
        var x = m - (ph ? 3 : 4);
        if (one) {
          G.fs = Math.min((W - 2 * x) / 3.84, hh / 6.7);
          G.p = (hh - 0.97 * G.fs) / 7;
          G.fo = Math.min((W - 2 * x) / 3.84, G.fs * 1.08);
          G.fl = G.fs * 0.56;
          G.pl = G.fl * 0.84;
          G.ah = hh - 7 * G.pl - 0.97 * G.fo;
        } else {
          G.fs = Math.min(hh / 3.65, (W - 2 * x - 50) / 5.9);
          G.p = (hh - 0.97 * G.fs) / 3;
        }
        G.qg = 24 + G.fs * 0.06; // the space between a name and its question
        for (var i = 0; i < N; i++) {
          var nw = this.em[i][this.em[i].length - 1] * G.fs,
            a = { nw: nw };
          G.at[i] = a;
          if (one) {
            a.x = x;
            a.aw = Math.min((G.ah + (ph ? 14 : 0)) * ratio[i], W * 0.86);
            a.ah = a.aw / ratio[i];
            a.left = true;
            a.base = G.top + i * G.p + 0.75 * G.fs;
            this.set1(i);
            continue;
          }
          a.left = i === 3 || (i % 2 === 0 && i !== 2); // two on a line, each on the side its word will be: Spotify left, Duolingo right
          a.x = a.left ? x : W - x - nw;
          a.base = top + 0.75 * G.fs + (i >> 1) * G.p;
          a.mid = a.base - 0.27 * G.fs;
          var most = Math.min(W * 0.37, hh * 0.8 * ratio[i]);
          a.gw = Math.min(most * 0.96, W - 2 * x - nw - (G.side ? G.qw + G.qg + 2 : 10)); // how far the letters part
          a.aw = Math.min(most, a.gw * 1.1);
          a.ah = a.aw / ratio[i];
          a.cy = clamp(a.mid, 22 + a.ah / 2, low + 2 - a.ah / 2);
          this.set1(i);
        }
        // every name open at once: the work is as high as the letters, and they are set smaller where that takes more room than there is
        var k = one ? 0.9 : 1;
        for (i = 0; i < N; i++) {
          a = G.at[i];
          a.cw = clamp((ratio[i] || 1) * 0.66 + 0.24, 0.86, 1.2) * G.fs; // as wide as its place in the sentence
          a.g = a.cw + 0.1 * G.fs;
          if (one) k = Math.min(k, (W - 2 * x) / (a.nw + a.g));
          else if (i % 2) k = Math.min(k, (W - 2 * x - 0.3 * G.fs) / (a.nw + a.g + G.at[i - 1].nw + G.at[i - 1].g));
        }
        G.k = k;
        this.lines(true);
      },
      // the letters of a name, where the name is
      set1: function (i) {
        var a = G.at[i],
          e = this.em[i];
        a.css = 'left:' + px(a.x) + 'px;top:' + px(a.base - 0.84 * G.fs) + 'px;font-size:' + G.fs + 'px;--w:' + a.nw + 'px';
        partN[i].last = {};
        partN[i].e.style.cssText = a.css;
        partN[i].l.forEach(function (l, j) {
          l.style.left = e[j] * G.fs + 'px';
          l.style.setProperty('--x', -e[j] * G.fs + 'px');
        });
      },
      // a name that is open among others that are, and the work in it
      wide: function (i) {
        var a = G.at[i],
          k = G.k,
          c = G.one ? this.nice[i] : this.cut[i],
          o = a.left ? 0 : a.nw,
          at = (this.em[i][c] + (D[i].n[c] === ' ' ? 0.1 : 0.02)) * G.fs, // where the letters part, and the middle of the work
          y = a.base - 0.84 * G.fs;
        return {
          css: a.css,
          one: G.one,
          x: a.x,
          y: y,
          oy: 0.84 * G.fs,
          nw: a.nw,
          k: k,
          g: a.g,
          left: a.left,
          cut: c,
          at: at,
          air: a.g - a.cw,
          chip: {
            x: a.x + o + k * (at - o + (a.left ? a.g : -a.g) / 2),
            y: a.base - k * 0.3 * G.fs,
            w: a.cw * k,
            h: 0.76 * G.fs * k,
          },
        };
      },
      // every name opens, and then they are a sentence
      onward: function () {
        if (this.all || open >= 0 || piled) return;
        this.auto = false;
        this.held = null;
        setHov(-1, true);
        this.set(-1);
        if (RM) return flow('sentence');
        this.all = performance.now();
        this.full = this.home = 0;
      },
      left: function (n) {
        if (n === 'sentence' && this.full && this.apart.length) rideOn(G.slots);
        this.all = this.full = 0;
      },
      // the sentence turns back into names, open to begin with
      from: function (slots) {
        var self = this;
        if (RM) return;
        this.all = this.full = this.home = performance.now();
        this.u = 1;
        partN.forEach(function (n, i) {
          var a = (self.apart[i] = self.wide(i));
          self.mine[i] = true;
          self.off[i].forEach(function (q, j) {
            q.v = a.left ? (j < a.cut ? 0 : a.g) : j < a.cut ? -a.g : 0;
            q.u = 0;
          });
        });
        rideOn(slots, true);
        this.home = ride.end;
      },
      // the middle of the gap, for a name that has come apart at letter c
      gap: function (i, c) {
        var a = G.at[i];
        return a.x + this.em[i][c] * G.fs + (a.left ? 0.5 : -0.5) * a.gw + G.fs * 0.03;
      },
      // the edge between two letters that is nearest to x: in the whole name, or in one that has already come apart
      edge: function (i, x) {
        var a = G.at[i],
          n = D[i].n.length,
          best = 1;
        if (G.one) return this.nice[i];
        for (var c = 1; c < n; c++) if (Math.abs(a.x + this.em[i][c] * G.fs - x) < Math.abs(a.x + this.em[i][best] * G.fs - x)) best = c;
        return best;
      },
      follow: function (i, x) {
        var a = G.at[i],
          e = this.em[i],
          n = D[i].n.length,
          c = this.cut[i],
          l = a.x + e[c] * G.fs - (a.left ? 0 : a.gw),
          j;
        if (x < l) {
          for (j = c - 1; j > 1 && x < l - (e[c] - e[j]) * G.fs; j--);
          return Math.max(1, j);
        }
        if (x > l + a.gw) {
          for (j = c + 1; j < n - 1 && x > l + a.gw + (e[j] - e[c]) * G.fs; j++);
          return Math.min(n - 1, j);
        }
        return c;
      },
      set: function (i, c) {
        if (i === this.on) return;
        this.on = i;
        this.t = this.n || performance.now();
        if (i >= 0) {
          this.cut[i] = c || this.nice[i];
          sel = i;
          var s = cards[i].s;
          if (s && s.o.v < 0.06 && !G.one) {
            // it comes in where the name has been opened, not from where it was last
            var t = this.pose(i, false);
            ['x', 'y', 'w', 'h', 'ax', 'ay', 'aw', 'ar'].forEach(function (k) {
              s[k].v = t[k];
              s[k].u = 0;
            });
          }
        }
        mood();
        say(hov);
        this.lines();
      },
      // the question beside the name, on the side it leaves free
      lines: function (now) {
        var i = this.on,
          f = function () {
            if (!G.side || i < 0 || cur !== 'part') return;
            var a = G.at[i];
            covQ.textContent = D[i].q;
            cov.className = 'cov c-' + D[i].k + (a.left ? '' : ' rt');
            cov.style.cssText = 'width:' + G.qw + 'px;left:' + (a.left ? a.x + a.nw + a.gw + G.qg : a.x - a.gw - G.qg - G.qw) + 'px;top:0';
            cov.style.top = a.mid - cov.offsetHeight / 2 + 'px';
          };
        cov.classList.add('off');
        this.next = null;
        if (i < 0) return;
        if (now || RM) f();
        else {
          // once the name beside it has stepped back
          this.next = f;
          this.askAt = performance.now() + 240;
        }
      },
      pose: function (i, on) {
        var a = G.at[i],
          z = on ? 1 : 0.8,
          t = T0({
            x: this.gap(i, this.cut[i]),
            y: a.cy + (on ? 0 : a.ah * 0.09),
            w: a.aw * z,
            h: a.ah * z,
            rad: 20,
            fa: 0,
            o: on ? 1 : 0,
            z: on ? 12 : 4,
            ar: on ? 0 : a.left ? 6 : -6,
            att: 0.3,
            bob: on ? 3 : 0,
            tilt: on ? 0.7 : 0,
          });
        artIn(t, i, 0, 0, t.w, t.h);
        t.nx = a.x;
        t.ny = a.base - 0.84 * G.fs;
        t.ns = G.fs;
        return t;
      },
      // narrow pages: one name to a line, and the lines make room under the one that is open
      col: function () {
        var y = G.top;
        G.y = [];
        for (var i = 0; i < N; i++) {
          var on = i === this.on,
            f = this.on < 0 ? G.fs : on ? G.fo : G.fl,
            h = this.on < 0 ? G.p : on ? 0.97 * G.fo + G.ah : G.pl;
          G.y.push({ y: y, h: h, f: f, b: y + 0.75 * f });
          y += h;
        }
      },
      place: function (now) {
        var out = [],
          i,
          t,
          free = open < 0 && sy < 3 && !piled && now > soften - 700;
        this.dt = clamp((now - (this.n || now)) / 1000, 0, 0.034);
        this.n = now;
        if (this.all && open >= 0) this.all = this.full = 0;
        if (this.all && !ride) {
          free = false;
          if (this.home) {
            // back from the sentence: they close, and are names to play with
            if (now > this.home + 260) {
              this.all = this.full = this.home = 0;
              this.shut = now;
              this.t = this.idle = now + 900;
            }
          } else if (this.full ? now > this.full + N * 34 + 900 && !panel : now > this.all + 2600) {
            for (i = 0; i < N; i++) this.apart[i] = this.wide(i);
            due = 'sentence';
          }
        }
        // a name opens once the pointer has settled on it, not for one that is only passing
        if (hov !== this.lh) {
          this.lh = hov;
          this.wt = now;
          this.fresh = kb || !P.touch;
        }
        if (this.fresh && free && !this.held && now - this.wt > (this.on < 0 ? 70 : 50)) {
          this.fresh = false;
          if (hov >= 0) this.auto = false;
          this.set(hov, hov >= 0 && !kb ? this.edge(hov, P.x) : 0);
        }
        if (open < 0 && sy >= 3 && this.on >= 0) this.set(-1);
        if (!free || panel || down || hov >= 0) this.t = Math.max(this.t, now + (this.on < 0 ? 900 : 0));
        if (busy(now)) this.idle = Math.max(this.idle, now);
        if (this.auto && now > this.t && this.on < 0) {
          this.set(this.au);
          this.au = (this.au + 3) % N;
          this.idle = now - 1900;
        }
        if (!RM && free && now - this.idle > 4800) this.onward();
        if (free && this.on >= 0 && hov === this.on && !kb && !this.held && !G.one && P.on && Math.abs(P_y() - G.at[hov].mid) < G.p / 2)
          this.cut[hov] = this.follow(hov, P.x);
        if (G.one) this.col();
        for (i = 0; i < N; i++) {
          var on = i === this.on,
            a = G.at[i];
          if (G.one) {
            var y = G.y[i];
            t = T0({
              x: V.W / 2,
              y: y.y + 0.9 * y.f + G.ah / 2 + (on ? 0 : 30),
              w: a.aw * (on ? 1 : 0.8),
              h: a.ah * (on ? 1 : 0.8),
              rad: 20,
              fa: 0,
              o: on ? 1 : 0,
              z: on ? 12 : 4,
              ar: on ? 0 : 6,
              att: 0,
              bob: on ? 2 : 0,
            });
            artIn(t, i, 0, 0, t.w, t.h);
            t.nx = a.x;
            t.ny = y.b - 0.84 * y.f;
            t.ns = y.f;
            t.no = this.on < 0 || on ? 1 : 0.2;
            if (this.all || now < this.shut + 420) this.chip(t, i, now);
          } else {
            t = this.pose(i, on);
            if (on && this.held) {
              t.x = this.held.to;
              t.bob = 0;
              t.lock = !RM;
            }
            if (!on && (this.all || now < this.shut + 420)) this.chip(t, i, now);
          }
          if (ride) rideCard(t, i, now);
          out.push(t);
        }
        // the name on the card leaves for the open project from nothing, as its letters go
        if (open >= 0 && this.was !== open && open < N && !G.one) cards[open].s.no.v = 0;
        this.was = open;
        return out;
      },
      // the work, small, among the letters; or going away again
      chip: function (t, i, now) {
        var c = this.wide(i).chip,
          is = this.full && now > this.full + i * 34,
          z = is ? 1 : 0.5;
        t.x = c.x;
        t.y = c.y;
        t.w = c.w * z;
        t.h = c.h * z;
        t.rad = Math.min(RD, t.h * 0.2);
        t.fa = t.att = 1;
        t.ar = t.tilt = t.bob = 0;
        t.o = is ? 1 : 0;
        t.z = 12;
        t.jam = !this.full && this.all && cards[i].s.o.v < 0.04; // it starts out where it will be
        return artIn(t, i, t.w * 0.06, t.h * 0.07, t.w * 0.88, t.h * 0.86);
      },
      after: function () {
        var self = this,
          now = this.n,
          fr = this.dt / 2,
          one = G.one,
          still = this.off.every(function (l) {
            return l.every(function (q) {
              return !q.v && !q.u;
            });
          });
        if (ride) return;
        if (this.all && !this.full && this.mine.every(Boolean)) this.full = now;
        // they are set a little smaller while they are all open
        var to = this.full ? 1 : 0;
        if (this.u !== to) {
          this.u += (to - this.u) * (1 - Math.exp(-this.dt * 9));
          if (Math.abs(to - this.u) < 0.001) this.u = to;
        }
        if (this.next && now > this.askAt) {
          this.next();
          this.next = null;
        }
        partN.forEach(function (n, i) {
          var c = cards[i],
            s = c.s,
            a = G.at[i],
            on = i === self.on;
          if (piled || i === open || (one && !self.all && !self.u && still)) self.mine[i] = false;
          else if (!self.mine[i])
            self.mine[i] =
              now > c.at &&
              (RM || (Math.abs(s.nx.v - s.nx.t) + Math.abs(s.ny.v - s.ny.t) < 0.3 && Math.abs(s.ns.v - s.ns.t) < 0.05 && s.no.v > 0.985 && s.no.t === 1));
          flag('mu' + i, c.el, 'mute', self.mine[i]);
          flag('pm' + i, n.e, 'on', self.mine[i]);
          flag('pg' + i, n.e, 'gone', i === open);
          flag('pd' + i, n.e, 'dim', self.on >= 0 && !on);
          flag('pr' + i, n.e, 'yield', self.on >= 0 && !on && i >> 1 === self.on >> 1);
          if (one && !self.mine[i]) return;
          put(n, 'k', n.e, 'transform', self.u ? self.back1(i) : '');
          put(n, 'o', n.e, '--p', F(clamp(1 - (c.p || 0) * 3.2, 0, 1)));
          var cut = one ? self.nice[i] : self.cut[i],
            go = self.full ? (now > self.full + i * 34 ? a.g : 0) : on && self.mine[i] && !one ? a.gw : 0;
          self.off[i].forEach(function (q, j) {
            var to = a.left ? (j < cut ? 0 : go) : j < cut ? -go : 0;
            if (q.v === to && !q.u) return;
            if (RM) q.v = to;
            else {
              // the letters nearest the gap go first
              var k = 170 / (1 + 0.09 * Math.abs(j - cut + 0.5)),
                d = 1.72 * Math.sqrt(k);
              for (var r = 0; r < 2; r++) {
                q.u += (k * (to - q.v) - d * q.u) * fr;
                q.v += q.u * fr;
              }
              if (Math.abs(to - q.v) < 0.05 && Math.abs(q.u) < 0.5) {
                q.v = to;
                q.u = 0;
              }
            }
            n.l[j].style.transform = q.v ? 'translate3d(' + F(q.v) + 'px,0,0)' : '';
          });
        });
      },
      // its letters, as far apart as they should be
      sit: function (i) {
        this.off[i].forEach(function (q, j) {
          partN[i].l[j].style.transform = q.v ? 'translate3d(' + F(q.v) + 'px,0,0)' : '';
        });
      },
      back1: function (i) {
        var a = G.at[i],
          k = 1 + (G.k - 1) * this.u;
        return 'translate(' + F(a.left ? 0 : a.nw * (1 - k)) + 'px,' + F(0.84 * G.fs * (1 - k)) + 'px) scale(' + k.toFixed(4) + ')';
      },
      hit: function (x, y) {
        var i = this.on,
          a;
        if (this.all) return -1;
        if (G.one) {
          for (i = 0; i < N; i++) if (G.y && y >= G.y[i].y && y < G.y[i].y + G.y[i].h) return x < V.W - 6 ? i : -1;
          return -1;
        }
        if (i >= 0) {
          a = G.at[i];
          var c = cards[i].s;
          if (Math.abs(x - c.x.v) < a.aw * 0.45 && Math.abs(y - c.y.v) < a.ah * 0.45) return i;
          if (Math.abs(y - a.mid) < G.p / 2 && x > a.x - (a.left ? 8 : a.gw) && x < a.x + a.nw + (a.left ? a.gw : 8)) return i;
        }
        for (i = 0; i < N; i++) {
          a = G.at[i];
          if (Math.abs(y - a.mid) < G.p / 2 && x > a.x - 8 && x < a.x + a.nw + 8) return i;
        }
        return -1;
      },
      tap: function (touch) {
        // no pointer to point with: the first tap opens a name, the second its project
        if (!touch && !V.phone) return false;
        var i = this.hit(P.x, P_y());
        this.auto = false;
        if ((i >= 0 && i === this.on) || (i < 0 && this.on < 0)) return false;
        this.set(i, i >= 0 ? this.edge(i, P.x) : 0);
        return true;
      },
      // carry the work along the name, and the letters step over it
      grab: function (i) {
        this.auto = false;
        if (G.one || this.all) return;
        if (i !== this.on) this.set(i, this.edge(i, P.x));
        this.held = { x: P.x, gx: cards[i].s.x.v, to: cards[i].s.x.v };
      },
      pull: function () {
        var h = this.held,
          i = this.on;
        if (!h || i < 0) return;
        var n = D[i].n.length,
          x = h.gx + P.x - h.x,
          a = this.gap(i, 1),
          b = this.gap(i, n - 1),
          best = 1;
        h.to = x < a ? a - (a - x) * 0.25 : x > b ? b + (x - b) * 0.25 : x; // it gives a little at either end
        for (var c = 1; c < n; c++) if (Math.abs(this.gap(i, c) - x) < Math.abs(this.gap(i, best) - x)) best = c;
        this.cut[i] = best;
      },
      drop: function () {
        this.held = null;
      },
      picked: function (now) {
        // back from a project: a touch screen keeps the name open, a pointer opens what it is on
        if (!now) return;
        this.lh = hov;
        this.on = -2;
        this.set(V.phone || P.touch ? sel : -1);
        this.lines(true);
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
          slim = V.W < 1240,
          short = V.H < 800,
          // x, y, w, h on a 1392 by 726 sheet (358 by 676 in two columns): the projects in order, Services, Read.me, the greeting, the intro
          S = ph ? [358, 676] : [1392, 726],
          L = ph
            ? [
                [0, 186, 172, 138],
                [0, 0, 358, 176],
                [186, 186, 172, 138],
                [0, 446, 150, 118],
                [246, 574, 112, 102],
                [0, 574, 112, 102],
                [123, 574, 112, 102],
                [164, 446, 194, 118],
                null,
                null,
                [0, 332, 330, 44],
                [2, 378, 354, 56],
              ]
            : [
                [0, 0, 286, 326],
                [310, 0, 560, 404],
                [894, 0, 254, 336],
                [602, 540, 268, 186],
                [1172, 0, 220, 336],
                [0, 350, 286, 208],
                [310, 540, 268, 186],
                [894, 360, 498, 366],
                null,
                null,
                [310, short ? 428 : 418, slim ? 560 : short ? 256 : 340, short ? 92 : 108],
                slim ? [2, 598, 284, 96] : short ? [590, 432, 280, 80] : [664, 436, 208, 96],
              ],
          i;
        G = { x: V.m, y: V.phone ? V.top + 62 : V.top - 2, w: V.W - 2 * V.m, tall: ph, n: V.phone ? 19 : clamp(Math.min(V.W * 0.017, V.H * 0.03), 20, 40) };
        G.h = V.H - V.bot - (V.phone ? 2 : -6) - G.y;
        G.nh = G.n * 1.24;
        // a place left open for whoever is looking, where there is room for one
        G.idea = ph || slim ? null : { l: G.x + 1, t: G.y + (594 / 726) * G.h, w: (286 / 1392) * G.w - 2, h: (132 / 726) * G.h - 1 };
        ghost.style.cssText = G.idea
          ? 'left:' +
            px(G.idea.l) +
            'px;top:' +
            px(G.idea.t) +
            'px;width:' +
            px(G.idea.w) +
            'px;height:' +
            px(G.idea.h) +
            'px;font-size:' +
            F(Math.min(G.idea.w * 0.135, G.idea.h * 0.34)) +
            'px'
          : 'display:none';
        this.way = ph ? 'tall' : 'wide';
        var b = L[11];
        if (ph) {
          // the intro takes the lines it needs, and the frames under it share what is left
          b[3] = (voiceH((b[2] / S[0]) * G.w) / G.h) * S[1];
          for (i = 0; i < N; i++) {
            if (L[i][1] < b[1]) continue;
            var y2 = b[1] + b[3] + 10,
              r = (S[1] - y2) / (S[1] - 446);
            L[i][1] = y2 + (L[i][1] - 446) * r;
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
        HB = {
          x: g.l,
          y: g.t,
          s: g.h,
          ax: 0,
          o: this.draw && !this.draw.hi ? 0 : 1,
          max: Math.min(G.x + G.w - g.l, G.home[10][2] * G.w * Math.max(1, g.h / (G.home[10][3] * G.h))),
        };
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
        if (this.draw || sy > V.H * 0.05) {
          stage.style.cursor = '';
          return -1;
        }
        if (this.tool === 'box') {
          stage.style.cursor = this.tip('cross');
          return -1;
        }
        if (P.touch) return this.over(x, y); // a finger picks things up by tapping them, not by passing over them
        var e = this.edge(x, y);
        if (!e) this.pick(this.over(x, y));
        var i = this.on;
        stage.style.cursor = e
          ? this.tip({ nw: 'nwse', se: 'nwse', ne: 'nesw', sw: 'nesw', n: 'ns', s: 'ns', e: 'ew', w: 'ew' }[e])
          : i > 11 || (i < 0 && this.idea(x, y))
            ? 'text'
            : this.tip('arrow');
        return i < ALL ? i : -1;
      },
      press: function (e) {
        // answers true when this finger is about to work on something rather than scroll the page
        this.cut = !!this.draw; // a press that cuts the drawing short does only that, unless it goes on to drag something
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
          if (performance.now() - lastTouch > 900) this.write(o.n);
        }
        this.store(true);
      },
      tap: function (touch) {
        var r = this.ready;
        this.ready = null;
        if (this.cut) return !(this.cut = false);
        if ((!r || r.type === 'draw') && this.tool !== 'box' && this.idea(P.x, P_y())) {
          // the open place becomes a box of their own, ready to write in
          var g = G.idea,
            n = 1;
          this.snap();
          this.used = true;
          tools.classList.add('used');
          this.set.box.push({ n: n, k: 'spotify', c: [0, 0, 0, 0], txt: '' });
          this.put(12, { l: g.l - 1, t: g.t, w: g.w + 2, h: g.h + 1 });
          this.front(12);
          this.store(true);
          this.fit(n);
          live.textContent = 'Box ' + n + ' drawn';
          this.write(n);
          return true;
        }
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
        stage.style.cursor = t === 'box' ? this.tip('cross') : '';
        if (t === 'box') this.pick(-1);
      },
      nudge: function (i) {
        this.stop();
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
      /* Canvas opens by being drawn. A cursor in each project's color pulls its box out from corner to corner and the work comes in behind it;
         then they all run together into one, and that one is the visitor's. A press, a key or a scroll finishes it at once. */
      draws: true,
      mine: 1, // the one cursor: 0 not here yet (or a touch screen, which has none), 1 waiting for a pointer, 2 on its way to it, 3 theirs
      enter: function () {
        this.use('move');
        this.pick(-1);
        this.op = null;
        this.at0 = null;
        this.mine = RM && MOUSE ? 1 : 0;
        this.draw = RM
          ? null
          : {
              t: performance.now(),
              k: this.seen ? 0.8 : 1, // quicker once it has been seen
              list: null,
              from: cards.map(function (c) {
                var o = { z: c.z };
                KEYS.forEach(function (k) {
                  o[k] = c.s ? c.s[k].v : 0;
                });
                return o;
              }),
            };
        body.classList.toggle('is-drawing', !!this.draw);
      },
      again: function () {
        this.enter();
        this.text();
        voice.classList.add('off');
      },
      leave: function () {
        this.draw = null;
        this.mine = 0;
        this.lay();
        this.whole();
        mate.className = 'mate';
        body.classList.remove('is-drawing', 'tip');
        if (api.tip) api.tip('');
      },
      // no box is left half drawn
      whole: function () {
        cards.forEach(function (c, i) {
          flag('dw' + i, c.el, 'drawn', false);
        });
      },
      // the cursors go
      lay: function () {
        hands.forEach(function (h) {
          h.className = 'hand';
        });
      },
      stop: function () {
        var d = this.draw,
          self = this;
        if (!d) return;
        (d.list || []).forEach(function (q) {
          if (q.i > 11 && self.els[self.set.box[q.i - 12].n]) self.els[self.set.box[q.i - 12].n].classList.remove('raw');
        });
        this.draw = null;
        this.seen = true;
        this.lay();
        this.whole();
        if (!d.hi) this.greet();
        this.at0 = this.at0 || this.spot(performance.now());
        this.mine = MOUSE ? 1 : 0;
        body.classList.remove('is-drawing');
      },
      // the greeting types itself in, and the intro follows
      greet: function () {
        if (this.draw) this.draw.hi = true;
        HB.o = 1;
        gauge(HELLOS[0]);
        for (var k in HS)
          if (k !== 'o') {
            HS[k].v = HS[k].t;
            HS[k].u = 0;
          }
        hop = 0;
        clearTimeout(tt);
        type();
        clearTimeout(this.w);
        this.w = setTimeout(function () {
          if (cur === 'canvas' && open < 0) voice.classList.remove('off');
        }, 260);
      },
      // who draws what, and when: from the top left across the page
      plan: function (d) {
        var self = this,
          n = 0;
        d.list = this.ids()
          .filter(function (i) {
            return i !== 10 && i !== 11;
          })
          .map(function (i) {
            var b = self.box(i);
            return { i: i, o: b.l + b.t * 0.7 };
          })
          .sort(function (a, b) {
            return a.o - b.o;
          });
        d.list.forEach(function (q) {
          var b = self.box(q.i),
            h = hands[n];
          if (!h) {
            h = hands[n] = el('div', 'hand', '<svg width="22" height="24" viewBox="0 0 22 24"><path d="' + ARROW + '"/></svg><b></b>');
            h.setAttribute('aria-hidden', 'true');
            stage.appendChild(h);
          }
          h.last = {};
          q.h = h;
          q.c = 'c-' + (q.i < ALL ? D[q.i].k : self.set.box[q.i - 12].k);
          q.at = (0.06 + n * 0.075) * d.k;
          q.go = 0.42 * d.k;
          q.len = (0.46 + 0.34 * Math.min(1, Math.hypot(b.w / G.w, b.h / G.h) * 1.3)) * d.k;
          q.end = q.at + q.go + q.len;
          q.in = b.l + b.w > V.W - 120 || b.t + b.h > V.vh - V.bot - 40 ? ' in' : ''; // its size goes inside the box where there is no room beyond it
          // each comes in from the side of the page it is nearest
          var L = b.l,
            T = b.t - V.top,
            B = V.H - b.t - b.h;
          q.x = L <= Math.min(T, B) + 40 ? -30 : b.l + b.w * 0.3;
          q.y = q.x === -30 ? b.t + b.h * 0.4 : T <= B ? -30 : V.vh + 30;
          n++;
        });
        d.end = Math.max.apply(
          null,
          d.list
            .map(function (q) {
              return q.end;
            })
            .concat(0.4),
        );
        d.meet = d.end + 0.72 * d.k;
      },
      // where the one cursor waits: beside the place left open, or else beside the greeting
      spot: function (now) {
        var g = !this.set.box.length && G.idea,
          b = this.box(10),
          fx = RM ? 0 : Math.sin(now / 1700) * 5,
          fy = RM ? 0 : Math.cos(now / 1300) * 4;
        return g ? { x: g.l + g.w * 0.86 + fx, y: g.t + g.h * 0.58 + fy } : { x: Math.min(b.l + b.w + 26, V.W - 70) + fx, y: b.t + b.h * 0.62 + fy };
      },
      // how much of thing i has been drawn: null once it is done
      part: function (i) {
        var d = this.draw,
          q =
            d &&
            d.list &&
            d.list.filter(function (q) {
              return q.i === i;
            })[0];
        if (!q || q.done) return null;
        var b = this.box(i),
          p = clamp((d.T - q.at - q.go) / q.len, 0, 1);
        return { q: q, p: p, l: b.l, t: b.t, w: b.w * ease2(p), h: b.h * Math.pow(ease2(p), 1.18) };
      },
      play: function (now) {
        var d = this.draw,
          self = this;
        if (!d) return;
        if (open >= 0 || kb || panel || sy > 4) return this.stop();
        if (!d.list) this.plan(d);
        var T = (d.T = (now - d.t) / 1000),
          to = P.on && !P.touch ? { x: P.x, y: P_y() } : this.spot(now);
        d.list.forEach(function (q, n) {
          var b = self.box(q.i),
            h = q.h,
            x,
            y,
            p;
          if (T < q.at + q.go) {
            p = ease2(clamp((T - q.at) / q.go, 0, 1));
            x = q.x + (b.l - q.x) * p;
            y = q.y + (b.t - q.y) * p;
          } else if (T < q.end) {
            p = self.part(q.i);
            x = p.l + p.w;
            y = p.t + p.h;
          } else {
            // done here: all of them curl in to the same point, and get there together
            var a = q.end + 0.08 * d.k;
            p = ease2(clamp((T - a) / (d.meet - a), 0, 1));
            var dx = to.x - b.l - b.w,
              dy = to.y - b.t - b.h,
              c = Math.sin(p * Math.PI) * 0.16;
            x = b.l + b.w + dx * p - dy * c;
            y = b.t + b.h + dy * p + dx * c;
          }
          var cn = 'hand on ' + q.c + (T >= q.at + q.go && T < q.end && p.w > 26 ? ' sz' + q.in : '');
          if (T < q.at) cn = 'hand ' + q.c;
          if (h.className !== cn) h.className = cn;
          put(h, 't', h, 'transform', 'translate(' + F(x) + 'px,' + F(y) + 'px)');
          if (/ sz/.test(cn)) {
            var tx = Math.round(p.w) + ' × ' + Math.round(p.h);
            if (h.tx !== tx) h.lastChild.textContent = h.tx = tx;
          }
        });
        if (!d.hi && T > d.end - 0.5 * d.k) this.greet();
        if (T < d.meet) return;
        // and now there is one
        this.draw = null;
        this.seen = true;
        this.lay();
        this.at0 = { x: to.x, y: to.y };
        if (!P.on || !MOUSE) this.ring = { x: to.x, y: to.y, r: 4, t: now };
        this.mine = MOUSE ? 1 : 0;
        if (!MOUSE) {
          mate.style.transform = 'translate(' + F(to.x) + 'px,' + F(to.y) + 'px)';
          mate.last.t = '';
          mate.className = 'mate on bare';
          setTimeout(function () {
            if (!self.mine) mate.className = 'mate bare';
          }, 420);
        }
        body.classList.remove('is-drawing');
      },
      // is this on the open place?
      idea: function (x, y) {
        var g = G.idea;
        return !!g && !this.set.box.length && !this.op && !this.draw && x > g.l && x < g.l + g.w && y > g.t && y < g.t + g.h;
      },
      // the one cursor waits by the open place, goes to the visitor's pointer as soon as there is one, and from then on it is theirs
      rest: function (now) {
        var g = G.idea,
          quiet = open < 0 && !piled && !this.draw,
          free = quiet && !this.set.box.length,
          m,
          s,
          p,
          f;
        flag('gh', ghost, 'on', !!g && free && !(this.op && this.op.type === 'draw'));
        flag('gp', ghost, 'at', free && !this.used && P.on && this.on < 0 && this.idea(P.x, P_y()));
        if (!this.mine) return;
        s = this.spot(now);
        m = this.at0 || (this.at0 = s);
        if (this.mine === 1) {
          p = RM ? 1 : 0.08;
          m.x += (s.x - m.x) * p;
          m.y += (s.y - m.y) * p;
          if (P.on && !P.touch && quiet) {
            this.mine = 2;
            stage.style.cursor = this.tip('arrow');
            this.fly = { x: m.x, y: m.y, t: now, d: RM ? 0 : clamp(Math.hypot(P.x - m.x, P_y() - m.y) * 0.45, 40, 320) };
          }
        }
        if (this.mine === 2) {
          if (!P.on) this.mine = 1;
          f = this.fly;
          p = f.d ? clamp((now - f.t) / f.d, 0, 1) : 1;
          var e = 1 - Math.pow(1 - p, 3);
          m.x = f.x + (P.x - f.x) * e;
          m.y = f.y + (P_y() - f.y) * e;
          if (p === 1 && P.on) {
            this.mine = 3;
            this.got = now;
            this.ring = { x: m.x, y: m.y, r: 4, t: now };
            this.wear();
            stage.style.cursor = this.tip('arrow');
            setHov(hit()); // which may be over a corner, or somewhere to write
          }
        }
        if (this.mine === 3) {
          m.x = P.x;
          m.y = P_y();
        }
        var cn = 'mate' + (this.mine === 3 ? ' tag' : '') + (quiet && sy < V.H * 0.05 && (this.mine < 3 || (now - this.got < 1500 && P.on)) ? ' on' : '');
        if (mate.className !== cn) mate.className = cn;
        if (/ on/.test(cn)) put(mate, 't', mate, 'transform', 'translate(' + F(m.x) + 'px,' + F(m.y) + 'px)');
      },
      wear: function () {
        var t = this.tip('arrow');
        root.style.setProperty('--tip', t);
        body.classList.add('tip');
        if (api.tip) api.tip(t); // the shuffle button stands outside the frame
      },
      // the visitor's cursor: the same arrow, and its other shapes
      tip: function (k) {
        var plain = { arrow: 'default', cross: 'crosshair', nwse: 'nwse-resize', nesw: 'nesw-resize', ns: 'ns-resize', ew: 'ew-resize' }[k];
        if (this.mine === 2 && !RM) return 'none'; // it is on its way
        if (this.mine !== 3) return plain;
        var dk = root.dataset.theme === 'dark',
          id = k + dk,
          a = dk ? '#fff' : '#000',
          b = dk ? '#000' : '#fff',
          all = (this.tipS = this.tipS || {});
        if (!all[id]) {
          var turn = { ew: 0, nwse: 45, ns: 90, nesw: 135 }[k],
            path = k === 'cross' ? 'M12 3v18M3 12h18' : 'M7.6 7.6L3.200 12l4.400 4.400M16.400 7.600L20.800 12l-4.400 4.400M3.600 12h16.800',
            svg =
              k === 'arrow'
                ? '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="26" viewBox="0 0 24 26"><g transform="translate(1 1)"><path d="' +
                  ARROW +
                  '" fill="' +
                  a +
                  '" stroke="' +
                  b +
                  '" stroke-width="1.5"/></g></svg>'
                : '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(' +
                  (turn || 0) +
                  ' 12 12)"><path d="' +
                  path +
                  '" stroke="' +
                  b +
                  '" stroke-width="4.6"/><path d="' +
                  path +
                  '" stroke="' +
                  a +
                  '" stroke-width="2"/></g></svg>';
          all[id] = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") ' + (k === 'arrow' ? '2 3' : '12 12') + ', ' + plain;
        }
        return all[id];
      },
      place: function (now) {
        this.play(now);
        this.rest(now);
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
            d = this.draw,
            q = d && this.part(i),
            t;
          if (q) {
            // still being drawn: what was here before goes, then the box follows its cursor, exactly
            out.push(this.sketch(i, q, d));
            continue;
          }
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
            sh: held ? 2.6 : i === this.on ? 1.2 : 0.6,
            brk: true,
          });
          var up = 1 + 0.035 * near(i, 1 / 60);
          if (i < N) artIn(t, i, t.w * (0.5 - 0.5 * up), t.h * (0.54 - 0.525 * up), t.w * up, t.h * 1.05 * up);
          nameAt(t, 1, -G.nh, Math.min(G.n, (b.w - 4) / NW[i]));
          t.mdy = 0;
          out.push(t);
        }
        return out;
      },
      sketch: function (i, q, d) {
        var b = this.box(i),
          was = d.from[i],
          s = cards[i].s,
          gone = clamp(1 - d.T / 0.22, 0, 1),
          t;
        if (gone > 0 && was.o > 0.01) {
          t = T0(was);
          t.o = was.o * gone;
          t.no = was.no * gone;
          t.mo = was.mo * gone;
          t.z = was.z;
          t.jam = true;
          return t;
        }
        var w = Math.max(1, q.w),
          h = Math.max(1, q.h);
        t = T0({
          x: q.l + w / 2,
          y: q.t + h / 2,
          w: w,
          h: h,
          rad: Math.min(14, w / 2, h / 2),
          z: 30,
          att: 0,
          fa: 0.36,
          no: 0,
          o: q.p > 0 ? 1 : 0,
          brk: true,
          jam: true,
        });
        artIn(t, i, 0, b.h * 0.015, b.w, b.h * 1.05);
        nameAt(t, 1, -G.nh, Math.min(G.n, (b.w - 4) / NW[i]));
        t.mdy = 0;
        flag('dw' + i, cards[i].el, 'drawn', q.p > 0 && q.p < 1);
        if (q.p === 1) {
          // let go: the work comes up into it, and its name with it
          q.q.done = true;
          t.aw *= 0.84;
          t.ay += b.h * 0.05;
        }
        return t;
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
          var pt = self.draw && self.part(12 + j);
          flagE(e, 'raw', !!pt || (!!self.draw && !self.draw.list));
          if (pt) {
            q = { l: pt.l, t: pt.t, w: Math.max(1, pt.w), h: Math.max(1, pt.h) };
            for (var u in q) s[u] = q[u];
            e.style.visibility = pt.p > 0 ? '' : 'hidden';
            if (pt.p === 1) pt.q.done = true;
          } else e.style.visibility = '';
          for (var p in q) {
            s[p] = held || Math.abs(q[p] - s[p]) < 0.1 ? q[p] : s[p] + (q[p] - s[p]) * k;
          }
          var id = [F(s.l), F(s.t), F(s.w), F(s.h), F(s.r), held, self.rank(12 + j)].join();
          if (e.id2 !== id) {
            if (!pt && e.sz !== q.w + '.' + q.h) {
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
    nameAt(t, 16, 14, Math.min(46, (w - 32) / NW[i]));
    t.no = 0; // gone before the card has turned over
    return t;
  }
  var CUT = 330,
    RIF = 36,
    DEAL = 62;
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
    rideOff();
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
      if (!piled && !LAY[cur].og && !LAY[cur].draw) voice.classList.remove('off');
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
    if (!RM && cur === 'mosaic' && c.far && c.i < N && Math.abs(c.s.mdy.v - T.mdy) > 8) {
      // and what the project is for goes away before it moves from under the name to the top
      c.s.mo.t = 0;
      ['mdx', 'mdy'].forEach(function (k) {
        c.s[k].u = 0;
        c.s.mo.v < 0.05 ? (c.s[k].v = c.s[k].t) : (c.s[k].t = c.s[k].v);
      });
    }
    if (now > soften) kept = -1;
    if (!RM && now < soften && c.i < N && c.i !== kept && (Math.abs(c.s.nr.v - T.nr) > 9 || (!LAY[cur].list && Math.abs(c.s.h.v - T.h) > T.h * 0.22)))
      c.s.no.t = c.s.mo.t = 0;
    if (T.z >= c.z || (T.zn && now > soften - 600)) setZ(c, T.z);
    else if (!c.zt) c.zt = now + (c.zl || 170);
    else if (now > c.zt) {
      setZ(c, T.z);
      c.zl = 0;
    }
  }

  /* ---------- targets, every frame ---------- */
  function ease2(p) {
    return p * p * (3 - 2 * p);
  }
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
      if (RM || t.jam) jump(c, t);
      else {
        apply(c, t, now);
        if (t.lock)
          HARD.forEach(function (k) {
            c.s[k].v = c.s[k].t; // in the hand, it goes exactly where the hand goes
            c.s[k].u = 0;
          });
        // the springs bring a card in, then hand over to the layout's own movement without a step
        var hd = t.hard && !(c.p > 0) && i !== open ? clamp((now - Math.max(c.at, c.back || 0) - 380) / 560, 0, 1) : 0;
        if (hd === 1 && t.now) c.s.o.v = t.o;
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
    if (c.art) {
      if (cur === 'deck') put(c, 'cw', c.bg, '--cw', F(w) + 'px');
      // the number and suit: not on a card that has opened or is in the list, nor on one being gathered up until it has turned over
      put(c, 'ps', c.bg, '--pi', cur !== 'deck' || c.i === open || c.i === prev || c.p > 0.02 || (piled && face) ? '0' : '1');
    }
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
      put(c, 'ov', c.bg, 'overflow', s.fa.v < 0.03 || ups > 0.02 || (c.T && c.T.brk) ? 'visible' : 'hidden');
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
  function flagE(e, cl, v) {
    if (e.classList.contains(cl) !== v) e.classList.toggle(cl, v);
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
    if (due) {
      var d = due;
      due = null;
      if (next(cur, d)) flow(d);
    }
    P.lx += ((P.on ? P.x / V.W : 0.5) - P.lx) * e7;
    P.ly += ((P.on ? P.cy / V.vh : 0.5) - P.ly) * e7;
    if (ogS === 2) {
      requestAnimationFrame(frame);
      return;
    }
    targets(now);
    if (ride) rideStep(now);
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
    var so = cur === 'sentence' && !piled && !(ride && now < ride.t + 430);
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
    flag('do', dots, 'on', up && cur === 'cover' && sy < V.H * 0.2);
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
      b = dk ? '#000' : '#fff',
      two = open < 0 && LAY[cur].mix && LAY[cur].mix();
    if (i < 0) {
      ['--s1', '--s2', '--s3'].forEach(function (p) {
        st.removeProperty(p);
      });
      paper ? root.style.setProperty('--page', paper) : root.style.removeProperty('--page');
      return;
    }
    var one = function (i, p) {
        return 'color-mix(in srgb,' + cards[i].col + ' ' + p + '%,' + b + ')';
      },
      m = function (p) {
        return two ? 'color-mix(in srgb,' + one(two[0], p) + ' ' + F(two[2]) + '%,' + one(two[1], p) + ')' : one(i, p);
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
    if (i < 0 && LAY[cur].on >= 0) i = LAY[cur].on;
    var on = i >= 0 && i < N && LAY[cur].q && sy < V.H * 0.2 && (!V.phone || LAY[cur].ask);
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
    if (piled || ride || cur === 'original' || performance.now() < soften - 900) return -1;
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
    if (open >= 0) closeNow();
    else if (deep) unfold();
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
      LAY[cur].again();
      return;
    }
    if ((BACK[cur] || cur === 'part') && !first) {
      fold();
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
    if (cur !== 'canvas') stage.style.cursor = '';
    if (api.on) api.on(cur === 'part' ? 'sentence' : BACK[cur] || cur, !!BACK[cur]);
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
    rideOff();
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
    due = null;
    kept = -1;
    if (LAY[was].leave) LAY[was].leave(n);
    cur = n;
    if (LAY[n].enter) LAY[n].enter(was);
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
    if (LAY[was].left) LAY[was].left(n, cut);
    if (!RM && (Math.hypot(HS.x.t - HS.x.v, HS.y.t - HS.y.v) > 50 || Math.abs(HS.ax.t - HS.ax.v) > 0.1 || Math.abs(HS.s.t / HS.s.v - 1) > 0.3)) hop = 1;
    press();
    tab();
    soften = now + 1300;
    var wait = 0;
    now = Math.max(now, hold);
    if (LAY[n].draws && !RM) {
      // Canvas is drawn, not dealt
      cards.forEach(function (c) {
        c.at = 0;
        c.far = false;
      });
    } else if (cut && !RM) {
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
      var to = next(was, n) && LAY[n].flow,
        by = function (c) {
          return LAY[n].all || c.i < N;
        };
      cards.forEach(function (c) {
        c.at = now + (RM || (ride && c.i < N) ? 0 : to && by(c) ? LAY[n].flow(c.i) : c.i * 24);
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
    if (mouse) {
      P.on = true;
      P.mt = performance.now();
    }
    kb = false;
    if (down) {
      var dx = e.clientX - down.x,
        dy = e.clientY - down.y;
      if (!down.mode && Math.hypot(dx, dy) > 7 && open < 0 && sy < V.H * 0.05) {
        if (LAY[cur].grab && (down.i >= 0 || LAY[cur].free) && (mouse || down.hold || (Math.abs(dx) > Math.abs(dy) && (!LAY[cur].press || LAY[cur].swipe)))) {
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
  var far = false,
    took = -1; // what was under the pointer when it went down: on the ring, another may have come by before it is up
  stage.addEventListener('pointerdown', function (e) {
    far = false;
    took = -1;
    if (e.button || e.target.closest(OUT)) return;
    pt(e);
    kb = false;
    if (e.pointerType === 'touch') lastTouch = performance.now();
    var hold = open < 0 && LAY[cur].press && LAY[cur].press(e);
    down = { x: e.clientX, y: e.clientY, i: open < 0 ? hit() : -1, hold: hold };
    took = down.i;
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
      var f = +a.dataset.i;
      if (THEN[cur] && f < N && sy < V.H * 0.05) {
        flow(THEN[cur], f, true);
        cur === 'word' ? onto(f) : cards[f].el.focus({ preventScroll: true });
        live.textContent = D[f].n + ' is in front. Press Return again to open it.';
      } else openP(f);
      return;
    }
    pt(e);
    var i = hit(),
      touch = performance.now() - lastTouch < 900;
    if (i === -2) i = sel;
    if (cur === 'orbit' && e.detail && took >= 0) i = took;
    if (sy < V.H * 0.05 && LAY[cur].tap && LAY[cur].tap(touch)) return;
    if (i < 0) {
      if (e.detail && performance.now() > soften - 900 && sy < V.H * 0.05) fold(); // a press on the page itself puts things back
      return;
    }
    if (prog(0) < 0.05 && i < N && i !== sel && ((LAY[cur].taps && (touch || V.phone)) || (cur === 'deck' && V.phone))) {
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
      open >= 0 ? closeP() : fold();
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
    if (cur === 'canvas' && LAY.canvas.mine === 3) LAY.canvas.wear();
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
    LAY.canvas.mine = MOUSE ? 1 : 0;
    cards.forEach(function (c) {
      jump(c, c.i < N ? pile(c.i) : tuck(c.i));
    });
    gauge(word);
    putVoice(true);
    ready = true;
    if (THEN[cur] && LAY[cur].enter) LAY[cur].enter();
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
      kb = false; // the keyboard, if it was in here, is on the menu now
      if (n === 'sentence' && cur !== 'word') {
        // its names first, and from the names on to the sentence
        if (cur === 'part' && open < 0) return LAY.part.onward();
        if (cur === 'sentence' || !(RM || cur === 'part')) n = 'part';
      }
      BACK[cur] === n ? fold() : setLayout(n, shuffled);
    },
    // a word chosen on Home itself; `peek` if its card is open beside it
    grow: function (i, peek, keys) {
      if (peek && !V.phone && !RM) {
        hov = i;
        jump(cards[i], LAY.sentence.place()[i]);
      }
      flow('word', i, true);
      if (keys) {
        kb = true;
        onto(i);
        live.textContent = D[i].n + ' is in front. Press Return again to open it.';
      }
    },
    setTheme: theme,
    warm: function () {
      ogWarm();
    },
    calm: function () {
      return cur === 'sentence' && !ride && open < 0 && hov < 0 && sy < 1 && !drag && !down && performance.now() > soften;
    },
  };
  document.addEventListener(
    'click',
    function (e) {
      var a = e.composedPath().filter(function (n) {
        return n.tagName === 'A' && n.getAttribute('href') === 'inquiry';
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
