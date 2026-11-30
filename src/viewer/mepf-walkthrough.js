import * as THREE from 'three';

export class MepfWalkthrough {
  constructor(container) {
    this.container = container;
    this.isRunning = true;
    this.speed = 0.024;
    this.progress = 0;
    this.shotIndex = 0;
    this.shotTimer = 0;
    this.shotDuration = 9.5; // Seconds per cinema shot before smooth shutter cut

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0E0B09);
    this.scene.fog = new THREE.FogExp2(0x0E0B09, 0.014);

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || 520;

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 180);
    this.smoothLookAt = new THREE.Vector3(0, 10, 2.5);
    this.currentRoll = 0;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;

    this.canvas = this.renderer.domElement;
    this.canvas.className = 'navisworks-canvas';
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;';
    this.container.appendChild(this.canvas);

    // Cinema Shutter Dissolve Overlay + Viewfinder Reticle
    this.buildCinemaViewfinder();

    this.buildMaterials();
    this.buildRichMepfCorridor();
    this.buildAtmosphericDust();
    this.setupLighting();
    this.setupCameraShots();

    // Initialize first shot immediately
    const startPos = this.shots[0].spline.getPointAt(0);
    this.camera.position.copy(startPos);
    this.smoothLookAt.copy(this.shots[0].spline.getPointAt(0.05));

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

  buildCinemaViewfinder() {
    this.shutterEl = document.createElement('div');
    this.shutterEl.style.cssText =
      'position:absolute;inset:0;background:#0D0A08;opacity:0;pointer-events:none;transition:opacity 0.38s cubic-bezier(0.22,1,0.36,1);z-index:2;';
    this.container.appendChild(this.shutterEl);

    this.reticleEl = document.createElement('div');
    this.reticleEl.className = 'cinema-viewfinder-overlay';
    this.reticleEl.innerHTML = `
      <div class="vf-corner vf-tl"></div>
      <div class="vf-corner vf-tr"></div>
      <div class="vf-corner vf-bl"></div>
      <div class="vf-corner vf-br"></div>
      <div class="vf-crosshair">+</div>
      <div class="vf-top-meta">
        <span><i class="vf-rec-dot"></i>REC &middot; <strong id="vf-shot-label">SHOT 01 // STEADICAM MEPF SPINE</strong></span>
        <span id="vf-timecode">00:00:00:00</span>
      </div>
      <div class="vf-bottom-meta">
        <span>ARRI ALEXA MINI LF &middot; 35MM ANAMORPHIC</span>
        <span>T2.8 &middot; 24.00 FPS &middot; ISO 800</span>
      </div>
    `;
    this.container.appendChild(this.reticleEl);
    this.shotLabelEl = this.reticleEl.querySelector('#vf-shot-label');
    this.timecodeEl = this.reticleEl.querySelector('#vf-timecode');
  }

  buildMaterials() {
    this.mats = {
      structure: new THREE.MeshStandardMaterial({ color: 0x57534E, roughness: 0.78, metalness: 0.12 }),
      hvacSupply: new THREE.MeshStandardMaterial({ color: 0x06B6D4, roughness: 0.24, metalness: 0.85 }),
      hvacReturn: new THREE.MeshStandardMaterial({ color: 0xE05319, roughness: 0.28, metalness: 0.82 }),
      acUnit: new THREE.MeshStandardMaterial({ color: 0xF4EFE6, roughness: 0.32, metalness: 0.55 }),
      acGrill: new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.5, metalness: 0.7 }),
      coldWater: new THREE.MeshStandardMaterial({ color: 0x2563EB, roughness: 0.26, metalness: 0.4 }),
      hotWater: new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.26, metalness: 0.4 }),
      chwSupply: new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.26, metalness: 0.4 }),
      drainPipe: new THREE.MeshStandardMaterial({ color: 0x44403C, roughness: 0.45, metalness: 0.2 }),
      firePipe: new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.22, metalness: 0.58 }),
      elecTray: new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.3, metalness: 0.78 }),
      brassValve: new THREE.MeshStandardMaterial({ color: 0xFBBF24, roughness: 0.2, metalness: 0.92 }),
      cablePower: new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.48 }),
      cableData: new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.48 }),
      cableFire: new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.48 }),
      edgeLine: new THREE.LineBasicMaterial({ color: 0x090706, transparent: true, opacity: 0.55 })
    };
  }

  setupLighting() {
    this.scene.add(new THREE.AmbientLight(0xF4EFE6, 1.1));
    const keyLight = new THREE.DirectionalLight(0xFFF3E0, 2.4);
    keyLight.position.set(18, -28, 38);
    this.scene.add(keyLight);

    // Warm architectural orange & cool cyan cinema rim lights along corridor
    const lights = [
      [0xE05319, -2.0, 6, 3.2],
      [0x38BDF8, 1.8, 18, 3.2],
      [0xF59E0B, -3.2, 30, 3.2],
      [0xE05319, 1.5, 44, 3.2],
      [0xEF4444, -0.5, 56, 3.2]
    ];
    lights.forEach(([col, x, y, z]) => {
      const pt = new THREE.PointLight(col, 3.4, 26);
      pt.position.set(x, y, z);
      this.scene.add(pt);
    });
  }

  buildAtmosphericDust() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = -8 + Math.random() * 72;
      positions[i * 3 + 2] = 0.3 + Math.random() * 3.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xFDE68A,
      size: 0.045,
      transparent: true,
      opacity: 0.45
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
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

    // HVAC Primary Supply Duct + VAVs + Diffusers
    const supplyDuct = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(1.4, L - 4, 0.65), this.mats.hvacSupply);
    supplyDuct.position.set(-1.7, L / 2 - 10, 3.15);

    for (let y = -6; y <= 60; y += 6) {
      const vav = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(0.9, 0.8, 0.45), this.mats.acUnit);
      vav.position.set(-0.4, y, 3.1);
      const br = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(2.2, 0.4, 0.3), this.mats.hvacSupply);
      br.position.set(0.8, y, 3.1);
      const diff = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(0.6, 0.6, 0.08), this.mats.acGrill);
      diff.position.set(1.8, y, 2.9);
    }

    // Spiral Return Duct
    const retDuct = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.26, 0.26, L - 4, 20), this.mats.hvacReturn);
    retDuct.position.set(3.2, L / 2 - 10, 3.0);

    // Ceiling Cassette AC Units + Refrigerant Pipes
    for (let y = 2; y <= 58; y += 14) {
      const acBody = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(1.5, 1.1, 0.36), this.mats.acUnit);
      acBody.position.set(2.4, y, 2.35);
      const acLouver = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(1.3, 0.9, 0.04), this.mats.acGrill);
      acLouver.position.set(2.4, y, 2.16);
    }
    [2.1, 2.22].forEach((rx) => {
      const refPipe = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.032, 0.032, L - 4, 12), this.mats.chwSupply);
      refPipe.position.set(rx, L / 2 - 10, 2.62);
    });

    // Cold Water, Hot Water, Chilled Water & Drainage Pipes
    const cwMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.09, 0.09, L - 4, 16), this.mats.coldWater);
    cwMain.position.set(0.35, L / 2 - 10, 3.4);
    const hwMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.075, 0.075, L - 4, 16), this.mats.hotWater);
    hwMain.position.set(0.85, L / 2 - 10, 3.4);
    const chwMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.14, 0.14, L - 4, 16), this.mats.chwSupply);
    chwMain.position.set(1.4, L / 2 - 10, 3.35);
    const drainMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.11, 0.11, L - 4, 16), this.mats.drainPipe);
    drainMain.position.set(4.3, L / 2 - 10, 2.55);

    // Brass Isolation Valves & Handwheels
    for (let vy = 0; vy <= 56; vy += 14) {
      [0.35, 0.85, 1.4].forEach((px) => {
        const vBody = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.13, 0.13, 0.35, 12), this.mats.brassValve);
        vBody.position.set(px, vy, 3.4);
        const wheel = this.addMeshWithEdges(corridor, new THREE.TorusGeometry(0.16, 0.022, 8, 20), this.mats.firePipe);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(px, vy, 3.6);
      });
    }

    // Firefighting Main + Branch Lines + Pendant Sprinklers
    const fireMain = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.095, 0.095, L - 4, 16), this.mats.firePipe);
    fireMain.position.set(-0.35, L / 2 - 10, 2.55);

    for (let py = -8; py <= 60; py += 3.5) {
      const fBranch = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.032, 0.032, 3.6, 10), this.mats.firePipe);
      fBranch.rotation.z = Math.PI / 2;
      fBranch.position.set(0.5, py, 2.55);

      [-0.35, 1.8].forEach((sx) => {
        const drop = this.addMeshWithEdges(corridor, new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8), this.mats.firePipe);
        drop.rotation.x = Math.PI / 2;
        drop.position.set(sx, py, 2.38);
        const head = this.addMeshWithEdges(corridor, new THREE.ConeGeometry(0.045, 0.06, 8), this.mats.brassValve);
        head.rotation.x = Math.PI;
        head.position.set(sx, py, 2.2);
      });
    }

    // 3-Tier Cable Trays + Multi-Core Wire Bundles
    const trayLevels = [
      { z: 3.1, cableMat: this.mats.cablePower },
      { z: 2.55, cableMat: this.mats.cableData },
      { z: 2.0, cableMat: this.mats.cableFire }
    ];
    trayLevels.forEach(({ z, cableMat }) => {
      const trayBase = this.addMeshWithEdges(corridor, new THREE.BoxGeometry(0.85, L - 4, 0.05), this.mats.elecTray);
      trayBase.position.set(-3.9, L / 2 - 10, z);
      [-4.16, -3.99, -3.81, -3.64].forEach((wx) => {
        const wireBundle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, L - 4, 8), cableMat);
        wireBundle.position.set(wx, L / 2 - 10, z + 0.065);
        corridor.add(wireBundle);
      });
    });
  }

  setupCameraShots() {
    this.shots = [
      {
        name: 'SHOT 01 // STEADICAM MEPF SPINE DOLLY',
        fov: 46,
        speed: 0.042,
        spline: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.2, -7.0, 1.55),
          new THREE.Vector3(0.4, 8.0, 1.75),
          new THREE.Vector3(-0.5, 24.0, 1.6),
          new THREE.Vector3(0.3, 40.0, 1.8)
        ])
      },
      {
        name: 'SHOT 02 // LOW-ANGLE VALVE & SPRINKLER PUSH-IN',
        fov: 38,
        speed: 0.036,
        spline: new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.1, 6.0, 1.25),
          new THREE.Vector3(0.7, 14.0, 1.65),
          new THREE.Vector3(0.4, 22.0, 2.05),
          new THREE.Vector3(0.2, 30.0, 2.25)
        ])
      },
      {
        name: 'SHOT 03 // CABLE TRAY & DUCTWORK TRACKING SHOT',
        fov: 50,
        speed: 0.045,
        spline: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-2.4, 48.0, 1.95),
          new THREE.Vector3(-1.8, 34.0, 2.15),
          new THREE.Vector3(-2.2, 20.0, 1.85),
          new THREE.Vector3(-1.5, 6.0, 2.05)
        ])
      },
      {
        name: 'SHOT 04 // WIDE ARCHITECTURAL CRANE SWEEP',
        fov: 54,
        speed: 0.038,
        spline: new THREE.CatmullRomCurve3([
          new THREE.Vector3(3.4, 2.0, 1.2),
          new THREE.Vector3(2.2, 18.0, 1.75),
          new THREE.Vector3(-1.2, 34.0, 2.1),
          new THREE.Vector3(1.8, 50.0, 1.5)
        ])
      }
    ];
  }

  switchToNextShot() {
    if (!this.shutterEl) return;
    this.shutterEl.style.opacity = '1';
    setTimeout(() => {
      if (!this.isRunning) return;
      this.shotIndex = (this.shotIndex + 1) % this.shots.length;
      this.progress = 0;
      const shot = this.shots[this.shotIndex];
      this.camera.fov = shot.fov;
      this.camera.updateProjectionMatrix();
      const p0 = shot.spline.getPointAt(0);
      this.camera.position.copy(p0);
      this.smoothLookAt.copy(shot.spline.getPointAt(0.06));
      if (this.shotLabelEl) this.shotLabelEl.textContent = shot.name;
      this.shutterEl.style.opacity = '0';
    }, 360);
  }

  animate() {
    if (!this.isRunning) return;
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this.shotTimer += delta;
    if (this.shotTimer >= this.shotDuration) {
      this.shotTimer = 0;
      this.switchToNextShot();
    }

    const activeShot = this.shots[this.shotIndex];
    // Smooth ease-in / ease-out velocity curve within each shot
    const easeFactor = 0.75 + 0.45 * Math.sin(this.progress * Math.PI);
    this.progress = Math.min(0.96, this.progress + delta * activeShot.speed * easeFactor);

    const basePos = activeShot.spline.getPointAt(this.progress);
    const aheadPos = activeShot.spline.getPointAt(Math.min(0.99, this.progress + 0.06));

    // Real Steadicam Human-Operator Micro-Sway & Breathing Cadence
    const swayX = Math.sin(elapsed * 1.45) * 0.045 + Math.cos(elapsed * 0.7) * 0.025;
    const swayZ = Math.sin(elapsed * 2.9) * 0.022 + Math.cos(elapsed * 1.1) * 0.018;
    basePos.x += swayX;
    basePos.z += swayZ;

    // Damped camera rig inertia
    this.camera.position.lerp(basePos, 0.14);

    // Slight upward tilt toward ceiling MEPF systems + damped operator gaze lag
    aheadPos.z += 0.35 + Math.sin(elapsed * 0.9) * 0.06;
    this.smoothLookAt.lerp(aheadPos, 0.085);

    // Subtle Steadicam Horizon Roll Banking into lateral turns
    const lateralDelta = this.smoothLookAt.x - this.camera.position.x;
    const targetRoll = THREE.MathUtils.clamp(-lateralDelta * 0.032, -0.055, 0.055);
    this.currentRoll = THREE.MathUtils.lerp(this.currentRoll, targetRoll, 0.06);

    this.camera.up.set(Math.sin(this.currentRoll), 0, Math.cos(this.currentRoll));
    this.camera.lookAt(this.smoothLookAt);

    // Subtle focal length breathing
    this.camera.fov = activeShot.fov + Math.sin(elapsed * 0.65) * 0.45;
    this.camera.updateProjectionMatrix();

    // Drift dust particles gently
    if (this.dustPoints) {
      this.dustPoints.rotation.z = Math.sin(elapsed * 0.15) * 0.02;
    }

    // Update live SMPTE Timecode (HH:MM:SS:FF at 24fps)
    if (this.timecodeEl) {
      const totalFrames = Math.floor(elapsed * 24);
      const ff = String(totalFrames % 24).padStart(2, '0');
      const ss = String(Math.floor(totalFrames / 24) % 60).padStart(2, '0');
      const mm = String(Math.floor(totalFrames / 1440) % 60).padStart(2, '0');
      this.timecodeEl.textContent = `01:${mm}:${ss}:${ff}`;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.isRunning = false;
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.renderer.dispose();
    if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
  }
}