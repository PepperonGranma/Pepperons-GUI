import { useId, useState, type ReactNode } from 'react'

/** A question that opens its answer in place. */
export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return <div className="disclosure">
    <h3><button type="button" className="disclosure-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>{title}</button></h3>
    <div className="disclosure-body" id={id} hidden={!open}>{children}</div>
  </div>
}
