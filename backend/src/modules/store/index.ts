import fs from 'node:fs'
import path from 'node:path'
import type {
  AiOperation,
  IdentityKind,
  JobErrorResource,
  JobState,
  ProgressHint,
} from '../../types/contracts.js'

export interface IdentityRecord {
  id: string
  kind: IdentityKind
  accountId?: string
  referralCode?: string
  referredByIdentityId?: string
  referralRewardClaimed?: boolean
  createdAt: string
  lastSeenAt: string
}

export interface ReferralConversionRecord {
  id: string
  referrerIdentityId: string
  inviteeIdentityId: string
  bonusGranted: number
  timestamp: string
}

export interface AccountRecord {
  id: string
  email: string
  passwordHash: string
  createdAt: string
}

export interface UsageCounterRecord {
  identityId: string
  dayKey: string
  consumed: number
  bonusEdits?: number
  updatedAt: string
}

export interface CapConfigRecord {
  anonymousPerDay: number
  accountPerDay: number
  updatedAt: string
}

export interface JobRecord {
  jobId: string
  identityId: string
  operation: AiOperation
  inputKey: string
  params: Record<string, unknown>
  idempotencyKey: string
  requestHash: string
  state: JobState
  progressHint?: ProgressHint
  createdAt: string
  terminalAt: string | null
  resultKey?: string
  providerTag?: string
  segmentTimings?: Record<string, number>
  error?: JobErrorResource
  refunded: boolean
}

export interface ProjectObjectRef {
  role: string
  objectKey: string
}

export interface ProjectRecord {
  projectId: string
  accountId: string
  name: string
  composition: Record<string, unknown>
  objects: ProjectObjectRef[]
  createdAt: string
  lastTouchedAt: string
  expiresAt: string
}

export interface LifecycleAuditRecord {
  id: string
  action: 'TTL_SWEEP' | 'USER_DELETE_PROJECT' | 'USER_DELETE_SESSION' | 'USER_DELETE_ACCOUNT'
  scope: string
  deletedCount: number
  timestamp: string
}

export interface CostLedgerRecord {
  id: string
  jobId: string
  operation: AiOperation
  provider: string
  estimatedCostUsd: number
  durationMs: number
  outcome: 'SUCCEEDED' | 'FAILED'
  timestamp: string
}

export interface TelemetryEventRecord {
  id: string
  name: string
  properties: Record<string, string | number | boolean>
  timestamp: string
}

export interface StoreSnapshot {
  identities: Record<string, IdentityRecord>
  accounts: Record<string, AccountRecord>
  usageCounters: Record<string, UsageCounterRecord>
  capConfig: CapConfigRecord
  jobs: Record<string, JobRecord>
  projects: Record<string, ProjectRecord>
  lifecycleAudit: LifecycleAuditRecord[]
  costLedger: CostLedgerRecord[]
  telemetryEvents: TelemetryEventRecord[]
  referrals: ReferralConversionRecord[]
}

export interface DataStore {
  getIdentity(id: string): IdentityRecord | undefined
  findIdentityByReferralCode(code: string): IdentityRecord | undefined
  listAllIdentities(): IdentityRecord[]
  saveIdentity(identity: IdentityRecord): void
  deleteIdentity(id: string): void

  getAccountById(id: string): AccountRecord | undefined
  getAccountByEmail(email: string): AccountRecord | undefined
  saveAccount(account: AccountRecord): void
  deleteAccount(accountId: string): void

  getCapConfig(): CapConfigRecord
  updateCapConfig(update: Partial<Pick<CapConfigRecord, 'anonymousPerDay' | 'accountPerDay'>>): CapConfigRecord

  getConsumedToday(identityId: string, dayKey: string): number
  getBonusQuotaToday(identityId: string, dayKey: string): number
  grantBonusQuota(identityId: string, dayKey: string, amount: number, maxDailyBonus: number): number
  tryConsumeQuota(identityId: string, dayKey: string, cap: number): { allowed: boolean; consumed: number }
  refundQuota(identityId: string, dayKey: string): number
  transferQuotaUsage(fromIdentityId: string, toIdentityId: string, dayKey: string): void
  deleteCountersForIdentity(identityId: string): void

  getJob(jobId: string): JobRecord | undefined
  findJobByIdempotencyKey(identityId: string, idempotencyKey: string, windowMs: number): JobRecord | undefined
  listJobsByIdentity(identityId: string): JobRecord[]
  listAllJobs(): JobRecord[]
  saveJob(job: JobRecord): void

  getProject(projectId: string): ProjectRecord | undefined
  listProjectsByAccount(accountId: string): ProjectRecord[]
  listAllProjects(): ProjectRecord[]
  saveProject(project: ProjectRecord): void
  deleteProject(projectId: string): boolean
  deleteProjectsByAccount(accountId: string): ProjectRecord[]

  recordReferralConversion(entry: ReferralConversionRecord): void
  countReferralsByReferrer(referrerIdentityId: string): number
  listAllReferrals(): ReferralConversionRecord[]

  recordAudit(entry: LifecycleAuditRecord): void
  listAudit(limit?: number): LifecycleAuditRecord[]
  recordCost(entry: CostLedgerRecord): void
  listCosts(limit?: number): CostLedgerRecord[]
  recordTelemetry(entry: TelemetryEventRecord): void
  listTelemetry(limit?: number): TelemetryEventRecord[]
}

/**
 * Local durable JSON store behind the DataStore seam (ADR-0004 exit-ready).
 * Pass filePath = null for an isolated in-memory store in tests.
 */
export class LocalDataStore implements DataStore {
  private state: StoreSnapshot
  private readonly filePath: string | null

  constructor(
    filePath: string | null,
    initialCaps: { anonymousPerDay: number; accountPerDay: number },
  ) {
    this.filePath = filePath
    this.state = {
      identities: {},
      accounts: {},
      usageCounters: {},
      capConfig: {
        anonymousPerDay: initialCaps.anonymousPerDay,
        accountPerDay: initialCaps.accountPerDay,
        updatedAt: new Date().toISOString(),
      },
      jobs: {},
      projects: {},
      lifecycleAudit: [],
      costLedger: [],
      telemetryEvents: [],
      referrals: [],
    }
    this.loadFromDisk()
  }

  private loadFromDisk(): void {
    if (!this.filePath) return
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8')
        const parsed = JSON.parse(raw) as Partial<StoreSnapshot>
        this.state = {
          ...this.state,
          ...parsed,
          capConfig: parsed.capConfig || this.state.capConfig,
          referrals: Array.isArray(parsed.referrals) ? parsed.referrals : [],
        }
      }
    } catch {
      // Keep clean initial state if corrupted
    }
  }

  private persist(): void {
    if (!this.filePath) return
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true })
    const tmp = `${this.filePath}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf8')
    fs.renameSync(tmp, this.filePath)
  }

  getIdentity(id: string): IdentityRecord | undefined {
    return this.state.identities[id]
  }

  findIdentityByReferralCode(code: string): IdentityRecord | undefined {
    const normalized = code.trim().toUpperCase()
    if (!normalized) return undefined
    return Object.values(this.state.identities).find(
      (ident) => ident.referralCode?.toUpperCase() === normalized,
    )
  }

  listAllIdentities(): IdentityRecord[] {
    return Object.values(this.state.identities)
  }

  saveIdentity(identity: IdentityRecord): void {
    this.state.identities[identity.id] = identity
    this.persist()
  }

  deleteIdentity(id: string): void {
    delete this.state.identities[id]
    this.persist()
  }

  getAccountById(id: string): AccountRecord | undefined {
    return this.state.accounts[id]
  }

  getAccountByEmail(email: string): AccountRecord | undefined {
    const normalized = email.trim().toLowerCase()
    return Object.values(this.state.accounts).find((a) => a.email === normalized)
  }

  saveAccount(account: AccountRecord): void {
    this.state.accounts[account.id] = {
      ...account,
      email: account.email.trim().toLowerCase(),
    }
    this.persist()
  }

  deleteAccount(accountId: string): void {
    delete this.state.accounts[accountId]
    for (const [id, ident] of Object.entries(this.state.identities)) {
      if (ident.accountId === accountId) {
        delete this.state.identities[id]
        this.deleteCountersForIdentity(id)
      }
    }
    this.persist()
  }

  getCapConfig(): CapConfigRecord {
    return { ...this.state.capConfig }
  }

  updateCapConfig(update: Partial<Pick<CapConfigRecord, 'anonymousPerDay' | 'accountPerDay'>>): CapConfigRecord {
    this.state.capConfig = {
      ...this.state.capConfig,
      ...update,
      updatedAt: new Date().toISOString(),
    }
    this.persist()
    return this.getCapConfig()
  }

  private counterKey(identityId: string, dayKey: string): string {
    return `${identityId}:${dayKey}`
  }

  getConsumedToday(identityId: string, dayKey: string): number {
    return this.state.usageCounters[this.counterKey(identityId, dayKey)]?.consumed ?? 0
  }

  getBonusQuotaToday(identityId: string, dayKey: string): number {
    return this.state.usageCounters[this.counterKey(identityId, dayKey)]?.bonusEdits ?? 0
  }

  grantBonusQuota(identityId: string, dayKey: string, amount: number, maxDailyBonus: number): number {
    if (amount <= 0) return 0
    const key = this.counterKey(identityId, dayKey)
    const existing = this.state.usageCounters[key]
    const currentBonus = existing?.bonusEdits ?? 0
    const nextBonus = Math.min(maxDailyBonus, currentBonus + amount)
    const granted = Math.max(0, nextBonus - currentBonus)
    if (granted === 0) return 0
    this.state.usageCounters[key] = {
      identityId,
      dayKey,
      consumed: existing?.consumed ?? 0,
      bonusEdits: nextBonus,
      updatedAt: new Date().toISOString(),
    }
    this.persist()
    return granted
  }

  tryConsumeQuota(identityId: string, dayKey: string, cap: number): { allowed: boolean; consumed: number } {
    const key = this.counterKey(identityId, dayKey)
    const existing = this.state.usageCounters[key]
    const current = existing?.consumed ?? 0
    if (current >= cap) {
      return { allowed: false, consumed: current }
    }
    const next = current + 1
    this.state.usageCounters[key] = {
      identityId,
      dayKey,
      consumed: next,
      ...(existing?.bonusEdits ? { bonusEdits: existing.bonusEdits } : {}),
      updatedAt: new Date().toISOString(),
    }
    this.persist()
    return { allowed: true, consumed: next }
  }

  refundQuota(identityId: string, dayKey: string): number {
    const key = this.counterKey(identityId, dayKey)
    const existing = this.state.usageCounters[key]
    const current = existing?.consumed ?? 0
    const next = Math.max(0, current - 1)
    this.state.usageCounters[key] = {
      identityId,
      dayKey,
      consumed: next,
      ...(existing?.bonusEdits ? { bonusEdits: existing.bonusEdits } : {}),
      updatedAt: new Date().toISOString(),
    }
    this.persist()
    return next
  }

  transferQuotaUsage(fromIdentityId: string, toIdentityId: string, dayKey: string): void {
    if (fromIdentityId === toIdentityId) return
    const fromKey = this.counterKey(fromIdentityId, dayKey)
    const toKey = this.counterKey(toIdentityId, dayKey)
    const fromCounter = this.state.usageCounters[fromKey]
    const toCounter = this.state.usageCounters[toKey]
    const fromCount = fromCounter?.consumed ?? 0
    const toCount = toCounter?.consumed ?? 0
    const totalBonus = (fromCounter?.bonusEdits ?? 0) + (toCounter?.bonusEdits ?? 0)
    this.state.usageCounters[toKey] = {
      identityId: toIdentityId,
      dayKey,
      consumed: toCount + fromCount,
      ...(totalBonus > 0 ? { bonusEdits: totalBonus } : {}),
      updatedAt: new Date().toISOString(),
    }
    delete this.state.usageCounters[fromKey]
    this.persist()
  }

  deleteCountersForIdentity(identityId: string): void {
    for (const key of Object.keys(this.state.usageCounters)) {
      if (key.startsWith(`${identityId}:`)) {
        delete this.state.usageCounters[key]
      }
    }
    this.persist()
  }

  getJob(jobId: string): JobRecord | undefined {
    return this.state.jobs[jobId]
  }

  findJobByIdempotencyKey(identityId: string, idempotencyKey: string, windowMs: number): JobRecord | undefined {
    const now = Date.now()
    return Object.values(this.state.jobs).find((job) => {
      if (job.identityId !== identityId || job.idempotencyKey !== idempotencyKey) return false
      return now - Date.parse(job.createdAt) <= windowMs
    })
  }

  listJobsByIdentity(identityId: string): JobRecord[] {
    return Object.values(this.state.jobs)
      .filter((j) => j.identityId === identityId)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  }

  listAllJobs(): JobRecord[] {
    return Object.values(this.state.jobs)
  }

  saveJob(job: JobRecord): void {
    this.state.jobs[job.jobId] = job
    this.persist()
  }

  getProject(projectId: string): ProjectRecord | undefined {
    return this.state.projects[projectId]
  }

  listProjectsByAccount(accountId: string): ProjectRecord[] {
    return Object.values(this.state.projects)
      .filter((p) => p.accountId === accountId)
      .sort((a, b) => Date.parse(b.lastTouchedAt) - Date.parse(a.lastTouchedAt))
  }

  listAllProjects(): ProjectRecord[] {
    return Object.values(this.state.projects)
  }

  saveProject(project: ProjectRecord): void {
    this.state.projects[project.projectId] = project
    this.persist()
  }

  deleteProject(projectId: string): boolean {
    if (!this.state.projects[projectId]) return false
    delete this.state.projects[projectId]
    this.persist()
    return true
  }

  deleteProjectsByAccount(accountId: string): ProjectRecord[] {
    const removed: ProjectRecord[] = []
    for (const [id, proj] of Object.entries(this.state.projects)) {
      if (proj.accountId === accountId) {
        removed.push(proj)
        delete this.state.projects[id]
      }
    }
    if (removed.length > 0) this.persist()
    return removed
  }

  recordReferralConversion(entry: ReferralConversionRecord): void {
    this.state.referrals.push(entry)
    if (this.state.referrals.length > 2000) {
      this.state.referrals = this.state.referrals.slice(-2000)
    }
    this.persist()
  }

  countReferralsByReferrer(referrerIdentityId: string): number {
    return this.state.referrals.filter((r) => r.referrerIdentityId === referrerIdentityId).length
  }

  listAllReferrals(): ReferralConversionRecord[] {
    return this.state.referrals.slice()
  }

  recordAudit(entry: LifecycleAuditRecord): void {
    this.state.lifecycleAudit.push(entry)
    if (this.state.lifecycleAudit.length > 500) {
      this.state.lifecycleAudit = this.state.lifecycleAudit.slice(-500)
    }
    this.persist()
  }

  listAudit(limit = 50): LifecycleAuditRecord[] {
    return this.state.lifecycleAudit.slice(-limit).reverse()
  }

  recordCost(entry: CostLedgerRecord): void {
    this.state.costLedger.push(entry)
    if (this.state.costLedger.length > 1000) {
      this.state.costLedger = this.state.costLedger.slice(-1000)
    }
    this.persist()
  }

  listCosts(limit = 100): CostLedgerRecord[] {
    return this.state.costLedger.slice(-limit).reverse()
  }

  recordTelemetry(entry: TelemetryEventRecord): void {
    this.state.telemetryEvents.push(entry)
    if (this.state.telemetryEvents.length > 1000) {
      this.state.telemetryEvents = this.state.telemetryEvents.slice(-1000)
    }
    this.persist()
  }

  listTelemetry(limit = 100): TelemetryEventRecord[] {
    return this.state.telemetryEvents.slice(-limit).reverse()
  }
}
