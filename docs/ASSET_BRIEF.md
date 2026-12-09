# Kim Kim tiên sinh — Asset brief & trạng thái

## Trạng thái hiện tại: TẠM
- Bộ minh hoạ 2.5D (character sheet, 6 biểu cảm, app icon, logo) **chưa được tạo** — phiên làm việc này không có công cụ tạo ảnh.
- Mã nguồn dùng `<Mascot mood="smile|think|wink">` (`src/brand/Mascot.tsx`). Nguồn ảnh lấy từ `src/brand/local/` — **thư mục này bị .gitignore** vì repo đang public và ảnh gốc là ảnh riêng (một ảnh có EXIF GPS).
  - Có ảnh → avatar tròn dùng ảnh gốc, tooltip ghi "ảnh tạm".
  - Không có ảnh (clone mới, CI, deploy từ repo) → khung chờ "KK" nét đứt, ghi "Chưa có asset". Không thay bằng emoji/hình chó chung chung.
- App icon/`public/icon*.{svg,png}` vẫn là con dấu cũ — chờ asset thật.

## Cách bật ảnh tạm trên máy của bạn
Đặt các file (đã bỏ EXIF, cắt vuông 320px, giữ trọn hai tai) vào `src/brand/local/`:
`smile.jpg` (IMG_1830 — cười há miệng), `think.jpg` (IMG_1836 — nhìn suy tư), `wink.jpg` (IMG_1829 — nháy mắt), `portrait.png` (IMG_7503 — ảnh cắt nền).
Nếu muốn ảnh tạm xuất hiện trên bản deploy công khai, cần quyết định chủ động (xoá dòng `src/brand/local/` khỏi `.gitignore`) — không khuyến nghị.

## Prompt dựng nhân vật (dùng với công cụ tạo ảnh, đính kèm ảnh gốc)
Xem nguyên văn trong `02_Kim_Kim_Tien_Sinh_Brand.md` của bộ bàn giao. Yêu cầu giữ: tai tam giác rất lớn dựng đứng (lòng tai hồng nâu), lông ngắn nâu vàng, mắt tròn sẫm có catchlight, mũi đen, mõm thuôn, nếp dọc giữa trán, cổ/thân thanh; ba biểu cảm gốc: cười há miệng, nhìn nghiêm nhẹ, nháy mắt. Áo giao lĩnh chàm cổ thấp, một cuốn sách nhỏ. Không mũ lớn, không râu trắng, không bàn tay người.

## Checklist đầu ra (chưa có → cần làm)
| Asset | Trạng thái |
|---|---|
| Character sheet (chính diện, 3/4, profile) | chưa có |
| Portrait nền trong suốt (header/chat) | tạm: ảnh cắt nền gốc |
| Hero ngồi/chào, test nền sáng/tối | chưa có |
| 6 biểu cảm cùng tỷ lệ | tạm: 3 ảnh gốc (cười, suy tư, nháy mắt) |
| App icon master + maskable | chưa có (đang dùng con dấu cũ) |
| Logo SVG thật (ngang/dọc/đơn sắc) | chưa có |
| Motion (chớp mắt/gật đầu) + reduced-motion | chưa có |
| Manifest | `src/brand/assets.manifest.json` |

Khi có asset thật: đặt vào `src/brand/` (không phải `local/`), cập nhật `mascotAssets.ts` và manifest, đổi `public/icon*`.
