import './styles/main.css';
import './styles/model-explorer.css';
import './styles/theme-redesign.css';
import './styles/blog.css';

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
import { createBlogSection } from './components/BlogSection.js';
import { createContactSection } from './components/ContactSection.js';
import { createJoinSection } from './components/JoinSection.js';
import { createFooter } from './components/Footer.js';
import { MepfWalkthrough } from './viewer/mepf-walkthrough.js';
import { initCinematicMotion } from './utils/cinematic-motion.js';

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = '';

  app.appendChild(createHeader());

  const hero = createHero();
  app.appendChild(hero);

  const walkthroughHost = hero.querySelector('#hero-walkthrough-container');
  if (walkthroughHost) {
    new MepfWalkthrough(walkthroughHost);
  }

  app.appendChild(createModelExplorer());
  app.appendChild(createWhyBim());
  app.appendChild(createDimensionsSection());
  app.appendChild(createDisciplinesSection());
  app.appendChild(createLifecycleSection());
  app.appendChild(createStandardsSection());
  app.appendChild(createScanToBimSection());
  app.appendChild(createMythsSection());
  app.appendChild(createBlogSection());
  app.appendChild(createContactSection());
  app.appendChild(createJoinSection());
  app.appendChild(createFooter());

  // Activate scroll choreography, self-drawing SVG sketches, and elevation gauge
  initCinematicMotion();
});