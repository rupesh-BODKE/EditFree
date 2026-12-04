import { useEffect, useState } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import {
  EXPORT_PRESETS,
  type ExportFormat,
  type ExportPreset,
} from '../../processing/export/index.ts'
import type {
  ProjectResource,
  QuotaResource,
  ReferralStatsResource,
  SessionResource,
} from '../../services/api/types.ts'
import { IconClose, IconCopy, IconShare, IconTrash } from '../shared/Icons.tsx'

interface ModalShellProps {
  title: string
  wide?: boolean
  onClose: () => void
  children: ComponentChildren
  footer?: ComponentChildren
}

function ModalShell({ title, wide, onClose, children, footer }: ModalShellProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      class="dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div class={`dialog ${wide ? 'dialog-wide' : ''}`}>
        <div class="dialog-header">
          <h2>{title}</h2>
          <button type="button" class="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close dialog">
            <IconClose size={16} />
          </button>
        </div>
        <div class="dialog-body">{children}</div>
        {footer && <div class="dialog-footer">{footer}</div>}
      </div>
    </div>
  )
}

export function ExportDialog({
  canvasWidth,
  canvasHeight,
  exporting,
  onClose,
  onExport,
  onCopyToClipboard,
}: {
  canvasWidth: number
  canvasHeight: number
  exporting: boolean
  onClose: () => void
  onExport: (preset: ExportPreset, format: ExportFormat, quality: number) => void
  onCopyToClipboard: (preset: ExportPreset) => void
}) {
  const [preset, setPreset] = useState<ExportPreset>(EXPORT_PRESETS[0])
  const [format, setFormat] = useState<ExportFormat>('image/png')
  const [quality, setQuality] = useState(0.92)

  const outW = preset.width ?? canvasWidth
  const outH = preset.height ?? canvasHeight

  return (
    <ModalShell
      title="Export Photo"
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" class="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            class="btn btn-secondary"
            disabled={exporting}
            onClick={() => onCopyToClipboard(preset)}
            title="Copy full-res PNG directly to clipboard"
          >
            <IconCopy size={15} />
            Copy PNG
          </button>
          <button
            type="button"
            class="btn btn-primary"
            disabled={exporting}
            onClick={() => onExport(preset, format, quality)}
          >
            {exporting ? 'Rendering…' : `Download ${outW}×${outH}`}
          </button>
        </>
      }
    >
      <div class="panel-section">
        <span class="section-label">Platform Preset</span>
        <div class="preset-list">
          {EXPORT_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              class="preset-option"
              aria-pressed={preset.id === p.id}
              onClick={() => setPreset(p)}
            >
              <strong>{p.label}</strong>
              <span class="tabular">
                {p.width && p.height ? `${p.width}×${p.height} · ${p.ratioLabel}` : `${canvasWidth}×${canvasHeight} · Original`}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div class="panel-section">
        <span class="section-label">Format</span>
        <div class="chip-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {(
            [
              ['image/png', 'PNG (Alpha)'],
              ['image/jpeg', 'JPEG (Small)'],
              ['image/webp', 'WebP (Modern)'],
            ] as const
          ).map(([fmt, label]) => (
            <button
              key={fmt}
              type="button"
              class="chip"
              aria-pressed={format === fmt}
              onClick={() => setFormat(fmt)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {format !== 'image/png' && (
        <div class="slider-row">
          <div class="slider-head">
            <label htmlFor="export-quality">Quality</label>
            <span class="tabular">{Math.round(quality * 100)}%</span>
          </div>
          <input
            id="export-quality"
            type="range"
            min={50}
            max={100}
            value={Math.round(quality * 100)}
            onInput={(e) => setQuality(Number((e.currentTarget as HTMLInputElement).value) / 100)}
          />
        </div>
      )}

      <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
        No watermark, ever. Exported directly in your browser at full clarity.
      </div>
    </ModalShell>
  )
}

export function ShareDialog({
  filename,
  referralCode,
  referralStats,
  onClose,
  onCopyReferral,
}: {
  filename: string
  referralCode?: string
  referralStats?: ReferralStatsResource | null
  onClose: () => void
  onCopyReferral: (url: string) => void
}) {
  const [copied, setCopied] = useState(false)
  const code = referralStats?.referralCode ?? referralCode ?? 'EDITFREE'
  const referralUrl = `${window.location.origin}/?ref=${code}`
  const referrerReward = referralStats?.referrerReward ?? 3
  const inviteeReward = referralStats?.inviteeReward ?? 2

  const handleCopy = () => {
    void navigator.clipboard?.writeText(referralUrl)
    setCopied(true)
    onCopyReferral(referralUrl)
  }

  return (
    <ModalShell
      title="Export Ready — No Watermark!"
      onClose={onClose}
      footer={
        <button type="button" class="btn btn-primary" onClick={onClose}>
          Keep Editing
        </button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <p style={{ margin: 0 }}>
          Downloaded <strong>{filename}</strong>. Share your invite link with another creator: they
          get <strong>+{inviteeReward} bonus AI edits</strong> right away, and you unlock{' '}
          <strong>+{referrerReward} bonus AI edits</strong> when they make their first edit!
        </p>

        <div style={{ display: 'flex', gap: '8px' }}>
          <input class="text-input" style={{ flex: 1 }} readOnly value={referralUrl} aria-label="Personal referral link" />
          <button type="button" class="btn btn-secondary" onClick={handleCopy}>
            <IconShare size={15} />
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>

        {referralStats && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--surface-base)',
              border: '1px solid var(--border-subtle)',
              fontSize: '12.5px',
              color: 'var(--text-secondary)',
            }}
          >
            <span>
              Friends joined: <strong class="tabular">{referralStats.convertedCount}</strong>
            </span>
            <span>
              Bonus edits today:{' '}
              <strong class="tabular">
                +{referralStats.bonusEditsToday}/{referralStats.maxDailyBonus}
              </strong>
            </span>
          </div>
        )}
      </div>
    </ModalShell>
  )
}

export function LimitDialog({
  quota,
  onClose,
  onOpenAccount,
}: {
  quota: QuotaResource
  onClose: () => void
  onOpenAccount: () => void
}) {
  return (
    <ModalShell
      title="Daily Free AI Limit Reached"
      onClose={onClose}
      footer={
        <>
          <button type="button" class="btn btn-secondary" onClick={onClose}>
            Keep Using Local Tools
          </button>
          {quota.identityKind === 'anonymous' && (
            <button type="button" class="btn btn-primary" onClick={onOpenAccount}>
              Sign Up Free ({quota.upgradeCapPerDay ?? 20}/day)
            </button>
          )}
        </>
      }
    >
      <p style={{ margin: 0 }}>
        You've used all <strong class="tabular">{quota.capPerDay}</strong> of today's AI edits.
        Your count resets automatically at <strong>{quota.resetsAtLocal}</strong>.
      </p>
      <div class="inline-notice" style={{ background: 'var(--surface-base)', borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}>
        <strong>Good to know:</strong>
        <span>
          Crop, rotate, resize, light/color adjustments, backdrop colors, undo/redo, and full-res
          exports stay <strong>unlimited and free</strong>.
        </span>
      </div>
      {quota.identityKind === 'anonymous' && (
        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
          Creating a free account immediately raises your cap from 5 to{' '}
          <strong>{quota.upgradeCapPerDay ?? 20} AI edits/day</strong> and unlocks 7-day project
          history — your current edit stays right here.
        </p>
      )}
    </ModalShell>
  )
}

export function AccountDialog({
  session,
  quota,
  onClose,
  onAuth,
  onDeleteAccount,
  onSignOut,
}: {
  session: SessionResource | null
  quota: QuotaResource | null
  onClose: () => void
  onAuth: (email: string, password: string, mode: 'signup' | 'signin') => Promise<string | null>
  onDeleteAccount: (confirmEmail: string) => Promise<string | null>
  onSignOut: () => void
}) {
  const [mode, setMode] = useState<'signup' | 'signin'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const isSignedIn = session?.identityKind === 'account'

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const err = await onAuth(email, password, mode)
    setBusy(false)
    if (err) setError(err)
    else onClose()
  }

  const handleDelete = async (e: Event) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const err = await onDeleteAccount(confirmEmail)
    setBusy(false)
    if (err) setError(err)
    else onClose()
  }

  return (
    <ModalShell
      title={isSignedIn ? 'Your EditFree Account' : mode === 'signup' ? 'Create Free Account' : 'Sign In'}
      onClose={onClose}
    >
      {isSignedIn ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Signed in as</div>
            <strong>{session?.accountEmail}</strong>
            {quota && (
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Daily AI edits: <strong class="tabular">{quota.remainingToday} / {quota.capPerDay}</strong> remaining (resets {quota.resetsAtLocal})
              </div>
            )}
          </div>

          <button type="button" class="btn btn-secondary" onClick={() => { onSignOut(); onClose() }}>
            Sign Out (Switch to Anonymous Session)
          </button>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-default)', margin: '4px 0' }} />

          <form onSubmit={handleDelete} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <strong style={{ color: 'var(--color-error-text)', fontSize: '13.5px' }}>
              Delete Account & All Stored Projects
            </strong>
            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              Type <code>{session?.accountEmail}</code> to permanently erase your account, saved
              projects, and uploads. Only content-free audit lines and aggregate counters remain.
            </span>
            <input
              class="text-input"
              type="email"
              placeholder={session?.accountEmail}
              value={confirmEmail}
              onInput={(e) => setConfirmEmail((e.currentTarget as HTMLInputElement).value)}
              required
            />
            {error && <div style={{ color: 'var(--color-error-text)', fontSize: '12.5px' }}>{error}</div>}
            <button type="submit" class="btn btn-danger" disabled={busy || confirmEmail.trim().toLowerCase() !== session?.accountEmail}>
              {busy ? 'Deleting…' : 'Permanently Delete Account'}
            </button>
          </form>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div class="chip-grid">
            <button type="button" class="chip" aria-pressed={mode === 'signup'} onClick={() => setMode('signup')}>
              Free Account (20/day)
            </button>
            <button type="button" class="chip" aria-pressed={mode === 'signin'} onClick={() => setMode('signin')}>
              Sign In
            </button>
          </div>

          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            {mode === 'signup'
              ? 'Free forever: 20 AI edits/day + 7-day project history (~5 projects). Your current edit stays intact.'
              : 'Welcome back. Sign in to access your 20/day quota and 7-day project history.'}
          </p>

          <div class="field-row">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              class="text-input"
              type="email"
              required
              placeholder="you@creator.in"
              value={email}
              onInput={(e) => setEmail((e.currentTarget as HTMLInputElement).value)}
            />
          </div>

          <div class="field-row">
            <label htmlFor="auth-pass">Password (min 6 characters)</label>
            <input
              id="auth-pass"
              class="text-input"
              type="password"
              required
              minLength={6}
              value={password}
              onInput={(e) => setPassword((e.currentTarget as HTMLInputElement).value)}
            />
          </div>

          {error && <div style={{ color: 'var(--color-error-text)', fontSize: '12.5px' }}>{error}</div>}

          <button type="submit" class="btn btn-primary btn-full" disabled={busy}>
            {busy ? 'Working…' : mode === 'signup' ? 'Create Free Account' : 'Sign In'}
          </button>
        </form>
      )}
    </ModalShell>
  )
}

export function HistoryDialog({
  session,
  projects,
  loading,
  onClose,
  onOpenProject,
  onDeleteProject,
  onOpenAccount,
}: {
  session: SessionResource | null
  projects: ProjectResource[]
  loading: boolean
  onClose: () => void
  onOpenProject: (projectId: string) => void
  onDeleteProject: (projectId: string) => void
  onOpenAccount: () => void
}) {
  const isSignedIn = session?.identityKind === 'account'

  const formatExpiry = (iso: string) => {
    const days = Math.max(1, Math.ceil((Date.parse(iso) - Date.now()) / (24 * 3600 * 1000)))
    return `Auto-deletes in ${days} day${days === 1 ? '' : 's'}`
  }

  return (
    <ModalShell title="7-Day Project History" wide onClose={onClose}>
      {!isSignedIn ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Anonymous sessions follow strict process-and-delete (uploads auto-delete within hours).
            Create a free account to keep your last 5 projects for 7 days and get 20 AI edits/day.
          </p>
          <button type="button" class="btn btn-primary" onClick={onOpenAccount}>
            Create Free Account
          </button>
        </div>
      ) : loading ? (
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>Loading saved projects…</p>
      ) : projects.length === 0 ? (
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          No saved projects yet. Click <strong>Save to History</strong> in the bottom bar while
          editing to keep a project for 7 days (re-opening resets the 7-day clock).
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {projects.map((p) => (
            <div class="project-card" key={p.projectId}>
              <div class="project-meta">
                <strong>{p.name}</strong>
                <span>{formatExpiry(p.expiresAt)}</span>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm"
                  onClick={() => onOpenProject(p.projectId)}
                >
                  Open
                </button>
                <button
                  type="button"
                  class="btn btn-danger btn-sm"
                  aria-label={`Delete ${p.name}`}
                  onClick={() => onDeleteProject(p.projectId)}
                >
                  <IconTrash size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalShell>
  )
}

export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  const rows = [
    ['Undo', 'Ctrl / Cmd + Z'],
    ['Redo', 'Ctrl / Cmd + Shift + Z'],
    ['Export Photo', 'Ctrl / Cmd + E'],
    ['AI Cutout Tool', '1'],
    ['AI Erase Tool', '2'],
    ['AI Enhance Tool', '3'],
    ['Crop & Rotate Tool', '4'],
    ['Adjust & Presets Tool', '5'],
    ['Thumbnail Text Tool', '6'],
    ['Close Dialog / Cancel', 'Esc'],
    ['Show Shortcuts', '?'],
  ]

  return (
    <ModalShell title="Keyboard Shortcuts" onClose={onClose}>
      <div>
        {rows.map(([label, keys]) => (
          <div class="shortcut-row" key={label}>
            <span>{label}</span>
            <kbd class="kbd">{keys}</kbd>
          </div>
        ))}
      </div>
    </ModalShell>
  )
}
