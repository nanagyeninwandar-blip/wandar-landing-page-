/* Team card mascots that watch the cursor, blink, and react when poked.
   Approach after nilbuild/page-mascot (MIT © Kamran Ahmed): two 3x3 sprite sheets — 9 look directions +
   9 reactions — and the frame swaps to match the cursor.
   At rest the card shows its normal picture. When the pointer comes into the section the mascot wakes:
   the card's own body (head painted out), the animated head and the card's own scarf fade in over it,
   so only the head changes. Markup on the card image (nothing changes until every layer has loaded):
     <img class="tm__img" src="still.jpg" data-mascot="Name"
          data-mascot-dirs="head-directions.webp" data-mascot-expr="head-reactions.webp"
          data-mascot-box="left,top,width"    (% of the image box)   data-mascot-aspect="w/h" (one sprite cell)
          data-mascot-eye="0.5,0.55"          (where it looks from, as a fraction of the cell)
          data-mascot-body="body.jpg"          (optional: the card picture with the head painted out)
          data-mascot-front="scarf.webp" data-mascot-front-box="left,top,width">  (optional: drawn over the neck) */
(function () {
  var DIRS = ['up-left', 'up', 'up-right', 'left', 'center', 'right', 'down-left', 'down', 'down-right'];
  var EXPR = ['neutral', 'happy', 'grin', 'blink', 'heart', 'sparkle', 'surprised', 'dizzy', 'thinking'];
  var CLOCKWISE = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];
  var SECTOR = Math.PI * 2 / 8, HYSTERESIS = 0.12, DEAD_ZONE = 70;
  var PAYOFFS = ['heart', 'sparkle', 'grin', 'happy'];
  var BOOP_PAYOFF = 120, BOOP_END = 620, DIZZY_AFTER = 4, DIZZY_WINDOW = 1600, DIZZY_END = 1100;
  var canTrack = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mascots = [];

  function cell(list, name) { var i = list.indexOf(name); return (i % 3) * 50 + '% ' + Math.floor(i / 3) * 50 + '%'; }
  function load(src) { return new Promise(function (ok, no) { var im = new Image(); im.onload = ok; im.onerror = no; im.src = src; }); }
  function wrap(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }

  function setup(img) {
    var d = img.dataset, box = d.mascotBox.split(','), eye = (d.mascotEye || '0.5,0.2').split(',').map(Number);
    var srcs = [d.mascotDirs, d.mascotExpr, d.mascotBody, d.mascotFront].filter(Boolean);
    Promise.all(srcs.map(load)).then(function () {
      var art = document.createElement('div'); art.className = 'tm__art is-asleep';
      img.parentNode.insertBefore(art, img); art.appendChild(img);
      if (d.mascotBody) {
        var bg = document.createElement('img');
        bg.className = 'tm__img tm__bg'; bg.alt = ''; bg.setAttribute('aria-hidden', 'true'); bg.src = d.mascotBody;
        art.appendChild(bg);
      }
      var face = document.createElement('button');
      face.type = 'button'; face.className = 'tm__face';
      face.setAttribute('aria-label', 'Poke ' + d.mascot);
      face.style.cssText = 'left:' + box[0] + '%;top:' + box[1] + '%;width:' + box[2] + '%;aspect-ratio:' + (d.mascotAspect || '1');
      face.innerHTML = '<span class="tm__face-in"><i class="tm__dir"></i><i class="tm__exp"></i></span>';
      art.appendChild(face);
      if (d.mascotFront) {
        var fb = d.mascotFrontBox.split(','), front = document.createElement('img');
        front.className = 'tm__front'; front.alt = ''; front.setAttribute('aria-hidden', 'true'); front.src = d.mascotFront;
        front.style.cssText = 'left:' + fb[0] + '%;top:' + fb[1] + '%;width:' + fb[2] + '%';
        art.appendChild(front);
      }
      var m = { art: art, zone: img.closest('section') || document.body, face: face, inner: face.firstChild,
                dir: face.querySelector('.tm__dir'), exp: face.querySelector('.tm__exp'),
                eye: eye, direction: 'center', sector: -1, reacting: false, awake: false, sleepT: 0, boops: [], timers: [] };
      m.dir.style.backgroundImage = 'url("' + d.mascotDirs + '")';
      m.exp.style.backgroundImage = 'url("' + d.mascotExpr + '")';
      look(m, 'center');
      face.addEventListener('click', function () {
        var was = m.awake; wake(m); boop(m, !was);
        if (!canTrack) { clearTimeout(m.sleepT); m.sleepT = setTimeout(function () { sleep(m); }, 2400); }   // touch: back to rest after the reaction
      });
      mascots.push(m); idleBlink(m);
    }).catch(function () { /* keep the still picture */ });
  }

  function wake(m) {
    clearTimeout(m.sleepT); m.sleepT = 0;
    if (m.awake) return;
    m.awake = true; m.art.classList.remove('is-asleep');
    if (!reduce && m.inner.animate) m.inner.animate([{ transform: 'scale(.97,1.03)' }, { transform: 'scale(1.02,.98)', offset: .5 }, { transform: 'scale(1,1)' }], { duration: 320, easing: 'ease-out' });
    queue();
  }
  function sleep(m) {
    m.sleepT = 0; if (!m.awake) return;
    m.awake = false; clear(m); m.reacting = false; show(m, null); m.sector = -1; look(m, 'center');
    m.art.classList.add('is-asleep');
  }

  function look(m, dir) { m.direction = dir; m.dir.style.backgroundPosition = cell(DIRS, dir); }
  function show(m, name) {
    if (name) { m.exp.style.backgroundPosition = cell(EXPR, name); m.face.classList.add('is-react'); }
    else m.face.classList.remove('is-react');
  }
  function later(m, fn, ms) { m.timers.push(setTimeout(fn, ms)); }
  function clear(m) { m.timers.forEach(clearTimeout); m.timers = []; }

  function boop(m, justWoke) {
    var now = Date.now(); clear(m); m.reacting = true;
    if (justWoke) { m.boops = []; }
    m.boops = m.boops.filter(function (t) { return now - t < DIZZY_WINDOW; }); m.boops.push(now);
    if (!reduce && m.inner.animate) m.inner.animate([
      { transform: 'scale(1,1)' }, { transform: 'scale(1.06,.92)', offset: .18 }, { transform: 'scale(.97,1.05)', offset: .45 },
      { transform: 'scale(1.02,.98)', offset: .72 }, { transform: 'scale(1,1)' }], { duration: 420, easing: 'ease-out' });
    if (m.boops.length >= DIZZY_AFTER) { m.boops = []; show(m, 'dizzy'); later(m, function () { show(m, null); m.reacting = false; }, DIZZY_END); return; }
    m.count = (m.count || 0) + 1;
    show(m, 'blink');
    later(m, function () { show(m, PAYOFFS[(m.count - 1) % PAYOFFS.length]); }, BOOP_PAYOFF);
    later(m, function () { show(m, null); m.reacting = false; }, BOOP_END);
  }

  // a quick blink every few seconds while facing forward
  function idleBlink(m) {
    setTimeout(function () {
      if (m.awake && !m.reacting && m.direction === 'center' && !document.hidden) { show(m, 'blink'); setTimeout(function () { if (!m.reacting) show(m, null); }, 130); }
      idleBlink(m);
    }, 2600 + Math.random() * 3200);
  }

  // follow the pointer: 8 directions around the head, a dead zone in the middle, hysteresis so it doesn't flicker
  var px = null, py = null, raf = 0;
  function track() {
    raf = 0;
    mascots.forEach(function (m) {
      if (!m.awake) return;
      if (px === null) { m.sector = -1; return look(m, 'center'); }
      var r = m.face.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var dx = px - (r.left + r.width * m.eye[0]), dy = py - (r.top + r.height * m.eye[1]);
      if (Math.hypot(dx, dy) < DEAD_ZONE) { m.sector = -1; return look(m, 'center'); }
      var a = Math.atan2(dy, dx);
      if (m.sector < 0 || Math.abs(wrap(a - m.sector * SECTOR)) >= SECTOR / 2 + HYSTERESIS)
        m.sector = (Math.round(a / SECTOR) + 8) % 8;
      look(m, CLOCKWISE[m.sector]);
    });
  }
  function queue() { if (!raf) raf = requestAnimationFrame(track); }
  if (canTrack) {
    addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      mascots.forEach(function (m) {     // awake while the pointer is in the mascot's section, asleep ~1s after it leaves
        if (m.zone.contains(e.target)) wake(m);
        else if (m.awake && !m.sleepT) m.sleepT = setTimeout(function () { sleep(m); }, 1000);
      });
      queue();
    }, { passive: true });
    addEventListener('scroll', queue, { passive: true });
    document.addEventListener('pointerleave', function () {
      px = py = null; queue();
      mascots.forEach(function (m) { if (m.awake && !m.sleepT) m.sleepT = setTimeout(function () { sleep(m); }, 1000); });
    });
  }

  document.querySelectorAll('img[data-mascot]').forEach(setup);
})();
