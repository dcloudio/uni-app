# manifest.json

`manifest.json` 是 uni-app x 项目的配置文件，用于设置应用的名称、版本、图标等信息。在 HBuilderX 中创建项目时此文件保存在根目录。

uni-app x 默认没有splash启动界面，因uni-app x打包后启动速度非常快，可以自己做一个简单的uvue页面来当做splash。HBuilderX3.99+版本新增支持配置splash启动界面，详情参考[启动界面配置](manifest-splashscreen.md)。

uni-app x 目前不提供内置模块选择，而是提供了摇树机制自动选择内置模块，详情参考[模块配置](manifest-modules.md#treeshaking)。

## 配置项列表



| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| appid | string | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): √<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | [DCloud AppID 使用说明](https://ask.dcloud.net.cn/article/35907) |
| name | string | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): √<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 应用名称 |
| description | string | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): √<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 应用描述 |
| versionName | string | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): √<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 应用版本名称 |
| versionCode | integer | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): √<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 应用版本号，必须是整数，取值范围1~2147483647；升级时必须高于上一次设置的值。 |
| locale | '' | Web: x; Android: x; iOS: x | 默认语言 |
| fallbackLocale | '' | Web: x; Android: x; iOS: x | 默认回退语言 |
| uni-app-x | [uni-app-x 配置项列表](#manifest-uni-app-x) | Web: 4.0<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 存在uni-app-x节点则表示为uni-app x项目 |
| app | [app 配置项列表](#manifest-app) | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): x<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | App平台（原生App）配置 |
| app-android | [app-android 配置项列表](#manifest-app-android) | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): x; iOS: x; HarmonyOS: x<br/>Vapor: Android: 5.21<br/>VDOM: Android: 4.71 | App-Android平台配置 |
| app-ios | [app-ios 配置项列表](#manifest-app-ios) | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): x; Android: x; HarmonyOS: x<br/>Vapor: iOS: 5.11<br/>VDOM: iOS: 4.71 | iOS App平台配置 |
| app-harmony | [app-harmony 配置项列表](#manifest-app-harmony) | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): x; Android: x; iOS: x<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | HarmonyOS平台配置 |
| web | [web 配置项列表](#manifest-web) | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): x; Android: x; iOS: x; HarmonyOS: x | Web平台配置 |
| mp-weixin | [mp-weixin 配置项列表](#manifest-mp-weixin) | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): √; Android: x; iOS: x; HarmonyOS: x |   |
| mp-alipay | [mp-alipay 配置项列表](#manifest-mp-alipay) | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: x; iOS: x; HarmonyOS: x | 支付宝小程序配置 |
| __hbuilderx | [__hbuilderx 配置项列表](#manifest-hbuilderx) | Web: x; Android: 4.31; iOS: 4.31 | 用于HBuilderX可视化界面相关操作配置 |

**注意**
- `appid` 由 DCloud 云端分配，主要用于 DCloud 相关的云服务，请勿自行修改。[详见](https://ask.dcloud.net.cn/article/35907)
- `uni-app-x` 节点必须存在，它是一个项目是否是 uni-app x项目的核心标识。
	* 缺少该节点时，HBuilderX 会把项目识别为 uni-app js引擎版项目（方形项目图标）。
	* 含有该节点时，HBuilderX 会把项目识别为 uni-app x 项目，项目图标是圆形的。

### UNI-APP-X配置 @manifest-uni-app-x

存在uni-app-x节点则表示为uni-app x项目

| 运行环境 | Web | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- |
| Vapor | 4.0 | 5.21 | 5.11 | 5.0 |
| VDOM |  | 3.9 | 4.11 | 4.61 |

| 属性 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| flex-direction | 'row' \| 'row-reverse' \| 'column' \| 'column-reverse' | "column" | Web: 4.0<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 5.0; iOS: 5.0; HarmonyOS: 5.0 | uvue页面默认flex排列方向 |
| vapor | boolean | false | Web: 4.0<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 是否启用蒸汽模式 |
| styleIsolationVersion | '2' | "2" | Web: 5.0<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 5.0; iOS: 5.0; HarmonyOS: 5.0 | 样式隔离策略 |
| vapor-render-target | 'bytecode' \| 'nativecode' | "bytecode" | Web: x; Android: x; iOS: x<br/>Vapor: HarmonyOS: 5.11<br/>VDOM: HarmonyOS: x | 视图层编译目标 |
| vapor-default-script-lang | 'ts' \| 'js' \| 'uts' | "ts" | Web: 5.31; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>): 5.31; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.31; iOS: 5.31; HarmonyOS: 5.31<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | uvue/vue 文件 script lang 默认值 |

### APP配置 @manifest-app

App平台（原生App）配置

| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| Vapor | x | x | 5.21 | 5.11 | 5.0 |
| VDOM |  |  | 3.9 | 4.11 | 4.61 |

| 属性 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| defaultAppTheme | 'auto' \| 'light' \| 'dark' | "light" | Android: 4.18; iOS: 4.18; HarmonyOS: 5.33 | 应用默认主题，可取值 light/dark/auto，默认值为 light。应用主题适配[参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/themejson.html) |
| distribute | [distribute 配置项列表](#app-distribute) |  |   | App平台发布配置 |
| initPrivacyAuthorization | 'auto' \| 'agree' \| 'disagree' | "auto" | Android: 4.31; iOS: 4.31; HarmonyOS: x | 隐私协议初始状态，可取值 auto/agree/disagree，默认值为 auto。获取应用隐私协议状态相关api[参考文档](https://doc.dcloud.net.cn/uni-app-x/api/privacy.html) |

uni-app 项目可配置原生的隐私弹框。这是因为开发者的js执行较慢，在原生代码获取隐私前来不及弹框，不能满足先弹隐私政策后采集数据的合规要求。

但uni-app x 项目是原生驱动执行的，开发者的代码执行非常快，无需再提供隐私政策弹框配置。自行弹框即可。

但开发者需注意在用户同意隐私政策前，不要采集涉及隐私的数据。如果违反当地法律或应用商店的要求，会无法上架应用商店甚至被处罚。

hello uni-app x中提供了基于dialogPage的隐私政策弹框示例代码，在app.uvue的代码中搜索`uni.getPrivacySetting`可见，[详见](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/App.uvue)

该示例代码在应用启动的onLauch中，判断隐私协议是否已经被同意，未同意的话通过dialogPage弹出一个页面，该页面有隐私协议的内容及同意、取消按钮。
其中同意按钮为[button组件](../component/button.md)的`open-type=agreePrivacyAuthorization`


#### DISTRIBUTE配置 @app-distribute

App平台发布配置



| 属性 | 类型 | 默认值 | 描述 |
| :- | :- | :- | :- |
| syncDebug | boolean | "false" | 是否为自定义调试基座 |
| icons | [icons 配置项列表](#distribute-icons) |  | Android、iOS平台应用图标配置。云打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，不推荐手动在源码视图中修改。 |
| splashScreens | [splashScreens 配置项列表](#distribute-splashscreens) |  | Android、iOS平台应用启动界面配置。云端打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-splashscreen.html) |
| android | [android 配置项列表](#distribute-android) |  | App-Android平台发布配置 |
| ios | [ios 配置项列表](#distribute-ios) |  | IOS配置 |
| modules | [modules 配置项列表](#distribute-modules) |  | app内置模块配置 |

##### App端图标配置 @distribute-icons

Android、iOS平台应用图标配置。云打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，不推荐手动在源码视图中修改。



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| android | [android 配置项列表](#icons-android) | Android图标配置 |
| ios | [ios 配置项列表](#icons-ios) | iOS图标配置 |

**注意**
- App端图片相关配置，建议在HBuilderX中 manifest.json 的可视化界面操作，不推荐手动在源码视图中修改
- manifest中只能配置一个icon。如需在应用发布后动态修改icon，可在插件市场搜索[动态图标插件](https://ext.dcloud.net.cn/search?q=%E5%8A%A8%E6%80%81%E5%9B%BE%E6%A0%87&orderBy=Relevance&cat1=8&cat2=81)。

###### Android图标配置 @icons-android





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| hdpi | string | 高分屏设备应用图标，分辨率要求72x72 |
| xhdpi | string | 720P高分屏设备应用图标，分辨率要求96x96 |
| xxhdpi | string | 1080P高分屏设备应用图标，分辨率要求144x144 |
| xxxhdpi | string | 2K屏设备应用图标，分辨率要求192x192 |

> 必须使用 `png` 格式图标

###### iOS图标配置 @icons-ios





> 必须使用 `png` 格式图标，图片中不能存在透明区域

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| appstore | string | iPhone/iPad设备应用图标，分辨率要求 1024x1024 |

##### App端启动界面配置 @distribute-splashScreens

Android、iOS平台应用启动界面配置。云端打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-splashscreen.html)


###### Android平台启动界面配置 @splashScreens-android





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| ldpi | string | 适用于（mdpi）密度屏幕（~120dpi），建议分辨率 240x320。此类设备不常见，通常可以不用配置此项。 |
| mdpi | string | 适用于（mdpi）密度屏幕（~160dpi），建议分辨率 320x480。此类设备不常见，通常可以不用配置此项。 |
| hdpi | string | 适用于（hdpi）密度屏幕（~240dpi），建议分辨率 480x800。此类设备不常见，通常可以不用配置此项。 |
| xhdpi | string | 适用于（xhdpi）密度屏幕（~320dpi），建议分辨率 720x1280 |
| xxhdpi | string | 适用于（xxhdpi）密度屏幕（~480dpi），建议分辨率 1080x1920 |
| xxxhdpi | string | 适用于（xxxhdpi）密度屏幕（~640dpi），建议分辨率 2160x3840 |


###### Android12启动界面配置 @splashScreen-_android12

适配支持Android12启动界面。无此配置项表示不适配支持Android12启动界面。



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| background | string | 仅在Android12及以上设备生效，默认值为白色 |
| icon | [icon 配置项列表](#android12-icon) | Android12启动界面中部Logo图标 |
| brand | [brand 配置项列表](#android12-brand) | Android12启动界面底部品牌图标 |


###### Android12启动界面Logo图标配置 @android12-icon





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| xhdpi | string | 适用于（xhdpi）密度屏幕（~320dpi），建议分辨率 480x480 |
| xxhdpi | string | 适用于（xxhdpi）密度屏幕（~480dpi），建议分辨率 720x720 |
| xxxhdpi | string | 适用于（xxxhdpi）密度屏幕（~640dpi），建议分辨率 960x960 |

###### Android12启动界面底部品牌图标 @android12-brand





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| xhdpi | string | 适用于（xhdpi）密度屏幕（~320dpi），建议分辨率 400x160 |
| xxhdpi | string | 适用于（xxhdpi）密度屏幕（~480dpi），建议分辨率 600x240 |
| xxxhdpi | string | 适用于（xxxhdpi）密度屏幕（~640dpi），建议分辨率 800x320 |

##### ANDROID配置 @distribute-android

App-Android平台发布配置



| 属性 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| permissions | Array\<string> |  | Android: 4.53; iOS: x | 额外添加的权限 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#incloudpermissions) |
| excludePermissions | Array\<string> |  | Android: 4.53; iOS: x | 强制移除的权限 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#excludepermissions) |
| minSdkVersion | integer | 21 | Android: 3.9; iOS: x | 应用兼容的最低Android版本（API等级） [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#minsdkversion) |
| targetSdkVersion | integer | 32 | Android: 3.9; iOS: x | 应用适配的目标Android版本（API等级），部分应用市场要求设置较高的targetSdkVersion才能提交审核 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#targetsdkversion) |
| abiFilters | Array\<'armeabi-v7a' \| 'arm64-v8a' \| 'x86' \| 'x86_64'> | \["arm64-v8a"\] | Android: 3.9; iOS: x | 应用支持的CPU类型 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#abifilters) |
| enableResourceOptimizations | boolean | "true" | Android: 4.33; iOS: x | 是否开启Android原生res资源文件优化，开启后res资源文件名称会被混淆 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#enableresourceoptimizations) |
| aaptOptions | Array\<string> |  | Android: 4.31; iOS: x | aaptOptions 配置项 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#aaptoptions) |
| buildFeatures | Array\<string> |  | Android: 4.31; iOS: x | buildFeatures 配置项 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#buildfeatures) |
| packagingOptions | Array\<string> |  | Android: 4.27; iOS: x | packagingOptions 配置项 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#packagingoptions) |

###### manifestPlaceholders @manifestplaceholders

manifest.json中不提供配置 `manifestPlaceholders` 数据，如果应用使用的插件或三方SDK需要使用，可在项目的 `nativeResources/android/manifestPlaceholders.json` 文件中配置，详情参考[Android原生应用清单文件和资源](https://uniapp.dcloud.net.cn/tutorial/app-nativeresource-android.html#manifestplaceholders)。


##### IOS配置 @distribute-ios





| 属性 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| devices | 'iphone' \| 'ipad' \| 'universal' | "auto" | Android: x; iOS: 4.11 | iOS支持的设备 |
| CFBundleName | string | "UniAppX" | Android: x; iOS: 4.34 | 应用内部名称（可作为开发者标识），最多可使用15个字符，[详情参考](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#cfbundlename) |
| UIRequiresFullScreen | boolean | "false" | Android: x; iOS: 4.34 | 在iPad设备是否全屏显示，设置为false表示应用能够与其他应用共享屏幕显示（分屏显示） [详情参考](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#uirequiresfullscreen) |


##### distribute modules 配置项列表 @distribute-modules

app内置模块配置



| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| uni-ad | [uni-ad 配置项列表](#modules-uni-ad) | Android: 4.0; iOS: 4.22 | [uni-ad广告联盟](https://uniad.dcloud.net.cn/)模块 |
| uni-canvas | object | Android: 4.25; iOS: 4.25 | [canvas画布](https://doc.dcloud.net.cn/uni-app-x/component/canvas.html)组件模块（HBuilderX4.25+） |
| uni-cloud-client | object | Android: 4.25; iOS: 4.25 | [uniCloud云函数/云对象](https://doc.dcloud.net.cn/uniCloud/cf-functions.html)模块（HBuilderX4.25+） |
| uni-createRequestPermissionListener | object | Android: 4.0; iOS: x | [监听权限申请](https://doc.dcloud.net.cn/uni-app-x/api/create-request-permission-listener.html)模块（HBuilderX4.0+） |
| uni-createWebviewContext | object | Android: 4.0; iOS: x | 创建[web-view 组件的上下文对象](https://doc.dcloud.net.cn/uni-app-x/api/create-webview-context.html)模块 |
| uni-facialRecognitionVerify | object | Android: 3.91; iOS: 4.11 | [uni实人认证](https://doc.dcloud.net.cn/uni-app-x/api/facial-recognition-meta-info.html)模块 |
| uni-fileSystemManager | object | Android: 3.91; iOS: 4.11 | [文件管理](https://doc.dcloud.net.cn/uni-app-x/api/get-file-system-manager.html)模块 |
| uni-location | [uni-location 配置项列表](#modules-uni-location) | Android: 3.91; iOS: 4.11 | [系统定位](https://doc.dcloud.net.cn/uni-app-x/api/get-location.html)模块, HBuilderX 4.61- 之前是`uni-getLocation` |
| uni-getNetworkType | object | Android: 3.91; iOS: 4.11 | [获取网络类型](https://doc.dcloud.net.cn/uni-app-x/api/get-network-type.html)模块 |
| uni-installApk | object | Android: 3.99; iOS: x | [安装apk](https://doc.dcloud.net.cn/uni-app-x/api/install-apk.html)模块 |
| uni-payment | [uni-payment 配置项列表](#modules-uni-payment) | Android: 4.02; iOS: 4.18 | [请求支付](https://doc.dcloud.net.cn/uni-app-x/api/request-payment.html)模块 |
| uni-getProvider | object | Android: 4.11; iOS: 4.11 | [获取服务供应商](https://doc.dcloud.net.cn/uni-app-x/api/get-provider.html#getprovider)模块 |
| uni-push | object | Android: 3.97; iOS: 4.11 | [统一推送](https://doc.dcloud.net.cn/uni-app-x/api/uni-push.html)模块 |
| uni-media | object | Android: 3.91; iOS: 4.11 | [多媒体](https://doc.dcloud.net.cn/uni-app-x/api/choose-image.html)模块 |
| uni-network | object | Android: 3.91; iOS: 4.11 | [网络请求（文件上传/下载）](https://doc.dcloud.net.cn/uni-app-x/api/network-summarize.html)模块 |
| uni-virtualPayment | object | Android: x; iOS: 4.25 | [虚拟支付](https://doc.dcloud.net.cn/uni-app-x/api/virtual-payment.html)模块 |
| uni-video | object | Android: 3.91; iOS: 4.11 | [video视频组件](https://doc.dcloud.net.cn/uni-app-x/component/video.html)模块 |
| uni-websocket | object | Android: 3.91; iOS: 4.11 | [WebSocket](https://doc.dcloud.net.cn/uni-app-x/api/websocket.html)模块 |
| uni-verify | object | Android: 3.99; iOS: 4.18 | [一键登录](https://doc.dcloud.net.cn/uni-app-x/api/get-univerify-manager.html)模块 |


###### uni-ad 配置项列表 @modules-uni-ad

[uni-ad广告联盟](https://uniad.dcloud.net.cn/)模块

| Android | iOS |
| --- | --- |
| 4.0 | 4.22 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| gdt | object | 腾讯优量汇广告联盟 |
| gm | object | 穿山甲GroMore |
| ks | object | 快手广告联盟 |
| sgm | object | Sigmob广告联盟 |
| bd | object | 百度百青藤广告联盟 |


###### uni-location 配置项列表 @modules-uni-location

[系统定位](https://doc.dcloud.net.cn/uni-app-x/api/get-location.html)模块, HBuilderX 4.61- 之前是`uni-getLocation`

| Android | iOS |
| --- | --- |
| 3.91 | 4.11 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| system | object | 系统定位 |
| tencent | object | 腾讯定位 |


###### uni-payment 配置项列表 @modules-uni-payment

[请求支付](https://doc.dcloud.net.cn/uni-app-x/api/request-payment.html)模块

| Android | iOS |
| --- | --- |
| 4.02 | 4.18 |

| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| alipay | object | Android: 3.91; iOS: 4.18 | 支付宝支付 |
| wxpay | [wxpay 配置项列表](#uni-payment-wxpay) | Android: 4.11; iOS: 4.18 | 微信支付 |


###### uni-payment-wxpay 配置项列表 @uni-payment-wxpay

微信支付

| Android | iOS |
| --- | --- |
| 4.11 | 4.18 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| android | object | android平台微信支付配置信息 |
| ios | [ios 配置项列表](#wxpay-ios) | ios平台微信支付配置信息 |


###### wxpay ios 配置项列表 @wxpay-ios

ios平台微信支付配置信息



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| appid | string | 微信开放平台申请的应用ID（AppID） |
| universalLink | string | 通用链接（Universal Link），配置方式参考：[iOS通用链接](https://uniapp.dcloud.net.cn/tutorial/app-ios-capabilities.html#%E9%80%9A%E7%94%A8%E9%93%BE%E6%8E%A5-universal-link) |



### 安卓App配置 @manifest-app-android

App-Android平台配置

| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| Vapor | x | x | 5.21 | x | x |
| VDOM |  |  | 4.71 |  |  |

| 属性 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| defaultAppTheme | 'auto' \| 'light' \| 'dark' | "light" | Android: 4.18 | 应用默认主题，可取值 light/dark/auto，默认值为 light。应用主题适配[参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/themejson.html) |
| distribute | [distribute 配置项列表](#app-android-distribute) |  |   | Android平台发布配置 |
| initPrivacyAuthorization | 'auto' \| 'agree' \| 'disagree' | "auto" | Android: 4.31 | 隐私协议初始状态，可取值 auto/agree/disagree，默认值为 auto。获取应用隐私协议状态相关api[参考文档](https://doc.dcloud.net.cn/uni-app-x/api/privacy.html) |


#### DISTRIBUTE配置 @app-android-distribute

Android平台发布配置



| 属性 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| syncDebug | boolean | "false" |   | 是否为自定义调试基座 |
| icons | [icons 配置项列表](#distribute-icons) |  |   | Android平台应用图标配置。云打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，不推荐手动在源码视图中修改。 |
| splashScreens | [splashScreens 配置项列表](#distribute-splashscreens) |  |   | Android平台应用启动界面配置。云端打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，[参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#splashscreen) |
| modules | [modules 配置项列表](#distribute-modules) |  |   | app内置模块配置 |
| permissions | Array\<string> |  | Android: 4.53 | 额外添加的权限 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#incloudpermissions) |
| excludePermissions | Array\<string> |  | Android: 4.53 | 强制移除的权限 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#excludepermissions) |
| minSdkVersion | integer | 21 | Android: 3.9 | 应用兼容的最低Android版本（API等级） [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#minsdkversion) |
| targetSdkVersion | integer | 32 | Android: 3.9 | 应用适配的目标Android版本（API等级），部分应用市场要求设置较高的targetSdkVersion才能提交审核 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#targetsdkversion) |
| abiFilters | Array\<'armeabi-v7a' \| 'arm64-v8a' \| 'x86' \| 'x86_64'> | \["arm64-v8a"\] | Android: 3.9 | 应用支持的CPU类型 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#abifilters) |
| enableResourceOptimizations | boolean | "true" | Android: 4.33 | 是否开启Android原生res资源文件优化，开启后res资源文件名称会被混淆 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#enableresourceoptimizations) |
| aaptOptions | Array\<string> |  | Android: 4.31 | aaptOptions 配置项 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#aaptoptions) |
| buildFeatures | Array\<string> |  | Android: 4.31 | buildFeatures 配置项 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#buildfeatures) |
| packagingOptions | Array\<string> |  | Android: 4.27 | packagingOptions 配置项 [参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#packagingoptions) |


##### Android平台图标配置 @distribute-icons

Android平台应用图标配置。云打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，不推荐手动在源码视图中修改。



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| hdpi | string | 高分屏设备应用图标，分辨率要求72x72 |
| xhdpi | string | 720P高分屏设备应用图标，分辨率要求96x96 |
| xxhdpi | string | 1080P高分屏设备应用图标，分辨率要求144x144 |
| xxxhdpi | string | 2K屏设备应用图标，分辨率要求192x192 |


##### Android平台启动界面配置 @distribute-splashscreens

Android平台应用启动界面配置。云端打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，[参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#splashscreen)



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| default | [default 配置项列表](#splashscreens-default) | Android平台启动图配置 |
| background | string | 仅在Android12及以上设备生效，默认值为白色 |
| icon | [icon 配置项列表](#splashscreens-icon) | Android12启动界面中部Logo图标 |
| brand | [brand 配置项列表](#splashscreens-brand) | Android12启动界面底部品牌图标 |


###### Android平台启动图配置 @splashscreens-default





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| ldpi | string | 适用于（mdpi）密度屏幕（~120dpi），建议分辨率 240x320。此类设备不常见，通常可以不用配置此项。 |
| mdpi | string | 适用于（mdpi）密度屏幕（~160dpi），建议分辨率 320x480。此类设备不常见，通常可以不用配置此项。 |
| hdpi | string | 适用于（hdpi）密度屏幕（~240dpi），建议分辨率 480x800。此类设备不常见，通常可以不用配置此项。 |
| xhdpi | string | 适用于（xhdpi）密度屏幕（~320dpi），建议分辨率 720x1280 |
| xxhdpi | string | 适用于（xxhdpi）密度屏幕（~480dpi），建议分辨率 1080x1920 |
| xxxhdpi | string | 适用于（xxxhdpi）密度屏幕（~640dpi），建议分辨率 2160x3840 |


###### Android12启动界面中部Logo图标 @splashscreens-icon





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| xhdpi | string | 适用于（xhdpi）密度屏幕（~320dpi），建议分辨率 480x480 |
| xxhdpi | string | 适用于（xxhdpi）密度屏幕（~480dpi），建议分辨率 720x720 |
| xxxhdpi | string | 适用于（xxxhdpi）密度屏幕（~640dpi），建议分辨率 960x960 |


###### Android12启动界面底部品牌图标 @splashscreens-brand





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| xhdpi | string | 适用于（xhdpi）密度屏幕（~320dpi），建议分辨率 400x160 |
| xxhdpi | string | 适用于（xxhdpi）密度屏幕（~480dpi），建议分辨率 600x240 |
| xxxhdpi | string | 适用于（xxxhdpi）密度屏幕（~640dpi），建议分辨率 800x320 |


###### modulesuni-location 配置项列表 @modules-uni-location

[Android平台uni-location（定位）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#moduleslocation)模块Provider配置

| Android |
| --- |
| 3.91 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| system | object | 系统定位 |
| tencent | [tencent 配置项列表](#uni-location-tencent) | 腾讯定位 |


###### uni-locationtencent 配置项列表 @uni-location-tencent

腾讯定位



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| key | string | 腾讯位置服务后台申请的Key |


###### modulesuni-map 配置项列表 @modules-uni-map

[Android平台uni-map（地图）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#modulesmap)模块Provider配置

| Android |
| --- |
| 4.31 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| tencent | [tencent 配置项列表](#uni-map-tencent) | 腾讯地图 |


###### uni-maptencent 配置项列表 @uni-map-tencent

腾讯地图



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| key | string | 腾讯位置服务后台申请的Key |


###### modulesuni-payment 配置项列表 @modules-uni-payment

[Android平台uni-payment（支付）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#modulespayment)模块Provider配置

| Android |
| --- |
| 4.02 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| alipay | object | 支付宝支付 |
| wxpay | object | 微信支付 |


### iOS App配置 @manifest-app-ios

iOS App平台配置

| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| Vapor | x | x | x | 5.11 | x |
| VDOM |  |  |  | 4.71 |  |

| 属性 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| defaultAppTheme | 'auto' \| 'light' \| 'dark' | "light" | Android: 4.18 | 应用默认主题，可取值 light/dark/auto，默认值为 light。应用主题适配[参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/themejson.html) |
| distribute | [distribute 配置项列表](#app-ios-distribute) |  |   | iOS平台发布配置 |
| initPrivacyAuthorization | 'auto' \| 'agree' \| 'disagree' | "auto" | Android: 4.31 | 隐私协议初始状态，可取值 auto/agree/disagree，默认值为 auto。获取应用隐私协议状态相关api[参考文档](https://doc.dcloud.net.cn/uni-app-x/api/privacy.html) |


#### DISTRIBUTE配置 @app-ios-distribute

iOS平台发布配置



| 属性 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- | :- |
| syncDebug | boolean | "false" |   | 是否为自定义调试基座 |
| icons | [icons 配置项列表](#distribute-icons) |  |   | iOS平台应用图标配置。云打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，不推荐手动在源码视图中修改。 |
| splashScreens | [splashScreens 配置项列表](#distribute-splashscreens) |  |   | iOS平台应用启动界面配置。云端打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，[参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#splashscreen) |
| modules | [modules 配置项列表](#distribute-modules) |  |   | app内置模块配置 |
| devices | 'iphone' \| 'ipad' \| 'universal' | "auto" | iOS: 4.11 | iOS支持的设备 |
| CFBundleName | string | "UniAppX" | iOS: 4.34 | 应用内部名称（可作为开发者标识），最多可使用15个字符，[详情参考](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#cfbundlename) |
| UIRequiresFullScreen | boolean | "false" | iOS: 4.34 | 在iPad设备是否全屏显示，设置为false表示应用能够与其他应用共享屏幕显示（分屏显示） [详情参考](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#uirequiresfullscreen) |


##### iOS平台图标配置 @distribute-icons

iOS平台应用图标配置。云打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，不推荐手动在源码视图中修改。



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| appstore | string | iPhone/iPad设备应用图标，分辨率要求 1024x1024 |


##### iOS平台启动界面配置 @distribute-splashscreens

iOS平台应用启动界面配置。云端打包后生效，建议在HBuilderX中 manifest.json 的可视化界面操作，[参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#splashscreen)



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| storyboard | string | 用于iOS平台自定义storyboard启动界面，[参考文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-splashscreen.html#ios) |


##### distribute modules 配置项列表 @distribute-modules

app内置模块配置



| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| uni-location | [uni-location 配置项列表](#modules-uni-location) | iOS: 4.11 | [iOS平台uni-location（定位）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#moduleslocation)模块Provider配置 |
| uni-map | [uni-map 配置项列表](#modules-uni-map) | iOS: 4.31 | [iOS平台uni-map（地图）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#modulesmap)模块Provider配置 |
| uni-payment | [uni-payment 配置项列表](#modules-uni-payment) | iOS: 4.18 | [iOS平台uni-payment（支付）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#modulespayment)模块Provider配置 |


###### modulesuni-location 配置项列表 @modules-uni-location

[iOS平台uni-location（定位）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#moduleslocation)模块Provider配置

| iOS |
| --- |
| 4.11 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| system | object | 系统定位 |
| tencent | [tencent 配置项列表](#uni-location-tencent) | 腾讯定位 |


###### uni-locationtencent 配置项列表 @uni-location-tencent

腾讯定位



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| key | string | 腾讯位置服务后台申请的Key |


###### modulesuni-map 配置项列表 @modules-uni-map

[iOS平台uni-map（地图）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#modulesmap)模块Provider配置

| iOS |
| --- |
| 4.31 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| tencent | [tencent 配置项列表](#uni-map-tencent) | 腾讯地图 |


###### uni-maptencent 配置项列表 @uni-map-tencent

腾讯地图



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| key | string | 腾讯位置服务后台申请的Key |


###### modulesuni-payment 配置项列表 @modules-uni-payment

[iOS平台uni-payment（支付）](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-ios.html#modulespayment)模块Provider配置

| iOS |
| --- |
| 4.18 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| alipay | object | 支付宝支付 |
| wxpay | [wxpay 配置项列表](#uni-payment-wxpay) | 微信支付 |


###### uni-paymentwxpay 配置项列表 @uni-payment-wxpay

微信支付



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| appid | string | 微信开放平台创建移动应用时获取的APPID，以wx开头的字符串 |
| universalLink | string | 微信开放平台的应用开发配置中设置的 Universal Links 值 |


### HarmonyOS配置 @manifest-app-harmony

HarmonyOS平台配置

| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| Vapor | x | x | x | x | 5.0 |
| VDOM |  |  |  |  | 4.61 |

| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| distribute | [distribute 配置项列表](#app-harmony-distribute) | HarmonyOS: 4.61 | HarmonyOS分发配置 |


#### app-harmonydistribute 配置项列表 @app-harmony-distribute

HarmonyOS分发配置

| HarmonyOS |
| --- |
| 4.61 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| modules | [modules 配置项列表](#distribute-modules) | HarmonyOS分发模块配置 |


##### distribute modules 配置项列表 @distribute-modules

HarmonyOS分发模块配置



| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| uni-location-system | object | HarmonyOS: 4.61 | 系统定位模块 |
| uni-map-tencent | object | HarmonyOS: 4.61 | 腾讯地图模块 |
| uni-oauth | [uni-oauth 配置项列表](#modules-uni-oauth) |   | 华为OAuth模块 |
| uni-share | [uni-share 配置项列表](#modules-uni-share) | HarmonyOS: 4.75 | share 模块 |
| uni-payment-alipay | object | HarmonyOS: 4.61 | 支付宝支付模块 |
| uni-payment-wxpay | object | HarmonyOS: 4.61 | 微信支付模块 |
| uni-push | object | HarmonyOS: 4.61 | 统一推送模块 |
| uni-verify | object | HarmonyOS: 4.61 | 一键登录模块 |
| uni-facialVerify | object | HarmonyOS: 4.61 | uni实人认证模块 |


###### modulesuni-oauth 配置项列表 @modules-uni-oauth

华为OAuth模块



| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| huawei | object | HarmonyOS: 4.61 | 华为OAuth模块 |
| weixin | [weixin 配置项列表](#uni-oauth-weixin) | HarmonyOS: 4.75 | 微信OAuth模块 |


###### uni-oauthweixin 配置项列表 @uni-oauth-weixin

微信OAuth模块

| HarmonyOS |
| --- |
| 4.75 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| appid | string | 微信开放平台申请的应用ID（AppID） |


###### modulesuni-share 配置项列表 @modules-uni-share

share 模块

| HarmonyOS |
| --- |
| 4.75 |

| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| weixin | [weixin 配置项列表](#uni-share-weixin) | HarmonyOS: 4.75 | 微信 share 模块 |


###### uni-shareweixin 配置项列表 @uni-share-weixin

微信 share 模块

| HarmonyOS |
| --- |
| 4.75 |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| appid | string | 微信开放平台申请的应用ID（AppID） |


### Web配置 @manifest-web

Web平台配置

| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | x | x | x | x |
| VDOM |  |  |  |  |  |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| title | string | 默认为应用名称 |
| router | [router 配置项列表](#web-router) |   |
| devServer | [devServer 配置项列表](#web-devserver) |   |
| optimization | [optimization 配置项列表](#web-optimization) |   |
| unipush | [unipush 配置项列表](#web-unipush) |   |
| sdkConfigs | [sdkConfigs 配置项列表](#web-sdkconfigs) |   |
| darkmode | boolean | 是否开启暗黑模式 |

**注：** 可通过修改项目根目录 `index.html` 文件来自定义模板

#### web router 配置项列表 @web-router





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| mode | 'hash' \| 'history' | hash|history，二选一 |
| base | string | 例：/web/，代表在域名的/web/目录下部署运行。如设为./，则代表相对路径，支持file协议打开，此时路由模式强制为hash模式。 |


#### web devServer 配置项列表 @web-devserver





| 属性 | 类型 | 描述 |
| :- | :- | :- |
| port | integer | 参考：https://uniapp.dcloud.net.cn/collocation/manifest.html#devserver |
| https | boolean |  |


#### web optimization 配置项列表 @web-optimization





| 属性 | 类型 |
| :- | :- |
| treeShaking | [treeShaking 配置项列表](#optimization-treeshaking) |


##### treeShaking 配置项列表 @optimization-treeshaking





| 属性 | 类型 |
| :- | :- |
| enable | boolean |


#### web unipush 配置项列表 @web-unipush





| 属性 | 类型 |
| :- | :- |
| enable | boolean |


#### web sdkConfigs 配置项列表 @web-sdkconfigs





| 属性 | 类型 |
| :- | :- |
| maps | [maps 配置项列表](#sdkconfigs-maps) |


##### 定位和地图（只能选一个） @sdkconfigs-maps





| 属性 | 类型 |
| :- | :- |
| tencent | [tencent 配置项列表](#maps-tencent) |
| google | [google 配置项列表](#maps-google) |
| amap | [amap 配置项列表](#maps-amap) |


###### 腾讯地图，旧配置项为qqmap @maps-tencent





| 属性 | 类型 |
| :- | :- |
| key | string |


###### 谷歌地图 @maps-google





| 属性 | 类型 |
| :- | :- |
| key | string |


###### samap 配置项列表 @maps-amap





| 属性 | 类型 |
| :- | :- |
| key | string |
| securityJsCode | string |
| serviceHost | string |

### mp-weixin 配置项列表 @manifest-mp-weixin



| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| Vapor | x | √ | x | x | x |
| VDOM |  |  |  |  |  |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| appid | string | 微信小程序的AppID，登录 https://mp.weixin.qq.com 申请 |
| setting | object | 微信小程序项目设置，参考 https://uniapp.dcloud.net.cn/collocation/manifest?id=setting |
| projectname | string | 写入 project.config.json 的项目名称，覆盖 manifest.json 顶层的 name |
| description | string | 写入 project.config.json 的项目描述 |
| compileType | string | 写入 project.config.json 的项目编译类型 |
| libVersion | string | 写入 project.config.json 的调试基础库版本 |
| miniprogramRoot | string | 写入 project.config.json 的小程序目录，相对于微信开发者工具工程根目录 |
| pluginRoot | string | 写入 project.config.json 的小程序插件目录 |
| qcloudRoot | string | 写入 project.config.json 的腾讯云项目目录 |
| cloudbaseRoot | string | 写入 project.config.json 的云开发项目目录 |
| packOptions | object | 写入 project.config.json 的打包规则，可配置 ignore 和 include |
| debugOptions | object | 写入 project.config.json 的开发者工具调试选项 |
| watchOptions | [watchOptions 配置项列表](#mp-weixin-watchoptions) | 写入 project.config.json 的文件监听选项 |
| scripts | object | 写入 project.config.json 的开发者工具自定义处理脚本 |
| condition | object | 写入 project.config.json 的启动条件，pages.json 中的启动条件可覆盖其中的 miniprogram |
| functionalPages | boolean | 微信小程序是否启用插件功能页，默认关闭 |
| requiredBackgroundModes | array | 微信小程序需要在后台使用的能力,详见 https://developers.weixin.qq.com/miniprogram/dev/framework/config.html#requiredbackgroundmodes |
| plugins | object | 使用到的插件，详见 https://developers.weixin.qq.com/miniprogram/dev/framework/plugin/using.html |
| resizable | boolean | PC 端是否允许调整小程序窗口大小（含最大化），iPad 端是否允许屏幕旋转，默认关闭 |
| frameset | boolean | 为支持分栏的 PC 微信客户端开启小程序分栏模式，需同时设置 resizable 为 true。该字段写入 app.json |
| displayMode | 'desktop' \| 'mobile' \| 'pad' | 小程序显示模式 |
| renderer | 'webview' \| 'skyline' | 小程序的全局渲染后端 |
| rendererOptions | [rendererOptions 配置项列表](#mp-weixin-rendereroptions) | 渲染后端选项 |
| componentFramework | 'exparser' \| 'glass-easel' | 小程序组件框架 |
| componentPlaceholder | object | 全局组件占位配置，用于指定异步组件加载完成前使用的组件 |
| style | string | 微信小程序内置组件样式版本，可设置为 v2 |
| useExtendedLib | object | 配置小程序使用的扩展库，例如 WeUI |
| resolveAlias | object | 微信小程序模块路径别名映射 |
| entryPagePath | string | 写入 app.json 的默认启动页面路径，覆盖 pages.json 中的同名字段 |
| window | object | 微信原生窗口配置，会整体替换 pages.json 中 globalStyle 生成的 app.json.window |
| tabBar | object | 微信原生 tabBar 配置，会整体替换 pages.json 中 tabBar 生成的 app.json.tabBar |
| preloadRule | object | 写入 app.json 的分包预下载规则，覆盖 pages.json 中的同名字段 |
| networkTimeout | [networkTimeout 配置项列表](#mp-weixin-networktimeout) | 微信小程序网络超时配置，单位为毫秒，整体覆盖 manifest.json 顶层的 networkTimeout |
| debug | boolean | 是否开启微信小程序调试模式，覆盖 manifest.json 顶层的 debug |
| sitemapLocation | string | 小程序页面收录规则文件的路径 |
| themeLocation | string | 小程序主题配置文件的路径，例如 theme.json |
| cloud | boolean | 是否开启微信云开发能力 |
| entranceDeclare | object | 声明微信消息使用小程序打开的入口 |
| singlePage | [singlePage 配置项列表](#mp-weixin-singlepage) | 小程序单页模式配置 |
| restartStrategy | 'homePage' \| 'homePageAndLatestPage' | 小程序重新启动时回到首页，或回到首页并恢复最近访问的页面 |
| halfPage | object | 小程序半屏页面配置 |
| appBar | object | 小程序原生 AppBar 配置 |
| supportedMaterials | Array\<object> | 声明可用小程序打开的微信聊天素材类型和处理页面 |
| multiSelectSupportedMaterials | Array\<object> | 声明可多选后用小程序打开的微信聊天素材类型和处理页面 |
| chatTools | Array\<object> | 小程序聊天工具及其入口页面配置 |
| agent | [agent 配置项列表](#mp-weixin-agent) | 微信小程序 AI 开发模式配置，详见 https://doc.dcloud.net.cn/uni-app-x/mp/mp-weixin-ai-develop.html |
| navigateToMiniProgramAppIdList | array | 需要跳转的小程序列表，详见 https://developers.weixin.qq.com/minigame/dev/reference/configuration/app.html#navigateToMiniProgramAppIdList |
| permission | object | 微信小程序接口权限相关设置，比如申请位置权限必须填此处详见 https://developers.weixin.qq.com/miniprogram/dev/framework/config.html |
| workers | string | Worker 代码放置的目录。 详见 https://developers.weixin.qq.com/miniprogram/dev/framework/workers.html |
| optimization | object | 对微信小程序的优化配置 |
| cloudfunctionRoot | string | 配置云开发目录，参考 https://uniapp.dcloud.net.cn/collocation/manifest?id=cloudfunctionRoot |
| mergeVirtualHostAttributes | boolean | 合并由 Vue 组件编译而成的小程序组件虚拟节点外层属性，目前仅支持 id（v4.42+）、style（v3.5.1+）、class（v3.5.1+）以及 v-show 指令生成的 hidden（v4.41+） 属性 |
| embeddedAppIdList | array | 要半屏跳转的小程序appid。详见 https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/openEmbeddedMiniProgram.html |
| requiredPrivateInfos | array | 地理位置相关接口。详见 https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html#requiredPrivateInfos |
| lazyCodeLoading | string | 目前仅支持值 requiredComponents，代表开启小程序按需注入特性，详见 https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html#lazyCodeLoading |
| nativeTags | Array\<string> | 指定需要按微信原生组件编译的标签 |
| enableVirtualHost | boolean | 是否为组件启用virtualHost，默认启用 |
| darkmode | boolean | 是否开启暗黑模式 |

#### watchOptions 配置项列表 @mp-weixin-watchoptions

写入 project.config.json 的文件监听选项



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| ignore | Array\<string> | 开发者工具忽略监听的路径列表 |

#### rendererOptions 配置项列表 @mp-weixin-rendereroptions

渲染后端选项



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| skyline | [skyline 配置项列表](#rendereroptions-skyline) | Skyline 渲染配置 |

##### skyline 配置项列表 @rendereroptions-skyline

Skyline 渲染配置



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| defaultDisplayBlock | boolean | 是否将默认布局设为 block |
| defaultContentBox | boolean | 是否将默认盒模型设为 content-box |
| disableABTest | boolean | 是否关闭 Skyline 灰度实验 |
| sdkVersionBegin | string | 启用 Skyline 的基础库起始版本 |
| sdkVersionEnd | string | 启用 Skyline 的基础库结束版本 |

#### networkTimeout 配置项列表 @mp-weixin-networktimeout

微信小程序网络超时配置，单位为毫秒，整体覆盖 manifest.json 顶层的 networkTimeout



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| request | number | 网络请求超时 |
| connectSocket | number | WebSocket 连接超时 |
| uploadFile | number | 上传文件超时 |
| downloadFile | number | 下载文件超时 |

#### singlePage 配置项列表 @mp-weixin-singlepage

小程序单页模式配置



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| navigationBarFit | 'float' \| 'squeezed' | 单页模式下导航栏与内容的布局方式 |

#### agent 配置项列表 @mp-weixin-agent

微信小程序 AI 开发模式配置，详见 https://doc.dcloud.net.cn/uni-app-x/mp/mp-weixin-ai-develop.html



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| instruction | string | 小程序使用说明文件的路径 |
| pageMetadata | string | 页面元数据文件的路径 |
| skills | Array\<object> | 小程序提供的技能列表 |

### mp-alipay 配置项列表 @manifest-mp-alipay

支付宝小程序配置

| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html>) | [支付宝小程序](<https://opendocs.alipay.com/mini/framework>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | x | x | 5.31 | x | x | x |
| VDOM |  |  |  |  |  |  |

| 属性 | 类型 | 描述 |
| :- | :- | :- |
| appid | string | 写入 mini.project.json 的支付宝小程序 AppID，留空时编译器使用 touristappid |
| projectname | string | 写入 mini.project.json 的项目名称，覆盖 manifest.json 顶层的 name |
| component2 | boolean | 是否在 mini.project.json 中启用 component2 编译 |
| enableAppxNg | boolean | 是否使用支付宝小程序基础库 2.x 构建，写入 mini.project.json |
| axmlStrictCheck | boolean | 是否开启 AXML 严格语法检查，写入 mini.project.json |
| enableDistFileMinify | boolean | 是否在真机预览或调试时压缩编译产物，写入 mini.project.json |
| enableParallelLoader | boolean | 是否开启多进程编译，写入 mini.project.json |
| enableNodeModuleBabelTransform | boolean | 在小程序基础库 2.x 下是否使用 Babel 编译 node_modules 中的模块，写入 mini.project.json |
| format | number | mini.project.json 的配置格式版本 |
| pluginResolution | object | 写入 mini.project.json 的插件解析选项 |
| developOptions | [developOptions 配置项列表](#mp-alipay-developoptions) | 写入 mini.project.json 的开发选项，与模板中的配置递归合并 |
| compileOptions | [compileOptions 配置项列表](#mp-alipay-compileoptions) | 写入 mini.project.json 的编译选项，与模板中的配置递归合并 |
| uploadExclude | Array\<string> | 写入 mini.project.json 的上传排除规则 |
| assetsInclude | Array\<string> | 写入 mini.project.json 的额外资源匹配规则 |
| setting | object | 写入 mini.project.json 的通用工程设置 |
| miniprogramRoot | string | 写入 mini.project.json 的小程序目录 |
| cloudfunctionRoot | string | 写入 mini.project.json 的云函数目录 |
| qcloudRoot | string | 写入 mini.project.json 的通用工程字段，用于指定腾讯云项目目录 |
| pluginRoot | string | 写入 mini.project.json 的小程序插件目录 |
| cloudbaseRoot | string | 写入 mini.project.json 的通用工程字段，用于指定云开发目录 |
| compileType | string | 写入 mini.project.json 的项目编译类型 |
| libVersion | string | 写入 mini.project.json 的基础库版本 |
| packOptions | object | 写入 mini.project.json 的通用打包选项 |
| debugOptions | object | 写入 mini.project.json 的通用调试选项 |
| scripts | object | 写入 mini.project.json 的自定义脚本配置 |
| watchOptions | object | 写入 mini.project.json 的通用文件监听选项 |
| window | [window 配置项列表](#mp-alipay-window) | 支付宝原生窗口配置，会整体替换 pages.json 中 globalStyle 生成的 app.json.window |
| tabBar | object | 支付宝原生 tabBar 配置，会整体替换 pages.json 中 tabBar 生成的 app.json.tabBar，原生栏目列表字段为 items |
| plugins | object | 写入 app.json 的支付宝小程序插件配置，覆盖 pages.json 中的同名字段 |
| permission | object | 透传到 app.json 的小程序权限配置 |
| preloadRule | object | 透传到 app.json 的分包预下载规则，覆盖 pages.json 中的同名字段 |
| subPackageBuildType | 'shared' | 编译器固定在 app.json 中写入 shared，使主包与分包共享 JS 模块 |
| lazyCodeLoading | string | 写入 app.json 的代码按需执行配置 |
| workers | Array\<string> | 支付宝原生 Worker 脚本路径数组，写入 app.json。uni-app x 收集到 Worker 时会用去重后的编译产物路径替换此数组 |
| darkmode | boolean | 是否开启暗黑模式，编译为 app.json 中的 darkMode，并覆盖同名原生配置 |
| darkMode | boolean | 透传到 app.json 的支付宝原生暗黑模式配置，优先使用 uni-app x 的 darkmode 配置 |
| themeLocation | string | 写入 app.json 的主题配置文件路径 |
| sitemapLocation | string | 透传到 app.json 的页面收录配置文件路径 |
| debug | boolean | 写入 app.json 的调试模式配置，覆盖 manifest.json 顶层的 debug |
| networkTimeout | object | 透传到 app.json 的网络超时配置，整体覆盖 manifest.json 顶层的 networkTimeout |
| agent | object | 写入 app.json 的小程序 Agent 配置，编译时复制其中引用的说明、页面元数据和技能资源 |
| nativeTags | Array\<string> | 指定需要按支付宝原生组件编译的标签 |
| enableVirtualHost | boolean | 是否为 uni-app x 组件启用虚拟宿主节点 |
| mergeVirtualHostAttributes | boolean | 是否将组件虚拟宿主节点上的属性合并到组件内部 |
| uniStatistics | object | 支付宝小程序的 uni 统计配置，可覆盖 manifest.json 顶层的同名选项 |

#### developOptions 配置项列表 @mp-alipay-developoptions

写入 mini.project.json 的开发选项，与模板中的配置递归合并



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| parallel | boolean | 是否启用并行处理 |
| minify | boolean | 是否压缩开发产物 |

#### compileOptions 配置项列表 @mp-alipay-compileoptions

写入 mini.project.json 的编译选项，与模板中的配置递归合并



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| component2 | boolean | 编译时是否启用 component2 |
| transpile | [transpile 配置项列表](#compileoptions-transpile) | 代码转译选项 |

##### transpile 配置项列表 @compileoptions-transpile

代码转译选项



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| script | [script 配置项列表](#transpile-script) | 脚本转译选项 |

###### script 配置项列表 @transpile-script

脚本转译选项



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| ignore | Array\<string> | 跳过脚本转译的路径或匹配规则 |

#### window 配置项列表 @mp-alipay-window

支付宝原生窗口配置，会整体替换 pages.json 中 globalStyle 生成的 app.json.window



| 属性 | 类型 | 描述 |
| :- | :- | :- |
| defaultTitle | string | 页面默认标题 |
| allowsBounceVertical | boolean,string | 是否允许页面纵向回弹，uni-app x 编译时会把布尔值转为 YES 或 NO |

### HBuilderX配置 @manifest-__hbuilderx

用于HBuilderX可视化界面相关操作配置

| Web | Android | iOS |
| --- | --- | --- |
| x | 4.31 | 4.31 |

| 属性 | 类型 | 兼容性 | 描述 |
| :- | :- | :- | :- |
| channel_list | array | Android: 4.31; iOS: x | 云端打包时配置的自定义渠道信息 |


## 参见
[相关 Bug](https://issues.dcloud.net.cn/?mid=collocation.manifest_json)
