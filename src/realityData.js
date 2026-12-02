// written by pi sub-agent (openrouter/google/gemini-4-neon, xhigh) in session with Bobby, 30.11.26. not Bobby's code.
// hardware, optics, fabrication & feasibility dossier for the physical-reality instance of vitrine-2026-11-30.

export const SUBSYSTEMS = [
  {
    id: 'overhead_rig',
    code: '01',
    name: 'overhead gantry & dual-layer laser projectors',
    shortName: 'overhead rig',
    feasibility: 'SOLVABLE',
    oneLine: 'matte blackened aluminum truss carrying one ust scrim projector and two opposing oblique chamber projectors to kill hand shadows',
    focusCam: { pos: [2.45, 2.35, 2.65], target: [0.0, 2.52, 0.0] },
    physical: {
      materials: '40x40 mm matte-anodized extruded aluminum truss (RAL 9005), 1x 3500 lm WUXGA UST laser projector (0.36:1 snorkel/mirror lens), 2x 3200 lm WUXGA short-throw laser projectors (0.50:1, e.g. Optoma ZH450ST), steel safety bonds, braided nylon cable loom',
      fabrication: 'cut and gusset-bolt 2.80 x 1.85 m perimeter gantry frame; suspend from ceiling Unistrut or four 40x40 corner stanchions; micrometric ball-head projector mounts with locknuts so thermal drift does not ruin homography',
      dimensions: '2.80 m x 1.85 m gantry at y = 2.68 m; scrim throw 0.90 m (2.50 x 1.66 m image); oblique chamber throw 2.15 m diagonal (2.28 x 1.48 m blended footprint)',
      costStudent: '£180–£340 (uni AV loan projectors + 2nd-hand 4040 extrusion truss)',
      costGallery: '£3,500–£4,700 (3x WUXGA laser short-throw/UST + custom matte truss)',
      specs: [
        ['scrim throw math', '0.90 m drop / 2.50 m width = 0.36:1 UST (or 0.50:1 + 45° front-surface mirror)'],
        ['chamber throw math', '2x 0.50:1 ST at ±24° oblique, 2.15 m slant -> 100% stereo overlap'],
        ['illuminance @ silk', '~460 lux combined in dark gallery (65% eco laser mode)'],
        ['optical contrast', 'requires ambient room <= 8 lux; matte-black baffled lens hoods'],
        ['rig dead load', '~34 kg total (3x 5.2 kg projectors + 18 kg truss & loom)'],
        ['alignment stability', 'lockable 3-axis geared mounts; weekly 2-min fiducial re-warp'],
      ],
      blindSpots: [
        {
          issue: 'scrim double-exposure from top-down chamber beams',
          severity: 'HIGH',
          solution: 'hang B1/B2 on matte drop yokes outside the scrim rim (or mask their upper beam frustum cleanly beneath y = 1.78 m) so chamber rays never paint ghostly duplicates onto the voile canopy',
        },
        {
          issue: 'projector black-level gray rectangle leaking onto concrete floor',
          severity: 'MEDIUM',
          solution: 'fit black cinefoil aperture snoots directly onto each projector bezel and trim software masks 12 px inside the steel vitrine frame',
        },
        {
          issue: 'ceiling rigging unavailable in rented gallery or crit room',
          severity: 'MEDIUM',
          solution: 'bolt four slender 40x40 blackened steel corner goalposts outside the 2.40 x 1.60 m footprint with weighted baseplates',
        },
      ],
    },
    signal: {
      protocol: '3x HDMI 2.0 active optical fiber (AOC) + PJLink / TCP control',
      rate: '60 Hz WUXGA (1920x1200) genlocked frame output',
      powerWatts: '420 W nom / 560 W peak (3x laser engines @ 65% eco)',
      telemetryKind: 'optics',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="344" height="14" rx="2" fill="rgba(232,224,210,0.06)" stroke="rgba(232,224,210,0.35)" stroke-width="1"/>
  <text x="180" y="18" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">GANTRY TRUSS y=2.68m · 3x HDMI 2.0 AOC + 230V AC</text>
  <rect x="14" y="30" width="96" height="28" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="62" y="42" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">PROJ B1 (0.50:1)</text>
  <text x="62" y="53" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">OBLIQUE LEFT 24°</text>
  <rect x="128" y="30" width="104" height="28" rx="2" fill="rgba(246,214,166,0.08)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="180" y="42" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">PROJ A (0.36:1)</text>
  <text x="180" y="53" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">UST SCRIM ONLY</text>
  <rect x="250" y="30" width="96" height="28" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="298" y="42" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">PROJ B2 (0.50:1)</text>
  <text x="298" y="53" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">OBLIQUE RIGHT 24°</text>
  <line x1="180" y1="58" x2="112" y2="84" stroke="#f6d6a6" stroke-width="1" stroke-dasharray="3,2"/>
  <line x1="180" y1="58" x2="248" y2="84" stroke="#f6d6a6" stroke-width="1" stroke-dasharray="3,2"/>
  <line x1="94" y1="86" x2="266" y2="86" stroke="#f6d6a6" stroke-width="2"/>
  <text x="180" y="96" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">CAUSTIC SCRIM y=1.78m (2.50 x 1.66m)</text>
  <line x1="62" y1="58" x2="88" y2="128" stroke="#8fc4e8" stroke-width="1" stroke-dasharray="4,2"/>
  <line x1="62" y1="58" x2="262" y2="128" stroke="#8fc4e8" stroke-width="0.9" stroke-dasharray="4,2" opacity="0.65"/>
  <line x1="298" y1="58" x2="98" y2="128" stroke="#8fc4e8" stroke-width="0.9" stroke-dasharray="4,2" opacity="0.65"/>
  <line x1="298" y1="58" x2="272" y2="128" stroke="#8fc4e8" stroke-width="1" stroke-dasharray="4,2"/>
  <line x1="86" y1="128" x2="274" y2="128" stroke="#e8e4dc" stroke-width="1.5"/>
  <text x="180" y="141" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">ACTUATED SILK y=0.42m · STEREO ANTI-SHADOW BLEND</text>
</svg>`,
      pinout: [
        ['DP-1 -> HDMI AOC 10m', 'Proj A (Scrim UST)', '1920x1200@60Hz caustic top layer'],
        ['DP-2 -> HDMI AOC 10m', 'Proj B1 (Left Oblique)', '1920x1200@60Hz chamber + shadow fill'],
        ['DP-3 -> HDMI AOC 10m', 'Proj B2 (Right Oblique)', '1920x1200@60Hz mirrored stereo fill'],
        ['ETH LAN (PJLink)', '3x Projector RJ45', 'auto lamp power-on/off + temp poll'],
        ['IEC C13 230V Loom', 'Gantry 3-way PDU', 'fused 10A line up rear stanchion'],
      ],
    },
    pseudocode: {
      lang: 'glsl / touchdesigner',
      filename: 'dual_layer_blend.frag',
      code: `// Oblique stereo anti-shadow projector warp & cosine irradiance equalization
uniform sampler2D uChamberTex;  // 1920x1200 rendered caustic + corridor field
uniform mat3 uHomography;       // calibrated projector-pixel -> table UV
uniform vec2 uProjPosUV;        // projector nadir offset (-0.42, 0.0) or (+0.42, 0.0)
uniform float uGamma;           // projector EOTF (2.2)

in vec2 vUv;
out vec4 fragColor;

void main() {
  vec3 w = uHomography * vec3(vUv, 1.0);
  vec2 uv = w.xy / w.z;

  // Hard cinefoil safety crop 8 mm inside darkened steel perimeter
  if (uv.x < 0.008 || uv.x > 0.992 || uv.y < 0.012 || uv.y > 0.988) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  // Distance falloff compensation across oblique 24 deg throw
  float d = length(uv - uProjPosUV);
  float cosDrop = clamp(1.0 + 0.38 * d * d, 0.85, 1.42);

  // Split luminance 52/52 across B1 & B2 so one hand leaves >=50% light
  vec3 col = texture(uChamberTex, uv).rgb * 0.52 * cosDrop;
  vec2 edge = smoothstep(0.008, 0.032, uv) * smoothstep(0.008, 0.032, 1.0 - uv);
  col *= edge.x * edge.y;

  // Crush dark pedestal so unlit basalt canyons stay genuinely black
  col = max(vec3(0.0), col - vec3(0.012));
  fragColor = vec4(pow(col, vec3(1.0 / uGamma)), 1.0);
}`,
    },
    realityGap: {
      webglAssumed: 'zero-occlusion directional light casting clean caustics from nowhere, with zero visitor shadows and zero spill onto the gallery floor',
      physicsConstraint: 'a single overhead projector casts harsh black silhouettes of every visitor hand and torso right onto the thermal field they are trying to read, and a 0.90 m drop demands ultra-short-throw optics',
      implementedSolution: 'split projection into two physically separated layers: one 0.36:1 UST laser dedicated to the upper scrim, plus two opposing oblique 0.50:1 laser projectors stereo-blended at 52% each so hands cast only soft half-shadows',
      fallbackIfTight: 'use two university loan short-throw projectors (0.50:1): one bounced off a £35 first-surface mirror onto the scrim, one mounted slightly forward-angled onto the silk; accept single-hand soft shadows',
    },
  },
  {
    id: 'caustic_scrim',
    code: '02',
    name: 'suspended translucent caustic scrim',
    shortName: 'caustic scrim',
    feasibility: 'PROVEN',
    oneLine: 'tensioned theatrical sharkstooth gauze at 1.78 m catching top-projected convection ripples while staying semi-transparent from below',
    focusCam: { pos: [2.15, 1.52, 2.35], target: [0.0, 1.78, 0.0] },
    physical: {
      materials: 'Gerriets ShowTex Sharkstooth translucent voile scrim (charcoal/smoke gray for black-level control, FR B1 rated), 16 mm matte-black aluminum perimeter tension tube, 4x 1.5 mm stainless aircraft wire with M5 turnbuckles, black elastic shock-cord edge lacing',
      fabrication: 'weld or corner-pin 2.50 x 1.66 m slim aluminum hoop; sew 25 mm black webbing pocket with brass grommets every 150 mm; lace gauze taut to eliminate sag wrinkles; hang level at y = 1.78 m from overhead truss',
      dimensions: '2.50 m x 1.66 m canopy plane suspended at y = 1.78 m (0.92 m clear headroom above 0.86 m glass tabletop; 0.90 m below 2.68 m gantry)',
      costStudent: '£95–£160 (theatrical voile + electrical conduit tension hoop + wire)',
      costGallery: '£460–£740 (Gerriets ShowTex charcoal sharkstooth scrim + welded alum hoop)',
      specs: [
        ['open optical area', '58% open weave (transmits upper space, holds bright grazing caustics)'],
        ['gain / scatter', '~0.45 diffuse forward+back scatter (visible from above & below)'],
        ['sag tolerance', '<= 4 mm center deflection under 40 N perimeter lacing tension'],
        ['headroom clearance', '1.78 m rim clears standing shoulder sightlines into vitrine'],
        ['fire rating', 'DIN 4102 B1 / BS 5867 Part 2 Type B (mandatory for gallery ceiling)'],
        ['draft sensitivity', 'slight flutter > 0.3 m/s HVAC airflow; requires perimeter damping'],
      ],
      blindSpots: [
        {
          issue: 'white scrim washes out into a milky gray slab under projector black floor',
          severity: 'HIGH',
          solution: 'specify smoke-gray or charcoal sharkstooth scrim rather than pure white so unlit pixels drop into visual silence while bright amber caustics still pop',
        },
        {
          issue: 'gallery HVAC supply vents make a 4.15 m² suspended fabric visibly billow',
          severity: 'MEDIUM',
          solution: 'keep perimeter frame rigid and tensioned taut like a drumskin, and add thin 0.8 mm vertical monofilament guy lines to the gantry corners if air handling sits directly overhead',
        },
      ],
    },
    signal: {
      protocol: 'passive optical surface (driven optically by Proj A @ 60 Hz)',
      rate: '60 Hz visual caustic update',
      powerWatts: '0 W (passive fabric)',
      telemetryKind: 'optics',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <line x1="36" y1="16" x2="324" y2="16" stroke="rgba(232,224,210,0.4)" stroke-width="2"/>
  <text x="180" y="12" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">OVERHEAD GANTRY y=2.68m</text>
  <line x1="60" y1="16" x2="60" y2="76" stroke="#8fc4e8" stroke-width="1"/>
  <line x1="300" y1="16" x2="300" y2="76" stroke="#8fc4e8" stroke-width="1"/>
  <rect x="54" y="40" width="12" height="16" rx="1" fill="rgba(143,196,232,0.12)" stroke="#8fc4e8" stroke-width="0.9"/>
  <rect x="294" y="40" width="12" height="16" rx="1" fill="rgba(143,196,232,0.12)" stroke="#8fc4e8" stroke-width="0.9"/>
  <text x="28" y="51" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">M5</text>
  <text x="332" y="51" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">WIRE</text>
  <rect x="148" y="20" width="64" height="16" rx="2" fill="rgba(246,214,166,0.1)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="180" y="31" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">PROJ A UST</text>
  <polygon points="180,36 74,76 286,76" fill="rgba(246,214,166,0.06)" stroke="#f6d6a6" stroke-width="0.8" stroke-dasharray="3,2"/>
  <rect x="52" y="76" width="256" height="10" rx="2" fill="rgba(246,214,166,0.16)" stroke="#f6d6a6" stroke-width="1.2"/>
  <text x="180" y="84" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">CHARCOAL SHARKSTOOTH SCRIM · 2.50 x 1.66m @ y=1.78m</text>
  <line x1="120" y1="88" x2="108" y2="112" stroke="rgba(246,214,166,0.55)" stroke-width="1"/>
  <line x1="180" y1="88" x2="180" y2="114" stroke="rgba(246,214,166,0.55)" stroke-width="1"/>
  <line x1="240" y1="88" x2="252" y2="112" stroke="rgba(246,214,166,0.55)" stroke-width="1"/>
  <text x="180" y="128" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">42% FORWARD + BACK SCATTER · 58% OPEN WEAVE</text>
  <text x="180" y="140" text-anchor="middle" fill="rgba(232,224,210,0.6)" font-family="ui-monospace, monospace" font-size="7.5">16mm ALUM HOOP + ELASTIC LACING (40N TENSION)</text>
</svg>`,
      pinout: [
        ['4x Corner Drops', 'Gantry Eyebolts', '1.5 mm 7x7 stainless wire + swage'],
        ['4x M5 Turnbuckles', 'Hoop Corner Lugs', '±25 mm level & tilt trim'],
        ['Perimeter Grommets', '16 mm Alum Hoop', '4 mm black bungee shock-cord'],
        ['Optical Input', 'Proj A UST Beam', '0.90 m vertical throw, 2.50 m wide'],
      ],
    },
    pseudocode: {
      lang: 'glsl / touchdesigner',
      filename: 'scrim_caustic_map.frag',
      code: `// Generates high-contrast overhead caustic filaments tuned for charcoal sharkstooth scrim
uniform sampler2D uFieldTex;    // R=heat T, G=membraneH, B=ingress, A=corridor
uniform float uTime;

in vec2 vUv;
out vec4 fragColor;

float causticWave(vec2 p, float t) {
  float a = sin(p.x * 18.0 + t * 0.9 + sin(p.y * 14.0 - t * 0.6));
  float b = sin(p.y * 21.0 - t * 0.7 + cos(p.x * 16.0 + t * 0.5));
  return pow(clamp(0.5 + 0.5 * a * b, 0.0, 1.0), 4.2);
}

void main() {
  vec4 f = texture(uFieldTex, vUv);
  float heat = f.r;
  float corr = f.a;

  // Drift caustic pattern slower in trapped heat basins, faster in vented corridors
  vec2 warp = vUv + vec2(heat * 0.04, -corr * 0.06);
  float c1 = causticWave(warp, uTime);
  float c2 = causticWave(warp * 1.65 + 0.3, uTime * 1.2);

  // Scrim eats low values: boost bright filaments, hard-zero dead zones
  float intensity = (c1 * 0.65 + c2 * 0.35) * (0.25 + 1.15 * heat + 0.9 * corr);
  intensity = smoothstep(0.18, 0.95, intensity);

  vec3 warm = vec3(1.0, 0.74, 0.42) * heat;
  vec3 cool = vec3(0.56, 0.78, 0.95) * corr * 1.1;
  vec2 border = smoothstep(0.01, 0.07, vUv) * smoothstep(0.01, 0.07, 1.0 - vUv);

  fragColor = vec4((warm + cool) * intensity * border.x * border.y, 1.0);
}`,
    },
    realityGap: {
      webglAssumed: 'an ethereal floating refractive ceiling plane emitting crisp additive caustics with zero visible structure or ambient wash',
      physicsConstraint: 'fabric cannot float without tensioned perimeter hardware, and projector light hitting a horizontal voile leaks downward into the vitrine unless the weave density and throw are balanced',
      implementedSolution: 'use charcoal FR-rated sharkstooth gauze stretched tight on a slim 16 mm blackened aluminum frame, projecting high-contrast zero-pedestal caustics from a dedicated UST laser',
      fallbackIfTight: 'stretch £25 dark-gray theatrical organza over a painted 20 mm steel electrical-conduit rectangle hung with black paracord; accept minor 10 mm corner scalloping',
    },
  },
  {
    id: 'ftir_glass',
    code: '03',
    name: '18 mm ftir clear tabletop & 850 nm edge injection',
    shortName: 'ftir glass',
    feasibility: 'SOLVABLE',
    oneLine: 'edge-lit optical acrylic tabletop trapping 850 nm infrared by total internal reflection until a weighted silicone puck breaks the boundary',
    focusCam: { pos: [1.38, 1.24, 1.48], target: [0.0, 0.86, 0.05] },
    physical: {
      materials: '18 mm Tru Vue Optium Museum Acrylic (n = 1.49, <1% visible AR reflectance, anti-static) OR 15 mm low-iron Starphire glass (n = 1.52), 150x Osram SFH 4715AS 850 nm IR LEDs on 4 anodized aluminum heatsink rails, EPDM black optical isolation gasket',
      fabrication: 'CNC-trim sheet to 2.28 x 1.48 m; diamond- and flame-polish all 4 edges to optical clarity; butt-couple constant-current 850 nm LED strips inside a light-tight matte-black aluminum U-channel rim with 0.5 mm air gap; seal top joint against haze leakage',
      dimensions: '2.28 m x 1.48 m x 18 mm thick tabletop at y = 0.86 m; perimeter 7.52 m (LED pitch 50 mm); slab mass ~72 kg (acrylic) or ~114 kg (glass)',
      costStudent: '£240–£420 (12–15 mm cast clear acrylic + DIY 850 nm LED perimeter strip)',
      costGallery: '£1,450–£2,200 (18 mm Optium Museum Acrylic + CNC flame-polish + CC IR rails)',
      specs: [
        ['TIR critical angle', 'arcsin(1.0003 / 1.49) = 42.16° (acrylic) / 41.15° (Starphire)'],
        ['frustrated shift', 'silicone contact (n = 1.42) raises θc to 72.4° -> strong scatter'],
        ['IR rail load', '150x SFH 4715AS @ 30 mA nom (70 mA peak) = 22 W / 34 W'],
        ['visible reflectance', '< 1.0% AR coating (vs 8.2% bare glass ceiling reflection)'],
        ['center sag load', '18 mm acrylic spans 1.48 m with < 2.4 mm sag under 20 kg leaning'],
        ['cleaning duty', 'daily microfiber + ammonia-free antistatic wipe before opening'],
      ],
      blindSpots: [
        {
          issue: 'greasy palm prints, sleeves, and settled dust also frustrate TIR',
          severity: 'HIGH',
          solution: 'never treat raw FTIR brightness as a puck; require a sharp 68 mm ring plus 5-dot asymmetric fiducial pattern in software, and isolate leaning visitors with a raised 25 mm steel bezel bevel',
        },
        {
          issue: 'scratches on acrylic permanently glow as false 850 nm stars in the IR feed',
          severity: 'HIGH',
          solution: 'bond ultra-soft Shore 00-30 silicone bases to every puck (zero bare glass or brass touching the table) and specify abrasion-resistant Museum Acrylic or tempered Starphire',
        },
        {
          issue: '850 nm edge LEDs overheat when sealed tightly inside the blackened rim',
          severity: 'MEDIUM',
          solution: 'mount LED strips on aluminum-core PCBs thermal-taped directly to the outer steel frame as a giant heatsink, and include NTC thermal foldback above 52 °C',
        },
      ],
    },
    signal: {
      protocol: '24V constant-current PWM @ 25 kHz (flicker-free against 120 fps shutter)',
      rate: '10 Hz closed-loop rail current & NTC temp regulation',
      powerWatts: '22 W nom / 34 W peak (4 independent edge banks)',
      telemetryKind: 'ir_cam',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="64" width="28" height="32" rx="2" fill="rgba(143,196,232,0.12)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="24" y="78" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">850nm</text>
  <text x="24" y="89" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">LED</text>
  <rect x="38" y="66" width="310" height="28" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1.2"/>
  <text x="342" y="106" text-anchor="end" fill="rgba(232,224,210,0.65)" font-family="ui-monospace, monospace" font-size="7.5">18mm ACRYLIC n=1.49 (θc=42.2°)</text>
  <polyline points="38,80 78,66 118,94 158,66 190,82" fill="none" stroke="#8fc4e8" stroke-width="1.1"/>
  <polyline points="190,82 232,94 274,66 318,94" fill="none" stroke="#8fc4e8" stroke-width="0.9" stroke-dasharray="3,2" opacity="0.6"/>
  <rect x="136" y="34" width="44" height="24" rx="4" fill="rgba(246,214,166,0.12)" stroke="#f6d6a6" stroke-width="1.1"/>
  <rect x="138" y="58" width="40" height="8" fill="rgba(143,196,232,0.22)" stroke="#8fc4e8" stroke-width="0.9"/>
  <text x="158" y="49" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">PUCK</text>
  <line x1="158" y1="64" x2="158" y2="14" stroke="#f6d6a6" stroke-width="1.2" stroke-dasharray="2,2"/>
  <polygon points="158,10 154,18 162,18" fill="#f6d6a6"/>
  <text x="168" y="22" text-anchor="start" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">FTIR SCATTER → TOP IR CAM</text>
  <path d="M254,65 Q274,46 294,65" fill="rgba(229,143,124,0.16)" stroke="#e58f7c" stroke-width="1"/>
  <text x="274" y="42" text-anchor="middle" fill="#e58f7c" font-family="ui-monospace, monospace" font-size="7.5">PALM (REJECT)</text>
  <text x="14" y="128" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">4x EDGE BANKS · 150x SFH4715AS · 24V CC 25kHz PWM</text>
  <text x="14" y="140" fill="rgba(232,224,210,0.6)" font-family="ui-monospace, monospace" font-size="7.5">FLAME-POLISHED EDGES · EPDM GASKET · NTC ≤52°C</text>
</svg>`,
      pinout: [
        ['24V+ / GND (4-ch)', 'Mean Well 24V Rail', '4x constant-current buck drivers (350 mA)'],
        ['PWM_IR (25 kHz)', 'ESP32-S3 GPIO14', 'flicker-free IR gain trim'],
        ['NTC_RAIL (10k)', 'ESP32-S3 ADC1_3', 'edge aluminum heatsink temp feedback'],
        ['AMBIENT_PD', 'ESP32-S3 ADC1_4', '850 nm background drift compensation'],
      ],
    },
    pseudocode: {
      lang: 'c++ / esp32-s3',
      filename: 'ir_rail_driver.ino',
      code: `// 25 kHz flicker-free 850 nm FTIR edge-rail constant-current controller
constexpr int PIN_PWM_IR = 14;
constexpr int PIN_NTC_ADC = 4;
constexpr int PIN_AMB_PD  = 5;
constexpr float MAX_RAIL_C = 52.0f;

float railDuty = 0.62f; // nominal 30 mA/LED (22 W across 150 LEDs)

void setupIrRail() {
  // 25 kHz exceeds 120 fps global-shutter integration by >200x (zero banding)
  ledcAttach(PIN_PWM_IR, 25000, 10);
  ledcWrite(PIN_PWM_IR, (uint32_t)(railDuty * 1023.0f));
}

void stepIrRail10Hz(float camMeanRingLuma) {
  float railTempC = readNtcCelsius(PIN_NTC_ADC);
  float ambIr     = analogReadMilliVolts(PIN_AMB_PD) / 3300.0f;

  // Auto-trim IR power so frustrated puck rings sit cleanly at 78% sensor range
  float target = 0.78f + ambIr * 0.12f;
  railDuty += (target - camMeanRingLuma) * 0.04f;
  railDuty  = constrain(railDuty, 0.25f, 0.92f);

  // Hard thermal derating if enclosed steel bezel traps heat
  if (railTempC > MAX_RAIL_C) {
    float derate = constrain(1.0f - (railTempC - MAX_RAIL_C) * 0.08f, 0.30f, 1.0f);
    railDuty *= derate;
  }
  ledcWrite(PIN_PWM_IR, (uint32_t)(railDuty * 1023.0f));
}`,
    },
    realityGap: {
      webglAssumed: 'perfect ray-picked pointer coordinates hovering weightlessly over an invisible glare-free tabletop',
      physicsConstraint: 'uncoated glass acts like a mirror for ceiling fixtures, overhead opaque surfaces prevent under-table cameras, and hands/dust trigger naive FTIR touch frames',
      implementedSolution: 'edge-inject 850 nm NIR into 18 mm anti-reflective Museum Acrylic and read frustrated TIR contact rings straight through clear borosilicate pucks from dual overhead cameras',
      fallbackIfTight: 'use standard 12 mm cast acrylic (£140) with flame-polished edges + matte black ceiling drape over the crit bay to kill overhead specular glare',
    },
  },
  {
    id: 'optical_pucks',
    code: '04',
    name: 'weighted borosilicate lens pucks & silicone fiducials',
    shortName: 'optical pucks',
    feasibility: 'PROVEN',
    oneLine: '420 g plano-convex glass pucks in blackened brass collars whose clear silicone bases frustrate tir and reveal 5-dot ir codes from above',
    focusCam: { pos: [0.58, 1.18, 0.92], target: [-0.12, 0.88, 0.04] },
    physical: {
      materials: '6x Ø68 mm Schott Borofloat 33 plano-convex lenses (f = 140 mm, >91% transmission @ 850 nm), CNC-turned blackened brass outer grip collars (~285 g each, total puck ~420 g), cast Smooth-On Mold Star 15 / Ecoflex Shore 00-30 clear optical silicone contact rings, laser-cut IR-opaque 5-dot fiducial reticle',
      fabrication: 'turn 6 knurled brass collars with stepped lens seat and blackened patina; degas and cast 2.5 mm thick soft silicone rings in 3D-printed Delrin molds so bottom contact is optically flat; embed asymmetric 5-dot micro-reticle inside the silicone ring',
      dimensions: 'Ø76 mm outer collar x 28 mm tall (Ø68 mm clear optical aperture); 420 g each (gives 9.4 kPa contact pressure for instant TIR coupling)',
      costStudent: '£75–£130 (6x off-shelf 68 mm condenser lenses + 3D-printed weighted collars + silicone)',
      costGallery: '£420–£680 (6x Borofloat lenses + CNC blackened brass collars + etched fiducials)',
      specs: [
        ['850 nm transmission', '> 91% through borosilicate glass (cameras read fiducials through puck)'],
        ['visible refraction', 'f = +140 mm concentrates overhead beam into real caustic halo on silk'],
        ['contact pressure', '420 g over 4.4 cm² silicone ring -> air gap < 200 nm (full FTIR)'],
        ['silicone index', 'n = 1.42 Shore 00-30 compliant elastomer (zero glass scratching)'],
        ['fiducial lexicon', '6 unique asymmetric 5-dot codes (F01-A..F06-R), 360° orientation'],
        ['slide ergonomics', 'dry silicone grips; micro-textured inner ring allows smooth 2-finger glide'],
      ],
      blindSpots: [
        {
          issue: 'sticky Shore 00-30 silicone grabs like a suction cup when sliding pucks across acrylic',
          severity: 'HIGH',
          solution: 'recess a thin outer PTFE glide lip 0.25 mm above the resting silicone plane so lifting/tilting glides smoothly while full weight presses the silicone into optical contact',
        },
        {
          issue: 'visitors drop a 420 g brass-rimmed puck from 20 cm and crack or gouge the tabletop',
          severity: 'MEDIUM',
          solution: 'wrap the lower 4 mm outer chamfer of the brass collar in an inset matte-black silicone bumper O-ring so metal can never strike the acrylic directly',
        },
      ],
    },
    signal: {
      protocol: 'passive optical transponder (FTIR ring + 5-dot 850 nm fiducial)',
      rate: 'continuous optical coupling, sampled @ 120 Hz',
      powerWatts: '0 W (zero batteries, zero charging)',
      telemetryKind: 'optics',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <text x="96" y="16" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">SECTION (420g WEIGHTED)</text>
  <path d="M44,54 Q96,30 148,54 L148,66 L44,66 Z" fill="rgba(143,196,232,0.14)" stroke="#8fc4e8" stroke-width="1.2"/>
  <text x="96" y="57" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">BOROSILICATE f=140</text>
  <rect x="34" y="48" width="10" height="28" rx="1" fill="rgba(246,214,166,0.22)" stroke="#f6d6a6" stroke-width="1"/>
  <rect x="148" y="48" width="10" height="28" rx="1" fill="rgba(246,214,166,0.22)" stroke="#f6d6a6" stroke-width="1"/>
  <rect x="44" y="66" width="104" height="10" fill="rgba(143,196,232,0.25)" stroke="#8fc4e8" stroke-width="0.9"/>
  <text x="96" y="92" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">BRASS COLLAR + SILICONE RING</text>
  <line x1="20" y1="77" x2="174" y2="77" stroke="#e8e4dc" stroke-width="1.5"/>
  <text x="96" y="108" text-anchor="middle" fill="rgba(232,224,210,0.65)" font-family="ui-monospace, monospace" font-size="7.5">18mm FTIR TABLETOP</text>
  <line x1="196" y1="12" x2="196" y2="136" stroke="rgba(232,224,210,0.2)" stroke-dasharray="2,3"/>
  <text x="278" y="16" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">TOP IR VIEW (F01-A)</text>
  <circle cx="278" cy="74" r="40" fill="rgba(143,196,232,0.06)" stroke="#f6d6a6" stroke-width="2.2"/>
  <circle cx="278" cy="74" r="30" fill="none" stroke="rgba(232,224,210,0.3)" stroke-width="0.8" stroke-dasharray="2,2"/>
  <circle cx="278" cy="54" r="3.2" fill="#8fc4e8"/>
  <circle cx="296" cy="68" r="3.2" fill="#8fc4e8"/>
  <circle cx="288" cy="90" r="3.2" fill="#8fc4e8"/>
  <circle cx="264" cy="86" r="3.2" fill="#8fc4e8"/>
  <circle cx="266" cy="64" r="3.2" fill="#e8e4dc"/>
  <line x1="278" y1="74" x2="278" y2="54" stroke="#e8e4dc" stroke-width="0.8"/>
  <text x="278" y="130" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">Ø68mm RING + 5-DOT CONSTELLATION</text>
</svg>`,
      pinout: [
        ['Plano-Convex Lens', 'Overhead Proj Beams', 'focuses visible light down onto silk'],
        ['850 nm Clear Path', 'Overhead IR Cameras', '91% NIR window straight to fiducial'],
        ['Silicone Ring', '18 mm FTIR Surface', 'frustrates TIR into bright Ø68 mm halo'],
        ['5-Dot Reticle', 'OpenCV Decoder', 'encodes ID F01-A..F06-R + angle'],
      ],
    },
    pseudocode: {
      lang: 'python / opencv',
      filename: 'fiducial_decode.py',
      code: `# Verifies annular FTIR ring and decodes 5-dot asymmetric constellation through clear lens
import cv2, numpy as np

KNOWN_SIGNATURES = {
    'F01-A': [0.42, 0.58, 0.71, 0.89], # sorted normalized pairwise chord ratios
    'F02-C': [0.36, 0.54, 0.77, 0.91],
    'F03-E': [0.48, 0.61, 0.69, 0.94],
}

def decode_puck_candidate(ir_warp, contour):
    (cx, cy), r_px = cv2.minEnclosingCircle(contour)
    # Reject palms/sleeves: true puck ring radius must sit within 64..74 mm in warped UV space
    if not (28.0 <= r_px <= 36.0):
        return None
    ring_mask = np.zeros(ir_warp.shape, np.uint8)
    cv2.circle(ring_mask, (int(cx), int(cy)), int(r_px * 0.78), 255, -1)
    interior = cv2.bitwise_and(ir_warp, ir_warp, mask=ring_mask)

    _, dots_bin = cv2.threshold(interior, 165, 255, cv2.THRESH_BINARY)
    cnts, _ = cv2.findContours(dots_bin, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    pts = [cv2.minEnclosingCircle(c)[0] for c in cnts if 6 <= cv2.contourArea(c) <= 90]
    if len(pts) != 5:
        return None

    # Compute rotation-invariant sorted distance ratios from centroid
    arr = np.array(pts, dtype=np.float32)
    dists = np.sort(np.linalg.norm(arr - np.array([cx, cy]), axis=1))
    ratios = (dists[:-1] / (dists[-1] + 1e-5)).tolist()
    best_id, err = min(
        ((k, np.max(np.abs(np.array(v) - ratios))) for k, v in KNOWN_SIGNATURES.items()),
        key=lambda x: x[1],
    )
    return {'fiducial': best_id, 'cx': cx, 'cy': cy, 'conf': float(1.0 - err * 4.0)} if err < 0.07 else None`,
    },
    realityGap: {
      webglAssumed: 'glowing intangible glass prisms that can be dragged with a mouse and magically know their own ID and leverage without weight, friction, or power',
      physicsConstraint: 'battery-powered NFC/IMU pucks die mid-exhibition, while opaque wooden pucks block overhead IR cameras from seeing the FTIR contact underneath',
      implementedSolution: 'build 100% passive weighted borosilicate lens pucks that are optically transparent at 850 nm, pairing real visible refraction with an overhead-readable silicone FTIR ring + 5-dot fiducial',
      fallbackIfTight: 'buy 6x £9 magnifying condenser lenses (Ø70 mm), print black PLA collars weighted with steel M12 washers + £18 Mold Star silicone rings poured in laser-cut acrylic molds',
    },
  },
  {
    id: 'ir_vision',
    code: '05',
    name: 'dual global-shutter 850 nm ir tracking cameras',
    shortName: 'ir vision',
    feasibility: 'SOLVABLE',
    oneLine: 'two gantry-mounted 120 fps monochrome cameras behind 850 nm bandpass filters fusing stereo homographies to ignore projector light and leaning heads',
    focusCam: { pos: [-2.10, 2.15, 2.10], target: [0.0, 2.05, 0.0] },
    physical: {
      materials: '2x OV9281 1280x800 monochrome global-shutter USB3 camera modules (or Basler/FLIR PoE in gallery), 2x 3.6 mm low-distortion M12 lenses (HFOV ~78°), 2x 850 nm ±15 nm narrow optical bandpass filters (OD4 visible block), 10 m active USB3 optical repeater cables',
      fabrication: 'machine twin anodized stereo brackets bolted to gantry truss at x = ±0.68 m, y = 2.66 m angled slightly inward at 14° so both cameras see the entire 2.28 x 1.48 m tabletop past the scrim rim; focus-lock lenses with UV glue',
      dimensions: '2 pods @ 42 x 42 x 36 mm on gantry y = 2.68 m (baseline 1.36 m, slant distance 1.94 m to tabletop -> ~1.9 mm/px ground resolution)',
      costStudent: '£110–£180 (2x Arducam OV9281 USB global-shutter + 850 nm M12 bandpass filters)',
      costGallery: '£620–£980 (2x industrial PoE/USB3 global-shutter cams + Edmund Optics 850 nm filters)',
      specs: [
        ['shutter & rate', '120 fps global shutter (zero motion skew during fast puck slides)'],
        ['spectral rejection', '850 nm ±15 nm OD4 filter blocks >99.99% of visible projector light'],
        ['spatial precision', '1280x800 over 2.28 m -> 1.8 mm/px raw, ~0.4 mm sub-pixel centroid'],
        ['end-to-end latency', '8.3 ms frame + 1.8 ms OpenCV warp/match -> ~10 ms total'],
        ['stereo baseline', '1.36 m separation: a single leaning head never blinds both views'],
        ['calibration target', '4 corner 850 nm reference LEDs recessed in bezel for auto-homography'],
      ],
      blindSpots: [
        {
          issue: 'scrim at y = 1.78 m partially sits in the camera line of sight if mounted at gantry center',
          severity: 'HIGH',
          solution: 'offset both IR pods onto gantry outriggers at z = ±0.92 m looking obliquely under the scrim edge, OR rely on the sharkstooth 58% open weave only if calibrated through a clean matte baffle (outrigger clearance is far sharper)',
        },
        {
          issue: 'halogen gallery track lights or afternoon window sunlight flood 850 nm NIR',
          severity: 'HIGH',
          solution: 'enforce dark-gallery LED lighting only (white phosphor LEDs emit virtually zero energy at 850 nm), and run dynamic rolling background subtraction at 0.5 Hz',
        },
      ],
    },
    signal: {
      protocol: '2x USB 3.0 UVC (RAW8 monochrome) -> OSC/UDP /puck @ 120 Hz',
      rate: '120 Hz synchronized capture, ~8.4 ms tracking latency',
      powerWatts: '5 W nom / 7 W peak (bus-powered + active hub)',
      telemetryKind: 'ir_cam',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <rect x="16" y="12" width="132" height="36" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="82" y="26" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">CAM L · OV9281 120fps</text>
  <text x="82" y="39" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">850nm ±15nm BP · x=-0.68m</text>
  <rect x="212" y="12" width="132" height="36" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="278" y="26" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">CAM R · OV9281 120fps</text>
  <text x="278" y="39" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">850nm ±15nm BP · x=+0.68m</text>
  <line x1="148" y1="30" x2="212" y2="30" stroke="#f6d6a6" stroke-width="1" stroke-dasharray="3,2"/>
  <text x="180" y="25" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">FSYNC</text>
  <line x1="82" y1="48" x2="140" y2="76" stroke="#8fc4e8" stroke-width="1"/>
  <line x1="278" y1="48" x2="220" y2="76" stroke="#8fc4e8" stroke-width="1"/>
  <polygon points="140,76 131,75 135,69" fill="#8fc4e8"/>
  <polygon points="220,76 225,69 229,75" fill="#8fc4e8"/>
  <rect x="74" y="76" width="212" height="34" rx="2" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="180" y="90" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">DUAL HOMOGRAPHY + PALM GATE</text>
  <text x="180" y="102" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">STEREO OCCLUSION FUSION · 8.4ms</text>
  <line x1="180" y1="110" x2="180" y2="128" stroke="#8fc4e8" stroke-width="1.2"/>
  <polygon points="180,132 176,125 184,125" fill="#8fc4e8"/>
  <text x="180" y="143" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="8">OSC UDP :9000 → /puck [id, u, v, conf]</text>
</svg>`,
      pinout: [
        ['USB3 Port A (AOC)', 'Cam L OV9281', '1280x800 Y8 @ 120 fps'],
        ['USB3 Port B (AOC)', 'Cam R OV9281', '1280x800 Y8 @ 120 fps'],
        ['FSYNC Twisted Pair', 'Cam L <-> Cam R', '120 Hz hardware frame trigger'],
        ['UDP Localhost:9000', 'PDE Compute Core', 'OSC /puck [fiducial, u, v, conf]'],
      ],
    },
    pseudocode: {
      lang: 'python / opencv',
      filename: 'stereo_ftir_fusion.py',
      code: `# Stereo 850 nm IR homography fusion with head-occlusion handover and OSC output
import cv2, numpy as np
from pythonosc.udp_client import SimpleUDPClient

osc = SimpleUDPClient('127.0.0.1', 9000)
H_L = np.load('calib/homography_cam_L.npy') # 3x3 -> tabletop UV (1140x740 px)
H_R = np.load('calib/homography_cam_R.npy')

def process_stereo_pair(frame_l, frame_r, bg_model):
    wl = cv2.warpPerspective(frame_l, H_L, (1140, 740))
    wr = cv2.warpPerspective(frame_r, H_R, (1140, 740))

    # Max-fusion recovers pucks occluded by a leaning visitor in one camera view
    fused = np.maximum(wl, wr)
    diff = cv2.subtract(fused, bg_model)
    _, mask = cv2.threshold(diff, 42, 255, cv2.THRESH_BINARY)
    cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    valid_pucks = []
    for c in cnts:
        area = cv2.contourArea(c)
        perim = cv2.arcLength(c, True) + 1e-5
        circ = 4.0 * np.pi * area / (perim * perim)
        # Palms/sleeves fail circularity (<0.72) or exceed Ø80 mm area cap
        if 1800 <= area <= 4800 and circ > 0.72:
            hit = decode_puck_candidate(diff, c)
            if hit:
                valid_pucks.append(hit)

    for p in valid_pucks:
        osc.send_message('/puck', [p['fiducial'], p['cx'] / 1140.0, p['cy'] / 740.0, p['conf']])`,
    },
    realityGap: {
      webglAssumed: 'zero-latency, 100% noise-free cursor raycasts with zero occlusion from visitor bodies',
      physicsConstraint: 'an under-table camera is blocked by the actuated silk membrane and urban plinth, while a single overhead camera gets blinded whenever someone leans across the tabletop',
      implementedSolution: 'mount two synchronized 120 fps global-shutter 850 nm cameras on opposing gantry outriggers and fuse their homography-warped views with strict circularity + fiducial gates',
      fallbackIfTight: 'run one £55 OV9281 camera offset slightly to the rear truss (away from front-edge visitors); accept occasional 0.5 s track holds when someone leans dead-center',
    },
  },
  {
    id: 'hazed_chamber',
    code: '06',
    name: 'sealed low-iron vitrine & controlled micro-haze',
    shortName: 'hazed chamber',
    feasibility: 'UNFEASIBLE AS IMAGINED',
    oneLine: 'sealed glass chamber holding 14 ppm glycol micro-haze for straight tyndall cones—curved floating arcs and self-lit fireflies cannot exist in real air',
    focusCam: { pos: [1.92, 0.92, 1.98], target: [0.0, 0.60, 0.0] },
    physical: {
      materials: '10 mm low-iron tempered perimeter glass panels (4 sides, mitered UV-bonded or silicone-sealed into blackened steel corner angles), Look Solutions / micro-glycol oil-free theatrical hazer (1–2 µm dry aerosol, NOT wet ultrasonic water mist), PMS5003 laser particulate sensor, SHT41 temp/RH sensor, 2x Noctua NF-A8 12V laminar fans, HEPA+carbon recirculating filter',
      fabrication: 'glaze 4 perimeter walls between y = 0.28 m and y = 0.86 m with removable silicone-gasketed front service panel; mill narrow 8 mm laminar haze injection slot along back-right plinth seam and return grille on front-left; duct to recessed micro-haze cartridge in bay',
      dimensions: '2.28 m x 1.48 m x 0.58 m sealed chamber (1.96 m³ air volume); optical clarity maintained at 12–18 ppm (~0.55 normalized Tyndall density)',
      costStudent: '£160–£290 (6 mm clear acrylic perimeter walls + mini glycol hazer + PMS5003 + ESP32)',
      costGallery: '£1,150–£1,850 (10 mm low-iron tempered perimeter glass + dry micro-haze PID loop + HEPA)',
      specs: [
        ['chamber volume', '2.28 x 1.48 x 0.58 m = 1.96 m³ sealed optical cavity'],
        ['target aerosol', '14 ppm ±2 ppm dry 1.5 µm glycol-water micro-haze (zero fogging)'],
        ['beam optics', 'strictly straight-line Tyndall cones (Mie forward scatter)'],
        ['fluid consumption', '~4 mL/hr closed-loop (~35 mL/day; refill weekly)'],
        ['dew-point guard', 'locks out injection if chamber RH > 68% or ΔT_glass < 3 °C'],
        ['recirculation', '0.04 m/s laminar drift so haze looks calm, never turbulent smoke'],
      ],
      blindSpots: [
        {
          issue: 'cheap ultrasonic water foggers immediately condense milky droplets on the underside of the cold FTIR glass, blinding the optics',
          severity: 'HIGH',
          solution: 'never use ultrasonic water mist inside a sealed glass vitrine; use a theatrical dry-glycol micro-hazer (1–2 µm droplets) held strictly under 20 ppm with an SHT41 dew-point interlock',
        },
        {
          issue: 'glycol film slowly coats the inside glass and silk membrane over a 4-week exhibition',
          severity: 'HIGH',
          solution: 'hinge or cam-lock one front glass panel for a 10-minute weekly interior wipe, and run an activated-carbon bypass loop overnight so residual aerosol clears completely',
        },
        {
          issue: 'fire alarm optical smoke detectors in gallery ceilings trip if the vitrine leaks',
          severity: 'MEDIUM',
          solution: 'run the chamber at -2 Pa slight negative pressure through a small HEPA+carbon exhaust scrub fan so air leaks IN, never OUT into the gallery ceiling',
        },
      ],
    },
    signal: {
      protocol: 'ESP32-S3 UART (PMS5003) + I2C (SHT41) -> 12V PWM pump & fan PID',
      rate: '1 Hz particulate closed-loop PID + 0.5 Hz telemetry over USB-Serial',
      powerWatts: '24 W nom / 95 W peak (intermittent micro-heater burst)',
      telemetryKind: 'haze',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <rect x="112" y="14" width="184" height="78" rx="2" fill="rgba(232,224,210,0.04)" stroke="#e8e4dc" stroke-width="1.2"/>
  <text x="204" y="26" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">SEALED VITRINE (1.96 m³)</text>
  <polygon points="160,14 134,88 186,88" fill="rgba(246,214,166,0.12)" stroke="#f6d6a6" stroke-width="0.9" stroke-dasharray="3,2"/>
  <polygon points="244,14 218,88 270,88" fill="rgba(246,214,166,0.12)" stroke="#f6d6a6" stroke-width="0.9" stroke-dasharray="3,2"/>
  <text x="204" y="58" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">STRAIGHT TYNDALL CONES</text>
  <text x="204" y="72" text-anchor="middle" fill="#e58f7c" font-family="ui-monospace, monospace" font-size="7.5">NO CURVED ARCS / FIREFLIES</text>
  <rect x="12" y="24" width="84" height="28" rx="2" fill="rgba(246,214,166,0.08)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="54" y="36" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">MICRO-HAZER</text>
  <text x="54" y="47" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">GLYCOL 1.5µm</text>
  <line x1="96" y1="38" x2="112" y2="38" stroke="#f6d6a6" stroke-width="1.2"/>
  <polygon points="112,38 106,35 106,41" fill="#f6d6a6"/>
  <rect x="304" y="34" width="46" height="44" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="327" y="50" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">PMS</text>
  <text x="327" y="61" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">5003</text>
  <text x="327" y="72" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7">SHT41</text>
  <line x1="296" y1="56" x2="304" y2="56" stroke="#8fc4e8" stroke-width="1"/>
  <rect x="92" y="108" width="176" height="28" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="180" y="120" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">ESP32-S3 PID (14 ppm TARGET)</text>
  <text x="180" y="131" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">DEW-POINT LOCK + -2Pa HEPA SCRUB</text>
  <polyline points="327,78 327,122 268,122" fill="none" stroke="#8fc4e8" stroke-width="1"/>
  <polyline points="92,122 54,122 54,52" fill="none" stroke="#f6d6a6" stroke-width="1"/>
  <polygon points="54,52 51,58 57,58" fill="#f6d6a6"/>
</svg>`,
      pinout: [
        ['UART2 RX/TX', 'PMS5003 Laser Sensor', '9600 bps PM1.0/PM2.5 scatter count'],
        ['I2C SDA/SCL', 'Sensirion SHT41', 'chamber temp & RH dew-point guard'],
        ['MOSFET CH1 (12V)', 'Micro-Haze Pump', '0.5..4 s pulsed injection bursts'],
        ['PWM CH2 (25kHz)', '2x Noctua NF-A8', 'laminar intake + -2 Pa HEPA exhaust'],
      ],
    },
    pseudocode: {
      lang: 'c++ / esp32-s3',
      filename: 'haze_pid_loop.ino',
      code: `// Closed-loop 14 ppm micro-haze PID with strict glass dew-point lockout
struct ChamberState { float pm25_ppm; float tempC; float rhPct; };

constexpr float TARGET_PPM = 14.0f;
constexpr float MAX_RH_PCT = 68.0f;
float integralErr = 0.0f;

float calcDewPointC(float T, float RH) {
  float a = 17.625f, b = 243.04f;
  float g = logf(RH / 100.0f) + (a * T) / (b + T);
  return (b * g) / (a - g);
}

void stepHazeController1Hz(const ChamberState& s, float glassTempC) {
  float dewC = calcDewPointC(s.tempC, s.rhPct);
  bool condensationRisk = (s.rhPct > MAX_RH_PCT) || ((glassTempC - dewC) < 3.0f);

  if (condensationRisk) {
    setHazePump(0.0f);
    setExhaustFanPwm(0.85f); // purge damp air through HEPA+carbon scrub
    return;
  }

  float err = TARGET_PPM - s.pm25_ppm;
  integralErr = constrain(integralErr + err * 0.05f, -4.0f, 6.0f);
  float u = constrain(err * 0.22f + integralErr * 0.10f, 0.0f, 1.0f);

  // Pulse glycol pump cleanly; keep laminar fan slow (0.28) to avoid swirling smoke
  setHazePump(u > 0.15f ? u : 0.0f);
  setIntakeFanPwm(0.26f);
  setExhaustFanPwm(s.pm25_ppm > TARGET_PPM + 3.0f ? 0.55f : 0.18f);
}`,
    },
    realityGap: {
      webglAssumed: 'curved luminous plasma filaments arching mid-air between glass pucks and self-glowing heat fireflies drifting in open space',
      physicsConstraint: 'photons in homogeneous air travel strictly in straight lines—you cannot bend a projector beam into a glowing floating arc or make dark aerosol droplets emit their own light outside a beam',
      implementedSolution: 'replace mid-air arcs with bright projected caustic routing corridors directly across the undulating silk membrane and urban canyons, and restrict volumetric air light honestly to straight downward Tyndall cones illuminated by the overhead projectors and glass pucks',
      fallbackIfTight: 'skip active haze completely for a 1-day student crit and rely purely on the dual-layer silk + upper caustic scrim; re-add haze only when sealed glass and glycol pump are tested',
    },
  },
  {
    id: 'actuated_silk',
    code: '07',
    name: '35-node actuated translucent silk-organza membrane',
    shortName: 'actuated silk',
    feasibility: 'COMPROMISES FORM',
    oneLine: 'tensioned habotai silk-organza lifted from below by 35 ptfe-tipped push-rods—honest faceted topography replacing WebGL’s impossible infinite-res cloth',
    focusCam: { pos: [1.32, 0.78, 1.38], target: [0.0, 0.44, 0.0] },
    physical: {
      materials: '8-momme natural off-white Habotai silk-organza (FR-treated, high diffuse transmission + slight specular sheen), 35x Ø16 mm turned PTFE dome tips (radiused to prevent puncture), 2 mm elastic perimeter tension cord running through matte-black steel edge cleats',
      fabrication: 'cut silk 80 mm oversize per side; French-hem perimeter tunnel for continuous elastic tension wire; stitch subtle small silicone grip rings on underside at the 35 pin contact centers so fabric tracks both lift and pull-down depressions cleanly without slipping',
      dimensions: '2.24 m x 1.44 m suspended plane; resting y = 0.355 m; active stroke +0..+155 mm (peak y = 0.51 m); discrete pin pitch 289 mm (X) x 266 mm (Z)',
      costStudent: '£65–£110 (Habotai silk-organza + elastic hem wire + 35x delrin/PTFE beads)',
      costGallery: '£320–£540 (FR-certified silk-organza + custom machined PTFE tip domes + tension ring)',
      specs: [
        ['control resolution', '7 x 5 = 35 discrete elevation pins (vs 2,688 WebGL vertices)'],
        ['pin pitch', '288.8 mm (X) x 266.4 mm (Z) across 1.73 x 1.07 m active zone'],
        ['stroke envelope', '0..155 mm vertical; max neighbor step capped <= 48 mm'],
        ['optical behavior', '~52% diffuse reflection (catches caustics) + ~38% transmission'],
        ['elastic recovery', '2 mm shock-cord perimeter takes up ~4% area stretch cleanly'],
        ['service life', 're-tension hem monthly; spare pre-hemmed silk membrane £60'],
      ],
      blindSpots: [
        {
          issue: 'when one pin rises 155 mm next to a 10 mm valley, non-stretch silk tents tightly and lifts neighboring pins or tears at the hem',
          severity: 'HIGH',
          solution: 'enforce a software spatial slope limiter (neighbor height delta <= 48 mm), cut the silk on a 45° bias (bias-cut silk stretches 12–15% smoothly!), and couple the perimeter with elastic shock-cord',
        },
        {
          issue: 'silk only pushes UP—creating a crisp depression valley under a puck requires either pre-tension baseline height or magnetic underside pull',
          severity: 'MEDIUM',
          solution: 'set resting thermal equilibrium at mid-stroke (~65 mm) and stitch tiny 4 mm neodymium keeper discs above each PTFE dome so pins actively pull down into basins when pucks vent heat',
        },
      ],
    },
    signal: {
      protocol: 'mechanical displacement coupled via 35x PTFE domes (60 Hz kinematics)',
      rate: '60 Hz target update, mechanical slew max 88 mm/s',
      powerWatts: '0 W (passive fabric driven by actuator bay)',
      telemetryKind: 'actuators',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <text x="180" y="14" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">BIAS-CUT SILK-ORGANZA PROFILE (7x5 PIN MATRIX)</text>
  <path d="M26,76 C56,76 66,44 92,44 C118,44 134,68 164,68 C194,68 210,32 238,32 C266,32 282,64 304,64 C320,64 328,76 334,76" fill="none" stroke="#f6d6a6" stroke-width="1.8"/>
  <circle cx="92" cy="46" r="3" fill="#e8e4dc"/>
  <circle cx="164" cy="70" r="3" fill="#e8e4dc"/>
  <circle cx="238" cy="34" r="3" fill="#e8e4dc"/>
  <circle cx="304" cy="66" r="3" fill="#e8e4dc"/>
  <line x1="92" y1="49" x2="92" y2="106" stroke="#8fc4e8" stroke-width="1.4"/>
  <line x1="164" y1="73" x2="164" y2="106" stroke="#8fc4e8" stroke-width="1.4"/>
  <line x1="238" y1="37" x2="238" y2="106" stroke="#8fc4e8" stroke-width="1.4"/>
  <line x1="304" y1="69" x2="304" y2="106" stroke="#8fc4e8" stroke-width="1.4"/>
  <rect x="14" y="72" width="12" height="8" rx="1" fill="none" stroke="#e58f7c" stroke-width="1"/>
  <rect x="334" y="72" width="12" height="8" rx="1" fill="none" stroke="#e58f7c" stroke-width="1"/>
  <text x="24" y="92" text-anchor="middle" fill="#e58f7c" font-family="ui-monospace, monospace" font-size="7">HEM</text>
  <text x="336" y="92" text-anchor="middle" fill="#e58f7c" font-family="ui-monospace, monospace" font-size="7">CORD</text>
  <line x1="38" y1="96" x2="322" y2="96" stroke="rgba(232,224,210,0.45)" stroke-width="1.2" stroke-dasharray="4,2"/>
  <text x="180" y="121" text-anchor="middle" fill="rgba(232,224,210,0.72)" font-family="ui-monospace, monospace" font-size="7.5">PLINTH DATUM y=0.28m · 35x PTFE DOMES</text>
  <line x1="238" y1="24" x2="304" y2="24" stroke="#8fc4e8" stroke-width="0.8"/>
  <text x="271" y="21" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">289mm PITCH</text>
  <text x="180" y="137" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">STROKE 0..155mm · MAX ΔH NEIGHBOR ≤48mm · MAGNETIC PULL</text>
</svg>`,
      pinout: [
        ['35x PTFE Domes', 'Ø3 mm Carbon Rods', 'press-fit spherical radius R=8 mm'],
        ['35x Ø4 mm Magnets', 'Silk Underside Tabs', 'couples downward valley depression'],
        ['Perimeter Shock Cord', 'Frame Edge Cleats', 'absorbs 14% bias-cut stretch'],
        ['Projected Surface', 'Proj B1 & B2', 'carries routing caustics & heat glow'],
      ],
    },
    pseudocode: {
      lang: 'python / numpy',
      filename: 'membrane_rbf_solver.py',
      code: `# Maps 64x42 thermal PDE to 35 safe pin targets with neighbor-slope fabric protection
import numpy as np

ACT_MAX_MM = 155.0
MAX_NEIGHBOR_DELTA_MM = 48.0 # prevents silk tent tearing across 266 mm span

def solve_safe_pin_targets(T_grid, mass_grid, ingress_grid, corridor_grid, node_uvs):
    raw = np.zeros((5, 7), dtype=np.float32)
    for idx, (u, v) in enumerate(node_uvs):
        r, c = divmod(idx, 7)
        heat = bilinear(T_grid, u, v)
        mass = bilinear(mass_grid, u, v)
        ing  = bilinear(ingress_grid, u, v)
        corr = bilinear(corridor_grid, u, v)
        lift = (0.34 * mass + 0.72 * (max(0.0, heat) ** 1.32)) * ACT_MAX_MM
        raw[r, c] = np.clip(lift - ing * 92.0 - corr * 34.0, 4.0, ACT_MAX_MM)

    # Iterative Jacobi slope clamp so adjacent pins never over-strain bias-cut silk
    safe = raw.copy()
    for _ in range(6):
        nxt = safe.copy()
        for r in range(5):
            for c in range(7):
                for dr, dc in ((-1,0), (1,0), (0,-1), (0,1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < 5 and 0 <= nc < 7:
                        diff = safe[r, c] - safe[nr, nc]
                        if abs(diff) > MAX_NEIGHBOR_DELTA_MM:
                            nxt[r, c] -= 0.25 * (diff - np.sign(diff) * MAX_NEIGHBOR_DELTA_MM)
        safe = np.clip(nxt, 4.0, ACT_MAX_MM)
    return (safe * 10.0).astype(np.uint16).ravel() # 0.1 mm fixed-point for Teensy`,
    },
    realityGap: {
      webglAssumed: 'an infinitely smooth 2,688-vertex elastic fluid mesh rippling at 60 fps with crisp micro-waves and zero tension limits',
      physicsConstraint: 'a real suspended fabric driven by 35 discrete push-rods can only express 35 spatial degrees of freedom—creating gentle faceted catenary tents with finite slew speed',
      implementedSolution: 'embrace the physical 7x5 matrix honestly: bias-cut silk-organza over PTFE domes with magnetic pull-down keepers and slope clamping, using stereo surface projection to carry fine high-frequency routing detail across the macro fabric contours',
      fallbackIfTight: 'drop to a 4x4 (16-pin) matrix on 500 mm pitch with stretch matte-white spandex/lycra blend (easier than silk to tension cleanly, slightly less translucent)',
    },
  },
  {
    id: 'urban_plinth',
    code: '08',
    name: 'cnc matte basalt-resin relief & ptfe guide bores',
    shortName: 'urban plinth',
    feasibility: 'PROVEN',
    oneLine: 'cnc-milled matte charcoal urban massing on a rigid aluminum-birch datum plate drilled with 35 precision ptfe sleeves for the push-rods',
    focusCam: { pos: [-1.45, 0.68, 1.32], target: [-0.08, 0.32, 0.0] },
    physical: {
      materials: 'pigmented black Jesmonite AC100 mineral-resin cast blocks OR CNC-machined Richlite phenolic composite (matte charcoal, <4% reflectance), 18 mm phenolic-faced birch ply + 3 mm aluminum stiffening sub-plate, 35x pressed Ø3.2 mm ID / Ø6 mm OD virgin PTFE guide bushings',
      fabrication: 'CNC-mill urban massing quadrants directly from map.js block coordinates (avoiding all 35 bore centers by >= 8 mm); bond blocks onto pre-drilled datum deck; press-fit 25 mm long chamfered PTFE sleeves vertically through deck so push-rods glide silently without wobble',
      dimensions: '2.28 m x 1.48 m datum deck at y = 0.28 m; urban blocks rise +26..+90 mm (y = 0.306..0.370 m); 35 vertical guide bores on 289 x 266 mm grid',
      costStudent: '£140–£240 (CNC birch ply + black-pigmented Jesmonite AC100 + 35x PTFE tubing)',
      costGallery: '£880–£1,420 (CNC Richlite / cast basalt mineral composite + welded steel frame)',
      specs: [
        ['surface reflectance', '< 4% matte mineral finish (kills bounce glare under silk)'],
        ['bore alignment', '±0.20 mm CNC registration to actuator chassis below'],
        ['bushing friction', 'virgin PTFE vs pultruded carbon rod: μ ≈ 0.05 (zero oil lube)'],
        ['block clearance', 'all urban massing offset >= 8 mm from 35 bore centers'],
        ['deck flatness', '< 0.8 mm warp over 2.28 m via 40x20 steel cross-ribs below'],
        ['modular service', 'split into 4 lift-out magnetic quadrants for bay maintenance'],
      ],
      blindSpots: [
        {
          issue: 'seasonal humidity swells an unsealed MDF/ply datum deck by 2 mm, binding all 35 push-rods against the steel bay below',
          severity: 'HIGH',
          solution: 'never use raw MDF; use phenolic-sealed marine birch ply bonded to a 3 mm aluminum datum sheet (or CNC-drilled 6 mm aluminum plate) and give PTFE bushings a 0.25 mm radial running clearance',
        },
        {
          issue: 'if one stepper fails mid-exhibition, lifting a single 2.28 m monolithic plinth requires dismantling the entire glass vitrine',
          severity: 'MEDIUM',
          solution: 'fabricate the urban relief as 4 keyed quadrant tiles that lift straight up off locating dowel pins once the front glass service panel opens',
        },
      ],
    },
    signal: {
      protocol: 'passive mechanical datum + optical thermal-mass relief',
      rate: 'static geometry (0 Hz)',
      powerWatts: '0 W (passive structure)',
      telemetryKind: 'thermal',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <text x="180" y="14" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">URBAN PLINTH SECTION · PTFE GUIDE BORES</text>
  <rect x="26" y="42" width="38" height="34" fill="rgba(232,224,210,0.12)" stroke="#e8e4dc" stroke-width="1"/>
  <rect x="86" y="30" width="44" height="46" fill="rgba(232,224,210,0.12)" stroke="#e8e4dc" stroke-width="1"/>
  <rect x="164" y="48" width="40" height="28" fill="rgba(232,224,210,0.12)" stroke="#e8e4dc" stroke-width="1"/>
  <rect x="228" y="34" width="48" height="42" fill="rgba(232,224,210,0.12)" stroke="#e8e4dc" stroke-width="1"/>
  <rect x="298" y="44" width="36" height="32" fill="rgba(232,224,210,0.12)" stroke="#e8e4dc" stroke-width="1"/>
  <rect x="18" y="76" width="324" height="16" fill="rgba(246,214,166,0.08)" stroke="#f6d6a6" stroke-width="1.1"/>
  <text x="180" y="87" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">18mm PHENOLIC BIRCH + 3mm ALUM DATUM (y=0.28m)</text>
  <rect x="70" y="74" width="10" height="20" fill="rgba(143,196,232,0.28)" stroke="#8fc4e8" stroke-width="0.9"/>
  <rect x="142" y="74" width="10" height="20" fill="rgba(143,196,232,0.28)" stroke="#8fc4e8" stroke-width="0.9"/>
  <rect x="212" y="74" width="10" height="20" fill="rgba(143,196,232,0.28)" stroke="#8fc4e8" stroke-width="0.9"/>
  <rect x="282" y="74" width="10" height="20" fill="rgba(143,196,232,0.28)" stroke="#8fc4e8" stroke-width="0.9"/>
  <line x1="75" y1="26" x2="75" y2="105" stroke="#8fc4e8" stroke-width="1.6"/>
  <line x1="147" y1="36" x2="147" y2="105" stroke="#8fc4e8" stroke-width="1.6"/>
  <line x1="217" y1="28" x2="217" y2="105" stroke="#8fc4e8" stroke-width="1.6"/>
  <line x1="287" y1="40" x2="287" y2="105" stroke="#8fc4e8" stroke-width="1.6"/>
  <text x="180" y="121" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">35x Ø3.2mm PTFE SLEEVES · Ø3mm CARBON RODS</text>
  <text x="180" y="137" text-anchor="middle" fill="rgba(232,224,210,0.65)" font-family="ui-monospace, monospace" font-size="7.5">4x LIFT-OUT QUADRANTS · ≥8mm BLOCK CLEARANCE · μ=0.05</text>
</svg>`,
      pinout: [
        ['35x PTFE Bushings', 'Datum Plate Bores', 'press-fit Ø6 mm OD / Ø3.2 mm ID'],
        ['4x Dowel Pins', 'Steel Subframe', '±0.15 mm repeatable quadrant homing'],
        ['Basalt Relief Blocks', 'Top Datum Face', 'matte <4% reflectance thermal canyons'],
        ['Haze Slot (8 mm)', 'Rear Plinth Seam', 'laminar micro-haze diffuser channel'],
      ],
    },
    pseudocode: {
      lang: 'python / cadquery',
      filename: 'plinth_bore_cam.py',
      code: `# Verifies urban relief clearance against all 35 actuator PTFE guide bores before CNC export
import json, math

TABLE_W, TABLE_D = 2.28, 1.48
BORE_RADIUS_MM = 3.0        # Ø6.0 mm pressed PTFE sleeve OD
MIN_WALL_CLEAR_MM = 8.0     # clearance around bore so silk & rod never rub blocks

def audit_plinth_clearances(blocks, actuator_nodes):
    collisions = []
    for n in actuator_nodes:
        nx_mm, nz_mm = n['x'] * 1000.0, n['z'] * 1000.0
        for b in blocks:
            dx = nx_mm - b['x'] * 1000.0
            dz = nz_mm - b['z'] * 1000.0
            ca, sa = math.cos(-b['rotY']), math.sin(-b['rotY'])
            lx = abs(dx * ca - dz * sa)
            lz = abs(dx * sa + dz * ca)
            half_w = b['w'] * 500.0 + BORE_RADIUS_MM + MIN_WALL_CLEAR_MM
            half_d = b['d'] * 500.0 + BORE_RADIUS_MM + MIN_WALL_CLEAR_MM
            if lx < half_w and lz < half_d:
                collisions.append((n['index'], b['x'], b['z']))

    # Emit G81 canned drill cycle for 35 PTFE bores at +/-0.15 mm datum tolerance
    gcode = ['G21 G90 G17 (MM ABSOLUTE)', 'T02 M06 (6.0MM CARBIDE REAMER)', 'S6000 M03']
    for n in actuator_nodes:
        gcode.append(f"G81 X{n['x']*1000:.2f} Y{n['z']*1000:.2f} Z-22.0 R3.0 F180")
    gcode.append('G80 M05 M30')
    return collisions, '\\n'.join(gcode)`,
    },
    realityGap: {
      webglAssumed: 'zero-thickness urban blocks resting magically above void with ghost geometry passing right through solid blocks without colliding',
      physicsConstraint: 'physical carbon push-rods require precision low-friction guide bushings drilled cleanly through a warp-free datum deck, with guaranteed radial clearance around every urban building mass',
      implementedSolution: 'mill four lift-out phenolic-aluminum datum quadrants carrying matte black Jesmonite/Richlite relief blocks, offset at least 8 mm from 35 pressed virgin PTFE guide sleeves',
      fallbackIfTight: 'laser-cut stacked 6 mm matte-black MDF/Valchromat urban contours glued onto 18 mm birch ply, using cheap 4 mm ID PTFE Bowden tubing cut into 25 mm guide sleeves',
    },
  },
  {
    id: 'actuator_bay',
    code: '09',
    name: 'recessed 7x5 stepper-winch matrix & tmc2209 bus',
    shortName: 'actuator bay',
    feasibility: 'SOLVABLE',
    oneLine: '35 silent horizontal nema-11 rack-and-pinion winches on a 1 mbps rs-485 bus packing 155 mm vertical stroke cleanly inside a 140 mm shadow-gap bay',
    focusCam: { pos: [1.58, 0.34, 1.52], target: [0.0, 0.21, 0.0] },
    physical: {
      materials: '35x NEMA-11 bipolar steppers (28x28x32 mm, 0.67 A rated), 35x horizontal GT2 belt/capstan or miniature rack-and-pinion drives driving two-stage telescopic Ø3/Ø5 mm pultruded carbon push-rods (112 mm collapsed -> 267 mm extended), 5x custom 7-channel RS-485 TMC2209 StealthChop PCBs, 35x SS49E Hall home switches, 1x Teensy 4.1 bus master, 1x Mean Well UHP-350-24 (24V 14.6A fanless PSU)',
      fabrication: 'weld 140 mm tall recessed shadow-gap steel tray (y = 0.14..0.28 m) inset 120 mm from outer perimeter so table appears to float; bolt 5 modular aluminum spine rails (7 horizontal motors each) onto rubber vibration grommets; daisy-chain 4-pin RS-485 + 24V bus across the 5 rails',
      dimensions: '2.04 m x 1.24 m x 140 mm recessed mechanical bay (y = 0.14..0.28 m); +75 mm plinth cavity -> 215 mm total stack height for 155 mm active stroke',
      costStudent: '£320–£540 (4x4 reduced or 7x5 NEMA-11/28BYJ-12V + TMC2209 + Teensy 4.1 + 24V PSU)',
      costGallery: '£1,850–£2,850 (35x NEMA-11 silent drives + 5x custom 7-ch RS-485 TMC2209 PCBs + Mean Well)',
      specs: [
        ['stroke vs bay depth', '155 mm stroke in 140 mm bay -> horizontal motor + 2-stage carbon rod'],
        ['bus topology', 'Teensy 4.1 -> 5x daisy-chained 7-ch RS-485 nodes @ 1 Mbps, 60 Hz'],
        ['slew speed', '88 mm/s max (1.76 s full-stroke), S-curve accel for silent motion'],
        ['acoustic floor', 'TMC2209 256-µstep StealthChop + rubber mounts -> < 28 dBA @ 1 m'],
        ['current budget', '35x 110 mA hold (92 W) -> 480 mA active; slew-capped <= 11 A (264 W)'],
        ['homing sequence', 'sequential 5-board Hall-sensor zeroing on boot (~6 s, < 3 A peak)'],
      ],
      blindSpots: [
        {
          issue: 'a standard inline vertical lead-screw actuator with 155 mm stroke is ~265 mm tall and punches straight through the gallery floor',
          severity: 'HIGH',
          solution: 'orient all 35 NEMA-11 motors horizontally (32 mm height) and drive compact two-stage telescopic carbon push-rods via bevel/capstan pulleys so collapsed stack fits comfortably inside the 140 mm bay + 75 mm relief cavity',
        },
        {
          issue: 'all 35 motors accelerating simultaneously draws 35 x 0.48 A = 16.8 A, tripping the 15 A PSU or causing brownout resets',
          severity: 'HIGH',
          solution: 'enforce a firmware current-budget scheduler on the Teensy 4.1 that dynamically throttles peak slew rates whenever >18 axes move concurrently, keeping rail current <= 11 A',
        },
        {
          issue: 'resonant stepper vibration turns the hollow 2.28 m plinth into a booming acoustic guitar body',
          severity: 'MEDIUM',
          solution: 'run TMC2209 drivers strictly in StealthChop2 mode, isolate every motor spine on Shore 50A neoprene grommets, and line the bottom steel tray with 6 mm mass-loaded vinyl',
        },
      ],
    },
    signal: {
      protocol: 'RS-485 half-duplex 1 Mbps (CRC-8 framed) from Teensy 4.1 master',
      rate: '60 Hz target broadcast (35 x 16-bit positions = 76 bytes/frame)',
      powerWatts: '95 W nom / 260 W peak (24V fanless rail, current-capped)',
      telemetryKind: 'actuators',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="16" width="76" height="44" rx="2" fill="rgba(143,196,232,0.1)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="48" y="33" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">TEENSY 4.1</text>
  <text x="48" y="45" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">RS-485 1Mbps</text>
  <text x="48" y="55" text-anchor="middle" fill="rgba(232,224,210,0.6)" font-family="ui-monospace, monospace" font-size="7">60Hz MASTER</text>
  <rect x="10" y="74" width="76" height="36" rx="2" fill="rgba(246,214,166,0.1)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="48" y="90" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="8">24V 14.6A</text>
  <text x="48" y="102" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">UHP-350 PSU</text>
  <line x1="86" y1="38" x2="346" y2="38" stroke="#8fc4e8" stroke-width="1.2"/>
  <line x1="86" y1="92" x2="346" y2="92" stroke="#f6d6a6" stroke-width="1.4"/>
  <rect x="104" y="48" width="42" height="34" rx="2" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="125" y="63" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">B1</text>
  <text x="125" y="74" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">7x TMC</text>
  <rect x="154" y="48" width="42" height="34" rx="2" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="175" y="63" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">B2</text>
  <text x="175" y="74" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">7x TMC</text>
  <rect x="204" y="48" width="42" height="34" rx="2" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="225" y="63" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">B3</text>
  <text x="225" y="74" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">7x TMC</text>
  <rect x="254" y="48" width="42" height="34" rx="2" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="275" y="63" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">B4</text>
  <text x="275" y="74" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">7x TMC</text>
  <rect x="304" y="48" width="42" height="34" rx="2" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="325" y="63" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">B5</text>
  <text x="325" y="74" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">7x TMC</text>
  <line x1="125" y1="38" x2="125" y2="48" stroke="#8fc4e8" stroke-width="1"/>
  <line x1="175" y1="38" x2="175" y2="48" stroke="#8fc4e8" stroke-width="1"/>
  <line x1="225" y1="38" x2="225" y2="48" stroke="#8fc4e8" stroke-width="1"/>
  <line x1="275" y1="38" x2="275" y2="48" stroke="#8fc4e8" stroke-width="1"/>
  <line x1="325" y1="38" x2="325" y2="48" stroke="#8fc4e8" stroke-width="1"/>
  <line x1="125" y1="82" x2="125" y2="92" stroke="#f6d6a6" stroke-width="1"/>
  <line x1="175" y1="82" x2="175" y2="92" stroke="#f6d6a6" stroke-width="1"/>
  <line x1="225" y1="82" x2="225" y2="92" stroke="#f6d6a6" stroke-width="1"/>
  <line x1="275" y1="82" x2="275" y2="92" stroke="#f6d6a6" stroke-width="1"/>
  <line x1="325" y1="82" x2="325" y2="92" stroke="#f6d6a6" stroke-width="1"/>
  <text x="180" y="126" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">35x HORIZ NEMA-11 · 2-STAGE CARBON ROD · 140mm BAY</text>
  <text x="180" y="139" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">STAGGERED SLEW CAP ≤11A · STEALTHCHOP &lt;28dBA</text>
</svg>`,
      pinout: [
        ['USB-CDC (12 Mbps)', 'Compute Host', '60 Hz binary frame (35x uint16 target)'],
        ['Serial1 + DE (MAX485)', '5x Driver Boards B1..B5', '1 Mbps twisted pair + 120 Ω term'],
        ['24V Bus (14 AWG)', 'Mean Well UHP-350-24', 'fused 3A per 7-channel spine'],
        ['E-STOP Loop (NC)', 'Frame Service Panel', 'cuts 24V motor rail on lid open'],
        ['35x Hall Endstops', 'Local Board MCU', 'zero-contact bottom home switches'],
      ],
    },
    pseudocode: {
      lang: 'c++ / teensy 4.1',
      filename: 'actuator_bus_master.ino',
      code: `// Teensy 4.1 60 Hz 35-pin slew scheduler & current-capped RS-485 bus broadcaster
#include <Arduino.h>

constexpr int N_PINS = 35;
constexpr float MAX_SLEW_MM_S = 88.0f;
constexpr float MAX_BUS_AMPS  = 11.0f; // hard cap below 14.6A PSU ceiling

float targetMm[N_PINS], currMm[N_PINS], velMmS[N_PINS];

void stepBus60Hz(float dt) {
  float estAmps = 0.0f;
  float reqVel[N_PINS];
  for (int i = 0; i < N_PINS; i++) {
    float err = targetMm[i] - currMm[i];
    reqVel[i] = constrain(err * 3.8f, -MAX_SLEW_MM_S, MAX_SLEW_MM_S);
    estAmps += 0.11f + (fabsf(reqVel[i]) / MAX_SLEW_MM_S) * 0.37f;
  }

  // Uniformly scale slew rate if concurrent motion would exceed 11 A budget
  float scale = (estAmps > MAX_BUS_AMPS) ? ((MAX_BUS_AMPS - 3.85f) / (estAmps - 3.85f)) : 1.0f;

  uint8_t pkt[76] = { 0xAA, 0x55, 60 }; // header + frame type
  for (int i = 0; i < N_PINS; i++) {
    velMmS[i] += (reqVel[i] * scale - velMmS[i]) * min(1.0f, dt * 7.5f);
    currMm[i]  = constrain(currMm[i] + velMmS[i] * dt, 0.0f, 155.0f);
    uint16_t q = (uint16_t)(currMm[i] * 10.0f);
    pkt[3 + i * 2] = q & 0xFF;
    pkt[4 + i * 2] = q >> 8;
  }
  pkt[75] = crc8(pkt, 75);
  digitalWriteFast(PIN_RS485_DE, HIGH);
  Serial1.write(pkt, sizeof(pkt));
  Serial1.flush();
  digitalWriteFast(PIN_RS485_DE, LOW);
}`,
    },
    realityGap: {
      webglAssumed: 'a floating 36 mm thin museum plinth with zero motors, zero wiring, zero heat, and instant silent surface response',
      physicsConstraint: '35 motorized axes need rigid mechanical housing, 24V power distribution, silent micro-stepping, and 155 mm vertical stroke cannot fit inline inside a 140 mm tall plinth',
      implementedSolution: 'deepen the recessed shadow-gap bay to 140 mm, lay all 35 NEMA-11 drives horizontally to actuate two-stage carbon push-rods, and cap simultaneous bus current <= 11 A over 5 daisy-chained RS-485 TMC2209 spines',
      fallbackIfTight: 'build a 4x4 (16-node) prototype using quiet 12V-modded 28BYJ-48 steppers + ULN2003/TMC2209 winding Dyneema thread on printed capstans inside a 160 mm wooden plinth box (~£210)',
    },
  },
  {
    id: 'compute_haptics',
    code: '10',
    name: 'compute core, umbilical wiring & tactile bass shakers',
    shortName: 'compute & haptics',
    feasibility: 'PROVEN',
    oneLine: 'fan-ducted sff workstation driving the 60 hz thermal pde, three displays, vision fusion, and four frame-bolted bass shakers through one 13a umbilical',
    focusCam: { pos: [-1.72, 0.46, 1.56], target: [-0.68, 0.16, 0.22] },
    physical: {
      materials: 'SFF Ubuntu/TouchDesigner workstation (RTX 4060 LP 3x DP + 1x HDMI, 32 GB RAM) or NVIDIA Jetson Orin NX + DisplayPort splitter, 4x Dayton Audio TT25-8 puck tactile transducers (15 W RMS, 20–80 Hz), 1x 4-channel Class-D DSP amp (4x 30 W), low-profile black rubber ADA floor cable ramp (umbilical), 13 A UK surge-protected PDU + thermal exhaust baffle',
      fabrication: 'mount SFF host and 4-ch amp on slide-out drawer inside west end of the 140 mm shadow-gap bay with quiet bottom-intake / rear-exhaust ducting; hard-bolt 4x Dayton TT25-8 shakers directly to the steel frame corners so visitors feel trapped thermal pressure subtly through fingertips on the table rim; route single 13 A mains + 3x optical HDMI + 2x USB3 AOC cleanly inside a matte-black rubber floor conduit to rear truss column',
      dimensions: 'compute drawer 380 x 310 x 115 mm inside bay; 4x Dayton TT25-8 (Ø88 x 30 mm) at frame corners; floor umbilical 75 mm wide x 18 mm tall rubber bridge',
      costStudent: '£190–£310 (personal RTX laptop + 4x Dayton TT25-8 + budget 4-ch Class-D amp + floor ramp)',
      costGallery: '£1,450–£2,240 (dedicated RTX SFF host + DSP amp + 4x Dayton TT25-8 + steel cable bridge)',
      specs: [
        ['PDE + render loop', '64x42 thermal solver + 3x 1920x1200 GLSL outputs @ locked 60 fps'],
        ['haptic bandwidth', '28–68 Hz tactile sub-bass (felt in hands on steel rim, inaudible at 2 m)'],
        ['mains draw', '~680 W nom / ~1,040 W peak -> 1x standard 13 A / 230 V UK socket'],
        ['bay airflow', '2x 120 mm silent ducted fans (42 CFM) hold SFF GPU < 68 °C'],
        ['watchdog recovery', 'systemd auto-restart + hardware USB relay power-cycles cams on stall'],
        ['umbilical run', '1x 13 A IEC + 3x HDMI AOC + 2x USB3 AOC in ADA rubber bridge'],
      ],
      blindSpots: [
        {
          issue: 'sealing a 160 W RTX workstation and 260 W PSU inside a closed 140 mm plinth cooks the GPU in 45 minutes',
          severity: 'HIGH',
          solution: 'cut two baffled 120 mm intake/exhaust vents underneath the recessed shadow-gap floor (completely invisible from standing eye level) with removable magnetic dust filters',
        },
        {
          issue: 'bass shakers bolted directly to the steel frame transmit 45 Hz vibrations straight into the FTIR glass and jitter the optical pucks',
          severity: 'MEDIUM',
          solution: 'limit Dayton TT25-8 drive to 35% RMS (< 6 W per corner) and seat the 18 mm FTIR acrylic on 3 mm Shore 40A EPDM isolation strips so hands feel warmth on the outer steel bezel without rattling the lenses',
        },
        {
          issue: 'exposed umbilical cables across the gallery concrete floor violate public ADA / fire-egress rules',
          severity: 'MEDIUM',
          solution: 'route power + optical display cables through a low-profile beveled matte-black rubber floor bridge (or drop all projector/cam lines down a rear wall stanchion if wall-adjacent)',
        },
      ],
    },
    signal: {
      protocol: 'USB Audio 4-ch (48 kHz) + OSC/UDP + USB-CDC + 3x DP/HDMI 2.0',
      rate: '60 Hz simulation & control ticks; 48 kHz haptic synthesis',
      powerWatts: '115 W nom / 220 W peak (SFF host + 4-ch haptic amp + fans)',
      telemetryKind: 'power',
      wiringSvg: `<svg viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
  <rect x="116" y="42" width="128" height="48" rx="2" fill="rgba(143,196,232,0.1)" stroke="#8fc4e8" stroke-width="1.2"/>
  <text x="180" y="60" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8.5">SFF WORKSTATION</text>
  <text x="180" y="72" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">RTX 4060 · PDE 60Hz</text>
  <text x="180" y="83" text-anchor="middle" fill="rgba(232,224,210,0.65)" font-family="ui-monospace, monospace" font-size="7">UBUNTU / WATCHDOG</text>
  <rect x="10" y="12" width="88" height="24" rx="2" fill="rgba(246,214,166,0.08)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="54" y="27" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">3x HDMI AOC</text>
  <rect x="262" y="12" width="88" height="24" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="306" y="27" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">2x USB3 IR</text>
  <rect x="10" y="98" width="88" height="24" rx="2" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="54" y="113" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">TEENSY + ESP32</text>
  <rect x="262" y="98" width="88" height="24" rx="2" fill="rgba(246,214,166,0.08)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="306" y="113" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">4x DAYTON TT25</text>
  <line x1="98" y1="24" x2="132" y2="42" stroke="#f6d6a6" stroke-width="1"/>
  <line x1="262" y1="24" x2="228" y2="42" stroke="#8fc4e8" stroke-width="1"/>
  <line x1="98" y1="110" x2="132" y2="90" stroke="#e8e4dc" stroke-width="1"/>
  <line x1="262" y1="110" x2="228" y2="90" stroke="#f6d6a6" stroke-width="1"/>
  <rect x="18" y="130" width="324" height="14" rx="2" fill="rgba(246,214,166,0.08)" stroke="rgba(246,214,166,0.45)" stroke-width="0.9"/>
  <text x="180" y="140" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">1x 13A UK MAINS → 680W NOM / 1040W PK · RUBBER UMBILICAL</text>
</svg>`,
      pinout: [
        ['3x DisplayPort 1.4', 'Proj A, B1, B2', 'active optical HDMI 2.0 to gantry'],
        ['2x USB 3.0 Host', 'OV9281 Cam L & R', 'dedicated PCIe USB controller'],
        ['2x USB-CDC Serial', 'Teensy 4.1 + ESP32', '60 Hz actuators + 1 Hz haze PID'],
        ['USB DAC 4-Ch Out', '4x 30W Class-D Amp', '4x Dayton TT25-8 corner bass shakers'],
        ['13A IEC Mains In', 'Surge PDU in Bay', 'feeds SFF + 24V PSU + gantry drop'],
      ],
    },
    pseudocode: {
      lang: 'python / sounddevice',
      filename: 'haptic_quad_synth.py',
      code: `# 4-corner tactile sub-bass synthesizer translating thermal glare & corridor venting into rim vibration
import numpy as np, sounddevice as sd

SR = 48000
phase = np.zeros(4, dtype=np.float64)
state = {'quad_heat': [0.5]*4, 'corridor_flux': 0.1, 'puck_thump': 0.0}

def audio_cb(outdata, frames, time_info, status):
    global phase
    t = np.arange(frames, dtype=np.float64) / SR
    for ch in range(4):
        heat = state['quad_heat'][ch]
        flux = state['corridor_flux']
        # Trapped heat = dense 34..46 Hz hum; open corridor venting = calm breathing 56 Hz pulse
        freq = 34.0 + heat * 12.0 + flux * 14.0
        amp  = np.clip(0.06 + (heat ** 1.6) * 0.24 - flux * 0.08, 0.02, 0.34)
        p = phase[ch] + 2.0 * np.pi * freq * t
        wave = np.sin(p) * amp + np.sin(p * 0.5) * (state['puck_thump'] * 0.22)
        outdata[:, ch] = np.tanh(wave * 1.4) * 0.35 # soft limit so glass never rattles
        phase[ch] = (p[-1] + 2.0 * np.pi * freq / SR) % (2.0 * np.pi)
    state['puck_thump'] *= 0.88

stream = sd.OutputStream(samplerate=SR, channels=4, blocksize=512, callback=audio_cb)
stream.start()`,
    },
    realityGap: {
      webglAssumed: 'a browser window running in zero physical volume with zero mains cord, zero thermal exhaust, and purely visual feedback',
      physicsConstraint: 'a real multi-projector, 35-actuator, dual-camera installation draws ~680 W continuously, needs active bay cooling, an ADA-compliant floor umbilical, and unattended crash recovery',
      implementedSolution: 'house an RTX SFF workstation, 4-channel Class-D amp, and surge PDU in a baffled ventilated bay drawer, routing all power and optical lines through a single beveled rubber floor bridge and coupling frame rim haptics via 4x Dayton TT25-8 shakers',
      fallbackIfTight: 'run the entire stack off a single personal RTX gaming laptop tucked under the table with a 2-output HDMI splitter + 1 USB-C DisplayPort adapter and 2x Dayton TT25-8 shakers off a £22 TPA3116 stereo amp',
    },
  },
];

export const LEDGER = {
  summary: 'roughly 75% of vitrine-2026-11-30 is buildable today with workshop steel, optical acrylic, laser projectors, and silent stepper hardware; the remaining 25%—curved mid-air plasma arcs, floating self-lit fireflies, and a wafer-thin 36 mm plinth—violates real optics or mechanics and is honestly replaced here by projected silk caustics, straight Tyndall haze cones, and a 140 mm shadow-gap actuator bay.',
  totalPowerWatts: '~680 W nominal / ~1,040 W peak (1x standard 13 A / 230 V UK socket)',
  budgetStudentGBP: '£1,580 – £2,720 (assumes uni AV loan projectors + personal RTX laptop; drops to ~£1,150 with a 4x4 actuator grid)',
  budgetGalleryGBP: '£12,100 – £18,200 (museum AR acrylic, 3x WUXGA laser projectors, 35-node silent NEMA-11 bus, low-iron vitrine, fabrication)',
  keyCompromises: [
    {
      fantasy: 'curved glowing light filaments arching mid-air between glass pucks',
      reality: 'projected luminous caustic routing channels across the undulating silk-organza membrane + straight downward Tyndall beams',
      verdict: 'BLOCKED',
      impact: 'photons travel strictly straight in air; moving corridor links onto the translucent silk keeps the collective circuit legible without fake holographic promises',
    },
    {
      fantasy: 'self-luminous floating heat fireflies drifting anywhere inside the glass box',
      reality: '14 ppm closed-loop dry glycol micro-haze (1.5 µm) that stays invisible in shadow and glows only where pierced by overhead projector cones',
      verdict: 'BLOCKED',
      impact: 'real particles cannot emit light on their own, and wet ultrasonic mist fogs the glass; subtle straight Tyndall shafts feel far more architectural and honest',
    },
    {
      fantasy: 'wafer-thin 36 mm floating architectural plinth with zero mechanical bulk',
      reality: '140 mm deep shadow-gap chassis (y = 0.14..0.28 m) inset 120 mm from the rim, housing 35 horizontal NEMA-11 drives + two-stage carbon push-rods',
      verdict: 'ADAPTED',
      impact: '155 mm stroke + power + compute cannot fit in 36 mm, but recessing the matte-black bay into floor shadow preserves the floating-table silhouette',
    },
    {
      fantasy: 'completely glare-free invisible glass tabletop in any gallery room',
      reality: '18 mm Optium Museum Acrylic (<1% AR reflectance) inside a dimmed <=8 lux gallery envelope with zero overhead halogen track lights',
      verdict: 'SOLVED',
      impact: 'raw float glass mirrors the ceiling at 8.2% reflectance; museum AR coating plus dark room discipline restores crisp sightlines into the silk chamber',
    },
    {
      fantasy: 'shadowless top-down light unaffected by leaning visitors and hands',
      reality: 'dual opposing 0.50:1 short-throw laser projectors (B1/B2) stereo-blended at 52% each, separated cleanly from the dedicated 0.36:1 UST scrim projector',
      verdict: 'SOLVED',
      impact: 'a single overhead beam casts harsh black hand silhouettes; stereo oblique fill reduces shadows to soft 50% penumbras while visitors move pucks',
    },
    {
      fantasy: 'instant noise-free touch sensing ignoring palms, coats, and dust',
      reality: '420 g transparent borosilicate lens pucks with Shore 00-30 silicone FTIR collars + 5-dot asymmetric IR fiducials tracked through the puck by dual overhead 850 nm global-shutter cameras',
      verdict: 'ADAPTED',
      impact: 'under-table cameras are blocked by the silk membrane and raw FTIR picks up every sleeve; clear-aperture fiducials yield rock-solid 120 Hz tracking with zero puck batteries',
    },
  ],
  systemFlowSvg: `<svg viewBox="0 0 760 210" xmlns="http://www.w3.org/2000/svg">
  <text x="14" y="14" fill="rgba(232,224,210,0.55)" font-family="ui-monospace, monospace" font-size="8">01 · PHYSICAL SENSING</text>
  <text x="192" y="14" fill="rgba(232,224,210,0.55)" font-family="ui-monospace, monospace" font-size="8">02 · COMPUTE &amp; SOLVER</text>
  <text x="404" y="14" fill="rgba(232,224,210,0.55)" font-family="ui-monospace, monospace" font-size="8">03 · SIGNAL &amp; DRIVERS</text>
  <text x="598" y="14" fill="rgba(232,224,210,0.55)" font-family="ui-monospace, monospace" font-size="8">04 · PHYSICAL OUTPUT</text>

  <rect x="14" y="24" width="144" height="36" rx="2" fill="rgba(246,214,166,0.07)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="86" y="39" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8.5">OPTICAL PUCKS (x6)</text>
  <text x="86" y="51" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">420g · SILICONE + 5-DOT</text>

  <line x1="86" y1="60" x2="86" y2="74" stroke="#f6d6a6" stroke-width="1"/>
  <polygon points="86,76 83,70 89,70" fill="#f6d6a6"/>

  <rect x="14" y="76" width="144" height="36" rx="2" fill="rgba(143,196,232,0.07)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="86" y="91" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8.5">18mm FTIR TABLETOP</text>
  <text x="86" y="103" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">850nm EDGE · AR &lt;1%</text>

  <line x1="86" y1="112" x2="86" y2="126" stroke="#8fc4e8" stroke-width="1"/>
  <polygon points="86,128 83,122 89,122" fill="#8fc4e8"/>

  <rect x="14" y="128" width="144" height="38" rx="2" fill="rgba(143,196,232,0.1)" stroke="#8fc4e8" stroke-width="1.1"/>
  <text x="86" y="144" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8.5">DUAL IR CAMS (OV9281)</text>
  <text x="86" y="156" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">120fps · 850nm BP · USB3</text>

  <polyline points="158,147 174,147 174,95 190,95" fill="none" stroke="#8fc4e8" stroke-width="1.2"/>
  <polygon points="192,95 186,92 186,98" fill="#8fc4e8"/>

  <rect x="192" y="24" width="174" height="142" rx="2" fill="rgba(232,224,210,0.05)" stroke="#e8e4dc" stroke-width="1.2"/>
  <text x="279" y="40" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="9">COMPUTE CORE (SFF RTX)</text>
  <rect x="204" y="50" width="150" height="28" rx="2" fill="rgba(143,196,232,0.08)" stroke="rgba(143,196,232,0.5)" stroke-width="0.9"/>
  <text x="279" y="62" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7.5">STEREO HOMOGRAPHY + FIDUCIAL</text>
  <text x="279" y="72" text-anchor="middle" fill="rgba(232,224,210,0.7)" font-family="ui-monospace, monospace" font-size="7">120Hz · PALM REJECT · 8.4ms</text>
  <rect x="204" y="86" width="150" height="30" rx="2" fill="rgba(246,214,166,0.08)" stroke="rgba(246,214,166,0.5)" stroke-width="0.9"/>
  <text x="279" y="99" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7.5">64x42 THERMAL PDE + CORRIDOR</text>
  <text x="279" y="110" text-anchor="middle" fill="rgba(232,224,210,0.7)" font-family="ui-monospace, monospace" font-size="7">60Hz · GLSL + CAUSTIC WARP</text>
  <rect x="204" y="124" width="150" height="30" rx="2" fill="rgba(232,224,210,0.06)" stroke="rgba(232,224,210,0.4)" stroke-width="0.9"/>
  <text x="279" y="137" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="7.5">35-PIN RBF + SLOPE CLAMP</text>
  <text x="279" y="148" text-anchor="middle" fill="rgba(232,224,210,0.7)" font-family="ui-monospace, monospace" font-size="7">≤48mm ΔH · QUAD HAPTIC SYNTH</text>

  <line x1="366" y1="40" x2="402" y2="40" stroke="#f6d6a6" stroke-width="1.1"/>
  <polygon points="404,40 398,37 398,43" fill="#f6d6a6"/>
  <line x1="366" y1="77" x2="402" y2="77" stroke="#8fc4e8" stroke-width="1.1"/>
  <polygon points="404,77 398,74 398,80" fill="#8fc4e8"/>
  <line x1="366" y1="114" x2="402" y2="114" stroke="#8fc4e8" stroke-width="1.1"/>
  <polygon points="404,114 398,111 398,117" fill="#8fc4e8"/>
  <line x1="366" y1="151" x2="402" y2="151" stroke="#e8e4dc" stroke-width="1.1"/>
  <polygon points="404,151 398,148 398,154" fill="#e8e4dc"/>

  <rect x="404" y="24" width="158" height="30" rx="2" fill="rgba(246,214,166,0.08)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="483" y="37" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">3x HDMI 2.0 FIBER AOC</text>
  <text x="483" y="48" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7">1920x1200@60Hz GENLOCK</text>

  <rect x="404" y="61" width="158" height="30" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="483" y="74" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">TEENSY 4.1 → RS-485</text>
  <text x="483" y="85" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">1Mbps · 5x7 TMC2209 (≤11A)</text>

  <rect x="404" y="98" width="158" height="30" rx="2" fill="rgba(143,196,232,0.08)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="483" y="111" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">ESP32-S3 HAZE + IR PID</text>
  <text x="483" y="122" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">PMS5003 + SHT41 + 25kHz IR</text>

  <rect x="404" y="135" width="158" height="30" rx="2" fill="rgba(232,224,210,0.06)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="483" y="148" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">4-CH CLASS-D DSP AMP</text>
  <text x="483" y="159" text-anchor="middle" fill="rgba(232,224,210,0.7)" font-family="ui-monospace, monospace" font-size="7">28–68Hz · 4x 15W LIMITED</text>

  <line x1="562" y1="39" x2="594" y2="39" stroke="#f6d6a6" stroke-width="1.1"/>
  <polygon points="596,39 590,36 590,42" fill="#f6d6a6"/>
  <line x1="562" y1="76" x2="594" y2="76" stroke="#8fc4e8" stroke-width="1.1"/>
  <polygon points="596,76 590,73 590,79" fill="#8fc4e8"/>
  <line x1="562" y1="113" x2="594" y2="113" stroke="#8fc4e8" stroke-width="1.1"/>
  <polygon points="596,113 590,110 590,116" fill="#8fc4e8"/>
  <line x1="562" y1="150" x2="594" y2="150" stroke="#e8e4dc" stroke-width="1.1"/>
  <polygon points="596,150 590,147 590,153" fill="#e8e4dc"/>

  <rect x="596" y="24" width="150" height="30" rx="2" fill="rgba(246,214,166,0.1)" stroke="#f6d6a6" stroke-width="1"/>
  <text x="671" y="37" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">PROJ A SCRIM + B1/B2</text>
  <text x="671" y="48" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="7">DUAL-LAYER · ANTI-SHADOW</text>

  <rect x="596" y="61" width="150" height="30" rx="2" fill="rgba(143,196,232,0.1)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="671" y="74" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">35x NEMA-11 → SILK</text>
  <text x="671" y="85" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">155mm STROKE · PTFE BORES</text>

  <rect x="596" y="98" width="150" height="30" rx="2" fill="rgba(143,196,232,0.1)" stroke="#8fc4e8" stroke-width="1"/>
  <text x="671" y="111" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">VITRINE MICRO-HAZE</text>
  <text x="671" y="122" text-anchor="middle" fill="#8fc4e8" font-family="ui-monospace, monospace" font-size="7">14ppm GLYCOL · TYNDALL</text>

  <rect x="596" y="135" width="150" height="30" rx="2" fill="rgba(232,224,210,0.08)" stroke="#e8e4dc" stroke-width="1"/>
  <text x="671" y="148" text-anchor="middle" fill="#e8e4dc" font-family="ui-monospace, monospace" font-size="8">4x DAYTON TT25-8 RIM</text>
  <text x="671" y="159" text-anchor="middle" fill="rgba(232,224,210,0.7)" font-family="ui-monospace, monospace" font-size="7">TACTILE PRESSURE HAPTICS</text>

  <rect x="14" y="178" width="732" height="22" rx="2" fill="rgba(246,214,166,0.07)" stroke="rgba(246,214,166,0.45)" stroke-width="1"/>
  <text x="380" y="192" text-anchor="middle" fill="#f6d6a6" font-family="ui-monospace, monospace" font-size="8">POWER RAIL: 1x 13A UK SOCKET (230V) → ~680W NOM / ~1,040W PEAK · 420W PROJS + 95W ACTUATORS + 115W COMPUTE + 50W IR/HAZE</text>
</svg>`,
};
