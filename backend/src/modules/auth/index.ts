import crypto from 'node:crypto'
import type { RuntimeConfig } from '../../config.js'
import type { DataStore, IdentityRecord } from '../store/index.js'
import {
  getIstWindow,
  type QuotaResource,
  type ReferralStatsResource,
  type SessionResource,
} from '../../types/contracts.js'

interface TokenPayload {
  sub: string
  iat: number
}

export interface ReferralRewardConfig {
  referrerReward: number
  inviteeReward: number
  maxDailyBonus: number
}

export class AuthService {
  private readonly store: DataStore
  private readonly secret: string
  private readonly referralCfg: ReferralRewardConfig

  constructor(
    store: DataStore,
    secret: string,
    referralCfg: ReferralRewardConfig = {
      referrerReward: 3,
      inviteeReward: 2,
      maxDailyBonus: 6,
    },
  ) {
    this.store = store
    this.secret = secret
    this.referralCfg = referralCfg
  }

  static fromConfig(store: DataStore, config: RuntimeConfig): AuthService {
    return new AuthService(store, config.appSecret, {
      referrerReward: config.referralBonusReferrer,
      inviteeReward: config.referralBonusInvitee,
      maxDailyBonus: config.referralBonusMaxPerDay,
    })
  }

  private generateReferralCode(): string {
    return `EF${crypto.randomBytes(3).toString('hex').toUpperCase()}`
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
      // Backfill referralCode for legacy persisted identities
      if (!identity.referralCode) {
        identity.referralCode = this.generateReferralCode()
        this.store.saveIdentity(identity)
      }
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

  mintAnonymous(referredByCode?: string): {
    token: string
    identity: IdentityRecord
    session: SessionResource
    quota: QuotaResource
  } {
    const now = new Date().toISOString()
    const referrer =
      typeof referredByCode === 'string' && referredByCode.trim().length > 0
        ? this.store.findIdentityByReferralCode(referredByCode)
        : undefined

    const identity: IdentityRecord = {
      id: `anon_${crypto.randomBytes(10).toString('hex')}`,
      kind: 'anonymous',
      referralCode: this.generateReferralCode(),
      ...(referrer ? { referredByIdentityId: referrer.id, referralRewardClaimed: false } : {}),
      createdAt: now,
      lastSeenAt: now,
    }
    this.store.saveIdentity(identity)

    // Grant welcome bonus edits to referred visitor on Day 1
    if (referrer && this.referralCfg.inviteeReward > 0) {
      const { dayKey } = getIstWindow()
      this.store.grantBonusQuota(
        identity.id,
        dayKey,
        this.referralCfg.inviteeReward,
        this.referralCfg.maxDailyBonus,
      )
    }

    const token = this.signToken(identity.id)
    return {
      token,
      identity,
      session: this.toSessionResource(identity),
      quota: this.buildQuota(identity),
    }
  }

  /**
   * Unlocks the referrer's bonus reward once per unique referred visitor
   * upon their first qualifying AI edit or free account creation.
   */
  rewardReferrerIfEligible(identity: IdentityRecord): boolean {
    if (!identity.referredByIdentityId || identity.referralRewardClaimed) {
      return false
    }
    if (identity.referredByIdentityId === identity.id) {
      return false
    }
    const referrer = this.store.getIdentity(identity.referredByIdentityId)
    if (!referrer) {
      return false
    }

    const { dayKey } = getIstWindow()
    const granted = this.store.grantBonusQuota(
      referrer.id,
      dayKey,
      this.referralCfg.referrerReward,
      this.referralCfg.maxDailyBonus,
    )

    identity.referralRewardClaimed = true
    this.store.saveIdentity(identity)
    this.store.recordReferralConversion({
      id: `ref_${crypto.randomBytes(8).toString('hex')}`,
      referrerIdentityId: referrer.id,
      inviteeIdentityId: identity.id,
      bonusGranted: granted,
      timestamp: new Date().toISOString(),
    })
    return true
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
    referredByCode?: string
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

      let identity: IdentityRecord
      let upgraded = false
      if (params.presentingIdentity && params.presentingIdentity.kind === 'anonymous') {
        identity = {
          ...params.presentingIdentity,
          kind: 'account',
          accountId: existing.id,
          referralCode: params.presentingIdentity.referralCode || this.generateReferralCode(),
          lastSeenAt: now,
        }
        this.store.saveIdentity(identity)
        upgraded = true
      } else {
        identity = {
          id: `accid_${crypto.randomBytes(10).toString('hex')}`,
          kind: 'account',
          accountId: existing.id,
          referralCode: this.generateReferralCode(),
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

    const explicitReferrer =
      typeof params.referredByCode === 'string' && params.referredByCode.trim().length > 0
        ? this.store.findIdentityByReferralCode(params.referredByCode)
        : undefined

    let identity: IdentityRecord
    let upgraded = false
    if (params.presentingIdentity && params.presentingIdentity.kind === 'anonymous') {
      identity = {
        ...params.presentingIdentity,
        kind: 'account',
        accountId,
        referralCode: params.presentingIdentity.referralCode || this.generateReferralCode(),
        lastSeenAt: now,
      }
      if (!identity.referredByIdentityId && explicitReferrer && explicitReferrer.id !== identity.id) {
        identity.referredByIdentityId = explicitReferrer.id
        identity.referralRewardClaimed = false
      }
      this.store.saveIdentity(identity)
      this.store.transferQuotaUsage(params.presentingIdentity.id, identity.id, dayKey)
      upgraded = true
    } else {
      identity = {
        id: `accid_${crypto.randomBytes(10).toString('hex')}`,
        kind: 'account',
        accountId,
        referralCode: this.generateReferralCode(),
        ...(explicitReferrer
          ? { referredByIdentityId: explicitReferrer.id, referralRewardClaimed: false }
          : {}),
        createdAt: now,
        lastSeenAt: now,
      }
      this.store.saveIdentity(identity)
      if (explicitReferrer && this.referralCfg.inviteeReward > 0) {
        this.store.grantBonusQuota(
          identity.id,
          dayKey,
          this.referralCfg.inviteeReward,
          this.referralCfg.maxDailyBonus,
        )
      }
    }

    // Account signup qualifies immediately to unlock referrer reward
    this.rewardReferrerIfEligible(identity)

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
      ...(identity.referralCode ? { referralCode: identity.referralCode } : {}),
      createdAt: identity.createdAt,
    }
  }

  getReferralStats(identity: IdentityRecord): ReferralStatsResource {
    const { dayKey } = getIstWindow()
    const code = identity.referralCode || this.generateReferralCode()
    return {
      referralCode: code,
      sharePath: `/?ref=${code}`,
      convertedCount: this.store.countReferralsByReferrer(identity.id),
      bonusEditsToday: this.store.getBonusQuotaToday(identity.id, dayKey),
      maxDailyBonus: this.referralCfg.maxDailyBonus,
      referrerReward: this.referralCfg.referrerReward,
      inviteeReward: this.referralCfg.inviteeReward,
    }
  }

  buildQuota(identity: IdentityRecord, now: Date = new Date()): QuotaResource {
    const caps = this.store.getCapConfig()
    const { dayKey, resetsAt, resetsAtLocal } = getIstWindow(now)
    const baseCap = identity.kind === 'account' ? caps.accountPerDay : caps.anonymousPerDay
    const bonusEditsToday = this.store.getBonusQuotaToday(identity.id, dayKey)
    const capPerDay = baseCap + bonusEditsToday
    const consumedToday = this.store.getConsumedToday(identity.id, dayKey)
    const remainingToday = Math.max(0, capPerDay - consumedToday)

    return {
      capPerDay,
      consumedToday,
      remainingToday,
      ...(bonusEditsToday > 0 ? { bonusEditsToday } : {}),
      resetsAt,
      resetsAtLocal,
      identityKind: identity.kind,
      ...(identity.kind === 'anonymous' ? { upgradeCapPerDay: caps.accountPerDay } : {}),
    }
  }
}
