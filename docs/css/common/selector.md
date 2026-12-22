## 选择器 @selector

App 平台支持的 CSS 选择器比 Web 少。编写跨平台样式时，建议优先使用类选择器（如 `.title`）。

uni-app x 还引入了小程序规范中的 `page` 选择器，用于选中页面根节点。**所有平台均支持 `page`**。

::: details 为什么 App 平台支持的选择器比 Web 少？
选择器的支持范围取决于开发进度、渲染性能、运行时体积以及 AI 辅助开发的便利性。支持过多的选择器会增加 CSS 优先级计算的复杂度，影响性能，也容易让 AI 误判样式的优先级。使用简单的类选择器可能需要多写几行代码，但更便于 AI 生成代码和排查样式问题。
:::

| 名称 | 示例 | 运行环境 | Web | Android | iOS | HarmonyOS | 描述 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 通配选择器 | * {} | uni-app x | 4.0 | x | x | x |  |
| 类选择器 | .class {} | uni-app x | 4.0 | 3.9 | 4.11 | 4.61 |  |
| 元素选择器 | [tag] {} | uni-app x | 4.0 | x | x | x | App平台蒸汽模式支持page选择器 |
| ID 选择器 | #[id] {} | uni-app x | 4.0 | x | x | x |  |
| 属性选择器 | [attr] {} | uni-app x | 4.0 | x | x | x |  |
| 分组选择器 | .a, .b {} | uni-app x | 4.0 | 3.9 | 4.11 | 4.61 |  |
| 直接子代选择器 | .a &gt; .b {} | Vapor | 4.0 | x | x | x |  |
|  |  | VDOM |  | 3.9 | 4.11 | 4.61 |  |
| 后代选择器 | .a .b {} | Vapor | 4.0 | x | x | x |  |
|  |  | VDOM |  | 3.9 | 4.11 | 4.61 |  |
| 一般兄弟选择器 | .a ~ .b {} | Vapor | 4.0 | x | x | x |  |
|  |  | VDOM |  | 3.9 | 4.11 | 4.61 |  |
| 紧邻兄弟选择器 | .a + .b {} | Vapor | 4.0 | x | x | x |  |
|  |  | VDOM |  | 3.9 | 4.11 | 4.61 |  |

## 伪元素选择器 @pseudo-element

自 HBuilderX 5.41 起，App 蒸汽模式下的 `input`、`textarea`、`rich-text` 和 `editor` 组件支持 `::selection`。App VDOM 模式不支持 `::selection`。

| 名称 | 示例 | 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>) | [支付宝小程序](<https://opendocs.alipay.com/mini/framework>) | Android | iOS | HarmonyOS | 描述 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ::before |  | uni-app x | 4.0 |  |  | x | x | x | CSS 中，::before 创建一个伪元素，其将成为匹配选中的元素的第一个子元素。常通过 content 属性来为一个元素添加修饰性的内容。此元素默认为行内元素。 |
| ::after |  | uni-app x | 4.0 |  |  | x | x | x | CSS伪元素::after用来创建一个伪元素，作为已选中元素的最后一个子元素。通常会配合content属性来为该元素添加装饰内容。这个虚拟元素默认是行内元素。 |
| ::selection | ::selection {} | Vapor | 4.0 | x | x | 5.41 | 5.41 | 5.41 | ::selection CSS 伪元素应用于文档中被用户高亮的部分（比如使用鼠标或其他选择设备选中的部分）。 |
|  |  | VDOM |  |  |  | x | x | x |  |

### 伪元素的替代方案 @pseudo-element-unsupported

当目标平台或运行模式不支持所需的伪元素时，可根据使用场景选择替代方案。

| 使用场景 | 替代方案 |
| --- | --- |
| 用 `::before`、`::after` 显示字体图标 | 在 App 平台直接使用 Unicode 字符显示[字体图标](./at-rules.md#iconfont)。 |
| 用 `::placeholder` 设置占位文本样式 | 在 `input` 和 `textarea` 中使用 [placeholder-class](../../component/input.md)。 |
| 用 `::selection` 设置输入框的选区颜色 | 在小程序和 App 平台，`input` 和 `textarea` 的 `cursor-color` 属性可以影响选区颜色。 |
| 用 `::selection` 设置富文本的选区样式 | 在 App 平台，使用 `rich-text` 的 `selection-handle-color` 和 `selection-background-color` 属性。 |
| 用 `::part` 设置组件内部的样式 | 小程序和 App 平台不支持 Web Components。对于 Vue 组件，可通过 [externalClass](./style-isolation.md#external-class) 设置内部子组件的样式。 |

::: tip 边框与元素宽度
不推荐用伪元素模拟不额外占用宽度的边框。建议按 W3C 标准使用 `box-sizing` 控制边框是否计入元素的宽度。
:::

## 伪类选择器 @pseudo-class

| 名称 | 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>) | [支付宝小程序](<https://opendocs.alipay.com/mini/framework>) | Android | iOS | HarmonyOS | 描述 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| :root | Vapor | 4.0 | 5.41 | 5.41 | 5.41 | 5.41 | 5.41 | :root 这个 CSS 伪类匹配文档树的根元素。对于 HTML 来说，:root 表示 &lt;html&gt; 元素，除了优先级更高之外，与 html 选择器相同。 |
|  | VDOM |  |  |  | x | x | x |  |

### :root @root

使用 `:root` 可以为整个应用声明 CSS 变量的默认值。Web 支持这一用法。自 HBuilderX 5.41 起，App 蒸汽模式和小程序也支持。在此之前，App 蒸汽模式和小程序可使用 `page` 在页面根节点上定义 CSS 变量。

可以用 `:root` [定制预置变量](./function.md#customize-preset-var)，也可以声明自己的 CSS 变量。推荐在 [uni.css](../../collocation/uni-css.md) 中集中管理全局 CSS 变量。可定制的颜色和长度变量见[预置的 CSS 变量](./function.md#preset-var)。

#### 使用位置

在支持 `:root` 的平台和运行模式下，**只能在 `App.uvue` 的全局样式及其导入的 CSS 中使用 `:root`**。例如：

```vue
<!-- App.uvue -->
<style>
:root {
  --uni-primary-color: #6750a4;
}
</style>
```

如果在页面、组件的样式或它们导入的 CSS 中使用 `:root`，编译器会告警并忽略对应的 `:root` 选择器分支。

#### App 蒸汽模式限制

| 限制项 | 支持 | 不支持 |
| --- | --- | --- |
| 样式声明 | CSS 变量，如 `--uni-primary-color` | `color`、`background-color` 等普通样式属性 |
| 选择器写法 | `:root` 单独使用，或作为选择器列表中的独立分支，如 `:root, page` | `:root.active`、`:root .title` 等复合或关系写法 |
| 媒体条件 | 无条件声明，或只使用 `prefers-color-scheme` | 尺寸、方向等其他媒体条件，以及将这些条件与主题条件混合或嵌套使用 |

对于不支持的写法，编译器会告警并忽略相应内容，不影响其余合法样式。以下示例为应用设置默认主色，并在深色主题下覆盖它：

```css
/* 全局默认值 */
:root {
  --uni-primary-color: #6750a4;
}

/* 随应用主题变化 */
@media (prefers-color-scheme: dark) {
  :root {
    --uni-primary-color: #d0bcff;
  }
}
```

::: warning 跨平台使用 :root
Web 和小程序同样受上述使用位置限制。支持的样式和媒体查询以各平台为准。编写跨平台样式时，建议遵守 App 蒸汽模式的限制。
:::

#### 与 page 的区别

在 App 蒸汽模式下，按变量的作用范围选择 `:root` 或 `page`：

- **应用级默认值**：使用 `:root`。所有页面共享这些默认值。默认值可随应用主题更新，不随页面切换或页面尺寸变化。
- **页面级覆盖值**：使用 `page`。页面根节点上的变量可覆盖同名的全局默认值。根据页面尺寸等媒体条件设置变量时，应使用 `page`。

例如，在页面宽度达到 `600px` 时，将当前页面的主色改为橙色：

```css
/* 页面样式 */
@media (min-width: 600px) {
  page {
    --uni-primary-color: #c2410c;
  }
}

.title {
  color: var(--uni-primary-color);
}
```

### 伪类的替代方案 @pseudo-class-unsupported

- **点击态（`:active`）**：使用 `:active` 容易误触发点击态，且滚动或滑动时点击态不会消失。小程序平台的 `view` 组件提供了 [hover-class](../../component/view.md#hover-class) 属性。为兼顾跨平台兼容性和交互体验，应使用该属性实现 `view` 的点击态。
- **按子元素的位置设置样式（`:first-child`、`:last-child`、`:nth-child()`）**：App 平台需根据子元素的位置动态绑定 class。详见[动态边框示例](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/pages/CSS/border/dynamic-border.uvue)。

<!-- EXAMPLEJSON.css.selection: 读取文件失败 /Users/uni/project/hello-uni-app-x/prod_alpha/pages/CSS/selector/selection.uvue -->

## 关系选择器

App 蒸汽模式和 VDOM 模式均支持分组选择器（`.a, .b`）。以下四种关系选择器在 App VDOM 模式下支持，App 蒸汽模式暂不支持：

- 直接子代选择器：`.a > .b`
- 后代选择器：`.a .b`
- 一般兄弟选择器：`.a ~ .b`
- 紧邻兄弟选择器：`.a + .b`

## App平台是后设生效
选择器声明的变化可能会导致元素重新绘制。为了减少选择器变化引起的 DOM 更新数量，**当前只支持：CSS 声明的多个选择器中最后一个规则的变更对 DOM 的更新**。

示例

```vue
<template>
  <view :class="docBody">
    <text :class="rowDesc">描述内容</text>
  </view>
</template>

<style>
  .doc-body1 .row-desc1 {
    color: #ff0000;
  }
  .doc-body1 .row-desc2 {
    color: #0000ff;
  }
  .doc-body2 .row-desc1 {
    color: #00ff00;
  }
</style>

<script setup>
  const rowDesc = ref('row-desc1')
  const docBody = ref('doc-body1')
</script>
```

初始状态下，`text` 的文字为红色。以下两种操作**分别从初始状态开始**：

| 操作 | `text` 的文字颜色 | 原因 |
| --- | --- | --- |
| 只将 `rowDesc` 从 `row-desc1` 改为 `row-desc2` | 变为蓝色 | `text` 自身的类名变化，触发样式更新。 |
| 只将 `docBody` 从 `doc-body1` 改为 `doc-body2` | 仍为红色 | 只有父节点的类名变化，不会触发 `text` 的样式更新。 |

这是为了减少 DOM 更新和重绘。非末尾选择器的匹配状态发生变化时，可能同时影响大量节点。

## 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/selector/selector.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/selector/selector.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/selector/selector

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/selector/selector

>示例
```vue
<template>
  <view>
    默认通过page选择器设置padding: 16px
    <text class="uni-subtitle-text">预期：page 内边距 16px、背景随主题变化；点按钮后变 20px</text>
    <!-- WEB 和 MP-WEIXIN 暂不支持动态修改 page 的 style，因此不展示切换按钮 -->
    <!-- #ifndef WEB || MP-WEIXIN -->
    <button id="setPagePaddingButton" @tap="setPagePadding">切换page padding为20px</button>
    <!-- #endif -->

    <!-- 类选择器 -->
    <view class="uni-common-mt">
      <text class="uni-title-text">类选择器 .class {}</text>
      <text class="uni-subtitle-text">预期：盒子边框蓝色、背景浅蓝</text>
      <view class="selector-demo selector-class" id="selector-class">
        <text>.selector-class 生效</text>
      </view>
    </view>

    <!-- 多类名（复合）选择器 -->
    <view class="uni-common-mt">
      <text class="uni-title-text">多类名（复合）选择器 .a.b {}</text>
      <text class="uni-subtitle-text">预期：仅 .selector-base 边框青色；再加 .selector-active 时背景和边框绿色</text>
      <view class="selector-demo selector-base" id="selector-base">
        <text>仅 .selector-base</text>
      </view>
      <view class="selector-demo selector-base selector-active" id="selector-compound">
        <text>.selector-base.selector-active 生效</text>
      </view>
    </view>

    <!-- 分组选择器 -->
    <view class="uni-common-mt">
      <text class="uni-title-text">分组选择器 .a, .b {}</text>
      <text class="uni-subtitle-text">预期：两个盒子边框均为红色</text>
      <view class="selector-demo selector-group-a" id="selector-group-a">
        <text>.selector-group-a</text>
      </view>
      <view class="selector-demo selector-group-b" id="selector-group-b">
        <text>.selector-group-b</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
// #ifdef APP
const currentPage = getCurrentInstance()!.proxy!.$page

const getPageBackgroundColorContent = () : string => {
  return currentPage.getPageStyle()['backgroundColorContent'] as string
}

defineExpose({
  getPageBackgroundColorContent,
})
// #endif

// #ifndef WEB || MP-WEIXIN
const setPagePadding = () => {
  const pages = getCurrentPages()
  pages[pages.length - 1].querySelector('page')?.style.setProperty('padding', 'var(--page-padding-change)')
}
// #endif
</script>

<style>
  page {
    --page-padding-change: 20px;
    padding: var(--page-padding);
    background-color: var(--selector-page-background);
  }

  .selector-demo {
    width: 300px;
    padding: 10px;
    margin-top: 8px;
    border:#bcbcbc solid 2px;
    background-color: #fcbf6f;
  }

  /* 类选择器 */
  .selector-class {
    border-color: blue;
    background-color: #accaff;
  }

  /* 多类名（复合）选择器：.selector-base.selector-active 优先级更高，覆盖单类样式 */
  .selector-base {
    border-color: #00fcf9;
  }

  .selector-base.selector-active {
    border-color: green;
    background-color: #97d664;
  }

  /* 分组选择器 */
  .selector-group-a,
  .selector-group-b {
    border-color: red;
  }
</style>

```

:::

## Tips @tips

- **Web 页面样式隔离**：Web 支持 `html`、`body`、`:root` 等选择器。由于页面样式隔离，且 `html` 节点没有页面对应的 `data-xxx` 属性，`html` 和 `:root` 写在页面的 `<style>` 中不会生效。请在 `App.uvue` 的全局样式中使用。
- **深度选择器**：`:deep()` 和 `::v-deep` 的用法见[单文件 style - 深度选择器](../../vue/README.md#scoped)。
