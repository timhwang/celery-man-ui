import { useEffect, useLayoutEffect, useRef, type CSSProperties, type HTMLAttributes } from 'react'
import { figureSources, specialSource } from './figureSources'
import type { SequenceName } from './sequenceSources'

const labels = { celery: 'Celery Man', oyster: 'Oyster', tayne: 'Tayne' }
const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect
const layer: CSSProperties = {
  position: 'absolute', inset: 0, backgroundImage: 'var(--cm-figure-sheet)',
  backgroundSize: 'inherit', backgroundPosition: 'inherit', backgroundRepeat: 'no-repeat',
}

export type DanceFigureProps = HTMLAttributes<HTMLSpanElement> & {
  name?: SequenceName
  /** Celery Man's 4d3d3d3 dance. Other dancers keep their regular move. */
  move?: 'default' | '4d3d3d3'
  /** Play the first portion of the sequence as a percentage. */
  loopLength?: number
  /** Playback multiplier. Zero holds the current pose. */
  speed?: number
  /** Defaults to the viewer's reduced motion preference. */
  paused?: boolean
  reverse?: boolean
  mirrored?: boolean
  /** Hold a zero-based frame in playback order. Unset to resume here. */
  frame?: number
  /** Called when playback advances, including when it loops. */
  onFrameChange?: (index: number) => void
}

function position(sheet: typeof figureSources[SequenceName], index: number) {
  const { columns, rows, frames } = sheet
  const cell = frames[index]
  const x = cell % columns
  const y = Math.floor(cell / columns)
  // Percentages refer to the available travel of the image along each axis.
  return `${100 * x / Math.max(1, columns - 1)}% ${100 * y / Math.max(1, rows - 1)}%`
}

export function DanceFigure({
  name = 'celery', move = 'default', loopLength = 100, speed = 1, paused, reverse = false, mirrored = false,
  frame, onFrameChange, className, style, children, ...props
}: DanceFigureProps) {
  const special = name === 'celery' && move === '4d3d3d3'
  const sheet = special ? specialSource : figureSources[name]
  const percent = Number.isFinite(loopLength) ? Math.max(0, Math.min(100, loopLength)) : 100
  const count = Math.max(1, Math.round(sheet.frames.length * percent / 100))
  const held = frame === undefined ? undefined
    : Number.isFinite(frame) ? Math.min(count - 1, Math.max(0, Math.floor(frame))) : 0
  const element = useRef<HTMLSpanElement>(null)
  const primary = useRef<HTMLSpanElement>(null)
  const adjacent = useRef<HTMLSpanElement>(null)
  const phase = useRef(0)
  const playing = held === undefined && !paused && count > 1 && speed > 0 && Number.isFinite(speed)
  const timing = useRef({ rate: 0, onFrameChange })
  useBrowserLayout(() => {
    timing.current = { rate: (reverse ? -speed : speed) * sheet.fps / 1000, onFrameChange }
  }, [speed, reverse, sheet, onFrameChange])

  useBrowserLayout(() => {
    phase.current = 0
    // Both layers share one URL. The embedded sheet stays out of server markup.
    element.current!.style.setProperty('--cm-figure-sheet', `url("${sheet.src}")`)
  }, [sheet])

  useBrowserLayout(() => {
    const node = element.current!
    const front = primary.current!
    const neighbor = adjacent.current!
    const canBlend = typeof CSS !== 'undefined' && CSS.supports('mix-blend-mode', 'plus-lighter')
    let shown = -1
    let second = -1

    function paint() {
      // The public index stays integral so pausing or exporting gets the nearest real pose.
      const nearest = Math.round(phase.current)
      const index = nearest % count
      const offset = phase.current - nearest
      const next = index + Math.sign(offset)
      const cut = count < sheet.frames.length && (next < 0 || next >= count)
      // Ease toward the nearest cell to limit double edges on fast hands. Never
      // crossfade a shortened loop's unrelated end and start poses.
      const t = canBlend && !cut ? Math.abs(offset) : 0
      const weight = t * t * (3 - 2 * t)
      if (shown !== index) node.style.backgroundPosition = position(sheet, index)
      if (weight && second !== next) {
        neighbor.style.backgroundPosition = position(sheet, (next + count) % count)
        second = next
      }
      front.style.opacity = String(1 - weight)
      neighbor.style.opacity = String(weight)
      const changed = shown !== index && shown !== -1
      shown = index
      if (changed) timing.current.onFrameChange?.(index)
    }

    if (held !== undefined) phase.current = held
    if (phase.current >= count) phase.current = 0
    if (!playing) {
      phase.current = Math.round(phase.current) % count
      paint()
      return
    }

    const motion = paused === undefined ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : undefined
    let request = 0
    let last = 0
    function tick(now: number) {
      request = requestAnimationFrame(tick)
      const elapsed = Math.max(0, now - last)
      last = now
      const delta = elapsed * timing.current.rate % count
      phase.current = (phase.current + delta + count) % count
      paint()
    }
    function sync() {
      cancelAnimationFrame(request)
      if (motion?.matches) phase.current = Math.round(phase.current) % count
      paint()
      if (motion?.matches || document.hidden) return
      last = performance.now()
      request = requestAnimationFrame(tick)
    }
    sync()
    motion?.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(request)
      motion?.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [sheet, count, held, paused, playing])

  return <span role="img" aria-label={special ? 'Celery Man performing 4d3d3d3' : labels[name]} {...props} ref={element}
    className={`cm-dance-figure ${className ?? ''}`.trim()}
    style={{
      display: 'inline-block', position: 'relative', width: sheet.width, maxWidth: '100%',
      aspectRatio: `${sheet.width} / ${sheet.height}`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `${sheet.columns * 100}% ${sheet.rows * 100}%`,
      backgroundPosition: position(sheet, held ?? 0),
      scale: mirrored ? '-1 1' : undefined,
      ...style,
    }}>
    {/* Add complementary premultiplied colors and alpha in isolation. Ordinary
        source-over fades make opaque areas translucent halfway between frames. */}
    <span aria-hidden="true" style={{
      position: 'absolute', inset: 0, isolation: 'isolate', pointerEvents: 'none',
      backgroundSize: 'inherit', backgroundPosition: 'inherit',
    }}>
      <span ref={primary} style={layer}/>
      <span ref={adjacent} style={{ ...layer, opacity: 0, mixBlendMode: 'plus-lighter' }}/>
    </span>
    {children}
  </span>
}
