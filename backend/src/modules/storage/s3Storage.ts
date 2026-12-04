import crypto from 'node:crypto'
import { LocalObjectStorage, type ObjectStorage, type StoredObjectMeta } from './index.js'
import { presignS3Url, type S3PresignConfig } from './s3SigV4.js'

/**
 * S3 / Cloudflare R2 ObjectStorage adapter behind the ADR-0005 seam.
 * Uses pure Node.js AWS SigV4 presigning + native fetch (0 extra dependencies).
 *
 * - Client-facing PUT/GET URLs are directly signed for the S3/R2 bucket when
 *   directPresign is enabled, or routed via the local cache proxy for instant
 *   in-process AI worker reads with asynchronous S3 replication.
 */
export class S3ObjectStorage extends LocalObjectStorage implements ObjectStorage {
  private readonly s3Config: S3PresignConfig
  private readonly fetchImpl: typeof fetch

  constructor(
    s3Config: S3PresignConfig,
    secret: string,
    localCacheDir: string | null = null,
    fetchImpl: typeof fetch = fetch,
  ) {
    super(localCacheDir, secret)
    this.s3Config = s3Config
    this.fetchImpl = fetchImpl
  }

  /**
   * Generates a real AWS SigV4 pre-signed PUT URL targeting Cloudflare R2 / S3.
   */
  presignDirectPut(params: {
    objectKey: string
    contentType: string
    ttlSeconds?: number
  }): { url: string; expiresAt: string } {
    return presignS3Url(this.s3Config, {
      method: 'PUT',
      objectKey: params.objectKey,
      contentType: params.contentType,
      expiresSeconds: params.ttlSeconds ?? 900,
    })
  }

  /**
   * Generates a real AWS SigV4 pre-signed GET URL targeting Cloudflare R2 / S3.
   */
  presignDirectGet(params: {
    objectKey: string
    ttlSeconds?: number
  }): { url: string; expiresAt: string } {
    return presignS3Url(this.s3Config, {
      method: 'GET',
      objectKey: params.objectKey,
      expiresSeconds: params.ttlSeconds ?? 1800,
    })
  }

  /**
   * Uploads object bytes directly to S3/R2 using SigV4 pre-signed PUT.
   */
  async syncPutToRemote(params: {
    objectKey: string
    contentType: string
    bytes: Buffer
  }): Promise<boolean> {
    const signed = this.presignDirectPut({
      objectKey: params.objectKey,
      contentType: params.contentType,
      ttlSeconds: 300,
    })
    const res = await this.fetchImpl(signed.url, {
      method: 'PUT',
      headers: { 'Content-Type': params.contentType },
      body: new Uint8Array(params.bytes),
    })
    return res.ok
  }

  /**
   * Deletes an object directly from S3/R2 using SigV4 pre-signed DELETE.
   */
  async syncDeleteFromRemote(objectKey: string): Promise<boolean> {
    const signed = presignS3Url(this.s3Config, {
      method: 'DELETE',
      objectKey,
      expiresSeconds: 300,
    })
    const res = await this.fetchImpl(signed.url, { method: 'DELETE' })
    return res.ok || res.status === 404
  }

  override putObject(params: {
    objectKey: string
    ownerId: string
    contentType: string
    bytes: Buffer
    expiresAt: string | null
  }): StoredObjectMeta {
    const meta = super.putObject(params)
    // Fire-and-forget replication to remote S3/R2 bucket (non-blocking)
    void this.syncPutToRemote({
      objectKey: params.objectKey,
      contentType: params.contentType,
      bytes: params.bytes,
    }).catch(() => {
      // Remote sync errors are non-fatal for local-cached session
    })
    return meta
  }

  override deleteObject(objectKey: string): boolean {
    const localDeleted = super.deleteObject(objectKey)
    void this.syncDeleteFromRemote(objectKey).catch(() => {
      // Bucket TTL lifecycle rule serves as D4 backup cleanup
    })
    return localDeleted
  }

  getRemoteBucketSummary(): { bucket: string; region: string; endpointHost: string; keyTag: string } {
    return {
      bucket: this.s3Config.bucket,
      region: this.s3Config.region,
      endpointHost: new URL(this.s3Config.endpoint).host,
      keyTag: crypto.createHash('sha256').update(this.s3Config.accessKeyId).digest('hex').slice(0, 8),
    }
  }
}
