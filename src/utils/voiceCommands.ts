/** Slower, for prep + first cue after you press Start */
export const VOICE_RATE_CALM = 0.92
/** Default for drill cues after the opening */
export const VOICE_RATE_DEFAULT = 1.12

const DEFAULT_PITCH = 0.85

export function speak(
  text: string,
  volume: number,
  enabled: boolean,
  options?: { rate?: number },
): Promise<void> {
  if (!enabled || typeof window === 'undefined' || !window.speechSynthesis) {
    return Promise.resolve()
  }

  const rate = options?.rate ?? VOICE_RATE_DEFAULT

  return new Promise((resolve) => {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.volume = Math.max(0, Math.min(1, volume))
    u.rate = rate
    u.pitch = DEFAULT_PITCH
    const voices = window.speechSynthesis.getVoices()
    const preferred =
      voices.find((v) => v.lang.startsWith('en')) ?? voices[0]
    if (preferred) u.voice = preferred
    u.onend = () => resolve()
    u.onerror = () => resolve()
    window.speechSynthesis.speak(u)
  })
}

export function ensureVoicesLoaded(): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  window.speechSynthesis.getVoices()
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    window.speechSynthesis.getVoices()
  })
}
