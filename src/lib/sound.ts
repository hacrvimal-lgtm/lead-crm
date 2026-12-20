/**
 * Synthesizes a clean two-tone notification chime using the Web Audio API.
 * Requires zero external MP3 assets so it never fails with 404 or missing files.
 */
export function playLeadNotificationChime(): void {
  if (typeof window === 'undefined') return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startTime: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    playTone(880, now, 0.16);
    playTone(1174.66, now + 0.12, 0.28);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Ignore autoplay blocks gracefully
  }
}

export function triggerBrowserLeadNotification(
  leadName: string,
  leadTag: string,
  budgetTier: string
): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(`New ${leadTag} Lead — ${leadName}`, {
      body: `Budget: ${budgetTier}`,
      tag: `ev-lead-${Date.now()}`,
    });
  }
}
