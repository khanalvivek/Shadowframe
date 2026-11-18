import * as THREE from 'three';
import { BIM_CONFIG, getBimElementMetadata } from '../data/bim-model-data.js';

export class BuildingBuilder {
  constructor(materialsManager) {
    this.mats = materialsManager;
    this.root = new THREE.Group();
    this.elements = [];
    this.elementsById = new Map();
    this.storeyGroups = [];
    this.labelGroup = new THREE.Group();
    this.labelGroup.visible = false; // Shown during Interior Walkthrough
    this.root.add(this.labelGroup);

    this.currentStorey = 'all';
    this.storeyDisplayMode = 'ghost';
    this.layerVisibility = {};
    BIM_CONFIG.layers.forEach((l) => { this.layerVisibility[l.id] = true; });

    this.explodeDistance = 0;
    this.ghostMode = false;
    this.renderMode = 'realistic';

    this.build();
    this.buildWalkthroughLabels();
  }

  build() {
    const storeysConfig = BIM_CONFIG.storeys.filter((s) => s.id !== 'all');
    for (let s = 0; s < storeysConfig.length; s++) {
      const sGroup = new THREE.Group();
      sGroup.userData = { storey: s };
      this.storeyGroups.push(sGroup);
      this.root.add(sGroup);
    }

    const concreteMat = this.mats.get('str_concrete');
    const stoneMat = this.mats.get('fac_stone');
    const brickMat = this.mats.get('fac_brick');
    const glassMat = this.mats.get('arch_glass');
    const mullionMat = this.mats.get('arch_mullion');
    const timberMat = this.mats.get('arch_timber');
    const ductMat = this.mats.get('hvac_duct');
    const coldWaterMat = this.mats.get('pipe_chw_supply');
    const hotWaterMat = new THREE.MeshStandardMaterial({ color: 0xF97316, roughness: 0.3, metalness: 0.35 });
    const drainMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.2 });
    const fireMat = this.mats.get('fire_sprinkler');
    const trayMat = this.mats.get('elec_tray');
    const powerCableMat = this.mats.get('elec_cables_power');
    const dataCableMat = this.mats.get('elec_cables_data');
    const plantMat = this.mats.get('plant_equipment');
    const bronzeMat = this.mats.get('arch_bronze');
    const ledMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, emissive: 0xE0F2FE, emissiveIntensity: 0.9 });
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x0EA5E9, emissive: 0x0284C7, emissiveIntensity: 0.5 });
    const fixtureMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.2, metalness: 0.1 });

    // Single Unified Building Footprint: X [54..126] (72m), Y [42..98] (56m)
    const [bx0, by0, bx1, by1] = [54, 42, 126, 98];
    const gridX = [54, 63, 72, 81, 90, 99, 108, 117, 126];
    const gridY = [42, 50, 58, 66, 74, 82, 90, 98];

    // 1. Foundation Mat Slab
    this.createBox({
      layer: 'str',
      name: 'Unified Building RC Foundation Mat Slab',
      spec: 'Reinforced Concrete Raft Foundation 650 mm (C45/55)',
      storey: 0,
      material: concreteMat,
      bounds: [bx0 - 0.6, by0 - 0.6, -0.65, bx1 + 0.6, by1 + 0.6, 0.0]
    });

    // 2. Storeys 0 to 5
    for (let s = 0; s < storeysConfig.length; s++) {
      const cfg = storeysConfig[s];
      const z0 = cfg.elevation;
      const z1 = z0 + cfg.height;
      const beamZ = z1 - 0.65;
      const isRoof = s === 5;

      // Floor Slab
      if (s > 0) {
        this.createBox({
          layer: 'str',
          name: `Level ${s} Post-Tensioned Concrete Floor Slab`,
          spec: 'Post-Tensioned RC Slab 260 mm (C40/50)',
          storey: s,
          material: concreteMat,
          bounds: [bx0 - 0.3, by0 - 0.3, z0 - 0.26, bx1 + 0.3, by1 + 0.3, z0]
        });
      }

      if (!isRoof) {
        // Structural Columns & Beams
        gridX.forEach((cx) => {
          gridY.forEach((cy) => {
            this.createBox({
              layer: 'str',
              name: `Level ${s} Structural RC Column`,
              spec: 'Reinforced Concrete Column 650 x 650 mm (C45/55)',
              storey: s,
              material: concreteMat,
              bounds: [cx - 0.32, cy - 0.32, z0, cx + 0.32, cy + 0.32, z1 - 0.26]
            });
          });
        });

        for (let j = 0; j < gridY.length; j++) {
          for (let i = 0; i < gridX.length - 1; i++) {
            this.createBox({
              layer: 'str',
              name: `Level ${s} Primary Transfer Girder (X)`,
              spec: 'Post-Tensioned Concrete Girder 450 x 650 mm',
              storey: s,
              material: concreteMat,
              bounds: [gridX[i], gridY[j] - 0.22, beamZ, gridX[i + 1], gridY[j] + 0.22, z1]
            });
          }
        }
        for (let i = 0; i < gridX.length; i++) {
          for (let j = 0; j < gridY.length - 1; j++) {
            this.createBox({
              layer: 'str',
              name: `Level ${s} Primary Transfer Girder (Y)`,
              spec: 'Post-Tensioned Concrete Girder 450 x 650 mm',
              storey: s,
              material: concreteMat,
              bounds: [gridX[i] - 0.22, gridY[j], beamZ, gridX[i] + 0.22, gridY[j + 1], z1]
            });
          }
        }

        // Central Elevator & Stair Core [86..94, 66..74]
        this.createBox({
          layer: 'str',
          name: `Level ${s} Central Shear Core Walls`,
          spec: 'RC Shear Core Wall 300 mm (REI 180)',
          storey: s,
          material: concreteMat,
          bounds: [86, 66, z0, 94, 74, z1]
        });

        // Perimeter Envelope (Glazing + Masonry Spandrels)
        const facades = [
          { name: 'South', b: [bx0, by0 - 0.2, bx1, by0 + 0.15] },
          { name: 'North', b: [bx0, by1 - 0.15, bx1, by1 + 0.2] },
          { name: 'West', b: [bx0 - 0.2, by0, bx0 + 0.15, by1] },
          { name: 'East', b: [bx1 - 0.15, by0, bx1 + 0.2, by1] }
        ];
        facades.forEach((f) => {
          const [fx0, fy0, fx1, fy1] = f.b;
          this.createBox({
            layer: 'fac',
            name: `Level ${s} ${f.name} Spandrel Wall`,
            spec: 'Insulated Masonry & Stone Spandrel 280 mm',
            storey: s,
            material: s === 0 ? stoneMat : brickMat,
            bounds: [fx0, fy0, z0, fx1, fy1, z0 + 1.05]
          });
          this.createBox({
            layer: 'arch',
            name: `Level ${s} ${f.name} Curtain Wall Glazing`,
            spec: 'Double-Glazed Low-E Acoustic Curtain Wall',
            storey: s,
            material: glassMat,
            bounds: [fx0, fy0, z0 + 1.05, fx1, fy1, z1 - 0.4]
          });
          this.createBox({
            layer: 'fac',
            name: `Level ${s} ${f.name} Limestone Cornice Band`,
            spec: 'Dressed Limestone Lintel Band 400 mm',
            storey: s,
            material: stoneMat,
            bounds: [fx0, fy0, z1 - 0.4, fx1, fy1, z1]
          });
        });

        // Grand South Entrance Portal on Level 0
        if (s === 0) {
          this.createBox({
            layer: 'arch',
            name: 'Main Entrance Revolving Glass & Bronze Portal',
            spec: 'Architectural Bronze Entrance Assembly',
            storey: 0,
            material: bronzeMat,
            bounds: [86, 41.4, 0, 94, 42.4, 3.8]
          });
        }

        // =========================================================================
        // INTERIOR PARTITIONS, FURNITURE, ELECTRONICS & LIGHTING (Layer: 'furn')
        // =========================================================================
        // Wet Core (Bathrooms & Kitchen/Pantry) on East Side X [110..124], Y [64..76]
        this.createBox({
          layer: 'arch',
          name: `Level ${s} Wet Core Partition Walls (Restrooms & Kitchen)`,
          spec: 'Moisture-Resistant Acoustic Partition 150 mm',
          storey: s,
          material: stoneMat,
          bounds: [110, 64, z0, 110.2, 76, z1 - 0.7]
        });
        this.createBox({
          layer: 'arch',
          name: `Level ${s} Kitchen / Washroom Divider Wall`,
          spec: 'Acoustic Partition Wall 150 mm',
          storey: s,
          material: stoneMat,
          bounds: [110, 70, z0, 125.5, 70.2, z1 - 0.7]
        });

        // Kitchen / Pantry Countertop, Sink & Appliances (Y [64.5..69.5])
        this.createBox({
          layer: 'furn',
          name: `Level ${s} Kitchen / Cafeteria Countertop & Cabinetry`,
          spec: 'Quartz Countertop with Commercial Base Cabinets',
          storey: s,
          material: timberMat,
          bounds: [111, 64.5, z0, 124, 65.4, z0 + 0.92]
        });
        this.createBox({
          layer: 'furn',
          name: `Level ${s} Commercial Refrigerator & Espresso Station`,
          spec: 'Stainless Steel Double-Door Kitchen Appliance',
          storey: s,
          material: plantMat,
          bounds: [122.5, 65.5, z0, 124.5, 67.2, z0 + 2.1]
        });

        // Bathroom Vanity Counter, Sinks & Toilets (Y [70.5..75.5])
        this.createBox({
          layer: 'furn',
          name: `Level ${s} Washroom Vanity & Twin Basins`,
          spec: 'Porcelain Washbasins with Sensor Faucets',
          storey: s,
          material: fixtureMat,
          bounds: [111, 74.6, z0, 118, 75.4, z0 + 0.85]
        });
        [119.5, 121.5, 123.5].forEach((wx) => {
          this.createBox({
            layer: 'furn',
            name: `Level ${s} Wall-Hung Sanitary WC Fixture`,
            spec: 'Dual-Flush Ceramic Water Closet',
            storey: s,
            material: fixtureMat,
            bounds: [wx - 0.25, 74.6, z0 + 0.15, wx + 0.25, 75.3, z0 + 0.55]
          });
        });

        // Office Workstations, Ergonomic Chairs & Dual Monitors (North & South Bays)
        const deskZonesY = [48, 56, 84, 92];
        deskZonesY.forEach((dy) => {
          for (let dx = 60; dx <= 104; dx += 8) {
            // Desk
            this.createBox({
              layer: 'furn',
              name: `Level ${s} Engineering Workstation Desk`,
              spec: 'Sit-Stand Timber & Steel Workstation 1800 x 800 mm',
              storey: s,
              material: timberMat,
              bounds: [dx - 0.9, dy - 0.4, z0 + 0.72, dx + 0.9, dy + 0.4, z0 + 0.76]
            });
            // Dual Monitors (Electronics)
            this.createBox({
              layer: 'furn',
              name: `Level ${s} Dual CAD Workstation Monitors`,
              spec: '27-inch 4K IPS Engineering Displays',
              storey: s,
              material: screenMat,
              bounds: [dx - 0.55, dy - 0.1, z0 + 0.85, dx + 0.55, dy - 0.04, z0 + 1.25]
            });
            // Ergonomic Chair
            this.createBox({
              layer: 'furn',
              name: `Level ${s} Ergonomic Mesh Office Chair`,
              spec: 'Task Chair with Lumbar Support',
              storey: s,
              material: mullionMat,
              bounds: [dx - 0.28, dy + 0.55, z0, dx + 0.28, dy + 1.05, z0 + 0.95]
            });
          }
        });

        // Conference Room Table & Large Presentation Display (West Wing X [58..68], Y [66..74])
        this.createBox({
          layer: 'furn',
          name: `Level ${s} Boardroom Conference Table`,
          spec: '14-Seat Oak & Steel Conference Table',
          storey: s,
          material: timberMat,
          bounds: [58, 68.8, z0 + 0.72, 68, 71.2, z0 + 0.78]
        });
        this.createBox({
          layer: 'furn',
          name: `Level ${s} 98-inch BIM Coordination Wall Display`,
          spec: '4K Interactive Touch Display Screen',
          storey: s,
          material: screenMat,
          bounds: [54.4, 68.5, z0 + 1.1, 54.55, 71.5, z0 + 2.6]
        });

        // Server Racks on Level 2 (Electronics)
        if (s === 2) {
          for (let rx = 76; rx <= 84; rx += 2) {
            this.createBox({
              layer: 'furn',
              name: '42U High-Density BIM Server & Network Rack',
              spec: '19-inch Enclosed Server Cabinet with UPS',
              storey: 2,
              material: mullionMat,
              bounds: [rx - 0.4, 66.5, z0, rx + 0.4, 67.7, z0 + 2.1]
            });
          }
        }

        // Recessed Linear LED Ceiling Lighting Grid
        for (let lx = 60; lx <= 120; lx += 10) {
          [52, 68.2, 88].forEach((ly) => {
            this.createBox({
              layer: 'furn',
              name: `Level ${s} Recessed Linear LED Luminaire`,
              spec: '1200 x 300 mm Architectural LED Troffer (4000K)',
              storey: s,
              material: ledMat,
              bounds: [lx - 0.6, ly - 0.15, z1 - 0.82, lx + 0.6, ly + 0.15, z1 - 0.76]
            });
          });
        }

        // =========================================================================
        // COMPLETE CONNECTED MEPF SYSTEMS (HVAC, AC, PIPES, FIRE, CABLE TRAYS)
        // =========================================================================
        const py = 70.0; // Central MEPF Spine
        const ductZ = z1 - 0.72;
        const pipeZ = z1 - 0.75;
        const fireZ = z1 - 0.48;
        const trayZ = z1 - 0.95;

        // 1. HVAC Main Supply Duct (1400x650mm) + North/South Branches + Ceiling AC Units
        this.createBox({
          layer: 'hvac',
          name: `Level ${s} Primary Supply Air Duct (1400x650mm)`,
          spec: 'Galvanized Sheet Steel Duct DW144 Class C',
          storey: s,
          material: ductMat,
          bounds: [57, py - 0.7, ductZ - 0.65, 123, py + 0.7, ductZ]
        });
        [66, 82, 98, 114].forEach((bx) => {
          // Transverse Branch Ducts
          this.createBox({
            layer: 'hvac',
            name: `Level ${s} Transverse Supply Branch Duct (600x350mm)`,
            spec: 'Insulated Galvanized Branch Ductwork',
            storey: s,
            material: ductMat,
            bounds: [bx - 0.3, 46, ductZ - 0.45, bx + 0.3, 94, ductZ - 0.1]
          });
          // Ceiling-Mounted Cassette AC Indoor Units in North & South Zones
          [50, 90].forEach((acy) => {
            this.createBox({
              layer: 'hvac',
              name: `Level ${s} Ceiling Cassette AC Indoor Unit`,
              spec: '4-Way Blow VRF Cassette Air Conditioner (14 kW)',
              storey: s,
              material: fixtureMat,
              bounds: [bx - 0.6, acy - 0.6, ductZ - 0.55, bx + 0.6, acy + 0.6, ductZ - 0.25]
            });
          });
        });

        // 2. Connected Cold Water, Hot Water, Chilled Water & Drainage Pipes
        // Cold Water Main (DN100) running to Wet Core (Washrooms & Kitchen)
        this.createBox({
          layer: 'pipe',
          name: `Level ${s} Cold Water Supply Main Pipe (DN100)`,
          spec: 'PPR/Copper Cold Water Supply Header DN100',
          storey: s,
          material: coldWaterMat,
          bounds: [58, py + 1.1, pipeZ - 0.14, 123, py + 1.24, pipeZ]
        });
        // Cold Water Sub-branches directly feeding Kitchen Sink & Bathroom Fixtures
        this.createBox({
          layer: 'pipe',
          name: `Level ${s} Cold Water Branch to Kitchen & Washrooms (DN50)`,
          spec: 'Potable Cold Water Distribution Branch DN50',
          storey: s,
          material: coldWaterMat,
          bounds: [113, 64.8, pipeZ - 0.1, 113.08, 75.0, pipeZ]
        });
        // Vertical Cold Water Drops to Kitchen Counter & Washroom Vanity
        [64.8, 74.9].forEach((wy) => {
          this.createCylinder({
            layer: 'pipe',
            name: `Level ${s} Cold Water Fixture Drop Pipe (DN32)`,
            spec: 'Potable Cold Water Fixture Drop',
            storey: s,
            material: coldWaterMat,
            x: 113.04,
            y: wy,
            z0: z0 + 0.85,
            z1: pipeZ,
            radius: 0.03
          });
        });

        // Hot Water Supply Main (DN80) & Branch to Kitchen & Washrooms
        this.createBox({
          layer: 'pipe',
          name: `Level ${s} Hot Water Supply Main Pipe (DN80)`,
          spec: 'Insulated Hot Water Supply Header DN80 (65°C)',
          storey: s,
          material: hotWaterMat,
          bounds: [58, py + 1.5, pipeZ - 0.12, 123, py + 1.62, pipeZ]
        });
        this.createBox({
          layer: 'pipe',
          name: `Level ${s} Hot Water Branch to Kitchen & Washrooms (DN40)`,
          spec: 'Insulated Hot Water Branch DN40',
          storey: s,
          material: hotWaterMat,
          bounds: [115, 64.8, pipeZ - 0.08, 115.07, 75.0, pipeZ]
        });
        [64.8, 74.9].forEach((wy) => {
          this.createCylinder({
            layer: 'pipe',
            name: `Level ${s} Hot Water Fixture Drop Pipe (DN25)`,
            spec: 'Insulated Hot Water Fixture Drop',
            storey: s,
            material: hotWaterMat,
            x: 115.03,
            y: wy,
            z0: z0 + 0.85,
            z1: pipeZ,
            radius: 0.025
          });
        });

        // Sanitary Soil & Waste Drainage Pipe (DN150)
        this.createBox({
          layer: 'pipe',
          name: `Level ${s} Sanitary Drainage Collector Pipe (DN150)`,
          spec: 'Acoustic uPVC Soil & Waste Pipe DN150',
          storey: s,
          material: drainMat,
          bounds: [111, 64.8, pipeZ - 0.25, 123, 65.0, pipeZ - 0.1]
        });

        // 3. Firefighting Main Pipe (DN150) + Branch Ranges + Pendant Sprinklers
        this.createBox({
          layer: 'fire',
          name: `Level ${s} Firefighting Main Distribution Pipe (DN150)`,
          spec: 'UL/FM Schedule 40 Seamless Steel Fire Main DN150',
          storey: s,
          material: fireMat,
          bounds: [56, py - 1.65, fireZ - 0.16, 124, py - 1.48, fireZ]
        });
        for (let sx = 60; sx <= 120; sx += 8) {
          // Cross sprinkler range pipe
          this.createBox({
            layer: 'fire',
            name: `Level ${s} Sprinkler Branch Range Pipe (DN50)`,
            spec: 'Schedule 40 Black Steel Sprinkler Branch DN50',
            storey: s,
            material: fireMat,
            bounds: [sx - 0.03, 45, fireZ - 0.08, sx + 0.03, 95, fireZ]
          });
          // Pendant Sprinkler Heads every 6m along branch
          [48, 56, 68.4, 82, 92].forEach((sy) => {
            this.createCylinder({
              layer: 'fire',
              name: `Level ${s} Automatic Pendant Sprinkler Head`,
              spec: 'Quick-Response Glass Bulb Pendant Sprinkler (68°C, K115)',
              storey: s,
              material: bronzeMat,
              x: sx,
              y: sy,
              z0: fireZ - 0.28,
              z1: fireZ - 0.06,
              radius: 0.045
            });
          });
        }

        // 4. Double-Tier Cable Trays & Multi-Core Wire Bundles (HV Power & LV Data)
        this.createBox({
          layer: 'elec',
          name: `Level ${s} HV Power Perforated Cable Tray (600x100mm)`,
          spec: 'Hot-Dip Galvanized Perforated Cable Tray 600 x 100 mm',
          storey: s,
          material: trayMat,
          bounds: [57, py - 2.6, trayZ - 0.08, 123, py - 2.0, trayZ]
        });
        this.createBox({
          layer: 'elec',
          name: `Level ${s} LV Data & Fiber Cable Tray (600x100mm)`,
          spec: 'Hot-Dip Galvanized Data Containment Tray 600 x 100 mm',
          storey: s,
          material: trayMat,
          bounds: [57, py - 2.6, trayZ - 0.34, 123, py - 2.0, trayZ - 0.26]
        });
        // Wire Bundles inside Cable Trays
        this.createBox({
          layer: 'elec',
          name: `Level ${s} XLPE Armored Power Wire Bundles`,
          spec: 'Multi-Core 3x240mm² Armored Power Feeders',
          storey: s,
          material: powerCableMat,
          bounds: [57, py - 2.5, trayZ - 0.02, 123, py - 2.1, trayZ + 0.05]
        });
        this.createBox({
          layer: 'elec',
          name: `Level ${s} Cat6A & Optical Fiber Wire Bundles`,
          spec: 'Structured Cat6A & Single-Mode Fiber Bundles',
          storey: s,
          material: dataCableMat,
          bounds: [57, py - 2.5, trayZ - 0.28, 123, py - 2.1, trayZ - 0.21]
        });
      }
    }

    // 3. Level 5 Rooftop Plant: Water Tanks, Chillers, AHUs, Vertical Risers & Parapet
    const roofZ = storeysConfig[5].elevation;

    // Rooftop Domestic Cold Water Tanks (Connected via Vertical Riser down to Bathrooms & Kitchen)
    [112, 117].forEach((tx, i) => {
      this.createCylinder({
        layer: 'pipe',
        name: `Rooftop Potable Cold Water Storage Tank #0${i + 1} (25,000L)`,
        spec: 'Insulated 316L Stainless Steel Sectional Water Tank',
        storey: 5,
        material: coldWaterMat,
        x: tx,
        y: 67.5,
        z0: roofZ + 0.2,
        z1: roofZ + 3.2,
        radius: 1.8
      });
    });

    // Vertical Cold & Hot Water Supply Risers connecting Roof Tanks & Solar Heater down to Levels 0-4
    this.createCylinder({
      layer: 'pipe',
      name: 'Main Vertical Cold Water Riser (Tank to Bathrooms & Kitchen)',
      spec: 'Insulated Stainless Steel Riser DN100',
      storey: 5,
      material: coldWaterMat,
      x: 113.04,
      y: 71.15,
      z0: 0.5,
      z1: roofZ + 0.5,
      radius: 0.08
    });
    this.createCylinder({
      layer: 'pipe',
      name: 'Main Vertical Hot Water Riser (Roof Boiler to Bathrooms & Kitchen)',
      spec: 'Insulated Copper Hot Water Riser DN80',
      storey: 5,
      material: hotWaterMat,
      x: 115.03,
      y: 71.55,
      z0: 0.5,
      z1: roofZ + 0.5,
      radius: 0.065
    });

    // Rooftop Solar / Heat-Pump Hot Water Plant
    this.createBox({
      layer: 'pipe',
      name: 'Rooftop Central Hot Water Calorifier & Heat Pump Plant',
      spec: 'High-Efficiency Commercial Hot Water Generator (65°C)',
      storey: 5,
      material: hotWaterMat,
      bounds: [111, 72.5, roofZ + 0.2, 118, 76.5, roofZ + 2.2]
    });

    // Rooftop Central AHU & Chiller Plant
    this.createBox({
      layer: 'hvac',
      name: 'Rooftop Packaged Central AHU Plant (36,000 CFM)',
      spec: 'Heat-Recovery Air Handling Unit with Variable Speed Drives',
      storey: 5,
      material: plantMat,
      bounds: [64, 62, roofZ + 0.2, 82, 78, roofZ + 3.0]
    });
    this.createBox({
      layer: 'pipe',
      name: 'Rooftop Air-Cooled Magnetic-Bearing Water Chiller',
      spec: '850 kW High-Efficiency Chiller Plant',
      storey: 5,
      material: plantMat,
      bounds: [86, 48, roofZ + 0.2, 104, 56, roofZ + 2.6]
    });

    // Rooftop Perimeter Parapet Wall
    const pWalls = [
      [bx0 - 0.2, by0 - 0.3, bx1 + 0.2, by0 + 0.1],
      [bx0 - 0.2, by1 - 0.1, bx1 + 0.2, by1 + 0.3],
      [bx0 - 0.3, by0, bx0 + 0.1, by1],
      [bx1 - 0.1, by0, bx1 + 0.3, by1]
    ];
    pWalls.forEach((b) => {
      this.createBox({
        layer: 'fac',
        name: 'Rooftop Limestone Parapet Wall',
        spec: 'Dressed Limestone Parapet 1200 mm High',
        storey: 5,
        material: stoneMat,
        bounds: [b[0], b[1], roofZ, b[2], b[3], roofZ + 1.2]
      });
    });
  }

  // =========================================================================
  // 3D FLOATING LABELS FOR INTERIOR WALKTHROUGH (MEPF & CLASHES)
  // =========================================================================
  createTextSprite(text, bgColor = 'rgba(15, 23, 42, 0.9)', borderColor = '#38BDF8') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 110;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(8, 8, 496, 94, 16);
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 56);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(3.2, 0.7, 1);
    return sprite;
  }

  buildWalkthroughLabels() {
    const items = [
      // Level 0 Lobby & Cafeteria Labels
      { text: 'SUPPLY AIR DUCT (1400x650mm)', pos: [68, 70, 4.35], border: '#06B6D4' },
      { text: 'CLASH-03: FIRE MAIN vs LED LIGHT', pos: [74, 68.2, 4.65], bg: 'rgba(153, 27, 27, 0.95)', border: '#EF4444' },
      { text: 'FIREFIGHTING PIPE (DN150)', pos: [80, 68.4, 4.55], border: '#EF4444' },
      { text: 'PENDANT SPRINKLER HEAD', pos: [84, 68.4, 4.0], border: '#FBBF24' },
      { text: 'CABLE TRAY & WIRE BUNDLES', pos: [92, 67.7, 4.15], border: '#F59E0B' },
      { text: 'COLD WATER PIPE (DN100)', pos: [104, 71.15, 4.35], border: '#3B82F6' },
      { text: 'HOT WATER PIPE (DN80)', pos: [108, 71.55, 4.35], border: '#F97316' },
      { text: 'CONNECTED TO KITCHEN & WASHROOMS', pos: [114, 69.5, 3.4], border: '#10B981' },
      // Level 1 Studio & Clash-01 Labels
      { text: 'CLASH-01: SUPPLY DUCT vs RC BEAM', pos: [84, 70, 8.85], bg: 'rgba(153, 27, 27, 0.95)', border: '#EF4444' },
      { text: 'CEILING CASSETTE AC UNIT', pos: [98, 90, 7.6], border: '#06B6D4' },
      // Level 2 & Clash-02 Labels
      { text: 'CLASH-02: HOT WATER vs CABLE TRAY', pos: [104, 72.5, 12.4], bg: 'rgba(153, 27, 27, 0.95)', border: '#EF4444' }
    ];

    items.forEach((it) => {
      const sp = this.createTextSprite(it.text, it.bg, it.border);
      sp.position.set(it.pos[0], it.pos[1], it.pos[2]);
      this.labelGroup.add(sp);
    });
  }

  setWalkthroughLabelsVisible(visible) {
    this.labelGroup.visible = visible;
  }

  createBox({ layer, name, spec, storey, material, bounds }) {
    const [x0, y0, z0, x1, y1, z1] = bounds;
    const geo = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    mesh.castShadow = layer !== 'arch';
    mesh.receiveShadow = true;

    const edgeGeo = new THREE.EdgesGeometry(geo, 24);
    const edgeLines = new THREE.LineSegments(edgeGeo, this.mats.getCadEdgeMaterial());
    edgeLines.raycast = () => {};
    edgeLines.visible = (this.renderMode === 'technical');
    mesh.add(edgeLines);

    const id = `bim-elem-${this.elements.length}`;
    const component = {
      id, name, spec, layer, storey, bounds, mesh, edges: edgeLines,
      realisticMat: material,
      cadMat: this.mats.getCad(material),
      baseZ: mesh.position.z,
      metadata: getBimElementMetadata({ id: this.elements.length, name, layer })
    };
    mesh.userData = component;
    this.elements.push(component);
    this.elementsById.set(id, component);
    this.storeyGroups[storey].add(mesh);
    return component;
  }

  createCylinder({ layer, name, spec, storey, material, x, y, z0, z1, radius }) {
    const h = Math.abs(z1 - z0);
    const geo = new THREE.CylinderGeometry(radius, radius, h, 16);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, (z0 + z1) / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const edgeGeo = new THREE.EdgesGeometry(geo, 28);
    const edgeLines = new THREE.LineSegments(edgeGeo, this.mats.getCadEdgeMaterial());
    edgeLines.raycast = () => {};
    edgeLines.visible = (this.renderMode === 'technical');
    mesh.add(edgeLines);

    const id = `bim-elem-${this.elements.length}`;
    const component = {
      id, name, spec, layer, storey,
      bounds: [x - radius, y - radius, z0, x + radius, y + radius, z1],
      mesh, edges: edgeLines,
      realisticMat: material,
      cadMat: this.mats.getCad(material),
      baseZ: mesh.position.z,
      metadata: getBimElementMetadata({ id: this.elements.length, name, layer })
    };
    mesh.userData = component;
    this.elements.push(component);
    this.elementsById.set(id, component);
    this.storeyGroups[storey].add(mesh);
    return component;
  }

  setStoreyFilter(storeyId, displayMode = null) {
    this.currentStorey = storeyId;
    if (displayMode) this.storeyDisplayMode = displayMode;
    this.refreshVisibilityAndMaterials();
  }

  setStoreyDisplayMode(displayMode) {
    this.storeyDisplayMode = displayMode;
    this.refreshVisibilityAndMaterials();
  }

  setLayerVisibility(layerId, isVisible) {
    this.layerVisibility[layerId] = isVisible;
    this.refreshVisibilityAndMaterials();
  }

  setGhostMode(enableGhost) {
    this.ghostMode = enableGhost;
    this.refreshVisibilityAndMaterials();
  }

  setRenderMode(mode) {
    this.renderMode = mode;
    this.refreshVisibilityAndMaterials();
  }

  refreshVisibilityAndMaterials() {
    const isCad = this.renderMode === 'technical';
    const ghostMat = this.mats.get('ghost');
    const storeyGhostMat = this.mats.get('storey_ghost') || ghostMat;
    const isAll = this.currentStorey === 'all';
    const targetStorey = isAll ? null : parseInt(this.currentStorey, 10);
    const isSolo = !isAll && this.storeyDisplayMode === 'solo';

    this.storeyGroups.forEach((group, idx) => {
      group.visible = isAll || !isSolo || idx === targetStorey;
    });

    this.elements.forEach((comp) => {
      const isLayerOn = this.layerVisibility[comp.layer] !== false;
      if (isAll || comp.storey === targetStorey) {
        comp.mesh.visible = isLayerOn;
        const isXRay = this.ghostMode && (comp.layer === 'fac' || comp.layer === 'arch');
        comp.mesh.material = isXRay ? ghostMat : (isCad ? comp.cadMat : comp.realisticMat);
        comp.edges.visible = !isXRay && isCad;
      } else if (isSolo) {
        comp.mesh.visible = false;
        comp.edges.visible = false;
      } else {
        const isShell = comp.layer === 'fac' || comp.layer === 'arch' || comp.layer === 'str';
        comp.mesh.visible = isShell && isLayerOn;
        comp.mesh.material = storeyGhostMat;
        comp.edges.visible = false;
      }
    });
  }

  setExplodeOffset(offset) {
    this.explodeDistance = offset;
    this.storeyGroups.forEach((group, idx) => { group.position.z = idx * offset; });
  }

  getStoreySummary(storeyId) {
    if (storeyId === 'all') {
      return { id: 'all', name: 'All Storeys (Unified Building · 6 Levels)', elevation: 0.0, height: 24.8, count: this.elements.length, layers: ['arch', 'fac', 'str', 'furn', 'hvac', 'pipe', 'fire', 'elec'] };
    }
    const idx = parseInt(storeyId, 10);
    const cfg = BIM_CONFIG.storeys.find((s) => s.id === idx);
    const elements = this.elements.filter((e) => e.storey === idx);
    return {
      id: idx,
      name: cfg ? cfg.name : `Level ${idx}`,
      elevation: cfg ? cfg.elevation : 0.0,
      height: cfg ? cfg.height : 4.0,
      count: elements.length,
      layers: [...new Set(elements.map((e) => e.layer))]
    };
  }
}