import type {
  AiOperation,
  ApiError,
  ApiResult,
  ErrorCode,
  JobResource,
  ProjectResource,
  QuotaResource,
  ReferralStatsResource,
  SessionResource,
  UploadSlotResponse,
} from './types.ts'

const KNOWN_CODES = new Set<string>([
  'AUTH_REQUIRED',
  'AUTH_INVALID',
  'ACCOUNT_REQUIRED',
  'QUOTA_EXCEEDED',
  'RATE_LIMITED',
  'VALIDATION_FAILED',
  'UPLOAD_NOT_FOUND',
  'UPLOAD_TOO_LARGE',
  'NOT_FOUND',
  'CONFLICT',
  'UNSUPPORTED_MEDIA_TYPE',
  'SERVICE_BUSY',
  'INTERNAL',
])

const MAX_RETRIES = 2

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function normalizeError(raw: unknown): ApiError {
  const errObj =
    raw && typeof raw === 'object' && 'error' in raw
      ? (raw as { error?: Record<string, unknown> }).error
      : null

  const rawCode = typeof errObj?.code === 'string' ? errObj.code : 'INTERNAL'
  // D6 §16 conformance: unknown codes fall back safely to INTERNAL
  const code: ErrorCode = KNOWN_CODES.has(rawCode) ? (rawCode as ErrorCode) : 'INTERNAL'
  return {
    code,
    requestId: typeof errObj?.requestId === 'string' ? errObj.requestId : 'unknown',
    retryable: Boolean(errObj?.retryable),
    retryAfterMs: typeof errObj?.retryAfterMs === 'number' ? errObj.retryAfterMs : null,
    details:
      errObj?.details && typeof errObj.details === 'object'
        ? (errObj.details as Record<string, unknown>)
        : undefined,
  }
}

export class ApiClient {
  private token: string | null = null

  setToken(token: string | null): void {
    this.token = token
  }

  getToken(): string | null {
    return this.token
  }

  private async request<T>(
    path: string,
    options: {
      method?: string
      body?: Record<string, unknown>
      allowRetry?: boolean
    } = {},
  ): Promise<ApiResult<T>> {
    const method = options.method || 'GET'
    const allowRetry = options.allowRetry ?? method === 'GET'

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const headers: Record<string, string> = {}
        if (this.token) {
          headers.Authorization = `Bearer ${this.token}`
        }
        if (options.body !== undefined) {
          headers['Content-Type'] = 'application/json'
        }

        const res = await fetch(path, {
          method,
          headers,
          body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        })

        if (res.status === 204) {
          return { ok: true, data: undefined as T }
        }

        const json = await res.json().catch(() => null)
        if (res.ok) {
          return { ok: true, data: json as T }
        }

        const err = normalizeError(json)
        if (
          allowRetry &&
          attempt < MAX_RETRIES &&
          err.retryable &&
          (err.code === 'RATE_LIMITED' || err.code === 'SERVICE_BUSY' || err.code === 'INTERNAL')
        ) {
          const baseWait = err.retryAfterMs ?? 300 * 2 ** attempt
          const jitter = Math.round(Math.random() * 150)
          await sleep(Math.min(4000, baseWait + jitter))
          continue
        }

        return { ok: false, error: err }
      } catch {
        if (allowRetry && attempt < MAX_RETRIES) {
          await sleep(300 * 2 ** attempt)
          continue
        }
        return {
          ok: false,
          error: {
            code: 'NETWORK_ERROR',
            requestId: 'client-network',
            retryable: true,
            retryAfterMs: 1000,
          },
        }
      }
    }

    return {
      ok: false,
      error: {
        code: 'INTERNAL',
        requestId: 'exhausted',
        retryable: true,
        retryAfterMs: null,
      },
    }
  }

  mintAnonymous(referredBy?: string): Promise<
    ApiResult<{ token: string; session: SessionResource; quota: QuotaResource }>
  > {
    return this.request('/v1/sessions/anonymous', {
      method: 'POST',
      body: referredBy ? { referredBy } : {},
    })
  }

  getCurrentSession(): Promise<
    ApiResult<{ session: SessionResource; quota: QuotaResource }>
  > {
    return this.request('/v1/sessions/current')
  }

  authenticateAccount(params: {
    email: string
    credential: string
    mode: 'signup' | 'signin' | 'auto'
    referredBy?: string
  }): Promise<
    ApiResult<{
      token: string
      session: SessionResource
      quota: QuotaResource
      upgraded: boolean
    }>
  > {
    return this.request('/v1/sessions/account', {
      method: 'POST',
      body: {
        method: 'password',
        email: params.email,
        credential: params.credential,
        mode: params.mode,
        ...(params.referredBy ? { referredBy: params.referredBy } : {}),
      },
    })
  }

  getReferralStats(): Promise<
    ApiResult<{ referral: ReferralStatsResource; quota: QuotaResource }>
  > {
    return this.request('/v1/referrals/stats')
  }

  getQuota(): Promise<ApiResult<{ quota: QuotaResource }>> {
    return this.request('/v1/quota')
  }

  requestUploadSlot(params: {
    contentType: 'image/png' | 'image/jpeg' | 'image/webp'
    contentBytes: number
  }): Promise<ApiResult<UploadSlotResponse>> {
    return this.request('/v1/uploads', {
      method: 'POST',
      body: params,
    })
  }

  submitJob(params: {
    operation: AiOperation
    inputKey: string
    params: Record<string, unknown>
    idempotencyKey: string
  }): Promise<ApiResult<{ job: JobResource; quota: QuotaResource }>> {
    // Keyed idempotency makes retries safe (D6 §17.2)
    return this.request('/v1/jobs', {
      method: 'POST',
      body: params,
      allowRetry: true,
    })
  }

  pollJob(jobId: string): Promise<ApiResult<{ job: JobResource; quota: QuotaResource }>> {
    return this.request(`/v1/jobs/${encodeURIComponent(jobId)}`)
  }

  cancelJob(jobId: string): Promise<ApiResult<{ job: JobResource; quota: QuotaResource }>> {
    return this.request(`/v1/jobs/${encodeURIComponent(jobId)}/cancel`, {
      method: 'POST',
      body: {},
    })
  }

  saveProject(params: {
    name: string
    composition: Record<string, unknown>
    objectKeys: Array<{ role: string; objectKey: string }>
  }): Promise<ApiResult<{ project: ProjectResource }>> {
    return this.request('/v1/projects', {
      method: 'POST',
      body: params,
    })
  }

  listProjects(): Promise<ApiResult<{ items: ProjectResource[]; nextCursor: string | null }>> {
    return this.request('/v1/projects?limit=10')
  }

  openProject(projectId: string): Promise<ApiResult<{ project: ProjectResource }>> {
    return this.request(`/v1/projects/${encodeURIComponent(projectId)}`)
  }

  deleteProject(projectId: string): Promise<ApiResult<void>> {
    return this.request(`/v1/projects/${encodeURIComponent(projectId)}`, {
      method: 'DELETE',
    })
  }

  deleteSessionContent(): Promise<ApiResult<void>> {
    return this.request('/v1/sessions/current/content', {
      method: 'DELETE',
    })
  }

  deleteAccount(confirmEmail: string): Promise<
    ApiResult<{ deleted: boolean; retained: string[] }>
  > {
    return this.request('/v1/accounts/current', {
      method: 'DELETE',
      body: { confirmEmail },
    })
  }

  sendTelemetry(name: string, properties: Record<string, string | number | boolean> = {}): void {
    void fetch('/v1/telemetry/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      },
      body: JSON.stringify({ name, properties }),
    }).catch(() => {
      // Telemetry never interrupts user work
    })
  }
}

export const apiClient = new ApiClient()
