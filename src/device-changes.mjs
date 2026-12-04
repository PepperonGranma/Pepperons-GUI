// What a new device listing means for the app, worked out without side effects so it
// can be tested: which phone to select, which phones to report as arrived or gone,
// and which phone to start mirroring on its own.
export function planDeviceChanges({ previous, devices, selectedSerial, sessionSerial, idle, autoStart }) {
  const usable = devices.filter((device) => device.usable !== false && device.state === 'device')
  const plan = { presence: [], states: new Map(devices.map((device) => [device.serial, device.state])) }
  // While a session runs or waits for its phone to return, a missing phone is not a
  // reason to pick another one: that would move the mirror to a different device.
  if (usable.length && (!selectedSerial || (idle && !devices.some((device) => device.serial === selectedSerial)))) {
    plan.select = usable[0].serial
  }
  // The first listing only records what is attached: a phone that was already there
  // when the app opened neither starts mirroring nor counts as having reconnected.
  // After that, a phone plugged in when none were attached is newly present too.
  if (!previous) return plan
  // The session's own phone is reported too: with --select-usb, --select-tcpip or
  // --tcpip, scrcpy may have picked a phone other than the one selected here.
  for (const serial of new Set([selectedSerial, sessionSerial])) {
    if (!serial) continue
    const wasPresent = previous.get(serial) === 'device'
    const isPresent = devices.some((device) => device.serial === serial && device.state === 'device')
    if (wasPresent !== isPresent) plan.presence.push({ serial, present: isPresent })
  }
  const newlyUsable = usable.find((device) => previous.get(device.serial) !== 'device')
  if (newlyUsable && autoStart && idle) plan.autoStart = newlyUsable.serial
  return plan
}
