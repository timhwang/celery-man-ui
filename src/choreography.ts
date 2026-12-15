import { neutralPose, mirrorPose, type Routine } from './routine'
import type { Pose } from './kinematics'
import type { SequenceName } from './sequenceSources'

/** Editable interpretation of the swing after "Engaged". The exact move is in DanceFigure. */
export function engage4d3d3d3(): Routine {
  const right: Pose = {
    ...neutralPose, lean: 23, head: -5, shift: -6, leftArm: 109, leftElbow: 42,
    rightArm: -27, rightElbow: -129, leftLeg: 13, leftKnee: -8, rightLeg: -23, rightKnee: 10,
  }
  const low: Pose = {
    ...neutralPose, lift: -13, shift: 5, lean: 3, head: 3,
    leftArm: 46, leftElbow: 66, rightArm: -33, rightElbow: -65,
    leftLeg: 36, leftKnee: -41, rightLeg: -34, rightKnee: 38,
  }
  return { name: 'celery', bpm: 150, poses: [right, low, mirrorPose(right), mirrorPose(low)] }
}

export function starterRoutine(name: SequenceName): Routine {
  const reach: Pose = {
    ...neutralPose, leftArm: 70, leftElbow: 85, rightArm: -90, rightElbow: -54,
    leftLeg: 28, leftKnee: -26, rightLeg: -18, rightKnee: 10, lean: 5, shift: -6, head: -9,
  }
  const step: Pose = {
    ...neutralPose, shift: -14, leftArm: 36, leftElbow: 67, rightArm: -54, rightElbow: -89,
    leftLeg: 10, leftKnee: -5, rightLeg: -48, rightKnee: 26, lean: -12, head: 15,
  }
  if (name === 'oyster') {
    Object.assign(reach, { leftArm: 22, rightArm: -24, leftElbow: -59, rightElbow: 66, head: 16, leftLeg: 30, rightLeg: -30 })
    Object.assign(step, { lift: -20, leftLeg: 51, leftKnee: -62, rightKnee: 64, leftElbow: 16, rightElbow: -10, head: -19 })
  }
  if (name === 'tayne') {
    Object.assign(reach, { leftArm: 94, leftElbow: 100, rightElbow: -95, lift: 5 })
    Object.assign(step, { leftArm: 110, rightArm: -115, leftElbow: 41, rightElbow: -31, rightLeg: -61, rightKnee: 3, head: -10 })
  }
  return { name, bpm: 116, poses: [reach, step, mirrorPose(reach), mirrorPose(step)] }
}
