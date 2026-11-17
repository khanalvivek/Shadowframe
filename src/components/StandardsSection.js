import { siteContent } from '../data/content-data.js';

export function createStandardsSection() {
  const section = document.createElement('section');
  section.className = 'section section-light-alt';
  section.id = 'standards';

  const data = siteContent.standards;

  section.innerHTML = `
    <div class="container">
      <div class="section-kicker">
        <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue)"></span>
        <span>${data.kicker}</span>
      </div>
      <h2 class="section-title">${data.title}</h2>
      <p class="section-lead">${data.lead}</p>

      <div class="standards-grid">
        ${data.items.map((item) => `
          <div class="standard-card">
            <span class="standard-code">${item.code}</span>
            <h3 class="standard-title">${item.title}</h3>
            <p class="standard-desc">${item.desc}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  return section;
}
