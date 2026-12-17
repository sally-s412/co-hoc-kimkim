// E2E tài khoản passkey trên hai "máy" (hai ngữ cảnh trình duyệt) với passkey ảo của Chromium (có PRF).
// Cần: npm run build && SYNC_DIR=<thư mục tạm> AUTH_RATE_PER_10MIN=500 PORT=4173 node scripts/vercel-local.mjs
const { chromium } = require('playwright');
const B = process.env.KK_URL || 'http://localhost:4173/';
const P = { id: 'pA', name: 'Máy A', calendar: 'solar', y: 1994, m: 3, d: 12, lunarLeap: false, timeMode: 'exact', hour: 9, minute: 15, placeId: 'hn', sex: 'female', revision: 1, createdAt: 1, updatedAt: 1 };
const PRF = process.env.PRF !== '0';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++ };
async function device(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('WebAuthn.enable');
  const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true, hasPrf: PRF } });
  return { ctx, p, cdp, authenticatorId, errs };
}
(async () => {
  const b = await chromium.launch();
  const A = await device(b);
  await A.p.goto(B); await A.p.evaluate((P) => { localStorage.setItem('kimkim.v1.profiles', JSON.stringify([P])); localStorage.setItem('kimkim.v1.onboarded', '1') }, P);
  await A.p.goto(B + '#/cua-toi'); await A.p.reload(); await A.p.waitForTimeout(800);
  await A.p.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await A.p.getByText('Đã đăng nhập').first().waitFor({ timeout: 15000 });
  const sess = await A.p.evaluate(() => JSON.parse(localStorage.getItem('kimkim.v1.auth.session')));
  ok(sess && sess.token && sess.mode === (PRF ? 'prf' : 'server'), 'Máy A: tạo tài khoản passkey, chế độ ' + sess?.mode);
  ok(await A.p.getByText(PRF ? 'mã hoá đầu-cuối' : 'mã hoá trên máy chủ').count() > 0, 'Máy A: hiển thị đúng mức bảo mật');
  // máy chủ không thấy mã đồng bộ khi có PRF
  const me = await A.p.evaluate(async (t) => (await fetch('/api/auth/me', { headers: { authorization: 'Bearer ' + t } })).json(), sess.token);
  const code = await A.p.evaluate(() => JSON.parse(localStorage.getItem('kimkim.v1.sync.config')).code);
  ok(PRF ? me.user.vault.mode === 'prf' && !me.user.vault.blob.includes(code) : me.user.vault.blob === code, 'Máy chủ giữ mã đồng bộ ' + (PRF ? 'đã bọc (không đọc được)' : 'dạng thường'));
  // Cùng máy, xoá sạch dữ liệu trình duyệt rồi đăng nhập lại (kiểm tra mở khoá PRF)
  const C = await A.ctx.newPage(); C.on('pageerror', (e) => A.errs.push(e.message));
  await A.p.evaluate(() => { const keep = localStorage.getItem('kimkim.v1.onboarded'); localStorage.clear(); localStorage.setItem('kimkim.v1.onboarded', keep) });
  await A.p.goto(B + '#/cua-toi'); await A.p.reload(); await A.p.waitForTimeout(700);
  ok(await A.p.evaluate(() => JSON.parse(localStorage.getItem('kimkim.v1.profiles') || '[]').length) === 0, 'Đã xoá sạch dữ liệu trên máy A');
  await A.p.getByRole('button', { name: 'Đăng nhập' }).click();
  await A.p.getByText('Đã đăng nhập').first().waitFor({ timeout: 15000 });
  ok(await A.p.evaluate(() => JSON.parse(localStorage.getItem('kimkim.v1.profiles') || '[]').some((x) => x.id === 'pA')), 'Đăng nhập lại bằng passkey (' + (PRF ? 'mở khoá PRF' : 'mã trên máy chủ') + ') → hồ sơ trở lại');
  await C.close();
  // Đăng xuất trên A: phiên bị huỷ trên máy chủ, hồ sơ vẫn còn trên máy
  const tokA = await A.p.evaluate(() => JSON.parse(localStorage.getItem('kimkim.v1.auth.session')).token);
  await A.p.getByRole('button', { name: 'Đăng xuất' }).click();
  await A.p.getByRole('button', { name: 'Xác nhận đăng xuất' }).click();
  await A.p.getByRole('button', { name: 'Tạo tài khoản' }).waitFor({ timeout: 8000 });
  const st = await A.p.evaluate(async (t) => (await fetch('/api/auth/me', { headers: { authorization: 'Bearer ' + t } })).status, tokA);
  const left = await A.p.evaluate(() => JSON.parse(localStorage.getItem('kimkim.v1.profiles') || '[]').length);
  ok(st === 401 && left === 1, 'Đăng xuất: phiên bị huỷ trên máy chủ (401), hồ sơ vẫn trên máy');

  // Đăng nhập lại trên A
  await A.p.getByRole('button', { name: 'Đăng nhập' }).click();
  await A.p.getByText('Đã đăng nhập').first().waitFor({ timeout: 15000 });

  const { credentials } = await A.cdp.send('WebAuthn.getCredentials', { authenticatorId: A.authenticatorId });
  ok(credentials.length === 1 && credentials[0].isResidentCredential, 'Passkey lưu trên thiết bị (discoverable)');

  // Máy B: chưa có gì, cùng passkey (giống iCloud Keychain đồng bộ).
  // Passkey ảo xuất ra KHÔNG kèm khoá PRF bí mật, nên với PRF máy B phải báo lỗi rõ ràng thay vì đọc sai.
  const Bd = await device(b);
  await Bd.cdp.send('WebAuthn.addCredential', { authenticatorId: Bd.authenticatorId, credential: credentials[0] });
  await Bd.p.goto(B); await Bd.p.evaluate(() => localStorage.setItem('kimkim.v1.onboarded', '1'));
  await Bd.p.goto(B + '#/cua-toi'); await Bd.p.reload(); await Bd.p.waitForTimeout(800);
  await Bd.p.getByRole('button', { name: 'Đăng nhập' }).click();
  if (PRF) {
    await Bd.p.getByText('không mở được khoá').waitFor({ timeout: 15000 });
    ok(await Bd.p.evaluate(() => !localStorage.getItem('kimkim.v1.auth.session') && !localStorage.getItem('kimkim.v1.sync.config')), 'Máy B (khoá PRF khác): báo không mở được khoá, không lưu phiên hay mã sai');
  } else {
    await Bd.p.getByText('Đã đăng nhập').first().waitFor({ timeout: 15000 });
    const profs = await Bd.p.evaluate(() => JSON.parse(localStorage.getItem('kimkim.v1.profiles') || '[]'));
    ok(profs.some((x) => x.id === 'pA' && x.name === 'Máy A'), 'Máy B: đăng nhập bằng passkey → hồ sơ của máy A đã về');
  }

  // Xoá tài khoản (từ A) → passkey trên máy B không còn đăng nhập được
  await A.p.getByRole('button', { name: 'Xoá tài khoản' }).click();
  await A.p.getByRole('button', { name: 'Xác nhận xoá tài khoản' }).click();
  await A.p.getByRole('button', { name: 'Tạo tài khoản' }).waitFor({ timeout: 8000 });
  if (!PRF) { await Bd.p.getByRole('button', { name: 'Đăng xuất' }).click(); await Bd.p.getByRole('button', { name: 'Xác nhận đăng xuất' }).click(); }
  await Bd.p.getByRole('button', { name: 'Đăng nhập' }).click();
  await Bd.p.getByText('không còn tài khoản').waitFor({ timeout: 8000 }).catch(() => {});
  ok(await Bd.p.getByText('không còn tài khoản').count() > 0, 'Sau khi xoá tài khoản: passkey cũ không đăng nhập được');
  const vault = await A.p.evaluate(async () => (await fetch('/api/sync/health')).status);
  ok(vault === 200, 'Máy chủ đồng bộ vẫn chạy');
  ok(A.errs.length === 0 && Bd.errs.length === 0, 'Không lỗi JS: ' + A.errs.concat(Bd.errs).join(' | '));
  await b.close();
  process.exitCode = fails ? 1 : 0;
})();
