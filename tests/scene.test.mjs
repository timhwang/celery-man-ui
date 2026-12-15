import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { commands } from '../cinco/commands.ts'
import { boot, dancers, jump, run, script } from '../cinco/scene.ts'

const say = (scene, text) => run(scene, text, commands(text))
const visible = scene => dancers.filter(name => scene.actors[name].visible)

test('each computer voice cue has a sound file on the site', () => {
  const cues = new Set([boot().cue, ...script.map(line => line.cue)])
  for (const cue of cues) {
    if (!cue) continue
    const path = new URL('../public/cinco-sounds/' + cue + '.mp3', import.meta.url)
    assert.ok(statSync(path).size > 0, cue)
  }
})

test('all 17 prompts advance by one step and preserve the order of visual cues', () => {
  assert.equal(script.length, 17)
  let s = boot()
  assert.equal(s.cue, 'hello')
  for (const [i, prompt] of script.entries()) {
    const previousOverlay = s.overlay
    s = say(s, prompt.line)
    assert.equal(s.step, i + 1, prompt.line)
    assert.equal(s.message, prompt.response)
    assert.equal(s.cue, prompt.cue)
    assert.equal(s.overlay, prompt.overlay === 'keep' ? previousOverlay : prompt.overlay)
    if (i === 1) assert.equal(s.actors.celery.special, true)
    if (i === 2) assert.deepEqual(visible(s), ['celery', 'oyster'])
    if (i === 8) assert.equal(s.actors.tayne.wobble, true)
    if (i === 9) assert.equal(s.actors.tayne.copies, 3)
    if (i >= 12 && i <= 15) assert.deepEqual(visible(s), [])
    if (i === 12 || i === 13) assert.equal(s.overlay, 'missing')
    if (i === 14) assert.equal(s.overlay, 'phone')
    if (i === 15) assert.equal(s.overlay, undefined)
  }
  assert.deepEqual(visible(s), ['tayne'])
  assert.equal(s.message, '')
  assert.equal(s.overlay, 'finale')
})

test('common dictation variants follow the same script', () => {
  const lines = [
    'Hey computer, load up Salary Man please', 'Could you kick up the four D three D three D three?',
    'Add sequence Oister', 'Print Oyster smiling', 'Excuse me, computer?', 'Anything new?',
    'Sure!', 'Now Tain I can get into', 'Could I see a hat bobble?', 'And a flare gun stow?',
    'Could you generate a new Tane?', 'New Tain', 'Uh-huh', 'Whoa!', 'I am fine',
    'Hold my calls', 'We have important work to do',
  ]
  let s = boot()
  for (const [index, line] of lines.entries()) {
    s = say(s, line)
    assert.equal(s.step, index + 1, line)
  }
  assert.equal(s.overlay, 'finale')
})

test('an improvised detour keeps the next scripted line and the previous scene intact', () => {
  const first = say(boot(), 'load celery man')
  const detour = say(first, 'Put Oyster on the left and make him twice as big')
  assert.equal(detour.step, 1)
  assert.deepEqual(visible(first), ['celery'])
  assert.equal(detour.actors.oyster.x, -1)
  assert.equal(detour.actors.oyster.size, 1.6)
  const free = say(detour, 'enter free play')
  const swing = say(free, '4d3d3d3')
  assert.equal(swing.actors.celery.special, true)
  assert.equal(swing.step, 1)
  const back = say(swing, 'resume script')
  assert.equal(back.free, false)
  assert.equal(say(back, '4d3d3d3').step, 2)
  assert.equal(say(back, 'not a recognized instruction').step, 1)
  assert.equal(say(back, 'next').step, 2)
  assert.deepEqual(visible(say(back, 'reset')), ['celery'])
  assert.equal(say(back, 'start over').step, 0)
})

test('discoverable terminal panels preserve the greeting, script position and current cue', () => {
  for (const s of [boot(), jump(boot(), 3), jump(boot(), 11), say(boot(), 'Free Play')]) {
    for (const line of ['commands', 'Help', 'Open the Skydive briefing']) {
      assert.deepEqual(say(s, line), {...s, panel:'commands'})
    }
    for (const line of ['controls', 'Computer, open the control panel please']) {
      assert.deepEqual(say(s, line), {...s, panel:'controls'})
    }
  }
  const controls = say(say(boot(), 'Load Oyster and open controls'), 'Make Oyster bigger')
  assert.equal(controls.panel, 'controls')
  assert.equal(controls.actors.oyster.size, 1.5)
  assert.equal(say(controls, 'Restart').panel, undefined)
})

test('free play combines independent motion, poses, and desktop controls', () => {
  let s = say(boot(), 'freestyle')
  s = say(s, 'Make three Taynes dance backwards')
  assert.equal(s.actors.tayne.copies, 3)
  assert.equal(s.actors.tayne.reverse, true)
  s = say(s, 'Add Celery Man and raise his left arm and right leg')
  assert.ok(s.actors.celery.pose.leftArm > 90)
  assert.ok(s.actors.celery.pose.rightLeg < -30)
  s = say(s, 'Lower his left arm')
  assert.equal(s.actors.celery.pose.leftArm, 24)
  assert.ok(s.actors.celery.pose.rightLeg < -30)
  s = say(s, 'Pause everyone and set the background purple')
  assert.ok(dancers.every(name => s.actors[name].paused))
  assert.equal(s.color, 'purple')
  s = say(s, 'Play Oyster and set his speed to half, volume 20%, scanlines off')
  assert.equal(s.actors.oyster.speed, .5)
  assert.equal(s.actors.oyster.paused, false)
  assert.equal(s.actors.tayne.paused, true)
  assert.equal(s.volume, .2)
  assert.equal(s.lines, false)
  assert.deepEqual(visible(say(s, 'solo oyster')), ['oyster'])
  assert.deepEqual(visible(say(s, 'clear desktop')), [])
  assert.equal(s.step, 0)
})

test('the printer, phone and error commands open the correct scenes', () => {
  const printer = say(boot(), 'Print a photo of Oyster')
  assert.equal(printer.overlay, 'printer')
  assert.equal(printer.active, 'oyster')
  const phone = jump(printer, 15)
  assert.equal(phone.overlay, 'phone')
  assert.equal(say(phone, 'answer the phone').overlay, undefined)
  assert.equal(say(phone, 'decline').overlay, undefined)
  assert.equal(say(phone, 'show an error').overlay, 'crash')
})

test('print jobs are issued only for a fresh print request, never by rewinding or repeating', () => {
  const before = jump(boot(), 3)
  const print = say(before, script[3].line)
  assert.equal(print.printRequest, print.serial)
  assert.equal(print.active, 'oyster')
  assert.equal(print.step, 4)
  assert.equal(say(print, 'repeat').printRequest, undefined)
  assert.equal(say(before, 'next').printRequest, undefined)
  assert.equal(jump(print, 4).printRequest, undefined)
  assert.equal(say(print, 'reset').printRequest, undefined)
  for (const text of ['do not print Oyster', 'cancel print', 'stop printing', 'no printout', 'skip print', 'avoid print', 'disable print']) {
    assert.equal(say(before, text).printRequest, undefined)
  }
  const other = say(before, 'Print Tayne')
  assert.equal(other.step, 3)
  assert.equal(other.active, 'tayne')
  assert.equal(other.printRequest, other.serial)
  const another = say(other, 'Print Celery Man')
  assert.equal(another.active, 'celery')
  assert.notEqual(another.printRequest, other.printRequest)
})

test('the print cue opens one dialog and a stray spoken confirmation cannot start another', () => {
  const before = jump(boot(), 3)
  for (const request of [say(before, 'Print'), say(before, 'Print Oyster smiling'), run(before, '', [{kind:'print'}])]) {
    assert.equal(request.step, 4)
    assert.equal(request.overlay, 'printer')
    assert.equal(request.printRequest, request.serial)
    assert.equal(say(request, 'Print.'), request)
    assert.equal(say(request, 'Print, please!'), request)
    const resume = say(request, 'Computer?')
    assert.equal(resume.step, 5)
    assert.equal(resume.overlay, undefined)
    assert.equal(resume.printRequest, undefined)
  }
  const skip = say(before, 'Skip print')
  assert.equal(skip.step, 4)
  assert.equal(skip.printRequest, undefined)
  assert.equal(say(skip, 'Print').printRequest, skip.serial + 1)
})

test('Continue scene plays the archive dialogue one line at a time without changing dancer playback commands', () => {
  const before = jump(boot(), 10)
  const first = say(before, 'Continue scene')
  assert.equal(first.step, 11)
  assert.equal(first.overlay, 'repeat')
  const second = say(first, 'Please continue the scene.')
  assert.equal(second.step, 12)
  assert.equal(second.overlay, 'warning')
  const confirmed = say(second, 'Yes')
  assert.equal(confirmed.overlay, 'missing')
  assert.deepEqual(visible(confirmed), [])
  assert.equal(say(say(confirmed, 'Oh!'), 'I’m okay.').overlay, 'phone')
  const playback = say(say(before, 'Pause Tayne'), 'Continue Tayne')
  assert.equal(playback.step, 10)
  assert.equal(playback.actors.tayne.paused, false)
  assert.equal(say(jump(boot(), 3), 'Continue scene').printRequest, undefined)
})

test('the computer says Paul after the reaction and waits for the next line before the call', () => {
  const archive = say(jump(boot(), 12), 'Mm-hmm.')
  assert.equal(archive.cue, 'reveal')
  for (const line of ['Oh, [bleep]!', 'Oh!', 'continue scene']) {
    const reply = say(archive, line)
    assert.equal(reply.message, 'Paul?')
    assert.equal(reply.cue, 'paul')
    assert.equal(reply.overlay, 'missing')
    assert.equal(script[reply.step].line, 'I’m okay.')
    const replay = say(reply, 'repeat')
    assert.equal(replay.cue, 'paul')
    assert.equal(replay.step, reply.step)
    assert.equal(say(replay, 'I’m okay.').cue, 'call')
  }
})

test('Nude Tayne shows the missing footage error after confirmation or directly in free play', () => {
  const ask = say(jump(boot(), 10), 'Is there a way to generate a nude Tayne?')
  assert.equal(ask.overlay, 'repeat')
  const warning = say(ask, 'Nude. Tayne.')
  assert.equal(warning.overlay, 'warning')
  const yes = say(warning, 'yes')
  assert.equal(yes.overlay, 'missing')
  assert.deepEqual(visible(yes), [])
  assert.equal(yes.cue, 'reveal')
  assert.equal(say({...yes, overlay:undefined}, 'Oh!').overlay, undefined)
  const cast = say(say(boot(), 'free play'), 'Play everyone')
  assert.deepEqual(visible(cast), dancers)
  const detour = say(cast, 'Nude Tayne')
  assert.equal(detour.step, 0)
  assert.equal(detour.overlay, 'missing')
  assert.deepEqual(visible(detour), [])
  const restored = say(detour, 'Load Tayne')
  assert.equal(restored.overlay, undefined)
  assert.deepEqual(visible(restored), ['tayne'])
  assert.equal(restored.actors.tayne.copies, 1)
  assert.equal(restored.actors.tayne.paused, false)
})

test('the final line replaces improvised windows and rewinding restores the correct scene', () => {
  const finale = say(say(boot(), 'load celery and oyster'), 'we have important work to do')
  assert.equal(finale.overlay, 'finale')
  assert.equal(finale.step, script.length)
  assert.deepEqual(visible(finale), ['tayne'])
  const back = jump(finale, finale.step-1)
  assert.deepEqual(visible(back), [])
  assert.equal(back.overlay, undefined)
  assert.equal(jump(finale, 14).overlay, 'missing')
  assert.equal(say(back, 'next').overlay, 'finale')
  assert.equal(say(finale, 'restart').overlay, 'intro')
})

test('previous and next navigate the script without triggering another print job', () => {
  const first = boot()
  assert.equal(say(first, 'previous'), first)
  const second = say(first, 'next')
  assert.equal(second.step, 1)
  assert.equal(say(second, 'previous cue').step, 0)
  assert.equal(say(second, 'go back one line').step, 0)
  const rewind = say(jump(first, 5), 'previous')
  assert.equal(rewind.step, 4)
  assert.equal(rewind.overlay, 'printer')
  assert.equal(rewind.printRequest, undefined)
  assert.equal(say(rewind, 'next').step, 5)
  assert.equal(say(jump(first, 17), 'previous').step, 16)
})
