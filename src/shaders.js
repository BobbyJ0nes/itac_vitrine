// written by pi sub-agent (openrouter/google/gemini-4-neon, xhigh) in session with Bobby, 30.11.26. not Bobby's code.
// Physically-grounded GLSL ES 1.00 shaders for real installation optics:
// 35-pin actuated silk-organza with overhead DLP projection & surface routing caustics,
// true Tyndall micro-haze scattering, straight-line refracted borosilicate light cones,
// Gerriets ShowTex overhead voile scrim, 850nm FTIR glass edge-injection & 5-dot fiducials,
// and concrete gallery indirect floor spill.

// =========================================================================
// 1. 35-NODE ACTUATED TRANSLUCENT SILK-ORGANZA MEMBRANE + DLP PROJECTION
// =========================================================================

export const REAL_FABRIC_VERT = /* glsl */ `
  uniform sampler2D uFieldTex;
  uniform float uTime;
  uniform float uTableW;
  uniform float uTableD;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec4 vField;
  varying float vStrain;
  varying float vLift;

  float getPhysicalHeight(vec2 uv) {
    vec2 suv = clamp(uv, 0.004, 0.996);
    vec4 f = texture2D(uFieldTex, suv);

    // Strictly driven by the physical 35-pin stepper-winch heightfield (0..0.165 m stroke)
    float pinLift = clamp(f.g, 0.0, 1.0) * 0.165;

    // Perimeter spring-tension clamping along vitrine inner bezel
    float edgeX = smoothstep(0.0, 0.055, uv.x) * smoothstep(0.0, 0.055, 1.0 - uv.x);
    float edgeY = smoothstep(0.0, 0.065, uv.y) * smoothstep(0.0, 0.065, 1.0 - uv.y);
    float edgePin = edgeX * edgeY;

    // Realistic micro-flutter from low-velocity haze plenum draft & tactile shaker coupling (<= 2.5 mm)
    float flutter =
      (sin(uv.x * 13.0 + uTime * 0.92) * cos(uv.y * 10.5 - uTime * 0.74) * 0.0017 +
       sin(uv.x * 27.0 - uv.y * 21.0 + uTime * 1.65) * 0.0008) *
      (1.0 - 0.35 * clamp(f.g, 0.0, 1.0));

    return (pinLift + flutter) * edgePin;
  }

  void main() {
    vUv = uv;
    vField = texture2D(uFieldTex, clamp(uv, 0.004, 0.996));
    vStrain = smoothstep(0.68, 1.0, vField.r);

    vec3 pos = position;
    float hC = getPhysicalHeight(uv);
    pos.y += hC;
    vLift = clamp(hC / 0.165, 0.0, 1.0);

    // Finite-difference normals matching world XZ UV orientation (u -> +X, v -> +Z)
    vec2 ex = vec2(1.0 / 80.0, 0.0);
    vec2 ey = vec2(0.0, 1.0 / 52.0);
    float hR = getPhysicalHeight(uv + ex);
    float hL = getPhysicalHeight(uv - ex);
    float hU = getPhysicalHeight(uv + ey);
    float hD = getPhysicalHeight(uv - ey);

    vec3 dX = vec3(2.0 * ex.x * uTableW, hR - hL, 0.0);
    vec3 dZ = vec3(0.0, hU - hD, 2.0 * ey.y * uTableD);
    vec3 nRaw = cross(dZ, dX);
    vec3 n = length(nRaw) > 0.0001 ? normalize(nRaw) : vec3(0.0, 1.0, 0.0);

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * n);

    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const REAL_FABRIC_FRAG = /* glsl */ `
  uniform sampler2D uFieldTex;
  uniform float uTime;
  uniform float uLensMode;
  uniform float uIrMode;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec4 vField;
  varying float vStrain;
  varying float vLift;

  // Smooth projected caustic stream pattern for surface routing corridors (uFieldTex.a)
  float corridorCaustic(vec2 uv, vec2 dir, float t) {
    vec2 perp = vec2(-dir.y, dir.x);
    float along = dot(uv, dir);
    float across = dot(uv, perp);
    float w1 = sin(across * 46.0 + sin(along * 18.0 - t * 2.4) * 1.35 + t * 0.9);
    float w2 = cos(across * 31.0 - along * 14.0 + t * 2.8);
    float ridge = 1.0 - abs(w1 * 0.58 + w2 * 0.42);
    return pow(clamp(ridge, 0.0001, 1.0), 3.2);
  }

  void main() {
    // Spatial gradient of thermal density (R) for overhead DLP dispersion & corridor advection
    vec2 texel = vec2(1.0 / 64.0, 1.0 / 42.0);
    float hL = texture2D(uFieldTex, clamp(vUv - vec2(texel.x, 0.0), 0.0, 1.0)).r;
    float hR = texture2D(uFieldTex, clamp(vUv + vec2(texel.x, 0.0), 0.0, 1.0)).r;
    float hD = texture2D(uFieldTex, clamp(vUv - vec2(0.0, texel.y), 0.0, 1.0)).r;
    float hU = texture2D(uFieldTex, clamp(vUv + vec2(0.0, texel.y), 0.0, 1.0)).r;
    vec2 grad = vec2(hR - hL, hU - hD);
    float gradMag = length(grad);
    vec2 flowDir = gradMag > 0.002 ? normalize(-grad) : vec2(0.84, -0.54);

    float heat = vField.r;
    float pinH = vField.g;
    float ing  = vField.b;
    float flux = vField.a;

    // View & overhead DLP projector incidence geometry
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
    float ndv = abs(dot(N, V));
    float fresnel = pow(max(1.0 - ndv, 0.0001), 2.35);

    // Real Lambertian cosine irradiance from overhead gantry projector + soft grazing gallery fill
    vec3 Lproj = normalize(vec3(0.04, 1.0, 0.06));
    float projCos = clamp(dot(N, Lproj), 0.0, 1.0);
    vec3 Lfill = normalize(vec3(-0.35, 0.85, 0.42));
    float fillDiff = clamp(dot(N, Lfill), 0.0, 1.0);

    // Non-moiré satin silk-organza sheen (smooth low-frequency thread luster + grazing satin highlight)
    float sheenA = sin(vWorldPos.x * 26.0 + vWorldPos.z * 19.0 + vLift * 4.5) * 0.5 + 0.5;
    float sheenB = cos(vWorldPos.x * 17.0 - vWorldPos.z * 23.0 - vLift * 3.0) * 0.5 + 0.5;
    float silkLuster = 0.92 + 0.08 * (sheenA * 0.6 + sheenB * 0.4);
    vec3 hRaw = Lproj + V;
    vec3 Hspec = length(hRaw) > 0.001 ? normalize(hRaw) : vec3(0.0, 1.0, 0.0);
    float satinSpec = pow(max(dot(N, Hspec), 0.0001), 18.0) * 0.22;

    // Restrained architectural DLP projection palette onto smoked translucent silk-organza
    vec3 colUnlit = vec3(0.055, 0.060, 0.072);
    vec3 colWarm  = vec3(0.48, 0.37, 0.24);
    vec3 colGold  = vec3(0.96, 0.84, 0.64);
    vec3 colCore  = vec3(1.00, 0.98, 0.94);

    vec3 base = mix(colUnlit, colWarm, smoothstep(0.12, 0.52, heat));
    base = mix(base, colGold, smoothstep(0.48, 0.78, heat));
    base = mix(base, colCore, smoothstep(0.76, 0.98, heat));

    // Optical chromatic splitting glare right near incandescent threshold (R > 0.68)
    float splitAmt = (0.003 + 0.018 * vStrain) * (0.5 + 2.0 * gradMag);
    vec2 splitDir = gradMag > 0.001 ? normalize(grad) : vec2(0.707, 0.707);
    float microShimmer = 0.90 + 0.10 * sin(uTime * 11.0 + vUv.x * 24.0 + vUv.y * 19.0);
    float tWarm = texture2D(uFieldTex, clamp(vUv + splitDir * splitAmt * microShimmer, 0.0, 1.0)).r;
    float tCool = texture2D(uFieldTex, clamp(vUv - splitDir * splitAmt * microShimmer, 0.0, 1.0)).r;

    float splitEdge = clamp((tWarm - tCool) * 4.8, -1.0, 1.0) * smoothstep(0.60, 0.92, max(tWarm, tCool));
    float ridgeSplit = fresnel * vStrain;
    vec3 copperFringe = vec3(0.95, 0.55, 0.24) * (max(0.0,  splitEdge) * 0.68 + ridgeSplit * 0.16);
    vec3 cyanFringe   = vec3(0.58, 0.85, 0.98) * (max(0.0, -splitEdge) * 0.62 + ridgeSplit * 0.20);

    // Physically real projected surface caustic routing channels (uFieldTex.a) flowing along silk valleys
    float fluxMask = smoothstep(0.08, 0.58, flux);
    float cStream1 = corridorCaustic(vUv * vec2(1.54, 1.0), flowDir, uTime);
    float cStream2 = corridorCaustic(vUv * vec2(1.54, 1.0) * 1.45 + vec2(0.17, 0.31), flowDir, uTime * 1.18);
    float causticNet = clamp(cStream1 * 0.65 + cStream2 * 0.55, 0.0, 1.0);
    vec3 corridorCol = mix(vec3(0.92, 0.83, 0.68), vec3(0.98, 0.97, 0.93), causticNet);
    vec3 routingLight = corridorCol * fluxMask * (0.18 + 0.58 * causticNet);

    // Circular downward borosilicate lens optical focal pool & marginal caustic ring (uFieldTex.b)
    float focalDisk = smoothstep(0.06, 0.58, ing);
    float focalRing = smoothstep(0.16, 0.44, ing) * (1.0 - smoothstep(0.54, 0.86, ing));
    vec3 puckPool = vec3(0.76, 0.88, 0.98) * (focalDisk * 0.24 + focalRing * 0.34);

    // Combine real projected irradiance + translucent organza forward-scattering Fresnel
    float litGain = 0.46 + 0.44 * projCos + 0.14 * fillDiff;
    vec3 color = base * litGain * silkLuster;
    color += vec3(0.94, 0.89, 0.81) * satinSpec * (0.18 + 0.82 * max(heat, flux * 0.7));
    color += copperFringe + cyanFringe + routingLight + puckPool;
    color += vec3(0.86, 0.84, 0.80) * fresnel * (0.15 + 0.40 * heat + 0.24 * ing + 0.14 * vLift);

    // Subtle architectural contour bands when engineering lens mode is enabled
    if (uLensMode > 0.01) {
      float heatBand = abs(fract(heat * 10.0) - 0.5);
      float heatLine = 1.0 - smoothstep(0.025, 0.075, heatBand);
      float elevBand = abs(fract(pinH * 7.0) - 0.5);
      float elevLine = 1.0 - smoothstep(0.02, 0.065, elevBand);
      color += vec3(0.86, 0.91, 0.96) * heatLine * 0.24 * uLensMode;
      color += vec3(0.94, 0.80, 0.58) * elevLine * 0.20 * uLensMode;
    }

    // 850 nm IR vision inspection mode: attenuate visible warm wash & show neutral IR reflectance
    if (uIrMode > 0.01) {
      float lum = dot(color, vec3(0.299, 0.587, 0.114));
      vec3 irSilk = vec3(0.16, 0.13, 0.17) + vec3(0.32, 0.24, 0.30) * (lum * 0.75 + vLift * 0.45);
      float pinContour = 1.0 - smoothstep(0.02, 0.07, abs(fract(pinH * 6.0) - 0.5));
      irSilk += vec3(0.54, 0.80, 0.92) * pinContour * 0.18;
      irSilk += vec3(0.90, 0.36, 0.54) * focalRing * 0.35;
      color = mix(color, irSilk, clamp(uIrMode, 0.0, 1.0));
    }

    // Translucent sheer silk-organza opacity: dark basins stay gauzy over matte basalt blocks;
    // intensely projected knots & grazing folds become optically milky
    float edgeFade =
      smoothstep(0.0, 0.035, vUv.x) * smoothstep(0.0, 0.035, 1.0 - vUv.x) *
      smoothstep(0.0, 0.045, vUv.y) * smoothstep(0.0, 0.045, 1.0 - vUv.y);
    float alpha = (
      0.24 +
      0.46 * smoothstep(0.14, 0.92, heat) +
      0.22 * fresnel +
      0.16 * ing +
      0.18 * fluxMask +
      0.08 * vLift
    ) * edgeFade;
    alpha = clamp(alpha, 0.0, 0.90);

    gl_FragColor = vec4(color, alpha);
  }
`;

// =========================================================================
// 2. TRUE PHYSICAL TYNDALL SCATTERING IN SEALED MICRO-HAZE CHAMBER
// =========================================================================

export const REAL_HAZE_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;

  uniform sampler2D uFieldTex;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uHazeDensity;
  uniform float uTableW;
  uniform float uTableD;
  uniform float uYPlinth;
  uniform float uYGlass;
  uniform vec4 uPucks[6];
  uniform int uPuckCount;

  varying float vConeLit;
  varying float vBeamLit;
  varying float vLeverage;
  varying float vHeat;
  varying float vTwinkle;

  void main() {
    // Gentle Brownian / laminar micro-haze drift strictly damped near sealed chamber glass panes
    vec2 rawUv = vec2(position.x / uTableW + 0.5, position.z / uTableD + 0.5);
    float chamberPad =
      smoothstep(0.01, 0.08, rawUv.x) * smoothstep(0.01, 0.08, 1.0 - rawUv.x) *
      smoothstep(0.01, 0.08, rawUv.y) * smoothstep(0.01, 0.08, 1.0 - rawUv.y);
    float pAng = aPhase * 6.2831853;
    vec3 drift = vec3(
      sin(uTime * 0.38 + pAng) * 0.007,
      cos(uTime * 0.29 + pAng * 1.37) * 0.005,
      cos(uTime * 0.34 + pAng * 0.83) * 0.007
    ) * chamberPad;

    vec3 pos = position + drift;
    pos.y = clamp(pos.y, uYPlinth + 0.012, uYGlass - 0.014);

    vec2 pUv = clamp(vec2(pos.x / uTableW + 0.5, pos.z / uTableD + 0.5), 0.004, 0.996);
    vec4 field = texture2D(uFieldTex, pUv);

    // Depth fraction from glass underside (0.0 at Y_GLASS) down to plinth (1.0 at Y_PLINTH)
    float spanY = max(0.05, uYGlass - uYPlinth);
    float depthFrac = clamp((uYGlass - pos.y) / spanY, 0.0, 1.0);

    // (a) Test particle against straight-line downward refracted optical cones beneath placed pucks
    // Cone radius expands linearly from 0.052 m at Y_GLASS to 0.135 m at Y_PLINTH
    float coneRadius = mix(0.052, 0.135, depthFrac);
    float axialAtten = mix(1.0, 0.62, depthFrac);
    float coneLit = 0.0;
    float coneLev = 0.0;

    for (int i = 0; i < 6; i++) {
      if (i >= uPuckCount) break;
      vec4 pk = uPucks[i];
      vec2 puckXZ = vec2((pk.x - 0.5) * uTableW, (pk.y - 0.5) * uTableD);
      float dXZ = length(pos.xz - puckXZ);

      float inside = 1.0 - smoothstep(coneRadius * 0.52, coneRadius * 1.08, dXZ);
      float causticEdge =
        smoothstep(coneRadius * 0.48, coneRadius * 0.84, dXZ) *
        (1.0 - smoothstep(coneRadius * 0.84, coneRadius * 1.08, dXZ));
      float lit = (inside * 0.84 + causticEdge * 0.36) * axialAtten * clamp(pk.z, 0.0, 1.0);

      if (lit > coneLit) {
        coneLit = lit;
        coneLev = clamp(pk.w, 0.0, 1.0);
      }
    }

    // (b) Test particle against brightest primary overhead projector hot-spot beams (uFieldTex.r > 0.55)
    // Particles below the actuated translucent silk membrane receive reduced transmitted beam lux
    float silkEstY = uYPlinth + 0.075 + field.g * 0.165;
    float aboveSilk = smoothstep(silkEstY - 0.045, silkEstY + 0.025, pos.y) * 0.72 + 0.28;
    float hotBeam = smoothstep(0.55, 0.94, field.r);
    float corridorBeam = smoothstep(0.46, 0.92, field.a) * 0.42;
    float beamLit = clamp(hotBeam + corridorBeam, 0.0, 1.0) * aboveSilk * mix(0.92, 0.66, depthFrac);

    vConeLit = clamp(coneLit, 0.0, 1.0);
    vBeamLit = clamp(beamLit, 0.0, 1.0);
    vLeverage = coneLev;
    vHeat = field.r;
    vTwinkle = 0.74 + 0.26 * sin(uTime * 1.55 + pAng * 4.0);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    // Normalize aSize robustly across caller conventions (meters, unit multiplier, or pixel-base)
    float normSize = aSize < 0.2 ? aSize * 420.0 : (aSize < 3.0 ? aSize * 8.5 : aSize);
    float litFactor = max(vConeLit, vBeamLit * 0.85);
    float ptSize = normSize * mix(0.75, 1.32, litFactor) * (0.65 + 0.35 * clamp(uHazeDensity, 0.0, 1.2));
    gl_PointSize = clamp(ptSize * uPixelRatio / max(0.45, -mvPos.z), 1.2, 20.0);
  }
`;

export const REAL_HAZE_FRAG = /* glsl */ `
  uniform float uHazeDensity;

  varying float vConeLit;
  varying float vBeamLit;
  varying float vLeverage;
  varying float vHeat;
  varying float vTwinkle;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float haze = clamp(uHazeDensity, 0.0, 1.5);
    if (haze <= 0.001) discard;

    // Soft Mie / Tyndall micro-droplet scattering profile
    float core = exp(-r2 * 5.6);
    float halo = exp(-r2 * 1.9) * 0.36;
    float droplet = core * 0.76 + halo;

    // Unlit ambient gallery dust remains virtually dark (~0.015 alpha)
    vec3 ambientCol = vec3(0.32, 0.35, 0.40);

    // Overhead projector hot-spot Tyndall scattering (warm incandescent tungsten-ivory)
    vec3 beamCol = mix(vec3(0.95, 0.82, 0.62), vec3(1.00, 0.96, 0.90), smoothstep(0.68, 0.98, vHeat));

    // Downward borosilicate puck cone scattering (crisp optical ivory + subtle prismatic mote glint)
    vec3 coneCol = mix(vec3(0.80, 0.88, 0.96), vec3(0.98, 0.92, 0.82), vLeverage);
    float disp = 0.14 * vConeLit;
    float rDisp = exp(-dot(p - vec2(disp, 0.0), p - vec2(disp, 0.0)) * 5.2);
    float bDisp = exp(-dot(p + vec2(disp, 0.0), p + vec2(disp, 0.0)) * 5.2);
    coneCol.r += rDisp * vConeLit * 0.16;
    coneCol.b += bDisp * vConeLit * 0.18;

    float beamWeight = vBeamLit * 0.78;
    float coneWeight = vConeLit * 1.00;
    float litMax = max(coneWeight, beamWeight);

    vec3 litCol = mix(beamCol, coneCol, clamp(coneWeight / max(coneWeight + beamWeight, 0.001), 0.0, 1.0));
    vec3 col = mix(ambientCol, litCol, smoothstep(0.02, 0.35, litMax));

    // Outside beams: ~0.015 faint ambient dust; inside beams/cones: crisp Tyndall scattering scaled by uHazeDensity
    float baseAlpha = 0.015 + (vConeLit * 0.48 + vBeamLit * 0.32) * vTwinkle;
    float alpha = droplet * baseAlpha * haze;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
  }
`;

// =========================================================================
// 3. STRAIGHT-LINE REFRACTED OPTICAL LIGHT CONE THROUGH MICRO-HAZE
// =========================================================================

export const REAL_CONE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDepth;

  void main() {
    vUv = uv;
    // Strictly straight vertical optical cone: uv.y = 1.0 at lens underside (y = 0), 0.0 at silk membrane
    float depth = 1.0 - uv.y;
    vDepth = depth;

    vec3 pos = position;

    // Subtle axisymmetric borosilicate focal waist ~14% below lens underside, then straight linear divergence
    // ZERO impossible horizontal bending!
    float wArg = (depth - 0.14) / 0.11;
    float waist = 1.0 - 0.12 * exp(-wArg * wArg);
    pos.x *= waist;
    pos.z *= waist;

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const REAL_CONE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uStrength;
  uniform float uLeverage;
  uniform float uFlux;
  uniform float uHazeDensity;
  uniform float uIrMode;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDepth;

  void main() {
    // Strictly proportional to physical haze density: zero haze -> invisible mid-air cone
    float haze = clamp(uHazeDensity, 0.0, 1.5);
    if (haze <= 0.001) discard;

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vNormal);
    float ndv = abs(dot(N, V));

    // Volumetric solid-cone path length + delicate marginal caustic shell, fading cleanly to 0 at silhouette
    float softEdge = smoothstep(0.0, 0.22, ndv);
    float solidCore = pow(max(ndv, 0.0001), 0.85);
    float marginalCaustic = smoothstep(0.10, 0.42, ndv) * (1.0 - 0.55 * smoothstep(0.48, 0.94, ndv));
    float volProfile = mix(solidCore, marginalCaustic, 0.46) * softEdge;

    // Subtle drifting micro-haze turbulence in world space (slow glycol aerosol wisps)
    float h1 = sin(vWorldPos.x * 16.0 + vWorldPos.y * 11.0 - uTime * 0.48) *
               cos(vWorldPos.z * 15.0 - vWorldPos.y * 9.0 + uTime * 0.36);
    float h2 = sin((vWorldPos.x - vWorldPos.z) * 24.0 + vWorldPos.y * 19.0 + uTime * 0.62);
    float hazeMottle = 0.78 + 0.16 * (h1 * 0.5 + 0.5) + 0.10 * (h2 * 0.5 + 0.5);

    // Subtle vertical ray-bundle optical striations + borosilicate focal waist brightening
    float rays = 0.86 + 0.14 * sin(vUv.x * 37.6991 + vDepth * 2.0);
    float wbArg = (vDepth - 0.14) / 0.12;
    float waistBoost = 1.0 + 0.38 * exp(-wbArg * wbArg);
    float vertEnvelope = smoothstep(0.02, 0.22, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    float axialFade = mix(1.0, 0.58, vDepth);

    // Restrained optical borosilicate tone: cool daylight -> warm-ivory clarity at high saddle leverage
    float focus = clamp(uLeverage * 0.65 + uFlux * 0.55, 0.0, 1.0);
    vec3 colIdle   = vec3(0.72, 0.82, 0.92);
    vec3 colActive = vec3(0.98, 0.91, 0.79);
    vec3 col = mix(colIdle, colActive, focus);

    // Delicate borosilicate marginal chromatic dispersion (Abbe V_d ~ 64: whisper-fine amber/ice-cyan edge)
    float dispBand = smoothstep(0.10, 0.34, ndv) * (1.0 - smoothstep(0.34, 0.66, ndv));
    col += vec3(0.28, 0.14, 0.02) * dispBand * (0.28 + 0.22 * focus);
    col += vec3(0.04, 0.22, 0.34) * marginalCaustic * (0.26 + 0.22 * focus);

    // 850 nm diagnostic ray readout when uIrMode > 0.5 (smooth blend across uIrMode)
    if (uIrMode > 0.01) {
      float rayGrid = 0.82 + 0.18 * sin(vUv.y * 42.0 - uTime * 1.4);
      vec3 irCore = vec3(0.56, 0.88, 0.98);
      vec3 irRose = vec3(0.92, 0.32, 0.52);
      vec3 irCol = mix(irCore, irRose, clamp(dispBand * 1.35 + (1.0 - ndv) * 0.4, 0.0, 1.0)) * rayGrid;
      col = mix(col, irCol, smoothstep(0.15, 0.85, uIrMode));
    }

    float intensity = (0.20 + 0.36 * focus) * clamp(uStrength, 0.0, 1.0) * waistBoost * axialFade;
    float alpha = volProfile * hazeMottle * rays * vertEnvelope * intensity * haze;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.62));
  }
`;

// =========================================================================
// 4. SUSPENDED GERRIETS SHOWTEX TRANSLUCENT VOILE CAUSTIC SCRIM
// =========================================================================

export const REAL_CANOPY_VERT = /* glsl */ `
  uniform sampler2D uFieldTex;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 f = texture2D(uFieldTex, clamp(uv, 0.004, 0.996));
    vec3 pos = position;

    // Tensioned overhead voile frame pin: zero sag at perimeter, tiny natural catenary + HVAC breath
    float ex = smoothstep(0.0, 0.14, uv.x) * smoothstep(0.0, 0.14, 1.0 - uv.x);
    float ey = smoothstep(0.0, 0.16, uv.y) * smoothstep(0.0, 0.16, 1.0 - uv.y);
    float centerMask = ex * ey;

    float catenarySag = -0.014 * centerMask;
    float airBreath = sin(uv.x * 6.5 + uTime * 0.42) * cos(uv.y * 5.2 - uTime * 0.35) * 0.006 * centerMask;
    float thermalConvect = f.r * 0.009 * centerMask;
    pos.y += catenarySag + airBreath + thermalConvect;

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const REAL_CANOPY_FRAG = /* glsl */ `
  uniform sampler2D uFieldTex;
  uniform float uTime;
  uniform float uIrMode;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  // Refractive interference caustic pattern driven by thermal intensity & agitation
  float scrimCaustic(vec2 p, float t, float agitation) {
    vec2 warp = vec2(
      sin(p.y * 4.1 + t * 0.72),
      cos(p.x * 4.5 - t * 0.64)
    ) * (0.32 + 0.34 * agitation);
    vec2 a = p * 5.0 + warp;
    float w1 = sin(a.x * 2.0 + t * 0.95) + cos(a.y * 2.2 - t * 0.82);
    float w2 = sin((a.x + a.y) * 1.75 - t * 1.15) + cos((a.x - a.y) * 1.95 + t * 0.75);
    float ridge = 1.0 - abs(w1 + w2) * 0.255;
    return pow(clamp(ridge, 0.0001, 1.0), 3.4);
  }

  void main() {
    vec2 suv = clamp(vUv, 0.004, 0.996);
    vec4 f = texture2D(uFieldTex, suv);
    float heat = f.r;
    float ing  = f.b;
    float flux = f.a;

    // Spatial curvature (grad T) refracts projected caustic interference across the suspended voile
    vec2 d = vec2(1.0 / 64.0, 1.0 / 42.0);
    float gx = texture2D(uFieldTex, clamp(vUv + vec2(d.x, 0.0), 0.0, 1.0)).r -
               texture2D(uFieldTex, clamp(vUv - vec2(d.x, 0.0), 0.0, 1.0)).r;
    float gy = texture2D(uFieldTex, clamp(vUv + vec2(0.0, d.y), 0.0, 1.0)).r -
               texture2D(uFieldTex, clamp(vUv - vec2(0.0, d.y), 0.0, 1.0)).r;
    vec2 gradShift = vec2(gx, gy) * 0.42;

    float strain = smoothstep(0.64, 0.98, heat);
    float disp = 0.006 + 0.020 * strain;
    float speed = 0.48 + 0.85 * strain;

    // Chromatically split projected interference caustics (calming gently when heat relaxes)
    float cR = scrimCaustic(vUv + gradShift + vec2(disp, 0.0), uTime * speed, strain);
    float cG = scrimCaustic(vUv + gradShift,                    uTime * speed, strain);
    float cB = scrimCaustic(vUv + gradShift - vec2(disp, 0.0), uTime * speed, strain);

    vec3 caustic = vec3(
      cR * (1.02 + 0.22 * strain),
      cG * 0.93,
      cB * (0.78 + 0.28 * strain)
    );

    // Fine non-moiré Gerriets ShowTex woven voile scrim diffusion factor
    float voileSoft = 0.94 + 0.06 * (sin(vWorldPos.x * 22.0) * cos(vWorldPos.z * 22.0) * 0.5 + 0.5);

    // Dim open architectural scrim wash when relaxed; bright warm incandescent caustic bloom at density peaks
    vec3 dimSheen = vec3(0.08, 0.09, 0.11);
    vec3 warmWash = vec3(0.78, 0.64, 0.45);
    vec3 wash = mix(dimSheen, warmWash, smoothstep(0.20, 0.86, heat));

    float activeCaustic = smoothstep(0.28, 0.90, heat);
    vec3 color = (wash * (0.38 + 0.54 * heat) + caustic * (0.18 + 0.92 * activeCaustic)) * voileSoft;

    // Calm pale crystalline ripple over active lens couplings & routed corridors
    color += vec3(0.68, 0.82, 0.94) * ing * 0.22;
    color += vec3(0.94, 0.88, 0.78) * smoothstep(0.10, 0.65, flux) * 0.22;

    // 850 nm inspection mode: subtle overhead optical projection registration grid
    if (uIrMode > 0.01) {
      float gxLine = 1.0 - smoothstep(0.012, 0.030, abs(fract(vUv.x * 12.0) - 0.5));
      float gyLine = 1.0 - smoothstep(0.014, 0.034, abs(fract(vUv.y * 8.0) - 0.5));
      float grid = max(gxLine, gyLine);
      vec3 irDiag = color * 0.35 + vec3(0.42, 0.76, 0.90) * grid * 0.24 + vec3(0.86, 0.28, 0.46) * (cR * activeCaustic * 0.28);
      color = mix(color, irDiag, clamp(uIrMode, 0.0, 1.0));
    }

    // Crisp perimeter fade to tensioned scrim frame
    float rim =
      smoothstep(0.0, 0.045, vUv.x) * smoothstep(0.0, 0.045, 1.0 - vUv.x) *
      smoothstep(0.0, 0.055, vUv.y) * smoothstep(0.0, 0.055, 1.0 - vUv.y);

    float causticLum = (cR + cG + cB) * 0.333;
    float alpha = (0.11 + 0.38 * smoothstep(0.22, 0.94, heat) + causticLum * 0.42 * activeCaustic + 0.08 * flux) * rim;
    alpha = mix(alpha, max(alpha * 0.65, 0.14 * rim), clamp(uIrMode, 0.0, 1.0));

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.74));
  }
`;

// =========================================================================
// 5. 18 MM FTIR CLEAR TABLETOP & 850 NM INFRARED EDGE INJECTION + FIDUCIALS
// =========================================================================

export const REAL_FTIR_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const REAL_FTIR_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIrMode;
  uniform vec4 uPucks[6];
  uniform int uPuckCount;
  uniform float uTableW;
  uniform float uTableD;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  // Smooth circular fiducial dot helper in exact metric meters
  float fidDot(vec2 d, vec2 offset, float radius) {
    float dist = length(d - offset);
    return 1.0 - smoothstep(radius * 0.55, radius * 1.45, dist);
  }

  void main() {
    // Symmetric metric distance inward from all 4 beveled slab edges
    float edgeX = min(vUv.x, 1.0 - vUv.x) * uTableW;
    float edgeZ = min(vUv.y, 1.0 - vUv.y) * uTableD;
    float edgeMeters = min(edgeX, edgeZ);

    // Subtle physical glass bevel catch visible even in normal gallery lighting
    float glassBevel = exp(-edgeMeters * 110.0);

    // 850 nm edge-injected LED strip array along all 4 perimeter bevels (SMD pitch ~32 mm)
    float ledRippleX = 0.84 + 0.16 * cos(vWorldPos.x * 196.35);
    float ledRippleZ = 0.84 + 0.16 * cos(vWorldPos.z * 196.35);
    float ledEmitter = edgeX < edgeZ ? ledRippleZ : ledRippleX;

    // Total Internal Reflection (TIR) infrared attenuation inward across 18 mm acrylic slab
    float irStrip = exp(-edgeMeters * 68.0) * ledEmitter;
    float irTirWave = exp(-edgeMeters * 3.4) * (0.94 + 0.06 * sin(edgeMeters * 44.0 - uTime * 2.2));
    float irBulk = 0.06 + 0.34 * irTirWave;

    // Accumulate optical contact rings & 5-dot asymmetric micro-fiducials beneath each placed puck
    float normalBevelSum = 0.0;
    float irRingSum = 0.0;
    float irPadFillSum = 0.0;
    float irDotSum = 0.0;
    float irLevRingSum = 0.0;

    for (int i = 0; i < 6; i++) {
      if (i >= uPuckCount) break;
      vec4 pk = uPucks[i];
      float strength = clamp(pk.z, 0.0, 1.0);
      float leverage = clamp(pk.w, 0.0, 1.0);

      // Exact world-meter alignment immune to UV flip or aspect ratio stretch
      vec2 puckXZ = vec2((pk.x - 0.5) * uTableW, (pk.y - 0.5) * uTableD);
      vec2 delta = vWorldPos.xz - puckXZ;
      float r = length(delta);

      // Normal gallery mode: whisper-subtle glass optical bevel contact glint right around puck rim
      float rimD = (r - 0.060) / 0.0055;
      float subtleRim = exp(-rimD * rimD) * strength;
      float subtleCore = (1.0 - smoothstep(0.0, 0.056, r)) * 0.16 * strength;
      normalBevelSum += subtleRim + subtleCore;

      // IR inspection mode: brilliant frustrated total internal reflection contact signature
      // Outer Shore-20A silicone contact ring (radius ~0.056 m)
      float cRingD = (r - 0.056) / 0.0046;
      float cHaloD = (r - 0.056) / 0.014;
      float contactRing = exp(-cRingD * cRingD) * strength;
      float contactHalo = exp(-cHaloD * cHaloD) * 0.34 * strength;
      irRingSum += contactRing + contactHalo;

      // Soft frustrated contact scatter across silicone pad footprint
      float padMask = 1.0 - smoothstep(0.048, 0.058, r);
      irPadFillSum += padMask * 0.24 * strength;

      // 5-dot asymmetric micro-fiducial constellation (1 center datum + 4 unique orientation dots)
      float baseAng = float(i) * 1.18 + 0.35;
      vec2 p1 = vec2(cos(baseAng),          sin(baseAng))          * 0.027;
      vec2 p2 = vec2(cos(baseAng + 1.42),   sin(baseAng + 1.42))   * 0.027;
      vec2 p3 = vec2(cos(baseAng + 2.95),   sin(baseAng + 2.95))   * 0.027;
      vec2 p4 = vec2(cos(baseAng + 4.65),   sin(baseAng + 4.65))   * 0.036; // orientation key dot

      float d0 = fidDot(delta, vec2(0.0, 0.0), 0.0045);
      float d1 = fidDot(delta, p1, 0.0040);
      float d2 = fidDot(delta, p2, 0.0040);
      float d3 = fidDot(delta, p3, 0.0040);
      float d4 = fidDot(delta, p4, 0.0046);
      float dots = clamp(d0 + d1 + d2 + d3 + d4, 0.0, 1.0) * strength;
      irDotSum += dots;

      // Outer diagnostic coupling / leverage ring visible only in IR vision mode
      float levD = (r - 0.072) / 0.0022;
      float levRing = exp(-levD * levD) * (0.28 + 0.72 * leverage) * strength;
      irLevRingSum += levRing;
    }

    // Normal gallery glass mode (uIrMode <= 0.01): ultra-restrained museum glass edge & puck bevel glint
    vec3 normalCol = vec3(0.84, 0.89, 0.94) * (glassBevel * 0.14 + normalBevelSum * 0.26);
    float normalAlpha = clamp(glassBevel * 0.055 + normalBevelSum * 0.16, 0.0, 0.26);

    // 850 nm FTIR infrared mode: deep crimson-magenta internal TIR (#d93860) + blazing frustrated contact dots
    vec3 irCrimson = vec3(0.851, 0.220, 0.376); // #d93860
    vec3 irBright  = vec3(1.000, 0.560, 0.690);
    vec3 irCoreW   = vec3(1.000, 0.900, 0.930);
    vec3 irCyan    = vec3(0.540, 0.860, 0.980);

    vec3 irCol = irCrimson * (irBulk * 0.55 + irStrip * 1.15 + irPadFillSum * 0.90);
    irCol += irBright * (irRingSum * 0.95);
    irCol += irCoreW  * (irDotSum * 1.45);
    irCol += irCyan   * (irLevRingSum * 0.75);

    float irAlpha = clamp(
      irBulk * 0.34 +
      irStrip * 0.68 +
      irPadFillSum * 0.42 +
      irRingSum * 0.82 +
      irDotSum * 0.95 +
      irLevRingSum * 0.52,
      0.0,
      0.96
    );

    float m = clamp(uIrMode, 0.0, 1.0);
    vec3 finalCol = mix(normalCol, irCol, m);
    float finalAlpha = mix(normalAlpha, irAlpha, m);

    gl_FragColor = vec4(finalCol, finalAlpha);
  }
`;

// =========================================================================
// 6. REALISTIC INDIRECT FLOOR BOUNCE SPILL AROUND RECESSED PLINTH SHADOW GAP
// =========================================================================

export const REAL_FLOOR_SPILL_VERT = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const REAL_FLOOR_SPILL_FRAG = /* glsl */ `
  uniform sampler2D uFieldTex;
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;

    // Wide indirect bounce blur sampling from vitrine interior thermal field
    vec2 tableUv = clamp((vUv - 0.14) / 0.72, 0.0, 1.0);
    vec2 bOff = vec2(0.06, 0.08);
    vec4 fC = texture2D(uFieldTex, tableUv);
    vec4 fL = texture2D(uFieldTex, clamp(tableUv - vec2(bOff.x, 0.0), 0.0, 1.0));
    vec4 fR = texture2D(uFieldTex, clamp(tableUv + vec2(bOff.x, 0.0), 0.0, 1.0));
    vec4 fD = texture2D(uFieldTex, clamp(tableUv - vec2(0.0, bOff.y), 0.0, 1.0));
    vec4 fU = texture2D(uFieldTex, clamp(tableUv + vec2(0.0, bOff.y), 0.0, 1.0));
    vec4 f = (fC * 2.0 + fL + fR + fD + fU) / 6.0;

    // Smooth outer radial decay across poured concrete floor
    float dist = length(centered * vec2(0.92, 1.12));
    float outerFalloff = smoothstep(1.0, 0.16, dist);

    // Subtle occlusion shadow directly under the 140 mm recessed mechanical bay shadow gap
    float boxMax = max(abs(centered.x), abs(centered.y));
    float underPlinthMask = smoothstep(0.28, 0.62, boxMax) * 0.66 + 0.34;

    float shimmer = 0.95 + 0.05 * sin(uTime * 1.15 + vUv.x * 7.5 + vUv.y * 6.0);
    float energy = clamp(f.r + f.a * 0.25, 0.0, 1.0);

    vec3 col = mix(vec3(0.20, 0.17, 0.14), vec3(0.92, 0.76, 0.54), smoothstep(0.22, 0.90, energy));
    float alpha = outerFalloff * outerFalloff * underPlinthMask * (0.045 + 0.175 * energy) * shimmer;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.32));
  }
`;
