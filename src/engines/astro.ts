/**
 * Thiên văn cơ bản dùng chung cho Âm lịch và Bát Tự.
 * Công thức: Jean Meeus, "Astronomical Algorithms" (2nd ed.) — chương 7 (ngày Julius),
 * chương 25 (vị trí Mặt Trời, độ chính xác thấp ~0,01°), chương 49 (trăng mới).
 * Cách áp dụng cho Âm lịch Việt Nam theo mô tả thuật toán công khai của Hồ Ngọc Đức
 * (https://www.informatik.uni-leipzig.de/~duc/amlich/calrules.html). Mã ở đây được viết lại độc lập.
 */

const PI = Math.PI
const rad = PI / 180

/** Số ngày Julius (JDN) của một ngày dương lịch — lịch Gregory từ 15/10/1582, Julius trước đó. */
export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12)
  const y = yy + 4800 - a
  const m = mm + 12 * a - 3
  let jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045
  if (jd < 2299161) jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083
  return jd
}

export function jdToDate(jd: number): { day: number; month: number; year: number } {
  let a: number, b: number, c: number
  if (jd > 2299160) {
    a = jd + 32044
    b = Math.floor((4 * a + 3) / 146097)
    c = a - Math.floor((b * 146097) / 4)
  } else {
    b = 0
    c = jd + 32082
  }
  const d = Math.floor((4 * c + 3) / 1461)
  const e = c - Math.floor((1461 * d) / 4)
  const m = Math.floor((5 * e + 2) / 153)
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: b * 100 + d - 4800 + Math.floor(m / 10),
  }
}

/** Thời điểm trăng mới thứ k (tính từ 1/1/1900), trả về ngày Julius (UT, có phần thập phân). */
export function newMoon(k: number): number {
  const T = k / 1236.85
  const T2 = T * T
  const T3 = T2 * T
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * rad)
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * rad) + 0.0021 * Math.sin(2 * rad * M)
  C1 = C1 - 0.4068 * Math.sin(Mpr * rad) + 0.0161 * Math.sin(rad * 2 * Mpr)
  C1 = C1 - 0.0004 * Math.sin(rad * 3 * Mpr)
  C1 = C1 + 0.0104 * Math.sin(rad * 2 * F) - 0.0051 * Math.sin(rad * (M + Mpr))
  C1 = C1 - 0.0074 * Math.sin(rad * (M - Mpr)) + 0.0004 * Math.sin(rad * (2 * F + M))
  C1 = C1 - 0.0004 * Math.sin(rad * (2 * F - M)) - 0.0006 * Math.sin(rad * (2 * F + Mpr))
  C1 = C1 + 0.001 * Math.sin(rad * (2 * F - Mpr)) + 0.0005 * Math.sin(rad * (2 * Mpr + M))
  let deltat: number
  if (T < -11) deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
  else deltat = -0.000278 + 0.000265 * T + 0.000262 * T2
  return Jd1 + C1 - deltat
}

/** Kinh độ biểu kiến của Mặt Trời (độ, 0–360) tại thời điểm jd (UT). Meeus ch.25, sai số ~0,01°. */
export function sunLongitudeDeg(jd: number): number {
  const T = (jd - 2451545.0) / 36525
  const T2 = T * T
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T2
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T2
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(rad * M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * rad * M) +
    0.000289 * Math.sin(3 * rad * M)
  const trueLong = L0 + C
  const omega = 125.04 - 1934.136 * T
  const apparent = trueLong - 0.00569 - 0.00478 * Math.sin(omega * rad)
  return ((apparent % 360) + 360) % 360
}

/** Tìm thời điểm (jd UT) Mặt Trời đạt kinh độ targetDeg, gần sau/ trước mốc jdStart. */
export function findSunLongitudeMoment(targetDeg: number, jdApprox: number): number {
  // Newton–bisection: Mặt Trời đi ~0,9856°/ngày
  let jd = jdApprox
  for (let i = 0; i < 50; i++) {
    let diff = targetDeg - sunLongitudeDeg(jd)
    diff = ((diff + 540) % 360) - 180
    jd += diff / 0.98564736
    if (Math.abs(diff) < 1e-7) break
  }
  return jd
}

/** Chuyển ngày + giờ địa phương (offset phút so với UTC) thành JD UT. */
export function localToJdUT(y: number, m: number, d: number, hour: number, minute: number, offsetMinutes: number): number {
  return jdFromDate(d, m, y) - 0.5 + (hour * 60 + minute - offsetMinutes) / 1440
}

/** JD (UT) → ngày-giờ địa phương */
export function jdUTToLocal(jd: number, offsetMinutes: number) {
  const local = jd + 0.5 + offsetMinutes / 1440
  const jdn = Math.floor(local)
  const frac = local - jdn
  const totalMin = Math.round(frac * 1440)
  const { day, month, year } = jdToDate(jdn + Math.floor(totalMin / 1440))
  const mins = totalMin % 1440
  return { year, month, day, hour: Math.floor(mins / 60), minute: mins % 60 }
}

/** Phương trình thời gian (phút): giờ mặt trời thực − giờ mặt trời trung bình. Công thức xấp xỉ NOAA. */
export function equationOfTimeMinutes(jd: number): number {
  const n = jd - 2451545.0
  const g = (357.528 + 0.9856003 * n) * rad
  const q = 280.459 + 0.98564736 * n
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad
  const e = (23.439 - 0.00000036 * n) * rad
  const RA = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / rad
  let eot = (q - RA) % 360
  if (eot > 180) eot -= 360
  if (eot < -180) eot += 360
  return eot * 4
}
