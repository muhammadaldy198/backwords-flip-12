// Tiny WebAudio chimes: a rising flip, a bright correct, a low wrong.
let ctx = null;

function tone(freq, at, dur, type = "sine", gain = 0.06) {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + at);
  o.stop(ctx.currentTime + at + dur);
}

export function playFlip(muted) {
  if (muted) return;
  tone(392, 0, 0.12, "triangle");
  tone(587, 0.09, 0.16, "triangle");
}

export function playCorrect(muted) {
  if (muted) return;
  tone(523, 0, 0.14, "triangle");
  tone(659, 0.1, 0.14, "triangle");
  tone(784, 0.2, 0.24, "triangle");
}

export function playWrong(muted) {
  if (muted) return;
  tone(196, 0, 0.22, "sawtooth", 0.035);
  tone(147, 0.12, 0.28, "sawtooth", 0.035);
}
