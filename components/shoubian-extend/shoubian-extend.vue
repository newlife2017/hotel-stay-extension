<template>
  <view class="sb renew">
    <view class="head-area">
      <view class="between">
        <view>
          <view class="cap">EXTEND YOUR STAY</view>
          <view class="headline">在线续住</view>
        </view>
        <view class="live">
          <text class="point"></text>
          入住中
        </view>
      </view>
      <view class="row room-info">
        <image class="room-image" :src="model.pic" mode="aspectFill" alt="在住房型" />
        <view class="col">
          <view class="hd">{{ model.name }}</view>
          <view class="small-gap">
            {{ order.no ? order.no + ' 房' : '未分房' }} · {{ order.id }}
          </view>
        </view>
      </view>
    </view>
    <view class="inset raised">
      <view class="card dates">
        <view class="between">
          <view>
            <view class="note">原离店日</view>
            <view class="date">{{ md(order.end) }}</view>
            <view class="sub">{{ week(order.end) }} {{ order.checkout }}</view>
          </view>
          <view class="route">
            <view class="pill">{{ state === 'review' ? '未顺延' : '+ ' + nights + ' 晚' }}</view>
            <view class="line"></view>
          </view>
          <view class="right">
            <view class="note">
              {{
                state === 'review'
                  ? '当前离店日'
                  : state === 'confirmed'
                    ? '确认离店日'
                    : '预计离店日'
              }}
            </view>
            <view class="date accent">{{ md(proposed) }}</view>
            <view class="sub">{{ week(proposed) }} {{ order.checkout }}</view>
          </view>
        </view>
        <view v-if="state === 'pick'" class="divider">
          <view class="between">
            <view class="bold">想多住几晚？</view>
            <view class="note">最多 7 晚</view>
          </view>
          <view class="night-grid gap">
            <button
              v-for="n in options"
              :key="n"
              class="night"
              :class="{ on: n === nights }"
              @click="setN(n)"
            >
              {{ n }}
            </button>
          </view>
        </view>
      </view>
      <view class="card gap" v-if="state === 'pick'">
        <view class="between">
          <view class="hd">续住条件</view>
          <text class="note">切换模拟订单</text>
        </view>
        <view class="tabs gap">
          <button
            v-for="(t, i) in modes"
            :key="t"
            class="tab"
            :class="{ on: index === i }"
            @click="switchMode(i)"
          >
            {{ t }}
          </button>
        </view>
        <button v-if="index === 1" class="between full gap allow" @click="allow = !allow">
          <text>未排房也可按房型余量续住</text>
          <text class="pill">{{ allow ? '开启' : '关闭' }}</text>
        </button>
        <view v-if="!blocked" class="note gap">
          {{
            order.no
              ? '已分房，逐晚检查 ' + order.no + ' 房能否连住。'
              : '未分房，逐晚检查同房型可用数量。'
          }}
        </view>
        <view v-else class="warn gap">{{ blocked }}</view>
      </view>
      <view class="card gap cost" v-if="!blocked">
        <view class="between">
          <view class="hd">新增房费</view>
          <view class="badge">{{ phase }}</view>
        </view>
        <view v-for="line in bill.lines" :key="line.day" class="between charge">
          <view>
            <text class="bold">{{ md(line.day) }}</text>
            <text class="sub">　{{ week(line.day) }}</text>
          </view>
          <view class="col tc">
            <text v-if="line.issue" class="bad">{{ line.issue }}</text>
            <text class="in-stock" v-else>
              {{
                state === 'review'
                  ? '待核实'
                  : state === 'confirmed'
                    ? '已确认'
                    : order.no
                      ? '原房可续'
                      : '余 ' + line.left + ' 间'
              }}
            </text>
          </view>
          <text class="bold">
            {{ line.price === undefined ? '待查' : '¥' + money(line.price) }}
          </text>
        </view>
        <view class="sub deposit between">
          <text>原单押金 ¥{{ money(order.deposit) }}</text>
          <text>本次不重复收取</text>
        </view>
        <view v-if="!bill.ok" class="warn gap">{{ bill.why }}，请缩短天数或联系前台。</view>
        <view v-else>
          <view class="between divider">
            <text class="bold">
              {{ state === 'pick' ? '应付房费' : state === 'pending' ? '待付房费' : '已付房费' }}
            </text>
            <view class="money">
              <text class="yen">¥</text>
              {{ money(bill.total) }}
            </view>
          </view>
          <button v-if="state === 'pick'" class="primary full gap" @click="lock">
            生成续住单
          </button>
          <view v-else-if="state === 'pending'">
            <view class="tip gap">已保留这笔待付款续住单。改日期需先取消。</view>
            <button class="primary full gap" @click="pay(false)">模拟支付并确认</button>
            <view class="between gap">
              <button class="link" @click="discard">取消待付单</button>
              <button class="link" @click="pay(true)">模拟付款时房态变化</button>
            </view>
          </view>
          <view v-else-if="state === 'review'" class="warn gap">
            已付款，续住待处理。{{ result.reason }}，离店日仍为{{ md(result.end) }}，请前台核实。
          </view>
          <view v-else class="done gap">
            续住已确认。请在{{ md(result.end) }} {{ order.checkout }} 前退房。
          </view>
        </view>
      </view>
      <view class="note tc gap">这里仅模拟订单状态，不会发起扣款。</view>
    </view>
  </view>
</template>
<script setup>
import { ref, computed, watch } from 'vue'
import { eligible, extendQuote, finish } from './logic.js'
import { md, week, shift, money } from './days.js'
const props = defineProps({ model: { type: Object, required: true } })
const emit = defineEmits(['change', 'confirm'])
const nights = ref(2),
  index = ref(0),
  allow = ref(false),
  pending = ref(null),
  result = ref(null)
const modes = ['原房续住', '未排房', '退款中'],
  options = [1, 2, 3, 4, 5, 6, 7]
const order = computed(() => {
  const o = { ...props.model.order }
  if (index.value === 1) {
    o.no = ''
    o.allowUnassigned = allow.value
  }
  if (index.value === 2) o.refunding = true
  return o
})
const state = computed(() => result.value?.state || (pending.value ? 'pending' : 'pick'))
const phase = computed(
  () =>
    ({ pick: '逐晚试算', pending: '待付款', review: '等前台核实', confirmed: '已确认' })[
      state.value
    ]
)
const blocked = computed(() => eligible(order.value))
const bill = computed(
  () => pending.value || extendQuote(order.value, props.model.stock, nights.value)
)
const proposed = computed(() =>
  state.value === 'review' ? result.value.end : shift(order.value.end, nights.value)
)
watch(
  () => props.model,
  () => {
    nights.value = 2
    index.value = 0
    pending.value = null
    result.value = null
    allow.value = false
  }
)
function update() {
  emit('change', {
    state: state.value,
    nights: nights.value,
    mode: modes[index.value],
    available: bill.value.ok,
  })
}
watch(allow, update)
function setN(n) {
  if (state.value !== 'pick') return
  nights.value = n
  update()
}
function switchMode(i) {
  if (state.value !== 'pick') return
  index.value = i
  allow.value = false
  update()
}
function lock() {
  if (!bill.value.ok || state.value !== 'pick') return
  pending.value = { ...bill.value, orderId: order.value.id }
  update()
}
function discard() {
  if (state.value === 'pending') {
    pending.value = null
    update()
  }
}
function pay(conflict) {
  if (state.value !== 'pending') return
  const stock = { ...props.model.stock }
  const key = pending.value.start
  if (conflict)
    stock[key] = { ...stock[key], original: false, left: order.value.no ? stock[key].left : 0 }
  result.value = finish(order.value, stock, pending.value)
  emit('confirm', {
    ...result.value,
    orderId: order.value.id,
    amount: pending.value.total,
    nights: nights.value,
  })
}
</script>
<style scoped>
@import './base.css';
.head-area {
  background:
    radial-gradient(ellipse at right top, #2b92a1, transparent 68%),
    linear-gradient(115deg, #0d4054, #095366);
  color: white;
  padding: calc(env(safe-area-inset-top) + 20px) 19px 47px;
}
.head-area .cap {
  color: #9adee0;
}
.live {
  font-size: 12px;
  color: #e0fffe;
  border: 1px solid #a3f2ed66;
  background: #c5ffff12;
  border-radius: 30px;
  padding: 5px 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.point {
  height: 6px;
  width: 6px;
  background: #8cf1cd;
  border-radius: 50%;
}
.sb .room-info {
  gap: 12px;
  margin-top: 17px;
}
.sb .room-image {
  width: 82px;
  height: 58px;
  border: 1px solid #ffffff40;
  border-radius: 11px;
}
.raised {
  position: relative;
  margin-top: -30px;
}
.sb .dates {
  box-shadow: 0 7px 16px #0c426411;
}
.date {
  font-size: 21px;
  font-weight: 680;
  letter-spacing: -0.5px;
  margin: 1px 0;
}
.route {
  flex: 1;
  padding: 0 3px;
  max-width: 88px;
  text-align: center;
}
.route .line {
  position: relative;
  border-bottom: 1px solid #8bbbc7;
  margin: 7px 0 8px;
}
.route .line:after {
  content: '';
  position: absolute;
  right: 0;
  bottom: -1px;
  transform-origin: right bottom;
  transform: rotate(35deg);
  width: 9px;
  height: 1px;
  background: #8bbbc7;
}
.night-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}
.sb .night {
  border-radius: 11px;
  font-size: 16px;
  font-weight: 620;
  background: #eef4f6;
  color: #365869;
  min-height: 41px;
}
.sb .night.on {
  background: var(--accent);
  color: white;
  box-shadow: 0 3px 8px #065e8333;
}
.sb .allow {
  font-size: 13px;
}
.charge {
  margin-top: 16px;
}
.in-stock,
.bad {
  font-size: 12px;
  color: #18806e;
}
.bad {
  color: var(--danger);
}
.deposit {
  margin-top: 16px;
  padding: 9px 10px;
  background: #f5f7f8;
  border-radius: 8px;
}
@media (max-width: 355px) {
  .date {
    font-size: 18px;
  }
  .sb .room-image {
    width: 70px;
  }
  .night-grid {
    gap: 4px;
  }
  .sb .deposit {
    font-size: 12px;
    padding: 8px 5px;
  }
  .sb .charge {
    gap: 3px;
    font-size: 13px;
  }
  .sb .night {
    min-height: 36px;
  }
  .route .pill {
    padding: 2px 5px;
  }
}
</style>
