/**
 * Stance & motion cues for wrestling-influenced BJJ drilling.
 *
 * Weights reflect how often these show up in typical stance / handfight /
 * defense curricula (not competition statistics): sprawl is the default answer
 * to leg attacks; shots and snapdowns are repeated constantly in chains;
 * downblocks are common defensive patterns; knee sprawls are a taught
 * variation; Pepsi (both hands down, full spin) is less universal in
 * published syllabi so it appears less often but stays in the pool.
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

/** ~10%: chain two movements — hold phase = first, move phase = second */
const COMBO_CHANCE = 0.1

export const WEIGHTED_DRILLS: readonly WeightedDrill[] = [
  {
    id: 'sprawl',
    shortName: 'Sprawl',
    label: 'Sprawl — hips back, chest down, classic sprawl',
    weight: 26,
  },
  {
    id: 'shot',
    shortName: 'Shot',
    label: 'Shot — level change, penetrate (shadow finish)',
    weight: 22,
  },
  {
    id: 'snapdown',
    shortName: 'Snapdown',
    label: 'Snapdown — break posture, chin to chest',
    weight: 18,
  },
  {
    id: 'downblock',
    shortName: 'Downblock',
    label: 'Downblock — parry / block the shot entry',
    weight: 15,
  },
  {
    id: 'knee_sprawl',
    shortName: 'Knee sprawl',
    label: 'Knee sprawl — knees heavy, hips through',
    weight: 12,
  },
  {
    id: 'pepsi',
    shortName: 'Pepsi',
    label:
      'Pepsi — both hands to the mat under you (not one foot like a downhook); spin 180° with your head',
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
  const displayLabel = `Combo — ${hold.shortName} (hold), then ${move.shortName} (move)`
  return { kind: 'combo', hold, move, displayLabel }
}
