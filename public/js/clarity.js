// Microsoft Clarity loader, kept as an external file so the CSP needs no inline script.
// The project ID comes from the data-id attribute set in Base.astro (site.clarityId).
(function (c, l, a, r, i, t, y) {
  c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
  t = l.createElement(r);
  t.async = 1;
  t.src = 'https://www.clarity.ms/tag/' + i;
  y = l.getElementsByTagName(r)[0];
  y.parentNode.insertBefore(t, y);
})(window, document, 'clarity', 'script', document.currentScript && document.currentScript.dataset.id);
