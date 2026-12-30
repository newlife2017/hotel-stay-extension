<template>
  <view class="example">
    <shoubian-extend :key="revision" :model="model" @change="onChange" @confirm="onConfirm" />
    <view class="example-foot">
      <view>本地模拟数据 · 操作仅在本页生效</view>
      <view class="example-actions">
        <button class="example-btn reset" @click="reset">重置示例</button>
        <button class="example-btn inspect" @click="open = !open">
          {{ open ? '收起事件' : '查看事件' }}
        </button>
      </view>
      <view v-if="open" class="example-payload">
        <view v-if="!events.length">操作组件后，在这里查看最近 5 次事件和参数。</view>
        <view v-for="(e, i) in events" :key="i" class="example-line">
          <text selectable>{{ e }}</text>
        </view>
      </view>
    </view>
  </view>
</template>
<script setup>
import { ref, shallowRef } from 'vue'
import { makeDemo } from './demo.js'
const revision = ref(0)
const model = shallowRef(makeDemo())
const open = ref(false)
const events = ref([])
function record(type, payload) {
  events.value = [type + ' ' + JSON.stringify(payload, null, 2), ...events.value].slice(0, 5)
}
function onChange(payload) {
  record('change', payload)
}
function onConfirm(payload) {
  record('confirm', payload)
}
function reset() {
  model.value = makeDemo()
  revision.value++
  events.value = []
  open.value = false
}
</script>
<style scoped>
.example {
  max-width: 540px;
  margin: auto;
  background: #f1f6f8;
  padding-top: var(--status-bar-height, 0px);
}
.example-foot {
  padding: 6px 16px calc(18px + env(safe-area-inset-bottom));
  text-align: center;
  font-size: 12px;
  line-height: 1.6;
  color: #6a7885;
}
.example-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin: 6px 0 0;
}
.example-btn {
  margin: 0;
  padding: 6px 10px;
  background: none;
  color: #086c86;
  font-size: 13px;
  line-height: 1.6;
  cursor: pointer;
  border: 0;
}
.example-btn:after {
  border: none;
}
.example-payload {
  text-align: left;
  font:
    12px/1.65 Menlo,
    Consolas,
    monospace;
  background: white;
  padding: 12px 14px;
  border-radius: 12px;
  color: #384751;
  word-break: break-all;
  white-space: pre-wrap;
}
.example-line + .example-line {
  margin-top: 10px;
  border-top: 1px solid #e5e9ef;
  padding-top: 10px;
}
</style>
