import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import * as ui from 'celery-man-ui'

const cjs = createRequire(import.meta.url)('celery-man-ui')
test('public rig and sequencer work with React SSR and both module formats', () => {
  for (const name of ui.sequenceNames) {
    const initial = { name, bpm: 90, poses: [ui.neutralPose] }
    for (const api of [ui, cjs]) {
      const html = render(h(api.DanceSequencer, { defaultRoutine: initial }))
      assert.match(html, /CINCO Dance Sequencer/)
      assert.ok(html.includes('90 BPM'))
      assert.ok(!html.includes('base64,'))
      assert.equal((html.match(/<title>(Left|Right) /g) ?? []).length, 8)
      assert.ok(html.includes('Pose 1 / 1'))
      assert.ok(html.includes('aria-label="Timeline"'))
      assert.match(html, /<button[^>]*disabled=""[^>]*>Remove/)
      const svg = render(h(api.RiggedFigure, { name, pose: { rightArm: -120, rightElbow: -34 } }))
      assert.match(svg, /rotate\(-120\)/)
      assert.match(svg, /rotate\(-154\)/)
      assert.ok(!svg.includes('draggable'))
    }
  }
})

test('the editable 4d3d3d3 preset swings both ways and is independent across calls', () => {
  const routine = ui.engage4d3d3d3()
  assert.equal(routine.name, 'celery')
  assert.equal(routine.poses.length, 4)
  assert.equal(routine.poses.length * 60 / routine.bpm, 1.6)
  assert.ok(routine.poses[0].lean > 0 && routine.poses[2].lean < 0)
  assert.deepEqual(ui.parseRoutine(JSON.stringify(routine)), routine)
  const frame = beat => render(h(ui.RoutinePlayer, { routine, beat }))
  assert.notEqual(frame(0), frame(0.5))
  assert.equal(frame(0), frame(4))
  routine.poses[0].lean = 0
  assert.notEqual(ui.engage4d3d3d3().poses[0].lean, 0)
})

test('pose export can round-trip all four solved limbs, even at motion limits', () => {
  for (const name of ui.sequenceNames) {
    const poses = []
    for (const limb of ['leftArm', 'rightArm', 'leftLeg', 'rightLeg']) {
      const rig = ui.rigGeometry[name]
      const { root } = ui.chain(rig, ui.neutralPose, limb)
      for (const target of [root, { x: -1000, y: 500 }, { x: 46, y: 117 }]) {
        poses.push(ui.solveLimb(rig, ui.neutralPose, limb, target, 'end'))
      }
    }
    const saved = JSON.stringify({ name, poses, bpm: 105 })
    assert.deepEqual(ui.parseRoutine(saved), JSON.parse(saved))
  }
})
