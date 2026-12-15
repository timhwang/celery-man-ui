import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { DanceFigure, FigureStage, SequencePlayer, figureSources, specialSource } from 'celery-man-ui'

test('4d3d3d3 ships its own complete Celery Man dance in both package formats', () => {
  const cjs = createRequire(import.meta.url)('celery-man-ui')
  const { src, frames, columns, rows } = specialSource
  const file = readFileSync(new URL('../media/figures/4d3d3d3.webp', import.meta.url))
  assert.ok(src === 'data:image/webp;base64,' + file.toString('base64'))
  assert.ok(cjs.specialSource.src === src && src !== figureSources.celery.src)
  assert.ok(new Set(frames).size > 1)
  assert.ok(frames.every(i => Number.isInteger(i) && i >= 0 && i < columns * rows))
})

test('special move supports posing and loop length and only applies to Celery Man', () => {
  const pose = (frame, loopLength) => render(h(DanceFigure, { move: '4d3d3d3', frame, loopLength }))
  const end = specialSource.frames.length - 1
  assert.match(pose(0), /Celery Man performing 4d3d3d3/)
  assert.equal(pose(9999), pose(end))
  assert.equal(pose(end, 50), pose(Math.round((end + 1) / 2) - 1))
  for (const name of ['oyster', 'tayne']) {
    assert.equal(render(h(DanceFigure, { name, move: '4d3d3d3' })), render(h(DanceFigure, { name })))
  }
})

test('special playback replaces the video grid, retaining a single music track and playback controls', () => {
  const html = render(h(SequencePlayer, { special: true, contrast: 120, loopLength: 50 }))
  assert.match(html, /cm-picture cm-special/)
  assert.match(html, /contrast\(120%\)/)
  assert.doesNotMatch(html, /<video|cm-triple|base64,/)
  assert.equal((html.match(/<audio/g) ?? []).length, 1)
  assert.match(html, /aria-label="Pause sequence"/)
  assert.match(html, /aria-label="Loop length"[^>]*value="50"/)
  const other = render(h(SequencePlayer, { special: true, sequence: 'tayne', triple: true }))
  assert.equal((other.match(/<video/g) ?? []).length, 3)
  assert.doesNotMatch(other, /4d3d3d3/)
})

test('the stage offers the special move only when Celery Man is selected', () => {
  assert.match(render(h(FigureStage)), />4d3d3d3<\/button>/)
  assert.doesNotMatch(render(h(FigureStage, { defaultSelected: 'oyster' })), />4d3d3d3<\/button>/)
})
