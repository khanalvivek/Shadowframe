import * as THREE from 'three';
import { BIM_CONFIG, getBimElementMetadata } from '../data/bim-model-data.js';

export class BuildingBuilder {
  constructor(materialsManager) {
    this.mats = materialsManager;
    this.root = new THREE.Group();
    this.elements = [];
    this.elementsById = new Map();
    this.storeyGroups = [];

    this.currentStorey = 'all';
    this.storeyDisplayMode = 'ghost'; // 'ghost' | 'solo'
    this.layerVisibility = {};
    BIM_CONFIG.layers.forEach((l) => { this.layerVisibility[l.id] = true; });

    this.explodeDistance = 0;
    this.ghostMode = false;
    this.renderMode = 'realistic';

    this.build();
  }

  build() {
    const storeysConfig = BIM_CONFIG.storeys.filter((s) => s.id !== 'all');

    // Initialize 15 storey groups (0 to 14)
    for (let s = 0; s < storeysConfig.length; s++) {
      const sGroup = new THREE.Group();
      sGroup.userData = { storey: s };
      this.storeyGroups.push(sGroup);
      this.root.add(sGroup);
    }

    // Material shortcuts
    const concreteMat = this.mats.get('str_concrete');
    const precastMat = this.mats.get('str_precast');
    const stoneMat = this.mats.get('fac_stone');
    const rusticatedMat = this.mats.get('fac_rusticated');
    const brickMat = this.mats.get('fac_brick');
    const glassMat = this.mats.get('arch_glass');
    const mullionMat = this.mats.get('arch_mullion');
    const balustradeMat = this.mats.get('arch_balustrade');
    const timberMat = this.mats.get('arch_timber');
    const ductMat = this.mats.get('hvac_duct');
    const chwSupplyMat = this.mats.get('pipe_chw_supply');
    const chwReturnMat = this.mats.get('pipe_chw_return');
    const fireMat = this.mats.get('fire_sprinkler');
    const trayMat = this.mats.get('elec_tray');
    const powerCableMat = this.mats.get('elec_cables_power');
    const dataCableMat = this.mats.get('elec_cables_data');
    const plantMat = this.mats.get('plant_equipment');
    const bronzeMat = this.mats.get('arch_bronze');

    // 5 Coordinated Campus Blocks Configuration
    const BLOCKS = [
      {
        id: 'block_a',
        code: 'BLK-A',
        name: 'Block A (Central Headquarters Tower)',
        getBounds: (s) => (s >= 12 ? [72, 52, 108, 88] : [66, 46, 114, 94]),
        gridX: (s) => (s >= 12 ? [72, 84, 96, 108] : [66, 78, 90, 102, 114]),
        gridY: (s) => (s >= 12 ? [52, 64, 76, 88] : [46, 58, 70, 82, 94]),
        core: [84, 64, 96, 76],
        corridorY: 70
      },
      {
        id: 'block_b',
        code: 'BLK-B',
        name: 'Block B (North Technology Tower)',
        getBounds: () => [66, 102, 114, 142],
        gridX: () => [66, 78, 90, 102, 114],
        gridY: () => [102, 114, 126, 142],
        core: [84, 116, 96, 128],
        corridorY: 122
      },
      {
        id: 'block_c',
        code: 'BLK-C',
        name: 'Block C (South Financial Center)',
        getBounds: () => [66, -2, 114, 38],
        gridX: () => [66, 78, 90, 102, 114],
        gridY: () => [-2, 10, 22, 38],
        core: [84, 12, 96, 24],
        corridorY: 18
      },
      {
        id: 'block_d',
        code: 'BLK-D',
        name: 'Block D (East Life-Sciences Pavilion)',
        getBounds: (s) => (s >= 10 ? [126, 34, 174, 106] : [126, 22, 174, 118]),
        gridX: () => [126, 138, 150, 162, 174],
        gridY: (s) => (s >= 10 ? [34, 46, 58, 70, 82, 94, 106] : [22, 34, 46, 58, 70, 82, 94, 106, 118]),
        core: [144, 64, 156, 76],
        corridorY: 70
      },
      {
        id: 'block_e',
        code: 'BLK-E',
        name: 'Block E (West Executive Galleria)',
        getBounds: (s) => (s >= 10 ? [6, 34, 54, 106] : [6, 22, 54, 118]),
        gridX: () => [6, 18, 30, 42, 54],
        gridY: (s) => (s >= 10 ? [34, 46, 58, 70, 82, 94, 106] : [22, 34, 46, 58, 70, 82, 94, 106, 118]),
        core: [24, 64, 36, 76],
        corridorY: 70
      }
    ];

    // --- 1. Foundation Ground Slab for All 5 Blocks & Connecting Concourse ---
    BLOCKS.forEach((blk) => {
      const [bx0, by0, bx1, by1] = blk.getBounds(0);
      this.createBox({
        layer: 'str',
        name: `${blk.name} RC Foundation Mat Slab`,
        spec: 'Reinforced Concrete Raft Foundation 600 mm (C45/55)',
        storey: 0,
        material: concreteMat,
        bounds: [bx0 - 0.5, by0 - 0.5, -0.6, bx1 + 0.5, by1 + 0.5, 0.0]
      });
    });

    // Central Ground Concourse Mat Slab Connection (Spine)
    this.createBox({
      layer: 'str',
      name: 'Grand Central Galleria Ground Concourse Mat Slab',
      spec: 'Reinforced Concrete Slab 500 mm (C40/50)',
      storey: 0,
      material: concreteMat,
      bounds: [53.5, 37.5, -0.5, 126.5, 102.5, 0.0]
    });

    // --- 2. Storey-by-Storey Construction (15 Storeys, 0 to 14) ---
    for (let s = 0; s < storeysConfig.length; s++) {
      const cfg = storeysConfig[s];
      const z0 = cfg.elevation;
      const z1 = z0 + cfg.height;
      const beamZ = z1 - 0.7;
      const isPodium = s <= 1;
      const isRoof = s === 14;

      // -------------------------------------------------------------
      // A. Floor Slabs for Active Blocks
      // -------------------------------------------------------------
      if (s > 0) {
        BLOCKS.forEach((blk) => {
          const [bx0, by0, bx1, by1] = blk.getBounds(s);
          this.createBox({
            layer: 'str',
            name: `${blk.code} Level ${s} RC Post-Tensioned Floor Slab`,
            spec: 'Post-Tensioned RC Slab 260 mm (C35/45)',
            storey: s,
            material: concreteMat,
            bounds: [bx0 - 0.3, by0 - 0.3, z0 - 0.26, bx1 + 0.3, by1 + 0.3, z0]
          });
        });

        // Concourse Floor Slab on Level 1
        if (s === 1) {
          this.createBox({
            layer: 'str',
            name: 'Grand Concourse Level 1 Galleria Floor Slab',
            spec: 'Post-Tensioned RC Slab 280 mm (C35/45)',
            storey: 1,
            material: concreteMat,
            bounds: [54.0, 46.0, z0 - 0.28, 126.0, 94.0, z0]
          });
        }

        // Skybridges on Level 6 (Elevation +23.8m) and Level 10 (+39.0m)
        if (s === 6 || s === 10) {
          // Skybridge West (Block E to Block A)
          this.createBox({
            layer: 'str',
            name: `Skybridge West Span Level ${s} Structural Deck`,
            spec: 'Steel-Concrete Composite Skybridge Deck 220 mm',
            storey: s,
            material: concreteMat,
            bounds: [54.0, 65.0, z0 - 0.25, 66.0, 75.0, z0]
          });
          // Skybridge East (Block A to Block D)
          this.createBox({
            layer: 'str',
            name: `Skybridge East Span Level ${s} Structural Deck`,
            spec: 'Steel-Concrete Composite Skybridge Deck 220 mm',
            storey: s,
            material: concreteMat,
            bounds: [114.0, 65.0, z0 - 0.25, 126.0, 75.0, z0]
          });

          // Skybridge Glazed Walls & Mullions
          [
            [54.0, 65.0, 66.0, 65.2],
            [54.0, 74.8, 66.0, 75.0],
            [114.0, 65.0, 126.0, 65.2],
            [114.0, 74.8, 126.0, 75.0]
          ].forEach(([sx0, sy0, sx1, sy1]) => {
            this.createBox({
              layer: 'arch',
              name: `Skybridge Glazed Curtain Wall Band Level ${s}`,
              spec: 'High-Span Structural Silicone Glazed Skybridge Enclosure',
              storey: s,
              material: glassMat,
              bounds: [sx0, sy0, z0, sx1, sy1, z1 - 0.3]
            });
            this.createBox({
              layer: 'arch',
              name: `Skybridge Structural Steel Head Frame Level ${s}`,
              spec: 'Structural Steel Hollow Section 200 x 200 mm',
              storey: s,
              material: mullionMat,
              bounds: [sx0, sy0, z1 - 0.3, sx1, sy1, z1]
            });
          });
        }

        // Skybridges on Level 7 (North & South Spine at +27.6m)
        if (s === 7) {
          // North Link (Block A to Block B)
          this.createBox({
            layer: 'str',
            name: 'Skybridge North Span Level 7 Structural Deck',
            spec: 'Composite Steel Skybridge Span 220 mm',
            storey: 7,
            material: concreteMat,
            bounds: [84.0, 94.0, z0 - 0.25, 96.0, 102.0, z0]
          });
          // South Link (Block A to Block C)
          this.createBox({
            layer: 'str',
            name: 'Skybridge South Span Level 7 Structural Deck',
            spec: 'Composite Steel Skybridge Span 220 mm',
            storey: 7,
            material: concreteMat,
            bounds: [84.0, 38.0, z0 - 0.25, 96.0, 46.0, z0]
          });
        }
      }

      // -------------------------------------------------------------
      // B. Structural Columns & Girders for All 5 Blocks
      // -------------------------------------------------------------
      if (!isRoof) {
        BLOCKS.forEach((blk) => {
          const gx = blk.gridX(s);
          const gy = blk.gridY(s);

          // Grid Columns
          for (let i = 0; i < gx.length; i++) {
            for (let j = 0; j < gy.length; j++) {
              const cx = gx[i];
              const cy = gy[j];

              if (s === 0) {
                // Monumental Concourse Columns (Diameter 800mm)
                this.createCylinder({
                  layer: 'str',
                  name: `${blk.code} Monumental Concourse Column`,
                  spec: 'High-Strength Concrete Column 800 mm dia (C60/75)',
                  storey: 0,
                  material: precastMat,
                  x: cx,
                  y: cy,
                  z0: 0.0,
                  z1: z1 - 0.28,
                  radius: 0.40
                });
              } else {
                // High-Rise 750x750mm RC Columns
                this.createBox({
                  layer: 'str',
                  name: `${blk.code} Reinforced Concrete Column`,
                  spec: 'High-Strength RC Column 750 x 750 mm (C50/60)',
                  storey: s,
                  material: concreteMat,
                  bounds: [cx - 0.38, cy - 0.38, z0, cx + 0.38, cy + 0.38, z1 - 0.26]
                });
              }
            }
          }

          // Primary Transfer Girders along X
          for (let j = 0; j < gy.length; j++) {
            const cy = gy[j];
            for (let i = 0; i < gx.length - 1; i++) {
              this.createBox({
                layer: 'str',
                name: `${blk.code} Primary Structural Girder (X)`,
                spec: 'Post-Tensioned Concrete Girder 450 x 700 mm',
                storey: s,
                material: concreteMat,
                bounds: [gx[i], cy - 0.22, beamZ, gx[i + 1], cy + 0.22, z1]
              });
            }
          }

          // Primary Transfer Girders along Y
          for (let i = 0; i < gx.length; i++) {
            const cx = gx[i];
            for (let j = 0; j < gy.length - 1; j++) {
              this.createBox({
                layer: 'str',
                name: `${blk.code} Primary Structural Girder (Y)`,
                spec: 'Post-Tensioned Concrete Girder 450 x 700 mm',
                storey: s,
                material: concreteMat,
                bounds: [cx - 0.22, gy[j], beamZ, cx + 0.22, gy[j + 1], z1]
              });
            }
          }

          // Dual Concrete Shear Core Shaft (Elevators & Egress)
          const [cx0, cy0, cx1, cy1] = blk.core;
          this.createBox({
            layer: 'str',
            name: `${blk.code} Central Core Shear Wall Enclosure`,
            spec: 'Reinforced Concrete Core Wall 300 mm (C50/60)',
            storey: s,
            material: concreteMat,
            bounds: [cx0, cy0, z0, cx1, cy1, z1]
          });
        });
      }

      // -------------------------------------------------------------
      // C. Facade & Architectural Enclosure for All 5 Blocks
      // -------------------------------------------------------------
      if (!isRoof) {
        BLOCKS.forEach((blk) => {
          const [bx0, by0, bx1, by1] = blk.getBounds(s);

          // Facade Wall Material (Rusticated on podium, terracotta brick on upper floors)
          const facadeMat = isPodium ? rusticatedMat : brickMat;

          // 4 Perimeter Facade Elevations: South, North, West, East
          const facades = [
            { name: 'South', bounds: [bx0, by0 - 0.25, bx1, by0 + 0.15] },
            { name: 'North', bounds: [bx0, by1 - 0.15, bx1, by1 + 0.25] },
            { name: 'West',  bounds: [bx0 - 0.25, by0, bx0 + 0.15, by1] },
            { name: 'East',  bounds: [bx1 - 0.15, by0, bx1 + 0.25, by1] }
          ];

          facades.forEach((f) => {
            const [fx0, fy0, fx1, fy1] = f.bounds;

            if (isPodium) {
              // Podium Rusticated Stone Piers & Monumental Glazing
              this.createBox({
                layer: 'fac',
                name: `${blk.code} Rusticated Stone Podium Wall (${f.name})`,
                spec: 'Carved Rusticated Limestone Panels 300 mm',
                storey: s,
                material: facadeMat,
                bounds: [fx0, fy0, z0, fx1, fy1, z0 + 1.2]
              });
              this.createBox({
                layer: 'arch',
                name: `${blk.code} Double-Height Ground Glazing (${f.name})`,
                spec: 'Structural Silicone Low-E Acoustic Double Glazing',
                storey: s,
                material: glassMat,
                bounds: [fx0, fy0, z0 + 1.2, fx1, fy1, z1 - 0.4]
              });
              this.createBox({
                layer: 'fac',
                name: `${blk.code} Limestone Podium Belt Course (${f.name})`,
                spec: 'Dressed Limestone Belt Course 400 mm',
                storey: s,
                material: stoneMat,
                bounds: [fx0, fy0, z1 - 0.4, fx1, fy1, z1]
              });
            } else {
              // Upper Floor Spandrel Panels & Windows
              this.createBox({
                layer: 'fac',
                name: `${blk.code} Flemish Brick Spandrel (${f.name})`,
                spec: 'Flemish-Bond Cavity Wall Brick Spandrel 280 mm',
                storey: s,
                material: brickMat,
                bounds: [fx0, fy0, z0, fx1, fy1, z0 + 1.1]
              });
              this.createBox({
                layer: 'arch',
                name: `${blk.code} Architectural Ribbon Glazing (${f.name})`,
                spec: 'Triple-Glazed Argon Insulated Curtain Wall Units',
                storey: s,
                material: glassMat,
                bounds: [fx0, fy0, z0 + 1.1, fx1, fy1, z1 - 0.5]
              });
              this.createBox({
                layer: 'fac',
                name: `${blk.code} Limestone Header Stringcourse (${f.name})`,
                spec: 'Honed Limestone Lintel Cornice 500 mm',
                storey: s,
                material: stoneMat,
                bounds: [fx0, fy0, z1 - 0.5, fx1, fy1, z1]
              });
            }
          });
        });

        // Block A Monumental Colonnade Entrance Portico (South Face of Block A on Storey 0)
        if (s === 0) {
          // 4 Roman Doric Round Stone Columns
          [76.0, 85.0, 95.0, 104.0].forEach((colX) => {
            this.createCylinder({
              layer: 'fac',
              name: 'Block A Roman Doric Entrance Colonnade Column',
              spec: 'Hand-Carved Monolithic Limestone Column 900 mm dia',
              storey: 0,
              material: stoneMat,
              x: colX,
              y: 43.5,
              z0: 0.0,
              z1: 4.8,
              radius: 0.45
            });
          });

          // Portico Classical Entablature & Pediment
          this.createBox({
            layer: 'fac',
            name: 'Block A Classical Doric Entablature Beam',
            spec: 'Carved Limestone Classical Entablature 600 mm',
            storey: 0,
            material: stoneMat,
            bounds: [72.0, 42.0, 4.8, 108.0, 46.0, 5.6]
          });
          this.createBox({
            layer: 'fac',
            name: 'Block A Triangular Pediment Tympanum',
            spec: 'Classical Neoclassical Limestone Pediment Gable',
            storey: 0,
            material: stoneMat,
            bounds: [76.0, 42.5, 5.6, 104.0, 45.5, 7.2]
          });
          this.createBox({
            layer: 'arch',
            name: 'Grand Campus Headquarters Entrance Portal',
            spec: 'Architectural Cast Bronze Revolving Door Assembly',
            storey: 0,
            material: bronzeMat,
            bounds: [85.0, 45.5, 0.0, 95.0, 46.5, 3.6]
          });
        }

        // Setback Executive Terraces (Storey 10 on Blocks D & E, Storey 12 on Block A)
        if (s === 10) {
          // 1. Structural Concrete Base Slabs underneath all 4 setback terraces (Blocks D & E)
          [
            [126.0, 22.0, 174.0, 34.0],
            [126.0, 106.0, 174.0, 118.0],
            [6.0, 22.0, 54.0, 34.0],
            [6.0, 106.0, 54.0, 118.0]
          ].forEach(([tx0, ty0, tx1, ty1]) => {
            this.createBox({
              layer: 'str',
              name: 'Executive Sky-Terrace Structural Base Slab',
              spec: 'Post-Tensioned RC Slab 280 mm (C35/45)',
              storey: 10,
              material: concreteMat,
              bounds: [tx0 - 0.2, ty0 - 0.2, z0 - 0.26, tx1 + 0.2, ty1 + 0.2, z0]
            });

            // Teak timber decking
            this.createBox({
              layer: 'arch',
              name: 'Executive Sky-Terrace Teak Timber Decking',
              spec: 'Sustainably Harvested Teak Duckboard Decking 50 mm',
              storey: 10,
              material: timberMat,
              bounds: [tx0 + 0.1, ty0 + 0.1, z0, tx1 - 0.1, ty1 - 0.1, z0 + 0.08]
            });
          });

          // 2. Continuous Glass Balustrades on all exposed drop-off edges
          // Block D South Terrace [126, 22, 174, 34]
          this.createBalustradeRun({ storey: 10, name: 'Block D South Terrace South Railing', x0: 126.0, y0: 22.0, x1: 174.0, y1: 22.0, z0 });
          this.createBalustradeRun({ storey: 10, name: 'Block D South Terrace West Railing',  x0: 126.0, y0: 22.0, x1: 126.0, y1: 34.0, z0 });
          this.createBalustradeRun({ storey: 10, name: 'Block D South Terrace East Railing',  x0: 174.0, y0: 22.0, x1: 174.0, y1: 34.0, z0 });

          // Block D North Terrace [126, 106, 174, 118]
          this.createBalustradeRun({ storey: 10, name: 'Block D North Terrace North Railing', x0: 126.0, y0: 118.0, x1: 174.0, y1: 118.0, z0 });
          this.createBalustradeRun({ storey: 10, name: 'Block D North Terrace West Railing',  x0: 126.0, y0: 106.0, x1: 126.0, y1: 118.0, z0 });
          this.createBalustradeRun({ storey: 10, name: 'Block D North Terrace East Railing',  x0: 174.0, y0: 106.0, x1: 174.0, y1: 118.0, z0 });

          // Block E South Terrace [6, 22, 54, 34]
          this.createBalustradeRun({ storey: 10, name: 'Block E South Terrace South Railing', x0: 6.0, y0: 22.0, x1: 54.0, y1: 22.0, z0 });
          this.createBalustradeRun({ storey: 10, name: 'Block E South Terrace West Railing',  x0: 6.0, y0: 22.0, x1: 6.0, y1: 34.0, z0 });
          this.createBalustradeRun({ storey: 10, name: 'Block E South Terrace East Railing',  x0: 54.0, y0: 22.0, x1: 54.0, y1: 34.0, z0 });

          // Block E North Terrace [6, 106, 54, 118]
          this.createBalustradeRun({ storey: 10, name: 'Block E North Terrace North Railing', x0: 6.0, y0: 118.0, x1: 54.0, y1: 118.0, z0 });
          this.createBalustradeRun({ storey: 10, name: 'Block E North Terrace West Railing',  x0: 6.0, y0: 106.0, x1: 6.0, y1: 118.0, z0 });
          this.createBalustradeRun({ storey: 10, name: 'Block E North Terrace East Railing',  x0: 54.0, y0: 106.0, x1: 54.0, y1: 118.0, z0 });
        }

        if (s === 12) {
          // Block A Penthouse Perimeter Wrap-Around Terrace (Elevation +46.6m)
          // 1. Structural Concrete Base Slabs under the 4 terrace zones
          const terrZones = [
            [66.0, 46.0, 114.0, 52.0],  // South
            [66.0, 88.0, 114.0, 94.0],  // North
            [66.0, 52.0, 72.0, 88.0],   // West
            [108.0, 52.0, 114.0, 88.0]  // East
          ];

          terrZones.forEach(([tx0, ty0, tx1, ty1]) => {
            this.createBox({
              layer: 'str',
              name: 'Block A Penthouse Terrace Structural Slab',
              spec: 'Post-Tensioned RC Slab 260 mm (C35/45)',
              storey: 12,
              material: concreteMat,
              bounds: [tx0 - 0.2, ty0 - 0.2, z0 - 0.26, tx1 + 0.2, ty1 + 0.2, z0]
            });
            this.createBox({
              layer: 'arch',
              name: 'Block A Executive Penthouse Teak Terrace',
              spec: 'Teak Plank Rooftop Terrace System',
              storey: 12,
              material: timberMat,
              bounds: [tx0 + 0.1, ty0 + 0.1, z0, tx1 - 0.1, ty1 - 0.1, z0 + 0.08]
            });
          });

          // 2. Continuous Glass Balustrades along outer perimeter of Block A
          this.createBalustradeRun({ storey: 12, name: 'Block A Penthouse South Railing', x0: 66.0, y0: 46.0, x1: 114.0, y1: 46.0, z0 });
          this.createBalustradeRun({ storey: 12, name: 'Block A Penthouse North Railing', x0: 66.0, y0: 94.0, x1: 114.0, y1: 94.0, z0 });
          this.createBalustradeRun({ storey: 12, name: 'Block A Penthouse West Railing',  x0: 66.0, y0: 46.0, x1: 66.0, y1: 94.0, z0 });
          this.createBalustradeRun({ storey: 12, name: 'Block A Penthouse East Railing',  x0: 114.0, y0: 46.0, x1: 114.0, y1: 94.0, z0 });
        }
      }

      // -------------------------------------------------------------
      // D. Coordinated MEPF Engineering Services Across All Blocks
      // -------------------------------------------------------------
      if (!isRoof) {
        BLOCKS.forEach((blk) => {
          const [bx0, by0, bx1, by1] = blk.getBounds(s);
          const py = blk.corridorY;
          const ductZ = z1 - 0.55;
          const pipeZ = z1 - 0.70;
          const fireZ = z1 - 0.38;
          const trayZ = z1 - 0.85;

          // 1. Primary Supply Air Duct Main (1600 x 800 mm)
          this.createBox({
            layer: 'hvac',
            name: `${blk.code} Primary Supply Air Main (1600x800mm)`,
            spec: 'Galvanized Sheet Steel Duct DW144 Class C (Airflow 18,000 CFM)',
            storey: s,
            material: ductMat,
            bounds: [bx0 + 3.0, py - 0.8, ductZ - 0.8, bx1 - 3.0, py + 0.8, ductZ]
          });

          // 2. Chilled Water Primary Distribution Mains (DN250 Supply & Return)
          this.createBox({
            layer: 'pipe',
            name: `${blk.code} Chilled Water Supply Main (DN250)`,
            spec: 'Seamless Carbon Steel Pipe DN250 (10-inch) with Nitrile Insulation',
            storey: s,
            material: chwSupplyMat,
            bounds: [bx0 + 3.0, py + 1.2, pipeZ - 0.25, bx1 - 3.0, py + 1.5, pipeZ]
          });
          this.createBox({
            layer: 'pipe',
            name: `${blk.code} Chilled Water Return Main (DN250)`,
            spec: 'Seamless Carbon Steel Pipe DN250 (10-inch) with Nitrile Insulation',
            storey: s,
            material: chwReturnMat,
            bounds: [bx0 + 3.0, py + 1.8, pipeZ - 0.25, bx1 - 3.0, py + 2.1, pipeZ]
          });

          // 3. Wet Fire Sprinkler Distribution Header (DN150)
          this.createBox({
            layer: 'fire',
            name: `${blk.code} Fire Sprinkler Main Distribution Header`,
            spec: 'UL/FM Certified Black Carbon Steel Schedule 40 DN150 (6-inch)',
            storey: s,
            material: fireMat,
            bounds: [bx0 + 2.0, py - 1.8, fireZ - 0.15, bx1 - 2.0, py - 1.6, fireZ]
          });

          // 4. Heavy-Duty Electrical Cable Containment Tray (800 x 100 mm)
          this.createBox({
            layer: 'elec',
            name: `${blk.code} Heavy-Duty Electrical Containment Tray`,
            spec: 'Perforated Galvanized Steel Cable Tray 800 x 100 mm (BS EN 61537)',
            storey: s,
            material: trayMat,
            bounds: [bx0 + 4.0, py - 2.8, trayZ - 0.10, bx1 - 4.0, py - 2.0, trayZ]
          });

          // High-Voltage & Data Cabling Runs inside tray
          this.createBox({
            layer: 'elec',
            name: `${blk.code} 11kV Substation Power Feed Cables`,
            spec: 'High-Voltage XLPE Insulated Armored Power Cables 3x240 mm²',
            storey: s,
            material: powerCableMat,
            bounds: [bx0 + 4.0, py - 2.7, trayZ - 0.08, bx1 - 4.0, py - 2.5, trayZ - 0.02]
          });
          this.createBox({
            layer: 'elec',
            name: `${blk.code} Cat6A Low-Voltage Data Backbone Bundles`,
            spec: 'High-Density Low-Voltage 10Gbps Structured Fiber Bundles',
            storey: s,
            material: dataCableMat,
            bounds: [bx0 + 4.0, py - 2.4, trayZ - 0.08, bx1 - 4.0, py - 2.2, trayZ - 0.02]
          });
        });
      }
    }

    // --- 3. Level 14 Rooftop Mechanical Penthouse Plants & Heliport ---
    const roofStorey = 14;
    const roofZ = storeysConfig[14].elevation;

    BLOCKS.forEach((blk, idx) => {
      const [bx0, by0, bx1, by1] = blk.getBounds(14);
      const mx = (bx0 + bx1) / 2;
      const my = (by0 + by1) / 2;

      // Packaged Central AHU Mechanical Plant Room
      this.createBox({
        layer: 'hvac',
        name: `${blk.code} Packaged Rooftop AHU Plant Package`,
        spec: 'Custom Dual-Fan Thermal-Break Air Handling Unit (32,000 CFM)',
        storey: roofStorey,
        material: plantMat,
        bounds: [mx - 9.0, my - 5.0, roofZ + 0.2, mx + 9.0, my + 5.0, roofZ + 3.2]
      });

      // Weatherproof Louver Intake Screens
      this.createBox({
        layer: 'hvac',
        name: `${blk.code} Acoustic Intake Weather Louver Screen`,
        spec: 'Extruded Aluminum Aerodynamic Storm Louver with Bird Screen',
        storey: roofStorey,
        material: ductMat,
        bounds: [mx - 8.5, my - 5.4, roofZ + 0.5, mx + 8.5, my - 5.0, roofZ + 3.0]
      });

      // Chiller Package with Axial Condenser Fan Cowls on Block A, B, and D
      if (blk.id === 'block_a' || blk.id === 'block_b' || blk.id === 'block_d') {
        this.createBox({
          layer: 'pipe',
          name: `${blk.code} Magnetic-Bearing Water Chiller Plant`,
          spec: 'High-Efficiency Dual-Circuit Centrifugal Chiller 850 kW (R1234ze)',
          storey: roofStorey,
          material: plantMat,
          bounds: [mx - 10.0, my + 8.0, roofZ + 0.2, mx + 10.0, my + 14.0, roofZ + 2.8]
        });

        // 4 Axial Condenser Fan Cowls per plant
        [-6.0, -2.0, 2.0, 6.0].forEach((fx) => {
          this.createCylinder({
            layer: 'pipe',
            name: `${blk.code} Axial Condenser Cooling Fan Cowl`,
            spec: 'Low-Noise Aerodynamic Condenser Fan 1200 mm dia',
            storey: roofStorey,
            material: ductMat,
            x: mx + fx,
            y: my + 11.0,
            z0: roofZ + 2.8,
            z1: roofZ + 3.4,
            radius: 0.60
          });
        });
      }

      // Perimeter Parapet Wall & Stone Urns
      this.createParapetEnclosure({
        storey: roofStorey,
        blkCode: blk.code,
        bounds: [bx0, by0, bx1, by1],
        z0: roofZ,
        height: 1.3
      });
    });

    // Block A Elevated Rooftop Emergency Heliport Deck
    this.createBox({
      layer: 'str',
      name: 'Block A Rooftop Emergency Heliport Structural Deck',
      spec: 'Elevated Post-Tensioned Heavy Concrete Heliport Pad (ICAO Annex 14)',
      storey: roofStorey,
      material: concreteMat,
      bounds: [80.0, 60.0, roofZ + 1.5, 100.0, 80.0, roofZ + 1.8]
    });
    this.createBox({
      layer: 'arch',
      name: 'Heliport Safety Perimeter Fall Net & Marking Ring',
      spec: 'Stainless Steel Perimeter Heliport Safety Mesh & High-Visibility Rim',
      storey: roofStorey,
      material: mullionMat,
      bounds: [79.0, 59.0, roofZ + 1.8, 101.0, 81.0, roofZ + 2.6]
    });
    this.createBox({
      layer: 'arch',
      name: 'Campus Telecommunications & Broadcast Mast',
      spec: 'Structural Steel Lattice Broadcast Mast 12 m (Eurocode 3)',
      storey: roofStorey,
      material: mullionMat,
      bounds: [89.5, 69.5, roofZ + 1.8, 90.5, 70.5, roofZ + 12.0]
    });
  }

  // --- Architectural Balustrade & Parapet Helpers ---
  createBalustradeRun({ storey, name, x0, y0, x1, y1, z0, height = 1.25 }) {
    const isX = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minY = Math.min(y0, y1);
    const maxY = Math.max(y0, y1);

    const mullionMat = this.mats.get('arch_mullion');
    const balustradeMat = this.mats.get('arch_balustrade');

    if (isX) {
      const cy = (minY + maxY) / 2;
      // 1. Sturdy extruded metal base shoe channel
      this.createBox({
        layer: 'arch',
        name: `${name} (Base Shoe Channel)`,
        spec: 'Heavy Extruded Aluminum Base Shoe Channel 140 x 100 mm',
        storey: storey,
        material: mullionMat,
        bounds: [minX, cy - 0.07, z0, maxX, cy + 0.07, z0 + 0.10]
      });

      // 2. Toughened Laminated Structural Glass Panel
      this.createBox({
        layer: 'arch',
        name: `${name} (Structural Glass Panel)`,
        spec: '21.5 mm Laminated Toughened Fall-Protection Glass Panel',
        storey: storey,
        material: balustradeMat,
        bounds: [minX, cy - 0.03, z0 + 0.10, maxX, cy + 0.03, z0 + height - 0.06]
      });

      // 3. Continuous Metal Top Handrail Cap
      this.createBox({
        layer: 'arch',
        name: `${name} (Top Handrail Cap)`,
        spec: 'Powder-Coated Architectural Metal Handrail Cap 120 x 60 mm',
        storey: storey,
        material: mullionMat,
        bounds: [minX, cy - 0.06, z0 + height - 0.06, maxX, cy + 0.06, z0 + height]
      });
    } else {
      const cx = (minX + maxX) / 2;
      // 1. Sturdy extruded metal base shoe channel
      this.createBox({
        layer: 'arch',
        name: `${name} (Base Shoe Channel)`,
        spec: 'Heavy Extruded Aluminum Base Shoe Channel 140 x 100 mm',
        storey: storey,
        material: mullionMat,
        bounds: [cx - 0.07, minY, z0, cx + 0.07, maxY, z0 + 0.10]
      });

      // 2. Toughened Laminated Structural Glass Panel
      this.createBox({
        layer: 'arch',
        name: `${name} (Structural Glass Panel)`,
        spec: '21.5 mm Laminated Toughened Fall-Protection Glass Panel',
        storey: storey,
        material: balustradeMat,
        bounds: [cx - 0.03, minY, z0 + 0.10, cx + 0.03, maxY, z0 + height - 0.06]
      });

      // 3. Continuous Metal Top Handrail Cap
      this.createBox({
        layer: 'arch',
        name: `${name} (Top Handrail Cap)`,
        spec: 'Powder-Coated Architectural Metal Handrail Cap 120 x 60 mm',
        storey: storey,
        material: mullionMat,
        bounds: [cx - 0.06, minY, z0 + height - 0.06, cx + 0.06, maxY, z0 + height]
      });
    }
  }

  createParapetEnclosure({ storey, blkCode, bounds, z0, height = 1.3 }) {
    const [bx0, by0, bx1, by1] = bounds;
    const stoneMat = this.mats.get('fac_stone');

    // 1. South Parapet Wall & Coping
    this.createBox({
      layer: 'fac',
      name: `${blkCode} South Roof Parapet Wall`,
      spec: 'Reinforced Concrete Parapet Wall 350 mm with Honed Limestone Finish',
      storey: storey,
      material: stoneMat,
      bounds: [bx0 - 0.2, by0 - 0.35, z0, bx1 + 0.2, by0 + 0.05, z0 + height]
    });
    this.createBox({
      layer: 'fac',
      name: `${blkCode} South Parapet Limestone Coping`,
      spec: 'Honed Limestone Coping Stone 450 x 100 mm with Drip Groove',
      storey: storey,
      material: stoneMat,
      bounds: [bx0 - 0.25, by0 - 0.40, z0 + height, bx1 + 0.25, by0 + 0.10, z0 + height + 0.10]
    });

    // 2. North Parapet Wall & Coping
    this.createBox({
      layer: 'fac',
      name: `${blkCode} North Roof Parapet Wall`,
      spec: 'Reinforced Concrete Parapet Wall 350 mm with Honed Limestone Finish',
      storey: storey,
      material: stoneMat,
      bounds: [bx0 - 0.2, by1 - 0.05, z0, bx1 + 0.2, by1 + 0.35, z0 + height]
    });
    this.createBox({
      layer: 'fac',
      name: `${blkCode} North Parapet Limestone Coping`,
      spec: 'Honed Limestone Coping Stone 450 x 100 mm with Drip Groove',
      storey: storey,
      material: stoneMat,
      bounds: [bx0 - 0.25, by1 - 0.10, z0 + height, bx1 + 0.25, by1 + 0.40, z0 + height + 0.10]
    });

    // 3. West Parapet Wall & Coping
    this.createBox({
      layer: 'fac',
      name: `${blkCode} West Roof Parapet Wall`,
      spec: 'Reinforced Concrete Parapet Wall 350 mm with Honed Limestone Finish',
      storey: storey,
      material: stoneMat,
      bounds: [bx0 - 0.35, by0 + 0.05, z0, bx0 + 0.05, by1 - 0.05, z0 + height]
    });
    this.createBox({
      layer: 'fac',
      name: `${blkCode} West Parapet Limestone Coping`,
      spec: 'Honed Limestone Coping Stone 450 x 100 mm with Drip Groove',
      storey: storey,
      material: stoneMat,
      bounds: [bx0 - 0.40, by0 + 0.05, z0 + height, bx0 + 0.10, by1 - 0.05, z0 + height + 0.10]
    });

    // 4. East Parapet Wall & Coping
    this.createBox({
      layer: 'fac',
      name: `${blkCode} East Roof Parapet Wall`,
      spec: 'Reinforced Concrete Parapet Wall 350 mm with Honed Limestone Finish',
      storey: storey,
      material: stoneMat,
      bounds: [bx1 - 0.05, by0 + 0.05, z0, bx1 + 0.35, by1 - 0.05, z0 + height]
    });
    this.createBox({
      layer: 'fac',
      name: `${blkCode} East Parapet Limestone Coping`,
      spec: 'Honed Limestone Coping Stone 450 x 100 mm with Drip Groove',
      storey: storey,
      material: stoneMat,
      bounds: [bx1 - 0.10, by0 + 0.05, z0 + height, bx1 + 0.40, by1 - 0.05, z0 + height + 0.10]
    });

    // 5. Four Corner Piers & Carved Stone Urns
    [
      [bx0, by0],
      [bx1, by0],
      [bx0, by1],
      [bx1, by1]
    ].forEach(([px, py]) => {
      this.createBox({
        layer: 'fac',
        name: `${blkCode} Roof Parapet Corner Pier`,
        spec: 'Carved Limestone Pier 600 x 600 mm',
        storey: storey,
        material: stoneMat,
        bounds: [px - 0.35, py - 0.35, z0, px + 0.35, py + 0.35, z0 + height + 0.20]
      });
      this.createCylinder({
        layer: 'fac',
        name: `${blkCode} Carved Stone Parapet Finial Urn`,
        spec: 'Classical Hand-Carved Limestone Finial Urn 350 mm dia',
        storey: storey,
        material: stoneMat,
        x: px,
        y: py,
        z0: z0 + height + 0.20,
        z1: z0 + height + 0.85,
        radius: 0.20
      });
    });
  }

  // --- Primitive Factory Helpers with Mesh Caching & Metadata ---
  createBox({ layer, name, spec, storey, material, bounds }) {
    const [x0, y0, z0, x1, y1, z1] = bounds;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const dz = Math.abs(z1 - z0);

    const geo = new THREE.BoxGeometry(dx, dy, dz);
    const mesh = new THREE.Mesh(geo, material);

    mesh.position.set(
      (x0 + x1) / 2,
      (y0 + y1) / 2,
      (z0 + z1) / 2
    );

    mesh.castShadow = layer !== 'arch_glass' && layer !== 'arch_balustrade';
    mesh.receiveShadow = true;

    // Crisp Technical CAD Edge Contours
    const edgeGeo = new THREE.EdgesGeometry(geo, 24);
    const edgeLines = new THREE.LineSegments(edgeGeo, this.mats.getCadEdgeMaterial());
    edgeLines.raycast = () => {}; // Never interfere with raycaster element selection
    edgeLines.visible = (this.renderMode === 'technical');
    mesh.add(edgeLines);

    const id = `bim-elem-${this.elements.length}`;
    const cadMaterial = this.mats.getCad(material);

    const component = {
      id: id,
      name: name,
      spec: spec,
      layer: layer,
      storey: storey,
      bounds: bounds,
      mesh: mesh,
      edges: edgeLines,
      realisticMat: material,
      cadMat: cadMaterial,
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

    // Crisp Technical CAD Edge Contours (threshold 28 deg captures rim circles cleanly)
    const edgeGeo = new THREE.EdgesGeometry(geo, 28);
    const edgeLines = new THREE.LineSegments(edgeGeo, this.mats.getCadEdgeMaterial());
    edgeLines.raycast = () => {};
    edgeLines.visible = (this.renderMode === 'technical');
    mesh.add(edgeLines);

    const id = `bim-elem-${this.elements.length}`;
    const bounds = [x - radius, y - radius, z0, x + radius, y + radius, z1];
    const cadMaterial = this.mats.getCad(material);

    const component = {
      id: id,
      name: name,
      spec: spec,
      layer: layer,
      storey: storey,
      bounds: bounds,
      mesh: mesh,
      edges: edgeLines,
      realisticMat: material,
      cadMat: cadMaterial,
      baseZ: mesh.position.z,
      metadata: getBimElementMetadata({ id: this.elements.length, name, layer })
    };

    mesh.userData = component;
    this.elements.push(component);
    this.elementsById.set(id, component);

    this.storeyGroups[storey].add(mesh);
    return component;
  }

  // --- Filtering & Manipulation API ---
  setStoreyFilter(storeyId, displayMode = null) {
    this.currentStorey = storeyId;
    if (displayMode) {
      this.storeyDisplayMode = displayMode;
    }
    this.refreshVisibilityAndMaterials();
  }

  setStoreyDisplayMode(displayMode) {
    this.storeyDisplayMode = displayMode;
    this.refreshVisibilityAndMaterials();
  }

  setLayerVisibility(layerId, isVisible) {
    if (!this.layerVisibility) {
      this.layerVisibility = {};
    }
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

    // Storey group visibility
    this.storeyGroups.forEach((group, idx) => {
      if (isAll) {
        group.visible = true;
      } else if (isSolo) {
        group.visible = idx === targetStorey;
      } else {
        group.visible = true; // All groups visible in ghost context mode
      }
    });

    this.elements.forEach((comp) => {
      const isLayerOn = this.layerVisibility ? this.layerVisibility[comp.layer] !== false : true;

      if (isAll) {
        // --- 1. ALL STOREYS VIEW ---
        comp.mesh.visible = isLayerOn;
        const isXRay = this.ghostMode && (comp.layer === 'fac' || comp.layer === 'arch');
        if (isXRay) {
          comp.mesh.material = ghostMat;
          comp.edges.visible = false;
        } else {
          comp.mesh.material = isCad ? comp.cadMat : comp.realisticMat;
          comp.edges.visible = isCad;
        }
      } else if (comp.storey === targetStorey) {
        // --- 2. ACTIVE ISOLATED STOREY ---
        comp.mesh.visible = isLayerOn;
        const isXRay = this.ghostMode && (comp.layer === 'fac' || comp.layer === 'arch');
        if (isXRay) {
          comp.mesh.material = ghostMat;
          comp.edges.visible = false;
        } else {
          comp.mesh.material = isCad ? comp.cadMat : comp.realisticMat;
          comp.edges.visible = isCad;
        }
      } else {
        // --- 3. OTHER STOREYS (CONTEXT) ---
        if (isSolo) {
          comp.mesh.visible = false;
          comp.edges.visible = false;
        } else {
          // Ghost Context Mode:
          // Keep structural frame and architectural envelope as clean ghost blueprint
          // Hide internal MEP of other storeys to eliminate noise
          const isEnvelopeOrStructure = comp.layer === 'fac' || comp.layer === 'arch' || comp.layer === 'str';
          if (isEnvelopeOrStructure && isLayerOn) {
            comp.mesh.visible = true;
            comp.mesh.material = storeyGhostMat;
            comp.edges.visible = false;
          } else {
            comp.mesh.visible = false;
            comp.edges.visible = false;
          }
        }
      }
    });
  }

  setExplodeOffset(offset) {
    this.explodeDistance = offset;
    this.storeyGroups.forEach((group, idx) => {
      group.position.z = idx * offset;
    });
  }

  getStoreyElementCount(storeyIdx) {
    if (storeyIdx === 'all') {
      return this.elements.length;
    }
    const idx = parseInt(storeyIdx, 10);
    return this.elements.filter((e) => e.storey === idx).length;
  }

  getStoreySummary(storeyId) {
    if (storeyId === 'all') {
      return {
        id: 'all',
        name: 'All Storeys (15 Levels · 5 Blocks · ~200k m²)',
        elevation: 0.0,
        height: 58.8,
        count: this.elements.length,
        layers: ['arch', 'fac', 'str', 'hvac', 'pipe', 'fire', 'elec']
      };
    }
    const idx = parseInt(storeyId, 10);
    const cfg = BIM_CONFIG.storeys.find((s) => s.id === idx);
    const elements = this.elements.filter((e) => e.storey === idx);
    const layers = [...new Set(elements.map((e) => e.layer))];
    return {
      id: idx,
      name: cfg ? cfg.name : `Level ${idx}`,
      elevation: cfg ? cfg.elevation : 0.0,
      height: cfg ? cfg.height : 3.8,
      count: elements.length,
      layers: layers
    };
  }
}
