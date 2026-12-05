/** Nội dung diễn giải Tử Vi — do KimKim biên soạn, mang tính truyền thống & gợi suy ngẫm, không khẳng định số mệnh. */

export const PALACE_TEXT: Record<string, { plain: string; asks: string }> = {
  'Mệnh': { plain: 'Cung trung tâm: tính cách gốc, cách bạn phản ứng với đời.', asks: 'Mình là người thế nào khi không ai nhìn?' },
  'Huynh Đệ': { plain: 'Anh chị em, bạn đồng trang lứa, người ngang hàng.', asks: 'Mình đối xử với người ngang hàng ra sao?' },
  'Phu Thê': { plain: 'Bạn đời, cách bạn yêu và chọn người đồng hành.', asks: 'Mình cần gì để thấy an toàn trong một mối quan hệ?' },
  'Tử Nữ': { plain: 'Con cái, học trò, những gì bạn ươm mầm.', asks: 'Mình muốn vun trồng điều gì cho thế hệ sau?' },
  'Tài Bạch': { plain: 'Cách kiếm tiền, giữ tiền và thái độ với vật chất.', asks: 'Tiền với mình là phương tiện cho điều gì?' },
  'Tật Ách': { plain: 'Sức khoẻ, điểm cần chăm sóc của thân và tâm (mang tính tham khảo, không thay lời khuyên y khoa).', asks: 'Cơ thể mình đang nhắc mình điều gì?' },
  'Thiên Di': { plain: 'Ra ngoài, đi xa, cách người khác nhìn bạn ở môi trường mới.', asks: 'Ở nơi lạ, mình trở thành phiên bản nào của mình?' },
  'Nô Bộc': { plain: 'Bạn bè, đồng nghiệp, người giúp việc và cộng sự.', asks: 'Những ai đang cùng mình làm nên việc?' },
  'Quan Lộc': { plain: 'Sự nghiệp, cách làm việc và đóng góp cho xã hội.', asks: 'Công việc nào khiến mình thấy có ý nghĩa?' },
  'Điền Trạch': { plain: 'Nhà cửa, đất đai, không gian sống và gia sản.', asks: 'Ngôi nhà mơ ước của mình có cảm giác gì?' },
  'Phúc Đức': { plain: 'Đời sống tinh thần, phúc phần gia tộc, niềm vui sâu.', asks: 'Điều gì nuôi dưỡng tinh thần mình?' },
  'Phụ Mẫu': { plain: 'Cha mẹ, người dìu dắt, giấy tờ – học vấn.', asks: 'Mình học được gì từ người đi trước?' },
}

export const MAJOR_STAR_TEXT: Record<string, string> = {
  'Tử Vi': 'Sao "đế tinh": tự trọng, có tầm nhìn, muốn dẫn dắt. Mặt cần để ý là dễ ôm đồm và khó nhờ vả.',
  'Thiên Cơ': 'Sao mưu trí: nhanh nhạy, thích phân tích, giỏi lên kế hoạch. Dễ nghĩ nhiều, hay thay đổi.',
  'Thái Dương': 'Mặt trời: hào sảng, thích cho đi, hướng ra ngoài. Cần giữ sức, đừng gánh việc của cả thiên hạ.',
  'Vũ Khúc': 'Sao tài tinh: thực tế, quyết đoán, giỏi việc tiền bạc. Có lúc cứng rắn, ít bày tỏ cảm xúc.',
  'Thiên Đồng': 'Sao phúc tinh: hiền hoà, thích sự dễ chịu, biết hưởng niềm vui nhỏ. Cần thêm động lực khi gặp việc khó.',
  'Liêm Trinh': 'Sao phức tạp: nguyên tắc, có sức hút, nhiều năng lượng. Cảm xúc mạnh, cần kênh thể hiện lành mạnh.',
  'Thiên Phủ': 'Sao kho lẫm: ổn định, biết giữ gìn và quản lý. Có thể thận trọng quá mức trước thay đổi.',
  'Thái Âm': 'Mặt trăng: tinh tế, giàu cảm xúc, chăm chút. Hợp với việc âm thầm bồi đắp; dễ tự giữ trong lòng.',
  'Tham Lang': 'Sao ham muốn: đa tài, thích trải nghiệm, giỏi giao tiếp. Cần chọn lọc để không phân tán.',
  'Cự Môn': 'Sao ăn nói: sắc sảo, giỏi đặt câu hỏi, hợp nghề dùng lời. Dễ gây hiểu lầm nếu nói thẳng quá.',
  'Thiên Tướng': 'Sao ấn tín: công tâm, đáng tin, thích sự chỉn chu. Đôi khi chịu ảnh hưởng nhiều từ người bên cạnh.',
  'Thiên Lương': 'Sao che chở: chín chắn, thích giúp đỡ, có tinh thần trưởng bối. Cẩn thận kẻo thành người "lo hộ" quá mức.',
  'Thất Sát': 'Sao tướng quân: dũng cảm, độc lập, dám mở đường. Nóng vội có thể làm hỏng việc dài hạn.',
  'Phá Quân': 'Sao tiên phong: thích đổi mới, phá cũ dựng mới. Cần một nền vững để những thay đổi có ý nghĩa.',
}

export const MINOR_STAR_TEXT: Record<string, string> = {
  'Văn Xương': 'Văn tinh: học hành, chữ nghĩa, sự chỉn chu.',
  'Văn Khúc': 'Văn tinh: tài nghệ, ăn nói mềm mại, cảm thụ.',
  'Tả Phù': 'Phụ tinh: được trợ giúp, có người hỗ trợ.',
  'Hữu Bật': 'Phụ tinh: hoà đồng, dễ có quý nhân ngang hàng.',
  'Thiên Khôi': 'Quý nhân (dương): được người trên nâng đỡ.',
  'Thiên Việt': 'Quý nhân (âm): được giúp đỡ một cách kín đáo.',
  'Lộc Tồn': 'Lộc tinh: giữ của, ổn định, cẩn trọng.',
  'Thiên Mã': 'Dịch mã: di chuyển, thay đổi, năng động.',
  'Kình Dương': 'Sát tinh: mạnh mẽ, quyết liệt; cần kiềm chế xung đột.',
  'Đà La': 'Sát tinh: dây dưa, chậm; cần kiên nhẫn.',
  'Hỏa Tinh': 'Sát tinh: bộc phát, nhanh; cần làm dịu.',
  'Linh Tinh': 'Sát tinh: âm ỉ, lo nghĩ; cần nói ra.',
  'Địa Không': 'Không tinh: ý tưởng khác thường; dễ hụt hẫng nếu thiếu thực tế.',
  'Địa Kiếp': 'Kiếp tinh: biến động; nên dự phòng.',
}

export const MUTAGEN_TEXT: Record<string, string> = {
  'Lộc': 'Hoá Lộc — thuận lợi, dồi dào ở lĩnh vực sao này.',
  'Quyền': 'Hoá Quyền — chủ động, có tiếng nói.',
  'Khoa': 'Hoá Khoa — danh tiếng, học vấn, được ghi nhận.',
  'Kỵ': 'Hoá Kỵ — điểm vướng, cần chú tâm và kiên nhẫn.',
}

export const TOPICS: { id: string; label: string; palaces: string[]; intro: string }[] = [
  { id: 'tinh-cach', label: 'Tính cách', palaces: ['Mệnh', 'Phúc Đức'], intro: 'Đọc từ cung Mệnh (tính cách gốc) và Phúc Đức (đời sống tinh thần).' },
  { id: 'cong-viec', label: 'Công việc', palaces: ['Quan Lộc', 'Thiên Di', 'Nô Bộc'], intro: 'Đọc từ Quan Lộc (sự nghiệp), Thiên Di (môi trường bên ngoài) và Nô Bộc (cộng sự).' },
  { id: 'tinh-cam', label: 'Tình cảm', palaces: ['Phu Thê'], intro: 'Đọc từ cung Phu Thê. Lá số chỉ gợi khuynh hướng, không quyết định chuyện duyên phận.' },
  { id: 'gia-dinh', label: 'Gia đình', palaces: ['Phụ Mẫu', 'Huynh Đệ', 'Tử Nữ', 'Điền Trạch'], intro: 'Đọc từ Phụ Mẫu, Huynh Đệ, Tử Nữ và Điền Trạch.' },
  { id: 'tai-chinh', label: 'Tài chính', palaces: ['Tài Bạch', 'Điền Trạch'], intro: 'Đọc từ Tài Bạch (dòng tiền) và Điền Trạch (tài sản tích luỹ).' },
]

export const BRIGHTNESS_TEXT: Record<string, string> = {
  'Miếu': 'Miếu — sao ở vị trí sáng nhất, phát huy tốt.',
  'Vượng': 'Vượng — sao sáng, thuận lợi.',
  'Đắc': 'Đắc — sao đắc địa, khá tốt.',
  'Lợi': 'Lợi — sao ở mức có lợi.',
  'Bình': 'Bình — sao ở mức trung bình.',
  'Bất': 'Bất — sao chưa đắc vị, nên phát huy mặt tích cực có ý thức.',
  'Hãm': 'Hãm — sao ở vị trí tối, cần cẩn trọng với mặt hạn chế.',
}
