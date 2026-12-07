// Tiny synthesised sounds (WebAudio, no audio files): a soft click when a
// hotspot is used, a warm chime when the lantern lights, a low creak for the
// door. Audio starts only after the first user gesture.

let context = null;

export function ensureAudio() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    context = new Ctor();
  } catch {
    context = null;
  }
  return context;
}

function tone(freq, start, duration, type, gain) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.05);
}

export function playClick() {
  tone(620, 0, 0.08, 'sine', 0.12);
}

export function playChime() {
  tone(523.25, 0, 0.5, 'sine', 0.14);
  tone(659.25, 0.08, 0.5, 'sine', 0.12);
  tone(783.99, 0.16, 0.7, 'sine', 0.12);
}

export function playCreak() {
  tone(110, 0, 0.9, 'sawtooth', 0.05);
  tone(164, 0.2, 0.7, 'sawtooth', 0.04);
}

export function playPickup() {
  tone(880, 0, 0.12, 'triangle', 0.14);
  tone(1174.66, 0.09, 0.2, 'triangle', 0.12);
}
