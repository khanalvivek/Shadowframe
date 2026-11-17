import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class CameraManager {
  constructor(renderer, domElement) {
    this.domElement = domElement;
    this.renderer = renderer;

    const aspect = domElement.clientWidth / domElement.clientHeight || 1.5;
    this.camera = new THREE.PerspectiveCamera(34, aspect, 0.5, 1200);
    this.camera.up.set(0, 0, 1); // Z is vertical elevation in BIM

    this.defaultTarget = new THREE.Vector3(90.0, 70.0, 28.0);
    this.defaultPosition = new THREE.Vector3(-60.0, -90.0, 130.0);

    this.camera.position.copy(this.defaultPosition);

    this.controls = new OrbitControls(this.camera, renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.screenSpacePanning = true;
    this.controls.minDistance = 10.0;
    this.controls.maxDistance = 850.0;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.02; // Prevent going beneath ground
    this.controls.target.copy(this.defaultTarget);

    // Smooth transition state
    this.isTransitioning = false;
    this.targetPosition = new THREE.Vector3();
    this.targetLookAt = new THREE.Vector3();
    this.transitionAlpha = 0;
  }

  update() {
    if (this.isTransitioning) {
      this.camera.position.lerp(this.targetPosition, 0.08);
      this.controls.target.lerp(this.targetLookAt, 0.08);

      if (this.camera.position.distanceTo(this.targetPosition) < 0.1 &&
          this.controls.target.distanceTo(this.targetLookAt) < 0.1) {
        this.camera.position.copy(this.targetPosition);
        this.controls.target.copy(this.targetLookAt);
        this.isTransitioning = false;
      }
    }
    this.controls.update();
  }

  resize(width, height) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  // Camera View Presets scaled for 200k m² 15-storey mega-complex
  setView(presetName) {
    const target = new THREE.Vector3(90.0, 70.0, 28.0);
    let pos;

    switch (presetName) {
      case 'iso':
        pos = new THREE.Vector3(-60.0, -90.0, 130.0);
        break;
      case 'front': // South Elevation looking at Complex Colonnades
        pos = new THREE.Vector3(90.0, -170.0, 36.0);
        break;
      case 'side': // West Elevation looking at Block E & Skybridges
        pos = new THREE.Vector3(-140.0, 70.0, 36.0);
        break;
      case 'plan': // Master Plan Top-down View
        pos = new THREE.Vector3(90.0, 69.9, 310.0);
        break;
      default:
        pos = this.defaultPosition.clone();
    }

    this.animateTo(pos, target);
  }

  focusOn(position, distance = 16) {
    const offset = new THREE.Vector3(-distance * 0.7, -distance * 0.8, distance * 0.6);
    const newPos = position.clone().add(offset);
    this.animateTo(newPos, position);
  }

  focusStorey(targetZ) {
    // Dynamic perspective framing that keeps campus context while highlighting elevation
    // targetZ ranges from 2.4 (Level 0) to 56.5 (Level 14)
    const target = new THREE.Vector3(90.0, 70.0, 14.0 + targetZ * 0.45);
    const offset = new THREE.Vector3(-115.0, -125.0, 78.0);
    const newPos = target.clone().add(offset);
    this.animateTo(newPos, target);
  }

  animateTo(newPosition, newTarget) {
    this.targetPosition.copy(newPosition);
    this.targetLookAt.copy(newTarget);
    this.isTransitioning = true;
  }

  // Toolbar incremental navigation helpers
  rotateLeft(angleDeg = 15) {
    const rad = (angleDeg * Math.PI) / 180;
    this.orbitHorizontal(rad);
  }

  rotateRight(angleDeg = 15) {
    const rad = (-angleDeg * Math.PI) / 180;
    this.orbitHorizontal(rad);
  }

  orbitHorizontal(deltaRad) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const radius = Math.hypot(offset.x, offset.y);
    const currentAngle = Math.atan2(offset.y, offset.x);
    const newAngle = currentAngle + deltaRad;

    offset.x = radius * Math.cos(newAngle);
    offset.y = radius * Math.sin(newAngle);

    this.animateTo(this.controls.target.clone().add(offset), this.controls.target);
  }

  tiltUp(angleDeg = 10) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.z = Math.min(offset.z + 6.0, 72.0);
    this.animateTo(this.controls.target.clone().add(offset), this.controls.target);
  }

  tiltDown(angleDeg = 10) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.z = Math.max(offset.z - 6.0, 3.0);
    this.animateTo(this.controls.target.clone().add(offset), this.controls.target);
  }

  zoomIn(factor = 0.8) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    if (offset.length() > this.controls.minDistance + 4) {
      offset.multiplyScalar(factor);
      this.animateTo(this.controls.target.clone().add(offset), this.controls.target);
    }
  }

  zoomOut(factor = 1.25) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    if (offset.length() < this.controls.maxDistance - 20) {
      offset.multiplyScalar(factor);
      this.animateTo(this.controls.target.clone().add(offset), this.controls.target);
    }
  }
}
