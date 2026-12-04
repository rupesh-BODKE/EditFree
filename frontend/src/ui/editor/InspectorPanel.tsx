import { useEffect, useState } from 'preact/hooks'
import type {
  Adjustments,
  CanvasBackground,
  CropRect,
  EditDocument,
  EngineOperation,
  TextOverlay,
} from '../../engine/index.ts'
import type { RoutedFailure } from '../../services/failureRouter.ts'

export type ActiveTool = 'cutout' | 'erase' | 'enhance' | 'crop' | 'adjust' | 'text'

const LOOK_PRESETS: Array<{ id: string; label: string; patch: Adjustments }> = [
  { id: 'natural', label: 'Natural', patch: { brightness: 0, contrast: 0, saturation: 0 } },
  { id: 'vivid', label: 'Vivid', patch: { brightness: 6, contrast: 18, saturation: 28 } },
  { id: 'crisp', label: 'Crisp Pop', patch: { brightness: 4, contrast: 28, saturation: 12 } },
  { id: 'warm', label: 'Warm Glow', patch: { brightness: 10, contrast: 8, saturation: 18 } },
  { id: 'bw', label: 'Studio B&W', patch: { brightness: 4, contrast: 24, saturation: -100 } },
]

const TEXT_COLORS = ['#FFFFFF', '#FACC15', '#0F172A', '#EF4444', '#38BDF8', '#4ADE80']

interface InspectorPanelProps {
  activeTool: ActiveTool
  doc: EditDocument
  previewAdjustments: Partial<Adjustments> | null
  onPreviewAdjustments: (patch: Partial<Adjustments> | null) => void
  onCommitOp: (op: EngineOperation) => void
  onRunCutout: () => void
  onRunErase: () => void
  onRunEnhance: (strength: 'standard' | 'subtle') => void
  brushSize: number
  onBrushSizeChange: (size: number) => void
  hasMaskStrokes: boolean
  onClearMask: () => void
  isJobRunning: boolean
  isUploading: boolean
  inlineFailure: RoutedFailure | null
  onDismissFailure: () => void
}

const BG_SWATCHES: Array<{ id: string; label: string; bg: CanvasBackground; css?: string }> = [
  { id: 'transparent', label: 'Transparent', bg: { kind: 'transparent' } },
  { id: 'white', label: 'White', bg: { kind: 'solid', color: '#FFFFFF' }, css: '#FFFFFF' },
  { id: 'slate', label: 'Charcoal', bg: { kind: 'solid', color: '#0F172A' }, css: '#0F172A' },
  { id: 'indigo', label: 'Indigo', bg: { kind: 'solid', color: '#4F46E5' }, css: '#4F46E5' },
  { id: 'amber', label: 'Amber', bg: { kind: 'solid', color: '#F59E0B' }, css: '#F59E0B' },
  { id: 'rose', label: 'Rose', bg: { kind: 'solid', color: '#E11D48' }, css: '#E11D48' },
  { id: 'emerald', label: 'Emerald', bg: { kind: 'solid', color: '#10B981' }, css: '#10B981' },
  {
    id: 'grad-sunset',
    label: 'Sunset Gradient',
    bg: { kind: 'gradient', from: '#F97316', to: '#EC4899', angle: 135 },
    css: 'linear-gradient(135deg, #F97316, #EC4899)',
  },
  {
    id: 'grad-studio',
    label: 'Studio Indigo',
    bg: { kind: 'gradient', from: '#4F46E5', to: '#06B6D4', angle: 135 },
    css: 'linear-gradient(135deg, #4F46E5, #06B6D4)',
  },
  {
    id: 'grad-midnight',
    label: 'Midnight',
    bg: { kind: 'gradient', from: '#0F172A', to: '#312E81', angle: 160 },
    css: 'linear-gradient(160deg, #0F172A, #312E81)',
  },
]

function isSameBg(a: CanvasBackground, b: CanvasBackground): boolean {
  if (a.kind !== b.kind) return false
  if (a.kind === 'solid' && b.kind === 'solid') return a.color === b.color
  if (a.kind === 'gradient' && b.kind === 'gradient') return a.from === b.from && a.to === b.to
  return true
}

function computeAspectCrop(imgW: number, imgH: number, targetRatio: number): CropRect {
  const currentRatio = imgW / imgH
  if (currentRatio > targetRatio) {
    const newW = targetRatio / currentRatio
    return { x: (1 - newW) / 2, y: 0, width: newW, height: 1 }
  }
  const newH = currentRatio / targetRatio
  return { x: 0, y: (1 - newH) / 2, width: 1, height: newH }
}

export function InspectorPanel({
  activeTool,
  doc,
  previewAdjustments,
  onPreviewAdjustments,
  onCommitOp,
  onRunCutout,
  onRunErase,
  onRunEnhance,
  brushSize,
  onBrushSizeChange,
  hasMaskStrokes,
  onClearMask,
  isJobRunning,
  isUploading,
  inlineFailure,
  onDismissFailure,
}: InspectorPanelProps) {
  const node = doc.nodes[0]
  const [enhanceStrength, setEnhanceStrength] = useState<'standard' | 'subtle'>('standard')
  const [resizeW, setResizeW] = useState(String(doc.canvas.width))
  const [resizeH, setResizeH] = useState(String(doc.canvas.height))

  useEffect(() => {
    setResizeW(String(doc.canvas.width))
    setResizeH(String(doc.canvas.height))
  }, [doc.canvas.width, doc.canvas.height])

  if (!node) return null

  const activeAdj = {
    brightness: previewAdjustments?.brightness ?? node.adjustments.brightness,
    contrast: previewAdjustments?.contrast ?? node.adjustments.contrast,
    saturation: previewAdjustments?.saturation ?? node.adjustments.saturation,
  }

  const aiBusy = isJobRunning || isUploading
  const srcRef = doc.refs[node.refId]
  const srcW = srcRef?.width || doc.canvas.width
  const srcH = srcRef?.height || doc.canvas.height

  return (
    <aside class="inspector" aria-label="Tool settings">
      {inlineFailure && (
        <div class="inline-notice" role="alert">
          <strong>{inlineFailure.headline}</strong>
          <span>{inlineFailure.body}</span>
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            onClick={onDismissFailure}
          >
            Dismiss
          </button>
        </div>
      )}

      {activeTool === 'cutout' && (
        <>
          <div class="inspector-header">
            <h2>AI Cutout & Backdrop</h2>
            <p>Remove background in one tap and swap backdrops cleanly.</p>
          </div>

          <div class="panel-section">
            <button
              type="button"
              class="btn btn-primary btn-full"
              disabled={aiBusy}
              onClick={onRunCutout}
            >
              {isUploading ? 'Preparing upload…' : isJobRunning ? 'Removing background…' : 'Remove Background'}
            </button>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Uses 1 daily AI edit · Refunded automatically on failure
            </span>
          </div>

          <div class="panel-section">
            <span class="section-label">Replace Background (Instant · Free)</span>
            <div class="swatch-grid" role="group" aria-label="Background swatches">
              {BG_SWATCHES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  class={`swatch ${s.id === 'transparent' ? 'swatch-transparent' : ''}`}
                  style={s.css ? { background: s.css } : undefined}
                  aria-label={s.label}
                  title={s.label}
                  aria-pressed={isSameBg(doc.canvas.background, s.bg)}
                  onClick={() => onCommitOp({ type: 'setBackground', background: s.bg })}
                />
              ))}
            </div>
            <label
              htmlFor="custom-bg-color"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                fontSize: '12.5px',
                color: 'var(--text-secondary)',
                marginTop: '4px',
              }}
            >
              <span>Custom solid color</span>
              <input
                id="custom-bg-color"
                type="color"
                value={doc.canvas.background.kind === 'solid' ? doc.canvas.background.color : '#4F46E5'}
                onInput={(e) =>
                  onCommitOp({
                    type: 'setBackground',
                    background: { kind: 'solid', color: (e.currentTarget as HTMLInputElement).value },
                  })
                }
                style={{
                  width: '36px',
                  height: '28px',
                  padding: '2px',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-surface)',
                  cursor: 'pointer',
                }}
              />
            </label>
          </div>
        </>
      )}

      {activeTool === 'erase' && (
        <>
          <div class="inspector-header">
            <h2>AI Object Eraser</h2>
            <p>Paint over any unwanted object on the canvas, then apply erase.</p>
          </div>

          <div class="panel-section">
            <div class="slider-row">
              <div class="slider-head">
                <label htmlFor="erase-brush">Brush Size</label>
                <span class="tabular">{brushSize}px</span>
              </div>
              <input
                id="erase-brush"
                type="range"
                min={10}
                max={90}
                value={brushSize}
                onInput={(e) => onBrushSizeChange(Number((e.currentTarget as HTMLInputElement).value))}
              />
            </div>

            <button
              type="button"
              class="btn btn-primary btn-full"
              disabled={aiBusy || !hasMaskStrokes}
              onClick={onRunErase}
            >
              {isJobRunning ? 'Erasing object…' : 'Erase Painted Area'}
            </button>

            <button
              type="button"
              class="btn btn-secondary btn-full btn-sm"
              disabled={!hasMaskStrokes || isJobRunning}
              onClick={onClearMask}
            >
              Clear Brush Mask
            </button>
            {!hasMaskStrokes && (
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Drag directly across the photo to highlight what you want removed.
              </span>
            )}
          </div>
        </>
      )}

      {activeTool === 'enhance' && (
        <>
          <div class="inspector-header">
            <h2>AI Auto-Enhance</h2>
            <p>One-click fix for lighting, color balance, contrast, and crispness.</p>
          </div>

          <div class="panel-section">
            <span class="section-label">Strength</span>
            <div class="chip-grid" role="group" aria-label="Enhance strength">
              <button
                type="button"
                class="chip"
                aria-pressed={enhanceStrength === 'standard'}
                onClick={() => setEnhanceStrength('standard')}
              >
                Standard
              </button>
              <button
                type="button"
                class="chip"
                aria-pressed={enhanceStrength === 'subtle'}
                onClick={() => setEnhanceStrength('subtle')}
              >
                Subtle
              </button>
            </div>

            <button
              type="button"
              class="btn btn-primary btn-full"
              disabled={aiBusy}
              onClick={() => onRunEnhance(enhanceStrength)}
            >
              {isJobRunning ? 'Enhancing photo…' : 'Auto-Enhance Photo'}
            </button>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Preserves natural geometry and skin tone · 1 daily AI edit
            </span>
          </div>
        </>
      )}

      {activeTool === 'crop' && (
        <>
          <div class="inspector-header">
            <h2>Crop, Rotate & Resize</h2>
            <p>Instant local editing — unlimited and free forever.</p>
          </div>

          <div class="panel-section">
            <span class="section-label">Aspect Crop</span>
            <div class="chip-grid">
              <button
                type="button"
                class="chip"
                aria-pressed={node.crop === null && doc.canvas.width === srcW && doc.canvas.height === srcH}
                onClick={() => {
                  onCommitOp({ type: 'crop', nodeId: node.id, crop: null })
                  onCommitOp({ type: 'resizeCanvas', width: srcW, height: srcH })
                }}
              >
                Full Frame
              </button>
              <button
                type="button"
                class="chip"
                onClick={() => {
                  onCommitOp({ type: 'crop', nodeId: node.id, crop: computeAspectCrop(srcW, srcH, 16 / 9) })
                  onCommitOp({ type: 'resizeCanvas', width: 1280, height: 720 })
                  setResizeW('1280')
                  setResizeH('720')
                }}
              >
                16:9 YouTube
              </button>
              <button
                type="button"
                class="chip"
                onClick={() => {
                  onCommitOp({ type: 'crop', nodeId: node.id, crop: computeAspectCrop(srcW, srcH, 1) })
                  onCommitOp({ type: 'resizeCanvas', width: 1080, height: 1080 })
                  setResizeW('1080')
                  setResizeH('1080')
                }}
              >
                1:1 Square
              </button>
              <button
                type="button"
                class="chip"
                onClick={() => {
                  onCommitOp({ type: 'crop', nodeId: node.id, crop: computeAspectCrop(srcW, srcH, 4 / 5) })
                  onCommitOp({ type: 'resizeCanvas', width: 1080, height: 1350 })
                  setResizeW('1080')
                  setResizeH('1350')
                }}
              >
                4:5 Portrait
              </button>
              <button
                type="button"
                class="chip"
                onClick={() => {
                  onCommitOp({ type: 'crop', nodeId: node.id, crop: computeAspectCrop(srcW, srcH, 9 / 16) })
                  onCommitOp({ type: 'resizeCanvas', width: 1080, height: 1920 })
                  setResizeW('1080')
                  setResizeH('1920')
                }}
              >
                9:16 Reels
              </button>
            </div>
          </div>

          <div class="panel-section">
            <span class="section-label">Rotate & Flip</span>
            <div class="chip-grid">
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                onClick={() =>
                  onCommitOp({
                    type: 'setTransform',
                    nodeId: node.id,
                    patch: { rotation: node.transform.rotation - 90 },
                  })
                }
              >
                Rotate −90°
              </button>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                onClick={() =>
                  onCommitOp({
                    type: 'setTransform',
                    nodeId: node.id,
                    patch: { rotation: node.transform.rotation + 90 },
                  })
                }
              >
                Rotate +90°
              </button>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                onClick={() =>
                  onCommitOp({
                    type: 'setTransform',
                    nodeId: node.id,
                    patch: { flipX: !node.transform.flipX },
                  })
                }
              >
                Flip Horiz
              </button>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                onClick={() =>
                  onCommitOp({
                    type: 'setTransform',
                    nodeId: node.id,
                    patch: { flipY: !node.transform.flipY },
                  })
                }
              >
                Flip Vert
              </button>
            </div>
          </div>

          <div class="panel-section">
            <span class="section-label">Resize Canvas (px)</span>
            <div class="dim-grid">
              <div class="field-row">
                <label htmlFor="canvas-w">Width</label>
                <input
                  id="canvas-w"
                  class="text-input tabular"
                  type="number"
                  min={64}
                  max={4096}
                  value={resizeW}
                  onInput={(e) => setResizeW((e.currentTarget as HTMLInputElement).value)}
                />
              </div>
              <div class="field-row">
                <label htmlFor="canvas-h">Height</label>
                <input
                  id="canvas-h"
                  class="text-input tabular"
                  type="number"
                  min={64}
                  max={4096}
                  value={resizeH}
                  onInput={(e) => setResizeH((e.currentTarget as HTMLInputElement).value)}
                />
              </div>
            </div>
            <button
              type="button"
              class="btn btn-secondary btn-sm btn-full"
              onClick={() => {
                const w = Number.parseInt(resizeW, 10)
                const h = Number.parseInt(resizeH, 10)
                if (Number.isFinite(w) && Number.isFinite(h)) {
                  onCommitOp({ type: 'resizeCanvas', width: w, height: h })
                }
              }}
            >
              Apply Canvas Size
            </button>
          </div>
        </>
      )}

      {activeTool === 'adjust' && (
        <>
          <div class="inspector-header">
            <h2>Light & Color</h2>
            <p>Live 60fps local adjustments — unlimited and free forever.</p>
          </div>

          <div class="panel-section">
            <span class="section-label">1-Tap Look Presets</span>
            <div class="chip-grid" role="group" aria-label="Look presets">
              {LOOK_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  class="chip"
                  aria-pressed={
                    activeAdj.brightness === p.patch.brightness &&
                    activeAdj.contrast === p.patch.contrast &&
                    activeAdj.saturation === p.patch.saturation
                  }
                  onClick={() => {
                    onPreviewAdjustments(null)
                    onCommitOp({
                      type: 'setAdjustments',
                      nodeId: node.id,
                      patch: p.patch,
                    })
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div class="panel-section">
            {(
              [
                ['brightness', 'Brightness'],
                ['contrast', 'Contrast'],
                ['saturation', 'Saturation'],
              ] as const
            ).map(([key, label]) => (
              <div class="slider-row" key={key}>
                <div class="slider-head">
                  <label htmlFor={`adj-${key}`}>{label}</label>
                  <span class="tabular">
                    {activeAdj[key] > 0 ? `+${activeAdj[key]}` : activeAdj[key]}
                  </span>
                </div>
                <input
                  id={`adj-${key}`}
                  type="range"
                  min={-100}
                  max={100}
                  value={activeAdj[key]}
                  onInput={(e) => {
                    const val = Number((e.currentTarget as HTMLInputElement).value)
                    onPreviewAdjustments({ ...(previewAdjustments ?? {}), [key]: val })
                  }}
                  onChange={(e) => {
                    const val = Number((e.currentTarget as HTMLInputElement).value)
                    onPreviewAdjustments(null)
                    onCommitOp({
                      type: 'setAdjustments',
                      nodeId: node.id,
                      patch: { [key]: val },
                    })
                  }}
                />
              </div>
            ))}

            <button
              type="button"
              class="btn btn-secondary btn-sm btn-full"
              onClick={() => {
                onPreviewAdjustments(null)
                onCommitOp({ type: 'resetAdjustments', nodeId: node.id })
              }}
            >
              Reset Adjustments
            </button>
          </div>
        </>
      )}

      {activeTool === 'text' && (
        <>
          <div class="inspector-header">
            <h2>Thumbnail & Poster Text</h2>
            <p>Add bold, readable headlines for YouTube, Reels, or product promos — instant & free.</p>
          </div>

          {(() => {
            const currentText: TextOverlay = doc.textOverlay ?? {
              text: '',
              position: 'bottom',
              color: '#FFFFFF',
              strokeColor: '#0F172A',
              size: 'lg',
              uppercase: true,
            }
            const updateOverlay = (patch: Partial<TextOverlay>) => {
              const next: TextOverlay = { ...currentText, ...patch }
              onCommitOp({
                type: 'setTextOverlay',
                overlay: next.text.trim().length > 0 ? next : null,
              })
            }

            return (
              <>
                <div class="panel-section">
                  <div class="field-row">
                    <label htmlFor="overlay-text">Headline</label>
                    <input
                      id="overlay-text"
                      type="text"
                      class="text-input"
                      placeholder="e.g. 50% OFF TODAY"
                      maxLength={80}
                      value={currentText.text}
                      onInput={(e) =>
                        updateOverlay({ text: (e.currentTarget as HTMLInputElement).value })
                      }
                    />
                  </div>
                </div>

                <div class="panel-section">
                  <span class="section-label">Position</span>
                  <div class="chip-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    {(['top', 'center', 'bottom'] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        class="chip"
                        aria-pressed={currentText.position === pos}
                        onClick={() => updateOverlay({ position: pos })}
                      >
                        {pos[0].toUpperCase() + pos.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div class="panel-section">
                  <span class="section-label">Size & Style</span>
                  <div class="chip-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    {(
                      [
                        ['sm', 'Small'],
                        ['md', 'Medium'],
                        ['lg', 'Bold XL'],
                      ] as const
                    ).map(([sz, label]) => (
                      <button
                        key={sz}
                        type="button"
                        class="chip"
                        aria-pressed={currentText.size === sz}
                        onClick={() => updateOverlay({ size: sz })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div class="chip-grid">
                    <button
                      type="button"
                      class="chip"
                      aria-pressed={Boolean(currentText.strokeColor)}
                      onClick={() =>
                        updateOverlay({
                          strokeColor: currentText.strokeColor ? null : '#0F172A',
                        })
                      }
                    >
                      Outline Stroke
                    </button>
                    <button
                      type="button"
                      class="chip"
                      aria-pressed={currentText.uppercase}
                      onClick={() => updateOverlay({ uppercase: !currentText.uppercase })}
                    >
                      ALL CAPS
                    </button>
                  </div>
                </div>

                <div class="panel-section">
                  <span class="section-label">Text Color</span>
                  <div class="swatch-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
                    {TEXT_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        class="swatch"
                        style={{ background: hex }}
                        aria-label={`Text color ${hex}`}
                        aria-pressed={currentText.color === hex}
                        onClick={() => updateOverlay({ color: hex })}
                      />
                    ))}
                  </div>
                </div>

                {doc.textOverlay && (
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm btn-full"
                    onClick={() => onCommitOp({ type: 'setTextOverlay', overlay: null })}
                  >
                    Remove Text Overlay
                  </button>
                )}
              </>
            )
          })()}
        </>
      )}
    </aside>
  )
}
