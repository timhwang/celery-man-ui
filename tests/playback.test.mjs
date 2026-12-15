import assert from 'node:assert/strict'
import test from 'node:test'
import { samplePlayback, sampleRoutine, neutralPose, engage4d3d3d3 } from 'celery-man-ui'

test('follow-through preserves the leg timing and delays elbow bends past shoulders', () => {
  const dance = { name: 'celery', bpm: 120, poses: [neutralPose,
    {...neutralPose, leftArm: 64, leftElbow: 58, lean: 40, lift: 40, rightLeg: 26}] }
  const p = samplePlayback(dance, .5)
  assert.equal(p.lift, 20)
  assert.equal(p.rightLeg, 6)
  assert.ok(p.lift > p.lean && p.lean > p.leftArm - 24 && p.leftArm - 24 > p.leftElbow - 18)
  assert.deepEqual(samplePlayback({...dance, followThrough: 0}, .5), sampleRoutine(dance, .5))
  assert.deepEqual(samplePlayback({...dance, poses: [neutralPose]}, .5), neutralPose)
})

test('overlapping movement flows across the loop without modifying authored poses', () => {
  const routine = engage4d3d3d3()
  const before = structuredClone(routine)
  const a = samplePlayback(routine, 0), b = samplePlayback(routine, 4)
  for (const key of Object.keys(a)) assert.ok(Math.abs(a[key] - b[key]) < 1e-8, key)
  assert.deepEqual(routine, before)
})
