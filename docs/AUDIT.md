# KimKim Cổ Học — Audit (09–10/12/2026)

Phạm vi: đọc mã nguồn, chạy baseline, kiểm kê route/chức năng/engine/AI/assets/riêng tư trước khi sửa.
Nhánh làm việc: `claude/new-session-0eev1a` (không đụng `main`, không deploy).

## 1. Nguồn đã kiểm

| Nguồn | Trạng thái | Ghi chú |
|---|---|---|
| Repo `sally-s412/co-hoc-kimkim` | **Đã đọc** | Brief ghi `c-h-c-kim-kim`; repo thực tế là `co-hoc-kimkim` (public, nhánh mặc định `main`). |
| Deployment `kimkim-co-hoc.onrender.com` | **Chưa kiểm** | Mạng của phiên làm việc không truy cập được host này (curl trả 000). Không có `render.yaml` trong repo → cấu hình deploy nằm ở dashboard Render, chưa xác minh nhánh auto-deploy. |
| Ảnh tham chiếu (4 ảnh) | Đã xem | 1 ảnh JPEG có EXIF **GPS** — không đưa vào repo. |

## 2. Baseline (trước khi sửa, commit `3bbdf76`)

| Lệnh | Kết quả |
|---|---|
| `npm ci` | OK |
| `npx tsc -b` | OK, 0 lỗi |
| `npm run lint` (oxlint) | OK, chỉ cảnh báo (fast-refresh, memo) |
| `npx vitest run` | **6 file, 113 test pass** |
| `npx vite build` | OK; bundle chính 1.02 MB (gzip 324 KB) — cảnh báo chunk > 900 KB |
| Ảnh chụp 390px | Không tràn ngang ở Home; trang Bát Tự **có** tràn ngang (minh hoạ SVG/grid) |

## 3. Kiến trúc hiện có

- **Stack**: React 19 + TypeScript + Vite 8, `HashRouter`, PWA tối giản (`public/sw.js`, manifest). Không có backend dữ liệu.
- **Lưu trữ**: `localStorage` (tiền tố `kimkim.v1.`) qua `src/lib/storage.ts`; có dự phòng bộ nhớ tạm. **Không đăng nhập, không tài khoản, không database.**
- **AI**: `server/` (Node, không phụ thuộc) gọi Google Gemini với function calling; khoá chỉ ở biến môi trường server; có rate-limit, quota, không log nội dung. Frontend chỉ bật AI khi build với `VITE_KIMKIM_API`. Có test `server/*.test.mjs`.
- **Engines** (`src/engines/`, deterministic, có test đối chiếu nguồn độc lập): âm lịch VN (Hồ Ngọc Đức, 1900–2100), can chi, Bát Tự (Meeus, Lập Xuân, 12 tiết, giờ mặt trời thực tuỳ chọn), Tử Vi (bọc `iztro` 2.6.5, từ chối ngày âm VN không tồn tại ở lịch Trung Hoa), Kinh Dịch (ba xu, Văn Vương), lịch vạn sự (Hoàng/Hắc đạo, trực, Tam nương, Nguyệt kỵ), tương hợp (theo năm & Bát Tự, tách hệ), múi giờ IANA lịch sử.
- **Nội dung**: tự biên soạn (64 quẻ tóm lược, 24 quẻ xăm thơ lục bát, sao Tử Vi, thuật ngữ).

## 4. Bảng feature parity

Trạng thái: **verified** = đã chạy/test trong phiên này · **reported** = README/mã nói có, có test sẵn nhưng chưa kiểm tay · **unverified** = chưa kiểm.

| Chức năng hiện có | Route cũ | Trạng thái | Thay đổi trong nhánh | Route mới / vị trí IA | Tiêu chí chấp nhận |
|---|---|---|---|---|---|
| Trang Hôm nay (lịch + lời chào chung) | `/` | verified | Viết lại: Lời tiên sinh cá nhân, nên làm/tránh, chủ đề, lịch hôm nay, công cụ | `/` · tab Hôm nay | Có hồ sơ → lời nhắn theo hồ sơ; không hồ sơ → mời tạo + xem mẫu |
| Hồ sơ ngày sinh (âm/dương, nhuận, giờ chính xác/ước lượng/không rõ, nơi sinh/múi giờ, giới tính tuỳ chọn) | `/la-so/ho-so*` | reported (test engine) | Giữ nguyên; nhóm vào tab Của tôi | như cũ · tab Của tôi | Không rõ giờ không gán 12:00 (đã có test) |
| Tử Vi lá số 12 cung, chạm cung | `/la-so/tu-vi` | verified (E2E chạm cung → sheet, Esc đóng) | Giữ; đổi màu theo theme | như cũ · tab Khám phá | Chạm cung mở đúng cung |
| Bát Tự tứ trụ, ngũ hành, thập thần, đại vận | `/la-so/bat-tu` | reported | Sửa tràn ngang 360–430px | như cũ · Khám phá | Không overflow |
| Tương hợp (năm + Bát Tự, tách hệ) | `/la-so/tuong-hop` | reported | Giữ | như cũ · Khám phá | — |
| Kinh Dịch ba xu, hào động, quẻ biến, lưu | `/kham-pha/kinh-dich` | verified (test phân phối 6/7/8/9 mới) | Nút quay lại → Gieo quẻ | như cũ · tab Gieo quẻ | Phân phối 1/8·3/8·3/8·1/8 |
| Thư viện 64 quẻ | `/kham-pha/kinh-dich/thu-vien` | reported | Giữ | Khám phá › Thư viện | — |
| Xin xăm KimKim | `/kham-pha/xin-xam` | reported | Nút quay lại → Gieo quẻ | Gieo quẻ | — |
| Lịch âm tháng/ngày | `/lich` | verified (ảnh chụp) | Theme | Khám phá › Lịch | — |
| Đổi ngày âm ⇄ dương | `/lich/doi-ngay` | reported (test) | Giữ | Khám phá › Lịch | — |
| Chọn ngày (mục đích, tuổi, lý do, .ics) | `/lich/chon-ngay` | reported | Giữ | Khám phá › Lịch | — |
| Sổ tay (lưu, ghi chú, lỗi thời khi sửa hồ sơ) | `/so-tay*` | verified (E2E lưu mục Vận trình) | Thêm loại "Vận trình" | Của tôi › Nhật ký | — |
| Chia sẻ ảnh (ẩn trường riêng mặc định) | sheet trong các trang | reported (mã: `private: true` cho tên/ngày giờ sinh/câu hỏi) | Giữ | — | Mặc định ẩn dữ liệu sinh |
| KimKim AI (Gemini, function calling) | `/kimkim`, khung bên | reported (test server) | Giữ; nút "Hỏi KimKim" trên topbar, không nút nổi | như cũ | AI lỗi → vẫn xem kết quả |
| Thuật ngữ, Giới thiệu, xoá dữ liệu | `/thuat-ngu`, `/gioi-thieu` | reported | Thêm phương pháp Lời tiên sinh | Của tôi | — |
| **Mới:** Vận trình ngày/tuần/tháng | — | verified | Mới | `/van-trinh` · tab Vận trình | Xem `IMPLEMENTATION_STATUS.md` |
| **Mới:** Của tôi, Gieo quẻ hub | — | verified | Mới | `/cua-toi`, `/gieo-que` | — |
| Light/dark | — (chỉ light) | verified | Mới | Của tôi › Giao diện | Mọi màn chính đổi màu |

Không route cũ nào bị bỏ: `/la-so`, `/lich/hub`, `/kimkim`… vẫn hoạt động.

## 5. Vấn đề lớn phát hiện

1. **Không có Lời tiên sinh/vận hạn cá nhân** — Home chỉ có lời chào xoay vòng theo ngày + Hoàng/Hắc đạo. Không có kỳ tuần/tháng.
2. **Không có engine vận hạn đã xác thực**: Tử Vi chưa có lưu niên; Bát Tự chưa có dụng thần/lưu niên. → Không thể "luận vận hạn" đầy đủ mà không bịa. Đã chọn lớp tính có định nghĩa rõ: *thập thần lưu nhật/lưu nguyệt + quan hệ địa chi với nhật chi*.
3. **Mascot** là con dấu SVG "có mắt", không phải chú chó KimKim. → *Đã thay bằng ảnh KimKim (đợt 2).*
4. **Chỉ có light mode**, palette giấy dó/son (→ đợt 2: Neon Mystic light/dark); minh hoạ đình làng lặp ở đầu mọi màn.
5. **Kiến trúc riêng tư khác brief**: brief yêu cầu đăng nhập, phân quyền theo chủ sở hữu, test A/B qua API. App hiện **không có server dữ liệu** — mọi thứ ở trình duyệt. Vì vậy test "A không đọc được dữ liệu B qua API/ID/cache" **không áp dụng** (không có API dữ liệu); rủi ro chuyển thành: máy dùng chung → cần nút xoá dữ liệu (đã có). Xây backend tài khoản là quyết định lớn (chi phí host DB, bảo mật) — **chưa làm, cần PO quyết** (xem NEXT_SESSION).
6. Repo **public** → không commit ảnh gốc của KimKim (một ảnh có GPS).
7. Chiêm tinh chỉ có mục "chưa hỗ trợ" → *đợt 2: bản đồ sao gốc Tropical/Placidus đã làm.*
8. Bundle 1 MB chưa tách chunk (iztro + nội dung).

## 6. Thứ tự sửa đã chọn

1. Bộ tính Lời tiên sinh (deterministic, có phiên bản, có căn cứ, test) → 2. Theme light/dark + token → 3. IA 5 tab + Home + Vận trình + Của tôi + Gieo quẻ → 4. Mascot (ảnh tạm, không lên repo) → 5. QA mobile/dark/E2E → 6. Tài liệu.
