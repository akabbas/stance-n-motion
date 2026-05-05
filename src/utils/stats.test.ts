import { describe, it, expect, beforeEach, vi } from 'vitest'
import { loadStats, saveStats } from './stats'

const STORAGE_KEY = 'stance-n-motion-stats'

function mockLocalStorage() {
  const store = new Map<string, string>()
  const ls = {
    getItem: vi.fn((k: string) => (store.has(k) ? store.get(k)! : null)),
    setItem: vi.fn((k: string, v: string) => {
      store.set(k, v)
    }),
    removeItem: vi.fn((k: string) => {
      store.delete(k)
    }),
    clear: vi.fn(() => {
      store.clear()
    }),
    key: vi.fn(() => null),
    get length() {
      return store.size
    },
  }
  vi.stubGlobal('localStorage', ls)
  return ls
}

describe('stats storage', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
    mockLocalStorage()
  })

  it('returns defaults when empty', () => {
    expect(loadStats()).toEqual({ totalRoundsCompleted: 0 })
  })

  it('roundtrips valid stats', () => {
    saveStats({ totalRoundsCompleted: 12 })
    expect(loadStats()).toEqual({ totalRoundsCompleted: 12 })
  })

  it('clamps invalid totals on load', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ totalRoundsCompleted: -3 }),
    )
    expect(loadStats()).toEqual({ totalRoundsCompleted: 0 })
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ totalRoundsCompleted: 7.9 }))
    expect(loadStats()).toEqual({ totalRoundsCompleted: 7 })
  })

  it('handles corrupt JSON gracefully', () => {
    localStorage.setItem(STORAGE_KEY, '{')
    expect(loadStats()).toEqual({ totalRoundsCompleted: 0 })
  })

  it('ignores failed saves without throwing', () => {
    const ls = mockLocalStorage()
    ls.setItem.mockImplementation(() => {
      throw new Error('quota')
    })
    expect(() => saveStats({ totalRoundsCompleted: 1 })).not.toThrow()
  })
})
