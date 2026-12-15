import { interpolatePose, type Pose } from './kinematics'
import type { SequenceName } from './sequenceSources'

export type Routine = { name: SequenceName; bpm: number; poses: Pose[]; followThrough?: number }

export const neutralPose: Pose = {
  head: 0, lean: 0, shift: 0, lift: 0,
  leftArm: 24, leftElbow: 18, rightArm: -24, rightElbow: -18,
  leftLeg: 14, leftKnee: -10, rightLeg: -14, rightKnee: 10,
}

/** One keyframe per beat. Smooth motion carries velocity across beats and the
 * loop boundary. Choose 'ease' to come to rest on every beat. */
export function sampleRoutine({ poses }: Routine, beat: number, mode: 'smooth' | 'ease' = 'smooth'): Pose {
  const count = poses.length
  if (count < 2 || !Number.isFinite(beat)) return poses[0] ?? neutralPose
  const whole = Math.floor(beat)
  const index = ((whole % count) + count) % count
  const a = poses[index], b = poses[(index + 1) % count]
  if (mode === 'ease') return interpolatePose(a, b, beat - whole)
  return interpolatePose(a, b, beat - whole, poses[(index + count - 1) % count], poses[(index + 2) % count])
}

// Keep signed zero intact so a straight limb remembers its bend after reflection.
const reflect = (value: number) => value === 0 ? value : -value

export function mirrorPose(pose: Pose): Pose {
  return {
    head: reflect(pose.head), lean: reflect(pose.lean), shift: reflect(pose.shift), lift: pose.lift,
    leftArm: reflect(pose.rightArm), leftElbow: reflect(pose.rightElbow),
    rightArm: reflect(pose.leftArm), rightElbow: reflect(pose.leftElbow),
    leftLeg: reflect(pose.rightLeg), leftKnee: reflect(pose.rightKnee),
    rightLeg: reflect(pose.leftLeg), rightKnee: reflect(pose.leftKnee),
  }
}

const ranges: Record<keyof Pose, [number, number]> = {
  head: [-60, 60], lean: [-45, 45], shift: [-65, 65], lift: [-30, 60],
  leftArm: [-180, 180], rightArm: [-180, 180], leftElbow: [-150, 150], rightElbow: [-150, 150],
  leftLeg: [-180, 180], rightLeg: [-180, 180], leftKnee: [-145, 145], rightKnee: [-145, 145],
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readPose(value: unknown, index: number): Pose {
  if (!isRecord(value)) throw new Error(`Pose ${index + 1} must be an object.`)
  const pose = { ...neutralPose }
  for (const key of Object.keys(ranges) as (keyof Pose)[]) {
    const n = value[key]
    const [min, max] = ranges[key]
    if (typeof n !== 'number' || !Number.isFinite(n) || n < min || n > max) {
      throw new Error(`Pose ${index + 1} needs a ${key} value between ${min} and ${max}.`)
    }
    pose[key] = n
  }
  return pose
}

/** Validate imported JSON and copy only recognized fields. */
export function parseRoutine(json: string): Routine {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('Invalid JSON. Paste a complete dance routine.')
  }
  if (!isRecord(data)) throw new Error('A routine needs a name, bpm and poses.')
  const { name, bpm, poses, followThrough } = data
  if (name !== 'celery' && name !== 'oyster' && name !== 'tayne') {
    throw new Error('Set the dancer name to celery, oyster or tayne.')
  }
  if (typeof bpm !== 'number' || !Number.isInteger(bpm) || bpm < 40 || bpm > 240) {
    throw new Error('Set the tempo to a whole number from 40 to 240 BPM.')
  }
  if (!Array.isArray(poses) || poses.length < 1 || poses.length > 32) {
    throw new Error('Include 1 to 32 poses in the routine.')
  }
  const routine: Routine = { name, bpm, poses: poses.map(readPose) }
  if (followThrough !== undefined) {
    if (typeof followThrough !== 'number' || !Number.isFinite(followThrough) || followThrough < 0 || followThrough > 1) {
      throw new Error('Set followThrough to a number between 0 and 1.')
    }
    routine.followThrough = followThrough
  }
  return routine
}
