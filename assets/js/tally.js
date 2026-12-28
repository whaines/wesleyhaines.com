// wesleyhaines.com: a case study's result, at its real size. Every learner, thread and race in the picture is one that was counted.
// data-tally says which picture: duo (1,000 learners, 62 move to Max), threads (100 conflicts, 42 come undone), run (100 races, 15 more join).
(function () {
  var el = document.querySelector('[data-tally]');
  if (!el) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    pin = el.querySelector('.tally__pin'),
    cv = el.querySelector('canvas'),
    x = cv.getContext('2d'),
    says = [].slice.call(el.querySelectorAll('.tally__say .t2')),
    box = el.querySelector('.tally__n'),
    num = box.querySelector('strong'),
    cap = box.querySelector('p'),
    end = +el.dataset.end,
    goal = +el.dataset.goal || 0,
    sign = el.dataset.sign || '',
    W = 0,
    H = 0,
    top = 0, // where the picture begins, under the words
    q = 1,
    p = null, // how far through the scene
    P = { x: -9e3, y: -9e3, on: 0, a: 0 }, // the pointer, and how much it counts
    now = 0,
    shown = -1,
    stage = -1,
    run = 0,
    seen = false;
  var cl = function (v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    },
    mix = function (a, b, t) {
      return a + (b - a) * t;
    },
    ease = function (t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },
    out = function (t) {
      return 1 - Math.pow(1 - t, 3);
    },
    span = function (v, a, b) {
      return cl((v - a) / (b - a));
    };
  // the same "random" every time
  var seed = 7;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function deal(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)),
        t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  // it counts to the goal, waits there for a moment, and then goes past it
  function count(p) {
    var a = +el.dataset.from || 0.4;
    if (!goal) return end * span(p, a, 0.86);
    return p < 0.68 ? goal * span(p, a, 0.6) : mix(goal, end, span(p, 0.68, 0.88));
  }

  /* ---- a thousand learners ---- */
  function duo() {
    var N = 1000,
      A = [],
      cols,
      rows,
      dx,
      dy,
      size,
      star = 0,
      party = 0, // when the last one joined
      pics = {},
      small = {};
    ['duo', 'eyes', 'lids', 'max'].forEach(function (k) {
      var i = new Image();
      i.onload = function () {
        pics[k] = i;
        cut();
        kick();
      };
      i.src = 'assets/img/study/tally-' + k + '.svg';
    });
    for (var i = 0; i < N; i++) A.push({ r: rnd(), b: rnd() * 9, k: 0, e: [0, 0] });
    // each picture once at the size of the crowd, so a thousand of them are quick to draw
    function cut() {
      if (!size) return;
      ['duo', 'eyes', 'lids', 'max'].forEach(function (k) {
        if (!pics[k]) return;
        var c = document.createElement('canvas'),
          s = Math.ceil(size * q * (k === 'max' ? 2.4 : 1.25));
        c.width = s;
        c.height = k === 'max' ? Math.ceil((s * 60) / 64) : s;
        var g = c.getContext('2d'),
          m = k === 'duo' ? s * 0.07 : 0;
        if (m) {
          // a little shade around each head keeps them apart in the crowd
          g.shadowColor = 'rgba(0, 74, 24, .55)';
          g.shadowBlur = m;
        }
        g.drawImage(pics[k], m, m, c.width - m * 2, c.height - m * 2);
        small[k] = c;
      });
    }
    return {
      size: function () {
        var R = H - top - 14,
          best = 9e9;
        [20, 25, 40, 50].forEach(function (c) {
          var a = Math.abs(Math.log(W / c / (R / (N / c)) / 1.06));
          if (a < best) {
            best = a;
            cols = c;
          }
        });
        rows = N / cols;
        dx = (W - 12) / (cols + 0.5);
        dy = R / (rows + 0.35);
        size = Math.min(dx * 1.16, dy * 1.5);
        A.forEach(function (d, i) {
          var r = Math.floor(i / cols),
            c = i % cols;
          d.x = 6 + (c + 0.5 + (r % 2 ? 0.5 : 0)) * dx;
          d.y = top + (r + 0.66 + (d.r - 0.5) * 0.3) * dy;
          d.row = r;
        });
        star = Math.floor(rows / 2) * cols + Math.floor(cols / 2);
        // who moves to Max: spread through the crowd, never two side by side
        seed = 11;
        var M = [];
        A.forEach(function (d) {
          d.o = N;
        });
        while (M.length < end) {
          var pick = null,
            far = -1;
          for (var t = 0; t < 40; t++) {
            var c = Math.floor(rnd() * N),
              m = Math.abs(c - star) < 2 ? -1 : 9e9;
            if (A[c].o < N) continue;
            M.forEach(function (o) {
              m = Math.min(m, Math.hypot(A[c].x - A[o].x, (A[c].y - A[o].y) * 1.2));
            });
            m = Math.min(m, (A[c].row + 0.4) * dy * 1.5, 2.2 * A[c].x, 2.2 * (W - A[c].x));
            if (m > far) {
              far = m;
              pick = c;
            }
          }
          A[pick].o = M.length;
          M.push(pick);
        }
        cut();
      },
      draw: function (dt) {
        if (!small.duo || !small.eyes || !small.lids || !small.max) return;
        // it opens on one learner, then steps back until all of them are in view
        var back = ease(span(p, 0.03, 0.34)),
          one = Math.min(H - top - 90, W * 0.86) * 0.82,
          Z = Math.exp(Math.log(one / size) * (1 - back)),
          s0 = A[star],
          cx = mix(W / 2, s0.x, back),
          cy = mix(top + (H - top - 90) * 0.47, s0.y, back),
          n = count(p),
          cheer = calm ? 0 : now,
          open = mix(Math.max((W / 2 + one * 0.7) / dx, (top + (H - top) * 0.5 + one * 0.6) / dy) / (one / size), 1, Math.pow(back, 0.5)), // and the others keep well away until then
          late = [];
        if (n >= end && !party) party = now;
        if (n < goal) party = 0;
        x.imageSmoothingQuality = 'high';
        for (var i = 0; i < N; i++) {
          var d = A[i],
            X = cx + (d.x - s0.x) * Z * open,
            Y = cy + (d.y - s0.y) * Z * open,
            s = size * Z;
          if (X < -s || X > W + s || Y < -s || Y > H + s) continue;
          var on = d.o < n ? 1 : 0;
          d.k += (on - d.k) * (calm ? 1 : 1 - Math.exp(-dt * 7));
          // eyes on the pointer; left alone they look about
          var tx = P.x - X,
            ty = P.y - Y,
            l = Math.hypot(tx, ty) || 1,
            f = Math.min(1, l / (s * 1.4)),
            wx = Math.sin(now * 0.5 + d.b * 0.12) * 0.75,
            wy = Math.cos(now * 0.37 + d.b * 0.12) * 0.4;
          d.e[0] += (mix(wx, (tx / l) * f, P.a) - d.e[0]) * (1 - Math.exp(-dt * (7 + d.r * 7)));
          d.e[1] += (mix(wy, (ty / l) * f, P.a) - d.e[1]) * (1 - Math.exp(-dt * (7 + d.r * 7)));
          // those nearest the pointer sit up a little
          var near = P.a * Math.exp(-(l * l) / 9000) * back,
            wave = party && !calm ? now - party - Math.abs(d.x - s0.x) / 900 : -1,
            hop = (Math.sin(cheer * 2.1 + d.b * 5) * 0.03 + near * 0.28 + (wave > 0 && wave < 0.5 ? Math.sin(wave * 6.283) * 0.6 : 0)) * s;
          if (d.k > 0.02) {
            late.push([d, X, Y, s]);
            if (d.k > 0.98) continue;
          }
          // a blink, now and then
          var bl = calm ? 0 : (now * 0.23 + d.b) % 1,
            shut = bl < 0.03 ? 1 - Math.abs(bl / 0.015 - 1) : 0,
            big = s * q > small.duo.width * 1.3,
            D = big ? pics.duo : small.duo,
            E = big ? pics.eyes : small.eyes;
          x.drawImage(D, X - s / 2, Y - s / 2 - hop, s, s);
          var ex = d.e[0] * s * 0.05,
            ey = d.e[1] * s * 0.045;
          x.drawImage(E, X - s / 2 + ex, Y - s / 2 - hop + ey, s, s);
          if (shut > 0.02) {
            // the lids come down over the eyes
            var C = big ? pics.lids : small.lids,
              ht = mix(0.3, 0.72, shut);
            x.drawImage(C, 0, 0, C.width, C.height * ht, X - s / 2, Y - s / 2 - hop, s, s * ht);
          }
        }
        veil(0.3, back);
        // the ones who moved to Max stand up out of the crowd
        late.forEach(function (a) {
          var d = a[0],
            k = d.k,
            s = a[3] * mix(0.8, 1.95, out(cl(k))),
            w = calm ? 0 : Math.sin(now * 3.1 + d.b * 7) * 0.07 * k,
            up = a[3] * (0.42 * k + Math.sin(cl(k) * Math.PI) * 0.7);
          x.save();
          x.translate(a[1], a[2] - up);
          x.rotate(w);
          x.globalAlpha = cl(k * 1.6);
          x.drawImage(small.max, -s * 0.44, -s * 0.47, s, (s * 60) / 64);
          x.restore();
        });
      },
    };
  }

  /* ---- a hundred threads ---- */
  function threads() {
    var N = 100,
      T = [],
      right = deal(N - end),
      M = 46;
    for (var i = 0; i < N; i++) {
      T.push({
        i: i,
        // the ones that come undone lie at the top, and run straight once they are free
        b: i < end ? Math.floor(rnd() * N) : end + right[i - end],
        o: 0,
        k: 1,
        v: 0, // how far it is plucked
        d: 0,
        at: 0.5,
        ph: rnd() * 6.3,
        a: [0.35 + rnd() * 0.65, 0.3 + rnd() * 0.7, 0.25 + rnd() * 0.75, rnd() * 6.3, rnd() * 6.3, rnd() * 6.3],
        f: [1 + Math.floor(rnd() * 2), 1 + rnd() * 1.6, 2.4 + rnd() * 2.2],
        w: 0.8 + rnd() * 0.7,
      });
    }
    deal(end).forEach(function (n, i) {
      T[n].o = i;
    });
    var lane = 5,
      R = 0,
      px = 0,
      py = 0;
    return {
      size: function () {
        R = H - top - (H < 620 ? 74 : 104);
        lane = R / (N - 1);
        M = W < 700 ? 34 : 54;
      },
      pluck: function (nx, ny) {
        if (px || py) {
          T.forEach(function (t) {
            if (t.k > 0.05) return;
            var y = top + t.i * lane;
            if ((py - y) * (ny - y) < 0) {
              t.v = Math.max(-1, Math.min(1, (ny - py) / 16)) * Math.min(16, lane * 3.4);
              t.at = nx / W;
              t.d = 0;
            }
          });
        }
        px = nx;
        py = ny;
      },
      draw: function (dt) {
        var n = count(p),
          come = ease(span(p, -0.02, 0.2)),
          free = [];
        x.lineJoin = x.lineCap = 'round';
        T.forEach(function (t) {
          var to = t.i < end && t.o < n ? 0 : 1,
            was = t.k;
          t.k += (to - t.k) * (calm ? 1 : 1 - Math.exp(-dt * 5.2));
          if (!calm && was > 0.06 && t.k <= 0.06 && !to) {
            // it snaps tight, and rings
            t.v = lane * (2 + (t.ph % 1) * 1.6) * (t.i % 2 ? 1 : -1);
            t.at = 0.5;
            t.d = 0;
          }
          t.d += dt;
          var ring = t.v * Math.exp(-t.d * 2.1);
          if (t.k < 0.004 && !to) {
            free.push([t, ring]);
            return;
          }
          var k = ease(cl(t.k)) * come,
            y0 = top + t.i * lane,
            y1 = mix(y0, top + t.b * lane, k),
            cx = W * (0.5 + (t.a[0] - 0.65) * 0.16),
            mid = top + R * (t.i < end ? mix(0.5, 0.62, span(n, 0, end)) : mix(0.5, 0.7, span(n, 0, end)));
          x.beginPath();
          var lx = 0,
            ly = 0;
          for (var j = 0; j <= M; j++) {
            var u = j / M,
              e = Math.exp(-Math.pow((u - cx / W) / (W < 700 ? 0.24 : 0.19), 2)) * k,
              s = u * u * (3 - 2 * u),
              z = calm ? 0 : now * 0.16,
              X = u * W + e * W * 0.13 * (t.a[0] * Math.sin(u * 6.283 * t.f[1] * 1.5 + t.a[3] + z) + 0.5 * t.a[1] * Math.sin(u * 6.283 * t.f[2] * 1.4 + t.a[4] - z)),
              Y =
                mix(mix(y0, y1, s), mid, e * 0.55) +
                e * R * 0.4 * (t.a[1] * Math.sin(u * 6.283 * t.f[1] * 1.7 + t.a[4] + z * 0.8) + 0.62 * t.a[2] * Math.sin(u * 6.283 * t.f[2] + t.a[5] - z * 1.2));
            if (!j) x.moveTo(X, Y);
            else x.quadraticCurveTo(lx, ly, (lx + X) / 2, (ly + Y) / 2);
            lx = X;
            ly = Y;
          }
          x.lineTo(lx, ly);
          x.strokeStyle = 'rgba(11,11,13,' + mix(0.95, 0.5, cl(t.k)).toFixed(3) + ')';
          x.lineWidth = t.w * mix(1.5, 1.05, cl(t.k));
          x.stroke();
        });
        // free of the knot: straight, bright, and in tune
        free.forEach(function (a) {
          var t = a[0],
            r = a[1],
            y = top + t.i * lane;
          x.beginPath();
          x.moveTo(-4, y);
          if (Math.abs(r) < 0.12) x.lineTo(W + 4, y);
          else
            for (var j = 1; j <= 40; j++) {
              var u = j / 40,
                env = u < t.at ? Math.sin((u / t.at) * 1.5708) : Math.sin(((1 - u) / (1 - t.at)) * 1.5708);
              x.lineTo(u * W, y + r * env * Math.cos(t.d * (34 + t.i * 0.5) - Math.abs(u - t.at) * 9));
            }
          x.strokeStyle = '#fff';
          x.lineWidth = Math.min(2.2, Math.max(1.3, lane * 0.36));
          x.stroke();
        });
      },
    };
  }

  /* ---- a hundred runners, late in the day, seen from above ---- */
  function race() {
    var N = 100 + end,
      A = [],
      cols,
      dx,
      dy,
      L,
      order,
      go = 0,
      road = 0;
    for (var i = 0; i < N; i++) A.push({ jx: rnd() - 0.5, jy: rnd() - 0.5, ph: rnd() * 6.283, sp: 0.92 + rnd() * 0.16, t: 0.94 + rnd() * 0.12, ox: 0, oy: 0, in: 0 });
    order = deal(N);
    order.forEach(function (n, i) {
      A[n].o = i;
      A[n].late = i >= 100;
    });
    var wrap = function (a) {
      a = (a + Math.PI) % 6.283;
      return (a < 0 ? a + 6.283 : a) - Math.PI;
    };
    // a runner from the side. h is their height, f where they are in their stride, move how much they run; sun lays them on the ground instead, as a shadow
    function runner(X, Y, h, f, move, sun) {
      var P2 = Math.PI,
        lean = 0.16 * move + 0.01,
        bob = Math.abs(Math.cos(f)) * 0.035 * move,
        K = sun ? -1.15 : 0,
        M = sun ? 0.5 : -1,
        px = function (a, u) {
          return X + (a + (u + bob) * K) * h;
        },
        py = function (u) {
          return Y + (u + bob) * M * h;
        },
        hip = 0.49,
        nx = Math.sin(lean) * 0.33,
        ny = hip + Math.cos(lean) * 0.33,
        limb = function (pts, w0, w1) {
          for (var i = 0; i < pts.length - 1; i++) {
            x.beginPath();
            x.lineWidth = h * mix(w0, w1, i / Math.max(1, pts.length - 2));
            x.moveTo(px(pts[i][0], pts[i][1]), py(pts[i][1]));
            x.lineTo(px(pts[i + 1][0], pts[i + 1][1]), py(pts[i + 1][1]));
            x.stroke();
          }
        },
        leg = function (a) {
          // forward and back, the heel coming up high behind as the knee drives through
          var th = move * (0.2 + 0.74 * Math.sin(a)),
            kn = 0.06 + move * (0.16 + 1.62 * Math.exp(-Math.pow(wrap(a + 0.62) / 0.92, 2))),
            sh = th - kn,
            kx = Math.sin(th) * 0.245,
            ky = hip - Math.cos(th) * 0.245,
            fx = kx + Math.sin(sh) * 0.245,
            fy = ky - Math.cos(sh) * 0.245,
            ft = sh * 0.8 + 0.12;
          limb([[0, hip], [kx, ky], [fx, fy], [fx + Math.cos(ft) * 0.075, fy + Math.sin(ft) * 0.075]], 0.078, 0.036);
        },
        arm = function (a) {
          var t = move * (0.86 * Math.sin(a) - 0.16) + 0.03,
            ex = nx + Math.sin(t) * 0.15,
            ey = ny - 0.02 - Math.cos(t) * 0.15,
            g = t + mix(0.12, 1.72, move);
          limb([[nx, ny - 0.02], [ex, ey], [ex + Math.sin(g) * 0.135, ey - Math.cos(g) * 0.135]], 0.05, 0.036);
        };
      arm(f + P2);
      leg(f + P2);
      leg(f);
      limb([[0.004, hip + 0.01], [nx * 0.94, ny - 0.055]], 0.125, 0.125);
      arm(f);
      x.beginPath();
      x.ellipse(px(nx + 0.045, ny + 0.088), py(ny + 0.088), h * (sun ? 0.07 : 0.052), h * (sun ? 0.042 : 0.063), 0.12, 0, 6.283);
      x.fill();
    }
    return {
      size: function () {
        var R = H - top - 20;
        cols = Math.max(5, Math.round(Math.sqrt((N * W) / (R * 1.42))));
        dx = W / cols;
        dy = R / (Math.ceil(N / cols) + 0.5);
        L = Math.min(dy * 1.36, dx * 1.2);
        A.forEach(function (a, i) {
          var r = Math.floor(i / cols),
            c = (i % cols) + (r === Math.floor((N - 1) / cols) ? (cols - (N - r * cols)) / 2 : 0); // the last row stands in the middle
          a.x = (c + 0.5 + a.jx * 0.52) * dx + (r % 2 ? 0.22 : -0.22) * dx;
          a.y = top + (r + 1.05 + (a.jy + 0.5) * 0.36) * dy;
        });
      },
      draw: function (dt) {
        // still at the line, then away
        var gun = calm ? 1 : span(p, 0.1, 0.3);
        go += (gun - go) * (calm ? 1 : 1 - Math.exp(-dt * 3));
        road += dt * go * L * 3.4;
        var n = count(p);
        // lanes, and the start line going by
        x.lineCap = 'round';
        x.lineJoin = 'round';
        x.strokeStyle = 'rgba(255,255,255,.34)';
        x.lineWidth = Math.max(1.5, L * 0.03);
        var y1 = top - 2,
          lanes = W < 700 ? 4 : 5;
        x.setLineDash([L * 0.9, L * 1.1]);
        x.lineDashOffset = road;
        for (var i = 1; i < lanes; i++) {
          x.beginPath();
          x.moveTo(0, y1 + ((H - y1) * i) / lanes);
          x.lineTo(W, y1 + ((H - y1) * i) / lanes);
          x.stroke();
        }
        x.setLineDash([]);
        var sx = W * 0.985 - road;
        if (sx > -40) {
          x.lineWidth = L * 0.07;
          x.strokeStyle = 'rgba(255,255,255,.75)';
          x.beginPath();
          x.moveTo(sx, y1);
          x.lineTo(sx, H + 20);
          x.stroke();
        }
        var on = [];
        A.forEach(function (a) {
          var here = a.late ? (a.o - 100 < n ? 1 : 0) : 1;
          a.in += (here - a.in) * (calm ? 1 : 1 - Math.exp(-dt * (a.late ? 1.9 : 9)));
          a.ph += dt * go * 10.4 * a.sp;
          // the pack makes room for the pointer
          var tx = a.x + a.ox - P.x,
            ty = a.y + a.oy + L * 0.4 - P.y,
            l = Math.hypot(tx, ty) || 1,
            push = P.a * Math.max(0, 1 - l / 150) * 70,
            sway = go * Math.sin(now * 0.7 * a.sp + a.ph * 0.02 + a.jx * 9) * dx * 0.07;
          a.ox += ((tx / l) * push + sway - a.ox) * (1 - Math.exp(-dt * 5));
          a.oy += ((ty / l) * push - a.oy) * (1 - Math.exp(-dt * 5));
          var far = a.late ? (1 - out(cl(a.in))) * -(a.x + L * 2) : 0;
          if (a.late && a.in < 0.004) return;
          on.push([a, a.x + a.ox + far, a.y + a.oy]);
        });
        on.sort(function (a, b) {
          return a[2] - b[2];
        });
        // all the shadows as one, so they don't darken where they meet
        layer(function () {
          x.strokeStyle = x.fillStyle = '#5a2400';
          on.forEach(function (r) {
            runner(r[1], r[2], L * r[0].t, r[0].ph, go, true);
          });
        }, 0.24);
        x.lineCap = x.lineJoin = 'round';
        on.forEach(function (r) {
          x.strokeStyle = x.fillStyle = r[0].late ? '#fff' : '#1c0e05';
          runner(r[1], r[2], L * r[0].t, r[0].ph, go);
        });
      },
    };
  }
  // draws onto a sheet of its own, then lays that down at one strength
  var sheet = null;
  function layer(fn, o) {
    if (!sheet) sheet = document.createElement('canvas');
    if (sheet.width !== cv.width || sheet.height !== cv.height) {
      sheet.width = cv.width;
      sheet.height = cv.height;
    }
    var c = x,
      s = sheet.getContext('2d');
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.clearRect(0, 0, sheet.width, sheet.height);
    s.setTransform(q, 0, 0, q, 0, 0);
    s.lineCap = s.lineJoin = 'round';
    x = s;
    fn();
    x = c;
    x.globalAlpha = o;
    x.drawImage(sheet, 0, 0, W, H);
    x.globalAlpha = 1;
  }

  var pic = { duo: duo, threads: threads, run: race }[el.dataset.tally]();
  function size() {
    W = pin.offsetWidth;
    H = pin.offsetHeight;
    q = Math.min(devicePixelRatio || 1, 2);
    var t = el.querySelector('.tally__t');
    top = t.offsetTop + t.offsetHeight + (H < 620 ? 14 : 34);
    cv.width = Math.round(W * q);
    cv.height = Math.round(H * q);
    pic.size();
  }
  function words() {
    var n = Math.round(count(p)),
      k = 0;
    says.forEach(function (s, i) {
      if (p >= +(s.dataset.at || 0)) k = i;
    });
    box.classList.toggle('on', p >= (+el.dataset.from || 0.4));
    if (k !== stage) {
      stage = k;
      says.forEach(function (s, i) {
        s.classList.toggle('on', i === k);
        s.classList.toggle('gone', i < k);
      });
    }
    if (n !== shown) {
      shown = n;
      num.textContent = sign + n;
      if (cap) cap.classList.toggle('on', !goal || n > goal);
    }
  }
  var last = 0;
  function frame(t) {
    run = 0;
    var dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    last = t;
    now += dt;
    var r = el.getBoundingClientRect(),
      to = cl(-r.top / (r.height - innerHeight));
    if (calm) to = 1;
    p = p === null ? to : p + (to - p) * (1 - Math.exp(-dt * 9));
    P.a += (P.on - P.a) * (1 - Math.exp(-dt * 5));
    words();
    x.setTransform(q, 0, 0, q, 0, 0);
    x.clearRect(0, 0, W, H);
    pic.draw(dt);
    if (seen && !calm) kick();
  }
  // the picture gives way to the words above it
  function veil(to, o) {
    var y = top - 46,
      g = x.createLinearGradient(0, y, 0, top + (H - top) * to);
    [[0, 1], [0.3, 0.84], [1, 0]].forEach(function (a) {
      g.addColorStop(a[0], 'rgba(0,0,0,' + a[1] * o + ')');
    });
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = 'rgba(0,0,0,' + o + ')';
    x.fillRect(0, 0, W, y);
    x.fillStyle = g;
    x.fillRect(0, y, W, H);
    x.globalCompositeOperation = 'source-over';
  }
  function kick() {
    if (!run) run = requestAnimationFrame(frame);
  }
  size();
  new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting;
    last = 0;
    if (seen) kick();
  }).observe(pin);
  addEventListener('resize', function () {
    size();
    kick();
  });
  if (document.fonts)
    document.fonts.ready.then(function () {
      size();
      kick();
    });
  if (!calm) {
    pin.addEventListener(
      'pointermove',
      function (e) {
        var r = pin.getBoundingClientRect();
        P.x = e.clientX - r.left;
        P.y = e.clientY - r.top;
        P.on = 1;
        if (pic.pluck) pic.pluck(P.x, P.y);
      },
      { passive: true },
    );
    ['pointerleave', 'pointercancel'].forEach(function (k) {
      pin.addEventListener(k, function () {
        P.on = 0;
        if (pic.pluck) pic.pluck(0, 0);
      });
    });
  }
})();
