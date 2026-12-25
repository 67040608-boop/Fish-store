let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
  endFreq?: number,
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 0.06, 'sine', 0.04, 0, 620);
}

export function playBubbleSound(enabled: boolean) {
  if (!enabled) return;
  playTone(300, 0.09, 'sine', 0.06, 0, 680);
  playTone(420, 0.1, 'sine', 0.05, 0.08, 900);
  playTone(380, 0.11, 'sine', 0.05, 0.16, 1020);
}

export function playAcceptOrderSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.12, 'triangle', 0.07, 0);
  playTone(659.25, 0.16, 'triangle', 0.07, 0.08);
}

export function playSuccessSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0.08, 0);
  playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
  playTone(783.99, 0.18, 'triangle', 0.09, 0.18);
  playTone(1046.5, 0.3, 'sine', 0.07, 0.28);
}

export function playWarningSound(enabled: boolean) {
  if (!enabled) return;
  playTone(392, 0.16, 'triangle', 0.07, 0, 320);
  playTone(311, 0.22, 'triangle', 0.06, 0.14, 240);
}

export function playLeakSound(enabled: boolean) {
  if (!enabled) return;
  playTone(260, 0.18, 'sawtooth', 0.05, 0, 140);
  playTone(185, 0.28, 'triangle', 0.06, 0.15, 95);
}

export function playRestockSound(enabled: boolean) {
  if (!enabled) return;
  playTone(440, 0.09, 'sine', 0.06, 0, 560);
  playTone(600, 0.12, 'sine', 0.06, 0.07, 740);
}
