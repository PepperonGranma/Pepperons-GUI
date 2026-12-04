import assert from 'node:assert/strict'
import { test } from 'node:test'
import { planDeviceChanges } from '../src/device-changes.mjs'

const phone = (serial, state = 'device') => ({ serial, state, model: 'Pixel', product: 'pixel', transportId: '1', connection: 'USB', usable: state === 'device' })
const listing = (...devices) => new Map(devices.map((device) => [device.serial, device.state]))
const plan = (input) => planDeviceChanges({ selectedSerial: 'A', sessionSerial: '', idle: true, autoStart: true, ...input })

test('the first listing only records what is attached', () => {
  const result = plan({ previous: null, devices: [phone('A')] })
  assert.deepEqual(result.presence, [])
  assert.equal(result.autoStart, undefined, 'a phone attached when the app opened started mirroring')
  assert.deepEqual([...result.states], [['A', 'device']])
})

test('the only phone plugged in after a listing with no phones is noticed', () => {
  const result = plan({ previous: listing(), devices: [phone('A')] })
  assert.deepEqual(result.presence, [{ serial: 'A', present: true }], 'a waiting session was not told its phone is back')
  assert.equal(result.autoStart, 'A', 'auto-start did not start mirroring on the only phone')
})

test('a phone leaving is reported and nothing starts', () => {
  const result = plan({ previous: listing(phone('A')), devices: [] })
  assert.deepEqual(result.presence, [{ serial: 'A', present: false }])
  assert.equal(result.autoStart, undefined)
  assert.deepEqual([...result.states], [])
})

test('a phone returning to a waiting session is reported, not auto-started', () => {
  const result = plan({ previous: listing(), devices: [phone('A')], idle: false, sessionSerial: 'A' })
  assert.deepEqual(result.presence, [{ serial: 'A', present: true }])
  assert.equal(result.autoStart, undefined, 'auto-start ran while a session waited for its phone')
})

test('without auto-start, or without a runtime, a new phone is only reported', () => {
  const result = plan({ previous: listing(), devices: [phone('A')], autoStart: false })
  assert.deepEqual(result.presence, [{ serial: 'A', present: true }])
  assert.equal(result.autoStart, undefined)
})

test('a phone that is not authorized yet is neither present nor started', () => {
  const unauthorized = plan({ previous: listing(), devices: [phone('A', 'unauthorized')] })
  assert.deepEqual(unauthorized.presence, [])
  assert.equal(unauthorized.autoStart, undefined)
  const authorized = plan({ previous: listing(phone('A', 'unauthorized')), devices: [phone('A')] })
  assert.deepEqual(authorized.presence, [{ serial: 'A', present: true }], 'authorizing the phone did not count as it arriving')
  assert.equal(authorized.autoStart, 'A')
})

test('another phone plugged in starts mirroring only when idle', () => {
  assert.equal(plan({ previous: listing(phone('A')), devices: [phone('A'), phone('B')] }).autoStart, 'B')
  assert.equal(plan({ previous: listing(phone('A')), devices: [phone('A'), phone('B')], idle: false }).autoStart, undefined)
})

test('the phone scrcpy picked for the session is reported as well as the selected one', () => {
  const result = plan({ previous: listing(phone('A'), phone('B')), devices: [phone('A')], sessionSerial: 'B', idle: false })
  assert.deepEqual(result.presence, [{ serial: 'B', present: false }])
})

test('an unchanged listing reports nothing', () => {
  const result = plan({ previous: listing(phone('A')), devices: [phone('A')] })
  assert.deepEqual(result.presence, [])
  assert.equal(result.autoStart, undefined)
  assert.equal(result.select, undefined)
})

test('a phone is selected when none is, or the selected one left while idle', () => {
  assert.equal(plan({ previous: null, devices: [phone('B')], selectedSerial: '' }).select, 'B')
  assert.equal(plan({ previous: listing(phone('A')), devices: [phone('B')] }).select, 'B')
  assert.equal(plan({ previous: listing(phone('A')), devices: [phone('B')], idle: false }).select, undefined, 'a running session moved to another phone')
  assert.equal(plan({ previous: listing(phone('A')), devices: [phone('A', 'offline'), phone('B')] }).select, undefined, 'a listed phone was replaced while reconnecting')
  assert.equal(plan({ previous: listing(), devices: [phone('A', 'unauthorized')], selectedSerial: '' }).select, undefined)
})
