import { useCallback, useEffect, useRef, useState } from 'preact/hooks'
import {
  loadSavedLocale,
  saveLocale,
  STRINGS,
  type Locale,
} from './lib/i18n.ts'
import {
  LANDING_INTENTS,
  resolveLandingIntent,
  type LandingIntent,
} from './lib/routes.ts'
import {
  beginCloudOp,
  clearCloudOp,
  commitOperation,
  createDocument,
  createHistory,
  deserializeHistory,
  redoHistory,
  serializeHistory,
  undoHistory,
  updatePendingInHistory,
  type Adjustments,
  type EditDocument,
  type EngineOperation,
  type HistoryState,
  type ObjectRef,
} from './engine/index.ts'
import { exportDocument, type ExportFormat, type ExportPreset } from './processing/export/index.ts'
import {
  createSampleImage,
  loadImageElement,
  preprocessFile,
  SAMPLE_PRESETS,
} from './processing/preprocess/index.ts'
import { apiClient } from './services/api/client.ts'
import type {
  AiOperation,
  ProjectResource,
  QuotaResource,
  ReferralStatsResource,
  SessionResource,
} from './services/api/types.ts'
import { fetchBytesAsBlob, uploadBytesWithProgress } from './services/bytes/index.ts'
import { routeApiFailure, type RoutedFailure } from './services/failureRouter.ts'
import {
  clearRecoverySnapshot,
  loadRecoverySnapshot,
  loadStoredToken,
  saveRecoverySnapshot,
  saveStoredToken,
  type RecoverySnapshot,
} from './services/persist/index.ts'
import { CanvasStage, type ActiveJobBanner } from './ui/editor/CanvasStage.tsx'
import { InspectorPanel, type ActiveTool } from './ui/editor/InspectorPanel.tsx'
import {
  AccountDialog,
  ExportDialog,
  HistoryDialog,
  LimitDialog,
  ShareDialog,
  ShortcutsDialog,
} from './ui/scenes/Dialogs.tsx'
import {
  IconAdjust,
  IconCrop,
  IconCutout,
  IconEnhance,
  IconErase,
  IconExport,
  IconHistory,
  IconRedo,
  IconText,
  IconTrash,
  IconUndo,
  IconUpload,
  IconUser,
} from './ui/shared/Icons.tsx'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface ToastItem {
  id: string
  message: string
  tone: 'default' | 'success' | 'error'
}

type OpenDialog =
  | null
  | 'export'
  | 'share'
  | 'limit'
  | 'account'
  | 'history'
  | 'shortcuts'

function makeId(prefix: string): string {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  return `${prefix}_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`
}

export function App() {
  const [session, setSession] = useState<SessionResource | null>(null)
  const [quota, setQuota] = useState<QuotaResource | null>(null)
  const [history, setHistory] = useState<HistoryState | null>(null)
  const [bitmaps, setBitmaps] = useState<Map<string, HTMLImageElement>>(() => new Map())
  const [originalRefId, setOriginalRefId] = useState<string | null>(null)
  const [landingIntent, setLandingIntent] = useState<LandingIntent>(() =>
    resolveLandingIntent(window.location.pathname),
  )
  const [activeTool, setActiveTool] = useState<ActiveTool>(() =>
    resolveLandingIntent(window.location.pathname).defaultTool,
  )
  const [batchFiles, setBatchFiles] = useState<File[]>([])
  const [batchIndex, setBatchIndex] = useState(0)
  const [locale, setLocale] = useState<Locale>(() => loadSavedLocale())
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const t = STRINGS[locale]
  const [previewAdjustments, setPreviewAdjustments] = useState<Partial<Adjustments> | null>(null)
  const [brushSize, setBrushSize] = useState(32)
  const [hasMaskStrokes, setHasMaskStrokes] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [activeJob, setActiveJob] = useState<ActiveJobBanner | null>(null)
  const [inlineFailure, setInlineFailure] = useState<RoutedFailure | null>(null)
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const [lastExportFilename, setLastExportFilename] = useState('')
  const [exporting, setExporting] = useState(false)
  const [draggingFile, setDraggingFile] = useState(false)
  const [projects, setProjects] = useState<ProjectResource[]>([])
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [referralStats, setReferralStats] = useState<ReferralStatsResource | null>(null)
  const [recoveryCandidate, setRecoveryCandidate] = useState<RecoverySnapshot | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const pendingRefCodeRef = useRef<string | undefined>(undefined)
  const bootstrapPromiseRef = useRef<Promise<void> | null>(null)
  const blobCacheRef = useRef<Map<string, { blob: Blob; contentType: 'image/png' | 'image/jpeg' | 'image/webp' }>>(
    new Map(),
  )
  const pollCancelRef = useRef(false)

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'default') => {
    const id = makeId('toast')
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3800)
  }, [])

  // Bootstrap anonymous or existing session on mount (single-flight + silent force-mint recovery)
  const bootstrapSession = useCallback(
    async (forceMint = false) => {
      if (bootstrapPromiseRef.current && !forceMint) {
        await bootstrapPromiseRef.current
        return
      }

      const task = (async () => {
        const params = new URLSearchParams(window.location.search)
        const refParam = params.get('ref')?.trim()
        if (refParam && /^EF[0-9A-Za-z]{4,12}$/i.test(refParam)) {
          pendingRefCodeRef.current = refParam.toUpperCase()
          params.delete('ref')
          const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`
          window.history.replaceState({}, '', cleanUrl)
        }

        if (!forceMint) {
          const savedToken = loadStoredToken()
          if (savedToken) {
            apiClient.setToken(savedToken)
            const current = await apiClient.getCurrentSession()
            if (current.ok) {
              setSession(current.data.session)
              setQuota(current.data.quota)
              return
            }
          }
        }

        apiClient.setToken(null)
        saveStoredToken(null)
        const minted = await apiClient.mintAnonymous(pendingRefCodeRef.current)
        if (minted.ok) {
          apiClient.setToken(minted.data.token)
          saveStoredToken(minted.data.token)
          setSession(minted.data.session)
          setQuota(minted.data.quota)
          if ((minted.data.quota.bonusEditsToday ?? 0) > 0) {
            pushToast(
              `Welcome! Invite bonus unlocked: +${minted.data.quota.bonusEditsToday} extra AI edits today.`,
              'success',
            )
          }
        }
      })()

      bootstrapPromiseRef.current = task
      try {
        await task
      } finally {
        if (bootstrapPromiseRef.current === task) {
          bootstrapPromiseRef.current = null
        }
      }
    },
    [pushToast],
  )

  useEffect(() => {
    void bootstrapSession()
    const snap = loadRecoverySnapshot()
    if (snap && snap.session.baseDocument.nodes.length > 0) {
      setRecoveryCandidate(snap)
    }
  }, [bootstrapSession])

  // Debounced recovery snapshot save (D7 §13 PS1 — references + history only, NEVER pixels)
  useEffect(() => {
    if (!history) return
    const timer = window.setTimeout(() => {
      saveRecoverySnapshot(serializeHistory(history))
    }, 500)
    return () => window.clearTimeout(timer)
  }, [history])

  // Refresh quota when returning to an idle tab across midnight IST (D6 C-F4)
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible' && apiClient.getToken()) {
        void apiClient.getQuota().then((res) => {
          if (res.ok) setQuota(res.data.quota)
        })
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const clearMaskCanvas = useCallback(() => {
    const c = maskCanvasRef.current
    if (c) {
      const ctx = c.getContext('2d')
      ctx?.clearRect(0, 0, c.width, c.height)
    }
    setHasMaskStrokes(false)
  }, [])

  const uploadBlobToServer = useCallback(
    async (
      blob: Blob,
      contentType: 'image/png' | 'image/jpeg' | 'image/webp',
      trackProgress: boolean,
    ): Promise<string | null> => {
      if (bootstrapPromiseRef.current || !apiClient.getToken()) {
        await bootstrapSession(false)
      }
      let slot = await apiClient.requestUploadSlot({
        contentType,
        contentBytes: blob.size,
      })
      // If stored token expired or server restarted, silently re-mint & retry once
      if (!slot.ok && (slot.error.code === 'AUTH_REQUIRED' || slot.error.code === 'AUTH_INVALID')) {
        await bootstrapSession(true)
        slot = await apiClient.requestUploadSlot({
          contentType,
          contentBytes: blob.size,
        })
      }
      if (!slot.ok) {
        const routed = routeApiFailure(slot.error)
        setInlineFailure(routed)
        return null
      }

      try {
        if (trackProgress) setUploadProgress(0.05)
        await uploadBytesWithProgress({
          putUrl: slot.data.putUrl,
          blob,
          contentType,
          onProgress: (f) => {
            if (trackProgress) setUploadProgress(f)
          },
        })
        if (trackProgress) {
          window.setTimeout(() => setUploadProgress(null), 350)
        }
        return slot.data.uploadKey
      } catch {
        if (trackProgress) setUploadProgress(null)
        setInlineFailure({
          scene: 'inline-notice',
          headline: 'Upload did not finish',
          body: 'Your photo is safe locally — local editing works now, and AI tools will retry the upload automatically.',
          retryable: true,
        })
        return null
      }
    },
    [bootstrapSession],
  )

  const handleOpenFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        pushToast('Please choose a PNG, JPEG, or WebP image.', 'error')
        return
      }
      setInlineFailure(null)
      setRecoveryCandidate(null)
      clearMaskCanvas()

      try {
        const pre = await preprocessFile(file)
        const refId = makeId('ref')
        const initialRef: ObjectRef = {
          refId,
          width: pre.width,
          height: pre.height,
          contentType: pre.contentType,
        }

        const doc = createDocument({ name: pre.name, initialRef })
        const nextBitmaps = new Map<string, HTMLImageElement>()
        nextBitmaps.set(refId, pre.bitmap)
        blobCacheRef.current.set(refId, { blob: pre.blob, contentType: pre.contentType })

        setBitmaps(nextBitmaps)
        setOriginalRefId(refId)
        setHistory(createHistory(doc))
        setActiveTool(landingIntent.defaultTool)
        apiClient.sendTelemetry('image_loaded', { width: pre.width, height: pre.height })

        // Background pre-upload to storage slot so AI tools are instant when clicked
        const uploadedKey = await uploadBlobToServer(pre.blob, pre.contentType, true)
        if (uploadedKey) {
          setHistory((prev) => {
            if (!prev) return prev
            const patchRef = (d: EditDocument): EditDocument => ({
              ...d,
              refs: {
                ...d.refs,
                [refId]: { ...d.refs[refId], objectKey: uploadedKey },
              },
            })
            return {
              ...prev,
              baseDocument: patchRef(prev.baseDocument),
              current: patchRef(prev.current),
            }
          })
        }
      } catch {
        pushToast('Could not read that image file. Try PNG, JPEG, or WebP.', 'error')
      }
    },
    [clearMaskCanvas, landingIntent.defaultTool, pushToast, uploadBlobToServer],
  )

  const handleOpenFiles = useCallback(
    async (files: FileList | File[]) => {
      const images = Array.from(files).filter((f) => f.type.startsWith('image/'))
      if (images.length === 0) {
        pushToast('Please choose PNG, JPEG, or WebP image files.', 'error')
        return
      }
      if (images.length > 1) {
        setBatchFiles(images)
        setBatchIndex(0)
        pushToast(`Queued ${images.length} photos — edit & switch cleanly from the top bar.`, 'default')
      } else {
        setBatchFiles([])
        setBatchIndex(0)
      }
      await handleOpenFile(images[0])
    },
    [handleOpenFile, pushToast],
  )

  const navigateLandingIntent = useCallback((intent: LandingIntent) => {
    setLandingIntent(intent)
    setActiveTool(intent.defaultTool)
    if (window.location.pathname !== intent.path) {
      window.history.pushState({}, '', intent.path)
    }
  }, [])

  // Keep <title> and meta description in sync with active SEO landing route
  useEffect(() => {
    document.title = landingIntent.title
    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', landingIntent.description)
  }, [landingIntent])

  useEffect(() => {
    const onPopState = () => {
      const next = resolveLandingIntent(window.location.pathname)
      setLandingIntent(next)
      setActiveTool(next.defaultTool)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Instant Ctrl/Cmd+V clipboard image paste (works on landing & editor)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const pasted = items[i].getAsFile()
          if (pasted) {
            e.preventDefault()
            void handleOpenFiles([pasted])
            pushToast('Pasted image from clipboard!', 'success')
          }
          break
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [handleOpenFiles, pushToast])

  // Capture PWA beforeinstallprompt so mobile/desktop users can install EditFree in 1 tap
  useEffect(() => {
    const onInstallPrompt = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onInstallPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onInstallPrompt)
  }, [])

  const toggleLocale = useCallback(() => {
    setLocale((prev) => {
      const next: Locale = prev === 'en' ? 'hi' : 'en'
      saveLocale(next)
      return next
    })
  }, [])

  const handleInstallApp = useCallback(async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') {
      pushToast('EditFree installed — works offline for local tools!', 'success')
    }
    setInstallPrompt(null)
  }, [installPrompt, pushToast])

  const handleLoadSample = useCallback(
    async (presetId: string) => {
      const file = await createSampleImage(presetId)
      await handleOpenFile(file)
    },
    [handleOpenFile],
  )

  const handleCommitOp = useCallback((op: EngineOperation) => {
    setHistory((prev) => (prev ? commitOperation(prev, op) : prev))
  }, [])

  const handleUndo = useCallback(() => {
    setPreviewAdjustments(null)
    setHistory((prev) => (prev ? undoHistory(prev) : prev))
  }, [])

  const handleRedo = useCallback(() => {
    setPreviewAdjustments(null)
    setHistory((prev) => (prev ? redoHistory(prev) : prev))
  }, [])

  const runAiOperation = useCallback(
    async (operation: AiOperation, extraParams: Record<string, unknown> = {}) => {
      if (!history || activeJob) return
      const node = history.current.nodes[0]
      if (!node) return
      setInlineFailure(null)

      const currentRef = history.current.refs[node.refId]
      let inputKey = currentRef?.objectKey

      // Ensure active ref is uploaded to storage (handles expired or offline-started images)
      if (!inputKey) {
        const cached = blobCacheRef.current.get(node.refId)
        if (!cached) {
          pushToast('Please re-upload the image to run cloud AI tools.', 'error')
          return
        }
        inputKey = (await uploadBlobToServer(cached.blob, cached.contentType, true)) ?? undefined
        if (!inputKey) return
        const verifiedKey = inputKey
        setHistory((prev) =>
          prev
            ? {
                ...prev,
                current: {
                  ...prev.current,
                  refs: {
                    ...prev.current.refs,
                    [node.refId]: { ...prev.current.refs[node.refId], objectKey: verifiedKey },
                  },
                },
              }
            : prev,
        )
      }

      // If eraseObject, export the painted brush overlay as PNG and upload it as regionKey
      const params: Record<string, unknown> = { ...extraParams }
      if (operation === 'eraseObject') {
        const overlay = maskCanvasRef.current
        if (!overlay) return
        const maskBlob = await new Promise<Blob | null>((resolve) =>
          overlay.toBlob((b) => resolve(b), 'image/png'),
        )
        if (!maskBlob) return
        const regionKey = await uploadBlobToServer(maskBlob, 'image/png', false)
        if (!regionKey) return
        params.regionKey = regionKey
      }

      const opToken = makeId('op')
      const idempotencyKey = makeId('idem')

      const submitted = await apiClient.submitJob({
        operation,
        inputKey,
        params,
        idempotencyKey,
      })

      if (!submitted.ok) {
        if (submitted.error.code === 'QUOTA_EXCEEDED') {
          const q = submitted.error.details?.quota as QuotaResource | undefined
          if (q) setQuota(q)
          setOpenDialog('limit')
          return
        }
        const routed = routeApiFailure(submitted.error)
        if (routed.scene === 'toast') pushToast(routed.headline, 'error')
        else setInlineFailure(routed)
        return
      }

      setQuota(submitted.data.quota)
      const jobId = submitted.data.job.jobId
      setActiveJob({
        jobId,
        operation,
        progressHint: submitted.data.job.progressHint ?? 'queued',
      })
      setHistory((prev) =>
        prev
          ? updatePendingInHistory(prev, (d) =>
              beginCloudOp(d, {
                opToken,
                nodeId: node.id,
                intent: operation,
                startedAt: new Date().toISOString(),
              }),
            )
          : prev,
      )

      // Visibility-aware poll loop honoring server minPollIntervalMs (D7 §12.3)
      pollCancelRef.current = false
      let pollDelay = Math.max(250, submitted.data.job.minPollIntervalMs)

      while (!pollCancelRef.current) {
        await new Promise((r) => window.setTimeout(r, pollDelay))
        if (pollCancelRef.current) break

        // Pause polling while tab is backgrounded
        if (document.visibilityState === 'hidden') {
          await new Promise<void>((resolve) => {
            const onVis = () => {
              if (document.visibilityState === 'visible') {
                document.removeEventListener('visibilitychange', onVis)
                resolve()
              }
            }
            document.addEventListener('visibilitychange', onVis)
          })
        }

        const polled = await apiClient.pollJob(jobId)
        if (!polled.ok) {
          const routed = routeApiFailure(polled.error)
          setInlineFailure(routed)
          break
        }

        setQuota(polled.data.quota)
        const j = polled.data.job
        pollDelay = Math.max(250, j.minPollIntervalMs)

        if (j.state === 'SUCCEEDED' && j.resultUrl) {
          try {
            const resultBlob = await fetchBytesAsBlob(j.resultUrl)
            const resultBitmap = await loadImageElement(resultBlob)
            const resultRefId = makeId('ref')
            const resultRef: ObjectRef = {
              refId: resultRefId,
              objectKey: j.resultKey,
              width: resultBitmap.naturalWidth,
              height: resultBitmap.naturalHeight,
              contentType: 'image/png',
            }

            blobCacheRef.current.set(resultRefId, { blob: resultBlob, contentType: 'image/png' })
            setBitmaps((prev) => {
              const next = new Map(prev)
              next.set(resultRefId, resultBitmap)
              return next
            })

            const op: EngineOperation =
              operation === 'removeBackground'
                ? { type: 'applyCutout', nodeId: node.id, resultRef }
                : operation === 'eraseObject'
                  ? { type: 'applyErase', nodeId: node.id, resultRef }
                  : { type: 'applyEnhance', nodeId: node.id, resultRef }

            setHistory((prev) => {
              if (!prev) return prev
              const cleared = updatePendingInHistory(prev, (d) => clearCloudOp(d, opToken))
              return commitOperation(cleared, op)
            })

            if (operation === 'eraseObject') clearMaskCanvas()
            pushToast(
              operation === 'removeBackground'
                ? 'Background removed cleanly!'
                : operation === 'eraseObject'
                  ? 'Object erased!'
                  : 'Photo auto-enhanced!',
              'success',
            )
            apiClient.sendTelemetry('ai_job_succeeded', { operation })
          } catch {
            setInlineFailure({
              scene: 'inline-notice',
              headline: 'Could not download processed image',
              body: 'Your original photo is intact. Please retry.',
              retryable: true,
            })
          }
          break
        }

        if (j.state === 'FAILED' || j.state === 'CANCELLED') {
          if (j.state === 'FAILED') {
            setInlineFailure({
              scene: 'inline-notice',
              headline: 'AI processing failed — edit refunded',
              body: 'Your work is safe and your daily AI edit has been automatically refunded.',
              retryable: true,
            })
          }
          break
        }

        setActiveJob({
          jobId,
          operation,
          progressHint: j.progressHint ?? 'processing',
        })
      }

      setActiveJob(null)
      setHistory((prev) =>
        prev ? updatePendingInHistory(prev, (d) => clearCloudOp(d, opToken)) : prev,
      )
    },
    [activeJob, clearMaskCanvas, history, pushToast, uploadBlobToServer],
  )

  const handleCancelJob = useCallback(
    async (jobId: string) => {
      pollCancelRef.current = true
      const res = await apiClient.cancelJob(jobId)
      if (res.ok) {
        setQuota(res.data.quota)
        pushToast('Cancelled — AI edit refunded.', 'default')
      }
      setActiveJob(null)
    },
    [pushToast],
  )

  const handleExport = useCallback(
    async (preset: ExportPreset, format: ExportFormat, quality: number) => {
      if (!history) return
      setExporting(true)
      try {
        const res = await exportDocument({
          doc: history.current,
          bitmaps,
          preset,
          format,
          quality,
        })
        const url = URL.createObjectURL(res.blob)
        const a = document.createElement('a')
        a.href = url
        a.download = res.filename
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)

        setLastExportFilename(res.filename)
        setOpenDialog('share')
        void apiClient.getReferralStats().then((r) => {
          if (r.ok) {
            setReferralStats(r.data.referral)
            setQuota(r.data.quota)
          }
        })
        apiClient.sendTelemetry('export_completed', {
          preset: preset.id,
          format,
          width: res.width,
          height: res.height,
        })
      } catch {
        pushToast('Export failed. Please try again.', 'error')
      } finally {
        setExporting(false)
      }
    },
    [bitmaps, history, pushToast],
  )

  const handleCopyExportToClipboard = useCallback(
    async (preset: ExportPreset) => {
      if (!history) return
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        pushToast('Clipboard image copy is not supported in this browser — use Download.', 'error')
        return
      }
      setExporting(true)
      try {
        const res = await exportDocument({
          doc: history.current,
          bitmaps,
          preset,
          format: 'image/png',
          quality: 1,
        })
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': res.blob })])
        setOpenDialog(null)
        pushToast(`Copied ${res.width}×${res.height} PNG to clipboard!`, 'success')
        apiClient.sendTelemetry('export_copied_clipboard', { preset: preset.id })
      } catch {
        pushToast('Could not write image to clipboard. Try Download instead.', 'error')
      } finally {
        setExporting(false)
      }
    },
    [bitmaps, history, pushToast],
  )

  const handleSaveProject = useCallback(async () => {
    if (!history) return
    if (session?.identityKind !== 'account') {
      setOpenDialog('account')
      pushToast('Create a free account to save 7-day project history.', 'default')
      return
    }

    const doc = history.current
    const objectKeys: Array<{ role: string; objectKey: string }> = []
    for (const [refId, ref] of Object.entries(doc.refs)) {
      let key = ref.objectKey
      if (!key) {
        const cached = blobCacheRef.current.get(refId)
        if (cached) {
          key = (await uploadBlobToServer(cached.blob, cached.contentType, false)) ?? undefined
        }
      }
      if (key) {
        objectKeys.push({ role: refId, objectKey: key })
      }
    }

    const res = await apiClient.saveProject({
      name: doc.name,
      composition: {
        document: { ...doc, pending: {} },
      },
      objectKeys,
    })

    if (!res.ok) {
      if (res.error.code === 'ACCOUNT_REQUIRED') {
        setOpenDialog('account')
        return
      }
      pushToast('Could not save project right now.', 'error')
      return
    }
    pushToast('Saved to 7-day project history!', 'success')
  }, [history, pushToast, session?.identityKind, uploadBlobToServer])

  const loadProjectsList = useCallback(async () => {
    if (session?.identityKind !== 'account') return
    setLoadingProjects(true)
    const res = await apiClient.listProjects()
    setLoadingProjects(false)
    if (res.ok) {
      setProjects(res.data.items)
    }
  }, [session?.identityKind])

  const handleOpenHistory = useCallback(() => {
    setOpenDialog('history')
    void loadProjectsList()
  }, [loadProjectsList])

  const handleReopenProject = useCallback(
    async (projectId: string) => {
      const res = await apiClient.openProject(projectId)
      if (!res.ok) {
        pushToast('Project has expired or was deleted.', 'error')
        return
      }
      const proj = res.data.project
      const savedDoc = proj.composition?.document as EditDocument | undefined
      if (!savedDoc) {
        pushToast('Saved project format unreadable.', 'error')
        return
      }

      const nextBitmaps = new Map<string, HTMLImageElement>()
      const updatedRefs = { ...savedDoc.refs }

      for (const obj of proj.objects) {
        try {
          const blob = await fetchBytesAsBlob(obj.getUrl)
          const img = await loadImageElement(blob)
          nextBitmaps.set(obj.role, img)
          blobCacheRef.current.set(obj.role, {
            blob,
            contentType: blob.type === 'image/jpeg' ? 'image/jpeg' : 'image/png',
          })
          if (updatedRefs[obj.role]) {
            updatedRefs[obj.role] = { ...updatedRefs[obj.role], objectKey: obj.objectKey }
          }
        } catch {
          // Skip missing asset gracefully
        }
      }

      const restoredDoc: EditDocument = { ...savedDoc, refs: updatedRefs, pending: {} }
      setBitmaps(nextBitmaps)
      setOriginalRefId(restoredDoc.nodes[0]?.refId ?? null)
      setHistory(createHistory(restoredDoc))
      setOpenDialog(null)
      pushToast(`Opened "${proj.name}" — 7-day window renewed.`, 'success')
    },
    [pushToast],
  )

  const handleDeleteProject = useCallback(
    async (projectId: string) => {
      const res = await apiClient.deleteProject(projectId)
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.projectId !== projectId))
        pushToast('Project permanently deleted.', 'default')
      }
    },
    [pushToast],
  )

  const handleDeleteSessionData = useCallback(async () => {
    await apiClient.deleteSessionContent()
    clearRecoverySnapshot()
    blobCacheRef.current.clear()
    setBitmaps(new Map())
    setHistory(null)
    setOriginalRefId(null)
    setInlineFailure(null)
    clearMaskCanvas()
    pushToast('All session uploads permanently deleted.', 'success')
  }, [clearMaskCanvas, pushToast])

  const handleAuth = useCallback(
    async (email: string, password: string, mode: 'signup' | 'signin'): Promise<string | null> => {
      const res = await apiClient.authenticateAccount({
        email,
        credential: password,
        mode,
        referredBy: pendingRefCodeRef.current,
      })
      if (!res.ok) {
        if (res.error.code === 'CONFLICT') return 'An account with this email already exists. Try Sign In.'
        if (res.error.code === 'AUTH_INVALID') return 'Invalid email or password.'
        return 'Please enter a valid email and password (6+ chars).'
      }
      apiClient.setToken(res.data.token)
      saveStoredToken(res.data.token)
      setSession(res.data.session)
      setQuota(res.data.quota)
      pushToast(
        res.data.upgraded
          ? `Account ready! Upgraded to ${res.data.quota.capPerDay} AI edits/day — your work stayed intact.`
          : `Signed in as ${res.data.session.accountEmail}`,
        'success',
      )
      return null
    },
    [pushToast],
  )

  const handleDeleteAccount = useCallback(
    async (confirmEmail: string): Promise<string | null> => {
      const res = await apiClient.deleteAccount(confirmEmail)
      if (!res.ok) return 'Email did not match your account.'
      saveStoredToken(null)
      apiClient.setToken(null)
      clearRecoverySnapshot()
      setProjects([])
      pushToast('Account and all projects permanently erased.', 'success')
      await bootstrapSession()
      return null
    },
    [bootstrapSession, pushToast],
  )

  const handleSignOut = useCallback(async () => {
    saveStoredToken(null)
    apiClient.setToken(null)
    setProjects([])
    await bootstrapSession()
    pushToast('Switched to anonymous session (5 AI edits/day).', 'default')
  }, [bootstrapSession, pushToast])

  const handleRecoverSession = useCallback(async () => {
    if (!recoveryCandidate) return
    const restored = deserializeHistory(recoveryCandidate.session)
    const missingRefs: string[] = []
    for (const refId of Object.keys(restored.current.refs)) {
      if (!bitmaps.has(refId)) missingRefs.push(refId)
    }
    if (missingRefs.length > 0) {
      pushToast(
        'Saved session structure found, but temporary browser pixels were cleared on reload. Re-upload the image to continue.',
        'default',
      )
      clearRecoverySnapshot()
      setRecoveryCandidate(null)
      return
    }
    setHistory(restored)
    setRecoveryCandidate(null)
    pushToast('Session & undo history restored.', 'success')
  }, [bitmaps, pushToast, recoveryCandidate])

  // Central keyboard shortcuts registry (D8 §8 P9)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'z' && history) {
        e.preventDefault()
        if (e.shiftKey) handleRedo()
        else handleUndo()
        return
      }
      if (mod && e.key.toLowerCase() === 'e' && history) {
        e.preventDefault()
        setOpenDialog('export')
        return
      }
      if (!mod && !openDialog) {
        if (e.key === '?') {
          e.preventDefault()
          setOpenDialog('shortcuts')
        } else if (history) {
          if (e.key === '1') setActiveTool('cutout')
          else if (e.key === '2') setActiveTool('erase')
          else if (e.key === '3') setActiveTool('enhance')
          else if (e.key === '4') setActiveTool('crop')
          else if (e.key === '5') setActiveTool('adjust')
          else if (e.key === '6') setActiveTool('text')
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleRedo, handleUndo, history, openDialog])

  const quotaTone =
    !quota ? 'neutral' : quota.remainingToday === 0 ? 'empty' : quota.remainingToday <= 2 ? 'warn' : 'ok'

  const doc = history?.current ?? null

  return (
    <div class="shell">
      {/* Hidden file picker (supports single or multi-photo batch queue) */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        style={{ display: 'none' }}
        onChange={(e) => {
          const files = (e.currentTarget as HTMLInputElement).files
          if (files && files.length > 0) void handleOpenFiles(files)
          ;(e.currentTarget as HTMLInputElement).value = ''
        }}
      />

      {/* Top Bar (D8 §9) */}
      <header class="topbar">
        <div class="topbar-left">
          <button
            type="button"
            class="brand"
            onClick={() => {
              if (doc) fileInputRef.current?.click()
            }}
            title={doc ? 'Open another photo' : 'EditFree'}
          >
            <span class="brand-mark" aria-hidden="true">E</span>
            <span class={doc ? 'hide-sm' : undefined}>EditFree</span>
            <span class="brand-tag hide-sm">AI Studio</span>
          </button>

          {doc && (
            <>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <IconUpload size={15} />
                <span class="hide-sm">{t.newPhoto}</span>
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                disabled={!history || history.undoStack.length === 0}
                onClick={handleUndo}
                aria-label="Undo"
                title="Undo (Ctrl+Z)"
              >
                <IconUndo size={16} />
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                disabled={!history || history.redoStack.length === 0}
                onClick={handleRedo}
                aria-label="Redo"
                title="Redo (Ctrl+Shift+Z)"
              >
                <IconRedo size={16} />
              </button>
              {batchFiles.length > 1 && (
                <div class="batch-strip tabular" aria-label="Batch photo queue">
                  <button
                    type="button"
                    class="btn btn-ghost btn-sm"
                    style={{ minHeight: '26px', padding: '0 6px' }}
                    disabled={batchIndex <= 0}
                    onClick={() => {
                      const nextIdx = batchIndex - 1
                      setBatchIndex(nextIdx)
                      void handleOpenFile(batchFiles[nextIdx])
                    }}
                    aria-label="Previous queued photo"
                  >
                    ‹
                  </button>
                  <span>
                    {batchIndex + 1}/{batchFiles.length}
                  </span>
                  <button
                    type="button"
                    class="btn btn-ghost btn-sm"
                    style={{ minHeight: '26px', padding: '0 6px' }}
                    disabled={batchIndex >= batchFiles.length - 1}
                    onClick={() => {
                      const nextIdx = batchIndex + 1
                      setBatchIndex(nextIdx)
                      void handleOpenFile(batchFiles[nextIdx])
                    }}
                    aria-label="Next queued photo"
                  >
                    ›
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div class="topbar-right">
          {installPrompt && (
            <button
              type="button"
              class="btn btn-secondary btn-sm hide-sm"
              onClick={() => void handleInstallApp()}
            >
              {t.installApp}
            </button>
          )}

          <button
            type="button"
            class="btn btn-ghost btn-sm"
            onClick={toggleLocale}
            aria-label="Switch language between English and Hindi"
            title="Switch English / हिंदी"
          >
            {locale === 'en' ? 'हिं' : 'EN'}
          </button>

          <button
            type="button"
            class="quota-pill tabular"
            data-tone={quotaTone}
            onClick={() => setOpenDialog(quota?.remainingToday === 0 ? 'limit' : 'account')}
            title={
              quota
                ? `${quota.remainingToday} of ${quota.capPerDay} daily AI edits remaining · Resets ${quota.resetsAtLocal}`
                : 'Loading daily AI quota'
            }
          >
            <span class="quota-dot" />
            <span>
              {quota ? `${quota.remainingToday}/${quota.capPerDay} ${t.aiEditsLabel}` : `— ${t.aiEditsLabel}`}
            </span>
          </button>

          <button
            type="button"
            class="btn btn-ghost btn-sm"
            onClick={handleOpenHistory}
            title="7-day Project History"
          >
            <IconHistory size={16} />
            <span class="hide-sm">{t.history}</span>
          </button>

          <button
            type="button"
            class="btn btn-secondary btn-sm"
            onClick={() => setOpenDialog('account')}
          >
            <IconUser size={15} />
            <span class="hide-sm">
              {session?.identityKind === 'account'
                ? session.accountEmail?.split('@')[0]
                : t.signUpFree}
            </span>
          </button>

          <button
            type="button"
            class="btn btn-ghost btn-sm hide-sm"
            onClick={() => setOpenDialog('shortcuts')}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
          >
            ?
          </button>
        </div>
      </header>

      {/* Main Content: Landing Upload Surface OR Editor Workspace */}
      {!doc ? (
        <main class="landing">
          <div class="landing-inner">
            {recoveryCandidate && (
              <div class="recovery-banner" role="region" aria-label="Session recovery">
                <div>
                  <strong>Unsaved session found</strong>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    "{recoveryCandidate.session.baseDocument.name}" ·{' '}
                    {recoveryCandidate.session.undoStack.length} edit steps recorded
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" class="btn btn-secondary btn-sm" onClick={() => { clearRecoverySnapshot(); setRecoveryCandidate(null) }}>
                    Discard
                  </button>
                  <button type="button" class="btn btn-primary btn-sm" onClick={handleRecoverSession}>
                    Resume
                  </button>
                </div>
              </div>
            )}

            <div class="landing-hero">
              <h1>{t.hindiHeroOverride ? t.hindiHeroOverride.headline : landingIntent.headline}</h1>
              <p>{t.hindiHeroOverride ? t.hindiHeroOverride.subheadline : landingIntent.subheadline}</p>
            </div>

            <div
              class="dropzone"
              data-dragging={draggingFile}
              onDragOver={(e) => {
                e.preventDefault()
                setDraggingFile(true)
              }}
              onDragLeave={() => setDraggingFile(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDraggingFile(false)
                const files = e.dataTransfer?.files
                if (files && files.length > 0) void handleOpenFiles(files)
              }}
            >
              <div class="dropzone-icon">
                <IconUpload size={26} />
              </div>
              <button
                type="button"
                class="btn btn-primary"
                onClick={() => fileInputRef.current?.click()}
              >
                {t.hindiHeroOverride ? t.hindiHeroOverride.cta : landingIntent.ctaLabel}
              </button>
              <div class="dropzone-hint">
                Drag & drop 1 or multiple PNG, JPEG, WebP files — or press Ctrl+V to paste directly
              </div>
            </div>

            <div class="sample-strip">
              <div class="sample-strip-label">{t.sampleStripLabel}</div>
              <div class="sample-grid">
                {SAMPLE_PRESETS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    class="sample-card"
                    onClick={() => void handleLoadSample(sample.id)}
                  >
                    <strong>{sample.label}</strong>
                    <span>{sample.subtitle}</span>
                  </button>
                ))}
              </div>
            </div>

            <nav class="seo-nav-strip" aria-label="Specialized free photo tools">
              {LANDING_INTENTS.map((intent) => (
                <a
                  key={intent.path}
                  href={intent.path}
                  class="seo-nav-link"
                  aria-current={landingIntent.path === intent.path ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    navigateLandingIntent(intent)
                  }}
                >
                  {intent.navLabel}
                </a>
              ))}
            </nav>

            <div class="trust-bar">
              <span class="trust-item">{t.trustQuota}</span>
              <span class="trust-item">{t.trustPrivacy}</span>
              <span class="trust-item">{t.trustWatermark}</span>
            </div>
          </div>
        </main>
      ) : (
        <>
          <div class="workspace">
            {/* Left Tool Rail (D8 §9) */}
            <nav class="tool-rail" aria-label="Editing tools">
              {(
                [
                  ['cutout', t.tools.cutout, IconCutout, '1'],
                  ['erase', t.tools.erase, IconErase, '2'],
                  ['enhance', t.tools.enhance, IconEnhance, '3'],
                  ['crop', t.tools.crop, IconCrop, '4'],
                  ['adjust', t.tools.adjust, IconAdjust, '5'],
                  ['text', t.tools.text, IconText, '6'],
                ] as const
              ).map(([id, label, Icon, key]) => (
                <button
                  key={id}
                  type="button"
                  class="rail-btn"
                  aria-pressed={activeTool === id}
                  title={`${label} (${key})`}
                  onClick={() => setActiveTool(id)}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </button>
              ))}
            </nav>

            {/* Flexible Center Canvas */}
            <CanvasStage
              doc={doc}
              bitmaps={bitmaps}
              originalRefId={originalRefId}
              previewAdjustments={previewAdjustments}
              isEraseMode={activeTool === 'erase'}
              brushSize={brushSize}
              maskCanvasRef={maskCanvasRef}
              hasMaskStrokes={hasMaskStrokes}
              onMaskChange={setHasMaskStrokes}
              uploadProgress={uploadProgress}
              activeJob={activeJob}
              onCancelJob={(id) => void handleCancelJob(id)}
            />

            {/* Contextual Right Inspector */}
            <InspectorPanel
              activeTool={activeTool}
              doc={doc}
              previewAdjustments={previewAdjustments}
              onPreviewAdjustments={setPreviewAdjustments}
              onCommitOp={handleCommitOp}
              onRunCutout={() => void runAiOperation('removeBackground', { output: 'cutout' })}
              onRunErase={() => void runAiOperation('eraseObject')}
              onRunEnhance={(strength) => void runAiOperation('enhance', { strength })}
              brushSize={brushSize}
              onBrushSizeChange={setBrushSize}
              hasMaskStrokes={hasMaskStrokes}
              onClearMask={clearMaskCanvas}
              isJobRunning={Boolean(activeJob)}
              isUploading={uploadProgress !== null && uploadProgress < 1}
              inlineFailure={inlineFailure}
              onDismissFailure={() => setInlineFailure(null)}
            />
          </div>

          {/* Bottom Action Bar — One Primary Action Home (D8 P2) */}
          <footer class="actionbar">
            <div class="actionbar-meta">
              <strong class="actionbar-filename">{doc.name}</strong>
              <span class="tabular hide-sm">
                {doc.canvas.width} × {doc.canvas.height} px
              </span>
              <span class="hide-sm">· Process & delete</span>
            </div>

            <div class="actionbar-actions">
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                onClick={() => void handleDeleteSessionData()}
                title="Delete session uploads immediately"
              >
                <IconTrash size={15} />
                <span class="hide-sm">{t.deleteData}</span>
              </button>

              <button
                type="button"
                class="btn btn-secondary btn-sm hide-xs"
                onClick={() => void handleSaveProject()}
              >
                {t.saveHistory}
              </button>

              <button
                type="button"
                class="btn btn-primary btn-sm"
                onClick={() => setOpenDialog('export')}
              >
                <IconExport size={16} />
                {t.exportBtn}
              </button>
            </div>
          </footer>
        </>
      )}

      {/* Dialog Plane (D8 §9 LL4) */}
      {openDialog === 'export' && doc && (
        <ExportDialog
          canvasWidth={doc.canvas.width}
          canvasHeight={doc.canvas.height}
          exporting={exporting}
          onClose={() => setOpenDialog(null)}
          onExport={(preset, format, quality) => void handleExport(preset, format, quality)}
          onCopyToClipboard={(preset) => void handleCopyExportToClipboard(preset)}
        />
      )}

      {openDialog === 'share' && (
        <ShareDialog
          filename={lastExportFilename}
          referralCode={session?.referralCode}
          referralStats={referralStats}
          onClose={() => setOpenDialog(null)}
          onCopyReferral={() => {
            apiClient.sendTelemetry('share_referral_copied')
            pushToast('Referral link copied — thank you!', 'success')
          }}
        />
      )}

      {openDialog === 'limit' && quota && (
        <LimitDialog
          quota={quota}
          onClose={() => setOpenDialog(null)}
          onOpenAccount={() => setOpenDialog('account')}
        />
      )}

      {openDialog === 'account' && (
        <AccountDialog
          session={session}
          quota={quota}
          onClose={() => setOpenDialog(null)}
          onAuth={handleAuth}
          onDeleteAccount={handleDeleteAccount}
          onSignOut={() => void handleSignOut()}
        />
      )}

      {openDialog === 'history' && (
        <HistoryDialog
          session={session}
          projects={projects}
          loading={loadingProjects}
          onClose={() => setOpenDialog(null)}
          onOpenProject={(id) => void handleReopenProject(id)}
          onDeleteProject={(id) => void handleDeleteProject(id)}
          onOpenAccount={() => setOpenDialog('account')}
        />
      )}

      {openDialog === 'shortcuts' && (
        <ShortcutsDialog onClose={() => setOpenDialog(null)} />
      )}

      {/* Toast Plane (D8 §9 LL4) */}
      <div class="toast-plane" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} class="toast" data-tone={t.tone} role="status">
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
