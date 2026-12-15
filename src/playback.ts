import { sampleRoutine, type Routine } from './routine'
import type { Pose } from './kinematics'

export const defaultFollowThrough = 0.65

/** Play the hips and legs on the beat. Let the upper body follow in a short,
 * overlapping sequence, bounded both in time and as a fraction of a beat.
 * Sample previous beats cyclically so the delay never resets at the loop. */
export function samplePlayback(routine: Routine, beat: number): Pose {
  const core = sampleRoutine(routine, beat)
  const amount = routine.followThrough ?? defaultFollowThrough
  if (routine.poses.length < 2 || !Number.isFinite(beat) || !Number.isFinite(amount) || amount <= 0) return core
  const delay = Math.min(1, amount) * Math.min(.24, routine.bpm * .13 / 60)
  const body = sampleRoutine(routine, beat - delay * .23)
  const upper = sampleRoutine(routine, beat - delay * .55)
  const hands = sampleRoutine(routine, beat - delay)
  return {
    ...core, lean: body.lean, head: upper.head,
    leftArm: upper.leftArm, rightArm: upper.rightArm,
    leftElbow: hands.leftElbow, rightElbow: hands.rightElbow,
  }
}
