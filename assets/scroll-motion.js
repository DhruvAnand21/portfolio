/* Scroll motion: reveals, counters, a progress bar (GSAP motion is in gsap-motion.js).
   Transform/opacity only. Does nothing under prefers-reduced-motion, so the page stays static and visible. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (q, r = document) => [...r.querySelectorAll(q)];
  const root = document.documentElement;

  // reveal on view, staggered inside each group
  const targets = $('main > section:not(.hero) :is(.rows > li, .frame, .facts-list li)');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  targets.forEach((el, n) => { el.classList.add('rv'); el.style.setProperty('--i', n % 4); io.observe(el); });
  root.classList.add('rv-on');

  // counters tick up once when seen (final number is already in the HTML)
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    co.unobserve(e.target);
    const end = +e.target.dataset.count, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / 1100);
      e.target.textContent = Math.round(end * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $('[data-count]').forEach(el => co.observe(el));

  // progress bar
  const bar = $('.progress')[0];
  const frame = () => { const max = root.scrollHeight - innerHeight; bar && bar.style.setProperty('--p', max > 0 ? scrollY / max : 0); };
  addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
  frame();
})();
