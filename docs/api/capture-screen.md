::: sourceCode
## uni.onUserCaptureScreen(callback?) @onusercapturescreen

> issues: https://issues.dcloud.net.cn/?mid=api.device.captureScreen.onUserCaptureScreen


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-usercapturescreen

:::

开启截屏监听


> 本 API 是 [uni ext api](https://uniapp.dcloud.net.cn/api/extapi.html)，需下载插件：[uni-usercapturescreen](https://ext.dcloud.net.cn/plugin?name=uni-usercapturescreen)


### onUserCaptureScreen 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/doc/search?q=onUserCaptureScreen&amp;sector=miniprogram","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=onUserCaptureScreen&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.11","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","3.9.0","4.11","4.61"]],"rowMetadata":[{"group":0,"environment":"page"}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| callback | (res: [OnUserCaptureScreenCallbackResult](#onusercapturescreencallbackresult-values)) => void | 否 | Web: x; 支付宝小程序: x | uni.onUserCaptureScreen/uni.offUserCaptureScreen回调函数定义 | 

### OnUserCaptureScreenCallbackResult 的属性值 @onusercapturescreencallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| path | string | 否 | Web: x; 支付宝小程序: x | 截屏文件路径（仅Android返回） |







::: sourceCode
## uni.offUserCaptureScreen(callback?) @offusercapturescreen

> issues: https://issues.dcloud.net.cn/?mid=api.device.captureScreen.offUserCaptureScreen


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-usercapturescreen

:::

关闭截屏监听


> 本 API 是 [uni ext api](https://uniapp.dcloud.net.cn/api/extapi.html)，需下载插件：[uni-usercapturescreen](https://ext.dcloud.net.cn/plugin?name=uni-usercapturescreen)


### offUserCaptureScreen 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/doc/search?q=offUserCaptureScreen&amp;sector=miniprogram","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=offUserCaptureScreen&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.11","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","3.9.0","4.11","4.61"]],"rowMetadata":[{"group":0,"environment":"page"}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| callback | (res: [OnUserCaptureScreenCallbackResult](#onusercapturescreencallbackresult-values)) => void | 否 | Web: x; 支付宝小程序: x | uni.onUserCaptureScreen/uni.offUserCaptureScreen回调函数定义 | 

### OnUserCaptureScreenCallbackResult 的属性值 @onusercapturescreencallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| path | string | 否 | Web: x; 支付宝小程序: x | 截屏文件路径（仅Android返回） |







::: sourceCode
## uni.setUserCaptureScreen(options) @setusercapturescreen

> issues: https://issues.dcloud.net.cn/?mid=api.device.captureScreen.setUserCaptureScreen


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-usercapturescreen

:::

设置防截屏


> 本 API 是 [uni ext api](https://uniapp.dcloud.net.cn/api/extapi.html)，需下载插件：[uni-usercapturescreen](https://ext.dcloud.net.cn/plugin?name=uni-usercapturescreen)


### setUserCaptureScreen 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/doc/search?q=setUserCaptureScreen&amp;sector=miniprogram","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=setUserCaptureScreen&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.11","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","3.9.0","4.11","4.61"]],"rowMetadata":[{"group":0,"environment":"page"}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **SetUserCaptureScreenOptions** | 是 | Web: x; 支付宝小程序: x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| enable | boolean | 是 | Web: x; 支付宝小程序: x | true: 允许用户截屏 false: 不允许用户截屏，防止用户截屏到应用页面内容 |
| success | (res: SetUserCaptureScreenSuccess) => void | 否 | Web: x; 支付宝小程序: x | uni.setUserCaptureScreen成功回调函数定义 |
| fail | (res: [IUniError](#iunierror-values)) => void | 否 | Web: x; 支付宝小程序: x | uni.setUserCaptureScreen失败回调函数定义 |
| complete | (res: any) => void | 否 | Web: x; 支付宝小程序: x | uni.setUserCaptureScreen完成回调函数定义 | 

#### IUniError 的属性值 @iunierror-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: x; 支付宝小程序: x | 统一错误码 |
| errSubject | string | 是 | Web: x; 支付宝小程序: x | 统一错误主题（模块）名称 |
| data | any | 否 | Web: x; 支付宝小程序: x | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 | Web: x; 支付宝小程序: x |  |




<!-- UTSAPIJSON.setUserCaptureScreen.example -->



## 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/capture-screen/capture-screen.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/capture-screen/capture-screen.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/capture-screen/capture-screen
```uvue
<template>
  <view class="uni-container">
    <page-head :title="title"></page-head>
    <view class="uni-common-mt">
      <text class="uni-title">截屏状态：{{ captureStatus }}</text>
      <boolean-data :value="allowCapture" title="是否允许截屏"
        @change="toggleCaptureScreen"></boolean-data>

      <view class="uni-btn">
        <button @click="startCaptureListener" type="primary" class="uni-common-mt">开启截屏监听</button>
        <button @click="stopCaptureListener" class="uni-common-mt">关闭截屏监听</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { state, setAllowCapture } from '@/store/index.ts'
const title = '截屏监听'
const allowCapture = ref(state.allowCapture)
const captureStatus = ref('未监听')
let captureCallback: ((res: OnUserCaptureScreenCallbackResult) => void) | null = null;


const toggleCaptureScreen = (checked: boolean) => {
  uni.setUserCaptureScreen({
    enable: checked,
    success: (res: SetUserCaptureScreenSuccess) => {
      allowCapture.value = checked
      setAllowCapture(checked)
      console.log('设置截屏状态成功：', res)
    },
    fail: (err:IUniError) => {
      console.log('设置截屏状态失败：', err)
    }
  })
}

const startCaptureListener = () => {
  captureCallback = (res: OnUserCaptureScreenCallbackResult) => {
    captureStatus.value = '检测到截屏'
    console.log('检测到用户截屏',res)
  }
  uni.onUserCaptureScreen(captureCallback)
  captureStatus.value = '正在监听'
  console.log('开始监听截屏')
}

const stopCaptureListener = () => {
  if (captureCallback != null) {
    uni.offUserCaptureScreen(captureCallback)
    captureStatus.value = '未监听'
    console.log('停止监听截屏')
  }
}

// 页面卸载时清理监听
onUnmounted(() => {
  stopCaptureListener()
})
</script>


```
:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | 运行环境: Vapor; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |


## tips
- 本文的截屏指手机自带的截屏事件的监听和取消监听，由用户操作手机按键触发。App平台如需通过代码对view截屏，另见API [takeSnapshot](../dom/unielement.md#takesnapshot)
- iOS平台该API在iOS 13.0及以上系统支持,在iOS 13.0以下系统调用该API会返回12001:system not support的错误。
- 因iOS 15.1系统bug，在该系统上调用此API会返回12010:system internal error的错误。
- Android平台在某些页面暂不支持（如：图片选择等页面以及App原生插件内部原生页面）。
- `HarmonyOS` 平台使用时需要添加受限开放权限 [ohos.permission.PRIVACY_WINDOW](https://developer.huawei.com/consumer/cn/doc/harmonyos-guides-V5/restricted-permissions-V5#section498771912414?ha_source=Dcloud&ha_sourceId=89000448)
