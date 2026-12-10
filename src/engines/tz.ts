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
}

/** Kinh/vĩ độ lấy theo trung tâm thành phố (làm tròn 0,01°) — chỉ dùng khi bật hiệu chỉnh giờ mặt trời thực. */
export const PLACES: Place[] = [
  { id: 'hn', name: 'Hà Nội', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.85, latitude: 21.03 },
  { id: 'hcm', name: 'TP. Hồ Chí Minh', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.7, latitude: 10.78 },
  { id: 'hp', name: 'Hải Phòng', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.68, latitude: 20.86 },
  { id: 'dn', name: 'Đà Nẵng', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.22, latitude: 16.05 },
  { id: 'hue', name: 'Huế', timeZone: 'Asia/Ho_Chi_Minh', longitude: 107.59, latitude: 16.46 },
  { id: 'ct', name: 'Cần Thơ', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.78, latitude: 10.03 },
  { id: 'nt', name: 'Nha Trang', timeZone: 'Asia/Ho_Chi_Minh', longitude: 109.19, latitude: 12.24 },
  { id: 'dl', name: 'Đà Lạt', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.44, latitude: 11.94 },
  { id: 'vinh', name: 'Vinh', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.68, latitude: 18.68 },
  { id: 'qn', name: 'Quy Nhơn', timeZone: 'Asia/Ho_Chi_Minh', longitude: 109.22, latitude: 13.78 },
  { id: 'bmt', name: 'Buôn Ma Thuột', timeZone: 'Asia/Ho_Chi_Minh', longitude: 108.05, latitude: 12.67 },
  { id: 'nd', name: 'Nam Định', timeZone: 'Asia/Ho_Chi_Minh', longitude: 106.17, latitude: 20.42 },
  { id: 'tn', name: 'Thái Nguyên', timeZone: 'Asia/Ho_Chi_Minh', longitude: 105.84, latitude: 21.59 },
  { id: 'vt', name: 'Vũng Tàu', timeZone: 'Asia/Ho_Chi_Minh', longitude: 107.08, latitude: 10.35 },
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
