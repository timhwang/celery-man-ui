import { Button, Checkbox, Dialog, Fieldset, Select, Slider } from '../src'
import { dancers, titles, type Scene } from './scene'
import type { Action } from './commands'

export const palette = {cyan:'#59c5d7', pink:'#ee9abd', purple:'#b8a6ef', blue:'#4774cf', black:'#171729', green:'#6bbe8b', orange:'#f29155'}
export const panels = {commands:'CINCO commands', controls:'Control Panel'}
export type Panel = keyof typeof panels
const examples = [
  ['Sequences', 'Load Celery Man', '4d3d3d3', 'Add Oyster', 'Print Oyster smiling', 'Hat wobble', 'Nude Tayne', 'Make three Taynes dance backwards'],
  ['Choreography', 'Raise Celery Man’s left arm and right leg', 'Make Oyster bow', 'Play everyone', 'Pause Tayne', 'Set his speed to half', 'Mirror Oyster'],
  ['Desktop', 'Put Oyster on the left and make him bigger', 'Turn the background purple', 'Scanlines off', 'Volume 20%', 'Music off', 'Clear desktop'],
  ['Script', 'Repeat', 'Previous', 'Next', 'Free play', 'Resume script', 'Restart'],
]

type Operate = (action: Action) => void
type ControlProps = {scene: Scene; act: Operate; audio: {sound: boolean; toggleSound: () => void}}
function Controls({ scene, act, audio }: ControlProps) {
  const id = scene.active, a = scene.actors[id]
  return <>
    <Fieldset legend="Sequence">
      <div className="switches">{dancers.map(name =>
        <Button key={name} primary={name === id} onClick={() => act({kind:'focus', who:name})}>{titles[name]}</Button>)}</div>
      <label className="setting">Speed <Slider aria-label="Speed" min={.25} max={3} step={.05} value={a.speed}
        onChange={e => act({kind:'speed',amount:e.target.valueAsNumber})}/><b>{a.speed}×</b></label>
      <label className="setting">Size <Slider aria-label="Size" min={.5} max={1.6} step={.05} value={a.size}
        onChange={e => act({kind:'size',amount:e.target.valueAsNumber})}/><b>{Math.round(a.size*100)}%</b></label>
      <div className="switches">
        <Checkbox label="Paused" checked={a.paused} onChange={() => act({kind:a.paused?'play':'pause'})}/>
        <Checkbox label="Reverse" checked={a.reverse} onChange={() => act({kind:'reverse'})}/>
        <Checkbox label="Mirror" checked={a.mirrored} onChange={() => act({kind:'mirror'})}/>
        <Checkbox label="Triple" checked={a.copies===3} onChange={() => act({kind:'triple'})}/>
      </div>
      <div className="switches">{['left','up','center','down','right'].map(value =>
        <Button key={value} onClick={() => act({kind:'move',value})}>{value}</Button>)}</div>
      <div className="switches">
        <Button onClick={() => act({kind:'dance'})}>Dance</Button>
        <Button onClick={() => act({kind:'pose',value:'arms'})}>Arms up</Button>
        <Button onClick={() => act({kind:'print'})}>Print</Button>
        {id === 'celery' && <Button aria-pressed={a.special} onClick={() => act({kind:'special'})}>4d3d3d3</Button>}
        {id === 'tayne' && <Button aria-pressed={a.wobble} onClick={() => act({kind:'wobble'})}>Hat wobble</Button>}
      </div>
    </Fieldset>
    <Fieldset legend="Desktop">
      <div className="switches">
        <Select aria-label="Desktop color" value={scene.color} onChange={e => act({kind:'color',value:e.target.value})}>
          {Object.keys(palette).map(color => <option key={color}>{color}</option>)}
        </Select>
        <Checkbox label="Scanlines" checked={scene.lines} onChange={() => act({kind:'scanlines'})}/>
        <Checkbox label="Music" checked={scene.music} onChange={() => act({kind:'music'})}/>
        <Checkbox label="Mute sound" checked={!audio.sound} onChange={audio.toggleSound}/>
      </div>
      <label className="setting">Volume <Slider aria-label="Music volume" min={0} max={100} value={Math.round(scene.volume*100)}
        onChange={e => act({kind:'volume',amount:e.target.valueAsNumber/100})}/><b>{Math.round(scene.volume*100)}%</b></label>
    </Fieldset>
  </>
}

export function Panels({ panel, close, send, scene, act, audio }: ControlProps & {
  panel: Panel; close: () => void; send: (line: string) => void
}) {
  return <Dialog title={panels[panel]} open onClose={close} className="panel">
    {panel === 'controls' ? <Controls scene={scene} act={act} audio={audio}/> :
      <>
        <Fieldset legend="Skydive briefing" className="briefing">
          <p>I’m playing Paul. When I read an italic line, type it into the CINCO terminal and press Enter.</p>
          <p>The Oyster printout opens a real print dialog. Wait for me to say <strong>“Print”</strong> separately before confirming.</p>
          <p>The Tayne exchange is scripted dialogue. To advance one line, type <strong>continue scene</strong> in the terminal and press Enter. The scene shows a missing footage error. No image is generated.</p>
        </Fieldset>
        <p>Say, type or select a command. Combine two with “and” or improvise between lines without losing your place.</p>
        {examples.map(([group,...phrases]) => <Fieldset key={group} legend={group}>
          <div className="switches">
            {phrases.map(text => <Button key={text} onClick={() => {close(); send(text)}}>{text}</Button>)}
          </div>
        </Fieldset>)}
      </>}
    <div className="panel-end"><Button onClick={close}>Done</Button></div>
  </Dialog>
}
