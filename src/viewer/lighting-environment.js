import * as THREE from 'three';

export class LightingEnvironment {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.lights = [];
    this.groundGroup = new THREE.Group();
    this.scene.add(this.groundGroup);
    this.treeGroups = [];

    this.setupSky();
    this.setupLighting();
    this.setupGround();
    this.setupGridLines();
  }

  setupSky() {
    const skyGeo = new THREE.SphereGeometry(800, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color(0x3B82F6) },
        horizonColor: { value: new THREE.Color(0xDBEAFE) },
        groundColor: { value: new THREE.Color(0xCBD5E1) },
        offset: { value: 30 },
        exponent: { value: 0.6 }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 groundColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          if (h > 0.0) {
            gl_FragColor = vec4(mix(horizonColor, topColor, max(pow(h, exponent), 0.0)), 1.0);
          } else {
            gl_FragColor = vec4(mix(horizonColor, groundColor, max(pow(-h, exponent), 0.0)), 1.0);
          }
        }
      `
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);
  }

  setupLighting() {
    // 1. Ambient / Hemisphere Light
    this.hemiLight = new THREE.HemisphereLight(0xD6E8FA, 0x8D9882, 0.78);
    this.scene.add(this.hemiLight);
    this.lights.push(this.hemiLight);

    // 2. Primary Directional Sunlight for 200k m² 15-Storey Campus
    this.sunLight = new THREE.DirectionalLight(0xFFF6EA, 3.2);
    this.sunLight.position.set(-60, -90, 180);
    this.sunLight.target.position.set(90, 70, 28);
    this.scene.add(this.sunLight.target);
    this.sunLight.castShadow = true;

    this.sunLight.shadow.mapSize.width = 4096;
    this.sunLight.shadow.mapSize.height = 4096;
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 500;

    const d = 160; // Frustum to encapsulate 180x156m 15-storey mega campus
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00015;
    this.sunLight.shadow.normalBias = 0.02;

    this.scene.add(this.sunLight);
    this.lights.push(this.sunLight);

    // 3. Fill Light (North-East bounce)
    this.fillLight = new THREE.DirectionalLight(0x93C5FD, 0.65);
    this.fillLight.position.set(220, 200, 100);
    this.scene.add(this.fillLight);
    this.lights.push(this.fillLight);
  }

  setupGround() {
    // 1. Outer Landscape Grass Disk
    const grassGeo = new THREE.CircleGeometry(750, 48);
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x3E7D46,
      roughness: 0.95,
      metalness: 0.0
    });
    this.grassMesh = new THREE.Mesh(grassGeo, grassMat);
    this.grassMesh.position.set(90, 70, -0.42);
    this.grassMesh.receiveShadow = true;
    this.groundGroup.add(this.grassMesh);

    // 2. Grand Urban Plaza & Sidewalk Granite Slab
    const plazaGeo = new THREE.BoxGeometry(260, 220, 0.35);
    const plazaMat = new THREE.MeshStandardMaterial({
      color: 0xCAD0D8,
      roughness: 0.85,
      metalness: 0.05
    });
    this.plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
    this.plazaMesh.position.set(90, 70, -0.2);
    this.plazaMesh.receiveShadow = true;
    this.groundGroup.add(this.plazaMesh);

    // 3. Front Street Boulevard Asphalt Roadway
    const roadGeo = new THREE.BoxGeometry(280, 24, 0.3);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.88,
      metalness: 0.02
    });
    this.roadMesh = new THREE.Mesh(roadGeo, roadMat);
    this.roadMesh.position.set(90, -32.0, -0.22);
    this.roadMesh.receiveShadow = true;
    this.groundGroup.add(this.roadMesh);

    // 4. Concrete Boulevard Curb
    const curbGeo = new THREE.BoxGeometry(280, 0.6, 0.14);
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0x94A3B8,
      roughness: 0.7,
      metalness: 0.1
    });
    this.curbMesh = new THREE.Mesh(curbGeo, curbMat);
    this.curbMesh.position.set(90, -19.7, 0.05);
    this.curbMesh.receiveShadow = true;
    this.curbMesh.castShadow = true;
    this.groundGroup.add(this.curbMesh);

    // 5. Contact Shadow Plane under campus footprint
    const contactGeo = new THREE.PlaneGeometry(210, 180);
    const contactMat = new THREE.MeshBasicMaterial({
      color: 0x0A131F,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    this.contactMesh = new THREE.Mesh(contactGeo, contactMat);
    this.contactMesh.position.set(90, 70, -0.01);
    this.groundGroup.add(this.contactMesh);

    // 6. Perimeter Architectural Trees
    this.addArchitecturalTrees();
  }

  addArchitecturalTrees() {
    const treePositions = [
      [-15.0, -12.0],
      [35.0, -16.0],
      [90.0, -16.0],
      [145.0, -16.0],
      [195.0, -12.0],
      [198.0, 45.0],
      [198.0, 95.0],
      [198.0, 145.0],
      [145.0, 158.0],
      [90.0, 158.0],
      [35.0, 158.0],
      [-15.0, 145.0],
      [-18.0, 95.0],
      [-18.0, 45.0]
    ];

    treePositions.forEach(([x, y]) => {
      const treeGroup = new THREE.Group();
      treeGroup.position.set(x, y, 0);

      const trunkGeo = new THREE.CylinderGeometry(0.24, 0.32, 4.2, 8);
      trunkGeo.rotateX(Math.PI / 2);
      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x5C4632,
        roughness: 0.9,
        metalness: 0.0
      });
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.set(0, 0, 2.1);
      trunk.castShadow = true;
      treeGroup.add(trunk);

      const leafMat = new THREE.MeshStandardMaterial({
        color: 0x367A43,
        roughness: 0.85,
        metalness: 0.0
      });

      const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 1), leafMat);
      canopy1.position.set(0, 0, 4.8);
      canopy1.castShadow = true;
      treeGroup.add(canopy1);

      const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 1), leafMat);
      canopy2.position.set(0.6, 0.4, 6.4);
      canopy2.castShadow = true;
      treeGroup.add(canopy2);

      this.groundGroup.add(treeGroup);
      this.treeGroups.push(treeGroup);
    });
  }

  setupGridLines() {
    const gx = [0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180];
    const gy = [-12, 0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156];
    this.gridLineMat = new THREE.LineDashedMaterial({
      color: 0x475569,
      dashSize: 1.2,
      gapSize: 0.8,
      linewidth: 1
    });

    // Grids A through Q along X
    gx.forEach((x) => {
      const pts = [
        new THREE.Vector3(x, -16.0, 0.01),
        new THREE.Vector3(x, 160.0, 0.01)
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, this.gridLineMat);
      line.computeLineDistances();
      this.groundGroup.add(line);
    });

    // Grids 1 through 15 along Y
    gy.forEach((y) => {
      const pts = [
        new THREE.Vector3(-16.0, y, 0.01),
        new THREE.Vector3(196.0, y, 0.01)
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, this.gridLineMat);
      line.computeLineDistances();
      this.groundGroup.add(line);
    });
  }

  setRenderMode(mode) {
    const isCad = mode === 'technical';
    this.skyMesh.visible = !isCad;
    this.contactMesh.visible = !isCad;
    this.treeGroups.forEach((t) => {
      t.visible = !isCad;
    });

    if (isCad) {
      this.plazaMesh.material.color.setHex(0x131F2E);
      this.grassMesh.material.color.setHex(0x0C1522);
      this.roadMesh.material.color.setHex(0x0F172A);
      this.curbMesh.material.color.setHex(0x334155);
      if (this.gridLineMat) this.gridLineMat.color.setHex(0x38BDF8);

      // Uniform high-contrast technical drafting illumination
      this.sunLight.castShadow = false;
      this.sunLight.intensity = 1.6;
      this.sunLight.color.setHex(0xE2E8F0);
      this.hemiLight.intensity = 1.3;
      this.fillLight.intensity = 1.1;
    } else {
      this.plazaMesh.material.color.setHex(0xCAD0D8);
      this.grassMesh.material.color.setHex(0x3E7D46);
      this.roadMesh.material.color.setHex(0x334155);
      this.curbMesh.material.color.setHex(0x94A3B8);
      if (this.gridLineMat) this.gridLineMat.color.setHex(0x475569);

      // Photorealistic architectural daylight illumination with soft shadows
      this.sunLight.castShadow = true;
      this.sunLight.intensity = 3.2;
      this.sunLight.color.setHex(0xFFF6EA);
      this.hemiLight.intensity = 0.78;
      this.fillLight.intensity = 0.65;
    }
  }
}
