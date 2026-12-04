import sharp from 'sharp'
import type { AiOperation } from '../../types/contracts.js'
import type { AdapterInput, AdapterOutput, AiProviderAdapter } from './localCvAdapter.js'

/**
 * Optional Remove.bg API adapter (D3 commercial provider slot).
 * Activated only when REMOVEBG_API_KEY is set. Sends only anonymous image bytes.
 */
export class RemoveBgCutoutAdapter implements AiProviderAdapter {
  readonly id = 'removebg-api'
  readonly supportedOperations: readonly AiOperation[] = ['removeBackground']
  private readonly apiKey: string | null

  constructor(apiKey: string | null) {
    this.apiKey = apiKey
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey)
  }

  async execute(input: AdapterInput, signal?: AbortSignal): Promise<AdapterOutput> {
    if (!this.apiKey) throw new Error('PROVIDER_NOT_CONFIGURED')

    const form = new FormData()
    form.append('image_file', new Blob([new Uint8Array(input.imageBytes)], { type: 'image/png' }), 'photo.png')
    form.append('size', 'auto')
    form.append('format', 'png')

    const res = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': this.apiKey,
      },
      body: form,
      signal,
    })

    if (!res.ok) {
      throw new Error(`REMOVEBG_HTTP_${res.status}`)
    }

    const buf = Buffer.from(await res.arrayBuffer())
    const meta = await sharp(buf).metadata()
    return {
      bytes: buf,
      contentType: 'image/png',
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      estimatedCostUsd: 0.02,
    }
  }
}

/**
 * Optional Hugging Face Inference adapter (D2 ADR-0007 open-model chain).
 * Activated only when HF_API_TOKEN is configured in env. Never sends user identity.
 */
export class HuggingFaceCutoutAdapter implements AiProviderAdapter {
  readonly id = 'huggingface-inference'
  readonly supportedOperations: readonly AiOperation[] = ['removeBackground']
  private readonly token: string | null
  private readonly model: string

  constructor(token: string | null, model: string) {
    this.token = token
    this.model = model
  }

  isConfigured(): boolean {
    return Boolean(this.token)
  }

  async execute(input: AdapterInput, signal?: AbortSignal): Promise<AdapterOutput> {
    if (!this.token) throw new Error('PROVIDER_NOT_CONFIGURED')

    const res = await fetch(`https://api-inference.huggingface.co/models/${this.model}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/octet-stream',
        'x-use-cache': 'false',
      },
      body: new Uint8Array(input.imageBytes),
      signal,
    })

    if (!res.ok) {
      throw new Error(`HF_HTTP_${res.status}`)
    }

    const buf = Buffer.from(await res.arrayBuffer())
    const meta = await sharp(buf).metadata()
    return {
      bytes: buf,
      contentType: 'image/png',
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      estimatedCostUsd: 0.001,
    }
  }
}
