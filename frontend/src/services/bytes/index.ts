/**
 * Dedicated Bytes Service for pre-signed PUT/GET transfers (D7 §12.4).
 * Provides honest determinate upload progress via XMLHttpRequest.
 */
export function uploadBytesWithProgress(params: {
  putUrl: string
  blob: Blob
  contentType: string
  onProgress?: (fraction: number) => void
}): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', params.putUrl)
    xhr.setRequestHeader('Content-Type', params.contentType)

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        params.onProgress?.(Math.min(1, ev.loaded / ev.total))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        params.onProgress?.(1)
        resolve()
      } else {
        reject(new Error(`Upload failed (${xhr.status})`))
      }
    }

    xhr.onerror = () => reject(new Error('Network error while uploading image'))
    xhr.onabort = () => reject(new Error('Upload aborted'))
    xhr.send(params.blob)
  })
}

export async function fetchBytesAsBlob(getUrl: string): Promise<Blob> {
  const res = await fetch(getUrl)
  if (!res.ok) {
    throw new Error(`Could not fetch asset (${res.status})`)
  }
  return res.blob()
}
