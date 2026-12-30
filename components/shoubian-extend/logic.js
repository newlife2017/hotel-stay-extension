import { dates, shift, md, nonnegative } from './days.js'

export function eligible(order) {
  if (!order.checkedIn) return '需先办理入住'
  if (!order.paid) return '尚有房费未结清'
  if (order.type !== 'daily' || order.rooms !== 1) return '仅支持单间普通日房，请联系前台'
  if (order.refunding) return '退款处理中，请先联系前台'
  if (order.expired) return '已过退房时刻，请联系前台'
  if (!order.no && !order.allowUnassigned) return '未排房续住未开放，请联系前台'
  return ''
}
export function extendQuote(order, stock, nights) {
  const why = eligible(order)
  if (why) return { ok: false, why }
  const days = dates(order.end, nights)
  if (!days.length || nights > 7) return { ok: false, why: '可选 1 至 7 晚' }
  const lines = days.map((day) => {
    const s = stock[day]
    let issue = ''
    if (!s || !nonnegative(s.left) || !nonnegative(s.price)) issue = '房价或房量待查'
    else if (s.left < 1) issue = '同房型已满'
    else if (order.no && s.original !== true)
      issue = s.original === false ? order.no + ' 房已被占用' : '原房状态待查'
    return { day, price: s?.price, issue, left: s?.left }
  })
  const fail = lines.find((row) => row.issue)
  return {
    ok: !fail,
    lines,
    nights,
    why: fail ? md(fail.day) + ' · ' + fail.issue : '',
    start: order.end,
    end: shift(order.end, nights),
    total: fail ? null : lines.reduce((sum, r) => sum + r.price, 0),
  }
}
// 收到付款结果后再复核，异常时不能顺延离店日。
export function finish(order, stock, pending) {
  const quote = extendQuote(order, stock, pending.nights)
  if (
    !quote.ok ||
    quote.total !== pending.total ||
    quote.start !== pending.start ||
    quote.end !== pending.end ||
    pending.orderId !== order.id
  ) {
    return { state: 'review', end: order.end, reason: quote.why || '日期或金额已变化' }
  }
  return { state: 'confirmed', end: quote.end, total: quote.total }
}
