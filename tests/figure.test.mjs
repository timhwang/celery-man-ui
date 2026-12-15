import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { DanceFigure, figureSources, sequenceNames } from 'celery-man-ui'

const cjs = createRequire(import.meta.url)('celery-man-ui')
const figure = props => render(h(DanceFigure, props))

// Read the image headers without a browser or a native image decoder.
function sheetSize(url) {
  assert.ok(/^data:image\/(webp|png);base64,/.test(url), 'Missing embedded sheet')
  const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
  if (bytes.toString('ascii', 1, 4) === 'PNG') {
    assert.ok([4, 6].includes(bytes[25]) || bytes.includes('tRNS'), 'Expected PNG transparency')
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
  }
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  if (bytes.toString('ascii', 12, 16) === 'VP8L') {
    const bits = bytes.readUInt32LE(21)
    assert.ok(bits & (1 << 28), 'Expected lossless WebP transparency')
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]
  }
  assert.equal(bytes.toString('ascii', 12, 16), 'VP8X')
  assert.ok(bytes[20] & 0x10, 'Expected WebP transparency')
  return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
}

test('both package formats contain three transparent sheets with valid frame maps', () => {
  for (const name of sequenceNames) {
    const { src, width, height, columns, rows, fps, frames } = figureSources[name]
    assert.ok(cjs.figureSources[name].src === src)
    assert.deepEqual(sheetSize(src), [width * columns, height * rows])
    assert.ok(Number.isFinite(fps) && fps > 0)
    assert.ok(new Set(frames).size > 1)
    assert.ok(frames.every(i => Number.isInteger(i) && i >= 0 && i < columns * rows))
  }
})

test('the standalone sprite reserves its size without embedding sheet bytes in server markup', () => {
  assert.equal(figure(), render(h(cjs.DanceFigure)))
  for (const [name, label] of Object.entries({ celery: 'Celery Man', oyster: 'Oyster', tayne: 'Tayne' })) {
    const html = figure({ name })
    const { width, height, columns, rows } = figureSources[name]
    assert.ok(html.includes('role="img"') && html.includes(`aria-label="${label}"`))
    assert.ok(html.includes(`aspect-ratio:${width} / ${height}`))
    assert.ok(html.includes(`background-size:${100 * columns}% ${100 * rows}%`))
    assert.ok(!html.includes('base64,'))
  }
})

test('subframe layers share a sheet and blend in isolation from the backdrop', () => {
  for (const props of [{ speed: 0.1 }, { reverse: true }, { move: '4d3d3d3', loopLength: 50 }]) {
    const html = figure(props)
    assert.equal((html.match(/background-image:var\(--cm-figure-sheet\)/g) ?? []).length, 2)
    assert.match(html, /isolation:isolate/)
    assert.match(html, /opacity:0;mix-blend-mode:plus-lighter/)
    assert.doesNotMatch(html, /base64,/)
  }
})

test('static and controlled playback reserve one exact pose regardless of direction or speed', () => {
  const pose = figure({ frame: 7 })
  assert.equal(figure({ frame: 7, reverse: true, speed: 0.1 }), pose)
  assert.equal(figure({ frame: 7, paused: true }), pose)
  assert.equal(figure({ frame: 7, speed: 0 }), pose)
  assert.equal(figure({ frame: 7, loopLength: 0 }), figure({ frame: 0 }))
})

test('a controlled pose uses playback order, clamps out-of-range frames and supports mirroring', () => {
  for (const name of sequenceNames) {
    const { frames } = figureSources[name]
    const pose = frame => figure({ name, frame })
    assert.equal(pose(-1), pose(0))
    assert.equal(pose(frames.length), pose(frames.length - 1))
    assert.notEqual(pose(0), pose(frames.findIndex(i => i !== frames[0])))
    const duplicate = frames.findIndex((cell, i) => frames.indexOf(cell) !== i)
    if (duplicate !== -1) assert.equal(pose(duplicate), pose(frames.indexOf(frames[duplicate])))
  }
  const html = figure({ mirrored: true, className: 'extra', style: { width: '50%' }, 'aria-label': 'Dancer' })
  assert.match(html, /scale:-1 1/)
  assert.match(html, /class="cm-dance-figure extra"/)
  assert.match(html, /width:50%/)
  assert.match(html, /aria-label="Dancer"/)
})

test('studio exposes each dancer and accessible controls without autoplaying audio or inlining media in HTML', () => {
  const html = render(h(cjs.FigureStage, { defaultSelected: 'tayne' }))
  assert.equal((html.match(/class="cm-dance-figure"/g) ?? []).length, 3)
  assert.match(html, /aria-label="Move Tayne" aria-pressed="true"/)
  for (const name of ['Size', 'Speed', 'Rotation', 'Pose', 'Music track', 'Backdrop']) {
    assert.ok(html.includes(`aria-label="${name}"`))
  }
  assert.match(html, /<audio loop="" preload="none"/)
  assert.doesNotMatch(html, /base64,|autoPlay/)
})
