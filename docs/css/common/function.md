# CSS 方法

## var

### 兼容性 <Help /> 
 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- |
| 4.0 | 4.0 | 4.11 | 4.61 |

> uni-app x 4.0+ 提供内置 CSS 变量。
> uni-app x 4.52+ 全平台提供了安全区域相关 CSS 变量 --uni-safe-area-inset-* 。
> uni-app x 4.71+ App平台补充了自定义css变量
> uni-app x 5.25+ App平台 蒸汽模式 useComputedStyle 支持 css 变量。同时基于useComputedStyle的input、textarea、loading也支持了css变量

### 预置的 CSS 变量 @preset-var

uni-app x 预置了一批CSS变量，包括安全区、主题色和长度。

#### 安全区 @safe-area

| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| --uni-safe-area-inset-top | Web: 4.52; Android: 4.51; iOS: 4.51<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: x | 页面安全区域距离顶部边界距离，单位为px |
| --uni-safe-area-inset-bottom | Web: 4.52; Android: 4.51; iOS: 4.51<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: x | 页面安全区域距离底部边界距离，单位为px |
| --uni-safe-area-inset-left | Web: 4.52; Android: 4.51; iOS: 4.51<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: x | 页面安全区域距离左边边界距离，单位为px |
| --uni-safe-area-inset-right | Web: 4.52; Android: 4.51; iOS: 4.51<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: x | 页面安全区域距离右边边界距离，单位为px |
| --status-bar-height | Web: 4.0<br/>Vapor: Android: x; iOS: x; HarmonyOS: x<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 系统状态栏高度 |
| ~~--window-top~~ | Web: 4.0<br/>Vapor: Android: x; iOS: x; HarmonyOS: x<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 内容区域距离顶部的距离，已废弃，推荐使用 --uni-safe-area-inset-top |
| ~~--window-bottom~~ | Web: 4.0<br/>Vapor: Android: x; iOS: x; HarmonyOS: x<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 内容区域距离底部的距离，已废弃，推荐使用 --uni-safe-area-inset-bottom |

- `--status-bar-height`的使用场景：当设置pages.json中的 `"navigationStyle":"custom"` 取消原生导航栏后，由于窗体为沉浸式，占据了状态栏位置。此时可以使用一个高度为 `var(--status-bar-height)` 的 view 放在页面顶部，避免页面内容出现在状态栏上。App平台自4.61版本开始自动响应状态栏高度的变化动态调整页面布局
- `--uni-safe-area-inset-xxx` 的使用场景：
  1. `--uni-safe-area-inset-xxx`为安全区域边界到`position: fixed;`定位相对的区域边界距离。其中安全区域已规避LeftWindow、TopWindow、RightWindow、NavigationBar、TabBar。
  2. 在 App 和 小程序 平台，pages.json中配置的导航栏和tabbar是原生的，页面内容只能在这个区域中间。而在 Web 端，不存在原生导航栏和 tabBar，由前端 view 模拟，所以页面内容如果使用绝对定位的话，就会和 Web 平台的导航栏、tabbar重叠。为了避免重叠，可以使用`--uni-safe-area-inset-xxx`系列css变量来设置位置。例如，在有tabbar页面的需要设置了一个固定位置的居底 view，如果单纯的在css中设置 bottom 为 0 ，那么在小程序和 App 端是在 tabBar 上方，但在 Web 端会与 tabBar 重叠。此时可设置 bottom 为 css变量 `--uni-safe-area-inset-bottom`，不管在哪个端，都是固定在 tabBar 上方。因为该值在 Web 平台，会自动避让导航栏高度。
  3. Web 平台有 LeftWindow 、TopWindow、RightWindow 等宽屏适配时的页面，绝对定位时也需要避让，避免把内容显示在其他页面上。`--uni-safe-area-inset-xxx` 系列css变量也已经内部自动处理各种Window。
  4. 除了兼容处理导航栏和tabbar、兼容LeftWindow等宽屏Window之外，`--uni-safe-area-inset-xxx` 系列css变量，还兼容了手机屏幕的安全区，避让了底部手势横条、摄像头挖孔区等。确保使用了本系列变量的内容不会和屏幕上这些内容重叠。

- `--window-top` 和 `--window-bottom` 已经废弃，推荐使用 `--uni-safe-area-inset-top` 和 `--uni-safe-area-inset-bottom` 替代。废弃原因是：
  1. 这2个css变量仅处理了导航栏和tabbar，未处理LeftWindow等Window、未处理手机屏幕的底部手势横条和摄像头挖孔区等内容。
  2. 这2个css变量未包含left、right，宽屏适配和横屏时无法友好兼容
  3. 这2个css变量的命名未包含 `uni` 前缀，容易和开发者的代码中的自定义css变量命名冲突。
- 小程序平台目前支持 `--status-bar-height` 和 `--uni-safe-area-inset-bottom`，其他安全区相关 CSS 变量均为 `0px`。

#### 颜色值 @var-color

> **注意：** 自 HBuilder 5.41 起，Web 蒸汽模式已移除旧版主题 CSS 变量，统一使用内置主题变量。

uni-app x 的内置组件和 uni-ui 组件使用了这些 css 变量。修改这些变量后会引发组件变化。修改方式另见 [uni.css](../../collocation/uni-css.md)

| 名称 | 类型 | 浅色默认值 | 深色默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- | :- |
| --uni-primary-color | color | #007aff | #0A84FF | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 主色，用于主要按钮、高亮和选中态 |
| --uni-primary-pressed | color | #005fcc | #3188e8 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 主色按下态颜色 |
| --uni-primary-focus | color | rgba(0, 122, 255, 0.35) | rgba(64, 156, 255, 0.45) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 主色聚焦态边框颜色 |
| --uni-primary-disabled-bg | color | rgba(0, 122, 255, 0.6) | rgba(0, 122, 255, 0.6) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 主色按钮禁用态背景色 |
| --uni-primary-disabled-color | color | rgba(255,255,255,0.6) | rgba(255,255,255,0.6) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 主色按钮禁用态前景色 |
| --uni-system-blue | color | #007aff | #0A84FF | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统蓝色 |
| --uni-system-green | color | #34c759 | #40d878 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统绿色，用于成功、完成和通过等状态 |
| --uni-system-indigo | color | #5856d6 | #818cff | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统靛蓝色，用于分类、标签或次级强调 |
| --uni-system-orange | color | #ff9500 | #ff9f45 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统橙色，用于警告或次要强调 |
| --uni-system-red | color | #ff3b30 | #ff5b5f | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统红色，用于错误、危险和删除等操作 |
| --uni-badge-bg | color | #fa5151 | #fa5151 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 角标badge背景色 |
| --uni-system-yellow | color | #ffcc00 | #ffd65a | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统黄色，用于评分、待办或需注意的提示 |
| --uni-text | color | #000000 | #e5e5e5 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 主要文字颜色，用于主标题、正文、常规文字及边框箭头 |
| --uni-secondary-text | color | rgba(60, 60, 67, 0.8) | rgba(255, 255, 255, 0.6) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 次级文字颜色，用于副标题、辅助信息等次要文字 |
| --uni-tertiary-text | color | rgba(60, 60, 67, 0.6) | rgba(255, 255, 255, 0.5) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 三级文字颜色，用于列表项备注等较弱提示 |
| --uni-quaternary-text | color | rgba(60, 60, 67, 0.3) | rgba(255, 255, 255, 0.24) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 四级文字颜色，用于最低权重的辅助说明 |
| --uni-link | color | #007aff | #409cff | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 超链接文字颜色 |
| --uni-placeholder-text | color | rgba(60, 60, 67, 0.5) | rgba(255, 255, 255, 0.4) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 输入占位文字颜色 |
| --uni-disabled-text | color | rgba(60, 60, 67, 0.3) | rgba(255, 255, 255, 0.3) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 禁用文字颜色 |
| --uni-field-fill | color | #ffffff | #232323 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 填选类组件背景色，用于 checkbox、radio 未选中背景，以及非 bare 模式下 easyinput、combobox、data-picker、calendar-picker 的输入区域背景 |
| --uni-button-fill | color | #f8f8f8 | #343434 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 有边框可点击组件背景色，用于非 primary 且非 plain 的 button |
| --uni-noborder-click-fill | color | #e9e9e9 | #343434 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 无边框可点击组件背景色，用于 switch、slider 未选中区域及 number-box |
| --uni-disabled-bg | color | rgba(0, 0, 0, 0.04) | rgba(255, 255, 255, 0.04) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 禁用表单项背景色 |
| --uni-tabbar-bg | color | #f7f7f7 | #222222 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | tabBar 背景色 |
| --uni-page-bg | color | #ffffff | #191919 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 页面主背景色 |
| --uni-secondary-bg | color | #f2f2f7 | #222222 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 次级内容区域背景色，位于页面主背景之上 |
| --uni-tertiary-bg | color | #ffffff | #2c2c2c | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 第三级内容区域背景色，位于次级内容区域内部 |
| --uni-page-bg-grouped | color | #f2f2f7 | #191919 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 包含卡片分组的页面背景色 |
| --uni-card-bg | color | #ffffff | #222222 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 卡片分组背景色 |
| --uni-card-secondary-bg | color | #f2f2f7 | #2b2b2b | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 次级卡片分组背景色 |
| --uni-hover-bg | color | rgba(0, 0, 0, 0.04) | rgba(255, 255, 255, 0.06) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 鼠标悬停时的背景色 |
| --uni-dropdown-bg | color | #ffffff | #252525 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 下拉弹层背景色 |
| --uni-modal-bg | color | #ffffff | #272727 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 对话框、模态框和警告弹层的主背景色 |
| --uni-sheet-bg | color | #ffffff | #2c2c2c | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 底部弹出面板主背景色 |
| --uni-modal-secondary-bg | color | #f2f2f7 | #333333 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 弹层内部次级区域背景色 |
| --uni-modal-overlay | color | rgba(0, 0, 0, 0.55) | rgba(0, 0, 0, 0.55) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 模态弹层后方的页面遮罩颜色 |
| --uni-sheet-overlay | color | rgba(0, 0, 0, 0.55) | rgba(0, 0, 0, 0.55) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 底部弹出面板后方的页面遮罩颜色 |
| --uni-popover-shadow | color | rgba(0, 0, 0, 0.12) | rgba(0, 0, 0, 0.28) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 浮动弹层阴影颜色 |
| --uni-modal-shadow | color | rgba(0, 0, 0, 0.16) | rgba(0, 0, 0, 0.34) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 模态弹层阴影颜色 |
| --uni-separator | color | #e7e7e8 | #38383b | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 不透明分割线颜色 |
| --uni-separator-glass | color | rgba(60, 60, 67, 0.29) | rgba(255, 255, 255, 0.1) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 半透明分割线颜色，适用于玻璃材质效果 |
| --uni-border | color | #e5e5e5 | #383838 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 组件边框颜色 |
| --uni-system-gray | color | #8e8e93 | #999999 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统灰色，用于图标、边框或占位图形 |
| --uni-system-gray-2 | color | #aeaeb2 | #777777 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统二级灰色，用于图标、边框或占位图形 |
| --uni-system-gray-3 | color | #c7c7cc | #606060 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统三级灰色，用于图标、边框或占位图形 |
| --uni-system-gray-4 | color | #d1d1d6 | #484848 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统四级灰色，用于图标、边框或占位图形 |
| --uni-system-gray-5 | color | #e5e5ea | #353535 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统五级灰色，用于图标、边框或占位图形 |
| --uni-system-gray-6 | color | #f2f2f7 | #252525 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 系统六级灰色，用于图标、边框或占位图形 |
| --uni-border-obvious | color | #d1d1d1 | #656565 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 更明显边框颜色 |
| --uni-danger-bg | color | #cf5148 | #cf5148 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 删除操作的背景色 |
| --uni-text-on-primary | color | #ffffff | #ffffff | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 背景色为primary时的前景色，如button、radio |
| --uni-pressed-bg | color | rgba(0, 0, 0, 0.08) | rgba(255, 255, 255, 0.1) | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 按下时的背景色 |

#### 长度值 @var-length

uni-app x 的内置组件和 uni-ui 组件使用了这些 css 变量。修改这些变量后会引发组件变化。修改方式另见 [uni.css](../../collocation/uni-css.md)

| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| --uni-field-min-height | length | 32px | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 表单输入区域最小高度 |
| --uni-field-padding-left | length | 8px | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 表单输入区域左内边距 |
| --uni-field-border-radius | length | 5px | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 表单输入区域圆角半径 |
| --uni-field-icon-size | length | 30px | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 表单输入区域图标尺寸 |
| --uni-dropdown-border-radius | length | 6px | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 下拉弹层圆角半径 |
| --uni-sheet-border-radius | length | 16px | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | 底部弹出面板圆角半径 |
| --uni-tabbar-height | length | 50px | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 5.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.41<br/>Vapor: Web: 5.41; Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Web: x; Android: x; iOS: x; HarmonyOS: x | tabBar 高度 |

### 定制预置变量 @customize-preset-var

HBuilder 5.41+，App 蒸汽模式、Web 蒸汽模式和小程序可以直接通过 `var()` 引用上述预置的颜色和长度变量。全局定制方法及平台差异见 [uni.css](../../collocation/uni-css.md#scope)。

要局部修改主色，可以在页面样式中用 `page` 覆盖当前页面的主色，再用 class 为特定区域设置不同的主色。

```css
/* 当前页面使用橙色 */
page {
  --uni-primary-color: #c2410c;
}

/* 该区域及其后代使用绿色 */
.special-area {
  --uni-primary-color: #15803d;
}

.title {
  color: var(--uni-primary-color);
}
```

上例中，`.special-area` 内的标题为绿色，页面中其他使用 `.title` 的标题为橙色。

### 自定义 CSS 变量 @customvar
> HBuilder 4.71起 App平台支持自定义变量

CSS自定义变量规范参考[MDN Reference](https://developer.mozilla.org/zh-CN/docs/Web/CSS/--*)

**注意：**
App平台相比web平台，有以下差异：
- 定义变量时不支持值为var(--*) ex: --color: var(--color)
- 回退值不支持var(--*) ex: --height: var(--height1 , var(--height2))
- App平台蒸汽模式的部分组件使用了useComputedStyle，这类组件的样式支持CSS变量需HBuilder 5.25+，包括input、textarea、loading组件的class。
- HBuilder 5.41+，App 蒸汽模式支持在 `App.uvue` 全局样式及其导入的 CSS 中使用 [`:root`](./selector.md#root) 定义全局默认变量。

App平台 VDOM模式注意事项：
- App平台 VDOM模式简写属性(如padding、margin等)不支持使用var，比如：--padding: 10px 20px; padding: var(--padding);。需展开后使用，比如展开成padding-left。
- App平台 VDOM模式transtion暂不支持使用var。App平台 蒸汽模式仅transtion长写属性支持var
- App平台 VDOM模式的部分组件的样式不支持CSS变量：input、textarea 的 placeholder-style、placeholder-class；picker-view 的 indicator-style、indicator-class、mask-style、mask-class。


### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/variable/variable.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/variable/variable.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/variable/variable

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/variable/variable

>示例
```vue
<template>
  <view class="page">
    <view class="status-bar-height">
      <text class="light-label">通过var(--status-bar-height)获取状态栏高度</text>
    </view>
    <view class="status-bar-window" :style="{ height: statusBarHeight + 'px' }">
      <text class="dark-label">通过uni.getWindowInfo获取状态栏高度</text>
    </view>
    <view class="status-bar-unipage" :style="{ height: statusBarHeight2 + 'px' }">
      <text class="dark-label">通过this.$page.statusBarHeight获取状态栏高度</text>
    </view>
    <view class="window-top">
      <text class="light-label">window top</text>
    </view>
    <view class="window-bottom">
      <text class="light-label">window bottom</text>
    </view>

    <view class="uni-safe-area-inset-top">
      <text class="dark-label">height:var(--uni-safe-area-inset-top)</text>
    </view>
    <view class="uni-safe-area-inset-left">
      <text class="dark-label">height:var(--uni-safe-area-inset-left)</text>
    </view>
    <view class="uni-safe-area-inset-right">
      <text class="light-label">height:var(--uni-safe-area-inset-right)</text>
    </view>
    <view class="uni-safe-area-inset-bottom">
      <text class="dark-label">height:var(--uni-safe-area-inset-bottom)</text>
    </view>
    <view class="uni-fixed-bottom">
      <text class="light-label">此区域应显示在安全区域内</text>
    </view>
  </view>
</template>

<script setup lang="ts">

  const statusBarHeight = ref(0)
  const statusBarHeight2 = ref(0)

  const instance = getCurrentInstance()

  onReady(() => {
    statusBarHeight.value = uni.getWindowInfo().statusBarHeight
    statusBarHeight2.value = instance?.proxy?.$page?.statusBarHeight ?? 0
  })
</script>

<style>
  .page {
    flex: 1;
  }

  .dark-label {
    color: #1a1a1a;
  }

  .light-label {
    color: #ffffff;
  }

  .status-bar-height {
    height: var(--status-bar-height);
    align-items: center;
    justify-content: center;
    background-color: red;
  }

  .status-bar-window {
    background-color: yellow;
    align-items: center;
    justify-content: center;
  }

  .status-bar-unipage {
    align-items: center;
    justify-content: center;
    background-color: greenyellow;
  }

  .window-top {
    height: var(--window-top);
    align-items: center;
    background-color: green;
    margin: 2px 0px;
  }

  .window-bottom {
    height: var(--window-bottom);
    align-items: center;
    background-color: blue;
    margin: 2px 0px;
  }

  .uni-safe-area-inset-top {
    height: var(--uni-safe-area-inset-top);
    align-items: center;
    background-color: yellow;
    margin: 2px 0px;
  }

  .uni-safe-area-inset-left {
    height: var(--uni-safe-area-inset-left);
    align-items: center;
    background-color: greenyellow;
    margin: 2px 0px;
  }

  .uni-safe-area-inset-right {
    height: var(--uni-safe-area-inset-right, 60px);
    align-items: center;
    background-color: saddlebrown;
    margin: 2px 0px;
  }

  .uni-safe-area-inset-bottom {
    height: var(--uni-safe-area-inset-bottom);
    align-items: center;
    background-color: salmon;
    margin: 2px 0px;
  }

  .uni-fixed-bottom {
    position: fixed;
    left: var(--uni-safe-area-inset-left);
    right: var(--uni-safe-area-inset-right);
    bottom: var(--uni-safe-area-inset-bottom);
    align-items: center;
    background-color: blueviolet;
  }
</style>

```

:::

## env @env



内置 CSS 环境变量，即`env()`。

**注意：**\
env()主要用于在App平台补齐 web 规范。但浏览器的env不会考虑 uni-app x 的pages.json中配置的顶部导航栏和底部tabbar。\
所以实际开发中处理安全区时，更推荐使用本文档上方的 [--uni-safe-area-inset-xxx 系列css变量](#var)。

### 语法
```css
/* Using the four safe area inset values with no fallback values */
env(safe-area-inset-top);
env(safe-area-inset-right);
env(safe-area-inset-bottom);
env(safe-area-inset-left);

/* Using them with fallback values */
env(safe-area-inset-top, 20px);
env(safe-area-inset-right, 20px);
env(safe-area-inset-bottom, 20px);
env(safe-area-inset-left, 20px);
```

### uni-app x 兼容性
#### app平台

> app平台的 CSS 环境变量是页面相关的，即根据 uvue 页面原生导航栏和tabBar的配置自动计算。

app平台仅以下CSS属性支持使用环境变量
- padding （不支持缩写，只支持展开值，明确到具体方向，比如 padding-left）
- margin（不支持缩写，只支持展开值，明确到具体方向，比如 margin-left）
- width
- height
- top
- right
- bottom
- left

#### web平台

web平台的 CSS环境变量是应用全局值，由浏览器自动计算，与 uvue 页面无关，无法干预处理对导航栏、tabbar、leftWindow、TopWindow的兼容支持。所以不推荐使用。建议使用跨端的`--uni-safe-area-inset-xxx` 系列css变量。

web平台的 CSS环境变量规范参考[MDN Reference](https://developer.mozilla.org/zh-CN/docs/Web/CSS/env)

### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/function/function.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/function/function.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/function/function

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/function/function

>示例
```vue
<template>
	<view class="padding-safe-area-inset">
		<view class="text-background">我在状态栏下边</view>
    <view class="content">
      <text>此页面使用env()函数适配安全区域，仅在app平台生效。</text>
      <text>safe-area-inset-top: {{safeareaInsetTop}}px</text>
      <text>safe-area-inset-left: {{safeareaInsetLeft}}px</text>
      <text>safe-area-inset-right: {{safeareaInsetRight}}px</text>
      <text>safe-area-inset-bottom: {{safeareaInsetBottom}}px</text>
    </view>
		<view class="text-background">我在导航栏上边</view>
	</view>
</template>

<script setup lang="ts">

	const safeareaInsetTop = ref(0)
	const safeareaInsetLeft = ref(0)
	const safeareaInsetRight = ref(0)
	const safeareaInsetBottom = ref(0)

	const instance = getCurrentInstance()

	onReady(() => {
		const page = instance?.proxy?.$page
		safeareaInsetTop.value = page?.safeAreaInsets.top ?? 0
		safeareaInsetLeft.value = page?.safeAreaInsets.left ?? 0
		safeareaInsetRight.value = page?.safeAreaInsets.right ?? 0
		safeareaInsetBottom.value = page?.safeAreaInsets.bottom ?? 0
	})

	onResize((options) => {
		const page = instance?.proxy?.$page
		safeareaInsetTop.value = page?.safeAreaInsets.top ?? 0
		safeareaInsetLeft.value = page?.safeAreaInsets.left ?? 0
		safeareaInsetRight.value = page?.safeAreaInsets.right ?? 0
		safeareaInsetBottom.value = page?.safeAreaInsets.bottom ?? 0
	})
</script>

<style>
  .text-background {
    background-color: red;
  }
	.padding-safe-area-inset {
		flex: 1;
		justify-content: space-between;
/* #ifdef APP */
		padding-top: env(safe-area-inset-top, 0px);
		padding-left: env(safe-area-inset-left, 0px);
		padding-right: env(safe-area-inset-right, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
/* #endif */
	}
  .content{
    padding: 20px;
  }
</style>

```

:::

## rgb

根据红色、绿色和蓝色值创建颜色。

### 兼容性 <Help /> 
 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- |
| 4.0 | 3.9 | 4.11 | 4.61 |

### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/function/rgb.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/function/rgb.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/function/rgb/

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/function/rgb

>示例
```vue
<template>
  <view class="container">
    <text class="intro-text">RGB 是一种颜色表示方法，通过调整红(Red)、绿(Green)、蓝(Blue)三个通道的值（0-255）来产生不同的颜色。</text>

    <view class="section">
      <text class="section-title">数值表示 (0-255)</text>
      <view class="color-grid">
        <view class="color-item">
          <view class="color-box" style="background-color: rgb(255, 0, 0);"></view>
          <text class="color-name">红色</text>
          <text class="color-value">rgb(255, 0, 0)</text>
        </view>
        <view class="color-item">
          <view class="color-box" style="background-color: rgb(0, 255, 0);"></view>
          <text class="color-name">绿色</text>
          <text class="color-value">rgb(0, 255, 0)</text>
        </view>
        <view class="color-item">
          <view class="color-box" style="background-color: rgb(0, 0, 255);"></view>
          <text class="color-name">蓝色</text>
          <text class="color-value">rgb(0, 0, 255)</text>
        </view>
      </view>
    </view>

    <view class="section">
      <view class="color-grid">
        <view class="color-item">
          <view class="color-box" style="background-color: rgb(255, 255, 0);"></view>
          <text class="color-name">黄色</text>
          <text class="color-value">rgb(255, 255, 0)</text>
        </view>
        <view class="color-item">
          <view class="color-box" style="background-color: rgb(255, 0, 255);"></view>
          <text class="color-name">品红</text>
          <text class="color-value">rgb(255, 0, 255)</text>
        </view>
        <view class="color-item">
          <view class="color-box" style="background-color: rgb(0, 255, 255);"></view>
          <text class="color-name">青色</text>
          <text class="color-value">rgb(0, 255, 255)</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style>
.container {
  padding: 20px;
}

.intro-text {
  font-size: 14px;
  color: #333;
  margin-bottom: 30px;
  line-height: 1.4;
}

.section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}

.color-grid {
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
}

.color-item {
  width: 30%;
  margin-bottom: 20px;
}

.color-box {
  width: 100%;
  height: 100px;
  border-radius: 8px;
  margin-bottom: 8px;
}

.color-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 4px;
}

.color-value {
  font-size: 12px;
  color: #666;
}
</style>

```

:::

## rgba

根据红色、绿色、蓝色和 alpha 值创建颜色。

### 兼容性 <Help /> 
 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- |
| 4.0 | 3.9 | 4.11 | 4.61 |

### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/function/rgba.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/function/rgba.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/function/rgba/

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/function/rgba

>示例
```vue
<template>
  <view class="container">
    <text class="intro-text">RGBA 在 RGB 的基础上增加了透明度(Alpha)通道，取值范围为 0-1，0 表示完全透明，1 表示完全不透明。</text>

    <view class="section">
      <text class="section-title">数值表示 (RGB: 0-255, A: 0-1)</text>
      <view class="color-grid">
        <view class="color-item">
          <view class="color-box" style="background-color: rgba(255, 0, 0, 0.1);"></view>
          <text class="color-name">红色 10% 透明</text>
          <text class="color-value">rgba(255, 0, 0, 0.1)</text>
        </view>
        <view class="color-item">
          <view class="color-box" style="background-color: rgba(255, 0, 0, 0.5);"></view>
          <text class="color-name">红色 50% 透明</text>
          <text class="color-value">rgba(255, 0, 0, 0.5)</text>
        </view>
        <view class="color-item">
          <view class="color-box" style="background-color: rgba(255, 0, 0, 1);"></view>
          <text class="color-name">红色 不透明</text>
          <text class="color-value">rgba(255, 0, 0, 1)</text>
        </view>
      </view>
    </view>

    <view class="section">
      <view class="color-grid">
        <view class="color-item">
          <view class="color-box" style="background-color: rgba(0, 0, 255, 0.1);"></view>
          <text class="color-name">蓝色 10% 透明</text>
          <text class="color-value">rgba(0, 0, 255, 0.1)</text>
        </view>
        <view class="color-item">
          <view class="color-box" style="background-color: rgba(0, 0, 255, 0.5);"></view>
          <text class="color-name">蓝色 50% 透明</text>
          <text class="color-value">rgba(0, 0, 255, 0.5)</text>
        </view>
        <view class="color-item">
          <view class="color-box" style="background-color: rgba(0, 0, 255, 1);"></view>
          <text class="color-name">蓝色 不透明</text>
          <text class="color-value">rgba(0, 0, 255, 1)</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style>
.container {
  padding: 20px;
}

.intro-text {
  font-size: 14px;
  color: #333;
  margin-bottom: 30px;
  line-height: 1.4;
}

.section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}

.color-grid {
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
}

.color-item {
  width: 30%;
  margin-bottom: 20px;
}

.color-box {
  width: 100%;
  height: 100px;
  border-radius: 8px;
  margin-bottom: 8px;
}

.color-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 4px;
}

.color-value {
  font-size: 12px;
  color: #666;
}
</style>

```

:::

## url

根据传递路径读取加载资源。



### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/function/url.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/function/url.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/function/url/

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/function/url

>示例
```vue
<template>
	<view class="container">
		<text class="intro-text">url() 函数用于加载图片、字体等资源，支持 /static 目录下的本地文件和网络链接。</text>
		<view class="section">
			<text class="section-title">字体示例</text>
			<view class="font-grid">
				<!-- #ifdef APP-IOS -->
				<view class="font-item">
					<text class="custom-font">阿里妈妈刀隶体</text>
					<text class="font-value">@font-face { font-family: 'AlimamaDaoLiTi'; src: url('/static/app-ios/AlimamaDaoLiTi.woff2') }</text>
				</view>
				<!-- #endif -->
				<!-- #ifndef MP-WEIXIN -->
				<view class="font-item">
					<text class="pacifico-font">Pacifico Font Example</text>
					<text class="font-value">@font-face { font-family: 'Pacifico'; src: url('/static/font/Pacifico-Regular.ttf') }</text>
				</view>
				<!-- #endif -->
				<view class="font-item">
					<text class="web-font">网络字体</text>
					<text class="font-value">@font-face { font-family: 'AlimamaDaoLiTiTTF'; src: url('https://qiniu-web-assets.dcloud.net.cn/uni-app-x/static/font/AlimamaDaoLiTi.ttf') }</text>
				</view>
			</view>
		</view>
	</view>
</template>

<style>
	@font-face {
		font-family: 'AlimamaDaoLiTi';
		src: url('/static/app-ios/AlimamaDaoLiTi.woff2'),
			 url('/static/app-ios/AlimamaDaoLiTi.woff'),
			 url('/static/font/AlimamaDaoLiTi.otf');
	}

	@font-face {
		font-family: 'Pacifico';
		src: url('/static/font/Pacifico-Regular.ttf');
	}

	@font-face {
		font-family: 'AlimamaDaoLiTiTTF';
		src: url('https://qiniu-web-assets.dcloud.net.cn/uni-app-x/static/font/AlimamaDaoLiTi.ttf');
	}

	.container {
		padding: 20px;
	}

	.intro-text {
		font-size: 14px;
		color: #333;
		margin-bottom: 30px;
		line-height: 1.6;
		padding: 15px;
		background-color: #f8f9fa;
		border-radius: 8px;
	}

	.section {
		margin-bottom: 30px;
	}

	.section-title {
		font-size: 18px;
		font-weight: bold;
		margin-bottom: 15px;
	}

	.font-grid {
		flex-direction: row;
		flex-wrap: wrap;
	}

	.font-item {
		width: 100%;
		margin-bottom: 20px;
	}

	.custom-font {
		font-size: 20px;
		margin-bottom: 8px;
		font-family: 'AlimamaDaoLiTi';
	}

	.pacifico-font {
		font-size: 20px;
		margin-bottom: 8px;
		font-family: 'Pacifico';
	}

	.web-font {
		font-size: 20px;
		margin-bottom: 8px;
		font-family: 'AlimamaDaoLiTiTTF';
	}

	.font-value {
		font-size: 12px;
		color: #999;
	}
</style>

```

:::


## calc @calc
> uni-app x 5.31+ App平台 蒸汽模式支持calc方法

Evaluates an mathematical expression. The following operators can be used: + - * /.

### 兼容性 <Help /> 
 | 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | 4.0 | 5.31 | 5.31 | 5.31 |
| VDOM |  | x | x | x |

calc() 函数允许在声明 CSS 属性值时执行计算。

### 语法
`calc()` 函数使用表达式作为参数，并将表达式的计算结果作为属性值。表达式可以由以下运算符组合而成，并遵循标准运算符的处理规则。

- `+`：加法。
- `-`：减法。
- `*`：乘法，乘数中至少有一个是 `<number>`。
- `/`：除法，除数（`/` 右侧的数）必须是 `<number>`。

表达式中的运算对象可以使用任意 `<length>` 值，也可以混用不同单位。必要时，可以使用括号控制计算顺序。

`+` 和 `-` 运算符的两边必须有空白字符。例如，`calc(50% -8px)` 会被解析为无效表达式，结果相当于一个百分比后跟一个负数长度值；带空白的有效表达式 `calc(8px + -50%)` 则会被解析为一个长度、一个加号和一个负百分比。
`*` 和 `/` 运算符前后不要求空白字符，但为了保持格式统一，仍然建议添加空白。

单位必填：在 calc() 中，像 10 这样的纯数字不能直接与长度单位相加（例如 calc(100% - 10) 是错误的，必须写成 calc(100% - 10px)）。
混合单位：它支持跨单位计算，比如用百分比减去固定像素（100% - 20px）
优先级控制：乘除法的优先级高于加减法，如果你想先算加减，必须用圆括号 () 括起来，例如 calc((100% - 20px) / 2)

### 形式化语法
```css
<calc()> =
  calc( <calc-sum> )

<calc-sum> =
  <calc-product> [ [ '+' | '-' ] <calc-product> ]*

<calc-product> =
  <calc-value> [ [ '*' | / ] <calc-value> ]*

<calc-value> =
  <number> |
  <dimension> |
  <percentage> |
  ( <calc-sum> )
```

### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/function/calc.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/function/calc.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/function/calc/

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/function/calc

>示例
```vue
<template>
  <view ref="pageRef" class="page">
    <view class="calc-style-test">
      <text class="calc-test-label">width: {{ calcMode ? 'calc(50% / 2 + 24px)' : '375rpx' }}; height: calc((12px + 8px) * 2);</text>
      <view class="track ">
        <view ref="switchRef" class="basic-case">
          <text class="case-text">{{ calcMode ? '50% / 2 + 24px' : '375rpx' }}</text>
        </view>
      </view>
    </view>
    <button class="switch-button element-bottom" size="mini" @click="toggleCalcValue">切换 calc / 375rpx</button>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">width: calc(var(--calc-base) * 2); height: calc(var(--calc-base) + 12px);</text>
      <view class="variable-row  element-bottom">
        <view class="variable-case">
          <text class="case-text">var * 2</text>
        </view>
        <button size="mini" @click="toggleVariable">切换变量</button>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">height/padding: calc(var(--uni-safe-area-inset-*) + px);</text>
      <view class="safe-area-case  element-bottom">
        <text class="safe-area-text" style="background-color: #1f9d68;">safe area</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">width: calc(375rpx + 50% - 12px);</text>
      <view class="rpx-test element-bottom" style="background-color: #2878d0;">
        <text style="font-size: 12px;color: #ffffff;">width:calc(375rpx + 50% - 12px);</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">padding: calc(10px);</text>
      <view class="padding-test element-bottom" style="background-color: #2878d0;">
        <text style="font-size: 12px;color: #ffffff;background-color: #1f9d68;">padding: calc(10px);</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">margin: calc(var(--calc-base) + 2px);</text>
      <view class="element-bottom" style="background-color: #2878d0;">
        <text class="margin-test" style="font-size: 12px;color: #ffffff;background-color: #1f9d68;">margin: calc(var(--calc-base) + 2px);</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">border-bottom-left-radius: calc(60rpx);</text>
      <view ref="borderBottomLeftRadiusRef" class="calc-test-box">
        <text class="case-text">bottom left</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">border-bottom-right-radius: calc(50% - 30px);</text>
      <view ref="borderBottomRightRadiusRef" class="calc-test-box">
        <text class="case-text">bottom right</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">border-radius: calc(var(--border-radius) - 30px);</text>
      <view ref="borderRadiusRef" class="calc-test-box">
        <text class="case-text">radius</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">border-top-left-radius: calc((12.5% + 15px)*2);</text>
      <view ref="borderTopLeftRadiusRef" class="calc-test-box">
        <text class="case-text">top left</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">border-top-right-radius: calc(60px);</text>
      <view ref="borderTopRightRadiusRef" class="calc-test-box">
        <text class="case-text">top right</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">transform: translateX(calc(10% + 12px));</text>
      <view ref="transformRef" class="calc-test-box">
        <text class="case-text">transform</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">transform-origin: calc(25% + 10px) calc(50% - 6px);</text>
      <view ref="transformOriginRef" class="calc-test-box">
        <text class="case-text">origin</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">box-shadow: calc(4px + 4rpx) calc(3px + 1rpx) calc(2px + 6rpx) #999999;</text>
      <view ref="boxShadowRef" class="calc-test-box">
        <text class="case-text">shadow</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">opacity: calc(0.35 + 0.35);</text>
      <view ref="opacityRef" class="calc-test-box">
        <text class="case-text">opacity</text>
      </view>
    </view>

    <view class="calc-style-test element-bottom">
      <text class="calc-test-label">hover-class: width/height/opacity 使用 calc()</text>
      <view class="calc-hover-box" hover-class="calc-hover-class" :hover-stay-time="1000">
        <text class="case-text">hover</text>
      </view>
    </view>

    <view v-if="jestCalcTestVisible" class="jest-calc-test-suite">
      <view class="jest-calc-test-stage">
        <view class="jest-calc-target" :style="{
          width: jestCalcTestWidth,
          height: 'calc((12px + 8px) * 2)',
          paddingTop: 'calc(6px + 4px)',
          paddingRight: 'calc(5px * 2)',
          paddingBottom: 'calc(20px / 2)',
          paddingLeft: 'calc(var(--calc-jest-base) - 2px)',
          marginTop: 'calc(var(--calc-jest-base) + 2px)',
          marginRight: 'calc(8px + 4px)',
          marginBottom: 'calc(24px / 2)',
          marginLeft: 'calc((4px + 8px))'
        }">
          <text class="jest-calc-test-text">calc</text>
        </view>
        <view class="jest-calc-flex-row">
          <view ref="jestFlexBasisRef" class="jest-calc-flex-basis"></view>
        </view>
        <view ref="jestBorderRef" class="jest-calc-test-box jest-calc-border"></view>
        <view ref="jestBorderTopRef" class="jest-calc-test-box jest-calc-border-top"></view>
        <view ref="jestBorderRightRef" class="jest-calc-test-box jest-calc-border-right"></view>
        <view ref="jestBorderBottomRef" class="jest-calc-test-box jest-calc-border-bottom"></view>
        <view ref="jestBorderLeftRef" class="jest-calc-test-box jest-calc-border-left"></view>
        <view ref="jestBorderWidthRef" class="jest-calc-test-box jest-calc-border-width"></view>
        <view ref="jestBorderTopWidthRef" class="jest-calc-test-box jest-calc-border-top-width"></view>
        <view ref="jestBorderRightWidthRef" class="jest-calc-test-box jest-calc-border-right-width"></view>
        <view ref="jestBorderBottomWidthRef" class="jest-calc-test-box jest-calc-border-bottom-width"></view>
        <view ref="jestBorderLeftWidthRef" class="jest-calc-test-box jest-calc-border-left-width"></view>
        <view ref="jestBorderRadiusRef" class="jest-calc-test-box jest-calc-border-radius"></view>
        <view ref="jestBorderTopLeftRadiusRef" class="jest-calc-test-box jest-calc-border-top-left-radius"></view>
        <view ref="jestBorderTopRightRadiusRef" class="jest-calc-test-box jest-calc-border-top-right-radius"></view>
        <view ref="jestBorderBottomRightRadiusRef" class="jest-calc-test-box jest-calc-border-bottom-right-radius"></view>
        <view ref="jestBorderBottomLeftRadiusRef" class="jest-calc-test-box jest-calc-border-bottom-left-radius"></view>
        <view ref="jestTransformRef" class="jest-calc-test-box jest-calc-transform"></view>
        <view ref="jestTransformOriginRef" class="jest-calc-test-box jest-calc-transform-origin"></view>
        <view ref="jestBoxShadowRef" class="jest-calc-test-box jest-calc-box-shadow"></view>
        <text ref="jestTextShadowRef" class="jest-calc-text-shadow">text shadow</text>
        <view class="jest-calc-backdrop-stage">
          <view class="jest-calc-backdrop-color"></view>
          <view ref="jestBackdropFilterRef" class="jest-calc-backdrop-filter"></view>
        </view>
        <view ref="jestOpacityRef" class="jest-calc-test-box jest-calc-opacity"></view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
  const pageRef = ref(null as UniElement | null)
  const switchRef = ref(null as UniElement | null)
  const borderBottomLeftRadiusRef = ref(null as UniElement | null)
  const borderBottomRightRadiusRef = ref(null as UniElement | null)
  const borderRadiusRef = ref(null as UniElement | null)
  const borderTopLeftRadiusRef = ref(null as UniElement | null)
  const borderTopRightRadiusRef = ref(null as UniElement | null)
  const transformRef = ref(null as UniElement | null)
  const transformOriginRef = ref(null as UniElement | null)
  const boxShadowRef = ref(null as UniElement | null)
  const opacityRef = ref(null as UniElement | null)
  const jestFlexBasisRef = ref(null as UniElement | null)
  const jestBorderRef = ref(null as UniElement | null)
  const jestBorderTopRef = ref(null as UniElement | null)
  const jestBorderRightRef = ref(null as UniElement | null)
  const jestBorderBottomRef = ref(null as UniElement | null)
  const jestBorderLeftRef = ref(null as UniElement | null)
  const jestBorderWidthRef = ref(null as UniElement | null)
  const jestBorderTopWidthRef = ref(null as UniElement | null)
  const jestBorderRightWidthRef = ref(null as UniElement | null)
  const jestBorderBottomWidthRef = ref(null as UniElement | null)
  const jestBorderLeftWidthRef = ref(null as UniElement | null)
  const jestBorderRadiusRef = ref(null as UniElement | null)
  const jestBorderTopLeftRadiusRef = ref(null as UniElement | null)
  const jestBorderTopRightRadiusRef = ref(null as UniElement | null)
  const jestBorderBottomRightRadiusRef = ref(null as UniElement | null)
  const jestBorderBottomLeftRadiusRef = ref(null as UniElement | null)
  const jestTransformRef = ref(null as UniElement | null)
  const jestTransformOriginRef = ref(null as UniElement | null)
  const jestBoxShadowRef = ref(null as UniElement | null)
  const jestTextShadowRef = ref(null as UniElement | null)
  const jestBackdropFilterRef = ref(null as UniElement | null)
  const jestOpacityRef = ref(null as UniElement | null)
  const calcMode = ref(true)
  const jestCalcTestVisible = ref(false)
  const jestCalcTestWidth = ref('calc(50% + 20px)')
  let expanded = false


  onReady(() => {
    borderBottomLeftRadiusRef.value?.style.setProperty('border-bottom-left-radius', 'calc(60rpx)')
    borderBottomRightRadiusRef.value?.style.setProperty('border-bottom-right-radius', 'calc(50% - 30px)')
    borderRadiusRef.value?.style.setProperty('border-radius', 'calc(var(--border-radius) - 30px)')
    borderTopLeftRadiusRef.value?.style.setProperty('border-top-left-radius', 'calc((12.5% + 15px)*2)')
    borderTopRightRadiusRef.value?.style.setProperty('border-top-right-radius', '60px')
    transformRef.value?.style.setProperty('transform', 'translateX(calc(10% + 12px))')
    transformOriginRef.value?.style.setProperty('transform-origin', 'calc(25% + 10px) calc(50% - 6px)')
    transformOriginRef.value?.style.setProperty('transform', 'rotate(8deg)')
    boxShadowRef.value?.style.setProperty('box-shadow', 'calc(4px + 4rpx) calc(3px + 1rpx) calc(2px + 6rpx) #999999')
    opacityRef.value?.style.setProperty('opacity', 'calc(0.35 + 0.35)')
  })

  const toggleCalcValue = () => {
    calcMode.value = !calcMode.value
    switchRef.value?.style.setProperty(
      'width',
      calcMode.value ? 'calc(50% / 2 + 24px)' : '375rpx'
    )
  }

  const toggleVariable = () => {
    expanded = !expanded
    pageRef.value?.style.setProperty('--calc-base', expanded ? '48px' : '28px')
  }

  const jest_applyCalcTestStyles = () => {
    jestFlexBasisRef.value?.style.setProperty('flex-basis', 'calc(80px + 20px)')

    jestBorderRef.value?.style.setProperty('border', 'calc(1px + 1px) solid blue')
    jestBorderTopRef.value?.style.setProperty('border-top', 'calc(1px + 2px) solid blue')
    jestBorderRightRef.value?.style.setProperty('border-right', 'calc(2px + 2px) solid blue')
    jestBorderBottomRef.value?.style.setProperty('border-bottom', 'calc(2px + 3px) solid blue')
    jestBorderLeftRef.value?.style.setProperty('border-left', 'calc(3px + 3px) solid blue')

    jestBorderWidthRef.value?.style.setProperty('border-style', 'solid')
    jestBorderWidthRef.value?.style.setProperty('border-color', 'blue')
    jestBorderWidthRef.value?.style.setProperty('border-width', 'calc(2px + 2px)')
    jestBorderTopWidthRef.value?.style.setProperty('border-top-style', 'solid')
    jestBorderTopWidthRef.value?.style.setProperty('border-top-color', 'blue')
    jestBorderTopWidthRef.value?.style.setProperty('border-top-width', 'calc(2px + 3px)')
    jestBorderRightWidthRef.value?.style.setProperty('border-right-style', 'solid')
    jestBorderRightWidthRef.value?.style.setProperty('border-right-color', 'blue')
    jestBorderRightWidthRef.value?.style.setProperty('border-right-width', 'calc(3px + 3px)')
    jestBorderBottomWidthRef.value?.style.setProperty('border-bottom-style', 'solid')
    jestBorderBottomWidthRef.value?.style.setProperty('border-bottom-color', 'blue')
    jestBorderBottomWidthRef.value?.style.setProperty('border-bottom-width', 'calc(4px + 3px)')
    jestBorderLeftWidthRef.value?.style.setProperty('border-left-style', 'solid')
    jestBorderLeftWidthRef.value?.style.setProperty('border-left-color', 'blue')
    jestBorderLeftWidthRef.value?.style.setProperty('border-left-width', 'calc(4px + 4px)')

    jestBorderRadiusRef.value?.style.setProperty('border-radius', 'calc(20px + 10px)')
    jestBorderTopLeftRadiusRef.value?.style.setProperty('border-top-left-radius', 'calc(10px + 8px)')
    jestBorderTopRightRadiusRef.value?.style.setProperty('border-top-right-radius', 'calc(10px + 9px)')
    jestBorderBottomRightRadiusRef.value?.style.setProperty('border-bottom-right-radius', 'calc(10px + 10px)')
    jestBorderBottomLeftRadiusRef.value?.style.setProperty('border-bottom-left-radius', 'calc(10px + 11px)')

    jestTransformRef.value?.style.setProperty('transform', 'translateX(calc(10px + 20px))')
    jestTransformOriginRef.value?.style.setProperty('transform-origin', 'calc(20px + 10px) calc(10px + 5px)')
    jestTransformOriginRef.value?.style.setProperty('transform', 'rotate(0deg)')
    jestBoxShadowRef.value?.style.setProperty('box-shadow', 'calc(2px + 3px) calc(4px + 1px) calc(5px + 1px) black')
    jestTextShadowRef.value?.style.setProperty('text-shadow', 'calc(2px + 3px) calc(1px + 4px) #558abb')
    jestBackdropFilterRef.value?.style.setProperty('backdrop-filter', 'blur(calc(2px + 4px))')
    jestOpacityRef.value?.style.setProperty('opacity', 'calc(0.35 + 0.35)')
  }

  const jest_showCalcTestElements = () => {
    jestCalcTestVisible.value = true
    jestCalcTestWidth.value = 'calc(50% + 20px)'
    nextTick(() => {
      jest_applyCalcTestStyles()
    })
  }

  const jest_setCalcTestWidth = (width : number) => {
    jestCalcTestWidth.value = width + 'px'
  }

  defineExpose({ jest_showCalcTestElements, jest_setCalcTestWidth })
</script>

<style>
  .page {
    --calc-base: 28px;
    --border-radius: 60px;
    --calc-surface-color: #dfe3e8;
    --calc-text-color: #202124;
    flex-grow: 1;
    padding: 12px;
  }

  @media (prefers-color-scheme: dark) {
    .page {
      --calc-surface-color: #3b3b3b;
      --calc-text-color: #ffffff;
    }
  }

  .element-bottom {
    margin-bottom: 12px;
  }

  .title {
    font-size: 18px;
    font-weight: 600;
    color: var(--calc-text-color, #202124);
  }

  .track {
    width: 100%;
    height: 40px;
    background-color: var(--calc-surface-color, #dfe3e8);
  }

  .switch-button {
    margin-top: 6px;
  }

  .basic-case {
    width: calc(50% / 2 + 24px);
    height: calc((12px + 8px) * 2);
    align-items: center;
    justify-content: center;
    background-color: #2878d0;
  }

  .variable-row {
    flex-direction: row;
    align-items: center;
  }

  .variable-case {
    width: calc(var(--calc-base) * 2);
    height: calc(var(--calc-base) + 12px);
    margin-right: 12px;
    align-items: center;
    justify-content: center;
    background-color: #2878d0;
  }

  .case-text,
  .safe-area-text {
    font-size: 12px;
    color: #ffffff;
  }

  .safe-area-case {
    width: 100%;
    height: calc(var(--uni-safe-area-inset-top) + var(--uni-safe-area-inset-bottom) + 48px);
    padding-top: calc(var(--uni-safe-area-inset-top) + 6px);
    padding-right: calc(var(--uni-safe-area-inset-right) + 6px);
    padding-bottom: calc(var(--uni-safe-area-inset-bottom) + 6px);
    padding-left: calc(var(--uni-safe-area-inset-left) + 6px);
    background-color: #2878d0;
    margin-bottom: 12px;
  }

  .fixed-test {
    position: fixed;
    height: 60px;
    width: 100%;
    background-color: #2878d0;
    top: calc(100% - 70px);
  }

  .rpx-test {
    width: calc(375rpx + 50% - 12px);
  }

  .padding-test {
    background-color: var(--calc-surface-color, #dfe3e8);
    padding: calc(10px);
  }

  .margin-test {
    margin: calc(var(--calc-base) + 2px);
  }

  .calc-style-test {
    flex-direction: column;
    padding: 10px;
    background-color: var(--calc-surface-color, #dfe3e8);
  }

  .calc-test-label {
    margin-bottom: 8px;
    font-size: 12px;
    color: var(--calc-text-color, #202124);
  }

  .calc-test-box {
    width: 120px;
    height: 48px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: #2878d0;
  }

  .calc-hover-box {
    width: 120px;
    height: 48px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: #2878d0;
  }

  .calc-hover-class {
    width: calc(50% + 20px);
    height: calc(var(--calc-base) + 36px);
    opacity: calc(0.75 - 0.35);
    background-color: #1f9d68;
  }

  .jest-calc-test-suite {
    --calc-jest-base: 12px;
    width: 200px;
    height: 120px;
    flex-direction: column;
    overflow: visible;
  }

  .jest-calc-test-stage {
    width: 200px;
    height: 100px;
    flex-direction: column;
    overflow: visible;
  }

  .jest-calc-target {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: #2878d0;
  }

  .jest-calc-test-text {
    font-size: 12px;
    color: #ffffff;
  }

  .jest-calc-flex-row {
    width: 160px;
    height: 28px;
    flex-direction: row;
    margin-top: 4px;
    background-color: #dfe3e8;
  }

  .jest-calc-flex-basis {
    height: 28px;
    flex-direction: column;
    flex-shrink: 0;
    background-color: #1f9d68;
  }

  .jest-calc-test-box {
    width: 80px;
    height: 32px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-top: 4px;
    background-color: #2878d0;
  }

  .jest-calc-text-shadow {
    margin-top: 4px;
    font-size: 12px;
    color: #202124;
  }

  .jest-calc-backdrop-stage {
    width: 80px;
    height: 32px;
    flex-direction: column;
    margin-top: 4px;
    overflow: visible;
  }

  .jest-calc-backdrop-color {
    width: 80px;
    height: 32px;
    flex-direction: column;
    background-color: #1f9d68;
  }

  .jest-calc-backdrop-filter {
    position: absolute;
    width: 80px;
    height: 32px;
    flex-direction: column;
    background-color: rgba(255, 255, 255, 0.3);
  }
</style>

```

:::

**注意：**
App平台相比web平台，calc有以下差异：
- `calc`中只支持`var` 方法, 不支持 `<frequency>`, `<angle>`, `<time>`, `<color-function>`,`<resolution>`, `<flex>`
- 支持的属性`<width>`,`<height>`,`<padding-*>`,`<maring-*>`,`<border-*>`,`<top>`,`<left>`,`<right>`,`<bottom>`,`<flex-basis>`
- `border-*-radius`目前不支持双值配置(例如：border-bottom-right-radius: 10px 20px;) 百分比计算基准：若在圆角中使用 calc() 且包含百分比，其计算基准固定为 width（宽度）。（示例：当元素宽度为 40px 时，border-bottom-right-radius: calc(50%); 将被转换为 20px）;
- `border-width-*` 属性本身不支持百分比单位，且其对应的 calc() 计算同样不支持百分比。
