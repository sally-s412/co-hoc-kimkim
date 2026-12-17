# Design direction — Neon Mystic (v2, theo góp ý PO 10/12/2026)

Slogan (PO giữ): **Hiểu mình. Thuận thời.**

PO nhận xét bản v1 "Contemporary Mystic" (chàm/vàng đồng, serif) "vẫn quê" → v2 chuyển sang hướng **hiện đại, năng động, Gen Z**: tím điện + hồng neon + điểm nhấn lime, gradient đậm ở thẻ chính, chữ sans đậm.

## Nguyên tắc
- Một vùng thị giác chủ đạo mỗi màn: ở Hôm nay/Vận trình đó là thẻ **Lời tiên sinh**.
- Nền thoáng, ánh sáng mềm (hai vầng gradient rất nhạt ở nền), bề mặt trắng/khối xanh đêm, bo 16–24px.
- Yếu tố Việt qua nhân vật, giọng "ta – bạn", nội dung; **không** dựng đình chùa lên mọi màn — dải minh hoạ "Nếp Việt" cũ ở đầu trang đã ẩn (vẫn giữ trong mã, dùng lại được).
- Glass chỉ ở topbar/tab bar, có fallback nền đặc khi không hỗ trợ `backdrop-filter`.
- Một font: **Be Vietnam Pro** (đủ dấu Việt), tiêu đề weight 800, không còn serif.
- Thẻ Lời tiên sinh: đầu thẻ `.word-hero` gradient tím→hồng chữ trắng + quầng lime; thân `.word-body` nền surface. Nút chính gradient; tab đang chọn là "pill" gradient; hôm nay trong dải tuần tô gradient.

## Token (`src/design-system/theme.css`)
| Token | Light | Dark |
|---|---|---|
| bg / surface / surface-2 | #FAFAFF / #FFFFFF / #F1EFFF | #0B0A14 / #16141F / #211E2E |
| text / text-2 / text-3 | #0E0B1F / #45415E / #67637F | #F6F4FF / #C9C4DE / #A29CBB |
| primary (tím điện) | #6A3DFF (deep #4B1FE0) | #A98BFF |
| pink (accent) | #FF3D8B, chữ #B3165A | #FF6FAE |
| lime (điểm nhấn) | #C6FF3D, chữ trên lime #1A2600 | #D4FF5C |
| good / care | #047857 / #C42B31 | #3DDC97 / #FF7A7F |
| --grad | linear-gradient(135deg, #5B2BEA, #9D1FD6, #D81B6A) | như light |

Biến cũ (`--paper`, `--ink`, `--son`…) được ánh xạ sang token mới, nên mọi màn cũ đổi theo mà không phải viết lại.

### Tương phản đã kiểm (WCAG AA ≥ 4.5)
Light: text/bg 18.58 · primary/surface 5.64 · chữ trắng trên primary 5.64 · accent-text/tint 5.61 · good/tint 4.85 · care/tint 4.81 · chữ trên lime 13.45 · chữ trắng trên 3 điểm dừng gradient 7.05 / 5.83 / 4.90.
Dark: text/bg 18.08 · primary/surface 6.78 · good/tint 8.11 · care/tint 6.37.

## Kiến trúc thông tin
Tab: **Hôm nay · Vận trình · Khám phá · Gieo quẻ · Của tôi**. Desktop ≥960px dùng thanh bên (không kéo giãn màn điện thoại); Home/Vận trình dùng 2 cột.
- Khám phá: Tử Vi, Bát Tự, Tương hợp, Chiêm tinh (Tropical · Placidus), Lịch âm, Đổi ngày, Chọn ngày, Thư viện, Thuật ngữ.
- Gieo quẻ: Kinh Dịch, Xin xăm, (Mai Hoa — "chưa hỗ trợ"), lịch sử gieo.
- Của tôi: hồ sơ, hồ sơ chính, nhật ký, giao diện, múi giờ, riêng tư, giới thiệu nhân vật.
- "Hỏi KimKim" ở topbar (mobile) / thanh bên (desktop), theo ngữ cảnh màn — không có nút nổi, không tab thứ sáu.

## Ba màn trọng tâm
1. **Hôm nay**: header (avatar + "Chào {tên}" + ngày dương/âm) → Lời tiên sinh (tiêu đề, lời nhắn, nên làm 2–3, nên tránh 1–3, câu hỏi chiêm nghiệm, căn cứ mở rộng, ghi nhật ký) → chủ đề → lịch hôm nay → công cụ → nhật ký gần đây.
2. **Vận trình**: Ngày/Tuần/Tháng (segmented, trạng thái trong URL để Back giữ kỳ), chọn hồ sơ, điều hướng kỳ trước/sau, dải 7 ngày có chấm hợp/lưu ý (tuần), giai đoạn tiết khí (tháng).
3. **Lá số chi tiết**: giữ màn Tử Vi hiện có (chạm cung → sheet có focus trap/Esc/khôi phục focus), chỉ đổi theme. Làm lại sâu hơn là bước sau.

## Chuyển động
220ms (`--dur`) cho nút/press; thẻ xuất hiện 320ms bằng transform/opacity; tắt hoàn toàn với `prefers-reduced-motion`. Mascot không chuyển động liên tục.

## Mobile
Vùng chạm ≥44px; body 17px; input 16px (iOS không zoom); safe area dưới cho tab bar; nội dung cuối trang không bị tab bar che (E2E kiểm). Bàn phím ảo: **chưa kiểm trên thiết bị thật**.

## Aurora Royal Blue (12/2026)

Màu chủ đạo lấy theo ảnh tham chiếu người dùng gửi: xanh hoàng gia ngả chàm thay cho xanh tươi #2563EB.

| Token | Sáng | Tối |
|---|---|---|
| bg | #F3F6FC | #0E2463 |
| surface | #FFFFFF | #163071 |
| surface-2 / raised | #EAF0FA / #FFFFFF | #1E3A80 |
| text / text-2 | #0F1F45 / #47567A | #F2F6FF / #BCCBEC |
| primary | #2647B0 | #A4C2FE (chữ nhấn xanh dịu) |
| nút chính | gradient #3157C4→#1D3E9E, chữ trắng | nền trắng, chữ #1D3B95 |
| aurora | ice #D3E0FF · azure #5D82D8 · periwinkle #A4C2FE · sapphire #2E52B8 · indigo #1F3A8A | quầng sáng #3E65B4 |

Đã kiểm tra tương phản bằng `node scripts/contrast-check.mjs` (52 cặp, đều đạt).

Thanh điều hướng mobile là thanh tab nổi dạng kính. Nó cách mép 10px, có tính vùng an toàn, và nền chọn trượt sang tab đang mở (tắt khi giảm chuyển động). Topbar có nút "Hỏi KimKim" 44×44px.

## Độ thuận (`kk-thuan-1.0`, src/insight/score.ts)

Vòng % là **điểm có trọng số**. Nó không phải xác suất hay "phần trăm may mắn".

- **Nền:** 60 điểm.
- **Nhật chi** (chi ngày so với nhật chi trong Bát Tự): lục hợp +14, tam hợp +10, đồng +3, hại −8, hình −12, xung −18.
- **Tuổi** (chi năm sinh âm lịch): hợp +6, xung −8, thiên khắc địa xung −12.
- **Hoàng đạo / Hắc đạo:** ±8.
- **Trực:** Thành/Khai/Định/Mãn +5; Phá/Nguy/Bế −6.
- **Tam nương, Nguyệt kỵ:** −6 mỗi loại.
- **Giới hạn:** điểm kẹp trong 5–95. Tuần và tháng lấy trung bình các ngày.
- **Mức:** ≥75 Rất thuận, ≥62 Thuận, ≥48 Bình hoà, ≥35 Nên chậm, còn lại Cần lưu ý.

Thập thần chưa được tính, vì chưa có phép xác định dụng thần.

Mọi điểm đều mở được bảng cách tính. Bảng liệt kê từng yếu tố và tổng, và tổng phải khớp với số trên vòng (E2E có kiểm tra).

## KimKim Spectrum (17/12/2026)

Góp ý: màu đơn điệu, nhiều chữ, khó tìm chức năng, tạo hồ sơ rườm rà, kết quả khó hiểu.

- **Màu:** nền trung tính (#F4F5F9 / #0B1020), một thẻ hero gradient xanh hoàng gia, mỗi chức năng một sắc riêng (`.c-blue/rose/amber/teal/violet/coral` → `--c`, `--c-text`, `--c-tint`) dùng cho ô biểu tượng `.ico-chip`. File: `src/design-system/spectrum.css` (nạp cuối).
- **Menu 5 tab:** Hôm nay · Chọn ngày · Lá số · Gieo quẻ · Tôi. Trang Lá số và Gieo quẻ là lưới ô màu; "Khám phá" bỏ, chuyển về Lá số.
- **Hôm nay:** thẻ hero (lời tiên sinh + vòng độ thuận), Nên làm / Nên tránh một dòng, 4 lối tắt, cột "Tuần này" 7 ngày, lĩnh vực dạng ô, giờ tốt. Bộ chọn Ngày/Tuần/Tháng chỉ còn ở Vận trình.
- **Tạo hồ sơ:** một màn (ngày sinh dương/âm, giờ biết/khoảng/không rõ, giới tính, tên); nơi sinh và giờ mặt trời thật nằm trong "tuỳ chọn nâng cao". Lá số tự mở theo hồ sơ chính.
- **Kết quả:** Bát Tự và Tử Vi có thẻ "Tóm tắt cho bạn" (2–3 ý + nút chọn ngày hợp) trước phần chi tiết.
- **Tương phản:** `node scripts/qa-ui.cjs` đo trong trình duyệt (ghép lớp rgba, nền gradient lấy điểm màu kém nhất). Đã chỉnh `--hero-text-2` #E4EBFF, điểm cuối gradient #2F58D6, `--el-tho` #8A6628.

## Chọn ngày theo lá số (`src/insight/pickDays.ts`)

1. Lọc theo việc (8 việc: khai trương, ký hợp đồng, xuất hành, cưới hỏi, về nhà mới, động thổ, mua xe/nhà, thi/phỏng vấn) bằng bảng Trực tốt/xấu, Hoàng/Hắc đạo, Tam nương, Nguyệt kỵ, và xung tuổi (`src/engines/almanac.ts`).
2. Nếu hồ sơ có Bát Tự: thêm tiêu chí nhật chi (lục hợp/tam hợp là tốt; xung/hình/hại là xấu) và điểm Độ thuận `kk-thuan-1.0`.
3. Xếp hạng theo: mức (Rất hợp / Cân nhắc / Nên tránh), số tiêu chí tốt trừ xấu, độ thuận, ngày sớm hơn.

KimKim AI dùng cùng hàm này (`find_dates`, trả `do_thuan`).

## Đăng nhập passkey

- Tài khoản chỉ giữ **mã đồng bộ**. Hồ sơ vẫn nằm trong kho đồng bộ mã hoá đầu-cuối như trước.
- Nếu trình duyệt có WebAuthn PRF, mã được bọc AES-GCM bằng khoá suy từ PRF. Máy chủ không đọc được mã; UI ghi "mã hoá đầu-cuối".
- Nếu không có PRF, máy chủ giữ mã dạng thường; UI ghi rõ "mã hoá trên máy chủ".
- Phiên là token ngẫu nhiên, chỉ lưu sha256, hạn 30 ngày. Thử thách chỉ dùng một lần, hạn 5 phút. Kiểm tra origin cho mọi bước đăng ký/đăng nhập.
