// audio.js — synthesized WebAudio sound effects, no audio files.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  gain.gain.setValueAtTime(vol || 0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol, freq) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq || 900;
  const gain = a.createGain();
  gain.gain.setValueAtTime(vol || 0.15, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(t);
}

export const sfx = {
  play() { tone(520, 0.09, 'triangle', 0.10, 780); },
  hit() { noise(0.14, 0.22, 700); tone(160, 0.12, 'square', 0.08, 60); },
  bigHit() { noise(0.25, 0.3, 420); tone(90, 0.3, 'sawtooth', 0.12, 40); },
  block() { tone(300, 0.1, 'sine', 0.12, 420); noise(0.06, 0.06, 2400); },
  hurt() { tone(220, 0.16, 'sawtooth', 0.1, 110); },
  heal() { tone(440, 0.18, 'sine', 0.1, 660); setTimeout(() => tone(660, 0.2, 'sine', 0.08, 880), 70); },
  coin() { tone(988, 0.07, 'square', 0.05); setTimeout(() => tone(1319, 0.12, 'square', 0.05), 60); },
  draw() { noise(0.05, 0.05, 3200); },
  poison() { tone(300, 0.2, 'sine', 0.08, 140); },
  burn() { noise(0.2, 0.12, 1400); },
  bell() { tone(196, 0.7, 'sine', 0.14); tone(294, 0.5, 'sine', 0.06); tone(392, 0.35, 'sine', 0.04); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.1), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.1), i * 140)); },
  click() { tone(700, 0.04, 'square', 0.04); },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
};
