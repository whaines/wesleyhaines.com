/* wesleyhaines.com: Tide, one of Home's layouts, made of characters. The page is a sheet of them, written with the sentence; the work is drawn in
   it, and its word lies over both, as tall as the page allows. Every character is a particle on a spring: the pointer stirs the air between them,
   pushes them aside, and they jostle one another and drift home. Rest on the work and they burst away from it: there is the picture itself, and the
   word has regrouped into the company's name. A tide of the next word brings in the next project.
   home-views.js calls homeTide(E) and has what it answers as LAY.tide. Drawn with WebGL 2; without it the projects take turns as plain pictures. */
window.homeTide = function (E) {
  'use strict';
  var D = E.D,
    N = E.N,
    RM = E.RM,
    P = E.P,
    root = document.documentElement,
    cv = document.createElement('canvas');
  cv.className = 'scene tide';
  cv.setAttribute('aria-hidden', 'true');
  E.stage.appendChild(cv);
  // the picture on each project's card, larger
  var PIC = {
    etsy: 'etsy-card-ec46f3',
    instagram: 'instagram-card-593650',
    duolingo: 'duolingo-card-1a8abf',
    spotify: 'spotify-home-769056-card',
    nike: 'nike-card-ea07a4',
    capitalone: 'capitalone-card-fe28b8',
    google: 'google-card-2b71ca',
    playstation: 'playstation-card-10b65d',
  };
  var TXT = 'I design how people sell, share, learn, listen, run, bank, shop, and play. ',
    INK = '.,:;-~+=*ixtcvozaesnuXYU2S5A8R0%&#B@WM', // sorted by how much ink they carry once they have been measured
    MONO = '"Geist Mono", ui-monospace, Menlo, monospace',
    SERIF = '"Instrument Serif", ui-serif, Georgia, serif';

  /* ---------- small things ---------- */
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function ss(a, b, v) {
    v = clamp((v - a) / (b - a), 0, 1);
    return v * v * (3 - 2 * v);
  }
  function dark() {
    return root.dataset.theme === 'dark';
  }
  function hex(h) {
    return [1, 3, 5].map(function (i) {
      return parseInt(h.slice(i, i + 2), 16);
    });
  }
  function tint(i) {
    return hex(D[i].k === 'capitalone' && dark() ? '#5aa9dc' : E.BR[D[i].k]);
  }
  function sheet(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  function now() {
    return performance.now();
  }

  /* ---------- the page, measured ---------- */
  var g = null;
  function ems(t, k) {
    var x = sheet(1, 1).getContext('2d');
    x.font = 'italic 200px ' + SERIF;
    return x.measureText(t).width / 200 - k * t.length;
  }
  // how far the ink itself reaches, for a line that is to stand between two margins: [left of where it starts, all of it]
  function reach(t, k) {
    var x = sheet(1, 1).getContext('2d'),
      m;
    x.font = 'italic 200px ' + SERIF;
    m = x.measureText(t);
    return [m.actualBoundingBoxLeft / 200, (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 200 - k * (t.length - 1)];
  }
  function measure() {
    var V = E.V(),
      W = V.W,
      H = V.H,
      ph = V.phone,
      S = Math.min(devicePixelRatio || 1, 2, Math.sqrt(8e6 / (W * H))) * slow,
      id = [W, H, S.toFixed(3)].join();
    if (g && g.id === id) return;
    S = Math.round(W * S) / W;
    var snap = function (v) {
        return Math.max(1, Math.round(v * S)) / S;
      },
      cw = snap(ph || V.low ? 5.2 : Math.max(6.2, Math.sqrt((W * H) / 38000))),
      ch = snap(cw * 1.66),
      two = H > W * 1.04,
      dock = document.getElementById('dock').getBoundingClientRect(),
      off = E.stage.getBoundingClientRect(),
      dt = dock.height ? dock.top - off.top : H - 90,
      rail = typed.lay(V, E.beside(false));
    dt = Math.min(dt, rail[0]); // the sentence stands between the work and the menu
    g = { id: id, W: W, H: H, S: S, cw: cw, ch: ch, cols: Math.ceil(W / cw), rows: Math.ceil(H / ch), two: two, ph: ph, m: V.m, rail: rail };
    g.n = g.cols * g.rows;
    H = Math.min(H, V.vh || H); // a phone on its side: the page is taller than what is seen of it, and all of this is to be seen
    // the work stands in the middle; its word lies over the lower half of it
    g.area = two ? [W * 0.03, H * 0.13, W * 0.94, H * 0.47] : [W * 0.14, H * 0.085, W * 0.72, Math.max(H * 0.5, dt - H * 0.085 - 22)];
    g.box = D.slice(0, N).map(function (d, i) {
      var a = g.area,
        r = E.ratio(i),
        w = Math.min(a[2], a[3] * r),
        h = w / r;
      return [a[0] + (a[2] - w) / 2, a[1] + (a[3] - h) / 2, w, h];
    });
    g.word = D.slice(0, N).map(function (d) {
      var o = reach(d.v, 0.008),
        e = o[1],
        s = Math.min((W - V.m * 2) / e, H * (two ? 0.36 : V.low ? 0.56 : 0.66));
      return { t: d.v, k: 0.008, s: s, x: (W - e * s) / 2 + o[0] * s, y: two ? H * 0.7 : V.low ? dt - 12 - s * (/[pgy]/.test(d.v) ? 0.22 : 0.06) : Math.min(H * 0.765, dt - 18 - s * (/[pgy]/.test(d.v) ? 0.24 : 0.02)), w: e * s };
    });
    g.name = D.slice(0, N).map(function (d, i) {
      var e = ems(d.n, 0.03),
        b = g.box[i],
        // on a wide page it stands at the left, just over the sentence, clear of the work
        s = Math.min((two ? (W - V.m * 2) * 0.86 : b[0] - V.m + b[2] * 0.03) / e, H * (two ? 0.11 : 0.17), 190);
      return { t: d.n, k: 0.03, s: s, x: V.m - s * 0.01, y: dt - (V.low ? 14 : 30) - s * (/[pgy]/.test(d.n) ? 0.22 : 0.02), w: e * s };
    });
    if (two)
      // on a tall page the word lies over the foot of the work, and the two stand in the middle together
      g.box.forEach(function (b, i) {
        var w = g.word[i],
          t = V.top + (ph ? 56 : 30),
          low = /[pgy]/.test(w.t) ? 0.21 : 0.02,
          all = b[3] + w.s * (0.24 + low);
        b[1] = t + Math.max(0, (dt - 20 - t - all) / 2);
        w.y = b[1] + b[3] + w.s * 0.24;
        g.name[i].y = Math.min(dt - 30, b[1] + b[3] + g.name[i].s * 0.95 + 14);
      });
    // the pointer's reach
    g.reach = ph ? 54 : clamp(W * 0.062, 70, 150);
    var cell = snap(clamp(g.word[4].s / 112, ph || V.low ? 3 : 4, 12));
    g.tw = cell;
    g.th = snap(cell * 1.42);
    states = {};
    begin();
  }

  /* ---------- the characters ---------- */
  var gl = null,
    ok,
    PG = {},
    TX = {},
    IM = {},
    slow = 1,
    RK = null, // the ramp, light to heavy
    fonts = false;
  function face() {
    if (face.p) return;
    face.p = Promise.all(
      ['600 20px "Geist Mono"', 'italic 400 20px "Instrument Serif"'].map(function (f) {
        return document.fonts.load(f, 'run');
      }),
    ).then(
      function () {
        fonts = true;
        if (g) g.id = '';
      },
      function () {
        fonts = true;
      },
    );
  }
  function ramp() {
    var c = sheet(40, 40).getContext('2d', { willReadFrequently: true });
    c.font = '560 24px ' + MONO;
    RK = INK.split('')
      .map(function (t) {
        c.clearRect(0, 0, 40, 40);
        c.fillText(t, 8, 28);
        for (var d = c.getImageData(0, 0, 40, 40).data, s = 0, i = 3; i < d.length; i += 4) s += d[i];
        return [t.charCodeAt(0) - 32, s];
      })
      .sort(function (a, b) {
        return a[1] - b[1];
      })
      .map(function (a) {
        return a[0];
      });
  }
  function pic(i) {
    var k = D[i].k;
    if (!IM[k]) {
      var m = (IM[k] = { img: new Image() });
      m.img.src = 'assets/img/' + PIC[k] + '.webp';
      m.img.decode().then(
        function () {
          m.ok = true;
        },
        function () {
          delete IM[k];
        },
      );
    }
    return IM[k].ok ? IM[k].img : null;
  }
  // a color as ink: close to the picture's own, leaning toward the project's, and strong enough to read on the page
  function ink(out, o, r, G, b, hue, dk) {
    var mx = Math.max(r, G, b),
      mn = Math.min(r, G, b),
      sat = mx ? ((mx - mn) / mx) * Math.min(1, mx / 110) : 0,
      k = (1 - ss(0.12, 0.5, sat)) * (dk ? 0.55 : 0.62),
      av = (r + G + b) / 3,
      dd = dk ? 1 : 0.62 + (0.38 * av) / 255,
      l;
    r = av + (r - av) * 1.35;
    G = av + (G - av) * 1.35;
    b = av + (b - av) * 1.35;
    r += (hue[0] * dd - r) * k;
    G += (hue[1] * dd - G) * k;
    b += (hue[2] * dd - b) * k;
    l = (r * 0.3 + G * 0.59 + b * 0.11) / 255;
    if (dk) {
      l = l < 0.42 ? (0.42 - l) * 1.1 : 0;
      r += (255 - r) * l;
      G += (255 - G) * l;
      b += (255 - b) * l;
    } else if (l > 0.62) {
      l = 0.62 / l;
      r *= l;
      G *= l;
      b *= l;
    }
    out[o] = r / 255;
    out[o + 1] = G / 255;
    out[o + 2] = b / 255;
  }
  /* A text as rows of characters, left to right. Each row is fitted between the true edges of the letters it crosses, so a slanted stem stays a
     clean slant, and where a stroke thins out its characters get smaller with it. Each is [x, y, how strong, which, how large]. */
  function letters(t) {
    var F = 6, // looked at this much finer than the characters are wide
      c = sheet((g.W / g.tw) * F, (g.H / g.th) * 3),
      x = c.getContext('2d', { willReadFrequently: true }),
      v = t.t.toLowerCase().replace(/\s/g, ''), // what it is written with: itself
      w = c.width,
      px = g.W / w,
      out = [],
      d;
    x.setTransform(w / g.W, 0, 0, c.height / g.H, 0, 0);
    x.fillStyle = '#000';
    script(x, t);
    d = x.getImageData(0, 0, w, c.height).data;
    for (var y = 0; y * 3 + 2 < c.height; y++) {
      var from = -1,
        many = 0;
      for (var q = 0; q <= w; q++) {
        var k = (y * 3 * w + q) * 4 + 3,
          a = q < w ? (d[k] + d[k + w * 4] + d[k + w * 8]) / 765 : 0;
        if (a > 0.36) {
          if (from < 0) from = q;
        } else if (from >= 0) {
          var L = (q - from) * px;
          if (L > g.tw * 0.24) {
            var n = Math.max(1, Math.round(L / g.tw)),
              st = L / n;
            for (var e = 0; e < n; e++) out.push([from * px + (e + 0.5) * st, (y + 0.5) * g.th, 1, v.charCodeAt((many++ + y * 2) % v.length) - 32, clamp(st / g.tw, 0.5, 1)]);
          }
          from = -1;
        }
      }
    }
    return out.sort(function (a, b) {
      return a[0] - b[0];
    });
  }
  function script(x, t, wide) {
    x.font = 'italic ' + t.s + 'px ' + SERIF;
    x.textBaseline = 'alphabetic';
    var at = t.x;
    for (var i = 0; i < t.t.length; i++) {
      x.fillText(t.t[i], at, t.y);
      if (wide) x.strokeText(t.t[i], at, t.y);
      at = t.x + x.measureText(t.t.slice(0, i + 1)).width - t.k * t.s * (i + 1);
    }
  }
  // everything a project is made of here, worked out once for each size and theme
  var states = {};
  function slant(x, y) {
    var a = Math.abs(Math.atan2(y / 1.66, x)); // across the outline
    if (a > Math.PI / 2) a = Math.PI - a;
    return (a < 0.36 ? '|' : a > 1.25 ? '-' : x * y > 0 ? '/' : '\\').charCodeAt(0) - 32;
  }
  function state(i) {
    var id = i + (dark() ? 'd' : 'l'),
      s = states[id],
      img;
    if (s) return s;
    img = pic(i);
    if (!img || !fonts || !g || !g.n) return null;
    if (!RK) ramp();
    var dk = dark(),
      S = 3,
      C = g.cols,
      R = g.rows,
      n = g.n,
      b = g.box[i],
      hue = tint(i),
      c = sheet(C * S, R * S),
      x = c.getContext('2d', { willReadFrequently: true }),
      d,
      lum = new Float32Array(n),
      hist = new Float32Array(256),
      tot = 0,
      raw = new Float32Array(n * 3),
      j;
    s = states[id] = { i: i, hue: hue, a: new Float32Array(n), col: new Float32Array(n * 3), gl: new Uint8Array(n), un: new Float32Array(n), al: new Float32Array(n) };
    x.imageSmoothingQuality = 'high';
    x.setTransform(S / g.cw, 0, 0, S / g.ch, 0, 0);
    x.drawImage(img, b[0], b[1], b[2], b[3]);
    d = x.getImageData(0, 0, C * S, R * S).data;
    var ed = new Float32Array(n),
      way4 = new Uint8Array(n);
    for (var y = 0; y < R; y++)
      for (var q = 0; q < C; q++) {
        var r = 0,
          G = 0,
          B = 0,
          a = 0,
          mn = 9,
          mx = 0,
          ex = 0, // which way the outline runs through here
          ey = 0,
          lx = 0,
          ly = 0;
        for (var v = 0; v < S; v++)
          for (var u = 0; u < S; u++) {
            var p = ((y * S + v) * C * S + q * S + u) * 4,
              A = d[p + 3] / 255,
              l = (d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11) / 255;
            r += d[p] * A;
            G += d[p + 1] * A;
            B += d[p + 2] * A;
            a += A;
            ex += (u - 1) * A;
            ey += (v - 1) * A;
            lx += (u - 1) * l * A;
            ly += (v - 1) * l * A;
            if (A > 0.5) {
              mn = Math.min(mn, l);
              mx = Math.max(mx, l);
            }
          }
        j = y * C + q;
        s.a[j] = a / 9;
        if (!a) continue;
        raw[j * 3] = r / a;
        raw[j * 3 + 1] = G / a;
        raw[j * 3 + 2] = B / a;
        ed[j] = mx > mn ? mx - mn : 0;
        // outlines are drawn with strokes that run along them: its own, and the strong ones inside it
        if (a < 8.2 && Math.hypot(ex, ey) > 1.1) way4[j] = slant(ex, ey);
        else if (a > 8.5 && Math.hypot(lx, ly) > 1.7) way4[j] = slant(lx, ly);
        lum[j] = (raw[j * 3] * 0.3 + raw[j * 3 + 1] * 0.59 + raw[j * 3 + 2] * 0.11) / 255;
        if (s.a[j] > 0.5) {
          hist[(lum[j] * 255) | 0]++;
          tot++;
        }
      }
    for (j = 1; j < 256; j++) hist[j] += hist[j - 1];
    // where its word lies, the sheet under it steps back so that the word can be read
    var m = sheet(C, R),
      mc = m.getContext('2d', { willReadFrequently: true });
    mc.setTransform(1 / g.cw, 0, 0, 1 / g.ch, 0, 0);
    mc.lineJoin = 'round';
    mc.lineWidth = g.cw * 2.1;
    script(mc, g.word[i], true);
    var cover = mc.getImageData(0, 0, C, R).data;
    // and it is a little quieter all around it
    var m2 = sheet(C / 7, R / 4),
      hush = sheet(C, R).getContext('2d', { willReadFrequently: true });
    m2.getContext('2d').drawImage(m, 0, 0, m2.width, m2.height);
    hush.imageSmoothingQuality = 'high';
    hush.drawImage(m2, 0, 0, C, R);
    hush = hush.getImageData(0, 0, C, R).data;
    for (j = 0; j < n; j++) {
      var row = (j / C) | 0,
        col = j % C,
        on = s.a[j] > 0.4,
        e = lum[j] * 0.42 + (hist[(lum[j] * 255) | 0] / Math.max(1, tot)) * 0.58,
        w;
      if (on) {
        w = dk ? 0.2 + e * 0.8 + ed[j] * 0.25 : 1 - e * 0.82 + ed[j] * 0.22;
        ink(s.col, j * 3, raw[j * 3], raw[j * 3 + 1], raw[j * 3 + 2], hue, dk);
        w = w * (0.35 + 0.65 * s.a[j]) + ((Math.sin(col * 12.9898 + row * 78.233) * 43758.5453) % 1) * 0.035; // never quite flat
        s.gl[j] = way4[j] || RK[clamp(Math.floor(w * RK.length), 0, RK.length - 1)];
        s.al[j] = 1 - (dk ? 0.36 : 0.54) * ss(0.05, 0.75, hush[j * 4 + 3] / 255);
      } else {
        s.col.set(dk ? [0.745, 0.725, 0.824] : [0.353, 0.329, 0.431], j * 3);
        s.gl[j] = TXT.charCodeAt((col + row * 17) % TXT.length) - 32;
        s.al[j] = dk ? 0.15 : 0.19;
      }
      s.un[j] = ss(0.1, 0.55, cover[j * 4 + 3] / 255);
    }
    s.word = letters(g.word[i]);
    s.name = letters(g.name[i]);
    return s;
  }

  /* ---------- the graphics chip ---------- */
  var VS =
      '#version 300 es\nprecision highp float;layout(location=0) in vec4 a;layout(location=1) in vec4 c;layout(location=2) in float k;uniform vec2 V;uniform float S,Q;out vec2 u;out vec4 v;' +
      'void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 o=(q-.5)*Q*a.z,p=a.xy*S;' +
      'if(a.w==0.&&a.z==1.)p=floor(p-Q*.5+.5)+Q*.5;else{float s=sin(a.w),e=cos(a.w);o=vec2(o.x*e-o.y*s,o.x*s+o.y*e);}' +
      'p=(p+o)/(V*S);gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);float i=floor(k+.5);u=(vec2(mod(i,10.),floor(i/10.))+q)/10.;v=c;}',
    FG = '#version 300 es\nprecision highp float;uniform sampler2D T;in vec2 u;in vec4 v;out vec4 O;void main(){float a=texture(T,u).a*v.a;O=vec4(v.rgb*a,a);}',
    FV = '#version 300 es\nvoid main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1);}',
    // under the characters: the project's light, what the tide has not reached yet, the picture where they are gone from it, and the name
    FP =
      '#version 300 es\nprecision highp float;uniform sampler2D Tw,Tp,Tn;uniform vec2 V,C,G,o;uniform float S,K,f,hw,r,na,fa,ml,n0;uniform vec2 rp;uniform vec4 b;uniform vec3 c0,c1;out vec4 O;' +
      'vec4 over(vec4 k,vec4 a){return k*(1.-a.a)+a;}' +
      'void main(){vec2 p=vec2(gl_FragCoord.x/S,V.y-gl_FragCoord.y/S),i=floor(p/C),m=(i+.5)*C;' +
      'float d=length(m-o)+sin(m.x*.012+m.y*.02)*26.,ps=f<0.?1.:step(d,f);' +
      'float l=max(0.,1.-length(p-V*vec2(.8,1.15))/(max(V.x,V.y)*.75));vec4 k=vec4(mix(c0,c1,ss(f,d)),1.)*l*mix(.19,.27,K)*fa*(hw>.5?ps:1.);' +
      'if(hw>.5)k=over(k,texture(Tw,p/V)*(1.-ps));' +
      'vec2 q=(p-b.xy)/b.zw;if(ml>0.&&q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec2 e=p-rp;float w=length(e)+(sin(p.x*.021+p.y*.013+n0)+sin(p.y*.027-p.x*.011-n0*1.3))*min(13.,r*.09);k=over(k,texture(Tp,q)*smoothstep(0.,min(84.,14.+r*.42),r-w)*ml);}' +
      'if(na>0.)k=over(k,texture(Tn,p/V)*na);O=k;}';
  FP = FP.replace('vec4 over', 'float ss(float f,float d){return f<0.?0.:smoothstep(-160.,160.,f-d);}vec4 over');
  function prog(n, v, f) {
    var p = gl.createProgram();
    [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ].forEach(function (s) {
      var h = gl.createShader(s[0]);
      gl.shaderSource(h, s[1]);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    PG[n] = { p: p, u: {} };
  }
  function use(n) {
    prog.on = PG[n];
    gl.useProgram(PG[n].p);
  }
  function set(n, v) {
    var o = prog.on,
      l = n in o.u ? o.u[n] : (o.u[n] = gl.getUniformLocation(o.p, n));
    if (!l) return;
    if (typeof v === 'number') gl.uniform1f(l, v);
    else gl['uniform' + v.length + 'fv'](l, v);
  }
  function bind(n, u, t) {
    gl.activeTexture(gl.TEXTURE0 + u);
    gl.bindTexture(gl.TEXTURE_2D, TX[t] || TX.none);
    var l = gl.getUniformLocation(prog.on.p, n);
    if (l) gl.uniform1i(l, u);
  }
  function tex(n, src, mips) {
    if (TX[n]) gl.deleteTexture(TX[n]);
    TX[n] = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, TX[n]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  }
  function drop(n) {
    if (TX[n]) gl.deleteTexture(TX[n]);
    delete TX[n];
  }
  // every character once, in a square of its own
  function atlas(n, size, weight) {
    var q = Math.ceil(size * 1.42 * g.S),
      c = sheet(q * 10, q * 10),
      x = c.getContext('2d');
    q += q % 2;
    c.width = c.height = q * 10;
    x.font = weight + ' ' + size * g.S + 'px ' + MONO;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#fff';
    for (var i = 0; i < 95; i++) x.fillText(String.fromCharCode(32 + i), ((i % 10) + 0.5) * q, (Math.floor(i / 10) + 0.5) * q);
    tex(n, c);
    g['q' + n] = q;
  }
  var buf, vao, data;
  function boot() {
    try {
      gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
      if (!gl) return false;
      PG = {};
      TX = {};
      prog('ch', VS, FG);
      prog('pg', FV, FP);
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      [
        [0, 4, 0],
        [1, 4, 16],
        [2, 1, 32],
      ].forEach(function (a) {
        gl.enableVertexAttribArray(a[0]);
        gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 36, a[2]);
        gl.vertexAttribDivisor(a[0], 1);
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      tex('none', null);
      if (g) g.id = '';
      return true;
    } catch (e) {
      console.warn(e);
      return false;
    }
  }
  function ready() {
    if (ok === undefined) {
      var plain = false;
      try {
        plain = /[?&]plain\b/.test((top === self ? location : parent.location).search);
      } catch (e) {}
      ok = !plain && boot();
      cv.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
      });
      cv.addEventListener('webglcontextrestored', function () {
        boot();
        if (me) measure();
      });
    }
    return ok;
  }

  /* ---------- the particles ----------
     B is the sheet, one for each cell; W the word. Each has where it is, how fast it goes, how it is turned, and how stirred up it is (h), which
     slackens its spring. `ls` is how far one has come loose of the picture, to drift around it. */
  function flock(n) {
    var o = { n: n };
    ['x', 'y', 'u', 'v', 'r', 'w', 'h', 'ls', 'rn', 'al', 'cr', 'cg', 'cb', 'sc'].forEach(function (k) {
      o[k] = new Float32Array(n);
    });
    o.to = new Int16Array(n).fill(-9);
    for (var i = 0; i < n; i++) o.rn[i] = Math.random();
    return o;
  }
  var B, W, air;
  function begin() {
    if (!ok || !g || !fonts) return;
    B = flock(g.n);
    for (var i = 0; i < g.n; i++) {
      B.x[i] = ((i % g.cols) + 0.5) * g.cw;
      B.y[i] = (((i / g.cols) | 0) + 0.5) * g.ch;
    }
    W = null;
    var a = 24;
    air = { a: a, w: Math.ceil(g.W / a) + 2, h: Math.ceil(g.H / a) + 2, live: 0 };
    ['u', 'v', 'u1', 'v1', 'p', 'd'].forEach(function (k) {
      air[k] = new Float32Array(air.w * air.h);
    });
    g.kw = Math.ceil(g.W / (g.cw * 2)) + 1;
    g.kh = Math.ceil(g.H / (g.ch * 1.5)) + 1;
    g.crowd = new Float32Array(g.kw * g.kh);
    atlas('sheet', g.ch * 0.92, 560);
    atlas('word', g.th * 1.26, 800);
    names = pics = -1;
  }
  var names = -1,
    pics = -1;
  function cast(s) {
    // as many as the longest word that will come needs; a shorter one has some of them stacked
    var n = Math.ceil(Math.max(s.word.length, s.name.length, W ? W.n : 0, g.ph ? 2600 : 4200) * 1.02);
    if (W && W.n >= n - n * 0.02 - 1) return;
    var o = flock(n),
      i;
    for (i = 0; i < n; i++) {
      if (W) {
        var j = Math.floor((i * W.n) / n);
        ['x', 'y', 'u', 'v', 'h', 'cr', 'cg', 'cb', 'al', 'sc'].forEach(function (k) {
          o[k][i] = W[k][j];
        });
      } else {
        var p = s.word[Math.floor((i * s.word.length) / n)] || [0, 0];
        o.x[i] = p[0];
        o.y[i] = p[1];
      }
    }
    W = o;
  }

  /* The air: a small grid of currents. The pointer drags it along; it is kept from piling up anywhere, so it curls around instead, and carries the
     characters with it. */
  function breeze(dt) {
    var A = air,
      w = A.w,
      h = A.h,
      a = A.a,
      u = A.u,
      v = A.v,
      i,
      x,
      y,
      n,
      top = 0;
    if (hand.on && hand.sp > 12) {
      var R = g.reach * 1.35,
        L = Math.hypot(hand.x - hand.lx, hand.y - hand.ly),
        st = Math.max(1, Math.ceil(L / (a * 0.8)));
      for (n = 1; n <= st; n++) {
        var hx = hand.lx + ((hand.x - hand.lx) * n) / st,
          hy = hand.ly + ((hand.y - hand.ly) * n) / st,
          x0 = Math.max(0, Math.floor((hx - R) / a)),
          x1 = Math.min(w - 1, Math.ceil((hx + R) / a)),
          y0 = Math.max(0, Math.floor((hy - R) / a)),
          y1 = Math.min(h - 1, Math.ceil((hy + R) / a));
        for (y = y0; y <= y1; y++)
          for (x = x0; x <= x1; x++) {
            var q = 1 - Math.hypot(x * a - hx, y * a - hy) / R;
            if (q <= 0) continue;
            i = y * w + x;
            q *= 0.55;
            u[i] += (hand.vx * 0.85 - u[i]) * q;
            v[i] += (hand.vy * 0.85 - v[i]) * q;
          }
      }
      A.live = 1;
    }
    if (!A.live) return;
    var p = A.p,
      d = A.d;
    for (y = 1; y < h - 1; y++)
      for (x = 1; x < w - 1; x++) {
        i = y * w + x;
        d[i] = (u[i + 1] - u[i - 1] + v[i + w] - v[i - w]) * 0.5;
        p[i] *= 0.8;
      }
    for (n = 0; n < 9; n++)
      for (y = 1; y < h - 1; y++)
        for (x = 1; x < w - 1; x++) {
          i = y * w + x;
          p[i] = (p[i - 1] + p[i + 1] + p[i - w] + p[i + w] - d[i]) * 0.25;
        }
    for (y = 1; y < h - 1; y++)
      for (x = 1; x < w - 1; x++) {
        i = y * w + x;
        u[i] -= (p[i + 1] - p[i - 1]) * 0.5;
        v[i] -= (p[i + w] - p[i - w]) * 0.5;
      }
    var fade = Math.exp(-dt * 1.55);
    for (y = 1; y < h - 1; y++)
      for (x = 1; x < w - 1; x++) {
        i = y * w + x;
        var fx = clamp(x - (u[i] * dt) / a, 0, w - 1.01),
          fy = clamp(y - (v[i] * dt) / a, 0, h - 1.01),
          ix = fx | 0,
          iy = fy | 0,
          j = iy * w + ix,
          tx = fx - ix,
          ty = fy - iy;
        A.u1[i] = ((u[j] * (1 - tx) + u[j + 1] * tx) * (1 - ty) + (u[j + w] * (1 - tx) + u[j + w + 1] * tx) * ty) * fade;
        A.v1[i] = ((v[j] * (1 - tx) + v[j + 1] * tx) * (1 - ty) + (v[j + w] * (1 - tx) + v[j + w + 1] * tx) * ty) * fade;
        n = Math.abs(A.u1[i]) + Math.abs(A.v1[i]);
        if (n > top) top = n;
      }
    A.u = A.u1;
    A.v = A.v1;
    A.u1 = u;
    A.v1 = v;
    if (top < 3) {
      A.live = 0;
      A.u.fill(0);
      A.v.fill(0);
      A.p.fill(0);
    }
  }
  var cu = 0,
    cv2 = 0;
  function current(x, y) {
    var A = air,
      fx = clamp(x / A.a, 0, A.w - 1.01),
      fy = clamp(y / A.a, 0, A.h - 1.01),
      ix = fx | 0,
      iy = fy | 0,
      j = iy * A.w + ix,
      tx = fx - ix,
      ty = fy - iy;
    cu = (A.u[j] * (1 - tx) + A.u[j + 1] * tx) * (1 - ty) + (A.u[j + A.w] * (1 - tx) + A.u[j + A.w + 1] * tx) * ty;
    cv2 = (A.v[j] * (1 - tx) + A.v[j + 1] * tx) * (1 - ty) + (A.v[j + A.w] * (1 - tx) + A.v[j + A.w + 1] * tx) * ty;
  }
  // most of them go together, so that a stroke bends like a ribbon; one in nine is light, and flies
  function loose(rn) {
    return rn > 0.89 ? 1.3 + (rn - 0.89) * 5 : 0.9 + rn * 0.22;
  }
  // one step of one character toward (hx, hy), through whatever is in its way
  function move(o, i, hx, hy, k, dt, crowd) {
    var x = o.x[i],
      y = o.y[i],
      u = o.u[i],
      v = o.v[i],
      dx = x - hx,
      dy = y - hy,
      h = o.h[i],
      px = x - hand.x,
      py = y - hand.y,
      R = g.reach,
      near = hand.on > 0.01 && px < R && px > -R && py < R && py > -R,
      ax = 0,
      ay = 0,
      f;
    if (!near && !air.live && !crowd && Math.abs(dx) + Math.abs(dy) < 0.12 && Math.abs(u) + Math.abs(v) < 2) {
      // at rest
      o.x[i] = hx;
      o.y[i] = hy;
      o.u[i] = o.v[i] = o.r[i] = o.w[i] = 0;
      o.h[i] = h * 0.96;
      return;
    }
    if (near) {
      f = Math.sqrt(px * px + py * py) || 1;
      if (f < R) {
        var q = 1 - f / R,
          push = 7600 * loose(o.rn[i]) * q * (0.45 + Math.min(1.5, hand.sp / 900)) * hand.on;
        ax += (px / f) * push;
        ay += (py / f) * push;
        h = Math.min(1, h + q * dt * 9);
      }
    }
    if (air.live) {
      current(x, y);
      f = Math.abs(cu) + Math.abs(cv2);
      if (f > 14) {
        var c = Math.min(1, f / 160) * 6 * loose(o.rn[i]);
        ax += (cu - u) * c;
        ay += (cv2 - v) * c;
        h = Math.min(1, h + Math.min(1, f / 500) * dt * 5);
      }
    }
    if (crowd && h > 0.04) {
      // they don't like to be on top of one another
      var bx = clamp((x / (g.cw * 2)) | 0, 1, g.kw - 2),
        by = clamp((y / (g.ch * 1.5)) | 0, 1, g.kh - 2),
        b = by * g.kw + bx;
      if (g.crowd[b] > 4.6) {
        ax += clamp(g.crowd[b - 1] - g.crowd[b + 1], -14, 14) * 105 + (o.rn[i] - 0.5) * 320;
        ay += clamp(g.crowd[b - g.kw] - g.crowd[b + g.kw], -14, 14) * 105 + (o.rn[(i * 7) % o.n] - 0.5) * 320;
      }
    }
    k *= 1 - 0.8 * h;
    f = 2 * Math.sqrt(k) * 0.72;
    u += (ax - k * dx - f * u) * dt;
    v += (ay - k * dy - f * v) * dt;
    f = u * u + v * v;
    if (f > 4e6) {
      f = 2000 / Math.sqrt(f);
      u *= f;
      v *= f;
    }
    o.u[i] = u;
    o.v[i] = v;
    o.x[i] = x + u * dt;
    o.y[i] = y + v * dt;
    // under way it lies along the way it goes, and rights itself as it comes to rest
    f = Math.sqrt(u * u + v * v);
    var tn = f > 24 ? (Math.atan(v / (Math.abs(u) + 1)) * (u < 0 ? -1 : 1)) * Math.min(1, (f - 24) / 260) : 0;
    o.w[i] = clamp(o.w[i] + ((tn - o.r[i]) * 90 - o.w[i] * 15) * dt, -14, 14);
    o.r[i] += o.w[i] * dt;
    if (Math.abs(o.r[i]) < 0.004 && Math.abs(o.w[i]) < 0.03) o.r[i] = 0;
    o.h[i] = h * Math.exp(-dt * 1.15);
  }

  /* ---------- the pointer ---------- */
  var hand = { x: 0, y: 0, lx: 0, ly: 0, vx: 0, vy: 0, sp: 0, on: 0, has: false },
    finger = false,
    pressed = 0;
  E.stage.addEventListener('pointerdown', function (e) {
    pressed = now();
    if (e.pointerType === 'touch') {
      finger = true;
      hand.has = false;
    }
  });
  ['pointerup', 'pointercancel'].forEach(function (t) {
    addEventListener(t, function (e) {
      if (e.pointerType === 'touch') finger = false;
    });
  });
  function feel(dt, t) {
    var on = (P.touch ? finger : P.on && !E.away(t)) && !E.panel(),
      x = P.x,
      y = E.P_y();
    hand.lx = hand.x;
    hand.ly = hand.y;
    if (on) {
      if (!hand.has) {
        hand.lx = x;
        hand.ly = y;
        hand.vx = hand.vy = 0;
      }
      hand.x = x;
      hand.y = y;
      var k = 1 - Math.exp(-dt * 26);
      hand.vx += (clamp((x - hand.lx) / dt, -2600, 2600) - hand.vx) * k;
      hand.vy += (clamp((y - hand.ly) / dt, -2600, 2600) - hand.vy) * k;
    } else hand.vx = hand.vy = 0;
    hand.has = on;
    hand.sp = Math.hypot(hand.vx, hand.vy);
    hand.on += ((on ? 1 : 0) - hand.on) * (1 - Math.exp(-dt * 9));
    if (!on && hand.on < 0.01) hand.on = 0;
  }

  /* ---------- one moment ---------- */
  var me = null,
    cur = null, // the project that is on
    wave = null, // the tide: what it brings, where it comes from, how far it has got
    see = { r: 0, x: 0, y: 0, rest: 0, full: false, by: 0 }, // the picture itself: how far around (x, y) it can be seen
    fa = 0, // how much of the sheet is there
    na = 0, // the name, as type
    old = null, // the light has changed: how it was drawn before, and how much of that is left
    dye = 0,
    clock = 0;
  function way(x, y) {
    return Math.sqrt((x - wave.x) * (x - wave.x) + (y - wave.y) * (y - wave.y)) + Math.sin(x * 0.012 + y * 0.02) * 26;
  }
  function tick(dt) {
    clock += dt;
    var C = g.cols,
      n = g.n,
      j,
      s = cur,
      to = wave && wave.to,
      front = wave ? wave.f : -1,
      box = g.box[s.i],
      cx = box[0] + box[2] / 2,
      cy = box[1] + box[3] / 2,
      rx = box[2] / 2,
      ry = box[3] / 2,
      sw = clock * 0.16,
      open = see.r > 1,
      dk = dark(),
      q = 0;
    if (!data || data.length < (n + W.n) * 9) data = new Float32Array((n + W.n + 400) * 9);
    breeze(dt);
    // how many there are where
    var crowd = g.crowd,
      busy = hand.on > 0.01 || air.live || open || wave;
    if (busy) {
      crowd.fill(0);
      for (j = 0; j < n; j++) {
        var bx = (B.x[j] / (g.cw * 2)) | 0,
          by = (B.y[j] / (g.ch * 1.5)) | 0;
        if (bx >= 0 && by >= 0 && bx < g.kw && by < g.kh) crowd[by * g.kw + bx]++;
      }
    }
    for (j = 0; j < n; j++) {
      var hx = ((j % C) + 0.5) * g.cw,
        hy = (((j / C) | 0) + 0.5) * g.ch,
        U = s,
        cr = 0,
        al,
        r,
        G,
        b,
        gly,
        sc = 1,
        seen = 0,
        there = 1;
      if (wave) {
        var z = front - way(hx, hy);
        if (z > 0) U = to;
        else if (wave.first) there = 0;
        if (z < 270 && z > -270) {
          cr = Math.exp((-z * z) / 16200);
          if (cr > 0.05) {
            // the crest carries them a little of the way
            var zz = Math.hypot(hx - wave.x, hy - wave.y) || 1;
            B.u[j] += ((hx - wave.x) / zz) * cr * 1500 * dt;
            B.v[j] += (((hy - wave.y) / zz) * 1500 - 700) * cr * dt;
            B.h[j] = Math.max(B.h[j], cr * 0.3);
            if (wave.first) there = Math.max(there, ss(0.1, 0.7, cr));
          }
        }
      }
      var art = U.a[j] > 0.4;
      if (open && U === s && U.a[j] > 0.06) {
        var dd = Math.sqrt((hx - see.x) * (hx - see.x) + (hy - see.y) * (hy - see.y)) + (B.rn[j] - 0.5) * Math.min(60, see.r * 0.5);
        seen = see.r > dd ? 1 : 0;
      }
      var ls = B.ls[j],
        rn = B.rn[j],
        kk = 74,
        X = hx,
        Y = hy;
      if (seen && art) {
        if (ls < 0.02) {
          // off it goes, away from the pointer
          var ox = hx - see.x + (rn - 0.5) * 40,
            oy = hy - see.y + (B.rn[(j * 13) % n] - 0.5) * 40,
            ol = Math.hypot(ox, oy) || 1,
            sp = 260 + 900 * B.rn[(j * 7) % n];
          B.u[j] += (ox / ol) * sp - (oy / ol) * 160;
          B.v[j] += (oy / ol) * sp + (ox / ol) * 160;
          B.h[j] = 1;
        }
        ls = Math.min(1, ls + dt * 2.2);
      } else if (ls > 0) {
        // and quickly home again, ahead of the closing picture
        ls = Math.max(0, ls - dt * 4.2);
        B.h[j] *= 1 - Math.min(1, dt * 9);
        kk = 130;
      }
      B.ls[j] = ls;
      if (ls > 0 && art && seen) {
        // loose of the picture they circle it, some close by and some far out
        var r7 = B.rn[(j * 7) % n],
          an = Math.atan2((hy - cy) / ry, (hx - cx) / rx) + sw * (0.5 + r7) + (rn - 0.5) * 0.7,
          ra = 1.1 + 0.62 * r7 * r7 + 0.03 * Math.sin(clock * 0.7 + rn * 40),
          e = ss(0, 1, ls);
        X += (cx + Math.cos(an) * rx * ra - hx) * e;
        Y += (cy + Math.sin(an) * ry * ra - hy) * e;
        kk = 74 - 58 * e;
      }
      move(B, j, X, Y, kk, dt, busy);
      // and what it looks like
      r = U.col[j * 3];
      G = U.col[j * 3 + 1];
      b = U.col[j * 3 + 2];
      al = U.al[j];
      gly = U.gl[j];
      if (old && U === s) {
        r += (old.col[j * 3] - r) * dye;
        G += (old.col[j * 3 + 1] - G) * dye;
        b += (old.col[j * 3 + 2] - b) * dye;
        al += (old.al[j] - al) * dye;
        if (dye > rn) gly = old.gl[j];
      }
      if (!art) al += 0.05 * Math.sin(hx * 0.01 + clock * 1.2 + hy * 0.017) + B.h[j] * 0.34;
      else if (ls > 0) al *= 1 - ls * (rn < 0.5 ? 1 : 0.25 + 0.55 * rn);
      if (seen && !art) al *= 0.15;
      al *= 1 - U.un[j] * (1 - na) * (1 - B.h[j] * 0.6) * (U === s ? see.un : 1);
      if (cr > 0.1) {
        var c = (cr > 0.12 && z <= 0 ? s : to).hue,
          w = D[(z <= 0 && !wave.first ? s : to).i].v;
        if (wave.first) c = to.hue;
        r += (c[0] / 255 - r) * cr;
        G += (c[1] / 255 - G) * cr;
        b += (c[2] / 255 - b) * cr;
        al += (1 - al) * cr * 0.9;
        gly = w.charCodeAt(((j % C) + ((j / C) | 0) * 3) % w.length) - 32;
        sc = 1 + cr * 0.55;
      }
      if (RM && seen && art) continue;
      al *= there * fa;
      // the sheet runs out over the row of projects, and the tide goes faintly under it
      if (hy > g.rail[0] - 54) al *= 1 - (cr > 0.1 ? 0.72 : 1) * ss(g.rail[0] - 54, g.rail[0] - 8, hy);
      if (!art && cr < 0.1 && hy < 104) al *= 0.35 + 0.65 * ss(56, 104, hy); // quieter behind the row at the top
      if (al < 0.01 || !gly) continue;
      data[q++] = B.x[j];
      data[q++] = B.y[j] - cr * 12;
      data[q++] = sc;
      data[q++] = B.r[j];
      data[q++] = r;
      data[q++] = G;
      data[q++] = b;
      data[q++] = al > 1 ? 1 : al;
      data[q++] = gly;
    }
    var many = q / 9;
    // the word, which is the company's name while its work can be seen
    var shine = ((clock * 0.24) % 1.5) * (g.W * 1.9) - g.W * 0.2;
    var name = see.full && see.r > g.reach * 1.5 && !wave;
    for (j = 0; j < W.n; j++) {
      var T = s,
        L = name ? s.name : s.word,
        p = L[Math.floor((j * L.length) / W.n)],
        first = 1;
      if (wave) {
        if (front > way(p[0], p[1]) - 30) {
          T = to;
          L = to.word;
          p = L[Math.floor((j * L.length) / W.n)];
        } else if (wave.first) first = 0;
      }
      var id = T.i * 2 + (name ? 1 : 0);
      if (W.to[j] !== id) {
        if (W.to[j] > -9) {
          // they regroup
          var fx = p[0] - W.x[j],
            fy = p[1] - W.y[j];
          W.h[j] = 0.3 + 0.55 * W.rn[j];
          W.u[j] += clamp(fy * 1.5, -520, 520) + (W.rn[j] - 0.5) * 190; // in an arc, one after another
          W.v[j] += clamp(-fx * 0.85, -520, 520) + (W.rn[(j * 7) % W.n] - 0.6) * 190;
        }
        W.to[j] = id;
      }
      if (RM) {
        W.x[j] = p[0];
        W.y[j] = p[1];
        W.r[j] = 0;
      } else move(W, j, p[0], p[1], 66 + 70 * W.rn[(j * 3) % W.n], dt, false);
      var cl = T.hue,
        t0 = 0,
        c0 = cl[0] / 255,
        c1 = cl[1] / 255,
        c2 = cl[2] / 255;
      if (D[T.i].k === 'instagram') {
        var gg = name ? g.name[T.i] : g.word[T.i];
        t0 = clamp((p[0] - gg.x) / gg.w, 0, 1);
        c0 = (253 + (245 - 253) * t0) / 255;
        c1 = (141 + (1 - 141) * t0) / 255;
        c2 = (50 + (124 - 50) * t0) / 255;
      }
      if (dk) {
        // on the dark page its own color, a little lit
        c0 += (1 - c0) * 0.14;
        c1 += (1 - c1) * 0.14;
        c2 += (1 - c2) * 0.14;
      }
      var ez = 1 - Math.exp(-dt * 8);
      if (W.al[j] === 0 || RM) ez = 1;
      W.cr[j] += (c0 - W.cr[j]) * ez;
      W.cg[j] += (c1 - W.cg[j]) * ez;
      W.cb[j] += (c2 - W.cb[j]) * ez;
      W.al[j] += (Math.max(p[2], 0.02) * first - W.al[j]) * (RM ? 1 : Math.min(1, dt * 14));
      al = W.al[j] * fa * (1 - na);
      // away from where it belongs it is smaller and fainter, some much more than others: a mist, with depth in it
      var fr = RM ? 0 : ss(8, 150, Math.abs(W.x[j] - p[0]) + Math.abs(W.y[j] - p[1])),
        r3 = W.rn[(j * 11) % W.n],
        sh = RM || wave ? 9 : (p[0] + p[1] * 0.5 - shine) / (g.W * 0.07);
      al *= 1 - fr * (0.2 + 0.62 * r3);
      sh = sh > -2.5 && sh < 2.5 ? Math.exp(-sh * sh) * (dk ? 0.42 : 0.26) * (1 - fr) : 0; // a light passes over the word now and then
      if (al < 0.01) continue;
      data[q++] = W.x[j];
      data[q++] = W.y[j];
      data[q++] = (W.sc[j] += (p[4] - W.sc[j]) * ez) > 0.995 && fr === 0 ? 1 : W.sc[j] * (1 - fr * (0.12 + 0.5 * r3));
      data[q++] = W.r[j];
      data[q++] = W.cr[j] + (dk ? 1 - W.cr[j] : -W.cr[j]) * sh;
      data[q++] = W.cg[j] + (dk ? 1 - W.cg[j] : -W.cg[j]) * sh;
      data[q++] = W.cb[j] + (dk ? 1 - W.cb[j] : -W.cb[j]) * sh;
      data[q++] = al;
      data[q++] = p[3];
    }
    tick.many = many;
    tick.q = q;
  }
  function draw() {
    var w = Math.round(g.W * g.S),
      h = Math.round(g.H * g.S),
      s = cur;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      cv.style.width = g.W + 'px';
      cv.style.height = g.H + 'px';
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (see.r > 1 && pics !== s.i) {
      tex('pic', pic(s.i), true);
      pics = s.i;
    }
    if (na > 0 && names !== s.i + '' + dark()) {
      var c = sheet(w, h),
        x = c.getContext('2d'),
        t = g.name[s.i],
        f = 'rgb(' + s.hue.join() + ')';
      x.scale(g.S, g.S);
      if (D[s.i].k === 'instagram') {
        f = x.createLinearGradient(t.x, 0, t.x + t.w, 0);
        f.addColorStop(0, '#fd8d32');
        f.addColorStop(1, '#f5017c');
      }
      x.fillStyle = f;
      script(x, t);
      tex('name', c);
      names = s.i + '' + dark();
    }
    var un = function (c) {
      return [c[0] / 255, c[1] / 255, c[2] / 255];
    };
    use('pg');
    bind('Tw', 1, 'was');
    bind('Tp', 2, see.r > 1 ? 'pic' : 'none');
    bind('Tn', 3, na > 0 ? 'name' : 'none');
    set('V', [g.W, g.H]);
    set('C', [g.cw, g.ch]);
    set('S', g.S);
    set('K', dark() ? 1 : 0);
    set('f', wave ? Math.max(0, wave.f) : -1);
    set('o', wave ? [wave.x, wave.y] : [0, 0]);
    set('hw', wave && wave.first ? 1 : 0);
    set('r', see.r);
    set('rp', [see.x, see.y]);
    set('b', g.box[s.i]);
    set('ml', see.r > 1 ? 1 : 0);
    set('n0', clock * 1.1);
    set('na', na);
    set('fa', fa);
    set('c0', un(s.hue));
    set('c1', un((wave ? wave.to : s).hue));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    use('ch');
    set('V', [g.W, g.H]);
    set('S', g.S);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, tick.q), gl.DYNAMIC_DRAW);
    [
      ['sheet', 0, tick.many],
      ['word', tick.many, tick.q / 9 - tick.many],
    ].forEach(function (a) {
      if (!a[2]) return;
      bind('T', 0, a[0]);
      set('Q', g['q' + a[0]]);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 36, a[1] * 36);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 36, a[1] * 36 + 16);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 36, a[1] * 36 + 32);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, a[2]);
    });
  }

  /* ---------- whose turn it is ---------- */
  var row = [],
    pos = 0;
  function deal() {
    // all eight at random before any comes again, and never the latest three straight away
    var last = row.slice(-3),
      a = D.slice(0, N).map(function (d, i) {
        return i;
      });
    for (var i = N - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)),
        t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    row = row.concat(
      a.filter(function (i) {
        return last.indexOf(i) < 0;
      }),
      a.filter(function (i) {
        return last.indexOf(i) >= 0;
      }),
    );
  }
  function start(i) {
    row = [i];
    pos = 0;
    deal();
    if (row[1] === i) row.splice(1, 1);
  }
  function near(d) {
    if (pos + d < 0) {
      row.unshift(row[Math.floor(row.length / 2)] === row[0] ? row[1] : row[Math.floor(row.length / 2)]);
      pos++;
    }
    if (pos + d >= row.length - 1) deal();
    return row[pos + d];
  }

  // is there nothing to point with? Also before anyone has touched the page
  function bare() {
    return P.touch || (!P.on && matchMedia('(hover: none)').matches);
  }
  // how long a project stays. On a phone, where nobody can point, it also shows its picture in that time
  function stay() {
    return bare() ? 3500 : 2800;
  }
  var typed = window.homeTyped(E, function (i, key, b) {
    if (!me || (cur && !wave && i === cur.i)) return;
    var r = b.getBoundingClientRect(),
      o = E.stage.getBoundingClientRect();
    me.told = key;
    me.pick = i;
    me.ox = r.left - o.left + r.width / 2; // the tide rises from the word that was pressed
    me.oy = r.top - o.top;
    if (!ok) me.chosen();
  });
  return {
    scene: 'tide',
    solo: true,
    free: true,
    on: -1,
    at: 0,
    lit: false,
    // ready before anyone asks for it
    warm: function () {
      face();
      if (!ready()) return;
      if (!g) measure();
      for (var i = 0; i < 3; i++) pic(Math.floor(Math.random() * N));
    },
    // the layout that was on goes under as the first tide comes in: `was` is a picture of it
    wash: function (was) {
      if (!ready()) return;
      this.first = true;
      this.at = now();
      tex('was', was);
      cv.classList.add('now');
    },
    // the project that comes with it: any but the one that is on, if it is here already
    comes: function (not) {
      face();
      if (!ready() || !fonts || gl.isContextLost()) return -1;
      var a = D.slice(0, N)
        .map(function (d, i) {
          return i;
        })
        .filter(function (i) {
          return i !== not && pic(i);
        });
      return a.length ? a[Math.floor(Math.random() * a.length)] : -1;
    },
    enter: function () {
      face();
      ready();
      me = this;
      this.lit = this.told = false;
      this.at = now() + (RM ? 60 : 620);
      this.first = false;
      this.put(E.sel());
    },
    put: function (i) {
      start(i);
      wave = null;
      this.want = this.age = 0;
      this.pick = -1;
      typed.show(i, 0);
      see.r = 0;
      see.rest = see.by = 0;
      see.full = false;
      na = 0;
      pic(i);
    },
    leave: function () {
      this.dark();
      me = null;
      typed.off();
      if (TX.was) drop('was');
    },
    dark: function () {
      if (this.lit) E.cards[E.sel()].s.o.v = 1; // the picture itself takes over, where it stands
      this.lit = false;
      cv.classList.remove('on', 'now');
    },
    geo: function () {
      if (me !== this) this.enter();
      measure();
    },
    place: function () {
      if (!g) measure();
      var hid = this.lit && ok;
      return g.box.map(function (b, i) {
        if (!ok) {
          // plain pictures, with the sentence under them
          var r = b[2] / b[3],
            h = Math.min(b[3], g.rail[0] - 24 - g.area[1]);
          b = [g.W / 2 - (h * r) / 2, g.area[1] + (g.two ? Math.max(0, (g.rail[0] - 24 - g.area[1] - h) / 2) : 0), h * r, h];
        }
        var is = i === E.sel(),
          t = E.T0({ x: b[0] + b[2] / 2, y: b[1] + b[3] / 2, w: b[2], h: b[3], fa: 0, no: 0, att: 0, rad: 20, z: is ? 9 : 1, o: !is ? 0 : hid || me.first ? 0.012 : 1 });
        t.aw = b[2];
        t.jam = hid || !!me.first;
        return t;
      });
    },
    // what is under the pointer: the work, or its word
    over: function (x, y) {
      var b = g.box[E.sel()],
        w = g.word[E.sel()];
      return (x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) || (x > w.x && x < w.x + w.w && y > w.y - w.s * 0.5 && y < w.y + 6);
    },
    hit: function (x, y) {
      return g && (this.lit || !ok) && this.over(x, y) ? E.sel() : -1;
    },
    says: function () {
      return 'Open';
    },
    after: function () {
      var t = now(),
        dt = clamp((t - (this.l || t)) / 1000, 0.001, 0.034),
        gap = t - (this.l || t);
      this.l = t;
      if (E.open() >= 0) {
        if (this.lit) this.dark();
        typed.on(false);
        return;
      }
      typed.on(!ok || (this.lit && !(wave && wave.first && wave.t < 0.4)));
      if (!ok) return this.plain(t);
      if (gl.isContextLost()) return;
      if (!this.lit) {
        var c = E.cards[E.sel()];
        if (t < this.at || E.piled() || !fonts) return;
        if (!this.first && !RM && Math.abs(c.s.w.v - c.T.w) + Math.abs(c.s.x.v - c.T.x) + Math.abs(c.s.y.v - c.T.y) > 1.5) return; // it is still on its way here
        if (g.id === '' || !B) {
          measure();
          if (!B) begin();
        }
        var s = state(E.sel());
        if (!s) return;
        cur = s;
        cast(s);
        W.to.fill(-9);
        W.al.fill(0);
        this.lit = true;
        this.age = 0;
        this.done = false;
        B.ls.fill(0);
        see.un = 1;
        fa = RM ? 1 : 0;
        if (this.first && !RM) {
          fa = 1;
          this.sweep(s, null, null, true);
          this.first = false;
        } else if (!RM) {
          // it begins as the picture, and turns into characters
          var b = g.box[s.i];
          see.r = Math.hypot(b[2], b[3]) * 0.62 + 40;
          see.x = b[0] + b[2] / 2;
          see.y = b[1] + b[3] / 2;
          see.full = true;
          see.by = t + 520;
          na = 1;
          B.ls.fill(1);
        }
        this.first = false;
      }
      if (g.id === '' || !W || !cur || cur !== state(cur.i)) {
        // the page or its light has changed
        measure();
        if (!B) begin();
        var n = state(cur.i);
        if (!n) return;
        old = n.a.length === cur.a.length && !RM ? cur : null;
        dye = 1;
        cur = n;
        cast(n);
        if (wave) {
          wave.to = state(wave.to.i) || n;
        }
      }
      feel(dt, t);
      // the pointer rests on the work, or a finger does, or the keyboard is there
      var kb = E.kb() && document.activeElement === E.cards[E.sel()].el,
        on = !wave && ((hand.has && this.over(hand.x, hand.y)) || kb),
        show = t < see.by && !wave,
        box = g.box[cur.i],
        far;
      if (bare() && !finger && !RM && !wave && !this.done && this.age > 500) {
        // nobody can point at it on a phone, so it shows itself once
        this.done = true;
        see.by = t + 1800;
        see.x = box[0] + box[2] / 2;
        see.y = box[1] + box[3] / 2;
        see.auto = true;
      }
      see.rest = on ? see.rest + dt * (hand.sp > 500 ? 0.3 : 1) : 0; // passing through quickly only stirs them
      see.full = !!((on && (see.rest > 0.36 || kb || RM)) || show || (see.full && see.r > g.reach * 1.7 && on));
      if (on && !see.full) {
        see.x = see.r < 8 ? hand.x : see.x + (hand.x - see.x) * (1 - Math.exp(-dt * 16));
        see.y = see.r < 8 ? hand.y : see.y + (hand.y - see.y) * (1 - Math.exp(-dt * 16));
      } else if (kb && see.r < 8) {
        see.x = box[0] + box[2] / 2;
        see.y = box[1] + box[3] / 2;
      }
      far = Math.max(Math.hypot(see.x - box[0], see.y - box[1]), Math.hypot(see.x - box[0] - box[2], see.y - box[1]), Math.hypot(see.x - box[0], see.y - box[1] - box[3]), Math.hypot(see.x - box[0] - box[2], see.y - box[1] - box[3])) + 70;
      if (see.full) see.r = Math.min(far, see.r + (far * 0.16 + see.r * 3.1) * dt * 1.35);
      else if (on) see.r += (g.reach * 1.05 - see.r) * (1 - Math.exp(-dt * 9));
      else see.r = Math.max(0, Math.min(see.r, far) - (far * 0.3 + see.r * 1.7) * dt);
      if (RM) see.r = see.full ? far : 0;
      see.un += ((see.full ? 0 : 1) - see.un) * (1 - Math.exp(-dt * 7));
      // the name turns into type once its characters have found their places
      see.nm = see.full && see.r > g.reach * 1.5 ? (see.nm || 0) + dt : 0;
      na = clamp(na + (see.nm > 0.72 || (show && !see.auto) || (RM && see.full) ? 1 : -1) * dt * 4.2, 0, 1);
      if (t > see.by) see.auto = false;
      fa = Math.min(1, fa + dt * 1.6);
      if (old && (dye -= dt * 2.4) <= 0) old = null;
      if (wave) {
        wave.t += dt / wave.len;
        var e = wave.t;
        wave.f = (e < 0.5 ? 2 * e * e * 0.9 + e * 0.1 : 1 - (Math.pow(2 - 2 * e, 2) / 2) * 0.9 - (1 - e) * 0.1) * (wave.far + 320) - 60;
        this.age = 0;
        if (wave.t > 0.45 && E.sel() !== wave.to.i) this.turned(wave.to.i);
        if (wave.t >= 1) {
          cur = wave.to;
          wave = null;
          this.done = false;
          if (TX.was) drop('was');
          if (P.on && !P.touch && !E.kb()) E.setHov(E.hit());
        }
      } else {
        // its time stands still while someone is at it, and enough is left then for the picture to close
        if (on || (show && !see.auto) || E.busy(t) || typed.held() || document.visibilityState === 'hidden') this.age = Math.min(this.age, stay() - 900);
        else if (gap < 200) this.age += gap;
        if (!RM && this.age >= stay()) this.want = this.want || 1;
        if (this.pick >= 0) this.chosen();
        else if (state(near(1)) && this.want && !show) {
          var w = this.want,
            next = state(near(w));
          if (next) {
            this.want = 0;
            pos += w;
            this.sweep(next, this.ox, this.oy);
            this.ox = this.oy = null;
          }
        }
      }
      typed.show(wave ? wave.to.i : cur.i, wave ? 0 : clamp(this.age / stay(), 0, 1));
      if (RM) dt = 0.001;
      tick(dt);
      if (RM) rest();
      draw();
      if (!cv.classList.contains('on')) cv.classList.add('on');
      this.keep(gap);
    },
    // a tide from (x, y), which leaves `to` behind it
    sweep: function (to, x, y, first) {
      cast(to);
      if (RM) {
        cur = to;
        this.turned(to.i);
        this.age = 0;
        return;
      }
      if (x === null || x === undefined) {
        x = -g.W * 0.1;
        y = g.H * 1.1;
      }
      wave = { to: to, x: x, y: y, t: 0, f: -60, first: !!first, far: Math.hypot(Math.max(x, g.W - x), Math.max(y, g.H - y)), len: first ? 1.7 : 1.65 };
      see.by = 0;
    },
    // the project whose word was pressed in the sentence, as soon as its picture is here: it comes next, and the round goes on after it
    chosen: function () {
      var i = this.pick,
        s = ok && state(i),
        k = row.indexOf(i, pos + 1);
      if (ok && !s) return;
      this.pick = -1;
      this.want = 0;
      if (i === (ok ? cur.i : E.sel())) return;
      if (k > 0) row.splice(k, 1);
      row.splice(++pos, 0, i);
      if (pos >= row.length - 2) deal();
      if (ok) this.sweep(s, this.ox, this.oy);
      else {
        this.t = now();
        this.turned(i);
      }
      this.ox = this.oy = null;
    },
    turned: function (i) {
      E.sel(i);
      if (E.kb()) this.focus(i);
      if (this.told) E.live(D[i].n + ' is in front. Press Return to open it.');
      this.told = false;
    },
    // fewer pixels where a device can't keep up
    keep: function (ms) {
      if (ms > 200) return;
      this.ms = (this.ms || 15) + (ms - (this.ms || 15)) * 0.04;
      this.fr = (this.fr || 0) + 1;
      if (this.ms > 24 && this.fr > 60 && slow > 0.5 && !wave && see.r < 1) {
        slow *= 0.8;
        this.fr = 0;
        this.ms = 15;
        g.id = '';
      }
    },
    go: function (n) {
      // while a tide is on its way, the next one waits for it
      if (!ok) return this.turn(n);
      this.want = n;
    },
    press: function (e) {
      return e.pointerType === 'touch' && this.lit;
    },
    grab: function () {
      this.from = { x: P.x, y: E.P_y(), t: now() };
    },
    pull: function () {},
    drop: function () {
      var f = this.from;
      this.from = null;
      if (!f || !P.touch) return;
      var dx = P.x - f.x;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(E.P_y() - f.y) && now() - f.t < 420) {
        // a flick brings the next one in from the side it came from
        this.ox = dx < 0 ? g.W * 1.1 : -g.W * 0.1;
        this.oy = f.y;
        this.go(1);
      } else {
        see.by = now() + 700;
        this.done = true;
      }
    },
    tap: function (touch) {
      if (!ok || !this.lit) return false;
      if (touch && now() - pressed > 420) return true; // a finger that stayed was looking, not choosing
      if (this.hit(P.x, E.P_y()) >= 0) return false;
      this.ox = P.x;
      this.oy = E.P_y();
      this.go(1);
      return true;
    },
    keys: function (d) {
      this.told = true;
      this.go(d);
    },
    key: function (e) {
      var d = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0;
      if (!d || E.panel() || e.metaKey || e.ctrlKey || e.altKey) return false;
      e.preventDefault();
      E.kb(true);
      this.keys(d);
      return true;
    },
    focus: function (i) {
      E.onto(i);
      E.cards[i].s.o.v = 0.012;
    },
    again: function () {
      this.go(1);
    },
    dyed: function () {},
    // a project was open, or was chosen from somewhere else: its work is on the page
    picked: function () {
      this.lit = false;
      cv.classList.remove('on', 'now');
      this.at = now() + (RM ? 60 : 820);
      this.put(E.sel());
    },
    // the page as it is drawn right now, for the layout that comes next to take away (snap, in scenes.js)
    sheet: function () {
      if (me !== this || !this.lit || !ok || gl.isContextLost()) return null;
      draw();
      return cv;
    },
    // where nothing can be drawn, the projects take turns
    plain: function (t) {
      var i = E.sel();
      if (E.busy(t) || typed.held()) this.t = Math.min(t, (this.t || t) + 17);
      typed.show(i, clamp((t - (this.t || t)) / stay(), 0, 1));
      if (!RM && t - (this.t || (this.t = t)) > stay()) this.turn(1);
    },
    turn: function (n) {
      this.t = now();
      var i = near(n);
      pos += n;
      this.turned(i);
    },
  };
  // with less motion every character simply is where it belongs
  function rest() {
    for (var i = 0; i < g.n; i++) {
      B.x[i] = ((i % g.cols) + 0.5) * g.cw;
      B.y[i] = (((i / g.cols) | 0) + 0.5) * g.ch;
      B.u[i] = B.v[i] = B.r[i] = B.h[i] = B.ls[i] = 0;
    }
  }
};

/* Tide's switcher is the sentence itself. At rest it says what the work in front is about, "I design how people sell", and its last word is typed
   again for every project; the caret after it is a small glass that fills while the project stays. Point at it, tap it or tab into it and it opens:
   the line glides aside and the other words come in, each one a button (`spot` is where everything stands, shut and open). A press calls `pick`
   with the project, with whether it was a key, and with the button. The layout waits while someone is at it (`held`). */
window.homeTyped = function (E, pick) {
  'use strict';
  var N = E.N,
    RM = E.RM,
    el = document.createElement('div'),
    hit = document.createElement('div'),
    caret = document.createElement('b'),
    items = [], // "I design how people", the eight words, and the "and" before the last
    words = [],
    G = null,
    on = -1, // the word it says
    next = -1, // the project that is on, which it says as soon as it can
    was = '',
    since = -1e6,
    p = 0,
    open = 0,
    want = false,
    mid = 0, // the width of the line when it is shut, which glides from word to word
    over = -1e6, // when the pointer last moved over it
    tapped = 0,
    timer = 0,
    raf = 0,
    last = 0;
  var clamp = function (v, a, b) {
      return v < a ? a : v > b ? b : v;
    },
    ease = function (v) {
      v = clamp(v, 0, 1);
      return v * v * v * (v * (v * 6 - 15) + 10);
    };
  el.className = 'typed of-tide sf';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Choose a project');
  hit.className = 'typed__hit';
  hit.setAttribute('aria-hidden', 'true');
  caret.className = 'typed__caret';
  caret.setAttribute('aria-hidden', 'true');
  caret.innerHTML = '<i></i>';
  el.appendChild(hit);
  function item(tag, text, i) {
    var e = document.createElement(tag),
      o = { el: e, i: i, text: text };
    e.className = 'typed__w' + (i < 0 ? '' : ' c-' + E.D[i].k);
    if (i < 0) {
      e.textContent = text;
      e.setAttribute('aria-hidden', 'true');
    } else {
      e.type = 'button';
      e.setAttribute('aria-label', text + ': ' + E.D[i].n);
      e.innerHTML = '<span>' + text + '</span><em>' + (i === N - 1 ? '.' : ',') + '</em><i><b></b></i>';
      o.say = e.firstChild;
      o.stop = o.say.nextSibling;
      o.bar = e.lastChild.firstChild;
      words[i] = o;
      e.addEventListener('click', function (ev) {
        if (!el.classList.contains('on') || open < 0.5) return;
        over = -1e6;
        pick(i, !ev.detail, e);
        if (tapped) shut(620); // long enough to see which one it was
      });
    }
    items.push(o);
    el.appendChild(e);
  }
  item('span', 'I design how people', -1);
  E.D.slice(0, N).forEach(function (d, i) {
    if (i === N - 1) item('span', 'and', -1);
    item('button', d.v, i);
  });
  el.appendChild(caret);
  E.stage.parentNode.insertBefore(el, E.stage.nextSibling);

  function go(is) {
    clearTimeout(timer);
    if (is === want) return;
    want = is;
    if (is && on !== next) say(next, true);
    if (is) since = -1e6; // whatever was being typed is there in full
    if (!is) tapped = 0;
    el.classList.toggle('is-open', is);
    // over the line the arrow answers as it does over anything to press; between the open words it doesn't
    if (is) hit.removeAttribute('role');
    else hit.setAttribute('role', 'button');
    wake();
  }
  hit.setAttribute('role', 'button');
  function shut(ms) {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (el.querySelector(':focus-visible')) return;
      go(false);
    }, ms);
  }
  el.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'touch') return;
    over = performance.now();
    clearTimeout(timer);
    // passing over it on the way to the menu doesn't open it
    if (!want)
      timer = setTimeout(function () {
        go(true);
      }, 110);
  });
  el.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'touch') over = performance.now();
  });
  el.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'touch') return;
    over = -1e6;
    shut(260);
  });
  hit.addEventListener('click', function () {
    if (!el.classList.contains('on')) return;
    if (!want) {
      go(true);
      tapped = performance.now();
    }
    if (tapped) shut(6000);
  });
  document.addEventListener(
    'pointerdown',
    function (e) {
      if (want && tapped && !el.contains(e.target)) go(false);
    },
    true,
  );
  el.addEventListener('focusin', function (e) {
    if (e.target.matches(':focus-visible')) go(true);
  });
  el.addEventListener('focusout', function (e) {
    if (!el.contains(e.relatedTarget) && over < 0) shut(60);
  });

  // from now on it says project i
  function say(i, full) {
    was = on >= 0 && !full && !RM ? words[on].text : '';
    if (was) words[i].el.style.setProperty('--was', getComputedStyle(words[on].el).getPropertyValue('--i'));
    words.forEach(function (o, k) {
      o.el.classList.toggle('on', k === i);
      if (k === i) o.el.setAttribute('aria-current', 'true');
      else o.el.removeAttribute('aria-current');
      write(o, o.text);
      o.stop.style.opacity = '';
      o.el.classList.remove('is-old');
    });
    caret.className = 'typed__caret c-' + E.D[i].k;
    since = full || RM ? -1e6 : performance.now();
    on = i;
  }
  function write(o, t) {
    if (o.now !== t) o.say.textContent = o.now = t;
  }
  function move(o, x, y, a) {
    var k = x.toFixed(2) + ' ' + y.toFixed(2) + ' ' + a.toFixed(3);
    if (o.k === k) return;
    o.k = k;
    o.el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
    o.el.style.opacity = a.toFixed(3);
  }
  function wake() {
    if (raf || !G) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function tick() {
    raf = 0;
    if (!G) return;
    var t = performance.now(),
      dt = clamp((t - last) / 1000, 0.001, 0.05);
    last = t;
    open = RM ? +want : clamp(open + (dt / (want ? 0.78 : 0.6)) * (want ? 1 : -1), 0, 1);
    // the word changes only while the line stands still, open or shut
    if (on !== next && (open === 0 || open === 1)) say(next, on < 0 || open === 1);
    if (on < 0) return;
    var W = words[on],
      q = t - since,
      gone = was ? 60 + was.length * 42 : 0, // taking the old word away, a letter at a time
      n = was && q < gone ? 0 : clamp(Math.floor((q - gone - (was ? 90 : 0)) / 74) + 1, 0, W.text.length),
      busy = q < gone + 90 + W.text.length * 74,
      old = was && q < gone,
      text = old ? was.slice(0, Math.max(0, was.length - Math.floor(q / 42))) : W.text.slice(0, n),
      full = G.lead + G.sp + G.wide[on][W.text.length] + G.s * 0.42,
      e = ease(open / 0.62);
    mid = !mid || RM ? full : mid + (full - mid) * (1 - Math.exp(-dt * 9));
    if (Math.abs(full - mid) < 0.05) mid = full;
    var x0 = (G.W - mid) / 2,
      xw = x0 + G.lead + G.sp,
      tip = G.wide[on][text.length];
    if (old) tip = G.width(text);
    write(W, text);
    // what is being taken away keeps the color it had
    W.el.classList.toggle('is-old', !!old);
    items.forEach(function (o, k) {
      var s = G.spot[k];
      if (!k) return move(o, x0 + (s.x - x0) * e, G.y0 + (s.y - G.y0) * e, 1);
      if (o === W) {
        o.stop.style.opacity = ease((open - 0.55) / 0.35);
        return move(o, xw + (s.x - xw) * e, G.y0 + (s.y - G.y0) * e, 1);
      }
      // the others come in after one another, away from the word that was there
      var d = Math.abs(k - items.indexOf(W)),
        a = RM ? open : ease((open - 0.48 - d * 0.016) / 0.38);
      move(o, s.x + (1 - a) * (k < items.indexOf(W) ? 10 : -10), s.y, a);
    });
    var c = 1 - ease(open / 0.3),
      now = xw + (G.spot[items.indexOf(W)].x - xw) * e,
      low = G.y0 + (G.spot[items.indexOf(W)].y - G.y0) * e;
    caret.style.transform = 'translate(' + (now + tip + G.s * 0.13).toFixed(2) + 'px,' + low.toFixed(2) + 'px)';
    caret.style.opacity = c.toFixed(3);
    // where it answers: the line, or the whole sentence
    var h = want ? G.all : [x0 - 24, G.y0 - 8, mid + 48, G.lh + 16];
    hit.style.cssText = 'left:' + h[0].toFixed(1) + 'px;top:' + h[1].toFixed(1) + 'px;width:' + h[2].toFixed(1) + 'px;height:' + h[3].toFixed(1) + 'px';
    el.classList.toggle('is-ready', open > 0.5);
    if (busy || on !== next || mid !== full || (want ? open < 1 : open > 0)) wake();
  }
  function fill() {
    var v = (RM ? 1 : p).toFixed(4);
    caret.firstChild.style.transform = 'scaleY(' + v + ')';
    if (on >= 0) words[on].bar.style.transform = 'scaleX(' + v + ')';
  }
  return {
    held: function () {
      return (want && (performance.now() - over < 4000 || !!tapped)) || !!el.querySelector(':focus-visible');
    },
    on: function (is) {
      el.classList.toggle('on', is);
      if (!is && want) go(false);
    },
    off: function () {
      this.on(false);
    },
    // project i is on, or is coming, and `v` of its time has gone by
    show: function (i, v) {
      p = v;
      if (next !== i) {
        next = i;
        wake();
      }
      fill();
    },
    // stands over the menu, whose top is at `foot`; answers with where its own top is
    lay: function (V, foot) {
      var ph = V.phone,
        bar = V.H - (ph ? 74 : 76),
        s = ph ? clamp(V.W * 0.069, 22, 30) : V.low ? 28 : clamp(V.W * (V.H > V.W ? 0.034 : 0.026), 28, 56),
        lh = Math.round(ph ? Math.max(44, s * 1.4) : s * 1.3),
        x = document.createElement('canvas').getContext('2d'),
        max = V.W - 2 * V.m,
        lines = [[]],
        at = 0;
      // just over the menu, which is on the page around this one
      try {
        var r = parent.document.querySelector('.sitenav__menu').getBoundingClientRect();
        if (bar - r.top > 10 && bar - r.top < 60) foot -= bar - r.top; // a phone's own bar has pushed it up
      } catch (e) {}
      x.font = 'italic 400 ' + s + 'px "Instrument Serif"';
      var width = function (t) {
          return x.measureText(t).width - t.length * s * 0.02;
        },
        sp = s * 0.2;
      G = { W: V.W, s: s, lh: lh, sp: sp, width: width, lead: width(items[0].text), wide: [], spot: [] };
      words.forEach(function (o, i) {
        G.wide[i] = [0];
        for (var k = 1; k <= o.text.length; k++) G.wide[i][k] = width(o.text.slice(0, k));
      });
      items.forEach(function (o, k) {
        var w = width(o.text) + (o.i < 0 ? 0 : width(o.i === N - 1 ? '.' : ','));
        if (at && at + w > max) {
          lines.push([]);
          at = 0;
        }
        lines[lines.length - 1].push({ k: k, x: at, w: w });
        at += w + sp;
      });
      var h = lines.length * lh,
        top = foot - (ph ? 12 : V.low ? 4 : 24) - h,
        l0 = 1e6,
        l1 = 0;
      lines.forEach(function (l, j) {
        var z = l[l.length - 1],
          x0 = (V.W - z.x - z.w) / 2;
        l0 = Math.min(l0, x0);
        l1 = Math.max(l1, x0 + z.x + z.w);
        l.forEach(function (o) {
          G.spot[o.k] = { x: x0 + o.x, y: j * lh };
        });
      });
      G.y0 = (h - lh) / 2;
      l0 = Math.max(0, l0 - 28);
      G.all = [l0, -14, Math.min(V.W, l1 + 28) - l0, h + 28];
      mid = 0;
      items.forEach(function (o) {
        o.k = '';
      });
      el.style.cssText = 'top:' + top + 'px;height:' + h + 'px;font-size:' + s + 'px;line-height:' + lh + 'px;--sp:' + sp + 'px;--ct:' + (lh / 2 - s * 0.41).toFixed(1) + 'px';
      wake();
      return [top + (lines.length > 1 ? lh * 0.3 : 0), top + h, Math.round(foot)];
    },
  };
};
