# Phiên tiếp theo

Nhánh: `claude/new-session-0eev1a` (dựa trên `main@3bbdf76`). Đọc `docs/AUDIT.md`, `docs/IMPLEMENTATION_STATUS.md` trước.

## Đã quyết (10/12/2026)
Tài khoản giữ local-only · palette Neon Mystic · slogan giữ · Tử Vi Toàn Thư, Bát Tự đổi ngày 23:00, chiêm tinh Tropical/Placidus · mascot = ảnh KimKim cắt nền.

## Còn mở cho Sally
1. Duyệt palette Neon Mystic trên điện thoại thật.
2. Có làm Mai Hoa Dịch Số không; có cần bộ 6 biểu cảm KimKim (ảnh hoặc minh hoạ) không.
3. Nếu sau này cần đồng bộ nhiều máy: chọn host DB + đăng nhập.

## Việc kỹ thuật kế tiếp (theo thứ tự)
1. Kiểm trên iPhone thật (Safari + Add to Home Screen): safe area, bàn phím, sheet.
2. Lời tiên sinh lớp 2: thân vượng/nhược + dụng thần (cần quy tắc được chốt và ca kiểm chứng), đại vận hiện hành trong kỳ tháng.
3. Làm lại màn chi tiết Lá số Tử Vi theo style mới (lưới 12 cung gọn hơn trên 360px, chế độ đọc danh sách).
4. Nhắc lịch & ngày giỗ âm lịch lặp (Notification API/ICS), sự kiện cá nhân trên lịch.
5. Tách chunk (iztro, nội dung) để bundle < 900 KB; bump cache service worker khi phát hành.
6. Chiêm tinh lớp 2: transit theo ngày/tuần đưa vào Vận trình (tách nguồn với Bát Tự), synastry cho Tương hợp.
7. Cho KimKim AI đọc `Insight.basis` qua một tool chỉ đọc để giải thích "vì sao" — giữ quy tắc AI không tự tính.

## Lệnh kiểm
`npx tsc -b && npm run lint && npx vitest run && npx vite build` rồi `npx vite preview --port 4173 &` và `node scripts/e2e-smoke.cjs`.
