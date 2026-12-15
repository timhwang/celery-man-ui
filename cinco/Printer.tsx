import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, Window } from '../src'
import { titles } from './scene'
import type { Dancer } from './commands'
import celery from './prints/celery.jpg'
import oyster from './prints/oyster.jpg'
import tayne from './prints/tayne.jpg'

const pictures = { celery, oyster, tayne }

export function Printer({ name, request, close }: {name: Dancer; request?: number; close: () => void}) {
  const [preview, setPreview] = useState(false)
  const [status, setStatus] = useState('')
  const job = useRef<number | undefined>(undefined)
  const photo = useRef<HTMLImageElement>(null)

  function print() {
    if (!photo.current?.naturalWidth) {
      setStatus('Photo unavailable. Reopen Print to retry.')
      return
    }
    setStatus('If no dialog appeared, open CINCO in a browser that supports printing.')
    try { window.print() }
    catch { setStatus('Printing is unavailable. Open CINCO in a full browser to print.') }
  }

  useEffect(() => {
    function ready() { setStatus('Photo ready. If the dialog didn’t appear, try a full browser.') }
    window.addEventListener('afterprint', ready)
    return () => window.removeEventListener('afterprint', ready)
  }, [])

  useEffect(() => {
    // Rewinding, replaying an audio cue or restoring a scene never sends a job.
    if (request === undefined || job.current === request || !photo.current) return
    setStatus('Preparing print dialog…')
    let cancelled = false
    let timer: number
    const delay = new Promise<void>(resolve => { timer = window.setTimeout(resolve, name === 'oyster' ? 1750 : 850) })
    Promise.all([photo.current.decode(), delay]).then(() => {
      if (cancelled || job.current === request) return
      job.current = request
      print()
    }, () => { if (!cancelled) setStatus('Could not load the photo.') })
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [request, name])

  return <Window title="CINCO Print Manager" active onClose={close} icon="document" className="notice printer">
    {preview ? <div className="print-proof"><div className="print-frame" data-subject={name}>
      <img src={pictures[name]} alt={titles[name] + ' photo preview'}/>
    </div></div> : name === 'oyster' ?
      <video key={request} muted autoPlay playsInline aria-label="Printing Oyster smiling" className="print-movie"
        src={import.meta.env.BASE_URL + 'cinco-print.mp4'}/> :
      <div className="printer-slot"><div className="photo"><img src={pictures[name]} alt={titles[name]}/>{titles[name]} • 01</div></div>}
    <div className="print-message" role="status">{status || 'Ready to print ' + titles[name] + '.'}</div>
    <div className="notice-actions">
      <Button onClick={() => setPreview(!preview)}>{preview ? 'Back' : 'Preview'}</Button>
      <Button primary onClick={() => {job.current = request; print()}}>Print photo…</Button>
      <Button onClick={close}>Done</Button>
    </div>
    {createPortal(<div className="print-sheet print-frame" data-subject={name}>
      <img ref={photo} src={pictures[name]} alt={titles[name] + (name === 'oyster' ? ' smiling' : '')}/>
    </div>, document.body)}
  </Window>
}
