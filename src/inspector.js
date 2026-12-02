// written by pi (openrouter/google/gemini-4-neon) in session with Bobby, 30.11.26. not Bobby's code.
// progressive-disclosure subsystem inspector, live real-time hardware telemetry canvas, hover tooltip, and reality ledger.

import { SUBSYSTEMS, LEDGER } from './realityData.js';
import { ACT_COLS, ACT_ROWS } from './map.js';
import { ACT_MAX_STROKE_MM } from './sim.js';

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function feasClass(feas) {
  if (feas === 'PROVEN') return { dot: 'feas-proven', badge: 'b-proven' };
  if (feas === 'SOLVABLE') return { dot: 'feas-solvable', badge: 'b-solvable' };
  if (feas === 'COMPROMISES FORM') return { dot: 'feas-compromises', badge: 'b-compromises' };
  return { dot: 'feas-unfeasible', badge: 'b-unfeasible' };
}

export class RealityInspector {
  constructor(sim, { onSelectSubsystem, onHoverSubsystem }) {
    this.sim = sim;
    this.onSelectSubsystem = onSelectSubsystem;
    this.onHoverSubsystem = onHoverSubsystem;

    this.activeId = null;
    this.activeTab = 'physical';
    this.telemCanvas = null;
    this.telemCtx = null;

    this.railList = document.getElementById('rail-list');
    this.railToggle = document.getElementById('rail-toggle');
    this.hoverTip = document.getElementById('hover-tip');

    this.drawer = document.getElementById('inspector');
    this.inspCode = document.getElementById('insp-code');
    this.inspFeas = document.getElementById('insp-feas');
    this.inspTitle = document.getElementById('insp-title');
    this.inspOne = document.getElementById('insp-one');
    this.inspBody = document.getElementById('insp-body');
    this.inspClose = document.getElementById('insp-close');

    this.ledgerModal = document.getElementById('ledger-modal');
    this.ledgerContent = document.getElementById('ledger-content');
    this.btnLedger = document.getElementById('btn-ledger');
    this.ledgerClose = document.getElementById('ledger-close');

    this._buildIndexRail();
    this._buildLedger();
    this._bindEvents();
  }

  _buildIndexRail() {
    this.railList.innerHTML = '';
    this.railButtons = new Map();
    for (const sub of SUBSYSTEMS) {
      const { dot } = feasClass(sub.feasibility);
      const btn = document.createElement('button');
      btn.className = 'rail-item';
      btn.dataset.id = sub.id;
      btn.innerHTML = `
        <span class="r-code">${esc(sub.code)}</span>
        <span class="r-name">${esc(sub.shortName)}</span>
        <span class="feas-dot ${dot}" title="${esc(sub.feasibility)}"></span>
      `;
      btn.addEventListener('click', () => this.open(sub.id));
      btn.addEventListener('pointerenter', () => this.onHoverSubsystem?.(sub.id));
      btn.addEventListener('pointerleave', () => this.onHoverSubsystem?.(null));
      this.railList.appendChild(btn);
      this.railButtons.set(sub.id, btn);
    }
  }

  _buildLedger() {
    const verdictClass = (v) =>
      v === 'SOLVED' ? 'v-solved' : v === 'ADAPTED' ? 'v-adapted' : 'v-blocked';

    const rows = LEDGER.keyCompromises
      .map(
        (c) => `
      <tr>
        <td>${esc(c.fantasy)}</td>
        <td>${esc(c.reality)}</td>
        <td><span class="v-pill ${verdictClass(c.verdict)}">${esc(c.verdict.toLowerCase())}</span></td>
        <td>${esc(c.impact)}</td>
      </tr>`
      )
      .join('');

    this.ledgerContent.innerHTML = `
      <p class="sec-p">${esc(LEDGER.summary)}</p>
      <div class="ledger-stats">
        <div class="cost-card">
          <div class="ck">student prototype budget</div>
          <div class="cv">${esc(LEDGER.budgetStudentGBP)}</div>
        </div>
        <div class="cost-card">
          <div class="ck">gallery commission budget</div>
          <div class="cv">${esc(LEDGER.budgetGalleryGBP)}</div>
        </div>
        <div class="cost-card">
          <div class="ck">total electrical load</div>
          <div class="cv">${esc(LEDGER.totalPowerWatts)}</div>
        </div>
      </div>

      <div>
        <div class="sec-h">end-to-end physical signal, optics &amp; power architecture</div>
        <div class="svg-box">${LEDGER.systemFlowSvg}</div>
      </div>

      <div>
        <div class="sec-h">core webgl → physical reality compromises</div>
        <table class="comp-table">
          <thead>
            <tr>
              <th>concept 01 assumed</th>
              <th>physical reality</th>
              <th>status</th>
              <th>form impact / solution</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  _bindEvents() {
    this.railToggle.addEventListener('click', () => {
      const open = this.railList.hidden;
      this.railList.hidden = !open;
      this.railToggle.setAttribute('aria-expanded', String(open));
      this.railToggle.querySelector('.rail-chev').textContent = open ? '▾' : '▸';
    });

    this.inspClose.addEventListener('click', () => this.close());

    document.querySelectorAll('.insp-tabs button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setTab(btn.dataset.tab);
      });
    });

    this.btnLedger.addEventListener('click', () => {
      this.ledgerModal.hidden = false;
      this.btnLedger.classList.add('is-on');
    });
    this.ledgerClose.addEventListener('click', () => this.closeLedger());
    this.ledgerModal.addEventListener('click', (ev) => {
      if (ev.target === this.ledgerModal) this.closeLedger();
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (!this.ledgerModal.hidden) this.closeLedger();
        else if (this.activeId) this.close();
      }
    });
  }

  closeLedger() {
    this.ledgerModal.hidden = true;
    this.btnLedger.classList.remove('is-on');
  }

  setHovered(id, clientX = 0, clientY = 0) {
    for (const [k, btn] of this.railButtons.entries()) {
      btn.classList.toggle('is-hovered', k === id);
    }
    if (!id) {
      this.hoverTip.hidden = true;
      return;
    }
    const sub = SUBSYSTEMS.find((s) => s.id === id);
    if (!sub) return;
    const { dot } = feasClass(sub.feasibility);
    this.hoverTip.innerHTML = `
      <span class="feas-dot ${dot}"></span>
      <span class="tip-code">[${esc(sub.code)}]</span>
      <span>${esc(sub.shortName)}</span>
      <span class="tip-hint">· click to inspect</span>
    `;
    const maxX = window.innerWidth - 260;
    const maxY = window.innerHeight - 46;
    this.hoverTip.style.left = `${Math.min(maxX, Math.max(8, clientX))}px`;
    this.hoverTip.style.top = `${Math.min(maxY, Math.max(8, clientY))}px`;
    this.hoverTip.hidden = false;
  }

  open(id, tab = null) {
    const sub = SUBSYSTEMS.find((s) => s.id === id);
    if (!sub) return;
    this.activeId = id;
    if (tab) this.activeTab = tab;

    for (const [k, btn] of this.railButtons.entries()) {
      btn.classList.toggle('is-active', k === id);
    }

    const { badge } = feasClass(sub.feasibility);
    this.inspCode.textContent = `subsystem ${sub.code}`;
    this.inspFeas.textContent = sub.feasibility.toLowerCase();
    this.inspFeas.className = `feas-badge ${badge}`;
    this.inspTitle.textContent = sub.name;
    this.inspOne.textContent = sub.oneLine;

    // Close probe drawer cleanly so right side never collides
    const probe = document.getElementById('probe-drawer');
    const probeBtn = document.getElementById('probe-toggle');
    if (probe && !probe.hidden) {
      probe.hidden = true;
      probeBtn?.setAttribute('aria-expanded', 'false');
    }

    this.drawer.hidden = false;
    this._renderTab(sub);
    this.onSelectSubsystem?.(sub);
  }

  close() {
    this.activeId = null;
    this.telemCanvas = null;
    this.telemCtx = null;
    this.drawer.hidden = true;
    for (const btn of this.railButtons.values()) btn.classList.remove('is-active');
    this.onSelectSubsystem?.(null);
  }

  setTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('.insp-tabs button').forEach((b) => {
      b.classList.toggle('is-on', b.dataset.tab === tab);
    });
    const sub = SUBSYSTEMS.find((s) => s.id === this.activeId);
    if (sub) this._renderTab(sub);
  }

  _renderTab(sub) {
    document.querySelectorAll('.insp-tabs button').forEach((b) => {
      b.classList.toggle('is-on', b.dataset.tab === this.activeTab);
    });
    this.telemCanvas = null;
    this.telemCtx = null;

    if (this.activeTab === 'physical') {
      const specsRows = sub.physical.specs
        .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`)
        .join('');
      const blindCards = sub.physical.blindSpots
        .map((b) => {
          const sevCls = b.severity === 'HIGH' ? 'sev-high' : b.severity === 'LOW' ? 'sev-low' : '';
          return `
            <div class="blind-card ${sevCls}">
              <div class="b-top">
                <span>${esc(b.issue)}</span>
                <span class="b-sev">${esc(b.severity.toLowerCase())}</span>
              </div>
              <div class="b-sol">→ ${esc(b.solution)}</div>
            </div>`;
        })
        .join('');

      this.inspBody.innerHTML = `
        <div>
          <div class="sec-h">materials &amp; fabrication</div>
          <p class="sec-p">${esc(sub.physical.materials)}</p>
          <p class="sec-p" style="margin-top:6px;color:var(--ink-mid)">${esc(sub.physical.fabrication)}</p>
        </div>
        <div class="cost-row">
          <div class="cost-card">
            <div class="ck">student prototype</div>
            <div class="cv">${esc(sub.physical.costStudent)}</div>
          </div>
          <div class="cost-card">
            <div class="ck">gallery spec</div>
            <div class="cv">${esc(sub.physical.costGallery)}</div>
          </div>
        </div>
        <div>
          <div class="sec-h">physical specifications · ${esc(sub.physical.dimensions)}</div>
          <table class="spec-table">${specsRows}</table>
        </div>
        <div>
          <div class="sec-h">blind spots &amp; solution spaces</div>
          ${blindCards}
        </div>
      `;
    } else if (this.activeTab === 'signal') {
      const pinRows = sub.signal.pinout
        .map(([pin, dst, note]) => `<tr><td>${esc(pin)} → ${esc(dst)}</td><td>${esc(note)}</td></tr>`)
        .join('');
      const telemLabel =
        sub.signal.telemetryKind === 'ir_cam'
          ? 'live simulated 850 nm ftir camera feed'
          : sub.signal.telemetryKind === 'actuators'
          ? 'live 7×5 physical pin stroke & bus matrix'
          : sub.signal.telemetryKind === 'haze'
          ? 'live optical scatter & haze pid monitor'
          : sub.signal.telemetryKind === 'power'
          ? 'live rail load & tactile haptic waveform'
          : 'live coupled field telemetry monitor';

      this.inspBody.innerHTML = `
        <div class="telem-box">
          <div class="telem-head">
            <span>${telemLabel}</span>
            <span class="telem-live">● sim-coupled</span>
          </div>
          <canvas id="telem-canvas" width="368" height="142"></canvas>
        </div>
        <div>
          <div class="sec-h">signal &amp; power envelope</div>
          <table class="spec-table">
            <tr><td>protocol / bus</td><td>${esc(sub.signal.protocol)}</td></tr>
            <tr><td>update rate</td><td>${esc(sub.signal.rate)}</td></tr>
            <tr><td>power draw</td><td>${esc(sub.signal.powerWatts)}</td></tr>
          </table>
        </div>
        <div>
          <div class="sec-h">wiring &amp; optical block diagram</div>
          <div class="svg-box">${sub.signal.wiringSvg}</div>
        </div>
        <div>
          <div class="sec-h">pinout &amp; harness map</div>
          <table class="spec-table">${pinRows}</table>
        </div>
      `;
      this.telemCanvas = document.getElementById('telem-canvas');
      this.telemCtx = this.telemCanvas?.getContext('2d') || null;
      this.updateTelemetry();
    } else if (this.activeTab === 'pseudocode') {
      this.inspBody.innerHTML = `
        <div>
          <div class="code-head">
            <span>${esc(sub.pseudocode.filename)}</span>
            <span style="color:var(--ink-dim)">${esc(sub.pseudocode.lang)}</span>
          </div>
          <pre class="code-pre">${esc(sub.pseudocode.code)}</pre>
        </div>
      `;
    } else if (this.activeTab === 'realityGap') {
      const rg = sub.realityGap;
      this.inspBody.innerHTML = `
        <div class="gap-card">
          <div class="gk">what concept 01 (webgl) got for free</div>
          <div class="gv">${esc(rg.webglAssumed)}</div>
        </div>
        <div class="gap-card is-warn">
          <div class="gk">the physical law / constraint that breaks it</div>
          <div class="gv">${esc(rg.physicsConstraint)}</div>
        </div>
        <div class="gap-card is-cyan">
          <div class="gk">what this reality instance implements instead</div>
          <div class="gv">${esc(rg.implementedSolution)}</div>
        </div>
        <div class="gap-card">
          <div class="gk">if budget / deadline tightens (student fallback)</div>
          <div class="gv">${esc(rg.fallbackIfTight)}</div>
        </div>
      `;
    }
  }

  // Called inside main animation loop to animate live hardware telemetry canvas
  updateTelemetry() {
    if (!this.activeId || !this.telemCtx || !this.telemCanvas) return;
    const sub = SUBSYSTEMS.find((s) => s.id === this.activeId);
    if (!sub) return;

    const ctx = this.telemCtx;
    const W = this.telemCanvas.width;
    const H = this.telemCanvas.height;
    const kind = sub.signal.telemetryKind;

    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, W, H);

    if (kind === 'ir_cam') {
      // Simulated 850 nm monochrome FTIR camera frame
      ctx.strokeStyle = 'rgba(229, 82, 120, 0.30)';
      ctx.lineWidth = 1;
      ctx.strokeRect(14, 12, W - 28, H - 24);

      // Subtle IR edge-injection vignette
      const grad = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.55);
      grad.addColorStop(0, 'rgba(229, 82, 120, 0.02)');
      grad.addColorStop(1, 'rgba(229, 82, 120, 0.14)');
      ctx.fillStyle = grad;
      ctx.fillRect(14, 12, W - 28, H - 24);

      const blobs = this.sim.getFtirDetections();
      for (const b of blobs) {
        const px = 14 + b.u * (W - 28);
        const py = 12 + b.v * (H - 24);
        if (b.valid) {
          // Bright FTIR total-internal-reflection frustrated ring + 5-dot fiducial
          ctx.strokeStyle = `rgba(255, 196, 212, ${0.4 + 0.55 * b.intensity})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(px, py, 10, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          for (let d = 0; d < 5; d++) {
            const a = (d / 5) * Math.PI * 2 + b.id * 0.7;
            ctx.fillRect(px + Math.cos(a) * 5 - 1, py + Math.sin(a) * 5 - 1, 2, 2);
          }

          ctx.strokeStyle = 'rgba(143, 198, 234, 0.7)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px - 15, py - 15, 30, 30);

          ctx.fillStyle = '#f2d2a0';
          ctx.font = '8.5px monospace';
          const lbl = `${b.fiducial} (${b.u.toFixed(2)},${b.v.toFixed(2)})`;
          const lblX = Math.max(18, Math.min(W - 118, px - 22));
          const lblY = b.id % 2 === 1 ? Math.max(22, py - 19) : Math.min(H - 16, py + 25);
          ctx.fillText(lbl, lblX, lblY);
        } else {
          // Rejected stray hand/palm smudge
          ctx.fillStyle = `rgba(229, 82, 120, ${0.22 + b.intensity * 0.3})`;
          ctx.beginPath();
          ctx.ellipse(px, py, 12, 7, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.setLineDash([2, 2]);
          ctx.strokeStyle = 'rgba(228, 113, 100, 0.7)';
          ctx.strokeRect(px - 14, py - 9, 28, 18);
          ctx.setLineDash([]);
          ctx.fillStyle = '#e47164';
          ctx.font = '8.5px monospace';
          ctx.fillText(b.fiducial, px + 16, py + 3);
        }
      }

      ctx.fillStyle = 'rgba(206,200,190,0.58)';
      ctx.font = '9px monospace';
      ctx.fillText(`OV9281 850nm · 120fps · locks:${this.sim.prisms.length} · ${this.sim.stats.ftirLatencyMs.toFixed(1)}ms`, 16, H - 3);
    } else if (kind === 'actuators') {
      // Live 7x5 physical stepper stroke grid
      const padX = 16, padY = 12;
      const cellW = (W - padX * 2) / ACT_COLS;
      const cellH = (H - padY * 2 - 14) / ACT_ROWS;

      for (const act of this.sim.actuators) {
        const x = padX + act.col * cellW;
        const y = padY + act.row * cellH;
        const norm = act.currentMm / ACT_MAX_STROKE_MM;
        const r = Math.round(35 + norm * 210);
        const g = Math.round(36 + norm * 165);
        const b = Math.round(44 + norm * 95);
        ctx.fillStyle = `rgba(${r},${g},${b},0.35)`;
        ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
        ctx.strokeStyle = Math.abs(act.velMmS) > 2 ? '#f2d2a0' : 'rgba(232,224,210,0.16)';
        ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);

        ctx.fillStyle = '#e8e4dc';
        ctx.font = '8.5px monospace';
        ctx.fillText(`${Math.round(act.currentMm)}mm`, x + 6, y + cellH * 0.62);
      }
      ctx.fillStyle = 'rgba(206,200,190,0.62)';
      ctx.font = '9px monospace';
      ctx.fillText(
        `35x NEMA-11 · moving:${this.sim.stats.activeMovingPins} · 24V:${this.sim.stats.actuatorPowerW.toFixed(0)}W · max:${this.sim.stats.maxPinMm.toFixed(0)}mm`,
        16,
        H - 4
      );
    } else {
      // Crisp multi-channel optical / haze / haptic / thermal oscilloscope
      const t = this.sim.time;
      const peak = this.sim.stats.peakGlare;
      const flux = this.sim.stats.corridorFlux;
      const haze = this.sim.hazeDensity;

      ctx.strokeStyle = 'rgba(232,224,210,0.08)';
      for (let gx = 0; gx < W; gx += 36) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 24; gy < H; gy += 28) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // Trace 1: thermal strain / pressure carrier
      ctx.strokeStyle = '#f2d2a0';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x < W; x += 2) {
        const u = x / W;
        const y =
          H * 0.48 -
          Math.sin(u * 14 + t * (2.5 + peak * 3)) * (12 + peak * 28) -
          Math.sin(u * 38 - t * 6) * Math.max(0, peak - 0.65) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Trace 2: corridor flux / haze scatter / haptic envelope
      ctx.strokeStyle = '#8fc6ea';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 0; x < W; x += 2) {
        const u = x / W;
        const amp = kind === 'haze' ? haze * 28 : 8 + flux * 44;
        const y = H * 0.68 - Math.cos(u * 9 - t * 2.2) * amp * (0.6 + 0.4 * Math.sin(u * Math.PI));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = 'rgba(206,200,190,0.68)';
      ctx.font = '9px monospace';
      const line =
        kind === 'haze'
          ? `haze:${this.sim.stats.hazePpm.toFixed(1)} ppm · tyndall gain:${(haze * 100).toFixed(0)}% · fan:pwm 38%`
          : kind === 'power'
          ? `24V bus:${this.sim.stats.actuatorPowerW.toFixed(0)}W · total est:~${Math.round(520 + this.sim.stats.actuatorPowerW)}W · tt25:48Hz`
          : `glare:${peak.toFixed(2)} · flux:${flux.toFixed(2)} · regime:${this.sim.stats.regime} · pucks:${this.sim.prisms.length}`;
      ctx.fillText(line, 12, H - 8);
    }
  }
}
