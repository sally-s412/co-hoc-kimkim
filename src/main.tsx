import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/noto-serif/latin-600.css'
import '@fontsource/noto-serif/vietnamese-600.css'
import '@fontsource/noto-serif/latin-700.css'
import '@fontsource/noto-serif/vietnamese-700.css'
import '@fontsource/noto-serif/latin-500-italic.css'
import '@fontsource/noto-serif/vietnamese-500-italic.css'
import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/latin-500.css'
import '@fontsource/be-vietnam-pro/vietnamese-500.css'
import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'
import '@fontsource/be-vietnam-pro/latin-700.css'
import '@fontsource/be-vietnam-pro/vietnamese-700.css'
import '@fontsource/be-vietnam-pro/latin-800.css'
import '@fontsource/be-vietnam-pro/vietnamese-800.css'
import './design-system/tokens.css'
import './design-system/components.css'
import './pages/pages.css'
import './design-system/nepviet.css'
import './design-system/theme.css'
import './pages/home.css'
import './design-system/spectrum.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Tạm dừng hiệu ứng nền (cực quang) khi trang không hiển thị.
const syncHidden = () => document.documentElement.toggleAttribute('data-hidden', document.hidden)
document.addEventListener('visibilitychange', syncHidden)
syncHidden()

// PWA: đăng ký service worker nếu được phép (bỏ qua lỗi trong môi trường nhúng)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  })
}
