/**
 * Nội dung biên tập cho Lời tiên sinh & Vận trình (KimKim biên soạn, 2026).
 * Mỗi khối gắn với một quy tắc có ID. Ngôn ngữ chiêm nghiệm: không khẳng định sự kiện, không bàn sức khoẻ/bệnh lý,
 * tuổi thọ, tai nạn hay khuyến nghị đầu tư.
 */

export const KNOWLEDGE_VERSION = 'kk-insight-content-1.0'

/** Nhóm thập thần (5 nhóm) */
export type GodGroup = 'peer' | 'output' | 'wealth' | 'officer' | 'resource'

export const GROUP_OF: Record<string, GodGroup> = {
  'Tỷ Kiên': 'peer', 'Kiếp Tài': 'peer',
  'Thực Thần': 'output', 'Thương Quan': 'output',
  'Thiên Tài': 'wealth', 'Chính Tài': 'wealth',
  'Thất Sát': 'officer', 'Chính Quan': 'officer',
  'Thiên Ấn': 'resource', 'Chính Ấn': 'resource',
}

export const GROUP_LABEL: Record<GodGroup, string> = {
  peer: 'Tỷ Kiếp — tự lập, ngang vai',
  output: 'Thực Thương — biểu đạt, sáng tạo',
  wealth: 'Tài — nguồn lực, thực tế',
  officer: 'Quan Sát — trách nhiệm, khuôn khổ',
  resource: 'Ấn — học hỏi, nâng đỡ',
}

export interface DayBlock {
  title: string
  messages: string[]
  do: string[]
  avoid: string[]
  reflect: string[]
}

/** Kỳ ngày — theo thập thần của can ngày so với nhật chủ (rule `day.tengod.*`). */
export const DAY_BY_GOD: Record<string, DayBlock> = {
  'Tỷ Kiên': {
    title: 'Ngày đứng vững trên đôi chân mình',
    messages: ['Hôm nay hợp để tự mình cầm lái một việc nhỏ, làm đến nơi đến chốn.', 'Ta thấy hôm nay là lúc tin vào nhịp riêng của bạn, không cần chờ ai mở lời trước.'],
    do: ['Chọn một việc làm trọn từ đầu đến cuối', 'Hẹn một người bạn ngang vai để trao đổi thẳng thắn', 'Giữ lịch riêng cho việc quan trọng'],
    avoid: ['Ôm hết phần việc vì ngại nhờ người', 'Cố chứng minh mình đúng trong chuyện nhỏ'],
    reflect: ['Điều gì hôm nay bạn muốn tự quyết, và vì sao?', 'Bạn đang dựa vào sức mình ở đâu, và ở đâu nên nhờ thêm người?'],
  },
  'Kiếp Tài': {
    title: 'Ngày chia phần cho rõ',
    messages: ['Hôm nay nhiều người cùng chung một mối quan tâm; rõ ràng từ đầu sẽ đỡ va chạm về sau.', 'Ta nhắc nhẹ: chia sẻ là tốt, miễn là ai cũng biết phần của mình.'],
    do: ['Thống nhất ai làm gì trước khi bắt tay', 'Ghi lại các khoản chung, dù nhỏ', 'Ghi nhận công sức của người cùng làm'],
    avoid: ['Nhận lời chung chung khi phạm vi chưa rõ', 'Chi tiêu theo cảm hứng vì người khác cũng đang làm vậy'],
    reflect: ['Có điều gì bạn đang ngầm "chia đôi" mà chưa nói ra?', 'Bạn muốn hợp tác với ai, theo cách nào cho công bằng?'],
  },
  'Thực Thần': {
    title: 'Ngày để ý tưởng được thở',
    messages: ['Hôm nay hợp để làm một điều nhẹ nhàng nhưng có chất riêng của bạn.', 'Ta thấy sự thong thả hôm nay là đất tốt cho ý tưởng — đừng ép nó thành kế hoạch ngay.'],
    do: ['Phác thảo, viết, nấu hay làm một thứ bằng tay', 'Dành thời gian ăn uống, nghỉ ngơi tử tế', 'Chia sẻ một ý tưởng ở dạng nháp'],
    avoid: ['Tự trách vì chưa thật hiệu quả', 'Hứa hẹn quá nhiều khi đang hứng khởi'],
    reflect: ['Điều gì hôm nay khiến bạn thấy dễ chịu một cách đơn giản?', 'Ý tưởng nào của bạn đáng được chăm thêm một chút?'],
  },
  'Thương Quan': {
    title: 'Ngày nói điều mới cho khéo',
    messages: ['Hôm nay bạn dễ nhìn ra chỗ chưa ổn; điều quý là nói ra sao cho người nghe tiếp nhận được.', 'Ta thấy hôm nay hợp để thử cách làm khác, miễn là bạn giữ sự tôn trọng khuôn khổ chung.'],
    do: ['Đề xuất một cải tiến kèm lý do cụ thể', 'Thể hiện tài năng ở việc bạn thật sự giỏi', 'Đọc lại tin nhắn quan trọng trước khi gửi'],
    avoid: ['Phản biện gay gắt nơi đông người', 'Phá quy trình chỉ vì thấy chậm'],
    reflect: ['Điều bạn muốn thay đổi là gì, và ai cần hiểu nó trước?', 'Lúc nào thẳng thắn giúp ích, lúc nào nó làm người khác khép lại?'],
  },
  'Thiên Tài': {
    title: 'Ngày để mắt tới cơ hội',
    messages: ['Hôm nay hợp để mở rộng tầm nhìn: gặp người mới, xem một hướng khác.', 'Ta nhắc: cơ hội đáng xem kỹ, còn quyết định lớn thì cần thêm thời gian.'],
    do: ['Ghi lại một cơ hội và tiêu chí để đánh giá nó', 'Trò chuyện với người ngoài vòng quen thuộc', 'Dọn lại những khoản chi nhỏ lặp lại'],
    avoid: ['Xuống tiền vì sợ lỡ cơ hội', 'Hứa giúp tài chính khi chưa tính phần mình'],
    reflect: ['Cơ hội nào bạn thấy hấp dẫn, và nó đòi hỏi bạn đánh đổi gì?', 'Bạn đang dùng thời gian và tiền cho điều mình thật sự coi trọng chứ?'],
  },
  'Chính Tài': {
    title: 'Ngày chăm phần thực tế',
    messages: ['Hôm nay hợp với những việc đều đặn: sắp xếp, đối chiếu, hoàn tất.', 'Ta thấy sự chắc tay hôm nay đáng giá hơn những bước nhảy xa.'],
    do: ['Hoàn tất một việc tồn đọng có hạn chót', 'Xem lại ngân sách tuần hoặc tháng', 'Xác nhận lại lịch hẹn và cam kết'],
    avoid: ['Ôm thêm việc khi chưa xong việc cũ', 'Đánh giá người khác chỉ qua con số'],
    reflect: ['Điều gì trong tay bạn đáng được chăm cho bền?', 'Một thói quen nhỏ nào giúp bạn thấy an tâm hơn?'],
  },
  'Thất Sát': {
    title: 'Ngày giữ bình tĩnh trước sức ép',
    messages: ['Hôm nay có thể có yêu cầu gấp hoặc tình huống khó; giữ nhịp thở và thứ tự ưu tiên là đủ.', 'Ta thấy hôm nay hợp để đối diện một việc bạn né đã lâu — từng bước nhỏ thôi.'],
    do: ['Chia việc khó thành bước nhỏ, làm bước đầu tiên', 'Đặt ranh giới rõ khi bị dồn', 'Dành mười phút vận động cho đầu óc thông thoáng'],
    avoid: ['Phản ứng ngay khi đang bực', 'Nhận thêm trách nhiệm chỉ để khỏi bị đánh giá'],
    reflect: ['Áp lực nào là thật, áp lực nào do bạn tự đặt?', 'Nếu chỉ làm được một việc khó hôm nay, đó là việc gì?'],
  },
  'Chính Quan': {
    title: 'Ngày làm đúng và làm đủ',
    messages: ['Hôm nay hợp với kỷ luật nhẹ nhàng: đúng giờ, đúng hẹn, đúng phần việc.', 'Ta thấy sự đáng tin hôm nay sẽ được người khác ghi nhận, dù không ai nói ra.'],
    do: ['Hoàn thành đúng những gì đã hứa', 'Làm rõ kỳ vọng với cấp trên hoặc người giao việc', 'Sắp xếp giấy tờ, thủ tục'],
    avoid: ['Nhận lời khi chưa hiểu điều được mong đợi', 'Cứng nhắc quá mức với người thân'],
    reflect: ['Trách nhiệm nào bạn đang mang vì thật lòng, trách nhiệm nào vì sợ?', 'Bạn muốn được biết đến là người như thế nào?'],
  },
  'Thiên Ấn': {
    title: 'Ngày lắng nghe trực giác',
    messages: ['Hôm nay hợp để đọc, nghiên cứu hay học một thứ khác thường.', 'Ta thấy hôm nay là lúc lùi lại một bước để nhìn — không phải lúc nào cũng cần trả lời ngay.'],
    do: ['Đọc sâu một chủ đề bạn tò mò', 'Ghi lại một trực giác để kiểm chứng sau', 'Dành khoảng lặng không màn hình'],
    avoid: ['Tự cô lập quá lâu', 'Nghi ngờ mọi lời góp ý'],
    reflect: ['Trực giác nào đang lặp lại với bạn gần đây?', 'Bạn muốn học điều gì chỉ vì nó thú vị?'],
  },
  'Chính Ấn': {
    title: 'Ngày nhận và trao sự nâng đỡ',
    messages: ['Hôm nay hợp để học hỏi từ người đi trước và để bản thân được nghỉ ngơi.', 'Ta thấy hôm nay bạn không cần gồng — nhận một lời giúp đỡ cũng là một kỹ năng.'],
    do: ['Hỏi ý kiến một người bạn tin cậy', 'Học một kỹ năng theo bài bản', 'Ngủ đủ và ăn uống đều đặn'],
    avoid: ['Trì hoãn vì chờ cảm thấy hoàn toàn sẵn sàng', 'Dựa dẫm đến mức quên tiếng nói của mình'],
    reflect: ['Ai đã nâng đỡ bạn gần đây, và bạn muốn cảm ơn họ thế nào?', 'Bạn cần được hỗ trợ ở đâu mà chưa nói ra?'],
  },
}

/** Điều chỉnh theo quan hệ địa chi của ngày/tháng với nhật chi gốc (rule `branch.*`). */
export type BranchRel = 'xung' | 'hinh' | 'hai' | 'luc-hop' | 'tam-hop' | 'dong' | 'none'

export const BRANCH_REL_LABEL: Record<BranchRel, string> = {
  xung: 'Lục xung',
  hinh: 'Tương hình',
  hai: 'Lục hại',
  'luc-hop': 'Lục hợp',
  'tam-hop': 'Tam hợp',
  dong: 'Cùng chi',
  none: 'Không có quan hệ đặc biệt',
}

export const BRANCH_MOD: Record<BranchRel, { do?: string; avoid?: string; note: string; tone: 'good' | 'care' | 'neutral' }> = {
  xung: { avoid: 'Quyết định lớn khi chưa ngủ một đêm', note: 'Nhịp dễ xáo trộn, thay đổi kế hoạch — nên chừa khoảng trống.', tone: 'care' },
  hinh: { avoid: 'Nói lời cứng khi đang mệt', note: 'Dễ khắt khe với mình và người — nên mềm lại một nhịp.', tone: 'care' },
  hai: { avoid: 'Hiểu ý người khác qua suy đoán', note: 'Dễ hiểu lầm nhỏ — hỏi lại cho rõ là đủ.', tone: 'care' },
  'luc-hop': { do: 'Hẹn gặp hoặc nhắn hỏi thăm một người quan trọng', note: 'Thuận cho kết nối, thoả thuận, gặp gỡ.', tone: 'good' },
  'tam-hop': { do: 'Rủ người cùng làm một việc chung', note: 'Thuận cho làm việc nhóm, cùng chí hướng.', tone: 'good' },
  dong: { note: 'Nhịp quen thuộc của chính bạn — dễ thấy rõ thói quen tốt lẫn chưa tốt.', tone: 'neutral' },
  none: { note: 'Không có tương tác địa chi đáng kể.', tone: 'neutral' },
}

/** Bốn chủ đề — theo nhóm thập thần (rule `theme.<group>.<key>`). */
export const THEME_BY_GROUP: Record<GodGroup, Record<'work' | 'relation' | 'money' | 'rhythm', string>> = {
  peer: {
    work: 'Hợp làm độc lập hoặc với người ngang vai; rõ vai trò để khỏi giẫm chân nhau.',
    relation: 'Bạn bè và anh chị em nổi bật; thẳng thắn nhưng nhớ lắng nghe.',
    money: 'Dễ chi cho bạn bè, hội nhóm — đặt hạn mức trước.',
    rhythm: 'Năng lượng tự chủ; giữ một khung giờ không ai làm phiền.',
  },
  output: {
    work: 'Hợp sáng tạo, trình bày, viết lách; ý mới cần được trình bày khéo.',
    relation: 'Dễ cởi mở, vui vẻ; cẩn thận lời đùa có thể chạm người khác.',
    money: 'Chi cho trải nghiệm, sở thích — tận hưởng nhưng có giới hạn.',
    rhythm: 'Hợp nghỉ ngơi tích cực: đi dạo, nấu ăn, làm đồ thủ công.',
  },
  wealth: {
    work: 'Hợp xử lý việc cụ thể, có kết quả đo được; ưu tiên việc tồn đọng.',
    relation: 'Quan tâm bằng việc làm thiết thực hơn lời nói.',
    money: 'Thời điểm tốt để nhìn lại thu chi — chiêm nghiệm, không phải lời khuyên đầu tư.',
    rhythm: 'Nhịp bận rộn; nhớ chừa thời gian cho bản thân.',
  },
  officer: {
    work: 'Trách nhiệm và yêu cầu rõ hơn; làm đúng quy trình sẽ đỡ áp lực.',
    relation: 'Dễ đặt kỳ vọng lên nhau; nói rõ điều mình cần.',
    money: 'Ưu tiên khoản bắt buộc, giấy tờ, cam kết.',
    rhythm: 'Dễ căng; chen những quãng nghỉ ngắn giữa các việc.',
  },
  resource: {
    work: 'Hợp học hỏi, nghiên cứu, chuẩn bị nền tảng hơn là bứt tốc.',
    relation: 'Người đi trước, gia đình là chỗ dựa; nhận và cảm ơn sự giúp đỡ.',
    money: 'Chi cho học tập, sức khoẻ tinh thần đáng cân nhắc hơn mua sắm.',
    rhythm: 'Cần ngủ đủ, sống chậm lại một chút.',
  },
}

export const THEME_LABEL: Record<'work' | 'relation' | 'money' | 'rhythm', string> = {
  work: 'Công việc · học tập',
  relation: 'Quan hệ',
  money: 'Tài chính cá nhân',
  rhythm: 'Nhịp sống',
}

/** Kỳ tuần — chủ đề theo nhóm thập thần chiếm nhiều ngày nhất (rule `week.dominant.*`). */
export const WEEK_BY_GROUP: Record<GodGroup, { title: string; message: string; priorities: string[]; avoid: string[]; review: string }> = {
  peer: {
    title: 'Tuần tự chủ',
    message: 'Một tuần mới. Ta thấy tuần này nghiêng về tự lập — hợp để bạn tự đặt nhịp và giữ lời với chính mình.',
    priorities: ['Chọn một mục tiêu cá nhân cho tuần', 'Rõ vai trò trong việc nhóm ngay từ đầu tuần'],
    avoid: ['Cạnh tranh không cần thiết với người cùng nhóm'],
    review: 'Cuối tuần: điều gì bạn đã tự quyết và thấy hài lòng?',
  },
  output: {
    title: 'Tuần biểu đạt',
    message: 'Một tuần mới. Ta thấy tuần này mở cửa cho ý tưởng — hợp để trình bày, sáng tạo, thử cái mới ở quy mô nhỏ.',
    priorities: ['Hoàn thành một bản nháp và cho người khác xem', 'Dành thời gian cho sở thích'],
    avoid: ['Nói nhiều hơn làm', 'Phê bình khi chưa đưa ra đề xuất'],
    review: 'Cuối tuần: ý tưởng nào đã thành hình, ý tưởng nào nên buông?',
  },
  wealth: {
    title: 'Tuần thực tế',
    message: 'Một tuần mới. Ta thấy tuần này hợp với việc cụ thể: hoàn tất, sắp xếp, nhìn lại nguồn lực.',
    priorities: ['Đóng một việc tồn đọng', 'Xem lại thu chi của tuần trước'],
    avoid: ['Nhận thêm việc chỉ vì có lợi trước mắt'],
    review: 'Cuối tuần: bạn đã dùng thời gian và tiền đúng điều mình coi trọng chưa?',
  },
  officer: {
    title: 'Tuần trách nhiệm',
    message: 'Một tuần mới. Ta thấy tuần này đòi hỏi kỷ luật — làm đúng, làm đủ, và biết đặt ranh giới.',
    priorities: ['Liệt kê cam kết và hạn chót của tuần', 'Làm rõ kỳ vọng với người giao việc'],
    avoid: ['Gánh hết vì ngại từ chối'],
    review: 'Cuối tuần: trách nhiệm nào bạn đã làm tốt, trách nhiệm nào nên trao lại?',
  },
  resource: {
    title: 'Tuần bồi đắp',
    message: 'Một tuần mới. Ta thấy tuần này hợp để học, nghỉ và chuẩn bị — đi chậm để đi xa.',
    priorities: ['Học một thứ theo lộ trình nhỏ', 'Hẹn gặp người cố vấn hoặc người thân'],
    avoid: ['Ép mình bứt tốc khi chưa sẵn sàng'],
    review: 'Cuối tuần: bạn đã học được gì, và đã nghỉ ngơi đủ chưa?',
  },
}

/** Kỳ tháng — theo thập thần của can tháng (lưu nguyệt) (rule `month.tengod.*`). */
export const MONTH_BY_GROUP: Record<GodGroup, { title: string; trend: string; opportunity: string; caution: string; goal: string; deep: string }> = {
  peer: {
    title: 'Tháng của sự tự chủ',
    trend: 'Xu hướng tháng nghiêng về tự lập và các mối quan hệ ngang vai.',
    opportunity: 'Tìm đồng đội phù hợp hoặc khẳng định cách làm riêng.',
    caution: 'Dễ cạnh tranh hoặc chia sẻ nguồn lực quá tay.',
    goal: 'Đặt một mục tiêu bạn hoàn toàn làm chủ được.',
    deep: 'Can tháng cùng hành với nhật chủ: lực "ta" được tiếp thêm. Đây là góc nhìn về năng lượng, không phải dự báo sự kiện.',
  },
  output: {
    title: 'Tháng của sự biểu đạt',
    trend: 'Xu hướng tháng nghiêng về sáng tạo, trình bày và tận hưởng.',
    opportunity: 'Đưa một sản phẩm, bài viết hay ý tưởng ra ánh sáng.',
    caution: 'Lời nói thẳng dễ chạm người khác; hứng khởi dễ khiến hứa quá sức.',
    goal: 'Hoàn thành một thứ bạn tự hào để chia sẻ.',
    deep: 'Nhật chủ sinh ra can tháng: năng lượng "toả ra". Truyền thống xem đây là lúc tài năng được thể hiện.',
  },
  wealth: {
    title: 'Tháng của nguồn lực',
    trend: 'Xu hướng tháng nghiêng về việc thực tế, quản lý thời gian và tài chính cá nhân.',
    opportunity: 'Sắp xếp lại ngân sách, hoàn tất việc tồn đọng, đo được kết quả.',
    caution: 'Dễ bị cuốn vào việc nhiều mà quên nghỉ.',
    goal: 'Một thay đổi nhỏ trong cách dùng tiền hoặc thời gian.',
    deep: 'Nhật chủ khắc can tháng: "ta" làm chủ đối tượng. Chỉ là góc nhìn chiêm nghiệm, không phải khuyến nghị tài chính.',
  },
  officer: {
    title: 'Tháng của khuôn khổ',
    trend: 'Xu hướng tháng nghiêng về trách nhiệm, quy tắc và kỳ vọng từ bên ngoài.',
    opportunity: 'Xây uy tín qua sự đáng tin; chuẩn hoá cách làm.',
    caution: 'Áp lực dễ tích tụ; cần ranh giới và quãng nghỉ.',
    goal: 'Một ranh giới bạn muốn giữ trong tháng.',
    deep: 'Can tháng khắc nhật chủ: lực từ bên ngoài tác động lên "ta". Truyền thống xem đây là lúc rèn kỷ luật.',
  },
  resource: {
    title: 'Tháng của sự bồi đắp',
    trend: 'Xu hướng tháng nghiêng về học hỏi, nghỉ ngơi và được nâng đỡ.',
    opportunity: 'Học bài bản một kỹ năng; tìm người cố vấn.',
    caution: 'Dễ trì hoãn vì chờ "đủ sẵn sàng".',
    goal: 'Một điều bạn muốn hiểu sâu hơn vào cuối tháng.',
    deep: 'Can tháng sinh nhật chủ: "ta" được nuôi dưỡng. Đây là góc nhìn về nhịp, không phải lời hứa.',
  },
}

/** Lời tiên sinh chung khi chưa có hồ sơ (chỉ theo lịch, không cá nhân). */
export const GENERIC_DAY = {
  good: 'Lịch cổ ghi hôm nay là ngày Hoàng đạo — một tiêu chí tham khảo. Ta mời bạn tạo hồ sơ để lời nhắn nói về chính bạn.',
  bad: 'Lịch cổ ghi hôm nay là ngày Hắc đạo — một tiêu chí tham khảo, không phải điềm báo. Ta mời bạn tạo hồ sơ để lời nhắn nói về chính bạn.',
}
