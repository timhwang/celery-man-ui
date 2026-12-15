import { useState } from 'react'
import { Slider } from './components'
import type { SequenceName } from './sequenceSources'

const specs = {
  speed: { label: 'Speed', min: .25, max: 2, step: .05, initial: 1, unit: '×' },
  loopLength: { label: 'Loop length', min: 25, max: 100, step: 1, initial: 100, unit: '%' },
  volume: { label: 'Volume', min: 0, max: 100, step: 1, initial: 40, unit: '%' }
}
type Key = keyof typeof specs
const keys = Object.keys(specs) as Key[]
export type Settings = Record<Key, number>
type SliderProps = {
  settings: Settings
  change: (key: Key, number: number) => void
}

/** The desktop and standalone controls use the same ranges and per-sequence defaults. */
export function usePlayerSettings(sequence: SequenceName, overrides: Partial<Settings> = {}) {
  const [saved, setSaved] = useState<Partial<Record<SequenceName, Partial<Settings>>>>({})
  const settings = {} as Settings
  for (const key of keys) {
    const { min, max, initial } = specs[key]
    const value = overrides[key] ?? saved[sequence]?.[key] ?? initial
    settings[key] = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : initial
  }
  function change(key: Key, value: number) {
    if (overrides[key] === undefined) {
      setSaved(previous => ({ ...previous, [sequence]: { ...previous[sequence], [key]: value } }))
    }
  }
  function reset() {
    setSaved(previous => ({ ...previous, [sequence]: undefined }))
  }
  return { settings, change, reset }
}

export function PlayerSliders({ settings, change }: SliderProps) {
  return <div className="cm-player-sliders">
    {keys.map(key => {
      const { label, min, max, step, unit } = specs[key]
      const text = Number(settings[key].toFixed(2)) + unit
      return <label key={key}>
        <span>{label}</span>
        <Slider aria-label={label} aria-valuetext={text} value={settings[key]}
          min={min} max={max} step={step} onChange={event => change(key, event.target.valueAsNumber)} />
        <output>{text}</output>
      </label>
    })}
  </div>
}
