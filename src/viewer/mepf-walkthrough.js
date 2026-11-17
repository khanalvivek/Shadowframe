import * as THREE from 'three';

/**
 * MepfWalkthrough — Clean Autodesk Navisworks-style MEPF Coordination Flythrough
 * 
 * Features:
 * - Navisworks discipline color coding (Cyan HVAC Supply, Magenta HVAC Return,
 *   Royal Blue CHW Supply, Sky Blue CHW Return, Signal Red Fire, Safety Yellow Electrical).
 * - "Shaded with Edges" rendering using crisp edge linework for CAD/BIM precision.
 * - Clean technical lighting without murky fog for maximum spatial clarity.
 * - Seamless closed Catmull-Rom spline loop running at 60fps in the landing page background.
 */
export class MepfWalkthrough {
  constructor(container) {
    this.container = container;
    this.isRunning = true;
    this.speed = 0.022; // Smooth cinematic cruising speed
    this.progress = 0;
    this.showEdges = true;

    // 1. Scene with clean Navisworks light-slate technical backdrop
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0C1522); // Clean dark technical slate

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || 700;

    // 2. Camera: Wide architectural field-of-view (62°) for corridor immersion
    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.2, 180);

    // 3. Renderer with antialiasing and high precision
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
    this.canvas.style.position = 'absolute';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.objectFit = 'cover';
    this.canvas.style.pointerEvents = 'none';

    this.container.appendChild(this.canvas);

    this.edgeLines = [];
    this.buildNavisworksMaterials();
    this.buildNavisworksCorridor();
    this.setupCleanLighting();
    this.setupCameraSpline();

    // Resize Observer for responsive canvas sizing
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

  buildNavisworksMaterials() {
    // Navisworks Standard Discipline Color Palette
    this.mats = {
      // Structure: Clean architectural concrete
      structure: new THREE.MeshStandardMaterial({
        color: 0x94A3B8,
        roughness: 0.75,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      }),
      // HVAC Supply Air: Navisworks Vibrant Cyan / Teal
      hvacSupply: new THREE.MeshStandardMaterial({
        color: 0x06B6D4,
        roughness: 0.28,
        metalness: 0.82,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      }),
      // HVAC Return Air: Navisworks Magenta / Purple
      hvacReturn: new THREE.MeshStandardMaterial({
        color: 0xD946EF,
        roughness: 0.32,
        metalness: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      }),
      // Chilled Water Supply: Vivid Royal Blue
      chwSupply: new THREE.MeshStandardMaterial({
        color: 0x2563EB,
        roughness: 0.3,
        metalness: 0.25,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      }),
      // Chilled Water Return: Sky Cyan Blue
      chwReturn: new THREE.MeshStandardMaterial({
        color: 0x38BDF8,
        roughness: 0.3,
        metalness: 0.25,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      }),
      // Fire Sprinklers: Signal Red
      fireSprinkler: new THREE.MeshStandardMaterial({
        color: 0xEF4444,
        roughness: 0.25,
        metalness: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      }),
      // Electrical Containment: Navisworks Safety Amber / Yellow
      elecTray: new THREE.MeshStandardMaterial({
        color: 0xF59E0B,
        roughness: 0.35,
        metalness: 0.7,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      }),
      // Brass Valves & Sprinkler Heads
      brassValve: new THREE.MeshStandardMaterial({
        color: 0xFBBF24,
        roughness: 0.25,
        metalness: 0.88
      }),
      // Cables (Power Orange & Telecom Blue)
      cablePower: new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.5 }),
      cableData: new THREE.MeshStandardMaterial({ color: 0x3B82F6, roughness: 0.5 }),
      // Technical Edge Linework (Navisworks Shaded with Edges)
      edgeLine: new THREE.LineBasicMaterial({
        color: 0x050C17,
        linewidth: 1.5
      })
    };
  }

  setupCleanLighting() {
    // Crisp ambient illumination for total spatial visibility
    const amb = new THREE.AmbientLight(0xE2E8F0, 1.4);
    this.scene.add(amb);

    // Primary key sunlight for clean specular reflections on sheet metal
    const sun = new THREE.DirectionalLight(0xFFFFFF, 2.2);
    sun.position.set(20, -30, 40);
    this.scene.add(sun);

    // Accent technical inspection spotlights along the service corridor
    const spotCyan = new THREE.PointLight(0x06B6D4, 2.8, 25);
    spotCyan.position.set(-1.5, 12, 3.2);
    this.scene.add(spotCyan);

    const spotYellow = new THREE.PointLight(0xF59E0B, 2.8, 25);
    spotYellow.position.set(-3.5, 28, 3.2);
    this.scene.add(spotYellow);

    const spotBlue = new THREE.PointLight(0x3B82F6, 2.8, 25);
    spotBlue.position.set(1.0, 44, 3.2);
    this.scene.add(spotBlue);
  }

  // Helper: creates solid mesh + Navisworks crisp dark edge outlines
  addMeshWithEdges(group, geo, mat) {
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    // Add Navisworks black CAD outline edges
    const edgesGeo = new THREE.EdgesGeometry(geo, 24);
    const line = new THREE.LineSegments(edgesGeo, this.mats.edgeLine);
    mesh.add(line);
    this.edgeLines.push(line);

    return mesh;
  }

  buildNavisworksCorridor() {
    const corridor = new THREE.Group();
    this.scene.add(corridor);

    const corridorLength = 80;

    // 1. Structural Concrete Slabs (Ceiling Soffit & Floor)
    const slabGeo = new THREE.BoxGeometry(11, corridorLength, 0.3);
    const ceiling = this.addMeshWithEdges(corridor, slabGeo, this.mats.structure);
    ceiling.position.set(0, corridorLength / 2 - 10, 4.2);

    const floor = this.addMeshWithEdges(corridor, slabGeo, this.mats.structure);
    floor.position.set(0, corridorLength / 2 - 10, -0.2);

    // Structural Concrete Columns & Transfer Girders every 10m
    for (let y = -10; y <= 60; y += 10) {
      // 600x600 RC Columns on sides
      const colGeo = new THREE.BoxGeometry(0.6, 0.6, 4.2);
      const colL = this.addMeshWithEdges(corridor, colGeo, this.mats.structure);
      colL.position.set(-5.0, y, 2.0);

      const colR = this.addMeshWithEdges(corridor, colGeo, this.mats.structure);
      colR.position.set(5.0, y, 2.0);

      // Transverse Beam spanning across ceiling
      const beamGeo = new THREE.BoxGeometry(10.6, 0.4, 0.65);
      const beam = this.addMeshWithEdges(corridor, beamGeo, this.mats.structure);
      beam.position.set(0, y, 3.75);
    }

    // 2. Navisworks HVAC Supply Air Duct (1400 x 700 mm Cyan)
    const supplyDuctGeo = new THREE.BoxGeometry(1.4, corridorLength - 4, 0.7);
    const supplyDuct = this.addMeshWithEdges(corridor, supplyDuctGeo, this.mats.hvacSupply);
    supplyDuct.position.set(-1.8, corridorLength / 2 - 10, 3.0);

    // Transverse Duct Reinforcement Flanges every 3 meters
    const flangeGeo = new THREE.BoxGeometry(1.48, 0.08, 0.78);
    for (let y = -8; y <= 58; y += 3) {
      const flange = this.addMeshWithEdges(corridor, flangeGeo, this.mats.hvacSupply);
      flange.position.set(-1.8, y, 3.0);

      // Unistrut Trapeze Hangers holding the duct
      const hangerGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.8, 8);
      const hL = this.addMeshWithEdges(corridor, hangerGeo, this.mats.structure);
      hL.position.set(-2.6, y, 3.65);
      const hR = this.addMeshWithEdges(corridor, hangerGeo, this.mats.structure);
      hR.position.set(-1.0, y, 3.65);
    }

    // Secondary Supply Duct Branch Crossings
    for (let y = 0; y <= 50; y += 15) {
      const branchGeo = new THREE.BoxGeometry(2.5, 0.5, 0.35);
      const branch = this.addMeshWithEdges(corridor, branchGeo, this.mats.hvacSupply);
      branch.position.set(0.2, y, 3.1);

      // Supply Diffusers
      const diffGeo = new THREE.BoxGeometry(0.6, 0.6, 0.1);
      const diff = this.addMeshWithEdges(corridor, diffGeo, this.mats.hvacSupply);
      diff.position.set(1.4, y, 2.85);
    }

    // 3. Navisworks HVAC Return Air Duct (500 mm dia Magenta)
    const returnDuctGeo = new THREE.CylinderGeometry(0.26, 0.26, corridorLength - 4, 20);
    const returnDuct = this.addMeshWithEdges(corridor, returnDuctGeo, this.mats.hvacReturn);
    returnDuct.position.set(2.8, corridorLength / 2 - 10, 2.9);

    // Return Duct Radial Rib Brackets
    const ribGeo = new THREE.TorusGeometry(0.28, 0.03, 8, 20);
    for (let y = -8; y <= 58; y += 4) {
      const rib = this.addMeshWithEdges(corridor, ribGeo, this.mats.hvacReturn);
      rib.rotation.x = Math.PI / 2;
      rib.position.set(2.8, y, 2.9);
    }

    // 4. Navisworks Chilled Water Pipe Headers (DN150 Supply & Return)
    const chwGeo = new THREE.CylinderGeometry(0.12, 0.12, corridorLength - 4, 16);
    
    // Blue Supply Header
    const chwSupply = this.addMeshWithEdges(corridor, chwGeo, this.mats.chwSupply);
    chwSupply.position.set(0.6, corridorLength / 2 - 10, 3.3);

    // Sky Cyan Return Header
    const chwReturn = this.addMeshWithEdges(corridor, chwGeo, this.mats.chwReturn);
    chwReturn.position.set(1.1, corridorLength / 2 - 10, 3.3);

    // Hydronic In-Line Valves with Red and Blue Handwheels
    const valveGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.45, 12);
    const wheelGeo = new THREE.TorusGeometry(0.19, 0.025, 8, 24);

    [4, 24, 44].forEach((vy) => {
      // Supply Valve
      const v1 = this.addMeshWithEdges(corridor, valveGeo, this.mats.brassValve);
      v1.position.set(0.6, vy, 3.3);
      const w1 = this.addMeshWithEdges(corridor, wheelGeo, this.mats.fireSprinkler);
      w1.rotation.x = Math.PI / 2;
      w1.position.set(0.6, vy, 3.55);

      // Return Valve
      const v2 = this.addMeshWithEdges(corridor, valveGeo, this.mats.brassValve);
      v2.position.set(1.1, vy, 3.3);
      const w2 = this.addMeshWithEdges(corridor, wheelGeo, this.mats.chwSupply);
      w2.rotation.x = Math.PI / 2;
      w2.position.set(1.1, vy, 3.55);
    });

    // 5. Navisworks Fire Sprinkler Main (Signal Red DN100 with Pendant Drops)
    const sprinklerMainGeo = new THREE.CylinderGeometry(0.065, 0.065, corridorLength - 4, 16);
    const sprinklerMain = this.addMeshWithEdges(corridor, sprinklerMainGeo, this.mats.fireSprinkler);
    sprinklerMain.position.set(-0.3, corridorLength / 2 - 10, 2.5);

    // Pendant Sprinkler Heads
    const dropGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8);
    dropGeo.rotateX(Math.PI / 2);
    const headGeo = new THREE.ConeGeometry(0.045, 0.06, 8);
    headGeo.rotateX(Math.PI);

    for (let py = -8; py <= 58; py += 3.5) {
      const drop = this.addMeshWithEdges(corridor, dropGeo, this.mats.fireSprinkler);
      drop.position.set(-0.3, py, 2.3);

      const head = this.addMeshWithEdges(corridor, headGeo, this.mats.brassValve);
      head.position.set(-0.3, py, 2.1);
    }

    // 6. Navisworks Electrical Cable Containment Trays (Safety Yellow 600x100mm)
    const trayGeo = new THREE.BoxGeometry(0.75, corridorLength - 4, 0.1);
    
    // Upper Tray (High Voltage)
    const tray1 = this.addMeshWithEdges(corridor, trayGeo, this.mats.elecTray);
    tray1.position.set(-3.8, corridorLength / 2 - 10, 2.8);

    // Lower Tray (Data & Telecom)
    const tray2 = this.addMeshWithEdges(corridor, trayGeo, this.mats.elecTray);
    tray2.position.set(-3.8, corridorLength / 2 - 10, 2.2);

    // Multi-circuit Cable Bundles
    const cableGeo = new THREE.CylinderGeometry(0.04, 0.04, corridorLength - 4, 8);
    [-4.05, -3.8, -3.55].forEach((cx, idx) => {
      // Power Cables (Orange)
      const pCable = new THREE.Mesh(cableGeo, this.mats.cablePower);
      pCable.position.set(cx, corridorLength / 2 - 10, 2.9);
      corridor.add(pCable);

      // Data Cables (Blue)
      const dCable = new THREE.Mesh(cableGeo, this.mats.cableData);
      dCable.position.set(cx, corridorLength / 2 - 10, 2.3);
      corridor.add(dCable);
    });
  }

  setupCameraSpline() {
    // Navisworks Camera Walkthrough Path
    // Smoothly cruises through the service corridor at eye-level with the MEPF services
    const points = [
      new THREE.Vector3(0.0, -8.0, 1.9),
      new THREE.Vector3(-0.3, 8.0, 2.15),
      new THREE.Vector3(0.4, 24.0, 1.85),
      new THREE.Vector3(-0.6, 38.0, 2.2),
      new THREE.Vector3(0.3, 52.0, 1.9),
      new THREE.Vector3(1.2, 58.0, 2.05),
      // Loop back along right side of corridor
      new THREE.Vector3(2.0, 44.0, 2.25),
      new THREE.Vector3(1.6, 26.0, 2.0),
      new THREE.Vector3(1.0, 8.0, 1.85)
    ];

    this.spline = new THREE.CatmullRomCurve3(points);
    this.spline.closed = true;
  }

  animate() {
    if (!this.isRunning) return;
    requestAnimationFrame(this.animate);

    const delta = this.clock.getDelta();
    // Progress smoothly loops from 0.0 to 1.0
    this.progress = (this.progress + delta * this.speed) % 1.0;

    const camPos = this.spline.getPointAt(this.progress);
    const lookAtPos = this.spline.getPointAt((this.progress + 0.04) % 1.0);

    this.camera.position.copy(camPos);
    this.camera.lookAt(lookAtPos);

    this.renderer.render(this.scene, this.camera);
  }

  toggleEdges(show) {
    this.showEdges = show;
    this.edgeLines.forEach((line) => {
      line.visible = show;
    });
  }

  setSpeed(newSpeed) {
    this.speed = newSpeed;
  }

  pause() {
    this.isRunning = false;
  }

  resume() {
    if (!this.isRunning) {
      this.isRunning = true;
      requestAnimationFrame(this.animate);
    }
  }

  destroy() {
    this.isRunning = false;
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    this.renderer.dispose();
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}
