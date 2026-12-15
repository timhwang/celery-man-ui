import assert from 'node:assert/strict'
import test from 'node:test'
import {
  chain, engage4d3d3d3, parseRoutine, rigGeometry, samplePlayback, sequenceNames, starterRoutine,
} from 'celery-man-ui'

test('starter dances round-trip, stay independent and fit the music within a frame', () => {
  // Decoded track lengths in seconds and the number of dance cycles per track.
  const tracks = { celery: [2.07238, 1], oyster: [2.02531, 1], tayne: [7.18077, 3] }
  for (const name of sequenceNames) {
    const routine = starterRoutine(name)
    const [seconds, cycles] = tracks[name]
    assert.equal(routine.name, name)
    assert.deepEqual(parseRoutine(JSON.stringify(routine)), routine)
    assert.ok(Math.abs(routine.poses.length * 60 * cycles / routine.bpm - seconds) < 1 / 30)
    assert.notEqual(starterRoutine(name).poses[0], routine.poses[0])
  }
})

test('one supporting ankle stays near its mark throughout every transfer of weight', () => {
  for (const [routine, stance] of [
    [starterRoutine('celery'), 61], [starterRoutine('oyster'), 80],
    [starterRoutine('tayne'), 59], [engage4d3d3d3(), 65],
  ]) {
    const rig = rigGeometry[routine.name]
    for (let step = 0; step < routine.poses.length * 12; step++) {
      const p = samplePlayback(routine, step / 12)
      const left = chain(rig, p, 'leftLeg').end
      const right = chain(rig, p, 'rightLeg').end
      const planted = (foot, mark) => Math.abs(foot.x - mark) < 5 && foot.y > 140 && foot.y < 170
      assert.ok(planted(left, -stance) || planted(right, stance), routine.name + ' at beat ' + step / 12)
    }
  }
})
