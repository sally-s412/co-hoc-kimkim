/** Nội dung chiêm tinh do KimKim biên soạn (2026). Ngôn ngữ mô tả xu hướng tính cách — không dự đoán sự kiện. */

export const BODY_TEXT: Record<string, { theme: string; text: string }> = {
  sun: { theme: 'Bản ngã, sức sống', text: 'Bạn toả sáng theo cách nào, điều gì khiến bạn thấy mình là chính mình.' },
  moon: { theme: 'Cảm xúc, nhu cầu an toàn', text: 'Bạn cần gì để thấy yên lòng, phản ứng tự nhiên khi xúc động.' },
  mercury: { theme: 'Tư duy, giao tiếp', text: 'Cách bạn suy nghĩ, học và nói ra điều mình nghĩ.' },
  venus: { theme: 'Yêu thương, giá trị, thẩm mỹ', text: 'Điều bạn trân trọng, cách bạn yêu và tận hưởng.' },
  mars: { theme: 'Hành động, ý chí', text: 'Cách bạn theo đuổi điều mình muốn và xử lý xung đột.' },
  jupiter: { theme: 'Mở rộng, niềm tin', text: 'Nơi bạn dễ lạc quan, học hỏi và phát triển.' },
  saturn: { theme: 'Kỷ luật, trách nhiệm', text: 'Bài học cần kiên nhẫn; nơi bạn trưởng thành qua thời gian.' },
  uranus: { theme: 'Đổi mới, tự do', text: 'Vùng bạn muốn khác biệt, phá khuôn — ảnh hưởng cả một thế hệ.' },
  neptune: { theme: 'Mơ mộng, trực giác', text: 'Tưởng tượng, lý tưởng và sự nhạy cảm — ảnh hưởng cả một thế hệ.' },
  pluto: { theme: 'Chuyển hoá', text: 'Nơi những thay đổi sâu sắc diễn ra — ảnh hưởng cả một thế hệ.' },
}

export const SIGN_TEXT: Record<string, string> = {
  aries: 'chủ động, thẳng thắn, thích mở đầu',
  taurus: 'vững vàng, trọng cảm giác, kiên nhẫn',
  gemini: 'tò mò, linh hoạt, thích kết nối',
  cancer: 'chăm sóc, giàu cảm xúc, gắn bó gia đình',
  leo: 'hào phóng, tự tin, thích sáng tạo',
  virgo: 'tỉ mỉ, thực tế, muốn giúp ích',
  libra: 'hài hoà, công bằng, coi trọng quan hệ',
  scorpio: 'sâu sắc, mãnh liệt, trung thành',
  sagittarius: 'phóng khoáng, ham học, thích khám phá',
  capricorn: 'có mục tiêu, kỷ luật, bền bỉ',
  aquarius: 'độc lập, khác biệt, vì cộng đồng',
  pisces: 'nhạy cảm, giàu tưởng tượng, bao dung',
}

export const HOUSE_TEXT = [
  'Bản thân, hình ảnh ban đầu',
  'Tiền bạc, giá trị bản thân',
  'Giao tiếp, học tập, anh chị em',
  'Gia đình, gốc rễ, nhà',
  'Sáng tạo, niềm vui, tình yêu',
  'Công việc hằng ngày, thói quen, sức khoẻ thường nhật',
  'Đối tác, hôn nhân, hợp tác',
  'Chia sẻ nguồn lực, chuyển hoá',
  'Học vấn cao, du lịch, niềm tin',
  'Sự nghiệp, danh tiếng',
  'Bạn bè, cộng đồng, ước mơ',
  'Nội tâm, nghỉ ngơi, điều thầm lặng',
]

export const ASPECT_TEXT: Record<string, string> = {
  conjunction: 'hoà vào nhau, cùng cộng hưởng',
  opposition: 'kéo về hai phía — cần cân bằng',
  trine: 'chảy thuận, hỗ trợ tự nhiên',
  square: 'cọ xát, tạo động lực để vượt qua',
  sextile: 'cơ hội hợp tác khi chủ động',
}
