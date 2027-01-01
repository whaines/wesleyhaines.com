// The numbers on the case studies, drawn as charts. Each one holds still on the screen (figs.css) while the reader's own scroll draws it.
// Each chart is draw(c, W, H, t, o): the same picture for the same second, at any size, light or dark. Only figures from the projects are plotted.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)'),
    INK = '#0b0b0d',
    cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; },
    mix = function (a, b, t) { return a + (b - a) * t; },
    sp = function (t, a, b) { return cl((t - a) / (b - a)); },
    out = function (t) { return 1 - Math.pow(1 - t, 4); },
    io = function (t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; },
    soft = function (t) { return t * t * (3 - 2 * t); };

  function deal(n, s) {
    var a = Array.from({ length: n }, function (_, i) { return i; });
    for (var i = n - 1; i > 0; i--) {
      s = (s * 16807) % 2147483647;
      var j = Math.floor((s / 2147483647) * (i + 1)), x = a[i];
      a[i] = a[j];
      a[j] = x;
    }
    return a;
  }
  // a figure is Instrument Serif, always italic; a label is Inter
  function txt(c, s, x, y, size, o) {
    c.save();
    c.globalAlpha *= o.a === undefined ? 1 : o.a;
    c.fillStyle = o.c;
    c.textAlign = o.al || 'left';
    c.textBaseline = 'alphabetic';
    var sans = o.sans || size < 24; // the serif is never this small
    c.font = sans ? '500 ' + size + 'px Inter, sans-serif' : 'italic 400 ' + size + 'px "Instrument Serif", serif';
    if ('letterSpacing' in c) c.letterSpacing = sans ? '-0.01em' : '-0.03em';
    c.fillText(s, x, y);
    var w = c.measureText(s).width;
    c.restore();
    return w;
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    w = Math.max(0, w);
    h = Math.max(0, h);
    r = Math.min(r, w / 2, h / 2);
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
  }
  function grad(c, x0, y0, x1, y1, a) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    a.forEach(function (k) { g.addColorStop(k[0], k[1]); });
    return g;
  }

  /* Duolingo: the whole width is the measure, and the goal gives like a string */
  function past(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, X = function (v) { return p + ((W - 2 * p) * v) / 7; }, top = s * 2.2, bot = H - s * 2.4,
      v = t < 2.7 ? 5 * io(sp(t, 0.1, 2.5)) : t < 3.4 ? 5 + 0.22 * soft(sp(t, 2.6, 3.4)) : mix(5.22, 6.2, out(sp(t, 3.4, 5.2))), x = X(v), gx = X(5),
      big = Math.min(m ? Math.min(104, W * 0.34) : W * 0.24, (bot - top) * 0.92);
    c.fillStyle = grad(c, X(0), 0, x, 0, [[0, 'rgba(255,255,255,.04)'], [1, 'rgba(255,255,255,.5)']]);
    c.fillRect(X(0), top, x - X(0), bot - top);
    if (v > 5.22) { c.fillStyle = 'rgba(255,255,255,.42)'; c.fillRect(gx, top, x - gx, bot - top); }
    c.fillStyle = INK;
    c.fillRect(X(0), bot, X(7) - X(0), 1);
    for (var i = 0; i <= 7; i++) {
      c.fillRect(X(i) - (i === 7 ? 1 : i ? 0.5 : 0), bot, 1, 7);
      if (!m || i % 7 === 0) txt(c, i + '%', X(i), bot + 12 + s, s, { sans: 1, c: INK, al: i === 7 ? 'right' : i ? 'center' : 'left' });
    }
    var bend = t < 3.4 ? X(Math.max(v, 5)) - gx : (X(5.22) - gx) * Math.exp(-(t - 3.4) * 3.2) * Math.cos((t - 3.4) * 26), ga = out(sp(t, 0.5, 1.3));
    c.globalAlpha = ga;
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(gx, top);
    c.quadraticCurveTo(gx + bend * 2, (top + bot) / 2, gx, bot);
    c.stroke();
    c.globalAlpha = 1;
    txt(c, 'Goal +5%', gx, top - 10, s, { sans: 1, c: INK, al: 'center', a: ga });
    c.fillRect(x - 1.5, top, 3, bot - top);
    txt(c, '+' + v.toFixed(1) + '%', mix(x - big * 0.12, gx - big * 0.14, soft(sp(t, 3.4, 4.8))), bot - big * 0.16, big, { c: INK, al: 'right', a: soft(cl((x - X(0) - big * 1.75) / (big * 0.35))) });
  }

  /* Duolingo: every dot is one learner in a thousand */
  var BACK = deal(1000, 23).slice(0, 270), AT = {};
  BACK.forEach(function (n, i) { AT[n] = i; });
  function thousand(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, C = m ? 25 : 50, R = 1000 / C, bh = H - s * 2.6, d = Math.min((W - 2 * p) / C, bh / R), ox = p + (W - 2 * p - d * C) / 2, oy = (bh - d * R) / 2, r = d * 0.2,
      cols = m ? 14 : 27, rows = Math.ceil(270 / cols), gcol = 250 / rows, q = Math.min((W - 2 * p) / cols, bh / rows), hx = p + (W - 2 * p - q * cols) / 2, hy = (bh - q * rows) / 2,
      to = function (i) { return [hx + (m ? (i % cols) + 0.5 : Math.floor(i / rows) + 0.5) * q, hy + (m ? Math.floor(i / cols) + 0.5 : (i % rows) + 0.5) * q]; };
    c.fillStyle = o.ink;
    for (var i = 0; i < 1000; i++) {
      if (AT[i] !== undefined) continue;
      var x = i % C, y = Math.floor(i / C), w = (x / C + y / R) * 0.5, a = out(sp(t, w, 0.8 + w)) * (1 - soft(sp(t, 2.9, 3.9)));
      if (a < 0.01) continue;
      c.globalAlpha = 0.24 * a;
      c.beginPath();
      c.arc(ox + (x + 0.5) * d, oy + (y + 0.5) * d, r * (0.4 + 0.6 * a), 0, 7);
      c.fill();
    }
    var G = grad(c, p, 0, W - p, 0, o.dark ? [[0, '#4ff0ff'], [1, '#5cf74e']] : [[0, '#0db8a0'], [1, '#2f9a00']]);
    BACK.forEach(function (n, i) {
      var late = i >= 250 ? 0.7 : 0, x0 = ox + ((n % C) + 0.5) * d, y0 = oy + (Math.floor(n / C) + 0.5) * d, z = to(i), k = io(sp(t, 3 + i * 0.004 + late, 4.3 + i * 0.004 + late)), g = out(sp(t, 1.2 + i * 0.004, 2 + i * 0.004)), inn = out(sp(t, 0.1, 1));
      c.globalAlpha = mix(0.24 * inn, 1, g);
      c.fillStyle = g > 0.02 ? G : o.ink;
      c.beginPath();
      c.arc(mix(x0, z[0], k), mix(y0, z[1], k) - Math.sin(k * 3.14) * H * 0.05, mix(r * (1 + g * 0.7), q * 0.34, k), 0, 7);
      c.fill();
    });
    c.globalAlpha = 1;
    var e = out(sp(t, 5.6, 6.5)), ty = hy + rows * q + s * 1.7;
    c.fillStyle = o.ink;
    c.globalAlpha = e;
    if (m) { // a phone fills row by row: the goal is reached part of the way along the last full row
      var gr = Math.floor(250 / cols), gc = 250 % cols, a0 = hx, b0 = hy + gr * q;
      c.fillRect(a0 + gc * q - 0.75, b0, 1.5, q);
      c.fillRect(a0 + gc * q - 0.75, b0, (cols - gc) * q + 0.75, 1.5);
      c.fillRect(a0, b0 + q - 0.75, gc * q, 1.5);
    } else c.fillRect(hx + gcol * q - 0.75, hy - 6, 1.5, rows * q + 12);
    c.globalAlpha = 1;
    if (m) { txt(c, 'Goal 250', hx, ty, s, { sans: 1, c: o.ink, a: e }); txt(c, '20 more', hx + cols * q, ty, s, { sans: 1, c: o.ink, a: e, al: 'right' }); }
    else { txt(c, 'Goal 250', hx + gcol * q - 12, ty, s, { sans: 1, c: o.ink, al: 'right', a: e }); txt(c, '20 more', hx + gcol * q + 12, ty, s, { sans: 1, c: o.ink, a: e }); }
  }

  /* Duolingo: right answers each week, with Explain My Answer and without */
  var EC = [[1, 67.9], [2, 71.5], [3, 69.8], [4, 77.6], [5, 76.5], [6, 77.8], [7, 85], [8, 86.6], [9, 87.4], [9.5, 84.8], [10, 85]], ET = [[1, 64.9], [2, 73.9], [3, 71.1], [4, 76.5], [5, 77.7], [6, 80.3], [7, 88.4], [8, 91.4], [9, 91.5], [9.5, 89.3], [10, 90.7]];
  function at(P, x) {
    for (var i = 1; i < P.length; i++) if (x <= P[i][0]) return mix(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
    return P[P.length - 1][1];
  }
  function gap(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, f = m ? 36 : Math.min(W * 0.055, H * 0.13), ink = o.ink, top = s * 3.4 + f * 0.6, bot = H - s * 2.4, L = p + s * 3.2, R = W - p - (m ? 62 : Math.max(f * 1.9, s * 9.5)),
      w = 1 + 9 * soft(sp(t, 0.1, 5)), z = mix(1.9, 1, io(sp(t, 3, 5.6))), k = (z - 1) / 0.9, c0 = o.dark ? '#4ff0ff' : '#0a9db0', c1 = o.dark ? '#5cf74e' : '#2a9400',
      X0 = function (v) { return L + ((R - L) * (v - 1)) / 9; }, Y0 = function (v) { return bot - ((bot - top) * (v - 60)) / 35; },
      hx = X0(w), hy = Y0((at(EC, w) + at(ET, w)) / 2), X = function (v) { return (X0(v) - hx) * z + mix(hx, W * 0.54, k); }, Y = function (v) { return (Y0(v) - hy) * z + mix(hy, H * (m ? 0.46 : 0.56), k); },
      xs = [], x, g, i;
    for (g = 60; g <= 90; g += 10) {
      if (Y(g) < s * 2 || Y(g) > H - s * 1.9) continue;
      c.fillStyle = ink;
      c.globalAlpha = 0.14;
      c.fillRect(p, Y(g), W - 2 * p, 1);
      c.globalAlpha = 1;
      txt(c, g + '%', p, Y(g) - 6, s, { sans: 1, c: ink, a: 0.68 });
    }
    for (i = 1; i <= 10; i++) if (!m || i % 3 === 1) { x = X(i); if (x > p - 2) txt(c, (i === 1 ? 'Week ' : '') + i, x, H - s * 0.5, s, { sans: 1, c: ink, a: 0.68 * sp(w, i - 0.6, i), al: i === 1 ? 'left' : 'center' }); }
    for (x = 1; x < w; x += 0.05) xs.push(x);
    xs.push(w);
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H - s * 2);
    c.clip();
    c.fillStyle = grad(c, X(1), 0, X(10), 0, o.dark ? [[0, 'rgba(79,240,255,.12)'], [0.45, 'rgba(60,240,160,.2)'], [1, 'rgba(92,247,78,.5)']] : [[0, 'rgba(20,190,200,.14)'], [0.45, 'rgba(30,200,140,.22)'], [1, 'rgba(70,200,40,.42)']]);
    c.beginPath();
    xs.forEach(function (x, i) { var y = Y(Math.max(at(ET, x), at(EC, x))); if (i) c.lineTo(X(x), y); else c.moveTo(X(x), y); });
    xs.slice().reverse().forEach(function (x) { c.lineTo(X(x), Y(at(EC, x))); });
    c.fill();
    c.lineJoin = c.lineCap = 'round';
    [[EC, ink, 2], [ET, 0, 4]].forEach(function (l) {
      c.beginPath();
      xs.forEach(function (x, i) { if (i) c.lineTo(X(x), Y(at(l[0], x))); else c.moveTo(X(x), Y(at(l[0], x))); });
      c.strokeStyle = l[1] || grad(c, X(1), 0, X(10), 0, [[0, c0], [1, c1]]);
      c.globalAlpha = l[1] ? 0.6 : 1;
      c.lineWidth = m ? l[2] * 0.8 : l[2];
      c.stroke();
      c.globalAlpha = 1;
      c.beginPath();
      c.arc(X(w), Y(at(l[0], w)), l[1] ? 4 : 7, 0, 7);
      c.fillStyle = l[1] || c1;
      c.fill();
    });
    c.restore();
    var e = sp(t, 0.5, 1.1), ex = X(w) + (m ? 11 : 20), mid = (Y(at(EC, w)) + Y(at(ET, w))) / 2;
    [[ET, m ? 'With' : 'With Duo\u2019s help', 1, -1], [EC, 'Without', 0.72, 1]].forEach(function (l) {
      var yy = Y(at(l[0], w)), y = l[3] > 0 ? Math.max(yy, mid) + f * 0.84 : Math.min(yy, mid) - f * 0.06;
      txt(c, Math.round(at(l[0], w)) + '%', ex, y, f, { c: ink, a: e * l[2] });
      txt(c, l[1], ex + 2, y + (l[3] > 0 ? s * 1.6 : -f * 0.9), s, { sans: 1, c: ink, a: e * l[2] });
    });
  }

  /* Spotify: a hundred, less forty-two */
  var FALL = [];
  for (var fi = 0; fi < 100; fi++) FALL.push(Math.floor(((fi + 1) * 42) / 100) > Math.floor((fi * 42) / 100));
  function ranks(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, base = H - s * 2.6, h = base - s, st = (W - 2 * p) / 100, bw = st * 0.42, keep = 0, lost = 0;
    for (var i = 0; i < 100; i++) {
      var hh = h * out(sp(t, i * 0.008, 0.9 + i * 0.008)), x = p + i * st;
      if (FALL[i]) {
        var k = sp(t, 1.4 + lost * 0.045, 2.1 + lost * 0.045);
        hh *= 1 - k * k * k;
        x = mix(x, p + (58 + lost) * st, io(sp(t, 4.1, 5.5)));
        lost++;
        c.fillStyle = INK;
        c.globalAlpha = 0.5 * sp(t, 2 + lost * 0.045, 2.4 + lost * 0.045);
        c.fillRect(x, base - 3, bw, 3);
      } else {
        x = mix(x, p + keep * st, io(sp(t, 4.1 + keep * 0.004, 5.4 + keep * 0.004)));
        keep++;
      }
      c.globalAlpha = 1;
      c.fillStyle = INK;
      if (hh > 0.5) { rr(c, x, base - hh, bw, hh, bw / 2); c.fill(); }
    }
    var gx = p + 80 * st - (st - bw) / 2, e = out(sp(t, 4.9, 5.9));
    c.globalAlpha = e;
    c.fillRect(gx, base - h * 0.34 * e, 1.5, h * 0.34 * e + 8);
    c.globalAlpha = 1;
    txt(c, m ? 'Goal' : 'The goal was 80', gx + 10, base - h * 0.34 + s, s, { sans: 1, c: INK, a: e });
    txt(c, '58 left', p, base + s * 1.9, s, { sans: 1, c: INK, a: e });
    txt(c, '42 gone', W - p, base + s * 1.9, s, { sans: 1, c: INK, a: e, al: 'right' });
  }

  /* Spotify: where listening came from */
  function flow(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, n = m ? 60 : Math.min(W * 0.085, H * 0.2), up = H * 0.1, U = (H - up * 2 - s) / 100, y0 = up, x1 = W * 0.28, x2 = W * (m ? 0.72 : 0.7), edge = W * 1.04 * io(sp(t, 0, 3.8));
    function band(a, b, dy, fill) {
      var mx = (x1 + x2) / 2;
      c.beginPath();
      c.moveTo(0, y0 + a * U);
      c.lineTo(x1, y0 + a * U);
      c.bezierCurveTo(mx, y0 + a * U, mx, y0 + a * U + dy, x2, y0 + a * U + dy);
      c.lineTo(W, y0 + a * U + dy);
      c.lineTo(W, y0 + b * U + dy);
      c.lineTo(x2, y0 + b * U + dy);
      c.bezierCurveTo(mx, y0 + b * U + dy, mx, y0 + b * U, x1, y0 + b * U);
      c.lineTo(0, y0 + b * U);
      c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
    }
    c.save();
    c.beginPath();
    c.rect(0, 0, edge, H);
    c.clip();
    band(52, 100, up, grad(c, 0, 0, W, 0, [[0, '#6b97ea'], [0.3, '#7d9fec'], [0.7, o.dark ? 'rgba(130,140,210,.42)' : 'rgba(160,165,225,.5)'], [1, o.dark ? 'rgba(130,140,210,.2)' : 'rgba(170,170,230,.28)']]));
    band(0, 52.2, -up, grad(c, 0, 0, W, 0, [[0, '#6b97ea'], [0.3, '#7d9fec'], [0.62, '#4f79e4'], [1, '#2f5fd8']]));
    [[0, 52.2, -up], [52, 100, up]].forEach(function (q) { // light travelling down it
      var lx = mix(-0.25, 1.3, cl(t / 7)) * W;
      c.save();
      band(q[0], q[1], q[2]);
      c.clip();
      c.fillStyle = grad(c, lx - W * 0.2, 0, lx + W * 0.2, 0, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,.28)'], [1, 'rgba(255,255,255,0)']]);
      c.fillRect(0, 0, W, H);
      c.restore();
    });
    c.restore();
    var a = out(sp(t, 0.7, 1.5)), e = out(sp(t, 3.4, 4.4)), g = out(sp(t, 4.4, 5.6)), r = W - p, yh = y0 - up + 26 * U, ye = y0 + up + 76 * U, yg = y0 - up + 50.1 * U;
    txt(c, m ? 'All' : 'All listening', p, y0 + 50 * U + s * 0.35, s, { sans: 1, c: INK, a: a });
    txt(c, '52%', r, yh + n * 0.2, n, { c: '#fff', al: 'right', a: e });
    txt(c, 'from Home', r - 2, yh + n * 0.2 + s * 1.6, s, { sans: 1, c: '#fff', al: 'right', a: e });
    txt(c, '48%', r, ye + n * 0.2, n, { c: o.ink, al: 'right', a: e });
    txt(c, m ? 'elsewhere' : 'from everywhere else', r - 2, ye + n * 0.2 + s * 1.6, s, { sans: 1, c: o.ink, al: 'right', a: e });
    c.globalAlpha = g; // the goal, on the same scale as the band: just inside its lower edge
    c.fillStyle = '#fff';
    c.fillRect(x2, yg - 0.75, (W - x2) * g, 1.5);
    c.globalAlpha = 1;
    txt(c, 'Goal 50.1%', m ? r : x2 + 4, y0 - up + 52.2 * U + s * 1.7, s, { sans: 1, c: o.ink, a: g, al: m ? 'right' : 'left' });
  }

  /* Spotify: sixteen months, two tests. The dot is the control group, the top of the bar is the test */
  var MC = [39.8, 41.9, 42.1, 42, 45.4, 45.4, 48, null, 48.5, 49, 48.5], MT = [42.2, 43.7, 43.7, 46, 49, 49.3, 51.3, null, 52, 51.7, 51.7], PC = [6.7, 7.5, 8.7, 7.9, 9.5, 9.8, 9.5, 10.5, 11.4, 13.1], PT = [10.4, 13.2, 13.2, 14, 17, 17.3, 19.3, 20, 19.1, 20.2];
  function monthly(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, ink = o.ink, n = m ? 28 : Math.min(W * 0.034, H * 0.08), top = s * 1.4, bot = H - s * 2.4, L = p + s * 3.2, R = W - p, st = (R - L) / 16, cw = Math.min(st * 0.56, 40), Y = function (v) { return bot - ((bot - top) * v) / 60; };
    for (var g = 0; g <= 60; g += 20) {
      c.fillStyle = ink;
      c.globalAlpha = 0.14;
      c.fillRect(L, Y(g), R - L, 1);
      c.globalAlpha = 1;
      txt(c, g + '%', p, Y(g) + s * 0.35, s, { sans: 1, c: ink, a: 0.68 });
    }
    'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec,Jan,Feb,Mar,Apr'.split(',').forEach(function (l, i) {
      if (!m || i % 6 === 0) txt(c, m || i % 12 === 0 ? (i === 0 ? '2020' : i === 12 ? '2021' : l) : l, L + (i + 0.5) * st, H - s * 0.5, s, { sans: 1, c: ink, al: 'center', a: 0.68 * out(sp(t, 0.1 + i * 0.05, 0.9 + i * 0.05)) });
    });
    function set(C, T, from, t0, G) {
      T.forEach(function (v, i) {
        if (v === null) return;
        var x = L + (i + from + 0.5) * st, d = t0 + i * 0.16, a = out(sp(t, d, d + 0.7)), k = io(sp(t, d + 0.35, d + 1.35)), y0 = Y(C[i]), hi = mix(C[i], v, k), wave = Math.max(0, 1 - Math.abs(t - 5.4 - (i + from) * 0.06) * 3);
        c.globalAlpha = a;
        c.fillStyle = grad(c, 0, y0 + cw / 2, 0, Y(v) - cw / 2, G);
        rr(c, x - cw / 2, Y(hi) - cw / 2, cw, y0 - Y(hi) + cw, cw / 2);
        c.fill();
        if (wave) { c.globalAlpha = 0.5 * soft(wave); c.fillStyle = '#fff'; c.fill(); }
        c.globalAlpha = a;
        c.fillStyle = o.dark ? INK : '#fff';
        c.beginPath();
        c.arc(x, y0, cw * 0.18, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      });
    }
    set(MC, MT, 0, 0.3, o.dark ? [[0, '#4f7bff'], [1, '#9db7ff']] : [[0, '#6f97f2'], [1, '#2f5fd8']]);
    set(PC, PT, 6, 2.1, o.dark ? [[0, '#0f9f74'], [1, '#31f0ae']] : [[0, '#2fb98c'], [1, '#077a55']]);
    var a = out(sp(t, 0.3, 1.1)), b = out(sp(t, 2, 2.8)), e = out(sp(t, 5, 5.8));
    txt(c, 'Music', L + st * 0.2, Y(30), n, { c: ink, a: a });
    txt(c, 'Podcasts', R, Y(27), n, { c: ink, al: 'right', a: b });
    txt(c, '52%', L + 11 * st + 6, Y(51.7) + n * 0.3, n, { c: ink, a: e });
    txt(c, m ? 'Dot: without it' : 'Dot: the control group. Top: the test.', o.low ? (L + R) / 2 : R, m ? Y(42) : o.low ? Y(28) : top + s * 1.4, s, { sans: 1, c: ink, a: 0.75 * a, al: o.low ? 'center' : 'right' });
  }

  /* Nike: four results rise together, at one pace, and each stops at its own number */
  var NK = [[15, 'new races joined from Nike Run Club', 'new races joined', 'Races'], [11.5, 'training programs completed in Nike Training Club', 'training programs completed', 'Programs'], [8, 'new Premium subscribers', 'new Premium subscribers', 'Premium'], [4.3, 'Guided Runs completed', 'Guided Runs completed', 'Guided Runs']];
  function lines(c, s, w, size) {
    c.save();
    c.font = '500 ' + size + 'px Inter, sans-serif';
    var a = [''];
    s.split(' ').forEach(function (k) {
      var q = a[a.length - 1], n = q ? q + ' ' + k : k;
      if (q && c.measureText(n).width > w) a.push(k);
      else a[a.length - 1] = n;
    });
    c.restore();
    return a;
  }
  function lanes(c, W, H, t, o) {
    var m = o.m, p = o.p, gap = m ? 8 : o.low ? 14 : Math.max(16, W * 0.016), w = (W - 2 * p - gap * 3) / 4, s = m ? 12 : o.low ? 13 : o.l, lh = Math.round(s * 1.32), nb = Math.min(w / 2.3, H * (o.low ? 0.24 : 0.27)),
      words = NK.map(function (l) { return lines(c, w < 62 ? l[3] : m || o.low ? l[2] : l[1], w - (m ? 0 : 12), s); }), top = nb * 0.86 + words[0].length * lh + (m ? 16 : 26), full = H - top, u = sp(t, 0.4, 5.2),
      run = 15 * (u < 0.12 ? (u * u) / 0.2256 : u > 0.72 ? 1 - Math.pow((1 - u) / 0.28, 2) * 0.1489 : 0.0638 + ((u - 0.12) * 0.7873) / 0.6);
    NK.forEach(function (l, i) {
      var x = p + i * (w + gap), v = Math.min(run, l[0]), h = (full * v) / 15, y = H - h, a = out(sp(t, 0.1 + i * 0.1, 1 + i * 0.1)), go = 1 - soft(sp(run, l[0] * 0.8, l[0])), step = m ? 3 : 5, n = Math.floor(w / step), z = 41 + i * 977, r = Math.min(m ? 12 : 22, h);
      c.save();
      c.beginPath();
      c.moveTo(x, H);
      c.arcTo(x, y, x + r, y, r);
      c.arcTo(x + w, y, x + w, y + r, r);
      c.lineTo(x + w, H);
      c.clip();
      // a long exposure: solid where the column is now, thinning into streaks where it has been
      c.fillStyle = grad(c, 0, H, 0, y, [[0, 'rgba(11,11,13,0)'], [0.45, 'rgba(11,11,13,.2)'], [0.8, 'rgba(11,11,13,.78)'], [1, INK]]);
      c.fillRect(x, y, w, h);
      for (var k = 0; k <= n; k++) {
        z = (z * 16807) % 2147483647;
        var q = z / 2147483647, y1 = H - h * (0.72 - q * 0.72) * (1 - go * 0.25), lx = x + (k + 0.5) * (w / (n + 1));
        c.globalAlpha = 0.25 + 0.6 * ((q * 7) % 1);
        c.fillStyle = grad(c, 0, y1, 0, y, [[0, 'rgba(11,11,13,0)'], [0.5, 'rgba(11,11,13,.85)'], [1, INK]]);
        c.fillRect(lx - (m ? 0.5 : 0.75), y, m ? 1 : 1.5, Math.max(0, y1 - y));
      }
      c.restore();
      c.globalAlpha = 0.3 * a;
      c.fillStyle = INK;
      c.fillRect(x, H - 1, w * a, 1);
      c.globalAlpha = 1;
      var L = words[i], ty = y - (m ? 10 : 16);
      L.forEach(function (q, k) { txt(c, q, x, ty - (L.length - 1 - k) * lh, s, { sans: 1, c: INK, a: a }); });
      txt(c, '+' + Number(v.toFixed(1)) + '%', x - nb * 0.03, ty - L.length * lh - nb * 0.06, nb, { c: INK, a: a });
    });
  }

  /* Nike: count to a hundred, then keep going */
  function tape(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, v = t < 3 ? 100 * io(sp(t, 0, 3)) : 100 + 15 * soft(sp(t, 3.3, 5.1)), z = io(sp(t, 5.2, 6.8)), near = m ? 17 : W / 34, far = (W - 2 * p) / 115, st = Math.exp(mix(Math.log(near), Math.log(far), z)),
      hx = mix(W * 0.62, W - p, z), X = function (i) { return hx - (v - i) * st; }, big = m ? 88 : Math.min(W * 0.17, H * 0.4), mid = H - big * 0.98 - s * (m ? 1.6 : 0.6), h = mid * 0.5, x1 = X(100) + st * 0.5, g = out(sp(t, 2.8, 3.4));
    for (var i = Math.max(0, Math.floor(v - hx / st) - 1); i <= Math.min(115, Math.ceil(v + (W - hx) / st)); i++) {
      var on = i <= v + 0.001, more = i > 100, x = X(i), close = Math.exp(-Math.pow(((i - v) * st) / (W * 0.05), 2)) * (1 - z), hh = h * (more ? 1.5 : i % 10 === 0 ? 1 : 0.62) * (1 + close * 0.3), w = Math.max(m ? 1.2 : 2, st * (more ? 0.42 : 0.14));
      if (more && !on) continue;
      c.globalAlpha = on ? (more ? 1 : 0.85) : 0.16;
      c.fillStyle = more ? grad(c, 0, mid - hh, 0, mid, o.dark ? [[0, '#ffa766'], [1, '#e8792c']] : [[0, '#ff7a1a'], [1, '#c2560c']]) : o.ink;
      rr(c, x - w / 2, mid - hh, w, hh, w / 2);
      c.fill();
      c.globalAlpha = 1;
      if (i <= 100 && i % (m && z > 0.4 ? 50 : 20) === 0) txt(c, i, x, mid + s * 1.9, s, { sans: 1, c: o.ink, al: 'center', a: 0.72 });
    }
    c.globalAlpha = g;
    c.fillStyle = o.ink;
    c.fillRect(x1 - 0.75, mid - h * 1.75, 1.5, h * 1.75 + 8);
    c.globalAlpha = 1;
    txt(c, 'Before', x1 - 10, mid - h * 1.75 + s, s, { sans: 1, c: o.ink, al: 'right', a: g });
    txt(c, v > 100.4 ? '+' + Math.round(v - 100) + (z > 0.5 ? '%' : '') : Math.round(v), W - p, H - big * 0.06, big, { al: 'right', c: o.ink });
  }

  /* Nike: one starting point, four slopes */
  function fan(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, f = m ? 30 : Math.min(W * 0.044, H * 0.1), top = f * 1.1, bot = H - s * 2.4, x1 = W - p - (m ? 112 : Math.max(W * 0.17, s * 13)), Y = function (v) { return bot - ((bot - top) * v) / 15; },
      C = o.dark ? ['#ffb46b', '#e8924a', '#c97638', '#a7602f'] : ['#d2691e', '#c97a3a', '#cf9159', '#d9ab7f'], N = ['Races joined', 'Programs completed', 'New Premium subscribers', 'Guided Runs completed'], S = ['Races', 'Programs', 'Premium', 'Guided Runs'], last = 0;
    c.fillStyle = o.ink;
    c.globalAlpha = 0.4;
    c.fillRect(p, bot, (x1 - p) * out(sp(t, 0, 1)), 1);
    c.globalAlpha = 1;
    txt(c, 'Before', p, bot + s * 1.8, s, { sans: 1, c: o.ink, a: 0.75 * out(sp(t, 0.2, 0.9)) });
    txt(c, 'After', x1, bot + s * 1.8, s, { sans: 1, c: o.ink, al: 'right', a: 0.75 * out(sp(t, 0.7, 1.4)) });
    for (var i = 3; i >= 0; i--) {
      var j = 3 - i, k = 1 - Math.pow(1 - cl((t - 1.2 - j * 0.45) / 1.9), 5), v = NK[i][0] * k, y = Y(v), len = io(sp(t, 0.1, 1.2)), xe = mix(p, x1, len), nb = f * (i ? 1 : 1.25), e = sp(k, 0.82, 0.98);
      c.globalAlpha = sp(t, 0.8 + j * 0.1, 1.8 + j * 0.1);
      c.fillStyle = grad(c, p, 0, x1, 0, [[0, C[i] + '00'], [1, C[i] + (o.dark ? '8c' : '80')]]);
      c.beginPath();
      c.moveTo(p, bot);
      c.lineTo(xe, mix(bot, y, len));
      c.lineTo(xe, mix(bot, Y(last), len));
      c.closePath();
      c.fill();
      last = v;
      c.globalAlpha = 1;
      c.strokeStyle = grad(c, p, 0, x1, 0, [[0, o.ink], [0.35, C[i]], [1, C[i]]]);
      c.lineWidth = m ? 2 : 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(p, bot);
      c.lineTo(xe, mix(bot, y, len));
      c.stroke();
      c.fillStyle = C[i];
      c.beginPath();
      c.arc(xe, mix(bot, y, len), m ? 4 : 7, 0, 7);
      c.fill();
      txt(c, '+' + Number(v.toFixed(1)) + '%', x1 + (m ? 12 : 22), y + nb * 0.12, nb, { c: o.ink, a: e });
      txt(c, m || o.low ? S[i] : N[i], x1 + (m ? 13 : o.low ? 26 + f * 2.5 : 24), y + nb * 0.12 + (o.low ? 0 : s * 1.5), s, { sans: 1, c: o.ink, a: e * 0.8 });
    }
    c.fillStyle = o.ink;
    c.beginPath();
    c.arc(p, bot, m ? 4 : 6, 0, 7);
    c.fill();
  }

  /* Instagram: one capture opens into six parts of the app */
  function six(c, W, H, t, o) {
    var m = o.m, p = o.p, U = H / 6, gap = U * 0.16, T = ['Stories', 'Reels', 'Live', 'Chat', 'Calls', 'Notes'], C = ['#ff8a3d', '#ff5a4e', '#ff3b78', '#e553b8', '#b862ea', '#8b72ff'], sl = m ? 5 : 11, cy = H / 2, xa = W * 0.12, xb = W * (m ? 0.62 : 0.56), edge = io(sp(t, 0.2, 3.2)), mx = (xa + xb) / 2, stem = o.dark ? '#ffffff' : INK;
    T.forEach(function (l, i) {
      var y0 = cy + (i - 3) * sl, y1 = i * U + gap / 2, h = U - gap, X = mix(-4, W + 4, cl(edge * 1.5 - Math.abs(i - 2.5) * 0.1)), lx = mix(-0.3, 1.4, sp(t, 2.6 + i * 0.12, 5.2 + i * 0.12)) * W, a = out(sp(t, 2.1 + i * 0.12, 3 + i * 0.12)), nb = Math.min(h * 0.72, m ? 32 : 76);
      c.save();
      c.beginPath();
      c.rect(0, 0, X, H);
      c.clip();
      c.beginPath();
      c.moveTo(0, y0);
      c.lineTo(xa, y0);
      c.bezierCurveTo(mx, y0, mx, y1, xb, y1);
      c.lineTo(W, y1);
      c.lineTo(W, y1 + h);
      c.lineTo(xb, y1 + h);
      c.bezierCurveTo(mx, y1 + h, mx, y0 + sl + 0.4, xa, y0 + sl + 0.4);
      c.lineTo(0, y0 + sl + 0.4);
      c.closePath();
      c.fillStyle = grad(c, 0, 0, W, 0, [[0, stem], [0.13, stem], [0.5, C[i]], [1, C[i]]]);
      c.fill();
      c.clip();
      c.fillStyle = grad(c, lx - W * 0.16, 0, lx + W * 0.16, 0, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
      c.fillRect(0, 0, W, H);
      c.restore();
      txt(c, l, W - p, y1 + h / 2 + nb * 0.29 + (1 - a) * 12, nb * 0.74, { sans: 1, c: INK, al: 'right', a: a });
    });
    c.fillStyle = stem; // no hairlines where they are still one
    c.fillRect(0, cy - 3 * sl, Math.min(xa * 0.96, Math.max(0, mix(-4, W + 4, edge))), 6 * sl);
  }

  /* Instagram: three ways to share, one step at a time, together */
  function beats(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, row = H / 3, u = Math.max(0, t - 0.5) / 1.05, g = m ? 6 : 12, w = (W - 2 * p - g * 4) / 5, h = m ? Math.min(row * 0.5, w * 1.1) : Math.min(row * 0.62, 170);
    [[2, 'Share from glasses'], [3, 'Glasses as a third camera'], [5, 'Before']].forEach(function (r, j) {
      var y = row * (j + 1) - h, a = out(sp(t, j * 0.1, 0.9 + j * 0.1)), done = out(cl((u - r[0]) * 2.4)), nb = m ? 46 : Math.min(h * 0.98, 150), last = r[0] === 5;
      txt(c, r[1], p, y - s * 0.85, s, { sans: 1, c: INK, a: a });
      for (var i = 0; i < r[0]; i++) {
        var x = p + i * (w + g), k = io(cl(u - i));
        c.globalAlpha = 0.16 * a;
        c.fillStyle = INK;
        rr(c, x, y, w, h, h * 0.26);
        c.fill();
        c.globalAlpha = 1;
        if (!k) continue;
        c.save();
        c.clip();
        c.fillStyle = j ? INK : '#fff';
        c.fillRect(x, y, w * k, h);
        c.restore();
      }
      txt(c, r[0], last ? W - p - w * (m ? 0.26 : 0.18) : p + r[0] * (w + g) + (m ? 4 : 12), y + h * 0.5 + nb * 0.31, nb, { c: last ? '#fff' : INK, a: done, al: last ? 'right' : 'left' });
    });
  }

  /* Instagram: five steps, then three, then one leap */
  function leap(c, W, H, t, o) {
    var m = o.m, p = o.p, s = o.s, d = m ? 7 : 12, base = H - s * (m ? 3.4 : 3.9), x0 = p + d, L = W - 2 * p - 2 * d, a = io(sp(t, 2.9, 3.8)), b = io(sp(t, 5.4, 6.3)), pos = [0, 0.25, 0.5, mix(0.75, 0.5, a), 1],
      on = [1, 1 - soft(sp(t, 2.6, 3.2)), 1 - soft(sp(t, 2.7, 3.3)), 1 - soft(sp(t, 5.1, 5.7)), 1], G = grad(c, x0, 0, x0 + L, 0, o.dark ? [[0, '#ff8a3d'], [0.5, '#ff4d86'], [1, '#b46bff']] : [[0, '#f2560f'], [0.5, '#e8135f'], [1, '#8a2be8']]);
    c.fillStyle = o.ink;
    c.globalAlpha = 0.2;
    c.fillRect(x0, base, L * out(sp(t, 0, 1)), 1);
    c.globalAlpha = 1;
    function hops(P, t0, t1, fade) {
      if (t < t0 || fade <= 0) return;
      var n = P.length - 1, u = sp(t, t0, t1) * n;
      c.globalAlpha = fade;
      c.strokeStyle = c.fillStyle = G;
      c.lineWidth = m ? 2.5 : 4;
      c.lineCap = 'round';
      for (var i = 0; i < n; i++) {
        var k = soft(cl(u - i)), a0 = x0 + P[i] * L, a1 = x0 + P[i + 1] * L, h = Math.min(base - d - 2, (a1 - a0) * (m ? 1.1 : 0.62));
        if (k <= 0) break;
        c.beginPath();
        c.moveTo(a0, base);
        for (var q = 1; q <= 48; q++) { var z = (q / 48) * k; c.lineTo(mix(a0, a1, z), base - 4 * h * z * (1 - z)); }
        c.stroke();
        if (k < 1 || i === n - 1) { c.beginPath(); c.arc(mix(a0, a1, k), base - 4 * h * k * (1 - k), d, 0, 7); c.fill(); }
      }
      c.globalAlpha = 1;
    }
    hops([0, 0.25, 0.5, 0.75, 1], 0.4, 2.5, 1 - soft(sp(t, 2.7, 3.3)));
    hops([0, 0.5, 1], 3.8, 5, 1 - soft(sp(t, 5.2, 5.8)));
    hops([0, 1], 6.3, 7.6, 1);
    [['Capture'], ['Import to the', 'glasses app'], ['Import to', 'Instagram'], ['Create'], ['Share']].forEach(function (l, i) {
      var e = on[i] * out(sp(t, i * 0.09, 0.8 + i * 0.09)), x = x0 + pos[i] * L, y = base + (1 - on[i]) * 26;
      c.globalAlpha = e;
      c.fillStyle = o.ink;
      c.beginPath();
      c.arc(x, y, m ? 3.5 : 5, 0, 7);
      c.fill();
      c.globalAlpha = 1;
      if (m && (i === 1 || i === 2)) return; // no room for these two on a phone: the words above the chart say five
      l.forEach(function (w, j) { txt(c, w, i ? (i === 4 ? W - p : x) : p, y + s * 2 + j * s * 1.35, s, { sans: 1, c: o.ink, a: e * (m && i === 3 ? a : 1), al: i ? (i === 4 ? 'right' : 'center') : 'left' }); });
    });
  }

  var ALL = { past: [past, 5.6], thousand: [thousand, 6.8], gap: [gap, 5.8], ranks: [ranks, 6], flow: [flow, 7], months: [monthly, 7], lanes: [lanes, 5.6], tape: [tape, 7], fan: [fan, 4.8], six: [six, 5.8], beats: [beats, 6.4], leap: [leap, 7.7] },
    KIT = { INK: INK, cl: cl, mix: mix, sp: sp, out: out, io: io, soft: soft, txt: txt, rr: rr, grad: grad };
  for (var more in window.figs || {}) ALL[more] = window.figs[more]; // a page can bring its own
  var A = function (q, e) { return [].slice.call((e || document).querySelectorAll(q)); },
    F = A('[data-fig]').map(function (el) {
      var a = ALL[el.dataset.fig], cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      el.appendChild(cv);
      return { el: el, cv: cv, c: cv.getContext('2d'), draw: a[0], len: a[1], t: 0, seen: false, sig: '' };
    });
  // big numbers with a goal: they count, and their lines fill, the same way
  A('.fig--pin .results__b').forEach(function (el) {
    var N = A('.big', el).map(function (b) {
      var n = b.querySelector('[data-count]'), l = b.querySelector('.goal i'), s = n && n.textContent, m = s && s.match(/[\d.]+/);
      if (n) n.setAttribute('aria-label', s);
      if (l) l.style.transition = 'none';
      return { n: n, l: l, s: s, m: m && m[0], dp: m ? (m[0].split('.')[1] || '').length : 0 };
    });
    F.push({ el: el, len: 3.4, t: 0, seen: false, sig: '', put: function (t) {
      N.forEach(function (b, i) {
        var k = out(sp(t, 0.1 + i * 1.1, 2 + i * 1.1));
        if (b.m) b.n.textContent = b.s.replace(b.m, (+b.m * k).toFixed(b.dp));
        if (b.l) b.l.style.transform = 'scaleX(' + k.toFixed(4) + ')';
      });
    } });
  });
  if (!F.length) return;
  var raf = 0, was = 0,
    up = matchMedia('(max-width: 767px) and (orientation: portrait)'),
    still = function () { return calm.matches || /[?&]static\b/.test(location.search); };
  F.forEach(function (f) {
    f.hold = f.el.closest('.fig--pin');
    f.pin = f.hold && f.hold.querySelector('.pin');
    f.hd = 0;
  });
  // A chart shows as large as it can. Where its words would make it small, they go by before it holds; on a phone held upright its title stays.
  function lay(f) {
    if (!f.pin) return;
    var h = f.hold, q = function (s) { return f.pin.querySelector(s); }, ti = q('h2'), lab = q('.lab'), le = q('.lead:not(.fig__k)'), tall = function (e) { return e ? e.offsetHeight + parseFloat(getComputedStyle(e).marginTop) + parseFloat(getComputedStyle(e).marginBottom) : 0; };
    var nx = ti && (ti.nextElementSibling || ti.parentElement.nextElementSibling), cs, pad, end;
    while (nx && nx.classList.contains('sr-only')) nx = nx.nextElementSibling;
    if (nx) ti.style.marginBottom = nx.style.marginTop = '';
    h.style.removeProperty('--hd');
    h.classList.remove('is-bare');
    f.hd = 0;
    f.go = [];
    if (!still()) {
      cs = getComputedStyle(f.pin); pad = parseFloat(cs.paddingTop); end = f.pin.clientHeight - parseFloat(cs.paddingBottom);
      var top = f.el.offsetTop,
        room = f.put ? end - top : f.el.offsetHeight, need = f.put ? f.el.offsetHeight : f.el.dataset.fig === 'sizes' && up.matches ? f.el.clientWidth * 0.58 - 2 : up.matches ? 400 : innerHeight < 541 ? 1e4 : 280;
      if (f.put && top < pad + 8) room = -1;
      if (room < need) {
        var words = tall(lab) + tall(le);
        if (up.matches && room + words >= (f.put ? need : 270)) { f.hd = words; f.go = [lab, le]; f.up = tall(lab); }
        else { f.hd = f.el.offsetTop - pad; f.go = [lab, ti, le]; h.classList.add('is-bare'); }
        f.hd = Math.max(0, Math.round(f.hd));
        h.style.setProperty('--hd', f.hd + 'px');
      }
    }
    [lab, ti, le].forEach(function (e) { if (e) e.style.opacity = e.style.transition = ''; });
    // the title stays only while its chart does, then the two leave together: its margin keeps it from staying any longer
    if (nx && up.matches && !still() && !h.classList.contains('is-bare')) {
      var keep = Math.floor(end - pad - ti.offsetHeight);
      nx.style.marginTop = parseFloat(getComputedStyle(nx).marginTop) - keep + 'px';
      ti.style.marginBottom = keep + 'px';
    }
    f.g = -1;
  }
  function size(f) {
    if (f.put) return;
    var cs = getComputedStyle(f.el), r = Math.min(2, devicePixelRatio || 1);
    f.W = f.el.clientWidth;
    f.H = f.el.clientHeight;
    f.o = { p: parseFloat(cs.paddingLeft), s: parseFloat(cs.fontSize), m: f.W < 640 && f.H > f.W * 0.45, low: f.H < 260 };
    f.o.l = f.o.m ? 15 : Math.max(16, Math.min(24, f.W * 0.0135));
    f.r = r;
    f.cv.width = Math.round(f.W * r);
    f.cv.height = Math.round(f.H * r);
    f.sig = '';
  }
  function show(f) {
    var dark = document.documentElement.dataset.theme !== 'light', sig = f.t.toFixed(3) + dark;
    if (sig === f.sig || (!f.put && !f.W)) return;
    f.sig = sig;
    if (f.put) return f.put(f.t);
    f.o.dark = dark;
    f.o.ink = dark ? '#fff' : INK;
    f.c.setTransform(f.r, 0, 0, f.r, 0, 0);
    f.c.clearRect(0, 0, f.W, f.H);
    f.c.globalAlpha = 1;
    f.draw(f.c, f.W, f.H, f.t, f.o, KIT);
  }
  // it starts as its title settles, so nobody scrolls past an empty chart, is drawn a little before it lets go, and rests
  function loop(n) {
    var dt = Math.min(0.05, was ? (n - was) / 1000 : 0.016), go = false, H = innerHeight;
    was = n;
    F.forEach(function (f) {
      if (!f.seen) return;
      if (still() || !f.pin) f.t = f.len;
      else {
        var b = f.hold.getBoundingClientRect(), y = -b.top - f.hd, run = b.height - f.pin.offsetHeight, from = H * (f.put ? 0.06 : 0.42), to = f.len * cl((y + from) / (run + from - H * 0.24)), g = -b.top;
        f.t = Math.abs(to - f.t) < 0.004 ? to : f.t + (to - f.t) * (1 - Math.exp(-dt * 9));
        if (f.t !== to) go = true;
        if (f.hd && g !== f.g) {
          f.g = g;
          var bare = f.go.length > 2, o = bare ? 1 - cl((g - f.hd + 46) / 40) : 1 - cl((g - (f.up || 0) + 4) / 30);
          f.go.forEach(function (e, i) {
            if (!e) return;
            e.style.transition = g > 0 ? 'none' : '';
            e.style.opacity = g > 0 ? (!bare && !i ? 1 - cl((g + 4) / 30) : o).toFixed(3) : '';
          });
        }
      }
      show(f);
    });
    raf = go ? requestAnimationFrame(loop) : 0;
    if (!go) was = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(loop); }
  var io2 = new IntersectionObserver(function (es) {
    es.forEach(function (e) { F.find(function (f) { return f.el === e.target; }).seen = e.isIntersecting; });
    wake();
  });
  addEventListener('scroll', function () { if (F.some(function (f) { return f.seen; })) wake(); }, { passive: true });
  var ro = new ResizeObserver(function (es) { es.forEach(function (e) { size(F.find(function (f) { return f.el === e.target; })); }); wake(); }),
    wide = 0;
  // a phone's own bars come and go as it scrolls: only a real change of size lays the charts out again
  addEventListener('resize', function () {
    if (innerWidth === wide && up.matches) return;
    wide = innerWidth;
    F.forEach(lay);
    wake();
  });
  function start() { wide = innerWidth; F.forEach(function (f) { lay(f); size(f); io2.observe(f.el); ro.observe(f.el); }); }
  Promise.all([document.fonts.load('italic 40px "Instrument Serif"'), document.fonts.load('500 14px Inter')]).then(start, start);
  new MutationObserver(function () { F.forEach(function (f) { f.sig = ''; }); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('beforeprint', function () { F.forEach(function (f) { f.t = f.len; show(f); }); });
})();
