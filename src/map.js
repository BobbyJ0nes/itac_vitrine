// written by pi (openrouter/google/gemini-4-neon) in session with Bobby, 30.11.26. not Bobby's code.
// map-derived CNC architectural urban relief + 7x5 mechanical actuator guide-bore coordinates.

export const NX = 64;
export const NY = 42;
export const TABLE_W = 2.28;
export const TABLE_D = 1.48;
export const ACT_COLS = 7;
export const ACT_ROWS = 5;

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

export function uvToWorld(u, v) {
  return {
    x: (u - 0.5) * TABLE_W,
    z: (v - 0.5) * TABLE_D,
  };
}

export function worldToUv(x, z) {
  return {
    u: x / TABLE_W + 0.5,
    v: z / TABLE_D + 0.5,
  };
}

export const BASINS = [
  { id: 'west',    u: 0.25, v: 0.55, r: 0.115, depth: 0.95 },
  { id: 'central', u: 0.51, v: 0.49, r: 0.125, depth: 1.00 },
  { id: 'east',    u: 0.76, v: 0.43, r: 0.100, depth: 0.85 },
];

export const SADDLES = [
  { id: 'saddle-wc', u: 0.38, v: 0.52, r: 0.085, dirU: 0.96, dirV: -0.26 },
  { id: 'saddle-se', u: 0.63, v: 0.62, r: 0.090, dirU: 0.74, dirV:  0.67 },
  { id: 'saddle-ne', u: 0.57, v: 0.28, r: 0.085, dirU: 0.45, dirV: -0.89 },
];

export const OFF_NODES = [
  { u: 0.18, v: 0.22 },
  { u: 0.84, v: 0.78 },
  { u: 0.24, v: 0.78 },
];

export function buildMorphology() {
  const rng = makeRng(30112026);
  const blocks = [];
  const angle = 0.19;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  function distToCorridor(u, v) {
    let minD = 99;
    for (const b of BASINS) {
      const du = (u - b.u) * (TABLE_W / TABLE_D);
      const dv = v - b.v;
      const d = Math.hypot(du, dv) - b.r * 0.92;
      if (d < minD) minD = d;
    }
    const segments = [
      [0.25, 0.55, 0.51, 0.49, 0.042],
      [0.51, 0.49, 0.75, 0.80, 0.044],
      [0.51, 0.49, 0.64, 0.08, 0.040],
      [0.51, 0.49, 0.94, 0.36, 0.036],
      [0.25, 0.55, 0.07, 0.72, 0.032],
    ];
    for (const [u1, v1, u2, v2, width] of segments) {
      const aspect = TABLE_W / TABLE_D;
      const px = u * aspect, py = v;
      const ax = u1 * aspect, ay = v1;
      const bx = u2 * aspect, by = v2;
      const abx = bx - ax, aby = by - ay;
      const len2 = abx * abx + aby * aby;
      const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / len2));
      const cx = ax + t * abx, cy = ay + t * aby;
      const d = Math.hypot(px - cx, py - cy) - width;
      if (d < minD) minD = d;
    }
    return minD;
  }

  const cols = 15;
  const rows = 10;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const gx = ((c + 0.5) / cols - 0.5) * (TABLE_W * 0.92);
      const gz = ((r + 0.5) / rows - 0.5) * (TABLE_D * 0.88);
      const jx = (rng() - 0.5) * 0.045;
      const jz = (rng() - 0.5) * 0.038;
      const wx = (gx + jx) * cosA - (gz + jz) * sinA;
      const wz = (gx + jx) * sinA + (gz + jz) * cosA;
      const { u, v } = worldToUv(wx, wz);

      if (u < 0.075 || u > 0.925 || v < 0.095 || v > 0.905) continue;
      const corrD = distToCorridor(u, v);
      if (corrD < 0.014) continue;

      const edgeDist = Math.min(u, 1 - u, v, 1 - v);
      if (edgeDist < 0.14 && rng() < 0.42) continue;

      const nearCenter = Math.exp(-(((u - 0.5) * 1.9) ** 2 + ((v - 0.5) * 2.2) ** 2));
      const bw = 0.075 + rng() * 0.078;
      const bd = 0.068 + rng() * 0.065;
      const bh = 0.026 + nearCenter * 0.064 + rng() * 0.040;

      blocks.push({
        x: wx,
        z: wz,
        w: bw,
        d: bd,
        h: bh,
        rotY: angle + (rng() - 0.5) * 0.06,
      });

      if (corrD > 0.055 && rng() < 0.30) {
        const ox = (rng() - 0.5) * 0.06;
        const oz = (rng() - 0.5) * 0.06;
        blocks.push({
          x: wx + ox,
          z: wz + oz,
          w: bw * (0.45 + rng() * 0.35),
          d: bd * (0.45 + rng() * 0.35),
          h: bh * (0.65 + rng() * 0.52),
          rotY: angle,
        });
      }
    }
  }

  // 7x5 physical actuator pin positions (inset cleanly inside the plinth chassis)
  const actuatorNodes = [];
  for (let r = 0; r < ACT_ROWS; r++) {
    for (let c = 0; c < ACT_COLS; c++) {
      const u = 0.12 + (c / (ACT_COLS - 1)) * 0.76;
      const v = 0.14 + (r / (ACT_ROWS - 1)) * 0.72;
      const { x, z } = uvToWorld(u, v);
      actuatorNodes.push({
        index: r * ACT_COLS + c,
        col: c,
        row: r,
        busId: Math.floor((r * ACT_COLS + c) / 7) + 1, // 5 daisy-chained RS-485 driver boards (7 channels each)
        u,
        v,
        x,
        z,
      });
    }
  }

  const size = NX * NY;
  const solid = new Float32Array(size);
  const retention = new Float32Array(size);
  const conduct = new Float32Array(size);
  const inflection = new Float32Array(size);
  const edgeVent = new Float32Array(size);
  const baseVx = new Float32Array(size);
  const baseVy = new Float32Array(size);

  for (let j = 0; j < NY; j++) {
    const v = (j + 0.5) / NY;
    for (let i = 0; i < NX; i++) {
      const u = (i + 0.5) / NX;
      const { x, z } = uvToWorld(u, v);
      let s = 0;
      for (let k = 0; k < blocks.length; k++) {
        const b = blocks[k];
        const dx = x - b.x;
        const dz = z - b.z;
        const ca = Math.cos(-b.rotY);
        const sa = Math.sin(-b.rotY);
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const pad = 0.015;
        if (Math.abs(lx) < b.w * 0.5 + pad && Math.abs(lz) < b.d * 0.5 + pad) {
          const fx = Math.max(0, 1 - Math.max(0, Math.abs(lx) - b.w * 0.42) / (b.w * 0.1 + pad));
          const fz = Math.max(0, 1 - Math.max(0, Math.abs(lz) - b.d * 0.42) / (b.d * 0.1 + pad));
          const contrib = fx * fz * Math.min(1, b.h / 0.11);
          if (contrib > s) s = contrib;
        }
      }
      solid[j * NX + i] = s;
    }
  }

  for (let j = 0; j < NY; j++) {
    const v = (j + 0.5) / NY;
    for (let i = 0; i < NX; i++) {
      const u = (i + 0.5) / NX;
      const idx = j * NX + i;

      const edge = Math.min(u, 1 - u, v, 1 - v);
      const vent = Math.max(0, 1 - edge / 0.11);
      edgeVent[idx] = vent * vent;

      let basinPull = 0;
      let swirlX = 0;
      let swirlY = 0;
      for (let bIdx = 0; bIdx < BASINS.length; bIdx++) {
        const b = BASINS[bIdx];
        const du = (u - b.u) * (TABLE_W / TABLE_D);
        const dv = v - b.v;
        const d2 = du * du + dv * dv;
        const r2 = (b.r * 1.45) ** 2;
        const w = Math.exp(-d2 / r2);
        basinPull = Math.max(basinPull, w * b.depth);

        const spin = bIdx === 1 ? -1 : 1;
        const dist = Math.sqrt(d2) + 0.025;
        const tang = w * Math.min(1, dist / 0.08) * 0.65;
        swirlX += (-dv / dist) * tang * spin;
        swirlY += ( du / dist) * tang * spin;
      }

      const interior = 1 - edgeVent[idx];
      retention[idx] = Math.min(1, interior * (0.28 + 0.46 * basinPull + 0.34 * solid[idx]));

      let saddlePinch = 0;
      let infScore = 0;
      for (const s of SADDLES) {
        const du = (u - s.u) * (TABLE_W / TABLE_D);
        const dv = v - s.v;
        const g = Math.exp(-(du * du + dv * dv) / (s.r * s.r * 1.15));
        if (g > saddlePinch) saddlePinch = g;
        infScore = Math.max(infScore, g);
      }

      const rawCond = 0.72 * (1 - 0.78 * solid[idx]);
      conduct[idx] = Math.max(0.08, rawCond * (1 - 0.68 * saddlePinch));

      baseVx[idx] = swirlX + 0.14 * (1 - 0.6 * solid[idx]);
      baseVy[idx] = swirlY - 0.08 * (1 - 0.6 * solid[idx]);

      const alleyFactor = (1 - solid[idx]) * interior;
      inflection[idx] = Math.min(1, infScore * 0.92 + alleyFactor * basinPull * 0.16);
    }
  }

  return {
    blocks,
    actuatorNodes,
    solid,
    retention,
    conduct,
    inflection,
    edgeVent,
    baseVx,
    baseVy,
  };
}
