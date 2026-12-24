/* chapters 6-11 of "הדרך למעלה": which chapter is on the screen, how many police are on duty, the laundry */
(function () {
  'use strict';
  const root = document.getElementById('more'); if (!root) return;
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)];

  // which chapter is on the screen
  const segs = all('.g-segs a'), chs = all('.g-ch'), now = $('#now2'); let cur = -1, wait = 0;
  function where() {
    const y = innerHeight * 0.38; let n = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top <= y) n = i; });
    if (n === cur) return; cur = n; now.textContent = segs[n].textContent;
    segs.forEach((a, i) => { a.classList.toggle('g-on', i === n); if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; where(); }); }, { passive: true });
  addEventListener('resize', where); where();

  // how many police are on duty: what is open now
  const cops = $('#cops'), range = $('#cops-n'), W = cops.dataset.words.split('|'), rows = all('#cops li');
  function police() {
    const n = +range.value; $('#cops-v').textContent = n; range.style.setProperty('--p', 100 * n / range.max + '%');
    rows.forEach((li) => { const s = n >= +li.dataset.c ? 0 : li.dataset.g ? 1 : 2; li.classList.remove('g-open', 'g-npc', 'g-shut'); li.classList.add(['g-open', 'g-npc', 'g-shut'][s]); li.querySelector('em').textContent = W[s]; });
  }
  range.addEventListener('input', police); police();

  // the laundry at home: the time grows with the money, like in the server
  const calc = $('#calc'), D = calc.dataset, sum = $('#calc-n'), num = (v) => Math.round(v).toLocaleString('en-US');
  const time = (full) => { const m = Math.max(1, Math.round(full * sum.value / D.max)), h = Math.floor(m / 60), r = m % 60, hs = h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : h + ' שעות', rs = r === 1 ? 'דקה' : r + ' דקות'; return !h ? rs : !r ? hs : hs + (r === 1 ? ' ודקה' : ' ו-' + rs); };
  function wash() { sum.style.setProperty('--p', 100 * (sum.value - sum.min) / (sum.max - sum.min) + '%'); $('#calc-v').textContent = num(+sum.value); $('#calc-o').textContent = num(sum.value * (100 - D.cut) / 100); $('#calc-w').textContent = time(+D.wash); $('#calc-d').textContent = time(+D.dry); }
  sum.addEventListener('input', wash); wash();
})();
