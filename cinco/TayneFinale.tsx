import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { figureSources } from '../src'
import { leadingWindow, stackComplete, windowCount, windowTop } from './cascade'

const sheet = figureSources.tayne
const indices = Array.from({length: windowCount}, (_, index) => index)

export function TayneFinale() {
  const field = useRef<HTMLButtonElement>(null)
  const elapsed = useRef(0)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useLayoutEffect(() => {
    const el = field.current!
    const tiles = Array.from(el.children) as HTMLElement[]
    let previous = performance.now()
    let request = 0
    let lastCell = -1
    let front = -1

    function paint() {
      const frame = Math.floor(elapsed.current * sheet.fps / 1000)
      const cell = sheet.frames[frame % sheet.frames.length]
      if (lastCell !== cell) {
        // A single clock keeps every window on the same original frame.
        el.style.setProperty('--frame-x', (cell % sheet.columns) * 100 / (sheet.columns - 1) + '%')
        el.style.setProperty('--frame-y', Math.floor(cell / sheet.columns) * 100 / (sheet.rows - 1) + '%')
        lastCell = cell
      }
      const next = leadingWindow(frame)
      if (next !== front) {
        for (const [i, tile] of tiles.entries()) {
          tile.hidden = frame < stackComplete && i > next
          tile.style.zIndex = String(windowCount - Math.abs(i - next))
        }
        front = next
      }
    }
    function tick(now: number) {
      elapsed.current += Math.max(0, now - previous)
      previous = now
      paint()
      request = requestAnimationFrame(tick)
    }
    function sync() {
      cancelAnimationFrame(request)
      // Reduced motion starts with the whole arrangement already visible.
      if (paused && elapsed.current === 0) elapsed.current = (stackComplete + 1) * 1000 / sheet.fps
      paint()
      previous = performance.now()
      if (!paused && !document.hidden) request = requestAnimationFrame(tick)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(request)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [paused])

  const label = paused ? 'Resume Tayne windows' : 'Pause Tayne windows'
  return <button type="button" ref={field} className="tayne-finale" aria-label={label} title={label}
    onClick={() => setPaused(!paused)}>
    {indices.map(i => <span className="cinco-copy" aria-hidden="true" key={i} style={{
      top: windowTop(i) + '%', '--offset': i / (windowCount - 1),
    } as CSSProperties}>
      <span className="copy-title"><b>−</b><strong>CINCO ID</strong><span>Close</span><b>▾</b><b>▴</b></span>
      <span className="copy-stage"><span style={{backgroundImage: 'url("' + sheet.src + '")',
        backgroundSize: sheet.columns * 100 + '% ' + sheet.rows * 100 + '%'}}/></span>
    </span>)}
  </button>
}
