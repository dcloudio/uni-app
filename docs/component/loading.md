## loading

[issues](<https://issues.dcloud.net.cn/?mid=component.basic-content.loading>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-loading/components/loading>)


加载组件。利用系统GPU进行加速渲染，不受主线程繁忙影响。


### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=loading&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=loading&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.0 | 5.0 | 5.31 | 5.0 | 5.11 | 5.0 |
| VDOM |  |  |  |  | 5.0 | 5.0 |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| paused | boolean | false | Web: 5.0; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=loading&sector=miniprogram>): 5.0; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=loading&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 5.0<br/>Vapor: iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: iOS: 5.0; HarmonyOS: 5.0 | 是否暂停动画 |
| bold | boolean | false | Web: 5.0; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=loading&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=loading&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: 5.0<br/>Vapor: iOS: 5.11; HarmonyOS: 5.0<br/>VDOM: iOS: 5.0; HarmonyOS: 5.0 | 是否加粗线条 |
| ios-spinner | boolean | false | Web: x; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=loading&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=loading&pageIndex=1&pageSize=10&source=doc_top&type=all>): x; Android: x; HarmonyOS: x<br/>Vapor: iOS: 5.11<br/>VDOM: iOS: 5.0 | iOS是否采用系统雪花状样式 |







## 注意事项：
1. iOS、Android 利用渲染线程加速，完全不受主线程繁忙影响；鸿蒙因OS渲染线程开放能力不足，受主线程轻微影响，但仍可以做到一个界面放置100个loading同时转圈而不卡顿，[详见](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/pages/template/loading-100/loading-100.uvue)。
2. 仅支持以下css style，支持静态和动态设置：
	* width：组件的宽度，默认值为 16px
	* height：组件的高度，默认值为 16px
	* border-color：加载框线条的颜色，默认值为 #000000
	* color: 仅 ios-spinner = true 时，color的优先级大于border-color； ios-spinner = false 时， color无效；
3. loading组件默认是旋转的，不使用时应v-if删除或设置paused。请注意勿在隐藏或被遮挡的区域让loading持续旋转。
4. 当 ios-spinner = true 时，由于iOS系统雪花非矢量概念，该组件随着 CSS width、height 动态调整大小时会模糊，建议 CSS width、height 不超过 37px；
5. [uni.showLoading API](https://doc.dcloud.net.cn/uni-app-x/api/loading.html#showloading) 从HBuilderX 5.0+ ，在非小程序上通过本内置loading组件实现,
6. 不支持以下css 变量：
	* border-color：加载框线条的颜色，默认值为 #000000；
    * color：仅 ios-spinner = true 时，color的优先级大于border-color； ios-spinner = false 时， color无效；
### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/loading/loading.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/loading/loading.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/loading/loading

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/loading/loading

>示例
```vue
<template>
  <scroll-view class="container">
   <page-head title="loading组件"></page-head>
   <view class="section">
      <view class="row">
        <view class="item">
          <text class="label">默认样式</text>
          <loading/>
        </view>
        <view class="item">
          <text class="label">paused为true</text>
          <loading paused/>
        </view>
        <view class="item">
          <text class="label">bold为true</text>
          <loading bold/>
        </view>
        <view class="item">
          <text class="label">背景圈黑色，前景白色</text>
          <!-- #ifndef APP-HARMONY -->
          <view class="loading-background" style="width: 17px;height: 17px;border-radius: 8.5px;border-width: 2px;border-style: solid;align-items: center;justify-content: center;overflow: visible;">
            <loading class="loading-inner" bold />
          </view>
          <!-- #endif -->
          <!-- #ifdef APP-HARMONY -->
          <!-- 鸿蒙上父 border 会覆盖在子上 -->
          <view class="loading-background" style="width: 17px;height: 17px;border-radius:50%;align-items: center;justify-content: center;overflow: visible;position: relative;">
            <view class="loading-foreground" style="width: 13px;height: 13px;border-radius:50%;position: absolute;"></view>
            <loading class="loading-inner" bold />
          </view>
          <!-- #endif -->
        </view>
      </view>
    </view>

    <!-- 动态 style 控制 -->
    <view class="section">
      <text class="section-title">动态 style</text>
      <view class="controls">
        <button size="mini" @click="decreaseSize">-10px</button>
        <button size="mini" @click="increaseSize">+10px</button>
        <button size="mini" @click="toggleBold">bold 属性: {{ isBold }}</button>
        <button size="mini" @click="nextColor">color style: {{ borderColor }}</button>
        <button size="mini" @click="setPaused">paused 属性：{{ paused }}</button>
        <!-- #ifdef APP-IOS -->
        <button size="mini" @click="setIOSSpinner">ios-spinner 属性：{{ iosSpinner }}</button>
        <!-- #endif -->
        <button size="mini" @click="reset">reset</button>
      </view>

      <view class="row">
        <view class="item">
          <text class="label">{{ widthPx }}×{{ heightPx }} / {{ borderColor }} / bold: {{ isBold }} / paused: {{ paused }} / ios-spinner: {{ iosSpinner }}</text>
          <view class="box">
            <loading :bold=isBold :paused="paused" :ios-spinner="iosSpinner" :style="dynamicStyle" />
          </view>
        </view>
      </view>
    </view>

    <!-- 一、Class 实现 -->
   <view class="section">
      <text class="section-title">Class 自定义样式</text>
      <view class="row">
        <view class="item">
          <text class="label">100×100 / blue / bold=false</text>
          <view class="box">
            <loading :bold=false class="size-100 bc-blue" />
          </view>
        </view>
        <view class="item">
          <text class="label">100×100 / red / bold=true</text>
          <view class="box">
            <loading :bold=true class="size-100 bc-red" />
          </view>
        </view>
        <view class="item">
          <text class="label">80×80 / green / bold=false</text>
          <view class="box">
            <loading :bold=false class="size-80 bc-green" />
          </view>
        </view>
        <view class="item">
          <text class="label">140×140 / yellow / bold=true</text>
          <view class="box">
            <loading :bold=true class="size-140 bc-yellow" />
          </view>
        </view>
        <view class="item">
          <text class="label">140×140 / yellow / bold=true, 默认paused属性=true</text>
          <view class="box">
            <loading :bold=true :paused="true" class="size-140 bc-yellow" />
          </view>
        </view>
      </view>
    </view>

    <!-- 二、Style 实现 -->
   <view class="section">
      <text class="section-title">Style 自定义样式</text>
      <view class="row">
        <view class="item">
          <text class="label">80×80 / red / bold=true</text>
          <view class="box">
            <loading :bold=true :style="{ width:'80px', height:'80px', borderColor:'red'}" />
          </view>
        </view>

        <view class="item">
          <text class="label">120×120 / green / bold=false</text>
          <view class="box">
            <loading :bold=false :style="{ width:'120px', height:'120px', borderColor:'green'}" />
          </view>
        </view>
      </view>
    </view>

    <!-- #ifdef APP && VUE3-VAPOR -->
    <button class="uni-common-mb" @click="navigateTo('/pages/template/loading-100/loading-100')">组件性能测试</button>
    <!-- #endif -->
  </scroll-view>
</template>

<script setup lang="ts">
const widthPx = ref(100)
const heightPx = ref(100)
const borderColor = ref('blue')
const isBold = ref(false)
const colors = ['blue', 'red', 'green', 'yellow']
const colorIndex = ref(0)
const paused = ref(false)
const iosSpinner = ref(false)

const dynamicStyle = computed(() => {
  return {
    width: widthPx.value + 'px',
    height: heightPx.value + 'px',
    borderColor: borderColor.value,
    borderWidth: isBold.value ? 'thick' : 'medium'
  }
})

const increaseSize = () => {
  widthPx.value += 10
  heightPx.value += 10
}

const decreaseSize = () => {
  widthPx.value = Math.max(20, widthPx.value - 10)
  heightPx.value = Math.max(20, heightPx.value - 10)
}

const toggleBold = () => {
  isBold.value = !isBold.value
}

const nextColor = () => {
  colorIndex.value = (colorIndex.value + 1) % colors.length
  borderColor.value = colors[colorIndex.value]
}

const reset = () => {
  widthPx.value = 100
  heightPx.value = 100
  borderColor.value = 'blue'
  isBold.value = false
  iosSpinner.value = false
  colorIndex.value = 0
  paused.value = false
}

const setPaused = () => {
  paused.value = !paused.value
}

const setIOSSpinner = () => {
  iosSpinner.value = !iosSpinner.value
}

const navigateTo = (url: string) => {
  uni.navigateTo({
    url
  })
}
</script>

<style>
.container {
  flex: 1;
  padding: 8px;
}

.header {
  margin-bottom: 16px;
  align-items: center;
}

.title {
  font-size: 22px;
  font-weight: bold;
  color: var(--text-color, #333333);
  text-align: center;
}

.subtitle {
  font-size: 14px;
  color: var(--active-color, #666666);
  margin-top: 6px;
  text-align: center;
}

.section {
  margin-bottom: 18px;
  background-color: var(--list-background-color, #ffffff);
  border-radius: 10px;
  padding: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-color, #444444);
  margin-bottom: 10px;
  text-align: center;
  background-color: var(--active-background-color, #f0f0f0);
  padding: 6px;
  border-radius: 6px;
}

.row {
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-around;
}

.item {
  align-items: center;
  margin: 8px 4px;
}

.label {
  font-size: 12px;
  color: var(--text-color, #666666);
  margin-bottom: 8px;
  text-align: center;
}

.box {
 border-style: none;
}

/* NOTE mp-weixin 类名需要加上父级以提高优先级，否则 class 样式无法生效 */

/* #ifdef MP */
.item .size-80 { width: 80px; height: 80px; }
.item .size-100 { width: 100px; height: 100px; }
.item .size-140 { width: 140px; height: 140px; }

.item .bc-blue { border-color: blue; }
.item .bc-red { border-color: red; }
.item .bc-green { border-color: green; }
.item .bc-yellow { border-color: yellow; }
.loading-inner .__uni-loading__ {
  border-width: 3px;
}
/* #endif */

/* #ifndef MP */
.size-80 { width: 80px; height: 80px; }
.size-100 { width: 100px; height: 100px; }
.size-140 { width: 140px; height: 140px; }

.bc-blue { border-color: blue; }
.bc-red { border-color: red; }
.bc-green { border-color: green; }
.bc-yellow { border-color: yellow; }
/* #endif */

/* #ifdef APP-HARMONY */
.loading-foreground {
  background-color: var(--list-background-color);
}
.loading-background {
  background-color: black;
}
/* #endif */
/* #ifndef APP-HARMONY */
.loading-background {
  border-color: black;
}
/* #endif */
.loading-inner {
  border-color: white;
}

@media (prefers-color-scheme: dark) {
  /* #ifdef APP-HARMONY */
  .loading-background {
    background-color: white;
  }
  /* #endif */
  /* #ifndef APP-HARMONY */
  .loading-background {
    border-color: white;
  }
  /* #endif */
  .loading-inner {
    border-color: var(--list-background-color);
  }
}
</style>

```

:::



