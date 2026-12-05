# KimKim Cổ Học

Web app tiếng Việt (React + TypeScript + Vite): Tử Vi, Bát Tự, Tương hợp, Kinh Dịch, Xin xăm, Lịch âm, Chọn ngày, Sổ tay.
Dữ liệu chỉ lưu trên thiết bị (localStorage). Không đăng nhập, không máy chủ, không AI ở bản beta.

## Chạy
```bash
npm install
npm run dev        # phát triển
npx vitest run     # kiểm thử engine
npm run build      # bản dựng tĩnh trong dist/
npx vite preview   # xem bản dựng
```
`dist/` là site tĩnh, triển khai được lên bất kỳ host tĩnh nào (Netlify, Vercel, GitHub Pages, Cloudflare Pages).
Đặt `VITE_APP_URL=https://…` khi build để nút "Chép liên kết app" và ảnh chia sẻ trỏ đúng địa chỉ công khai.

## Cấu trúc
- `src/engines/` — tính toán xác định: `astro` (Meeus), `lunar` (âm lịch VN), `canchi`, `bazi`, `tuvi` (bọc iztro), `iching`, `almanac`, `compat`, `tz`. Kiểm thử: `engines.test.ts`.
- `src/content/` — nội dung diễn giải do KimKim biên soạn (64 quẻ, bộ 24 quẻ xăm, sao Tử Vi, thuật ngữ).
- `src/profiles/`, `src/journal/`, `src/sharing/`, `src/design-system/`, `src/pages/`.

## Phương pháp & giới hạn đã biết
- Âm lịch: thuật toán thiên văn theo mô tả của Hồ Ngọc Đức, UTC+7 (UTC+8 trước 1968). Hỗ trợ 1900–2100.
- Bát Tự: năm theo Lập Xuân, tháng theo 12 tiết; thời điểm tiết tính theo Meeus ch.25 (sai số ~15 phút → cảnh báo ±30 phút). Chưa có Dụng thần/thần sát/lưu niên.
- Tử Vi: iztro 2.6.5 (trường phái Toàn Thư), nhập ngày âm Việt Nam. Ngày âm VN không tồn tại trong lịch Trung Hoa → báo không hỗ trợ thay vì đoán. Chưa có lưu niên; đối chiếu Tử Vi hai người chưa hỗ trợ.
- Chọn ngày: Hoàng/Hắc đạo, Thập nhị trực, Tam nương, Nguyệt kỵ, xung/hợp tuổi. Không có "tỷ lệ may mắn".

## Giấy phép bên thứ ba
- iztro — MIT · React, React Router, Vite — MIT
- Noto Serif, Be Vietnam Pro (Fontsource) — SIL OFL 1.1
- Minh hoạ, icon, linh vật, nội dung diễn giải: tự vẽ/tự viết cho dự án.
