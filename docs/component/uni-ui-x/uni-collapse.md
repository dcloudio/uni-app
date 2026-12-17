---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-collapse-x
---

## uni-collapse

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-collapse>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-collapse-x/components/uni-collapse>)


折叠面板组件

> 本 Component 是 uni ext component，需下载插件：[uni-collapse](https://ext.dcloud.net.cn/plugin?id=27899)


# uni-collapse 折叠面板组件

## 用途和场景

折叠面板用于在有限空间内分组展示内容，点击标题展开或收起对应内容区。常用于分组导航等场景。

组件包含两个部分：

- `uni-collapse`：父容器，负责手风琴互斥逻辑。
- `uni-collapse-item`：子面板，包含顶部标题栏和通过默认插槽传入的内容区。

## 使用方式（职责分工）

- 组件内部负责：标题栏与内容区的基础布局、展开/收起状态与过渡动画、手风琴互斥（`accordion`）、禁用态、右侧箭头绘制，以及 web 端的鼠标光标、键盘聚焦与 Enter/Space 切换。
- 使用者负责：
  - 通过 `title` 传入标题文字，或通过 `title` 具名插槽完全自定义标题区域（插槽参数为 `open`、`disabled`）。
  - 通过默认插槽传入内容区。
  - 需要受控时传入 `open`，并监听 `change` 同步状态。
  - 通过外部样式类定制标题区、内容外层和箭头的外观。
  - 通过组件 ref 调用 `openCollapse`、`openOrClose` 控制展开状态。

## 基本用法

```html
<uni-collapse :accordion="true">
  <uni-collapse-item title="标题 1" :open="true">
    <view><text>内容 1</text></view>
  </uni-collapse-item>
  <uni-collapse-item title="标题 2">
    <view><text>内容 2</text></view>
  </uni-collapse-item>
  <uni-collapse-item title="禁用项" :disabled="true">
    <view><text>内容 3</text></view>
  </uni-collapse-item>
</uni-collapse>
```

`accordion` 为 `true` 时同一时间只保留一个展开项；设为 `false` 可同时展开多个。

## 自定义标题

标题区域支持通过外部样式类定制：

- `title-wrap-class`：标题行容器，可覆盖背景等容器样式。
- `title-class`：标题文字基础样式。
- `title-open-class`：展开态叠加到标题文字的样式。组件默认用透明度区分状态，便于外部继续覆盖颜色。
- `title-disabled-class`：禁用态叠加到标题文字的样式。展开态与禁用态同时存在时，以禁用态为准。
- `content-wrap-class`：内容外层容器，可覆盖背景等容器样式。
- `arrow-class`：右侧箭头样式。箭头由一个 view 的两条直角边框旋转而成，可覆盖尺寸、边框粗细与颜色。
- `arrow-open-class`、`arrow-disabled-class`：箭头展开态、禁用态样式。

```html
<uni-collapse-item
  title="自定义样式"
  title-wrap-class="my-title-wrap-class"
  title-class="my-title-class"
  title-open-class="my-title-open-class"
  content-wrap-class="my-content-wrap-class"
  arrow-class="my-arrow-class"
  arrow-open-class="my-arrow-open-class"
>
  <view><text>内容区域</text></view>
</uni-collapse-item>
```

如果希望完全替换默认的标题与箭头结构，可使用 `title` 具名插槽：

```html
<uni-collapse-item>
  <template #title="{ open, disabled }">
    <view class="custom-title">
      <view class="custom-title-icon"></view>
      <text class="custom-title-text">{{ open ? '已展开' : '未展开' }}</text>
    </view>
  </template>
  <view><text>自定义标题内容</text></view>
</uni-collapse-item>
```

## 受控与调用组件方法

```html
<uni-collapse-item ref="itemRef" title="受控面板" :open="opened" @change="onChange" />

<script setup lang="ts">
  const itemRef = ref<CallEasyMethodComponentPublicInstance | null>(null)
  const opened = ref(false)

  function onChange(open : boolean) {
    opened.value = open
  }

  function expand() {
    itemRef.value?.openCollapse(true)
  }
</script>
```

`openCollapse` 会遵循 `disabled` 与手风琴逻辑并触发 `change`；`openOrClose` 仅直接切换内容显示状态，不做上述判断。

## 注意事项

- 默认标题、内容区背景为白色、文字为深色，组件已做暗黑适配：暗黑下背景改为深灰、文字与箭头改为浅色。若通过外部样式类接管颜色，请注意在暗黑下同样可读。
- 内容区使用 `max-height` 过渡，内容高度超过 2000px 时会被截断，超长内容建议放入固定高度滚动容器。
- 本组件在 Android 上需 HBuilderX 5.09+。低版本上箭头在“变颜色 + 旋转”同时发生时，Android 端会消失。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.07 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| accordion | boolean | true | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否开启手风琴模式，开启后同一时间仅允许一个子项展开 |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/collapse/collapse.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/collapse/collapse.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/collapse/collapse

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/collapse/collapse

>示例
```vue
<template>
  <!-- 该页面不进行暗黑适配 -->
  <scroll-view class="page">
    <view class="section">
      <text class="section-title">手风琴模式</text>
      <uni-collapse :accordion="true">
        <uni-collapse-item title="面板 A（默认展开）" :open="data.enableOpen" @change="onPanelAChange">
          <view class="content-box" @click="onPanelAClick">
            <text class="content-text">手风琴模式下，同时只会保持一个面板展开。点击当前标题会自动收起其他面板。</text>
          </view>
        </uni-collapse-item>
        <uni-collapse-item title="面板 B" @change="onPanelBChange">
          <view id="panel-b" class="content-box">
            <text class="content-text">当前项展开时，其他已展开的项会自动收起。这里用于验证切换动画和事件回调。</text>
          </view>
        </uni-collapse-item>
        <uni-collapse-item title="禁用项" :disabled="true">
          <view class="content-box">
            <text class="content-text">禁用状态下不会响应点击，也不会触发展开或收起。</text>
          </view>
        </uni-collapse-item>
      </uni-collapse>
    </view>

    <view class="section">
      <text class="section-title">普通模式-可同时展开的分组折叠列表</text>
      <uni-collapse :accordion="false">
        <uni-collapse-item v-for="(group, index) in categoryGroups" :key="group.title" :title="group.title" @change="onCategoryChange(group.title, $event as boolean)">
          <view class="category-list">
            <view v-for="(item, itemIndex) in group.items" :key="item.title" class="category-list-item"
              :class="{'category-list-item--last': itemIndex == group.items.length - 1}">
              <text class="category-list-text">{{ item.title }}</text>
              <view class="category-list-arrow"></view>
            </view>
          </view>
        </uni-collapse-item>
      </uni-collapse>
    </view>

    <view class="section">
      <text class="section-title">externalClass 示例</text>
      <uni-collapse :accordion="false">
        <uni-collapse-item title="自定义标题文字" title-class="demo-title-emphasis">
          <view class="content-box">
            <text class="content-text">通过 title-class 可以覆盖 title 属性对应 text 组件的样式。</text>
          </view>
        </uni-collapse-item>
        <uni-collapse-item title="自定义箭头样式" arrow-class="demo-arrow-large">
          <view class="content-box">
            <text class="content-text">通过 arrow-class 可以覆盖默认箭头 view 的尺寸、边框粗细和颜色。</text>
          </view>
        </uni-collapse-item>
        <uni-collapse-item title="同时自定义标题和箭头" title-class="demo-title-accent" arrow-class="demo-arrow-accent">
          <view class="content-box">
            <text class="content-text">title-class 和 arrow-class 可以组合使用。</text>
          </view>
        </uni-collapse-item>
      </uni-collapse>
    </view>

    <view class="section">
      <text class="section-title">具名插槽标题</text>
      <uni-collapse :accordion="false">
        <uni-collapse-item>
          <template #title="{ open, disabled }">
            <view class="slot-title-wrap">
              <view class="slot-title-icon" :class="{'slot-title-icon--open': open, 'slot-title-icon--disabled': disabled}"></view>
              <text class="slot-title-text" :class="{'slot-title-text--open': open, 'slot-title-text--disabled': disabled}">消息中心</text>
              <text class="slot-title-badge" :class="{'slot-title-badge--open': open}">{{ open ? 'OPEN' : 'CLOSE' }}</text>
            </view>
          </template>
          <view class="content-box">
            <text class="content-text">通过 #title 可以自定义标题区域结构，例如在文字前增加图标、状态徽标和辅助说明。</text>
          </view>
        </uni-collapse-item>
        <uni-collapse-item>
          <template #title="{ open }">
            <view class="slot-title-wrap">
              <view class="slot-title-icon slot-title-icon--secondary" :class="{'slot-title-icon--open': open}"></view>
              <text class="slot-title-text" :class="{'slot-title-text--open': open}">设置中心</text>
              <text class="slot-title-note">{{ open ? '当前已展开' : '点击展开配置项' }}</text>
            </view>
          </template>
          <view class="content-box">
            <text class="content-text">具名插槽会透出 open 和 disabled 状态，方便你在标题区域里联动样式。</text>
          </view>
        </uni-collapse-item>
      </uni-collapse>
    </view>

    <view class="section section-dark">
      <text class="section-title section-title-dark">暗黑模式 externalClass 示例</text>
      <view class="dark-tip">
        <text class="dark-tip-text">这个示例通过给 uni-collapse-item 传入 class 和 externalClass，分别定制内容区和标题区样式。</text>
      </view>
      <uni-collapse :accordion="false">
        <uni-collapse-item class="dark-collapse-item" title="暗色标题 A" :open="true" title-wrap-class="dark-title-wrap" title-class="dark-title-text" title-open-class="dark-title-text-open" content-wrap-class="dark-content-wrap" arrow-class="dark-arrow" arrow-open-class="dark-arrow-open">
          <view class="content-box dark-content-box">
            <text class="content-text dark-content-text">组件根节点通过 class 统一接入暗色卡片样式，标题背景、默认文字、展开态文字和箭头颜色通过 externalClass 传入。</text>
          </view>
        </uni-collapse-item>
        <uni-collapse-item class="dark-collapse-item dark-collapse-item-strong" title="暗色标题 B" title-wrap-class="dark-title-wrap-strong" title-class="dark-title-text-strong" title-open-class="dark-title-text-open" content-wrap-class="dark-content-wrap" arrow-class="dark-arrow-strong" arrow-open-class="dark-arrow-open">
          <view class="content-box dark-content-box">
            <text class="content-text dark-content-text">你也可以继续组合不同的根容器 class、标题字重、箭头粗细和激活色样式。</text>
          </view>
        </uni-collapse-item>
        <uni-collapse-item class="dark-collapse-item dark-collapse-item-muted" title="暗色禁用项" :disabled="true" title-wrap-class="dark-title-wrap-muted" title-class="dark-title-text" title-disabled-class="dark-title-text-disabled" content-wrap-class="dark-content-wrap-muted" arrow-class="dark-arrow" arrow-disabled-class="dark-arrow-disabled">
          <view class="content-box dark-content-box dark-content-box-muted">
            <text class="content-text dark-content-text">禁用态默认通过透明度表达状态，外部依然可以继续指定禁用态文字和箭头颜色。</text>
          </view>
        </uni-collapse-item>
      </uni-collapse>
    </view>

    <view class="log-section">
      <text class="log-title">最近事件</text>
      <text class="log-text">{{ data.lastEvent }}</text>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
  type CategoryItem = {
    title : string
  }

  type CategoryGroup = {
    title : string,
    items : CategoryItem[]
  }

  const categoryGroups : CategoryGroup[] = [
    {
      title: '分类1',
      items: [
        { title: '分类1-item1' },
        { title: '分类1-item2' },
        { title: '分类1-item3' }
      ]
    },
    {
      title: '分类2',
      items: [
        { title: '分类2-item1' },
        { title: '分类2-item2' },
        { title: '分类2-item3' }
      ]
    },
    {
      title: '分类3',
      items: [
        { title: '分类3-item1' },
        { title: '分类3-item2' },
        { title: '分类3-item3' }
      ]
    }
  ]

  type Data = {
    lastEvent: string,
    enableOpen: boolean
  }

  const data = reactive<Data>({
    lastEvent: '暂无交互',
    enableOpen: true
  })

  function updateEvent(panel : string, open : boolean) {
    const stateText = open ? '展开' : '收起'
    const message = `${panel}${stateText}`
    data.lastEvent = message
    console.log(`[collapse] ${message}`)
  }

  function onPanelAChange(open : boolean) {
    updateEvent('面板 A ', open)
  }

  function onPanelBChange(open : boolean) {
    updateEvent('面板 B ', open)
  }

  function onCategoryChange(title : string, open : boolean) {
    updateEvent(`${title} `, open)
  }

  const onPanelAClick = () => {
    console.log('onPanelAClick')
  }

  defineExpose({
    data,
    onPanelAClick
  })
</script>

<style>
  .page {
    flex: 1;
    padding: 12px;
  }

  .section {
    margin-bottom: 12px;
    border-radius: 8px;
    overflow: hidden;
    background-color: var(--list-background-color, #ffffff);
  }

  .section-title {
    padding: 12px;
    font-size: 14px;
    color: var(--text-color, #333333);
    font-weight: 500;
  }

  .content-box {
    padding: 12px;
    background-color: var(--active-background-color, #f8fafc);
  }

  .content-text {
    font-size: 13px;
    color: var(--text-color, #475569);
    opacity: 0.78;
    line-height: 20px;
  }

  .category-list {
    background-color: var(--active-background-color, #f8fafc);
  }

  .category-list-item {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 12px 18px;
    border-bottom-width: 1px;
    border-bottom-style: solid;
    border-bottom-color: var(--border-color, #e2e8f0);
  }

  .category-list-item--last {
    border-bottom-width: 0px;
  }

  .category-list-text {
    flex: 1;
    font-size: 13px;
    color: var(--text-color, #334155);
    line-height: 20px;
  }

  .category-list-arrow {
    width: 8px;
    height: 8px;
    margin-left: 12px;
    transform: rotate(-45deg);
    border-right-width: 1px;
    border-right-style: solid;
    border-right-color: var(--arrow-color, #94a3b8);
    border-bottom-width: 1px;
    border-bottom-style: solid;
    border-bottom-color: var(--arrow-color, #94a3b8);
  }

  .demo-title-emphasis {
    font-size: 16px;
    font-weight: 700;
  }

  .demo-title-accent {
    font-size: 15px;
    font-weight: 700;
    color: #0f766e;
  }

  .demo-arrow-large {
    width: 12px;
    height: 12px;
    border-right-width: 2px;
    border-bottom-width: 2px;
  }

  .demo-arrow-accent {
    border-right-color: #0f766e;
    border-bottom-color: #0f766e;
    border-right-width: 2px;
    border-bottom-width: 2px;
  }

  .slot-title-wrap {
    flex: 1;
    flex-direction: row;
    align-items: center;
  }

  .slot-title-icon {
    width: 10px;
    height: 10px;
    border-radius: 5px;
    margin-right: 10px;
    background-color: #94a3b8;
  }

  .slot-title-icon--secondary {
    background-color: #c084fc;
  }

  .slot-title-icon--open {
    background-color: #2563eb;
  }

  .slot-title-icon--disabled {
    background-color: #cbd5e1;
  }

  .slot-title-text {
    flex: 1;
    font-size: 14px;
    color: var(--text-color, #1f2937);
    font-weight: 600;
  }

  .slot-title-text--open {
    color: #2563eb;
  }

  .slot-title-text--disabled {
    color: #94a3b8;
  }

  .slot-title-badge {
    padding: 4px 8px;
    border-radius: 10px;
    background-color: #e2e8f0;
    font-size: 11px;
    color: #475569;
  }

  .slot-title-badge--open {
    background-color: #dbeafe;
    color: #1d4ed8;
  }

  .slot-title-note {
    font-size: 12px;
    color: #64748b;
  }

  .section-dark {
    background-color: #111827;
  }

  .section-title-dark {
    color: #e5e7eb;
  }

  .dark-collapse-item {
    background-color: #111827;
  }

  .dark-collapse-item-strong {
    background-color: #0f172a;
  }

  .dark-collapse-item-muted {
    background-color: #101826;
  }

  .dark-tip {
    padding: 0px 12px 12px 12px;
  }

  .dark-tip-text {
    font-size: 12px;
    color: #9ca3af;
    line-height: 18px;
  }

  .dark-content-box {
    background-color: #1f2937;
  }

  .dark-content-wrap {
    background-color: #1f2937;
  }

  .dark-content-text {
    color: #cbd5e1;
  }

  .dark-content-box-muted {
    background-color: #182333;
  }

  .dark-content-wrap-muted {
    background-color: #182333;
  }

  .dark-title-wrap {
    background-color: #111827;
  }

  .dark-title-wrap-strong {
    background-color: #0f172a;
  }

  .dark-title-wrap-muted {
    background-color: #101826;
  }

  .dark-title-text {
    color: #f8fafc;
  }

  .dark-title-text-strong {
    font-size: 15px;
    font-weight: 700;
    color: #e2e8f0;
  }

  .dark-title-text-open {
    color: #60a5fa;
  }

  .dark-title-text-disabled {
    color: #94a3b8;
  }

  .dark-arrow {
    border-right-color: #cbd5e1;
    border-bottom-color: #cbd5e1;
  }

  .dark-arrow-strong {
    border-right-color: #cbd5e1;
    border-bottom-color: #cbd5e1;
    border-right-width: 2px;
    border-bottom-width: 2px;
  }

  .dark-arrow-open {
    border-right-color: #60a5fa;
    border-bottom-color: #60a5fa;
  }

  .dark-arrow-disabled {
    border-right-color: #94a3b8;
    border-bottom-color: #94a3b8;
  }

  .log-section {
    padding: 12px;
    border-radius: 8px;
    background-color: var(--list-background-color, #ffffff);
  }

  .log-title {
    font-size: 13px;
    color: var(--text-color, #333333);
    font-weight: 500;
    margin-bottom: 8px;
  }

  .log-text {
    font-size: 13px;
    color: #2563eb;
  }
</style>

```

:::




## uni-collapse-item

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-collapse-item>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-collapse-x/components/uni-collapse-item>)


折叠面板子项组件

> 本 Component 是 uni ext component，需下载插件：[uni-collapse-item](https://ext.dcloud.net.cn/plugin?id=27899)



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.07 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| title | string | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 折叠项标题文字 |
| open | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否默认展开 |
| disabled | boolean | false | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 是否禁用，禁用后点击标题不会展开或收起 |
| title-wrap-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 标题行（整行容器）的样式类 |
| title-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 标题文字的基础样式类 |
| title-open-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 展开状态下叠加到标题文字的样式类 |
| title-disabled-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 禁用状态下叠加到标题文字的样式类 |
| content-wrap-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 内容外层容器的样式类 |
| arrow-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 箭头图标的基础样式类 |
| arrow-open-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 展开状态下叠加到箭头图标的样式类 |
| arrow-disabled-class | string([string.ClassString](/uts/data-type.md#ide-string)) | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-collapse-item&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-collapse-item&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 禁用状态下叠加到箭头图标的样式类 |
| @change | Event |   |   | 面板展开状态变化时触发 |












