/* wesleyhaines.com: Home's other layouts.
   One engine places the same eight projects many ways. Each layout has geo(), which measures once per size, and place(), which runs
   every frame and says where everything wants to be; springs carry the cards there.
   Runs in home-views.html, inside Home's frame. Home talks to it through window.homeViews (see the end of the file). */
(function () {
  'use strict';
  var A = {
    etsy: 'assets/img/etsy-card-ec46f3-card.webp',
    instagram: 'assets/img/instagram-card-593650-card.webp',
    duolingo: 'assets/img/duolingo-card-1a8abf-card.webp',
    spotify: 'assets/img/spotify-home-769056-card.webp', // the same two phones, without the empty space around them
    nike: 'assets/img/nike-card-ea07a4-card.webp',
    capitalone: 'assets/img/capitalone-card-fe28b8-card.webp',
    google: 'assets/img/google-card-2b71ca-card.webp',
    playstation: 'assets/img/playstation-card-10b65d-card.webp',
    'etsy-i': 'assets/icons/ig-150985.svg',
    'instagram-i': 'assets/icons/glyph-variant-glyph-c01cae.svg',
    'duolingo-i': 'assets/icons/icon-ad1fb9.svg',
    'spotify-i': 'assets/icons/shape-e149dc.svg',
    'nike-i': 'assets/icons/gsx-448d1d.svg',
    'capitalone-i': 'assets/icons/capone-6927c2.svg',
    'google-i': 'assets/icons/group-9c3a4d.svg',
    'playstation-i': 'assets/icons/ps-278edf.svg',
    services: 'assets/img/services-card-5090fe-card.webp',
    'services-dark': 'assets/img/services-card-dark-f92ce1-card.webp',
    me: 'assets/img/holo-light-2f53ff.webp',
  };

  var U = '',
    NY = 'New York, NY';
  var D = [
    {
      k: 'etsy',
      v: 'sell',
      n: 'Etsy',
      c: 'Productivity',
      r: 'Sr. Staff Designer',
      l: NY,
      q: 'How might we build a seller’s professional studio, assisting every decision at the workshop?',
    },
    {
      k: 'instagram',
      study: 1, // it has a full case study
      v: 'share',
      n: 'Instagram',
      c: 'Extended Reality',
      r: 'Staff Designer',
      l: NY,
      q: 'How can we shape the next evolution of Instagram with spatial computing and extended reality?',
    },
    {
      k: 'duolingo',
      study: 1,
      v: 'learn',
      n: 'Duolingo',
      c: 'Learning',
      r: 'Staff Designer',
      l: NY,
      q: 'How can we evolve Duolingo’s premium product offering through AI and personalization?',
    },
    {
      k: 'spotify',
      study: 1,
      v: 'listen',
      n: 'Spotify',
      c: 'Music',
      r: 'Lead Designer',
      l: NY,
      q: 'How might we leverage machine learning and personalization to discover new listening habits?',
    },
    {
      k: 'nike',
      study: 1,
      v: 'run',
      n: 'Nike',
      c: 'Sports',
      r: 'Lead Designer',
      l: NY,
      q: 'How might we acquire, retain, and empower new runners and athletes on Nike Sport apps?',
    },
    {
      k: 'capitalone',
      v: 'bank',
      n: 'Capital One',
      c: 'Banking',
      r: 'Senior Designer',
      l: 'McLean, VA',
      q: 'How might we re-imagine banking and financial planning to fit the needs of every customer?',
    },
    {
      k: 'google',
      v: 'shop',
      n: 'Google',
      c: 'Shopping',
      r: 'Designer',
      l: 'Mountain View, CA',
      q: 'How can we improve the courier experience while growing the business with better service?',
    },
    {
      k: 'playstation',
      v: 'play',
      n: 'PlayStation',
      c: 'Gaming',
      r: 'Designer',
      l: 'San Francisco, CA',
      q: 'How might we make streaming a video game just as simple as streaming a movie?',
    },
    { k: 'services', to: 'me#services', n: 'Services', c: 'Start an inquiry', photo: 1 },
    { k: 'me', n: 'Read.me', c: 'About', photo: 1 },
  ];
  var N = 8,
    ALL = 10;
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s, r) {
      return (r || document).querySelector(s);
    },
    $$ = function (s, r) {
      return [].slice.call((r || document).querySelectorAll(s));
    };
  var clamp = function (v, a, b) {
      return Math.max(a, Math.min(b, v));
    },
    rad = Math.PI / 180,
    F = function (n) {
      return n.toFixed(2);
    };
  var root = document.documentElement,
    body = document.body,
    stage = $('#stage'),
    dock = $('#dock'),
    apps = $('#apps'),
    live = $('#live'),
    skyE = $('.sky');
  var el = function (t, c, h) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (h != null) e.innerHTML = h;
    return e;
  };
  var ARR =
    '<svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 10.5l8-8M4 2.5h6.5V9"/></svg>';
  var BR = {
      etsy: '#F36302',
      instagram: '#F5017C',
      duolingo: '#9069CD',
      spotify: '#1DB954',
      nike: '#BE854D',
      capitalone: '#004977',
      google: '#B65885',
      playstation: '#0FBDF0',
      services: '#8C78A4',
      me: '#8C78A4',
    },
    FX = [0.5, 0.44, 0.42, 0.5, 0.6, 0.62, 0.49, 0.68]; // FX: the part of each artwork worth keeping when a card crops it

  /* ---------- elements ---------- */
  var cards = D.map(function (d, i) {
    var a = el('a', 'card c-' + d.k + (d.photo ? ' ph' : ''));
    a.href = U + (d.to || d.k);
    a.dataset.i = i;
    a.draggable = false;
    a.setAttribute('aria-label', d.photo ? d.n + ', ' + d.c : [d.n + (d.study ? ', case study' : ''), d.c, d.r, d.l].join(', '));
    var bg = el('span', 'bg'),
      face = el('span', 'face'),
      art,
      more,
      go = el('span', 'go', ARR),
      bk = el('span', 'back', '<i></i>'),
      ic = el('span', 'ic', d.photo ? '' : '<img src="' + A[d.k + '-i'] + '" alt="">'),
      nm = el('span', 'name sf', '<span>' + d.n + '</span>' + (d.study ? '<small class="tag">Case study</small>' : '')),
      mt = el('span', 'meta', d.c);
    bg.appendChild(face);
    if (d.photo)
      [
        ['fl', d.k],
        ['fd', d.k === 'services' ? 'services-dark' : 'me'],
      ].forEach(function (p) {
        var im = el('img', 'photo ' + p[0]);
        im.src = A[p[1]];
        im.alt = '';
        im.draggable = false;
        bg.appendChild(im);
      });
    else {
      art = el('img', 'art');
      art.src = A[d.k];
      art.alt = '';
      art.draggable = false;
      bg.appendChild(art);
      more = el('span', 'more', '<span>' + d.q + '</span><span class="btn">View project</span>');
      bg.appendChild(more);
      bg.appendChild(go);
    }
    bg.appendChild(bk);
    [bg, nm, mt].concat(d.photo ? [] : ic).forEach(function (e) {
      a.appendChild(e);
    });
    return {
      i: i,
      d: d,
      el: a,
      bg: bg,
      face: face,
      art: art,
      more: more,
      go: go,
      bk: bk,
      ic: ic,
      nm: nm,
      mt: mt,
      col: BR[d.k],
      s: null,
      T: null,
      z: 0,
      at: 0,
      thr: 0,
      last: {},
      rx: 0,
      ry: 0,
    };
  });
  // Canvas says what the work is about, once as the whole line and then one project at a time
  var ALLOF = 'I design how people sell, share, learn, listen, run, bank, shop, and play.',
    offer = el(
      'div',
      'offer',
      '<p class="offer__p sf"><span class="sr">' +
        ALLOF +
        '</span><span class="offer__all" aria-hidden="true"></span><span class="offer__one" aria-hidden="true"><span class="offer__a">I design how</span><br><span class="offer__b">people</span> <span class="offer__w"></span></span></p><a class="offer__go" href="' +
        U +
        'working-together" aria-label="How working together goes"><span class="offer__long">How working together goes</span><span class="offer__short">Working together</span><svg width="15" height="12" viewBox="0 0 15 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h12.5M9 1.500 13.500 6 9 10.500"/></svg></a>',
    ),
    offerP = $('.offer__p', offer),
    offerAll = $('.offer__all', offer),
    offerOne = $('.offer__one', offer),
    offerW = $('.offer__w', offer),
    probe10 = el('div', 'offer offer--probe sf');
  probe10.setAttribute('aria-hidden', 'true');
  var voice = el('div', 'voice off', '<p class="ask" aria-hidden="true"></p>'),
    ask = $('.ask', voice);
  var sent = el('p', 'sent sf'),
    words = [],
    slots = [];
  var lh = el(
    'div',
    'lh',
    '<h2>Selected work</h2><a class="link" href="' +
      U +
      'inquiry">Start an inquiry<svg width="15" height="12" viewBox="0 0 15 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h12.5M9 1.5 13.5 6 9 10.5"/></svg></a>',
  );
  var rows = D.slice(0, N).map(function (d) {
    var r = el('div', 'row c-' + d.k, '<span>' + d.c + '</span><span>' + d.r + (d.study ? '<small class="tag">Case study</small>' : '') + '</span><span>' + d.l + '</span>');
    r.setAttribute('aria-hidden', 'true');
    return r;
  });
  var foot = el(
    'footer',
    'foot',
    '<div><a class="link" href="mailto:ahaines90@gmail.com">Email</a><a class="link" href="https://www.linkedin.com/in/wesleyhaines/" target="_blank" rel="noopener">LinkedIn</a><a class="link" href="' +
      U +
      'cv">CV</a></div><span class="clock"></span><span>Wesley Haines © 2026</span>',
  );
  var focus = el('section', 'focus');
  focus.setAttribute('aria-label', 'Project');
  var grid = $('.paper'), // the dotted paper under every layout
    ARROW = 'M2.4 2.2l16.4 7.1c1.2.5 1.1 2.2-.1 2.6l-6.6 2.1-3.3 6.2c-.6 1.1-2.2.9-2.5-.3L.9 3.6C.7 2.6 1.5 1.8 2.4 2.2z', // the pointer that Canvas has instead of the site's round one
    pickd = el('div', 'pickd', '<i></i><i></i><i></i><i></i><b></b>'), // the outline round what you point at
    ruleV = el('div', 'rule'), // and the lines that show when things line up
    ruleH = el('div', 'rule'),
    mate = el('div', 'mate', '<svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="' + ARROW + '"/></svg><b>You</b>'),
    ghost = el('a', 'ghost sf', '<span>Inquire within</span>'), // the place on Canvas left open for whoever is looking
    cov = el('div', 'cov', '<i class="cov__lead"></i><p class="cov__q"></p><p class="cov__m"></p>'), // the lines about the chosen project
    covQ = $('.cov__q', cov),
    covM = $('.cov__m', cov),
    // One word: the line from the sentence with its last word on a reel, and what that word was for
    wordE = el(
      'div',
      'word',
      '<p class="word__line sf">' +
        ['I', 'design', 'how', 'people']
          .map(function (w, i) {
            return '<span style="--d:' + i + '">' + w + '</span>';
          })
          .join(' ') +
        '</p><div class="word__win"><div class="word__in">' +
        D.slice(0, N)
          .map(function (d) {
            return '<span class="verb sf c-' + d.k + '"><span>' + d.v + '.</span></span>';
          })
          .join('') +
        '</div></div><div class="word__cap"><b class="sf"><span></span></b><p></p></div><div class="word__row">' +
        D.slice(0, N)
          .map(function (d) {
            return '<span class="c-' + d.k + '"><i></i><b class="sf">' + d.v + '</b><em>' + d.n + '</em></span>';
          })
          .join('') +
        '</div>',
    ),
    wordL = $('.word__line', wordE),
    wordW = $('.word__win', wordE),
    wordV = $$('.verb', wordE),
    wordC = $('.word__cap', wordE),
    wordR = $('.word__row', wordE), // all eight words in a row, each with its project
    wordT = $$('.word__row > span', wordE);
  function lines(d) {
    covQ.textContent = d.q;
    covM.innerHTML = '<span>' + d.c + '</span><span>' + d.r + '</span><span>' + d.l + '</span>';
  }
  // Canvas has tools, along the top
  var tools = el(
      'div',
      'tools glass',
      '<button type="button" data-t="move" aria-pressed="true" aria-label="Move" title="Move (V)"><svg viewBox="0 0 24 24"><path d="M5.6 4.5l12.6 5.4c.9.4.8 1.7-.1 2l-5 1.6-2.5 4.7c-.5.9-1.7.7-1.9-.2L4.5 5.6c-.2-.8.4-1.4 1.1-1.1z"/></svg></button><button type="button" data-t="box" aria-pressed="false" aria-label="Draw a box" title="Draw a box (B)"><svg viewBox="0 0 24 24"><path d="M8 3.5v17M16 3.5v17M3.5 8h17M3.5 16h17"/></svg></button><i></i><button type="button" data-t="undo" aria-label="Undo" title="Undo (Ctrl or Cmd Z)" disabled><svg viewBox="0 0 24 24"><path d="M8.5 5L4.5 9l4 4M5 9h9a5 5 0 0 1 0 10h-3"/></svg></button><button type="button" data-t="tidy" class="tools__t" aria-label="Tidy up" title="Put everything back" disabled><span>Tidy up</span><svg viewBox="0 0 24 24"><path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/></svg></button><span class="tools__say">Drag anything, or draw a box</span>',
    ),
    toolB = {};
  tools.setAttribute('role', 'toolbar');
  tools.setAttribute('aria-label', 'Canvas tools');
  $$('button', tools).forEach(function (b) {
    toolB[b.dataset.t] = b;
    b.addEventListener('click', function () {
      var L = LAY.canvas,
        t = b.dataset.t;
      L.stop();
      t === 'undo' || t === 'tidy' ? L[t]() : L.use(t);
    });
  });
  stage.parentNode.insertBefore(tools, stage);
  mate.last = {};
  var hands = []; // the cursors that draw Canvas when it opens, one for each box
  ghost.href = 'inquiry';
  [ghost, pickd, ruleV, ruleH, mate, cov, wordE].forEach(function (e) {
    if (e !== ghost) e.setAttribute('aria-hidden', 'true');
    stage.appendChild(e);
  });
  [sent, offer, voice].concat(rows).forEach(function (e) {
    stage.appendChild(e);
  });
  cards.forEach(function (c) {
    stage.appendChild(c.el);
  });
  [lh, foot, focus].forEach(function (e) {
    stage.appendChild(e);
  });
  // Work opens a panel of every project, over the menu, which itself never changes. Its pictures are the ones in the rest of the site.
  var ROUND = {
    etsy: ['assets/icons/ig-150985.svg', 'assets/icons/ig-42374a.svg'],
    instagram: ['assets/icons/ig-c9ac03.svg', 'assets/icons/ig-82ad7b.svg'],
    duolingo: ['assets/icons/duo-c0628c.svg', 'assets/icons/duo-1f6d3a.svg'],
    spotify: ['assets/icons/spotify-48fa72.svg', 'assets/icons/spotify-da019b.svg'],
    nike: ['assets/icons/nike-699ecb.svg', 'assets/icons/nike-d9c029.svg'],
    capitalone: ['assets/icons/capone-ffffd5.svg', 'assets/icons/capone-6927c2.svg'],
    google: ['assets/img/google-logo-729d6a.webp'],
    playstation: ['assets/icons/ps-33aac9.svg', 'assets/icons/ps-278edf.svg'],
  };
  D.slice(0, N).forEach(function (d, i) {
    var b = el(
      'button',
      '',
      '<i>' +
        ROUND[d.k]
          .map(function (f, i, all) {
            return '<img class="' + (all[1] ? ['fl', 'fd'][i] : 'g') + '" src="' + f + '" alt="" draggable="false">';
          })
          .join('') +
        '</i><span>' +
        d.n +
        (d.study ? ' <small class="tag">Case study</small>' : '') +
        '</span>',
    );
    b.type = 'button';
    b.dataset.i = i;
    b.style.setProperty('--d', i);
    apps.appendChild(b);
  });
  var appB = $$('button', apps),
    workB = $('.work', dock),
    workA = $('.navart', workB),
    backB = $('#back'),
    tabs = $$('a.t', dock);

  /* ---------- state ---------- */
  var api = {},
    V = {},
    G = {},
    VB = {},
    cur = 'sentence',
    sel = 0,
    hov = -1,
    offT = 0,
    RD = 12,
    DP = 1,
    open = -1,
    prev = -1,
    prevT = 0,
    down = null,
    sy = 0,
    P = { x: 0, cy: 0, lx: 0.5, ly: 0.5, on: false },
    NW = [],
    MW = [],
    ratio = [],
    piled = true,
    ready = false,
    kb = false,
    FY = { x: 0, y: 0, h: 0 },
    soften = 0,
    frames = 0,
    bare = false;
  var MOUSE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var KEYS = [
    'x',
    'y',
    'w',
    'h',
    'r',
    'rad',
    'o',
    'fa',
    'ax',
    'ay',
    'aw',
    'ar',
    'nx',
    'ny',
    'ns',
    'nr',
    'no',
    'mdx',
    'mdy',
    'mo',
    'go',
    'qo',
    'st',
    'ix',
    'iy',
    'sh',
    'att',
    'bob',
    'fl',
    'pv',
    'sq',
    'nq',
    'up',
    'sx',
    'sk',
    'nc',
    'nk',
    'vx',
    'nv',
    'fx',
    'tz',
    'ex',
    'ey',
  ];
  var HARD = ['x', 'y', 'w', 'h', 'r', 'rad', 'ax', 'ay', 'aw', 'nx', 'ny', 'ns', 'nr', 'fl', 'pv', 'mdx', 'mdy', 'fx', 'tz', 'ex', 'ey']; // what a moving layout decides outright, once a card has landed in it
  var FAST = { o: 1, no: 1, mo: 1, go: 1, qo: 1 },
    NAME = { nx: 1, ny: 1, ns: 1, nr: 1, nc: 1, nk: 1, nv: 1, nq: 1 }; // a name fades out, and in again where it is going
  function T0(o) {
    var t = {
      x: 0,
      y: 0,
      w: 100,
      h: 100,
      r: 0,
      rad: RD,
      o: 1,
      fa: 1,
      ax: 0,
      ay: 0,
      aw: 80,
      ar: 0,
      nx: 0,
      ny: 0,
      ns: 40,
      nr: 0,
      no: 1,
      mdx: 2,
      mdy: 44,
      mo: 0,
      go: 0,
      qo: 0,
      st: 0,
      ix: 0,
      iy: 0,
      sh: 0,
      att: 1,
      bob: 0,
      fl: 0,
      pv: 1300,
      sq: 1, // how far a card lies back, its name with it, and whether its artwork stands up on it
      nq: 1,
      up: 0,
      sx: 1, // and the same for one that stands turned to the side: how narrow it looks, and how steep
      sk: 0,
      nc: 1,
      nk: 0,
      vx: 0, // how far one that lies back leans to the side, and its name
      nv: 0,
      fx: 0, // turned about its middle line lying down (fl is the same about the upright one), and how far off it stands
      tz: 0,
      ex: 0, // where it is seen from, measured from its own middle
      ey: 0,
      z: 1,
      tilt: 0,
    };
    for (var k in o) t[k] = o[k];
    return t;
  }
  function artIn(t, i, x0, y0, w, h) {
    t.aw = Math.min(w, h * ratio[i]) * (i === 3 && t.fa ? 1.1 : 1); // on a card, Spotify's two crossed phones fill less of it than the rest do
    t.ax = x0 + w / 2 - t.w / 2;
    t.ay = y0 + h / 2 - t.h / 2;
    return t;
  } // fit the art in a box, in card px
  function nameAt(t, lx, ly, ns, nr) {
    var a = t.r * rad,
      dx = lx - t.w / 2,
      dy = ly - t.h / 2,
      c = Math.cos(a),
      s = Math.sin(a);
    t.nx = t.x + dx * c - dy * s;
    t.ny = t.y + dx * s + dy * c;
    t.ns = ns;
    t.nr = t.r + (nr || 0);
    t.mdy = ns * 1.05 + 3;
    return t;
  }
  function over(t, x, y, w, h) {
    return x < t.x + t.w + 5 && x + w > t.x - 5 && y < t.y + t.h * 0.98 && y + h > t.y + t.h * 0.06;
  }
  function midX(i, w, ns) {
    return (w - (NW[i] - 0.08) * ns) / 2 - ns * 0.015;
  } // where a name starts when it is centered, the way the live cards set it
  function midMeta(t, i) {
    t.mdx = ((NW[i] - 0.08) * t.ns - MW[i]) / 2;
    return t;
  }
  function moreH(i, w) {
    var c = cards[i];
    if (c.mw !== w) {
      c.more.style.width = w + 'px';
      c.mw = w;
      c.mh = c.more.offsetHeight;
    }
    return c.mh;
  }
  function P_y() {
    return P.cy + sy;
  }
  function maxNW() {
    return Math.max.apply(null, NW.slice(0, N));
  }
  function fs0() {
    return V.W > 2100 ? 21 : V.low ? 12 : 16;
  }
  // the room for a project's question: three lines
  function askH() {
    return Math.round(fs0() * 3.6);
  }

  /* ---------- shared by the layouts that move ---------- */
  // either side of the menu, as with the sentence; answers with the height that is left above
  function beside(asks) {
    var ph = V.phone,
      W = V.W,
      side = W / 2 - V.m - 20 - 191, // the room either side of the menu
      bar = side >= 281 || (V.low && !ph && side > 150),
      vw = ph ? W - 2 * V.m : W > 2100 ? 400 : bar ? Math.min(300, side) : 300,
      vh = asks && !ph ? askH() : 0, // `asks`: a project's question comes up beside the menu
      row = vh,
      y = bar ? V.H - 50 - row / 2 : V.H - V.bot - row - (ph ? 2 : 6);
    VB = { x: ph ? V.m : W - V.m - vw, y: y + (row - vh) / 2, w: vw, h: vh, a: 'right' };
    return bar ? V.H - V.bot + 4 : y - 10;
  }
  // how much a card is being pointed at, eased, for the layouts that move by themselves
  function away(now) {
    return !P.on || now - (P.mt || 0) > 5000; // a pointer left lying on something is not pointing at it
  }
  function near(i, dt) {
    var c = cards[i];
    return (c.nr = (c.nr || 0) + ((i === hov ? 1 : 0) - (c.nr || 0)) * (RM ? 1 : 1 - Math.exp(-dt * 11)));
  }
  // a card that is still on its way in can already be the one the keyboard is on
  function onto(i) {
    cards[i].s.o.v = Math.max(cards[i].s.o.v, 0.05);
    cards[i].s.o.u = 0;
    cards[i].at = 0;
    put(cards[i], 'v', cards[i].el, 'visibility', 'visible');
    cards[i].el.focus({ preventScroll: true });
  }
  // the frontmost card under a point, turned cards included
  function inside(x, y) {
    var best = -1,
      z = -1;
    for (var i = 0; i < N; i++) {
      var c = cards[i],
        s = c.s,
        a = -s.r.v * rad,
        dx = x - s.x.v,
        dy = y - s.y.v,
        u = dx * Math.cos(a) - dy * Math.sin(a),
        v = dx * Math.sin(a) + dy * Math.cos(a);
      if (s.o.v > 0.3 && Math.abs(u) < (s.w.v / 2) * Math.cos(s.fl.v * rad) && Math.abs(v) < s.h.v / 2 && c.z >= z) {
        best = i;
        z = c.z;
      }
    }
    return best;
  }

  /* The sentence has a second scene: a word grows out of it until it fills the page. Choosing a project brings its word forward, and
     choosing it again opens the project. */
  var THEN = { sentence: 'word' },
    BACK = { word: 'sentence' },
    due = null, // the scene that comes next, from the next frame on
    deep = false; // whether the browser's Back button would fold the word away again
  // is anyone doing anything? then the scenes wait
  function busy(now) {
    return (hov >= 0 && !away(now)) || down || open >= 0 || kb || panel || sy > 4 || piled;
  }
  function next(a, b) {
    return THEN[a] === b || BACK[a] === b;
  }
  function flow(n, i, told) {
    if (n === cur || piled || open >= 0) return;
    if (i >= 0) sel = i;
    setLayout(n);
    if (told && n === 'word') deep = note('push');
  }
  function fold() {
    if (!BACK[cur] || open >= 0) return;
    if (deep) {
      history.back();
      setTimeout(function () {
        if (deep) unfold();
      }, 120);
    } else unfold();
  }
  function unfold() {
    var f = kb && stage.contains(document.activeElement);
    deep = false;
    if (BACK[cur]) flow(BACK[cur]);
    if (f) focEl(sel).focus({ preventScroll: true });
  }
  /* The sentence written with the projects' names: "I design how people [ ] Etsy, [ ] Instagram…". Each name then turns into its word, where
     it stands. Letters that the two share slide to their new places and the others roll over between them, and the room that a long name
     gives up goes to its work, which opens out of it. The lines, the commas and the size of the type stay as they are. */
  var spell = null, // while there are names in the sentence: what is happening, since when, and for how long names stay to be read
    TURN = 620,
    STEP = 60;
  function spellOn() {
    spell = { is: 'names', t: 0, wait: 1300, at: [], q: [], s: [], want: -1 };
  }
  // its words turn back into names, are read, and turn again
  function spellBack() {
    if (RM || spell || piled) return;
    setHov(-1, true);
    spellOn();
    spell.is = 'back';
    spell.t = performance.now();
    spell.wait = 900;
    spellSet();
    if (api.on) api.on(cur, false);
  }
  // where every letter starts, in ems, and where the last one ends
  function starts(t) {
    gc.font = 'italic 100px "Instrument Serif", ui-serif, Georgia, serif';
    var set = 'letterSpacing' in gc;
    if (set) gc.letterSpacing = '-4px';
    return t
      .split('')
      .concat('')
      .map(function (l, j) {
        return j ? gc.measureText(t.slice(0, j)).width / 100 - (set ? 0 : 0.04 * j) : 0;
      });
  }
  // the letters a name and its word have in common, in order: pairs of places
  function shared(a, b) {
    var L = [],
      out = [],
      i,
      j;
    a = a.toLowerCase();
    b = b.toLowerCase();
    for (i = a.length; i >= 0; i--)
      for (L[i] = [], j = b.length; j >= 0; j--) L[i][j] = i === a.length || j === b.length ? 0 : a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    for (i = j = 0; i < a.length && j < b.length; )
      if (a[i] === b[j] && L[i][j] === L[i + 1][j + 1] + 1) out.push([i++, j++]);
      else L[i + 1][j] >= L[i][j + 1] ? i++ : j++;
    return out;
  }
  // from one row of places to another, evenly between the ones that match
  function along(v, from, to) {
    for (var k = 1; k < from.length - 1 && v > from[k]; k++);
    return to[k - 1] + ((v - from[k - 1]) / (from[k] - from[k - 1] || 1)) * (to[k] - to[k - 1]);
  }
  // measure the sentence as it stands, and work out how it sits with names in it
  function spellSet() {
    var fs = parseFloat(sent.style.fontSize),
      room = V.W - 2 * V.m,
      off = function (e) {
        for (var x = 0; e && e !== sent; e = e.offsetParent) x += e.offsetLeft;
        return x;
      },
      U = [],
      row = [],
      k = 1; // and how large the names are set, which is less than the words only where a line has no room for them
    $$('.ln', sent).forEach(function (l) {
      var line = { u: [], w: [] };
      $$('.w,.nw', l).forEach(function (e) {
        var i = words.indexOf(e);
        if (i < 0) return line.w.push({ e: e, n: line.u.length, last: {} });
        var s = slots[i],
          a = $('a', e),
          dot = $('i', e),
          name = D[i].n,
          word = D[i].v,
          nx = starts(name),
          wx = starts(word),
          pad = parseFloat(getComputedStyle(a).paddingLeft) || 0,
          u = { last: {}, i: i, e: e, a: a, dot: dot, cx: off(s), cw: s.offsetWidth, tx: off(a) + pad, nx: nx, wx: wx, end: off(dot) + dot.offsetWidth };
        u.nw = nx[name.length] * fs;
        u.ww = wx[word.length] * fs;
        U[i] = u;
        line.u.push(u);
      });
      row.push(line);
    });
    // the pictures give way until their line fits
    row.forEach(function (l) {
      if (!l.u.length) return;
      var c = 0,
        d = 0,
        n = 0;
      l.u.forEach(function (u) {
        c += u.cw;
        d += u.nw - u.ww;
        n += u.nw;
      });
      l.max = Math.max(room, l.u[l.u.length - 1].end); // as far as it may reach
      l.need = d - l.max + l.u[l.u.length - 1].end;
      l.keep = clamp(1 - l.need / c, 0.3, 0.6); // how much of its width the work keeps beside a name
      k = Math.min(k, 1 - (l.need - 0.7 * c) / n);
      l.u.forEach(function (u) {
        u.on = u.cw * l.keep;
      });
    });
    U.forEach(function (u) {
      var name = D[u.i].n,
        word = D[u.i].v,
        same = shared(name, word),
        gone = {},
        come = {},
        p = [0],
        q = [0],
        h = '',
        b;
      u.L = [];
      u.nw *= k;
      same.forEach(function (m) {
        gone[m[0]] = come[m[1]] = true;
        if (m[0] && m[1]) {
          p.push(u.nx[m[0]] * k);
          q.push(u.wx[m[1]]);
        }
        var was = name[m[0]],
          is = word[m[1]];
        // a capital becomes the small letter it stands for
        u.L.push({ l: was, x: u.nx[m[0]] * k, to: u.wx[m[1]], way: was === is ? 0 : 1, big: was === is ? 1 : 0.7 });
        if (was !== is) u.L.push({ l: is, x: u.nx[m[0]] * k, to: u.wx[m[1]], way: 2, big: 1 / 0.7 });
      });
      p.push(u.nx[name.length] * k);
      q.push(u.wx[word.length]);
      name.split('').forEach(function (l, j) {
        if (!gone[j] && l !== ' ') u.L.push({ l: l, x: u.nx[j] * k, to: along(u.nx[j] * k, p, q), way: -1, big: 1 });
      });
      word.split('').forEach(function (l, j) {
        if (!come[j]) u.L.push({ l: l, x: along(u.wx[j], q, p), to: u.wx[j], way: 3, big: 1 });
      });
      u.L.forEach(function (l) {
        h += '<span>' + l.l + '</span>';
      });
      b = $('.spell', u.e) || u.e.appendChild(el('b', 'spell'));
      b.setAttribute('aria-hidden', 'true');
      b.innerHTML = h;
      u.b = b;
      $$('span', b).forEach(function (e, j) {
        u.L[j].e = e;
        e.style.transformOrigin = '0 ' + F(G.lh / 2 + 0.34 * fs) + 'px'; // the line it stands on
      });
      u.left = u.tx - off(u.e); // the word, inside its own piece of the line
      u.grad = D[u.i].k === 'instagram';
    });
    spell.k = k;
    spell.fs = fs;
    spell.row = row;
    spell.u = U;
    sent.classList.add('spells');
    spellStep(performance.now(), true);
  }
  function spellStep(now, set) {
    var S = spell,
      back = S.is === 'back',
      fs = S.fs,
      i,
      done = true;
    if (open >= 0 || sy > V.H * 0.05) return spellEnd();
    if (S.is === 'names' && S.t && now > S.t + S.wait) spellGo(now);
    // reach for a name and it goes first
    if (S.is === 'names' && P.on && !P.touch && S.t && now > S.t + 200) {
      i = spellAt(P.x, P_y());
      if (i >= 0 && !S.at[i]) S.at[i] = now;
    }
    for (i = 0; i < N; i++) {
      var t = back ? S.t + i * STEP * 0.5 : S.at[i],
        p = t ? clamp((now - t) / (back ? TURN * 0.8 : TURN), 0, 1) : 0;
      S.q[i] = back ? 1 - p : p;
      if (p < 1) done = false;
    }
    S.row.forEach(function (l) {
      var by = 0, // how far the line has moved by here
        end = 0, // how far it reaches, before its pictures open
        wide = 0;
      l.u.forEach(function (u) {
        var e = spellEase(S.q[u.i], 0);
        u.tw = u.nw + (u.ww - u.nw) * spellEase(S.q[u.i], 0.3); // the comma comes in with the first letters
        u.w = (u.cw - u.on) * e;
        wide += u.w;
        end += u.tw - u.ww + u.on - u.cw;
        u.e1 = e;
      });
      // they open as far as the names have made room
      if (l.u.length) wide = Math.min(1, Math.max(0, l.max - l.u[l.u.length - 1].end - end) / (wide || 1));
      for (var j = 0; j <= l.u.length; j++) {
        l.w.forEach(function (w) {
          if (w.n === j) put(w, 'x', w.e, 'translate', F(by) + 'px 0');
        });
        var u = l.u[j];
        if (!u) break;
        var q = S.q[u.i],
          cw = u.on + u.w * wide,
          tw = u.tw;
        put(u, 'x', u.e, 'translate', F(by) + 'px 0');
        S.s[u.i] = { x: V.m + u.cx + by + cw / 2, w: cw, e: u.e1 };
        by += cw - u.cw;
        u.x0 = u.cx + by - (cw - u.cw);
        put(u, 'b', u.b, 'left', F(u.left + cw - u.cw) + 'px');
        put(u, 'd', u.dot, 'translate', F(cw - u.cw + tw - u.ww) + 'px 0');
        by += tw - u.ww;
        u.x1 = u.end + by;
        if (set || q !== u.q) spellLetters(u, q, tw, fs, S.k);
        u.q = q;
      }
    });
    if (!done) return;
    if (back) {
      S.is = 'names';
      S.t = now;
    } else {
      i = S.want;
      spellEnd();
      if (i >= 0) due = function () { flow('word', i, true); };
    }
  }
  // a name turns from left to right: its end, at 1, a little after its beginning, at 0
  function spellPart(q, at) {
    return clamp(q * 1.16 - 0.16 * at, 0, 1);
  }
  function spellEase(q, at) {
    return 1 - Math.pow(1 - ease2(spellPart(q, at)), 1.6);
  }
  function spellLetters(u, q, tw, fs, k) {
    u.L.forEach(function (l) {
      var at = l.way < 0 ? l.x / (u.nx[u.nx.length - 1] * k) : l.to / u.wx[u.wx.length - 1],
        p = spellPart(q, at),
        e = spellEase(q, at),
        x = (l.x + (l.to - l.x) * e) * fs,
        w = l.way,
        z = w === 3 ? 1 : w === 2 ? l.big * k + (1 - l.big * k) * e : k + ((w === 1 ? l.big : 1) - k) * e,
        o = 1,
        y = 0,
        a;
      if (w === -1) {
        a = ease2(clamp(p / 0.46, 0, 1));
        o = 1 - a;
        y = -0.2 * a;
      } else if (w === 3) {
        a = ease2(clamp((p - 0.3) / 0.52, 0, 1));
        o = a;
        y = 0.26 * (1 - a);
      } else if (w) {
        a = ease2(clamp((p - 0.22) / 0.4, 0, 1));
        o = w === 1 ? 1 - a : a;
      }
      l.e.style.opacity = o.toFixed(3);
      l.e.style.transform = 'translate(' + F(x) + 'px,' + F(y * fs) + 'px) scale(' + z.toFixed(4) + ')';
      if (u.grad) {
        l.e.style.setProperty('--x', F(-x / z) + 'px');
        l.e.style.setProperty('--w', F(tw / z) + 'px');
      }
    });
  }
  function spellGo(now) {
    spell.is = 'turn';
    var n = 0;
    for (var i = 0; i < N; i++) if (!spell.at[i]) spell.at[i] = now + n++ * STEP;
  }
  // the piece of the sentence under a point, while it is on its way
  function spellAt(x, y) {
    for (var i = 0; i < N; i++) {
      var u = spell.u[i],
        r = G.words[i];
      if (y >= r.y && y <= r.y + r.h && x >= V.m + u.x0 - 4 && x <= V.m + u.x1) return i;
    }
    return -1;
  }
  // the words themselves take over, exactly where the letters have come to
  function spellEnd() {
    if (!spell) return;
    if (spell.u) {
      sent.classList.add('spelt');
      sent.classList.remove('spells');
      spell.row.forEach(function (l) {
        l.w.concat(l.u).forEach(function (w) {
          w.e.style.translate = '';
          if (w.dot) w.dot.style.translate = '';
          if (w.b) w.b.remove();
        });
      });
      void sent.offsetWidth;
      sent.classList.remove('spelt');
    }
    spell = null;
  }
  // where a word's letters are on the page, whatever they are set in
  function ink(e) {
    var r = document.createRange();
    r.selectNodeContents(e);
    return r.getBoundingClientRect();
  }
  // letters travel to another place, or from one, changing size on the way
  function carry(e, a, back, ms, mid) {
    var b = ink(e),
      q = e.getBoundingClientRect(),
      to = function (a) {
        var k = a.height / b.height;
        return 'translate(' + F(a.left - q.left - k * (b.left - q.left)) + 'px,' + F(a.top - q.top - k * (b.top - q.top)) + 'px) scale(' + k.toFixed(4) + ')';
      };
    e.style.transformOrigin = '0 0';
    return e.animate(back ? [{ transform: mid ? to(mid) : 'none' }, { transform: to(a) }] : [{ transform: to(a) }, { transform: 'none' }], {
      duration: ms || 980,
      easing: 'cubic-bezier(.5,0,.1,1)',
      fill: 'both',
    });
  }

  var LAY = {
    /* Sheets of color standing in a row, seen a little from the left, with a name up the edge of each. The open one has room in front of
       it for its work to step into. On an upright screen they lie one above another instead, with a name along the edge of each, and the
       open one's work stands up in the room over it. */
    gallery: {
      sticky: true,
      taps: true,
      auto: false, // the sheets open one after another by themselves, and wait while someone is looking at one
      fan: 0, // while the cards are still a hand of cards: since when. Every one of them is seen before the row closes up
      flow: function (i) {
        return i * 42;
      },
      enter: function (was) {
        this.auto = !RM;
        this.t = performance.now();
        if (was && !RM) this.open();
      },
      // a hand of cards first
      open: function () {
        this.fan = 0;
        pick(0);
        this.fan = performance.now();
        clearTimeout(this.w);
        body.classList.add('is-fan');
        cov.classList.add('off');
      },
      leave: function () {
        this.fan = 0;
        body.classList.remove('is-fan');
      },
      // the hand: one arc across the page, or two on a narrow one
      hand: function (now) {
        var W = V.W,
          H = Math.min(V.H, V.vh),
          two = W < 900 && H > W,
          n = two ? 4 : N,
          w = two ? Math.min(W * 0.3, H * 0.19) : Math.min(W * 0.176, H * 0.33),
          h = w * 1.36,
          gap = (W - 2 * V.m - w * (two ? 1.1 : 1.36)) / (n - 1),
          ns = Math.min(w * (two ? 0.24 : 0.15), (gap * 0.9) / maxNW()),
          turn = two ? 8 : 13,
          R = (gap * (n - 1)) / 2 / Math.sin(turn * rad),
          age = now - this.fan,
          out = [];
        for (var i = 0; i < N; i++) {
          var c = i % n,
            row = (i / n) | 0,
            a = ((c - (n - 1) / 2) / ((n - 1) / 2)) * turn,
            // a wave runs along the hand as it settles, and each card lifts as it goes by
            u = clamp((age - 560 - i * 70) / 560, 0, 1),
            up = Math.sin(u * Math.PI) * (1 - u * 0.25),
            k = 1 + up * 0.09,
            y = H * (two ? 0.24 + row * 0.345 : 0.45) + R * (1 - Math.cos(a * rad)) - up * h * 0.17,
            t = T0({ x: W / 2 + (c - (n - 1) / 2) * gap, y: y, w: w * k, h: h * k, r: a, rad: Math.min(22, w * 0.09), z: 20 + i, sh: 0.5 + up * 0.7, att: 0.5 });
          // what a card shows stands in the part of it that the next one leaves open
          var hid = c < n - 1 ? (w - gap) * 0.62 : 0;
          artIn(t, i, t.w * 0.06 - hid * 0.1, t.h * 0.1, t.w * 0.88 - hid * 0.8, t.h * 0.8);
          nameAt(t, midX(i, t.w, ns) - hid / 2, t.h + ns * 0.18, ns);
          out.push(t);
        }
        return out;
      },
      // the hand closes, from the left, and the sheets are standing where it was. A card that is pressed, or an arrow key, closes it at once
      close: function (now) {
        this.fan = 0;
        this.t = now;
        body.classList.remove('is-fan');
        soften = now + 1100;
        cards.forEach(function (c) {
          c.at = 0;
          c.far = true;
        });
        glides(now, 860, 30);
        var me = this;
        clearTimeout(this.w);
        this.w = setTimeout(function () {
          if (cur === 'gallery') me.words();
        }, 560);
      },
      geo: function () {
        var W = V.W,
          m = V.m,
          ph = V.phone,
          up = V.H > W, // an upright screen: the sheets float one above another
          wide = !up && V.wide && W >= 1200,
          pan = !up && !V.low && (ph || W < 700), // too narrow for the whole row, which then slides along behind the open sheet
          low = beside() - (wide || V.low ? 8 : ph ? 58 : 74),
          top = ph ? V.top + 58 : V.top - (wide ? 10 : 4),
          hc = wide ? clamp((low - top) * 0.24, 112, W > 2100 ? 270 : 190) : V.low ? 44 : clamp(V.H * 0.1, 62, 120),
          a = 0.6,
          k = Math.tan(-21 * rad),
          dw = pan ? W * 0.32 : clamp(W * (wide ? 0.17 : 0.2), 130, 420),
          g = pan ? W * 0.115 : (W - 2 * m) * (wide ? 0.056 : 0.06),
          S = -k * dw,
          y0 = top + hc + (wide ? 6 : 12),
          h = low - y0 - S;
        if (pan) {
          h = Math.min(h, W * 1.02);
          y0 += (low - y0 - S - h) * 0.42;
        }
        G = { a: a, k: k, dw: dw, w: dw / a, h: h, g: g, S: S, wide: wide, pan: pan, mid: !wide, hc: hc, top: top, y0: y0, cy: y0 + (h + S) / 2 };
        if (up) {
          y0 += hc * 0.1;
          var A = low - y0; // how tall everything is, the room over the open sheet with it
          g = A * 0.054;
          dw = A * 0.2;
          G.up = true;
          G.a = a = 0.6;
          G.k = k = Math.tan(-19 * rad);
          G.g = g;
          G.dw = dw;
          G.h = dw / a;
          G.S = -k * dw;
          G.w = Math.min(W - 2 * m - G.S, dw * 5.4);
          G.E = A - dw - 7 * g;
          G.band = g / a;
          G.ns = Math.min(G.band * 0.74, 64);
          this.lx = null;
        }
        if (!up) G.E = pan ? W * 0.56 : W - 2 * m - 7 * g - dw;
        if (!up) G.band = g / a; // the strip of a sheet that shows, in the sheet's own measure
        if (!up) G.ns = Math.min(G.band * 0.68, (h * 0.86) / maxNW());
        cov.style.cssText = wide
          ? 'left:0;top:' + top + 'px;width:' + (Math.min(dw, 340) + 6) + 'px;height:' + (hc + S + 6) + 'px;right:auto'
          : 'left:' + m + 'px;right:' + m + 'px;top:0;height:' + (low + (ph ? 48 : 58)) + 'px';
        this.lx = null;
        this.held = null;
        this.free = pan || up;
        cov.at = '';
        this.words();
        if (this.fan) cov.classList.add('off');
      },
      // the left edge of a sheet
      at: function (i) {
        var x = i * G.g + (i >= sel ? G.E : 0);
        if (G.up) return G.y0 + x; // its upper edge
        if (!G.pan) return V.m + x;
        return V.W / 2 - sel * G.g - (G.E + G.dw) / 2 + x + (this.held ? (P.x - this.held.x) * 0.5 : 0);
      },
      place: function (now) {
        if (this.fan) {
          if (piled) this.fan = now; // the deck is still being shuffled
          if (open >= 0) this.fan = now - 9000;
          var age = now - this.fan;
          if (
            age < 1480 ||
            (age < 3000 &&
              cards.some(function (c) {
                return c.i < N && (c.far || Math.abs(c.s.fl.v) > 4); // a slow device: everyone gets to be seen all the same
              }))
          )
            return this.hand(now);
          this.close(now);
        }
        var out = [],
          lx = RM ? 0 : P.lx - 0.5,
          ly = RM ? 0 : P.ly - 0.5,
          sk = (this.sk = -21 + ly * 5),
          a = (this.a = G.a - lx * 0.05),
          k = Math.tan(sk * rad);
        if (busy(now) || hov >= 0) this.t = now;
        if (this.auto && now - this.t > 1800) pick((sel + 1) % N);
        if (G.up) return this.lie(now, lx, ly);
        for (var i = 0; i < N; i++) {
          var on = i === sel,
            l = this.at(i),
            t = T0({
              x: l + G.dw / 2 + (RM || i >= sel ? 0 : Math.sin(now / 1300 + i * 0.3) * 1.6),
              y: G.cy,
              w: G.w,
              h: G.h,
              sx: a,
              sk: sk,
              rad: Math.min(22, G.w * 0.06),
              z: on ? 30 : 20 - i,
              att: 0,
              up: on ? 1 : 0,
            });
          if (on) {
            var al = l - G.E + (i ? G.dw - G.g + 4 : 0), // the room in front of it, and a little of the sheet itself
              ar = l + G.dw * 0.62,
              room = G.pan ? V.W * 0.84 : ar - al,
              ah = Math.min((G.h + G.S) * 0.96, room / ratio[i]),
              dx = G.pan ? -G.E / 2 - lx * 14 : (al + ar) / 2 - t.x - lx * 14,
              dy = (G.h + G.S - ah) * 0.12 + (RM ? 0 : Math.sin(now / 1000) * 3);
            t.aw = ah * ratio[i];
            t.ax = dx / a;
            t.ay = dy - dx * k;
            if (G.wide) {
              t.ns = Math.min((G.E - 26) / (NW[i] - 0.08), G.hc * 0.98);
              t.nx = l - 20 - (NW[i] - 0.08) * t.ns;
              t.ny = G.top + (G.hc - t.ns * 1.12) / 2;
            } else {
              t.ns = Math.min((V.W - 2 * V.m - 8) / NW[i], G.hc * 1.1);
              t.nx = V.W / 2 - ((NW[i] - 0.08) * t.ns) / 2;
              t.ny = G.y0 - G.hc - t.ns * 0.08;
            }
          } else {
            artIn(t, i, G.w * 0.06, G.h * 0.08, G.w - G.band - G.w * 0.08, G.h * 0.62);
            var u = G.w / 2 - G.band / 2 - G.ns * 0.58,
              v = G.h / 2 - G.h * 0.055;
            t.nx = t.x + u * a;
            t.ny = t.y + v + u * a * k;
            t.ns = G.ns;
            t.nr = -90;
            t.nc = a;
            t.nk = sk;
          }
          out.push(t);
        }
        return out;
      },
      // the sheets, lying one above another
      lie: function (now, lx, ly) {
        var out = [],
          a = G.a - ly * 0.06,
          vx = -19 + lx * 6,
          k = Math.tan(vx * rad),
          // from a place on a sheet to its place on the page
          on = function (t, x, y) {
            return [t.x + x + y * a * k, t.y + y * a];
          };
        for (var i = 0; i < N; i++) {
          var is = i === sel,
            l = this.at(i),
            t = T0({
              x: V.W / 2,
              y: l + G.dw / 2 + (RM || i >= sel ? 0 : Math.sin(now / 1300 + i * 0.3) * 1.6),
              w: G.w,
              h: G.h,
              sq: a,
              vx: vx,
              rad: Math.min(24, G.h * 0.13),
              z: is ? 30 : 20 - i,
              att: 0,
              up: is ? 1 : 0,
            });
          if (is) {
            var roof = l - G.E + (i ? G.dw - G.g + 8 : G.hc * 0.12), // under the sheet above it, down to the middle of its own
              foot = l + G.dw * 0.6,
              ah = Math.min(foot - roof, (G.w * 0.92) / ratio[i]),
              dy = foot - ah / 2 - t.y + (RM ? 0 : Math.sin(now / 1000) * 3),
              dx = -lx * 14;
            t.aw = ah * ratio[i];
            t.ax = dx - dy * k;
            t.ay = dy / a;
            t.ns = Math.min((V.W - 2 * V.m - 8) / NW[i], G.hc * 1.1);
            t.nx = V.W / 2 - ((NW[i] - 0.08) * t.ns) / 2;
            t.ny = G.y0 - G.hc - t.ns * 0.08;
          } else {
            artIn(t, i, G.w * 0.3, G.h * 0.07, G.w * 0.4, G.h - G.band - G.h * 0.2);
            var q = on(t, -G.w / 2 + G.w * 0.045, G.h / 2 - G.band * 0.5 - G.ns * 0.56);
            t.nx = q[0];
            t.ny = q[1];
            t.ns = G.ns;
            t.nq = a;
            t.nv = vx;
          }
          out.push(t);
        }
        return out;
      },
      after: function () {
        if (!G.wide) return;
        var x = this.at(sel);
        this.lx = this.lx == null || RM ? x : this.lx + (x - this.lx) * E12;
        var t = 'translateX(' + F(this.lx) + 'px)';
        if (cov.at !== t) cov.style.transform = cov.at = t;
      },
      hit: function (x, y) {
        if (this.fan) return -1;
        if (G.up) {
          for (var j = 0; j < N; j++) {
            var e = y - this.at(j) - G.dw / 2;
            if (Math.abs(e) < G.dw / 2 && Math.abs(x - V.W / 2 - e * G.k) < G.w / 2) return j;
          }
          return Math.abs(x - V.W / 2) < G.w / 2 && y < this.at(sel) + G.dw && y > this.at(sel) - G.E + (sel ? G.dw - G.g : 0) ? sel : -1;
        }
        for (var i = 0; i < N; i++) {
          var l = this.at(i),
            d = x - l - G.dw / 2;
          if (Math.abs(d) < G.dw / 2 && Math.abs(y - G.cy - d * G.k) < G.h / 2) return i;
        }
        // the room in front of the open sheet, where its work stands
        var r = this.at(sel);
        return x < r + G.dw && x > r - G.E + (sel ? G.dw - G.g : 0) && y > G.y0 && y < G.y0 + G.h + G.S ? sel : -1;
      },
      grab: function () {
        this.held = { x: P.x };
      },
      pull: function () {},
      drop: function () {
        var d = P.x - this.held.x;
        this.held = null;
        if (Math.abs(d) > 36) pick(clamp(sel + (d < 0 ? 1 : -1), 0, N - 1));
      },
      words: function () {
        cov.className = 'cov c-' + D[sel].k + (G.mid ? ' mid' : '');
        lines(D[sel]);
      },
      picked: function () {
        mood();
        if (this.fan) return this.close(performance.now());
        this.t = performance.now();
        clearTimeout(this.w);
        if (RM) this.words();
        else {
          cov.classList.add('off');
          this.w = setTimeout(this.words.bind(this), 170);
        }
      },
      tap: function () {
        if (!this.fan) return false;
        var i = piled ? -1 : hitCards(P.x, P_y());
        if (i === sel) this.close(performance.now());
        else if (i >= 0 && i < N) pick(i);
        return true;
      },
      keys: function (d) {
        pick((sel + d + N) % N);
        cards[sel].el.focus({ preventScroll: true });
      },
    },

    sentence: {
      q: true,
      enter: function (was) {
        if (was && was !== 'word' && !RM) spellOn(); // from another layout, it is written in names first
      },
      leave: function () {
        spell = null;
      },
      geo: function () {
        sent.classList.remove('spells');
        // the home: a project's question comes up beside the menu, and the sentence gets the rest
        var ph = V.phone,
          bar = V.W >= 1080 || (V.low && !ph),
          xx = V.W > 2100,
          W = V.W - 2 * V.m - (ph ? 0 : 4),
          vw = ph ? W : xx ? 400 : 300,
          vh = askH(),
          rowH = ph ? 0 : vh,
          gap = bar ? 0 : ph ? 14 : clamp(V.H * 0.03, 16, 34),
          tp = V.top + (ph ? 54 : 0),
          H = V.H - tp - V.bot - (bar ? clamp(V.H * 0.022, 10, 30) : rowH + gap),
          real = theSentence(),
          f = setSentence(W, H, ph ? 96 : V.wide ? V.W * 0.13 : 150, real),
          lh = clamp(H / f.n / f.s, 1, ph ? 1.06 : 1.12),
          h = f.n * f.s * lh,
          top = tp + (H - h) * (bar ? 0.42 : 0.4),
          ry = bar ? V.H - 50 : top + h + gap + rowH / 2;
        sent.style.left = V.m + 'px';
        sent.style.top = top + 'px';
        sent.style.lineHeight = f.s * lh + 'px';
        VB = { x: V.W - V.m - vw, y: ph ? V.H : ry - vh / 2, w: vw, h: vh, a: 'right' };
        if (real) {
          lh = real.lh / f.s;
          top = matchSentence(real);
          if (real.ask) VB = { x: real.ask.x, y: real.ask.y, w: real.ask.w, h: real.ask.h, a: VB.a, s: real.ask.s };
        }
        G = { slots: [], words: [], lh: f.s * lh, pop: (real && real.pop) || 1 };
        slots.forEach(function (s, i) {
          var x = 0,
            y = 0,
            e = s;
          while (e && e !== sent) {
            x += e.offsetLeft;
            y += e.offsetTop;
            e = e.offsetParent;
          }
          G.slots.push({ x: V.m + x + s.offsetWidth / 2, y: top + y + s.offsetHeight / 2, w: s.offsetWidth, h: s.offsetHeight });
          var w = words[i];
          x = 0;
          y = 0;
          e = w;
          while (e && e !== sent) {
            x += e.offsetLeft;
            y += e.offsetTop;
            e = e.offsetParent;
          }
          G.words.push({ x: V.m + x, y: top + y, w: w.offsetWidth, h: w.offsetHeight });
        });
        G.tok = $$('.ln>*', sent).map(function (e) {
          var x = 0,
            q = e;
          while (q && q !== sent) {
            x += q.offsetLeft;
            q = q.offsetParent;
          }
          var a = $('a', e),
            i = a ? +a.dataset.i : -1,
            ln = $$('.ln', sent).indexOf(e.parentNode);
          return { e: e, i: i, x: V.m + x, w: e.offsetWidth, y: top + ln * G.lh, h: G.lh };
        });
        G.spot = {};
        G.pw = Math.min(clamp(V.W * 0.21, 220, 400), V.H * 0.31);
        G.ph = G.pw * 1.24;
        if (spell) spellSet();
      },
      spot: function (i) {
        if (G.spot[i]) return G.spot[i];
        var W = V.W,
          pw = G.pw,
          ph = G.ph,
          me = G.tok.filter(function (t) {
            return t.i === i;
          })[0],
          s = G.slots[i],
          best = null,
          x,
          y,
          lo = Math.min(V.H - V.bot + 20, VB.y) - 16 - ph;
        for (y = 22; y <= lo + 0.1; y += Math.max(6, (lo - 22) / 26))
          for (x = V.m; x <= W - V.m - pw + 0.1; x += (W - 2 * V.m - pw) / 44) {
            if (y < 78 && (x < V.m + 290 || x + pw > W - V.m - 150)) continue;
            if (x < me.x + me.w + 10 && x + pw > me.x - 14 && y < me.y + me.h * 0.98 + 6 && y + ph > me.y + me.h * 0.06 - 6) continue;
            var c = 0;
            G.tok.forEach(function (t) {
              if (over(t, x, y, pw, ph)) c += t.w * t.h * (t.i < 0 ? 0.8 : 1);
            });
            var dx = x + pw / 2 - (me.x + me.w / 2),
              dy = y + ph / 2 - (me.y + me.h / 2);
            c = c / (pw * ph) + (Math.hypot(dx, dy) / G.lh) * 0.62;
            if (!best || c < best.c) best = { c: c, x: x + pw / 2, y: y + ph / 2 };
          }
        best = best || { x: s.x, y: s.y - ph / 2 - G.lh * 0.5 };
        best.off = G.tok.filter(function (t) {
          return t.i !== i && over(t, best.x - pw / 2, best.y - ph / 2, pw, ph);
        });
        return (G.spot[i] = best);
      },
      place: function (now) {
        var W = V.W,
          H = V.H,
          out = [];
        if (spell && now) spellStep(now);
        for (var i = 0; i < N; i++) {
          var s = G.slots[i],
            on = i === hov,
            t;
          if (spell) s = { x: spell.s[i].x, y: s.y, w: spell.s[i].w, h: s.h, e: spell.s[i].e };
          t = T0({ x: s.x, y: s.y, w: s.w, h: s.h, rad: Math.min(RD, s.h * 0.2), z: on ? 40 : 2, no: 0 });
          if (on && !V.phone) {
            var pw = G.pw,
              ph = G.ph,
              b = this.spot(i),
              ns = Math.min(W > 1500 ? 64 : 52, pw * 0.2);
            t.w = pw;
            t.h = ph;
            t.x = b.x;
            t.y = b.y;
            t.r = b.x < s.x ? -2 : 2;
            t.rad = RD;
            t.sh = 1.3;
            t.no = 1;
            t.mo = 1;
            t.bob = 3;
            t.tilt = 0.8;
            artIn(t, i, pw * 0.07, ph * 0.06, pw * 0.86, ph * 0.94 - ns - 62);
            nameAt(t, midX(i, pw, ns), ph - 42 - ns, ns);
            midMeta(t, i);
          } else {
            artIn(t, i, s.w * 0.06, s.h * 0.07, s.w * 0.88, s.h * 0.86);
            t.aw *= G.pop; // on a phone the pictures lean out of their chips
            if (i === sel && this.home && now - this.home < 560) {
              if (now - this.home < 460) t.fa = 0; // its color comes back once it is clear of the letters
              t.z = 1;
              setZ(cards[i], 1);
            }
            if (i === 3 && spell) t.aw *= 0.88 + 0.12 * s.e;
            if (hov >= 0)
              t.o =
                !V.phone &&
                this.spot(hov).off.some(function (q) {
                  return q.i === i;
                })
                  ? 0
                  : 0.22;
            nameAt(t, 4, t.h * 0.2, s.h * 0.5);
          }
          t.jam = !!spell && (spell.is !== 'names' || spell.at.length > 0); // the work opens in step with the letters
          out.push(t);
        }
        return out;
      },
      word: function (x, y) {
        for (var i = 0; i < N; i++) {
          var r = G.words[i];
          if (x >= r.x - 6 && x <= r.x + r.w + 6 && y >= r.y && y <= r.y + r.h) return i;
        }
        return -1;
      },
      // the word itself grows; the card beside it opens the project
      tap: function () {
        var i;
        if (spell) {
          // a name turns into its word, and then the word grows; anywhere else, they all turn now
          i = spellAt(P.x, P_y());
          if (i >= 0) {
            spell.want = i;
            if (!spell.at[i]) spell.at[i] = performance.now();
          } else if (spell.is === 'names') spellGo(performance.now());
          return true;
        }
        i = this.word(P.x, P_y());
        if (i >= 0) flow('word', i, true);
        return i >= 0;
      },
      flow: function (i) {
        return i === sel ? 0 : 430; // the pictures come back with their words, once the big one has made room
      },
      hit: function (x, y) {
        if (spell) return -1;
        if (hov >= 0 && !V.phone && G.spot[hov]) {
          var b = G.spot[hov],
            c = cards[hov].s;
          if (Math.abs(x - b.x) < G.pw / 2 + 4 && Math.abs(y - b.y) < G.ph / 2 + 4 && Math.abs(c.x.v - b.x) < G.pw * 0.5) return hov;
        }
        return this.word(x, y);
      },
    },

    /* ---------- the layouts that move ---------- */
    // These run by their own rules rather than by the springs: place() hands back cards marked "hard", which go exactly where it says once
    // they have landed. grab(), pull() and drop() are what a drag does to them; nudge() is what keyboard focus does.

    /* One word of the sentence, grown big enough to take hold of. Pull it and the next word comes up in its place, bringing its work
       with it and turning the page its color. The words go round, so there is no end to pull against. */
    word: {
      free: true,
      sticky: true,
      swipe: true,
      q: true,
      on: -1,
      auto: false, // the words change by themselves, one after another and round again, and wait while someone has hold of one
      p: 0, // where the reel is, in words
      v: 0,
      to: 0,
      r: null,
      last: {},
      flow: function () {
        return 0;
      },
      enter: function (was) {
        this.auto = !RM;
        this.wait = this.p != null && was === 'sentence' ? 6000 : 3000; // the word that was chosen stays a little longer than the ones that follow
        this.from = null;
        if (was === 'sentence' && !RM && G.words) {
          // out of the sentence it comes, and the words before it go up to the top of the page
          var mid = this.run && this.r === sel; // called back before it was home: it turns round where it is
          this.from = { a: ink(mid ? wordV[sel].firstChild : this.mine()), l: mid ? $$('span', wordL).map(ink) : this.lead().map(ink) };
          this.stop();
          this.tidy();
          sent.classList.remove('homing');
          wordE.classList.add('grow');
          this.hide([this.mine()].concat(this.lead()));
          cards.forEach(function (c) {
            c.o0 = c.s.o.v;
            c.lx = c.s.nx.v - c.s.x.v;
            c.ly = c.s.ny.v - c.s.y.v;
          });
        }
        this.p = this.to = this.r = sel;
        this.v = 0;
        this.held = null;
        this.spun = false;
        this.t = this.born = performance.now();
        this.say(sel);
      },
      // "I design how people", in the sentence: the part of it on the first line. The rest fades, rather than cross it on the way
      lead: function () {
        var l = $$('.w', sent).slice(0, 4);
        return l.filter(function (e) {
          return e.parentNode === l[0].parentNode;
        });
      },
      // the words at the top of the page, on their way there or back
      top: function (at, back, ms, mid) {
        return $$('span', wordL).map(function (e, i) {
          return at[i]
            ? carry(e, at[i], back, ms, mid && mid[i])
            : e.animate(back ? [{ opacity: 1 }, { opacity: 0, offset: 0.25 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], {
                duration: ms,
                fill: 'both',
              });
        });
      },
      stop: function () {
        (this.run || []).forEach(function (a) {
          a.cancel();
        });
        this.run = null;
        clearTimeout(this.cw);
      },
      mine: function () {
        return $('a', words[sel]);
      },
      hide: function (l) {
        this.hid = l;
        l.forEach(function (e) {
          e.classList.add('took');
        });
      },
      // when the letters have arrived
      tidy: function () {
        clearTimeout(this.tw);
        wordE.classList.remove('grow');
        (this.hid || []).forEach(function (e) {
          e.style.setProperty('transition', 'none', 'important'); // the same letters in the same place: nothing to see
          e.classList.remove('took');
          void e.offsetWidth;
          e.style.transition = '';
        });
        this.hid = null;
      },
      still: function (ms) {
        var self = this;
        clearTimeout(this.tw);
        this.tw = setTimeout(function () {
          self.tidy();
          clearTimeout(self.cw);
          self.cw = setTimeout(function () {
            self.stop();
          }, 320);
        }, ms);
      },
      // and back into it, to the very place it came from
      left: function (n) {
        var self = this,
          v = wordV[this.r].firstChild;
        if (n !== 'sentence' || RM) {
          this.stop();
          this.tidy();
          return;
        }
        var mid = this.run && ink(v),
          midL = this.run && $$('span', wordL).map(ink);
        this.stop();
        this.tidy();
        // the rest of the sentence comes in where it stands, once the word has made room for it
        sent.classList.add('homing', 'primed');
        void sent.offsetWidth;
        sent.classList.remove('primed');
        clearTimeout(this.bw);
        this.bw = setTimeout(function () {
          sent.classList.remove('homing');
        }, 1300);
        LAY.sentence.home = performance.now();
        wordE.classList.add('grow');
        this.hide([this.mine()].concat(this.lead()));
        wordV.forEach(function (e, i) {
          if (i !== self.r) e.style.visibility = 'hidden';
          e.last = {};
        });
        this.run = [carry(v, ink(this.mine()), true, 860, mid)].concat(this.top(this.lead().map(ink), true, 860, midL));
        this.still(880);
        // its picture goes with it; the others are waiting in the line
        var T = LAY.sentence.place();
        cards.forEach(function (c) {
          if (c.i >= N || c.i === sel) return;
          jump(c, T[c.i]);
          c.s.o.v = 0;
          c.T = Object.assign({}, T[c.i], { o: 0 });
        });
      },
      leave: function (n) {
        // only the word in front hands its name on
        cards.forEach(function (c) {
          if (c.i < N && (c.i !== sel || n === 'sentence')) c.s.no.v = 0;
        });
        wordL.classList.remove('h');
        this.on = -1;
        say(-1);
      },
      geo: function () {
        var W = V.W,
          H = V.H,
          m = V.m,
          ph = V.phone,
          mid = !V.wide, // the work goes under the word
          low = beside(true),
          y0 = ph ? V.top + 58 : V.top + 2,
          ls = mid ? Math.min(W * 0.121, H * 0.068) : clamp(H * 0.086, 44, W * 0.062),
          yl = y0 + ls * 1.06, // the foot of the line
          cs = ph ? clamp(H * 0.044, 30, 40) : clamp(H * 0.05, 34, 64),
          big = W > 2100,
          bare = (W - 2 * m) / N < 96, // no room for the projects' names in the row
          rh = bare ? 34 : big ? 82 : 66,
          rt = low - (ph ? 12 : 20) - rh, // the row of words
          ch = mid ? cs * 1.24 : 0,
          self = this;
        if (this.r == null) this.enter();
        gc.font = 'italic 100px "Instrument Serif", ui-serif, Georgia, serif';
        if ('letterSpacing' in gc) gc.letterSpacing = '-4px';
        G = { low: low, mid: mid, ls: ls, cs: cs, rt: rt, rh: rh, x: [], w: [], at: [], fs: [] };
        G.cw = W - 2 * m;
        wordL.style.cssText = 'left:' + (m - ls * 0.03) + 'px;top:' + y0 + 'px;font-size:' + ls + 'px';
        wordR.className = 'word__row' + (bare ? ' bare' : '');
        wordR.style.cssText =
          'left:' +
          m +
          'px;width:' +
          G.cw +
          'px;top:' +
          rt +
          'px;height:' +
          rh +
          'px;--rs:' +
          (bare ? clamp(W * 0.043, 14, 20) : big ? 34 : 26) +
          'px;--rn:' +
          (big ? 20 : 16) +
          'px';
        G.cy = mid ? rt - ch - (ph ? 10 : 18) : rt;
        wordC.className = 'word__cap mid';
        wordC.style.cssText = mid ? 'left:' + m + 'px;width:' + G.cw + 'px;font-size:' + (ph ? 16 : 20) + 'px;--cs:' + cs + 'px' : 'display:none';
        G.yl = yl;
        G.lw = wordL.offsetWidth;
        this.say(this.r);
        // the word and its work fill the page between them, whichever word it is
        var gap = clamp(H * 0.012, 6, 18),
          room = G.cy - yl - gap,
          top = mid ? 0 : y0 + ls * 0.3,
          max = mid ? room * (ph ? 0.44 : 0.46) : (room - 12) / 0.99;
        D.slice(0, N).forEach(function (d, i) {
          var b = gc.measureText(d.v + '.'),
            wd = b.width / 100,
            lap = i === 3 ? -0.02 : 0.22, // how far the work may stand in over the end of the word; Spotify's low corner would cover the period
            tall = G.cy - top - (mid ? 0 : 26),
            aw = mid ? 0 : Math.min(W * 0.43, tall * 0.94 * ratio[i], tall * 1.25);
          G.fs[i] = mid ? Math.min(max, (W - 2 * m) / wd) : Math.min(max, (W - 2 * m - aw) / (wd - lap));
          G.w[i] = wd * G.fs[i];
          G.x[i] = Math.max(m - G.fs[i] * 0.02, (b.actualBoundingBoxLeft / 100) * G.fs[i] + (ph ? 5 : 8)); // the tail of a p stays on the page
          G.at[i] = { w: aw, h: aw / ratio[i], x: W - m - aw / 2 - Math.max(0, W - 2 * m - aw - (wd - lap) * G.fs[i]) * 0.22 };
        });
        G.fm = Math.max.apply(null, G.fs);
        G.yb = yl + gap + G.fm * 0.75;
        G.L = G.fm * 0.94; // from one word to the next
        G.wt = yl - ls * 0.18;
        G.wh = (mid ? G.yb + G.fm * 0.72 : rt - 4) - G.wt;
        D.slice(0, N).forEach(function (d, i) {
          var a = G.at[i];
          if (mid) {
            var t0 = G.yb + G.fm * (ph ? 0.02 : 0),
              tall = G.cy - (ph ? 8 : 16) - t0;
            a.w = Math.min(W * 0.94, tall * 1.02 * ratio[i]);
            a.h = a.w / ratio[i];
            a.x = W / 2;
            a.y = t0 + tall / 2;
          } else a.y = Math.min(rt - 34 - a.h / 2, top + (rt - top) * 0.52);
          wordV[i].style.left = G.x[i] + 'px';
          wordV[i].style.fontSize = F(G.fs[i]) + 'px';
        });
        wordW.style.cssText = 'top:' + G.wt + 'px;height:' + G.wh + 'px;--f1:' + (yl + gap - G.wt) + 'px;--f2:' + (mid ? G.fm * 0.3 : 24) + 'px';
        self.at = null;
      },
      say: function (i) {
        wordC.firstChild.firstChild.textContent = D[i].n;
        wordC.lastChild.textContent = D[i].c;
        wordC.classList.remove(this.sk);
        wordC.classList.add((this.sk = 'c-' + D[i].k));
        wordT.forEach(function (e, j) {
          e.classList.toggle('on', j === i);
        });
        this.on = i;
        say(-1);
      },
      // the word in the row that is under a point
      // the line at the top, which puts the word back in its sentence
      line: function (x, y) {
        return y > G.yl - G.ls * 1.1 && y < G.yl + 4 && x > V.m - 6 && x < V.m + G.lw + 10;
      },
      cell: function (x, y) {
        return y > G.rt - 6 && y < G.rt + G.rh + 4 && x > V.m && x < V.W - V.m ? Math.floor(((x - V.m) / G.cw) * N) : -1;
      },
      mod: function (i) {
        return ((Math.round(i) % N) + N) % N;
      },
      place: function (now) {
        var dt = clamp((now - (this.n || now)) / 1000, 0, 0.034),
          lx = RM ? 0 : P.lx - 0.5,
          ly = RM ? 0 : P.ly - 0.5,
          out = [],
          i;
        this.n = now;
        if ((hov >= 0 && !away(now)) || down || open >= 0 || kb || panel || sy > 4 || piled || Math.abs(this.p - this.to) > 0.02) this.t = now;
        if (this.auto && now - this.t > this.wait) {
          this.wait = 3000;
          if (hov >= 0) setHov(-1, true);
          this.to += 1;
          this.t = now;
        }
        if (!this.held) {
          if (RM) {
            this.p = this.to;
            this.v = 0;
          } else {
            var k = this.spun ? 16 : 74,
              c = this.spun ? 7.6 : 15.8;
            for (i = 0; i < 4; i++) {
              this.v += (k * (this.to - this.p) - c * this.v) * (dt / 4);
              this.p += this.v * (dt / 4);
            }
            if (Math.abs(this.to - this.p) < 0.0004 && Math.abs(this.v) < 0.004) {
              // home; and the count starts again from the first turn of the reel
              this.p = this.to = this.mod(this.to);
              this.v = 0;
              this.spun = false;
            }
          }
        }
        var r = this.mod(this.p);
        if (r !== this.r) {
          this.r = r;
          this.say(r);
          if (open < 0) {
            this.own = true;
            pick(r);
            this.own = false;
            if (!away(now) && !P.touch && !down && !kb) setHov(hit()); // the page moved, not the pointer
          }
        }
        for (i = 0; i < N; i++) {
          var a = G.at[i],
            d = i - this.p;
          d = clamp(d - Math.round(d / N) * N, -1.25, 1.25);
          var f = Math.abs(d),
            z = 1 - 0.14 * f,
            t = T0({
              x: a.x - lx * 22,
              y: a.y + d * G.L * (V.phone ? 1.5 : 1.05) - ly * 12 + (RM ? 0 : Math.sin(now / 1100) * 4),
              w: a.w * z,
              h: a.h * z,
              fa: 0,
              z: 12 - Math.round(f * 4),
              rad: 20,
              tilt: 0.7,
              ar: d * 5,
              att: 0,
              o: G.mid ? clamp((1 - f) * 4.4 - 2.1, 0, 1) : clamp((1 - f) * 2.8 - 0.62, 0, 1), // under the word, one leaves before the next arrives
              hard: true,
              now: true,
            });
          artIn(t, i, 0, 0, t.w, t.h);
          t.nx = V.m;
          t.ny = G.cy;
          t.ns = G.cs;
          var gone = now - this.born;
          if (f >= 1 && gone < 700 && cards[i].s && cards[i].T) {
            // on the way in, the rest are gone at once, where they stand
            HARD.concat('ar', 'fa').forEach(function (k) {
              t[k] = cards[i].s[k].v;
            });
            t.hard = false;
            cards[i].s.o.v = t.o = (cards[i].o0 || 0) * (1 - ease2(clamp(gone / 170, 0, 1)));
          } else if (cards[i].lx != null && gone < 700 && i === sel) {
            // and the card's label leaves with the card
            t.nx = cards[i].s.nx.v = cards[i].s.x.v + cards[i].lx;
            t.ny = cards[i].s.ny.v = cards[i].s.y.v + cards[i].ly;
            t.hard = gone > 500;
            if (gone < 640) {
              t.z = 1; // behind the letters until they have gone by
              setZ(cards[i], 1);
            }
          }
          out.push(t);
        }
        // the open project says its name where it lands; the one under the word just goes
        if (open >= 0 && this.was !== open && open < N) cards[open].s.no.v = 0;
        this.was = open;
        return out;
      },
      after: function () {
        var now = this.n,
          self = this,
          near = Math.round(this.p),
          f = this.p - near;
        put(this, 'd', wordR, '--p', this.auto ? F(clamp(((now - this.t) / this.wait) * 100, 0, 100)) + '%' : '100%');
        cards.forEach(function (c) {
          if (c.i < N) flag('mu' + c.i, c.el, 'mute', c.i !== open);
        });
        flag('ow', stage, 'on-word', this.over(P.x, P_y()) && hov >= 0);
        if (this.at === this.p) return;
        this.at = this.p;
        wordV.forEach(function (e, i) {
          e.last = e.last || {};
          var d = i - self.p;
          d -= Math.round(d / N) * N;
          var a = Math.abs(d);
          put(e, 'v', e, 'visibility', a < 1 ? 'inherit' : 'hidden');
          if (a >= 1) return;
          put(e, 't', e, 'transform', 'translate3d(0,' + F(G.yb - G.wt - G.fs[i] * 0.84 + d * G.L) + 'px,0)');
          put(e, 'o', e, 'opacity', F(a <= 0.5 ? 1 : clamp(Math.abs(f) * 7, 0, 1) * (d < 0 ? 1.3 - a * 0.6 : 1)));
        });
        if (this.from) {
          var g = this.from,
            v = wordV[this.r].firstChild;
          this.from = null;
          this.run = [carry(v, g.a)].concat(this.top(g.l, false, 980));
          this.still(1000);
        }
        put(this, 'co', wordC, 'opacity', F(clamp(1 - Math.abs(f) * 5, 0, 1)));
        put(this, 'ct', wordC, 'transform', 'translate3d(0,' + F(G.cy - f * G.L * 0.4) + 'px,0)');
        if (open < 0) mood();
      },
      // is this on the word itself, where a finger pulls rather than scrolls?
      over: function (x, y) {
        return this.r != null && G.x && x < G.x[this.r] + G.w[this.r] && y > G.yb - G.fs[this.r] * 0.8 && y < G.yb + G.fs[this.r] * 0.24;
      },
      press: function (e) {
        return e.pointerType === 'touch' && sy < V.H * 0.05 && this.over(P.x, P_y());
      },
      hit: function (x, y) {
        var c = cards[this.r].s,
          art = Math.abs(x - c.x.v) < c.w.v * 0.46 && Math.abs(y - c.y.v) < c.h.v * 0.46;
        var k = this.cell(x, y);
        wordL.classList.toggle('h', this.line(x, y) && !P.touch);
        if (this.line(x, y)) return -2;
        wordT.forEach(function (e, j) {
          e.classList.toggle('h', j === k && !P.touch);
        });
        return k >= 0 ? -2 : art || this.over(x, y) || (G.mid && x > V.m && x < V.m + G.cw && y > G.cy && y < G.rt - 6) ? this.r : -1;
      },
      tap: function () {
        if (open < 0 && this.line(P.x, P_y())) {
          fold();
          return true;
        }
        // a word in the row brings itself up, the short way round
        var k = open < 0 ? this.cell(P.x, P_y()) : -1,
          d;
        if (k < 0) return false;
        this.spun = false;
        d = k - this.mod(this.to);
        this.to = Math.round(this.to) + d - Math.round(d / N) * N;
        return true;
      },
      grab: function () {
        this.spun = false;
        this.held = {
          p: this.p,
          x: P.x,
          y: P.cy,
          side: Math.abs(P.x - down.x) > Math.abs(P.cy - down.y) * 1.2, // a pull to the side turns it too
          lp: this.p,
          lt: performance.now(),
          v: 0,
        };
      },
      pull: function () {
        var h = this.held,
          n = performance.now();
        this.p = h.p - (h.side ? (P.x - h.x) / (V.W * (V.phone ? 0.62 : 0.4)) : (P.cy - h.y) / G.L);
        if (n > h.lt) h.v = h.v * 0.45 + ((this.p - h.lp) / ((n - h.lt) / 1000)) * 0.55;
        h.lp = this.p;
        h.lt = n;
      },
      drop: function () {
        var h = this.held,
          from = Math.round(h.p),
          moved = this.p - h.p,
          v = performance.now() - h.lt > 90 ? 0 : clamp(h.v, -7, 7),
          to = Math.round(this.p + v * 0.2);
        if (to === from && Math.abs(moved) > 0.12 && v * moved >= 0) to += moved < 0 ? -1 : 1; // a small pull is enough
        this.to = clamp(to, from - 3, from + 3);
        this.v = v;
        this.held = null;
      },
      picked: function (now) {
        if (this.own) return;
        var d = sel - this.mod(this.to);
        this.to = Math.round(this.to) + d - Math.round(d / N) * N;
        if (now) {
          this.p = this.to;
          this.v = 0;
          this.r = sel;
          this.say(sel);
        }
      },
      keys: function (d) {
        this.spun = false;
        this.to = Math.round(this.to) + d;
        onto(this.mod(this.to));
      },
      key: function (e) {
        // up and down as well, for someone already going through them by keyboard
        var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (!d || !kb || panel || e.metaKey || e.ctrlKey || e.altKey || !document.activeElement.classList.contains('card')) return false;
        e.preventDefault();
        this.keys(d);
        return true;
      },
      again: function () {
        // once round, through all eight
        this.auto = !RM;
        this.spun = true;
        this.to = Math.round(this.to) + N;
      },
    },

    /* A design file to work in. Everything on the paper can be picked up, moved and resized, the line and the intro too, and a drag on
       bare paper draws a new box to write in. Things line up with each other as they pass, stay on the page, and are kept for the visit. */
    canvas: {
      free: true,
      keep: true,
      top: 0,
      tool: 'move',
      geo: function () {
        var ph = !V.wide, // two columns, on anything taller than it is wide
          lg = V.phone && ph, // a phone: a few large frames to a screen, and the rest of the sheet below it
          short = V.H < 800,
          // x, y, w, h on a 1392 by 726 sheet (358 by 676 in two columns): the projects in order, Services, Read.me, the line; the last number is free
          S = lg ? [358, 1626] : ph ? [358, 676] : [1392, 726],
          L = lg
            ? [
                [0, 424, 172, 206],
                [0, 0, 358, 272],
                [186, 424, 172, 206],
                [0, 640, 358, 262], // its top shows at the foot of the first screen: there is more
                [0, 916, 172, 214],
                [0, 1144, 358, 234],
                [186, 916, 172, 214],
                [0, 1392, 358, 234],
                null,
                null,
                [0, 288, 358, 96], // the line, with a row to itself
                null,
              ]
            : ph
            ? [
                [0, 181, 172, 121],
                [0, 0, 358, 175],
                [186, 181, 172, 121],
                [0, 432, 172, 119],
                [186, 432, 172, 119],
                [0, 557, 172, 119],
                [186, 307, 172, 120],
                [186, 557, 172, 119],
                null,
                null,
                [0, 313, 172, 72], // the line, with Google beside it
                null,
              ]
            : [
                [0, 0, 286, 326],
                [310, 0, 560, 404],
                [894, 0, 254, 336],
                [602, 540, 268, 186],
                [1172, 0, 220, 336],
                [0, 350, 286, 208],
                [310, 540, 268, 186],
                [894, 360, 498, 366],
                null,
                null,
                [310, short ? 420 : 415, 560, short ? 104 : 122], // the line, under Instagram
                null,
              ];
        G = { x: V.m, y: V.phone ? V.top + 62 : V.top - 2, w: V.W - 2 * V.m, tall: ph, n: V.phone ? 19 : clamp(Math.min(V.W * 0.017, V.H * 0.03), 20, 40) };
        G.h = V.H - V.bot - (V.phone || V.low ? 2 : -6) - G.y;
        if (lg) G.h = (clamp(G.h, 500, 860) * S[1]) / 676; // the first screen is 676 of it
        this.long = lg;
        if (!lg) this.todo = [];
        body.classList.toggle('is-long', lg);
        G.nh = G.n * 1.24;
        // a place left open for whoever is looking, where there is room for one
        G.idea = ph ? null : { l: G.x + 1, t: G.y + (594 / 726) * G.h, w: (286 / 1392) * G.w - 2, h: (132 / 726) * G.h - 1 };
        ghost.style.cssText = G.idea
          ? 'left:' +
            px(G.idea.l) +
            'px;top:' +
            px(G.idea.t) +
            'px;width:' +
            px(G.idea.w) +
            'px;height:' +
            px(G.idea.h) +
            'px;font-size:' +
            F(Math.min(G.idea.w * 0.135, G.idea.h * 0.34)) +
            'px'
          : 'display:none';
        this.way = lg ? 'long' : ph ? 'tall' : 'wide';
        // where each thing is, as a share of the sheet: the frame itself, without its label
        G.home = L.map(function (c, i) {
          if (!c) return null;
          var o = [c[0] / S[0], c[1] / S[1], c[2] / S[0], c[3] / S[1]];
          if (i < ALL) {
            o[1] += G.nh / G.h;
            o[3] -= G.nh / G.h;
          }
          return o;
        });
        G.home[10][3] *= ph ? 0.94 : 0.9;
        G.room = ((lg ? 122 : ph ? 113 : short ? 106 : 124) / S[1]) * G.h; // how tall the line may be, link and all
        this.wide = null;
        root.style.setProperty('--label', G.n + 'px');
        root.style.setProperty('--tag', F(100 / G.n));
        this.store();
        this.text();
      },
      /* what has been changed: kept for the visit, one set for each shape of page */
      store: function (save) {
        if (!this.kept) {
          try {
            this.kept = JSON.parse(sessionStorage.getItem('homeCanvas')) || {};
          } catch (e) {
            this.kept = {};
          }
        }
        var k = (this.set = this.kept[this.way] = this.kept[this.way] || { at: {}, box: [], z: [] });
        if (save)
          try {
            sessionStorage.setItem('homeCanvas', JSON.stringify(this.kept));
          } catch (e) {}
        this.boxes();
        var ch = !!(Object.keys(k.at).length || k.box.length);
        flag('cch', tools, 'changed', ch);
        toolB.undo.disabled = !(this.past && this.past.length);
        toolB.tidy.disabled = !ch;
      },
      snap: function () {
        this.past = this.past || [];
        this.done = true;
        this.past.push(JSON.stringify([this.way, this.set]));
        if (this.past.length > 60) this.past.shift();
      },
      undo: function () {
        var p = this.past && this.past.pop();
        if (!p) return;
        p = JSON.parse(p);
        this.kept[p[0]] = p[1];
        this.settle('Undone');
      },
      tidy: function () {
        this.snap();
        this.kept[this.way] = null;
        this.done = false;
        this.settle('Everything is back in its place');
      },
      settle: function (said) {
        this.pick(-1);
        soften = performance.now() + 700;
        this.store(true);
        this.text();
        live.textContent = said;
      },
      // the frame of thing i, in pixels
      box: function (i) {
        var c = i > 11 ? this.set.box[i - 12].c : this.set.at[i] || G.home[i];
        if (!c) return null;
        var b = { l: G.x + c[0] * G.w, t: G.y + c[1] * G.h, w: c[2] * G.w, h: c[3] * G.h };
        if (i === 10) b.w = this.line(b.h).w;
        return b;
      },
      put: function (i, b) {
        var c = [(b.l - G.x) / G.w, (b.t - G.y) / G.h, b.w / G.w, b.h / G.h];
        if (i > 11) this.set.box[i - 12].c = c;
        else this.set.at[i] = c;
        if (i === 10) this.text();
      },
      ids: function () {
        var o = [];
        for (var i = 0; i < 12 + this.set.box.length; i++) if (i > 11 || G.home[i]) o.push(i);
        return o;
      },
      rank: function (i) {
        return this.set.z.indexOf(this.id(i));
      },
      id: function (i) {
        return i > 11 ? 'b' + this.set.box[i - 12].n : i;
      },
      front: function (i) {
        var z = this.set.z,
          k = this.id(i),
          a = z.indexOf(k);
        if (a >= 0) z.splice(a, 1);
        z.push(k);
      },
      // the line
      text: function () {
        var g = this.box(10);
        VB = { x: g.l, y: g.t, w: 300, h: 0, a: 'left' };
        this.lay10(g);
      },
      /* The line. It says everything once, after the boxes are drawn; then all but its first word goes, and the outline of a picked thing
         goes from project to project with the word that belongs to each. Pointing at a project brings its word up; moving, sizing or
         drawing anything ends the round, and Tidy up starts it again. */
      line: function (h) {
        var m = this.wide,
          H = G.home[10][3] * G.h,
          k = Math.max(1, h / H),
          W = G.home[10][2] * G.w * k,
          still = this.says === 'still',
          o = {};
        if (!m) {
          // measured on the page itself, at 100px, since the words stand as pieces with their own spaces
          var rows = G.tall ? [0, 2, 5] : [2], // after which words the whole line breaks
            wide = function (q) {
              return Math.max.apply(
                null,
                $$(q, probe10).map(function (e) {
                  return e.getBoundingClientRect().width;
                }),
              );
            };
          probe10.innerHTML =
            '<span>' +
            this.spelled(rows).split('<br>').join('</span><br><span>') +
            '</span><br><b>I design how</b>' +
            D.slice(0, N)
              .map(function (d) {
                return '<br><b>people <i class="offer__k c-' + d.k + '">' + d.v + '.</i></b>';
              })
              .join('');
          stage.appendChild(probe10);
          m = this.wide = { one: wide(':scope > b') + 3, all: wide(':scope > span') + 3, n: rows.length + 1, rows: rows };
          probe10.textContent = '';
        }
        o.fs = Math.min(h / 1.86, ((W - 2) / m.one) * 100);
        o.f2 = Math.min(o.fs, ((W - 6) / m.all) * 100, (G.room * k - (still ? 34 : 0)) / m.n / 1.02);
        o.w1 = (o.fs * m.one) / 100;
        o.cw = k > 1 ? Math.max(W / k, G.tall ? 0 : o.w1 + 236) : W; // however large it's drawn, its link stays close by
        o.w = still || this.says === 'all' ? (o.f2 * m.all) / 100 : o.w1;
        o.h = still || this.says === 'all' ? o.f2 * m.n * 1.02 : o.fs * 1.86;
        return o;
      },
      // the whole line, broken after the words in br
      spelled: function (br) {
        var t = '<span class="offer__a">I design how</span> <span class="offer__b">people</span>' + (br[0] === 0 ? '<br>' : ' ');
        D.slice(0, N).forEach(function (d, i) {
          t += '<span class="offer__v">' + (i === N - 1 ? 'and ' : '') + '<span class="offer__k c-' + d.k + '">' + d.v + '</span><i>' + (i === N - 1 ? '.' : ',') + '</i></span>' + (i && br.indexOf(i) >= 0 ? '<br>' : ' ');
        });
        return t;
      },
      lay10: function (g) {
        var o = this.line(g.h),
          left = o.cw - o.w1 - 22,
          under = G.tall || this.says === 'still';
        offer.style.cssText = 'left:' + F(g.l) + 'px;top:' + F(g.t) + 'px;width:' + F(o.cw) + 'px;--fs:' + F(o.fs) + 'px;--f2:' + F(o.f2) + 'px;z-index:' + (6 + this.rank(10));
        offer.classList.toggle('is-under', under);
        offer.classList.toggle('is-low', V.H < 500);
        offer.classList.toggle('is-tight', G.tall ? true : !under && left < 226);
        offer.classList.toggle('is-tiny', !under && left < 164);
        if (offerAll.rows !== String(this.wide.rows)) {
          offerAll.rows = String(this.wide.rows);
          offerAll.innerHTML = this.spelled(this.wide.rows);
        }
      },
      // which way the line stands: '' not here, 'all' the whole of it, 'one' a word at a time, 'still' the whole of it for good
      tell: function (how) {
        clearTimeout(this.tw);
        this.says = how;
        offer.className = 'offer' + (how ? ' on is-' + how : '');
        this.tour = { i: 0, t: performance.now() };
        this.out = null;
        if (how === 'one') this.word(0, true);
        if (G.home) this.lay10(this.box(10));
      },
      speak: function () {
        var self = this;
        if (RM) return this.tell('still');
        if (this.told) return this.tell('one');
        this.told = true;
        this.tell('all');
        $$('.offer__a,.offer__b,.offer__v', offerAll).forEach(function (e, i) {
          e.animate([{ opacity: 0, transform: 'translateY(0.42em)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: 90 * i, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
        });
        this.tw = setTimeout(function () {
          self.settle10();
        }, 3700);
      },
      // the whole line lets go of its other words, and what is left grows into its place
      settle10: function () {
        if (this.says !== 'all' || cur !== 'canvas') return;
        var get = function (r) {
            return [$('.offer__a', r), $('.offer__b', r), $('.offer__k', r) || $('.offer__w', r)].map(function (e) {
              return e.getBoundingClientRect();
            });
          },
          was = get(offerAll),
          o = this.line(this.box(10).h),
          self = this;
        $$('.offer__v', offerAll).forEach(function (e, i) {
          (i || G.tall ? [e] : [$('i', e)]).forEach(function (q) {
            q.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-0.18em)' }], { duration: 420, delay: 34 * (N - i), easing: 'ease', fill: 'both' });
          });
        });
        this.tw = setTimeout(function () {
          self.tell('one');
          var now = get(offerOne);
          [$('.offer__a', offerOne), $('.offer__b', offerOne), offerW].forEach(function (e, i) {
            if (i === 2 && G.tall)
              return e.animate([{ opacity: 0, transform: 'translateY(0.4em)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 560, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); // it was on a line of its own
            e.animate(
              [{ transform: 'translate(' + F(was[i].left - now[i].left) + 'px,' + F(was[i].top - now[i].top) + 'px) scale(' + (o.f2 / o.fs).toFixed(4) + ')' }, { transform: 'none' }],
              { duration: 900, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'backwards' },
            );
          });
          $('.offer__go', offer).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 640, fill: 'backwards' });
        }, 640);
      },
      word: function (i, cut) {
        if (this.wi === i && !cut) return;
        this.wi = i;
        var old = $$('.offer__k', offerW),
          e = el('span', 'offer__k c-' + D[i].k);
        e.textContent = D[i].v + '.';
        offerW.appendChild(e);
        old.forEach(function (q, j) {
          if (cut || j < old.length - 1) return q.remove();
          q.classList.add('past');
          q.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-0.34em)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
            q.remove();
          };
        });
        if (!cut && !RM)
          e.animate([{ opacity: 0, transform: 'translateY(0.4em)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 230, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      },
      // whose turn it is: the project pointed at, or the next one round; -1 when the outline has nowhere to be
      turn: function (now) {
        var t = this.tour,
          i = this.on;
        if (this.says !== 'one' || !t || this.draw || open >= 0 || piled) return -1;
        if (i >= 0 && i < N) {
          t.i = i;
          t.t = now;
          this.word(i);
          return -1;
        }
        if (this.done || i >= 0 || this.op || this.tool === 'box' || kb || panel || sy > V.H * 0.05) {
          t.t = now;
          return -1;
        }
        if (offer.matches(':hover, :focus-within')) t.t = Math.max(t.t, now - 1200); // it waits while the line is being read or used
        if (now - t.t > 2500) {
          if (now - t.t > 4000) t.t = now; // the page was away
          else {
            t.i = (t.i + 1) % N;
            t.t = now;
          }
        }
        this.word(t.i);
        return t.i;
      },
      /* the boxes people draw */
      boxes: function () {
        var self = this,
          want = this.set.box,
          have = (this.els = this.els || {});
        Object.keys(have).forEach(function (n) {
          if (
            !want.some(function (b) {
              return String(b.n) === n;
            })
          ) {
            var e = have[n];
            delete have[n];
            e.classList.add('gone');
            setTimeout(function () {
              e.remove();
            }, 320);
          }
        });
        want.forEach(function (b) {
          var e = have[b.n];
          if (!e) {
            e = have[b.n] = el(
              'div',
              'made c-' + b.k,
              '<span class="made__n sf"></span><p class="made__t sf" role="textbox" aria-multiline="true" spellcheck="false"></p><button class="made__x" type="button" title="Delete"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg></button>',
            );
            e.dataset.n = b.n;
            e.firstChild.textContent = 'Box ' + b.n;
            e.lastChild.setAttribute('aria-label', 'Delete box ' + b.n);
            var p = e.children[1];
            p.tabIndex = 0;
            p.setAttribute('aria-label', 'Box ' + b.n + ', write a note');
            p.addEventListener('focus', function () {
              self.write(b.n);
            });
            p.addEventListener('input', function () {
              if (p.textContent.length > 160) {
                p.textContent = p.textContent.slice(0, 160);
                getSelection().selectAllChildren(p);
                getSelection().collapseToEnd();
              }
              if (!p.textContent.trim()) p.textContent = '';
              self.fit(b.n);
            });
            p.addEventListener('blur', function () {
              e.classList.remove('writing');
              p.removeAttribute('contenteditable');
              var q = self.find(b.n);
              if (q && q.txt !== p.textContent) {
                self.snap();
                q.txt = p.textContent;
                self.store(true);
              }
            });
            e.lastChild.addEventListener('click', function (ev) {
              ev.stopPropagation();
              self.bin(b.n);
            });
            stage.insertBefore(e, lh);
          }
          var t = e.children[1];
          if (!e.classList.contains('writing') && t.textContent !== (b.txt || '')) t.textContent = b.txt || '';
        });
      },
      find: function (n) {
        return this.set.box.filter(function (b) {
          return b.n === +n;
        })[0];
      },
      write: function (n) {
        var e = this.els[n],
          p = e && e.children[1];
        if (!p || e.classList.contains('writing')) return;
        e.classList.add('writing');
        p.contentEditable = 'plaintext-only';
        if (p.contentEditable !== 'plaintext-only') p.contentEditable = 'true';
        p.focus({ preventScroll: true });
        getSelection().selectAllChildren(p);
        getSelection().collapseToEnd();
        this.pick(12 + this.set.box.indexOf(this.find(n)));
      },
      bin: function (n) {
        this.snap();
        this.set.box = this.set.box.filter(function (b) {
          return b.n !== +n;
        });
        this.pick(-1);
        this.store(true);
        live.textContent = 'Box ' + n + ' deleted';
      },
      fit: function (n) {
        // the note is set as large as its box allows
        var b = this.find(n),
          e = this.els[n];
        if (!b || !e) return;
        var p = e.children[1],
          w = b.c[2] * G.w - 32,
          h = b.c[3] * G.h - 28,
          s = clamp(Math.min(h * 0.6, w * 0.24), 15, 88);
        p.style.width = Math.max(20, w) + 'px';
        for (; s > 15; s -= s > 40 ? 3 : 1.5) {
          p.style.fontSize = s + 'px';
          if (p.offsetHeight <= h && p.scrollWidth <= w + 1) break;
        }
        p.style.fontSize = s + 'px';
      },
      /* pointing */
      pick: function (i) {
        this.on = i;
      },
      over: function (x, y) {
        // the topmost thing under a point
        var self = this,
          b = -1,
          z = -9;
        this.ids().forEach(function (i) {
          var q = self.box(i),
            r = i === 10 ? -8 : i > 11 ? 200 + self.rank(i) : self.rank(i),
            lab = i < ALL || i > 11 ? G.nh : 0;
          if (x > q.l - 2 && x < q.l + q.w + 2 && y > q.t - lab && y < q.t + q.h + 2 && r >= z) {
            b = i;
            z = r;
          }
        });
        return b;
      },
      edge: function (x, y, touch) {
        // which corner or side of the picked thing a point is on
        var i = this.on;
        if (!(i >= 0)) return '';
        var q = this.box(i),
          r = touch ? 22 : 11,
          s = touch ? 12 : 6;
        if (!q) return '';
        var L = Math.abs(x - q.l),
          R = Math.abs(x - q.l - q.w),
          T = Math.abs(y - q.t),
          B = Math.abs(y - q.t - q.h),
          inX = x > q.l - r && x < q.l + q.w + r,
          inY = y > q.t - r && y < q.t + q.h + r;
        if (!inX || !inY) return '';
        var cx = L < r ? 'w' : R < r ? 'e' : '',
          cy = T < r ? 'n' : B < r ? 's' : '';
        if (cx && cy) return cy + cx;
        if (i === 10) return '';
        return L < s ? 'w' : R < s ? 'e' : B < s ? 's' : T < s && q.h > 60 ? 'n' : '';
      },
      hit: function (x, y) {
        if (this.op) return -1;
        if (this.draw || past()) {
          stage.style.cursor = '';
          return -1;
        }
        if (this.tool === 'box') {
          stage.style.cursor = this.tip('cross');
          return -1;
        }
        if (P.touch) return this.over(x, y); // a finger picks things up by tapping them, not by passing over them
        var e = this.edge(x, y);
        if (!e) this.pick(this.over(x, y));
        var i = this.on;
        stage.style.cursor = e
          ? this.tip({ nw: 'nwse', se: 'nwse', ne: 'nesw', sw: 'nesw', n: 'ns', s: 'ns', e: 'ew', w: 'ew' }[e])
          : ''; // the arrow, which the whole site has
        return i < ALL ? i : -1;
      },
      press: function (e) {
        // answers true when this finger is about to work on something rather than scroll the page
        this.cut = !!this.draw; // a press that cuts the drawing short does only that, unless it goes on to drag something
        this.stop();
        var x = P.x,
          y = P_y(),
          t = e.pointerType === 'touch',
          was = this.on,
          w = document.activeElement;
        this.ready = null;
        if (past() || open >= 0 || y > G.y + G.h + 30) return false;
        this.quick();
        if (w && w.isContentEditable && !e.target.closest('.writing')) w.blur();
        if (e.target.closest('.made__x')) return false;
        if (this.tool !== 'box') {
          // a finger has hold of what it picked itself; a box that Canvas shows by itself is only scrolled by
          var g = !t || this.own === this.on ? this.edge(x, y, t) : '',
            i = g ? this.on : this.over(x, y);
          if (e.target.closest('.writing') && !g) return false;
          if (i >= 0) {
            this.ready = { type: g ? 'size' : 'move', i: i, g: g, x: x, y: y, b: this.box(i), was: was };
            if (t && !g && i !== this.own) this.lift(i);
            return !t || !!g || i === this.own;
          }
        }
        this.ready = { type: 'draw', x: x, y: y, was: was };
        return !t || this.tool === 'box';
      },
      // a finger that stays on something picks it up: it can then be moved, or resized by its corners
      lift: function (i) {
        var self = this,
          d;
        clearTimeout(this.lt);
        this.lt = setTimeout(function () {
          d = down;
          if (!d || d.mode || cur !== 'canvas' || open >= 0 || !self.ready || self.ready.i !== i) return;
          d.hold = d.lifted = true;
          self.own = i;
          self.done = true;
          self.front(i);
          self.pick(i);
          self.ready.was = i;
          var b = self.box(i);
          self.ring = { x: b.l + b.w / 2, y: b.t + b.h / 2, r: Math.max(b.w, b.h) / 2, t: performance.now() };
          if (navigator.vibrate) navigator.vibrate(8);
        }, 380);
      },
      grab: function () {
        var r = this.ready;
        clearTimeout(this.lt);
        if (!r) return;
        this.used = true;
        tools.classList.add('used');
        this.snap();
        if (r.type === 'draw') {
          var n = 1,
            ks = ['spotify', 'duolingo', 'instagram', 'playstation', 'etsy', 'nike'];
          this.set.box.forEach(function (b) {
            n = Math.max(n, b.n + 1);
          });
          this.set.box.push({ n: n, k: ks[(n - 1) % ks.length], c: [0, 0, 0, 0], txt: '' });
          r.i = 11 + this.set.box.length;
          r.n = n;
          r.b = { l: clamp(r.x, G.x, G.x + G.w), t: clamp(r.y, G.y + G.nh, G.y + G.h), w: 0, h: 0 };
          this.put(r.i, r.b);
          this.boxes();
        }
        this.op = r;
        this.front(r.i);
        this.pick(r.i);
        this.own = r.i;
        this.pull();
      },
      pull: function () {
        var o = this.op;
        if (!o) return;
        var dx = P.x - o.x,
          dy = P_y() - o.y,
          b = o.b,
          lab = o.i < ALL || o.i > 11 ? G.nh : 0,
          X0 = G.x,
          X1 = G.x + G.w,
          Y0 = G.y + lab,
          Y1 = G.y + G.h,
          l = b.l,
          t = b.t,
          r = b.l + b.w,
          d = b.t + b.h;
        if (o.type === 'move') {
          l = clamp(l + dx, X0, Math.max(X0, X1 - b.w));
          t = clamp(t + dy, Y0, Math.max(Y0, Y1 - b.h));
          r = l + b.w;
          d = t + b.h;
          var m = this.lines(o.i, [l, (l + r) / 2, r], [t, (t + d) / 2, d]);
          l = clamp(l + m[0], X0, Math.max(X0, X1 - b.w));
          t = clamp(t + m[1], Y0, Math.max(Y0, Y1 - b.h));
          this.put(o.i, { l: l, t: t, w: b.w, h: b.h });
        } else if (o.i === 10) {
          // the line keeps its proportions
          var up = /n/.test(o.g),
            k = clamp((b.h + (up ? -dy : dy) + (/w/.test(o.g) ? -dx : dx) * (b.h / b.w)) / b.h / 1, 0.2, 9),
            h = clamp((b.h * k - b.h) / 2 + b.h, 30, Math.min(G.h * 0.7, (b.h * (/w/.test(o.g) ? r - X0 : X1 - l)) / b.w, up ? d - Y0 : Y1 - t)),
            w = (b.w * h) / b.h;
          this.put(10, { l: /w/.test(o.g) ? r - w : l, t: up ? d - h : t, w: w, h: h });
        } else {
          var mw = o.type === 'draw' ? 0 : 84,
            mh = o.type === 'draw' ? 0 : 66,
            g = o.type === 'draw' ? (dy < 0 ? 'n' : 's') + (dx < 0 ? 'w' : 'e') : o.g,
            W = /w/.test(g),
            E = /e/.test(g),
            U = /n/.test(g),
            S = /s/.test(g),
            q;
          if (W) l = clamp(l + dx, X0, r - mw);
          if (E) r = clamp(r + dx, l + mw, X1);
          if (U) t = clamp(t + dy, Y0, d - mh);
          if (S) d = clamp(d + dy, t + mh, Y1);
          q = this.lines(o.i, W ? [l] : E ? [r] : [], U ? [t] : S ? [d] : []);
          if (W) l = clamp(l + q[0], X0, r - mw);
          if (E) r = clamp(r + q[0], l + mw, X1);
          if (U) t = clamp(t + q[1], Y0, d - mh);
          if (S) d = clamp(d + q[1], t + mh, Y1);
          this.put(o.i, { l: l, t: t, w: r - l, h: d - t });
          if (o.i > 11) this.fit(this.set.box[o.i - 12].n);
        }
        this.rule(o.i);
      },
      // how far to go to line up with something else on the page
      lines: function (me, xs, ys) {
        var self = this,
          near = V.phone ? 5 : 6,
          best = [near, near],
          out = [0, 0];
        this.ids().forEach(function (i) {
          if (i === me) return;
          var q = self.box(i);
          [
            [xs, [q.l, q.l + q.w / 2, q.l + q.w]],
            [ys, [q.t, q.t + q.h / 2, q.t + q.h]],
          ].forEach(function (p, a) {
            p[0].forEach(function (v) {
              p[1].forEach(function (u) {
                if (Math.abs(u - v) < Math.abs(best[a])) {
                  best[a] = Math.abs(u - v);
                  out[a] = u - v;
                }
              });
            });
          });
        });
        return out;
      },
      // the pink lines, drawn wherever two things agree
      rule: function (me) {
        var self = this,
          a = this.box(me),
          v = null,
          h = null;
        this.ids().forEach(function (i) {
          if (i === me) return;
          var q = self.box(i);
          [a.l, a.l + a.w / 2, a.l + a.w].forEach(function (x) {
            [q.l, q.l + q.w / 2, q.l + q.w].forEach(function (u) {
              if (Math.abs(u - x) < 0.6 && (!v || Math.abs(v[0] - u) < 1))
                v = [u, Math.min(v ? v[1] : 1e5, a.t, q.t), Math.max(v ? v[2] : 0, a.t + a.h, q.t + q.h)];
            });
          });
          [a.t, a.t + a.h / 2, a.t + a.h].forEach(function (y) {
            [q.t, q.t + q.h / 2, q.t + q.h].forEach(function (u) {
              if (Math.abs(u - y) < 0.6 && (!h || Math.abs(h[0] - u) < 1))
                h = [u, Math.min(h ? h[1] : 1e5, a.l, q.l), Math.max(h ? h[2] : 0, a.l + a.w, q.l + q.w)];
            });
          });
        });
        ruleV.style.cssText = v ? 'opacity:1;left:' + px(v[0]) + 'px;top:' + v[1] + 'px;height:' + (v[2] - v[1]) + 'px' : '';
        ruleH.style.cssText = h ? 'opacity:1;top:' + px(h[0]) + 'px;left:' + h[1] + 'px;width:' + (h[2] - h[1]) + 'px' : '';
      },
      drop: function () {
        var o = this.op;
        ruleV.style.cssText = ruleH.style.cssText = '';
        if (!o) return;
        this.op = null;
        var b = this.box(o.i);
        this.ring = { x: b.l + b.w / 2, y: b.t + b.h / 2, r: Math.max(b.w, b.h) / 2, t: performance.now() };
        if (o.type === 'draw') {
          if (b.w < 26 || b.h < 26) {
            this.past.pop();
            this.set.box.pop();
            this.set.z.pop();
            this.pick(-1);
            this.store(true);
            return;
          }
          if (b.w < 84 || b.h < 60) {
            b.w = Math.max(84, b.w);
            b.h = Math.max(60, b.h);
            b.l = Math.min(b.l, G.x + G.w - b.w);
            b.t = Math.min(b.t, G.y + G.h - b.h);
            this.put(o.i, b);
          }
          this.use('move');
          this.fit(o.n);
          live.textContent = 'Box ' + o.n + ' drawn';
          if (performance.now() - lastTouch > 900) this.write(o.n);
        }
        this.store(true);
      },
      tap: function (touch) {
        var r = this.ready;
        this.ready = null;
        clearTimeout(this.lt);
        if (this.lifted) return !(this.lifted = false); // it was picked up and put down again
        this.own = -1;
        if (this.cut) return !(this.cut = false);
        if ((!r || r.type === 'draw') && this.tool !== 'box' && this.idea(P.x, P_y())) {
          this.pick(-1);
          ghost.click();
          return true;
        }
        if (!r || r.type === 'draw') {
          this.pick(-1);
          return true;
        }
        if (r.type === 'size') return true;
        this.pick(r.i);
        if (r.i > 11) {
          if (!touch || r.was === r.i) this.write(this.set.box[r.i - 12].n);
          return true;
        }
        if (r.i > 9) return true;
        return false; // a project: it opens, with the first press on any screen
      },
      use: function (t) {
        this.tool = t;
        toolB.move.setAttribute('aria-pressed', t === 'move');
        toolB.box.setAttribute('aria-pressed', t === 'box');
        stage.style.cursor = t === 'box' ? this.tip('cross') : '';
        if (t === 'box') {
          this.pick(-1);
          this.done = true;
        }
      },
      nudge: function (i) {
        this.stop();
        this.pick(i);
      },
      key: function (e) {
        // the keyboard can do all of it: Shift with the arrows moves what has focus, plus and minus resize it, B draws a box
        var k = e.key,
          f = document.activeElement,
          c = f && f.closest ? f.closest('.card') : null,
          i = c ? +c.dataset.i : -1,
          self = this,
          by = function (fn) {
            self.stop();
            self.snap();
            var b = self.box(i),
              lab = G.nh;
            fn(b);
            b.w = clamp(b.w, 84, G.w);
            b.h = clamp(b.h, 66, G.h - lab);
            b.l = clamp(b.l, G.x, G.x + G.w - b.w);
            b.t = clamp(b.t, G.y + lab, G.y + G.h - b.h);
            self.front(i);
            self.pick(i);
            self.put(i, b);
            self.store(true);
            e.preventDefault();
            return true;
          };
        if ((e.metaKey || e.ctrlKey) && !e.shiftKey && k.toLowerCase() === 'z') {
          e.preventDefault();
          this.undo();
          return true;
        }
        if (e.metaKey || e.ctrlKey || e.altKey) return false;
        if (k === 'v' || k === 'V') return (this.use('move'), true);
        if (k === 'b' || k === 'B') return (this.use('box'), true);
        if (k === 'Escape' && this.tool === 'box') return (this.use('move'), true);
        if (i < 0) return false;
        if (e.shiftKey && /^Arrow/.test(k))
          return by(function (b) {
            b.l += k === 'ArrowLeft' ? -16 : k === 'ArrowRight' ? 16 : 0;
            b.t += k === 'ArrowUp' ? -16 : k === 'ArrowDown' ? 16 : 0;
          });
        if (k === '+' || k === '=' || k === '-' || k === '_')
          return by(function (b) {
            var q = k === '-' || k === '_' ? 1 / 1.1 : 1.1;
            b.l -= (b.w * (q - 1)) / 2;
            b.t -= (b.h * (q - 1)) / 2;
            b.w *= q;
            b.h *= q;
          });
        return false;
      },
      /* Canvas opens by being drawn. A cursor in each project's color pulls its box out from corner to corner and the work comes in behind it;
         then they all run together into one, and that one is the visitor's. A press, a key or a scroll finishes it at once. */
      draws: true,
      todo: [],
      late: [],
      mine: 1, // the one cursor: 0 not here yet (or a touch screen, which has none), 1 waiting for a pointer, 2 on its way to it, 3 theirs
      enter: function () {
        this.use('move');
        this.pick(-1);
        this.op = null;
        this.at0 = null;
        this.mine = RM && MOUSE ? 1 : 0;
        this.draw = RM
          ? null
          : {
              t: performance.now(), // 0: not yet
              k: this.seen ? 0.8 : 1, // quicker once it has been seen
              list: null,
              from: cards.map(function (c) {
                var o = { z: c.z };
                KEYS.forEach(function (k) {
                  o[k] = c.s ? c.s[k].v : 0;
                });
                return o;
              }),
            };
        body.classList.toggle('is-drawing', !!this.draw);
        this.lay();
        this.late = []; // being drawn as the page scrolls
        this.todo = [];
        this.tell(RM ? 'still' : '');
      },
      // an empty page, until go(). From the pile the cursors come out of it, each with a card; `skip` is a project that is on its way here already
      wait: function (pile, skip) {
        var d = this.draw;
        if (!d) return;
        d.t = 0;
        d.list = null;
        d.pile = pile;
        d.skip = skip;
        mate.className = 'mate';
      },
      go: function (now) {
        var d = this.draw;
        d.from = cards.map(function (c) {
          var o = { z: c.z };
          KEYS.forEach(function (k) {
            o[k] = c.s ? c.s[k].v : 0;
          });
          return o;
        });
        d.t = now;
      },
      again: function () {
        this.enter();
        this.text();
        voice.classList.add('off');
      },
      leave: function () {
        this.draw = null;
        this.todo = [];
        this.late = [];
        this.long = false;
        body.classList.remove('is-long');
        this.swept();
        this.tell('');
        this.mine = 0;
        this.lay();
        this.whole();
        mate.className = 'mate';
        body.classList.remove('is-drawing');
      },
      // no box is left half drawn
      whole: function () {
        cards.forEach(function (c, i) {
          flag('dw' + i, c.el, 'drawn', false);
        });
      },
      // the cursors go
      lay: function () {
        hands.concat(Object.values(this.pens || {})).forEach(function (h) {
          h.className = 'hand';
        });
      },
      stop: function () {
        var d = this.draw,
          self = this;
        if (!d) return;
        (d.list || []).forEach(function (q) {
          if (q.i > 11 && self.els[self.set.box[q.i - 12].n]) self.els[self.set.box[q.i - 12].n].classList.remove('raw');
        });
        this.draw = null;
        this.swept(true);
        this.seen = true;
        this.lay();
        this.whole();
        if (!d.hi) this.greet();
        this.at0 = this.at0 || this.spot(performance.now());
        this.mine = MOUSE ? 1 : 0;
        body.classList.remove('is-drawing');
      },
      // once the boxes are drawn, the line begins and the intro follows
      greet: function () {
        if (this.draw) this.draw.hi = true;
        this.speak();
        clearTimeout(this.w);
        this.w = setTimeout(function () {
          if (cur === 'canvas' && open < 0) voice.classList.remove('off');
        }, 260);
      },
      // who draws what, and when: from the top left across the page
      plan: function (d) {
        var self = this,
          n = 0;
        d.list = this.ids()
          .filter(function (i) {
            return i !== 10 && i !== d.skip && (!self.long || self.seen1(i));
          })
          .map(function (i) {
            var b = self.box(i);
            return { i: i, o: b.l + b.t * 0.7 };
          })
          .sort(function (a, b) {
            return a.o - b.o;
          });
        this.todo = (this.long ? this.ids() : []).filter(function (i) {
          return (
            i < N &&
            i !== d.skip &&
            !d.list.some(function (q) {
              return q.i === i;
            })
          );
        });
        d.list.forEach(function (q) {
          var b = self.box(q.i),
            h = hands[n];
          if (!h) {
            h = hands[n] = el('div', 'hand', '<svg width="22" height="24" viewBox="0 0 22 24"><path d="' + ARROW + '"/></svg><b></b>');
            h.setAttribute('aria-hidden', 'true');
            stage.appendChild(h);
          }
          h.last = {};
          q.h = h;
          q.c = 'c-' + (q.i < ALL ? D[q.i].k : self.set.box[q.i - 12].k);
          q.at = (0.06 + n * 0.075) * d.k;
          q.go = 0.42 * d.k;
          q.len = (0.46 + 0.34 * Math.min(1, Math.hypot(b.w / G.w, b.h / G.h) * 1.3)) * d.k;
          q.end = q.at + q.go + q.len;
          q.in = b.l + b.w > V.W - 120 || b.t + b.h > sy + V.vh - V.bot - 40 ? ' in' : ''; // its size goes inside the box where there is no room beyond it
          // each comes in from the side of the page it is nearest
          var L = b.l,
            T = b.t - V.top,
            B = V.H + sy - b.t - b.h;
          q.x = L <= Math.min(T, B) + 40 ? -30 : b.l + b.w * 0.3;
          q.y = q.x === -30 ? b.t + b.h * 0.4 : T <= B ? sy - 30 : sy + V.vh + 30;
          if (d.pile) {
            q.x = V.W / 2;
            q.y = V.H * (V.phone ? 0.56 : 0.6);
          }
          n++;
        });
        d.end = Math.max.apply(
          null,
          d.list
            .map(function (q) {
              return q.end;
            })
            .concat(0.4),
        );
        d.meet = d.end + 0.72 * d.k;
        if (d.sw) this.rules(d);
      },
      /* Guides. Shuffled to, Canvas opens the way a designer sets up a page: one cursor pulls a guide in from the left, another pulls one down
         from the top, and the layout that was on is wiped away behind them. They leave a line wherever a frame has an edge, and each frame
         opens from the crossing at its corner as soon as both have passed it. `pic` is the page as it was (scenes.js). */
      sweep: function (pic) {
        var d = this.draw;
        if (!d) return;
        var box = el('div', 'guides', '<i></i><i></i>');
        box.setAttribute('aria-hidden', 'true');
        d.sw = { el: box, v: box.children[0], h: box.children[1], W: V.W, H: V.H, pic: pic };
        d.t = 0;
        d.first = true;
        d.k = 1;
        d.list = null;
        box.style.height = V.H + 'px';
        body.classList.add('is-swept'); // its tools wait until the page is clear
        if (pic) {
          pic.className = 'guides__was';
          pic.style.height = V.H + 'px';
          stage.appendChild(pic);
          // the picture of it stands in for all of it
          d.from.forEach(function (o) {
            o.o = o.no = o.mo = 0;
          });
          cards.forEach(function (c) {
            c.s.o.v = c.s.no.v = c.s.mo.v = 0;
          });
        }
        d.sw.a = [0, 1].map(function () {
          var h = el('div', 'hand pulls', '<svg width="22" height="24" viewBox="0 0 22 24"><path d="' + ARROW + '"/></svg><b></b>');
          h.last = {};
          box.appendChild(h);
          return h;
        });
        stage.appendChild(box);
      },
      // the guides and what was behind them go; `soft`: they were not done yet
      swept: function (soft) {
        body.classList.remove('is-swept');
        [].forEach.call(stage.querySelectorAll('.guides, .guides__was'), function (e) {
          if (!soft) return e.remove();
          e.style.transition = 'opacity 0.2s';
          e.style.opacity = 0;
          setTimeout(function () {
            e.remove();
          }, 220);
        });
      },
      PULL: { v: 0.26, h: 0.4, len: 0.8 }, // when each guide sets out, and how long it takes across the page
      // when a guide that set out at `at` is this far (0 to 1) across
      beyond: function (at, far) {
        var a = 0,
          b = 1;
        for (var n = 0; n < 24; n++) ease((a + b) / 2) < far ? (a = (a + b) / 2) : (b = (a + b) / 2);
        return at + a * this.PULL.len;
      },
      rules: function (d) {
        var self = this,
          s = d.sw,
          U = this.PULL,
          xs = [],
          ys = [],
          one = function (all, v) {
            return all.some(function (q) {
              return Math.abs(q - v) < 9;
            })
              ? 0
              : all.push(v);
          };
        d.list.forEach(function (q) {
          var b = self.box(q.i),
            hit = Math.max(self.beyond(U.v, b.l / s.W), self.beyond(U.h, b.t / s.H));
          one(xs, b.l), one(xs, b.l + b.w), one(ys, b.t), one(ys, b.t + b.h);
          // the frame's own cursor is there as the lines cross, and opens it from there
          q.x = b.l;
          q.y = b.t;
          q.go = 0.1;
          q.at = Math.min(1.06, hit + 0.12) - q.go;
          q.len = 0.5;
          q.end = q.at + q.go + q.len;
        });
        s.lines = xs.map(function (v) {
          return [v, 0];
        });
        ys.forEach(function (v) {
          s.lines.push([v, 1]);
        });
        s.lines.forEach(function (l) {
          var e = (l[2] = el('i', l[1] ? 'h' : 'v'));
          e.style.transform = l[1] ? 'translateY(' + F(l[0]) + 'px)' : 'translateX(' + F(l[0]) + 'px)';
          s.el.insertBefore(e, s.v);
        });
        d.end = Math.max.apply(
          null,
          d.list.map(function (q) {
            return q.end;
          }),
        );
        d.meet = d.end + 0.72;
      },
      haul: function (d, T) {
        var s = d.sw,
          U = this.PULL,
          x = -4 + (s.W + 8) * ease(clamp((T - U.v) / U.len, 0, 1)),
          y = -4 + (s.H + 8) * ease(clamp((T - U.h) / U.len, 0, 1)),
          off = 1 - ease2(clamp((T - 1.5) / 0.35, 0, 1));
        if (s.done) return;
        if (s.pic) {
          if (x < s.W && y < s.H) s.pic.style.clipPath = 'inset(' + F(Math.max(0, y)) + 'px 0 0 ' + F(Math.max(0, x)) + 'px)';
          else {
            s.pic.remove();
            s.pic = null;
          }
        }
        s.v.style.transform = 'translateX(' + F(x) + 'px)';
        s.h.style.transform = 'translateY(' + F(y) + 'px)';
        s.lines.forEach(function (l) {
          var g = (l[1] ? y : x) - l[0],
            o = g > 0 ? off * (0.95 - 0.45 * clamp(g / (l[1] ? 200 : 300), 0, 1)) : 0;
          if (l[3] !== (o = o.toFixed(3))) l[2].style.opacity = l[3] = o;
        });
        // the two hands: each comes in to its edge of the page, takes hold and pulls
        [
          [0, 0.02, 1, 1 - ease2(clamp((T - 0.02) / 0.22, 0, 1))],
          [1, 0.16, 1.12, 1 - ease2(clamp((T - 0.16) / 0.22, 0, 1))],
        ].forEach(function (q) {
          var h = s.a[q[0]],
            on = T > q[1] && T < q[2] + 0.02,
            px = q[0] ? s.W * (V.phone ? 0.5 : 0.56) + 40 * q[3] : x + 60 * q[3],
            py = q[0] ? y + 70 * q[3] : s.H * 0.42 + 40 * q[3],
            cn = 'hand pulls' + (on ? ' on' : '') + (on && T > q[1] + 0.26 ? ' sz' : ''),
            tx = Math.round(clamp(q[0] ? y : x, 0, q[0] ? s.H : s.W)) + '';
          if (h.className !== cn) h.className = cn;
          h.style.transform = 'translate(' + F(px) + 'px,' + F(py) + 'px)';
          if (h.tx !== tx) h.lastChild.textContent = h.tx = tx;
        });
        if (T > 1.14) {
          body.classList.remove('is-swept');
          s.el.classList.add('under');
        }
        if (off === 0) {
          s.done = true;
          s.el.remove();
        }
      },
      // where the one cursor waits: beside the place left open, or else beside the line
      spot: function (now) {
        var g = G.idea,
          b = this.box(10),
          fx = RM ? 0 : Math.sin(now / 1700) * 5,
          fy = RM ? 0 : Math.cos(now / 1300) * 4;
        return g ? { x: g.l + g.w * 0.86 + fx, y: g.t + g.h * 0.58 + fy } : { x: Math.min(b.l + b.w + 26, V.W - 70) + fx, y: b.t + b.h * 0.62 + fy };
      },
      /* On a phone only the frames on the screen are drawn at first. Each of the others is drawn as it is scrolled to: its cursor comes in
         from the side it is nearest, pulls it open and is gone. */
      // is enough of thing i on the screen, clear of the two bars?
      seen1: function (i) {
        var b = this.box(i);
        return b.t + 24 < sy + V.vh - 36 && b.t + b.h * 0.84 > sy + 50;
      },
      more: function (now) {
        var self = this,
          n = 0;
        if (this.todo.length && (!this.draw || this.draw.list) && open < 0) {
          this.todo = this.todo.filter(function (i) {
            if (!self.seen1(i)) return true;
            var b = self.box(i),
              h = (self.pens = self.pens || {})[i];
            if (!h) {
              h = self.pens[i] = el('div', 'hand', '<svg width="22" height="24" viewBox="0 0 22 24"><path d="' + ARROW + '"/></svg><b></b>');
              h.setAttribute('aria-hidden', 'true');
              h.last = {};
              stage.appendChild(h);
            }
            var side = b.l + b.w / 2 > V.W * 0.6 ? 1 : 0;
            self.late.push({ i: i, h: h, c: 'c-' + D[i].k, t0: now + 90 * n++, go: 0.26, len: 0.5, side: side, x: side ? V.W + 30 : -30, y: b.t + b.h * 0.5 });
            return false;
          });
        }
        this.late = this.late.filter(function (q) {
          var T = (now - q.t0) / 1000,
            b = self.box(q.i),
            p = ease2(clamp(T / q.go, 0, 1)),
            x = q.x + (b.l - q.x) * p,
            y = q.y + (b.t - q.y) * p,
            sz = T >= q.go && T < q.go + q.len;
          q.T = T;
          if (T >= q.go) {
            p = clamp((T - q.go) / q.len, 0, 1);
            x = b.l + b.w * ease2(p);
            y = b.t + b.h * Math.pow(ease2(p), 1.18);
          }
          if (T >= q.go + q.len) {
            // done: it goes on its way, off the side of the page
            p = clamp((T - q.go - q.len - 0.06) / 0.5, 0, 1);
            x += (V.W + 40 - x) * p * p;
            y += 46 * p * p;
          }
          var cn = 'hand ' + q.c + (T > 0 && T < q.go + q.len + 0.56 ? ' on' : '') + (sz && b.w * ease2(p) > 26 ? ' sz in' : '');
          if (q.h.className !== cn) q.h.className = cn;
          put(q.h, 't', q.h, 'transform', 'translate(' + F(x) + 'px,' + F(y) + 'px)');
          if (sz) {
            var tx = Math.round(x - b.l) + ' × ' + Math.round(y - b.t);
            if (q.h.tx !== tx) q.h.lastChild.textContent = q.h.tx = tx;
          }
          return T < q.go + q.len + 0.6;
        });
      },
      // a press doesn't wait for a frame that is still opening
      quick: function () {
        this.late.forEach(function (q) {
          q.done = true;
        });
      },
      // the way back from a project further down the page: the page is where it was, or else where that project is in the middle
      down: function (i, y) {
        if (!this.long) return;
        var b = this.box(i);
        if (y == null) y = b.t + b.h / 2 - (V.vh - 20) / 2;
        y = clamp(Math.round(y), 0, stage.offsetHeight - V.vh);
        if (y < 40) y = 0;
        scrollTo({ top: y, behavior: 'instant' });
        sy = Math.max(0, scrollY);
        dir();
      },
      // how much of thing i has been drawn: null once it is done
      part: function (i) {
        var d = this.draw,
          by = function (q) {
            return q.i === i;
          },
          q = d && d.list && d.list.filter(by)[0],
          l = this.late.filter(by)[0];
        if (l && !l.done) q = l;
        if (!q || q.done) return null;
        var b = this.box(i),
          p = clamp((q === l ? l.T - l.go : d.T - q.at - q.go) / q.len, 0, 1);
        return { q: q, p: p, l: b.l, t: b.t, w: b.w * ease2(p), h: b.h * Math.pow(ease2(p), 1.18) };
      },
      play: function (now) {
        var d = this.draw,
          self = this;
        if (!d) return;
        if (open >= 0 || kb || panel || (sy > 4 && !this.long)) return this.stop();
        if (d.sw && (d.sw.W !== V.W || d.sw.H !== V.H)) return this.stop();
        if (d.first && !d.t) d.t = now; // drawing the page may have taken a moment, and nothing of this should be missed for it
        if (!d.list) this.plan(d);
        var T = (d.T = d.t ? (now - d.t) / 1000 : 0),
          to = P.on && !P.touch ? { x: P.x, y: P_y() } : this.spot(now);
        if (d.sw) this.haul(d, T);
        d.list.forEach(function (q, n) {
          var b = self.box(q.i),
            h = q.h,
            x,
            y,
            p;
          if (T < q.at + q.go) {
            p = ease2(clamp((T - q.at) / q.go, 0, 1));
            x = q.x + (b.l - q.x) * p;
            y = q.y + (b.t - q.y) * p;
          } else if (T < q.end) {
            p = self.part(q.i);
            x = p.l + p.w;
            y = p.t + p.h;
          } else {
            // done here: all of them curl in to the same point, and get there together
            var a = q.end + 0.08 * d.k;
            p = ease2(clamp((T - a) / (d.meet - a), 0, 1));
            var dx = to.x - b.l - b.w,
              dy = to.y - b.t - b.h,
              c = Math.sin(p * Math.PI) * 0.16;
            x = b.l + b.w + dx * p - dy * c;
            y = b.t + b.h + dy * p + dx * c;
          }
          var cn = 'hand on ' + q.c + (T >= q.at + q.go && T < q.end && p.w > 26 ? ' sz' + q.in : '');
          if (T < q.at) cn = 'hand ' + q.c;
          if (h.className !== cn) h.className = cn;
          put(h, 't', h, 'transform', 'translate(' + F(x) + 'px,' + F(y) + 'px)');
          if (/ sz/.test(cn)) {
            var tx = Math.round(p.w) + ' × ' + Math.round(p.h);
            if (h.tx !== tx) h.lastChild.textContent = h.tx = tx;
          }
        });
        if (!d.hi && T > d.end - 0.5 * d.k) this.greet();
        if (T < d.meet) return;
        // and now there is one
        this.draw = null;
        this.swept();
        this.seen = true;
        this.lay();
        this.at0 = { x: to.x, y: to.y };
        this.ring = { x: to.x, y: to.y, r: 4, t: now };
        this.mine = !MOUSE ? 0 : P.on ? 3 : 1;
        this.got = now;
        if (!MOUSE) {
          mate.style.transform = 'translate(' + F(to.x) + 'px,' + F(to.y) + 'px)';
          mate.last.t = '';
          mate.className = 'mate on bare';
          setTimeout(function () {
            if (!self.mine) mate.className = 'mate bare';
          }, 420);
        }
        body.classList.remove('is-drawing');
      },
      // is this on the open place?
      idea: function (x, y) {
        var g = G.idea;
        return !!g && !this.op && !this.draw && x > g.l && x < g.l + g.w && y > g.t && y < g.t + g.h;
      },
      // the one cursor waits by the open place, goes to the visitor's pointer as soon as there is one, and from then on it is theirs
      rest: function (now) {
        var g = G.idea,
          quiet = open < 0 && !piled && !this.draw,
          m,
          s,
          p,
          f;
        flag('gh', ghost, 'on', !!g && quiet && !(this.op && this.op.type === 'draw'));
        flag('gp', ghost, 'at', quiet && P.on && this.on < 0 && this.idea(P.x, P_y()));
        if (!this.mine) return;
        s = this.spot(now);
        m = this.at0 || (this.at0 = s);
        if (this.mine === 1) {
          p = RM ? 1 : 0.08;
          m.x += (s.x - m.x) * p;
          m.y += (s.y - m.y) * p;
          if (P.on && !P.touch && quiet) {
            this.mine = 2;
            this.fly = { x: m.x, y: m.y, t: now, d: RM ? 0 : clamp(Math.hypot(P.x - m.x, P_y() - m.y) * 0.35, 40, 220) };
          }
        }
        if (this.mine === 2) {
          if (!P.on) this.mine = 1;
          f = this.fly;
          p = f.d ? clamp((now - f.t) / f.d, 0, 1) : 1;
          var e = 1 - Math.pow(1 - p, 3);
          m.x = f.x + (P.x - f.x) * e;
          m.y = f.y + (P_y() - f.y) * e;
          if (p === 1 && P.on) {
            this.mine = 3;
            this.got = now;
            this.ring = { x: m.x, y: m.y, r: 4, t: now };
            setHov(hit()); // which may be over a corner, or somewhere to write
          }
        }
        if (this.mine === 3) {
          m.x = P.x;
          m.y = P_y();
        }
        var cn = 'mate' + (this.mine === 3 ? ' tag' : '') + (quiet && sy < V.H * 0.05 && (this.mine < 3 || (now - this.got < 1000 && P.on)) ? ' on' : '');
        if (mate.className !== cn) {
          mate.className = cn;
          if (this.mine === 3) dispatchEvent(new Event('point:look')); // said: the arrow may come alive over whatever it rests on
        }
        if (/ on/.test(cn)) put(mate, 't', mate, 'transform', 'translate(' + F(m.x) + 'px,' + F(m.y) + 'px)');
      },
      // the arrow's other shapes, over an edge and with the box tool
      tip: function (k) {
        var plain = { cross: 'crosshair', nwse: 'nwse-resize', nesw: 'nesw-resize', ns: 'ns-resize', ew: 'ew-resize' }[k];
        var dk = root.dataset.theme === 'dark',
          id = k + dk,
          a = dk ? '#fff' : '#000',
          b = dk ? '#000' : '#fff',
          all = (this.tipS = this.tipS || {});
        if (!all[id]) {
          var turn = { ew: 0, nwse: 45, ns: 90, nesw: 135 }[k],
            path = k === 'cross' ? 'M12 3v18M3 12h18' : 'M7.6 7.6L3.200 12l4.400 4.400M16.400 7.600L20.800 12l-4.400 4.400M3.600 12h16.800',
            svg =
              '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(' +
                  (turn || 0) +
                  ' 12 12)"><path d="' +
                  path +
                  '" stroke="' +
                  b +
                  '" stroke-width="4.6"/><path d="' +
                  path +
                  '" stroke="' +
                  a +
                  '" stroke-width="2"/></g></svg>';
          all[id] = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") ' + '12 12, ' + plain;
        }
        return all[id];
      },
      place: function (now) {
        this.play(now);
        this.more(now);
        this.rest(now);
        // what is carried hangs back a little, like a sheet of paper held at the top
        var out = [],
          o = this.op,
          vx = o && o.type === 'move' && o.i !== 10 && !RM ? P.x - (this.wasX == null ? P.x : this.wasX) : 0;
        this.wasX = o ? P.x : null;
        this.sway = (this.sway || 0) + (clamp(vx * 0.34, -4.5, 4.5) - (this.sway || 0)) * E12;
        for (var i = 0; i < ALL; i++) {
          if (!G.home[i]) {
            out.push(null);
            continue;
          }
          var b = this.box(i),
            held = this.op && this.op.i === i,
            d = this.draw,
            wait = this.todo.indexOf(i) >= 0,
            q = wait ? { q: {}, p: 0, l: b.l, t: b.t, w: 0, h: 0 } : this.part(i),
            t;
          if (q) {
            // still being drawn: what was here before goes, then the box follows its cursor, exactly
            out.push(this.sketch(i, q, wait || !d || !q.q.at ? (d && d.list && d.T < 0.22 ? d : null) : d));
            continue;
          }
          t = T0({
            x: b.l + b.w / 2,
            y: b.t + b.h / 2,
            w: b.w,
            h: b.h,
            rad: 14,
            z: held ? 60 : 6 + this.rank(i),
            att: 0,
            lock: held,
            r: held ? this.sway : 0,
            sh: held ? 2.6 : i === this.on ? 1.2 : 0.6,
            brk: true,
          });
          var up = 1 + 0.035 * near(i, 1 / 60);
          // small frames: the work stands on the bottom edge and leans out of the top, clear of the names below
          if (i < N && V.phone) artIn(t, i, t.w * (0.5 - 0.5 * up), t.h * (1.02 - 1.05 * up), t.w * up, t.h * 1.05 * up);
          else if (i < N) artIn(t, i, t.w * (0.5 - 0.5 * up), t.h * (0.54 - 0.525 * up), t.w * up, t.h * 1.05 * up);
          nameAt(t, 1, -G.nh, Math.min(G.n, (b.w - 4) / NW[i]));
          if (D[i].study) flag('tg' + i, cards[i].el, 'tight', NW[i] * t.ns + (V.phone ? 60 : 74) > b.w); // no room beside its name for the tag
          t.mdy = 0;
          out.push(t);
        }
        return out;
      },
      sketch: function (i, q, d) {
        var b = this.box(i),
          was = d ? d.from[i] : { o: 0 },
          s = cards[i].s,
          gone = d ? clamp(1 - (d.T - (d.pile ? q.q.at || 0 : 0)) / 0.22, 0, 1) : 0,
          t;
        if (gone > 0 && was.o > 0.01) {
          t = T0(was);
          t.o = was.o * gone;
          t.no = was.no * gone;
          t.mo = was.mo * gone;
          t.z = was.z;
          t.jam = true;
          return t;
        }
        var w = Math.max(1, q.w),
          h = Math.max(1, q.h);
        t = T0({
          x: q.l + w / 2,
          y: q.t + h / 2,
          w: w,
          h: h,
          rad: Math.min(14, w / 2, h / 2),
          z: 30,
          att: 0,
          fa: 0.36,
          no: 0,
          o: q.p > 0 ? 1 : 0,
          brk: true,
          jam: true,
        });
        artIn(t, i, 0, b.h * 0.015, b.w, b.h * 1.05);
        nameAt(t, 1, -G.nh, Math.min(G.n, (b.w - 4) / NW[i]));
        t.mdy = 0;
        flag('dw' + i, cards[i].el, 'drawn', q.p > 0 && q.p < 1);
        if (q.p === 1) {
          // let go: the work comes up into it, and its name with it
          q.q.done = true;
          t.aw *= 0.84;
          t.ay += b.h * 0.05;
        }
        return t;
      },
      after: function () {
        var now = performance.now(),
          self = this,
          i = open < 0 && !piled && sy < V.H * 0.05 ? this.on : -1,
          // the boxes
          k = RM ? 1 : 0.3,
          tour = this.turn(now);
        this.set.box.forEach(function (b, j) {
          var e = self.els[b.n],
            q = self.box(12 + j),
            s = e.s || (e.s = { l: q.l, t: q.t, w: q.w, h: q.h }),
            held = self.op && self.op.i === 12 + j;
          s.r = held ? self.sway : Math.abs(s.r || 0) < 0.02 ? 0 : s.r * 0.86;
          var pt = self.draw && self.part(12 + j);
          flagE(e, 'raw', !!pt || (!!self.draw && !self.draw.list));
          if (pt) {
            q = { l: pt.l, t: pt.t, w: Math.max(1, pt.w), h: Math.max(1, pt.h) };
            for (var u in q) s[u] = q[u];
            e.style.visibility = pt.p > 0 ? '' : 'hidden';
            if (pt.p === 1) pt.q.done = true;
          } else e.style.visibility = '';
          for (var p in q) {
            s[p] = held || Math.abs(q[p] - s[p]) < 0.1 ? q[p] : s[p] + (q[p] - s[p]) * k;
          }
          var id = [F(s.l), F(s.t), F(s.w), F(s.h), F(s.r), held, self.rank(12 + j)].join();
          if (e.id2 !== id) {
            if (!pt && e.sz !== q.w + '.' + q.h) {
              e.sz = q.w + '.' + q.h;
              self.fit(b.n);
            }
            e.id2 = id;
            e.style.transform = 'translate(' + F(s.l) + 'px,' + F(s.t) + 'px) rotate(' + F(s.r) + 'deg)';
            e.style.width = F(s.w) + 'px';
            e.style.height = F(s.h) + 'px';
            e.style.zIndex = held ? 61 : 6 + self.rank(12 + j);
            e.classList.toggle('held', !!held);
          }
          e.classList.toggle('on', i === 12 + j);
        });
        // the outline, with the size while it is changing
        if (i >= 0 && this.box(i)) {
          var q = this.box(i),
            c = i < ALL ? cards[i].s : null,
            b = i > 11 ? this.set.box[i - 12] : null,
            sizing = this.op && this.op.type !== 'move',
            tx = sizing && i !== 10 ? Math.round(q.w) + ' × ' + Math.round(q.h) : i < ALL ? D[i].c : '',
            cn = 'pickd on c-' + (i < ALL ? D[i].k : b ? b.k : 'none') + (tx ? '' : ' bare') + (this.op ? ' busy' : '');
          if (c) q = { l: c.x.v - c.w.v / 2, t: c.y.v - c.h.v / 2, w: c.w.v, h: c.h.v, r: c.r.v };
          else if (b) q = this.els[b.n].s;
          else if (i === 10) {
            var ln = this.line(q.h);
            q = { l: q.l - 8, t: q.t - 4, w: ln.w + 16, h: ln.h + 12 };
          }
          else q = { l: q.l - 8, t: q.t - 6, w: q.w + 16, h: q.h + 12 };
          pickd.style.width = F(q.w) + 'px';
          pickd.style.height = F(q.h) + 'px';
          pickd.style.transform = 'translate(' + F(q.l) + 'px,' + F(q.t) + 'px) rotate(' + F(q.r || 0) + 'deg)';
          if (pickd.tx !== tx) pickd.lastChild.textContent = pickd.tx = tx;
          if (pickd.className !== cn) pickd.className = cn;
          this.out = i < N ? { l: q.l, t: q.t, w: q.w, h: q.h, i: i, a: 1 } : null;
        } else if (tour >= 0) {
          // on its round: it leaves one project and closes on the next
          var s = cards[tour].s,
            to = { l: s.x.v - s.w.v / 2, t: s.y.v - s.h.v / 2, w: s.w.v, h: s.h.v },
            o = this.out,
            p;
          if (!o || o.i !== tour) {
            o = this.out = { l: to.l, t: to.t, w: to.w, h: to.h, i: tour, a: o ? 1 : 0, from: o ? { l: o.l, t: o.t, w: o.w, h: o.h } : { l: to.l + to.w * 0.04, t: to.t + to.h * 0.04, w: to.w * 0.92, h: to.h * 0.92 }, at: now };
          }
          p = o.from ? clamp((now - o.at) / 820, 0, 1) : 1;
          p = p < 0.5 ? 8 * p * p * p * p : 1 - Math.pow(-2 * p + 2, 4) / 2;
          ['l', 't', 'w', 'h'].forEach(function (k) {
            o[k] = o.from ? o.from[k] + (to[k] - o.from[k]) * p : to[k];
          });
          pickd.style.width = F(o.w) + 'px';
          pickd.style.height = F(o.h) + 'px';
          pickd.style.transform = 'translate(' + F(o.l) + 'px,' + F(o.t) + 'px)';
          var tn = 'pickd on bare round c-' + D[tour].k;
          if (pickd.className !== tn) pickd.className = tn;
        } else if (/ on/.test(pickd.className)) pickd.classList.remove('on');
      },
    },

  };
  // Reeds is drawn on the graphics chip (assets/js/scenes.js), and works with what is in here
  if (window.homeScenes) {
    var scenes = homeScenes({
      D: D,
      N: N,
      RM: RM,
      P: P,
      BR: BR,
      T0: T0,
      stage: stage,
      cards: cards,
      beside: beside,
      away: away,
      busy: busy,
      onto: onto,
      setHov: setHov,
      hit: hit,
      P_y: P_y,
      V: function () {
        return V;
      },
      open: function () {
        return open;
      },
      piled: function () {
        return piled;
      },
      panel: function () {
        return panel;
      },
      enter: function (i) {
        enterP(i);
      },
      kb: function (v) {
        return v ? (kb = v) : kb;
      },
      sel: function (i) {
        if (i !== undefined) sel = i;
        return sel;
      },
      ratio: function (i) {
        return ratio[i];
      },
      live: function (t) {
        live.textContent = t;
      },
    });
    for (var sn in scenes) LAY[sn] = scenes[sn];
    if (!RM)
      setTimeout(function () {
        (window.requestIdleCallback || setTimeout)(function () {
          LAY.reeds.warm();
        });
      }, 1800);
  }
  addEventListener(
    'wheel',
    function (e) {
      if (LAY[cur].wheel && open < 0 && !panel && !piled && !e.ctrlKey) LAY[cur].wheel(e);
    },
    { passive: false },
  );
  function hitCards(x, y) {
    var b = -1,
      z = -1;
    for (var i = 0; i < ALL; i++) {
      var t = cards[i].T;
      if (!t || t.o < 0.05) continue;
      var dx = x - t.x,
        top = t.y - t.h / 2 + Math.tan(t.r * rad) * dx;
      if (Math.abs(dx) <= t.w / 2 && y >= top - 2 && y <= t.y + t.h / 2 && t.z > z) {
        b = i;
        z = t.z;
      }
    }
    return b;
  }

  /* the sentence is set by hand: try every number of lines, keep the breaks that allow the largest type */
  /* Home's own sentence lies under this page. Read where it is, so that this one starts and ends exactly on top of it. */
  function theSentence() {
    try {
      if (parent === window) return null;
      var d = parent.document,
        say = d.querySelector('.say'),
        at = function (e) {
          var x = 0,
            y = 0,
            q = e;
          while (q) {
            x += q.offsetLeft;
            y += q.offsetTop;
            q = q.offsetParent;
          }
          return { x: x, y: y, w: e.offsetWidth, h: e.offsetHeight };
        },
        size = function (e) {
          return parseFloat(parent.getComputedStyle(e).fontSize);
        },
        units = [].slice.call(say.querySelectorAll('.say__w, .say__unit')).map(function (e) {
          var o = at(e),
            chip = e.querySelector('.say__chip'),
            link = e.querySelector('.say__word');
          o.chip = chip && at(chip);
          o.word = link && at(link);
          o.dot = chip && at(e.querySelector('.say__dot'));
          if (o.word) o.word.x += parseFloat(parent.getComputedStyle(link).paddingLeft) || 0;
          return o;
        }),
        words = units.filter(function (u) {
          return !u.chip;
        }),
        qu = d.querySelector('.home-ask'),
        br = [],
        from = 0,
        mid = function (u) {
          return u.y + u.h / 2;
        };
      if (units.length !== N + 5 || !words[0].w) return null;
      // "and" and the last word travel together here: they are one piece, the twelfth
      var pieces = units.slice(0, N + 3).concat([units[N + 4]]);
      if (Math.abs(mid(units[N + 3]) - mid(units[N + 4])) > units[0].h * 0.5) return null;
      pieces.forEach(function (u, i) {
        if (i && mid(u) - mid(pieces[i - 1]) > units[0].h * 0.5) {
          br.push([from, i]);
          from = i;
        }
      });
      br.push([from, pieces.length]);
      var last = pieces[pieces.length - 1],
        qa = qu && at(qu);
      return {
        s: size(say),
        pop: parseFloat(parent.getComputedStyle(say).getPropertyValue('--pop')) || 1,
        n: br.length,
        br: br,
        lh: br.length > 1 ? (mid(last) - mid(words[0])) / (br.length - 1) : words[0].h,
        units: units,
        ask: qa && qa.w ? { x: qa.x, y: qa.y, w: qa.w, h: qa.h, s: size(qu) } : null,
      };
    } catch (e) {
      return null;
    }
  }
  // the top row's two corners, as they are on the page itself
  function matchCorners() {
    try {
      var d = parent.document,
        seen = function (q) {
          return [].map
            .call(d.querySelectorAll(q), function (e) {
              return e.getBoundingClientRect();
            })
            .filter(function (r) {
              return r.width;
            })[0];
        },
        a = seen('.home-me, .sitenav__home'),
        b = seen('.home-theme, .sitenav__end .icon-btn');
      if (parent === window || !a || !b) return;
      root.style.setProperty('--mark-x', a.left + 'px');
      root.style.setProperty('--theme-x', root.clientWidth - b.right + 'px');
      root.style.setProperty('--row-y', b.top + 'px');
      root.style.setProperty('--row-b', b.height + 'px');
    } catch (e) {}
  }
  function rowB() {
    return innerWidth < 350 ? 40 : 48;
  }
  function matchSentence(real) {
    var units = $$('.w,.nw', sent),
      u = real.units,
      off = function (e) {
        var x = 0,
          y = 0;
        while (e && e !== sent) {
          x += e.offsetLeft;
          y += e.offsetTop;
          e = e.offsetParent;
        }
        return { x: x, y: y };
      },
      top;
    sent.style.lineHeight = real.lh + 'px';
    slots.forEach(function (s, i) {
      var r = u.filter(function (q) {
        return q.chip;
      })[i];
      s.style.width = r.chip.w + 'px';
      s.style.height = r.chip.h + 'px';
      s.style.marginRight = r.word.x - r.chip.x - r.chip.w + 'px';
    });
    top = u[0].y + u[0].h / 2 - (off(units[0]).y + units[0].offsetHeight / 2);
    units.forEach(function (e, i) {
      e.style.position = 'relative';
      e.style.left = u[i].x - V.m - off(e).x + 'px';
    });
    slots.forEach(function (s, i) {
      var r = u.filter(function (q) {
        return q.chip;
      })[i];
      s.style.position = 'relative';
      s.style.top = r.chip.y - top - off(s).y + 'px';
      [
        [s.nextElementSibling, r.word.x],
        [s.nextElementSibling.nextElementSibling, r.dot.x],
      ].forEach(function (q) {
        var e = q[0];
        e.style.position = 'relative';
        e.style.left = q[1] - V.m - off(e).x - (parseFloat(getComputedStyle(e).paddingLeft) || 0) + 'px';
      });
    });
    sent.style.top = top + 'px';
    return top;
  }
  function setSentence(W, H, max, real) {
    var n = 0,
      tk = ['I', 'design', 'how', 'people'].map(function (w) {
        return '<span class="w">' + w + '</span>';
      });
    D.slice(0, N).forEach(function (d, i) {
      tk.push(
        (i === N - 1 ? '<span class="w">and</span>' : '') +
          '<span class="nw c-' +
          d.k +
          '"><span class="slot" style="width:' +
          clamp((ratio[i] || 1) * 0.66 + 0.24, 0.86, 1.2).toFixed(3) +
          'em"></span><a href="' +
          U +
          d.k +
          '" data-i="' +
          i +
          '" draggable="false">' +
          d.v +
          '</a><i>' +
          (i < N - 1 ? ',' : '.') +
          '</i></span>',
      );
    });
    sent.style.lineHeight = '1';
    sent.style.fontSize = '100px';
    sent.innerHTML = tk
      .map(function (t) {
        return '<span class="ln" style="width:max-content">' + t + '</span>';
      })
      .join('');
    var w = $$('.ln', sent).map(function (e) {
        return e.offsetWidth;
      }),
      K = w.length,
      best = null; // each width includes its trailing space
    for (n = 2; n <= K; n++) {
      var C = [[0]],
        B = [];
      for (var j = 1; j <= K; j++) C[0][j] = 1e9;
      for (var l = 1; l <= n; l++) {
        C[l] = [];
        B[l] = [];
        for (j = 0; j <= K; j++) {
          C[l][j] = 1e9;
          var s = 0;
          for (var q = j - 1; q >= 0; q--) {
            s += w[q];
            var v = Math.max(C[l - 1][q], s - 20);
            if (v < C[l][j]) {
              C[l][j] = v;
              B[l][j] = q;
            }
          }
        }
      }
      // at this many lines, set the most even breaks, then weigh evenness against size
      var f = Math.min((W / C[n][K]) * 100, H / n, max),
        M = C[n][K] + 1,
        Z = [0],
        Y = [0],
        nl = [0],
        a,
        b,
        ss,
        br = [],
        z = K,
        rg = 0;
      for (a = 1; a <= K; a++) {
        Z[a] = 1e15;
        for (b = a - 1, ss = 0; b >= 0; b--) {
          ss += w[b];
          if (ss - 20 > M) break;
          var rag = (M - ss + 20) / M,
            co = Z[b] + rag * rag * (a === K ? 0.5 : 1) + (b > 0 && b < 4 ? 0.12 : b === 4 ? -0.05 : 0);
          if (co < Z[a] && nl[b] + 1 <= n) {
            Z[a] = co;
            Y[a] = b;
            nl[a] = nl[b] + 1;
          }
        }
      }
      if (Z[K] > 1e14) continue;
      while (z > 0) {
        br.unshift([Y[z], z]);
        z = Y[z];
      }
      var score = f * (1 - 0.55 * Math.sqrt(Math.max(0, Z[K]) / br.length));
      if (!best || score > best.score) best = { s: Math.floor(f), n: br.length, br: br, score: score };
    }
    if (real) best = real;
    sent.style.fontSize = best.s + 'px';
    sent.innerHTML = best.br
      .map(function (b) {
        return '<span class="ln">' + tk.slice(b[0], b[1]).join('') + '</span>';
      })
      .join('');
    $$('.w,.nw', sent).forEach(function (e, i) {
      e.style.setProperty('--d', i);
    });
    words = $$('.nw', sent);
    slots = $$('.slot', sent);
    return best;
  }

  /* ---------- the same cards, dealt into the list ---------- */
  var Q = {};
  function listT(i) {
    var y = Q.ly + i * Q.rh + Q.rh / 2,
      th = Q.rh - (V.phone ? 12 : 18),
      tw = th * (V.phone ? 1.05 : 1.32),
      is = i === hov && !V.touch,
      m = V.m,
      t = T0({ x: m + tw / 2, y: y, w: tw, h: th, rad: V.phone ? 9 : 12, z: is ? 20 : 2 });
    if (is) {
      t.w *= 1.3;
      t.h *= 1.3;
      t.r = -4;
      t.sh = 1.2;
      t.x += tw * 0.1;
    }
    artIn(t, i, t.w * 0.07, t.h * 0.07, t.w * 0.86, t.h * 0.86);
    t.nx = m + tw + (V.phone ? 14 : 24) + (is ? tw * 0.26 : 0);
    t.ny = y - Q.ns * 0.53;
    t.ns = Q.ns;
    t.mdy = Q.ns;
    t.no = hov >= 0 && !is && !V.touch ? 0.32 : 1;
    t.att = 0;
    return t;
  }
  var order = null; // how far from the top of the pile each project lies, while the layouts change
  function pile(i) {
    var j = i;
    if (order) i = N - 1 - order[i];
    else if (cur === 'sentence') i = N - 1 - i;
    var w = Math.min(V.W * 0.44, V.H * 0.3, 250),
      h = w * 1.42,
      t = T0({ x: V.W / 2 + (i - 3.5) * 1.2, y: V.H * (V.phone ? 0.56 : 0.6) - (i - 3.5) * 1.2, w: w, h: h, r: (i - 3.5) * 1.1, z: i + 1, sh: 0.6, fl: 180 });
    i = j;
    artIn(t, i, w * 0.07, h * 0.24, w * 0.86, h * 0.6);
    nameAt(t, 16, 14, Math.min(46, (w - 32) / NW[i]));
    t.no = 0; // gone before the card has turned over
    if (cards[j].shy === 2) {
      // it wasn't on the page: it joins the others once the card in front has its back turned, and hides it
      if (Math.abs(cards[gather.top].s.fl.v) > 100) {
        cards[j].shy = 0;
        if (glide) glide.from[j].o = 1;
      } else t.o = 0;
    }
    return t;
  }
  // where Work's pictures are, in the menu
  function workR() {
    var r = workR.r;
    if (!r) {
      var q = workA.getBoundingClientRect();
      r = workR.r = { x: q.left + q.width / 2, y: q.top + q.height / 2, w: 34 };
    }
    return r;
  }
  // a project chosen from the panel comes out of its own place there
  function iconT(i) {
    var q = panel ? appB[i].firstChild.getBoundingClientRect() : null,
      r = q ? { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width } : workR(),
      t = T0({ x: r.x, y: r.y + sy, w: r.w, h: r.w, rad: r.w / 2, no: 0, z: 66, att: 0 });
    artIn(t, i, r.w * 0.1, r.w * 0.1, r.w * 0.8, r.w * 0.8);
    return nameAt(t, 4, 10, 12);
  }
  function tuck(i) {
    var t = T0({ x: V.W / 2 + (i === 8 ? 36 : 112) * (V.phone ? 0.8 : 1), y: sy + V.vh - 48, w: 60, h: 40, rad: 20, o: 0, no: 0, z: 0 });
    return nameAt(t, 4, 10, 10);
  }
  /* ---------- a card that has become the page ----------
     Where the picture stands on the project's own cover (study.css), as near as can be told from here: its middle, and its width. A card
     grows straight to there, and arrive.js sees to the last few pixels on the page itself. */
  function cover(i) {
    var k = D[i].k,
      l = Leaf.at(k), // exactly, once its cover is here
      W = V.W,
      H = V.vh,
      own = { etsy: 1.073, capitalone: 1.283, google: 1.3245, playstation: 1.0217 }[k],
      R = own || { instagram: 1.388, duolingo: 1.065, spotify: 0.86, nike: 0.833 }[k],
      one = { instagram: 0, duolingo: 1, spotify: 2, nike: 3 }[k],
      x,
      y,
      w;
    if (l) {
      x = l.x + l.w / 2;
      y = l.y + l.h / 2;
      return k === 'spotify' ? { x: x - l.w * 0.028, y: y - l.h * 0.0025, w: l.w * 0.7554 } : { x: x, y: y, w: l.w };
    }
    if (V.low) {
      x = 0.718;
      y = 0.432;
      w = Math.min(0.4 * W, 0.765 * H * R);
      if (k === 'spotify') w = 0.416 * W;
    } else if (W > H && W < 1200) {
      x = k === 'spotify' ? 0.768 : 0.751;
      y = 0.485;
      w = W * (k === 'spotify' ? 0.598 : 0.45);
    } else if (W > H) {
      x = own ? 0.73 : [0.717, 0.77, 0.86, 0.785][one];
      y = own ? (k === 'google' ? 0.462 : 0.497) : [0.42, 0.543, 0.492, 0.555][one];
      w = own ? Math.min(0.5 * W, 0.8 * H * R) : one ? [0, 0.728, 1.607, 1.103][one] * H * R : 0.506 * W;
    } else {
      x = [0.502, 0.506, 0.53, 0.507][one] || 0.506;
      y = W < 560 ? (own ? 0.334 : [0.285, 0.288, 0.3, 0.3][one]) : own ? 0.3 : [0.257, 0.266, 0.272, 0.27][one];
      w = Math.min(0.92 * W, (W < 560 ? [0.336, 0.33, 0.5, 0.36][one] || 0.415 : [0.37, 0.345, 0.48, 0.345][one] || 0.415) * H * R);
    }
    if (k === 'spotify') {
      // see leave(): the picture here is cut closer than the one there
      return { x: W * x - w * 0.028, y: H * y - (w / R) * 0.0025, w: w * 0.7554 };
    }
    return { x: W * x, y: H * y, w: w };
  }
  function full(i, z) {
    var W = V.W,
      H = V.vh,
      t = T0({ x: W / 2, y: sy + H / 2, w: W + 140, h: H + 140, rad: 0, z: z, att: 0 }),
      bot = V.bot,
      top,
      ns,
      L,
      R = ratio[i],
      fh = FY.h;
    if (V.wide) {
      L = clamp(W * 0.075, 48, 170);
      ns = Math.min(clamp(W * 0.128, 96, 250), H * 0.27, (W * 0.4) / NW[i], Math.max(64, H - V.bot - fh - 70));
      top = clamp((H - V.bot * 0.5) / 2 - (ns + 24 + fh) / 2, 30, H);
      if (V.low) {
        // between the logo and the bar
        var roof = V.phone ? 22 : 60;
        ns = Math.min(ns, Math.max(40, H - V.bot - fh - 26 - roof));
        top = Math.max(roof, (H - V.bot + roof) / 2 - (ns + 22 + fh) / 2);
      }
      var under = !V.low && W < 1200 ? 22 : 0; // on a narrower page the work starts below the sun/moon, not behind it
      t.aw = Math.min(W * 0.48, (H - V.bot - 40 - under * 2) * R);
      t.ax = W * 0.235;
      t.ay = 20 + under + (H - V.bot) / 2 - H / 2;
    } else {
      L = V.phone ? 20 : 48;
      ns = Math.min(V.phone ? W * 0.23 : 150, (W - 2 * L) / NW[i], H * 0.13);
      top = H - bot - fh - ns - (V.phone ? 26 : 46);
      var a0 = V.phone ? V.top + (bare ? -2 : 26) : bare ? 40 : 94,
        ah = top - a0 - 10;
      t.aw = Math.min(W * 0.88, ah * R);
      t.ax = 0;
      t.ay = a0 + ah / 2 - H / 2;
    }
    if (into) {
      var at = cover(i);
      t.aw = at.w;
      t.ax = at.x - W / 2;
      t.ay = at.y - H / 2;
    }
    t.nx = L;
    t.ny = sy + top;
    t.ns = ns;
    if (into && cards[i].s) {
      // the cover has its name in large already, so the one on the card just goes
      t.no = 0;
      ['nx', 'ny', 'ns'].forEach(function (q) {
        t[q] = cards[i].s[q].v;
      });
    }
    FY.x = L;
    FY.y = sy + top + ns + (V.phone ? 12 : 22);
    return t;
  }
  function fillFocus(i) {
    var d = D[i];
    focus.className = 'focus c-' + d.k;
    focus.style.width = (V.wide ? Math.min(V.W * 0.4, 560) : V.W - (V.phone ? 40 : 96)) + 'px';
    focus.innerHTML =
      '<p class="q" style="--d:0">' +
      d.q +
      '</p><dl style="--d:1"><div><dt class="sr">Focus</dt><dd>' +
      d.c +
      '</dd></div><div><dt class="sr">Role</dt><dd>' +
      d.r +
      '</dd></div><div><dt class="sr">Location</dt><dd>' +
      d.l +
      '</dd></div></dl><div class="act" style="--d:2"><a class="btn" href="' +
      U +
      d.k +
'">View project' +
      ARR +
      '</a></div>';
    FY.h = focus.offsetHeight;
    prep(i);
  }
  /* ---------- Into a project's own page ----------
     The words leave, and the page's own words and light arrive in the card while it grows (assets/js/leaf.js). The next page starts out with
     all of it exactly where it is (assets/js/arrive.js). So that it can, the page and its picture are fetched as soon as a project is pointed at. */
  var big = {}, // the picture that each project's page has, ready to be shown
    read = {}, // and the page itself
    want = '',
    asked = {};
  function fetched(k) {
    return (
      asked[k] ||
      (asked[k] = fetch(U + k)
        .then(function (r) {
          return r.ok ? r.text() : '';
        })
        .then(function (t) {
          return (read[k] = t ? new DOMParser().parseFromString(t, 'text/html') : 0);
        }))
    );
  }
  // Once Home is at rest the eight pages are fetched, one after another (words only, a few kilobytes each), and the first cover is laid out, so that
  // the first press has everything it needs. Not for someone who saves data.
  function early() {
    var n = navigator.connection;
    if (RM || !window.fetch || (n && (n.saveData || /2g/.test(n.effectiveType)))) return;
    (function next(i) {
      if (i >= N || going) return;
      fetched(D[i].k)
        .then(function (page) {
          if (!i && !want && page) Leaf.make(D[i].k, page);
        })
        .catch(function () {
          asked[D[i].k] = 0;
        })
        .then(function () {
          setTimeout(next, 120, i + 1);
        });
    })(0);
  }
  function prep(i) {
    var k = D[i].k;
    if (going) return;
    want = k;
    if (read[k]) Leaf.make(k, read[k]);
    if (big[k] || RM || !window.fetch) return;
    big[k] = { src: '' };
    fetched(k)
      .then(function (page) {
        var a = page && page.querySelector('[data-vt-first] img'),
          p = new Image();
        if (!a) return (big[k] = 0);
        if (want === k) Leaf.make(k, page);
        p.onload = function () {
          (p.decode ? p.decode() : Promise.resolve()).catch(function () {}).then(function () {
            big[k].src = p.currentSrc || p.src;
          });
        };
        p.onerror = function () {
          big[k] = 0;
        };
        p.sizes = a.sizes;
        p.srcset = a.srcset;
        p.src = a.getAttribute('src');
        big[k].p = p;
      })
      .catch(function () {
        big[k] = asked[k] = 0;
      });
  }
  // in a layout with one project in front, that one; and a finger has nothing to point with, so what it comes down on
  setInterval(function () {
    if (ready && LAY[cur].solo && sel >= 0 && sel < N && !document.hidden) prep(sel);
  }, 700);
  stage.addEventListener('pointerdown', function (e) {
    var a = e.target.closest('.card[data-i]');
    if (a && +a.dataset.i < N) prep(+a.dataset.i);
  });
  var going = 0,
    into = false; // a card is on its way into its project's page
  // where a picture is, as the project's page has it
  function artBox(i) {
    var r = cards[i].art.getBoundingClientRect(),
      w = r.width,
      h = r.height;
    if (D[i].k !== 'spotify') return { x: r.left, y: r.top, w: w, h: h };
    // its picture here is cut closer than the one on its page (trim() in shuffle.js)
    w = r.width / 0.7554;
    h = r.height / 0.7326;
    return { x: r.left + r.width / 2 + w * 0.028 - w / 2, y: r.top + r.height / 2 + h * 0.0025 - h / 2, w: w, h: h };
  }
  function leave(href, least) {
    if (going) return;
    var i = open,
      k = D[i].k,
      t0 = performance.now(),
      full = 0; // when the card is the whole cover
    function art() {
      return artBox(i);
    }
    function card() {
      var r = cards[i].bg.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height, r: cards[i].s.rad.v };
    }
    going = i + 1;
    body.classList.add('is-going');
    if (api.going) api.going(true);
    if (pushed || deep) {
      // first the steps that opening it made (a word of the sentence, then its project) are taken back, so that from its page Back is one step, to Home
      quiet = true;
      history.go(-(+!!pushed + +!!deep));
      deep = false;
    }
    (function wait() {
      var t = performance.now() - t0,
        B = big[k];
      if (!going) return;
      if (into && !full && t > 30 && B && Leaf.has(k)) {
        full = t + Leaf.show(
            function () {
              return B.src;
            },
            { src: cards[i].art.currentSrc || cards[i].art.src, cut: k === 'spotify' },
            card,
            art,
          );
        if (api.around) api.around(Leaf.tint());
      }
      if (t < Math.max(least || 190, full) || (quiet && t < 600) || (B && !B.src && t < 1300) || (into && !full && B && Leaf.due(k) && t < 1200)) return void setTimeout(wait, 16);
      if (B && B.src) {
        var d = dock.getBoundingClientRect(),
          n = { k: k, t: Date.now(), s: B.src, c: getComputedStyle(root).getPropertyValue('--page'), r: art(), m: { x: d.left + d.width / 2, y: d.top + d.height / 2, w: d.width } };
        try {
          if (full) Object.assign(n, Leaf.note());
          sessionStorage.setItem('homeTo', JSON.stringify(n));
        } catch (e) {}
      }
      top.location.assign(href);
      setTimeout(stay, 6000);
    })();
  }
  // still here, or here again
  function stay() {
    going = 0;
    quiet = false;
    Leaf.hide();
    if (into && open >= 0) closeNow();
    into = false;
    body.classList.remove('is-going');
    if (api.going) api.going(false);
  }
  addEventListener('pageshow', function (e) {
    if (e.persisted) stay();
  });
  focus.addEventListener('click', function (e) {
    var a = e.target.closest('.btn');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || open < 0 || RM) return;
    e.preventDefault();
    leave(a.href);
  });

  /* ---------- measuring ---------- */
  function measure() {
    var W = root.clientWidth,
      vh = innerHeight,
      ph = W < 800,
      low = vh < 560 && W > vh * 1.2, // a phone on its side: everything has to fit in the little height there is
      wide = low || W >= 1000 || (W >= 760 && W > vh * 1.12),
      H = Math.max($('#probe').offsetHeight || vh, low ? 340 : ph ? 540 : wide ? 660 : 760);
    RD = W > 2100 ? 18 : 12;
    DP = (devicePixelRatio || 1) >= 1.75 ? 2 : 1;
    V = {
      W: W,
      H: H,
      vh: vh,
      phone: ph,
      wide: wide,
      low: low,
      stack: W < 760,
      top: ph ? 14 : low ? 68 : W > 1500 ? 96 : 84,
      ctr: clamp(H * 0.07, 46, 92),
      bot: low ? 76 : ph ? 84 : 100,
      m: ph ? 16 : wide ? clamp(W * 0.018, 18, 34) : 24,
    };
    root.style.setProperty('--pad', V.m + 'px');
    matchCorners();
    body.classList.toggle('is-m', ph);
    body.classList.toggle('is-t', !ph && W < 1080);
    body.classList.toggle('is-w', wide);
    body.classList.toggle('is-low', low);
    body.classList.toggle('is-xl', W >= 1500);
    body.classList.toggle('is-xxl', W > 2100);
    cards.forEach(function (c) {
      c.mw = 0;
      NW[c.i] = c.nm.offsetWidth / 100;
      MW[c.i] = c.mt.offsetWidth;
      if (c.art) ratio[c.i] = c.art.naturalWidth / c.art.naturalHeight || 1;
    });
    workR.r = null;
    root.style.setProperty('--dw', dock.offsetWidth + 'px');
    paper.size();
    lay();
  }
  var paper = homePaper(grid);
  function lay() {
    // everything that depends on the layout
    var ph = V.phone,
      W = V.W,
      H = V.H,
      m = V.m,
      L = LAY[cur];
    L.geo();
    var lw = W - 2 * m,
      fy;
    Q = { lh: (L.long ? G.y + G.h : H) + (ph ? 26 : 56) };
    Q.ly = Q.lh + (ph ? 50 : 60);
    Q.rh = ph ? 68 : clamp(H * 0.105, 78, 108);
    Q.ns = ph ? 36 : Math.min(Q.rh * 0.72, W * 0.072);
    if (L.list) {
      fy = V.H + (ph ? 10 : 14);
      rows.forEach(function (r, i) {
        r.style.cssText = 'left:' + m + 'px;width:' + G.lw + 'px;top:' + (G.y0 + i * G.rh) + 'px;height:' + G.rh + 'px';
      });
    } else if (L.long) {
      fy = Q.ly + 6; // the work is all there above: no list of it
    } else {
      fy = Q.ly + N * Q.rh;
      rows.forEach(function (r, i) {
        r.style.cssText = 'left:' + m + 'px;width:' + lw + 'px;top:' + (Q.ly + i * Q.rh) + 'px;height:' + Q.rh + 'px';
      });
    }
    lh.style.cssText = 'left:' + m + 'px;top:' + Q.lh + 'px;width:' + lw + 'px;height:44px';
    foot.style.cssText = 'left:' + m + 'px;width:' + lw + 'px;top:' + fy + 'px;padding-top:' + (ph ? 12 : 20) + 'px';
    var SH = fy + foot.offsetHeight + V.bot + (ph ? 14 : 20),
      mx = Math.max(200, SH - V.vh);
    body.classList.toggle('is-solo', !!L.solo);
    if (L.solo) SH = H; // nothing below it
    stage.style.height = SH + 'px';
    if (L.long && RM) {
      // with less motion nothing brings the page back to where a project was opened from, so it simply opens there
      try {
        var at = +sessionStorage.getItem('homeY');
        sessionStorage.removeItem('homeY');
        if (at) scrollTo({ top: at, behavior: 'instant' });
      } catch (e) {}
    }
    Q.len = Math.min(V.vh * 0.36, mx * 0.4);
    Q.go = Math.max(24, Q.ly - V.vh * 1.04);
    Q.st = Math.max(4, Math.min(Q.rh * 0.82, (mx - 14 - Q.len - Q.go) / (N - 1)));
    if (open >= 0) {
      fillFocus(open);
      focus.classList.add('on');
    }
  }
  function putVoice(now) {
    clearTimeout(putVoice.t);
    if (!now && !RM && voice.classList.contains('q') && !voice.classList.contains('off') && Math.hypot(VB.x - voice.offsetLeft, VB.y - voice.offsetTop) < 16 && Math.abs(VB.w - voice.offsetWidth) < 2) {
      // it already asks the right question, a few pixels away: it moves over rather than leave and come back
      var x = voice.offsetLeft - VB.x,
        y = voice.offsetTop - VB.y;
      voice.style.left = VB.x + 'px';
      voice.style.top = VB.y + 'px';
      voice.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
      return;
    }
    voice.classList.add('off');
    var f = function () {
      voice.at = '';
      voice.style.cssText = 'left:' + VB.x + 'px;top:' + VB.y + 'px;width:' + VB.w + 'px;height:' + VB.h + 'px;text-align:' + VB.a + ';font-size:' + (VB.s || fs0()) + 'px';
      void voice.offsetWidth;
      if (!piled && !LAY[cur].draw) voice.classList.remove('off');
    };
    now || RM ? f() : (putVoice.t = setTimeout(f, 250));
  }

  var gc = document.createElement('canvas').getContext('2d'); // a ruler for words

  /* ---------- springs ---------- */
  function mk(T) {
    var s = {};
    KEYS.forEach(function (k) {
      s[k] = { v: T[k], u: 0, t: T[k] };
    });
    return s;
  }
  function step(p, dt, k, c) {
    if (p.v === p.t && !p.u) return;
    var n = Math.max(1, Math.ceil(dt / 0.008)),
      h = dt / n;
    while (n--) {
      p.u += (-k * (p.v - p.t) - c * p.u) * h;
      p.v += p.u * h;
    }
    if (Math.abs(p.v - p.t) < 0.004 && Math.abs(p.u) < 0.02) {
      p.v = p.t;
      p.u = 0;
    }
  }
  function jump(c, T) {
    if (T) {
      c.T = T;
      if (!c.s) c.s = mk(T);
      KEYS.forEach(function (k) {
        c.s[k].t = T[k];
      });
      setZ(c, T.z);
    }
    KEYS.forEach(function (k) {
      c.s[k].v = c.s[k].t;
      c.s[k].u = 0;
    });
  }
  function setZ(c, z) {
    if (c.z !== z) {
      c.z = z;
      c.el.style.zIndex = z;
    }
    c.zt = 0;
  }
  function px(v) {
    return Math.round(v * DP) / DP;
  }
  function apply(c, T, now) {
    if (!T.r && !T.fl && !T.fx && !T.bob) {
      var w = px(T.w),
        h = px(T.h);
      T.x = px(T.x - T.w / 2) + w / 2;
      T.y = px(T.y - T.h / 2) + h / 2;
      T.w = w;
      T.h = h;
      if (!T.nr) {
        T.nx = px(T.nx);
        T.ny = px(T.ny);
      }
    }
    c.T = T;
    KEYS.forEach(function (k) {
      c.s[k].t = T[k];
    });
    if (c.far && now > c.at + 120 && Math.abs(c.s.x.v - T.x) < 24 && Math.abs(c.s.y.v - T.y) < 24) c.far = false; // it has arrived
    if (!RM && (LAY[cur].hand || LAY[cur].joins) && c.i < N && (Math.abs(c.s.nr.v - T.nr) > 4 || Math.abs(c.s.nq.v - T.nq) > 0.1 || c.far)) {
      // a name goes away before it turns, and comes back where it is going
      c.s.no.t = 0;
      if (c.s.no.v < 0.04)
        ['nx', 'ny', 'ns', 'nr', 'nc', 'nk', 'nv', 'nq'].forEach(function (k) {
          c.s[k].v = c.s[k].t;
          c.s[k].u = 0;
        });
    }
    if (!RM && now < soften && c.i < N && (Math.abs(c.s.nr.v - T.nr) > 9 || (!LAY[cur].list && Math.abs(c.s.h.v - T.h) > T.h * 0.22)))
      c.s.no.t = c.s.mo.t = 0;
    if (T.z >= c.z || (T.zn && now > soften - 600)) setZ(c, T.z);
    else if (!c.zt) c.zt = now + (c.zl || 170);
    else if (now > c.zt) {
      setZ(c, T.z);
      c.zl = 0;
    }
  }

  /* ---------- targets, every frame ---------- */
  function ease2(p) {
    return p * p * (3 - 2 * p);
  }
  function ease(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  /* One eased move, instead of a spring for each card: it leaves slowly, covers most of the way early and takes its time to settle. The
     hand of cards closes into the gallery this way. */
  var glide = null; // since when, for how long, how far apart, and where each card set out from
  function glides(at, len, by, rank) {
    glide = {
      rank: rank || function (i) {
        return Math.min(i, N);
      },
      at: at,
      len: len,
      by: by,
      from: cards.map(function (c) {
        var f = {};
        KEYS.forEach(function (k) {
          f[k] = c.s[k].v;
        });
        return f;
      }),
    };
  }
  function eased(p) {
    var w = 1 - Math.pow(1 - p, 1.75);
    return w * w * (3 - 2 * w);
  }
  // a card leaves the hand as its own row comes into view, and is home before the row is a third of the way up
  function prog(i) {
    if (LAY[cur].list || LAY[cur].solo || LAY[cur].long) return 0;
    var a = Q.go + i * Q.st;
    return RM ? (sy > a + Q.len * 0.5 ? 1 : 0) : clamp((sy - a) / Q.len, 0, 1);
  }
  function targets(now) {
    var H = LAY[cur].place(now);
    for (var i = 0; i < ALL; i++) {
      var c = cards[i],
        t;
      c.p = 0;
      if (piled) t = i < N ? pile(i) : tuck(i);
      else if (now < c.at && c.T) t = c.T;
      else {
        t = H[i] || tuck(i);
        if (i < N) {
          var p = prog(i);
          if (p > 0) {
            var e = ease(p),
              b = listT(i);
            if (p < 1) {
              var no = p < 0.5 ? t.no * clamp(1 - p * 3.2, 0, 1) : b.no * clamp((p - 0.7) / 0.28, 0, 1);
              if (p >= 0.5 || t.no < 0.05) {
                t.nx = b.nx;
                t.ny = b.ny;
                t.ns = b.ns;
                t.nr = 0;
              }
              for (var k = 0; k < KEYS.length; k++) {
                var q = KEYS[k];
                t[q] += (b[q] - t[q]) * e;
              }
              t.no = no;
              t.z = p > 0.45 ? 2 : t.z;
              t.tilt = 0;
              t.mo *= 1 - Math.min(1, p * 4);
              t.qo *= 1 - Math.min(1, p * 4);
            } else t = b;
          }
          c.p = p;
        }
      }
      if (i === open) t = full(i, 72);
      else if (i === prev) {
        if (now < prevT) t = full(i, 68);
        else {
          prev = -1;
          jump(c, t);
          continue;
        }
      }
      if (RM || t.jam) jump(c, t);
      else {
        apply(c, t, now);
        if (t.lock)
          HARD.forEach(function (k) {
            c.s[k].v = c.s[k].t; // in the hand, it goes exactly where the hand goes
            c.s[k].u = 0;
          });
        // the springs bring a card in, then hand over to the layout's own movement without a step
        var hd = t.hard && !(c.p > 0) && i !== open ? clamp((now - Math.max(c.at, c.back || 0) - 380) / 560, 0, 1) : 0;
        if (hd === 1 && t.now) c.s.o.v = t.o;
        if (hd)
          (t.whole ? HARD.concat('sx', 'sq') : HARD).forEach(function (k) {
            var q = c.s[k];
            if (hd === 1) {
              q.v = q.t;
              q.u = 0;
            } else q.v += (q.t - q.v) * hd * hd;
          });
      }
    }
  }

  /* ---------- render ---------- */
  function put(c, k, e, p, v) {
    if (c.last[k] !== v) {
      c.last[k] = v;
      p.slice(0, 2) === '--' ? e.style.setProperty(p, v) : (e.style[p] = v);
    }
  }
  function side(x, k) {
    return x === 1 && k === 0 ? '' : ' skewY(' + F(k) + 'deg) scaleX(' + x.toFixed(4) + ')';
  }
  function render(c, now) {
    var s = c.s,
      x = s.x.v,
      y = s.y.v,
      w = Math.max(1, s.w.v),
      h = Math.max(1, s.h.v),
      big = clamp(1 - (w - 460) / 300, 0, 1),
      fl = s.fl.v;
    var lean = RM ? 0 : clamp(s.x.u * 0.0042, -9, 9) * s.att.v * big,
      bob = RM ? 0 : Math.sin((now / 1000) * 1.1 + c.i * 0.8) * s.bob.v,
      tx = 0,
      ty2 = 0;
    if (c.T.tilt && P.on && open < 0 && Math.abs(P.x - x) < w * 0.6 && c.i === hov) {
      ty2 = clamp((P.x - x) / w, -0.5, 0.5) * 12 * c.T.tilt;
      tx = -clamp((P_y() - y) / h, -0.5, 0.5) * 9 * c.T.tilt;
    }
    c.rx += (tx - c.rx) * E12;
    c.ry += (ty2 - c.ry) * E12;
    if (Math.abs(c.rx) + Math.abs(c.ry) < 0.01) c.rx = c.ry = 0;
    var ry = c.ry + fl,
      rx = c.rx + s.fx.v,
      tz = s.tz.v,
      eye = s.ex.v || s.ey.v,
      whole = !!(c.T && c.T.whole), // the card narrows as one piece, with all that is on it: nothing has to be drawn again
      thin = whole && (s.sx.v !== 1 || s.sq.v !== 1),
      turn = whole ? s.r.v : 0, // and leans as one piece, too
      face = Math.cos(fl * rad) >= 0;
    put(
      c,
      'el',
      c.el,
      'transform',
      bob || rx || ry || tz || thin || turn || Math.abs(lean) > 0.01
        ? 'translate(' +
            F(x) +
            'px,' +
            F(y + bob) +
            'px)' +
            (rx || ry || tz
              ? (eye ? ' translate(' + F(s.ex.v) + 'px,' + F(s.ey.v) + 'px)' : '') +
                ' perspective(' +
                F(s.pv.v) +
                'px)' +
                (eye || tz ? ' translate3d(' + F(-s.ex.v) + 'px,' + F(-s.ey.v) + 'px,' + F(tz) + 'px)' : '') +
                ' rotateX(' +
                F(rx) +
                'deg) rotateY(' +
                F(ry) +
                'deg)'
              : '') +
            ' rotate(' +
            F(lean + turn) +
            'deg)' +
            (thin ? ' scale(' + s.sx.v.toFixed(4) + ',' + s.sq.v.toFixed(4) + ')' : '') +
            ' translate(' +
            F(-x) +
            'px,' +
            F(-y) +
            'px)'
        : 'none',
    );
    var mv =
      bob ||
      rx ||
      ry ||
      lean ||
      KEYS.some(function (k) {
        return s[k].u !== 0;
      });
    if (mv) c.rt = 0;
    else if (!c.rt) c.rt = now;
    put(c, 'wc', c.el, 'willChange', !mv && now - c.rt > 60 ? 'auto' : 'transform');
    put(c, 'bw', c.bg, 'width', F(w) + 'px');
    put(c, 'bh', c.bg, 'height', F(h) + 'px');
    put(c, 'br', c.bg, 'borderRadius', F(Math.max(0, s.rad.v)) + 'px');
    put(
      c,
      'bt',
      c.bg,
      'transform',
      'translate(' +
        F(x - w / 2) +
        'px,' +
        F(y - h / 2) +
        'px)' +
        (s.vx.v ? ' skewX(' + F(s.vx.v) + 'deg)' : '') +
        (whole || s.sq.v === 1 ? '' : ' scaleY(' + s.sq.v.toFixed(4) + ')') +
        side(whole ? 1 : s.sx.v, s.sk.v) +
        ' rotate(' +
        F(s.r.v - turn) +
        'deg)',
    );
    put(c, 'sh', c.bg, '--sh', F(Math.max(0, s.sh.v)));
    if (c.art) {
    }
    put(c, 'bk', c.bk, 'opacity', face ? '0' : '1');
    put(c, 'bkv', c.bk, 'visibility', face ? 'hidden' : 'visible');
    if (!face) put(c, 'shn', c.bk, '--shine', (0.15 + (((((fl % 360) + 360) % 360) - 90) / 90) * 0.65).toFixed(3)); // light runs over the back as it turns
    var o = clamp(s.o.v, 0, 1);
    put(c, 'bo', c.bg, 'opacity', F(o));
    put(c, 'v', c.el, 'visibility', o < 0.01 && s.no.v < 0.01 ? 'hidden' : 'visible');
    if (c.art) {
      put(c, 'fa', c.face, 'opacity', F(clamp(s.fa.v, 0, 1)));
      var pw = clamp(w / 300, 0.1, 1.6) * clamp(s.fa.v, 0, 1),
        px = RM ? 0 : (P.lx - 0.5) * -13 * pw,
        py = RM ? 0 : (P.ly - 0.5) * -9 * pw,
        lag = RM ? 0 : clamp(s.x.u * -0.01, -w * 0.05, w * 0.05) * big * s.att.v;
      var ups = clamp(s.up.v, 0, 1); // standing up on a sheet that lies back
      put(c, 'ov', c.bg, 'overflow', s.fa.v < 0.03 || ups > 0.02 || (c.T && c.T.brk) ? 'visible' : 'hidden');
      put(
        c,
        'art',
        c.art,
        'transform',
        'translate(' +
          F(s.ax.v + px + lag) +
          'px,' +
          F(s.ay.v + py) +
          'px)' +
          (ups > 0.002
            ? ' rotate(' +
              F(-s.r.v * ups) +
              'deg) scaleY(' +
              (1 / (1 + (s.sq.v - 1) * ups)).toFixed(4) +
              ') scaleX(' +
              (1 / (1 + (s.sx.v - 1) * ups)).toFixed(4) +
              ') skewY(' +
              F(-s.sk.v * ups) +
              'deg)' +
              (s.vx.v ? ' skewX(' + F(-s.vx.v * ups) + 'deg)' : '')
            : '') +
          ' rotate(' +
          F(s.ar.v - lean * 0.4) +
          'deg) scale(' +
          (s.aw.v / (c.art.naturalWidth || 1000)).toFixed(4) +
          ') translate(-50%,-50%)',
      );
      var qo = clamp(s.qo.v, 0, 1);
      put(c, 'qo', c.more, 'opacity', F(clamp(qo * 1.6 - 0.6, 0, 1)));
      put(c, 'qt', c.more, 'transform', 'translateY(' + F((1 - qo) * 24) + 'px)');
      var g = clamp(s.go.v, 0, 1.2);
      put(c, 'go', c.go, 'transform', 'scale(' + F(Math.max(0.01, g)) + ') rotate(' + F((1 - g) * -70) + 'deg)');
      put(c, 'goo', c.go, 'opacity', F(clamp(g * 1.5, 0, 1)));
      var st = clamp(s.st.v, 0, 1.3);
      put(c, 'icv', c.ic, 'visibility', st > 0.02 ? 'visible' : 'hidden');
      if (st > 0.02)
        put(
          c,
          'ict',
          c.ic,
          'transform',
          'translate(' + F(x + s.ix.v - 30) + 'px,' + F(y + s.iy.v - 30 + (1 - st) * 40) + 'px) rotate(' + F(14 - (1 - st) * 60) + 'deg) scale(' + F(st) + ')',
        );
    }
    put(
      c,
      'nt',
      c.nm,
      'transform',
      'translate(' +
        F(s.nx.v) +
        'px,' +
        F(s.ny.v) +
        'px)' +
        (s.nv.v ? ' skewX(' + F(s.nv.v) + 'deg)' : '') +
        (s.nq.v === 1 ? '' : ' scaleY(' + s.nq.v.toFixed(4) + ')') +
        side(s.nc.v, s.nk.v) +
        ' rotate(' +
        F(s.nr.v) +
        'deg) scale(' +
        (Math.max(1, s.ns.v) / 100).toFixed(4) +
        ')',
    );
    put(c, 'no', c.nm, 'opacity', face ? F(clamp(s.no.v, 0, 1)) : '0');
    put(
      c,
      'mt',
      c.mt,
      'transform',
      'translate(' + F(s.nx.v) + 'px,' + F(s.ny.v) + 'px) rotate(' + F(s.nr.v) + 'deg) translate(' + F(s.mdx.v) + 'px,' + F(s.mdy.v) + 'px)',
    );
    put(c, 'mo', c.mt, 'opacity', face ? F(clamp(s.mo.v, 0, 1)) : '0');
  }
  var fc = {},
    lastT = 0,
    E12 = 0.12;
  function per(k, dt) {
    return 1 - Math.pow(1 - k, dt * 60);
  }
  function flagE(e, cl, v) {
    if (e.classList.contains(cl) !== v) e.classList.toggle(cl, v);
  }
  function flag(k, e, cl, v) {
    if (fc[k] !== v) {
      fc[k] = v;
      e.classList.toggle(cl, v);
    }
  }
  // which words of the sentence are lit, dimmed, or out of the way of the open card
  function lit(now) {
    var so = cur === 'sentence' && !piled;
    if (so && spell && !spell.t) spell.t = now;
    flag('so', sent, 'on', so);
    flag('sd', sent, 'dim', so && hov >= 0);
    if (cur === 'sentence')
      words.forEach(function (w, i) {
        var v = i === hov;
        if (w._a !== v) {
          w._a = v;
          w.classList.toggle('a', v);
        }
      });
    if (cur === 'sentence' && G.tok) {
      var off = so && hov >= 0 && !V.phone && G.spot[hov] ? G.spot[hov].off : [];
      G.tok.forEach(function (q) {
        var v = off.indexOf(q) >= 0;
        if (q.e._o !== v) {
          q.e._o = v;
          q.e.classList.toggle('gone', v);
        }
      });
    }
  }
  function frame(now) {
    var dt = clamp((now - lastT) / 1000, 0.001, 0.064); // a dropped frame or two costs no time, so cards and letters stay together
    lastT = now;
    frames++;
    var e7 = per(0.07, dt);
    E12 = per(0.12, dt);
    if (offT && now > offT) setHov(-1, true);
    if (due) {
      var d = due;
      due = null;
      if (typeof d === 'function') d();
      else if (next(cur, d)) flow(d);
    }
    P.lx += ((P.on ? P.x / V.W : 0.5) - P.lx) * e7;
    P.ly += ((P.on ? P.cy / V.vh : 0.5) - P.ly) * e7;
    targets(now);
    var soft = now < soften,
      k = soft ? 112 : 185,
      cc = soft ? 20.2 : 26.4,
      list = LAY[cur].list,
      up = !piled && open < 0;
    if (glide && now - glide.at > glide.len + glide.by * N) glide = null;
    cards.forEach(function (c) {
      var gp = glide && eased(clamp((now - glide.at - glide.rank(c.i) * glide.by) / glide.len, 0, 1));
      if (!RM)
        KEYS.forEach(function (q) {
          if (glide && !FAST[q] && !NAME[q]) {
            var sp = c.s[q],
              to = glide.from[c.i][q] + (sp.t - glide.from[c.i][q]) * gp;
            sp.u = (to - sp.v) / dt; // so that a spring can take over at any moment
            sp.v = to;
            if (gp === 1) sp.u = 0;
            return;
          }
          q === 'fl'
            ? step(c.s.fl, dt, 78, 15.5)
            : q === 'st'
              ? step(c.s.st, dt, 260, 17)
              : q === 'no' && c.s.no.t < 0.5
                ? step(c.s.no, dt, 640, 50)
                : step(c.s[q], dt, FAST[q] ? 190 : cur === 'word' && (q === 'fa' || q === 'sh') ? 420 : k, FAST[q] ? 30 : cur === 'word' && (q === 'fa' || q === 'sh') ? 41 : cc);
        });
      render(c, now);
      if (c.i >= N) return;
      var L1 = list ? !piled && now > c.at : (c.p || 0) > 0.5;
      flag('l' + c.i, c.el, 'lst', L1 && open !== c.i);
      flag('h' + c.i, c.el, 'hov', c.i === hov || c.i === open);
      flag('r' + c.i, rows[c.i], 'on', list ? L1 : (c.p || 0) > 0.62);
      flag('ra' + c.i, rows[c.i], 'a', c.i === hov && (list || (c.p || 0) > 0.9));
    });
    lit(now);
    flag('lh', lh, 'on', sy > V.H * 0.18);
    if (open >= 0) {
      if (fc.fx !== FY.x) focus.style.left = (fc.fx = FY.x) + 'px';
      if (fc.fy !== FY.y) focus.style.top = (fc.fy = FY.y) + 'px';
    }
    if (LAY[cur].after) LAY[cur].after();
    if (up) paper.draw(now, P.x, P_y(), P.on && !RM, cur === 'canvas' && !RM ? LAY.canvas.ring : null);
    requestAnimationFrame(frame);
  }
  /* ---------- actions ---------- */
  function mood() {
    // the light along the foot of the page takes the color of what is pointed at; the paper is the same everywhere, until a project opens
    var dk = root.dataset.theme === 'dark',
      i = open >= 0 ? open : hov < N && !LAY[cur].solo ? hov : -1,
      st = skyE.style,
      m = function (p, c) {
        return 'color-mix(in srgb,' + (c || cards[i].col) + ' ' + p + '%,' + (dk ? '#000' : '#fff') + ')';
      };
    if (open < 0) root.style.removeProperty('--page');
    if (api && api.around) api.around(open >= 0 ? m(dk ? 33 : 23, dk && D[i].k === 'capitalone' && '#0a6cab') : '');
    if (i < 0) {
      ['--s1', '--s2', '--s3'].forEach(function (p) {
        st.removeProperty(p);
      });
      return;
    }
    st.setProperty('--s1', m(dk ? 40 : 34));
    st.setProperty('--s2', m(dk ? 24 : 20));
    st.setProperty('--s3', m(dk ? 46 : 42));
    if (open >= 0) root.style.setProperty('--page', m(dk ? 33 : 23, dk && D[i].k === 'capitalone' && '#0a6cab'));
  }
  function say(i) {
    // the project you are pointing at asks its question
    if (i < 0 && LAY[cur].on >= 0) i = LAY[cur].on;
    var on = i >= 0 && i < N && LAY[cur].q && sy < V.H * 0.2 && !V.phone;
    if (on) {
      ask.textContent = D[i].q;
      ask.className = 'ask c-' + D[i].k;
    }
    voice.classList.toggle('q', !!on);
  }
  function pick(i) {
    if (i === sel) return;
    sel = i;
    if (LAY[cur].picked) LAY[cur].picked();
  }
  function setHov(i, now) {
    if (i === -1 && hov >= 0 && !now && !RM) {
      if (!offT) offT = performance.now() + 130;
      return;
    }
    offT = 0;
    if (i === hov) return;
    hov = i;
    if (i >= 0 && i < N) prep(i); // so that its page is here by the time it is pressed
    if (i >= 0 && i < N && LAY[cur].sticky && !V.phone && prog(0) < 0.05) pick(i);
    stage.classList.toggle('point', i >= 0 || i === -2);
    if (i === -2) hov = -1;
    say(hov);
    mood();
  }
  function hit() {
    if (piled || performance.now() < soften - 900) return -1;
    var x = P.x,
      y = P_y(),
      p = sy / V.H,
      L = LAY[cur];
    if (!L.list && !L.long) {
      if (y > Q.ly && y < Q.ly + Q.rh * N) {
        var ro = Math.floor((y - Q.ly) / Q.rh);
        if (prog(ro) > 0.9) return x > V.m - 10 && x < V.W - V.m + 10 ? ro : -1;
      }
      if (p > 0.08 || prog(0) > 0.02) return -1;
    }
    return L.hit ? L.hit(x, y) : hitCards(x, y);
  }
  function still(e) {
    if (!e.ctrlKey && e.cancelable) e.preventDefault();
  }
  function lock(v) {
    removeEventListener('wheel', still);
    if (v) addEventListener('wheel', still, { passive: false });
  }
  var pushed = false;
  function note(m) {
    try {
      history[m + 'State'](m === 'push' ? { project: 1 } : null, '');
      return true;
    } catch (e) {
      return false;
    }
  }
  function openP(i, quiet) {
    if (i < 0 || open >= 0 || piled) return;
    if (i >= N) {
      top.location.href = U + (D[i].to || D[i].k);
      return;
    }
    setHov(-1, true);
    if (into && api.spot) api.spot(D[i].k, spot(i));
    open = i;
    sel = i;
    soften = performance.now() + 900;
    fillFocus(i);
    full(i, 72);
    lock(true);
    body.classList.add('is-open');
    press();
    mood();
    clearTimeout(openP.t);
    openP.t = setTimeout(
      function () {
        focus.classList.add('on');
      },
      RM ? 0 : 150,
    );
    live.textContent = D[i].n + ' project';
    tab();
    if (!quiet) {
      pushed = note('push');
    }
  }
  // A project opens as its own page, in one move: the card grows until it is the page, and its picture goes to its place on the cover
  // where its card and its picture stand now, for the way back: that page closes into them again (fold() in index.html)
  function spot(i) {
    var c = cards[i],
      r = c.bg.getBoundingClientRect(),
      a = artBox(i),
      t = LAY[cur].solo ? null : LAY[cur].place(performance.now())[i], // at rest, without the push of the press
      k = t ? t.w / r.width : 1;
    if (t) a = { x: t.x + (a.x - r.left - r.width / 2) * k, y: t.y - sy + (a.y - r.top - r.height / 2) * k, w: a.w * k, h: a.h * k };
    return {
      sy: sy, // how far down the page it was
      a: { x: a.x + a.w / 2, y: a.y + a.h / 2, w: a.w, h: a.h },
      c: !t ? null : { x: t.x - t.w / 2, y: t.y - sy - t.h / 2, w: t.w, h: t.h, r: t.rad, c: getComputedStyle(c.face).backgroundColor },
    };
  }
  function enterP(i) {
    if (i < 0 || i >= N || open >= 0 || piled) return openP(i);
    if (RM) {
      try {
        sessionStorage.setItem('homeY', sy);
      } catch (e) {}
      return void (top.location.href = U + D[i].k);
    }
    into = true;
    openP(i, true);
    leave(U + D[i].k, 480);
  }
  function closeNow() {
    if (open < 0) return;
    var i = open,
      c = cards[i];
    open = -1;
    prev = -1;
    c.zl = 430;
    c.back = performance.now();
    soften = c.back + 900;
    clearTimeout(openP.t);
    clearTimeout(choose.t);
    focus.classList.remove('on');
    lock(false);
    body.classList.remove('is-open');
    press();
    mood();
    if (LAY[cur].picked) LAY[cur].picked(true);
    tab();
    if (kb) focEl(i).focus({ preventScroll: true });
    live.textContent = 'All work';
  }
  function closeP() {
    if (open < 0) return;
    if (pushed) {
      pushed = false;
      history.back();
      setTimeout(function () {
        if (open >= 0) closeNow();
      }, 120);
    } else {
      closeNow();
    }
  }
  var quiet = false; // the next step back only tidies the history
  addEventListener('popstate', function () {
    pushed = false;
    if (quiet) return void (quiet = false);
    if (open >= 0) closeNow();
    else if (deep) unfold();
  });
  function choose(i) {
    if (i === open || open < 0) return;
    var c = cards[i];
    prev = open;
    prevT = performance.now() + (RM ? 0 : 640);
    open = sel = i;
    soften = performance.now() + 1000;
    focus.classList.remove('on');
    if (!RM) {
      jump(c, iconT(i));
      setZ(c, 72);
    }
    clearTimeout(choose.t);
    choose.t = setTimeout(
      function () {
        if (open !== i) return;
        fillFocus(i);
        void focus.offsetWidth;
        focus.classList.add('on');
      },
      RM ? 0 : 190,
    );
    press();
    mood();
    live.textContent = D[i].n + ' project';
    try {
      history.replaceState(history.state, '', hash(i));
    } catch (e) {}
  }
  // which project is open, in the panel
  function press() {
    appB.forEach(function (b, i) {
      i === open ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    });
    backB.tabIndex = open >= 0 ? 0 : -1;
  }
  /* ---------- Work: every project, whenever ---------- */
  var panel = false;
  function show(v, focus) {
    if (panel === v) return;
    panel = v;
    apps.classList.toggle('on', v);
    workB.setAttribute('aria-expanded', v);
    if (v && focus) (appB[open] || appB[0]).focus({ preventScroll: true });
    if (!v && focus) workB.focus({ preventScroll: true });
  }
  function tab() {
    var off = open >= 0;
    cards.forEach(function (c) {
      c.el.tabIndex = off || (c.i >= N && !LAY[cur].all) || (c.i >= N && V.phone) ? -1 : 0;
      off || (c.i >= N && !LAY[cur].all) ? c.el.setAttribute('aria-hidden', 'true') : c.el.removeAttribute('aria-hidden');
    });
    $$('a', sent).forEach(function (a) {
      a.tabIndex = !off && cur === 'sentence' ? 0 : -1;
    });
    $$('a', lh)
      .concat($$('a', foot))
      .forEach(function (a) {
        a.tabIndex = off ? -1 : 0;
      });
  }
  function dealOut(st) {
    var t = performance.now();
    cards.forEach(function (c) {
      c.far = true;
      c.at = c.i < N ? t + (cur === 'sentence' ? 120 + c.i * st * 0.95 : (N - 1 - c.i) * st) : t;
    });
    piled = false;
    soften = t + 1500;
    setTimeout(function () {
      if (!piled) voice.classList.remove('off');
    }, 240);
  }
  function deal(first) {
    // gather face down, then deal from the top of the pile
    if (open >= 0 || (piled && !first) || RM) return;
    order = null;
    spin();
    setHov(-1, true);
    if (sy > V.H * 0.05 && !first) toTop();
    if (LAY[cur].joins) return;
    if (LAY[cur].again && !first) {
      LAY[cur].again();
      return;
    }
    if (BACK[cur] && !first) {
      fold();
      return;
    }
    piled = true;
    if (LAY[cur].hand && !first) LAY[cur].open();
    var w = first ? 0 : 620;
    soften = performance.now() + w + 1500;
    voice.classList.add('off');
    clearTimeout(deal.t);
    deal.t = setTimeout(function () {
      dealOut(62);
    }, w);
  }
  /* Shuffle, from any layout into any other: the work flies together, turning over on the way, into one pile of cards, always the same one
     in the same place. The pile rests for a moment and opens into the layout that comes next. */
  var GATHER = { len: 700, by: 18, rest: 110 };
  function gather(now, top, then) {
    var from = [];
    piled = true;
    gather.top = top;
    order = cards.slice(0, N).map(function (c) {
      var d = c.i - top;
      return ((d + N) % N) * 2 <= N ? Math.max(0, ((d + N) % N) * 2 - 1) : (N - ((d + N) % N)) * 2; // the one in front, then its neighbors by turns
    });
    glides(now, GATHER.len, GATHER.by, function (i) {
      return i >= N || cards[i].shy ? 0 : order[i];
    });
    cards.forEach(function (c) {
      c.at = c.back = c.shy = 0;
      c.far = false;
      if (c.i >= N) return;
      if (c.i !== top && c.s.o.v < 0.3 && cards[top].s.o.v > 0.6) {
        c.shy = 2;
        KEYS.forEach(function (k) {
          if (k !== 'o' && !NAME[k] && !/^a[xyw]$/.test(k)) c.s[k].v = glide.from[c.i][k] = cards[top].s[k].v;
        });
        c.s.o.v = glide.from[c.i].o = 0;
      }
      setZ(c, N - order[c.i]);
    });
    soften = now + GATHER.len + N * GATHER.by + GATHER.rest + 1300;
    voice.classList.add('off');
    clearTimeout(deal.t);
    deal.t = setTimeout(function () {
      // From behind they are all alike, so the pile can be put in the order in which it is dealt
      glide = null;
      var at = function (i) {
        var b = LAY.canvas.box(i);
        return b.l + b.t * 0.7;
      };
      order = cards.slice(0, N).map(function (c) {
        var d = Math.abs(c.i - sel);
        if (cur === 'canvas') return cards.slice(0, N).filter(function (o) { return at(o.i) < at(c.i) || (at(o.i) === at(c.i) && o.i < c.i); }).length; // as they are drawn
        return cur === 'sentence' ? c.i : LAY[cur].joins ? Math.min(d, N - d) * 2 - (c.i > sel === d * 2 < N && d ? 1 : 0) : N - 1 - c.i;
      });
      cards.forEach(function (c) {
        c.shy = 0;
        if (c.i < N) jump(c, pile(c.i));
      });
      order = null;
      then();
    }, GATHER.len + (N - 1) * GATHER.by + GATHER.rest + Math.max(0, now - performance.now()));
  }
  function open2() {
    if (LAY[cur].draw) {
      piled = false;
      return LAY[cur].go(performance.now());
    }
    if (!LAY[cur].joins) return dealOut(44);
    piled = false;
    join(performance.now());
    setTimeout(function () {
      if (!piled) voice.classList.remove('off');
    }, 240);
  }
  /* From the pile into Reeds: every project goes straight from where it stands to its new place, face up all the way, so that
     each one can be followed. The one that will be in front leads, and the rest close in behind it. */
  function join(now) {
    var J = LAY[cur].joins,
      behind = function (i) {
        var d = Math.abs(i - sel);
        return i >= N ? 0 : Math.min(d, N - d);
      };
    LAY[cur].join(now);
    soften = now + J.len + 500;
    cards.forEach(function (c) {
      c.at = c.back = 0;
      c.far = c.i < N;
      if (c.i < N) setZ(c, 60 - behind(c.i) * 10);
    });
    glides(now, J.len, J.by, behind);
  }
  // the page has left its first screen, where the layouts are; Canvas on a phone is longer than that
  function past() {
    return sy > V.H * 0.05 && !LAY[cur].long;
  }
  function toTop() {
    scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  }
  function classes() {
    Object.keys(LAY).forEach(function (l) {
      body.classList.toggle('is-' + l, l === cur);
    });
    if (cur !== 'canvas') stage.style.cursor = '';
    if (api.on) api.on(BACK[cur] || cur, !!BACK[cur]);
    if (open < 0) mood();
  }
  function setLayout(n, cut) {
    if (n === cur) return;
    if (open >= 0) closeNow();
    pushed = false;
    setHov(-1, true);
    down = null;
    clearTimeout(deal.t);
    show(false);
    var now = performance.now(),
      was = cur,
      front = sel;
    if (sy > 0) {
      cards.forEach(function (c) {
        ['y', 'ny'].forEach(function (k) {
          c.s[k].v -= sy;
          c.s[k].t -= sy;
          c.T[k] -= sy;
        });
      });
      scrollTo({ top: 0, behavior: 'instant' });
      sy = 0;
      dir();
    }
    due = glide = null;
    if (LAY[was].leave) LAY[was].leave(n);
    cur = n;
    if (LAY[n].enter) LAY[n].enter(was);
    classes();
    sent.classList.remove('live');
    clearTimeout(setLayout.l);
    setLayout.l = setTimeout(function () {
      sent.classList.add('live');
    }, 1100);
    piled = false;
    order = null;
    var glass = cut === 'glass';
    cut = cut && !RM && !glass && cut !== 'guides';
    if (cut && LAY[n].wait) LAY[n].wait(true);
    lay();
    if (LAY[was].left) LAY[was].left(n, cut);
    press();
    tab();
    soften = now + 1300;
    var wait = 0;
    if (glass) {
      // under the glass: it is simply there
      var to = LAY[n].place();
      cards.forEach(function (c) {
        c.at = c.back = 0;
        c.far = false;
        if (c.i < N) jump(c, to[c.i]);
      });
    } else if (cut) gather(now, front, open2);
    else if (LAY[n].draws && !RM) {
      // Canvas is drawn, not dealt
      cards.forEach(function (c) {
        c.at = 0;
        c.far = false;
      });
    } else if (LAY[n].joins && !RM) {
      join(now);
    } else if (LAY[n].gather && !RM) {
      piled = true;
      voice.classList.add('off');
      deal.t = setTimeout(function () {
        dealOut(50);
      }, 480);
    } else {
      var to = LAY[n].flow && (next(was, n) || LAY[n].hand),
        by = function (c) {
          return LAY[n].all || c.i < N;
        };
      cards.forEach(function (c) {
        c.at = now + (RM ? 0 : to && by(c) ? LAY[n].flow(c.i) : c.i * 24);
        c.far = true;
        if (LAY[n].hand && !RM && c.i < N) c.s.fl.v = c.T.fl = -360; // over once on the way, back and all
      });
      wait = ALL * 24;
    }
    putVoice();
    hiDock();
  }

  function focEl(i) {
    return cur === 'sentence' && prog(i) < 0.5 ? $('a', words[i]) : cards[i].el;
  }

  /* ---------- pointer, keys ---------- */
  function pt(e) {
    P.x = e.clientX - stage.getBoundingClientRect().left;
    P.cy = e.clientY;
    P.touch = e.pointerType === 'touch';
  }
  var OUT = '.focus,.lh a,.foot a,.made__x,.offer__go',
    upT = 0,
    lastTouch = 0;
  stage.addEventListener('pointermove', function (e) {
    pt(e);
    var mouse = e.pointerType !== 'touch';
    if (mouse) {
      P.on = true;
      P.mt = performance.now();
    }
    kb = false;
    if (down) {
      var dx = e.clientX - down.x,
        dy = e.clientY - down.y;
      if (!down.mode && Math.hypot(dx, dy) > 7 && open < 0 && !past()) {
        if (LAY[cur].grab && (down.i >= 0 || LAY[cur].free) && (mouse || down.hold || (Math.abs(dx) > Math.abs(dy) && (!LAY[cur].press || LAY[cur].swipe)))) {
          down.mode = 'play';
          hov = LAY[cur].free && !LAY[cur].keep ? -1 : down.i;
          offT = 0;
          LAY[cur].grab(down.i);
          stage.classList.add('grabbing');
        }
        if (down.mode)
          try {
            stage.setPointerCapture(e.pointerId);
          } catch (_) {}
      }
      if (down.mode === 'play') LAY[cur].pull();
      return;
    }
    if (mouse && open < 0) {
      setHov(hit());
      var h = hov;
      if (h >= 0) {
        var s = cards[h].s,
          b = cards[h].bg.style;
        b.setProperty('--mx', P.x - s.x.v + s.w.v / 2 + 'px');
        b.setProperty('--my', P_y() - s.y.v + s.h.v / 2 + 'px');
      }
    }
  });
  var far = false;
  stage.addEventListener('pointerdown', function (e) {
    far = false;
    if (e.button || e.target.closest(OUT)) return;
    pt(e);
    kb = false;
    if (e.pointerType === 'touch') lastTouch = performance.now();
    var hold = open < 0 && LAY[cur].press && LAY[cur].press(e);
    down = { x: e.clientX, y: e.clientY, i: open < 0 ? hit() : -1, hold: hold };
  });
  addEventListener('pointerup', function (e) {
    if (!down) return;
    var d = down;
    down = null;
    LAY.canvas.lifted = !!d.lifted && !d.mode;
    far = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 9;
    if (d.mode === 'play') {
      LAY[cur].drop();
      stage.classList.remove('grabbing');
      if (e.pointerType === 'touch') setHov(-1, true);
    }
    if (d.mode) upT = performance.now();
  });
  addEventListener('pointercancel', function () {
    if (down && down.mode === 'play') LAY[cur].drop();
    down = null;
    stage.classList.remove('grabbing');
  });
  // swipes, for the open project
  var ts = null;
  stage.addEventListener(
    'touchstart',
    function (e) {
      ts = open >= 0 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    },
    { passive: true },
  );
  stage.addEventListener(
    'touchmove',
    function (e) {
      if ((open >= 0 || (down && (down.hold || down.mode === 'play'))) && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  stage.addEventListener('touchend', function (e) {
    if (!ts || open < 0) return;
    var dx = e.changedTouches[0].clientX - ts.x,
      dy = e.changedTouches[0].clientY - ts.y;
    ts = null;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) {
      upT = performance.now();
      choose((open + (dx < 0 ? 1 : -1) + N) % N);
    } else if (dy > 90) {
      upT = performance.now();
      closeP();
    }
  });
  stage.addEventListener('pointerleave', function () {
    if (down) return;
    P.on = false;
    setHov(-1);
  });
  stage.addEventListener('click', function (e) {
    if (e.target.closest(OUT) || e.target.closest('.ghost')) return;
    if (e.detail && far) {
      far = false;
      e.preventDefault();
      return;
    }
    var a = e.target.closest('[data-i]');
    if (a && (e.metaKey || e.ctrlKey || e.shiftKey)) return;
    e.preventDefault();
    if (performance.now() - upT < 60 || open >= 0) return;
    if (e.detail === 0 && a) {
      kb = true;
      var f = +a.dataset.i;
      if (cur === 'sentence' && f < N && sy < V.H * 0.05) {
        flow('word', f, true);
        cur === 'word' ? onto(f) : cards[f].el.focus({ preventScroll: true });
        live.textContent = D[f].n + ' is in front. Press Return again to open it.';
      } else enterP(f);
      return;
    }
    pt(e);
    var i = hit(),
      touch = performance.now() - lastTouch < 900;
    if (i === -2) i = sel;
    if (!past() && LAY[cur].tap && LAY[cur].tap(touch)) return;
    if (i < 0) {
      if (e.detail && performance.now() > soften - 900 && sy < V.H * 0.05) fold(); // a press on the page itself puts things back
      return;
    }
    if (prog(0) < 0.05 && i < N && i !== sel && LAY[cur].taps && (touch || V.phone)) {
      pick(i);
      return;
    }
    enterP(i);
  });
  stage.addEventListener('focusin', function (e) {
    var a = e.target.closest('[data-i]');
    if (!a || !a.matches(':focus-visible') || open >= 0) return;
    spellEnd();
    kb = true;
    var i = +a.dataset.i;
    if (i < N && (V.phone || LAY[cur].sticky)) pick(i);
    var rowY = LAY[cur].list ? -1 : i < N ? Q.ly + i * Q.rh : -1;
    if (rowY >= 0 && (prog(i) > 0.5 || (cur === 'sentence' && a.classList.contains('card')))) {
      if (rowY < sy + 20 || rowY + Q.rh > sy + V.vh - 110) scrollTo({ top: rowY - V.vh / 2 });
    }
    if (LAY[cur].nudge) LAY[cur].nudge(i);
    setHov(i);
  });
  stage.addEventListener('focusout', function () {
    if (kb && open < 0) setHov(-1);
  });
  var dy0 = 0;
  function dir() {
    var dn = sy > 70 && (sy > dy0 ? true : sy < dy0 - 2 ? false : fc.dn);
    dy0 = sy;
    flag('dn', body, 'is-down', !!dn && !LAY[cur].long); // Canvas on a phone is all one page: its tools stay
    flag('ps', body, 'is-past', sy > 72);
    if (api.down) api.down(!!dn && open < 0);
  }
  addEventListener(
    'scroll',
    function () {
      sy = Math.max(0, scrollY);
      dir();
      if (open >= 0) return;
      if (P.on) setHov(hit());
      else if (!kb && hov >= 0 && !P.on) setHov(-1);
      say(hov);
    },
    { passive: true },
  );
  workB.addEventListener('click', function (e) {
    show(!panel, e.detail === 0);
  });
  apps.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var i = +b.dataset.i;
    if (e.detail === 0) {
      kb = true;
      workB.focus({ preventScroll: true });
    }
    open >= 0 ? choose(i) : enterP(i);
    show(false);
  });
  // it stays until a project is chosen, someone presses elsewhere or tabs past it, or Escape
  addEventListener(
    'pointerdown',
    function (e) {
      if (panel && !apps.contains(e.target) && !workB.contains(e.target)) show(false);
    },
    true,
  );
  [apps, workB].forEach(function (n) {
    n.addEventListener('focusout', function (e) {
      var t = e.relatedTarget;
      if (t && !apps.contains(t) && t !== workB) show(false);
    });
  });
  backB.addEventListener('click', closeP);
  addEventListener('keydown', function (e) {
    var k = e.key;
    if (e.target.isContentEditable) {
      if (k === 'Escape') e.target.blur();
      return;
    }
    if (open < 0 && sy < V.H * 0.05 && LAY[cur].key && LAY[cur].key(e)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (open >= 0 && (/^(Page|Home|End|ArrowUp|ArrowDown)/.test(k) || (k === ' ' && !e.target.closest('a,button')))) e.preventDefault();
    var d =
      k === 'ArrowRight' || (k === 'ArrowDown' && LAY[cur].list && open < 0) ? 1 : k === 'ArrowLeft' || (k === 'ArrowUp' && LAY[cur].list && open < 0) ? -1 : 0;
    if (panel && (d || k === 'ArrowDown' || k === 'ArrowUp' || k === 'Escape')) {
      e.preventDefault();
      if (k === 'Escape') show(false, true);
      else appB[(appB.indexOf(document.activeElement) + (d || (k === 'ArrowDown' ? 2 : -2)) + N) % N].focus();
    } else if (k === 'Escape') {
      kb = true;
      open >= 0 ? closeP() : fold();
    } else if (d) {
      e.preventDefault();
      if (open >= 0) choose((open + d + N) % N);
      else if (LAY[cur].keys && sy < V.H * 0.05) {
        kb = true;
        LAY[cur].keys(d);
      } else {
        var f = document.activeElement,
          i = f && f.dataset && f.dataset.i != null ? +f.dataset.i : d > 0 ? -1 : N;
        kb = true;
        focEl((i + d + N) % N).focus({ preventScroll: true });
      }
    }
  });
  var hlE = $('.hl', dock);
  function hiDock(t) {
    var w = t || workB;
    hlE.style.opacity = 1;
    hlE.style.width = w.offsetWidth + 'px';
    hlE.style.transform = 'translateX(' + w.offsetLeft + 'px)';
  }
  $$('.t', dock).forEach(function (a) {
    a.addEventListener('pointerenter', function () {
      hiDock(a);
    });
  });
  dock.addEventListener('pointerleave', function () {
    hiDock();
  });
  $('#theme').addEventListener('click', flip);
  $$('.glass').forEach(function (g) {
    g.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var q = g.getBoundingClientRect();
      g.style.setProperty('--lg-x', clamp(((e.clientX - q.left) / q.width) * 100, 0, 100).toFixed(0) + '%');
    });
    g.addEventListener('pointerleave', function () {
      g.style.removeProperty('--lg-x');
    });
  });
  function theme(n) {
    root.dataset.theme = n;
    if (LAY[cur].dyed) LAY[cur].dyed();
    if (cur === 'canvas' && P.on && !piled) setHov(hit()); // its other shapes follow the theme as well
    mood();
  }
  function flip() {
    api.theme ? api.theme() : theme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  } // Home switches the whole site
  var suns = $$('.badge .sun i').concat($$('.back i')),
    turn = 0;
  function spin() {
    turn += 360;
    suns.forEach(function (s) {
      s.animate([{ transform: 'rotate(' + (turn - 360) + 'deg)' }, { transform: 'rotate(' + turn + 'deg)' }], {
        duration: 1500,
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'forwards',
      });
    });
  }
  $('#sun').addEventListener('click', function () {
    open >= 0 ? closeP() : deal();
  });
  var roll = $('.roll');
  if (!RM)
    setInterval(function () {
      roll.classList.toggle('b');
    }, 5200);
  function clock() {
    try {
      $('.clock').textContent = 'New York, ' + new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
    } catch (e) {}
  }
  clock();
  setInterval(clock, 15000);
  var tR,
    oW = 0;
  addEventListener('resize', function () {
    clearTimeout(tR);
    tR = setTimeout(function () {
      V.vh = innerHeight;
      oW = innerWidth;
      setHov(-1, true);
      measure();
      putVoice(true);
      hiDock();
      tab();
    }, 80);
  });

  /* ---------- starting: exactly where Home already is, with nothing playing ---------- */
  function start() {
    var want = (window.frameElement && frameElement.dataset.view) || 'sentence';
    cur = LAY[want] ? want : 'sentence';
    var intro = frameElement.hasAttribute('data-intro'),
      drawn = cur === 'canvas' && !RM && (intro || frameElement.hasAttribute('data-draws'));
    body.classList.toggle('is-intro', drawn && intro);
    oW = innerWidth;
    body.classList.add('is-still');
    piled = false;
    classes();
    measure();
    press();
    tab();
    hiDock();
    mood();
    LAY.canvas.mine = MOUSE ? 1 : 0;
    cards.forEach(function (c) {
      jump(c, c.i < N ? pile(c.i) : tuck(c.i));
    });
    putVoice(true);
    ready = true;
    if (LAY[cur].enter && !LAY[cur].draws) LAY[cur].enter();
    lastT = performance.now();
    if (drawn) {
      // Canvas is always drawn: an empty page, until begin(), or home() when someone is back from a project
      cards.forEach(function (c) {
        var t = tuck(c.i);
        t.o = t.no = t.mo = 0;
        jump(c, t);
      });
      LAY.canvas.told = !intro;
      LAY.canvas.enter();
      LAY.canvas.wait();
      LAY.canvas.text();
      voice.classList.add('off');
      requestAnimationFrame(frame);
    } else {
      requestAnimationFrame(function (t) {
        frame(t);
        cards.forEach(function (c) {
          jump(c);
        });
      });
    }
    setTimeout(function () {
      body.classList.remove('is-still');
      sent.classList.add('live');
      if (cur === 'canvas' && !drawn) {
        LAY.canvas.told = true;
        LAY.canvas.speak();
      }
      api.ready = true;
      setTimeout(early, 3500);
      if (api.onready) api.onready();
    }, 120);
  }
  /* What Home (assets/js/shuffle.js) can ask of this page, and what it is told */
  api = window.homeViews = {
    ready: false,
    onready: null,
    on: null,
    down: null,
    around: null,
    theme: null,
    inquiry: null,
    away: function (text) {
      // The line about being unavailable (inquiry.js), said once: in the list of work under every layout, beside the link to the inquiry
      var s = el('small', 'away', ''),
        a = lh.querySelector('a');
      s.textContent = text;
      if (a) a.prepend(s);
    },
    show: function (n, shuffled) {
      kb = false; // the keyboard, if it was in here, is on the menu now
      if (n === 'sentence' && cur !== 'word') {
        // again, from the beginning: its words are names once more
        if (cur === 'sentence' && open < 0) return spellBack();
      }
      if (n === 'gallery' && cur === n) return LAY[n].fan ? 0 : deal();
      // into Reeds the whole page goes through glass (assets/js/scenes.js); everywhere else the work goes through the pile
      var R = LAY.reeds;
      if (n === 'reeds' && cur !== n && shuffled && !RM && open < 0 && !piled && sy < 4 && R && R.pour) {
        setHov(-1, true);
        if (
          R.pour(function () {
            setLayout(n, 'glass');
          })
        )
          return;
      } else if (R && R.stop) R.stop();
      // into Canvas the page is swept off by guides, and the frames open from where they cross
      if (n === 'canvas' && cur !== n && shuffled && !RM && open < 0) {
        var was = !piled && R && R.page ? R.page() : null;
        setLayout(n, 'guides');
        return LAY.canvas.sweep(was);
      }
      BACK[cur] === n ? fold() : setLayout(n, shuffled);
    },
    // A word chosen on Home itself. This page takes over exactly as Home stands: the other words dimmed if one
    // was pointed at, and that one's card (`at`) wherever it had got to on its way out.
    grow: function (i, at, keys) {
      if (at && !V.phone && !RM && cur === 'sentence') {
        var shut = LAY.sentence.place()[i],
          T;
        hov = i;
        T = LAY.sentence.place();
        cards.forEach(function (c) {
          if (c.i < N) jump(c, T[c.i]);
        });
        var c = cards[i],
          e = clamp((at.w - shut.w) / (T[i].w - shut.w || 1), 0, 1);
        if (e < 0.995) {
          KEYS.forEach(function (k) {
            c.s[k].v = shut[k] + (T[i][k] - shut[k]) * e;
          });
          ['x', 'y', 'w', 'h'].forEach(function (k) {
            c.s[k].v = at[k];
          });
          c.s.no.v = c.s.mo.v = 0;
        }
        sent.classList.add('primed');
        lit(performance.now());
        voice.classList.add('primed');
        say(i);
        void voice.offsetWidth;
        voice.classList.remove('primed');
        void sent.offsetWidth;
        sent.classList.remove('primed');
      }
      flow('word', i, true);
      if (keys) {
        kb = true;
        onto(i);
        live.textContent = D[i].n + ' is in front. Press Return again to open it.';
      }
    },
    // Back from project i, whose picture stands at r in the window: its card waits right there, and nothing else is on the page yet
    // landed: it has closed into its own card already, so there it is
    back: function (i, r, fresh, landed) {
      stay();
      if (open >= 0) {
        var had = pushed;
        closeNow();
        pushed = false;
        if (had) {
          quiet = true;
          history.back();
        }
      }
      setHov(-1, true);
      P.on = kb = false;
      sel = i;
      if (LAY[cur].picked) LAY[cur].picked(true);
      if (landed && LAY[cur].solo) {
        // Reeds: its picture is on its way here over the page, and nothing of it shows before it has landed
        LAY[cur].at = 1e12;
        cards[i].el.style.visibility = 'hidden';
      }
      if (cur === 'canvas') {
        LAY.canvas.again();
        LAY.canvas.down(i, landed && landed.sy);
        LAY.canvas.wait(false, i);
      }
      cards.forEach(function (c) {
        c.at = c.back = 0;
      });
      prev = -1;
      var now = performance.now();
      soften = now;
      targets(now);
      cards.forEach(function (c) {
        var t = c.T;
        if (c.i === i) {
          t = landed ? Object.assign({}, t, { o: 1, no: 0, z: 60 }) : T0({ x: r.x, y: r.y + sy, w: r.w, h: r.h, rad: 20, fa: 0, no: 0, z: 60 });
          if (!landed) t.aw = r.w;
          t.nx = c.T.nx;
          t.ny = c.T.ny;
          t.ns = c.T.ns;
        } else {
          t = Object.assign({}, t, { o: 0, no: 0, mo: 0 });
          t.y += 18;
          t.ny += 18;
        }
        if (!c.s) c.s = mk(t);
        jump(c, t);
        c.at = Infinity;
        render(c, now);
      });
    },
    // and off it goes, with the rest coming in around where it lands, nearest first
    home: function () {
      var now = performance.now(),
        me = cards[sel],
        to = LAY[cur].place(now)[sel];
      soften = now + 1300;
      me.el.style.visibility = '';
      if (LAY[cur].solo && LAY[cur].at > now + 1e6) LAY[cur].at = now;
      cards.forEach(function (c) {
        c.far = true;
        c.at = c === me ? now : LAY[cur].draw ? 0 : now + 170 + Math.hypot(c.T.x - to.x, c.T.y - to.y) * 0.26;
      });
      if (LAY[cur].draw) LAY[cur].go(now);
      me.zl = 760;
    },
    // the browser kept this page and shows it again: Canvas is drawn once more
    again: function () {
      if (RM || cur !== 'canvas' || open >= 0) return;
      LAY.canvas.again();
    },
    setTheme: theme,
    // what is under the pointer in the stage, for the pointer itself (assets/js/cursor.js): undefined where the page's own elements answer
    under: function (e) {
      if (open >= 0 || e.closest(OUT) || e.closest('button, .writing')) return undefined;
      var L = LAY[cur],
        i,
        k = function (el, c, say, hold) {
          return { el: el, c: c in { services: 1, me: 1, none: 1 } ? '' : c, say: say, hold: hold };
        };
      if (piled || !P.on) return null;
      if (cur === 'canvas') {
        if (L.op) return L.op.type === 'move' ? k('op', L.op.i < ALL ? D[L.op.i].k : L.op.i > 11 ? L.set.box[L.op.i - 12].k : '', '', true) : null;
        if (L.draw || L.mine < 3 || / on/.test(mate.className)) return null; // it says You for a moment first
        i = hit();
        if (stage.style.cursor) return null; // a corner, an edge or the box tool, which have shapes of their own
        if (i >= 0) return k(cards[i].el, D[i].k, 'Open');
        if (past()) return null;
        if (L.on === 10) return k('text' + L.on, '', 'Move me');
        if (L.on > 11) return k('box' + L.on, L.set.box[L.on - 12].k, 'Write');
        return L.idea(P.x, P_y()) ? k(ghost, '', 'Say hi') : null;
      }
      i = hit();
      if (i === -2) i = sel;
      if (!(i >= 0)) return null;
      if (L.says) return k(L.scene + i, D[i].k, L.says());
      return k(cards[i].el, D[i].k, past() ? '' : cur === 'sentence' ? D[i].n : 'Open');
    },
    // Home has opened on Canvas and is on screen now: the cursors may start
    // flown: the intro film is flying the logo to its corner, so the one that belongs there waits for it (landed)
    begin: function (flown) {
      if (!body.classList.contains('is-intro')) {
        if (LAY.canvas.draw) LAY.canvas.go(performance.now() + 200);
        return;
      }
      body.classList.toggle('flown', !!flown);
      requestAnimationFrame(function (now) {
        if (LAY.canvas.draw && !LAY.canvas.draw.t) LAY.canvas.draw.t = now + 260;
        body.classList.add('begun');
        setTimeout(function () {
          body.classList.remove('is-intro', 'begun');
        }, 2600);
      });
    },
    // Come to from another page: the boxes rise into place one after another, from the corner Canvas is read from
    rise: function () {
      if (RM || cur !== 'canvas' || LAY.canvas.draw) return;
      cards
        .filter(function (c) {
          return c.el.getClientRects().length;
        })
        .map(function (c) {
          var r = c.el.getBoundingClientRect();
          return [r.left + r.width / 2 + (r.top + r.height / 2) * 1.4, c.el];
        })
        .sort(function (a, b) {
          return a[0] - b[0];
        })
        .forEach(function (c, i) {
          c[1].animate(
            [
              { opacity: 0, translate: '0 30px' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 760, delay: 40 + i * 48, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' },
          );
        });
    },
    landed: function () {
      if (body.classList.contains('flown')) body.classList.replace('flown', 'landed');
    },
    calm: function () {
      return cur === 'sentence' && !spell && open < 0 && hov < 0 && sy < 1 && !down && performance.now() > soften;
    },
  };
  document.addEventListener(
    'click',
    function (e) {
      var a = e.composedPath().filter(function (n) {
        return n.tagName === 'A' && n.getAttribute('href') === 'inquiry';
      })[0];
      if (a && api.inquiry && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        api.inquiry();
      }
    },
    true,
  );
  Promise.all(
    [
      document.fonts.load('italic 100px "Instrument Serif"'),
      document.fonts.load('500 16px Inter'),
    ].concat(
      cards
        .filter(function (c) {
          return c.art;
        })
        .map(function (c) {
          return c.art.decode ? c.art.decode().catch(function () {}) : 0;
        }),
    ),
  ).then(start);
})();
