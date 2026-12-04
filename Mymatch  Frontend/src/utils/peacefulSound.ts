/**
 * Synthesizes a soft, peaceful harmonic chime using the Web Audio API.
 * Runs purely client-side with zero external audio assets (strict CSP compliant).
 */
export function playPeacefulChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Warm Cmaj9 frequencies: C4, E4, G4, B4, D5
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      const start = now + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.045, start + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 2.7);
    });
  } catch {
    // Ignore if audio context is blocked by browser policy
  }
}
