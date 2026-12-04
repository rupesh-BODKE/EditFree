import type { SerializedSession } from '../../engine/index.ts'

const TOKEN_KEY = 'editfree:v1:token'
const SNAPSHOT_KEY = 'editfree:v1:recovery_snapshot'

export interface RecoverySnapshot {
  version: 1
  savedAt: string
  session: SerializedSession
}

export function loadStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function saveStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  } catch {
    // Storage quota or private browsing fallback
  }
}

/**
 * Persists a content-free recovery snapshot (references + operations only,
 * NEVER image pixels — D7 CB5 / §13).
 */
export function saveRecoverySnapshot(session: SerializedSession): void {
  try {
    const payload: RecoverySnapshot = {
      version: 1,
      savedAt: new Date().toISOString(),
      session,
    }
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(payload))
  } catch {
    // Non-fatal
  }
}

export function loadRecoverySnapshot(): RecoverySnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as RecoverySnapshot
    if (parsed?.version !== 1 || !parsed.session?.baseDocument) return null
    return parsed
  } catch {
    return null
  }
}

export function clearRecoverySnapshot(): void {
  try {
    localStorage.removeItem(SNAPSHOT_KEY)
  } catch {
    // Non-fatal
  }
}
