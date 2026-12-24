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

  // 2. weapons filters. On a phone the list opens in parts, so the page does not become endless; without the script every card is there
  var grid = document.getElementById('wgrid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.children);
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.wfilter [data-f]'));
    var empty = document.querySelector('.wempty'), more = document.getElementById('wmore'), count = document.getElementById('wcount');
    var phone = window.matchMedia('(max-width: 639.98px)'), STEP = 12, limit = STEP, now = 'all';
    var fits = function (c, f) {
      var kind = f.split(':')[0], val = f.slice(kind.length + 1);
      return f === 'all' || (kind === 'side' && c.getAttribute('data-side') === val) || (kind === 'cls' && c.getAttribute('data-cls') === val);
    };
    var apply = function (say) {
      var match = cards.filter(function (c) { return fits(c, now); }), max = phone.matches ? limit : match.length, shown = Math.min(max, match.length);
      cards.forEach(function (c) { c.hidden = true; });
      match.slice(0, max).forEach(function (c) { c.hidden = false; });
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === now ? 'true' : 'false'); });
      if (empty) empty.hidden = match.length > 0;
      if (more) { more.hidden = shown >= match.length; more.textContent = 'עוד נשקים, ' + shown + ' מתוך ' + match.length; }
      if (say && count) count.textContent = 'מוצגים ' + shown + ' נשקים מתוך ' + match.length;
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
        now = b.getAttribute('aria-pressed') === 'true' && f !== 'all' ? 'all' : f; limit = STEP; apply(true);
        if (b.classList.contains('pz')) document.getElementById('guns').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    if (more) more.addEventListener('click', function () {
      var from = limit; limit += STEP * 2; apply(true);
      var next = cards.filter(function (c) { return fits(c, now); })[from]; if (next) { next.setAttribute('tabindex', '-1'); next.focus({ preventScroll: true }); }
    });
    var again = function () { apply(false); };
    if (phone.addEventListener) phone.addEventListener('change', again); else phone.addListener(again);
    apply(false);
  }
})();
