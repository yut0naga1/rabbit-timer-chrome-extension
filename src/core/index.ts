export type TimerState = 'ok' | 'late' | 'early' | 'over'

export interface TimerInput {
  /** 経過秒 */
  elapsed: number
  /** 持ち時間（秒） */
  durationSec: number
  /** 現在のページ（1始まり） */
  page: number
  /** 総ページ数 */
  total: number
}

export interface TimerView {
  timeRatio: number
  slideRatio: number
  state: TimerState
  label: string
  remaining: string
}

/** うさぎ(時間)がかめ(スライド)より、この割合を超えて離れたら遅れ/早めとみなす */
export const GAP_THRESHOLD = 0.1

export const LABELS: Record<TimerState, string> = {
  ok: 'いいペース！',
  late: 'ちょっと急いで！',
  early: 'ゆっくりでOK',
  over: '時間オーバー…',
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))

export function fmt(sec: number): string {
  const sign = sec < 0 ? '-' : ''
  const a = Math.abs(sec)
  return `${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`
}

export function computeState(input: TimerInput): TimerView {
  const durationSec = Math.max(1, input.durationSec)
  const timeRatio = clamp(input.elapsed / durationSec)
  const slideRatio = input.total > 1 ? clamp((input.page - 1) / (input.total - 1)) : 0
  const gap = timeRatio - slideRatio
  let state: TimerState = 'ok'
  if (input.elapsed > durationSec) state = 'over'
  else if (gap > GAP_THRESHOLD + 1e-9) state = 'late'
  else if (gap < -GAP_THRESHOLD - 1e-9) state = 'early'
  return { timeRatio, slideRatio, state, label: LABELS[state], remaining: fmt(durationSec - input.elapsed) }
}

/** 状態ごとの表示色 */
export const COLORS: Record<TimerState, string> = {
  ok: '#4caf7a',
  late: '#f0a030',
  early: '#4a9fe0',
  over: '#e0526a',
}

export * from './art'
