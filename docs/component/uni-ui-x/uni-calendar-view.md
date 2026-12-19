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












