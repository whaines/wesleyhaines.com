/* wesleyhaines.com: the dotted paper behind Home, the same in every layout of it.
   The dots are in the stylesheet, so the paper is there without this script. This draws the same ones, only when something changes, so that
   the browser has no mask to work out on every frame, and lets them swell under the pointer and run outward from whatever is put down on
   Canvas. Home draws its own; its other layouts (home-views.js) draw theirs. */
window.homePaper = function (grid) {
  var root = document.documentElement, W = 0, H = 0, D = 1, gap = 32, ox = 0, oy = 0, was = '', busy = false, ink = '', worn = '', last = 0, dots = null;
  var s = { x: 0, y: 0, o: 0 }, R = 120, g = grid.getContext('2d');
  function dot(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // one dot of the paper, to be repeated
  function tile(c) {
    var t = document.createElement('canvas'), k = t.getContext('2d'); t.width = t.height = gap * D;
    k.fillStyle = c; k.beginPath(); k.arc(gap * D / 2, gap * D / 2, 1.2 * D, 0, 7); k.fill(); return g.createPattern(t, 'repeat');
  }
  // every dot within r of a point
  function each(x, y, r, f) {
    for (var i = Math.ceil((x - r - ox) / gap); i * gap + ox < x + r; i++)
      for (var j = Math.ceil((y - r - oy) / gap); j * gap + oy < y + r; j++) f(i * gap + ox, j * gap + oy, Math.hypot(i * gap + ox - x, j * gap + oy - y));
  }
  return {
    size: function () {
      var vh = innerHeight, phone, wide;
      W = root.clientWidth; phone = W < 800; wide = W >= 1000 || (W >= 760 && W > vh * 1.12);
      H = Math.max(vh, phone ? 620 : wide ? 660 : 760); D = (devicePixelRatio || 1) >= 1.75 ? 2 : 1;
      // the first dot is at the corner of Canvas's paper, so that its boxes start on one
      gap = phone ? 28 : 32; ox = phone ? 16 : wide ? Math.round(Math.max(18, Math.min(34, W * .018))) : 24; oy = phone ? 76 : W > 1500 ? 94 : 82;
      grid.style.height = H + 'px'; grid.style.backgroundSize = gap + 'px ' + gap + 'px';
      grid.style.backgroundPosition = (ox % gap) - gap / 2 + 'px ' + ((oy % gap) - gap / 2) + 'px';
      grid.width = Math.round(W * D); grid.height = Math.round(H * D); was = worn = '';
    },
    // on: someone is pointing at (x, y). ring: something was put down there. Answers whether there is more to come.
    draw: function (now, x, y, on, ring) {
      ring = ring && now - ring.t < 900 ? ring : null;
      if (s.o < .02 && on) { s.x = x; s.y = y; }
      var f = Math.min(6, Math.max(0, now - last) / 16.7), k = 1 - Math.pow(.76, f); last = now;   // the same pace on any screen
      s.x += (x - s.x) * k; s.y += (y - s.y) * k; s.o += ((on ? 1 : 0) - s.o) * (1 - Math.pow(.88, f));
      if (worn !== (root.dataset.theme || 'light')) { worn = root.dataset.theme || 'light'; var c = getComputedStyle(grid); ink = c.color; dots = tile(c.getPropertyValue('--dot')); }
      var id = [Math.round(s.x), Math.round(s.y), s.o.toFixed(2), worn].join();
      if (id === was && !ring && !busy) return false;
      was = id; busy = !!ring;
      var px = ((ox % gap) - gap / 2) * D, py = ((oy % gap) - gap / 2) * D;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, grid.width, grid.height);
      g.translate(px, py); g.fillStyle = dots; g.fillRect(-px, -py, grid.width, grid.height);
      g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = ink;
      if (s.o > .02) each(s.x, s.y, R, function (cx, cy, d) { d /= R; if (d < 1) dot(cx, cy, 1 + 1.7 * s.o * (1 - d * d) * (1 - d * d)); });
      if (ring) {
        var a = (now - ring.t) / 900, far = ring.r + 260 * (1 - Math.pow(1 - a, 3));
        each(ring.x, ring.y, far + 60, function (cx, cy, d) { d = Math.abs(d - far) / 46; if (d < 1) dot(cx, cy, 1 + 1.9 * (1 - d) * (1 - a)); });
      }
      // it thins out towards the foot of the page
      var fade = g.createLinearGradient(0, H * .82, 0, H); fade.addColorStop(0, 'transparent'); fade.addColorStop(1, '#000');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, H * .82, W, H * .18 + 1); g.globalCompositeOperation = 'source-over';
      grid.classList.add('is-drawn');
      return true;
    }
  };
};
(function () {   // Home itself: drawn only while a mouse is moving over it
  var grid = document.querySelector('body.home > .paper'), root = document.documentElement;
  if (!grid || !grid.getContext) return;
  var paper = homePaper(grid), x = 0, y = 0, on = false, going = false;
  function run() { if (!going) { going = true; requestAnimationFrame(step); } }
  function step(now) { going = false; if (paper.draw(now, x, y, on, null)) run(); }
  function size() { paper.size(); run(); }
  size(); addEventListener('resize', size);
  new MutationObserver(run).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; on = !root.classList.contains('has-views'); x = e.clientX; y = e.clientY + scrollY; run(); }, { passive: true });
  root.addEventListener('mouseleave', function () { on = false; run(); });
})();
