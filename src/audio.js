// written by pi (openrouter/google/gemini-4-neon) in session with Bobby, 30.11.26. not Bobby's code.
// physical installation soundscape: 4 Dayton TT25-8 structural sub-hum + faint StealthChop actuator texture + glass tap.

export class RealityAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
  }

  toggle() {
    if (!this.ctx) this._init();
    this.enabled = !this.enabled;
    if (this.enabled && this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.enabled ? 0.13 : 0.0, now, 0.25);
    return this.enabled;
  }

  _init() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    // 48 Hz Dayton TT25-8 tactile chassis resonance
    this.oscSub = this.ctx.createOscillator();
    this.oscSub.type = 'sine';
    this.oscSub.frequency.value = 48;
    const gSub = this.ctx.createGain();
    gSub.gain.value = 0.45;
    this.oscSub.connect(gSub).connect(this.master);
    this.oscSub.start();

    // Threshold thermal tension overtone
    this.oscTense = this.ctx.createOscillator();
    this.oscTense.type = 'triangle';
    this.oscTense.frequency.value = 98.4;
    this.gTense = this.ctx.createGain();
    this.gTense.gain.value = 0.04;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    this.oscTense.connect(lp).connect(this.gTense).connect(this.master);
    this.oscTense.start();

    // Open corridor harmonic fifth
    this.oscOpen = this.ctx.createOscillator();
    this.oscOpen.type = 'sine';
    this.oscOpen.frequency.value = 144;
    this.gOpen = this.ctx.createGain();
    this.gOpen.gain.value = 0.015;
    this.oscOpen.connect(this.gOpen).connect(this.master);
    this.oscOpen.start();

    // Whisper-soft laminar fan + StealthChop actuator texture
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    this.band = this.ctx.createBiquadFilter();
    this.band.type = 'bandpass';
    this.band.frequency.value = 420;
    this.band.Q.value = 2.2;
    this.gAir = this.ctx.createGain();
    this.gAir.gain.value = 0.03;
    src.connect(this.band).connect(this.gAir).connect(this.master);
    src.start();
  }

  pingPuck(leverage = 0.25) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Soft damped glass-on-silicone tactile thud + subtle optical ring
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 + leverage * 380, now);
    osc.frequency.exponentialRampToValueAtTime(280 + leverage * 160, now + 0.14);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  update(stats) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const strain = Math.max(0, Math.min(1, (stats.peakGlare - 0.55) / 0.45));
    const open = Math.max(0, Math.min(1, stats.ventingRatio));
    const moveRatio = Math.min(1, stats.activeMovingPins / 20);

    this.oscTense.frequency.setTargetAtTime(96.2 + strain * 4.4, now, 0.22);
    this.gTense.gain.setTargetAtTime(0.015 + strain * 0.11, now, 0.25);
    this.gOpen.gain.setTargetAtTime(0.01 + open * 0.085, now, 0.35);
    this.band.frequency.setTargetAtTime(310 + stats.corridorFlux * 780 + moveRatio * 260, now, 0.2);
    this.gAir.gain.setTargetAtTime(0.02 + stats.corridorFlux * 0.12 + moveRatio * 0.04, now, 0.2);
  }
}
