// wesleyhaines.com: Early work, and one room inside each of its case studies. In each room a screen lifts off the device it was photographed on and turns to face you.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  var $ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, mix = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, out = function (t) { return 1 - Math.pow(1 - t, 3); };
  // rests on each step and moves in between
  var hold = function (p, n) { var x = p * n - 0.5, i = Math.max(0, Math.min(n - 1, Math.floor(x))); return x <= 0 ? 0 : i >= n - 1 ? n - 1 : i + (calm ? Math.round(x - i) : ease(cl((x - i - 0.2) / 0.6))); };
  // where each flat screen lies in its photograph, corner by corner, in % of the picture
  var Q = {"tv":[[1.387,0.298],[95.493,9.864],[99.76,91.802],[5.547,95.962]],"order":[[0.974,19.117],[11.646,4.817],[43.055,25.951],[32.338,40.044]],"pick":[[29.314,13.614],[39.98,-0.686],[71.068,20.23],[60.35,34.324]],"pay":[[44.134,27.62],[58.979,37.488],[36.908,66.816],[21.951,56.835]],"pack":[[48.408,54.531],[63.268,64.46],[41.165,93.821],[26.272,83.849]],"deliver":[[49.864,52.356],[60.53,38.055],[91.618,58.972],[80.9,73.065]],"grapes":[[84.184,7.081],[99.01,16.98],[76.965,46.348],[62.067,36.371]],"tab":[[17.902,32.966],[65.039,6.12],[82.287,53.657],[34.621,81.593]]};
  var M = { x: 0, y: 0, tx: 0, ty: 0 }, W, H, small;
  // the matrix that takes a flat w x h piece onto four corners
  function onto(w, h, q) {
    var a = q[0], b = q[1], c = q[2], d = q[3];
    var dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1];
    var k = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / k, f = (dx1 * sy - sx * dy1) / k;
    return 'matrix3d(' + [(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + f * d[0]) / h, (d[1] - a[1] + f * d[1]) / h, 0, f / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map(function (v) { return +v.toFixed(9); }).join() + ')';
  }
  // a piece facing you, leaning by rx, ry degrees
  function face(cx, cy, w, h, rx, ry, rz) {
    var P = 1700, r = Math.PI / 180, A = Math.cos(rx * r), B = Math.sin(rx * r), C = Math.cos(ry * r), D = Math.sin(ry * r), E = Math.cos((rz || 0) * r), F = Math.sin((rz || 0) * r);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (s) {
      var x0 = (s[0] * w) / 2, y0 = (s[1] * h) / 2, x = x0 * E - y0 * F, y = x0 * F + y0 * E, z = -x * D + y * B, k = P / (P - z);
      return [cx + x * C * k, cy + y * A * k];
    });
  }
  function inPhoto(k, b) { return Q[k].map(function (p) { return [b.x + (p[0] / 100) * b.w, b.y + (p[1] / 100) * b.h]; }); }
  function between(A, B, t) { return A.map(function (a, i) { return [mix(a[0], B[i][0], t), mix(a[1], B[i][1], t)]; }); }

  var R = $('[data-room]').map(function (el) {
    var r = { el: el, t: el.dataset.room, n: +el.dataset.n, p: null, y: 0, lift: {}, cur: -1 };
    r.pin = el.querySelector('.room__pin'); r.photo = el.querySelector('.photo'); r.word = el.querySelector('.room__word'); r.open = el.querySelector('.room__open');
    r.text = $('.room__line,.room__when', el); r.go = $('[data-go]', el); r.rail = el.querySelector('.rail'); r.notes = $('.note', el);
    $('[data-lift]', el).forEach(function (l) { r.lift[l.dataset.lift] = { el: l }; });
    r.g = $('.ground', el); r.amb = $('.amb', el); r.ambs = el.querySelector('.ambs'); r.ring = el.querySelector('.ring'); r.jobs = $('.job', el); r.iso = $('.iso', el); r.q = $('.queue li', el); r.chute = el.querySelector('.chute'); r.ask = $('.wish', el);
    r.go.forEach(function (b) { b.addEventListener('click', function () { step(r, +b.dataset.go); }); });
    return r;
  });
  var cover = document.querySelector('.ecover'), pieces = $('.piece'), title = $('.ecover__t span'), list = document.querySelector('.ecover__l'), cp = null;
  var tv = document.querySelector('.piece--play'), tvc = null;
  var A0 = 0.12, A1 = 0.3; // the opening of a room, then the lift, then its steps

  function step(r, i) {
    var b = r.el.getBoundingClientRect(), L = b.height - H;
    scrollTo({ top: scrollY + b.top + L * (A1 + (1 - A1) * ((i + 0.5) / r.n)), behavior: calm ? 'auto' : 'smooth' });
  }
  R.forEach(function (r) {
    r.el.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, t = e.target.closest('[data-go]');
      if (!d || !t) return;
      e.preventDefault();
      var j = Math.max(0, Math.min(r.n - 1, +t.dataset.go + d)), set = $('[data-go]', t.parentNode);
      if (set[j]) set[j].focus({ preventScroll: true });
      step(r, j);
    });
  });

  function size(l, w, h) { l.w = w; l.h = h; l.el.style.width = w + 'px'; l.el.style.height = h + 'px'; }
  function fit(el, w, h) { el.style.fontSize = '100px'; var s = Math.min((w / el.offsetWidth) * 100, h); el.style.fontSize = s.toFixed(1) + 'px'; return s; }
  function lay() {
    W = root.clientWidth; H = R[0].pin.offsetHeight; small = W < 1100 && H > W;
    var low = H < 560, short = small && H < 760; // a phone with its browser bars showing
    var mid = function (h) { return low ? H * 0.46 - h / 2 : Math.max(76, H * 0.44 - h / 2); };
    R.forEach(function (r) {
      var a, t, w;
      if (r.t === 'play') {
        w = small ? Math.min(W * 0.88, H * 0.42, (H * (short ? 0.7 : 0.65) - 205) / 0.984) : Math.min(W * 0.4, H * 0.67, low ? H : (H - 304) / 0.984);
        r.b = { w: w, h: w * 0.984, x: small ? (W - w) / 2 : W * 0.765 - w / 2, y: small ? H * (short ? 0.31 : W > 600 ? 0.39 : 0.35) : mid(w * 0.984) };
        w = small ? W - 32 : low ? Math.min(W * 0.5, H * 1.15) : Math.min(W * 0.72, H * 0.6 * (16 / 9));
        r.to = { w: w, h: (w * 9) / 16, x: low ? W * 0.09 + w / 2 : W / 2, y: (small ? H * (short ? 0.27 : 0.31) : low ? 64 : H * 0.105) + (w * 9) / 32 }; size(r.lift.tv, r.to.w, r.to.h);
        r.el.style.setProperty('--below', r.to.y + r.to.h / 2 + 'px'); r.el.style.setProperty('--wide', w + 'px');
      } else if (r.t === 'shop') {
        w = small ? Math.min(W * 0.97, H * 0.5, (H * 0.64 - 205) / 0.755) : Math.min(W * 0.48, H * 0.9);
        r.b = { w: w, h: w * 0.755, x: small ? (W - w) / 2 : W * 0.755 - w / 2, y: small ? H * 0.36 : mid(w * 0.755) };
        var h = small ? Math.min(H - 92 - 76 - H * 0.145 * 1.12 - 98, W * 1.34) - (short ? 0 : 6) : H * (low ? 0.66 : 0.76); r.to = { h: h, w: (h * 602) / 1219, x: small ? W * 0.5 : Math.min(W * (low ? 0.66 : 0.715), W - 142 - Math.min(84, W * 0.05) - (h * 301) / 1219), y: small ? H - 92 - h / 2 : H * (low ? 0.49 : 0.485) };
        Object.keys(r.lift).forEach(function (k) { size(r.lift[k], r.to.w, r.to.h); });
        r.rail.style.left = r.to.x + r.to.w / 2 + (small ? (W - r.to.w) / 4 : Math.min(84, W * 0.05)) + 'px'; r.rail.style.top = r.to.y - r.to.h * (small ? 0.42 : low ? 0.27 : 0.36) + 'px'; r.rail.style.height = (r.rh = r.to.h * (small ? 0.84 : low ? 0.7 : 0.72)) + 'px';
        var room = small ? W - 40 : r.to.x - r.to.w / 2 - W * 0.0625 - W * 0.05;
        r.jobs.forEach(function (j) { if (!small) j.style.width = room + 'px'; else j.style.width = ''; fit(j.firstChild, room, small ? H * 0.145 : H * 0.42); });
      } else {
        w = small ? Math.min(W * 1.08, H * 0.52, (H * 0.64 - 232) / 0.7197) : Math.min(W * 0.47, H * 0.88);
        r.b = { w: w, h: w * 0.7197, x: small ? (W - w) / 2 : W * 0.75 - w / 2, y: small ? H * 0.36 : mid(w * 0.7197) };
        w = small ? Math.min(W - 24, H * 0.47) : Math.min(W * 0.465, H * (low ? 0.66 : 0.7) * 1.304);
        r.to = { w: w, h: w / 1.304, x: small ? W / 2 : W - W * (low ? 0.1 : 0.055) - w / 2, y: small ? 78 + w / 2.608 : H * (low ? 0.49 : 0.465) }; size(r.lift.tab, r.to.w, r.to.h);
        r.el.style.setProperty('--top', r.to.y - r.to.h / 2 + 'px'); r.el.style.setProperty('--tall', r.to.h + 'px');
        r.el.style.setProperty('--below', r.to.y + r.to.h / 2 + 'px'); r.el.style.setProperty('--left', W - W * (low ? 0.1 : 0.055) - w - W * 0.0625 - W * (low ? 0.03 : 0.045) + 'px');
        r.qh = 0;
      }
      r.photo.style.width = r.b.w + 'px'; r.photo.style.height = r.b.h + 'px';
      fit(r.word, W * (small ? (short && r.t === 'play' ? 0.68 : 0.84) : 0.55), H * (small ? 0.36 : low ? 0.52 : 0.62));
      r.wx = small || r.t !== 'play' ? 0 : W / 2 - r.word.offsetLeft - r.word.offsetWidth / 2;
      r.wh = r.word.offsetHeight;
    });
    R.forEach(function (r) { if (r.q.length) { r.q.forEach(function (l) { l.style.transform = 'none'; }); r.hs = r.q.map(function (l) { return l.offsetHeight; });
      if (!small && !low) { var n = Math.max.apply(0, r.notes.map(function (x) { return x.offsetHeight; })), all = r.hs.slice(0, -1).reduce(function (a, h) { return a + h * 0.38 + 14; }, r.hs[r.hs.length - 1]); r.el.style.setProperty('--tall', Math.max(r.to.h, all + n + 40) + 'px'); } } });
  }
  function put(l, q, o) { l.el.style.transform = onto(l.w, l.h, q); l.el.style.opacity = o === undefined ? 1 : o.toFixed(3); l.el.style.visibility = o !== undefined && o < 0.004 ? 'hidden' : 'visible'; }
  function pick(r, i) {
    if (r.cur === i) return;
    r.cur = i;
    r.go.forEach(function (b) { +b.dataset.go === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    r.pin.dataset.at = i < 0 ? '' : r.jobs[i] ? r.jobs[i].dataset.k : i;
  }
  function swap(L, v, far, dead) { // the words of a step rise out, the next rise in
    L.forEach(function (n, i) { var d = v - i, o = cl(1 - Math.abs(d) * (small ? 4.5 : 2.3)) * dead; n.style.opacity = o.toFixed(3); n.style.transform = 'translate3d(0,' + (-d * far).toFixed(1) + 'px,0)'; n.style.visibility = o < 0.004 ? 'hidden' : 'visible'; });
  }
  function draw(r) {
    var p = r.p, y = r.y, e = calm ? (p > A0 ? 1 : 0) : ease(cl((p - A0) / (A1 - A0))), q = cl((p - A1) / (1 - A1)), v = hold(q, r.n), rise = calm ? 1 : out(cl(y)), b = r.b, t = r.to;
    pick(r, e > 0.6 ? Math.round(v) : -1);
    // the room opens to the edges of the window
    var k = calm ? 1 : ease(cl((y - 0.15) / 0.8)), c0 = 'inset(calc(var(--over, 0px) * ' + (1 - k).toFixed(3) + ') ' + ((1 - k) * 5).toFixed(2) + 'vw round ' + ((1 - k) * 56).toFixed(1) + 'px)';
    r.g[0].style.clipPath = k > 0.999 ? 'none' : c0;
    if (r.ambs) r.ambs.style.clipPath = k > 0.999 ? 'inset(calc(var(--over, 0px) * -1) 0 calc(var(--under, 0px) * -1))' : 'inset(calc(var(--over, 0px) * ' + (-k).toFixed(3) + ') ' + ((1 - k) * 5).toFixed(2) + 'vw 0 round ' + ((1 - k) * 56).toFixed(1) + 'px)';
    var dx = -M.x * 14 * (1 - e), dy = (1 - rise) * H * 0.34 - M.y * 10 * (1 - e), box = { x: b.x + dx, y: b.y + dy, w: b.w, h: b.h }, zoom = 1;
    if (r.t === 'play' && tvc && !calm) {
      var fly = y > 0.001 && y < 1, m = ease(cl((y - 0.06) / 0.9)), s0 = tvc.w / b.w;
      tv.style.visibility = y > 0.001 ? 'hidden' : 'visible';
      if (y < 1) { zoom = mix(s0, 1, m); box.x = mix(tvc.x - M.x * 22, b.x + dx, m); box.y = mix(tvc.y - M.y * 15.4, b.y - M.y * 10 + (small ? r.top : 0), m) - r.top - Math.sin(m * Math.PI) * H * 0.05; }
      box.w *= zoom; box.h *= zoom;
      r.photo.style.zIndex = r.lift.tv.el.style.zIndex = fly ? 2 : '';
      r.photo.style.clipPath = r.lift.tv.el.style.clipPath = y > 0.001 ? '' : 'inset(100%)';
    }
    r.photo.style.transform = 'translate3d(' + (box.x - (b.w * (1 - zoom)) / 2).toFixed(1) + 'px,' + (box.y - (b.h * (1 - zoom)) / 2 + e * H * 0.22).toFixed(1) + 'px,0) scale(' + (zoom * (1 - e * 0.12)).toFixed(4) + ')';
    var o = cl(1 - (e - 0.02) * 3.4); r.photo.style.opacity = o.toFixed(3); r.photo.style.visibility = o < 0.004 ? 'hidden' : 'visible';
    var wz = r.t === 'play' ? 1 + e * (small ? 0.06 : 0.32) : 1 + e * 0.1, wo = r.t === 'play' ? mix(1, 0.1, e) : cl(1 - e * 2.2);
    r.word.style.transform = 'translate3d(' + (M.x * 10 + r.wx * e).toFixed(1) + 'px,' + ((1 - rise) * H * 0.2 - (r.t === 'play' ? 0 : e * H * 0.12)).toFixed(1) + 'px,0) scale(' + wz.toFixed(4) + ')'; r.word.style.opacity = wo.toFixed(3);
    r.text.forEach(function (x) { x.style.opacity = (cl(1 - e * 3.4) * cl((y - 0.55) / 0.4)).toFixed(3); x.style.visibility = e > 0.32 ? 'hidden' : 'visible'; });
    if (r.rail) r.rail.style.opacity = cl((e - 0.7) / 0.3).toFixed(3); if (r.rail) r.rail.style.visibility = e > 0.7 ? 'visible' : 'hidden';
    var up = Math.sin(e * Math.PI);
    if (r.t === 'play') {
      var F = face(t.x, t.y - up * H * 0.03, t.w * (1 + up * 0.03), t.h * (1 + up * 0.03), -M.y * 3, M.x * 4.5);
      put(r.lift.tv, between(inPhoto('tv', box), F, e));
      r.lift.tv.el.classList.toggle('is-up', e > 0.6);
      var f0 = Math.floor(v), at = r.lift.tv.el.querySelectorAll('.thumb'), a = at[f0], z = at[Math.min(f0 + 1, r.n - 1)], u = v - f0;
      r.ring.style.transform = 'translate3d(' + mix(a.offsetLeft, z.offsetLeft, u).toFixed(2) + 'px,0,0)'; r.ring.style.width = a.offsetWidth + 'px'; r.ring.style.opacity = cl((e - 0.5) * 2.5);
      r.amb.forEach(function (m, i) { m.style.opacity = (cl(1 - Math.abs(v - i)) * mix(i ? 0 : 0.55, 1, e) * cl(y * 1.4 - 0.4)).toFixed(3); });
      swap(r.notes, v, 46, cl((e - 0.6) / 0.4));
    } else if (r.t === 'shop') {
      Object.keys(r.lift).forEach(function (key, i) {
        var d = v - i, l = r.lift[key], first = !i;
        if (Math.abs(d) > 1.001 || (e < 0.001 && !first)) { l.el.style.visibility = 'hidden'; return; }
        var G = face(t.x, t.y - (first ? up * H * 0.04 : 0), t.w, t.h, -M.y * 4, M.x * 8 - (small ? 0 : 7), small ? 0 : 1.5), I = inPhoto(key, box), oo = 1;
        if (d < 0 || first && d <= 0) { // on its way in, from how it lay in the photograph
          var s = first ? e : 1 + d, cx = 0, cy = 0;
          if (!first) { I.forEach(function (c) { cx += c[0] / 4; cy += c[1] / 4; }); I = I.map(function (c) { return [(c[0] - cx) * 0.95 + (small ? W * 0.72 : W * 0.86), (c[1] - cy) * 0.95 + H * 1.42]; }); }
          put(l, between(I, G, s), 1);
        } else { // and on its way out, over the top
          var U = face(t.x - W * 0.05 * d, t.y - H * 1.12 * d, t.w * (1 - d * 0.08), t.h * (1 - d * 0.08), 34 * d - M.y * 4, (small ? 0 : -7) + M.x * 8, -14 * d + (small ? 0 : 1.5)); put(l, U, oo);
        }
      });
      r.iso.forEach(function (m) { var kx = m._x === undefined ? (m._x = m.offsetLeft + m.offsetWidth / 2 - b.w * 0.5, m._y = m.offsetTop + m.offsetHeight / 2 - b.h * 0.47, m._x) : m._x, g = e * 1.7; m.style.transform = 'translate3d(' + (kx * g + M.x * kx * 0.03).toFixed(1) + 'px,' + (m._y * g).toFixed(1) + 'px,0)'; if (m.dataset.k === 'order') m.style.opacity = e > 0.004 ? 0 : 1; });
      r.g.forEach(function (g, i) { if (!i) return; var s = cl(v - i + 1), rad = Math.hypot(Math.max(t.x, W - t.x), H * 1.1); g.style.visibility = s > 0 ? 'visible' : 'hidden'; g.style.clipPath = s >= 1 ? 'none' : 'circle(' + (Math.pow(s, 1.25) * rad).toFixed(1) + 'px at ' + t.x.toFixed(0) + 'px ' + (t.y + (1 - s) * H * 0.3).toFixed(0) + 'px)'; });
      swap(r.jobs, v, 90, cl((e - 0.62) / 0.38));
      var j = v / (r.n - 1);
      r.chute.style.transform = 'translate3d(' + (Math.sin(v * Math.PI) * 13).toFixed(1) + 'px,' + (j * r.rh).toFixed(1) + 'px,0) rotate(' + (Math.cos(v * Math.PI) * (v % 1 ? 9 : 0)).toFixed(2) + 'deg)';
    } else {
      put(r.lift.tab, between(inPhoto('tab', box), face(t.x, t.y - up * H * 0.03, t.w, t.h, -M.y * 3.4, M.x * 5 - (small ? 0 : 5), 0), e));
      r.lift.tab.el.classList.toggle('is-up', e > 0.6);
      r.ask.forEach(function (x, i) { x.style.setProperty('--on', (cl(1 - Math.abs(v - i) * 1.6) * cl((e - 0.7) / 0.3)).toFixed(3)); });
      // what was asked stands large, then steps back into the line
      var low = H < 560 || (small && H < 760), S = small ? 0.5 : 0.38, gap = small ? 10 : 14, Y = [], acc = 0, gone = function (d) { return small ? 1 - cl(d - 1) : 1; }; // on a phone only the last one asked stays above the next
      r.hs.forEach(function (h, i) { Y[i] = acc; acc += low ? 0 : (h * S + gap) * cl(v - i) * gone(v - i); });
      r.q.forEach(function (l, i) { var d = v - i, sc = mix(1, S, cl(d)), oo = cl(1 + d * 1.6) * cl((e - 0.62) / 0.38); l.style.transform = 'translate3d(0,' + (Y[i] + (d < 0 ? -d * 80 : 0)).toFixed(1) + 'px,0) scale(' + sc.toFixed(4) + ')'; l.style.opacity = (oo * mix(1, low ? 0 : 0.66, cl(d)) * gone(d)).toFixed(3); l.style.visibility = oo < 0.004 ? 'hidden' : 'visible'; });
      swap(r.notes, v, 40, cl((e - 0.62) / 0.38));
    }
    if (!cover && !calm) { // inside a case study the room closes behind you, the way it opened
      var z1 = ease(cl(r.left / 0.8)), c1 = 'inset(calc(var(--over, 0px) * ' + z1.toFixed(3) + ') ' + (z1 * 5).toFixed(2) + 'vw calc(var(--under, 0px) * ' + z1.toFixed(3) + ') round ' + (z1 * 56).toFixed(1) + 'px)';
      if (z1 > 0.001) { r.g.forEach(function (g) { g.style.clipPath = c1; }); if (r.ambs) r.ambs.style.clipPath = c1; }
    }
  }
  function drawCover() {
    var p = cp;
    pieces.forEach(function (x, i) { var d = +x.dataset.d, s = [-1, 1, 0.35][i]; x.style.transform = 'translate3d(' + (-M.x * 20 * d + s * p * W * 0.16).toFixed(1) + 'px,' + (-M.y * 14 * d - p * H * 0.2 * d).toFixed(1) + 'px,0) rotate(' + (s * p * 7).toFixed(2) + 'deg)'; });
    title.forEach(function (x, i) { x.style.transform = 'translate3d(' + (M.x * 7 + (i ? 1 : -1) * p * W * 0.05).toFixed(1) + 'px,' + (p * H * 0.24).toFixed(1) + 'px,0)'; });
    list.style.opacity = cl(1 - p * 3).toFixed(3);
  }
  var raf = 0, first = true;
  function tick() {
    raf = 0;
    var busy = false, a = M.tx - M.x, b = M.ty - M.y;
    if (Math.abs(a) + Math.abs(b) > 0.002) { M.x += a * 0.075; M.y += b * 0.075; busy = true; }
    var c = cl(scrollY / H);
    if (cp === null || first || calm) cp = calm ? 0 : c; else if (Math.abs(c - cp) > 0.0004) { cp += (c - cp) * 0.16; busy = true; } else cp = c;
    if (cover && (cp < 1 || first)) drawCover();
    R.forEach(function (r) {
      var g = r.el.getBoundingClientRect(), L = g.height - H, p = cl(-g.top / L), y = cl((H - g.top) / H), v = g.bottom > -40 && g.top < H + 40;
      if (r.p === null || first || !v || calm) { r.p = p; r.y = y; }
      else { var d = p - r.p, f = y - r.y; if (Math.abs(d) > 0.00012 || Math.abs(f) > 0.0006) { r.p += d * 0.14; r.y += f * 0.2; busy = true; } else { r.p = p; r.y = y; } }
      r.top = g.top; r.left = cl((H - g.bottom) / H);
      r.el.classList.toggle('is-here', v);
      if (v || first) draw(r);
    });
    first = false;
    if (busy) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function where() { if (tv) tvc = { x: tv.offsetLeft, y: tv.offsetTop, w: tv.offsetWidth }; }
  function again() { where(); R.forEach(function (r) { r.iso.forEach(function (m) { m._x = undefined; }); }); lay(); first = true; kick(); }
  root.classList.add('early-on');
  again();
  if (document.fonts) document.fonts.ready.then(again);
  addEventListener('scroll', kick, { passive: true });
  var w0 = innerWidth, h0 = innerHeight;
  addEventListener('resize', function () { if (innerWidth === w0 && Math.abs(innerHeight - h0) < 120 && innerWidth < 768) return; w0 = innerWidth; h0 = innerHeight; again(); });
  if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    addEventListener('pointermove', function (e) { M.tx = (e.clientX / innerWidth) * 2 - 1; M.ty = (e.clientY / innerHeight) * 2 - 1; kick(); }, { passive: true });
    root.addEventListener('pointerleave', function () { M.tx = M.ty = 0; kick(); });
  }
  // a room's pictures load before it arrives
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { $('img[loading]', x.target).forEach(function (i) { i.loading = 'eager'; }); io.unobserve(x.target); } }); }, { rootMargin: '150% 0px' });
  R.forEach(function (r) { io.observe(r.el); });
})();

