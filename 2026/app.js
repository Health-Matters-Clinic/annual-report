(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // smooth scroll, same idea as the CalEndow report
  if (!reduce && window.Lenis) {
    var lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    document.querySelectorAll('[data-scroll]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); lenis.scrollTo(document.querySelector(a.getAttribute('data-scroll')), { offset: -20 }); });
    });
  } else {
    document.querySelectorAll('[data-scroll]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); document.querySelector(a.getAttribute('data-scroll')).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
    });
  }

  // the corner menu
  var menu = document.getElementById('menu');
  if (menu) {
    var btn = menu.querySelector('button');
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  // hero year, letter by letter
  var year = document.querySelector('.year');
  if (year) setTimeout(function () { year.classList.add('in'); }, 150);

  // ?all shows every element at once, for screenshots and the PDF
  var showAll = /[?&]all\b/.test(location.search);
  if (showAll) document.documentElement.classList.add('static');
  // reveal, bars, count up
  function fmt(n, dec) { return n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count')); var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var sfx = el.getAttribute('data-suffix') || '';
    if (reduce || isNaN(to)) { el.textContent = fmt(to, dec) + sfx; return; }
    var t0 = null, dur = 1400;
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); var e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e, dec) + sfx; if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(to, dec) + sfx; }
    requestAnimationFrame(step);
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el);
      el.classList.add('in');
      if (el.hasAttribute('data-count')) countUp(el);
      el.querySelectorAll('[data-count]').forEach(countUp);
    });
  }, { threshold: 0.18 }) : null;
  document.querySelectorAll('.reveal,.bar,[data-count]').forEach(function (el) {
    if (showAll) { el.classList.add('in'); if (el.hasAttribute('data-count')) countUp(el); return; }
    if (io) io.observe(el); else { el.classList.add('in'); if (el.hasAttribute('data-count')) countUp(el); }
  });

  // the rotating photo stack on the home page
  var imgs = [].slice.call(document.querySelectorAll('.stack img'));
  if (imgs.length) {
    var pos = [[2, 8, 3], [18, 4, -4], [6, 20, 5], [20, 18, -2], [10, 6, 6], [16, 14, -6], [4, 14, 2], [22, 8, -3], [12, 22, 4]];
    var idx = 0, z = 1, q = [];
    imgs.forEach(function (im, i) { var p = pos[i % pos.length]; im.style.left = p[0] + '%'; im.style.top = p[1] + '%'; im.style.transform = 'rotate(' + p[2] + 'deg)'; });
    function next() {
      var im = imgs[idx]; im.style.zIndex = ++z; im.classList.remove('fade-out'); void im.offsetWidth; im.classList.add('visible'); q.push(im);
      if (q.length > 4) { var old = q.shift(); old.classList.remove('visible'); old.classList.add('fade-out'); }
      idx = (idx + 1) % imgs.length;
    }
    next(); next();
    if (!reduce) setInterval(next, 1500); else { next(); next(); }
  }
})();
