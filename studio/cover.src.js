/* The cover's picture, live. It takes the place of the still, which was taken with the same camera, so nothing is seen to change.
   It plays its moment once and rests on the picture it started from. After that only the light moves: with the pointer, or with the scroll on a phone.
   Nothing is drawn while nothing moves or while the cover is off the page. Without WebGL, with reduced motion or on a data saver, the still stays. */
import { studio } from './studio.src.js';
(function () {
  const box = document.querySelector('.cover [data-studio]'), img = box && box.querySelector('img');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), hover = matchMedia('(hover: hover) and (pointer: fine)');
  if (!box || calm.matches || (navigator.connection && navigator.connection.saveData)) return;
  const cv = document.createElement('canvas'); cv.className = 'live'; cv.setAttribute('aria-hidden', 'true');
  let st, w = 0, h = 0, x = 0, y = 0, tx = 0, ty = 0, t = 0, last = 0, raf = 0, seen = true, live = false;
  const HOLD = 0.5, BACK = 0.7, REST = 0.9;   // on the finished picture, back to the first one, and a moment there
  try { st = studio(box.dataset.studio, cv, { crop: 1, shadow: 0 }); } catch (e) { return; }
  const fit = () => {
    const r = box.offsetWidth, q = box.offsetHeight; if (!r || (r === w && q === h && live)) return;
    w = r; h = q; st.size(w, h, Math.min(devicePixelRatio || 1, 2)); wake();
  };
  const aim = () => { if (!hover.matches) { const k = Math.min(1, Math.max(0, scrollY / innerHeight)); tx = k * 1.5; ty = k * 1.1; wake(); } };
  const frame = (now) => {
    raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (!seen || document.hidden) return;
    const k = 1 - Math.exp(-dt * 4.2); x += (tx - x) * k; y += (ty - y) * k;
    const all = HOLD + BACK + REST + st.end, busy = t < all; if (busy) t += dt;
    if (t < HOLD) st.at(99); else if (t < HOLD + BACK) st.rewind((t - HOLD) / BACK); else st.at(busy ? t - HOLD - BACK - REST : 99);
    st.pose(x, y, 1); st.draw();
    if (!live) { live = true; box.classList.add('is-live'); }
    if (busy || Math.abs(tx - x) + Math.abs(ty - y) > 0.002) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && st) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { box.classList.remove('is-live'); cv.remove(); if (st) st.off(); st = null; };
  st.ready.then(() => {
    box.appendChild(cv); fit();
    new ResizeObserver(fit).observe(box);
    new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }).observe(box);
    addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || !seen) return; tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; wake(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { tx = ty = 0; wake(); });
    addEventListener('scroll', aim, { passive: true });
    document.addEventListener('visibilitychange', wake);
    cv.addEventListener('webglcontextlost', stop);
    calm.addEventListener('change', () => { if (calm.matches) stop(); });
  }, stop);
})();
