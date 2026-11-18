// 1. In createModelExplorer() HTML template:
// Replace the <p class="section-lead"> text with:
      <p class="section-lead">
        A unified 6-storey headquarters building set within contoured topography, active roadways, and pedestrian walkways. Inspect complete architectural-structural framing, interior furniture, electronics, lighting, and fully connected MEPF networks (rooftop water tanks feeding washrooms and kitchens, HVAC ducts, AC units, firefighting mains, sprinklers, and cable trays).
      </p>

// 2. Inside <div class="stage-hud-top-right">, add the Auto Walkthrough button right before Render Realistic:
              <button type="button" class="hud-btn" id="btn-auto-walkthrough" title="Start Automatic Interior Walkthrough with MEPF & Clash Labels">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Auto Interior Walkthrough</span>
              </button>

// 3. Inside initExplorerEvents(root, engine), wire the Auto Walkthrough toggle:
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