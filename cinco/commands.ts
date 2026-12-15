export type Dancer = 'celery' | 'oyster' | 'tayne'
export type Action = {
  kind: 'load' | 'add' | 'focus' | 'close' | 'print' | 'mirror' | 'reverse' | 'pause' | 'play'
    | 'wobble' | 'flar' | 'special' | 'triple' | 'solo' | 'dance' | 'music' | 'volume' | 'speed'
    | 'size' | 'move' | 'color' | 'scanlines' | 'tile' | 'clear' | 'reset' | 'commands' | 'controls' | 'repeat'
    | 'next' | 'previous' | 'restart' | 'freestyle' | 'script' | 'answer' | 'ignore' | 'error' | 'pose' | 'reveal' | 'finale'
  who?: Dancer | 'all'
  value?: string
  amount?: number
  enabled?: boolean
}

// Normalize common dictation variants before splitting into clauses.
function normalize(text: string) {
  return text.toLowerCase().replace(/['’]s\b/g, '').replace(/['’]/g, '').replace(/-(?!\d)/g, ' ')
    .replace(/,\s*(?:uh|um)\s*,/g, ' ')
    .replace(/\b(?:salary|cell?er[yi]|seller y|sell a re|sell?ery|celeryman|celebrity man)s?(?: m[ae]n)?\b/g, 'celery')
    .replace(/\b(?:oysters?|oisters?|oy ster|oy stir|oi stir)\b/g, 'oyster')
    .replace(/\b(?:tayne?|tane|tain[e]?|thane|tame|tyne|t pain)s?\b/g, 'tayne')
    .replace(/\b(nude|naked|topless|shirtless|pixelated)[\s,.!?]+tayne\b/g, '$1 tayne')
    .replace(/\b(?:4|four|for)\s*(?:d|dee)(?:\s*(?:three|3)\s*(?:d|dee)){2}(?:\s*(?:three|3))?\b/g, 'special')
    .replace(/\bforty (?:thirty |three d ){2}three\b/g, 'special')
    .replace(/\bfl[ae]+i?r[egh]*\s*g[aeu]n+\s*st[oa][wve]*\b/g, 'flar')
    .replace(/\b(?:please|computer|kindly|could you|would you|can you|can i|could i|let me|hey|okay|uh|um|a little bit of)\b/g, '')
    .replace(/\b(?:one point five|one and a half)\b/g, '1.5')
    .replace(/\b(?:two times|two x)\b/g, '2x').replace(/\bper ?cent\b/g, '%')
    .replace(/\b(twenty five|fifty|seventy five|one hundred)\s*%/g, (_, word) =>
      ({'twenty five': 25, fifty: 50, 'seventy five': 75, 'one hundred': 100} as Record<string, number>)[word] + '%')
    .replace(/\s+/g, ' ').trim()
}

const globalCommands: [RegExp, Action['kind']][] = [
  [/\b(?:help|commands|skydive briefing|what can (?:you|i) do|options)\b/, 'commands'],
  [/\b(?:controls|control panel)\b/, 'controls'],
  [/\b(?:restart|reboot|start over|from the beginning|replay the sketch)\b/, 'restart'],
  [/\b(?:free ?style|free ?play|improv(?:ise)?|off script)\b/, 'freestyle'],
  [/\b(?:script(?:ed)?|follow along|back to the sketch|rehearse)\b/, 'script'],
  [/\b(?:repeat|say (?:it|that) again|come again|what did you say)\b/, 'repeat'],
  [/^(?:previous|go back|back)(?: (?:one )?(?:line|cue|step))?$/, 'previous'],
  [/\b(?:next|skip|continue (?:the )?(?:scene|sketch))\b/, 'next'],
  [/\b(?:ignore|decline|reject|hang up|voicemail|not now|dont answer|hold my calls|get it later)\b/, 'ignore'],
  [/\b(?:answer|pick up|take the call)\b/, 'answer'],
  [/\b(?:important work|work to do|tayne finale|multiply tayne windows)\b/, 'finale'],
  [/\b(?:nude|naked|topless|shirtless|pixelated)\b.*\btayne\b|\btayne\b.*\b(?:nude|naked|topless|shirtless|pixelated)\b/, 'reveal'],
  [/\b(?:nsfw|improper coding|error)\b/, 'error'],
  [/\b(?:clear|empty desktop)\b/, 'clear'],
  [/\b(?:reset|restore defaults|back to normal)\b/, 'reset'],
  [/\b(?:tile|arrange|line (?:them |everyone )?up|spread (?:them |everyone )?out)\b/, 'tile'],
]
const colors: Record<string, string> = {
  teal: 'cyan', turquoise: 'cyan', aqua: 'cyan', magenta: 'pink', violet: 'purple', lavender: 'purple',
}

function amount(line: string, fallback: number, min: number, max: number) {
  const match = line.replace(/\b3 (?:copies|celery|oyster|tayne)\b/, '').match(/-?(?:\d+(?:\.\d+)?|\.\d+)\s*%?/)
  let n = fallback
  if (match) {
    n = parseFloat(match[0])
    if (match[0].includes('%') || (max === 1 && n > 1)) n /= 100
  } else if (/\bquarter\b/.test(line)) n = 0.25
  else if (/\bhalf\b/.test(line)) n = 0.5
  else if (/\b(?:twice|double)\b/.test(line)) n = 2
  else if (/\b(?:normal|regular|original)\b/.test(line)) n = 1
  return Math.max(min, Math.min(max, n))
}

function clause(line: string, who: Action['who']): Action[] {
  // Only emit intents for the simulated desktop. No text is executed or forwarded.
  for (const [pattern, kind] of globalCommands) if (pattern.test(line)) return [{kind}]
  const toggle = /\btoggle\b/.test(line) ? {} : {
    enabled: !/\b(?:off|no|stop|disable|disengage|undo|remove|without|dont|mute|silence|forward|forwards)\b/.test(line),
  }
  if (/\bspecial\b/.test(line)) return [{kind: 'special', who: 'celery', ...toggle}]
  if (/\bflar\b/.test(line)) return [{kind: 'flar', who: 'tayne', ...toggle}]
  if (/\b(?:wobbl\w*|hat (?:wabble|woble|wiggle|bobble|waddle))\b/.test(line)) return [{kind: 'wobble', who: 'tayne', ...toggle}]
  if (/\b(?:scan ?lines?|crt)\b/.test(line)) return [{kind: 'scanlines', ...toggle}]
  const color = line.match(/\b(cyan|teal|turquoise|aqua|pink|magenta|purple|violet|lavender|black|green|orange|blue)\b/)?.[1]
  if (color) return [{kind: 'color', value: colors[color] ?? color}]
  if (/\b(?:volume|louder|quieter|softer|turn (?:up|down) (?:the )?(?:music|sound)|turn (?:the )?(?:sound|music|it) (?:up|down))\b/.test(line)) {
    const low = /\b(?:quieter|softer|down|lower|quiet)\b/.test(line)
    const level = /\b(?:off|mute|zero)\b/.test(line) ? 0 : /\b(?:full|max)\b/.test(line) ? 1 : low ? .25 : .85
    return [{kind: 'volume', amount: amount(line, level, 0, 1)}]
  }
  if (/\b(?:music|audio|sound|soundtrack|mute|unmute|silence|play a song)\b/.test(line)) return [{kind: 'music', ...toggle}]

  const actions: Action[] = []
  const actor = (kind: Action['kind'], options: Partial<Action> = {}) =>
    actions.push({kind, ...(who && {who}), ...options})
  if (/\bprint(?: ?out)?\b/.test(line)) {
    if (/\b(cancel|dont|not|never|stop|no|disable|avoid|skip)\b/.test(line)) return []
    return [{kind: 'print', ...(who && {who})}]
  }
  if (/\b(?:focus|select|close up|bring .*front)\b/.test(line)) actor('focus')
  else if (/\b(?:close|dismiss|hide|remove|get rid of)\b/.test(line)) actor('close')
  else if (/\b(?:solo|isolate|only|alone|by himself)\b/.test(line)) actor('solo')
  else if (who && /\b(?:add|include|another|join|alongside|bring in)\b/.test(line)) actor('add')
  else if (who && /\b(?:load|open|replace|switch to|run|boot|launch|generate)\b/.test(line)) actor('load')
  if (/\b(?:triple|triplicate|clone|three copies|3 copies)\b/.test(line)
    || (who !== 'all' && /\b(?:three|3) (?:tayne|oyster|celery)\b/.test(line))) actor('triple', toggle)
  if (/\b(?:pause|freeze|stop|hold still|stand still)\b/.test(line) && !/\b(?:mirror|reverse|backward)/.test(line)) actor('pause')
  else if (/\b(?:dance|dancing|boogie|groove|bust a move|shake it)\b/.test(line)) actor('dance')
  else if (/\b(?:play|resume|continue|unpause|go ahead|start)\b/.test(line)) actor('play')
  if (/\b(?:mirror\w*|flip\w*)\b/.test(line)) actor('mirror', toggle)
  if (/\b(?:reverse\w*|backwards?|forwards?|rewind)\b/.test(line)) actor('reverse', toggle)
  const limb = line.match(/\b(?:(left|right) )?(arms?|hands?|legs?|foot|feet|knees?)\b/)
  if (limb || /\b(?:bow|jump|hop|kick|wave)\b/.test(line)) {
    const bone = /arm|hand/.test(limb?.[2] ?? '') ? 'Arm' : 'Leg'
    const value = limb ? (limb[1] ? limb[1] + bone : bone.toLowerCase() + 's')
      : /\bbow\b/.test(line) ? 'bow' : /\bwave\b/.test(line) ? 'rightArm' : /\bkick\b/.test(line) ? 'rightLeg' : 'jump'
    actor('pose', {value, enabled: !/\b(?:down|lower|drop|relax|rest)\b/.test(line)})
  } else {
    const direction = line.match(/\b(left|right|center|centre|middle|up|down)\b/)?.[1]
    if (direction && !/\b(?:speed|slow|load|boot|pull|bring|turn|scale|zoom|shut|blow|close) (?:\w+ )?(?:up|down)\b/.test(line)) {
      actor('move', {value: /centre|middle/.test(direction) ? 'center' : direction})
    }
  }
  const sizing = /\b(?:size|scale|bigger|big|smaller|small|larger|large|grow|shrink|huge|tiny|giant|zoom|enlarge)\b/.test(line)
  if (/\b(?:speed|slower|slow|fast|faster|accelerate|tempo)\b/.test(line) || (!sizing && /\d\s*x\b/.test(line))) {
    actor('speed', {amount: amount(line, /\bslow/.test(line) ? .5 : 1.5, .25, 3)})
  }
  if (sizing) {
    actor('size', {amount: amount(line, /\b(?:small\w*|shrink|tiny|down|out)\b/.test(line) ? .5 : 1.5, .5, 1.6)})
  }
  if (!actions.length && who && /^(?:(?:show|see|me|the|a|an|get|pull up|bring up|give|more|want|to|i|id|like|sequence) )*(?:celery|oyster|tayne|everyone|all)(?: sequence)?$/.test(line)) actor('load')
  return actions
}

/** Parse typed or dictated instructions, keeping pronoun references within this line. */
export function commands(text: string): Action[] {
  const actions: Action[] = []
  let last: Action['who']
  for (const raw of normalize(text).split(/\b(?:and|then|also|plus|after that)\b|[,;!?]|\.(?!\d)/)) {
    const line = raw.trim()
    if (!line || line === 'all right') continue
    const name = line.match(/\b(celery|oyster|tayne)\b/)?.[1] as Dancer | undefined
    const who = name ?? (/\b(?:all|everyone|everybody|both dancers|them|the whole gang)\b/.test(line) ? 'all' : last)
    const next = clause(line, who)
    if (next[0]?.kind === 'error') return next
    const previous = actions.at(-1)
    if (name && line === name && next[0]?.kind === 'load' && previous?.who) {
      next[0] = ['pause','play','dance','add','close','mirror','reverse','pose','size','speed'].includes(previous.kind)
        ? { ...previous, who: name } : { kind: 'add', who: name }
    }
    actions.push(...next)
    last = next.at(-1)?.who ?? last
  }
  return actions
}
