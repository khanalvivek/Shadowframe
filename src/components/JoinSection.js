import { siteContent } from '../data/content-data.js';

export function createJoinSection() {
  const section = document.createElement('section');
  section.className = 'section section-dark';
  section.id = 'join';

  const data = siteContent.join;

  section.innerHTML = `
    <div class="container">
      <div class="join-banner">
        <div style="max-width: 540px">
          <div class="section-kicker">
            <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue-light)"></span>
            <span>${data.kicker}</span>
          </div>
          <h2 class="section-title" style="font-size: clamp(28px, 3.2vw, 40px); margin-top: 14px">${data.title}</h2>
          <p style="margin-top: 16px; font-size: 17px; line-height: 1.6; color: var(--text-dark-secondary)">
            ${data.lead}
          </p>
        </div>

        <div style="flex: 1 1 360px; max-width: 480px">
          <form class="join-form" id="join-form">
            <input 
              type="email" 
              class="join-input" 
              id="join-email-input" 
              placeholder="engineer@domain.com" 
              required 
              aria-label="Email address" 
            />
            <button type="submit" class="btn btn-primary">
              <span>Subscribe</span>
            </button>
          </form>
          <div id="join-status-msg" style="margin-top: 14px; font-size: 14px; color: var(--brand-blue-light); display: none"></div>
          <p style="margin-top: 12px; font-size: 13px; color: var(--text-dark-muted)">
            ${data.disclaimer}
          </p>
        </div>
      </div>
    </div>
  `;

  const form = section.querySelector('#join-form');
  const input = section.querySelector('#join-email-input');
  const statusMsg = section.querySelector('#join-status-msg');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input && input.value) {
      statusMsg.style.display = 'block';
      statusMsg.style.color = '#34D399';
      statusMsg.textContent = `✓ Subscribed successfully (${input.value}). Welcome to the BIMframe digital engineering programme!`;
      input.value = '';
    }
  });

  return section;
}
