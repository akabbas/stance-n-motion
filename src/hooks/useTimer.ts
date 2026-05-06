import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type { DrillSelection } from '../data/drillSuggestions'
import type {
  AppSettings,
  CueEvent,
  RunStatus,
  TimerSnapshot,
  WorkPhase,
} from '../types'

function clampSettings(s: AppSettings): AppSettings {
  const breakMin = Math.max(5, Math.min(30, s.breakMinSec))
  const breakMax = Math.max(breakMin, Math.min(45, s.breakMaxSec))
  return {
    ...s,
    randomMin: Math.max(2, Math.min(10, s.randomMin)),
    randomMax: Math.max(3, Math.min(15, s.randomMax)),
    transitionSec: Math.max(1, Math.min(3, s.transitionSec)),
    fixedHold: Math.max(2, Math.min(10, s.fixedHold)),
    fixedMove: Math.max(1, Math.min(3, s.fixedMove)),
    prepSeconds: Math.max(0, Math.min(30, s.prepSeconds)),
    sessionDurationMin: Math.max(1, Math.min(60, s.sessionDurationMin)),
    breakMinSec: breakMin,
    breakMaxSec: breakMax,
    maxContinuousWorkSec: Math.max(30, Math.min(600, s.maxContinuousWorkSec)),
  }
}

function randomHoldSec(min: number, max: number): number {
  const lo = Math.ceil(Math.min(min, max))
  const hi = Math.floor(Math.max(min, max))
  if (hi < lo) return lo
  return Math.floor(Math.random() * (hi - lo + 1)) + lo
}

function holdDurationSec(settings: AppSettings): number {
  if (settings.mode === 'random') {
    return randomHoldSec(settings.randomMin, settings.randomMax)
  }
  return settings.fixedHold
}

function moveDurationSec(settings: AppSettings): number {
  if (settings.mode === 'random') {
    return settings.transitionSec
  }
  return settings.fixedMove
}

function sessionTargetMs(s: AppSettings): number {
  return clampSettings(s).sessionDurationMin * 60 * 1000
}

function randomBreakMs(s: AppSettings): number {
  const c = clampSettings(s)
  const lo = c.breakMinSec * 1000
  const hi = c.breakMaxSec * 1000
  return lo + Math.random() * (hi - lo)
}

const idleSnapshot = (s: AppSettings): TimerSnapshot => ({
  status: 'idle',
  workPhase: null,
  remainingMs: 0,
  phaseDurationMs: 0,
  sessionRemainingMs: 0,
  sessionTargetMs: sessionTargetMs(s),
  roundsThisSession: 0,
  currentHoldSec: 0,
  techniqueLabel: null,
})

export function useTimer(
  settings: AppSettings,
  onCue: (e: CueEvent) => void,
  pickDrillSelection: () => DrillSelection,
  onRoundComplete?: () => void,
) {
  const settingsRef = useRef(settings)
  const onCueRef = useRef(onCue)
  const onRoundCompleteRef = useRef(onRoundComplete)

  useLayoutEffect(() => {
    settingsRef.current = settings
  }, [settings])

  useLayoutEffect(() => {
    onCueRef.current = onCue
  }, [onCue])

  useLayoutEffect(() => {
    onRoundCompleteRef.current = onRoundComplete
  }, [onRoundComplete])

  const pickMetaRef = useRef(pickDrillSelection)
  useLayoutEffect(() => {
    pickMetaRef.current = pickDrillSelection
  }, [pickDrillSelection])

  const [snapshot, setSnapshot] = useState<TimerSnapshot>(() =>
    idleSnapshot(settings),
  )

  const rafRef = useRef<number>(0)
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stateRef = useRef({
    status: 'idle' as RunStatus,
    workPhase: null as WorkPhase | null,
    phaseEndTime: null as number | null,
    phaseDurationMs: 0,
    currentHoldSec: 0,
    pausedRemainingMs: 0,
    techniqueLabel: null as string | null,
    holdShort: null as string | null,
    moveShort: null as string | null,
    pausedSessionRemainingMs: 0,
    drillRemainingMs: 0,
    segmentWorkMs: 0,
    lastCompletedHoldMs: 0,
    lastFrameForDrill: null as number | null,
    sessionExpired: false,
    roundsThisSession: 0,
  })

  const clearRaf = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [])

  const pushSnapshot = useCallback(() => {
    const st = stateRef.current
    const s = settingsRef.current
    const end = st.phaseEndTime
    const now = performance.now()
    const targetMs = sessionTargetMs(s)

    const rem =
      st.status === 'running' && end !== null
        ? Math.max(0, end - now)
        : st.status === 'paused'
          ? st.pausedRemainingMs
          : st.status === 'complete'
            ? 0
            : 0

    let sessionRem = st.drillRemainingMs
    if (st.status === 'paused') {
      sessionRem = st.pausedSessionRemainingMs
    } else if (st.status === 'complete' || st.status === 'idle') {
      sessionRem = 0
    }

    setSnapshot({
      status: st.status,
      workPhase: st.workPhase,
      remainingMs: rem,
      phaseDurationMs: st.phaseDurationMs,
      sessionRemainingMs: sessionRem,
      sessionTargetMs: targetMs,
      currentHoldSec: st.currentHoldSec,
      roundsThisSession: st.roundsThisSession,
      techniqueLabel: st.techniqueLabel,
    })
  }, [])

  const finishWorkout = useCallback(() => {
    clearRaf()
    const st = stateRef.current
    st.status = 'complete'
    st.workPhase = null
    st.phaseEndTime = null
    st.phaseDurationMs = 0
    st.techniqueLabel = null
    st.holdShort = null
    st.moveShort = null
    st.pausedSessionRemainingMs = 0
    st.drillRemainingMs = 0
    st.segmentWorkMs = 0
    st.lastCompletedHoldMs = 0
    st.lastFrameForDrill = null
    st.sessionExpired = false
    onCueRef.current({ type: 'workoutDone' })
    pushSnapshot()
    if (completeTimerRef.current) clearTimeout(completeTimerRef.current)
    completeTimerRef.current = setTimeout(() => {
      stateRef.current.status = 'idle'
      stateRef.current.roundsThisSession = 0
      pushSnapshot()
    }, 2500)
  }, [clearRaf, pushSnapshot])

  const beginHold = useCallback(
    (cue: 'firstHold' | 'nextHold') => {
      const st = stateRef.current
      if (st.sessionExpired) {
        finishWorkout()
        return
      }

      const s = clampSettings(settingsRef.current)
      const holdSec = holdDurationSec(s)
      const ms = holdSec * 1000
      const sel = pickMetaRef.current()
      if (sel.kind === 'single') {
        st.holdShort = sel.shortName
        st.moveShort = sel.shortName
        st.techniqueLabel = sel.label
      } else {
        st.holdShort = sel.hold.shortName
        st.moveShort = sel.move.shortName
        st.techniqueLabel = sel.displayLabel
      }
      st.currentHoldSec = holdSec
      st.workPhase = 'hold'
      st.phaseDurationMs = ms
      st.phaseEndTime = performance.now() + ms
      st.status = 'running'
      st.lastFrameForDrill = null
      onCueRef.current({ type: cue, techniqueShort: st.holdShort ?? 'Sprawl' })
      pushSnapshot()
    },
    [finishWorkout, pushSnapshot],
  )

  const beginMove = useCallback(() => {
    const s = clampSettings(settingsRef.current)
    const moveSec = moveDurationSec(s)
    const ms = moveSec * 1000
    const st = stateRef.current
    st.workPhase = 'move'
    st.phaseDurationMs = ms
    st.phaseEndTime = performance.now() + ms
    const short = st.moveShort ?? 'Sprawl'
    onCueRef.current({ type: 'moveBegin', techniqueShort: short })
    pushSnapshot()
  }, [pushSnapshot])

  const beginBreak = useCallback(() => {
    const st = stateRef.current
    const s = clampSettings(settingsRef.current)
    const ms = randomBreakMs(s)
    st.workPhase = 'break'
    st.phaseDurationMs = ms
    st.phaseEndTime = performance.now() + ms
    st.techniqueLabel =
      'Mat reset. Walk it back and breathe. Next block picks up after the break.'
    st.lastFrameForDrill = null
    onCueRef.current({ type: 'matBreak' })
    pushSnapshot()
  }, [pushSnapshot])

  const afterMoveEnds = useCallback(() => {
    const st = stateRef.current
    const s = clampSettings(settingsRef.current)
    const moveMs = st.phaseDurationMs
    const cycleMs = st.lastCompletedHoldMs + moveMs

    st.roundsThisSession += 1
    onRoundCompleteRef.current?.()

    st.segmentWorkMs += cycleMs

    if (st.sessionExpired) {
      finishWorkout()
      return
    }

    const cap = s.maxContinuousWorkSec * 1000
    if (st.segmentWorkMs >= cap) {
      st.segmentWorkMs = 0
      beginBreak()
    } else {
      beginHold('nextHold')
    }
  }, [beginBreak, beginHold, finishWorkout])

  const rafLoopRef = useRef<() => void>(() => {})

  useLayoutEffect(() => {
    rafLoopRef.current = () => {
      const st = stateRef.current
      if (st.status !== 'running' || st.phaseEndTime === null) return

      const now = performance.now()

      if (st.workPhase === 'hold' || st.workPhase === 'move') {
        const last = st.lastFrameForDrill ?? now
        const dt = Math.min(now - last, 250)
        st.lastFrameForDrill = now
        st.drillRemainingMs = Math.max(0, st.drillRemainingMs - dt)
        if (st.drillRemainingMs <= 0) {
          st.sessionExpired = true
        }
      } else {
        st.lastFrameForDrill = null
      }

      const rem = st.phaseEndTime - now
      pushSnapshot()

      if (rem <= 0) {
        const phase = st.workPhase
        if (phase === 'prep') {
          beginHold('firstHold')
          rafRef.current = requestAnimationFrame(rafLoopRef.current)
          return
        }
        if (phase === 'hold') {
          st.lastCompletedHoldMs = st.phaseDurationMs
          beginMove()
          rafRef.current = requestAnimationFrame(rafLoopRef.current)
          return
        }
        if (phase === 'move') {
          afterMoveEnds()
          if (stateRef.current.status === 'running') {
            rafRef.current = requestAnimationFrame(rafLoopRef.current)
          }
          return
        }
        if (phase === 'break') {
          if (st.sessionExpired) {
            finishWorkout()
            return
          }
          beginHold('nextHold')
          rafRef.current = requestAnimationFrame(rafLoopRef.current)
          return
        }
      }

      rafRef.current = requestAnimationFrame(rafLoopRef.current)
    }
  }, [afterMoveEnds, beginHold, beginMove, finishWorkout, pushSnapshot])

  const startLoop = useCallback(() => {
    clearRaf()
    rafRef.current = requestAnimationFrame(rafLoopRef.current)
  }, [clearRaf])

  const start = useCallback(() => {
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current)
      completeTimerRef.current = null
    }
    const s = clampSettings(settingsRef.current)
    const budget = sessionTargetMs(s)
    const st = stateRef.current
    st.currentHoldSec = 0
    st.drillRemainingMs = budget
    st.segmentWorkMs = 0
    st.lastCompletedHoldMs = 0
    st.lastFrameForDrill = null
    st.sessionExpired = false
    st.pausedSessionRemainingMs = 0
    st.roundsThisSession = 0

    if (s.prepSeconds > 0) {
      const ms = s.prepSeconds * 1000
      st.status = 'running'
      st.workPhase = 'prep'
      st.phaseDurationMs = ms
      st.phaseEndTime = performance.now() + ms
      onCueRef.current({ type: 'prepStart' })
      pushSnapshot()
      startLoop()
    } else {
      beginHold('firstHold')
      startLoop()
    }
  }, [beginHold, pushSnapshot, startLoop])

  const pause = useCallback(() => {
    const st = stateRef.current
    if (st.status !== 'running' || st.phaseEndTime === null) return
    clearRaf()
    const now = performance.now()
    st.pausedRemainingMs = Math.max(0, st.phaseEndTime - now)
    st.phaseEndTime = null
    st.pausedSessionRemainingMs = st.drillRemainingMs
    st.lastFrameForDrill = null
    st.status = 'paused'
    pushSnapshot()
  }, [clearRaf, pushSnapshot])

  const resume = useCallback(() => {
    const st = stateRef.current
    if (st.status !== 'paused') return
    const now = performance.now()
    st.status = 'running'
    st.phaseEndTime = now + st.pausedRemainingMs
    st.drillRemainingMs = st.pausedSessionRemainingMs
    st.pausedSessionRemainingMs = 0
    pushSnapshot()
    startLoop()
  }, [pushSnapshot, startLoop])

  const reset = useCallback(() => {
    clearRaf()
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current)
      completeTimerRef.current = null
    }
    stateRef.current = {
      status: 'idle',
      workPhase: null,
      phaseEndTime: null,
      phaseDurationMs: 0,
      currentHoldSec: 0,
      pausedRemainingMs: 0,
      techniqueLabel: null,
      holdShort: null,
      moveShort: null,
      pausedSessionRemainingMs: 0,
      drillRemainingMs: 0,
      segmentWorkMs: 0,
      lastCompletedHoldMs: 0,
      lastFrameForDrill: null,
      sessionExpired: false,
      roundsThisSession: 0,
    }
    pushSnapshot()
  }, [clearRaf, pushSnapshot])

  const skipPhase = useCallback(() => {
    const st = stateRef.current
    if (st.status !== 'running' && st.status !== 'paused') return
    if (st.status === 'paused') {
      st.status = 'running'
    }
    clearRaf()

    const phase = st.workPhase
    if (phase === 'prep') {
      beginHold('firstHold')
      startLoop()
      return
    }
    if (phase === 'hold') {
      st.lastCompletedHoldMs = st.phaseDurationMs
      beginMove()
      startLoop()
      return
    }
    if (phase === 'move') {
      afterMoveEnds()
      if (stateRef.current.status === 'running') {
        startLoop()
      }
      return
    }
    if (phase === 'break') {
      if (st.sessionExpired) {
        finishWorkout()
        return
      }
      beginHold('nextHold')
      startLoop()
    }
  }, [afterMoveEnds, beginHold, beginMove, clearRaf, finishWorkout, startLoop])

  useEffect(() => {
    return () => {
      clearRaf()
      if (completeTimerRef.current) clearTimeout(completeTimerRef.current)
    }
  }, [clearRaf])

  return {
    snapshot,
    start,
    pause,
    resume,
    reset,
    skipPhase,
  }
}
