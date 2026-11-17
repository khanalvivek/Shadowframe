import * as THREE from 'three';
import { BIM_CONFIG } from '../data/bim-model-data.js';

export class ClashManager {
  constructor(scene, materialsManager) {
    this.scene = scene;
    this.mats = materialsManager;
    this.clashGroup = new THREE.Group();
    this.scene.add(this.clashGroup);

    this.clashVisuals = [];
    this.selectedClash = null;
    this.onClashSelectedCallback = null;

    this.initClashes();
  }

  initClashes() {
    BIM_CONFIG.clashes.forEach((clashData) => {
      const [x0, y0, z0, x1, y1, z1] = clashData.bb;
      const dx = Math.abs(x1 - x0);
      const dy = Math.abs(y1 - y0);
      const dz = Math.abs(z1 - z0);

      const markerGroup = new THREE.Group();
      markerGroup.position.set(
        (x0 + x1) / 2,
        (y0 + y1) / 2,
        (z0 + z1) / 2
      );

      // 1. Semi-transparent Collision Box
      const boxGeo = new THREE.BoxGeometry(dx + 0.1, dy + 0.1, dz + 0.1);
      const boxMat = new THREE.MeshBasicMaterial({
        color: 0xFF1744,
        transparent: true,
        opacity: 0.45,
        depthTest: true
      });
      const boxMesh = new THREE.Mesh(boxGeo, boxMat);
      markerGroup.add(boxMesh);

      // 2. High-visibility Wireframe Edges
      const edgeGeo = new THREE.EdgesGeometry(boxGeo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xFFFFFF,
        linewidth: 2
      });
      const wireframe = new THREE.LineSegments(edgeGeo, edgeMat);
      markerGroup.add(wireframe);

      // 3. Floating 3D Octahedron / Beacon Pin above collision
      const pinGeo = new THREE.OctahedronGeometry(0.32, 0);
      const pinMat = new THREE.MeshStandardMaterial({
        color: 0xFF0033,
        emissive: 0xFF1744,
        emissiveIntensity: 0.8,
        roughness: 0.2,
        metalness: 0.5
      });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.set(0, 0, dz / 2 + 0.5);
      markerGroup.add(pinMesh);

      markerGroup.userData = {
        isClashMarker: true,
        clashId: clashData.id,
        data: clashData,
        baseScale: 1.0,
        basePosition: markerGroup.position.clone(),
        pinMesh: pinMesh,
        boxMesh: boxMesh
      };

      this.clashGroup.add(markerGroup);
      this.clashVisuals.push(markerGroup);
    });
  }

  update(time) {
    // Pulse animation for clash markers
    const pulse = 1.0 + Math.sin(time * 4) * 0.15;
    this.clashVisuals.forEach((marker) => {
      if (marker.visible) {
        marker.userData.pinMesh.rotation.z += 0.02;
        marker.userData.pinMesh.rotation.y += 0.01;
        marker.userData.pinMesh.scale.set(pulse, pulse, pulse);
        marker.userData.boxMesh.material.opacity = 0.35 + Math.sin(time * 5) * 0.2;
      }
    });
  }

  setExplodeOffset(offset) {
    this.clashVisuals.forEach((marker) => {
      const s = marker.userData.data.storey;
      marker.position.z = marker.userData.basePosition.z + s * offset;
    });
  }

  filterByStorey(storeyId) {
    this.clashVisuals.forEach((marker) => {
      const c = marker.userData.data;
      if (storeyId === 'all') {
        marker.visible = true;
      } else {
        marker.visible = c.storey === parseInt(storeyId, 10);
      }
    });
  }

  selectClash(clashId) {
    const found = this.clashVisuals.find((m) => m.userData.clashId === clashId);
    if (found) {
      this.selectedClash = found.userData.data;
      if (this.onClashSelectedCallback) {
        this.onClashSelectedCallback(this.selectedClash);
      }
      return this.selectedClash;
    }
    return null;
  }
}
