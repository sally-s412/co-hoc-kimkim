# Design direction — Contemporary Mystic (ĐỀ XUẤT, chưa PO duyệt)

Slogan đề xuất: **Hiểu mình. Thuận thời.** (đang hiển thị ở thanh bên desktop — có thể đổi).

## Nguyên tắc
- Một vùng thị giác chủ đạo mỗi màn: ở Hôm nay/Vận trình đó là thẻ **Lời tiên sinh**.
- Nền thoáng, ánh sáng mềm (hai vầng gradient rất nhạt ở nền), bề mặt trắng/khối xanh đêm, bo 16–24px.
- Yếu tố Việt qua nhân vật, giọng "ta – bạn", nội dung; **không** dựng đình chùa lên mọi màn — dải minh hoạ "Nếp Việt" cũ ở đầu trang đã ẩn (vẫn giữ trong mã, dùng lại được).
- Glass chỉ ở topbar/tab bar, có fallback nền đặc khi không hỗ trợ `backdrop-filter`.
- Lời tiên sinh dùng serif nghiêng (Noto Serif, đủ dấu Việt) như "giọng nói"; còn lại là sans hệ thống (SF trên iOS, fallback Be Vietnam Pro).

## Token (`src/design-system/theme.css`)
| Token | Light | Dark |
|---|---|---|
| bg | #F7F8FC | #0D1224 |
| surface | #FFFFFF | #171F36 |
| text | #17213D | #F2F4FF |
| text-2 / text-3 | #424B6B / #5B6484 | #C3C9E3 / #9EA6C6 |
| primary | #5556D9 | #9A9BFF (sáng hơn để đạt tương phản trên nền tối) |
| accent | #C59B5A (trang trí), chữ #7F5D22 | #D8B177, chữ #E3C28F |
| good / care | #1D7A5F / #B0463A | #6FD1AE / #FF9B8D |

Biến cũ (`--paper`, `--ink`, `--son`…) được ánh xạ sang token mới, nên mọi màn cũ đổi theo mà không phải viết lại.

### Tương phản đã kiểm (WCAG AA ≥ 4.5)
Light: text/bg 14.98 · text-2/bg 8.08 · text-3/surface 5.83 · primary/surface 5.65 · chữ trắng trên nút primary 5.65 · accent-text/accent-tint 5.17 · good/good-tint 4.56 · care/care-tint 4.73.
Dark: text/bg 16.97 · text-2/surface 9.94 · text-3/surface 6.79 · primary/surface 6.62 · nền tối trên nút primary 7.53 · good/tint 6.79 · care/tint 7.21 · primary/primary-tint 5.42.

## Kiến trúc thông tin
Tab: **Hôm nay · Vận trình · Khám phá · Gieo quẻ · Của tôi**. Desktop ≥960px dùng thanh bên (không kéo giãn màn điện thoại); Home/Vận trình dùng 2 cột.
- Khám phá: Tử Vi, Bát Tự, Tương hợp, (Chiêm tinh — "chưa hỗ trợ"), Lịch âm, Đổi ngày, Chọn ngày, Thư viện, Thuật ngữ.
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
