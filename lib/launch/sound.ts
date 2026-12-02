// Synthesised cinematic sound design (no audio files). Created from a user gesture so browsers allow it.
export class LaunchSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.7;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    return this.ctx;
  }
  unlock() { const c = this.ensure(); if (c && c.state === "suspended") void c.resume(); }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.05);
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
  impact() { if (!this.ensure()) return; this.tone(90, 0, 1.6, 0.35, "sine", 38); this.noise(0, 0.5, 0.12, 4000, 400); this.tone(880, 0.05, 2.2, 0.05, "sine"); this.tone(1318.5, 0.1, 2.4, 0.04, "sine"); }
  shimmer() { if (!this.ensure()) return; [1568, 2093, 2637, 3136, 2349].forEach((f, i) => this.tone(f, i * 0.16, 1.2, 0.025, "sine")); }
  finale() { if (!this.ensure()) return; [261.63, 329.63, 392, 523.25].forEach((f, i) => this.tone(f, i * 0.05, 3.4, 0.07, "sine")); this.tone(65.4, 0, 3.4, 0.16, "sine"); }
}
