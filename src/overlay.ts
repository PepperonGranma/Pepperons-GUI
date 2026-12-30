import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'

const PADDING = 8
const GAP = 6

/** Pop-ups are drawn in the app root: outside every card, inside the theme. */
export const overlayRoot = () => document.querySelector('.app') || document.body

/** True while a dialog is up; window-wide shortcuts must not change the page behind it. */
export const modalOpen = () => Boolean(document.querySelector('[aria-modal="true"]'))

/**
 * Keeps a fixed pop-up beside its trigger and on screen: below it, or above when there is
 * clearly more room. `whole` moves the pop-up over the trigger rather than cutting it off.
 */
export function useAnchoredPosition(trigger: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, open: boolean, { minWidth, limit, whole = false, count = 0 }: { minWidth: number; limit: number; whole?: boolean; count?: number }) {
  const [position, setPosition] = useState({ left: 0, top: 0, width: 0, maxHeight: limit })
  useLayoutEffect(() => {
    if (!open || !trigger.current) return
    const reposition = () => {
      const rect = trigger.current!.getBoundingClientRect()
      const width = Math.min(Math.max(rect.width, minWidth), window.innerWidth - PADDING * 2)
      const below = window.innerHeight - rect.bottom - PADDING - GAP
      const above = rect.top - PADDING - GAP
      const wanted = Math.min(panel.current ? panel.current.scrollHeight + panel.current.offsetHeight - panel.current.clientHeight : limit, limit)
      const upwards = (whole ? below < wanted : below < 180) && above > below
      const maxHeight = whole ? Math.min(limit, window.innerHeight - PADDING * 2) : Math.max(40, Math.min(limit, upwards ? above : below))
      const height = Math.min(wanted, maxHeight)
      const top = upwards ? rect.top - height - GAP : rect.bottom + GAP
      setPosition({
        left: Math.max(PADDING, Math.min(rect.left, window.innerWidth - width - PADDING)),
        top: Math.max(PADDING, whole ? Math.min(top, window.innerHeight - height - PADDING) : top),
        width, maxHeight,
      })
    }
    reposition()
    const observer = new ResizeObserver(reposition)
    observer.observe(trigger.current)
    if (panel.current) observer.observe(panel.current)
    const scroll = (event: Event) => { if (event.target !== panel.current) reposition() }
    window.addEventListener('resize', reposition)
    document.addEventListener('scroll', scroll, true)
    return () => { observer.disconnect(); window.removeEventListener('resize', reposition); document.removeEventListener('scroll', scroll, true) }
  }, [open, trigger, panel, minWidth, limit, whole, count, position.width])
  return position
}

/** Closes a pop-up on a press or focus outside it, or when the window loses focus. */
export function useDismiss(open: boolean, inside: RefObject<HTMLElement | null>[], close: () => void) {
  const latest = useRef({ inside, close })
  useLayoutEffect(() => { latest.current = { inside, close } })
  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (!latest.current.inside.some((item) => item.current?.contains(event.target as Node))) latest.current.close()
    }
    const blur = () => latest.current.close()
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    window.addEventListener('blur', blur)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); window.removeEventListener('blur', blur) }
  }, [open])
}

/** Tab and Shift+Tab go round inside `container`. */
export function keepFocusInside(container: HTMLElement | null, event: KeyboardEvent) {
  if (event.key !== 'Tab' || !container) return
  const controls = [...container.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [tabindex="0"]')]
  if (!controls.length) return
  const inside = container.contains(document.activeElement)
  const edge = event.shiftKey ? controls[0] : controls[controls.length - 1]
  if (inside && document.activeElement !== edge) return
  event.preventDefault()
  controls[event.shiftKey ? controls.length - 1 : 0].focus()
}

/** While `open`: the page behind takes no focus or clicks, and focus returns afterwards. */
export function useModal(overlay: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    if (!open || !overlay.current) return
    const before = document.activeElement as HTMLElement | null
    const behind = [...overlayRoot().children].filter((item) => item !== overlay.current && !item.classList.contains('toast-region') && !item.hasAttribute('inert'))
    for (const item of behind) item.setAttribute('inert', '')
    return () => {
      for (const item of behind) item.removeAttribute('inert')
      if (before?.isConnected) before.focus({ preventScroll: true })
    }
  }, [open, overlay])
}
