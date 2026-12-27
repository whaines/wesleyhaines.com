/* wesleyhaines.com: the cover of a project's own page, shown inside its card on Home while the card grows.
   The card keeps its color to begin with; the page's own light rises through it and the page's own words arrive on top, so by the time the card
   fills the window it already is that page. Only then is the page itself opened, and nothing is seen to change (leave() in home-views.js,
   arrive.js). The words are the project page's own HTML and styles, laid out in a see-through frame, so there is no copy to keep in step.
   Runs in home-views.html. */
window.Leaf = (function () {
  'use strict';
  var el = null, // the frame
    pic = null, // the picture, over it
    key = '',
    wide = 0, // the size it was measured at
    ok = false,
    on = false,
    at = null, // where the picture stands on the cover
    grain = null;
  var EASE = 'cubic-bezier(.22, 1, .36, 1)';
  // The light behind the cover, as study.js paints it: two lamps, their places for the cover (light() there), and how they fall off
  var LAMPS = [80, 24, 1, 56, 112, 0.95],
    FALL = [[0, 0, 1], [0.13, 0.18, 0.84], [0.27, 0.42, 0.61], [0.42, 0.72, 0.39], [0.58, 1, 0.2], [0.76, 1, 0.07], [0.9, 1, 0.014], [1, 1, 0]];

  function rgb(c) {
    var n = c.trim().slice(1);
    if (n.length < 5) n = n.replace(/./g, '$&$&');
    return [0, 2, 4].map(function (i) {
      return parseInt(n.substr(i, 2), 16);
    });
  }
  function paint() {
    var d = el.contentDocument,
      cv = d.querySelector('.bg canvas'),
      cs = getComputedStyle(d.body),
      get = function (k, f) {
        var x = cs.getPropertyValue(k).trim();
        return x ? rgb(x) : f;
      },
      a = [get('--b1'), get('--b2')],
      b = [get('--b3', a[0]), get('--b4', a[1])],
      lo = +cs.getPropertyValue('--lo'),
      W = (cv.width = Math.round(innerWidth / 2.6)),
      H = (cv.height = Math.round(innerHeight / 2.6)),
      R = Math.max(W, H) * 0.68,
      x = cv.getContext('2d', { alpha: false });
    x.fillStyle = cs.getPropertyValue('--base').trim();
    x.fillRect(0, 0, W, H);
    [0, 1].forEach(function (i) {
      var px = (LAMPS[i * 3] / 100) * W,
        py = (LAMPS[i * 3 + 1] / 100) * H,
        g = x.createRadialGradient(px, py, 0, px, py, R);
      FALL.forEach(function (f) {
        var c = a[i].map(function (v, q) {
          return Math.round(v + (b[i][q] - v) * f[1]);
        });
        g.addColorStop(f[0], 'rgba(' + c.join() + ',' + (f[2] * lo * LAMPS[i * 3 + 2]).toFixed(4) + ')');
      });
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    });
    if (grain && grain.naturalWidth) {
      x.globalAlpha = 0.13;
      x.fillStyle = x.createPattern(grain, 'repeat');
      x.fillRect(0, 0, W, H);
      x.globalAlpha = 1;
    }
    return cv;
  }
  function box(e) {
    var r = e.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }
  function measure() {
    var d = el.contentDocument,
      t = document.documentElement.dataset.theme;
    if (d.documentElement.dataset.theme !== t) d.documentElement.dataset.theme = t;
    at = box(d.querySelector('[data-vt-first] img'));
    wide = innerWidth + 'x' + innerHeight;
    paint();
  }
  function drop() {
    if (el) el.remove();
    if (pic) pic.remove();
    el = pic = at = null;
    key = '';
    ok = on = false;
  }

  return {
    // page: a project's page, read but not shown
    make: function (k, page) {
      if (on || (el && key === k)) return;
      drop();
      var cover = page.querySelector('.cover'),
        bg = page.querySelector('.bg'),
        main = page.querySelector('main');
      if (!cover || !bg || !main || !cover.querySelector('[data-vt-first] img')) return;
      cover = cover.cloneNode(true);
      [].forEach.call(cover.querySelectorAll('.art > .ly:not(.lands)'), function (e) {
        e.remove();
      });
      var body = page.body.cloneNode(false),
        m = main.cloneNode(false);
      body.appendChild(bg.cloneNode(true));
      m.appendChild(cover);
      body.appendChild(m);
      var f = document.createElement('iframe');
      f.className = 'leaf';
      f.tabIndex = -1;
      f.setAttribute('aria-hidden', 'true');
      key = k;
      f.onload = function () {
        if (el !== f) return;
        var d = f.contentDocument;
        Promise.race([
          Promise.all([d.fonts.load('italic 100px "Instrument Serif"'), d.fonts.load('500 16px Inter')]),
          new Promise(function (r) {
            setTimeout(r, 800);
          }),
        ])
          .catch(function () {})
          .then(function () {
            if (el !== f) return;
            measure();
            ok = true;
          });
      };
      f.srcdoc =
        '<!DOCTYPE html><html lang="en" class="js went-in in-place" data-theme="' +
        document.documentElement.dataset.theme +
        '"><head><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' +
        ['site', 'inquiry', 'study']
          .map(function (s) {
            return '<link rel="stylesheet" href="assets/css/' + s + '.css">';
          })
          .join('') +
        '<style>:root{color-scheme:normal!important}html,body{overflow:hidden!important;background:none!important}*,*::before,*::after{animation:none!important;transition:none!important}.cover .lands{visibility:hidden}</style></head>' +
        body.outerHTML +
        '</html>';
      el = f;
      document.body.appendChild(f);
      if (!grain) {
        grain = new Image();
        grain.src = 'assets/img/study/grain.webp';
      }
    },
    // where the picture stands on the cover of this project, once that is known
    at: function (k) {
      return ok && key === k && wide === innerWidth + 'x' + innerHeight ? at : null;
    },
    // is it still on its way?
    due: function (k) {
      return !!el && key === k && !ok;
    },
    has: function (k) {
      return ok && key === k;
    },
    // big(): the page's own picture, once it is here. small: the card's, until then (`cut` closer than the page's one). card(): the card's box and
    // corner. art(): where the picture is now. Returns how long it takes.
    show: function (big, small, card, art) {
      if (!ok || on) return 0;
      on = true;
      measure();
      var f = el,
        d = f.contentDocument,
        words = [].slice.call(d.querySelectorAll('.cover__in > *, .cover .facts')).filter(function (e) {
          return e.getClientRects().length;
        }),
        end = 0,
        A = at;
      pic = document.createElement('div');
      pic.className = 'leaf-pic';
      pic.setAttribute('aria-hidden', 'true');
      var put = function (src, cut) {
        var m = new Image();
        m.alt = '';
        m.decoding = 'sync';
        m.src = src;
        if (cut) m.style.cssText = 'left:9.43%;top:13.12%;width:75.54%;height:73.26%'; // trim() in shuffle.js
        pic.appendChild(m);
        return m;
      };
      var first = big() ? null : put(small.src, small.cut);
      if (!first) put(big());
      pic.style.cssText = 'left:' + A.x + 'px;top:' + A.y + 'px;width:' + A.w + 'px;height:' + A.h + 'px';
      document.body.appendChild(pic);
      var tick = function () {
        if (!on || el !== f) return;
        var c = card(),
          r = art();
        f.style.clipPath = 'inset(' + [Math.max(0, c.y), Math.max(0, innerWidth - c.x - c.w), Math.max(0, innerHeight - c.y - c.h), Math.max(0, c.x)].map(function (v) { return v.toFixed(1) + 'px'; }).join(' ') + ' round ' + Math.max(0, c.r).toFixed(1) + 'px)';
        pic.style.transform = 'translate(' + (r.x + r.w / 2 - A.x - A.w / 2).toFixed(2) + 'px,' + (r.y + r.h / 2 - A.y - A.h / 2).toFixed(2) + 'px) scale(' + (r.w / A.w).toFixed(5) + ')';
        if (first && big()) {
          put(big());
          first.remove();
          first = null;
        }
        requestAnimationFrame(tick);
      };
      tick();
      f.classList.add('is-on');
      [].forEach.call(d.querySelectorAll('.bg, .cover .swoosh'), function (e) {
        e.animate([{ opacity: 0 }, { opacity: getComputedStyle(e).opacity }], { duration: 440, easing: 'ease', fill: 'backwards' });
      });
      words.forEach(function (e, i) {
        var by = 50 + i * 36;
        e.animate([{ opacity: 0 }, {}], { duration: 320, delay: by, easing: 'ease', fill: 'backwards' });
        e.animate([{ translate: '0 26px' }, { translate: '0 0' }], { duration: 560, delay: by, easing: EASE, fill: 'backwards' });
        end = by + 460;
      });
      return end;
    },
    // what the page needs to start out exactly like this
    note: function () {
      var d = el.contentDocument,
        cv = d.querySelector('.bg canvas'),
        t = d.querySelector('.cover__in > .t1').getBoundingClientRect();
      return { l: cv.toDataURL('image/jpeg', 0.92), h: { x: t.left, y: t.top } };
    },
    // the light's color at the top of the window, for what shows behind a phone's clock
    tint: function () {
      var cv = el.contentDocument.querySelector('.bg canvas');
      return 'rgb(' + [].slice.call(cv.getContext('2d').getImageData(cv.width >> 1, 1, 1, 1).data, 0, 3).join() + ')';
    },
    hide: function () {
      if (on) drop();
    },
  };
})();
