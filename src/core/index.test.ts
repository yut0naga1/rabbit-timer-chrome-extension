import { describe, expect, it } from 'vitest'
import { computeState, fmt } from './index'

const base = { durationSec: 600, total: 11 }

describe('computeState', () => {
  it('時間とスライドが揃っていれば ok', () => {
    expect(computeState({ ...base, elapsed: 300, page: 6 }).state).toBe('ok')
  })
  it('時間が先に進みすぎたら late', () => {
    expect(computeState({ ...base, elapsed: 300, page: 2 }).state).toBe('late')
  })
  it('スライドが先に進みすぎたら early', () => {
    expect(computeState({ ...base, elapsed: 60, page: 8 }).state).toBe('early')
  })
  it('持ち時間を超えたら over（スライド位置に関わらず）', () => {
    expect(computeState({ ...base, elapsed: 601, page: 11 }).state).toBe('over')
  })
  it('差がちょうど閾値(0.1)なら ok', () => {
    // timeRatio 0.5, slideRatio 0.4 → gap 0.1
    expect(computeState({ ...base, elapsed: 300, page: 5 }).state).toBe('ok')
  })
  it('総ページ1でも落ちない', () => {
    expect(computeState({ elapsed: 0, durationSec: 60, page: 1, total: 1 }).slideRatio).toBe(0)
  })
})

describe('fmt', () => {
  it('mm:ss と負数', () => {
    expect(fmt(65)).toBe('01:05')
    expect(fmt(-5)).toBe('-00:05')
  })
})
