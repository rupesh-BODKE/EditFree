import { useEffect, useRef, useState } from 'preact/hooks'
import type { Adjustments, EditDocument } from '../../engine/index.ts'
import { renderDocumentToCanvas } from '../../processing/composite/index.ts'
import type { ProgressHint } from '../../services/api/types.ts'

export interface ActiveJobBanner {
  jobId: string
  operation: string
  progressHint?: ProgressHint
}

interface CanvasStageProps {
  doc: EditDocument
  bitmaps: Map<string, HTMLImageElement>
  originalRefId: string | null
  previewAdjustments: Partial<Adjustments> | null
  isEraseMode: boolean
  brushSize: number
  maskCanvasRef: { current: HTMLCanvasElement | null }
  hasMaskStrokes: boolean
  onMaskChange: (hasStrokes: boolean) => void
  uploadProgress: number | null
  activeJob: ActiveJobBanner | null
  onCancelJob: (jobId: string) => void
}

const HINT_COPY: Record<ProgressHint, string> = {
  queued: 'Queued for AI processing…',
  starting: 'Starting AI engine…',
  processing: 'Processing your photo…',
  warming: 'Warming up AI worker (takes a few extra seconds)…',
}

export function CanvasStage({
  doc,
  bitmaps,
  originalRefId,
  previewAdjustments,
  isEraseMode,
  brushSize,
  maskCanvasRef,
  onMaskChange,
  uploadProgress,
  activeJob,
  onCancelJob,
}: CanvasStageProps) {
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const originalCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const frameRef = useRef<HTMLDivElement | null>(null)
  const [zoom, setZoom] = useState(1)
  const [compareMode, setCompareMode] = useState<'off' | 'split'>('off')
  const [splitPercent, setSplitPercent] = useState(50)
  const draggingSplitRef = useRef(false)
  const drawingRef = useRef(false)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)

  const splitActive = compareMode === 'split' && !isEraseMode && Boolean(originalRefId)

  useEffect(() => {
    const canvas = mainCanvasRef.current
    if (!canvas) return
    renderDocumentToCanvas(canvas, {
      doc,
      bitmaps,
      previewAdjustments,
      showOriginal: false,
      originalRefId,
      includeCheckerboard: true,
    })
  }, [doc, bitmaps, previewAdjustments, originalRefId])

  useEffect(() => {
    if (!splitActive) return
    const origCanvas = originalCanvasRef.current
    if (!origCanvas) return
    renderDocumentToCanvas(origCanvas, {
      doc,
      bitmaps,
      previewAdjustments: null,
      showOriginal: true,
      originalRefId,
      includeCheckerboard: true,
    })
  }, [doc, bitmaps, originalRefId, splitActive])

  // Sync brush overlay dimensions to canvas document dimensions
  useEffect(() => {
    const overlay = maskCanvasRef.current
    if (!overlay) return
    if (overlay.width !== doc.canvas.width || overlay.height !== doc.canvas.height) {
      overlay.width = doc.canvas.width
      overlay.height = doc.canvas.height
    }
  }, [doc.canvas.width, doc.canvas.height, maskCanvasRef, isEraseMode])

  const getOverlayPoint = (ev: PointerEvent) => {
    const overlay = maskCanvasRef.current
    if (!overlay) return null
    const rect = overlay.getBoundingClientRect()
    const scaleX = overlay.width / rect.width
    const scaleY = overlay.height / rect.height
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY,
    }
  }

  const paintStroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const overlay = maskCanvasRef.current
    const ctx = overlay?.getContext('2d')
    if (!overlay || !ctx) return
    const scaledRadius = Math.max(4, (brushSize / 100) * Math.min(overlay.width, overlay.height) * 0.14)
    ctx.save()
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)'
    ctx.fillStyle = 'rgba(239, 68, 68, 0.72)'
    ctx.lineWidth = scaledRadius * 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
    ctx.restore()
  }

  const handlePointerDown = (ev: PointerEvent) => {
    if (!isEraseMode) return
    const pt = getOverlayPoint(ev)
    if (!pt) return
    drawingRef.current = true
    lastPosRef.current = pt
    ;(ev.currentTarget as HTMLCanvasElement).setPointerCapture(ev.pointerId)
    paintStroke(pt, pt)
    onMaskChange(true)
  }

  const handlePointerMove = (ev: PointerEvent) => {
    if (!isEraseMode || !drawingRef.current) return
    const pt = getOverlayPoint(ev)
    if (!pt || !lastPosRef.current) return
    paintStroke(lastPosRef.current, pt)
    lastPosRef.current = pt
  }

  const handlePointerUp = () => {
    drawingRef.current = false
    lastPosRef.current = null
  }

  const updateSplitFromClientX = (clientX: number) => {
    const frame = frameRef.current
    if (!frame) return
    const rect = frame.getBoundingClientRect()
    if (rect.width <= 0) return
    const pct = ((clientX - rect.left) / rect.width) * 100
    setSplitPercent(Math.max(4, Math.min(96, pct)))
  }

  return (
    <main class="canvas-stage" aria-label="Editing canvas">
      {uploadProgress !== null && uploadProgress < 1 && (
        <div
          class="upload-progress-bar"
          role="progressbar"
          aria-valuenow={Math.round(uploadProgress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Uploading photo"
        >
          <div class="upload-progress-fill" style={{ width: `${Math.round(uploadProgress * 100)}%` }} />
        </div>
      )}

      {activeJob && (
        <div class="node-wait-badge" role="status" aria-live="polite">
          <span class="pulse-dot" />
          <span>{HINT_COPY[activeJob.progressHint ?? 'processing']}</span>
          <button
            type="button"
            class="btn btn-sm"
            style={{
              background: 'rgba(255,255,255,0.16)',
              color: '#fff',
              minHeight: '26px',
              padding: '0 8px',
            }}
            onClick={() => onCancelJob(activeJob.jobId)}
          >
            Cancel
          </button>
        </div>
      )}

      <div class="canvas-viewport">
        <div
          ref={frameRef}
          class="canvas-frame"
          style={{
            transform: zoom === 1 ? undefined : `scale(${zoom})`,
          }}
        >
          <canvas
            ref={mainCanvasRef}
            class="canvas-main"
            tabIndex={0}
            aria-label={`Photo canvas ${doc.canvas.width} by ${doc.canvas.height} pixels`}
          />

          {splitActive && (
            <>
              <canvas
                ref={originalCanvasRef}
                class="canvas-split-original"
                style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                aria-hidden="true"
              />
              <span class="split-pill split-pill-before">Before</span>
              <span class="split-pill split-pill-after">After</span>
              <div
                class="split-divider"
                style={{ left: `${splitPercent}%` }}
                role="slider"
                tabIndex={0}
                aria-label="Before and after split slider"
                aria-valuemin={4}
                aria-valuemax={96}
                aria-valuenow={Math.round(splitPercent)}
                onPointerDown={(e) => {
                  draggingSplitRef.current = true
                  ;(e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId)
                  updateSplitFromClientX(e.clientX)
                }}
                onPointerMove={(e) => {
                  if (!draggingSplitRef.current) return
                  updateSplitFromClientX(e.clientX)
                }}
                onPointerUp={() => {
                  draggingSplitRef.current = false
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') {
                    e.preventDefault()
                    setSplitPercent((p) => Math.max(4, p - 5))
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault()
                    setSplitPercent((p) => Math.min(96, p + 5))
                  }
                }}
              >
                <div class="split-knob" aria-hidden="true">↔</div>
              </div>
            </>
          )}

          {isEraseMode && (
            <canvas
              ref={maskCanvasRef}
              class="canvas-brush-overlay"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              aria-label="Paint over objects to erase"
            />
          )}
        </div>
      </div>

      <div class="canvas-hud">
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.25).toFixed(2))))}
          aria-label="Zoom out"
        >
          −
        </button>
        <span class="tabular" style={{ minWidth: '42px', textAlign: 'center', fontWeight: 550 }}>
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          onClick={() => setZoom(1)}
        >
          Fit
        </button>
        <span style={{ color: 'var(--border-strong)' }}>|</span>
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          aria-pressed={splitActive}
          disabled={isEraseMode || !originalRefId}
          onClick={() => setCompareMode((m) => (m === 'split' ? 'off' : 'split'))}
          title="Drag Before / After split comparison slider"
        >
          {splitActive ? 'Exit Split' : 'Split Compare'}
        </button>
      </div>
    </main>
  )
}
