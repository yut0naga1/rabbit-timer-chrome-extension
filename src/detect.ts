/**
 * Google スライドのスライドショー画面から「現在ページ / 総ページ」を読む。
 * Google のDOMは非公開仕様で変わりうるため、取得ロジックはこのファイルに隔離する。
 * 取得できないときは null を返し、呼び出し側は表示を出さない。
 *
 * 実機確認済み（2026-12-31）。スライドショーの入り方が2通りあり、DOM が異なる:
 *  1. /present を直接開く: トップ文書に .sketchyViewerContainer があり、
 *     <div class="punch-viewer-svgpage-a11yelement" role="img" aria-label="スライド 2/159: ">
 *     が現在のスライドに1つだけある。
 *  2. 編集画面の「スライドショー」: .punch-full-screen-element(オーバーレイ) の中の
 *     iframe.punch-present-iframe (about:blank, 同一オリジン) の中に 1. と同じ DOM がある。
 */
export interface Position {
  page: number
  total: number
}

const VIEWER_SELECTOR = '.sketchyViewerContainer, .punch-viewer-content, .punch-viewer-container'
const A11Y_SELECTOR = '.punch-viewer-svgpage-a11yelement[aria-label]'
const OVERLAY_SELECTOR = '.punch-full-screen-element'
const IFRAME_SELECTOR = 'iframe.punch-present-iframe'

// 「スライド 3/12」「Slide 3 of 12」など
const POS_RE = /(\d+)\s*(?:\/|of|枚中の?)\s*(\d+)/i

/** スライドを描画している文書（トップ文書と、発表用 iframe の中身） */
function viewerDocs(): Document[] {
  const docs: Document[] = [document]
  for (const f of document.querySelectorAll<HTMLIFrameElement>(IFRAME_SELECTOR)) {
    try {
      if (f.contentDocument) docs.push(f.contentDocument)
    } catch {
      // クロスオリジンなら読めないので無視する
    }
  }
  return docs
}

/** スライドショー画面かどうか */
export function isPresenting(): boolean {
  return viewerDocs().some((d) => !!d.querySelector(VIEWER_SELECTOR))
}

/** タイマーを付ける先。オーバーレイがあればその中（全画面でも隠れない）、なければ body */
export function mountTarget(): HTMLElement {
  return document.querySelector<HTMLElement>(OVERLAY_SELECTOR) ?? document.body
}

function parse(text: string): Position | null {
  const m = POS_RE.exec(text)
  if (!m) return null
  const page = Number(m[1])
  const total = Number(m[2])
  return total >= 1 && page >= 1 && page <= total ? { page, total } : null
}

export function readPosition(): Position | null {
  for (const d of viewerDocs()) {
    const el = d.querySelector<HTMLElement>(A11Y_SELECTOR)
    const pos = el ? parse(el.getAttribute('aria-label') ?? '') : null
    if (pos) return pos
  }
  return null
}
