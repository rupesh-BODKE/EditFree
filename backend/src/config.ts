import path from 'node:path'

export interface RuntimeConfig {
  port: number
  host: string
  nodeEnv: string
  appSecret: string
  opsAdminKey: string | null
  dataDir: string
  capAnonymousPerDay: number
  capAccountPerDay: number
  referralBonusReferrer: number
  referralBonusInvitee: number
  referralBonusMaxPerDay: number
  pollMinIntervalMs: number
  anonTtlHours: number
  projectTtlDays: number
  projectMaxCount: number
  uploadMaxBytes: number
  hfApiToken: string | null
  hfCutoutModel: string
  removeBgApiKey: string | null
  replicateApiToken: string | null
  s3Endpoint: string | null
  s3Bucket: string | null
  s3Region: string
  s3AccessKeyId: string | null
  s3SecretAccessKey: string | null
}

function intEnv(key: string, fallback: number): number {
  const raw = process.env[key]
  if (!raw) return fallback
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function loadConfig(overrides: Partial<RuntimeConfig> = {}): RuntimeConfig {
  const config: RuntimeConfig = {
    port: intEnv('PORT', 3000),
    host: process.env.HOST || '0.0.0.0',
    nodeEnv: process.env.NODE_ENV || 'development',
    appSecret: process.env.APP_SECRET || 'editfree-dev-secret-change-in-prod',
    opsAdminKey: process.env.OPS_ADMIN_KEY || null,
    dataDir: process.env.DATA_DIR || path.resolve(process.cwd(), '.data'),
    capAnonymousPerDay: intEnv('CAP_ANONYMOUS_PER_DAY', 5),
    capAccountPerDay: intEnv('CAP_ACCOUNT_PER_DAY', 20),
    referralBonusReferrer: intEnv('REFERRAL_BONUS_REFERRER', 3),
    referralBonusInvitee: intEnv('REFERRAL_BONUS_INVITEE', 2),
    referralBonusMaxPerDay: intEnv('REFERRAL_BONUS_MAX_PER_DAY', 6),
    pollMinIntervalMs: intEnv('POLL_MIN_INTERVAL_MS', 400),
    anonTtlHours: intEnv('ANON_TTL_HOURS', 6),
    projectTtlDays: intEnv('PROJECT_TTL_DAYS', 7),
    projectMaxCount: intEnv('PROJECT_MAX_COUNT', 5),
    uploadMaxBytes: intEnv('UPLOAD_MAX_BYTES', 15 * 1024 * 1024),
    hfApiToken: process.env.HF_API_TOKEN || null,
    hfCutoutModel: process.env.HF_CUTOUT_MODEL || 'briaai/RMBG-1.4',
    removeBgApiKey: process.env.REMOVEBG_API_KEY || null,
    replicateApiToken: process.env.REPLICATE_API_TOKEN || null,
    s3Endpoint: process.env.S3_ENDPOINT || null,
    s3Bucket: process.env.S3_BUCKET || null,
    s3Region: process.env.S3_REGION || 'auto',
    s3AccessKeyId: process.env.S3_ACCESS_KEY_ID || null,
    s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY || null,
    ...overrides,
  }

  if (config.nodeEnv === 'production') {
    const invalidSecret = (secret: string | null): boolean =>
      !secret ||
      secret.length < 32 ||
      /^(change-me|editfree-dev-secret)/i.test(secret)

    if (invalidSecret(config.appSecret)) {
      throw new Error('Production requires a unique APP_SECRET of at least 32 characters')
    }
    if (invalidSecret(config.opsAdminKey)) {
      throw new Error('Production requires a unique OPS_ADMIN_KEY of at least 32 characters')
    }
  }

  return config
}
