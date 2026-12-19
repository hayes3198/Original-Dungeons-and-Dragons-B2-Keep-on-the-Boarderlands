// Lightweight Web Audio API sound cues for tabletop feedback (dice, sword clash, treasure, warning)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextCtor) {
      audioCtx = new AudioContextCtor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type GameSoundEffect = 'dice' | 'hit' | 'miss' | 'treasure' | 'warning' | 'victory' | 'step';

export function playGameSound(effect: GameSoundEffect, muted: boolean): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const playTone = (
      freq: number,
      duration: number,
      type: OscillatorType = 'triangle',
      gainPeak = 0.08,
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (effect) {
      case 'dice':
        playTone(420, 0.05, 'triangle', 0.05, 0);
        playTone(540, 0.05, 'triangle', 0.05, 0.05);
        playTone(660, 0.07, 'sine', 0.06, 0.1);
        break;
      case 'hit':
        playTone(180, 0.1, 'sawtooth', 0.07, 0);
        playTone(110, 0.12, 'triangle', 0.06, 0.04);
        break;
      case 'miss':
        playTone(280, 0.08, 'sine', 0.04, 0);
        playTone(210, 0.09, 'sine', 0.03, 0.05);
        break;
      case 'treasure':
        playTone(587.33, 0.12, 'sine', 0.07, 0);
        playTone(783.99, 0.12, 'sine', 0.07, 0.09);
        playTone(1046.5, 0.22, 'triangle', 0.08, 0.18);
        break;
      case 'warning':
        playTone(220, 0.14, 'sawtooth', 0.06, 0);
        playTone(185, 0.2, 'sawtooth', 0.06, 0.12);
        break;
      case 'victory':
        playTone(523.25, 0.12, 'triangle', 0.07, 0);
        playTone(659.25, 0.12, 'triangle', 0.07, 0.1);
        playTone(783.99, 0.14, 'triangle', 0.07, 0.2);
        playTone(1046.5, 0.3, 'triangle', 0.09, 0.32);
        break;
      case 'step':
        playTone(320, 0.06, 'sine', 0.03, 0);
        break;
    }
  } catch {
    // Ignore audio context restrictions
  }
}
