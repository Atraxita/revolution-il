/* Revolution IL */
(function () {
  'use strict';
  // 1. chapter strip
  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var current = null;
    var light = function (id) {
      if (id === current || !byId[id]) return;
      current = id;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      var a = byId[id]; a.setAttribute('aria-current', 'true');
      var l = a.offsetLeft, r = l + a.offsetWidth, sl = toc.scrollLeft, w = toc.clientWidth;
      if (l < sl + 16 || r > sl + w - 16) toc.scrollTo({ left: l - (w - a.offsetWidth) / 2, behavior: 'smooth' });
    };
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target.id] = e.isIntersecting ? e.boundingClientRect.top : null; });
      var best = null, bestTop = Infinity;
      Object.keys(seen).forEach(function (id) { var t = seen[id]; if (t !== null && t < bestTop) { bestTop = t; best = id; } });
      if (best) light(best);
    }, { rootMargin: '-25% 0px -55% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  // 2. weapons filters
  var grid = document.getElementById('wgrid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.children);
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.wfilter [data-f]'));
    var empty = document.querySelector('.wempty');
    var apply = function (f) {
      var kind = f.split(':')[0], val = f.slice(kind.length + 1), shown = 0;
      cards.forEach(function (c) {
        var ok = f === 'all' || (kind === 'side' && c.getAttribute('data-side') === val) || (kind === 'cls' && c.getAttribute('data-cls') === val);
        c.hidden = !ok; if (ok) shown++;
      });
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === f ? 'true' : 'false'); });
      if (empty) empty.hidden = shown > 0;
      // no card alone in the last row: one column more when the count leaves a single card
      grid.style.removeProperty('--wc');
      var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      if (cols > 2 && shown > cols && shown % cols === 1) {
        if (shown % (cols + 1) !== 1) grid.style.setProperty('--wc', String(cols + 1));
        else if (shown % (cols - 1) !== 1) grid.style.setProperty('--wc', String(cols - 1));
      }
    };
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        apply(b.getAttribute('aria-pressed') === 'true' && f !== 'all' ? 'all' : f);
        if (b.classList.contains('pz')) document.getElementById('guns').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }
})();
