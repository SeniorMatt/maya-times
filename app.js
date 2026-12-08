/* THE MAYA TIMES (v3.1) — one endless newspaper board + pages that open like a newspaper + yellow pins */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------------- language ---------------- */
  const LANGS = ['en', 'de', 'ru', 'es', 'zh'];
  const LOCALE = { en: 'en-GB', de: 'de-DE', ru: 'ru-RU', es: 'es-ES', zh: 'zh-CN' };
  let lang = null;
  try { lang = localStorage.getItem('maya-lang'); } catch (e) {}
  if (!LANGS.includes(lang)) {
    const nav = (navigator.language || 'en').slice(0, 2);
    lang = LANGS.includes(nav) ? nav : 'en';
  }
  const t = (k) => (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? '';
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* topics: what each opened page shows. To add more photos or reviews later, add them here / in i18n. */
  const TOPICS = {
    about:  { page: 2, hero: 'ht-almaty',   more: [],                yprint: 'y-botanical', paras: ['about.p1', 'about.p2'], extra: 'facts' },
    horses: { page: 3, hero: 'ht-horses',   more: ['ht-lead-horse'], insert: 'st-hoof',  yprint: 'y-hooves',  paras: ['horses.p1', 'horses.p2'] },
    cafe:   { page: 4, hero: 'ht-coffee',   more: [],                insert: 'st-jars',  yprint: 'y-kettle',  paras: ['cafe.p1', 'cafe.p2'] },
    design: { page: 5, hero: 'ht-wireframe', more: [],               insert: 'st-hand',  yprint: 'y-botanical', paras: ['design.p1', 'design.p2'] },
    art:    { page: 6, hero: 'ht-brushes',  more: [],                yprint: 'y-horse',   paras: ['art.p1', 'art.p2', 'art.p3'] },
    kids:   { page: 7, hero: 'ht-kids',     more: [],                yprint: 'y-kettle',  paras: ['kids.p1', 'kids.p2'] },
    eco:    { page: 8, hero: 'ht-rafting',  more: ['ht-volunteers'], yprint: 'y-botanical', paras: ['eco.p1', 'eco.p2'] },
  };
  const ORDER = Object.keys(TOPICS);

  function loadChineseFonts() {
    if ($('#zh-fonts')) return;
    const l = document.createElement('link');
    l.id = 'zh-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700&display=swap';
    document.head.appendChild(l);
  }

  let factIndex = 0;
  const renderFact = () => { const f = t('facts'); $('#factText').textContent = f[factIndex % f.length]; };

  function applyLang() {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
    document.body.classList.toggle('zh', lang === 'zh');
    document.body.classList.toggle('ru', lang === 'ru');
    if (lang === 'zh') loadChineseFonts();
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
    $('#langCur').textContent = lang === 'zh' ? '中文' : lang.toUpperCase();
    $('#langList').innerHTML = LANGS.map(l =>
      `<li><button data-l="${l}" lang="${l}"${l === lang ? ' class="on"' : ''}>${LNAME[l]}</button></li>`).join('');
    $('#today').textContent = new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    $$('.tab').forEach(a => {
      a.innerHTML = '<span class="t"><b></b><small></small></span>';
      a.querySelector('b').textContent = t(a.dataset.key);
      a.querySelector('small').textContent = a.dataset.value;
    });
    $('#indexList').innerHTML = ORDER.map(k =>
      `<li><a href="#/${k}"><span>${esc(t('nav.' + k))}</span><b>${TOPICS[k].page}</b></a></li>`).join('');
    renderFact();
    renderPins();
    if (current) renderPage(current);
    requestAnimationFrame(() => clampView(true));
  }

  /* drop-down plates in the top bar (languages, pinned) */
  const LNAME = { en: 'English', de: 'Deutsch', ru: 'Русский', es: 'Español', zh: '中文' };
  function closeDDs() {
    $$('.dd.open').forEach(d => { d.classList.remove('open'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); });
  }
  $$('.dd').forEach(dd => {
    const btn = dd.querySelector('.dd-btn');
    btn.addEventListener('click', () => {
      const open = !dd.classList.contains('open');
      closeDDs();
      if (open) { dd.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.dd')) closeDDs(); });
  $('#langList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    lang = b.dataset.l;
    try { localStorage.setItem('maya-lang', lang); } catch (e) {}
    closeDDs(); applyLang();
  });
  $('#factBtn').addEventListener('click', () => { factIndex++; renderFact(); });
  const swap = $('#swap');
  swap.addEventListener('touchend', () => swap.classList.toggle('alt'));

  /* torn paper edges */
  function tornPolygon(teeth) {
    const j = (m) => (Math.random() * m).toFixed(2), p = [];
    for (let i = 0; i <= teeth; i++) p.push(`${(i / teeth * 100).toFixed(2)}% ${j(1.6)}%`);
    for (let i = 0; i <= teeth; i++) p.push(`${(100 - j(1.8)).toFixed(2)}% ${(i / teeth * 100).toFixed(2)}%`);
    for (let i = teeth; i >= 0; i--) p.push(`${(i / teeth * 100).toFixed(2)}% ${(100 - j(1.6)).toFixed(2)}%`);
    for (let i = teeth; i >= 0; i--) p.push(`${j(1.8)}% ${(i / teeth * 100).toFixed(2)}%`);
    return `polygon(${p.join(',')})`;
  }
  $$('.card.torn').forEach(el => { el.style.clipPath = tornPolygon(46); });

  /* ---------------- the page as a map ---------------- */
  const desk = $('#desk'), sheet = $('#sheet');
  let s = 1, tx = 0, ty = 0, anim = null;
  const MAXS = 2.6;
  const vw = () => desk.clientWidth, vh = () => desk.clientHeight;
  const sw = () => sheet.offsetWidth, sh = () => sheet.offsetHeight;
  // you can zoom out until the paper fills the window, never past its edge: it feels endless
  const minS = () => Math.max(vw() / sw(), vh() / sh());

  function draw() { sheet.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${s})`; }
  function clampView(redraw) {
    s = Math.min(MAXS, Math.max(minS(), s));
    tx = Math.min(0, Math.max(vw() - sw() * s, tx));
    ty = Math.min(0, Math.max(vh() - sh() * s, ty));
    if (redraw !== false) draw();
  }
  function zoomAt(px, py, ns) {
    ns = Math.min(MAXS, Math.max(minS(), ns));
    tx = px - (px - tx) * (ns / s); ty = py - (py - ty) * (ns / s); s = ns; clampView();
  }
  function animateTo(ns, ntx, nty, ms = 650) {
    cancelAnimationFrame(anim);
    const s0 = s, x0 = tx, y0 = ty, t0 = performance.now();
    const ease = (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = ease(k);
      s = s0 + (ns - s0) * e; tx = x0 + (ntx - x0) * e; ty = y0 + (nty - y0) * e;
      draw();
      if (k < 1) anim = requestAnimationFrame(step); else clampView();
    };
    anim = requestAnimationFrame(step);
  }
  function zoomBy(f) {
    const ns = Math.min(MAXS, Math.max(minS(), s * f)), cx = vw() / 2, cy = vh() / 2;
    animateTo(ns, cx - (cx - tx) * (ns / s), cy - (cy - ty) * (ns / s), 350);
  }
  // position of an element inside the sheet (unscaled)
  function sheetBox(el) {
    const r = el.getBoundingClientRect(), d = desk.getBoundingClientRect();
    return { x: (r.left - d.left - tx) / s, y: (r.top - d.top - ty) / s, w: r.width / s, h: r.height / s };
  }
  function flyTo(el, pad = 60) {
    const b = sheetBox(el);
    const ns = Math.min(1.3, Math.max(minS(), Math.min(vw() / (b.w + pad * 2), vh() / (b.h + pad * 2))));
    animateTo(ns, vw() / 2 - (b.x + b.w / 2) * ns, vh() / 2 - (b.y + b.h / 2) * ns);
  }
  // what is on the paper (ignores rotation, good enough for framing)
  function contentBox() {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    $$('.item').forEach(el => {
      x0 = Math.min(x0, el.offsetLeft); y0 = Math.min(y0, el.offsetTop);
      x1 = Math.max(x1, el.offsetLeft + el.offsetWidth); y1 = Math.max(y1, el.offsetTop + el.offsetHeight);
    });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  // start: the nameplate and the big headline in the middle, the rest peeking around
  function home(animated) {
    const m = $('#top');
    const ns = Math.min(1, Math.max(minS(), vw() / 1900));
    const ntx = vw() / 2 - (m.offsetLeft + m.offsetWidth / 2) * ns, nty = 22 - (m.offsetTop - 20) * ns;
    if (animated) animateTo(ns, ntx, nty); else { s = ns; tx = ntx; ty = nty; clampView(); }
  }

  // wheel = zoom towards the cursor (like a map)
  desk.addEventListener('wheel', (e) => {
    e.preventDefault(); cancelAnimationFrame(anim); hideHint();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    const r = desk.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, s * Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0016)));
  }, { passive: false });

  // drag to move, two fingers to pinch
  const pts = new Map();
  let dragStart = null, moved = false, pinch = null;
  desk.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    cancelAnimationFrame(anim);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { dragStart = { x: e.clientX, y: e.clientY, tx, ty }; moved = false; }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], r = desk.getBoundingClientRect();
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s, tx, ty, mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top };
      moved = true;
    }
  });
  window.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], r = desk.getBoundingClientRect();
      const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
      const ns = Math.min(MAXS, Math.max(minS(), pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d));
      tx = mx - (pinch.mx - pinch.tx) * (ns / pinch.s); ty = my - (pinch.my - pinch.ty) * (ns / pinch.s); s = ns;
      clampView(); hideHint(); return;
    }
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
    if (!moved && Math.hypot(dx, dy) > 6) { moved = true; desk.classList.add('dragging'); hideHint(); }
    if (moved) { tx = dragStart.tx + dx; ty = dragStart.ty + dy; clampView(); }
  });
  const endPtr = (e) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 0) { dragStart = null; desk.classList.remove('dragging'); setTimeout(() => { moved = false; }, 0); }
    else if (pts.size === 1) { const p = [...pts.values()][0]; dragStart = { x: p.x, y: p.y, tx, ty }; }
  };
  window.addEventListener('pointerup', endPtr);
  window.addEventListener('pointercancel', endPtr);
  // a drag must not count as a click on a clipping
  desk.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  desk.addEventListener('dblclick', (e) => {
    if (e.target.closest('.card, .tab, a, button, .ypin')) return;
    const r = desk.getBoundingClientRect(), ns = Math.min(MAXS, s * 1.8);
    const px = e.clientX - r.left, py = e.clientY - r.top;
    animateTo(ns, px - (px - tx) * (ns / s), py - (py - ty) * (ns / s), 400);
  });
  $('#zIn').addEventListener('click', () => zoomBy(1.4));
  $('#zOut').addEventListener('click', () => zoomBy(1 / 1.4));
  $('#zFit').addEventListener('click', () => {
    const b = contentBox(), ns = Math.max(minS(), Math.min(vw() / (b.w + 160), vh() / (b.h + 160)));
    animateTo(ns, vw() / 2 - (b.x + b.w / 2) * ns, vh() / 2 - (b.y + b.h / 2) * ns);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('.dd.open')) { closeDDs(); return; }
    if (!$('#reader').hidden) { if (e.key === 'Escape') closeToFront(); return; }
    const k = e.key, step = 90;
    if (k === '+' || k === '=') zoomBy(1.3);
    else if (k === '-') zoomBy(1 / 1.3);
    else if (k.startsWith('Arrow')) {
      e.preventDefault();
      tx += k === 'ArrowLeft' ? step : k === 'ArrowRight' ? -step : 0;
      ty += k === 'ArrowUp' ? step : k === 'ArrowDown' ? -step : 0;
      clampView();
    }
  });

  window.addEventListener('resize', () => clampView());

  // first-visit hint
  const hint = $('#hint');
  function hideHint() { hint.classList.add('gone'); }
  setTimeout(hideHint, 9000);

  // links that move the camera
  $$('[data-go]').forEach(a => a.addEventListener('click', (e) => {
    e.preventDefault();
    if (!$('#reader').hidden) closeToFront();
    const go = a.dataset.go;
    setTimeout(() => go === 'top' ? home(true) : flyTo($('#' + go)), $('#reader').hidden ? 0 : 700);
  }));

  // clippings open their page
  $$('.card[data-topic]').forEach(c => c.addEventListener('click', () => { location.hash = '#/' + c.dataset.topic; }));

  // tear-off strips
  $('#tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.tab'); if (!tab) return;
    tab.classList.add('torn'); setTimeout(() => tab.classList.remove('torn'), 5000);
  });

  /* ---------------- the opened page ---------------- */
  const reader = $('#reader'), book = $('#book'), flap = $('#flap'), rpage = $('#rpage'), rinner = $('#rinner');
  let current = null, busy = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = (n) => `img/${n}.webp`;

  function renderPage(key) {
    if (key === 'credits') return renderCredits();
    const T = TOPICS[key], i = ORDER.indexOf(key), next = ORDER[(i + 1) % ORDER.length];
    const reviews = t(key + '.reviews');
    let h = `<div class="a-strip"><span class="a-plate">The Maya Times</span><span class="a-sec">${esc(t('nav.' + key))} · ${esc(t('page'))} ${T.page}</span><button class="a-back" data-close>${esc(t('back'))}</button></div>`;
    h += `<h1 class="a-head">${esc(t(key + '.title'))}</h1><p class="a-deck">${esc(t(key + '.card'))}</p>`;
    h += `<div class="a-grid"><img class="a-yprint" src="${img(T.yprint)}" alt="">`;
    h += `<figure class="a-photo"><span class="tape" style="--tr:-4deg"></span><img src="${img(T.hero)}" alt=""><figcaption class="a-cap">${esc(t(key + '.caption'))}</figcaption></figure>`;
    h += `<div class="a-text">${T.paras.map(p => `<p>${esc(t(p))}</p>`).join('')}`;
    if (T.extra === 'facts') {
      h += `<p><b>${esc(t('loves.title'))}:</b> ${esc(t('loves.text'))}</p><p><b>${esc(t('hates.title'))}:</b> ${esc(t('hates.text'))}</p>`;
    }
    if (T.insert) h += `<img class="a-insert" src="${img(T.insert)}" alt="">`;
    h += `</div></div>`;
    if (T.more.length) h += `<div class="a-more">${T.more.map(m => `<figure class="a-photo"><img src="${img(m)}" alt=""></figure>`).join('')}</div>`;
    if (Array.isArray(reviews) && reviews.length) {
      h += `<section class="a-reviews"><h3>${esc(t('reviews.title'))}</h3>${reviews.map(r => `<blockquote>${esc(r.text)}<cite>${esc(r.who)}</cite></blockquote>`).join('')}</section>`;
    }
    h += `<div class="a-foot"><button data-close>${esc(t('back'))}</button><button data-next="${next}">${esc(t('nav.' + next))} →</button></div>`;
    rinner.innerHTML = h;
  }
  function renderCredits() {
    const list = (window.CREDITS || []).map(c =>
      `<li>${esc(c.title)} — ${esc(c.creator || '?')}, ${esc(c.license.toUpperCase())}. <a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.page)}</a></li>`).join('');
    rinner.innerHTML = `<div class="a-strip"><span class="a-plate">The Maya Times</span><span class="a-sec">${esc(t('credits.link'))}</span><button class="a-back" data-close>${esc(t('back'))}</button></div>
      <h1 class="a-head">${esc(t('credits.title'))}</h1><p class="a-deck">${esc(t('credits.text'))}</p><ol class="credits">${list}</ol>
      <div class="a-foot"><button data-close>${esc(t('back'))}</button><span></span></div>`;
  }
  rinner.addEventListener('click', (e) => {
    const c = e.target.closest('[data-close]'), n = e.target.closest('[data-next]');
    if (c) closeToFront();
    if (n) { location.hash = '#/' + n.dataset.next; }
  });

  function flapFront(key) {
    const T = TOPICS[key];
    $('#flapFront').innerHTML = `${T ? `<img src="${img(T.yprint)}" alt="">` : ''}<div class="fp-plate">The Maya Times</div><div class="fp-rule"></div>
      <div class="fp-title">${esc(T ? t('nav.' + key) : t('credits.link'))}</div><div class="fp-page">${T ? esc(t('page')) + ' ' + T.page : ''}</div>`;
  }

  // transform that puts the full-screen book over a clipping on the page
  function fromRect(key) {
    const card = $(`.card[data-topic="${key}"]`);
    let r = card && card.getBoundingClientRect();
    const W = window.innerWidth, H = window.innerHeight - 52;
    if (!r || r.width < 40 || r.bottom < 60 || r.top > window.innerHeight || r.right < 0 || r.left > W) {
      r = { left: W * 0.35, top: H * 0.35 + 52, width: W * 0.3, height: H * 0.3 };
    }
    return `translate(${r.left}px,${r.top - 52}px) scale(${r.width / W},${r.height / H})`;
  }

  function openPage(key) {
    if (busy) return;
    const switching = current && !reader.hidden;
    current = key; renderPage(key); rpage.scrollTop = 0;
    if (switching) return;
    hideHint();
    reader.hidden = false; flapFront(key);
    if (reduce) { flap.style.display = 'none'; return; }
    busy = true;
    flap.style.display = ''; flap.classList.remove('anim', 'open');
    book.classList.remove('anim'); book.style.transform = fromRect(key); book.style.opacity = '.4';
    book.getBoundingClientRect();
    book.classList.add('anim'); book.style.transform = 'none'; book.style.opacity = '1';
    setTimeout(() => { flap.classList.add('anim', 'open'); }, 520);
    setTimeout(() => { flap.style.display = 'none'; busy = false; rpage.focus(); }, 1480);
  }

  function closeReader() {
    if (reader.hidden || busy) return;
    const key = current; current = null;
    if (reduce) { reader.hidden = true; return; }
    busy = true;
    flapFront(key); flap.style.display = ''; flap.classList.add('anim'); flap.getBoundingClientRect();
    flap.classList.remove('open');
    setTimeout(() => { book.style.transform = fromRect(key); book.style.opacity = '0'; }, 820);
    setTimeout(() => { reader.hidden = true; busy = false; book.style.transform = ''; book.style.opacity = ''; }, 1400);
  }
  function closeToFront() {
    if (location.hash.startsWith('#/')) history.replaceState(null, '', location.pathname + location.search);
    closeReader();
  }

  function route() {
    const m = location.hash.match(/^#\/(\w+)/);
    const key = m && (TOPICS[m[1]] || m[1] === 'credits') ? m[1] : null;
    if (key) {
      const card = $(`.card[data-topic="${key}"]`);
      if (reader.hidden && card) flyTo(card, 30);
      setTimeout(() => openPage(key), reader.hidden && card ? 380 : 0);
    } else closeReader();
  }
  window.addEventListener('hashchange', route);

  /* ---------------- yellow pins ----------------
     Take a pin from the box, stick it into anything on the paper. Saved in this browser.
     The "Pinned" plate in the bar lists them and flies you back. Click a stuck pin to take it out. */
  const PIN_MAX = 10;
  // floor of the box in the picture (from img/pins.json, halved) and where loose pins lie on it (u, v from back-left)
  const FLOOR = [[27, 130], [203, 68], [253, 156], [77, 218]];
  const SLOTS = [[.22, .22], [.55, .18], [.82, .3], [.38, .4], [.68, .45], [.2, .6], [.5, .62], [.8, .66], [.33, .82], [.64, .86]];
  const LOOSE = ['pin-lie-a', 'pin-lie-b', 'pin-lie-c'];
  const onFloor = ([u, v]) => [0, 1].map(i => FLOOR[0][i] + (FLOOR[1][i] - FLOOR[0][i]) * u + (FLOOR[3][i] - FLOOR[0][i]) * v);
  const pinbox = $('#pinbox'), tray = $('#tray');
  let pins = [];
  try { pins = JSON.parse(localStorage.getItem('maya-pins')) || []; } catch (e) {}
  pins = pins.filter(p => p && p.id && $(`[data-pin="${p.t}"]`) && isFinite(p.x) && isFinite(p.y)).slice(0, PIN_MAX);
  const savePins = () => { try { localStorage.setItem('maya-pins', JSON.stringify(pins)); } catch (e) {} };

  function pinLabel(id) {
    if (id === 'mast') return 'The Maya Times';
    if (id === 'front') return t('head.a') + ' ' + t('head.b');
    if (id === 'credits') return t('credits.link');
    const h = $(`[data-pin="${id}"]`).querySelector('h3, h4');
    return h ? h.textContent.trim() : id;
  }
  const pinTag = (id) => TOPICS[id] ? t('nav.' + id) : id === 'contact' ? t('nav.contact') : '';

  function renderPins(fresh) {
    $$('#sheet > .ypin').forEach(p => p.remove());
    pins.forEach(p => {
      const el = document.createElement('img');
      el.src = 'img/pin-stuck.webp'; el.alt = ''; el.draggable = false;
      el.className = 'ypin' + (p.id === fresh ? ' drop' : '');
      el.dataset.id = p.id; el.title = t('pins.remove');
      el.style.setProperty('--x', p.x + 'px'); el.style.setProperty('--y', p.y + 'px');
      sheet.appendChild(el);
    });
    const left = PIN_MAX - pins.length;
    tray.innerHTML = SLOTS.slice(0, left).map((uv, i) => {
      const [x, y] = onFloor(uv), n = LOOSE[i % 3];
      return `<img class="ypin" src="img/${n}.webp" alt="" draggable="false" style="left:${x}px; top:${y}px; width:${n === 'pin-lie-c' ? 47 : 81}px; --r:${(i * 37) % 30 - 15}deg">`;
    }).join('');
    pinbox.classList.toggle('full', left === 0);
    $('#pinHint').textContent = left ? t('pins.hint') : t('pins.empty');
    $('#pinned').hidden = !pins.length;
    $('#pinCount').textContent = pins.length;
    $('#pinnedList').innerHTML = pins.map(p => `<li><button data-fly="${p.id}"><img class="mini-pin" src="img/pin-stuck.webp" alt=""><span>${esc(pinLabel(p.t))}</span><small>${esc(pinTag(p.t))}</small></button>` +
      `<button class="x" data-unpin="${p.id}" title="${esc(t('pins.remove'))}" aria-label="${esc(t('pins.remove'))}">×</button></li>`).join('');
  }
  const pinEl = (id) => $(`#sheet > .ypin[data-id="${id}"]`);
  const toSheet = (x, y) => { const d = desk.getBoundingClientRect(); return { x: (x - d.left - tx) / s, y: (y - d.top - ty) / s }; };
  function targetAt(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.closest('.bar, .pinbox, .zoom, .reader')) return null;
      const it = el.closest('[data-pin]');
      if (it) return it;
    }
    return null;
  }
  const inside = (el, e) => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };

  let pdrag = null;
  // the needle tip sits under the finger: tip is at (12, 184) of the 150×196 picture
  function placeGhost(g, gw, x, y) { const k = gw / 150; g.style.left = (x - 12 * k) + 'px'; g.style.top = (y - 184 * k) + 'px'; }
  function startPinDrag(e, fromId) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(anim); hideHint(); closeDDs();
    const g = document.createElement('img'); g.src = 'img/pin-stuck.webp'; g.className = 'ghost'; document.body.appendChild(g);
    const gw = Math.max(56, Math.min(140, 100 * s)); g.style.width = gw + 'px';
    pdrag = { g, gw, fromId, x: e.clientX, y: e.clientY, moved: false, pid: e.pointerId };
    placeGhost(g, gw, e.clientX, e.clientY);
    if (fromId && pinEl(fromId)) pinEl(fromId).style.visibility = 'hidden';
  }
  tray.addEventListener('pointerdown', (e) => { if (e.target.closest('.ypin')) startPinDrag(e, null); });
  sheet.addEventListener('pointerdown', (e) => { const p = e.target.closest('.ypin'); if (p) startPinDrag(e, p.dataset.id); });
  window.addEventListener('pointermove', (e) => {
    if (!pdrag || e.pointerId !== pdrag.pid) return;
    placeGhost(pdrag.g, pdrag.gw, e.clientX, e.clientY);
    if (!pdrag.moved && Math.hypot(e.clientX - pdrag.x, e.clientY - pdrag.y) > 5) pdrag.moved = true;
    pinbox.classList.toggle('over', !!pdrag.fromId && inside(pinbox, e));
    desk.classList.toggle('aiming', !!targetAt(e.clientX, e.clientY));
  });
  function endPinDrag(e) {
    if (!pdrag || e.pointerId !== pdrag.pid) return;
    const d = pdrag; pdrag = null;
    d.g.remove(); pinbox.classList.remove('over'); desk.classList.remove('aiming');
    if (!d.moved) {
      if (d.fromId) { pins = pins.filter(p => p.id !== d.fromId); savePins(); renderPins(); }   // click = take it out
      else { pinbox.classList.remove('nudge'); void pinbox.offsetWidth; pinbox.classList.add('nudge'); }
      return;
    }
    if (d.fromId) pins = pins.filter(p => p.id !== d.fromId);
    const target = e.type === 'pointerup' && targetAt(e.clientX, e.clientY);
    let fresh = null;
    if (target && pins.length < PIN_MAX) {
      const p = toSheet(e.clientX, e.clientY);
      fresh = 'p' + Date.now().toString(36);
      pins.push({ id: fresh, t: target.dataset.pin, x: Math.round(p.x), y: Math.round(p.y) });
    }
    savePins(); renderPins(fresh);
  }
  window.addEventListener('pointerup', endPinDrag);
  window.addEventListener('pointercancel', endPinDrag);

  function flyToPin(id) {
    const p = pins.find(q => q.id === id); if (!p) return;
    const go = () => {
      flyTo($(`[data-pin="${p.t}"]`));
      setTimeout(() => { const el = pinEl(id); if (el) { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); } }, 650);
    };
    if (!reader.hidden) { closeToFront(); setTimeout(go, 1450); } else go();
  }
  $('#pinnedList').addEventListener('click', (e) => {
    const f = e.target.closest('[data-fly]'), x = e.target.closest('[data-unpin]');
    if (x) { pins = pins.filter(p => p.id !== x.dataset.unpin); savePins(); renderPins(); if (!pins.length) closeDDs(); return; }
    if (f) { closeDDs(); flyToPin(f.dataset.fly); }
  });

  /* ---------------- start ---------------- */
  applyLang();
  home(false);
  window.addEventListener('load', () => { clampView(); });
  if (document.fonts) document.fonts.ready.then(() => clampView());
  route();
}
