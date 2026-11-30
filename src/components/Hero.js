import { siteContent } from '../data/content-data.js';

export function createHero() {
  const hero = document.createElement('section');
  hero.className = 'hero hero-cinematic';
  hero.id = 'top';

  hero.innerHTML = `
    <div class="container">
      <div class="hero-editorial-grid">
        <div>
          <div class="section-kicker">
            <span style="display: inline-block; width: 10px; height: 10px; background: #E05319;"></span>
            <span>${siteContent.hero.kicker}</span>
          </div>
          <h1 class="hero-title">${siteContent.hero.title.replace('\n', '<br />')}</h1>
        </div>

        <div>
          <p class="hero-lead">${siteContent.hero.lead}</p>
          <div class="hero-actions" style="margin-top: 24px;">
            <a href="${siteContent.hero.primaryCta.href}" class="btn btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
              <span>${siteContent.hero.primaryCta.text}</span>
            </a>
            <a href="${siteContent.hero.secondaryCta.href}" class="btn btn-outline">
              <span>${siteContent.hero.secondaryCta.text}</span>
            </a>
          </div>
        </div>
      </div>

      <!-- Wide-Screen Cinematic 3D Architectural & MEPF Walkthrough Frame -->
      <div class="cinematic-frame-wrapper">
        <div class="hero-walkthrough-host" id="hero-walkthrough-container" style="position: absolute; inset: 0;"></div>
        <div class="cinematic-frame-hud">
          <div>
            <span class="cinematic-live-dot"></span>
            <span>LIVE 3D COORDINATION FLYTHROUGH &middot; ARCHI-STRUCTURE &amp; MEPF</span>
          </div>
          <div style="color: #E05319; font-weight: 600;">SCALE 1:50 &middot; ISO 19650 / LOD 400</div>
        </div>
      </div>
    </div>
  `;

  return hero;
}