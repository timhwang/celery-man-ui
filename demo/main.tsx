import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Desktop, PixelIcon, type DesktopProps } from '../src'
import { Showcase } from './Showcase'
import { category, Docs, findPage, groups, link, repo, routes, Search } from './Docs'
import '@fontsource/jersey-10/latin-400.css'
import '@fontsource/vt323/latin-400.css'
import '../src/styles.css'
import './site.css'

const palettes = ['classic', 'grape', 'mono'] as const
let context: AudioContext | undefined
function beep() {
  if (!window.AudioContext) return
  context ??= new AudioContext()
  const tone = context.createOscillator()
  const gain = context.createGain()
  tone.type = 'square'
  tone.frequency.value = 660
  gain.gain.value = .024
  gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + .09)
  tone.connect(gain).connect(context.destination)
  tone.start()
  tone.stop(context.currentTime + .1)
}

function Header({page, search, sound, toggleSound, theme, setTheme}: {
  page: string; search: () => void; sound: boolean; toggleSound: () => void
  theme: DesktopProps['theme']; setTheme: (theme: DesktopProps['theme']) => void
}) {
  const [menu, setMenu] = useState(false)
  const [palette, setPalette] = useState(false)
  const header = useRef<HTMLElement>(null)
  const paletteToggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) {setPalette(false); setMenu(false)}
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])
  const close = () => {setMenu(false); setPalette(false)}
  return <header ref={header} className="menu" onKeyDown={e => {
    if (e.key === 'Escape') { if (palette) paletteToggle.current?.focus(); close() }
  }}>
    <a className="brand" href="#overview" onClick={close}>
      <PixelIcon name="computer" size={34}/>Celery Man UI
    </a>
    <button className="menu-button" aria-label="Site navigation" aria-expanded={menu} onClick={() => {setMenu(!menu); setPalette(false)}}>☰</button>
    <nav aria-label="Sections" data-open={menu}>
      {Object.entries(routes).map(([name, href]) => <a key={name} href={href} onClick={close}
        aria-current={category(page) === name ? 'page' : undefined}>{name}</a>)}
    </nav>
    <div className="tools">
      <button className="search" aria-label="Search library" onClick={() => {close(); search()}}>
        <PixelIcon name="search" size={18}/><span>Search…</span><kbd>⌘ K</kbd>
      </button>
      <div className="palette">
        <button ref={paletteToggle} aria-expanded={palette} aria-label="Desktop palette" title="Desktop palette"
          onClick={() => {setPalette(!palette); setMenu(false)}}>
          <PixelIcon name="palette" size={22}/><span>{theme}</span><i className="cm-triangle" />
        </button>
        {palette && <div className="palette-options">
          {palettes.map(name => <button key={name} aria-pressed={name === theme}
            onClick={() => {setTheme(name); setPalette(false); paletteToggle.current?.focus()}}>
            <span>{name === theme ? '✓' : ''}</span>{name}
          </button>)}
        </div>}
      </div>
      <button className="sound" title={sound ? 'Mute music and sounds' : 'Enable music and sounds'} onClick={() => {close(); toggleSound()}}
        aria-pressed={sound} aria-label="Music and sound effects"><PixelIcon name={sound ? 'speaker' : 'muted'} size={23}/></button>
      <a className="github" href={repo} aria-label="GitHub repository">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .5A11.75 11.75 0 0 0 8.28 23.4c.59.11.8-.25.8-.56v-2.18c-3.27.71-3.96-1.39-3.96-1.39-.53-1.36-1.3-1.72-1.3-1.72-1.07-.73.08-.72.08-.72 1.18.08 1.81 1.21 1.81 1.21 1.05 1.8 2.75 1.28 3.42.98.11-.76.41-1.28.75-1.58-2.61-.3-5.35-1.3-5.35-5.81 0-1.29.46-2.34 1.21-3.16-.12-.3-.52-1.5.12-3.11 0 0 .99-.32 3.23 1.2a11.2 11.2 0 0 1 5.88 0c2.24-1.52 3.23-1.2 3.23-1.2.64 1.61.24 2.81.12 3.11.75.82 1.2 1.87 1.2 3.16 0 4.52-2.74 5.51-5.36 5.8.43.37.8 1.09.8 2.2v3.21c0 .31.21.68.81.56A11.75 11.75 0 0 0 12 .5Z"/>
        </svg>
        <span>GitHub ↗</span>
      </a>
    </div>
  </header>
}

function Hero() {
  return <section className="hero">
    <h1>
      <svg className="stars" viewBox="0 0 50 60" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="white" stroke="#121222" strokeWidth="2" d="M26 2h5v10h5v5h9v5h-9v5h-5v10h-5V27h-5v-5h-9v-5h9v-5h5Z"/>
        <path fill="#ffef69" stroke="#121222" strokeWidth="2" d="M9 36h4v6h6v4h-6v6H9v-6H3v-4h6Z"/>
      </svg>
      <span className="wordmark">Celery Man <em>UI</em></span>
      <svg className="stars" viewBox="0 0 50 60" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="#ffef69" stroke="#121222" strokeWidth="2" d="M16 20h5v10h5v5h9v5h-9v5h-5v10h-5V45h-5v-5H2v-5h9v-5h5Z"/>
        <path fill="white" stroke="#121222" strokeWidth="2" d="M36 3h4v6h6v4h-6v6h-4v-6h-6V9h6Z"/>
      </svg>
    </h1>
    <p>A React component library inspired by Tim and Eric’s <a href="https://www.youtube.com/watch?v=a8K6QUPmv8Q">Celery Man</a>.</p>
    <div className="actions">
      <a className="cm-btn" data-primary href="#window">Browse components <span aria-hidden>→</span></a>
      <a className="cm-btn" href="#installation"><PixelIcon name="disk" size={20}/>Install</a>
    </div>
  </section>
}

function Library() {
  return <section className="catalog">
    <h2><PixelIcon name="folder" size={36}/> Components <span>({groups.flatMap(group => group.names).length})</span></h2>
    <div className="directories">
      {groups.map(group => <div key={group.title}>
        <h3><PixelIcon name={group.icon} size={24}/>{group.title}</h3>
        {group.names.map(name => <a key={name} href={link(name)}>{name} <span>↗</span></a>)}
      </div>)}
    </div>
  </section>
}

function App() {
  const [page, setPage] = useState(findPage)
  const [search, setSearch] = useState(false)
  const [sound, setSound] = useState(false)
  const [theme, setTheme] = useState<DesktopProps['theme']>('classic')
  const [scanlines, setScanlines] = useState(true)
  useEffect(() => {
    const navigate = () => {
      setSearch(false)
      setPage(findPage())
      window.scrollTo(0, 0)
    }
    const keyboard = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch(open => !open)
      }
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', keyboard)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('keydown', keyboard)
    }
  }, [])
  useEffect(() => {
    document.title = page === 'Overview' ? 'Celery Man UI — React components' : page + ' — Celery Man UI'
  }, [page])
  return <Desktop theme={theme} scanlines={scanlines} className="app" onClickCapture={event => {
    if (sound && page !== 'Overview' && (event.target as HTMLElement).closest('button:not(.sound),a,input')) beep()
  }}>
    <Header page={page} search={() => setSearch(true)} theme={theme} setTheme={setTheme}
      sound={sound} toggleSound={() => { if (!sound && page !== 'Overview') beep(); setSound(!sound) }} />
    {page === 'Overview' ? <main className="home">
      <Hero/>
      <Showcase sound={sound} setSound={setSound} scanlines={scanlines} setScanlines={setScanlines}/>
      <Library/>
    </main> : <Docs page={page} sound={sound} setSound={setSound} key={page}/>}
    <footer><span>Celery Man UI v0.3.0</span><a href="#about">About</a>
      <a href={repo + '/blob/main/LICENSE'}>MIT License</a><a href="https://www.youtube.com/watch?v=a8K6QUPmv8Q">Original sketch ↗</a>
    </footer>
    {search && <Search close={() => setSearch(false)}/>}
  </Desktop>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)
