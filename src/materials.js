// written by pi sub-agent (openrouter/google/gemini-4-neon, xhigh) in session with Bobby, 30.11.26. not Bobby's code.
// High-realism procedural PBR material library & architectural museum PMREM environment map.

import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Deterministic seeded PRNG (mulberry32) & fast seamless periodic value noise
// ---------------------------------------------------------------------------
function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePeriodicGrid(periodX, periodY, seed) {
  const rng = makeRng(seed);
  const grid = new Float32Array(periodX * periodY);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = rng();
  }
  return { grid, px: periodX, py: periodY };
}

function samplePeriodic(layer, u, v) {
  const { grid, px, py } = layer;
  const fx = ((u % 1) + 1) % 1 * px;
  const fy = ((v % 1) + 1) % 1 * py;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = (x0 + 1) % px;
  const y1 = (y0 + 1) % py;
  const tx = fx - x0;
  const ty = fy - y0;
  // Quintic smoothstep eliminates grid-axis interpolation creases
  const sx = tx * tx * tx * (tx * (tx * 6 - 15) + 10);
  const sy = ty * ty * ty * (ty * (ty * 6 - 15) + 10);

  const v00 = grid[y0 * px + x0];
  const v10 = grid[y0 * px + x1];
  const v01 = grid[y1 * px + x0];
  const v11 = grid[y1 * px + x1];

  const nx0 = v00 + (v10 - v00) * sx;
  const nx1 = v01 + (v11 - v01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function makeCanvas(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = false, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Procedural Architectural Material Map Generators (512x512, seamless, seeded)
// ---------------------------------------------------------------------------

/** Poured dark architectural concrete: subtle trowel clouding + mineral aggregate + micro-pores */
function createConcreteMaps() {
  const size = 512;
  const albCanvas = makeCanvas(size);
  const roughCanvas = makeCanvas(size);
  const bumpCanvas = makeCanvas(size);

  const albCtx = albCanvas.getContext('2d');
  const roughCtx = roughCanvas.getContext('2d');
  const bumpCtx = bumpCanvas.getContext('2d');

  const albImg = albCtx.createImageData(size, size);
  const roughImg = roughCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);

  const g1 = makePeriodicGrid(4, 4, 1011);
  const g2 = makePeriodicGrid(10, 10, 1021);
  const g3 = makePeriodicGrid(24, 24, 1031);
  const g4 = makePeriodicGrid(64, 64, 1041);
  const g5 = makePeriodicGrid(128, 128, 1051);
  const gPore = makePeriodicGrid(96, 96, 1061);
  const rng = makeRng(1099);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const macro = samplePeriodic(g1, u, v);
      const trowel = samplePeriodic(g2, u + macro * 0.08, v - macro * 0.06);
      const med = samplePeriodic(g3, u, v);
      const fine = samplePeriodic(g4, u, v);
      const micro = samplePeriodic(g5, u, v);
      const poreRaw = samplePeriodic(gPore, u, v);

      // Subtle mineral aggregate & tiny concrete air-void dimples
      const pore = poreRaw < 0.085 ? (0.085 - poreRaw) / 0.085 : 0.0;
      const speck = (rng() - 0.5) * 0.045;

      // Dark slate-charcoal poured concrete value (restrained gallery floor)
      const fbm = macro * 0.34 + trowel * 0.28 + med * 0.18 + fine * 0.12 + micro * 0.08;
      const baseLum = (22 + fbm * 17 - pore * 8 + speck * 18);
      const r = Math.max(10, Math.min(54, Math.round(baseLum * 0.98)));
      const g = Math.max(11, Math.min(56, Math.round(baseLum * 1.01)));
      const b = Math.max(13, Math.min(62, Math.round(baseLum * 1.09)));

      albImg.data[idx]     = r;
      albImg.data[idx + 1] = g;
      albImg.data[idx + 2] = b;
      albImg.data[idx + 3] = 255;

      // Roughness: soft burnished trowel variation (0.56..0.82) catching realistic vitrine floor spill
      const roughVal = 0.57 + (1.0 - trowel) * 0.14 + fine * 0.07 + pore * 0.12;
      const roughByte = Math.max(132, Math.min(228, Math.round(roughVal * 255)));
      roughImg.data[idx]     = roughByte;
      roughImg.data[idx + 1] = roughByte;
      roughImg.data[idx + 2] = roughByte;
      roughImg.data[idx + 3] = 255;

      // Bump: smooth troweled relief + fine sand grain + tiny pores
      const bumpVal = 0.52 + (med - 0.5) * 0.18 + (fine - 0.5) * 0.28 + (micro - 0.5) * 0.22 - pore * 0.42;
      const bumpByte = Math.max(0, Math.min(255, Math.round(bumpVal * 255)));
      bumpImg.data[idx]     = bumpByte;
      bumpImg.data[idx + 1] = bumpByte;
      bumpImg.data[idx + 2] = bumpByte;
      bumpImg.data[idx + 3] = 255;
    }
  }

  albCtx.putImageData(albImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  return {
    map: finalizeTexture(albCanvas, { repeatX: 8, repeatY: 8, srgb: true }),
    roughnessMap: finalizeTexture(roughCanvas, { repeatX: 8, repeatY: 8, srgb: false }),
    bumpMap: finalizeTexture(bumpCanvas, { repeatX: 8, repeatY: 8, srgb: false }),
  };
}

/** Directional brushed blackened RHS steel: anisotropic grain + subtle mill-scale clouding */
function createBrushedSteelMaps() {
  const size = 512;
  const roughCanvas = makeCanvas(size);
  const bumpCanvas = makeCanvas(size);

  const roughCtx = roughCanvas.getContext('2d');
  const bumpCtx = bumpCanvas.getContext('2d');

  const roughImg = roughCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);

  // Highly anisotropic periodic layers (longitudinal brush passes along U)
  const brushCoarse = makePeriodicGrid(4, 96, 2011);
  const brushFine = makePeriodicGrid(8, 224, 2021);
  const oilCloud = makePeriodicGrid(6, 6, 2031);
  const microGrain = makePeriodicGrid(48, 48, 2041);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const s1 = samplePeriodic(brushCoarse, u, v);
      const s2 = samplePeriodic(brushFine, u, v);
      const cloud = samplePeriodic(oilCloud, u, v);
      const micro = samplePeriodic(microGrain, u, v);

      const streak = s1 * 0.56 + s2 * 0.34 + micro * 0.10;

      // Multiplied by material.roughness (0.36): range 0.78..1.0 -> effective roughness 0.28..0.36
      const roughMul = 0.78 + streak * 0.14 + cloud * 0.08;
      const rByte = Math.max(194, Math.min(255, Math.round(roughMul * 255)));
      roughImg.data[idx]     = rByte;
      roughImg.data[idx + 1] = rByte;
      roughImg.data[idx + 2] = rByte;
      roughImg.data[idx + 3] = 255;

      const bumpVal = 0.50 + (s1 - 0.5) * 0.42 + (s2 - 0.5) * 0.34 + (micro - 0.5) * 0.12;
      const bByte = Math.max(0, Math.min(255, Math.round(bumpVal * 255)));
      bumpImg.data[idx]     = bByte;
      bumpImg.data[idx + 1] = bByte;
      bumpImg.data[idx + 2] = bByte;
      bumpImg.data[idx + 3] = 255;
    }
  }

  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  return {
    roughnessMap: finalizeTexture(roughCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
    bumpMap: finalizeTexture(bumpCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
  };
}

/** Fine bead-blasted matte dark anodized aluminum */
function createBeadBlastedMaps() {
  const size = 512;
  const roughCanvas = makeCanvas(size);
  const bumpCanvas = makeCanvas(size);

  const roughCtx = roughCanvas.getContext('2d');
  const bumpCtx = bumpCanvas.getContext('2d');

  const roughImg = roughCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);

  const gSoft = makePeriodicGrid(8, 8, 3011);
  const gBead = makePeriodicGrid(96, 96, 3021);
  const gFine = makePeriodicGrid(192, 192, 3031);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const soft = samplePeriodic(gSoft, u, v);
      const bead = samplePeriodic(gBead, u, v);
      const fine = samplePeriodic(gFine, u, v);

      const roughMul = 0.87 + soft * 0.06 + (bead * 0.5 + fine * 0.5) * 0.07;
      const rByte = Math.max(215, Math.min(255, Math.round(roughMul * 255)));
      roughImg.data[idx]     = rByte;
      roughImg.data[idx + 1] = rByte;
      roughImg.data[idx + 2] = rByte;
      roughImg.data[idx + 3] = 255;

      const bumpVal = 0.5 + (bead - 0.5) * 0.36 + (fine - 0.5) * 0.30;
      const bByte = Math.max(0, Math.min(255, Math.round(bumpVal * 255)));
      bumpImg.data[idx]     = bByte;
      bumpImg.data[idx + 1] = bByte;
      bumpImg.data[idx + 2] = bByte;
      bumpImg.data[idx + 3] = 255;
    }
  }

  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  return {
    roughnessMap: finalizeTexture(roughCanvas, { repeatX: 3, repeatY: 3, srgb: false }),
    bumpMap: finalizeTexture(bumpCanvas, { repeatX: 3, repeatY: 3, srgb: false }),
  };
}

/** Machined satin blackened-brass: fine lathe-turned micro-lines + soft patina modulation */
function createSatinBrassMaps() {
  const size = 512;
  const roughCanvas = makeCanvas(size);
  const bumpCanvas = makeCanvas(size);

  const roughCtx = roughCanvas.getContext('2d');
  const bumpCtx = bumpCanvas.getContext('2d');

  const roughImg = roughCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);

  const lathe1 = makePeriodicGrid(3, 144, 4011);
  const lathe2 = makePeriodicGrid(6, 256, 4021);
  const patina = makePeriodicGrid(8, 8, 4031);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const l1 = samplePeriodic(lathe1, u, v);
      const l2 = samplePeriodic(lathe2, u, v);
      const pat = samplePeriodic(patina, u, v);

      const roughMul = 0.83 + l1 * 0.09 + l2 * 0.05 + pat * 0.05;
      const rByte = Math.max(206, Math.min(255, Math.round(roughMul * 255)));
      roughImg.data[idx]     = rByte;
      roughImg.data[idx + 1] = rByte;
      roughImg.data[idx + 2] = rByte;
      roughImg.data[idx + 3] = 255;

      const bumpVal = 0.5 + (l1 - 0.5) * 0.34 + (l2 - 0.5) * 0.24;
      const bByte = Math.max(0, Math.min(255, Math.round(bumpVal * 255)));
      bumpImg.data[idx]     = bByte;
      bumpImg.data[idx + 1] = bByte;
      bumpImg.data[idx + 2] = bByte;
      bumpImg.data[idx + 3] = 255;
    }
  }

  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  return {
    roughnessMap: finalizeTexture(roughCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
    bumpMap: finalizeTexture(bumpCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
  };
}

/** CNC-milled dark matte basalt / pigmented Jesmonite / Richlite urban block texture */
function createBasaltMaps() {
  const size = 512;
  const albCanvas = makeCanvas(size);
  const roughCanvas = makeCanvas(size);
  const bumpCanvas = makeCanvas(size);

  const albCtx = albCanvas.getContext('2d');
  const roughCtx = roughCanvas.getContext('2d');
  const bumpCtx = bumpCanvas.getContext('2d');

  const albImg = albCtx.createImageData(size, size);
  const roughImg = roughCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);

  const gMacro = makePeriodicGrid(8, 8, 5011);
  const gMineral = makePeriodicGrid(48, 48, 5021);
  const gFine = makePeriodicGrid(128, 128, 5031);
  const gSpark = makePeriodicGrid(160, 160, 5041);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const macro = samplePeriodic(gMacro, u, v);
      const minl = samplePeriodic(gMineral, u, v);
      const fine = samplePeriodic(gFine, u, v);
      const spark = samplePeriodic(gSpark, u, v);

      // High-value neutral-warm tint mask so multiplying with material.color (0x1c1d20)
      // preserves exact architectural charcoal value while adding fine basalt mineral depth
      const fleck = spark > 0.87 ? 14 : (spark < 0.08 ? -14 : 0);
      const val = 232 + (macro - 0.5) * 18 + (minl - 0.5) * 14 + (fine - 0.5) * 10 + fleck;
      const cByte = Math.max(198, Math.min(255, Math.round(val)));

      albImg.data[idx]     = cByte;
      albImg.data[idx + 1] = cByte;
      albImg.data[idx + 2] = Math.min(255, Math.round(cByte * 1.01));
      albImg.data[idx + 3] = 255;

      // Matte mineral stone roughness (multiplied by 0.86)
      const roughMul = 0.89 + (1.0 - minl) * 0.07 + fine * 0.04;
      const rByte = Math.max(222, Math.min(255, Math.round(roughMul * 255)));
      roughImg.data[idx]     = rByte;
      roughImg.data[idx + 1] = rByte;
      roughImg.data[idx + 2] = rByte;
      roughImg.data[idx + 3] = 255;

      const bumpVal = 0.50 + (minl - 0.5) * 0.34 + (fine - 0.5) * 0.38 + (spark - 0.5) * 0.16;
      const bByte = Math.max(0, Math.min(255, Math.round(bumpVal * 255)));
      bumpImg.data[idx]     = bByte;
      bumpImg.data[idx + 1] = bByte;
      bumpImg.data[idx + 2] = bByte;
      bumpImg.data[idx + 3] = 255;
    }
  }

  albCtx.putImageData(albImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  return {
    map: finalizeTexture(albCanvas, { repeatX: 2, repeatY: 2, srgb: true }),
    roughnessMap: finalizeTexture(roughCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
    bumpMap: finalizeTexture(bumpCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
  };
}

/** Matte dark-emerald industrial driver PCB solder-mask & subtle buried copper traces */
function createPcbMaps() {
  const size = 512;
  const albCanvas = makeCanvas(size);
  const bumpCanvas = makeCanvas(size);

  const albCtx = albCanvas.getContext('2d');
  const bumpCtx = bumpCanvas.getContext('2d');

  // Neutral white-tinted base multiplied with pcbMat color (0x10221c)
  albCtx.fillStyle = '#dfe5e2';
  albCtx.fillRect(0, 0, size, size);

  bumpCtx.fillStyle = '#7c7c7c';
  bumpCtx.fillRect(0, 0, size, size);

  // Subtle buried parallel copper bus traces & via pads (deterministic, non-moiré)
  const rng = makeRng(6011);
  albCtx.lineCap = 'round';
  bumpCtx.lineCap = 'round';

  for (let i = 0; i < 28; i++) {
    const y0 = Math.floor(rng() * 32) * 16 + 8;
    const x0 = Math.floor(rng() * 16) * 32;
    const len = (3 + Math.floor(rng() * 7)) * 32;
    const diag = rng() > 0.5 ? 16 : -16;

    albCtx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    albCtx.lineWidth = 3;
    albCtx.beginPath();
    albCtx.moveTo(x0, y0);
    albCtx.lineTo(x0 + len * 0.45, y0);
    albCtx.lineTo(x0 + len * 0.45 + 16, y0 + diag);
    albCtx.lineTo(x0 + len, y0 + diag);
    albCtx.stroke();

    bumpCtx.strokeStyle = 'rgba(210, 210, 210, 0.35)';
    bumpCtx.lineWidth = 3;
    bumpCtx.beginPath();
    bumpCtx.moveTo(x0, y0);
    bumpCtx.lineTo(x0 + len * 0.45, y0);
    bumpCtx.lineTo(x0 + len * 0.45 + 16, y0 + diag);
    bumpCtx.lineTo(x0 + len, y0 + diag);
    bumpCtx.stroke();

    // Micro via ring
    albCtx.fillStyle = 'rgba(248, 224, 178, 0.38)';
    albCtx.beginPath();
    albCtx.arc(x0 + len, y0 + diag, 3.2, 0, Math.PI * 2);
    albCtx.fill();
  }

  return {
    map: finalizeTexture(albCanvas, { repeatX: 2, repeatY: 2, srgb: true }),
    bumpMap: finalizeTexture(bumpCanvas, { repeatX: 2, repeatY: 2, srgb: false }),
  };
}

/** Fine parallel enameled-copper stepper winding texture */
function createCopperWindingBump() {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const gVar = makePeriodicGrid(8, 32, 7011);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    // 48 smooth cylindrical wire turns per tile (cleanly antialiased, zero moiré)
    const wire = Math.sin(v * Math.PI * 2 * 48) * 0.5 + 0.5;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;
      const jitter = samplePeriodic(gVar, u, v);
      const val = Math.max(0, Math.min(255, Math.round((0.25 + wire * 0.62 + (jitter - 0.5) * 0.14) * 255)));
      img.data[idx]     = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2, srgb: false });
}

/** Subtle matte extruded neoprene rubber jacket micro-grain */
function createRubberBump() {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const g1 = makePeriodicGrid(16, 16, 8011);
  const g2 = makePeriodicGrid(72, 72, 8021);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;
      const n = samplePeriodic(g1, u, v) * 0.5 + samplePeriodic(g2, u, v) * 0.5;
      const val = Math.max(0, Math.min(255, Math.round((0.35 + n * 0.30) * 255)));
      img.data[idx]     = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, { repeatX: 4, repeatY: 4, srgb: false });
}

// ---------------------------------------------------------------------------
// Architectural Gallery PMREM Environment Map
// ---------------------------------------------------------------------------

function makeSoftboxGradientTexture(innerRgba, outerRgba, radial = false) {
  const canvas = makeCanvas(256);
  const ctx = canvas.getContext('2d');
  let grad;
  if (radial) {
    grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  } else {
    grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, outerRgba);
    grad.addColorStop(0.18, innerRgba);
    grad.addColorStop(0.82, innerRgba);
    grad.addColorStop(1.0, outerRgba);
  }
  if (radial) {
    grad.addColorStop(0.0, innerRgba);
    grad.addColorStop(0.55, innerRgba);
    grad.addColorStop(1.0, outerRgba);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeWallGradientTexture() {
  const canvas = makeCanvas(256);
  const ctx = canvas.getContext('2d');
  // Cool muted slate gallery wall gradient: dark concrete dado -> slate mid -> soft cove top
  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0.00, '#0a0b0e');
  grad.addColorStop(0.28, '#14171d');
  grad.addColorStop(0.68, '#1d222c');
  grad.addColorStop(0.92, '#272e3a');
  grad.addColorStop(1.00, '#161920');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a rich, dark architectural museum/gallery virtual room scene and
 * compiles it via THREE.PMREMGenerator into a crisp HDR-calibrated envMap texture.
 * Disposes PMREMGenerator and all temporary meshes, geometries, materials, and textures cleanly.
 */
export function createGalleryEnvMap(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x090b0e);

  const disposables = {
    geometries: [],
    materials: [],
    textures: [],
  };

  const trackGeo = (g) => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = (m) => {
    disposables.materials.push(m);
    return m;
  };
  const trackTex = (t) => {
    disposables.textures.push(t);
    return t;
  };

  // Room enclosure centered around PMREM origin (0, 0, 0) ~ tabletop sampling height
  const roomW = 11.0;
  const roomD = 9.0;
  const yFloor = -1.25;
  const yCeil = 3.55;
  const wallH = yCeil - yFloor;
  const wallMidY = (yFloor + yCeil) * 0.5;

  const wallTex = trackTex(makeWallGradientTexture());
  const wallMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: wallTex,
      color: new THREE.Color(0.85, 0.88, 0.94),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );

  // Four cool muted slate museum walls
  const wallLongGeo = trackGeo(new THREE.PlaneGeometry(roomW, wallH));
  const wallShortGeo = trackGeo(new THREE.PlaneGeometry(roomD, wallH));

  const wallBack = new THREE.Mesh(wallLongGeo, wallMat);
  wallBack.position.set(0, wallMidY, -roomD * 0.5);
  envScene.add(wallBack);

  const wallFront = new THREE.Mesh(wallLongGeo, wallMat);
  wallFront.position.set(0, wallMidY, roomD * 0.5);
  wallFront.rotation.y = Math.PI;
  envScene.add(wallFront);

  const wallLeft = new THREE.Mesh(wallShortGeo, wallMat);
  wallLeft.position.set(-roomW * 0.5, wallMidY, 0);
  wallLeft.rotation.y = Math.PI * 0.5;
  envScene.add(wallLeft);

  const wallRight = new THREE.Mesh(wallShortGeo, wallMat);
  wallRight.position.set(roomW * 0.5, wallMidY, 0);
  wallRight.rotation.y = -Math.PI * 0.5;
  envScene.add(wallRight);

  // Dark concrete floor & matte architectural ceiling
  const horizGeo = trackGeo(new THREE.PlaneGeometry(roomW, roomD));
  const floorEnvMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.06, 0.065, 0.075),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const floorPlane = new THREE.Mesh(horizGeo, floorEnvMat);
  floorPlane.rotation.x = -Math.PI * 0.5;
  floorPlane.position.y = yFloor;
  envScene.add(floorPlane);

  const ceilEnvMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.07, 0.078, 0.092),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const ceilPlane = new THREE.Mesh(horizGeo, ceilEnvMat);
  ceilPlane.rotation.x = Math.PI * 0.5;
  ceilPlane.position.y = yCeil;
  envScene.add(ceilPlane);

  // Overhead soft matte architectural linear light-strip diffusers (HDR > 1.0 for crisp glass/brass highlights)
  const diffuserTex = trackTex(makeSoftboxGradientTexture('rgba(255,250,242,1)', 'rgba(255,248,236,0)', false));
  const mainStripGeo = trackGeo(new THREE.PlaneGeometry(6.4, 0.42));
  const mainStripMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: diffuserTex,
      color: new THREE.Color(2.65, 2.48, 2.22),
      transparent: true,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );

  for (const zOff of [-1.65, 1.65]) {
    const strip = new THREE.Mesh(mainStripGeo, mainStripMat);
    strip.rotation.x = Math.PI * 0.5;
    strip.position.set(0, yCeil - 0.06, zOff);
    envScene.add(strip);
  }

  // Subtle central overhead skylight diffuser bar right above gantry axis
  const centerStripGeo = trackGeo(new THREE.PlaneGeometry(4.2, 0.24));
  const centerStripMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: diffuserTex,
      color: new THREE.Color(1.45, 1.48, 1.56),
      transparent: true,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const centerStrip = new THREE.Mesh(centerStripGeo, centerStripMat);
  centerStrip.rotation.x = Math.PI * 0.5;
  centerStrip.position.set(0, yCeil - 0.08, 0);
  envScene.add(centerStrip);

  // Asymmetric cool architectural gallery clerestory wash on west upper wall
  const clerestoryGeo = trackGeo(new THREE.PlaneGeometry(5.2, 0.78));
  const clerestoryMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: diffuserTex,
      color: new THREE.Color(0.92, 1.08, 1.32),
      transparent: true,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const clerestory = new THREE.Mesh(clerestoryGeo, clerestoryMat);
  clerestory.position.set(-roomW * 0.5 + 0.08, 2.35, -0.35);
  clerestory.rotation.y = Math.PI * 0.5;
  envScene.add(clerestory);

  // Restrained warm gallery track-wash accent on east wall for warm/cool metallic bevel contrast
  const warmAccentTex = trackTex(makeSoftboxGradientTexture('rgba(255,228,190,1)', 'rgba(255,220,175,0)', true));
  const warmAccentGeo = trackGeo(new THREE.PlaneGeometry(3.2, 1.9));
  const warmAccentMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: warmAccentTex,
      color: new THREE.Color(0.82, 0.66, 0.48),
      transparent: true,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const warmAccent = new THREE.Mesh(warmAccentGeo, warmAccentMat);
  warmAccent.position.set(roomW * 0.5 - 0.08, 1.45, 0.4);
  warmAccent.rotation.y = -Math.PI * 0.5;
  envScene.add(warmAccent);

  // Subtle perimeter architectural cove-light hairline near ceiling
  const coveMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.42, 0.46, 0.54),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const coveLongGeo = trackGeo(new THREE.PlaneGeometry(roomW - 0.4, 0.10));
  for (const sz of [-1, 1]) {
    const cove = new THREE.Mesh(coveLongGeo, coveMat);
    cove.position.set(0, yCeil - 0.24, sz * (roomD * 0.5 - 0.06));
    if (sz > 0) cove.rotation.y = Math.PI;
    envScene.add(cove);
  }

  // Low warm subtle vitrine bounce plane below origin so brass collars & glass puck bevels
  // catch authentic warm reflected light from the illuminated thermal chamber
  const bounceGeo = trackGeo(new THREE.PlaneGeometry(2.6, 1.75));
  const bounceMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: warmAccentTex,
      color: new THREE.Color(0.95, 0.74, 0.48),
      transparent: true,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  const bouncePlane = new THREE.Mesh(bounceGeo, bounceMat);
  bouncePlane.rotation.x = -Math.PI * 0.5;
  bouncePlane.position.set(0, -0.42, 0);
  envScene.add(bouncePlane);

  // Compile virtual museum scene into PMREM cube-UV mipmap chain
  const pmrem = new THREE.PMREMGenerator(renderer);
  const renderTarget = pmrem.fromScene(envScene, 0.016, 0.1, 40);
  const envMap = renderTarget.texture;

  // Cleanly dispose generator and all temporary envScene resources (preserve renderTarget.texture)
  pmrem.dispose();
  for (const g of disposables.geometries) g.dispose();
  for (const m of disposables.materials) m.dispose();
  for (const t of disposables.textures) t.dispose();

  return envMap;
}

// ---------------------------------------------------------------------------
// Complete 13-Material Architectural PBR Suite
// ---------------------------------------------------------------------------

/**
 * Generates deterministic 512x512 procedural PBR maps and returns all 13 physical
 * installation materials calibrated to the museum gallery PMREM environment.
 */
export function createPbrMaterials(envMap) {
  const concreteMaps = createConcreteMaps();
  const steelMaps = createBrushedSteelMaps();
  const aluMaps = createBeadBlastedMaps();
  const brassMaps = createSatinBrassMaps();
  const basaltMaps = createBasaltMaps();
  const pcbMaps = createPcbMaps();
  const copperBump = createCopperWindingBump();
  const rubberBump = createRubberBump();

  // 1. Poured dark architectural concrete gallery floor
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: concreteMaps.map,
    roughnessMap: concreteMaps.roughnessMap,
    bumpMap: concreteMaps.bumpMap,
    bumpScale: 0.0042,
    roughness: 1.0, // roughnessMap encodes exact 0.57..0.82 physical roughness
    metalness: 0.06,
    envMap,
    envMapIntensity: 0.78,
  });

  // 2. Brushed blackened structural RHS steel
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x26292e,
    roughnessMap: steelMaps.roughnessMap,
    bumpMap: steelMaps.bumpMap,
    bumpScale: 0.0022,
    metalness: 0.78,
    roughness: 0.36,
    envMap,
    envMapIntensity: 1.18,
  });

  // 3. Bead-blasted matte dark anodized aluminum (recessed chassis & overhead gantry)
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0x23262c,
    roughnessMap: aluMaps.roughnessMap,
    bumpMap: aluMaps.bumpMap,
    bumpScale: 0.0014,
    metalness: 0.62,
    roughness: 0.44,
    envMap,
    envMapIntensity: 1.02,
  });

  // 4. Machined satin blackened-brass (lens bezels, actuator rod tips, precision collars)
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0x8b7352,
    roughnessMap: brassMaps.roughnessMap,
    bumpMap: brassMaps.bumpMap,
    bumpScale: 0.0012,
    metalness: 0.86,
    roughness: 0.28,
    envMap,
    envMapIntensity: 1.38,
  });

  // 5. CNC-milled dark matte basalt / pigmented Jesmonite / Richlite urban blocks
  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0x1c1d20,
    map: basaltMaps.map,
    roughnessMap: basaltMaps.roughnessMap,
    bumpMap: basaltMaps.bumpMap,
    bumpScale: 0.0032,
    roughness: 0.86,
    metalness: 0.04,
    envMap,
    envMapIntensity: 0.68,
  });

  // 6. 10mm low-iron Starphire sealed chamber side panes
  const glassPaneMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe9f2,
    roughness: 0.04,
    metalness: 0.02,
    reflectivity: 0.74,
    ior: 1.51,
    clearcoat: 0.92,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.075,
    depthWrite: false,
    side: THREE.DoubleSide,
    envMap,
    envMapIntensity: 1.48,
  });

  // 7. 18mm AR-coated optical acrylic / Starphire FTIR tabletop
  const glassTopMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4e6f4,
    roughness: 0.04,
    metalness: 0.02,
    reflectivity: 0.65,
    ior: 1.49,
    clearcoat: 0.85,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    envMap,
    envMapIntensity: 1.42,
  });

  // 8. Heavy optical borosilicate glass lens core (pucks)
  const puckGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6eff7,
    roughness: 0.04,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    ior: 1.52,
    reflectivity: 0.92,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    envMap,
    envMapIntensity: 1.6,
  });

  // 9. Shore-20A translucent platinum silicone FTIR contact pad
  const siliconePadMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8d2dc,
    roughness: 0.42,
    metalness: 0.0,
    clearcoat: 0.18,
    clearcoatRoughness: 0.48,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    envMap,
    envMapIntensity: 0.78,
  });

  // 10. Matte dark-emerald / black industrial TMC2209 driver PCB
  const pcbMat = new THREE.MeshStandardMaterial({
    color: 0x10221c,
    map: pcbMaps.map,
    bumpMap: pcbMaps.bumpMap,
    bumpScale: 0.001,
    roughness: 0.52,
    metalness: 0.25,
    envMap,
    envMapIntensity: 0.88,
  });

  // 11. Stepper motor enameled-copper winding accent
  const copperCoilMat = new THREE.MeshStandardMaterial({
    color: 0x9c5b34,
    bumpMap: copperBump,
    bumpScale: 0.0018,
    metalness: 0.85,
    roughness: 0.32,
    envMap,
    envMapIntensity: 1.28,
  });

  // 12. Matte neoprene umbilical / bus loom jacket
  const rubberCableMat = new THREE.MeshStandardMaterial({
    color: 0x121316,
    bumpMap: rubberBump,
    bumpScale: 0.001,
    roughness: 0.88,
    metalness: 0.05,
    envMap,
    envMapIntensity: 0.55,
  });

  // 13. Dark sculptural architectural gallery visitor silhouette
  const visitorMat = new THREE.MeshStandardMaterial({
    color: 0x17191f,
    roughness: 0.88,
    metalness: 0.04,
    transparent: true,
    opacity: 0.86,
    envMap,
    envMapIntensity: 0.75,
  });

  return {
    floorMat,
    steelMat,
    aluminumMat,
    brassMat,
    basaltMat,
    glassPaneMat,
    glassTopMat,
    puckGlassMat,
    siliconePadMat,
    pcbMat,
    copperCoilMat,
    rubberCableMat,
    visitorMat,
  };
}
