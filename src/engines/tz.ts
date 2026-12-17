/** Múi giờ: dùng cơ sở dữ liệu IANA có sẵn trong trình duyệt (Intl), gồm cả thay đổi lịch sử (ví dụ miền Nam dùng UTC+8 giai đoạn 1959–1975). */

function offsetAtUTC(utcMs: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const p = Object.fromEntries(dtf.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]))
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second)
  return Math.round((asUTC - utcMs) / 60000)
}

/** Độ lệch (phút) so với UTC của một thời điểm giờ địa phương tại múi giờ IANA. */
export function zoneOffsetMinutes(timeZone: string, y: number, m: number, d: number, h: number, min: number): number {
  const localAsUTC = Date.UTC(y, m - 1, d, h, min)
  let off = offsetAtUTC(localAsUTC, timeZone)
  off = offsetAtUTC(localAsUTC - off * 60000, timeZone)
  return off
}

export const formatOffset = (min: number) => {
  const sign = min >= 0 ? '+' : '−'
  const a = Math.abs(min)
  return `UTC${sign}${Math.floor(a / 60)}${a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''}`
}

export interface Place {
  id: string
  name: string
  timeZone: string
  longitude: number
  /** vĩ độ trung tâm thành phố (0,01°) — dùng cho cung nhà chiêm tinh */
  latitude: number
  country?: 'VN'
  /** Đơn vị hành chính sau sáp nhập 1/7/2025 (nếu đổi) */
  now?: string
}

/**
 * 63 tỉnh, thành Việt Nam theo địa giới trước 1/7/2025 (nơi sinh ghi trên giấy tờ của hầu hết mọi người),
 * xếp theo ABC; `now` = tỉnh/thành sau sáp nhập 2025. Kinh/vĩ độ là trung tâm tỉnh lỵ (làm tròn 0,01°),
 * chỉ dùng cho giờ mặt trời thực và cung nhà chiêm tinh. Giữ nguyên id cũ để hồ sơ đã lưu không đổi.
 * Sau đó là một số thành phố nước ngoài.
 */
export const PLACES: Place[] = [
  { id: 'ag', name: 'An Giang', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.44, latitude: 10.39 },
  { id: 'vt', name: 'Bà Rịa – Vũng Tàu', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 107.08, latitude: 10.35, now: 'TP. Hồ Chí Minh' },
  { id: 'bl', name: 'Bạc Liêu', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.72, latitude: 9.29, now: 'Cà Mau' },
  { id: 'bg', name: 'Bắc Giang', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.19, latitude: 21.27, now: 'Bắc Ninh' },
  { id: 'bk', name: 'Bắc Kạn', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.83, latitude: 22.15, now: 'Thái Nguyên' },
  { id: 'bn', name: 'Bắc Ninh', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.07, latitude: 21.18 },
  { id: 'bt', name: 'Bến Tre', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.38, latitude: 10.24, now: 'Vĩnh Long' },
  { id: 'bd', name: 'Bình Dương', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.65, latitude: 10.98, now: 'TP. Hồ Chí Minh' },
  { id: 'qn', name: 'Bình Định (Quy Nhơn)', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 109.22, latitude: 13.78, now: 'Gia Lai' },
  { id: 'bp', name: 'Bình Phước', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.89, latitude: 11.53, now: 'Đồng Nai' },
  { id: 'bth', name: 'Bình Thuận', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.1, latitude: 10.93, now: 'Lâm Đồng' },
  { id: 'cm', name: 'Cà Mau', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.15, latitude: 9.18 },
  { id: 'cb', name: 'Cao Bằng', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.26, latitude: 22.67 },
  { id: 'ct', name: 'Cần Thơ', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.78, latitude: 10.03 },
  { id: 'dn', name: 'Đà Nẵng', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.22, latitude: 16.05 },
  { id: 'bmt', name: 'Đắk Lắk (Buôn Ma Thuột)', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.05, latitude: 12.67 },
  { id: 'dkn', name: 'Đắk Nông', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 107.69, latitude: 12.0, now: 'Lâm Đồng' },
  { id: 'db', name: 'Điện Biên', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 103.02, latitude: 21.39 },
  { id: 'dna', name: 'Đồng Nai', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.82, latitude: 10.95 },
  { id: 'dt', name: 'Đồng Tháp', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.63, latitude: 10.46 },
  { id: 'gl', name: 'Gia Lai', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.0, latitude: 13.98 },
  { id: 'hg', name: 'Hà Giang', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 104.98, latitude: 22.82, now: 'Tuyên Quang' },
  { id: 'hnam', name: 'Hà Nam', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.91, latitude: 20.54, now: 'Ninh Bình' },
  { id: 'hn', name: 'Hà Nội', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.85, latitude: 21.03 },
  { id: 'ht', name: 'Hà Tĩnh', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.91, latitude: 18.34 },
  { id: 'hd', name: 'Hải Dương', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.33, latitude: 20.94, now: 'Hải Phòng' },
  { id: 'hp', name: 'Hải Phòng', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.68, latitude: 20.86 },
  { id: 'hgi', name: 'Hậu Giang', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.47, latitude: 9.78, now: 'Cần Thơ' },
  { id: 'hb', name: 'Hòa Bình', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.34, latitude: 20.82, now: 'Phú Thọ' },
  { id: 'hy', name: 'Hưng Yên', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.05, latitude: 20.65 },
  { id: 'nt', name: 'Khánh Hòa (Nha Trang)', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 109.19, latitude: 12.24 },
  { id: 'kg', name: 'Kiên Giang', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.08, latitude: 10.01, now: 'An Giang' },
  { id: 'kt', name: 'Kon Tum', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.0, latitude: 14.35, now: 'Quảng Ngãi' },
  { id: 'lc', name: 'Lai Châu', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 103.46, latitude: 22.4 },
  { id: 'ls', name: 'Lạng Sơn', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.76, latitude: 21.85 },
  { id: 'lca', name: 'Lào Cai', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 103.97, latitude: 22.48 },
  { id: 'dl', name: 'Lâm Đồng (Đà Lạt)', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.44, latitude: 11.94 },
  { id: 'la-vn', name: 'Long An', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.41, latitude: 10.54, now: 'Tây Ninh' },
  { id: 'nd', name: 'Nam Định', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.17, latitude: 20.42, now: 'Ninh Bình' },
  { id: 'vinh', name: 'Nghệ An (Vinh)', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.68, latitude: 18.68 },
  { id: 'nb', name: 'Ninh Bình', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.97, latitude: 20.25 },
  { id: 'nth', name: 'Ninh Thuận', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.99, latitude: 11.57, now: 'Khánh Hòa' },
  { id: 'pt', name: 'Phú Thọ', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.4, latitude: 21.32 },
  { id: 'py', name: 'Phú Yên', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 109.3, latitude: 13.09, now: 'Đắk Lắk' },
  { id: 'qb', name: 'Quảng Bình', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.62, latitude: 17.47, now: 'Quảng Trị' },
  { id: 'qna', name: 'Quảng Nam', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.47, latitude: 15.57, now: 'Đà Nẵng' },
  { id: 'qng', name: 'Quảng Ngãi', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.8, latitude: 15.12 },
  { id: 'qni', name: 'Quảng Ninh', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 107.08, latitude: 20.95 },
  { id: 'qt', name: 'Quảng Trị', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 107.1, latitude: 16.82 },
  { id: 'st', name: 'Sóc Trăng', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.97, latitude: 9.6, now: 'Cần Thơ' },
  { id: 'sl', name: 'Sơn La', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 103.91, latitude: 21.33 },
  { id: 'tni', name: 'Tây Ninh', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.1, latitude: 11.31 },
  { id: 'tb', name: 'Thái Bình', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.34, latitude: 20.45, now: 'Hưng Yên' },
  { id: 'tn', name: 'Thái Nguyên', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.84, latitude: 21.59 },
  { id: 'th', name: 'Thanh Hóa', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.78, latitude: 19.81 },
  { id: 'hue', name: 'Thừa Thiên Huế', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 107.59, latitude: 16.46, now: 'TP. Huế' },
  { id: 'tg', name: 'Tiền Giang', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.36, latitude: 10.36, now: 'Đồng Tháp' },
  { id: 'hcm', name: 'TP. Hồ Chí Minh', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.7, latitude: 10.78 },
  { id: 'tv', name: 'Trà Vinh', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.35, latitude: 9.93, now: 'Vĩnh Long' },
  { id: 'tq', name: 'Tuyên Quang', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.21, latitude: 21.82 },
  { id: 'vl', name: 'Vĩnh Long', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.97, latitude: 10.25 },
  { id: 'vp', name: 'Vĩnh Phúc', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.6, latitude: 21.31, now: 'Phú Thọ' },
  { id: 'yb', name: 'Yên Bái', country: 'VN', timeZone: 'Asia/Ho_Chi_Minh', longitude: 104.91, latitude: 21.72, now: 'Lào Cai' },
  { id: 'paris', name: 'Paris (Pháp)', timeZone: 'Europe/Paris', longitude: 2.35, latitude: 48.86 },
  { id: 'berlin', name: 'Berlin (Đức)', timeZone: 'Europe/Berlin', longitude: 13.4, latitude: 52.52 },
  { id: 'london', name: 'London (Anh)', timeZone: 'Europe/London', longitude: -0.13, latitude: 51.51 },
  { id: 'moscow', name: 'Moskva (Nga)', timeZone: 'Europe/Moscow', longitude: 37.62, latitude: 55.76 },
  { id: 'tokyo', name: 'Tokyo (Nhật Bản)', timeZone: 'Asia/Tokyo', longitude: 139.69, latitude: 35.68 },
  { id: 'seoul', name: 'Seoul (Hàn Quốc)', timeZone: 'Asia/Seoul', longitude: 126.98, latitude: 37.57 },
  { id: 'taipei', name: 'Đài Bắc', timeZone: 'Asia/Taipei', longitude: 121.56, latitude: 25.03 },
  { id: 'sg', name: 'Singapore', timeZone: 'Asia/Singapore', longitude: 103.82, latitude: 1.35 },
  { id: 'syd', name: 'Sydney (Úc)', timeZone: 'Australia/Sydney', longitude: 151.21, latitude: -33.87 },
  { id: 'mel', name: 'Melbourne (Úc)', timeZone: 'Australia/Melbourne', longitude: 144.96, latitude: -37.81 },
  { id: 'la', name: 'Los Angeles / San Jose (Mỹ)', timeZone: 'America/Los_Angeles', longitude: -118.24, latitude: 34.05 },
  { id: 'hou', name: 'Houston (Mỹ)', timeZone: 'America/Chicago', longitude: -95.37, latitude: 29.76 },
  { id: 'ny', name: 'New York (Mỹ)', timeZone: 'America/New_York', longitude: -74.0, latitude: 40.71 },
  { id: 'tor', name: 'Toronto (Canada)', timeZone: 'America/Toronto', longitude: -79.38, latitude: 43.65 },
]

export const placeById = (id: string) => PLACES.find((p) => p.id === id)
