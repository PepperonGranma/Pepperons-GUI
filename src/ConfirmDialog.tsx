import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { keepFocusInside, overlayRoot, useModal } from './overlay'

/** The app's own question box. Escape, the backdrop and the first button all mean no. */
export function ConfirmDialog({ title, text, confirm, onConfirm, onCancel }: { title: string; text: string; confirm: string; onConfirm(): void; onCancel(): void }) {
  const overlay = useRef<HTMLDivElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  useModal(overlay, true)
  useLayoutEffect(() => { cancel.current?.focus() }, [])
  return createPortal(<div className="dialog" ref={overlay} onKeyDown={(event) => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onCancel() }
    keepFocusInside(overlay.current, event)
  }}>
    <div className="dialog-backdrop" onClick={onCancel} />
    <div className="dialog-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text">
      <h2 id="confirm-title">{title}</h2>
      <p id="confirm-text">{text}</p>
      <div className="dialog-actions">
        <button type="button" className="secondary" ref={cancel} onClick={onCancel}>Cancel</button>
        <button type="button" className="danger" onClick={onConfirm}>{confirm}</button>
      </div>
    </div>
  </div>, overlayRoot())
}
