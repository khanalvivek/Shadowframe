import * as THREE from 'three';

// Procedural PBR Texture Generator
// Produces tileable, high-resolution diffuse, normal, and roughness maps for architectural realism.
export function createProceduralTextures() {
  const isSRGB = THREE.SRGBColorSpace !== undefined;

  function createCanvas(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function canvasToTexture(canvas, sRGB = true, repeatX = 1, repeatY = 1) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (sRGB && isSRGB) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    return tex;
  }

  // PRNG for consistent deterministic texturing
  let seed = 987654321;
  function rnd() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Add micro-grain noise to a 2D canvas context
  function addNoise(ctx, width, height, amount, isMonochrome = true) {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (rnd() - 0.5) * amount;
      if (isMonochrome) {
        data[i] = Math.min(255, Math.max(0, data[i] + n));
        data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
        data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
      } else {
        data[i] = Math.min(255, Math.max(0, data[i] + (rnd() - 0.5) * amount));
        data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + (rnd() - 0.5) * amount));
        data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + (rnd() - 0.5) * amount));
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // --- 1. Realistic Flemish / Running Bond Brick ---
  function generateBrickTextures() {
    const W = 1024;
    const H = 512;
    const diffCanvas = createCanvas(W, H);
    const normCanvas = createCanvas(W, H);
    const roughCanvas = createCanvas(W, H);

    const dCtx = diffCanvas.getContext('2d');
    const nCtx = normCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');

    // Fill with mortar background
    dCtx.fillStyle = '#CFC8BD'; // Warm light mortar
    dCtx.fillRect(0, 0, W, H);

    nCtx.fillStyle = '#8080FF'; // Neutral normal (facing Z)
    nCtx.fillRect(0, 0, W, H);

    rCtx.fillStyle = '#E8E8E8'; // Mortar is very rough (high roughness)
    rCtx.fillRect(0, 0, W, H);

    const rows = 16;
    const brickH = H / rows;
    const brickW = 128;
    const mortar = 6;

    // Palette of rich clay, terracotta, and burnt brick tones
    const brickPalette = [
      [168, 64, 46],  // Rich terracotta
      [152, 54, 38],  // Warm red-brown
      [182, 78, 56],  // Sun-bleached brick
      [138, 48, 34],  // Dark burnt brick
      [160, 68, 50],  // Standard red
      [126, 42, 30]   // Deep rust
    ];

    for (let r = 0; r < rows; r++) {
      const y = r * brickH;
      const xOffset = (r % 2) * (brickW / 2);
      const cols = Math.ceil(W / brickW) + 2;

      for (let c = -1; c < cols; c++) {
        const x = c * brickW + xOffset;
        const colorIdx = Math.floor(rnd() * brickPalette.length);
        const base = brickPalette[colorIdx];
        const toneVar = 0.9 + rnd() * 0.2;

        const cr = Math.round(Math.min(255, base[0] * toneVar));
        const cg = Math.round(Math.min(255, base[1] * toneVar));
        const cb = Math.round(Math.min(255, base[2] * toneVar));

        // Brick body
        dCtx.fillStyle = `rgb(${cr},${cg},${cb})`;
        dCtx.fillRect(x + mortar / 2, y + mortar / 2, brickW - mortar, brickH - mortar);

        // Brick normal (raised bevel effect)
        nCtx.fillStyle = '#9090FF';
        nCtx.fillRect(x + mortar / 2, y + mortar / 2, brickW - mortar, brickH - mortar);

        // Brick roughness (semi-matte clay)
        const roughVal = Math.round(180 + rnd() * 40);
        rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
        rCtx.fillRect(x + mortar / 2, y + mortar / 2, brickW - mortar, brickH - mortar);
      }
    }

    addNoise(dCtx, W, H, 24, true);
    addNoise(rCtx, W, H, 30, true);

    return {
      diffuse: canvasToTexture(diffCanvas, true, 4, 3),
      roughness: canvasToTexture(roughCanvas, false, 4, 3)
    };
  }

  // --- 2. Cut Portland / Limestone ---
  function generateStoneTextures() {
    const S = 512;
    const diffCanvas = createCanvas(S, S);
    const roughCanvas = createCanvas(S, S);

    const dCtx = diffCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');

    // Base warm limestone
    dCtx.fillStyle = '#E8E2D5';
    dCtx.fillRect(0, 0, S, S);

    // Stone flecks and fossil grain
    for (let i = 0; i < 200; i++) {
      const px = rnd() * S;
      const py = rnd() * S;
      const radius = 2 + rnd() * 12;
      const alpha = 0.04 + rnd() * 0.08;
      dCtx.fillStyle = rnd() > 0.5 ? `rgba(180, 170, 150, ${alpha})` : `rgba(245, 240, 230, ${alpha})`;
      dCtx.beginPath();
      dCtx.arc(px, py, radius, 0, Math.PI * 2);
      dCtx.fill();
    }

    addNoise(dCtx, S, S, 18, true);

    // Stone roughness (smooth matte stone)
    rCtx.fillStyle = '#B0B0B0';
    rCtx.fillRect(0, 0, S, S);
    addNoise(rCtx, S, S, 24, true);

    return {
      diffuse: canvasToTexture(diffCanvas, true, 3, 3),
      roughness: canvasToTexture(roughCanvas, false, 3, 3)
    };
  }

  // --- 3. Board-Formed Architectural Concrete ---
  function generateConcreteTextures() {
    const W = 512;
    const H = 512;
    const diffCanvas = createCanvas(W, H);
    const roughCanvas = createCanvas(W, H);

    const dCtx = diffCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');

    dCtx.fillStyle = '#C5CCD4'; // Clean modern structural grey
    dCtx.fillRect(0, 0, W, H);

    // Subtle horizontal timber board formwork seams
    const boardH = 64;
    for (let y = 0; y < H; y += boardH) {
      dCtx.fillStyle = 'rgba(70, 80, 95, 0.12)';
      dCtx.fillRect(0, y, W, 2);
      dCtx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      dCtx.fillRect(0, y + 2, W, 1);

      // Formwork tie bolt impressions
      for (let x = 64; x < W; x += 128) {
        dCtx.fillStyle = 'rgba(60, 70, 85, 0.25)';
        dCtx.beginPath();
        dCtx.arc(x, y + boardH / 2, 4, 0, Math.PI * 2);
        dCtx.fill();
        dCtx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        dCtx.beginPath();
        dCtx.arc(x - 1, y + boardH / 2 - 1, 2, 0, Math.PI * 2);
        dCtx.fill();
      }
    }

    addNoise(dCtx, W, H, 22, true);

    rCtx.fillStyle = '#A8A8A8';
    rCtx.fillRect(0, 0, W, H);
    addNoise(rCtx, W, H, 28, true);

    return {
      diffuse: canvasToTexture(diffCanvas, true, 2, 2),
      roughness: canvasToTexture(roughCanvas, false, 2, 2)
    };
  }

  // --- 4. Galvanized Sheet Metal (HVAC Ducts) ---
  function generateGalvanizedTextures() {
    const S = 512;
    const diffCanvas = createCanvas(S, S);
    const roughCanvas = createCanvas(S, S);

    const dCtx = diffCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');

    // Zinc silvery metallic base
    dCtx.fillStyle = '#D6DEE5';
    dCtx.fillRect(0, 0, S, S);

    // Zinc crystallization spangle flakes
    for (let i = 0; i < 400; i++) {
      const px = rnd() * S;
      const py = rnd() * S;
      const w = 8 + rnd() * 24;
      const h = 8 + rnd() * 24;
      const gray = Math.round(180 + rnd() * 60);
      dCtx.fillStyle = `rgba(${gray}, ${gray + 4}, ${gray + 8}, 0.22)`;
      dCtx.beginPath();
      dCtx.moveTo(px, py);
      dCtx.lineTo(px + w, py + (rnd() - 0.5) * 10);
      dCtx.lineTo(px + w * 0.7, py + h);
      dCtx.lineTo(px - (rnd() - 0.5) * 10, py + h * 0.8);
      dCtx.closePath();
      dCtx.fill();
    }

    // Transverse duct reinforcement creases
    for (let y = 0; y < S; y += 128) {
      dCtx.fillStyle = 'rgba(80, 95, 110, 0.35)';
      dCtx.fillRect(0, y, S, 3);
      dCtx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      dCtx.fillRect(0, y + 3, S, 2);
    }

    addNoise(dCtx, S, S, 16, true);

    // Low to medium roughness for metallic shine
    rCtx.fillStyle = '#555555';
    rCtx.fillRect(0, 0, S, S);
    addNoise(rCtx, S, S, 30, true);

    return {
      diffuse: canvasToTexture(diffCanvas, true, 2, 2),
      roughness: canvasToTexture(roughCanvas, false, 2, 2)
    };
  }

  // --- 5. Teak / Hardwood Terrace Decking ---
  function generateTimberDeckTextures() {
    const W = 512;
    const H = 512;
    const diffCanvas = createCanvas(W, H);
    const dCtx = diffCanvas.getContext('2d');

    // Teak planks
    const plankH = 32;
    const planks = H / plankH;

    for (let p = 0; p < planks; p++) {
      const y = p * plankH;
      const woodTones = ['#B67A4E', '#C5895B', '#A86C42', '#BD8354', '#9D6238'];
      const baseTone = woodTones[Math.floor(rnd() * woodTones.length)];

      dCtx.fillStyle = baseTone;
      dCtx.fillRect(0, y, W, plankH - 3);

      // Plank gap shadow
      dCtx.fillStyle = '#3E2413';
      dCtx.fillRect(0, y + plankH - 3, W, 3);

      // Longitudinal wood grain lines
      dCtx.strokeStyle = 'rgba(70, 35, 15, 0.14)';
      dCtx.lineWidth = 1;
      for (let l = 0; l < 4; l++) {
        const gy = y + 4 + rnd() * (plankH - 10);
        dCtx.beginPath();
        dCtx.moveTo(0, gy);
        dCtx.bezierCurveTo(W * 0.3, gy + (rnd() - 0.5) * 4, W * 0.7, gy + (rnd() - 0.5) * 4, W, gy);
        dCtx.stroke();
      }
    }

    addNoise(dCtx, W, H, 16, true);
    return {
      diffuse: canvasToTexture(diffCanvas, true, 2, 2)
    };
  }

  // --- 6. Urban Granite Plaza Paving ---
  function generatePavementTextures() {
    const S = 512;
    const diffCanvas = createCanvas(S, S);
    const dCtx = diffCanvas.getContext('2d');

    dCtx.fillStyle = '#C2C8CF';
    dCtx.fillRect(0, 0, S, S);

    // Large format stone pavers with joint lines
    const paverSize = 64;
    for (let x = 0; x < S; x += paverSize) {
      dCtx.fillStyle = 'rgba(80, 90, 105, 0.35)';
      dCtx.fillRect(x, 0, 2, S);
    }
    for (let y = 0; y < S; y += paverSize) {
      dCtx.fillStyle = 'rgba(80, 90, 105, 0.35)';
      dCtx.fillRect(0, y, S, 2);
    }

    addNoise(dCtx, S, S, 20, true);
    return {
      diffuse: canvasToTexture(diffCanvas, true, 4, 4)
    };
  }

  // --- 7. Lawn Grass ---
  function generateGrassTextures() {
    const S = 512;
    const diffCanvas = createCanvas(S, S);
    const dCtx = diffCanvas.getContext('2d');

    dCtx.fillStyle = '#42884E'; // Rich healthy lawn green
    dCtx.fillRect(0, 0, S, S);

    // Organic variations
    for (let i = 0; i < 300; i++) {
      const px = rnd() * S;
      const py = rnd() * S;
      const r = 4 + rnd() * 16;
      dCtx.fillStyle = rnd() > 0.5 ? 'rgba(85, 165, 95, 0.22)' : 'rgba(45, 95, 52, 0.22)';
      dCtx.beginPath();
      dCtx.arc(px, py, r, 0, Math.PI * 2);
      dCtx.fill();
    }

    addNoise(dCtx, S, S, 26, false);
    return {
      diffuse: canvasToTexture(diffCanvas, true, 8, 8)
    };
  }

  return {
    brick: generateBrickTextures(),
    stone: generateStoneTextures(),
    concrete: generateConcreteTextures(),
    galvanized: generateGalvanizedTextures(),
    timber: generateTimberDeckTextures(),
    pavement: generatePavementTextures(),
    grass: generateGrassTextures()
  };
}
