import crypto from 'node:crypto'
import type { RuntimeConfig } from '../../config.js'
import {
  getIstWindow,
  type AiOperation,
  type JobResource,
} from '../../types/contracts.js'
import type { AiPipeline } from '../ai/pipeline.js'
import type { DataStore, IdentityRecord, JobRecord } from '../store/index.js'
import type { ObjectStorage } from '../storage/index.js'

const IDEMPOTENCY_WINDOW_MS = 24 * 60 * 60 * 1000
const MAX_CACHE_ENTRIES = 64
const MAX_CACHE_BYTES_PER_ENTRY = 4 * 1024 * 1024

interface CachedAiResult {
  bytes: Buffer
  contentType: string
  width: number
  height: number
  cachedAt: number
}

export type SubmitJobResult =
  | { ok: true; job: JobRecord; deduplicated: boolean }
  | { ok: false; code: 'QUOTA_EXCEEDED' | 'CONFLICT' | 'UPLOAD_NOT_FOUND' | 'UPLOAD_TOO_LARGE' }

export class JobOrchestrator {
  private readonly store: DataStore
  private readonly storage: ObjectStorage
  private readonly pipeline: AiPipeline
  private readonly config: RuntimeConfig
  private readonly onJobSucceeded?: (identity: IdentityRecord) => void
  private readonly activeControllers = new Map<string, AbortController>()
  private readonly resultCache = new Map<string, CachedAiResult>()
  private cacheHits = 0
  private cacheMisses = 0

  constructor(
    store: DataStore,
    storage: ObjectStorage,
    pipeline: AiPipeline,
    config: RuntimeConfig,
    onJobSucceeded?: (identity: IdentityRecord) => void,
  ) {
    this.store = store
    this.storage = storage
    this.pipeline = pipeline
    this.config = config
    this.onJobSucceeded = onJobSucceeded
  }

  getCacheStats(): { entries: number; hits: number; misses: number; hitRate: number } {
    const total = this.cacheHits + this.cacheMisses
    return {
      entries: this.resultCache.size,
      hits: this.cacheHits,
      misses: this.cacheMisses,
      hitRate: total > 0 ? Number((this.cacheHits / total).toFixed(4)) : 0,
    }
  }

  recoverPendingJobs(): number {
    let recovered = 0
    for (const job of this.store.listAllJobs()) {
      if (!['QUEUED', 'DISPATCHED', 'PROCESSING'].includes(job.state)) continue
      const identity = this.store.getIdentity(job.identityId)
      if (!identity) {
        this.failAndRefund(job, 'INTERNAL', true, 0)
        continue
      }
      this.scheduleExecution(job, identity)
      recovered += 1
    }
    return recovered
  }

  private hashRequest(operation: AiOperation, inputKey: string, params: Record<string, unknown>): string {
    const canonical = JSON.stringify({ operation, inputKey, params })
    return crypto.createHash('sha256').update(canonical).digest('hex')
  }

  private buildContentCacheKey(
    operation: AiOperation,
    imageBytes: Buffer,
    regionMaskBytes: Buffer | undefined,
    params: Record<string, unknown>,
  ): string {
    const hash = crypto.createHash('sha256')
    hash.update(operation)
    hash.update('|')
    hash.update(imageBytes)
    if (regionMaskBytes) {
      hash.update('|mask|')
      hash.update(regionMaskBytes)
    }
    // Exclude storage-key fields like regionKey so identical pixel inputs always hit cache
    const normalizedParams: Record<string, unknown> = {}
    for (const key of Object.keys(params).sort()) {
      if (key !== 'regionKey') normalizedParams[key] = params[key]
    }
    hash.update('|params|')
    hash.update(JSON.stringify(normalizedParams))
    return hash.digest('hex')
  }

  private putCache(key: string, entry: CachedAiResult): void {
    if (entry.bytes.byteLength > MAX_CACHE_BYTES_PER_ENTRY) return
    if (this.resultCache.has(key)) {
      this.resultCache.delete(key)
    } else if (this.resultCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = this.resultCache.keys().next().value
      if (oldestKey) this.resultCache.delete(oldestKey)
    }
    this.resultCache.set(key, entry)
  }

  private getCache(key: string): CachedAiResult | undefined {
    const hit = this.resultCache.get(key)
    if (!hit) return undefined
    // Refresh LRU order
    this.resultCache.delete(key)
    this.resultCache.set(key, hit)
    return hit
  }

  submit(params: {
    identity: IdentityRecord
    operation: AiOperation
    inputKey: string
    opParams: Record<string, unknown>
    idempotencyKey: string
  }): SubmitJobResult {
    const { identity, operation, inputKey, opParams, idempotencyKey } = params
    const requestHash = this.hashRequest(operation, inputKey, opParams)

    // Keyed idempotency check (D6 §17.2)
    const existing = this.store.findJobByIdempotencyKey(
      identity.id,
      idempotencyKey,
      IDEMPOTENCY_WINDOW_MS,
    )
    if (existing) {
      if (existing.requestHash !== requestHash) {
        return { ok: false, code: 'CONFLICT' }
      }
      return { ok: true, job: existing, deduplicated: true }
    }

    // Re-verify uploaded object exists & respects ceiling (D6 C6)
    const inputMeta = this.storage.headObject(inputKey)
    if (!inputMeta || inputMeta.ownerId !== identity.id) {
      return { ok: false, code: 'UPLOAD_NOT_FOUND' }
    }
    if (inputMeta.byteSize > this.config.uploadMaxBytes) {
      return { ok: false, code: 'UPLOAD_TOO_LARGE' }
    }

    // Optional region mask check for eraseObject
    if (operation === 'eraseObject' && typeof opParams.regionKey === 'string') {
      const maskMeta = this.storage.headObject(opParams.regionKey)
      if (!maskMeta || maskMeta.ownerId !== identity.id) {
        return { ok: false, code: 'UPLOAD_NOT_FOUND' }
      }
    }

    // Atomic quota check-and-consume including any referral bonus edits (D3 R3 / D4 §12)
    const caps = this.store.getCapConfig()
    const baseCap = identity.kind === 'account' ? caps.accountPerDay : caps.anonymousPerDay
    const { dayKey } = getIstWindow()
    const effectiveCap = baseCap + this.store.getBonusQuotaToday(identity.id, dayKey)
    const consumed = this.store.tryConsumeQuota(identity.id, dayKey, effectiveCap)
    if (!consumed.allowed) {
      return { ok: false, code: 'QUOTA_EXCEEDED' }
    }

    const job: JobRecord = {
      jobId: `job_${crypto.randomBytes(10).toString('hex')}`,
      identityId: identity.id,
      operation,
      inputKey,
      params: opParams,
      idempotencyKey,
      requestHash,
      state: 'QUEUED',
      progressHint: 'queued',
      createdAt: new Date().toISOString(),
      terminalAt: null,
      refunded: false,
    }
    this.store.saveJob(job)

    // Kick off asynchronous worker execution (non-blocking API per D1 A3)
    this.scheduleExecution(job, identity)

    return { ok: true, job, deduplicated: false }
  }

  private scheduleExecution(job: JobRecord, identity: IdentityRecord): void {
    const controller = new AbortController()
    this.activeControllers.set(job.jobId, controller)

    queueMicrotask(async () => {
      const startTotal = Date.now()
      try {
        const latest = this.store.getJob(job.jobId)
        if (!latest || latest.state === 'CANCELLED') return

        latest.state = 'DISPATCHED'
        latest.progressHint = 'starting'
        this.store.saveJob(latest)

        const fetchStart = Date.now()
        const inputObj = this.storage.getObject(latest.inputKey)
        if (!inputObj) {
          throw new Error('UPLOAD_NOT_FOUND')
        }

        let regionMaskBytes: Buffer | undefined
        if (latest.operation === 'eraseObject' && typeof latest.params.regionKey === 'string') {
          const maskObj = this.storage.getObject(latest.params.regionKey)
          if (maskObj) regionMaskBytes = maskObj.bytes
        }
        const inputFetchMs = Date.now() - fetchStart

        if (controller.signal.aborted) return

        latest.state = 'PROCESSING'
        latest.progressHint = 'processing'
        this.store.saveJob(latest)

        // Check SHA-256 content-addressed cache before invoking external/local AI inference
        const cacheKey = this.buildContentCacheKey(
          latest.operation,
          inputObj.bytes,
          regionMaskBytes,
          latest.params,
        )
        const cached = this.getCache(cacheKey)

        let outBytes: Buffer
        let outContentType: string
        let providerId: string
        let estimatedCostUsd: number
        let inferenceMs: number

        if (cached) {
          this.cacheHits += 1
          outBytes = cached.bytes
          outContentType = cached.contentType
          providerId = 'editfree-cache'
          estimatedCostUsd = 0
          inferenceMs = 0
        } else {
          this.cacheMisses += 1
          const result = await this.pipeline.execute(
            {
              operation: latest.operation,
              imageBytes: inputObj.bytes,
              regionMaskBytes,
              params: latest.params,
            },
            controller.signal,
          )
          outBytes = result.output.bytes
          outContentType = result.output.contentType
          providerId = result.providerId
          estimatedCostUsd = result.output.estimatedCostUsd
          inferenceMs = result.segmentTimings.inferenceMs
          this.putCache(cacheKey, {
            bytes: outBytes,
            contentType: outContentType,
            width: result.output.width,
            height: result.output.height,
            cachedAt: Date.now(),
          })
        }

        // Check cancellation race before committing result
        const postCheck = this.store.getJob(job.jobId)
        if (!postCheck || postCheck.state === 'CANCELLED' || controller.signal.aborted) {
          return
        }

        const writeStart = Date.now()
        const prefix: 'anon' | 'acct' = identity.kind === 'account' ? 'acct' : 'anon'
        const resultKey = this.storage.allocateKey(prefix, identity.id, 'png')
        const ttlMs =
          prefix === 'anon'
            ? this.config.anonTtlHours * 3600 * 1000
            : this.config.projectTtlDays * 24 * 3600 * 1000

        this.storage.putObject({
          objectKey: resultKey,
          ownerId: identity.id,
          contentType: outContentType,
          bytes: outBytes,
          expiresAt: new Date(Date.now() + ttlMs).toISOString(),
        })
        await this.storage.flushPendingWrites?.()
        const resultWriteMs = Date.now() - writeStart

        postCheck.state = 'SUCCEEDED'
        postCheck.progressHint = undefined
        postCheck.resultKey = resultKey
        postCheck.providerTag = providerId
        postCheck.segmentTimings = {
          inputFetchMs,
          inferenceMs,
          resultWriteMs,
          totalMs: Date.now() - startTotal,
        }
        postCheck.terminalAt = new Date().toISOString()
        this.store.saveJob(postCheck)

        this.store.recordCost({
          id: `cost_${crypto.randomBytes(8).toString('hex')}`,
          jobId: postCheck.jobId,
          operation: postCheck.operation,
          provider: providerId,
          estimatedCostUsd,
          durationMs: Date.now() - startTotal,
          outcome: 'SUCCEEDED',
          timestamp: postCheck.terminalAt,
        })

        // Unlock referrer bonus on referred visitor's first completed edit
        if (this.onJobSucceeded) {
          const freshIdentity = this.store.getIdentity(identity.id)
          if (freshIdentity) this.onJobSucceeded(freshIdentity)
        }
      } catch (err) {
        const current = this.store.getJob(job.jobId)
        if (!current || current.state === 'CANCELLED' || controller.signal.aborted) return

        this.failAndRefund(current, 'INTERNAL', true, Date.now() - startTotal)
        void err
      } finally {
        this.activeControllers.delete(job.jobId)
      }
    })
  }

  private failAndRefund(
    job: JobRecord,
    code: 'INTERNAL' | 'CANCELLED',
    retryable: boolean,
    durationMs: number,
  ): void {
    const isCancel = code === 'CANCELLED'
    job.state = isCancel ? 'CANCELLED' : 'FAILED'
    job.progressHint = undefined
    job.terminalAt = new Date().toISOString()
    job.error = { code, retryable }

    if (!job.refunded) {
      const { dayKey } = getIstWindow(new Date(job.createdAt))
      this.store.refundQuota(job.identityId, dayKey)
      job.refunded = true
    }

    this.store.saveJob(job)
    this.store.recordCost({
      id: `cost_${crypto.randomBytes(8).toString('hex')}`,
      jobId: job.jobId,
      operation: job.operation,
      provider: job.providerTag || 'none',
      estimatedCostUsd: 0,
      durationMs,
      outcome: 'FAILED',
      timestamp: job.terminalAt,
    })
  }

  cancel(jobId: string, identityId: string):
    | { ok: true; job: JobRecord }
    | { ok: false; code: 'NOT_FOUND' | 'CONFLICT'; job?: JobRecord } {
    const job = this.store.getJob(jobId)
    if (!job || job.identityId !== identityId) {
      return { ok: false, code: 'NOT_FOUND' }
    }

    if (job.state === 'CANCELLED') {
      return { ok: true, job }
    }
    if (job.state === 'SUCCEEDED' || job.state === 'FAILED') {
      return { ok: false, code: 'CONFLICT', job }
    }

    const controller = this.activeControllers.get(jobId)
    if (controller) {
      controller.abort()
      this.activeControllers.delete(jobId)
    }

    this.failAndRefund(job, 'CANCELLED', false, Date.now() - Date.parse(job.createdAt))
    return { ok: true, job }
  }

  cancelAllForIdentity(identityId: string): number {
    let count = 0
    for (const job of this.store.listJobsByIdentity(identityId)) {
      if (job.state !== 'SUCCEEDED' && job.state !== 'FAILED' && job.state !== 'CANCELLED') {
        const res = this.cancel(job.jobId, identityId)
        if (res.ok) count += 1
      }
    }
    return count
  }

  toResource(job: JobRecord): JobResource {
    let resultUrl: string | undefined
    if (job.state === 'SUCCEEDED' && job.resultKey) {
      const signed = this.storage.signGetUrl({
        objectKey: job.resultKey,
        ownerId: job.identityId,
      })
      resultUrl = signed.getUrl
    }

    return {
      jobId: job.jobId,
      operation: job.operation,
      state: job.state,
      createdAt: job.createdAt,
      terminalAt: job.terminalAt,
      ...(resultUrl ? { resultUrl } : {}),
      ...(job.resultKey ? { resultKey: job.resultKey } : {}),
      ...(job.progressHint ? { progressHint: job.progressHint } : {}),
      minPollIntervalMs: this.config.pollMinIntervalMs,
      ...(job.error ? { error: job.error } : {}),
    }
  }
}
