# Vitrine 02

An interactive, physically grounded installation study: inspect the glass table, optical pucks, actuated silk, IR sensing, and engineering reality ledger.

Standalone copy of `vitrine-reality-2026-11-30`. The original project is unchanged.

## Run immediately

**Double-click `index.html`** (or `open.cmd` on Windows).

No installation, build step, internet connection, or local server is required. Use a current WebGL 2-capable browser such as Chrome or Edge, with hardware acceleration enabled. Keep the extracted folder together: `index.html` is the entry point, not a single-file HTML export.

The only runtime files are:

```text
index.html
assets/vitrine.js
src/style.css
```

All paths are relative, so this also works from a GitHub Pages repository subfolder. Three.js and OrbitControls are included in the prebuilt classic-script bundle; there are no CDN dependencies or module imports at runtime.

Optional local preview, with Node.js installed:

```sh
node serve.mjs
```

Then open <http://127.0.0.1:8761/>. Use `node serve.mjs 9000` to choose a different port.

## Upload to GitHub

### Browser upload

1. Create a GitHub repository called **vitrine-02**.
2. Extract `vitrine-02-upload.zip`, then upload its **contents**, not the ZIP itself. Keep `index.html` at the repository root, alongside `assets/` and `src/`.
3. Commit the files. Do not upload `.git/`, `node_modules/`, or `_verify/` from the working copy. The supplied ZIP already excludes these.
4. For a public website, open **Settings → Pages**, choose **Deploy from a branch**, then **main** and **/ (root)**, and save. If GitHub named your default branch differently, select that branch instead.
5. Once deployment finishes, the site will be at `https://<your-username>.github.io/vitrine-02/`.

A public repository publishes the included source and documentation as well as the demo. Private-repository Pages availability depends on your GitHub plan; a private repository does not necessarily mean the Pages website is private.

### GitHub CLI

The prepared local working copy has a `main` branch and an initial commit, but has **not** been pushed. From that folder, to create an intentionally **public** repository:

```sh
gh auth login
gh repo create vitrine-02 --public --source=. --remote=origin --push
```

Then enable Pages using the settings above. Use the browser upload instead if a repository named `vitrine-02` already exists. The upload ZIP does not include Git history; the CLI command above is for the prepared working copy.

## Controls

- **Gallery / cutaway / exploded / IR:** inspection modes.
- **Left subsystem index:** inspect ten hardware layers.
- **Reality ledger:** budgets, power, and physical compromises.
- **Probe:** scenarios, haze, layers, and optional sound.
- **Click glass:** place a puck; drag to move; right-click to remove.
- **1–4:** camera presets. **L:** field lens. **Esc:** close overlays.

This is a simulation, not validated fabrication guidance. Engineering estimates and limitations are described in the inspector and `README.txt`.

## Edit and rebuild (optional)

Only developers need Node.js 20+ and the following dependencies:

```sh
npm ci
npm run build
```

Edit the readable modules in `src/`; rebuild after JavaScript changes and commit the updated **`assets/vitrine.js`** along with the source. CSS and HTML changes do not need rebuilding. GitHub Pages serves the committed bundle directly; it does not run npm.

- `src/`: original application modules and CSS.
- `vendor/`: original vendored Three.js modules and OrbitControls.
- `scripts/build.mjs`: reproducible esbuild bundling, with pinned dependencies in `package-lock.json`.
- `DESIGN_CONTRACT.md`: original physical model and module contracts.
- `README.txt`: original engineering notes and model provenance, with portable launch instructions.

Three.js / OrbitControls use the MIT license in `vendor/LICENSE.three.txt`, also embedded in the bundle. Source: <https://github.com/mrdoob/three.js/blob/r185/LICENSE>. No additional license is granted for the project itself by this packaging.

## Verification

```sh
npm ci
npx playwright install chromium
npm test
```

Checked on 2026-12-02 using Chromium with SwiftShader:

- Direct `file://` opening with the browser offline.
- HTTP root and a `/vitrine-02/` deployment subpath.
- Runtime-only copies containing just the three files listed above.
- Gallery, coupled scenario, cutaway, exploded view, IR inspection, haze controls, ledger opening/closing, and real pointer placement of a puck.
- No page/console errors, failed requests, or external requests in any of the three targets.

Screenshots are written to `_verify/shots/` and are excluded from Git and the upload ZIP. Real-device GPU performance, audible output, and other browsers have not been tested by this packaging pass.

## Provenance

Original simulation, 3D assembly, inspector, and engineering content: pi / `openrouter/google/gemini-4-neon`, 2026-11-30, as recorded in `README.txt` and source comments. Not Bobby's code.

Standalone packaging, build/server/test scripts, and upload documentation: pi, 2026-12-02. The application modules and visuals were not changed.
