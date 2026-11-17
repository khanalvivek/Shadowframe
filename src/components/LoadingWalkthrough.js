import { MepfWalkthrough } from '../viewer/mepf-walkthrough.js';

export function createLoadingWalkthrough(onComplete) {
  const container = document.createElement('div');
  container.id = 'loading-walkthrough-overlay';
  container.className = 'walkthrough-loading-screen';

  container.innerHTML = `
    <!-- 3D MEPF Background Flythrough Canvas Container -->
    <div id="walkthrough-3d-host" class="walkthrough-canvas-backdrop"></div>

    <!-- Vignette & Grid Overlay -->
    <div class="walkthrough-grid-mask"></div>

    <!-- Loading HUD & Telemetry -->
    <div class="walkthrough-hud-container" id="walkthrough-hud">
      <div class="walkthrough-brand">
        <img src="./logo-light.png" alt="BIMframe" width="160" height="62" />
        <div class="walkthrough-live-badge">
          <span class="live-pulse-dot"></span>
          <span>MEPF DIGITAL TWIN WALKTHROUGH &middot; 60 FPS LOOP</span>
        </div>
      </div>

      <div class="walkthrough-center-info">
        <div class="walkthrough-stage-text" id="walkthrough-stage-label">
          INITIALIZING MEPF FEDERATED MODEL...
        </div>
        
        <div class="walkthrough-progress-track">
          <div class="walkthrough-progress-fill" id="walkthrough-progress-bar"></div>
        </div>

        <div class="walkthrough-meta-row">
          <span id="walkthrough-percent-label">0%</span>
          <span>DISCIPLINES: HVAC &middot; ELEC &middot; PLUMB &middot; FIRE</span>
          <span>STANDARDS: ISO 19650 / IFC 4.3</span>
        </div>
      </div>

      <div class="walkthrough-bottom-bar">
        <div class="walkthrough-speed-controls">
          <span style="font-family: var(--font-mono); font-size: 11px; opacity: 0.7">CAMERA SPEED:</span>
          <button type="button" class="speed-pill-btn" data-speed="0.015">0.5x</button>
          <button type="button" class="speed-pill-btn active" data-speed="0.025">1.0x</button>
          <button type="button" class="speed-pill-btn" data-speed="0.05">2.0x</button>
        </div>

        <button type="button" class="btn btn-primary enter-platform-btn" id="btn-enter-platform" style="min-height: 44px">
          <span>Explore 3D Platform</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  const canvasHost = container.querySelector('#walkthrough-3d-host');
  const walkthroughEngine = new MepfWalkthrough(canvasHost);

  // Speed controls
  container.querySelectorAll('.speed-pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.speed-pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const spd = parseFloat(btn.getAttribute('data-speed'));
      walkthroughEngine.setSpeed(spd);
    });
  });

  // Simulated Loading Stages
  const progressBar = container.querySelector('#walkthrough-progress-bar');
  const percentLabel = container.querySelector('#walkthrough-percent-label');
  const stageLabel = container.querySelector('#walkthrough-stage-label');
  const enterBtn = container.querySelector('#btn-enter-platform');

  const stages = [
    { p: 25, text: 'GENERATING 8-STOREY COMMERCIAL STRUCTURAL FRAME (LOD 400)...' },
    { p: 55, text: 'ROUTING HVAC DUCTWORK, CHILLED WATER & SPRINKLER MAINS...' },
    { p: 85, text: 'COMPUTING MULTIDISCIPLINARY SPATIAL CLASHES (BCF 3.0)...' },
    { p: 100, text: 'DIGITAL TWIN COORDINTATION COMPLETE & READY TO EXPLORE' }
  ];

  let currentStage = 0;
  function advanceLoading() {
    if (currentStage < stages.length) {
      const s = stages[currentStage];
      progressBar.style.width = `${s.p}%`;
      percentLabel.textContent = `${s.p}%`;
      stageLabel.textContent = s.text;
      currentStage++;

      if (s.p === 100) {
        enterBtn.classList.add('ready');
      } else {
        setTimeout(advanceLoading, 500);
      }
    }
  }

  setTimeout(advanceLoading, 300);

  // Enter Platform handler
  function dismissWalkthrough() {
    container.classList.add('fade-out');
    setTimeout(() => {
      container.style.display = 'none';
      if (onComplete) onComplete(walkthroughEngine);
    }, 700);
  }

  enterBtn.addEventListener('click', dismissWalkthrough);

  // Auto dismiss after 2.8s if user hasn't clicked
  setTimeout(() => {
    if (!container.classList.contains('fade-out')) {
      dismissWalkthrough();
    }
  }, 3200);

  return walkthroughEngine;
}
