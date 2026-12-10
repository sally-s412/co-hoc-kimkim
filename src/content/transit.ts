/**
 * Vận hạn chiêm tinh theo ngày — nội dung DO KIMKIM BIÊN SOẠN (2026).
 * Mô tả xu hướng để tự soi chiếu; không dự đoán sự kiện, không nói về bệnh tật/tai nạn/tiền bạc lớn.
 */
import type { BodyKey } from '../engines/western'
import type { NatalPoint, Tone, TransitDay, TransitHit } from '../engines/transit'
import { BODIES } from '../engines/western'

const VI: Record<string, string> = { asc: 'Cung Mọc', mc: 'Thiên Đỉnh', ...Object.fromEntries(BODIES.map((b) => [b.key, b.vi])) }
export const pointName = (k: NatalPoint) => VI[k]

/** Hành tinh đang đi mang tới điều gì */
export const TRANSIT_BRINGS: Record<BodyKey, string> = {
  moon: 'tâm trạng và nhịp sinh hoạt trong ngày',
  sun: 'sự chú ý và sức sống',
  mercury: 'suy nghĩ, tin nhắn, giấy tờ, trao đổi',
  venus: 'sự dễ chịu, cái đẹp, nhu cầu gần gũi',
  mars: 'động lực, sự gấp gáp, tinh thần muốn làm ngay',
  jupiter: 'cơ hội mở rộng và niềm tin',
  saturn: 'trách nhiệm, giới hạn và đòi hỏi nghiêm túc',
  uranus: 'thay đổi bất ngờ và nhu cầu được tự do',
  neptune: 'trực giác, sự mơ hồ, lý tưởng',
  pluto: 'áp lực chuyển hoá từ bên trong',
}

/** Điểm gốc bị chạm tới — chủ đề trong bạn */
export const NATAL_TOPIC: Record<NatalPoint, string> = {
  sun: 'mục tiêu và cái tôi của bạn',
  moon: 'cảm xúc và nhu cầu được an toàn',
  mercury: 'cách bạn nghĩ và nói',
  venus: 'chuyện tình cảm và điều bạn trân trọng',
  mars: 'sức làm và cách bạn tranh đấu',
  jupiter: 'niềm tin và tầm nhìn của bạn',
  saturn: 'kỷ luật và những cam kết dài hạn',
  uranus: 'nhu cầu khác biệt',
  neptune: 'giấc mơ và trực giác',
  pluto: 'những vùng sâu bạn ít chạm tới',
  asc: 'cách bạn xuất hiện trước người khác',
  mc: 'công việc và hình ảnh xã hội',
}

const VERB: Record<string, string> = {
  conjunction: 'đi qua',
  opposition: 'đối diện',
  square: 'tạo góc vuông với',
  trine: 'tạo tam hợp với',
  sextile: 'tạo lục hợp với',
}

/** Gợi ý theo hành tinh đi × sắc thái */
const ADVICE: Record<BodyKey, { do: string; care: string; avoid: string }> = {
  moon: { do: 'Lắng nghe cảm giác của mình trước khi trả lời người khác', care: 'Cho mình vài phút yên tĩnh khi thấy dễ xúc động', avoid: 'Quyết định chỉ vì cảm xúc nhất thời' },
  sun: { do: 'Đặt một việc quan trọng lên đầu danh sách và làm cho xong', care: 'Nhường sân khấu một chút, nghe góc nhìn khác', avoid: 'Cố chứng minh mình đúng bằng mọi giá' },
  mercury: { do: 'Viết, gọi điện, gửi tin nhắn còn dang dở', care: 'Đọc lại kỹ trước khi gửi hay ký', avoid: 'Hứa vội hoặc trả lời khi chưa đọc hết' },
  venus: { do: 'Dành thời gian cho người thân hoặc một niềm vui nhỏ', care: 'Nói rõ mong muốn thay vì chờ người khác đoán', avoid: 'Mua sắm bù đắp cảm xúc' },
  mars: { do: 'Dồn sức vào một việc cần làm mạnh tay', care: 'Vận động để xả năng lượng trước khi nói chuyện khó', avoid: 'Tranh cãi gay gắt hoặc làm việc khi đang nóng' },
  jupiter: { do: 'Mở lời đề xuất, học điều mới, nghĩ lớn hơn một chút', care: 'Kiểm tra lại con số trước khi hứa', avoid: 'Ôm quá nhiều việc vì thấy mọi thứ dễ dàng' },
  saturn: { do: 'Sắp xếp, lập kế hoạch, làm phần việc nền tảng', care: 'Chia việc nhỏ và kiên nhẫn với tiến độ chậm', avoid: 'Tự trách mình quá nặng khi gặp giới hạn' },
  uranus: { do: 'Thử một cách làm mới, chừa chỗ cho điều bất ngờ', care: 'Giữ kế hoạch linh hoạt, có phương án dự phòng', avoid: 'Phá bỏ mọi thứ chỉ vì thấy bức bối' },
  neptune: { do: 'Dành thời gian cho sáng tạo, âm nhạc, thiền định', care: 'Hỏi lại cho rõ khi thông tin còn mơ hồ', avoid: 'Ký kết hay tin ngay điều nghe quá tốt' },
  pluto: { do: 'Buông một thói quen cũ không còn hợp', care: 'Nhận ra mình đang muốn kiểm soát điều gì', avoid: 'Đấu quyền lực với người thân' },
}

export const MOON_SIGN_DAY: Record<string, string> = {
  aries: 'hợp khởi động nhanh, làm việc gọn',
  taurus: 'hợp chậm rãi, chăm chút cơ thể và đồ ăn',
  gemini: 'hợp trò chuyện, đọc, xử lý việc vặt',
  cancer: 'hợp ở gần gia đình, chăm sóc góc nhà',
  leo: 'hợp thể hiện bản thân, làm điều khiến mình vui',
  virgo: 'hợp dọn dẹp, sắp xếp, sửa chi tiết',
  libra: 'hợp gặp gỡ, thương lượng, làm đẹp',
  scorpio: 'hợp tập trung sâu, nói chuyện thật lòng',
  sagittarius: 'hợp học hỏi, đi đâu đó, nhìn bức tranh lớn',
  capricorn: 'hợp làm việc có kế hoạch, giải quyết trách nhiệm',
  aquarius: 'hợp làm việc nhóm, thử ý tưởng mới',
  pisces: 'hợp nghỉ ngơi, sáng tạo, lắng nghe trực giác',
}

export const PHASE_NOTE: Record<string, string> = {
  'Trăng non': 'hợp đặt ý định mới',
  'Trăng lưỡi liềm đầu tháng': 'hợp bắt tay vào việc vừa định',
  'Thượng huyền': 'hợp vượt qua trở ngại đầu tiên',
  'Trăng gần tròn': 'hợp tinh chỉnh, hoàn thiện',
  'Trăng tròn': 'mọi thứ rõ ràng hơn — hợp nhìn lại kết quả',
  'Trăng khuyết dần': 'hợp chia sẻ, cảm ơn',
  'Hạ huyền': 'hợp buông bớt điều không cần',
  'Trăng lưỡi liềm cuối tháng': 'hợp nghỉ ngơi, chuẩn bị chu kỳ mới',
}

export function hitSentence(h: TransitHit): string {
  const t = BODIES.find((b) => b.key === h.transit)!.vi
  return `${t} ${VERB[h.aspect.key]} ${pointName(h.natal)} gốc: ${TRANSIT_BRINGS[h.transit]} chạm vào ${NATAL_TOPIC[h.natal]}.`
}
export const hitAdvice = (h: TransitHit) => (h.tone === 'care' ? ADVICE[h.transit].care : ADVICE[h.transit].do)

export interface TransitReading {
  title: string
  message: string
  tone: Tone
  today: TransitHit[]
  background: TransitHit[]
  doList: string[]
  avoidList: string[]
  moonLine: string
}

const TITLE: Record<Tone | 'quiet', string> = {
  good: 'Ngày thuận dòng',
  neutral: 'Ngày năng lượng dồn lại',
  care: 'Ngày nên chậm một nhịp',
  quiet: 'Ngày trời yên',
}

export function readTransitDay(day: TransitDay): TransitReading {
  const today = day.hits.filter((h) => !h.slow).slice(0, 4)
  const background = day.hits.filter((h) => h.slow).slice(0, 3)
  const lead = today[0] ?? background[0]
  const tone: Tone = lead ? lead.tone : 'good'
  const moonLine = `Mặt Trăng ở ${day.moon.sign.vi}${day.moon.natalHouse ? ` (nhà ${day.moon.natalHouse} của bạn)` : ''} — ${MOON_SIGN_DAY[day.moon.sign.key]}. ${day.moon.phase.name}: ${PHASE_NOTE[day.moon.phase.name]}.${day.moon.ingress ? ` Trăng sang ${day.moon.ingress.to.vi} lúc ${day.moon.ingress.at}.` : ''}`
  const message = lead
    ? `${hitSentence(lead)} ${hitAdvice(lead)}.`
    : `Hôm nay các hành tinh không tạo góc chiếu sát nào với bản đồ gốc của bạn. Nhịp ngày chủ yếu theo Mặt Trăng ở ${day.moon.sign.vi}.`
  const seen = new Set<string>()
  const pushU = (arr: string[], s: string) => { if (!seen.has(s)) { seen.add(s); arr.push(s) } }
  const doList: string[] = []
  const avoidList: string[] = []
  for (const h of [...today, ...background]) {
    if (h.tone === 'care') { pushU(doList, ADVICE[h.transit].care); pushU(avoidList, ADVICE[h.transit].avoid) }
    else pushU(doList, ADVICE[h.transit].do)
  }
  if (doList.length < 2) pushU(doList, `Tận dụng Trăng ở ${day.moon.sign.vi}: ${MOON_SIGN_DAY[day.moon.sign.key]}`)
  if (avoidList.length === 0) pushU(avoidList, ADVICE.moon.avoid)
  if (day.retrograde.includes('mercury')) pushU(avoidList, 'Sao Thuỷ nghịch hành: tránh ký vội, kiểm tra lịch hẹn và tin nhắn hai lần')
  return { title: lead ? TITLE[tone] : TITLE.quiet, message, tone, today, background, doList: doList.slice(0, 3), avoidList: avoidList.slice(0, 3), moonLine }
}
