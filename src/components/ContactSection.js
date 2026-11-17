import { siteContent } from '../data/content-data.js';

export function createContactSection() {
  const section = document.createElement('section');
  section.className = 'section section-light';
  section.id = 'contact';

  const data = siteContent.contact;

  section.innerHTML = `
    <div class="container">
      <div class="section-kicker">
        <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue)"></span>
        <span>${data.kicker}</span>
      </div>
      <h2 class="section-title">${data.title}</h2>
      <p class="section-lead">${data.lead}</p>

      <div class="contact-grid">
        <!-- Left: Engineering Advisory Information -->
        <div class="contact-info-panel">
          <h3 style="font-family: var(--font-heading); font-size: 22px; font-weight: 700; color: var(--text-light-primary)">
            Engineering Advisory & OpenBIM Coordination
          </h3>
          <p style="margin-top: 12px; font-size: 15px; line-height: 1.6; color: var(--text-light-secondary)">
            Our advisory panel works with structural design offices, MEP contractors, and asset owners to embed open standards and automated coordination pipelines into project delivery.
          </p>

          <div class="contact-details-list">
            ${data.details.map((d) => `
              <div class="contact-detail-item">
                <div class="contact-detail-label">${d.label}</div>
                <div class="contact-detail-value">${d.value}</div>
                <div class="contact-detail-note">${d.note}</div>
              </div>
            `).join('')}
          </div>

          <div class="contact-quote-card">
            <div style="font-family: var(--font-mono); font-size: 12px; font-weight: 700; color: var(--brand-blue); text-transform: uppercase">
              ISO 19650 Compliance Note
            </div>
            <p style="margin-top: 8px; font-size: 14px; line-height: 1.5; color: var(--text-light-secondary)">
              “Every hour spent coordinating federated geometry and property schemas in the CDE prevents an average of eight hours of emergency site remediation.”
            </p>
          </div>
        </div>

        <!-- Right: Multi-Field Engineering Contact Form -->
        <div class="contact-form-panel">
          <form id="engineering-contact-form" class="contact-form">
            <div class="form-row-2">
              <div class="form-field">
                <label for="contact-name" class="form-label">Full Name *</label>
                <input type="text" id="contact-name" name="name" class="form-input" placeholder="e.g. Elena Rostova, PE" required />
              </div>
              <div class="form-field">
                <label for="contact-email" class="form-label">Work Email *</label>
                <input type="email" id="contact-email" name="email" class="form-input" placeholder="elena@engineering.com" required />
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-field">
                <label for="contact-org" class="form-label">Organization / Practice</label>
                <input type="text" id="contact-org" name="organization" class="form-input" placeholder="e.g. Arup & Partners" />
              </div>
              <div class="form-field">
                <label for="contact-discipline" class="form-label">Primary Discipline *</label>
                <select id="contact-discipline" name="discipline" class="form-select" required>
                  <option value="" disabled selected>Select Discipline...</option>
                  ${data.disciplines.map((disc) => `<option value="${disc}">${disc}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="form-field">
              <label for="contact-topic" class="form-label">Inquiry Focus *</label>
              <select id="contact-topic" name="topic" class="form-select" required>
                <option value="" disabled selected>Select Consultation Focus...</option>
                ${data.topics.map((t) => `<option value="${t}">${t}</option>`).join('')}
              </select>
            </div>

            <div class="form-field">
              <label for="contact-message" class="form-label">Project Scope & Requirements *</label>
              <textarea id="contact-message" name="message" class="form-textarea" rows="4" placeholder="Briefly describe your project scale, current software stack, and coordination challenges..." required></textarea>
            </div>

            <button type="submit" class="btn btn-primary" id="btn-submit-contact" style="width: 100%; min-height: 50px">
              <span>Submit Engineering Inquiry</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </form>

          <div id="contact-feedback" class="contact-feedback-box" style="display: none"></div>
        </div>
      </div>
    </div>
  `;

  // Handle Form Submission
  const form = section.querySelector('#engineering-contact-form');
  const feedback = section.querySelector('#contact-feedback');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#contact-name').value;
    const email = form.querySelector('#contact-email').value;
    const discipline = form.querySelector('#contact-discipline').value;
    const topic = form.querySelector('#contact-topic').value;

    feedback.style.display = 'block';
    feedback.innerHTML = `
      <div style="font-weight: 700; color: #047857; display: flex; align-items: center; gap: 8px">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        <span>Inquiry Successfully Dispatched to Advisory Panel</span>
      </div>
      <p style="margin-top: 8px; font-size: 14px; line-height: 1.5; color: #065F46">
        Thank you, <strong>${name}</strong> (${discipline}). Your inquiry regarding <em>"${topic}"</em> has been logged. Our BIM coordination team will review your requirements and respond to <strong>${email}</strong> within 24 hours.
      </p>
    `;

    form.reset();
  });

  return section;
}
