const KEY = 'stance-n-motion-stats'

export interface DrillStats {
  /** Lifetime count of completed hold+move rounds (all sessions) */
  totalRoundsCompleted: number
}

export function loadStats(): DrillStats {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { totalRoundsCompleted: 0 }
    const p = JSON.parse(raw) as Record<string, unknown>
    const n = p.totalRoundsCompleted
    return {
      totalRoundsCompleted:
        typeof n === 'number' && Number.isFinite(n) && n >= 0
          ? Math.floor(n)
          : 0,
    }
  } catch {
    return { totalRoundsCompleted: 0 }
  }
}

export function saveStats(stats: DrillStats): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats))
  } catch {
    /* ignore */
  }
}
