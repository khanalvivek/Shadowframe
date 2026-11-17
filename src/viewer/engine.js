import * as THREE from 'three';
import { BIM_CONFIG } from '../data/bim-model-data.js';
import { MaterialsManager } from './materials-manager.js';
import { LightingEnvironment } from './lighting-environment.js';
import { BuildingBuilder } from './building-builder.js';
import { ClashManager } from './clash-manager.js';
import { CameraManager } from './camera-manager.js';
import { InteractionManager } from './interaction.js';

export class BimViewerEngine {
  constructor(containerElement) {
    this.container = containerElement;

    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0F1B2A);

    // 2. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false
    });

    const width = this.container.clientWidth || 900;
    const height = this.container.clientHeight || 640;

    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';

    // 3. Materials Manager
    this.materialsManager = new MaterialsManager();

    // 4. Lighting & Environment (Sky, Sun, Plaza, Ground, Trees, Grids)
    this.lighting = new LightingEnvironment(this.scene, this.renderer);

    // 5. Building Model Builder
    this.building = new BuildingBuilder(this.materialsManager);
    this.scene.add(this.building.root);

    // 6. Clash Detection Visuals
    this.clashManager = new ClashManager(this.scene, this.materialsManager);

    // 7. Camera & OrbitControls
    this.cameraManager = new CameraManager(this.renderer, this.container);

    // 8. Interaction (Raycasting, Hover, Selection)
    this.interaction = new InteractionManager(
      this.cameraManager.camera,
      this.renderer.domElement,
      this.building,
      this.clashManager
    );

    // Animation & Render State
    this.clock = new THREE.Clock();
    this.isRunning = true;
    this.renderMode = 'realistic'; // 'realistic' | 'technical'

    // Explode animation lerping
    this.targetExplode = 0;
    this.currentExplode = 0;

    // Resize Observer
    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          this.renderer.setSize(width, height, false);
          this.cameraManager.resize(width, height);
        }
      }
    });
    this.resizeObserver.observe(this.container);

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  animate() {
    if (!this.isRunning) return;

    requestAnimationFrame(this.animate);

    const delta = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // Smoothly animate explode offset
    if (Math.abs(this.currentExplode - this.targetExplode) > 0.005) {
      this.currentExplode = THREE.MathUtils.lerp(this.currentExplode, this.targetExplode, 0.1);
      this.building.setExplodeOffset(this.currentExplode);
      this.clashManager.setExplodeOffset(this.currentExplode);
    }

    // Update camera controls
    this.cameraManager.update();

    // Update pulsing clash markers
    this.clashManager.update(elapsedTime);

    // Update selection box
    this.interaction.update();

    // Render Scene
    this.renderer.render(this.scene, this.cameraManager.camera);
  }

  // --- Public Control APIs ---

  setStorey(storeyId, displayMode = null) {
    this.building.setStoreyFilter(storeyId, displayMode);
    this.clashManager.filterByStorey(storeyId);

    if (storeyId !== 'all') {
      const idx = parseInt(storeyId, 10);
      const cfg = BIM_CONFIG.storeys.find((s) => s.id === idx);
      const targetZ = cfg ? cfg.elevation + cfg.height / 2 : 28.0;
      this.cameraManager.focusStorey(targetZ);
    } else {
      this.cameraManager.setView('iso');
    }
  }

  setStoreyDisplayMode(displayMode) {
    this.building.setStoreyDisplayMode(displayMode);
  }

  setLayer(layerId, isVisible) {
    this.building.setLayerVisibility(layerId, isVisible);
  }

  setExplode(isExploded) {
    this.targetExplode = isExploded ? 2.2 : 0.0;
  }

  setGhostMode(enableGhost) {
    this.building.setGhostMode(enableGhost);
  }

  setViewPreset(presetName) {
    this.cameraManager.setView(presetName);
  }

  focusClash(clashId) {
    const clash = this.clashManager.selectClash(clashId);
    if (clash) {
      const target = new THREE.Vector3(clash.location[0], clash.location[1], clash.location[2]);
      this.cameraManager.focusOn(target, 18);
    }
    return clash;
  }

  setRenderMode(mode) {
    this.renderMode = mode;
    this.lighting.setRenderMode(mode);
    this.building.setRenderMode(mode);

    if (mode === 'technical') {
      // Technical CAD mode: Deep engineering blueprint slate background, sharp contrast
      this.scene.background = new THREE.Color(0x0A111C);
      this.renderer.toneMappingExposure = 1.05;
    } else {
      // Render Realistic mode: Photorealistic architectural daylight rendering
      this.scene.background = new THREE.Color(0x0C1522);
      this.renderer.toneMappingExposure = 1.15;
    }
  }

  // Navigation shortcuts
  rotateLeft() { this.cameraManager.rotateLeft(); }
  rotateRight() { this.cameraManager.rotateRight(); }
  tiltUp() { this.cameraManager.tiltUp(); }
  tiltDown() { this.cameraManager.tiltDown(); }
  zoomIn() { this.cameraManager.zoomIn(); }
  zoomOut() { this.cameraManager.zoomOut(); }

  // Event handlers
  setOnElementSelect(callback) {
    this.interaction.onElementSelected = callback;
  }

  setOnClashSelect(callback) {
    this.interaction.onClashSelected = callback;
    this.clashManager.onClashSelectedCallback = callback;
  }

  setOnDeselect(callback) {
    this.interaction.onDeselected = callback;
  }

  destroy() {
    this.isRunning = false;
    this.resizeObserver.disconnect();
    this.renderer.dispose();
  }
}
