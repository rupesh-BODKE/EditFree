export interface Transform {
  x: number
  y: number
  scale: number
  rotation: number // degrees (0, 90, 180, 270 or arbitrary)
  flipX: boolean
  flipY: boolean
}

export interface CropRect {
  x: number // normalized 0..1
  y: number // normalized 0..1
  width: number // normalized 0..1
  height: number // normalized 0..1
}

export interface Adjustments {
  brightness: number // -100..100 (0 = neutral)
  contrast: number // -100..100 (0 = neutral)
  saturation: number // -100..100 (0 = neutral)
}

export type CanvasBackground =
  | { kind: 'transparent' }
  | { kind: 'solid'; color: string }
  | { kind: 'gradient'; from: string; to: string; angle: number }

export interface ObjectRef {
  refId: string
  objectKey?: string
  width: number
  height: number
  contentType: string
  expiresAt?: string
}

export interface BaseNode {
  id: string
  refId: string
  transform: Transform
  crop: CropRect | null
  adjustments: Adjustments
}

export interface ImageNode extends BaseNode {
  kind: 'image'
}

export interface MaskedNode extends BaseNode {
  kind: 'masked'
  maskRefId: string
}

export type DocumentNode = ImageNode | MaskedNode

export interface PendingCloudOp {
  opToken: string
  nodeId: string
  intent: 'removeBackground' | 'eraseObject' | 'enhance'
  startedAt: string
}

export interface TextOverlay {
  text: string
  position: 'top' | 'center' | 'bottom'
  color: string
  strokeColor: string | null
  size: 'sm' | 'md' | 'lg'
  uppercase: boolean
}

export interface EditDocument {
  version: 1
  name: string
  canvas: {
    width: number
    height: number
    background: CanvasBackground
  }
  nodes: DocumentNode[]
  textOverlay?: TextOverlay | null
  refs: Record<string, ObjectRef>
  pending: Record<string, PendingCloudOp>
}

export type EngineOperation =
  | { type: 'setTransform'; nodeId: string; patch: Partial<Transform> }
  | { type: 'setAdjustments'; nodeId: string; patch: Partial<Adjustments> }
  | { type: 'resetAdjustments'; nodeId: string }
  | { type: 'crop'; nodeId: string; crop: CropRect | null }
  | { type: 'resizeCanvas'; width: number; height: number }
  | { type: 'setBackground'; background: CanvasBackground }
  | { type: 'setTextOverlay'; overlay: TextOverlay | null }
  | { type: 'applyCutout'; nodeId: string; resultRef: ObjectRef; isMask?: boolean }
  | { type: 'applyErase'; nodeId: string; resultRef: ObjectRef }
  | { type: 'applyEnhance'; nodeId: string; resultRef: ObjectRef }

export const DEFAULT_TRANSFORM: Transform = {
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  flipX: false,
  flipY: false,
}

export const DEFAULT_ADJUSTMENTS: Adjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val))
}
