import { Volume2 } from 'lucide-react'
import type { AppSettings } from '../types'

export function AudioSettings({
  settings,
  onChange,
  onTest,
}: {
  settings: AppSettings
  onChange: (patch: Partial<AppSettings>) => void
  onTest: () => void
}) {
  return (
    <div className="space-y-4 border-t border-red-900/30 pt-4">
      <h3 className="font-ui text-sm font-bold uppercase tracking-wider text-white/90">
        Audio
      </h3>
      <label className="flex items-center gap-3 font-ui text-sm text-white/80">
        <input
          type="checkbox"
          checked={settings.voiceEnabled}
          onChange={(e) => onChange({ voiceEnabled: e.target.checked })}
          className="h-5 w-5 rounded border-zinc-600 bg-zinc-900"
        />
        Voice cues
      </label>
      <label className="flex items-center gap-3 font-ui text-sm text-white/80">
        <input
          type="checkbox"
          checked={settings.prepVoiceEnabled}
          onChange={(e) => onChange({ prepVoiceEnabled: e.target.checked })}
          className="h-5 w-5 rounded border-zinc-600 bg-zinc-900"
        />
        “Get set” on prep
      </label>
      <label className="flex items-center gap-3 font-ui text-sm text-white/80">
        <input
          type="checkbox"
          checked={settings.beepEnabled}
          onChange={(e) => onChange({ beepEnabled: e.target.checked })}
          className="h-5 w-5 rounded border-zinc-600 bg-zinc-900"
        />
        Beeps
      </label>
      <div>
        <div className="mb-1 flex items-center justify-between font-ui text-xs text-white/60">
          <span>Voice volume</span>
          <span>{Math.round(settings.voiceVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={settings.voiceVolume * 100}
          onChange={(e) =>
            onChange({ voiceVolume: Number(e.target.value) / 100 })
          }
          className="w-full accent-red-600"
        />
      </div>
      <div>
        <div className="mb-1 flex items-center justify-between font-ui text-xs text-white/60">
          <span>Beep volume</span>
          <span>{Math.round(settings.beepVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={settings.beepVolume * 100}
          onChange={(e) =>
            onChange({ beepVolume: Number(e.target.value) / 100 })
          }
          className="w-full accent-[#d4af37]"
        />
      </div>
      <button
        type="button"
        onClick={onTest}
        className="inline-flex items-center gap-2 rounded-lg border border-zinc-600 bg-zinc-900 px-4 py-2 font-ui text-sm font-semibold text-white/90 transition hover:border-zinc-500"
      >
        <Volume2 className="h-4 w-4" aria-hidden />
        Test sound
      </button>
    </div>
  )
}
