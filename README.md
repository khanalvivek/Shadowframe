# BIMframe — Digital Engineering & 3D Building Information Modeling

An interactive, high-fidelity BIM engineering awareness platform designed for architects, structural engineers, MEP consultants, and construction professionals.

Explore how federated 3D models, data-rich schemas (IFC 4.3), automated clash detection, and ISO 19650 workflows prevent multimillion-dollar site reworks before ground is broken.

---

## ✨ Features & Enhancements

### 🏢 Large-Scale 8-Storey Commercial Building (WebGL Render Realistic)
- **Monumental Scale & Proportions:**
  - **Dimensions:** 36 meters in length × 24 meters in depth, spanning 8 storeys (32+ meters vertical height).
  - **Structural Grid:** 6 longitudinal bays × 4 transverse bays (Grids A–G and 1–5 at 6m regular spacing).
  - **Structural Frame (LOD 400):** Continuous 500mm concrete mat foundation slab, 700mm monumental lobby round columns, 600×600mm structural columns, 400×700mm post-tensioned transfer girders, 220mm PT floor slabs, dual shear cores (East & West) with elevator banks and precast egress stairs.
- **Classical Facade & Articulation:**
  - 2-storey monumental rusticated limestone podium with 4 fluted Roman Doric portico columns (650mm dia), classical entablature, bronze lettering band, and double-height glass atrium entrance curtain wall.
  - Piano-nobile and upper levels with running-bond facing brickwork, dressed limestone stringcourses, dentil cornices, stone window reveals with pediments, setback executive terraces with teak decking at Level 5 and Level 6, and rooftop balustrade with urns.
- **Multidisciplinary MEPF Services:**
  - **Mechanical (HVAC):** Twin rooftop packaged Air Handling Units (AHU-01 & AHU-02, 24,000 CFM each), massive primary supply air duct headers (1200×600mm), secondary branch ducts, return air spirals, and ceiling diffusers.
  - **Hydronics & Chilled Water:** Central rooftop water chiller plant (dual chillers with 4 axial condenser fan cowls), insulated DN150 chilled water supply (blue) and return (cyan) headers, and balancing valve stations.
  - **Fire Protection:** Dual fire standpipe risers in East & West stair cores (DN150), horizontal distribution headers, and automatic pendant sprinkler heads throughout all bays.
  - **Electrical & Telecom:** Double-tier heavy perforated cable containment trays (600×100mm), high-voltage power conduits (orange), and Cat6 structured data bundles (blue).

---

### 🎥 3D MEPF Looping Walkthrough in Background
- **Flythrough Corridor Simulation:**
  - While loading the application, an immersive 60fps 3D cinematic flythrough takes the user on a continuous loop through the dense MEPF ceiling plenum of a commercial building.
  - Camera glides along a 3D closed Catmull-Rom spline curve past massive galvanized air ducts, glowing orange cable trays, insulated chilled water valve manifolds, and bright red fire sprinkler pipework.
  - **HTML5 MediaRecorder Video Generation:** Automatically captures and encodes a seamless looping video (`video/webm`) in the background while running the WebGL canvas smoothly.
  - **Interactive Controls:** Toggle camera speed (`0.5x`, `1.0x`, `2.0x`), re-watch at any time from the hero banner ("MEPF Walkthrough Loop"), or dismiss to explore the main platform.

---

### 📬 Engineering Contact & Advisory Section
- Complete contact portal for engineering practices, asset owners, and academic institutions.
- Multi-field form capturing: Full Name, Work Email, Organization, Primary Discipline (Structural, Architecture, MEP, VDC, etc.), Consultation Focus (ISO 19650 Implementation, Multidisciplinary Clash Coordination, OpenBIM & IFC Data Workflows, Keynotes/Lectures), and Project Scope.
- Interactive submission with live validation and confirmation feedback.

---

## 🛠️ Project Structure

```
BIMFrame/
├── index.html                   # Semantic HTML5 entry point with SEO metadata
├── vite.config.js               # Vite bundler configuration (relative base, sourcemaps)
├── package.json                 # Project dependencies and npm scripts
├── public/                      # Static assets served at root
│   ├── favicon.png              # High-resolution application favicon
│   ├── logo-dark.png            # BIMframe dark-mode logo (for light headers)
│   └── logo-light.png           # BIMframe light-mode logo (for dark surfaces)
├── src/
│   ├── main.js                  # Application entry point & component mounting
│   ├── styles/
│   │   ├── variables.css        # Design tokens, color palette, typography
│   │   ├── main.css             # Layout, reset, navigation, walkthrough loader, contact form
│   │   └── model-explorer.css   # 3D viewport, HUD, toolbar, inspection cards
│   ├── data/
│   │   ├── bim-model-data.js    # 8-storey large building configs, layers, clashes, IFC metadata
│   │   └── content-data.js      # Educational copy, dimensions, comparisons, myths, contact info
│   ├── viewer/
│   │   ├── engine.js            # BimViewerEngine orchestrator & animation loop
│   │   ├── mepf-walkthrough.js  # Dedicated 3D MEPF corridor flythrough & loop video recorder
│   │   ├── camera-manager.js    # PerspectiveCamera, OrbitControls, large building view presets
│   │   ├── lighting-environment.js # Atmospheric sky, 4K sun shadows, large site plaza & grids
│   │   ├── procedural-textures.js# High-resolution procedural PBR diffuse, normal & roughness maps
│   │   ├── materials-manager.js # PBR materials (brick, stone, concrete, glass, ducts, etc.)
│   │   ├── building-builder.js  # 8-storey commercial building geometry generator (36x24x32m)
│   │   ├── clash-manager.js     # 3D clash collision markers, pulse animation & BCF tracking
│   │   └── interaction.js       # Raycasting, hover states, selection bounding box
│   └── components/
│       ├── Header.js            # Navigation bar & responsive mobile drawer (includes Contact link)
│       ├── Hero.js              # Hero banner with clash elevation SVG & walkthrough launch button
│       ├── LoadingWalkthrough.js# Fullscreen MEPF walkthrough loop & telemetry loading HUD
│       ├── ModelExplorerUI.js   # 3D viewer toolbar, HUD, BIM inspector card, and clash report
│       ├── WhyBim.js            # 2D CAD vs Federated BIM workflow comparison
│       ├── DimensionsSection.js # Interactive 3D, 4D, 5D, 6D, 7D dimension tabs
│       ├── DisciplinesSection.js# AEC discipline roles & LOD focus
│       ├── LifecycleSection.js  # ISO 19650 workflow stages
│       ├── StandardsSection.js  # OpenBIM, IFC 4.3, BCF 3.0, and COBie cards
│       ├── ScanToBimSection.js  # Reality capture point cloud diagram
│       ├── MythsSection.js      # Common engineering misconceptions vs facts
│       ├── ContactSection.js    # Engineering consultation & advisory inquiry form
│       ├── JoinSection.js       # Community newsletter subscription with validation
│       └── Footer.js            # Footer navigation, branding & colophon
└── dist/                        # Production build output
```

---

## 🚀 Getting Started

### Development Server
```bash
npm run dev
```
Open `http://localhost:3000` to explore the application with hot module replacement (HMR).

### Production Build
```bash
npm run build
```
Generates production-ready static assets in `dist/`.

### Preview Production Build
```bash
npm run preview
```
Previews the production distribution locally.
