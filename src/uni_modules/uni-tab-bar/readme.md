# uni-tab-bar 自定义底部选项卡

## 用途和场景

用于在页面内自定义底部 tab-bar，包括一组前端组件：

- `uni-tab`：最外层容器，负责激活索引、内容区高度和切换事件
- `uni-tab-bar`：底部 tab 容器，负责底栏布局、安全区和中间按钮占位
- `uni-tab-item`：普通 tab 项，负责插槽展示和 badge
- `uni-tab-midbutton`：中间悬浮按钮占位容器
- `uni-tab-content`：上方内容区域容器，负责内容注册、懒渲染和显示切换

每个选项卡内容不再是页面，而是 `uni-tab-content` 的子组件。相比 `pages.json` 中的 tabBar，本组件是纯前端、跨平台的：

1. `pages.json` 中 tabBar 相关的 API 无法应用于自定义 tab-bar（如 `uni.switchTab`、`uni.showTabBar`、`uni.setTabBarBadge` 等）。
2. `pages.json` 中 tabBar 页面仍走页面生命周期，而自定义 tab-bar 的 `uni-tab-content` 内容不触发页面生命周期，只触发组件生命周期。

自定义 tab-bar 拥有更强的功能、更灵活的控制方式（如下凹式 midbutton）。在 uni-app x 的非小程序平台中，性能也不会比 `pages.json` 中的 tabBar 差。

## 使用方式（职责分工）

- 组件内部负责：维护激活索引、注册 `uni-tab-item` 与 `uni-tab-content`、按需懒渲染内容、处理底栏安全区与中间按钮占位、抛出切换事件。
- 使用者负责：
  - 用 `uni-tab` 包裹整个 tab，并通过 `:active-index` + `@change` 控制与响应切换（受控）。
  - 保证 `uni-tab-content` 与 `uni-tab-item` 数量一致、顺序一一对应。
  - 通过 `class` / `style` 自定义底栏和内容区外观，通过 `badge-text` / `badge-class` 控制角标。
  - 使用 `uni-tab-midbutton` 时，自行在插槽内实现中间按钮的点击行为。

## 基本用法

```vue
<template>
	<uni-tab style="flex: 1" :active-index="activeIndex" @change="handleChange">
		<uni-tab-content>
			<scroll-view style="flex: 1">
				<view>
					<text>内容一</text>
				</view>
			</scroll-view>
		</uni-tab-content>
		<uni-tab-content>
			<view>
				<text>内容二</text>
			</view>
		</uni-tab-content>

		<uni-tab-bar>
			<uni-tab-item>
				<text>首页</text>
			</uni-tab-item>
			<uni-tab-item badge-text="8">
				<text>消息</text>
			</uni-tab-item>
		</uni-tab-bar>
	</uni-tab>
</template>
```

底栏主体高度默认为 `50px`。如果需要自定义，请在 `uni-tab` 上设置 `--uni-tabbar-height` CSS 变量：

```vue
<uni-tab style="flex: 1; --uni-tabbar-height: 40px" :active-index="activeIndex" @change="handleChange">
	...
</uni-tab>
```

多个选项卡内容揉在一个 `uni-tab` 中比较乱，一般推荐 `uni-tab-content` 下放一个子组件，子组件作为独立 uvue 文件。

各个 `uni-tab-content` 的子组件在显示和隐藏时没有生命周期。如需监听显示/隐藏，需要通过 provide/inject 方式从外层传入响应式变量 `activeIndex`，然后在子组件中 watch 这个 `activeIndex`。

## iPhone Duo 自适应

`uni-tab-bar` 从 **1.1.0** 版起支持 iPhone Duo 自动适配。使用此功能需要 HBuilderX 5.41 及以上版本，项目需启用 uni-app x App iOS 蒸汽模式，设备需运行 iOS 27.1 及以上版本。

当 iOS 把系统栏移到侧边且空间足够时，选项卡会在同侧靠下竖排。窗口形态变化时，组件会重新选择布局，并保留当前选中的选项卡和已加载的内容。

### 启用自动布局

在 `pages.json` 中找到要适配的页面，在该页面的 `style` 中加入以下配置。

```json
{
  "disableScroll": true,
  "iosVerticalBarBehavior": "automatic"
}
```

- `disableScroll: true` 关闭页面整体滚动。需要滚动的正文放在各自 `uni-tab-content` 内的 `scroll-view` 中。
- `iosVerticalBarBehavior: "automatic"` 让 iOS 根据窗口形态决定系统栏横排还是竖排。省略此配置时，系统栏默认横排。页面需要随设备旋转时，可另外设置 `pageOrientation: "auto"`。
- 如需导航栏也自动适配 iPhone Duo，请使用 1.1.0 及以上版本的 `uni-nav-bar`，并在同一个 `style` 中设置 `navigationStyle: "custom"`，关闭内置导航栏。[iPhone Duo 导航栏适配](../uni-nav-bar-x/readme.md)

沿用上面的基本用法，将 `uni-tab-bar` 放在 `uni-tab` 内。组件的 `placement` 默认为 `"auto"`。使用 `pages.json` 配置的内置 `tabBar` 会继续显示在底部。需要侧边选项卡时，在页面内使用这里的 `uni-tab-bar` 组件。

### 图标、文字和侧栏交互

把图标放进 `uni-tab-item` 的 `#icon` 插槽，把文字放在默认插槽。下面是一个选项卡项的写法，图片地址可换成项目里的图标。

```vue
<uni-tab-item badge-text="2">
	<template #icon>
		<image src="/static/api.png" style="width: 24px; height: 24px" />
	</template>
	<text>消息</text>
</uni-tab-item>
```

侧栏收起时显示图标和角标，底栏同时显示图标和文字。只填写默认插槽的选项卡会继续显示自定义内容。点按侧栏选项卡可直接切换。也可以按住任一选项卡后立即上下滑动，在目标选项卡上松手切换。手指持续按住约 180 ms 后，侧栏会展开显示文字，滑动可以继续。长按后原地松手或在侧栏外松手，侧栏会收起并保留当前选项卡。

### 使用注意事项

- 让 `uni-tab` 横向铺满窗口并延伸到窗口底部，把左右边距放到正文容器上。侧栏默认会为正文留出空间。需要让 `scroll-view` 横向铺满窗口，同时让文字和按钮避开侧栏时，可在 `uni-tab` 上开启 `inset-scroll-content`，将默认插槽返回的 `sideInsetLeft` 和 `sideInsetRight`（单位为 `px`）用作滚动内容的左右留白。希望正文延伸到玻璃后方时，可开启 `tab-content-height-full`，此时这两个留白值均为 `0`。
- 普通设备、系统栏横排在顶部、保留区域不可用、侧边空间不足，或者使用了 `uni-tab-midbutton` 时，组件使用底栏。希望始终显示底栏时，设置 `placement="bottom"`。
- 系统栏竖排时，组件使用 `iosOcclusion.alignedWidth` 作为侧栏展开时的宽度。收起的胶囊在这个宽度内居中，图标和导航按钮沿同一条竖线排列。
- Duo 上始终显示底栏时，检查当前页面的 `iosVerticalBarBehavior`、组件的 `placement`，以及 iOS 当前是否把系统栏放在侧边。使用自定义基座时，确认基座支持 `uni.getWindowInfo()` 的 `iosOcclusion.alignedWidth`。

[窗口自适应 TabBar 示例](../../pages/uni-ui/tab-bar/tab-bar-adaptive.uvue)演示了图标和文字、侧栏滑动切换、正文留白、固定底栏和中间按钮。

## 注意事项

1. `uni-tab` 所在的页面不应该滚动，应该在 `pages.json` 中配置页面 style 为 `disableScroll:true`。
2. 屏幕变化适配，Android 需 HBuilderX 5.09+ 支持。之前版本组件里无法监听页面的 `onResize`。
3. `uni-tab-content` 与 `uni-tab-item` 的数量必须一致，顺序也必须一一对应，否则切换后的内容会错位。
4. `uni-tab` 默认占满页面的宽度和高度，即 `style="flex: 1"`。
5. 自定义底栏高度时，请在 `uni-tab` 上设置带长度单位的 `--uni-tabbar-height` CSS 变量，例如 `--uni-tabbar-height: 40px`。底栏和需要显式计算高度的内容区会共用该变量。
6. 如果底栏存在镂空、下凹或透明边缘，需要让底部内容透出来，请在 `uni-tab` 上开启 `tab-content-height-full`，此时内容区会延伸到 `uni-tab-bar` 下方。
7. `uni-tab-content` 采用"首次激活再渲染"的策略；第一次切入前不会创建实例，切走后只隐藏不销毁，适合保留 tab 内部状态。
8. `uni-tab-item` 只负责普通 tab 项注册与展示，不提供单独点击事件；请统一监听 `uni-tab` 的 `change`。
9. 使用 `uni-tab-midbutton` 时，中间按钮左右两侧的普通 `uni-tab-item` 数量需要相等，也就是普通项总数必须为偶数，才能保持居中均分布局。
10. `uni-tab-midbutton` 只负责预留中间按钮位置，不参与激活索引计算；中间按钮点击行为需要在插槽内部自行处理。
11. `badge-text` 传空字符串时显示红点，传 `'0'` 时不显示；如果需要自定义 badge 外观，请使用 `badge-class` 覆盖样式。
12. `uni-tab-bar`、`uni-tab-item`、`uni-tab-content` 的根节点都支持直接挂 `class` / `style`，推荐把视觉差异放在页面侧处理，不要改组件内部逻辑。
13. 微信小程序提供了一种 webview 方式渲染的底部 tabBar 方式，来进行 tabBar 自定义。这种方式仅微信小程序支持，与本组件无关。
