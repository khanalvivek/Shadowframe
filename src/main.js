import './styles/main.css';
import './styles/model-explorer.css';

import { createHeader } from './components/Header.js';
import { createHero } from './components/Hero.js';
import { createModelExplorer } from './components/ModelExplorerUI.js';
import { createWhyBim } from './components/WhyBim.js';
import { createDimensionsSection } from './components/DimensionsSection.js';
import { createDisciplinesSection } from './components/DisciplinesSection.js';
import { createLifecycleSection } from './components/LifecycleSection.js';
import { createStandardsSection } from './components/StandardsSection.js';
import { createScanToBimSection } from './components/ScanToBimSection.js';
import { createMythsSection } from './components/MythsSection.js';
import { createContactSection } from './components/ContactSection.js';
import { createJoinSection } from './components/JoinSection.js';
import { createFooter } from './components/Footer.js';
import { MepfWalkthrough } from './viewer/mepf-walkthrough.js';

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = '';

  // 1. Mount Navigation Header
  app.appendChild(createHeader());

  // 2. Mount Hero Banner
  const hero = createHero();
  app.appendChild(hero);

  // Initialize the clean Navisworks-style MEPF walkthrough directly in the Hero landing page background
  const walkthroughHost = hero.querySelector('#hero-walkthrough-container');
  if (walkthroughHost) {
    const mepfWalkthrough = new MepfWalkthrough(walkthroughHost);

    // Wire Navisworks HUD buttons in the landing page
    const pauseBtn = hero.querySelector('#btn-walkthrough-pause');
    const pauseLabel = hero.querySelector('#label-pause-play');
    let isPaused = false;

    pauseBtn?.addEventListener('click', () => {
      isPaused = !isPaused;
      if (isPaused) {
        mepfWalkthrough.pause();
        pauseLabel.textContent = 'Play';
      } else {
        mepfWalkthrough.resume();
        pauseLabel.textContent = 'Pause';
      }
    });

    const speedBtn = hero.querySelector('#btn-walkthrough-speed');
    const speedLabel = hero.querySelector('#label-speed');
    let currentSpeed = 0.022;

    speedBtn?.addEventListener('click', () => {
      if (currentSpeed === 0.022) {
        currentSpeed = 0.045;
        speedLabel.textContent = '2.0x';
      } else {
        currentSpeed = 0.022;
        speedLabel.textContent = '1.0x';
      }
      mepfWalkthrough.setSpeed(currentSpeed);
    });

    const edgesBtn = hero.querySelector('#btn-toggle-edges');
    let showEdges = true;
    edgesBtn?.addEventListener('click', () => {
      showEdges = !showEdges;
      edgesBtn.classList.toggle('active', showEdges);
      mepfWalkthrough.toggleEdges(showEdges);
    });
  }

  // 3. Mount 3D Model Explorer for Large 8-Storey Commercial Building
  app.appendChild(createModelExplorer());

  // 4. Mount Educational & Comparative Engineering Sections
  app.appendChild(createWhyBim());
  app.appendChild(createDimensionsSection());
  app.appendChild(createDisciplinesSection());
  app.appendChild(createLifecycleSection());
  app.appendChild(createStandardsSection());
  app.appendChild(createScanToBimSection());
  app.appendChild(createMythsSection());

  // 5. Mount Engineering Contact & Advisory Section
  app.appendChild(createContactSection());

  // 6. Mount Community Join Section
  app.appendChild(createJoinSection());

  // 7. Mount Footer
  app.appendChild(createFooter());

  console.log('Shadowframe v2.4 initialized with 15-storey, 5-block mega-complex (~200k m² GFA) & Navisworks MEPF walkthrough loop.');
});
