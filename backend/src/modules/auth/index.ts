import crypto from 'node:crypto'
import type { DataStore, IdentityRecord } from '../store/index.js'
import {
  getIstWindow,
  type QuotaResource,
  type SessionResource,
} from '../../types/contracts.js'

interface TokenPayload {
  sub: string
  iat: number
}

export class AuthService {
  private readonly store: DataStore
  private readonly secret: string

  constructor(store: DataStore, secret: string) {
    this.store = store
    this.secret = secret
  }

  private signToken(identityId: string): string {
    const payload: TokenPayload = { sub: identityId, iat: Date.now() }
    const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
    const sig = crypto.createHmac('sha256', this.secret).update(body).digest('base64url')
    return `ef_${body}.${sig}`
  }

  verifyToken(bearer: string | undefined): IdentityRecord | null {
    if (!bearer) return null
    const raw = bearer.startsWith('Bearer ') ? bearer.slice(7).trim() : bearer.trim()
    if (!raw.startsWith('ef_')) return null
    const rest = raw.slice(3)
    const parts = rest.split('.')
    if (parts.length !== 2) return null
    const [body, sig] = parts
    const expected = crypto.createHmac('sha256', this.secret).update(body).digest('base64url')
    const sigBuf = Buffer.from(sig)
    const expBuf = Buffer.from(expected)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null
    }
    try {
      const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload
      const identity = this.store.getIdentity(payload.sub)
      if (!identity) return null
      return identity
    } catch {
      return null
    }
  }

  private hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex')
    const derived = crypto.scryptSync(password, salt, 64).toString('hex')
    return `${salt}:${derived}`
  }

  private verifyPassword(password: string, stored: string): boolean {
    const [salt, key] = stored.split(':')
    if (!salt || !key) return false
    const derived = crypto.scryptSync(password, salt, 64)
    const keyBuf = Buffer.from(key, 'hex')
    if (derived.length !== keyBuf.length) return false
    return crypto.timingSafeEqual(derived, keyBuf)
  }

  mintAnonymous(): { token: string; identity: IdentityRecord; session: SessionResource; quota: QuotaResource } {
    const now = new Date().toISOString()
    const identity: IdentityRecord = {
      id: `anon_${crypto.randomBytes(10).toString('hex')}`,
      kind: 'anonymous',
      createdAt: now,
      lastSeenAt: now,
    }
    this.store.saveIdentity(identity)
    const token = this.signToken(identity.id)
    return {
      token,
      identity,
      session: this.toSessionResource(identity),
      quota: this.buildQuota(identity),
    }
  }

  /**
   * Unified account sign-up / sign-in / anonymous-upgrade endpoint (D6 §10.2).
   * Preserves anonymous usage seamlessly when upgrading (D4 §11.2).
   */
  authenticateAccount(params: {
    email: string
    password: string
    mode?: 'signup' | 'signin' | 'auto'
    presentingIdentity?: IdentityRecord | null
  }):
    | {
        ok: true
        status: 200 | 201
        token: string
        identity: IdentityRecord
        session: SessionResource
        quota: QuotaResource
        upgraded: boolean
      }
    | { ok: false; code: 'AUTH_INVALID' | 'CONFLICT' } {
    const email = params.email.trim().toLowerCase()
    const existing = this.store.getAccountByEmail(email)
    const now = new Date().toISOString()
    const { dayKey } = getIstWindow()

    if (existing) {
      if (params.mode === 'signup') {
        return { ok: false, code: 'CONFLICT' }
      }
      if (!this.verifyPassword(params.password, existing.passwordHash)) {
        return { ok: false, code: 'AUTH_INVALID' }
      }

      // Link presenting anonymous identity if provided
      let identity: IdentityRecord
      let upgraded = false
      if (params.presentingIdentity && params.presentingIdentity.kind === 'anonymous') {
        identity = {
          ...params.presentingIdentity,
          kind: 'account',
          accountId: existing.id,
          lastSeenAt: now,
        }
        this.store.saveIdentity(identity)
        upgraded = true
      } else {
        identity = {
          id: `accid_${crypto.randomBytes(10).toString('hex')}`,
          kind: 'account',
          accountId: existing.id,
          createdAt: now,
          lastSeenAt: now,
        }
        this.store.saveIdentity(identity)
      }

      return {
        ok: true,
        status: 200,
        token: this.signToken(identity.id),
        identity,
        session: this.toSessionResource(identity),
        quota: this.buildQuota(identity),
        upgraded,
      }
    }

    if (params.mode === 'signin') {
      return { ok: false, code: 'AUTH_INVALID' }
    }

    // Create new account
    const accountId = `acct_${crypto.randomBytes(10).toString('hex')}`
    this.store.saveAccount({
      id: accountId,
      email,
      passwordHash: this.hashPassword(params.password),
      createdAt: now,
    })

    let identity: IdentityRecord
    let upgraded = false
    if (params.presentingIdentity && params.presentingIdentity.kind === 'anonymous') {
      // Upgrade in-place: preserves token ownership, objects, and carries today's usage count
      identity = {
        ...params.presentingIdentity,
        kind: 'account',
        accountId,
        lastSeenAt: now,
      }
      this.store.saveIdentity(identity)
      // Usage counter stays attached to identity.id, now evaluated against the higher account cap!
      this.store.transferQuotaUsage(params.presentingIdentity.id, identity.id, dayKey)
      upgraded = true
    } else {
      identity = {
        id: `accid_${crypto.randomBytes(10).toString('hex')}`,
        kind: 'account',
        accountId,
        createdAt: now,
        lastSeenAt: now,
      }
      this.store.saveIdentity(identity)
    }

    return {
      ok: true,
      status: 201,
      token: this.signToken(identity.id),
      identity,
      session: this.toSessionResource(identity),
      quota: this.buildQuota(identity),
      upgraded,
    }
  }

  toSessionResource(identity: IdentityRecord): SessionResource {
    const account = identity.accountId ? this.store.getAccountById(identity.accountId) : undefined
    return {
      identityKind: identity.kind,
      ...(account ? { accountEmail: account.email } : {}),
      createdAt: identity.createdAt,
    }
  }

  buildQuota(identity: IdentityRecord, now: Date = new Date()): QuotaResource {
    const caps = this.store.getCapConfig()
    const { dayKey, resetsAt, resetsAtLocal } = getIstWindow(now)
    const capPerDay = identity.kind === 'account' ? caps.accountPerDay : caps.anonymousPerDay
    const consumedToday = this.store.getConsumedToday(identity.id, dayKey)
    const remainingToday = Math.max(0, capPerDay - consumedToday)

    return {
      capPerDay,
      consumedToday,
      remainingToday,
      resetsAt,
      resetsAtLocal,
      identityKind: identity.kind,
      ...(identity.kind === 'anonymous' ? { upgradeCapPerDay: caps.accountPerDay } : {}),
    }
  }
}
