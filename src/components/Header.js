export function createHeader() {
  const isGeography = window.location.pathname.includes('geography');

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="container header-inner">
      <a href="./index.html#top" class="site-logo" aria-label="Shadowframe home">
        <img src="./logo-dark.png" alt="Shadowframe" style="height: 76px; width: auto;" />
      </a>
      <nav class="nav-menu" aria-label="Main Navigation">
        <a href="./index.html#model" class="nav-link">3D Model</a>
        <a href="./index.html#why" class="nav-link">Why BIM</a>
        <a href="./index.html#dimensions" class="nav-link">What a Model Carries</a>
        <a href="./index.html#disciplines" class="nav-link">Disciplines</a>
        <a href="./geography.html" class="nav-link ${isGeography ? 'active' : ''}" style="${isGeography ? 'color: var(--brand-blue); font-weight: 700;' : ''}">Geography</a>
        <a href="./index.html#standards" class="nav-link">Standards</a>
        <a href="./index.html#myths" class="nav-link">Myths</a>
        <a href="./index.html#contact" class="nav-link">Contact</a>
        <a href="./index.html#join" class="btn btn-primary" style="min-height: 40px; padding: 0 18px; font-size: 14px">Join the Programme</a>
      </nav>
      <button type="button" class="mobile-toggle" aria-label="Toggle navigation menu" id="mobile-nav-toggle">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="mobile-menu-drawer" id="mobile-drawer" style="display: none; padding: 16px 28px 24px; background: #F8FAFB; border-top: 1px solid #C9D2DB">
      <div style="display: flex; flex-direction: column; gap: 14px; font-size: 16px; font-weight: 500">
        <a href="./index.html#model" class="mobile-nav-link">3D Model</a>
        <a href="./index.html#why" class="mobile-nav-link">Why BIM</a>
        <a href="./index.html#dimensions" class="mobile-nav-link">What a Model Carries</a>
        <a href="./index.html#disciplines" class="mobile-nav-link">Disciplines</a>
        <a href="./geography.html" class="mobile-nav-link" style="${isGeography ? 'color: var(--brand-blue); font-weight: 700;' : ''}">Geography</a>
        <a href="./index.html#standards" class="mobile-nav-link">Standards</a>
        <a href="./index.html#myths" class="mobile-nav-link">Myths</a>
        <a href="./index.html#contact" class="mobile-nav-link">Contact</a>
        <a href="./index.html#join" class="btn btn-primary" style="margin-top: 8px">Join the Programme</a>
      </div>
    </div>
  `;

  const toggle = header.querySelector('#mobile-nav-toggle');
  const drawer = header.querySelector('#mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const isVisible = drawer.style.display !== 'none';
      drawer.style.display = isVisible ? 'none' : 'block';
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.style.display = 'none';
      });
    });
  }

  return header;
}