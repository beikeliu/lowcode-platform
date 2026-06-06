import type { PreviewSchema } from '../types'

export const PREVIEW_STORAGE_KEY = 'flowcraft-preview-schema'

export function savePreviewSchema(schema: PreviewSchema): void {
  localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(schema))
}

export function readPreviewSchema(): PreviewSchema | null {
  const raw = localStorage.getItem(PREVIEW_STORAGE_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as PreviewSchema
  } catch {
    return null
  }
}
