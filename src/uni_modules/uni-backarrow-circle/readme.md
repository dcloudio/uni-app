## uni-backarrow-circle 圆形返回按钮

带圆形背景的返回箭头组件。

很多界面顶部是沉浸式通顶，比如视频、地图，没有通栏的顶部导航栏，只需要一个独立的返回按钮。

同时这个按钮需要自带有透明度的背景，以防止和界面背景元素重叠造成不可见。

箭头使用内置字体图标，无需额外字体或图片资源。iPhone Duo 默认使用 48px × 48px 的圆形液态玻璃按钮，支持系统按压反馈。常规样式的圆形背景为 28px × 28px，默认点击区域为 44px × 44px，Web 鼠标环境下点击区域为 28px × 28px。常规样式按下时降低不透明度，Web 端提供悬浮阴影效果。

App 端使用一个 `flatten` 子 `text` 显示内置字体箭头。Web 和小程序端通过根节点的 `::after` 伪元素绘制箭头。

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

开启自动返回后，组件先触发 `click`，随后调用 `uni.navigateBack({})`。需要离开确认时，可在确认后自行调用路由 API。Web 上，按钮获得焦点后可用 Enter 或 Space 触发同样的操作。

#### ios-glass

iPhone Duo 省略 `ios-glass` 时默认启用玻璃背景及按下反馈。需要使用常规样式时，传入 `:ios-glass="false"`。其他 iOS 设备可显式开启玻璃样式。

```vue
<uni-backarrow-circle ios-glass auto-back />
```

#### placement

`placement` 默认是 `auto`。在 iPhone Duo 的沉浸式页面中，组件固定在窗口上。状态栏横排时，返回按钮放在左上角，通常距左 20px。状态栏竖排时，返回按钮移到系统栏同侧，按 `iosOcclusion.alignedWidth` 居中，并避开系统保留区。页面允许系统栏切换到侧边时，在 `pages.json` 的页面 `style` 中配置 `"iosVerticalBarBehavior": "automatic"`。

把按钮放在自定义导航栏插槽、正文或其他已负责定位的容器时，传入 `placement="inline"`，由父容器安排位置。`uni-nav-bar` 的默认返回按钮已经采用这种方式。`ios-glass` 控制玻璃样式，`placement` 控制位置。其他设备沿用原有的容器布局。

### 自定义样式

通过 `class` 或 `style` 设置圆形区域的背景和位置。通过 `arrow-class` 指定外部样式类，使用 `color` 设置箭头颜色。

```vue
<template>
  <uni-backarrow-circle class="custom-back" arrow-class="custom-arrow" placement="inline" :ios-glass="false" auto-back />
</template>

<style>
.custom-back {
  background-color: #e5e5e5;
}

.custom-arrow {
  color: #333333;
}

@media (prefers-color-scheme: dark) {
  .custom-back {
    background-color: #333333;
  }

  .custom-arrow {
    color: #ffffff;
  }
}
</style>
```

自定义背景和箭头颜色后，请检查明暗模式下箭头与背景的对比度。

容器布局沿用原有安全区边距，左侧额外保留 12px。若外层已处理安全区，可覆盖组件对应的 margin。

### 暗黑模式

Duo 默认玻璃样式在亮色模式下使用黑色箭头，在暗黑模式下使用白色箭头。常规样式使用白色箭头，圆形背景在暗黑模式下自动加深。
