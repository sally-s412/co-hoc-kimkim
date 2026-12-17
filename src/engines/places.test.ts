import { describe, expect, it } from 'vitest'
import { PLACES } from './tz'

const VN = PLACES.filter((p) => p.country === 'VN')

describe('Nơi sinh Việt Nam', () => {
  it('đủ 63 tỉnh, thành, id và tên không trùng', () => {
    expect(VN).toHaveLength(63)
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length)
    expect(new Set(VN.map((p) => p.name)).size).toBe(63)
  })
  it('giữ id cũ để hồ sơ đã lưu vẫn đúng', () => {
    for (const id of ['hn', 'hcm', 'hp', 'dn', 'hue', 'ct', 'nt', 'dl', 'vinh', 'qn', 'bmt', 'nd', 'tn', 'vt']) expect(VN.some((p) => p.id === id)).toBe(true)
  })
  it('toạ độ nằm trong lãnh thổ đất liền Việt Nam, múi giờ VN', () => {
    for (const p of VN) {
      expect(p.latitude).toBeGreaterThan(8.5); expect(p.latitude).toBeLessThan(23.4)
      expect(p.longitude).toBeGreaterThan(102.1); expect(p.longitude).toBeLessThan(109.5)
      expect(p.timeZone).toBe('Asia/Ho_Chi_Minh')
    }
  })
  it('sau sáp nhập 2025 còn 34 đơn vị', () => {
    const now = new Set(VN.map((p) => (p.now ?? p.name.replace(/ \(.*\)$/, '')).replace('Thừa Thiên Huế', 'TP. Huế')))
    expect(now.size).toBe(34)
  })
})
