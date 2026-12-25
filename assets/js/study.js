/* wesleyhaines.com: the case study inside a project page: the section row at the top, tabs, before and after, the process drawers,
   flows that can be dragged, pictures at full size, and the charts. No libraries. */
(function () {
  'use strict';
  if (!document.querySelector('.study')) return;
  var root = document.documentElement, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- The section row, and links within the page ---------- */
  function go(id, focus) {
    var el = document.getElementById(id); if (!el) return;
    el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    if (focus) { el.tabIndex = -1; el.focus({ preventScroll: true }); el.style.outline = 'none'; }
  }
  function initNav() {
    var study = $('.study'), nav = $('.st-nav'); if (!study || !nav) return;
    var btn = $('.st-nav__btn', nav), name = $('.st-nav__name', nav), links = $$('a', nav), glide = $('.st-nav__glide', nav), now = -1, wait = false;
    var parts = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
    var shut = function (back) { nav.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus(); };
    function mark(i) {
      if (i !== now) { now = i; links.forEach(function (a, j) { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); name.textContent = links[i].textContent; }
      var a = links[i]; glide.style.width = a.offsetWidth + 'px'; glide.style.transform = 'translateX(' + a.parentNode.offsetLeft + 'px)';
    }
    function look() {
      wait = false;
      var r = study.getBoundingClientRect(), line = innerHeight * .4, on = r.top < line && r.bottom > line, at = 0;
      if (nav.classList.contains('is-on') !== on) { nav.classList.toggle('is-on', on); root.classList.toggle('in-study', on); if (!on) shut(); }
      parts.forEach(function (p, i) { if (p && p.getBoundingClientRect().top <= line) at = i; });
      mark(at);
    }
    var ask = function () { if (!wait) { wait = true; requestAnimationFrame(look); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); look();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ask);
    btn.addEventListener('click', function () { var on = !nav.classList.contains('is-open'); nav.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', String(on)); if (on) links[Math.max(0, now)].focus({ preventScroll: true }); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) shut(); });
    nav.addEventListener('focusout', function (e) { if (e.relatedTarget && !nav.contains(e.relatedTarget)) shut(); });
    nav.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { e.stopPropagation(); shut(true); return; }
      var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], i = links.indexOf(document.activeElement);
      if (d && i >= 0) { e.preventDefault(); links[(i + d + links.length) % links.length].focus({ preventScroll: true }); }
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.st-nav a, .study a[href^="#"], a[href="#case-study"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); shut(); go(a.hash.slice(1), e.detail === 0);
    });
  }

  /* ---------- Tabs. data-tabs="fade" keeps every panel in the layout, so the height never jumps ---------- */
  function initTabs() {
    $$('[data-tabs]').forEach(function (root) {
      var fade = root.getAttribute('data-tabs') === 'fade';
      var tabs = $$('[role="tab"]', root);
      var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

      function select(i, focus) {
        tabs.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          var p = panels[j];
          if (!p) return;
          if (fade) {
            p.setAttribute('aria-hidden', String(!on));
            if ('inert' in p) p.inert = !on;
          } else {
            p.hidden = !on;
          }
        });
        if (focus) tabs[i].focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(i); });
        t.addEventListener('keydown', function (e) {
          var k = e.key, n = tabs.length, next = null;
          if (k === 'ArrowRight' || k === 'ArrowDown') next = (i + 1) % n;
          else if (k === 'ArrowLeft' || k === 'ArrowUp') next = (i - 1 + n) % n;
          else if (k === 'Home') next = 0;
          else if (k === 'End') next = n - 1;
          if (next !== null) { e.preventDefault(); select(next, true); }
        });
      });
      var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
      select(start < 0 ? 0 : start);
    });
  }

  /* ---------- Before and after: one at a time on phones ---------- */
  function initCompare() {
    $$('.st-compare').forEach(function (root) {
      var buttons = $$('.st-seg button', root);
      var cols = $$('.st-compare__col', root);
      function show(i) {
        buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
        cols.forEach(function (c, j) { if (i === j) c.removeAttribute('data-hidden'); else c.setAttribute('data-hidden', ''); });
      }
      buttons.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
      show(Math.max(0, buttons.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; })));
    });
  }

  /* ---------- The process ---------- */
  function initExpanders() {
    $$('.st-expand').forEach(function (btn) {
      var region = document.getElementById(btn.getAttribute('aria-controls')); if (!region) return;
      var label = $('.st-expand__label', btn), shut = label.textContent, open = btn.getAttribute('data-open-label') || 'Hide the process';
      region.hidden = true;
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-expanded') !== 'true', top = btn.getBoundingClientRect().top;
        btn.setAttribute('aria-expanded', String(on)); region.hidden = !on; label.textContent = on ? open : shut;
        scrollBy({ top: btn.getBoundingClientRect().top - top, behavior: 'instant' });   // the button stays under the pointer
        window.dispatchEvent(new Event('scroll'));
      });
    });
  }


  /* ---------- Drag to look around (mouse; touch scrolls by itself) ---------- */
  function dragPan(el) {
    var startX, startY, left, top, moved = false, active = false;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      active = true; moved = false;
      startX = e.clientX; startY = e.clientY; left = el.scrollLeft; top = el.scrollTop;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', function (e) {
      if (!active) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) + Math.abs(dy) > 3) { moved = true; el.classList.add('is-dragging'); }
      el.scrollLeft = left - dx; el.scrollTop = top - dy;
    });
    function end(e) {
      if (!active) return;
      active = false; el.classList.remove('is-dragging');
      if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
    /* ---------- A picture at full size ---------- */
  function initBox() {
    var open = null, box = document.createElement('div');
    box.className = 'st-box'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="st-box__bar"><span></span><button class="st-box__close" type="button" aria-label="Close"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m3 3 12 12M15 3 3 15"/></svg></button></div><div class="st-box__body" tabindex="0"><img alt=""></div>';
    document.body.appendChild(box);
    var title = $('span', box), shut = $('button', box), body = $('.st-box__body', box), img = $('img', box);
    dragPan(body);
    function close() {
      if (!open) return;
      var back = open; open = null; box.classList.remove('is-on'); root.classList.remove('st-lock');
      setTimeout(function () { if (!open) { box.hidden = true; img.removeAttribute('src'); } }, still ? 0 : 350);
      back.focus({ preventScroll: true });
    }
    shut.addEventListener('click', close);
    body.addEventListener('click', function (e) { if (e.target === body) close(); });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === shut ? body : shut).focus(); }
    }, true);
    $$('[data-zoom]').forEach(function (t) {
      t.addEventListener('click', function () {
        var from = $('img', t) || document.getElementById(t.getAttribute('data-zoom'));
        open = t; img.src = from.currentSrc || from.src; img.alt = from.alt; title.textContent = t.getAttribute('data-title') || ''; box.setAttribute('aria-label', title.textContent || 'Full-size picture');
        var w = +t.getAttribute('data-width') || from.naturalWidth;
        img.style.width = Math.max(Math.min(w, 1680), innerWidth < 800 ? Math.min(w, 900) : 0) + 'px';
        box.classList.toggle('is-ground', !!t.closest('.st-ground') || !!t.closest('.st-flow__bar'));
        box.hidden = false; root.classList.add('st-lock'); void box.offsetWidth; box.classList.add('is-on'); shut.focus({ preventScroll: true });
        body.scrollTop = 0; body.scrollLeft = 0;
      });
    });
  }

  /* ---------- Line charts: crosshair, readout, names at the line ends and a table of the same numbers ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, parent) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function fmt(v, unit) { return (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '') + (unit || ''); }

  function initCharts() {
    $$('.st-chart[data-chart]').forEach(function (fig) {
      var data;
      try { data = JSON.parse($('script[type="application/json"]', fig).textContent); } catch (e) { return; }
      var plot = $('.st-chart__plot', fig);
      var tip = document.createElement('div');
      tip.className = 'st-tooltip';
      tip.setAttribute('aria-hidden', 'true');
      plot.appendChild(tip);

      var xs = data.x.ticks;
      // Optional names for ticks: x.labels on the axis, x.names in the tooltip and table
      var tickName = function (i, full) {
        var list = (full && data.x.names) || data.x.labels;
        return list ? list[i] : (data.x.prefix || '') + xs[i];
      };
      var valueAt = function (s, x) {
        for (var i = 0; i < s.points.length; i++) if (s.points[i][0] === x) return s.points[i][1];
        return null;
      };

      // Table view, built from the same data
      var table = $('table', fig);
      if (table) {
        var thead = '<thead><tr><th scope="col">' + data.x.label + '</th>' +
          data.series.map(function (s) { return '<th scope="col">' + s.name + '</th>'; }).join('') + '</tr></thead>';
        var rows = xs.map(function (x, i) {
          return '<tr><th scope="row">' + tickName(i, true) + '</th>' +
            data.series.map(function (s) { return '<td>' + fmt(valueAt(s, x), data.y.unit) + '</td>'; }).join('') + '</tr>';
        }).join('');
        table.innerHTML = thead + '<tbody>' + rows + '</tbody>';
      }

      var state = { idx: null, geo: null };
      var root = null;

      function draw() {
        var W = Math.max(280, plot.clientWidth);
        var narrow = W < 560;
        var H = Math.round(Math.min(400, Math.max(260, W * 0.46)));
        var m = { t: 34, r: narrow ? 64 : 112, b: 34, l: 44 };
        var iw = W - m.l - m.r, ih = H - m.t - m.b;
        var x0 = data.x.min, x1 = data.x.max, y0 = data.y.min, y1 = data.y.max;
        var X = function (v) { return m.l + (v - x0) / (x1 - x0) * iw; };
        var Y = function (v) { return m.t + (y1 - v) / (y1 - y0) * ih; };
        state.geo = { X: X, Y: Y, m: m, W: W, H: H };

        if (root) root.remove();
        root = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': data.summary });
        plot.insertBefore(root, tip);

        // band
        if (data.band) {
          svg('rect', { class: 'st-band', x: X(data.band.from), y: m.t, width: X(data.band.to) - X(data.band.from), height: ih, rx: 6 }, root);
          var bl = svg('text', { class: 'st-band-label', x: (X(data.band.from) + X(data.band.to)) / 2, y: m.t - 12, 'text-anchor': 'middle' }, root);
          bl.textContent = data.band.label;
        }
        // y grid + labels
        for (var v = y0; v <= y1 + 0.001; v += data.y.step) {
          svg('line', { class: 'st-axis-line', x1: m.l, x2: W - m.r + 8, y1: Y(v), y2: Y(v) }, root);
          var t = svg('text', { x: m.l - 10, y: Y(v) + 4, 'text-anchor': 'end' }, root);
          t.textContent = v + data.y.unit;
        }
        // x labels
        xs.forEach(function (x, i) {
          if (narrow && i % 3 !== 0) return;
          var t = svg('text', { x: X(x), y: H - 10, 'text-anchor': 'middle' }, root);
          t.textContent = tickName(i);
        });

        // crosshair (under the lines)
        var cross = svg('line', { class: 'st-crosshair', x1: 0, x2: 0, y1: m.t, y2: m.t + ih, opacity: 0 }, root);

        // series
        var ends = [];
        var dots = [];
        data.series.forEach(function (s) {
          var d = s.points.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(' ');
          svg('path', {
            d: d, fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
            'stroke-dasharray': s.dash || 'none', style: 'stroke:' + s.color
          }, root);
          var group = svg('g', {}, root);
          var mine = {};
          xs.forEach(function (x) {
            var val = valueAt(s, x);
            if (val === null) return;
            mine[x] = svg('circle', {
              cx: X(x), cy: Y(val), r: 3.5, 'stroke-width': 2,
              style: 'fill:' + s.color + ';stroke:color-mix(in srgb, var(--brand) 12%, var(--neutral-paper))'
            }, group);
          });
          dots.push(mine);
          var last = s.points[s.points.length - 1];
          ends.push({ s: s, y: Y(last[1]), x: X(last[0]), v: last[1] });
        });

        // direct labels at line ends, nudged apart so they never collide
        ends.sort(function (a, b) { return a.y - b.y; });
        for (var i = 1; i < ends.length; i++) {
          if (ends[i].y - ends[i - 1].y < 18) ends[i].y = ends[i - 1].y + 18;
        }
        ends.forEach(function (e) {
          var t = svg('text', { class: 'st-end-label', x: e.x + 12, y: e.y + 4 }, root);
          t.textContent = narrow ? fmt(e.v, data.y.unit) : (e.s.short || e.s.name) + ' ' + fmt(e.v, data.y.unit);
        });

        state.cross = cross; state.dots = dots;
        if (state.idx !== null) show(state.idx);
      }

      function show(i) {
        state.idx = i;
        var g = state.geo, x = xs[i];
        state.cross.setAttribute('x1', g.X(x)); state.cross.setAttribute('x2', g.X(x));
        state.cross.setAttribute('opacity', 1);
        state.dots.forEach(function (mine) {
          Object.keys(mine).forEach(function (k) { mine[k].setAttribute('r', +k === x ? 6 : 3.5); });
        });
        var vals = data.series.map(function (s) { return valueAt(s, x); });
        var html = '<strong>' + (data.x.labels ? tickName(i, true) : data.x.label + ' ' + x) + '</strong>' + data.series.map(function (s, j) {
          var sw = s.dash ? 'repeating-linear-gradient(90deg,' + s.color + ' 0 3px,transparent 3px 5px)' : s.color;
          return '<div><span><i style="background:' + sw + '"></i>' + (s.short || s.name) + '</span><b>' + fmt(vals[j], data.y.unit) + '</b></div>';
        }).join('');
        if (data.series.length === 2) {
          var diff = vals[1] - vals[0];
          html += '<div class="st-tooltip__sum"><span>' + data.diffLabel + '</span><b>' + (diff >= 0 ? '+' : '−') + fmt(Math.abs(diff)) + ' pts</b></div>';
        }
        tip.innerHTML = html;
        var px = g.X(x), w = tip.offsetWidth || 180;
        var left = px + 14;
        if (left + w > g.W - 4) left = px - w - 14;
        var top = Math.min.apply(null, vals.map(function (v) { return g.Y(v); })) - 20;
        tip.style.left = Math.max(0, left) + 'px';
        tip.style.top = Math.max(0, Math.min(top, g.H - 110)) + 'px';
        tip.classList.add('is-on');
      }
      function hide() {
        state.idx = null;
        if (state.cross) state.cross.setAttribute('opacity', 0);
        (state.dots || []).forEach(function (mine) { Object.keys(mine).forEach(function (k) { mine[k].setAttribute('r', 3.5); }); });
        tip.classList.remove('is-on');
      }
      function nearest(clientX) {
        var r = plot.getBoundingClientRect(), g = state.geo, px = clientX - r.left;
        var best = 0, bd = Infinity;
        xs.forEach(function (x, i) { var d = Math.abs(g.X(x) - px); if (d < bd) { bd = d; best = i; } });
        return best;
      }

      plot.addEventListener('pointermove', function (e) { show(nearest(e.clientX)); });
      plot.addEventListener('pointerdown', function (e) { show(nearest(e.clientX)); });
      plot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
      plot.addEventListener('focus', function () { show(state.idx === null ? xs.length - 1 : state.idx); });
      plot.addEventListener('blur', hide);
      plot.addEventListener('keydown', function (e) {
        var i = state.idx === null ? xs.length - 1 : state.idx;
        if (e.key === 'ArrowRight') { e.preventDefault(); show(Math.min(xs.length - 1, i + 1)); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); show(Math.max(0, i - 1)); }
        else if (e.key === 'Home') { e.preventDefault(); show(0); }
        else if (e.key === 'End') { e.preventDefault(); show(xs.length - 1); }
        else if (e.key === 'Escape') hide();
      });

      draw();
      if ('ResizeObserver' in window) {
        var last = plot.clientWidth;
        new ResizeObserver(function () {
          if (Math.abs(plot.clientWidth - last) > 1) { last = plot.clientWidth; draw(); }
        }).observe(plot);
      } else {
        window.addEventListener('resize', draw);
      }
    });
  }

  initNav(); initTabs(); initCompare(); initExpanders(); initBox(); initCharts();
  $$('.st-flow__scroller').forEach(dragPan);
  // arriving with a section in the address
  if (/^#[\w-]+$/.test(location.hash) && $('.study ' + location.hash + ', .study' + location.hash)) addEventListener('load', function () { document.getElementById(location.hash.slice(1)).scrollIntoView({ behavior: 'instant' }); });
})();
