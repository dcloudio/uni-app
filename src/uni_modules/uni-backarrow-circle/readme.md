## uni-backarrow-circle 圆形返回按钮

带圆形背景的返回箭头组件。

很多界面顶部是沉浸式通顶，比如视频、地图，没有通栏的顶部导航栏，只需要一个独立的返回按钮。

同时这个按钮需要自带有透明度的背景，以防止和界面背景元素重叠造成不可见。

箭头使用内置字体图标，保留 28px × 28px 的圆形点击区域，支持系统暗黑模式，无需额外字体或图片资源。组件内置按下降低不透明度与 Web 端悬浮阴影效果。

App 端使用一个 `flatten` 子 text 显示内置字体箭头并拍平到圆形背景上；Web、小程序端使用根节点的 `::after` 伪元素绘制箭头，不额外创建内部节点。

### 基本用法

将模块放入项目的 `uni_modules` 目录后，通过 easycom 使用：

```vue
<template>
  <uni-backarrow-circle @click="onBackClick" />
</template>

<script setup lang="ts">
  const onBackClick = () => {
    // 默认只触发 click，由调用方处理返回。
    uni.navigateBack({})
  }
</script>
```


#### auto-back

默认只触发 `click`，由调用方处理导航、关闭弹层或二次确认。需要组件自动返回上一页时，显式开启：

```vue
<uni-backarrow-circle auto-back />
```

请使用 `:auto-back="true"` 传入布尔值。开启自动返回后，组件先触发 `click`，随后调用 `uni.navigateBack({})`，不会等待异步点击处理完成；需要离开确认时，保持默认关闭，在确认后自行调用路由 API。

#### ios-glass

在 iOS 上开启玻璃背景及按下交互效果：

```vue
<uni-backarrow-circle ios-glass auto-back />
```

### 自定义样式

通过根节点的 class 或 style 可定制圆形区域样式，包括背景、位置等。

箭头使用内置字体图标 `back`，默认白色。通过 `arrow-class` 外部样式类的 `color` 自定义箭头颜色。App 将样式类应用于箭头 text；Web、小程序将样式类应用于根节点，再由字体伪元素继承颜色。

透明玻璃背景叠在浅色内容上时，可由页面根据滚动状态切换箭头颜色：

```vue
<uni-backarrow-circle :arrow-class="scrolled ? 'back-scrolled' : ''" ios-glass auto-back />
```

```css
.back-scrolled {
  color: #000000;
}
```

`scrolled` 由页面维护，清空样式类后恢复默认白色。若页面在暗黑模式下使用深色导航背景，自定义箭头颜色也需在页面中适配。

```vue
<uni-backarrow-circle class="back" />
```

```css
.back {
  background-color: rgba(0, 0, 0, 0.3);
}
```

圆形背景直径为 28px，组件已适配安全区，左侧额外保留 6px 间距。若外层已处理安全区，需覆盖组件对应的 margin，避免重复留白。

### 暗黑模式

亮色模式下为白色箭头搭配浅灰色圆形背景；暗黑模式下箭头仍为白色，圆形背景自动加深。页面无需为暗黑适配额外传入属性或样式类。
