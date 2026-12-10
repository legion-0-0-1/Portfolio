/**
 * Generative ambient soundtrack — "dark terminal at night".
 *
 * Layers (all synthesized, no audio files):
 *  - Pad: slow, detuned chords cycling Am9 → Fmaj9 → Cmaj7 → Em7(add11), through a breathing low-pass filter
 *  - Sub: a soft sine an octave under each chord root
 *  - Air: very quiet filtered noise, like room tone / a distant server hum
 *  - Bells: sparse A-minor-pentatonic plucks with shimmer, sent to a tape-style delay
 *  - Blips: an occasional faint high "data" chirp, matching the HUD theme
 * Everything runs into a generated reverb and a gentle compressor.
 *
 * Tweak MASTER_LEVEL to make the whole bed louder or quieter.
 */

const MASTER_LEVEL = 0.55;
const CHORD_SECONDS = 11;

const CHORDS = [
  [45, 52, 55, 59, 60], // Am9      A2 E3 G3 B3 C4
  [41, 48, 52, 55, 57], // Fmaj9    F2 C3 E3 G3 A3
  [48, 55, 59, 62, 64], // Cmaj7/9  C3 G3 B3 D4 E4
  [40, 52, 55, 57, 62], // Em7add11 E2 E3 G3 A3 D4
];
const BELLS = [69, 72, 74, 76, 79, 81, 84]; // A minor pentatonic, A4–C6

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export class AmbientEngine {
  private ctx: AudioContext;
  private master: GainNode | null = null;
  private padBus: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private fx: GainNode | null = null; // send into delay + reverb
  private sources: AudioScheduledSourceNode[] = []; // long-running sources (air, LFOs)
  private timers: ReturnType<typeof setTimeout>[] = [];
  private disposeTimer: ReturnType<typeof setTimeout> | null = null;
  private chordIndex = 0;
  private running = false;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
  }

  get isRunning() {
    return this.running;
  }

  /** Fade the soundtrack in (building the graph on first use). */
  start(fadeSeconds = 3) {
    if (this.disposeTimer) {
      clearTimeout(this.disposeTimer);
      this.disposeTimer = null;
    }
    if (!this.master) this.build();
    const now = this.ctx.currentTime;
    const g = this.master!.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(MASTER_LEVEL, now + fadeSeconds);

    if (!this.running) {
      this.running = true;
      this.playChord();
      this.later(rand(2, 4), () => this.bellLoop());
      this.later(rand(8, 14), () => this.blipLoop());
    }
  }

  /**
   * Fade out and stop scheduling new notes.
   * `dispose: true` tears the graph down after the fade (used when sound is switched off);
   * `false` keeps it so a pause/resume (tab hidden → visible) is instant.
   */
  stop(fadeSeconds = 1, dispose = true) {
    this.running = false;
    this.timers.forEach(clearTimeout);
    this.timers = [];
    if (!this.master) return;
    const now = this.ctx.currentTime;
    const g = this.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + fadeSeconds);
    if (dispose) {
      this.disposeTimer = setTimeout(() => this.dispose(), fadeSeconds * 1000 + 250);
    }
  }

  private dispose() {
    this.disposeTimer = null;
    this.sources.forEach((s) => {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    });
    this.sources = [];
    this.master?.disconnect();
    this.master = this.padBus = this.padFilter = this.fx = null;
  }

  private later(seconds: number, fn: () => void) {
    this.timers.push(setTimeout(fn, seconds * 1000));
  }

  private build() {
    const ctx = this.ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -24;
    comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);

    // Reverb: generated stereo impulse with an exponential tail
    const reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 4.5);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    reverb.buffer = ir;
    const reverbOut = ctx.createGain();
    reverbOut.gain.value = 0.55;
    reverb.connect(reverbOut).connect(master);

    // Tape-ish delay, darkened on each repeat
    const delay = ctx.createDelay(2);
    delay.delayTime.value = 0.54;
    const fb = ctx.createGain();
    fb.gain.value = 0.38;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2400;
    delay.connect(tone).connect(fb).connect(delay);
    tone.connect(reverb);
    tone.connect(master);

    const fx = ctx.createGain();
    fx.gain.value = 1;
    fx.connect(delay);
    fx.connect(reverb);

    // Pad bus with a slowly breathing low-pass filter
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 850;
    padFilter.Q.value = 0.7;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 420;
    lfo.connect(lfoAmt).connect(padFilter.frequency);
    lfo.start();

    const padBus = ctx.createGain();
    padBus.gain.value = 1;
    padBus.connect(padFilter);
    padFilter.connect(master);
    const padSend = ctx.createGain();
    padSend.gain.value = 0.6;
    padFilter.connect(padSend).connect(reverb);

    // Air: quiet band-passed noise with a slow swell
    const noiseLen = ctx.sampleRate * 3;
    const nb = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = nb;
    noise.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = 1800;
    nf.Q.value = 0.6;
    const ng = ctx.createGain();
    ng.gain.value = 0.006;
    const airLfo = ctx.createOscillator();
    airLfo.frequency.value = 0.07;
    const airAmt = ctx.createGain();
    airAmt.gain.value = 0.004;
    airLfo.connect(airAmt).connect(ng.gain);
    noise.connect(nf).connect(ng).connect(master);
    noise.start();
    airLfo.start();

    this.sources.push(lfo, noise, airLfo);
    this.master = master;
    this.padBus = padBus;
    this.padFilter = padFilter;
    this.fx = fx;
  }

  /** One chord: each note is a sine + detuned triangle pair with a slow swell, crossfading into the next. */
  private playChord() {
    if (!this.running || !this.padBus) return;
    const ctx = this.ctx;
    const notes = CHORDS[this.chordIndex % CHORDS.length];
    this.chordIndex++;

    const now = ctx.currentTime;
    const attack = 3.5, hold = CHORD_SECONDS - 1, release = 5;
    const end = now + attack + hold + release;

    const voice = (freq: number, peak: number, type: OscillatorType, detune: number) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(peak, now + attack);
      g.gain.setValueAtTime(peak, now + attack + hold);
      g.gain.linearRampToValueAtTime(0, end);
      osc.connect(g).connect(this.padBus!);
      osc.start(now);
      osc.stop(end + 0.1);
    };

    notes.forEach((m) => {
      voice(hz(m), 0.022, 'sine', rand(-4, 4));
      voice(hz(m), 0.012, 'triangle', rand(6, 11));
    });
    // Sub an octave below the root
    voice(hz(notes[0] - 12), 0.05, 'sine', 0);

    this.later(CHORD_SECONDS, () => this.playChord());
  }

  /** A soft bell: sine fundamental + quiet inharmonic partial for shimmer. */
  private bell(midi: number, level: number) {
    if (!this.fx || !this.master) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = rand(2.5, 4.5);
    const pan = ctx.createStereoPanner();
    pan.pan.value = rand(-0.6, 0.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(level, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    g.connect(pan);
    pan.connect(this.master);
    pan.connect(this.fx);

    [
      [1, 1],
      [2.76, 0.18],
      [5.4, 0.05],
    ].forEach(([ratio, amp]) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = hz(midi) * ratio;
      const og = ctx.createGain();
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(now);
      o.stop(now + dur + 0.1);
    });
  }

  private bellLoop() {
    if (!this.running) return;
    this.bell(pick(BELLS), rand(0.035, 0.06));
    // sometimes answer with a second note, like a small phrase
    if (Math.random() < 0.35) this.later(rand(0.35, 0.8), () => this.running && this.bell(pick(BELLS), 0.03));
    this.later(rand(3.5, 8), () => this.bellLoop());
  }

  /** Faint high chirp — a nod to the HUD/terminal theme. */
  private blipLoop() {
    if (!this.running || !this.fx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    const f = rand(2200, 3200);
    o.frequency.setValueAtTime(f, now);
    o.frequency.exponentialRampToValueAtTime(f * 1.5, now + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.012, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    o.connect(g).connect(this.fx);
    o.start(now);
    o.stop(now + 0.2);
    this.later(rand(12, 22), () => this.blipLoop());
  }
}
