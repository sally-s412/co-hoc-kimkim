/**
 * BỘ XĂM KIMKIM — 24 quẻ xăm do KimKim sáng tác (2026).
 * Không trích từ sách cổ hay bộ xăm của đền chùa nào. Lời thơ theo thể lục bát.
 */
export interface Xam {
  n: number
  title: string
  tone: 'Thuận' | 'Chờ' | 'Ngẫm'
  verse: [string, string]
  explain: string
  reflect: string
  action: string
}

export const XAM_SET_NAME = 'Bộ xăm KimKim (sáng tác mới, 2026)'

export const XAM: Xam[] = [
  { n: 1, title: 'Cổng làng nắng sớm', tone: 'Thuận', verse: ['Cổng làng vừa mở nắng mai', 'Bước chân thong thả, đường dài cũng quen'], explain: 'Một khởi đầu nhẹ nhàng. Đừng đòi mọi thứ hoàn hảo ngay; cứ đi những bước đầu thật vững.', reflect: 'Điều gì mình muốn bắt đầu nhưng còn chần chừ?', action: 'Viết ra một việc nhỏ và làm nó trong 15 phút hôm nay.' },
  { n: 2, title: 'Giếng đình trong mát', tone: 'Thuận', verse: ['Giếng đình nước vẫn trong veo', 'Múc lên một gáo, mát theo cả ngày'], explain: 'Nguồn lực bạn cần đã có sẵn gần đây: một người quen, một kỹ năng cũ, một thói quen tốt.', reflect: 'Mình đang bỏ quên "giếng nước" nào?', action: 'Nhắn hỏi thăm một người từng giúp mình.' },
  { n: 3, title: 'Mạ non chờ cấy', tone: 'Chờ', verse: ['Mạ non còn đợi nước lên', 'Vội đem ra ruộng, gió nghiêng mất mầm'], explain: 'Ý định tốt nhưng thời điểm chưa chín. Chuẩn bị kỹ hơn sẽ có lợi hơn vội vàng.', reflect: 'Điều kiện nào cần có trước khi mình bắt đầu?', action: 'Liệt kê ba thứ cần chuẩn bị và hoàn thành thứ dễ nhất.' },
  { n: 4, title: 'Mái ngói rêu phong', tone: 'Ngẫm', verse: ['Mái xưa rêu phủ đã dày', 'Thay viên ngói vỡ, giữ ngay nếp nhà'], explain: 'Có điều cũ cần sửa, không cần đập bỏ. Giữ phần tốt, thay phần hỏng.', reflect: 'Thói quen nào của mình chỉ cần chỉnh lại một chút?', action: 'Sửa một thứ nhỏ trong nhà mà bạn đã để hỏng lâu.' },
  { n: 5, title: 'Thuyền nan qua bến', tone: 'Thuận', verse: ['Thuyền nan khẽ chạm bến bờ', 'Người chèo nhẫn nại, nước chờ người qua'], explain: 'Việc đang tiến triển dù chậm. Sự nhẫn nại của bạn sắp được đền đáp.', reflect: 'Mình đã đi được bao xa so với lúc bắt đầu?', action: 'Ghi lại ba điều đã làm được trong tháng này.' },
  { n: 6, title: 'Gió trái mùa', tone: 'Chờ', verse: ['Gió đâu thổi lạc mùa sang', 'Khép hờ cánh cửa, bình an trong nhà'], explain: 'Hoàn cảnh bên ngoài đang thất thường. Chưa nên đưa quyết định lớn; giữ nhịp sống đều.', reflect: 'Điều gì nằm trong tầm kiểm soát của mình lúc này?', action: 'Ngủ sớm hơn 30 phút tối nay.' },
  { n: 7, title: 'Hoa sen giữa đầm', tone: 'Thuận', verse: ['Giữa đầm sen nở một bông', 'Bùn kia chẳng nhuốm, hương lòng tự thơm'], explain: 'Dù môi trường không lý tưởng, bạn vẫn giữ được phẩm chất của mình. Đó là sức mạnh.', reflect: 'Giá trị nào mình không muốn đánh đổi?', action: 'Từ chối nhẹ nhàng một việc đi ngược giá trị của bạn.' },
  { n: 8, title: 'Đường gạch quanh co', tone: 'Ngẫm', verse: ['Đường gạch uốn khúc quanh làng', 'Đi vòng mà tới, chẳng màng lối nhanh'], explain: 'Con đường vòng có khi lại chắc chắn hơn. Đừng so sánh tốc độ với người khác.', reflect: 'Mình có đang ép bản thân đi đường tắt?', action: 'Dành 10 phút đi bộ không mục đích, không điện thoại.' },
  { n: 9, title: 'Chuông đình ngân xa', tone: 'Thuận', verse: ['Chuông đình ngân một hồi xa', 'Lời hay ý đẹp, gần xa cùng nghe'], explain: 'Lời nói của bạn lúc này có sức lan toả. Nói điều tử tế và rõ ràng.', reflect: 'Ai cần nghe một lời ghi nhận từ mình?', action: 'Gửi một lời cảm ơn cụ thể cho ai đó.' },
  { n: 10, title: 'Mưa ngâu tháng Bảy', tone: 'Chờ', verse: ['Mưa ngâu rả rích hiên nhà', 'Người xa rồi sẽ về qua cổng làng'], explain: 'Có điều đang chờ đợi — một tin, một người, một kết quả. Kiên nhẫn và chăm phần việc của mình.', reflect: 'Trong lúc chờ, mình có đang sống trọn hôm nay?', action: 'Làm một món ăn mình thích cho bữa tối.' },
  { n: 11, title: 'Cây đa đầu ngõ', tone: 'Thuận', verse: ['Cây đa rễ bám đất sâu', 'Gió to mấy trận, tán đầu vẫn xanh'], explain: 'Nền tảng của bạn vững hơn bạn nghĩ. Dựa vào gốc rễ: gia đình, kỹ năng, niềm tin.', reflect: 'Điều gì là "rễ" giữ mình đứng vững?', action: 'Gọi điện cho người thân lâu chưa nói chuyện.' },
  { n: 12, title: 'Chum nước đầy vơi', tone: 'Ngẫm', verse: ['Chum đầy thì nước tràn ra', 'Múc vừa đủ dùng, cửa nhà thảnh thơi'], explain: 'Đủ là đủ. Ôm quá nhiều việc, nhiều thứ khiến mình mệt. Hãy chọn lọc.', reflect: 'Mình đang giữ quá nhiều điều gì?', action: 'Bỏ đi hoặc cho đi một món đồ không dùng tới.' },
  { n: 13, title: 'Đèn dầu canh khuya', tone: 'Ngẫm', verse: ['Đèn dầu một ngọn canh thâu', 'Soi trang sách cũ, thấy câu mới lòng'], explain: 'Câu trả lời có thể nằm trong điều bạn đã biết. Đọc lại, nghĩ lại.', reflect: 'Bài học cũ nào hợp với chuyện hôm nay?', action: 'Đọc lại một ghi chú hoặc nhật ký cũ của bạn.' },
  { n: 14, title: 'Chợ quê họp sớm', tone: 'Thuận', verse: ['Chợ quê họp lúc tinh sương', 'Ai đi sớm sẽ gặp đường dễ đi'], explain: 'Cơ hội đến với người chủ động. Bắt đầu sớm một chút sẽ nhẹ nhàng hơn.', reflect: 'Việc gì mình nên làm trước khi bị dồn?', action: 'Làm việc quan trọng nhất ngay đầu ngày mai.' },
  { n: 15, title: 'Bến nước chiều', tone: 'Chờ', verse: ['Chiều buông bến nước lặng yên', 'Thuyền chưa nhổ neo, ưu phiền chớ mang'], explain: 'Chưa phải lúc ra khơi. Nghỉ ngơi không phải là lười biếng.', reflect: 'Mình có cho phép bản thân nghỉ ngơi không?', action: 'Đặt một khoảng 1 giờ không làm gì cả trong tuần này.' },
  { n: 16, title: 'Gạch nung thành bậc', tone: 'Thuận', verse: ['Gạch nung lửa đỏ mấy ngày', 'Xếp thành bậc vững, đỡ tay người về'], explain: 'Những vất vả vừa qua đang trở thành nền móng. Bạn mạnh hơn sau thử thách.', reflect: 'Khó khăn nào đã rèn mình thành người hôm nay?', action: 'Viết một câu cảm ơn chính mình vì đã đi qua điều đó.' },
  { n: 17, title: 'Sương che đỉnh núi', tone: 'Chờ', verse: ['Sương mờ che kín non cao', 'Đợi trưa nắng tỏ, lối vào hiện ra'], explain: 'Mọi thứ còn chưa rõ. Đừng vội kết luận; thu thập thêm thông tin.', reflect: 'Mình còn thiếu thông tin gì để quyết định?', action: 'Hỏi thêm một người có kinh nghiệm.' },
  { n: 18, title: 'Khung cửi nhà bên', tone: 'Ngẫm', verse: ['Thoi đưa sợi dọc sợi ngang', 'Một tay khó dệt, hai hàng mới nên'], explain: 'Việc này cần sự hợp tác. Đừng ôm một mình.', reflect: 'Ai có thể cùng mình "dệt" việc này?', action: 'Mời một người tham gia vào việc bạn đang làm.' },
  { n: 19, title: 'Trăng rằm sân đình', tone: 'Thuận', verse: ['Trăng rằm soi sáng sân đình', 'Người quen kẻ lạ, chung tình đêm vui'], explain: 'Thời điểm tốt để gặp gỡ, gắn kết. Niềm vui chia sẻ thì lớn thêm.', reflect: 'Mình muốn cùng ai tạo một kỷ niệm đẹp?', action: 'Rủ một người bạn đi dạo hoặc uống trà.' },
  { n: 20, title: 'Lúa trổ đòng', tone: 'Thuận', verse: ['Đồng xanh lúa đã trổ đòng', 'Chăm thêm chút nữa, thoả lòng ngày sau'], explain: 'Đang ở giai đoạn quan trọng trước khi có kết quả. Đừng buông khi đã gần tới.', reflect: 'Còn một nỗ lực nào nữa mình cần bỏ ra?', action: 'Hoàn tất một việc dang dở trong tuần này.' },
  { n: 21, title: 'Cầu tre lắt lẻo', tone: 'Ngẫm', verse: ['Cầu tre lắt lẻo gập ghềnh', 'Bước chậm mà chắc, chẳng chênh chân người'], explain: 'Có rủi ro nhưng đi được nếu cẩn thận. Kiểm tra kỹ trước mỗi bước.', reflect: 'Rủi ro nào mình đang xem nhẹ?', action: 'Lập một phương án dự phòng đơn giản.' },
  { n: 22, title: 'Ấm trà ngày mưa', tone: 'Ngẫm', verse: ['Ngoài hiên mưa nặng hạt rơi', 'Ấm trà còn ấm, đợi người chuyện trò'], explain: 'Một cuộc trò chuyện thật lòng có thể gỡ được điều đang vướng.', reflect: 'Mình đang tránh nói chuyện gì với ai?', action: 'Hẹn một cuộc trò chuyện ngắn, nói rõ cảm nhận của bạn.' },
  { n: 23, title: 'Ao làng sau mưa', tone: 'Thuận', verse: ['Mưa qua ao lại trong xanh', 'Bóng tre in nước, an lành sớm mai'], explain: 'Sau xáo trộn là sự trong trẻo. Điều khó vừa qua đang lắng xuống.', reflect: 'Điều gì đã trở nên rõ hơn sau biến động?', action: 'Dọn gọn góc làm việc hoặc góc ngủ của bạn.' },
  { n: 24, title: 'Hội làng mùa xuân', tone: 'Thuận', verse: ['Trống chèo rộn rã hội xuân', 'Vui chung một nhịp, xa gần như nhau'], explain: 'Niềm vui đến từ sự tham gia. Mở lòng với cộng đồng xung quanh.', reflect: 'Mình có thể góp gì cho tập thể nhỏ của mình?', action: 'Tham gia hoặc giúp một hoạt động chung.' },
]

export const XAM_TOPICS = [
  { id: 'chung', label: 'Chung' },
  { id: 'cong-viec', label: 'Công việc' },
  { id: 'tinh-cam', label: 'Tình cảm' },
  { id: 'gia-dao', label: 'Gia đạo' },
  { id: 'hoc-hanh', label: 'Học hành' },
] as const

export const TOPIC_FRAMING: Record<string, Record<Xam['tone'], string>> = {
  chung: { Thuận: 'Nhìn chung, đây là lúc nên tiến tới với tâm thế cởi mở.', Chờ: 'Nhìn chung, nên giữ nhịp, chưa vội.', Ngẫm: 'Nhìn chung, đây là lúc quan sát và điều chỉnh.' },
  'cong-viec': { Thuận: 'Với công việc: có thể chủ động đề xuất, nhận thêm phần việc phù hợp.', Chờ: 'Với công việc: chuẩn bị kỹ hồ sơ, số liệu trước khi đưa ra quyết định.', Ngẫm: 'Với công việc: xem lại cách làm hiện tại, chỗ nào có thể tinh gọn.' },
  'tinh-cam': { Thuận: 'Với tình cảm: thời điểm tốt để bày tỏ chân thành.', Chờ: 'Với tình cảm: cho nhau thêm thời gian và không gian.', Ngẫm: 'Với tình cảm: lắng nghe nhu cầu thật của cả hai.' },
  'gia-dao': { Thuận: 'Với gia đạo: dịp để sum họp, vun đắp nếp nhà.', Chờ: 'Với gia đạo: nhường nhịn, tránh tranh luận lúc mệt.', Ngẫm: 'Với gia đạo: phân chia lại việc nhà cho công bằng hơn.' },
  'hoc-hanh': { Thuận: 'Với học hành: nhịp học đang tốt, tăng thêm chút thử thách.', Chờ: 'Với học hành: củng cố nền tảng trước khi học phần mới.', Ngẫm: 'Với học hành: đổi phương pháp nếu cách cũ chưa hiệu quả.' },
}
