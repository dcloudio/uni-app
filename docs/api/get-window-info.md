<!-- ## uni.getWindowInfo() @getwindowinfo -->

## uni.getWindowInfo() @getwindowinfo

[issues](<https://issues.dcloud.net.cn/?mid=api.device.getWindowInfo>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-getSystemInfo>)


同步获取窗口信息

### getWindowInfo 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/base/system/wx.getWindowInfo.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getWindowInfo&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |




### 返回值 

| 类型 | 描述 |
| :- | :- |
| **GetWindowInfoResult** | result |

#### GetWindowInfoResult 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| pixelRatio | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 设备像素比<br/> |
| screenWidth | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 屏幕宽度，单位为px<br/> |
| screenHeight | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 屏幕高度，单位为px<br/> |
| windowWidth | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 可使用窗口宽度，单位为px<br/> |
| windowHeight | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 可使用窗口高度，单位为px<br/> |
| statusBarHeight | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 状态栏的高度，单位为px<br/> |
| windowTop | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 内容区域距离顶部的距离（同CSS变量 `--window-top`），单位为px<br/> |
| windowBottom | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 内容区域距离底部的距离（同CSS变量 `--window-bottom`），单位为px<br/> |
| safeArea | **SafeArea** | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域在屏幕中的位置信息<br/> |
| safeAreaInsets | **SafeAreaInsets** | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域插入位置（与屏幕边界的距离）信息<br/> |
| screenTop | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 窗口上边缘的 y 值，单位为px<br/> |
| cutoutArea | Array&lt;**CutoutRect**&gt; | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.31; HarmonyOS: x<br/>Vapor: iOS: 5.41<br/>VDOM: iOS: x<br/>系统版本: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: 9.0; iOS: 27.1; HarmonyOS:  | 屏幕挖孔区域列表。Android 返回屏幕挖孔和刘海的位置。iOS 蒸汽模式从 iOS 27.1 起返回系统单独提供的摄像头挖孔矩形，坐标相对窗口左上角，单位为逻辑 px。没有可识别的摄像头挖孔矩形时返回空数组。<br/> |
| iosOcclusion | **IOSOcclusion** | 否 | Vapor: iOS: 5.41<br/>VDOM: iOS: x<br/>系统版本: iOS: 27.1 | iOS 系统保留区，坐标相对窗口左上角，单位为逻辑 px。 |
| division | Array&lt;**UniRect**&gt; | 是 | Android: x; HarmonyOS: x<br/>Vapor: iOS: 5.41<br/>VDOM: iOS: x<br/>系统版本: Android: ; iOS: 27.1; HarmonyOS:  | 当前窗口内生效的分隔区域，例如折痕或铰链。坐标相对窗口左上角，单位为逻辑 px，范围包含系统要求的交互避让边距。没有有效分隔区域或平台不支持时返回空数组。<br/> |
| screenCornerMetrics | [UTSJSONObject](/uts/buildin-object-api/utsjsonobject.md) | 否 | Vapor: iOS: 5.41<br/>VDOM: iOS: x | iOS 当前屏幕四个圆角的几何信息，系统无法提供时为 null。Android 和 HarmonyOS 不返回此属性。<br/> |
| foldState | string | 是 | Android: x; HarmonyOS: x<br/>Vapor: iOS: 5.41<br/>VDOM: iOS: x | 当前设备的折叠状态。folded 为折叠，unfolded 为展开，partiallyFolded 为半折叠。<br/>在 iOS 上，仅运行 iOS 27.1 及以上版本的折叠设备可提供实际折叠状态。<br/>普通 iPhone、较低版本的 iOS 或其他无法获取状态的情况均返回 unknown。<br/> |
| navigationBarHeight | number | 是 | Android: 5.41; HarmonyOS: 5.41<br/>Vapor: iOS: 5.41<br/>VDOM: iOS: x | 默认导航栏在顶部安全区之外增加的高度，单位为逻辑 px。<br/>默认导航栏总高度为 safeAreaInsets.top + navigationBarHeight。<br/>iPhone Duo 的系统栏移到侧边时，按 Duo 自适应顶部占位计算。<br/> | 

##### safeArea 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| left | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域左上角横坐标，单位为px<br/> |
| right | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域右下角横坐标，单位为px<br/> |
| top | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域左上角纵坐标，单位为px<br/> |
| bottom | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域右下角纵坐标，单位为px<br/> |
| width | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域的宽度，单位为px<br/> |
| height | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域的高度，单位为px<br/> |

##### safeAreaInsets 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| left | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域左侧插入位置（距离左边边界距离），单位为px<br/> |
| right | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域右侧插入位置（距离右边边界距离），单位为px<br/> |
| top | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区顶部插入位置（距离顶部边界距离），单位为px<br/> |
| bottom | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 安全区域底部插入位置（距离底部边界距离），单位为px<br/> |

##### cutoutArea 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| left | number | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.31; HarmonyOS: x<br/>Vapor: iOS: 5.41<br/>VDOM: iOS: x<br/>系统版本: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: 9.0; iOS: 27.1; HarmonyOS:  | 遮挡区域左上角横坐标，单位为px<br/> |
| right | number | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.31; HarmonyOS: x<br/>Vapor: iOS: 5.41<br/>VDOM: iOS: x<br/>系统版本: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: 9.0; iOS: 27.1; HarmonyOS:  | 遮挡区域右下角横坐标，单位为px<br/> |
| top | number | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.31; HarmonyOS: x<br/>Vapor: iOS: 5.41<br/>VDOM: iOS: x<br/>系统版本: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: 9.0; iOS: 27.1; HarmonyOS:  | 遮挡区域左上角纵坐标，单位为px<br/> |
| bottom | number | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.31; HarmonyOS: x<br/>Vapor: iOS: 5.41<br/>VDOM: iOS: x<br/>系统版本: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: 9.0; iOS: 27.1; HarmonyOS:  | 遮挡区域右下角纵坐标，单位为px<br/> |

##### iosOcclusion 的属性描述

| 名称 | 类型 | 必备 | 描述 |
| :- | :- | :- | :- |
| left | number | 是 |  |
| top | number | 是 |  |
| right | number | 是 |  |
| bottom | number | 是 |  |
| alignedWidth | number | 否 | 供侧栏按钮居中的容器宽度，单位为逻辑 px。容器贴齐保留区靠正文的一边。系统栏横排或无可用对齐宽度时为 null。 |
| alignedHeight | number | 否 | 供导航栏标题垂直居中的容器高度，单位为逻辑 px。容器贴齐导航栏下沿。没有可用对齐高度时为 null。 |

##### division 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| left | number | 是 |
| top | number | 是 |
| width | number | 是 |
| height | number | 是 |


`uni.getWindowInfo`是全局API，沿袭自小程序。但小程序并未考虑丰富的场景，其实手机屏幕尺寸、应用所占区域尺寸、页面所占区域尺寸是3个概念。

在小屏模式、分屏模式、特殊页面（tabbar和dialogPage）等特殊场景下，这3个概念的数值不相同。但uni的全局API无法表达差异，需要在页面对象上补充区域尺寸信息。

其实大多数情况下开发者需要获取的是当前页面的尺寸，此时在UniPage对象上获取高宽、四边位置更精准。[详见](./unipage.md)

下图标注了各区域信息

![](https://web-ext-storage.dcloud.net.cn/uni-app-x/API/getWindowInfo/size.png)

### 安全区域说明 @safearea

由于全面屏手机屏幕有顶部的摄像头挖空区和底部导航的存在，为了确保内容区域不被遮挡，提出了安全区域概念，以便于在安全区域内布局。

app-android平台全屏模式下分安全区域字段说明：
- safeArea.top : statusBarHeight
- safeArea.bottom: statusBarHeight + 应用导航栏高度 + windowHeight + tabbar高度
- safeArea.height: safeArea.bottom - safeArea.top
- safeAreaInsets: 安全区域与可渲染内容区域边界的距离

HBuilderX4.31版本页面内容可渲染区域在设备系统导航栏设置为`全面屏手势`时，调整为可渲染到手势指示条区域，如不想将页面内容渲染到此区域，可在页面底部设置占位view，其高度为safeAreaInsets.bottom值。

app-ios平台safeArea与iOS原生的安全区域概念相同，top与bottom分别对应`window.safeAreaInsets.top` `window.safeAreaInsets.bottom`，具体请参照[Apple文档](https://developer.apple.com/documentation/uikit/uiview/positioning_content_relative_to_the_safe_area)

::: warning 注意事项
- `screenWidth`/`screenHeight`获取的是设备屏幕宽高信息
    + app平台应用在非全屏模式（如“浮窗”或“分屏”）时，仍然返回的设备屏幕的宽高
- `windowWidth`/`windowHeight`获取的是当前栈顶页面的可使用窗口宽高信息，调用此API前如果打开了新页面，可能获取到的是新开页面的信息
    + app平台需要在页面渲染后才能获取到准确信息，稳妥起见，建议在页面生命周期`onReady`后获取
- `statusBarHeight`获取的是系统状态栏高度
    + app-Android平台横屏时获取的状态栏高度与竖屏一致
    + app-iOS平台横屏时获取的状态栏高度为0，与竖屏时获取的高度不一致
- `windowTop`/`windowBottom` 在app平台页面内容无法渲染顶部默认导航栏或底部tabBar区域，返回的值一定为0
- HBuilderX4.25版本开始，app-android平台返回的安全区域的 top 属性值调整为手机状态栏高度
:::

### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/get-window-info/get-window-info.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/get-window-info/get-window-info.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/get-window-info/get-window-info

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/get-window-info/get-window-info

>示例
```vue
<template>
  <view>
    <page-head :title="title"></page-head>
    <view class="uni-common-mt">
      <view class="uni-list">
        <view class="uni-list-cell" v-for="(item, _) in data.items" style="align-items: center">
          <view class="uni-pd">
            <view class="uni-label" style="width: 180px">
              <text class="system-info-text">{{ item.label }}</text>
            </view>
          </view>
          <view class="uni-list-cell-db">
            <text class="uni-list-cell-db-text system-info-text">{{ item.value == '' ? '未获取' : item.value }}</text>
          </view>
        </view>
      </view>
      <view class="uni-padding-wrap">
        <view class="uni-btn-v">
          <button type="primary" @tap="getWindowInfo">获取窗口信息</button>
        </view>
        <view class="uni-btn-v">
          <navigator url="/pages/API/get-window-info/window-area">
            <button type="primary">窗口各区域示例</button>
          </navigator>
        </view>
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
  import { setStatusBarHeight, setSafeArea } from '@/store/index.ts'
  // #ifdef APP-ANDROID
  import type { SafeArea } from '@/store/index.ts'
  // #endif

  type Item = {
    label : string,
    value : string,
  }

  type DataType = {
    items: Item[];
  }

  const title = ref('getWindowInfo')
  const data = reactive({
    items: [] as Item[],
  } as DataType)

  const getWindowInfo = () => {
    const res = uni.getWindowInfo();
    // 获取状态栏高度, 供截图对比使用
    setStatusBarHeight(res.statusBarHeight);
    // 获取安全区信息,供截图使用
    // #ifdef APP-ANDROID
    setSafeArea({
      top: res.safeArea.top,
      left: res.safeArea.left,
      right: res.safeArea.right,
      bottom: res.safeArea.bottom,
      width: res.safeArea.width,
      height: res.safeArea.height,
    } as SafeArea);
    // #endif
    // #ifdef APP-IOS
    setSafeArea({
      top: res.safeArea.top,
      left: res.safeArea.left,
      right: res.safeArea.right,
      bottom: res.safeArea.bottom,
      width: res.safeArea.width,
      height: res.safeArea.height,
    });
    // #endif
    data.items = [] as Item[];

    const res_obj = JSON.parse(JSON.stringify(res));
    const keys = Object.keys(res_obj);
    keys.sort().forEach(key => {
      const value = res_obj[key];
      if (value != null) {
        const item = {
          label: key,
          value: "" + ((typeof value == "object") ? JSON.stringify(value) : value)
        } as Item;
        data.items.push(item);
      }
    });
  }

  onReady(() => {
    getWindowInfo()
  })

</script>

<style>
  .uni-pd {
    padding-left: 15px;
  }

  .system-info-text {
    color: var(--text-color, #333333);
  }
</style>

```

:::



## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

