import { BIM_CONFIG } from '../data/bim-model-data.js';
import { BimViewerEngine } from '../viewer/engine.js';

export function createModelExplorer() {
  const section = document.createElement('section');
  section.className = 'section section-dark model-explorer';
  section.id = 'model';

  section.innerHTML = `
    <div class="container">
      <div class="section-kicker">
        <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue-light)"></span>
        <span>Interactive Model Explorer</span>
      </div>
      <h2 class="section-title">Turn the building over in your hands</h2>
      <p class="section-lead">
        A unified 6-storey headquarters building set within contoured topography, active roadways, and pedestrian walkways. Inspect complete architectural-structural framing, interior furniture, electronics, lighting, and fully connected MEPF networks (rooftop water tanks feeding washrooms and kitchens, HVAC ducts, AC units, firefighting mains, sprinklers, and cable trays).
      </p>

      <div class="explorer-grid">
        <!-- Sidebar Controls -->
        <aside class="explorer-sidebar" aria-label="3D Model Controls">
          <!-- View Presets -->
          <div class="control-panel">
            <div class="control-panel-title">Camera Presets</div>
            <div class="view-btn-grid">
              <button type="button" class="view-btn active" data-view="iso">3D ISO</button>
              <button type="button" class="view-btn" data-view="front">Front</button>
              <button type="button" class="view-btn" data-view="side">Side</button>
              <button type="button" class="view-btn" data-view="plan">Plan</button>
            </div>
            <div class="nav-buttons-row">
              <button type="button" class="nav-icon-btn" id="btn-rot-l" aria-label="Rotate left" title="Rotate Left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
              <button type="button" class="nav-icon-btn" id="btn-rot-r" aria-label="Rotate right" title="Rotate Right">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
              </button>
              <button type="button" class="nav-icon-btn" id="btn-tilt-u" aria-label="Tilt up" title="Tilt Up">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>
              </button>
              <button type="button" class="nav-icon-btn" id="btn-tilt-d" aria-label="Tilt down" title="Tilt Down">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
              </button>
              <button type="button" class="nav-icon-btn" id="btn-zoom-in" aria-label="Zoom in" title="Zoom In">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
              </button>
              <button type="button" class="nav-icon-btn" id="btn-zoom-out" aria-label="Zoom out" title="Zoom Out">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
              </button>
            </div>
          </div>

          <!-- Storey Filter -->
          <div class="control-panel">
            <div class="control-panel-title">Storey Isolation</div>
            <div class="storey-mode-switch">
              <button type="button" class="storey-mode-btn active" id="btn-storey-ghost" title="Display active floor solid with surrounding storeys as translucent blueprint context">
                Ghost Context
              </button>
              <button type="button" class="storey-mode-btn" id="btn-storey-solo" title="Display only the active floor, hiding all other storeys">
                Solo Floor
              </button>
            </div>
            <div class="storey-selector-list" id="storey-buttons">
              ${BIM_CONFIG.storeys.map((st) => `
                <button type="button" class="storey-btn ${st.id === 'all' ? 'active' : ''}" data-storey="${st.id}">
                  <span>${st.name}</span>
                  <span style="font-family: var(--font-mono); font-size: 11px; opacity: 0.7">${st.elevation !== undefined ? `+${st.elevation.toFixed(1)}m` : ''}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Explode & Ghost Modes -->
          <div class="control-panel" style="display: flex; flex-direction: column; gap: 8px">
            <button type="button" class="toggle-btn-full" id="btn-explode" aria-pressed="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="7 8 12 3 17 8"></polyline>
                <polyline points="7 16 12 21 17 16"></polyline>
                <line x1="12" y1="3" x2="12" y2="21"></line>
              </svg>
              <span>Explode Storeys</span>
            </button>
            <button type="button" class="toggle-btn-full" id="btn-ghost" aria-pressed="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              <span>X-Ray / Ghost Shell</span>
            </button>
          </div>

          <!-- Discipline Layers -->
          <div class="control-panel">
            <div class="control-panel-title">Disciplines & Systems</div>
            <div class="layer-toggle-list" id="layer-toggles">
              ${BIM_CONFIG.layers.map((l) => `
                <div class="layer-toggle-item" data-layer="${l.id}">
                  <span class="layer-swatch" style="background: ${l.color}"></span>
                  <span>${l.name}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </aside>

        <!-- Main Viewport Stage -->
        <main class="stage-container">
          <div class="stage-viewport" id="model-stage-viewport">
            <div class="stage-canvas-host" id="three-canvas-host"></div>

            <!-- Top Left HUD Hint -->
            <div class="stage-hud-top-left">
              <div>Drag to orbit &middot; Scroll to zoom &middot; Click to inspect</div>
              <div id="hud-selected-summary" class="stage-hud-highlight">Unified Building · 6 Storeys · Complete Archi-Structure, Interiors & MEPF</div>
            </div>

            <!-- Top Right HUD Action Buttons -->
            <div class="stage-hud-top-right">
              <button type="button" class="hud-btn" id="btn-auto-walkthrough" title="Start Automatic Interior Walkthrough with MEPF & Clash Labels">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Auto Interior Walkthrough</span>
              </button>
              <button type="button" class="hud-btn active" id="btn-mode-realistic" title="Switch to Render Realistic View">
                <span>Render Realistic</span>
              </button>
              <button type="button" class="hud-btn" id="btn-mode-technical" title="Switch to Technical CAD (Shaded with Edges)">
                <span>Technical CAD</span>
              </button>
              <button type="button" class="hud-btn" id="btn-fullscreen" aria-label="Toggle fullscreen" title="Fullscreen View">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
                </svg>
                <span>Full</span>
              </button>
            </div>
          </div>

          <!-- Inspection Cards (Element Properties & Clash Report) -->
          <div class="inspection-grid">
            <!-- BIM Element Property Inspector -->
            <div class="inspection-card" id="card-element-inspector">
              <div class="inspection-card-header">
                <div class="inspection-card-title">BIM Element Inspector</div>
                <div class="badge badge-blue" id="inspector-badge">LOD 350 / 400</div>
              </div>
              <div id="inspector-content">
                <p style="color: var(--text-dark-muted); font-size: 14px; line-height: 1.6">
                  Select any structural column, beam, floor slab, supply duct, water pipe, sprinkler, cable tray, or interior element in the 3D model above to read its embedded IFC attributes and engineering specifications.
                </p>
              </div>
            </div>

            <!-- Clash Detection Report -->
            <div class="inspection-card" id="card-clash-report">
              <div class="inspection-card-header">
                <div class="inspection-card-title">Clash Detection Report</div>
                <div class="badge badge-red" id="clash-count-badge">${BIM_CONFIG.clashes.length} Active Clashes</div>
              </div>
              <div class="clash-list" id="clash-items-container">
                ${BIM_CONFIG.clashes.map((c) => `
                  <button type="button" class="clash-item-btn" data-clash-id="${c.id}">
                    <span class="clash-badge-dot"></span>
                    <span class="clash-code">${c.code}</span>
                    <span class="clash-title-text">${c.title}</span>
                    <span class="clash-floor-text">${c.storeyName}</span>
                  </button>
                `).join('')}
              </div>
              <div id="bcf-diagnosis-container" style="display: none"></div>
            </div>
          </div>
        </main>
      </div>
    </div>
  `;

  // Initialize WebGL engine inside the viewport host
  const canvasHost = section.querySelector('#three-canvas-host');
  if (canvasHost) {
    const engine = new BimViewerEngine(canvasHost);
    initExplorerEvents(section, engine);
  }

  return section;
}

function initExplorerEvents(root, engine) {
  // 0. Automatic Interior Walkthrough Toggle
  const walkBtn = root.querySelector('#btn-auto-walkthrough');
  let isWalking = false;
  walkBtn?.addEventListener('click', () => {
    isWalking = !isWalking;
    walkBtn.classList.toggle('active', isWalking);
    walkBtn.querySelector('span').textContent = isWalking ? 'Exit Walkthrough' : 'Auto Interior Walkthrough';
    engine.setAutoWalkthrough(isWalking);
    const hud = root.querySelector('#hud-selected-summary');
    if (hud) {
      hud.textContent = isWalking
        ? 'Automatic Interior Walkthrough Active · Showing MEPF Labels & Spatial Clashes'
        : 'Unified Building · 6 Storeys · Complete Archi-Structure, Interiors & MEPF';
    }
  });

  // 1. Camera View Presets
  const viewBtns = root.querySelectorAll('.view-btn');
  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      viewBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (isWalking) {
        isWalking = false;
        walkBtn?.classList.remove('active');
        if (walkBtn) walkBtn.querySelector('span').textContent = 'Auto Interior Walkthrough';
      }
      const view = btn.getAttribute('data-view');
      engine.setViewPreset(view);
    });
  });

  // 2. Camera Navigation Micro Buttons
  root.querySelector('#btn-rot-l')?.addEventListener('click', () => engine.rotateLeft());
  root.querySelector('#btn-rot-r')?.addEventListener('click', () => engine.rotateRight());
  root.querySelector('#btn-tilt-u')?.addEventListener('click', () => engine.tiltUp());
  root.querySelector('#btn-tilt-d')?.addEventListener('click', () => engine.tiltDown());
  root.querySelector('#btn-zoom-in')?.addEventListener('click', () => engine.zoomIn());
  root.querySelector('#btn-zoom-out')?.addEventListener('click', () => engine.zoomOut());

  // 3. Storey Mode (Ghost Context vs Solo Floor) & Storey Buttons
  const btnStoreyGhost = root.querySelector('#btn-storey-ghost');
  const btnStoreySolo = root.querySelector('#btn-storey-solo');
  const storeyBtns = root.querySelectorAll('.storey-btn');
  let currentStoreyMode = 'ghost';
  let activeStoreyId = 'all';

  btnStoreyGhost?.addEventListener('click', () => {
    btnStoreyGhost.classList.add('active');
    btnStoreySolo?.classList.remove('active');
    currentStoreyMode = 'ghost';
    engine.setStoreyDisplayMode('ghost');
  });

  btnStoreySolo?.addEventListener('click', () => {
    btnStoreySolo.classList.add('active');
    btnStoreyGhost?.classList.remove('active');
    currentStoreyMode = 'solo';
    engine.setStoreyDisplayMode('solo');
  });

  storeyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      storeyBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (isWalking) {
        isWalking = false;
        walkBtn?.classList.remove('active');
        if (walkBtn) walkBtn.querySelector('span').textContent = 'Auto Interior Walkthrough';
      }
      const storeyId = btn.getAttribute('data-storey');
      updateStoreyUI(storeyId);
    });
  });

  // 4. Explode Floors Toggle
  const explodeBtn = root.querySelector('#btn-explode');
  let isExploded = false;
  explodeBtn?.addEventListener('click', () => {
    isExploded = !isExploded;
    explodeBtn.classList.toggle('active', isExploded);
    explodeBtn.setAttribute('aria-pressed', isExploded.toString());
    explodeBtn.querySelector('span').textContent = isExploded ? 'Floors Exploded' : 'Explode Storeys';
    engine.setExplode(isExploded);
  });

  // 5. Ghost / X-Ray Mode Toggle
  const ghostBtn = root.querySelector('#btn-ghost');
  let isGhost = false;
  ghostBtn?.addEventListener('click', () => {
    isGhost = !isGhost;
    ghostBtn.classList.toggle('active', isGhost);
    ghostBtn.setAttribute('aria-pressed', isGhost.toString());
    ghostBtn.querySelector('span').textContent = isGhost ? 'X-Ray Active' : 'X-Ray / Ghost Shell';
    engine.setGhostMode(isGhost);
  });

  // 6. Discipline Layer Toggles
  const layerItems = root.querySelectorAll('.layer-toggle-item');
  const layerState = {};
  BIM_CONFIG.layers.forEach((l) => { layerState[l.id] = true; });

  layerItems.forEach((item) => {
    item.addEventListener('click', () => {
      const layerId = item.getAttribute('data-layer');
      layerState[layerId] = !layerState[layerId];
      item.classList.toggle('off', !layerState[layerId]);
      engine.setLayer(layerId, layerState[layerId]);
    });
  });

  // 7. Render Mode Toggle (PBR vs Technical CAD)
  const btnPbr = root.querySelector('#btn-mode-realistic');
  const btnCad = root.querySelector('#btn-mode-technical');
  btnPbr?.addEventListener('click', () => {
    btnPbr.classList.add('active');
    btnCad?.classList.remove('active');
    engine.setRenderMode('realistic');
    const hud = root.querySelector('#hud-selected-summary');
    if (hud && !engine.interaction.selectedObject) {
      hud.textContent = 'Render Realistic Mode · PBR Textures & Architectural Daylight';
    }
  });
  btnCad?.addEventListener('click', () => {
    btnCad.classList.add('active');
    btnPbr?.classList.remove('active');
    engine.setRenderMode('technical');
    const hud = root.querySelector('#hud-selected-summary');
    if (hud && !engine.interaction.selectedObject) {
      hud.textContent = 'Technical CAD Mode · Discipline Colors & Sharp Contour Edges';
    }
  });

  // 8. Fullscreen Toggle
  const viewport = root.querySelector('#model-stage-viewport');
  const fsBtn = root.querySelector('#btn-fullscreen');
  fsBtn?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      viewport?.requestFullscreen().catch(() => {
        viewport.classList.toggle('fullscreen');
      });
    } else {
      document.exitFullscreen();
    }
  });

  document.addEventListener('fullscreenchange', () => {
    const isFs = !!document.fullscreenElement;
    viewport?.classList.toggle('fullscreen', isFs);
  });

  // 9. Element Selection Callback from 3D Engine
  const inspectorContent = root.querySelector('#inspector-content');
  const inspectorBadge = root.querySelector('#inspector-badge');
  const hudSelectedSummary = root.querySelector('#hud-selected-summary');

  engine.setOnElementSelect((elem) => {
    const meta = elem.metadata || {};
    inspectorBadge.textContent = meta.lod || 'LOD 350';
    hudSelectedSummary.textContent = `${elem.name} · ${elem.spec}`;

    inspectorContent.innerHTML = `
      <div class="elem-name">${elem.name}</div>
      <div class="prop-list" style="margin-top: 16px">
        <div class="prop-row">
          <span class="prop-key">IFC Class</span>
          <span class="prop-val prop-val-highlight">${meta.ifcClass || 'IfcBuildingElement'}</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Specification</span>
          <span class="prop-val">${elem.spec}</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Discipline</span>
          <span class="prop-val">${elem.layer.toUpperCase()}</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Storey / Elevation</span>
          <span class="prop-val">Floor ${elem.storey}</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Fire Rating</span>
          <span class="prop-val">${meta.fireRating || 'REI 120'}</span>
        </div>
        ${meta.uValue && meta.uValue !== 'N/A' ? `
          <div class="prop-row">
            <span class="prop-key">Thermal U-Value</span>
            <span class="prop-val">${meta.uValue}</span>
          </div>
        ` : ''}
        ${meta.concreteGrade ? `
          <div class="prop-row">
            <span class="prop-key">Concrete Grade</span>
            <span class="prop-val">${meta.concreteGrade}</span>
          </div>
        ` : ''}
        <div class="prop-row">
          <span class="prop-key">OmniClass Code</span>
          <span class="prop-val" style="font-family: var(--font-mono); font-size: 11px">${meta.omniClass || '23-00 00'}</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">IFC GUID</span>
          <span class="prop-val" style="font-family: var(--font-mono); font-size: 11px; opacity: 0.8">${meta.guid}</span>
        </div>
      </div>
    `;
  });

  function updateStoreyUI(storeyId) {
    activeStoreyId = storeyId;
    engine.setStorey(storeyId, currentStoreyMode);

    if (storeyId === 'all') {
      hudSelectedSummary.textContent = 'Unified Building · 6 Storeys · Complete Archi-Structure, Interiors & MEPF';
      inspectorBadge.textContent = 'LOD 350 / 400';
      resetInspectorToDefault();
      updateClashFilter(null);
    } else {
      const summary = engine.building.getStoreySummary(storeyId);
      hudSelectedSummary.textContent = `Isolated: ${summary.name} · Elevation +${summary.elevation.toFixed(1)}m · ${summary.count} BIM Elements`;
      inspectorBadge.textContent = `STOREY L${storeyId}`;
      renderStoreyInspectorDetails(summary);
      updateClashFilter(parseInt(storeyId, 10));
    }
  }

  function renderStoreyInspectorDetails(summary) {
    inspectorContent.innerHTML = `
      <div class="elem-name">${summary.name}</div>
      <div class="prop-list" style="margin-top: 16px">
        <div class="prop-row">
          <span class="prop-key">Storey Datum</span>
          <span class="prop-val prop-val-highlight">+${summary.elevation.toFixed(2)} m AOD</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Floor Height</span>
          <span class="prop-val">${summary.height.toFixed(2)} m Floor-to-Floor</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Gross Floor Area (GFA)</span>
          <span class="prop-val">4,032 m² (Unified Footprint 72m x 56m)</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Active BIM Elements</span>
          <span class="prop-val">${summary.count} Modeled Components</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Active Disciplines</span>
          <span class="prop-val">${summary.layers.map((l) => l.toUpperCase()).join(' · ')}</span>
        </div>
        <div class="prop-row">
          <span class="prop-key">Representation Mode</span>
          <span class="prop-val">${currentStoreyMode === 'ghost' ? 'Solid Isolated + Blueprint Ghost Context' : 'Solo Floor Plate Isolated'}</span>
        </div>
      </div>
    `;
  }

  function resetInspectorToDefault() {
    inspectorContent.innerHTML = `
      <p style="color: var(--text-dark-muted); font-size: 14px; line-height: 1.6">
        Select any structural column, beam, floor slab, supply duct, water pipe, sprinkler, cable tray, or interior element in the 3D model above to read its embedded IFC attributes and engineering specifications.
      </p>
    `;
  }

  engine.setOnDeselect(() => {
    if (activeStoreyId === 'all') {
      hudSelectedSummary.textContent = 'Unified Building · 6 Storeys · Complete Archi-Structure, Interiors & MEPF';
      inspectorBadge.textContent = 'LOD 350 / 400';
      resetInspectorToDefault();
    } else {
      const summary = engine.building.getStoreySummary(activeStoreyId);
      hudSelectedSummary.textContent = `Isolated: ${summary.name} · Elevation +${summary.elevation.toFixed(1)}m · ${summary.count} BIM Elements`;
      inspectorBadge.textContent = `STOREY L${activeStoreyId}`;
      renderStoreyInspectorDetails(summary);
    }
  });

  // 10. Clash Selection Callback & Buttons
  const clashButtons = root.querySelectorAll('.clash-item-btn');
  const clashBadge = root.querySelector('#clash-count-badge');
  const clashContainer = root.querySelector('#clash-items-container');
  const bcfDiagnosisContainer = root.querySelector('#bcf-diagnosis-container');

  function updateClashFilter(targetStorey) {
    if (!clashBadge) return;
    if (targetStorey === null) {
      clashBadge.textContent = `${BIM_CONFIG.clashes.length} Active Clashes`;
      clashBadge.className = 'badge badge-red';
      clashButtons.forEach((btn) => {
        btn.style.display = 'flex';
      });
      const cleanMsg = root.querySelector('#clash-clean-message');
      if (cleanMsg) cleanMsg.remove();
    } else {
      let matchCount = 0;
      clashButtons.forEach((btn) => {
        const id = btn.getAttribute('data-clash-id');
        const c = BIM_CONFIG.clashes.find((cl) => cl.id === id);
        if (c && c.storey === targetStorey) {
          btn.style.display = 'flex';
          matchCount++;
        } else {
          btn.style.display = 'none';
        }
      });

      const cleanMsg = root.querySelector('#clash-clean-message');
      if (cleanMsg) cleanMsg.remove();

      if (matchCount > 0) {
        clashBadge.textContent = `${matchCount} Active Clash${matchCount > 1 ? 'es' : ''} on L${targetStorey}`;
        clashBadge.className = 'badge badge-red';
      } else {
        clashBadge.textContent = `0 Clashes on L${targetStorey} (Clean)`;
        clashBadge.className = 'badge badge-green';
        const msg = document.createElement('div');
        msg.id = 'clash-clean-message';
        msg.style.cssText = 'padding: 12px; font-size: 13px; color: var(--text-dark-muted); text-align: center; border: 1px dashed var(--border-dark); border-radius: var(--radius-sm); margin-top: 8px;';
        msg.textContent = `Zero multidisciplinary clashes detected on Level ${targetStorey}. MEP and structural coordination verified.`;
        clashContainer?.appendChild(msg);
      }
    }
  }

  function renderClashDetails(clash) {
    clashButtons.forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-clash-id') === clash.id);
    });

    bcfDiagnosisContainer.style.display = 'block';
    bcfDiagnosisContainer.innerHTML = `
      <div class="bcf-diagnosis-card">
        <div style="display: flex; justify-content: space-between; align-items: center">
          <div class="bcf-title">${clash.code}: ${clash.title}</div>
          <span class="badge badge-red" style="font-size: 11px">${clash.severity}</span>
        </div>
        <div class="bcf-desc">
          <strong>Disciplines:</strong> ${clash.disciplines.join(' vs ')} &middot;
          <strong>Location:</strong> ${clash.grid} (${clash.storeyName})
        </div>
        <div class="bcf-desc">
          <strong>Root Interference:</strong> ${clash.description}
        </div>
        <div class="bcf-remedy">
          <strong>Recommended Engineering Action:</strong> ${clash.recommendation}
        </div>
      </div>
    `;
  }

  clashButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isWalking) {
        isWalking = false;
        walkBtn?.classList.remove('active');
        if (walkBtn) walkBtn.querySelector('span').textContent = 'Auto Interior Walkthrough';
      }
      const clashId = btn.getAttribute('data-clash-id');
      const clash = engine.focusClash(clashId);
      if (clash) {
        renderClashDetails(clash);
      }
    });
  });

  engine.setOnClashSelect((clash) => {
    renderClashDetails(clash);
  });
}