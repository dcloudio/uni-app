<!-- ## uni.makePhoneCall(options) @makephonecall -->

## uni.makePhoneCall(options) @makephonecall

[issues](<https://issues.dcloud.net.cn/?mid=api.device.makePhoneCall>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-makePhoneCall>)


拨打电话


### makePhoneCall 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/device/phone/wx.makePhoneCall.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=makePhoneCall&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 4.63 | 4.63 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |
| VDOM UTS 插件 |  |  |  |  |  |  |


::: warning 注意

- `HarmonyOS` 平台使用时需要添加受限开放权限 [ohos.permission.WRITE_CONTACTS](https://developer.huawei.com/consumer/cn/doc/harmonyos-guides-V5/restricted-permissions-V5#section31629267196?ha_source=Dcloud&ha_sourceId=89000448)

:::

### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **MakePhoneCallOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| phoneNumber | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.63; iOS: 4.63<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.63; HarmonyOS: 4.61 | 需要拨打的电话号码 |
| success | (result: MakePhoneCallSuccess) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.63; iOS: 4.63<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.63; HarmonyOS: 4.61 | 成功返回的回调函数 |
| fail | (result: [MakePhoneCallFail](#makephonecallfail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.63; iOS: 4.63<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.63; HarmonyOS: 4.61 | 失败的回调函数 |
| complete | (result: any) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.63; iOS: 4.63<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.63; HarmonyOS: 4.61 | 结束的回调函数（调用成功、失败都会执行） | 

#### MakePhoneCallFail 的属性值 @makephonecallfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.63; iOS: 4.63<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.63; HarmonyOS: 4.61 |  |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 1500601 | 当前设备不支持此功能 |
| 1500602 | 无效号码 |
| 1500603 | 内部错误 |






### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/make-phone-call/make-phone-call.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/make-phone-call/make-phone-call.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/make-phone-call/make-phone-call

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/make-phone-call/make-phone-call

>示例
```vue
<template>
  <view>
    <page-head :title="title"></page-head>
    <view class="uni-padding-wrap uni-common-mt">
      <view class="uni-hello-text uni-center">请在下方输入电话号码</view>
      <input class="input uni-common-mt" type="number" name="input" @input="bindInput" />
      <view class="uni-btn-v uni-common-mt">
        <button @tap="makePhoneCall" type="primary" :disabled="data.disabled">拨打</button>
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
  type DataType = {
    disabled: boolean;
    inputValue: string;
  }

  const title = ref('makePhoneCall')
  const data = reactive({
    disabled: true,
    inputValue: ''
  } as DataType)

  const bindInput = (e : UniInputEvent) => {
    data.inputValue = e.detail.value
    if (data.inputValue.length > 0) {
      data.disabled = false
    } else {
      data.disabled = true
    }
  }

  const makePhoneCall = () => {
    uni.makePhoneCall({
      phoneNumber: data.inputValue,
      success: () => {
        console.log("成功拨打电话")
      },
      fail: (err) => {
        console.log(err.errCode)
        uni.showToast({
          title: '错误码：' + err.errCode.toString(),
          icon: "error"
        })
      }
    })
  }

</script>

<style>
  .input {
    height: 60px;
    line-height: 60px;
    font-size: 39px;
    border-bottom: 1px solid #E2E2E2;
    text-align: center;
  }
</style>

```

:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

