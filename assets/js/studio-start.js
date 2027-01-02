/* The live cover is asked for only once the page has arrived and is at rest, so it never holds anything up. */
(function () {
  if (!document.querySelector('.cover [data-studio]') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var go = function () {
    setTimeout(function () {
      (window.requestIdleCallback || setTimeout)(function () { var s = document.createElement('script'); s.src = 'assets/js/studio.js'; s.async = true; document.head.appendChild(s); }, { timeout: 1200 });
    }, 1500);
  };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
