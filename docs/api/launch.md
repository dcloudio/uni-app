<!-- ## uni.getLaunchOptionsSync() @getlaunchoptionssync -->

## uni.getLaunchOptionsSync() @getlaunchoptionssync

[issues](<https://issues.dcloud.net.cn/?mid=api.base.launch.getLaunchOptionsSync>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-getLaunchOptionsSync>)


获取首次启动时的参数。返回值与App.onLaunch的回调参数一致


### getLaunchOptionsSync 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getLaunchOptionsSync&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getLaunchOptionsSync&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.21 | 5.11 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | 4.61 |




### 返回值 

| 类型 |
| :- |
| **OnLaunchOptions** |

#### OnLaunchOptions 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| path | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 首次启动时的页面路径。返回值与App.onLaunch的回调参数一致<br/> |
| appScheme | string | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x<br/>Vapor: Android: 5.25; iOS: 5.25; HarmonyOS: 5.25<br/>VDOM: Android: 4.25; iOS: 4.25; HarmonyOS: 4.81 | 首次启动时的Scheme。返回值与App.onLaunch的回调参数一致<br/> |
| appLink | string | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: x<br/>Vapor: iOS: 5.25; HarmonyOS: 5.25<br/>VDOM: iOS: 4.25; HarmonyOS: 4.81 | 首次启动时的appLink。返回值与App.onLaunch的回调参数一致<br/> |
| query | [UTSJSONObject](/uts/buildin-object-api/utsjsonobject.md) | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: √; iOS: √; HarmonyOS: 4.81 | 启动时的 query 参数<br/> | 


- 如果应用通过scheme或applink（通用链接）启动，可以通过本API获取相应参数。配置scheme或applink需manifest.json中配置，或者在原生的AndroidManifest.xml、iOS的info.plist、鸿蒙的json5中配置，打包后生效。如开发直达页面功能，一般在应用的onShow生命周期监听。[详见](../collocation/app.md#onshow)

### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/get-launch-options-sync/get-launch-options-sync.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/get-launch-options-sync/get-launch-options-sync.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/get-launch-options-sync/get-launch-options-sync

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/get-launch-options-sync/get-launch-options-sync

>示例
```vue
<template>
  <page-head title="getLaunchOptionsSync"></page-head>
  <view class="uni-padding-wrap">
    <button @click="getLaunchOptionsSync">getLaunchOptionsSync</button>
    <view class="uni-common-mt">
      <text>应用本次启动路径：</text>
      <text style="margin-top: 5px">{{ data.launchOptionsPath }}</text>
    </view>
    <view class="uni-common-mt">
      <text>应用本次启动：</text>
      <text style="margin-top: 5px">{{ data.launchOptionsString }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
  import { state } from '@/store/index.ts'

  type DataType = {
    checked: boolean;
    homePagePath: string;
    launchOptionsPath: string;
    launchOptionsString: string;
    testResult: boolean;
  }

	const data = reactive<DataType>({
		checked: false,
		homePagePath: 'pages/tabBar/component',
		launchOptionsPath: '',
		launchOptionsString: '',
		testResult: false
	})

  const compareOnLaunchRes = () => {
    const launchOptions = uni.getLaunchOptionsSync();
    data.launchOptionsString = JSON.stringify(launchOptions, null, 2)

    const appLaunchOptions = state.globalData.launchOptions

    const isPathSame = launchOptions.path == appLaunchOptions.path
    const isAppSchemeSame = launchOptions.appScheme == appLaunchOptions.appScheme
    const isAppLinkSame = launchOptions.appLink == appLaunchOptions.appLink
    data.testResult = isPathSame && isAppSchemeSame && isAppLinkSame
  }

  const getLaunchOptionsSync = () => {
    const launchOptions = uni.getLaunchOptionsSync()
    data.launchOptionsPath = launchOptions.path
    if (launchOptions.path == data.homePagePath) {
      data.checked = true
    }
  }

  onReady(() => {
    compareOnLaunchRes()
  })

  defineExpose({
    data,
    getLaunchOptionsSync
  })
</script>

```

:::



<!-- ## uni.getEnterOptionsSync() @getenteroptionssync -->

## uni.getEnterOptionsSync() @getenteroptionssync

[issues](<https://issues.dcloud.net.cn/?mid=api.base.launch.getEnterOptionsSync>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-getEnterOptionsSync>)


获取本次启动时的参数。返回值与App.onShow的回调参数一致


uni.getEnterOptionsSync 和 uni.getLaunchOptionsSync 的区别，相当于应用的 onShow 和 onLaunch 的区别，详见[应用生命周期](../collocation/app.md#applifecycle)

### getEnterOptionsSync 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=getEnterOptionsSync&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getEnterOptionsSync&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.21 | 5.11 | 5.0 |
| VDOM |  |  |  | 4.25 | 4.25 | 4.61 |




### 返回值 

| 类型 |
| :- |
| **OnShowOptions** |

#### OnShowOptions 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| path | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: 4.25; iOS: 4.25; HarmonyOS: 4.61 | 本次启动时页面的路径<br/> |
| appScheme | string | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x<br/>Vapor: Android: 5.25; iOS: 5.25; HarmonyOS: 5.25<br/>VDOM: Android: 4.25; iOS: 4.25; HarmonyOS: 4.81 | 本次启动时的Scheme。返回值与App.onShow的回调参数一致<br/> |
| appLink | string | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: x<br/>Vapor: iOS: 5.25; HarmonyOS: 5.25<br/>VDOM: iOS: 4.25; HarmonyOS: 4.81 | 本次启动时的appLink。返回值与App.onShow的回调参数一致<br/> |
| query | [UTSJSONObject](/uts/buildin-object-api/utsjsonobject.md) | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: Android: √; iOS: √; HarmonyOS: 4.81 | 启动时的 query 参数<br/> | 


- 如果应用通过scheme或applink（通用链接）启动或从后台激活到前台，可以通过本API获取相应参数。配置scheme或applink需在AndroidManifest.xml或info.plist中配置，打包后生效。如开发直达页面功能，一般在应用的onShow生命周期监听。[详见](../collocation/app.md#onshow)

### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/get-enter-options-sync/get-enter-options-sync.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/get-enter-options-sync/get-enter-options-sync.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/get-enter-options-sync/get-enter-options-sync

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/get-enter-options-sync/get-enter-options-sync

>示例
```vue
<template>
  <page-head title="getEnterOptionsSync"></page-head>
  <view class="uni-padding-wrap">
    <view class="uni-common-mt">
      <text>应用本次启动路径：</text>
      <text style="margin-top: 5px">{{ data.enterOptionsString }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { state } from '@/store/index.ts'

type DataType = {
  enterOptionsString: string,
  testResult: boolean,
}

// Data
const data = reactive({
  enterOptionsString: '',
  testResult: false,
} as DataType)

// Lifecycle
onReady(() => {
  const appShowOptions = state.globalData.showOptions
  const enterOptions = uni.getEnterOptionsSync()
  data.enterOptionsString = JSON.stringify(enterOptions, null, 2)
  data.testResult = (enterOptions.path == appShowOptions.path && enterOptions.appScheme == appShowOptions.appScheme && enterOptions.appLink == appShowOptions.appLink)
})

defineExpose({
  data
})
</script>

```

:::





## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

