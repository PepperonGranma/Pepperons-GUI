// Fails when a control, dialog or behaviour drawn by the browser or by Electron comes back.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const files = [...readdirSync(new URL('src', root), { recursive: true }).map((file) => `src/${file.replaceAll('\\', '/')}`), 'index.html', 'tray.html', ...readdirSync(new URL('electron', root)).map((file) => `electron/${file}`)]
const read = (pattern) => files.filter((file) => pattern.test(file)).map((file) => [file, readFileSync(new URL(file, root), 'utf8')])
const page = read(/\.(tsx|ts|html)$/)
const styles = read(/\.css$/)

function find(sources, pattern, allowed = {}) {
  return sources.flatMap(([file, text]) => {
    const found = [...text.matchAll(pattern)]
    return found.length > (allowed[file] || 0) ? found.map((match) => `${file}:${text.slice(0, match.index).split('\n').length} ${match[0]}`) : []
  })
}

test('no element the browser draws itself', () => {
  assert.deepEqual(find(page, /<(select|textarea|details|summary|dialog|datalist|progress|meter|marquee)\b/g), [])
  // Real inputs live in the shared controls: switch and slider, the hue slider, the text field.
  assert.deepEqual(find(page, /<input\b/g, { 'src/controls.tsx': 2, 'src/ColorField.tsx': 1, 'src/TextInput.tsx': 1 }), [])
  assert.deepEqual(find(page, /type="(color|date|datetime-local|time|month|week|number|search|file|radio)"/g), [])
})

test('no browser tooltip', () => {
  const found = page.flatMap(([file, text]) => [...text.matchAll(/\stitle=/g)].flatMap((match) => {
    const tag = [...text.slice(0, match.index + 1).matchAll(/<([A-Za-z][\w.]*)(?=[\s>])/g)].at(-1)?.[1] || ''
    return /^[a-z]/.test(tag) ? [`${file}:${text.slice(0, match.index).split('\n').length} <${tag} title>`] : []
  }))
  assert.deepEqual(found, [])
})

test('no browser or Electron message box, and one system menu for other platforms', () => {
  assert.deepEqual(find(page, /\b(window\.)?(alert|confirm|prompt)\(/g), [])
  const main = read(/^electron\/.*\.(cjs|mjs)$/)
  assert.deepEqual(find(main, /showMessageBox|\.popup\(|displayPopup|setApplicationMenu/g), [])
  assert.deepEqual(find(main, /showErrorBox/g, { 'electron/main.cjs': 1 }), [])
  assert.deepEqual(find(main, /setContextMenu/g, { 'electron/main.cjs': 1 }), [])
})

test('every window keeps the same locked-down settings', () => {
  const main = readFileSync(new URL('electron/main.cjs', root), 'utf8')
  assert.match(main, /LOCKED_DOWN = \{ contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false \}/)
  assert.equal(main.match(/new BrowserWindow\(/g).length, main.match(/webPreferences: \{ \.\.\.LOCKED_DOWN, preload:/g).length)
  const policy = (file) => readFileSync(new URL(file, root), 'utf8').match(/Content-Security-Policy" content="([^"]+)"/)[1]
  assert.equal(policy('tray.html'), policy('index.html'))
})

test('styles leave nothing to the browser', () => {
  assert.deepEqual(find(styles, /scrollbar-(width|color)|accent-color|overscroll-behavior:\s*contain|\b100vh\b|\b100vw\b/g), [])
  const names = new Set([...styles, ...page].flatMap(([, text]) => [...text.matchAll(/(--[\w-]+)['"]?\s*[:,\]]/g)].map((match) => match[1])))
  for (const [, text] of page) for (const [, name] of text.matchAll(/setProperty\('(--[\w-]+)'/g)) names.add(name)
  const undefinedNames = styles.flatMap(([file, text]) => [...text.matchAll(/var\((--[\w-]+)\)/g)].filter((match) => !names.has(match[1])).map((match) => `${file} ${match[1]}`))
  assert.deepEqual([...new Set(undefinedNames)], [])
})

test('hover styles apply only where something can hover', () => {
  for (const [file, text] of styles) {
    let outside = ''
    for (let at = 0; at < text.length;) {
      const start = text.indexOf('@media (hover: hover)', at)
      if (start < 0) { outside += text.slice(at); break }
      outside += text.slice(at, start)
      let depth = 0
      for (at = text.indexOf('{', start); ; at++) { if (text[at] === '{') depth++; if (text[at] === '}' && !--depth) break }
      at++
    }
    assert(!outside.includes(':hover'), `${file} has a hover style outside @media (hover: hover)`)
  }
})
