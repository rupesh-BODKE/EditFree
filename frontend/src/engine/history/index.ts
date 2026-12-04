import type { EditDocument, EngineOperation } from '../document/types.ts'
import { applyOperation } from '../operations/index.ts'

export interface HistoryState {
  baseDocument: EditDocument
  undoStack: EngineOperation[]
  redoStack: EngineOperation[]
  current: EditDocument
  checkpoints: Map<number, EditDocument>
}

const CHECKPOINT_INTERVAL = 15

/**
 * Operation-replay Undo/Redo with periodic checkpoints (D7 §10).
 * Cloud-result operations retain refs in the document, so undo + redo
 * re-applies instantly without touching server quota (UR1).
 */
export function createHistory(baseDocument: EditDocument): HistoryState {
  const checkpoints = new Map<number, EditDocument>()
  checkpoints.set(0, baseDocument)
  return {
    baseDocument,
    undoStack: [],
    redoStack: [],
    current: baseDocument,
    checkpoints,
  }
}

export function commitOperation(history: HistoryState, op: EngineOperation): HistoryState {
  const nextDoc = applyOperation(history.current, op)
  const nextUndo = [...history.undoStack, op]
  const nextCheckpoints = new Map(history.checkpoints)
  if (nextUndo.length % CHECKPOINT_INTERVAL === 0) {
    nextCheckpoints.set(nextUndo.length, nextDoc)
  }
  return {
    baseDocument: history.baseDocument,
    undoStack: nextUndo,
    redoStack: [],
    current: nextDoc,
    checkpoints: nextCheckpoints,
  }
}

function replayTo(history: HistoryState, targetLen: number): EditDocument {
  let startIdx = 0
  let doc = history.baseDocument
  for (const [idx, cpDoc] of history.checkpoints.entries()) {
    if (idx <= targetLen && idx >= startIdx) {
      startIdx = idx
      doc = cpDoc
    }
  }
  for (let i = startIdx; i < targetLen; i++) {
    doc = applyOperation(doc, history.undoStack[i])
  }
  // Preserve active pending cloud indicators across history navigation
  return {
    ...doc,
    pending: history.current.pending,
  }
}

export function undoHistory(history: HistoryState): HistoryState {
  if (history.undoStack.length === 0) return history
  const popped = history.undoStack[history.undoStack.length - 1]
  const nextUndo = history.undoStack.slice(0, -1)
  const nextDoc = replayTo(history, nextUndo.length)
  return {
    ...history,
    undoStack: nextUndo,
    redoStack: [popped, ...history.redoStack],
    current: nextDoc,
  }
}

export function redoHistory(history: HistoryState): HistoryState {
  if (history.redoStack.length === 0) return history
  const [nextOp, ...restRedo] = history.redoStack
  const nextDoc = applyOperation(history.current, nextOp)
  return {
    ...history,
    undoStack: [...history.undoStack, nextOp],
    redoStack: restRedo,
    current: nextDoc,
  }
}

export function updatePendingInHistory(
  history: HistoryState,
  updater: (doc: EditDocument) => EditDocument,
): HistoryState {
  return {
    ...history,
    current: updater(history.current),
  }
}

export interface SerializedSession {
  version: 1
  baseDocument: EditDocument
  undoStack: EngineOperation[]
  redoStack: EngineOperation[]
}

export function serializeHistory(history: HistoryState): SerializedSession {
  // Never serialize pending transient flags or pixels (D7 EN1 / CB5)
  return {
    version: 1,
    baseDocument: { ...history.baseDocument, pending: {} },
    undoStack: history.undoStack,
    redoStack: history.redoStack,
  }
}

export function deserializeHistory(data: SerializedSession): HistoryState {
  let state = createHistory({ ...data.baseDocument, pending: {} })
  for (const op of data.undoStack) {
    state = commitOperation(state, op)
  }
  return {
    ...state,
    redoStack: data.redoStack ?? [],
  }
}
