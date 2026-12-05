// Track homepage sections using their current positions, including a short final section.
(() => {
  function initSectionNavigation() {
    const navbar = document.getElementById('navbar-main');
    if (!navbar || document.body.dataset.target !== '#navbar-main') return;

    const entries = Array.from(navbar.querySelectorAll('#navbar-content a.nav-link[data-target]'))
      .map(link => ({link, section: document.getElementById(link.hash.slice(1))}))
      .filter(entry => entry.section);
    if (!entries.length) return;

    // Replace the theme's cached Bootstrap ScrollSpy only for this section menu.
    // Book/table-of-contents navigation keeps the theme's original behavior.
    window.jQuery(document.body).scrollspy('dispose');
    document.body.removeAttribute('data-spy');

    function updateActiveSection() {
      const tolerance = 2; // Fractional browser pixels at anchors and the document bottom.
      const edge = navbar.getBoundingClientRect().height + tolerance;
      let active = entries[0];
      for (const entry of entries) {
        if (entry.section.getBoundingClientRect().top <= edge) active = entry;
      }
      const root = document.documentElement;
      if (window.scrollY + root.clientHeight >= root.scrollHeight - tolerance) {
        active = entries[entries.length - 1];
      }
      for (const entry of entries) {
        const selected = entry === active;
        entry.link.classList.toggle('active', selected);
        if (selected) entry.link.setAttribute('aria-current', 'location');
        else entry.link.removeAttribute('aria-current');
      }
    }

    let pending = false;
    function scheduleUpdate() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        updateActiveSection();
      });
    }
    window.addEventListener('scroll', scheduleUpdate, {passive: true});
    window.addEventListener('resize', scheduleUpdate);
    // Images, project filters and expanded author lists can move later sections.
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(scheduleUpdate);
      document.querySelectorAll('.home-section').forEach(section => observer.observe(section));
    }
    updateActiveSection();
  }
  // Bootstrap initializes its data API on load; run after that initialization.
  if (document.readyState === 'complete') initSectionNavigation();
  else window.addEventListener('load', initSectionNavigation, {once: true});
})();