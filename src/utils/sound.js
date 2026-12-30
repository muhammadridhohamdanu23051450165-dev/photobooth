// Zero-dependency cute shutter & countdown tones using Web Audio API.
let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBeep(isFinal = false) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(isFinal ? 987.77 : 659.25, now);
  if (isFinal) {
    osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.1);
  }
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.22 : 0.14));
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playShutter() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Crisp mechanical noise burst
  const bufferSize = ctx.sampleRate * 0.12;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.16));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1800, now);
  filter.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.32, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Cute chime sparkle right after click
  const osc = ctx.createOscillator();
  const oGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1046.5, now + 0.02);
  osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.11);
  oGain.gain.setValueAtTime(0.001, now + 0.02);
  oGain.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
  oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(oGain);
  oGain.connect(ctx.destination);
  osc.start(now + 0.02);
  osc.stop(now + 0.2);
}
