import type { ActiveTool } from '../ui/editor/InspectorPanel.tsx'

export interface LandingIntent {
  path: string
  navLabel: string
  title: string
  description: string
  headline: string
  subheadline: string
  ctaLabel: string
  defaultTool: ActiveTool
}

export const LANDING_INTENTS: readonly LandingIntent[] = [
  {
    path: '/',
    navLabel: 'All-in-One Studio',
    title: 'EditFree — Free AI Background Remover & Fast Photo Editor',
    description:
      'EditFree — Fast, free AI photo editor that flies on any device. Instant background removal, object eraser, auto-enhance, thumbnail text, and YouTube/Instagram export presets. Zero watermark.',
    headline: 'Professional AI photo editing that flies on any device.',
    subheadline:
      'Instant AI background removal, object eraser, auto-enhance, thumbnail text, and one-tap YouTube & Instagram export sizes. Zero install, zero watermark.',
    ctaLabel: 'Upload Photo to Start Editing',
    defaultTool: 'cutout',
  },
  {
    path: '/background-remover',
    navLabel: 'Background Remover',
    title: 'Free AI Background Remover (No Watermark) — EditFree',
    description:
      'Remove image backgrounds cleanly in one click and download transparent PNGs or swap studio colors. Fast, free, privacy-first, and zero watermark.',
    headline: 'Free AI Background Remover — transparent PNG in one click.',
    subheadline:
      'Clean subject cutouts for products, portraits, and thumbnails. Swap solid, gradient, or custom brand backdrops instantly with zero watermark.',
    ctaLabel: 'Upload Photo to Remove Background',
    defaultTool: 'cutout',
  },
  {
    path: '/youtube-thumbnail-maker',
    navLabel: 'YouTube Thumbnail Maker',
    title: 'Free YouTube Thumbnail Maker (1280×720) — EditFree',
    description:
      'Create high-CTR 1280×720 YouTube thumbnails with instant AI cutouts, bold outlined headline text, vivid look presets, and zero watermarks.',
    headline: 'Make scroll-stopping 1280×720 YouTube thumbnails in seconds.',
    subheadline:
      'Cut out your subject, drop a studio gradient backdrop, add bold outlined headline text, and export crisp 16:9 PNG/JPEG with zero watermark.',
    ctaLabel: 'Upload Photo for Thumbnail',
    defaultTool: 'text',
  },
  {
    path: '/object-eraser',
    navLabel: 'Object Eraser',
    title: 'Free AI Object Eraser — Remove Unwanted Objects — EditFree',
    description:
      'Paint over photobombers, blemishes, wires, or clutter and erase them seamlessly with AI. Runs fast on mobile and desktop with zero watermark.',
    headline: 'Erase unwanted objects from any photo in seconds.',
    subheadline:
      'Highlight distractions with the brush and let EditFree cleanly blend them away — private process-and-delete workflow, zero watermark.',
    ctaLabel: 'Upload Photo to Erase Objects',
    defaultTool: 'erase',
  },
  {
    path: '/photo-enhancer',
    navLabel: 'Photo Enhancer',
    title: 'Free AI Photo Enhancer — Auto-Fix Lighting & Color — EditFree',
    description:
      'One-click AI photo enhancement for dark, flat, or blurry phone photos. Fix lighting, color balance, and sharpness online for free with zero watermark.',
    headline: 'One-click AI Photo Enhancer for crisp, balanced shots.',
    subheadline:
      'Lift dim lighting, balance color, sharpen details, or apply 1-tap studio look presets instantly on any device.',
    ctaLabel: 'Upload Photo to Enhance',
    defaultTool: 'enhance',
  },
] as const

export function resolveLandingIntent(pathname: string): LandingIntent {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return LANDING_INTENTS.find((intent) => intent.path === clean) ?? LANDING_INTENTS[0]
}
