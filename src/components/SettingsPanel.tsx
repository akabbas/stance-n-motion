import { ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import type { AppSettings, TimerMode } from '../types'
import { AudioSettings } from './AudioSettings'
import { PresetButtons } from './PresetButtons'

export function SettingsPanel({
  settings,
  onChange,
  onTestAudio,
  onResetToDefaults,
}: {
  settings: AppSettings
  onChange: (patch: Partial<AppSettings>) => void
  onTestAudio: () => void
  onResetToDefaults: () => void
}) {
  const [open, setOpen] = useState(true)

  return (
    <section className="mt-10 w-full max-w-3xl border-t border-red-900/40 px-2">
      <button
        type="button"
        id="timer-settings-toggle"
        aria-expanded={open}
        aria-controls="timer-settings-panel"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-lg py-4 font-ui text-sm font-bold uppercase tracking-wider text-white/90 outline-offset-4 md:text-base"
      >
        <span>Timer &amp; display</span>
        {open ? (
          <ChevronUp className="h-5 w-5 text-red-500/80" aria-hidden />
        ) : (
          <ChevronDown className="h-5 w-5 text-red-500/80" aria-hidden />
        )}
      </button>

      {open && (
        <div id="timer-settings-panel" className="space-y-8 pb-8">
          <div>
            <p className="mb-2 font-ui text-xs font-semibold uppercase tracking-wider text-white/50">
              Mode
            </p>
            <div className="flex flex-wrap gap-4 font-ui text-sm">
              {(['random', 'fixed'] as TimerMode[]).map((m) => (
                <label key={m} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="mode"
                    checked={settings.mode === m}
                    onChange={() => onChange({ mode: m })}
                    className="h-4 w-4 accent-red-600"
                  />
                  <span className="capitalize text-white/85">{m}</span>
                </label>
              ))}
            </div>
          </div>

          {settings.mode === 'random' ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <Field
                label="Min hold (s)"
                min={2}
                max={10}
                value={settings.randomMin}
                onChange={(v) => onChange({ randomMin: v })}
              />
              <Field
                label="Max hold (s)"
                min={3}
                max={15}
                value={settings.randomMax}
                onChange={(v) => onChange({ randomMax: v })}
              />
              <Field
                label="Transition (s)"
                min={1}
                max={3}
                step={0.5}
                value={settings.transitionSec}
                onChange={(v) => onChange({ transitionSec: v })}
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <Field
                label="Hold (s)"
                min={2}
                max={10}
                value={settings.fixedHold}
                onChange={(v) => onChange({ fixedHold: v })}
              />
              <Field
                label="Move (s)"
                min={1}
                max={3}
                step={0.5}
                value={settings.fixedMove}
                onChange={(v) => onChange({ fixedMove: v })}
              />
              <div />
            </div>
          )}

          <p className="rounded-lg border border-red-900/30 bg-black/30 px-3 py-2 font-ui text-xs leading-relaxed text-white/65">
            The drill clock runs only in hold and move. Prep, mat resets, and
            walking back are free. Treat the break like you are resetting to the
            middle of the mat.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Get set (s)"
              min={0}
              max={30}
              value={settings.prepSeconds}
              onChange={(v) => onChange({ prepSeconds: v })}
            />
            <Field
              label="Drill time goal (min)"
              min={1}
              max={60}
              step={0.5}
              value={settings.sessionDurationMin}
              onChange={(v) => onChange({ sessionDurationMin: v })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label="Mat break min (s)"
              min={5}
              max={30}
              value={settings.breakMinSec}
              onChange={(v) => onChange({ breakMinSec: v })}
            />
            <Field
              label="Mat break max (s)"
              min={5}
              max={45}
              value={settings.breakMaxSec}
              onChange={(v) => onChange({ breakMaxSec: v })}
            />
            <Field
              label="Max work before break (s)"
              min={30}
              max={600}
              step={5}
              value={settings.maxContinuousWorkSec}
              onChange={(v) => onChange({ maxContinuousWorkSec: v })}
            />
          </div>
          <p className="font-ui text-xs text-white/50">
            Break length picks a random time between min and max (example: 8 to
            12 seconds). After that much continuous hold and move work you get
            a mat reset. Bump “max work” once you can live in stance past a
            minute without folding.
          </p>

          <div>
            <p className="mb-2 font-ui text-xs font-semibold uppercase tracking-wider text-white/50">
              Presets
            </p>
            <PresetButtons onApply={onChange} />
          </div>

          <div className="space-y-3 border-t border-red-900/30 pt-4">
            <h3 className="font-ui text-sm font-bold uppercase tracking-wider text-white/90">
              Display
            </h3>
            <label className="flex items-center gap-3 font-ui text-sm text-white/80">
              <input
                type="checkbox"
                checked={settings.showDrills}
                onChange={(e) => onChange({ showDrills: e.target.checked })}
                className="h-5 w-5 rounded border-zinc-600 bg-zinc-900"
              />
              Show drill suggestions
            </label>
            <label className="flex items-center gap-3 font-ui text-sm text-white/80">
              <input
                type="checkbox"
                checked={settings.flashOnTransition}
                onChange={(e) => onChange({ flashOnTransition: e.target.checked })}
                className="h-5 w-5 rounded border-zinc-600 bg-zinc-900"
              />
              Flash on phase change
            </label>
            <label className="flex items-center gap-3 font-ui text-sm text-white/80">
              <input
                type="checkbox"
                checked={settings.wakeLock}
                onChange={(e) => onChange({ wakeLock: e.target.checked })}
                className="h-5 w-5 rounded border-zinc-600 bg-zinc-900"
              />
              Keep screen awake (wake lock)
            </label>
          </div>

          <AudioSettings
            settings={settings}
            onChange={onChange}
            onTest={onTestAudio}
          />

          <button
            type="button"
            onClick={onResetToDefaults}
            className="rounded-lg border border-zinc-600 px-4 py-2 font-ui text-sm text-zinc-300 transition hover:bg-zinc-800"
          >
            Reset all settings to defaults
          </button>
        </div>
      )}
    </section>
  )
}

function Field({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
}: {
  label: string
  min: number
  max: number
  step?: number
  value: number
  onChange: (v: number) => void
}) {
  return (
    <label className="block font-ui text-sm">
      <span className="mb-1 block text-white/60">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
      />
    </label>
  )
}
