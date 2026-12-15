import { useEffect, useLayoutEffect, useRef, type HTMLAttributes } from 'react'
import { figureSources, specialSource } from './figureSources'
import type { SequenceName } from './sequenceSources'

const labels = { celery: 'Celery Man', oyster: 'Oyster', tayne: 'Tayne' }
const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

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
  frame, onFrameChange, className, style, ...props
}: DanceFigureProps) {
  const special = name === 'celery' && move === '4d3d3d3'
  const sheet = special ? specialSource : figureSources[name]
  const percent = Number.isFinite(loopLength) ? Math.max(0, Math.min(100, loopLength)) : 100
  const count = Math.max(1, Math.round(sheet.frames.length * percent / 100))
  const held = frame === undefined ? undefined
    : Number.isFinite(frame) ? Math.min(count - 1, Math.max(0, Math.floor(frame))) : 0
  const element = useRef<HTMLSpanElement>(null)
  const cursor = useRef({ index: 0, fraction: 0 })
  const notify = useRef(onFrameChange)
  useBrowserLayout(() => { notify.current = onFrameChange }, [onFrameChange])

  useBrowserLayout(() => {
    cursor.current = { index: 0, fraction: 0 }
    // Keep the embedded sheet out of server HTML and assign it only once per dancer.
    element.current!.style.backgroundImage = `url("${sheet.src}")`
  }, [sheet])

  useBrowserLayout(() => {
    const node = element.current!
    const playhead = cursor.current
    if (held !== undefined) {
      playhead.index = held
      playhead.fraction = 0
    } else if (playhead.index >= count) {
      playhead.index = 0
      playhead.fraction = 0
    }
    node.style.backgroundPosition = position(sheet, playhead.index)
    if (held !== undefined || paused || speed <= 0 || !Number.isFinite(speed)) return

    const motion = paused === undefined ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : undefined
    let request = 0
    let last = 0
    function tick(now: number) {
      request = requestAnimationFrame(tick)
      const elapsed = Math.max(0, now - last)
      last = now
      playhead.fraction += elapsed * sheet.fps * speed / 1000
      const steps = Math.floor(playhead.fraction)
      if (!steps) return
      playhead.fraction -= steps
      const delta = (reverse ? -steps : steps) % count
      playhead.index = (playhead.index + delta + count) % count
      node.style.backgroundPosition = position(sheet, playhead.index)
      notify.current?.(playhead.index)
    }
    function sync() {
      cancelAnimationFrame(request)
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
  }, [sheet, count, held, paused, reverse, speed])

  return <span role="img" aria-label={special ? 'Celery Man performing 4d3d3d3' : labels[name]} {...props} ref={element}
    className={`cm-dance-figure ${className ?? ''}`.trim()}
    style={{
      display: 'inline-block', width: sheet.width, maxWidth: '100%',
      aspectRatio: `${sheet.width} / ${sheet.height}`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `${sheet.columns * 100}% ${sheet.rows * 100}%`,
      backgroundPosition: position(sheet, held ?? 0),
      scale: mirrored ? '-1 1' : undefined,
      ...style,
    }} />
}
