let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  freq: number,
  duration = 0.14,
  volume = 0.06,
  type: OscillatorType = 'sine',
  muted = false
) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors on blocked autoplay
  }
}

export const soundFx = {
  tapQi(muted: boolean) {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
    const f = pentatonic[Math.floor(Math.random() * pentatonic.length)];
    playTone(f, 0.22, 0.04, 'sine', muted);
  },
  recharge(muted: boolean) {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.36, 0.055, 'triangle', muted), i * 75);
    });
  },
  breakthrough(muted: boolean) {
    [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.45, 0.06, 'sine', muted), i * 90);
    });
  },
  hit(muted: boolean, isCrit = false) {
    playTone(isCrit ? 260 : 190, 0.14, isCrit ? 0.07 : 0.045, 'triangle', muted);
  },
  stamp(muted: boolean) {
    playTone(150, 0.09, 0.05, 'sine', muted);
  },
};
