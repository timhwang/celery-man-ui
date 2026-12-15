import {
  forwardRef, useEffect, useId, useRef, useState,
  type ComponentPropsWithoutRef as Props, type ReactNode,
} from 'react'
import { PixelIcon, type IconName } from './PixelIcon'

const cls = (base: string, extra?: string) => extra ? base + ' ' + extra : base

export type DesktopProps = Props<'div'> & {
  theme?: 'classic' | 'grape' | 'mono'
  scanlines?: boolean
}
export function Desktop({ theme = 'classic', scanlines, className, ...props }: DesktopProps) {
  return <div {...props} className={cls('cm-desktop', className)} data-theme={theme} data-scanlines={scanlines || undefined} />
}

export type WindowProps = Props<'section'> & {
  title: string
  active?: boolean
  collapsible?: boolean
  onClose?: () => void
  icon?: IconName
}
export function Window({ title, active, onClose, collapsible, icon, children, className, ...props }: WindowProps) {
  const id = useId()
  const [folded, setFolded] = useState(false)
  const collapsed = collapsible && folded
  return <section aria-labelledby={id} {...props} className={cls('cm-window', className)}
    data-active={active || undefined} data-collapsed={collapsed || undefined}>
    <div className="cm-bar" onDoubleClick={e => {
      if (collapsible && !(e.target as HTMLElement).closest('button')) setFolded(!folded)
    }}>
      {icon && <span className="cm-bar-icon"><PixelIcon name={icon} size={20} /></span>}
      <span className="cm-bar-text" id={id}>{title}</span>
      {onClose && <button type="button" className="cm-chrome" aria-label={'Close ' + title} onClick={onClose}>Close</button>}
      {collapsible && <button type="button" className="cm-chrome" aria-label={(collapsed ? 'Expand ' : 'Collapse ') + title}
        aria-expanded={!collapsed} aria-controls={id + '-body'} onClick={() => setFolded(!folded)}>
        <i className="cm-triangle" />
      </button>}
    </div>
    <div className="cm-body" id={id + '-body'} hidden={collapsed}>{children}</div>
  </section>
}

export type DialogProps = Omit<Props<'dialog'>, 'onClose' | 'open'> & {
  open: boolean
  title: string
  onClose: () => void
}
export function Dialog({ open, title, onClose, className, children, ...props }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (open) el.showModal()
    else el.close()
    return () => el.close()
  }, [open])
  return <dialog ref={ref} aria-label={title} className={cls('cm-dialog', className)}
    onCancel={e => { e.preventDefault(); onClose() }}
    onClick={e => { if (e.target === e.currentTarget) onClose() }} {...props}>
    <Window title={title} onClose={onClose} active>{children}</Window>
  </dialog>
}

export type ButtonProps = Props<'button'> & { primary?: boolean }
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { primary, className, ...props }, ref
) {
  return <button ref={ref} type="button" {...props} data-primary={primary || undefined} className={cls('cm-btn', className)} />
})

export const Input = forwardRef<HTMLInputElement, Props<'input'>>(function Input(
  { className, ...props }, ref
) {
  return <input ref={ref} {...props} className={cls('cm-input', className)} />
})

export const Select = forwardRef<HTMLSelectElement, Props<'select'>>(function Select(
  { className, ...props }, ref
) {
  return <select ref={ref} {...props} className={cls('cm-select', className)} />
})

export const Slider = forwardRef<HTMLInputElement, Omit<Props<'input'>, 'type'>>(function Slider(
  { className, ...props }, ref
) {
  return <input ref={ref} {...props} type="range" className={cls('cm-slider', className)} />
})

export type ChoiceProps = Omit<Props<'input'>, 'type'> & { label: ReactNode }
function choice(type: 'checkbox' | 'radio') {
  return forwardRef<HTMLInputElement, ChoiceProps>(function Choice({label, ...props}, ref) {
    return <label className="cm-choice"><input {...props} ref={ref} type={type}/><span>{label}</span></label>
  })
}
export const Checkbox = choice('checkbox')
export const Radio = choice('radio')

export function Fieldset({ legend, children, className, ...props }: Props<'fieldset'> & {legend: ReactNode}) {
  return <fieldset {...props} className={cls('cm-fieldset', className)}><legend>{legend}</legend>{children}</fieldset>
}

export type ProgressProps = Props<'div'> & {value: number; max?: number}
export function Progress({ value, max = 100, className, ...props }: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const now = Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : 0
  return <div {...props} className={cls('cm-progress', className)} role="progressbar"
    aria-valuemin={0} aria-valuemax={limit} aria-valuenow={now}>
    <div style={{width: now / limit * 100 + '%'}}/>
  </div>
}

export function StatusBar({className, ...props}: Props<'div'>) {
  return <div role="status" {...props} className={cls('cm-status', className)} />
}

export function Shortcut({icon, children, className, ...props}: Props<'button'> & {icon: IconName}) {
  return <button type="button" {...props} className={cls('cm-shortcut', className)}>
    <PixelIcon name={icon} size={40} /><span>{children}</span>
  </button>
}

export type SequenceListProps = Props<'div'> & {
  items: readonly {value: string; label: string; icon?: IconName; note?: string}[]
  value: string
  onValueChange: (value: string) => void
}
export function SequenceList({ items, value, onValueChange, className, ...props }: SequenceListProps) {
  const name = useId()
  return <div role="radiogroup" aria-label="Sequences" {...props} className={cls('cm-sequences', className)}>
    {items.map(item => <label key={item.value}>
      <input type="radio" name={name} value={item.value} checked={value === item.value}
        onChange={() => onValueChange(item.value)}/>
      <span>
        {item.icon && <PixelIcon name={item.icon} size={28}/>}
        {item.label}
        {item.note && <small>{item.note}</small>}
      </span>
    </label>)}
  </div>
}

export function MediaFrame({ className, scanlines, ...props }: Props<'div'> & {scanlines?: boolean}) {
  return <div {...props} className={cls('cm-media', className)} data-scanlines={scanlines || undefined} />
}

export type TerminalProps = Omit<Props<'div'>, 'onCommand'> & {
  lines: readonly string[]
  onCommand?: (input: string) => void
  prompt?: string
  commandLabel?: string
}
export function Terminal({ lines, onCommand, commandLabel = 'Command', prompt = '>', className, ...props }: TerminalProps) {
  const [command, setCommand] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const last = lines.at(-1)
  useEffect(() => {
    const box = panel.current!
    box.scrollTop = box.scrollHeight
  }, [last, lines.length])
  return <div ref={panel} className={cls('cm-terminal', className)}
    onClick={() => { if (!window.getSelection()?.toString()) input.current?.focus() }} {...props}>
    <div role="log" aria-label="Terminal output">
      {lines.map((line, i) => <div key={i}>{line}</div>)}
    </div>
    {onCommand && <form onSubmit={e => {
      e.preventDefault()
      if (command.trim()) onCommand(command.trim())
      setCommand('')
    }}>
      <span aria-hidden>{prompt}</span>
      <input ref={input} aria-label={commandLabel} value={command} autoComplete="off" spellCheck={false}
        autoCapitalize="off" maxLength={160} onChange={e => setCommand(e.target.value)}/>
      {!command && <i aria-hidden/>}
    </form>}
  </div>
}
