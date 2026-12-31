/** chrome.storage の最小限の代用品。get は「既定値 + 保存値」を返す。 */
import { vi } from 'vitest'

export function mockChrome(sync: Record<string, unknown> = {}, local: Record<string, unknown> = {}) {
  const listeners: Array<() => unknown> = []
  const area = (store: Record<string, unknown>) => ({
    get: vi.fn(async (defaults: Record<string, unknown>) => ({ ...defaults, ...store })),
    set: vi.fn(async (values: Record<string, unknown>) => {
      Object.assign(store, values)
    }),
  })
  const chrome = {
    storage: { sync: area(sync), local: area(local), onChanged: { addListener: (f: () => unknown) => listeners.push(f) } },
  }
  vi.stubGlobal('chrome', chrome)
  return { chrome, sync, local, emitChanged: () => Promise.all(listeners.map((f) => f())) }
}
