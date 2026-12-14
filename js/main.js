(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menu-toggle');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  // Highlight the nav link for the section on screen
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });

    // Sections fade in as they scroll into view
    root.classList.add('js');
    var items = document.querySelectorAll('.role, .proj, .rxn, .edu, .reveal');
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { el.classList.add('reveal'); rev.observe(el); });
  }

  // Project filters
  var chips = document.querySelectorAll('.chip');
  var cards = document.querySelectorAll('.proj');
  chips.forEach(function (chip) {
    var f = chip.getAttribute('data-filter');
    var count = f === 'all' ? cards.length :
      Array.prototype.filter.call(cards, function (c) { return (' ' + c.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') > -1; }).length;
    var n = document.createElement('span'); n.className = 'n'; n.textContent = count; chip.appendChild(n);
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      cards.forEach(function (card) {
        var cats = ' ' + (card.getAttribute('data-cat') || '') + ' ';
        card.hidden = !(f === 'all' || cats.indexOf(' ' + f + ' ') > -1);
        if (!card.hidden) card.classList.add('in');
      });
    });
  });

  // NACA 4-digit airfoils from the standard thickness and camber equations
  function naca(m, p, t, n) {
    var up = [], lo = [];
    for (var i = 0; i <= n; i++) {
      var x = (1 - Math.cos(Math.PI * i / n)) / 2;
      var yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.1260 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x);
      var yc = 0, dy = 0;
      if (m > 0) {
        if (x < p) { yc = m / (p * p) * (2 * p * x - x * x); dy = 2 * m / (p * p) * (p - x); }
        else { yc = m / ((1 - p) * (1 - p)) * ((1 - 2 * p) + 2 * p * x - x * x); dy = 2 * m / ((1 - p) * (1 - p)) * (p - x); }
      }
      var th = Math.atan(dy);
      up.push([x - yt * Math.sin(th), yc + yt * Math.cos(th)]);
      lo.push([x + yt * Math.sin(th), yc - yt * Math.cos(th)]);
    }
    var pts = up.reverse().concat(lo.slice(1));
    var s = 360, ox = 20, oy = 58;
    return pts.map(function (q, i) {
      return (i ? 'L' : 'M') + (ox + q[0] * s).toFixed(1) + ' ' + (oy - q[1] * s).toFixed(1);
    }).join(' ') + 'Z';
  }
  var svg = document.getElementById('foils');
  if (svg) {
    var ns = 'http://www.w3.org/2000/svg';
    var el = function (tag, attrs) {
      var e = document.createElementNS(ns, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      svg.appendChild(e);
      return e;
    };
    el('line', { x1: 14, x2: 386, y1: 58, y2: 58, style: 'stroke:var(--line)', 'stroke-dasharray': '4 4' });
    el('path', { d: naca(0, 0, 0.08, 80), fill: 'none', style: 'stroke:var(--muted)', 'stroke-width': 1.6 });
    el('path', { d: naca(0.01, 0.4, 0.08, 80), fill: 'none', style: 'stroke:var(--cool)', 'stroke-width': 1.8 });
    el('text', { x: 20, y: 104, class: 'svg-mono small', style: 'fill:var(--muted)' })
      .textContent = 'chord line · t/c = 8% · max camber 1% at 0.4c';
  }

  // Hero: potential flow past a cylinder, with the headshot as the cylinder.
  // u = U(1 - R²(x² - y²)/r⁴), v = -2UR²xy/r⁴. Streaks turn red where the flow speeds up.
  var canvas = document.getElementById('flow');
  var hero = document.querySelector('.hero');
  var photo = document.getElementById('headshot');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W, H, dpr, cx, cy, R, U, parts = [], running = false, visible = true;
    var FADE = 'rgba(0, 0, 0, 0.12)';
    var COLORS = ['rgba(31, 95, 139, 0.35)', 'rgba(31, 95, 139, 0.6)', 'rgba(201, 62, 20, 0.75)'];

    var spawn = function (p, anywhere) {
      p.x = anywhere ? Math.random() * W : -20 - Math.random() * 60;
      p.y = Math.random() * H;
      p.life = 200 + Math.random() * 400;
    };
    var setup = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var hr = hero.getBoundingClientRect(), pr = photo.getBoundingClientRect();
      W = hr.width; H = hr.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = pr.left - hr.left + pr.width / 2;
      cy = pr.top - hr.top + pr.height / 2;
      R = pr.width / 2 + 12;
      U = Math.max(1.1, W / 900);
      var n = Math.min(900, Math.round(W * H / 1400));
      parts = [];
      for (var i = 0; i < n; i++) { var p = {}; spawn(p, true); parts.push(p); }
      ctx.clearRect(0, 0, W, H);
    };
    var step = function () {
      // Fade old streaks to transparent so the drawing grid behind the hero stays visible
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = FADE; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      var buckets = [[], [], []];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var dx = p.x - cx, dy = p.y - cy, r2 = dx * dx + dy * dy;
        if (r2 < R * R * 1.02 || p.x > W + 20 || --p.life < 0) { spawn(p, false); continue; }
        var r4 = r2 * r2, k = R * R / r4;
        var u = U * (1 - k * (dx * dx - dy * dy)), v = -2 * U * k * dx * dy;
        var s = Math.sqrt(u * u + v * v) / U;
        buckets[s > 1.45 ? 2 : s > 1.15 ? 1 : 0].push(p.x, p.y, p.x + u, p.y + v);
        p.x += u; p.y += v;
      }
      ctx.lineWidth = 1.3;
      for (var b = 0; b < 3; b++) {
        var a = buckets[b]; if (!a.length) continue;
        ctx.strokeStyle = COLORS[b]; ctx.beginPath();
        for (var j = 0; j < a.length; j += 4) { ctx.moveTo(a[j], a[j + 1]); ctx.lineTo(a[j + 2], a[j + 3]); }
        ctx.stroke();
      }
    };
    var loop = function () {
      if (!running) return;
      step();
      requestAnimationFrame(loop);
    };
    var start = function () { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(loop); } };
    var stop = function () { running = false; };

    var init = function () {
      setup();
      if (reduceMotion) { for (var i = 0; i < 160; i++) step(); }
      else start();
    };
    if (photo.complete) init(); else { photo.addEventListener('load', init); photo.addEventListener('error', init); }

    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () { stop(); init(); }, 150);
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (!reduceMotion) start(); });
    if ('IntersectionObserver' in window && !reduceMotion) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(hero);
    }
  }

  // Copy email
  var btn = document.getElementById('copy'), email = document.getElementById('email');
  btn.addEventListener('click', function () {
    var text = email.textContent;
    var done = function (msg) { btn.textContent = msg; setTimeout(function () { btn.textContent = 'Copy email'; }, 2000); };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { done('Copied!'); }, function () { done('Copy failed'); });
    } else { done('Copy failed'); }
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
