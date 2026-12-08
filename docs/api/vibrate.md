::: sourceCode
## uni.vibrateShort(options) @vibrateshort

> issues: https://issues.dcloud.net.cn/?mid=api.device.vibrate.vibrateShort


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-vibrate

:::

使设备发生短时间的振动。


### vibrateShort 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/miniprogram/dev/api/device/vibrate/wx.vibrateShort.html","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=vibrateShort&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","5.08","5.08","5.08"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","5.08","5.08","5.08"]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3,4,5]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3,4,5]}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **VibrateShortOptions** | 是 | Web: x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| type | string | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 震动强度类型，有效值为：heavy、medium、light |
| success | (result: [VibrateShortSuccess](#vibrateshortsuccess-values)) => void | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 接口调用成功的回调函数 |
| fail | (result: [VibrateShortFail](#vibrateshortfail-values)) => void | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 接口调用失败的回调函数 |
| complete | (result: [VibrateShortSuccess](#vibrateshortsuccess-values) \| [VibrateShortFail](#vibrateshortfail-values)) => void | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

##### type 的属性描述

| 合法值 | 兼容性 |
| :- |  :-: |
| "heavy" | Web: x |
| "medium" | Web: x |
| "light" | Web: x |

#### VibrateShortSuccess 的属性值 @vibrateshortsuccess-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

#### VibrateShortFail 的属性值 @vibrateshortfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |  |
| errSubject | string | 是 | Web: x | 统一错误主题（模块）名称 |
| data | any | 否 | Web: x | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 | Web: x |  |

#### errCode 的属性描述

| 合法值 | 兼容性 |
| :- |  :-: |
| 9001001 | Web: x |
| 9001002 | Web: x |
| 9001003 | Web: x |






<!-- UTSAPIJSON.vibrateShort.example -->



::: sourceCode
## uni.vibrateLong(options) @vibratelong

> issues: https://issues.dcloud.net.cn/?mid=api.device.vibrate.vibrateLong


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-vibrate

:::

使设备发生长时间的振动。


### vibrateLong 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/miniprogram/dev/api/device/vibrate/wx.vibrateLong.html","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=vibrateLong&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","5.08","5.08","5.08"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","5.08","5.08","5.08"]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3,4,5]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3,4,5]}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **VibrateLongOptions** | 是 | Web: x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| success | (result: [VibrateLongSuccess](#vibratelongsuccess-values)) => void | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 接口调用成功的回调函数 |
| fail | (result: [VibrateLongFail](#vibratelongfail-values)) => void | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 接口调用失败的回调函数 |
| complete | (result: [VibrateLongSuccess](#vibratelongsuccess-values) \| [VibrateLongFail](#vibratelongfail-values)) => void | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### VibrateLongSuccess 的属性值 @vibratelongsuccess-values 

| 名称 | 类型 | 必备 | 兼容性 |
| :- | :- | :- |  :-: |
| errMsg | string | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |

#### VibrateLongFail 的属性值 @vibratelongfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 5.08; iOS: 5.08; HarmonyOS: 5.08 |  |
| errSubject | string | 是 | Web: x | 统一错误主题（模块）名称 |
| data | any | 否 | Web: x | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 | Web: x |  |

#### errCode 的属性描述

| 合法值 | 兼容性 |
| :- |  :-: |
| 9001001 | Web: x |
| 9001002 | Web: x |
| 9001003 | Web: x |






<!-- UTSAPIJSON.vibrateLong.example -->



## 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/vibrate/vibrate.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/vibrate/vibrate.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/vibrate/vibrate
```uvue
<template>
	<!-- #ifdef APP -->
	<scroll-view style="flex: 1;padding: 6px;">
	<!-- #endif -->
		<text class="uni-h2">振动</text>
		<text class="notice">如下情况会导致无法振动：设备电量不足、静音模式、关闭了系统触感</text>
		<text class="uni-h3">短振动 uni.vibrateShort</text>
		<text class="margin-v">短振动支持 `light`、`medium`、`heavy` 三种力度类型。</text>
		<button class="margin-v" @tap="callShort('light')">轻振动</button>
		<button class="margin-v" @tap="callShort('medium')">中振动</button>
		<button class="margin-v" @tap="callShort('heavy')">强振动</button>
		
		<text class="uni-h3">长振动 uni.vibrateLong</text>
		<button @tap="callLong">触发长振动</button>
		
    <text class="uni-h4">最近日志：</text>
    <text class="log-text">{{ statusText }}</text>
	<!-- #ifdef APP -->
	</scroll-view>
	<!-- #endif -->
</template>

<script setup lang="ts">

  type ShortType = 'heavy' | 'medium' | 'light'

  const statusText = ref('等待触发振动')

  function updateStatus(message : string) : void {
    statusText.value = message
  }

  function getShortTypeLabel(type : ShortType) : string {
    switch (type) {
      case 'light':
        return '轻振动'
      case 'medium':
        return '中振动'
      default:
        return '强振动'
    }
  }

  function callShort(type : ShortType) : void {
    uni.vibrateShort({
      type,
      success: () => {
        updateStatus(`${getShortTypeLabel(type)}调用成功`)
      },
      fail: (err) => {
        updateStatus(`短振动调用失败：${err.errMsg}`)
      }
    })
  }

  function callLong() : void {
    uni.vibrateLong({
      success: () => {
        updateStatus('长振动调用成功')
      },
      fail: (err) => {
        updateStatus(`长振动调用失败：${err.errMsg}`)
      }
    })
  }
</script>

<style>
  .margin-v {
    margin: 5px 0;
  }
	.log-text {
    padding: 10px;
		font-size: 14px;
    border: 1px solid #ccc;
  }
	.notice {
	  color: #550000;
		font-size: 14px;
		font-style: italic;
	}
	
</style>

```
:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | 运行环境: Vapor; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |
