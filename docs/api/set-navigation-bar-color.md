<!-- ## uni.setNavigationBarColor(options) @setnavigationbarcolor -->

## uni.setNavigationBarColor(options) @setnavigationbarcolor

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setNavigationBarColor>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-navigationBar>)


设置导航条、状态栏颜色


### setNavigationBarColor 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/navigation-bar/wx.setNavigationBarColor.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setNavigationBarColor&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | √ | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |


注意当pages.json中设置导航栏为custom时：
1. 状态栏的背景色将恒为透明。此时无法通过本API设置状态栏背景色。开发者可自行在状态栏区域放置view，设置背景色。
2. 本API设置前景色frontColor时，会修改状态栏的前景色。

### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **SetNavigationBarColorOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| frontColor | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: √; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 前景颜色值，包括按钮、标题、状态栏的颜色，仅支持 #ffffff 和 #000000 |
| backgroundColor | [string.ColorString](/uts/data-type.md#ide-string) | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: √; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 背景颜色值，有效值为十六进制颜色 |
| success | (result: [SetNavigationBarColorSuccess](#setnavigationbarcolorsuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: √; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (error: [SetNavigationBarColorFail](#setnavigationbarcolorfail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: √; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (res: [SetNavigationBarColorComplete](#setnavigationbarcolorcomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: √; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） |
| animation | **SetNavigationBarColorOptionsAnimation** | 否 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41 | 动画效果<br/> |

##### frontColor 的属性描述

| 合法值 |
| :- |
| "#ffffff" |
| "#000000" |

##### animation 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| duration | number | 否 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41 | 动画变化时间，单位 ms<br/> |
| timingFunc | string | 否 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41 | 动画变化方式<br/><br/>可选值：<br/>- 'linear': 动画从头到尾的速度是相同的;<br/>- 'easeIn': 动画以低速开始;<br/>- 'easeOut': 动画以低速结束;<br/>- 'easeInOut': 动画以低速开始和结束;<br/> |

###### timingFunc 的属性描述

| 合法值 |
| :- |
| "linear" |
| "easeIn" |
| "easeOut" |
| "easeInOut" | 

#### SetNavigationBarColorSuccess 的属性值 @setnavigationbarcolorsuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### SetNavigationBarColorFail 的属性值 @setnavigationbarcolorfail-values 

| 名称 | 类型 | 必备 | 描述 |
| :- | :- | :- | :- |
| errCode | number | 是 | 设置导航栏字体颜色错误码<br/>- 4: 框架内部异常 |
| errSubject | string | 是 | 统一错误主题（模块）名称 |
| data | any | 否 | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |  |

#### SetNavigationBarColorComplete 的属性值 @setnavigationbarcolorcomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**SetNavigationBarColorSuccess**> | 否 |

#### Promise\<SetNavigationBarColorSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 


### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/set-navigation-bar-color/set-navigation-bar-color.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/set-navigation-bar-color/set-navigation-bar-color.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/set-navigation-bar-color/set-navigation-bar-color

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/set-navigation-bar-color/set-navigation-bar-color

>示例
```vue
<template>
  <page-head title="setNavigationBarColor"></page-head>
  <view class="uni-padding-wrap uni-common-mt">
    <button @tap="setNavigationBarColor1" class="uni-btn">
      设置导航条背景绿色，标题白色
    </button>
    <button @tap="setNavigationBarColor2" class="uni-btn">
      设置导航条背景红色，标题黑色
    </button>
    <!-- #ifdef APP -->
    <button @tap="hideNavigationBar" class="uni-btn">
      隐藏导航栏
    </button>
    <button @tap="showNavigationBar" class="uni-btn">
      恢复导航栏
    </button>
    <!-- #endif -->
    <!-- #ifndef MP-ALIPAY -->
    <button @tap="goNavbarLite" class="uni-btn">
      跳转自定义导航栏页面
    </button>
    <!-- #endif -->
  </view>
</template>

<script setup lang="ts">
  import { state, setLifeCycleNum } from '@/store/index.ts'

  // 自动化测试
  const getLifeCycleNum = () : number => {
    return state.lifeCycleNum
  }

  // 自动化测试
  const setLifeCycleNumFunc = (num : number) => {
    setLifeCycleNum(num)
  }

  const setNavigationBarColor1 = () => {
    uni.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#00ff00',
      success: () => {
        console.log('setNavigationBarColor success')
        setLifeCycleNumFunc(state.lifeCycleNum + 1)
      },
      fail: () => {
        console.log('setNavigationBarColor fail')
        setLifeCycleNumFunc(state.lifeCycleNum - 1)
      },
      complete: () => {
        console.log('setNavigationBarColor complete')
        setLifeCycleNumFunc(state.lifeCycleNum + 1)
      }
    })
  }

  const setNavigationBarColor2 = () => {
    uni.setNavigationBarColor({
      frontColor: '#000000',
      backgroundColor: '#ff0000',
      success: () => {
        console.log('setNavigationBarColor success')
        setLifeCycleNumFunc(state.lifeCycleNum + 1)
      },
      fail: () => {
        console.log('setNavigationBarColor fail')
        setLifeCycleNumFunc(state.lifeCycleNum - 1)
      },
      complete: () => {
        console.log('setNavigationBarColor complete')
        setLifeCycleNumFunc(state.lifeCycleNum + 1)
      }
    })
  }

  // #ifdef APP
  const setNavigationStyle = (navigationStyle : string) => {
    const pages = getCurrentPages()
    pages[pages.length - 1].setPageStyle({ navigationStyle })
  }

  const getNavigationStyle = () : string => {
    const pages = getCurrentPages()
    return pages[pages.length - 1].getPageStyle()['navigationStyle'] as string
  }

  const hideNavigationBar = () => {
    setNavigationStyle('custom')
  }

  const showNavigationBar = () => {
    setNavigationStyle('default')
  }
  // #endif

  // #ifndef MP-ALIPAY
  const goNavbarLite = () => {
    uni.navigateTo({
      url: '/pages/template/keyboard-adjust/keyboard-adjust'
    })
  }
  // #endif

  defineExpose({
    getLifeCycleNum,
    setLifeCycleNum: setLifeCycleNumFunc,
    setNavigationBarColor1,
    setNavigationBarColor2,
    // #ifdef APP
    hideNavigationBar,
    showNavigationBar,
    getNavigationStyle
    // #endif
  })
</script>

```

:::



## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |


## Bug & Tips @tips
- app-android平台，受系统限制，通过frontColor修改状态栏前景色仅在Android6.0及以上版本生效。
- 本API默认处理栈顶页面，而不是代码所在页面。[详见](./README.md#toppage)