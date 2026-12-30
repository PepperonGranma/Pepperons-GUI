import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { hexToHsv, hsvToHex, parseHex } from './color.mjs'
import { TextInput } from './TextInput'
import { keepFocusInside, overlayRoot, useAnchoredPosition, useDismiss } from './overlay'

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value))

/** A colour swatch that opens the app's own picker. Every change applies at once. */
export function ColorField({ label, value, onChange }: { label: string; value: string; onChange(value: string): void }) {
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const position = useAnchoredPosition(trigger, panel, open, { minWidth: 236, limit: 400, whole: true })
  useDismiss(open, [trigger, panel], () => setOpen(false))
  const close = () => { setOpen(false); trigger.current?.focus({ preventScroll: true }) }
  return <>
    <button type="button" className="color-field" ref={trigger} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
      <i className="color-swatch" style={{ '--swatch': value } as CSSProperties} /><span><strong>{label}</strong><small>{value.toUpperCase()}</small></span>
    </button>
    {open && createPortal(<div className="color-panel" ref={panel} role="dialog" aria-label={label} style={{ ...position, width: Math.min(position.width, 280) }} onKeyDown={(event) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close() }
      keepFocusInside(panel.current, event)
    }}><Picker value={value} onChange={onChange} /></div>, overlayRoot())}
  </>
}

function Picker({ value, onChange }: { value: string; onChange(value: string): void }) {
  const errorId = useId()
  const plane = useRef<HTMLDivElement>(null)
  // Grey has no hue and black no saturation, so the picker remembers its own position.
  const [hsv, setHsv] = useState(() => hexToHsv(value))
  const [draft, setDraft] = useState<string | null>(null)
  if (hsvToHex(hsv) !== (parseHex(value) || '#000000')) setHsv(hexToHsv(value))
  useLayoutEffect(() => { plane.current?.focus({ preventScroll: true }) }, [])

  const pick = (patch: Partial<typeof hsv>) => {
    const next = { ...hsv, ...patch }
    setHsv(next)
    setDraft(null)
    onChange(hsvToHex(next))
  }
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    pick({ s: clamp((event.clientX - box.left) / box.width, 1), v: 1 - clamp((event.clientY - box.top) / box.height, 1) })
  }
  const move = (event: KeyboardEvent) => {
    const step = event.shiftKey ? .1 : .01
    const by = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step], Home: [-1, 0], End: [1, 0], PageUp: [0, .1], PageDown: [0, -.1] } as Record<string, [number, number]>)[event.key]
    if (!by) return
    event.preventDefault()
    pick({ s: clamp(hsv.s + by[0], 1), v: clamp(hsv.v + by[1], 1) })
  }
  const type = (text: string) => {
    const hex = parseHex(text)
    setDraft(text)
    if (hex) { setHsv(hexToHsv(hex)); onChange(hex) }
  }
  const error = draft !== null && !parseHex(draft)
  const style = { '--hue': hsv.h, '--swatch': value, '--x': `${hsv.s * 100}%`, '--y': `${(1 - hsv.v) * 100}%` } as CSSProperties
  return <>
    <div className="color-plane" ref={plane} style={style} tabIndex={0} role="slider" aria-label="Saturation and brightness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(hsv.s * 100)}
      aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`} onKeyDown={move}
      onPointerDown={(event) => { if (event.button) return; event.currentTarget.setPointerCapture(event.pointerId); point(event) }}
      onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) point(event) }}><i /></div>
    <input type="range" className="slider hue" style={style} min={0} max={360} value={Math.round(hsv.h)} aria-label="Hue" onChange={(event) => pick({ h: Number(event.target.value) })} />
    <label className="color-hex"><span>Hex</span><span className="input-wrap"><TextInput value={draft ?? value.toUpperCase()} maxLength={7} aria-invalid={error || undefined} aria-describedby={error ? errorId : undefined}
      onChange={(event) => type(event.target.value)} onBlur={() => setDraft(null)} /></span>
      {error && <small className="inline-error" id={errorId} role="status">Use six digits, like #9147FF.</small>}</label>
  </>
}
