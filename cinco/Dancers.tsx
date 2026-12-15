import { useEffect, useRef } from 'react'
import {
  Button, DanceFigure, MediaFrame, PixelIcon, RiggedFigure, Window, engage4d3d3d3,
  samplePlayback, sequenceSources,
} from '../src'
import { useBeats } from '../src/RiggedFigure'
import { starterRoutine } from '../src/choreography'
import { dancers, titles, type Actor, type Scene } from './scene'
import { Printer } from './Printer'
import type { Dancer } from './commands'

export const icons = { celery: 'celery', oyster: 'oyster', tayne: 'hat' } as const
const routines = { celery: starterRoutine('celery'), oyster: starterRoutine('oyster'), tayne: starterRoutine('tayne'), special: engage4d3d3d3() }

function Portrait({ name, actor }: {name: Dancer; actor: Actor}) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current!
    video.playbackRate = actor.speed
    if (actor.paused) video.pause()
    else video.play().catch(() => {})
  }, [actor.speed, actor.paused, name])
  return <MediaFrame className="portrait">
    <video ref={ref} muted loop playsInline src={sequenceSources[name].closeup} aria-label={titles[name] + ' close-up'}/>
  </MediaFrame>
}

// Named poses override individual joints. The rest of the body keeps dancing.
function Puppet({ name, actor }: {name: Dancer; actor: Actor}) {
  const routine = routines[actor.special && name === 'celery' ? 'special' : name]
  const beat = useBeats(!actor.paused, routine.bpm * actor.speed * (actor.reverse ? -1 : 1), 0)
  const pose = { ...samplePlayback(routine, beat), ...actor.pose }
  if (actor.wobble) pose.head = 29 * Math.sin(beat * Math.PI * 1.6)
  return <RiggedFigure name={name} pose={pose} style={{height:'100%',scale: actor.mirrored ? '-1 1' : undefined}}/>
}

export function Dancers({ scene, send }: {scene: Scene; send: (text: string) => void}) {
  const visible = dancers.filter(id => scene.actors[id].visible)
  if (!visible.length) return null
  return <div className="monitors" data-count={visible.length}>
    {visible.map(id => {
      const a = scene.actors[id]
      const move = a.special ? '4d3d3d3' : a.wobble ? 'Hat wobble' : a.copies === 3 ? '× 3' : ''
      return <Window key={id} active={id === scene.active} icon={icons[id]}
        className="monitor" title={titles[id] + (move ? ' • ' + move : '')}
        onClose={() => send('Close ' + titles[id])}>
        <div className="camera" data-name={id} data-lines={scene.lines}>
          {visible.length === 1 && a.copies === 1 && <Portrait name={id} actor={a}/>}
          <div className="floor" data-copies={a.copies}
            style={{transform:'translate('+a.x * 23+'%, '+a.y * 15+'%) scale('+a.size+')'}}>
            {Array.from({length:a.copies}, (_, i) => <div className="performer" key={i}>
              {a.wobble || a.pose ? <Puppet name={id} actor={a}/> :
                <DanceFigure name={id} move={a.special ? '4d3d3d3' : 'default'}
                  speed={a.speed} paused={a.paused} mirrored={a.mirrored} reverse={a.reverse}
                  style={{height:'100cqh', width:'auto', maxHeight:'var(--fit)'}}/>}
            </div>)}
          </div>
        </div>
        <div className="transport">
          <Button aria-label={(a.paused ? 'Play ' : 'Pause ') + titles[id]}
            onClick={() => send((a.paused ? 'Play ' : 'Pause ') + titles[id])}>{a.paused ? '▶' : 'Ⅱ'}</Button>
          <Button aria-label={'Mirror ' + titles[id]} aria-pressed={a.mirrored}
            onClick={() => send('Toggle mirror ' + titles[id])}>Flip</Button>
          <Button aria-label={'Select ' + titles[id]} aria-pressed={id === scene.active}
            onClick={() => send('Select ' + titles[id])}><PixelIcon name={id === scene.active && scene.music ? 'speaker' : 'muted'} size={17}/></Button>
          <b>{a.speed}×</b>
        </div>
      </Window>
    })}
  </div>
}

export function Notice({ scene, close, send, onPrintReturn }: {
  scene: Scene; close: () => void; send: (text: string) => void; onPrintReturn: (id: number) => void
}) {
  const kind = scene.overlay
  if (!kind || kind === 'intro' || kind === 'finale') return null
  if (kind === 'printer') return <Printer name={scene.active} request={scene.printRequest} close={close} onReturn={onPrintReturn}/>
  const title = {
    phone:'Incoming call', invite:'New sequence', warning:'Warning',
    beta:'Sequence found', repeat:'Voice recognition', crash:'System error', missing:'Nude Tayne',
  }[kind]
  const message = {
    phone:'Line 1 • Your wife', invite:'Tayne is ready to entertain you.', beta:'Beta sequence • Tayne',
    crash:'ERROR. BETA TAYNE. IMPROPER CODING.', missing:'ARCHIVAL FOOTAGE MISSING',
    warning:scene.message, repeat:scene.message,
  }[kind]
  return <Window title={title} active onClose={close} className={'notice ' + kind}
    icon={kind === 'beta' || kind === 'invite' ? 'hat' : 'warning'}>
    <div className="notice-text"><PixelIcon name={(kind === 'beta' || kind === 'invite') ? 'hat' : kind === 'phone' ? 'computer' : 'warning'} size={48}/>
      <span role={kind === 'missing' ? 'alert' : undefined}>{message}</span>
    </div>
    <div className="notice-actions">
      {kind === 'phone' && <><Button onClick={() => send('Answer the phone')}>Answer</Button><Button primary onClick={() => send('I’ll get it later.')}>Hold</Button></>}
      {kind === 'warning' && <Button primary onClick={() => send('Mm-hmm.')}>Yes</Button>}
      {kind === 'beta' && <Button primary onClick={() => send('All right.')}>Load Tayne</Button>}
      {kind === 'crash' && <Button primary onClick={() => send('Restart')}>Reboot</Button>}
      {kind !== 'phone' && <Button onClick={close}>{kind === 'warning' ? 'Cancel' : 'OK'}</Button>}
    </div>
  </Window>
}
