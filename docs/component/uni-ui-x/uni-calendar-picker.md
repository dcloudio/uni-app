---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-calendar-picker
---

## uni-calendar-picker

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-calendar-picker>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-calendar-picker/components/uni-calendar-picker>)




> 本 Component 是 uni ext component，需下载插件：[uni-calendar-picker](https://ext.dcloud.net.cn/plugin?name=uni-calendar-picker)


# uni-calendar-picker 日期选择器

uni-calendar-picker 是基于 uni-calendar-view 封装的日期选择器组件。

## 用途和场景

uni-calendar-picker 用于从页面触发区打开日历弹层选择日期，支持单日选择与首尾日期范围选择。

相比系统内置 picker 的日期模式，它更适合以下场景：

- 手机端需要接近全屏的日历弹层，方便点选。
- 需要在一个控件内完成入住/离店、开始/结束等日期范围选择，无需连续弹出两次选择器。
- 需要快捷选择（近 7 天、本周、本月等）、节假日高亮、日期附加文字。

弹层在手机端（App、小程序，含宽屏与 Pad）统一从底部升起；仅 Web 宽屏（宽度大于 700px）弹层锚定在触发区下方展示，空间不足时自动改到触发区上方。

范围选择时有两个日历视图，宽屏时横排、窄屏时竖排。

组件默认为点击日期就关闭弹层。如果设置 confirm 属性，则会显示确定按钮。

## 使用方式（职责分工）

- 组件内部负责：
  - 渲染触发区与弹层，处理遮罩、打开/关闭动画、返回键关闭。
  - 手机端下拉关闭、Web 端 `Esc` 关闭与触发区键盘操作。
  - 单日选择与范围选择的状态管理。
  - 范围模式下给两个日历绑定同一份首尾日期，并让两个日历各自独立翻月。
  - 微信小程序下同名插槽只允许出现一个，组件会按当前展示月份把范围首尾插槽自动路由到对应日历，翻月改变归属后标签自动跟随。
  - Web 宽屏弹层自动锚定触发区、避让视口边缘并限制最大高度。
  - 选择完成后的自动关闭；确认模式（`confirm`）下的底部预览、确定/取消按钮与内置五种语言按钮文案。
  - 窄屏范围模式在空间足够时缩小日期单元格高度，同时完整展示两个日历。
- 使用者负责：
  - 通过 `v-model` 绑定单日日期，或通过 `v-model:range-start`、`v-model:range-end` 绑定范围首尾。
  - 传入 `placeholder`、`title`、首尾标签文字等所有界面文案；组件不包含固定文案。
  - 按需传入 `min-date`、`max-date`、`holidays`、`day-extras`、`locale`、`week-start`，组件会透传给内部的日历视图。
  - 通过插槽自定义触发区、弹层标题、范围首尾标签。
  - 通过外部样式类定制触发区、弹层、遮罩和日历样式。

## 单日选择

```html
<uni-calendar-picker
  v-model="selectedDate"
  placeholder="请选择日期"
  title="选择日期"
  @change="onChange"
  @popupopened="onOpened"
  @popupclosed="onClosed" />
```

```ts
const selectedDate = ref('')

function onChange(value : any) {
  const date = value as string
  console.log('选中日期：', date)
}
```

点击日期即完成选择并自动关闭弹层。`change` 的单选参数为 `YYYY-MM-DD` 字符串；开启 `confirm` 后点击日期仅更新底部预览，点击确定才提交并关闭。

## 范围选择

```html
<uni-calendar-picker
  range
  v-model:range-start="rangeStart"
  v-model:range-end="rangeEnd"
  placeholder="请选择入住和离店日期"
  title="选择日期范围"
  range-start-label="入住"
  range-end-label="离店"
  @change="onRangeChange" />
```

```ts
const rangeStart = ref('')
const rangeEnd = ref('')

function onRangeChange(value : any) {
  const range = value as { start : string, end : string }
  console.log('选择完成：', range.start, range.end)
}
```

范围模式下：

- 弹层内上下排列两个日历（宽屏左右排列），两者共享同一份首尾日期，因此都能完整显示整条区间。
- 可以在一个日历中依次点选开始和结束，也可以在第一个日历选开始、第二个日历选结束。
- 两个日历的年月互不联动，可以各自翻月；切换月份不会改变已选区间。
- `change` 只在开始与结束日期同时存在时触发，参数为 `{ start, end }`；选完结束日期后自动关闭。开启 `confirm` 后改为点击确定才提交并关闭。

## 返回值类型

`returnType` 控制 `v-model`、`update` 事件与 `change` 事件中的日期值格式：

- `string`（默认）：返回 `YYYY-MM-DD` 字符串。
- `timestamp`：返回当天零点的毫秒时间戳。

```html
<uni-calendar-picker
  v-model="selectedTimestamp"
  returnType="timestamp"
  placeholder="请选择日期"
  @change="onChange" />
```

```ts
const selectedTimestamp = ref(0)

function onChange(value : any) {
  console.log('选中时间戳：', value as number)
}
```

组件传入值同时支持 `YYYY-MM-DD` 字符串和毫秒时间戳；清空时始终返回空字符串。

## 范围分隔文字

范围模式下触发区默认按语言自动适配首尾日期分隔文字（简体/繁体中文为 `至`、英文为 `to`、法文为 `à`、拉丁文为 `ad`，其余语言回退英文），可通过 `rangeSeparator` 自定义分隔文字，并通过 `range-separator-class` 定制分隔文字的样式。

```html
<uni-calendar-picker
  range
  v-model:range-start="rangeStart"
  v-model:range-end="rangeEnd"
  range-separator="至"
  range-separator-class="my-range-separator" />
```

## 确认模式

`confirm` 为 `true` 时弹层不会在选择后立即关闭，适合需要"预览 + 确定"两步操作的场景：

```html
<uni-calendar-picker
  range
  confirm
  v-model:range-start="rangeStart"
  v-model:range-end="rangeEnd"
  title="选择日期范围"
  preview-result-class="my-preview"
  preview-result-text-class="my-preview-text"
  @change="onRangeChange" />
```

- 弹层底部显示已选日期预览：单选显示一个日期；范围先显示开始日期，点选结束日期后同时显示结束日期。
- 左上角关闭按钮变为取消文字，右上角新增确定文字，点击确定才提交选择并关闭弹层。
- 确定、取消文字内置简体中文、繁体中文、英文、法文、拉丁文五种语言，按 `locale` 或系统语言自动适配，其余语言回退英文。
- 预览区域支持 `preview-result-class`、`preview-result-text-class` 外部样式类。
- 点取消、遮罩、系统返回键、`Esc` 或下拉关闭时，本次未确认的选择会被丢弃，不会更新 `v-model`；确认按钮在本次选择与已提交值一致时只关闭弹层，不重复触发 `change`。

## 首尾标签

首尾标签有两种方式，插槽优先于文案属性：

```html
<!-- 文案方式 -->
<uni-calendar-picker
  range
  v-model:range-start="rangeStart"
  v-model:range-end="rangeEnd"
  range-start-label="入住"
  range-end-label="离店" />

<!-- 插槽方式，插槽参数为 { date, start, end } -->
<uni-calendar-picker range v-model:range-start="rangeStart" v-model:range-end="rangeEnd">
  <template #range-start="slotProps">
    <text class="my-label">入住</text>
  </template>
  <template #range-end="slotProps">
    <text class="my-label">离店</text>
  </template>
</uni-calendar-picker>
```

标签与 `day-extras` 的 `top` 文字冲突时，标签优先显示。

## 快捷选择

可以通过 `title` 插槽在弹层顶部放置快捷选项。触发快捷选择时更新绑定的 `range-start`、`range-end`，组件会同步到两个日历；如需选择后立即关闭，可调用组件实例的 `close()` 方法，或让使用者自己的按钮逻辑负责关闭。

```html
<uni-calendar-picker ref="pickerRef" range v-model:range-start="rangeStart" v-model:range-end="rangeEnd">
  <template #title>
    <scroll-view direction="horizontal" :show-scrollbar="false">
      <view class="quick-row">
        <text class="quick-item" @click="selectLast7Days">近7天</text>
        <text class="quick-item" @click="selectThisMonth">本月</text>
      </view>
    </scroll-view>
  </template>
</uni-calendar-picker>
```

## 自定义触发区

`default` 插槽可完全替换触发区，插槽参数为 `{ start, end, text }`：

```html
<uni-calendar-picker range v-model:range-start="rangeStart" v-model:range-end="rangeEnd">
  <template #default="slotProps">
    <view class="my-trigger">
      <text>{{ slotProps.text }}</text>
    </view>
  </template>
</uni-calendar-picker>
```

## 自动关闭与关闭方式

- 默认情况下，单日选择后、范围首尾都选好后自动关闭弹层。
- 开启 `confirm` 后进入确认模式，点击确定才提交选择并关闭弹层；其余关闭方式不会提交选择。
- 手机端可下拉弹层关闭；Web 端支持 `Esc` 关闭，触发区支持 `Enter`、空格、`ArrowDown` 打开。
- 组件实例提供 `open()`、`close()`、`clearRange()` 方法。`clearRange()` 在范围模式下清空首尾日期，在单选模式下清空选中日期。

## 区域与外部样式类对照

| 区域 | 外部样式类 |
| --- | --- |
| 触发区（含触发文字与箭头容器） | `field-class` |
| 触发区结果文字 | `result-text-class` |
| 触发区占位文字 | `placeholder-class` |
| 触发区右侧箭头 | `arrow-class` |
| 范围首尾日期分隔文字 | `range-separator-class` |
| 弹层面板 | `pop-class` |
| 遮罩 | `mask-class` |
| 关闭按钮（确认模式下为取消文字） | `cancel-class` |
| 确认模式底部预览区 | `preview-result-class` |
| 确认模式预览文字 | `preview-result-text-class` |
| 日历年月标题 | `year-month-class` |
| 日历翻月箭头 | `year-month-arrow-class` |
| 日历星期行容器 | `week-class` |
| 日历星期项 | `week-item-class` |
| 日期单元格 | `day-class` |
| 选中日期 | `day-selected-class` |
| 范围区间中段 | `range-class` |
| 范围首尾标签 | `range-label-class` |

说明：

- 表格未列出的区域（如弹层标题、确定按钮文字、日期附加文字）当前不对外开放样式定制。
- 组件内部用于定位、布局的属性（如位置、尺寸、层级）不允许通过外部样式类覆盖，替换时请勿携带此类属性。

## 注意事项与限制

- 组件不包含固定业务文案。`placeholder`、`title`、首尾标签以及快捷选项文字均需使用者传入，以便自行国际化；仅确认模式的确定、取消按钮文字内置五种语言，无需传入。
- `range` 模式下忽略 `v-model`，请改用 `v-model:range-start`、`v-model:range-end`。
- 范围选择不校验区间内部是否存在禁用日期；若业务要求区间连通，请使用 `min-date`、`max-date` 约束可选范围。
- 底部弹层最高占可用高度的 85%，Android 范围模式固定使用该高度。窄屏范围模式会优先尝试紧凑布局，空间不足时可滚动查看两个日历。
- 使用范围标签插槽时，建议同时提供 `range-start`、`range-end` 两个插槽；只提供其中一个时，另一端不会回退到文案属性，而是显示空标签。若只需要一端自定义、另一端使用文案，请直接使用 `uni-calendar-view`。
- 范围模式下的两个日历初始月份分别为：第一个日历依次取开始日期、结束日期所在月，都为空时取今天所在月；第二个日历优先取结束日期所在月（与开始月相同或结束日期为空时取开始月的下一个月）。之后两者独立翻月。
- 弹层关闭时会卸载内部日历，再次打开时按当前已选日期重新计算初始月份。

默认触发区可通过 `value-class` 定制已选日期、`placeholder-class` 定制占位文字；`result-text-class` 保留原有作用。范围双月按可用空间横排或上下排，内容过高时在弹层内滚动。




### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| range | boolean | false | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否开启日期范围选择 |
| return-type | string | "string" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 返回值类型。string 返回 YYYY-MM-DD 字符串；timestamp 返回毫秒时间戳 |
| range-separator | string | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围模式下首尾日期之间的分隔文字，未设置时按语言自动适配 |
| model-value | string \| number | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 单选值，格式 YYYY-MM-DD 或毫秒时间戳，支持 v-model；range 为 true 时忽略 |
| range-start | string \| number | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围开始日期，格式 YYYY-MM-DD 或毫秒时间戳，支持 v-model:range-start |
| range-end | string \| number | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围结束日期，格式 YYYY-MM-DD 或毫秒时间戳，支持 v-model:range-end |
| placeholder | string | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 未选择日期时的占位文字，组件不提供内置文案 |
| placeholder-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 未选择日期时占位文字的自定义样式类 |
| title | string | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 弹层标题文字，组件不提供内置文案 |
| locale | string | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 语言标识，透传给日历视图 |
| week-start | number | -1 | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 一周起始日，透传给日历视图；-1 表示按语言自动适配 |
| min-date | string | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 可选的最小日期，格式 YYYY-MM-DD，透传给日历视图 |
| max-date | string | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 可选的最大日期，格式 YYYY-MM-DD，透传给日历视图 |
| holidays | string\[\] | \[\] | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 节假日日期列表，格式 YYYY-MM-DD，透传给日历视图 |
| day-extras | CalendarDayExtra\[\] | \[\] | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日期附加文字列表，透传给日历视图 |
| range-start-label | string | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围开始日期上方的标签文字，透传给日历视图 |
| range-end-label | string | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围结束日期上方的标签文字，透传给日历视图 |
| confirm | boolean | false | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否开启确认模式：弹层底部显示已选日期预览（范围模式分别显示开始与结束日期），左上角变为取消、右上角为确定；点击确定才提交选择并关闭弹层，点取消、遮罩、返回键等关闭方式不会提交选择 |
| disabled | boolean | false | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否禁用触发区 |
| pop-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 弹层容器的样式类，作用于弹层根节点 |
| dropdown-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | Web 宽屏下拉面板的 external class，与 pop-class 同时应用 |
| bottom-sheet-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 底部弹层面板的 external class，与 pop-class 同时应用 |
| confirm-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 确认操作容器的 external class，仅 confirm 模式生效 |
| cancel-text-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 取消文字的 external class，仅 confirm 模式生效 |
| confirm-text-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 确定文字的 external class，仅 confirm 模式生效 |
| mask-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 遮罩层的样式类 |
| field-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 默认触发区的样式类，仅在使用默认触发区时生效 |
| value-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 默认触发区已选日期文字的样式类；范围模式作用于首尾日期，不影响占位文字和分隔符 |
| result-text-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 触发区结果文字的兼容样式类，保留同时作用于占位文字的原有行为；已选日期文字推荐使用 valueClass |
| arrow-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 触发区右侧箭头的自定义样式类，仅在使用默认触发区时生效 |
| range-separator-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围模式首尾日期分隔文字的自定义样式类，仅在使用默认触发区时生效 |
| cancel-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 弹层关闭按钮的样式类 |
| preview-result-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 确认模式底部预览结果区域的样式类，仅 confirm 为 true 时生效 |
| preview-result-text-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 确认模式底部预览结果文字的样式类，仅 confirm 为 true 时生效 |
| year-month-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日历年月标题的样式类，透传给日历视图 |
| year-month-arrow-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日历年月切换箭头的样式类，透传给日历视图 |
| week-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日历星期标题行的样式类，透传给日历视图 |
| week-item-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日历星期标题项的样式类，透传给日历视图 |
| day-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日历日期单元格的样式类，透传给日历视图 |
| day-selected-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 日历选中日期的样式类，透传给日历视图 |
| range-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围内中间日期的样式类，透传给日历视图 |
| range-label-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.35; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-calendar-picker&sector=miniprogram>): 5.35; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-calendar-picker&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.35<br/>Vapor: Android: 5.35; iOS: 5.35; HarmonyOS: 5.35<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 范围首尾标签容器的样式类，透传给日历视图 |
| @update:modelValue | Event |   |   | 单选值变化时触发，用于 v-model 双向绑定 |
| @update:rangeStart | Event |   |   | 范围开始日期变化时触发，用于 v-model:range-start 双向绑定 |
| @update:rangeEnd | Event |   |   | 范围结束日期变化时触发，用于 v-model:range-end 双向绑定 |
| @change | Event |   |   | 选择完成时触发；单选模式参数为日期值，范围模式参数为包含 start、end 的对象 |
| @popupopened | Event |   |   | 弹层打开时触发 |
| @popupclosed | Event |   |   | 弹层关闭时触发 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/calendar-picker/calendar-picker.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/calendar-picker/calendar-picker.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/calendar-picker/calendar-picker

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/calendar-picker/calendar-picker

>示例
```vue
<template>
	<!-- 基础用法（单选） -->
	<text class="uni-h4">基础用法（单选）</text>
	<text class="uni-info">点击触发区弹出日历，选择日期后自动关闭弹层。placeholder、title 文案均由使用者传入，组件不含内置文案；本示例不使用任何外部样式类。</text>
	<uni-calendar-picker v-model="data.basicDate" placeholder="请选择日期" title="选择日期" @change="onSingleChange"
		@popupopened="onPopupOpened" @popupclosed="onPopupClosed" />
	<text class="uni-log">单选值：{{ data.basicDate.length > 0 ? data.basicDate : '未选择' }}</text>

	<!-- 自定义样式（单选） -->
	<text class="uni-h4">自定义样式（单选）</text>
	<text class="uni-info">通过 externalClass 定制单选外观：field-class 触发区、result-text-class 结果文字、placeholder-class 占位文字、arrow-class
		右侧箭头、pop-class 弹层、mask-class 遮罩、cancel-class 关闭按钮、day-class 日期、day-selected-class 选中态。</text>
	<uni-calendar-picker v-model="data.styleDate" placeholder="自定义样式" title="自定义样式"
		field-class="custom-field" result-text-class="custom-result-text" placeholder-class="custom-placeholder"
		arrow-class="custom-picker-arrow" pop-class="custom-pop" mask-class="custom-mask" cancel-class="custom-cancel"
		day-class="custom-day" day-selected-class="custom-selected" @change="onSingleChange" />
	<text class="uni-log">单选值：{{ data.styleDate.length > 0 ? data.styleDate : '未选择' }}</text>

	<!-- 时间戳返回值 -->
	<text class="uni-h4">时间戳返回值</text>
	<text class="uni-info">returnType 为 timestamp 时，v-model、update 事件与 change 事件的日期值均为毫秒时间戳；传入值同时支持 YYYY-MM-DD
		字符串和毫秒时间戳。</text>
	<uni-calendar-picker v-model="data.timestampDate" returnType="timestamp" placeholder="请选择日期" title="选择日期"
		@change="onTimestampChange" />
	<text class="uni-log">时间戳：{{ data.timestampDate > 0 ? data.timestampDate.toString() : '未选择' }}</text>

	<!-- 范围选择 -->
	<text class="uni-h4">范围选择</text>
	<text class="uni-info">开启 range 后弹层按可用空间横排或上下排列两个日历，共享同一份区间数据，可在一个日历中依次选择首尾，也可分别在两个日历中选择。开始和结束日期都选中后自动关闭并触发
		change；range-start-label、range-end-label 为首尾日期上方的标签文案；本示例不使用任何外部样式类。</text>
	<uni-calendar-picker range v-model:range-start="data.rangeStart" v-model:range-end="data.rangeEnd"
		placeholder="请选择入住和离店日期" title="选择日期范围" range-start-label="入住" range-end-label="离店"
		@change="onRangeChange" @update:range-start="onRangeStartUpdate" @update:range-end="onRangeEndUpdate" />
	<text class="uni-log">范围：{{ rangeText(data.rangeStart, data.rangeEnd) }}</text>

	<!-- 自定义样式（范围） -->
	<text class="uni-h4">自定义样式（范围）</text>
	<text class="uni-info">范围模式下可继续使用 year-month-class 年月标题、year-month-arrow-class 翻月箭头、week-class 星期行、week-item-class
		星期项、range-class 区间中段、range-label-class 首尾标签、day-selected-class 首尾选中态等外部样式类；首尾选中态铺满整个单元格且不设圆角，由组件内置的首尾单侧圆角与区间中段连成整条。range-separator
		自定义触发区首尾日期之间的分隔文字，range-separator-class 定制其样式。</text>
	<uni-calendar-picker range v-model:range-start="data.styledRangeStart" v-model:range-end="data.styledRangeEnd"
		placeholder="请选择入住和离店日期" title="自定义范围样式" range-start-label="入住" range-end-label="离店"
		range-separator="至" range-separator-class="custom-range-separator"
		year-month-class="custom-year-month" year-month-arrow-class="custom-year-arrow" week-class="custom-week"
		week-item-class="custom-week-item" range-class="custom-range" range-label-class="custom-range-label"
		day-class="custom-day" day-selected-class="custom-range-selected" @change="onRangeChange" />
	<text class="uni-log">范围：{{ rangeText(data.styledRangeStart, data.styledRangeEnd) }}</text>

	<!-- 确认模式（单选） -->
	<text class="uni-h4">确认模式（单选）</text>
	<text class="uni-info">开启 confirm 后，弹层底部显示已选日期预览，左上角为取消、右上角为确定；点击确定才提交选择并关闭弹层，点取消、遮罩、返回键等关闭方式不会提交选择。确定与取消文字内置简体中文、繁体中文、英文、法文、拉丁文五种语言的国际化；本示例不使用任何外部样式类。</text>
	<uni-calendar-picker v-model="data.confirmDate" placeholder="请选择日期" title="选择日期" confirm
		@change="onSingleChange" />
	<text class="uni-log">单选值：{{ data.confirmDate.length > 0 ? data.confirmDate : '未选择' }}</text>

	<!-- 自定义样式（单选 + 确认模式） -->
	<text class="uni-h4">自定义样式（单选 + 确认模式）</text>
	<text class="uni-info">确认模式下可用 preview-result-class 定制底部预览区、preview-result-text-class 定制预览文字，并可同时叠加取消按钮、日期选中态等样式类。</text>
	<uni-calendar-picker v-model="data.styledConfirmDate" placeholder="自定义确认样式" title="自定义确认样式" confirm
		preview-result-class="custom-preview" preview-result-text-class="custom-preview-text"
		cancel-class="custom-cancel" day-selected-class="custom-selected" @change="onSingleChange" />
	<text class="uni-log">单选值：{{ data.styledConfirmDate.length > 0 ? data.styledConfirmDate : '未选择' }}</text>

	<!-- 确认模式（范围） -->
	<text class="uni-h4">确认模式（范围）</text>
	<text class="uni-info">范围模式下开启 confirm，底部预览区分别显示开始与结束日期，点击确定才提交区间；本示例不使用任何外部样式类。</text>
	<uni-calendar-picker range v-model:range-start="data.confirmStart" v-model:range-end="data.confirmEnd"
		placeholder="请选择入住和离店日期" title="选择日期范围" confirm @change="onRangeChange" />
	<text class="uni-log">范围：{{ rangeText(data.confirmStart, data.confirmEnd) }}</text>

	<!-- 自定义样式（范围 + 确认模式） -->
	<text class="uni-h4">自定义样式（范围 + 确认模式）</text>
	<text class="uni-info">范围与确认模式可组合使用全部样式类：预览区、首尾标签、区间中段、选中态等可一起定制。</text>
	<uni-calendar-picker range v-model:range-start="data.styledConfirmStart" v-model:range-end="data.styledConfirmEnd"
		placeholder="请选择入住和离店日期" title="自定义确认范围" confirm range-start-label="入住" range-end-label="离店"
		preview-result-class="custom-preview" preview-result-text-class="custom-preview-text"
		range-class="custom-range" range-label-class="custom-range-label" day-selected-class="custom-range-selected"
		@change="onRangeChange" />
	<text class="uni-log">范围：{{ rangeText(data.styledConfirmStart, data.styledConfirmEnd) }}</text>

	<!-- 范围首尾标签插槽 -->
	<text class="uni-h4">范围首尾标签插槽</text>
	<text class="uni-info">通过 range-start、range-end 插槽自定义首尾日期上方的标签内容，插槽参数包含 date、start、end；插槽优先于
		range-start-label、range-end-label 文案。</text>
	<uni-calendar-picker range v-model:range-start="data.slotRangeStart" v-model:range-end="data.slotRangeEnd"
		placeholder="请选择日期范围" title="自定义首尾标签" @change="onRangeChange">
		<template #range-start="slotProps">
			<text flatten class="custom-range-slot custom-range-slot-start">{{ slotProps.date.length > 0 ? '入住' : '' }}</text>
		</template>
		<template #range-end="slotProps">
			<text flatten class="custom-range-slot custom-range-slot-end">{{ slotProps.date.length > 0 ? '离店' : '' }}</text>
		</template>
	</uni-calendar-picker>
	<text class="uni-log">范围：{{ rangeText(data.slotRangeStart, data.slotRangeEnd) }}</text>

	<!-- 快捷选择（标题插槽） -->
	<text class="uni-h4">快捷选择（标题插槽）</text>
	<text class="uni-info">通过 title 插槽可在弹层顶部放置快捷选项。示例提供近 7 天、近 30 天、近 90 天、近 365 天、本周、本月、本季度、本年，点击后更新区间并关闭弹层。</text>
	<uni-calendar-picker ref="quickPickerRef" range v-model:range-start="data.quickStart"
		v-model:range-end="data.quickEnd" placeholder="请选择日期范围" @change="onRangeChange">
		<template #title>
			<scroll-view class="quick-scroll" direction="horizontal" :show-scrollbar="false">
				<view class="quick-row">
					<text v-for="(item, index) in quickOptions" :key="index" class="quick-item"
						@click="onQuickSelect(item.key)">{{ item.label }}</text>
				</view>
			</scroll-view>
		</template>
	</uni-calendar-picker>
	<text class="uni-log">范围：{{ rangeText(data.quickStart, data.quickEnd) }}</text>

	<!-- 可选范围、节假日与附加文字 -->
	<text class="uni-h4">可选范围、节假日与附加文字</text>
	<text class="uni-info">min-date、max-date 限制可选范围；holidays 高亮节假日；day-extras 在日期上下方显示附加文字；locale、week-start
		透传给日历，示例指定英文与周一开始。</text>
	<uni-calendar-picker range v-model:range-start="data.limitedStart" v-model:range-end="data.limitedEnd"
		placeholder="请选择日期范围" title="可选范围与节假日" :min-date="minDate" :max-date="maxDate"
		:holidays="holidays" :day-extras="dayExtras" locale="en" :week-start="1" @change="onRangeChange" />
	<text class="uni-log">范围：{{ rangeText(data.limitedStart, data.limitedEnd) }}</text>

	<!-- 禁用 -->
	<text class="uni-h4">禁用</text>
	<text class="uni-info">disabled 禁用触发区，点击不会打开弹层。</text>
	<uni-calendar-picker v-model="data.disabledDate" placeholder="禁用状态" title="禁用状态" disabled />
	<text class="uni-log">禁用值：{{ data.disabledDate.length > 0 ? data.disabledDate : '未选择' }}</text>

	<!-- 默认触发区插槽 -->
	<text class="uni-h4">默认触发区插槽</text>
	<text class="uni-info">default 插槽可完全自定义触发区，插槽参数包含 start、end、text。</text>
	<uni-calendar-picker range v-model:range-start="data.customStart" v-model:range-end="data.customEnd"
		@change="onRangeChange">
		<template #default="slotProps">
			<view class="custom-trigger" flatten>
				<text class="custom-trigger-label" flatten>日期范围</text>
				<text class="custom-trigger-text">{{ slotProps.text.length > 0 ? slotProps.text : '点击选择' }}</text>
			</view>
		</template>
	</uni-calendar-picker>
	<text class="uni-log">范围：{{ rangeText(data.customStart, data.customEnd) }}</text>

	<!-- 组件方法 -->
	<text class="uni-h4">组件方法</text>
	<text class="uni-info">通过 ref 调用 open、close、clearRange 方法。</text>
	<view class="button-row">
		<button class="demo-btn" size="mini" @click="onOpenPicker">打开弹层</button>
		<button class="demo-btn" size="mini" @click="onClosePicker">关闭弹层</button>
		<button class="demo-btn" size="mini" @click="onClearPickerRange">清空范围</button>
	</view>
	<uni-calendar-picker ref="methodPickerRef" range v-model:range-start="data.methodStart"
		v-model:range-end="data.methodEnd" placeholder="请选择日期范围" title="组件方法" />
	<text class="uni-log">范围：{{ rangeText(data.methodStart, data.methodEnd) }}</text>

	<!-- 事件日志 -->
	<text class="uni-h4">事件日志</text>
	<text class="uni-log">{{ data.lastEvent }}</text>
</template>

<script setup lang="ts">
	type CalendarDayExtra = {
		date : string
		top ?: string
		bottom ?: string
	}

	type CalendarRange = {
		start : string
		end : string
	}

	type QuickOption = {
		label : string
		key : string
	}

	type Data = {
		basicDate : string
		styleDate : string
		timestampDate : number
		rangeStart : string
		rangeEnd : string
		styledRangeStart : string
		styledRangeEnd : string
		confirmDate : string
		styledConfirmDate : string
		confirmStart : string
		confirmEnd : string
		styledConfirmStart : string
		styledConfirmEnd : string
		slotRangeStart : string
		slotRangeEnd : string
		quickStart : string
		quickEnd : string
		limitedStart : string
		limitedEnd : string
		disabledDate : string
		customStart : string
		customEnd : string
		methodStart : string
		methodEnd : string
		lastEvent : string
	}

	function padZero(value : number) : string {
		return value < 10 ? '0' + value.toString() : value.toString()
	}

	function formatDate(date : Date) : string {
		return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())}`
	}

	function addDays(date : Date, offset : number) : Date {
		return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)
	}

	const today = new Date()
	const todayText = formatDate(today)
	const minDate = todayText
	const maxDate = formatDate(addDays(today, 60))

	const holidays : string[] = [
		formatDate(addDays(today, 10)),
		formatDate(addDays(today, 20))
	]

	const dayExtras : CalendarDayExtra[] = [
		{ date: formatDate(addDays(today, 3)), top: '特价', bottom: '¥299' },
		{ date: formatDate(addDays(today, 4)), bottom: '¥399' }
	]

	const quickOptions : QuickOption[] = [
		{ label: '近7天', key: 'last7' },
		{ label: '近30天', key: 'last30' },
		{ label: '近90天', key: 'last90' },
		{ label: '近365天', key: 'last365' },
		{ label: '本周', key: 'week' },
		{ label: '本月', key: 'month' },
		{ label: '本季度', key: 'quarter' },
		{ label: '本年', key: 'year' }
	]

	const data = reactive<Data>({
		basicDate: '',
		styleDate: '',
		timestampDate: 0,
		rangeStart: '',
		rangeEnd: '',
		styledRangeStart: '',
		styledRangeEnd: '',
		confirmDate: '',
		styledConfirmDate: '',
		confirmStart: '',
		confirmEnd: '',
		styledConfirmStart: '',
		styledConfirmEnd: '',
		slotRangeStart: '',
		slotRangeEnd: '',
		quickStart: '',
		quickEnd: '',
		limitedStart: '',
		limitedEnd: '',
		disabledDate: '',
		customStart: '',
		customEnd: '',
		methodStart: '',
		methodEnd: '',
		lastEvent: '暂无事件'
	})

	const quickPickerRef = ref<CallEasyMethodComponentPublicInstance | null>(null)
	const methodPickerRef = ref<CallEasyMethodComponentPublicInstance | null>(null)

	function rangeText(start : string, end : string) : string {
		const startText = start.length > 0 ? start : '未选择'
		const endText = end.length > 0 ? end : '未选择'
		return `${startText} ~ ${endText}`
	}

	function logEvent(text : string) {
		data.lastEvent = text
	}

	function onSingleChange(value : any) {
		logEvent(`change：${value as string}`)
	}

	function onTimestampChange(value : any) {
		logEvent(`change：${value as number}`)
	}

	function onRangeChange(value : any) {
		const range = value as CalendarRange
		logEvent(`change：${range.start} ~ ${range.end}`)
	}

	function onRangeStartUpdate(date : string) {
		logEvent(`update:range-start：${date.length > 0 ? date : '空'}`)
	}

	function onRangeEndUpdate(date : string) {
		logEvent(`update:range-end：${date.length > 0 ? date : '空'}`)
	}

	function onPopupOpened() {
		logEvent('popupopened')
	}

	function onPopupClosed() {
		logEvent('popupclosed')
	}

	function onQuickSelect(key : string) {
		let start = today
		let end = today
		if (key == 'last7') {
			start = addDays(today, -6)
		} else if (key == 'last30') {
			start = addDays(today, -29)
		} else if (key == 'last90') {
			start = addDays(today, -89)
		} else if (key == 'last365') {
			start = addDays(today, -364)
		} else if (key == 'week') {
			const day = today.getDay()
			const diff = (day + 6) % 7
			start = addDays(today, -diff)
			end = addDays(start, 6)
		} else if (key == 'month') {
			start = new Date(today.getFullYear(), today.getMonth(), 1)
			end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
		} else if (key == 'quarter') {
			const quarterStartMonth = Math.floor(today.getMonth() / 3) * 3
			start = new Date(today.getFullYear(), quarterStartMonth, 1)
			end = new Date(today.getFullYear(), quarterStartMonth + 3, 0)
		} else if (key == 'year') {
			start = new Date(today.getFullYear(), 0, 1)
			end = new Date(today.getFullYear(), 11, 31)
		}
		data.quickStart = formatDate(start)
		data.quickEnd = formatDate(end)
		logEvent(`快捷选择：${data.quickStart} ~ ${data.quickEnd}`)
		quickPickerRef.value?.close()
	}

	function onOpenPicker() {
		methodPickerRef.value?.open()
	}

	function onClosePicker() {
		methodPickerRef.value?.close()
	}

	function onClearPickerRange() {
		methodPickerRef.value?.clearRange()
		logEvent('clearRange')
	}

	defineExpose({
		data
	})
</script>

<style>
  @import '../../../common/uni-ui-common.css';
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

	/* 快捷选择标题插槽：横向滚动 */
	.quick-scroll {
		flex: 1;
		min-width: 0;
		flex-direction: row;
		overflow: hidden;
	}

	.quick-row {
		flex-direction: row;
		flex-wrap: nowrap;
		align-items: center;
		height: 44px;
	}

	.quick-item {
		flex-shrink: 0;
		color: var(--uni-text, #000000);
		margin-right: 8px;
		padding: 6px 12px;
		border-radius: var(--uni-field-border-radius, 5px);
		font-size: 14px;
		background-color: var(--uni-button-fill, #f8f8f8);
	}

	/* #ifdef WEB */
	.quick-item {
		cursor: pointer;
	}

	.custom-trigger {
		cursor: pointer;
	}
	/* #endif */

	/* 范围首尾标签插槽 */
	.custom-range-slot {
		width: 100%;
		height: 14px;
		line-height: 14px;
		font-size: 10px;
		text-align: center;
		color: #ffffff;
	}

	.custom-range-slot-start {
		color: #ffffff;
	}

	.custom-range-slot-end {
		color: #ffffff;
	}

	/* 默认触发区插槽 */
	.custom-trigger {
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		min-height: var(--uni-field-min-height, 32px);
		padding: 0px var(--uni-field-padding-left, 8px);
		box-sizing: border-box;
		border-width: 1px;
		border-style: solid;
		border-color: var(--uni-primary-color, #007aff);
		border-radius: var(--uni-field-border-radius, 5px);
		background-color: var(--uni-secondary-bg, #f2f2f7);
	}

	.custom-trigger-label {
		font-size: 14px;
		color: var(--uni-secondary-text, rgba(60, 60, 67, 0.8));
	}

	.custom-trigger-text {
		flex: 1;
		min-width: 0;
		margin-left: 8px;
		text-align: right;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		font-size: 14px;
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
	}

	/* externalClass 自定义样式（范围） */
	.custom-year-month {
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
	}

	.custom-year-arrow {
		color: var(--uni-primary-color, #007aff);
	}

	.custom-range-separator {
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
	}

	.custom-week {
		border-radius: var(--uni-field-border-radius, 5px);
		background-color: var(--uni-secondary-bg, #f2f2f7);
	}

	.custom-week-item {
		color: var(--uni-primary-color, #007aff);
	}

	.custom-range {
		background-color: rgba(0, 122, 255, 0.16);
	}

	/* 范围首尾选中态：整格铺满、不加圆角，交给组件内置的首尾单侧圆角，与 range-class 连成整条 */
	.custom-range-selected {
		background-color: var(--uni-primary-color, #007aff);
	}

	.custom-range-label {
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
	}

	/* 确认模式预览区自定义样式 */
	.custom-preview {
		background-color: var(--uni-modal-secondary-bg, #f2f2f7);
		border-top-color: var(--uni-separator, #e7e7e8);
	}

	.custom-preview-text {
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
	}

	/* externalClass 自定义样式（单选） */
	.custom-field {
		border-color: var(--uni-primary-color, #007aff);
		border-radius: var(--uni-field-border-radius, 5px);
	}

	.custom-result-text {
		color: var(--uni-primary-color, #007aff);
		font-weight: bold;
	}

	.custom-placeholder {
		color: var(--uni-placeholder-text, rgba(60, 60, 67, 0.3));
	}

	.custom-picker-arrow {
		color: var(--uni-primary-color, #007aff);
	}

	.custom-pop {
		border-color: var(--uni-primary-color, #007aff);
	}

	.custom-mask {
		background-color: var(--uni-sheet-overlay, rgba(0, 0, 0, 0.55));
	}

	.custom-cancel {
		padding-left: 12px;
		padding-right: 12px;
	}

	.custom-selected {
		background-color: var(--uni-primary-color, #007aff);
		border-radius: var(--uni-field-border-radius, 5px);
	}

	.custom-day {
		font-weight: 500;
	}

	/* #ifdef WEB */
	.quick-item:hover {
		background-color: var(--uni-hover-bg, rgba(0, 0, 0, 0.04));
	}
	/* #endif */
	@media (prefers-color-scheme: dark) {
		.custom-range {
			background-color: rgba(64, 156, 255, 0.36);
		}

		.quick-item { color: var(--uni-text, #d1d1d1); }
		.quick-item { background-color: var(--uni-button-fill, #343434); }
		.custom-trigger, .custom-field, .custom-pop { border-color: var(--uni-primary-color, #409cff); }
		.custom-trigger, .custom-week { background-color: var(--uni-secondary-bg, #222222); }
		.custom-trigger-label { color: var(--uni-secondary-text, rgba(255, 255, 255, 0.6)); }
		.custom-trigger-text, .custom-year-month, .custom-year-arrow, .custom-range-separator, .custom-week-item, .custom-range-label, .custom-preview-text, .custom-result-text, .custom-picker-arrow { color: var(--uni-primary-color, #409cff); }
		.custom-range-selected, .custom-selected { background-color: var(--uni-primary-color, #409cff); }
		.custom-preview { background-color: var(--uni-modal-secondary-bg, #333333); }
		.custom-preview { border-top-color: var(--uni-separator, #38383b); }
		.custom-placeholder { color: var(--uni-placeholder-text, rgba(255, 255, 255, 0.35)); }
		/* #ifdef WEB */
		.quick-item:hover { background-color: var(--uni-hover-bg, rgba(255, 255, 255, 0.06)); }
		/* #endif */
	}

</style>

```

:::


