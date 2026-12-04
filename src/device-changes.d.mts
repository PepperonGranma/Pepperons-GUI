import type { Device } from './types'

export interface DeviceChangeInput {
  /** Device states from the previous listing, by serial; null before the first listing. */
  previous: ReadonlyMap<string, string> | null
  devices: Device[]
  selectedSerial: string
  /** The phone the current session runs on, which scrcpy may have chosen itself. */
  sessionSerial?: string
  /** No session is running or waiting for its phone to come back. */
  idle: boolean
  /** Auto-start is on and a scrcpy runtime is installed. */
  autoStart: boolean
}

export interface DeviceChangePlan {
  /** A phone to select because none is selected, or the selected one is gone while idle. */
  select?: string
  /** Phones that arrived or left since the previous listing, for the session to react to. */
  presence: { serial: string; present: boolean }[]
  /** A newly usable phone to start mirroring on. */
  autoStart?: string
  /** Device states to compare the next listing with. */
  states: Map<string, string>
}

export function planDeviceChanges(input: DeviceChangeInput): DeviceChangePlan
