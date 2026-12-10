/**
 * Mai Hoa Dịch Số — lời diễn giải Thể/Dụng DO KIMKIM BIÊN SOẠN dựa trên nguyên tắc sinh khắc trong sách.
 * Là gợi ý suy ngẫm, không phải lời phán chắc chắn.
 */
import type { ThểDụng } from '../engines/maihoa'

export const RELATION_TEXT: Record<ThểDụng, { name: string; tone: 'good' | 'neutral' | 'care'; short: string; text: string; tip: string }> = {
  'dung-sinh-the': {
    name: 'Dụng sinh Thể',
    tone: 'good',
    short: 'Được tiếp sức',
    text: 'Hoàn cảnh đang nuôi dưỡng bạn: việc bạn hỏi có xu hướng mang lại lợi ích, có người hoặc điều kiện bên ngoài đỡ một tay. Sách xếp đây vào thế thuận nhất.',
    tip: 'Đón nhận sự giúp đỡ một cách cởi mở, và nhớ ghi nhận người đã tiếp sức.',
  },
  'ti-hoa': {
    name: 'Thể Dụng tỉ hoà',
    tone: 'good',
    short: 'Cùng nhịp',
    text: 'Bạn và việc đang cùng một hành — dễ đồng thuận, ít va chạm. Mọi thứ trôi khá êm nếu giữ đúng nhịp đang có.',
    tip: 'Giữ sự nhất quán; đừng tự tạo thêm biến số khi việc đang thuận.',
  },
  'the-khac-dung': {
    name: 'Thể khắc Dụng',
    tone: 'neutral',
    short: 'Nắm được, cần chủ động',
    text: 'Bạn ở thế chủ động, có thể chi phối được việc — nhưng phải bỏ công. Kết quả thường đến muộn hơn mong đợi một chút, đổi lại là bạn nắm quyền quyết định.',
    tip: 'Chia việc thành bước nhỏ và kiên trì; đừng nóng vội ép kết quả.',
  },
  'the-sinh-dung': {
    name: 'Thể sinh Dụng',
    tone: 'care',
    short: 'Cho đi nhiều hơn nhận',
    text: 'Năng lượng từ bạn chảy ra ngoài: việc này có thể tốn thời gian, tiền bạc hoặc sức lực hơn bạn nghĩ. Không xấu nếu bạn chủ ý cho đi — chỉ cần biết giới hạn của mình.',
    tip: 'Đặt trước mức bạn sẵn sàng bỏ ra (giờ, tiền, công sức) và dừng đúng mức đó.',
  },
  'dung-khac-the': {
    name: 'Dụng khắc Thể',
    tone: 'care',
    short: 'Có sức ép, nên thận trọng',
    text: 'Hoàn cảnh đang tạo áp lực lên bạn: có trở ngại, người hoặc điều kiện không thuận. Sách khuyên lúc này nên cẩn trọng, chuẩn bị kỹ hơn là đối đầu trực diện.',
    tip: 'Hoãn quyết định lớn nếu có thể, tìm thêm thông tin hoặc một người đồng hành đáng tin.',
  },
}

export const TONE_LABEL = { good: 'Thuận', neutral: 'Trung bình', care: 'Cần lưu ý' } as const

export const MAIHOA_TERMS = [
  { term: 'Thể', plain: 'Quẻ đơn KHÔNG chứa hào động — tượng trưng cho bạn, người hỏi.' },
  { term: 'Dụng', plain: 'Quẻ đơn CHỨA hào động — tượng trưng cho việc, người hay hoàn cảnh bạn đang hỏi.' },
  { term: 'Quẻ hỗ', plain: 'Lấy hào 2-3-4 và 3-4-5 của quẻ chủ ghép lại — gợi diễn biến ở giữa.' },
  { term: 'Quẻ biến', plain: 'Quẻ chủ sau khi đổi hào động — gợi hướng kết cục.' },
  { term: 'Số Tiên Thiên', plain: 'Càn 1, Đoài 2, Ly 3, Chấn 4, Tốn 5, Khảm 6, Cấn 7, Khôn 8.' },
]
