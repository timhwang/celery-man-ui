import assert from 'node:assert/strict'
import test from 'node:test'
import { chain, interpolatePose, solveLimb } from 'celery-man-ui'

const rig = { shoulderX: 25, shoulderY: 80, hipX: 13, upperArm: 53, forearm: 44, thigh: 64, shin: 63 }
const base = Object.freeze({
  shift: 4, lift: 7, lean: 0, head: 12,
  leftArm: 90, leftElbow: 90, rightArm: -90, rightElbow: -90,
  leftLeg: 26, leftKnee: -41, rightLeg: -23, rightKnee: 49,
})
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} differs from ${b}`)

test('shoulders turn with the torso, hips stay level and upper angles stay absolute', () => {
  const { root, joint, end } = chain(rig, base, 'leftArm')
  assert.deepEqual(root, { x: -21, y: -87 })
  close(joint.x, -74)
  close(joint.y, -87)
  close(end.x, -74)
  close(end.y, -131)
  const lean = { ...base, lean: 90 }
  const right = chain(rig, lean, 'rightArm')
  close(right.root.x, 84)
  close(right.root.y, 18)
  close(right.joint.x, 137)
  assert.deepEqual(chain(rig, lean, 'leftLeg'), chain(rig, base, 'leftLeg'))
})

test('dragging each hand or ankle can recover a known pose without moving other limbs', () => {
  const pose = { ...base, lean: -19 }
  for (const [limb, bend] of [
    ['leftArm', 'leftElbow'], ['rightArm', 'rightElbow'],
    ['leftLeg', 'leftKnee'], ['rightLeg', 'rightKnee'],
  ]) {
    const { end } = chain(rig, pose, limb)
    const start = { ...pose, [limb]: 4, [bend]: pose[bend] / 2 }
    const solved = solveLimb(rig, start, limb, end, 'end')
    for (const key of Object.keys(pose)) close(solved[key], pose[key])
  }
})

test('middle joints rotate a limb without changing the bend or stretching bones', () => {
  const { root } = chain(rig, base, 'leftLeg')
  const next = solveLimb(rig, base, 'leftLeg', { x: root.x - 900, y: root.y }, 'joint')
  assert.deepEqual(next, { ...base, leftLeg: 90 })
  close(chain(rig, next, 'leftLeg').joint.x, root.x - rig.thigh)
  assert.deepEqual(solveLimb(rig, next, 'leftLeg', root, 'joint'), next)
})

test('unreachable targets respect bend limits and full extension preserves a reversed elbow', () => {
  const { root } = chain(rig, base, 'leftArm')
  const straight = solveLimb(rig, { ...base, leftElbow: -24 }, 'leftArm', { x: root.x, y: 800 }, 'end')
  const { end } = chain(rig, straight, 'leftArm')
  close(end.y, root.y + rig.upperArm + rig.forearm)
  const folded = solveLimb(rig, straight, 'leftArm', root, 'end')
  close(folded.leftElbow, -150)
  close(folded.leftArm, straight.leftArm)
  const hip = chain(rig, base, 'rightLeg').root
  close(solveLimb(rig, base, 'rightLeg', hip, 'end').rightKnee, 145)
})

test('keyframes ease across the angle seam while relative joints pass through straight', () => {
  const a = { ...base, leftArm: 170, leftElbow: 140, shift: 0 }
  const b = { ...base, leftArm: -170, leftElbow: -140, shift: 20, head: -30 }
  assert.deepEqual(interpolatePose(a, b, -1), a)
  assert.deepEqual(interpolatePose(a, b, 1), b)
  const half = interpolatePose(a, b, 0.5)
  close(Math.abs(half.leftArm), 180)
  close(half.leftElbow, 0)
  close(half.head, -9)
  close(half.shift, 10)
  assert.ok(interpolatePose(a, b, 0.25).shift < 5)
})
