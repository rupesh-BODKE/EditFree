export interface PreprocessedImage {
  blob: Blob
  width: number
  height: number
  contentType: 'image/png' | 'image/jpeg' | 'image/webp'
  name: string
  bitmap: HTMLImageElement
}

const MAX_DIMENSION = 2048

export function loadImageElement(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not decode image'))
    }
    img.src = url
  })
}

/**
 * Downscales oversized uploads to MAX_DIMENSION on the client before PUT (D1 §8).
 * Saves user mobile data and dramatically cuts AI round-trip latency.
 */
export async function preprocessFile(file: File): Promise<PreprocessedImage> {
  const img = await loadImageElement(file)
  const srcW = img.naturalWidth || img.width
  const srcH = img.naturalHeight || img.height

  const scale = Math.min(1, MAX_DIMENSION / Math.max(srcW, srcH))
  const width = Math.max(1, Math.round(srcW * scale))
  const height = Math.max(1, Math.round(srcH * scale))

  const preserveAlpha = file.type === 'image/png' || file.type === 'image/webp'
  const contentType: 'image/png' | 'image/jpeg' | 'image/webp' = preserveAlpha
    ? 'image/png'
    : 'image/jpeg'

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D unavailable')
  ctx.drawImage(img, 0, 0, width, height)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode preprocessed image'))),
      contentType,
      contentType === 'image/jpeg' ? 0.92 : undefined,
    )
  })

  const bitmap = await loadImageElement(blob)
  return {
    blob,
    width,
    height,
    contentType,
    name: file.name.replace(/\.[^.]+$/, '') || 'Untitled Edit',
    bitmap,
  }
}

export interface SamplePreset {
  id: string
  label: string
  subtitle: string
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  { id: 'creator-product', label: 'Studio Headphones', subtitle: 'Great for AI Cutout' },
  { id: 'creator-bottle', label: 'Creator Desk Scene', subtitle: 'Try AI Erase & Enhance' },
  { id: 'creator-badge', label: 'Podcast Thumbnail', subtitle: 'Try YouTube 16:9 Export' },
]

/**
 * Generates crisp, zero-network-cost local studio sample images on canvas
 * so first-time creators can experience EditFree's magic in 1 click.
 */
export async function createSampleImage(presetId: string): Promise<File> {
  const width = 960
  const height = 720
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D unavailable')

  if (presetId === 'creator-product') {
    // Clean soft studio backdrop
    ctx.fillStyle = '#E8EDF5'
    ctx.fillRect(0, 0, width, height)

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(30, 41, 59, 0.14)'
    ctx.beginPath()
    ctx.ellipse(width / 2, 575, 190, 28, 0, 0, Math.PI * 2)
    ctx.fill()

    // Studio headphones subject (high contrast vs studio wall)
    ctx.strokeStyle = '#1E1B4B'
    ctx.lineWidth = 38
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(width / 2, 340, 175, Math.PI * 1.04, Math.PI * 1.96)
    ctx.stroke()

    ctx.strokeStyle = '#4F46E5'
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.arc(width / 2, 340, 175, Math.PI * 1.15, Math.PI * 1.85)
    ctx.stroke()

    // Left & right earcups
    const drawCup = (x: number, side: number) => {
      ctx.fillStyle = '#0F172A'
      ctx.beginPath()
      ctx.roundRect(x - 42, 335, 84, 175, 36)
      ctx.fill()

      ctx.fillStyle = '#4F46E5'
      ctx.beginPath()
      ctx.roundRect(x - 28 + side * 6, 360, 46, 125, 22)
      ctx.fill()

      ctx.fillStyle = '#E0E7FF'
      ctx.beginPath()
      ctx.arc(x + side * 6, 422, 14, 0, Math.PI * 2)
      ctx.fill()
    }
    drawCup(width / 2 - 172, -1)
    drawCup(width / 2 + 172, 1)
  } else if (presetId === 'creator-bottle') {
    // Warm sunlit desk gradient (slightly underexposed for Enhance + extra object for Erase)
    const bg = ctx.createLinearGradient(0, 0, 0, height)
    bg.addColorStop(0, '#D4C7B8')
    bg.addColorStop(0.68, '#C3B19D')
    bg.addColorStop(0.68, '#8C6E54')
    bg.addColorStop(1, '#6E533C')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)

    // Main ceramic mug subject
    ctx.fillStyle = '#1E293B'
    ctx.beginPath()
    ctx.roundRect(350, 260, 220, 265, 28)
    ctx.fill()

    // Mug handle
    ctx.strokeStyle = '#1E293B'
    ctx.lineWidth = 26
    ctx.beginPath()
    ctx.arc(570, 390, 58, -Math.PI * 0.45, Math.PI * 0.45)
    ctx.stroke()

    // Accent stripe on mug
    ctx.fillStyle = '#F59E0B'
    ctx.fillRect(350, 345, 220, 52)

    // Unwanted red sticker/spot on wall (great to test AI Erase!)
    ctx.fillStyle = '#DC2626'
    ctx.beginPath()
    ctx.arc(210, 240, 36, 0, Math.PI * 2)
    ctx.fill()
  } else {
    // Podcast mic on clean cyan backdrop
    ctx.fillStyle = '#E0F2FE'
    ctx.fillRect(0, 0, width, height)

    // Mic stand
    ctx.fillStyle = '#1E293B'
    ctx.fillRect(width / 2 - 12, 430, 24, 150)
    ctx.beginPath()
    ctx.roundRect(width / 2 - 110, 565, 220, 34, 16)
    ctx.fill()

    // Mic capsule
    ctx.fillStyle = '#0F172A'
    ctx.beginPath()
    ctx.roundRect(width / 2 - 86, 155, 172, 275, 84)
    ctx.fill()

    // Grille lines
    ctx.fillStyle = '#38BDF8'
    for (let y = 205; y <= 315; y += 26) {
      ctx.beginPath()
      ctx.roundRect(width / 2 - 58, y, 116, 10, 5)
      ctx.fill()
    }

    // Recording indicator dot
    ctx.fillStyle = '#EF4444'
    ctx.beginPath()
    ctx.arc(width / 2, 375, 14, 0, Math.PI * 2)
    ctx.fill()
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Sample encode failed'))), 'image/png')
  })
  return new File([blob], `${presetId}.png`, { type: 'image/png' })
}
