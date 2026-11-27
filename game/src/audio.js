// audio.js — every sound in Turkey Run is synthesised with WebAudio, so
// the game ships no audio files and makes no network request.

export function createAudio() {
  return { ctx: null, muted: false, enabled: false };
}

export function ensureAudio(audio, win) {
  if (audio.enabled) return;
  const AC = win.AudioContext || win.webkitAudioContext;
  if (!AC) return;
  try {
    audio.ctx = new AC();
    audio.enabled = true;
  } catch (_e) {
    audio.enabled = false;
  }
}

function tone(audio, freq, dur, type, vol, slideTo) {
  if (!audio.enabled || audio.muted || !audio.ctx) return;
  const ctx = audio.ctx;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function playJumpSound(audio) {
  tone(audio, 320, 0.16, 'sine', 0.18, 640);
}

export function playDoubleJumpSound(audio) {
  tone(audio, 480, 0.14, 'sine', 0.16, 880);
}

export function playPickupSound(audio) {
  tone(audio, 880, 0.1, 'triangle', 0.16, 1320);
}

export function playFeatherSound(audio) {
  tone(audio, 660, 0.22, 'triangle', 0.18, 1320);
  tone(audio, 990, 0.18, 'sine', 0.12, 1480);
}

export function playHitSound(audio) {
  tone(audio, 160, 0.25, 'sawtooth', 0.2, 70);
}

export function playDashSound(audio) {
  tone(audio, 220, 0.12, 'square', 0.1, 440);
}

export function playCaughtSound(audio) {
  tone(audio, 392, 0.3, 'sawtooth', 0.18, 196);
  tone(audio, 311, 0.4, 'sawtooth', 0.18, 155);
}

export function playWinSound(audio) {
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => tone(audio, f, 0.22, 'triangle', 0.16), i * 110);
  });
}
