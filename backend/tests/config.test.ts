import { describe, expect, it } from 'vitest'
import { loadConfig } from '../src/config.js'

describe('production configuration', () => {
  it('requires unique, sufficiently long application and ops secrets', () => {
    expect(() =>
      loadConfig({
        nodeEnv: 'production',
        appSecret: 'editfree-dev-secret-change-in-prod',
        opsAdminKey: null,
      }),
    ).toThrow(/Production requires a unique APP_SECRET/)

    expect(() =>
      loadConfig({
        nodeEnv: 'production',
        appSecret: 'a'.repeat(64),
        opsAdminKey: 'short',
      }),
    ).toThrow(/Production requires a unique OPS_ADMIN_KEY/)
  })

  it('accepts configured production secrets', () => {
    expect(() =>
      loadConfig({
        nodeEnv: 'production',
        appSecret: 'a'.repeat(64),
        opsAdminKey: 'b'.repeat(48),
      }),
    ).not.toThrow()
  })
})
