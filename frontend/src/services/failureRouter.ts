import type { ApiError } from './api/types.ts'

export type FailureSceneKind = 'limit-card' | 'account-upsell' | 'inline-notice' | 'toast' | 'silent'

export interface RoutedFailure {
  scene: FailureSceneKind
  headline: string
  body: string
  retryable: boolean
  requestId?: string
}

/**
 * D7 §16 Single Failure Router: maps every closed D6 error code to a calm,
 * honest, work-is-safe user scene (D13 §4 UX-5 / §6.22).
 */
export function routeApiFailure(error: ApiError): RoutedFailure {
  switch (error.code) {
    case 'AUTH_REQUIRED':
    case 'AUTH_INVALID':
      return {
        scene: 'silent',
        headline: 'Refreshing session',
        body: 'Reconnecting your session — your current edit is safe.',
        retryable: true,
        requestId: error.requestId,
      }

    case 'QUOTA_EXCEEDED':
      return {
        scene: 'limit-card',
        headline: "You've used today's free AI edits",
        body: 'Basic editing and exports stay unlimited. Your daily AI edits reset at midnight IST, or sign up free for 20/day.',
        retryable: false,
        requestId: error.requestId,
      }

    case 'ACCOUNT_REQUIRED':
      return {
        scene: 'account-upsell',
        headline: 'Create a free account to save projects',
        body: 'Signed-in creators get 20 AI edits/day and 7-day project history. Your current work comes with you.',
        retryable: false,
        requestId: error.requestId,
      }

    case 'RATE_LIMITED':
      return {
        scene: 'toast',
        headline: 'Slow down for a moment',
        body: 'Too many requests in a short burst. Your work is safe — try again in a few seconds.',
        retryable: true,
        requestId: error.requestId,
      }

    case 'UPLOAD_NOT_FOUND':
      return {
        scene: 'inline-notice',
        headline: 'Image needs to be re-uploaded',
        body: 'That temporary upload expired or did not finish. Re-upload to run cloud AI tools — local edits still work.',
        retryable: true,
        requestId: error.requestId,
      }

    case 'UPLOAD_TOO_LARGE':
      return {
        scene: 'inline-notice',
        headline: 'Image exceeds the 15 MB upload ceiling',
        body: 'Try a smaller image or export a compressed copy first.',
        retryable: false,
        requestId: error.requestId,
      }

    case 'VALIDATION_FAILED':
      return {
        scene: 'toast',
        headline: 'Please check your input',
        body: 'Some fields need a quick adjustment before continuing.',
        retryable: false,
        requestId: error.requestId,
      }

    case 'CONFLICT':
      return {
        scene: 'toast',
        headline: 'Already updated',
        body: 'That action conflicted with the latest state. Refreshing view — your work is safe.',
        retryable: false,
        requestId: error.requestId,
      }

    case 'NOT_FOUND':
      return {
        scene: 'toast',
        headline: 'Item no longer available',
        body: 'This project or asset has already been deleted or expired per our process-and-delete policy.',
        retryable: false,
        requestId: error.requestId,
      }

    case 'SERVICE_BUSY':
      return {
        scene: 'inline-notice',
        headline: 'AI edits are briefly busy',
        body: 'Your work is safe and all local tools (crop, rotate, adjustments, export) keep working normally.',
        retryable: true,
        requestId: error.requestId,
      }

    case 'NETWORK_ERROR':
      return {
        scene: 'inline-notice',
        headline: 'Connection interrupted',
        body: 'Your photo and edit history are safe locally. Retry once your connection steadies.',
        retryable: true,
        requestId: error.requestId,
      }

    case 'UNSUPPORTED_MEDIA_TYPE':
    case 'INTERNAL':
    default:
      return {
        scene: 'inline-notice',
        headline: 'Something went wrong on our side',
        body: 'Your work is safe and this attempt did not cost you an AI edit. Please try again.',
        retryable: true,
        requestId: error.requestId,
      }
  }
}
