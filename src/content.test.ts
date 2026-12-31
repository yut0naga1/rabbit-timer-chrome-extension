// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockChrome } from './test/chrome-mock'

/** content.ts は読み込むと動き出すので、テストごとに読み直す */
async function start(sync: Record<string, unknown> = {}, local: Record<string, unknown> = {}) {
  const m = mockChrome({ duration: 1, ...sync }, local)
  vi.resetModules()
  await import('./content')
  await vi.advanceTimersByTimeAsync(0)
  return m
}

function present(label = 'スライド 1/11: ') {
  document.body.innerHTML = `<div class="sketchyViewerContainer"><div class="punch-viewer-svgpage-a11yelement" aria-label="${label}"></div></div>`
}

const tick = (sec: number) => vi.advanceTimersByTimeAsync(sec * 1000)
const hosts = () => [...document.body.querySelectorAll('*')].filter((e) => e.shadowRoot)
const q = (s: string) => hosts()[0].shadowRoot!.querySelector(s) as HTMLElement
const info = () => q('.info')

beforeEach(() => {
  vi.useFakeTimers()
  document.body.innerHTML = ''
})
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('content', () => {
  it('発表中でなければ何も表示しない', async () => {
    await start()
    await tick(3)
    expect(hosts()).toHaveLength(0)
  })

  it('OFF なら表示しない', async () => {
    present()
    await start({ enabled: false })
    await tick(3)
    expect(hosts()).toHaveLength(0)
  })

  it('表示後に時間が進み、ページ番号の旗が出る', async () => {
    present('スライド 3/11: ')
    await start()
    await tick(1) // 表示
    expect(q('.time').textContent).toBe('01:00')
    expect(q('.flag-text').textContent).toBe('3/11')
    expect(q('.turtle').style.left).toBe('20%')
    await tick(30)
    expect(q('.time').textContent).toBe('00:30')
    expect(q('.rabbit').style.left).toBe('50%')
  })

  it('クリックで一時停止と再開', async () => {
    present()
    await start()
    await tick(11)
    info().click()
    await tick(1) // 250ms の猶予のあとで停止が確定する
    const stopped = q('.time').textContent
    await tick(10)
    expect(q('.time').textContent).toBe(stopped)
    expect(q('.label').textContent).toContain('一時停止中')
    info().click()
    await tick(5)
    expect(q('.time').textContent).not.toBe(stopped)
  })

  it('ダブルクリックでリセットし、一時停止しない', async () => {
    present()
    await start()
    await tick(21)
    info().click()
    info().click()
    info().dispatchEvent(new MouseEvent('dblclick'))
    await tick(1)
    expect(q('.time').textContent).toBe('00:59')
    expect(q('.label').textContent).not.toContain('一時停止中')
  })

  it('発表を終えると消え、二重に作らない', async () => {
    present()
    await start()
    await tick(3)
    expect(hosts()).toHaveLength(1)
    document.querySelector('.sketchyViewerContainer')!.remove()
    await tick(1)
    expect(hosts()).toHaveLength(0)
  })

  it('自分の画像は img で表示し、設定変更で戻る', async () => {
    present()
    const m = await start({}, { images: { rabbit: 'data:image/png;base64,AAAA' } })
    await tick(1)
    expect(q('.rabbit img')).not.toBeNull()
    expect(q('.turtle svg')).not.toBeNull()
    m.local.images = {}
    await m.emitChanged()
    await tick(1)
    expect(q('.rabbit img')).toBeNull()
    expect(q('.rabbit svg')).not.toBeNull()
  })

  it('発表をやり直すと、残り時間と一時停止を引き継がない', async () => {
    present()
    await start()
    await tick(11)
    info().click()
    await tick(1)
    document.body.innerHTML = ''
    await tick(5)
    present()
    await tick(1)
    expect(q('.time').textContent).toBe('01:00')
    expect(q('.label').textContent).not.toContain('一時停止中')
  })

  it('ページ番号が一時的に読めなくても、時間はリセットしない', async () => {
    present()
    await start()
    await tick(11)
    const a11y = document.querySelector('.punch-viewer-svgpage-a11yelement')!
    a11y.setAttribute('aria-label', '')
    await tick(5)
    a11y.setAttribute('aria-label', 'スライド 2/11: ')
    await tick(1)
    expect(q('.time').textContent).toBe('00:44')
  })

  it('タイマーが間引かれても、実時間で進む', async () => {
    present()
    await start()
    await tick(1)
    vi.setSystemTime(Date.now() + 30_000)
    await tick(1)
    expect(q('.time').textContent).toBe('00:29')
  })
})
