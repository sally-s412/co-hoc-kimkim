/** Nội dung chung do KimKim biên soạn: nhật chủ, thập thần, thuật ngữ, bài đọc văn hoá. */

export const DAY_MASTER_TEXT: Record<string, { image: string; text: string }> = {
  'Giáp': { image: 'Cây đại thụ', text: 'Thẳng thắn, có chí hướng, thích vươn lên. Cần chỗ dựa vững và đôi khi nên học cách uốn mềm.' },
  'Ất': { image: 'Dây leo, hoa cỏ', text: 'Mềm dẻo, khéo thích nghi, giỏi kết nối. Sức mạnh nằm ở sự bền bỉ hơn là đối đầu.' },
  'Bính': { image: 'Mặt trời', text: 'Nhiệt tình, rộng rãi, toả sáng. Nên giữ sức và nhớ rằng không phải ai cũng cần nắng gắt.' },
  'Đinh': { image: 'Ngọn đèn', text: 'Ấm áp, tinh tế, soi sáng ở gần. Cần không gian ổn định để giữ lửa lâu.' },
  'Mậu': { image: 'Núi đất', text: 'Vững chãi, đáng tin, bao dung. Có lúc chậm thay đổi; đó vừa là điểm mạnh vừa là điểm cần để ý.' },
  'Kỷ': { image: 'Ruộng vườn', text: 'Chu đáo, biết nuôi dưỡng, thực tế. Hay lo cho người khác — nhớ chăm cả mảnh vườn của mình.' },
  'Canh': { image: 'Kim loại thô, rìu búa', text: 'Quyết đoán, trọng nghĩa, thẳng tính. Được "rèn" qua thử thách thì càng sắc bén.' },
  'Tân': { image: 'Trang sức, kim loại tinh', text: 'Tinh tế, trọng hình thức đẹp, nhạy cảm. Cần được trân trọng và tự trân trọng mình.' },
  'Nhâm': { image: 'Sông lớn, biển', text: 'Rộng mở, linh hoạt, nhiều ý tưởng. Cần bờ bến để dòng chảy có hướng.' },
  'Quý': { image: 'Mưa, sương', text: 'Sâu sắc, nhạy bén, thấm lặng. Ảnh hưởng âm thầm mà bền lâu.' },
}

export const TEN_GOD_TEXT: Record<string, string> = {
  'Tỷ Kiên': 'Ngang hàng, cùng loại — bạn bè, sự tự lập.',
  'Kiếp Tài': 'Ngang hàng khác tính — cạnh tranh, chia sẻ nguồn lực.',
  'Thực Thần': 'Do mình sinh ra, cùng tính — sự sáng tạo nhẹ nhàng, hưởng thụ.',
  'Thương Quan': 'Do mình sinh ra, khác tính — tài năng thể hiện, phá cách.',
  'Thiên Tài': 'Mình khắc, cùng tính — tiền bạc linh hoạt, cơ hội.',
  'Chính Tài': 'Mình khắc, khác tính — thu nhập ổn định, quản lý.',
  'Thất Sát': 'Khắc mình, cùng tính — áp lực, thử thách, quyết liệt.',
  'Chính Quan': 'Khắc mình, khác tính — kỷ luật, trách nhiệm, danh dự.',
  'Thiên Ấn': 'Sinh mình, cùng tính — học hỏi khác thường, trực giác.',
  'Chính Ấn': 'Sinh mình, khác tính — che chở, học vấn, sự nâng đỡ.',
}

export const ELEMENT_TEXT: Record<string, string> = {
  'Mộc': 'Sinh trưởng, vươn lên, nhân hậu.',
  'Hỏa': 'Nhiệt huyết, lan toả, lễ nghĩa.',
  'Thổ': 'Ổn định, bao dung, tín nghĩa.',
  'Kim': 'Quyết đoán, chính xác, nghĩa khí.',
  'Thủy': 'Linh hoạt, sâu sắc, trí tuệ.',
}

export const GLOSSARY: { term: string; plain: string; group: string }[] = [
  { term: 'Âm lịch', plain: 'Lịch tính theo chu kỳ Mặt Trăng (tháng) kết hợp Mặt Trời (năm). Âm lịch Việt Nam tính theo giờ Việt Nam nên đôi khi khác lịch Trung Quốc.', group: 'Lịch' },
  { term: 'Tháng nhuận', plain: 'Tháng thêm vào để âm lịch không lệch mùa; cứ khoảng 3 năm có một lần.', group: 'Lịch' },
  { term: 'Can Chi', plain: 'Cách gọi tên năm, tháng, ngày, giờ bằng 10 Thiên can ghép 12 Địa chi, tạo chu kỳ 60.', group: 'Lịch' },
  { term: 'Tiết khí', plain: '24 mốc theo vị trí Mặt Trời trong năm (Lập xuân, Xuân phân…). Bát Tự dùng tiết khí để đổi tháng.', group: 'Lịch' },
  { term: 'Hoàng đạo / Hắc đạo', plain: 'Cách phân loại ngày (hoặc giờ) theo 12 vị thần trong lịch cổ: 6 thần thuận (hoàng đạo), 6 thần nghịch (hắc đạo).', group: 'Lịch' },
  { term: 'Trực', plain: '12 "trực" (Kiến, Trừ, Mãn…) luân phiên theo ngày, dùng trong lịch vạn sự để gợi ý loại việc.', group: 'Lịch' },
  { term: 'Tam nương, Nguyệt kỵ', plain: 'Những ngày âm lịch dân gian thường kiêng khởi sự (3, 7, 13, 18, 22, 27 và 5, 14, 23).', group: 'Lịch' },
  { term: 'Tứ Trụ / Bát Tự', plain: 'Bốn trụ năm–tháng–ngày–giờ sinh, mỗi trụ gồm 1 can và 1 chi = 8 chữ.', group: 'Bát Tự' },
  { term: 'Nhật chủ', plain: 'Thiên can của trụ ngày — đại diện cho chính bạn trong Bát Tự.', group: 'Bát Tự' },
  { term: 'Tàng can', plain: 'Những thiên can "ẩn" bên trong mỗi địa chi.', group: 'Bát Tự' },
  { term: 'Thập thần', plain: 'Mười mối quan hệ giữa nhật chủ và các can khác (Tỷ Kiên, Chính Quan…).', group: 'Bát Tự' },
  { term: 'Nguyệt lệnh', plain: 'Địa chi tháng sinh — cho biết mùa sinh, ảnh hưởng mạnh tới độ vượng suy của các hành.', group: 'Bát Tự' },
  { term: 'Dụng thần', plain: 'Hành cần thiết để cân bằng lá số. Xác định Dụng thần cần phân tích tổng thể, không thể chỉ đếm số lượng hành — KimKim chưa đưa ra Dụng thần.', group: 'Bát Tự' },
  { term: 'Đại vận', plain: 'Các giai đoạn 10 năm trong Bát Tự, tính từ trụ tháng, đi thuận hay nghịch tuỳ giới tính và âm dương của năm sinh.', group: 'Bát Tự' },
  { term: 'Lá số Tử Vi', plain: 'Bản đồ 12 cung, mỗi cung nói về một mảng đời sống, các sao được an theo ngày giờ sinh âm lịch.', group: 'Tử Vi' },
  { term: 'Cung Mệnh / Cung Thân', plain: 'Mệnh: con người gốc. Thân: nơi bạn dồn sức, thường rõ hơn từ tuổi trung niên.', group: 'Tử Vi' },
  { term: 'Chính tinh', plain: '14 sao chính như Tử Vi, Thiên Phủ, Thái Dương… quyết định tính chất chính của cung.', group: 'Tử Vi' },
  { term: 'Tứ Hoá', plain: 'Lộc, Quyền, Khoa, Kỵ — bốn biến hoá gắn với can năm sinh, làm nổi bật một số sao.', group: 'Tử Vi' },
  { term: 'Cục', plain: 'Ngũ hành cục (Thủy nhị cục… Hỏa lục cục) xác định từ cung Mệnh, dùng để an sao Tử Vi và tính đại hạn.', group: 'Tử Vi' },
  { term: 'Đại hạn', plain: 'Giai đoạn 10 năm trong Tử Vi, bắt đầu từ tuổi bằng số cục.', group: 'Tử Vi' },
  { term: 'Miếu, Vượng, Đắc, Hãm', plain: 'Mức "sáng" của sao tại một cung: Miếu sáng nhất, Hãm tối nhất.', group: 'Tử Vi' },
  { term: 'Nạp âm', plain: 'Ngũ hành gắn với từng cặp Can Chi trong 60 Hoa giáp (vd. Hải Trung Kim).', group: 'Tương hợp' },
  { term: 'Tam hợp, Lục hợp', plain: 'Nhóm địa chi được xem là hoà hợp: tam hợp (3 chi), lục hợp (từng cặp).', group: 'Tương hợp' },
  { term: 'Lục xung, Lục hại, Tương hình', plain: 'Các cặp địa chi được xem là dễ va chạm hoặc hiểu lầm.', group: 'Tương hợp' },
  { term: 'Quẻ chủ, Quẻ biến', plain: 'Quẻ chủ: quẻ gieo được. Quẻ biến: quẻ có được khi các hào động đổi âm/dương.', group: 'Kinh Dịch' },
  { term: 'Hào động', plain: 'Hào có tổng 6 (lão âm) hoặc 9 (lão dương) khi gieo xu — đang chuyển hoá.', group: 'Kinh Dịch' },
]

export const CULTURE_READINGS: { title: string; body: string }[] = [
  { title: 'Vì sao Tết Việt có năm khác Tết Trung Quốc?', body: 'Âm lịch Việt Nam tính theo múi giờ UTC+7 từ năm 1968. Vì trăng mới đôi khi rơi sát nửa đêm, Việt Nam và Trung Quốc có thể lệch nhau một ngày, thậm chí một tháng — như Tết năm 1985 ở Việt Nam sớm hơn cả tháng.' },
  { title: 'Cổng làng — nơi bắt đầu và trở về', body: 'Cổng làng xưa không chỉ để ra vào. Đó là ranh giới giữa trong và ngoài, nơi người đi xa ngoái lại và người về thấy mình đã tới nhà.' },
  { title: 'Sân đình và đời sống chung', body: 'Sân đình là nơi làng họp, hát chèo, mở hội. Nhiều tục lệ chọn ngày, xem giờ cũng gắn với nhịp sinh hoạt chung ấy hơn là với chuyện bói toán cá nhân.' },
  { title: 'Lịch vạn sự đến từ đâu?', body: 'Các cuốn lịch vạn sự tổng hợp nhiều hệ quy tắc khác nhau (Hoàng đạo, Trực, sao tốt xấu…). Vì thế hai cuốn lịch có thể "phán" khác nhau về cùng một ngày — điều quan trọng là hiểu mỗi tiêu chí dựa trên gì.' },
  { title: 'Hai mươi bốn tiết khí', body: 'Tiết khí là lịch nông vụ dựa trên Mặt Trời: Thanh minh đi tảo mộ, Mang chủng gieo hạt có râu, Sương giáng báo hiệu mùa lạnh. Đó là phần "dương lịch" nằm trong âm lịch.' },
  { title: 'Gieo quẻ là để hỏi lòng mình', body: 'Người xưa gieo Dịch không chỉ để biết trước, mà để có một khung suy nghĩ. Một quẻ là một hình ảnh — giá trị của nó nằm ở câu hỏi bạn tự đặt ra sau khi đọc.' },
  { title: 'Giờ Tý bắt đầu lúc 23 giờ', body: 'Một ngày theo lối cổ chia 12 canh giờ, mỗi canh hai tiếng. Giờ Tý kéo dài từ 23:00 đến 01:00, nên nhiều phép tính coi 23 giờ đã là sang ngày mới.' },
]

export const GREETINGS = [
  'Chào bạn, hôm nay mình cùng ngồi hiên đình một chút nhé.',
  'Ghé sân đình nghỉ chân, xem ngày, ngẫm chuyện.',
  'Một tách trà, một trang lịch, một câu hỏi cho lòng mình.',
]
