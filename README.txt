vitrine 02 · reality instance (30.11.26)
a physically-grounded, high-realism, inspectable parallel instance of vitrine-2026-11-30.

provenance
  orchestrator + simulation + 3D assembly + inspector:
    pi primary (openrouter/google/gemini-4-neon, xhigh), 30.11.26. not Bobby's code.
  sub-agent 1 (hardware/optics/BOM/pseudocode/SVGs -> src/realityData.js):
    pi sub-agent (openrouter/google/gemini-4-neon, xhigh), 30.11.26. not Bobby's code.
  sub-agent 2 (gallery PMREM + PBR materials + physical GLSL -> src/materials.js, src/shaders.js):
    pi sub-agent (openrouter/google/gemini-4-neon, xhigh), 30.11.26. not Bobby's code.


open (portable vitrine-02 copy)
  double-click index.html or open.cmd. No server or installation required.
  optional local server: node serve.mjs 8761, then http://127.0.0.1:8761/
  see README.md for GitHub Pages, rebuilding, and portable verification.
  100% local (vendored Three.js 0.185.1 in vendor/; zero external network requests).


what changed from concept 01 (vitrine-2026-11-30) -> physical reality
  1. curved glowing mid-air plasma arcs [UNFEASIBLE AS IMAGINED -> ADAPTED]
     photons travel straight in homogeneous air. replaced with straight-line refracted
     downward Tyndall cones through weighted borosilicate pucks + overhead-projected
     caustic routing corridors directly across the actuated silk membrane & canyons.
  2. self-luminous floating fireflies everywhere [UNFEASIBLE -> ADAPTED]
     replaced with 14 ppm closed-loop dry glycol micro-haze aerosols that stay dark
     in unlit air and illuminate strictly where pierced by projector & puck beams.
     (slide `haze ppm` to 0 in `probe *` to verify mid-air cones physically vanish.)
  3. wafer-thin 36 mm floating plinth [UNFEASIBLE -> ADAPTED]
     replaced with a 140 mm deep recessed shadow-gap blackened-aluminum actuator bay
     (y = 0.14..0.28 m) housing 35 horizontal NEMA-11 stepper winches, 5 TMC2209
     RS-485 boards, micro-haze plenum, 4x Dayton TT25-8 bass shakers, Jetson/Teensy,
     and 24V PSU, fed through one hollow back-left steel umbilical leg.
  4. infinite-resolution shader silk [COMPROMISES FORM]
     fabric displacement is now physically reconstructed strictly from the 35 discrete
     stepper pin heights (7x5 grid, 289x266 mm pitch, real 88 mm/s slew-rate cap).
  5. transparent tabletop sensing [SOLVABLE]
     18 mm AR-coated optical acrylic/Starphire with 850 nm edge-injected FTIR +
     weighted borosilicate pucks with Shore-20A silicone 5-dot micro-fiducial pads +
     dual overhead 120 fps OV9281 global-shutter IR cameras (stereo palm/head rejection).
  6. overhead caustic projection + hand shadows [SOLVABLE]
     rear-projected Gerriets ShowTex translucent scrim from central 0.36:1 UST laser
     projector above (zero head shadows) + dual opposing angled chamber projectors
     below the truss spine to cancel visitor arm/hand shadows.


how to use this shared-cognition artifact
  modes (top-left)       gallery · cutaway · exploded · ir · optics
  left index (01..10)    hover to highlight in 3D · click to fly-focus & inspect
  hover / click 3D       hover any hardware part for callout · click to open 4-tab drawer:
                           [physical]       materials, fabrication, specs, BOM, blind spots
                           [signal/wiring]  LIVE sim-coupled canvas (850nm IR cam / 7x5 pins /
                                            scope), inline SVG schematic, pinout map
                           [pseudocode]     concrete firmware / vision / GLSL routines
                           [reality gap]    webgl assumed vs physics vs implemented vs fallback
  reality ledger         top-right button: full student (£1.6k–2.7k) vs gallery (£12k–18k)
                         BOM, 13A power budget (~680W nom / ~1040W peak), system flow SVG,
                         and the 6 core physical compromises.
  glass interaction      click clear glass (gallery mode) to place pucks, drag to slide,
                         right-click to lift; cameras 1..4; `L` field lens; `Esc` close.


original verification (30.11.26, headless Chromium + SwiftShader)
  historical results below; _verify/verify.mjs and screenshots remain in the original
  project, not this copy. Run npm test here for the portable packaging checks.
  - zero console errors, zero page errors, zero external requests.
  - all 7 visual states rendered and inspected by eye (_verify/shots/01..07.png):
    gallery visitor, gallery coupled diorama, cutaway actuator bay + live 7x5 matrix,
    10-layer exploded axonometric, IR/optics mode + live 850nm FTIR camera feed,
    section + reality-gap haze panel, and full reality ledger modal.
  - real mouse click on clear glass places a puck and updates FTIR detections + actuator bus.


not verified
  - live frame rate on Wall-E's Intel Iris Xe GPU (tested on SwiftShader).
  - tactile drag feel and Web Audio output by ear.
  - physical procurement quotes (BOM ranges are grounded engineering estimates, not vendor quotes).
