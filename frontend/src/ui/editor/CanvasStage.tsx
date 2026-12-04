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
  const [zoom, setZoom] = useState(1)
  const [showOriginal, setShowOriginal] = useState(false)
  const drawingRef = useRef(false)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const canvas = mainCanvasRef.current
    if (!canvas) return
    renderDocumentToCanvas(canvas, {
      doc,
      bitmaps,
      previewAdjustments,
      showOriginal,
      originalRefId,
      includeCheckerboard: true,
    })
  }, [doc, bitmaps, previewAdjustments, showOriginal, originalRefId])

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
          aria-pressed={showOriginal}
          onClick={() => setShowOriginal((v) => !v)}
          title="Compare with original image"
        >
          {showOriginal ? 'Viewing Original' : 'Compare'}
        </button>
      </div>
    </main>
  )
}
