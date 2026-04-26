/* =============================================================
   RACINE — interactions
   ============================================================= */

(() => {
  const $  = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------------------------
     1. Page-load class — kicks off hero entrance
  ----------------------------------------------------------- */
  window.addEventListener('load', () => {
    document.body.classList.add('is-loaded');
  });

  /* -----------------------------------------------------------
     2. Custom cursor (cream blob with delay + hover swell)
  ----------------------------------------------------------- */
  const cursor = $('.cursor');
  if (cursor && !reduceMotion && !matchMedia('(hover:none)').matches) {
    let mx = innerWidth / 2, my = innerHeight / 2;
    let cx = mx, cy = my;

    addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
    addEventListener('mousedown', () => cursor.classList.add('is-down'));
    addEventListener('mouseup',   () => cursor.classList.remove('is-down'));

    const tick = () => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    /* swell on interactive elements */
    const hovers = 'a, button, .tab, .dish, .frame, .root-card, input, textarea';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hovers)) cursor.classList.add('is-hover');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hovers)) cursor.classList.remove('is-hover');
    });
  }

  /* -----------------------------------------------------------
     3. Sticky-nav state on scroll
  ----------------------------------------------------------- */
  const nav = $('.nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-stuck', scrollY > 24);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -----------------------------------------------------------
     4. Scroll reveal — IntersectionObserver
        respects [data-reveal-delay]
  ----------------------------------------------------------- */
  const targets = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const d = entry.target.dataset.revealDelay || 0;
          entry.target.style.setProperty('--reveal-delay', d + 'ms');
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    targets.forEach((t) => io.observe(t));
  } else {
    targets.forEach((t) => t.classList.add('is-revealed'));
  }

  /* -----------------------------------------------------------
     5. Menu tabs — switch panel + animated indicator
  ----------------------------------------------------------- */
  const tabs    = $$('.tab');
  const panels  = $$('.menu__panel');
  const indicator = $('.tab__indicator');

  const moveIndicator = (tab) => {
    if (!indicator || !tab) return;
    const tabsWrap = tab.parentElement;
    const wrapRect = tabsWrap.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    indicator.style.width = tabRect.width + 'px';
    indicator.style.transform = `translateX(${tabRect.left - wrapRect.left}px)`;
  };

  if (tabs.length) {
    const setActive = (key) => {
      tabs.forEach((t) => {
        const on = t.dataset.tab === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        if (on) moveIndicator(t);
      });
      panels.forEach((p) => {
        p.classList.toggle('is-active', p.dataset.panel === key);
      });
      /* re-trigger reveal on newly active panel */
      const active = panels.find((p) => p.dataset.panel === key);
      if (active) {
        $$('[data-reveal]', active).forEach((el) => {
          el.classList.remove('is-revealed');
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-revealed')));
        });
      }
    };

    tabs.forEach((t) => t.addEventListener('click', () => setActive(t.dataset.tab)));

    /* place indicator under the first active tab */
    requestAnimationFrame(() => {
      const initial = tabs.find((t) => t.classList.contains('is-active')) || tabs[0];
      moveIndicator(initial);
    });
    addEventListener('resize', () => {
      const active = tabs.find((t) => t.classList.contains('is-active'));
      moveIndicator(active);
    });
  }

  /* -----------------------------------------------------------
     6. Smooth-anchor offset for sticky nav
  ----------------------------------------------------------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + scrollY - 70;
      scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* -----------------------------------------------------------
     7. Subtle parallax on hero leaves
  ----------------------------------------------------------- */
  const leaves = $$('.leaf');
  if (leaves.length && !reduceMotion) {
    const update = () => {
      const y = scrollY;
      leaves.forEach((leaf, i) => {
        const speed = (i + 1) * 0.06;
        leaf.style.translate = `0 ${y * speed}px`;
      });
    };
    addEventListener('scroll', update, { passive: true });
  }

})();
