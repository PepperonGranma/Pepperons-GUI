import type { CSSProperties } from 'react'
import { DEFAULT_THEME } from './options'
import type { ThemeSettings } from './types'

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch { return fallback }
}

export const readTheme = () => readStored<ThemeSettings>('scrcpy-studio:theme', DEFAULT_THEME)

function accentInk(hex: string) {
  const value = hex.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(value)) return '#ffffff'
  const [red, green, blue] = [value.slice(0, 2), value.slice(2, 4), value.slice(4, 6)].map((channel) => parseInt(channel, 16) / 255)
  const linear = (channel: number) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4
  const luminance = .2126 * linear(red) + .7152 * linear(green) + .0722 * linear(blue)
  return luminance > .46 ? '#111114' : '#ffffff'
}

/** The custom properties every stylesheet derives its colours and sizes from. */
export const themeStyle = (theme: ThemeSettings) => ({
  '--accent': theme.accent,
  '--accent-ink': accentInk(theme.accent),
  '--mint': theme.mint,
  '--pink': theme.pink,
  '--surface': theme.mode === 'light' ? theme.lightSurface : theme.surface,
  '--radius': `${theme.radius}px`,
  '--control-height': theme.density === 'compact' ? '34px' : '40px',
  '--fx': Math.max(0, Math.min(100, Number(theme.glow) || 0)) / 100,
}) as CSSProperties
