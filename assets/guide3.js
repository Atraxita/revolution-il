/* chapters 12-13 of "הדרך למעלה": growing at home, the next party, the five kinds of guns */
(function () {
  'use strict';
  const root = document.getElementById('more'); if (!root) return;
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)];

  // growing at home: the same sums as the server
  const box = $('#grow'), D = box.dataset, f = $('#gr-f'), l = $('#gr-l'), d = $('#gr-d'), q = D.q.split(',').map(Number), bags = D.bags.split(',').map(Number);
  const time = (v) => { const m = Math.round(v), h = Math.floor(m / 60), r = m % 60, hs = h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : h + ' שעות', rs = r === 1 ? 'דקה' : r + ' דקות'; return !h ? rs : !r ? hs : hs + (r === 1 ? ' ודקה' : ' ו-' + rs); };
  function grow() {
    const wet = D.min / ((f.checked ? +D.fert : 1) * (l.checked ? +D.lamp : 1)), dry = d.checked ? +D.dry : 0;
    const v = Math.max(0, Math.min(100, q[0] + (f.checked ? q[1] : 0) + (l.checked ? q[2] : 0) + (dry < q[4] ? q[3] : 0) - dry));
    $('#gr-t').textContent = time(wet + dry); $('#gr-w').textContent = Math.ceil(wet / D.water); $('#gr-b').textContent = bags.map((b) => b + (f.checked ? +D.more : 0)).join(' עד ');
    $('#gr-q').textContent = v >= +D.high ? 'גבוהה' : v >= +D.normal ? 'רגילה' : 'נמוכה'; $('#gr-m').style.insetInlineStart = 'min(' + v + '%, calc(100% - 3px))';
    box.classList.toggle('g-fert', f.checked); box.classList.toggle('g-lampon', l.checked); box.classList.toggle('g-dried', d.checked);
  }
  [f, l, d].forEach((x) => x.addEventListener('change', grow)); grow();

  // the next party, by the clock of the city
  const P = $('#party').dataset, now = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach((x) => { now[x.type] = +x.value; });
  const s = P.start.split('-').map(Number), start = Date.UTC(s[0], s[1] - 1, s[2]), days = Math.round((Date.UTC(now.year, now.month - 1, now.day) - start) / 864e5), min = now.hour * 60 + now.minute - P.hour * 60;
  let n = Math.max(0, Math.ceil(days / P.every)); const today = days === n * P.every, on = today && min >= 0 && min < +P.minutes; if (today && min >= +P.minutes) n++;
  $('#pa-k').textContent = on ? 'המסיבה פתוחה עכשיו' : 'המסיבה הבאה'; $('#pa-d').textContent = 'שבת, ' + new Date(start + n * P.every * 864e5).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', timeZone: 'UTC' });

  // five kinds of guns: without this script they stand one under the other
  const wt = $('#wt'), pn = all('#wt > .g-pn'), bar = document.createElement('div'), btn = pn.map((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.id = 'wb' + i; b.textContent = p.querySelector('h4').textContent; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', p.id);
    p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id); b.addEventListener('click', () => pick(i)); bar.append(b); return b;
  });
  function pick(i) { btn.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; pn[j].hidden = j !== i; }); }
  bar.className = 'g-tb'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'סוג הנשק');
  bar.addEventListener('keydown', (e) => { const i = btn.indexOf(document.activeElement), to = { ArrowLeft: i + 1, ArrowRight: i - 1, Home: 0, End: btn.length - 1 }[e.key]; if (i < 0 || to === undefined) return; e.preventDefault(); const j = (to + btn.length) % btn.length; pick(j); btn[j].focus(); });
  wt.prepend(bar); wt.classList.add('g-js'); pick(0);
})();
