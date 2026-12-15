import { useEffect, useRef, useState, type PointerEvent, type ComponentPropsWithoutRef } from 'react'
import { Button, Checkbox, Dialog, Select, Slider, Window } from './components'
import { DanceFigure } from './DanceFigure'
import { PixelIcon } from './PixelIcon'
import { figureSources, specialSource } from './figureSources'
import { sequenceNames, sequenceSources, type SequenceName } from './sequenceSources'

const titles = { celery: 'Celery Man', oyster: 'Oyster', tayne: 'Tayne' }
const icons = { celery: 'celery', oyster: 'oyster', tayne: 'hat' } as const
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))
type Figure = {
  x: number; y: number; size: number; rotation: number
  speed: number; mirrored: boolean; reverse: boolean; frame?: number; manualPlay?: boolean; special?: boolean
}
type Cast = Record<SequenceName, Figure>
const defaults = { rotation: 0, speed: 1, mirrored: false, reverse: false }
const layout: Cast = {
  celery: { ...defaults, x: 50, y: 50, size: 85 },
  oyster: { ...defaults, x: 18, y: 53, size: 72 },
  tayne: { ...defaults, x: 81, y: 50, size: 80 },
}
const order: SequenceName[] = ['oyster', 'celery', 'tayne']
const origin = { celery: 0, oyster: 0, tayne: 0 }
type Drag = { name: SequenceName; id: number; x: number; y: number; start: Figure; radius?: number }

function sheetFor(name: SequenceName, cast: Cast) {
  return name === 'celery' && cast.celery.special ? specialSource : figureSources[name]
}

// Export the exact poses at click time, omitting the selection, guides and backdrop.
async function renderScene(cast: Cast, layers: SequenceName[], poses: typeof origin) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 600
  const ctx = canvas.getContext('2d')!
  for (const name of layers) {
    const { x, y, size, rotation, mirrored } = cast[name]
    const { src, width, height, columns, frames } = sheetFor(name, cast)
    const cell = frames[poses[name]]
    const img = new Image()
    img.src = src
    await img.decode()
    const scale = size * canvas.height / 100 / height
    ctx.save()
    ctx.translate(x * canvas.width / 100, y * canvas.height / 100)
    ctx.rotate(rotation * Math.PI / 180)
    ctx.scale(mirrored ? -scale : scale, scale)
    ctx.drawImage(img, (cell % columns) * width, Math.floor(cell / columns) * height,
      width, height, -width / 2, -height / 2, width, height)
    ctx.restore()
  }
  return canvas.toDataURL('image/png')
}

export type FigureStageProps = Omit<ComponentPropsWithoutRef<'section'>, 'title'> & {
  defaultSelected?: SequenceName
  /** Optionally control the music from an external speaker button. */
  music?: boolean
  onMusicChange?: (enabled: boolean) => void
}

export function FigureStage({ defaultSelected = 'celery', className, music, onMusicChange, ...props }: FigureStageProps) {
  const [selected, select] = useState(defaultSelected)
  const [cast, setCast] = useState(layout)
  const [backdrop, setBackdrop] = useState('cinco')
  const [solo, setSolo] = useState(false)
  const [track, setTrack] = useState(defaultSelected)
  const [enabled, setEnabled] = useState(false)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [resetKey, setResetKey] = useState(0)
  const [reduce, setReduce] = useState(false)
  const sound = music ?? enabled
  const musicCallback = useRef(onMusicChange)
  useEffect(() => { musicCallback.current = onMusicChange }, [onMusicChange])
  const audio = useRef<HTMLAudioElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const poses = useRef({ ...origin })
  const scrub = useRef<HTMLInputElement>(null)
  const current = cast[selected]
  const layers = [...order.filter(key => key !== selected), selected]

  function update(name: SequenceName, patch: Partial<Figure>) {
    setCast(prev => ({ ...prev, [name]: { ...prev[name], ...patch } }))
  }
  function toggleMusic(next: boolean) {
    setEnabled(next)
    onMusicChange?.(next)
    setError('')
  }

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const sync = () => setReduce(!!preference?.matches)
    sync()
    preference?.addEventListener('change', sync)
    return () => preference?.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    const el = audio.current!
    if (!sound) return
    let active = true
    el.src = sequenceSources[track].music
    el.volume = 0.6
    el.play().catch(() => {
      if (!active) return
      setEnabled(false)
      musicCallback.current?.(false)
      setError('Music unavailable. Press Music to retry.')
    })
    return () => { active = false; el.pause() }
  }, [sound, track])
  useEffect(() => {
    if (scrub.current) scrub.current.value = String(poses.current[selected])
  }, [selected, resetKey, current.special])

  function startDrag(event: PointerEvent<HTMLButtonElement>, name: SequenceName) {
    if (event.button !== 0 || !event.isPrimary) return
    const start = cast[name]
    const bounds = event.currentTarget.getBoundingClientRect()
    const radius = (event.target as Element).hasAttribute('data-resize')
      ? Math.hypot(event.clientX - bounds.left - bounds.width / 2, event.clientY - bounds.top - bounds.height / 2)
      : undefined
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { name, id: event.pointerId, x: event.clientX, y: event.clientY, start, radius }
    select(name)
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    const box = board.current!.getBoundingClientRect()
    if (d.radius) {
      const distance = Math.hypot(event.clientX - box.left - box.width * d.start.x / 100,
        event.clientY - box.top - box.height * d.start.y / 100)
      update(d.name, { size: clamp(Math.round(d.start.size * distance / d.radius), 15, 140) })
    } else {
      update(d.name, {
        x: clamp(d.start.x + 100 * (event.clientX - d.x) / box.width, 4, 96),
        y: clamp(d.start.y + 100 * (event.clientY - d.y) / box.height, 5, 95),
      })
    }
  }
  function hold(index: number) {
    poses.current[selected] = index
    update(selected, { frame: index })
  }
  function toggleSpecial() {
    // The two dances have independent pose counts. Start the new sheet at frame zero.
    poses.current.celery = 0
    update('celery', { special: !cast.celery.special, frame: undefined, manualPlay: true })
  }
  function reset() {
    poses.current = { ...origin }
    setCast(layout)
    setSolo(false)
    setBackdrop('cinco')
    select(defaultSelected)
    setResetKey(k => k + 1)
    setError('')
  }
  // An explicit play action overrides reduced motion for just that figure.
  const playing = (f: Figure) => f.frame === undefined && (!reduce || f.manualPlay === true)

  return <Window title="CINCO Figure Studio" active icon="film" {...props} className={`cm-studio ${className ?? ''}`}>
    <div className="cm-studio-tools">
      <div>
        <Button aria-pressed={sound} onClick={() => toggleMusic(!sound)}>
          <PixelIcon name={sound ? 'speaker' : 'muted'} size={18}/>Music
        </Button>
        <Select aria-label="Music track" value={track} onChange={e => setTrack(e.target.value as SequenceName)}>
          {sequenceNames.map(key => <option key={key} value={key}>{titles[key]}</option>)}
        </Select>
        {selected === 'celery' && <Button className="cm-special-toggle" aria-pressed={!!current.special}
          onClick={toggleSpecial} title="Toggle Celery Man’s special dance">4d3d3d3</Button>}
        <audio loop ref={audio} preload="none"/>
      </div>
      <div>
        <Select aria-label="Backdrop" value={backdrop} onChange={e => setBackdrop(e.target.value)}>
          <option value="cinco">CINCO grid</option><option value="pink">Pink haze</option>
          <option value="paper">White</option><option value="clear">Transparent</option>
        </Select>
        <Button onClick={reset}>Reset</Button>
      </div>
    </div>
    <div ref={board} className="cm-stage" data-backdrop={backdrop}>
      {order.map(name => {
        const f = cast[name]
        const active = name === selected
        const { width, height } = sheetFor(name, cast)
        return <button key={resetKey + name} type="button" aria-label={`Move ${titles[name]}`}
          aria-pressed={active} hidden={solo && !active} className="cm-actor"
          style={{ zIndex: active ? 2 : 1, left: f.x + '%', top: f.y + '%', width: f.size * width / height / 2 + '%',
            transform: `translate(-50%,-50%) rotate(${f.rotation}deg)` }}
          onPointerDown={e => startDrag(e, name)} onPointerMove={move}
          onLostPointerCapture={e => { if (drag.current?.id === e.pointerId) drag.current = null }}
          onClick={() => select(name)}
          onKeyDown={e => {
            const step = e.shiftKey ? 5 : 1
            const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
            const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
            if (!dx && !dy) return
            e.preventDefault()
            select(name)
            update(name, { x: clamp(f.x + dx, 4, 96), y: clamp(f.y + dy, 5, 95) })
          }}>
          <DanceFigure name={name} move={f.special ? '4d3d3d3' : 'default'} aria-hidden="true" style={{ width: '100%', display: 'block' }}
            speed={f.speed} mirrored={f.mirrored} reverse={f.reverse} paused={!playing(f) || (solo && !active)}
            frame={f.frame} onFrameChange={index => {
              poses.current[name] = index
              if (active && scrub.current) scrub.current.value = String(index)
            }}/>
          {active && <span aria-hidden="true" data-resize="" />}
        </button>
      })}
    </div>
    <div className="cm-studio-cast">
      {order.map(name => <Button key={name} primary={selected === name} aria-pressed={selected === name}
        onClick={() => select(name)}><PixelIcon name={icons[name]} size={22}/>{titles[name]}</Button>)}
    </div>
    <div className="cm-studio-controls">
      <label><span>Size <b>{current.size}%</b></span>
        <Slider aria-label="Size" min={15} max={140} value={current.size}
          onChange={e => update(selected, { size: e.target.valueAsNumber })}/></label>
      <label><span>Rotation <b>{current.rotation}°</b></span>
        <Slider aria-label="Rotation" min={-180} max={180} value={current.rotation}
          onChange={e => update(selected, { rotation: e.target.valueAsNumber })}/></label>
      <label><span>Speed <b>{current.speed}×</b></span>
        <Slider aria-label="Speed" min={0.1} max={2} step={0.05} value={current.speed}
          onChange={e => update(selected, { speed: e.target.valueAsNumber })}/></label>
      <label><span>Pose <b>{playing(current) ? 'Auto' : 'Held'}</b></span>
        <Slider aria-label="Pose" ref={scrub} min={0} max={sheetFor(selected, cast).frames.length - 1}
          defaultValue={0} onPointerDown={() => hold(poses.current[selected])}
          onChange={e => hold(e.target.valueAsNumber)}/></label>
    </div>
    <div className="cm-studio-actions">
      <Button onClick={() => playing(current) ? hold(poses.current[selected]) : update(selected, { frame: undefined, manualPlay: true })}>
        {playing(current) ? 'Pause' : 'Play'}
      </Button>
      <Checkbox label="Mirror" checked={current.mirrored} onChange={e => update(selected, { mirrored: e.target.checked })}/>
      <Checkbox label="Reverse" checked={current.reverse} onChange={e => update(selected, { reverse: e.target.checked })}/>
      <Checkbox label="Solo" checked={solo} onChange={e => setSolo(e.target.checked)}/>
      <Button title="Save the visible figures with a transparent background" onClick={() => {
        setError('')
        renderScene(cast, solo ? [selected] : layers, { ...poses.current }).then(setPreview)
          .catch(() => setError('Could not export this pose. Try again once the figures load.'))
      }}><PixelIcon name="disk" size={18}/>Save PNG</Button>
    </div>
    {preview && <Dialog open title="Save transparent PNG" onClose={() => setPreview('')} className="cm-preview">
      <img src={preview} alt="Selected dance poses on a transparent background"/>
      <div><span>1200 × 600 px</span>
        <a className="cm-btn" data-primary href={preview} download="cinco-figures.png">Download PNG</a>
      </div>
    </Dialog>}
    {error && <div role="alert">{error}</div>}
  </Window>
}
