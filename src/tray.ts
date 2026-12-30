import './all-styles'
import './tray.css'
import { readTheme, themeStyle } from './theme'

type TrayState = { canStop: boolean }
declare global {
  interface Window { trayMenu?: { getState(): Promise<TrayState>; choose(action: string): Promise<void>; onState(callback: (state: TrayState) => void): void } }
}

const menu = document.getElementById('menu')!
const items = [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')]
const stop = items.find((item) => item.dataset.action === 'stop')!

// The menu shares the main window's storage, so it opens in the colours chosen there.
const theme = readTheme()
menu.classList.add(`theme-${theme.mode}`)
for (const [name, value] of Object.entries(themeStyle(theme))) menu.style.setProperty(name, String(value))

const choose = (action = 'close') => { window.trayMenu?.choose(action).catch(console.error) }
const show = ({ canStop }: TrayState) => { stop.setAttribute('aria-disabled', String(!canStop)) }

window.trayMenu?.getState().then(show).catch(console.error)
window.trayMenu?.onState(show)
menu.focus()

menu.addEventListener('click', (event) => {
  const item = (event.target as Element).closest<HTMLElement>('[role="menuitem"]')
  if (item && item.getAttribute('aria-disabled') !== 'true') choose(item.dataset.action)
})
menu.addEventListener('pointermove', (event) => { (event.target as Element).closest<HTMLElement>('[role="menuitem"]')?.focus() })
menu.addEventListener('contextmenu', (event) => event.preventDefault())
menu.addEventListener('keydown', (event) => {
  const at = items.indexOf(document.activeElement as HTMLButtonElement)
  let next = -1
  if (event.key === 'ArrowDown') next = (at + 1) % items.length
  else if (event.key === 'ArrowUp') next = at < 0 ? items.length - 1 : (at - 1 + items.length) % items.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = items.length - 1
  else if (event.key === 'Escape' || event.key === 'Tab') { event.preventDefault(); return choose() }
  else if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.altKey) next = [...items.keys()].map((index) => (at + 1 + index) % items.length).find((index) => items[index].textContent!.toLowerCase().startsWith(event.key.toLowerCase())) ?? -1
  if (next < 0) return
  event.preventDefault()
  items[next].focus()
})
