export const cast = [
  {id: 'celery', label: 'Celery Man', color: '#ee9bc4'},
  {id: 'oyster', label: 'Oyster', color: '#ffc575'},
  {id: 'tayne', label: 'Tayne', color: '#b7a8f8'},
] as const

type Dancer = typeof cast[number]['id']
type Playback = {speed: number; paused: boolean; reverse: boolean}
type Studio = {
  active: Dancer
  dancers: Record<Dancer, Playback>
  reply: string
}

export function initialStudio(): Studio {
  const play = () => ({speed: 1, paused: false, reverse: false})
  return {
    active: 'celery',
    dancers: {celery: play(), oyster: play(), tayne: play()},
    reply: 'Ready. Try “Pause Oyster and reverse Tayne”.',
  }
}

export function updateStudio(state: Studio, text: string): Studio {
  const line = text.toLowerCase().replace(/[.,?!]/g, ' ')
    .replace(/\b(computer|please)\b/g, ' ').replace(/\s+/g, ' ').trim()
  if (line === 'reset') return initialStudio()

  // Apply each clause to a draft. Discard the draft if any clause fails.
  const dancers = {...state.dancers}
  let active = state.active
  for (const clause of line.split(/\band\b/)) {
    const [verb, ...words] = clause.trim().split(' ')
    const name = words.join(' ')
    const target = name ? cast.find(d =>
      d.id === name || d.label.toLowerCase() === name
    )?.id : active
    if (!target) return {...state, reply: 'Choose Celery Man, Oyster or Tayne.'}
    active = target
    const actor = {...dancers[active]}
    switch (verb) {
      case 'select': break
      case 'pause': actor.paused = true; break
      case 'play': actor.paused = false; break
      case 'reverse': actor.reverse = !actor.reverse; break
      case 'faster': actor.speed = Math.min(3, actor.speed + 0.5); break
      case 'slower': actor.speed = Math.max(0.5, actor.speed - 0.5); break
      default: return {...state, reply: 'Try “Play Oyster” or “Faster”.'}
    }
    dancers[active] = actor
  }
  const {label} = cast.find(d => d.id === active)!
  return {active, dancers, reply: label + ' selected. Ready for the next command.'}
}
