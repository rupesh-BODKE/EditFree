import { describe, expect, it } from 'vitest'
import {
  applyOperation,
  commitOperation,
  createDocument,
  createHistory,
  deserializeHistory,
  redoHistory,
  serializeHistory,
  undoHistory,
} from '../src/engine/index.ts'
import { EXPORT_PRESETS } from '../src/processing/export/index.ts'
import { STRINGS } from '../src/lib/i18n.ts'
import { LANDING_INTENTS, resolveLandingIntent } from '../src/lib/routes.ts'
import { routeApiFailure } from '../src/services/failureRouter.ts'
import type { ErrorCode } from '../src/services/api/types.ts'

describe('EditFree Engine (D7 Layer 2a — Framework-Free)', () => {
  const baseRef = {
    refId: 'ref_orig',
    objectKey: 'anon/u1/orig.png',
    width: 1200,
    height: 800,
    contentType: 'image/png',
  }

  it('applies local operations deterministically without mutating prior documents', () => {
    const doc0 = createDocument({ name: 'Thumbnail', initialRef: baseRef })
    const doc1 = applyOperation(doc0, {
      type: 'setAdjustments',
      nodeId: 'node_main',
      patch: { brightness: 25, contrast: 15, saturation: -10 },
    })
    const doc2 = applyOperation(doc1, {
      type: 'setTransform',
      nodeId: 'node_main',
      patch: { rotation: 90, flipX: true },
    })

    // Original document untouched
    expect(doc0.nodes[0].adjustments.brightness).toBe(0)
    expect(doc0.nodes[0].transform.rotation).toBe(0)

    // Derived documents reflect exact updates
    expect(doc1.nodes[0].adjustments).toEqual({ brightness: 25, contrast: 15, saturation: -10 })
    expect(doc2.nodes[0].transform.rotation).toBe(90)
    expect(doc2.nodes[0].transform.flipX).toBe(true)
  })

  it('supports operation-replay undo/redo across checkpoints and preserves cloud refs for quota-free redo (UR1)', () => {
    const doc0 = createDocument({ name: 'Cutout Test', initialRef: baseRef })
    let hist = createHistory(doc0)

    // Commit 18 adjustments (crosses the 15-op checkpoint boundary)
    for (let i = 1; i <= 18; i++) {
      hist = commitOperation(hist, {
        type: 'setAdjustments',
        nodeId: 'node_main',
        patch: { brightness: i },
      })
    }
    expect(hist.current.nodes[0].adjustments.brightness).toBe(18)
    expect(hist.checkpoints.has(15)).toBe(true)

    // Apply cloud cutout result
    hist = commitOperation(hist, {
      type: 'applyCutout',
      nodeId: 'node_main',
      resultRef: {
        refId: 'ref_cutout',
        objectKey: 'anon/u1/cutout.png',
        width: 1200,
        height: 800,
        contentType: 'image/png',
      },
    })
    expect(hist.current.nodes[0].refId).toBe('ref_cutout')

    // Undo cutout -> reverts to original ref, then redo -> instantly restores ref_cutout without re-calling server
    hist = undoHistory(hist)
    expect(hist.current.nodes[0].refId).toBe('ref_orig')

    hist = redoHistory(hist)
    expect(hist.current.nodes[0].refId).toBe('ref_cutout')

    // Undo back past checkpoint 15
    for (let i = 0; i < 6; i++) hist = undoHistory(hist)
    expect(hist.current.nodes[0].adjustments.brightness).toBe(13)

    // Serialize & deserialize cleanly with zero pending flags
    const serialized = serializeHistory(hist)
    const restored = deserializeHistory(serialized)
    expect(restored.current.nodes[0].adjustments.brightness).toBe(13)
    expect(restored.redoStack.length).toBe(6)
    expect(JSON.stringify(serialized)).not.toContain('data:image/')
  })
})

describe('Failure Router (D7 §16)', () => {
  it('routes every D6 closed error code to a designed scene', () => {
    const codes: ErrorCode[] = [
      'AUTH_REQUIRED',
      'AUTH_INVALID',
      'ACCOUNT_REQUIRED',
      'QUOTA_EXCEEDED',
      'RATE_LIMITED',
      'VALIDATION_FAILED',
      'UPLOAD_NOT_FOUND',
      'UPLOAD_TOO_LARGE',
      'NOT_FOUND',
      'CONFLICT',
      'UNSUPPORTED_MEDIA_TYPE',
      'SERVICE_BUSY',
      'INTERNAL',
      'NETWORK_ERROR',
    ]

    for (const code of codes) {
      const routed = routeApiFailure({
        code,
        requestId: 'req_test',
        retryable: false,
        retryAfterMs: null,
      })
      expect(routed.headline.length).toBeGreaterThan(0)
      expect(routed.body.length).toBeGreaterThan(0)
    }

    expect(
      routeApiFailure({ code: 'QUOTA_EXCEEDED', requestId: 'r', retryable: false, retryAfterMs: null }).scene,
    ).toBe('limit-card')
    expect(
      routeApiFailure({ code: 'ACCOUNT_REQUIRED', requestId: 'r', retryable: false, retryAfterMs: null }).scene,
    ).toBe('account-upsell')
  })
})

describe('Canvas Resize, Crop, Background & Platform Export Presets', () => {
  const baseRef = {
    refId: 'ref_orig',
    width: 1200,
    height: 800,
    contentType: 'image/png',
  }

  it('clamps resize dimensions, updates background, crops, and resets adjustments cleanly', () => {
    let doc = createDocument({ name: 'Banner', initialRef: baseRef })
    doc = applyOperation(doc, { type: 'resizeCanvas', width: 10, height: 9999 })
    expect(doc.canvas.width).toBe(64)
    expect(doc.canvas.height).toBe(4096)

    doc = applyOperation(doc, { type: 'setBackground', background: { kind: 'solid', color: '#4F46E5' } })
    expect(doc.canvas.background).toEqual({ kind: 'solid', color: '#4F46E5' })

    doc = applyOperation(doc, {
      type: 'crop',
      nodeId: 'node_main',
      crop: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
    })
    expect(doc.nodes[0].crop).toEqual({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 })

    doc = applyOperation(doc, {
      type: 'setAdjustments',
      nodeId: 'node_main',
      patch: { brightness: 40, contrast: 20, saturation: -30 },
    })
    doc = applyOperation(doc, { type: 'resetAdjustments', nodeId: 'node_main' })
    expect(doc.nodes[0].adjustments).toEqual({ brightness: 0, contrast: 0, saturation: 0 })
  })

  it('exposes standard creator platform export presets with exact dimensions', () => {
    const byId = Object.fromEntries(EXPORT_PRESETS.map((p) => [p.id, p]))
    expect(byId['youtube-thumb']?.width).toBe(1280)
    expect(byId['youtube-thumb']?.height).toBe(720)
    expect(byId['ig-post']?.width).toBe(1080)
    expect(byId['ig-post']?.height).toBe(1080)
    expect(byId['ig-portrait']?.width).toBe(1080)
    expect(byId['ig-portrait']?.height).toBe(1350)
    expect(byId['reels-tiktok']?.width).toBe(1080)
    expect(byId['reels-tiktok']?.height).toBe(1920)
    expect(byId['twitter-post']?.width).toBe(1600)
    expect(byId['twitter-post']?.height).toBe(900)
    expect(byId['linkedin-banner']?.width).toBe(1584)
    expect(byId['linkedin-banner']?.height).toBe(396)
  })

  it('supports undoable thumbnail text overlays and clears blank text cleanly', () => {
    const doc0 = createDocument({ name: 'YT Thumb', initialRef: baseRef })
    let hist = createHistory(doc0)

    hist = commitOperation(hist, {
      type: 'setTextOverlay',
      overlay: {
        text: '50% OFF TODAY',
        position: 'bottom',
        color: '#FACC15',
        strokeColor: '#0F172A',
        size: 'lg',
        uppercase: true,
      },
    })
    expect(hist.current.textOverlay?.text).toBe('50% OFF TODAY')
    expect(hist.current.textOverlay?.color).toBe('#FACC15')

    hist = undoHistory(hist)
    expect(hist.current.textOverlay).toBeUndefined()

    hist = redoHistory(hist)
    expect(hist.current.textOverlay?.text).toBe('50% OFF TODAY')

    // Whitespace-only overlay clears cleanly to null
    hist = commitOperation(hist, {
      type: 'setTextOverlay',
      overlay: {
        text: '   ',
        position: 'top',
        color: '#FFFFFF',
        strokeColor: null,
        size: 'md',
        uppercase: false,
      },
    })
    expect(hist.current.textOverlay).toBeNull()
  })

  it('resolves SEO tool landing routes and falls back to studio home cleanly', () => {
    expect(LANDING_INTENTS.length).toBe(5)
    expect(resolveLandingIntent('/background-remover').defaultTool).toBe('cutout')
    expect(resolveLandingIntent('/youtube-thumbnail-maker/').defaultTool).toBe('text')
    expect(resolveLandingIntent('/object-eraser').defaultTool).toBe('erase')
    expect(resolveLandingIntent('/photo-enhancer').defaultTool).toBe('enhance')
    expect(resolveLandingIntent('/unknown-path').path).toBe('/')
  })

  it('provides complete English and Hindi UI strings for all 6 studio tools', () => {
    for (const locale of ['en', 'hi'] as const) {
      const s = STRINGS[locale]
      expect(s.exportBtn.length).toBeGreaterThan(0)
      expect(Object.keys(s.tools)).toEqual(['cutout', 'erase', 'enhance', 'crop', 'adjust', 'text'])
      for (const label of Object.values(s.tools)) {
        expect(label.length).toBeGreaterThan(0)
      }
    }
  })
})

