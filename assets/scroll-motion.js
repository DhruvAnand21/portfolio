/* Scroll motion: reveals, counters, a scrubbed drone drawing, parallax worlds, a progress bar.
   Transform/opacity only. Does nothing under prefers-reduced-motion, so the page stays static and visible. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (q, r = document) => [...r.querySelectorAll(q)];
  const root = document.documentElement;

  // reveal on view, staggered inside each group
  const targets = $('main > section:not(.hero) :is(.rows > li, .card, .frame, .facts-list li)');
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

  // scrubbed: progress bar, props spin and the clearance dimension draws with scroll, worlds drift
  const bar = $('.progress')[0], drone = $('[data-drone]')[0];
  const props = drone ? $('.d-prop', drone) : [], dims = drone ? $('.d-dimline', drone) : [];
  const worlds = $('.worlds img');
  let ticking = false;
  const clamp = v => Math.max(0, Math.min(1, v));
  const frame = () => {
    ticking = false;
    const vh = innerHeight, max = root.scrollHeight - vh;
    if (bar) bar.style.setProperty('--p', max > 0 ? scrollY / max : 0);
    if (drone) {
      const r = drone.getBoundingClientRect(), p = clamp((vh - r.top) / (vh + r.height));
      props.forEach((g, n) => g.setAttribute('transform', `rotate(${(n % 2 ? -1 : 1) * p * 1080} ${g.dataset.cx} ${g.dataset.cy})`));
      const draw = clamp((p - 0.25) / 0.3);
      dims.forEach(d => d.style.strokeDashoffset = 1 - draw);
    }
    worlds.forEach((im, n) => {
      const r = im.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      im.style.transform = `translateY(${((r.top + r.height / 2) / vh - 0.5) * (n % 2 ? -24 : 24)}px)`;
    });
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  frame();
})();
