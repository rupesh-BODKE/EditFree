import type { Adjustments, CanvasBackground, EditDocument, TextOverlay } from '../../engine/index.ts'

export interface RenderOptions {
  doc: EditDocument
  bitmaps: Map<string, HTMLImageElement>
  previewAdjustments?: Partial<Adjustments> | null
  showOriginal?: boolean
  originalRefId?: string | null
  includeCheckerboard?: boolean
}

function buildFilterString(adj: Adjustments): string {
  const b = Math.max(0.1, 1 + adj.brightness / 100)
  const c = Math.max(0.1, 1 + adj.contrast / 100)
  const s = Math.max(0, 1 + adj.saturation / 100)
  if (b === 1 && c === 1 && s === 1) return 'none'
  return `brightness(${b.toFixed(3)}) contrast(${c.toFixed(3)}) saturate(${s.toFixed(3)})`
}

function drawCheckerboard(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const size = Math.max(12, Math.round(Math.min(width, height) / 40))
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#E5E7EB'
  for (let y = 0; y < height; y += size) {
    for (let x = 0; x < width; x += size) {
      if (((x / size) + (y / size)) % 2 === 1) {
        ctx.fillRect(x, y, size, size)
      }
    }
  }
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  bg: CanvasBackground,
  width: number,
  height: number,
  includeCheckerboard: boolean,
): void {
  if (bg.kind === 'transparent') {
    if (includeCheckerboard) {
      drawCheckerboard(ctx, width, height)
    } else {
      ctx.clearRect(0, 0, width, height)
    }
    return
  }

  if (bg.kind === 'solid') {
    ctx.fillStyle = bg.color
    ctx.fillRect(0, 0, width, height)
    return
  }

  const rad = (bg.angle * Math.PI) / 180
  const x0 = width / 2 - (Math.cos(rad) * width) / 2
  const y0 = height / 2 - (Math.sin(rad) * height) / 2
  const x1 = width / 2 + (Math.cos(rad) * width) / 2
  const y1 = height / 2 + (Math.sin(rad) * height) / 2
  const grad = ctx.createLinearGradient(x0, y0, x1, y1)
  grad.addColorStop(0, bg.from)
  grad.addColorStop(1, bg.to)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)
}

function drawTextOverlay(
  ctx: CanvasRenderingContext2D,
  overlay: TextOverlay,
  width: number,
  height: number,
): void {
  const rawText = overlay.uppercase ? overlay.text.toUpperCase() : overlay.text
  const trimmed = rawText.trim()
  if (!trimmed) return

  const baseMin = Math.min(width, height)
  const scaleFactor = overlay.size === 'lg' ? 0.115 : overlay.size === 'md' ? 0.085 : 0.058
  const fontSize = Math.max(20, Math.round(baseMin * scaleFactor))
  const lineHeight = Math.round(fontSize * 1.16)
  const maxWidth = width * 0.86

  ctx.save()
  ctx.font = `900 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'

  // Simple word wrapping for multi-word YouTube / Instagram headlines
  const words = trimmed.split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)

  const totalH = lines.length * lineHeight
  let startY: number
  if (overlay.position === 'top') {
    startY = Math.max(lineHeight * 0.8, height * 0.12)
  } else if (overlay.position === 'bottom') {
    startY = height - totalH + lineHeight * 0.5 - Math.max(lineHeight * 0.4, height * 0.08)
  } else {
    startY = height / 2 - totalH / 2 + lineHeight / 2
  }

  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)'
  ctx.shadowBlur = Math.max(6, Math.round(fontSize * 0.18))
  ctx.shadowOffsetY = Math.max(2, Math.round(fontSize * 0.06))

  for (let i = 0; i < lines.length; i++) {
    const y = startY + i * lineHeight
    if (overlay.strokeColor) {
      ctx.strokeStyle = overlay.strokeColor
      ctx.lineWidth = Math.max(4, Math.round(fontSize * 0.14))
      ctx.strokeText(lines[i], width / 2, y)
    }
    ctx.fillStyle = overlay.color
    ctx.fillText(lines[i], width / 2, y)
  }

  ctx.restore()
}

/**
 * Pure Canvas-2D composition renderer (D7 §15).
 * Supports live preview adjustments without mutating document history (RC1).
 */
export function renderDocumentToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderOptions,
): void {
  const {
    doc,
    bitmaps,
    previewAdjustments,
    showOriginal = false,
    originalRefId = null,
    includeCheckerboard = true,
  } = options

  const width = doc.canvas.width
  const height = doc.canvas.height

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.save()
  ctx.clearRect(0, 0, width, height)

  if (showOriginal && originalRefId) {
    const origImg = bitmaps.get(originalRefId)
    if (origImg) {
      drawCheckerboard(ctx, width, height)
      const scale = Math.min(width / origImg.naturalWidth, height / origImg.naturalHeight)
      const dw = origImg.naturalWidth * scale
      const dh = origImg.naturalHeight * scale
      ctx.drawImage(origImg, (width - dw) / 2, (height - dh) / 2, dw, dh)
      ctx.restore()
      return
    }
  }

  drawBackground(ctx, doc.canvas.background, width, height, includeCheckerboard)

  for (const node of doc.nodes) {
    const img = bitmaps.get(node.refId)
    if (!img) continue

    const adj: Adjustments = previewAdjustments
      ? {
          brightness: previewAdjustments.brightness ?? node.adjustments.brightness,
          contrast: previewAdjustments.contrast ?? node.adjustments.contrast,
          saturation: previewAdjustments.saturation ?? node.adjustments.saturation,
        }
      : node.adjustments

    const sx = node.crop ? Math.round(node.crop.x * img.naturalWidth) : 0
    const sy = node.crop ? Math.round(node.crop.y * img.naturalHeight) : 0
    const sw = node.crop ? Math.max(1, Math.round(node.crop.width * img.naturalWidth)) : img.naturalWidth
    const sh = node.crop ? Math.max(1, Math.round(node.crop.height * img.naturalHeight)) : img.naturalHeight

    // Fit cropped subject nicely within canvas while honoring user transform
    const rotated90 = node.transform.rotation % 180 !== 0
    const effW = rotated90 ? sh : sw
    const effH = rotated90 ? sw : sh
    const fitScale = Math.min(width / effW, height / effH) * node.transform.scale
    const drawW = sw * fitScale
    const drawH = sh * fitScale

    ctx.save()
    ctx.filter = buildFilterString(adj)
    ctx.translate(width / 2 + node.transform.x, height / 2 + node.transform.y)
    ctx.rotate((node.transform.rotation * Math.PI) / 180)
    ctx.scale(node.transform.flipX ? -1 : 1, node.transform.flipY ? -1 : 1)
    ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH)
    ctx.restore()
  }

  if (doc.textOverlay && doc.textOverlay.text.trim().length > 0) {
    drawTextOverlay(ctx, doc.textOverlay, width, height)
  }

  ctx.restore()
}
