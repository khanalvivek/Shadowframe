import { siteContent } from '../data/content-data.js';

export function createHero() {
  const hero = document.createElement('section');
  hero.className = 'hero hero-navisworks-backdrop';
  hero.id = 'top';

  hero.innerHTML = `
    <!-- 3D MEPF Continuous Loop Walkthrough Canvas Host -->
    <div class="hero-walkthrough-host" id="hero-walkthrough-container"></div>
    <div class="hero-navisworks-scrim"></div>

    <!-- Architectural Building Sketch Wireframe Overlay -->
    <svg class="hero-sketch-overlay" viewBox="0 0 600 520" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g stroke="#38BDF8" stroke-width="1.2">
        <!-- Perspective Vanishing Lines -->
        <line x1="40" y1="460" x2="560" y2="460" stroke-width="2" />
        <line x1="120" y1="120" x2="480" y2="60" />
        <line x1="120" y1="120" x2="120" y2="460" />
        <line x1="310" y1="88" x2="310" y2="460" stroke-width="1.6" />
        <line x1="480" y1="60" x2="480" y2="460" />
        <line x1="480" y1="60" x2="550" y2="115" />
        <line x1="550" y1="115" x2="550" y2="460" />
        <!-- Floor Slab Datums -->
        <line x1="120" y1="188" x2="480" y2="140" />
        <line x1="120" y1="256" x2="480" y2="220" />
        <line x1="120" y1="324" x2="480" y2="300" />
        <line x1="120" y1="392" x2="480" y2="380" />
        <!-- Vertical Structural Bays -->
        <line x1="185" y1="109" x2="185" y2="460" stroke-dasharray="5 5" />
        <line x1="250" y1="98" x2="250" y2="460" stroke-dasharray="5 5" />
        <line x1="395" y1="74" x2="395" y2="460" stroke-dasharray="5 5" />
        <!-- Cantilever Roof Canopy -->
        <polygon points="95,124 310,88 340,104 120,138" />
        <!-- Grid Axis Callouts -->
        <circle cx="120" cy="488" r="12" />
        <circle cx="310" cy="488" r="12" />
        <circle cx="480" cy="488" r="12" />
      </g>
    </svg>

    <div class="container hero-inner-container">
      <div class="hero-content" style="max-width: 760px">
        <div class="section-kicker" style="color: var(--brand-blue-light)">
          <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue-light); border-radius: 2px"></span>
          <span>${siteContent.hero.kicker}</span>
        </div>

        <h1 class="hero-title" style="color: #FFFFFF">${siteContent.hero.title.replace('\n', '<br />')}</h1>
        <p class="hero-lead" style="max-width: 650px">${siteContent.hero.lead}</p>

        <div class="hero-actions">
          <a href="${siteContent.hero.primaryCta.href}" class="btn btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
            <span>${siteContent.hero.primaryCta.text}</span>
          </a>
          <a href="${siteContent.hero.secondaryCta.href}" class="btn btn-dark-outline" style="color: #FFFFFF; border-color: rgba(255,255,255,0.24)">
            <span>${siteContent.hero.secondaryCta.text}</span>
          </a>
        </div>

        <div class="hero-metrics-strip">
          <div class="hero-metric-pill"><strong>ISO 19650</strong> Information Management</div>
          <div class="hero-metric-pill"><strong>LOD 400</strong> Federated Archi-Structure &amp; MEPF</div>
          <div class="hero-metric-pill"><strong>IFC 4.3</strong> OpenBIM Interoperability</div>
        </div>
      </div>
    </div>
  `;

  return hero;
}