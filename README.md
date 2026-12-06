# KimKim Cổ Học

Web app tiếng Việt (React + TypeScript + Vite): Tử Vi, Bát Tự, Tương hợp, Kinh Dịch, Xin xăm, Lịch âm, Chọn ngày, Sổ tay.
Dữ liệu chỉ lưu trên thiết bị (localStorage). Không đăng nhập. Tính toán chạy trên trình duyệt; riêng KimKim AI đi qua một máy chủ nhỏ (`server/`).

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

## KimKim AI (tuỳ chọn)
- `server/` — máy chủ Node không phụ thuộc (`node server/index.mjs`): giữ khoá API, kiểm tra yêu cầu, giới hạn tốc độ/kích thước/số vòng công cụ, chuyển tiếp tới Anthropic Messages API. Không ghi log nội dung.
- `shared/kimkim-ai.json` — hợp đồng công cụ (tên, JSON Schema, giới hạn) dùng chung cho trình duyệt và máy chủ.
- `src/ai/tools.ts` — công cụ chạy trên trình duyệt quanh các engine; chỉ đọc; chỉ dùng hồ sơ người dùng đã bật chia sẻ.
- Biến môi trường máy chủ: `ANTHROPIC_API_KEY` (bắt buộc), `KIMKIM_MODEL` (mặc định `claude-haiku-5-5`), `KIMKIM_ALLOWED_ORIGINS`, `KIMKIM_RATE_PER_10MIN` (30), `KIMKIM_RATE_PER_DAY` (150), `KIMKIM_DAILY_CAP` (1500), `KIMKIM_TIMEOUT_MS` (45000), `SERVE_STATIC=1` để phục vụ luôn `dist/`.
- Biến khi build frontend: `VITE_KIMKIM_API=https://<máy-chủ-ai>`. Không đặt → giao diện AI hiện nội dung soạn sẵn có gắn nhãn.
- Chạy thử cục bộ: `ANTHROPIC_API_KEY=… node server/index.mjs` rồi `npm run dev` (Vite proxy `/api` → :8787).

## Kiểm thử
- `src/engines/reference.test.ts` — đối chiếu **nguồn độc lập** (lịch công bố, mốc can chi, lá số công bố, bảng giáo khoa Tử Vi/Tứ Hoá, Văn Vương).
- `src/engines/engines.test.ts` — nhất quán nội bộ (đổi qua lại, cấu trúc bảng…).
- `src/engines/fixes.test.ts` — hồi quy cho các lỗi đã sửa.
- `src/ai/tools.test.ts`, `server/handler.test.mjs` — schema công cụ, quyền hồ sơ, giới hạn, lỗi nhà cung cấp, không lộ khoá/không log nội dung.

## Cấu trúc
- `src/engines/` — tính toán xác định: `astro` (Meeus), `lunar` (âm lịch VN), `canchi`, `bazi`, `tuvi` (bọc iztro), `iching`, `almanac`, `compat`, `tz`. Kiểm thử: `engines.test.ts`.
- `src/content/` — nội dung diễn giải do KimKim biên soạn (64 quẻ, bộ 24 quẻ xăm, sao Tử Vi, thuật ngữ).
- `src/profiles/`, `src/journal/`, `src/sharing/`, `src/design-system/`, `src/pages/`.

## Phương pháp & giới hạn đã biết
- Âm lịch: thuật toán thiên văn theo mô tả của Hồ Ngọc Đức, UTC+7 (UTC+8 cho ngày dương trước 1968). Hỗ trợ 1900–2100; đổi qua lại khớp cho mọi ngày trong khoảng.
- Bát Tự: năm theo Lập Xuân, tháng theo 12 tiết; thời điểm tiết tính theo Meeus ch.25 (sai số ~15 phút → cảnh báo ±30 phút). Không rõ giờ: 3 trụ, tuổi khởi vận dạng khoảng (không giả định 12:00). Chưa có Dụng thần/thần sát/lưu niên.
- Tử Vi: iztro 2.6.5 (trường phái Toàn Thư), nhập ngày âm Việt Nam. Ngày âm VN không tồn tại trong lịch Trung Hoa → báo không hỗ trợ thay vì đoán. Giờ Tý muộn: an theo ngày âm VN kế tiếp; nếu iztro chuyển sang ngày khác (do lệch độ dài tháng Việt–Trung) thì từ chối. Chưa có lưu niên; đối chiếu Tử Vi hai người chưa hỗ trợ.
- Kinh Dịch: lời giải do KimKim biên soạn; hào động chỉ có "ý nghĩa vị trí hào" chung, chưa có Thoán từ/Hào từ nguyên văn.
- Chọn ngày: Hoàng/Hắc đạo, Thập nhị trực, Tam nương, Nguyệt kỵ, xung/hợp tuổi. Không có "tỷ lệ may mắn".

## Giấy phép bên thứ ba
- iztro — MIT · React, React Router, Vite — MIT
- Noto Serif, Be Vietnam Pro (Fontsource) — SIL OFL 1.1
- Minh hoạ, icon, linh vật, nội dung diễn giải: tự vẽ/tự viết cho dự án.
