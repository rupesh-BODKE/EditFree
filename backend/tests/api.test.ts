import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { createApp, createDependencies } from '../src/modules/gateway/app.js'
import type { AdapterInput, AdapterOutput, AiProviderAdapter } from '../src/modules/ai/localCvAdapter.js'
import { AiPipeline } from '../src/modules/ai/pipeline.js'
import { LocalCvAdapter } from '../src/modules/ai/localCvAdapter.js'

async function makeSamplePng(width = 64, height = 64): Promise<Buffer> {
  // White background with a solid red square subject in the center
  const raw = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const inSubject = x >= 18 && x < 46 && y >= 18 && y < 46
      raw[idx] = inSubject ? 220 : 248
      raw[idx + 1] = inSubject ? 38 : 250
      raw[idx + 2] = inSubject ? 38 : 252
      raw[idx + 3] = 255
    }
  }
  return sharp(raw, { raw: { width, height, channels: 4 } }).png().toBuffer()
}

async function waitForJobTerminal(
  app: ReturnType<typeof createApp>,
  token: string,
  jobId: string,
) {
  for (let i = 0; i < 40; i++) {
    const res = await app.request(`/v1/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const json = (await res.json()) as {
      job: { state: string; resultUrl?: string; resultKey?: string; error?: unknown }
      quota: { consumedToday: number; remainingToday: number; capPerDay: number }
    }
    if (['SUCCEEDED', 'FAILED', 'CANCELLED'].includes(json.job.state)) {
      return json
    }
    await new Promise((r) => setTimeout(r, 25))
  }
  throw new Error('Job timed out in test')
}

describe('EditFree API Contracts (D6) & AI Pipeline (D3)', () => {
  it('mints anonymous session, uploads image, runs removeBackground & enhance, and enforces keyed idempotency', async () => {
    const deps = createDependencies({ capAnonymousPerDay: 2, capAccountPerDay: 20 }, true)
    const app = createApp(deps)

    // 1. Mint anonymous session
    const mintRes = await app.request('/v1/sessions/anonymous', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    expect(mintRes.status).toBe(201)
    const mintJson = (await mintRes.json()) as {
      token: string
      session: { identityKind: string }
      quota: { capPerDay: number; remainingToday: number; resetsAtLocal: string; upgradeCapPerDay: number }
    }
    expect(mintJson.session.identityKind).toBe('anonymous')
    expect(mintJson.quota.capPerDay).toBe(2)
    expect(mintJson.quota.remainingToday).toBe(2)
    expect(mintJson.quota.resetsAtLocal).toBe('midnight IST')
    expect(mintJson.quota.upgradeCapPerDay).toBe(20)
    const token = mintJson.token

    // 2. Request upload slot
    const samplePng = await makeSamplePng()
    const slotRes = await app.request('/v1/uploads', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contentType: 'image/png', contentBytes: samplePng.byteLength }),
    })
    expect(slotRes.status).toBe(201)
    const slotJson = (await slotRes.json()) as { uploadKey: string; putUrl: string }

    // 3. Direct PUT bytes to storage path
    const putRes = await app.request(slotJson.putUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: new Uint8Array(samplePng),
    })
    expect(putRes.status).toBe(200)

    // 4. Submit removeBackground job with idempotency key
    const idemKey = 'idem-cutout-test-0001'
    const jobRes = await app.request('/v1/jobs', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'removeBackground',
        inputKey: slotJson.uploadKey,
        params: { output: 'cutout' },
        idempotencyKey: idemKey,
      }),
    })
    expect(jobRes.status).toBe(202)
    const jobJson = (await jobRes.json()) as {
      job: { jobId: string }
      quota: { consumedToday: number; remainingToday: number }
    }
    expect(jobJson.quota.consumedToday).toBe(1)
    expect(jobJson.quota.remainingToday).toBe(1)

    // 5. Re-submit with same idempotency key -> deduplicated, no extra quota consumed
    const dupRes = await app.request('/v1/jobs', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'removeBackground',
        inputKey: slotJson.uploadKey,
        params: { output: 'cutout' },
        idempotencyKey: idemKey,
      }),
    })
    expect(dupRes.status).toBe(202)
    const dupJson = (await dupRes.json()) as { job: { jobId: string }; quota: { consumedToday: number } }
    expect(dupJson.job.jobId).toBe(jobJson.job.jobId)
    expect(dupJson.quota.consumedToday).toBe(1)

    // 6. Re-submit same key with different operation -> 409 CONFLICT (D6 §17.2)
    const mismatchRes = await app.request('/v1/jobs', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'enhance',
        inputKey: slotJson.uploadKey,
        params: { strength: 'standard' },
        idempotencyKey: idemKey,
      }),
    })
    expect(mismatchRes.status).toBe(409)

    // 7. Poll job to SUCCEEDED and verify transparent corner vs opaque subject center
    const done = await waitForJobTerminal(app, token, jobJson.job.jobId)
    expect(done.job.state).toBe('SUCCEEDED')
    expect(done.job.resultUrl).toBeTruthy()

    const dlRes = await app.request(done.job.resultUrl!)
    expect(dlRes.status).toBe(200)
    const outBuf = Buffer.from(await dlRes.arrayBuffer())
    const outRaw = await sharp(outBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    // Corner pixel (0,0) should be transparent; center pixel (32,32) should be opaque
    const cornerAlpha = outRaw.data[3]
    const centerAlpha = outRaw.data[(32 * outRaw.info.width + 32) * 4 + 3]
    expect(cornerAlpha).toBe(0)
    expect(centerAlpha).toBe(255)

    // 8. Run enhance (uses 2nd and final anonymous edit)
    const enhRes = await app.request('/v1/jobs', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'enhance',
        inputKey: slotJson.uploadKey,
        params: { strength: 'standard' },
        idempotencyKey: 'idem-enhance-test-0002',
      }),
    })
    expect(enhRes.status).toBe(202)
    const enhJson = (await enhRes.json()) as { job: { jobId: string } }
    const enhDone = await waitForJobTerminal(app, token, enhJson.job.jobId)
    expect(enhDone.job.state).toBe('SUCCEEDED')

    // 9. Third edit hits QUOTA_EXCEEDED (429) with quota details
    const blockedRes = await app.request('/v1/jobs', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'enhance',
        inputKey: slotJson.uploadKey,
        params: { strength: 'subtle' },
        idempotencyKey: 'idem-blocked-test-0003',
      }),
    })
    expect(blockedRes.status).toBe(429)
    const blockedJson = (await blockedRes.json()) as { error: { code: string; details: { quota: { remainingToday: number } } } }
    expect(blockedJson.error.code).toBe('QUOTA_EXCEEDED')
    expect(blockedJson.error.details.quota.remainingToday).toBe(0)

    // 10. Upgrade anonymous session to free account -> quota rises to 20/day carrying over 2 consumed!
    const upgradeRes = await app.request('/v1/sessions/account', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'creator@editfree.in',
        credential: 'supersecure123',
        mode: 'signup',
      }),
    })
    expect(upgradeRes.status).toBe(201)
    const upgradeJson = (await upgradeRes.json()) as {
      token: string
      upgraded: boolean
      quota: { capPerDay: number; consumedToday: number; remainingToday: number }
    }
    expect(upgradeJson.upgraded).toBe(true)
    expect(upgradeJson.quota.capPerDay).toBe(20)
    expect(upgradeJson.quota.consumedToday).toBe(2)
    expect(upgradeJson.quota.remainingToday).toBe(18)

    // 11. Save project (rejects embedded pixels per D4 PP5, succeeds with clean composition)
    const badProj = await app.request('/v1/projects', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upgradeJson.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Bad',
        composition: { embedded: 'data:image/png;base64,iVBORw0KGgo=' },
        objectKeys: [],
      }),
    })
    expect(badProj.status).toBe(400)

    const goodProj = await app.request('/v1/projects', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upgradeJson.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'YouTube Thumbnail #1',
        composition: { canvas: { width: 1280, height: 720 }, nodes: [] },
        objectKeys: [{ role: 'source', objectKey: slotJson.uploadKey }],
      }),
    })
    expect(goodProj.status).toBe(201)
    const projJson = (await goodProj.json()) as { project: { projectId: string; objects: Array<{ getUrl: string }> } }
    expect(projJson.project.objects.length).toBe(1)

    // 12. Account cascade deletion with confirmEmail returns honest retained receipt (D6 §14.3)
    const delAcct = await app.request('/v1/accounts/current', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${upgradeJson.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ confirmEmail: 'creator@editfree.in' }),
    })
    expect(delAcct.status).toBe(200)
    const delJson = (await delAcct.json()) as { deleted: boolean; retained: string[] }
    expect(delJson.deleted).toBe(true)
    expect(delJson.retained).toEqual(['auditLines', 'aggregateTelemetry'])
  })

  it('falls back seamlessly to secondary provider when primary fails (D3)', async () => {
    const failingAdapter: AiProviderAdapter = {
      id: 'failing-primary',
      supportedOperations: ['removeBackground'],
      isConfigured: () => true,
      async execute(_input: AdapterInput): Promise<AdapterOutput> {
        throw new Error('PROVIDER_503')
      },
    }

    const pipeline = new AiPipeline()
    pipeline.register(failingAdapter)
    pipeline.register(new LocalCvAdapter())

    const sample = await makeSamplePng()
    const result = await pipeline.execute({
      operation: 'removeBackground',
      imageBytes: sample,
      params: { output: 'cutout' },
    })
    expect(result.providerId).toBe('editfree-local-cv')
    expect(result.fallbackUsed).toBe(true)
    expect(result.output.bytes.byteLength).toBeGreaterThan(0)
  })

  it('supports eraseObject with a region mask, synchronous session content deletion, and runtime cap tuning', async () => {
    const deps = createDependencies(
      { capAnonymousPerDay: 5, capAccountPerDay: 20, opsAdminKey: 'secret-ops-key' },
      true,
    )
    const app = createApp(deps)

    const mintRes = await app.request('/v1/sessions/anonymous', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    const { token } = (await mintRes.json()) as { token: string }

    // Upload source image and erase mask
    const sample = await makeSamplePng(64, 64)
    const maskRaw = Buffer.alloc(64 * 64 * 4)
    for (let y = 20; y < 44; y++) {
      for (let x = 20; x < 44; x++) {
        const idx = (y * 64 + x) * 4
        maskRaw[idx] = 255
        maskRaw[idx + 1] = 255
        maskRaw[idx + 2] = 255
        maskRaw[idx + 3] = 255
      }
    }
    const maskPng = await sharp(maskRaw, { raw: { width: 64, height: 64, channels: 4 } }).png().toBuffer()

    const uploadFile = async (buf: Buffer) => {
      const slot = await app.request('/v1/uploads', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: 'image/png', contentBytes: buf.byteLength }),
      })
      const { uploadKey, putUrl } = (await slot.json()) as { uploadKey: string; putUrl: string }
      await app.request(putUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'image/png' },
        body: new Uint8Array(buf),
      })
      return uploadKey
    }

    const inputKey = await uploadFile(sample)
    const regionKey = await uploadFile(maskPng)

    const eraseRes = await app.request('/v1/jobs', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        operation: 'eraseObject',
        inputKey,
        params: { regionKey },
        idempotencyKey: 'idem-erase-test-0001',
      }),
    })
    expect(eraseRes.status).toBe(202)
    const { job } = (await eraseRes.json()) as { job: { jobId: string } }
    const done = await waitForJobTerminal(app, token, job.jobId)
    expect(done.job.state).toBe('SUCCEEDED')
    expect(done.job.resultUrl).toBeTruthy()

    // Runtime cap tuning without redeploy (Brief §7)
    const deniedTuneRes = await app.request('/v1/config/caps', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ anonymousPerDay: 8 }),
    })
    expect(deniedTuneRes.status).toBe(401)

    const tuneRes = await app.request('/v1/config/caps', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-ops-key': 'secret-ops-key' },
      body: JSON.stringify({ anonymousPerDay: 8 }),
    })
    expect(tuneRes.status).toBe(200)
    const quotaRes = await app.request('/v1/quota', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const quotaJson = (await quotaRes.json()) as { quota: { capPerDay: number; remainingToday: number } }
    expect(quotaJson.quota.capPerDay).toBe(8)
    expect(quotaJson.quota.remainingToday).toBe(7)

    // Instant session content deletion (D6 §14.2)
    const delRes = await app.request('/v1/sessions/current/content', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(delRes.status).toBe(204)
    expect(deps.storage.headObject(inputKey)).toBeNull()
  })

  it('resumes persisted jobs that were unfinished at process restart', async () => {
    const deps = createDependencies({}, true)
    const app = createApp(deps)
    const mintRes = await app.request('/v1/sessions/anonymous', { method: 'POST' })
    const { token } = (await mintRes.json()) as { token: string }
    const identity = deps.auth.verifyToken(token)
    if (!identity) throw new Error('Expected newly minted identity')
    const inputKey = deps.storage.allocateKey('anon', identity.id, 'png')
    deps.storage.putObject({
      objectKey: inputKey,
      ownerId: identity.id,
      contentType: 'image/png',
      bytes: await makeSamplePng(),
      expiresAt: null,
    })
    deps.store.saveJob({
      jobId: 'job_recovered',
      identityId: identity.id,
      operation: 'removeBackground',
      inputKey,
      params: { output: 'cutout' },
      idempotencyKey: 'restart-test-001',
      requestHash: 'restart-test-hash',
      state: 'PROCESSING',
      progressHint: 'processing',
      createdAt: new Date().toISOString(),
      terminalAt: null,
      refunded: false,
    })

    expect(deps.jobs.recoverPendingJobs()).toBe(1)
    const result = await waitForJobTerminal(app, token, 'job_recovered')
    expect(result.job.state).toBe('SUCCEEDED')
  })

  it('sets security headers and returns D6 envelopes for unknown routes & invalid media types', async () => {
    const deps = createDependencies({}, true)
    const app = createApp(deps)

    expect((await app.request('/v1/ops/dashboard')).status).toBe(503)
    expect(
      (
        await app.request('/v1/config/caps', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ anonymousPerDay: 8 }),
        })
      ).status,
    ).toBe(503)

    const health = await app.request('/health')
    expect(health.status).toBe(200)
    expect(health.headers.get('x-content-type-options')).toBe('nosniff')
    expect(health.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin')

    const missing = await app.request('/v1/does-not-exist')
    expect(missing.status).toBe(404)
    const missingBody = (await missing.json()) as { error: { code: string; requestId: string } }
    expect(missingBody.error.code).toBe('NOT_FOUND')
    expect(missingBody.error.requestId).toMatch(/^req_/)

    const badMedia = await app.request('/v1/sessions/anonymous', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain', 'Content-Length': '5' },
      body: 'hello',
    })
    expect(badMedia.status).toBe(415)
    const badMediaBody = (await badMedia.json()) as { error: { code: string } }
    expect(badMediaBody.error.code).toBe('UNSUPPORTED_MEDIA_TYPE')
  })

  it('tracks referral attribution, awards bounded bonus quota, hits AI result cache, and serves protected ops dashboard', async () => {
    const deps = createDependencies({ opsAdminKey: 'secret-ops-key' }, true)
    const app = createApp(deps)

    // 1. Referrer starts anonymous session and receives a referralCode
    const referrerRes = await app.request('/v1/sessions/anonymous', { method: 'POST' })
    expect(referrerRes.status).toBe(201)
    const referrerData = (await referrerRes.json()) as {
      token: string
      session: { referralCode: string }
      quota: { capPerDay: number }
    }
    expect(referrerData.session.referralCode).toMatch(/^EF[0-9A-F]{6}$/)
    expect(referrerData.quota.capPerDay).toBe(5)

    // 2. Friend lands via ?ref=CODE -> receives +2 welcome bonus immediately (cap = 7)
    const inviteeRes = await app.request('/v1/sessions/anonymous', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ referredBy: referrerData.session.referralCode }),
    })
    expect(inviteeRes.status).toBe(201)
    const inviteeData = (await inviteeRes.json()) as {
      token: string
      quota: { capPerDay: number; bonusEditsToday: number }
    }
    expect(inviteeData.quota.capPerDay).toBe(7)
    expect(inviteeData.quota.bonusEditsToday).toBe(2)

    // 3. Friend uploads an image and completes their first AI cutout -> unlocks +3 bonus for referrer
    const pngBytes = await makeSamplePng()
    const slotRes = await app.request('/v1/uploads', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${inviteeData.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contentType: 'image/png', contentBytes: pngBytes.byteLength }),
    })
    expect(slotRes.status).toBe(201)
    const upload = (await slotRes.json()) as { uploadKey: string; putUrl: string }
    const putRes = await app.request(upload.putUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: new Uint8Array(pngBytes),
    })
    expect(putRes.status).toBe(200)

    const job1Res = await app.request('/v1/jobs', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${inviteeData.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'removeBackground',
        inputKey: upload.uploadKey,
        params: { output: 'cutout' },
        idempotencyKey: 'ref-job-0001',
      }),
    })
    expect(job1Res.status).toBe(202)
    const { job: j1 } = (await job1Res.json()) as { job: { jobId: string } }
    const done1 = await waitForJobTerminal(app, inviteeData.token, j1.jobId)
    expect(done1.job.state).toBe('SUCCEEDED')

    // Verify referrer received +3 bonus edits and referral stats reflect 1 conversion
    const refStatsRes = await app.request('/v1/referrals/stats', {
      headers: { Authorization: `Bearer ${referrerData.token}` },
    })
    expect(refStatsRes.status).toBe(200)
    const refStats = (await refStatsRes.json()) as {
      referral: { convertedCount: number; bonusEditsToday: number }
      quota: { capPerDay: number; bonusEditsToday: number }
    }
    expect(refStats.referral.convertedCount).toBe(1)
    expect(refStats.referral.bonusEditsToday).toBe(3)
    expect(refStats.quota.capPerDay).toBe(8)

    // 4. Second identical cutout with a DIFFERENT idempotencyKey hits SHA-256 content cache ($0)
    //    AND does not double-reward the referrer
    const job2Res = await app.request('/v1/jobs', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${inviteeData.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operation: 'removeBackground',
        inputKey: upload.uploadKey,
        params: { output: 'cutout' },
        idempotencyKey: 'ref-job-0002',
      }),
    })
    expect(job2Res.status).toBe(202)
    const { job: j2 } = (await job2Res.json()) as { job: { jobId: string } }
    const done2 = await waitForJobTerminal(app, inviteeData.token, j2.jobId)
    expect(done2.job.state).toBe('SUCCEEDED')

    // Anti-abuse check: referrer still has exactly 1 conversion & 3 bonus edits
    const refStats2 = (await (
      await app.request('/v1/referrals/stats', {
        headers: { Authorization: `Bearer ${referrerData.token}` },
      })
    ).json()) as { referral: { convertedCount: number; bonusEditsToday: number } }
    expect(refStats2.referral.convertedCount).toBe(1)
    expect(refStats2.referral.bonusEditsToday).toBe(3)

    // 5. Protected Ops Dashboard requires x-ops-key when OPS_ADMIN_KEY is configured
    const unauthOps = await app.request('/v1/ops/dashboard')
    expect(unauthOps.status).toBe(401)

    const opsRes = await app.request('/v1/ops/dashboard', {
      headers: { 'x-ops-key': 'secret-ops-key' },
    })
    expect(opsRes.status).toBe(200)
    const ops = (await opsRes.json()) as {
      users: { totalIdentities: number }
      ai: {
        totalJobs: number
        cache: { hits: number; misses: number; hitRate: number }
        byProvider: Record<string, number>
      }
      growth: { referralConversions: number }
    }
    expect(ops.users.totalIdentities).toBe(2)
    expect(ops.ai.totalJobs).toBe(2)
    expect(ops.ai.cache.misses).toBe(1)
    expect(ops.ai.cache.hits).toBe(1)
    expect(ops.ai.cache.hitRate).toBe(0.5)
    expect(ops.ai.byProvider['editfree-cache']).toBe(1)
    expect(ops.growth.referralConversions).toBe(1)
  })
})
