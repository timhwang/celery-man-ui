import { useLayoutEffect, useRef, useState } from 'react'
import { sequenceSources } from '../src/sequenceSources'
import type { Scene } from './scene'

type Controls = {
  unlock(): void
  toggleSound(): void
  replay(): void
  update(scene: Scene): void
}

export function useAudio(scene: Scene) {
  const [sound, setSound] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [error, setError] = useState('')
  const controls = useRef<Controls | null>(null)
  const current = useRef(scene)

  useLayoutEffect(() => {
    const reply = new Audio()
    const music = new Audio()
    music.loop = true
    let unlocked = false
    let muted = false
    let hidden = document.hidden
    let replying = false
    let playing = false
    let source: Scene['active'] | undefined
    let replyId = 0
    let musicId = 0

    function syncMusic() {
      const { active, actors, overlay, volume, music: enabled } = current.current
      const actor = actors[active]
      if (!unlocked || muted || hidden || replying || (overlay && overlay !== 'finale') || !enabled || !actor.visible || actor.paused || !volume) {
        if (playing) {
          musicId++
          playing = false
          music.pause()
        }
        return
      }
      music.volume = Math.max(0, Math.min(1, volume))
      if (playing && source === active) return
      const id = ++musicId
      if (source !== active) {
        source = active
        music.src = sequenceSources[active].music
      }
      playing = true
      music.play().catch(() => {
        if (musicId !== id) return
        playing = false
        setError('Music unavailable. Toggle sound to retry.')
      })
    }

    function silence() {
      // Invalidate a pending play promise before pause can reject it.
      replyId++
      replying = false
      reply.pause()
      setSpeaking(false)
    }

    function announce() {
      silence()
      setError('')
      const cue = current.current.cue
      if (!cue || !unlocked || muted || hidden) return syncMusic()
      const id = replyId
      replying = true
      syncMusic()
      function finish(failed: boolean) {
        if (replyId !== id || !replying) return
        replying = false
        setSpeaking(false)
        if (failed) setError('Reply unavailable. Read the line or press Replay.')
        syncMusic()
      }
      reply.onended = () => finish(false)
      reply.onerror = () => finish(true)
      reply.onpause = () => { if (reply.paused) finish(false) }
      reply.src = import.meta.env.BASE_URL + 'cinco-sounds/' + cue + '.mp3'
      reply.play().then(() => {
        if (replyId === id && replying) setSpeaking(true)
      }, () => finish(true))
    }

    controls.current = {
      unlock() {
        if (unlocked) return
        unlocked = true
        syncMusic()
      },
      toggleSound() {
        muted = !muted
        setSound(!muted)
        if (!muted) unlocked = true
        announce()
      },
      replay() {
        unlocked = true
        muted = false
        setSound(true)
        announce()
      },
      update(next) {
        const changed = next.serial !== current.current.serial
        current.current = next
        if (changed) announce()
        else syncMusic()
      },
    }

    function hide() {
      hidden = true
      silence()
      syncMusic()
    }
    function visibility() {
      if (document.hidden) return hide()
      hidden = false
      syncMusic()
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', hide)
    window.addEventListener('pageshow', visibility)
    return () => {
      controls.current = null
      replyId++
      musicId++
      reply.onended = reply.onerror = reply.onpause = null
      reply.pause()
      music.pause()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('pageshow', visibility)
    }
  }, [])

  useLayoutEffect(() => { controls.current?.update(scene) }, [scene])

  return {
    sound, speaking, error,
    toggleSound: () => controls.current?.toggleSound(),
    unlock: () => controls.current?.unlock(),
    replay: () => controls.current?.replay(),
  }
}
