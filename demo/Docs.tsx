import { useEffect, useRef, useState } from 'react'
import { Button, DanceSequencer, Dialog, FigureStage, Input, PixelIcon, Window, iconNames, type IconName } from '../src'
import * as examples from './examples'
import source from './examples.tsx?raw'

export const repo = 'https://github.com/timhwang/celery-man-ui'
const install = 'npm install ' + repo + '/releases/download/v0.5.0/celery-man-ui-0.5.0.tgz'
const controlledExample = `import { useState } from 'react'
import { SequencePlayer, Slider } from 'celery-man-ui'
import 'celery-man-ui/styles.css'

export function DanceSpeed() {
  const [speed, setSpeed] = useState(1)
  return <>
    <SequencePlayer speed={speed} showSliders={false} />
    <label>Speed {speed}×
      <Slider min={0.25} max={2} step={0.05} value={speed}
        onChange={event => setSpeed(event.target.valueAsNumber)} />
    </label>
  </>
}`
const guides = {
  Installation: 'Add CeleryUI to a React 18 or 19 project.',
  Theming: 'Use a built-in palette or choose your own desktop colors.'
}
const components = {
  Window: 'Frame a panel with a title bar. Set collapsible to enable the arrow and double-click shortcut. Pass onClose to show Close.',
  Desktop: 'Set theme to classic, grape or mono. The scanlines switch textures the background without covering text or controls.',
  Dialog: 'Use open and onClose to control a native modal dialog. Press Escape or click the backdrop to dismiss it.',
  Shortcut: 'Pair a pixel icon with a button label. Pass an icon name and use onClick to open a window.',
  Terminal: 'Supply lines of plain text. Add onCommand to display a prompt and receive input when the user presses Enter. Try typing your name.',
  DanceSequencer: 'Select a pose in the filmstrip. Drag a hand or foot to bend the limb, an elbow or knee to swing it, or the hips to move the whole dancer. Use the sliders for fine adjustments.',
  FigureStage: 'Drag a dancer or use the arrow keys to move them. Pull the blue corner to resize. Move the Pose slider to hold a frame, then press Play to pick up the dance.',
  RiggedFigure: 'Drag the handles to pose Tayne. Each arm and leg moves independently. Left and right refer to the sides of your screen.',
  RoutinePlayer: 'Play a custom routine on a loop. This example uses an editable version of 4d3d3d3. Adjust the tempo to change how quickly Celery Man moves between poses.',
  DanceFigure: 'Place a transparent, looping dancer anywhere in your layout. Choose celery, oyster or tayne. Try the slider to change Tayne’s speed.',
  SequencePlayer: 'Choose Celery Man, Oyster or Tayne with the arrow buttons. Set the speed and loop length independently for each dancer. Click Music or move the volume slider to hear the selected track.',
  SequenceList: 'Pass items with unique values, a label and optional icon and note. Use the arrow keys to change the selection.',
  MediaFrame: 'Frame an image, SVG or video. Toggle the scanlines overlay without intercepting clicks on the content.',
  IdentityScan: 'A scalable wireframe portrait. Pass SVG attributes to set its dimensions or accessible name.',
  PixelIcon: 'Choose from 17 hand-drawn icons. Add a title or aria-label for meaningful artwork. Decorative icons are hidden from screen readers.',
  Button: 'Use primary for the main action. The native button defaults to type="button" and accepts a ref.',
  Checkbox: 'Wrap a native checkbox with a visible label. Use checked and onChange for a controlled value.',
  Radio: 'Give each option a label and use the same name for options in a group.',
  Input: 'Style a native text field. Pass type, placeholder and other input attributes directly.',
  Select: 'Pass option elements as children. The browser provides the menu and keyboard controls.',
  Slider: 'Adjust a numeric value with a native range input. Set min, max and step to change its scale.',
  Fieldset: 'Group related form controls under a legend. Set disabled to turn off the entire group.',
  Progress: 'Show a segmented meter. Values are clamped between zero and max, which defaults to 100. Give it an accessible name.',
  StatusBar: 'Place status text and actions along the bottom of a window. Its status role announces updates politely.'
}
const blocks = {
  Computer: 'A name prompt and a running greeting log inside a collapsible window.',
  Generator: 'A miniature identity picker that cycles through three names and updates a segmented meter.'
}
const descriptions: Record<string, string> = {...guides, ...components, ...blocks}
export const sections = {Docs: Object.keys(guides), Components: Object.keys(components), Blocks: Object.keys(blocks)}
export const pages = Object.keys(descriptions)
export const link = (page: string) => '#' + page.toLowerCase()
export const findPage = () => pages.find(name => link(name) === location.hash.toLowerCase()) ?? 'Overview'
const isStudio = (name: string) => name === 'DanceSequencer' || name === 'FigureStage'
export const category = (name: string) => isStudio(name) ? 'Studio' : Object.entries(sections).find(([,list]) => list.includes(name))?.[0] ?? 'Overview'
export const routes = {Overview: '#overview', Studio: '#dancesequencer', Components: '#window', Blocks: '#computer', Docs: '#installation'}

function Code({text, label = 'TSX'}: {text: string; label?: string}) {
  const [copied, setCopied] = useState('Copy')
  const code = useRef<HTMLElement>(null)
  useEffect(() => {
    if (copied === 'Copy') return
    const timer = setTimeout(() => setCopied('Copy'), 2600)
    return () => clearTimeout(timer)
  }, [copied])
  return <div className="code">
    <div>{label}<Button onClick={async () => {
      try {
        await navigator.clipboard.writeText(text)
        setCopied('Copied!')
      } catch {
        const range = document.createRange()
        range.selectNodeContents(code.current!)
        window.getSelection()?.removeAllRanges()
        window.getSelection()?.addRange(range)
        setCopied('Selected')
      }
    }}>{copied}</Button></div>
    <pre tabIndex={0}><code ref={code}>{text}</code></pre>
  </div>
}

// Build the copyable example from the exported function and its dependencies.
export function snippet(page: string) {
  const start = source.indexOf('export function ' + page + 'Example()')
  const body = source.slice(start, source.indexOf('\n}', start) + 2)
  const imports = Object.keys(components).filter(name => new RegExp('<' + name + '\\b').test(body))
  for (const helper of ['neutralPose', 'engage4d3d3d3']) {
    if (new RegExp('\\b' + helper + '\\b').test(body)) imports.push(helper)
  }
  const state = body.includes('useState') ? "import { useState } from 'react'\n" : ''
  return state + 'import { ' + imports.join(', ') + " } from 'celery-man-ui'\nimport 'celery-man-ui/styles.css'\n\n" + body
}

function Guide({page}: {page: string}) {
  if (page === 'Installation') return <>
    <h2>Install the package</h2>
    <p>Run this command in your app. It installs the prebuilt <a href={repo + '/releases/tag/v0.5.0'}>GitHub release</a> with TypeScript declarations. React and React DOM are peer dependencies.</p>
    <Code label="Shell" text={install}/>
    <h2>Open your first window</h2>
    <p>Import the stylesheet once. Add this example to your app and render <code>&lt;WindowExample /&gt;</code>. In a React Server Components project, put interactive examples in a client component.</p>
    <Code text={snippet('Window')}/>
    <a href="#window">Try Window →</a>
  </>
  if (page === 'Theming') return <>
    <h2>Desktop palettes</h2>
    <p>Use the palette menu at the top of this site to compare Classic, Grape and Mono. Wrap components in Desktop to scope your theme.</p>
    <Code text={snippet('Desktop')}/>
    <h2>Custom colors</h2>
    <p>Give Desktop a className of studio and load your CSS after the library stylesheet. The terminal uses VT323 on this site and falls back to a system monospace font.</p>
    <Code label="CSS" text={'.cm-desktop.studio[data-theme] {\n  --cm-bg: #8bdad5;\n  --cm-accent: #643794;\n  --cm-mono: ui-monospace, monospace;\n}'}/>
    <a href={repo + '/blob/main/src/styles.css'}>See all CSS variables ↗</a>
  </>
  return null
}

export function Docs({page, sound, setSound}: {page: string; sound: boolean; setSound: (enabled: boolean) => void}) {
  const Example = examples[(page + 'Example') as keyof typeof examples]
  const index = pages.indexOf(page)
  return <main className={isStudio(page) ? 'docs studio-docs' : 'docs'}>
    <Window title="Library" icon="folder" className="sidebar">
      <nav aria-label="Library">{Object.entries(sections).map(([section, list]) =>
        <div key={section}>
          <strong>{section}</strong>
          {list.map(name => <a href={link(name)} aria-current={name === page ? 'page' : undefined} key={name}>{name}</a>)}
        </div>)}</nav>
    </Window>
    <div className="docs-content">
      {page === 'DanceSequencer' && <DanceSequencer music={sound} onMusicChange={setSound} storageKey="celeryui.routines.v1"/>}
      {page === 'FigureStage' && <FigureStage music={sound} onMusicChange={setSound}/>}
      <Window title={category(page) + ' / ' + page} icon="document" active className="article">
        <article>
          <h1>{page}</h1>
          <p>{descriptions[page]}</p>
          {Example ? <>
            {page === 'DanceSequencer' && <>
              <p><strong>Add pose</strong> duplicates the current pose. Try <strong>Mirror</strong> on the copy, then <strong>Play</strong>. Each pose takes one beat. Use <strong>Reset pose</strong> or <strong>Remove</strong> to revise the loop.</p>
              <p><strong>Follow-through</strong> lets the shoulders, elbows and head trail the hips. Set it to zero for exact timing. Choose <strong>Preset</strong> to preview the eight-pose dance before replacing yours.</p>
              <p>Press <strong>4d3d3d3</strong> for the recorded dance. <strong>Edit moves</strong> opens an approximation on a separate timeline and keeps your own dance intact.</p>
              <p>To arrange all three dancers with their recorded moves, open <a href="#figurestage">FigureStage</a>.</p>
            </>}
            {!isStudio(page) && <>
              <h2>Preview</h2>
              <div className="example"><div><Example /></div></div>
            </>}
            {page === 'PixelIcon' && <div className="icons">{iconNames.map(name =>
              <div key={name}><PixelIcon name={name}/>{name}</div>)}</div>}
            <h2>Usage</h2>
            <Code text={snippet(page)}/>
            {page === 'DanceSequencer' && <>
              <p>The demo saves each dancer’s routine in this browser. Omit <code>storageKey</code> to keep edits in memory only. Set <code>defaultRoutine</code> to start with your own poses or <code>onRoutineChange</code> to receive edits.</p>
              <p>Use <strong>Routine</strong> to export or import JSON. Importing replaces that dancer’s routine. A loop holds 1–32 poses. Use <a href="#routineplayer">RoutinePlayer</a> to play it in your app.</p>
            </>}
            {page === 'FigureStage' && <>
              <p><strong>Solo</strong> isolates the selected dancer. <strong>Save PNG</strong> exports the visible figures on a transparent background. Choose a track and press <strong>Music</strong> to play its loop.</p>
              <p>Select Celery Man and press <strong>4d3d3d3</strong> for his special dance. Use <a href="#dancefigure">DanceFigure</a> for a single loop or <a href="#dancesequencer">DanceSequencer</a> to create new moves.</p>
            </>}
            {page === 'RiggedFigure' && <>
              <p>Pass <code>pose</code> and <code>onPoseChange</code> together to enable dragging. Omit the handler to display a pose without the handles. Start with <code>neutralPose</code> and set angles in degrees.</p>
              <p><a href="#dancesequencer">Build a sequence from poses →</a></p>
            </>}
            {page === 'RoutinePlayer' && <>
              <p>Pass a routine from <a href="#dancesequencer">DanceSequencer</a> or validate exported JSON with <code>parseRoutine</code>. Set <code>beat</code> to control playback directly. A value of 0.5 places the dancer halfway between the first two poses.</p>
            </>}
            {page === 'DanceFigure' && <>
              <p>Set <code>mirrored</code> to flip the figure or <code>reverse</code> to run the dance backward. Set <code>frame</code> to a zero-based index to hold one pose. Remove it to resume playback from there.</p>
              <p>Use <code>name="celery" move="4d3d3d3"</code> for the original swing. Set <code>loopLength</code> to a percentage to shorten the loop. <a href="#figurestage">Arrange the dancers →</a></p>
            </>}
            {page === 'SequencePlayer' && <>
              <p>Choose Celery Man and press <strong>4d3d3d3</strong> to play his special dance. Control it with <code>special</code> and <code>onSpecialChange</code>. <a href="#dancesequencer">Create your own routine →</a></p>
              <h2>Playback controls</h2>
              <p><strong>Speed</strong> changes the video from 0.25× to 2× while keeping the music at its original tempo. <strong>Loop length</strong> repeats the first 25–100% of each camera angle. <strong>Volume</strong> adjusts the music from 0 to 100%.</p>
              <p>The six video clips and three music loops are included in the package. Music starts muted. With reduced motion enabled, the player waits for you to press Play.</p>
              <h2>Use your own sliders</h2>
              <p>Set <code>showSliders={'{false}'}</code> to hide the built-in controls. Pass a value and its change handler to control any setting from your app.</p>
              <Code text={controlledExample}/>
              <p><a href={repo + '#sequenceplayer'}>All props and media overrides ↗</a></p>
            </>}
            <a href="#installation">Installation guide</a>
          </> : <Guide page={page}/>}
          <div className="page-turn">
            {index > 0 && <a href={link(pages[index-1])}>← {pages[index-1]}</a>}
            {index+1 < pages.length && <a href={link(pages[index+1])}>{pages[index+1]} →</a>}
          </div>
        </article>
      </Window>
    </div>
  </main>
}

export function Search({close}: {close: () => void}) {
  const [query, setQuery] = useState('')
  const matches = pages.filter(name => (name + ' ' + descriptions[name]).toLowerCase().includes(query.trim().toLowerCase()))
  function go(name: string) { location.hash = link(name); close() }
  return <Dialog open title="Search the library" onClose={close} className="search-box">
    <Input type="search" autoFocus aria-label="Search the library" value={query} placeholder="Find components, blocks and docs…"
      onChange={event => setQuery(event.target.value)}
      onKeyDown={e => {if (e.key === 'Enter' && matches[0]) go(matches[0])}}/>
    <div className="results">{matches.length ? matches.map(name =>
      <button key={name} onClick={() => go(name)}>{name} <small>{category(name)}</small></button>
    ) : <p>No results. Try “window” or “terminal”.</p>}</div>
  </Dialog>
}

export const groups: {icon: IconName; title: string; names: string[]}[] = [
  {icon: 'computer', title: 'Desktop', names: ['Desktop','Window','Dialog','Shortcut']},
  {icon: 'film', title: 'Media', names: ['DanceSequencer','FigureStage','RiggedFigure','RoutinePlayer','DanceFigure','SequencePlayer','SequenceList','MediaFrame','IdentityScan','PixelIcon']},
  {icon: 'palette', title: 'Controls', names: ['Button','Input','Checkbox','Radio','Select','Slider','Fieldset']},
  {icon: 'terminal', title: 'Feedback', names: ['Terminal','StatusBar','Progress']}
]
