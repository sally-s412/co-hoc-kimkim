// E2E đồng bộ hai thiết bị. Cần: `SYNC_DIR=/tmp/kk-sync node server/index.mjs` (cổng 8787) và `npx vite preview --port 4173`.
// Chạy: node scripts/e2e-sync.cjs
const { chromium } = require('playwright');
const B = process.env.BASE || 'http://localhost:4173/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const device = async () => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    return p;
  };
  const openSync = async (p) => { await p.waitForTimeout(300); const d = p.locator('details.disclosure', { has: p.locator('.sync-panel') }); if (!(await d.evaluate((e) => e.open))) await d.locator('summary').click(); };
  const A = await device();
  const Bd = await device();
  if (process.env.DEBUG) {
    Bd.on('response', async (r) => { if (r.url().includes('/api/sync/vault')) console.log('B', r.request().method(), r.status(), r.status() >= 400 ? (await r.text().catch(() => '')).slice(0, 120) : ''); });
    Bd.on('console', (m) => m.type() === 'error' && console.log('B console', m.text().slice(0, 200)));
  }
  const reqs = [];
  A.on('request', (r) => { if (r.url().includes('/api/sync/vault/') && r.method() === 'PUT') reqs.push(r.postData() || ''); });

  // Máy A: tạo hồ sơ, bật đồng bộ
  await A.goto(B + '#/');
  await A.evaluate(() => {
    const now = Date.now();
    localStorage.setItem('kimkim.v1.profiles', JSON.stringify([{ id: 'lan01', name: 'Lan Đồng Bộ', calendar: 'solar', y: 1995, m: 4, d: 20, lunarLeap: false, timeMode: 'unknown', placeId: 'hn', revision: 1, createdAt: now, updatedAt: now, sample: false }]));
  });
  await A.reload();
  await A.waitForTimeout(500);
  await A.goto(B + '#/cua-toi'); await openSync(A);
  await A.waitForTimeout(800);
  await A.click('button:has-text("Bật đồng bộ")');
  const code = (await A.locator('.sync-code').innerText()).trim();
  ok(/^[0-9A-Z]{4}(-[0-9A-Z]{4}){5}$/.test(code), 'Máy A: tạo mã đồng bộ ' + code.slice(0, 4) + '-…');
  await A.click('button:has-text("bật đồng bộ")');
  await A.waitForSelector('text=Lần cuối: vừa xong', { timeout: 10000 });
  ok(true, 'Máy A: đã bật, tải lên kho mã hoá');
  ok(reqs.length > 0 && !reqs.some((x) => x.includes('Lan') || x.includes('1995')), 'Dữ liệu gửi lên không chứa tên/ngày sinh dạng rõ');

  // Máy B: nhập mã → nhận hồ sơ
  await Bd.goto(B + '#/cua-toi'); await openSync(Bd);
  await Bd.waitForTimeout(800);
  await Bd.click('button:has-text("Nhập mã từ máy khác")');
  await Bd.fill('#sync-code', code.toLowerCase().replace(/-/g, ' '));
  await Bd.click('.sync-panel button:has-text("Đồng bộ")');
  await Bd.waitForSelector('text=Lần cuối: vừa xong', { timeout: 10000 });
  await Bd.goto(B + '#/la-so/ho-so');
  await Bd.waitForTimeout(600);
  ok(await Bd.getByText('Lan Đồng Bộ').count() > 0, 'Máy B: nhập mã (chữ thường, có khoảng trắng) → thấy hồ sơ từ máy A');

  // Máy B: lưu một quẻ vào nhật ký → máy A nhận
  await Bd.goto(B + '#/gieo-que/mai-hoa');
  await Bd.waitForTimeout(800);
  await Bd.click('button:has-text("Hai con số")');
  await Bd.fill('#mh-a', '11'); await Bd.fill('#mh-b', '6');
  await Bd.click('button:has-text("Lập quẻ")');
  await Bd.waitForTimeout(400);
  await Bd.click('button:has-text("Lưu")');
  await Bd.waitForTimeout(4500); // tự đồng bộ sau ~3 giây
  await A.goto(B + '#/cua-toi'); await openSync(A);
  await A.waitForTimeout(500);
  await A.click('button:has-text("Đồng bộ ngay")');
  await A.waitForTimeout(1500);
  await A.goto(B + '#/so-tay');
  await A.waitForTimeout(600);
  ok(await A.getByText(/Hỏa Thủy Vị Tế/).count() > 0, 'Máy A: nhận mục nhật ký Mai Hoa lưu ở máy B (tự đồng bộ)');

  // Máy A xoá hồ sơ → máy B mất hồ sơ, không bị hồi sinh
  await A.goto(B + '#/la-so/ho-so');
  await A.waitForTimeout(500);
  await A.click('button[aria-label^="Xoá Lan"]');
  await A.click('button:has-text("Xoá?")');
  await A.waitForTimeout(4500);
  await Bd.goto(B + '#/cua-toi'); await openSync(Bd);
  await Bd.waitForTimeout(500);
  await Bd.click('button:has-text("Đồng bộ ngay")');
  await Bd.waitForTimeout(1500);
  await Bd.goto(B + '#/la-so/ho-so');
  await Bd.waitForTimeout(600);
  if (process.env.DEBUG) {
    console.log('A tomb', await A.evaluate(() => localStorage.getItem('kimkim.v1.sync.tombstones')), 'A status', await A.evaluate(() => localStorage.getItem('kimkim.v1.sync.status')));
    console.log('B status', await Bd.evaluate(() => localStorage.getItem('kimkim.v1.sync.status')), 'B cfg', await Bd.evaluate(() => (localStorage.getItem('kimkim.v1.sync.config') || '').slice(-30)));
  }
  ok(await Bd.getByText('Lan Đồng Bộ').count() === 0, 'Xoá hồ sơ ở máy A → máy B cũng xoá, không hồi sinh');

  // Mã sai: không tạo kho mới
  const C = await device();
  await C.goto(B + '#/cua-toi'); await openSync(C);
  await C.waitForTimeout(800);
  await C.click('button:has-text("Nhập mã từ máy khác")');
  await C.fill('#sync-code', 'ZZZZ-ZZZZ-ZZZZ-ZZZZ-ZZZZ-ZZZZ');
  await C.click('.sync-panel button:has-text("Đồng bộ")');
  await C.waitForTimeout(1500);
  ok(await C.getByText(/Không tìm thấy dữ liệu cho mã này/).count() > 0 && await C.getByText('Đồng bộ nhiều máy · đang bật').count() === 0, 'Mã gõ sai: báo không tìm thấy, không tạo kho mới');

  // Xoá kho trên máy chủ từ A → B báo đã bị xoá
  await A.goto(B + '#/cua-toi'); await openSync(A);
  await A.waitForTimeout(500);
  await A.click('button:has-text("Xoá bản trên máy chủ")');
  await A.click('button:has-text("Xác nhận xoá trên máy chủ")');
  await A.waitForTimeout(1200);
  ok(await A.getByText('Bật đồng bộ').count() > 0, 'Máy A: xoá kho trên máy chủ, tự tắt đồng bộ');
  await Bd.goto(B + '#/cua-toi'); await openSync(Bd);
  await Bd.waitForTimeout(500);
  await Bd.click('button:has-text("Đồng bộ ngay")');
  await Bd.waitForTimeout(1200);
  ok(await Bd.getByText(/đã bị xoá/).count() > 0, 'Máy B: báo dữ liệu trên máy chủ đã bị xoá, có nút tải lên lại');

  ok(errs.length === 0, 'Không lỗi JS: ' + errs.join(' | '));
  console.log(`\n${pass} pass, ${fail} fail`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
