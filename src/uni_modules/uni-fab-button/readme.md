# uni-fab-button 悬浮加号按钮

本组件常用于页面中右下角悬浮的、里面有一个`+`号的圆形按钮。

## 用途和场景

- 页面右下角悬浮的“新增/创建”入口
- 需要醒目圆形按钮的操作入口

## 使用方式

组件负责：

- 绘制圆形按钮背景、阴影和居中的`+`号，内置样式margin:6px来避免周围空间折叠、裁剪阴影。内部通过hover-class设置按下效果。

使用者负责：

- 用 `class` 或 `style` 调整圆形按钮本身的样式、尺寸和位置。组件默认不包括position，使用者需要绝对定位时需自行设置样式。
- 旧版本提供了 `plus-class` 调整`+`号的样式。从HBuilder 5.36起，组件2.0版本起，不再使用2层结构，而是用单层的Text组件，使用内置字体图标绘制`+`号。直接修改根的Class即可，不需要再设计External Class。
- 自行监听 `click` 事件处理点击逻辑。如需拖动自行监听touchmove进行拖动。（示例页面有相关示例）

组件根 text 默认是一个圆形，蓝色背景（`#007AFF`），并带有阴影。

## 基本用法

```vue
<uni-fab-button @click="onAdd" />
```

自定义圆形按钮与加号样式：

```vue
<uni-fab-button class="custom-class"></uni-fab-button>

<style>
.custom-class {
	background-color: green;
	width: 32px;
	height: 32px;
	font-size: 16px;
	line-height: 32px;
}
/* #ifdef WEB */
@media (hover: hover) and (pointer: fine) {
	.custom-class:hover {
		background-color: oklch(from green calc(l + 0.05) c h);
	}
}
/* #endif */
</style>
```

## 注意事项

- 鸿蒙平台按下 fab-button 不缩放的问题，需升级到 HBuilderX 5.09+ 解决。
- 2.0之前的版本，未内置margin，需要开发者显示设置确保父容器预留空间，避免阴影被裁剪。
