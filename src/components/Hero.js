import { siteContent } from '../data/content-data.js';

export function createHero() {
  const hero = document.createElement('section');
  hero.className = 'hero hero-cinematic';
  hero.id = 'top';

  hero.innerHTML = `
    <!-- Self-Drawing Architectural Building Sketch SVG -->
    <svg class="arch-sketch-svg hero-live-sketch" viewBox="0 0 820 560" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g stroke="#111111" stroke-opacity="0.14" stroke-width="1.2">
        <line class="arch-draw-line" x1="40" y1="490" x2="780" y2="490" stroke-width="1.8" />
        <rect class="arch-draw-line" x="150" y="160" width="360" height="330" />
        <rect class="arch-draw-line" x="320" y="75" width="380" height="415" />
        <line class="arch-draw-line" x1="150" y1="240" x2="700" y2="240" />
        <line class="arch-draw-line" x1="150" y1="320" x2="700" y2="320" />
        <line class="arch-draw-line" x1="150" y1="400" x2="700" y2="400" />
        <line class="arch-draw-line" x1="320" y1="160" x2="700" y2="160" />
        <line class="arch-draw-line" x1="235" y1="40" x2="235" y2="525" stroke-dasharray="5 5" />
        <line class="arch-draw-line" x1="415" y1="40" x2="415" y2="525" stroke-dasharray="5 5" />
        <line class="arch-draw-line" x1="595" y1="40" x2="595" y2="525" stroke-dasharray="5 5" />
        <line class="arch-draw-line" x1="150" y1="160" x2="320" y2="75" stroke="#E05319" stroke-opacity="0.38" stroke-width="1.5" />
        <line class="arch-draw-line" x1="510" y1="160" x2="700" y2="75" stroke="#E05319" stroke-opacity="0.38" stroke-width="1.5" />
      </g>
    </svg>

    <div class="container" style="position: relative; z-index: 2;">
      <div class="hero-editorial-grid">
        <div class="hero-stagger-1">
          <div class="section-kicker">
            <span style="display: inline-block; width: 10px; height: 10px; background: #E05319;"></span>
            <span>${siteContent.hero.kicker}</span>
          </div>
          <h1 class="hero-title">${siteContent.hero.title.replace('\n', '<br />')}</h1>
        </div>

        <div class="hero-stagger-2">
          <p class="hero-lead">${siteContent.hero.lead}</p>
          <div class="hero-actions" style="margin-top: 26px;">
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

      <!-- Wide-Screen Cinema Camera 3D Architectural & MEPF Walkthrough Frame -->
      <div class="cinematic-frame-wrapper hero-stagger-3">
        <div class="hero-walkthrough-host" id="hero-walkthrough-container" style="position: absolute; inset: 0;"></div>
      </div>
    </div>
  `;

  return hero;
}