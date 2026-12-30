import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const HOVER_DELAY_MS = 450

/**
 * One tooltip for the whole app. An element asks for it with data-tip="text", or with
 * data-tip-clipped as well when the text only matters while its own copy is cut off.
 * It repeats what the element's label or description already says, so it is hidden from
 * screen readers.
 */
export function TooltipLayer() {
  const [tip, setTip] = useState<{ text: string; anchor: Element } | null>(null)
  const [position, setPosition] = useState({ left: 0, top: 0 })
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let timer = 0
    let current: Element | null = null
    const hide = () => { window.clearTimeout(timer); current = null; setTip(null) }
    const show = (target: EventTarget | null, delay: number) => {
      const anchor = target instanceof Element ? target.closest('[data-tip]') : null
      if (anchor === current) return
      hide()
      if (!anchor) return
      current = anchor
      timer = window.setTimeout(() => {
        const text = anchor.getAttribute('data-tip')
        if (!text || !anchor.isConnected || (anchor.hasAttribute('data-tip-clipped') && anchor.scrollHeight <= anchor.clientHeight + 1)) return
        setTip({ text, anchor })
      }, delay)
    }
    // A finger has no hover; its label is read out or already visible.
    const over = (event: PointerEvent) => { if (event.pointerType !== 'touch') show(event.target, HOVER_DELAY_MS) }
    const focus = (event: FocusEvent) => { if (event.target instanceof Element && event.target.matches(':focus-visible')) show(event.target, 0) }
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') hide() }
    document.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', hide)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', hide)
    document.addEventListener('pointerdown', hide)
    document.addEventListener('keydown', key)
    document.addEventListener('scroll', hide, true)
    window.addEventListener('blur', hide)
    return () => {
      hide()
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', hide)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', hide)
      document.removeEventListener('pointerdown', hide)
      document.removeEventListener('keydown', key)
      document.removeEventListener('scroll', hide, true)
      window.removeEventListener('blur', hide)
    }
  }, [])

  useLayoutEffect(() => {
    if (!tip || !box.current) return
    const anchor = tip.anchor.getBoundingClientRect()
    const own = box.current.getBoundingClientRect()
    const below = anchor.bottom + 7
    setPosition({
      left: Math.max(8, Math.min(anchor.left + (anchor.width - own.width) / 2, window.innerWidth - own.width - 8)),
      top: below + own.height + 8 > window.innerHeight ? Math.max(8, anchor.top - own.height - 7) : below,
    })
  }, [tip])

  return tip && <div className="tooltip" ref={box} style={position} aria-hidden="true">{tip.text}</div>
}
