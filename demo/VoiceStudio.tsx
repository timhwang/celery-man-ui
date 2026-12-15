'use client'

import { useReducer } from 'react'
import {
  Button, DanceFigure, Desktop, MediaFrame, StatusBar, Terminal, Window,
} from '../src'
import { cast, initialStudio, updateStudio } from './studio'

export default function VoiceStudio() {
  const [studio, send] = useReducer(updateStudio, undefined, initialStudio)
  const selected = studio.dancers[studio.active]
  const actions = [selected.paused ? 'Play' : 'Pause', 'Reverse', 'Slower', 'Faster', 'Reset']

  return <Desktop scanlines style={{padding: 12, display: 'grid', gap: 12}}>
    <Window title="Dance studio" icon="film">
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginTop: 4}}>
        {cast.map(({id, label, color}) => {
          const active = id === studio.active
          const actor = studio.dancers[id]
          return <div key={id} style={{minWidth: 0}}>
            <MediaFrame scanlines style={{
              background: 'radial-gradient(white -80%, ' + color + ')',
              containerType: 'inline-size', display: 'grid', justifyItems: 'center',
            }}>
              <DanceFigure name={id} {...actor}
                style={{height: 'min(105cqi, 164px)', width: 'auto'}}/>
            </MediaFrame>
            <Button primary={active} aria-pressed={active}
              style={{width: '100%', padding: '7px 0', fontSize: 13}}
              onClick={() => send('Select ' + label)}>{label}</Button>
            <StatusBar aria-label={label} style={{justifyContent: 'center', fontSize: 13}}>
              {actor.paused ? 'Paused' : (actor.reverse ? 'Rev ' : '') + actor.speed + '×'}
            </StatusBar>
          </div>
        })}
      </div>
    </Window>
    <Window title="CINCO terminal" icon="terminal" active>
      <Terminal commandLabel="CINCO command" lines={[studio.reply]} onCommand={send}/>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4}}>
        {actions.map(action =>
          <Button key={action} onClick={() => send(action)}
            style={{flex: 1, paddingInline: 7}}>{action}</Button>
        )}
      </div>
    </Window>
  </Desktop>
}
