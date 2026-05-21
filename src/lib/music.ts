// Jolly retro chiptune background music — Web Audio square-wave melody loop.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let playing = false;
let volume = 0.08;
let loopTimer: number | null = null;
let stepIndex = 0;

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

// Note helpers — MIDI to frequency
const n = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

// Jolly C-major melody (think 8-bit overworld). 0 = rest.
// Notes in MIDI (C4=60). 16 steps per bar, 2 bars.
const MELODY: number[] = [
  // Bar 1: C E G C  B G E G
  72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 0, 79, 0,
  // Bar 2: A F A C  G E D C
  81, 0, 77, 0, 81, 0, 84, 0, 79, 0, 76, 0, 74, 0, 72, 0,
  // Bar 3: E G E C  D F A F
  76, 0, 79, 0, 76, 0, 72, 0, 74, 0, 77, 0, 81, 0, 77, 0,
  // Bar 4: G B D G  C2 G E C
  79, 0, 83, 0, 86, 0, 79, 0, 84, 0, 79, 0, 76, 0, 72, 0,
];

// Bass line, one note per beat (4 per bar)
const BASS: number[] = [
  48, 48, 52, 52, // C C E E
  53, 53, 55, 55, // F F G G
  48, 48, 53, 53, // C C F F
  55, 55, 48, 48, // G G C C
];

const STEP_MS = 130; // tempo — perky
const STEPS_PER_BEAT = 2;

function blip(freq: number, dur: number, type: OscillatorType, vol: number) {
  const a = ac();
  if (!a || !master) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.setValueAtTime(vol, t + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function tick() {
  if (!playing) return;

  const mel = MELODY[stepIndex % MELODY.length];
  if (mel > 0) blip(n(mel), 0.16, "square", 0.18);

  // Bass on each beat (every STEPS_PER_BEAT steps)
  if (stepIndex % STEPS_PER_BEAT === 0) {
    const bassNote = BASS[Math.floor(stepIndex / STEPS_PER_BEAT) % BASS.length];
    blip(n(bassNote), 0.22, "triangle", 0.22);
  }

  // Hi-hat-ish noise click every other step for groove
  if (stepIndex % 2 === 1) {
    blip(8000 + Math.random() * 2000, 0.03, "square", 0.04);
  }

  stepIndex++;
  loopTimer = window.setTimeout(tick, STEP_MS);
}

export const music = {
  play() {
    if (playing) return;
    if (!ac()) return;
    playing = true;
    stepIndex = 0;
    tick();
  },
  stop() {
    playing = false;
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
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
