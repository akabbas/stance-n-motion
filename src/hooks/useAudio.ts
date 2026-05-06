import { useCallback, useRef } from 'react'
import { playBeepPattern, resumeAudioContext, type BeepPattern } from '../utils/sounds'
import {
  speak,
  VOICE_RATE_CALM,
  VOICE_RATE_DEFAULT,
} from '../utils/voiceCommands'
import type { AppSettings, CueEvent } from '../types'

type QueueTask = () => Promise<void>

function pickSessionEndLine(): string {
  const lines = [
    'That is the round.',
    'Solid work.',
    'Stay clean on the next one.',
    'Time.',
  ]
  return lines[Math.floor(Math.random() * lines.length)]!
}

export function useAudio(settings: AppSettings) {
  const settingsRef = useRef(settings)
  settingsRef.current = settings
  const processingRef = useRef(false)
  const queueRef = useRef<QueueTask[]>([])

  /** First technique name after Start (with or without prep) uses calm rate */
  const calmFirstTechniquePendingRef = useRef(true)

  const runNext = useCallback(async () => {
    if (processingRef.current) return
    const next = queueRef.current.shift()
    if (!next) return
    processingRef.current = true
    try {
      await next()
    } finally {
      processingRef.current = false
      void runNext()
    }
  }, [])

  const enqueue = useCallback(
    (task: QueueTask) => {
      queueRef.current.push(task)
      void runNext()
    },
    [runNext],
  )

  const playBeep = useCallback(
    (pattern: BeepPattern) => {
      const s = settingsRef.current
      if (!s.beepEnabled) return Promise.resolve()
      return playBeepPattern(pattern, s.beepVolume)
    },
    [],
  )

  const say = useCallback(
    (text: string, allowVoice: boolean, rate?: number) => {
      const s = settingsRef.current
      return speak(text, s.voiceVolume, s.voiceEnabled && allowVoice, {
        rate: rate ?? VOICE_RATE_DEFAULT,
      })
    },
    [],
  )

  const handleCue = useCallback(
    (e: CueEvent) => {
      enqueue(async () => {
        await resumeAudioContext()
        const s = settingsRef.current

        switch (e.type) {
          case 'prepStart': {
            calmFirstTechniquePendingRef.current = true
            if (s.prepVoiceEnabled) {
              await say('Get set', true, VOICE_RATE_CALM)
            }
            break
          }
          case 'firstHold': {
            await playBeep('single')
            const rate = calmFirstTechniquePendingRef.current
              ? VOICE_RATE_CALM
              : VOICE_RATE_DEFAULT
            calmFirstTechniquePendingRef.current = false
            await say(e.techniqueShort, true, rate)
            break
          }
          case 'nextHold': {
            await playBeep('double')
            await say(e.techniqueShort, true, VOICE_RATE_DEFAULT)
            break
          }
          case 'moveBegin': {
            await say(e.techniqueShort, true, VOICE_RATE_DEFAULT)
            break
          }
          case 'matBreak': {
            await playBeep('single')
            await say('Break', true, VOICE_RATE_CALM)
            break
          }
          case 'workoutDone': {
            calmFirstTechniquePendingRef.current = true
            await playBeep('triple')
            await say('Done', true, VOICE_RATE_DEFAULT)
            await say(pickSessionEndLine(), true, VOICE_RATE_DEFAULT)
            break
          }
          default:
            break
        }
      })
    },
    [enqueue, playBeep, say],
  )

  const testSound = useCallback(() => {
    enqueue(async () => {
      await resumeAudioContext()
      await playBeep('single')
      await say('Test', settingsRef.current.voiceEnabled, VOICE_RATE_DEFAULT)
    })
  }, [enqueue, playBeep, say])

  return { handleCue, testSound, resumeAudioContext }
}
