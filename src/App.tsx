import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useEventListener } from 'usehooks-ts'
import { ControlPanel } from './components/ControlPanel'
import { SettingsPanel } from './components/SettingsPanel'
import { StancePrinciples } from './components/StancePrinciples'
import { TimerDisplay } from './components/TimerDisplay'
import { pickDrillSelection } from './data/drillSuggestions'
import { useAudio } from './hooks/useAudio'
import { useTimer } from './hooks/useTimer'
import { useWakeLock } from './hooks/useWakeLock'
import { ensureVoicesLoaded } from './utils/voiceCommands'
import { loadSettings, saveSettings } from './utils/storage'
import { loadStats, saveStats } from './utils/stats'
import { DEFAULT_SETTINGS, type AppSettings } from './types'

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())
  const [stats, setStats] = useState(() => loadStats())

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  useEffect(() => {
    ensureVoicesLoaded()
  }, [])

  const patchSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS })
  }, [])

  const pickDrills = useCallback(() => pickDrillSelection(), [])

  const onRoundComplete = useCallback(() => {
    setStats((prev) => {
      const next = {
        ...prev,
        totalRoundsCompleted: prev.totalRoundsCompleted + 1,
      }
      saveStats(next)
      return next
    })
  }, [])

  const { handleCue, testSound, resumeAudioContext } = useAudio(settings)
  const { snapshot, start, pause, resume, reset, skipPhase } = useTimer(
    settings,
    handleCue,
    pickDrills,
    onRoundComplete,
  )

  useWakeLock(snapshot.status === 'running', settings)

  const [flash, setFlash] = useState(false)
  const prevPhase = useRef(snapshot.workPhase)
  useEffect(() => {
    if (
      settings.flashOnTransition &&
      snapshot.workPhase !== prevPhase.current &&
      snapshot.status === 'running'
    ) {
      const t = window.setTimeout(() => setFlash(false), 450)
      queueMicrotask(() => setFlash(true))
      prevPhase.current = snapshot.workPhase
      return () => clearTimeout(t)
    }
    prevPhase.current = snapshot.workPhase
  }, [snapshot.workPhase, snapshot.status, settings.flashOnTransition])

  const timerSnapshot = useMemo(
    () => ({
      ...snapshot,
      sessionTargetMs: settings.sessionDurationMin * 60 * 1000,
    }),
    [snapshot, settings.sessionDurationMin],
  )

  const drillText = useMemo(() => {
    if (!settings.showDrills) return '\u00a0'
    if (snapshot.status !== 'running' || !snapshot.workPhase) {
      return '—'
    }
    if (snapshot.workPhase === 'prep') {
      return 'Get set — after the beep you’ll hear the technique name'
    }
    if (snapshot.techniqueLabel) {
      return snapshot.techniqueLabel
    }
    return '—'
  }, [settings.showDrills, snapshot.status, snapshot.workPhase, snapshot.techniqueLabel])

  const onStart = useCallback(async () => {
    await resumeAudioContext()
    start()
  }, [resumeAudioContext, start])

  const onPauseResume = useCallback(() => {
    if (snapshot.status === 'running') pause()
    else if (snapshot.status === 'paused') resume()
  }, [pause, resume, snapshot.status])

  useEventListener('keydown', (e) => {
    const t = e.target as HTMLElement
    if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) {
      return
    }
    if (e.code === 'Space') {
      e.preventDefault()
      if (snapshot.status === 'idle' || snapshot.status === 'complete') {
        void onStart()
      } else {
        onPauseResume()
      }
    }
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault()
      reset()
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      skipPhase()
    }
  })

  return (
    <div className="bg-carbon min-h-dvh px-3 pb-16 pt-6 md:px-8 md:pt-10">
      <header className="mx-auto mb-8 max-w-3xl border-b border-red-800/40 pb-6 text-center">
        <p className="font-ui text-xs font-semibold uppercase tracking-[0.35em] text-red-500/90">
          BJJ · stance &amp; motion
        </p>
        <h1 className="font-display text-4xl tracking-wide text-white drop-shadow-[0_0_24px_rgba(204,0,0,0.35)] md:text-5xl">
          STANCE &amp; MOTION DRILLER
        </h1>
      </header>

      <StancePrinciples />

      <main className="mx-auto flex max-w-3xl flex-col items-center">
        <TimerDisplay
          snapshot={timerSnapshot}
          drillText={drillText}
          flash={flash}
          lifetimeRounds={stats.totalRoundsCompleted}
        />

        <ControlPanel
          status={snapshot.status}
          onStart={() => void onStart()}
          onPause={pause}
          onResume={resume}
          onReset={reset}
          onSkip={skipPhase}
        />

        <SettingsPanel
          settings={settings}
          onChange={patchSettings}
          onTestAudio={testSound}
          onResetToDefaults={resetSettings}
        />
      </main>

      <footer className="mx-auto mt-12 max-w-3xl pb-8 text-center">
        <a
          href={`${import.meta.env.BASE_URL}privacy.html`}
          className="font-ui text-xs text-white/45 underline-offset-4 hover:text-white/70 hover:underline"
        >
          Privacy
        </a>
      </footer>
    </div>
  )
}
