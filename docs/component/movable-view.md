<!-- ## movable-view -->

## movable-view

[issues](<https://issues.dcloud.net.cn/?mid=component.view-container.movable.movable-view>)


可移动的视图容器，在页面中可以拖拽滑动


### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.41 | 5.41 | 5.41 |
| VDOM |  |  |  | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |


之所以有movable-area和movable-view，是因为逻辑层和视图层分离，从视图层发送数据给逻辑层，处理后再传回视图层会产生损耗，导致拖动卡顿。\
于是通过一个框架实现好的组件，在视图层内部处理拖动，避免来回通信。

但在uni-app x上，web和app上不存在通信损耗。小程序上，通过UniElement操作style并编译成了小程序的wxs和ajs，也不再存在通信损耗了。

可以在需要拖动的组件上监听touchmove，touchmove中使用UniElement.style?.setProperty('transform', 'translate(' + x + 'px,' + y + 'px)')。该写法跨平台且高性能。

在hello uni-app x里有示例，可以自由的监听view的拖动并移动其位置。[详见](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/pages/component/general-event/touch-event.uvue)

### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| direction | string | "none" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | movable-view的移动方向，属性值有all、vertical、horizontal、none |
| inertia | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 开启后，用手指或鼠标在区域内快速拖动并立即松开，视图会沿松手时的方向继续滑动。松手速度越快、摩擦系数（friction）越小，滑得越远，直到停下或碰到边界。 |
| out-of-bounds | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 开启后，可以把视图拖过边界，松手后回到可移动范围。保持动画（animation）开启，调节阻尼系数（damping）可以对比回弹速度。 |
| x | string \| number | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义 x 轴方向的偏移，如果 x 的值不在可移动范围内，会自动移动到可移动范围；改变 x 的值会触发动画。 |
| y | string \| number | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义 y 轴方向的偏移，如果 y 的值不在可移动范围内，会自动移动到可移动范围；改变 y 的值会触发动画。 |
| damping | number | 20 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 阻尼系数。开启允许越界（out-of-bounds）和动画（animation），把视图拖过边界再松手，对比阻尼为 5 和 60 时的回弹速度。值越大，回弹越快，也会加快 x 或 y 属性变化引起的动画。 |
| friction | number | 2 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 摩擦系数，仅在开启惯性（inertia）时影响松手后的滑行。分别设为 1 和 10，从同一位置沿同一方向快速短拖后松手，给视图留出滑行空间。松手速度相近时，值越大，滑行越短、停止越快。非正数按默认值 2 处理。 |
| disabled | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 是否禁用。 |
| scale | boolean | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 是否支持双指缩放，默认缩放手势生效区域是在 movable-view 内。 |
| scale-min | number | 0.1 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义缩放倍数最小值，默认为 0.1。 |
| scale-max | number | 10 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义缩放倍数最大值，默认为 10。 |
| scale-value | number | 1 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 定义缩放倍数，取值范围为 0.1 - 10。 |
| animation | boolean | true | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 是否使用动画，默认为 true。 |
| htouchmove | eventhandle |   | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | *(eventhandle)*<br/>初次手指触摸后移动为横向的移动时触发，如果catch此事件，则意味着touchmove事件也被catch |
| vtouchmove | eventhandle |   | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | *(eventhandle)*<br/>初次手指触摸后移动为纵向的移动时触发，如果catch此事件，则意味着touchmove事件也被catch |
| @change | (event: [UniEvent](/component/common.md#unievent)) => void |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 拖动过程中触发的事件，event.detail = {x: x, y: y, source: source}。其中source表示产生移动的原因，值可为touch（拖动）、touch-out-of-bounds（超出移动范围）、out-of-bounds（超出移动范围后的回弹）、friction（惯性）和空字符串（setData）。 |
| @scale | (event: [UniEvent](/component/common.md#unievent)) => void |   | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/component/movable-view.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=movable-view&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.41; iOS: 5.41; HarmonyOS: 5.41<br/>VDOM: Android: x; iOS: x; HarmonyOS: x | 缩放过程中触发的事件，event.detail = {x: x, y: y, scale: scale}。 |

#### direction 的属性描述

| 合法值 |
| :- |
| all |
| vertical |
| horizontal |
| none |







### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/movable-view/movable-view.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/movable-view/movable-view.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/movable-view/movable-view

>示例
```vue
<template>
  <view class="page-body">
    <page-head title="movable-view,可拖动视图"></page-head>
    <view class="uni-padding-wrap uni-common-mt">
      <view class="uni-title uni-common-mt">
        示例 1
        <text>\nmovable-view 区域小于 movable-area</text>
      </view>
      <movable-area>
        <movable-view :x="x" :y="y" direction="all" @change="onChange">text</movable-view>
      </movable-area>
      <view @tap="tap" class="uni-link uni-center uni-common-mt">
        点击这里移动至 (30px, 30px)
      </view>
      <view class="uni-title uni-common-mt">
        示例 2
        <text>\nmovable-view区域大于movable-area</text>
      </view>
      <movable-area>
        <movable-view class="max" direction="all">text</movable-view>
      </movable-area>
      <view class="uni-title uni-common-mt">
        示例 3
        <text>\n只可以横向移动</text>
      </view>
      <movable-area>
        <movable-view direction="horizontal">text</movable-view>
      </movable-area>
      <view class="uni-title uni-common-mt">
        示例 4
        <text>\n只可以纵向移动</text>
      </view>
      <movable-area>
        <movable-view direction="vertical">text</movable-view>
      </movable-area>
      <view class="uni-title uni-common-mt">
        示例 5
        <text>\n可超出边界</text>
      </view>
      <movable-area>
        <movable-view direction="all" out-of-bounds>text</movable-view>
      </movable-area>
      <view class="uni-title uni-common-mt">
        示例 6
        <text>\n带有惯性</text>
      </view>
      <movable-area>
        <movable-view direction="all" inertia>text</movable-view>
      </movable-area>
      <view class="uni-title uni-common-mt">
        示例 7
        <text>\n可放缩</text>
      </view>
      <movable-area scale-area>
        <movable-view direction="all" @scale="onScale" scale scale-min="0.5" scale-max="4"
          :scale-value="scale">text</movable-view>
      </movable-area>
      <view @tap="tap2" class="uni-link uni-center uni-common-mt" style="padding-bottom:40px;">
        点击这里放大3倍
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
  const x = ref(0)
  const y = ref(0)
  const scale = ref(2)
  const old = reactive({
    x: 0,
    y: 0,
    scale: 2
  })

  const tap = (e) => {
    // 解决view层不同步的问题
    x.value = old.x
    y.value = old.y
    nextTick(() => {
      x.value = 30
      y.value = 30
    })
  }

  const tap2 = () => {
    // 解决view层不同步的问题
    scale.value = old.scale
    nextTick(() => {
      scale.value = 3
    })
  }

  const onChange = (e) => {
    old.x = e.detail.x
    old.y = e.detail.y
  }

  const onScale = (e) => {
    old.scale = e.detail.scale
  }

  defineExpose({
  	x,
  	y,
  	scale,
  	tap,
  	tap2 // 仅供自动化测试用例调用
  })

</script>

<style>
  movable-view {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 75px;
    width: 75px;
    background-color: #007AFF;
    color: #fff;
  }

  movable-area {
    height: 150px;
    width: 100%;
    background-color: #D8D8D8;
    overflow: hidden;
  }

  .max {
    width: 250px;
    height: 250px;
  }
</style>

```

:::

### 参见
- [参见uni-app相关文档](https://uniapp.dcloud.io/component/movable-view.html)

