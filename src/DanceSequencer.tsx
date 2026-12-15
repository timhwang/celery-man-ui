import { memo, useEffect, useRef, useState } from 'react'
import { Button, Dialog, Slider, Window } from './components'
import { PixelIcon } from './PixelIcon'
import { DanceFigure } from './DanceFigure'
import { RiggedFigure, RoutinePlayer, rigGeometry, useBeats, type RigPart } from './RiggedFigure'
import { chain, type Pose, type Limb } from './kinematics'
import { mirrorPose, neutralPose, parseRoutine, type Routine } from './routine'
import { defaultFollowThrough, samplePlayback } from './playback'
import { engage4d3d3d3, starterRoutine } from './choreography'
import { sequenceNames, sequenceSources, type SequenceName } from './sequenceSources'

type Slot = SequenceName | 'special'
type Library = Record<Slot, Routine>
type Selection = { slot: Slot; index: number }
const titles = { celery: 'Celery Man', oyster: 'Oyster', tayne: 'Tayne' }
const icons = { celery: 'celery', oyster: 'oyster', tayne: 'hat' } as const
const parts = { leftArm: 'L arm', rightArm: 'R arm', leftLeg: 'L leg', rightLeg: 'R leg', body: 'Body' }
const axes: Record<RigPart, [keyof Pose, string, number, number][]> = {
  leftArm: [['leftArm', 'Shoulder', -180, 180], ['leftElbow', 'Elbow', -150, 150]],
  rightArm: [['rightArm', 'Shoulder', -180, 180], ['rightElbow', 'Elbow', -150, 150]],
  leftLeg: [['leftLeg', 'Hip', -180, 180], ['leftKnee', 'Knee', -145, 145]],
  rightLeg: [['rightLeg', 'Hip', -180, 180], ['rightKnee', 'Knee', -145, 145]],
  body: [['lean', 'Lean', -45, 45], ['head', 'Head', -60, 60], ['shift', 'Shift', -65, 65], ['lift', 'Lift', -30, 60]],
}

function initial(routine?: Routine): Library {
  const library = { celery: starterRoutine('celery'), oyster: starterRoutine('oyster'),
    tayne: starterRoutine('tayne'), special: engage4d3d3d3() }
  if (routine) library[routine.name] = parseRoutine(JSON.stringify(routine))
  return library
}

const Thumbnail = memo(function Thumbnail({ pose, name }: {pose: Pose; name: SequenceName}) {
  const rig = rigGeometry[name]
  const head = (pose.lean + pose.head) * Math.PI / 180
  const lean = pose.lean * Math.PI / 180
  const x = pose.shift + Math.sin(lean) * 115
  const y = -pose.lift - Math.cos(lean) * 115
  return <svg aria-hidden="true" viewBox="-238 -245 476 467" fill="currentColor" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" strokeWidth={22}>
    <circle cx={x + Math.sin(head) * 38} cy={y - Math.cos(head) * 38} r={21}/>
    <path d={`M${x} ${y} L${pose.shift} ${-pose.lift}`} strokeWidth={52}/>
    {(['leftArm','rightArm','leftLeg','rightLeg'] as Limb[]).map(limb => {
      const { root, joint, end } = chain(rig, pose, limb)
      return <path key={limb} fill="none" d={`M${pose.shift} ${-pose.lift} L${root.x} ${root.y} L${joint.x} ${joint.y} L${end.x} ${end.y}`}/>
    })}
  </svg>
})

function RoutineDialog({ value, close, load }: {value: Routine; close: () => void; load: (routine: Routine) => void}) {
  const [json, setJson] = useState(() => JSON.stringify(value, null, 2))
  const [status, setStatus] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  return <Dialog open onClose={close} title="Routine • JSON" className="cm-routine-dialog">
    <div>
      <p>Copy this routine to save it. Paste a routine and choose Load to replace that dancer’s sequence.</p>
      <textarea ref={box} aria-label="Routine JSON" spellCheck={false} value={json}
        onChange={e => { setJson(e.target.value); setStatus('') }}/>
      <div role="status">{status}</div>
      <div className="cm-routine-buttons">
        <Button onClick={async () => {
          try { await navigator.clipboard.writeText(json); setStatus('Copied.') }
          catch { box.current?.select(); setStatus('Text selected. Use your keyboard to copy.') }
        }}>Copy</Button>
        <a className="cm-btn" href={'data:application/json;charset=utf-8,' + encodeURIComponent(json)}
          download={value.name + '-dance.json'}>Save JSON</a>
        <Button primary onClick={() => {
          try { load(parseRoutine(json)); close() }
          catch (e) { setStatus((e as Error).message) }
        }}>Load</Button>
      </div>
    </div>
  </Dialog>
}

export type DanceSequencerProps = {
  className?: string
  defaultRoutine?: Routine
  onRoutineChange?: (value: Routine) => void
  storageKey?: string
  music?: boolean
  onMusicChange?: (enabled: boolean) => void
}

export function DanceSequencer({ className, defaultRoutine, storageKey, onRoutineChange, music, onMusicChange }: DanceSequencerProps) {
  const [library, setLibrary] = useState(() => initial(defaultRoutine))
  const [selection, select] = useState<Selection>({ slot: defaultRoutine?.name ?? 'celery', index: 0 })
  const { slot, index } = selection
  const routine = library[slot]
  const { name, bpm, poses } = routine
  const [part, setPart] = useState<RigPart>('leftArm')
  const [playing, setPlaying] = useState(false)
  const [recording, setRecording] = useState(false)
  const [dialog, setDialog] = useState(false)
  const [preview, setPreview] = useState<Routine>()
  const [sound, setSound] = useState(false)
  const [error, setError] = useState('')
  const [savedKey, setSavedKey] = useState<string>()
  const pending = useRef<(() => void) | null>(null)
  const [undo, setUndo] = useState<{ library: Library; selection: Selection }>()
  const audio = useRef<HTMLAudioElement>(null)
  const notifySound = useRef(onMusicChange)
  const strip = useRef<HTMLDivElement>(null)
  const audible = music ?? sound
  const beat = useBeats(playing && !recording, bpm, index, true)
  const active = playing && !recording ? Math.floor(beat) % poses.length : index
  const pose = poses[index]
  const shown = playing ? samplePlayback(routine, beat) : pose
  const follow = Math.round(100 * (routine.followThrough ?? defaultFollowThrough))
  const displayedName = recording ? 'celery' : name

  useEffect(() => {
    if (!storageKey) return
    try {
      const json = localStorage.getItem(storageKey)
      if (json) {
        const raw = JSON.parse(json)
        const store = initial()
        for (const key of Object.keys(store) as Slot[]) {
          const parsed = parseRoutine(JSON.stringify(raw[key]))
          if (parsed.name !== store[key].name) throw new Error()
          store[key] = parsed
        }
        setLibrary(store)
        const slot: Slot = Object.hasOwn(store, raw.slot) ? raw.slot : 'celery'
        const index = Number.isInteger(raw.index) && raw.index >= 0 && raw.index < store[slot].poses.length ? raw.index : 0
        select({ slot, index })
      }
      setSavedKey(storageKey)
    } catch { setError('Could not read saved dances. Use Routine to save your work.') }
  }, [storageKey])
  useEffect(() => {
    if (!storageKey || savedKey !== storageKey) return
    const write = () => {
      pending.current = null
      try { localStorage.setItem(storageKey, JSON.stringify({ ...library, ...selection })) }
      catch { setError('Local storage unavailable. Use Routine to save your work.') }
    }
    pending.current = write
    const timer = setTimeout(write, 180)
    return () => clearTimeout(timer)
  }, [storageKey, savedKey, library, selection])
  useEffect(() => {
    const flush = () => pending.current?.()
    window.addEventListener('pagehide', flush)
    return () => { window.removeEventListener('pagehide', flush); flush() }
  }, [storageKey])

  useEffect(() => { notifySound.current = onMusicChange }, [onMusicChange])
  useEffect(() => {
    const el = audio.current!
    if (!audible) return
    let live = true
    el.src = sequenceSources[displayedName].music
    el.volume = 0.55
    el.play().catch(() => {
      if (!live) return
      setSound(false)
      notifySound.current?.(false)
      setError('Music unavailable. Press Music to retry.')
    })
    return () => { live = false; el.pause() }
  }, [audible, displayedName])

  useEffect(() => {
    const container = strip.current
    const tile = container?.children[active] as HTMLElement | undefined
    if (!container || !tile) return
    const pos = tile.offsetLeft - container.scrollLeft
    if (pos < 0) container.scrollLeft = tile.offsetLeft
    if (pos + tile.offsetWidth > container.clientWidth) container.scrollLeft += pos + tile.offsetWidth - container.clientWidth
  }, [active, recording])

  function choose(next: Slot, frame = 0) {
    setRecording(false)
    setPlaying(false)
    select({ slot: next, index: frame })
  }
  function commit(next: Routine, frame: number, destination: Slot = slot, remember = true) {
    if (remember) setUndo({ library, selection })
    setLibrary({ ...library, [destination]: next })
    choose(destination, frame)
    onRoutineChange?.(next)
  }
  function edit(next: Pose, remember = false) {
    const frames = poses.slice()
    frames[index] = next
    commit({ ...routine, poses: frames }, index, slot, remember)
  }
  function add() {
    const frames = poses.slice()
    frames.splice(index + 1, 0, { ...pose })
    commit({ ...routine, poses: frames }, index + 1)
  }
  function reorder(delta: number) {
    const frames = poses.slice()
    const dest = index + delta
    frames.splice(index, 1)
    frames.splice(dest, 0, pose)
    commit({ ...routine, poses: frames }, dest)
  }
  function transport() {
    if (playing && !recording) choose(slot, Math.round(beat) % poses.length)
    else setPlaying(!playing)
  }
  function remember() { setUndo({ library, selection }) }
  function timing(patch: Partial<Pick<Routine, 'bpm' | 'followThrough'>>) {
    const next = { ...routine, ...patch }
    setLibrary({ ...library, [slot]: next })
    onRoutineChange?.(next)
  }

  return <Window active icon="film" title="CINCO Dance Sequencer" className={`cm-sequencer ${className ?? ''}`}>
    <div className="cm-seq-top">
      {sequenceNames.map(key => <Button key={key} primary={!recording && slot === key}
        aria-pressed={!recording && slot === key} onClick={() => choose(key)}>
        <PixelIcon name={icons[key]} size={20}/>{titles[key]}
      </Button>)}
      <Button className="cm-engage" aria-pressed={recording || slot === 'special'} onClick={() => {
        if (recording || slot === 'special') choose('celery')
        else { setRecording(true); setPlaying(true) }
      }}>4d3d3d3</Button>
      <Button aria-label="Music" title="Toggle music" aria-pressed={audible} onClick={() => {
        setSound(!audible); onMusicChange?.(!audible); setError('')
      }}><PixelIcon name={audible ? 'speaker' : 'muted'} size={20}/></Button>
      <audio ref={audio} preload="none" loop/>
    </div>
    <div className="cm-seq-workspace">
      <div className="cm-stage cm-pose-stage" data-backdrop={recording ? 'pink' : 'cinco'} onPointerDownCapture={remember}>
        {recording
          ? <DanceFigure name="celery" move="4d3d3d3" paused={!playing} style={{display: 'block', width: 'auto', height: '90%'}}/>
          : <RiggedFigure name={name} pose={shown} activePart={part} onPartChange={setPart}
              onPoseChange={playing ? undefined : edit}/>}
        <span className="cm-edit-mode">{recording ? '4d3d3d3' : playing ? 'PLAY' : 'EDIT'}</span>
      </div>
      {recording ? <div className="cm-special-info">
        <strong>4d3d3d3 engaged.</strong>
        <p>Celery Man’s original swing from the sketch.</p>
        <Button primary onClick={() => choose('special')}>Edit moves</Button>
        <p>Open a four-pose version on its own timeline. Your other dances stay intact.</p>
        <Button onClick={() => choose(slot, index)}>Back to routine</Button>
      </div> : <div className="cm-seq-inspector">
        <div className="cm-seq-parts">
          {(Object.keys(parts) as RigPart[]).map(key => <Button key={key} primary={key === part}
            aria-pressed={key === part} onClick={() => setPart(key)}>{parts[key]}</Button>)}
        </div>
        <div className="cm-seq-axes" onPointerDownCapture={remember} onKeyDownCapture={remember}>
          {axes[part].map(([key, label, min, max]) => <label key={key}>
            <span>{label}<b>{Math.round(shown[key])}{key === 'shift' || key === 'lift' ? '' : '°'}</b></span>
            <Slider aria-label={label} min={min} max={max} disabled={playing} value={Math.round(shown[key])}
              onChange={e => edit({ ...pose, [key]: e.target.valueAsNumber })}/>
          </label>)}
        </div>
        <div className="cm-seq-pose-tools">
          <Button disabled={playing} onClick={() => edit(mirrorPose(pose), true)}>Mirror</Button>
          <Button disabled={playing} onClick={() => edit({ ...neutralPose }, true)}>Reset pose</Button>
        </div>
        <div className="cm-seq-tip">{playing ? 'Pause to edit a pose.' : 'Drag a hand, foot or joint. Drag the waist to move the body.'}</div>
      </div>}
    </div>
    {!recording && <>
      <div className="cm-seq-tools">
        <strong>{slot === 'special' ? '4d3d3d3' : 'Pose'} {active + 1} / {poses.length}</strong>
        <Button aria-label="Move pose earlier" title="Move pose earlier" disabled={playing || !index} onClick={() => reorder(-1)}>←</Button>
        <Button aria-label="Move pose later" title="Move pose later" disabled={playing || index === poses.length - 1} onClick={() => reorder(1)}>→</Button>
        <Button disabled={playing || poses.length >= 32} onClick={add}>+ Add pose</Button>
        <Button disabled={playing || poses.length === 1} onClick={() =>
          commit({ ...routine, poses: poses.filter((_, i) => i !== index) }, Math.min(index, poses.length - 2))}>Remove</Button>
        <Button disabled={playing || !undo} onClick={() => {
          if (!undo) return
          setLibrary(undo.library)
          choose(undo.selection.slot, undo.selection.index)
          onRoutineChange?.(undo.library[undo.selection.slot])
          setUndo(undefined)
        }}>Undo</Button>
      </div>
      <div ref={strip} className="cm-seq-strip" role="group" aria-label="Timeline">
        {poses.map((item, i) => <button type="button" key={i} aria-label={'Pose ' + (i + 1)}
          aria-pressed={i === active} onClick={() => choose(slot, i)}>
          <span>{i + 1}</span><Thumbnail name={name} pose={item}/>
        </button>)}
      </div>
    </>}
    <div className="cm-seq-bottom">
      <Button primary onClick={transport}>{playing ? 'Pause' : 'Play'}</Button>
      {!recording && <>
        <label><Slider aria-label="Tempo" min={40} max={240} value={bpm} onPointerDown={remember} onKeyDown={remember}
          onChange={e => timing({ bpm: e.target.valueAsNumber })}/><b>{bpm} BPM</b></label>
        {slot !== 'special' && <Button title="Preview the starter dance" onClick={() => {
          choose(slot, active)
          setPreview(starterRoutine(name))
        }}>Preset</Button>}
        {slot === 'special'
          ? <Button onClick={() => commit(engage4d3d3d3(), 0)}>Restore</Button>
          : <Button onClick={() => commit({ name, bpm, poses: [{ ...neutralPose }] }, 0)}>New</Button>}
        <Button onClick={() => { choose(slot, active); setDialog(true) }}><PixelIcon name="disk" size={17}/>Routine</Button>
      </>}
    </div>
    {!recording && <label className="cm-follow" title="Let shoulders, elbows and head trail the hips">
      Follow-through
      <Slider aria-label="Follow-through" aria-valuetext={follow + '%'} min={0} max={100} value={follow}
        onPointerDown={remember} onKeyDown={remember} onChange={e => timing({ followThrough: e.target.valueAsNumber / 100 })}/>
      <b>{follow}%</b>
    </label>}
    {preview && <Dialog open title={titles[name] + ' • Preset'} className="cm-preset" onClose={() => setPreview(undefined)}>
      <div className="cm-stage" data-backdrop="cinco"><RoutinePlayer routine={preview}/></div>
      <p>Use this eight-pose dance in place of your current routine? Choose Undo to switch back.</p>
      <div className="cm-routine-buttons">
        <Button onClick={() => setPreview(undefined)}>Cancel</Button>
        <Button primary onClick={() => { commit(preview, 0); setPreview(undefined) }}>Use preset</Button>
      </div>
    </Dialog>}
    {dialog && <RoutineDialog value={routine} close={() => setDialog(false)} load={next => commit(next, 0, next.name)}/>}
    {error && <div role="alert">{error}</div>}
  </Window>
}
