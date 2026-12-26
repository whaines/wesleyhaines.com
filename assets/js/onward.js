/* wesleyhaines.com: from one case study to the next. The cover shown at the end of the page grows into the next page's own: its color, its picture
   and its name are carried over. study.js notes which one was pressed. Loaded in the head, before anything is drawn. */
(function () {
  var root = document.documentElement;
  var here = location.pathname.replace(/\/$/, '').replace(/\.html$/, '').split('/').pop();
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('pageswap', function (e) {
    if (!e.viewTransition || !window.onward || calm) return;
    window.onward.classList.add('vt-from'); root.classList.add('cs-vt');
  });
  addEventListener('pagereveal', function (e) {
    var to = '', cover = document.querySelector('.cover');
    try { to = sessionStorage.getItem('studyTo'); sessionStorage.removeItem('studyTo'); } catch (x) {}
    if (e.viewTransition && root.classList.contains('vt-pair')) e.viewTransition.finished.then(landed, landed);   // opened from a card: its picture is in place already
    if (!e.viewTransition || calm || !to || to !== here) return;
    if (!cover) return;
    cover.classList.add('vt-to'); root.classList.add('cs-in', 'cs-vt');
    var done = function () { cover.classList.remove('vt-to'); root.classList.remove('cs-vt'); };
    e.viewTransition.finished.then(done, done);
  });
  function landed() { root.classList.add('went-in', 'landed'); }
  addEventListener('pageshow', function () {   // back again: clear the marks
    document.querySelectorAll('.vt-from').forEach(function (n) { n.classList.remove('vt-from'); });
    root.classList.remove('cs-vt'); window.onward = null;
  });
})();
