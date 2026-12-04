import type { EditDocument } from '../../engine/index.ts'
import { renderDocumentToCanvas } from '../composite/index.ts'

export interface ExportPreset {
  id: string
  label: string
  platform: string
  width: number | null // null = keep document canvas dimensions
  height: number | null
  ratioLabel: string
}

export const EXPORT_PRESETS: readonly ExportPreset[] = [
  {
    id: 'original',
    label: 'Original Size',
    platform: 'Custom',
    width: null,
    height: null,
    ratioLabel: 'Source',
  },
  {
    id: 'youtube-thumb',
    label: 'YouTube Thumbnail',
    platform: 'YouTube',
    width: 1280,
    height: 720,
    ratioLabel: '16:9',
  },
  {
    id: 'ig-post',
    label: 'Instagram Post',
    platform: 'Instagram',
    width: 1080,
    height: 1080,
    ratioLabel: '1:1',
  },
  {
    id: 'ig-portrait',
    label: 'Instagram Portrait',
    platform: 'Instagram',
    width: 1080,
    height: 1350,
    ratioLabel: '4:5',
  },
  {
    id: 'reels-tiktok',
    label: 'Reels / TikTok / Story',
    platform: 'Shorts · Reels · TikTok',
    width: 1080,
    height: 1920,
    ratioLabel: '9:16',
  },
  {
    id: 'twitter-post',
    label: 'X / Twitter Post',
    platform: 'X',
    width: 1600,
    height: 900,
    ratioLabel: '16:9',
  },
  {
    id: 'linkedin-banner',
    label: 'LinkedIn Banner',
    platform: 'LinkedIn',
    width: 1584,
    height: 396,
    ratioLabel: '4:1',
  },
] as const

export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp'

/**
 * Full-resolution local-first export encoder (D7 §11).
 * Never stamps a watermark (Product Brief §11).
 */
export async function exportDocument(params: {
  doc: EditDocument
  bitmaps: Map<string, HTMLImageElement>
  preset: ExportPreset
  format: ExportFormat
  quality: number
}): Promise<{ blob: Blob; filename: string; width: number; height: number }> {
  const { doc, bitmaps, preset, format, quality } = params
  const width = preset.width ?? doc.canvas.width
  const height = preset.height ?? doc.canvas.height

  const exportDoc: EditDocument = {
    ...doc,
    canvas: {
      ...doc.canvas,
      width,
      height,
      // JPEG does not support alpha; fill white cleanly if transparent
      background:
        format === 'image/jpeg' && doc.canvas.background.kind === 'transparent'
          ? { kind: 'solid', color: '#FFFFFF' }
          : doc.canvas.background,
    },
  }

  const canvas = document.createElement('canvas')
  renderDocumentToCanvas(canvas, {
    doc: exportDoc,
    bitmaps,
    includeCheckerboard: false,
  })

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Export encoding failed'))),
      format,
      format === 'image/png' ? undefined : quality,
    )
  })

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'
  const safeName = doc.name
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'editfree-export'
  const filename = `${safeName}-${preset.id}.${ext}`

  return { blob, filename, width, height }
}
