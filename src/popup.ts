import { ART_KEYS, ART_SETS, buildFigureElement, DEFAULT_ART, resolveArt, type ArtKey, type CustomImages } from './core'
import { DEFAULTS, loadSettings, saveBasic, saveImages } from './settings'

const duration = document.getElementById('duration') as HTMLInputElement
const enabled = document.getElementById('enabled') as HTMLInputElement
const art = document.getElementById('art') as HTMLSelectElement
const msg = document.getElementById('msg') as HTMLElement

let images: CustomImages = {}

for (const s of Object.values(ART_SETS)) {
  const o = document.createElement('option')
  o.value = s.id
  o.textContent = s.name
  art.append(o)
}

/** 画像1枚を 128px 以内に縮小して data URI にする（storage の容量を抑える） */
function shrink(file: File, max = 128): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.max(1, Math.round(img.width * k))
      c.height = Math.max(1, Math.round(img.height * k))
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/png'))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('画像を読み込めませんでした'))
    }
    img.src = url
  })
}

/** サムネイル。プリセットは SVG を data URI にせず、DOM で作った SVG を直接使う */
function renderThumbs() {
  const set = resolveArt(art.value)
  for (const row of document.querySelectorAll<HTMLElement>('.img-row')) {
    const key = row.dataset.key as ArtKey
    const old = row.querySelector('.thumb') as HTMLElement
    let next: Element
    if (images[key]) {
      const i = document.createElement('img')
      i.src = images[key]!
      next = i
    } else {
      next = buildFigureElement(document, set[key])
    }
    next.setAttribute('class', 'thumb')
    next.setAttribute('width', '32')
    next.setAttribute('height', '32')
    old.replaceWith(next)
  }
}

const saveAll = () =>
  saveBasic({ duration: Math.max(1, Number(duration.value) || DEFAULTS.duration), enabled: enabled.checked, art: art.value })

loadSettings().then((s) => {
  duration.value = String(s.duration)
  enabled.checked = s.enabled
  art.value = ART_SETS[s.art] ? s.art : DEFAULT_ART
  images = s.images
  renderThumbs()
})

duration.addEventListener('change', saveAll)
enabled.addEventListener('change', saveAll)
art.addEventListener('change', () => {
  saveAll()
  renderThumbs()
})

for (const row of document.querySelectorAll<HTMLElement>('.img-row')) {
  const key = row.dataset.key as ArtKey
  const input = row.querySelector('input[type=file]') as HTMLInputElement
  input.addEventListener('change', async () => {
    const f = input.files?.[0]
    if (!f) return
    msg.textContent = ''
    try {
      images = { ...images, [key]: await shrink(f) }
      await saveImages(images)
      renderThumbs()
    } catch (e) {
      msg.textContent = (e as Error).message
    }
    input.value = ''
  })
  row.querySelector('button')!.addEventListener('click', async () => {
    const { [key]: _drop, ...rest } = images
    images = rest
    await saveImages(images)
    renderThumbs()
  })
}

void ART_KEYS
