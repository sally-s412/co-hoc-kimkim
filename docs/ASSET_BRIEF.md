# Kim Kim tiên sinh — Asset brief & trạng thái

## Trạng thái hiện tại: ẢNH THẬT (PO chọn, 10/12/2026)
- Mascot dùng **ảnh KimKim cắt nền do Sally gửi** (`src/brand/kimkim.png`, 283×360, nền trong suốt, **không EXIF**). File này đã commit vào repo theo quyết định của PO.
- `src/brand/kimkim-avatar.png`: bản vuông 340px tạo từ ảnh trên (căn đáy, mép trái làm mờ 90px để không bị cắt thẳng) — dùng cho avatar tròn.
- `<Mascot mood="smile|think|wink">` (`src/brand/Mascot.tsx`) hiện dùng cùng một ảnh cho mọi mood; prop `mood` được giữ để sau này thay bằng bộ biểu cảm.
- App icon (`public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-64.png`): nền gradient tím #6A3DFF → hồng #FF3D8B + ảnh KimKim. `public/icon.svg` (con dấu cũ) đã xoá.
- Các ảnh gốc khác trong bộ bàn giao (IMG_1829/1830/1836 — một ảnh **có EXIF GPS**) **không** được commit. Thư mục `src/brand/local/` đã bỏ.

## Prompt dựng nhân vật 2.5D (nếu muốn bộ minh hoạ sau này)
Xem `02_Kim_Kim_Tien_Sinh_Brand.md` của bộ bàn giao. Giữ: tai tam giác rất lớn dựng đứng (lòng tai hồng nâu), lông ngắn nâu vàng, mắt tròn sẫm có catchlight, mũi đen, mõm thuôn, nếp dọc giữa trán; ba biểu cảm gốc: cười há miệng, nhìn nghiêm nhẹ, nháy mắt.

## Checklist
| Asset | Trạng thái |
|---|---|
| Portrait nền trong suốt | **có** — `src/brand/kimkim.png` |
| Avatar tròn | **có** — `src/brand/kimkim-avatar.png` |
| App icon + maskable + apple-touch + favicon | **có** — `public/*.png` |
| 6 biểu cảm cùng tỷ lệ | chưa có (đang dùng 1 ảnh) |
| Character sheet / hero minh hoạ | chưa có |
| Logo SVG (ngang/dọc/đơn sắc) | chưa có — hiện dùng avatar + chữ |
| Motion (chớp mắt/gật đầu) | chưa có |
| Manifest | `src/brand/assets.manifest.json` |
