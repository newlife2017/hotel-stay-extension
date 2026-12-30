# 酒店小程序在线续住与原房报价 · uni-app Vue 3 组件源码

[手边酒店](https://www.shoubianjiudian.com/)提供的独立前端示例。比较两晚和三晚的续住结果，演示待支付、确认及异常处理。

[在线演示](https://www.shoubianjiudian.com/tool/hotel-stay-extension/)

| 续住报价 | 原房占用 | 待处理 |
|:---:|:---:|:---:|
| ![续住报价](docs/01.jpg) | ![原房占用](docs/02.jpg) | ![待处理](docs/03.jpg) |

## 先试一个场景

用 HBuilderX 打开解压后包含 `manifest.json` 和 `pages.json` 的目录，选择运行到浏览器。页面底部可重置，也可展开「查看事件」读最近五次回传。示例无需配置账号或接口。

1. 原房选择两晚，新增房费为 328 元和 388 元，共 716 元。原押金 200 元不再收一次。
2. 改成三晚，第三晚同房型余一间，508 房却已被订。换成未排房的模拟订单，打开按房型余量续住再试。
3. 重置后生成续住单，分别试正常付款和付款时房态变化。后者保留原离店日，等前台核实。

续住成功要看最终确认状态。演示限定单间普通日房，未连接支付、酒店前台系统或第三方平台。

## 接到已有项目

已有 uni-app Vue 3 页面可复制整个 `components/shoubian-extend/`。用下方代码试跑时，再从示例工程复制 `pages/index/demo.js` 和 `static/` 里的配图，保持相对路径。把这段放进 `pages/index/index.vue`。

```vue
<template>
  <shoubian-extend :model="model" @change="logChange" @confirm="receive" />
</template>
<script setup>
import ShoubianExtend from '@/components/shoubian-extend/shoubian-extend.vue'
import { makeDemo } from './demo.js'

const model = makeDemo()
function logChange(value) { console.log('change', value) }
function receive(value) { console.log('confirm', value) }
</script>
```

- `model` 必传。order 传入已入住状态、付款状态、房号 no、原离店日 end、deposit 和未排房开关 allowUnassigned。stock 按日给出 price、left、original，分别是分、间、原房是否空闲。
- `change` 用于观察当前阶段、所选晚数、模式和可续状态。
- `confirm` 返回 state、end、orderId、amount 和 nights。confirmed 才可显示续住成功。review 需要前台处理，不能只拿付款回执修改离店日。

示例限定已入住、已付清、单间普通日房。`end` 是本次报价的第一夜。已排房时 `original` 必须明确为 true。`deposit` 是原押金，单位分，单独展示。`pending` 只能继续付款或取消，`review` 需人工核验。

需要切换门店或刷新数据时，传入新的完整对象。示例页用 `key` 重建组件来重置临时状态。

## 复现与测试

在仓库根目录用 Node.js 20 或更新版本运行 `npm test`。测试直接调用本地规则函数，不依赖网络，也不用安装测试框架。

- [酒店小程序在线续住测试，付款后原房被占能改离店日吗？](docs/regression.md)
- [酒店订房小程序怎么计算续住房费？新增房费和原押金分开记](docs/integration.md)
- [单店在线续住说明](https://www.shoubianjiudian.com/doc/dan/online-renewal.html)

已在 uni-app Vue 3 编译器 5.34 下构建，H5 实测通过，微信小程序完成编译。未做微信真机或生产接口联调。

## 许可

独立组件与示例代码按 [MIT](LICENSE) 许可提供。截图来自本地示例，酒店名称、图片、房态和订单用于演示。请用自己的图片和业务数据接入。这里没有商业系统后台或真实交易服务。
