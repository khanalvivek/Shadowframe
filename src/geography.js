import './styles/main.css';
import './styles/model-explorer.css';
import './styles/theme-redesign.css';

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createHeader } from './components/Header.js';
import { createFooter } from './components/Footer.js';

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = '';
  app.appendChild(createHeader());

  const main = document.createElement('main');
  main.innerHTML = `
    <!-- Geography Hero Banner -->
    <section class="section section-dark" style="padding-top: 72px; padding-bottom: 64px;">
      <div class="container">
        <div class="section-kicker" style="color: var(--brand-blue-light)">
          <span style="display: inline-block; width: 10px; height: 10px; background: var(--brand-blue-light); border-radius: 2px"></span>
          <span>Geospatial Engineering &amp; GIS Digital Twins</span>
        </div>
        <h1 class="hero-title" style="color: #FFFFFF; max-width: 820px; margin-top: 12px;">
          Geography, Terrain &amp; Spatial Infrastructure Intelligence
        </h1>
        <p class="hero-lead" style="max-width: 680px; margin-top: 16px;">
          Bridging regional GIS topography, road corridors, hydrology, and cadastral footprints with building-scale BIM models for municipal digital twins and infrastructure planning.
        </p>

        <div class="hero-metrics-strip">
          <div class="hero-metric-pill"><strong>DEM / DTM</strong> 3D Elevation &amp; Contour Modeling</div>
          <div class="hero-metric-pill"><strong>GIS + BIM</strong> Geo-Referenced IFC &amp; CityGML</div>
          <div class="hero-metric-pill"><strong>LiDAR / UAV</strong> Photogrammetry &amp; Corridor Mapping</div>
        </div>
      </div>
    </section>

    <!-- Interactive 3D GIS Terrain & Urban Digital Twin -->
    <section class="section section-dark" style="padding-top: 0;">
      <div class="container">
        <div class="stage-viewport" id="geo-stage-viewport" style="height: 540px; position: relative;">
          <div id="geo-canvas-host" style="width: 100%; height: 100%;"></div>
          <div class="stage-hud-top-left">
            <div>Drag to orbit &middot; Scroll to zoom &middot; Interactive 3D GIS Digital Twin</div>
            <div class="stage-hud-highlight" id="geo-hud-status">Hypsometric Elevation Terrain &middot; Corridor Network &amp; Building Footprints</div>
          </div>
          <div class="stage-hud-top-right">
            <button type="button" class="hud-btn active" id="btn-geo-contours">Contour Lines</button>
            <button type="button" class="hud-btn active" id="btn-geo-buildings">3D Buildings</button>
            <button type="button" class="hud-btn" id="btn-geo-reset">Reset View</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Core Geospatial Capabilities -->
    <section class="section">
      <div class="container">
        <div class="section-kicker" style="color: var(--brand-blue)">
          <span>Spatial Workflows</span>
        </div>
        <h2 class="section-title">From Regional Geography to Site Coordinates</h2>
        <p class="section-lead" style="max-width: 680px;">
          Every vertical asset sits within a wider geographic watershed, road network, and geological profile. Integrating GIS with BIM eliminates coordinate drift and site-interface clashes.
        </p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; margin-top: 36px;">
          <div class="card" style="padding: 28px;">
            <div style="font-family: var(--font-mono); font-size: 12px; color: var(--brand-blue); font-weight: 600;">01 · TERRAIN &amp; TOPOGRAPHY</div>
            <h3 style="margin-top: 10px; font-size: 20px; font-weight: 700;">Digital Elevation &amp; Slope Analysis</h3>
            <p style="margin-top: 10px; color: #475569; line-height: 1.65; font-size: 15px;">
              Generate high-resolution Triangulated Irregular Networks (TIN), elevation contours, cut-and-fill earthwork volumes, and flood-risk watershed simulations directly from survey and satellite DEMs.
            </p>
          </div>

          <div class="card" style="padding: 28px;">
            <div style="font-family: var(--font-mono); font-size: 12px; color: var(--brand-blue); font-weight: 600;">02 · LINEAR INFRASTRUCTURE</div>
            <h3 style="margin-top: 10px; font-size: 20px; font-weight: 700;">Roads, Bridges &amp; Utility Corridors</h3>
            <p style="margin-top: 10px; color: #475569; line-height: 1.65; font-size: 15px;">
              Map highway alignments, bridge crossings, storm-water culverts, and municipal water supply mains in true projected coordinate reference systems (CRS) for clash-free corridor routing.
            </p>
          </div>

          <div class="card" style="padding: 28px;">
            <div style="font-family: var(--font-mono); font-size: 12px; color: var(--brand-blue); font-weight: 600;">03 · URBAN DIGITAL TWINS</div>
            <h3 style="margin-top: 10px; font-size: 20px; font-weight: 700;">Municipal &amp; Cadastral GIS Twins</h3>
            <p style="margin-top: 10px; color: #475569; line-height: 1.65; font-size: 15px;">
              Combine parcel boundaries, land-use zoning, and extruded 3D building massings with live infrastructure metadata to support civic planning and resilient urban development.
            </p>
          </div>
        </div>
      </div>
    </section>
  `;

  app.appendChild(main);
  app.appendChild(createFooter());

  initGeographyViewer(main);
});

function initGeographyViewer(root) {
  const host = root.querySelector('#geo-canvas-host');
  if (!host) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090E17);
  scene.fog = new THREE.FogExp2(0x090E17, 0.0032);

  const width = host.clientWidth || 960;
  const height = host.clientHeight || 540;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 800);
  camera.position.set(0, -135, 95);
  camera.up.set(0, 0, 1);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.target.set(0, 0, 6);

  // Lighting
  scene.add(new THREE.HemisphereLight(0xBAE6FD, 0x1E293B, 1.1));
  const dirLight = new THREE.DirectionalLight(0xFFF7ED, 2.2);
  dirLight.position.set(-80, -90, 140);
  scene.add(dirLight);

  // Elevation function
  const getElevation = (x, y) => {
    const riverValley = Math.exp(-Math.pow((y - Math.sin(x * 0.035) * 18) / 14, 2)) * -5.5;
    const ridgeNorth = Math.max(0, (y - 18) * 0.38) * (1 + 0.35 * Math.sin(x * 0.06));
    const hills = Math.sin(x * 0.045) * Math.cos(y * 0.045) * 4.5 + Math.sin(x * 0.09 + 1.2) * 1.8;
    return Math.max(-2.5, riverValley + ridgeNorth + hills + 3.0);
  };

  // 1. Hypsometric 3D Terrain Mesh
  const size = 200;
  const segs = 110;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  const pos = terrainGeo.attributes.position;
  const colors = [];

  const cWater = new THREE.Color(0x0284C7);
  const cLowland = new THREE.Color(0x15803D);
  const cMidland = new THREE.Color(0x65A30D);
  const cHighland = new THREE.Color(0xCA8A04);
  const cPeak = new THREE.Color(0xE2E8F0);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = getElevation(x, y);
    pos.setZ(i, z);

    const col = new THREE.Color();
    if (z < 0.2) col.copy(cWater);
    else if (z < 5.5) col.copy(cLowland).lerp(cMidland, (z - 0.2) / 5.3);
    else if (z < 14.0) col.copy(cMidland).lerp(cHighland, (z - 5.5) / 8.5);
    else col.copy(cHighland).lerp(cPeak, Math.min(1, (z - 14.0) / 10.0));

    colors.push(col.r, col.g, col.b);
  }
  terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.05 })
  );
  scene.add(terrainMesh);

  // 2. Topographic Contour Lines
  const contourGroup = new THREE.Group();
  const contourMat = new THREE.LineBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.38 });
  for (let y = -90; y <= 90; y += 6) {
    const pts = [];
    for (let x = -95; x <= 95; x += 2) {
      pts.push(new THREE.Vector3(x, y, getElevation(x, y) + 0.15));
    }
    contourGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), contourMat));
  }
  scene.add(contourGroup);

  // 3. Highway Corridor & Bridge Spanning the River Valley
  const roadPts = [];
  for (let x = -95; x <= 95; x += 2) {
    const y = -12 + Math.cos(x * 0.03) * 14;
    const z = Math.max(1.8, getElevation(x, y) + 0.28);
    roadPts.push(new THREE.Vector3(x, y, z));
  }
  const roadCurve = new THREE.CatmullRomCurve3(roadPts);
  const roadMesh = new THREE.Mesh(
    new THREE.TubeGeometry(roadCurve, 120, 1.35, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.4, metalness: 0.3 })
  );
  roadMesh.scale.set(1, 1, 0.22);
  scene.add(roadMesh);

  // 4. Geo-Referenced 3D Urban Buildings Cluster
  const buildingsGroup = new THREE.Group();
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.35, metalness: 0.4 });
  const bldgEdgeMat = new THREE.LineBasicMaterial({ color: 0x0284C7 });

  for (let bx = -48; bx <= 48; bx += 12) {
    for (let by = -42; by <= 8; by += 12) {
      if (Math.abs(by - (-12 + Math.cos(bx * 0.03) * 14)) < 5.5) continue; // Keep clear of highway
      const gz = getElevation(bx, by);
      if (gz < 0.6) continue; // Keep out of river channel

      const w = 4.2 + ((Math.abs(bx * 7 + by) % 4) * 1.1);
      const d = 4.2 + ((Math.abs(bx + by * 5) % 4) * 1.0);
      const h = 3.5 + ((Math.abs(bx * 3 + by * 11) % 7) * 2.2);

      const boxGeo = new THREE.BoxGeometry(w, d, h);
      const mesh = new THREE.Mesh(boxGeo, bldgMat);
      mesh.position.set(bx, by, gz + h / 2 - 0.2);
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), bldgEdgeMat));
      buildingsGroup.add(mesh);
    }
  }
  scene.add(buildingsGroup);

  // UI Controls
  const btnContours = root.querySelector('#btn-geo-contours');
  const btnBuildings = root.querySelector('#btn-geo-buildings');
  const btnReset = root.querySelector('#btn-geo-reset');

  btnContours?.addEventListener('click', () => {
    contourGroup.visible = !contourGroup.visible;
    btnContours.classList.toggle('active', contourGroup.visible);
  });

  btnBuildings?.addEventListener('click', () => {
    buildingsGroup.visible = !buildingsGroup.visible;
    btnBuildings.classList.toggle('active', buildingsGroup.visible);
  });

  btnReset?.addEventListener('click', () => {
    camera.position.set(0, -135, 95);
    controls.target.set(0, 0, 6);
  });

  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const { width: w, height: h } = entry.contentRect;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    }
  });
  resizeObserver.observe(host);

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}