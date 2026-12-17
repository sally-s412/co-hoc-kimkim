# Phiên tiếp theo

Nhánh: `claude/new-session-0eev1a` (dựa trên `main@375da8c`). Đợt 17/12: giao diện Spectrum, passkey, chọn ngày theo lá số — xem cuối `docs/DESIGN_DIRECTION.md`. Đọc `docs/AUDIT.md`, `docs/IMPLEMENTATION_STATUS.md` trước.

## Đã quyết (10/12/2026)
Đăng nhập bằng passkey (17/12, thay cho local-only) · palette Neon Mystic · slogan giữ · Tử Vi Toàn Thư, Bát Tự đổi ngày 23:00, chiêm tinh Tropical/Placidus · mascot = ảnh KimKim cắt nền.

## Còn mở cho Sally
1. **Triển khai Vercel** (đã chuẩn bị `vercel.json` + `api/`): import repo trên Vercel, đặt `GEMINI_API_KEY`, gắn Upstash Redis (tự đặt `KV_REST_API_*`) rồi Redeploy. Chưa gắn Redis thì giao diện báo "máy chủ chưa bật đồng bộ". (Nếu vẫn dùng Render: đặt `SYNC_REDIS_REST_URL`/`SYNC_REDIS_REST_TOKEN`.)
2. Duyệt palette Neon Mystic trên điện thoại thật.
3. Không làm: nhắc lịch/ngày giỗ, bộ biểu cảm KimKim (đã quyết).

## Việc kỹ thuật kế tiếp (theo thứ tự)
1. Kiểm trên iPhone/Android thật: passkey (Face ID, iCloud Keychain, PRF trên Safari 18+), safe area, bàn phím, sheet. Mới thử bằng authenticator ảo của Chromium.
1b. Thẻ tóm tắt cho kết quả gieo quẻ và Chiêm tinh.
2. Lời tiên sinh lớp 2: thân vượng/nhược + dụng thần (cần quy tắc được chốt và ca kiểm chứng), đại vận hiện hành trong kỳ tháng.
3. Làm lại màn chi tiết Lá số Tử Vi theo style mới (lưới 12 cung gọn hơn trên 360px, chế độ đọc danh sách).
5. Tách chunk (iztro, nội dung) để bundle < 900 KB; bump cache service worker khi phát hành.
6. Chiêm tinh lớp 2: vận hạn theo tuần/tháng (ingress, trạm nghịch/thuận hành), synastry cho Tương hợp.
7. Cho KimKim AI đọc `Insight.basis` qua một tool chỉ đọc để giải thích "vì sao" — giữ quy tắc AI không tự tính.

## Lệnh kiểm
`npx tsc -b && npm run lint && npx vitest run && npx vite build` rồi `npx vite preview --port 4173 &` và `node scripts/e2e-smoke.cjs`; đồng bộ: `SYNC_DIR=/tmp/kk-sync node server/index.mjs &` rồi `node scripts/e2e-sync.cjs`. Giống Vercel: `npm run build && SYNC_DIR=/tmp/kk-sync AUTH_RATE_PER_10MIN=500 node scripts/vercel-local.mjs &` rồi `e2e-smoke`, `e2e-sync`, `e2e-auth`, `qa-ui`.
