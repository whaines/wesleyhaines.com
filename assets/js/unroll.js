/* wesleyhaines.com: Unroll, one of Home's layouts, drawn on the graphics chip. The projects stand side by side as rolls of soft paper, and the
   one in front lies open: its work on one half, its name and question on the other. On upright screens the paper runs down the page.
   home-views.js calls homeUnroll(E) and adds what it answers to its layouts (LAY), as it does with Reeds (scenes.js). It moves on by itself;
   a drag, a swipe, the wheel, the arrow keys or a press on a roll go to another project. Every point of the paper is worked out for itself,
   as a line from the eye to a flat sheet between two cylinders, so there are no facets and at rest the sheet is a plain, sharp picture.
   Without WebGL 2 the projects take turns as plain pictures. */
window.homeUnroll = function (E) {
  'use strict';
  var D = E.D,
    N = E.N,
    RM = E.RM,
    P = E.P,
    stage = E.stage,
    root = document.documentElement,
    cv = document.createElement('canvas'),
    line = document.createElement('p'),
    ring = document.createElement('i');
  cv.className = 'scene scene--unroll';
  line.className = 'scene__line sf';
  ring.className = 'scene__ring';
  [cv, line, ring].forEach(function (e) {
    e.setAttribute('aria-hidden', 'true');
    stage.appendChild(e);
  });

  // each project's picture, its size and the part of it that is not empty; and the two colors its paper is washed with
  var WORK = {
    etsy: { f: 'etsy-card-ec46f3-card', w: 952, h: 887, b: [12, 0, 947, 851], c: ['#f36302', '#ffb067'] },
    instagram: { f: 'instagram-card-593650-card', w: 1314, h: 947, b: [16, 61, 1314, 947], c: ['#f5017c', '#ff9a3d'] },
    duolingo: { f: 'duolingo-card-1a8abf-card', w: 1104, h: 1036, b: [0, 0, 1104, 1036], c: ['#9069cd', '#62d5ff'] },
    spotify: { f: 'spotify-home-769056-card', w: 1180, h: 1330, b: [4, 4, 1176, 1326], c: ['#1db954', '#86a8ff'] },
    nike: { f: 'nike-card-ea07a4-card', w: 976, h: 1172, b: [0, 0, 976, 1172], c: ['#be854d', '#ffcf9e'] },
    capitalone: { f: 'capitalone-card-fe28b8-card', w: 1186, h: 924, b: [0, 58, 1181, 924], c: ['#0a5f96', '#8fd0f2'] },
    google: { f: 'google-card-2b71ca-card', w: 1580, h: 1193, b: [23, 0, 1558, 1145], c: ['#b65885', '#ffb3c9'] },
    playstation: { f: 'playstation-card-10b65d-card', w: 1214, h: 1188, b: [1, 0, 1212, 1185], c: ['#0fa6e0', '#8f8bff'] },
  };
  var MOVE = 1250, // how long it takes to go on to the next project by itself
    REST = 1400; // and how long it stays there

  /* ---------- small things ---------- */
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function mix(a, b, t) {
    return a + (b - a) * t;
  }
  function ss(a, b, v) {
    v = clamp((v - a) / (b - a), 0, 1);
    return v * v * (3 - 2 * v);
  }
  function dark() {
    return root.dataset.theme === 'dark';
  }
  function who(q) {
    return ((Math.round(q) % N) + N) % N;
  }
  // colors are mixed the way the eye does it (OKLab), as color-mix() does in the page's own styles
  function lab(h) {
    var c = [1, 3, 5].map(function (i) {
        var v = parseInt(h.slice(i, i + 2), 16) / 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      }),
      l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]),
      m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]),
      s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function blend(a, b, t) {
    var A = lab(a),
      B = lab(b),
      k = A.map(function (v, i) {
        return mix(B[i], v, t);
      }),
      l = Math.pow(k[0] + 0.3963377774 * k[1] + 0.2158037573 * k[2], 3),
      m = Math.pow(k[0] - 0.1055613458 * k[1] - 0.0638541728 * k[2], 3),
      s = Math.pow(k[0] - 0.0894841775 * k[1] - 1.291485548 * k[2], 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(function (v) {
      v = clamp(v, 0, 1);
      return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
    });
  }
  var inks = {};
  // the paper's color, the light in its top right corner and the one in its bottom left
  function wash(i) {
    var dk = dark(),
      n = i + (dk ? 'd' : 'l');
    if (!inks[n]) {
      var c = WORK[D[i].k].c,
        o = dk ? '#0c0b10' : '#ffffff',
        a = dk ? [0.405, 0.675, 0.837] : [0.2025, 0.864, 0.621];
      inks[n] = [blend(c[0], o, a[0]), blend(c[1], o, a[1]), blend(c[0], o, a[2])];
    }
    return inks[n];
  }

  /* ---------- the graphics chip ---------- */
  var gl = null,
    pg = null,
    un = {},
    TX = {}, // textures: 'a' and 't' with the project's number, for its work and its words
    IM = {},
    S = 1,
    slow = 1, // less than 1 on a device that can't keep up
    g = null;
  var VS =
    '#version 300 es\nprecision highp float;uniform vec2 V;uniform vec4 Q;out vec2 p;void main(){p=Q.xy+Q.zw*vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0,1);}';
  // In here everything is turned so that the paper runs along x, whichever way it runs on the page.
  // F: where the flat part starts and ends on the page (from the eye's axis), and on the sheet. L: the sheet's length, its height, its corners, the
  // roll's radius. ra, rt: where the work and the words are printed. M: where the page's top and foot fade it out.
  var FS =
    '#version 300 es\nprecision highp float;in vec2 p;out vec4 O;uniform vec2 V,C;uniform float S,K,up,Z,to,sh,al;uniform vec4 F,L,ra,rt,M;uniform vec3 c0,c1,c2;uniform sampler2D A,B;' +
    'float gl(vec2 u,vec2 o,vec2 r,float e){return clamp(1.-length((u-o)/r)/e,0.,1.);}' +
    'void main(){vec2 q=p-C;' +
    // the soft shadow on the floor
    'if(sh>0.){vec2 e=vec2((q.x-F.x)/F.z,(q.y-F.y)/F.w);float d=length(e),a=exp(-d*d*2.6)*smoothstep(1.5,.7,d)*sh;O=vec4(c0*a,a);return;}' +
    'if(up>.5)q=q.yx;float R=L.w,s=1.,u,f=0.,cov=1.;' +
    'if(q.x>=F.x&&q.x<=F.y)u=F.z+q.x-F.x;else{float sd=q.x>F.y?1.:-1.,x=(q.x-(sd>0.?F.y:F.x))*sd,o=(sd>0.?F.y:F.x)*sd,X=q.x*sd;' +
    // the line from the eye (0, Z) through this point, against the cylinder centered on (o, -R)
    'vec2 d=normalize(vec2(X,-Z)),e=vec2(-o,Z+R);float b=dot(e,d),c=dot(e,e)-R*R,h=b*b-c,m=abs(d.x*e.y-d.y*e.x);cov=clamp((R-m)*S+.5,0.,1.);' +
    'float t=-b-sqrt(max(h,0.));vec2 w=e+d*t;f=atan(w.x,w.y);if(f<0.)f=0.;s=t*length(vec2(X,Z))/dot(vec2(X,Z),vec2(X,Z));u=sd>0.?F.w+f*R:F.z-f*R;f*=sd;}' +
    'vec2 k=vec2(u,q.y*s+L.y*.5),n=abs(k-L.xy*.5)-L.xy*.5+L.z;float r=length(max(n,0.))+min(max(n.x,n.y),0.)-L.z;' +
    'cov*=clamp(.5-r/max(fwidth(r),.0001),0.,1.);' +
    'if(cov<=0.)discard;vec2 a=up>.5?k.yx:k,W=up>.5?L.yx:L.xy;a/=W;' +
    'vec3 x=mix(c0,c2,gl(a,vec2(0.,1.),vec2(.9),.74));x=mix(x,c1,gl(a,vec2(.88,0.),vec2(.85,.95),.72));' +
    'float i=sin(f),j=abs(i);vec2 z=a*W;' +
    'vec2 uv=(z-ra.xy)/ra.zw;vec4 T=texture(A,uv);vec2 g=step(vec2(0.),uv)*step(uv,vec2(1.));T*=g.x*g.y*al;x=x*(1.-T.a)+T.rgb;' +
    'uv=(z-rt.xy)/rt.zw;T=texture(B,uv);g=step(vec2(0.),uv)*step(uv,vec2(1.));T*=g.x*g.y*to;x=x*(1.-T.a)+T.rgb;' +
    // the light comes from the upper left: a soft sheen on that side of a roll, and shade where the paper turns away
    'x=mix(x,K>.5?vec3(.02,.016,.047):vec3(.27,.18,.5),K>.5?.7*pow(j,1.6):(i<0.?.3:.23)*pow(j,2.4));' +
    'x+=(K>.5?.07:.16)*exp(-pow((f+.5)/.26,2.))*smoothstep(0.,.25,j);' +
    'x+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;' +
    'if(up>.5)cov*=smoothstep(M.x,M.y,p.y)*(1.-smoothstep(M.z,M.w,p.y));O=vec4(clamp(x,0.,1.),1.)*cov;}';
  function boot() {
    TX = {};
    un = {};
    gl = gl || cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return false;
    pg = gl.createProgram();
    [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ].forEach(function (s) {
      var e = gl.createShader(s[0]);
      gl.shaderSource(e, s[1]);
      gl.compileShader(e);
      gl.attachShader(pg, e);
      if (!gl.getShaderParameter(e, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn('unroll', gl.getShaderInfoLog(e));
    });
    gl.linkProgram(pg);
    return gl.isContextLost() || !!gl.getProgramParameter(pg, gl.LINK_STATUS);
  }
  function set(n, v) {
    var l = un[n];
    if (l === undefined) l = un[n] = gl.getUniformLocation(pg, n);
    if (l) v.length ? gl['uniform' + v.length + 'fv'](l, v) : gl.uniform1f(l, v);
  }
  function bind(k, t) {
    gl.activeTexture(gl.TEXTURE0 + k);
    gl.bindTexture(gl.TEXTURE_2D, t);
  }
  function upload(n, src) {
    var t = TX[n] || (TX[n] = { tex: gl.createTexture() });
    bind(2, t.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (!t.set) {
      t.set = true;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var a = gl.getExtension('EXT_texture_filter_anisotropic');
      if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    return t;
  }
  function pic(f) {
    var i = IM[f];
    if (!i) {
      i = IM[f] = { img: new Image(), ok: false };
      i.img.onload = function () {
        (i.img.decode ? i.img.decode() : Promise.resolve())
          .catch(function () {})
          .then(function () {
            i.ok = true;
          });
      };
      // tried again a little later, a few times over
      i.img.onerror = function () {
        i.no = (i.no || 0) + 1;
        if (i.no < 5)
          setTimeout(function () {
            i.img.src = 'assets/img/' + f + '.webp';
          }, 700 * i.no);
      };
      i.img.src = 'assets/img/' + f + '.webp';
    }
    return i.ok ? i.img : null;
  }
  function sheet(b) {
    var c = document.createElement('canvas'),
      x = c.getContext('2d');
    c.width = Math.max(1, Math.round(b[2] * g.S));
    c.height = Math.max(1, Math.round(b[3] * g.S));
    x.scale(c.width / b[2], c.height / b[3]);
    x.translate(-b[0], -b[1]);
    return x;
  }

  /* ---------- what is printed on a sheet ---------- */
  var SERIF = '"Instrument Serif", ui-serif, Georgia, serif',
    SANS = 'Inter, system-ui, sans-serif',
    tc = document.createElement('canvas').getContext('2d'),
    typed = false; // the page's own type is here
  if (document.fonts)
    Promise.all(
      ['italic 40px "Instrument Serif"', '500 16px Inter', '600 16px Inter'].map(function (f) {
        return document.fonts.load(f);
      }),
    )
      .catch(function () {})
      .then(function () {
        typed = true;
      });
  else typed = true;
  function face(x, f, sp) {
    x.font = f;
    if ('letterSpacing' in x) x.letterSpacing = sp + 'px';
  }
  function wide(f, sp, t) {
    face(tc, f, sp);
    return tc.measureText(t).width;
  }
  function wrap(f, sp, t, max) {
    var out = [''];
    t.split(' ').forEach(function (w) {
      var l = out[out.length - 1],
        n = l ? l + ' ' + w : w;
      if (l && wide(f, sp, n) > max) out.push(w);
      else out[out.length - 1] = n;
    });
    return out;
  }
  function pill(x, X, Y, w, h) {
    x.beginPath();
    x.arc(X + h / 2, Y + h / 2, h / 2, Math.PI / 2, Math.PI * 1.5);
    x.arc(X + w - h / 2, Y + h / 2, h / 2, -Math.PI / 2, Math.PI / 2);
    x.fill();
  }
  // where the words go, from the foot of the sheet up
  function words(i) {
    var d = D[i],
      k = g.k,
      up = g.up,
      m = up ? 22 * k : 48 * k,
      max = up ? g.TH - m * 2 : g.LEN * 0.385,
      y = (up ? g.LEN : g.TH) - (up ? 24 : 46) * k,
      o = { x: m, tag: d.study };
    if (!up && g.TH > 250) {
      var h = Math.round(clamp(48 * k, 38, 72));
      o.go = { y: y - h, h: h, s: clamp(16 * k, 13.5, 24) };
      o.go.w = wide('600 ' + o.go.s + 'px ' + SANS, -0.02 * o.go.s, 'View project') + h * 0.92;
      y -= h + 28 * k;
    }
    if (g.TH > 300) {
      var s = up ? clamp(15.5 * k, 14, 23) : clamp(19 * k, 14.5, 30),
        f = '500 ' + s + 'px ' + SANS,
        lh = Math.round(s * 1.42);
      o.q = { f: f, sp: -0.02 * s, l: wrap(f, -0.02 * s, d.q, up ? max : Math.min(max, Math.max(350 * k, 250))), lh: lh };
      o.q.y = y - o.q.l.length * lh;
      y = o.q.y - (up ? 12 : 20) * k;
    }
    var ns = Math.min(up ? 64 * k : 110 * k, (g.TH - m * 2) * 0.4),
      w = wide('italic 100px ' + SERIF, -4.5, d.n) / 100;
    ns = Math.min(ns, (up ? max * (o.tag ? 0.72 : 1) : max) / w);
    o.n = { s: ns, w: w * ns, y: y - ns * 0.2 };
    if (o.tag) {
      var ts = clamp(13 * k, 11.5, 18);
      o.t = { s: ts, h: Math.round(ts * 2), w: wide('600 ' + ts + 'px ' + SANS, -0.01 * ts, 'Case study') + ts * 1.7 };
      if (up) (o.t.x = m + o.n.w + 12 * k), (o.t.y = o.n.y - ns * 0.36 - o.t.h * 0.5);
      else (o.t.x = m), (o.t.y = o.n.y - ns * 0.84 - o.t.h);
    }
    o.top = Math.min(o.t ? o.t.y : 1e9, o.n.y - ns * 0.95);
    return o;
  }
  var MAKE = {
    a: function (i) {
      var m = pic(WORK[D[i].k].f),
        b = g.art[i],
        r = g.ra[i];
      if (!m) return false;
      var x = sheet(r);
      x.imageSmoothingQuality = 'high';
      x.shadowColor = dark() ? 'rgba(0,0,0,.5)' : 'rgba(24,14,60,.26)';
      x.shadowBlur = 30 * g.k * g.S;
      x.shadowOffsetY = (g.up ? 13 : 24) * g.k * g.S;
      x.drawImage(m, b[0], b[1], b[2], b[3]);
      return x.canvas;
    },
    t: function (i) {
      if (!typed) return false;
      var o = g.say[i],
        x = sheet(g.rt),
        ink = dark() ? '#fff' : '#0b0a10',
        k = g.k;
      x.textBaseline = 'alphabetic';
      x.fillStyle = ink;
      face(x, 'italic ' + o.n.s + 'px ' + SERIF, -0.045 * o.n.s);
      x.fillText(D[i].n, o.x - o.n.s * 0.03, o.n.y);
      if (o.t) {
        x.globalAlpha = 0.09;
        pill(x, o.t.x, o.t.y, o.t.w, o.t.h);
        x.globalAlpha = 1;
        face(x, '600 ' + o.t.s + 'px ' + SANS, -0.01 * o.t.s);
        x.fillText('Case study', o.t.x + o.t.s * 0.85, o.t.y + o.t.h / 2 + o.t.s * 0.355);
      }
      if (o.q) {
        x.fillStyle = dark() ? 'rgba(255,255,255,.78)' : 'rgba(11,10,16,.72)';
        face(x, o.q.f, o.q.sp);
        o.q.l.forEach(function (l, j) {
          x.fillText(l, o.x, o.q.y + (j + 0.72) * o.q.lh);
        });
      }
      if (o.go) {
        x.fillStyle = ink;
        pill(x, o.x, o.go.y, o.go.w, o.go.h);
        x.fillStyle = dark() ? '#0c0b10' : '#fff';
        face(x, '600 ' + o.go.s + 'px ' + SANS, -0.02 * o.go.s);
        x.fillText('View project', o.x + o.go.h * 0.46, o.go.y + o.go.h / 2 + o.go.s * 0.355);
      }
      return x.canvas;
    },
  };
  // are these here? What isn't is made: now, if `must`, or else one of them, as there is time for it
  function have(names, must) {
    var all = true,
      did = false,
      st = g.id + dark();
    names.forEach(function (n) {
      var t = TX[n];
      if (t && t.st === st) return;
      if (did && !must) return void (all = false);
      var c = MAKE[n[0]](+n.slice(1));
      if (c) {
        upload(n, c).st = st;
        did = true;
      } else all = false;
    });
    return all;
  }

  /* ---------- the page, measured ---------- */
  function measure() {
    var V = E.V(),
      W = V.W,
      H = V.H,
      ph = V.phone,
      low = E.beside(),
      up = !V.low && (W < 760 || H > W * 1.04),
      top,
      k;
    g = { W: W, H: H, S: Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (W * H))), up: up, art: [], ra: [], say: [] };
    if (up) {
      top = V.top + (ph ? 48 : 0);
      k = Math.min((W - (ph ? 32 : 96)) / 358, ((low - top) * (ph ? 0.72 : 0.7)) / 430);
      g.TH = Math.round(Math.min(W - (ph ? 32 : 96), 358 * k * 1.18));
      g.LEN = Math.round(430 * k);
      g.cy = Math.round((top + low) / 2);
      g.fade = [top - 6, top + 44, low - 40, low + 6];
    } else {
      top = V.low ? V.top + 3 : V.top + 6;
      g.TH = Math.round(Math.min((low - top - (V.low ? 14 : 34)) * (V.low ? 1 : 0.97), W * 0.4306));
      g.LEN = Math.round(Math.min((g.TH * 960) / 620, W * 0.72));
      k = g.LEN / 960;
      g.cy = Math.round(top + (low - top) / 2 - (V.low ? 2 : 6 * k));
      g.fade = [0, 0, 0, 0];
    }
    g.LEN += (W - g.LEN) & 1; // so that an open sheet stands on whole pixels
    if (!up) g.TH += g.TH & 1;
    else g.TH += (W - g.TH) & 1;
    if (up) g.LEN += g.LEN & 1;
    g.k = k;
    g.R0 = (up ? 21 : 46) * k; // a roll at rest
    g.R1 = (up ? 46 : 104) * k; // and in the middle of opening
    g.gap = (up ? 12 : 30) * k;
    g.cc = up ? 0.4 : 0.73; // which part of the sheet a roll shows
    g.Z = (up ? 1300 : 2600) * k;
    g.rad = (up ? 28 : 32) * k;
    g.id = [W, H, g.S.toFixed(3), Math.round(low)].join() + '/';
    var BW = up ? g.TH : g.LEN,
      BH = up ? g.LEN : g.TH;
    g.box = [Math.round(W / 2 - BW / 2), Math.round(g.cy - BH / 2), BW, BH];
    var above = 1e9;
    D.slice(0, N).forEach(function (d, i) {
      g.say[i] = words(i);
      above = Math.min(above, g.say[i].top);
    });
    g.rt = [0, Math.max(0, Math.floor(above - 10)), up ? g.TH : Math.ceil(g.LEN * 0.47), 0];
    g.rt[3] = BH - g.rt[1];
    D.slice(0, N).forEach(function (d, i) {
      var o = WORK[d.k],
        a = up ? [18 * k, 16 * k, BW - 36 * k, above - 28 * k] : [BW * 0.455, 20 * k, BW * 0.545 - 44 * k, BH - 40 * k],
        w = o.b[2] - o.b[0],
        h = o.b[3] - o.b[1],
        z = Math.min(a[2] / w, a[3] / h),
        r = E.ratio(i) || o.w / o.h;
      var iw = o.w * z;
      g.art[i] = [a[0] + (a[2] - w * z) * (up ? 0.5 : 0.6) - o.b[0] * z, a[1] + (a[3] - h * z) * 0.5 - o.b[1] * z, iw, iw / r];
      // with room around it for its shadow, inside the sheet
      var b = g.art[i],
        m = 48 * k,
        x0 = Math.max(0, Math.floor(b[0] - m)),
        y0 = Math.max(0, Math.floor(b[1] - m));
      g.ra[i] = [x0, y0, Math.min(BW, Math.ceil(b[0] + b[2] + m)) - x0, Math.min(BH, Math.ceil(b[1] + b[3] + m * 1.4)) - y0];
    });
    line.style.cssText = 'top:' + (up ? V.top + (ph ? 50 : 6) : 40) + 'px;font-size:' + clamp(W * 0.05, 36, 74) + 'px';
    if (gl)
      Object.keys(TX).forEach(function (n) {
        gl.deleteTexture(TX[n].tex);
        delete TX[n];
      });
  }

  /* ---------- where every sheet is ----------
     p is the place in the row: whole when a sheet lies open. Each sheet is open as far as p is near it (a), which says what part of it is flat and how
     thick the rolls on either side are; then they stand in a row, and the row stands so that the open one is in the middle. */
  var loose = {}; // rolls that are pointed at open a little
  function row(p, intro) {
    var out = [],
      x = 0,
      a0 = Math.floor(p),
      n = Math.ceil(g.up ? g.H / 90 : 4) + 2,
      L = g.LEN;
    for (var q = a0 - n; q <= a0 + n + 1; q++) {
      var a = clamp(1 - Math.abs(q - p), 0, 1);
      a += (1 - a) * (loose[q] || 0) * 0.055;
      var o = { q: q, i: who(q), a: a, R: mix(g.R0, g.R1, Math.sin(Math.PI * a)) * (a > 0.5 ? mix(0.1, 1, (1 - a) * 2) : 1), f0: mix(g.cc * L, 0, a), f1: mix(g.cc * L, L, a) };
      o.to = ss(0.86, 1, a);
      if (intro < 1 && q === a0) {
        // coming in: the sheet unrolls to both sides from behind the work, which is already there
        var b = g.art[o.i],
          mid = g.up ? b[1] + b[3] / 2 : b[0] + b[2] / 2;
        o.f0 = mix(mid, 0, intro);
        o.f1 = mix(mid, L, intro);
        o.R = mix(g.R0 * 1.1, g.R1, Math.sin(Math.PI * intro)) * (intro > 0.5 ? mix(0.1, 1, (1 - intro) * 2) : 1);
        o.to = ss(0.86, 1, intro);
        o.pin = true;
      }
      o.lw = o.R * Math.sin(Math.min(Math.PI / 2, o.f0 / o.R));
      o.w = o.lw + o.f1 - o.f0 + o.R * Math.sin(Math.min(Math.PI / 2, (L - o.f1) / o.R));
      o.x = x;
      x += o.w + g.gap;
      out.push(o);
    }
    var A = out[n],
      B = out[n + 1],
      c = mix(A.x + A.w / 2, B.x + B.w / 2, p - a0);
    if (A.pin) c = A.x + A.lw - A.f0 + L / 2;
    out.forEach(function (o) {
      o.x -= c;
      if (intro < 1 && !o.pin) o.x += (o.q < a0 ? -1 : 1) * (1 - intro) * (g.up ? g.H * 0.35 : g.W * 0.3);
    });
    return out;
  }
  // which sheet is at this point of the page
  function at(x, y) {
    if (!g || y < g.box[1] - 4) if (!g || !g.up) return null;
    var u = g.up ? y - g.cy : x - g.W / 2,
      v = g.up ? x - g.W / 2 : y - g.cy;
    if (Math.abs(v) > g.TH / 2) return null;
    if (g.up && (y < g.fade[0] + 14 || y > g.fade[3] - 14)) return null;
    for (var k = 0; k < me.row.length; k++) {
      var o = me.row[k];
      if (u > o.x - g.gap / 2 && u < o.x + o.w + g.gap / 2) return o;
    }
    return null;
  }

  /* ---------- drawing ---------- */
  function draw(q, rows, art) {
    var w = Math.round(g.W * q),
      h = Math.round(g.H * q);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      cv.style.width = g.W + 'px';
      cv.style.height = g.H + 'px';
    }
    S = w / g.W;
    var dk = dark(),
      reach = (g.up ? g.H : g.W) / 2;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pg);
    gl.uniform1i(gl.getUniformLocation(pg, 'A'), 0);
    gl.uniform1i(gl.getUniformLocation(pg, 'B'), 1);
    set('V', [g.W, g.H]);
    set('C', [g.W / 2, g.cy]);
    set('S', S);
    set('K', dk ? 1 : 0);
    set('up', g.up ? 1 : 0);
    set('Z', g.Z);
    set('M', g.fade);
    var seen = rows.filter(function (o) {
      return o.x < reach + 6 && o.x + o.w > -reach - 6;
    });
    if (!g.up)
      seen.forEach(function (o) {
        var c = blend(WORK[D[o.i].k].c[0], dk ? '#000000' : '#4a4070', 0.46),
          rx = o.w * 0.5 + 16 * g.k,
          ry = 40 * g.k,
          cx = o.x + o.w / 2,
          cy = g.TH / 2 + 5 * g.k;
        set('sh', dk ? 0.6 : 0.34);
        set('c0', c);
        set('F', [cx, cy, rx, ry]);
        set('Q', [g.W / 2 + cx - rx * 1.5, g.cy + cy - ry * 1.5, rx * 3, ry * 3]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
    set('sh', 0);
    seen.forEach(function (o) {
      var c = wash(o.i),
        a = TX['a' + o.i],
        t = o.to > 0 && TX['t' + o.i],
        x0 = o.x + o.lw,
        x1 = x0 + o.f1 - o.f0,
        e = o.R * 0.08 + 3,
        b = [Math.floor(o.x - e), -g.TH / 2 - 1, Math.ceil(o.w + e * 2), g.TH + 2];
      set('c0', c[0]);
      set('c1', c[1]);
      set('c2', c[2]);
      set('F', [x0, x1, o.f0, o.f1]);
      set('L', [g.LEN, g.TH, g.rad, Math.max(o.R, 0.5)]);
      set('ra', g.ra[o.i]);
      set('rt', g.rt);
      set('al', a ? (o.pin ? ss(0.75, 0.97, art) : 1) : 0); // its shadow comes with it, under the picture that is there already
      set('to', t ? o.to : 0);
      bind(0, (a || t || blank()).tex);
      bind(1, (t || a || blank()).tex);
      set('Q', g.up ? [g.W / 2 + b[1], g.cy + b[0], b[3], b[2]] : [g.W / 2 + b[0], g.cy + b[1], b[2], b[3]]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
  }
  function blank() {
    if (!TX.none) {
      var c = document.createElement('canvas');
      c.width = c.height = 1;
      upload('none', c);
    }
    return TX.none;
  }

  /* ---------- travelling ----------
     By itself, by key or by press it goes from here to there in a set time, leaving at the speed it already has. A hand or a wheel pulls it along,
     and when they let go it goes on to the next place, or back. */
  var trip = { p: 0, v: 0, to: 0, way: null },
    me = null,
    last = '';
  function ride(to, ms) {
    trip.to = to;
    trip.way = { a: trip.p, v: clamp(trip.v, -6, 6), b: to, t: performance.now(), T: ms };
  }
  function step(t, dt) {
    var w = trip.way,
      was = trip.p;
    if (w) {
      var u = clamp((t - w.t) / w.T, 0, 1),
        d = w.b - w.a,
        v = (w.v * w.T) / 1000;
      // a curve with no jolt at either end, from the speed it had to standing still
      trip.p = w.a + v * u + (10 * d - 6 * v) * u * u * u + (-15 * d + 8 * v) * u * u * u * u + (6 * d - 3 * v) * u * u * u * u * u;
      trip.v = dt ? (trip.p - was) / dt : 0;
      if (u === 1) {
        trip.p = w.b;
        trip.v = 0;
        trip.way = null;
        return true;
      }
    } else if (trip.p !== trip.to) {
      var n = Math.max(1, Math.ceil(dt / 0.004)),
        h = dt / n,
        k = 30;
      while (n--) {
        trip.v += (k * k * (trip.to - trip.p) - 2 * k * trip.v) * h;
        trip.p += trip.v * h;
      }
    }
    return false;
  }
  // let go: on to the next place if it had set out for it, or was thrown there
  function settle(v, wheel) {
    var d = trip.to - me.from + clamp((v === undefined ? trip.v : v) * 0.18, -0.6, 0.6),
      n = Math.sign(d) * Math.floor(Math.abs(d) + (wheel ? 0.92 : 0.78));
    me.from += n;
    ride(me.from, clamp(520 + Math.abs(me.from - trip.p) * 330, 560, 1100));
  }
  addEventListener(
    'wheel',
    function (e) {
      if (!me || !me.lit || me.coming < 1 || e.ctrlKey || E.open() >= 0 || E.panel()) return;
      var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX,
        r = stage.getBoundingClientRect();
      if (!d || (d > 0 ? r.bottom > innerHeight + 2 : r.top < -2)) return; // the wheel belongs to the page until its end is on screen
      if (e.cancelable) e.preventDefault();
      if (e.deltaMode) d *= e.deltaMode === 1 ? 30 : 600;
      var t = performance.now();
      me.t = t;
      if (RM) return void (Math.abs(d) > 3 && t - (me.did || 0) > 500 && ((me.did = t), me.go(d > 0 ? 1 : -1)));
      if (!me.rolling) {
        me.from = Math.round(trip.p);
        trip.to = trip.p;
        trip.way = null;
      }
      me.rolling = t;
      trip.to = clamp(trip.to + clamp(d, -160, 160) / 620, trip.p - 1.2, trip.p + 1.2);
    },
    { passive: false },
  );

  var can,
    LAYOUT = {
      scene: 'unroll',
      solo: true,
      free: true,
      swipe: true,
      direct: true, // the sheet says what a project's panel would, so a press goes on to its own page
      from: 0,
      lit: false,
      at: 0,
      coming: 0, // how far the paper has unrolled on the way in
      row: [],
      still: function () {
        return trip.p === trip.to && !trip.way && this.coming >= 1;
      },
      put: function (i) {
        trip.p = trip.to = this.from = i;
        trip.v = 0;
        trip.way = null;
        this.held = null;
        this.rolling = 0;
        loose = {};
      },
      enter: function () {
        if (this.ok === undefined || !gl) this.ok = ready();
        me = this;
        this.lit = false;
        this.at = performance.now() + (RM ? 60 : 640);
        this.put(E.sel());
        last = '';
      },
      leave: function () {
        this.dark();
        me = null;
        line.classList.remove('on');
        ring.classList.remove('on');
      },
      // the work itself takes over, where it stands
      dark: function () {
        if (this.lit && this.still()) E.cards[E.sel()].s.o.v = 1;
        this.lit = false;
        cv.classList.remove('on');
      },
      geo: function () {
        if (me !== this) this.enter();
        measure();
        last = '';
        if (!this.ok) line.classList.add('on');
      },
      place: function () {
        var out = [],
          i,
          hid = this.lit && this.coming >= 1;
        for (i = 0; i < N; i++) {
          var b = g.art[i],
            is = i === E.sel(),
            t = E.T0({ x: g.box[0] + b[0] + b[2] / 2, y: g.box[1] + b[1] + b[3] / 2, w: b[2], h: b[3], fa: 0, no: 0, att: 0, rad: 20, z: is ? 9 : 1, o: !is ? 0 : hid || this.hush ? 0.012 : 1 });
          t.aw = b[2];
          t.jam = (hid || this.hush) && this.lit;
          out.push(t);
        }
        return out;
      },
      need: function (must) {
        var list = [],
          reach = (g.up ? g.H : g.W) / 2;
        (this.row.length ? this.row : row(trip.p, 1)).forEach(function (o) {
          if (o.x < reach + 60 && o.x + o.w > -reach - 60 && list.indexOf('a' + o.i) < 0) list.push('a' + o.i);
        });
        list.unshift('t' + who(trip.to));
        list.unshift('t' + who(trip.p));
        return have(list, must);
      },
      after: function () {
        var t = performance.now(),
          dt = clamp((t - (this.l || t)) / 1000, 0, 0.1);
        this.l = t;
        if (!this.ok) return this.plain(t);
        if (gl.isContextLost()) return;
        if (E.open() >= 0) {
          if (this.lit) this.dark();
          return;
        }
        if (!this.lit) {
          // once the work has come to rest where it is printed, and all there is to see is here
          this.row = row(trip.p, 1);
          if (!this.need() || E.piled() || t < this.at) return;
          this.lit = t;
          this.coming = RM || this.hush ? 1 : 0;
          last = '';
        }
        if (this.coming < 1) {
          var c = clamp((t - this.lit) / 1050, 0, 1);
          this.coming = c === 1 ? 1 : 1 - Math.pow(1 - c, 3.4) * (1 + 1.2 * c);
          this.t = t;
        }
        if (this.rolling && t - this.rolling > 130) {
          this.rolling = 0;
          settle(undefined, true);
        }
        if (this.held && !this.held.off) trip.to = this.held.p0 - (g.up ? E.P_y() - this.held.y : P.x - this.held.x) / g.per;
        var there = step(t, dt);
        if (there) this.arrive(t);
        if (!this.still()) this.t = t; // its rest begins when it has arrived
        if (E.busy(t) || this.held) this.t = Math.max(this.t, t - REST * 0.4);
        if (this.still() && !this.held && !this.rolling && !RM && t - this.t > REST && document.visibilityState !== 'hidden' && this.need()) {
          this.from = trip.p + 1;
          ride(this.from, MOVE);
        }
        // a roll that is pointed at loosens
        var h = P.on && !P.touch && !RM && this.still() && !E.away(t) && !E.panel() ? at(P.x, E.P_y()) : null,
          stir = false;
        if (h && h.a < 0.5 && loose[h.q] === undefined) loose[h.q] = 0;
        Object.keys(loose).forEach(function (q) {
          var to = h && h.q === +q && Math.abs(+q - trip.p) > 0.5 ? 1 : 0,
            v = loose[q] + (to - loose[q]) * (1 - Math.exp(-dt * 9));
          if (Math.abs(v - loose[q]) > 1e-5) stir = true;
          loose[q] = Math.abs(v - to) < 0.002 ? to : v;
          if (!to && loose[q] === 0) delete loose[q];
        });
        this.row = row(trip.p, this.coming);
        var i = who(trip.p),
          got = this.need();
        if (i !== E.sel()) E.sel(i);
        // drawn only when something has changed: all of it at rest, and less of it on the way where a device can't keep up
        var calm = this.still(),
          q = calm && !stir ? g.S : Math.min(g.S, Math.sqrt(6.5e6 / (g.W * g.H))) * slow,
          id = [trip.p.toFixed(5), this.coming < 1 ? this.coming.toFixed(4) : 'in', JSON.stringify(loose), q.toFixed(3), dark(), got].join();
        if (id !== last) {
          last = id;
          draw(q, this.row, this.coming);
          if (!calm && dt && dt < 0.049) this.keep(dt);
        }
        // while the paper comes in it is behind the work; then the sheet carries it
        var z = this.coming < 1 ? '3' : '';
        if (cv.style.zIndex !== z) cv.style.zIndex = z;
        if (!cv.classList.contains('on')) cv.classList.add('on');
        var f = E.kb() && calm && document.activeElement === E.cards[i].el;
        if (f !== ring.classList.contains('on')) {
          ring.classList.toggle('on', f);
          var b = g.box;
          ring.style.cssText = 'left:' + (b[0] - 5) + 'px;top:' + (b[1] - 5) + 'px;width:' + (b[2] + 10) + 'px;height:' + (b[3] + 10) + 'px;border-radius:' + (g.rad + 5) + 'px';
        }
      },
      // it takes most of a second of slow frames to be sure
      keep: function (dt) {
        this.ms = (this.ms || 15) + (dt * 1000 - (this.ms || 15)) * 0.05;
        this.fr = (this.fr || 0) + 1;
        if (this.ms > 23 && this.fr > 40 && slow > 0.5) {
          slow *= 0.8;
          this.fr = 0;
          this.ms = 15;
        }
      },
      arrive: function (t) {
        // the places start over now and then, so that the numbers stay small
        var i = who(trip.p);
        trip.p = trip.to = this.from = i;
        loose = {};
        this.t = t;
        this.hush = false;
        E.sel(i);
        if (E.kb()) this.focus(i);
        if (this.told) E.live(D[i].n + ' is in front. Press Return to open it.');
        this.told = false;
        this.row = row(i, 1);
        if (P.on && !P.touch && !E.kb()) E.setHov(E.hit()); // the page moved, not the pointer
      },
      go: function (n, ms) {
        var t = performance.now(),
          s = this;
        this.t = t;
        this.rolling = 0;
        E.setHov(-1, true);
        if (!this.ok) return this.turn(n, t);
        if (RM) {
          // nothing travels: the next one is simply there
          cv.classList.remove('on');
          this.hush = true;
          clearTimeout(this.rm);
          this.put(Math.round(trip.to) + n);
          this.lit = false;
          this.at = t + 190;
          this.rm = setTimeout(function () {
            if (me === s) s.arrive(performance.now());
          }, 240);
          return;
        }
        if (this.coming < 1) return;
        this.from = clamp(Math.round(trip.to) + n, Math.round(trip.p) - 3, Math.round(trip.p) + 3);
        ride(this.from, (ms || 950) + (Math.abs(this.from - trip.p) > 1.4 ? 260 : 0));
      },
      hit: function (x, y) {
        if (!this.ok) {
          var b = g.art[E.sel()];
          return x > g.box[0] + b[0] && x < g.box[0] + b[0] + b[2] && y > g.box[1] + b[1] && y < g.box[1] + b[1] + b[3] ? E.sel() : -1;
        }
        if (!this.lit || this.coming < 1 || this.held) return -1;
        var o = at(x, y);
        return o ? o.i : -1;
      },
      // what the pointer says there
      says: function () {
        var o = this.ok && this.lit && at(P.x, E.P_y());
        return !o ? '' : Math.abs(o.q - trip.to) < 0.5 ? 'Open' : D[o.i].n;
      },
      press: function (e) {
        return e.pointerType === 'touch' && !!this.lit;
      },
      grab: function () {
        if (!this.lit || this.coming < 1 || RM) return;
        this.t = performance.now();
        this.from = Math.round(trip.p);
        trip.way = null;
        trip.to = trip.p;
        // as far as the row travels from one place to the next
        g.per = Math.max(120, (g.LEN + 2 * g.R0) * 0.56);
        this.held = { x: P.x, y: E.P_y(), p0: trip.p, m: [[P.x, E.P_y(), this.t]] };
      },
      pull: function () {
        var h = this.held;
        if (!h) return;
        this.t = performance.now();
        h.m.push([P.x, E.P_y(), this.t]);
        while (h.m.length > 2 && this.t - h.m[0][2] > 90) h.m.shift();
      },
      drop: function () {
        var h = this.held;
        this.held = null;
        this.t = performance.now();
        if (!h) return;
        var a = h.m[0],
          d = this.t - a[2];
        // how fast the hand was going at the end
        settle(d > 8 && this.t - h.m[h.m.length - 1][2] < 60 ? (-(g.up ? E.P_y() - a[1] : P.x - a[0]) / g.per / d) * 1000 : 0);
      },
      tap: function () {
        if (!this.ok || !this.lit) return false;
        if (this.coming < 1) return true;
        var o = at(P.x, E.P_y());
        if (!o) return true;
        var n = o.q - Math.round(trip.to);
        if (!n) {
          if (this.still()) return false;
          return true; // it is on its way
        }
        this.go(n);
        return true;
      },
      keys: function (d) {
        this.told = true;
        this.go(d);
        if (this.lit && !RM) this.focus(who(trip.to)); // so that Return opens it, also on the way there
      },
      key: function (e) {
        var k = e.key,
          d = k === 'ArrowDown' || k === 'PageDown' ? 1 : k === 'ArrowUp' || k === 'PageUp' ? -1 : 0;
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
      dyed: function () {
        last = '';
      },
      // a project was open, or was chosen from somewhere else: its work is on the page
      picked: function () {
        this.lit = false;
        cv.classList.remove('on');
        this.at = performance.now() + (RM ? 60 : 620);
        this.put(E.sel());
        this.t = performance.now();
        this.hush = false;
      },
      // where nothing can be drawn, the projects take turns
      plain: function (t) {
        var i = E.sel();
        if (line.textContent !== D[i].n) line.textContent = D[i].n;
        if (E.busy(t)) this.t = t;
        if (!RM && t - (this.t || (this.t = t)) > REST * 2.2) this.turn(1, t);
      },
      turn: function (n, t) {
        this.t = t;
        E.sel(who(E.sel() + n));
        if (E.kb()) E.onto(E.sel());
      },
    };
  function ready() {
    if (can === undefined) {
      var ask = '';
      try {
        ask = (top === self ? location : parent.location).search;
      } catch (e) {}
      can = !/[?&]plain\b/.test(ask) && boot();
      cv.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
        if (me) me.dark();
      });
      cv.addEventListener('webglcontextrestored', function () {
        boot();
        last = '';
        if (me) me.at = performance.now() + 100;
      });
    }
    return can;
  }
  return { unroll: LAYOUT };
};
