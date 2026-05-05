import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import type { RunStatus } from '../types'

export function ControlPanel({
  status,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkip,
}: {
  status: RunStatus
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
  onSkip: () => void
}) {
  const running = status === 'running'
  const idle = status === 'idle' || status === 'complete'

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:gap-4">
      {idle ? (
        <button
          type="button"
          onClick={onStart}
          aria-label="Start drill timer"
          className="flex min-h-12 min-w-[140px] items-center justify-center gap-2 rounded-xl border-2 border-emerald-600/60 bg-zinc-950 px-6 py-3 font-ui text-sm font-bold uppercase tracking-wider text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.25)] transition hover:shadow-[0_0_32px_rgba(16,185,129,0.45)] active:scale-[0.98] md:min-h-14 md:text-base"
        >
          <Play className="h-5 w-5" aria-hidden />
          Start
        </button>
      ) : (
        <button
          type="button"
          onClick={running ? onPause : onResume}
          aria-label={running ? 'Pause drill timer' : 'Resume drill timer'}
          className="flex min-h-12 min-w-[140px] items-center justify-center gap-2 rounded-xl border-2 border-amber-600/60 bg-zinc-950 px-6 py-3 font-ui text-sm font-bold uppercase tracking-wider text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.2)] transition hover:shadow-[0_0_28px_rgba(245,158,11,0.35)] active:scale-[0.98] md:min-h-14 md:text-base"
        >
          {running ? (
            <>
              <Pause className="h-5 w-5" aria-hidden />
              Pause
            </>
          ) : (
            <>
              <Play className="h-5 w-5" aria-hidden />
              Resume
            </>
          )}
        </button>
      )}

      <button
        type="button"
        onClick={onReset}
        aria-label="Reset drill timer"
        className="flex min-h-12 min-w-[120px] items-center justify-center gap-2 rounded-xl border border-zinc-600 bg-zinc-900/90 px-5 py-3 font-ui text-sm font-semibold uppercase tracking-wide text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-800 active:scale-[0.98] md:min-h-14"
      >
        <RotateCcw className="h-4 w-4" aria-hidden />
        Reset
      </button>

      <button
        type="button"
        onClick={onSkip}
        disabled={idle}
        aria-label="Skip to next phase"
        className="flex min-h-12 min-w-[120px] items-center justify-center gap-2 rounded-xl border border-red-900/50 bg-zinc-950 px-5 py-3 font-ui text-sm font-semibold uppercase tracking-wide text-red-300/90 transition enabled:hover:border-red-700 enabled:hover:shadow-[0_0_16px_rgba(127,29,29,0.35)] disabled:cursor-not-allowed disabled:opacity-40 md:min-h-14"
      >
        <SkipForward className="h-4 w-4" aria-hidden />
        Skip
      </button>
    </div>
  )
}
