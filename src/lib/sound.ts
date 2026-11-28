let ctx: AudioContext | null = null;
let enabled = true;

export const setSoundEnabled = (on: boolean) => {
  enabled = on;
};

function audio(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.12, slideTo?: number) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const NOTES = { C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.5, A4: 440, D5: 587.33 };

export const sfx = {
  tap: () => tone(620, 0, 0.07, 'triangle', 0.08),
  pick: () => tone(440, 0, 0.09, 'triangle', 0.09, 660),
  discover: () => {
    tone(NOTES.E5, 0, 0.12, 'triangle', 0.1);
    tone(NOTES.G5, 0.08, 0.16, 'triangle', 0.1);
  },
  correct: () => {
    tone(NOTES.C5, 0, 0.12, 'triangle', 0.13);
    tone(NOTES.E5, 0.09, 0.12, 'triangle', 0.13);
    tone(NOTES.G5, 0.18, 0.22, 'triangle', 0.13);
  },
  combo: (n: number) => {
    const base = NOTES.G5 * Math.pow(1.0595, Math.min(6, n));
    tone(base, 0, 0.1, 'square', 0.05);
    tone(base * 1.5, 0.07, 0.16, 'square', 0.05);
  },
  wrong: () => {
    tone(260, 0, 0.18, 'sawtooth', 0.06, 190);
    tone(200, 0.12, 0.22, 'sawtooth', 0.06, 140);
  },
  badge: () => {
    [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle', 0.12));
  },
  levelUp: () => {
    [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6, NOTES.E6].forEach((f, i) => tone(f, i * 0.1, 0.28, 'triangle', 0.12));
  },
  win: () => {
    [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6, NOTES.G5, NOTES.C6, NOTES.E6].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.12));
  },
  drop: () => tone(340, 0, 0.1, 'sine', 0.12, 220),
};

export function buzz(ms: number | number[]) {
  try {
    if (enabled) navigator.vibrate?.(ms);
  } catch {
    /* niet elke browser kan trillen */
  }
}
