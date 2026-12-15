import test from 'node:test'
import assert from 'node:assert/strict'
import { leadingWindow, windowCount, windowTop, stackComplete } from '../cinco/cascade.ts'

test('the first pass follows the original offsets and staggered entries', () => {
  const frames = [0,4,8,11,14,16,18,20,22,25,29,32,34,38,41]
  const y = [-72,8,51,92,132,174,214,176,137,97,55,8,47,88,128]
  for (const [i, frame] of frames.entries()) {
    if (i) assert.equal(leadingWindow(frame-1),i-1)
    assert.equal(leadingWindow(frame),i)
    assert.ok(Math.abs(windowTop(i)*7.2 - y[i]) < 9)
  }
})

test('the complete stack reverses without jumps or unbounded growth', () => {
  assert.equal(leadingWindow(stackComplete), windowCount-1)
  assert.equal(leadingWindow(stackComplete + 69), 0)
  for (let frame = 1; frame < 3000; frame++) {
    const i = leadingWindow(frame)
    assert.ok(i >= 0 && i < windowCount)
    assert.ok(Math.abs(i-leadingWindow(frame-1)) <= 1)
  }
})
