# DESIGN CONTRACT — vitrine-reality-2026-11-30

Shared engineering & module interface contract for the physical-reality instance of `vitrine-2026-11-30`.

## Physical Coordinate Architecture (meters, Y-up)
- `TABLE_W = 2.28`, `TABLE_D = 1.48` (interior vitrine footprint)
- `FRAME_W = 2.40`, `FRAME_D = 1.60` (outer blackened steel frame)
- `Y_FLOOR = 0.00` (cast architectural concrete gallery floor)
- `Y_BAY_BOT = 0.14`, `Y_PLINTH = 0.28` (`140 mm` deep recessed shadow-gap mechanical chassis housing `7x5 = 35` actuators, micro-haze plenum, 4x Dayton TT25-8 transducers, Jetson/Teensy/24V PSU)
- `Y_FABRIC_BASE = 0.355` (resting spring-tension height of translucent silk-organza membrane; physical actuator stroke `+0.000..+0.155 m` -> peak height `~0.51 m`)
- `Y_GLASS = 0.86` (`18 mm` thick AR-coated clear optical acrylic/Starphire FTIR tabletop with `850 nm` edge LED channel)
- `Y_CANOPY = 1.78` (`2.50 m x 1.66 m` suspended Gerriets ShowTex translucent voile scrim)
- `Y_GANTRY = 2.68` (matte blackened aluminum overhead projection & dual-IR-vision truss)

## The 10 Inspectable Subsystem IDs (canonical keys across `realityData.js`, `inspector.js`, `main.js`)
1. `overhead_rig`      — Overhead Gantry & Dual-Layer Laser Projectors
2. `caustic_scrim`     — Suspended Translucent Caustic Scrim
3. `ftir_glass`        — 18 mm FTIR Clear Tabletop & 850 nm Edge Injection
4. `optical_pucks`     — Weighted Borosilicate Lens Pucks & Silicone Fiducials
5. `ir_vision`         — Dual Global-Shutter 850 nm IR Tracking Cameras
6. `hazed_chamber`     — Sealed Low-Iron Vitrine & Controlled Micro-Haze
7. `actuated_silk`     — 35-Node Actuated Translucent Silk-Organza Membrane
8. `urban_plinth`      — CNC Matte Basalt-Resin Relief & PTFE Guide Bores
9. `actuator_bay`      — Recessed 7x5 Stepper-Winch Matrix & TMC2209 Bus
10. `compute_haptics`  — Compute Core, Umbilical Wiring & Tactile Bass Shakers

## Texture Uniform Contracts (`src/shaders.js`)
- `uFieldTex`: `64 x 42` RGBA `DataTexture` (LinearFilter):
  - `R`: active thermal light-density `T` (`0..1`)
  - `G`: physical 35-pin interpolated elastic membrane height (`0..1`, mapped to `0..0.18 m`)
  - `B`: downward puck ingression / refraction coupling mask (`0..1`)
  - `A`: projected surface routing corridor intensity (`0..1`, real replacement for mid-air filaments)
- `uPucks`: `vec4[6]` uniform array `(u, v, strength, leverage)` for physically accurate straight-line optical cones and FTIR contact rings
- `uPuckCount`: `int` (0..6)
- `uHazeDensity`: `float` (`0..1`, nominal `0.55`)
- `uIrMode`: `float` (`0..1`, blends into 850 nm FTIR / optics inspection visualization)
- `uLensMode`: `float` (`0..1`, subtle engineering contour overlay)

## Module Exports Required
- `src/realityData.js`:
  - `SUBSYSTEMS`: ordered array of 10 subsystem objects with exact fields:
    `{ id, code, name, shortName, feasibility ('PROVEN'|'SOLVABLE'|'COMPROMISES FORM'|'UNFEASIBLE AS IMAGINED'), oneLine, focusCam: { pos:[x,y,z], target:[x,y,z] }, physical: { materials, fabrication, dimensions, costStudent, costGallery, specs: [[k,v]...], blindSpots: [{ issue, severity, solution }] }, signal: { protocol, rate, powerWatts, telemetryKind ('ir_cam'|'actuators'|'optics'|'haze'|'thermal'|'power'), wiringSvg (clean self-contained <svg> string), pinout: [[pin, dest, note]...] }, pseudocode: { lang, filename, code }, realityGap: { webglAssumed, physicsConstraint, implementedSolution, fallbackIfTight } }`
  - `LEDGER`: `{ summary, totalPowerWatts, budgetStudentGBP, budgetGalleryGBP, keyCompromises: [{ fantasy, reality, verdict, impact }], systemFlowSvg }`
- `src/materials.js`:
  - `createGalleryEnvMap(renderer)` -> `PMREM` `THREE.Texture`
  - `createPbrMaterials(envMap)` -> `{ floorMat, steelMat, aluminumMat, brassMat, basaltMat, glassPaneMat, glassTopMat, puckGlassMat, siliconePadMat, pcbMat, copperCoilMat, rubberCableMat, visitorMat }`
- `src/shaders.js`:
  - `REAL_FABRIC_VERT`, `REAL_FABRIC_FRAG`
  - `REAL_HAZE_VERT`, `REAL_HAZE_FRAG`
  - `REAL_CONE_VERT`, `REAL_CONE_FRAG`
  - `REAL_CANOPY_VERT`, `REAL_CANOPY_FRAG`
  - `REAL_FTIR_VERT`, `REAL_FTIR_FRAG`
  - `REAL_FLOOR_SPILL_VERT`, `REAL_FLOOR_SPILL_FRAG`
