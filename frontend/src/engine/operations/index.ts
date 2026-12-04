import {
  clamp,
  DEFAULT_ADJUSTMENTS,
  DEFAULT_TRANSFORM,
  type DocumentNode,
  type EditDocument,
  type EngineOperation,
  type ObjectRef,
  type PendingCloudOp,
} from '../document/types.ts'

export function createDocument(params: {
  name: string
  initialRef: ObjectRef
}): EditDocument {
  const { name, initialRef } = params
  return {
    version: 1,
    name,
    canvas: {
      width: initialRef.width,
      height: initialRef.height,
      background: { kind: 'transparent' },
    },
    nodes: [
      {
        id: 'node_main',
        kind: 'image',
        refId: initialRef.refId,
        transform: { ...DEFAULT_TRANSFORM },
        crop: null,
        adjustments: { ...DEFAULT_ADJUSTMENTS },
      },
    ],
    refs: {
      [initialRef.refId]: { ...initialRef },
    },
    pending: {},
  }
}

function updateNode(
  nodes: DocumentNode[],
  nodeId: string,
  updater: (node: DocumentNode) => DocumentNode,
): DocumentNode[] {
  return nodes.map((n) => (n.id === nodeId ? updater(n) : n))
}

/**
 * Pure, deterministic document transformation (D7 EN2).
 * Same document + same operation always yields an identical new document.
 */
export function applyOperation(doc: EditDocument, op: EngineOperation): EditDocument {
  switch (op.type) {
    case 'setTransform':
      return {
        ...doc,
        nodes: updateNode(doc.nodes, op.nodeId, (node) => ({
          ...node,
          transform: {
            ...node.transform,
            ...op.patch,
            scale: clamp(op.patch.scale ?? node.transform.scale, 0.1, 5),
            rotation: ((op.patch.rotation ?? node.transform.rotation) % 360 + 360) % 360,
          },
        })),
      }

    case 'setAdjustments':
      return {
        ...doc,
        nodes: updateNode(doc.nodes, op.nodeId, (node) => ({
          ...node,
          adjustments: {
            brightness: clamp(op.patch.brightness ?? node.adjustments.brightness, -100, 100),
            contrast: clamp(op.patch.contrast ?? node.adjustments.contrast, -100, 100),
            saturation: clamp(op.patch.saturation ?? node.adjustments.saturation, -100, 100),
          },
        })),
      }

    case 'resetAdjustments':
      return {
        ...doc,
        nodes: updateNode(doc.nodes, op.nodeId, (node) => ({
          ...node,
          adjustments: { ...DEFAULT_ADJUSTMENTS },
        })),
      }

    case 'crop': {
      const normalized = op.crop
        ? {
            x: clamp(op.crop.x, 0, 0.95),
            y: clamp(op.crop.y, 0, 0.95),
            width: clamp(op.crop.width, 0.05, 1),
            height: clamp(op.crop.height, 0.05, 1),
          }
        : null
      return {
        ...doc,
        nodes: updateNode(doc.nodes, op.nodeId, (node) => ({
          ...node,
          crop: normalized,
        })),
      }
    }

    case 'resizeCanvas': {
      const width = clamp(Math.round(op.width), 64, 4096)
      const height = clamp(Math.round(op.height), 64, 4096)
      return {
        ...doc,
        canvas: {
          ...doc.canvas,
          width,
          height,
        },
      }
    }

    case 'setBackground':
      return {
        ...doc,
        canvas: {
          ...doc.canvas,
          background: op.background,
        },
      }

    case 'setTextOverlay':
      return {
        ...doc,
        textOverlay: op.overlay && op.overlay.text.trim().length > 0 ? { ...op.overlay } : null,
      }

    case 'applyCutout': {
      const nextRefs = {
        ...doc.refs,
        [op.resultRef.refId]: { ...op.resultRef },
      }
      return {
        ...doc,
        refs: nextRefs,
        nodes: updateNode(doc.nodes, op.nodeId, (node) =>
          op.isMask
            ? {
                ...node,
                kind: 'masked',
                maskRefId: op.resultRef.refId,
              }
            : {
                id: node.id,
                kind: 'image',
                refId: op.resultRef.refId,
                transform: { ...node.transform },
                crop: node.crop ? { ...node.crop } : null,
                adjustments: { ...node.adjustments },
              },
        ),
      }
    }

    case 'applyErase':
    case 'applyEnhance': {
      const nextRefs = {
        ...doc.refs,
        [op.resultRef.refId]: { ...op.resultRef },
      }
      return {
        ...doc,
        refs: nextRefs,
        nodes: updateNode(doc.nodes, op.nodeId, (node) => ({
          id: node.id,
          kind: 'image',
          refId: op.resultRef.refId,
          transform: { ...node.transform },
          crop: node.crop ? { ...node.crop } : null,
          adjustments: { ...node.adjustments },
        })),
      }
    }
  }
}

export function beginCloudOp(doc: EditDocument, pendingOp: PendingCloudOp): EditDocument {
  return {
    ...doc,
    pending: {
      ...doc.pending,
      [pendingOp.opToken]: pendingOp,
    },
  }
}

export function clearCloudOp(doc: EditDocument, opToken: string): EditDocument {
  const nextPending = { ...doc.pending }
  delete nextPending[opToken]
  return {
    ...doc,
    pending: nextPending,
  }
}
