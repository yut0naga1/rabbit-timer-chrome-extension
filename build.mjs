import { build } from 'esbuild'
import { copyFileSync, cpSync, mkdirSync } from 'node:fs'

mkdirSync('dist', { recursive: true })
await build({
  entryPoints: { content: 'src/content.ts', popup: 'src/popup.ts' },
  bundle: true,
  outdir: 'dist',
  target: 'chrome110',
  format: 'iife',
})
for (const f of ['manifest.json', 'popup.html']) copyFileSync(f, `dist/${f}`)
cpSync('icons', 'dist/icons', { recursive: true })
console.log('built → dist (chrome://extensions で「パッケージ化されていない拡張機能を読み込む」)')
