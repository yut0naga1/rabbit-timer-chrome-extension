// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { isPresenting, mountTarget, readPosition } from './detect'

const a11y = (label: string) => `<div class="punch-viewer-svgpage-a11yelement" aria-label="${label}"></div>`

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('readPosition', () => {
  it.each([
    ['スライド 2/159: ', 2, 159],
    ['Slide 3 of 12', 3, 12],
    ['5枚中の 8', 5, 8],
  ])('「%s」を読める', (label, page, total) => {
    document.body.innerHTML = a11y(label)
    expect(readPosition()).toEqual({ page, total })
  })

  it.each(['スライド 0/5', 'スライド 6/5', 'スライド', ''])('不正な「%s」は null', (label) => {
    document.body.innerHTML = a11y(label)
    expect(readPosition()).toBeNull()
  })

  it('要素がなければ null', () => {
    expect(readPosition()).toBeNull()
  })

  it('編集画面から開始した場合は iframe の中を読む', () => {
    document.body.innerHTML = '<div class="punch-full-screen-element"><iframe class="punch-present-iframe"></iframe></div>'
    const doc = document.querySelector('iframe')!.contentDocument!
    doc.body.innerHTML = `<div class="sketchyViewerContainer">${a11y('スライド 4/9: ')}</div>`
    expect(isPresenting()).toBe(true)
    expect(readPosition()).toEqual({ page: 4, total: 9 })
  })
})

describe('isPresenting / mountTarget', () => {
  it('編集画面だけなら発表中ではなく、付け先は body', () => {
    expect(isPresenting()).toBe(false)
    expect(mountTarget()).toBe(document.body)
  })

  it('オーバーレイがあればその中に付ける', () => {
    document.body.innerHTML = '<div class="punch-full-screen-element"></div>'
    expect(mountTarget().className).toBe('punch-full-screen-element')
  })
})
