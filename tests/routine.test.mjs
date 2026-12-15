import assert from 'node:assert/strict'
import test from 'node:test'
import { mirrorPose, neutralPose, parseRoutine, sampleRoutine } from 'celery-man-ui'

const raised = { ...neutralPose, head: 15, lean: -8, shift: 20, lift: 16, leftArm: 112, rightKnee: 75 }
const dance = { name: 'tayne', bpm: 100, poses: [neutralPose, raised, mirrorPose(raised)] }
const parse = patch => parseRoutine(JSON.stringify({ ...dance, ...patch }))

test('keyframes repeat once per beat and wrap in both directions', () => {
  const [first, second, last] = dance.poses
  assert.deepEqual(sampleRoutine(dance, 0), first)
  assert.deepEqual(sampleRoutine(dance, 1), second)
  assert.deepEqual(sampleRoutine(dance, -1), last)
  assert.deepEqual(sampleRoutine(dance, 3), first)
  assert.deepEqual(sampleRoutine(dance, -0.5), sampleRoutine(dance, 5.5))
  assert.equal(sampleRoutine(dance, 2.5).shift, -10)
  assert.equal(sampleRoutine(dance, 0.25).lift, 2.5)
  assert.deepEqual(sampleRoutine({ ...dance, poses: [raised] }, 7.5), raised)
})

test('mirroring reflects the whole pose, preserves lift and reverses cleanly', () => {
  const flipped = mirrorPose(raised)
  assert.deepEqual(flipped, {
    ...neutralPose, head: -15, lean: 8, shift: -20, lift: 16, rightArm: -112, leftKnee: -75,
  })
  assert.deepEqual(mirrorPose(flipped), raised)
  assert.deepEqual(mirrorPose(neutralPose), neutralPose)
})

test('routine JSON round-trips, preserves fractional angles and ignores unrecognized fields', () => {
  assert.deepEqual(parse({}), dance)
  const pose = { ...raised, rightArm: 23.625, head: -60, lift: -30 }
  assert.deepEqual(parse({ name: 'oyster', bpm: 40, extra: true, poses: [{ ...pose, extra: false }] }),
    { name: 'oyster', bpm: 40, poses: [pose] })
  assert.equal(parse({ bpm: 240, name: 'celery', poses: Array(32).fill(raised) }).poses.length, 32)
})

test('bad syntax, dancer, tempo and pose counts have clear errors', () => {
  assert.throws(() => parseRoutine('{'), /JSON/)
  assert.throws(() => parseRoutine('null'), /routine/)
  for (const name of [null, 'constructor', 'Tayne']) assert.throws(() => parse({ name }), /dancer/)
  for (const bpm of [39, 241, 90.5, '84']) assert.throws(() => parse({ bpm }), /BPM/)
  for (const poses of [undefined, [], {}, Array(33).fill(raised)]) assert.throws(() => parse({ poses }), /32 poses/)
})

test('import rejects incomplete, non-numeric and out-of-range poses with the beat number', () => {
  assert.throws(() => parse({ poses: [null] }), /Pose 1/)
  for (const [key, value] of Object.entries({
    head: -61, shift: 66, lean: -46, lift: 60.5, leftArm: -181, rightLeg: 181,
    leftElbow: 151, rightKnee: -146, leftKnee: undefined, rightArm: '45',
  })) {
    assert.throws(() => parse({ poses: [raised, { ...raised, [key]: value }] }), new RegExp('Pose 2.*' + key))
  }
})
