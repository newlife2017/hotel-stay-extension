# 酒店小程序在线续住测试，付款后原房被占能改离店日吗？

不能只凭付款结果修改离店日。原房在付款时被占，示例会把续住单转为待处理，保留已付金额和原离店日。测试时固定订单号和报价，只改原房状态，检查确认前有没有再核一次房态。

## 重放一次正常确认和一次冲突

在根目录保存为 extend.mjs，用 node extend.mjs 运行。这里的 finish 是前端模拟的确认规则，真实付款状态要交给服务端判断。

```js
import assert from 'node:assert/strict'
import { extendQuote, finish } from './components/shoubian-extend/logic.js'
const order = {id:'E1', no:'508', paid:true, checkedIn:true,
  rooms:1, type:'daily', end:'2027-03-21', deposit:20000}
const stock = {
  '2027-03-21':{left:3, original:true, price:32800},
  '2027-03-22':{left:2, original:true, price:38800}
}
const pending = {...extendQuote(order, stock, 2), orderId:order.id}
assert.equal(pending.total, 71600)
assert.equal(finish(order, stock, pending).end, '2027-03-23')
stock['2027-03-22'].original = false
const changed = finish(order, stock, pending)
assert.equal(changed.state, 'review')
assert.equal(changed.end, order.end)
console.log(changed)
```

## 原房仍空闲，但报价变了一分钱怎么办？

把原房改回可用，改掉第二晚价格。即便只差一分钱，示例也会转待处理。接入时把报价时的原离店日、金额和续住单号一起保留。若价格已被服务端锁定，按锁价规则核验，别擅自向住客多收差额。

可适用的订单类型见[手边酒店在线续住说明](https://www.shoubianjiudian.com/doc/dan/online-renewal.html)，测试时先固定订单类型再改变房态。
