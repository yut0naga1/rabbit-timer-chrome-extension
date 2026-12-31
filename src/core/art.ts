/**
 * うさぎ・かめ・ゴールのイラスト定義。
 * - すべて 64x64 の viewBox、右向き。
 * - 図形データ(Shape)で持ち、DOM API(createElementNS)で SVG を組み立てる
 *   （Google スライドは Trusted Types で innerHTML を拒否するため）。
 *   SVG 文字列・data URI への変換も用意している。
 */
export type ArtKey = 'rabbit' | 'turtle' | 'goal'
export const ART_KEYS: ArtKey[] = ['rabbit', 'turtle', 'goal']

export interface Shape {
  t: 'path' | 'circle' | 'ellipse' | 'rect'
  a: Record<string, string | number>
}

export interface Figure {
  viewBox: string
  shapes: Shape[]
}

export interface ArtSet {
  id: string
  name: string
  rabbit: Figure
  turtle: Figure
  goal: Figure
}

/** 自分の画像（URL か data URI）。指定したものだけプリセットを置き換える */
export type CustomImages = Partial<Record<ArtKey, string>>

interface Palette {
  body: string
  line: string
  ear: string
  cheek: string
  nose: string
  shell: string
  shellDark: string
  skin: string
  belly: string
}

const CUTE: Palette = {
  body: '#ffffff',
  line: '#6b4f45',
  ear: '#ffc2d1',
  cheek: '#ffb3c1',
  nose: '#ff8fa3',
  shell: '#7ccf94',
  shellDark: '#4fa86c',
  skin: '#b5e3a8',
  belly: '#f0e0a8',
}

const SIMPLE: Palette = {
  body: '#ffffff',
  line: '#2b2b2b',
  ear: '#e6e6e6',
  cheek: 'none',
  nose: '#2b2b2b',
  shell: '#ececec',
  shellDark: '#2b2b2b',
  skin: '#ffffff',
  belly: '#ffffff',
}

const SW = 2.4
const st = (p: Palette) => ({ stroke: p.line, 'stroke-width': SW, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })

function rabbit(p: Palette): Figure {
  const s = st(p)
  return {
    viewBox: '0 0 64 64',
    shapes: [
      // 耳（奥）
      { t: 'ellipse', a: { cx: 41, cy: 14, rx: 4.2, ry: 10, transform: 'rotate(-12 41 14)', fill: p.body, ...s } },
      { t: 'ellipse', a: { cx: 41, cy: 15, rx: 2, ry: 6, transform: 'rotate(-12 41 15)', fill: p.ear } },
      // 耳（手前）
      { t: 'ellipse', a: { cx: 51, cy: 13, rx: 4.2, ry: 10, transform: 'rotate(8 51 13)', fill: p.body, ...s } },
      { t: 'ellipse', a: { cx: 51, cy: 14, rx: 2, ry: 6, transform: 'rotate(8 51 14)', fill: p.ear } },
      // しっぽ・後ろ足・体・前足
      { t: 'circle', a: { cx: 9, cy: 43, r: 5.5, fill: p.body, ...s } },
      { t: 'ellipse', a: { cx: 17, cy: 57, rx: 9, ry: 3.6, fill: p.body, ...s } },
      { t: 'ellipse', a: { cx: 29, cy: 44, rx: 20, ry: 13, fill: p.body, ...s } },
      { t: 'ellipse', a: { cx: 42, cy: 57, rx: 6.5, ry: 3.2, fill: p.body, ...s } },
      // 頭と顔
      { t: 'circle', a: { cx: 47, cy: 31, r: 12, fill: p.body, ...s } },
      { t: 'circle', a: { cx: 52, cy: 28, r: 2, fill: p.line } },
      { t: 'circle', a: { cx: 52.7, cy: 27.3, r: 0.7, fill: '#ffffff' } },
      { t: 'circle', a: { cx: 50, cy: 35, r: 3, fill: p.cheek, opacity: 0.75 } },
      { t: 'circle', a: { cx: 58.5, cy: 32, r: 1.7, fill: p.nose } },
      { t: 'path', a: { d: 'M57 35 Q55 37.2 53 36', fill: 'none', ...s, 'stroke-width': 1.6 } },
    ],
  }
}

function turtle(p: Palette): Figure {
  const s = st(p)
  return {
    viewBox: '0 0 64 64',
    shapes: [
      { t: 'path', a: { d: 'M8 48 L1.5 50 L7 43 Z', fill: p.skin, ...s } },
      // 足
      { t: 'rect', a: { x: 12, y: 46, width: 10, height: 10, rx: 4.5, fill: p.skin, ...s } },
      { t: 'rect', a: { x: 33, y: 46, width: 10, height: 10, rx: 4.5, fill: p.skin, ...s } },
      // 甲羅・腹・模様
      { t: 'path', a: { d: 'M6 48 Q6 18 27.5 18 Q49 18 49 48 Z', fill: p.shell, ...s } },
      { t: 'path', a: { d: 'M27.5 18 V46 M15 28 Q27.5 36 40 28 M10.5 40 Q27.5 44 44 40', fill: 'none', ...st({ ...p, line: p.shellDark }), 'stroke-width': 2 } },
      { t: 'rect', a: { x: 6, y: 46, width: 43, height: 5, rx: 2.5, fill: p.belly, ...s } },
      // 頭と顔
      { t: 'circle', a: { cx: 53, cy: 38, r: 8.5, fill: p.skin, ...s } },
      { t: 'circle', a: { cx: 56.5, cy: 36, r: 1.8, fill: p.line } },
      { t: 'circle', a: { cx: 57.1, cy: 35.4, r: 0.6, fill: '#ffffff' } },
      { t: 'circle', a: { cx: 54.5, cy: 42, r: 2.4, fill: p.cheek, opacity: 0.75 } },
      { t: 'path', a: { d: 'M58.5 41.5 Q57 44 54.5 43.5', fill: 'none', ...s, 'stroke-width': 1.6 } },
    ],
  }
}

function carrot(p: Palette): Figure {
  const s = st(p)
  const leaf = p === CUTE ? '#5fb36b' : '#ececec'
  const body = p === CUTE ? '#ff9a3c' : '#ffffff'
  const groove = p === CUTE ? '#e57a1a' : p.line
  return {
    viewBox: '0 0 64 64',
    shapes: [
      { t: 'path', a: { d: 'M32 20 Q22 8 17 10 Q21 17 29 22 Z', fill: leaf, ...s } },
      { t: 'path', a: { d: 'M32 20 Q31 5 36 3 Q38 13 35 22 Z', fill: leaf, ...s } },
      { t: 'path', a: { d: 'M32 20 Q43 9 48 12 Q42 17 35 22 Z', fill: leaf, ...s } },
      { t: 'path', a: { d: 'M19 22 Q32 15 45 22 Q47 25 43 31 L33.5 60 Q32 62.5 30.5 60 L21 31 Q17 25 19 22 Z', fill: body, ...s } },
      { t: 'path', a: { d: 'M25 32 H30 M35 42 H40 M28 50 H33', fill: 'none', stroke: groove, 'stroke-width': 2, 'stroke-linecap': 'round' } },
    ],
  }
}

/** 市松模様の旗（シンプル用のゴール） */
function flag(p: Palette): Figure {
  const s = st(p)
  const shapes: Shape[] = [
    { t: 'path', a: { d: 'M16 5 V61', fill: 'none', ...s, 'stroke-width': 3 } },
    { t: 'rect', a: { x: 16, y: 8, width: 36, height: 27, fill: p.body, ...s } },
  ]
  const c = 9
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 3; row++) {
      if ((col + row) % 2 === 0) shapes.push({ t: 'rect', a: { x: 16 + col * c, y: 8 + row * c, width: c, height: c, fill: p.line } })
    }
  }
  shapes.push({ t: 'rect', a: { x: 16, y: 8, width: 36, height: 27, fill: 'none', ...s } })
  return { viewBox: '0 0 64 64', shapes }
}

export const ART_SETS: Record<string, ArtSet> = {
  cute: { id: 'cute', name: 'かわいい', rabbit: rabbit(CUTE), turtle: turtle(CUTE), goal: carrot(CUTE) },
  simple: { id: 'simple', name: 'シンプル', rabbit: rabbit(SIMPLE), turtle: turtle(SIMPLE), goal: flag(SIMPLE) },
}

export const DEFAULT_ART = 'cute'

/** 未知の id はデフォルトに戻す */
export function resolveArt(id: string | undefined): ArtSet {
  return (id && ART_SETS[id]) || ART_SETS[DEFAULT_ART]
}

const attrs = (a: Shape['a']) =>
  Object.entries(a)
    .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
    .join(' ')

/** SVG 文字列（<img src> に使う） */
export function figureSvg(fig: Figure): string {
  const body = fig.shapes.map((s) => `<${s.t} ${attrs(s.a)}/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fig.viewBox}">${body}</svg>`
}

export function figureDataUri(fig: Figure): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(figureSvg(fig))}`
}

/** DOM API で SVG 要素を作る（innerHTML 不使用） */
export function buildFigureElement(doc: Document, fig: Figure): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg'
  const svg = doc.createElementNS(NS, 'svg')
  svg.setAttribute('viewBox', fig.viewBox)
  for (const s of fig.shapes) {
    const el = doc.createElementNS(NS, s.t)
    for (const [k, v] of Object.entries(s.a)) el.setAttribute(k, String(v))
    svg.appendChild(el)
  }
  return svg
}
