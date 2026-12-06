// Bộ kiểm tra JSON Schema tối giản (tập con dùng cho công cụ KimKim AI). Dùng chung cho trình duyệt và máy chủ.
// Hỗ trợ: object(properties, required, additionalProperties:false), string(enum, pattern, minLength, maxLength), integer/number(minimum, maximum), boolean.

/** @returns {string[]} danh sách lỗi; rỗng nghĩa là hợp lệ */
export function validate(schema, value, path = '$') {
  const errs = []
  const t = schema.type
  if (t === 'object') {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return [`${path}: phải là object`]
    const props = schema.properties || {}
    for (const k of schema.required || []) if (!(k in value)) errs.push(`${path}.${k}: bắt buộc`)
    for (const k of Object.keys(value)) {
      if (!(k in props)) {
        if (schema.additionalProperties === false) errs.push(`${path}.${k}: không được phép`)
        continue
      }
      errs.push(...validate(props[k], value[k], `${path}.${k}`))
    }
    return errs
  }
  if (t === 'string') {
    if (typeof value !== 'string') return [`${path}: phải là chuỗi`]
    if (schema.minLength != null && value.length < schema.minLength) errs.push(`${path}: quá ngắn`)
    if (schema.maxLength != null && value.length > schema.maxLength) errs.push(`${path}: quá dài`)
    if (schema.enum && !schema.enum.includes(value)) errs.push(`${path}: giá trị không hợp lệ`)
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errs.push(`${path}: sai định dạng`)
    return errs
  }
  if (t === 'integer' || t === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value) || (t === 'integer' && !Number.isInteger(value))) return [`${path}: phải là số`]
    if (schema.minimum != null && value < schema.minimum) errs.push(`${path}: nhỏ hơn ${schema.minimum}`)
    if (schema.maximum != null && value > schema.maximum) errs.push(`${path}: lớn hơn ${schema.maximum}`)
    return errs
  }
  if (t === 'boolean') return typeof value === 'boolean' ? [] : [`${path}: phải là boolean`]
  return [`${path}: kiểu không hỗ trợ`]
}
