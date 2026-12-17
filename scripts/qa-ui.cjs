// QA giao diện: tràn ngang, vùng chạm < 44px, tương phản chữ (WCAG AA) trên các trang chính.
// Cần app chạy ở BASE (mặc định http://localhost:4173/). Chạy: node scripts/qa-ui.cjs
// Tương phản tính trong trình duyệt từ màu thật (ghép lớp nền rgba; nền gradient lấy điểm màu kém nhất).
const { chromium } = require('playwright');
const B = process.env.BASE || 'http://localhost:4173/';
const PAGES = ['/', '/?mau=1', '/van-trinh?p=sample-an&ky=week', '/van-trinh?p=sample-an&ky=day', '/lich/chon-ngay?p=sample-an', '/lich', '/lich/doi-ngay',
  '/la-so', '/la-so/tu-vi?p=sample-an', '/la-so/bat-tu?p=sample-an', '/la-so/chiem-tinh?p=sample-an', '/la-so/tuong-hop', '/la-so/ho-so', '/la-so/ho-so/moi',
  '/gieo-que', '/gieo-que/mai-hoa', '/kham-pha/kinh-dich', '/kham-pha/xin-xam', '/kham-pha/kinh-dich/thu-vien', '/cua-toi', '/so-tay', '/thuat-ngu', '/gioi-thieu'];
const WIDTHS = (process.env.WIDTHS || '360,390,430,1280').split(',').map(Number);

function audit() {
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1] };
  const over = (top, bot) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + bot[i] * (1 - a)).concat(1) };
  const lum = (c) => { const v = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) };
  const bgs = (el) => {
    const layers = []; let e = el;
    while (e && e.nodeType === 1) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage)) {
        const stops = [...cs.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map((m) => parse(m[0])).filter((c) => c[3] >= 0.99);
        if (stops.length) return { layers, base: stops };
      }
      const c = parse(cs.backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 0.99) return { layers, base: null } }
      e = e.parentElement;
    }
    return { layers, base: [parse(getComputedStyle(document.body).backgroundColor) || [255, 255, 255, 1]] };
  };
  const out = { overflow: document.documentElement.scrollWidth - innerWidth, small: [], contrast: [] };
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0' };
  const name = (el) => (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
  for (const el of document.querySelectorAll('main a, main button, main select, main input:not([type=hidden]), main summary, nav a, nav button')) {
    if (!vis(el) || el.closest('.prose p, .prose li, p, li.inline')) continue;
    if (el.matches('.disclosure summary *')) continue;
    const r = (el.matches('input[type=checkbox], input[type=radio]') && el.closest('label') || el).getBoundingClientRect();
    if (r.height < 44 && r.width < 44) out.small.push(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} "${name(el)}" ${Math.round(r.width)}×${Math.round(r.height)}`);
    else if (r.height < 40 && !el.matches('input[type=checkbox], input[type=radio]')) out.small.push(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} "${name(el)}" cao ${Math.round(r.height)}`);
  }
  const seen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el) || ['SCRIPT', 'STYLE', 'svg', 'path'].includes(el.tagName)) continue;
    if (el.closest('svg, [aria-hidden=true], .aurora, :disabled, [aria-disabled=true], .segmented button[aria-pressed=true]')) continue; // nút đang chọn có seg-thumb trắng phía sau
    const txt = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (!txt) continue;
    const cs = getComputedStyle(el);
    let fg = parse(cs.color); if (!fg) continue;
    const { layers, base } = bgs(el);
    let worst = Infinity;
    for (const b0 of base || [[0, 0, 0, 1]]) {
      let bg = base ? b0 : layers[layers.length - 1];
      for (let i = layers.length - (base ? 1 : 2); i >= 0; i--) bg = over(layers[i], bg);
      const f = fg[3] < 1 ? over(fg, bg) : fg;
      worst = Math.min(worst, ratio(f, bg));
    }
    const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
    const min = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;
    if (worst < min) { const k = `${el.className}|${cs.color}`; if (seen.has(k)) continue; seen.add(k); out.contrast.push(`"${txt.slice(0, 30)}" .${(el.className || el.tagName).toString().split(' ')[0]} ${worst.toFixed(2)} < ${min}`) }
  }
  return out;
}

(async () => {
  const b = await chromium.launch();
  let problems = 0;
  for (const theme of ['light', 'dark']) for (const w of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(B + '#/'); await p.evaluate((t) => localStorage.setItem('kimkim.v1.settings', JSON.stringify({ theme: t })), theme); await p.reload();
    for (const path of PAGES) {
      await p.goto(B + '#' + path); await p.waitForTimeout(path.includes('la-so/') || path.includes('van-trinh') ? 1300 : 600);
      const r = await p.evaluate(audit);
      const issues = [];
      if (r.overflow > 1) issues.push('tràn ngang ' + r.overflow + 'px');
      if (r.small.length) issues.push('chạm nhỏ: ' + r.small.slice(0, 6).join('; ') + (r.small.length > 6 ? ` …(+${r.small.length - 6})` : ''));
      if (r.contrast.length) issues.push('tương phản: ' + r.contrast.slice(0, 6).join('; ') + (r.contrast.length > 6 ? ` …(+${r.contrast.length - 6})` : ''));
      if (issues.length) { problems++; console.log(`[${theme} ${w}] ${path}\n   ${issues.join('\n   ')}`) }
    }
    await ctx.close();
  }
  console.log(problems ? `${problems} trang có vấn đề` : 'OK: không có vấn đề');
  await b.close();
  process.exit(problems ? 1 : 0);
})();
