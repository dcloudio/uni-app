---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-calendar-view
---

## uni-calendar-view

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-calendar-view>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-calendar-view/components/uni-calendar-view>)


内嵌在页面中的日历，支持月份切换、日期选择、日期范围限制、节假日高亮、日期上下方自定义文字和国际化

> 本 Component 是 uni ext component，需下载插件：[uni-calendar-view](https://ext.dcloud.net.cn/plugin?name=uni-calendar-view)


# uni-calendar-view 日历视图组件

## 用途和场景

uni-calendar-view 用于页面中内嵌的日历。

支持左右拖动切换前后月份，支持选择月份、选择日期、限制可选日期范围、节假日高亮，并支持在日期数字上方、下方显示扩展文字（如农历、节气、节日、入住/离店等）。
示例页面中提供了万年历（含数据）。

内置多语言，内置复用、拍平等高性能方案。

## 使用方式（职责分工）

- 组件内部负责：渲染日历网格、月份切换与滑动、日期选中态、今天与节假日高亮、按语言适配星期标题与一周起始日；对 `day-extras`、`holidays` 建立 O(1) 预索引，切换月份不重复构建。
- 使用者负责：
  - 通过 `v-model` 绑定选中日期（格式 `YYYY-MM-DD`）。
  - 按需传入节假日日期列表（`holidays`）。因中国大陆地区每年的节假日不同，一般需等待政府公布下一年放假通知后更新数据。
  - 按需传入日期附加文字（`day-extras`），只携带数据、不携带样式。
  - 通过外部样式类定制各区域外观。
  - 通过组件 ref 调用对外方法。

## 基本用法

```html
<template>
  <uni-calendar-view v-model="selectedDate" @change="onChange" @month-change="onMonthChange" />
</template>

<script setup lang="ts">
  const selectedDate = ref('2026-11-08')

  function onChange(date : string) {
    console.log('选中日期：', date)
  }

  function onMonthChange(year : number, month : number) {
    console.log('当前月份：', year, month)
  }
</script>
```

## 自定义样式

组件的年月标题、切换箭头、星期行、星期项、日期、选中态、今天、以及日期上下方文字，均通过外部样式类定制：

```html
<uni-calendar-view
  v-model="selectedDate"
  year-month-class="custom-year-month"
  year-month-arrow-class="custom-arrow"
  week-class="custom-week"
  week-item-class="custom-week-item"
  day-class="custom-day"
  day-selected-class="custom-day-selected"
  today-class="custom-today" />
```

```css
.custom-year-month {
  color: #7c3aed;
  font-weight: bold;
}

.custom-arrow {
  color: #7c3aed;
}

.custom-week {
  background-color: #f3e8ff;
}

.custom-week-item {
  color: #7c3aed;
}

.custom-day-selected {
  background-color: #7c3aed;
  color: #ffffff;
  border-radius: 8px;
}

/* 今天默认高亮，通过 today-class 覆盖 */
.custom-today {
  font-weight: bold;
  color: #ff5500;
}
```

## 日期上下方文字

通过 `day-extras` 可以在日期数字的上方、下方显示自定义文字，适用于农历、节日、活动等场景。该属性只承载数据，文字样式通过 `day-top-class`、`day-bottom-class` 定制，单元格样式通过 `day-wrap-class` 定制。

`CalendarDayExtra` 结构：

| 字段 | 类型 | 说明 |
|------|------|------|
| date | string | 日期，格式 `YYYY-MM-DD` |
| top | string | 日期数字上方显示的文字 |
| bottom | string | 日期数字下方显示的文字 |

```html
<uni-calendar-view
  v-model="selectedDate"
  :day-extras="dayExtras"
  day-wrap-class="custom-day-wrap"
  day-top-class="custom-day-top"
  day-bottom-class="custom-day-bottom" />
```

```ts
type CalendarDayExtra = {
  date : string
  top ?: string
  bottom ?: string
}

const dayExtras : CalendarDayExtra[] = [
  { date: '2026-11-26', top: '感恩节', bottom: '初八' },
  { date: '2026-11-27', bottom: '初九' }
]
```

说明：

- 未传 `day-extras` 或数组为空时，组件保持单个 `text` 拍平渲染，不产生额外节点；传入后按日期预索引（Map），索引仅在数据变化时构建一次，切换月份不会重复构建。
- 传入 `day-extras` 时，选中态样式应用于整个日期单元格，选中日期的数字与上下方文字默认显示为白色，可通过 `day-selected-class`、`day-top-class`、`day-bottom-class` 覆盖。
- 上方、下方文字默认单行显示，超出单元格宽度的部分会被省略。
- `day-wrap-class` 仅在传入 `day-extras` 时生效，通过它可以调整单元格高度。
- `day-extras` 采用浅侦听刷新，变化后需整体替换数组（如 `dayExtras.value = [...]`）才会触发日历刷新；原地修改数组内元素不会自动刷新。

### 数据量大时（分批加载）

组件一次只渲染当前显示月份及前后各一个月，`day-extras` 只需要覆盖这 3 个月（约 126 个日期）。数据量很大时（如多年农历、房价数据），不建议一次性传入全量数据，推荐只传当前月份前后各一个月，并在 `month-change` 事件中整体替换数组：

```html
<uni-calendar-view v-model="selectedDate" :day-extras="dayExtras" @month-change="onMonthChange" />
```

```ts
const dayExtras = ref<CalendarDayExtra[]>([])

function loadExtras(year : number, month : number) {
  const list : CalendarDayExtra[] = []
  // 组装 year-month 所在月份及前后各一个月的数据（本地计算或按需从接口/缓存读取）
  dayExtras.value = list
}

function onMonthChange(year : number, month : number) {
  loadExtras(year, month)
}

const today = new Date()
loadExtras(today.getFullYear(), today.getMonth() + 1)
```

### 追加中国法定节假日数据

中国法定节假日的放假安排（含调休）每年由国务院公布，无法通过算法推导，需要按年录入。推荐将每个年份的放假日期维护为独立的 `CalendarDayExtra` 数组，再合并进 `day-extras`：

```ts
// 官方通知发布后，按格式新增对应年份的数据
// top 用节日名或统一标记（如“休”），bottom 无需填写（由农历/节气自动生成）
const statutoryHolidays2026 : CalendarDayExtra[] = [
  { date: '2026-01-01', top: '元旦' },
  { date: '2026-01-02', top: '休' },
  { date: '2026-02-17', top: '春节' },
  // ...
]

// 汇总所有已录入年份，新年份在拼接处追加，如 statutoryHolidays2026.concat(statutoryHolidays2027)
const statutoryHolidays : CalendarDayExtra[] = statutoryHolidays2026
```

说明：

- 数据以中国政府通知为准，需每年关注并追加新年份，历史年份无需改动、可独立维护。
- 建议结合上一节的按需加载：只将当前显示月份附近的法定日期合并进 `day-extras`，避免随年份累积后数据量越来越大。
- 调休补班日（如春节前后需要在周末上班的日期）如需标注，可在数据中以“班”等标记追加。

## 限制可选范围与节假日

```html
<uni-calendar-view
  :model-value="selectedDate"
  :min-date="minDate"
  :max-date="maxDate"
  :holidays="holidays"
  @change="onChange"
/>
```

```ts
const minDate = '2026-11-01'
const maxDate = '2026-12-31'
const holidays = ['2026-11-26', '2026-11-27']
```

## 日期范围选择

设置 `range` 后进入范围选择模式。用 `v-model:range-start`、`v-model:range-end` 双向绑定首尾日期；开启范围模式后 `modelValue` 与 `change` 不再生效，统一使用 `range-change` 判断是否完成选择。

选择规则：

- 首次点击设置开始日期。
- 已有开始日期时，点击更晚的日期设置结束日期；点击更早的日期会把开始日期前移。
- 首尾都已选择时，点击区间端点以外的任意日期会重新开始选择；点击结束日期会取消结束日期，回到只选开始的状态。
- 点击已选中的开始日期不会清空，避免误触；清空请调用 `clearRange()` 或由外层提供清空按钮。

```html
<uni-calendar-view
  range
  v-model:range-start="rangeStart"
  v-model:range-end="rangeEnd"
  range-start-label="入住"
  range-end-label="离店"
  :min-date="minDate"
  :max-date="maxDate"
  range-class="custom-range"
  @range-change="onRangeChange" />
```

```ts
const rangeStart = ref('')
const rangeEnd = ref('')

function onRangeChange(start : string, end : string) {
  // start、end 同时非空表示范围选择完成
  if (start.length > 0 && end.length > 0) {
    console.log('选择完成：', start, end)
  }
}
```

### 首尾标签

首尾日期上方可以显示标签，例如入住、离店。有两种方式：

1. 使用 `range-start-label`、`range-end-label` 传入纯文本。
2. 使用 `range-start`、`range-end` 插槽完全自定义内容，插槽参数为 `{ date, start, end }`。

插槽优先于文案属性。标签与 `day-extras` 的 `top` 文字冲突时，标签优先，该日期格不显示 `topText`，`bottomText` 不受影响；标签与上方附加文字同高，不会改变日期网格高度。

```html
<uni-calendar-view range v-model:range-start="rangeStart" v-model:range-end="rangeEnd">
  <template #range-start="slotProps">
    <text class="my-range-label">入住</text>
  </template>
  <template #range-end="slotProps">
    <text class="my-range-label">离店</text>
  </template>
</uni-calendar-view>
```

### 区间样式

- 首尾日期复用选中样式，可通过 `day-selected-class` 定制。
- 中间日期（不含首尾）默认使用浅色背景，可通过 `range-class` 覆盖背景色。
- 首尾标签容器可通过 `range-label-class` 定制。
- 中间日期若被 `min-date`、`max-date` 判定为禁用，不绘制区间背景，也不会阻断首尾选择。业务上若要求区间连通，请使用 `min-date`、`max-date` 约束，而不是依赖禁用日期。

```css
.custom-range {
  background-color: rgba(124, 58, 237, 0.16);
}
```

### 范围相关方法

```ts
const calendarRef = ref<CallEasyMethodComponentPublicInstance | null>(null)

// 整体设置范围；非法日期会被置空，开始日期晚于结束日期时丢弃结束日期
calendarRef.value?.setRange('2026-11-10', '2026-11-20')

// 清空范围
calendarRef.value?.clearRange()

// 读取范围，返回 { start, end }
const range = calendarRef.value?.getRange()
```

说明：

- 外部修改 `range-start`、`range-end` 时只更新高亮，不主动切换月份。
- `min-date`、`max-date` 变化后，已越界的范围端点会被清空并触发对应更新事件。
- 两个日历共享同一份 `range-start`、`range-end` 时，可以分别在两个日历中选择开始和结束日期。
- `goToDate()` 在范围模式下会跳转到目标日期所在月份，并当作一次普通点击处理。

## 切换语言与一周起始日

不传 `locale` 时跟随系统语言，内置以下语言，组件根据 `locale` 属性或系统语言自动切换月份名称、星期缩写和一周起始日：

中文简体（zh-Hans）、中文繁体（zh-Hant）、英文（en）、法文（fr）、拉丁文（la）、日文（ja）、韩文（ko）、德文（de）、印尼（id）、马来（ms）、意大利（it）、葡萄牙（pt）、俄语（ru）、泰语（th）、越南语（vi）、阿拉伯语（ar）、土耳其语（tr）。

```html
<!-- 指定语言，一周起始日跟随语言自动适配 -->
<uni-calendar-view v-model="selectedDate" locale="fr" />

<!-- 指定周一开始 -->
<uni-calendar-view v-model="selectedDate" :week-start="1" />
```

星期标题行固定显示；今天默认高亮，可通过 `today-class` 自定义高亮样式。

## 调用组件方法

```html
<uni-calendar-view ref="calendarRef" v-model="selectedDate" />
<button @click="goPrev">上一月</button>
<button @click="jump">跳到指定日期</button>
```

```ts
const calendarRef = ref<CallEasyMethodComponentPublicInstance | null>(null)

function goPrev() {
  calendarRef.value?.prevMonth()
}

function jump() {
  calendarRef.value?.goToDate('2026-12-25')
}
```

## 注意事项

- `day-extras` 数据量较大时请配合 `month-change` 分批加载，避免首次加载准备与传输开销过大。
- `day-extras`、`holidays` 变化后需整体替换数组才会刷新，原地修改数组内元素不会触发刷新。
- 范围模式下不会触发 `change` 与 `update:modelValue`，请使用 `range-change`、`update:range-start`、`update:range-end`。
- `range-start-label`、`range-end-label` 的文案由使用者传入，组件不做国际化，便于按业务显示入住、离店等自定义文字。

`day-class` 作用于日期数字，`day-selected-class` 在纯日期布局作用于标记、在附文布局作用于信息格。附文格内部文字颜色不随父容器颜色继承。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.26 | 5.26 | 5.31 | 5.26 | 5.26 | 5.26 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| model-value | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 选中日期，格式 YYYY-MM-DD，支持 v-model 双向绑定 |
| date | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 初始显示的月份，格式 YYYY-MM 或 YYYY-MM-DD；为空时依次取 modelValue 所在月份、当前月份 |
| min-date | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 可选的最小日期，格式 YYYY-MM-DD，早于该日期的日期不可点击 |
| max-date | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 可选的最大日期，格式 YYYY-MM-DD，晚于该日期的日期不可点击 |
| holidays | string\[\] | \[\] | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 节假日日期列表，格式 YYYY-MM-DD，命中的日期会高亮显示 |
| locale | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 语言标识，如 zh-Hans、zh-Hant、en、fr、ja 等；为空时跟随系统语言 |
| week-start | number | -1 | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 一周的起始日，0 为周日、1 为周一，以此类推；-1 表示按语言自动适配 |
| day-extras | CalendarDayExtra\[\] | \[\] | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日期附加文字列表，用于在日期数字上方、下方显示自定义文字，如农历、节日、入住/离店等；组件内部按日期建立一次索引，切换月份时不会重复构建；数据量很大时建议只传当前显示月份前后各一个月的数据，并整体替换数组以触发刷新 |
| year-month-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 年月标题的自定义样式类 |
| year-month-arrow-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 年月标题左右箭头的自定义样式类 |
| week-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 星期标题行容器的自定义样式类 |
| week-item-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 星期标题项的自定义样式类 |
| day-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日期单元格的自定义样式类，作用于所有日期 |
| day-selected-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 选中日期的自定义样式类，用于覆盖默认选中样式 |
| today-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 今天日期的自定义样式类，用于覆盖默认今天高亮样式 |
| day-top-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日期数字上方文字的自定义样式类 |
| day-bottom-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日期数字下方文字的自定义样式类 |
| day-wrap-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日期单元格容器的自定义样式类，仅在传入 day-extras 时生效，可用于调整单元格高度等 |
| range | boolean | false | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否开启日期范围选择。开启后忽略 model-value，改用 range-start / range-end |
| range-start | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围开始日期，格式 YYYY-MM-DD，支持 v-model:range-start |
| range-end | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围结束日期，格式 YYYY-MM-DD，支持 v-model:range-end |
| range-start-label | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围开始日期上方显示的标签文字，未提供 range-start 插槽时生效；文案由使用者传入，组件不做国际化 |
| range-end-label | string | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围结束日期上方显示的标签文字，未提供 range-end 插槽时生效；文案由使用者传入，组件不做国际化 |
| range-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围中间日期（不含首尾）的样式类 |
| range-label-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围首尾标签容器的样式类 |
| compact | number | 0 | Web: 5.26; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-view&sector=miniprogram>): 5.26; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.26; iOS: 5.26; HarmonyOS: 5.26<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 紧凑模式：0 = 普通，1 = 纯文本布局紧凑（行高 36px），2 = 三段式单元格布局紧凑（单元格 44px）。用于窄屏下同时完整展示两个日历 |
| @update:modelValue | Event |   |   | 选中日期变化时触发，用于 v-model 双向绑定 |
| @change | Event |   |   | 点击选择日期时触发 |
| @month-change | Event |   |   | 当前显示月份变化时触发（切换箭头、滑动、选择月份、方法跳转） |
| @update:rangeStart | Event |   |   | 范围开始日期变化时触发，用于 v-model:range-start 双向绑定 |
| @update:rangeEnd | Event |   |   | 范围结束日期变化时触发，用于 v-model:range-end 双向绑定 |
| @range-change | Event |   |   | 范围任一端的日期变化后触发，开始与结束同时非空表示范围选择完成；range 为 true 时不会触发 change |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/calendar-view/calendar-view.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/calendar-view/calendar-view.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/calendar-view/calendar-view

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/calendar-view/calendar-view

>示例
```vue
<template>
	<!-- 基础用法 -->
	<text class="uni-h4">基础用法</text>
	<text class="uni-info">v-model 双向绑定选中日期，点击左右箭头、滑动日历或点击年月选择月份。</text>
	<view class="test-basic-calendar-wrap">
		<uni-calendar-view v-model="data.basicDate" @change="onBasicChange" @month-change="onBasicMonthChange" />
	</view>
	<text class="uni-log">选中日期：{{ data.basicDate }}</text>
	<text class="uni-log">最近事件：{{ data.lastEvent }}</text>

	<!-- 自定义样式 -->
	<text class="uni-h4">自定义样式（externalClass）</text>
	<text class="uni-info">同时使用
		year-month-class、year-month-arrow-class、week-class、week-item-class、day-class、day-selected-class 定制外观。今天默认高亮，可通过
		today-class 覆盖。</text>
	<uni-calendar-view v-model="data.styleDate" year-month-class="custom-year-month" year-month-arrow-class="custom-arrow"
		week-class="custom-week" week-item-class="custom-week-item" day-class="custom-day"
		day-selected-class="custom-day-selected" today-class="custom-today" />
	<text class="uni-log">选中日期：{{ data.styleDate }}</text>

	<!-- 日期范围 -->
	<text class="uni-h4">可选日期范围</text>
	<text class="uni-info">通过 min-date、max-date 限制可选范围，超出范围的日期置灰且不可点击。示例范围为今天起 30 天。</text>
	<uni-calendar-view :model-value="data.rangeDate" :min-date="minDate" :max-date="maxDate" @change="onRangeChange" />
	<text class="uni-log">选中日期：{{ data.rangeDate }}</text>

	<!-- 节假日 -->
	<text class="uni-h4">节假日高亮</text>
	<text class="uni-info">通过 holidays 传入节假日日期列表，命中的日期以橙色显示。</text>
	<uni-calendar-view v-model="data.holidayDate" date="2026-10-01" :holidays="holidays" @change="onHolidayChange" />
	<text class="uni-log">选中日期：{{ data.holidayDate }}</text>

	<!-- 日期上下方文字 -->
	<text class="uni-h4">日期上下方文字（以下以万年历为例）</text>
	<text class="uni-info">通过 day-extras
		在日期数字上方、下方显示节日、节气、农历等文字。示例按当前显示月份前后各一个月动态生成数据：农历、节气、节日由算法生成（支持任意年份），中国法定节假日通过单独数据按年追加。切换月份时整体替换数组，组件自动刷新。上方、下方文字样式由
		day-top-class、day-bottom-class 定制，单元格样式由 day-wrap-class 定制。</text>
	<uni-calendar-view v-model="data.extraDate" :day-extras="dayExtras" @month-change="onExtrasMonthChange"
		day-wrap-class="custom-day-wrap" today-class="custom-today" day-top-class="custom-day-top"/>
	<text class="uni-log">选中日期：{{ data.extraDate }}</text>
	<text class="uni-log">当前 day-extras 覆盖范围：{{ extrasRangeText }}</text>

	<!-- 一周起始日 -->
	<text class="uni-h4">一周起始日</text>
	<text class="uni-info">week-start 可指定一周起始日，-1 表示按语言自动适配。星期标题行固定显示。</text>
	<view class="option-row">
		<text v-for="(item, index) in weekStartOptions" :key="index" class="option-item"
			:class="item.value == data.weekStartMode ? 'option-item--active' : ''"
			@click="onWeekStartSelect(item.value)">{{ item.label }}</text>
	</view>
	<view class="test-weekStart-calendar-wrap">
		<uni-calendar-view v-model="data.weekStartDate" :week-start="data.weekStartMode" />
	</view>
	<text class="uni-log">选中日期：{{ data.weekStartDate }}</text>

	<!-- 国际化 -->
	<text class="uni-h4">国际化</text>
	<text class="uni-info">内置 17 种语言的月份名称和星期缩写，不传 locale 时跟随系统语言。点击下方语言切换查看效果。</text>
	<view class="locale-list">
		<text v-for="(item, index) in localeOptions" :key="item.value" class="locale-item"
			:class="index == data.localeIndex ? 'locale-item--active' : ''"
			@click="onLocaleSelect(index)">{{ item.label }}</text>
	</view>
	<uni-calendar-view v-model="data.localeDate" :locale="activeLocale" />
	<text class="uni-log">当前语言：{{ localeOptions[data.localeIndex].label }}</text>

	<!-- 日期范围选择 -->
	<text class="uni-h4">日期范围选择（range）</text>
	<text class="uni-info">开启 range 后通过 v-model:range-start、v-model:range-end
		双向绑定首尾日期：首次点击设置开始日期，再次点击设置结束日期。首尾标签可使用 range-start-label、range-end-label 文案，也可使用同名插槽自定义；中间区间样式通过
		range-class 定制。</text>
	<uni-calendar-view ref="viewRangeCalendarRef" range v-model:range-start="data.viewRangeStart"
		v-model:range-end="data.viewRangeEnd" range-start-label="入住" range-end-label="离店"
		range-class="custom-range" range-label-class="custom-range-label" :min-date="minDate" :max-date="maxDate"
		@range-change="onViewRangeChange" />
	<text class="uni-log">范围：{{ data.viewRangeStart.length > 0 ? data.viewRangeStart : '未选择' }} ~ {{ data.viewRangeEnd.length > 0 ? data.viewRangeEnd : '未选择' }}</text>
	<view class="button-row">
		<button class="demo-btn" size="mini" @click="onSetRange">设置范围</button>
		<button class="demo-btn" size="mini" @click="onClearViewRange">清空范围</button>
		<button class="demo-btn" size="mini" @click="onReadViewRange">读取范围</button>
	</view>

	<!-- 范围首尾标签插槽 -->
	<text class="uni-h4">范围首尾标签插槽</text>
	<text class="uni-info">通过 range-start、range-end 插槽自定义首尾日期上方的标签，插槽参数包含 date、start、end；插槽优先于文案属性。</text>
	<uni-calendar-view range v-model:range-start="data.slotRangeStart" v-model:range-end="data.slotRangeEnd">
		<template #range-start="slotProps">
			<text class="custom-slot-label custom-slot-start">{{ slotProps.date.length > 0 ? '入' : '' }}</text>
		</template>
		<template #range-end="slotProps">
			<text class="custom-slot-label custom-slot-end">{{ slotProps.date.length > 0 ? '离' : '' }}</text>
		</template>
	</uni-calendar-view>
	<text class="uni-log">范围：{{ data.slotRangeStart.length > 0 ? data.slotRangeStart : '未选择' }} ~ {{ data.slotRangeEnd.length > 0 ? data.slotRangeEnd : '未选择' }}</text>

	<!-- 组件方法 -->
	<text class="uni-h4">组件方法</text>
	<text class="uni-info">通过 ref 调用 prevMonth、nextMonth、goToMonth、goToDate、getSelectedDate 等方法控制日历。</text>
	<view class="button-row">
		<button class="demo-btn" size="mini" @click="onPrevMonth">上一月</button>
		<button class="demo-btn" size="mini" @click="onNextMonth">下一月</button>
		<button class="demo-btn" size="mini" @click="onGoToMonth">跳到 2027-06</button>
		<button class="demo-btn" size="mini" @click="onJumpDate">跳到 2027-01-15</button>
		<button class="demo-btn" size="mini" @click="onReadSelected">读取选中日期</button>
	</view>
	<uni-calendar-view ref="methodCalendarRef" v-model="data.methodDate" />
	<text class="uni-log">选中日期：{{ data.methodDate }}</text>
</template>

<script setup lang="ts">
	type LocaleOption = {
		label : string
		value : string
	}

	type WeekStartOption = {
		label : string
		value : number
	}

	type CalendarDayExtra = {
		date : string
		top ?: string
		bottom ?: string
	}

	type LunarDate = {
		year : number
		month : number
		day : number
		isLeapMonth : boolean
	}

	type Data = {
		basicDate : string
		styleDate : string
		rangeDate : string
		holidayDate : string
		extraDate : string
		weekStartDate : string
		localeDate : string
		methodDate : string
		weekStartMode : number
		localeIndex : number
		lastEvent : string
		viewRangeStart : string
		viewRangeEnd : string
		slotRangeStart : string
		slotRangeEnd : string
	}

	const localeOptions : LocaleOption[] = [
		{ label: '简体中文', value: 'zh-Hans' },
		{ label: '繁體中文', value: 'zh-Hant' },
		{ label: 'English', value: 'en' },
		{ label: 'Français', value: 'fr' },
		{ label: 'Latina', value: 'la' },
		{ label: '日本語', value: 'ja' },
		{ label: '한국어', value: 'ko' },
		{ label: 'Deutsch', value: 'de' },
		{ label: 'Indonesia', value: 'id' },
		{ label: 'Melayu', value: 'ms' },
		{ label: 'Italiano', value: 'it' },
		{ label: 'Português', value: 'pt' },
		{ label: 'Русский', value: 'ru' },
		{ label: 'ไทย', value: 'th' },
		{ label: 'Tiếng Việt', value: 'vi' },
		{ label: 'العربية', value: 'ar' },
		{ label: 'Türkçe', value: 'tr' }
	]

	const weekStartOptions : WeekStartOption[] = [
		{ label: '自动', value: -1 },
		{ label: '周日开始', value: 0 },
		{ label: '周一开始', value: 1 }
	]

	// ===== 农历数据与算法（示例实现，支持 1900-2100 年）=====

	// 农历数据表：从 1900 年到 2100 年，每年一个数值
	// 低 4 位：闰月月份（0 表示无闰月）；0x10000 位：闰月天数（1 为 30 天，0 为 29 天）
	// 0x8000 至 0x10 位：从正月到十二月各月天数（1 为 30 天，0 为 29 天）
	const lunarInfo : number[] = [
		0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2, // 1900-1909
		0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977, // 1910-1919
		0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970, // 1920-1929
		0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950, // 1930-1939
		0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557, // 1940-1949
		0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0, // 1950-1959
		0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0, // 1960-1969
		0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6, // 1970-1979
		0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570, // 1980-1989
		0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0, // 1990-1999
		0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5, // 2000-2009
		0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930, // 2010-2019
		0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530, // 2020-2029
		0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45, // 2030-2039
		0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0, // 2040-2049
		0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0, // 2050-2059
		0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4, // 2060-2069
		0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0, // 2070-2079
		0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160, // 2080-2089
		0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252, // 2090-2099
		0x0d520 // 2100
	]

	const lunarMonthNames : string[] = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月']

	const lunarDayNames : string[] = [
		'初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
		'十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
		'廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
	]

	// 二十四节气名称，按公历月份顺序排列（每月两个）
	const solarTermNames : string[] = [
		'小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
		'立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑',
		'白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'
	]

	function lunarLeapMonth(year : number) : number {
		return lunarInfo[year - 1900] & 0xf
	}

	function lunarLeapDays(year : number) : number {
		if (lunarLeapMonth(year) != 0) {
			return (lunarInfo[year - 1900] & 0x10000) != 0 ? 30 : 29
		}
		return 0
	}

	function lunarYearDays(year : number) : number {
		let sum = 348
		for (let mask = 0x8000; mask > 0x8; mask >>= 1) {
			sum += (lunarInfo[year - 1900] & mask) != 0 ? 1 : 0
		}
		return sum + lunarLeapDays(year)
	}

	function lunarMonthDays(year : number, month : number) : number {
		return (lunarInfo[year - 1900] & (0x10000 >> month)) != 0 ? 30 : 29
	}

	// 公历转农历，超出农历数据表范围（1900-2100 年）时返回 null
	function solarToLunar(year : number, month : number, day : number) : LunarDate | null {
		if (year < 1900 || year > 2100) {
			return null
		}
		let offset = (Date.UTC(year, month - 1, day) - Date.UTC(1900, 0, 31)) / 86400000
		if (offset < 0) {
			return null
		}
		let temp = 0
		let i : number
		for (i = 1900; i < 2101 && offset > 0; i++) {
			temp = lunarYearDays(i)
			offset -= temp
		}
		if (offset < 0) {
			offset += temp
			i--
		}
		const lunarYear = i
		const leap = lunarLeapMonth(lunarYear)
		let isLeapMonth = false
		let j : number
		for (j = 1; j < 13 && offset > 0; j++) {
			if (leap > 0 && j == leap + 1 && !isLeapMonth) {
				--j
				isLeapMonth = true
				temp = lunarLeapDays(lunarYear)
			} else {
				temp = lunarMonthDays(lunarYear, j)
			}
			if (isLeapMonth && j == leap + 1) {
				isLeapMonth = false
			}
			offset -= temp
		}
		if (offset == 0 && leap > 0 && j == leap + 1) {
			if (isLeapMonth) {
				isLeapMonth = false
			} else {
				isLeapMonth = true
				--j
			}
		}
		if (offset < 0) {
			offset += temp
			--j
		}
		return {
			year: lunarYear,
			month: j,
			day: offset + 1,
			isLeapMonth: isLeapMonth
		}
	}

	// ===== 节气算法 =====
	// 通过太阳视黄经计算二十四节气日期（天文近似算法，已与香港天文台年历核对）

	const DEG_TO_RAD = Math.PI / 180
	const MS_PER_DAY = 86400000
	// 北京时间相对 UTC 的偏移
	const CHINA_TIME_OFFSET_MS = 8 * 60 * 60 * 1000

	// 计算某时刻（儒略日）的太阳视黄经
	function sunLongitude(julianDay : number) : number {
		const t = (julianDay - 2451545.0) / 36525
		const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t
		const m = 357.52911 + 35999.05029 * t - 0.0001537 * t * t
		const mr = m * DEG_TO_RAD
		const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(mr)
			+ (0.019993 - 0.000101 * t) * Math.sin(2 * mr)
			+ 0.000289 * Math.sin(3 * mr)
		const omega = 125.04 - 1934.136 * t
		let lambda = l0 + c - 0.00569 - 0.00478 * Math.sin(omega * DEG_TO_RAD)
		lambda = lambda % 360
		if (lambda < 0) {
			lambda += 360
		}
		return lambda
	}

	// 判断某天（北京时间）是否为指定黄经对应的节气日
	function isSolarTermDay(year : number, month : number, day : number, targetLongitude : number) : boolean {
		const startMs = Date.UTC(year, month - 1, day) - CHINA_TIME_OFFSET_MS
		const endMs = startMs + MS_PER_DAY
		const startLongitude = sunLongitude(startMs / MS_PER_DAY + 2440587.5)
		const endLongitude = sunLongitude(endMs / MS_PER_DAY + 2440587.5)
		const advance = (endLongitude - startLongitude + 360) % 360
		const offset = (targetLongitude - startLongitude + 360) % 360
		return offset < advance
	}

	// 获取某月的两个节气，返回 日期 -> 节气名 的映射
	function getMonthSolarTerms(year : number, month : number) : Map<number, string> {
		const terms = new Map<number, string>()
		const daysInMonth = new Date(year, month, 0).getDate()
		for (let k = 0; k < 2; k++) {
			const index = (month - 1) * 2 + k
			// 节气对应太阳黄经：小寒为 285°，此后每个节气递增 15°
			const targetLongitude = (index * 15 + 285) % 360
			for (let day = 1; day <= daysInMonth; day++) {
				if (isSolarTermDay(year, month, day, targetLongitude)) {
					terms.set(day, solarTermNames[index])
					break
				}
			}
		}
		return terms
	}

	// ===== 节日 =====
	// 公历固定节日，返回节日名，无节日时返回空字符串
	function getSolarFestival(month : number, day : number) : string {
		if (month == 1 && day == 1) {
			return '元旦'
		}
		if (month == 3 && day == 8) {
			return '妇女节'
		}
		if (month == 5 && day == 1) {
			return '劳动节'
		}
		if (month == 6 && day == 1) {
			return '儿童节'
		}
		if (month == 7 && day == 1) {
			return '建党节'
		}
		if (month == 8 && day == 1) {
			return '建军节'
		}
		if (month == 10 && day == 1) {
			return '国庆节'
		}
		return ''
	}

	// ===== 中国法定节假日数据（每年单独维护，按官方通知追加）=====
	//
	// 使用方法：每年国务院办公厅发布《关于 XXXX 年部分节假日安排的通知》后：
	// 1. 参照下方格式新增对应年份的数组（如 statutoryHolidays2027），
	//    放假日期的 top 填写节日名称（如 '春节'）或统一的放假标记（如 '休'），bottom 无需填写（由农历/节气自动生成）；
	// 2. 将新年份数组追加到下方 statutoryHolidays 汇总列表中，如：
	//    const statutoryHolidays : CalendarDayExtra[] = statutoryHolidays2026.concat(statutoryHolidays2027)
	//
	// 2026 年数据来源：《国务院办公厅关于 2026 年部分节假日安排的通知》（2025-11-04 发布，国办发明电〔2025〕7号）
	// 调休补班日：1 月 4 日、2 月 14 日、2 月 28 日、5 月 9 日、9 月 20 日、10 月 10 日（本示例不标注补班，如需可自行追加 '班' 标记）
	const statutoryHolidays2026 : CalendarDayExtra[] = [
		{ date: '2026-01-01', top: '元旦' },
		{ date: '2026-01-02', top: '休' },
		{ date: '2026-01-03', top: '休' },
		{ date: '2026-02-15', top: '休' },
		{ date: '2026-02-16', top: '除夕' },
		{ date: '2026-02-17', top: '春节' },
		{ date: '2026-02-18', top: '休' },
		{ date: '2026-02-19', top: '休' },
		{ date: '2026-02-20', top: '休' },
		{ date: '2026-02-21', top: '休' },
		{ date: '2026-02-22', top: '休' },
		{ date: '2026-02-23', top: '休' },
		{ date: '2026-04-04', top: '休' },
		{ date: '2026-04-05', top: '休' },
		{ date: '2026-04-06', top: '休' },
		{ date: '2026-05-01', top: '劳动节' },
		{ date: '2026-05-02', top: '休' },
		{ date: '2026-05-03', top: '休' },
		{ date: '2026-05-04', top: '休' },
		{ date: '2026-05-05', top: '休' },
		{ date: '2026-06-19', top: '端午节' },
		{ date: '2026-06-20', top: '休' },
		{ date: '2026-06-21', top: '休' },
		{ date: '2026-09-25', top: '中秋节' },
		{ date: '2026-09-26', top: '休' },
		{ date: '2026-09-27', top: '休' },
		{ date: '2026-10-01', top: '国庆节' },
		{ date: '2026-10-02', top: '休' },
		{ date: '2026-10-03', top: '休' },
		{ date: '2026-10-04', top: '休' },
		{ date: '2026-10-05', top: '休' },
		{ date: '2026-10-06', top: '休' },
		{ date: '2026-10-07', top: '休' }
	]

	// 汇总所有已录入年份的法定节假日，新年份在下方追加
	const statutoryHolidays : CalendarDayExtra[] = statutoryHolidays2026

	// 「节假日高亮」示例使用与法定节假日相同的数据（数据只维护一处，避免不一致）
	const holidays : string[] = []
	for (let i = 0; i < statutoryHolidays2026.length; i++) {
		holidays.push(statutoryHolidays2026[i].date)
	}

	function padZero(value : number) : string {
		return value < 10 ? '0' + value.toString() : value.toString()
	}

	function formatDate(date : Date) : string {
		return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())}`
	}

	const today = new Date()
	const todayText = formatDate(today)
	const minDate = todayText
	const maxDate = formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30))

	// ===== 按月份生成 day-extras 数据 =====

	function getPrevMonth(year : number, month : number) : number[] {
		if (month - 1 < 1) {
			return [year - 1, 12]
		}
		return [year, month - 1]
	}

	function getNextMonth(year : number, month : number) : number[] {
		if (month + 1 > 12) {
			return [year + 1, 1]
		}
		return [year, month + 1]
	}

	// 生成某个月的日期附加文字：top 显示节日，bottom 优先显示节气，其次显示农历
	function appendMonthExtras(list : CalendarDayExtra[], year : number, month : number) : void {
		const monthTerms = getMonthSolarTerms(year, month)
		const daysInMonth = new Date(year, month, 0).getDate()
		for (let day = 1; day <= daysInMonth; day++) {
			const lunar = solarToLunar(year, month, day)
			let top = getSolarFestival(month, day)
			let bottom = ''
			if (lunar != null && lunar.month == 1 && lunar.day == 1 && !lunar.isLeapMonth) {
				top = '春节'
			}
			const term = monthTerms.get(day)
			if (term != null) {
				bottom = term
			} else if (lunar != null) {
				if (lunar.day == 1) {
					bottom = (lunar.isLeapMonth ? '闰' : '') + lunarMonthNames[lunar.month - 1]
				} else {
					bottom = lunarDayNames[lunar.day - 1]
				}
			}
			if (top.length == 0 && bottom.length == 0) {
				continue
			}
			const dateStr = formatDate(new Date(year, month - 1, day))
			if (top.length == 0) {
				list.push({ date: dateStr, bottom: bottom })
			} else {
				list.push({ date: dateStr, top: top, bottom: bottom })
			}
		}
	}

	// 将法定节假日数据合并到生成的列表中，同日期以法定数据覆盖 top
	function applyStatutoryHolidays(list : CalendarDayExtra[], year : number, month : number) : void {
		if (statutoryHolidays.length == 0) {
			return
		}
		const indexByDate = new Map<string, number>()
		for (let i = 0; i < list.length; i++) {
			indexByDate.set(list[i].date, i)
		}
		const monthPrefix = `${year}-${padZero(month)}-`
		for (let i = 0; i < statutoryHolidays.length; i++) {
			const holiday = statutoryHolidays[i]
			if (holiday.date.indexOf(monthPrefix) != 0) {
				continue
			}
			const index = indexByDate.get(holiday.date)
			const top = holiday.top
			if (index != null) {
				if (top != null) {
					list[index].top = top
				}
			} else {
				const item : CalendarDayExtra = { date: holiday.date }
				if (top != null) {
					item.top = top
				}
				const bottom = holiday.bottom
				if (bottom != null) {
					item.bottom = bottom
				}
				list.push(item)
			}
		}
	}

	// 生成当前显示月份前后各一个月（共 3 个月）的 day-extras 数据
	function buildExtras(year : number, month : number) : CalendarDayExtra[] {
		const list : CalendarDayExtra[] = []
		const months : number[][] = [
			getPrevMonth(year, month),
			[year, month],
			getNextMonth(year, month)
		]
		for (let i = 0; i < months.length; i++) {
			const y = months[i][0]
			const m = months[i][1]
			appendMonthExtras(list, y, m)
			applyStatutoryHolidays(list, y, m)
		}
		return list
	}

	const data = reactive<Data>({
		basicDate: todayText,
		styleDate: todayText,
		rangeDate: todayText,
		holidayDate: '2026-10-01',
		extraDate: todayText,
		weekStartDate: todayText,
		localeDate: todayText,
		methodDate: todayText,
		weekStartMode: -1,
		localeIndex: 0,
		lastEvent: '暂无事件',
		viewRangeStart: '',
		viewRangeEnd: '',
		slotRangeStart: '',
		slotRangeEnd: ''
	})

	const activeLocale = computed<string>(() : string => {
		return localeOptions[data.localeIndex].value
	})

	// day-extras 数据：跟随日历显示月份整体替换数组，组件感知变化后自动刷新
	const dayExtras = ref<CalendarDayExtra[]>([])

	const extrasYear = ref(today.getFullYear())
	const extrasMonth = ref(today.getMonth() + 1)

	const extrasRangeText = computed<string>(() : string => {
		const prev = getPrevMonth(extrasYear.value, extrasMonth.value)
		const next = getNextMonth(extrasYear.value, extrasMonth.value)
		return `${prev[0]}-${padZero(prev[1])} ~ ${next[0]}-${padZero(next[1])}`
	})

	function refreshDayExtras(year : number, month : number) {
		extrasYear.value = year
		extrasMonth.value = month
		dayExtras.value = buildExtras(year, month)
	}

	function onExtrasMonthChange(year : number, month : number) {
		refreshDayExtras(year, month)
	}

	// 初始数据：当前月份及前后各一个月
	refreshDayExtras(extrasYear.value, extrasMonth.value)

	function logEvent(text : string) {
		data.lastEvent = text
	}

	function onBasicChange(date : string) {
		logEvent(`change：${date}`)
	}

	function onBasicMonthChange(year : number, month : number) {
		logEvent(`month-change：${year}-${padZero(month)}`)
	}

	function onRangeChange(date : string) {
		data.rangeDate = date
		logEvent(`change：${date}`)
	}

	function onHolidayChange(date : string) {
		logEvent(`change：${date}`)
	}

	function onWeekStartSelect(value : number) {
		data.weekStartMode = value
	}

	function onLocaleSelect(index : number) {
		data.localeIndex = index
	}

	const methodCalendarRef = ref<CallEasyMethodComponentPublicInstance | null>(null)

	function onPrevMonth() {
		methodCalendarRef.value?.prevMonth()
	}

	function onNextMonth() {
		methodCalendarRef.value?.nextMonth()
	}

	function onGoToMonth() {
		methodCalendarRef.value?.goToMonth(2027, 6)
	}

	function onJumpDate() {
		methodCalendarRef.value?.goToDate('2027-01-15')
	}

	function onReadSelected() {
		const date = methodCalendarRef.value?.getSelectedDate()
		const text = date != null && date.length > 0 ? (date as string) : '未选择'
		uni.showToast({
			title: text,
			icon: 'none'
		})
	}

	const viewRangeCalendarRef = ref<CallEasyMethodComponentPublicInstance | null>(null)

	const rangeDemoStart = todayText
	const rangeDemoEnd = formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5))

	function onViewRangeChange(start : string, end : string) {
		logEvent(`range-change：${start.length > 0 ? start : '未选择'} ~ ${end.length > 0 ? end : '未选择'}`)
	}

	function onSetRange() {
		viewRangeCalendarRef.value?.setRange(rangeDemoStart, rangeDemoEnd)
		logEvent(`setRange：${rangeDemoStart} ~ ${rangeDemoEnd}`)
	}

	function onClearViewRange() {
		viewRangeCalendarRef.value?.clearRange()
		logEvent('clearRange')
	}

	function onReadViewRange() {
		const range = viewRangeCalendarRef.value?.getRange()
		if (range != null) {
			const start = range.start as string
			const end = range.end as string
			uni.showToast({
				title: `${start.length > 0 ? start : '未选择'} ~ ${end.length > 0 ? end : '未选择'}`,
				icon: 'none'
			})
		}
	}

	defineExpose({
		data
	})
</script>

<style>
  @import '../../../common/uni-ui-common.css';
	.option-row {
		flex-direction: row;
		flex-wrap: wrap;
		margin-bottom: 8px;
	}

	.option-item {
		margin: 0 8px 8px 0;
		padding: 6px 12px;
		border-radius: var(--uni-field-border-radius, 5px);
		font-size: 14px;
		color: var(--uni-text);
		background-color: var(--uni-button-fill);
	}

	.option-item--active {
		color: #ffffff;
		background-color: var(--uni-primary-color);
	}

	.locale-list {
		flex-direction: row;
		flex-wrap: wrap;
		margin-bottom: 4px;
	}

	.locale-item {
		margin: 0 8px 8px 0;
		padding: 6px 12px;
		border-radius: var(--uni-field-border-radius, 5px);
		font-size: 14px;
		color: var(--uni-text);
		background-color: var(--uni-button-fill);
	}

	.locale-item--active {
		color: #ffffff;
		background-color: var(--uni-primary-color);
	}

	.button-row {
		flex-direction: row;
		flex-wrap: wrap;
		margin: 8px 0;
		/* #ifdef WEB */
		overflow: visible;
		/* #endif */
	}

	.demo-btn {
		align-self: flex-start;
		margin: 0 8px 6px 0;
	}

	/* externalClass 自定义样式 */
	.custom-year-month {
		font-size: 14px;
		font-weight: bold;
		color: var(--uni-primary-color);
	}

	.custom-arrow {
		font-size: 18px;
		color: var(--uni-primary-color);
	}

	.custom-week {
		border-radius: var(--uni-field-border-radius, 5px);
		background-color: var(--uni-secondary-bg);
	}

	.custom-week-item {
		font-weight: bold;
		color: var(--uni-primary-color);
	}

	.custom-day {
		font-size: 14px;
	}

	.custom-day-selected {
		border-radius: var(--uni-field-border-radius, 5px);
		background-color: var(--uni-primary-color);
		color: #ffffff;
	}

	.custom-today {
		font-weight: bold;
		text-decoration-line: underline;
	}

	.custom-day-wrap {
		height: 56px;
	}

	.custom-day-top {
		font-size: 10px;
		color: var(--uni-system-orange);
	}

	.custom-day-bottom {
		font-size: 10px;
		color: var(--uni-secondary-text, #999999);
	}

	/* 范围选择 externalClass */
	.custom-range {
		background-color: rgba(0, 122, 255, 0.16);
	}
	@media (prefers-color-scheme: dark) {
		.custom-range {
			background-color: rgba(64, 156, 255, 0.36);
		}
	}

	.custom-range-label {
		color: var(--uni-primary-color);
		font-weight: bold;
	}

	.custom-slot-label {
		width: 100%;
		height: 14px;
		line-height: 14px;
		font-size: 10px;
		text-align: center;
		color: #ffffff;
	}

	.custom-slot-start {
		color: #ffffff;
	}

	.custom-slot-end {
		color: #ffffff;
	}

	/* #ifdef WEB */
	.option-item,
	.locale-item {
		cursor: pointer;
	}

	.option-item:not(.option-item--active):hover,
	.locale-item:not(.locale-item--active):hover {
		background-color: var(--uni-hover-bg);
	}
	/* #endif */
</style>

```

:::


