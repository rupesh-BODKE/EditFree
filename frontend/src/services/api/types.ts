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
  | 'NETWORK_ERROR'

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

export interface ApiError {
  code: ErrorCode
  requestId: string
  retryable: boolean
  retryAfterMs: number | null
  details?: Record<string, unknown>
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError }

export interface UploadSlotResponse {
  requestId: string
  uploadKey: string
  putUrl: string
  putExpiresAt: string
  constraints: {
    maxBytes: number
    acceptedTypes: string[]
  }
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
  error?: { code: string; retryable: boolean }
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
