export type Hsv = { h: number; s: number; v: number }
export function parseHex(text: string): string
export function hexToHsv(hex: string): Hsv
export function hsvToHex(hsv: Hsv): string
