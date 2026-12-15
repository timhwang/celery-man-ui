import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, MediaFrame, PixelIcon, StatusBar, Window } from '../src'

// Stream the existing cuts directly from the credited project. The package
// and the Pages deployment contain neither the footage nor the soundtrack.
const media = 'https://raw.githubusercontent.com/skluck/celery-man/4f74aebe1c9e5f416ce2226e4339b746982b0d76'

export const identities = [
  {value: 'celery', label: 'Celery Man', icon: 'celery', closeup: 'celery4', dance: 'celery2', start: 22},
  {value: 'oyster', label: 'Oyster', icon: 'oyster', closeup: 'oyster3', dance: 'oyster1', start: 40},
  {value: 'tayne', label: 'Tayne', icon: 'hat', note: 'BETA', closeup: 'tayne4', dance: 'tayne3', start: 60}
] as const

type PlayerProps = {
  index: number
  triple: boolean
  scanlines: boolean
  contrast: number
  sound: boolean
  setSound: (on: boolean) => void
  onChange: (index: number) => void
  onClose: () => void
  onTriple: () => void
}

export function SequencePlayer({index, triple, scanlines, contrast, sound, setSound, onChange, onClose, onTriple}: PlayerProps) {
  const {value, label, closeup, dance, start} = identities[index]
  const audio = useRef<HTMLAudioElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hidden, setHidden] = useState(document.hidden)
  const [error, setError] = useState('')
  const [audioError, setAudioError] = useState(false)
  const failed = value === error
  const playing = !paused && !hidden && !failed
  const shots = triple ? [dance, dance, dance] : [closeup, dance]

  // A collapsed window keeps its children mounted. Suspend both tracks,
  // preserving manual pause through a collapse or tab switch.
  useLayoutEffect(() => {
    const node = screen.current!
    const update = () => setHidden(document.hidden || !node.getClientRects().length)
    const observer = new ResizeObserver(update)
    observer.observe(node)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [value])

  useEffect(() => {
    const videos = Array.from(screen.current!.querySelectorAll('video'))
    if (!playing) return
    let live = true
    for (const video of videos) {
      video.muted = true
      video.play().catch(err => {
        if (!live || err.name === 'AbortError') return
        if (err.name === 'NotAllowedError') setPaused(true)
        else setError(value)
      })
    }
    return () => {
      live = false
      videos.forEach(video => video.pause())
    }
  }, [playing, triple, value])

  // One audio element survives sequence changes, even in triple view.
  // Start it from the sound toggle's synchronous React commit on mobile.
  useLayoutEffect(() => {
    const track = audio.current!
    if (!sound || !playing) return
    let live = true
    setAudioError(false)
    track.volume = 0.4
    track.play().catch(err => {
      if (live && err.name !== 'AbortError') {
        setAudioError(true)
        setSound(false)
      }
    })
    return () => {
      live = false
      track.pause()
    }
  }, [playing, sound, value, setSound])

  const toggle = () => setPaused(!paused)
  const playLabel = paused ? 'Play sequence' : 'Pause sequence'
  const soundLabel = sound ? 'Mute music' : 'Play music'
  return <>
    <audio ref={audio} loop preload="none" src={media + '/audio/' + value + '.mp3'} />
    <Window key={value} active title={label} icon="film" className="preview-window" collapsible onClose={onClose}>
      <div className="sequence-screen" ref={screen}>
        {failed ? <div className="clip-error" role="alert">
          <PixelIcon name="warning" /> Unable to load {label}.
          <Button onClick={() => setError('')}>Retry</Button>
          <a href={'https://www.youtube.com/watch?v=a8K6QUPmv8Q&t=' + start + 's'}>Watch the sketch ↗</a>
        </div> : <MediaFrame className={'picture ' + value + (triple ? ' triple' : '')} scanlines={scanlines}>
          {shots.map((clip, i) => <video key={clip + i} muted playsInline loop preload="auto"
            aria-label={label + (clip === dance ? ' dancing' : ' close-up')}
            aria-hidden={triple && i > 0 ? true : undefined}
            style={{filter: 'contrast(' + contrast + '%)'}}
            src={media + '/video/' + clip + '.mp4'}
            onError={() => setError(value)}
            onTimeUpdate={triple && i === 0 ? event => {
              const lead = event.currentTarget
              const copies = lead.parentElement!.querySelectorAll('video')
              for (const copy of copies) {
                if (copy !== lead && copy.readyState >= 2 && Math.abs(copy.currentTime - lead.currentTime) > .10) {
                  copy.currentTime = lead.currentTime
                }
              }
            } : undefined}
          />)}
        </MediaFrame>}
      </div>
      <div className="transport">
        <Button aria-label="Previous sequence" title="Previous sequence" onClick={() => onChange((index + 2) % 3)}>
          <span className="prev" aria-hidden/>
        </Button>
        <Button aria-label={playLabel} title={playLabel} onClick={toggle} disabled={failed}>
          <span className={paused ? 'play' : 'pause'} aria-hidden/>
        </Button>
        <Button aria-label="Next sequence" title="Next sequence" onClick={() => onChange((index + 1) % 3)}>
          <span className="next" aria-hidden/>
        </Button>
        <StatusBar><span className="sequence-label">Sequence </span>0{index + 1} / 03</StatusBar>
        <Button aria-label={soundLabel} title={soundLabel} aria-pressed={sound} onClick={() => {
          if (!sound) {
            if (audio.current?.error) audio.current.load()
            setPaused(false)
            setAudioError(false)
          }
          setSound(!sound)
        }}><PixelIcon name={sound ? 'speaker' : 'muted'} size={20}/><span className="music-label">Music</span></Button>
        <Button aria-pressed={triple} title="Toggle triple view" onClick={onTriple}>4d3d3d3</Button>
      </div>
      {audioError && <span className="music-error" role="status">Music unavailable. Tap the speaker to retry.</span>}
    </Window>
  </>
}
