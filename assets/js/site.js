(() => {
  const root = document.documentElement;
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('p4-theme'); } catch (_) { /* Theme preference stays temporary when storage is unavailable. */ }
  if (savedTheme) root.dataset.theme = savedTheme;
  const themeButton = document.querySelector('[data-theme-toggle]');
  const updateThemeButton = () => {
    if (!themeButton) return;
    const dark = root.dataset.theme === 'dark';
    themeButton.textContent = dark ? '☀' : '◐';
    themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeButton.title = dark ? 'Light theme' : 'Dark theme';
  };
  updateThemeButton();
  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('p4-theme', root.dataset.theme); } catch (_) { /* The theme still changes for this visit. */ }
    updateThemeButton();
  });

  const menuButton = document.querySelector('.menu-button');
  const nav = document.querySelector('.links');
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  const topButton = document.querySelector('.backtop');
  window.addEventListener('scroll', () => topButton?.classList.toggle('visible', window.scrollY > 500), { passive: true });
  topButton?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.querySelectorAll('[data-year]').forEach(node => node.textContent = new Date().getFullYear());

  document.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
    img.classList.add('image-unavailable');
    img.alt = 'Placeholder photo unavailable. Replace with an approved P4 Plumbing photo.';
    img.style.opacity = '0';
    const host = img.parentElement;
    if (host && !host.querySelector('.image-fallback')) {
      const fallback = document.createElement('span');
      fallback.className = 'image-fallback';
      fallback.textContent = 'Add approved P4 job photo';
      Object.assign(fallback.style, { position: 'absolute', inset: '0', display: 'grid', placeItems: 'center', color: 'var(--muted)', font: '700 11px Manrope, sans-serif', background: 'linear-gradient(135deg,#d9e6dc,#a9c2b4)' });
      host.appendChild(fallback);
    }
  }, { once: true }));

  const form = document.querySelector('#quote-form');
  if (form) {
    const serviceField = form.querySelector('[name="job-type"]');
    const requestedService = new URLSearchParams(location.search).get('service');
    if (requestedService && serviceField) {
      const option = [...serviceField.options].find(item => item.value.toLowerCase() === requestedService.toLowerCase());
      if (option) serviceField.value = option.value;
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const message = [
        `Hi P4 Plumbing, my name is ${data.get('name')}.`,
        `Type of job: ${data.get('job-type')}.`,
        `Area: ${data.get('area') || 'Not provided'}.`,
        `My number: ${data.get('phone') || 'Not provided'}.`,
        `Time preference: ${data.get('timeframe') || 'Please advise'}.`,
        `Job details: ${data.get('message')}`,
        'Could you please confirm if this is in your service area and what the next step is?'
      ].join('\n');
      window.open(`https://wa.me/27822583354?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    });
  }

  const search = document.querySelector('[data-faq-search]');
  const faqItems = [...document.querySelectorAll('[data-faq-item]')];
  const faqEmpty = document.querySelector('[data-faq-empty]');
  const filterFaqs = () => {
    const query = (search?.value || '').trim().toLowerCase();
    let shown = 0;
    faqItems.forEach(item => {
      const match = item.textContent.toLowerCase().includes(query);
      item.hidden = !match;
      if (match) shown++;
    });
    if (faqEmpty) faqEmpty.hidden = shown > 0;
  };
  search?.addEventListener('input', filterFaqs);
  document.querySelector('[data-faq-expand]')?.addEventListener('click', event => {
    const expand = event.currentTarget.dataset.open !== 'true';
    faqItems.filter(item => !item.hidden).forEach(item => item.open = expand);
    event.currentTarget.dataset.open = String(expand);
    event.currentTarget.textContent = expand ? 'Close all' : 'Open all';
  });

  const filterButtons = [...document.querySelectorAll('[data-gallery-filter]')];
  const galleryCards = [...document.querySelectorAll('[data-gallery-category]')];
  filterButtons.forEach(button => button.addEventListener('click', () => {
    filterButtons.forEach(item => item.classList.toggle('active', item === button));
    galleryCards.forEach(card => card.hidden = button.dataset.galleryFilter !== 'all' && card.dataset.galleryCategory !== button.dataset.galleryFilter);
  }));
  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const closeLightbox = () => { lightbox?.classList.remove('open'); lightbox?.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
  galleryCards.forEach(card => card.addEventListener('click', event => {
    if (event.target.closest('a')) return;
    const image = card.querySelector('img');
    if (!image || !lightbox || !lightboxImage) return;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }));
  lightbox?.querySelector('button')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLightbox(); });

  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  let progressQueued = false;
  const updateProgress = () => {
    if (progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(() => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const amount = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      progress.style.transform = `scaleX(${amount})`;
      progressQueued = false;
    });
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll('.section-top, .trust, .service-card, .usp-panel, .step, .project-card, .feature-split, .icon-card, .callout, .faq-list details, .contact-layout, .page-hero-panel, .quote-card, .gallery-toolbar');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion-ready');
    revealTargets.forEach((element, index) => {
      element.classList.add('reveal-on-scroll');
      element.style.setProperty('--reveal-order', String(index % 4));
    });
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    revealTargets.forEach(element => revealObserver.observe(element));
  }
})();
