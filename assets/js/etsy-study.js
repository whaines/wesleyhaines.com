// wesleyhaines.com: the scenes only the Etsy page has. Scroll sets a target and each scene eases to it, as in study.js.
// The menu folds from thirteen to eight and opens into Home; a task travels from the desk to the phone; Insights scrolls inside its window;
// a window is pulled from its widest to a phone; and the seller's morning is there to be cleared.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    $ = function (s, r) {
      return (r || document).querySelector(s);
    },
    all = function (s, r) {
      return [].slice.call((r || document).querySelectorAll(s));
    },
    cl = function (v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    },
    ease = function (t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },
    seg = function (p, a, b) {
      return ease(cl((p - a) / (b - a)));
    },
    mix = function (a, b, t) {
      return a + (b - a) * t;
    },
    px = function (v) {
      return v.toFixed(2) + 'px';
    },
    tall = function () {
      return innerWidth < 768 && innerHeight > innerWidth;
    };
  // which of a set of lines is showing
  function turn(box, i) {
    if (box.now === i) return;
    box.now = i;
    all('p', box).forEach(function (p, j) {
      p.classList.toggle('on', j === i);
    });
  }
  // where a thing sits in its scene, before any movement
  function at(el, top) {
    var x = 0,
      y = 0,
      e = el;
    while (e && e !== top) {
      x += e.offsetLeft;
      y += e.offsetTop;
      e = e.offsetParent;
    }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  }

  /* ---------- thirteen, down to eight, into Home ---------- */
  var fold = (function () {
    if (!$('.fold')) return; // not in the short version
    var el = $('.fold'),
      pin = $('.et-pin', el),
      say = $('.fold__say', el),
      nums = all('.fold__n span', el),
      w = all('.fold__w span', el),
      caps = all('.fold__caps p', el),
      capsBox = $('.fold__caps', el),
      end = $('.fold__end', el),
      edge = $('.fold__edge', el),
      win = $('.fold__win', el),
      side = $('.fold__side', el),
      menu = $('.fold__menu', el),
      cur = $('.fold__cur', el),
      ph = $('.fold__ph', el),
      dev = $('.dev', ph),
      rows = all('.mr', el),
      off = [],
      kept = [],
      ORDER = ['home', 'orders', 'messages', 'listings', 'insights', 'marketing', 'finances', 'settings'],
      TABS = { home: 63, messages: 132, orders: 201, listings: 271, insights: 339, marketing: 339, finances: 339, settings: 339 }, // where each lands in the phone's own bar, of 402
      G;
    rows.forEach(function (r, i) {
      var o = { el: r, i: i, k: r.dataset.k, a: $('.hf--a', r), b: $('.hf--b', r) };
      if (o.k) kept.push(o);
      else off.push(o);
      o.to = ORDER.indexOf(o.k);
    });
    function size() {
      var W = innerWidth,
        H = innerHeight,
        t = tall(),
        pad = parseFloat(getComputedStyle(say).left) || 24,
        n = 13 * 38 + 34,
        g = (G = { t: t });
      if (t) {
        var top = say.offsetTop + say.offsetHeight + 14;
        g.u = Math.min((H - top - 90) / n, (W * 0.84) / 280, 1.4);
        g.wd = Math.max(280 * g.u, Math.min(W * 0.86, 520 * g.u)); // wider rows, so their words can be larger
        g.x0 = (W - g.wd) / 2;
        pin.style.setProperty('--mw', px(g.wd));
        g.top = top;
        g.pt = end.offsetTop + end.offsetHeight + 16;
        g.pw = Math.min(W * 0.84, Math.max(250, (H - g.pt - 92) / 2.1204));
        ph.style.setProperty('--pw', px(g.pw));
        dev.style.marginTop = px(g.pt);
        pin.style.height = px(Math.max(H, g.pt + dev.offsetHeight + 40));
        g.scr = at($('.scr', dev), dev);
        g.scr.x += (W - dev.offsetWidth) / 2;
        g.scr.y += g.pt;
      } else {
        g.u = Math.min((H - (H < 541 ? 44 : 190)) / n, (W * (H > W ? 0.42 : 0.29)) / 280, 2.1);
        g.x0 = W * 0.735 - 140 * g.u;
        end.style.top = '';
        g.y1 = end.offsetTop + end.offsetHeight + 22;
        g.w1 = Math.min(W - pad * 1.6, Math.max((H - g.y1 - 96) * 1.4815, W * 0.8), 1800);
        if (H < 541) g.w1 = (H - g.y1 - 20) * 1.4815;
        // on a tall screen the window stands in the middle, its title just above
        var mid = (H - g.w1 / 1.4815) / 2;
        if (mid > g.y1) {
          end.style.top = px(mid - (g.y1 - end.offsetTop));
          g.y1 = mid;
        }
        g.k1 = g.w1 / (1440 * g.u);
        g.x1 = (W - g.w1) / 2;
        pin.style.height = px(Math.max(H, g.y1 + g.w1 / 1.4815 + 40));
      }
      pin.style.setProperty('--u', px(g.u));
      ph.style.visibility = t ? 'visible' : 'hidden';
      win.style.visibility = t ? 'hidden' : 'visible';
      g.H = H;
      g.W = W;
      g.lag = !t ? Math.max(0, lines(w[1]) - lines(w[0])) : 0;
    }
    function lines(e) {
      var r = document.createRange();
      r.selectNodeContents(e);
      return r.getBoundingClientRect().height;
    }
    function draw(p) {
      var g = G,
        u = g.u,
        y = 0,
        gone = 0,
        ys = {},
        s1 = seg(p, 0.41, 0.47), // orders is dragged to the top,
        s2 = seg(p, 0.49, 0.54), // then messages above listings
        fresh = seg(p, 0.53, 0.61),
        o = g.t ? seg(p, 0.65, 0.87) : seg(p, 0.67, 0.93),
        reA = seg(p, 0.12, 0.21),
        reB = seg(p, 0.26, 0.35),
        held = { orders: hold(p, 0.4, 0.475), messages: hold(p, 0.48, 0.545) };
      off.forEach(function (r, i) {
        r.f = seg(p, 0.06 + i * 0.056, 0.17 + i * 0.056);
        gone += r.f;
      });
      rows.forEach(function (r, i) {
        var o = off.filter(function (x) {
          return x.i === i;
        })[0];
        ys[i] = y;
        y += o ? Math.cos((o.f * Math.PI) / 2) : 1;
      });
      var len = y;
      // the sheet: where its top left is, and how large it is drawn
      var k = 1,
        X = g.x0,
        T0 = 104,
        rowsH = len * 38 + 34,
        sheet = rowsH * u,
        Y = g.t ? g.top : (g.H - sheet) / 2 - 4;
      var R;
      if (!g.t) {
        k = mix(1, g.k1, o);
        X = mix(g.x0, g.x1, o);
        var org = mix(Y - T0 * u, g.y1, o),
          ti = mix(T0, 0, o),
          bi = mix(T0 + rowsH, 972, o),
          wide = mix(280, 1440, seg(p, 0.7, 0.93)),
          rad = mix(18, 24, o) * u;
        R = { x: X, y: org + ti * u * k, w: wide * u * k, h: (bi - ti) * u * k };
        win.style.transform = 'translate3d(' + px(X) + ',' + px(org) + ',0) scale(' + k.toFixed(5) + ')';
        win.style.clipPath = 'inset(' + px(ti * u) + ' ' + px((1440 - wide) * u) + ' ' + px((972 - bi) * u) + ' 0 round ' + px(rad) + ')';
        side.style.opacity = (1 - seg(p, 0.89, 0.95)).toFixed(3);
        menu.style.transform = 'translate3d(' + px(X) + ',' + px(org) + ',0) scale(' + k.toFixed(5) + ')';
        menu.style.opacity = (1 - seg(p, 0.89, 0.97)).toFixed(3);
        edge.style.borderRadius = px(rad * k);
      } else {
        // on a phone the sheet grows into the screen, and the eight become the five in its bar
        var s = g.scr,
          on = cl((p - 0.77) / 0.1);
        R = { x: mix(X, s.x, o), y: mix(Y, s.y, o), w: mix(g.wd, s.w, o), h: mix(sheet, s.h, o) };
        menu.style.transform = 'translate3d(0,0,0)';
        menu.style.opacity = (1 - seg(p, 0.86, 0.94)).toFixed(3);
        edge.style.borderRadius = px(mix(18 * u, s.w * 0.13, o));
        dev.style.opacity = on.toFixed(3);
        dev.style.transform = 'scale(' + mix(1.05, 1, ease(on)).toFixed(4) + ')';
        edge.style.visibility = on > 0.99 ? 'hidden' : 'visible';
      }
      edge.style.transform = 'translate3d(' + px(R.x) + ',' + px(R.y) + ',0)';
      edge.style.width = px(R.w);
      edge.style.height = px(R.h);
      off.forEach(function (r) {
        var a = r.f * 90,
          c = Math.cos((a * Math.PI) / 180);
        r.el.style.transform = 'translate3d(' + (g.t ? px(X) : '0') + ',' + px((139 + ys[r.i] * 38) * u + (g.t ? Y - T0 * u : 0)) + ',0)';
        r.a.style.transform = 'perspective(' + px(420 * u) + ') rotateX(' + (-a).toFixed(2) + 'deg)';
        r.b.style.transform = 'translate3d(0,' + px((c - 1) * 38 * u) + ',0) perspective(' + px(420 * u) + ') rotateX(' + a.toFixed(2) + 'deg)';
        r.el.style.setProperty('--sh', r.f.toFixed(3));
        r.el.style.visibility = r.f > 0.995 ? 'hidden' : 'visible';
      });
      kept.forEach(function (r) {
        var row = ys[r.i] + (r.k === 'orders' ? -2 * s1 : r.k === 'messages' ? s1 - s2 : r.k === 'listings' ? s1 + s2 : 0),
          yy = 139 + row * 38,
          st = r.el.style;
        st.setProperty('--new', fresh.toFixed(3));
        if (held[r.k] !== undefined) {
          st.setProperty('--held', held[r.k].toFixed(3));
          st.zIndex = held[r.k] > 0.01 ? 3 : '';
          r.row = row;
        }
        if (r.k === 'home') st.setProperty('--re', reA.toFixed(3));
        if (r.k === 'insights') st.setProperty('--re', reB.toFixed(3));
        if (r.k === 'home') st.setProperty('--lift', seg(p, 0.55, 0.61).toFixed(3));
        if (!g.t) {
          if (r.k === 'settings') yy = mix(yy, 904, o);
          st.transform = 'translate3d(0,' + px(yy * u) + ',0)';
        } else {
          var ic = $('.ic', r.el),
            q = cl(o * 1.25 - r.to * 0.03),
            scr = g.scr,
            fx = X + 30.5 * u,
            fy = Y + (yy - T0) * u,
            tx = scr.x + (TABS[r.k] / 402) * scr.w,
            ty = scr.y + (827 / 874) * scr.h,
            e = ease(cl(q));
          st.transform = 'translate3d(' + px(X) + ',' + px(fy) + ',0)';
          ic.style.transform = 'translate3d(' + px((tx - fx) * e) + ',' + px((ty - fy) * e) + ',0) scale(' + mix(1, (20 * scr.w) / 402 / (21 * u), e).toFixed(3) + ')';
          if (r.to > 3) ic.style.opacity = (fresh * (1 - e)).toFixed(3);
          all('.mr__l,b,.car', r.el).forEach(function (z) {
            z.style.opacity = (z.classList.contains('mr__l') ? 1 - cl(o * 4) : fresh * (1 - cl(o * 4))).toFixed(3);
          });
          if (r.k === 'home') st.setProperty('--lift', (seg(p, 0.55, 0.61) * (1 - cl(o * 5))).toFixed(3));
        }
      });
      // the cursor that does the sorting: in, down with orders, across to messages, and away
      var O = kept[3].row,
        M = kept[2].row,
        go = seg(p, 0.475, 0.49),
        cy = 139 + 38 * mix(O, M, go) + 4,
        c0 = seg(p, 0.36, 0.41),
        c1 = seg(p, 0.545, 0.6);
      cur.style.opacity = (cl(c0 * 2) * (1 - c1)).toFixed(3);
      cur.style.transform = 'translate3d(' + px((g.t ? X + g.wd * 0.3 : 0) + (172 + (1 - c0) * 90 + c1 * 50) * u) + ',' + px(cy * u + (g.t ? Y - T0 * u : 0) + (1 - c0) * 70 * u + c1 * 30 * u) + ',0) scale(' + (1 - 0.12 * Math.max(held.orders, held.messages)).toFixed(3) + ')';
      el.style.setProperty('--fold-one', cl(gone - 3).toFixed(3)); // two figures become one
      nums.forEach(function (n, i) {
        var z = i - gone;
        n.style.transform = 'translate3d(0,' + (z * 100).toFixed(2) + '%,0)';
        n.style.visibility = Math.abs(z) < 1 ? 'visible' : 'hidden';
      });
      var b = seg(p, 0.52, 0.58),
        out = seg(p, 0.65, 0.74);
      w[0].style.opacity = (1 - cl(b * 2.2)).toFixed(3);
      w[0].style.transform = 'translate3d(0,' + (-b * 24).toFixed(1) + 'px,0)';
      w[1].style.opacity = cl(b * 2.2 - 1.2).toFixed(3);
      w[1].style.transform = 'translate3d(0,' + ((1 - b) * 24).toFixed(1) + 'px,0)';
      [
        [-1, 0, 0.14, 0.18],
        [0.18, 0.22, 0.52, 0.55],
        [0.55, 0.59, 2, 3],
      ].forEach(function (c, i) {
        caps[i].style.opacity = (cl((p - c[0]) / (c[1] - c[0])) * (1 - cl((p - c[2]) / (c[3] - c[2])))).toFixed(3);
      });
      capsBox.style.transform = 'translate3d(0,' + px(-(1 - seg(p, 0.52, 0.58)) * g.lag) + ',0)'; // the first line is shorter than the second
      say.style.opacity = (1 - out).toFixed(3);
      say.style.transform = 'translate3d(0,' + (-out * 60).toFixed(1) + 'px,0)';
      var i2 = g.t ? seg(p, 0.76, 0.88) : seg(p, 0.78, 0.91);
      end.style.opacity = i2.toFixed(3);
      end.style.transform = 'translate3d(0,' + ((1 - i2) * (g.t ? 10 : 34)).toFixed(1) + 'px,0)';
    }
    function hold(p, a, b) {
      return cl((p - a) / 0.018) * (1 - cl((p - b) / 0.018));
    }
    return { el: el, pin: pin, size: size, draw: draw, rest: 1 };
  })();

  /* ---------- the desk and the pocket ---------- */
  var desk = (function () {
    if (!$('.desk')) return; // not in the short version
    var el = $('.desk'),
      pin = $('.et-pin', el),
      win = $('.desk__w', el),
      pho = $('.desk__p', el),
      scr = $('.scr', pho),
      a = $('.desk__a', el),
      b = $('.desk__b', el),
      caps = $('.swap', el),
      chips = all('.chip-fly', el),
      G = {};
    function size() {
      G.t = tall();
      var s = at(scr, pin);
      G.to = { x: s.x + (32 / 1206) * s.w, y: s.y + (184 / 1206) * s.w, w: (1142 / 1206) * s.w, h: (234 / 1206) * s.w };
      if (G.t) {
        var cw = s.w * 0.98;
        G.from = [0, 1].map(function () {
          return { x: innerWidth + 20, y: G.to.y + s.h * 0.2, w: cw, h: cw * 0.384 };
        });
        G.r = 14;
      } else {
        var w = at(win, pin),
          k = w.w / 1440;
        G.from = [320, 684].map(function (x) {
          return { x: w.x + x * k, y: w.y + 228 * k, w: 352 * k, h: 135 * k };
        });
        G.r = 12 * k;
      }
    }
    function fly(c, f, t) {
      var o = G.to,
        e = ease(t),
        w = mix(f.w, o.w, e),
        h = mix(f.h, o.h, e),
        turned = ease(cl((t - 0.22) / 0.56)),
        s = c.style;
      s.visibility = t > 0.001 && t < 0.999 ? 'visible' : 'hidden';
      s.transform = 'translate3d(' + px(mix(f.x, o.x, e)) + ',' + px(mix(f.y, o.y, e) - Math.sin(e * Math.PI) * (G.t ? 0 : f.w * 0.3)) + ',0) perspective(900px) rotateX(' + (turned * -180).toFixed(2) + 'deg) rotate(' + (Math.sin(e * Math.PI) * -5).toFixed(2) + 'deg)';
      // it turns over once on the way: a card on the desk's side, a banner on the phone's
      c.firstChild.style.visibility = s.visibility === 'visible' && turned < 0.5 ? 'visible' : 'hidden';
      c.lastChild.style.visibility = s.visibility === 'visible' && turned >= 0.5 ? 'visible' : 'hidden';
      s.width = px(w);
      s.height = px(h);
      s.borderRadius = px(mix(G.r, o.h / 2, e));
      var l = Math.sin(cl(t) * Math.PI);
      s.boxShadow = '0 ' + px(10 + 34 * l) + ' ' + px(30 + 60 * l) + ' ' + px(-10) + ' rgb(60 25 0 / ' + (0.12 + 0.4 * l).toFixed(2) + '), 0 0 0 1px rgb(49 43 54 / .1)';
    }
    function draw(p, y) {
      var i = 1 - ease(cl((y - 0.25) / 0.75));
      win.style.transform = i < 0.001 ? 'none' : 'translate3d(' + (-i * 6).toFixed(2) + '%,' + (i * 30).toFixed(2) + '%,0) rotateX(' + (i * 16).toFixed(2) + 'deg)';
      pho.style.transform = i < 0.001 ? 'none' : 'translate3d(' + (G.t ? 0 : i * 20).toFixed(2) + '%,' + (i * 46).toFixed(2) + '%,0) rotateX(' + (i * 16).toFixed(2) + 'deg)';
      var f1 = cl((p - 0.16) / 0.26),
        f2 = cl((p - 0.56) / 0.26);
      fly(chips[0], G.from[0], f1);
      fly(chips[1], G.from[1], f2);
      a.style.opacity = cl((f1 - 0.9) / 0.1).toFixed(3);
      b.style.opacity = cl((f2 - 0.9) / 0.1).toFixed(3);
      turn(caps, p < 0.2 ? 0 : p < 0.6 ? 1 : 2);
    }
    return { el: el, pin: pin, size: size, draw: draw, rest: 1 };
  })();

  /* ---------- Insights, scrolling inside its window ---------- */
  var whole = (function () {
    if (!$('.whole__w')) return; // not in the short version
    var el = $('.whole'),
      pin = $('.et-pin', el),
      ttl = $('.whole__t', el),
      caps = $('.swap', el),
      win = $('.whole__w', el),
      one = $('.wh-1', el),
      two = $('.wh-2', el),
      three = $('.wh-main', two),
      s2 = $('.wh-side--2', el),
      pho = $('.whole__p', el),
      scr = $('.scr', pho),
      long = $('.wh-long', el),
      top = $('.wh-top', el),
      G = {};
    function size() {
      G.t = tall();
      G.h = Math.min(win.offsetHeight, innerHeight - win.offsetTop);
      G.b = top.offsetHeight;
      G.r1 = Math.max(0, one.offsetHeight + G.b - G.h);
      G.r2 = Math.max(0, three.offsetHeight + G.b - G.h);
      G.l = Math.max(0, long.offsetHeight - scr.offsetHeight);
    }
    function draw(p) {
      var up = seg(p, 0.03, 0.24),
        t = seg(p, 0.02, 0.17);
      ttl.style.opacity = (1 - t).toFixed(3);
      ttl.style.transform = 'translate3d(0,' + (-t * 22).toFixed(2) + 'svh,0) scale(' + (1 - t * 0.12).toFixed(3) + ')';
      caps.style.opacity = seg(p, 0.16, 0.26).toFixed(3);
      var move = 'translate3d(0,' + ((1 - up) * 96).toFixed(2) + 'svh,0) scale(' + mix(0.86, 1, up).toFixed(4) + ')';
      if (G.t) {
        pho.style.transform = move;
        long.style.transform = 'translate3d(0,' + px(-G.l * ease(cl((p - 0.3) / 0.62))) + ',0)';
        turn(caps, p < 0.48 ? 0 : p < 0.7 ? 1 : 2);
        return;
      }
      win.style.transform = move;
      one.style.transform = 'translate3d(0,' + px(G.b - G.r1 * ease(cl((p - 0.3) / 0.3))) + ',0)';
      var s = seg(p, 0.64, 0.76);
      two.style.visibility = s > 0.001 ? 'visible' : 'hidden';
      two.style.transform = 'translate3d(0,' + ((1 - s) * 100).toFixed(2) + '%,0)';
      s2.style.opacity = seg(p, 0.68, 0.74).toFixed(3);
      three.style.transform = 'translate3d(0,' + px(G.b - G.r2 * ease(cl((p - 0.84) / 0.14))) + ',0)';
      turn(caps, p < 0.4 ? 0 : p < 0.66 ? 1 : 2);
    }
    return { el: el, pin: pin, size: size, draw: draw, rest: 0.3 };
  })();

  /* ---------- one design, pulled from wide to a phone ---------- */
  var sizes = (function () {
    if (!$('.sizes')) return; // not in the short version
    var el = $('.sizes'),
      pin = $('.et-pin', el),
      box = $('.sizes__s', el),
      sz = $('.sz', el),
      im = all('.sz__c img', el),
      h = $('.sz__h', el),
      big = $('.sizes__n strong', el),
      lines = $('.sizes__n .swap', el),
      ru = $('.ruler', el),
      rv = $('.ruler__v', el),
      ticks = all('span', ru),
      AT = [1440, 900, 640, 480, 390],
      TALL = [0.672, 1.078, 1.515, 2.02, 2.17],
      G = {},
      drag = null;
    function size() {
      G.t = tall();
      G.W = box.offsetWidth;
      G.H = box.offsetHeight - (G.t ? 46 : 0);
      G.n = big.offsetWidth;
      if (!G.t) {
        G.s = Math.min((G.W * 0.94) / 1440, G.H / 760);
        ticks.forEach(function (t) {
          t.style.left = ((+t.dataset.w / 1920) * 100).toFixed(2) + '%';
        });
      }
    }
    // the scroll rests on each size and pulls in between
    function width(p) {
      var x = p * 5 - 0.5,
        i = Math.max(0, Math.min(3, Math.floor(x)));
      return mix(AT[i], AT[i + 1], ease(cl((x - i - 0.25) / 0.5)));
    }
    function at2(w) {
      for (var i = 0; i < 4; i++) if (w >= AT[i + 1]) return (i + 0.75 + 0.5 * (1 - cl((w - AT[i + 1]) / (AT[i] - AT[i + 1])))) / 5;
      return 0.92;
    }
    function draw(p) {
      var w = drag === null ? width(p) : drag,
        W,
        H;
      if (G.t) {
        W = mix(G.W, Math.min(G.W * 0.74, G.H / 2.12), cl((1440 - w) / 1050));
        // as tall as the page is at that width
        for (var n = 0, r = TALL[4]; n < 4; n++)
          if (w >= AT[n + 1]) {
            r = mix(TALL[n + 1], TALL[n], (w - AT[n + 1]) / (AT[n] - AT[n + 1]));
            break;
          }
        H = Math.min(G.H, W * r);
      } else {
        W = w * G.s;
        H = Math.min(G.H, 760 * G.s);
      }
      sz.style.width = px(W);
      sz.style.height = px(H);
      sz.style.transform = 'translate3d(' + px((G.W - W) / (G.t ? 2 : 1e9)) + ',' + px((G.H - H) / 2) + ',0)';
      sz.style.borderRadius = px(mix(18, 34, cl((900 - w) / 510)) * (G.t ? 0.7 : 1));
      var i = w > 1130 ? 0 : w > 755 ? 1 : w > 552 ? 2 : w > 432 ? 3 : 4;
      if (i !== G.i) {
        G.i = i;
        im.forEach(function (g, j) {
          g.classList.toggle('on', j === i);
        });
      }
      var num = Math.round(w).toLocaleString('en-US');
      if (big.textContent !== num) big.textContent = num;
      turn(lines, i);
      if (!G.t) big.parentNode.style.opacity = cl((G.W - W - G.n - 24) / 90).toFixed(3); // it stands in the room the window gives up
      rv.style.transform = 'scaleX(' + (w / 1920).toFixed(4) + ')';
      var lit = w > 1320 ? 1440 : w > 1050 ? 1200 : w > 770 ? 900 : w > 560 ? 640 : w > 435 ? 480 : 390;
      ticks.forEach(function (t) {
        t.classList.toggle('on', +t.dataset.w === lit);
      });
      if (G.say !== lit) {
        G.say = lit;
        h.setAttribute('aria-valuenow', Math.round(w));
        h.setAttribute('aria-valuetext', lit + ' pixels wide');
      }
    }
    function to(w, smooth) {
      if (calm) {
        drag = w;
        draw(0);
        return;
      }
      var r = el.getBoundingClientRect(),
        L = r.height - innerHeight;
      scrollTo({ top: scrollY + r.top + L * at2(w), behavior: smooth ? 'smooth' : 'instant' });
    }
    // pulling the edge moves the scroll with it, so the two never disagree
    h.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      e.preventDefault();
      h.setPointerCapture(e.pointerId);
      h.classList.add('on');
      var x0 = e.clientX,
        w0 = drag === null ? width(sizes.p) : drag,
        k = G.t ? 1050 / (G.W * 0.13 + 60) : 1 / G.s,
        w = w0;
      var mv = function (m) {
          w = Math.max(390, Math.min(1440, w0 + (m.clientX - x0) * k));
          drag = w;
          draw(sizes.p);
        },
        up = function () {
          h.classList.remove('on');
          h.removeEventListener('pointermove', mv);
          h.removeEventListener('pointerup', up);
          h.removeEventListener('pointercancel', up);
          // let go, and it settles on the nearest size
          var n = AT.reduce(function (a, b) {
              return Math.abs(b - w) < Math.abs(a - w) ? b : a;
            }),
            t0 = 0,
            a = w,
            i = AT.indexOf(n);
          if (calm) return;
          var r = el.getBoundingClientRect(),
            L = r.height - innerHeight;
          scrollTo({ top: scrollY + r.top + L * ((i + 0.5) / 5), behavior: 'instant' });
          (function step(t) {
            t0 = t0 || t;
            var q = cl((t - t0) / 420);
            drag = mix(a, n, 1 - Math.pow(1 - q, 4));
            draw(sizes.p);
            if (q < 1) requestAnimationFrame(step);
            else {
              drag = null;
              sizes.p = sizes.q = (i + 0.5) / 5;
            }
          })(performance.now());
        };
      h.addEventListener('pointermove', mv);
      h.addEventListener('pointerup', up);
      h.addEventListener('pointercancel', up);
    });
    h.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1, Home: 9, End: -9 }[e.key];
      if (!d) return;
      e.preventDefault();
      var i = Math.max(0, Math.min(4, (G.i || 0) + d));
      if (calm) {
        drag = AT[i];
        return draw(0);
      }
      var r = el.getBoundingClientRect(),
        L = r.height - innerHeight;
      scrollTo({ top: scrollY + r.top + L * ((i + 0.5) / 5), behavior: 'smooth' });
    });
    return { el: el, pin: pin, size: size, draw: draw, rest: 0 };
  })();

  /* ---------- the loop ---------- */
  var night = $('.night'),
    S = [fold, desk, whole, sizes].filter(Boolean),
    run = 0,
    first = true;
  function tick() {
    run = 0;
    var busy = false,
      H = innerHeight;
    S.forEach(function (s) {
      var r = s.el.getBoundingClientRect(),
        L = r.height - s.pin.offsetHeight,
        h = parseFloat(s.el.style.getPropertyValue('--hd')) || 0, // what scrolls by before the scene holds (study.js)
        q = cl((-r.top - h) / L),
        y = cl((H - r.top) / H),
        v = r.bottom > -H * 0.3 && r.top < H * 1.3;
      if (first || s.p === undefined) {
        s.p = q;
        s.y = y;
      } else if (!v) {
        if (!s.v) return;
        s.p = q;
        s.y = y;
      } else {
        var a = q - s.p,
          b = y - s.y;
        s.p += a * 0.16;
        s.y += b * 0.16;
        if (Math.abs(a) > 0.0003 || Math.abs(b) > 0.0006) busy = true;
        else {
          s.p = q;
          s.y = y;
        }
      }
      s.v = v;
      s.draw(s.p, s.y);
    });
    first = false;
    if (!night) return void (busy && kick());
    var n = night.getBoundingClientRect();
    document.documentElement.classList.toggle('on-dusk', n.top < 24 && n.bottom > 60);
    if (busy) kick();
  }
  function kick() {
    if (!run) run = requestAnimationFrame(tick);
  }
  function fit() {
    S.forEach(function (s) {
      s.size();
      if (calm) s.draw(s.rest, 1);
    });
    first = true;
    if (!calm) kick();
  }
  fit();
  var wide = innerWidth,
    high = innerHeight;
  addEventListener('resize', function () {
    // a phone's bars coming and going is not a new size
    if (innerWidth === wide && Math.abs(innerHeight - high) < 120 && matchMedia('(hover: none)').matches) return;
    wide = innerWidth;
    high = innerHeight;
    fit();
  });
  if (document.fonts) document.fonts.ready.then(fit);
  addEventListener('load', fit);
  if (!calm) addEventListener('scroll', kick, { passive: true });

  /* ---------- five page types ---------- */
  (function () {
    if (!$('[data-kinds]')) return; // not in the short version
    var el = $('[data-kinds]'),
      d = $('.kd', el),
      li = all('.nums li', el),
      T = 3200,
      i = 0,
      t0 = 0,
      on = false,
      held = false;
    function pick(n) {
      i = n;
      d.dataset.k = n;
      li.forEach(function (l, j) {
        l.classList.toggle('on', j === n);
        var b = l.firstChild;
        j === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
        b.style.setProperty('--f', j === n && held ? 1 : 0);
      });
    }
    li.forEach(function (l, n) {
      l.firstChild.addEventListener('click', function () {
        held = true;
        pick(n);
      });
    });
    if (calm) return;
    new IntersectionObserver(
      function (e) {
        var was = on;
        on = e[0].isIntersecting;
        if (on && !was) {
          t0 = 0;
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 },
    ).observe(d);
    function step(t) {
      if (!on || held) return;
      t0 = t0 || t;
      var f = (t - t0) / T;
      if (f >= 1) {
        t0 = t;
        pick((i + 1) % 5);
        f = 0;
      }
      li[i].firstChild.style.setProperty('--f', f.toFixed(3));
      requestAnimationFrame(step);
    }
  })();

  /* ---------- a seller's morning ---------- */
  (function () {
    if (!$('[data-day]')) return; // not in the short version
    var el = $('[data-day]'),
      ph = $('.ph', el),
      sc = {},
      left = { ship: 4, reply: 3, renew: 2 },
      timers = [],
      typing = 0;
    all('.sc', el).forEach(function (s) {
      sc[s.dataset.sc] = s;
    });
    var VOICE = {
        print: 'Can you start by printing my shipping labels that need to go out today? I’ll need to grab those before my first meeting…',
        msgs: 'Can you draft a response to all my urgent messages?',
      },
      DONE = { ship: ['Labels printed', 'All four ready to go'], reply: ['Replies sent', 'Alex, Eli and Jenn'], renew: ['Listings renewed', 'Back in the shop'] },
      DRAFT = 'Hey Alex! I am so sorry about your order arriving late. That is not up to our standard at Leather Works.\n\nIt looks like your order is taking longer than expected due to the number of incoming orders I have. You should have your order by Friday at the latest.';
    function say(k) {
      all('.day__now p', el).forEach(function (p) {
        p.classList.toggle('on', p.dataset.k === k);
      });
      $('[data-live]', el).textContent = $('.day__now p.on', el).textContent;
    }
    function later(f, ms) {
      timers.push(setTimeout(f, ms));
    }
    function show(k, focus) {
      timers.forEach(clearTimeout);
      timers = [];
      ph.dataset.on = k;
      Object.keys(sc).forEach(function (n) {
        if (n !== 'home') sc[n].classList.toggle('on', n === k);
        sc[n].inert = n !== k;
        if (n !== k) sc[n].classList.remove('is-said');
      });
      (focus || ph).focus({ preventScroll: true });
    }
    // an answer arrives a word at a time
    function speak(p, each, done) {
      if (!p.words) {
        p.words = p.textContent.split(' ');
        p.innerHTML = p.words
          .map(function (w) {
            return '<span>' + w + '</span>';
          })
          .join(' ');
      }
      if (calm) each = 0; // all at once, with time left to read it
      var s = all('span', p),
        me = ++typing;
      s.forEach(function (x) {
        x.className = '';
      });
      s.forEach(function (x, i) {
        later(function () {
          if (me !== typing) return;
          x.classList.add('on');
          if (i > 3) s[i - 4].classList.add('off');
        }, i * each);
      });
      later(done, s.length * each + (calm ? 900 : 260));
    }
    var next = 'print';
    // on a small screen, bring the whole phone up before it answers
    function lift() {
      var r = ph.getBoundingClientRect(),
        d = r.bottom + 14 - (innerHeight - 84);
      if (d > 4 && tall()) scrollTo({ top: scrollY + d, behavior: calm ? 'instant' : 'smooth' });
    }
    function ask(k) {
      next = k;
      lift();
      var v = $('.vo', el);
      v.words = 0;
      v.textContent = VOICE[k];
      show('voice', $('[data-stop]', el));
      say('ask');
      later(function () {
        speak(v, 105, function () {
          later(answer, 900);
        });
      }, 350);
    }
    function answer() {
      var s = sc[next],
        p = $('.an__p', s);
      show(next);
      $('.rail', s).scrollLeft = 0;
      say(next === 'print' ? 'answer' : 'msgs');
      later(function () {
        speak(p, 34, function () {
          s.classList.add('is-said');
          $('.b1', s).focus({ preventScroll: true });
        });
      }, 250);
    }
    $('[data-stop]', el).addEventListener('click', answer);
    $('[data-ask]', el).addEventListener('click', function () {
      if (left.ship) ask('print');
      else if (left.reply) ask('msgs');
      else if (left.renew) say('two');
      else reset();
    });
    function total() {
      return left.ship + left.reply + left.renew;
    }
    function roll(e, n) {
      if (e.textContent === '' + n) return;
      e.textContent = n;
      if (!calm && e.animate)
        e.animate(
          [
            { transform: 'translateY(60%)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' },
        );
    }
    function count() {
      var n = total();
      roll($('[data-count9]', el), n || 'no');
      roll($('[data-left]', el), n);
      $('[data-unit]', el).textContent = n === 1 ? 'task' : 'tasks';
      Object.keys(left).forEach(function (k) {
        var t = $('[data-task="' + k + '"]', el);
        t.classList.toggle('is-ok', !left[k]);
      });
      Object.keys(DONE).forEach(function (k) {
        var t = $('[data-task="' + k + '"] .tk__t', el);
        t.was = t.was || t.innerHTML;
        t.innerHTML = left[k] ? t.was : '<strong>' + DONE[k][0] + '</strong><small>' + DONE[k][1] + '</small>';
      });
      $('[data-ask]', el).setAttribute('aria-label', n ? 'Ask the assistant' : 'Start the morning again');
      el.classList.toggle('is-done', !n);
      // the chart after it knows who cleared the morning
      var said = $('[data-cleared]');
      if (said) said.textContent = n ? 'Two sentences and three taps cleared the morning.' : 'You cleared the morning with two sentences and three taps.';
      return n;
    }
    function home() {
      show('home', $('[data-ask]', el));
      later(function () {
        var n = count();
        say(!n ? 'done' : left.ship ? 'start' : left.reply ? (left.renew ? 'five' : 'six') : 'two');
      }, 420);
    }
    function clear(k) {
      left[k] = 0;
      home();
    }
    $('[data-yes="print"]', el).addEventListener('click', function () {
      var s = sc.orders,
        li = all('li', s),
        w = $('[data-printing]', s);
      s.classList.remove('is-ok');
      s.style.setProperty('--done', 0);
      w.textContent = 'Printing…';
      li.forEach(function (l) {
        l.classList.remove('is-ok');
      });
      show('orders');
      say('printing');
      li.forEach(function (l, i) {
        later(
          function () {
            l.classList.add('is-ok');
            s.style.setProperty('--done', (i + 1) / 4);
          },
          700 + i * 480,
        );
      });
      later(function () {
        w.textContent = 'Printed';
        s.classList.add('is-ok');
      }, 2500);
      later(function () {
        clear('ship');
      }, 3500);
    });
    $('[data-yes="reply"]', el).addEventListener('click', function () {
      var s = sc.draft,
        p = $('.dr__p', s),
        i = 0,
        me = ++typing;
      p.textContent = '';
      $('.dr', s).classList.remove('is-sent');
      show('draft');
      say('draft');
      (function type() {
        if (me !== typing) return;
        i = calm ? DRAFT.length : i + 4;
        p.textContent = DRAFT.slice(0, i);
        if (i < DRAFT.length) later(type, 22);
        else {
          s.classList.add('is-said');
          $('[data-send]', s).focus({ preventScroll: true });
        }
      })();
    });
    $('[data-send]', el).addEventListener('click', function () {
      typing++;
      $('.dr', sc.draft).classList.add('is-sent');
      later(function () {
        clear('reply');
      }, 750);
    });
    // the other answers are real ones too: each gets a reason, and the yes gets a nudge
    all('[data-say]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        say(b.dataset.say);
        var box = b.parentNode;
        box.classList.remove('is-nudged');
        void box.offsetWidth;
        box.classList.add('is-nudged');
      });
    });
    all('[data-task]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.task;
        if (!left[k]) return;
        if (k === 'ship') ask('print');
        else if (k === 'reply') ask('msgs');
        else {
          left.renew = 0;
          var n = count();
          say(!n ? 'done' : left.ship ? 'start' : 'six');
        }
      });
    });
    function reset() {
      left = { ship: 4, reply: 3, renew: 2 };
      count();
      say('start');
    }
  })();

  /* ---------- sort a seller's menu ---------- */
  (function () {
    if (!$('[data-sort]')) return; // not in the short version
    var el = $('[data-sort]'),
      box = $('.sort__s', el),
      cards = all('.cd[data-to]', el),
      one = $('.cd--one', el),
      tray = { work: $('[data-tray="work"]', el), shop: $('[data-tray="shop"]', el) },
      again = $('[data-again]', el),
      now = $('.sort__now', el),
      at = 0, // which card is on top
      held = null,
      busy = 0,
      done = false;
    function say(k, extra) {
      var p;
      all('[data-k]', el).forEach(function (x) {
        x.classList.toggle('on', x.dataset.k === k);
        if (x.dataset.k === k) p = x;
      });
      $('[data-live]', el).textContent = (extra || '') + p.textContent;
    }
    // every place comes from here: the two trays, the deck between them, each card in its tray, and Insights at the end
    function lay() {
      var c = cards[0].offsetWidth,
        W = box.offsetWidth,
        small = matchMedia('(max-width: 767px), (min-height: 541px) and (orientation: portrait)').matches,
        g = small ? 10 : W * 0.022,
        head = small ? 42 : 60,
        up0 = done ? 0 : now.offsetHeight + (small ? 16 : 0), // the line about each card sits right above the deck
        T = {},
        n = { work: 0, shop: 0 };
      if (small) {
        var tw = (W - g) / 2,
          th = tw + 66,
          ih = (W - 16) * 0.645 + head + 8,
          k3 = (W - 16 - g * 2) / 3 / c;
        box.style.height = px(Math.max(up0 + c * 1.08 + 14 + th, ih + g + head + c * k3 + 14));
        T.shop = done ? [0, 0, W, ih] : [tw + g, up0 + c * 1.08 + 14, tw, th];
        T.work = done ? [0, ih + g, W, head + c * k3 + 14] : [0, up0 + c * 1.08 + 14, tw, th];
      } else {
        box.style.height = '';
        var H = box.offsetHeight,
          w = (W - c * 1.16 - g * 2) / 2;
        T.work = [0, 0, w, H];
        T.shop = done ? [w + g, 0, W - w - g, H] : [W - w, 0, w, H];
        lay.old = [W - w, 0, w, H];
      }
      Object.keys(T).forEach(function (k) {
        var t = tray[k].style;
        t.left = px(T[k][0]);
        t.top = px(T[k][1]);
        t.width = px(T[k][2]);
        t.height = px(T[k][3]);
        // an outline waits where the first card will land
        var gk = Math.min(0.92, (T[k][2] - (small ? 16 : 36)) / c, (T[k][3] - head - 14) / (c * 1.44));
        t.setProperty('--gw', px(c * gk));
        t.setProperty('--gy', px(head));
        tray[k].classList.toggle('has', cards.some(function (d) {
          return d.in === k;
        }));
      });
      cards.forEach(function (d, i) {
        var x,
          y,
          r = 0,
          k = 1,
          t = T[d.in];
        if (d.in) {
          if (done && d.in === 'shop' && !small) t = lay.old;
          k = Math.min(0.92, (t[2] - (small ? 16 : 36)) / c, (t[3] - head - 14) / (c * 1.44));
          var s = n[d.in]++;
          if (small && done && d.in === 'work') {
            k = k3;
            x = 8 + s * (c * k + g);
            y = t[1] + head;
          } else {
            x = t[0] + (t[2] - c * k) / 2;
            y = t[1] + head + (done && d.in === 'shop' ? 1 : s) * c * k * 0.22;
          }
          d.style.zIndex = 10 + s;
          d.style.opacity = done && d.in === 'shop' ? 0 : 1;
        } else {
          var q = i - at;
          k = 1 - q * 0.03;
          x = (W - c * k) / 2;
          y = (small ? up0 : up0 + (box.offsetHeight - up0 - c) / 2) + q * c * 0.04;
          r = q ? (q % 2 ? 3.6 : -3) * (1 - q * 0.1) : 0;
          d.style.zIndex = 40 - i;
          d.style.opacity = q > 3 ? 0 : 1;
        }
        d.spot = [x, y];
        d.classList.toggle('is-top', !done && !d.in && i === at);
        put(d, x, y, r, k);
      });
      // Insights opens out of the pile, to the width of its tray
      var o = small ? [0, 0, W, ih] : [T.work[2] + g, 0, W - T.work[2] - g, H],
        m = small ? 8 : 18,
        ow = o[2] - m * 2,
        oh = small ? o[3] - head - m : Math.min(o[3] - head - m, ow * 0.49), // down to the end of its charts
        up = small ? 0 : (o[3] - head - m - oh) / 2,
        f = small ? T.shop : lay.old,
        k0 = (f[2] * 0.7) / ow;
      one.style.width = px(ow);
      one.style.height = px(oh);
      if (done) put(one, o[0] + m, o[1] + head + up, 0, 1);
      else put(one, f[0] + f[2] * 0.15, f[1] + f[3] * 0.34, 0, k0);
      one.style.opacity = done ? 1 : 0;
      one.setAttribute('aria-hidden', !done);
    }
    function put(d, x, y, r, k) {
      d.style.transform = 'translate3d(' + px(x) + ',' + px(y) + ',0) rotate(' + r.toFixed(2) + 'deg) scale(' + k.toFixed(4) + ')';
    }
    function near(k) {
      tray.work.classList.toggle('is-near', k === 'work');
      tray.shop.classList.toggle('is-near', k === 'shop');
    }
    function names() {
      var d = cards[at];
      Object.keys(tray).forEach(function (k) {
        tray[k].setAttribute('aria-label', (d ? 'Put ' + d.dataset.n + ' in: ' : '') + $('.tr__l', tray[k]).textContent);
        tray[k].disabled = done;
      });
    }
    function next() {
      busy = 0;
      if (at >= cards.length) {
        done = true;
        el.classList.add('is-done');
        again.hidden = false;
        say('done', 'Three became one. ');
        names();
        lay();
        if (tray.work === document.activeElement || tray.shop === document.activeElement) again.focus({ preventScroll: true });
      } else names();
    }
    function choose(k) {
      if (busy || done) return;
      var d = cards[at],
        right = d.dataset.to === k,
        last = at === cards.length - 1;
      busy = 1;
      el.classList.add('is-on');
      near('');
      d.in = k;
      at++;
      lay();
      if (right) {
        if (!last) say(k, d.dataset.n + '. ');
        setTimeout(next, last ? (calm ? 0 : 900) : 260);
        return;
      }
      // it goes where they put it, then where sellers did
      d.classList.add('is-no');
      say(k === 'work' ? 'not-work' : d.dataset.c === 'listings' ? 'not-list' : 'not-shop', d.dataset.n + '. ');
      setTimeout(
        function () {
          d.classList.remove('is-no');
          d.in = d.dataset.to;
          lay();
          setTimeout(next, last ? (calm ? 0 : 1900) : 420);
        },
        calm ? 0 : 1050,
      );
    }
    tray.work.addEventListener('click', function () {
      choose('work');
    });
    tray.shop.addEventListener('click', function () {
      choose('shop');
    });
    el.addEventListener('keydown', function (e) {
      if (done || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      choose(e.key === 'ArrowLeft' ? 'work' : 'shop');
    });
    again.addEventListener('click', function () {
      cards.forEach(function (d) {
        d.in = '';
      });
      at = 0;
      done = false;
      el.classList.remove('is-done');
      again.hidden = true;
      say('start');
      names();
      lay();
      tray.work.focus({ preventScroll: true });
    });
    cards.forEach(function (d) {
      d.addEventListener('pointerdown', function (e) {
        if (e.button || busy || !d.classList.contains('is-top')) return;
        d.setPointerCapture(e.pointerId);
        held = { x: e.clientX, y: e.clientY, d: 0, t: e.timeStamp };
        d.classList.add('is-held');
        el.classList.add('is-on', 'is-drag');
      });
      d.addEventListener('pointermove', function (e) {
        if (!held || !d.classList.contains('is-held')) return;
        var x = e.clientX - held.x,
          y = e.clientY - held.y;
        held.v = x / Math.max(1, e.timeStamp - held.t);
        held.d = x;
        put(d, d.spot[0] + x, d.spot[1] + y, cl(Math.abs(x) / 300) * (x < 0 ? -9 : 9), 1);
        near(Math.abs(x) > Math.min(90, box.offsetWidth * 0.09) ? (x < 0 ? 'work' : 'shop') : '');
      });
      function up(e) {
        if (!held || !d.classList.contains('is-held')) return;
        var x = held.d,
          far = Math.abs(x) > Math.min(90, box.offsetWidth * 0.09) || (Math.abs(held.v || 0) > 0.5 && Math.abs(x) > 24);
        held = null;
        d.classList.remove('is-held');
        el.classList.remove('is-drag');
        near('');
        if (far && e.type === 'pointerup') choose(x < 0 ? 'work' : 'shop');
        else lay();
      }
      d.addEventListener('pointerup', up);
      d.addEventListener('pointercancel', up);
    });
    names();
    lay();
    addEventListener('resize', function () {
      el.classList.add('is-still'); // follow the window at once
      lay();
      void box.offsetWidth;
      el.classList.remove('is-still');
    });
  })();
})();
