import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { SequencePlayer, sequenceNames, sequenceSources } from 'celery-man-ui'

const cjs = createRequire(import.meta.url)('celery-man-ui')
const player = props => render(h(SequencePlayer, props))
const ranges = html => html.match(/<input\b[^>]*type="range"[^>]*>/g) ?? []

test('ESM and CommonJS expose the player and all three source sets', () => {
  for (const api of [{ SequencePlayer, sequenceNames, sequenceSources }, cjs]) {
    assert.ok(api.SequencePlayer)
    assert.deepEqual(api.sequenceNames, ['celery', 'oyster', 'tayne'])
    for (const name of api.sequenceNames) {
      for (const key of ['dance', 'closeup', 'music']) {
        const src = api.sequenceSources[name][key]
        assert.ok(typeof src === 'string' && src.trim(), `Missing ${name}.${key}`)
      }
    }
  }
})

test('the default player renders muted looping videos, audio and labeled sliders on the server', () => {
  const html = player()
  const videos = html.match(/<video\b[^>]*>/g) ?? []
  assert.equal(videos.length, 2)
  for (const tag of videos) {
    assert.ok(/\smuted\b/.test(tag))
    assert.ok(/\sloop\b/.test(tag))
  }
  assert.equal(html.match(/<audio\b/g)?.length, 1)
  const sliders = ranges(html)
  for (const label of ['Speed', 'Loop length', 'Volume']) {
    assert.ok(sliders.some(tag => tag.includes(`aria-label="${label}"`)), label)
  }
})

test('controlled values reach the corresponding sliders', () => {
  const sliders = ranges(player({ sequence: 'oyster', speed: 1.5, loopLength: 75, volume: 42 }))
  for (const [label, value] of [['Speed', 1.5], ['Loop length', 75], ['Volume', 42]]) {
    const input = sliders.find(tag => tag.includes(`aria-label="${label}"`))
    assert.ok(input?.includes(`value="${value}"`), label)
  }
})

test('triple mode renders three videos and sliders can be hidden', () => {
  const html = player({ sequence: 'tayne', triple: true, showSliders: false })
  assert.equal(html.match(/<video\b/g)?.length, 3)
  assert.equal(ranges(html).length, 0)
})

test('a partial source override supplies both camera views and the music', () => {
  const celery = { dance: 'dance.mp4', closeup: 'face.mp4', music: 'theme.mp3' }
  const html = render(h(cjs.SequencePlayer, { sequence: 'celery', sources: { celery } }))
  for (const src of Object.values(celery)) {
    assert.ok(html.includes(`src="${src}"`), `Missing source ${src}`)
  }
})

test('each bundled recording matches the original file, with no remote dependencies', () => {
  const files = {
    celery: ['celery2.mp4', 'celery4.mp4', 'celery.mp3'],
    oyster: ['oyster1.mp4', 'oyster3.mp4', 'oyster.mp3'],
    tayne: ['tayne3.mp4', 'tayne4.mp4', 'tayne.mp3'],
  }
  for (const api of [{ sequenceSources }, cjs]) {
    for (const name of sequenceNames) {
      for (const [i, key] of ['dance', 'closeup', 'music'].entries()) {
        const src = api.sequenceSources[name][key]
        const mime = key === 'music' ? 'audio/mpeg' : 'video/mp4'
        assert.ok(src.startsWith('data:' + mime + ';base64,'))
        const bytes = Buffer.from(src.split(',')[1], 'base64')
        assert.ok(bytes.equals(readFileSync(new URL('../media/' + files[name][i], import.meta.url))))
      }
    }
  }
  assert.ok(!player().includes('base64,'), 'SSR must not inline the recordings in markup')
})
