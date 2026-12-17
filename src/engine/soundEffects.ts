let muted = false;
let context: AudioContext | null = null;

export function setMuted(value: boolean): void { muted = value; }
export function isMuted(): boolean { return muted; }
function getContext(): AudioContext {
  context ??= new AudioContext();
  return context;
}
function thud(frequency = 120, duration = 0.055, gain = 0.12): void {
  if (muted) return;
  const ctx = getContext();
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.7, ctx.currentTime + duration);
  volume.gain.setValueAtTime(gain, ctx.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  oscillator.connect(volume).connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + duration);
}
export function playMove(): void { thud(125, 0.05, 0.11); }
export function playCapture(): void { thud(170, 0.08, 0.16); }
export function playCastle(): void { thud(125, 0.04, 0.1); window.setTimeout(() => thud(150, 0.04, 0.1), 55); }
export function playCheck(): void { thud(230, 0.12, 0.13); }
export function playSuccess(): void { thud(330, 0.09, 0.1); window.setTimeout(() => thud(440, 0.11, 0.1), 100); }
export function playError(): void { thud(72, 0.18, 0.12); }
