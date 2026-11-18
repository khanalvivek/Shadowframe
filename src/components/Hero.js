import { siteContent } from '../data/content-data.js';

export function createHero() {
  const hero = document.createElement('section');
  hero.className = 'hero hero-navisworks-backdrop';
  hero.id = 'top';

  hero.innerHTML = `
    <!-- 3D MEPF Continuous Loop Walkthrough Canvas Host in Landing Page Background -->
    <div class="hero-walkthrough-host" id="hero-walkthrough-container"></div>
    <div class="hero-navisworks-scrim"></div>

    <div class="container hero-inner-container">
      <div class="hero-content" style="max-width: 760px">
        <div class="section-kicker" style="color: var(--brand-blue-light)">
          <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue-light)"></span>
          <span>${siteContent.hero.kicker}</span>
        </div>

        <h1 class="hero-title" style="color: #FFFFFF">${siteContent.hero.title.replace('\n', '<br />')}</h1>
        <p class="hero-lead" style="color: var(--text-dark-secondary); max-width: 660px">${siteContent.hero.lead}</p>

        <div class="hero-actions">
          <a href="${siteContent.hero.primaryCta.href}" class="btn btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
            <span>${siteContent.hero.primaryCta.text}</span>
          </a>
          <a href="${siteContent.hero.secondaryCta.href}" class="btn btn-dark-outline" style="color: #FFFFFF; border-color: rgba(255,255,255,0.25)">
            <span>${siteContent.hero.secondaryCta.text}</span>
          </a>
        </div>
      </div>
    </div>
  `;

  return hero;
}