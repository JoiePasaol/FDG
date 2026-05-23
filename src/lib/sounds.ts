// Lightweight Web Audio SFX — no assets, no network.
let ctx: AudioContext | null = null;
let muted = false;
let lastPin = 0;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
        .AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

interface ToneOpts {
  freq: number;
  endFreq?: number;
  duration?: number;
  type?: OscillatorType;
  volume?: number;
  delay?: number;
}

const SFX_GAIN = 2.8;

function tone({ freq, endFreq, duration = 0.18, type = "sine", volume = 0.18, delay = 0 }: ToneOpts) {
  const a = ac();
  if (!a || muted) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + duration);
  const peak = Math.min(0.9, volume * SFX_GAIN);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** shaped noise burst — used for claps, pops, sizzle */
function noiseBurst(
  delay = 0,
  duration = 0.12,
  volume = 0.2,
  filterFreq = 1000,
  filterType: BiquadFilterType = "bandpass",
  Q = 1.0,
) {
  const a = ac();
  if (!a || muted) return;
  const t0 = a.currentTime + delay;
  const bufferSize = Math.floor(a.sampleRate * (duration + 0.05));
  const buffer = a.createBuffer(1, bufferSize, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const source = a.createBufferSource();
  source.buffer = buffer;

  const filter = a.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = filterFreq;
  filter.Q.value = Q;

  const gain = a.createGain();
  const peak = Math.min(0.9, volume * SFX_GAIN);
  gain.gain.setValueAtTime(peak, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  source.connect(filter).connect(gain).connect(a.destination);
  source.start(t0);
  source.stop(t0 + duration + 0.05);
}

/** Single hand-clap transient */
function clap(delay = 0, volume = 0.18) {
  // Body: mid-range bandpass noise snap
  noiseBurst(delay, 0.04, volume, 1100, "bandpass", 2.2);
  // Slap attack: high-pass click
  noiseBurst(delay, 0.015, volume * 0.7, 3500, "highpass", 1.0);
  // Short reverb tail
  noiseBurst(delay + 0.018, 0.09, volume * 0.25, 900, "bandpass", 0.8);
}

/** Popper cannon thump */
function popperBang(delay = 0, pitch = 1.0) {
  // Low thump body
  tone({ freq: 140 * pitch, endFreq: 40 * pitch, duration: 0.22, type: "sine", volume: 0.28, delay });
  // Mid crack
  noiseBurst(delay, 0.1, 0.32, 600 * pitch, "bandpass", 1.5);
  // Sharp attack click
  noiseBurst(delay, 0.02, 0.25, 4000, "highpass", 1.0);
  // Airy tail (confetti whoosh)
  noiseBurst(delay + 0.06, 0.28, 0.1, 2800, "bandpass", 0.6);
}

export const sfx = {
  setMuted(v: boolean) { muted = v; },
  isMuted() { return muted; },
  prime() { ac(); },

  lever() {
    tone({ freq: 220, endFreq: 90, duration: 0.18, type: "square", volume: 0.12 });
    tone({ freq: 660, endFreq: 880, duration: 0.25, type: "triangle", volume: 0.1, delay: 0.05 });
  },
  pin() {
    const now = performance.now();
    if (now - lastPin < 35) return;
    lastPin = now;
    const f = 900 + Math.random() * 800;
    tone({ freq: f, endFreq: f * 0.6, duration: 0.06, type: "triangle", volume: 0.08 });
  },
  land(success = true) {
    if (success) {
      tone({ freq: 523, duration: 0.12, type: "sine", volume: 0.16 });
      tone({ freq: 784, duration: 0.16, type: "sine", volume: 0.16, delay: 0.08 });
      tone({ freq: 1047, duration: 0.22, type: "sine", volume: 0.16, delay: 0.18 });
    }
  },
  celebrate() {
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((f, i) => {
      tone({ freq: f, duration: 0.18, type: "triangle", volume: 0.16, delay: i * 0.07 });
      tone({ freq: f * 2, duration: 0.14, type: "sine", volume: 0.08, delay: i * 0.07 + 0.02 });
    });
    tone({ freq: 1568, endFreq: 2637, duration: 0.4, type: "sine", volume: 0.12, delay: 0.45 });
  },
  answer() {
    tone({ freq: 600, endFreq: 1200, duration: 0.18, type: "triangle", volume: 0.18 });
    tone({ freq: 900, endFreq: 1600, duration: 0.22, type: "sine", volume: 0.14, delay: 0.08 });
  },
  pass() {
    tone({ freq: 320, endFreq: 140, duration: 0.35, type: "sawtooth", volume: 0.16 });
  },
  shuffleTick() {
    tone({ freq: 1200, endFreq: 1600, duration: 0.04, type: "square", volume: 0.07 });
  },
  shufflePick() {
    tone({ freq: 660, endFreq: 1320, duration: 0.2, type: "triangle", volume: 0.18 });
    tone({ freq: 990, duration: 0.25, type: "sine", volume: 0.14, delay: 0.08 });
  },
  gameOver() {
    tone({ freq: 440, endFreq: 110, duration: 0.6, type: "sawtooth", volume: 0.2 });
  },

  /**
   * Full celebration sequence:
   *  0.00s  — LEFT popper bang
   *  0.08s  — RIGHT popper bang (different pitch)
   *  0.18s  — Whoosh/sizzle tail
   *  0.25s  — Crowd clapping burst (8 rapid claps)
   *  0.90s  — Triumphant fanfare sting
   *  1.20s  — Glitter sparkle tinkles fading out
   */
  confettiPop() {
    // ── POPPERS ──────────────────────────────────────────────
    popperBang(0.0, 1.0);       // left cannon  — deeper
    popperBang(0.09, 1.28);     // right cannon — slightly higher pitch

    // Confetti whoosh / paper scatter
    noiseBurst(0.14, 0.5, 0.08, 1800, "bandpass", 0.5);

    // ── CLAPPING CROWD ───────────────────────────────────────
    // Fast initial burst (8 claps, ~120 bpm feel)
    const clapTimes = [0.28, 0.38, 0.48, 0.56, 0.64, 0.71, 0.77, 0.82];
    clapTimes.forEach((t, i) => {
      // Slight volume taper — crowd settles
      const vol = 0.22 - i * 0.014;
      clap(t, vol);
    });

    // Slower trailing applause (3 more spaced out)
    clap(1.05, 0.12);
    clap(1.22, 0.10);
    clap(1.40, 0.08);

    // ── FANFARE STING ────────────────────────────────────────
    // Triumphant ascending horn-like chords
    tone({ freq: 392, duration: 0.18, type: "triangle", volume: 0.20, delay: 0.30 }); // G4
    tone({ freq: 523, duration: 0.18, type: "triangle", volume: 0.20, delay: 0.30 }); // C5
    tone({ freq: 659, duration: 0.22, type: "triangle", volume: 0.18, delay: 0.44 }); // E5
    tone({ freq: 784, duration: 0.22, type: "triangle", volume: 0.18, delay: 0.44 }); // G5
    tone({ freq: 1047, endFreq: 1175, duration: 0.35, type: "sine", volume: 0.20, delay: 0.58 }); // C6→D6

    // Bright overtone shimmer on the final note
    tone({ freq: 2093, endFreq: 2637, duration: 0.3, type: "sine", volume: 0.08, delay: 0.62 });

    // ── GLITTER TINKLES ──────────────────────────────────────
    for (let i = 0; i < 10; i++) {
      const f = 1600 + Math.random() * 2000;
      tone({
        freq: f,
        endFreq: f * (0.7 + Math.random() * 0.4),
        duration: 0.06 + Math.random() * 0.1,
        type: "sine",
        volume: 0.03 + Math.random() * 0.05,
        delay: 0.7 + Math.random() * 1.1,
      });
    }
  },
};