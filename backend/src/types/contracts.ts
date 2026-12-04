export type IdentityKind = 'anonymous' | 'account'

export type AiOperation = 'removeBackground' | 'eraseObject' | 'enhance'

export type JobState =
  | 'ACCEPTED'
  | 'QUEUED'
  | 'DISPATCHED'
  | 'PROCESSING'
  | 'RETRYING'
  | 'FALLBACK'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'CANCELLED'

export type ProgressHint = 'queued' | 'starting' | 'processing' | 'warming'

export type ErrorCode =
  | 'AUTH_REQUIRED'
  | 'AUTH_INVALID'
  | 'ACCOUNT_REQUIRED'
  | 'QUOTA_EXCEEDED'
  | 'RATE_LIMITED'
  | 'VALIDATION_FAILED'
  | 'UPLOAD_NOT_FOUND'
  | 'UPLOAD_TOO_LARGE'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'SERVICE_BUSY'
  | 'INTERNAL'

export type AcceptedContentType = 'image/png' | 'image/jpeg' | 'image/webp'

export const ACCEPTED_CONTENT_TYPES: readonly AcceptedContentType[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const

export interface SessionResource {
  identityKind: IdentityKind
  accountEmail?: string
  referralCode?: string
  createdAt: string
}

export interface QuotaResource {
  capPerDay: number
  consumedToday: number
  remainingToday: number
  bonusEditsToday?: number
  resetsAt: string
  resetsAtLocal: 'midnight IST'
  identityKind: IdentityKind
  upgradeCapPerDay?: number
}

export interface ReferralStatsResource {
  referralCode: string
  sharePath: string
  convertedCount: number
  bonusEditsToday: number
  maxDailyBonus: number
  referrerReward: number
  inviteeReward: number
}

export interface ErrorEnvelope {
  error: {
    code: ErrorCode
    requestId: string
    retryable: boolean
    retryAfterMs: number | null
    details?: Record<string, unknown>
  }
}

export interface JobErrorResource {
  code: ErrorCode | 'CANCELLED'
  retryable: boolean
}

export interface JobResource {
  jobId: string
  operation: AiOperation
  state: JobState
  createdAt: string
  terminalAt: string | null
  resultUrl?: string
  resultKey?: string
  progressHint?: ProgressHint
  minPollIntervalMs: number
  error?: JobErrorResource
}

export interface ProjectObjectResource {
  role: string
  objectKey: string
  getUrl: string
  getExpiresAt: string
}

export interface ProjectResource {
  projectId: string
  name: string
  createdAt: string
  lastTouchedAt: string
  expiresAt: string
  composition?: Record<string, unknown>
  objects: ProjectObjectResource[]
}

/**
 * Returns the IST (Asia/Kolkata, UTC+05:30) calendar day key (YYYY-MM-DD)
 * and the exact UTC ISO-8601 instant of the upcoming midnight IST reset.
 * (D4 §12.1 & D6 §15.1)
 */
export function getIstWindow(now: Date = new Date()): {
  dayKey: string
  resetsAt: string
  resetsAtLocal: 'midnight IST'
} {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
  const istMs = now.getTime() + IST_OFFSET_MS
  const istDate = new Date(istMs)
  const year = istDate.getUTCFullYear()
  const month = String(istDate.getUTCMonth() + 1).padStart(2, '0')
  const day = String(istDate.getUTCDate()).padStart(2, '0')
  const dayKey = `${year}-${month}-${day}`

  const nextMidnightIstAsUtcMs =
    Date.UTC(year, istDate.getUTCMonth(), istDate.getUTCDate() + 1, 0, 0, 0, 0) -
    IST_OFFSET_MS

  return {
    dayKey,
    resetsAt: new Date(nextMidnightIstAsUtcMs).toISOString(),
    resetsAtLocal: 'midnight IST',
  }
}
