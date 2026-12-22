// audio.js — tiny synthesized sound effects, no audio files.
// Every cue is a short oscillator phrase so clicks, turns and locks
// answer at once with weight. Created lazily on the first input,
// as browsers require a gesture before sound may start.

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.08, slideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function sfx(name, muted) {
  if (muted || !ensureAudio()) return;
  if (name === "flip") tone(220, 0, 0.42, "sine", 0.07, 880);
  else if (name === "land") tone(96, 0, 0.16, "triangle", 0.1, 58);
  else if (name === "step") tone(180, 0, 0.05, "triangle", 0.018, 140);
  else if (name === "pickup") { tone(880, 0, 0.12, "sine", 0.07); tone(1318, 0.09, 0.18, "sine", 0.07); }
  else if (name === "unlock") { tone(523, 0, 0.12, "square", 0.035); tone(784, 0.1, 0.2, "square", 0.035); }
  else if (name === "clunk") tone(140, 0, 0.2, "triangle", 0.11, 70);
  else if (name === "valve") { tone(196, 0, 0.3, "sawtooth", 0.03, 294); tone(1200, 0.28, 0.25, "sine", 0.025, 700); }
  else if (name === "power") { tone(110, 0, 0.5, "sawtooth", 0.03, 220); tone(1046, 0.32, 0.3, "sine", 0.06); }
  else if (name === "beep") tone(1046, 0, 0.09, "square", 0.03);
  else if (name === "deny") { tone(233, 0, 0.16, "square", 0.045); tone(196, 0.15, 0.24, "square", 0.045); }
  else if (name === "door") { tone(82, 0, 0.9, "triangle", 0.1, 55); tone(659, 0.55, 0.4, "sine", 0.05); tone(988, 0.75, 0.6, "sine", 0.05); }
  else if (name === "win") [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.16, 0.5, "sine", 0.07));
}
