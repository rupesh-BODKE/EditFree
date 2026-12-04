/**
 * EditFree Engine Seam (D7 CB1).
 * Pure, framework-free TypeScript — zero UI/Preact imports allowed.
 */
export type {
  Adjustments,
  CanvasBackground,
  CropRect,
  DocumentNode,
  EditDocument,
  EngineOperation,
  ImageNode,
  MaskedNode,
  ObjectRef,
  PendingCloudOp,
  TextOverlay,
  Transform,
} from './document/types.ts'

export { DEFAULT_ADJUSTMENTS, DEFAULT_TRANSFORM } from './document/types.ts'

export {
  applyOperation,
  beginCloudOp,
  clearCloudOp,
  createDocument,
} from './operations/index.ts'

export {
  commitOperation,
  createHistory,
  deserializeHistory,
  redoHistory,
  serializeHistory,
  undoHistory,
  updatePendingInHistory,
  type HistoryState,
  type SerializedSession,
} from './history/index.ts'
