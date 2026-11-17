export function createFooter() {
  const footer = document.createElement('footer');
  footer.className = 'site-footer on-dark';

  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col-brand">
          <a href="#top" aria-label="BIMframe home">
            <img src="./logo-light.png" alt="BIMframe" width="153" height="60" />
          </a>
          <p class="footer-lead">
            A digital engineering awareness programme for architecture, engineering, and construction professionals. Not a commercial service firm.
          </p>
        </div>

        <div class="footer-links-group">
          <div class="footer-links-col">
            <div class="footer-links-title">Core Concepts</div>
            <a href="#why" class="footer-link">Why BIM Matters</a>
            <a href="#dimensions" class="footer-link">What a Model Carries (3D-7D)</a>
            <a href="#standards" class="footer-link">Open Standards (ISO 19650)</a>
            <a href="#myths" class="footer-link">Common Engineering Myths</a>
            <a href="#contact" class="footer-link">Engineering Contact & Advisory</a>
          </div>

          <div class="footer-links-col">
            <div class="footer-links-title">Disciplines</div>
            <a href="#disciplines" class="footer-link">Architectural Modeling</a>
            <a href="#disciplines" class="footer-link">Structural Framing</a>
            <a href="#disciplines" class="footer-link">Building Services (MEP)</a>
            <a href="#disciplines" class="footer-link">Civil & Infrastructure</a>
          </div>

          <div class="footer-links-col">
            <div class="footer-links-title">Interactive Model</div>
            <a href="#model" class="footer-link">Explore 3D Building</a>
            <a href="#model" class="footer-link">Clash Detection Matrix</a>
            <a href="#model" class="footer-link">Discipline Isolation</a>
            <a href="#scan" class="footer-link">Scan-to-BIM Capture</a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div>&copy; ${new Date().getFullYear()} BIMframe Advocacy Programme. Open Educational Platform.</div>
        <div style="font-family: var(--font-mono); font-size: 12px; color: var(--text-dark-muted)">
          Built with OpenBIM Standards, WebGL & Three.js
        </div>
      </div>
    </div>
  `;

  return footer;
}
