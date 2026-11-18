import * as THREE from 'three';

export class MepfWalkthrough {
  constructor(container) {
    this.container = container;
    this.isRunning = true;
    this.speed = 0.022;
    this.progress = 0;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0C1522);

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || 700;

    this.camera = new THREE.PerspectiveCamera(64, width / height, 0.2, 180);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: true
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    this.canvas = this.renderer.domElement;
    this.canvas.className = 'navisworks-canvas';
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;';
    this.container.appendChild(this.canvas);

    this.buildMaterials();
    this.buildRichMepfCorridor();
    this.setupLighting();
    this.setupCameraSpline();

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          this.camera.aspect = w / h;
          this.camera.updateProjectionMatrix();
          this.renderer.setSize(w, h, false);
        }
      }
    });
    this.resizeObserver.observe(this.container);

    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  buildMaterials() {
    this.mats = {
      structure: new THREE.MeshStandardMaterial({ color: 0x64748B, roughness: 0.78, metalness: 0.08 }),
      hvacSupply: new THREE.MeshStandardMaterial({ color: 0x06B6D4, roughness: 0.28, metalness: 0.82 }),
      hvacReturn: new THREE.MeshStandardMaterial({ color: 0xD946EF, roughness: 0.32, metalness: 0.78 }),
      acUnit: new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.35, metalness: 0.55 }),
      acGrill: new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.5, metalness: 0.7 }),
      coldWater: new THREE.MeshStandardMaterial({ color: 0x2563EB, roughness: 0.3, metalness: 0.3 }),
      hotWater: new THREE.MeshStandardMaterial({ color: 0xF97316, roughness: 0.3, metalness: 0.3 }),
      chwSupply: new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.3, metalness: 0.3 }),
      drainPipe: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.15 }),
      firePipe: new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.25, metalness: 0.5 }),
      elecTray: new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.35, metalness: 0.72 }),
      brassValve: new THREE.MeshStandardMaterial({ color: 0xFBBF24, roughness: 0.25, metalness: 0.88 }),
      cablePower: new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.5 }),
      cableData: new THREE.MeshStandardMaterial({ color: 0x3B82F6, roughness: 0.5 }),
      cableFire: new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.5 }),
      edgeLine: new THREE.LineBasicMaterial({ color: 0x050C17 })
    };
  }

  setupLighting() {
    this.scene.add(new THREE.AmbientLight(0xE2E8F0, 1.45));
    const sun = new THREE.DirectionalLight(0xFFFFFF, 2.2);
    sun.position.set(20, -30, 40);
    this.scene.add(sun);

    const lights = [
      [0x06B6D4, -1.5, 10, 3.2],
      [0xF59E0B, -3.5, 25, 3.2],
      [0x3B82F6, 1.5, 40, 3.2],
      [0xEF4444, 0.0, 52, 3.2]
    ];
    lights.forEach(([col, x, y, z]) => {
      const pt = new THREE.PointLight(col, 2.8, 28);
      pt.position.set(x, y, z);
      this.scene.add(pt);
    });
  }

  addMeshWithEdges(group, geo, mat) {
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);
    const edgesGeo = new THREE.EdgesGeometry(geo, 24);
    mesh.add(new THREE.LineSegments(edgesGeo, this.mats.edgeLine));
    return mesh;
  }

  buildRichMepfCorridor() {
    const corridor = new THREE.Group();
    this.scene.add(corridor);
    const L = 84;

    // Structural Slabs, Columns & Transverse Beams
    const slabGeo = new THREE.BoxGeometry(12, L, 0.3);
    const ceil = this.addMeshWithEdges(corridor, slabGeo, this.mats.structure);
    ceil.position.set(0, L / 2 - 10, 4.3);
    const flr = this.addMeshWithEdges(corridor, slabGeo, this.mats.structure);
    flr.position.set(0, L / 2 - 10, -0.2);

    for (let y = -10; y <= 64; y += 8) {
      [-5.4, 5.4].forEach((cx) => {
        const col = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(0.6, 0.6, 4.3), this.mats.structure);
        col.position.set(cx, y, 2.05);
      });
      const beam = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(11.4, 0.4, 0.65), this.mats.structure);
      beam.position.set(0, y, 3.85);
    }

    // 1. HVAC Primary Rectangular Supply Duct (1400x650mm) + Branches + VAV Boxes
    const supplyDuct = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(1.4, L - 4, 0.65), this.mats.hvacSupply);
    supplyDuct.position.set(-1.7, L / 2 - 10, 3.15);

    for (let y = -6; y <= 60; y += 6) {
      // VAV Terminal Box
      const vav = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(0.9, 0.8, 0.45), this.mats.acUnit);
      vav.position.set(-0.4, y, 3.1);
      // Branch Duct to Diffuser
      const br = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(2.2, 0.4, 0.3), this.mats.hvacSupply);
      br.position.set(0.8, y, 3.1);
      const diff = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(0.6, 0.6, 0.08), this.mats.acGrill);
      diff.position.set(1.8, y, 2.9);
    }

    // 2. Spiral Return Air Duct (520mm dia)
    const retDuct = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.26, 0.26, L - 4, 20), this.mats.hvacReturn);
    retDuct.position.set(3.2, L / 2 - 10, 3.0);

    // 3. Ceiling-Suspended Cassette & Ducted AC Indoor Units + Refrigerant Copper Pipes
    for (let y = 2; y <= 58; y += 14) {
      const acBody = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(1.5, 1.1, 0.36), this.mats.acUnit);
      acBody.position.set(2.4, y, 2.35);
      const acLouver = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(1.3, 0.9, 0.04), this.mats.acGrill);
      acLouver.position.set(2.4, y, 2.16);
      // Fan Grille on side
      const fanRing = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), this.mats.acGrill);
      fanRing.rotation.z = Math.PI / 2;
      fanRing.position.set(1.64, y, 2.35);
    }
    // Insulated Refrigerant Twin Lines (Liquid & Suction)
    [2.1, 2.22].forEach((rx) => {
      const refPipe = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.032, 0.032, L - 4, 12), this.mats.chwSupply);
      refPipe.position.set(rx, L / 2 - 10, 2.62);
    });

    // 4. All Types & Sizes of Pipes:
    // Cold Water Supply Main (DN100 - Royal Blue)
    const cwMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.09, 0.09, L - 4, 16), this.mats.coldWater);
    cwMain.position.set(0.35, L / 2 - 10, 3.4);
    // Cold Water Sub-branch (DN50)
    const cwSub = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.045, 0.045, L - 4, 12), this.mats.coldWater);
    cwSub.position.set(0.55, L / 2 - 10, 3.4);

    // Hot Water Supply & Return Pipes (DN80 & DN40 - Orange)
    const hwMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.075, 0.075, L - 4, 16), this.mats.hotWater);
    hwMain.position.set(0.85, L / 2 - 10, 3.4);
    const hwRet = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.04, 0.04, L - 4, 12), this.mats.hotWater);
    hwRet.position.set(1.05, L / 2 - 10, 3.4);

    // Chilled Water Header (DN200 - Sky Blue)
    const chwMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.14, 0.14, L - 4, 16), this.mats.chwSupply);
    chwMain.position.set(1.4, L / 2 - 10, 3.35);

    // Soil & Sanitary Drainage Pipe (DN150 - Dark Slate PVC)
    const drainMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.11, 0.11, L - 4, 16), this.mats.drainPipe);
    drainMain.position.set(4.3, L / 2 - 10, 2.55);

    // Isolation Valves & Pressure Gauges along Pipe Rack
    for (let vy = 0; vy <= 56; vy += 14) {
      [0.35, 0.85, 1.4].forEach((px) => {
        const vBody = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.13, 0.13, 0.35, 12), this.mats.brassValve);
        vBody.position.set(px, vy, 3.4);
        const wheel = this.addMeshWithEdges(corridor, new THREE.TorusGeometry(0.16, 0.022, 8, 20), this.mats.firePipe);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(px, vy, 3.6);
      });
    }

    // 5. Firefighting Main (DN150 Red) + Branch Range Pipes (DN50) + Pendant Sprinklers
    const fireMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.095, 0.095, L - 4, 16), this.mats.firePipe);
    fireMain.position.set(-0.35, L / 2 - 10, 2.55);

    for (let py = -8; py <= 60; py += 3.5) {
      // Cross branch pipe
      const fBranch = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.032, 0.032, 3.6, 10), this.mats.firePipe);
      fBranch.rotation.z = Math.PI / 2;
      fBranch.position.set(0.5, py, 2.55);

      // Pendant Drops & Brass Sprinkler Deflectors
      [-0.35, 1.8].forEach((sx) => {
        const drop = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8), this.mats.firePipe);
        drop.rotation.x = Math.PI / 2;
        drop.position.set(sx, py, 2.38);
        const head = this.addMeshWithEdges(corridor, new THREE.ConeGeometry(0.045, 0.06, 8), this.mats.brassValve);
        head.rotation.x = Math.PI;
        head.position.set(sx, py, 2.2);
      });
    }

    // 6. 3-Tier Perforated Cable Trays + Multi-Core Wire Bundles (HV Power, Data, Fire Alarm)
    const trayLevels = [
      { z: 3.1, cableMat: this.mats.cablePower },
      { z: 2.55, cableMat: this.mats.cableData },
      { z: 2.0, cableMat: this.mats.cableFire }
    ];
    trayLevels.forEach(({ z, cableMat }) => {
      const trayBase = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(0.85, L - 4, 0.05), this.mats.elecTray);
      trayBase.position.set(-3.9, L / 2 - 10, z);
      // Side flanges
      [-4.31, -3.49].forEach((fx) => {
        const flange = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(0.03, L - 4, 0.12), this.mats.elecTray);
        flange.position.set(fx, L / 2 - 10, z + 0.04);
      });
      // 4 Wire Bundles per tray
      [-4.16, -3.99, -3.81, -3.64].forEach((wx) => {
        const wireBundle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, L - 4, 8), cableMat);
        wireBundle.position.set(wx, L / 2 - 10, z + 0.065);
        corridor.add(wireBundle);
      });
    });
  }

  setupCameraSpline() {
    const points = [
      new THREE.Vector3(0.0, -8.0, 1.85),
      new THREE.Vector3(-0.4, 8.0, 2.1),
      new THREE.Vector3(0.5, 24.0, 1.8),
      new THREE.Vector3(-0.6, 40.0, 2.15),
      new THREE.Vector3(0.4, 54.0, 1.85),
      new THREE.Vector3(1.3, 60.0, 2.0),
      new THREE.Vector3(2.0, 44.0, 2.2),
      new THREE.Vector3(1.5, 26.0, 1.95),
      new THREE.Vector3(0.9, 8.0, 1.8)
    ];
    this.spline = new THREE.CatmullRomCurve3(points);
    this.spline.closed = true;
  }

  animate() {
    if (!this.isRunning) return;
    requestAnimationFrame(this.animate);
    const delta = this.clock.getDelta();
    this.progress = (this.progress + delta * this.speed) % 1.0;
    const camPos = this.spline.getPointAt(this.progress);
    const lookAtPos = this.spline.getPointAt((this.progress + 0.04) % 1.0);
    this.camera.position.copy(camPos);
    this.camera.lookAt(lookAtPos);
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.isRunning = false;
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.renderer.dispose();
    if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
  }
}