/**
 * 64 quẻ — tên Hán Việt (theo thứ tự Văn Vương) và lời diễn giải NGẮN DO KIMKIM BIÊN SOẠN.
 * Lời diễn giải là cách hiểu khái quát, phục vụ suy ngẫm; không phải bản dịch Thoán từ/Hào từ.
 */
export interface HexagramText {
  n: number
  full: string
  short: string
  keyword: string
  summary: string
  reflect: string
}

const H: [string, string, string, string, string][] = [
  ['Thuần Càn', 'Càn', 'Sáng tạo, kiên cường', 'Năng lượng dồi dào, như trời vận hành không nghỉ. Thời điểm để chủ động, nhưng sức mạnh cần đi cùng sự bền bỉ và đúng mực.', 'Mình đang dùng sức mạnh của mình cho điều gì thật sự quan trọng?'],
  ['Thuần Khôn', 'Khôn', 'Đón nhận, nuôi dưỡng', 'Như đất rộng chở che muôn vật. Sức mạnh lúc này đến từ sự kiên nhẫn, lắng nghe và đi theo nhịp phù hợp thay vì dẫn đầu.', 'Điều gì sẽ lớn lên nếu mình chịu nuôi dưỡng nó thêm một thời gian?'],
  ['Thủy Lôi Truân', 'Truân', 'Khởi đầu gian nan', 'Mầm non đội đất: mọi khởi đầu đều có rối ren. Đừng vội bỏ cuộc, hãy sắp xếp từng việc nhỏ và tìm người đồng hành.', 'Bước nhỏ nhất mình có thể làm ngay hôm nay là gì?'],
  ['Sơn Thủy Mông', 'Mông', 'Học hỏi, khai mở', 'Còn mờ mịt như sương dưới chân núi. Đây là lúc học, hỏi và chịu làm người mới — sự khiêm tốn giúp mọi thứ sáng dần.', 'Mình cần hỏi ai, hay học điều gì, để thấy rõ hơn?'],
  ['Thủy Thiên Nhu', 'Nhu', 'Chờ đợi có chuẩn bị', 'Mây đã tụ nhưng mưa chưa đến. Chờ không phải là đứng yên: hãy giữ sức, chuẩn bị đủ, và tin vào thời điểm.', 'Trong lúc chờ, mình có thể chuẩn bị điều gì?'],
  ['Thiên Thủy Tụng', 'Tụng', 'Tranh chấp, bất đồng', 'Hai hướng đi ngược nhau. Lời khuyên truyền thống là tránh đẩy mâu thuẫn tới cùng; làm rõ từ đầu thường tốt hơn thắng thua về sau.', 'Mình muốn đúng, hay muốn giải quyết được việc?'],
  ['Địa Thủy Sư', 'Sư', 'Tổ chức, kỷ luật', 'Nước ngầm trong lòng đất — sức mạnh của tập thể có tổ chức. Cần mục tiêu chính đáng và người dẫn dắt đáng tin.', 'Nhóm của mình có cùng hiểu mục tiêu chung chưa?'],
  ['Thủy Địa Tỷ', 'Tỷ', 'Gắn kết, gần gũi', 'Nước trên mặt đất, gắn bó tự nhiên. Thời điểm để kết nối chân thành, chọn đúng người để cùng đi.', 'Ai là người mình muốn xích lại gần hơn?'],
  ['Phong Thiên Tiểu Súc', 'Tiểu Súc', 'Tích lũy nhỏ', 'Gió nhẹ tạm giữ mây. Chưa phải lúc làm lớn; những điều chỉnh nhỏ, đều đặn sẽ tích thành sức.', 'Thói quen nhỏ nào mình nên giữ đều trong tuần này?'],
  ['Thiên Trạch Lý', 'Lý', 'Bước đi cẩn trọng', 'Như đi sau đuôi hổ mà vẫn an toàn nhờ lễ độ. Ứng xử khéo và tôn trọng giúp qua được tình huống nhạy cảm.', 'Ở đâu mình cần mềm mỏng mà vẫn giữ nguyên tắc?'],
  ['Địa Thiên Thái', 'Thái', 'Hanh thông, hoà hợp', 'Trời đất giao hoà, trên dưới thông nhau. Lúc thuận lợi để kết nối và vun đắp — đồng thời nhớ giữ nếp tốt khi mọi thứ dễ dàng.', 'Điều gì đang suôn sẻ mà mình nên trân trọng?'],
  ['Thiên Địa Bĩ', 'Bĩ', 'Bế tắc, cách trở', 'Trên dưới không thông. Khi kênh giao tiếp bị nghẽn, hãy giữ mình vững vàng, bớt phô trương và chờ cơ hội mở lại.', 'Mình có thể giữ điều gì cốt lõi trong lúc mọi thứ chậm lại?'],
  ['Thiên Hỏa Đồng Nhân', 'Đồng Nhân', 'Đồng lòng, cộng đồng', 'Lửa hướng lên trời, người cùng chí hướng tìm đến nhau. Mở lòng vượt ra khỏi nhóm nhỏ quen thuộc.', 'Mình có đang chỉ làm việc với những người giống mình?'],
  ['Hỏa Thiên Đại Hữu', 'Đại Hữu', 'Sở hữu lớn, sung túc', 'Mặt trời giữa trời, mọi thứ hiện rõ. Có nhiều trong tay thì càng cần sáng suốt và hào phóng đúng chỗ.', 'Mình có thể chia sẻ điều gì từ những gì đang có?'],
  ['Địa Sơn Khiêm', 'Khiêm', 'Khiêm nhường', 'Núi cao mà nằm dưới đất. Sự khiêm tốn thật sự không làm mình nhỏ đi; nó giúp mọi việc cân bằng và bền lâu.', 'Ở việc nào mình nên nhường một bước?'],
  ['Lôi Địa Dự', 'Dự', 'Hứng khởi, chuẩn bị', 'Sấm động trên mặt đất, lòng người phấn chấn. Dùng niềm vui để khích lệ, nhưng đừng để hưng phấn lấn át sự chuẩn bị.', 'Điều gì đang làm mình háo hức — và đã sẵn sàng chưa?'],
  ['Trạch Lôi Tùy', 'Tùy', 'Thuận theo, thích nghi', 'Biết theo đúng lúc cũng là một năng lực. Thích nghi với hoàn cảnh mà vẫn giữ được điều mình tin.', 'Mình đang theo điều gì: thói quen, người khác, hay giá trị của mình?'],
  ['Sơn Phong Cổ', 'Cổ', 'Sửa chữa cái cũ', 'Đồ để lâu sinh hư. Thời điểm để nhìn thẳng vào những gì đã xuống cấp và kiên nhẫn sửa lại từ gốc.', 'Việc tồn đọng nào mình đã né tránh quá lâu?'],
  ['Địa Trạch Lâm', 'Lâm', 'Đến gần, dìu dắt', 'Cơ hội đang tới gần. Hãy đến với người khác bằng sự quan tâm thực, và nhớ rằng thời thuận cũng có chu kỳ.', 'Mình có thể đỡ đần ai trong lúc này?'],
  ['Phong Địa Quan', 'Quan', 'Quan sát, chiêm nghiệm', 'Gió lướt khắp mặt đất. Lùi lại để nhìn toàn cảnh; cách mình sống cũng là điều người khác đang quan sát.', 'Nếu nhìn từ xa, tình huống này trông như thế nào?'],
  ['Hỏa Lôi Phệ Hạp', 'Phệ Hạp', 'Cắn đứt chướng ngại', 'Có vật cản giữa miệng cần cắn vỡ. Gọi đúng tên vấn đề và xử lý dứt khoát, công bằng.', 'Vật cản thật sự ở đây là gì?'],
  ['Sơn Hỏa Bí', 'Bí', 'Vẻ đẹp, trang sức', 'Lửa soi chân núi, đẹp mà không phô. Hình thức có giá trị khi phản ánh đúng nội dung bên trong.', 'Mình đang chăm vẻ ngoài hay chăm phần cốt lõi?'],
  ['Sơn Địa Bác', 'Bác', 'Bào mòn, buông bớt', 'Những gì không còn vững đang rơi rụng. Không nên cố níu; giữ phần gốc và chờ thời điểm dựng lại.', 'Điều gì mình nên để nó đi?'],
  ['Địa Lôi Phục', 'Phục', 'Trở lại, hồi phục', 'Dương khí bắt đầu quay về sau mùa lạnh. Một khởi đầu mới nhẹ nhàng — đi chậm mà chắc.', 'Điều tốt nào mình muốn quay lại thực hành?'],
  ['Thiên Lôi Vô Vọng', 'Vô Vọng', 'Chân thật, không vọng động', 'Hành động từ sự chân thành, không toan tính quá mức. Điều bất ngờ có thể đến; giữ lòng ngay thẳng là chỗ dựa.', 'Nếu bỏ bớt kỳ vọng, mình sẽ làm gì khác?'],
  ['Sơn Thiên Đại Súc', 'Đại Súc', 'Tích lũy lớn', 'Núi chứa trời bên trong. Lúc để bồi đắp kiến thức, nguồn lực và sức chịu đựng trước khi bước ra.', 'Mình đang tích lũy điều gì cho chặng dài?'],
  ['Sơn Lôi Di', 'Di', 'Nuôi dưỡng', 'Hình cái miệng: chú ý điều mình đưa vào (thức ăn, thông tin, lời nói) và điều mình nói ra.', 'Mình đang "nuôi" bản thân bằng những gì mỗi ngày?'],
  ['Trạch Phong Đại Quá', 'Đại Quá', 'Quá tải', 'Cây xà trĩu nặng ở hai đầu. Gánh đang vượt sức — cần điều chỉnh sớm thay vì cố chịu.', 'Điều gì mình có thể bớt đi hoặc nhờ người khác cùng gánh?'],
  ['Thuần Khảm', 'Khảm', 'Hiểm trở lặp lại', 'Nước chảy qua chỗ trũng mà không mất bản chất. Giữ lòng tin và sự nhất quán khi đi qua giai đoạn khó.', 'Điều gì giúp mình giữ vững khi mọi thứ chông chênh?'],
  ['Thuần Ly', 'Ly', 'Sáng tỏ, nương tựa', 'Lửa cần chỗ bám mới cháy sáng. Sự rõ ràng đến từ việc gắn bó với điều đúng đắn.', 'Mình đang nương vào điều gì để sáng suốt?'],
  ['Trạch Sơn Hàm', 'Hàm', 'Cảm ứng, rung động', 'Đầm trên núi, hai bên cảm nhau. Sự kết nối thật cần cởi mở và tôn trọng lẫn nhau.', 'Mình có đang thật sự lắng nghe người kia không?'],
  ['Lôi Phong Hằng', 'Hằng', 'Bền lâu', 'Sấm gió đi cùng nhau. Điều quý là giữ nhịp đều, không phải bùng nổ nhất thời.', 'Cam kết nào mình muốn giữ lâu dài?'],
  ['Thiên Sơn Độn', 'Độn', 'Lui đúng lúc', 'Biết lùi không phải là thua. Rút lui có chủ đích giúp giữ sức và tránh hao tổn vô ích.', 'Ở đâu một bước lùi sẽ giúp mình tốt hơn?'],
  ['Lôi Thiên Đại Tráng', 'Đại Tráng', 'Sức mạnh lớn', 'Sấm vang trên trời. Có sức thì càng cần đúng đắn; mạnh mà thiếu chừng mực dễ va vấp.', 'Mình đang dùng sức đúng chỗ chưa?'],
  ['Hỏa Địa Tấn', 'Tấn', 'Tiến lên', 'Mặt trời lên khỏi mặt đất. Thời điểm tiến bộ, được nhìn nhận — tiến bằng sự minh bạch.', 'Bước tiến tiếp theo mình muốn hướng tới là gì?'],
  ['Địa Hỏa Minh Di', 'Minh Di', 'Ánh sáng bị che', 'Mặt trời lặn vào lòng đất. Giữ ánh sáng bên trong, kín đáo và kiên nhẫn trong hoàn cảnh chưa thuận.', 'Điều gì mình nên giữ cho riêng mình lúc này?'],
  ['Phong Hỏa Gia Nhân', 'Gia Nhân', 'Gia đình, nếp nhà', 'Gió từ lửa mà ra — ảnh hưởng bắt đầu từ trong nhà. Vai trò rõ ràng và lời nói đi cùng việc làm.', 'Nếp nhỏ nào sẽ làm không khí trong nhà dễ chịu hơn?'],
  ['Hỏa Trạch Khuê', 'Khuê', 'Khác biệt, chia lìa', 'Lửa bốc lên, nước chảy xuống. Khác nhau không có nghĩa là đối địch; tìm điểm chung trong việc nhỏ.', 'Có điểm chung nhỏ nào giữa mình và người khác ý?'],
  ['Thủy Sơn Kiển', 'Kiển', 'Trắc trở', 'Núi trước mặt, nước sau lưng. Khi đường khó, quay về xem lại mình và tìm người có thể giúp.', 'Ai có thể cùng mình nhìn lại vấn đề này?'],
  ['Lôi Thủy Giải', 'Giải', 'Tháo gỡ', 'Sấm mưa làm tan ngột ngạt. Việc khó bắt đầu được gỡ; hãy giải quyết gọn và bỏ qua lỗi nhỏ.', 'Nút thắt nào có thể gỡ ngay?'],
  ['Sơn Trạch Tổn', 'Tổn', 'Bớt đi', 'Bớt phần dưới để bồi phần trên. Đôi khi giảm bớt — chi tiêu, cảm xúc, việc — lại khiến mình đủ đầy hơn.', 'Mình có thể bớt điều gì mà không tiếc?'],
  ['Phong Lôi Ích', 'Ích', 'Thêm vào, lợi ích', 'Gió sấm hỗ trợ nhau. Thời điểm tốt để học điều tốt, sửa điều chưa tốt và giúp người.', 'Điều gì đáng để mình đầu tư thêm?'],
  ['Trạch Thiên Quải', 'Quải', 'Quyết đoán', 'Nước dâng tới trời, cần một quyết định rõ ràng. Quyết mà không nóng nảy, công khai mà không gây hấn.', 'Quyết định nào mình đã trì hoãn?'],
  ['Thiên Phong Cấu', 'Cấu', 'Gặp gỡ bất ngờ', 'Gió dưới trời lan khắp nơi. Một ảnh hưởng mới xuất hiện — nhận diện rõ trước khi để nó lớn dần.', 'Điều mới nào đang đến và mình cảm thấy thế nào về nó?'],
  ['Trạch Địa Tụy', 'Tụy', 'Tụ họp', 'Nước tụ thành đầm. Người và việc đang hội lại — cần một mục đích chung và sự chuẩn bị cho bất trắc.', 'Điều gì đang kết nối mọi người quanh mình?'],
  ['Địa Phong Thăng', 'Thăng', 'Đi lên từ từ', 'Cây mọc từ lòng đất. Tiến lên bằng nỗ lực đều đặn, từng bậc một.', 'Bậc thang tiếp theo của mình là gì?'],
  ['Trạch Thủy Khốn', 'Khốn', 'Khốn khó', 'Đầm cạn nước. Lúc bị bó buộc, lời nói ít tác dụng — hãy giữ tinh thần và hành động đúng.', 'Điều gì vẫn nằm trong tầm tay mình?'],
  ['Thủy Phong Tỉnh', 'Tỉnh', 'Giếng nước', 'Giếng không đổi chỗ mà nuôi cả làng. Chăm nguồn gốc: sức khoẻ, kỹ năng, mối quan hệ.', 'Mình cần khơi lại "nguồn nước" nào?'],
  ['Trạch Hỏa Cách', 'Cách', 'Đổi mới', 'Lửa trong đầm, thay đổi đang tới. Đổi mới cần đúng thời điểm và được người khác thấu hiểu.', 'Điều gì đã đến lúc nên thay đổi?'],
  ['Hỏa Phong Đỉnh', 'Đỉnh', 'Cái vạc, hun đúc', 'Vạc nấu chín thức ăn: biến cái thô thành cái dùng được. Thời điểm để vun đắp giá trị bền vững.', 'Mình đang "nấu" điều gì cho chín?'],
  ['Thuần Chấn', 'Chấn', 'Chấn động', 'Sấm nối sấm. Biến cố khiến giật mình, nhưng giữ được bình tĩnh thì sẽ tỉnh táo hơn.', 'Sau cú giật mình, điều gì trở nên rõ ràng?'],
  ['Thuần Cấn', 'Cấn', 'Dừng lại', 'Núi nối núi. Biết dừng đúng lúc — dừng suy nghĩ lan man, dừng việc không cần.', 'Mình nên dừng lại ở đâu hôm nay?'],
  ['Phong Sơn Tiệm', 'Tiệm', 'Tiến dần', 'Cây trên núi lớn chậm mà chắc. Mọi việc có trình tự; đừng nóng vội đốt cháy giai đoạn.', 'Giai đoạn hiện tại cần hoàn thành điều gì trước?'],
  ['Lôi Trạch Quy Muội', 'Quy Muội', 'Vị trí chưa thuận', 'Bước vào hoàn cảnh mà mình chưa nắm quyền chủ động. Hiểu rõ vai trò và giới hạn để tránh kỳ vọng sai.', 'Kỳ vọng nào của mình cần điều chỉnh cho thực tế?'],
  ['Lôi Hỏa Phong', 'Phong', 'Thịnh đầy', 'Sấm chớp cùng lúc, mọi thứ ở đỉnh. Tận dụng lúc sáng rõ, và nhớ rằng đầy thì sẽ vơi.', 'Mình muốn làm gì khi mọi thứ đang thuận?'],
  ['Hỏa Sơn Lữ', 'Lữ', 'Lữ khách', 'Lửa trên núi, người đi xa. Ở nơi lạ cần khiêm cung, gọn nhẹ và giữ phẩm cách.', 'Điều gì giúp mình thấy vững vàng khi ở ngoài vùng quen?'],
  ['Thuần Tốn', 'Tốn', 'Thâm nhập nhẹ nhàng', 'Gió nối gió, len lỏi khắp nơi. Ảnh hưởng bền bỉ, mềm mỏng thường đi xa hơn áp đặt.', 'Mình có thể tác động nhẹ nhàng nhưng đều đặn ở đâu?'],
  ['Thuần Đoài', 'Đoài', 'Vui vẻ, trao đổi', 'Đầm nối đầm, niềm vui lan toả. Trò chuyện cởi mở, học cùng nhau — vui mà không buông thả.', 'Cuộc trò chuyện nào sẽ làm mình vui hôm nay?'],
  ['Phong Thủy Hoán', 'Hoán', 'Tan ra, lan toả', 'Gió thổi trên nước làm tan băng. Buông bớt cứng nhắc, cái tôi và hiểu lầm để nối lại.', 'Sự cứng nhắc nào mình có thể nới ra?'],
  ['Thủy Trạch Tiết', 'Tiết', 'Tiết chế', 'Đầm chứa nước có giới hạn. Đặt ra giới hạn hợp lý giúp tự do bền vững — nhưng đừng quá khắt khe.', 'Giới hạn nào sẽ giúp mình nhẹ nhõm hơn?'],
  ['Phong Trạch Trung Phu', 'Trung Phu', 'Thành tín', 'Lòng trống rỗng mà chân thật. Sự tin cậy đến từ thành ý, đủ để cảm hoá cả điều khó.', 'Mình đang giữ lời với ai — kể cả với chính mình?'],
  ['Lôi Sơn Tiểu Quá', 'Tiểu Quá', 'Quá một chút', 'Chim bay thấp thì an. Lúc này hợp với việc nhỏ, cẩn thận, hơn là mục tiêu quá lớn.', 'Việc nhỏ nào mình có thể làm thật chỉn chu?'],
  ['Thủy Hỏa Ký Tế', 'Ký Tế', 'Đã xong', 'Nước trên lửa, mọi thứ đúng chỗ. Đã hoàn thành — chính vì vậy cần giữ gìn, tránh chủ quan.', 'Điều gì cần duy trì sau khi đã xong việc?'],
  ['Hỏa Thủy Vị Tế', 'Vị Tế', 'Chưa xong', 'Lửa trên nước, chưa vào vị trí. Mọi việc đang chuyển tiếp; cẩn thận ở những bước cuối.', 'Bước cuối nào mình cần đặc biệt cẩn thận?'],
]

export const HEXAGRAMS: HexagramText[] = H.map(([full, short, keyword, summary, reflect], i) => ({ n: i + 1, full, short, keyword, summary, reflect }))

export const LINE_POSITIONS = ['Hào Sơ (1)', 'Hào Nhị (2)', 'Hào Tam (3)', 'Hào Tứ (4)', 'Hào Ngũ (5)', 'Hào Thượng (6)']
/**
 * Ý NGHĨA VỊ TRÍ HÀO — chung cho mọi quẻ, chỉ phụ thuộc vị trí (1..6).
 * Đây KHÔNG phải lời hào (Hào từ) riêng của từng quẻ. Chỉ thêm lời hào riêng khi có nguồn ghi rõ.
 */
export const LINE_SOURCE = {
  label: 'Ý nghĩa vị trí hào',
  kind: 'curated' as const,
  note: 'Gợi ý chung theo vị trí hào trong quẻ, do KimKim biên soạn — không phải lời hào (Hào từ) riêng của quẻ này.',
}
export const LINE_POSITION_MEANINGS = [
  'Hào đầu: giai đoạn khởi sự, nền móng — chú ý bước đầu tiên.',
  'Hào hai: vị trí bên trong, gần gũi — mối quan hệ và sự hỗ trợ.',
  'Hào ba: ranh giới trong/ngoài — dễ chênh vênh, cần cẩn trọng.',
  'Hào bốn: bước ra bên ngoài — gần với người có ảnh hưởng.',
  'Hào năm: vị trí trung tâm, chủ đạo — trách nhiệm và tầm nhìn.',
  'Hào sáu: điểm cuối, vượt quá — biết dừng, biết chuyển.',
]
