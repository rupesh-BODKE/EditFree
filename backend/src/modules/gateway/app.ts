import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { Hono, type Context } from 'hono'
import { cors } from 'hono/cors'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { loadConfig, type RuntimeConfig } from '../../config.js'
import {
  ACCEPTED_CONTENT_TYPES,
  type AcceptedContentType,
  type AiOperation,
  type ErrorCode,
  type ErrorEnvelope,
  type ProjectResource,
} from '../../types/contracts.js'
import { HuggingFaceCutoutAdapter, RemoveBgCutoutAdapter } from '../ai/externalAdapters.js'
import { LocalCvAdapter } from '../ai/localCvAdapter.js'
import { AiPipeline } from '../ai/pipeline.js'
import { AuthService } from '../auth/index.js'
import { JobOrchestrator } from '../jobs/orchestrator.js'
import { LifecycleManager } from '../lifecycle/sweeper.js'
import { LocalDataStore, type DataStore, type IdentityRecord, type ProjectRecord } from '../store/index.js'
import { LocalObjectStorage, type ObjectStorage } from '../storage/index.js'
import { S3ObjectStorage } from '../storage/s3Storage.js'

const VALID_OPERATIONS: readonly AiOperation[] = ['removeBackground', 'eraseObject', 'enhance']

const CONTENT_TYPE_EXT: Record<AcceptedContentType, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}

interface RateBucket {
  count: number
  resetAtMs: number
}

export interface AppDependencies {
  config: RuntimeConfig
  store: DataStore
  storage: ObjectStorage
  auth: AuthService
  pipeline: AiPipeline
  jobs: JobOrchestrator
  lifecycle: LifecycleManager
}

export function createDependencies(overrides: Partial<RuntimeConfig> = {}, inMemory = false): AppDependencies {
  const config = loadConfig(overrides)
  const store = new LocalDataStore(
    inMemory ? null : path.join(config.dataDir, 'store.json'),
    {
      anonymousPerDay: config.capAnonymousPerDay,
      accountPerDay: config.capAccountPerDay,
    },
  )
  const s3Configured =
    !inMemory &&
    Boolean(config.s3Endpoint && config.s3Bucket && config.s3AccessKeyId && config.s3SecretAccessKey)
  const storage: ObjectStorage = s3Configured
    ? new S3ObjectStorage(
        {
          endpoint: config.s3Endpoint!,
          bucket: config.s3Bucket!,
          region: config.s3Region,
          accessKeyId: config.s3AccessKeyId!,
          secretAccessKey: config.s3SecretAccessKey!,
        },
        config.appSecret,
        path.join(config.dataDir, 'objects'),
      )
    : new LocalObjectStorage(
        inMemory ? null : path.join(config.dataDir, 'objects'),
        config.appSecret,
      )
  const auth = AuthService.fromConfig(store, config)
  const pipeline = new AiPipeline()
  // Register external AI providers first (if env keys configured), then resilient local CV fallback (D3)
  pipeline.register(new RemoveBgCutoutAdapter(config.removeBgApiKey))
  pipeline.register(new HuggingFaceCutoutAdapter(config.hfApiToken, config.hfCutoutModel))
  pipeline.register(new LocalCvAdapter())

  const jobs = new JobOrchestrator(store, storage, pipeline, config, (identity) => {
    auth.rewardReferrerIfEligible(identity)
  })
  const lifecycle = new LifecycleManager(store, storage, jobs)

  return { config, store, storage, auth, pipeline, jobs, lifecycle }
}

const STATIC_MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
}

function resolveStaticDir(): string | null {
  const candidates = [
    process.env.STATIC_DIR,
    path.resolve(process.cwd(), '../frontend/dist'),
    path.resolve(process.cwd(), 'frontend/dist'),
  ].filter((p): p is string => Boolean(p))

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'index.html'))) {
      return dir
    }
  }
  return null
}

function makeRequestId(): string {
  return `req_${crypto.randomBytes(8).toString('hex')}`
}

function sendError(
  c: Context,
  status: ContentfulStatusCode,
  code: ErrorCode,
  requestId: string,
  options: { retryable?: boolean; retryAfterMs?: number | null; details?: Record<string, unknown> } = {},
) {
  const body: ErrorEnvelope = {
    error: {
      code,
      requestId,
      retryable: options.retryable ?? false,
      retryAfterMs: options.retryAfterMs ?? null,
      ...(options.details ? { details: options.details } : {}),
    },
  }
  return c.json(body, status)
}

/**
 * D4 PP5 anti-pixel check: rejects data URLs or base64 pixel blobs embedded inside project composition JSON.
 */
function containsEmbeddedPixels(value: unknown): boolean {
  if (typeof value === 'string') {
    if (value.startsWith('data:image/') || value.length > 50_000) return true
    return false
  }
  if (Array.isArray(value)) {
    return value.some((item) => containsEmbeddedPixels(item))
  }
  if (value && typeof value === 'object') {
    return Object.values(value).some((v) => containsEmbeddedPixels(v))
  }
  return false
}

export function createApp(deps: AppDependencies) {
  const app = new Hono()
  const rateBuckets = new Map<string, RateBucket>()

  app.use(
    '*',
    cors({
      origin: '*',
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Authorization', 'Content-Type', 'x-ops-key'],
    }),
  )

  // Baseline security headers (iframe-compatible for preview environments)
  app.use('*', async (c, next) => {
    await next()
    c.header('X-Content-Type-Options', 'nosniff')
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin')
    c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  })

  // Simple sliding rate limiter for /v1/* (distinct from QUOTA_EXCEEDED per D6 §16)
  app.use('/v1/*', async (c, next) => {
    const requestId = makeRequestId()
    c.set('requestId' as never, requestId as never)

    const key = c.req.header('x-forwarded-for') || c.req.header('authorization') || 'global'
    const now = Date.now()
    const windowMs = 60_000
    const limit = 240
    let bucket = rateBuckets.get(key)
    if (!bucket || now > bucket.resetAtMs) {
      bucket = { count: 0, resetAtMs: now + windowMs }
      rateBuckets.set(key, bucket)
    }
    bucket.count += 1
    if (bucket.count > limit) {
      return sendError(c, 429, 'RATE_LIMITED', requestId, {
        retryable: true,
        retryAfterMs: Math.max(1000, bucket.resetAtMs - now),
      })
    }

    // Enforce application/json on mutating API routes with body (D6 §7)
    if (['POST', 'PATCH', 'PUT'].includes(c.req.method)) {
      const ct = c.req.header('content-type') || ''
      const contentLen = Number.parseInt(c.req.header('content-length') || '0', 10)
      if (contentLen > 0 && !ct.toLowerCase().includes('application/json')) {
        return sendError(c, 415, 'UNSUPPORTED_MEDIA_TYPE', requestId)
      }
    }

    await next()
  })

  const getReqId = (c: Context): string =>
    (c.get('requestId' as never) as string | undefined) || makeRequestId()

  const requireIdentity = (
    c: Context,
  ): { ok: true; identity: IdentityRecord } | { ok: false; response: Response } => {
    const requestId = getReqId(c)
    const authHeader = c.req.header('authorization')
    if (!authHeader) {
      return {
        ok: false,
        response: sendError(c, 401, 'AUTH_REQUIRED', requestId, { retryable: true }),
      }
    }
    const identity = deps.auth.verifyToken(authHeader)
    if (!identity) {
      return {
        ok: false,
        response: sendError(c, 401, 'AUTH_INVALID', requestId, { retryable: true }),
      }
    }
    return { ok: true, identity }
  }

  const requireOpsAccess = (c: Context): Response | null => {
    const requestId = getReqId(c)
    if (!deps.config.opsAdminKey) {
      return sendError(c, 503, 'SERVICE_BUSY', requestId)
    }
    if (c.req.header('x-ops-key') !== deps.config.opsAdminKey) {
      return sendError(c, 401, 'AUTH_INVALID', requestId)
    }
    return null
  }

  const flushStorageWrites = async (c: Context, requestId: string): Promise<Response | null> => {
    try {
      await deps.storage.flushPendingWrites?.()
      return null
    } catch (error) {
      console.error('[EditFree Storage] Remote persistence failed', error)
      return sendError(c, 500, 'INTERNAL', requestId)
    }
  }

  const projectToResource = (proj: ProjectRecord, includeComposition: boolean): ProjectResource => ({
    projectId: proj.projectId,
    name: proj.name,
    createdAt: proj.createdAt,
    lastTouchedAt: proj.lastTouchedAt,
    expiresAt: proj.expiresAt,
    ...(includeComposition ? { composition: proj.composition } : {}),
    objects: proj.objects.map((o) => {
      const signed = deps.storage.signGetUrl({
        objectKey: o.objectKey,
        ownerId: proj.accountId,
      })
      return {
        role: o.role,
        objectKey: o.objectKey,
        getUrl: signed.getUrl,
        getExpiresAt: signed.getExpiresAt,
      }
    }),
  })

  // Health endpoints
  const healthHandler = (c: Context) => {
    const caps = deps.store.getCapConfig()
    return c.json({
      status: 'ok',
      service: 'editfree-api',
      version: '0.1.0',
      providers: deps.pipeline.listConfiguredProviders(),
      caps: {
        anonymousPerDay: caps.anonymousPerDay,
        accountPerDay: caps.accountPerDay,
      },
      timestamp: new Date().toISOString(),
    })
  }
  app.get('/health', healthHandler)
  app.get('/v1/health', healthHandler)

  const staticDir = resolveStaticDir()
  if (!staticDir) {
    app.get('/', healthHandler)
  }

  // --- D6 §10: Identity & Sessions ---

  app.post('/v1/sessions/anonymous', async (c) => {
    const requestId = getReqId(c)
    const body = await c.req.json().catch(() => null)
    const referredBy =
      body && typeof body === 'object' && typeof (body as Record<string, unknown>).referredBy === 'string'
        ? ((body as Record<string, unknown>).referredBy as string).trim()
        : undefined
    const minted = deps.auth.mintAnonymous(referredBy)
    return c.json(
      {
        requestId,
        token: minted.token,
        session: minted.session,
        quota: minted.quota,
      },
      201,
    )
  })

  app.post('/v1/sessions/account', async (c) => {
    const requestId = getReqId(c)
    const body = await c.req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, {
        details: { fields: [{ path: 'body', rule: 'json_object_required' }] },
      })
    }

    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const password = typeof body.credential === 'string'
      ? body.credential
      : typeof body.password === 'string'
        ? body.password
        : ''
    const mode = body.mode === 'signup' || body.mode === 'signin' ? body.mode : 'auto'
    const referredByCode = typeof body.referredBy === 'string' ? body.referredBy.trim() : undefined

    const fields: Array<{ path: string; rule: string }> = []
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fields.push({ path: 'email', rule: 'valid_email_required' })
    }
    if (password.length < 6) {
      fields.push({ path: 'credential', rule: 'min_length_6' })
    }
    if (fields.length > 0) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, { details: { fields } })
    }

    const presentingIdentity = deps.auth.verifyToken(c.req.header('authorization'))
    const result = deps.auth.authenticateAccount({
      email,
      password,
      mode,
      presentingIdentity,
      referredByCode,
    })

    if (!result.ok) {
      const status: ContentfulStatusCode = result.code === 'CONFLICT' ? 409 : 401
      return sendError(c, status, result.code, requestId)
    }

    return c.json(
      {
        requestId,
        token: result.token,
        session: result.session,
        quota: result.quota,
        upgraded: result.upgraded,
      },
      result.status,
    )
  })

  app.get('/v1/sessions/current', (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response
    return c.json({
      requestId,
      session: deps.auth.toSessionResource(authRes.identity),
      quota: deps.auth.buildQuota(authRes.identity),
    })
  })

  // --- D6 §15: Quota ---

  app.get('/v1/quota', (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response
    return c.json({
      requestId,
      quota: deps.auth.buildQuota(authRes.identity),
    })
  })

  // Runtime-tunable cap config endpoint (Brief §7: configurable without redeploying)
  app.patch('/v1/config/caps', async (c) => {
    const requestId = getReqId(c)
    const opsError = requireOpsAccess(c)
    if (opsError) return opsError
    const body = await c.req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId)
    }
    const update: { anonymousPerDay?: number; accountPerDay?: number } = {}
    if (typeof body.anonymousPerDay === 'number' && body.anonymousPerDay >= 1 && body.anonymousPerDay <= 500) {
      update.anonymousPerDay = Math.floor(body.anonymousPerDay)
    }
    if (typeof body.accountPerDay === 'number' && body.accountPerDay >= 1 && body.accountPerDay <= 1000) {
      update.accountPerDay = Math.floor(body.accountPerDay)
    }
    if (Object.keys(update).length === 0) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId)
    }
    const next = deps.store.updateCapConfig(update)
    return c.json({ requestId, caps: next })
  })

  // --- D6 §11: Uploads (Slot-then-PUT) ---

  app.post('/v1/uploads', async (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    const body = await c.req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, {
        details: { fields: [{ path: 'body', rule: 'json_object_required' }] },
      })
    }

    const contentType = body.contentType as AcceptedContentType
    const contentBytes = typeof body.contentBytes === 'number' ? body.contentBytes : -1

    const fields: Array<{ path: string; rule: string }> = []
    if (!ACCEPTED_CONTENT_TYPES.includes(contentType)) {
      fields.push({ path: 'contentType', rule: 'accepted_image_type_required' })
    }
    if (!Number.isFinite(contentBytes) || contentBytes <= 0 || contentBytes > deps.config.uploadMaxBytes) {
      fields.push({ path: 'contentBytes', rule: `between_1_and_${deps.config.uploadMaxBytes}` })
    }
    if (fields.length > 0) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, { details: { fields } })
    }

    const prefix = authRes.identity.kind === 'account' ? 'acct' : 'anon'
    const ext = CONTENT_TYPE_EXT[contentType]
    const uploadKey = deps.storage.allocateKey(prefix, authRes.identity.id, ext)
    const signed = deps.storage.signPutUrl({
      objectKey: uploadKey,
      ownerId: authRes.identity.id,
      contentType,
      maxBytes: deps.config.uploadMaxBytes,
    })

    return c.json(
      {
        requestId,
        uploadKey,
        putUrl: signed.putUrl,
        putExpiresAt: signed.putExpiresAt,
        constraints: {
          maxBytes: deps.config.uploadMaxBytes,
          acceptedTypes: [...ACCEPTED_CONTENT_TYPES],
        },
      },
      201,
    )
  })

  // Direct byte path (separate from /v1 JSON API per D1 A6 & D6 §3.5)
  app.put('/storage/put/:token', async (c) => {
    const token = c.req.param('token')
    const payload = deps.storage.verifyToken(token, 'put')
    if (!payload) {
      return c.json({ error: 'Invalid or expired upload slot' }, 403)
    }

    const arrayBuf = await c.req.arrayBuffer()
    const bytes = Buffer.from(arrayBuf)
    if (bytes.byteLength === 0) {
      return c.json({ error: 'Empty upload body' }, 400)
    }
    if (payload.maxBytes && bytes.byteLength > payload.maxBytes) {
      return c.json({ error: 'Payload exceeds upload ceiling' }, 413)
    }

    const ttlMs = payload.objectKey.startsWith('acct/')
      ? deps.config.projectTtlDays * 24 * 3600 * 1000
      : deps.config.anonTtlHours * 3600 * 1000

    deps.storage.putObject({
      objectKey: payload.objectKey,
      ownerId: payload.ownerId,
      contentType: payload.contentType || c.req.header('content-type') || 'image/png',
      bytes,
      expiresAt: new Date(Date.now() + ttlMs).toISOString(),
    })
    const storageError = await flushStorageWrites(c, getReqId(c))
    if (storageError) return storageError

    return c.body(null, 200)
  })

  app.get('/storage/get/:token', (c) => {
    const token = c.req.param('token')
    const payload = deps.storage.verifyToken(token, 'get')
    if (!payload) {
      return c.json({ error: 'Invalid or expired download link' }, 403)
    }
    const obj = deps.storage.getObject(payload.objectKey)
    if (!obj) {
      return c.json({ error: 'Object not found' }, 404)
    }
    return new Response(new Uint8Array(obj.bytes), {
      status: 200,
      headers: {
        'Content-Type': obj.meta.contentType,
        'Content-Length': String(obj.bytes.byteLength),
        'Cache-Control': 'private, max-age=300',
      },
    })
  })

  // --- D6 §12: Async Jobs ---

  app.post('/v1/jobs', async (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    const body = await c.req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId)
    }

    const operation = body.operation as AiOperation
    const inputKey = typeof body.inputKey === 'string' ? body.inputKey : ''
    const idempotencyKey = typeof body.idempotencyKey === 'string' ? body.idempotencyKey : ''
    const opParams =
      body.params && typeof body.params === 'object' && !Array.isArray(body.params)
        ? (body.params as Record<string, unknown>)
        : {}

    const fields: Array<{ path: string; rule: string }> = []
    if (!VALID_OPERATIONS.includes(operation)) {
      fields.push({ path: 'operation', rule: 'valid_operation_required' })
    }
    if (!inputKey) {
      fields.push({ path: 'inputKey', rule: 'required' })
    }
    if (idempotencyKey.length < 8 || idempotencyKey.length > 128) {
      fields.push({ path: 'idempotencyKey', rule: 'length_8_to_128' })
    }
    if (fields.length > 0) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, { details: { fields } })
    }

    const submitted = deps.jobs.submit({
      identity: authRes.identity,
      operation,
      inputKey,
      opParams,
      idempotencyKey,
    })

    if (!submitted.ok) {
      const quota = deps.auth.buildQuota(authRes.identity)
      if (submitted.code === 'QUOTA_EXCEEDED') {
        return sendError(c, 429, 'QUOTA_EXCEEDED', requestId, {
          retryable: false,
          details: { quota },
        })
      }
      if (submitted.code === 'CONFLICT') {
        return sendError(c, 409, 'CONFLICT', requestId)
      }
      if (submitted.code === 'UPLOAD_TOO_LARGE') {
        return sendError(c, 413, 'UPLOAD_TOO_LARGE', requestId)
      }
      return sendError(c, 404, 'UPLOAD_NOT_FOUND', requestId, { retryable: true })
    }

    return c.json(
      {
        requestId,
        job: deps.jobs.toResource(submitted.job),
        quota: deps.auth.buildQuota(authRes.identity),
      },
      202,
    )
  })

  app.get('/v1/jobs/:jobId', (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    const job = deps.store.getJob(c.req.param('jobId'))
    if (!job || job.identityId !== authRes.identity.id) {
      return sendError(c, 404, 'NOT_FOUND', requestId)
    }

    return c.json({
      requestId,
      job: deps.jobs.toResource(job),
      quota: deps.auth.buildQuota(authRes.identity),
    })
  })

  app.post('/v1/jobs/:jobId/cancel', (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    const res = deps.jobs.cancel(c.req.param('jobId'), authRes.identity.id)
    if (!res.ok) {
      if (res.code === 'CONFLICT' && res.job) {
        return sendError(c, 409, 'CONFLICT', requestId, {
          details: { job: deps.jobs.toResource(res.job) },
        })
      }
      return sendError(c, 404, 'NOT_FOUND', requestId)
    }

    return c.json({
      requestId,
      job: deps.jobs.toResource(res.job),
      quota: deps.auth.buildQuota(authRes.identity),
    })
  })

  // --- D6 §13: Projects (Account-only 7-day rolling window, max ~5 projects) ---

  app.post('/v1/projects', async (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    if (authRes.identity.kind !== 'account' || !authRes.identity.accountId) {
      return sendError(c, 403, 'ACCOUNT_REQUIRED', requestId)
    }

    const body = await c.req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId)
    }

    const composition = body.composition as Record<string, unknown> | undefined
    const rawObjects = Array.isArray(body.objectKeys) ? body.objectKeys : []
    const name =
      typeof body.name === 'string' && body.name.trim().length > 0
        ? body.name.trim().slice(0, 80)
        : `Edit ${new Date().toLocaleDateString('en-IN')}`

    if (!composition || typeof composition !== 'object' || Array.isArray(composition)) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, {
        details: { fields: [{ path: 'composition', rule: 'object_required' }] },
      })
    }

    // D4 PP5: never allow embedded pixel blobs in composition JSON
    if (containsEmbeddedPixels(composition)) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, {
        details: { fields: [{ path: 'composition', rule: 'no_embedded_pixels_allowed' }] },
      })
    }

    const now = new Date()
    const expiresAt = new Date(
      now.getTime() + deps.config.projectTtlDays * 24 * 3600 * 1000,
    ).toISOString()

    // Adopt live objects into acct/ prefix owned by this account
    const adoptedObjects: Array<{ role: string; objectKey: string }> = []
    const keyMap: Record<string, string> = {}

    for (const item of rawObjects) {
      const key = typeof item === 'string' ? item : typeof item?.objectKey === 'string' ? item.objectKey : ''
      const role = typeof item === 'object' && typeof item?.role === 'string' ? item.role : 'asset'
      if (!key) continue

      const head = deps.storage.headObject(key)
      if (!head || (head.ownerId !== authRes.identity.id && head.ownerId !== authRes.identity.accountId)) {
        return sendError(c, 404, 'UPLOAD_NOT_FOUND', requestId)
      }
      const copied = deps.storage.copyToAccountPrefix(key, authRes.identity.accountId, expiresAt)
      if (!copied) {
        return sendError(c, 404, 'UPLOAD_NOT_FOUND', requestId)
      }
      adoptedObjects.push({ role, objectKey: copied.objectKey })
      keyMap[key] = copied.objectKey
    }
    const storageError = await flushStorageWrites(c, requestId)
    if (storageError) return storageError

    // Enforce rolling ~5 project cap: retire oldest if exceeded (Brief §10 / D4 §14.2)
    const existing = deps.store.listProjectsByAccount(authRes.identity.accountId)
    if (existing.length >= deps.config.projectMaxCount) {
      const toRetire = existing.slice(deps.config.projectMaxCount - 1)
      for (const old of toRetire) {
        deps.lifecycle.deleteProject(old.projectId, authRes.identity.accountId)
      }
    }

    const project: ProjectRecord = {
      projectId: `prj_${crypto.randomBytes(8).toString('hex')}`,
      accountId: authRes.identity.accountId,
      name,
      composition: { ...composition, keyMap },
      objects: adoptedObjects,
      createdAt: now.toISOString(),
      lastTouchedAt: now.toISOString(),
      expiresAt,
    }
    deps.store.saveProject(project)

    return c.json(
      {
        requestId,
        project: projectToResource(project, true),
      },
      201,
    )
  })

  app.get('/v1/projects', (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    if (authRes.identity.kind !== 'account' || !authRes.identity.accountId) {
      return sendError(c, 403, 'ACCOUNT_REQUIRED', requestId)
    }

    const limitParam = Number.parseInt(c.req.query('limit') || '10', 10)
    const limit = Number.isFinite(limitParam) ? Math.min(20, Math.max(1, limitParam)) : 10
    const cursor = c.req.query('cursor')

    const all = deps.store
      .listProjectsByAccount(authRes.identity.accountId)
      .filter((p) => Date.now() <= Date.parse(p.expiresAt))

    let startIndex = 0
    if (cursor) {
      const idx = all.findIndex((p) => p.projectId === cursor)
      if (idx >= 0) startIndex = idx + 1
    }

    const slice = all.slice(startIndex, startIndex + limit)
    const nextCursor =
      startIndex + limit < all.length ? slice[slice.length - 1]?.projectId ?? null : null

    return c.json({
      requestId,
      items: slice.map((p) => projectToResource(p, false)),
      nextCursor,
    })
  })

  app.get('/v1/projects/:projectId', (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    if (authRes.identity.kind !== 'account' || !authRes.identity.accountId) {
      return sendError(c, 403, 'ACCOUNT_REQUIRED', requestId)
    }

    const proj = deps.store.getProject(c.req.param('projectId'))
    if (!proj || proj.accountId !== authRes.identity.accountId || Date.now() > Date.parse(proj.expiresAt)) {
      return sendError(c, 404, 'NOT_FOUND', requestId)
    }

    // D6 §13.3: opening re-arms the 7-day rolling window
    const now = new Date()
    proj.lastTouchedAt = now.toISOString()
    proj.expiresAt = new Date(
      now.getTime() + deps.config.projectTtlDays * 24 * 3600 * 1000,
    ).toISOString()
    deps.store.saveProject(proj)

    return c.json({
      requestId,
      project: projectToResource(proj, true),
    })
  })

  // --- D6 §14: Synchronous Deletion Receipts ---

  app.delete('/v1/projects/:projectId', async (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    if (authRes.identity.kind !== 'account' || !authRes.identity.accountId) {
      return sendError(c, 403, 'ACCOUNT_REQUIRED', requestId)
    }

    let ok: boolean
    try {
      ok = await deps.lifecycle.deleteProject(c.req.param('projectId'), authRes.identity.accountId)
    } catch (error) {
      console.error('[EditFree Storage] Project deletion failed', error)
      return sendError(c, 500, 'INTERNAL', requestId)
    }
    if (!ok) {
      return sendError(c, 404, 'NOT_FOUND', requestId)
    }
    return c.body(null, 204)
  })

  app.delete('/v1/sessions/current/content', async (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    try {
      await deps.lifecycle.deleteSessionContent(authRes.identity)
    } catch (error) {
      console.error('[EditFree Storage] Session content deletion failed', error)
      return sendError(c, 500, 'INTERNAL', requestId)
    }
    return c.body(null, 204)
  })

  app.delete('/v1/accounts/current', async (c) => {
    const requestId = getReqId(c)
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response

    if (authRes.identity.kind !== 'account' || !authRes.identity.accountId) {
      return sendError(c, 403, 'ACCOUNT_REQUIRED', requestId)
    }

    const account = deps.store.getAccountById(authRes.identity.accountId)
    if (!account) {
      return sendError(c, 401, 'AUTH_INVALID', requestId)
    }

    const body = await c.req.json().catch(() => null)
    const confirmEmail =
      body && typeof body.confirmEmail === 'string' ? body.confirmEmail.trim().toLowerCase() : ''

    if (confirmEmail !== account.email) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, {
        details: { fields: [{ path: 'confirmEmail', rule: 'must_match_account_email' }] },
      })
    }

    try {
      await deps.lifecycle.deleteAccountCascade(authRes.identity)
    } catch (error) {
      console.error('[EditFree Storage] Account deletion failed', error)
      return sendError(c, 500, 'INTERNAL', requestId)
    }
    return c.json({
      requestId,
      deleted: true,
      retained: ['auditLines', 'aggregateTelemetry'],
    })
  })

  // --- D10: Content-Free Telemetry & Cost Observability ---

  app.post('/v1/telemetry/events', async (c) => {
    const requestId = getReqId(c)
    const body = await c.req.json().catch(() => null)
    if (!body || typeof body.name !== 'string' || body.name.length > 64) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId)
    }

    const safeProps: Record<string, string | number | boolean> = {}
    if (body.properties && typeof body.properties === 'object') {
      for (const [k, v] of Object.entries(body.properties as Record<string, unknown>)) {
        if (
          (typeof v === 'string' && v.length <= 120) ||
          typeof v === 'number' ||
          typeof v === 'boolean'
        ) {
          safeProps[k] = v
        }
      }
    }

    deps.store.recordTelemetry({
      id: `evt_${crypto.randomBytes(6).toString('hex')}`,
      name: body.name,
      properties: safeProps,
      timestamp: new Date().toISOString(),
    })

    return c.json({ requestId, recorded: true }, 202)
  })

  app.get('/v1/telemetry/summary', (c) => {
    const requestId = getReqId(c)
    const costs = deps.store.listCosts(200)
    const totalEdits = costs.length
    const succeeded = costs.filter((e) => e.outcome === 'SUCCEEDED').length
    const totalCostUsd = costs.reduce((acc, e) => acc + e.estimatedCostUsd, 0)
    const avgDurationMs =
      totalEdits > 0
        ? Math.round(costs.reduce((acc, e) => acc + e.durationMs, 0) / totalEdits)
        : 0

    return c.json({
      requestId,
      summary: {
        totalEdits,
        succeeded,
        costPerEditUsd: totalEdits > 0 ? Number((totalCostUsd / totalEdits).toFixed(6)) : 0,
        avgDurationMs,
        auditEntries: deps.store.listAudit(10).length,
      },
    })
  })

  // --- Phase 2 Growth: Personal Referral Stats ---

  app.get('/v1/referrals/stats', (c) => {
    const authRes = requireIdentity(c)
    if (!authRes.ok) return authRes.response
    const requestId = getReqId(c)
    return c.json({
      requestId,
      referral: deps.auth.getReferralStats(authRes.identity),
      quota: deps.auth.buildQuota(authRes.identity),
    })
  })

  // --- Phase 2 Ops: Executive Cost, Growth & Reliability Dashboard ---

  app.get('/v1/ops/dashboard', (c) => {
    const requestId = getReqId(c)
    const opsError = requireOpsAccess(c)
    if (opsError) return opsError

    const identities = deps.store.listAllIdentities()
    const anonymousCount = identities.filter((i) => i.kind === 'anonymous').length
    const accountCount = identities.filter((i) => i.kind === 'account').length
    const costs = deps.store.listCosts(1000)
    const jobs = deps.store.listAllJobs()
    const referrals = deps.store.listAllReferrals()
    const projects = deps.store.listAllProjects()

    const durations = costs
      .filter((e) => e.outcome === 'SUCCEEDED')
      .map((e) => e.durationMs)
      .sort((a, b) => a - b)
    const percentile = (p: number) =>
      durations.length > 0 ? durations[Math.min(durations.length - 1, Math.floor(durations.length * p))] : 0

    const byOperation: Record<string, number> = {}
    const byProvider: Record<string, number> = {}
    let totalCostUsd = 0
    for (const entry of costs) {
      byOperation[entry.operation] = (byOperation[entry.operation] ?? 0) + 1
      byProvider[entry.provider] = (byProvider[entry.provider] ?? 0) + 1
      totalCostUsd += entry.estimatedCostUsd
    }

    const succeededCount = costs.filter((e) => e.outcome === 'SUCCEEDED').length
    const cache = deps.jobs.getCacheStats()

    return c.json({
      requestId,
      timestamp: new Date().toISOString(),
      users: {
        totalIdentities: identities.length,
        anonymousCount,
        accountCount,
        accountConversionRate:
          identities.length > 0 ? Number((accountCount / identities.length).toFixed(4)) : 0,
        savedProjects: projects.length,
      },
      ai: {
        totalJobs: jobs.length,
        recordedRuns: costs.length,
        successRate: costs.length > 0 ? Number((succeededCount / costs.length).toFixed(4)) : 1,
        totalCostUsd: Number(totalCostUsd.toFixed(6)),
        costPerEditUsd: costs.length > 0 ? Number((totalCostUsd / costs.length).toFixed(6)) : 0,
        latencyMs: { p50: percentile(0.5), p95: percentile(0.95) },
        byOperation,
        byProvider,
        cache,
        configuredProviders: deps.pipeline.listConfiguredProviders(),
      },
      growth: {
        referralConversions: referrals.length,
        viralKProxy:
          identities.length > 0 ? Number((referrals.length / identities.length).toFixed(4)) : 0,
      },
      privacy: {
        auditEntries: deps.store.listAudit(500).length,
      },
      caps: deps.store.getCapConfig(),
    })
  })

  // Serve compiled EditFree Studio SPA on non-API GET routes when frontend/dist is present
  if (staticDir) {
    const indexHtmlPath = path.join(staticDir, 'index.html')
    const serveStaticFile = (c: Context, filePath: string, isImmutable: boolean) => {
      const ext = path.extname(filePath).toLowerCase()
      const contentType = STATIC_MIME[ext] || 'application/octet-stream'
      const body = fs.readFileSync(filePath)
      return new Response(body, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': isImmutable ? 'public, max-age=31536000, immutable' : 'no-cache',
        },
      })
    }

    app.get('*', (c, next) => {
      const reqPath = c.req.path
      if (reqPath.startsWith('/v1/') || reqPath === '/v1' || reqPath.startsWith('/storage/')) {
        return next()
      }

      const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '')
      const resolved = path.resolve(staticDir, rel)
      if (resolved.startsWith(staticDir) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
        return serveStaticFile(c, resolved, reqPath.startsWith('/assets/'))
      }

      // SPA fallback for SEO tool routes (/background-remover, /youtube-thumbnail-maker, etc.)
      if (!path.extname(reqPath) && fs.existsSync(indexHtmlPath)) {
        return serveStaticFile(c, indexHtmlPath, false)
      }

      return next()
    })
  }

  // Unknown routes return D6-compliant NOT_FOUND envelope
  app.notFound((c) => {
    const requestId = getReqId(c)
    return sendError(c, 404, 'NOT_FOUND', requestId)
  })

  // Unhandled error boundary (D6 §16 VALIDATION_FAILED / INTERNAL)
  app.onError((err, c) => {
    const requestId = getReqId(c)
    if (err instanceof SyntaxError) {
      return sendError(c, 400, 'VALIDATION_FAILED', requestId, {
        details: { field: 'body' },
      })
    }
    console.error(`[EditFree API] ${requestId}`, err)
    return sendError(c, 500, 'INTERNAL', requestId, { retryable: true })
  })

  return app
}
