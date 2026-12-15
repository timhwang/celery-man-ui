export type Point = { x: number; y: number }
export type Limb = 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg'
export type RigGeometry = {
  shoulderX: number; shoulderY: number; hipX: number
  upperArm: number; forearm: number; thigh: number; shin: number
}

/** Left and right are screen-relative. Upper angles start at straight down,
 * in SVG degrees. Head, elbow and knee angles are relative to their parent. */
export type Pose = {
  lean: number; lift: number; shift: number; head: number
  leftArm: number; leftElbow: number; rightArm: number; rightElbow: number
  leftLeg: number; leftKnee: number; rightLeg: number; rightKnee: number
}

const rad = Math.PI / 180
const joints = { leftArm: 'leftElbow', rightArm: 'rightElbow', leftLeg: 'leftKnee', rightLeg: 'rightKnee' } as const

function wrap(angle: number) {
  const turn = angle % 360
  return turn > 180 ? turn - 360 : turn < -180 ? turn + 360 : turn
}

function bones(rig: RigGeometry, pose: Pose, limb: Limb) {
  const side = limb.startsWith('left') ? -1 : 1
  if (limb.endsWith('Leg')) {
    const root = { x: pose.shift + side * rig.hipX, y: -pose.lift }
    return { root, upper: rig.thigh, lower: rig.shin, limit: 145, bend: side }
  }
  // Rotate the shoulder around the pelvis, keeping the hips level.
  const sin = Math.sin(pose.lean * rad), cos = Math.cos(pose.lean * rad)
  const root = {
    x: pose.shift + side * rig.shoulderX * cos + rig.shoulderY * sin,
    y: -pose.lift + side * rig.shoulderX * sin - rig.shoulderY * cos,
  }
  return { root, upper: rig.upperArm, lower: rig.forearm, limit: 150, bend: -side }
}

function extend(from: Point, angle: number, length: number): Point {
  return { x: from.x - length * Math.sin(angle * rad), y: from.y + length * Math.cos(angle * rad) }
}

/** Get the shoulder/hip, elbow/knee and wrist/ankle in the same coordinate space. */
export function chain(rig: RigGeometry, pose: Pose, limb: Limb) {
  const { root, upper, lower } = bones(rig, pose, limb)
  const joint = extend(root, pose[limb], upper)
  return { root, joint, end: extend(joint, pose[limb] + pose[joints[limb]], lower) }
}

/** Dragging a middle joint turns the whole limb. Dragging its end solves both angles. */
export function solveLimb(
  rig: RigGeometry, pose: Pose, limb: Limb, target: Point, handle: 'joint' | 'end'
): Pose {
  const { root, upper, lower, limit, bend } = bones(rig, pose, limb)
  const dx = target.x - root.x, dy = target.y - root.y
  const distance = Math.hypot(dx, dy)
  if (!Number.isFinite(distance) || upper <= 0 || lower <= 0) return pose
  const direction = Math.atan2(-dx, dy)
  const atRoot = distance < 1e-6
  if (handle === 'joint') return atRoot ? pose : { ...pose, [limb]: direction / rad }

  const key = joints[limb]
  const current = pose[key]
  // At full extension, -0 remembers a reversed bend for the next pointer move.
  const sign = Math.sign(current) || (Object.is(current, -0) ? -bend : bend)
  const cosine = (distance ** 2 - upper ** 2 - lower ** 2) / (2 * upper * lower)
  const angle = Math.min(limit * rad, Math.acos(Math.max(-1, Math.min(1, cosine))))
  const offset = Math.atan2(lower * Math.sin(angle), upper + lower * Math.cos(angle))
  return {
    ...pose,
    [limb]: atRoot ? pose[limb] : wrap((direction - sign * offset) / rad),
    [key]: angle === 0 ? (sign === bend ? 0 : -0) : sign * angle / rad,
  }
}

// For equal beat spacing, the harmonic mean gives a shared, shape-preserving
// velocity. Only channels that hold or change direction stop at a keyframe.
function tangent(incoming: number, outgoing: number) {
  return incoming * outgoing > 0 ? 2 * incoming * outgoing / (incoming + outgoing) : 0
}

/** Ease between two poses. Supply adjacent poses to carry velocity through each endpoint. */
export function interpolatePose(a: Pose, b: Pose, t: number, before: Pose = a, after: Pose = b): Pose {
  if (!(t > 0)) return a
  if (t >= 1) return b
  const progress = t * t * (3 - 2 * t)
  const startWeight = t * (1 - t) * (1 - t)
  const endWeight = t * t * (1 - t)
  function mix(key: keyof Pose) {
    // Only upper bones can cross the ±180° seam. Unwrap all three successive
    // steps so the tangent on either side of that seam uses the same velocity.
    const circular = key in joints
    const step = (from: Pose, to: Pose) => circular ? wrap(to[key] - from[key]) : to[key] - from[key]
    const delta = step(a, b)
    if (delta === 0) return a[key]
    const start = tangent(step(before, a), delta)
    const end = tangent(delta, step(b, after))
    const value = a[key] + delta * progress + start * startWeight - end * endWeight
    return circular ? wrap(value) : value
  }
  return {
    shift: mix('shift'), lift: mix('lift'), lean: mix('lean'), head: mix('head'),
    leftArm: mix('leftArm'), leftElbow: mix('leftElbow'),
    rightArm: mix('rightArm'), rightElbow: mix('rightElbow'),
    leftLeg: mix('leftLeg'), leftKnee: mix('leftKnee'),
    rightLeg: mix('rightLeg'), rightKnee: mix('rightKnee'),
  }
}
