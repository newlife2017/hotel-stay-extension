# 酒店订房小程序怎么计算续住房费？新增房费和原押金分开记

原押金留在原订单上，新增应付从原离店日开始逐晚算。比如 508 原来已押 200 元，这次续两晚，第一晚 328 元，第二晚 388 元。订单详情里能查到押金，本次应付只显示 716 元。

## 转换接口里的日期与金额

假设上游给的是已经核准的整数分，日期按酒店当地日历返回。把下面的代码存为根目录 bill.mjs，运行 node bill.mjs。

```js
import { extendQuote } from './components/shoubian-extend/logic.js'
const order = {id:'R9', end:'2027-06-30', checkedIn:true, paid:true,
  no:'508', type:'daily', rooms:1, deposit:20000}
const rows = [
  {date:'2027-06-30', free:3, same:true, cents:32800},
  {date:'2027-07-01', free:2, same:true, cents:38800}
]
const stock = Object.fromEntries(rows.map(r => [
  r.date, {left:r.free, original:r.same, price:r.cents}
]))
const q = extendQuote(order, stock, 2)
if (!q.ok) throw new Error(q.why)
const yuan = n => (n/100).toFixed(2)
console.log({ oldDeposit:yuan(order.deposit),
  extra:yuan(q.total), newEnd:q.end })
```

## 对账时多看一个日期

新增房费的第一天用原订单的离店日。这笔订单从 6 月 30 日开始补收，7 月 2 日离店。若门店要求补押金，另列一项补收金额，别直接把原押金塞进新增房费。真实账单需要用服务端应收金额替换这里的试算值。

未分房的订单接入前，先对照[门店续住设置](https://www.shoubianjiudian.com/doc/dan/online-renewal.html)确认能否按房型余量试算。
