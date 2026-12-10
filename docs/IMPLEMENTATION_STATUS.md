# Implementation status — nhánh `claude/new-session-0eev1a`

Bản preview để Sally review. **Chưa merge, chưa deploy production.**

## Chạy preview
```bash
npm ci && npx vite build && npx vite preview --port 4173   # mở http://localhost:4173
```
Mascot là ảnh KimKim cắt nền do PO chọn, đã có trong repo (xem `docs/ASSET_BRIEF.md`).

## Quyết định của PO (10/12/2026)
- Tài khoản: giữ như hiện tại (dữ liệu chỉ trên thiết bị).
- Màu: hiện đại, Gen Z hơn → palette **Neon Mystic** (`docs/DESIGN_DIRECTION.md`).
- Slogan giữ "Hiểu mình. Thuận thời.".
- Ruleset dùng loại phổ biến nhất: Tử Vi **Toàn Thư** (iztro, mặc định), Bát Tự đổi ngày lúc **23:00** (đầu giờ Tý — mặc định phổ biến), chiêm tinh **Tropical + Placidus**.
- Mascot: ảnh KimKim đính kèm.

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
| Chiêm tinh phương Tây (bản đồ sao gốc) | **Thật** | `/la-so/chiem-tinh`. Zodiac nhiệt đới (Tropical), nhà **Placidus** (vĩ độ ≥ 66° → Whole Sign, có ghi chú), 10 thiên thể Mặt Trời→Diêm Vương, nghịch hành, 5 góc chiếu chính (orb 8/8/8/7/6). Vị trí từ **astronomy-engine** (MIT, hoàng đạo thật của ngày). Không rõ giờ: tính lúc 12:00 nhưng **không** hiện Cung Mọc/nhà, Mặt Trăng ghi dạng khoảng. Cần vĩ độ: 28 nơi có sẵn, "Nơi khác" nhập tay. Lời diễn giải do KimKim biên soạn (`src/content/western.ts`). Chưa có: transit/vận hạn chiêm tinh, synastry, Chiron/nút Bắc Nam. |
| Mai Hoa Dịch Số | **Thật** | `/gieo-que/mai-hoa`. Số Tiên Thiên; khởi quẻ theo thời gian (chi năm + tháng + ngày âm, + chi giờ; đổi ngày 23:00) hoặc hai con số (+ chi giờ cho hào động). Quẻ chủ/hỗ/biến, Thể/Dụng, sinh khắc ngũ hành; hiện từng bước tính. Khớp 2 ví dụ trong sách (Quan mai chiêm → Cách/Cấu/Hàm; Mục đan chiêm → Cấu/Càn/Đỉnh). Chưa tính vượng suy theo mùa, ngoại ứng, thời gian ứng nghiệm — có ghi rõ. Lưu vào Sổ tay. |
| AI trong Lời tiên sinh | **Không dùng** | `promptVersion = none`. KimKim AI (Gemini) cũ vẫn có, chỉ trả lời khi người dùng hỏi; lỗi AI không ảnh hưởng lời nhắn. |
| Light/dark | Thật | Theo hệ thống / Sáng / Tối trong Của tôi; mọi màn chính đã chụp kiểm. |
| Mascot & app icon | **Ảnh thật (PO chọn)** | Ảnh mặt KimKim (tách nền xanh); icon gradient tím→hồng. Bộ 6 biểu cảm chưa có. |
| Tài khoản / đồng bộ / chia sẻ link có token | **Giữ nguyên (PO quyết)** | App không có server dữ liệu; dữ liệu chỉ trên thiết bị. |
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
| `npx vitest run` | **9 file, 152 test pass** (113 cũ + 20 Lời tiên sinh + 11 chiêm tinh + 8 Mai Hoa) |
| `npx vite build` | OK (bundle chính ~1.03 MB, chưa tách chunk) |
| `node scripts/e2e-smoke.cjs` (Chromium, 390px) | **20/20 pass** (thêm 2 ca Mai Hoa: hai số 11 & 6 → Hỏa Thủy Vị Tế; reload giữ quẻ; 2 ca chiêm tinh: Mặt Trời Sư Tử của hồ sơ mẫu; không rõ giờ → không có Cung Mọc): chào theo tên; reload giữ nguyên thông điệp & cache; sửa giờ sinh → bản mới + giữ bản cũ; căn cứ nêu phiên bản; lưu nhật ký; tuần bắt đầu Thứ Hai; chạm ngày trong tuần → kỳ ngày; Back giữ kỳ; kỳ sau; chọn Tối; chạm cung Tử Vi mở sheet; Esc đóng; tab đúng cho Kinh Dịch/Sổ tay; tab bar không che cuối trang; không lỗi JS |
| Quét responsive 18 route × 360/430/1280 dark + 390 light (palette v2) | 72 ảnh, không tràn ngang, không lỗi console |

Test mới bao phủ: tuần Thứ Hai & vắt năm; tháng nhuận năm (2/2028) & chuyển năm; "hôm nay" theo múi giờ & sát nửa đêm VN; mốc trụ ngày công bố (01/01/2000 = Mậu Ngọ); quan hệ địa chi; mọi ngày trong tuần ra cùng bản tuần; khoá đổi theo giờ sinh/múi giờ/hồ sơ, không đổi theo tên; tháng 12/2026 tách 2 đoạn tiết khí đủ 31 ngày; không rõ giờ → limited, không có "12:00"; hồ sơ mẫu → demo; nội dung không chứa bệnh tật/tai nạn/tuổi thọ/phần trăm; 365 ngày không lỗi; phân phối ba xu 6/7/8/9.

Kiểm chiêm tinh (`src/engines/western.test.ts`): Mặt Trời 13/10/1992 khớp ví dụ Meeus 25.a (199.906°); đối chiếu 3 lá số với thư viện độc lập `circular-natal-horoscope-js` (devDependency, Unlicense): ASC/MC/thiên thể lệch < 0.02°, cusp < 0.15°, cờ nghịch hành trùng; Placidus thoả định nghĩa (sai số < 1e-5°) tại London — thư viện đối chiếu lệch tới 0.9° ở vĩ độ cao do xấp xỉ; Xích đạo, vĩ độ 70° → Whole Sign, không rõ giờ, thiếu toạ độ.

## Chưa kiểm được
- Thiết bị iOS thật, Safari, chế độ standalone PWA, bàn phím ảo che CTA.
- Bản deploy Render (host bị chặn trong phiên).
- Tháng nhuận âm lịch trong lời nhắn: kỳ tháng dùng dương lịch nên không phụ thuộc; hồ sơ sinh tháng nhuận đi qua engine cũ (có test sẵn).

## Files thay đổi
Đợt 3 (Mai Hoa + mascot mới): mới `src/engines/maihoa{,.test}.ts`, `src/content/maihoa.ts`, `src/pages/MaiHoa.tsx`; thay `src/brand/kimkim{,-avatar}.png` và `public/*.png` bằng ảnh mặt KimKim mới (tách nền xanh, bỏ EXIF); `sw.js` cache v4; Sổ tay có loại "Mai Hoa"; ô chọn ở Của tôi theo theme.

Đợt 2 (Neon Mystic + chiêm tinh + mascot): mới `src/engines/western{,.test}.ts`, `src/content/western.ts`, `src/pages/ChiemTinh.tsx`, `src/brand/kimkim{,-avatar}.png`, `public/{icon-maskable-512,apple-touch-icon,favicon-64}.png`; sửa `theme.css` (viết lại), `tz.ts` (vĩ độ), `profiles.ts` + `Profiles.tsx` (vĩ độ tuỳ chỉnh), `Mascot.tsx`, `mascotAssets.ts`, `Home/VanTrinh/InsightView/CuaToi/Hubs`, `App.tsx`, `main.tsx` (font 800), icon/manifest/`sw.js` (cache v3); xoá `public/icon.svg`.

Đợt 1:
Mới: `src/insight/{types,period,content,engine,store,usePrimary}.ts`, `src/insight/InsightView.tsx`, `src/insight/insight.test.ts`, `src/lib/settings.ts`, `src/brand/{Mascot.tsx,mascotAssets.ts,assets.manifest.json}`, `src/design-system/theme.css`, `src/pages/{VanTrinh,CuaToi}.tsx`, `scripts/e2e-smoke.cjs`, `docs/*`.
Sửa: `src/App.tsx` (5 tab, route mới, theme), `src/main.tsx`, `src/pages/Home.tsx` (viết lại), `src/pages/Hubs.tsx` (Khám phá, Gieo quẻ), `src/design-system/art.tsx` (`Seal` → avatar KimKim), `src/journal/journal.ts` (loại "Vận trình"), `src/pages/About.tsx` (phương pháp mới), `src/pages/{IChing,Xam}.tsx` (nút quay lại), `index.html`, `public/manifest.webmanifest`, `.gitignore`, `README.md`.
