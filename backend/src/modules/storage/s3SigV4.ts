import crypto from 'node:crypto'

export interface S3PresignConfig {
  endpoint: string // e.g. https://<accountId>.r2.cloudflarestorage.com or https://s3.ap-south-1.amazonaws.com
  bucket: string
  region: string // e.g. 'auto' for Cloudflare R2 or 'ap-south-1' for Mumbai S3
  accessKeyId: string
  secretAccessKey: string
}

export interface PresignRequest {
  method: 'GET' | 'PUT' | 'DELETE' | 'HEAD'
  objectKey: string
  expiresSeconds: number
  contentType?: string
  now?: Date
}

function sha256Hex(data: string | Buffer): string {
  return crypto.createHash('sha256').update(data).digest('hex')
}

function hmac(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest()
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  )
}

function encodeObjectPath(bucket: string, objectKey: string): string {
  const cleanKey = objectKey.replace(/^\/+/, '')
  const segments = [bucket, ...cleanKey.split('/')].map((s) => encodeRfc3986(s))
  return `/${segments.join('/')}`
}

/**
 * Zero-dependency AWS Signature V4 query-string presigner (ADR-0005).
 * Compatible with Cloudflare R2, AWS S3, Backblaze B2, and MinIO.
 */
export function presignS3Url(
  config: S3PresignConfig,
  req: PresignRequest,
): { url: string; expiresAt: string } {
  const now = req.now ?? new Date()
  const expiresSeconds = Math.max(60, Math.min(604800, Math.round(req.expiresSeconds)))

  const iso = now.toISOString().replace(/[:-]|\.\d{3}/g, '')
  const amzDate = iso // YYYYMMDDTHHMMSSZ
  const dateStamp = iso.slice(0, 8) // YYYYMMDD

  const baseUrl = new URL(config.endpoint)
  const host = baseUrl.host
  const canonicalUri = encodeObjectPath(config.bucket, req.objectKey)
  const credentialScope = `${dateStamp}/${config.region}/s3/aws4_request`

  const signedHeadersList = ['host']
  const canonicalHeadersLines = [`host:${host}`]
  if (req.contentType && req.method === 'PUT') {
    signedHeadersList.push('content-type')
    canonicalHeadersLines.push(`content-type:${req.contentType}`)
  }
  signedHeadersList.sort()
  canonicalHeadersLines.sort()

  const signedHeaders = signedHeadersList.join(';')
  const canonicalHeaders = `${canonicalHeadersLines.join('\n')}\n`

  const queryParams: Array<[string, string]> = [
    ['X-Amz-Algorithm', 'AWS4-HMAC-SHA256'],
    ['X-Amz-Credential', `${config.accessKeyId}/${credentialScope}`],
    ['X-Amz-Date', amzDate],
    ['X-Amz-Expires', String(expiresSeconds)],
    ['X-Amz-SignedHeaders', signedHeaders],
  ]
  queryParams.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))

  const canonicalQueryString = queryParams
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join('&')

  const canonicalRequest = [
    req.method,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    'UNSIGNED-PAYLOAD',
  ].join('\n')

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n')

  const kDate = hmac(`AWS4${config.secretAccessKey}`, dateStamp)
  const kRegion = hmac(kDate, config.region)
  const kService = hmac(kRegion, 's3')
  const kSigning = hmac(kService, 'aws4_request')
  const signature = crypto
    .createHmac('sha256', kSigning)
    .update(stringToSign, 'utf8')
    .digest('hex')

  const url = `${baseUrl.origin}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`
  const expiresAt = new Date(now.getTime() + expiresSeconds * 1000).toISOString()
  return { url, expiresAt }
}
