// written by pi (openrouter/google/gemini-4-neon) in session with Bobby, 30.11.26. not Bobby's code.
// coupled thermal PDE + real 35-node mechanical actuator solver (with physical slew-rate & current draw)
// + real FTIR optical detection telemetry + real projected surface routing corridors + haze aerosol drift.

import { NX, NY, TABLE_W, TABLE_D, ACT_COLS, ACT_ROWS, SADDLES, BASINS, OFF_NODES } from './map.js';

export const HAZE_COUNT = 2800;
export const ACT_COUNT = ACT_COLS * ACT_ROWS; // 35 physical stepper push-rods
export const ACT_MAX_STROKE_MM = 155;         // real mechanical travel (0..155 mm)
export const ACT_MAX_SLEW_MM_S = 88;          // realistic silent stepper lead-screw/winch speed

const FIDUCIAL_CODES = ['F01-A', 'F02-C', 'F03-E', 'F04-K', 'F05-M', 'F06-R'];

export class RealitySimulation {
  constructor(morphology) {
    this.morph = morphology;
    const N = NX * NY;

    this.mass = new Float32Array(N);
    this.T = new Float32Array(N);
    this.Tnext = new Float32Array(N);
    this.vx = new Float32Array(N);
    this.vy = new Float32Array(N);
    this.ingress = new Float32Array(N);
    this.flux = new Float32Array(N);
    this.conductEff = new Float32Array(N);

    // Physical-reality outputs streamed to shaders & telemetry:
    // membraneH: heightfield physically interpolated strictly from the 35 discrete stepper pin heights
    // corridorField: surface-projected caustic routing channels (honest physical replacement for mid-air filaments)
    this.membraneH = new Float32Array(N);
    this.corridorField = new Float32Array(N);

    // 35 real mechanical actuator states
    this.actuators = morphology.actuatorNodes.map((n) => ({
      ...n,
      targetMm: 35,
      currentMm: 35,
      velMmS: 0,
      currentMa: 180, // holding current (mA) at 24V via TMC2209 StealthChop
    }));

    // Precompute elastic-membrane RBF weights (NX*NY x 35) for fast realistic cloth interpolation
    this._rbfWeights = new Float32Array(N * ACT_COUNT);
    this._precomputeElasticKernel();

    // Placed physical weighted borosilicate glass pucks on FTIR tabletop
    this.prisms = [];
    this.nextPrismId = 1;
    this.bridges = [];

    // Physical installation parameters
    this.heatLoad = 1.0;
    this.substrateLag = 0.65;
    this.hazeDensity = 0.58; // 0..1 chamber ultrasonic haze density
    this.time = 0;

    // Live hardware + physics diagnostics
    this.stats = {
      peakGlare: 0.85,
      meanHeat: 0.52,
      corridorFlux: 0.11,
      coupledLinks: 0,
      ventingRatio: 0,
      regime: 'threshold',
      actuatorPowerW: 48,
      activeMovingPins: 0,
      maxPinMm: 120,
      minPinMm: 18,
      ftirDetections: 0,
      ftirLatencyMs: 8.4,
      hazePpm: 14.2,
    };

    // Real physical haze aerosols drifting gently via laminar chamber intake + weak convection
    // Note: in physical reality these are DARK unless illuminated inside an overhead projector/lens cone!
    this.haze = {
      u: new Float32Array(HAZE_COUNT),
      v: new Float32Array(HAZE_COUNT),
      h: new Float32Array(HAZE_COUNT),
      phase: new Float32Array(HAZE_COUNT),
      size: new Float32Array(HAZE_COUNT),
    };

    this._initFields();
    this._initHaze();
    for (let k = 0; k < 60; k++) this.step(0.05);
  }

  _precomputeElasticKernel() {
    const aspect = TABLE_W / TABLE_D;
    const sigma2 = 0.145 * 0.145; // physical tension span between adjacent pins (~300 mm pitch)
    for (let j = 0; j < NY; j++) {
      const v = (j + 0.5) / NY;
      for (let i = 0; i < NX; i++) {
        const u = (i + 0.5) / NX;
        const cell = j * NX + i;
        let wSum = 0;
        const baseOff = cell * ACT_COUNT;
        for (let a = 0; a < ACT_COUNT; a++) {
          const node = this.morph.actuatorNodes[a];
          const du = (u - node.u) * aspect;
          const dv = v - node.v;
          const w = Math.exp(-(du * du + dv * dv) / sigma2);
          this._rbfWeights[baseOff + a] = w;
          wSum += w;
        }
        // Soft edge pinning around the recessed silk perimeter wire
        const edgeX = Math.min(1, u / 0.08, (1 - u) / 0.08);
        const edgeY = Math.min(1, v / 0.10, (1 - v) / 0.10);
        const pinFactor = Math.max(0, edgeX * edgeY);
        const inv = wSum > 1e-6 ? pinFactor / wSum : 0;
        for (let a = 0; a < ACT_COUNT; a++) {
          this._rbfWeights[baseOff + a] *= inv;
        }
      }
    }
  }

  _initFields() {
    const N = NX * NY;
    const { retention, edgeVent } = this.morph;
    for (let i = 0; i < N; i++) {
      const base = Math.max(0.06, retention[i] * 0.92 * (1 - 0.72 * edgeVent[i]));
      this.mass[i] = base;
      this.T[i] = base;
    }
  }

  _initHaze() {
    let seed = 902107;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const hz = this.haze;
    for (let k = 0; k < HAZE_COUNT; k++) {
      hz.u[k] = 0.03 + rnd() * 0.94;
      hz.v[k] = 0.04 + rnd() * 0.92;
      hz.h[k] = 0.04 + rnd() * 0.92;
      hz.phase[k] = rnd() * Math.PI * 2;
      hz.size[k] = 0.65 + rnd() * 0.95;
    }
  }

  addPrism(u, v) {
    if (this.prisms.length >= 6) return null;
    const id = this.nextPrismId++;
    const prism = {
      id,
      fiducial: FIDUCIAL_CODES[(id - 1) % FIDUCIAL_CODES.length],
      u: Math.max(0.07, Math.min(0.93, u)),
      v: Math.max(0.09, Math.min(0.91, v)),
      leverage: 0,
      fluxLoad: 0,
      strength: 0.01,
      irConfidence: 0.96,
    };
    this.prisms.push(prism);
    return prism;
  }

  movePrism(id, u, v) {
    const pr = this.prisms.find((p) => p.id === id);
    if (!pr) return;
    pr.u = Math.max(0.07, Math.min(0.93, u));
    pr.v = Math.max(0.09, Math.min(0.91, v));
  }

  removePrism(id) {
    this.prisms = this.prisms.filter((p) => p.id !== id);
  }

  clearPrisms() {
    this.prisms = [];
    this.bridges = [];
  }

  loadScenario(name) {
    this.clearPrisms();
    if (name === 'solo') {
      const p = this.addPrism(SADDLES[0].u, SADDLES[0].v);
      if (p) p.strength = 1.0;
    } else if (name === 'offnode') {
      for (const o of OFF_NODES) {
        const p = this.addPrism(o.u, o.v);
        if (p) p.strength = 1.0;
      }
    } else if (name === 'coupled') {
      for (const s of SADDLES) {
        const p = this.addPrism(s.u, s.v);
        if (p) p.strength = 1.0;
      }
    }
  }

  sampleBilinear(arr, u, v) {
    const fx = Math.max(0, Math.min(NX - 1.001, u * NX - 0.5));
    const fy = Math.max(0, Math.min(NY - 1.001, v * NY - 0.5));
    const x0 = fx | 0;
    const y0 = fy | 0;
    const x1 = Math.min(NX - 1, x0 + 1);
    const y1 = Math.min(NY - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;
    const i00 = y0 * NX + x0;
    const i10 = y0 * NX + x1;
    const i01 = y1 * NX + x0;
    const i11 = y1 * NX + x1;
    const a = arr[i00] + (arr[i10] - arr[i00]) * tx;
    const b = arr[i01] + (arr[i11] - arr[i01]) * tx;
    return a + (b - a) * ty;
  }

  step(dtRaw) {
    const dt = Math.min(0.05, Math.max(0.004, dtRaw));
    this.time += dt;

    const N = NX * NY;
    const aspect = TABLE_W / TABLE_D;
    const { solid, retention, conduct, inflection, edgeVent, baseVx, baseVy } = this.morph;
    const { mass, T, Tnext, vx, vy, ingress, flux, conductEff } = this;

    for (const pr of this.prisms) {
      pr.strength = Math.min(1, pr.strength + dt * 2.8);
      pr.leverage = this.sampleBilinear(inflection, pr.u, pr.v);
      pr.irConfidence = 0.94 + 0.04 * Math.sin(this.time * 2.3 + pr.id);
    }

    const saddleOpen = SADDLES.map((s) => {
      let open = 0;
      for (const pr of this.prisms) {
        const du = (pr.u - s.u) * aspect;
        const dv = pr.v - s.v;
        const w = Math.exp(-(du * du + dv * dv) / (0.115 * 0.115)) * pr.strength;
        if (w > open) open = w;
      }
      return open;
    });

    const innerToSe = Math.sqrt(saddleOpen[0] * saddleOpen[1]);
    const innerToNe = Math.sqrt(saddleOpen[0] * saddleOpen[2]);
    const doubleExit = Math.sqrt(saddleOpen[1] * saddleOpen[2]);
    const collectiveCircuit = Math.min(
      1,
      0.52 * innerToSe + 0.42 * innerToNe + 0.36 * doubleExit + 0.25 * (saddleOpen[0] * saddleOpen[1] * saddleOpen[2])
    );

    ingress.fill(0);
    for (let j = 0; j < NY; j++) {
      const v = (j + 0.5) / NY;
      for (let i = 0; i < NX; i++) {
        const u = (i + 0.5) / NX;
        const idx = j * NX + i;

        const iL = Math.max(0, i - 1), iR = Math.min(NX - 1, i + 1);
        const jD = Math.max(0, j - 1), jU = Math.min(NY - 1, j + 1);
        const dTdx = (T[j * NX + iR] - T[j * NX + iL]) * 0.5 * NX;
        const dTdy = (T[jU * NX + i] - T[jD * NX + i]) * 0.5 * NY;

        const eddyCalm = 1 - 0.58 * collectiveCircuit;
        let ux = baseVx[idx] * eddyCalm - dTdx * 0.028 * conduct[idx];
        let uy = baseVy[idx] * eddyCalm - dTdy * 0.028 * conduct[idx];
        let cond = conduct[idx];

        ux += Math.sin(this.time * 0.7 + u * 8.5 - v * 6.0) * 0.035 * (1 - solid[idx]);
        uy += Math.cos(this.time * 0.55 + u * 5.0 + v * 7.5) * 0.028 * (1 - solid[idx]);

        let ing = 0;
        for (let k = 0; k < this.prisms.length; k++) {
          const pr = this.prisms[k];
          const du = (u - pr.u) * aspect;
          const dv = v - pr.v;
          const d2 = du * du + dv * dv;
          const r = 0.145;
          if (d2 > r * r * 5.5) continue;

          const g = Math.exp(-d2 / (r * r)) * pr.strength;
          const core = Math.exp(-d2 / (0.072 * 0.072)) * pr.strength;
          ing = Math.max(ing, core);

          cond = Math.min(1.0, cond + g * 0.72);
          ux *= (1 - 0.42 * g);
          uy *= (1 - 0.42 * g);

          let dirX = -dTdx;
          let dirY = -dTdy;
          const gMag = Math.hypot(dirX, dirY);
          if (gMag > 0.02) {
            dirX /= gMag;
            dirY /= gMag;
          } else {
            dirX = u - 0.48;
            dirY = v - 0.50;
            const m = Math.hypot(dirX, dirY) + 0.001;
            dirX /= m;
            dirY /= m;
          }

          let saddleAlign = 0;
          let sDirX = 0, sDirY = 0;
          for (let sIdx = 0; sIdx < SADDLES.length; sIdx++) {
            const s = SADDLES[sIdx];
            const sdu = (pr.u - s.u) * aspect;
            const sdv = pr.v - s.v;
            const sw = Math.exp(-(sdu * sdu + sdv * sdv) / (0.12 * 0.12));
            if (sw > saddleAlign) {
              saddleAlign = sw;
              sDirX = s.dirU;
              sDirY = s.dirV;
            }
          }

          const blendX = dirX * (1 - saddleAlign * 0.75) + sDirX * (saddleAlign * 0.75);
          const blendY = dirY * (1 - saddleAlign * 0.75) + sDirY * (saddleAlign * 0.75);
          const push = g * (0.58 + 1.15 * saddleAlign + 0.95 * collectiveCircuit * saddleAlign);
          ux += blendX * push;
          uy += blendY * push;
        }

        if (collectiveCircuit > 0.04) {
          const corridorMask = (1 - 0.58 * solid[idx]) * (0.45 + 0.55 * cond);
          const toExitX = u < 0.48 ? 1.05 : (v > 0.46 ? 0.92 : 0.72);
          const toExitY = u < 0.48 ? -0.10 : (v > 0.46 ? 0.85 : -0.95);
          ux += toExitX * collectiveCircuit * corridorMask * 1.38;
          uy += toExitY * collectiveCircuit * corridorMask * 1.38;
        }

        const spd = Math.hypot(ux, uy);
        if (spd > 3.2) {
          ux = (ux / spd) * 3.2;
          uy = (uy / spd) * 3.2;
        }
        vx[idx] = ux;
        vy[idx] = uy;
        ingress[idx] = ing;
        conductEff[idx] = cond;
      }
    }

    const advScale = 0.24 * dt;
    const diffBase = 0.42 * dt;
    const lagRate = (1.15 - 0.92 * this.substrateLag) * dt;

    let peakT = 0, sumT = 0, sumFlux = 0, interiorCount = 0;

    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const idx = j * NX + i;
        const srcU = (i + 0.5) / NX - vx[idx] * advScale;
        const srcV = (j + 0.5) / NY - vy[idx] * advScale;
        const advT = this.sampleBilinear(T, srcU, srcV);

        const iL = Math.max(0, i - 1), iR = Math.min(NX - 1, i + 1);
        const jD = Math.max(0, j - 1), jU = Math.min(NY - 1, j + 1);
        const cC = conductEff[idx];
        const lap =
          (T[j * NX + iL] - T[idx]) * (cC + conductEff[j * NX + iL]) * 0.5 +
          (T[j * NX + iR] - T[idx]) * (cC + conductEff[j * NX + iR]) * 0.5 +
          (T[jD * NX + i] - T[idx]) * (cC + conductEff[jD * NX + i]) * 0.5 +
          (T[jU * NX + i] - T[idx]) * (cC + conductEff[jU * NX + i]) * 0.5;

        const targetMass = Math.min(1.15, retention[idx] * 1.08 * this.heatLoad);
        const flowVent = Math.hypot(vx[idx], vy[idx]) * 0.075 * collectiveCircuit;
        const airCoolPull = Math.max(0, mass[idx] - advT) * (0.32 + 0.68 * conductEff[idx]) + mass[idx] * flowVent;
        mass[idx] += ((targetMass - mass[idx]) * 0.48 - airCoolPull) * lagRate;
        mass[idx] = Math.max(0.04, Math.min(1.20, mass[idx]));

        const massRelease = (mass[idx] - advT) * (0.42 + 0.28 * retention[idx]) * dt;
        const solarTrap = retention[idx] * retention[idx] * 0.22 * this.heatLoad * dt * (1 - 0.38 * collectiveCircuit);
        const rimEscape = edgeVent[idx] * advT * 2.05 * dt;
        const corridorDraft = collectiveCircuit * Math.hypot(vx[idx], vy[idx]) * advT * 0.048 * dt;
        const ambientFloor = advT * 0.065 * dt;

        let nextVal = advT + lap * diffBase + massRelease + solarTrap - rimEscape - corridorDraft - ambientFloor;
        nextVal = Math.max(0.02, Math.min(1.20, nextVal));
        Tnext[idx] = nextVal;

        const spd = Math.hypot(vx[idx], vy[idx]);
        flux[idx] = spd * nextVal;

        if (edgeVent[idx] < 0.25) {
          if (nextVal > peakT) peakT = nextVal;
          sumT += nextVal;
          sumFlux += flux[idx];
          interiorCount++;
        }
      }
    }
    for (let i = 0; i < N; i++) T[i] = Tnext[i];

    for (const pr of this.prisms) {
      pr.fluxLoad = this.sampleBilinear(flux, pr.u, pr.v);
    }

    this._computeBridgesAndCorridor(collectiveCircuit);
    this._stepActuators(dt);
    this._stepHaze(dt);

    const meanHeat = interiorCount > 0 ? sumT / interiorCount : 0;
    const meanFlux = interiorCount > 0 ? sumFlux / interiorCount : 0;
    const coupledLinks = this.bridges.length;

    let regime = 'threshold';
    if (peakT < 0.64 && coupledLinks >= 2) regime = 'open';
    else if (coupledLinks >= 1 || collectiveCircuit > 0.35) regime = 'routing';
    else if (this.prisms.length === 1 && peakT >= 0.86) regime = 'displaced';
    else if (this.prisms.length > 0 && peakT < 0.86) regime = 'strained';
    else if (this.prisms.length > 0) regime = 'trapped';

    this.stats.peakGlare = peakT;
    this.stats.meanHeat = meanHeat;
    this.stats.corridorFlux = meanFlux;
    this.stats.coupledLinks = coupledLinks;
    this.stats.ventingRatio = collectiveCircuit;
    this.stats.regime = regime;
    this.stats.ftirDetections = this.prisms.length;
    this.stats.ftirLatencyMs = 7.8 + this.prisms.length * 0.45 + Math.sin(this.time * 3.1) * 0.3;
    this.stats.hazePpm = this.hazeDensity * 24.5 + Math.sin(this.time * 0.7) * 0.6;
  }

  _computeBridgesAndCorridor(collectiveCircuit) {
    this.bridges = [];
    this.corridorField.fill(0);
    if (this.prisms.length < 2) return;

    const aspect = TABLE_W / TABLE_D;
    for (let aIdx = 0; aIdx < this.prisms.length; aIdx++) {
      for (let bIdx = aIdx + 1; bIdx < this.prisms.length; bIdx++) {
        const a = this.prisms[aIdx];
        const b = this.prisms[bIdx];
        const dist = Math.hypot((b.u - a.u) * aspect, b.v - a.v);
        if (dist > 0.72 || dist < 0.08) continue;

        const steps = 16;
        let pathCond = 0, pathFlux = 0;
        const pts = [];
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const u = a.u + (b.u - a.u) * t;
          const v = a.v + (b.v - a.v) * t;
          pathCond += this.sampleBilinear(this.conductEff, u, v);
          pathFlux += this.sampleBilinear(this.flux, u, v);
          pts.push({ u, v, t });
        }
        pathCond /= steps + 1;
        pathFlux /= steps + 1;

        const leveragePair = (a.leverage + b.leverage) * 0.5;
        const coupling = Math.min(
          1,
          (pathCond * 0.55 + pathFlux * 0.45) * (0.45 + 0.85 * leveragePair + 0.55 * collectiveCircuit)
        );
        if (coupling > 0.34) {
          const mid = pts[Math.floor(steps / 2)];
          const mvx = this.sampleBilinear(this.vx, mid.u, mid.v);
          const mvy = this.sampleBilinear(this.vy, mid.u, mid.v);
          for (const pt of pts) {
            const arch = Math.sin(pt.t * Math.PI);
            pt.u += mvx * 0.028 * arch;
            pt.v += mvy * 0.028 * arch;
          }
          this.bridges.push({ a, b, coupling, points: pts });

          // Rasterize real projected surface routing caustics onto the actuated silk membrane & canyons
          // (honest physical replacement for impossible curved mid-air glowing light arcs)
          for (const pt of pts) {
            const cx = Math.round(pt.u * NX - 0.5);
            const cy = Math.round(pt.v * NY - 0.5);
            for (let dj = -4; dj <= 4; dj++) {
              const jj = cy + dj;
              if (jj < 0 || jj >= NY) continue;
              for (let di = -4; di <= 4; di++) {
                const ii = cx + di;
                if (ii < 0 || ii >= NX) continue;
                const d2 = (di * di + dj * dj) / 6.2;
                const val = Math.exp(-d2) * coupling;
                const idx = jj * NX + ii;
                if (val > this.corridorField[idx]) this.corridorField[idx] = val;
              }
            }
          }
        }
      }
    }
  }

  // Real physical 7x5 stepper-winch mechanical kinematics with slew-rate limit & electrical current estimate
  _stepActuators(dt) {
    let totalMa = 0;
    let moving = 0;
    let maxMm = 0;
    let minMm = ACT_MAX_STROKE_MM;

    for (let a = 0; a < ACT_COUNT; a++) {
      const act = this.actuators[a];
      const heat = this.sampleBilinear(this.T, act.u, act.v);
      const m = this.sampleBilinear(this.mass, act.u, act.v);
      const ing = this.sampleBilinear(this.ingress, act.u, act.v);
      const corr = this.sampleBilinear(this.corridorField, act.u, act.v);

      // Desired physical height (mm above resting spring tension)
      // Hot trapped zones push rods UP; downward prism ingression & coupled corridors pull rods DOWN into valleys
      const thermalLift = (m * 0.34 + Math.pow(Math.max(0, heat), 1.32) * 0.72) * ACT_MAX_STROKE_MM;
      const depression = (ing * 92 + corr * 34);
      const breath = Math.sin(this.time * 0.9 + act.col * 0.7 + act.row * 0.9) * (4 + heat * 6);
      act.targetMm = Math.max(4, Math.min(ACT_MAX_STROKE_MM, thermalLift - depression + breath));

      // Slew-rate limited stepper kinematics (real NEMA-11 / lead-screw inertia)
      const err = act.targetMm - act.currentMm;
      const desiredVel = Math.max(-ACT_MAX_SLEW_MM_S, Math.min(ACT_MAX_SLEW_MM_S, err * 3.8));
      act.velMmS += (desiredVel - act.velMmS) * Math.min(1, dt * 7.5);
      act.currentMm = Math.max(0, Math.min(ACT_MAX_STROKE_MM, act.currentMm + act.velMmS * dt));

      const absV = Math.abs(act.velMmS);
      if (absV > 1.8) moving++;
      // TMC2209 24V RMS current per channel: ~110 mA idle hold -> ~480 mA active lifting
      act.currentMa = 110 + (absV / ACT_MAX_SLEW_MM_S) * 370;
      totalMa += act.currentMa;

      if (act.currentMm > maxMm) maxMm = act.currentMm;
      if (act.currentMm < minMm) minMm = act.currentMm;
    }

    // Reconstruct the physical silk-organza membrane heightfield strictly from the 35 discrete pin heights
    const N = NX * NY;
    const invMax = 1 / ACT_MAX_STROKE_MM;
    for (let cell = 0; cell < N; cell++) {
      let hNorm = 0;
      const baseOff = cell * ACT_COUNT;
      for (let a = 0; a < ACT_COUNT; a++) {
        hNorm += this._rbfWeights[baseOff + a] * (this.actuators[a].currentMm * invMax);
      }
      this.membraneH[cell] = Math.max(0, Math.min(1, hNorm));
    }

    // Total actuator bus wattage (24V rail) + logic/IR/haze baseline (~34 W)
    this.stats.actuatorPowerW = (totalMa * 0.001) * 24.0;
    this.stats.activeMovingPins = moving;
    this.stats.maxPinMm = maxMm;
    this.stats.minPinMm = minMm;
  }

  // Real physical laminar micro-haze drift inside the sealed glass vitrine
  _stepHaze(dt) {
    const hz = this.haze;
    for (let k = 0; k < HAZE_COUNT; k++) {
      let u = hz.u[k];
      let v = hz.v[k];
      let h = hz.h[k];
      const ph = hz.phase[k];

      // Subtle laminar intake drift (from front-right haze plenum toward back-left exhaust) + soft thermal curl
      const localT = this.sampleBilinear(this.T, u, v);
      const ux = this.sampleBilinear(this.vx, u, v);
      const uy = this.sampleBilinear(this.vy, u, v);

      u += (ux * 0.075 - 0.022 + Math.sin(this.time * 0.8 + ph + h * 4.0) * 0.012) * dt;
      v += (uy * 0.075 - 0.014 + Math.cos(this.time * 0.7 + ph * 1.2 + h * 3.5) * 0.012) * dt;
      h += ((localT - 0.42) * 0.08 + Math.sin(this.time * 0.65 + ph) * 0.015) * dt;

      if (u < 0.02 || u > 0.98 || v < 0.03 || v > 0.97 || h < 0.02 || h > 0.98) {
        // Re-inject gently across chamber / laminar slots
        const r1 = Math.abs(Math.sin(ph * 17.31 + this.time * 0.9 + k * 0.011));
        const r2 = Math.abs(Math.cos(ph * 43.17 + this.time * 0.7 + k * 0.017));
        u = 0.04 + r1 * 0.92;
        v = 0.05 + r2 * 0.90;
        h = 0.05 + ((r1 + r2) * 0.5) * 0.88;
      }

      hz.u[k] = u;
      hz.v[k] = v;
      hz.h[k] = h;
    }
  }

  // Simulated 850 nm FTIR camera detections (for live IR monitor inside inspection drawer)
  getFtirDetections() {
    const list = this.prisms.map((pr) => ({
      id: pr.id,
      fiducial: pr.fiducial,
      u: pr.u,
      v: pr.v,
      intensity: 0.78 + 0.18 * pr.strength,
      confidence: pr.irConfidence,
      valid: true,
    }));
    // Realistic occasional rejected stray-palm/dust IR smudge along front rim (demonstrating fiducial filtering!)
    const ghostPhase = Math.sin(this.time * 0.55);
    if (ghostPhase > 0.25) {
      list.push({
        id: -1,
        fiducial: 'REJECT · PALM',
        u: 0.44 + Math.sin(this.time * 0.3) * 0.08,
        v: 0.93,
        intensity: 0.36 * ((ghostPhase - 0.25) / 0.75),
        confidence: 0.18,
        valid: false,
      });
    }
    return list;
  }
}
