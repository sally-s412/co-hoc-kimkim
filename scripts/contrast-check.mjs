// Kiểm tra tương phản WCAG cho các cặp token Aurora Blue (đọc trực tiếp từ theme.css).
// Chạy: node scripts/contrast-check.mjs — thoát mã 1 nếu có cặp dưới ngưỡng.
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/design-system/theme.css', import.meta.url), 'utf8')
function block(sel) {
  const i = css.indexOf(sel)
  const body = css.slice(css.indexOf('{', i) + 1, css.indexOf('\n}', i))
  const vars = {}
  for (const m of body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) vars[m[1]] = m[2]
  return vars
}
const light = block(":root[data-theme='light'] {")
const dark = { ...light, ...block(":root[data-theme='dark'] {") }

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

// [chữ, nền, ngưỡng]
const PAIRS = [
  ['text', 'bg', 4.5], ['text', 'surface', 4.5], ['text', 'surface-2', 4.5], ['text', 'surface-raised', 4.5],
  ['text-2', 'bg', 4.5], ['text-2', 'surface', 4.5], ['text-2', 'surface-2', 4.5],
  ['text-3', 'bg', 4.5], ['text-3', 'surface', 4.5], ['text-3', 'surface-2', 4.5],
  ['primary', 'bg', 4.5], ['primary', 'surface', 4.5], ['primary', 'surface-2', 4.5], ['primary', 'primary-tint', 4.5],
  ['primary-deep', 'primary-tint', 4.5], ['on-primary', 'primary', 4.5],
  ['accent-text', 'accent-tint', 4.5], ['accent-text', 'surface', 4.5],
  ['good', 'good-tint', 4.5], ['good', 'surface', 4.5], ['care', 'care-tint', 4.5], ['care', 'surface', 4.5],
  ['text', 'good-tint', 4.5], ['text', 'care-tint', 4.5], ['text', 'primary-tint', 4.5],
  ['hairline-strong', 'surface', 1.4],
]
let bad = 0
for (const [name, t] of [['light', light], ['dark', dark]]) {
  for (const [f, b, min] of PAIRS) {
    if (!t[f] || !t[b]) { console.log(`?? ${name} thiếu ${f}/${b}`); bad++; continue }
    const r = ratio(t[f], t[b])
    const ok = r >= min
    if (!ok) bad++
    console.log(`${ok ? 'ok ' : 'LOW'} ${name.padEnd(5)} ${f.padEnd(15)} on ${b.padEnd(14)} ${r.toFixed(2)}${ok ? '' : ` < ${min}`}`)
  }
}
process.exit(bad ? 1 : 0)
