import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULTS, loadSettings, saveBasic, saveImages } from './settings'
import { mockChrome } from './test/chrome-mock'

afterEach(() => vi.unstubAllGlobals())

describe('settings', () => {
  it('未保存なら既定値', async () => {
    mockChrome()
    expect(await loadSettings()).toEqual(DEFAULTS)
  })

  it('保存済みの値を読む', async () => {
    mockChrome({ duration: 25, enabled: false, art: 'simple' }, { images: { goal: 'data:x' } })
    expect(await loadSettings()).toEqual({ duration: 25, enabled: false, art: 'simple', images: { goal: 'data:x' } })
  })

  it('壊れた値は既定値に戻す', async () => {
    mockChrome({ duration: 'abc', art: '' })
    const s = await loadSettings()
    expect(s.duration).toBe(DEFAULTS.duration)
    expect(s.art).toBe(DEFAULTS.art)
  })

  it('基本設定は sync、画像は local に保存する', async () => {
    const m = mockChrome()
    await saveBasic({ duration: 5, enabled: true, art: 'simple' })
    await saveImages({ rabbit: 'data:r' })
    expect(m.sync).toEqual({ duration: 5, enabled: true, art: 'simple' })
    expect(m.local).toEqual({ images: { rabbit: 'data:r' } })
  })
})
