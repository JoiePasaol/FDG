// Ambient background music generated with Web Audio API.
// Mystical pad loop — no assets required.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let playing = false;
let volume = 0.35;
let loopTimer: number | null = null;
let activeNodes: { osc: OscillatorNode; gain: GainNode }[] = [];

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
        .AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

// A minor pentatonic-ish chord progression for a mystical vibe
const PROGRESSION: number[][] = [
  [220.0, 261.63, 329.63], // Am
  [196.0, 246.94, 293.66], // G
  [174.61, 220.0, 261.63], // F
  [164.81, 207.65, 246.94], // E
];

const CHORD_DURATION = 4.5; // seconds per chord
let chordIndex = 0;

function playChord(freqs: number[]) {
  const a = ac();
  if (!a || !master) return;
  const t0 = a.currentTime;
  const dur = CHORD_DURATION;

  freqs.forEach((f, i) => {
    // Two detuned oscillators per note for warmth
    [0, 1].forEach((d) => {
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = d === 0 ? "sine" : "triangle";
      osc.frequency.value = f * (d === 0 ? 1 : 1.005);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.08 / (i + 1), t0 + 1.2);
      gain.gain.setValueAtTime(0.08 / (i + 1), t0 + dur - 1.0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(master!);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
      activeNodes.push({ osc, gain });
    });
  });

  // Sparkle bell on top occasionally
  if (Math.random() < 0.6) {
    const sparkle = a.createOscillator();
    const sg = a.createGain();
    sparkle.type = "sine";
    const noteFreq = freqs[Math.floor(Math.random() * freqs.length)] * 4;
    sparkle.frequency.value = noteFreq;
    sg.gain.setValueAtTime(0.0001, t0 + 0.5);
    sg.gain.exponentialRampToValueAtTime(0.06, t0 + 0.55);
    sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.5);
    sparkle.connect(sg).connect(master!);
    sparkle.start(t0 + 0.5);
    sparkle.stop(t0 + 2.6);
    activeNodes.push({ osc: sparkle, gain: sg });
  }

  // Cleanup stale nodes
  if (activeNodes.length > 40) activeNodes = activeNodes.slice(-20);
}

function tick() {
  if (!playing) return;
  playChord(PROGRESSION[chordIndex % PROGRESSION.length]);
  chordIndex++;
  loopTimer = window.setTimeout(tick, CHORD_DURATION * 1000 - 200);
}

export const music = {
  play() {
    if (playing) return;
    if (!ac()) return;
    playing = true;
    chordIndex = 0;
    tick();
  },
  stop() {
    playing = false;
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
    if (master && ctx) {
      // Quick fade out
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      window.setTimeout(() => {
        if (master && ctx) master.gain.value = volume;
      }, 500);
    }
  },
  toggle() {
    if (playing) this.stop();
    else this.play();
  },
  isPlaying() {
    return playing;
  },
  setVolume(v: number) {
    volume = Math.max(0, Math.min(1, v));
    if (master && ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(volume, ctx.currentTime);
    }
  },
  getVolume() {
    return volume;
  },
};
