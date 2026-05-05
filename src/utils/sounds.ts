let ctx: AudioContext | null = null

export function getAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
  }
  return ctx
}

export async function resumeAudioContext(): Promise<void> {
  const c = getAudioContext()
  if (c.state === 'suspended') {
    await c.resume()
  }
}

function beepTone(
  frequency: number,
  durationMs: number,
  volume: number,
  startTime: number,
): void {
  const c = getAudioContext()
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'sine'
  osc.frequency.value = frequency
  gain.gain.value = volume
  osc.connect(gain)
  gain.connect(c.destination)
  osc.start(startTime)
  osc.stop(startTime + durationMs / 1000)
}

export type BeepPattern = 'single' | 'double' | 'triple'

export function playBeepPattern(
  pattern: BeepPattern,
  volume: number,
): Promise<void> {
  const c = getAudioContext()
  const now = c.currentTime
  const vol = Math.max(0, Math.min(1, volume)) * 0.35
  const tone = 880
  const len = 0.09
  const gap = 0.12

  const times: number[] = []
  if (pattern === 'single') {
    times.push(0)
  } else if (pattern === 'double') {
    times.push(0, gap + len)
  } else {
    times.push(0, gap + len, (gap + len) * 2)
  }

  times.forEach((t) => {
    beepTone(tone, len * 1000, vol, now + t)
  })

  const totalMs =
    (times[times.length - 1] + len) * 1000 + (pattern === 'triple' ? 80 : 40)
  return new Promise((r) => setTimeout(r, totalMs))
}
