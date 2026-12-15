import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import * as ui from 'celery-man-ui'

const require = createRequire(import.meta.url)

test('the built package exposes the same components to ESM and CommonJS', () => {
  const cjs = require('celery-man-ui')
  for (const name of [
    'Desktop', 'Window', 'Button', 'Input', 'Slider', 'Checkbox', 'Radio',
    'Select', 'Progress', 'StatusBar', 'IdentityScan', 'PixelIcon',
    'SequenceList', 'Terminal', 'MediaFrame', 'Dialog', 'Shortcut', 'Fieldset',
  ]) {
    assert.ok(ui[name], `Missing ESM export: ${name}`)
    assert.ok(cjs[name], `Missing CommonJS export: ${name}`)
  }
  assert.equal(render(h(cjs.Button, null, 'Run')), render(h(ui.Button, null, 'Run')))
})

test('the public stylesheet resolves to the distributed CSS', () => {
  const path = require.resolve('celery-man-ui/styles.css')
  assert.match(readFileSync(path, 'utf8'), /\{[^}]*:[^}]*\}/)
})

test('desktop windows and terminal output render without a browser', () => {
  const html = render(h(ui.Desktop, { theme: 'grape' },
    h(ui.Window, { title: 'Console' },
      h(ui.Terminal, { lines: ['Ready <Paul>'] }),
      h(ui.StatusBar, null, 'Connected'))))
  assert.match(html, /Console/)
  assert.match(html, /Ready &lt;Paul&gt;/)
  assert.match(html, /Connected/)
})

test('native controls preserve their form behavior', () => {
  assert.match(render(h(ui.Button)), /<button\b[^>]*type="button"/)
  assert.match(render(h(ui.Button, { type: 'submit' })), /<button\b[^>]*type="submit"/)
  assert.match(render(h(ui.Input, { name: 'user' })), /<input\b[^>]*name="user"/)
  assert.match(render(h(ui.Slider)), /<input\b[^>]*type="range"/)
  assert.match(render(h(ui.Checkbox, { label: 'Loop' })), /<input\b[^>]*type="checkbox"/)
  assert.match(render(h(ui.Radio, { label: 'Mono' })), /<input\b[^>]*type="radio"/)
  assert.match(render(h(ui.Select, null, h('option', null, 'Tayne'))), /<select\b.*Tayne/)
})

test('progress reports the clamped value to assistive technology', () => {
  for (const [value, max, expected] of [[-1, 50, 0], [7, 50, 7], [64, 50, 50], [101, undefined, 100]]) {
    const html = render(h(ui.Progress, { value, max, 'aria-label': 'Loading' }))
    assert.match(html, /role="progressbar"/)
    assert.match(html, /aria-label="Loading"/)
    assert.ok(html.includes(`aria-valuenow="${expected}"`), html)
  }
})

test('icons distinguish decoration from labeled content', () => {
  assert.match(render(h(ui.PixelIcon, { name: 'folder' })), /aria-hidden="true"/)
  const named = render(h(ui.PixelIcon, { name: 'computer', title: 'Workstation' }))
  assert.match(named, /role="img"/)
  assert.match(named, /<title>Workstation<\/title>/)
})
