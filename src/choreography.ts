import type { Routine } from './routine'
import type { Pose } from './kinematics'
import type { SequenceName } from './sequenceSources'

type Body = [shift: number, lift: number, lean: number, head: number]
type Pair = [leftUpper: number, leftBend: number, rightUpper: number, rightBend: number]

// Each row is one beat, with body, arms and legs in separate groups. The leg
// angles account for each dancer's shoe shape and the height of the hips.
function pose(body: Body, arms: Pair, legs: Pair): Pose {
  const [shift, lift, lean, head] = body
  const [leftArm, leftElbow, rightArm, rightElbow] = arms
  const [leftLeg, leftKnee, rightLeg, rightKnee] = legs
  return { shift, lift, lean, head, leftArm, leftElbow, rightArm, rightElbow, leftLeg, leftKnee, rightLeg, rightKnee }
}

/** Editable interpretation of the swing after "Engaged". The exact move is in DanceFigure. */
export function engage4d3d3d3(): Routine {
  // The hips lead the shoulders through the turn. The second dip is deeper.
  return { name: 'celery', bpm: 150, poses: [
    pose([ -8,  -8,  22,  -1], [113,  33,  -27, -129], [41, -55, -29, 22]),
    pose([-22, -16,   8,   5], [ 66,  36,  -32, -105], [44, -71, -39, 30]),
    pose([ 10,  -5, -19,   3], [ 29, 131, -112,  -23], [36, -33, -33, 42]),
    pose([ 21, -22,  -3, -10], [ 46,   7,  -43,  -64], [54, -56, -51, 82]),
  ] }
}

/** Independent eight-count loops. Each tempo fits a whole number of dances into its music loop. */
export function starterRoutine(name: SequenceName): Routine {
  if (name === 'oyster') {
    // Keep both feet wide. Drop the shoulders into the squat, then release
    // the wrists in succession as the head rolls to the other side.
    return { name, bpm: 237, poses: [
      pose([ 12,  -7,   8,  18], [27,  -85, -32, 96], [27,  -5, -41, 49]),
      pose([ 14, -12,   9,   9], [43,  -77, -43, 98], [41, -30, -46, 59]),
      pose([  4, -27,  -2, -13], [42,  -22, -35, 65], [59, -67, -59, 73]),
      pose([ -7, -16,  -6, -16], [33,   -7, -19,  3], [49, -59, -50, 50]),
      pose([-15,  -5, -13,  -5], [33,  -74, -24, 46], [38, -45, -26,  1]),
      pose([-14, -16,  -3,   8], [30, -101, -40, 90], [48, -62, -48, 42]),
      pose([ -2, -28,   6,  14], [34,  -69, -53, 46], [59, -71, -61, 71]),
      pose([  6, -13,  13,  22], [18,  -47, -51, 27], [45, -42, -47, 55]),
    ] }
  }
  if (name === 'tayne') {
    // Alternate high kicks. Fold the knee on the way back, land low and
    // transfer weight to the new supporting foot before the next kick.
    return { name, bpm: 201, poses: [
      pose([-25,   4, -11,  13], [114, 44,  -94, -69], [12, -15, -61,  7]),
      pose([-19,   0,  -7,   4], [ 90, 72,  -80, -92], [23, -32, -71, 56]),
      pose([ -3, -17,   7, -16], [ 66, 93,  -78, -62], [45, -61, -47, 60]),
      pose([ 16,  -8,  13, -20], [ 80, 88, -107, -14], [28, -16, -38, 58]),
      pose([ 27,   4,   8,  -3], [103, 58, -120, -39], [59,  -2, -21, 34]),
      pose([ 18,   0,   3,  13], [ 97, 49,  -94, -68], [68, -55, -28, 41]),
      pose([  1, -14,  -5,  17], [ 78, 44,  -68, -82], [42, -53, -45, 59]),
      pose([-19,  -9, -15,  25], [118,  9,  -76, -84], [35, -55, -43, 41]),
    ] }
  }
  // Celery Man rocks side to side, sweeping a fist out a beat before the
  // opposite foot lifts. The head counterbalances the shoulder roll.
  return { name, bpm: 232, poses: [
    pose([-24,   2,  -9,  15], [71, 106,  -34, -120], [22, -34, -50, 36]),
    pose([-14, -12,  -3,  13], [55, 113,  -47,  -96], [39, -59, -29, 20]),
    pose([  4, -17,   8,  -1], [29, 104,  -85,  -43], [46, -58, -44, 60]),
    pose([ 21,  -9,  14, -12], [26,  80, -102,  -46], [33, -23, -36, 58]),
    pose([ 25,   1,   9, -14], [48, 106,  -75,  -98], [53, -42, -16, 23]),
    pose([ 12, -10,  -2,  -3], [78,  64,  -60, -113], [38, -38, -36, 52]),
    pose([ -5, -14, -12,   8], [93,  27,  -23, -100], [43, -59, -37, 41]),
    pose([-20, -14, -15,  17], [99,  50,  -29,  -87], [40, -65, -32, 22]),
  ] }
}
