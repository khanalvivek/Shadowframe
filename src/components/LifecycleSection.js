import { siteContent } from '../data/content-data.js';

export function createLifecycleSection() {
  const section = document.createElement('section');
  section.className = 'section section-light';
  section.id = 'lifecycle';

  const data = siteContent.lifecycle;

  section.innerHTML = `
    <div class="container">
      <div class="section-kicker">
        <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue)"></span>
        <span>${data.kicker}</span>
      </div>
      <h2 class="section-title">${data.title}</h2>
      <p class="section-lead">${data.lead}</p>

      <div class="lifecycle-flow">
        ${data.stages.map((st) => `
          <div class="lifecycle-step">
            <div class="lifecycle-num">${st.num}</div>
            <h3 class="lifecycle-name">${st.name}</h3>
            <div class="lifecycle-role">${st.role}</div>
            <p class="lifecycle-desc">${st.desc}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  return section;
}
