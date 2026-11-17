import { siteContent } from '../data/content-data.js';

export function createWhyBim() {
  const section = document.createElement('section');
  section.className = 'section section-light';
  section.id = 'why';

  section.innerHTML = `
    <div class="container">
      <div class="section-kicker">
        <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue)"></span>
        <span>${siteContent.whyBim.kicker}</span>
      </div>
      <h2 class="section-title">${siteContent.whyBim.title.replace('\n', '<br />')}</h2>
      <p class="section-lead">${siteContent.whyBim.lead}</p>

      <div class="comparison-table">
        <div class="comparison-header">
          <div>Aspect</div>
          <div>Traditional 2D Drawing Sets</div>
          <div>Federated BIM Workflow</div>
        </div>

        ${siteContent.whyBim.comparisons.map((c) => `
          <div class="comparison-row">
            <div class="comparison-aspect">${c.aspect}</div>
            <div class="comparison-traditional">${c.traditional}</div>
            <div>
              <div class="comparison-bim">${c.bim}</div>
              <span class="comparison-benefit">✓ ${c.benefit}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  return section;
}
