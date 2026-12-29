// The Etsy page's own charts, drawn with figs.js: draw(c, W, H, t, o, K). Loaded before it.
(function () {
  /* thirteen places settle into eight. -1: leaves the menu */
  var OLD = [['Search', -1], ['Dashboard', 0], ['Listings', 1], ['Messages', 2], ['Orders', 3], ['Etsy search visibility', 4], ['Stats', 4], ['Customer service stats', 4], ['Marketing', 5], ['Finances', 6], ['Apps', -1], ['Help', -1], ['Settings', 7]],
    NEW = ['Home', 'Listings', 'Messages', 'Orders', 'Insights', 'Marketing', 'Finances', 'Settings'];
  function settle(c, W, H, t, o, K) {
    var m = o.m, p = o.p, s = m ? 12 : o.s, U = H / 13, V = H / 8, h = U * 0.48, stub = m ? 12 : 34, xa = p + (m ? 134 : s * 13), nb = m ? 21 : Math.min(V * 0.6, W * 0.036), xb = W - p - (m ? 82 : nb * 4), mx = (xa + xb) / 2;
    OLD.forEach(function (q, i) {
      var y = U * (i + 0.5), a = K.out(K.sp(t, i * 0.05, 0.8 + i * 0.05)), gone = q[1] < 0 ? K.soft(K.sp(t, 1.3, 2.1)) : 0, k = K.io(K.sp(t, 1.6 + i * 0.06, 3.4 + i * 0.06)), hot = q[1] === 4 || q[1] === 0;
      K.txt(c, q[0], p, y + s * 0.36, s, { sans: 1, c: o.ink, a: a * K.mix(1, 0.62, gone) });
      if (q[1] < 0) {
        c.globalAlpha = 0.26 * a;
        c.fillStyle = o.ink;
        K.rr(c, xa, y - h / 2, K.mix(stub, m ? 6 : 12, gone), h, h / 2);
        c.fill();
        c.globalAlpha = 1;
        return;
      }
      var y1 = V * (q[1] + 0.5) + (q[1] === 4 ? i - 6 : 0) * h;
      c.save();
      c.beginPath();
      c.rect(xa - 1, 0, K.mix(xa + stub, xb, k) - xa + 1, H);
      c.clip();
      c.globalAlpha = a;
      c.fillStyle = K.grad(c, xa, 0, xb, 0, o.dark ? (hot ? [[0, '#8a4a1e'], [1, '#ff8a3c']] : [[0, '#4d3222'], [1, '#a8663a']]) : hot ? [[0, '#ffc08a'], [1, '#f1641e']] : [[0, '#ffd9b8'], [1, '#ffb27a']]);
      c.beginPath();
      c.moveTo(xa, y - h / 2);
      c.bezierCurveTo(mx, y - h / 2, mx, y1 - h / 2, xb, y1 - h / 2);
      c.lineTo(xb, y1 + h / 2 + 0.3);
      c.bezierCurveTo(mx, y1 + h / 2 + 0.3, mx, y + h / 2, xa, y + h / 2);
      c.closePath();
      c.fill();
      c.restore();
    });
    NEW.forEach(function (l, i) { K.txt(c, l, xb + (m ? 10 : 20), V * (i + 0.5) + nb * 0.3, nb, { c: o.ink, a: K.out(K.sp(t, 3.1 + i * 0.09, 4 + i * 0.09)) }); });
  }
  /* nine tasks, cleared by two sentences and three taps */
  function clear(c, W, H, t, o, K) {
    var m = o.m, p = o.p, s = o.s, R = m ? Math.min((W - 2 * p) / 2, H * 0.31) : Math.min(H / 2, W * 0.24), cx = m ? W / 2 : W - p - R, cy = m ? R : H / 2, th = R * 0.2, r = R - th / 2, seg = (Math.PI * 2) / 9, G = 0.075, J = [[4, '4 orders to ship', 'Print the labels', 1.4], [3, '3 messages to answer', 'Reply to them', 3], [2, '2 listings to renew', 'Tap to renew', 4.6]], left = 9, n = 0;
    c.strokeStyle = K.INK;
    c.lineWidth = th;
    c.lineCap = 'butt';
    J.forEach(function (j, q) {
      for (var i = 0; i < j[0]; i++, n++) {
        var a0 = -Math.PI / 2 + n * seg + G / 2, a1 = a0 + seg - G, a = K.mix(a0, a1, K.io(K.sp(t, n * 0.06, 0.8 + n * 0.06))), t0 = j[3] + i * (q === 2 ? 0.45 : 0.13), b = K.mix(a0, a1, K.io(K.sp(t, t0, t0 + 0.7)));
        c.globalAlpha = 0.14;
        c.beginPath();
        c.arc(cx, cy, r, a0, a);
        c.stroke();
        c.globalAlpha = 1;
        if (b < a) { c.beginPath(); c.arc(cx, cy, r, b, a); c.stroke(); }
        if (t > t0 + 0.45) left--;
      }
    });
    K.txt(c, left, cx - R * 0.03, cy + R * 0.33, R * 1.05, { c: K.INK, al: 'center', a: K.out(K.sp(t, 0.1, 0.9)) });
    J.forEach(function (j, i) {
      var y = m ? 2 * R + 46 + i * ((H - 2 * R - 56) / 2) : H * (0.2 + i * 0.31), a = K.out(K.sp(t, 0.3 + i * 0.12, 1.1 + i * 0.12)), fz = m ? 24 : Math.min(W * 0.044, H * 0.13), w = K.txt(c, j[1], p, y, fz, { c: K.INK, a: a * K.mix(1, 0.72, K.sp(t, j[3] + 0.1, j[3] + 0.9)) });
      c.fillStyle = K.INK;
      c.fillRect(p, y - fz * 0.24, w * K.io(K.sp(t, j[3] + 0.1, j[3] + 0.9)), m ? 1.5 : 2);
      if (!m) K.txt(c, j[2], p + 2, y + s * 2, s, { sans: 1, c: K.INK, a: a });
    });
  }
  /* seven sizes, every width to scale */
  function sizes(c, W, H, t, o, K) {
    var m = o.m, p = o.p, s = o.s, base = H - s * 3.4, full = Math.min(W - 2 * p, base * 2), k1 = full / 1920, Z = [['XS', 390], ['S', 480], ['M', 640], ['L', 900], ['XL', 1200], ['XXL', 1440], ['TV', 1920]], C = o.dark ? ['#ffe9d6', '#ffd3ae', '#ffba85', '#ff9f5b', '#f98237', '#dd6420', '#a94512'] : ['#a94512', '#cf5a1a', '#ee7a2e', '#ff9f5b', '#ffba85', '#ffd3ae', '#ffe6d0'], now = 390, bg = Math.min((W - 2 * p - full) * 0.42, H * 0.26);
    for (var i = 6; i >= 0; i--) {
      var t0 = i ? 0.6 + i * 0.55 : 0, k = K.out(K.sp(t, t0, t0 + 1.2)), v = K.mix(i ? Z[i - 1][1] : 0, Z[i][1], k);
      if (k <= 0) continue;
      now = Math.max(now, v);
      c.fillStyle = C[i];
      c.beginPath();
      c.arc(p + (v * k1) / 2, base, (v * k1) / 2, Math.PI, 0);
      c.closePath();
      c.fill();
    }
    c.fillStyle = o.ink;
    c.globalAlpha = 0.3;
    c.fillRect(p, base, W - 2 * p, 1);
    c.globalAlpha = 1;
    Z.forEach(function (z, i) {
      var t0 = i ? 0.6 + i * 0.55 : 0, e = K.out(K.sp(t, t0 + 0.4, t0 + 1.2)), x = p + z[1] * k1, al = i === 6 && x > W - p - 20 ? 'right' : 'center';
      if ((m && i % 3) || (i === 1 && (z[1] - Z[0][1]) * k1 < s * 2.8)) return;
      c.globalAlpha = e;
      c.fillStyle = o.ink;
      c.fillRect(x - 0.5, base, 1, 7);
      c.globalAlpha = 1;
      K.txt(c, z[0], x, base + s * 1.75, s, { sans: 1, c: o.ink, al: al, a: e });
      K.txt(c, z[1].toLocaleString('en-US'), x, base + s * 3.1, s, { sans: 1, c: o.ink, al: al, a: e * 0.75 });
    });
    if (!m && bg > 60) K.txt(c, Math.round(now).toLocaleString('en-US'), W - p, base - bg * 0.14, bg, { c: o.ink, al: 'right', a: K.out(K.sp(t, 0.1, 0.9)) });
  }
  window.figs = { settle: [settle, 5.2], clear: [clear, 6.4], sizes: [sizes, 5.4] };
})();
