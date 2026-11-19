import * as THREE from 'three';

export class MaterialsManager {
  constructor() {
    this.materials = new Map();
    this.cadMaterials = new Map();
    this.cadEdgeMat = new THREE.LineBasicMaterial({ color: 0x09111E });
    this.initTextures();
    this.initMaterials();
  }

  createProceduralTexture(size, drawFn, repeatX = 1, repeatY = 1, isSRGB = true) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  initTextures() {
    // 1. Architectural Board-Formed Concrete
    this.concreteMap = this.createProceduralTexture(512, (ctx, s) => {
      ctx.fillStyle = '#B8C0C8';
      ctx.fillRect(0, 0, s, s);
      // Formwork panel seams
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
      ctx.lineWidth = 2;
      for (let y = 0; y < s; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      // Fine aggregate pores
      for (let i = 0; i < 6500; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const shade = Math.random() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(30,41,59,0.12)';
        ctx.fillStyle = shade;
        ctx.fillRect(x, y, 2, 2);
      }
    }, 6, 6, true);

    // 2. Dressed Limestone / Travertine Ashlar
    this.stoneMap = this.createProceduralTexture(512, (ctx, s) => {
      ctx.fillStyle = '#E2DDD2';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const rowH = s / rows;
      ctx.strokeStyle = 'rgba(100, 95, 85, 0.28)';
      ctx.lineWidth = 2;
      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
        const offset = (r % 2) * (s / 4);
        for (let c = 0; c < 2; c++) {
          const x = (c * (s / 2) + offset) % s;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowH);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.15)' : 'rgba(120,113,108,0.1)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 3, 1.5);
      }
    }, 8, 4, true);

    // 3. Architectural Terracotta Brick Masonry
    this.brickMap = this.createProceduralTexture(512, (ctx, s) => {
      ctx.fillStyle = '#CBD5E1'; // Mortar base
      ctx.fillRect(0, 0, s, s);
      const rows = 16;
      const cols = 8;
      const rh = s / rows;
      const cw = s / cols;
      const tones = ['#9A4634', '#A8513D', '#8C3D2D', '#B25A45'];
      for (let r = 0; r < rows; r++) {
        const shift = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = tones[(r * 7 + c * 3 + 16) % tones.length];
          ctx.fillRect(c * cw + shift + 2, r * rh + 2, cw - 4, rh - 4);
        }
      }
    }, 10, 4, true);

    // 4. Warm Rift-Cut Oak Timber
    this.timberMap = this.createProceduralTexture(256, (ctx, s) => {
      ctx.fillStyle = '#9C6B43';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 2) {
        ctx.fillStyle = x % 4 === 0 ? 'rgba(69, 39, 18, 0.16)' : 'rgba(217, 179, 140, 0.12)';
        ctx.fillRect(x, 0, 1.5, s);
      }
    }, 2, 2, true);

    // 5. Brushed Galvanized Metal Roughness Map
    this.metalRoughMap = this.createProceduralTexture(256, (ctx, s) => {
      ctx.fillStyle = '#555555';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y++) {
        const v = 70 + Math.floor(Math.random() * 45);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(0, y, s, 1);
      }
    }, 4, 4, false);
  }

  initMaterials() {
    this.materials.set('str_concrete', new THREE.MeshStandardMaterial({
      map: this.concreteMap,
      bumpMap: this.concreteMap,
      bumpScale: 0.015,
      roughness: 0.82,
      metalness: 0.05
    }));

    this.materials.set('fac_stone', new THREE.MeshStandardMaterial({
      map: this.stoneMap,
      bumpMap: this.stoneMap,
      bumpScale: 0.02,
      roughness: 0.72,
      metalness: 0.04
    }));

    this.materials.set('fac_brick', new THREE.MeshStandardMaterial({
      map: this.brickMap,
      bumpMap: this.brickMap,
      bumpScale: 0.025,
      roughness: 0.84,
      metalness: 0.03
    }));

    // Photorealistic Reflective Low-E Curtain Wall Glass
    this.materials.set('arch_glass', new THREE.MeshPhysicalMaterial({
      color: 0xBAE6FD,
      roughness: 0.06,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      envMapIntensity: 1.8,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    }));

    this.materials.set('arch_mullion', new THREE.MeshStandardMaterial({
      color: 0x1E293B,
      roughness: 0.32,
      metalness: 0.85
    }));

    this.materials.set('arch_bronze', new THREE.MeshStandardMaterial({
      color: 0x926C44,
      roughness: 0.28,
      metalness: 0.88
    }));

    this.materials.set('arch_timber', new THREE.MeshStandardMaterial({
      map: this.timberMap,
      bumpMap: this.timberMap,
      bumpScale: 0.01,
      roughness: 0.55,
      metalness: 0.04
    }));

    // MEPF Brushed Metallic & Insulated Materials
    this.materials.set('hvac_duct', new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      roughnessMap: this.metalRoughMap,
      roughness: 0.3,
      metalness: 0.86
    }));

    this.materials.set('pipe_chw_supply', new THREE.MeshStandardMaterial({
      color: 0x2563EB,
      roughness: 0.26,
      metalness: 0.45,
      clearcoat: 0.35
    }));

    this.materials.set('fire_sprinkler', new THREE.MeshStandardMaterial({
      color: 0xDC2626,
      roughness: 0.24,
      metalness: 0.62
    }));

    this.materials.set('elec_tray', new THREE.MeshStandardMaterial({
      color: 0xF59E0B,
      roughnessMap: this.metalRoughMap,
      roughness: 0.34,
      metalness: 0.8
    }));

    this.materials.set('elec_cables_power', new THREE.MeshStandardMaterial({
      color: 0xEA580C,
      roughness: 0.52,
      metalness: 0.1
    }));

    this.materials.set('elec_cables_data', new THREE.MeshStandardMaterial({
      color: 0x0284C7,
      roughness: 0.48,
      metalness: 0.1
    }));

    this.materials.set('plant_equipment', new THREE.MeshStandardMaterial({
      color: 0xCBD5E1,
      roughnessMap: this.metalRoughMap,
      roughness: 0.32,
      metalness: 0.82
    }));

    // Ghost & X-Ray Context Materials
    this.materials.set('ghost', new THREE.MeshPhysicalMaterial({
      color: 0x93C5FD,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.16,
      depthWrite: false
    }));

    this.materials.set('storey_ghost', new THREE.MeshStandardMaterial({
      color: 0x64748B,
      roughness: 0.5,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    }));

    // Clash & Selection Materials
    this.materials.set('clash', new THREE.MeshStandardMaterial({
      color: 0xEF4444,
      emissive: 0xDC2626,
      emissiveIntensity: 0.7,
      roughness: 0.25,
      transparent: true,
      opacity: 0.85
    }));

    this.materials.set('selected', new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      emissive: 0x0284C7,
      emissiveIntensity: 0.55,
      roughness: 0.2
    }));
  }

  get(key) {
    if (this.materials.has(key)) return this.materials.get(key);
    const fallback = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.5, metalness: 0.2 });
    this.materials.set(key, fallback);
    return fallback;
  }

  getCad(realisticMat) {
    if (this.cadMaterials.has(realisticMat)) return this.cadMaterials.get(realisticMat);
    const baseColor = realisticMat && realisticMat.color ? realisticMat.color.clone() : new THREE.Color(0x94A3B8);
    const cadMat = new THREE.MeshLambertMaterial({
      color: baseColor,
      transparent: realisticMat ? realisticMat.transparent : false,
      opacity: realisticMat && realisticMat.transparent ? Math.max(0.35, realisticMat.opacity) : 1.0
    });
    this.cadMaterials.set(realisticMat, cadMat);
    return cadMat;
  }

  getCadEdgeMaterial() {
    return this.cadEdgeMat;
  }
}