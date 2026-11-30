// src/utils/cinematic-motion.js

export function initCinematicMotion() {
  // 1. Inject Architectural Elevation Scroll Ruler on the right margin
  injectElevationRuler();

  // 2. Tag sections, headings, and cards for staggered cinema reveals
  const revealTargets = document.querySelectorAll(
    '.section .section-kicker, .section .section-title, .section .section-lead, ' +
    '.section .card, .section .why-card, .section .dimension-card, .section .discipline-card, ' +
    '.section .standard-card, .section .myth-card, .section .contact-card, .section .join-card, ' +
    '.section .lifecycle-card, .section .scan-card, .inspection-card'
  );

  revealTargets.forEach((el, idx) => {
    el.classList.add('cine-reveal');
    // Stagger siblings cleanly within the same parent grid
    const siblingIndex = Array.from(el.parentElement?.children || []).indexOf(el);
    const delay = Math.min(Math.max(siblingIndex, 0) * 75, 420);
    el.style.setProperty('--cine-delay', `${delay}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealTargets.forEach((el) => observer.observe(el));

  // 3. Animate SVG architectural sketch paths on scroll
  const sketchLines = document.querySelectorAll('.arch-draw-line');
  sketchLines.forEach((line) => {
    const length = line.getTotalLength ? line.getTotalLength() : 600;
    line.style.strokeDasharray = `${length}`;
    line.style.strokeDashoffset = `${length}`;
  });

  const svgObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('draw-active');
          svgObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll('.arch-sketch-svg').forEach((svg) => svgObserver.observe(svg));

  // 4. Subtle parallax on background architectural sketches
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateScrollEffects();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScrollEffects();
}

function injectElevationRuler() {
  if (document.getElementById('arch-elevation-ruler')) return;

  const ruler = document.createElement('aside');
  ruler.id = 'arch-elevation-ruler';
  ruler.setAttribute('aria-hidden', 'true');
  ruler.innerHTML = `
    <div class="ruler-track">
      <div class="ruler-fill" id="ruler-fill-bar"></div>
    </div>
    <div class="ruler-readout" id="ruler-elevation-text">EL +00.0m</div>
  `;
  document.body.appendChild(ruler);
}

function updateScrollEffects() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

  // Update Architectural Elevation Gauge (+0.0m to +24.8m roof datum)
  const fill = document.getElementById('ruler-fill-bar');
  const readout = document.getElementById('ruler-elevation-text');
  if (fill) fill.style.height = `${(ratio * 100).toFixed(1)}%`;
  if (readout) {
    const elev = (ratio * 24.8).toFixed(1).padStart(4, '0');
    readout.textContent = `EL +${elev}m`;
  }

  // Subtle background position shift for drafting sketches
  document.querySelectorAll('.section:not(.section-dark)').forEach((sec, i) => {
    const rect = sec.getBoundingClientRect();
    const offset = rect.top * 0.08 * (i % 2 === 0 ? 1 : -1);
    sec.style.setProperty('--sketch-shift-y', `${offset.toFixed(1)}px`);
  });
}