import { DEFAULT_ART, type CustomImages } from './core'

export interface Settings {
  /** 持ち時間（分） */
  duration: number
  enabled: boolean
  /** イラストのプリセット id */
  art: string
  /** 自分の画像（data URI）。指定したものだけプリセットを置き換える */
  images: CustomImages
}
export const DEFAULTS: Settings = { duration: 10, enabled: true, art: DEFAULT_ART, images: {} }

/**
 * 持ち時間・表示・プリセットは sync、画像は容量が大きいので local に置く
 * （sync は 1 項目 8KB まで）。
 */
export async function loadSettings(): Promise<Settings> {
  const s = await chrome.storage.sync.get({ duration: DEFAULTS.duration, enabled: DEFAULTS.enabled, art: DEFAULTS.art } as any)
  const l = await chrome.storage.local.get({ images: {} } as any)
  return {
    duration: Number(s.duration) || DEFAULTS.duration,
    enabled: s.enabled !== false,
    art: String(s.art || DEFAULTS.art),
    images: (l.images ?? {}) as CustomImages,
  }
}

export const saveBasic = (v: Pick<Settings, 'duration' | 'enabled' | 'art'>) => chrome.storage.sync.set(v)
export const saveImages = (images: CustomImages) => chrome.storage.local.set({ images })
