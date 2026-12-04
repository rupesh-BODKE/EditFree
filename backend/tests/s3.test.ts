import { describe, expect, it } from 'vitest'
import { presignS3Url } from '../src/modules/storage/s3SigV4.js'
import { S3ObjectStorage } from '../src/modules/storage/s3Storage.js'

describe('S3 / Cloudflare R2 SigV4 Presigner (ADR-0005)', () => {
  const cfg = {
    endpoint: 'https://demo-account.r2.cloudflarestorage.com',
    bucket: 'editfree-prod',
    region: 'auto',
    accessKeyId: 'AKIAEXAMPLE123',
    secretAccessKey: 'super-secret-r2-signing-key',
  }

  it('produces deterministic AWS4-HMAC-SHA256 pre-signed PUT URLs with content-type binding', () => {
    const fixedDate = new Date('2026-12-04T08:00:00.000Z')
    const r1 = presignS3Url(cfg, {
      method: 'PUT',
      objectKey: 'anon/user123/photo.png',
      expiresSeconds: 900,
      contentType: 'image/png',
      now: fixedDate,
    })
    const r2 = presignS3Url(cfg, {
      method: 'PUT',
      objectKey: 'anon/user123/photo.png',
      expiresSeconds: 900,
      contentType: 'image/png',
      now: fixedDate,
    })

    expect(r1.url).toBe(r2.url)
    expect(r1.expiresAt).toBe('2026-12-04T08:15:00.000Z')

    const parsed = new URL(r1.url)
    expect(parsed.origin).toBe('https://demo-account.r2.cloudflarestorage.com')
    expect(parsed.pathname).toBe('/editfree-prod/anon/user123/photo.png')
    expect(parsed.searchParams.get('X-Amz-Algorithm')).toBe('AWS4-HMAC-SHA256')
    expect(parsed.searchParams.get('X-Amz-Credential')).toBe(
      'AKIAEXAMPLE123/20261204/auto/s3/aws4_request',
    )
    expect(parsed.searchParams.get('X-Amz-Date')).toBe('20261204T080000Z')
    expect(parsed.searchParams.get('X-Amz-Expires')).toBe('900')
    expect(parsed.searchParams.get('X-Amz-SignedHeaders')).toBe('content-type;host')
    expect(parsed.searchParams.get('X-Amz-Signature')).toMatch(/^[0-9a-f]{64}$/)
  })

  it('signs GET URLs without content-type header and clamps expiration bounds', () => {
    const res = presignS3Url(cfg, {
      method: 'GET',
      objectKey: 'acct/acct_9/cutout.png',
      expiresSeconds: 10, // clamped to 60s min
      now: new Date('2026-12-04T08:00:00.000Z'),
    })
    const parsed = new URL(res.url)
    expect(parsed.searchParams.get('X-Amz-Expires')).toBe('60')
    expect(parsed.searchParams.get('X-Amz-SignedHeaders')).toBe('host')
    expect(res.expiresAt).toBe('2026-12-04T08:01:00.000Z')
  })

  it('replicates putObject & deleteObject through S3ObjectStorage using SigV4 fetch calls', async () => {
    const calls: Array<{ url: string; method: string }> = []
    const mockFetch: typeof fetch = async (input, init) => {
      calls.push({ url: String(input), method: init?.method || 'GET' })
      return new Response(null, { status: 200 })
    }

    const storage = new S3ObjectStorage(cfg, 'local-secret', null, mockFetch)
    const summary = storage.getRemoteBucketSummary()
    expect(summary.bucket).toBe('editfree-prod')
    expect(summary.endpointHost).toBe('demo-account.r2.cloudflarestorage.com')

    const putOk = await storage.syncPutToRemote({
      objectKey: 'anon/u1/test.png',
      contentType: 'image/png',
      bytes: Buffer.from([1, 2, 3, 4]),
    })
    expect(putOk).toBe(true)

    const delOk = await storage.syncDeleteFromRemote('anon/u1/test.png')
    expect(delOk).toBe(true)

    expect(calls.length).toBe(2)
    expect(calls[0].method).toBe('PUT')
    expect(calls[0].url).toContain('/editfree-prod/anon/u1/test.png?')
    expect(calls[1].method).toBe('DELETE')
    expect(calls[1].url).toContain('/editfree-prod/anon/u1/test.png?')
  })

  it('surfaces remote failures and retries deletes without dropping the local object', async () => {
    let deleteStatus = 500
    const mockFetch: typeof fetch = async (_input, init) =>
      new Response(null, { status: init?.method === 'DELETE' ? deleteStatus : 200 })
    const storage = new S3ObjectStorage(cfg, 'local-secret', null, mockFetch)
    const objectKey = 'anon/u1/retry.png'
    storage.putObject({
      objectKey,
      ownerId: 'u1',
      contentType: 'image/png',
      bytes: Buffer.from([1, 2, 3]),
      expiresAt: null,
    })
    await storage.flushPendingWrites()

    storage.deleteObject(objectKey)
    await expect(storage.flushPendingWrites()).rejects.toThrow(/Remote object storage operation failed/)
    expect(storage.headObject(objectKey)).not.toBeNull()

    deleteStatus = 204
    await storage.flushPendingWrites()
    expect(storage.headObject(objectKey)).toBeNull()
  })
})
