/* THE MAYA TIMES (v5) — one fixed newspaper front page, scaled to any screen.
   A story turns the page over (3D) to its inside page. Halftone push pins stick into anything. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------------- language ---------------- */
  const LANGS = ['en', 'de', 'ru', 'es', 'zh'];
  const LOCALE = { en: 'en-GB', de: 'de-DE', ru: 'ru-RU', es: 'es-ES', zh: 'zh-CN' };
  const LNAME = { en: 'English', de: 'Deutsch', ru: 'Русский', es: 'Español', zh: '中文' };
  let lang = null;
  try { lang = localStorage.getItem('maya-lang'); } catch (e) {}
  if (!LANGS.includes(lang)) {
    const nav = (navigator.language || 'en').slice(0, 2);
    lang = LANGS.includes(nav) ? nav : 'en';
  }
  const t = (k) => (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? '';
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Maya's birthday: the age counts itself, nothing to update by hand */
  const BORN = new Date(2009, 4, 5);
  function age() {
    const n = new Date(); let a = n.getFullYear() - BORN.getFullYear();
    if (n.getMonth() < BORN.getMonth() || (n.getMonth() === BORN.getMonth() && n.getDate() < BORN.getDate())) a--;
    return a;
  }
  const bornText = () => {
    const d = new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }).format(BORN);
    const f = t('bio.age'), n = age(), form = f[new Intl.PluralRules(LOCALE[lang]).select(n)] || f.other;
    return `${d} (${form.replace('{n}', n)})`;
  };

  /* inside pages. page = number in the paper; photos = halftone pictures; credit = source id in CREDITS */
  const TOPICS = {
    about:  { page: 2, photos: [['ht-almaty', 'almaty']], paras: ['about.p1', 'about.p2'] },
    horses: { page: 3, photos: [['ht-horses', 'horses-main'], ['ht-lead-horse', 'lead-horse'], ['ht-horse-head', 'horse-head']], paras: ['horses.p1', 'horses.p2'] },
    cafe:   { page: 4, photos: [['ht-coffee', 'coffee']], paras: ['cafe.p1', 'cafe.p2'] },
    design: { page: 5, photos: [['ht-wireframe', 'wireframe']], paras: ['design.p1', 'design.p2'] },
    art:    { page: 6, photos: [['ht-brushes', 'brushes']], paras: ['art.p1', 'art.p2', 'art.p3'] },
    kids:   { page: 7, photos: [['ht-kids', 'kids-cooking']], paras: ['kids.p1', 'kids.p2'] },
    eco:    { page: 8, photos: [['ht-rafting', 'rafting'], ['ht-volunteers', 'volunteers']], paras: ['eco.p1', 'eco.p2'] },
  };
  const ORDER = Object.keys(TOPICS);
  const credit = (id) => { const c = (window.CREDITS || []).find(x => x.file === id); return c && c.creator ? `${t('photo')}: ${c.creator}` : ''; };

  function loadChineseFonts() {
    if ($('#zh-fonts')) return;
    const l = document.createElement('link');
    l.id = 'zh-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700&display=swap';
    document.head.appendChild(l);
  }

  function applyLang() {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
    document.body.classList.toggle('zh', lang === 'zh');
    if (lang === 'zh') loadChineseFonts();
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-alt]').forEach(el => { el.alt = t(el.dataset.alt); });
    $$('[data-credit]').forEach(el => { el.textContent = credit(el.dataset.credit); });
    $('#born').textContent = bornText();
    $('#langCur').textContent = lang === 'zh' ? '中文' : lang.toUpperCase();
    $('#langList').innerHTML = LANGS.map(l =>
      `<li><button data-l="${l}" lang="${l}"${l === lang ? ' class="on"' : ''}>${LNAME[l]}</button></li>`).join('');
    renderPins();
    if (current) renderInside(current);
    requestAnimationFrame(fit);
  }

  /* drop-down plates in the top bar (languages, pinned) */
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
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('.dd.open')) closeDDs(); else if (current) toFront();
  });
  $('#langList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    lang = b.dataset.l;
    try { localStorage.setItem('maya-lang', lang); } catch (e) {}
    closeDDs(); applyLang();
  });
  const swap = $('#swap');
  swap.addEventListener('touchend', () => swap.classList.toggle('alt'));

  /* ---------------- one page, scaled to the screen ---------------- */
  const W = 1100;
  const stage = $('#stage'), spread = $('#spread'), front = $('#front'), inside = $('#inside');
  const leaf = $('#leaf'), leafFace = $('#leafFace');
  let k = 1;
  const shown = () => (inside.hidden ? front : inside);
  function fit() {
    const vw = document.documentElement.clientWidth;
    k = Math.min(1.2, (vw - (vw > 700 ? 48 : 12)) / W);
    stage.style.setProperty('--k', k);
    stage.style.height = shown().offsetHeight * k + 'px';
  }
  window.addEventListener('resize', fit);
  new ResizeObserver(fit).observe(front);
  new ResizeObserver(fit).observe(inside);

  /* ---------------- inside pages ---------------- */
  let current = null, busy = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fig = ([src, id], cut) => `<figure class="photo"><img src="img/${src}.webp" alt=""><figcaption><span>${esc(cut || '')}</span><small>${esc(credit(id))}</small></figcaption></figure>`;

  function renderInside(key) {
    const folio = (sec, page) => `<div class="folio"><button data-front>${esc(t('back'))}</button><span class="plate">The Maya Times</span><span>${esc(sec)}${page ? ` · ${esc(t('page'))} ${page}` : ''}</span></div>`;
    if (key === 'credits') {
      const list = (window.CREDITS || []).map(c =>
        `<li>${esc(c.title)} — ${esc(c.creator || '?')}, ${esc(c.license.toUpperCase())}. <a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.page)}</a></li>`).join('');
      inside.innerHTML = folio(t('credits.link')) + `<div class="i-head"><h2 class="banner">${esc(t('credits.title'))}</h2><p class="deck">${esc(t('credits.text'))}</p></div><ol class="credits">${list}</ol>` +
        `<div class="i-foot"><button data-front>${esc(t('back'))}</button><span>The Maya Times · № 1</span></div>`;
      return;
    }
    const T = TOPICS[key], next = ORDER[(ORDER.indexOf(key) + 1) % ORDER.length];
    let h = folio(t('nav.' + key), T.page);
    h += `<div class="i-head"><p class="kicker">${esc(t('nav.' + key))}</p><h2 class="banner">${esc(t(key === 'about' ? 'about.title' : key + '.title'))}</h2><p class="deck">${esc(t(key + '.card'))}</p></div>`;
    h += `<div class="i-grid">${fig(T.photos[0], t(key + '.cut') || t(key + '.caption'))}<div class="text dropcap">${T.paras.map(p => `<p>${esc(t(p))}</p>`).join('')}`;
    if (key === 'about') {
      h += `<div class="i-about"><dl><dt>${esc(t('facts.name.k'))}</dt><dd>${esc(t('facts.name.v'))}</dd><dt>${esc(t('bio.born.k'))}</dt><dd>${esc(bornText())}</dd>` +
        `<dt>${esc(t('facts.city.k'))}</dt><dd>${esc(t('facts.city.v'))}</dd><dt>${esc(t('bio.school.k'))}</dt><dd>${esc(t('bio.school.v'))}</dd></dl></div>`;
    }
    h += `</div></div>`;
    if (T.photos.length > 1) h += `<div class="i-more">${T.photos.slice(1).map(p => fig(p)).join('')}</div>`;
    const reviews = t(key + '.reviews');
    if (Array.isArray(reviews) && reviews.length) {
      h += `<div class="i-reviews"><h3 class="h3">${esc(t('reviews.title'))}</h3>${reviews.map(r => `<blockquote>${esc(r.text)}<cite>${esc(r.who)}</cite></blockquote>`).join('')}</div>`;
    }
    h += `<div class="i-foot"><button data-front>${esc(t('back'))}</button><button data-next="${next}">${esc(t('nav.' + next))}, ${esc(t('page'))} ${TOPICS[next].page} →</button></div>`;
    inside.innerHTML = h;
  }
  inside.addEventListener('click', (e) => {
    if (e.target.closest('[data-front]')) toFront();
    const n = e.target.closest('[data-next]'); if (n) go(n.dataset.next);
  });

  /* ---------------- the page turn ----------------
     A copy of the page on top turns over on its left edge (the spine), the next page is already under it.
     Going back, the copy of the earlier page swings back in from the left and covers the current one. */
  function copyOf(page) {
    const c = page.cloneNode(true);
    c.removeAttribute('id'); c.hidden = false;
    $$('[id]', c).forEach(el => el.removeAttribute('id'));
    return c;
  }
  function turn(from, to, back, done) {
    const show = () => { from.hidden = true; to.hidden = false; fit(); };
    if (reduce || busy) { show(); done && done(); return; }
    busy = true;
    leafFace.replaceChildren(copyOf(back ? to : from));
    leaf.hidden = false; leaf.classList.remove('go', 'mid');
    leaf.style.transform = back ? 'rotateY(-180deg)' : 'rotateY(0deg)';
    if (back) { /* the current page stays visible until the leaf covers it */ } else show();
    spread.classList.add('turning');
    leaf.getBoundingClientRect();
    leaf.classList.add('go', 'mid');
    leaf.style.transform = back ? 'rotateY(0deg)' : 'rotateY(-180deg)';
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      if (back) show();
      leaf.hidden = true; leaf.classList.remove('go', 'mid'); leafFace.replaceChildren();
      spread.classList.remove('turning'); busy = false; done && done();
    }, 980);
  }

  function openInside(key) {
    if (current === key) return;
    const was = current; current = key;
    if (!was) { renderInside(key); turn(front, inside, false); return; }
    // inside → another inside page: copy the old one onto the leaf, then turn it away
    leafFace.replaceChildren(copyOf(inside));
    const old = copyOf(inside); old.classList.add('was');
    renderInside(key);
    if (reduce || busy) { fit(); return; }
    busy = true;
    leaf.hidden = false; leaf.classList.remove('go', 'mid'); leaf.style.transform = 'rotateY(0deg)';
    leafFace.replaceChildren(old);
    spread.classList.add('turning'); fit();
    leaf.getBoundingClientRect();
    leaf.classList.add('go', 'mid'); leaf.style.transform = 'rotateY(-180deg)';
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => { leaf.hidden = true; leaf.classList.remove('go', 'mid'); leafFace.replaceChildren(); spread.classList.remove('turning'); busy = false; }, 980);
  }
  function closeInside(done) {
    if (!current) { done && done(); return; }
    current = null;
    turn(inside, front, true, done);
  }
  function toFront(done) {
    if (location.hash.startsWith('#/')) history.pushState(null, '', location.pathname + location.search);
    closeInside(done);
  }
  // open a page without reloading anything: the address shows #/topic, Back in the browser turns back
  function go(key) { history.pushState(null, '', '#/' + key); route(); }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]'); if (!a) return;
    e.preventDefault(); go(a.getAttribute('href').slice(2));
  });
  function route() {
    const m = location.hash.match(/^#\/(\w+)/);
    const key = m && (TOPICS[m[1]] || m[1] === 'credits') ? m[1] : null;
    if (key) openInside(key); else closeInside();
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', route);

  // a story opens its page (the innermost story wins: the side story inside the lead block)
  front.addEventListener('click', (e) => {
    if (e.target.closest('a, .ypin')) return;
    const s = e.target.closest('[data-topic]');
    if (s) go(s.dataset.topic);
  });
  $('.bar-logo').addEventListener('click', (e) => { e.preventDefault(); if (current) toFront(); else window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------------- push pins ----------------
     Take a pin from the box, stick it into anything on the front page. Saved in this browser.
     "Pinned" in the bar lists them and takes you back. Click a stuck pin to take it out. */
  const PIN_MAX = 10, KEY = 'maya-pins-v5';
  // floor of the box in the picture (img/pins.json floor, halved) and where loose pins lie on it (u, v from back-left)
  const FLOOR = [[27, 130], [203, 68], [253, 156], [77, 218]];
  const SLOTS = [[.22, .22], [.55, .18], [.82, .3], [.38, .4], [.68, .45], [.2, .6], [.5, .62], [.8, .66], [.33, .82], [.64, .86]];
  const LOOSE = ['pin-lie-a', 'pin-lie-b', 'pin-lie-c'];
  const onFloor = ([u, v]) => [0, 1].map(i => FLOOR[0][i] + (FLOOR[1][i] - FLOOR[0][i]) * u + (FLOOR[3][i] - FLOOR[0][i]) * v);
  const pinbox = $('#pinbox'), tray = $('#tray');
  let pins = [];
  try { pins = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  pins = pins.filter(p => p && p.id && $(`[data-pin="${p.t}"]`, front) && isFinite(p.x) && isFinite(p.y)).slice(0, PIN_MAX);
  const savePins = () => { try { localStorage.setItem(KEY, JSON.stringify(pins)); } catch (e) {} };

  function pinLabel(id) {
    if (id === 'mast') return 'The Maya Times';
    if (id === 'front') return t('head.a') + ' ' + t('head.b');
    const h = $(`[data-pin="${id}"]`, front).querySelector('.banner, .h2, .h3, h4, .ad-title');
    return h ? h.textContent.trim() : id;
  }
  const pinTag = (id) => TOPICS[id] ? t('nav.' + id) : id === 'contact' ? t('nav.contact') : '';

  function renderPins(fresh) {
    $$('#front > .ypin').forEach(p => p.remove());
    pins.forEach(p => {
      const el = document.createElement('img');
      el.src = 'img/pin-stuck.webp'; el.alt = ''; el.draggable = false;
      el.className = 'ypin' + (p.id === fresh ? ' drop' : '');
      el.dataset.id = p.id; el.title = t('pins.remove');
      el.style.setProperty('--x', p.x + 'px'); el.style.setProperty('--y', p.y + 'px');
      front.appendChild(el);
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
  const pinEl = (id) => $(`#front > .ypin[data-id="${id}"]`);
  const toPage = (x, y) => { const r = front.getBoundingClientRect(); return { x: (x - r.left) / k, y: (y - r.top) / k }; };
  function targetAt(x, y) {
    if (current) return null;
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.closest('.bar, .pinbox')) return null;
      const it = el.closest('#front [data-pin]');
      if (it) return it;
    }
    return null;
  }
  const inside_ = (el, e) => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };

  let pdrag = null;
  // the needle tip sits under the finger: tip is at (12, 184) of the 150×196 picture
  function placeGhost(g, gw, x, y) { const q = gw / 150; g.style.left = (x - 12 * q) + 'px'; g.style.top = (y - 184 * q) + 'px'; }
  function startPinDrag(e, fromId) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault(); e.stopPropagation(); closeDDs();
    if (current && !fromId) toFront();
    const g = document.createElement('img'); g.src = 'img/pin-stuck.webp'; g.className = 'ghost'; document.body.appendChild(g);
    const gw = Math.max(44, Math.min(110, 80 * k)); g.style.width = gw + 'px';
    pdrag = { g, gw, fromId, x: e.clientX, y: e.clientY, moved: false, pid: e.pointerId };
    placeGhost(g, gw, e.clientX, e.clientY);
    if (fromId && pinEl(fromId)) pinEl(fromId).style.visibility = 'hidden';
  }
  tray.addEventListener('pointerdown', (e) => { if (e.target.closest('.ypin')) startPinDrag(e, null); });
  front.addEventListener('pointerdown', (e) => { const p = e.target.closest('.ypin'); if (p) startPinDrag(e, p.dataset.id); });
  window.addEventListener('pointermove', (e) => {
    if (!pdrag || e.pointerId !== pdrag.pid) return;
    e.preventDefault();
    placeGhost(pdrag.g, pdrag.gw, e.clientX, e.clientY);
    if (!pdrag.moved && Math.hypot(e.clientX - pdrag.x, e.clientY - pdrag.y) > 5) pdrag.moved = true;
    pinbox.classList.toggle('over', !!pdrag.fromId && inside_(pinbox, e));
    document.body.classList.toggle('aiming', !!targetAt(e.clientX, e.clientY));
  }, { passive: false });
  function endPinDrag(e) {
    if (!pdrag || e.pointerId !== pdrag.pid) return;
    const d = pdrag; pdrag = null;
    d.g.remove(); pinbox.classList.remove('over'); document.body.classList.remove('aiming');
    if (!d.moved) {
      if (d.fromId) { pins = pins.filter(p => p.id !== d.fromId); savePins(); renderPins(); }   // click = take it out
      else { pinbox.classList.remove('nudge'); void pinbox.offsetWidth; pinbox.classList.add('nudge'); }
      return;
    }
    if (d.fromId) pins = pins.filter(p => p.id !== d.fromId);
    const target = e.type === 'pointerup' && targetAt(e.clientX, e.clientY);
    let fresh = null;
    if (target && pins.length < PIN_MAX) {
      const p = toPage(e.clientX, e.clientY);
      fresh = 'p' + Date.now().toString(36);
      pins.push({ id: fresh, t: target.dataset.pin, x: Math.round(p.x), y: Math.round(p.y) });
    }
    savePins(); renderPins(fresh);
  }
  window.addEventListener('pointerup', endPinDrag);
  window.addEventListener('pointercancel', endPinDrag);
  // stop the phone from scrolling while a pin is carried
  document.addEventListener('touchmove', (e) => { if (pdrag) e.preventDefault(); }, { passive: false });

  function flyToPin(id) {
    const go = () => {
      const el = pinEl(id); if (!el) return;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); }, 500);
    };
    if (current) toFront(() => setTimeout(go, 50)); else go();
  }
  $('#pinnedList').addEventListener('click', (e) => {
    const f = e.target.closest('[data-fly]'), x = e.target.closest('[data-unpin]');
    if (x) { pins = pins.filter(p => p.id !== x.dataset.unpin); savePins(); renderPins(); if (!pins.length) closeDDs(); return; }
    if (f) { closeDDs(); flyToPin(f.dataset.fly); }
  });

  /* ---------------- start ---------------- */
  applyLang();
  fit();
  if (location.hash.startsWith('#/')) {
    const m = location.hash.match(/^#\/(\w+)/);
    if (m && (TOPICS[m[1]] || m[1] === 'credits')) { current = m[1]; renderInside(current); front.hidden = true; inside.hidden = false; fit(); }
  }
  document.fonts && document.fonts.ready.then(fit);
}
