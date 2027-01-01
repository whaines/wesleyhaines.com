// Google, Capital One and PlayStation: the parts that come together, and three charts for figs.js to play. Only figures from the projects are plotted.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)'),
    cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; },
    mix = function (a, b, t) { return a + (b - a) * t; },
    sp = function (t, a, b) { return cl((t - a) / (b - a)); },
    out = function (t) { return 1 - Math.pow(1 - t, 4); },
    io = function (t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; };

  /* Capital One: tiles in pieces, which close up as the page is scrolled */
  var kit = document.querySelector('.kit');
  if (kit && !calm.matches) {
    var P = [].map.call(kit.querySelectorAll('.kp'), function (el) {
        var t = el.parentNode, k = [].indexOf.call(t.parentNode.children, t), i = [].indexOf.call(t.children, el);
        return { el: el, k: k, x: (k - 1) * 26 + (i % 2 ? 1 : -1) * (14 + k * 7), y: (i - 1) * 62, r: (i - 1) * 3.4 + (k - 1) * -2.6, d: k * 0.07 + i * 0.05 };
      }), now = null, raf = 0, seen = false;
    var draw = function (p) {
      P.forEach(function (q) {
        var u = 1 - io(cl((p - 0.18 - q.d) / 0.42)), a = out(cl((p + 0.16 - q.d) / 0.24)), m = innerWidth < 768, s = Math.min(1, innerHeight / 900) * (m ? 0.36 : innerHeight < 541 ? 0.8 : 1), dy = m ? (q.k - 1) * 16 * u : 0;
        q.el.style.transform = u < 0.0005 && a > 0.999 ? 'none' : 'translate3d(' + (q.x * u * s * Math.min(1, innerWidth / 1300)).toFixed(2) + 'px,' + (q.y * u * s + dy + (1 - a) * 60).toFixed(2) + 'px,0) rotate(' + (q.r * u * (m ? 0.6 : 1)).toFixed(3) + 'deg)';
        q.el.style.opacity = a.toFixed(3);
        q.el.style.setProperty('--r', (14 * cl(u * 3)).toFixed(1) + 'px');
        q.el.style.setProperty('--z', cl(u * 1.6).toFixed(3));
        q.el.style.setProperty('--l', cl(u * 4 - 2.6).toFixed(3));
      });
    };
    var tick = function () {
      raf = 0;
      var r = kit.getBoundingClientRect(), h = parseFloat(kit.style.getPropertyValue('--hd')) || 0, to = Math.max(-0.3, Math.min(1, (-r.top - h * 0.7) / (r.height - innerHeight - h * 0.7)));
      if (now === null) now = to;
      now += (to - now) * 0.14;
      if (Math.abs(to - now) < 0.0005) now = to;
      draw(now);
      if (now !== to) wake();
    }, wake = function () { if (!raf && seen) raf = requestAnimationFrame(tick); };
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; wake(); }, { rootMargin: '30%' }).observe(kit);
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    draw(-0.3);
  }

  // a drawing wider than its sheet can be moved with the arrow keys too
  var sheets = [].slice.call(document.querySelectorAll('.sheet'));
  function reach() {
    sheets.forEach(function (el) {
      if (el.scrollWidth > el.clientWidth + 1) { el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', el.querySelector('img').alt); }
      else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); }
    });
  }
  if (sheets.length) { addEventListener('load', reach); addEventListener('resize', reach); }

  /* Capital One: the visit opens one moment at a time */
  var visit = document.querySelector('.visit'), wide = matchMedia('(min-width: 768px) and (min-height: 541px)');
  if (visit && !calm.matches) {
    var L = [].slice.call(visit.querySelectorAll('li')), vn = null, vr = 0, vs = false;
    var vt = function () {
      vr = 0;
      var r = visit.getBoundingClientRect(), to = cl(-r.top / (r.height - innerHeight)) * L.length - 0.5;
      to = Math.max(0, Math.min(L.length - 1, to));
      var f = Math.floor(to); to = f + io(cl((to - f - 0.22) / 0.56));
      if (vn === null) vn = to;
      vn += (to - vn) * 0.16;
      if (Math.abs(to - vn) < 0.0006) vn = to;
      L.forEach(function (el, i) { var o = cl(1 - Math.abs(vn - i)); el.style.setProperty('--o', o.toFixed(4)); el.style.setProperty('--v', wide.matches ? cl(o * 2.4 - 1.4).toFixed(3) : 1); });
      if (vn !== to) vw();
    }, vw = function () { if (!vr && vs) vr = requestAnimationFrame(vt); };
    new IntersectionObserver(function (e) { vs = e[0].isIntersecting; vw(); }, { rootMargin: '20%' }).observe(visit);
    addEventListener('scroll', vw, { passive: true });
    addEventListener('resize', vw);
  }

  /* voices: on a wide window one person speaks at a time; on a phone each one lights up as it reaches the middle */
  var vc = document.querySelector('.voices'), V = vc ? [].slice.call(vc.querySelectorAll('.voices__l li')) : [];
  var broad = matchMedia('(min-width: 900px) and (min-height: 541px) and (orientation: landscape)');
  if (V.length && !calm.matches) {
    var B = [].slice.call(vc.querySelectorAll('.voices__i button')), qr = 0, qn = null, qs = true, qc = -1,
      mode = function () { vc.classList.toggle('voices--one', broad.matches); qn = null; qc = -1; V.forEach(function (el) { el.style.cssText = ''; }); qw(); },
      qt = function () {
        qr = 0;
        var H = innerHeight;
        if (!broad.matches) {
          V.forEach(function (el) {
            var r = el.getBoundingClientRect();
            if (r.bottom < -80 || r.top > H + 80) return;
            var d = Math.max(0, r.top - H * 0.52, H * 0.4 - r.bottom) / (H * 0.26);
            el.style.setProperty('--lit', (1 - 0.66 * cl(d)).toFixed(3));
          });
          return;
        }
        var r = vc.getBoundingClientRect(), x = cl(-r.top / (r.height - H)) * V.length - 0.5, to = Math.max(0, Math.min(V.length - 1, x)), f = Math.floor(to);
        to = f + io(cl((to - f - 0.28) / 0.44));
        if (qn === null) qn = to;
        qn += (to - qn) * 0.16;
        if (Math.abs(to - qn) < 0.0006) qn = to;
        V.forEach(function (el, i) {
          var d = qn - i, o = cl(1 - Math.abs(d) * 2.3);
          el.style.opacity = o.toFixed(3);
          el.style.transform = 'translate3d(0,' + (-d * H * 0.16).toFixed(1) + 'px,0)';
          el.style.visibility = o < 0.004 ? 'hidden' : 'visible';
        });
        var c = Math.round(qn);
        if (c !== qc) { qc = c; B.forEach(function (b, i) { i === c ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); }
        if (qn !== to) qw();
      }, qw = function () { if (!qr && qs) qr = requestAnimationFrame(qt); };
    B.forEach(function (b, i) { b.addEventListener('click', function () { var r = vc.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + 0.5) / V.length, behavior: 'smooth' }); }); });
    new IntersectionObserver(function (e) { qs = e[0].isIntersecting; qw(); }, { rootMargin: '20%' }).observe(vc);
    addEventListener('scroll', qw, { passive: true });
    addEventListener('resize', qw);
    broad.addEventListener('change', mode);
    mode();
  }

  /* working drawings: drawn from left to right as they come up the page */
  var D = [].slice.call(document.querySelectorAll('.sheet'));
  if (D.length && !calm.matches) {
    var dr = 0, dt = function () {
      dr = 0;
      D.forEach(function (el) {
        var r = el.getBoundingClientRect(), H = innerHeight;
        if (r.bottom < -200 || r.top > H + 300) return;
        el.style.setProperty('--w', cl((H * 0.94 - r.top) / Math.min(H * 0.62, r.height * 0.5 + H * 0.3)).toFixed(4));
      });
    }, dw = function () { if (!dr) dr = requestAnimationFrame(dt); };
    document.documentElement.classList.add('draws');
    addEventListener('scroll', dw, { passive: true });
    addEventListener('resize', dw);
    addEventListener('load', dw);
    dt();
  }

  function txt(c, s, x, y, size, o) {
    c.save();
    c.globalAlpha *= o.a === undefined ? 1 : o.a;
    c.fillStyle = o.c;
    c.textAlign = o.al || 'left';
    c.font = o.sans ? '500 ' + size + 'px Inter, sans-serif' : 'italic 400 ' + size + 'px "Instrument Serif", serif';
    if ('letterSpacing' in c) c.letterSpacing = o.sans ? '-0.02em' : '-0.03em';
    if ('wordSpacing' in c) c.wordSpacing = o.sans ? '0px' : '0.08em'; // --ws
    c.fillText(s, x, y);
    var w = c.measureText(s).width;
    c.restore();
    return w;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else c.rect(x, y, w, h); }
  function lin(c, x0, y0, x1, y1, a, b) { var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }

  /* Google: a hundred orders. Filled five at a time across a wide screen, ten at a time on a phone */
  function hundred(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, A = m ? 10 : 20, B = m ? 10 : 5, foot = s * (m ? 2.2 : 3),
      q = Math.min((W - 2 * p) / A, (H - foot) / B), g = q * 0.86, x0 = m ? (W - q * A) / 2 + (q - g) / 2 : p, y0 = (H - foot - q * B) / 2,
      G = o.dark ? ['#f6c3d9', '#d27ea8'] : ['#854061', '#c0608f'], fill = lin(c, x0, 0, x0 + q * A, m ? H : 0, G[0], G[1]), n = 95 * (1 - Math.pow(1 - sp(t, 0.6, 4.4), 2.2));
    for (var i = 0; i < 100; i++) {
      var a = m ? i % 10 : Math.floor(i / 5), b = m ? 9 - Math.floor(i / 10) : 4 - (i % 5), x = x0 + a * q, y = y0 + b * q, inn = out(sp(t, i * 0.006, 0.6 + i * 0.006)), k = out(cl(n - i));
      c.globalAlpha = 0.34 * inn * (1 - k);
      c.strokeStyle = o.ink;
      c.lineWidth = 1.25;
      rr(c, x + 1, y + 1, g - 2, g - 2, g * 0.24);
      c.stroke();
      if (k > 0.01) {
        c.globalAlpha = k;
        c.fillStyle = fill;
        var z = g * (0.6 + 0.4 * k);
        rr(c, x + (g - z) / 2, y + (g - z) / 2, z, z, z * 0.24);
        c.fill();
      }
    }
    c.globalAlpha = 1;
    var e = out(sp(t, 0.8, 1.6)), f = out(sp(t, 4, 5));
    c.fillStyle = o.ink;
    if (m) {
      // eighty-five is half way along the ninth row, so its line steps up there
      var d = (q - g) / 2, X = function (n) { return x0 + n * q - d; }, Y = function (n) { return y0 + (10 - n) * q - d; };
      c.globalAlpha = e; c.strokeStyle = o.ink; c.lineWidth = 1.5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(X(0) - 5, Y(9)); c.lineTo(X(5), Y(9)); c.lineTo(X(5), Y(8)); c.lineTo(X(10) + 5, Y(8)); c.stroke();
      c.globalAlpha = 1;
      txt(c, 'Goal 85', x0, y0 + 10 * q + s * 1.5, s, { sans: 1, c: o.ink, a: e });
      txt(c, '10 more', X(10) - d, y0 + 10 * q + s * 1.5, s, { sans: 1, c: o.ink, al: 'right', a: f });
    } else {
      var gx = x0 + 17 * q - (q - g) / 2, y1 = y0 + 5 * q;
      c.globalAlpha = e; c.fillRect(gx - 0.75, y0 - 8, 1.5, y1 - y0 + 8 + s * 1.1);
      c.globalAlpha = 1;
      txt(c, 'Goal 85', gx - 12, y1 + s * 1.5, s, { sans: 1, c: o.ink, al: 'right', a: e });
      txt(c, W < 960 ? '10 more' : '10 more than planned', gx + 12, y1 + s * 1.5, s, { sans: 1, c: o.ink, a: f });
    }
  }

  /* Capital One: eight tools, each one feeding the same product */
  var T = ['Side x Side', 'Product Selector', 'Queue', 'Personnel', 'CEP', 'Lobby', 'Devices', 'Appointments'];
  function eight(c, W, H, t, o) {
    var m = o.m, p = o.p, s = m ? 14 : Math.max(16, Math.min(30, W * 0.0165)), ph = s * 2.8, cx = W / 2, cy = H / 2, C = o.dark ? ['#a9d2f7', '#559fe0'] : ['#0b5c94', '#2a78bd'],
      gow = io(sp(t, 2.2, 3.4)), bw = m ? W - 2 * p : Math.min(W * 0.3, 520), bh = m ? H * 0.26 : H * 0.42;
    c.font = '500 ' + s + 'px Inter, sans-serif';
    T.forEach(function (n, i) {
      var w = c.measureText(n).width + s * 2, col = i % (m ? 2 : 2), row = Math.floor(i / 2), top = row < 2,
        x = m ? (col ? W - p - w : p) : col ? W - p - w - (row % 3 ? 0 : W * 0.055) : p + (row % 3 ? 0 : W * 0.055),
        y = m ? (top ? ph * (0.6 + row * 1.5) : H - ph * (0.6 + (3 - row) * 1.5)) : H * (0.14 + row * 0.24),
        a = out(sp(t, 0.1 + i * 0.12, 0.9 + i * 0.12)), sx = m ? x + w / 2 : col ? x : x + w, sy = m ? y + (top ? ph / 2 : -ph / 2) : y,
        ex = m ? cx + (col ? 1 : -1) * bw * 0.22 : cx + (col ? bw : -bw) / 2, ey = m ? cy + (top ? -bh : bh) / 2 : cy + (row - 1.5) * bh * 0.2,
        d = io(sp(t, 1.2 + i * 0.1, 2.4 + i * 0.1)), mx = m ? sx : (sx + ex) / 2, my = m ? (sy + ey) / 2 : sy, nx = m ? ex : (sx + ex) / 2, ny = m ? (sy + ey) / 2 : ey,
        at = function (u) { var v = 1 - u; return [v * v * v * sx + 3 * v * v * u * mx + 3 * v * u * u * nx + u * u * u * ex, v * v * v * sy + 3 * v * v * u * my + 3 * v * u * u * ny + u * u * u * ey]; };
      if (d > 0) {
        c.globalAlpha = 0.6;
        c.strokeStyle = C[1];
        c.lineWidth = 1.5;
        c.beginPath();
        for (var k = 0; k <= 40; k++) { var q = at((k / 40) * d); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
        c.stroke();
        for (var j = 0; j < 3; j++) {
          var u = sp(t, 2 + i * 0.1 + j * 0.62, 3.5 + i * 0.1 + j * 0.62);
          if (u <= 0 || u >= 1) continue;
          var z = at(io(u));
          c.globalAlpha = Math.sin(u * Math.PI);
          c.fillStyle = C[0];
          c.beginPath(); c.arc(z[0], z[1], m ? 3 : 4.5, 0, 7); c.fill();
        }
      }
      c.globalAlpha = a;
      c.fillStyle = o.dark ? '#101826' : '#fff';
      rr(c, x, y - ph / 2 + (1 - a) * 16, w, ph, ph / 2); c.fill();
      c.strokeStyle = o.dark ? 'rgba(255,255,255,.3)' : 'rgba(11,30,60,.22)'; c.lineWidth = 1; c.stroke();
      c.globalAlpha = 1;
      txt(c, n, x + w / 2, y + s * 0.35 + (1 - a) * 16, s, { sans: 1, c: o.ink, al: 'center', a: a });
    });
    if (gow > 0) {
      var w2 = bw * mix(0.7, 1, gow), h2 = bh * mix(0.7, 1, gow), big = Math.min(h2 * 0.62, w2 * 0.34);
      c.globalAlpha = cl(gow * 2);
      c.fillStyle = lin(c, cx - w2 / 2, cy - h2 / 2, cx + w2 / 2, cy + h2 / 2, C[0], C[1]);
      rr(c, cx - w2 / 2, cy - h2 / 2, w2, h2, m ? 24 : 36); c.fill();
      txt(c, 'Apex', cx, cy + big * 0.27, big, { c: o.dark ? '#0b0b0d' : '#fff', al: 'center', a: sp(t, 2.8, 3.6) });
      c.globalAlpha = 1;
    }
  }

  /* PlayStation: every circle's area is its number of subscribers */
  function subs(c, W, H, t, o) {
    var m = o.m, p = o.p, s = m ? 15 : o.s, D = m ? Math.min(W * 0.56, H * 0.66) : Math.min(H - 8, W * 0.44), cx = m ? p + D / 2 : p + D / 2 + W * 0.04, base = m ? D + 4 : (H + D) / 2,
      R = function (v) { return (D / 2) * Math.sqrt(v / 222); }, v = t < 0.9 ? 20 * out(sp(t, 0.1, 0.9)) : mix(20, 222, io(sp(t, 1.5, 4.4))), C = o.dark ? ['#8fe6ff', '#1f6fe0'] : ['#0b87ab', '#1f6fe0'],
      e = out(sp(t, 0.9, 1.6)), L = m ? p : Math.max(cx + D / 2 + W * 0.06, W * 0.56), r = R(v);
    c.globalAlpha = 1;
    c.fillStyle = lin(c, cx - r, base - 2 * r, cx + r, base, C[0], C[1]);
    c.beginPath(); c.arc(cx, base - r, r, 0, 7); c.fill();
    c.globalAlpha = 0.9 * e;
    c.strokeStyle = v > 150 ? (o.dark ? '#04121f' : '#fff') : o.ink; c.lineWidth = 1.5;
    if (c.setLineDash) c.setLineDash([5, 6]);
    c.beginPath(); c.arc(cx, base - R(150), R(150), 0, 7); c.stroke();
    if (c.setLineDash) c.setLineDash([]);
    c.globalAlpha = 0.5 * out(sp(t, 1.5, 2.2));
    c.fillStyle = o.dark ? '#04121f' : '#fff';
    c.beginPath(); c.arc(cx, base - R(20), R(20), 0, 7); c.fill();
    c.globalAlpha = 1;
    var rows = [[222, '+' + Math.max(0, Math.round(v)) + 'k', 'over one year', 1], [150, '150k', 'the goal', e], [20, '20k', 'where it started', out(sp(t, 0.2, 0.9))]];
    rows.forEach(function (w, i) {
      var top = base - 2 * R(w[0]), big = i ? (m ? 30 : Math.min(54, W * 0.034)) : m ? Math.min(72, W * 0.2) : Math.min(D * 0.32, W * 0.13, (W - p - L - 20 - s * 6.8) / 1.95);
      if (!i) { // the result has the room between the two lines to itself
        var y = m ? H - 10 : mix(base - 2 * R(150) + Math.min(54, W * 0.034), base - 2 * R(20), 0.5) + big * 0.36;
        txt(c, w[1], L - (m ? 0 : big * 0.03), y, big, { c: o.ink });
        txt(c, w[2], m ? W - p : L + txtw(c, '+222k', big) + 20, y - (m ? 2 : 0), s, { sans: 1, c: o.ink, al: m ? 'right' : 'left' });
        return;
      }
      c.globalAlpha = 0.5 * w[3]; c.fillStyle = o.ink; c.fillRect(cx, top - 0.5, W - p - cx, 1); c.globalAlpha = 1;
      if (m) {
        txt(c, w[1], W - p, top + big * 0.92, big, { c: o.ink, al: 'right', a: w[3] });
        txt(c, w[2], W - p, top + big * 0.92 + s * 1.35, s, { sans: 1, c: o.ink, al: 'right', a: w[3] });
      } else txt(c, w[2], L + txt(c, w[1], L, top + big * 0.92, big, { c: o.ink, a: w[3] }) + 14, top + big * 0.92, s, { sans: 1, c: o.ink, a: w[3] });
    });
  }
  function txtw(c, s, size) { c.save(); c.font = 'italic 400 ' + size + 'px "Instrument Serif", serif'; if ('letterSpacing' in c) c.letterSpacing = '-0.03em'; if ('wordSpacing' in c) c.wordSpacing = '0.08em'; var w = c.measureText(s).width; c.restore(); return w; }

  window.figs = Object.assign(window.figs || {}, { hundred: [hundred, 5.2], eight: [eight, 5.6], subs: [subs, 4.8] });
})();
