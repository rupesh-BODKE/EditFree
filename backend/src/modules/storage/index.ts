import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export interface StoredObjectMeta {
  objectKey: string
  contentType: string
  byteSize: number
  createdAt: string
  expiresAt: string | null
  ownerId: string
  prefix: 'anon' | 'acct'
}

export interface SignedUrlPayload {
  op: 'put' | 'get'
  objectKey: string
  ownerId: string
  contentType?: string
  maxBytes?: number
  exp: number
}

export interface ObjectStorage {
  allocateKey(prefix: 'anon' | 'acct', ownerId: string, ext: string): string
  signPutUrl(params: {
    objectKey: string
    ownerId: string
    contentType: string
    maxBytes: number
    ttlSeconds?: number
  }): { putUrl: string; putExpiresAt: string }
  signGetUrl(params: {
    objectKey: string
    ownerId: string
    ttlSeconds?: number
  }): { getUrl: string; getExpiresAt: string }
  verifyToken(token: string, expectedOp: 'put' | 'get'): SignedUrlPayload | null
  putObject(params: {
    objectKey: string
    ownerId: string
    contentType: string
    bytes: Buffer
    expiresAt: string | null
  }): StoredObjectMeta
  getObject(objectKey: string): { meta: StoredObjectMeta; bytes: Buffer } | null
  headObject(objectKey: string): StoredObjectMeta | null
  copyToAccountPrefix(objectKey: string, accountOwnerId: string, expiresAt: string | null): StoredObjectMeta | null
  deleteObject(objectKey: string): boolean
  deleteByOwnerPrefix(prefix: 'anon' | 'acct', ownerId: string): number
  sweepExpired(now?: Date): number
  flushPendingWrites?(): Promise<void>
}

/**
 * S3-compatible ObjectStorage seam implemented on local disk/memory for zero-cost
 * operation. Swap for Cloudflare R2 / Backblaze B2 behind this exact interface (ADR-0005).
 */
export class LocalObjectStorage implements ObjectStorage {
  private readonly rootDir: string | null
  private readonly secret: string
  private readonly memObjects = new Map<string, { meta: StoredObjectMeta; bytes: Buffer }>()

  constructor(rootDir: string | null, secret: string) {
    this.rootDir = rootDir
    this.secret = secret
    if (this.rootDir) {
      fs.mkdirSync(path.join(this.rootDir, 'anon'), { recursive: true })
      fs.mkdirSync(path.join(this.rootDir, 'acct'), { recursive: true })
    }
  }

  allocateKey(prefix: 'anon' | 'acct', ownerId: string, ext: string): string {
    const safeOwner = ownerId.replace(/[^a-zA-Z0-9_-]/g, '')
    const id = crypto.randomBytes(12).toString('hex')
    const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, '') || 'png'
    return `${prefix}/${safeOwner}/${id}.${cleanExt}`
  }

  private sign(payload: SignedUrlPayload): string {
    const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
    const sig = crypto.createHmac('sha256', this.secret).update(data).digest('base64url')
    return `${data}.${sig}`
  }

  verifyToken(token: string, expectedOp: 'put' | 'get'): SignedUrlPayload | null {
    const parts = token.split('.')
    if (parts.length !== 2) return null
    const [data, sig] = parts
    const expectedSig = crypto.createHmac('sha256', this.secret).update(data).digest('base64url')
    const sigBuf = Buffer.from(sig)
    const expBuf = Buffer.from(expectedSig)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null
    }
    try {
      const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SignedUrlPayload
      if (payload.op !== expectedOp) return null
      if (Date.now() > payload.exp) return null
      return payload
    } catch {
      return null
    }
  }

  signPutUrl(params: {
    objectKey: string
    ownerId: string
    contentType: string
    maxBytes: number
    ttlSeconds?: number
  }): { putUrl: string; putExpiresAt: string } {
    const ttlMs = (params.ttlSeconds ?? 900) * 1000
    const exp = Date.now() + ttlMs
    const token = this.sign({
      op: 'put',
      objectKey: params.objectKey,
      ownerId: params.ownerId,
      contentType: params.contentType,
      maxBytes: params.maxBytes,
      exp,
    })
    return {
      putUrl: `/storage/put/${token}`,
      putExpiresAt: new Date(exp).toISOString(),
    }
  }

  signGetUrl(params: {
    objectKey: string
    ownerId: string
    ttlSeconds?: number
  }): { getUrl: string; getExpiresAt: string } {
    const ttlMs = (params.ttlSeconds ?? 1800) * 1000
    const exp = Date.now() + ttlMs
    const token = this.sign({
      op: 'get',
      objectKey: params.objectKey,
      ownerId: params.ownerId,
      exp,
    })
    return {
      getUrl: `/storage/get/${token}`,
      getExpiresAt: new Date(exp).toISOString(),
    }
  }

  private resolvePaths(objectKey: string): { binPath: string; metaPath: string } | null {
    if (!this.rootDir) return null
    const normalized = path.normalize(objectKey).replace(/^(\.\.[/\\])+/, '')
    const binPath = path.join(this.rootDir, normalized)
    if (!binPath.startsWith(this.rootDir)) {
      throw new Error('Invalid object key path')
    }
    return { binPath, metaPath: `${binPath}.meta.json` }
  }

  putObject(params: {
    objectKey: string
    ownerId: string
    contentType: string
    bytes: Buffer
    expiresAt: string | null
  }): StoredObjectMeta {
    const prefix: 'anon' | 'acct' = params.objectKey.startsWith('acct/') ? 'acct' : 'anon'
    const meta: StoredObjectMeta = {
      objectKey: params.objectKey,
      contentType: params.contentType,
      byteSize: params.bytes.byteLength,
      createdAt: new Date().toISOString(),
      expiresAt: params.expiresAt,
      ownerId: params.ownerId,
      prefix,
    }

    const paths = this.resolvePaths(params.objectKey)
    if (paths) {
      fs.mkdirSync(path.dirname(paths.binPath), { recursive: true })
      fs.writeFileSync(paths.binPath, params.bytes)
      fs.writeFileSync(paths.metaPath, JSON.stringify(meta), 'utf8')
    } else {
      this.memObjects.set(params.objectKey, { meta, bytes: Buffer.from(params.bytes) })
    }
    return meta
  }

  headObject(objectKey: string): StoredObjectMeta | null {
    const paths = this.resolvePaths(objectKey)
    if (paths) {
      if (!fs.existsSync(paths.metaPath) || !fs.existsSync(paths.binPath)) return null
      try {
        const meta = JSON.parse(fs.readFileSync(paths.metaPath, 'utf8')) as StoredObjectMeta
        if (meta.expiresAt && Date.now() > Date.parse(meta.expiresAt)) {
          this.deleteObject(objectKey)
          return null
        }
        return meta
      } catch {
        return null
      }
    }
    const found = this.memObjects.get(objectKey)
    if (!found) return null
    if (found.meta.expiresAt && Date.now() > Date.parse(found.meta.expiresAt)) {
      this.memObjects.delete(objectKey)
      return null
    }
    return found.meta
  }

  getObject(objectKey: string): { meta: StoredObjectMeta; bytes: Buffer } | null {
    const meta = this.headObject(objectKey)
    if (!meta) return null
    const paths = this.resolvePaths(objectKey)
    if (paths) {
      return { meta, bytes: fs.readFileSync(paths.binPath) }
    }
    return this.memObjects.get(objectKey) ?? null
  }

  copyToAccountPrefix(objectKey: string, accountOwnerId: string, expiresAt: string | null): StoredObjectMeta | null {
    const existing = this.getObject(objectKey)
    if (!existing) return null
    const ext = path.extname(objectKey).replace(/^\./, '') || 'png'
    const nextKey = this.allocateKey('acct', accountOwnerId, ext)
    return this.putObject({
      objectKey: nextKey,
      ownerId: accountOwnerId,
      contentType: existing.meta.contentType,
      bytes: existing.bytes,
      expiresAt,
    })
  }

  deleteObject(objectKey: string): boolean {
    const paths = this.resolvePaths(objectKey)
    if (paths) {
      let deleted = false
      if (fs.existsSync(paths.binPath)) {
        fs.unlinkSync(paths.binPath)
        deleted = true
      }
      if (fs.existsSync(paths.metaPath)) {
        fs.unlinkSync(paths.metaPath)
      }
      return deleted
    }
    return this.memObjects.delete(objectKey)
  }

  deleteByOwnerPrefix(prefix: 'anon' | 'acct', ownerId: string): number {
    const safeOwner = ownerId.replace(/[^a-zA-Z0-9_-]/g, '')
    const matchPrefix = `${prefix}/${safeOwner}/`
    let count = 0

    if (this.rootDir) {
      const ownerDir = path.join(this.rootDir, prefix, safeOwner)
      if (fs.existsSync(ownerDir)) {
        const entries = fs.readdirSync(ownerDir)
        for (const entry of entries) {
          if (!entry.endsWith('.meta.json')) continue
          const metaPath = path.join(ownerDir, entry)
          try {
            const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as StoredObjectMeta
            if (this.deleteObject(meta.objectKey)) count += 1
          } catch {
            const objectKey = `${matchPrefix}${entry.slice(0, -'.meta.json'.length)}`
            if (this.deleteObject(objectKey)) count += 1
          }
        }
      }
      return count
    }

    for (const key of Array.from(this.memObjects.keys())) {
      if (key.startsWith(matchPrefix)) {
        if (this.deleteObject(key)) count += 1
      }
    }
    return count
  }

  sweepExpired(now: Date = new Date()): number {
    const nowMs = now.getTime()
    let deleted = 0

    if (this.rootDir) {
      const walk = (dir: string) => {
        if (!fs.existsSync(dir)) return
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name)
          if (entry.isDirectory()) {
            walk(full)
          } else if (entry.name.endsWith('.meta.json')) {
            try {
              const meta = JSON.parse(fs.readFileSync(full, 'utf8')) as StoredObjectMeta
              if (meta.expiresAt && nowMs > Date.parse(meta.expiresAt)) {
                if (this.deleteObject(meta.objectKey)) deleted += 1
              }
            } catch {
              // ignore malformed meta
            }
          }
        }
      }
      walk(path.join(this.rootDir, 'anon'))
      walk(path.join(this.rootDir, 'acct'))
      return deleted
    }

    for (const [key, item] of Array.from(this.memObjects.entries())) {
      if (item.meta.expiresAt && nowMs > Date.parse(item.meta.expiresAt)) {
        this.memObjects.delete(key)
        deleted += 1
      }
    }
    return deleted
  }
}
