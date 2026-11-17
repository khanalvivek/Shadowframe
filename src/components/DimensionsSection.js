import { siteContent } from '../data/content-data.js';

export function createDimensionsSection() {
  const section = document.createElement('section');
  section.className = 'section section-dark';
  section.id = 'dimensions';

  const data = siteContent.dimensions;
  let activeTabId = data.tabs[0].id;

  function renderContent() {
    const activeTab = data.tabs.find((t) => t.id === activeTabId) || data.tabs[0];

    return `
      <div class="container">
        <div class="section-kicker">
          <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue-light)"></span>
          <span>${data.kicker}</span>
        </div>
        <h2 class="section-title">${data.title}</h2>
        <p class="section-lead">${data.lead}</p>

        <!-- Dimension Tabs Navigation -->
        <div class="dimensions-tabs" role="tablist">
          ${data.tabs.map((tab) => `
            <button type="button" class="dimension-tab-btn ${tab.id === activeTabId ? 'active' : ''}" data-tab="${tab.id}" role="tab" aria-selected="${tab.id === activeTabId}">
              <span style="font-family: var(--font-mono); font-weight: 700; color: ${tab.id === activeTabId ? 'var(--brand-blue-light)' : 'inherit'}">${tab.code}</span>
              <span>${tab.name}</span>
            </button>
          `).join('')}
        </div>

        <!-- Active Dimension Panel -->
        <div class="dimension-panel" role="tabpanel">
          <div style="display: flex; align-items: baseline; gap: 14px">
            <span class="badge badge-blue" style="font-size: 14px; padding: 6px 12px">${activeTab.code}</span>
            <h3 style="font-family: var(--font-heading); font-size: 26px; font-weight: 700; color: #FFFFFF">${activeTab.title}</h3>
          </div>
          <p style="margin-top: 16px; font-size: 17px; line-height: 1.6; color: var(--text-dark-secondary); max-width: 800px">
            ${activeTab.body}
          </p>
          <div class="dimension-points">
            ${activeTab.points.map((pt) => `
              <div class="dimension-point">
                <span class="dimension-point-bullet"></span>
                <span>${pt}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  section.innerHTML = renderContent();

  section.addEventListener('click', (e) => {
    const btn = e.target.closest('.dimension-tab-btn');
    if (btn) {
      activeTabId = btn.getAttribute('data-tab');
      section.innerHTML = renderContent();
    }
  });

  return section;
}
