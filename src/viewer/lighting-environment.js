import * as THREE from 'three';

export class LightingEnvironment {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.lights = [];
    this.groundGroup = new THREE.Group();
    this.scene.add(this.groundGroup);
    this.treeGroups = [];
    this.vehicles = [];
    this.pedestrians = [];

    this.setupEnvironmentReflections();
    this.setupSky();
    this.setupLighting();
    this.setupTopographyAndRoads();
    this.setupTrafficAndPedestrians();
    this.setupGridLines();
  }

  setupEnvironmentReflections() {
    if (!this.renderer) return;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    // Build a virtual sky/sun/ground dome for realistic PBR reflections
    const envScene = new THREE.Scene();
    const domeGeo = new THREE.SphereGeometry(50, 32, 16);
    const domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPos;
        void main() {
          float h = normalize(vPos).y;
          vec3 skyTop = vec3(0.18, 0.45, 0.85);
          vec3 horizon = vec3(0.90, 0.95, 1.0);
          vec3 ground = vec3(0.32, 0.36, 0.34);
          vec3 col = h >= 0.0 ? mix(horizon, skyTop, pow(h, 0.55)) : mix(horizon, ground, pow(-h, 0.4));
          // Sun specular hotspot
          float sunDot = max(dot(normalize(vPos), normalize(vec3(-0.3, -0.5, 0.8))), 0.0);
          col += vec3(1.0, 0.95, 0.85) * pow(sunDot, 32.0) * 1.8;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    envScene.add(new THREE.Mesh(domeGeo, domeMat));

    const envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = envRT.texture;
    this.scene.environmentIntensity = 0.95;
    pmrem.dispose();
  }

  setupSky() {
    const skyGeo = new THREE.SphereGeometry(850, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color(0x1D4ED8) },
        horizonColor: { value: new THREE.Color(0xE0F2FE) },
        groundColor: { value: new THREE.Color(0x94A3B8) },
        offset: { value: 25 },
        exponent: { value: 0.55 }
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
    this.scene.fog = new THREE.FogExp2(0xDBEAFE, 0.0012);
  }

  setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0xE0F2FE, 0x64748B, 0.9);
    this.scene.add(this.hemiLight);
    this.lights.push(this.hemiLight);

    // Warm Golden-Hour Architectural Sun
    this.sunLight = new THREE.DirectionalLight(0xFFF3E0, 3.2);
    this.sunLight.position.set(-45, -75, 135);
    this.sunLight.target.position.set(90, 70, 12);
    this.scene.add(this.sunLight.target);
    this.sunLight.castShadow = true;

    this.sunLight.shadow.mapSize.width = 4096;
    this.sunLight.shadow.mapSize.height = 4096;
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 420;

    const d = 140;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00015;
    this.sunLight.shadow.normalBias = 0.022;

    this.scene.add(this.sunLight);
    this.lights.push(this.sunLight);

    // Cool Sky Bounce Rim Light
    this.fillLight = new THREE.DirectionalLight(0x93C5FD, 0.75);
    this.fillLight.position.set(200, 180, 95);
    this.scene.add(this.fillLight);
    this.lights.push(this.fillLight);
  }

  setupTopographyAndRoads() {
    // Contoured 3D Topography Mesh
    const topoGeo = new THREE.PlaneGeometry(540, 540, 96, 96);
    const pos = topoGeo.attributes.position;
    const colors = [];
    const cValley = new THREE.Color(0x3B7A43);
    const cHill = new THREE.Color(0x4F8A4B);
    const cRidge = new THREE.Color(0x739660);

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i) + 90;
      const vy = pos.getY(i) + 70;
      const dx = Math.max(0, 28 - vx, vx - 152);
      const dy = Math.max(0, 12 - vy, vy - 128);
      const distOut = Math.hypot(dx, dy);

      let z = -0.35;
      if (distOut > 0) {
        const blend = Math.min(1, distOut / 35);
        const hills =
          Math.sin(vx * 0.032) * Math.cos(vy * 0.028) * 9.5 +
          Math.sin(vx * 0.075 + 1.1) * 3.2 +
          Math.cos(vy * 0.06) * 2.8;
        z = -0.35 + blend * (Math.max(0, hills) + distOut * 0.045);
      }
      pos.setZ(i, z);

      const t = THREE.MathUtils.clamp((z + 0.35) / 14.0, 0, 1);
      const col = cValley.clone().lerp(t < 0.5 ? cHill : cRidge, t);
      colors.push(col.r, col.g, col.b);
    }
    topoGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    topoGeo.computeVertexNormals();

    const topoMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.0
    });
    this.grassMesh = new THREE.Mesh(topoGeo, topoMat);
    this.grassMesh.position.set(90, 70, 0);
    this.grassMesh.receiveShadow = true;
    this.groundGroup.add(this.grassMesh);

    // Architectural Stone Plaza Apron
    const plazaGeo = new THREE.BoxGeometry(92, 76, 0.32);
    const plazaMat = new THREE.MeshStandardMaterial({ color: 0xD5DCE4, roughness: 0.78, metalness: 0.04 });
    this.plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
    this.plazaMesh.position.set(90, 70, -0.16);
    this.plazaMesh.receiveShadow = true;
    this.groundGroup.add(this.plazaMesh);

    // Perimeter Loop Roadway
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.85, metalness: 0.05 });
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xF8FAFC });

    const roads = [
      { w: 260, d: 14, x: 90, y: 24, horiz: true },
      { w: 260, d: 14, x: 90, y: 116, horiz: true },
      { w: 14, d: 106, x: 36, y: 70, horiz: false },
      { w: 14, d: 106, x: 144, y: 70, horiz: false }
    ];

    roads.forEach((r) => {
      const rMesh = new THREE.Mesh(new THREE.BoxGeometry(r.w, r.d, 0.28), roadMat);
      rMesh.position.set(r.x, r.y, -0.18);
      rMesh.receiveShadow = true;
      this.groundGroup.add(rMesh);

      if (r.horiz) {
        for (let lx = r.x - r.w / 2 + 4; lx < r.x + r.w / 2 - 4; lx += 7) {
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.25), dashMat);
          dash.position.set(lx, r.y, -0.03);
          this.groundGroup.add(dash);
        }
      } else {
        for (let ly = r.y - r.d / 2 + 4; ly < r.y + r.d / 2 - 4; ly += 7) {
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 3.2), dashMat);
          dash.position.set(r.x, ly, -0.03);
          this.groundGroup.add(dash);
        }
      }
    });

    this.addTreesAndStreetlights();
  }

  addTreesAndStreetlights() {
    const treeCoords = [
      [48, 34], [68, 34], [112, 34], [132, 34],
      [48, 106], [68, 106], [112, 106], [132, 106],
      [46, 54], [46, 86], [134, 54], [134, 86]
    ];

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5C4632, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2E7D32, roughness: 0.78 });

    treeCoords.forEach(([x, y]) => {
      const tg = new THREE.Group();
      tg.position.set(x, y, 0);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 3.6, 8), trunkMat);
      trunk.rotation.x = Math.PI / 2;
      trunk.position.z = 1.8;
      trunk.castShadow = true;
      tg.add(trunk);

      const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 1), leafMat);
      canopy.position.z = 4.2;
      canopy.castShadow = true;
      tg.add(canopy);

      this.groundGroup.add(tg);
      this.treeGroups.push(tg);
    });
  }

  setupTrafficAndPedestrians() {
    const carColors = [0xDC2626, 0x2563EB, 0xF8FAFC, 0xD97706, 0x059669, 0x475569];
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0F172A, roughness: 0.08, metalness: 0.2, clearcoat: 1.0 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });

    const createVehicle = (colorHex, isBus = false) => {
      const car = new THREE.Group();
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.22,
        metalness: 0.65,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1
      });
      const len = isBus ? 8.5 : 4.4;
      const wid = isBus ? 2.4 : 1.9;
      const hgt = isBus ? 2.6 : 1.0;

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(len, wid, hgt), bodyMat);
      chassis.position.z = 0.35 + hgt / 2;
      chassis.castShadow = true;
      car.add(chassis);

      if (!isBus) {
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.65, 0.72), glassMat);
        cabin.position.set(-0.2, 0, 1.65);
        car.add(cabin);
      }

      const wOffsets = isBus ? [-3.0, 0, 3.0] : [-1.35, 1.35];
      wOffsets.forEach((wx) => {
        [-wid / 2, wid / 2].forEach((wy) => {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12), wheelMat);
          w.position.set(wx, wy, 0.36);
          car.add(w);
        });
      });
      return car;
    };

    const routes = [
      { axis: 'x', fixed: 21.0, dir: 1, min: -30, max: 210, speed: 14, offset: 0, color: carColors[0] },
      { axis: 'x', fixed: 21.0, dir: 1, min: -30, max: 210, speed: 14, offset: 110, color: carColors[2] },
      { axis: 'x', fixed: 27.0, dir: -1, min: -30, max: 210, speed: 12, offset: 40, color: carColors[1], bus: true },
      { axis: 'x', fixed: 27.0, dir: -1, min: -30, max: 210, speed: 12, offset: 160, color: carColors[3] },
      { axis: 'x', fixed: 113.0, dir: 1, min: -30, max: 210, speed: 15, offset: 70, color: carColors[4] },
      { axis: 'x', fixed: 119.0, dir: -1, min: -30, max: 210, speed: 13, offset: 20, color: carColors[5] },
      { axis: 'y', fixed: 33.0, dir: -1, min: 20, max: 120, speed: 10, offset: 15, color: carColors[0] },
      { axis: 'y', fixed: 39.0, dir: 1, min: 20, max: 120, speed: 11, offset: 65, color: carColors[1] },
      { axis: 'y', fixed: 141.0, dir: -1, min: 20, max: 120, speed: 10, offset: 35, color: carColors[2] },
      { axis: 'y', fixed: 147.0, dir: 1, min: 20, max: 120, speed: 11, offset: 85, color: carColors[3] }
    ];

    routes.forEach((rt) => {
      const mesh = createVehicle(rt.color, !!rt.bus);
      if (rt.axis === 'y') mesh.rotation.z = Math.PI / 2;
      this.groundGroup.add(mesh);
      this.vehicles.push({ mesh, ...rt });
    });

    const shirtColors = [0x2563EB, 0xDC2626, 0x059669, 0xD97706, 0x7C3AED, 0xF8FAFC];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xF1C27D, roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.85 });

    for (let i = 0; i < 16; i++) {
      const person = new THREE.Group();
      const torsoMat = new THREE.MeshStandardMaterial({ color: shirtColors[i % shirtColors.length], roughness: 0.7 });

      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.78), pantsMat);
      legL.position.set(-0.1, 0, 0.39);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.78), pantsMat);
      legR.position.set(0.1, 0, 0.39);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.62), torsoMat);
      torso.position.set(0, 0, 1.08);
      torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), skinMat);
      head.position.set(0, 0, 1.54);

      person.add(legL, legR, torso, head);
      this.groundGroup.add(person);

      const onHorizontal = i < 10;
      this.pedestrians.push({
        mesh: person,
        legL,
        legR,
        axis: onHorizontal ? 'x' : 'y',
        fixed: onHorizontal ? (i % 2 === 0 ? 33.5 : 106.5) : (i % 2 === 0 ? 45.5 : 134.5),
        min: onHorizontal ? 44 : 34,
        max: onHorizontal ? 136 : 106,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 1.35 + (i % 4) * 0.2,
        phase: i * 11.5
      });
    }
  }

  update(elapsedTime) {
    this.vehicles.forEach((v) => {
      const span = v.max - v.min;
      const dist = (elapsedTime * v.speed + v.offset) % span;
      const coord = v.dir === 1 ? v.min + dist : v.max - dist;
      if (v.axis === 'x') {
        v.mesh.position.set(coord, v.fixed, 0);
      } else {
        v.mesh.position.set(v.fixed, coord, 0);
      }
    });

    this.pedestrians.forEach((p) => {
      const span = p.max - p.min;
      const cycle = ((elapsedTime * p.speed + p.phase) % (span * 2));
      const goingForward = cycle < span;
      const coord = goingForward ? p.min + cycle : p.max - (cycle - span);

      if (p.axis === 'x') {
        p.mesh.position.set(coord, p.fixed, 0);
        p.mesh.rotation.z = goingForward ? 0 : Math.PI;
      } else {
        p.mesh.position.set(p.fixed, coord, 0);
        p.mesh.rotation.z = goingForward ? Math.PI / 2 : -Math.PI / 2;
      }

      const swing = Math.sin(elapsedTime * 7.5 + p.phase) * 0.45;
      p.legL.rotation.y = swing;
      p.legR.rotation.y = -swing;
    });
  }

  setSiteVisibility(visible) {
    this.groundGroup.visible = visible;
  }

  setupGridLines() {
    this.gridLineMat = new THREE.LineDashedMaterial({ color: 0x475569, dashSize: 1.2, gapSize: 0.8 });
    for (let x = 54; x <= 126; x += 9) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 38, 0.02), new THREE.Vector3(x, 102, 0.02)]);
      const line = new THREE.Line(geo, this.gridLineMat);
      line.computeLineDistances();
      this.groundGroup.add(line);
    }
    for (let y = 42; y <= 98; y += 8) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(50, y, 0.02), new THREE.Vector3(130, y, 0.02)]);
      const line = new THREE.Line(geo, this.gridLineMat);
      line.computeLineDistances();
      this.groundGroup.add(line);
    }
  }

  setRenderMode(mode) {
    const isCad = mode === 'technical';
    this.skyMesh.visible = !isCad;
    this.treeGroups.forEach((t) => { t.visible = !isCad; });
    if (this.scene.fog) {
      this.scene.fog.color.setHex(isCad ? 0x0A111C : 0xDBEAFE);
    }
    if (isCad) {
      this.plazaMesh.material.color.setHex(0x131F2E);
      this.sunLight.castShadow = false;
      this.sunLight.intensity = 1.6;
      this.hemiLight.intensity = 1.3;
    } else {
      this.plazaMesh.material.color.setHex(0xD5DCE4);
      this.sunLight.castShadow = true;
      this.sunLight.intensity = 3.2;
      this.hemiLight.intensity = 0.9;
    }
  }
}