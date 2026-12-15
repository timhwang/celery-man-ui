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
  assert.equal(sampleRoutine(dance, 2.5).shift, -12.5)
  assert.equal(sampleRoutine(dance, 2.5, 'ease').shift, -10)
  assert.equal(sampleRoutine(dance, 0.25).lift, 2.5)
  assert.deepEqual(sampleRoutine({ ...dance, poses: [raised] }, 7.5), raised)
})

test('smooth motion has matching nonzero velocities at a passing beat and the loop seam', () => {
  const poses = [-10, 5, 35, -40].map(shift => ({ ...neutralPose, shift }))
  const at = beat => sampleRoutine({ ...dance, poses }, beat).shift
  const h = 1e-6
  for (const beat of [0, 1, 4]) {
    // Adjacent slopes 30 and 15 give a shared velocity of 20 units per beat.
    assert.ok(Math.abs((at(beat) - at(beat - h)) / h - 20) < 0.001)
    assert.ok(Math.abs((at(beat + h) - at(beat)) / h - 20) < 0.001)
  }
})

test('upper bones cross the angle seam by the short path while relative joints stay bounded', () => {
  const poses = [170, -170, -150, 150].map((angle, i) => ({
    ...neutralPose, leftArm: angle, rightLeg: -angle, rightElbow: i % 2 ? -150 : 150,
  }))
  const at = beat => sampleRoutine({ ...dance, poses }, beat)
  assert.equal(Math.abs(at(0.5).leftArm), 180)
  assert.equal(Math.abs(at(0.5).rightLeg), 180)
  assert.equal(at(0.5).rightElbow, 0)
  assert.equal(at(0.25).leftArm, 175)
  assert.equal(at(0.75).rightLeg, 175)
  for (const [beat, pose] of poses.entries()) assert.deepEqual(at(beat), pose)
})

test('uneven keyframes never overshoot and duplicate poses hold still for a beat', () => {
  const poses = [-145, 144.95, 145, 145, 0].map(leftKnee => ({ ...neutralPose, leftKnee }))
  const routine = { ...dance, poses }
  for (const [i, start] of poses.entries()) {
    const end = poses[(i + 1) % poses.length]
    const direction = Math.sign(end.leftKnee - start.leftKnee)
    let previous = start.leftKnee
    for (let j = 1; j <= 100; j++) {
      const value = sampleRoutine(routine, i + j / 100).leftKnee
      assert.ok(Math.abs(value) <= 145)
      if (direction === 0) assert.equal(value, previous)
      else assert.ok((value - previous) * direction >= 0)
      previous = value
    }
  }
  const pair = { ...dance, poses: poses.slice(0, 2) }
  assert.deepEqual(sampleRoutine(pair, 0.25), sampleRoutine(pair, 1.75))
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

test('optional follow-through survives import without changing existing routines', () => {
  assert.ok(!('followThrough' in parse({})))
  for (const followThrough of [0, 0.38, 1]) assert.equal(parse({ followThrough }).followThrough, followThrough)
  for (const followThrough of [null, '1', -0.01, 1.01]) assert.throws(() => parse({ followThrough }), /followThrough/)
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
