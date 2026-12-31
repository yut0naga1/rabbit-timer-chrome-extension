// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockChrome } from './test/chrome-mock'

// 実際の popup.html を使う（<script> は実行されない）
const html = readFileSync(resolve(process.cwd(), 'popup.html'), 'utf8')

async function open(sync: Record<string, unknown> = {}, local: Record<string, unknown> = {}) {
  document.body.innerHTML = html.replace(/^<!doctype html>/i, '')
  const m = mockChrome(sync, local)
  vi.resetModules()
  await import('./popup')
  await new Promise((r) => setTimeout(r))
  return m
}

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T
const change = (el: HTMLElement) => el.dispatchEvent(new Event('change'))

afterEach(() => vi.unstubAllGlobals())

describe('popup', () => {
  it('保存済みの設定を画面に反映する', async () => {
    await open({ duration: 15, enabled: false, art: 'simple' })
    expect($<HTMLInputElement>('#duration').value).toBe('15')
    expect($<HTMLInputElement>('#enabled').checked).toBe(false)
    expect($<HTMLSelectElement>('#art').value).toBe('simple')
  })

  it('未知のイラスト id は「かわいい」にする', async () => {
    await open({ art: 'nope' })
    expect($<HTMLSelectElement>('#art').value).toBe('cute')
  })

  it('変更を保存し、0 以下や空の持ち時間は直す', async () => {
    const m = await open()
    const d = $<HTMLInputElement>('#duration')
    d.value = '-3'
    change(d)
    expect(m.sync.duration).toBe(1)
    d.value = ''
    change(d)
    expect(m.sync.duration).toBe(10)
  })

  it('「戻す」はその画像だけを削除する', async () => {
    const m = await open({}, { images: { rabbit: 'data:r', goal: 'data:g' } })
    expect($('.img-row[data-key=rabbit] .thumb').tagName).toBe('IMG')
    $('.img-row[data-key=rabbit] button').click()
    await new Promise((r) => setTimeout(r))
    expect(m.local.images).toEqual({ goal: 'data:g' })
    expect($('.img-row[data-key=rabbit] .thumb').tagName.toLowerCase()).toBe('svg')
  })
})
