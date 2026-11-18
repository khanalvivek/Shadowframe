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

  // 2. Mount Hero Banner & Continuous MEPF Flythrough Loop
  const hero = createHero();
  app.appendChild(hero);

  const walkthroughHost = hero.querySelector('#hero-walkthrough-container');
  if (walkthroughHost) {
    new MepfWalkthrough(walkthroughHost);
  }

  // 3. Mount Single Unified Building 3D Model Explorer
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
});