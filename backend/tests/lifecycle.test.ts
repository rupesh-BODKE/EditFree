import { describe, expect, it } from 'vitest'
import { createDependencies } from '../src/modules/gateway/app.js'
import type { IdentityRecord } from '../src/modules/store/index.js'

describe('account deletion', () => {
  it('deletes content owned by every identity attached to the account', async () => {
    const deps = createDependencies({}, true)
    const accountId = 'acct_account'
    const currentIdentity: IdentityRecord = {
      id: 'accid_current',
      kind: 'account',
      accountId,
      createdAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    }
    const previousIdentity: IdentityRecord = {
      id: 'accid_previous',
      kind: 'account',
      accountId,
      createdAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    }

    deps.store.saveAccount({
      id: accountId,
      email: 'user@example.com',
      passwordHash: 'unused',
      createdAt: new Date().toISOString(),
    })
    deps.store.saveIdentity(currentIdentity)
    deps.store.saveIdentity(previousIdentity)

    const keys = [
      deps.storage.allocateKey('acct', currentIdentity.id, 'png'),
      deps.storage.allocateKey('acct', previousIdentity.id, 'png'),
      deps.storage.allocateKey('anon', previousIdentity.id, 'png'),
      deps.storage.allocateKey('acct', accountId, 'png'),
    ]
    for (const [index, objectKey] of keys.entries()) {
      deps.storage.putObject({
        objectKey,
        ownerId: index === 3 ? accountId : index === 2 ? previousIdentity.id : index === 1 ? previousIdentity.id : currentIdentity.id,
        contentType: 'image/png',
        bytes: Buffer.from([index]),
        expiresAt: null,
      })
    }

    await deps.lifecycle.deleteAccountCascade(currentIdentity)

    expect(keys.every((key) => deps.storage.headObject(key) === null)).toBe(true)
    expect(deps.store.getAccountById(accountId)).toBeUndefined()
    expect(deps.store.getIdentity(currentIdentity.id)).toBeUndefined()
    expect(deps.store.getIdentity(previousIdentity.id)).toBeUndefined()
  })
})
