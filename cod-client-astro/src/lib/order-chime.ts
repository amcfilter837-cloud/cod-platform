/**
 * Pure Web Audio API cash-register chime for instant new-order alerts.
 * Requires zero external audio assets or network requests.
 */
export function playOrderChime(): void {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, duration: number, gainPeak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    // Crisp two-note cash register bell: C6 (1046.5Hz) -> E6 (1318.5Hz)
    playTone(1046.5, now, 0.22, 0.18);
    playTone(1318.5, now + 0.11, 0.42, 0.22);

    setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 800);
  } catch {
    // Ignore autoplay restrictions before user gesture
  }
}
