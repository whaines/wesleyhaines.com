/* Each project opens on its best moments. The rest is one press away (?full), and a link straight to a part that is not shown opens all of it. */
(function () {
  var d = document.documentElement, more = document.querySelectorAll('[data-more]'), at = null;
  try { at = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
  if (at && at.closest('[data-more]')) d.classList.add('full');
  if (!d.classList.contains('full')) more.forEach(function (s) { s.remove(); });
})();
