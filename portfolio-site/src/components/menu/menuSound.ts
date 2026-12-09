// Mohanam raga notes (Sa, Ri2, Ga3, Pa) in Hz for HOME, WORK, ABOUT, NOTES
export const MENU_RAGA_FREQUENCIES: readonly [number, number, number, number] = [
  261.63,
  294.33,
  327.03,
  392.44,
];

let sharedAudioCtx: AudioContext | null = null;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Unlock/create AudioContext strictly on a user gesture after SOUND is enabled.
 */
export function unlockMenuAudio(): void {
  ensureAudioContext();
}

/**
 * Play one soft plucked Mohanam raga tone for rowIndex (0..3).
 * Caller must pass soundEnabled === true; never plays on its own.
 */
export function playMenuRowTone(rowIndex: number, soundEnabled: boolean): void {
  if (!soundEnabled) return;
  const freq = MENU_RAGA_FREQUENCIES[rowIndex];
  if (!freq) return;

  const ctx = ensureAudioContext();
  if (!ctx || ctx.state === 'closed') return;

  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.05, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.208);
  gain.connect(ctx.destination);

  const oscSine = ctx.createOscillator();
  oscSine.type = 'sine';
  oscSine.frequency.setValueAtTime(freq, now);
  oscSine.detune.setValueAtTime(0, now);

  const oscTri = ctx.createOscillator();
  oscTri.type = 'triangle';
  oscTri.frequency.setValueAtTime(freq, now);
  oscTri.detune.setValueAtTime(0, now);

  const oscSineGain = ctx.createGain();
  oscSineGain.gain.setValueAtTime(0.62, now);
  const oscTriGain = ctx.createGain();
  oscTriGain.gain.setValueAtTime(0.38, now);

  oscSine.connect(oscSineGain);
  oscTri.connect(oscTriGain);
  oscSineGain.connect(gain);
  oscTriGain.connect(gain);

  oscSine.start(now);
  oscTri.start(now);
  oscSine.stop(now + 1.24);
  oscTri.stop(now + 1.24);

  oscTri.onended = () => {
    oscSine.disconnect();
    oscTri.disconnect();
    oscSineGain.disconnect();
    oscTriGain.disconnect();
    gain.disconnect();
  };
}
