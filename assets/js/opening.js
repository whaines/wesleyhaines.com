/* wesleyhaines.com: the first-visit opening.
   A WebGL scene in three acts. (1) Silk-like color blooms and swirls inward, and the sunburst mark condenses out of it, one W
   after another. (2) As the mark locks, a ripple runs out through the color and the name resolves from liquid glass. (3) When the
   page is ready, the mark opens it like a lens: a glass-edged circle widens from the center while the mark travels home.
   site.js decides when to leave. Without WebGL 2, or if anything fails, the simpler CSS opening plays instead.
   The same scene, without the name, plays inside the inquiry card once a message has been sent. */
(function () {
  var root = document.documentElement;
  // host: what the canvas fills. opt.local: size to the host rather than the window; opt.name: write the name; opt.badge: end as the
  // round badge; opt.cy: the mark's starting height in px. Returns {leave, stop, hold}, or null when it can't run.
  function scene(host, opt) {
  var fail = function () { if (opt.fail) opt.fail(); return null; };
  var cv = document.createElement('canvas'); cv.className = 'arrive__gl';
  var gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return fail();

  var LOGO = 'M31.8643 59.7236L35.3652 49.6846H38.001L42.2471 64H39.4697L36.5127 53.5996L32.9707 64H30.8184L27.1152 53.7803L24.5801 64H21.7637L25.5059 49.6846H28.1621L31.8643 59.7236ZM16.9258 41.8047L12.4492 51.4072L21.9971 46.8301L23.8535 48.6699L16.7412 61.6416L14.7861 59.7041L20.042 50.3682L10.2109 55.1699L8.69531 53.667L13.2988 43.9385L4.30273 49.3154L2.31934 47.3496L15.0557 39.9512L16.9258 41.8047ZM61.6807 47.3496L59.6973 49.3154L50.7012 43.9385L55.3047 53.667L53.7891 55.1699L43.958 50.3682L49.2139 59.7041L47.2588 61.6416L40.1465 48.6699L42.0029 46.8301L51.5508 51.4072L47.0742 41.8047L48.9443 39.9512L61.6807 47.3496ZM14.5088 25.6631V28.2637L4.33398 31.7188L14.5088 35.3711V37.9922L0 41.6846V38.9053L10.3584 36.4033L0 32.751V30.626L10.541 27.1318L0 24.2139V21.4736L14.5088 25.6631ZM64 24.2139L53.459 27.1318L64 30.626V32.751L53.6416 36.4033L64 38.9053V41.6846L49.4912 37.9922V35.3711L59.666 31.7188L49.4912 28.2637V25.6631L64 21.4736V24.2139ZM23.8535 15.126L21.9971 16.9658L12.4492 12.3887L16.9258 21.9912L15.0557 23.8447L2.31934 16.4463L4.30273 14.4805L13.2988 19.8574L8.69531 10.1289L10.2109 8.62598L20.042 13.4277L14.7861 4.0918L16.7412 2.1543L23.8535 15.126ZM49.2139 4.0918L43.958 13.4277L53.7891 8.62598L55.3047 10.1289L50.7012 19.8574L59.6973 14.4805L61.6807 16.4463L48.9443 23.8447L47.0742 21.9912L51.5508 12.3887L42.0029 16.9658L40.1465 15.126L47.2588 2.1543L49.2139 4.0918ZM27.1152 10.2197L30.8184 0H32.9707L36.5127 10.4004L39.4697 0H42.2471L38.001 14.3154H35.3652L31.8643 4.27637L28.1621 14.3154H25.5059L21.7637 0H24.5801L27.1152 10.2197Z';   // the sunburst, 64 x 64
  var VERT = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
  var HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes, uC0, uC, uPtr; uniform float uT, uOut, uDark, uSize, uFar; uniform vec4 uName; uniform sampler2D tLogo, tName, tSilk; uniform float uK, uBadge;
out vec4 o;
#define TAU 6.2831853
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float sat(float x){ return clamp(x,0.,1.); }
vec3 sat(vec3 x){ return clamp(x,0.,1.); }
float outE(float x){ x=sat(x); return 1.-pow(1.-x,4.); }
float ioE(float x){ x=sat(x); return x*x*x*(x*(x*6.-15.)+10.); }
// simplex noise (Ashima / Gustavson)
vec3 perm(vec3 x){ return mod((x*34.+1.)*x,289.); }
float sn(vec2 v){
  const vec4 C=vec4(.211324865,.366025404,-.577350269,.024390244);
  vec2 i=floor(v+dot(v,C.yy)), x0=v-i+dot(i,C.xx), i1=x0.x>x0.y?vec2(1.,0.):vec2(0.,1.);
  vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod(i,289.);
  vec3 p=perm(perm(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
  vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.); m*=m; m*=m;
  vec3 x=2.*fract(p*C.www)-1., h=abs(x)-.5, a0=x-floor(x+.5);
  m*=1.79284291-.85373472*(a0*a0+h*h);
  vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
  return 130.*dot(m,g);
}
vec3 spectrum(float x){ return .5+.5*cos(TAU*(x+vec3(0.,.33,.67))); }

// the color itself: a few large folds of silk, lit from the upper left
vec3 silk(vec2 p, float t){
  vec2 q=vec2(sn(p*.55+vec2(0.,t*.10)), sn(p*.55+vec2(4.7,-t*.08)));
  vec2 r=vec2(sn(p*.5+.55*q+vec2(1.7,t*.07)), sn(p*.5+.55*q+vec2(8.3,-t*.06)));
  float h=sn(p*vec2(.42,.62)+.62*r+vec2(t*.05,-t*.03));
  float ph=h*3.4+q.x*1.5+dot(p,vec2(.9,1.5))+t*.32, f=.5+.5*sin(ph), e=f*f*(3.-2.*f);
  vec2 g=vec2(dFdx(e+h*.5),dFdy(e+h*.5))*uRes.y/uK*.30;
  vec3 n=normalize(vec3(-g,1.));
  float spec=pow(sat(dot(n,normalize(vec3(-.42,.55,.80)))),18.), rim=1.-n.z;
  vec3 L=mix(vec3(.85,.83,1.),vec3(1.,.80,.93),smoothstep(-.6,.7,r.x));
  L=mix(L,vec3(.66,.91,.95),smoothstep(.05,.95,q.y)*.85);
  L=mix(L,vec3(1.,.83,.74),smoothstep(.0,.95,h)*.9);
  L=mix(L,vec3(.75,.70,1.),smoothstep(.15,.95,-h)*.85);
  L=mix(L,L*vec3(.90,.86,1.),pow(1.-e,1.5)*.9);                  // shadows go lavender, never grey
  L=mix(L,vec3(1.),e*e*.34+spec*.22);
  L+=max(spectrum(h*.5+e*.35+t*.04)-.35,0.)*rim*vec3(.10,.09,.16);
  vec3 D=vec3(.010,.007,.028);
  D+=vec3(.04,.06,.70)*pow(e,1.6)*smoothstep(-.9,.6,q.x)*.8;
  D+=vec3(.66,.04,.62)*e*e*smoothstep(-.25,.9,r.x);
  D+=vec3(.80,.12,.10)*pow(e,3.)*smoothstep(.1,.95,h)*.9;
  D+=vec3(.04,.30,.46)*pow(1.-e,3.)*smoothstep(.2,1.,q.y)*.6;
  D+=spec*spec*vec3(.30,.26,.44)*e+spectrum(h*.5+e*.4+t*.04)*rim*e*.22;
  return mix(L,D,uDark);
}
float tap(sampler2D s, vec2 uv, float lod){
  vec2 e=step(vec2(0.),uv)*step(uv,vec2(1.)); return textureLod(s,uv,lod).a*e.x*e.y;
}
// soft lookup: a few taps on a blurred level, so the blur stays round
float soft(sampler2D s, vec2 uv, float lod){
  if(lod<.35) return tap(s,uv,lod);
  vec2 w=exp2(lod)*.55/vec2(textureSize(s,0)); float l=max(lod-.6,0.);
  return (tap(s,uv,l)*2.+tap(s,uv+w*vec2(1.,.4),l)+tap(s,uv+w*vec2(-.4,1.),l)+tap(s,uv+w*vec2(-1.,-.4),l)+tap(s,uv+w*vec2(.4,-1.),l))/6.;
}

`;
  // Two passes: the silk is all soft shapes, so it is drawn small and cheaply; the mark, the name and the lens are drawn sharp.
  var SILK = `void main(){
  vec2 px=vec2(gl_FragCoord.x*uK,uRes.y-gl_FragCoord.y*uK); float M=min(uRes.x,uRes.y), t=uT;
  vec2 d0=(px-uC0)/M; float d=length(d0); vec2 dir=d0/max(d,1e-4);
  vec3 paper=mix(vec3(1.),vec3(0.),uDark), ink=mix(vec3(0.),vec3(1.),uDark);
  float form=outE((t-.1)/1.5);

  // the ripple, from the instant the mark locks
  float tw=t-1.32, R=tw*1.15, rip=0.;
  if(tw>0.){ float k=(d-R)*6.5; rip=sin((d-R)*26.)*exp(-k*k)*exp(-tw*1.15); }
  // leaving: a lens widens from the middle
  float go=ioE(uOut), Ro=go*(uFar/M+.35)-.12, edge=d+.035*sn(d0*2.2+t*.3)*smoothstep(0.,.4,d);
  float lens=uOut>0.?exp(-pow((edge-Ro)*5.5,2.)):0.;
  vec2 bend=dir*(rip*.055-lens*.16);

  // act 1: space itself winds up toward the middle, then lets go
  vec2 p=d0+bend; p=rot((1.-form)*4.2*exp(-d*2.1)+.12*sin(t*.3))*p; p*=1.+(1.-form)*.9*exp(-d*1.4);
  vec2 pd=(px-uPtr)/M; p+=pd*.10*exp(-dot(pd,pd)*14.);
  vec3 c=silk(p*1.15,t);
  float calm=exp(-pow(length((px-uName.xy+vec2(0.,uName.w*.35))/vec2(uName.z*.62,M*.42)),2.)*1.6)*smoothstep(.8,2.,t);
  c=mix(c,mix(vec3(.955,.94,1.),vec3(.035,.02,.09),uDark),calm*mix(.52,.46,uDark));   // quieter behind the words
  float bloom=smoothstep(0.,1.,t*1.15-d*.42); c=mix(paper,c,bloom);
  // light gathers in the middle while the mark forms, and stays as a halo
  float core=exp(-d*d*9.)*(1.-form)*smoothstep(0.,.35,t);
  c+=mix(vec3(.30,.26,.34),vec3(.62,.42,.95),uDark)*core*1.25;
  c+=mix(vec3(.10),vec3(.30,.22,.5),uDark)*rip*(1.-.4*uDark);

  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
  o=vec4(sat(c),1.);
}`;
  var FRAG = `void main(){
  vec2 px=vec2(gl_FragCoord.x*uK,uRes.y-gl_FragCoord.y*uK); float M=min(uRes.x,uRes.y), t=uT;
  vec2 d0=(px-uC0)/M; float d=length(d0); vec2 dir=d0/max(d,1e-4);
  vec3 paper=mix(vec3(1.),vec3(0.),uDark), ink=mix(vec3(0.),vec3(1.),uDark);
  float form=outE((t-.1)/1.5);

  // the ripple, from the instant the mark locks
  float tw=t-1.32, R=tw*1.15, rip=0.;
  if(tw>0.){ float k=(d-R)*6.5; rip=sin((d-R)*26.)*exp(-k*k)*exp(-tw*1.15); }
  // leaving: a lens widens from the middle
  float go=ioE(uOut), Ro=go*(uFar/M+.35)-.12, edge=d+.035*sn(d0*2.2+t*.3)*smoothstep(0.,.4,d);
  float lens=uOut>0.?exp(-pow((edge-Ro)*5.5,2.)):0.;
  vec2 bend=dir*(rip*.055-lens*.16);

  vec3 c=texture(tSilk,gl_FragCoord.xy/uRes).rgb;

  // act 2: the name, resolving left to right out of liquid glass
  vec2 nuv=(px-uName.xy)/uName.zw+.5; float nx=sat(nuv.x), np=outE((t-1.28-nx*.55)/1.05), nq=1.-np;
  vec2 wob=vec2(sn(d0*2.6+vec2(0.,t*.7)),sn(d0*2.6+vec2(6.,-t*.6)))*nq*vec2(.07,.26)+bend*M/uName.zw*1.3;
  vec2 sp=vec2(.022,.05)*nq+dir*abs(lens)*.05+dir*abs(rip)*.02; float nl=nq*6.2+lens*3.;
  vec3 nc=vec3(0.);
  if(t>1.2&&uOut<.46&&abs(nuv.y-.5)<.75) nc=vec3(soft(tName,nuv+wob-sp,nl),soft(tName,nuv+wob,nl),soft(tName,nuv+wob+sp,nl))*smoothstep(0.,.35,np)*(1.-smoothstep(.24,.46,uOut));
  float sheen=exp(-pow((nuv.x+nuv.y*.15-(t-1.95)*1.25)*6.,2.));   // a glint crosses it once
  vec3 gl=mix(mix(vec3(.42,.20,.92),vec3(.96,.28,.56),sat(nuv.x*1.4-.2)),mix(vec3(.62,.72,1.),vec3(1.,.62,.90),nuv.x),uDark);
  vec3 nink=mix(ink,gl,max(sheen*.9,nq*.9));
  c=mix(c,nink,sat(nc*1.02));

  // the page shows through the widening lens, behind a bright glass edge
  float a=uOut>0.?smoothstep(Ro-.015,Ro+.11,edge):1.;
  vec3 g=mix(vec3(1.),vec3(.75,.62,1.),uDark)*.55+(spectrum(d*2.4-go*1.5+atan(d0.y,d0.x)/TAU*2.)-.35)*.65;
  c+=g*lens*lens*.62*step(.001,uOut);
  float ea=sat(lens*lens*.55*(1.-go*.55)); a=max(a,ea*step(.001,uOut)); a*=1.-smoothstep(.86,1.,uOut);
  vec4 col=vec4(sat(c.r),sat(c.g),sat(c.b),1.)*a;

  // the mark: each W arrives in turn, spinning in and focusing, its colors meeting as it does
  vec2 l=(px-uC)/uSize; float lr=length(l), an=fract(atan(l.y,l.x)/TAU+.25+.0625), lf=outE((t-.22-an*.62)/1.0), lq=1.-lf;
  float spin=lq*1.5+(uOut>0.?-TAU*.25*ioE(uOut*1.02):0.);
  vec3 lc=vec3(0.); if(lr<1.1) for(int i=0;i<3;i++){ float s=float(i)-1.; vec2 u=rot(spin+s*lq*.16)*l/(1.+lq*(.85+s*.30)+abs(rip)*.25); lc[i]=soft(tLogo,u+.5,lq*6.8); }
  lc*=smoothstep(0.,.3,lf)*(1.+lq*.8);
  float badge=uBadge*smoothstep(.60,.96,uOut), disc=0.;
  if(badge>0.){   // and becomes the round badge it lands on
    float br=.457*mix(.62,1.,badge), w=fwidth(lr)*1.2; disc=(1.-smoothstep(br-w,br+w,lr))*badge;
    vec3 bc=mix(mix(vec3(.706,.647,.906),vec3(.839,.706,.867),sat(l.y*1.1+.5)),vec3(1.,.725,.682),uDark);
    bc=mix(bc,vec3(1.),smoothstep(br-.024,br-.024+w*2.,lr));
    col=mix(col,vec4(bc,1.),disc);
  }
  float la=sat(max(lc.r,max(lc.g,lc.b)));
  vec3 lk=mix(mix(ink,spectrum(an*1.5+lr+t*.35)*mix(.62,1.15,uDark),lq*.9+.16*exp(-max(t-1.3,0.)*1.4)),vec3(1.),badge);
  vec3 base=col.a>.001?col.rgb/max(col.a,.001):lk;
  vec3 mixd=mix(base,lk,sat(lc)); float oa=max(col.a,la); col=vec4(mixd*oa,oa);
  // a breath of grain keeps the gradients from banding
  col.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.*col.a;
  o=vec4(max(col.rgb,0.),col.a);
}`;

  function compile(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var NAMES = ['uRes', 'uC0', 'uC', 'uPtr', 'uT', 'uOut', 'uDark', 'uSize', 'uFar', 'uName', 'uK', 'uBadge', 'tLogo', 'tName', 'tSilk'];
  function program(body) {
    var p = gl.createProgram(), u = {};
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, HEAD + body)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    NAMES.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return { p: p, u: u };
  }
  var silk, sharp;
  try { silk = program(SILK); sharp = program(FRAG); }
  catch (e) { if (window.console) console.warn('Opening: using the simple version.', e.message); return fail(); }
  gl.bindVertexArray(gl.createVertexArray());

  function texture(unit, canvas) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var LBOX = 2;                                     // the mark fills half of its texture, leaving room for its glow
  var lc = sheet(1024, 1024), lx = lc.getContext('2d');
  lx.translate(256, 256); lx.scale(8, 8); lx.fill(new Path2D(LOGO)); texture(0, lc);
  var NW = 2048, NH = 640, inked = 0;               // the name, once its typeface is in
  texture(1, sheet(4, 4));
  function write() {
    var c = sheet(NW, NH), x = c.getContext('2d'), px = 360;
    x.font = 'italic 400 ' + px + 'px "Instrument Serif", Georgia, serif';
    if ('letterSpacing' in x) x.letterSpacing = -.04 * px + 'px';
    var m = x.measureText('Wesley Haines'), l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight;
    inked = (l + r) / NW;
    x.fillText('Wesley Haines', (NW - (l + r)) / 2 + l, NH * .62); texture(1, c);
  }
  var fonts = document.fonts && document.fonts.load ? document.fonts.load('italic 400 100px "Instrument Serif"', 'Wesley Haines') : Promise.resolve();
  var written = false, put = function () { if (!written) { written = true; write(); } };
  if (opt.name) { fonts.then(put, put); setTimeout(put, 900); }

  var fbo = gl.createFramebuffer(), soft = gl.createTexture(), K = 1, FW, FH;   // the silk's own small canvas
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, soft);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
  var W, H, S, cap = 3.6e6, fine = 2.2e5;
  function size() {
    W = opt.local ? host.clientWidth : innerWidth; H = opt.local ? host.clientHeight : innerHeight; S = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(cap / (W * H)));
    cv.width = Math.round(W * S); cv.height = Math.round(H * S);
    K = Math.max(1, Math.sqrt(cv.width * cv.height / fine)); FW = Math.round(cv.width / K); FH = Math.round(cv.height / K);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, soft);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FW, FH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, soft, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  size(); addEventListener('resize', size);
  host.insertBefore(cv, host.firstChild);
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); live = false; fail(); });

  var t0 = null, live = true, leaving = null, ptr = { x: W / 2, y: H * 2, tx: W / 2, ty: H * 2 }, held = null;
  addEventListener('pointermove', function (e) {
    var r = opt.local ? host.getBoundingClientRect() : { left: 0, top: 0 }, x = e.clientX - r.left, y = e.clientY - r.top;
    if (ptr.ty > H * 1.5) { ptr.x = x; ptr.y = y; } ptr.tx = x; ptr.ty = y;
  }, { passive: true });
  var ease = function (a, b) { return function (x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; }; };
  var ex = ease(.12, .98), ey = ease(.06, .96), es = ease(.02, .94);
  var sideways = function (a, b, k) { return a + (b - a) * k; };

  function draw(t, out) {
    var small = W < 800, logo = small ? Math.min(132, W * .34) : Math.min(190, H * .21);          // the mark's own diameter
    var nameW = small ? Math.min(W * .80, 420) : Math.min(W * .54, 900), nameH, cx = W / 2, cy = opt.cy || H * (small ? .41 : .38);
    if (opt.local) logo = Math.min(150, W * .30);
    var x = cx, y = cy, d = logo;
    if (leaving && out > 0) { var q = typeof leaving.to === 'function' ? leaving.to() : leaving.to; x = sideways(cx, q.x, ex(out)); y = sideways(cy, q.y, ey(out)); d = sideways(logo, q.d, es(out)); }
    var tw = inked ? nameW / inked : nameW; nameH = tw * NH / NW;
    ptr.x += (ptr.tx - ptr.x) * .08; ptr.y += (ptr.ty - ptr.y) * .08;
    var far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)), dark = root.dataset.theme === 'dark' ? 1 : 0;
    [[silk, fbo, FW, FH, cv.width / FW], [sharp, null, cv.width, cv.height, 1]].forEach(function (pass) {
      var U = pass[0].u;
      gl.useProgram(pass[0].p); gl.bindFramebuffer(gl.FRAMEBUFFER, pass[1]); gl.viewport(0, 0, pass[2], pass[3]);
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uK, pass[4]);
      gl.uniform2f(U.uC0, cx * S, cy * S); gl.uniform2f(U.uC, x * S, y * S); gl.uniform2f(U.uPtr, ptr.x * S, ptr.y * S);
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uOut, out); gl.uniform1f(U.uDark, dark); gl.uniform1f(U.uSize, d * LBOX * S); gl.uniform1f(U.uFar, far * S);
      gl.uniform1f(U.uBadge, opt.badge ? 1 : 0);
      if (!opt.name) gl.uniform4f(U.uName, cx * S, cy * S, 1, 1);
      else gl.uniform4f(U.uName, cx * S, (cy + logo * .5 + nameH * .40 + logo * (small ? .10 : .16)) * S, tw * S, nameH * S);
      gl.uniform1i(U.tLogo, 0); gl.uniform1i(U.tName, 1); gl.uniform1i(U.tSilk, pass[1] ? 0 : 2);   // never read the texture being drawn
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }
  var last = 0, slow = 0;
  function frame(now) {
    if (!live) return;
    if (t0 === null) { t0 = now; if (opt.started) opt.started(); }
    if (last && now - last > 30 && ++slow === 8 && cap > 9e5) { cap *= .5; slow = 0; size(); }      // a struggling machine draws fewer pixels
    last = now;
    if (held) draw(held[0], held[1]);
    else {
      var out = leaving ? Math.min(1, (now - (leaving.at = leaving.at || now)) / leaving.ms) : 0;
      var t = (now - t0) / 1000;
      if (leaving) { if (leaving.from === undefined) leaving.from = t; if (leaving.from < 2.5) t = Math.max(t, leaving.from + (2.5 - leaving.from) * Math.min(1, out * 3.2)); }   // skipped early: the scene hurries to its end
      draw(t, Math.max(out, leaving ? .0015 : 0));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    // to: where the sunburst sits in the page's own mark, {x, y, d} or a function returning that; done: called as it lands
    leave: function (to, done) { leaving = { to: to, ms: 1500 }; setTimeout(done, leaving.ms - 40); return leaving.ms; },
    stop: function () { live = false; removeEventListener('resize', size); var x = gl.getExtension('WEBGL_lose_context'); if (x) setTimeout(function () { x.loseContext(); }, 50); },
    hold: function (t, out, to) { held = t === null ? null : [t, out || 0]; if (to) leaving = { to: to, ms: 1500 }; }   // a still frame, for design review
  };
  }
  window.WHScene = scene;

  var veil = document.querySelector('.arrive');
  if (veil && root.classList.contains('m-gl')) {
    var plain = function () { root.classList.remove('m-gl'); };
    window.WHOpening = scene(veil, { name: true, badge: true, fail: plain, started: function () { root.classList.add('gl-on'); } });
  }
})();
