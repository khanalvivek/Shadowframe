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
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0F1B2A);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', stencil: false });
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
    this.renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';

    this.materialsManager = new MaterialsManager();
    this.lighting = new LightingEnvironment(this.scene, this.renderer);
    this.building = new BuildingBuilder(this.materialsManager);
    this.scene.add(this.building.root);
    this.clashManager = new ClashManager(this.scene, this.materialsManager);
    this.cameraManager = new CameraManager(this.renderer, this.container);
    this.interaction = new InteractionManager(this.cameraManager.camera, this.renderer.domElement, this.building, this.clashManager);

    this.clock = new THREE.Clock();
    this.isRunning = true;
    this.renderMode = 'realistic';
    this.targetExplode = 0;
    this.currentExplode = 0;

    // Automatic Interior Walkthrough Spline & State
    this.isAutoWalkthrough = false;
    this.walkProgress = 0;
    this.walkSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(60, 70, 2.3),    // Enter Level 0 West Lobby
      new THREE.Vector3(73, 69, 2.5),    // View CLASH-03 (Fire Main vs LED) & Supply Duct
      new THREE.Vector3(85, 69, 2.5),    // Central MEPF Spine (Fire, Sprinklers, Cable Trays)
      new THREE.Vector3(102, 70, 2.5),   // Cold & Hot Water Mains
      new THREE.Vector3(114, 68, 2.1),   // Kitchen & Washroom Water Connections
      new THREE.Vector3(114, 73, 2.1),   // Washroom Fixtures
      new THREE.Vector3(98, 70, 6.8),    // Ascend to Level 1
      new THREE.Vector3(84, 70, 6.8),    // Inspect CLASH-01 (Duct vs RC Beam)
      new THREE.Vector3(70, 52, 6.5),    // Engineering Workstations & Monitors
      new THREE.Vector3(98, 86, 6.5),    // Ceiling AC Units & Branch Ducts
      new THREE.Vector3(104, 72.5, 10.8),// Ascend to Level 2 & Inspect CLASH-02
      new THREE.Vector3(78, 67, 10.6),   // Level 2 Server Racks & Cable Trays
      new THREE.Vector3(62, 70, 2.4)     // Loop back to Level 0 Lobby
    ], true);

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          this.renderer.setSize(w, h, false);
          this.cameraManager.resize(w, h);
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

    if (Math.abs(this.currentExplode - this.targetExplode) > 0.005) {
      this.currentExplode = THREE.MathUtils.lerp(this.currentExplode, this.targetExplode, 0.1);
      this.building.setExplodeOffset(this.currentExplode);
      this.clashManager.setExplodeOffset(this.currentExplode);
    }

    // Update animated road vehicles & walking pedestrians
    this.lighting.update(elapsedTime);

    if (this.isAutoWalkthrough) {
      this.walkProgress = (this.walkProgress + delta * 0.028) % 1.0;
      const pos = this.walkSpline.getPointAt(this.walkProgress);
      const lookTarget = this.walkSpline.getPointAt((this.walkProgress + 0.035) % 1.0);
      // Tilt gaze slightly upward toward ceiling MEPF & clash labels
      lookTarget.z += 0.75;
      this.cameraManager.camera.position.lerp(pos, 0.12);
      this.cameraManager.controls.target.lerp(lookTarget, 0.12);
      this.cameraManager.camera.lookAt(this.cameraManager.controls.target);
    } else {
      this.cameraManager.update();
    }

    this.clashManager.update(elapsedTime);
    this.interaction.update();
    this.renderer.render(this.scene, this.cameraManager.camera);
  }

  setAutoWalkthrough(enabled) {
    this.isAutoWalkthrough = enabled;
    this.building.setWalkthroughLabelsVisible(enabled);
    if (enabled) {
      this.walkProgress = 0;
      this.cameraManager.isTransitioning = false;
      this.cameraManager.camera.fov = 60;
      this.cameraManager.camera.updateProjectionMatrix();
    } else {
      this.cameraManager.camera.fov = 34;
      this.cameraManager.camera.updateProjectionMatrix();
      this.cameraManager.setView('iso');
    }
  }

  setStorey(storeyId, displayMode = null) {
    if (this.isAutoWalkthrough) this.setAutoWalkthrough(false);
    this.building.setStoreyFilter(storeyId, displayMode);
    this.clashManager.filterByStorey(storeyId);
    if (storeyId !== 'all') {
      const idx = parseInt(storeyId, 10);
      const cfg = BIM_CONFIG.storeys.find((s) => s.id === idx);
      this.cameraManager.focusStorey(cfg ? cfg.elevation + cfg.height / 2 : 12.0);
    } else {
      this.cameraManager.setView('iso');
    }
  }

  setStoreyDisplayMode(displayMode) { this.building.setStoreyDisplayMode(displayMode); }

  setLayer(layerId, isVisible) {
    if (layerId === 'site') {
      this.lighting.setSiteVisibility(isVisible);
    } else {
      this.building.setLayerVisibility(layerId, isVisible);
    }
  }

  setExplode(isExploded) { this.targetExplode = isExploded ? 2.2 : 0.0; }
  setGhostMode(enableGhost) { this.building.setGhostMode(enableGhost); }
  setViewPreset(presetName) {
    if (this.isAutoWalkthrough) this.setAutoWalkthrough(false);
    this.cameraManager.setView(presetName);
  }

  focusClash(clashId) {
    if (this.isAutoWalkthrough) this.setAutoWalkthrough(false);
    const clash = this.clashManager.selectClash(clashId);
    if (clash) {
      this.cameraManager.focusOn(new THREE.Vector3(...clash.location), 14);
    }
    return clash;
  }

  setRenderMode(mode) {
    this.renderMode = mode;
    this.lighting.setRenderMode(mode);
    this.building.setRenderMode(mode);
    this.scene.background = new THREE.Color(mode === 'technical' ? 0x0A111C : 0x0C1522);
    this.renderer.toneMappingExposure = mode === 'technical' ? 1.05 : 1.15;
  }

  rotateLeft() { this.cameraManager.rotateLeft(); }
  rotateRight() { this.cameraManager.rotateRight(); }
  tiltUp() { this.cameraManager.tiltUp(); }
  tiltDown() { this.cameraManager.tiltDown(); }
  zoomIn() { this.cameraManager.zoomIn(); }
  zoomOut() { this.cameraManager.zoomOut(); }

  setOnElementSelect(cb) { this.interaction.onElementSelected = cb; }
  setOnClashSelect(cb) { this.interaction.onClashSelected = cb; this.clashManager.onClashSelectedCallback = cb; }
  setOnDeselect(cb) { this.interaction.onDeselected = cb; }

  destroy() {
    this.isRunning = false;
    this.resizeObserver.disconnect();
    this.renderer.dispose();
  }
}