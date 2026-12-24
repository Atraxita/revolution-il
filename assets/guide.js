/* the five chapters of "הדרך למעלה": where the reader is, the videos, the call to practise */
(function () {
  'use strict';
  var root = document.getElementById('guide'), C = window.CALL; if (!root) return;
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], g = (c) => c.split(' ').filter(Boolean).map((x) => 'g-' + x).join(' ');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = g(cls); if (text != null) e.textContent = text; return e; };

  // where the reader is: kept in this browser only
  const KEY = 'crime-guide-done', NAMES = ['הטלפון הציבורי', 'שלב 1, שלוש עבודות', 'שלב 2, מוכרים לאלי', 'שלב 3, קונים לום', 'שלב 4, המכולה'];
  let done = [];
  try { done = JSON.parse(localStorage.getItem(KEY) || '[]').filter((n) => n >= 1 && n <= 5); } catch (e) { done = []; }
  const nextOne = () => [1, 2, 3, 4, 5].find((n) => !done.includes(n));
  function drawPath() {
    const n = nextOne();
    $('#now').replaceChildren(done.length ? (n ? 'עכשיו: ' : '') : 'מתחילים כאן: ', el('b', '', n ? NAMES[n - 1] : 'סיימתם את "הצעד הראשון"'));
    all('.g-segs a').forEach((a, i) => { a.className = done.includes(i + 1) ? 'g-ok' : i + 1 === n ? 'g-on' : ''; });
    all('.g-did').forEach((b) => { const on = done.includes(+b.dataset.c); b.classList.toggle('g-ok', on); b.setAttribute('aria-pressed', on); });
    $('#again').hidden = !done.length;
  }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* the page works without it */ } drawPath(); };
  all('.g-did').forEach((b) => b.addEventListener('click', () => {
    const n = +b.dataset.c, on = done.includes(n);
    done = on ? done.filter((x) => x !== n) : [...done, n];
    keep();
    if (!on) $(n < 5 ? '#c' + (n + 1) : '#fin').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));
  $('#again').addEventListener('click', () => { done = []; keep(); });
  drawPath();

  // the videos
  const vd = $('#vd');
  if (vd) {
    const v = vd.querySelector('video');
    document.querySelectorAll('[data-video]').forEach((b) => b.addEventListener('click', () => { v.src = vd.dataset.dir + b.dataset.video + '.mp4'; vd.setAttribute('aria-label', b.dataset.name); vd.showModal(); v.play().catch(() => {}); }));
    vd.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load(); });
    vd.addEventListener('click', (e) => { if (e.target === vd) vd.close(); });
    vd.querySelector('button').addEventListener('click', () => vd.close());
  }

  // the call
  const box = $('#call'), SVG = {
    who: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0z"/></svg>',
    hang: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 9c-4.200 0-8 1.300-10 3.600-.8 1-.5 2.900.6 3.700.9.600 2 .400 2.900-.2l1.400-.9c.6-.4.8-1 .7-1.700l-.1-.9c2.800-1 6.200-1 9 0l-.1.9c-.1.700.1 1.300.7 1.700l1.400.9c.9.600 2 .800 2.900.2 1.100-.8 1.400-2.700.6-3.700C20 10.300 16.200 9 12 9z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18H6z"/><path d="M9 7h6M9 10.500h6M9.500 14h.01M12 14h.01M14.500 14h.01M9.500 17h.01M12 17h.01M14.500 17h.01"/></svg>',
  };
  let run = 0, clock = 0, started = false, log, opts, state;
  const sleep = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
  const add = (cls, text) => { const p = el('p', cls, text); log.append(p); log.scrollTop = log.scrollHeight; return p; };
  function choose(list, hint) {
    opts.replaceChildren(...list.map(([id, label], i) => { const b = el('button', id === hint ? 'hint' : ''); b.type = 'button'; b.append(el('span', 'chip', i + 1), label); b.addEventListener('click', () => pick(id)); return b; }));
    log.scrollTop = log.scrollHeight;
  }
  // once the quest runs, its button says the step, like in the game
  const menu = () => C.menu.map(([k, t]) => [k, k === 'first' && started ? C.step : t]);
  async function say(lines, me) {
    for (const t of lines) {
      const d = el('div', 'dots'); d.append(el('i'), el('i'), el('i')); log.append(d); log.scrollTop = log.scrollHeight;
      await sleep(Math.max(500, Math.min(1500, 260 + 17 * t.length)));
      d.remove(); if (me !== run) return false;
      add('they', t);
    }
    return true;
  }
  async function pick(id) {
    const me = run;
    if (id === 'back') { opts.replaceChildren(); add('me', C.ui.back); if (await say([C.ui.topic], me)) choose(C.info.menu); return; }
    const s = id === 'first' && started ? C.again : C[id]; opts.replaceChildren(); add('me', s.say);
    if (!(await say(s.lines, me))) return;
    if (s.img) { const i = el('img'); i.src = s.img; i.alt = 'DARKMARKET'; i.onload = () => { log.scrollTop = log.scrollHeight; }; log.append(i); }
    if (s.menu) return choose(s.menu, id === 'info' ? 'new' : '');
    add('sys', s.end); if (id === 'first') started = true; choose(menu());
  }
  function idle() {
    run++; clearInterval(clock); box.replaceChildren();
    const r = el('div', 'ring'); r.innerHTML = SVG.phone; r.append(el('div', '', 'טלפון ציבורי'));
    const o = el('div', 'opts'), b = el('button', 'hint'); b.type = 'button'; b.append(el('span', 'chip', 1), C.ui.dial); b.addEventListener('click', dial); o.append(b); box.append(r, o);
  }
  async function dial() {
    const me = ++run; let t = 0; box.replaceChildren();
    const h = el('div', 'hd'), av = el('div', 'av'), who = el('div', 'who'), end = el('button', 'end'); av.innerHTML = SVG.who; end.innerHTML = SVG.hang; end.type = 'button'; end.setAttribute('aria-label', 'ניתוק'); end.addEventListener('click', idle);
    state = el('em', '', C.ui.dialing); const sub = el('span', '', C.ui.hidden + ' · '); sub.append(state); who.append(el('b', '', C.ui.contact), sub); h.append(av, who, end);
    log = el('div', 'log'); log.setAttribute('aria-live', 'polite'); log.tabIndex = -1; opts = el('div', 'opts'); box.append(h, log, opts, el('div', 'ft', C.ui.esc));
    await sleep(1300); if (me !== run) return;
    clearInterval(clock); clock = setInterval(() => { t++; state.textContent = C.ui.connected + ' ' + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }, 1000); state.textContent = C.ui.connected;
    if (await say(started ? C.hello.slice(0, 1) : C.hello, me)) choose(menu(), started ? '' : 'first');
  }
  // like in the game: a digit presses the row, ESC hangs up
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.querySelector('.g-end')) { e.preventDefault(); idle(); box.querySelector('button').focus(); return; }
    const b = /^[1-9]$/.test(e.key) && box.querySelectorAll('.g-opts button')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); if (log) log.focus({ preventScroll: true }); }
  });
  idle();
})();
