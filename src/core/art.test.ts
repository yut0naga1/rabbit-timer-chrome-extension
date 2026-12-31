import { describe, expect, it } from 'vitest'
import { ART_KEYS, ART_SETS, DEFAULT_ART, figureDataUri, figureSvg, resolveArt } from './art'

describe('art', () => {
  it('プリセットは cute と simple を持ち、全図形が揃う', () => {
    for (const id of ['cute', 'simple']) {
      for (const k of ART_KEYS) expect(ART_SETS[id][k].shapes.length).toBeGreaterThan(3)
    }
  })
  it('未知の id はデフォルトに戻る', () => {
    expect(resolveArt('nope').id).toBe(DEFAULT_ART)
    expect(resolveArt(undefined).id).toBe(DEFAULT_ART)
    expect(resolveArt('simple').id).toBe('simple')
  })
  it('SVG 文字列は XML として整形され viewBox を持つ', () => {
    for (const id of ['cute', 'simple']) {
      for (const k of ART_KEYS) {
        const svg = figureSvg(ART_SETS[id][k])
        expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">')).toBe(true)
        expect(svg.endsWith('</svg>')).toBe(true)
        // 開きタグ数と自己終了数が一致（壊れた属性が無い）
        expect((svg.match(/<(path|circle|ellipse|rect) /g) ?? []).length).toBe((svg.match(/\/>/g) ?? []).length)
        expect(svg).not.toContain('undefined')
      }
    }
  })
  it('data URI は svg+xml で始まる', () => {
    expect(figureDataUri(ART_SETS.cute.rabbit).startsWith('data:image/svg+xml;charset=utf-8,%3Csvg')).toBe(true)
  })
})
