/* wesleyhaines.com: four of Home's layouts, drawn on the graphics chip. In each of them one project fills the page and you travel to the next.
     Zoom     the next project is inside the screen of this one
     Inside   you go in through a letter of the word, and come out at the work
     Skyline  the interface lies flat, its pieces stand up, and you fly over them to the next one
     Reeds    the page is made of fine slats; stroke them and they turn over to the next one
   home-views.js calls homeScenes(E) and adds what it answers to its layouts (LAY). All four share one canvas and one way of travelling: the
   wheel, a drag, a swipe, the arrow keys or a press set out, and a spring carries it to rest at a project. At rest nothing is drawn, and
   the page's own paper shows through. Without WebGL 2 the projects take turns as plain pictures. */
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

  /* ---------- the work ----------
     f: the picture. q: the corners of the screen in it, from its top left, in the picture's own pixels. r: how round that screen is, as a
     share of its width. cut: what stands in front of the screen. */
  var WORK = {
    etsy: { f: 'etsy-web-db1f06', q: [[27, 113], [1034, 43], [1026, 855], [27, 823]], r: 0, w: 2200, h: 1287 },
    instagram: { f: 'instagram-card-593650', q: [[1805, 253], [2371, 409], [1714, 1706], [1176, 1505]], r: 0.1, w: 2400, h: 1729, cut: [[1380, 550], [1480, 560], [1560, 620], [1620, 680], [1658, 715], [1650, 750], [1630, 795], [1595, 835], [1570, 900], [1530, 970], [1538, 1025], [1530, 1055], [1480, 1055], [1380, 1020]] },
    duolingo: { f: 'duolingo-card-1a8abf', q: [[699, 7], [1230, 153], [627, 1041], [69, 861]], r: 0.1, w: 1650, h: 1549, cut: [[375, 330], [440, 325], [468, 350], [472, 385], [450, 415], [415, 420], [370, 395]] },
    spotify: { f: 'spotify-hero-2-3bd961', q: [[22, 42], [1604, 408], [1452, 966], [0, 630]], r: 0.002, w: 1615, h: 1448 },
    nike: { f: 'nike-card-ea07a4', q: [[592, 32], [1124, 50], [1012, 1238], [462, 1206]], r: 0.12, w: 1374, h: 1650 },
    capitalone: { f: 'capitalone-card-fe28b8', q: [[702, 134], [1740, 215], [1398, 1098], [364, 977]], r: 0.015, w: 1800, h: 1403, grow: 1.016 },
    google: { f: 'google-hero-2-12a764', q: [[179, 130], [735, 68], [612, 1448], [2, 1405]], r: 0.02, w: 1887, h: 2135 },
    playstation: {
      f: 'playstation-card-10b65d',
      q: [[36, 6], [1645, 346], [1645, 1432], [16, 1144]],
      r: 0.004,
      w: 1650,
      h: 1615,
      cut: [[745, 1300], [757, 1275], [772, 1258], [792, 1246], [813, 1240], [830, 1243], [872, 1252], [909, 1269], [930, 1273], [951, 1285], [965, 1304], [977, 1331], [980, 1420], [740, 1420]],
    },
  };
  /* Skyline: each interface seen from straight above (assets/img/flat-*.webp), and the pieces of it that stand up. bed: what is left where
     a piece was. side: the edge of a piece. */
  var DK = [0.227, 0.224, 0.27],
    LT = [0.8, 0.8, 0.86];
  var FLAT = {
    etsy: { w: 1400, h: 960, bed: [0.92, 0.91, 0.93], side: LT, b: [[344, 281, 700, 443], [713, 278, 1047, 443], [1057, 277, 1370, 441], [352, 545, 622, 910], [626, 545, 880, 910], [886, 545, 1130, 910], [1134, 545, 1368, 910], [342, 115, 664, 191], [10, 162, 288, 199]] },
    instagram: { w: 760, h: 1620, bed: [0.05, 0.05, 0.07], side: DK, b: [[48, 617, 710, 978], [30, 1410, 704, 1500], [396, 115, 477, 191], [60, 1024, 690, 1145], [60, 1185, 690, 1306]] },
    duolingo: { w: 760, h: 1620, bed: [0.1, 0.1, 0.27], side: DK, b: [[6, 1342, 678, 1445], [48, 835, 612, 992], [48, 1044, 618, 1201], [575, 129, 746, 175], [84, 62, 571, 521]] },
    spotify: { w: 1680, h: 840, bed: [0.045, 0.04, 0.06], side: DK, b: [[674, 514, 835, 643], [850, 514, 1010, 643], [1025, 514, 1188, 643], [1203, 514, 1368, 643], [1383, 514, 1548, 643], [670, 309, 1000, 419], [1015, 309, 1354, 419], [1366, 309, 1548, 419], [670, 117, 915, 166], [670, 170, 915, 219], [925, 117, 1174, 166], [925, 170, 1174, 219], [1188, 117, 1438, 166], [1188, 170, 1438, 219], [345, 794, 509, 818], [1383, 800, 1550, 824]] },
    nike: { w: 760, h: 1660, bed: [0.05, 0.05, 0.06], side: DK, b: [[28, 879, 698, 1581], [627, 736, 696, 807], [24, 207, 708, 268], [30, 89, 93, 151], [24, 344, 591, 495]] },
    capitalone: { w: 1400, h: 1000, bed: [0.89, 0.875, 0.91], side: LT, b: [[61, 549, 371, 779], [385, 549, 696, 780], [710, 549, 1020, 780], [1036, 551, 1345, 782], [371, 874, 1023, 943], [73, 52, 315, 131], [1135, 429, 1306, 490]] },
    google: { w: 760, h: 1560, bed: [0.56, 0.74, 0.84], side: LT, b: [[40, 1449, 372, 1531], [406, 1441, 738, 1524], [294, 742, 481, 935], [173, 344, 605, 565]] },
    playstation: { w: 1600, h: 862, bed: [0.045, 0.04, 0.06], side: DK, b: [[73, 646, 461, 862], [469, 650, 847, 862], [861, 650, 1239, 862], [76, 390, 134, 448]] },
  };
  var RISE = [170, 290, 120, 240, 200, 150, 260, 100]; // how high they stand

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
  function mod(a, n) {
    return ((a % n) + n) % n;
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
  // the 3 x 3 matrix that takes four points to four others
  function homo(p, q) {
    var A = [],
      b = [],
      n = 8,
      i,
      r,
      c,
      f,
      x = [];
    for (i = 0; i < 4; i++) {
      var X = p[i][0],
        Y = p[i][1],
        u = q[i][0],
        v = q[i][1];
      A.push([X, Y, 1, 0, 0, 0, -u * X, -u * Y], [0, 0, 0, X, Y, 1, -v * X, -v * Y]);
      b.push(u, v);
    }
    for (i = 0; i < n; i++) {
      var m = i;
      for (r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      f = A[i];
      A[i] = A[m];
      A[m] = f;
      f = b[i];
      b[i] = b[m];
      b[m] = f;
      for (r = i + 1; r < n; r++) {
        f = A[r][i] / A[i][i];
        for (c = i; c < n; c++) A[r][c] -= f * A[i][c];
        b[r] -= f * b[i];
      }
    }
    for (i = n - 1; i >= 0; i--) {
      f = b[i];
      for (c = i + 1; c < n; c++) f -= A[i][c] * x[c];
      x[i] = f / A[i][i];
    }
    return [x[0], x[3], x[6], x[1], x[4], x[7], x[2], x[5], 1]; // by column, as the graphics chip has it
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
  // "I design how people run." over the top of the page, on one line or two
  function sayLine(x, k) {
    var s = g.ls,
      two = g.two,
      v = k ? D[k - 1].v + '.' : '',
      a = 'I design how people',
      b = two ? 'people' : a,
      w = (ems(b + (v ? ' ' : '')) + (v ? ems(v) : 0)) * s,
      X = (g.W - w) / 2,
      Y = g.ly;
    x.fillStyle = dark() ? '#fff' : '#000';
    if (two) {
      type(x, 'I design how', (g.W - ems('I design how') * s) / 2, Y, s);
      Y += s * 0.94;
    }
    type(x, b, X, Y, s);
    if (v) word(x, k - 1, X + ems(b + ' ') * s, Y, s);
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
    jobs = [],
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
    'float glow(vec2 p,vec4 b){float q=length((p-b.xy-b.zw*.5)/(b.zw*vec2(.95,.9)));return exp(-q*q*2.4)*mix(.2,.34,K);}';
  var WORKS =
    // a project's page: paper (as much of it as is asked for), its color, its shadow, its line and itself
    'vec4 page(vec2 p,vec4 b,vec3 c,sampler2D a,sampler2D s,sampler2D t,float px,float hd,float o){vec4 k=vec4(o>0.?paper(p,px)*o:vec3(0.),o);' +
    'float gw=glow(p,b);k=over(k,vec4(c,1.)*gw);vec2 u=(p-b.xy)/b.zw,q=(p-b.xy-vec2(0,b.w*.045))/b.zw*.8+.1;' +
    'float sh=texture(s,q).a*in01(q)*mix(.34,.6,K);k=over(k,vec4(mix(c*.32,vec3(0),K),1.)*sh);' +
    'k=over(k,texture(t,p/V)*in01(p/V)*hd);return over(k,texture(a,u)*in01(u));}';
  var FS = {
    zoom:
      PAPER +
      WORKS +
      'uniform mat3 A,B1;uniform sampler2D a0,a1,s0,s1,t0,t1,m0;uniform vec4 b0,b1;uniform vec3 c0,c1,R1;uniform float g1,hh;out vec4 O;' +
      'vec2 H(mat3 m,vec2 p,out float w){vec3 q=m*vec3(p,1);w=q.z;return q.xy/q.z;}' +
      'float rr(vec2 p,vec3 R){vec2 q=abs(p-V*.5)-R.xy*.5+R.z;return length(max(q,0.))+min(max(q.x,q.y),0.)-R.z;}' +
      'void main(){vec2 v=vec2(gl_FragCoord.x/S,V.y-gl_FragCoord.y/S);float w0,w1;vec2 p0=H(A,v,w0),p1=H(B1,p0,w1),f0=fwidth(p0),f1=fwidth(p1);' +
      'vec4 k=page(p0,b0,c0,a0,s0,t0,max(f0.x,f0.y),hh,pa);' +
      'if(g1>0.){float e=max(f1.x,f1.y),m=(1.-smoothstep(-.7,.7,rr(p1,R1)/e))*step(0.,w1*w0)*g1*(1.-texture(m0,(p0-b0.xy)/b0.zw).a);k=mix(k,page(p1,b1,c1,a1,s1,t1,e,1.,1.),m);}O=k;}',
    inside:
      PAPER +
      WORKS +
      // X: the work behind the paper. The word is cut out of the paper, letter by letter. Y: the work that is on its way out, in front
      'uniform mat3 A;uniform sampler2D a0,a1,s0,s1,t0,t1,wd;uniform vec4 b0,b1,wb;uniform vec3 c0,c1,cg;uniform float tn,cut,z,ly,l0,l1,y1o,nb;uniform vec2 wp,wo;uniform vec3 L[8];uniform int nl;out vec4 O;' +
      'float cov(vec2 q){vec2 u=(q-wb.xy)/wb.zw;vec2 d=texture(wd,u).rg;float a=0.;' +
      // very close, its edge is drawn from more points, so that it runs smoothly
      'if(z>2.){vec2 e=1.7/vec2(textureSize(wd,0));d=d*.25+(texture(wd,u+vec2(e.x,0)).rg+texture(wd,u-vec2(e.x,0)).rg+texture(wd,u+vec2(0,e.y)).rg+texture(wd,u-vec2(0,e.y)).rg)*.125+(texture(wd,u+e).rg+texture(wd,u-e).rg+texture(wd,u+vec2(e.x,-e.y)).rg+texture(wd,u+vec2(-e.x,e.y)).rg)*.0625;}' +
      'if(nl==0)a=max(d.x,d.y);else{a=-9.;for(int i=0;i<nl;i++){vec2 r=q-vec2(0,L[i].z);if(r.x<L[i].x||r.x>L[i].y)continue;vec2 e=texture(wd,(r-wb.xy)/wb.zw).rg;a=max(a,(i&1)==0?e.x:e.y);}}' +
      'return a;}' +
      'void main(){vec2 v=vec2(gl_FragCoord.x/S,V.y-gl_FragCoord.y/S);vec3 h=A*vec3(v,1);vec2 p=h.xy/h.z,u=(p-b0.xy)/b0.zw,q=(p-b0.xy-vec2(0,b0.w*.045))/b0.zw*.8+.1;' +
      // around the work, once it is through the letter, is the page again
      'vec4 k=vec4(0.);float ow=mix(1.,pa,nb);k=vec4(ow>0.?paper(v,1./S)*ow:vec3(0.),ow);k=over(k,vec4(cg,1.)*glow(v,b0));' +
      'k=over(k,vec4(mix(c0*.32,vec3(0),K),1.)*texture(s0,q).a*in01(q)*mix(.34,.6,K));k=over(k,texture(a0,u)*in01(u));' +
      // through the letters it is all in the project's own color, light and shade included
      'if(tn>0.){vec3 r=k.rgb/max(k.a,.001);float y=dot(r,vec3(.3,.59,.11));vec3 d=K>.5?mix(c0*.62,mix(c0,vec3(1.),.62),y):mix(c0*.5,mix(c0,vec3(1.),.2),y);k.rgb=k.a*mix(r,mix(d,r*c0*1.25,.18),tn);}' +
      'if(cut>0.){float d=cov(wp+(v-wo)/z)*z,a=clamp(d*S+.5,0.,1.);vec4 f=vec4(paper(v,1./S)*pa,pa);f=over(f,vec4(cg,1.)*glow(v,b0));' +
      'f=over(f,vec4(c0,1.)*.75*K*clamp(1.2*min(z,2.)+.5-abs(d),0.,1.)*step(d,.5));k=mix(f,k,a);}' +
      'k=over(k,texture(t0,v/V)*l0);k=over(k,texture(t1,v/V)*l1);' +
      'if(y1o<9999.){vec2 w=v+vec2(0,y1o);u=(w-b1.xy)/b1.zw;q=(w-b1.xy-vec2(0,b1.w*.045))/b1.zw*.8+.1;k=over(k,vec4(mix(c1*.32,vec3(0),K),1.)*texture(s1,q).a*in01(q)*mix(.34,.6,K));k=over(k,texture(a1,u)*in01(u));}' +
      'O=k;}',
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
    // Skyline: rectangles that lie at some height. what: 0 the plate's shadow, 1 an edge, 2 the interface, 3 a piece of it
    slab:
      'uniform sampler2D a0;uniform vec4 r,uv;uniform vec3 col,bed;uniform float rad,what,soft,al,K;uniform vec4 B[18];uniform vec2 Bh[18];uniform int nb;uniform float me;in vec2 w;flat in float ly;out vec4 O;' +
      'float rd(vec2 p,vec4 b,float q){vec2 h=(b.zw-b.xy)*.5,d=abs(p-(b.xy+b.zw)*.5)-h+q;return length(max(d,0.))+min(max(d.x,d.y),0.)-q;}' +
      'void main(){float d=rd(w,r,rad);if(what<.5){O=vec4(col,1.)*(1.-smoothstep(-soft,soft,d))*al;return;}' +
      'float a=clamp(.5-d/max(fwidth(d),.0001),0.,1.)*al;vec2 u=(w-uv.xy)/uv.zw;vec3 c=col*mix(.62,1.,ly);vec3 t=texture(a0,u).rgb;if(a<=0.)discard;' +
      'if(what>1.5){c=t;if(what<2.5)for(int i=0;i<nb;i++){float o=min(Bh[i].x/14.,1.);if(o>0.){float e=rd(w,B[i],Bh[i].y);c=mix(c,bed,clamp(.5-e/max(fwidth(e),.0001),0.,1.)*o);}}' +
      // what stands higher keeps the light off
      'float s=1.;for(int i=0;i<nb;i++){float h=Bh[i].x-me;if(h>1.){float f=8.+h*.24;s*=1.-(1.-smoothstep(-f,f,rd(w-vec2(h*.5,-h*.22),B[i],Bh[i].y)))*mix(.5,.3,step(.5,bed.r))*exp(-h/900.);}}c*=s;c+=(1.-smoothstep(0.,2.2,-d))*.12;}' +
      'O=vec4(c,1.)*a;}',
    flat: 'uniform sampler2D t0;uniform vec4 b0;uniform vec3 c0;uniform vec2 V;uniform float S,K,l0,go;out vec4 O;void main(){vec2 v=vec2(gl_FragCoord.x/S,V.y-gl_FragCoord.y/S);if(go>.5){float q=length((v-b0.xy-b0.zw*.5)/b0.zw);O=vec4(c0,1.)*exp(-q*q*2.4)*mix(.2,.34,K)*l0;}else O=texture(t0,v/V)*l0;}',
  };
  var VS = {
    slab:
      'uniform mat4 M;uniform vec4 r;uniform float y,dy,pad,at,ring,ln;out vec2 w;flat out float ly;void main(){ly=ln<2.?1.:float(gl_InstanceID)/(ln-1.);vec2 lo=r.xy-pad,hi=r.zw+pad,c;' +
      'if(ring>0.){int i=gl_VertexID/2;int k=i&3;c=vec2(k==1||k==2,k>1);c=mix(lo,hi,c);if((gl_VertexID&1)==1)c=mix(c,(lo+hi)*.5,ring/((hi-lo)*.5));}' +
      'else c=mix(lo,hi,vec2(gl_VertexID&1,gl_VertexID>>1));w=c;gl_Position=M*vec4(c.x,y+dy*float(gl_InstanceID),c.y+at,1.);}',
  };
  function boot() {
    PG = {};
    TX = {};
    jobs = [];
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
        [gl.VERTEX_SHADER, '#version 300 es\nprecision highp float;precision highp int;' + (VS[n] || FULL)],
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
  function stamp(n) {
    var t = n.slice(0, 2);
    return t === 'ar' || t === 'sh' || t === 'cu' || t === 'fl' ? '' : t === 'sd' ? g.id : g.id + dark();
  }
  var MAKE = {
    ar: function (n, i) {
      var m = pic(WORK[D[i].k].f);
      if (m && D[i].k === 'spotify') {
        // the shadow in this picture runs out of it on the right: let it fade before that
        var c = sheet(m.naturalWidth, m.naturalHeight),
          x = c.getContext('2d'),
          l = x.createLinearGradient(1470, 0, 1605, 0);
        x.drawImage(m, 0, 0);
        x.globalCompositeOperation = 'destination-out';
        l.addColorStop(0, 'transparent');
        l.addColorStop(1, '#000');
        x.fillStyle = l;
        x.beginPath();
        [[1615, 424], [1462, 976], [1462, 1448], [1615, 1448]].forEach(function (p) {
          x.lineTo(p[0], p[1]);
        });
        x.fill();
        return upload(n, c);
      }
      return m && upload(n, m);
    },
    sh: function (n, i) {
      var m = pic(WORK[D[i].k].f);
      if (!m) return false;
      // its shadow: the picture, small and soft. Two sizes of blur by scaling, for browsers whose canvas has no filter
      var h = Math.round((256 * m.height) / m.width),
        c = sheet(256, h),
        x = c.getContext('2d');
      if ('filter' in x) {
        x.filter = 'blur(9px)';
        x.drawImage(m, 26, h * 0.1, 204, h * 0.8);
      } else {
        var s = sheet(20, (20 * h) / 256);
        s.getContext('2d').drawImage(m, 2, s.height * 0.1, 16, s.height * 0.8);
        x.imageSmoothingQuality = 'high';
        x.drawImage(s, 0, 0, 256, h);
      }
      return upload(n, c);
    },
    cu: function (n, i) {
      var w = WORK[D[i].k],
        c = sheet(w.cut ? w.w / 2 : 2, w.cut ? w.h / 2 : 2),
        x = c.getContext('2d');
      if (w.cut) {
        x.scale(0.5, 0.5);
        x.beginPath();
        w.cut.forEach(function (p) {
          x.lineTo(p[0], p[1]);
        });
        x.fill();
      }
      return upload(n, c);
    },
    fl: function (n, i) {
      var m = pic('flat-' + D[i].k);
      return m && upload(n, m);
    },
    // the line at the top, with a project's word at the end, or without one (i is -1)
    ln: function (n, i) {
      var c = sheet(g.W * g.S, g.H * g.S),
        x = c.getContext('2d');
      x.scale(g.S, g.S);
      sayLine(x, i + 1);
      return upload(n, c);
    },
    // a whole page, for the slats
    pg: function (n, i) {
      var m = pic(WORK[D[i].k].f);
      if (!m) return false;
      var c = sheet(g.W * g.S, g.H * g.S),
        x = c.getContext('2d'),
        b = g.box[i],
        l = g.lead;
      x.scale(g.S, g.S);
      if (l) {
        x.fillStyle = dark() ? '#fff' : '#000';
        l.t.forEach(function (t, j) {
          type(x, t, l.x, l.y + j * l.s * 0.888, l.s);
        });
        var last = l.t.length - 1;
        if (l.on) word(x, i, l.x + ems(l.t[last] + ' ') * l.s, l.y + last * l.s * 0.888, l.s);
        else word(x, i, l.x, l.y + (last + 1) * l.s * 0.888, l.s);
      } else sayLine(x, i + 1);
      x.imageSmoothingQuality = 'high';
      x.shadowColor = dark() ? 'rgba(0,0,0,.5)' : 'rgba(36,28,80,.28)';
      x.shadowBlur = 46 * g.S;
      x.shadowOffsetY = 30 * g.S;
      x.drawImage(m, b[0], b[1], b[2], b[3]);
      return upload(n, c, { one: true });
    },
    // the word, as the distance of every point to its edge, so that it stays sharp however close you come. Its letters take turns in two layers
    sd: function (n, i) {
      var w = g.word[i],
        big = Math.min(1536, w.b[2] * g.S * 0.8),
        z = big / w.b[2],
        W = Math.round(big),
        H = Math.round(w.b[3] * z),
        out = new Float32Array(W * H * 2),
        best = [0, 0, 0];
      for (var c = 0; c < 2; c++) {
        var s = sheet(W, H),
          x = s.getContext('2d', { willReadFrequently: true });
        x.scale(z, z);
        x.translate(-w.b[0], -w.b[1]);
        x.font = 'italic ' + w.s + 'px ' + FONT;
        w.l.forEach(function (l, j) {
          if (j % 2 === c) x.fillText(l.t, l.x, w.y);
        });
        var d = far(x.getImageData(0, 0, W, H).data, W, H);
        for (var j = 0; j < d.length; j++) {
          out[j * 2 + c] = d[j] / z;
          if (d[j] > best[2] && (j % W) / z + w.b[0] < w.end) best = [j % W, (j / W) | 0, d[j]];
        }
      }
      w.p = [w.b[0] + (best[0] + 0.5) / z, w.b[1] + (best[1] + 0.5) / z];
      w.max = (Math.hypot(g.W, g.H) / 2 / (best[2] / z - 0.6)) * 1.06; // how close, until the fullest part of a letter is all there is
      return upload(n, out, { data: true, two: true, w: W, h: H });
    },
  };
  // the distance of every pixel to the edge of the shape in it: inside is more than nothing (Felzenszwalb and Huttenlocher, both ways)
  function far(px, W, H) {
    var n = W * H,
      a = new Float32Array(n),
      b = new Float32Array(n),
      INF = 1e12,
      m = Math.max(W, H),
      f = new Float32Array(m),
      v = new Uint16Array(m),
      z = new Float32Array(m + 1);
    for (var i = 0; i < n; i++) {
      var o = px[i * 4 + 3] / 255;
      if (o === 1) b[i] = INF;
      else if (o === 0) a[i] = INF;
      else {
        var d = 0.5 - o;
        a[i] = d > 0 ? d * d : 0;
        b[i] = d < 0 ? d * d : 0;
      }
    }
    function pass(r, o, st, len) {
      var k = 0,
        q,
        s = 0;
      v[0] = 0;
      z[0] = -INF;
      z[1] = INF;
      f[0] = r[o];
      for (q = 1; q < len; q++) {
        f[q] = r[o + q * st];
        do {
          var p = v[k];
          s = (f[q] - f[p] + q * q - p * p) / (q - p) / 2;
        } while (s <= z[k] && --k > -1);
        k++;
        v[k] = q;
        z[k] = s;
        z[k + 1] = INF;
      }
      for (q = k = 0; q < len; q++) {
        while (z[k + 1] < q) k++;
        r[o + q * st] = f[v[k]] + (q - v[k]) * (q - v[k]);
      }
    }
    [a, b].forEach(function (r) {
      for (var x = 0; x < W; x++) pass(r, x, W, H);
      for (var y = 0; y < H; y++) pass(r, y * W, 1, W);
    });
    for (i = 0; i < n; i++) a[i] = Math.sqrt(b[i]) - Math.sqrt(a[i]);
    return a;
  }
  // are these here? What isn't is made: now, if `must`, or else one of them, as there is time for it
  function have(names, must) {
    var all = true,
      did = false;
    names.forEach(function (n) {
      var t = TX[n],
        st = stamp(n);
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
  function forget(pre, keep) {
    Object.keys(TX).forEach(function (n) {
      if (n.slice(0, 2) !== pre || keep.indexOf(n) >= 0) return;
      gl.deleteTexture(TX[n].tex);
      delete TX[n];
    });
  }

  /* ---------- the page, measured ---------- */
  function measure(name) {
    var V = E.V(),
      W = V.W,
      H = V.H,
      ph = V.phone,
      low = E.beside(),
      two = W < 800 || H > W * 1.04,
      s = two ? Math.min(W * 0.18, H * 0.083, 110) : clamp(W * 0.0375, 38, 88),
      ly = two ? V.top + (ph ? 50 : 6) + s * 0.92 : Math.max(20, 58 - s * 0.62) + s * 0.92,
      top = ly + (two ? s * 0.94 : 0) + s * (two ? 0.34 : 0.42),
      q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (W * H)));
    g = { name: name, W: W, H: H, S: q, low: low, two: two, ls: s, ly: ly, top: top, ph: ph, box: [], quad: [] };
    g.id = [name === 'reeds', W, H, q.toFixed(3), Math.round(low)].join() + '/';
    var room = low - top - (two ? 6 : 0),
      cx = W / 2,
      cy = top + room / 2,
      rw = W * (two ? 0.93 : 0.64);
    if (name === 'reeds') {
      // the line is set large, with the work beside it, or under it
      if (two) {
        var a = Math.min(W * 0.223, H * 0.103, 190);
        g.lead = { t: ['I design how', 'people'], on: true, s: a, x: V.m + 2, y: V.top + (ph ? 54 : 10) + a * 0.84 };
        top = g.lead.y + a * 1.16;
        cy = top + (low - top) / 2;
        room = low - top - 8;
      } else {
        var b = Math.min(W * 0.1486, H * 0.236);
        g.lead = { t: ['I design', 'how people'], on: false, s: b, x: W * 0.0264, y: H * 0.5 - b * 0.89 + b * 0.02 };
        cx = W * 0.778;
        cy = H * 0.485;
        rw = W * 0.4;
        room = Math.min(H * 0.66, low - 100);
      }
    }
    D.slice(0, N).forEach(function (d, i) {
      var o = WORK[d.k],
        w = Math.min(rw, (room * o.w) / o.h);
      if (name !== 'reeds' && (d.k === 'etsy' || d.k === 'instagram')) w = Math.min(rw * (two ? 1.03 : 1.04), (room * o.w) / o.h);
      var h = (w * o.h) / o.w,
        b = [cx - w / 2, cy - h / 2, w, h];
      g.box[i] = b;
      var Q = (g.quad[i] = o.q.map(function (p) {
        return [b[0] + (p[0] / o.w) * w, b[1] + (p[1] / o.h) * h];
      }));
      if (o.grow) {
        // a hair over the edge of the screen, so that nothing of it is left showing
        var m = [0, 1].map(function (a) {
          return (Q[0][a] + Q[1][a] + Q[2][a] + Q[3][a]) / 4;
        });
        Q.forEach(function (c) {
          c[0] = m[0] + (c[0] - m[0]) * o.grow;
          c[1] = m[1] + (c[1] - m[1]) * o.grow;
        });
      }
      // the page that fits its screen: as wide and as tall as it must be to cover the window
      var L = function (a, b) {
          return Math.hypot(a[0] - b[0], a[1] - b[1]);
        },
        asp = (L(Q[0], Q[1]) + L(Q[2], Q[3])) / (L(Q[1], Q[2]) + L(Q[3], Q[0])),
        pw = Math.max(W, H * asp),
        p2 = pw / asp;
      Q.R = [
        [W / 2 - pw / 2, H / 2 - p2 / 2],
        [W / 2 + pw / 2, H / 2 - p2 / 2],
        [W / 2 + pw / 2, H / 2 + p2 / 2],
        [W / 2 - pw / 2, H / 2 + p2 / 2],
      ];
      Q.size = [pw, p2, pw * o.r];
      Q.z = Math.sqrt((pw * p2) / (L(Q[0], Q[1]) * L(Q[1], Q[2])));
      if (Q.z < 1.02) Q.z = 1.02;
    });
    if (name === 'inside') {
      g.word = D.slice(0, N).map(function (d) {
        var v = d.v + '.',
          s = Math.min((W * (two ? 0.88 : 0.87)) / ems(v), (low - g.top) * (two ? 0.62 : 0.8)),
          x = (W - ems(v) * s) / 2,
          y = (g.top + low) / 2 + s * 0.24,
          l = v.split('').map(function (t, j) {
            var a = x + ems(v.slice(0, j)) * s,
              e = x + ems(v.slice(0, j + 1)) * s;
            return { t: t, x: a, a: a - s * 0.24, b: e + s * 0.24 };
          });
        return { s: s, x: x, y: y, l: l, end: l[l.length - 1].x - s * 0.02, b: [x - s * 0.24, y - s * 0.86, ems(v) * s + s * 0.48, s * 1.2] };
      });
    }
    if (name === 'skyline') sky3();
    // the sky's three washes of color drift, so they are looked up while the page is being drawn
    skies = stage.parentNode.querySelectorAll('.sky, .sky i');
    line.style.cssText = 'top:' + (ly - s * 0.92) + 'px;font-size:' + s + 'px';
    if (gl) forget('pg', []);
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
  // the work leans a little away from the pointer
  function lean(i, k) {
    var b = g.box[i];
    return RM || g.ph ? b : [b[0] - (P.lx - 0.5) * 22 * k, b[1] - (P.ly - 0.5) * 14 * k, b[2], b[3]];
  }
  function T(n) {
    return TX[n];
  }

  var DRAW = {};
  DRAW.zoom = {
    needs: function (u) {
      var a = mod(u, N),
        b = mod(u + 1, N);
      return ['ar' + a, 'sh' + a, 'ln' + a, 'cu' + a, 'ar' + b, 'sh' + b, 'ln' + b];
    },
    draw: function (p) {
      var n = Math.floor(p),
        s = p - n,
        a = mod(n, N),
        b = mod(n + 1, N),
        Q = g.quad[a],
        ba = lean(a, 1),
        dx = ba[0] - g.box[a][0],
        dy = ba[1] - g.box[a][1],
        q = Q.map(function (c) {
          return [c[0] + dx, c[1] + dy];
        }),
        e = (Math.pow(Q.z, s) - 1) / (Q.z - 1),
        c = q.map(function (k, i) {
          return [mix(k[0], Q.R[i][0], e), mix(k[1], Q.R[i][1], e)];
        });
      clear();
      prog('zoom');
      paperIn(ss(0, 0.03, s) * ss(1, 0.985, s)); // inside the screen the paper is opaque, so only the very end gives the page back
      if (s > 0.9) set('pa', 1);
      set('A', homo(c, q), '3');
      set('B1', homo(q, Q.R), '3');
      set('R1', Q.size);
      set('g1', ss(0, 0.16, s));
      set('hh', 1 - ss(0.03, 0.2, s));
      set('b0', ba);
      set('b1', lean(b, 1));
      set('c0', tint(D[a].k));
      set('c1', tint(D[b].k));
      ['a0ar', 's0sh', 't0ln', 'm0cu'].forEach(function (k) {
        set(k.slice(0, 2), T(k.slice(2) + a));
      });
      ['a1ar', 's1sh', 't1ln'].forEach(function (k) {
        set(k.slice(0, 2), T(k.slice(2) + b));
      });
      tri();
      return { words: s < 0.5 ? 1 - ss(0.02, 0.16, s) : ss(0.93, 0.995, s) };
    },
  };
  DRAW.inside = {
    needs: function (u) {
      var a = mod(Math.floor(u / 2), N),
        b = mod(a + 1, N),
        l = ['ar' + a, 'sh' + a, 'ln' + a, 'ln-1', 'sd' + a];
      return u & 1 ? l.concat('ar' + b, 'sh' + b, 'sd' + b) : l;
    },
    draw: function (p) {
      var u = Math.floor(p),
        s = p - u,
        go = mod(u, 2) === 1,
        a = mod(Math.floor(u / 2), N),
        x = go ? mod(a + 1, N) : a, // the work behind the paper, and the word cut out of it
        lv = go ? s : 0,
        z1 = go ? 0 : clamp(s / 0.54, 0, 1),
        ez = z1 * z1 * (3 - 2 * z1),
        bk = go ? 0 : clamp((s - 0.44) / 0.56, 0, 1),
        eb = bk < 0.5 ? 4 * bk * bk * bk : 1 - Math.pow(-2 * bk + 2, 3) / 2,
        w = g.word[x],
        Q = g.quad[x],
        W = g.W,
        H = g.H,
        ba = lean(a, 1),
        bx = lean(x, 1),
        dx = bx[0] - g.box[x][0],
        dy = bx[1] - g.box[x][1],
        k = 1.14 - 0.14 * ez,
        loose = RM ? 0 : (1 - ez) * 0.055,
        c = Q.map(function (q, i) {
          return [
            mix(W / 2 + (Q.R[i][0] - W / 2) * k - (P.lx - 0.5) * 2 * W * loose, q[0] + dx, eb),
            mix(H / 2 + (Q.R[i][1] - H / 2) * k - (P.ly - 0.5) * 2 * H * loose, q[1] + dy, eb),
          ];
        }),
        cut = go || z1 < 1,
        rest = go ? Math.min(ss(0, 0.05, s), ss(1, 0.97, s)) : Math.min(ss(0, 0.05, s), ss(1, 0.95, s)),
        off = c.map(function (q) {
          return q;
        });
      clear();
      prog('inside');
      paperIn(rest);
      set(
        'A',
        homo(
          off,
          Q.map(function (q) {
            return [q[0] + dx, q[1] + dy];
          }),
        ),
        '3',
      );
      var ca = tint(D[a].k),
        cx = tint(D[x].k),
        m = ss(0, 0.6, lv);
      set('b0', bx);
      set('b1', ba);
      set('c0', cx);
      set('c1', ca);
      set(
        'cg',
        ca.map(function (v, i) {
          return mix(v, cx[i], m);
        }),
      );
      set('nb', cut ? 0 : 1);
      set('tn', 0.86 * (go ? 1 : 1 - ss(0.05, 0.8, ez)));
      set('cut', cut ? 1 : 0);
      set('z', Math.pow(w.max, ez));
      set('wb', w.b);
      set('wp', w.p);
      var mv = ss(0, 0.75, ez);
      set('wo', [mix(w.p[0], W / 2, mv), mix(w.p[1], H / 2, mv)]);
      var up = go && s < 1,
        nl = up ? w.l.length : 0,
        l = new Float32Array(24);
      if (up)
        w.l.forEach(function (c, i) {
          var r = clamp((lv * 0.94 - (i / nl) * 0.3) / 0.64, 0, 1);
          l.set([c.a, c.b, Math.pow(1 - r, 3) * H * 0.95], i * 3);
        });
      var pr = now.p;
      if (pr.L === undefined) {
        pr.L = gl.getUniformLocation(pr.o, 'L');
        pr.nl = gl.getUniformLocation(pr.o, 'nl');
      }
      gl.uniform3fv(pr.L, l);
      gl.uniform1i(pr.nl, nl);
      var verb = go ? 1 - ss(0, 0.12, lv) : ss(0.7, 0.98, eb),
        bare = go ? ss(0.75, 1, lv) : 1 - ss(0.04, 0.3, ez);
      set('l0', bare);
      set('l1', verb);
      set('y1o', go ? lv * lv * (1.2 - 0.2 * lv) * H * 1.12 : 1e5);
      set('a0', T('ar' + x));
      set('s0', T('sh' + x));
      set('a1', T('ar' + a));
      set('s1', T('sh' + a));
      set('t0', T('ln-1'));
      set('t1', T('ln' + a));
      set('wd', T('sd' + x));
      tri();
      return { words: go ? 1 - ss(0, 0.12, lv) + ss(0.75, 1, lv) : 1 - ss(0.05, 0.25, ez) + ss(0.75, 1, eb) };
    },
  };

  /* Skyline. Everything in it lies level, and the eye is always above it all, so what is higher is simply drawn later. */
  var GAP = 1330,
    eye,
    up = []; // how far each piece of the near interface has come up to the pointer
  function sky3() {
    var tall = g.H > g.W * 1.04,
      a = g.W / g.H,
      f = tall ? 58 : 42,
      k = tall ? clamp(0.462 / a, 0.62, 1.2) * 0.78 : Math.max(1, 1.5 / a) * 0.9;
    g.gap = tall ? 1700 : GAP;
    g.fov = f;
    // where the eye is, and what it looks at: high enough to read it, then down among the pieces, then up again over the next one
    var y = tall
      ? [[0, 0, 3150, 1000, 0, 0, 60], [0.34, 150, 1500, 1500, 0, 60, 120], [0.62, -120, 980, -140, 20, 30, -1240], [1, 0, 3150, 1000 - 1700, 0, 0, 60 - 1700]]
      : [[0, 0, 1760, 760, 0, 0, 0], [0.3, -200, 800, 1030, 40, 40, -200], [0.62, 210, 780, -120, 0, 20, -1240], [1, 0, 1760, 760 - GAP, 0, 0, -GAP]];
    eye = y.map(function (e, i) {
      e = e.slice();
      if (i === 0 || i === 3) for (var c = 1; c < 4; c++) e[c] = e[c + 3] + (e[c] - e[c + 3]) * k;
      return e;
    });
    // each as large as its room allows, seen from there, and in the middle of it
    g.mid = [];
    g.plate = [];
    g.fit = D.slice(0, N).map(function (d, i) {
      var p = FLAT[d.k],
        k = Math.min((tall ? 1300 : 1720) / p.w, (tall ? 1700 : 1120) / p.h),
        hi = g.top + (tall ? 0 : 8),
        lo = g.low - (tall ? 10 : 16),
        y0,
        y1,
        x,
        n = 60;
      do {
        g.mid[i] = 0;
        var M = look(0, i);
        y0 = 1e9;
        y1 = -1e9;
        x = 0;
        [-1, 1].forEach(function (u) {
          [-1, 1].forEach(function (v) {
            [0, 34].forEach(function (y) {
              var X = u * ((p.w * k) / 2 + 24),
                Z = v * ((p.h * k) / 2 + 24),
                w = M[3] * X + M[7] * y + M[11] * Z + M[15],
                a = (M[0] * X + M[4] * y + M[8] * Z + M[12]) / w,
                b = (M[1] * X + M[5] * y + M[9] * Z + M[13]) / w;
              x = Math.max(x, Math.abs(a));
              y0 = Math.min(y0, ((1 - b) / 2) * g.H);
              y1 = Math.max(y1, ((1 - b) / 2) * g.H);
            });
          });
        });
      } while ((y1 - y0 > lo - hi || x > (tall ? 0.94 : 0.74)) && (k *= 0.97) && --n);
      g.plate[i] = [((1 - x) / 2) * g.W, (hi + lo) / 2 - (y1 - y0) / 2, x * g.W, y1 - y0];
      g.mid[i] = ((y0 + y1) / 2 - (hi + lo) / 2) / (g.H / 2);
      return k;
    });
    g.H3 = tall ? 1.1 : 1.35;
  }
  function along(t, q) {
    var i = 0;
    while (i < eye.length - 2 && t > eye[i + 1][0]) i++;
    var b = eye[i],
      c = eye[i + 1],
      a = eye[i - 1],
      d = eye[i + 2],
      h = c[0] - b[0],
      u = (t - b[0]) / h,
      m0 = a ? ((c[q] - a[q]) / (c[0] - a[0])) * h : 0,
      m1 = d ? ((d[q] - b[q]) / (d[0] - b[0])) * h : 0,
      u2 = u * u,
      u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * b[q] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[q] + (u3 - u2) * m1;
  }
  function look(e, i, j) {
    var c = [1, 2, 3, 4, 5, 6].map(function (q) {
        return along(e, q);
      }),
      z = [c[0] - c[3], c[1] - c[4], c[2] - c[5]],
      l = Math.hypot(z[0], z[1], z[2]);
    z = z.map(function (v) {
      return v / l;
    });
    var x = [z[2], 0, -z[0]],
      m = Math.hypot(x[0], x[2]);
    x = [x[0] / m, 0, x[2] / m];
    var y = [z[1] * x[2], z[2] * x[0] - z[0] * x[2], -z[1] * x[0]],
      f = 1 / Math.tan((g.fov * Math.PI) / 360),
      a = g.W / g.H,
      oy = mix(g.mid[i], g.mid[j === undefined ? i : j], e) * (1 - Math.sin(Math.PI * e)), // the middle of the room there is for it, at rest
      n = 20,
      r = 12000,
      A = (r + n) / (n - r),
      B = (2 * r * n) / (n - r),
      t = [x, y, z].map(function (v) {
        return -(v[0] * c[0] + v[1] * c[1] + v[2] * c[2]);
      });
    g.eye = { c: c, x: x, y: y, z: z, f: f, a: a, oy: oy };
    var M = [],
      i,
      row = [
        [(f / a) * x[0], (f / a) * x[1], (f / a) * x[2], (f / a) * t[0]],
        [f * y[0] - oy * z[0], f * y[1] - oy * z[1], f * y[2] - oy * z[2], f * t[1] - oy * t[2]],
        [A * z[0], A * z[1], A * z[2], A * t[2] + B],
        [-z[0], -z[1], -z[2], -t[2]],
      ];
    for (i = 0; i < 16; i++) M[i] = row[i % 4][i >> 2];
    return M;
  }
  // where a point of the window is, on the level y
  function ground(X, Y, y) {
    var e = g.eye;
    if (!e) return [1e5, 1e5];
    var u = (((X / g.W) * 2 - 1) * e.a) / e.f,
      v = (1 - (Y / g.H) * 2 - e.oy) / e.f,
      d = [0, 1, 2].map(function (i) {
        return e.x[i] * u + e.y[i] * v - e.z[i];
      }),
      t = (y - e.c[1]) / d[1];
    return t > 0 ? [e.c[0] + d[0] * t, e.c[2] + d[2] * t] : [1e5, 1e5];
  }
  DRAW.skyline = {
    needs: function (u) {
      return ['fl' + mod(u, N), 'fl' + mod(u + 1, N), 'ln' + mod(u, N), 'ln' + mod(u + 1, N)];
    },
    // the pieces under the pointer come up to meet it, while nothing else is going on
    idle: function (dt, i, on) {
      var p = FLAT[D[i].k],
        f = g.fit[i],
        q = on ? ground(P.x, E.P_y(), 40) : [1e5, 1e5],
        live = false;
      if (up.of !== i) {
        up = p.b.map(function () {
          return 0;
        });
        up.of = i;
      }
      p.b.forEach(function (b, j) {
        var x0 = (b[0] - p.w / 2) * f,
          x1 = (b[2] - p.w / 2) * f,
          y0 = (b[1] - p.h / 2) * f,
          y1 = (b[3] - p.h / 2) * f,
          d = Math.hypot(Math.max(x0 - q[0], 0, q[0] - x1), Math.max(y0 - q[1], 0, q[1] - y1)),
          to = Math.exp(-(d * d) / 9000) * 74;
        if (to < 0.6) to = 0;
        if (Math.abs(to - up[j]) > 0.05) {
          up[j] += (to - up[j]) * (1 - Math.exp(-dt * 9));
          live = true;
        } else up[j] = to;
      });
      return live;
    },
    draw: function (p) {
      var n = Math.floor(p),
        s = p - n,
        a = mod(n, N),
        b = mod(n + 1, N),
        dk = dark(),
        M = look(s, a, b),
        ln = 1 - ss(0.02, 0.16, s) + ss(0.84, 0.98, s),
        glows = [
          [a, 1 - ss(0.3, 0.7, s)],
          [b, ss(0.3, 0.7, s)],
        ];
      clear();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      prog('flat');
      set('V', [g.W, g.H]);
      set('S', S);
      set('K', dk ? 1 : 0);
      set('go', 1);
      set('b0', [g.W * 0.2, g.H * 0.1, g.W * 0.6, g.H * 0.8]);
      set('t0', T('ln' + a));
      glows.forEach(function (q) {
        if (q[1] <= 0) return;
        set('c0', tint(D[q[0]].k));
        set('l0', q[1]);
        tri();
      });
      prog('slab');
      set('M', M, '4');
      set('K', dk ? 1 : 0);
      // the far one first
      [
        [b, -mix(g.two ? 6500 : 2300, g.gap, ss(0, 0.36, s)), 1],
        [a, 0, 0],
      ].forEach(function (q) {
        var i = q[0],
          far = q[2],
          f = FLAT[D[i].k],
          k = g.fit[i],
          al = far ? ss(0.0, 0.1, s) : 1 - ss(0.93, 1, s) * (g.two ? 1 : 0);
        if (al <= 0) return;
        var w = (f.w * k) / 2,
          h = (f.h * k) / 2,
          R = [-w - 22, -h - 22, w + 22, h + 22],
          cnt = f.b.length,
          B = new Float32Array(72),
          Bh = new Float32Array(36),
          it = f.b.map(function (c, j) {
            var d = (j / cnt) * 0.35,
              v = far
                ? ss(0.2 + d * 0.3, 0.45 + d * 0.3, s) * (1 - ss(0.7 + d * 0.4, 0.86 + d * 0.4, s))
                : ss(d * 0.3, 0.26 + d * 0.3, s),
              r = [c[0] * k - w, c[1] * k - h, c[2] * k - w, c[3] * k - h],
              bw = r[2] - r[0],
              bh = r[3] - r[1],
              y = Math.max(RISE[(j + i * 3) % 8] * g.H3 * v, !far && up.of === i ? up[j] * (1 - ss(0, 0.2, s)) : 0),
              rd = Math.min(bw / bh > 4 ? bh / 2 : bw < 90 * k ? bw / 2 : 14, bh / 2);
            B.set(r, j * 4);
            Bh.set([y, rd], j * 2);
            return { r: r, y: y, rd: rd };
          });
        var pr = now.p;
        unit = 0;
        set('at', q[1]);
        set('a0', T('fl' + i));
        set('uv', [-w, -h, 2 * w, 2 * h]);
        set('al', al);
        set('bed', f.bed);
        ['B', 'Bh', 'nb'].forEach(function (u) {
          if (pr[u] === undefined) pr[u] = gl.getUniformLocation(pr.o, u);
        });
        gl.uniform4fv(pr.B, B);
        gl.uniform2fv(pr.Bh, Bh);
        gl.uniform1i(pr.nb, cnt);
        // the plate's shadow on the page
        set('what', 0);
        set('r', [R[0] + 26, R[1] + 6, R[2] + 26, R[3] + 34]);
        set('rad', 30);
        set('soft', 60);
        set('pad', 70);
        set('y', 0);
        set('dy', 0);
        set('ln', 1);
        set('ring', 0);
        set('col', dk ? [0, 0, 0] : [0.16, 0.12, 0.38]);
        set('al', al * (dk ? 0.6 : 0.2));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        // its edge, and then its face
        set('al', al);
        set('what', 1);
        set('r', R);
        set('rad', 18);
        set('pad', 1);
        set('dy', 2);
        set('ln', 17);
        set('ring', 90);
        set('col', [0.115, 0.112, 0.14]);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 10, 17);
        set('ring', 0);
        set('ln', 1);
        set('dy', 0);
        set('y', 33);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        set('what', 2);
        set('r', [-w, -h, w, h]);
        set('rad', 4);
        set('me', 0);
        set('y', 33.6);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        it.filter(function (o) {
          return o.y > 0.4;
        })
          .sort(function (a, b) {
            return a.y - b.y;
          })
          .forEach(function (o) {
            var th = Math.min(10, o.y);
            set('r', o.r);
            set('rad', o.rd);
            set('what', 1);
            set('col', f.side);
            set('y', 33.6 + o.y - th);
            set('dy', th / 8);
            set('ln', 9);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 9);
            set('what', 3);
            set('me', o.y);
            set('y', 33.6 + o.y);
            set('dy', 0);
            set('ln', 1);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          });
      });
      prog('flat');
      set('V', [g.W, g.H]);
      set('S', S);
      set('go', 0);
      set('t0', T('ln' + (s < 0.5 ? a : b)));
      set('l0', ln);
      tri();
      return { words: ln };
    },
  };

  /* Reeds. Every slat is a row of points down the page that can twist, each on a spring and holding on to the ones above and below it.
     How far they have turned (0 is this page, 1 the next) goes to the graphics chip as it is, on every frame. */
  var F = null;
  DRAW.reeds = {
    needs: function (u) {
      return ['pg' + mod(u, N), 'pg' + mod(u + 1, N)];
    },
    // the page before, too: a stroke can go either way
    extra: function (u) {
      return ['pg' + mod(u - 1, N)];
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
      var a = mod(F.b, N),
        b = mod(F.b + 1, N);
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
      return { words: 1 };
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
  function settle(least) {
    var d = trip.to - me.from,
      n = Math.floor(Math.abs(d)),
      f = Math.abs(d) - n;
    if (f > (n ? 0.35 : least)) n++;
    trip.to = me.from = me.from + (d < 0 ? -n : n);
    trip.k = me.pace;
  }

  function scene(name, o) {
    var per = o.per || 1;
    return {
      scene: name,
      solo: true,
      free: true,
      swipe: true,
      pace: o.pace,
      from: 0,
      lit: false,
      at: 0,
      // which project a place belongs to, and whether its work can be opened there
      of: function (u) {
        return mod(Math.floor(u / per), N);
      },
      work: function () {
        return per === 1 || mod(Math.round(trip.p), 2) === 1;
      },
      still: function () {
        return Math.abs(trip.p - Math.round(trip.p)) < 0.02 && Math.abs(trip.to - trip.p) < 0.02 && !(name === 'reeds' && F && F.st);
      },
      put: function (i, bare) {
        trip.p = trip.to = this.from = i * per + (per > 1 && !bare ? 1 : 0);
        trip.v = 0;
        if (name === 'reeds' && g && g.name === name) DRAW.reeds.begin();
      },
      enter: function () {
        if (this.ok === undefined || !gl) this.ok = boot2();
        me = this;
        this.lit = false;
        this.aim = -1;
        this.at = performance.now() + (RM ? 60 : 900);
        this.put(E.sel(), true);
        this.quiet = 0;
        lastDraw = '';
      },
      leave: function () {
        this.dark();
        me = null;
        line.classList.remove('on');
        ring.classList.remove('on');
        E.words(1);
      },
      dark: function () {
        if (this.lit) E.cards[E.sel()].s.o.v = 1; // the picture itself takes over, where it stands
        this.lit = false;
        cv.classList.remove('on');
      },
      geo: function () {
        if (me !== this) this.enter();
        measure(name);
        lastDraw = '';
        if (name === 'reeds') DRAW.reeds.begin();
        if (!gl || !this.ok) line.classList.add('on');
      },
      place: function () {
        var out = [],
          i,
          hid = this.lit && performance.now() - this.lit > 300;
        for (i = 0; i < N; i++) {
          var b = g.box[i],
            r = E.ratio(i),
            w = Math.min(b[2], b[3] * r),
            is = i === E.sel() || (this.lit && i === this.aim),
            t = E.T0({ x: b[0] + b[2] / 2, y: b[1] + b[3] / 2, w: w, h: w / r, fa: 0, no: 0, att: 0, rad: 20, z: is ? 9 : 1, o: !is ? 0 : hid || this.hush ? 0.012 : 1 });
          t.aw = w;
          t.jam = (hid || this.hush) && this.lit;
          out.push(t);
        }
        return out;
      },
      need: function (u, must) {
        var d = DRAW[name];
        return have(d.needs(u), must);
      },
      after: function () {
        var t = performance.now(),
          dt = clamp((t - (this.l || t)) / 1000, 0, 0.1),
          open = E.open() >= 0,
          d = DRAW[name];
        this.l = t;
        if (!this.ok) return this.plain(t);
        if (gl.isContextLost()) return;
        if (open) {
          if (this.lit) this.dark();
          return;
        }
        if (!this.lit) {
          // the first time: once the picture has come to rest where it is drawn
          if (!this.need(this.from) || E.piled() || t < this.at) return;
          this.lit = t;
          this.t = t;
          lastDraw = '';
        }
        // the hand, the wheel, or nobody
        if (this.rolling && t - this.rolling > 130) {
          this.rolling = 0;
          settle(0.04);
        }
        if (trip.p !== trip.to) this.t = t; // its rest begins when it has arrived
        if (E.busy(t) || this.held) this.t = Math.max(this.t, t - o.wait * 0.4);
        var u = Math.floor(trip.p + 1e-6),
          calm = this.still();
        if (calm && !this.rolling && !this.held && !RM && t - this.t > (this.work() ? o.wait : 2400) && document.visibilityState !== 'hidden') this.go(1);
        // it waits for a picture rather than arrive at nothing
        var w = Math.floor(clamp(trip.to, trip.p - 0.999, trip.p + 0.999)),
          fine = calm && trip.to === trip.p ? this.need(u) : this.need(u, true) && this.need(Math.min(u, w), true) && this.need(trip.to > trip.p ? Math.ceil(trip.p) : u, true);
        if (fine && calm && d.extra) have(d.extra(u));
        if (fine && calm && !this.rolling) have(d.needs(u + 1)) && have(d.needs(u - 1));
        if (name === 'reeds' && calm) forget('pg', ['pg' + mod(u, N), 'pg' + mod(u + 1, N), 'pg' + mod(u - 1, N), 'pg' + mod(u + 2, N)]);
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
          live = d.idle ? trip.p === trip.to && d.idle(dt, this.of(Math.round(trip.p)), on) : d.tick ? d.tick(dt, t, on) : false,
          mv = trip.p !== trip.to || trip.v !== 0 || this.held || (F && name === 'reeds' && F.st);
        if (!this.need(Math.floor(trip.p), true) || (d.extra && !have(d.needs(F.b), true))) return;
        // who it is now
        var i = this.of(Math.round(trip.p));
        if (i !== E.sel()) E.sel(i);
        // drawn only when something has changed: all of it at rest, and less of it on the way where a device can't keep up
        var q = mv || live ? Math.min(g.S, Math.sqrt(5.2e6 / (g.W * g.H))) * slow : g.S,
          id = [trip.p.toFixed(5), q.toFixed(3), dark(), name === 'zoom' || name === 'inside' ? P.lx.toFixed(3) + P.ly.toFixed(3) : live].join();
        if (id !== lastDraw || live || (d.tick && mv)) {
          lastDraw = live ? '' : id;
          size(q);
          E.words((this.w = clamp(d.draw(trip.p).words, 0, 1)));
          if (mv && dt < 0.049) this.keep(dt);
        }
        if (!cv.classList.contains('on')) cv.classList.add('on');
        var c = ring.classList.contains('on'),
          f = E.kb() && calm && document.activeElement === E.cards[i].el;
        if (f !== c) {
          ring.classList.toggle('on', f);
          var b = (g.plate || g.box)[i];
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
        var i = this.of(Math.round(trip.p));
        E.sel(i);
        if (E.kb()) this.focus(i);
        if (this.told) E.live(this.work() ? D[i].n + ' is in front. Press Return to open it.' : 'I design how people ' + D[i].v + '.');
        this.told = false;
        this.aim = -1;
        if (P.on && !P.touch && !E.kb()) E.setHov(E.hit()); // the page moved, not the pointer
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
          if (name === 'reeds') DRAW.reeds.begin();
          this.lit = false;
          this.at = t + 190;
          this.rm = setTimeout(function () {
            if (me === s) s.arrive(performance.now());
          }, 240);
          return;
        }
        if (name === 'reeds') {
          if (this.still() && DRAW.reeds.stroke(n, { auto: t, sure: true })) return;
          if (F.st) return;
        }
        this.from = trip.to = clamp(Math.round(trip.to) + n, Math.round(trip.p) - 2, Math.round(trip.p) + 2);
        trip.k = this.pace;
      },
      hit: function (x, y) {
        if (!this.ok) return this.over(x, y) ? E.sel() : -1;
        if (!this.lit || !this.still()) return -1;
        if (this.work()) return this.over(x, y) ? E.sel() : -1;
        var w = g.word[E.sel()];
        return x > w.x && x < w.x + ems(D[E.sel()].v + '.') * w.s && y > w.y - w.s * 0.7 && y < w.y + w.s * 0.2 ? -2 : -1;
      },
      over: function (x, y) {
        var i = E.sel(),
          b = g.box[i];
        if (name === 'skyline' && this.ok) {
          var f = FLAT[D[i].k],
            q = ground(x, y, 33);
          return Math.abs(q[0]) < (f.w * g.fit[i]) / 2 + 22 && Math.abs(q[1]) < (f.h * g.fit[i]) / 2 + 22;
        }
        return x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3];
      },
      // what the pointer says there
      says: function () {
        return !this.lit ? '' : this.work() ? 'Open' : 'Go in';
      },
      press: function (e) {
        return e.pointerType === 'touch' && this.lit && edge.top && edge.bot;
      },
      grab: function () {
        if (!this.lit) return;
        var x = P.x,
          y = E.P_y();
        this.t = performance.now();
        if (name === 'reeds') {
          this.held = { x: x, y: y, dir: false, x0: x, y0: y };
          return;
        }
        this.from = Math.round(trip.to);
        this.held = { x: x, y: y, to: trip.to };
        trip.k = 11;
      },
      pull: function () {
        var h = this.held,
          x = P.x,
          y = E.P_y();
        if (!h) return;
        this.t = performance.now();
        if (name === 'reeds') {
          if (!h.dir) {
            if (Math.hypot(x - h.x0, y - h.y0) < 10) return;
            var a = Math.abs(x - h.x0) > Math.abs(y - h.y0) ? x - h.x0 : y - h.y0;
            if (!DRAW.reeds.stroke(a < 0 ? 1 : -1)) return void (this.held = null);
            h.dir = true;
          }
          DRAW.reeds.brush(h.x, h.y, x, y);
          h.x = x;
          h.y = y;
          return;
        }
        var dx = x - h.x,
          dy = y - h.y,
          d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        trip.to = clamp(h.to - d / Math.min(g.W * 0.72, 620), h.to - 1, h.to + 1);
      },
      drop: function () {
        var h = this.held;
        this.held = null;
        if (!h) return;
        this.t = performance.now();
        if (name === 'reeds') return DRAW.reeds.free(this.t);
        settle(0.08);
      },
      tap: function () {
        if (!this.ok || !this.lit) return false;
        if (this.still() && this.work() && this.hit(P.x, E.P_y()) >= 0) return false;
        if (name === 'reeds' && !RM && this.still() && DRAW.reeds.stroke(1, { sure: true })) {
          // from where it was pressed, outward
          DRAW.reeds.brush(P.x, E.P_y(), P.x + 1, E.P_y());
          DRAW.reeds.free(performance.now());
          this.t = performance.now();
          return true;
        }
        this.go(1);
        return true;
      },
      keys: function (d) {
        this.told = true;
        this.go(d);
        if (this.lit) this.focus(this.of(trip.to)); // so that Return opens it, also on the way there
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
        if (E.busy(t)) this.t = t;
        if (!RM && t - (this.t || (this.t = t)) > o.wait) this.turn(1, t);
      },
      turn: function (n, t) {
        this.t = t;
        E.sel(mod(E.sel() + n, N));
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
  return {
    zoom: scene('zoom', { pace: 4, wait: 3600 }),
    inside: scene('inside', { pace: 3.4, wait: 3400, per: 2 }),
    skyline: scene('skyline', { pace: 3.2, wait: 3600 }),
    reeds: scene('reeds', { pace: 4, wait: 3800 }),
  };
};
