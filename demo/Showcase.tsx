import { useEffect, useState } from 'react'
import { Button, Checkbox, IdentityScan, MediaFrame, PixelIcon, Progress, SequenceList, Slider, StatusBar, Terminal, Window } from '../src'
import { SequencePlayer, sequenceNames } from '../src'
import { PlayerSliders, usePlayerSettings } from '../src/playerSettings'

const identities = [
  {value: 'celery', label: 'Celery Man', icon: 'celery'},
  {value: 'oyster', label: 'Oyster', icon: 'oyster'},
  {value: 'tayne', label: 'Tayne', icon: 'hat', note: 'BETA'}
] as const

const welcome = ['Good morning, Paul.', 'Celery Man loaded.']

export function Showcase({scanlines, setScanlines, sound, setSound}: {
  scanlines: boolean; setScanlines: (on: boolean) => void
  sound: boolean; setSound: (on: boolean) => void
}) {
  const [index, setIndex] = useState(0)
  const [triple, setTriple] = useState(false)
  const [special, setSpecial] = useState(false)
  const [contrast, setContrast] = useState(100)
  const [lines, setLines] = useState(welcome)
  const [visible, setVisible] = useState(true)
  const [progress, setProgress] = useState(100)
  const [generation, setGeneration] = useState(0)
  const identity = identities[index]
  const controls = usePlayerSettings(identity.value)

  function log(...message: string[]) {
    setLines(prev => [...prev, ...message].slice(-50))
  }
  function loadSequence(i: number) {
    setVisible(true)
    setSpecial(false)
    setTriple(false)
    setIndex(i)
    log(identities[i].label + ' loaded.')
  }
  function engage(status: boolean) {
    if (status) setIndex(0)
    setSpecial(status)
    setTriple(false)
    setVisible(true)
    log('4d3d3d3 ' + (status ? 'engaged.' : 'disengaged.'))
  }
  function tripleView(status: boolean) {
    setSpecial(false)
    setTriple(status)
    setVisible(true)
    log('Triple view ' + (status ? 'on.' : 'off.'))
  }
  function reset() {
    setScanlines(true)
    setTriple(false)
    setSpecial(false)
    setContrast(100)
    controls.reset()
    log(identity.label + ' settings reset.')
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
    if (q.includes('4d3d3d3')) engage(!special || !visible)
    else if (i >= 0) loadSequence(i)
    else if (q === 'clear') setLines([])
    else if (q === 'triple') tripleView(!triple)
    else if (q === 'reset') reset()
    else if (q === 'generate') generate()
    else if (q === 'help') log('celery, oyster, tayne, hat wobble, 4d3d3d3, triple, generate, reset, clear')
    else if (q.includes('hat wobble')) loadSequence(2)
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
      {visible ? <SequencePlayer sequence={identity.value} scanlines={scanlines} sound={sound} onSoundChange={setSound}
        special={special} onSpecialChange={engage} triple={triple} onTripleChange={tripleView}
        contrast={contrast} onSequenceChange={name => loadSequence(sequenceNames.indexOf(name))}
        showSliders={false} {...controls.settings} onVolumeChange={value => controls.change('volume', value)}
        onClose={() => {setVisible(false); log('Sequence closed.')}} /> : <Button onClick={() => loadSequence(index)}>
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
          <PlayerSliders settings={controls.settings} change={(key, value) => {
            controls.change(key, value)
            if (key === 'volume') setSound(value > 0)
          }}/>
          <div className="cm-player-sliders">
            <label>
              <span>Contrast</span>
              <Slider aria-label="Contrast" min={50} max={150} value={contrast} onChange={e => setContrast(+e.target.value)}/>
              <output>{contrast}%</output>
            </label>
          </div>
          <div className="control-bottom">
            <Checkbox label="Scanlines" checked={scanlines} onChange={e => setScanlines(e.target.checked)}/>
            <Button onClick={reset}>Reset</Button>
          </div>
        </div>
      </Window>
    </div>
  </section>
}
