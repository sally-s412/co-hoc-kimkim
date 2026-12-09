# Implementation status — nhánh `claude/new-session-0eev1a`

Bản preview để Sally review. **Chưa merge, chưa deploy production.**

## Chạy preview
```bash
npm ci && npx vite build && npx vite preview --port 4173   # mở http://localhost:4173
```
Ảnh KimKim chỉ hiện nếu có file trong `src/brand/local/` (xem `docs/ASSET_BRIEF.md`); nếu không, avatar là khung chờ "KK".

## Thật / demo / chưa hỗ trợ

| Phần | Trạng thái | Chi tiết |
|---|---|---|
| Lời tiên sinh — ngày | **Thật (lớp cơ bản)** | Thập thần của can ngày so với nhật chủ Bát Tự của hồ sơ + quan hệ địa chi ngày với nhật chi (hợp/xung/hình/hại). 10 khối nội dung biên tập theo 10 thập thần; 2–3 nên làm, 1–3 nên tránh, câu hỏi chiêm nghiệm, căn cứ có ID. Giờ Hoàng đạo ghi rõ là **quy tắc lịch chung**, không cá nhân. |
| Vận trình — tuần | **Thật (lớp cơ bản)** | Tuần Thứ Hai→Chủ nhật theo múi giờ chọn. Chủ đề = nhóm thập thần chiếm nhiều ngày nhất; ngày nổi bật = ngày hợp/xung/hình/hại với nhật chi; ưu tiên, lưu ý, câu hỏi nhìn lại cuối tuần. |
| Vận trình — tháng | **Thật (lớp cơ bản)** | Tháng dương lịch; tách các đoạn theo **tiết khí** (trụ tháng Bát Tự đổi giữa tháng, ví dụ 7/12/2026 Đại tuyết); xu hướng, cơ hội/lưu ý, mục tiêu chiêm nghiệm, lớp chuyên sâu. |
| Hồ sơ mẫu | **Demo có nhãn** | Nhãn "Hồ sơ mẫu · minh hoạ" + giới hạn ghi rõ. |
| Không hồ sơ | Cold start | Lời nhắn chung theo lịch, ghi rõ không cá nhân; mời tạo hồ sơ hoặc xem mẫu. Vận trình không hiển thị lời luận khi không có hồ sơ. |
| Thân vượng/nhược, dụng thần, đại vận trong lời nhắn | **Chưa hỗ trợ** | Ghi trong "Giới hạn" của mọi lời nhắn. |
| Lưu niên/lưu nguyệt Tử Vi | **Chưa hỗ trợ** | Engine Tử Vi chưa có lưu niên. |
| Chiêm tinh phương Tây | **Chưa hỗ trợ** | Mục hiển thị "Chưa hỗ trợ" — cần chọn engine (Swiss Ephemeris: AGPL/thương mại), zodiac, hệ nhà. |
| Mai Hoa Dịch Số | **Chưa hỗ trợ** | Mục hiển thị "Chưa hỗ trợ". |
| AI trong Lời tiên sinh | **Không dùng** | `promptVersion = none`. KimKim AI (Gemini) cũ vẫn có, chỉ trả lời khi người dùng hỏi; lỗi AI không ảnh hưởng lời nhắn. |
| Light/dark | Thật | Theo hệ thống / Sáng / Tối trong Của tôi; mọi màn chính đã chụp kiểm. |
| Mascot | **Tạm** | Ảnh gốc cục bộ (không lên repo) hoặc khung chờ. Bộ 2.5D chưa có. |
| Tài khoản / đồng bộ / chia sẻ link có token | **Chưa có (quyết định PO)** | App không có server dữ liệu; dữ liệu chỉ trên thiết bị. |
| Nhắc lịch, ngày giỗ âm lặp, widget, haptics | Chưa có | — |

## Ổn định, phiên bản, cache (`src/insight/`)
- `Insight` theo schema brief §8 + `profileRevision`, `highlights`, `timing`, `reflect`.
- Khoá cache: `local-device | profileId | period | localStart | timeZone | inputHash | engineVersion | rulesetVersion | knowledgeVersion | promptVersion`.
- `inputHash` băm các trường sinh (không gồm tên) → đổi tên không tính lại; đổi giờ sinh → bản mới; bản cũ giữ lại, phần "Căn cứ" báo "có N bản tính trước đó".
- Đổi múi giờ / phiên bản → khoá mới. Khoá chống tạo trùng (`inflight`). Ghi bộ nhớ trong `useEffect`, không trong render. Tối đa 150 bản.
- Nội dung chọn biến thể bằng băm `inputHash|kỳ|ngày bắt đầu` → ổn định khi reload.

## Kiểm thử đã chạy (10/12/2026)
| Lệnh | Kết quả |
|---|---|
| `npx tsc -b` | 0 lỗi |
| `npm run lint` | 0 lỗi (còn cảnh báo cũ fast-refresh/memo ở file có sẵn) |
| `npx vitest run` | **7 file, 133 test pass** (113 cũ + 20 mới trong `src/insight/insight.test.ts`) |
| `npx vite build` | OK (bundle chính ~1.03 MB, chưa tách chunk) |
| `node scripts/e2e-smoke.cjs` (Chromium, 390px) | **16/16 pass**: chào theo tên; reload giữ nguyên thông điệp & cache; sửa giờ sinh → bản mới + giữ bản cũ; căn cứ nêu phiên bản; lưu nhật ký; tuần bắt đầu Thứ Hai; chạm ngày trong tuần → kỳ ngày; Back giữ kỳ; kỳ sau; chọn Tối; chạm cung Tử Vi mở sheet; Esc đóng; tab đúng cho Kinh Dịch/Sổ tay; tab bar không che cuối trang; không lỗi JS |
| Quét responsive 14 route × 360/390/430/1280, light+dark | Không tràn ngang, không lỗi console (sau khi sửa Bát Tự) |

Test mới bao phủ: tuần Thứ Hai & vắt năm; tháng nhuận năm (2/2028) & chuyển năm; "hôm nay" theo múi giờ & sát nửa đêm VN; mốc trụ ngày công bố (01/01/2000 = Mậu Ngọ); quan hệ địa chi; mọi ngày trong tuần ra cùng bản tuần; khoá đổi theo giờ sinh/múi giờ/hồ sơ, không đổi theo tên; tháng 12/2026 tách 2 đoạn tiết khí đủ 31 ngày; không rõ giờ → limited, không có "12:00"; hồ sơ mẫu → demo; nội dung không chứa bệnh tật/tai nạn/tuổi thọ/phần trăm; 365 ngày không lỗi; phân phối ba xu 6/7/8/9.

## Chưa kiểm được
- Thiết bị iOS thật, Safari, chế độ standalone PWA, bàn phím ảo che CTA.
- Bản deploy Render (host bị chặn trong phiên).
- Tháng nhuận âm lịch trong lời nhắn: kỳ tháng dùng dương lịch nên không phụ thuộc; hồ sơ sinh tháng nhuận đi qua engine cũ (có test sẵn).

## Files thay đổi
Mới: `src/insight/{types,period,content,engine,store,usePrimary}.ts`, `src/insight/InsightView.tsx`, `src/insight/insight.test.ts`, `src/lib/settings.ts`, `src/brand/{Mascot.tsx,mascotAssets.ts,assets.manifest.json}`, `src/design-system/theme.css`, `src/pages/{VanTrinh,CuaToi}.tsx`, `scripts/e2e-smoke.cjs`, `docs/*`.
Sửa: `src/App.tsx` (5 tab, route mới, theme), `src/main.tsx`, `src/pages/Home.tsx` (viết lại), `src/pages/Hubs.tsx` (Khám phá, Gieo quẻ), `src/design-system/art.tsx` (`Seal` → avatar KimKim), `src/journal/journal.ts` (loại "Vận trình"), `src/pages/About.tsx` (phương pháp mới), `src/pages/{IChing,Xam}.tsx` (nút quay lại), `index.html`, `public/manifest.webmanifest`, `.gitignore`, `README.md`.
