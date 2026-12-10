<!-- ## uni.rpx2px(number) @rpx2px -->

## uni.rpx2px(number) @rpx2px

[issues](<https://issues.dcloud.net.cn/?mid=api.ui.rpx2px>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-rpx2px>)


将rpx单位值转换成px

### rpx2px 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=rpx2px&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=rpx2px&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.02 | 4.41 | 5.31 | 4.02 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| number | number | 是 | 


### 返回值 

| 类型 |
| :- |
| number |
 


### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/rpx2px/rpx2px.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/rpx2px/rpx2px.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/rpx2px/rpx2px

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/rpx2px/rpx2px

>示例
```vue
<template>
  <view class="page">
    <page-head :title="data.title"></page-head>
    <view>
      <view class="item">
        <text class="item-k">输入:</text>
        <text class="item-v">{{data.rpxValue}}rpx</text>
      </view>
      <view class="item">
        <text class="item-k">返回:</text>
        <text class="item-v">{{data.pxValue}}px</text>
      </view>
    </view>
    <view>
      <button id="convert" @click="rpx2px">转换</button>
    </view>
  </view>
</template>
<script setup lang="ts">
  type DataType = {
    title: string;
    rpxValue: number;
    pxValue: number;
    result: boolean;
  }

  const data = reactive({
    title: 'rpx2px',
    rpxValue: 750,
    pxValue: 0,
    result: false
  } as DataType)

  const rpx2px = () => {
    data.pxValue = uni.rpx2px(data.rpxValue);

    // 仅限自动化测试
    const windowInfo = uni.getWindowInfo();
    if (windowInfo.windowWidth == data.pxValue) {
      data.result = true
    }
  }

  defineExpose({
    data
  })
</script>

<style>
  .page {
    padding: 15px;
  }

  .item {
    flex-direction: row;
  }

  .item-k {
    width: 72px;
    line-height: 2;
  }

  .item-v {
    font-weight: bold;
    line-height: 2;
  }
</style>

```

:::



## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

