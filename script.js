(() => {
  const cfg = window.CLUB_HOUSE || {};
  const $ = (s) => document.querySelector(s);

  // Mobile menu
  const toggle = $('.menu-toggle'), nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });

  // One mark per member: 50 founding in bronze, 50 standard in gunmetal
  $('#marks').innerHTML = ['bronze', 'gunmetal']
    .map((c) => `<img src="assets/monogram-${c}.svg" alt="" width="1208" height="1072">`.repeat(50)).join('');

  // Hovering or tapping a mark shows its number on the plate
  const marks = $('#marks');
  const plate = (e) => {
    const i = [...marks.children].indexOf(e.target);
    if (i < 0) return;
    marks.querySelector('.on')?.classList.remove('on');
    e.target.classList.add('on');
    $('#plate b').textContent = `No. ${i + 1}`;
    $('#plate i').textContent = i < 50 ? 'Founding member' : 'Standard member';
  };
  marks.addEventListener('pointerover', plate);
  marks.addEventListener('click', plate);

  // Header is clear over the hero, solid after it
  const header = $('.site-header');
  const solid = () => header.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true });
  solid();

  // Hero video or still
  const video = $('#hero-video');
  if (cfg.heroVideo || cfg.heroImage) {
    if (cfg.heroImage) video.poster = cfg.heroImage;
    video.hidden = false;
    $('#hero-concept').hidden = false;
    $('.hero').classList.add('has-media');
  }
  if (cfg.heroVideo) {
    const btn = $('#video-toggle');
    video.src = cfg.heroVideo;
    const label = () => { btn.textContent = video.paused ? 'Play video' : 'Pause video'; };
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    btn.addEventListener('click', () => (video.paused ? video.play().catch(() => {}) : video.pause()));
    btn.hidden = false;
    label();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {});
  }

  // Facility tour and full-screen viewer
  const viewer = $('#viewer'), track = $('#viewer-track');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slides = [];
  let current = 0;
  document.querySelectorAll('.shot').forEach((btn) => {
    const src = (cfg.renders || {})[btn.dataset.render];
    if (!src) { btn.disabled = true; return; }
    const name = btn.querySelector('.name').textContent;
    const picture = () => Object.assign(new Image(), { src, loading: 'lazy', alt: `Conceptual rendering: ${btn.dataset.alt}` });
    btn.querySelector('.slot').append(picture());
    const slide = document.createElement('div');
    slide.className = 'slide';
    slide.append(picture());
    track.append(slide);
    const index = slides.push(name) - 1;
    btn.addEventListener('click', () => open(index));
  });
  const shots = [...document.querySelectorAll('.shot')], picks = [...document.querySelectorAll('.pick')];
  let picked = 0;
  const pick = (i) => {
    picked = i;
    shots.forEach((el, n) => el.classList.toggle('on', n === i));
    picks.forEach((el, n) => el.setAttribute('aria-pressed', n === i));
  };
  picks.forEach((el, i) => {
    el.addEventListener('click', () => pick(i));
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(i); });
  });
  const open = (i) => {
    if (!slides.length) return;
    viewer.showModal();
    document.documentElement.classList.add('viewing');
    go(i, true);
  };
  $('#open-viewer').addEventListener('click', () => open(picked));
  const show = (i) => {
    current = i;
    $('#viewer-caption').textContent = `${slides[i]}, conceptual rendering`;
    $('#viewer-count').textContent = `${i + 1} of ${slides.length}`;
  };
  const go = (i, instant) => {
    const next = (i + slides.length) % slides.length;
    const wraps = Math.abs(next - current) > 1;
    track.scrollTo({ left: next * track.clientWidth, behavior: instant || calm || wraps ? 'instant' : 'smooth' });
    show(next);
  };
  $('#viewer-prev').addEventListener('click', () => go(current - 1));
  $('#viewer-next').addEventListener('click', () => go(current + 1));
  $('#viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    document.documentElement.classList.remove('viewing');
    if (slides.length === shots.length) pick(current);
  });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
  });
  // Clicking the empty area around an image closes the viewer
  track.addEventListener('click', (e) => { if (e.target.tagName !== 'IMG') viewer.close(); });
  // Swiping or scrolling updates the caption once it settles
  let settle;
  track.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      if (!viewer.open) return;
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== current) show(i);
    }, 120);
  });
  addEventListener('resize', () => { if (viewer.open) go(current, true); });

  // Scorecard is marked up in pencil the first time it comes into view
  const card = $('#scorecard');
  if (!calm && 'IntersectionObserver' in window) {
    card.classList.add('unmarked');
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      card.classList.remove('unmarked');
      seen.disconnect();
    }, { threshold: 0.25 });
    seen.observe(card);
  }

  // Pricing and opening date
  const terms = $('#terms');
  [['Founding rate', cfg.foundingRate], ['Opening', cfg.openingDate]].forEach(([name, value]) => {
    if (!value) return;
    const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = name;
    dd.textContent = value;
    row.append(dt, dd);
    terms.append(row);
    terms.hidden = false;
  });
  if (cfg.foundingRate) {
    $('[data-faq="pricing"]').textContent =
      `The founding rate is ${cfg.foundingRate}, for the first 50 members only.` +
      (cfg.standardRate ? ` Standard membership is ${cfg.standardRate}.` : '');
  }
  if (cfg.openingDate) {
    $('[data-faq="opening"]').textContent = `The anticipated opening is ${cfg.openingDate}.`;
  }

  // Stripe
  const checkout = $('#checkout');
  if (cfg.stripeFoundingLink) {
    checkout.href = cfg.stripeFoundingLink;
  } else {
    checkout.addEventListener('click', (e) => {
      e.preventDefault();
      $('#checkout-status').textContent = 'Online reservations are not open yet. Please check back soon.';
    });
  }
})();
