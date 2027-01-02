/* One studio for every project: the same camera, the same light and the same devices, showing the real screens.
   Each cover plays one short moment of its product, once. The light follows the pointer, or the scroll on a phone.
   Built into assets/js/studio.js with:  npx esbuild studio/studio.src.js --bundle --minify --format=iife --outfile=assets/js/studio.js */
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, Shape, ShapeGeometry, ExtrudeGeometry, PlaneGeometry, BoxGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, PMREMGenerator, TextureLoader, SRGBColorSpace, LinearMipmapLinearFilter,
  Color, AdditiveBlending, DirectionalLight, Euler, BackSide, NoToneMapping, CustomBlending, AddEquation, OneFactor, OneMinusSrcAlphaFactor, ZeroFactor,
} from 'three';

const S = 'assets/img/study/', T = 'assets/img/studio/', E = 'assets/img/early/';
/* what stands in each picture. steps: [when, picture, how it arrives] */
const SETS = {
  nike: [{ k: 'phone', steps: [[0, T + 'nk-ask.webp'], [1.5, T + 'nk-first.webp', 'push'], [3.9, T + 'nk-run.webp', 'push']] }, { k: 'phone', steps: [[0, T + 'nk-plan.webp']] }],
  duolingo: [{ k: 'phone', steps: [[0, S + 'vc-1a.webp'], [1.9, S + 'vc-1b.webp', 'fade'], [3.7, S + 'vc-3b.webp', 'fade']] }, { k: 'phone', steps: [[0, S + 'ema-2b.webp']] }],
  spotify: [{ k: 'phone', steps: [[0, S + 'sp-promos-control.webp'], [1.7, S + 'sp-promos-test.webp', 'wipe']] }, { k: 'phone', steps: [[0, S + 'sp-shortcuts-control.webp'], [2.5, S + 'sp-shortcuts-test.webp', 'wipe']] }],
  instagram: [{ k: 'photo', src: T + 'glasses.webp' }, { k: 'phone', steps: [[0, S + 'ig-camera.webp'], [1.9, S + 'ig-share-story.webp', 'fade']] }],
  etsy: [{ k: 'phone', steps: [[0, S + 'et-ph.webp'], [1.5, S + 'et-ph-print.webp', 'fade'], [3.5, S + 'et-ph-ava.webp', 'fade']] }, { k: 'phone', steps: [[0, S + 'et-ph-dark.webp']] }],
  capitalone: [{ k: 'tablet', steps: [[0, T + 'cx-home.webp'], [1.6, S + 'cx-products.webp', 'push', 2.6], [6.4, T + 'cx-home.webp', 'fade']] }],
  google: [{ k: 'phone', steps: [[0, S + 'gx-item.webp'], [1.5, S + 'gx-choose.webp', 'fade'], [3.5, S + 'gx-swapped.webp', 'push']] }, { k: 'phone', steps: [[0, T + 'gx-order.webp']] }],
  playstation: [{ k: 'tv', steps: [[0, S + 'px-t-menu.webp'], [1.9, E + 'tv.webp', 'fade']] }],
};
/* the part of the square frame that each picture keeps: left, top, width, height */
const SHOTS = /*shots*/{nike: [0.131, 0.063, 0.766, 0.854], duolingo: [0.13, 0.063, 0.768, 0.854], spotify: [0.136, 0.063, 0.755, 0.854], instagram: [0.051, 0.057, 0.958, 0.774], etsy: [0.133, 0.063, 0.761, 0.854], capitalone: [0.082, 0.127, 0.878, 0.733], google: [0.106, 0.061, 0.818, 0.856], playstation: [0.066, 0.197, 0.915, 0.595]}/*end*/;
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);
const rrect = (w, h, r) => {
  const s = new Shape(), x = -w / 2, y = -h / 2, k = r * 0.44;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - r);
  s.lineTo(x, y + r); s.bezierCurveTo(x, y + k, x + k, y, x + r, y);
  return s;
};
const face = (w, h, r) => {
  const g = new ShapeGeometry(rrect(w, h, r), 24), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
/* the room: one big soft light, high on the left, a faint strip on the right, and dark around them */
function room(gl) {
  const s = new Scene(), add = (x, y, z, w, h, v) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(v, v, v), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: new Color(0.05, 0.05, 0.055), side: BackSide })));
  add(-9, 9, 7, 9, 7, 11); add(11, 1, 5, 1.6, 12, 5); add(0, -10, 4, 14, 3, 0.9); add(-12, -1, -6, 3, 12, 3);
  const g = new PMREMGenerator(gl), t = g.fromScene(s, 0.012).texture; g.dispose(); return t;
}
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
/* a screen: two pictures and the way from one to the other. span: how much of a tall picture shows; y: how far it has scrolled */
const FS = `varying vec2 v;uniform sampler2D a,b;uniform float m,how,dim;uniform vec2 sa,sb;
vec3 P(sampler2D t,vec2 s,vec2 u){return texture2D(t,vec2(u.x,1.-s.x-(1.-clamp(u.y,0.,1.))*s.y)).rgb;}
void main(){vec3 c;if(how<.5)c=mix(P(a,sa,v),P(b,sb,v),m);
else if(how<1.5){float x=v.x-(1.-m);c=x>=0.?P(b,sb,vec2(x,v.y)):mix(P(a,sa,vec2(v.x+m*.28,v.y)),vec3(0.),m*.35);}
else{float e=smoothstep(0.,.22,m*1.22-(1.-v.y));c=mix(P(a,sa,v),P(b,sb,v),e);}
gl_FragColor=vec4(c*dim,1.);
#include <colorspace_fragment>
}`;
const SH = `varying vec2 v;uniform vec2 z;uniform float r,s,k;
float f(vec2 p){vec2 q=abs(p)-z*.5+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 p=(v-.5)*(z+s*4.);float d=f(p);float a=k*(1.-smoothstep(-s,s*1.25,d));gl_FragColor=vec4(0.,0.,0.,a*a/k);}`;

export function studio(name, canvas, opt = {}) {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: !!opt.keep, powerPreference: 'low-power' });
  gl.toneMapping = NoToneMapping; gl.setClearColor(0, 0);
  const scene = new Scene(), cam = new PerspectiveCamera(17, 1, 1, 60), all = new Group(), set = SETS[name], maxA = gl.capabilities.getMaxAnisotropy();
  cam.position.set(0, 0, 23.4); scene.add(all); scene.environment = room(gl);
  const sun = new DirectionalLight(0xffffff, 0.5); sun.position.set(-5, 7, 8); scene.add(sun);
  const load = new TextureLoader(), cache = {};
  const tex = (src) => cache[src] || (cache[src] = new Promise((ok, no) => load.load(src, (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = maxA; t.minFilter = LinearMipmapLinearFilter; ok(t); }, 0, no)));
  const metal = new MeshStandardMaterial({ color: 0xb4b2b0, metalness: 1, roughness: 0.24, envMapIntensity: 1.15 });
  const bezel = new MeshStandardMaterial({ color: 0x050506, metalness: 0, roughness: 0.3, envMapIntensity: 0.25 });
  const glass = () => new MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: 0.06, envMapIntensity: opt.glass ?? 0.34, transparent: true, blending: AdditiveBlending, depthWrite: false });
  const KIND = { phone: [0, 4.5, 0.075, 0.3, 0.3], tablet: [5.7, 0, 0.16, 0.16, 0.2], tv: [6.2, 0, 0.07, 0.03, 0.18] };
  const screens = []; let end = 0;
  const ready = Promise.all(set.map(async (d, i) => {
    const g = new Group(); g.userData.i = i; all.add(g);
    if (d.k === 'photo') {
      const t = await tex(d.src), h = 3.5, w = (h * t.image.width) / t.image.height, m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t, transparent: true })); g.add(m);
      g.userData = { i, w, h, photo: 1 }; return g;
    }
    const pics = await Promise.all(d.steps.map((s) => tex(s[1]))), a0 = pics[0].image.width / pics[0].image.height, K = KIND[d.k];
    const h = K[1] || K[0] / a0, w = K[0] || h * a0, b = K[2], r = K[3], D = K[4], W = w + b * 2, H = h + b * 2, R = r + b;
    const body = new Mesh(new ExtrudeGeometry(rrect(W - 0.02, H - 0.02, R), { depth: D - 0.1, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 8, curveSegments: 28 }), metal); body.position.z = -D + 0.05; g.add(body);
    const edge = new Mesh(face(W, H, R), bezel); edge.position.z = 0.002; g.add(edge);
    const u = { a: { value: pics[0] }, b: { value: pics[0] }, m: { value: 0 }, how: { value: 0 }, dim: { value: 1 }, sa: { value: 0 }, sb: { value: 0 } };
    const shows = pics.map((p) => Math.min(1, p.image.width / p.image.height / a0)); // a taller picture shows its top first, and can scroll
    u.sa.value = [0, shows[0]]; u.sb.value = [0, shows[0]];
    const scr = new Mesh(face(w, h, r), new ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS })); scr.position.z = 0.006; g.add(scr);
    const gls = new Mesh(face(W, H, R), glass()); gls.position.z = 0.02; gls.renderOrder = 3; g.add(gls);
    if (d.k === 'phone') for (const [sx, y, l] of [[1, 0.75, 0.62], [-1, 1.15, 0.34], [-1, 0.62, 0.34], [-1, 1.62, 0.18]]) { const q = new Mesh(new BoxGeometry(0.035, l, 0.1), metal); q.position.set(sx * (W / 2 + 0.03), y, -D / 2); g.add(q); }
    if (opt.shadow !== 0) { const sz = 0.42, sh = new Mesh(new PlaneGeometry(W + sz * 4, H + sz * 4), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { z: { value: [W, H] }, r: { value: R }, s: { value: sz }, k: { value: opt.shadow ?? 0.34 } }, vertexShader: VS, fragmentShader: SH })); sh.position.set(0.3, -0.42, -0.75); sh.renderOrder = -1; g.add(sh); }
    for (const s of d.steps) end = Math.max(end, s[0] + 0.9 + (s[3] ? s[3] + 0.5 : 0));
    screens.push({ d, pics, u, shows }); g.userData = { i, w: W, h: H }; return g;
  })).then((gs) => {
    gs.sort((a, b) => a.userData.i - b.userData.i);
    if (gs.length === 2) {
      // side by side, never one over the other: the near one lower, the far one higher
      const [p, q] = gs, gap = 0.46, W = p.userData.w + q.userData.w + gap;
      p.position.set(-W / 2 + p.userData.w / 2, -0.42, 0.35); q.position.set(W / 2 - q.userData.w / 2, 0.42, -0.35);
    }
    all.userData.fit = 1; return gs;
  });
  const pose = (x, y, intro) => {
    all.rotation.set(0.13 - y * 0.05, -0.4 + x * 0.09 - (1 - intro) * 0.5, 0.055);
    all.position.y = (1 - intro) * -0.7;
    scene.environmentRotation = new Euler(y * 0.35, x * 0.75 + (1 - intro) * 1.4, 0);
  };
  const at = (t) => screens.forEach(({ d, pics, u, shows }) => {
    let n = 0; d.steps.forEach((s, i) => { if (t >= s[0]) n = i; });
    const s = d.steps[n], p = Math.max(0, n - 1); u.a.value = pics[p]; u.b.value = pics[n]; u.sa.value = [0, shows[p]];
    u.how.value = { fade: 0, push: 1, wipe: 2 }[s[2]] || 0; u.m.value = n ? ease((t - s[0]) / (s[2] === 'push' ? 0.85 : s[2] === 'wipe' ? 1.1 : 0.55)) : 1;
    u.sb.value = [s[3] ? ease((t - s[0] - 1.1) / s[3]) * (1 - shows[n]) * (opt.far ?? 0.62) : 0, shows[n]];
  });
  const size = (w, h, dpr) => { gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; if (opt.crop) { const [x, y, a, b] = SHOTS[name], N = w / a; cam.aspect = 1; cam.setViewOffset(N, N, x * N, y * N, a * N, b * N); } cam.updateProjectionMatrix(); };
  /* from the last picture back to the first one, before the moment plays */
  const rewind = (m) => { at(99); screens.forEach(({ pics, u, shows }) => { const n = pics.length - 1; if (!n) return; u.a.value = pics[n]; u.sa.value = u.sb.value; u.b.value = pics[0]; u.sb.value = [0, shows[0]]; u.how.value = 0; u.m.value = ease(m); }); };
  return { ready, pose, at, rewind, size, draw: () => gl.render(scene, cam), get end() { return end; }, off: () => { gl.dispose(); gl.forceContextLoss(); }, all, gl, scene };
}
export { SETS, SHOTS };
