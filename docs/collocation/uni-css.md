# uni.css

推荐在项目根目录的 `uni.css` 中集中管理全局 CSS 变量。你可以在这里修改预置变量的值，也可以定义自己的变量，供所有页面和组件使用。本文件替代了老版 uni-app 的 uni.scss 文件。

项目中有合理的颜色和长度规范约束，可以减少各个页面实现的不规范情况。

HBuilder 5.41+，App 蒸汽模式、Web 蒸汽模式和小程序内置了一批[颜色变量](../css/common/function.md#var-color)和[长度变量](../css/common/function.md#var-length)，并支持了 :root 伪类选择器。

开发者也可以在预置变量的基础之上修改或者新增。

## 影响范围及平台差异 @scope

- 在 **App 和 Web 蒸汽模式**下，部分内置组件和 API 的默认样式会随预置 CSS 变量变化。例如，`--uni-primary-color` 控制 [switch](../component/switch.md) 的默认选中颜色，`--uni-modal-bg` 控制 [uni.showModal](../api/modal.md) 弹窗的默认背景色。
- 在**小程序**中，页面和自定义组件可以使用预置 CSS 变量，但修改这些变量不会自动改变小程序原生组件和原生 API 的默认样式。

**Web 蒸汽模式**下，`--uni-page-bg` 用于设置页面默认背景色，`--uni-text` 用于设置全局默认文字颜色。两种主题下的默认值见[页面背景色与文字颜色](../web/README.md#default-colors)。

**App 蒸汽模式**和**小程序**的 `text` 默认文字颜色与 `--uni-text` 的预置值相同。出于文字渲染性能的考虑，修改 `--uni-text` 不会自动改变这两个平台上 `text` 的默认文字颜色。一般不建议修改 `--uni-text`。如需让各端文字都随该变量变化，可在 `text` 上显式设置 `color: var(--uni-text)`，建议仅对需要的文字设置，避免全局设置。

## 引入 uni.css

使用 HBuilder 5.41+ 默认模板新建 uni-app x 项目时，项目根目录下的 `uni.css` 列出了全部预置的颜色和长度变量。你可以直接修改对应的变量值。

已有项目如果没有 `uni.css`，可以在项目根目录创建该文件，并在 [App.uvue](./app.md) 的 `<style>` 开头引入。自行创建的 `uni.css` 只需声明要修改的变量，其他变量沿用默认值。

```vue
<!-- App.uvue -->
<style>
@import "./uni.css";
</style>
```

## 定制应用主色

在 `uni.css` 中使用 [`:root`](../css/common/selector.md#root) 声明全局变量。

```css
/* uni.css */
:root {
  --uni-primary-color: #6750a4;
}

@media (prefers-color-scheme: dark) {
  :root {
    --uni-primary-color: #d0bcff;
  }
}
```

上例在浅色主题下使用紫色，在深色主题下使用浅紫色。

注意 `--uni-primary-pressed`、`--uni-primary-focus` 等变量的值应同步修改。

- 两种主题使用相同主色时，可以省略 `@media` 部分。
- 只修改深色主题的主色时，可以仅在 `@media` 中声明该变量，浅色主题沿用内置值。

如需自动切换深浅色样式，可按平台配置 `manifest.json`。

- **App** 默认使用浅色主题。将 `app.defaultAppTheme` 设为 `"auto"` 即可跟随系统主题。
- **Web** 和**微信小程序**分别将 `web.darkmode` 和 `mp-weixin.darkmode` 设为 `true`，即可跟随宿主主题。

详见[暗黑主题适配教程](../api/theme-change.md)。

## 在页面和组件中使用

在页面或组件的样式中直接引用变量，无需再次引入 `uni.css`。

```vue
<template>
  <text class="title">我的收藏</text>
</template>

<style>
.title {
  color: var(--uni-primary-color);
}
</style>
```

如果只想修改某个页面或部分内容的主色，可以在该页面的 `page` 或对应节点的 class 中[局部覆盖变量](../css/common/function.md#customize-preset-var)。
