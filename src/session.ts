import type { SessionState } from './types'

// Statuses in which a session is running or about to, so the session button stops it.
const ACTIVE_STATUSES: SessionState['status'][] = ['starting', 'live', 'applying', 'restarting', 'reconnecting', 'stopping']

// A disconnected session with auto-reconnect on is still waiting for its device, and
// Stop is the only way to cancel that wait.
export function sessionActive(session: SessionState, autoReconnect: boolean) {
  return ACTIVE_STATUSES.includes(session.status) || (session.status === 'disconnected' && autoReconnect)
}
