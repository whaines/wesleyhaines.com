/* ---------- Inquiry: one sentence the visitor finishes ----------
   Opens over any page from anything with [data-inquiry]:
     data-inquiry             asks what it is about first
     data-inquiry="project"   goes straight to that sentence (project, role or hello)
     data-service="…"         with "help to…" already answered (the services on About)
     data-from="spotify"      "Your Spotify work brought me here." (the end of each project)
   It is also a page of its own, to link to from anywhere: /inquiry asks first; /inquiry?project, ?role and ?hello go straight to
   that sentence, and &from=spotify can be added.
   Every blank is a real, labeled field. Answers stay on the visitor's own device until the message is sent, straight to Wes's
   inbox through FormSubmit (the site has no server). The styles are in inquiry.css. */
(function () {
  var TO = 'ahaines90@gmail.com';
  // Said inside the inquiry, where a request is really sent. When you can take work again, make it '' and every line about it goes
  var AWAY = 'Unavailable right now. Be the first to hear.';
  var FIRST = 'Be the first to hear when I’m free';   // said once on every other page, at its last invitation
  var BOOKING = '';   // a booking page's address: "Book a call" then appears once a project or a role has been sent
  var root = document.documentElement;
  var PAGE = document.body.hasAttribute('data-inquiry-page');   // inquiry.html, where there is no page underneath
  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(.22, 1, .36, 1)', INOUT = 'cubic-bezier(.65, 0, .35, 1)', GROW = 'cubic-bezier(.5, 0, .1, 1)', KEY = 'inquiry-draft';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ICON = {
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5l2.4 2.2 4.6-4.2"/></svg>'
  };

  /* What can be asked. A text field has a ghost; a choice has `of`: [what the sentence says, what the email files it under]. */
  var F = {
    name: { c: 'orange', ghost: 'your name', label: 'Your name', auto: 'name', cap: 'words', need: 'Who’s writing? Add your name.' },
    company: { c: 'pink', ghost: 'your company', label: 'Your company', auto: 'organization', cap: 'words', opt: true },
    email: { c: 'rose', ghost: 'your email', label: 'Your email', auto: 'email', type: 'email', need: 'Add your email so I can reply.' },
    stage: { c: 'purple', ghost: 'something', label: 'Stage', ask: 'Where are things?', need: 'Pick where things are.', of: [
      ['an early concept', 'Concept'], ['something in the works', 'Building'], ['a live product', 'Live product'], ['a product that needs a redesign', 'Needs a redesign']] },
    help: { c: 'green', ghost: 'do something', label: 'Service', ask: 'What do you need?', need: 'Pick what you need help with.', of: [
      ['define the strategy', 'Strategy'], ['design it', 'Product design'], ['build a design system', 'Design systems'], ['build it with AI', 'AI-assisted build'], ['do a bit of everything', 'A bit of everything']] },
    timing: { c: 'blue', ghost: 'sometime', label: 'Timing', ask: 'When would we start?', need: 'Pick a rough start. It can change.', of: [
      ['as soon as possible', 'As soon as possible'], ['in the next two weeks', 'Next 2 weeks'], ['in the next two months', 'Next 2 months'], ['sometime, no rush', 'Just exploring']] },
    budget: { c: 'brown', ghost: 'somewhere', label: 'Budget', ask: 'What’s the rough range?', opt: true, of: [
      ['between $25k and $75k', '$25k to $75k'], ['between $75k and $150k', '$75k to $150k'], ['over $150k', 'Over $150k'], ['not sure yet', 'Not sure yet']] },
    title: { c: 'purple', ghost: 'someone like you', label: 'Role title', cap: 'words', need: 'What’s the role called?' },
    type: { c: 'green', ghost: 'some of the time', label: 'Type', ask: 'What kind of role?', need: 'Pick the kind of role.', of: [
      ['full-time', 'Full-time'], ['part-time', 'Part-time'], ['on contract', 'Contract']] },
    place: { c: 'blue', ghost: 'somewhere', label: 'Place', ask: 'Where is it?', need: 'Pick where it is.', of: [
      ['remote', 'Remote'], ['hybrid', 'Hybrid'], ['in person', 'In person']] },
    say: { c: 'purple', ghost: 'something', label: 'About', ask: 'What’s on your mind?', need: 'Pick one. Hello is plenty.', of: [
      ['hello', 'Hello'], ['nice work', 'Nice work'], ['thank you', 'Thank you'], ['let’s get a coffee', 'Coffee']] }
  };
  if (AWAY) F.timing.of.splice(0, 2, ['whenever you’re free', 'When you’re free']);   // nothing can start in the next two weeks
  var we = function (v) { return !!v.company; };
  /* Each clause: the words before the blank, the blank, and the mark that follows it. */
  var KINDS = {
    project: { label: 'A project', sub: 'Something to design or build', c: 'purple', art: 'assets/img/tools-8f5bc8-sm.webp', subject: 'Project inquiry',
      says: [['name', 'Hi Wes, I’m', ''], ['company', 'from', '.'], ['stage', function (v) { return we(v) ? 'We have' : 'I have'; }, ''], ['help', 'and want help to', ','], ['timing', 'starting', '.'],
        ['budget', function (v) { return 'On budget, ' + (we(v) ? 'we’re' : 'I’m'); }, '.'], ['email', 'You can reach me at', '.']],
      gist: 'In your own words', link: 'A link to look at', start: function (v) { return ['The problem is…', (we(v) ? 'We’re' : 'I’m') + ' stuck on…', 'Success looks like…']; } },
    role: { label: 'A role', sub: 'A team that’s hiring', c: 'green', art: 'assets/img/portrait.webp', round: true, subject: 'Role',
      says: [['name', 'Hi Wes, I’m', ''], ['company', 'from', '.'], ['title', function (v) { return 'We’re hiring' + (v.title ? /^[aeiou]/i.test(v.title) ? ' an' : ' a' : ''); }, ','], ['type', '', ''], ['place', 'and', '.'], ['email', 'You can reach me at', '.']],
      gist: 'More about the role', link: 'A link to the job post', start: function () { return ['The team is…', 'You’d be working on…', 'We’re looking for…']; } },
    hello: { label: 'Just hello', sub: 'No agenda needed', c: 'orange', art: 'assets/img/wes-memoji-27422f.webp', round: true, subject: 'Hello',
      says: [['name', 'Hi Wes, I’m', '.'], ['say', 'I just wanted to say', '.'], ['email', 'You can write back at', '.']],
      gist: 'Anything else', link: 'A link to share', start: function () { return ['I loved your…', 'I’m curious about…', 'Could we talk about…']; } }
  };
  var ORDER = ['project', 'role', 'hello'];
  var SERVICE = { 'Define your opportunity': 0, 'Design your future': 1, 'Build your system': 2, 'Forge new ground with AI': 3 };   // "Start with this" on About
  /* Projects, for "Your Spotify work brought me here" and for what to see next */
  var WORK = {
    etsy: ['Etsy', 'orange'], instagram: ['Instagram', 'pink'], duolingo: ['Duolingo', 'purple'], spotify: ['Spotify', 'green'], nike: ['Nike', 'brown'],
    capitalone: ['Capital One', 'capital'], google: ['Google', 'rose'], playstation: ['PlayStation', 'blue'], early: ['Early work', 'blue']
  };
  var CARD = { etsy: 'ec46f3', instagram: '593650', duolingo: '1a8abf', spotify: 'c0eeb6', nike: 'ea07a4', capitalone: 'fe28b8', google: '2b71ca', playstation: '10b65d' };
  var card = function (slug) { return 'assets/img/' + slug + '-card-' + CARD[slug] + '-card-sm.webp'; };
  var RELATED = { 'Strategy': ['capitalone', 'google'], 'Product design': ['instagram', 'etsy'], 'Design systems': ['spotify', 'playstation'], 'AI-assisted build': ['duolingo', 'etsy'], 'A bit of everything': ['etsy', 'duolingo'] };

  /* ---------- State ---------- */
  var S = { kind: null, from: null, v: {}, step: 0 };
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v && KINDS[d.kind]) { if (!WORK[d.from]) d.from = null; return d; } } catch (e) {} return null; }
  var typed = function () { return Object.keys(S.v).some(function (k) { return S.v[k]; }); };
  function save() {
    try { if (typed()) localStorage.setItem(KEY, JSON.stringify({ kind: S.kind, from: S.from, v: S.v })); else localStorage.removeItem(KEY); } catch (e) {}
    mark();
  }
  function forget() { S = { kind: null, from: null, v: {}, step: 0 }; try { localStorage.removeItem(KEY); } catch (e) {} mark(); }
  function mark() {
    root.classList.toggle('has-draft', typed());
  }
  var ids = function () { return KINDS[S.kind].says.map(function (s) { return s[0]; }); };
  var need = function () { return ids().filter(function (id) { return !F[id].opt; }); };
  var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || ''); };
  var ok = function (id) { return id === 'email' ? emailOk(S.v.email) : !!S.v[id]; };
  var LINK = /^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i;

  /* The message exactly as it reads, and the email Wes receives. Blanks left empty simply drop out of the sentence. */
  function message() {
    var k = KINDS[S.kind], v = S.v, parts = [], text = '';
    if (!k) return { text: '', parts: [] };
    var end = function (p) { if (p && parts.length && !/[.,?!…]$/.test(text)) { parts.push([p]); text += p; } };
    var add = function (t, c) { if (!t) return; parts.push([(text ? ' ' : '') + t, c]); text += (text ? ' ' : '') + t; };
    k.says.forEach(function (s, i) {
      if (S.from && i === (S.kind === 'hello' ? 1 : 2)) { end('.'); add('Your'); if (S.from === 'early') { add('early work', 'blue'); add('brought me here.'); } else { add(WORK[S.from][0], WORK[S.from][1]); add('work brought me here.'); } }
      if (!v[s[0]] && F[s[0]].opt) { end(s[2]); return; }
      add(typeof s[1] === 'function' ? s[1](v) : s[1]);
      if (!v[s[0]]) { add('…'); return; }   /* still to be answered */
      add(v[s[0]], F[s[0]].c); end(s[2]);
    });
    return { text: text, parts: parts };
  }
  function email() {
    var k = KINDS[S.kind], v = S.v, m = message(), tag = function (id) { var o = (F[id].of || []).filter(function (x) { return x[0] === v[id]; })[0]; return o ? o[1] : v[id] || ''; };
    var facts = k.says.map(function (s) { return s[0]; }).filter(function (id) { return id !== 'name' && id !== 'email' && v[id]; }).map(function (id) { return [F[id].label.replace('Your c', 'C'), tag(id)]; });
    if (S.from) facts.push(['Came from', WORK[S.from][0]]);
    if (v.link) facts.push(['Link', v.link]);
    return {
      subject: k.subject + ': ' + [S.kind === 'project' ? tag('help') : S.kind === 'role' ? v.title : tag('say'), v.company || v.name].filter(Boolean).join(', '),
      name: v.name || '', email: v.email || '', text: m.text, gist: (v.gist || '').trim(), facts: facts,
      body: [m.text, (v.gist || '').trim(), facts.map(function (f) { return f[0] + ': ' + f[1]; }).join('\n')].filter(Boolean).join('\n\n')
    };
  }
  var MAILTO = 'mailto:' + TO;
  function mailHref() {
    if (!S.kind || !typed()) return MAILTO;
    var m = email(); return MAILTO + '?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.text + (m.gist ? '\n\n' + m.gist : '') + (S.v.link ? '\n\n' + S.v.link : ''));
  }

  /* ---------- The sheet ---------- */
  var cards = function () {
    return '<ul class="inq-cards" role="list">' + ORDER.map(function (id) {
      var k = KINDS[id];
      return '<li><button type="button" class="inq-card q-' + k.c + '" data-kind="' + id + '"><span class="inq-card__art' + (k.round ? ' inq-card__art--round' : '') + '"><img src="' + k.art + '" alt="" loading="lazy"></span>'
        + '<span class="inq-card__text"><span class="inq-card__name">' + k.label + '</span><span class="inq-card__sub">' + k.sub + '</span></span><span class="inq-card__back" aria-hidden="true"></span></button></li>';
    }).join('') + '</ul>';
  };

  /* The inquiry says it first and above each sentence. Every other page says it once, at its last invitation, or beside the link in its footer when it
     has none. Working together has a whole section about it (.later). shuffle.js passes it on to Home's layouts, which are a page of their own. */
  var away = function (tag) { return AWAY ? '<' + tag + ' class="away">' + AWAY + '</' + tag + '>' : ''; };
  window.AWAY = AWAY && FIRST;
  var last = AWAY && !document.querySelector('.later') && (document.querySelector('main .like__go') || document.querySelector('.nf__go') || document.querySelector('.sitefoot__go'));
  if (last) last.insertAdjacentHTML('afterend', '<p class="away">' + FIRST + '</p>');

  var el = document.createElement('div');
  el.className = 'inq'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'inq-heading');
  el.innerHTML = '<div class="inq__light" aria-hidden="true"></div><div class="inq__silk" aria-hidden="true"></div>'
    + '<form class="inq__form" novalidate autocomplete="on"><input type="text" name="_honey" class="sr-only" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="inq__top"><button type="button" class="inq__x sitenav__back" aria-label="Close the inquiry">' + ICON.back + '</button>' + (PAGE ? '<a class="inq__me" href="./" aria-label="Wesley Haines, home">Wesley Haines</a>' : '')
    + '<fieldset class="inq__kinds"><legend class="sr-only">What is this about?</legend><div>' + ORDER.map(function (id) {
      return '<label class="inq__kind q-' + KINDS[id].c + '"><input type="radio" name="kind" value="' + id + '"><span>' + KINDS[id].label + '</span></label>'; }).join('') + '</div></fieldset>'
    + '</div>'
    + '<div class="inq__stage"><div class="inq__first"><h2 class="inq__hi" id="inq-heading" tabindex="-1">What brings you here?</h2>' + away('p') + cards() + '</div>'
    + '<div class="inq__write" hidden>' + away('p') + '<p class="inq__line"></p><div class="inq__gist" data-f></div></div>'
    + '<div class="inq__sent" hidden></div></div>'
    + '<div class="inq__foot"><p class="inq__mail">Prefer email? <a class="inq__link" data-mail href="">Write to me directly</a></p>'
    + '<div class="inq__left"><span class="inq__rays" aria-hidden="true"></span><p class="inq__status"><b></b><span></span></p></div><button type="submit" class="inq__send">Send</button></div></form>'
    + '<fieldset class="inq__menu"></fieldset><div class="inq__tip"></div><p class="sr-only" aria-live="polite" data-live></p>';
  // The page's own bar and its light switch stay in front of the sheet: Work, About and Inquiry are always at the bottom, and the top row is a way back and the switch
  var nav = document.querySelector('.sitenav'), items = nav && nav.querySelector('.sitenav__menu'), hereWas = null;
  if (nav) nav.setAttribute('data-over-inquiry', '');
  function lead(on) {
    if (!nav) return;
    var pill = items.querySelector('[data-inquiry]'), cur = items.querySelector('[aria-current]');
    if (on) {
      nav.dataset.wasInert = nav.inert ? '1' : ''; nav.inert = false;
      if (cur !== pill) { hereWas = cur && [cur, cur.getAttribute('aria-current')]; if (cur) cur.removeAttribute('aria-current'); pill.setAttribute('aria-current', 'true'); }
    } else {
      nav.inert = nav.dataset.wasInert === '1'; pill.removeAttribute('aria-current');
      if (hereWas) hereWas[0].setAttribute('aria-current', hereWas[1]); hereWas = null;
    }
    items.dispatchEvent(new Event('nav:here'));   // the highlight goes along (site.js)
  }
  // The bar's link to the page underneath just puts the sheet away
  if (nav && !PAGE) nav.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (el.hidden || !a || a.matches('[data-inquiry]') || e.metaKey || e.ctrlKey || e.shiftKey || a.pathname !== location.pathname) return;
    e.preventDefault(); e.stopPropagation(); close();
  }, true);
  document.body.appendChild(el);
  var veil = document.createElement('div'); veil.className = 'inq-veil'; veil.hidden = true; veil.setAttribute('aria-hidden', 'true'); veil.setAttribute('data-over-inquiry', ''); document.body.appendChild(veil);
  var $ = function (s, r) { return (r || el).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || el).querySelectorAll(s)); };
  var form = $('form'), stage = $('.inq__stage'), first = $('.inq__first'), write = $('.inq__write'), line = $('.inq__line'), gist = $('.inq__gist'), sent = $('.inq__sent');
  var menu = $('.inq__menu'), tip = $('.inq__tip'), light = $('.inq__light'), silk = $('.inq__silk'), send = $('.inq__send'), live = $('[data-live]'), statusB = $('.inq__status b'), statusS = $('.inq__status span'), rays = $('.inq__rays');
  var say = function (t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 40); };
  var phone = function () { return innerWidth < 800; };
  var reduce = function () { return REDUCE.matches || !el.animate; };
  var play = function (n, k, o) { if (reduce() || !n) return { finished: Promise.resolve(), cancel: function () {} }; var a = n.animate(k, o); a.finished.catch(function () {}); return a; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, reduce() ? 0 : ms); }); };
  var busy = false;

  /* ---------- Words that move to their new place instead of jumping there ---------- */
  var flips = [];
  function reflow(change, o) {
    o = o || {};
    if (reduce() || write.hidden) { change(); return; }
    var t0 = line.getBoundingClientRect().top, old = new Map(), was = new Map(), all = function () { return $$('[data-f]', write).filter(function (n) { return n.offsetWidth; }); };
    all().forEach(function (n) { old.set(n, n.getBoundingClientRect()); });
    flips.forEach(function (a) { a.cancel(); }); flips = [];
    all().forEach(function (n) { was.set(n, n.getBoundingClientRect().top - t0); });
    change();
    var t1 = line.getBoundingClientRect().top, fresh = 0;
    all().map(function (n) { return [n, n.getBoundingClientRect()]; }).forEach(function (p) {
      var n = p[0], r = p[1], b = old.get(n);
      if (!b) { if (!n.dataset.quiet) enter(n, fresh++, o.flip && n.closest('.pick')); return; }
      if (n !== gist && Math.abs(r.top - t1 - was.get(n)) > r.height * .4) { flips.push(play(n, [{ opacity: 0, transform: 'translateY(.14em)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: EASE })); return; }
      var dx = o.typing ? 0 : b.left - r.left, dy = b.top - r.top;
      if (Math.abs(dx) + Math.abs(dy) > .5) flips.push(play(n, [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: o.typing ? 320 : 640, easing: EASE }));
    });
  }
  function enter(n, i, flip) {
    if (flip) play(n, [{ opacity: 0, transform: 'perspective(500px) rotateX(-95deg)' }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'perspective(500px) rotateX(0deg)' }], { duration: 640, delay: i * 45, easing: EASE, fill: 'backwards' });
    else play(n, [{ opacity: 0, transform: 'translateY(.34em)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: Math.min(i * 26, 700), easing: EASE, fill: 'backwards' });
  }

  /* ---------- Writing the sentence ---------- */
  var words = function (t, c) { return t.split(' ').filter(Boolean).map(function (w) { return '<span class="tk' + (c || '') + '" data-f>' + esc(w) + '</span>'; }).join(' '); };
  var before = function (s) { return typeof s[1] === 'function' ? s[1](S.v) : s[1]; };
  function render() {
    var k = KINDS[S.kind], v = S.v;
    line.innerHTML = k.says.map(function (s, i) {
      var id = s[0], f = F[id], pre = before(s), out = '';
      if (i === (S.kind === 'hello' ? 1 : 2)) out += fromHTML(i);
      out += '<span class="cl" data-id="' + id + '"><span class="cl__pre" data-t="' + esc(pre) + '">' + words(pre) + '</span>' + (pre ? ' ' : '');
      if (f.of) out += '<span class="pick q-' + f.c + '" role="button" tabindex="0" aria-haspopup="true" aria-expanded="false" data-id="' + id + '"></span>';
      else out += '<span class="tk tk--blank tk--hold" data-f><label class="blank q-' + f.c + '"><span class="sr-only">' + f.label + (f.opt ? ' (optional)' : '') + '</span><span class="blank__size" aria-hidden="true"></span>'
        + '<input type="' + (f.type || 'text') + '" name="' + id + '" id="inq-' + id + '" autocomplete="' + (f.auto || 'off') + '" autocapitalize="' + (f.cap || 'off') + '" spellcheck="false" enterkeyhint="next" placeholder="' + f.ghost + '" value="' + esc(v[id] || '') + '"' + (f.opt ? '' : ' aria-required="true"') + '>'
        + (f.opt ? '<span class="blank__opt" aria-hidden="true">optional</span>' : '') + '</label>' + (s[2] ? '<span class="pt">' + s[2] + '</span>' : '') + '</span>';
      return out + '</span> ';
    }).join('');
    $$('.pick', line).forEach(function (p) { setPick(p, v[p.dataset.id]); });
    $$('.blank input', line).forEach(size);
    renderGist();
  }
  function fromHTML(i) {
    if (!S.from) return '';
    var w = WORK[S.from];
    // the Early work page has no card of its own, and its name already says "work"
    if (S.from === 'early') return '<span class="cl cl--from">' + words('Your') + ' <span class="from q-' + w[1] + '" data-f>early work<button type="button" class="inq__un" aria-label="Remove early work">' + ICON.x + '</button></span> ' + words('brought me here.') + '</span> ';
    return '<span class="cl cl--from">' + words('Your') + ' <span class="from q-' + w[1] + '" data-f><span class="from__chip"><img src="' + card(S.from) + '" alt=""></span>' + w[0]
      + '<button type="button" class="inq__un" aria-label="Remove ' + w[0] + '">' + ICON.x + '</button></span> ' + words('work brought me here.') + '</span> ';
  }
  function setPick(p, value, trying) {
    var id = p.dataset.id, f = F[id], end = KINDS[S.kind].says.filter(function (s) { return s[0] === id; })[0][2], pt = end ? '<span class="pt">' + end + '</span>' : '';
    if (value) {
      var w = value.split(' ');
      p.innerHTML = w.map(function (x, i) { return '<span class="tk" data-f><span class="tk__w">' + esc(x) + '</span>' + (i === w.length - 1 ? pt : '') + '</span>'; }).join(' ');
    } else p.innerHTML = '<span class="tk tk--blank tk--hold" data-f><span class="blank"><span class="blank__ghost">' + f.ghost + '</span>' + (f.opt ? '<span class="blank__opt">optional</span>' : '') + ICON.down + '</span>' + pt + '</span>';
    p.classList.toggle('is-trying', !!trying);
    if (!trying) { p.classList.toggle('has-value', !!value); p.setAttribute('aria-label', f.label + (f.opt ? ' (optional)' : '') + ': ' + (value || 'not chosen yet')); }
  }
  // An input is exactly as wide as what is in it; something very long gets smaller rather than cut off.
  function size(input) {
    var b = input.closest('.blank'), s = $('.blank__size', b), pt = b.nextElementSibling, room = line.clientWidth - (pt ? pt.offsetWidth : 0) - 6;
    b.classList.toggle('has-value', !!input.value);
    s.textContent = input.value || input.placeholder; b.style.fontSize = '';
    if (room > 0 && b.offsetWidth > room) b.style.fontSize = Math.max(.42, room / b.offsetWidth * .985) + 'em';
  }
  function renderGist() {
    var k = KINDS[S.kind], v = S.v;
    gist.innerHTML = '<label for="inq-gist">' + k.gist + ' <span>(optional)</span></label><div class="inq__area"><div aria-hidden="true"></div><textarea id="inq-gist" name="message" rows="1" maxlength="1000" placeholder="A sentence or two is plenty.">' + esc(v.gist || '') + '</textarea></div>'
      + '<div class="inq__more"' + (v.link ? '' : ' hidden') + '><label for="inq-link">' + k.link + ' <span>(optional)</span></label><input id="inq-link" name="url" type="url" inputmode="url" autocomplete="url" placeholder="company.com" value="' + esc(v.link || '') + '"></div>'
      + '<div class="inq__chips"></div>';
    grow(); chips();
  }
  function chips() {
    var g = S.v.gist || '', list = KINDS[S.kind].start(S.v).filter(function (t) { return g.indexOf(t.replace('…', '')) < 0; });
    $('.inq__chips', gist).innerHTML = list.map(function (t) { return '<button type="button" class="inq__chip" data-start="' + esc(t) + '">' + t + '</button>'; }).join('')
      + ($('.inq__more', gist).hidden ? '<button type="button" class="inq__chip" data-link>' + ICON.link + 'Add a link</button>' : '');
  }
  function grow() { var t = $('#inq-gist'); $('.inq__area > div', gist).textContent = (t.value || t.placeholder) + '\u200b'; }
  // "I have" becomes "We have" once there is a company, and so on
  function agree() {
    KINDS[S.kind].says.forEach(function (s) {
      var p = $('.cl[data-id="' + s[0] + '"] .cl__pre', line), t = before(s);
      if (p.dataset.t === t) return;
      var a = p.dataset.t.split(' '), b = t.split(' '), n = $$('.tk', p); p.dataset.t = t;
      if (a.length !== b.length) p.innerHTML = words(t);
      else b.forEach(function (w, i) { if (w !== a[i]) { n[i].textContent = w; play(n[i], [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease' }); } });
    });
  }

  /* ---------- How much is left ---------- */
  // On a phone every blank is there from the start, and the button walks through them. S.step is the one being answered.
  var steps = function () { return el.classList.contains('is-steps') && S.step < ids().length && need().some(function (id) { return !ok(id); }); };
  function at(id) { var i = ids().indexOf(id); if (i >= 0 && i !== S.step) { S.step = i; progress(); } }
  function shine(n) {
    var a = 360 / n.length, lit = n.filter(ok).length;
    rays.style.background = 'conic-gradient(from ' + -a / 2 + 'deg, ' + n.map(function (id, i) { return 'var(--r' + i + ') ' + (i * a + 3) + 'deg ' + ((i + 1) * a - 3) + 'deg'; }).join(', ') + ', var(--r0) 360deg)';
    n.forEach(function (id, i) { rays.style.setProperty('--r' + i, ok(id) ? 'var(--q-' + F[id].c + ')' : 'color-mix(in srgb, var(--neutral-ink) 17%, transparent)'); });
    rays.style.setProperty('--turn', lit * a + (lit === n.length ? 180 : 0) + 'deg'); rays.classList.toggle('is-full', lit === n.length);
  }
  function progress() {
    var n = need(), left = n.filter(function (id) { return !ok(id); }), cur = steps() ? ids()[S.step] : null;
    shine(n); send.classList.toggle('is-ready', cur ? !!S.v[cur] && ok(cur) : !left.length);
    send.textContent = cur ? F[cur].opt && !S.v[cur] ? 'Skip' : 'Next' : 'Send';
    if (!statusB.dataset.hold) statusB.textContent = left.length ? left.length + (left.length === 1 ? ' blank' : ' blanks') + ' to go' : 'Ready to send';
    var html = typed() ? 'Saved<span class="at-wide"> on this device</span>. <button type="button" class="inq__link" data-over>Start over</button>' : '';
    if (statusS.innerHTML !== html) statusS.innerHTML = html;
    $('[data-mail]').href = mailHref();
  }
  function hold(t, stay) { statusB.textContent = t; statusB.dataset.hold = '1'; clearTimeout(hold.t); if (!stay) hold.t = setTimeout(function () { delete statusB.dataset.hold; if (S.kind) progress(); }, 3600); }
  function glow(id) { light.style.setProperty('--l', id && F[id] ? 'var(--q-' + F[id].c + ')' : S.kind ? 'var(--q-' + KINDS[S.kind].c + ')' : ''); }

  /* Keep what is being answered in view: above the keyboard, and above the choices */
  function keep(n) {
    if (!n || write.hidden) return;
    var s = stage.getBoundingClientRect(), r = n.getBoundingClientRect(), bottom = Math.min(s.bottom, openFor && phone() ? el.clientHeight - menu.offsetHeight - 8 : s.bottom) - 18, top = s.top + 12;
    var d = r.bottom > bottom ? r.bottom - bottom : r.top < top ? r.top - top : 0;
    if (Math.abs(d) > 2) stage.scrollBy({ top: d, behavior: reduce() ? 'auto' : 'smooth' });
  }

  /* ---------- From one blank to the next ---------- */
  var node = function (id) { return id === 'gist' ? $('#inq-gist') : F[id].of ? $('.pick[data-id="' + id + '"]', line) : $('#inq-' + id); };
  function go(id, keyboard) {
    if (!id) return;
    if (F[id] && F[id].of) { var p = node(id), a = document.activeElement; if (keyboard) p.focus({ preventScroll: true }); else if (a && a.tagName === 'INPUT') a.blur(); clearTimeout(go.t); go.t = setTimeout(function () { if (!el.hidden && !busy && S.kind && node(id) === p) openMenu(p, keyboard); }, reduce() ? 0 : 340); }
    else { node(id).focus({ preventScroll: true }); }
    setTimeout(function () { keep(node(id)); }, 60);
  }
  function next(id, keyboard) {
    var list = ids(), i = list.indexOf(id), to = null;
    if (list[i + 1] && !S.v[list[i + 1]]) to = list[i + 1];
    else to = need().filter(function (x) { return !ok(x); })[0] || null;
    if (to) go(to, keyboard);
    else if (keyboard) (S.v.gist ? send : node('gist')).focus({ preventScroll: true });
    else if (phone()) { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); progress(); send.focus({ preventScroll: true }); }   // the keyboard goes, and Send is ready
    else if (F[id].of) node(id).focus({ preventScroll: true });
    if (!to) setTimeout(function () { keep(gist); }, 60);
  }

  /* ---------- Choices ---------- */
  var openFor = null, held = false, pointer = false, tryT;
  function openMenu(p, keyboard) {
    if (openFor === p) return;
    if (openFor) closeMenu(true);
    var id = p.dataset.id, f = F[id]; openFor = p; hideTip(); at(id);
    menu.className = 'inq__menu q-' + f.c;
    menu.innerHTML = '<legend>' + f.ask + '</legend>' + f.of.map(function (o) {
      return '<label class="inq__opt"><input type="radio" name="pick" value="' + esc(o[0]) + '"' + (S.v[id] === o[0] ? ' checked' : '') + '>' + esc(o[0].charAt(0).toUpperCase() + o[0].slice(1)) + ICON.tick + '</label>'; }).join('') + (f.opt ? '<button type="button" class="inq__skip">Skip</button>' : '');
    p.setAttribute('aria-expanded', 'true'); glow(id);
    // while the choices are open the sentence holds still: trying one out never moves the line it is on
    if (!phone() && stage.scrollHeight <= stage.clientHeight + 1) { held = true; stage.style.paddingTop = write.offsetTop + 'px'; stage.style.alignContent = 'start'; }
    if (phone()) stage.style.paddingBottom = Math.max(20, menu.offsetHeight + 78 - $('.inq__foot').offsetHeight + 40) + 'px';
    put(); void menu.offsetWidth; menu.classList.add('is-open'); el.classList.add('is-choosing'); keep(p);
    setTimeout(function () { if (openFor === p) put(); }, 360);
    if (keyboard) { var r = $('input:checked', menu) || $('input', menu); r.focus({ preventScroll: true }); }
  }
  function put() {
    if (!openFor || phone()) return;
    var a = openFor.firstElementChild.getBoundingClientRect(), h = el.getBoundingClientRect(), w = menu.offsetWidth, m = menu.offsetHeight, W = h.width, H = h.height, pad = 16;
    var x = Math.max(pad, Math.min(a.left - 14, W - w - pad)), y = a.bottom + 10, up = false;
    if (y + m > H - 12) { if (a.top - 10 - m >= 12) { y = a.top - 10 - m; up = true; } else { y = Math.max(12, H - m - 12); x = a.right + 14 + w < W - pad ? a.right + 14 : a.left - 14 - w > pad ? a.left - 14 - w : x; } }
    menu.style.setProperty('--mx', x + 'px'); menu.style.setProperty('--my', y + 'px');
    menu.style.setProperty('--ox', Math.max(20, Math.min(w - 20, a.left - x + 30)) + 'px'); menu.style.setProperty('--oy', up ? '100%' : '0'); menu.style.setProperty('--from', up ? '8px' : '-8px');
  }
  function closeMenu(quiet, back) {
    if (!openFor) return;
    var p = openFor, id = p.dataset.id; openFor = null; clearTimeout(tryT);
    menu.classList.remove('is-open'); el.classList.remove('is-choosing'); p.setAttribute('aria-expanded', 'false');
    reflow(function () { if (p.classList.contains('is-trying')) setPick(p, S.v[id]); if (held) { held = false; stage.style.paddingTop = stage.style.alignContent = ''; } stage.style.paddingBottom = ''; }, { flip: false });
    if (back) p.focus({ preventScroll: true });
    if (!quiet) glow(null);
  }
  function choose(id, value) {
    var p = node(id), same = p.dataset.shown === value && !p.classList.contains('is-trying');
    S.v[id] = value; p.dataset.shown = value;
    if (same) setPick(p, value); else reflow(function () { setPick(p, value); }, { flip: true });
    save(); progress(); say(F[id].label + ': ' + value);
  }
  function pickNow(id, value, keyboard) {
    var was = S.v[id], p = node(id), trying = p.classList.contains('is-trying') && p.dataset.shown === value;
    S.v[id] = value; p.dataset.shown = value; clearTimeout(tryT);
    if (trying) { p.classList.remove('is-trying'); setPickLabel(p, value); }
    else if (was !== value || p.classList.contains('is-trying')) reflow(function () { setPick(p, value); }, { flip: true });
    save(); progress(); say(F[id].label + ': ' + value);
    closeMenu(true, keyboard); next(id, keyboard);
  }
  function setPickLabel(p, value) { p.classList.add('has-value'); p.setAttribute('aria-label', F[p.dataset.id].label + ': ' + value); }
  menu.addEventListener('pointerdown', function () { pointer = true; });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('.inq__skip') && openFor) { pointer = false; var sid = openFor.dataset.id, keys = e.detail === 0; reflow(function () { S.v[sid] = ''; setPick(node(sid), ''); node(sid).dataset.shown = ''; }, { flip: true }); save(); progress(); closeMenu(true, keys); next(sid, keys); return; }
    var i = e.target.closest('input'); if (!i || !openFor) return;
    var id = openFor.dataset.id;
    if (pointer) { pointer = false; pickNow(id, i.value, false); }
    else if (e.detail === 0 && document.activeElement === i) choose(id, i.value);        // arrow keys: the sentence follows, the choices stay open
    else pickNow(id, i.value, false);
  });
  menu.addEventListener('keydown', function (e) {
    if (!openFor) return;
    var id = openFor.dataset.id, i = e.target.closest('input');
    if ((e.key === 'Enter' || e.key === ' ') && i) { e.preventDefault(); if (i) { i.checked = true; pickNow(id, i.value, true); } }
    else if (e.key === 'Tab') { e.preventDefault(); var p = openFor; closeMenu(true, true); step(p, e.shiftKey ? -1 : 1); }
  });
  function step(from, d) {
    var all = $$('input, textarea, button, a[href], [tabindex="0"]').filter(function (n) { return n.offsetWidth && !menu.contains(n) && getComputedStyle(n).visibility !== 'hidden'; }), i = all.indexOf(from);
    (all[i + d] || from).focus();
  }
  menu.addEventListener('pointerover', function (e) {
    var o = e.target.closest('.inq__opt'); if (!o || e.pointerType !== 'mouse' || !openFor || reduce()) return;
    clearTimeout(tryT); var p = openFor, value = $('input', o).value;
    tryT = setTimeout(function () { if (openFor === p) trial(p, value); }, 70);
  });
  menu.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse' || !openFor) return; clearTimeout(tryT); var p = openFor; tryT = setTimeout(function () { if (openFor === p) trial(p, S.v[p.dataset.id]); }, 160); });
  function trial(p, value) {
    if (p.dataset.shown === (value || '') && p.childElementCount) return;
    p.dataset.shown = value || '';
    reflow(function () { setPick(p, value, value && value !== S.v[p.dataset.id]); if (!value) setPick(p, ''); }, { flip: true });
  }

  /* ---------- A word of help beside the blank ---------- */
  function showTip(n, html, ms) {
    var b = (n.closest('.tk--blank') || n.querySelector('.tk') || n), w = n.closest('.blank') || b; tip.innerHTML = html;
    var a = w.getBoundingClientRect(), W = innerWidth, x = Math.max(16, Math.min(a.left, W - tip.offsetWidth - 16)), y = a.bottom + 10;
    if (y + tip.offsetHeight > innerHeight - 90) y = a.top - tip.offsetHeight - 8;
    tip.style.setProperty('--mx', x + 'px'); tip.style.setProperty('--my', y + 'px'); tip.classList.add('is-on');
    clearTimeout(showTip.t); showTip.t = setTimeout(hideTip, ms || 4200);
  }
  function hideTip() { tip.classList.remove('is-on'); }
  function nudge(id) {
    var n = node(id), b = n.closest('.tk--blank') || n, msg = id === 'email' && S.v.email ? 'That email looks unfinished. Try name@company.com.' : F[id].need;
    at(id);
    b.classList.add('is-wrong'); if (n.tagName === 'INPUT') n.setAttribute('aria-invalid', 'true');
    play(b, [0, -7, 6, -4, 2, 0].map(function (x) { return { transform: 'translateX(' + x + 'px)' }; }), { duration: 460, easing: 'ease-out' });
    n.focus({ preventScroll: true }); keep(b); say(msg);
    setTimeout(function () { showTip(n, esc(msg)); }, 240);
  }
  function calm(n) { var b = n.closest('.is-wrong'); if (b) b.classList.remove('is-wrong'); n.removeAttribute('aria-invalid'); }
  var SLIP = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'iclod.com': 'icloud.com', 'icloud.con': 'icloud.com' };
  function slip() {
    var v = S.v.email || '', at = v.lastIndexOf('@'), good = SLIP[v.slice(at + 1).toLowerCase()];
    if (at > 0 && good) { var fix = v.slice(0, at + 1) + good; showTip(node('email'), 'Did you mean <button type="button" data-fix="' + esc(fix) + '">' + esc(fix) + '</button>?', 9000); say('Did you mean ' + fix + '?'); return true; }
  }

  /* ---------- Events ---------- */
  var last = '';
  form.addEventListener('input', function (e) {
    delete statusB.dataset.hold;
    var n = e.target;
    if (n.name === 'kind') { begin(n.value, true); return; }
    if (n.id === 'inq-gist') { S.v.gist = n.value; reflow(grow, { typing: true }); chips(); save(); progress(); keep(n.closest('.inq__area')); return; }
    if (n.id === 'inq-link') { S.v.link = n.value.trim(); save(); progress(); return; }
    if (!F[n.name]) return;
    calm(n); if (tip.classList.contains('is-on')) hideTip();
    reflow(function () { S.v[n.name] = n.value.trim(); size(n); agree(); }, { typing: true });
    if (n.name === 'company' && !!S.v.company !== last) { last = !!S.v.company; chips(); }
    save(); progress();
  });
  form.addEventListener('change', function (e) { if (e.target.name === 'email') slip(); if (e.target.id === 'inq-link' && S.v.link && !LINK.test(S.v.link)) showTip(e.target, 'Use a link like company.com, or leave this blank.'); });
  form.addEventListener('focusin', function (e) {
    var n = e.target, id = n.name || (n.classList.contains('pick') && n.dataset.id);
    if (F[id]) { at(id); glow(id); if (openFor && n !== openFor) closeMenu(true); fetchSilk(); setTimeout(function () { keep(n); }, 80); }
    else if (n.id === 'inq-gist') { glow(null); if (openFor) closeMenu(true); fetchSilk(); setTimeout(function () { keep(gist); }, 80); }
  });
  form.addEventListener('keydown', function (e) {
    var n = e.target;
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); return; }
    if (n.classList.contains('pick') && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) { e.preventDefault(); openMenu(n, true); return; }
    if (e.key === 'Enter' && n.tagName === 'INPUT' && F[n.name]) { e.preventDefault(); if (n.name === 'email' && slip()) return; forward(n.name); }
    else if (e.key === 'Enter' && n.id === 'inq-link') e.preventDefault();
  });
  function forward(id) { if (!F[id].opt && !ok(id)) { if (F[id].of) openMenu(node(id)); else nudge(id); return; } next(id, !phone()); }
  form.addEventListener('submit', function (e) { e.preventDefault(); if (steps()) forward(ids()[S.step]); else submit(); });
  // Next keeps the keyboard up on phones: the button never takes focus from the field
  send.addEventListener('pointerdown', function (e) { if (steps()) e.preventDefault(); });
  el.addEventListener('pointerdown', function (e) { if (openFor && !menu.contains(e.target) && !(e.target.closest && e.target.closest('.pick') === openFor)) closeMenu(true); });
  el.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('.pick'))) { if (openFor === b) closeMenu(true); else { clearTimeout(go.t); openMenu(b); } }
    else if ((b = t.closest('.inq-card'))) deal(b);
    else if (t.closest('.inq__x')) close();
    else if (t.closest('.inq__un')) { e.preventDefault(); reflow(function () { $('.cl--from', line).remove(); S.from = null; }); save(); progress(); }
    else if (t.closest('[data-over]')) { forget(); hold(''); delete statusB.dataset.hold; ask(true); }
    else if ((b = t.closest('[data-start]'))) {
      var a = $('#inq-gist'), s = b.dataset.start.replace('…', ' ').replace(/ $/, ' '), v = a.value.replace(/\s+$/, '');
      a.value = v ? v + (/[.?!]$/.test(v) ? ' ' : '. ') + s : s; a.focus({ preventScroll: true }); a.setSelectionRange(a.value.length, a.value.length); a.dispatchEvent(new Event('input', { bubbles: true }));
    }
    else if (t.closest('[data-link]')) { reflow(function () { $('.inq__more', gist).hidden = false; }); chips(); $('#inq-link').focus({ preventScroll: true }); setTimeout(function () { keep(gist); }, 80); }
    else if ((b = t.closest('[data-fix]'))) { var m = node('email'); m.value = b.dataset.fix; m.dispatchEvent(new Event('input', { bubbles: true })); hideTip(); m.focus(); }
    else if ((b = t.closest('.inq-next')) && !PAGE && !b.target && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button)) { e.preventDefault(); pushed = false; location.replace(b.href); }   // in place of the entry the sheet added, so Back returns to this page
    else if ((b = t.closest('[data-copy]'))) copy(b);
  });
  document.addEventListener('keydown', function (e) {
    if (el.hidden) return;
    if (e.key === 'Escape') { if (nav && nav.querySelector('.viewall.is-open')) return; e.preventDefault(); if (openFor) closeMenu(true, true); else close(); return; }
    if (e.key !== 'Tab') return;
    var q = 'input, textarea, button, a[href], [tabindex="0"]', f = (nav ? $$(q, nav) : []).concat($$(q)).filter(function (n) { return n.offsetWidth && !n.disabled && getComputedStyle(n).visibility !== 'hidden'; }), a = document.activeElement;
    if (!f.length) return;
    var out = !el.contains(a) && !(nav && nav.contains(a));
    if (e.shiftKey && (a === f[0] || out)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (a === f[f.length - 1] || out)) { e.preventDefault(); f[0].focus(); }
  });
  var tall = { w: 0, h: 0 };
  function relayout() {
    if (el.hidden) return;
    var vv = window.visualViewport; if (vv && phone()) { el.style.setProperty('--vvh', vv.height + 'px'); el.style.setProperty('--vvt', vv.offsetTop + 'px'); } else { el.style.removeProperty('--vvh'); el.style.removeProperty('--vvt'); }
    if (tall.w !== innerWidth) tall = { w: innerWidth, h: 0 }; tall.h = Math.max(tall.h, innerHeight);
    root.classList.toggle('has-keys', !!vv && phone() && vv.scale < 1.05 && vv.height < tall.h - 160);   // the on-screen keyboard is up: it has the bar's place
    if (!phone() && el.classList.contains('is-steps')) { el.classList.remove('is-steps'); progress(); }
    if (!write.hidden) { $$('.blank input', line).forEach(size); grow(); }
    if (held) { closeMenu(true); } else put();
    hideTip(); var a = document.activeElement; if (write.contains(a)) keep(a);
  }
  addEventListener('resize', relayout);
  if (window.visualViewport) visualViewport.addEventListener('resize', relayout);
  function edges() {
    var over = stage.scrollHeight - stage.clientHeight; stage.classList.toggle('is-long', over > 1);
    stage.style.setProperty('--above', Math.min(28, stage.scrollTop) + 'px'); stage.style.setProperty('--below', Math.min(28, Math.max(0, over - stage.scrollTop)) + 'px');
  }
  if (window.ResizeObserver) { var ro = new ResizeObserver(edges); [stage, first, write, sent].forEach(function (n) { ro.observe(n); }); }
  stage.addEventListener('scroll', function () { hideTip(); edges(); if (!phone()) put(); }, { passive: true });

  /* ---------- Opening and closing: the sheet grows out of whatever was pressed ---------- */
  var source = null, came = null, pushed = false;
  var tint = function (n) { var c = getComputedStyle(n).backgroundColor; veil.style.setProperty('--from', c); };
  var FULL = 'inset(-40px -40px -40px -40px round 40px)', hole = function (r) { return 'inset(' + Math.max(0, r.top) + 'px ' + Math.max(0, innerWidth - r.right) + 'px ' + Math.max(0, innerHeight - r.bottom) + 'px ' + Math.max(0, r.left) + 'px round ' + Math.min(32, r.height / 2) + 'px)'; };
  var leaving = false;
  // a page someone was just on their way to: the inquiry was asked for later, so it wins
  var off = 0;
  addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && a.target !== '_blank') off = Date.now(); });
  function open(o) {
    o = o || {};
    if (!el.hidden) return;
    leaving = false;
    if (Date.now() - off < 1500) window.stop();
    var d = load(); if (d) { S.kind = d.kind; S.from = d.from; S.v = d.v; }
    source = o.source || null; came = document.activeElement; if (PAGE) $('.inq__x').setAttribute('aria-label', 'Back to the site');
    if (o.kind) S.kind = o.kind; if (o.from) S.from = o.from; if (o.help) S.v.help = o.help;
    var bar = innerWidth - root.clientWidth; root.style.overflow = 'hidden'; if (bar > 0) document.body.style.paddingRight = bar + 'px';
    el.classList.remove('is-sent', 'is-sending', 'is-writing'); sent.hidden = true; el.hidden = false; relayout();
    Array.prototype.forEach.call(document.body.children, function (n) { if (n !== el && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(n.tagName) && !n.hasAttribute('data-over-inquiry')) { n.dataset.wasInert = n.inert ? '1' : ''; n.inert = true; n.classList.add('is-behind'); } });
    root.classList.add('has-inquiry'); lead(true); var opening;
    if (source) tint(source);
    if (source && !reduce()) {   // the bar's own glass grows out of what was pressed, over the blurred page, and the sheet comes up inside it as it goes
      veil.hidden = false; veil.getAnimations().forEach(function (x) { x.cancel(); });
      var way = [{ clipPath: hole(source.getBoundingClientRect()) }, { clipPath: FULL }];
      play(veil, way, { duration: 760, easing: GROW, fill: 'forwards' });
      play(el, way, { duration: 760, easing: GROW });
      opening = play(el, [{ opacity: 0 }, { opacity: 0, offset: .12 }, { opacity: 1, offset: .74 }, { opacity: 1 }], { duration: 760, easing: 'linear' });
      opening.finished.then(function () { if (!leaving) veil.hidden = true; }, function () {});
    }
    else opening = PAGE ? { finished: Promise.resolve() } : play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease' });
    opening.finished.then(function () { if (!el.hidden && !leaving) root.classList.add('is-covered'); }, function () {});
    var back = d && Object.keys(d.v).some(function (k) { return d.v[k]; });
    if (S.kind && (o.kind || back)) { begin(S.kind); if (back) { hold('Welcome back' + (S.v.name ? ', ' + S.v.name.split(' ')[0] : '')); say('Picked up where you left off.'); } } else { S.kind = null; ask(); }
    if (!PAGE) try { history.pushState({ inquiry: 1 }, ''); pushed = true; } catch (e) { pushed = false; }
  }
  function leave() {   // back to the page of this site they came from, or on to Home
    closeMenu(true); hideTip(); busy = true; if (el.classList.contains('is-sent')) forget();
    if (history.length > 1 && document.referrer.indexOf(location.origin + '/') === 0) history.back(); else location.href = './';
  }
  function close(quiet, popped) {
    if (el.hidden || busy) return;
    if (PAGE) { leave(); return; }
    leaving = true; root.classList.remove('is-covered');
    closeMenu(true); hideTip(); clearTimeout(go.t); busy = true;
    if (pushed && !popped) { pushed = false; try { history.back(); } catch (e) {} } pushed = false;
    var r = source && source.isConnected && source.getBoundingClientRect(), seen = r && r.width && r.bottom > 0 && r.top < innerHeight && !quiet, a;
    Array.prototype.forEach.call(document.body.children, function (n) { if (n.dataset && n.dataset.wasInert === '') { n.inert = false; } if (n.dataset) delete n.dataset.wasInert; });
    lead(false); root.classList.remove('has-keys');
    el.getAnimations().forEach(function (x) { x.cancel(); });
    if (seen && !reduce()) {
      tint(source); veil.hidden = false; veil.getAnimations().forEach(function (x) { x.cancel(); });
      play(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease', fill: 'forwards' });
      play(el, [{ clipPath: FULL }, { clipPath: hole(r) }], { duration: 600, easing: INOUT, fill: 'forwards' });
      play(veil, [{ opacity: 1 }, { opacity: 1, offset: .78 }, { opacity: 0 }], { duration: 600, easing: 'linear', fill: 'forwards' });
      a = play(veil, [{ clipPath: FULL }, { clipPath: hole(r) }], { duration: 600, easing: INOUT, fill: 'forwards' });
    }
    else a = play(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease', fill: 'forwards' });
    a.finished.catch(function () {}).then(function () {
      root.classList.remove('has-inquiry'); $$('.is-behind', document).forEach(function (n) { n.classList.remove('is-behind'); });
      el.hidden = true; veil.hidden = true; busy = false; el.getAnimations().concat(veil.getAnimations()).forEach(function (x) { x.cancel(); }); root.style.overflow = ''; document.body.style.paddingRight = ''; a.cancel(); stopSilk();
      if (el.classList.contains('is-sent')) forget();
      if (!quiet && came && came.focus) came.focus({ preventScroll: true });
    });
  }
  addEventListener('popstate', function () { if (pushed) { pushed = false; if (busy) { busy = false; } close(false, true); } });

  addEventListener('pageshow', function (e) { if (e.persisted && !el.hidden) { busy = false; if (!PAGE) close(true, true); } });   // Back, to a page that was left with the sheet open

  // First: what brings you here? The cards are dealt out, as on Home.
  function ask(again) {
    closeMenu(true); el.classList.remove('is-writing', 'is-steps'); write.hidden = true; sent.hidden = true; first.hidden = false; glow(null); light.style.removeProperty('--l');
    $('[data-mail]').href = MAILTO; stage.scrollTop = 0;
    $$('.inq-card', first).forEach(function (c, i) {
      c.style.visibility = ''; c.getAnimations().forEach(function (a) { a.cancel(); });
      play(c, [{ opacity: 0, transform: 'translateY(' + (phone() ? 60 : 120) + 'px) rotate(' + (i - 1) * 7 + 'deg)' }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], { duration: 950, delay: (again ? 0 : 220) + i * 80, easing: EASE, fill: 'backwards' });
    });
    play($('.inq__hi'), [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: again ? 0 : 160, easing: EASE, fill: 'backwards' });
    $('.inq__hi').focus({ preventScroll: true });
  }
  // The chosen card turns over and lands on its own name at the top; the rest are put away.
  function deal(c) {
    if (busy) return;
    var kind = c.dataset.kind;
    if (!el.contains(c)) { open({ kind: kind, source: c }); return; }
    if (reduce()) { begin(kind); return; }
    busy = true;
    var r = c.getBoundingClientRect(), g = c.cloneNode(true), h = el.getBoundingClientRect(), to;
    g.removeAttribute('data-kind'); g.setAttribute('aria-hidden', 'true'); g.tabIndex = -1;
    g.style.cssText = 'position:absolute;z-index:6;margin:0;pointer-events:none;transition:none;transform:none;width:' + r.width + 'px;height:' + r.height + 'px;left:' + (r.left - h.left) + 'px;top:' + (r.top - h.top) + 'px';
    el.appendChild(g); c.style.visibility = 'hidden';
    var outs = $$('.inq-card', first).filter(function (x) { return x !== c; }).map(function (x) { return play(x, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(70px) rotate(' + (x.getBoundingClientRect().left < r.left ? -7 : 7) + 'deg)' }], { duration: 380, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }); });
    outs.push(play($('.inq__hi'), [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-16px)' }], { duration: 300, easing: 'ease', fill: 'forwards' }));
    setTimeout(function () {
      begin(kind, false, true); outs.forEach(function (a) { a.cancel(); });
      to = $('input[value="' + kind + '"] + span').getBoundingClientRect();
      var s = Math.max(.12, to.height / r.height), dx = to.left + to.width / 2 - (r.left + r.width / 2), dy = to.top + to.height / 2 - (r.top + r.height / 2), back = $('.inq-card__back', g);
      g.style.transformOrigin = '50% 50%';
      play(back, [{ opacity: 0 }, { opacity: 0, offset: .32 }, { opacity: 1, offset: .321 }, { opacity: 1 }], { duration: 720, fill: 'forwards' });
      play(g, [
        { transform: 'perspective(1200px) translate(0,0) rotateY(0) scale(1)', opacity: 1, easing: 'cubic-bezier(.5,0,.8,.4)' },
        { transform: 'perspective(1200px) translate(' + dx * .3 + 'px,' + dy * .3 + 'px) rotateY(90deg) scale(.82)', opacity: 1, offset: .32, easing: 'linear' },
        { transform: 'perspective(1200px) translate(' + dx * .301 + 'px,' + dy * .301 + 'px) rotateY(-90deg) scale(.82)', opacity: 1, offset: .321, easing: 'cubic-bezier(.2,.6,.3,1)' },
        { transform: 'perspective(1200px) translate(' + dx * .96 + 'px,' + dy * .96 + 'px) rotateY(0) scale(' + s * 1.2 + ')', opacity: 1, offset: .82 },
        { transform: 'perspective(1200px) translate(' + dx + 'px,' + dy + 'px) rotateY(0) scale(' + s * .7 + ')', opacity: 0 }
      ], { duration: 720, fill: 'forwards' }).finished.then(function () { g.remove(); c.style.visibility = ''; });
      setTimeout(function () { busy = false; start(); }, 520);
    }, 260);
  }
  function start() {   // the first blank is ready to type in
    if (el.hidden || write.hidden) return;
    var id = el.classList.contains('is-steps') ? ids()[Math.min(S.step, ids().length - 1)] : ids().filter(function (x) { return !ok(x) && !F[x].opt; })[0];
    if (id && !F[id].of) node(id).focus({ preventScroll: true }); else if (id) go(id); else send.focus({ preventScroll: true });
  }
  function begin(kind, swap, wait) {
    closeMenu(true); hideTip(); S.kind = kind; last = !!S.v.company;
    first.hidden = true; sent.hidden = true; write.hidden = false; el.classList.add('is-writing'); el.classList.toggle('is-steps', phone());
    var list = ids(), i = 0; while (i < list.length && (S.v[list[i]] || (F[list[i]].opt && list.slice(i + 1).some(function (x) { return S.v[x]; })))) i++;
    S.step = i;
    $('input[value="' + kind + '"]').checked = true;
    render(); progress(); glow(null); stage.scrollTop = 0; save();
    $$('[data-f]', write).filter(function (n) { return n.offsetWidth; }).forEach(function (n, x) { enter(n, swap ? x * .5 : x + (wait ? 6 : 8)); });
    if (!swap && !wait) { if (reduce()) start(); else setTimeout(start, 700); }
  }

  /* ---------- Sending: the message becomes a letter, folds, and goes ---------- */
  function post(m) {
    if (/[?&]pretend\b/.test(location.search) && /^(localhost|127\.)/.test(location.hostname)) return wait(900);   // on this computer only: ?pretend plays it all without sending
    var stop = window.AbortController ? new AbortController() : null, late = setTimeout(function () { if (stop) stop.abort(); }, 20000);
    return fetch('https://formsubmit.co/ajax/' + TO, {
      method: 'POST', signal: stop ? stop.signal : undefined,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: m.subject, _template: 'basic', _captcha: 'false', name: m.name, email: m.email, message: m.body + '\n\nSent from ' + location.host + location.pathname,
        // The confirmation the sender gets back
        _autoresponse: 'Hi ' + m.name.split(' ')[0] + ',\n\nThanks for reaching out. Your message came through and I’ll reply within 2 business days.' + (AWAY ? ' A heads-up: I’m unavailable for new work right now.' : '') + '\n\nWes\nwesleyhaines.com' })
    }).then(function (r) { clearTimeout(late); return r.json().then(function (d) { if (!r.ok || String(d.success) === 'false') throw new Error(d.message || r.status); }); });
  }
  function submit() {
    if (busy || $('input[name="_honey"]').value) return;   // bots fill the hidden field; people never see it
    var miss = need().filter(function (id) { return !ok(id); })[0];
    if (miss) { nudge(miss); return; }
    if (S.v.link && !LINK.test(S.v.link)) { $('#inq-link').focus(); showTip($('#inq-link'), 'Use a link like company.com, or leave this blank.'); return; }
    closeMenu(true); hideTip(); busy = true; send.disabled = true; say('Sending your message.'); delete statusB.dataset.hold; progress();
    var m = email(), sending = post(m), silkReady = fetchSilk();
    var folded = letter();
    Promise.all([sending, folded, silkReady]).then(function (r) { done(m, r[1], r[2]); }, function () {
      folded.then(function () {
        var l = $('.inq-letter'), back = function () { if (l) l.remove(); write.getAnimations().forEach(function (a) { a.cancel(); }); el.classList.remove('is-sending'); busy = false; send.disabled = false; send.focus({ preventScroll: true }); if (!reduce()) play(write, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' }); };
        if (l) play(l, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease', fill: 'forwards' }).finished.then(back); else back();
        hold('That didn’t send', true); say('That didn’t send. Your answers are still here. Try again, or write to me directly.');
      });
    });
  }
  function letter() {
    el.classList.add('is-sending');
    if (reduce()) return Promise.resolve(null);
    var h = el.getBoundingClientRect(), r = line.getBoundingClientRect(), fs = parseFloat(getComputedStyle(line).fontSize), W = h.width, H = h.height, P = Math.round(Math.max(28, r.width * .085)), area = $('.inq__area').getBoundingClientRect();   // every word starts exactly where it already is
    var body = '<p class="inq__line" style="--fs:' + fs + 'px">' + message().parts.map(function (p) { return p[1] ? esc(p[0]).replace(/^ ?/, function (s) { return s + '<span class="q-' + p[1] + '" style="color:var(--c)">'; }) + '</span>' : esc(p[0]); }).join('') + '</p>'
      + (S.v.gist && S.v.gist.trim() ? '<p class="inq-letter__gist" style="font-size:' + getComputedStyle($('.inq__area')).fontSize + ';margin-top:' + Math.round(area.top + parseFloat(getComputedStyle($('#inq-gist')).paddingTop) - r.bottom) + 'px">' + esc(S.v.gist.trim()) + '</p>' : '');
    var box = document.createElement('div'), w = r.width + P * 2;
    box.className = 'inq-letter'; box.setAttribute('aria-hidden', 'true'); box.style.width = w + 'px';
    var text = '<div class="inq-letter__text" style="width:' + w + 'px;padding:' + P + 'px">' + body + '</div>';
    box.innerHTML = text; el.appendChild(box);
    var mark = Math.round(P * 1.15), tall = Math.max(w * .94, box.firstChild.offsetHeight + mark + P * .2), third = Math.ceil(tall / 3); tall = third * 3;
    box.style.height = tall + 'px';
    text = text.replace(/<\/div>$/, '<span class="inq-letter__mark" style="left:' + P + 'px;top:' + (tall - P - mark) + 'px;width:' + mark + 'px;height:' + mark + 'px;' + esc(rays.getAttribute('style') || '') + '"></span></div>');   // signed with the rays their answers lit
    var end = Math.min(phone() ? W * .74 : 430, (H - 90) * w / tall), k = end / w;
    box.style.setProperty('--r', 14 / k + 'px'); box.style.setProperty('--s', 1 / k);
    box.innerHTML = '<div class="inq-letter__shade"></div>' + [1, 2, 0].map(function (i) {   // the middle stays; the foot folds up, then the head folds down over it
      return '<div class="inq-letter__fold inq-letter__fold--' + i + '" style="top:' + i * third + 'px;height:' + third + 'px"><div class="inq-letter__front"><div style="position:absolute;left:0;top:' + -i * third + 'px">' + text + '</div><i></i></div>'
        + (i === 1 ? '' : '<div class="inq-letter__back' + (i ? '' : ' inq-letter__back--seal') + '"></div>') + '</div>';
    }).join('');
    var from = 'translate(' + (r.left - h.left - P) + 'px,' + (r.top - h.top - P) + 'px) scale(1)', x = (W - end) / 2, y = (H - tall * k) / 2, rest = 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')';
    var f = function (i) { return $('.inq-letter__fold--' + i, box); };
    play(write, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease', fill: 'forwards' });
    play(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease', fill: 'backwards' });
    box.style.transform = rest;
    return play(box, [{ transform: from }, { transform: rest }], { duration: 980, easing: 'cubic-bezier(.6, 0, .2, 1)' }).finished.then(function () { return wait(140); }).then(function () {
      play($('i', f(0)), [{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease', fill: 'forwards' }); play($('i', f(1)), [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease', fill: 'forwards' });
      play($('.inq-letter__shade', box), [{ transform: 'translateY(0) scaleY(1)' }, { transform: 'translateY(-16.66%) scaleY(.667)' }], { duration: 560, easing: INOUT, fill: 'forwards' });
      return play(f(2), [{ transform: 'translateZ(0) rotateX(0deg)' }, { transform: 'translateZ(1px) rotateX(180deg)' }], { duration: 560, easing: INOUT, fill: 'forwards' }).finished;
    }).then(function () {
      play(box, [{ transform: rest }, { transform: 'translate(' + x + 'px,' + (y - 4) + 'px) scale(' + k + ')' }], { duration: 560, easing: EASE, fill: 'forwards' });
      play($('.inq-letter__shade', box), [{ transform: 'translateY(-16.66%) scaleY(.667)' }, { transform: 'translateY(0) scaleY(.333)' }], { duration: 600, easing: INOUT, fill: 'forwards' });
      return play(f(0), [{ transform: 'translateZ(0) rotateX(0deg)' }, { transform: 'translateZ(2px) rotateX(-180deg)' }], { duration: 600, easing: INOUT, fill: 'forwards' }).finished;
    }).then(function () { f(1).style.visibility = f(2).style.visibility = 'hidden'; return { box: box, x: x, y: y - 4, k: k, cx: w / 2, cy: tall / 2, third: third * k, W: W, H: H }; });
  }
  function fly(l) {
    var at = function (dx, dy, s, z) { return 'translate(' + (l.x + dx) + 'px,' + (l.y + dy) + 'px) scale(' + l.k + ') translate(' + l.cx + 'px,' + l.cy + 'px) rotate(' + z + 'deg) scale(' + s + ') translate(' + -l.cx + 'px,' + -l.cy + 'px)'; };
    return play(l.box, [
      { transform: at(0, 0, 1, 0), opacity: 1, easing: 'cubic-bezier(.4,0,.6,1)' },
      { transform: at(-6, 26, 1, -2.5), opacity: 1, offset: .3, easing: 'cubic-bezier(.6,0,.9,.5)' },
      { transform: at(l.W * .14, -l.H / 2 - l.third * 1.6, .78, 13), opacity: 1 }
    ], { duration: 860, fill: 'forwards' }).finished.then(function () { l.box.remove(); });
  }

  // The opening's silk, with the sunburst landing above the thanks (opening.js, fetched once someone starts writing)
  var silkP = null, scene = null;
  function fetchSilk() {
    if (!silkP) silkP = new Promise(function (y) {
      if (reduce() || !window.WebGL2RenderingContext) { y(null); return; }
      if (window.WHScene) { y(window.WHScene); return; }
      var s = document.createElement('script'); s.src = 'assets/js/opening.js'; s.onload = function () { y(window.WHScene || null); }; s.onerror = function () { y(null); }; document.head.appendChild(s);
    });
    return silkP;
  }
  function stopSilk() { if (scene) { scene.stop(); scene = null; } silk.classList.remove('is-on'); silk.textContent = ''; }
  function done(m, l, make) {
    thanks(m);
    write.getAnimations().forEach(function (a) { a.cancel(); }); write.hidden = true; el.classList.remove('is-writing'); light.style.setProperty('--l', '#A89EEB');
    var show = function () {
      el.classList.remove('is-sending'); el.classList.add('is-sent'); sent.hidden = false; stage.scrollTop = 0; send.disabled = false; forget();
      $$('.inq__sent > *:not(.inq__sun), .inq-nexts > li', stage).forEach(function (n, i) { play(n, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: (el.classList.contains('is-landing') ? 640 : 0) + i * 90, easing: EASE, fill: 'backwards' }); });
      $('h2', sent).focus({ preventScroll: true }); say('Sent. Thanks, ' + m.name + '.');
    };
    if (!l) { show(); busy = false; return; }
    if (make) { scene = make(silk, { local: true, cy: l.H * .46 }); if (scene) setTimeout(function () { silk.classList.add('is-on'); }, 260); }
    fly(l).then(function () {
      if (!scene) { show(); busy = false; return; }
      setTimeout(function () {
        if (!scene) return;
        el.classList.add('is-landing'); show(); var sun = $('.inq__sun', sent);
        scene.leave(function () { var a = silk.getBoundingClientRect(), r = sun.getBoundingClientRect(); return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, d: r.width }; }, function () { el.classList.remove('is-landing'); busy = false; setTimeout(stopSilk, 120); });
      }, 1250);
    });
  }
  var copied = '';
  function thanks(m) {
    var help = (F.help.of.filter(function (o) { return o[0] === S.v.help; })[0] || [])[1], see = (RELATED[help] || ['duolingo', 'spotify']).filter(function (s) { return s !== S.from; })[0], w = WORK[see], list = [];
    var item = function (c, art, t, s, go, round) { return '<li><a class="inq-next q-' + c + '" href="' + go + '"' + (go === BOOKING ? ' target="_blank" rel="noopener"' : '') + '><span class="inq-next__art' + (round ? ' inq-next__art--round' : '') + '">' + art + '</span><span><b>' + t + '</b><small>' + s + '</small></span></a></li>'; };
    if (BOOKING && S.kind !== 'hello') list.push(item('gold', ICON.call, 'Book a call', 'Skip ahead and pick a time', BOOKING));
    if (S.kind === 'role') list.push(item('green', '<img src="' + 'assets/img/portrait.webp' + '" alt="">', 'My CV', 'Where I’ve been and what I did', 'cv', true));
    list.push(item(w[1], '<img src="' + card(see) + '" alt="">', w[0], S.kind === 'project' && help !== 'A bit of everything' ? help + ' work to look at' : 'A project to look at', see));
    if (S.kind !== 'role') list.push(item('orange', '<img src="' + 'assets/img/wes-memoji-27422f.webp' + '" alt="">', 'About me', S.kind === 'project' ? 'Who you’d be working with' : 'The rest of the story', 'me', true));
    copied = m.text + (m.gist ? '\n\n' + m.gist : '');
    sent.innerHTML = '<span class="inq__sun" aria-hidden="true"></span><h2 tabindex="-1">Thanks, ' + esc(m.name.split(' ')[0]) + '</h2><p>It’s in my inbox. I’ll reply to <b>' + esc(m.email).replace('@', '<wbr>@') + '</b> within 2&nbsp;business days.</p>' + away('p') + '<p class="inq__copy"><button type="button" class="inq__link" data-copy>Copy your message</button></p><ul class="inq-nexts" role="list" data-n="' + list.length + '">' + list.join('') + '</ul>';
  }
  function copy(b) {
    var good = function () { b.textContent = 'Copied'; say('Copied.'); setTimeout(function () { b.textContent = 'Copy your message'; }, 2000); };
    var old = function () { var t = document.createElement('textarea'); t.value = copied; t.style.cssText = 'position:fixed;opacity:0'; el.appendChild(t); t.select(); try { document.execCommand('copy'); good(); } catch (e) {} t.remove(); b.focus(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copied).then(good, old); else old();
  }

  /* ---------- Ways in ---------- */
  var IN = '[data-inquiry]';
  Array.prototype.forEach.call(document.querySelectorAll(IN), function (n) { n.setAttribute('aria-haspopup', 'dialog'); if (n.tagName === 'A') n.setAttribute('role', 'button'); });   // plain links to /inquiry until this runs
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(IN); if (!b || el.contains(b) || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    var s = b.dataset.service, h = s in SERVICE ? F.help.of[SERVICE[s]][0] : null;
    open({ source: b, kind: b.dataset.inquiry || (h ? 'project' : null), from: b.dataset.from || null, help: h });
  }, true);
  document.addEventListener('keydown', function (e) { var b = e.key === ' ' && e.target.closest && e.target.closest('a[data-inquiry]'); if (b) { e.preventDefault(); b.click(); } });
  // The sheet's pictures load the moment someone looks about to open it
  var warm = function (e) { if (!(e.target.closest && e.target.closest(IN))) return; ['pointerover', 'focusin', 'touchstart'].forEach(function (t) { document.removeEventListener(t, warm, true); }); $$('img').forEach(function (i) { i.loading = 'eager'; }); };
  ['pointerover', 'focusin', 'touchstart'].forEach(function (t) { document.addEventListener(t, warm, { capture: true, passive: true }); });

  var d0 = load(); if (d0) { S.kind = d0.kind; S.from = d0.from; S.v = d0.v; } mark();
  if (PAGE) {
    var q = new URLSearchParams(location.search), from = q.get('from');
    $$('img').forEach(function (i) { i.loading = 'eager'; });
    open({ kind: ORDER.filter(function (k) { return q.has(k); })[0] || null, from: WORK[from] ? from : null });
  }
})();
