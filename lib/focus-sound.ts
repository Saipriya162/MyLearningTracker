interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext
}

/**
 * Plays a gentle two-note sine chime using the browser Web Audio API.
 * Safe no-op if audio playback is unavailable or blocked.
 */
export function playCompletionChime(): void {
  if (typeof window === "undefined") return

  try {
    const win: WindowWithWebkitAudio = window
    const AudioCtx = window.AudioContext ?? win.webkitAudioContext

    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const now = ctx.currentTime

    const notes = [
      { freq: 523.25, startOffset: 0, duration: 0.45 }, // C5
      { freq: 659.25, startOffset: 0.18, duration: 0.65 }, // E5
    ]

    for (const note of notes) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = "sine"
      osc.frequency.setValueAtTime(note.freq, now + note.startOffset)

      gain.gain.setValueAtTime(0.0001, now + note.startOffset)
      gain.gain.exponentialRampToValueAtTime(0.09, now + note.startOffset + 0.04)
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.startOffset + note.duration
      )

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now + note.startOffset)
      osc.stop(now + note.startOffset + note.duration)
    }

    window.setTimeout(() => {
      void ctx.close()
    }, 1200)
  } catch {
    // Ignore autoplay or Web Audio restrictions gracefully.
  }
}
