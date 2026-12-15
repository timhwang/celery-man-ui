import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Button, MediaFrame, StatusBar, Window } from './components'
import { DanceFigure } from './DanceFigure'
import { PixelIcon } from './PixelIcon'
import { PlayerSliders, usePlayerSettings, type Settings } from './playerSettings'
import { sequenceNames, sequenceSources, type SequenceName, type SequenceSource } from './sequenceSources'

const labels = { celery: 'Celery Man', oyster: 'Oyster', tayne: 'Tayne' }
const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

export type SequencePlayerProps = Partial<Settings> & {
  defaultSequence?: SequenceName
  sequence?: SequenceName
  onSequenceChange?: (name: SequenceName) => void
  onSpeedChange?: (speed: number) => void
  onLoopLengthChange?: (percent: number) => void
  onVolumeChange?: (percent: number) => void
  sound?: boolean
  onSoundChange?: (enabled: boolean) => void
  triple?: boolean
  onTripleChange?: (enabled: boolean) => void
  /** Show Celery Man's 4d3d3d3 dance instead of the standard camera views. */
  special?: boolean
  onSpecialChange?: (enabled: boolean) => void
  showSliders?: boolean
  scanlines?: boolean
  contrast?: number
  onClose?: () => void
  sources?: Partial<Record<SequenceName, SequenceSource>>
  className?: string
}

function useControl<T>(value: T | undefined, initial: T, notify?: (next: T) => void) {
  const [local, setLocal] = useState(initial)
  return [value ?? local, (next: T) => {
    if (value === undefined) setLocal(next)
    notify?.(next)
  }] as const
}

function useVisibility(screen: RefObject<HTMLDivElement | null>, windowKey: string) {
  const [visible, setVisible] = useState(false)
  useBrowserLayout(() => {
    const node = screen.current!
    const update = () => setVisible(!document.hidden && !!node.getClientRects().length)
    const observer = new ResizeObserver(update)
    observer.observe(node)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [screen, windowKey])
  return visible
}

export function SequencePlayer(props: SequencePlayerProps) {
  const [name, changeName] = useControl(props.sequence, props.defaultSequence ?? 'celery', props.onSequenceChange)
  const [triple, setTriple] = useControl(props.triple, false, props.onTripleChange)
  const [specialMode, setSpecial] = useControl(props.special, false, props.onSpecialChange)
  const special = name === 'celery' && specialMode
  const [sound, setSound] = useControl(props.sound, false, props.onSoundChange)
  const {settings, change} = usePlayerSettings(name, props)
  const {speed, loopLength, volume} = settings
  const label = labels[name]
  const title = special ? 'Celery Man · 4d3d3d3' : label
  const index = sequenceNames.indexOf(name)
  const {dance, closeup, music} = props.sources?.[name] ?? sequenceSources[name]
  const audio = useRef<HTMLAudioElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [error, setError] = useState('')
  const [audioError, setAudioError] = useState(false)
  const visible = useVisibility(screen, title)
  const failed = !special && error === name
  const playing = mounted && !paused && visible && !failed
  const shots = triple ? [dance, dance, dance] : [closeup, dance]
  // Avoid serializing base64 recordings into server-rendered HTML.
  const url = (src: string) => !mounted && src.startsWith('data:') ? undefined : src

  useEffect(() => {
    setPaused(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
    setMounted(true)
  }, [])

  // Explicitly engaging the dance via the terminal or button resumes playback.
  const previouslySpecial = useRef(special)
  useEffect(() => {
    if (special && !previouslySpecial.current) setPaused(false)
    previouslySpecial.current = special
  }, [special])

  useEffect(() => {
    if (!playing || special) return
    const videos = Array.from(screen.current!.querySelectorAll('video'))
    let live = true
    for (const video of videos) {
      video.muted = true
      video.play().catch(err => {
        if (!live || err.name === 'AbortError') return
        if (err.name === 'NotAllowedError') setPaused(true)
        else setError(name)
      })
    }
    return () => {
      live = false
      videos.forEach(video => video.pause())
    }
  }, [playing, special, triple, name, dance, closeup])

  // Changing a slider shouldn't pause the player or restart the music.
  useEffect(() => {
    if (special) return
    const videos = screen.current!.querySelectorAll('video')
    for (const video of videos) video.playbackRate = speed
  }, [speed, mounted, special, triple, name, failed, dance, closeup])

  // Native looping handles complete clips. Short cuts need finer timing than
  // timeupdate, especially Oyster's half-second dance. Each angle uses its own duration.
  useEffect(() => {
    if (failed || special || (!triple && loopLength === 100)) return
    const videos = screen.current!.querySelectorAll('video')
    let frame = 0
    function sync() {
      const lead = videos[0]
      for (const video of videos) {
        if (video.readyState < 2 || video.seeking) continue
        if (triple && video !== lead) {
          if (Math.abs(video.currentTime - lead.currentTime) > .075) video.currentTime = lead.currentTime
        } else if (loopLength < 100 && video.currentTime >= video.duration * loopLength / 100) {
          video.currentTime = 0
        }
      }
      if (playing) frame = requestAnimationFrame(sync)
    }
    sync()
    return () => cancelAnimationFrame(frame)
  }, [playing, name, special, triple, loopLength, failed, dance, closeup])

  // Keep one music track for all camera views. The callback may change
  // during playback, so keep the latest function without restarting audio.
  const mute = useRef(setSound)
  useBrowserLayout(() => {
    mute.current = setSound
    audio.current!.volume = volume / 100
  })
  useBrowserLayout(() => {
    if (!sound || !playing) return
    const track = audio.current!
    let live = true
    setAudioError(false)
    track.play().catch(err => {
      if (live && err.name !== 'AbortError') {
        setAudioError(true)
        mute.current(false)
      }
    })
    return () => {
      live = false
      track.pause()
    }
  }, [playing, sound, music])

  function update(key: keyof Settings, value: number) {
    change(key, value)
    if (key === 'speed') props.onSpeedChange?.(value)
    if (key === 'loopLength') props.onLoopLengthChange?.(value)
    if (key === 'volume') {
      props.onVolumeChange?.(value)
      if ((value > 0) !== sound) setSound(value > 0)
    }
  }

  function select(next: SequenceName) {
    if (special) setSpecial(false)
    if (triple) setTriple(false)
    changeName(next)
  }

  const playLabel = paused ? 'Play sequence' : 'Pause sequence'
  const audible = sound && volume > 0
  const soundLabel = audible ? 'Mute music' : 'Play music'
  return <>
    <audio ref={audio} loop preload="none" src={url(music)} />
    <Window key={title} active title={title} icon="film" className={'cm-preview-window ' + (props.className ?? '')}
      collapsible onClose={props.onClose}>
      <div className="cm-sequence-screen" ref={screen}>
        {failed ? <div className="cm-clip-error" role="alert">
          <PixelIcon name="warning"/> Unable to load {label}.
          <Button onClick={() => setError('')}>Retry</Button>
        </div> : special ? <MediaFrame className="cm-picture cm-special" scanlines={props.scanlines ?? true}>
          <DanceFigure name="celery" move="4d3d3d3" paused={!playing} speed={speed} loopLength={loopLength}
            style={{ width: 'auto', height: '100%', filter: 'contrast(' + (props.contrast ?? 100) + '%)' }}/>
        </MediaFrame> : <MediaFrame className={'cm-picture cm-' + name + (triple ? ' cm-triple' : '')}
          scanlines={props.scanlines ?? true}>
          {shots.map((clip, i) => <video key={i} muted playsInline loop preload="auto"
            aria-label={label + (clip === dance ? ' dancing' : ' close-up')}
            aria-hidden={triple && i > 0 ? true : undefined}
            style={{filter: 'contrast(' + (props.contrast ?? 100) + '%)'}}
            src={url(clip)} onLoadedMetadata={e => { e.currentTarget.playbackRate = speed }}
            onError={() => setError(name)} />)}
        </MediaFrame>}
      </div>
      <div className="cm-transport">
        <Button aria-label="Previous sequence" title="Previous sequence"
          onClick={() => select(sequenceNames[(index + 2) % 3])}><span className="cm-prev" aria-hidden/></Button>
        <Button aria-label={playLabel} title={playLabel} onClick={() => setPaused(!paused)} disabled={failed}>
          <span className={paused ? 'cm-play' : 'cm-pause'} aria-hidden/>
        </Button>
        <Button aria-label="Next sequence" title="Next sequence"
          onClick={() => select(sequenceNames[(index + 1) % 3])}><span className="cm-next" aria-hidden/></Button>
        <StatusBar><span className="cm-sequence-label">Sequence </span>0{index + 1} / 03</StatusBar>
        <Button aria-label={soundLabel} title={soundLabel} aria-pressed={audible} onClick={() => {
          if (!audible) {
            if (audio.current?.error) audio.current.load()
            setPaused(false)
            setAudioError(false)
          }
          if (!volume) update('volume', 40)
          else setSound(!sound)
        }}><PixelIcon name={audible ? 'speaker' : 'muted'} size={20}/><span className="cm-music-label">Music</span></Button>
        {name === 'celery'
          ? <Button aria-pressed={special} primary={special} title="Toggle Celery Man’s special dance"
              onClick={() => setSpecial(!special)}>4d3d3d3</Button>
          : <Button aria-pressed={triple} primary={triple} title="Toggle triple view"
              onClick={() => setTriple(!triple)}>Triple</Button>}
      </div>
      {props.showSliders !== false && <PlayerSliders settings={settings} change={update} />}
      {audioError && <span className="cm-music-error" role="status">Music unavailable. Tap the speaker to retry.</span>}
    </Window>
  </>
}
