export type TimerMode = 'random' | 'fixed'

export interface AppSettings {
  mode: TimerMode
  randomMin: number
  randomMax: number
  transitionSec: number
  fixedHold: number
  fixedMove: number
  prepSeconds: number
  /**
   * How many minutes of actual hold/move drilling you want (prep + mat breaks
   * do not count toward this).
   */
  sessionDurationMin: number
  /** Short mat reset between work blocks; length is random between min and max seconds */
  breakMinSec: number
  breakMaxSec: number
  /**
   * Max continuous hold+move before a mat break (seconds). Increase as you get
   * more experienced (e.g. beyond 1 minute straight).
   */
  maxContinuousWorkSec: number
  showDrills: boolean
  flashOnTransition: boolean
  wakeLock: boolean
  voiceEnabled: boolean
  beepEnabled: boolean
  prepVoiceEnabled: boolean
  voiceVolume: number
  beepVolume: number
}

export const DEFAULT_SETTINGS: AppSettings = {
  mode: 'random',
  randomMin: 4,
  randomMax: 7,
  transitionSec: 1.5,
  fixedHold: 5,
  fixedMove: 2,
  prepSeconds: 5,
  sessionDurationMin: 5,
  breakMinSec: 8,
  breakMaxSec: 12,
  maxContinuousWorkSec: 60,
  showDrills: true,
  flashOnTransition: true,
  wakeLock: true,
  voiceEnabled: true,
  beepEnabled: true,
  prepVoiceEnabled: true,
  voiceVolume: 0.7,
  beepVolume: 0.5,
}

export type RunStatus = 'idle' | 'running' | 'paused' | 'complete'

export type WorkPhase = 'prep' | 'hold' | 'move' | 'break'

export interface TimerSnapshot {
  status: RunStatus
  workPhase: WorkPhase | null
  /** Time left in the current hold / move / prep phase */
  remainingMs: number
  phaseDurationMs: number
  /** Drilling time left (hold/move only; prep & mat breaks excluded) */
  sessionRemainingMs: number
  /** Drilling time budget for this session (from settings) */
  sessionTargetMs: number
  /** Completed hold+move cycles this session (each full round) */
  roundsThisSession: number
  currentHoldSec: number
  /** Full drill line for this hold+move cycle (matches voice) */
  techniqueLabel: string | null
}

/** About seven minutes of drilling: quality window before fatigue stacks */
export const DRILL_SWEET_SPOT_MS = 7 * 60 * 1000
/** About ten minutes in: dial back before the reps turn sloppy */
export const DRILL_DIMINISHING_MS = 10 * 60 * 1000

export type CueEvent =
  | { type: 'prepStart' }
  | { type: 'firstHold'; techniqueShort: string }
  | { type: 'nextHold'; techniqueShort: string }
  | { type: 'moveBegin'; techniqueShort: string }
  | { type: 'matBreak' }
  | { type: 'workoutDone' }
