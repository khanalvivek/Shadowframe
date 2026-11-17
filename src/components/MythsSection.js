import { siteContent } from '../data/content-data.js';

export function createMythsSection() {
  const section = document.createElement('section');
  section.className = 'section section-light-alt';
  section.id = 'myths';

  const data = siteContent.myths;

  section.innerHTML = `
    <div class="container">
      <div class="section-kicker">
        <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue)"></span>
        <span>${data.kicker}</span>
      </div>
      <h2 class="section-title">${data.title}</h2>

      <div class="myths-grid">
        ${data.items.map((item) => `
          <div class="myth-card">
            <div class="myth-header">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
              <span>Common Misconception</span>
            </div>
            <h3 class="myth-text">${item.myth}</h3>
            <div class="reality-header">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span>The Engineering Reality</span>
            </div>
            <p class="reality-text">${item.reality}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  return section;
}
