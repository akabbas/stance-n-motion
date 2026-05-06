/**
 * Stance and motion cues for wrestling-influenced BJJ drilling.
 * Weights follow typical stance and handfight class time, not medal counts.
 */
export type WeightedDrill = {
  id: string
  /** Spoken by TTS when you’re away from the screen */
  shortName: string
  /** On-screen line under the timer */
  label: string
  /** Relative frequency (sum need not be 100; we normalize) */
  weight: number
}

export type DrillMeta = { shortName: string; label: string }

/** One technique for the whole cycle, or two (hold → move) in a rare combo */
export type DrillSelection =
  | { kind: 'single'; shortName: string; label: string }
  | {
      kind: 'combo'
      hold: DrillMeta
      move: DrillMeta
      /** Shown under the timer */
      displayLabel: string
    }

/** ~10%: chain two movements: hold phase is first technique, move phase is second */
const COMBO_CHANCE = 0.1

export const WEIGHTED_DRILLS: readonly WeightedDrill[] = [
  {
    id: 'sprawl',
    shortName: 'Sprawl',
    label: 'Sprawl: hips back, chest down, hit the classic shape',
    weight: 26,
  },
  {
    id: 'shot',
    shortName: 'Shot',
    label: 'Shot: level change, penetrate, shadow finish',
    weight: 22,
  },
  {
    id: 'snapdown',
    shortName: 'Snapdown',
    label: 'Snapdown: break posture, chin toward chest',
    weight: 18,
  },
  {
    id: 'downblock',
    shortName: 'Downblock',
    label: 'Downblock: parry or block the shot entry',
    weight: 15,
  },
  {
    id: 'knee_sprawl',
    shortName: 'Knee sprawl',
    label: 'Knee sprawl: heavy knees, hips through',
    weight: 12,
  },
  {
    id: 'pepsi',
    shortName: 'Pepsi',
    label:
      'Pepsi: both hands post on the mat under you (not a one-foot downhook); spin 180° leading with your head',
    weight: 7,
  },
] as const

const totalWeight = WEIGHTED_DRILLS.reduce((s, d) => s + d.weight, 0)

/** Uniform random pick weighted by `weight`. */
export function pickWeightedDrillMeta(): DrillMeta {
  let r = Math.random() * totalWeight
  for (const d of WEIGHTED_DRILLS) {
    r -= d.weight
    if (r <= 0) return { shortName: d.shortName, label: d.label }
  }
  const last = WEIGHTED_DRILLS[WEIGHTED_DRILLS.length - 1]!
  return { shortName: last.shortName, label: last.label }
}

export function pickDrillSelection(): DrillSelection {
  if (Math.random() >= COMBO_CHANCE) {
    const m = pickWeightedDrillMeta()
    return { kind: 'single', shortName: m.shortName, label: m.label }
  }
  const hold = pickWeightedDrillMeta()
  let move = pickWeightedDrillMeta()
  for (let i = 0; i < 14 && move.shortName === hold.shortName; i++) {
    move = pickWeightedDrillMeta()
  }
  const displayLabel = `Combo: ${hold.shortName} on the hold, ${move.shortName} on the move`
  return { kind: 'combo', hold, move, displayLabel }
}
