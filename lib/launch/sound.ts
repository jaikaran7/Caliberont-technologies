// Synthesised cinematic sound design (no audio files). Created from a user gesture so browsers allow it.
export class LaunchSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = false;
  private bufs: Partial<Record<1 | 2, AudioBuffer>> = {};
  private music: Partial<Record<1 | 2, { src: AudioBufferSourceNode; gain: GainNode; base: number }>> = {};
  get running() { return !!this.ctx && this.ctx.state === "running"; }
  async resume() { const c = this.ensure(); if (c && c.state !== "running") { try { await c.resume(); } catch {} } return this.running; }
  /** Decode a (privately served) music track into slot 1 or 2. */
  async loadMusic(data: ArrayBuffer, slot: 1 | 2 = 1) { const c = this.ensure(); if (!c) return false; this.bufs[slot] = await c.decodeAudioData(data.slice(0)); return true; }
  /** Start a track `delay` seconds from now, `offset` seconds into the track. */
  playMusic(offset = 0, gain = 0.9, slot: 1 | 2 = 1, delay = 0) {
    const c = this.ensure(), buf = this.bufs[slot]; if (!c || !buf || this.music[slot]) return false;
    const src = c.createBufferSource(); src.buffer = buf;
    const g = c.createGain(); g.gain.value = gain;
    src.connect(g); g.connect(this.master!); src.start(c.currentTime + 0.03 + delay, Math.max(0, offset));
    this.music[slot] = { src, gain: g, base: gain }; return true;
  }
  /** Smooth fade starting `delay` seconds from now, then stop. Never an abrupt cut. */
  fadeMusic(sec: number, slot: 1 | 2 = 1, delay = 0) {
    const m = this.music[slot]; if (!this.ctx || !m) return;
    const t = this.ctx.currentTime + delay;
    m.gain.gain.cancelScheduledValues(t); m.gain.gain.setValueAtTime(m.base, t); m.gain.gain.linearRampToValueAtTime(0, t + sec);
    m.src.stop(t + sec + 0.1); delete this.music[slot];
  }
  stopAll() { for (const k of [1, 2] as const) { try { this.music[k]?.src.stop(); } catch {} delete this.music[k]; } }

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    return this.ctx;
  }
  unlock() { const c = this.ensure(); if (c && c.state === "suspended") void c.resume(); }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
  }
  private tone(freq: number, at: number, dur: number, gain: number, type: OscillatorType = "sine", to?: number, lp?: number) {
    const c = this.ctx!, t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.08, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = o;
    if (lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; o.connect(f); node = f; }
    node.connect(g); g.connect(this.master!); o.start(t); o.stop(t + dur + 0.05);
  }
  private noise(at: number, dur: number, gain: number, from: number, to: number) {
    const c = this.ctx!, t = c.currentTime + at, len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.8;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master!); s.start(t);
  }
  /** soft tick while scanning */
  scan() { if (!this.ensure()) return; for (let i = 0; i < 6; i++) this.tone(1200 + i * 90, i * 0.3, 0.07, 0.05, "square", undefined, 2400); this.tone(70, 0, 2, 0.12, "sine", 110); }
  denied() { if (!this.ensure()) return; this.tone(180, 0, 0.25, 0.12, "sawtooth", 120, 700); }
  granted() { if (!this.ensure()) return; this.tone(523.25, 0, 1.4, 0.1, "sine"); this.tone(783.99, 0.12, 1.6, 0.08, "sine"); this.tone(1046.5, 0.24, 1.8, 0.05, "sine"); this.tone(55, 0, 2.4, 0.18, "sine", 62); }
  swell() { if (!this.ensure()) return; this.noise(0, 3.4, 0.05, 300, 5000); this.tone(110, 0, 4, 0.1, "sawtooth", 220, 900); this.tone(165, 0, 4, 0.06, "sawtooth", 330, 900); }
  impact() { if (!this.ensure()) return; this.tone(80, 0, 1.4, 0.22, "sine", 36); this.noise(0, 0.45, 0.06, 4000, 400); this.tone(880, 0.05, 2.2, 0.05, "sine"); this.tone(1318.5, 0.1, 2.4, 0.04, "sine"); }
  shimmer() { if (!this.ensure()) return; [1568, 2093, 2637, 3136, 2349].forEach((f, i) => this.tone(f, i * 0.16, 1.2, 0.025, "sine")); }
  finale() { if (!this.ensure()) return; [261.63, 329.63, 392, 523.25].forEach((f, i) => this.tone(f, i * 0.05, 3.4, 0.07, "sine")); this.tone(65.4, 0, 3.4, 0.16, "sine"); }

  // ---- the interruption: tape-stop, record scratch, digital glitch, cinematic impact. `d` = seconds from now ----
  /** A tape machine losing power: pitch and brightness slide down and die. */
  tapeStop(d = 0) {
    if (!this.ensure()) return; const c = this.ctx!, t = c.currentTime + d;
    for (const [f0, ty, gn] of [[520, "sawtooth", 0.16], [261, "square", 0.07]] as const) {
      const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
      o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 / 18, t + 0.85);
      lp.type = "lowpass"; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(140, t + 0.85);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gn, t + 0.02); g.gain.setValueAtTime(gn, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(lp); lp.connect(g); g.connect(this.master!); o.start(t); o.stop(t + 0.95);
    }
    this.noise(d, 0.8, 0.07, 6000, 300);
  }
  /** Two quick vinyl drags. */
  scratch(d = 0) {
    if (!this.ensure()) return; const c = this.ctx!, t = c.currentTime + d;
    const len = Math.floor(c.sampleRate * 0.42), buf = c.createBuffer(1, len, c.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = buf;
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.4;
    [[0, 500], [0.07, 3200], [0.15, 700], [0.22, 3600], [0.3, 900], [0.4, 2500]].forEach(([at, f]) => bp.frequency.linearRampToValueAtTime(f, t + at));
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
    [[0.01, 0.35], [0.09, 0.05], [0.12, 0.4], [0.2, 0.06], [0.24, 0.45], [0.42, 0.0001]].forEach(([at, v]) => g.gain.linearRampToValueAtTime(v, t + at));
    s.connect(bp); bp.connect(g); g.connect(this.master!); s.start(t);
    const o = c.createOscillator(), og = c.createGain(), lp = c.createBiquadFilter(); o.type = "sawtooth"; lp.type = "lowpass"; lp.frequency.value = 1800;
    o.frequency.setValueAtTime(220, t); o.frequency.linearRampToValueAtTime(880, t + 0.1); o.frequency.linearRampToValueAtTime(160, t + 0.2); o.frequency.linearRampToValueAtTime(1000, t + 0.3); o.frequency.linearRampToValueAtTime(120, t + 0.42);
    og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.09, t + 0.02); og.gain.linearRampToValueAtTime(0.0001, t + 0.42);
    o.connect(lp); lp.connect(og); og.connect(this.master!); o.start(t); o.stop(t + 0.45);
  }
  /** Corrupted-audio stutter: hard-edged, bit-crushed-sounding bursts. */
  glitch(d = 0) {
    if (!this.ensure()) return; const c = this.ctx!;
    let at = d;
    for (let i = 0; i < 9; i++) {
      const dur = 0.02 + Math.random() * 0.035, t = c.currentTime + at;
      const o = c.createOscillator(), g = c.createGain(); o.type = i % 3 === 0 ? "square" : "sawtooth";
      o.frequency.setValueAtTime(200 + Math.random() * 2600, t); o.frequency.setValueAtTime(100 + Math.random() * 3200, t + dur / 2);
      g.gain.setValueAtTime(0.14, t); g.gain.setValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master!); o.start(t); o.stop(t + dur + 0.01);
      at += dur + 0.012 + Math.random() * 0.03;
    }
    this.noise(d + 0.02, 0.2, 0.1, 9000, 2000);
  }
  /** Deep cinematic hit: sub drop, low thud, bright crack and a long tail. */
  boom(d = 0) {
    if (!this.ensure()) return;
    this.tone(95, d, 2.4, 0.5, "sine", 26);
    this.tone(48, d, 3.2, 0.42, "sine", 30);
    this.tone(190, d, 0.5, 0.2, "triangle", 60, 900);
    this.tone(140, d, 0.9, 0.32, "sawtooth", 50, 700);
    this.noise(d, 0.5, 0.2, 5000, 180);
    this.noise(d + 0.02, 1.6, 0.05, 1800, 120);
    this.tone(1320, d, 1.8, 0.03, "sine");
  }
}
