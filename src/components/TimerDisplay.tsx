import { useEffect, useState } from 'react'
import {
  DRILL_DIMINISHING_MS,
  DRILL_SWEET_SPOT_MS,
  type TimerSnapshot,
} from '../types'

function formatRemaining(ms: number): string {
  if (ms <= 0) return '0'
  const s = Math.ceil(ms / 1000)
  const m = Math.floor(s / 60)
  const r = s % 60
  if (m > 0) {
    return `${m}:${r.toString().padStart(2, '0')}`
  }
  return String(s)
}

function phaseLabel(s: TimerSnapshot): string {
  if (s.status === 'complete') return 'DRILL COMPLETE'
  if (s.status === 'idle') return 'READY'
  if (s.workPhase === 'prep') return 'GET SET'
  if (s.workPhase === 'hold') return 'HOLD STANCE'
  if (s.workPhase === 'move') return 'MOVE'
  if (s.workPhase === 'break') return 'MAT RESET'
  return 'READY'
}

function phaseClass(s: TimerSnapshot): string {
  if (s.status === 'complete') return 'from-zinc-900 to-black'
  if (s.status === 'idle' || s.status === 'paused') return 'from-zinc-950 to-black'
  if (s.workPhase === 'prep') return 'from-slate-900 via-zinc-950 to-black'
  if (s.workPhase === 'hold') return 'from-[#3a0000] via-[#220000] to-[#0a0000]'
  if (s.workPhase === 'move') return 'from-[#3a2a00] via-[#221800] to-[#0a0800]'
  if (s.workPhase === 'break')
    return 'from-[#0d1f1a] via-[#0a1512] to-[#050a08]'
  return 'from-zinc-950 to-black'
}

function phaseAnim(s: TimerSnapshot): string {
  if (s.workPhase === 'hold') return 'animate-phase-hold'
  if (s.workPhase === 'move') return 'animate-phase-move'
  return ''
}

function textGlow(s: TimerSnapshot): string {
  if (s.workPhase === 'hold' || s.status === 'complete') return 'text-glow-red text-[#ff2a2a]'
  if (s.workPhase === 'move') return 'text-glow-gold text-[#e8c84a]'
  if (s.workPhase === 'prep') return 'text-glow-gold text-[#c9c9c9]'
  if (s.workPhase === 'break') return 'text-glow-gold text-[#7dd3c0]'
  return 'text-white'
}

const R = 42
const C = 2 * Math.PI * R

function drillElapsedMs(s: TimerSnapshot): number {
  if (s.status !== 'running' && s.status !== 'paused') return 0
  return Math.max(0, s.sessionTargetMs - s.sessionRemainingMs)
}

function fatigueTier(
  elapsedMs: number,
): 'none' | 'soft' | 'strong' {
  if (elapsedMs >= DRILL_DIMINISHING_MS) return 'strong'
  if (elapsedMs >= DRILL_SWEET_SPOT_MS) return 'soft'
  return 'none'
}

export function TimerDisplay({
  snapshot,
  drillText,
  flash,
  lifetimeRounds,
}: {
  snapshot: TimerSnapshot
  drillText: string
  flash: boolean
  /** Total completed rounds ever (local device) */
  lifetimeRounds: number
}) {
  const progress =
    snapshot.phaseDurationMs > 0
      ? Math.min(1, Math.max(0, 1 - snapshot.remainingMs / snapshot.phaseDurationMs))
      : 0
  const dash = C * (1 - progress)

  const mainTimeMs =
    snapshot.status === 'idle' || snapshot.status === 'complete'
      ? snapshot.status === 'idle'
        ? snapshot.sessionTargetMs
        : 0
      : snapshot.sessionRemainingMs

  const mainLabel =
    snapshot.status === 'idle'
      ? 'DRILL TIME (GOAL)'
      : snapshot.status === 'running' || snapshot.status === 'paused'
        ? 'DRILL TIME LEFT'
        : 'DRILL TIME'

  const elapsed = drillElapsedMs(snapshot)
  const tier = fatigueTier(elapsed)

  const phaseStatusKey = `${snapshot.status}:${snapshot.workPhase ?? ''}`
  const [liveAnnouncement, setLiveAnnouncement] = useState('')
  useEffect(() => {
    const phase = phaseLabel(snapshot)
    const time = formatRemaining(mainTimeMs)
    setLiveAnnouncement(`${phase}. ${mainLabel}: ${time}.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- omit ticking countdown deps; phaseStatusKey batches SR updates
  }, [phaseStatusKey])

  return (
    <section
      aria-labelledby="timer-phase-heading"
      className={`relative mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-red-900/40 bg-gradient-to-br p-6 shadow-[0_0_60px_rgba(0,0,0,0.65)] transition-[background] duration-500 md:p-10 ${phaseClass(snapshot)} ${phaseAnim(snapshot)} ${flash ? 'flash-transition' : ''}`}
    >
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </p>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l15 8.66v17.32L30 34.64 15 25.98V8.66L30 0z' fill='none' stroke='%23fff' stroke-width='1'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative flex flex-col items-center gap-4">
        <div className="relative grid place-items-center">
          <svg
            className="h-[min(72vw,320px)] w-[min(72vw,320px)] -rotate-90 md:h-[320px] md:w-[320px]"
            viewBox="0 0 100 100"
          >
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="6"
            />
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke={
                snapshot.workPhase === 'move'
                  ? 'rgba(212,175,55,0.85)'
                  : snapshot.workPhase === 'hold'
                    ? 'rgba(204,0,0,0.85)'
                    : snapshot.workPhase === 'break'
                      ? 'rgba(125,211,192,0.55)'
                      : 'rgba(255,255,255,0.35)'
              }
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={dash}
              className="transition-[stroke-dashoffset] duration-100 linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p
              className={`font-display text-[clamp(4.5rem,18vw,8.5rem)] leading-none tracking-tight ${textGlow(snapshot)}`}
            >
              {formatRemaining(mainTimeMs)}
            </p>
            <p className="mt-2 font-display text-xl tracking-[0.2em] text-white/80 md:text-2xl">
              {mainLabel}
            </p>
            <p
              id="timer-phase-heading"
              className="mt-1 font-display text-lg tracking-[0.15em] text-white/70 md:text-xl"
            >
              {phaseLabel(snapshot)}
            </p>
            {(snapshot.status === 'running' || snapshot.status === 'paused') && (
              <p className="mt-2 font-ui text-sm text-white/50 md:text-base">
                This phase: {formatRemaining(snapshot.remainingMs)}
              </p>
            )}
          </div>
        </div>

        <p className="max-w-md px-2 text-center font-ui text-base leading-snug text-white/75 transition-opacity duration-500 md:text-lg">
          {drillText}
        </p>

        {(snapshot.status === 'running' ||
          snapshot.status === 'paused' ||
          snapshot.status === 'complete') && (
          <div className="w-full max-w-md border-t border-white/10 pt-4 text-center font-ui text-xs text-white/55 md:text-sm">
            <p>
              <span className="text-white/70">Rounds this session</span>{' '}
              <span className="font-semibold tabular-nums text-white/90">
                {snapshot.roundsThisSession}
              </span>
              <span className="text-white/40"> / </span>
              <span className="text-white/50">Total on device</span>{' '}
              <span className="tabular-nums text-white/70">{lifetimeRounds}</span>
            </p>
            {snapshot.status === 'complete' && (
              <p className="mt-1 text-white/45">
                One round is a full hold plus move. Count lives in this browser
                only.
              </p>
            )}
          </div>
        )}

        {snapshot.status === 'idle' && lifetimeRounds > 0 && (
          <p className="max-w-md text-center font-ui text-xs text-white/40">
            Total rounds on this device:{' '}
            <span className="tabular-nums text-white/55">{lifetimeRounds}</span>
          </p>
        )}

        {(snapshot.status === 'running' || snapshot.status === 'paused') &&
          tier !== 'none' && (
            <div
              className={`max-w-md rounded-lg border px-3 py-2 text-center font-ui text-xs leading-relaxed md:text-sm ${
                tier === 'strong'
                  ? 'border-amber-600/50 bg-amber-950/25 text-amber-100/90'
                  : 'border-white/20 bg-black/30 text-white/70'
              }`}
            >
              {tier === 'soft' && (
                <>
                  Past{' '}
                  <span className="font-semibold text-white/85">about seven minutes</span>{' '}
                  of hard drilling your legs start to stack junk miles. Slow the
                  feet, shorten the steps, protect the stance shape.
                </>
              )}
              {tier === 'strong' && (
                <>
                  Past roughly{' '}
                  <span className="font-semibold text-amber-100/95">ten minutes</span>{' '}
                  here, more grind rarely buys cleaner movement. Fewer reps, more
                  focus, or shut it down on a win.
                </>
              )}
            </div>
          )}
      </div>
    </section>
  )
}
