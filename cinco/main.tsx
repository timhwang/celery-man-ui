import { StrictMode, useEffect, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { Button, Desktop, IdentityScan, MediaFrame, PixelIcon, Shortcut, Window } from '../src'
import { Dancers, icons, Notice } from './Dancers'
import { palette, Panels, type Panel } from './Panels'
import { commands, type Action } from './commands'
import { boot, dancers, run, script, titles } from './scene'
import { TayneFinale } from './TayneFinale'
import { useAudio } from './useAudio'
import '@fontsource/jersey-10/latin-400.css'
import '@fontsource/vt323/latin-400.css'
import '../src/styles.css'
import './os.css'

const printHint = 'When the print dialog opens, check the printer. Tell Skydive “Print” or choose Cancel.'

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return <time>{time.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</time>
}

function Computer() {
  const [scene, setScene] = useState(boot)
  const [panel, setPanel] = useState<Panel>()
  const [text, setText] = useState('')
  const [returnedPrint, setReturnedPrint] = useState<number>()
  const audio = useAudio(scene)
  function send(input: string) {
    const line = input.trim()
    if (!line) return
    audio.unlock()
    const actions = commands(line)
    setScene(s => run(s,line,actions))
    setText('')
  }
  function act(action: Action) {
    audio.unlock()
    setScene(s => run(s,'',[action]))
  }
  const { step, free, overlay, message, cue } = scene
  const next = script[step]
  const intro = overlay === 'intro'
  const printing = overlay === 'printer' && scene.printRequest !== undefined && scene.printRequest !== returnedPrint
  const promptedCue = free || printing ? undefined : next?.cue
  const archiveLine = promptedCue === 'repeat' || promptedCue === 'warning'
  const error = audio.error
  const close = () => setScene(s => ({...s,overlay:undefined,printRequest:undefined}))
  const line = free ? 'What would you like to try, Paul?' : next?.line ?? 'We have important work to do.'
  const heading = free ? 'Free play' : !next ? 'End of scene' : 'Your Line'
  useEffect(() => { if (scene.help) setPanel('commands') }, [scene.help, scene.serial])

  return <Desktop className="cinco" scanlines={scene.lines}
    style={{'--cm-bg':palette[scene.color as keyof typeof palette]} as CSSProperties}>
    <header className="menu">
      <a href="../" title="Back to CeleryUI" aria-label="CINCO • Back to CeleryUI"><PixelIcon name="computer" size={28}/><strong>CINCO</strong></a>
      <button onClick={() => setPanel('commands')}>Commands</button>
      <button onClick={() => setPanel('controls')}>Controls</button>
      <button className="wide" aria-pressed={free} onClick={() => act({kind:free?'script':'freestyle'})}>{free?'Resume script':'Free play'}</button>
      <button className="wide" onClick={() => act({kind:'restart'})}>Restart</button>
      <button className="sound" aria-label={audio.sound ? 'Mute sound' : 'Enable sound'} onClick={audio.toggleSound}>
        <PixelIcon name={audio.sound ? 'speaker' : 'muted'} size={22}/>
      </button>
      <Clock/>
    </header>
    <main className="desk" aria-label="CINCO desktop">
      {overlay === 'finale' ? <TayneFinale/> : <>
        <nav aria-label="Shortcuts">
          {dancers.map(id => <Shortcut key={id} icon={icons[id]} onClick={() => send((id === 'celery' && !step ? 'Load ' : 'Add ') + titles[id])}>{titles[id]}</Shortcut>)}
          <Shortcut icon="document" onClick={() => send('Print ' + titles[scene.active])}>Print</Shortcut>
          <Shortcut icon="trash" onClick={() => act({kind:'clear'})}>Clear</Shortcut>
        </nav>
        <div className="workspace">
          <div className="screen">
            {intro ? <Window title="CINCO Identity Generator 2.5" icon="computer" active className="identity" onClose={close}>
              <MediaFrame scanlines={scene.lines}><IdentityScan aria-label="Computer wireframe face"/></MediaFrame>
              <div className="login"><span><i/> Paul</span>
                <Button onClick={() => {
                  if (scene.cue === 'hello') audio.replay()
                  else { audio.unlock(); setScene(s => ({ ...s, cue:'hello', message:boot().message, serial:s.serial+1 })) }
                }}><PixelIcon name="speaker" size={17}/>{audio.speaking ? 'Speaking…' : 'Play greeting'}</Button>
              </div>
            </Window> : <Dancers scene={scene} send={send}/>}
            {!intro && !overlay && !dancers.some(id => scene.actors[id].visible) &&
              <Button onClick={() => setPanel('commands')}><PixelIcon name="terminal" size={24}/>Open commands</Button>}
            <Notice scene={scene} close={close} send={send} onPrintReturn={setReturnedPrint}/>
          </div>
          <Window title="Paul’s Computer" icon="terminal" className="console" active={!intro}>
            <div className="terminal">
              <div className="reply" aria-live="polite"><span>{message}</span>
                {cue && <button className="replay" aria-label="Replay reply" title="Replay reply" onClick={audio.replay}><PixelIcon name="speaker" size={21}/></button>}
              </div>
              <form onSubmit={e => { e.preventDefault(); send(text) }}>
                <span aria-hidden="true">&gt;</span>
                <input aria-label="CINCO command" autoComplete="off" spellCheck={false} maxLength={280} value={text}
                  placeholder="Type a line or command" onChange={e => setText(e.target.value)}/>
                <Button type="submit">Run</Button>
              </form>
            </div>
          </Window>
        </div>
      </>}
    </main>
    <footer className="cue">
      {!free && <div className="track" aria-hidden="true"><i style={{width:step/script.length*100+'%'}}/></div>}
      <div className="prompt" aria-live="polite" aria-atomic="true">
        <div className="count">{printing ? 'Print Manager' : heading}</div>
        <em>{printing ? printHint : line}</em>
        {promptedCue === 'print' && <div className="stage-note">{printHint}</div>}
        {(archiveLine || promptedCue === 'reveal') && <div className="stage-note">Scripted dialogue only. No image is generated.</div>}
        {error && <div className="error" role="alert">{error}</div>}
      </div>
      {archiveLine && <button className="perform" onClick={() => send('Continue scene')}>Continue scene</button>}
      {free && <button className="perform" onClick={() => act({kind:'script'})}>Resume script</button>}
      {!free && !next && <button className="perform" onClick={() => act({kind:'restart'})}>Play again</button>}
    </footer>
    {panel && <Panels panel={panel} close={() => setPanel(undefined)} send={send} scene={scene}
      act={action => { if (action.kind === 'print') setPanel(undefined); act(action) }}/>}
  </Desktop>
}

createRoot(document.getElementById('root')!).render(<StrictMode><Computer/></StrictMode>)
