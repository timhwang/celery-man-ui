import type { Action, Dancer } from './commands'
import type { Pose } from '../src/kinematics'

export type Cue = 'hello'|'loaded'|'engaged'|'oyster'|'print'|'yes'|'beta'|'tayne'|'hat'|'flar'|'repeat'|'warning'|'reveal'|'paul'|'call'
type Overlay = 'printer'|'beta'|'warning'|'repeat'|'missing'|'finale'|'phone'|'crash'|'invite'|'intro'
export type Actor = {
  visible: boolean; paused: boolean; reverse: boolean; mirrored: boolean
  speed: number; size: number; x: number; y: number; copies: number
  special: boolean; wobble: boolean; pose?: Partial<Pose>
}
export type Scene = {
  step: number; free: boolean; active: Dancer; actors: Record<Dancer, Actor>
  overlay?: Overlay; color: string; volume: number; music: boolean; lines: boolean
  message: string; cue?: Cue; user: string; serial: number; panel?: 'commands' | 'controls'; printRequest?: number
}
export const dancers: Dancer[] = ['celery','oyster','tayne']
export const titles = { celery: 'Celery Man', oyster: 'Oyster', tayne: 'Tayne' }
const fresh = (): Actor => ({
  visible: false, paused: false, reverse: false, mirrored: false, speed: 1, size: 1, x: 0, y: 0,
  copies: 1, special: false, wobble: false,
})
export function boot(): Scene {
  return {
    active:'celery', step:0, free:false, actors:{celery:fresh(),oyster:fresh(),tayne:fresh()},
    overlay:'intro', color:'cyan', music:true, volume:0.35, lines:true, user:'', serial:0,
    message:'Good morning, Paul. What will your first sequence of the day be?', cue:'hello',
  }
}
function show(s: Scene, who: Dancer, replace = false) {
  if (replace) hideDancers(s)
  s.active = who
  s.actors[who].visible = true
  s.overlay = undefined
  return s.actors[who]
}
function hideDancers(s: Scene) {
  for (const id of dancers) s.actors[id].visible = false
}
function missingTayne(s: Scene) {
  hideDancers(s)
  s.active = 'tayne'
  s.actors.tayne = fresh()
}
type Line = {
  line: string; matches: RegExp; response: string; cue?: Cue; overlay?: Overlay | 'keep'
  act?: (s: Scene) => void; typed?: boolean
}
export const script: Line[] = [
  { line:'Computer, load up Celery Man, please.', matches:/^(?:(?:hey |ok |okay )?computer )?(?:please )?(?:(?:load|open|start|run|play|show|bring|pull|launch|give) (?:up |me |the )*)?(?:celery|salary|seller y|sellery|celeryman|sell a re)(?: man| men| sequence)?(?: please)?$/, response:'Yes, Paul.', cue:'loaded',
    act:s=>{ show(s,'celery',true); s.actors.celery = {...fresh(),visible:true} } },
  { line:'Could you kick up the, uh, 4d3d3d3?', matches:/kick up|(?:4|four|for|forty)\s*d?\s*(?:three|3|thirty)|4d3|four d|forty three/, response:'4d3d3d3 engaged.', cue:'engaged',
    act:s=>{ Object.assign(show(s,'celery',true),{special:true,paused:false,pose:undefined,copies:1}) } },
  { line:'Add sequence Oyster.', typed:true, matches:/^(?:(?:computer |please )*(?:add|play|load|show|open|start) (?:up |the |sequence |an )*)?(?:oyster|oysters|oister|oy ster)(?: sequence)?(?: please)?$/, response:'Add sequence Oyster.', cue:'oyster',
    act:s=>{ show(s,'oyster');s.actors.oyster={...fresh(),visible:true} } },
  { line:'Uh, give me a printout of Oyster smiling.', matches:/^(?!.*\b(?:celery|tayne|tane|tain|cancel|dont|don t|not|never|stop|no|skip|avoid|disable)\b).*\bprint(?: ?out)?\b|^oyster smiling$/, response:'Okay. Printing Oyster.', cue:'print',overlay:'printer',act:s=>{s.active='oyster'} },
  { line:'Computer?', matches:/^(?:hey |excuse me )?computer$/, response:'Yes?', cue:'yes' },
  { line:'Do we have any, uh, new sequences?', matches:/new sequence|anything new|what else|beta sequence|any other sequence/, response:'I have a beta sequence I’ve been working on. Would you like to see it?', cue:'beta',overlay:'beta' },
  { line:'All right.', matches:/^(?:all ?right|ok|okay|yeah|yep|yes|sure|go ahead|show me|let s see it|load tayne|tayne)(?: please)?$/, response:'Hey, Paul. I’m Tayne, your latest dancer. I can’t wait to entertain you.', cue:'tayne',overlay:'invite',
    act:s=>{ show(s,'tayne',true);s.actors.tayne={...fresh(),visible:true} } },
  { line:'Now Tayne I can get into.', matches:/get into|i can get|now (?:tayne|tain|tane|pain|tame|tan|ten)|let s dance|start dancing/, response:'Tayne loaded.',act:s=>{show(s,'tayne',true).paused=false} },
  { line:'Could I see a hat wobble?', matches:/hat.*(?:w[ao]b|bob|wadd|wiggl)|wobble/, response:'Yes.', cue:'hat',act:s=>{Object.assign(show(s,'tayne',true),{wobble:true,pose:undefined,paused:false})} },
  { line:'And a flarhgunnstow?',matches:/fl[aoue][rw]|flar|fla[gh]|gun ?st|g[ae]n ?st|flog|far ?g|flower.*sto|^and (?:a |the )?.{3,24}st[oa]/, response:'Yes. Flarhgunnstow.',cue:'flar',
    act:s=>{ Object.assign(show(s,'tayne',true),{copies:3,wobble:false,paused:false,pose:undefined}) } },
  { line:'Is there any way to generate a nude Tayne?', matches:/nude|nud[e]? ?t|new (?:tayne|tain|tane|tame)|generate.*(?:tain|tayne|tane|tame)|naked/, response:'Not computing. Please repeat.', cue:'repeat',overlay:'repeat' },
  { line:'Nude. Tayne.',matches:/nude|nud[e]? ?t|new (?:tayne|tain|tane|tame)|naked/, response:'This is not suitable for work. Are you sure?', cue:'warning',overlay:'warning' },
  { line:'Mm-hmm.',matches:/^(?:m+ ?h*m+|uh ?huh|hm+|yes|yep|sure|ok|okay|yeah|i am|go ahead|confirm|affirmative)/, response:'Okay.',cue:'reveal',overlay:'missing',act:missingTayne },
  { line:'Oh, [bleep]!',matches:/^(?:oh|ah|whoa|wow|bleep|beep|shit|sh|shoot|oops)/,response:'Paul?',cue:'paul',overlay:'keep' },
  { line:'I’m okay.',matches:/i m (?:ok|fine|alright|all right)|i am (?:ok|fine)|^ok|im ok/, response:'Excuse me, Paul. Your wife is on the phone. It’s an emergency.',cue:'call',overlay:'phone' },
  { line:'I’ll get it later.',matches:/later|ignore|decline|hold (?:it|my calls)|i ll get it/, response:'Call on hold.' },
  { line:'We have important work to do.',matches:/important work|work to do|back to work/,response:'',overlay:'finale',
    act:s=>{ show(s,'tayne',true); s.actors.tayne={...fresh(),visible:true} } },
]
export function normalize(line: string) {
  return line.toLowerCase().replace(/[’']/g,' ').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ')
}
export function matchesLine(step: number, line: string) {
  const cue = script[step]
  if (!cue) return false
  const clean = normalize(line)
  return normalize(cue.line) === clean || cue.matches.test(clean)
}

function advance(s: Scene) {
  const line = script[s.step]
  if (!line) return
  line.act?.(s)
  s.step++
  s.message = line.response
  s.cue = line.cue
  if (line.overlay !== 'keep') s.overlay = line.overlay
}
function replayTo(s: Scene, step: number) {
  const restored = boot()
  for (let i=0; i<step; i++) advance(restored)
  return { ...restored, serial:s.serial, volume:s.volume, music:s.music, lines:s.lines }
}
function nextScene(prev: Scene, user: string): Scene {
  return { ...prev, actors:{celery:{...prev.actors.celery},oyster:{...prev.actors.oyster},tayne:{...prev.actors.tayne}},
    user, serial:prev.serial+1, message:'', cue:undefined, printRequest:undefined }
}

function puppet(value = '', raised = true): Partial<Pose> {

  const moves: Record<string, Partial<Pose>> = {
    leftArm:{leftArm:126,leftElbow:46}, rightArm:{rightArm:-126,rightElbow:-46},
    leftLeg:{leftLeg:69,leftKnee:-33},rightLeg:{rightLeg:-69,rightKnee:33},
    bow:{lean:29,head:21},jump:{lift:45,leftLeg:39,rightLeg:-39,leftKnee:-65,rightKnee:65},
  }
  const neutral: Pose = { head:0,lean:0,shift:0,lift:0,leftArm:24,leftElbow:18,rightArm:-24,rightElbow:-18,leftLeg:14,leftKnee:-10,rightLeg:-14,rightKnee:10 }
  moves.arms={...moves.leftArm,...moves.rightArm}
  moves.legs={...moves.leftLeg,...moves.rightLeg}
  const move = moves[value] ?? moves.arms
  if (raised) return move
  return Object.fromEntries((Object.keys(move) as (keyof Pose)[]).map(key=>[key,neutral[key]]))
}

function improvise(s: Scene, a: Action) {
  const target = a.who ?? (a.kind === 'special' ? 'celery' : ['wobble','flar'].includes(a.kind) ? 'tayne' : s.active)
  const names = target === 'all' ? dancers : [target]
  const label = target === 'all' ? 'All dancers' : titles[target]
  switch (a.kind) {
    case 'clear': s.overlay=undefined;hideDancers(s);s.message='Desktop clear.';return
    case 'tile': for(const id of dancers)Object.assign(s.actors[id],{x:0,y:0,size:1,copies:1});s.message='Windows arranged.';return
    case 'color': s.color=a.value ?? 'cyan'; s.message='Desktop set to '+s.color+'.';return
    case 'scanlines': s.lines=a.enabled ?? !s.lines;s.message='Scanlines '+(s.lines?'on.':'off.');return
    case 'music': s.music=a.enabled ?? !s.music; if(s.music && !s.volume)s.volume=.35;s.message='Music '+(s.music?'on.':'off.');return
    case 'volume': s.volume=a.amount ?? .35;s.music=s.volume>0;s.message='Volume '+Math.round(s.volume*100)+'%.';return
    case 'ignore': case 'answer': s.overlay=undefined;s.message=a.kind==='answer'?'Line one connected.':'Call on hold.';return
    case 'reveal': missingTayne(s);s.overlay='missing';s.cue='reveal';s.message='Okay.';return
    case 'error': s.overlay='crash';s.message='ERROR. BETA TAYNE. IMPROPER CODING.';return
    case 'print':
      if (!s.free && target === 'oyster' && script[s.step]?.cue === 'print') advance(s)
      else {
        s.active=names[0];s.overlay='printer';s.message='Printing '+label+'.'
        s.cue=s.active==='oyster'?'print':undefined
      }
      s.printRequest=s.serial
      return
  }
  for (const name of names) {
    const actor=s.actors[name]
    if (a.kind === 'close') {
      actor.visible=false
      if (s.active === name) s.active=dancers.find(id=>s.actors[id].visible) ?? 'celery'
      s.overlay=undefined
      s.message=label+' closed.'
      continue
    }
    show(s,name,target !== 'all' && ['load','solo'].includes(a.kind))
    switch(a.kind) {
      case 'add': case 'load': case 'focus': case 'solo':
        if(a.kind==='load')s.actors[name]={...fresh(),visible:true}
        s.message=label+' ready.';break
      case 'speed': actor.speed=a.amount ?? 1;s.message=label+' at '+actor.speed+'×.'; break
      case 'size': actor.size=a.amount ?? 1;s.message=label+' at '+Math.round(actor.size*100)+'%.'; break
      case 'reverse': actor.reverse=a.enabled ?? !actor.reverse;s.message=label+(actor.reverse?' reversed.':' forward.');break
      case 'pause': case 'play': case 'dance':
        actor.paused=a.kind==='pause'
        if(!actor.paused){actor.pose=undefined;actor.wobble=false}
        s.message=label+(actor.paused?' paused.':' dancing.');break
      case 'mirror': actor.mirrored=a.enabled ?? !actor.mirrored;s.message=label+(actor.mirrored?' mirrored.':' facing forward.');break
      case 'triple': actor.copies=a.enabled===false ? 1 : 3; s.message=label+' × '+actor.copies+'.';break
      case 'special': actor.special=a.enabled ?? !actor.special;actor.paused=false;actor.pose=undefined;s.message=actor.special?'4d3d3d3 engaged.':'4d3d3d3 off.';s.cue=actor.special?'engaged':undefined;break
      case 'wobble': actor.wobble=a.enabled ?? !actor.wobble;actor.paused=false;actor.pose=undefined;s.message=actor.wobble?'Hat wobble.':'Hat steady.';s.cue=actor.wobble?'hat':undefined;break
      case 'flar': actor.wobble=false;actor.paused=false;actor.pose=undefined;actor.copies=a.enabled===false?1:3;s.message=actor.copies===3?'Flarhgunnstow.':'Flarhgunnstow off.';s.cue=a.enabled===false?undefined:'flar';break
      case 'pose': actor.pose={...actor.pose,...puppet(a.value,a.enabled)};actor.wobble=false;s.message=label+' posed.';break
      case 'move': {
        const dir=a.value ?? 'center'
        if(dir==='center'){actor.x=0;actor.y=0}
        if(dir==='left'||dir==='right')actor.x=dir==='left'?-1:1
        if(dir==='up'||dir==='down')actor.y=dir==='up'?-1:1
        s.message=label+' moved '+dir+'.';break
      }
    }
  }
}

export function run(prev: Scene, text: string, actions: Action[] = []): Scene {
  // Inspecting a panel should leave the current reply, audio and script untouched.
  const first = actions[0]?.kind
  if (actions.length === 1 && (first === 'commands' || first === 'controls')) return {...prev, panel:first}
  // A spoken confirmation intended for the system dialog can land back in the terminal.
  if (prev.overlay === 'printer' && prev.printRequest !== undefined && /^(?:please )?print(?: please)?$/.test(normalize(text))) return prev
  const s = nextScene(prev,text)
  if (!s.free && matchesLine(s.step,text)) {
    advance(s)
    if (s.overlay === 'printer') s.printRequest = s.serial
    return s
  }
  if (!actions.length) {
    s.message='Not computing. Try the line again or type “help”.'
    return s
  }
  for (const action of actions) {
    switch (action.kind) {
      case 'commands': case 'controls': s.panel=action.kind;break
      case 'finale': return replayTo(s,script.length)
      case 'restart': return replayTo(s,0)
      case 'reset': return replayTo(s,s.step)
      case 'previous': return s.step ? jump(prev,s.step-1) : prev
      case 'next': s.free=false;advance(s);break
      case 'script': s.free=false;s.message='Script resumed.';break
      case 'freestyle': s.free=true;s.overlay=undefined;s.message='Free play. What would you like to try?';break
      case 'repeat': return {...prev,serial:s.serial,user:text,printRequest:undefined}
      default: improvise(s,action)
    }
  }
  return s
}

export function jump(prev: Scene, step: number) {
  return replayTo(nextScene(prev,''), Math.max(0,Math.min(script.length,step)))
}
