/* THE MAYA TIMES (v4) — a real newspaper: fixed pages that turn in 3D.
   Pages: 1 front · 2 about · 3 horses · 4 café · 5 design · 6 art · 7 children · 8 volunteering · 9 contacts · 10 back (photo sources).
   Each leaf of paper holds two pages (front = odd page, back = even page).
   To add a page later: add its renderer to PAGES (keep an even number), and a slug to SLUGS. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------------- language ---------------- */
  const LANGS = ['en', 'de', 'ru', 'es', 'zh'];
  const LOCALE = { en: 'en-GB', de: 'de-DE', ru: 'ru-RU', es: 'es-ES', zh: 'zh-CN' };
  let lang = null;
  try { lang = localStorage.getItem('maya-lang'); } catch (e) {}
  const qlang = new URLSearchParams(location.search).get('lang');   // ?lang=ru opens a language directly
  if (LANGS.includes(qlang)) lang = qlang;
  if (!LANGS.includes(lang)) {
    const nav = (navigator.language || 'en').slice(0, 2);
    lang = LANGS.includes(nav) ? nav : 'en';
  }
  const t = (k) => (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? '';
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const img = (n) => `img/${n}.webp`;

  /* ---------------- content ---------------- */
  /* topic pages. lay 'a' = wide photo on top, lay 'b' = photo column + text column.
     More photos: add names to `more`. Reviews: add "<topic>.reviews": [{"text": "...", "who": "..."}] to i18n/*.json */
  const TOPICS = {
    about:  { page: 2, lay: 'b', hero: 'ht-almaty',    yprint: 'y-botanical', yp: '--x:250px;--y:560px;--w:560px;--r:-5deg', paras: ['about.p1', 'about.p2'], box: 'likes' },
    horses: { page: 3, lay: 'b', hero: 'ht-horses',    yprint: 'y-hooves',    yp: '--x:330px;--y:470px;--w:440px;--r:8deg',  paras: ['horses.p1', 'horses.p2'], insert: 'st-hoof' },
    cafe:   { page: 4, lay: 'a', hero: 'ht-coffee',    yprint: 'y-kettle',    yp: '--x:260px;--y:790px;--w:420px;--r:7deg',  paras: ['cafe.p1', 'cafe.p2'], insert: 'st-jars' },
    design: { page: 5, lay: 'a', hero: 'ht-wireframe', yprint: 'y-botanical', yp: '--x:220px;--y:640px;--w:560px;--r:-4deg', paras: ['design.p1', 'design.p2'], insert: 'st-hand' },
    art:    { page: 6, lay: 'b', hero: 'ht-brushes',   yprint: 'y-horse',     yp: '--x:-40px;--y:560px;--w:620px;--r:-7deg', paras: ['art.p1', 'art.p2', 'art.p3'] },
    kids:   { page: 7, lay: 'a', hero: 'ht-kids',      yprint: 'y-kettle',    yp: '--x:300px;--y:640px;--w:460px;--r:-6deg', paras: ['kids.p1', 'kids.p2'] },
    eco:    { page: 8, lay: 'b', hero: 'ht-rafting',   yprint: 'y-botanical', yp: '--x:260px;--y:600px;--w:520px;--r:5deg',  paras: ['eco.p1', 'eco.p2'], more: ['ht-volunteers'] },
  };
  /* contacts: the tear-off strips (placeholders until Maya sends the real ones) */
  const CONTACTS = [
    { key: 'tab.email',     href: 'mailto:maya@example.com',     value: 'maya@example.com' },
    { key: 'tab.telegram',  href: 'https://t.me/username',       value: '@username' },
    { key: 'tab.instagram', href: 'https://instagram.com/username', value: '@username' },
    { key: 'tab.whatsapp',  href: 'https://wa.me/77000000000',   value: '+7 700 000 00 00' },
    { key: 'tab.behance',   href: 'https://behance.net/username', value: 'behance/username' },
  ];

  let factIndex = 0;
  const fact = () => { const f = t('facts'); return f[factIndex % f.length]; };
  const today = () => new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const tape = (x, r) => `<span class="tape" style="--tx:${x}px;--tr:${r}deg"></span>`;
  const runhead = (p, sec) => `<div class="runhead ${p % 2 ? 'odd' : 'even'}"><span class="rh-pg">${esc(t('page'))} ${p}</span><span class="rh-plate">The Maya Times</span><span class="rh-sec">${esc(sec)}</span></div>`;
  const folio = (p) => `<div class="folio ${p % 2 ? 'odd' : 'even'}"><span>The Maya Times · ${esc(t('date.no'))} · ${esc(t('date.place'))}</span><b>${p}</b></div>`;
  const yprint = (n, st) => `<img class="yprint" src="${img(n)}" alt="" style="${st}">`;
  const likesBox = (r) => `<aside class="box likes" style="--r:${r}deg"><h4>${esc(t('loves.title'))}</h4><p>${esc(t('loves.text'))}</p><h4>${esc(t('hates.title'))}</h4><p>${esc(t('hates.text'))}</p></aside>`;
  const curl = '<span class="curl" aria-hidden="true"></span>';

  function pgFront() {
    const teasers = ['cafe', 'design', 'art', 'kids', 'eco'].map((k, i) =>
      `<a class="teaser" href="#/${k}" style="--r:${[-2.2, 1.6, -1, 2.4, -1.7][i]}deg"><span class="th"><img src="${img(TOPICS[k].hero)}" alt=""></span><b>${esc(t('nav.' + k))}</b><small>${esc(t('page'))} ${TOPICS[k].page}</small></a>`).join('');
    const facts = ['name', 'age', 'city', 'now', 'next'].map(k => `<dt>${esc(t('facts.' + k + '.k'))}</dt><dd>${esc(t('facts.' + k + '.v'))}</dd>`).join('');
    return `<div class="pg pg-front">
      ${yprint('y-horse', '--x:300px;--y:150px;--w:470px;--r:-8deg')}
      ${yprint('y-hooves', '--x:-70px;--y:820px;--w:300px;--r:9deg')}
      <header class="mast">
        <button class="ear" data-act="fact"><span class="ear-k">${esc(t('ear.left.label'))}</span><span class="ear-v fact">${esc(fact())}</span></button>
        <h1 class="nameplate fit"><span class="fit-in">The Maya Times</span></h1>
        <a class="ear" href="#/contact"><span class="ear-k">${esc(t('ear.right.label'))}</span><span class="ear-v">${esc(t('ear.right.text'))}</span></a>
        <div class="dateline"><span>${esc(t('date.no'))}</span><span>${esc(t('date.place'))}</span><span class="today">${esc(today())}</span></div>
      </header>
      <h2 class="mega fit"><span class="fit-in"><span class="swap" tabindex="0"><span class="w1">${esc(t('head.a'))}</span><span class="w2">${esc(t('head.a2'))}</span></span> <span>${esc(t('head.b'))}</span></span></h2>
      <p class="deck">${esc(t('head.deck'))}</p>
      <div class="fgrid">
        <a class="card lead" href="#/horses" style="--r:-2deg">${tape(30, -8)}${tape(240, 6)}
          <figure class="ph"><img src="${img('ht-lead-horse')}" alt=""></figure>
          <div class="kick">${esc(t('nav.horses'))} · ${esc(t('page'))} 3</div>
          <h3>${esc(t('horses.title'))}</h3><p>${esc(t('horses.card'))}</p><span class="more">${esc(t('read'))}</span></a>
        <div class="fcol">
          <a class="card torn" href="#/about" style="--r:3deg">
            <figure class="ph"><img src="${img('ht-almaty')}" alt=""></figure>
            <div class="kick">${esc(t('nav.about'))} · ${esc(t('page'))} 2</div>
            <h3>${esc(t('about.title'))}</h3><p>${esc(t('about.card'))}</p><span class="more">${esc(t('read'))}</span></a>
          <aside class="box facts" style="--r:-2deg"><h4>${esc(t('facts.title'))}</h4><dl>${facts}</dl></aside>
        </div>
      </div>
      <div class="teasers"><div class="tz-h">${esc(t('index.title'))}</div><div class="trow">${teasers}</div></div>
      ${folio(1)}${curl}</div>`;
  }

  function pgTopic(key) {
    const T = TOPICS[key], p = T.page;
    const photo = (n, cap, r, tx) => `<figure class="photo" style="--r:${r}deg">${tape(tx, -4)}<img src="${img(n)}" alt="">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
    const text = `<div class="t-text">${T.paras.map(k => `<p>${esc(t(k))}</p>`).join('')}</div>`;
    const reviews = t(key + '.reviews');
    const rv = Array.isArray(reviews) && reviews.length
      ? `<section class="reviews"><h4>${esc(t('reviews.title'))}</h4>${reviews.map(r => `<blockquote>${esc(r.text)}<cite>${esc(r.who)}</cite></blockquote>`).join('')}</section>` : '';
    const insert = T.insert ? `<img class="insert" src="${img(T.insert)}" alt="">` : '';
    const more = (T.more || []).map(m => photo(m, '', 2, 120)).join('');
    const box = T.box === 'likes' ? likesBox(2.5) : '';
    const body = T.lay === 'a'
      ? `<div class="t-body lay-a">${photo(T.hero, t(key + '.caption'), -1.4, 240)}<div class="t-row">${text}${insert}</div>${more}${box}${rv}</div>`
      : `<div class="t-body lay-b"><div class="t-left">${photo(T.hero, t(key + '.caption'), -1.8, 110)}${more}${insert}</div><div class="t-right">${text}${box}${rv}</div></div>`;
    return `<div class="pg pg-topic">${yprint(T.yprint, T.yp)}${runhead(p, t('nav.' + key))}
      <h2 class="t-head">${esc(t(key + '.title'))}</h2><p class="t-deck">${esc(t(key + '.card'))}</p>${body}${folio(p)}${curl}</div>`;
  }

  function pgContact() {
    const tabs = CONTACTS.map(c => `<a class="tab" target="_blank" rel="noopener" href="${esc(c.href)}"><span class="t"><b>${esc(t(c.key))}</b><small>${esc(c.value)}</small></span></a>`).join('');
    return `<div class="pg pg-contact">${yprint('y-horse', '--x:-90px;--y:600px;--w:640px;--r:-6deg')}${runhead(9, t('nav.contact'))}
      <section class="flyer" style="--r:-2.6deg"><span class="pin"></span>
        <h3 class="flyer-title">${esc(t('contact.title'))}</h3>
        <figure class="ph"><img src="${img('ht-horse-head')}" alt=""></figure>
        <p class="flyer-text">${esc(t('contact.text'))}</p>
        <div class="tabs">${tabs}</div>
      </section>
      ${likesBox(3)}
      <button class="ear fact-ear" data-act="fact" style="--r:-3deg"><span class="ear-k">${esc(t('ear.left.label'))}</span><span class="ear-v fact">${esc(fact())}</span></button>
      ${folio(9)}${curl}</div>`;
  }

  function pgBack() {
    const list = (window.CREDITS || []).map(c =>
      `<li><a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.title)}</a> — ${c.creator ? esc(c.creator) + ', ' : ''}${esc((c.license || '').toUpperCase())}</li>`).join('');
    return `<div class="pg pg-back">${yprint('y-botanical', '--x:-60px;--y:610px;--w:840px;--r:-4deg')}${runhead(10, t('credits.link'))}
      <h2 class="t-head">${esc(t('credits.title'))}</h2><p class="t-deck">${esc(t('credits.text'))}</p>
      <ol class="credits">${list}</ol>
      <div class="the-end"><span class="end-plate">The Maya Times</span><span class="end-rule"></span><span class="end-t">${esc(t('end'))}</span></div>
      ${folio(10)}${curl}</div>`;
  }

  const PAGES = [pgFront, () => pgTopic('about'), () => pgTopic('horses'), () => pgTopic('cafe'), () => pgTopic('design'),
    () => pgTopic('art'), () => pgTopic('kids'), () => pgTopic('eco'), pgContact, pgBack];
  const SLUGS = { 2: 'about', 3: 'horses', 4: 'cafe', 5: 'design', 6: 'art', 7: 'kids', 8: 'eco', 9: 'contact', 10: 'credits' };
  const PAGE_OF = Object.fromEntries(Object.entries(SLUGS).map(([p, s]) => [s, +p]));
  const NP = PAGES.length, L = NP / 2;          // pages, leaves
  const PW = 720, PH = 1040;                     // one page, in book pixels
  const NSEG = 6, SW = PW / NSEG;                // a turning page bends in 6 strips
  const BEND = 34;                               // how much a turning page curls (degrees)

  /* ---------------- the book ---------------- */
  const stage = $('#stage'), cam = $('#cam'), tilt = $('#tilt'), book = $('#book');
  const edgeL = $('#edgeL'), edgeR = $('#edgeR');
  const leaves = [];
  for (let i = 0; i < L; i++) {
    const lf = document.createElement('div');
    lf.className = 'leaf';
    lf.innerHTML = '<div class="face f"></div><div class="face b"></div>';
    book.appendChild(lf); leaves.push(lf);
  }

  function tornPolygon(teeth) {
    const j = (m) => (Math.random() * m).toFixed(2), p = [];
    for (let i = 0; i <= teeth; i++) p.push(`${(i / teeth * 100).toFixed(2)}% ${j(1.6)}%`);
    for (let i = 0; i <= teeth; i++) p.push(`${(100 - j(1.8)).toFixed(2)}% ${(i / teeth * 100).toFixed(2)}%`);
    for (let i = teeth; i >= 0; i--) p.push(`${(i / teeth * 100).toFixed(2)}% ${(100 - j(1.6)).toFixed(2)}%`);
    for (let i = teeth; i >= 0; i--) p.push(`${j(1.8)}% ${(i / teeth * 100).toFixed(2)}%`);
    return `polygon(${p.join(',')})`;
  }
  // shrink big one-line titles until they fit their page
  function fitText() {
    $$('.fit', book).forEach(el => {
      el.style.fontSize = '';
      const inner = el.querySelector('.fit-in');
      let fs = parseFloat(getComputedStyle(el).fontSize), n = 0;
      const room = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2;
      while (inner.offsetWidth * 1.03 > room && fs > 24 && n++ < 60) { fs -= 2; el.style.fontSize = fs + 'px'; }
    });
  }
  function renderPages() {
    leaves.forEach((lf, i) => {
      lf.children[0].innerHTML = PAGES[2 * i]();
      lf.children[1].innerHTML = PAGES[2 * i + 1]();
    });
    $$('.torn', book).forEach(el => { el.style.clipPath = tornPolygon(40); });
    fitText();
  }

  /* state: cur = how many leaves are turned to the left (0 = closed on the front page, L = closed on the back) */
  let cur = 0, view = 1, single = false, busy = false;

  const zOf = (i, turned) => turned ? 0.6 + i * 0.6 : (L - i) * 0.6;
  function rest() {
    leaves.forEach((lf, i) => {
      const turned = i < cur;
      lf.classList.remove('flipping');
      lf.style.transform = turned ? `translateZ(${zOf(i, true)}px) rotateY(-180deg)` : `translateZ(${zOf(i, false)}px)`;
      lf.style.zIndex = turned ? i + 1 : L - i + 1;
      lf.children[0].classList.toggle('live', i === cur);
      lf.children[1].classList.toggle('live', i === cur - 1);
    });
    edges(cur);
    updateUI();
  }
  // the paper edges under the open pages show how thick each side is
  function stack(n, d) {
    const a = [];
    for (let k = 1; k < n; k++) a.push(`${d * k * 1.5}px ${k * 1.2}px 0 ${k % 2 ? '#e6dfcd' : '#cfc6b0'}`);
    a.push(`${d * 8}px 18px 34px rgba(60,45,20,.24)`, `0 2px 4px rgba(60,45,20,.18)`);
    return a.join(',');
  }
  function edges(c) {
    edgeL.style.display = c > 0 ? '' : 'none'; edgeR.style.display = c < L ? '' : 'none';
    edgeL.style.boxShadow = stack(c, -1); edgeR.style.boxShadow = stack(L - c, 1);
  }

  /* ---------------- a turning page (bends like paper) ---------------- */
  function startFlip(i, j) {
    const lf = leaves[i], front = lf.children[0], back = lf.children[1];
    const chain = document.createElement('div'); chain.className = 'chain';
    let parent = chain; const segs = [];
    const clip = (face, off, side) => {
      const c = document.createElement('div'); c.className = 'sclip ' + side;
      const k = face.cloneNode(true); k.classList.remove('live'); k.style.left = off + 'px';
      const sh = document.createElement('i'); sh.className = 'shd';
      c.append(k, sh); return { c, sh };
    };
    for (let s = 0; s < NSEG; s++) {
      const seg = document.createElement('div'); seg.className = 'seg';
      seg.style.left = (s ? SW : 0) + 'px'; seg.style.width = SW + 'px';
      const f = clip(front, -s * SW, 'f'), b = clip(back, -(PW - (s + 1) * SW), 'b');
      seg.append(f.c, b.c); parent.appendChild(seg); parent = seg;
      segs.push({ seg, f: f.sh, b: b.sh });
    }
    lf.appendChild(chain);
    lf.classList.add('flipping');
    lf.style.transform = `translateZ(${L * 0.6 + 3 + j * 0.4}px)`;
    lf.style.zIndex = 50 + j;
    const drop = document.createElement('div'); drop.className = 'drop'; book.appendChild(drop);
    return { i, lf, chain, segs, drop, j };
  }
  // k: 0 = page lies on the right, 1 = page lies on the left. fwd: which way it is moving (the free edge leads)
  function setFlip(F, k, fwd) {
    const A = -180 * k, b = Math.sin(Math.PI * k) * BEND;
    let prev = 0, xe = 0;
    F.segs.forEach((g, s) => {
      const u = s / (NSEG - 1);
      let th = A + (fwd ? 1 : -1) * b * (1 - 2 * u);
      th = Math.max(-180, Math.min(0, th));
      g.seg.style.transform = `rotateY(${(th - prev).toFixed(2)}deg)`; prev = th;
      const c = Math.cos(th * Math.PI / 180);
      xe += SW * c;
      g.f.style.opacity = ((1 - Math.max(0, c)) * 0.5 + 0.02).toFixed(3);
      g.b.style.opacity = ((1 - Math.max(0, -c)) * 0.5 + 0.02).toFixed(3);
    });
    const lift = Math.sin(Math.PI * k);
    F.drop.style.opacity = (lift * 0.95).toFixed(3);
    F.drop.style.transform = `translate3d(${(PW + xe).toFixed(1)}px,0,${(L * 0.6 + 1.5).toFixed(1)}px) scaleX(${xe >= 0 ? 1 : -1}) scaleX(${(0.4 + lift).toFixed(3)})`;
  }
  function endFlip(F) { F.chain.remove(); F.drop.remove(); }

  /* ---------------- the camera (zoom and move) ---------------- */
  let s = 1, cx = PW, cy = PH / 2, fitS = 1, anim = 0;
  let mx = 0, my = 0;
  const sw = () => stage.clientWidth, sh = () => stage.clientHeight;
  const bottomPad = () => single ? 64 : 34;
  const vc = () => ({ x: sw() / 2, y: (sh() - bottomPad()) / 2 + (single ? 6 : 4) });
  const focusFor = (c, v) => single ? (v % 2 ? PW * 1.5 : PW * 0.5) : (c === 0 ? PW * 1.5 : c === L ? PW * 0.5 : PW);
  const zoomed = () => s > fitS * 1.03;
  function area() {
    if (single) return view % 2 ? [PW, 2 * PW] : [0, PW];
    return cur === 0 ? [PW, 2 * PW] : cur === L ? [0, PW] : [0, 2 * PW];
  }
  function layout() {
    const W = sw(), H = sh();
    const was = single;
    single = W < 760 || W / H < 1.05;
    if (single !== was) view = single ? (cur === 0 ? 1 : cur === L ? NP : 2 * cur) : view;
    document.body.classList.toggle('single', single);
    fitS = single ? Math.min((W - 18) / PW, (H - bottomPad() - 14) / PH) : Math.min((W - 170) / (2 * PW), (H - bottomPad() - 26) / PH);
    if (!zoomed() || single !== was) { s = fitS; cx = focusFor(cur, view); cy = PH / 2; }
    clamp(); draw();
  }
  function clamp() {
    s = Math.max(fitS, Math.min(fitS * 3.4, s));
    if (s <= fitS * 1.001) { s = fitS; return; }
    const hw = sw() / 2 / s, hh = (sh() - bottomPad()) / 2 / s, m = 40 / s;
    const [a0, a1] = area();
    let lo = a0 - m + hw, hi = a1 + m - hw; cx = lo > hi ? (a0 + a1) / 2 : Math.min(hi, Math.max(lo, cx));
    lo = -m + hh; hi = PH + m - hh; cy = lo > hi ? PH / 2 : Math.min(hi, Math.max(lo, cy));
  }
  function draw() {
    const c = vc();
    cam.style.transform = `translate(${(c.x - cx * s).toFixed(2)}px,${(c.y - cy * s).toFixed(2)}px) scale(${s.toFixed(4)})`;
    cam.style.perspectiveOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
    tilt.style.transformOrigin = `${cx.toFixed(1)}px ${(PH / 2).toFixed(1)}px`;
    tilt.style.transform = zoomed() || single ? 'none' : `rotateX(${(4 - my * 3).toFixed(2)}deg) rotateY(${(mx * 4).toFixed(2)}deg)`;
    stage.classList.toggle('zoomed', zoomed());
  }
  const ease = (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const easeTurn = (k) => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  function camTo(ns, ncx, ncy, ms = 500) {
    cancelAnimationFrame(anim);
    const s0 = s, x0 = cx, y0 = cy, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = ease(k);
      s = s0 + (ns - s0) * e; cx = x0 + (ncx - x0) * e; cy = y0 + (ncy - y0) * e; draw();
      if (k < 1) anim = requestAnimationFrame(step); else { clamp(); draw(); }
    };
    anim = requestAnimationFrame(step);
  }
  function zoomAt(px, py, ns) {
    const c = vc(), r = stage.getBoundingClientRect();
    px -= r.left; py -= r.top;
    const bx = (px - (c.x - cx * s)) / s, by = (py - (c.y - cy * s)) / s;
    ns = Math.max(fitS, Math.min(fitS * 3.4, ns));
    s = ns; cx = (c.x - px) / s + bx; cy = (c.y - py) / s + by;
    if (s <= fitS * 1.001) { cx = focusFor(cur, view); cy = PH / 2; }
    clamp(); draw();
  }
  const fitView = (ms) => camTo(fitS, focusFor(cur, view), PH / 2, ms);

  /* ---------------- turning pages ---------------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function turnTo(target, v, done) {
    if (busy) return;
    target = Math.max(0, Math.min(L, target));
    if (target === cur) { view = v; fitView(450); updateUI(); return done && done(); }
    busy = true; cancelAnimationFrame(anim); hideHint();
    const fwd = target > cur, idx = [];
    if (fwd) for (let i = cur; i < target; i++) idx.push(i); else for (let i = cur - 1; i >= target; i--) idx.push(i);
    const n = idx.length, dur = reduce ? 1 : n > 1 ? 820 : 1150, stag = reduce ? 0 : 170, total = dur + stag * (n - 1);
    const s0 = s, x0 = cx, y0 = cy, x1 = focusFor(target, v);
    const flips = idx.map((i, j) => startFlip(i, j));
    edges(fwd ? cur : target);
    flips.forEach(F => setFlip(F, fwd ? 0 : 1, fwd));
    const t0 = performance.now();
    const step = (now) => {
      const el = now - t0;
      flips.forEach((F, j) => {
        const k = easeTurn(Math.min(1, Math.max(0, (el - j * stag) / dur)));
        setFlip(F, fwd ? k : 1 - k, fwd);
      });
      const e = ease(Math.min(1, el / total));
      s = s0 + (fitS - s0) * e; cx = x0 + (x1 - x0) * e; cy = y0 + (PH / 2 - y0) * e; draw();
      if (el < total) anim = requestAnimationFrame(step);
      else {
        flips.forEach(endFlip); cur = target; view = v; busy = false; rest(); draw();
        if (done) done();
      }
    };
    anim = requestAnimationFrame(step);
  }
  function pageToState(p) { p = Math.max(1, Math.min(NP, p)); return { c: Math.floor(p / 2), v: p }; }
  function goToPage(p, push) {
    const { c, v } = pageToState(p);
    const vv = single ? v : (c === 0 ? 1 : 2 * c);
    turnTo(c, vv);
    setHash(single ? v : p, push);
  }
  function next() {
    if (busy) return;
    if (single) { if (view < NP) goToPage(view + 1); }
    else if (cur < L) goToPage(2 * (cur + 1));
  }
  function prev() {
    if (busy) return;
    if (single) { if (view > 1) goToPage(view - 1); }
    else if (cur > 0) goToPage(cur - 1 === 0 ? 1 : 2 * (cur - 1));
  }
  function setHash(p) {
    const h = SLUGS[p] ? '#/' + SLUGS[p] : '#/';
    if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
  }
  function route() {
    const m = location.hash.match(/^#\/(\w+)/);
    const p = (m && PAGE_OF[m[1]]) || 1;
    const { c, v } = pageToState(p);
    if (single ? (v !== view || c !== cur) : c !== cur) {
      if (busy) { setTimeout(route, 200); return; }
      turnTo(c, single ? v : (c === 0 ? 1 : 2 * c));
    } else if (zoomed()) fitView(450);
  }
  window.addEventListener('hashchange', route);

  /* ---------------- dragging a page / moving / zooming ---------------- */
  const pts = new Map();
  let g = null, moved = false;
  const bookX = (clientX) => { const c = vc(), r = stage.getBoundingClientRect(); return (clientX - r.left - (c.x - cx * s)) / s; };
  const interactive = (el) => el.closest('a, button, .swap');
  function edgeZone(clientX) {
    const bx = bookX(clientX), z = 70;
    if (single) return null;
    if (cur < L && bx > 2 * PW - z && bx < 2 * PW + 10) return 'next';
    if (cur > 0 && bx < z && bx > -10) return 'prev';
    return null;
  }
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      if (g && g.F) return;
      g = { type: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), s0: s }; moved = true; return;
    }
    cancelAnimationFrame(busy ? 0 : anim);
    g = { type: 'pending', x0: e.clientX, y0: e.clientY, cx0: cx, cy0: cy, edge: edgeZone(e.clientX), lx: e.clientX, lt: performance.now(), vx: 0 };
    moved = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId) || !g) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.type === 'pinch') {
      if (pts.size < 2) return;
      const [a, b] = [...pts.values()];
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, g.s0 * Math.hypot(a.x - b.x, a.y - b.y) / g.d); hideHint(); return;
    }
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0, now = performance.now();
    g.vx = 0.7 * g.vx + 0.3 * ((e.clientX - g.lx) / Math.max(1, now - g.lt)); g.lx = e.clientX; g.lt = now;
    if (g.type === 'pending') {
      if (Math.hypot(dx, dy) < 7) return;
      moved = true; hideHint();
      const horiz = Math.abs(dx) > Math.abs(dy) * 1.1;
      if (!busy && !single && horiz && (!zoomed() || g.edge)) {
        const fwd = dx < 0;
        if (fwd ? cur < L : cur > 0) {
          g.type = 'flip'; g.fwd = fwd; g.i = fwd ? cur : cur - 1;
          busy = true; cancelAnimationFrame(anim);
          g.s0 = s; g.cx0 = cx; g.cy0 = cy;
          g.F = startFlip(g.i, 0); edges(fwd ? cur : cur - 1); setFlip(g.F, fwd ? 0 : 1, fwd);
          stage.classList.add('dragging');
        } else g.type = 'none';
      } else if (single && !zoomed() && horiz) g.type = 'swipe';
      else if (zoomed()) { g.type = 'pan'; stage.classList.add('dragging'); }
      else g.type = 'none';
    }
    if (g.type === 'pan') { cx = g.cx0 - dx / s; cy = g.cy0 - dy / s; clamp(); draw(); }
    if (g.type === 'flip') {
      const k = Math.max(0, Math.min(1, (g.fwd ? -dx : dx) / (PW * s * 1.25)));
      g.k = k;
      setFlip(g.F, g.fwd ? k : 1 - k, g.fwd);
      // the camera slides along when the cover opens or closes
      const target = g.fwd ? cur + 1 : cur - 1, x1 = focusFor(target, 0), e2 = k;
      s = g.s0 + (fitS - g.s0) * e2; cx = g.cx0 + (x1 - g.cx0) * e2; cy = g.cy0 + (PH / 2 - g.cy0) * e2; draw();
    }
  });
  function finishDrag() {
    const F = g.F, fwd = g.fwd, k0 = g.k || 0;
    const fling = (fwd ? -g.vx : g.vx) > 0.35;
    const complete = k0 > 0.45 || (k0 > 0.06 && fling);
    const k1 = complete ? 1 : 0, ms = reduce ? 1 : Math.max(180, 900 * Math.abs(k1 - k0));
    const target = complete ? (fwd ? cur + 1 : cur - 1) : cur;
    const s0 = s, x0 = cx, y0 = cy, x1 = focusFor(target, 0), t0 = performance.now();
    const step = (now) => {
      const r = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - r, 3);
      const k = k0 + (k1 - k0) * e;
      setFlip(F, fwd ? k : 1 - k, fwd);
      s = s0 + (fitS - s0) * e; cx = x0 + (x1 - x0) * e; cy = y0 + (PH / 2 - y0) * e; draw();
      if (r < 1) anim = requestAnimationFrame(step);
      else {
        endFlip(F); cur = target; view = cur === 0 ? 1 : 2 * cur; busy = false; rest(); draw();
        setHash(view);
      }
    };
    anim = requestAnimationFrame(step);
  }
  const endPtr = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (!g) return;
    if (g.type === 'pinch') { if (pts.size === 0) g = null; return; }
    if (pts.size > 0) return;
    if (g.type === 'flip') finishDrag();
    else if (g.type === 'swipe') { const dx = e.clientX - g.x0; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); }
    stage.classList.remove('dragging');
    g = null;
    setTimeout(() => { moved = false; }, 0);
  };
  window.addEventListener('pointerup', endPtr);
  window.addEventListener('pointercancel', endPtr);

  // clicks: a drag is not a click; the outer edge of a page turns it
  stage.addEventListener('click', (e) => {
    if (moved || busy) { e.preventDefault(); e.stopPropagation(); return; }
    const f = e.target.closest('[data-act="fact"]');
    if (f) { factIndex++; $$('.fact', book).forEach(el => { el.textContent = fact(); }); return; }
    const tab = e.target.closest('.tab');
    if (tab) { tab.classList.add('torn'); setTimeout(() => tab.classList.remove('torn'), 5000); return; }
    if (interactive(e.target)) return;
    const z = e.target.closest('.curl') ? (e.target.closest('.face.f') ? 'next' : 'prev') : edgeZone(e.clientX);
    if (z === 'next') next(); else if (z === 'prev') prev();
  }, true);
  stage.addEventListener('dblclick', (e) => {
    if (interactive(e.target)) return;
    if (zoomed()) { fitView(450); return; }
    const c = vc(), r = stage.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top, ns = fitS * 2.2;
    const bx = (px - (c.x - cx * s)) / s, by = (py - (c.y - cy * s)) / s;
    const ncx = bx + (c.x - px) / ns * 0.35, ncy = by + (c.y - py) / ns * 0.35;
    const s0 = s, x0 = cx, y0 = cy; s = ns; cx = ncx; cy = ncy; clamp();
    const tcx = cx, tcy = cy; s = s0; cx = x0; cy = y0;
    camTo(ns, tcx, tcy, 450);
  });
  stage.addEventListener('wheel', (e) => {
    e.preventDefault(); if (busy) return; cancelAnimationFrame(anim); hideHint();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    zoomAt(e.clientX, e.clientY, s * Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0016)));
  }, { passive: false });
  // the paper leans a little towards the mouse
  stage.addEventListener('mousemove', (e) => {
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    if (!busy && !(g && g.type !== 'pending')) {
      draw();
      stage.style.cursor = !interactive(e.target) && (edgeZone(e.clientX) || e.target.closest('.curl')) ? 'pointer' : '';
    }
  });
  stage.addEventListener('mouseleave', () => { mx = 0; my = 0; if (!busy) draw(); });

  $('#prevBtn').addEventListener('click', prev);
  $('#nextBtn').addEventListener('click', next);
  const zoomBy = (f) => { const r = stage.getBoundingClientRect(); const c = vc(); const ns = Math.max(fitS, Math.min(fitS * 3.4, s * f));
    if (ns <= fitS * 1.001) return fitView(350);
    const s0 = s, x0 = cx, y0 = cy; zoomAt(r.left + c.x, r.top + c.y, ns); const tx = cx, ty = cy; s = s0; cx = x0; cy = y0; camTo(ns, tx, ty, 350); };
  $('#zIn').addEventListener('click', () => zoomBy(1.4));
  $('#zOut').addEventListener('click', () => zoomBy(1 / 1.4));
  $('#zFit').addEventListener('click', () => fitView(400));
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); prev(); }
    else if (k === '+' || k === '=') zoomBy(1.3);
    else if (k === '-') zoomBy(1 / 1.3);
    else if (k === '0' || k === 'Escape') fitView(400);
    else if (k === 'Home') goToPage(1);
    else if (k === 'End') goToPage(NP);
  });
  // touch: tap the big headline to see "Maya"
  book.addEventListener('touchend', (e) => { const sw2 = e.target.closest('.swap'); if (sw2 && !moved) sw2.classList.toggle('alt'); });

  /* ---------------- bar, page number, hint ---------------- */
  function visiblePages() {
    if (single) return [view];
    return cur === 0 ? [1] : cur === L ? [NP] : [2 * cur, 2 * cur + 1];
  }
  function updateUI() {
    const vis = visiblePages();
    $$('#barLinks a').forEach(a => a.classList.toggle('on', vis.includes(+a.dataset.p)));
    $('#pageno').textContent = `${t('page')} ${vis.join('–')} / ${NP}`;
    $('#prevBtn').disabled = single ? view <= 1 : cur <= 0;
    $('#nextBtn').disabled = single ? view >= NP : cur >= L;
  }
  const hint = $('#hint');
  function hideHint() { hint.classList.add('gone'); }
  setTimeout(hideHint, 8000);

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
    document.body.classList.toggle('ru', lang === 'ru');
    if (lang === 'zh') { loadChineseFonts(); setTimeout(fitText, 1500); }
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
    $$('#langBtn b').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
    hint.textContent = t(matchMedia('(pointer: coarse)').matches ? 'hint.touch' : 'hint');
    renderPages();
    updateUI();
  }
  $('#langBtn').addEventListener('click', () => {
    if (busy) return;
    lang = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
    try { localStorage.setItem('maya-lang', lang); } catch (e) {}
    applyLang();
  });
  window.addEventListener('resize', layout);

  /* ---------------- start ---------------- */
  applyLang();
  {
    const m = location.hash.match(/^#\/(\w+)/);
    const p = (m && PAGE_OF[m[1]]) || 1;
    layout();
    const st = pageToState(p);
    cur = st.c; view = single ? st.v : (cur === 0 ? 1 : 2 * cur);
    rest(); layout(); s = fitS; cx = focusFor(cur, view); cy = PH / 2; draw();
  }
  if (document.fonts) document.fonts.ready.then(fitText);
  window.addEventListener('load', fitText);
  // the newspaper lands on the desk
  requestAnimationFrame(() => requestAnimationFrame(() => book.classList.remove('enter')));

  // for tests: ?flip=0.4 freezes the first page half-turned
  const fq = new URLSearchParams(location.search).get('flip');
  if (fq) { const F = startFlip(cur, 0); edges(cur); setFlip(F, +fq, true); busy = true; }
}
