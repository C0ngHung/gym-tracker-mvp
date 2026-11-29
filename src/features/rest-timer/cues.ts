type WindowWithWebkitAudio = Window & { webkitAudioContext?: typeof AudioContext }

let audioContext: AudioContext | null = null

/**
 * Browsers only allow audio after a user gesture. Call this from a tap handler (completing a set)
 * so the end-of-rest beep can play later without a prompt.
 */
export function unlockAudio(): void {
  try {
    const AudioContextCtor = window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext
    if (!AudioContextCtor) return
    audioContext ??= new AudioContextCtor()
    if (audioContext.state === 'suspended') void audioContext.resume()
  } catch {
    // Audio is a nicety; the visual cue still works.
  }
}

function beep(startOffsetSec: number, durationSec: number): void {
  if (!audioContext) return
  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.value = 880
  const start = audioContext.currentTime + startOffsetSec
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.25, start + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec)
  oscillator.connect(gain).connect(audioContext.destination)
  oscillator.start(start)
  oscillator.stop(start + durationSec + 0.02)
}

/** End-of-rest cue: vibration (Android) + two short beeps. The visual flash is handled by the bar. */
export function playRestEndCue(): void {
  try {
    navigator.vibrate?.([200, 100, 200])
  } catch {
    // Vibration unsupported (iOS Safari).
  }
  try {
    beep(0, 0.16)
    beep(0.24, 0.16)
  } catch {
    // Ignore audio failures.
  }
}
