import test from 'node:test'
import assert from 'node:assert/strict'
import { initialStudio, updateStudio } from '../demo/studio.ts'

test('the Skydive example keeps independent dancers and remembers the last target', () => {
  const start = initialStudio()
  const before = structuredClone(start)
  const duet = updateStudio(start, 'Pause Oyster and reverse Tayne.')
  assert.equal(duet.active, 'tayne')
  assert.equal(duet.dancers.oyster.paused, true)
  assert.equal(duet.dancers.tayne.reverse, true)
  const faster = updateStudio(duet, 'faster')
  assert.deepEqual(faster.dancers.tayne, {speed: 1.5, paused: false, reverse: true})
  assert.equal(faster.dancers.oyster.speed, 1)
  assert.equal(duet.dancers.tayne.speed, 1)
  assert.equal(updateStudio(faster, 'play Oyster').dancers.oyster.paused, false)
  assert.deepEqual(start, before)
})

test('selection directs follow-ups, speed stays in bounds and reset restores the cast', () => {
  const start = initialStudio()
  let s = updateStudio(start, 'Pause Tayne and SELECT Celery Man')
  assert.equal(s.active, 'celery')
  for (let i = 0; i < 6; i++) s = updateStudio(s, 'faster')
  assert.equal(s.dancers.celery.speed, 3)
  assert.equal(updateStudio(s, 'slower').dancers.celery.speed, 2.5)
  for (let i = 0; i < 6; i++) s = updateStudio(s, 'slower')
  assert.equal(s.dancers.celery.speed, 0.5)
  assert.equal(s.dancers.tayne.paused, true)
  const reset = updateStudio(s, 'Reset')
  assert.deepEqual(reset.dancers, start.dancers)
  assert.equal(reset.active, start.active)
})

test('an invalid clause leaves the whole scene unchanged and gives feedback', () => {
  const s = updateStudio(initialStudio(), 'Reverse Oyster')
  const before = structuredClone(s)
  for (const line of ['Teleport', 'Pause Paul', 'Pause Tayne and teleport and play Oyster']) {
    const next = updateStudio(s, line)
    assert.deepEqual(next.dancers, before.dancers, line)
    assert.equal(next.active, before.active, line)
    assert.ok(next.reply.trim(), line)
    assert.notEqual(next.reply, before.reply, line)
  }
})
