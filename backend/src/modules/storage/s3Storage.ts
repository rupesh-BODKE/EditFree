import crypto from 'node:crypto'
import { LocalObjectStorage, type ObjectStorage, type StoredObjectMeta } from './index.js'
import { presignS3Url, type S3PresignConfig } from './s3SigV4.js'

/**
 * S3 / Cloudflare R2 ObjectStorage adapter behind the ADR-0005 seam.
 * Uses pure Node.js AWS SigV4 presigning + native fetch (0 extra dependencies).
 *
 * Local disk remains authoritative; remote writes mirror it and must be flushed
 * before an API operation reports success. This is not a multi-instance store.
 */
export class S3ObjectStorage extends LocalObjectStorage implements ObjectStorage {
  private readonly s3Config: S3PresignConfig
  private readonly fetchImpl: typeof fetch
  private readonly pendingRemoteWrites = new Set<Promise<void>>()
  private readonly remoteWriteErrors: unknown[] = []
  private readonly failedRemoteOperations: Array<{
    objectKey: string
    operation: () => Promise<boolean>
    afterSuccess?: () => void
  }> = []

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

  async flushPendingWrites(): Promise<void> {
    while (this.pendingRemoteWrites.size > 0) {
      await Promise.all([...this.pendingRemoteWrites])
    }
    if (this.failedRemoteOperations.length > 0) {
      const retries = this.failedRemoteOperations.splice(0)
      this.remoteWriteErrors.length = 0
      for (const retry of retries) {
        this.trackRemoteOperation(retry.operation, retry.objectKey, retry.afterSuccess)
      }
      while (this.pendingRemoteWrites.size > 0) {
        await Promise.all([...this.pendingRemoteWrites])
      }
    }
    if (this.remoteWriteErrors.length > 0) {
      const error = this.remoteWriteErrors.shift()
      this.remoteWriteErrors.length = 0
      throw error instanceof Error ? error : new Error('Remote object storage operation failed')
    }
  }

  private trackRemoteOperation(
    operation: () => Promise<boolean>,
    objectKey: string,
    afterSuccess?: () => void,
  ): void {
    let tracked: Promise<void>
    tracked = Promise.resolve()
      .then(operation)
      .then((ok) => {
        if (!ok) throw new Error(`Remote object storage operation failed for ${objectKey}`)
        afterSuccess?.()
      })
      .catch((error: unknown) => {
        this.failedRemoteOperations.push({ objectKey, operation, afterSuccess })
        this.remoteWriteErrors.push(error)
      })
      .finally(() => {
        this.pendingRemoteWrites.delete(tracked)
      })
    this.pendingRemoteWrites.add(tracked)
  }

  override putObject(params: {
    objectKey: string
    ownerId: string
    contentType: string
    bytes: Buffer
    expiresAt: string | null
  }): StoredObjectMeta {
    const meta = super.putObject(params)
    this.trackRemoteOperation(() => this.syncPutToRemote({
      objectKey: params.objectKey,
      contentType: params.contentType,
      bytes: params.bytes,
    }), params.objectKey)
    return meta
  }

  override deleteObject(objectKey: string): boolean {
    this.trackRemoteOperation(
      () => this.syncDeleteFromRemote(objectKey),
      objectKey,
      () => super.deleteObject(objectKey),
    )
    return true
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
