import { useEffect, useState } from 'react'
import { Button, Checkbox, IdentityScan, MediaFrame, PixelIcon, Progress, SequenceList, Slider, StatusBar, Terminal, Window } from '../src'
import celery from './art/celery-man.jpg'
import oyster from './art/oyster.jpg'
import tayne from './art/tayne.jpg'

const identities = [
  { value: 'celery', label: 'Celery Man', icon: 'celery', image: celery, alt: 'A shiny silver suit against hot pink' },
  { value: 'oyster', label: 'Oyster', icon: 'oyster', image: oyster, alt: 'A red flame beanie and a studded choker' },
  { value: 'tayne', label: 'Tayne', icon: 'hat', note: 'BETA', image: tayne, alt: 'A black hat, sunglasses and a baroque gold shirt' }
] as const
const welcome = ['Good morning, Paul.', 'Celery Man loaded.']
const pad = (n: number) => String(n).padStart(2, '0')

export function Showcase({scanlines, setScanlines}: {scanlines: boolean; setScanlines: (on: boolean) => void}) {
  const [index, setIndex] = useState(0)
  const [triple, setTriple] = useState(false)
  const [contrast, setContrast] = useState(100)
  const [lines, setLines] = useState(welcome)
  const [visible, setVisible] = useState(true)
  const [progress, setProgress] = useState(100)
  const [generation, setGeneration] = useState(0)
  const identity = identities[index]

  function log(...message: string[]) {
    setLines(prev => [...prev, ...message].slice(-50))
  }
  function loadSequence(i: number) {
    setVisible(true)
    setIndex(i)
    log(identities[i].label + ' loaded.')
  }
  function engage(status: boolean) {
    setTriple(status)
    setVisible(true)
    log('4d3d3d3 ' + (status ? 'engaged.' : 'disengaged.'))
  }
  function reset() {
    setScanlines(true)
    setTriple(false)
    setContrast(100)
    log('Display reset.')
  }
  useEffect(() => {
    if (!generation) return
    let n = 0
    const timer = window.setInterval(() => {
      n += 10
      setProgress(n)
      if (n === 100) window.clearInterval(timer)
    }, 90)
    return () => window.clearInterval(timer)
  }, [generation])
  function generate() {
    setProgress(0)
    setGeneration(n => n + 1)
    loadSequence((index + 1) % identities.length)
  }
  function command(text: string) {
    const q = text.toLowerCase()
    log('> ' + text)
    const i = identities.findIndex(x => q.includes(x.value))
    if (i >= 0) loadSequence(i)
    else if (q === 'clear') setLines([])
    else if (q.includes('4d3d3d3')) engage(!triple)
    else if (q === 'reset') reset()
    else if (q === 'generate') generate()
    else if (q === 'help') log('celery, oyster, tayne, 4d3d3d3, generate, reset, clear')
    else if (q.includes('hat wobble')) log('Hat wobble requires a moving picture, Paul.')
    else log('Try typing “help”, Paul.')
  }
  return <section aria-label="Interactive CINCO desktop" className="showcase">
    <div className="side left-stack">
      <Window title="Sequences" icon="folder" collapsible className="list-window">
        <SequenceList items={identities} value={identity.value}
          onValueChange={key => loadSequence(identities.findIndex(x => x.value === key))} />
        <StatusBar><span>3 items</span><span>1 selected</span></StatusBar>
      </Window>
      <Window title="CINCO ID" icon="computer" collapsible className="id-window">
        <MediaFrame scanlines={scanlines}><IdentityScan /></MediaFrame>
        <div className="id-text">Identity Generator 2.5</div>
        <div className="id-generate">
          <Progress aria-label="Identity generation" value={progress} />
          <Button disabled={progress !== 100} onClick={generate}>{progress === 100 ? 'Generate' : 'Wait…'}</Button>
        </div>
      </Window>
    </div>
    <div className="monitor">
      {visible ? <Window key={identity.value} active title={identity.label} icon="film" className="preview-window" collapsible
        onClose={() => {setVisible(false); log('Sequence closed.')}}>
        <MediaFrame className={'picture' + (triple ? ' triple' : '')} scanlines={scanlines}>
          {Array.from({length: triple ? 3 : 1}, (_, n) =>
            <img key={n} style={{filter: 'contrast(' + contrast + '%)'}} src={identity.image}
              alt={n === 0 ? identity.label + '. ' + identity.alt : ''} />)}
        </MediaFrame>
        <div className="transport">
          <Button aria-label="Previous sequence" title="Previous sequence" onClick={() => loadSequence((index + 2) % 3)}>
            <span className="prev" aria-hidden/>
          </Button>
          <Button aria-label="Next sequence" title="Next sequence" onClick={() => loadSequence((index + 1) % 3)}>
            <span className="next" aria-hidden/>
          </Button>
          <StatusBar>Sequence {pad(index + 1)} / 03</StatusBar>
          <Button aria-pressed={triple} title="Toggle triple view" onClick={() => engage(!triple)}>4d3d3d3</Button>
        </div>
      </Window> : <Button onClick={() => loadSequence(index)}>
        <PixelIcon name="film" size={24} />Reopen {identity.label}</Button>}
    </div>
    <div className="side right-stack">
      <Window title="Paul’s COMPUTER" icon="terminal" collapsible className="terminal-window">
        <Terminal lines={lines} onCommand={command} commandLabel="Enter a command or type help" />
        <StatusBar><span className="drive"><PixelIcon name="disk" size={16}/>C:&#92;</span>
          <button className="help" onClick={() => command('help')}>Help</button></StatusBar>
      </Window>
      <Window title="Control Panel" icon="palette" collapsible className="control-window">
        <div className="settings">
          <label className="contrast">Contrast <output>{contrast}%</output>
            <Slider aria-label="Contrast" min={50} max={150} value={contrast} onChange={e => setContrast(+e.target.value)}/>
          </label>
          <Checkbox label="Scanlines" checked={scanlines} onChange={e => setScanlines(e.target.checked)}/>
          <div className="control-bottom">
            <Checkbox label="4d3d3d3" checked={triple} onChange={e => engage(e.target.checked)}/>
            <Button onClick={reset}>Reset</Button>
          </div>
        </div>
      </Window>
    </div>
  </section>
}
