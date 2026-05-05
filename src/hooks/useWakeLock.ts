import { useEffect, useRef } from 'react'
import type { AppSettings } from '../types'

export function useWakeLock(enabled: boolean, settings: AppSettings) {
  const lockRef = useRef<{ release: () => Promise<void> } | null>(null)

  useEffect(() => {
    const should = enabled && settings.wakeLock && 'wakeLock' in navigator

    async function release() {
      if (lockRef.current) {
        try {
          await lockRef.current.release()
        } catch {
          /* ignore */
        }
        lockRef.current = null
      }
    }

    async function acquire() {
      if (!should) return
      try {
        const wl = await navigator.wakeLock!.request('screen')
        lockRef.current = wl
        wl.addEventListener('release', () => {
          lockRef.current = null
        })
      } catch {
        /* denied or unsupported */
      }
    }

    if (should) {
      void acquire()
    } else {
      void release()
    }

    return () => {
      void release()
    }
  }, [enabled, settings.wakeLock])

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible' && enabled && settings.wakeLock) {
        void navigator.wakeLock?.request('screen').then((l) => {
          lockRef.current = l
        })
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [enabled, settings.wakeLock])
}
