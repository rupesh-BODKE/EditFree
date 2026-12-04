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
