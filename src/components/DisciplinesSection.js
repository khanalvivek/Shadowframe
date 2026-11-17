import { siteContent } from '../data/content-data.js';

export function createDisciplinesSection() {
  const section = document.createElement('section');
  section.className = 'section section-light-alt';
  section.id = 'disciplines';

  const data = siteContent.disciplines;

  section.innerHTML = `
    <div class="container">
      <div class="section-kicker">
        <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue)"></span>
        <span>${data.kicker}</span>
      </div>
      <h2 class="section-title">${data.title}</h2>
      <p class="section-lead">${data.lead}</p>

      <div class="disciplines-grid">
        ${data.cards.map((c) => `
          <div class="discipline-card">
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span class="discipline-code">${c.code}</span>
              <span class="badge badge-blue">${c.badge}</span>
            </div>
            <h3 class="discipline-name">${c.title}</h3>
            <p class="discipline-desc">${c.description}</p>
            <div class="discipline-focus">
              <strong>Target Level:</strong> ${c.focus}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  return section;
}
