# 编译到web端

> 新增于4.0版本

- 与App版相比，web版有几个较大的差别：
1. web版是一个spa的单页应用，而app是多页的。
2. pages.json配置的导航栏和tabbar，在web端并非原生的，而是网页的一部分。虽然uvue页面仍然是在导航栏和tabbar之间的，但在web平台，开发者可以直接操作导航栏和tabbar的dom。

- 与 uni-app Web 相比，uni-app x 编译到 Web 平台时，有几处不同：
1. 如果使用uts代码，会走[uts2js](../uts/uts2js.md)逻辑，会注入UTSJSONObject。如果使用ts/js则无法使用UTSJSONObject。
2. 重置了css，拉齐App布局引擎，比如统一使用flex布局。详见[css重置](../css/README.md#css-reset)

## 蒸汽模式注意事项@vapor

> Web 蒸汽模式新增于 HBuilderX 5.41。

uni-app x 蒸汽模式 web平台，去掉虚拟DOM，同时搭配了全新的高性能UI组件系统。

view、text、image组件直接被拍平为单层 div、span、img，不再使用组件和自定义标签。其他组件的层级也大幅减少，大多拍平成了一层。

这套方案的性能超过了React及其生态中的各种UI库。

传统的 web UI库，PC和手机窄屏大多是两套库，也不具备跨小程序和APP的能力，性能不够极致，没有externalClass这套样式自定义机制。

uni-app x 的内置组件 和 uni-ui x 扩展组件，均全面地支持跨平台、跨宽窄屏、暗黑模式、CSS变量控制主题、国际化、键盘、鼠标和触屏适配。

随着折叠屏的流行，2027年4月起，Apple和Google要求强制上架应用适配折叠屏。一套同时能在PC、手机窄屏、手机宽屏下均良好运行的UI库，对开发者变的更为重要。

举一个例子：[uni-calendar-picker](../component/uni-ui-x/uni-calendar-picker.md)，日期范围选择，
- 在不同的屏幕均有最佳的效果
	* PC宽屏是贴在选择触发器下面的左右2个日历（dropdown方式）
	* 手机窄屏是底部弹出的上下2个日历（bottom sheet方式）
	* 手机宽屏是底部弹出的左右2个日历（bottom sheet方式）
- 在触屏上，日历的点击区域加大以方便手指点击，鼠标操作时则宽高收窄，让界面更精致。
- 日历同时是一个非常要求性能的组件，在App中，日历内容均拍平，可以做到比大多数日历组件更高的渲染性能。
- 日历内部有复用机制，创建万年历也没有任何性能压力。
- 日历内置了中、英、法、拉丁、日、韩、阿拉伯等十几种语言，并可以扩展。
- 日历中所有子元素都可以通过external-class自由定制样式


### Vue 与组件库

Vue API 和第三方插件的兼容性，参见[蒸汽模式兼容性注意事项](../vue/README.md#vapor-compatibility)。

- 页面、App 和自定义组件中的业务脚本需使用 `<script setup>` 组合式写法，不支持选项式 API 和 mixin。原有 `data`、`methods`、`computed`、`watch` 等选项需改为对应的组合式写法；纯模板组件无需额外添加脚本。
- Web Vapor 不支持使用 JSX/TSX 编写页面和组件，请使用 `<template>` 编写视图。
- 第三方组件和插件需要确认是否兼容 Vapor。仅声明支持 Vue 3，不代表支持 Vapor；依赖 `render()`、`h()`、VNode 或 Vue 实例内部结构的实现需要单独适配。
- Web 蒸汽模式目前暂不支持服务端渲染（SSR）。

vue 官方库目前处于 RC 状态，主要是因为ssr和jsx/tsx还不够成熟。目前 uni-app x 蒸汽模式暂未使用相关功能。

### DOM 与元素查询

- 内置组件的 DOM 结构与非蒸汽模式不同。迁移时需要检查对 `uni-view`、`uni-text` 等旧 DOM 标签名、组件内部节点层级及 Custom Element 原型的依赖。业务元素建议通过 id、class、ref 或框架查询 API 获取，自动化测试和埋点中的 DOM 选择器也需要检查。
- 自 HBuilderX 5.41 起，Web 蒸汽模式和 VDOM 模式下的 [icon 组件](../component/icon.md#web-icon) 在 `type` 为 `info`、`success_no_circle`、`warn` 或 `search` 时，使用内置字体代替 SVG。样式和自动化测试不应依赖这些图标内部的 `svg` 节点。

### CSS 与布局

- web平台蒸汽模式uni-app页面滚动调整为了区域滚动，以便能更好的处理页面根节点相关的布局，受限于VDOM模式使用浏览器页面滚动实现的uni-app页面滚动，给页面设置padding-bottom、tabBar页面内根节点使用flex: 1样式等问题难以解决，改为区域滚动后这些问题就不存在了。受此改动影响，pages.json内不再支持`titlePenetrate`（导航栏点击穿透）配置。
- Web 蒸汽模式使用[样式隔离策略 2.0](../css/common/style-isolation.md)。普通组件内部默认不受全局和页面 class 的影响。如果原有代码依赖外部 class 修改组件内部样式，需要按该策略调整。
- [将页面作为组件使用](../page.md#page-as-component)时，页面内部的样式默认仍可能受 `App.uvue` 中同名 class 的影响。如需隔离全局样式，建议将复用内容抽成普通组件。
- 项目样式中的 `view`、`text`、`image` 等标签选择器可以继续使用。依赖非蒸汽模式下 `uni-*` 旧 DOM 标签的选择器需要调整，业务样式建议优先使用 class。
- Web 蒸汽模式使用 `--uni-page-bg` 和 `--uni-text` 设置默认的[页面背景色与文字颜色](#default-colors)。
- `page` 的背景和 CSS 变量仅作用于页面容器，不再额外应用到 `body`。供多个页面或挂载到 `body` 的弹层、Teleport 内容使用的全局 CSS 变量，建议在 `App.uvue` 全局样式的 `:root` 中定义；页面局部变量仍可定义在 `page` 中。
- 直接调用 UniElement 的 `style.setProperty()` 时，不再自动转换 rpx/upx。例如 `element.style.setProperty('width', '100rpx')`，需改为 `element.style.setProperty('width', uni.rpx2px(100) + 'px')`。样式表和模板 `:style` 中的 rpx/upx 仍会转换。
- pages.json内的rpxCalcMaxDeviceWidth、rpxCalcBaseDeviceWidth、rpxCalcIncludeWidth选项不再支持，rpx在web蒸汽模式下被转化为vw单位。
- 浏览器版本要求高于非蒸汽模式，详见[运行与发行](#dev-and-build)。

### dataset

- uni 元素的 dataset 使用 [UniDOMStringMap](../api/dom/unielement.md#dataset)，并非浏览器普通元素的 DOMStringMap。Web 蒸汽模式下，`setAttribute('data-xxx', ...)`、`removeAttribute('data-xxx')` 与 dataset 不再联动。原有依赖这种联动的代码，需要改为通过模板绑定或 dataset API 维护数据。

### 组件属性

- Web 蒸汽模式不支持 text 的 `space`、`decode` 属性。原有页面如果依赖这些属性处理空格或实体解码，需要调整。
- Web 蒸汽模式下，`scroll-view` 不支持下拉刷新。详见 [scroll-view 组件文档](../component/scroll-view.md)。
- 内置组件的属性、事件和方法以各组件的兼容性说明为准，迁移时需核对实际使用的能力。

## web运行失败注意事项@faq

- 在比较早的HBuilderX版本中创建的uni-app x项目，特征是项目根目录是app.vue而不是app.uvue。这样的项目运行web会失败。需替换index.html和app.uvue这2个文件，可以新建项目从中复制，也可以从hello uni-app x示例项目复制。

## vue

### 特性支持情况

#### v-once

Web VDOM 模式下，view、text 等内置组件通过 Vue 组件实现，其子内容通过插槽渲染。对组件使用 `v-once` 时，插槽内容仍可能随响应式数据变化而更新，因此不能依赖它冻结组件的子内容。

Web 蒸汽模式下，view、text 编译为原生节点，不经过上述组件插槽渲染路径，`v-once` 可以使其模板内容只渲染一次。

#### v-memo

Web 蒸汽模式不支持 `v-memo`，使用时会产生编译告警，该指令被忽略。`v-memo` 用于缓存 VNode、跳过虚拟 DOM 更新，不适用于 Vapor 的更新机制。

### refs@refs

使用 ref 获取内置组件时，得到的是对应的 Element，而不是 Vue 组件实例。从 uni-app Web 迁移时，原有通过 ref 调用组件方法的代码，需要按对应 Element API 调整。

```vue
<template>
  <view ref="viewRef"></view>
</template>
<script setup>
const viewRef = ref<UniElement | null>(null)
onMounted(() => {
  console.log(viewRef.value) // 此时获取到的是UniElement
})
</script>
```

### vue实例相关属性类型问题

> 如下选项式示例仅为演示部分类型问题。组合式下通常不需要这样获取$props、$data、$refs等属性，直接使用defineProps、ref、reactive即可，无类型问题。

为保证运行性能，app安卓端vdom模式部分属性（如：$data、$refs）被转为了Map类型（安卓端map支持使用下标访问），而web端仍是普通对象或proxy。为保证多端代码一致，在使用这些属性时可以统一为下标访问。

```vue
<template>
  <view></view>
</template>
<script setup>
const ins = getCurrentInstance()!.proxy
const props = defineProps({
	name: {
		type: String,
		default: 'default name'
	}
})
onMounted(() => {
	console.log(ins!.$props['name'])
})
</script>
```

### ComponentPublicInstance类型

> 如下选项式示例仅为演示ComponentPublicInstance类型问题，组合式下通过getCurrentInstance()!.proxy获取的componentPublicInstance没有类型问题。

目前已知组件使用emits会导致this不能直接传递给ComponentPublicInstance类型，需要as一下。

```ts
function log(ins: ComponentPublicInstance) {
  console.log(ins);
}

export default {
  emits: ['change', 'input'],
  methods: {
    buttonClick() {
      log(this as ComponentPublicInstance)
    }
  }
}
```

如下为进阶说明，可以不看

我们在代码中用到的ComponentPublicInstance为省略泛型的写法，最终推导出的ComponentPublicInstance类型为：

```ts
// 此处为方便说明，省略了很多属性、简化了写法
type ComponentPublicInstance = {
  $emit: (event: string, ...args: any[]) => void
}
```

对于使用了emits的组件，最终推导出来的this对应的类型为：

```ts
// 此处为方便说明，省略了很多属性、简化了写法
type XxxComponentPublicInstance = {
  $emit: (event: 'change' | 'input', ...args: any[]) => void
}
```

在将XxxComponentPublicInstance类型的this值赋值给ComponentPublicInstance类型的参数时，由于$emit类型无法兼容导致编译报错。

下面我们只看$emit的类型

```ts
type ComponentPublicInstanceEmit = (event: string, ...args: any[]) => void
type XxxComponentPublicInstanceEmit = (event: 'change' | 'input', ...args: any[]) => void
```

对于ComponentPublicInstanceEmit类型的函数A来说，event参数可以接收任意字符串，如果将其赋值为只能接收'change' | 'input'作为event参数的函数B，这时候用户如果将event参数设为'click'则函数B无法处理，而函数A的类型定义又可以接收'click'，所以ts并不允许这种行为。

但是反过来则是可以的XxxComponentPublicInstanceEmit类型的函数A可以被重新赋值为ComponentPublicInstanceEmit类型的函数。

总结一下就是ts在比较函数参数是否兼容时使用逆变（contravariance）而非协变（covariance），这两个名词定义比较复杂，结合上述示例理解即可。

### 注意事项

- data内$开头的属性不可直接使用`this.$xxx`访问，需要使用`this.$data['$xxx']`，这是vue的规范。目前安卓端VDOM模式可以使用this.$xxx访问是Bug而非特性，请勿使用此特性。
- 安卓端VDOM模式由于kotlin特性组件内部使用组件data内定义的属性时this可以省略，请勿在web端使用此特性。
- web端由于是一个单页应用，使用`$root`会获取应用根组件，而不是页面根组件。而安卓端是多页应用，`$root`获取的是页面根组件。
- web端使用`$parent`会获取父组件（含内置组件），安卓端只会获取父级非内置组件，web端后续会调整，请勿利用此特性。
- web端切换页面后上一个页面的元素、组件会从dom树上移除，并触发组件及页面的`deactivate`生命周期，此时部分dom事件无法触发（如：transitionEnd）。可以视情况使用`activate`、`deactivate`生命周期重新触发dom相关操作。

## uts

参考：[类型兼容性](../uts/type-compatibility.md)

## css

### 默认样式

为保证多端统一，uni-app-x编译到web端时，内置组件根元素带有一些默认样式，详情参考：[uvue css使用](../css/README.md)。如果是使用`document.createElement`等方式自行创建的html元素不会有这些默认样式。

#### 页面背景色与文字颜色 @default-colors

自 HBuilderX 5.41 起，Web 蒸汽模式使用以下内置 CSS 变量设置页面的默认背景色和文字颜色：

| 默认样式 | CSS 变量 | 浅色主题（`light`） | 深色主题（`dark`） |
| --- | --- | --- | --- |
| 页面背景色 | `--uni-page-bg` | `#ffffff` | `#191919` |
| 文字颜色 | `--uni-text` | `#000000` | `#e5e5e5` |

可在 [uni.css](../collocation/uni-css.md#scope) 中通过 `:root` 修改这些默认值。完整的变量列表及平台兼容性见[预置的 CSS 变量](../css/common/function.md#preset-var)。

### 样式格式自动转化

通过element.style.xxx设置样式时，web端会自动将样式进行转化，具体取决于浏览器。

例如：

```ts
element.style.color = '##FF0000'
element.style.color === 'rgb(255, 0, 0)' // true
```

### fixed定位

position: fixed定位时，web端为相对于整个浏览器页面进行定位，app端为相对于页面（除导航栏、tabbar）定位。可以使用[css变量](../css/common/function.md)使两端表现一致

```css
.fixed {
  position: fixed;
  width: 100px;
  height: 100px;
  background-color: #FF0000;
  left: 10px;
  /*
   * HBuilderX 4.52之前只能使用--window-top，不可使用--uni-safe-area-inset-top
	 * App端蒸汽模式5.31+起支持calc
   */
  top: calc(var(--uni-safe-area-inset-top) + 10px);
}
```

## api

uni相关的异步api在web端不传回调时会返回promise（详情参考：[API Promise 化](https://uniapp.dcloud.net.cn/api/#api-promise-%E5%8C%96)）。但是由于目前缺少此用法的类型定义，使用返回的Promise无法通过编译。另外安卓端暂未实现此功能，建议不要使用此特性。

## 特性支持

- [x] 宽屏适配
- [x] 暗黑模式
- [x] 国际化
- [x] 地图
- [x] uni-push2.0
- [x] [服务端渲染](ssr.md) 新增于HBuilderX 4.18，仅非蒸汽模式支持
- [ ] [接口Promise化](https://uniapp.dcloud.net.cn/api/#api-promise-%E5%8C%96)

## 运行与发行@dev-and-build

VDOM 模式和蒸汽模式在运行与发行时的最低浏览器版本，见首页 FAQ 中的[最低版本要求](../readme.md#minimum-version)。

Web 蒸汽模式的基础布局样式使用 CSS [`:where()`](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Selectors/:where) 选择器，运行和发行时均需浏览器原生支持。

### 运行与发行的区别

- **运行到 Web** 时，编译器不会为低版本浏览器降级项目中的 JavaScript 语法。建议使用最新版浏览器调试。自 HBuilderX 4.28 起，浏览器打开后会自动触发其余页面的编译，减少首次跳转的等待时间。
- **发行到 Web** 时，编译器会按目标浏览器转译 JavaScript 语法。建议在项目需要支持的最低版本浏览器上测试发行产物。

语法转译不会自动补齐浏览器缺少的原生 API。如果业务代码或第三方依赖使用了较新的 JavaScript API，请确认目标浏览器是否支持，必要时引入相应的 polyfill。

### Web 蒸汽模式下的组件和 API 兼容性@vapor-compatibility

以下版本要求仅针对对应功能。未列出额外版本要求的浏览器，仍需满足蒸汽模式的最低版本要求。

#### 需要更高浏览器版本的功能

| 功能 | 额外要求 |
| --- | --- |
| [uni.createWorker](../api/create-worker.md#createworker) | 运行和发行时均使用[模块化 Worker](https://developer.mozilla.org/zh-CN/docs/Web/API/Worker/Worker)（`type: 'module'`），需 Safari 15、iOS Safari 15 或 Firefox 114 及以上版本。仅支持传统 Worker 的浏览器可能无法加载脚本。 |
| [uni.setKeepScreenOn](../api/screen-brightness.md#setkeepscreenon) | 开启屏幕常亮依赖 [`navigator.wakeLock`](https://developer.mozilla.org/zh-CN/docs/Web/API/Navigator/wakeLock)，需 Safari 16.4、iOS Safari 16.4 或 Firefox 126 及以上版本。页面需可见且处于 HTTPS 等安全上下文。添加到 iOS 主屏幕的独立 Web 应用需 iOS 18.4 及以上版本。 |
| [uni.getClipboardData](../api/clipboard.md#getclipboarddata) | 读取系统剪贴板依赖 [`navigator.clipboard.readText()`](https://developer.mozilla.org/zh-CN/docs/Web/API/Clipboard/readText)，需要 HTTPS 等安全上下文。Firefox 从 125 起支持，需在点击等用户操作的事件处理函数中调用。读取失败时可允许用户手动粘贴。 |
| [Canvas 2D](../api/canvasrenderingcontext2d.md) | [`roundRect()`](https://developer.mozilla.org/zh-CN/docs/Web/API/CanvasRenderingContext2D/roundRect) 从 Chrome 99、Safari 16、Firefox 112、Edge 99、iOS Safari 16 起支持。[`isContextLost()`](https://developer.mozilla.org/zh-CN/docs/Web/API/CanvasRenderingContext2D/isContextLost) 从 Chrome 99、Firefox 125、Edge 99 起支持，Safari 和 iOS Safari 暂不支持。调用前可先检查方法是否存在。 |

#### 组件表现差异

| 组件或 API | 可能出现的差异 |
| --- | --- |
| [scroll-view](../component/scroll-view.md)、[list-view](../component/list-view.md)、[waterflow](../component/waterflow.md) | Safari 和 iOS Safari 从 15.4 起支持 CSS [`scroll-behavior: smooth`](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Properties/scroll-behavior)。更早版本即使设置了 `scroll-with-animation`，也可能直接滚动到目标位置。 |
| [picker-view](../component/picker-view.md)、[picker-view-column](../component/picker-view-column.md)、[picker](../component/picker.md) | 在 Safari 和 iOS Safari 中，15.4 之前的版本对齐选中项时可能没有滚动动画。16 之前的版本不支持 [`overscroll-behavior`](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Properties/overscroll-behavior)，`picker` 的选项列表滚动到边界后，背景页面可能跟随滚动。 |
| [input](../component/input.md)、[textarea](../component/textarea.md)、[editor](../component/editor.md) | Firefox 桌面版从 95 起、Android 版从 79 起支持 [`inputmode`](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Global_attributes/inputmode)。更早版本可能忽略键盘类型提示，`editor` 设置 `type="none"` 后仍可能弹出软键盘。Firefox 94 之前，`input` 和 `textarea` 的 `confirm-type` 可能无法通过 [`enterkeyhint`](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Global_attributes/enterkeyhint) 改变确认键文字。 |
| [slider](../component/slider.md) | Firefox 85、Safari 15.4、iOS Safari 15.4 之前不支持 [`:focus-visible`](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Selectors/:focus-visible)，键盘操作时可能看不到组件自定义的焦点轮廓。Safari 15、iOS Safari 15.5 之前，浏览器可能忽略 [`preventScroll`](https://developer.mozilla.org/zh-CN/docs/Web/API/HTMLElement/focus)，滑块获得焦点时页面可能随之滚动。 |
| [scroll-view](../component/scroll-view.md)、[uni.showActionSheet](../api/action-sheet.md) | Chrome 和 Edge 从 121 起、Safari 和 iOS Safari 从 18.2 起支持 [`scrollbar-width`](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Properties/scrollbar-width)。更早版本的 `scroll-view` 可能显示默认宽度的滚动条，较长的操作菜单可能无法隐藏滚动条。 |
| [image](../component/image.md) | 图片加载失败时，旧版 Firefox（如 Firefox 78）可能显示默认的破图图标。可通过 `@error` 事件切换到自定义占位图。 |

#### 设备、权限和安全策略限制

- [video](../component/video.md) 的有声自动播放和全屏播放受浏览器策略限制，建议提供手动播放和全屏按钮。
- [web-view](../component/web-view.md) 使用 iframe 嵌入网页。目标网站通过 `X-Frame-Options` 或 CSP 的 `frame-ancestors` 禁止嵌入时，页面无法显示。
- 主线程与 Worker 通过 [`SharedArrayBuffer`](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer) 共享内存时，需要安全上下文和跨源隔离。Safari 和 iOS Safari 从 15.2 起支持共享内存。通过 `postMessage()` 传递普通消息无需配置跨源隔离。
- [uni.getNetworkType](../api/get-network-type.md) 和 [uni.onNetworkStatusChange](../api/network-status-change.md) 在浏览器不支持 [`navigator.connection`](https://developer.mozilla.org/zh-CN/docs/Web/API/Navigator/connection) 时只能区分在线和离线，在线时网络类型为 `unknown`，离线时为 `none`。
- [uni.startAccelerometer](../api/accelerometer.md) 和 [uni.startCompass](../api/compass.md) 依赖设备传感器和浏览器授权。建议在用户点击时启动，以便浏览器弹出授权提示。
- [uni.getLocation](../api/get-location.md) 和 [uni.startLocationUpdate](../api/location-change.md) 使用浏览器定位时，需要 HTTPS 等安全上下文和用户授权。

## 配置devServer允许跨域请求服务器@dev-server

开发web应用时，如果服务端未允许客户端请求的地址跨域，则客户端无法访问服务端接口。此时可以通过vite提供的代理功能实现正常访问服务器接口。详情参考：[vite server.proxy](https://cn.vitejs.dev/config/server-options#server-proxy)

如下为配置示例：

项目根目录下新增`vite.config.js`, 内容如下

```js
// vite.config.js
import {
  defineConfig
} from 'vite';
import uni from '@dcloudio/vite-plugin-uni';

export default defineConfig({
  plugins: [uni()],
  server: {
    proxy: {
      // 如下写法转化请求地址
      // http://localhost:5173/api/
      // -> https://httpbin.org/
      '/api': {
        target: 'https://httpbin.org',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      }
    },
  }
});
```

开发期间将请求地址修改为`/api/xxx`，示例如下

```js
let base = 'https://httpbin.org/'
if(process.env.NODE_ENV === 'development') {
  base = '/api/' // 开发期间请求/api/xxx为网页所在地址的同源地址，不存在跨域问题
}
uni.request({
  method: 'POST',
  url: base + 'post',
  success(res) {
    console.log(res)
  },
  fail(err) {
    console.error(err)
  }
})
```

## 配置开发 HTTPS@https

在 HBuilderX 中通过 `manifest.json` 启用 web 端 HTTPS 时，开发服务器使用的是仅用于调试的证书，浏览器通常不会将其识别为受信任证书，因此可能出现“连接不安全”之类的提示。该方式适合快速启动本地 HTTPS 调试，但不适用于需要指定证书文件、对接本地受信任证书链，或进行更严格联调验证的场景。

如果需要使用开发者自行生成的证书，请不要继续在 `manifest.json` 中配置 HTTPS，而应改为在项目根目录新增 `vite.config.js`，通过 Vite 的 `server.https` 进行显式配置。同时，请删除 `manifest.json` 中与 web 端 HTTPS 相关的配置，避免与 `vite.config.js` 中的设置重复或产生冲突。

示例配置如下：

```js
// vite.config.js
import fs from 'fs'
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig({
  plugins: [uni()],
  server: {
    https: {
      key: fs.readFileSync('./cert/localhost-key.pem'),
      cert: fs.readFileSync('./cert/localhost.pem'),
    },
  },
})
```

证书文件路径请按项目实际情况调整。完成配置后，重新运行到 web 端即可使开发服务器使用指定证书。

## 其他注意事项

以下为非蒸汽模式的历史说明，Web 蒸汽模式的 DOM 差异见[蒸汽模式注意事项](#vapor)。

- 4.02之前的版本内置组件的tagName、nodeName与安卓端不同，web端和安卓端相比多了`UNI-`前缀，例如web端为`UNI-VIEW`、`UNI-IMAGE`，安卓端为`VIEW`、`IMAGE`。此问题已在HBuilderX 4.02版本修复，web端移除了UNI-前缀。
