import assert from 'node:assert/strict'
import test from 'node:test'
import { hexToHsv, hsvToHex, parseHex } from '../src/color.mjs'

test('hex text is read with or without the hash, in three or six digits', () => {
  assert.equal(parseHex(' #9147FF '), '#9147ff')
  assert.equal(parseHex('abc'), '#aabbcc')
  for (const wrong of ['', '#', '#12', '#12345', '#1234567', '#gggggg', 'red']) assert.equal(parseHex(wrong), '')
})

test('known colours convert both ways', () => {
  assert.deepEqual(hexToHsv('#ff0000'), { h: 0, s: 1, v: 1 })
  assert.deepEqual(hexToHsv('#00ff00'), { h: 120, s: 1, v: 1 })
  assert.deepEqual(hexToHsv('#0000ff'), { h: 240, s: 1, v: 1 })
  assert.deepEqual(hexToHsv('#ffffff'), { h: 0, s: 0, v: 1 })
  assert.equal(hsvToHex({ h: 360, s: 1, v: 1 }), '#ff0000')
})

test('opening the picker never shifts a colour', () => {
  for (let value = 0; value <= 0xffffff; value += 251) {
    const hex = `#${value.toString(16).padStart(6, '0')}`
    assert.equal(hsvToHex(hexToHsv(hex)), hex)
  }
})
