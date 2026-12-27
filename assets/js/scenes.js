/* wesleyhaines.com: Reeds, one of Home's layouts, drawn on the graphics chip. One project fills the page, which is made of fine slats; stroke
   them and they turn over to another project, at random.
   home-views.js calls homeScenes(E) and adds what it answers to its layouts (LAY). The wheel, a drag, a swipe, the arrow keys or a press set
   out, and springs carry the slats to rest at a project. At rest they lie flat, and the page is a plain picture of itself. Without WebGL 2
   the projects take turns as plain pictures. */
window.homeScenes = function (E) {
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
  cv.className = 'scene';
  line.className = 'scene__line sf';
  ring.className = 'scene__ring';
  [cv, line, ring].forEach(function (e) {
    e.setAttribute('aria-hidden', 'true');
    stage.appendChild(e);
  });

  // the picture that each project has here, and its size
  var WORK = {
    etsy: { f: 'etsy-web-db1f06', w: 2200, h: 1287 },
    instagram: { f: 'instagram-card-593650', w: 2400, h: 1729 },
    duolingo: { f: 'duolingo-card-1a8abf', w: 1650, h: 1549 },
    spotify: { f: 'spotify-hero-2-3bd961', w: 1615, h: 1448 },
    nike: { f: 'nike-card-ea07a4', w: 1374, h: 1650 },
    capitalone: { f: 'capitalone-card-fe28b8', w: 1800, h: 1403 },
    google: { f: 'google-hero-2-12a764', w: 1887, h: 2135 },
    playstation: { f: 'playstation-card-10b65d', w: 1650, h: 1615 },
  };

  // those whose picture here is the one on their card, which can then simply turn into it
  var SAME = ['instagram', 'duolingo', 'nike', 'capitalone', 'playstation'];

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
  function rgb(h) {
    return [1, 3, 5].map(function (i) {
      return parseInt(h.slice(i, i + 2), 16) / 255;
    });
  }
  function tint(k) {
    return rgb(k === 'capitalone' && dark() ? '#5aa9dc' : E.BR[k]);
  }

  /* ---------- type ---------- */
  var FONT = '"Instrument Serif", ui-serif, Georgia, serif',
    tc = document.createElement('canvas').getContext('2d'),
    SP = -0.04,
    wide = {};
  // how far a text reaches, in ems
  function ems(t) {
    if (wide[t] == null) {
      tc.font = 'italic 200px ' + FONT;
      wide[t] = tc.measureText(t).width / 200 + SP * t.length;
    }
    return wide[t];
  }
  function type(x, t, X, Y, s) {
    x.font = 'italic ' + s + 'px ' + FONT;
    for (var i = 0; i < t.length; i++) x.fillText(t[i], X + ems(t.slice(0, i)) * s, Y);
  }
  // a project's color, as text
  function tone(i) {
    var e = dots.at(i);
    return getComputedStyle(e).getPropertyValue(D[i].k === 'instagram' ? '--i' : '--nm').trim() && getComputedStyle(e.firstChild.nextSibling).color;
  }
  function word(x, i, X, Y, s) {
    var k = D[i].k,
      v = D[i].v + '.';
    if (k === 'instagram') {
      var l = x.createLinearGradient(X, 0, X + ems(v) * s, 0);
      l.addColorStop(0, '#fd8d32');
      l.addColorStop(1, '#f5017c');
      x.fillStyle = l;
    } else x.fillStyle = k === 'capitalone' && dark() ? '#fff' : E.BR[k];
    type(x, v, X, Y, s);
  }

  /* ---------- the graphics chip ---------- */
  var gl = null,
    PG = {}, // programs
    TX = {}, // textures, by name
    IM = {}, // pictures on their way
    S = 1, // pixels drawn for each pixel of the page
    slow = 1, // less than 1 on a device that can't keep up
    g = null, // the page, measured
    FULL = 'void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1);}';
  var PAPER =
    'uniform vec2 V;uniform float S,K,pa;uniform vec4 y0,y1,y2,dt;uniform vec3 z0,z1,z2;uniform vec2 ym;' +
    'vec3 wash(vec3 k,vec2 p,vec4 r,vec3 c,float m){return mix(k,c,clamp(1.-length((p-r.xy-r.zw*.5)/(r.zw*.5)),0.,1.)*m);}' +
    // the page's own paper: its washes of color, and its dots
    'vec3 paper(vec2 p,float px){vec3 k=mix(vec3(.9647,.9608,.9765),vec3(.0471,.0431,.0627),K);float m=clamp((p.y-ym.x)/ym.y,0.,1.);' +
    'k=wash(k,p,y0,z0,m);k=wash(k,p,y1,z1,m);k=wash(k,p,y2,z2,m);' +
    'vec2 d=mod(p-dt.yz+dt.x*.5,dt.x)-dt.x*.5;float a=smoothstep(1.2+px*.6,1.2-px*.6,length(d))*min(1.,2.2/(px+1.2))*(1.-clamp((p.y/dt.w-.82)/.18,0.,1.));' +
    'return mix(k,mix(vec3(.11,.102,.157),vec3(1.),K),a*mix(.09,.1,K));}' +
    'vec4 over(vec4 k,vec4 a){return k*(1.-a.a)+a;}' +
    'float in01(vec2 u){vec2 s=step(vec2(0.),u)*step(u,vec2(1.));return s.x*s.y;}' +
    // the project's light: along the foot of the page, brighter toward its corners, and a little of it behind the work
    'float glow(vec2 p,vec4 b){float q=length((p-b.xy-b.zw*.5)/(b.zw*vec2(.95,.9))),y=p.y/V.y,l=length((p/V-vec2(.84,1.02))/vec2(.4,.32)),k=length((p/V-vec2(.08,1.04))/vec2(.4,.28));' +
    'float f=smoothstep(.6,1.04,y)*.26+(exp(-l*l*1.7)+exp(-k*k*1.7)*.8)*.34*smoothstep(.55,.8,y);return min(.62,f*mix(1.,.95,K)+exp(-q*q*3.)*mix(.05,.16,K));}';
  var FS = {
    reeds:
      PAPER +
      'uniform sampler2D pg0,pg1,fd;uniform vec4 b0,b1;uniform vec3 c0,c1,sl;out vec4 O;' +
      'vec4 side(sampler2D t,vec2 q,vec4 b,vec3 c,float o){vec4 k=vec4(o>0.?paper(q,1./S)*o:vec3(0.),o);k=over(k,vec4(c,1.)*glow(q,b));return over(k,texture(t,q/V));}' +
      'void main(){vec2 p=vec2(gl_FragCoord.x/S,V.y-gl_FragCoord.y/S);float w=sl.x,i=floor(p.x/w),cx=(i+.5)*w,s=texture(fd,vec2((i+.5)/sl.y,p.y/V.y)).r;' +
      'float cs=cos(s*3.14159265),sn=sin(s*3.14159265);bool f=s<.5;float n1=f?sn:-sn,as=abs(sn),l=(p.x-cx)/w,o=smoothstep(0.,.05,as),px=1./S;' +
      'float eg=abs(cs)*.5+.035*as,m=mix(1.,1.-smoothstep(eg-.84/w*px,eg+.84/w*px,abs(l)),smoothstep(.02,.16,as)),u=clamp(l/max(abs(cs),.05),-.5,.5);vec2 q=vec2(cx+u*w,p.y);' +
      'vec4 x=f?side(pg0,q,b0,c0,o):side(pg1,q,b1,c1,o);' +
      'if(as>.001){vec3 n=normalize(vec3(n1+u*.35*as,-.12*as,abs(cs)+.12)),L=normalize(vec3(-.55,-.35,.8));float d=dot(n,L)/L.z;vec3 t=mix(c0,c1,smoothstep(.2,.8,s)),k=x.rgb;' +
      'if(K>.5)k=k*mix(1.,clamp(d,.25,1.6),as)+t*as*(.16+.5*clamp(d,0.,1.3))*o;' +
      'else{k=mix(k,k*mix(vec3(.66,.64,.82),vec3(1.),clamp(d,0.,1.)),as);k=mix(k,mix(t,vec3(1.),.3+.45*clamp(d,0.,1.2))*o,as*.62);}' +
      'k+=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),60.)*as*mix(.6,.35,K)*o;' +
      'vec3 un=K>.5?mix(vec3(.02,.018,.04),c1*.35,.35):mix(vec3(.8,.8,.9),c1,.22)*(1.-.25*as*smoothstep(.5,0.,abs(l)-eg+.3));x=vec4(min(k,vec3(1.)),x.a);x=mix(vec4(un*o,o),x,m);}O=x;}',
  };
  /* Flutes: the glass that Reeds comes in through. Ribs rise across the page from the left, the layout that was on slides away behind them
     with Reeds after it, and they flatten into Reeds. Where no rib stands yet nothing is drawn, so the page itself shows. */
  FS.flutes =
    PAPER +
    'uniform sampler2D ta,tb;uniform vec4 b1;uniform vec3 c1;uniform float t,rb;out vec4 O;' +
    'void main(){vec2 p=vec2(gl_FragCoord.x/S,V.y-gl_FragCoord.y/S);float f=p.x/rb,q=fract(f)*2.-1.,u=p.x/V.x,y=p.y/V.y,wd=rb/V.x;' +
    'float r=t-min((floor(f)+.5)*wd,1.)*.16;if(r<=0.){O=vec4(0.);return;}' +
    'float a=smoothstep(0.,.14,r)*(1.-smoothstep(.6,.83,r)),e=clamp((t-.13)/.66,0.,1.),s=e<.5?4.*e*e*e:1.-pow(2.-2.*e,3.)*.5,m=s*(1.-s)*4.;' +
    'float k=a*wd*(.55+1.25*m)*q*(.35+.65*q*q),ca=a*(.05+.07*m),bl=a*(.0015+.004*m+.006*q*q),o=smoothstep(0.,.05,a);' +
    'vec3 C=vec3(0.),A=vec3(0.),n=vec3(0.);' +
    'for(int i=-3;i<4;i++){float j=float(i)/3.,X=u+k*(1.+ca*j)+bl*j+s;vec3 w=max(vec3(0.),1.-abs(j+vec3(.5,0.,-.5))*1.4);' +
    'vec4 x=vec4(c1,1.)*glow(vec2((X-1.)*V.x,p.y),b1);x=over(x,X<1.?texture(ta,vec2(X,y)):texture(tb,vec2(X-1.,y)));C+=x.rgb*w;A+=x.a*w;n+=w;}' +
    'C/=n;A/=n;float h=t<.5?o:1.;C*=h;A*=h;vec3 c=paper(vec2((u+k)*V.x,p.y),1./S)*(o-(t<.5?A:A*o))+C;float al=t<.5?o:o+A.g*(1.-o);' +
    'float hi=exp(-pow((q+.52)*7.,2.)),lo=exp(-pow((q-.62)*5.,2.)),ed=pow(abs(q),14.);' +
    'c+=a*hi*(.55+.45*sin(u*5.+y*1.6-t*7.))*mix(.34,.17,K);c*=(1.-a*lo*mix(.1,.2,K))*(1.-a*ed*mix(.1,.26,K));O=vec4(min(c,vec3(al)),al);}';
  function boot() {
    PG = {};
    TX = {};
    gl =
      gl ||
      cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    return !!gl;
  }
  function prog(n) {
    var p = PG[n];
    if (!p) {
      var o = gl.createProgram();
      [
        [gl.VERTEX_SHADER, '#version 300 es\nprecision highp float;precision highp int;' + FULL],
        [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;precision highp int;' + FS[n]],
      ].forEach(function (s) {
        var e = gl.createShader(s[0]);
        gl.shaderSource(e, s[1]);
        gl.compileShader(e);
        gl.attachShader(o, e);
        if (!gl.getShaderParameter(e, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(n, gl.getShaderInfoLog(e));
      });
      gl.linkProgram(o);
      p = PG[n] = { o: o, u: {} };
    }
    gl.useProgram(p.o);
    unit = 0;
    return (now.p = p);
  }
  var now = {},
    unit = 0;
  // a uniform, by what is given: a number, two to four of them, or a texture
  function set(n, v, m) {
    var p = now.p,
      l = p.u[n];
    if (l === undefined) l = p.u[n] = gl.getUniformLocation(p.o, n);
    if (!l) return;
    if (m) gl['uniformMatrix' + m + 'fv'](l, false, v);
    else if (v && v.tex) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, v.tex);
      gl.uniform1i(l, unit++);
    } else if (v.length) gl['uniform' + v.length + 'fv'](l, v);
    else gl.uniform1f(l, v);
  }
  // o: near (don't smooth between pixels), data and size (numbers instead of a picture), one (it is never seen smaller than it is)
  function upload(n, src, o) {
    o = o || {};
    var t = TX[n] || (TX[n] = { tex: gl.createTexture() });
    gl.activeTexture(gl.TEXTURE0 + 15);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !o.data);
    if (o.data) gl.texImage2D(gl.TEXTURE_2D, 0, o.two ? gl.RG16F : gl.R16F, o.w, o.h, 0, o.two ? gl.RG : gl.RED, gl.FLOAT, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (!o.one && !o.data) gl.generateMipmap(gl.TEXTURE_2D);
    if (!t.set) {
      t.set = true;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.one || o.data ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var a = !o.one && !o.data && gl.getExtension('EXT_texture_filter_anisotropic');
      if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    return t;
  }
  function pic(f, then) {
    var i = IM[f];
    if (!i) {
      i = IM[f] = { img: new Image(), ok: false };
      i.img.onload = function () {
        var d = i.img.decode ? i.img.decode() : Promise.resolve();
        d.catch(function () {}).then(function () {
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
  function sheet(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  /* How each texture is made: answers false while its picture is still on the way. What depends on the size of the page or on the theme says
     so in its stamp, and is made again when that has changed. */
  function stamp() {
    return g.id + dark();
  }
  var MAKE = {
    // a whole page, for the slats
    pg: function (n, i) {
      var m = pic(WORK[D[i].k].f);
      if (!m) return false;
      var c = sheet(g.W * g.S, g.H * g.S),
        x = c.getContext('2d'),
        b = g.box[i],
        l = g.lead;
      x.scale(g.S, g.S);
      // the line, small, over its last word, which is as large as the page allows; and the work stands in over the end of that
      x.fillStyle = dark() ? '#fff' : '#000';
      type(x, l.t, l.x, l.y, l.s);
      word(x, i, g.at[i].x, g.yb, g.at[i].s);
      if (g.two) {
        // the row under it has no room for names, so the name is here
        x.fillStyle = tone(i);
        type(x, D[i].n, g.m, g.cap, g.cs);
        x.textAlign = 'right';
        x.font = '400 ' + (g.W < 800 ? 16 : 20) + 'px Inter, system-ui, sans-serif';
        x.fillText(D[i].c, g.W - g.m, g.cap);
        x.textAlign = 'left';
      }
      x.imageSmoothingQuality = 'high';
      x.shadowColor = dark() ? 'rgba(0,0,0,.45)' : 'rgba(36,28,80,.2)';
      x.shadowBlur = 46 * g.S;
      x.shadowOffsetY = 30 * g.S;
      x.drawImage(m, b[0], b[1], b[2], b[3]);
      return upload(n, c, { one: true });
    },
  };
  // are these here? What isn't is made: now, if `must`, or else one of them, as there is time for it
  function have(names, must) {
    var all = true,
      did = false;
    names.forEach(function (n) {
      var t = TX[n],
        st = stamp();
      if (t && t.st === st) return;
      if (did && !must) return void (all = false);
      var r = MAKE[n.slice(0, 2)](n, +n.slice(2));
      if (r) {
        r.st = st;
        did = true;
      } else all = false;
    });
    return all;
  }
  function forget(keep) {
    Object.keys(TX).forEach(function (n) {
      if (n.slice(0, 2) !== 'pg' || keep.indexOf(n) >= 0) return;
      gl.deleteTexture(TX[n].tex);
      delete TX[n];
    });
  }

  /* ---------- the page as it stands, as a picture ----------
     Whatever layout is on, drawn as the browser shows it: its shapes, pictures and words, without the paper behind them. */
  function rgba(c) {
    var m = /^color\(srgb ([^)]+)\)/.exec(c);
    if (!m) return c;
    m = m[1].split(/[\s/]+/).map(Number);
    return 'rgba(' + m.slice(0, 3).map(function (v) { return Math.round(v * 255); }).join() + ',' + (m[3] === undefined ? 1 : m[3]) + ')';
  }
  function snap(q, reeds) {
    var c = sheet(g.W * q, g.H * q),
      x = c.getContext('2d'),
      off = stage.getBoundingClientRect().left,
      col = /rgba?\([^)]+\)|color\([^)]+\)/g,
      range = document.createRange(),
      z = function (e) {
        return +getComputedStyle(e).zIndex || 0;
      };
    x.scale(q, q);
    x.imageSmoothingQuality = 'high';
    if (reeds) x.drawImage(reeds === true ? cv : reeds, 0, 0, g.W, g.H); // its slats, or Tide's characters, which are not part of the page
    function box(r, rad) {
      x.beginPath();
      if (x.roundRect && rad) x.roundRect(r.left - off, r.top, r.width, r.height, Math.min(rad, r.width / 2, r.height / 2));
      else x.rect(r.left - off, r.top, r.width, r.height);
    }
    function words(n, s, r0) {
      var cl = s.webkitBackgroundClip === 'text' || s.backgroundClip === 'text' ? s.backgroundImage.match(col) : null,
        re = /\S+/g,
        m;
      x.font = s.fontStyle + ' ' + s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
      while ((m = re.exec(n.data))) {
        range.setStart(n, m.index);
        range.setEnd(n, m.index + m[0].length);
        var r = range.getBoundingClientRect(),
          me = x.measureText('x'),
          up = me.fontBoundingBoxAscent,
          k = r.height / (up + me.fontBoundingBoxDescent),
          sp = parseFloat(s.letterSpacing) || 0;
        if (!r.width || !(k > 0)) continue;
        x.save();
        x.translate(r.left - off, r.top);
        x.scale(k, k);
        x.fillStyle = rgba(s.color);
        if (cl) {
          var l = x.createLinearGradient((r0.left - r.left) / k, 0, (r0.right - r.left) / k, 0);
          cl.forEach(function (v, i) {
            l.addColorStop(i / Math.max(1, cl.length - 1), rgba(v));
          });
          x.fillStyle = l;
        }
        for (var i = 0; i < m[0].length; i++) x.fillText(m[0][i], x.measureText(m[0].slice(0, i)).width + sp * i, up);
        x.restore();
      }
    }
    function put(e, al) {
      var s = getComputedStyle(e),
        r = e.getBoundingClientRect();
      if (s.display === 'none' || s.visibility === 'hidden' || (al *= +s.opacity) < 0.02) return;
      if (r.width && (r.top > g.H || r.bottom < 0 || r.left - off > g.W || r.right - off < 0)) return;
      x.globalAlpha = al;
      var rad = Math.max(parseFloat(s.borderTopLeftRadius) || 0, parseFloat(s.borderBottomRightRadius) || 0),
        bg = rgba(s.backgroundColor),
        solid = !/^rgba.*,\s*0\)$|transparent/.test(bg);
      if (/%$/.test(s.borderTopLeftRadius)) rad = r.height / 2;
      if (r.width > 1 && s.boxShadow !== 'none') {
        // the shadows it casts, and the lines that are drawn as shadows
        s.boxShadow.split(/,(?![^(]*\))/).forEach(function (h) {
          var v = (h.replace(col, '').match(/-?[\d.]+(?=px)/g) || []).map(Number),
            k = rgba((h.match(col) || ['transparent'])[0]);
          if (!v[2] && v[3] && !v[0] && !v[1]) {
            var d = (/inset/.test(h) ? -v[3] : v[3]) / 2;
            box({ left: r.left - d, top: r.top - d, width: r.width + 2 * d, height: r.height + 2 * d }, rad + d);
            x.strokeStyle = k;
            x.lineWidth = v[3];
            x.stroke();
          } else if (!/inset/.test(h) && v[2]) {
            // only the shadow: the shape itself is drawn off the sheet
            x.save();
            x.shadowColor = k;
            x.shadowBlur = v[2] * q;
            x.shadowOffsetX = (v[0] + 4000) * q;
            x.shadowOffsetY = v[1] * q;
            box({ left: r.left - 4000 - v[3], top: r.top - v[3], width: Math.max(0, r.width + 2 * v[3]), height: Math.max(0, r.height + 2 * v[3]) }, rad);
            x.fillStyle = '#000';
            x.fill();
            x.restore();
          }
        });
      }
      if (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) && e.classList.contains('pickd')) {
        box(r, rad);
        x.strokeStyle = rgba(s.outlineColor);
        x.lineWidth = parseFloat(s.outlineWidth);
        x.stroke();
      }
      var line = getComputedStyle(e, '::before');
      if (line.borderTopStyle === 'dashed' && line.content !== 'none') {
        var lw = parseFloat(line.borderTopWidth);
        x.globalAlpha = al * line.opacity;
        box({ left: r.left + lw / 2, top: r.top + lw / 2, width: r.width - lw, height: r.height - lw }, parseFloat(line.borderTopLeftRadius));
        x.strokeStyle = rgba(line.borderTopColor);
        x.lineWidth = lw;
        x.setLineDash([lw * 2, lw * 2]);
        x.stroke();
        x.setLineDash([]);
        x.globalAlpha = al;
      }
      if (e.classList.contains('glass')) {
        box(r, r.height / 2);
        x.fillStyle = dark() ? 'rgba(255,255,255,.12)' : 'rgba(226,226,230,.9)';
        x.fill();
      } else if (solid) {
        box(r, rad);
        x.fillStyle = bg;
        x.fill();
      }
      if (e.tagName === 'IMG') {
        if (e.complete && e.naturalWidth) {
          var f = (s.objectFit === 'cover' ? Math.max : Math.min)(r.width / e.naturalWidth, r.height / e.naturalHeight),
            w = s.objectFit === 'fill' ? r.width : e.naturalWidth * f,
            h = s.objectFit === 'fill' ? r.height : e.naturalHeight * f;
          x.save();
          if (s.objectFit === 'cover') {
            box(r, rad);
            x.clip();
          }
          x.drawImage(e, r.left - off + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h);
          x.restore();
        }
        return;
      }
      if (e.tagName === 'svg') {
        var vb = e.viewBox.baseVal;
        [].forEach.call(e.querySelectorAll('path'), function (d) {
          var y = getComputedStyle(d),
            m = d.getScreenCTM();
          if (!m || !window.Path2D || !vb) return;
          x.save();
          x.transform(m.a, m.b, m.c, m.d, m.e - off, m.f);
          var way = new Path2D(d.getAttribute('d'));
          if (y.fill !== 'none') {
            x.fillStyle = rgba(y.fill);
            x.fill(way);
          }
          if (y.stroke !== 'none') {
            x.strokeStyle = rgba(y.stroke);
            x.lineWidth = parseFloat(y.strokeWidth);
            x.lineCap = y.strokeLinecap;
            x.lineJoin = y.strokeLinejoin;
            x.stroke(way);
          }
          x.restore();
        });
        return;
      }
      [].forEach.call(e.childNodes, function (n) {
        if (n.nodeType === 3 && n.data.trim()) {
          x.globalAlpha = al;
          words(n, s, r);
        } else if (n.nodeType === 1 && !n.classList.contains('sr')) put(n, al);
      });
    }
    [].slice
      .call(stage.children)
      .filter(function (e) {
        return !/^(row|foot|scene)/.test(e.getAttribute('class') || '');
      })
      .map(function (e, i) {
        return [z(e), i, e];
      })
      .sort(function (a, b) {
        return a[0] - b[0] || a[1] - b[1];
      })
      .forEach(function (e) {
        put(e[2], 1);
      });
    var tools = stage.parentNode.querySelector('.tools');
    if (tools) put(tools, 1);
    // the row, where there is one: the way it is, or on Reeds as it comes in
    var foot = reeds === true ? dots.el : stage.parentNode.querySelector('.dots.on');
    if (foot) put(foot, 1);
    return c;
  }

  /* ---------- the page, measured ---------- */
  function measure() {
    var V = E.V(),
      W = V.W,
      H = V.H,
      ph = V.phone,
      foot = E.beside(true),
      two = !V.low && (W < 800 || H > W * 1.04),
      s = two ? Math.min(W * 0.18, H * 0.083, 110) : clamp(W * 0.0375, 38, 88),
      ly = two ? V.top + (ph ? 50 : 6) + s * 0.92 : Math.max(20, 58 - s * 0.62) + s * 0.92,
      q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (W * H)));
    var rail = dots.lay(V, foot);
    foot = rail[2];
    var was = g && g.id;
    g = { W: W, H: H, S: q, two: two, box: [] };
    g.id = [W, H, q.toFixed(3), Math.round(foot)].join() + '/';
    /* The line is small, at the top, and its last word is as large as the page allows, whichever word it is: the work stands beside it and in
       over its end, or under it where the page is tall. Under them all eight words stand in a row. */
    var m = V.m,
      y0 = ph ? V.top + 58 : V.top + 2,
      ls = two ? Math.min(W * 0.121, H * 0.068) : clamp(H * 0.086, V.low ? 30 : 44, W * 0.062),
      rt = rail[0],
      cs = ph ? clamp(H * 0.044, 30, 40) : clamp(H * 0.05, 34, 64),
      yl = y0 + ls * 1.06,
      end = two ? rt - cs * 1.24 - (ph ? 10 : 18) : rt, // the foot of the work
      gap = clamp(H * 0.012, 6, 18),
      room = end - yl - gap,
      top = two ? 0 : y0 + ls * 0.3,
      most = two ? room * (ph ? 0.44 : 0.46) : (room - 12) / 0.99,
      tall = end - top - (two ? 0 : 26);
    g.m = m;
    g.lead = { t: 'I design how people', s: ls, x: m - ls * 0.03, y: y0 + ls * 0.84 };
    g.cs = cs;
    g.cap = end + cs * 0.96;
    g.at = D.slice(0, N).map(function (d, i) {
      var o = WORK[d.k],
        t = d.v + '.',
        wd = ems(t),
        a = o.w / o.h,
        lap = i === 3 ? -0.02 : 0.22, // how far the work may stand in over the end of the word; Spotify's low corner would cover the period
        aw = two ? 0 : Math.min(W * 0.43, tall * 0.94 * a, tall * 1.25);
      tc.font = 'italic 200px ' + FONT;
      return { s: two ? Math.min(most, (W - 2 * m) / wd) : Math.min(most, (W - 2 * m - aw) / (wd - lap)), w: wd, lap: lap, aw: aw, ink: tc.measureText(t[0]).actualBoundingBoxLeft / 200 };
    });
    var fm = Math.max.apply(
      null,
      g.at.map(function (a) {
        return a.s;
      }),
    );
    g.yb = yl + gap + fm * 0.75;
    g.at.forEach(function (a, i) {
      var o = WORK[D[i].k],
        w = a.aw,
        h,
        cx,
        cy;
      a.x = m + Math.max(-0.02, a.ink) * a.s; // the tail of a p stays on the page
      if (two) {
        var t0 = g.yb + fm * (ph ? 0.04 : 0.02),
          t1 = end - (ph ? 8 : 16) - t0;
        w = Math.min(W * 0.94, (t1 * 1.02 * o.w) / o.h);
        h = (w * o.h) / o.w;
        cx = W / 2;
        cy = t0 + t1 / 2;
      } else {
        h = (w * o.h) / o.w;
        cx = W - m - w / 2 - Math.max(0, W - 2 * m - w - (a.w - a.lap) * a.s) * 0.22;
        cy = Math.min(rt - 34 - h / 2, top + (rt - top) * 0.52);
        if (V.low) {
          // a phone on its side: the work has all the height there is, beside the buttons
          w = Math.min(W * 0.36, ((rt - 26) * o.w) / o.h);
          h = (w * o.h) / o.w;
          cx = W - m - 136 - w / 2;
          cy = 14 + (rt - 26) / 2;
        }
      }
      g.box[i] = [cx - w / 2, cy - h / 2, w, h];
    });
    // the sky's three washes of color drift, so they are looked up while the page is being drawn
    skies = stage.parentNode.querySelectorAll('.sky, .sky i');
    line.style.cssText = 'top:' + (ly - s * 0.92) + 'px;font-size:' + s + 'px';
    if (gl && g.id !== was) forget([]);
  }
  var skies = [];

  /* ---------- drawing ---------- */
  function size(q) {
    var w = Math.round(g.W * q),
      h = Math.round(g.H * q);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      cv.style.width = g.W + 'px';
      cv.style.height = g.H + 'px';
    }
    S = w / g.W;
    gl.viewport(0, 0, w, h);
  }
  function paperIn(pa) {
    var r0 = stage.getBoundingClientRect(),
      o = function (e) {
        var r = e.getBoundingClientRect();
        return [r.left - r0.left, r.top - r0.top, r.width || 1, r.height || 1];
      },
      dk = dark(),
      m = o(skies[0]);
    set('V', [g.W, g.H]);
    set('S', S);
    set('K', dk ? 1 : 0);
    set('pa', pa);
    set('ym', [m[1], m[3] * 0.85]);
    [
      ['#d9daff', '#0c0f52'],
      ['#efe6ff', '#170a38'],
      ['#ffd6ec', '#3a0a40'],
    ].forEach(function (c, i) {
      set('y' + i, o(skies[i + 1]));
      set('z' + i, rgb(c[dk ? 1 : 0]));
    });
    var W = g.W,
      ph = W < 800,
      wd = W >= 1000 || (W >= 760 && W > E.V().vh * 1.12); // as in paper.js
    set('dt', [ph ? 28 : 32, ph ? 16 : wd ? Math.round(clamp(W * 0.018, 18, 34)) : 24, ph ? 76 : W > 1500 ? 94 : 82, g.H]);
  }
  function clear() {
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  function tri() {
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function T(n) {
    return TX[n];
  }


  /* Which project stands where: the pages have no order. All eight are dealt at random for a round, and a stroke brings the next of them
     whichever way it goes, so all come up before any comes back. The dots at the foot of the page are the round. */
  var deal = {}, // the project at each place
    row = [], // this round, and the one after it
    pos = 0, // how far into the round we are,
    base = 0, // and at which place
    want = -1; // a dot that was pressed: where in the round to go next
  // all eight in any order, these last
  function shuffled(not) {
    var a = D.slice(0, N).map(function (d, i) {
      return i;
    });
    for (var i = N - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)),
        t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a.filter(function (i) { return not.indexOf(i) < 0; }).concat(not.filter(function (i) { return a.indexOf(i) >= 0; }));
  }
  // the next round: the latest three wait a little before they come again
  function round() {
    row = row.concat(shuffled(row.slice(-3)));
  }
  function who(u) {
    u = Math.round(u);
    if (deal[u] === undefined) deal[u] = row[pos + Math.abs(u - base)];
    return deal[u];
  }
  // this one is on now, at place u
  function mark(i, u) {
    var k = pos + Math.abs(u - base);
    if (!row.length) {
      try {
        var was = JSON.parse(sessionStorage.getItem('homeReeds'));
        if (was && was.length === N && was.slice().sort().join() === shuffled([]).sort().join()) row = was;
      } catch (e) {}
      if (!row.length) row = [i].concat(shuffled([i]).slice(0, -1));
      round();
      k = row.indexOf(i);
    }
    if (row[k] !== i) k = row.indexOf(i);
    pos = k;
    base = u;
    if (pos >= N) {
      row = row.slice(N);
      pos -= N;
      round();
    }
    try {
      sessionStorage.setItem('homeReeds', JSON.stringify(row.slice(0, N)));
    } catch (e) {}
  }
  // it has come to rest at u: the places around it get what comes next. The page it came from may still be needed for drawing, so that one
  // changes when the picture of the next is here
  function redeal(u, from) {
    Object.keys(deal).forEach(function (k) {
      if (+k !== u && +k !== from) delete deal[k];
    });
    if (u === from) return true;
    F.next = row[pos + 1];
    if (deal[from] === F.next) return true;
    if (!have(['pg' + F.next])) return false;
    deal[from] = F.next;
    return true;
  }

  var dots = window.homeRow(E, 'reeds', function (i, key) {
    if (!me) return;
    if (key) me.told = true;
    var k = row.indexOf(i);
    want = k === pos && !(F && F.st) ? -1 : k;
  });
  // `on` is the place in the round that is on, or is coming; `p` how much of its time has gone by
  function showDots(on, p) {
    if (dots.show(row[on], p) && me) {
      me.on = row[on]; // and its question is asked
      E.ask();
    }
  }

  /* Reeds. Every slat is a row of points down the page that can twist, each on a spring and holding on to the ones above and below it.
     How far they have turned (0 is this page, 1 the next) goes to the graphics chip as it is, on every frame. */
  var F = null;
  var REEDS = {
    needs: function (u) {
      return ['pg' + who(u), 'pg' + who(u + 1)];
    },
    // the page before, too: a stroke can go either way
    extra: function (u) {
      return ['pg' + who(u - 1)];
    },
    begin: function () {
      var cw = g.two ? clamp(g.W / 26, 14, 26) : clamp(g.W / 60, 20, 34),
        cols = Math.ceil(g.W / cw) + 1,
        rows = Math.ceil(g.H / 12);
      if (!F || F.cols !== cols || F.rows !== rows) F = { cols: cols, rows: rows, x: new Float32Array(cols * rows), v: new Float32Array(cols * rows), d: new Float32Array(cols * rows), w: new Float32Array(cols * rows) };
      F.x.fill(0);
      F.v.fill(0);
      F.cw = cw;
      F.R = g.two ? 58 : clamp(g.W / 16, 70, 130);
      F.b = me.from;
      F.st = null;
    },
    shift: function (n) {
      F.b += n;
      for (var i = 0; i < F.x.length; i++) F.x[i] -= n;
    },
    // a stroke sets out: dir is 1 for the next page, -1 for the one before
    stroke: function (dir, how) {
      if (F.st) return false;
      var s = trip.p - F.b;
      if (Math.abs(s - Math.round(s)) > 0.01) return false;
      if (dir < 0 && s < 0.5) this.shift(-1);
      if (dir > 0 && s > 0.5) this.shift(1);
      F.d.fill(1e5);
      F.w.fill(0);
      F.st = how || {};
      F.st.dir = dir;
      return true;
    },
    // from one point to another, along the hand's way
    brush: function (x0, y0, x1, y1) {
      var dx = x1 - x0,
        dy = y1 - y0,
        l = dx * dx + dy * dy || 1,
        R = F.R,
        most = F.w;
      for (var j = 0, i = 0; j < F.rows; j++)
        for (var c = 0; c < F.cols; c++, i++) {
          var x = (c + 0.5) * F.cw,
            y = (j + 0.5) * 12,
            t = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1),
            d = Math.hypot(x - x0 - dx * t, y - y0 - dy * t);
          if (d < F.d[i]) {
            F.d[i] = d;
            var w = 1 - ss(R * 0.55, R * 1.5, d);
            if (w > most[i]) most[i] = w;
          }
        }
    },
    free: function (t) {
      // enough of it has been stroked: the rest follows, outward from there
      var st = F.st,
        a = 0;
      if (!st || st.rel) return;
      for (var i = 0; i < F.w.length; i++) a += F.w[i];
      if (st.sure || a / F.w.length > 0.035) st.rel = t;
      else F.st = null;
    },
    // a stroke that nobody makes: from the lower left to the upper right, or back
    path: function (d, u) {
      var e = u < 0.5 ? 2 * u * u * (1.5 - u) : 1 - 2 * (1 - u) * (1 - u) * (0.5 + u),
        x = mix(0.17, 0.86, e),
        y = mix(0.71, 0.37, e) - Math.sin(e * 6.283) * 0.16;
      return [(d > 0 ? x : 1 - x) * g.W, y * g.H];
    },
    tick: function (dt, t, on) {
      var st = F.st,
        s = trip.p - F.b,
        i,
        j,
        c,
        n = F.x.length,
        W = g.W;
      if (!st) {
        var low = 9,
          top = -9;
        for (i = 0; i < n; i++) {
          if (F.x[i] < low) low = F.x[i];
          if (F.x[i] > top) top = F.x[i];
        }
        // on to the page after that, once every slat has turned
        if (s > 1.0001) {
          if (low > 0.55) this.shift(1);
          else {
            trip.p = F.b + 1;
            trip.v = Math.min(trip.v, 0);
          }
        } else if (s < -0.0001) {
          if (top < 0.45) this.shift(-1);
          else {
            trip.p = F.b;
            trip.v = Math.max(trip.v, 0);
          }
        }
        s = trip.p - F.b;
        // at rest, with nothing left to see of the page it came from
        if (F.deal && ((s === 0 && top < 0.15) || (s === 1 && low > 0.85)) && redeal(trip.p, s ? F.b : F.b + 1)) F.deal = false;
      } else {
        if (st.auto) {
          var u = clamp((t - st.auto) / (g.two ? 900 : 1150), 0, 1),
            q = this.path(st.dir, u);
          if (st.at) this.brush(st.at[0], st.at[1], q[0], q[1]);
          st.at = q;
          if (u > 0.82 && !st.rel) st.rel = t;
        }
        if (st.rel) {
          var run = ((t - st.rel) / 1000) * (g.two ? 620 : Math.max(820, W * 0.62)) + F.R,
            all = true;
          for (i = 0; i < n; i++) {
            var w = clamp((run - F.d[i]) / 70, 0, 1);
            if (w > F.w[i]) F.w[i] = w;
            if (F.w[i] < 1) all = false;
          }
          if (all) {
            trip.p = trip.to = me.from = F.b + (st.dir > 0 ? 1 : 0);
            trip.v = 0;
            F.st = st = null;
            s = trip.p - F.b;
            me.arrive(t);
          }
        }
      }
      var front = s * 1.3,
        rest = s === 0 || s === 1,
        px = P.x,
        py = E.P_y(),
        lx = on && !st && rest,
        m = Math.max(1, Math.ceil(dt / 0.0085)),
        h = dt / m,
        live = false,
        R2 = F.R * F.R * 1.6;
      for (j = 0, i = 0; j < F.rows; j++)
        for (c = 0; c < F.cols; c++, i++) {
          var X = (c + 0.5) * F.cw,
            Y = (j + 0.5) * 12,
            to = rest ? s : ss(0, 0.16, front - ((X / W) * 0.84 + (Y / g.H) * 0.16));
          if (st) to = st.dir > 0 ? Math.max(to, F.w[i]) : Math.min(to, 1 - F.w[i]);
          if (lx) {
            var d = ((X - px) * (X - px) + (Y - py) * (Y - py)) / R2;
            if (d < 5) to += (s ? -1 : 1) * 0.075 * Math.exp(-d);
          }
          var x = F.x[i],
            v = F.v[i];
          for (var k = 0; k < m; k++) {
            var a = j ? F.x[i - F.cols] : x,
              b = j < F.rows - 1 ? F.x[i + F.cols] : x;
            v += ((to - x) * 44 + (a + b - 2 * x) * 60 - v * 7.8) * h;
            x += v * h;
          }
          if (Math.abs(x - to) < 0.0006 && Math.abs(v) < 0.004) {
            x = to;
            v = 0;
          } else live = true;
          F.x[i] = x;
          F.v[i] = v;
        }
      F.live = live || !!st;
      return F.live;
    },
    draw: function () {
      var a = who(F.b),
        b = who(F.b + 1);
      upload('fd', F.x, { data: true, w: F.cols, h: F.rows });
      clear();
      prog('reeds');
      paperIn(1);
      set('pg0', T('pg' + a));
      set('pg1', T('pg' + b));
      set('fd', T('fd'));
      set('b0', g.box[a]);
      set('b1', g.box[b]);
      set('c0', tint(D[a].k));
      set('c1', tint(D[b].k));
      set('sl', [F.cw, F.cols, F.rows]);
      tri();
    },
  };

  /* ---------- travelling ----------
     Where we are is one number: whole at a place to rest, and in between on the way. `to` is where we are going; a spring follows it, softly
     when it goes by itself, close behind a hand or a wheel. */
  var trip = { p: 0, to: 0, v: 0, k: 3 },
    me = null, // the layout that is on
    edge = { top: true, bot: true }, // whether the top and the foot of the page can be seen: the wheel belongs to the page until they can
    lastDraw = '';
  if (window.IntersectionObserver)
    ['top', 'bot'].forEach(function (k) {
      var i = document.createElement('i');
      i.className = 'scene__edge';
      i.style[k === 'top' ? 'top' : 'bottom'] = '1px';
      stage.appendChild(i);
      new IntersectionObserver(function (e) {
        edge[k] = e[e.length - 1].isIntersecting;
      }).observe(i);
    });
  addEventListener(
    'wheel',
    function (e) {
      if (!me || !me.lit || e.ctrlKey || E.open() >= 0 || E.panel() || (F && F.st)) return;
      var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!d || (d > 0 ? !edge.bot : !edge.top)) return;
      if (e.cancelable) e.preventDefault();
      if (e.deltaMode) d *= e.deltaMode === 1 ? 30 : 600;
      var t = performance.now();
      if (!me.rolling) me.from = Math.round(trip.to);
      me.rolling = t;
      me.t = t;
      if (RM) return void (Math.abs(d) > 3 && t - (me.did || 0) > 500 && ((me.did = t), me.go(d > 0 ? 1 : -1)));
      trip.to = clamp(trip.to + clamp(d, -160, 160) / 700, trip.p - 1.25, trip.p + 1.25);
      trip.k = 9;
    },
    { passive: false },
  );
  // a hand or a wheel has let go: on to the next place, if it had set out for it, or back
  function settle() {
    var d = trip.to - me.from,
      n = Math.floor(Math.abs(d)),
      f = Math.abs(d) - n;
    if (f > (n ? 0.35 : 0.04)) n++;
    trip.to = me.from = me.from + (d < 0 ? -n : n);
    trip.k = me.pace;
  }

  /* Flutes (see FS.flutes). For the first part the layout that was on is still there, under what has been drawn; once the ribs stand all across
     the page, `land` puts Reeds there instead. */
  var pour = null,
    GLASS = { len: 2100, at: 0.18 };
  function pourOn(ts) {
    if (!pour) return;
    var s = pour;
    var d = ts - (s.l || ts);
    s.n++;
    s.t += Math.min(d, s.n < 5 ? 34 : 120); // the first frames may be late, and nothing should be missed for it
    s.l = ts;
    s.late = d > 24 ? s.late + 1 : 0;
    if (s.n > 4 && s.late > 2 && s.q > 0.3) {
      // this device can't keep up: fewer pixels, which the ribs hide
      s.q *= 0.7;
      s.late = 0;
    }
    s.p = s.t / GLASS.len;
    if (s.p >= GLASS.at && s.land) {
      var f = s.land;
      s.land = null;
      f();
      if (pour !== s) return;
    }
    if (gl.isContextLost() || s.id !== g.id || s.dk !== dark() || s.p >= 1) return pourOff();
    size(Math.min(g.S, Math.sqrt(5.2e6 / (g.W * g.H))) * slow * (s.p > 0.8 ? Math.max(s.q, 0.5) : s.q));
    clear();
    prog('flutes');
    paperIn(1);
    set('ta', T('was'));
    set('tb', T('pg' + s.i));
    set('b1', g.box[s.i]);
    set('c1', tint(D[s.i].k));
    set('t', s.p);
    set('rb', s.rb);
    tri();
    requestAnimationFrame(pourOn);
  }
  // it is over, or something else begins
  function pourOff() {
    var s = pour;
    if (!s) return;
    pour = null;
    document.body.classList.remove('is-glass');
    if (TX.was) {
      gl.deleteTexture(TX.was.tex);
      delete TX.was;
    }
    if (s.land) {
      cv.classList.remove('on');
      if (s.p > 0.02) s.land();
    }
    if (me) {
      me.at = 0;
      me.t = performance.now();
      lastDraw = '';
    }
  }

  function scene(o) {
    return {
      // Ready before anyone asks for it, so that nothing has to be fetched or made while it moves
      q: true, // the project's question comes up beside the menu
      on: -1,
      warm: function () {
        if (this.ok === undefined) this.ok = boot2();
        if (!this.ok || gl.isContextLost()) return;
        SAME.forEach(function (k) {
          pic(WORK[k].f);
        });
        prog('flutes');
        prog('reeds');
      },
      // from the layout that is on into this one, through the glass. Answers false where that can't be drawn: then the work comes in as cards
      pour: function (land, sheet) {
        if (pour) return true;
        if (!this.ok || !gl || gl.isContextLost()) return false;
        var i = shuffled([E.sel()]).filter(function (i) {
          return SAME.indexOf(D[i].k) >= 0 && pic(WORK[D[i].k].f);
        })[0];
        if (i === undefined) return false;
        measure();
        try {
          if (!have(['pg' + i], true)) return false;
          upload('was', snap(Math.min(g.S, Math.sqrt(5.2e6 / (g.W * g.H))), sheet), { one: true });
        } catch (e) {
          console.warn(e);
          return false;
        }
        pour = { t: 0, p: 0, n: 0, late: 0, q: 1, i: i, land: land, id: g.id, dk: dark(), rb: 2 * (g.two ? clamp(g.W / 26, 14, 26) : clamp(g.W / 60, 20, 34)) };
        document.body.classList.add('is-glass');
        cv.classList.add('on');
        requestAnimationFrame(pourOn);
        return true;
      },
      // the page as it stands, whichever layout is on, for Canvas's guides to sweep away. Nothing where it can't be drawn
      page: function (sheet) {
        if (pour) return null;
        try {
          var on = !sheet && me && me.lit && gl && !gl.isContextLost();
          if (!on) measure();
          else REEDS.draw(); // again, since the chip keeps no picture once it has been shown
          return snap(Math.min(g.S, Math.sqrt(5.2e6 / (g.W * g.H))), on || sheet);
        } catch (e) {
          console.warn(e);
          return null;
        }
      },
      // another layout was asked for before this one had landed
      stop: function () {
        if (!pour || !pour.land) return;
        pour.land = null;
        cv.classList.remove('on');
        pourOff();
      },
      scene: 'reeds',
      solo: true,
      free: true,
      swipe: true,
      pace: o.pace,
      from: 0,
      lit: false,
      at: 0,
      still: function () {
        return Math.abs(trip.p - Math.round(trip.p)) < 0.02 && Math.abs(trip.to - trip.p) < 0.02 && !(F && F.st);
      },
      put: function (i) {
        trip.p = trip.to = this.from = i;
        trip.v = 0;
        deal = {};
        deal[i] = i;
        want = -1;
        mark(i, i);
        showDots(pos, 0);
        if (g) REEDS.begin();
      },
      joins: { len: 740, by: 24 }, // how the work gets here from another layout (join, in home-views.js)
      came: 0,
      join: function (now) {
        this.came = now;
        this.bare = 0;
        this.at = now + 800;
      },
      enter: function (was) {
        if (pour) E.sel(pour.i);
        else if (was && SAME.indexOf(D[E.sel()].k) < 0) {
          E.sel(shuffled([]).filter(function (i) { return SAME.indexOf(D[i].k) >= 0; })[0]);
        }
        if (this.ok === undefined || !gl) this.ok = boot2();
        me = this;
        this.lit = false;
        this.shown = 0;
        this.aim = -1;
        this.at = performance.now() + (RM ? 60 : 900);
        this.put(E.sel());
        pic(WORK[D[E.sel()].k].f); // on its way while the cards are; it goes onto the canvas once they lie still
        this.quiet = 0;
        lastDraw = '';
      },
      leave: function () {
        this.on = -1;
        E.ask();
        if (pour) {
          pourOff();
          this.lit = true;
        }
        this.dark();
        dots.off();
        me = null;
        line.classList.remove('on');
        ring.classList.remove('on');
      },
      dark: function () {
        if (this.lit) E.cards[E.sel()].s.o.v = 1; // the picture itself takes over, where it stands
        this.lit = false;
        this.shown = 0;
        cv.classList.remove('on');
      },
      geo: function () {
        if (me !== this) this.enter();
        measure();
        lastDraw = '';
        REEDS.begin();
        if (!gl || !this.ok) line.classList.add('on');
      },
      place: function () {
        var out = [],
          i,
          now = performance.now(),
          hid = (this.lit && this.shown) || !!pour,
          age = this.came && !RM ? now - this.came : 9e9,
          f = E.sel(),
          deck = age < 1700 && E.open() < 0,
          gone = 1; // how far the ones behind have gone
        if (deck) {
          for (i = 0; i < N; i++) if (i !== f && E.cards[i].s) gone = Math.min(gone, 1 - E.cards[i].s.o.v);
          if (gone > 0.96 && age > 700) this.bare = this.bare || now;
        }
        for (i = 0; i < N; i++) {
          var b = g.box[i],
            r = E.ratio(i),
            w = Math.min(b[2], b[3] * r),
            is = i === E.sel() || (this.lit && i === this.aim),
            t = E.T0({ x: b[0] + b[2] / 2, y: b[1] + b[3] / 2, w: w, h: w / r, fa: 0, no: 0, att: 0, rad: 20, z: is ? 9 : 1, o: !is ? 0 : hid || this.hush ? 0.012 : 1 });
          t.aw = w;
          if (deck) {
            // The work closes in behind one picture. Once it is there the others are gone, and its own paper goes with them
            var B = g.box[f];
            if (!is) {
              t = E.T0({ x: B[0] + B[2] / 2, y: B[1] + B[3] / 2, w: B[2], h: B[3], r: (i % 2 ? 1 : -1) * 2.4, no: 0, att: 0, rad: 20, z: 1, whole: true, o: age < 640 ? 1 : 0 });
              t.aw = Math.min(B[2], B[3] * r);
              if (!E.cards[i].s || E.cards[i].s.o.v < 0.02) t.o = 0;
            } else t.whole = age < 800, t.fa = this.bare ? 1 - ss(0, 340, now - this.bare) : 1;
          }
          t.jam = (hid || this.hush) && (this.lit || !!pour);
          out.push(t);
        }
        return out;
      },
      need: function (u, must) {
        var d = REEDS;
        return have(d.needs(u), must);
      },
      after: function () {
        var t = performance.now(),
          gap = t - (this.l || t),
          dt = clamp(gap / 1000, 0, 0.1),
          open = E.open() >= 0,
          d = REEDS;
        this.l = t;
        // its time stands still while someone is at it, or while the page is out of sight
        if (E.busy(t) || dots.held()) this.t = Math.min(t, (this.t || t) + gap);
        else if (gap > 200) this.t += gap;
        dots.on(!open && (this.ok ? !!this.lit || this.hush : t > this.at));
        if (!this.ok) return this.plain(t);
        if (pour) {
          if (open) pourOff();
          else return void dots.on(pour.p > 0.74);
        }
        if (gl.isContextLost()) return;
        if (open) {
          if (this.lit) this.dark();
          return;
        }
        if (!this.lit) {
          // the first time: once the picture has come to rest where it is drawn
          if (E.piled()) return;
          var ready = this.need(this.from); // asked for before it is time, so that it is there when it is
          if (t < this.at || !ready) return;
          this.lit = t;
          this.t = t;
          lastDraw = '';
        }
        // the hand, the wheel, or nobody
        if (this.rolling && t - this.rolling > 130) {
          this.rolling = 0;
          settle();
        }
        if (trip.p !== trip.to) this.t = t; // its rest begins when it has arrived
        if (this.held) this.t = t;
        var u = Math.floor(trip.p + 1e-6),
          calm = this.still();
        if (want >= 0) this.seek(calm && !this.rolling && !this.held);
        else if (calm && !this.rolling && !this.held && !RM && t - this.t > o.wait && document.visibilityState !== 'hidden') this.go(1);
        // it waits for a picture rather than arrive at nothing
        var w = Math.floor(clamp(trip.to, trip.p - 0.999, trip.p + 0.999)),
          fine = calm && trip.to === trip.p ? this.need(u) : this.need(u, true) && this.need(Math.min(u, w), true) && this.need(trip.to > trip.p ? Math.ceil(trip.p) : u, true);
        if (fine && calm) have(d.extra(u));
        if (fine && calm && !this.rolling) have(d.needs(u + 1)) && have(d.needs(u - 1));
        if (calm) forget(['pg' + who(u), 'pg' + who(u + 1), 'pg' + who(u - 1), 'pg' + who(u + 2), 'pg' + (F && F.next), 'pg' + row[want]]);
        var was = trip.p;
        if (fine || (F && F.st)) {
          var n = Math.max(1, Math.ceil(dt / 0.006)),
            h = dt / n,
            k = trip.k;
          while (n--) {
            trip.v += (k * k * (trip.to - trip.p) - 2 * k * trip.v) * h;
            trip.p += trip.v * h;
          }
          if (Math.abs(trip.to - trip.p) < 0.0006 && Math.abs(trip.v) < 0.006 && !this.rolling && !this.held && trip.to === Math.round(trip.to)) {
            trip.p = trip.to;
            trip.v = 0;
            if (was !== trip.p) this.arrive(t);
          }
        }
        var on = P.on && !P.touch && !RM && !E.away(t) && !E.panel(),
          live = d.tick(dt, t, on),
          mv = trip.p !== trip.to || trip.v !== 0 || this.held || F.st;
        if (!this.need(Math.floor(trip.p), true) || !have(d.needs(F.b), true)) return;
        // who it is now
        var i = who(trip.p),
          st = F.st,
          to = st && (st.auto || st.rel) ? F.b + (st.dir > 0 ? 1 : 0) : Math.round(trip.p),
          is = pos + Math.abs(to - base);
        if (i !== E.sel()) E.sel(i);
        if (row[is] !== who(to)) is = row.indexOf(who(to));
        showDots(is, st || trip.p !== trip.to ? (to === base ? (this.p || 0) : 0) : (this.p = clamp((t - this.t) / o.wait, 0, 1)));
        // drawn only when something has changed: all of it at rest, and less of it on the way where a device can't keep up
        var q = mv || live ? Math.min(g.S, Math.sqrt(5.2e6 / (g.W * g.H))) * slow : g.S,
          id = [trip.p.toFixed(5), q.toFixed(3), dark(), live].join();
        if (id !== lastDraw || live || mv) {
          lastDraw = live ? '' : id;
          size(q);
          d.draw();
          if (mv && dt < 0.049) this.keep(dt);
        }
        if (!cv.classList.contains('on')) cv.classList.add('on');
        if (!this.shown && getComputedStyle(cv).opacity > 0.99) this.shown = t; // now the page hides the card under it
        var c = ring.classList.contains('on'),
          f = E.kb() && calm && document.activeElement === E.cards[i].el;
        if (f !== c) {
          ring.classList.toggle('on', f);
          var b = g.box[i];
          ring.style.cssText = 'left:' + (b[0] - 8) + 'px;top:' + (b[1] - 8) + 'px;width:' + (b[2] + 16) + 'px;height:' + (b[3] + 16) + 'px';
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
        this.t = t;
        this.hush = false;
        var i = who(trip.p);
        mark(i, Math.round(trip.p));
        F.deal = true;
        F.next = undefined;
        E.sel(i);
        if (E.kb()) this.focus(i);
        if (this.told) E.live(D[i].n + ' is in front. Press Return to open it.');
        this.told = false;
        this.aim = -1;
        if (P.on && !P.touch && !E.kb()) E.setHov(E.hit()); // the page moved, not the pointer
      },
      // to the project whose dot was pressed, once the slats lie still and its picture is here
      seek: function (calm) {
        var i = row[want],
          u = Math.round(trip.p),
          d = want < pos ? -1 : 1;
        if (!calm || F.deal || (gl && !have(['pg' + i], true))) return;
        if (want !== pos) {
          deal[u + d] = i;
          this.go(d);
        }
        want = -1;
      },
      go: function (n) {
        var t = performance.now();
        this.t = t;
        this.rolling = 0;
        E.setHov(-1, true);
        if (!this.ok) return this.turn(n, t);
        if (RM) {
          // nothing travels: the next one is simply there
          var s = this,
            to = Math.round(trip.to) + n;
          cv.classList.remove('on');
          this.hush = true;
          clearTimeout(this.rm);
          trip.to = trip.p = this.from = to;
          mark(who(to), to);
          redeal(to, to);
          REEDS.begin();
          this.lit = false;
          this.at = t + 190;
          this.rm = setTimeout(function () {
            if (me === s) s.arrive(performance.now());
          }, 240);
          return;
        }
        if (this.still() && REEDS.stroke(n, { auto: t, sure: true })) return;
        if (F.st) return;
        this.from = trip.to = clamp(Math.round(trip.to) + n, Math.round(trip.p) - 2, Math.round(trip.p) + 2);
        trip.k = this.pace;
      },
      hit: function (x, y) {
        if (!this.ok) return this.over(x, y) ? E.sel() : -1;
        if (!this.lit || !this.still()) return -1;
        return this.over(x, y) ? E.sel() : -1;
      },
      over: function (x, y) {
        var b = g.box[E.sel()];
        var a = g.at[E.sel()];
        return (x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) || (x > a.x && x < a.x + a.w * a.s && y > g.yb - a.s * 0.72 && y < g.yb + a.s * 0.2);
      },
      // what the pointer says there
      says: function () {
        return this.lit ? 'Open' : '';
      },
      press: function (e) {
        return e.pointerType === 'touch' && this.lit && edge.top && edge.bot;
      },
      grab: function () {
        if (!this.lit) return;
        var x = P.x,
          y = E.P_y();
        this.t = performance.now();
        this.held = { x: x, y: y, dir: false, x0: x, y0: y };
      },
      pull: function () {
        var h = this.held,
          x = P.x,
          y = E.P_y();
        if (!h) return;
        this.t = performance.now();
        if (!h.dir) {
          if (Math.hypot(x - h.x0, y - h.y0) < 10) return;
          var a = Math.abs(x - h.x0) > Math.abs(y - h.y0) ? x - h.x0 : y - h.y0;
          if (!REEDS.stroke(a < 0 ? 1 : -1)) return void (this.held = null);
          h.dir = true;
        }
        REEDS.brush(h.x, h.y, x, y);
        h.x = x;
        h.y = y;
      },
      drop: function () {
        var h = this.held;
        this.held = null;
        if (!h) return;
        this.t = performance.now();
        REEDS.free(this.t);
      },
      tap: function () {
        if (!this.ok || !this.lit) return false;
        if (this.still() && this.hit(P.x, E.P_y()) >= 0) return false;
        if (!RM && !this.still() && this.over(P.x, E.P_y())) {
          // on the work while it is still turning over: it opens as soon as it lies still
          var s = this,
            by = performance.now() + 2600;
          clearInterval(this.soon);
          this.soon = setInterval(function () {
            var on = me === s && E.open() < 0 && !E.panel() && !s.held && performance.now() < by;
            if (on && !(s.lit && s.still())) return;
            clearInterval(s.soon);
            if (on) E.enter(E.sel());
          }, 40);
          return true;
        }
        if (!RM && this.still() && REEDS.stroke(1, { sure: true })) {
          // from where it was pressed, outward
          REEDS.brush(P.x, E.P_y(), P.x + 1, E.P_y());
          REEDS.free(performance.now());
          this.t = performance.now();
          return true;
        }
        this.go(1);
        return true;
      },
      keys: function (d) {
        this.told = true;
        this.go(d);
        if (this.lit) this.focus(who(trip.to)); // so that Return opens it, also on the way there
      },
      key: function (e) {
        var k = e.key,
          d = k === 'ArrowDown' || k === 'PageDown' ? 1 : k === 'ArrowUp' || k === 'PageUp' ? -1 : 0;
        if (!d || E.panel() || e.metaKey || e.ctrlKey || e.altKey || (d > 0 ? !edge.bot : !edge.top)) return false;
        e.preventDefault();
        E.kb(true);
        this.keys(d);
        return true;
      },
      focus: function (i) {
        this.aim = i;
        E.onto(i);
        E.cards[i].s.o.v = 0.012;
      },
      again: function () {
        this.go(1);
      },
      dyed: function () {
        lastDraw = '';
      },
      // a project was open, or was chosen from somewhere else: its work is on the page
      picked: function () {
        this.lit = false;
        cv.classList.remove('on');
        this.at = performance.now() + (RM ? 60 : 820);
        this.put(E.sel());
        this.t = performance.now();
        this.hush = false;
      },
      // where nothing can be drawn, the projects take turns
      plain: function (t) {
        var i = E.sel();
        if (line.i !== i + '' + dark()) {
          line.i = i + '' + dark();
          line.innerHTML = 'I design how people <span class="verb c-' + D[i].k + '"><span>' + D[i].v + '.</span></span>';
        }
        if (want >= 0) {
          E.sel(row[want]);
          want = -1;
          mark(E.sel(), base);
          this.t = t;
        }
        showDots(pos, clamp((t - (this.t || t)) / o.wait, 0, 1));
        if (!RM && t - (this.t || (this.t = t)) > o.wait) this.turn(1, t);
      },
      turn: function (n, t) {
        this.t = t;
        E.sel(row[pos + 1]);
        mark(E.sel(), base + 1);
        if (E.kb()) E.onto(E.sel());
      },
    };
  }
  var can;
  function boot2() {
    if (can === undefined) {
      can = !/[?&]plain\b/.test(top === self ? location.search : (function () { try { return parent.location.search; } catch (e) { return ''; } })()) && boot();
      if (can) gl.getExtension('OES_texture_float_linear');
      cv.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
        if (me) me.dark();
      });
      cv.addEventListener('webglcontextrestored', function () {
        boot();
        lastDraw = '';
        if (me) me.at = performance.now() + 100;
      });
    }
    return can;
  }
  return { reeds: scene({ pace: 4, wait: 3800 }) };
};

/* The row of projects at the foot of Reeds and of Tide, the same in both: all eight words, each with its project, always in the sentence's order;
   which comes next is still a surprise. The line over the one that is on fills while its project stays. A press goes to that project: `pick` is
   called with it, with whether it was a key, and with the button. The layouts wait while someone points at the row (`held`). */
window.homeRow = function (E, name, pick) {
  'use strict';
  var el = document.createElement('div'),
    all = [],
    lit = -1,
    over = -1e4; // when the pointer last moved over them
  el.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'touch') over = performance.now();
  });
  el.addEventListener('pointerleave', function () {
    over = -1e4;
  });
  el.className = 'dots of-' + name;
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Choose a project');
  E.D.slice(0, E.N).forEach(function (d, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'c-' + d.k;
    b.setAttribute('aria-label', d.n);
    b.innerHTML = '<i><b></b></i><strong class="sf">' + d.v + '</strong><em>' + d.n + '</em>';
    b.addEventListener('click', function (e) {
      if (!el.classList.contains('on')) return;
      over = -1e4;
      pick(i, !e.detail, b);
    });
    el.appendChild(b);
    all.push({ el: b, bar: b.querySelector('b') });
  });
  E.stage.parentNode.insertBefore(el, E.stage.nextSibling);
  return {
    el: el,
    at: function (i) {
      return all[i].el;
    },
    held: function () {
      return performance.now() - over < 2500 || !!el.querySelector(':focus-visible');
    },
    on: function (is) {
      el.classList.toggle('on', is);
    },
    off: function () {
      el.classList.remove('on');
      lit = -1;
    },
    // project i is on, or is coming, and `p` of its time has gone by; says whether that is news
    show: function (i, p) {
      var news = lit !== i;
      all.forEach(function (o, k) {
        if (news) {
          o.el.classList.toggle('on', k === i);
          if (k === i) o.el.setAttribute('aria-current', 'true');
          else o.el.removeAttribute('aria-current');
        }
        if (k === i) o.bar.style.transform = 'translateX(' + ((E.RM ? 1 : p) * 100 - 100).toFixed(2) + '%)';
      });
      lit = i;
      return news;
    },
    // stands over the menu, whose top is at `foot`; answers with where its own top and its foot are
    lay: function (V, foot) {
      var W = V.W,
        ph = V.phone,
        m = V.m,
        bar = V.H - (ph ? 74 : 76),
        bare = (W - 2 * m) / E.N < 96, // no room for the projects' names
        large = W > 2100,
        h = bare ? 34 : large ? 82 : 66,
        y;
      // just over the menu, which is on the page around this one
      try {
        var r = parent.document.querySelector('.sitenav__menu').getBoundingClientRect();
        if (bar - r.top > 10 && bar - r.top < 60) foot -= bar - r.top; // a phone's own bar has pushed it up
      } catch (e) {}
      y = foot - (ph ? 12 : V.low ? 4 : 20) - h;
      el.className = el.className.replace(/ bare/g, '') + (bare ? ' bare' : '');
      el.style.cssText = 'left:' + m + 'px;width:' + (W - 2 * m) + 'px;top:' + y + 'px;height:' + h + 'px;--rs:' + (bare ? Math.min(20, Math.max(14, W * 0.043)) : large ? 34 : 26) + 'px;--rn:' + (large ? 20 : 16) + 'px';
      return [y, y + h, Math.round(foot)];
    },
  };
};
