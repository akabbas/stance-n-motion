import type { AppSettings } from '../types'

const PRESETS: {
  label: string
  patch: Partial<AppSettings>
}[] = [
  {
    label: 'Competition prep',
    patch: {
      mode: 'random',
      randomMin: 4,
      randomMax: 7,
      transitionSec: 1.5,
      sessionDurationMin: 6,
    },
  },
  {
    label: 'Cardio burn',
    patch: {
      mode: 'fixed',
      fixedHold: 3,
      fixedMove: 1,
      sessionDurationMin: 10,
    },
  },
  {
    label: 'Reaction drill',
    patch: {
      mode: 'random',
      randomMin: 2,
      randomMax: 5,
      transitionSec: 1.5,
      sessionDurationMin: 8,
    },
  },
]

export function PresetButtons({
  onApply,
}: {
  onApply: (patch: Partial<AppSettings>) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS.map((p) => (
        <button
          key={p.label}
          type="button"
          onClick={() => onApply(p.patch)}
          className="rounded-lg border border-[#d4af37]/35 bg-black/40 px-3 py-2 font-ui text-xs font-semibold uppercase tracking-wide text-[#d4af37] transition hover:border-[#d4af37]/70 hover:bg-[#d4af37]/10 md:text-sm"
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}
