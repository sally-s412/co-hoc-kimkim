# Phiên tiếp theo

Nhánh: `claude/new-session-0eev1a` (dựa trên `main@3bbdf76`). Đọc `docs/AUDIT.md`, `docs/IMPLEMENTATION_STATUS.md` trước.

## Cần Sally quyết
1. **Tài khoản & đồng bộ**: giữ "chỉ trên thiết bị" (riêng tư tối đa, không server) hay làm đăng nhập + database (đồng bộ nhiều máy, mời bạn bè, link chia sẻ có token/thu hồi)? Brief §9/§12 giả định có server; hiện tại không có. Nếu làm: cần chọn host DB (vd. Render Postgres) và phương thức đăng nhập.
2. **Style & màu**: duyệt hoặc chỉnh palette Contemporary Mystic, slogan "Hiểu mình. Thuận thời.".
3. **Mascot**: tạo bộ 2.5D bằng công cụ ảnh (prompt trong bộ bàn giao) hay thuê vẽ; có cho phép ảnh gốc lên bản public không.
4. **Ruleset trước production**: trường phái Tử Vi (đang Toàn Thư qua iztro), ranh giới ngày Bát Tự (đang 23:00), engine chiêm tinh + hệ nhà, có làm Mai Hoa không.

## Việc kỹ thuật kế tiếp (theo thứ tự)
1. Kiểm trên iPhone thật (Safari + Add to Home Screen): safe area, bàn phím, sheet.
2. Lời tiên sinh lớp 2: thân vượng/nhược + dụng thần (cần quy tắc được chốt và ca kiểm chứng), đại vận hiện hành trong kỳ tháng.
3. Làm lại màn chi tiết Lá số Tử Vi theo style mới (lưới 12 cung gọn hơn trên 360px, chế độ đọc danh sách).
4. Nhắc lịch & ngày giỗ âm lịch lặp (Notification API/ICS), sự kiện cá nhân trên lịch.
5. Tách chunk (iztro, nội dung) để bundle < 900 KB; bump cache service worker khi phát hành.
6. App icon/manifest từ asset KimKim thật.
7. Cho KimKim AI đọc `Insight.basis` qua một tool chỉ đọc để giải thích "vì sao" — giữ quy tắc AI không tự tính.

## Lệnh kiểm
`npx tsc -b && npm run lint && npx vitest run && npx vite build` rồi `npx vite preview --port 4173 &` và `node scripts/e2e-smoke.cjs`.
