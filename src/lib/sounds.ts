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

const SFX_GAIN = 2.8; // global volume boost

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

export const sfx = {
  setMuted(v: boolean) {
    muted = v;
  },
  isMuted() {
    return muted;
  },
  prime() {
    ac();
  },
  lever() {
    tone({ freq: 220, endFreq: 90, duration: 0.18, type: "square", volume: 0.12 });
    tone({ freq: 660, endFreq: 880, duration: 0.25, type: "triangle", volume: 0.1, delay: 0.05 });
  },
  pin() {
    // Throttle to avoid overlap explosion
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
    // Cheery arpeggio fanfare
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((f, i) => {
      tone({ freq: f, duration: 0.18, type: "triangle", volume: 0.16, delay: i * 0.07 });
      tone({ freq: f * 2, duration: 0.14, type: "sine", volume: 0.08, delay: i * 0.07 + 0.02 });
    });
    // Sparkle tail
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
};
