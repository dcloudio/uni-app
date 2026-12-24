# iPhone Duo 适配指南

iPhone Duo，和普通的宽屏手机、pad不同。

适配好iPhone Duo，首先要适配好宽屏，做好这2件事。

1. 修正rpx用法，这种单位无法适配宽屏。另见 [不推荐使用rpx](../css/common/length.md#rpx)
2. 宽屏下按需使用组件级左右分栏。另见 [宽屏适配指南](../adapt.md#component-adapt)。当然并不是必须设计成分栏才能上架，不分栏、一个页面全屏能铺满也可以上架。

在适配宽屏的基础之上，进一步了解 iPhone Duo 的差异。

1. 普通手机的状态栏是一个高度较小的横条。但 iPhone Duo 的状态栏占用的区域更大，显示时间、网络等系统信息。

这种大尺寸的状态栏，可以和导航栏共用一行，有点像小程序的胶囊按钮和导航栏融为一体。

2. iPhone Duo的状态栏，可以在屏幕右侧竖排

当状态栏横排时，导航栏和状态栏可以融合。页面整体变化不大。

当状态栏竖排时，可以用 `uni-ui x` 的自适应组件将导航按钮和 TabBar 放在同一侧。框架内置导航栏和 TabBar 的布局见下方「默认适配」。[Apple 的 Duo 系统栏说明](https://developer.apple.com/videos/play/tech-talks/111462/)

但标题文字内容不合适竖排显示，此时标题可以留在顶部。使用 `uni-nav-bar` 时，标题由组件显示。

以右侧竖排为例，可以在上半区域放置液态玻璃的导航按钮，在下半区域放置 TabBar。

`uni-ui x` 的 TabBar 在侧边默认显示图标，按下即可滑动切换，持续按住会展开文字。

实际开发中，状态栏竖排时，开发者可以在避开系统保留区域的前提下，自行安排顶部和侧边控件。

uni-app x 中，提供了默认适配，也提供了自由定制。

1. 默认适配 - 状态栏横排

即开发者无需关心 Duo 的系统栏适配，由 uni-app x 框架自动完成。

开发者使用 `pages.json` 的导航栏和 TabBar，此时状态栏横排，符合条件时和导航栏共用一行。TabBar 仍然在页面下方。需要悬浮的液态玻璃样式时，可以打开 `glassEffect` 属性。

这是一种简易的适配方式。它可以保障用户的正常使用，同时避免开发者额外投入精力适配。

2. 自由定制 - 由 iOS 决定系统栏的位置

开发者可以在 `pages.json` 的页面 `style` 中设置 `iosVerticalBarBehavior: "automatic"`，让 iOS 根据窗口形态决定状态栏的位置。页面需要自绘导航栏时，可设置 `navigationStyle: "custom"`。`uni.getWindowInfo()` 提供以下字段供布局使用。

- `iosOcclusion` 用于避让系统保留区，并提供侧栏按钮的对齐宽度和顶部导航标题的对齐高度
- `cutoutArea` 用于避让系统单独提供的摄像头挖孔
- `division` 用于按折痕分区
- `screenCornerMetrics` 用于避让屏幕圆角
- `navigationBarHeight` 与 `safeAreaInsets.top` 相加，用于计算自绘导航栏的顶部总占位

自绘侧栏时，把容器贴在系统保留区靠正文的一边，宽度设为 `iosOcclusion.alignedWidth`，再用 Flex 让导航按钮和 TabBar 横向居中。

通过 `glass-effect-view` 组件，可以在侧边显示液态玻璃按钮。

在 `uni-ui x` 中，`uni-nav-bar` 和 `uni-tab-bar` 均从 **1.1.0** 版起支持 iPhone Duo 自动适配。导航按钮和 TabBar 会随系统栏的位置自动调整。

为了实现自由定制的功能，uni-app x 提供了以下设置和 API。

- 页面 `style` 的 [`iosVerticalBarBehavior`](#设置系统栏的布局方式) 用于设置系统栏的布局方式。
- `uni.getWindowInfo()` 提供系统保留区、摄像头挖孔、分隔区、屏幕圆角和四边安全区。[获取窗口、安全区和系统保留区域](#获取窗口、安全区和系统保留区域)

## 默认适配

使用框架内置导航栏和 TabBar 的页面，可以直接沿用现有的 `pages.json` 配置。

- **内置导航栏**默认显示在顶部，并自动避开系统区域。使用默认的 `iosVerticalBarBehavior: "disabled"` 时，时间、Wi-Fi 等系统图标横排在顶部。符合顶部共用行条件时，导航栏与系统图标共用一行。
- **内置 TabBar** 在折叠、展开横屏和展开竖屏时都横排在页面底部。想用悬浮的液态玻璃样式，可以设置 `tabBar.glassEffect: true`。需要 Duo 风格的侧边竖排时，可使用 `uni-ui x` 的 `uni-tab-bar` 组件。[内置 TabBar 配置](https://doc.dcloud.net.cn/uni-app-x/collocation/pagesjson.html#tabbar)

下图是 `hello uni-app x` 首页在三种形态下的显示效果。[示例源码](https://gitcode.com/dcloud/hello-uni-app-x)

| 折叠状态（外屏） | 展开横屏 | 展开竖屏 |
| --- | --- | --- |
| ![hello uni-app x 折叠外屏的内置导航栏和底部 TabBar](https://web-ext-storage.dcloud.net.cn/native/doc/iOS/default-navigation-folded.png) | ![hello uni-app x 展开横屏的内置导航栏和底部 TabBar](https://web-ext-storage.dcloud.net.cn/native/doc/iOS/default-navigation-landscape.png) | ![hello uni-app x 展开竖屏的内置导航栏和底部 TabBar](https://web-ext-storage.dcloud.net.cn/native/doc/iOS/default-navigation.png) |

### 注意事项

**使用内置导航栏或内置 TabBar 时，建议省略 `iosVerticalBarBehavior`，沿用默认值 `"disabled"`。** 设为 `"automatic"` 后，iOS 可能将 Duo 的系统栏移到侧边竖排。此时，内置导航栏依旧显示在顶部，内置 TabBar 依旧在底部横排。

**希望导航按钮和 TabBar 跟随 Duo 的系统栏移到侧边时，** 可以将目标页面设为 `"automatic"`，并使用 `uni-ui x` 的自适应组件替换对应的内置控件。需要完全自定义时，可自行绘制导航栏和 TabBar，根据 `uni.getWindowInfo()` 返回的系统保留区域摆放控件。[自适应导航栏](#自适应导航栏) · [自适应 TabBar](#自适应-tabbar) · [自行实现布局](#自行实现布局)


## 实现 Duo 风格垂直状态栏@verticalbar

使用自适应导航栏时，请将 `uni-nav-bar`（插件 `uni-nav-bar-x`）升级到 **1.1.0** 或更高版本。使用自适应 TabBar 时，请将 `uni-tab-bar` 升级到 **1.1.0** 或更高版本。两项功能均要求 HBuilderX 5.41 及以上版本、uni-app x App iOS 蒸汽模式和 iOS 27.1 及以上版本。

`uni-ui x` 的 `uni-nav-bar` 和 `uni-tab-bar` 默认使用 `placement="auto"`，会根据系统保留区域和窗口尺寸调整控件位置。同一套组件、插槽和交互代码可用于普通 iPhone、Android、HarmonyOS 和 Web，这些平台沿用常规布局。

### 设置系统栏的布局方式

在 `pages.json` 对应页面的 `style` 中设置 `iosVerticalBarBehavior`。这是一个字符串配置，从 uni-app x App iOS 蒸汽模式 5.41 起支持，在 iOS 27.1 及以上支持系统纵向栏的设备上生效。

| 取值 | 行为 |
| --- | --- |
| `"disabled"`（默认） | 关闭系统纵向栏，状态栏在顶部横排。省略配置也使用此值。 |
| `"automatic"` | 由 iOS 根据当前窗口形态选择横排或竖排。 |

设置 `navigationStyle: "custom"` 后，页面可以自行绘制导航栏。要让 iOS 在合适的形态下使用纵向栏，还需在同一个 `style` 中设置 `iosVerticalBarBehavior: "automatic"`。页面需要随设备旋转时，可设置 `pageOrientation: "auto"`。

### 自适应导航栏

使用 `uni-nav-bar` 时，在 `pages.json` 对应页面的 `style` 中使用以下配置，把组件放在页面模板根部，把可滚动正文放到后面的 `scroll-view`。

```json
{
  "navigationStyle": "custom",
  "disableScroll": true,
  "pageOrientation": "auto",
  "iosVerticalBarBehavior": "automatic"
}
```

`uni-nav-bar` 使用 `uni-backarrow-circle` 作为默认返回按钮。Duo 自适应布局使用 `48px × 48px` 的液态玻璃按钮，普通顶部布局使用 `44px × 44px` 的透明点击区。通过 `hideDefaultBack` 可隐藏默认返回按钮，通过 `left` 插槽可替换它。自定义操作区域含多个按钮时，可用插槽返回的 `direction` 随布局横排或竖排。

```vue
<template>
  <uni-nav-bar title="照片">
    <template #right="{ direction }">
      <view :style="{ flexDirection: direction }">
        <view style="width: 44px; height: 44px; align-items: center; justify-content: center;" @click="showMore">
          <text>更多</text>
        </view>
      </view>
    </template>
  </uni-nav-bar>
  <scroll-view style="flex: 1;">
    <text>页面内容</text>
  </scroll-view>
</template>

<script setup lang="ts">
function showMore() {
  uni.showToast({ title: '更多操作', icon: 'none' })
}
</script>
```

- 展开 iPhone Duo 并旋转到竖屏时，iOS 通常将时间、Wi-Fi 等系统图标移到顶部。返回按钮和操作按钮也显示在顶部，空间允许时与系统图标共用一行，并避开右上角的系统区域。
- 展开横屏且系统栏在侧边时，返回按钮和操作按钮移到同侧，标题继续由组件显示在顶部。导航控件使用玻璃材质。

| 展开横屏 | 展开竖屏 |
| --- | --- |
| ![展开横屏时，标题留在顶部，返回和操作按钮位于右侧](https://web-ext-storage.dcloud.net.cn/native/doc/iOS/navbar-side.png) | ![展开竖屏时，标题和导航按钮与系统图标共用顶部一行](https://web-ext-storage.dcloud.net.cn/native/doc/iOS/navbar-top.png)|

如果正文铺到导航控件背后，按完整示例给可交互的内容留出顶部和侧边空间。组件的页面显示与窗口变化处理已封装在内部。[窗口自适应导航栏示例](https://gitcode.com/dcloud/uni-ui-x/blob/dev/pages/uni-ui/nav-bar/nav-bar-adaptive.uvue)

### 沉浸式页面的独立返回按钮

只需要独立返回按钮时，可使用 `<uni-backarrow-circle auto-back />`。在 iPhone Duo 上，系统栏横排时按钮默认在左上角，通常距左 `20px`。系统栏竖排时按钮移动到同侧，按 `iosOcclusion.alignedWidth` 横向居中并避开系统保留区。页面通过 `iosVerticalBarBehavior: "automatic"` 允许系统选择横排或竖排。

把按钮放进自定义导航栏插槽或其他负责定位的容器时，使用 `placement="inline"`。`ios-glass` 单独控制玻璃样式。[独立返回按钮示例](https://gitcode.com/dcloud/uni-ui-x/blob/dev/pages/uni-ui/backarrow-circle/backarrow-circle.uvue)

### 自适应 TabBar

用 `uni-tab` 管理选中的索引，用 `uni-tab-content` 放各个选项卡的正文。将 `uni-tab-item` 按相同顺序放进 `uni-tab-bar`。页面的 `style` 设置 `disableScroll: true` 和 `iosVerticalBarBehavior: "automatic"`，各选项卡的正文使用自己的 `scroll-view`。要测试横竖屏切换，再设置 `pageOrientation: "auto"`。

```vue
<template>
  <uni-tab style="flex: 1;" :active-index="activeIndex" @change="activeIndex = $event">
    <uni-tab-content>
      <scroll-view style="flex: 1;"><text>照片列表</text></scroll-view>
    </uni-tab-content>
    <uni-tab-content>
      <scroll-view style="flex: 1;"><text>收藏列表</text></scroll-view>
    </uni-tab-content>
    <uni-tab-bar placement="auto">
      <uni-tab-item>
        <template #icon>
          <image src="/static/photos.png" style="width: 24px; height: 24px;" />
        </template>
        <text>照片</text>
      </uni-tab-item>
      <uni-tab-item>
        <template #icon>
          <image src="/static/favorites.png" style="width: 24px; height: 24px;" />
        </template>
        <text>收藏</text>
      </uni-tab-item>
    </uni-tab-bar>
  </uni-tab>
</template>

<script setup lang="ts">
const activeIndex = ref(0)
</script>
```

将图片路径换成项目里的图标。侧栏默认显示图标和角标。点按选项卡可直接切换，也可以按住图标后立即上下滑动，在目标选项卡上松手切换。持续按住约 180 ms 后，侧栏展开显示文字，手指可以继续滑动。

| 展开横屏 | 展开竖屏 |
| --- | --- |
|![TabBar 在系统栏同侧靠下竖排，默认显示图标和角标](https://web-ext-storage.dcloud.net.cn/native/doc/iOS/tabbar-side.png)| ![TabBar 横排于页面底部，显示图标和文字](https://web-ext-storage.dcloud.net.cn/native/doc/iOS/tabbar-bottom.png)|


![长按侧栏时展开文字，选中项随手指移动](https://web-ext-storage.dcloud.net.cn/native/doc/iOS/tabbar-press.png)

- 系统栏在顶部、侧边空间不足、页面使用 `uni-tab-midbutton` 或指定 `placement="bottom"` 时，组件使用常规底栏。
- 组件默认给侧栏留出正文空间。需要让滚动视图铺满窗口时，启用 `inset-scroll-content`，从 `uni-tab` 的默认插槽接收 `sideInsetLeft` 和 `sideInsetRight`，作为滚动视图内正文容器的左右内边距。
- 这里的侧栏行为属于 `uni-ui x` 的页面内 TabBar 组件。应用继续使用 `pages.json` 的内置 TabBar 时，沿用内置底栏的布局。

[窗口自适应 TabBar 示例](https://gitcode.com/dcloud/uni-ui-x/blob/dev/pages/uni-ui/tab-bar/tab-bar-adaptive.uvue)

## 自行实现布局

在 `pages.json` 的页面 `style` 中设置 `navigationStyle: "custom"`，即可自行绘制导航栏。希望 iOS 随窗口形态选择横排或竖排时，设置 `iosVerticalBarBehavior: "automatic"`。页面需要随设备旋转时，再设置 `pageOrientation: "auto"`。侧边按钮可以使用玻璃材质。[glass-effect-view 组件](https://doc.dcloud.net.cn/uni-app-x/component/glass-effect-view.html)

### 获取窗口、安全区和系统保留区域

页面首次完成布局时调用 `uni.getWindowInfo()`。折叠、展开、旋转或系统区域变化触发页面 `onResize` 时，再读取一次窗口信息。`iosOcclusion` 以及 iOS 上的 `cutoutArea`、`division` 从 uni-app x App iOS 蒸汽模式 5.41 起支持，要求 iOS 27.1 或以上。`screenCornerMetrics` 从 App iOS 蒸汽模式 5.41 起支持，支持的 iOS 系统版本以基座能力为准，iOS 26 起可提供。Android 和 HarmonyOS 不返回 `iosOcclusion`、`screenCornerMetrics` 时属于正常情况。

| 字段 | 用法 |
| --- | --- |
| `windowWidth`、`windowHeight` | 根据可用窗口尺寸选择单列、双列或其他布局。 |
| `safeAreaInsets` | iOS 返回的顶、右、底、左四边安全区距离，用于设置正文的基础内边距。 |
| `navigationBarHeight` | 导航栏在顶部安全区之外增加的高度，单位为逻辑 `px`。 |
| `foldState` | 设备的折叠状态。iPhone Duo 在 iOS 27.1 及以上版本的 App iOS 蒸汽模式下可返回 `folded`（折叠）、`partiallyFolded`（半折叠）或 `unfolded`（展开）。其他设备、非蒸汽模式或无法获取状态时均返回 `unknown`。 |
| `iosOcclusion` | iOS 的单个系统保留区对象，包含矩形四边、`alignedWidth` 和 `alignedHeight`。无保留区时为 `null`，Android 和 HarmonyOS 不返回此属性。 |
| `cutoutArea` | 系统单独提供且可识别为摄像头挖孔的矩形数组。没有可识别的独立挖孔矩形时为 `[]`。 |
| `division` | 分隔矩形数组，供业务按折痕或铰链的位置划分内容。 |
| `screenCornerMetrics` | iOS 屏幕四角的圆角数据，用于给靠近角落的控件做局部避让。iOS 无法提供数据时为 `null`，Android 和 HarmonyOS 不返回此属性。 |

**`safeAreaInsets` 的含义沿用原规范。** iOS 将系统栏从顶部移到侧边时，相应侧边的安全区会增加，顶部安全区可能减小。比如同一台 Duo 展开横屏，顶部横排时 `top` 为 `82px`、`right` 为 `0px`，右侧竖排时 `top` 为 `0px`、`right` 为 `84px`。请读取当前值作为正文边距，页面自绘的导航栏和 TabBar 占位按实际布局另行计算。

**`iosOcclusion` 和 `cutoutArea` 的矩形**都用 `left`、`top`、`right`、`bottom` 表示四条边，宽高分别为 `right - left` 和 `bottom - top`。`iosOcclusion.alignedWidth` 是侧栏容器的建议宽度。按下文的位置放置容器并让按钮横向居中，按钮就能和侧边系统图标对齐。系统栏横排或没有可用宽度时，这个字段为 `null`。

**`division`** 的每项用 `left`、`top`、`width`、`height` 表示分隔矩形，范围包含系统给出的交互避让边距。这三个字段的矩形坐标都以当前窗口左上角为原点，坐标和宽高的单位均为逻辑 `px`。在 iOS 27.1 以下的上述蒸汽模式中，`iosOcclusion` 为 `null`，`cutoutArea` 和 `division` 都为 `[]`。

**`screenCornerMetrics` 给出四个角各自的圆角几何。** `topLeft`、`topRight`、`bottomLeft`、`bottomRight` 每项都有半径 `radius` 和圆心 `centerX`、`centerY`。圆心以当前方向下屏幕左上角为原点，尺寸和坐标使用逻辑 `px`。四角半径可能不同，直角半径为 `0`，系统无法提供有效圆角数据时整个字段为 `null`。用它调整贴角按钮或文字的位置即可，正文的四边基础内边距仍取自 `safeAreaInsets`。

下面以 iPhone Duo 模拟器展开内屏横屏、系统栏在右侧时的窗口数据为例。`navigationBarHeight` 按配套 Runtime 的计算规则列出。此时可用 `iosOcclusion` 避让右上角的系统区域，并用返回的 `72px` 宽度对齐侧栏按钮。

```json
{
  "windowWidth": 951,
  "windowHeight": 669,
  "safeAreaInsets": { "top": 0, "right": 84, "bottom": 34, "left": 0 },
  "navigationBarHeight": 82,
  "cutoutArea": [],
  "iosOcclusion": { "left": 867, "top": 0, "right": 951, "bottom": 124, "alignedWidth": 72, "alignedHeight": 68 }
}
```

Duo 折叠外屏竖屏、系统栏在右侧时，`cutoutArea` 包含系统单独提供的摄像头矩形。Runtime 用摄像头中心计算侧栏按钮和标题的对齐数据。示例小数保留两位。

```json
{
  "windowWidth": 466,
  "windowHeight": 678,
  "cutoutArea": [
    { "left": 399.67, "top": 29.33, "right": 436.67, "bottom": 66.33 }
  ],
  "iosOcclusion": { "left": 382, "top": 0, "right": 466, "bottom": 174, "alignedWidth": 72.33, "alignedHeight": 68.33 }
}
```

### 普通 iPhone 的窗口数据

普通 iPhone 的页面留白使用 `safeAreaInsets`。需要精确摆放贴边控件时，请按实际返回的数据处理。

| 字段 | 普通 iPhone 上的适用范围 |
| --- | --- |
| `screenCornerMetrics` | 支持此字段的 App iOS 蒸汽模式从 iOS 26 起可提供四角圆角。当前全屏窗口有有效圆角数据时返回半径和圆心，数据不可用时为 `null`。 |
| `iosOcclusion` | iOS 27.1 起，普通 iPhone 也可能返回覆盖刘海或灵动岛的系统保留区。没有可用的侧栏对齐宽度时，`alignedWidth` 为 `null`。 |
| `cutoutArea` | 有可识别的独立摄像头矩形时返回该矩形。只有一块顶部保留区时，实测为 `[]`。 |
| `division` | 当前窗口没有分隔区域时为 `[]`。 |

例如，iPhone 18 Pro Max 模拟器竖屏时，`iosOcclusion` 为 `{ left: 0, top: 0, right: 440, bottom: 54, alignedWidth: null, alignedHeight: null }`，`cutoutArea` 为 `[]`。这块顶部条带也用于布局避让。

### 根据保留区域摆放导航按钮和 TabBar

正文先按 `safeAreaInsets` 留出四边空间。导航栏和 TabBar 若有独立占位，再按它们实际占用的空间调整正文。自绘控件可以直接按当前窗口布局，省去机型判断。读取 `iosOcclusion`，用矩形的 `right` 和 `bottom` 直接取右边界和下边界。下表使用 iOS 27.2 模拟器的实测数据，坐标和尺寸单位为逻辑 `px`。

| 窗口状态 | `iosOcclusion` 的四边 `(left, top, right, bottom)` | `alignedWidth` | 自绘控件怎么放 |
| --- | --- | --- | --- |
| 普通 iPhone 18 Pro Max 竖屏，窗口 `440 × 956` | `(0, 0, 440, 54)`，横跨整个顶部 | `null` | 导航栏从顶部安全区下方开始，TabBar 放在底部。整宽横条没有可供导航控件共用的顶部空位。 |
| Duo 展开横屏，窗口 `951 × 669`，系统栏在顶部 | `(807, 0, 951, 82)`，只占右上角 | `null` | 顶部同行可先取遮挡左边的 `x = 0…807`，再扣除圆角、间距和按钮占位。放得下时可在这段空间内排导航控件，TabBar 仍可放在底部。 |
| Duo 展开横屏，窗口 `951 × 669`，系统栏在右侧 | `(867, 0, 951, 124)`，只占右上侧 | `72` | 标题留在顶部，右侧按钮从遮挡下方开始摆放。侧边空间足够时，TabBar 可放在同侧下方。 |

**顶部共用一行。** 找靠近窗口顶部、完整落在左半边或右半边的横向遮挡。用遮挡的内侧边界收窄导航行，扣除圆角和控件实测宽度后，再看标题能否放下。以上表的右上角遮挡为例，右侧按钮宽 `44px`，和遮挡留 `8px` 间距时，按钮左边可以从 `807 - 8 - 44 = 755px` 开始。整宽顶部遮挡、没有合适区域或剩余空间不足时，导航栏排在顶部安全区下方。

**在侧边放控件。** `iosOcclusion.alignedWidth` 有值时，用它设置侧栏容器的 CSS `width`。系统保留区靠右时，设置 `left = iosOcclusion.left`。系统保留区靠左时，设置 `right = windowWidth - iosOcclusion.right`，因为 CSS 的 `right` 是从窗口右边量起的距离。容器使用 `flex-direction: column` 和 `align-items: center`，不同宽度的按钮都能沿同一条竖线排列。

| 展开横屏示例，窗口宽 `951px` | 容器定位 | 容器宽度 | 按钮中心 |
| --- | --- | --- | --- |
| 右侧保留区 `(867, 0, 951, 124)` | `left: 867px` | `72px` | `x = 903px` |
| 左侧镜像示意 `(0, 0, 84, 124)` | `right: 867px` | `72px` | `x = 48px` |

用右侧保留区举例，给容器设置以下样式，就能在保留区下方留出 `12px`。保留区位于下角时，把容器放在它上方。

```css
.side-controls {
  position: fixed;
  left: 867px; /* iosOcclusion.left */
  top: 136px; /* iosOcclusion.bottom + 12 */
  width: 72px; /* iosOcclusion.alignedWidth */
  display: flex;
  flex-direction: column;
  align-items: center;
}
```

实际页面用当前窗口的返回值设置位置和宽度。以 Duo 默认返回按钮的 `48px` 宽度为例，Flex 会把按钮的左边排在 `879px`。再检查按钮和 TabBar 的完整点击区域是否避开系统保留区、摄像头、分隔区、屏幕圆角和彼此的占位。对齐宽度为 `null` 或侧边放不下时，导航按钮放在顶部，TabBar 放在底部。

**在同一坐标系内比较。** 先在窗口坐标里计算控件位置，再减去控件容器在窗口里的原点。例如，算出的按钮窗口坐标为 `(879, 136)`，容器的窗口原点为 `(20, 44)`，按钮在容器里的位置就是 `(859, 92)`。屏幕圆角以屏幕左上角为原点，窗口与屏幕坐标对齐时可直接用于计算。使用 `division` 做双栏时，同样先换算坐标，再将正文放在分隔矩形两侧。例如 `{ left: 0, top: 320, width: 951, height: 20 }` 表示分隔区从 `y = 320px` 到 `y = 340px`，上半部分内容可放在 `320px` 之前，下半部分从 `340px` 开始。

### 自绘导航栏的高度和标题对齐

导航栏贴窗口顶边时，用 `safeAreaInsets.top + navigationBarHeight` 得到从窗口顶边到导航栏下沿的总占位，正文从下沿开始。请使用窗口返回的两个值。

| 场景 | `safeAreaInsets.top` | `navigationBarHeight` | 顶部总占位 |
| --- | ---: | ---: | ---: |
| Duo 顶部共用行 | 82px | 0px | 82px |
| Duo 系统栏在侧边 | 0px | 82px | 82px |
| 普通 iPhone | 按窗口返回 | 44px | 顶部安全区 + 44px |

`navigationBarHeight` 需要基座的 Runtime 和 `getWindowInfo` UTS 插件配套支持。旧基座继续使用现有布局，Duo 侧边模式可沿用 `82px` 顶部占位。

读取 `uni.getWindowInfo().iosOcclusion?.alignedHeight`。字段有值时，将高度为 `alignedHeight` 的标题容器贴在导航栏底部，用 Flex 垂直居中。Duo 外屏和内屏都使用同一段布局代码。以 `82px` 总高和 `68px` 对齐高度为例，标题容器占 `y = 14–82px`，标题中心在 `y = 48px`。

```css
.custom-nav {
  position: relative;
  /* height 由页面绑定为 (safeAreaInsets.top + navigationBarHeight) + 'px' */
}
.custom-nav-title {
  position: absolute;
  bottom: 0;
  /* height 由页面绑定为 iosOcclusion.alignedHeight + 'px' */
  flex-direction: row;
  align-items: center;
}
```

标题容器的左右边界按当前按钮和系统保留区计算。`alignedHeight` 需要 Runtime 和 getWindowInfo 插件同时支持。普通 iPhone、遮挡位于下角或当前窗口没有有效对齐数据时，该值为 `null`。字段为空或旧基座未提供时，保留当前页面的标题布局。

### 在窗口变化时更新布局

在 `onReady` 首次计算，在 `onShow` 和 `onResize` 时重新读取窗口信息。按上面的步骤得到按钮或 TabBar 的候选位置后，可以用矩形相交判断检查它是否碰到遮挡。下面的 `overlapsOcclusion` 接收的是控件在窗口里的矩形。

```vue
<script setup lang="ts">
type Rect = { left: number; top: number; width: number; height: number }

const windowInfo = shallowRef<ReturnType<typeof uni.getWindowInfo> | null>(null)

function updateLayout() {
  windowInfo.value = uni.getWindowInfo()
}

function refreshAfterReady() {
  if (windowInfo.value != null) updateLayout()
}

function overlapsOcclusion(control: Rect): boolean {
  const info = windowInfo.value
  if (info == null) return false

  const overlaps = (rect: { left: number; top: number; right: number; bottom: number }) =>
    control.left < rect.right && control.left + control.width > rect.left &&
    control.top < rect.bottom && control.top + control.height > rect.top

  const system = info.iosOcclusion
  return (system != null && overlaps(system)) || (info.cutoutArea ?? []).some(overlaps)
}

onReady(updateLayout)
onShow(refreshAfterReady)
onResize(refreshAfterReady)
</script>
```

以上表的右侧遮挡为例，`overlapsOcclusion({ left: 881, top: 136, width: 44, height: 44 })` 返回 `false`。如果候选按钮的 `top` 改为 `110`，按钮会碰到系统区域，同样的判断会返回 `true`。

<!-- uni-foldState 插件发布后恢复本节。
### 监听折叠状态

页面首次显示时读取 `uni.getWindowInfo().foldState`。需要随折叠状态切换功能时，在支持该能力的 App iOS 蒸汽模式基座上注册 `uni.onFoldStateChange(listener)`。回调接收 `{ foldState }`，注册返回监听编号，页面卸载时调用 `uni.offFoldStateChange(id)`。注册时不会立即补发当前状态。

| `foldState` | 含义 |
| --- | --- |
| `folded` | 折叠 |
| `unfolded` | 展开 |
| `partiallyFolded` | 半折叠 |
| `unknown` | 状态未知或平台无法获取 |

目前只有运行 iOS 27.1 及以上版本的 iPhone Duo 在 App iOS 蒸汽模式下支持获取折叠状态。其他 iOS 设备、Android 和 HarmonyOS 设备均返回 `unknown`。即使在 iPhone Duo 上，使用非蒸汽模式或系统暂时无法提供铰链状态时，也会返回 `unknown`。

折叠状态用于切换业务功能，布局仍在 `onResize` 中根据窗口几何更新。
-->

[窗口信息 API](https://doc.dcloud.net.cn/uni-app-x/api/get-window-info.html) · [页面 onResize 生命周期](https://doc.dcloud.net.cn/uni-app-x/page.html)
