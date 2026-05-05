import { STANCE_IN_MOTION_LINES } from '../data/stanceNotes'

export function StancePrinciples() {
  return (
    <aside
      className="mx-auto mb-8 max-w-3xl rounded-xl border border-red-900/35 bg-black/35 px-4 py-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:px-6 md:py-5"
      aria-label="Stance in motion coaching notes"
    >
      <h2 className="mb-3 font-ui text-xs font-bold uppercase tracking-[0.2em] text-red-500/85">
        Stance in motion
      </h2>
      <ul className="space-y-2.5 font-ui text-sm leading-relaxed text-white/75 md:text-[0.95rem]">
        {STANCE_IN_MOTION_LINES.map((line) => (
          <li key={line} className="flex gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d4af37]/80" aria-hidden />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
