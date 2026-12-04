import sharp from 'sharp'
import type { AiOperation } from '../../types/contracts.js'

export interface AdapterInput {
  operation: AiOperation
  imageBytes: Buffer
  regionMaskBytes?: Buffer
  params: Record<string, unknown>
}

export interface AdapterOutput {
  bytes: Buffer
  contentType: string
  width: number
  height: number
  estimatedCostUsd: number
}

export interface AiProviderAdapter {
  readonly id: string
  readonly supportedOperations: readonly AiOperation[]
  isConfigured(): boolean
  execute(input: AdapterInput, signal?: AbortSignal): Promise<AdapterOutput>
}

/**
 * Built-in zero-cost local computer-vision adapter powered by sharp.
 * Ensures EditFree's hero operations (removeBackground, eraseObject, enhance)
 * run cleanly at $0 with zero external API keys and serve as the resilient
 * fallback link in D3's provider chain.
 */
export class LocalCvAdapter implements AiProviderAdapter {
  readonly id = 'editfree-local-cv'
  readonly supportedOperations: readonly AiOperation[] = [
    'removeBackground',
    'eraseObject',
    'enhance',
  ]

  isConfigured(): boolean {
    return true
  }

  async execute(input: AdapterInput, signal?: AbortSignal): Promise<AdapterOutput> {
    if (signal?.aborted) {
      throw new Error('ABORTED')
    }
    switch (input.operation) {
      case 'removeBackground':
        return this.removeBackground(input.imageBytes, input.params)
      case 'eraseObject':
        return this.eraseObject(input.imageBytes, input.regionMaskBytes)
      case 'enhance':
        return this.enhance(input.imageBytes, input.params)
    }
  }

  /**
   * Border-seeded background segmentation + BFS flood-fill + edge feathering.
   * Samples border pixels across all four edges to estimate the background color
   * distribution, floods connected background pixels, and softens foreground boundaries.
   */
  private async removeBackground(
    imageBytes: Buffer,
    params: Record<string, unknown>,
  ): Promise<AdapterOutput> {
    const outputMode = params.output === 'mask' ? 'mask' : 'cutout'
    const raw = await sharp(imageBytes)
      .rotate()
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })

    const { width, height } = raw.info
    const data = Buffer.from(raw.data)
    const pixelCount = width * height

    // Sample border pixels (up to 4 strips around edges) to build background clusters
    const samples: Array<[number, number, number]> = []
    const stepX = Math.max(1, Math.floor(width / 40))
    const stepY = Math.max(1, Math.floor(height / 40))

    const pushPixel = (x: number, y: number) => {
      const idx = (y * width + x) * 4
      if (data[idx + 3] > 20) {
        samples.push([data[idx], data[idx + 1], data[idx + 2]])
      }
    }

    for (let x = 0; x < width; x += stepX) {
      pushPixel(x, 0)
      pushPixel(x, height - 1)
    }
    for (let y = 0; y < height; y += stepY) {
      pushPixel(0, y)
      pushPixel(width - 1, y)
    }

    // Compute median/mean border reference + 4 corner references
    const corners: Array<[number, number, number]> = [
      [0, 0],
      [width - 1, 0],
      [0, height - 1],
      [width - 1, height - 1],
    ].map(([cx, cy]) => {
      const idx = (cy * width + cx) * 4
      return [data[idx], data[idx + 1], data[idx + 2]]
    })

    let sumR = 0
    let sumG = 0
    let sumB = 0
    for (const [r, g, b] of samples) {
      sumR += r
      sumG += g
      sumB += b
    }
    const count = Math.max(1, samples.length)
    const meanBg: [number, number, number] = [sumR / count, sumG / count, sumB / count]
    const refs: Array<[number, number, number]> = [meanBg, ...corners]

    // Measure color spread along borders to adapt tolerance automatically
    let varianceSum = 0
    for (const [r, g, b] of samples) {
      const dr = r - meanBg[0]
      const dg = g - meanBg[1]
      const db = b - meanBg[2]
      varianceSum += Math.sqrt(dr * dr + dg * dg + db * db)
    }
    const borderSpread = varianceSum / count
    const baseTolerance = Math.min(78, Math.max(30, 32 + borderSpread * 0.65))
    const edgeStepTolerance = Math.min(44, Math.max(18, 22 + borderSpread * 0.35))

    const minDistToRef = (r: number, g: number, b: number): number => {
      let best = Infinity
      for (const [rr, rg, rb] of refs) {
        const dr = r - rr
        const dg = g - rg
        const db = b - rb
        const d = Math.sqrt(dr * dr + dg * dg + db * db)
        if (d < best) best = d
      }
      return best
    }

    // BFS flood-fill from image border for background pixels
    const isBg = new Uint8Array(pixelCount)
    const visited = new Uint8Array(pixelCount)
    const queue = new Int32Array(pixelCount)
    let head = 0
    let tail = 0

    const trySeed = (x: number, y: number) => {
      const p = y * width + x
      if (visited[p]) return
      const idx = p * 4
      const dist = minDistToRef(data[idx], data[idx + 1], data[idx + 2])
      if (data[idx + 3] < 20 || dist <= baseTolerance * 1.15) {
        visited[p] = 1
        isBg[p] = 1
        queue[tail++] = p
      }
    }

    for (let x = 0; x < width; x++) {
      trySeed(x, 0)
      trySeed(x, height - 1)
    }
    for (let y = 0; y < height; y++) {
      trySeed(0, y)
      trySeed(width - 1, y)
    }

    const dirs = [-1, 1, -width, width]
    while (head < tail) {
      const curr = queue[head++]
      const cx = curr % width
      const cIdx = curr * 4
      const cr = data[cIdx]
      const cg = data[cIdx + 1]
      const cb = data[cIdx + 2]

      for (let d = 0; d < 4; d++) {
        if (d === 0 && cx === 0) continue
        if (d === 1 && cx === width - 1) continue
        const next = curr + dirs[d]
        if (next < 0 || next >= pixelCount || visited[next]) continue

        const nIdx = next * 4
        const nr = data[nIdx]
        const ng = data[nIdx + 1]
        const nb = data[nIdx + 2]
        const na = data[nIdx + 3]

        const stepDist = Math.sqrt((nr - cr) ** 2 + (ng - cg) ** 2 + (nb - cb) ** 2)
        const refDist = minDistToRef(nr, ng, nb)

        if (na < 20 || (refDist <= baseTolerance && stepDist <= edgeStepTolerance * 1.5) || stepDist <= edgeStepTolerance * 0.55) {
          visited[next] = 1
          isBg[next] = 1
          queue[tail++] = next
        }
      }
    }

    // Build alpha channel with 1-pixel anti-aliased edge feathering
    const alpha = new Uint8Array(pixelCount)
    for (let i = 0; i < pixelCount; i++) {
      alpha[i] = isBg[i] ? 0 : data[i * 4 + 3]
    }

    const feathered = new Uint8Array(alpha)
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const p = y * width + x
        if (!isBg[p]) {
          // Check if on foreground-background boundary
          const bgNeighbors =
            isBg[p - 1] +
            isBg[p + 1] +
            isBg[p - width] +
            isBg[p + width]
          if (bgNeighbors > 0) {
            const idx = p * 4
            const refDist = minDistToRef(data[idx], data[idx + 1], data[idx + 2])
            const softFactor = Math.min(1, Math.max(0.25, (refDist - baseTolerance * 0.55) / (baseTolerance * 0.65)))
            feathered[p] = Math.round(alpha[p] * softFactor)
          }
        }
      }
    }

    if (outputMode === 'mask') {
      const maskBytes = await sharp(Buffer.from(feathered), {
        raw: { width, height, channels: 1 },
      })
        .png({ compressionLevel: 9 })
        .toBuffer()

      return {
        bytes: maskBytes,
        contentType: 'image/png',
        width,
        height,
        estimatedCostUsd: 0,
      }
    }

    for (let i = 0; i < pixelCount; i++) {
      data[i * 4 + 3] = feathered[i]
      if (feathered[i] === 0) {
        data[i * 4] = 0
        data[i * 4 + 1] = 0
        data[i * 4 + 2] = 0
      }
    }

    const outBytes = await sharp(data, {
      raw: { width, height, channels: 4 },
    })
      .png({ compressionLevel: 8 })
      .toBuffer()

    return {
      bytes: outBytes,
      contentType: 'image/png',
      width,
      height,
      estimatedCostUsd: 0,
    }
  }

  /**
   * Region-guided object removal using iterative inward harmonic diffusion inpainting.
   * Fills masked pixels smoothly from their surrounding boundary colors.
   */
  private async eraseObject(
    imageBytes: Buffer,
    regionMaskBytes?: Buffer,
  ): Promise<AdapterOutput> {
    const raw = await sharp(imageBytes)
      .rotate()
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })

    const { width, height } = raw.info
    const data = Buffer.from(raw.data)
    const pixelCount = width * height

    // Decode or default center mask
    const mask = new Uint8Array(pixelCount)
    if (regionMaskBytes && regionMaskBytes.byteLength > 0) {
      const maskRaw = await sharp(regionMaskBytes)
        .resize(width, height, { fit: 'fill' })
        .ensureAlpha()
        .raw()
        .toBuffer()

      for (let i = 0; i < pixelCount; i++) {
        const r = maskRaw[i * 4]
        const g = maskRaw[i * 4 + 1]
        const b = maskRaw[i * 4 + 2]
        const a = maskRaw[i * 4 + 3]
        // Mask pixel is active if opaque & bright (or colored brush stroke)
        if (a > 30 && (r > 30 || g > 30 || b > 30)) {
          mask[i] = 1
        }
      }
    } else {
      // Fallback small central region if no mask provided
      const cx = Math.floor(width / 2)
      const cy = Math.floor(height / 2)
      const rad = Math.max(8, Math.floor(Math.min(width, height) * 0.08))
      for (let y = Math.max(0, cy - rad); y < Math.min(height, cy + rad); y++) {
        for (let x = Math.max(0, cx - rad); x < Math.min(width, cx + rad); x++) {
          if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) {
            mask[y * width + x] = 1
          }
        }
      }
    }

    // Step 1: Onion-peel inward initialization so deep interior pixels start near boundary values
    const known = new Uint8Array(pixelCount)
    const maskedIndices: number[] = []
    for (let i = 0; i < pixelCount; i++) {
      if (mask[i]) {
        maskedIndices.push(i)
      } else {
        known[i] = 1
      }
    }

    const rBuf = new Float32Array(pixelCount)
    const gBuf = new Float32Array(pixelCount)
    const bBuf = new Float32Array(pixelCount)
    for (let i = 0; i < pixelCount; i++) {
      rBuf[i] = data[i * 4]
      gBuf[i] = data[i * 4 + 1]
      bBuf[i] = data[i * 4 + 2]
    }

    let remaining = maskedIndices.slice()
    const maxPeels = Math.max(width, height)
    for (let peel = 0; peel < maxPeels && remaining.length > 0; peel++) {
      const nextRemaining: number[] = []
      const newlyKnown: number[] = []

      for (const p of remaining) {
        const x = p % width
        const y = (p - x) / width
        let sr = 0
        let sg = 0
        let sb = 0
        let cnt = 0

        const neighbors = [
          x > 0 ? p - 1 : -1,
          x < width - 1 ? p + 1 : -1,
          y > 0 ? p - width : -1,
          y < height - 1 ? p + width : -1,
          x > 0 && y > 0 ? p - width - 1 : -1,
          x < width - 1 && y > 0 ? p - width + 1 : -1,
          x > 0 && y < height - 1 ? p + width - 1 : -1,
          x < width - 1 && y < height - 1 ? p + width + 1 : -1,
        ]

        for (const n of neighbors) {
          if (n >= 0 && known[n]) {
            sr += rBuf[n]
            sg += gBuf[n]
            sb += bBuf[n]
            cnt++
          }
        }

        if (cnt > 0) {
          rBuf[p] = sr / cnt
          gBuf[p] = sg / cnt
          bBuf[p] = sb / cnt
          newlyKnown.push(p)
        } else {
          nextRemaining.push(p)
        }
      }

      if (newlyKnown.length === 0) break
      for (const p of newlyKnown) known[p] = 1
      remaining = nextRemaining
    }

    // Step 2: Harmonic relaxation passes over masked pixels for smooth, seamless gradient fill
    const relaxPasses = 24
    for (let iter = 0; iter < relaxPasses; iter++) {
      for (const p of maskedIndices) {
        const x = p % width
        const y = (p - x) / width
        let sr = 0
        let sg = 0
        let sb = 0
        let cnt = 0
        if (x > 0) { sr += rBuf[p - 1]; sg += gBuf[p - 1]; sb += bBuf[p - 1]; cnt++ }
        if (x < width - 1) { sr += rBuf[p + 1]; sg += gBuf[p + 1]; sb += bBuf[p + 1]; cnt++ }
        if (y > 0) { sr += rBuf[p - width]; sg += gBuf[p - width]; sb += bBuf[p - width]; cnt++ }
        if (y < height - 1) { sr += rBuf[p + width]; sg += gBuf[p + width]; sb += bBuf[p + width]; cnt++ }
        if (cnt > 0) {
          rBuf[p] = sr / cnt
          gBuf[p] = sg / cnt
          bBuf[p] = sb / cnt
        }
      }
    }

    for (const p of maskedIndices) {
      data[p * 4] = Math.max(0, Math.min(255, Math.round(rBuf[p])))
      data[p * 4 + 1] = Math.max(0, Math.min(255, Math.round(gBuf[p])))
      data[p * 4 + 2] = Math.max(0, Math.min(255, Math.round(bBuf[p])))
    }

    const outBytes = await sharp(data, {
      raw: { width, height, channels: 4 },
    })
      .png({ compressionLevel: 8 })
      .toBuffer()

    return {
      bytes: outBytes,
      contentType: 'image/png',
      width,
      height,
      estimatedCostUsd: 0,
    }
  }

  /**
   * One-click AI Auto-Enhance (lighting, color balance, contrast, crispness).
   * Respects D3 §4.2 strength parameter: 'standard' | 'subtle'.
   */
  private async enhance(
    imageBytes: Buffer,
    params: Record<string, unknown>,
  ): Promise<AdapterOutput> {
    const subtle = params.strength === 'subtle'
    const base = sharp(imageBytes).rotate()
    const stats = await base.stats()

    // Adaptive exposure lift for underexposed phone photos
    const meanLuma =
      stats.channels.length >= 3
        ? 0.299 * stats.channels[0].mean +
          0.587 * stats.channels[1].mean +
          0.114 * stats.channels[2].mean
        : 128

    const targetBrightness =
      meanLuma < 95 ? (subtle ? 1.07 : 1.14) : meanLuma > 185 ? 0.96 : subtle ? 1.02 : 1.05
    const saturation = subtle ? 1.08 : 1.18
    const contrastSlope = subtle ? 1.05 : 1.12
    const contrastOffset = -(128 * (contrastSlope - 1))

    const out = await sharp(imageBytes)
      .rotate()
      .normalize({ lower: subtle ? 1 : 2, upper: subtle ? 99 : 98 })
      .modulate({
        brightness: targetBrightness,
        saturation,
      })
      .linear(contrastSlope, contrastOffset)
      .sharpen({
        sigma: subtle ? 0.7 : 1.1,
        m1: subtle ? 0.6 : 1.0,
        m2: subtle ? 1.2 : 2.0,
      })
      .png({ compressionLevel: 8 })
      .toBuffer({ resolveWithObject: true })

    return {
      bytes: out.data,
      contentType: 'image/png',
      width: out.info.width,
      height: out.info.height,
      estimatedCostUsd: 0,
    }
  }
}
