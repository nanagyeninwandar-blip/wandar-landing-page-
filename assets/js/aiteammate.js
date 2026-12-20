// Wandar — AI Teammates landing page
(function () {
  // ── Nav (no animations): dropdowns open on hover via CSS; click/keyboard toggles too. Burger shows the mobile menu. ──
  var nav = document.getElementById('nav');
  var navItems = nav.querySelectorAll('.nav__item');
  function closeDrops() { navItems.forEach(function (i) { i.classList.remove('is-open'); i.querySelector('.nav__link').setAttribute('aria-expanded', 'false'); }); }
  navItems.forEach(function (item) {
    var btn = item.querySelector('.nav__link');
    btn.addEventListener('click', function () {
      var open = item.classList.contains('is-open'); closeDrops();
      if (!open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav__item')) closeDrops(); });
  var burger = document.getElementById('burger'), mMenu = document.getElementById('mobile-menu');
  function setMenu(open) { if (open) document.documentElement.style.setProperty('--nav-b', Math.max(0, document.getElementById('nav').getBoundingClientRect().bottom) + 'px'); mMenu.hidden = !open; document.documentElement.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open ? 'true' : 'false'); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  burger.addEventListener('click', function () { setMenu(mMenu.hidden); });
  mMenu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrops(); setMenu(false); } });

  // ── Hero impact cards: on mobile they're a swipe carousel — dots track / jump between cards ──
  var iTrack = document.getElementById('impactTrack');
  var iDots = document.getElementById('impactDots');
  var iCards = iTrack.querySelectorAll('.impact__card');
  iCards.forEach(function (c, k) {
    var d = document.createElement('button');
    d.type = 'button'; d.tabIndex = -1; d.setAttribute('aria-label', 'Show card ' + (k + 1));
    d.addEventListener('click', function () { iTrack.scrollTo({ left: c.offsetLeft - iTrack.offsetLeft - 24, behavior: 'smooth' }); });
    iDots.appendChild(d);
  });
  function syncDots() {
    var best = 0, min = Infinity;
    iCards.forEach(function (c, k) {
      var dist = Math.abs(c.getBoundingClientRect().left - iTrack.getBoundingClientRect().left - 24);
      if (dist < min) { min = dist; best = k; }
    });
    iDots.querySelectorAll('button').forEach(function (d, k) { d.classList.toggle('on', k === best); });
  }
  iTrack.addEventListener('scroll', syncDots, { passive: true }); syncDots();

  // ── Meet your new team: arrow buttons scroll the card track ──
  var track = document.getElementById('teamTrack');
  var btns = document.querySelectorAll('.team__nav .circ');
  function step() { var c = track.querySelector('.tm'); return c ? c.offsetWidth + 16 : 340; }
  function syncBtns() {
    btns[0].disabled = track.scrollLeft < 4;
    btns[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () { track.scrollBy({ left: step() * +b.dataset.dir, behavior: 'smooth' }); });
  });
  track.addEventListener('scroll', syncBtns, { passive: true });
  window.addEventListener('resize', syncBtns); syncBtns();

  // ── Meet your new team: "And many more…" lengthens the card to show every job it can do ──
  document.querySelectorAll('.tm__more').forEach(function (b) {
    b.addEventListener('click', function () { var c = b.closest('.tm'), open = c.classList.toggle('is-open'); b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.textContent = open ? 'Show less' : 'And many more…'; });
  });


  // ── Founder note: signature "writes" itself in when the card comes into view ──
  var founder = document.querySelector('.founder');
  if (founder) {
    // split the name into letters so each one is "written" in turn
    var sig = founder.querySelector('.founder__sig');
    if (sig) {
      var name = sig.textContent;
      sig.setAttribute('role', 'img'); sig.setAttribute('aria-label', name);
      sig.innerHTML = name.split('').map(function (ch, k) {
        return '<span aria-hidden="true" style="--i:' + k + '">' + (ch === ' ' ? ' ' : ch) + '</span>';
      }).join('');
    }
    if ('IntersectionObserver' in window) {
      var fo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { founder.classList.add('is-signed'); fo.disconnect(); } });
      }, { threshold: .45 });
      fo.observe(founder);
    } else founder.classList.add('is-signed');
  }

  // ── Hero stage: the selected teammate stands on the right and works through real jobs ──
  var stage = document.getElementById('heroStage');
  if (stage) {
    var MATES = {
      sales: { name: 'Sales Rep', alt: 'The AI Sales Rep', jobs: [
        ['Replying to a new enquiry', 'WhatsApp · 23:42', 'type'],
        ['Answering “Is August a good time?”', 'Website chat', 'nod'],
        ['Enquiry note shared with James', 'Expert invited', 'wave'] ] },
      marketing: { name: 'Marketing Rep', alt: 'The AI Marketing Rep', jobs: [
        ['Drafting a new FAQ', 'Private vs shared game drives', 'type'],
        ['Kenya email scheduled', 'Thu 10:00 · 1,240 subscribers', 'hop'],
        ['Drafting a reply to a review', 'Google · 4 stars', 'nod'] ] },
      ops: { name: 'Business Ops Rep', alt: 'The AI Business Ops Rep', jobs: [
        ['Sorting 32 new emails', 'Inbox today', 'type'],
        ['Supplier invoice filed', 'Payment tracker updated', 'nod'],
        ['Park permit reminder sent', 'Due Friday', 'wave'] ] },
      guest: { name: 'Guest Care Rep', alt: 'The AI Guest Care Rep', jobs: [
        ['Sending a packing list', 'Departs in 12 days', 'type'],
        ['Checking in on day two', 'Serengeti · family of four', 'wave'],
        ['Welcoming guests home', 'Asking for a review', 'hop'] ] },
      growth: { name: 'Growth Rep', alt: 'The AI Growth Rep', jobs: [
        ['Following up on a quiet quote', 'Tanzania · sent 9 days ago', 'type'],
        ['Traveler is still interested', 'Quote back in play', 'hop'],
        ['Return trip idea for past guests', 'Repeat customers', 'nod'] ] }
    };
    var order = ['sales', 'marketing', 'ops', 'guest', 'growth'];
    var sImg = document.getElementById('stageImg'), sChar = stage.querySelector('.stage__char');
    var avs = [].slice.call(document.querySelectorAll('.hero__av'));
    var stReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cur = 'sales', job = 0, jobTimer = null, mateTimer = null;
    // animated pose loops (GIF) replace the still + CSS motion as they arrive; the rest use the still image
    var ANIM = { sales: 'assets/images/staging/Greeno%20Pose%20Animation%20Smooth.webp', marketing: 'assets/images/staging/Purply%20Pose%20Animation%20Smooth.webp', guest: 'assets/images/staging/Sunny%20Animation%20Smooth.webp', ops: 'assets/images/staging/Blu%20Animation%20Smooth.webp', growth: 'assets/images/staging/Beano%20Animation%20Smooth.webp' };
    var DUR = { sales: 5040, marketing: 4950, guest: 4800, ops: 5040, growth: 5040 };   // each GIF's real length (ms)
    function srcFor(k) { return ANIM[k] || 'assets/images/stage-' + k + '.webp'; }
    function preloadNext(k) { var im = new Image(); im.src = srcFor(order[(order.indexOf(k) + 1) % order.length]); }   // fetch only the next pose, while the current one plays
    function setMotion(m) { sChar.className = 'stage__char' + (stReduce || ANIM[cur] ? '' : ' m-' + m); }
    function showJob(i) {
      setMotion(MATES[cur].jobs[i][2]);
    }
    function showMate(k, auto, first) {
      cur = k; job = 0;
      avs.forEach(function (b) { var on = b.dataset.mate === k; b.classList.remove('is-on'); if (on) { b.style.setProperty('--gif', (DUR[k] || 6000) + 'ms'); void b.offsetWidth; b.classList.add('is-on'); } b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      if (first) { sChar.dataset.mate = k; sImg.alt = MATES[k].alt; showJob(0); }   // first load: the pose is already in the page, show it straight away
      else { sImg.classList.add('is-out'); setMotion('bob'); }
      if (!first) setTimeout(function () { sImg.classList.add('is-in'); sImg.classList.remove('is-out'); sImg.src = srcFor(k); sChar.dataset.mate = k; sImg.alt = MATES[k].alt; void sImg.offsetWidth; sImg.classList.remove('is-in'); showJob(0); }, 320);   // side step: out to the left, in from the right
      clearInterval(jobTimer); clearTimeout(mateTimer);
      if (!first) preloadNext(k);
      jobTimer = setInterval(function () { job = (job + 1) % MATES[cur].jobs.length; showJob(job); }, 3200);
      mateTimer = setTimeout(function () { showMate(order[(order.indexOf(k) + 1) % order.length], true); }, 320 + (DUR[k] || 6000));   // moves on when the GIF ends
      if (first) {   // first load: the page opens on a light still of frame one; the animated pose replaces it once downloaded, and the clock starts then
        clearTimeout(mateTimer);
        var a = new Image();
        a.onload = function () { if (cur !== k) return; sImg.src = srcFor(k); preloadNext(k); clearTimeout(mateTimer); mateTimer = setTimeout(function () { showMate(order[(order.indexOf(k) + 1) % order.length], true); }, DUR[k] || 6000); };
        var go = function () { a.src = srcFor(k); };   // after the page has loaded, so the first paint isn't waiting on it
        if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
      }
    }
    avs.forEach(function (b) { b.addEventListener('click', function () { showMate(b.dataset.mate, false); }); });
    showMate('sales', true, true);
  }
})();

/* ── "See more … become possible" (#wishFlow): scales the 1200px stage to fit and draws the static lines — one from every wishlist tile into the Wandar node and one from the node down into the possibility cards ── */
(function () {
  var flow = document.getElementById('wishFlow');
  if (!flow) return;
  var stage = flow.querySelector('.wish__stage');
  var svg = flow.querySelector('.wish__lines');
  var node = flow.querySelector('.wish__node');
  var field = flow.querySelector('.wish__field');
  var NS = 'http://www.w3.org/2000/svg';
  var W = 1200;
  var desk = window.matchMedia('(min-width: 980px)');

  function make(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function grad(defs, id, y1, y2, stops) {
    var g = make('linearGradient', { id: id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: y1, x2: 0, y2: y2 }, defs);
    stops.forEach(function (st) {
      var o = Math.max(0, Math.min(1, (st[0] - y1) / (y2 - y1)));
      make('stop', { offset: o.toFixed(4), 'stop-color': st[1], 'stop-opacity': st[2] }, g);
    });
  }

  // a short bright dash that keeps travelling along a line (CSS animation .wish__pulse)
  function pulse(d, delay) {
    make('path', { d: d, pathLength: 1, 'class': 'wish__pulse', style: 'animation-delay:' + delay.toFixed(2) + 's' }, svg);
  }

  function draw() {
    svg.textContent = '';
    // phones: the stage is not scaled; the same lines are drawn over the stacked layout
    var mobile = !desk.matches, s, H, VW;
    if (!mobile && flow.classList.contains('is-v')) {   // desktop, side by side: no scaling; curves from every wish into the node and out to every possibility
      flow.style.height = ''; flow.style.removeProperty('--s');
      svg.setAttribute('viewBox', '0 0 ' + stage.clientWidth + ' ' + stage.offsetHeight);
      drawSide(); return;
    }
    if (mobile) { flow.style.height = ''; flow.style.removeProperty('--s'); s = 1; VW = stage.clientWidth; H = stage.offsetHeight; }
    else {
      s = Math.min(1, flow.clientWidth / W);
      flow.style.setProperty('--s', s);
      H = stage.offsetHeight;
      flow.style.height = (H * s) + 'px';
      VW = W;
    }
    svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + H);
    var base = stage.getBoundingClientRect();
    function box(el) { var r = el.getBoundingClientRect(); return { x: (r.left - base.left) / s, y: (r.top - base.top) / s, w: r.width / s, h: r.height / s }; }
    var n = box(node), fd = box(field);
    var cx = n.x + n.w / 2, ny = n.y + 8, nb = n.y + n.h - 8;
    var tiles = Array.prototype.map.call(flow.querySelectorAll('.wish__tiles li'), box);
    var top = Math.min.apply(null, tiles.map(function (t) { return t.y + t.h + 8; }));
    var defs = make('defs', {}, svg);
    grad(defs, 'wishTop', top, ny, [
      [top, '#45704c', 0.75],
      [top + (ny - top) * 0.55, '#c9a55c', 0.8],
      [ny, '#d47b0f', 1]
    ]);
    var end = fd.y + fd.h;
    if (mobile) { fd = box(flow.querySelector('.wish__h--out')); fd.y -= 14; end = fd.y; }
    grad(defs, 'wishBot', nb, end, mobile ? [
      [nb, '#d47b0f', 0.9],
      [end, '#5a9762', 0.35]
    ] : [
      [nb, '#d47b0f', 0.9],
      [fd.y + 30, '#5a9762', 0.6],
      [end, '#5a9762', 0]
    ]);
    // cone, drawn like the line shape on the hero cards (.epics): every line drops straight down from its tile to one shared level below the lowest tile,
    // then makes the same smooth S-bend into a merge point 50px above the node (control points halfway, so it leaves and arrives upright), then runs down one stem.
    // Identical bends can't cross, and the drops from the top-row tiles pass through the gaps in the lower row.
    var py = n.y - 50;
    var yb = Math.max.apply(null, tiles.map(function (t) { return t.y + t.h; })) + 20, ym = (yb + py) / 2;
    tiles.forEach(function (t, i) {
      var x0 = t.x + t.w / 2, y0 = t.y + t.h + 6;
      var tp = 'M' + x0 + ' ' + y0 + 'V' + yb + 'C' + x0 + ' ' + ym + ' ' + cx + ' ' + ym + ' ' + cx + ' ' + py + 'L' + cx + ' ' + ny;
      make('path', { d: tp, fill: 'none', stroke: 'url(#wishTop)', 'stroke-width': 1.6 }, svg);
      pulse(tp, (i * 0.23) % 2.4);
    });
    var bp = 'M' + cx + ' ' + nb + 'V' + fd.y;
    make('path', { d: 'M' + cx + ' ' + nb + 'V' + end, fill: 'none', stroke: 'url(#wishBot)', 'stroke-width': 1.6 }, svg);
    pulse(bp, 0.6);
  }


  // desktop side by side: faint curves for every wish and possibility; the active pair is drawn over them in orange
  var MAP = [0, 2, 3, 4, 5, 6, 5, 7, 8, 9, 10, 8, 1];   // possibility -> the wish it answers
  var act = null, cur = -1, tileD = [], cardD = [];
  function drawSide() {
    var base = stage.getBoundingClientRect();
    function box(el) { var r = el.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; }
    var n = box(node), nl = n.x + 2, nr = n.x + n.w - 2, ny = n.y + n.h / 2, cx = n.x + n.w / 2;
    var tiles = Array.prototype.map.call(flow.querySelectorAll('.wish__tiles li'), box);
    var cards = Array.prototype.map.call(flow.querySelectorAll('.wish__cards li'), box);
    var top = Math.min(tiles[0].y, cards[0].y) - 10, bot = Math.max(tiles[tiles.length - 1].y + tiles[tiles.length - 1].h, cards[cards.length - 1].y + cards[cards.length - 1].h) + 10;
    // straight lines: across from each item, straight down (or up) a shared rail, then straight across into the node; small rounded corners
    var R = 10;
    function elbow(x1, y1, bx, x2, y2) {
      var dy = y2 - y1, sg = dy > 0 ? 1 : -1, r = Math.min(R, Math.abs(dy) / 2), dx = x2 > x1 ? 1 : -1;
      if (Math.abs(dy) < 1) return 'M' + x1 + ' ' + y1 + 'H' + x2;
      return 'M' + x1 + ' ' + y1 + 'H' + (bx - dx * r) + 'Q' + bx + ' ' + y1 + ' ' + bx + ' ' + (y1 + sg * r) + 'V' + (y2 - sg * r) + 'Q' + bx + ' ' + y2 + ' ' + (bx + dx * r) + ' ' + y2 + 'H' + x2;
    }
    var tr = Math.max.apply(null, tiles.map(function (t) { return t.x + t.w; })) + 8, cl = Math.min.apply(null, cards.map(function (c) { return c.x; })) - 8;
    var bl = tr + (nl - tr) * 0.5, br = nr + (cl - nr) * 0.5;
    tileD = tiles.map(function (t) { return elbow(t.x + t.w + 8, t.y + t.h / 2, bl, nl, ny); });
    cardD = cards.map(function (c) { return elbow(nr, ny, br, c.x - 8, c.y + c.h / 2); });
    tileD.concat(cardD).forEach(function (d) { make('path', { d: d, fill: 'none', stroke: '#e9e2d5', 'stroke-width': 1.2 }, svg); });
    act = make('g', {}, svg);
    if (cur >= 0) light(cur, true);
  }
  function light(k, still) {
    cur = k;
    Array.prototype.forEach.call(flow.querySelectorAll('.wish__tiles li'), function (t, i) { t.classList.toggle('is-lit', k >= 0 && i === MAP[k]); });
    if (!act) return;
    act.textContent = '';
    if (k < 0) return;
    var st = still ? 'animation:none;stroke-dashoffset:0' : '';
    make('path', { d: tileD[MAP[k]], pathLength: 1, 'class': 'wish__act', style: st }, act);
    make('path', { d: cardD[k], pathLength: 1, 'class': 'wish__act wish__act--r', style: st }, act);
  }

  var raf = 0;
  function redraw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
  draw();
  window.addEventListener('resize', redraw);
  window.addEventListener('load', redraw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
  if (desk.addEventListener) desk.addEventListener('change', redraw);

  // possibilities tick off one after the other (each pill turns orange as it's checked), hold, then start again; runs only while on screen
  var pills = flow.querySelectorAll('.wish__cards li');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Array.prototype.forEach.call(pills, function (p) { p.classList.add('is-on'); });
    return;
  }
  var step = 0, timer = 0, running = false;
  function tick() {
    if (desk.matches && flow.classList.contains('is-v')) {   // desktop: light one wish, draw it through the node to its possibility, tick that possibility, move on
      if (step < pills.length) { var k = step; light(k); timer = setTimeout(function () { pills[k].classList.add('is-on'); step++; timer = setTimeout(tick, 650); }, 750); }
      else { timer = setTimeout(function () { Array.prototype.forEach.call(pills, function (p) { p.classList.remove('is-on'); }); light(-1); step = 0; timer = setTimeout(tick, 900); }, 2600); }
      return;
    }
    if (step < pills.length) { pills[step].classList.add('is-on'); step++; timer = setTimeout(tick, 550); }
    else { timer = setTimeout(function () { Array.prototype.forEach.call(pills, function (p) { p.classList.remove('is-on'); }); step = 0; timer = setTimeout(tick, 900); }, 2600); }
  }
  function play(on) {
    if (on === running) return;
    running = on;
    clearTimeout(timer);
    if (on) timer = setTimeout(tick, 400);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { play(es[0].isIntersecting); }, { threshold: 0.25 }).observe(flow.querySelector('.wish__cards'));
  } else {
    play(true);
  }
})();

/* ── "Grow your safari business with AI teammates" (#compare): rep tabs switch the comparison table ── */
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.cmp__tab'));
  if (!tabs.length) return;
  function pick(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
    var bar = t.parentNode;   // phones: the tab row scrolls sideways, keep the chosen rep in view
    if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (ev) {
      var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (d) { ev.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
})();
