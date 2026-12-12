// Procedural WebAudio sound: effects and a quiet music loop. Starts on first gesture.
let ctx = null;
let master = null;
let musicTimer = null;
let musicStep = 0;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startMusic();
  return ctx;
}

export function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol || 0.15, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playSfx(name) {
  if (!ctx || muted) return;
  if (name === "card") tone(520, 0.08, "triangle", 0.12, 760);
  else if (name === "hit") tone(180, 0.12, "square", 0.14, 70);
  else if (name === "block") tone(320, 0.1, "triangle", 0.12, 240);
  else if (name === "poison") tone(880, 0.14, "sine", 0.08, 440);
  else if (name === "death") tone(300, 0.3, "sawtooth", 0.1, 50);
  else if (name === "hurt") tone(140, 0.18, "square", 0.15, 80);
  else if (name === "coin") { tone(990, 0.07, "sine", 0.1); setTimeout(() => tone(1320, 0.1, "sine", 0.1), 60); }
  else if (name === "victory") [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, "triangle", 0.13), i * 110));
  else if (name === "defeat") [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.12), i * 140));
  else if (name === "click") tone(660, 0.05, "sine", 0.06);
}

export function startMusic() {
  if (!ctx || musicTimer) return;
  const notes = [220, 262, 330, 262, 196, 262, 330, 392, 220, 262, 330, 262, 175, 220, 262, 196];
  musicTimer = setInterval(() => {
    if (muted || !ctx) return;
    const f = notes[musicStep % notes.length];
    musicStep += 1;
    tone(f, 0.42, "triangle", 0.035);
    if (musicStep % 4 === 0) tone(f / 2, 0.7, "sine", 0.03);
  }, 460);
}
