/* wesleyhaines.com: the first-visit opening.
   A WebGL scene in three acts. (1) Air: wide, soft gradients of light bloom and drift, and the sunburst gathers out of the haze,
   one W after another. (2) The name comes into focus below it. (3) When the page is ready the light parts from the middle in one
   broad, feathered breath, and the mark travels home.
   Everything is drawn at the screen's own resolution: the gradients per pixel, the mark and name as textures made at exactly the
   size they are shown. site.js decides when to leave. Without WebGL 2, or if anything fails, the simpler CSS opening plays.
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
uniform vec2 uRes, uC0, uC, uPtr; uniform float uT, uOut, uDark, uSize, uFar; uniform vec4 uName; uniform sampler2D tLogo, tName; uniform float uBadge;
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
// the light itself: a few very wide pools of color, leaning into one another and drifting slowly. No edges anywhere.
vec3 air(vec2 p, float t){
  p+=.20*vec2(sn(p*.55+vec2(t*.07,3.1)),sn(p*.55+vec2(7.4,-t*.06)));
  vec4 w; vec2 q;
  q=p-vec2(-.62+.10*sin(t*.23),-.34+.06*cos(t*.19)); w.x=exp(-dot(q,q)*1.5);
  q=p-vec2( .66+.08*cos(t*.21),-.26+.08*sin(t*.17)); w.y=exp(-dot(q,q)*1.7);
  q=p-vec2( .34+.12*sin(t*.16), .52+.05*cos(t*.25)); w.z=exp(-dot(q,q)*1.9);
  q=p-vec2(-.50+.10*cos(t*.18), .48+.07*sin(t*.22)); w.w=exp(-dot(q,q)*1.6);
  float wb=.42;
  vec3 L=(vec3(.985,.984,1.)*wb+vec3(.83,.81,1.)*w.x+vec3(1.,.82,.93)*w.y+vec3(1.,.88,.80)*w.z+vec3(.76,.93,.97)*w.w)/(wb+w.x+w.y+w.z+w.w);
  vec3 D=(vec3(.012,.010,.030)*wb*1.3+vec3(.10,.13,.56)*w.x+vec3(.40,.12,.58)*w.y+vec3(.52,.14,.30)*w.z+vec3(.06,.24,.44)*w.w)/(wb*1.3+w.x+w.y+w.z+w.w);
  float veil=.5+.5*sn(vec2(p.x*.35+t*.03,p.y*.9-t*.04));            // a breath of brightness moving through, like light in mist
  return mix(L+vec3(.030)*veil,D*(.72+.36*veil),uDark);
}
float tap(sampler2D s, vec2 uv, float lod){ vec2 e=step(vec2(0.),uv)*step(uv,vec2(1.)); return textureLod(s,uv,lod).a*e.x*e.y; }
// sharp at rest (one texel to a pixel); softened with a ring of taps while it is still haze
float soft(sampler2D s, vec2 uv, float lod){
  lod=max(lod,0.); if(lod<.2) return tap(s,uv,lod);
  vec2 w=exp2(lod)*.6/vec2(textureSize(s,0)); float l=max(lod-.5,0.), a=tap(s,uv,l)*2.;
  for(int i=0;i<6;i++){ float k=float(i)*1.0472; a+=tap(s,uv+w*vec2(cos(k),sin(k)),l); }
  return a/8.;
}
`;
  var FRAG = `void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y); float M=min(uRes.x,uRes.y), t=uT;
  vec2 c0=uRes*.5, p=(px-c0)/mix(M,max(uRes.x,uRes.y),.55); vec2 d0=(px-uC0)/M; float d=length(d0);
  vec3 paper=vec3(1.-uDark), ink=vec3(uDark);

  // act 1: light blooms outward from the middle, very gently following the pointer
  vec2 pd=(px-uPtr)/M; p+=pd*.05*exp(-dot(pd,pd)*5.);
  vec3 c=air(p,t+2.);
  c=mix(paper,c,smoothstep(0.,1.,t*.95-length(p)*.35));
  float form=outE((t-.1)/1.6), pulse=exp(-pow((d-(t-1.3)*.55)*3.2,2.))*step(1.3,t)*exp(-(t-1.3)*1.3);
  float halo=exp(-d*d*9.);                                             // the haze the mark gathers from, and the calm it rests in
  c=mix(c,mix(vec3(1.),vec3(.34,.30,.72),uDark),halo*mix(.62,.34,uDark)*(1.-.55*form)+pulse*mix(.34,.16,uDark));
  c=mix(c,mix(vec3(.992,.990,1.),vec3(.030,.024,.070),uDark),exp(-dot(d0*vec2(.8,1.),d0*vec2(.8,1.))*5.)*.40*form);

  // act 2: the name comes into focus, left to right
  float nk=log2(2048./float(textureSize(tName,0).x));
  vec2 nuv=(px-uName.xy)/uName.zw+.5; float nx=sat((nuv.x-.2)/.6), np=outE((t-1.15-nx*.45)/1.15), nq=1.-np, cov=0.;
  if(t>1.1&&uOut<.4&&abs(nuv.y-.5)<.6) cov=soft(tName,nuv-vec2(0.,nq*.10),nq*5.4-nk)*smoothstep(0.,.6,np)*(1.-smoothstep(.04,.30,uOut));
  vec3 tint=mix(mix(vec3(.46,.40,.86),vec3(.88,.46,.66),nx),mix(vec3(.70,.76,1.),vec3(1.,.78,.92),nx),uDark);
  c=mix(c,mix(ink,tint,nq*.9),sat(cov));

  // act 3: the light parts from the middle in one wide, feathered breath
  float a=1.;
  if(uOut>0.){ float go=ioE(uOut), Ro=go*(uFar/M+.75)-.55; a=smoothstep(Ro,Ro+.55,d+.05*sn(d0*1.1+t*.15)); a*=1.-smoothstep(.80,1.,uOut); }
  vec4 col=vec4(sat(c),1.)*a;

  // the mark: each W arrives in turn, turning a little and coming out of the haze
  float lt=float(textureSize(tLogo,0).x), lk=log2(1024./lt), lm=max(0.,log2(lt/uSize));   // lm: smooth, not jagged, as it shrinks
  vec2 l=(px-uC)/uSize; float lr=length(l), an=fract(atan(l.y,l.x)/TAU+.25+.0625), lf=outE((t-.25-an*.55)/1.25), lq=1.-lf, lc=0.;
  float spin=lq*.7+(uOut>0.?-TAU*.125*ioE(uOut*1.02):0.);
  if(lr<.8) lc=soft(tLogo,rot(spin)*l/(1.+lq*.35)+.5,max(lq*6.-lk,0.)+lm)*smoothstep(0.,.5,lf);
  float badge=uBadge*smoothstep(.60,.96,uOut);
  if(badge>0.){   // and becomes the round badge it lands on
    float br=.457*mix(.62,1.,badge), w=fwidth(lr)*1.2, disc=(1.-smoothstep(br-w,br+w,lr))*badge;
    vec3 bc=mix(mix(vec3(.706,.647,.906),vec3(.839,.706,.867),sat(l.y*1.1+.5)),vec3(1.,.725,.682),uDark);
    bc=mix(bc,vec3(1.),smoothstep(br-.024,br-.024+w*2.,lr));
    col=mix(col,vec4(bc,1.),disc);
  }
  vec3 mc=mix(mix(ink,mix(vec3(.52,.46,.90),vec3(.80,.80,1.),uDark),lq*.9),vec3(1.),badge); lc=sat(lc);
  col=vec4(mix(col.rgb,mc,lc),max(col.a,lc));                          // premultiplied: the mark over whatever is left of the light
  // two-sided noise of one step, so the gradients never band
  vec2 sd=gl_FragCoord.xy; float n1=fract(sin(dot(sd,vec2(12.9898,78.233)))*43758.5453), n2=fract(sin(dot(sd,vec2(39.346,11.135)))*24634.634);
  col.rgb+=(n1+n2-1.)/255.*1.2*col.a;
  o=vec4(max(col.rgb,0.),col.a);
}`;

  function compile(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var NAMES = ['uRes', 'uC0', 'uC', 'uPtr', 'uT', 'uOut', 'uDark', 'uSize', 'uFar', 'uName', 'uBadge', 'tLogo', 'tName'];
  function program(body) {
    var p = gl.createProgram(), u = {};
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, HEAD + body)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    NAMES.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return { p: p, u: u };
  }
  var scn;
  try { scn = program(FRAG); }
  catch (e) { if (window.console) console.warn('Opening: using the simple version.', e.message); return fail(); }
  gl.bindVertexArray(gl.createVertexArray());

  var made = [];
  function texture(unit, canvas) {
    if (made[unit]) gl.deleteTexture(made[unit]);
    var t = made[unit] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function half(c) {
    var d = sheet(c.width / 2, c.height / 2), x = d.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'low';   // exactly half: each pixel is the mean of four
    x.drawImage(c, 0, 0, d.width, d.height); return d;
  }
  var LBOX = 2;                        // the mark fills half of its texture, leaving room for its haze
  var W, H, S, cap = 9e6, box = {};    // box: where things sit, in CSS px
  var ready = false;                   // the typeface is in
  function size() {
    W = opt.local ? host.clientWidth : innerWidth; H = opt.local ? host.clientHeight : innerHeight;
    S = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(cap / (W * H)));          // the screen's own resolution
    cv.width = Math.round(W * S); cv.height = Math.round(H * S); S = cv.width / W;
    // a small lockup, centered as one: mark, a gap, the name
    var small = W < 800, logo = opt.local ? Math.min(120, W * .26) : small ? 72 : 84, font = small ? 46 : 54, gap = small ? 18 : 22;
    var tall = opt.name ? logo + gap + font * .80 : logo, top = (opt.cy || H / 2) - tall / 2;
    box = { logo: logo, cx: W / 2, cy: top + logo / 2, font: font, base: top + logo + gap + font * .74 };
    // both drawn at exactly the pixels they cover, so neither is ever scaled at rest
    var n = Math.max(2, Math.round(logo * LBOX * S / 2) * 2), c = sheet(n * 4, n * 4), x = c.getContext('2d');
    x.translate(n, n); x.scale(n / 32, n / 32); x.fill(new Path2D(LOGO)); texture(0, half(half(c))); box.tex = n / S;   // drawn at 4x and halved twice: the browser's own edges are stepped
    if (opt.name && ready) {
      var f = font * S, w = Math.round(f * 7.2), h = Math.round(f * 3); c = sheet(w, h); x = c.getContext('2d');
      x.font = 'italic 400 ' + f + 'px "Instrument Serif", Georgia, serif';
      if ('letterSpacing' in x) x.letterSpacing = -.04 * f + 'px';
      var m = x.measureText('Wesley Haines'), l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, by = Math.round(h * .58);
      x.fillText('Wesley Haines', Math.round((w - (l + r)) / 2 + l), by); texture(1, c);
      box.name = [w / S, h / S, box.base - (by - h / 2) / S];
    } else texture(1, sheet(4, 4));
  }
  size(); addEventListener('resize', size);
  var put = function () { if (!ready) { ready = true; size(); } };
  if (opt.name) { (document.fonts && document.fonts.load ? document.fonts.load('italic 400 100px "Instrument Serif"', 'Wesley Haines') : Promise.resolve()).then(put, put); setTimeout(put, 900); }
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
    var U = scn.u, cx = box.cx, cy = box.cy, x = cx, y = cy, d = box.logo;
    if (leaving && out > 0) { var q = typeof leaving.to === 'function' ? leaving.to() : leaving.to; x = sideways(cx, q.x, ex(out)); y = sideways(cy, q.y, ey(out)); d = sideways(box.logo, q.d, es(out)); }
    else { x = Math.round(x * S) / S; y = Math.round(y * S) / S; }                       // at rest, on whole pixels
    ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06;
    gl.useProgram(scn.p); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform2f(U.uC0, cx * S, cy * S); gl.uniform2f(U.uC, x * S, y * S); gl.uniform2f(U.uPtr, ptr.x * S, ptr.y * S);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uOut, out); gl.uniform1f(U.uDark, root.dataset.theme === 'dark' ? 1 : 0); gl.uniform1f(U.uBadge, opt.badge ? 1 : 0);
    gl.uniform1f(U.uSize, d / box.logo * box.tex * S); gl.uniform1f(U.uFar, Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * S);
    var n = box.name || [1, 1, -9999]; gl.uniform4f(U.uName, Math.round(cx * S), Math.round(n[2] * S), n[0] * S, n[1] * S);
    gl.uniform1i(U.tLogo, 0); gl.uniform1i(U.tName, 1);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  var last = 0, slow = 0;
  function frame(now) {
    if (!live) return;
    if (t0 === null) { t0 = now; if (opt.started) opt.started(); }
    if (last && now - last > 30 && ++slow === 8 && cap > 2.5e6) { cap *= .6; slow = 0; size(); }      // a struggling machine draws fewer pixels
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
