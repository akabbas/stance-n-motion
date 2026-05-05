import { DEFAULT_SETTINGS, type AppSettings } from '../types'

const KEY = 'stance-n-motion-settings'

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT_SETTINGS }
    const parsed = JSON.parse(raw) as Record<string, unknown>

    if ('rounds' in parsed && !('sessionDurationMin' in parsed)) {
      const r = Number(parsed.rounds)
      if (!Number.isNaN(r)) {
        parsed.sessionDurationMin = Math.min(60, Math.max(3, r * 1.2))
      }
    }
    delete parsed.rounds

    return { ...DEFAULT_SETTINGS, ...parsed } as AppSettings
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    /* ignore */
  }
}
