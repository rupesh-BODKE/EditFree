import crypto from 'node:crypto'
import type { DataStore, IdentityRecord } from '../store/index.js'
import type { ObjectStorage } from '../storage/index.js'
import type { JobOrchestrator } from '../jobs/orchestrator.js'

export class LifecycleManager {
  private readonly store: DataStore
  private readonly storage: ObjectStorage
  private readonly jobs: JobOrchestrator

  constructor(store: DataStore, storage: ObjectStorage, jobs: JobOrchestrator) {
    this.store = store
    this.storage = storage
    this.jobs = jobs
  }

  /**
   * D4 §13 sweep: purges expired anon/ objects and expired 7-day projects,
   * recording an immutable lifecycle audit line.
   */
  runSweep(now: Date = new Date()): { expiredObjects: number; expiredProjects: number } {
    const expiredObjects = this.storage.sweepExpired(now)
    let expiredProjects = 0
    const nowMs = now.getTime()

    for (const proj of this.store.listAllProjects()) {
      if (nowMs > Date.parse(proj.expiresAt)) {
        for (const obj of proj.objects) {
          this.storage.deleteObject(obj.objectKey)
        }
        this.store.deleteProject(proj.projectId)
        expiredProjects += 1
      }
    }

    if (expiredObjects > 0 || expiredProjects > 0) {
      this.store.recordAudit({
        id: `aud_${crypto.randomBytes(8).toString('hex')}`,
        action: 'TTL_SWEEP',
        scope: 'system',
        deletedCount: expiredObjects + expiredProjects,
        timestamp: now.toISOString(),
      })
    }

    return { expiredObjects, expiredProjects }
  }

  async deleteProject(projectId: string, accountId: string): Promise<boolean> {
    const proj = this.store.getProject(projectId)
    if (!proj || proj.accountId !== accountId) return false

    let deletedObjects = 0
    for (const obj of proj.objects) {
      if (this.storage.deleteObject(obj.objectKey)) {
        deletedObjects += 1
      }
    }
    await this.storage.flushPendingWrites?.()
    this.store.deleteProject(projectId)
    this.store.recordAudit({
      id: `aud_${crypto.randomBytes(8).toString('hex')}`,
      action: 'USER_DELETE_PROJECT',
      scope: `project:${projectId}`,
      deletedCount: deletedObjects + 1,
      timestamp: new Date().toISOString(),
    })
    return true
  }

  async deleteSessionContent(identity: IdentityRecord): Promise<number> {
    this.jobs.cancelAllForIdentity(identity.id)
    const anonDeleted = this.storage.deleteByOwnerPrefix('anon', identity.id)
    const acctSessionDeleted =
      identity.kind === 'anonymous' ? 0 : this.storage.deleteByOwnerPrefix('acct', identity.id)
    await this.storage.flushPendingWrites?.()

    this.store.recordAudit({
      id: `aud_${crypto.randomBytes(8).toString('hex')}`,
      action: 'USER_DELETE_SESSION',
      scope: `identity:${identity.id}`,
      deletedCount: anonDeleted + acctSessionDeleted,
      timestamp: new Date().toISOString(),
    })
    return anonDeleted + acctSessionDeleted
  }

  async deleteAccountCascade(identity: IdentityRecord): Promise<{ deletedCount: number }> {
    if (!identity.accountId) return { deletedCount: 0 }
    const accountIdentities = this.store
      .listAllIdentities()
      .filter((record) => record.accountId === identity.accountId)
    for (const accountIdentity of accountIdentities) {
      this.jobs.cancelAllForIdentity(accountIdentity.id)
    }

    const accountProjects = this.store.listProjectsByAccount(identity.accountId)
    let deletedObjects = 0
    for (const accountIdentity of accountIdentities) {
      deletedObjects += this.storage.deleteByOwnerPrefix('anon', accountIdentity.id)
      deletedObjects += this.storage.deleteByOwnerPrefix('acct', accountIdentity.id)
    }
    deletedObjects += this.storage.deleteByOwnerPrefix('acct', identity.accountId)
    await this.storage.flushPendingWrites?.()

    const removedProjects = this.store.deleteProjectsByAccount(identity.accountId)
    this.store.deleteAccount(identity.accountId)

    const total = deletedObjects + Math.max(accountProjects.length, removedProjects.length) + 1
    this.store.recordAudit({
      id: `aud_${crypto.randomBytes(8).toString('hex')}`,
      action: 'USER_DELETE_ACCOUNT',
      scope: `account:${identity.accountId}`,
      deletedCount: total,
      timestamp: new Date().toISOString(),
    })
    return { deletedCount: total }
  }
}
