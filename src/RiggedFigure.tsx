import { memo, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { chain, solveLimb, type Pose, type RigGeometry, type Limb, type Point } from './kinematics'
import { neutralPose, sampleRoutine, type Routine } from './routine'
import { samplePlayback } from './playback'
import type { SequenceName } from './sequenceSources'
import celery from '../media/rigs/celery.webp'
import oyster from '../media/rigs/oyster.webp'
import tayne from '../media/rigs/tayne.webp'

export const rigGeometry: Record<SequenceName, RigGeometry> = {
  celery: { shoulderX: 39, shoulderY: 106, hipX: 23, upperArm: 60, forearm: 57, thigh: 82, shin: 82 },
  oyster: { shoulderX: 39, shoulderY: 92, hipX: 26, upperArm: 59, forearm: 60, thigh: 80, shin: 79 },
  tayne: { shoulderX: 33, shoulderY: 93, hipX: 21, upperArm: 60, forearm: 58, thigh: 80, shin: 79 },
}
const sheets = { celery, oyster, tayne }
const necks = { celery: 124, oyster: 106, tayne: 112 }
const labels = { celery: 'Celery Man', oyster: 'Oyster', tayne: 'Tayne' }
const limbs: Limb[] = ['leftArm', 'rightArm', 'leftLeg', 'rightLeg']
const distal = { leftArm: 'leftElbow', rightArm: 'rightElbow', leftLeg: 'leftKnee', rightLeg: 'rightKnee' } as const
type Handle = { limb: Limb; kind: 'joint' | 'end' } | { kind: 'body' }
type Grab = { id: number; handle: Handle; offset: Point; start: Pose }
export type RigPart = Limb | 'body'

export type RiggedFigureProps = {
  name?: SequenceName
  pose?: Partial<Pose>
  /** A controlled pose handler enables on-stage joint handles. */
  onPoseChange?: (pose: Pose) => void
  onPartChange?: (part: RigPart) => void
  activePart?: RigPart
  style?: CSSProperties
  className?: string
}

// All parts share an atlas. Each local viewport clips a single texture tile.
const Atlas = memo(function Atlas({ id, name }: {id: string; name: SequenceName}) {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return <defs><image id={id} href={ready ? sheets[name] : undefined} width={768} height={696}/></defs>
})

export function RiggedFigure({
  name = 'celery', pose, onPoseChange, onPartChange, activePart, style, className,
}: RiggedFigureProps) {
  const p = { ...neutralPose, ...pose }
  const id = 'cm-puppet-' + useId().replace(/:/g, '')
  const grab = useRef<Grab | null>(null)
  const rig = rigGeometry[name]
  const body = `translate(${p.shift} ${-p.lift}) rotate(${p.lean})`
  function part(i: number, pivot: number) {
    return <svg x={-96} y={-pivot} width="192" height="232" overflow="hidden"
      viewBox={`${i % 4 * 192} ${Math.floor(i / 4) * 232} 192 232`}>
      <use href={'#' + id}/>
    </svg>
  }
  function bone(limb: Limb, lower = false) {
    const { root, joint } = chain(rig, p, limb)
    const point = lower ? joint : root
    const angle = p[limb] + (lower ? p[distal[limb]] : 0)
    const tile = 3 + limbs.indexOf(limb) * 2 + Number(lower)
    return <g transform={`translate(${point.x} ${point.y}) rotate(${angle})`}>{part(tile, 44)}</g>
  }
  function position(e: PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM()
    if (matrix) return new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const drag = grab.current
    if (!drag || drag.id !== e.pointerId || !onPoseChange) return
    const pt = position(e)
    if (!pt) return
    const { handle, offset, start } = drag
    const target = { x: pt.x + offset.x, y: pt.y + offset.y }
    if (handle.kind === 'body') {
      onPoseChange({ ...start, shift: Math.max(-65, Math.min(65, target.x)), lift: Math.max(-30, Math.min(60, -target.y)) })
    } else {
      onPoseChange(solveLimb(rig, start, handle.limb, target, handle.kind))
    }
  }
  function handle(h: Handle, pt: Point, label: string) {
    const group = h.kind === 'body' ? 'body' : h.limb
    const selected = group === activePart
    return <g style={{cursor: 'grab'}} onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return
      const svg = e.currentTarget.ownerSVGElement!
      const matrix = svg.getScreenCTM()
      if (!matrix) return
      const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
      svg.setPointerCapture(e.pointerId)
      grab.current = { id: e.pointerId, handle: h, offset: { x: pt.x - pos.x, y: pt.y - pos.y }, start: p }
      onPartChange?.(group)
    }}>
      <title>{label}</title>
      <circle cx={pt.x} cy={pt.y} r={19} fill="transparent"/>
      <circle cx={pt.x} cy={pt.y} r={h.kind === 'joint' ? 6 : 8}
        fill={selected ? '#ffe24c' : '#fff'} stroke="#0d1644" strokeWidth={2.3}/>
      <circle cx={pt.x} cy={pt.y} r={2.5} fill="#17256d"/>
    </g>
  }
  return <svg viewBox="-236 -239 472 457" className={className}
    role="img" aria-label={labels[name] + (onPoseChange ? ' with draggable joints' : ' puppet')}
    style={{display: 'block', width: '100%', touchAction: onPoseChange ? 'none' : undefined, ...style}}
    onPointerMove={move} onLostPointerCapture={() => { grab.current = null }}>
    <Atlas id={id} name={name}/>
    <g pointerEvents="none">
      {name === 'celery' && <g transform={body}>{part(11, 164)}</g>}
      {bone('rightLeg', true)}{bone('rightLeg')}
      {bone('leftLeg', true)}{bone('leftLeg')}
      <g transform={`translate(${p.shift} ${-p.lift})`}>{part(2, 90)}</g>
      {bone('leftArm')}{bone('rightArm')}
      <g transform={body}>
        {part(0, 164)}
        <g transform={`translate(0 ${-necks[name]}) rotate(${p.head})`}>{part(1, 132)}</g>
      </g>
      {bone('leftArm', true)}{bone('rightArm', true)}
    </g>
    {onPoseChange && <>
      {limbs.map(limb => {
        const { root, joint, end } = chain(rig, p, limb)
        const side = limb.startsWith('left') ? 'Left ' : 'Right '
        const arm = limb.endsWith('Arm')
        return <g key={limb}>
          {activePart === limb && <polyline points={`${root.x},${root.y} ${joint.x},${joint.y} ${end.x},${end.y}`}
            stroke="#ffe24c" strokeWidth={2.5} fill="none" strokeDasharray="5 4" pointerEvents="none"/>}
          {handle({ limb, kind: 'joint' }, joint, side + (arm ? 'elbow' : 'knee'))}
          {handle({ limb, kind: 'end' }, end, side + (arm ? 'hand' : 'foot'))}
        </g>
      })}
      {handle({ kind: 'body' }, {x: p.shift, y: -p.lift}, 'Move body')}
    </>}
  </svg>
}

// Remember the fractional beat across pauses and tempo changes.
export function useBeats(playing: boolean, bpm: number, start: number, snap = false) {
  const [beat, setBeat] = useState(start)
  const last = useRef(start)
  useEffect(() => {
    last.current = start
    setBeat(start)
  }, [start])
  useEffect(() => {
    if (!playing) {
      if (snap) { last.current = start; setBeat(start) }
      return
    }
    let previous = performance.now()
    let token = requestAnimationFrame(tick)
    function tick(now: number) {
      if (!document.hidden) last.current += Math.max(0, now - previous) * bpm / 60000
      previous = now
      setBeat(last.current)
      token = requestAnimationFrame(tick)
    }
    function sync() { previous = performance.now() }
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      cancelAnimationFrame(token)
    }
  }, [playing, bpm, start, snap])
  return beat
}

export type RoutinePlayerProps = Pick<RiggedFigureProps, 'className' | 'style'> & {
  routine: Routine
  paused?: boolean
  /** Passing a beat controls the playhead, including fractional poses. */
  beat?: number
}

export function RoutinePlayer({ routine, paused, beat, ...props }: RoutinePlayerProps) {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const sync = () => setReduce(!!preference?.matches)
    sync()
    preference?.addEventListener('change', sync)
    return () => preference?.removeEventListener('change', sync)
  }, [])
  const live = useBeats(beat === undefined && !(paused ?? reduce), routine.bpm, 0)
  return <RiggedFigure {...props} name={routine.name} pose={beat === undefined ? samplePlayback(routine, live) : sampleRoutine(routine, beat)}/>
}
