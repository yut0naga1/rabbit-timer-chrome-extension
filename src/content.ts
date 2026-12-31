import { ART_KEYS, buildFigureElement, COLORS, computeState, resolveArt, type ArtKey } from './core'
import { isPresenting, mountTarget, readPosition } from './detect'
import { DEFAULTS, loadSettings, type Settings } from './settings'

let settings: Settings = { ...DEFAULTS }
let paused = false
// 経過時間は実時刻から求める（タイマーの呼び出しが間引かれても遅れないように）
let bankedMs = 0
let runningSince: number | null = null

const elapsedSec = () => Math.floor((bankedMs + (runningSince === null ? 0 : Date.now() - runningSince)) / 1000)

function setPaused(next: boolean) {
  if (next && runningSince !== null) {
    bankedMs += Date.now() - runningSince
    runningSince = null
  } else if (!next && paused) {
    runningSince = Date.now()
  }
  paused = next
}

function resetClock() {
  bankedMs = 0
  runningSince = null
  paused = false
}
let host: HTMLElement | null = null
let root: ShadowRoot | null = null

const CSS = `
:host { all: initial; }
.wrap { position: fixed; left: 0; right: 0; bottom: 0; padding: 0 28px 8px; z-index: 2147483647;
  font: 13px/1 system-ui, sans-serif; color: #fff; pointer-events: none; display: flex; flex-direction: column; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
.track { position: relative; height: 6px; margin: 50px 72px 6px 0; border-radius: 3px; background: rgba(110,110,110,.55); box-shadow: 0 0 0 1px rgba(255,255,255,.35); }
.fill { height: 100%; border-radius: 3px; transition: width 1s linear, background .3s; }
.runner { position: absolute; top: -45px; width: 48px; height: 48px; transform: translateX(-50%); }
.runner > svg, .runner > img, .goal > svg, .goal > img { display: block; width: 100%; height: 100%; object-fit: contain; }
.rabbit { transition: left 1s linear; }
.turtle { transition: left .4s ease; }
.hop { animation: hop .6s ease-in-out infinite alternate; }
.goal { position: absolute; right: -24px; top: -45px; width: 48px; height: 48px; }
.flag { position: absolute; left: calc(100% + 26px); bottom: 0; height: 40px; border-left: 3px solid #fff; box-shadow: -1px 0 0 #444; }
.flag-text { display: block; padding: 4px 6px; border: 1px solid #444; border-left: 0; border-radius: 0 4px 4px 0; background: #fff; color: #222; text-shadow: none; font: 700 12px/1 system-ui, sans-serif; font-variant-numeric: tabular-nums; white-space: nowrap; }
.info { align-self: flex-end; display: inline-flex; gap: 8px; align-items: center; padding: 4px 8px; border-radius: 10px; background: rgba(0,0,0,.55); pointer-events: auto; cursor: pointer; user-select: none; }
.time { font-variant-numeric: tabular-nums; font-weight: 700; }
@keyframes hop { to { transform: translateX(-50%) translateY(-4px); } }
`

/** innerHTML は Google スライドの Trusted Types で拒否されるため、DOM API で組み立てる */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '', ...children: Node[]) {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text) e.textContent = text
  e.append(...children)
  return e
}

function mount() {
  const h = document.createElement('div')
  const r = h.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = CSS
  const info = el('div', 'info', '', el('span', 'time'), el('span', 'label'))
  r.append(
    style,
    el(
      'div',
      'wrap',
      '',
      el(
        'div',
        'track',
        '',
        el('div', 'fill'),
        el('span', 'runner turtle'),
        el('span', 'runner rabbit hop'),
        el('span', 'goal'),
        el('span', 'flag', '', el('span', 'flag-text')),
      ),
      info,
    ),
  )
  // クリックで一時停止、ダブルクリックでリセット（クリックはダブルクリック判定の猶予後に確定）
  let clickTimer: ReturnType<typeof setTimeout> | undefined
  info.addEventListener('click', () => {
    clearTimeout(clickTimer)
    clickTimer = setTimeout(() => setPaused(!paused), 250)
  })
  info.addEventListener('dblclick', () => {
    clearTimeout(clickTimer)
    resetClock()
    runningSince = Date.now()
  })
  mountTarget().appendChild(h)
  // 組み立てに失敗したときに半端な host を残さないよう、最後に代入する
  host = h
  root = r
  artKey = ''
  applyArt()
}

/** イラストの描き替え。プリセット(SVG)は DOM API、自分の画像は <img> で入れる */
let artKey = ''
function applyArt() {
  const key = JSON.stringify([settings.art, settings.images])
  if (!root || key === artKey) return
  artKey = key
  const set = resolveArt(settings.art)
  for (const k of ART_KEYS as ArtKey[]) {
    const slot = root.querySelector(`.${k === 'goal' ? 'goal' : k}`) as HTMLElement
    const custom = settings.images[k]
    if (custom) {
      const img = document.createElement('img')
      img.src = custom
      slot.replaceChildren(img)
    } else {
      slot.replaceChildren(buildFigureElement(document, set[k]))
    }
  }
}

function unmount() {
  host?.remove()
  host = null
  root = null
}

function render() {
  // 発表終了でオーバーレイごと消えた場合は、次の発表で作り直せるよう参照を捨てる
  if (host && !host.isConnected) {
    host = null
    root = null
  }
  const presenting = isPresenting()
  // 発表を終えたら、次の発表は最初から数える
  if (!presenting) resetClock()
  const pos = settings.enabled && presenting ? readPosition() : null
  if (!pos) return unmount()
  if (!host) mount()
  if (!paused && runningSince === null) runningSince = Date.now()
  const v = computeState({ elapsed: elapsedSec(), durationSec: settings.duration * 60, page: pos.page, total: pos.total })
  applyArt()
  const color = COLORS[v.state]
  const q = <T extends HTMLElement>(s: string) => root!.querySelector(s) as T
  const fill = q('.fill')
  fill.style.width = `${v.timeRatio * 100}%`
  fill.style.background = color
  q('.rabbit').style.left = `${v.timeRatio * 100}%`
  q('.rabbit').classList.toggle('hop', !paused)
  q('.turtle').style.left = `${v.slideRatio * 100}%`
  q('.flag-text').textContent = `${pos.page}/${pos.total}`
  const t = q('.time')
  t.textContent = v.remaining
  t.style.color = color
  q('.label').textContent = paused ? '一時停止中（クリックで再開）' : v.label
}

async function init() {
  settings = await loadSettings()
  chrome.storage.onChanged.addListener(async () => {
    settings = await loadSettings()
  })
  setInterval(render, 250)
}
init()
