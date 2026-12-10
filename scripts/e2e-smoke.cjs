// Smoke E2E cho các luồng chính. Chạy: npx vite build && npx vite preview --port 4173 & node scripts/e2e-smoke.cjs
// Cần Playwright + Chromium (có sẵn trong môi trường cloud). Đổi URL bằng biến KK_URL.

const { chromium } = require('playwright');
const B = process.env.KK_URL || 'http://localhost:4173/';
const P = { id: 'p1', name: 'Sally thử', calendar: 'solar', y: 1992, m: 8, d: 15, lunarLeap: false, timeMode: 'exact', hour: 7, minute: 30, placeId: 'hn', sex: 'female', revision: 1, createdAt: 1, updatedAt: 1 };
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1 };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(B); await p.evaluate(P => localStorage.setItem('kimkim.v1.profiles', JSON.stringify([P])), P);
  await p.goto(B + '#/'); await p.reload(); await p.waitForTimeout(600);
  const t1 = await p.locator('.hv-word-title').first().innerText();
  const c1 = await p.evaluate(() => localStorage.getItem('kimkim.v1.insights.v1'));
  ok(/Chào Sally thử/.test(await p.locator('.hv-hello').innerText()) && (await p.locator('h1').first().innerText()) === 'Hôm nay', 'Home chào theo tên hồ sơ, tiêu đề Hôm nay');
  await p.reload(); await p.waitForTimeout(600);
  const t2 = await p.locator('.hv-word-title').first().innerText();
  const c2 = await p.evaluate(() => localStorage.getItem('kimkim.v1.insights.v1'));
  ok(t1 === t2 && c1 === c2 && c1, 'Reload cùng ngày: cùng thông điệp, cache không đổi (generatedAt giữ nguyên)');
  // sửa giờ sinh
  await p.evaluate(P => localStorage.setItem('kimkim.v1.profiles', JSON.stringify([{ ...P, hour: 23, minute: 40, revision: 2 }])), P);
  await p.reload(); await p.waitForTimeout(600);
  const n = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('kimkim.v1.insights.v1'))).length);
  ok(n === 2, 'Sửa giờ sinh → bản tính mới, bản cũ được giữ (' + n + ' bản)');
  // Bộ chọn kỳ trên Home: đổi nội dung thật + URL, không cuộn lại đầu trang
  await p.evaluate(() => window.scrollTo(0, 300)); const y0 = await p.evaluate(() => scrollY)
  await p.getByRole('group', { name: 'Kỳ' }).getByRole('button', { name: 'Tháng' }).click(); await p.waitForTimeout(450);
  ok(p.url().includes('ky=month') && await p.locator('.month-grid .mg-day').count() >= 28 && await p.evaluate(() => scrollY) === y0, 'Home: chọn Tháng → lịch tháng, URL ?ky=month, giữ vị trí cuộn');
  await p.getByRole('group', { name: 'Kỳ' }).getByRole('button', { name: 'Tuần' }).click(); await p.waitForTimeout(450);
  ok(await p.locator('.hv-period .week-strip a').count() === 7 && /Tổng quan tuần này/.test(await p.locator('#dom-h').innerText()), 'Home: chọn Tuần → dải 7 ngày + tổng quan tuần');
  await p.getByRole('group', { name: 'Kỳ' }).getByRole('button', { name: 'Ngày' }).click(); await p.waitForTimeout(450);
  ok(await p.locator('.hstrip-track .hour').count() === 12, 'Home: chọn Ngày → 12 giờ trong ngày');
  // Lĩnh vực → sheet giải thích, Esc đóng và trả focus
  await p.locator('.domain').first().click(); await p.waitForTimeout(400);
  ok(await p.locator('.sheet .theme-sheet').isVisible(), 'Chạm lĩnh vực mở phần giải thích');
  await p.keyboard.press('Escape'); await p.waitForTimeout(700);
  ok(await p.locator('.sheet').count() === 0 && await p.evaluate(() => document.activeElement?.classList.contains('domain')), 'Esc đóng sheet có chuyển động, focus trở lại hàng đã chạm');
  // Vòng độ thuận: số trên vòng = tổng trong bảng cách tính
  const ringTxt = await p.locator('.hv-ring .ring-text b').first().innerText();
  await p.locator('.hv-ring').click(); await p.waitForTimeout(450);
  const total = await p.locator('.sheet .score-table tfoot td').innerText();
  ok(/^\d+%$/.test(ringTxt) && ringTxt === total + '%' && await p.getByText(/không phải xác suất/).count() > 0, 'Vòng độ thuận ' + ringTxt + ' khớp tổng trong bảng cách tính');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  // Lời tiên sinh → sheet đọc sâu
  await p.locator('.hv-word-main').click(); await p.waitForTimeout(400);
  await p.locator('.sheet summary', { hasText: 'Căn cứ' }).first().click();
  ok(await p.getByText(/Hồ sơ đã được sửa: có 1 bản tính trước đó/).isVisible(), 'Căn cứ nêu nguồn gốc phiên bản (r2, có bản cũ)');
  // nhật ký
  await p.getByRole('button', { name: 'Ghi vào nhật ký' }).first().click();
  await p.locator('textarea').fill('Ghi chú thử');
  await p.getByRole('button', { name: 'Lưu', exact: true }).click(); await p.waitForTimeout(300);
  const j = await p.evaluate(() => JSON.parse(localStorage.getItem('kimkim.v1.journal') || '[]'));
  ok(j.length === 1 && j[0].kind === 'insight' && j[0].note === 'Ghi chú thử', 'Lưu Lời tiên sinh + ghi chú vào nhật ký');
  // Vận trình tuần → ngày → back giữ kỳ
  await p.goto(B + '#/van-trinh?ky=week&ngay=2026-12-10'); await p.waitForTimeout(500);
  ok(await p.getByText('Tuần 7/12 – 13/12/2026').isVisible(), 'Tuần bắt đầu Thứ Hai (7/12)');
  await p.locator('.week-strip a').nth(2).click(); await p.waitForTimeout(400);
  ok(p.url().includes('ky=day') && p.url().includes('2026-12-09'), 'Chạm ngày trong tuần mở kỳ ngày');
  await p.goBack(); await p.waitForTimeout(400);
  ok(p.url().includes('ky=week'), 'Back giữ kỳ tuần');
  await p.getByRole('button', { name: 'Kỳ sau' }).click(); await p.waitForTimeout(300);
  ok(await p.getByText('Tuần 14/12 – 20/12/2026').isVisible(), 'Chuyển kỳ sau');
  // theme
  await p.goto(B + '#/cua-toi'); await p.waitForTimeout(400);
  await p.locator('select').filter({ hasText: 'Theo hệ thống' }).selectOption('dark'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'Chọn giao diện Tối');
  // Tử vi chạm cung
  await p.goto(B + '#/la-so/tu-vi?p=sample-an'); await p.waitForTimeout(1500);
  await p.locator('.tv-cell').nth(3).click(); await p.waitForTimeout(400);
  const dlg = p.getByRole('dialog');
  ok(await dlg.isVisible() && /Cung/.test(await dlg.getAttribute('aria-label')), 'Chạm cung Tử Vi mở sheet giải thích (' + (await dlg.getAttribute('aria-label')) + ')');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  ok(!(await dlg.isVisible()), 'Esc đóng sheet');
  // tab active
  await p.goto(B + '#/kham-pha/kinh-dich'); await p.waitForTimeout(400);
  ok(await p.locator('.bottom-nav a.active').innerText() === 'Gieo quẻ', 'Kinh Dịch thuộc tab Gieo quẻ');
  await p.goto(B + '#/so-tay'); await p.waitForTimeout(300);
  ok(await p.locator('.bottom-nav a.active').innerText() === 'Của tôi', 'Sổ tay thuộc tab Của tôi');
  // tab bar không che nội dung cuối trang
  await p.goto(B + '#/van-trinh?ky=week'); await p.waitForTimeout(500);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300);
  const last = await p.evaluate(() => { const els = [...document.querySelectorAll('main *')].filter(e => e.offsetParent); const r = els[els.length - 1].getBoundingClientRect(); const nav = document.querySelector('.bottom-nav').getBoundingClientRect(); return [r.bottom, nav.top] });
  ok(last[0] <= last[1] + 1, 'Cuối trang không bị tab bar che (' + last.map(Math.round) + ')');
  // chiêm tinh
  await p.goto(B + '#/la-so/chiem-tinh?p=sample-an'); await p.waitForTimeout(1500);
  ok(await p.locator('.wheel').isVisible() && /Sư Tử/.test(await p.locator('.big3').innerText()), 'Chiêm tinh: vòng bản đồ sao, Mặt Trời Sư Tử (mẫu An)');
  await p.goto(B + '#/la-so/chiem-tinh?p=sample-chi'); await p.waitForTimeout(1200);
  ok(await p.getByText(/Chưa rõ giờ sinh: không tính Cung Mọc/).isVisible(), 'Chiêm tinh không rõ giờ: không tính Cung Mọc, có cảnh báo');
  await p.goto(B + '#/la-so/chiem-tinh?p=sample-an&xem=van-han&ngay=2026-12-10'); await p.waitForTimeout(1500);
  ok(/Vận hạn chiêm tinh/.test(await p.locator('.word-hero-astro').innerText()) && await p.getByText(/Mặt Trăng ở Ma Kết/).count() > 0, 'Vận hạn chiêm tinh 10/12/2026: Mặt Trăng ở Ma Kết, có lời đọc');
  await p.click('button[aria-label="Ngày sau"]'); await p.waitForTimeout(800);
  ok(p.url().includes('ngay=2026-12-11'), 'Vận hạn: chuyển sang ngày sau, giữ trong URL');
  await p.goto(B + '#/van-trinh?p=sample-an&ky=day&ngay=2026-12-10'); await p.waitForTimeout(1500);
  ok(await p.getByText(/Chiêm tinh 10\/12|Chiêm tinh T5 10\/12|Chiêm tinh hôm nay/).count() > 0, 'Vận trình › Ngày có thẻ Chiêm tinh riêng');
  await p.goto(B + '#/gieo-que/mai-hoa'); await p.waitForTimeout(800);
  await p.click('button:has-text("Hai con số")'); await p.fill('#mh-a', '11'); await p.fill('#mh-b', '6');
  await p.click('button:has-text("Lập quẻ")'); await p.waitForTimeout(500);
  ok(/Hỏa Thủy Vị Tế/.test(await p.locator('h1').innerText()) && await p.locator('.mh-td').isVisible(), 'Mai Hoa: 11 & 6 → Hỏa Thủy Vị Tế, có Thể/Dụng');
  await p.reload(); await p.waitForTimeout(800);
  ok(/Hỏa Thủy Vị Tế/.test(await p.locator('h1').innerText()), 'Mai Hoa: reload giữ nguyên quẻ (không lập lại)');
  ok(errs.length === 0, 'Không lỗi JS: ' + errs.join(' | '));
  await b.close();
})();
