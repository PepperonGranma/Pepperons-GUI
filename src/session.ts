import type { SessionState } from './types'

// Statuses in which a session is running or about to, so the session button stops it.
const ACTIVE_STATUSES: SessionState['status'][] = ['starting', 'live', 'applying', 'restarting', 'reconnecting', 'stopping']

// A disconnected session is still active while it waits for its phone to come back,
// and Stop is the only way to cancel that wait. One that ended when its phone left is
// over, even if auto-reconnect has been turned on since.
export function sessionActive(session: SessionState) {
  return ACTIVE_STATUSES.includes(session.status) || (session.status === 'disconnected' && Boolean(session.awaitingDevice))
}
