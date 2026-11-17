export function createScanToBimSection() {
  const section = document.createElement('section');
  section.className = 'section section-light';
  section.id = 'scan';

  section.innerHTML = `
    <div class="container" style="display: flex; flex-wrap: wrap; align-items: center; gap: 48px">
      <div style="flex: 1 1 420px; min-width: 0">
        <div class="section-kicker">
          <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue)"></span>
          <span>Existing Buildings & Reality Capture</span>
        </div>
        <h2 class="section-title">Existing buildings need models too</h2>
        <p class="section-lead">
          Laser scans and terrestrial LiDAR capture what is actually standing down to millimetric tolerances. Scan-to-BIM transforms raw unstructured point clouds into intelligent parametric models, so engineering teams design against reality rather than out-of-date historic blueprints.
        </p>
        <ul style="margin-top: 28px; list-style: none; display: flex; flex-direction: column; gap: 14px">
          <li style="display: flex; align-items: flex-start; gap: 14px; font-size: 16px; color: var(--text-light-secondary)">
            <span style="flex: 0 0 10px; width: 10px; height: 10px; margin-top: 7px; background: var(--brand-blue)"></span>
            <span>Renovation and retrofit without manual tape measuring or missing dimensions</span>
          </li>
          <li style="display: flex; align-items: flex-start; gap: 14px; font-size: 16px; color: var(--text-light-secondary)">
            <span style="flex: 0 0 10px; width: 10px; height: 10px; margin-top: 7px; background: var(--brand-blue)"></span>
            <span>Permanent geometric documentation of heritage and ageing structural assets</span>
          </li>
          <li style="display: flex; align-items: flex-start; gap: 14px; font-size: 16px; color: var(--text-light-secondary)">
            <span style="flex: 0 0 10px; width: 10px; height: 10px; margin-top: 7px; background: var(--brand-blue)"></span>
            <span>As-built quality control checks to identify slab deflection and column lean</span>
          </li>
        </ul>
      </div>

      <div style="flex: 1 1 420px; min-width: 0; background: var(--bg-light); border: 1px solid var(--border-light); padding: 32px; border-radius: var(--radius-sm)">
        <svg viewBox="0 0 520 230" role="img" aria-label="A dotted point cloud outline of a building on the left, an arrow, and a solid modelled building on the right" style="width: 100%; height: auto; display: block">
          <path d="M30 190V60H150V190M30 60L90 20L150 60M70 190V130H110V190" fill="none" stroke="#4B5B70" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 11"/>
          <path d="M190 110H310M296 96L312 110L296 124" fill="none" stroke="#1749D6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <g transform="translate(340 0)">
            <path d="M30 190V60H150V190H30Z" fill="#CFDBF3" stroke="#0F1B2A" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M30 60L90 20L150 60Z" fill="#AFC3EE" stroke="#0F1B2A" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M70 190V130H110V190Z" fill="#F8FAFB" stroke="#0F1B2A" stroke-width="2.5" stroke-linejoin="round"/>
          </g>
          <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="12" fill="#4B5B70" text-anchor="middle" letter-spacing="1.2">
            <text x="90" y="216">POINT CLOUD</text>
            <text x="430" y="216">BIM MODEL</text>
          </g>
        </svg>
      </div>
    </div>
  `;

  return section;
}
