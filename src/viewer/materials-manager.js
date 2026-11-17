import * as THREE from 'three';
import { createProceduralTextures } from './procedural-textures.js';

export class MaterialsManager {
  constructor() {
    this.textures = createProceduralTextures();
    this.materials = new Map();
    this.cadMaterials = new Map();
    this.cadEdgeMaterial = new THREE.LineBasicMaterial({
      color: 0x050C17,
      linewidth: 1.5
    });
    this.initMaterials();
  }

  register(key, realisticMaterial, cadMaterial) {
    realisticMaterial.userData = { key };
    this.materials.set(key, realisticMaterial);

    if (cadMaterial) {
      cadMaterial.userData = { key };
      this.cadMaterials.set(key, cadMaterial);
    }
  }

  initMaterials() {
    const tx = this.textures;

    // 1. Facade Brickwork
    this.register(
      'fac_brick',
      new THREE.MeshStandardMaterial({
        map: tx.brick.diffuse,
        roughnessMap: tx.brick.roughness,
        roughness: 0.85,
        metalness: 0.02,
        bumpMap: tx.brick.roughness,
        bumpScale: 0.04
      }),
      new THREE.MeshStandardMaterial({
        color: 0xC2410C, // Architectural terracotta brickwork
        roughness: 0.85,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 2. Dressed Neoclassical Limestone
    this.register(
      'fac_stone',
      new THREE.MeshStandardMaterial({
        map: tx.stone.diffuse,
        roughnessMap: tx.stone.roughness,
        roughness: 0.72,
        metalness: 0.04,
        color: 0xECE6D8
      }),
      new THREE.MeshStandardMaterial({
        color: 0xF1F5F9, // Clean limestone / dressed stone off-white
        roughness: 0.88,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 3. Rusticated Ground Floor Stonework
    this.register(
      'fac_rusticated',
      new THREE.MeshStandardMaterial({
        map: tx.stone.diffuse,
        roughness: 0.78,
        metalness: 0.02,
        color: 0xD8CFBF
      }),
      new THREE.MeshStandardMaterial({
        color: 0xE2E8F0, // Rusticated podium stone warm grey
        roughness: 0.88,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 4. Structural Reinforced Concrete (Slabs, Beams, Columns)
    this.register(
      'str_concrete',
      new THREE.MeshStandardMaterial({
        map: tx.concrete.diffuse,
        roughnessMap: tx.concrete.roughness,
        roughness: 0.82,
        metalness: 0.05,
        color: 0xC9D0D8
      }),
      new THREE.MeshStandardMaterial({
        color: 0x94A3B8, // Clean slate structural concrete
        roughness: 0.85,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 5. Precast Concrete Stairs & Overrun
    this.register(
      'str_precast',
      new THREE.MeshStandardMaterial({
        map: tx.concrete.diffuse,
        roughness: 0.75,
        metalness: 0.05,
        color: 0xD0D7DF
      }),
      new THREE.MeshStandardMaterial({
        color: 0xCBD5E1, // Precast concrete light slate
        roughness: 0.85,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 6. Architectural Physical Glass (Windows & Curtain Wall)
    this.register(
      'arch_glass',
      new THREE.MeshPhysicalMaterial({
        color: 0xE8F4F8,
        transmission: 0.90,
        opacity: 0.65,
        transparent: true,
        roughness: 0.05,
        ior: 1.52,
        thickness: 0.12,
        specularIntensity: 1.0,
        specularColor: 0xFFFFFF,
        depthWrite: false
      }),
      new THREE.MeshStandardMaterial({
        color: 0x93C5FD, // Translucent blueprint cyan glass
        transparent: true,
        opacity: 0.32,
        roughness: 0.15,
        metalness: 0.1,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 7. Balustrade Architectural Glass
    this.register(
      'arch_balustrade',
      new THREE.MeshPhysicalMaterial({
        color: 0xBAE6FD,
        transmission: 0.85,
        opacity: 0.60,
        transparent: true,
        roughness: 0.08,
        ior: 1.5,
        thickness: 0.08,
        depthWrite: false
      }),
      new THREE.MeshStandardMaterial({
        color: 0xBAE6FD,
        transparent: true,
        opacity: 0.30,
        roughness: 0.2,
        metalness: 0.05,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 8. Window Mullions & Metal Trim (Charcoal Powder-Coated Metal)
    this.register(
      'arch_mullion',
      new THREE.MeshStandardMaterial({
        color: 0x1E293B,
        roughness: 0.35,
        metalness: 0.85
      }),
      new THREE.MeshStandardMaterial({
        color: 0x1E293B,
        roughness: 0.5,
        metalness: 0.4,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 9. HVAC Galvanized Sheet Metal Ductwork
    this.register(
      'hvac_duct',
      new THREE.MeshStandardMaterial({
        map: tx.galvanized.diffuse,
        roughnessMap: tx.galvanized.roughness,
        roughness: 0.32,
        metalness: 0.88,
        color: 0xE2E8F0
      }),
      new THREE.MeshStandardMaterial({
        color: 0x06B6D4, // Navisworks supply air cyan
        roughness: 0.35,
        metalness: 0.3,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 10. Chilled Water Supply (Insulated Deep Blue)
    this.register(
      'pipe_chw_supply',
      new THREE.MeshStandardMaterial({
        color: 0x1D4ED8,
        roughness: 0.38,
        metalness: 0.25
      }),
      new THREE.MeshStandardMaterial({
        color: 0x2563EB, // Mechanical CHW Supply royal blue
        roughness: 0.35,
        metalness: 0.25,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 11. Chilled Water Return (Insulated Sky Blue)
    this.register(
      'pipe_chw_return',
      new THREE.MeshStandardMaterial({
        color: 0x0284C7,
        roughness: 0.38,
        metalness: 0.25
      }),
      new THREE.MeshStandardMaterial({
        color: 0x38BDF8, // Mechanical CHW Return sky blue
        roughness: 0.35,
        metalness: 0.25,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 12. Fire Sprinkler System (High-Visibility Enamel Red)
    this.register(
      'fire_sprinkler',
      new THREE.MeshStandardMaterial({
        color: 0xDC2626,
        roughness: 0.28,
        metalness: 0.55
      }),
      new THREE.MeshStandardMaterial({
        color: 0xEF4444, // Fire safety signal red
        roughness: 0.3,
        metalness: 0.2,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 13. Electrical Cable Trays (Galvanized Perforated Steel)
    this.register(
      'elec_tray',
      new THREE.MeshStandardMaterial({
        color: 0x94A3B8,
        roughness: 0.42,
        metalness: 0.78
      }),
      new THREE.MeshStandardMaterial({
        color: 0xF59E0B, // Electrical cable containment safety amber
        roughness: 0.35,
        metalness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 14. Power Conduit Cables (High-Voltage Orange)
    this.register(
      'elec_cables_power',
      new THREE.MeshStandardMaterial({
        color: 0xEA580C,
        roughness: 0.5,
        metalness: 0.1
      }),
      new THREE.MeshStandardMaterial({
        color: 0xEA580C,
        roughness: 0.4,
        metalness: 0.1,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 15. Data Conduit Cables (Low-Voltage Cat6 Blue)
    this.register(
      'elec_cables_data',
      new THREE.MeshStandardMaterial({
        color: 0x2563EB,
        roughness: 0.5,
        metalness: 0.1
      }),
      new THREE.MeshStandardMaterial({
        color: 0x6366F1, // Low-voltage data cabling indigo
        roughness: 0.4,
        metalness: 0.1,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 16. Rooftop Mechanical Plant Equipment (AHU, Chiller, Fans)
    this.register(
      'plant_equipment',
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.45,
        metalness: 0.72
      }),
      new THREE.MeshStandardMaterial({
        color: 0x475569, // Packaged plant equipment slate
        roughness: 0.45,
        metalness: 0.4,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 17. Rooftop Terrace Teak Timber Decking
    this.register(
      'arch_timber',
      new THREE.MeshStandardMaterial({
        map: tx.timber.diffuse,
        roughness: 0.65,
        metalness: 0.05
      }),
      new THREE.MeshStandardMaterial({
        color: 0xB45309, // Architectural cedar/timber warm amber
        roughness: 0.8,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 18. Plaza & Sidewalk Granite Pavement
    this.register(
      'ground_pavement',
      new THREE.MeshStandardMaterial({
        map: tx.pavement.diffuse,
        roughness: 0.88,
        metalness: 0.05,
        color: 0xD3D8DF
      }),
      new THREE.MeshStandardMaterial({
        color: 0x1E293B,
        roughness: 0.9,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 19. Landscaping Lawn Grass
    this.register(
      'ground_grass',
      new THREE.MeshStandardMaterial({
        map: tx.grass.diffuse,
        roughness: 0.95,
        metalness: 0.0
      }),
      new THREE.MeshStandardMaterial({
        color: 0x1E3A2F,
        roughness: 0.95,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 20. Landscape Foliage / Tree Canopies
    this.register(
      'arch_foliage',
      new THREE.MeshStandardMaterial({
        color: 0x3E884F,
        roughness: 0.85,
        metalness: 0.0
      }),
      new THREE.MeshStandardMaterial({
        color: 0x15803D,
        roughness: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 21. Tree Trunks
    this.register(
      'arch_wood',
      new THREE.MeshStandardMaterial({
        color: 0x6E543C,
        roughness: 0.9,
        metalness: 0.0
      }),
      new THREE.MeshStandardMaterial({
        color: 0x78350F,
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 22. Architectural Bronze Accents (Wall Lanterns & Entrance Sign)
    this.register(
      'arch_bronze',
      new THREE.MeshStandardMaterial({
        color: 0xB48238,
        roughness: 0.28,
        metalness: 0.92
      }),
      new THREE.MeshStandardMaterial({
        color: 0xCA8A04, // Architectural bronze gold
        roughness: 0.35,
        metalness: 0.7,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      })
    );

    // 23. X-Ray / Holographic Blueprint Ghost Material
    const ghostMat = new THREE.MeshStandardMaterial({
      color: 0x60A5FA,
      transparent: true,
      opacity: 0.16,
      roughness: 0.2,
      metalness: 0.1,
      depthWrite: false
    });
    this.register('ghost', ghostMat, ghostMat);

    // 24. Clash Highlight (Pulsing Emissive Red)
    const clashMat = new THREE.MeshStandardMaterial({
      color: 0xFF1744,
      emissive: 0xFF1744,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.75,
      roughness: 0.2,
      metalness: 0.3
    });
    this.register('clash_highlight', clashMat, clashMat);

    // 25. Selection Highlight (Luminous Gold)
    const selMat = new THREE.MeshBasicMaterial({
      color: 0xFBBF24,
      wireframe: true
    });
    this.register('selection_highlight', selMat, selMat);

    // 26. Architectural Storey Context Ghost (Subtle Slate/Blueprint Translucent Shell)
    const storeyGhostMat = new THREE.MeshStandardMaterial({
      color: 0x94A3B8,
      transparent: true,
      opacity: 0.08,
      roughness: 0.3,
      metalness: 0.1,
      depthWrite: false
    });
    this.register('storey_ghost', storeyGhostMat, storeyGhostMat);
  }

  get(name) {
    return this.materials.get(name) || this.materials.get('str_concrete');
  }

  getCad(keyOrMaterial) {
    const key = typeof keyOrMaterial === 'string' ? keyOrMaterial : (keyOrMaterial?.userData?.key || '');
    return this.cadMaterials.get(key) || this.cadMaterials.get('str_concrete');
  }

  getCadEdgeMaterial() {
    return this.cadEdgeMaterial;
  }
}
