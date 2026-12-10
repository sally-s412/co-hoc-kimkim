# KimKim Cổ Học

Web app tiếng Việt (React + TypeScript + Vite): Lời tiên sinh & Vận trình ngày/tuần/tháng, Tử Vi, Bát Tự, Tương hợp, Kinh Dịch, Xin xăm, Lịch âm, Chọn ngày, Nhật ký. Giao diện sáng/tối.

Tài liệu nâng cấp 12/2026: `docs/AUDIT.md`, `docs/DESIGN_DIRECTION.md`, `docs/IMPLEMENTATION_STATUS.md`, `docs/ASSET_BRIEF.md`, `docs/NEXT_SESSION.md`.
Dữ liệu chỉ lưu trên thiết bị (localStorage). Không đăng nhập. Tính toán chạy trên trình duyệt; riêng KimKim AI đi qua một máy chủ nhỏ (`server/`) tới Google Gemini API.

## Chạy
```bash
npm install
npm run dev        # phát triển
npx vitest run     # kiểm thử engine + Lời tiên sinh
node scripts/e2e-smoke.cjs   # E2E (cần vite preview :4173 và Playwright)
npm run build      # bản dựng tĩnh trong dist/
npx vite preview   # xem bản dựng
```
`dist/` là site tĩnh, triển khai được lên bất kỳ host tĩnh nào (Netlify, Vercel, GitHub Pages, Cloudflare Pages).
Đặt `VITE_APP_URL=https://…` khi build để nút "Chép liên kết app" và ảnh chia sẻ trỏ đúng địa chỉ công khai.

## KimKim AI (tuỳ chọn) — Google Gemini API, Free Tier
- `server/` — máy chủ Node không phụ thuộc (`node server/index.mjs`). `server/gemini.mjs` là adapter Gemini `generateContent` với function calling: chuyển khối trung lập (text / tool_use / tool_result) ⇄ `functionCall` / `functionResponse`, giữ nguyên `thoughtSignature` (bắt buộc với Gemini 3). Khoá gửi qua header `x-goog-api-key`, không bao giờ nằm trong URL, log hay frontend.
- `shared/kimkim-ai.json` — hợp đồng công cụ (tên, JSON Schema, giới hạn) dùng chung cho trình duyệt và máy chủ.
- `src/ai/tools.ts` — công cụ chạy trên trình duyệt quanh các engine; chỉ đọc; chỉ dùng hồ sơ người dùng đã bật chia sẻ.
- Hết hạn mức (Gemini 429 hoặc giới hạn ngày của KimKim): trả `quota_exhausted`, giao diện tạm dừng AI và hiện phần giải thích soạn sẵn có nhãn — không giả lập câu trả lời.
- Quyền riêng tư: theo bảng giá Gemini API, dữ liệu ở Free Tier có thể được Google dùng để cải thiện sản phẩm; màn hình đồng ý và trang Giới thiệu đã nêu rõ.

### Biến môi trường (Render → Environment của dịch vụ máy chủ AI)
| Biến | Mặc định | Ghi chú |
|---|---|---|
| `GEMINI_API_KEY` | — | **Bắt buộc.** Tạo ở Google AI Studio (aistudio.google.com → Get API key) trên dự án **không bật billing** để chỉ dùng Free Tier. Chỉ nhập trực tiếp trên Render. |
| `KIMKIM_MODEL` | `gemini-3.5-flash-lite` | Model có Free Tier (theo bảng giá chính thức). Có thể đổi sang `gemini-3.1-flash-lite`… |
| `KIMKIM_RATE_PER_10MIN` | 20 | lượt gọi / IP / 10 phút |
| `KIMKIM_RATE_PER_DAY` | 60 | lượt gọi / IP / ngày |
| `KIMKIM_DAILY_CAP` | 400 | tổng lượt gọi / ngày của máy chủ (một câu hỏi = 1–4 lượt) |
| `KIMKIM_MAX_OUTPUT_TOKENS` | 1200 | tối đa 2048 |
| `KIMKIM_TIMEOUT_MS` | 45000 | |
| `KIMKIM_ALLOWED_ORIGINS` | trang chính + localhost | danh sách nguồn được gọi API |
| `SERVE_STATIC` | — | `1` để phục vụ luôn `dist/` |

Hạn mức Free Tier thật (RPM/TPM/RPD) xem trong Google AI Studio; áp theo dự án, RPD đặt lại lúc nửa đêm giờ Thái Bình Dương.
Kiểm tra kết nối & function calling (tối đa 1 lần gọi Gemini / 10 phút): `GET /api/kimkim/health?probe=1`.

Frontend: build với `VITE_KIMKIM_API=https://<máy-chủ-ai>`. Không đặt → giao diện AI hiện nội dung soạn sẵn có gắn nhãn.
Chạy thử cục bộ: `GEMINI_API_KEY=… node server/index.mjs` rồi `npm run dev` (Vite proxy `/api` → :8787).

## Kiểm thử
- `src/engines/reference.test.ts` — đối chiếu **nguồn độc lập** (lịch công bố, mốc can chi, lá số công bố, bảng giáo khoa Tử Vi/Tứ Hoá, Văn Vương).
- `src/engines/engines.test.ts` — nhất quán nội bộ (đổi qua lại, cấu trúc bảng…).
- `src/engines/fixes.test.ts` — hồi quy cho các lỗi đã sửa.
- `src/ai/tools.test.ts`, `server/handler.test.mjs`, `server/gemini.test.mjs` — schema công cụ, quyền hồ sơ, adapter Gemini (thoughtSignature, functionResponse), giới hạn, hết quota, lỗi nhà cung cấp, không lộ khoá/không log nội dung.

## Cấu trúc
- `src/engines/` — tính toán xác định: `astro` (Meeus), `lunar` (âm lịch VN), `canchi`, `bazi`, `tuvi` (bọc iztro), `iching`, `almanac`, `compat`, `tz`, `western` (chiêm tinh: astronomy-engine, Tropical, Placidus). Kiểm thử: `engines.test.ts`, `western.test.ts`.
- `src/insight/` — Lời tiên sinh & Vận trình: kỳ ngày/tuần (Thứ Hai)/tháng theo múi giờ, thập thần lưu nhật/lưu nguyệt + quan hệ địa chi, nội dung biên tập theo quy tắc, cache theo hồ sơ/kỳ/múi giờ/inputHash/phiên bản. Không dùng AI.
- `src/brand/` — Kim Kim tiên sinh (ảnh KimKim cắt nền do chủ dự án cung cấp).
- `src/content/` — nội dung diễn giải do KimKim biên soạn (64 quẻ, bộ 24 quẻ xăm, sao Tử Vi, thuật ngữ).
- `src/profiles/`, `src/journal/`, `src/sharing/`, `src/design-system/`, `src/pages/`.

## Phương pháp & giới hạn đã biết
- Âm lịch: thuật toán thiên văn theo mô tả của Hồ Ngọc Đức, UTC+7 (UTC+8 cho ngày dương trước 1968). Hỗ trợ 1900–2100; đổi qua lại khớp cho mọi ngày trong khoảng.
- Bát Tự: năm theo Lập Xuân, tháng theo 12 tiết; thời điểm tiết tính theo Meeus ch.25 (sai số ~15 phút → cảnh báo ±30 phút). Không rõ giờ: 3 trụ, tuổi khởi vận dạng khoảng (không giả định 12:00). Chưa có Dụng thần/thần sát/lưu niên.
- Tử Vi: iztro 2.6.5 (trường phái Toàn Thư), nhập ngày âm Việt Nam. Ngày âm VN không tồn tại trong lịch Trung Hoa → báo không hỗ trợ thay vì đoán. Giờ Tý muộn: an theo ngày âm VN kế tiếp; nếu iztro chuyển sang ngày khác (do lệch độ dài tháng Việt–Trung) thì từ chối. Chưa có lưu niên; đối chiếu Tử Vi hai người chưa hỗ trợ.
- Chiêm tinh: zodiac nhiệt đới, nhà Placidus (Whole Sign khi |vĩ độ| ≥ 66°), 10 thiên thể, 5 góc chiếu chính. Không rõ giờ: không tính Cung Mọc/nhà. Đối chiếu ví dụ Meeus và thư viện độc lập.
- Mai Hoa Dịch Số: số Tiên Thiên, khởi quẻ theo thời gian âm lịch hoặc hai con số; quẻ chủ/hỗ/biến, Thể/Dụng. Kiểm bằng hai ví dụ trong sách.
- Kinh Dịch: lời giải do KimKim biên soạn; hào động chỉ có "ý nghĩa vị trí hào" chung, chưa có Thoán từ/Hào từ nguyên văn.
- Chọn ngày: Hoàng/Hắc đạo, Thập nhị trực, Tam nương, Nguyệt kỵ, xung/hợp tuổi. Không có "tỷ lệ may mắn".

## Giấy phép bên thứ ba
- iztro — MIT · astronomy-engine — MIT · circular-natal-horoscope-js (chỉ dùng trong test) — Unlicense · React, React Router, Vite — MIT
- Be Vietnam Pro, Noto Serif (Fontsource) — SIL OFL 1.1
- Minh hoạ, nội dung diễn giải: tự vẽ/tự viết cho dự án. Ảnh KimKim (linh vật, icon): ảnh riêng của chủ dự án.
