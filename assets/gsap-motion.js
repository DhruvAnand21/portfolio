/* GSAP motion (3.12.5 from cdnjs): hero entrance, pinned + scrubbed drone build, world zoom, card tilt.
   Transform/opacity only. Skipped when GSAP fails to load or the visitor prefers reduced motion. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    /* 1. hero: headline words rise out of masks, lead and button follow, collage cards land at varied delays */
    const h1 = document.querySelector('.hero h1');
    if (h1) {
      h1.innerHTML = h1.textContent.trim().split(/\s+/).map(w => `<span class="m-w"><span class="m-w__in">${w}</span></span>`).join(' ');
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.hero .m-w__in', { yPercent: 115, duration: 1, stagger: 0.08 })
        .from('.hero__lead, .hero__cta', { y: 26, opacity: 0, duration: 0.8, stagger: 0.12, clearProps: 'all' }, '-=0.6')
        .from('.hero .ly-collage__set.is-on .ly-piece', {
          y: 70, scale: 0.88, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity',
          delay: i => [0, 0.22, 0.1][i] || 0, // varied, not uniform
        }, '-=1.1');
    }

    /* 2. Hardware: the first screen pins while the drone builds: arms, hub and motors, prop discs, the 64.2 mm dimension; props spin throughout */
    const hw = document.querySelector('#hardware');
    const svg = hw && hw.querySelector('[data-drone]');
    if (svg) {
      const q = s => [...svg.querySelectorAll(s)];
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      // every round part turns/scales about its own motor centre, in SVG user units
      q('.d-motor, .d-ring, .d-prop').forEach(e => gsap.set(e, { svgOrigin: `${e.getAttribute('cx') || e.dataset.cx} ${e.getAttribute('cy') || e.dataset.cy}` }));
      tl.from(q('.d-arm'), { strokeDashoffset: 1, duration: 0.25, stagger: 0.05 }, 0)
        .from(q('.d-hub'), { opacity: 0, duration: 0.15 }, 0.15)
        .from(q('.d-motor'), { scale: 0, duration: 0.15, stagger: 0.04 }, 0.25)
        .from(q('.d-ring'), { opacity: 0, scale: 0.6, duration: 0.2, stagger: 0.05 }, 0.4)
        .from(q('.d-dimline'), { strokeDashoffset: 1, duration: 0.2, stagger: 0.04 }, 0.7)
        .from(svg.querySelector('.d-label'), { opacity: 0, duration: 0.1 }, 0.9)
        .fromTo(q('.d-prop'), { rotation: 0 }, { rotation: i => (i % 2 ? -1 : 1) * 1440, duration: 1, ease: 'none' }, 0);
      const g1 = hw.querySelectorAll('.group')[0], g2 = hw.querySelectorAll('.group')[1];
      const top = e => e.getBoundingClientRect().top + scrollY, bottom = e => e.getBoundingClientRect().bottom + scrollY;
      // pinned length: until the second screen's first card reaches the foot of the pinned content (no spacer, so the page height is unchanged)
      const len = () => Math.max(0, top(g2.querySelector('.card')) - 56 - Math.max(bottom(g1.querySelector('.drone-frame')), bottom(g1.querySelector('.facts-list'))));
      const pinned = innerWidth >= 1024 && len() >= 150; // decided once; the length itself is re-measured on every refresh
      ScrollTrigger.create({
        id: 'drone', animation: tl, scrub: 0.5, trigger: g1,
        start: pinned ? 'top top+=72' : 'top 75%',
        end: () => pinned ? '+=' + len() : 'bottom 35%',
        pin: pinned ? g1 : false, pinSpacing: false,
      });
    }

    /* 3. EcoSync worlds: each picture zooms out and drifts as it scrolls through (scrubbed) */
    gsap.utils.toArray('.worlds .w').forEach((w, i) => {
      gsap.fromTo(w.firstElementChild, { scale: 1.3, yPercent: i % 2 ? 7 : -7 }, {
        scale: 1.02, yPercent: i % 2 ? -7 : 7, ease: 'none',
        scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  });

  /* 4. magnetic tilt on cards: fine pointers only */
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const offs = [];
    document.querySelectorAll('.card').forEach(c => {
      const rx = gsap.quickTo(c, 'rotationX', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: 0.5, ease: 'power3' });
      const x = gsap.quickTo(c, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: 0.5, ease: 'power3' });
      gsap.set(c, { transformPerspective: 900 });
      const move = e => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * 6); rx(-py * 6); x(px * 8); y(py * 8); };
      const leave = () => { rx(0); ry(0); x(0); y(0); };
      c.addEventListener('pointermove', move); c.addEventListener('pointerleave', leave);
      offs.push(() => { c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave); gsap.set(c, { clearProps: 'all' }); });
    });
    return () => offs.forEach(f => f());
  });

  // images and fonts move the pin distances
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
