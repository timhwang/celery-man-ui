import test from 'node:test'
import assert from 'node:assert/strict'
import { commands } from '../cinco/commands.ts'

test('compound commands preserve targets, verbs and the order of actions', () => {
  assert.deepEqual(commands('Put Oyster on the left and make him twice as big'), [
    { kind: 'move', who: 'oyster', value: 'left' },
    { kind: 'size', who: 'oyster', amount: 1.6 },
  ])
  assert.deepEqual(commands('Make three Taynes dance backwards'), [
    { kind: 'triple', who: 'tayne', enabled: true },
    { kind: 'dance', who: 'tayne' },
    { kind: 'reverse', who: 'tayne', enabled: true },
  ])
  assert.deepEqual(commands('Load Celery Man and Oyster, then add Tayne.'), [
    {kind: 'load', who: 'celery'}, {kind: 'add', who: 'oyster'}, {kind: 'add', who: 'tayne'},
  ])
  assert.deepEqual(commands('Mirror everyone, then pause Tane and Oister'), [
    {kind: 'mirror', who: 'all', enabled: true}, {kind: 'pause', who: 'tayne'}, {kind: 'pause', who: 'oyster'},
  ])
})

test('dictation variants and polite requests map to the correct dancer', () => {
  for (const [line, kind, who] of [
    ['Computer, could you please load up Salary Man?', 'load', 'celery'],
    ['Add sequence Oy Ster.', 'add', 'oyster'],
    ['Can I get a print out of Oyster smiling?', 'print', 'oyster'],
    ['Could you kick up the, uh, four dee three dee three dee three?', 'special', 'celery'],
    ['Engage 4D3D3D3!', 'special', 'celery'],
    ['Let me see a hat bobble.', 'wobble', 'tayne'],
    ['And a flarhgunnstow?', 'flar', 'tayne'],
    ['Flare gun stow!', 'flar', 'tayne'],
    ['Can I get a close-up of Tain?', 'focus', 'tayne'],
  ]) {
    const [action, ...rest] = commands(line)
    assert.equal(action?.kind, kind, line)
    assert.equal(action?.who, who, line)
    assert.deepEqual(rest, [], line)
  }
})

test('body sides and directions are independent', () => {
  assert.deepEqual(commands('Raise Celery Man’s left arm and lower his right foot'), [
    {kind: 'pose', who: 'celery', value: 'leftArm', enabled: true},
    {kind: 'pose', who: 'celery', value: 'rightLeg', enabled: false},
  ])
  assert.deepEqual(commands('Both hands up'), [{kind: 'pose', value: 'arms', enabled: true}])
  assert.deepEqual(commands('Move him to the middle'), [{kind: 'move', value: 'center'}])
})

test('numeric phrases use absolute amounts and respect desktop limits', () => {
  for (const [line, kind, amount] of [
    ['Volume fifty percent', 'volume', .5], ['Volume 90%', 'volume', .9],
    ['Speed 0.1x', 'speed', .25], ['Speed 800%', 'speed', 3],
    ['One and a half times normal speed', 'speed', 1.5],
    ['Size 5%', 'size', .5], ['Make him 2x bigger', 'size', 1.6],
  ]) assert.deepEqual(commands(line), [{kind, amount}], line)
})

test('controls for color, sound, and scanlines stay separate', () => {
  assert.deepEqual(commands('Make the background purple, mute the music and toggle scan lines'), [
    {kind:'color', value:'purple'}, {kind:'music', enabled:false}, {kind:'scanlines'},
  ])
  assert.deepEqual(commands('Music on and scanlines off'), [
    {kind:'music', enabled:true}, {kind:'scanlines', enabled:false},
  ])
})

test('unknown input is ignored and the two Tayne commands have distinct actions', () => {
  for (const line of ['', 'Please.', 'What is the weather?', 'Call my wife', 'Open a web browser']) {
    assert.deepEqual(commands(line), [], line)
  }
  for (const text of ['Nude. Tayne.', 'Nude Tayne', 'Show me a pixelated Tayne', 'Topless Tane']) {
    assert.deepEqual(commands(text), [{kind:'reveal'}])
  }
  assert.deepEqual(commands('We have important work to do.'), [{kind:'finale'}])
  assert.deepEqual(commands('Show an error'), [{kind:'error'}])
})
