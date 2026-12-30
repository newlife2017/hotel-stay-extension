// 只用本机日期决定今天。业务日期用 YYYY-MM-DD，按自然日相加，不累计本地小时数。
const two = (n) => String(n).padStart(2, '0')
export function today(now = new Date()) {
  return [now.getFullYear(), two(now.getMonth() + 1), two(now.getDate())].join('-')
}
export function valid(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false
  const d = new Date(day + 'T00:00:00Z')
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === day
}
export function shift(day, by = 1) {
  if (!valid(day) || !Number.isInteger(by)) throw new Error('请传有效的日期和整数天数')
  return new Date(Date.parse(day + 'T00:00:00Z') + by * 86400000).toISOString().slice(0, 10)
}
export function dates(start, count) {
  if (!valid(start) || !Number.isInteger(count) || count < 1 || count > 366) return []
  return Array.from({ length: count }, (_, i) => shift(start, i))
}
export function md(d) {
  return valid(d) ? Number(d.slice(5, 7)) + '月' + Number(d.slice(8)) + '日' : '待选择'
}
export function week(d) {
  return '周' + '日一二三四五六'[new Date(d + 'T00:00:00Z').getUTCDay()]
}
export const money = (cents) =>
  Number.isSafeInteger(cents) ? (cents / 100).toFixed(2).replace(/\.00$/, '') : '—'
export const nonnegative = (n) => Number.isSafeInteger(n) && n >= 0
