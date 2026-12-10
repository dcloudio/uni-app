<!-- ## sticky-header -->

::: sourceCode
## sticky-header

> issues: https://issues.dcloud.net.cn/?mid=component.view-container.sticky.sticky-header


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-list-view/components/sticky-header

:::

> 组件类型：UniStickyHeaderElement 

 吸顶布局容器 <br/><br/> 注意：暂时仅支持作为list-view、sticky-section的子节点, sticky-header不支持css样式！当一个容器视图设置多个sticky-header时，后一个sticky-header会停靠在前一个sticky-header的末尾处。


### 兼容性 <Help />
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/miniprogram/dev/component/sticky-header.html","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=sticky-header&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","4.02","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","3.93","5.11","5.08"],["VDOM","4.02","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","3.93","4.11","4.71"]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3,4]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3,4]}],"status":"PARTIALLY_SUPPORTED"}' />


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| padding | Array\<number> | \[0,0,0,0\] | 运行环境: Vapor; Web: 4.02; 微信小程序: x; 支付宝小程序: x; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: 4.02; 微信小程序: x; 支付宝小程序: x; Android: 3.98; iOS: 4.11; HarmonyOS: x | 长度为 4 的数组，按 top、right、bottom、left 顺序指定内边距  |
| offset-top | number |   | 微信小程序: x; 支付宝小程序: x | *(number)*<br/>吸顶时与顶部的距(px) |



<!-- UTSCOMJSON.sticky-header.component_type-->

### 使用场景

父元素滚动过程中，实现某个子元素固定到父元素顶部的需求

需求其实就是元素吸顶。可将需要吸顶元素放入sticky-header组件中，sticky-header组件作为父元素的子元素，放到吸顶元素原来的位置即可。

**示例：**

```html
<list-view id="list-view" style="flex: 1; background-color: #f5f5f5;">
  <sticky-header>
    <!-- 固定到父元素顶部的元素 -->
    <text style="padding: 20px; background-color: #f5f5f5;">向上滑动页面，体验sticky-header吸顶效果。</text>
  </sticky-header>
  <list-item v-for="index in 20" :key="index" style="padding: 15px; margin: 5px 0;background-color: #fff;border-radius: 5px;">
    <text class="text">itme-content-{{index}}</text>
  </list-item>
</list-view>
```

#### 蒸汽模式注意事项

+ 不支持padding属性，可以使用样式设置padding
+ sticky-header必须是sticky-section内首个元素
+ 每个sticky-section下仅支持一个sticky-header

#### VDOM模式注意事项

+ 同一元素下不能存在多 `sticky-header` 组件，使用多个 `sticky-header` 组件需分别放到 `sticky-section` 中
+ `sticky-header` 组件，不支持设置css样式，不要通过 class 和 style 设置样式
+ 鸿蒙平台暂不支持 `padding` 属性，可通过设置子元素样式来实现类似效果
+ 鸿蒙平台 `sticky-header` 组件只能作为 `sticky-section` 的子元素使用
+ 鸿蒙平台API版本低于17的设备不支持 `sticky-header` 组件，可在滚动容器里自行监听滚动，设置某个区域的top为固定值来实现吸顶效果，参考hello uni-app x的模板->[scroll-view自定义滚动吸顶示例](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/pages/template/scroll-view-sticky-section/scroll-view-sticky-section.uvue)



### 子组件 @children-tags
支持所有组件

### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/component/sticky-header/sticky-header.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/component/sticky-header/sticky-header.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/component/sticky-header/sticky-header

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/component/sticky-header/sticky-header

>示例
```vue
<template>
  <list-view :scroll-y="true" class="page" bounces="false" show-scrollbar=false :scroll-top="data.scroll_top_input"
    :refresher-enabled="data.refresher_enabled_boolean" :refresher-triggered="data.refresher_triggered_boolean"
    @refresherrefresh="list_view_refresherrefresh">
    <list-item type=1>
      <swiper indicator-dots="true" circular="true" style="height: 240px;">
        <swiper-item v-for="i in 3" :item-id="i + ''">
          <image src="/static/shuijiao.jpg" style="height: 240px; width: 100%;"></image>
          <text style="position: absolute;">{{i}}</text>
        </swiper-item>
      </swiper>
    </list-item>
    <list-item class="content-item" type=2>
      <text class="text">向上滑动页面，体验sticky-header吸顶效果。</text>
    </list-item>
    <sticky-section>
      <sticky-header>
        <scroll-view class="sticky-tab-bar" direction="horizontal"
          :show-scrollbar="false">
          <view style="align-self: flex-start; flex-direction: row;">
            <text ref="swipertab" class="sift-item" v-for="(name,index) in data.sift_item" @click="clickTH(index)">
              {{name}}
            </text>
          </view>
        </scroll-view>
      </sticky-header>

      <list-item v-for="(item,index) in data.list_item" :key="index" class="content-item" type=3>
        <text class="content-item-text">{{item}}</text>
      </list-item>
    </sticky-section>
  </list-view>
</template>

<script setup lang="ts">
  type DataType = {
    sift_item: string[];
    list_item: string[];
    refresher_enabled_boolean: boolean;
    refresher_triggered_boolean: boolean;
    scroll_top_input: number;
  }

  const data = reactive({
    sift_item: ["排序", "筛选"],
    list_item: [],
    refresher_enabled_boolean: true,
    refresher_triggered_boolean: false,
    scroll_top_input: 0
  } as DataType)

  const loadListData = () => {
    let lists : Array<string> = []
    for (let i = 0; i < 40; i++) {
      lists.push("item---" + i)
    }
    data.list_item = lists
  }

  onLoad(() => {
    loadListData()
  })

  const list_view_refresherrefresh = () => {
    console.log("下拉刷新被触发 ")
    data.refresher_triggered_boolean = true
    setTimeout(() => {
      data.refresher_triggered_boolean = false
    }, 1500)
  }

  const confirm_scroll_top_input = (value : number) => {
    data.scroll_top_input = value
  }

  const clickTH = (index : number) => {
    console.log("点击表头：" + index);
  }

  //自动化测试使用
  const clearListData = () => {
    data.list_item = []
  }

  defineExpose({
    confirm_scroll_top_input,
    clearListData
  })
</script>

<style>
  .page {
    flex: 1;
  }

  .sticky-tab-bar {
    background-color: var(--background-color, #f5f5f5);
    flex-direction: row;
  }

  .content-item {
    padding-bottom: 10px;
  }

  .content-item-text {
    font-size: 14px;
    color: var(--text-color, #666666);
    line-height: 20px;
    padding: 15px;
    background-color: var(--list-background-color, #ffffff);
  }

  .sift-item {
    color: var(--text-color, #555555);
    font-size: 16px;
    padding: 12px 15px;
  }
</style>

```

:::


