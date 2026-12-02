// written by pi (openrouter/google/gemini-4-neon) in session with Bobby, 30.11.26. not Bobby's code.
// high-realism physical-reality 3D installation: 10 inspectable hardware subsystems, real 35-pin
// mechanical actuation, straight-line Tyndall haze optics, 850 nm FTIR inspection, cutaway & exploded views.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import {
  NX,
  NY,
  TABLE_W,
  TABLE_D,
  SADDLES,
  uvToWorld,
  worldToUv,
  buildMorphology,
} from './map.js';
import {
  RealitySimulation,
  HAZE_COUNT,
  ACT_COUNT,
  ACT_MAX_STROKE_MM,
} from './sim.js';
import { createGalleryEnvMap, createPbrMaterials } from './materials.js';
import {
  REAL_FABRIC_VERT,
  REAL_FABRIC_FRAG,
  REAL_HAZE_VERT,
  REAL_HAZE_FRAG,
  REAL_CONE_VERT,
  REAL_CONE_FRAG,
  REAL_CANOPY_VERT,
  REAL_CANOPY_FRAG,
  REAL_FTIR_VERT,
  REAL_FTIR_FRAG,
  REAL_FLOOR_SPILL_VERT,
  REAL_FLOOR_SPILL_FRAG,
} from './shaders.js';
import { SUBSYSTEMS } from './realityData.js';
import { RealityInspector } from './inspector.js';
import { RealityAudio } from './audio.js';

// Physical installation dimensions matching DESIGN_CONTRACT.md (meters, Y-up)
const Y_FLOOR       = 0.00;
const Y_BAY_BOT     = 0.14;
const Y_PLINTH      = 0.28;
const Y_FABRIC_BASE = 0.355;
const Y_GLASS       = 0.86;
const Y_CANOPY      = 1.78;
const Y_GANTRY      = 2.68;
const FRAME_W       = TABLE_W + 0.12; // 2.40 m
const FRAME_D       = TABLE_D + 0.12; // 1.60 m
const BAY_W         = TABLE_W - 0.04; // recessed shadow-gap mechanical chassis
const BAY_D         = TABLE_D - 0.04;

const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07080b);
scene.fog = new THREE.FogExp2(0x07080b, 0.058);

// High-realism gallery environment map & PBR materials
const envMap = createGalleryEnvMap(renderer);
scene.environment = envMap;
const mats = createPbrMaterials(envMap);

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 45);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 0.55;
controls.maxDistance = 10.5;

const CAM_PRESETS = {
  visitor: { pos: new THREE.Vector3(0.18, 1.46, 2.38), target: new THREE.Vector3(0.0, 0.86, -0.06) },
  diorama: { pos: new THREE.Vector3(2.55, 2.34, 2.75), target: new THREE.Vector3(0.0, 0.96, 0.0) },
  section: { pos: new THREE.Vector3(0.06, 0.64, 2.15), target: new THREE.Vector3(0.0, 0.58, 0.0) },
  chassis: { pos: new THREE.Vector3(1.52, 0.46, 1.72), target: new THREE.Vector3(0.0, 0.24, 0.0) },
};
let camTween = null;

function flyCamera(pos, target, instant = false) {
  const toPos = pos instanceof THREE.Vector3 ? pos.clone() : new THREE.Vector3(...pos);
  const toTgt = target instanceof THREE.Vector3 ? target.clone() : new THREE.Vector3(...target);
  if (instant) {
    camera.position.copy(toPos);
    controls.target.copy(toTgt);
    controls.update();
    camTween = null;
  } else {
    camTween = {
      fromPos: camera.position.clone(),
      toPos,
      fromTarget: controls.target.clone(),
      toTarget: toTgt,
      t: 0,
    };
  }
}

function setCameraPreset(mode, instant = false) {
  const p = CAM_PRESETS[mode];
  if (!p) return;
  document.querySelectorAll('.cam-nav button').forEach((b) => {
    b.classList.toggle('is-on', b.dataset.cam === mode);
  });
  flyCamera(p.pos, p.target, instant);
}
setCameraPreset('visitor', true);

// Build morphology, coupled physical simulation, audio
const morph = buildMorphology();
const sim = new RealitySimulation(morph);
const audio = new RealityAudio();

// Live 64x42 RGBA DataTexture streaming physical state -> GLSL
// R = active thermal light-density T, G = 35-pin physical membrane height, B = puck ingression, A = projected routing corridor
const fieldBytes = new Uint8Array(NX * NY * 4);
const fieldTex = new THREE.DataTexture(fieldBytes, NX, NY, THREE.RGBAFormat);
fieldTex.minFilter = THREE.LinearFilter;
fieldTex.magFilter = THREE.LinearFilter;
fieldTex.wrapS = THREE.ClampToEdgeWrapping;
fieldTex.wrapT = THREE.ClampToEdgeWrapping;
fieldTex.needsUpdate = true;

function syncFieldTexture() {
  const N = NX * NY;
  for (let i = 0; i < N; i++) {
    const o = i * 4;
    fieldBytes[o]     = Math.max(0, Math.min(255, Math.round(sim.T[i] * 240)));
    fieldBytes[o + 1] = Math.max(0, Math.min(255, Math.round(sim.membraneH[i] * 255)));
    fieldBytes[o + 2] = Math.max(0, Math.min(255, Math.round(sim.ingress[i] * 255)));
    fieldBytes[o + 3] = Math.max(0, Math.min(255, Math.round(Math.min(1, sim.corridorField[i]) * 255)));
  }
  fieldTex.needsUpdate = true;
}

// Shared vec4[6] puck uniform array (u, v, strength, leverage)
const puckUniformArr = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0));

// Helper: tag an entire subtree so hover/click raycasting knows which of the 10 subsystems it belongs to
const subsystemGroups = new Map(); // id -> THREE.Group[]
const interactiveMeshes = [];      // clickable/hoverable hardware meshes

function tagSubsystem(root, id, interactive = true) {
  if (!subsystemGroups.has(id)) subsystemGroups.set(id, []);
  subsystemGroups.get(id).push(root);
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.subsystemId = id;
      if (interactive) interactiveMeshes.push(obj);
    }
  });
}

// =========================================================================
// 1. ARCHITECTURAL GALLERY ROOM & MUSEUM LIGHTING
// =========================================================================
const ambLight = new THREE.AmbientLight(0x282c36, 0.92);
scene.add(ambLight);

const hemiLight = new THREE.HemisphereLight(0x3a4152, 0x121110, 0.55);
scene.add(hemiLight);

// Primary gallery architectural ceiling wash (casts crisp soft shadows)
const gallerySpot = new THREE.SpotLight(0xf3ece0, 4.8, 14, Math.PI * 0.42, 0.78, 1.35);
gallerySpot.position.set(1.2, 4.4, 1.5);
gallerySpot.target.position.set(0, 0.5, 0);
gallerySpot.castShadow = true;
gallerySpot.shadow.mapSize.set(512, 512);
gallerySpot.shadow.bias = -0.0005;
scene.add(gallerySpot);
scene.add(gallerySpot.target);

// Cool architectural raking fill from back-left to catch steel/brass bevels & glass edges
const rakingLight = new THREE.DirectionalLight(0x7c93b5, 0.78);
rakingLight.position.set(-3.8, 2.8, -2.6);
scene.add(rakingLight);

// Dynamic interior thermal chamber bounce light
const chamberLight = new THREE.PointLight(0xffd79e, 1.8, 6.0, 1.5);
chamberLight.position.set(0, 0.62, 0);
scene.add(chamberLight);

// Subtle under-plinth service light (illuminates mechanical bay brightly when in cutaway/exploded!)
const bayServiceLight = new THREE.PointLight(0xcfe0f5, 0.0, 4.0, 1.4);
bayServiceLight.position.set(0.35, 0.22, 0.95);
scene.add(bayServiceLight);

// Poured architectural concrete floor + dark matte concrete gallery room enclosure
const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), mats.floorMat);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.position.y = Y_FLOOR;
floorMesh.receiveShadow = true;
scene.add(floorMesh);

// Subtle dark architectural gallery walls (~12m x 9m room) so the installation inhabits a real museum room
const wallMat = new THREE.MeshStandardMaterial({
  color: 0x0c0d11,
  roughness: 0.93,
  metalness: 0.04,
  envMap,
  envMapIntensity: 0.25,
});
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.2), wallMat);
backWall.position.set(0, 2.6, -4.6);
scene.add(backWall);

const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), wallMat);
leftWall.rotation.y = Math.PI / 2;
leftWall.position.set(-5.6, 2.6, 0.5);
scene.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), wallMat);
rightWall.rotation.y = -Math.PI / 2;
rightWall.position.set(5.6, 2.6, 0.5);
scene.add(rightWall);

// Subtle architectural baseboard shadow trim along back wall
const baseboard = new THREE.Mesh(new THREE.BoxGeometry(14, 0.09, 0.02), mats.steelMat);
baseboard.position.set(0, 0.045, -4.58);
scene.add(baseboard);

// Indirect warm floor bounce beneath the recessed shadow-gap chassis
const floorSpillMat = new THREE.ShaderMaterial({
  vertexShader: REAL_FLOOR_SPILL_VERT,
  fragmentShader: REAL_FLOOR_SPILL_FRAG,
  uniforms: {
    uFieldTex: { value: fieldTex },
    uTime: { value: 0 },
  },
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const floorSpill = new THREE.Mesh(new THREE.PlaneGeometry(TABLE_W * 1.65, TABLE_D * 1.75), floorSpillMat);
floorSpill.rotation.x = -Math.PI / 2;
floorSpill.position.y = Y_FLOOR + 0.003;
scene.add(floorSpill);

// =========================================================================
// 2. LAYER GROUPS FOR SMOOTH EXPLODED / CUTAWAY / GALLERY TRANSITIONS
// =========================================================================
const layerCompute   = new THREE.Group();
const layerActuators = new THREE.Group();
const layerPlinth    = new THREE.Group();
const layerSilk      = new THREE.Group();
const layerChamber   = new THREE.Group();
const layerGlass     = new THREE.Group();
const layerPucks     = new THREE.Group();
const layerScrim     = new THREE.Group();
const layerIrVision  = new THREE.Group();
const layerRig       = new THREE.Group();

scene.add(
  layerCompute,
  layerActuators,
  layerPlinth,
  layerSilk,
  layerChamber,
  layerGlass,
  layerPucks,
  layerScrim,
  layerIrVision,
  layerRig
);

// Target vertical explode displacements (meters) when in `exploded` mode
const EXPLODE_OFFSETS = [
  { group: layerCompute,   y:  0.00 },
  { group: layerActuators, y:  0.03 },
  { group: layerPlinth,    y:  0.26 },
  { group: layerSilk,      y:  0.42 },
  { group: layerChamber,   y:  0.60 },
  { group: layerGlass,     y:  0.84 },
  { group: layerPucks,     y:  0.84 },
  { group: layerScrim,     y:  0.92 },
  { group: layerIrVision,  y:  0.96 },
  { group: layerRig,       y:  0.96 },
];

// =========================================================================
// SUBSYSTEM 10: STRUCTURAL FRAME, COMPUTE CORE, UMBILICAL & HAPTIC SHAKERS
// =========================================================================
const legH = Y_GLASS - 0.018;
const legGeo = new THREE.BoxGeometry(0.04, legH, 0.04);
const footGeo = new THREE.CylinderGeometry(0.026, 0.028, 0.016, 16);
const legCoords = [
  [-FRAME_W / 2 + 0.022, -FRAME_D / 2 + 0.022], // back-left = umbilical conduit leg!
  [ FRAME_W / 2 - 0.022, -FRAME_D / 2 + 0.022],
  [-FRAME_W / 2 + 0.022,  FRAME_D / 2 - 0.022],
  [ FRAME_W / 2 - 0.022,  FRAME_D / 2 - 0.022],
];

const frameSub = new THREE.Group();
for (let i = 0; i < legCoords.length; i++) {
  const [lx, lz] = legCoords[i];
  const leg = new THREE.Mesh(legGeo, mats.steelMat);
  leg.position.set(lx, legH / 2 + 0.008, lz);
  leg.castShadow = true;
  leg.receiveShadow = true;
  frameSub.add(leg);

  const foot = new THREE.Mesh(footGeo, mats.brassMat);
  foot.position.set(lx, 0.008, lz);
  frameSub.add(foot);
}

// Low-profile architectural floor umbilical cable ramp exiting back-left hollow steel leg
const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 1.35), mats.rubberCableMat);
ramp.position.set(legCoords[0][0], 0.012, legCoords[0][1] - 0.68);
ramp.receiveShadow = true;
frameSub.add(ramp);

// Perimeter steel lower tie-rails (supports the 4 Dayton Audio TT25-8 bass shakers)
const railFB = new THREE.BoxGeometry(FRAME_W - 0.04, 0.028, 0.028);
const railLR = new THREE.BoxGeometry(0.028, 0.028, FRAME_D - 0.04);
const rF = new THREE.Mesh(railFB, mats.steelMat); rF.position.set(0, Y_BAY_BOT,  FRAME_D / 2 - 0.022);
const rB = new THREE.Mesh(railFB, mats.steelMat); rB.position.set(0, Y_BAY_BOT, -FRAME_D / 2 + 0.022);
const rL = new THREE.Mesh(railLR, mats.steelMat); rL.position.set(-FRAME_W / 2 + 0.022, Y_BAY_BOT, 0);
const rR = new THREE.Mesh(railLR, mats.steelMat); rR.position.set( FRAME_W / 2 - 0.022, Y_BAY_BOT, 0);
frameSub.add(rF, rB, rL, rR);

// 4 x Dayton Audio TT25-8 puck tactile bass shakers bolted symmetrically under the steel sub-frame
const shakerGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.028, 24);
const shakerCapGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.005, 24);
const shakerPos = [
  [ 0.0,  Y_BAY_BOT - 0.018,  FRAME_D / 2 - 0.08],
  [ 0.0,  Y_BAY_BOT - 0.018, -FRAME_D / 2 + 0.08],
  [-FRAME_W / 2 + 0.08, Y_BAY_BOT - 0.018, 0.0],
  [ FRAME_W / 2 - 0.08, Y_BAY_BOT - 0.018, 0.0],
];
for (const [sx, sy, sz] of shakerPos) {
  const sh = new THREE.Mesh(shakerGeo, mats.aluminumMat);
  sh.position.set(sx, sy, sz);
  const cap = new THREE.Mesh(shakerCapGeo, mats.brassMat);
  cap.position.set(sx, sy - 0.015, sz);
  frameSub.add(sh, cap);
}

// Compute Core (Jetson Orin Nano box + Teensy 4.1 PCB + Mean Well 24V 15A PSU) in back-left of bay
const jetsonBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.16), mats.aluminumMat);
jetsonBox.position.set(-0.78, Y_BAY_BOT + 0.048, -0.44);
frameSub.add(jetsonBox);

const psuBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.058, 0.14), mats.steelMat);
psuBox.position.set(-0.78, Y_BAY_BOT + 0.048, -0.22);
frameSub.add(psuBox);

const teensyPcb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.09), mats.pcbMat);
teensyPcb.position.set(-0.52, Y_BAY_BOT + 0.032, -0.34);
frameSub.add(teensyPcb);

// Color-coded braided physical wiring looms (24V amber, RS-485 cyan, IR crimson) -> back-left umbilical leg
function addCable(points, colorHex, radius = 0.0055) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 24, radius, 6, false),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.72, metalness: 0.15 })
  );
  frameSub.add(tube);
}
// 24V power bus (warm amber) PSU -> 5 actuator rows
addCable([
  [-0.78, Y_BAY_BOT + 0.04, -0.22],
  [-0.65, Y_BAY_BOT + 0.025, 0.0],
  [-0.65, Y_BAY_BOT + 0.025, 0.45],
  [ 0.65, Y_BAY_BOT + 0.025, 0.45],
], 0xb87832, 0.006);
// RS-485 differential control chain (slate cyan) Teensy -> driver PCBs
addCable([
  [-0.52, Y_BAY_BOT + 0.035, -0.34],
  [-0.25, Y_BAY_BOT + 0.028, -0.34],
  [ 0.45, Y_BAY_BOT + 0.028, -0.34],
  [ 0.45, Y_BAY_BOT + 0.028,  0.34],
], 0x457c9e, 0.0045);
// Umbilical trunk into back-left hollow steel leg
addCable([
  [-0.78, Y_BAY_BOT + 0.04, -0.44],
  [legCoords[0][0] + 0.02, Y_BAY_BOT + 0.04, legCoords[0][1] + 0.04],
  [legCoords[0][0], Y_BAY_BOT + 0.03, legCoords[0][1]],
], 0x1a1c20, 0.011);

tagSubsystem(frameSub, 'compute_haptics', true);
layerCompute.add(frameSub);

// =========================================================================
// SUBSYSTEM 09: RECESSED 140 MM MECHANICAL ACTUATOR BAY (35 STEPPERS + HAZE PLENUM)
// =========================================================================
const baySub = new THREE.Group();

// Bottom structural tray pan
const bayPan = new THREE.Mesh(new THREE.BoxGeometry(BAY_W, 0.012, BAY_D), mats.aluminumMat);
bayPan.position.y = Y_BAY_BOT + 0.006;
bayPan.receiveShadow = true;
baySub.add(bayPan);

// Removable shadow-gap chassis access skirts (fade cleanly away in `cutaway` mode!)
const skirtH = Y_PLINTH - Y_BAY_BOT;
const skirtMat = mats.aluminumMat.clone();
skirtMat.transparent = true;
skirtMat.opacity = 1.0;

const skirtF = new THREE.Mesh(new THREE.BoxGeometry(BAY_W, skirtH, 0.012), skirtMat);
skirtF.position.set(0, Y_BAY_BOT + skirtH / 2, BAY_D / 2);
const skirtB = new THREE.Mesh(new THREE.BoxGeometry(BAY_W, skirtH, 0.012), skirtMat);
skirtB.position.set(0, Y_BAY_BOT + skirtH / 2, -BAY_D / 2);
const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.012, skirtH, BAY_D), skirtMat);
skirtL.position.set(-BAY_W / 2, Y_BAY_BOT + skirtH / 2, 0);
const skirtR = new THREE.Mesh(new THREE.BoxGeometry(0.012, skirtH, BAY_D), skirtMat);
skirtR.position.set( BAY_W / 2, Y_BAY_BOT + skirtH / 2, 0);
const chassisSkirts = [skirtF, skirtB, skirtL, skirtR];
baySub.add(...chassisSkirts);

// 5 Daisy-chained TMC2209 RS-485 Driver PCBs (1 per row of 7 actuators)
for (let r = 0; r < 5; r++) {
  const v = 0.14 + (r / 4) * 0.72;
  const { z } = uvToWorld(0.5, v);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W * 0.72, 0.008, 0.042), mats.pcbMat);
  pcb.position.set(0, Y_BAY_BOT + 0.024, z + 0.055);
  baySub.add(pcb);
}

// 35 real animated micro-stepper winch bodies + copper accents + telescoping carbon push-rods + brass tips!
const motorBodyGeo = new THREE.BoxGeometry(0.032, 0.044, 0.032);
const motorCoilGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.018, 12);
const rodGeo = new THREE.CylinderGeometry(0.0022, 0.0022, 0.28, 8);
rodGeo.translate(0, -0.14, 0); // top of rod sits cleanly at local y = 0 (underside of silk!)
const tipGeo = new THREE.SphereGeometry(0.0055, 10, 8);

const rodMeshes = [];
const tipMeshes = [];
for (const act of sim.actuators) {
  const motor = new THREE.Mesh(motorBodyGeo, mats.steelMat);
  motor.position.set(act.x, Y_BAY_BOT + 0.048, act.z);
  baySub.add(motor);

  const coil = new THREE.Mesh(motorCoilGeo, mats.copperCoilMat);
  coil.position.set(act.x, Y_BAY_BOT + 0.078, act.z);
  baySub.add(coil);

  // Live animated carbon push-rod + satin brass dome tip touching the actuated silk membrane
  const rod = new THREE.Mesh(rodGeo, mats.steelMat);
  rod.position.set(act.x, Y_FABRIC_BASE, act.z);
  baySub.add(rod);
  rodMeshes.push(rod);

  const tip = new THREE.Mesh(tipGeo, mats.brassMat);
  tip.position.set(act.x, Y_FABRIC_BASE, act.z);
  baySub.add(tip);
  tipMeshes.push(tip);
}

// Front-right Ultrasonic Micro-Haze Plenum Box + dual 40mm intake fan rings
const hazePlenum = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.16), mats.steelMat);
hazePlenum.position.set(0.84, Y_BAY_BOT + 0.055, 0.48);
baySub.add(hazePlenum);
for (const fx of [0.78, 0.90]) {
  const fan = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 8, 20), mats.brassMat);
  fan.position.set(fx, Y_BAY_BOT + 0.055, 0.562);
  baySub.add(fan);
}

tagSubsystem(baySub, 'actuator_bay', true);
layerActuators.add(baySub);

// =========================================================================
// SUBSYSTEM 08: CNC MATTE BASALT-RESIN URBAN RELIEF + PTFE GUIDE BORES
// =========================================================================
const plinthSub = new THREE.Group();

// Anodized perforated aluminum deck plate resting at Y_PLINTH
const deckMesh = new THREE.Mesh(new THREE.BoxGeometry(FRAME_W - 0.04, 0.018, FRAME_D - 0.04), mats.aluminumMat);
deckMesh.position.y = Y_PLINTH - 0.009;
deckMesh.receiveShadow = true;
plinthSub.add(deckMesh);

// CNC-milled matte dark basalt architectural massing blocks (InstancedMesh)
const blockGeo = new THREE.BoxGeometry(1, 1, 1);
const blockMesh = new THREE.InstancedMesh(blockGeo, mats.basaltMat, morph.blocks.length);
blockMesh.castShadow = true;
blockMesh.receiveShadow = true;
const dummy = new THREE.Object3D();
const tmpCol = new THREE.Color();
morph.blocks.forEach((b, idx) => {
  dummy.position.set(b.x, Y_PLINTH + b.h / 2, b.z);
  dummy.rotation.set(0, b.rotY, 0);
  dummy.scale.set(b.w, b.h, b.d);
  dummy.updateMatrix();
  blockMesh.setMatrixAt(idx, dummy.matrix);
  const s = 0.78 + (b.h / 0.14) * 0.34;
  tmpCol.setRGB(s, s * 0.98, s * 0.95);
  blockMesh.setColorAt(idx, tmpCol);
});
blockMesh.instanceMatrix.needsUpdate = true;
if (blockMesh.instanceColor) blockMesh.instanceColor.needsUpdate = true;
plinthSub.add(blockMesh);

// 35 precision machined satin-brass PTFE guide-bore ferrules flush with the deck
const ferruleGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.006, 12);
const ferruleMesh = new THREE.InstancedMesh(ferruleGeo, mats.brassMat, ACT_COUNT);
sim.actuators.forEach((act, idx) => {
  dummy.position.set(act.x, Y_PLINTH + 0.003, act.z);
  dummy.rotation.set(0, 0, 0);
  dummy.scale.set(1, 1, 1);
  dummy.updateMatrix();
  ferruleMesh.setMatrixAt(idx, dummy.matrix);
});
ferruleMesh.instanceMatrix.needsUpdate = true;
plinthSub.add(ferruleMesh);

tagSubsystem(plinthSub, 'urban_plinth', true);
layerPlinth.add(plinthSub);

// =========================================================================
// SUBSYSTEM 07: 35-NODE ACTUATED TRANSLUCENT SILK-ORGANZA MEMBRANE
// =========================================================================
const silkSub = new THREE.Group();
const fabricGeo = new THREE.PlaneGeometry(TABLE_W, TABLE_D, 96, 64);
fabricGeo.rotateX(-Math.PI / 2);
{
  const uv = fabricGeo.attributes.uv;
  const pos = fabricGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, pos.getX(i) / TABLE_W + 0.5, pos.getZ(i) / TABLE_D + 0.5);
  }
  uv.needsUpdate = true;
}
const fabricMat = new THREE.ShaderMaterial({
  vertexShader: REAL_FABRIC_VERT,
  fragmentShader: REAL_FABRIC_FRAG,
  uniforms: {
    uFieldTex: { value: fieldTex },
    uTime: { value: 0 },
    uTableW: { value: TABLE_W },
    uTableD: { value: TABLE_D },
    uLensMode: { value: 0 },
    uIrMode: { value: 0 },
  },
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const fabricMesh = new THREE.Mesh(fabricGeo, fabricMat);
fabricMesh.position.y = Y_FABRIC_BASE;
fabricMesh.renderOrder = 2;
silkSub.add(fabricMesh);

// Recessed perimeter spring-tension wire framing the silk organza
const silkWire = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(TABLE_W, 0.002, TABLE_D)),
  new THREE.LineBasicMaterial({ color: 0x69645a, transparent: true, opacity: 0.45 })
);
silkWire.position.y = Y_FABRIC_BASE;
silkSub.add(silkWire);

tagSubsystem(silkSub, 'actuated_silk', true);
layerSilk.add(silkSub);

// =========================================================================
// SUBSYSTEM 06: SEALED LOW-IRON VITRINE CHAMBER + PHYSICALLY HONEST TYNDALL HAZE
// =========================================================================
const chamberSub = new THREE.Group();
const chamberH = Y_GLASS - Y_PLINTH - 0.018;
const chamberY = Y_PLINTH + chamberH / 2;

const frontGlassMat = mats.glassPaneMat.clone();
const paneFB = new THREE.PlaneGeometry(FRAME_W - 0.04, chamberH);
const paneLR = new THREE.PlaneGeometry(FRAME_D - 0.04, chamberH);

const glassWallF = new THREE.Mesh(paneFB, frontGlassMat);
glassWallF.position.set(0, chamberY, FRAME_D / 2 - 0.012);
const glassWallB = new THREE.Mesh(paneFB, mats.glassPaneMat);
glassWallB.position.set(0, chamberY, -FRAME_D / 2 + 0.012);
const glassWallL = new THREE.Mesh(paneLR, mats.glassPaneMat);
glassWallL.rotation.y = Math.PI / 2;
glassWallL.position.set(-FRAME_W / 2 + 0.012, chamberY, 0);
const glassWallR = new THREE.Mesh(paneLR, mats.glassPaneMat);
glassWallR.rotation.y = Math.PI / 2;
glassWallR.position.set( FRAME_W / 2 - 0.012, chamberY, 0);

// Crisp beveled optical side-seam edges
const chamberWire = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(FRAME_W - 0.024, chamberH, FRAME_D - 0.024)),
  new THREE.LineBasicMaterial({ color: 0xcbd5e0, transparent: true, opacity: 0.22 })
);
chamberWire.position.y = chamberY;

// Make side walls hoverable/clickable (front glass non-blocking when placing pucks from top)
chamberSub.add(glassWallF, glassWallB, glassWallL, glassWallR, chamberWire);
tagSubsystem(chamberSub, 'hazed_chamber', true);
// Remove front/side huge glass panes from raycasting when in gallery mode? No—keep corner brackets + back/side panes clickable while keeping glassTop priority clean!
layerChamber.add(chamberSub);

// 2,800 Physically Honest Tyndall Haze Aerosols (DARK outside beams; illuminated strictly inside straight-line cones!)
const hazeGeo = new THREE.BufferGeometry();
const hzPos = new Float32Array(HAZE_COUNT * 3);
const hzSize = new Float32Array(HAZE_COUNT);
const hzPhase = new Float32Array(HAZE_COUNT);
hazeGeo.setAttribute('position', new THREE.BufferAttribute(hzPos, 3));
hazeGeo.setAttribute('aSize', new THREE.BufferAttribute(hzSize, 1));
hazeGeo.setAttribute('aPhase', new THREE.BufferAttribute(hzPhase, 1));

const hazeMat = new THREE.ShaderMaterial({
  vertexShader: REAL_HAZE_VERT,
  fragmentShader: REAL_HAZE_FRAG,
  uniforms: {
    uFieldTex: { value: fieldTex },
    uTime: { value: 0 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uHazeDensity: { value: sim.hazeDensity },
    uTableW: { value: TABLE_W },
    uTableD: { value: TABLE_D },
    uYPlinth: { value: Y_PLINTH },
    uYGlass: { value: Y_GLASS },
    uPucks: { value: puckUniformArr },
    uPuckCount: { value: 0 },
  },
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const hazePoints = new THREE.Points(hazeGeo, hazeMat);
hazePoints.renderOrder = 3;
layerChamber.add(hazePoints);

function syncHaze() {
  const hz = sim.haze;
  const yMin = Y_PLINTH + 0.04;
  const ySpan = Y_GLASS - 0.04 - yMin;
  for (let k = 0; k < HAZE_COUNT; k++) {
    const o = k * 3;
    hzPos[o]     = (hz.u[k] - 0.5) * TABLE_W;
    hzPos[o + 1] = yMin + hz.h[k] * ySpan;
    hzPos[o + 2] = (hz.v[k] - 0.5) * TABLE_D;
    hzSize[k] = hz.size[k];
    hzPhase[k] = hz.phase[k];
  }
  hazeGeo.attributes.position.needsUpdate = true;
  hazeGeo.attributes.aSize.needsUpdate = true;
  hazeGeo.attributes.aPhase.needsUpdate = true;
}

// =========================================================================
// SUBSYSTEM 03: 18 MM FTIR CLEAR OPTICAL TABLETOP + 850 NM EDGE LED CHANNEL
// =========================================================================
const glassSub = new THREE.Group();

// 18 mm thick AR-coated clear optical acrylic/Starphire slab
const slabGeo = new THREE.BoxGeometry(FRAME_W + 0.02, 0.018, FRAME_D + 0.02);
const glassSlabMesh = new THREE.Mesh(slabGeo, mats.glassTopMat);
glassSlabMesh.position.y = Y_GLASS - 0.009;
glassSub.add(glassSlabMesh);

// Crisp beveled optical perimeter edge catch
const glassBevelLine = new THREE.LineSegments(
  new THREE.EdgesGeometry(slabGeo),
  new THREE.LineBasicMaterial({ color: 0xeee5d8, transparent: true, opacity: 0.36 })
);
glassBevelLine.position.y = Y_GLASS - 0.009;
glassSub.add(glassBevelLine);

// Machined anodized perimeter 850 nm IR LED edge-injection collar bars (clickable for `ftir_glass`!)
const irCollarMat = mats.aluminumMat.clone();
const ledBarFB = new THREE.BoxGeometry(FRAME_W + 0.045, 0.024, 0.016);
const ledBarLR = new THREE.BoxGeometry(0.016, 0.024, FRAME_D + 0.045);
const lbF = new THREE.Mesh(ledBarFB, irCollarMat); lbF.position.set(0, Y_GLASS - 0.009,  (FRAME_D + 0.03) / 2);
const lbB = new THREE.Mesh(ledBarFB, irCollarMat); lbB.position.set(0, Y_GLASS - 0.009, -(FRAME_D + 0.03) / 2);
const lbL = new THREE.Mesh(ledBarLR, irCollarMat); lbL.position.set(-(FRAME_W + 0.03) / 2, Y_GLASS - 0.009, 0);
const lbR = new THREE.Mesh(ledBarLR, irCollarMat); lbR.position.set( (FRAME_W + 0.03) / 2, Y_GLASS - 0.009, 0);
glassSub.add(lbF, lbB, lbL, lbR);

// Visible 850 nm FTIR optical layer on the glass plane (lights up crimson TIR + contact rings in `ir` mode!)
const ftirGeo = new THREE.PlaneGeometry(TABLE_W, TABLE_D);
ftirGeo.rotateX(-Math.PI / 2);
{
  const uv = ftirGeo.attributes.uv;
  const pos = ftirGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, pos.getX(i) / TABLE_W + 0.5, pos.getZ(i) / TABLE_D + 0.5);
  }
  uv.needsUpdate = true;
}
const ftirMat = new THREE.ShaderMaterial({
  vertexShader: REAL_FTIR_VERT,
  fragmentShader: REAL_FTIR_FRAG,
  uniforms: {
    uTime: { value: 0 },
    uIrMode: { value: 0 },
    uPucks: { value: puckUniformArr },
    uPuckCount: { value: 0 },
    uTableW: { value: TABLE_W },
    uTableD: { value: TABLE_D },
  },
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const ftirPlane = new THREE.Mesh(ftirGeo, ftirMat);
ftirPlane.position.y = Y_GLASS - 0.001;
ftirPlane.renderOrder = 5;
glassSub.add(ftirPlane);

// Tag only the outer machined IR collar bars as clickable `ftir_glass` so clicking the clear glass middle places pucks smoothly!
tagSubsystem(lbF, 'ftir_glass', true);
tagSubsystem(lbB, 'ftir_glass', true);
tagSubsystem(lbL, 'ftir_glass', true);
tagSubsystem(lbR, 'ftir_glass', true);
layerGlass.add(glassSub);

// Invisible raycast plane strictly for placing/sliding optical glass pucks
const glassHitPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(TABLE_W, TABLE_D),
  new THREE.MeshBasicMaterial({ visible: false })
);
glassHitPlane.rotation.x = -Math.PI / 2;
glassHitPlane.position.y = Y_GLASS;
layerGlass.add(glassHitPlane);

// =========================================================================
// SUBSYSTEM 04: WEIGHTED BOROSILICATE OPTICAL GLASS PUCKS + STRAIGHT TYNDALL CONES
// =========================================================================
const prismVisuals = new Map();
const coneLen = Y_GLASS - Y_FABRIC_BASE - 0.02;
const coneGeo = new THREE.CylinderGeometry(0.052, 0.132, coneLen, 32, 16, true);
coneGeo.translate(0, -coneLen * 0.5, 0);

const padGeo    = new THREE.CylinderGeometry(0.054, 0.056, 0.0035, 24);
const bezelGeo  = new THREE.CylinderGeometry(0.060, 0.063, 0.011, 24);
const lensGeo   = new THREE.CylinderGeometry(0.052, 0.058, 0.019, 12);
const crownGeo  = new THREE.CylinderGeometry(0.036, 0.052, 0.007, 12);

function createPuckVisual(prism) {
  const g = new THREE.Group();

  // Shore-20A translucent platinum silicone FTIR coupling pad
  const pad = new THREE.Mesh(padGeo, mats.siliconePadMat);
  pad.position.y = 0.0018;
  g.add(pad);

  // Machined satin blackened-brass lower bezel
  const bezel = new THREE.Mesh(bezelGeo, mats.brassMat);
  bezel.position.y = 0.009;
  bezel.castShadow = true;
  g.add(bezel);

  // Heavy beveled borosilicate optical glass core
  const lens = new THREE.Mesh(lensGeo, mats.puckGlassMat);
  lens.position.y = 0.0235;
  lens.castShadow = true;
  g.add(lens);

  const crown = new THREE.Mesh(crownGeo, mats.puckGlassMat);
  crown.position.y = 0.0365;
  g.add(crown);

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(lensGeo),
    new THREE.LineBasicMaterial({ color: 0xf4ece0, transparent: true, opacity: 0.45 })
  );
  edges.position.copy(lens.position);
  g.add(edges);

  // Forgiving pointer hit target for smooth grabbing/dragging
  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.078, 0.08, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.04;
  hitMesh.userData.prismId = prism.id;
  hitMesh.userData.subsystemId = 'optical_pucks';
  g.add(hitMesh);

  // Physically honest STRAIGHT-LINE refracted Tyndall cone inside the hazed chamber
  const coneMat = new THREE.ShaderMaterial({
    vertexShader: REAL_CONE_VERT,
    fragmentShader: REAL_CONE_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uStrength: { value: 0 },
      uLeverage: { value: 0 },
      uFlux: { value: 0 },
      uHazeDensity: { value: sim.hazeDensity },
      uIrMode: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.position.y = -0.012;
  cone.renderOrder = 4;
  g.add(cone);

  g.traverse((o) => {
    if (o.isMesh && !o.userData.subsystemId) o.userData.subsystemId = 'optical_pucks';
  });

  layerPucks.add(g);
  return { group: g, coneMat, hitMesh };
}

function syncPucksAndActuators(time, irBlend) {
  const activeIds = new Set(sim.prisms.map((p) => p.id));
  for (const [id, vis] of prismVisuals.entries()) {
    if (!activeIds.has(id)) {
      layerPucks.remove(vis.group);
      prismVisuals.delete(id);
    }
  }

  for (let i = 0; i < 6; i++) {
    const pr = sim.prisms[i];
    if (pr) {
      puckUniformArr[i].set(pr.u, pr.v, pr.strength, pr.leverage);
    } else {
      puckUniformArr[i].set(0, 0, 0, 0);
    }
  }
  hazeMat.uniforms.uPuckCount.value = sim.prisms.length;
  ftirMat.uniforms.uPuckCount.value = sim.prisms.length;

  for (const pr of sim.prisms) {
    let vis = prismVisuals.get(pr.id);
    if (!vis) {
      vis = createPuckVisual(pr);
      prismVisuals.set(pr.id, vis);
    }
    const { x, z } = uvToWorld(pr.u, pr.v);
    vis.group.position.set(x, Y_GLASS, z);
    vis.coneMat.uniforms.uTime.value = time;
    vis.coneMat.uniforms.uStrength.value = pr.strength;
    vis.coneMat.uniforms.uLeverage.value = pr.leverage;
    vis.coneMat.uniforms.uFlux.value = pr.fluxLoad;
    vis.coneMat.uniforms.uHazeDensity.value = sim.hazeDensity;
    vis.coneMat.uniforms.uIrMode.value = irBlend;
  }

  // Animate all 35 real mechanical carbon push-rods & brass tips snugly flush UNDERNEATH the actuated silk!
  for (let i = 0; i < ACT_COUNT; i++) {
    const act = sim.actuators[i];
    const hSilk = sim.sampleBilinear(sim.membraneH, act.u, act.v) * 0.165;
    const tipY = Y_FABRIC_BASE + hSilk - 0.011;
    rodMeshes[i].position.y = tipY;
    tipMeshes[i].position.y = tipY;
  }
}

// =========================================================================
// SUBSYSTEM 02: SUSPENDED GERRIETS SHOWTEX TRANSLUCENT CAUSTIC SCRIM
// =========================================================================
const scrimSub = new THREE.Group();
const scrimW = TABLE_W * 1.10; // 2.50 m
const scrimD = TABLE_D * 1.12; // 1.66 m
const scrimGeo = new THREE.PlaneGeometry(scrimW, scrimD, 48, 32);
scrimGeo.rotateX(-Math.PI / 2);
{
  const uv = scrimGeo.attributes.uv;
  const pos = scrimGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, pos.getX(i) / scrimW + 0.5, pos.getZ(i) / scrimD + 0.5);
  }
  uv.needsUpdate = true;
}
const scrimMat = new THREE.ShaderMaterial({
  vertexShader: REAL_CANOPY_VERT,
  fragmentShader: REAL_CANOPY_FRAG,
  uniforms: {
    uFieldTex: { value: fieldTex },
    uTime: { value: 0 },
    uIrMode: { value: 0 },
  },
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
});
const scrimMesh = new THREE.Mesh(scrimGeo, scrimMat);
scrimMesh.position.y = Y_CANOPY;
scrimSub.add(scrimMesh);

// Ultra-slim blackened carbon/aluminum perimeter tension frame + brass corner turnbuckles
const sBarFB = new THREE.BoxGeometry(scrimW + 0.02, 0.014, 0.014);
const sBarLR = new THREE.BoxGeometry(0.014, 0.014, scrimD + 0.02);
const sbF = new THREE.Mesh(sBarFB, mats.aluminumMat); sbF.position.set(0, Y_CANOPY,  scrimD / 2);
const sbB = new THREE.Mesh(sBarFB, mats.aluminumMat); sbB.position.set(0, Y_CANOPY, -scrimD / 2);
const sbL = new THREE.Mesh(sBarLR, mats.aluminumMat); sbL.position.set(-scrimW / 2, Y_CANOPY, 0);
const sbR = new THREE.Mesh(sBarLR, mats.aluminumMat); sbR.position.set( scrimW / 2, Y_CANOPY, 0);
scrimSub.add(sbF, sbB, sbL, sbR);

const wireMat = new THREE.LineBasicMaterial({ color: 0x6f7582, transparent: true, opacity: 0.42 });
for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    const cx = sx * scrimW * 0.5;
    const cz = sz * scrimD * 0.5;
    const turnbuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.045, 8), mats.brassMat);
    turnbuckle.position.set(cx, Y_CANOPY + 0.028, cz);
    scrimSub.add(turnbuckle);

    const wGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(cx, Y_CANOPY + 0.05, cz),
      new THREE.Vector3(cx, Y_GANTRY, cz),
    ]);
    scrimSub.add(new THREE.Line(wGeo, wireMat));
  }
}

tagSubsystem(scrimSub, 'caustic_scrim', true);
layerScrim.add(scrimSub);

// =========================================================================
// SUBSYSTEM 05: DUAL GLOBAL-SHUTTER 850 NM IR VISION CAMERAS + FOV PYRAMIDS
// =========================================================================
const irCamSub = new THREE.Group();
const irFrustums = new THREE.Group();
irFrustums.visible = false;

const camHousingGeo = new THREE.BoxGeometry(0.064, 0.044, 0.058);
const camLensGeo    = new THREE.CylinderGeometry(0.015, 0.017, 0.022, 16);
const rubyLensMat   = new THREE.MeshPhysicalMaterial({
  color: 0x3b0b18,
  emissive: 0x6b1028,
  emissiveIntensity: 0.45,
  roughness: 0.08,
  metalness: 0.1,
  clearcoat: 1.0,
});

for (const cx of [-0.56, 0.56]) {
  const pod = new THREE.Group();
  pod.position.set(cx, Y_GANTRY - 0.14, 0);
  const body = new THREE.Mesh(camHousingGeo, mats.aluminumMat);
  const lens = new THREE.Mesh(camLensGeo, rubyLensMat);
  lens.position.y = -0.028;
  const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8), mats.steelMat);
  mount.position.y = 0.075;
  pod.add(body, lens, mount);
  irCamSub.add(pod);

  // Stereo IR FOV wireframe pyramid projecting down onto the FTIR tabletop
  const apex = new THREE.Vector3(cx, Y_GANTRY - 0.17, 0);
  const xMin = cx < 0 ? -TABLE_W / 2 : -TABLE_W * 0.12;
  const xMax = cx < 0 ?  TABLE_W * 0.12 : TABLE_W / 2;
  const corners = [
    new THREE.Vector3(xMin, Y_GLASS, -TABLE_D / 2),
    new THREE.Vector3(xMax, Y_GLASS, -TABLE_D / 2),
    new THREE.Vector3(xMax, Y_GLASS,  TABLE_D / 2),
    new THREE.Vector3(xMin, Y_GLASS,  TABLE_D / 2),
  ];
  const pts = [];
  for (let k = 0; k < 4; k++) {
    pts.push(apex, corners[k], corners[k], corners[(k + 1) % 4]);
  }
  const fLine = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0xe55278, transparent: true, opacity: 0.42 })
  );
  irFrustums.add(fLine);
}

tagSubsystem(irCamSub, 'ir_vision', true);
layerIrVision.add(irCamSub, irFrustums);

// =========================================================================
// SUBSYSTEM 01: OVERHEAD ALUMINUM GANTRY + DUAL-LAYER LASER PROJECTORS
// =========================================================================
const rigSub = new THREE.Group();
const projFrustums = new THREE.Group();
projFrustums.visible = false;

const trussW = scrimW + 0.16;
const trussD = scrimD + 0.16;
const tBarFB = new THREE.BoxGeometry(trussW, 0.042, 0.042);
const tBarLR = new THREE.BoxGeometry(0.042, 0.042, trussD);
const tbF = new THREE.Mesh(tBarFB, mats.aluminumMat); tbF.position.set(0, Y_GANTRY,  trussD / 2);
const tbB = new THREE.Mesh(tBarFB, mats.aluminumMat); tbB.position.set(0, Y_GANTRY, -trussD / 2);
const tbL = new THREE.Mesh(tBarLR, mats.aluminumMat); tbL.position.set(-trussW / 2, Y_GANTRY, 0);
const tbR = new THREE.Mesh(tBarLR, mats.aluminumMat); tbR.position.set( trussW / 2, Y_GANTRY, 0);
const spine = new THREE.Mesh(new THREE.BoxGeometry(trussW, 0.048, 0.056), mats.steelMat);
spine.position.set(0, Y_GANTRY, 0);
rigSub.add(tbF, tbB, tbL, tbR, spine);

// Ceiling suspension stanchions
for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 10), mats.steelMat);
    drop.position.set(sx * trussW * 0.48, Y_GANTRY + 0.75, sz * trussD * 0.48);
    rigSub.add(drop);
  }
}

// Helper to build a realistic compact laser projector unit
function buildProjector(w, h, d, lensGlowHex) {
  const pg = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.aluminumMat);
  body.castShadow = true;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.028, 20), mats.steelMat);
  collar.position.set(0, -h / 2 - 0.012, 0);
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.032, 20),
    new THREE.MeshBasicMaterial({ color: lensGlowHex })
  );
  glass.rotation.x = Math.PI / 2;
  glass.position.set(0, -h / 2 - 0.027, 0);
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.014, 0.032), mats.steelMat);
  yoke.position.set(0, h / 2 + 0.022, 0);
  pg.add(body, collar, glass, yoke);
  return pg;
}

// Projector A: Central UST Laser Projector (above scrim -> rear-projects caustics onto scrim!)
const projA = buildProjector(0.32, 0.11, 0.24, 0xffe4bd);
projA.position.set(0, Y_GANTRY - 0.09, 0);
rigSub.add(projA);

// Projectors B1 & B2: Dual Opposing Angled Chamber Projectors (anti-shadow stereo onto silk & pucks!)
const projB1 = buildProjector(0.24, 0.09, 0.20, 0xfff0d8);
projB1.position.set(-0.92, Y_GANTRY - 0.12, 0.18);
projB1.rotation.z = 0.34;
const projB2 = buildProjector(0.24, 0.09, 0.20, 0xfff0d8);
projB2.position.set( 0.92, Y_GANTRY - 0.12, -0.18);
projB2.rotation.z = -0.34;
rigSub.add(projB1, projB2);

// Optical throw frustum wireframes (shown in `ir · optics` mode or when `overhead_rig` is focused)
function addFrustum(apex, targetY, w, d, colorHex, opacity = 0.34) {
  const c = [
    new THREE.Vector3(-w / 2, targetY, -d / 2),
    new THREE.Vector3( w / 2, targetY, -d / 2),
    new THREE.Vector3( w / 2, targetY,  d / 2),
    new THREE.Vector3(-w / 2, targetY,  d / 2),
  ];
  const pts = [];
  for (let i = 0; i < 4; i++) pts.push(apex, c[i], c[i], c[(i + 1) % 4]);
  projFrustums.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
    )
  );
}
addFrustum(new THREE.Vector3(0, Y_GANTRY - 0.16, 0), Y_CANOPY, scrimW, scrimD, 0xf2d2a0, 0.36);
addFrustum(new THREE.Vector3(-0.92, Y_GANTRY - 0.18, 0.18), Y_FABRIC_BASE + 0.05, TABLE_W, TABLE_D, 0x8fc6ea, 0.24);
addFrustum(new THREE.Vector3( 0.92, Y_GANTRY - 0.18, -0.18), Y_FABRIC_BASE + 0.05, TABLE_W, TABLE_D, 0x8fc6ea, 0.24);

tagSubsystem(rigSub, 'overhead_rig', true);
layerRig.add(rigSub, projFrustums);

// =========================================================================
// VISITOR SILHOUETTES (SCULPTURAL ARCHITECTURAL SCALE FIGURES)
// =========================================================================
const visitorsGroup = new THREE.Group();
scene.add(visitorsGroup);

function buildVisitorSilhouette() {
  const profile = [
    new THREE.Vector2(0.145, 0.00),
    new THREE.Vector2(0.140, 0.35),
    new THREE.Vector2(0.132, 0.78),
    new THREE.Vector2(0.125, 1.02),
    new THREE.Vector2(0.185, 1.26),
    new THREE.Vector2(0.195, 1.37),
    new THREE.Vector2(0.145, 1.43),
    new THREE.Vector2(0.058, 1.47),
    new THREE.Vector2(0.056, 1.52),
    new THREE.Vector2(0.088, 1.59),
    new THREE.Vector2(0.092, 1.66),
    new THREE.Vector2(0.070, 1.73),
    new THREE.Vector2(0.002, 1.76),
  ];
  const geo = new THREE.LatheGeometry(profile, 28);
  const fig = new THREE.Mesh(geo, mats.visitorMat);
  fig.scale.set(1.0, 1.0, 0.62);
  fig.castShadow = true;
  return fig;
}

const visitorSlots = [
  { pos: new THREE.Vector3(-0.62, 0, -1.24), look: new THREE.Vector3(-0.35, 0.75, 0.0) },
  { pos: new THREE.Vector3( 0.74, 0, -1.22), look: new THREE.Vector3( 0.42, 0.75, 0.0) },
  { pos: new THREE.Vector3( 1.64, 0,  0.18), look: new THREE.Vector3( 0.50, 0.75, 0.1) },
  { pos: new THREE.Vector3(-1.62, 0, -0.10), look: new THREE.Vector3(-0.50, 0.75, 0.0) },
];
const visitorFigures = visitorSlots.map((slot) => {
  const f = buildVisitorSilhouette();
  f.position.copy(slot.pos);
  f.lookAt(slot.look.x, 0, slot.look.z);
  f.visible = false;
  visitorsGroup.add(f);
  return f;
});

let showVisitors = true;
function syncVisitors() {
  visitorsGroup.visible = showVisitors && activeMode === 'gallery';
  if (!visitorsGroup.visible) return;
  const count = Math.min(visitorFigures.length, Math.max(1, sim.prisms.length));
  visitorFigures.forEach((f, idx) => { f.visible = idx < count; });
}

// =========================================================================
// OPTIONAL FIELD LENS OVERLAY (VELOCITY VECTORS + SADDLE TOPOLOGY)
// =========================================================================
const lensGroup = new THREE.Group();
lensGroup.visible = false;
layerPlinth.add(lensGroup);

for (const s of SADDLES) {
  const { x, z } = uvToWorld(s.u, s.v);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.09, 0.102, 32),
    new THREE.MeshBasicMaterial({ color: 0x8fc6ea, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, Y_PLINTH + 0.012, z);
  lensGroup.add(ring);
}
const VEC_COLS = 16, VEC_ROWS = 11;
const vecPos = new Float32Array(VEC_COLS * VEC_ROWS * 2 * 3);
const vecGeo = new THREE.BufferGeometry();
vecGeo.setAttribute('position', new THREE.BufferAttribute(vecPos, 3));
lensGroup.add(new THREE.LineSegments(vecGeo, new THREE.LineBasicMaterial({ color: 0xdbe6f2, transparent: true, opacity: 0.42 })));

function syncFieldLens() {
  if (!lensGroup.visible) return;
  let ptr = 0;
  for (let r = 0; r < VEC_ROWS; r++) {
    const v = (r + 0.5) / VEC_ROWS;
    for (let c = 0; c < VEC_COLS; c++) {
      const u = (c + 0.5) / VEC_COLS;
      const { x, z } = uvToWorld(u, v);
      const ux = sim.sampleBilinear(sim.vx, u, v);
      const uy = sim.sampleBilinear(sim.vy, u, v);
      const y = Y_PLINTH + 0.15;
      vecPos[ptr++] = x; vecPos[ptr++] = y; vecPos[ptr++] = z;
      vecPos[ptr++] = x + ux * 0.068; vecPos[ptr++] = y; vecPos[ptr++] = z + uy * 0.068;
    }
  }
  vecGeo.attributes.position.needsUpdate = true;
}

// =========================================================================
// SUBSYSTEM FOCUS HIGHLIGHT BOUNDING BOX
// =========================================================================
const highlightBox = new THREE.Box3();
const highlightHelper = new THREE.Box3Helper(highlightBox, 0xf2d2a0);
highlightHelper.visible = false;
highlightHelper.material.transparent = true;
highlightHelper.material.opacity = 0.45;
scene.add(highlightHelper);

let hoveredSubId = null;
let selectedSubId = null;

function updateHighlightHelper() {
  const id = hoveredSubId || selectedSubId;
  if (!id || !subsystemGroups.has(id)) {
    highlightHelper.visible = false;
    return;
  }
  highlightBox.makeEmpty();
  for (const grp of subsystemGroups.get(id)) {
    highlightBox.expandByObject(grp);
  }
  if (highlightBox.isEmpty()) {
    highlightHelper.visible = false;
    return;
  }
  highlightBox.expandByScalar(0.025);
  highlightHelper.box.copy(highlightBox);
  highlightHelper.material.color.setHex(hoveredSubId ? 0xf2d2a0 : 0x8fc6ea);
  highlightHelper.visible = true;
}

// =========================================================================
// INSPECTION MODES (`gallery` / `cutaway` / `exploded` / `ir`)
// =========================================================================
let activeMode = 'gallery';
let explodeLerp = 0;
let cutawayLerp = 0;
let irLerp = 0;

function setInspectionMode(mode, instant = false) {
  activeMode = mode;
  document.querySelectorAll('.mode-strip button').forEach((b) => {
    b.classList.toggle('is-on', b.dataset.mode === mode);
  });
  if (instant) {
    explodeLerp = mode === 'exploded' ? 1 : 0;
    cutawayLerp = (mode === 'cutaway' || mode === 'exploded') ? 1 : 0;
    irLerp = mode === 'ir' ? 1 : 0;
    applyModeTransitions();
  }
  if (mode === 'exploded') flyCamera([3.75, 2.88, 4.45], [0.0, 1.56, 0.0], instant);
  else if (mode === 'cutaway') flyCamera([1.65, 0.72, 2.05], [0.0, 0.42, 0.0], instant);
  else if (mode === 'ir') flyCamera([2.40, 2.22, 2.60], [0.0, 1.05, 0.0], instant);
}

function applyModeTransitions() {
  for (const item of EXPLODE_OFFSETS) {
    item.group.position.y = item.y * explodeLerp;
  }
  // Cutaway cleanly lowers & fades chassis access skirts + front vitrine glass so internal mechanics shine
  const skirtOp = Math.max(0.0, 1.0 - cutawayLerp * 1.15);
  skirtMat.opacity = skirtOp;
  for (const sk of chassisSkirts) {
    sk.visible = skirtOp > 0.03;
    sk.position.y = Y_BAY_BOT + skirtH / 2 - cutawayLerp * 0.06;
  }
  frontGlassMat.opacity = 0.075 * (1 - cutawayLerp * 0.85);
  bayServiceLight.intensity = cutawayLerp * 2.4;

  // IR & Optics inspection mode
  ftirMat.uniforms.uIrMode.value = irLerp;
  fabricMat.uniforms.uIrMode.value = irLerp;
  scrimMat.uniforms.uIrMode.value = irLerp;

  const showFrustums = irLerp > 0.25 || selectedSubId === 'overhead_rig';
  const showIrFov = irLerp > 0.25 || selectedSubId === 'ir_vision';
  projFrustums.visible = showFrustums;
  irFrustums.visible = showIrFov;
}

// =========================================================================
// INSPECTOR INSTANCE
// =========================================================================
const inspector = new RealityInspector(sim, {
  onSelectSubsystem: (sub) => {
    selectedSubId = sub ? sub.id : null;
    if (!sub) return;

    // Auto-reveal hidden mechanics when inspecting the recessed actuator bay or compute/haptics!
    if ((sub.id === 'actuator_bay' || sub.id === 'compute_haptics') && activeMode === 'gallery') {
      setInspectionMode('cutaway');
    } else if (sub.id === 'ftir_glass' || sub.id === 'ir_vision') {
      if (activeMode === 'gallery') setInspectionMode('ir');
    }

    // Offset focus camera vertically if currently in exploded view
    const expEntry = EXPLODE_OFFSETS.find((e) => {
      if (sub.id === 'overhead_rig') return e.group === layerRig;
      if (sub.id === 'ir_vision') return e.group === layerIrVision;
      if (sub.id === 'caustic_scrim') return e.group === layerScrim;
      if (sub.id === 'ftir_glass') return e.group === layerGlass;
      if (sub.id === 'optical_pucks') return e.group === layerPucks;
      if (sub.id === 'hazed_chamber') return e.group === layerChamber;
      if (sub.id === 'actuated_silk') return e.group === layerSilk;
      if (sub.id === 'urban_plinth') return e.group === layerPlinth;
      if (sub.id === 'actuator_bay') return e.group === layerActuators;
      return e.group === layerCompute;
    });
    const dy = expEntry ? expEntry.y * explodeLerp : 0;
    const pos = [sub.focusCam.pos[0], sub.focusCam.pos[1] + dy, sub.focusCam.pos[2]];
    const tgt = [sub.focusCam.target[0], sub.focusCam.target[1] + dy, sub.focusCam.target[2]];
    flyCamera(pos, tgt);
  },
  onHoverSubsystem: (id) => {
    hoveredSubId = id;
  },
});

// =========================================================================
// POINTER INTERACTION (PUCK DRAG/PLACE + HARDWARE HOVER/CLICK-TO-FOCUS)
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let draggingPrismId = null;
let pointerDown = null;

function setPointer(ev) {
  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
}

function hitPuck() {
  const hits = raycaster.intersectObjects(
    Array.from(prismVisuals.values()).map((v) => v.hitMesh),
    false
  );
  return hits.length ? hits[0].object.userData.prismId : null;
}

function hitGlass() {
  const hits = raycaster.intersectObject(glassHitPlane, false);
  if (!hits.length) return null;
  return worldToUv(hits[0].point.x, hits[0].point.z);
}

function hitSubsystem() {
  // Prefer crisp hardware parts (exclude invisible/transparent front glass wall when cut away)
  const visibleParts = interactiveMeshes.filter((m) => m.visible && m.userData.subsystemId !== 'hazed_chamber');
  const hits = raycaster.intersectObjects(visibleParts, false);
  if (hits.length) return hits[0].object.userData.subsystemId;
  // Fallback to glass chamber sides if nothing solid hit
  const chHits = raycaster.intersectObjects(
    interactiveMeshes.filter((m) => m.visible && m.userData.subsystemId === 'hazed_chamber'),
    false
  );
  return chHits.length ? 'hazed_chamber' : null;
}

canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

canvas.addEventListener('pointerdown', (ev) => {
  setPointer(ev);
  raycaster.setFromCamera(pointerNDC, camera);
  pointerDown = { x: ev.clientX, y: ev.clientY, button: ev.button };

  const pid = hitPuck();
  if (pid !== null) {
    if (ev.button === 2 || ev.shiftKey) {
      sim.removePrism(pid);
      audio.pingPuck(0.1);
      return;
    }
    if (ev.button === 0) {
      draggingPrismId = pid;
      controls.enabled = false;
      camTween = null;
      canvas.classList.add('is-dragging');
      inspector.setHovered(null);
      return;
    }
  }
  if (ev.button === 0) camTween = null;
});

canvas.addEventListener('pointermove', (ev) => {
  setPointer(ev);
  raycaster.setFromCamera(pointerNDC, camera);

  if (draggingPrismId !== null) {
    const uv = hitGlass();
    if (uv) sim.movePrism(draggingPrismId, uv.u, uv.v);
    return;
  }

  const pid = hitPuck();
  if (pid !== null) {
    canvas.className = 'is-hover-prism';
    hoveredSubId = 'optical_pucks';
    inspector.setHovered('optical_pucks', ev.clientX, ev.clientY);
    return;
  }

  // In gallery mode, hovering clear tabletop center invites puck placement; hovering machined hardware highlights subsystem
  const overGlass = hitGlass() !== null;
  const subId = hitSubsystem();
  if (overGlass && activeMode === 'gallery' && (!subId || subId === 'hazed_chamber' || subId === 'actuated_silk' || subId === 'urban_plinth')) {
    canvas.className = 'is-hover-glass';
    hoveredSubId = null;
    inspector.setHovered(null);
    return;
  }

  if (subId) {
    canvas.className = 'is-hover-part';
    hoveredSubId = subId;
    inspector.setHovered(subId, ev.clientX, ev.clientY);
  } else {
    canvas.className = '';
    hoveredSubId = null;
    inspector.setHovered(null);
  }
});

window.addEventListener('pointerup', (ev) => {
  if (draggingPrismId !== null) {
    const moved = pointerDown ? Math.hypot(ev.clientX - pointerDown.x, ev.clientY - pointerDown.y) : 99;
    draggingPrismId = null;
    controls.enabled = true;
    canvas.classList.remove('is-dragging');
    // Short click (not drag) on a puck opens its optical_pucks inspection panel!
    if (moved < 5) inspector.open('optical_pucks');
    pointerDown = null;
    return;
  }

  if (!pointerDown || pointerDown.button !== 0 || ev.target !== canvas) {
    pointerDown = null;
    return;
  }
  const moved = Math.hypot(ev.clientX - pointerDown.x, ev.clientY - pointerDown.y);
  pointerDown = null;
  if (moved >= 6) return;

  setPointer(ev);
  raycaster.setFromCamera(pointerNDC, camera);

  const subId = hitSubsystem();
  const glassUv = hitGlass();

  // Clicking empty clear glass center in gallery mode places a physical optical puck;
  // clicking machined hardware or any part in cutaway/exploded/ir focuses & opens inspector!
  if (glassUv && activeMode === 'gallery' && (!subId || subId === 'hazed_chamber' || subId === 'actuated_silk' || subId === 'urban_plinth')) {
    const added = sim.addPrism(glassUv.u, glassUv.v);
    if (added) audio.pingPuck(sim.sampleBilinear(morph.inflection, added.u, added.v));
    return;
  }
  if (subId) {
    inspector.open(subId);
  }
});

// =========================================================================
// UI CONTROLS & KEYBOARD SHORTCUTS
// =========================================================================
document.querySelectorAll('.mode-strip button').forEach((btn) => {
  btn.addEventListener('click', () => setInspectionMode(btn.dataset.mode));
});

document.querySelectorAll('.cam-nav button').forEach((btn) => {
  btn.addEventListener('click', () => setCameraPreset(btn.dataset.cam));
});

const probeToggle = document.getElementById('probe-toggle');
const probeDrawer = document.getElementById('probe-drawer');
probeToggle.addEventListener('click', () => {
  const open = probeDrawer.hidden;
  probeDrawer.hidden = !open;
  probeToggle.setAttribute('aria-expanded', String(open));
  if (open && selectedSubId) inspector.close();
});

document.querySelectorAll('[data-scenario]').forEach((btn) => {
  btn.addEventListener('click', () => {
    sim.loadScenario(btn.dataset.scenario);
    document.querySelectorAll('[data-scenario]').forEach((b) => b.classList.toggle('is-on', b === btn));
  });
});

const btnLens = document.getElementById('toggle-lens');
btnLens.addEventListener('click', () => {
  const next = !lensGroup.visible;
  lensGroup.visible = next;
  fabricMat.uniforms.uLensMode.value = next ? 1.0 : 0.0;
  btnLens.classList.toggle('is-on', next);
});

const btnVisitors = document.getElementById('toggle-visitors');
btnVisitors.addEventListener('click', () => {
  showVisitors = !showVisitors;
  btnVisitors.classList.toggle('is-on', showVisitors);
});

const btnCanopy = document.getElementById('toggle-canopy');
btnCanopy.addEventListener('click', () => {
  const next = !layerScrim.visible;
  layerScrim.visible = next;
  layerRig.visible = next;
  layerIrVision.visible = next;
  btnCanopy.classList.toggle('is-on', next);
});

const btnSound = document.getElementById('toggle-sound');
btnSound.addEventListener('click', () => {
  const on = audio.toggle();
  btnSound.textContent = on ? 'sound · on' : 'sound · off';
  btnSound.classList.toggle('is-on', on);
});

const sliderHaze = document.getElementById('slider-haze');
const valHaze = document.getElementById('val-haze');
sliderHaze.addEventListener('input', () => {
  sim.hazeDensity = Number(sliderHaze.value);
  hazeMat.uniforms.uHazeDensity.value = sim.hazeDensity;
  valHaze.textContent = (sim.hazeDensity * 24.5).toFixed(1);
});

const sliderLoad = document.getElementById('slider-load');
const valLoad = document.getElementById('val-load');
sliderLoad.addEventListener('input', () => {
  sim.heatLoad = Number(sliderLoad.value);
  valLoad.textContent = sim.heatLoad.toFixed(2);
});

const sliderLag = document.getElementById('slider-lag');
const valLag = document.getElementById('val-lag');
sliderLag.addEventListener('input', () => {
  sim.substrateLag = Number(sliderLag.value);
  valLag.textContent = sim.substrateLag.toFixed(2);
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === '1') setCameraPreset('visitor');
  if (ev.key === '2') setCameraPreset('diorama');
  if (ev.key === '3') setCameraPreset('section');
  if (ev.key === '4') { setInspectionMode('cutaway'); setCameraPreset('chassis'); }
  if (ev.key.toLowerCase() === 'l') btnLens.click();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  hazeMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
});

const mPeak = document.getElementById('m-peak');
const mPins = document.getElementById('m-pins');
const mPower = document.getElementById('m-power');
const mFtir = document.getElementById('m-ftir');
const mRegime = document.getElementById('m-regime');

// =========================================================================
// MAIN LOOP + VERIFICATION HOOK
// =========================================================================
let lastMs = performance.now();
let uiAccum = 0;
let loopPaused = false;

function tick(now) {
  requestAnimationFrame(tick);
  if (loopPaused) return;
  const dt = Math.min(0.05, Math.max(0.004, (now - lastMs) * 0.001));
  lastMs = now;

  // Smoothly interpolate inspection modes
  const tgtExplode = activeMode === 'exploded' ? 1 : 0;
  const tgtCutaway = (activeMode === 'cutaway' || activeMode === 'exploded') ? 1 : 0;
  const tgtIr = activeMode === 'ir' ? 1 : 0;
  const rate = Math.min(1, dt * 4.5);
  explodeLerp += (tgtExplode - explodeLerp) * rate;
  cutawayLerp += (tgtCutaway - cutawayLerp) * rate;
  irLerp += (tgtIr - irLerp) * rate;
  applyModeTransitions();

  sim.step(dt);
  syncFieldTexture();
  syncHaze();
  syncPucksAndActuators(sim.time, irLerp);
  syncVisitors();
  syncFieldLens();
  updateHighlightHelper();

  fabricMat.uniforms.uTime.value = sim.time;
  scrimMat.uniforms.uTime.value = sim.time;
  ftirMat.uniforms.uTime.value = sim.time;
  hazeMat.uniforms.uTime.value = sim.time;
  floorSpillMat.uniforms.uTime.value = sim.time;

  const peak = sim.stats.peakGlare;
  chamberLight.intensity = 1.1 + peak * 1.5;
  chamberLight.color.setHSL(0.095 - Math.max(0, peak - 0.7) * 0.02, 0.56 - Math.max(0, peak - 0.8) * 0.22, 0.68);

  audio.update(sim.stats);
  inspector.updateTelemetry();

  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt * 2.1);
    const e = 1 - Math.pow(1 - camTween.t, 3);
    camera.position.lerpVectors(camTween.fromPos, camTween.toPos, e);
    controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, e);
    if (camTween.t >= 1) camTween = null;
  }
  controls.update();

  uiAccum += dt;
  if (uiAccum > 0.14) {
    uiAccum = 0;
    mPeak.textContent = sim.stats.peakGlare.toFixed(2);
    mPins.textContent = `${Math.round(sim.stats.minPinMm)}–${Math.round(sim.stats.maxPinMm)} mm`;
    mPower.textContent = `${sim.stats.actuatorPowerW.toFixed(0)} W`;
    mFtir.textContent = `${sim.stats.ftirDetections} · ${sim.stats.ftirLatencyMs.toFixed(1)}ms`;
    mRegime.textContent = sim.stats.regime;
  }

  renderer.render(scene, camera);
}

// Verification API for Playwright automated screenshot & runtime checks
window.VITRINE_REALITY = {
  setPaused: (p) => { loopPaused = !!p; },
  setCamera: (mode) => setCameraPreset(mode, true),
  setMode: (mode) => setInspectionMode(mode, true),
  loadScenario: (name) => {
    sim.loadScenario(name);
    document.querySelectorAll('[data-scenario]').forEach((b) => b.classList.toggle('is-on', b.dataset.scenario === name));
  },
  openSubsystem: (id, tab = 'physical') => {
    inspector.open(id, tab);
    if (camTween) {
      camera.position.copy(camTween.toPos);
      controls.target.copy(camTween.toTarget);
      controls.update();
      camTween = null;
    }
    applyModeTransitions();
    updateHighlightHelper();
    renderer.render(scene, camera);
  },
  openLedger: (open) => {
    document.getElementById('ledger-modal').hidden = !open;
  },
  setHaze: (val) => {
    sim.hazeDensity = val;
    hazeMat.uniforms.uHazeDensity.value = val;
  },
  stepFrames: (n = 120, dt = 0.05) => {
    for (let i = 0; i < n; i++) sim.step(dt);
    syncFieldTexture();
    syncHaze();
    syncPucksAndActuators(sim.time, irLerp);
    syncVisitors();
    syncFieldLens();
    fabricMat.uniforms.uTime.value = sim.time;
    scrimMat.uniforms.uTime.value = sim.time;
    ftirMat.uniforms.uTime.value = sim.time;
    hazeMat.uniforms.uTime.value = sim.time;
    floorSpillMat.uniforms.uTime.value = sim.time;
    updateHighlightHelper();
    inspector.updateTelemetry();
    renderer.render(scene, camera);
  },
  getStats: () => ({ ...sim.stats, prisms: sim.prisms.length, mode: activeMode }),
};

// Default initial state: start with 1 subtle puck or untouched? Start untouched so threshold glare hits immediately,
// while allowing instant scenarios or click-to-place!
syncFieldTexture();
syncHaze();
syncPucksAndActuators(0, 0);
syncVisitors();
requestAnimationFrame(tick);
