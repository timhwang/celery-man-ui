import { useState } from 'react'
import {
  Button, Checkbox, DanceFigure, DanceSequencer, Desktop, Dialog, Fieldset, FigureStage,
  IdentityScan, Input, MediaFrame, PixelIcon, Progress, Radio, RiggedFigure, RoutinePlayer,
  Select, SequenceList, SequencePlayer, Shortcut, Slider, StatusBar, Terminal, Window,
  engage4d3d3d3, neutralPose,
} from '../src'

export function WindowExample() {
  const [open, setOpen] = useState(true)
  return open ? (
    <Window title="CINCO ID" icon="computer" active collapsible
      onClose={() => setOpen(false)}>
      <IdentityScan style={{display: 'block'}} />
      <StatusBar>Identity Generator 2.5</StatusBar>
    </Window>
  ) : <Button onClick={() => setOpen(true)}>Reopen window</Button>
}

export function DesktopExample() {
  const [lines, setLines] = useState(true)
  return (
    <Desktop theme="grape" scanlines={lines} style={{padding: 24}}>
      <Window title="Display" icon="palette">
        <Checkbox label="Scanlines" checked={lines}
          onChange={e => setLines(e.target.checked)} />
      </Window>
    </Desktop>
  )
}

export function DialogExample() {
  const [open, setOpen] = useState(false)
  return <>
    <Button onClick={() => setOpen(true)}>Load identity</Button>
    <Dialog title="CINCO ID" open={open} onClose={() => setOpen(false)}>
      <div style={{padding: 20}}>
        <PixelIcon name="info" />
        <p>Tayne is still in beta.</p>
        <Button primary onClick={() => setOpen(false)}>OK</Button>
      </div>
    </Dialog>
  </>
}

export function ShortcutExample() {
  const [open, setOpen] = useState(false)
  return (
    <Desktop style={{padding: 20}}>
      <Shortcut icon="folder" onClick={() => setOpen(true)}>
        Sequences
      </Shortcut>
      {open && <Window title="Sequences" onClose={() => setOpen(false)}>
        <StatusBar>Celery Man, Oyster, Tayne</StatusBar>
      </Window>}
    </Desktop>
  )
}

export function ButtonExample() {
  const [on, setOn] = useState(false)
  return <Button primary aria-pressed={on} onClick={() => setOn(!on)}>
    {on ? 'Disengage' : 'Engage'} 4d3d3d3
  </Button>
}

export function CheckboxExample() {
  return <Checkbox defaultChecked label="Scanlines" />
}

export function RadioExample() {
  return <Fieldset legend="Output">
    <Radio name="output" label="Screen" defaultChecked />{' '}
    <Radio name="output" label="Printer" />
  </Fieldset>
}

export function InputExample() {
  return <label>Operator <Input defaultValue="Paul" /></label>
}

export function SelectExample() {
  return <Select aria-label="Identity" defaultValue="Oyster">
    <option>Celery Man</option>
    <option>Oyster</option>
    <option>Tayne</option>
  </Select>
}

export function SliderExample() {
  const [value, setValue] = useState(70)
  return <label>Contrast {value}%
    <Slider min={0} max={100} value={value}
      onChange={e => setValue(+e.target.value)} />
  </label>
}

export function FieldsetExample() {
  return <Fieldset legend="Sequence options">
    <Checkbox label="Print still" />{' '}
    <Checkbox label="Save copy" defaultChecked />
  </Fieldset>
}

export function TerminalExample() {
  const [lines, setLines] = useState(['Good morning, Paul.'])
  return <Terminal lines={lines} style={{height: 160}}
    onCommand={text => setLines(old => [...old, '> ' + text, 'Yes, Paul.'])} />
}

export function ProgressExample() {
  const [amount, setAmount] = useState(65)
  return <>
    <Progress value={amount} aria-label="Loading" />
    <Slider aria-label="Set progress" value={amount}
      onChange={e => setAmount(+e.target.value)} />
  </>
}

export function StatusBarExample() {
  return <StatusBar><span>Drive C</span><span>3 items</span></StatusBar>
}

export function MediaFrameExample() {
  const [scan, setScan] = useState(true)
  return <>
    <MediaFrame scanlines={scan}><IdentityScan /></MediaFrame>
    <Checkbox label="Scanlines" checked={scan}
      onChange={e => setScan(e.target.checked)} />
  </>
}

export function IdentityScanExample() {
  return <IdentityScan role="img" aria-label="CINCO wireframe portrait" />
}

export function PixelIconExample() {
  return <PixelIcon name="celery" size={60} title="Celery" />
}

export function DanceSequencerExample() {
  return <DanceSequencer storageKey="celeryui.routines.v1" />
}

export function RiggedFigureExample() {
  const [pose, setPose] = useState(neutralPose)
  return <>
    <RiggedFigure name="tayne" pose={pose} onPoseChange={setPose} />
    <Button onClick={() => setPose(neutralPose)}>Reset pose</Button>
  </>
}

export function RoutinePlayerExample() {
  const [routine, setRoutine] = useState(engage4d3d3d3)
  return <>
    <RoutinePlayer routine={routine} />
    <label>Tempo {routine.bpm} BPM
      <Slider min={40} max={240} value={routine.bpm}
        onChange={e => setRoutine({ ...routine, bpm: e.target.valueAsNumber })} />
    </label>
  </>
}

export function FigureStageExample() {
  return <FigureStage />
}

export function DanceFigureExample() {
  const [speed, setSpeed] = useState(1)
  return <>
    <DanceFigure name="tayne" speed={speed} style={{ width: 220 }}/>
    <label style={{ display: 'block' }}>Speed {speed}×
      <Slider min={0} max={2} step={0.05} value={speed}
        onChange={event => setSpeed(event.target.valueAsNumber)}/>
    </label>
  </>
}

export function SequencePlayerExample() {
  return <SequencePlayer defaultSequence="tayne" />
}

export function SequenceListExample() {
  const [value, setValue] = useState('celery')
  return <SequenceList value={value} onValueChange={setValue} items={[
    { value: 'celery', label: 'Celery Man', icon: 'celery' },
    { value: 'oyster', label: 'Oyster', icon: 'oyster' },
    { value: 'tayne', label: 'Tayne', icon: 'hat', note: 'BETA' }
  ]} />
}

export function ComputerExample() {
  const [name, setName] = useState('Paul')
  const [lines, setLines] = useState(['Good morning, Paul.'])
  return <Desktop scanlines style={{padding: 20}}>
    <Window active title={name + '’s COMPUTER'} icon="terminal" collapsible>
      <Terminal lines={lines} style={{height: 140}}
        onCommand={text => {
          setName(text)
          setLines(prev => [...prev, 'Good morning, ' + text + '.'])
        }} />
      <StatusBar>Type your name and press Enter</StatusBar>
    </Window>
  </Desktop>
}

export function GeneratorExample() {
  const [step, setStep] = useState(1)
  const names = ['Celery Man', 'Oyster', 'Tayne']
  return <Window title="CINCO Identity Generator 2.5" active>
    <MediaFrame scanlines><IdentityScan /></MediaFrame>
    <Progress value={step} max={3} aria-label="Identity number" />
    <StatusBar>
      {names[step - 1]}
      <Button onClick={() => setStep(step % 3 + 1)}>Next</Button>
    </StatusBar>
  </Window>
}
