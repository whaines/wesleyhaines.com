/* wesleyhaines.com: the silk that lies over each project in Home's Silk layout (LAY.silk in home-views.js).
   The cloth is a grid of points held together by threads, moved a few hundred times a second; WebGL draws it as one smooth sheet, with its
   own light and shadow. There are no libraries in it. homeSilk(canvas) answers null where the browser can't draw it.
   Everything is measured in the page's own pixels, and z is the height above the page. */
window.homeSilk = function (cv) {
  'use strict';
  var gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;

  var W = 0, H = 0, DPR = 1, screen = 1, D = 0; // the page, how sharp, and how far away the eye is
  var LX = -0.62, LY = -0.66, LZ = 0.95; // where the light comes from: a big window, up and to the left
  var ZM = 1000; // nothing is ever higher than this
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- The cloth ---------- */
  var STEP = 1 / 480, G = 2300, WARM = 150; // seconds between two looks at the cloth, and gravity
  var nx = 0, ny = 0, N = 0, sx = 1, sy = 1, cw = 0, ch = 0; // points across and down, the thread between two of them, the size of the sheet
  var x, y, z, px, py, pz, w, hx, hy, hz, fx, fy; // where every point is and was, whether it can move, where it lay before it was taken hold of, and where it is let fall
  var A, B, L, K, M = 0, WEB = 0, SQ = 0; // the threads: from, to, how long (squared), how firm; the web comes first, then what keeps it square, then what keeps it smooth
  var head, next, cell, col, row, GW = 0, GH = 0; // which points are near which
  var ground = null, slopeX, slopeY, gw = 0, gh = 0, CELL = 4; // the shape of the work underneath, and how it slopes
  var hand = null, slip = null, back = null, fall = 0, age = 0, quiet = 0, asleep = true, folded = false, acc = 0, odd = 0, seed = 0, warm = 0, down = 0;
  var cover = null, cwn = 0, chn = 0, CC = 26, under = [];

  function sheet(width, height, points) {
    var t = Math.sqrt((width * height) / points), ax = Math.max(12, Math.round(width / t)) + 1, ay = Math.max(12, Math.round(height / t)) + 1;
    cw = width; ch = height; sx = width / (ax - 1); sy = height / (ay - 1);
    if (ax === nx && ay === ny) { lengths(); return; }
    nx = ax; ny = ay; N = nx * ny;
    x = new Float32Array(N); y = new Float32Array(N); z = new Float32Array(N); px = new Float32Array(N); py = new Float32Array(N); pz = new Float32Array(N);
    w = new Float32Array(N); hx = new Float32Array(N); hy = new Float32Array(N); hz = new Float32Array(N); fx = new Float32Array(N); fy = new Float32Array(N); next = new Int32Array(N); cell = new Int32Array(N); col = new Int16Array(N); row = new Int16Array(N);
    for (var k = 0; k < N; k++) { col[k] = k % nx; row[k] = (k / nx) | 0; }
    var a = [], b = [], kind = [], i, j;
    var tie = function (p, q, k) { a.push(p); b.push(q); kind.push(k); };
    for (j = 0; j < ny; j++) for (i = 0; i + 1 < nx; i++) tie(j * nx + i, j * nx + i + 1, 0);
    for (i = 0; i < nx; i++) for (j = 0; j + 1 < ny; j++) tie(j * nx + i, (j + 1) * nx + i, 1);
    WEB = a.length;
    for (j = 0; j + 1 < ny; j++) for (i = 0; i + 1 < nx; i++) { tie(j * nx + i, (j + 1) * nx + i + 1, 2); tie(j * nx + i + 1, (j + 1) * nx + i, 2); }
    SQ = a.length;
    for (j = 0; j < ny; j++) for (i = 0; i + 4 < nx; i++) tie(j * nx + i, j * nx + i + 4, 3); // these keep a fold from being a crease
    for (i = 0; i < nx; i++) for (j = 0; j + 4 < ny; j++) tie(j * nx + i, (j + 4) * nx + i, 4);
    for (j = 0; j + 3 < ny; j++) for (i = 0; i + 3 < nx; i++) { tie(j * nx + i, (j + 3) * nx + i + 3, 5); tie(j * nx + i + 3, (j + 3) * nx + i, 5); }
    M = a.length; A = new Uint16Array(a); B = new Uint16Array(b); K = new Float32Array(M); L = new Float32Array(M); sheet.kind = kind;
    lengths(); mesh();
  }
  function lengths() {
    var l = [sx, sy, Math.hypot(sx, sy), sx * 4, sy * 4, Math.hypot(sx, sy) * 3], k = [1, 1, 0.3, 0.06, 0.06, 0.05];
    for (var i = 0; i < M; i++) { L[i] = l[sheet.kind[i]] * l[sheet.kind[i]]; K[i] = k[sheet.kind[i]]; }
  }
  // how high the work underneath stands at a point
  function relief(X, Y) {
    var u = X / CELL, v = Y / CELL;
    if (!ground || u < 0 || v < 0 || u >= gw - 1 || v >= gh - 1) return 0;
    var i = u | 0, j = v | 0, q = j * gw + i; u -= i; v -= j;
    return (ground[q] * (1 - u) + ground[q + 1] * u) * (1 - v) + (ground[q + gw] * (1 - u) + ground[q + gw + 1] * u) * v;
  }
  /* High over the page, billowing. A sheet let fall by itself would land flat; laid down by hand it is gathered here and there, and that is
     where its folds come. Every one is gathered a little differently. */
  function hang(cx, cy, tight, lift) {
    seed = (seed + 1) % 11; var turn = (seed % 2 ? -1 : 1) * 0.03, c = Math.cos(turn), n = Math.sin(turn), a = Math.min(cw, ch) / 720, b = Math.sqrt(a);
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var k = j * nx + i, u = i * sx - cw / 2, v = j * sy - ch / 2, p = u / b + seed * 137, q = v / b + seed * 71, X = u * tight, Y = v * tight, t;
      t = 17 * b * Math.sin((p * 0.94 + q * 0.34) * 0.0262 + 1.6 * Math.sin(q * 0.0071) + 0.4); X += t * 0.94; Y += t * 0.34;
      t = 15 * b * Math.sin((q * 0.90 - p * 0.44) * 0.0281 + 1.7 * Math.sin(p * 0.0063 + 1)); X -= t * 0.44; Y += t * 0.90;
      t = 12 * b * Math.sin((p * 0.6 + q * 0.8) * 0.0347 + 1.4 * Math.sin((p - q) * 0.0052)); X += t * 0.6; Y += t * 0.8;
      X += a * 16 * Math.sin(q * 0.0083 + 0.6); Y += a * 16 * Math.sin(p * 0.0076 + 1.1);
      fx[k] = cx + X * c - Y * n; fy[k] = cy + X * n + Y * c; x[k] = cx + (fx[k] - cx) * 1.05; y[k] = cy + (fy[k] - cy) * 1.05;
      z[k] = lift + 26 * a * (Math.sin(u * 0.0095 + v * 0.0052 + seed) + Math.sin(v * 0.0115 - u * 0.0048 + seed * 2) * 0.8 + Math.sin(u * 0.0163 - v * 0.0091 + 2) * 0.4)
        + 46 * ((u * u) / (cw * cw / 4) + (v * v) / (ch * ch / 4)) - (u / cw + v / ch) * lift * 0.2;
      px[k] = x[k]; py[k] = y[k]; pz[k] = z[k]; w[k] = 1;
    }
    hand = slip = back = null; fall = 1; age = 0; quiet = 0; asleep = false; folded = false; acc = down = 0; warm = WARM;
  }
  // the threads, from one to another of them. Half the difference is made up at a time, without the square root
  function threads(from, to) {
    for (var q = from; q < to; q++) {
      var a = A[q], b = B[q], dx = x[a] - x[b], dy = y[a] - y[b], dz = z[a] - z[b], l = L[q], k = K[q], d = dx * dx + dy * dy + dz * dz, wa = w[a], wb = w[b];
      if (k < 0.1 && d > l) continue; // these only push
      if (d < l && k === 1) k = 0.3; // silk pulls far more than it pushes
      d = (0.5 - l / (d + l)) * 2 * k; if (wa + wb < 1.5) { if (wa + wb === 0) continue; } else d *= 0.5;
      wa *= d; wb *= d; x[a] -= dx * wa; y[a] -= dy * wa; z[a] -= dz * wa; x[b] += dx * wb; y[b] += dy * wb; z[b] += dz * wb;
    }
  }
  // where the silk lies over itself, one layer rests on the other
  function layers() {
    var r = Math.min(sx, sy) * 0.9, r2 = r * r, gx = Math.ceil((W + 600) / r) + 2, gy = Math.ceil((H + 600) / r) + 2, i, j, a, b, c, n;
    if (!head || GW !== gx || GH !== gy) { GW = gx; GH = gy; head = new Int32Array(gx * gy); }
    head.fill(-1);
    for (i = 0; i < N; i++) {
      a = ((x[i] + 300) / r) | 0; b = ((y[i] + 300) / r) | 0; c = a < 1 || b < 1 || a >= gx - 1 || b >= gy - 1 ? -1 : b * gx + a;
      cell[i] = c; if (c >= 0) { next[i] = head[c]; head[c] = i; }
    }
    for (i = 0; i < N; i++) {
      c = cell[i]; if (c < 0) continue;
      var ix = col[i], iy = row[i], X = x[i], Y = y[i], Z = z[i];
      for (n = 0; n < 5; n++) {   // itself and half of what is round it: the other half looks this way
        j = n === 0 ? next[i] : head[n === 1 ? c + 1 : c + gx + n - 3];
        for (; j >= 0; j = next[j]) {
          var dz = Z - z[j]; if (dz > r || dz < -r) continue;
          var jx = col[j] - ix, jy = row[j] - iy; if (jx < 3 && jx > -3 && jy < 3 && jy > -3) continue;
          var dx = X - x[j], dy = Y - y[j], d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= r2 || d2 < 1e-6) continue;
          var t = w[i] + w[j]; if (t === 0) continue;
          var d = Math.sqrt(d2), s = (r - d) / d / t, p = s * w[i], q = s * w[j];
          X = x[i] += dx * p; Y = y[i] += dy * p; Z = z[i] += dz * p; x[j] -= dx * q; y[j] -= dy * q; z[j] -= dz * q;
          var vx = (X - px[i] - x[j] + px[j]) * 0.12, vy = (Y - py[i] - y[j] + py[j]) * 0.12; // and rubs
          px[i] += vx * w[i]; py[i] += vy * w[i]; px[j] -= vx * w[j]; py[j] -= vy * w[j];
        }
      }
    }
  }
  function step() {
    var h = STEP, k, max = sx * 0.5, g = warm > 0 ? 0 : G * h * h, low = fall && !hand ? g * (1 - 0.62 * smooth((age - 1.2) / 0.5)) : g * 0.4; // what lies keeps only some of its weight, so that its folds stay full
    if (warm > 0) warm--; else age += h;
    // air: a falling sheet floats, and one that has landed comes to rest
    var calm = !hand && !slip && !back, rest = calm ? smooth((age - (fall ? 1.35 : 0.5)) / 0.8) : 0;
    var air = warm > 0 ? 0.97 : 0.9976 - rest * 0.02, up = warm > 0 ? 0.95 : fall && z ? 0.9915 : 0.9955;
    var home = 0, hm = 0, arch = 0;
    if (back) {
      back.t += h; var t = back.t / back.len;
      home = 5 + 9 * smooth(t * 1.4); hm = 1 - 2 * home * h; home = home * home * h * h; arch = 70 * Math.sin(Math.PI * clamp(t, 0, 1));
      if (t > 1.25) { back = null; home = 0; age = 2; fall = 1; folded = false; api.lifted = false; }
    }
    var soft = fall && !hand && !back && warm <= 0, lay = fall && !hand && !back ? 0.03 * (1 - smooth((age - 0.9) / 0.6)) : 0;
    for (k = 0; k < N; k++) {
      var vx = clamp((x[k] - px[k]) * air, -max, max), vy = clamp((y[k] - py[k]) * air, -max, max), vz = clamp((z[k] - pz[k]) * up, -max, max);
      if (soft && vz < 0 && z[k] < 130) vz *= 0.95 + 0.05 * Math.max(z[k], 0) / 130; // the air under it gives way slowly
      px[k] = x[k]; py[k] = y[k]; pz[k] = z[k];
      if (w[k] === 0) continue;
      if (home) {
        x[k] += vx * hm + (hx[k] - x[k]) * home; y[k] += vy * hm + (hy[k] - y[k]) * home; z[k] += vz * hm + (hz[k] + arch * back.far[k] - z[k]) * home;
      } else { x[k] += vx; y[k] += vy; z[k] += vz - (z[k] < 90 || fall ? low : g); }
      if (lay) { vx = (fx[k] - x[k]) * lay; vy = (fy[k] - y[k]) * lay; x[k] += vx; y[k] += vy; px[k] += vx * 0.9; py[k] += vy * 0.9; }
    }
    if (hand) {
      if (slip) {
        slip.t += h; slip.v = Math.min(slip.v + slip.a * h, 3400);
        hand.tx += slip.x * slip.v * h; hand.ty += slip.y * slip.v * h; hand.tz += (170 - hand.tz) * h * 5;
      }
      var e = 1 - Math.exp(-h * 70);
      hand.x += (hand.tx - hand.x) * e; hand.y += (hand.ty - hand.y) * e; hand.z += (hand.tz - hand.z) * (1 - Math.exp(-h * 14));
      hand.g += (0.3 - hand.g) * (1 - Math.exp(-h * 9)); // it gathers
      for (k = 0; k < hand.i.length; k++) {
        var p = hand.i[k]; x[p] = hand.x + hand.ox[k] * hand.g; y[p] = hand.y + hand.oy[k] * hand.g; z[p] = Math.max(hand.z + hand.oz[k] * hand.g, relief(x[p], y[p]) + 2);
      }
    }
    threads(0, SQ); if (odd & 1) threads(SQ, M); if (!back) threads(0, WEB);
    if (hand) {
      // the pull reaches the far end at once: nothing is further from the hand than its thread is long
      for (k = 0; k < N; k++) {
        if (w[k] === 0) continue;
        var dx = x[k] - hand.x, dy = y[k] - hand.y, dz = z[k] - hand.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), m = hand.far[k];
        if (d > m) { d = 1 - m / d; x[k] -= dx * d; y[k] -= dy * d; z[k] -= dz * d; }
      }
    }
    odd++; if (folded && !back && odd % 3 === 0) layers();
    var rub = slip ? 0.02 : hand ? 0.05 : 0.3;
    for (k = 0; k < N; k++) {
      if (z[k] > 90 || w[k] === 0) continue;
      var f = relief(x[k], y[k]) + 2;
      if (z[k] >= f) continue;
      if (f > 2.05) {   // it slides off whatever slopes
        var c = Math.round(y[k] / CELL) * gw + Math.round(x[k] / CELL), gx = slopeX[c], gy = slopeY[c], n = 1 / (gx * gx + gy * gy + 1), pen = f - z[k];
        if (!back) { x[k] -= gx * n * pen * 0.7; y[k] -= gy * n * pen * 0.7; }
        z[k] = Math.max(z[k] + n * pen, relief(x[k], y[k]) + 1.6);
      } else z[k] = f;
      px[k] += (x[k] - px[k]) * rub; py[k] += (y[k] - py[k]) * rub; pz[k] += (z[k] - pz[k]) * 0.5;
    }
  }

  /* ---------- What can be done with it ---------- */
  // where a point of the cloth is seen
  function seen(k, q) { var s = D / (D - z[k]); q[0] = W / 2 + (x[k] - W / 2) * s; q[1] = H / 2 + (y[k] - H / 2) * s; return q; }
  function lifted(X, Y, Z, q) { var s = (D - Z) / D; q[0] = W / 2 + (X - W / 2) * s; q[1] = H / 2 + (Y - H / 2) * s; return q; }
  var T2 = [0, 0];
  function covered() {   // which parts of the page have silk over them
    var a = Math.ceil(W / CC) + 1, b = Math.ceil(H / CC) + 1, k;
    if (!cover || cwn !== a || chn !== b) { cwn = a; chn = b; cover = new Uint8Array(a * b); }
    cover.fill(0);
    for (k = 0; k < N; k++) { seen(k, T2); var i = Math.round(T2[0] / CC), j = Math.round(T2[1] / CC); if (i >= 0 && j >= 0 && i < a && j < b) cover[j * a + i] = 1; }
  }
  function over(X, Y) {
    var i = Math.round(X / CC), j = Math.round(Y / CC);
    return !!cover && api.on && i >= 0 && j >= 0 && i < cwn && j < chn && cover[j * cwn + i] === 1;
  }
  function wake() { asleep = false; quiet = down = 0; }
  function let_go() { if (hand) hand.i.forEach(function (k) { w[k] = 1; }); hand = null; }

  var api = {
    on: false, // whether there is any silk to see
    lost: false, // the browser took the graphics card back: there will be no more silk
    level: 0, // drawn more simply, step by step, on a device that can't keep up
    size: function (width, height, dpr) {
      W = width; H = height; screen = dpr; D = Math.max(900, H) / 2 / Math.tan(13 * Math.PI / 180);
      DPR = Math.min(dpr, [2, 1.5, 1][api.level], Math.sqrt([6e6, 3e6, 1.4e6][api.level] / (W * H)));
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      if (N) targets();
    },
    // what lies underneath: a picture, where, and how wide
    lay: function (img, cx, cy, width) {
      gw = Math.ceil(W / CELL) + 2; gh = Math.ceil(H / CELL) + 2; ground = new Float32Array(gw * gh); under = [];
      var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), h = width * img.naturalHeight / img.naturalWidth, i, j, q;
      c.width = gw; c.height = gh; g.drawImage(img, (cx - width / 2) / CELL, (cy - h / 2) / CELL, width / CELL, h / CELL);
      var a = g.getImageData(0, 0, gw, gh).data, r = 3, t = new Float32Array(gw * gh);
      for (q = 0; q < gw * gh; q++) ground[q] = a[q * 4 + 3] > 120 ? 1 : 0;
      for (j = 3; j < gh; j += 7) for (i = 3; i < gw; i += 7) if (ground[j * gw + i]) under.push([i * CELL, j * CELL]);
      for (var p = 0; p < 3; p++) {   // rounded over at the edges
        for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) { var s = 0; for (q = -r; q <= r; q++) s += ground[j * gw + clamp(i + q, 0, gw - 1)]; t[j * gw + i] = s / (2 * r + 1); }
        for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) { s = 0; for (q = -r; q <= r; q++) s += t[clamp(j + q, 0, gh - 1) * gw + i]; ground[j * gw + i] = s / (2 * r + 1); }
      }
      for (q = 0; q < gw * gh; q++) ground[q] = api.tall * smooth(ground[q] * 1.25 - 0.12);
      slopeX = new Float32Array(gw * gh); slopeY = new Float32Array(gw * gh);
      for (j = 1; j < gh - 1; j++) for (i = 1; i < gw - 1; i++) { q = j * gw + i; slopeX[q] = (ground[q + 1] - ground[q - 1]) / (2 * CELL); slopeY[q] = (ground[q + gw] - ground[q - gw]) / (2 * CELL); }
    },
    // hang a sheet of this size over the page, out of sight, and let it down. It shakes out its creases first, a little at a time
    hang: function (width, height, cx, cy, points, lift) { sheet(width, height, points); hang(cx, cy, api.tight, lift); api.on = false; },
    air: function () { for (var i = 0; i < 10 && warm > 0; i++) step(); return warm <= 0; },
    fall: function () { while (warm > 0) step(); for (var k = 0; k < N; k++) { px[k] = x[k]; py[k] = y[k]; pz[k] = z[k]; } api.on = true; covered(); },
    tall: 68, // how far the work stands off the page, under the silk
    tight: 0.88, // how much of the page the sheet takes up, for its size: the rest goes into its folds
    over: over,
    // take hold of it at a point of the page
    grab: function (X, Y) {
      if (!api.on || slip) return false;
      var best = -1, bz = -1e9, k, d;
      for (k = 0; k < N; k++) { seen(k, T2); d = Math.hypot(T2[0] - X, T2[1] - Y); if (d < 30 && z[k] - d * 3 > bz) { bz = z[k] - d * 3; best = k; } }
      if (best < 0) return false;
      let_go(); back = null; fall = 0; wake(); folded = true;
      if (!api.lifted) { hx.set(x); hy.set(y); for (k = 0; k < N; k++) hz[k] = Math.min(z[k], relief(x[k], y[k]) + 40); }
      api.lifted = true;
      var bi = best % nx, bj = (best / nx) | 0, r = Math.min(54, cw * 0.09);
      hand = { x: x[best], y: y[best], z: z[best], tx: x[best], ty: y[best], tz: Math.max(z[best], 0) + 26, z0: Math.max(z[best], 0), g: 1, i: [], ox: [], oy: [], oz: [], far: new Float32Array(N), X: X, Y: Y, mx: X, my: Y, vx: 0, vy: 0, at: performance.now() };
      for (k = 0; k < N; k++) {
        d = Math.hypot((k % nx - bi) * sx, (((k / nx) | 0) - bj) * sy);
        hand.far[k] = d * 1.015 + 6;
        if (d < r) { hand.i.push(k); hand.ox.push(x[k] - x[best]); hand.oy.push(y[k] - y[best]); hand.oz.push(z[k] - z[best]); w[k] = 0; }
      }
      return true;
    },
    pull: function (X, Y) {
      if (!hand || slip) return;
      var n = performance.now(), dt = Math.max(1, n - hand.at) / 1000;
      hand.vx = hand.vx * 0.5 + (X - hand.mx) / dt * 0.5; hand.vy = hand.vy * 0.5 + (Y - hand.my) / dt * 0.5; hand.mx = X; hand.my = Y; hand.at = n;
      var far = Math.hypot(X - hand.X, Y - hand.Y);
      hand.tz = hand.z0 + 26 + 124 * smooth(far / 320);
      lifted(X, Y, hand.tz, T2); hand.tx = T2[0]; hand.ty = T2[1]; wake();
    },
    // answers whether it was pulled far enough, or fast enough, to go
    release: function (force) {
      if (!hand || slip) return false;
      var dx = hand.mx - hand.X, dy = hand.my - hand.Y, far = Math.hypot(dx, dy), v = performance.now() - hand.at > 90 ? 0 : Math.hypot(hand.vx, hand.vy);
      var gone = force || far > Math.min(W, cw) * 0.4 || api.bare() > 0.5 || (v > 900 && far > 60 && hand.vx * dx + hand.vy * dy > 0);
      if (gone) { api.away(dx + hand.vx * 0.12, dy + hand.vy * 0.12, clamp(v, 500, 2200)); return true; }
      let_go();
      back = { t: 0, len: 0.85, far: new Float32Array(N) };
      for (var k = 0; k < N; k++) back.far[k] = clamp(Math.hypot(hx[k] - x[k], hy[k] - y[k]) / 160, 0, 1);
      return false;
    },
    // off it goes, that way
    away: function (dx, dy, v, a) { var d = Math.hypot(dx, dy) || 1; slip = { x: dx / d, y: dy / d, v: v, a: a || 5200, t: 0 }; wake(); folded = true; },
    // a pull without a hand: from this point, back over itself
    whisk: function (X, Y, side, fast) {
      if (!api.grab(X, Y) && !api.grab(W / 2, H / 2)) return false;
      hand.tz += 60; if (hand) hand.peek = 0; api.away(side, fast ? -0.06 : -0.2, fast ? 900 : 200, fast ? 7000 : 3900); return true;
    },
    // a corner lifts for a moment and is laid down again
    hint: function () {
      if (!api.on || hand || back || fall && age < 1.6) return;
      var k = (ny - 3) * nx + 2; seen(k, T2);
      api.grab(T2[0], T2[1]); if (hand) hand.peek = 0.0001;
    },
    // the air a hand moves as it goes by
    brush: function (X, Y, vx, vy) {
      if (!api.on || hand || slip || back) return;
      var v = Math.hypot(vx, vy); if (v < 40) return;
      var f = Math.min(v, 1600) / v * STEP, r = 100, any = false;
      for (var k = 0; k < N; k++) {
        var dx = x[k] - X, dy = y[k] - Y, d = dx * dx + dy * dy; if (d > r * r) continue;
        d = 1 - Math.sqrt(d) / r; d *= d; any = true;
        px[k] -= vx * f * d * 0.035; py[k] -= vy * f * d * 0.035; pz[k] -= Math.min(v, 1600) * STEP * d * 0.07;
      }
      if (any) { wake(); age = Math.min(age, fall ? 1.5 : 0.9); }
    },
    held: function () { return !!hand && !slip && !hand.peek; },
    going: function () { return !!slip; },
    // how much of the work can be seen, from 0 to 1
    bare: function () { var n = 0; if (!api.on) return 1; for (var i = 0; i < under.length; i++) if (!over(under[i][0], under[i][1])) n++; return under.length ? n / under.length : 1; },
    // has it come down as far as the work?
    landed: function () { if (!fall) return true; var s = 0; for (var k = 0; k < N; k += 37) s += z[k]; return s / Math.ceil(N / 37) < 78; },
    // straight to where it would come to rest
    settle: function (n) { while (n-- > 0) for (var i = 0; i < 8; i++) step(); covered(); },
    hide: function () { let_go(); slip = back = null; api.on = false; api.lifted = false; asleep = true; clear(); },
    tick: function (dt) {
      if (!api.on || asleep) return false;
      // once it is down it slows to a stop, while its folds are still full: cloth goes on flattening for longer than anyone wants to watch
      if (fall && !hand && !back && !slip && age > 1.15) { down += dt / 0.85; if (down >= 1) { asleep = true; api.lifted = false; return true; } }
      acc = Math.min(acc + dt * (1 - smooth(down)), STEP * 14);
      if (hand && hand.peek) {
        var p = (hand.peek += dt) / 1.5, a = Math.sin(Math.PI * smooth(p));
        hand.tz = hand.z0 + 10 + a * 96; lifted(hand.X + a * Math.min(96, W * 0.09), hand.Y - a * Math.min(74, H * 0.08), hand.tz, T2); hand.tx = T2[0]; hand.ty = T2[1];
        if (p > 1) { let_go(); back = { t: 0, len: 0.5, far: new Float32Array(N) }; }
      }
      while (acc >= STEP) { step(); acc -= STEP; }
      covered();
      if (slip) {
        for (var k = 0, out = true; k < N && out; k += 3) { seen(k, T2); if (T2[0] > -30 && T2[0] < W + 30 && T2[1] > -30 && T2[1] < H + 30) out = false; }
        if (out || slip.t > 2.4) { api.hide(); return true; }
      }
      if (!hand && !back) {
        var m = 0; for (k = 0; k < N; k += 2) m = Math.max(m, Math.abs(x[k] - px[k]), Math.abs(y[k] - py[k]), Math.abs(z[k] - pz[k]));
        quiet = m < 0.012 || age > 5 ? quiet + dt : 0; if (quiet > 0.25) { asleep = true; api.lifted = false; }
      }
      return true;
    }
  };

  /* ---------- Drawing ---------- */
  // the sheet is a smooth surface through the points, worked out on the graphics card
  var SURF = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;in vec2 aG;uniform sampler2D uP;uniform ivec2 uN;uniform float uS;' +
    'void surf(out vec3 p,out vec3 du,out vec3 dv,out vec3 l){vec2 g=aG/uS;ivec2 b=min(ivec2(g),uN-2);vec2 f=g-vec2(b),e=1.-f;' +
    'vec4 X=vec4(e.x*e.x*e.x,((3.*f.x-6.)*f.x*f.x+4.),(((-3.*f.x+3.)*f.x+3.)*f.x+1.),f.x*f.x*f.x)/6.,Y=vec4(e.y*e.y*e.y,((3.*f.y-6.)*f.y*f.y+4.),(((-3.*f.y+3.)*f.y+3.)*f.y+1.),f.y*f.y*f.y)/6.;' +
    'vec4 Xd=vec4(-e.x*e.x,(3.*f.x-4.)*f.x,((-3.*f.x+2.)*f.x+1.),f.x*f.x)*.5,Yd=vec4(-e.y*e.y,(3.*f.y-4.)*f.y,((-3.*f.y+2.)*f.y+1.),f.y*f.y)*.5;' +
    'vec4 Xe=vec4(e.x,3.*f.x-2.,1.-3.*f.x,f.x),Ye=vec4(e.y,3.*f.y-2.,1.-3.*f.y,f.y);p=du=dv=l=vec3(0);' +
    'for(int j=0;j<4;j++){vec3 r=vec3(0),rd=r,re=r;for(int i=0;i<4;i++){vec3 c=texelFetch(uP,b+ivec2(i,j),0).xyz;r+=c*X[i];rd+=c*Xd[i];re+=c*Xe[i];}p+=r*Y[j];du+=rd*Y[j];dv+=r*Yd[j];l+=re*Y[j]+r*Ye[j];}}';
  // seen from the light, a point falls on the page along it; the map keeps the highest silk over every spot
  var MAP = 'uniform vec4 uM;const vec2 LS=vec2(' + (LX / LZ).toFixed(5) + ',' + (LY / LZ).toFixed(5) + ');const float ZM=' + ZM.toFixed(1) + ';vec2 onto(vec3 p){return p.xy-LS*p.z;}';
  var DISC = 'float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}vec2 disc(float i,float n,float a){float r=sqrt((i+.5)/n),t=i*2.3999632+a;return r*vec2(cos(t),sin(t));}' +
    'float high(sampler2D d,vec2 q){return (1.-texture(d,(q-uM.xy)/uM.zw).r)*ZM-20.;}';
  var QUAD = '#version 300 es\nprecision highp float;out vec2 vQ;uniform vec2 uW;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vQ=vec2(q.x,1.-q.y)*uW;gl_Position=vec4(q*2.-1.,0,1);}';

  var P = {};
  function program(name, v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) {
      var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(p, o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + gl.getShaderInfoLog(o));
    });
    gl.bindAttribLocation(p, 0, 'aG'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + gl.getProgramInfoLog(p));
    var u = { p: p }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    while (n--) { var i = gl.getActiveUniform(p, n); u[i.name] = gl.getUniformLocation(p, i.name); }
    P[name] = u;
  }
  function programs() {
    program('map', SURF + MAP + 'void main(){vec3 p,a,b,l;surf(p,a,b,l);vec2 q=(onto(p)-uM.xy)/uM.zw*2.-1.;gl_Position=vec4(q,1.-2.*(p.z+20.)/ZM,1);}', '#version 300 es\nprecision mediump float;void main(){}');
    // the shadow on the page and the work: sharp where the silk touches, soft where it is high; a thin strand of it, from a hem seen edge on, fades out
    program('floor', QUAD, '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 vQ;out vec4 o;uniform sampler2D uD;uniform float uA;' + MAP + DISC +
      'void main(){float a=grain(gl_FragCoord.xy)*6.2832,s=0.,c=0.;for(int i=0;i<14;i++){float h=high(uD,vQ+disc(float(i),14.,a)*70.);if(h>3.){s+=h;c+=1.;}}if(c<.5){o=vec4(0);return;}' +
      'float h=s/c,r=2.+h*.36,k=0.;for(int i=0;i<24;i++)k+=smoothstep(.5,4.,high(uD,vQ+disc(float(i),24.,a)*r));k=smoothstep(.36,.98,k/24.);o=vec4(0,0,0,k*uA*mix(1.,.42,smoothstep(20.,420.,h)));}');
    program('put', QUAD, '#version 300 es\nprecision highp float;in vec2 vQ;out vec4 o;uniform sampler2D uD;uniform vec2 uW;void main(){vec2 t=vQ/uW,e=1.2/vec2(textureSize(uD,0));t.y=1.-t.y;' +
      'float a=(texture(uD,t+e*vec2(-1)).a+texture(uD,t+e*vec2(1,-1)).a+texture(uD,t+e*vec2(-1,1)).a+texture(uD,t+e).a)*.25;o=vec4(0,0,0,a);}');
    program('silk', SURF + MAP + 'uniform vec3 uV;out vec3 vP,vU,vV;out vec2 vT;out float vC;void main(){vec3 l;surf(vP,vU,vV,l);vT=aG/(vec2(uN-1)*uS);vec3 n=normalize(cross(vU,vV)+vec3(0,0,1e-6));' +
      'vC=dot(l,n)/(.5*(length(vU)+length(vV)));float d=uV.z-vP.z,n0=uV.z*.2,f0=uV.z*1.05;gl_Position=vec4((vP.x-uV.x*.5)*uV.z*2./uV.x,-(vP.y-uV.y*.5)*uV.z*2./uV.y,(f0+n0)/(f0-n0)*d-2.*f0*n0/(f0-n0),d);}',
      '#version 300 es\nprecision highp float;precision highp sampler2D;in vec3 vP,vU,vV;in vec2 vT;in float vC;out vec4 o;uniform sampler2D uD,uT;uniform vec3 uV,uB,uH;uniform float uK,uQ;' + MAP + DISC +
      'float box(vec3 n,vec3 c,float a,float b){return smoothstep(a,b,dot(n,normalize(c)));}' +
      'void main(){vec3 N=normalize(cross(vU,vV)),V=normalize(vec3(uV.xy*.5,uV.z)-vP);float side=sign(dot(N,V));N*=side;const vec3 L=normalize(vec3(' + LX + ',' + LY + ',' + LZ + '));' +
      'vec3 ink=texture(uT,vT).rgb;if(side<0.)ink=mix(ink,uB,.34)*.94;' + // the back is a little duller, and the word shows through it
      // its own shadow
      'float a=grain(gl_FragCoord.xy)*6.2832,sh=0.,nl=dot(N,L);vec3 q=vP+N*3.;vec2 g=onto(q);float n=uQ>.5?9.:16.;for(float i=0.;i<n;i++)sh+=smoothstep(3.,11.,high(uD,g+disc(i,n,a)*7.)-q.z);sh=1.-sh/n;' +
      'float up=N.z*.5+.5,key=max(nl,0.)*sh,cave=clamp(vC*side*2.1,-1.,1.);' + // cave: the bottom of a fold, or the top of one
      'float light=.20+.22*up+.10*max(dot(N,normalize(vec3(.8,.35,.5))),0.)+.60*key;light*=1.-.30*max(cave,0.);light+=.05*max(-cave,0.);light=mix(light,1.,.2*(1.-uK));' +
      'vec3 deep=mix(pow(ink,vec3(1.6)),ink*ink,uK)*vec3(1.02,.98,1.);vec3 c=mix(deep,ink,smoothstep(.1,.86,light))*light*1.1;' +
      // satin: the light runs along the threads
      'vec3 H=normalize(L+V),R=reflect(-V,N),T=normalize(vU*.86+vV*.5),Bt=normalize(cross(N,T));float nh=max(dot(N,H),0.),th=dot(T,H),bh=dot(Bt,H);' +
      'float satin=exp(-(th*th/mix(.42,.2,uK)+bh*bh/mix(.05,.016,uK))/max(nh*nh,.05)),wide=exp(-(th*th+bh*bh)/.34/max(nh*nh,.05)),fr=pow(1.-max(dot(N,V),0.),4.);' +
      'float win=box(R,vec3(-.75,-.75,.55),mix(.5,.8,uK),mix(1.,.93,uK))*1.1+box(R,vec3(.9,.25,.5),mix(.72,.86,uK),mix(1.,.95,uK))*.42+box(R,vec3(.1,-.95,.3),mix(.7,.85,uK),mix(1.,.95,uK))*.3;' +
      'float lit=mix(.35,1.,sh);c+=uH*((satin*mix(.20,.36,uK)+wide*mix(.09,.012,uK))*lit*smoothstep(0.,.35,nl)+win*(mix(.05,.24,uK)+.5*fr)*lit*.8+fr*mix(.10,.2,uK));' +
      'c=mix(c,1.-(1.-c)*exp(-c*.12),.6);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c+(grain(gl_FragCoord.xy+7.)-.5)/200.,1);}');
  }
  var grid = null, tP, tT, tD, fD, tF, fF, buf = null, count = 0, SUB = 3, MW = 1024, MH = 0, FW = 0, FH = 0, look = null;
  function texture(f) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); }); return t; }
  function mesh() {
    SUB = [3, 3, 2][api.level];
    var a = (nx - 1) * SUB + 1, b = (ny - 1) * SUB + 1, v = new Uint16Array(a * b * 2), t = new Uint32Array((a - 1) * (b - 1) * 6), n = 0, i, j;
    for (j = 0; j < b; j++) for (i = 0; i < a; i++) { v[n++] = i; v[n++] = j; }
    for (n = j = 0; j < b - 1; j++) for (i = 0; i < a - 1; i++) { var q = j * a + i; t[n++] = q; t[n++] = q + 1; t[n++] = q + a; t[n++] = q + 1; t[n++] = q + a + 1; t[n++] = q + a; }
    count = n;
    if (grid) { gl.deleteVertexArray(grid.a); gl.deleteBuffer(grid.v); gl.deleteBuffer(grid.t); gl.deleteTexture(tP); }
    grid = { a: gl.createVertexArray(), v: gl.createBuffer(), t: gl.createBuffer() };
    gl.bindVertexArray(grid.a); gl.bindBuffer(gl.ARRAY_BUFFER, grid.v); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, grid.t); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW); gl.bindVertexArray(null);
    buf = new Float32Array((nx + 2) * (ny + 2) * 4); tP = texture(gl.NEAREST); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, nx + 2, ny + 2);
    targets();
  }
  function targets() {
    [tD, tF].forEach(function (t) { if (t) gl.deleteTexture(t); }); [fD, fF].forEach(function (f) { if (f) gl.deleteFramebuffer(f); });
    MW = [1280, 1024, 768][api.level]; MH = Math.round(MW * (H + 400) / (W + 400));
    tD = texture(gl.NEAREST); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MW, MH);
    fD = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fD); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tD, 0); gl.drawBuffers([gl.NONE]);
    FW = Math.round(W / 2); FH = Math.round(H / 2);
    tF = texture(gl.LINEAR); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, FW, FH);
    fF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tF, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // the points, with one more row all round so that the surface reaches the hem
  function points() {
    var a = nx + 2, i, j, k, q, o = buf;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = j * nx + i; q = ((j + 1) * a + i + 1) * 4; o[q] = x[k]; o[q + 1] = y[k]; o[q + 2] = z[k]; }
    var out = function (t, m, n) { for (var c = 0; c < 3; c++) o[t * 4 + c] = 2 * o[m * 4 + c] - o[n * 4 + c]; };
    for (j = 1; j <= ny; j++) { out(j * a, j * a + 1, j * a + 2); out(j * a + a - 1, j * a + a - 2, j * a + a - 3); }
    for (i = 0; i < a; i++) { out(i, a + i, 2 * a + i); out((ny + 1) * a + i, ny * a + i, (ny - 1) * a + i); }
    gl.bindTexture(gl.TEXTURE_2D, tP); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, a, ny + 2, gl.RGBA, gl.FLOAT, o);
  }
  function use(p) {
    var u = P[p]; gl.useProgram(u.p);
    if (u.uP) { gl.uniform1i(u.uP, 0); gl.uniform2i(u.uN, nx, ny); gl.uniform1f(u.uS, SUB); }
    if (u.uM) gl.uniform4f(u.uM, -200, -200, W + 400, H + 400); if (u.uW) gl.uniform2f(u.uW, W, H); if (u.uD) gl.uniform1i(u.uD, 1); if (u.uT) gl.uniform1i(u.uT, 2);
    return u;
  }
  function bind(n, t) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); }
  function clear() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  api.draw = function () {
    if (!api.on || !look || gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE0); points(); bind(0, tP); bind(1, null); bind(2, look.t);
    gl.bindVertexArray(grid.a); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fD); gl.viewport(0, 0, MW, MH); gl.clear(gl.DEPTH_BUFFER_BIT); use('map'); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    gl.disable(gl.DEPTH_TEST); bind(1, tD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fF); gl.viewport(0, 0, FW, FH); gl.uniform1f(use('floor').uA, look.dark ? 0.62 : 0.4); gl.drawArrays(gl.TRIANGLES, 0, 3);
    clear(); bind(1, tF); use('put'); gl.drawArrays(gl.TRIANGLES, 0, 3); bind(1, tD); gl.enable(gl.DEPTH_TEST);
    var u = use('silk'); gl.uniform3f(u.uV, W, H, D); gl.uniform3fv(u.uB, look.base); gl.uniform3fv(u.uH, look.sheen); gl.uniform1f(u.uK, look.dark ? 1 : 0); gl.uniform1f(u.uQ, api.level ? 1 : 0);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
  };
  /* A dye: the color of a sheet, its hem, and the word printed on it. Made ahead of time, since a big word takes a moment to draw.
     d: { w, h, word, base, hem, ink: [colors], sheen, dark } */
  var lin = function (c) { return [1, 3, 5].map(function (i) { var v = parseInt(c.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); };
  api.dye = function (d) {
    var c = document.createElement('canvas'), s = Math.min(2, 2400 / d.w, d.w < 700 ? 3 : 2), g = c.getContext('2d');
    c.width = Math.round(d.w * s); c.height = Math.round(d.h * s); g.scale(s, s); g.fillStyle = d.base; g.fillRect(0, 0, d.w, d.h);
    g.strokeStyle = d.hem; g.lineWidth = 2; g.strokeRect(9, 9, d.w - 18, d.h - 18);
    var font = function (n) { g.font = 'italic ' + n + 'px "Instrument Serif", ui-serif, Georgia, serif'; if ('letterSpacing' in g) g.letterSpacing = -0.045 * n + 'px'; return g.measureText(d.word); };
    var m = font(100), size = Math.min(d.w * d.fill / m.width * 100, d.h * 0.62); m = font(size);
    var up = m.actualBoundingBoxAscent, lo = m.actualBoundingBoxDescent, l = d.w / 2 - m.width / 2 + size * 0.02, b = d.h / 2 + (up - lo) / 2 - lo * 0.16, f = g.createLinearGradient(l, 0, l + m.width, 0);
    d.ink.forEach(function (q, i) { f.addColorStop(d.ink.length < 2 ? 0 : i / (d.ink.length - 1), q); }); g.fillStyle = f; g.fillText(d.word, l, b);
    var t = texture(gl.LINEAR), a = gl.getExtension('EXT_texture_filter_anisotropic');
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(a.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return { t: t, base: lin(d.base), sheen: lin(d.sheen), dark: d.dark };
  };
  api.wear = function (l) { look = l; };
  api.wash = function (l) { if (l) gl.deleteTexture(l.t); };
  // on a device that can't keep up: fewer pixels, then a coarser surface
  api.simpler = function () { if (api.level > 1) return false; api.level++; api.size(W, H, screen); if (N) mesh(); return true; };
  cv.addEventListener('webglcontextlost', function () { api.hide(); api.lost = true; });
  try { programs(); } catch (e) { if (window.console) console.warn('Silk can’t be drawn here. ' + e.message); return null; }
  return api;
};
