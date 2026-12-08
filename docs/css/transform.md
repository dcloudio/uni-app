## transform



CSS transform 属性允许你旋转，缩放，倾斜或平移给定元素。这是通过修改 CSS 视觉格式化模型的坐标空间来实现的。


### uni-app x 兼容性 <Help />
运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61


### App平台拍平（flatten）兼容性 <Help /> @flatten_compatibility

| Android(Vapor) | iOS(Vapor) | HarmonyOS(Vapor) |
| :- | :- | :- |
| 5.21 | 5.11 | 5.0 |



### 语法
```
transform: none | <transform-list>;
```



### 值限制
- enum



### transform 的属性值
| 名称 | 兼容性 | 描述 |
| :- | :- | :- |
| rotate(<angle>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 旋转元素以给定的角度（angle） |
| rotateX(<angle>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 绕 X 轴旋转元素以给定的角度（angle） |
| rotateY(<angle>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 绕 Y 轴旋转元素以给定的角度（angle） |
| rotateZ(<angle>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 绕 Z 轴旋转元素以给定的角度（angle） |
| scale(<number> <number>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 缩放元素的尺寸，水平和垂直方向分别使用给定的比例（number） |
| scaleX(<number>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 水平方向缩放元素的尺寸，使用给定的比例（number） |
| scaleY(<number>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 垂直方向缩放元素的尺寸，使用给定的比例（number） |
| translate(<length/percentage> <length/percentage>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 沿 X 和 Y 轴移动元素，水平和垂直方向分别使用给定的距离或百分比 |
| translateX(<length/percentage>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 沿 X 轴移动元素，使用给定的距离或百分比 |
| translateY(<length/percentage>) | 运行环境: Vapor; Web: 4.0; Android: 5.21; iOS: 5.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 沿 Y 轴移动元素，使用给定的距离或百分比 |







web中经常使用scaleY缩放一个1px的线条变成0.5px的细线。这个方案在app也适用。示例如下：
```html
<view style="width: 750rpx; height: 1px; background-color: #000; transform: scaleY(0.5)"></view>
```

**注意事项**：

- iOS 平台设置了`rotateX(<angle>)`、`rotateY(<angle>)`、`rotateZ(<angle>)`的组件视图是在三维空间中的旋转具有穿透效果，会被同一层级中其他组件视图遮盖住穿透的部分，如果不想被遮盖同层级中请不要存在其他组件。
- Android平台使用`scale()`、`scaleX()`、`scaleY()`时，使用`getBoundingClientRect`获取的宽高不会改变，后续会兼容处理。




### 示例 
 示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/transform/transform.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/CSS/transform/transform.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/CSS/transform/transform

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/CSS/transform/transform

>示例
```vue
<template>
  <uni-card class="transform-section" title="变换效果">
    <text class="uni-comment transform-note">transform 改变元素的显示效果，布局仍保留原来的位置和尺寸。虚线框表示原始位置，蓝色方块表示变换结果。</text>
    <view class="transform-grid">
      <view v-for="demo in demos" :key="demo.name" class="transform-cell">
        <view class="transform-preview">
          <view class="transform-shape transform-outline"></view>
          <view class="transform-shape transform-result" :style="demo.style">
            <view class="transform-mark"></view>
          </view>
        </view>
        <text class="uni-title-text transform-label">{{ demo.name }}</text>
        <text class="transform-code">{{ demo.style.transform }}</text>
      </view>
    </view>
    <text class="uni-comment transform-note">组合变换用空格分隔函数，交换顺序可能改变结果。旋转默认绕中心，最后一例用 transform-origin: 0% 0% 改为绕左上角旋转。</text>
  </uni-card>

  <uni-card class="transform-section" title="更多示例">
    <view class="transform-grid">
      <view v-for="example in examples" :key="example" class="transform-cell">
        <button :id="'transform-example-' + example" class="transform-button" hover-class="transform-button-pressed"
          style="color: var(--text-color, #333333); background-color: var(--active-background-color, #f8f8f8);"
          @click="openExample(example)">{{ example }}</button>
      </view>
    </view>
  </uni-card>
</template>

<script setup lang="ts">
  const demos = [
    { name: '平移', style: { transform: 'translate(20px, -8px)' } },
    { name: '缩放', style: { transform: 'scale(0.7)' } },
    { name: '平面旋转', style: { transform: 'rotate(28deg)' } },
    { name: '绕 Y 轴旋转', style: { transform: 'rotateY(52deg)' } },
    { name: '组合变换', style: { transform: 'translateX(14px) rotate(28deg)' } },
    { name: '变换原点', style: { transform: 'rotate(28deg)', transformOrigin: '0% 0%' } }
  ]

  const examples = ['translate', 'scale', 'rotate', 'transform-origin']

  function openExample(example: string) {
    uni.navigateTo({ url: `/pages/CSS/transform/${example}` })
  }
</script>

<style>
  page {
    padding-top: 8px;
    padding-left: var(--page-padding, 16px);
    padding-right: var(--page-padding, 16px);
    background-color: var(--background-color, #efeff4);
  }

  .transform-section {
    width: 100%;
    max-width: 680px;
    margin-left: auto;
    margin-right: auto;
  }

  .transform-note {
    margin-left: 4px;
    margin-right: 4px;
    color: var(--text-color, #333333);
  }

  .transform-grid {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
  }

  .transform-cell {
    width: 50%;
    padding: 4px;
    box-sizing: border-box;
  }

  .transform-preview {
    position: relative;
    height: 70px;
    border-radius: 6px;
    background-color: var(--active-background-color, #f8f8f8);
  }

  .transform-shape {
    position: absolute;
    top: 18px;
    left: 50%;
    margin-left: -17px;
    width: 34px;
    height: 34px;
    border-radius: 4px;
    box-sizing: border-box;
  }

  .transform-outline {
    border: 1px dashed var(--arrow-color, #999999);
  }

  .transform-result {
    border: 1px solid var(--tips-color, #0958d9);
    background-color: var(--tips-border-color, #91caff);
  }

  .transform-mark {
    width: 8px;
    height: 3px;
    margin-top: 5px;
    margin-left: 5px;
    border-radius: 1px;
    background-color: var(--tips-color, #0958d9);
  }

  .transform-label {
    margin-top: 4px;
    text-align: center;
  }

  .transform-code {
    color: var(--text-color, #333333);
    font-family: monospace;
    font-size: 11px;
    line-height: 16px;
    text-align: center;
  }

  .transform-button {
    width: 100%;
    margin: 0;
    padding: 0 6px;
    font-size: 13px;
    line-height: 44px;
  }

  .transform-button-pressed {
    opacity: 0.7;
  }
</style>

```

:::

### 示例：translate位移

示例源码 [pages/CSS/transform/translate.uvue](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/transform/translate.uvue)

```uvue
<template>
    <view class="page">
      <view class="trace">
        <view class="base reserve">
          <text class="reserve-text">translateX(80%)</text>
          <text class="reserve-text">转变前位置</text>
        </view>

        <view class="base reserve" flatten>
          <text class="reserve-text" flatten>translateX(80%)</text>
          <text class="reserve-text" flatten>拍平 转变前位置</text>
        </view>

        <view class="base reserve" style="margin-bottom: 50px;">
          <text class="reserve-text">translateY(50px)</text>
          <text class="reserve-text">转变前位置</text>
        </view>
        <view class="base reserve" style="margin-bottom: 50px;" flatten>
          <text class="reserve-text" flatten>translateY(50px)</text>
          <text class="reserve-text" flatten>拍平 转变前位置</text>
        </view>

        <view class="base reserve" style="margin-bottom: 70px;">
          <text class="reserve-text">translate(-50%,50%)</text>
          <text class="reserve-text">转变前位置</text>
        </view>
        <view class="base reserve" style="margin-bottom: 80px;" flatten>
          <text class="reserve-text" flatten>translate(-50%,50%)</text>
          <text class="reserve-text" flatten>拍平 转变前位置</text>
        </view>
      </view>
      <view class="trace-res">
        <view class="base transform" style="transform: translateX(80%)">
          <text>translateX(80%)</text>
          <text>转变后位置</text>
        </view>

        <view class="base transform" style="transform: translateX(80%)" flatten>
          <text flatten>拍平</text>
          <text flatten>translateX(80%)</text>
          <text flatten>转变后位置</text>
        </view>

        <view class="base transform" style="transform: translateY(50px);margin-bottom: 50px;">
          <text>translateY(50px)</text>
          <text>转变后位置</text>
        </view>
        <view class="base transform" style="transform: translateY(50px);margin-bottom: 50px;" flatten>
          <text flatten>拍平</text>
          <text flatten>translateY(50px)</text>
          <text flatten>转变后位置</text>
        </view>
        <view class="base transform" style="transform: translate(-50%, 50%);margin-bottom: 70px;">
          <text>translate(-50%,50%)</text>
          <text>转变后位置</text>
        </view>
        <view class="base transform" style="transform: translate(-50%, 50%);margin-bottom: 80px;" flatten>
          <text flatten>拍平</text>
          <text flatten>translate(-50%,50%)</text>
          <text flatten>转变后位置</text>
        </view>
      </view>

      <text class="uni-title-text uni-common-mt" style="margin-top: 50px;">scroll-view 组件</text>
      <view class="demo-box">
        <view class="scroll-view-item">
          <scroll-view class="scroll-view-base transform" style="transform: translateX(50px);">
            <text>translateX(50px)</text>
          </scroll-view>
        </view>
        <view class="scroll-view-item">
          <scroll-view class="scroll-view-base transform" style="transform: translateY(30px);">
            <text>translateY(30px)</text>
          </scroll-view>
        </view>
      </view>

      <view class="uni-common-mt">
        <text class="uni-title-text">setProperty 设置与 getPropertyValue 获取</text>
      </view>

      <view class="test-container">
        <view class="test-item">
          <text class="uni-subtitle-text">view 组件</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActual}}</text>
          <view class="test-box">
            <view ref="viewRefDynamic" class="common-image" :style="{ transform: data.transformValueDynamic }">
              <text style="font-size: 12px;">view</text>
            </view>
          </view>
        </view>

        <view class="test-item">
          <text class="uni-subtitle-text">text 组件</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualText}}</text>
          <view class="test-box">
            <text ref="textRefDynamic" class="common-text" :style="{ transform: data.transformValueDynamic }">text</text>
          </view>
        </view>

        <view class="test-item">
          <text class="uni-subtitle-text">image 组件</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualImage}}</text>
          <view class="test-box">
            <image ref="imageRefDynamic" class="common-image" :style="{ transform: data.transformValueDynamic }" src="/static/test-image/logo.png"></image>
          </view>
        </view>
      </view>

      <view class="test-container">
        <view class="test-item">
          <text class="uni-subtitle-text">view 组件拍平</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualFlat}}</text>
          <view class="test-box">
            <view ref="viewRefDynamicFlat" class="common-image" :style="{ transform: data.transformValueDynamic }" flatten>
              <text style="font-size: 12px;" flatten>view</text>
            </view>
          </view>
        </view>

        <view class="test-item">
          <text class="uni-subtitle-text">text 组件拍平</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualTextFlat}}</text>
          <view class="test-box">
            <text ref="textRefDynamicFlat" class="common-text" :style="{ transform: data.transformValueDynamic }" flatten>text</text>
          </view>
        </view>

        <view class="test-item">
          <text class="uni-subtitle-text">image 组件拍平</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualImageFlat}}</text>
          <view class="test-box">
            <image ref="imageRefDynamicFlat" class="common-image" :style="{ transform: data.transformValueDynamic }" src="/static/test-image/logo.png" flatten></image>
          </view>
        </view>
      </view>

      <view class="uni-common-mt uni-common-mb">
        <text class="uni-tips">第一个枚举值，'' (空字符串) - 空值情况</text>
        <enum-data :items="transformEnum" title="transform 枚举值" @change="radioChangeTransform" :compact="true"></enum-data>
        <input-data :defaultValue="data.transformValueDynamic" title="transform 自定义值" type="text" @confirm="inputChangeTransform"></input-data>
      </view>

      <navigator style="width: 80%;" url="/pages/CSS/transform/transform-origin">
        <button type="primary">transform-origin</button>
      </navigator>

      <!-- #ifndef MP-ALIPAY -->
        <text class="uni-title-text uni-common-mt uni-common-mb">native-view 组件</text>
        <view class="demo-box">
          <view class="scroll-view-item">
            <test-native-view class="scroll-view-base transform-native" style="transform: translateX(50px);"></test-native-view>
          </view>
          <view class="scroll-view-item">
            <test-native-view class="scroll-view-base transform-native" style="transform: translateY(30px);"></test-native-view>
          </view>
        </view>
      <!-- #endif -->


    </view>
</template>

<script setup lang="ts">
  import { ItemType } from '@/components/enum-data/enum-data-types'

  const data = reactive({
    transformValueDynamic: 'translateX(0px)',
    transformActual: '',
    transformActualText: '',
    transformActualImage: '',
    transformActualFlat: '',
    transformActualTextFlat: '',
    transformActualImageFlat: ''
  })
  const viewRefDynamic = ref(null as UniElement | null)
  const textRefDynamic = ref(null as UniTextElement | null)
  const imageRefDynamic = ref(null as UniImageElement | null)
  const viewRefDynamicFlat = ref(null as UniElement | null)
  const textRefDynamicFlat = ref(null as UniTextElement | null)
  const imageRefDynamicFlat = ref(null as UniImageElement | null)

  const transformEnum: ItemType[] = [
    { value: 0, name: '' },
    { value: 1, name: 'translateX(0px)' },
    { value: 2, name: 'translateX(50px)' },
    { value: 3, name: 'translateY(50px)' },
    { value: 4, name: 'translate(50px, 50px)' },
    { value: 5, name: 'translateX(80%)' },
    { value: 6, name: 'translateY(50%)' },
    { value: 7, name: 'translate(-50%, 50%)' }
  ]

  const getPropertyValues = () => {
    data.transformActual = viewRefDynamic.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualFlat = viewRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualText = textRefDynamic.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualTextFlat = textRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualImage = imageRefDynamic.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualImageFlat = imageRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
  }


  const changeTransformDynamic = (value: string) => {
    data.transformValueDynamic = value
    viewRefDynamic.value?.style.setProperty('transform', value)
    viewRefDynamicFlat.value?.style.setProperty('transform', value)
    textRefDynamic.value?.style.setProperty('transform', value)
    textRefDynamicFlat.value?.style.setProperty('transform', value)
    imageRefDynamic.value?.style.setProperty('transform', value)
    imageRefDynamicFlat.value?.style.setProperty('transform', value)
    // 使用 nextTick 确保样式已应用后再获取值
    nextTick(() => {
      getPropertyValues()
    })
  }

  const radioChangeTransform = (index: number) => {
    const selectedItem = transformEnum.find((item): boolean => item.value === index)
    if (selectedItem != null) {
      changeTransformDynamic(selectedItem.name)
    }
  }

  const inputChangeTransform = (value: string) => {
    changeTransformDynamic(value)
  }

  onReady(() => {
    getPropertyValues()
  })

  defineExpose({
    radioChangeTransform,
    data
  })
</script>

<style>
  .page {
    align-items: center;
  }

  .trace {
    position: absolute;
    top: 0px;
    left: 0px;
    width: 100%;
    align-items: center;
  }

  .trace-res {
    top: 0px;
    left: 0px;
    width: 100%;
    align-items: center;
  }

  .base {
    margin: 10px;
    width: 150px;
    height: 150px;
    align-items: center;
    justify-content: center;
  }

  .reserve {
    border: 1px dotted #588;
    background-color: #DDD;
  }

  .reserve-text {
    color: #CCC;
  }

  .transform {
    border: 1px solid #00F;
    background-color: rgba(0, 255, 255, 0.5);
  }

  .common-text {
    width: 50px;
    height: 50px;
    background-color: green;
    font-size: 12px;
    color: white;
  }

  .common-image {
    width: 50px;
    height: 50px;
    background-color: green;
  }

  .test-container {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    margin-top: 10px;
  }

  .test-item {
    flex: 1;
    margin: 0 5px;
  }

  .test-box {
    width: 90%;
    height: 120px;
    padding: 10px;
    background-color: gray;
  }

  .demo-box {
    flex-direction: row;
    justify-content: space-around;
    margin-top: 10px;
    width: 100%;
  }

  .scroll-view-item {
    position: relative;
    width: 200px;
    height: 180px;
    margin: 10px;
    border:#ddd solid 1px;
  }

  .scroll-view-base {
    width: 120px;
    height: 120px;
    align-items: center;
    justify-content: center;
  }

  .transform-native {
    background-color: #00FFFF80;
  }

</style>

```

### 示例：scale缩放

示例源码 [pages/CSS/transform/scale.uvue](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/transform/scale.uvue)

```uvue
<template>
		<view class="scale-container">
			<view class="trace">
				<view class="base reserve">
					<text class="reserve-text">scaleX(0.6)</text>
					<text class="reserve-text">转变前位置</text>
				</view>
				<view class="base reserve" flatten>
					<text class="reserve-text" flatten>scaleX(0.6)</text>
					<text class="reserve-text" flatten>转变前位置</text>
				</view>

				<view class="base reserve">
					<text class="reserve-text">scaleY(0.8)</text>
					<text class="reserve-text">转变前位置</text>
				</view>
				<view class="base reserve" flatten>
					<text class="reserve-text" flatten>scaleY(0.8)</text>
					<text class="reserve-text" flatten>转变前位置</text>
				</view>

				<view class="base reserve">
					<text class="reserve-text">scale(0.8,0.8)</text>
					<text class="reserve-text">转变前位置</text>
				</view>
				<view class="base reserve" flatten>
					<text class="reserve-text" flatten>scale(0.8,0.8)</text>
					<text class="reserve-text" flatten>转变前位置</text>
				</view>

				<view class="base reserve">
					<text class="reserve-text">scaleX(-1)</text>
					<text class="reserve-text">转变前位置</text>
				</view>
				<view class="base reserve" flatten>
					<text class="reserve-text" flatten>scaleY(-1)</text>
					<text class="reserve-text" flatten>转变前位置</text>
				</view>
			</view>

			<view class="trace-res">
				<view class="base transform" style="transform: scaleX(0.6)">
					<text>scaleX(0.6)</text>
					<text>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scaleX(0.6)" flatten>
					<text flatten>拍平</text>
					<text flatten>scaleX(0.6)</text>
					<text flatten>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scaleY(0.6)">
					<text>scaleY(0.6)</text>
					<text>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scaleY(0.6)" flatten>
					<text flatten>拍平</text>
					<text flatten>scaleY(0.6)</text>
					<text flatten>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scale(1.2,1.2)">
					<text>scale(1.2,1.2)</text>
					<text>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scale(1.2,1.2)" flatten>
					<text flatten>拍平</text>
					<text flatten>scale(1.2,1.2)</text>
					<text flatten>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scaleX(-1)">
					<text>scaleX(-1)</text>
					<text>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scaleX(-1)" flatten>
					<text flatten>拍平</text>
					<text flatten>scaleX(-1)</text>
					<text flatten>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scaleY(-1)">
					<text>scaleY(-1)</text>
					<text>转变后位置</text>
				</view>
				<view class="base transform" style="transform: scaleY(-1)" flatten>
					<text flatten>拍平</text>
					<text flatten>scaleY(-1)</text>
					<text flatten>转变后位置</text>
				</view>
			</view>


			<view class="base h-50" style="width:auto">
				<text>通过scaleY(0.5)实现0.5px的线</text>
				<view style="width: 200px; height: 1px; background-color: #000; transform: scaleY(0.5)"></view>
			</view>
			<view class="base h-50" style="width:auto">
				<text>拍平：通过scaleY(0.5)实现0.5px的线</text>
				<view style="width: 200px; height: 1px; background-color: #000; transform: scaleY(0.5)" flatten></view>
			</view>

			<view style="margin-top: 20px; margin-left: 10px;">
				<text class="uni-title-text">text 组件 scale </text>
			</view>

			<view class="base text-base-box">
				<text class="text-base" style="transform: scaleX(0.6)">scaleX(0.6)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scaleX(0.6)" flatten>拍平：scaleX(0.6)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scaleY(0.6)">scaleY(0.6)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scaleY(0.6)" flatten>拍平：scaleY(0.6)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scale(1.2,1.2)">scale(1.2,1.2)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scale(1.2,1.2)" flatten>拍平：scale(1.2,1.2)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scaleX(-1)">scaleX(-1)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scaleX(-1)" flatten>拍平：scaleX(-1)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scaleY(-1)">scaleY(-1)</text>
			</view>
			<view class="base text-base-box">
				<text class="text-base" style="transform: scaleY(-1)" flatten>拍平：scaleY(-1)</text>
			</view>

			<view style="margin-top: 20px; margin-left: 10px;">
				<text class="uni-title-text">image 组件 scale </text>
			</view>

			<view class="base image-container">
				<text class="image-label">scaleX(0.6) 水平缩放 0.6 倍</text>
				<image class="image-base" style="transform: scaleX(0.6)" src="/static/test-image/logo.png"></image>
			</view>
			<view class="base image-container">
				<text class="image-label">拍平：scaleX(0.6) 水平缩放 0.6 倍</text>
				<image class="image-base" style="transform: scaleX(0.6)" src="/static/test-image/logo.png" flatten>
				</image>
			</view>
			<view class="base image-container">
				<text class="image-label">scaleY(0.6) 垂直缩放 0.6 倍</text>
				<image class="image-base" style="transform: scaleY(0.6)" src="/static/test-image/logo.png"></image>
			</view>
			<view class="base image-container">
				<text class="image-label">拍平：scaleY(0.6) 垂直缩放 0.6 倍</text>
				<image class="image-base" style="transform: scaleY(0.6)" src="/static/test-image/logo.png" flatten>
				</image>
			</view>
			<view class="base image-container">
				<text class="image-label">scale(1.2,1.2) 水平和垂直都缩放 1.2 倍</text>
				<image class="image-base" style="transform: scale(1.2,1.2)" src="/static/test-image/logo.png"></image>
			</view>
			<view class="base image-container">
				<text class="image-label">拍平：scale(1.2,1.2) 水平和垂直都缩放 1.2 倍</text>
				<image class="image-base" style="transform: scale(1.2,1.2)" src="/static/test-image/logo.png" flatten>
				</image>
			</view>
			<view class="base image-container">
				<text class="image-label">scaleX(-1) 水平翻转</text>
				<image class="image-base" style="transform: scaleX(-1)" src="/static/test-image/logo.png"></image>
			</view>
			<view class="base image-container">
				<text class="image-label">拍平：scaleX(-1) 水平翻转</text>
				<image class="image-base" style="transform: scaleX(-1)" src="/static/test-image/logo.png" flatten>
				</image>
			</view>
			<view class="base image-container">
				<text class="image-label">scaleY(-1) 垂直翻转</text>
				<image class="image-base" style="transform: scaleY(-1)" src="/static/test-image/logo.png"></image>
			</view>
			<view class="base image-container">
				<text class="image-label">拍平：scaleY(-1) 垂直翻转</text>
				<image class="image-base" style="transform: scaleY(-1)" src="/static/test-image/logo.png" flatten>
				</image>
			</view>


			<view class="base h-50" style="width:auto">
				<text>通过scaleY(0.5)实现0.5px的线</text>
				<view style="width: 200px; height: 1px; background-color: #000; transform: scaleY(0.5)"></view>
			</view>
			<view class="base h-50" style="width:auto">
				<text>拍平：通过scaleY(0.5)实现0.5px的线</text>
				<view style="width: 200px; height: 1px; background-color: #000; transform: scaleY(0.5)" flatten></view>
			</view>

			<text class="uni-title-text uni-common-mt">scroll-view 组件</text>
			<view class="demo-box">
				<view class="scroll-view-item">
					<scroll-view class="scroll-view-base transform" style="transform: scale(1.2);">
						<text>scale(1.2)</text>
					</scroll-view>
				</view>
				<view class="scroll-view-item">
					<scroll-view class="scroll-view-base transform" style="transform: scaleX(0.8);">
						<text>scaleX(0.8)</text>
					</scroll-view>
				</view>
			</view>

			<view class="uni-common-mt">
				<text class="uni-title-text">setProperty 设置与 getPropertyValue 获取</text>
			</view>

			<view class="test-container">
				<view class="test-item">
					<text class="uni-subtitle-text">view 组件</text>
					<text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
					<text class="uni-info">获取值: {{data.transformActual}}</text>
					<view class="test-box">
						<view ref="viewRefDynamic" class="common-image" :style="{ transform: data.transformValueDynamic }">
							<text style="font-size: 12px;">view</text>
						</view>
					</view>
				</view>

				<view class="test-item">
					<text class="uni-subtitle-text">text 组件</text>
					<text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
					<text class="uni-info">获取值: {{data.transformActualText}}</text>
					<view class="test-box">
						<text ref="textRefDynamic" class="common-text"
							:style="{ transform: data.transformValueDynamic }">text</text>
					</view>
				</view>

				<view class="test-item">
					<text class="uni-subtitle-text">image 组件</text>
					<text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
					<text class="uni-info">获取值: {{data.transformActualImage}}</text>
					<view class="test-box">
						<image ref="imageRefDynamic" class="common-image" :style="{ transform: data.transformValueDynamic }"
							src="/static/test-image/logo.png"></image>
					</view>
				</view>
			</view>

			<view class="test-container">
				<view class="test-item">
					<text class="uni-subtitle-text">view 组件拍平</text>
					<text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
					<text class="uni-info">获取值: {{data.transformActualFlat}}</text>
					<view class="test-box">
						<view ref="viewRefDynamicFlat" class="common-image"
							:style="{ transform: data.transformValueDynamic }" flatten>
							<text style="font-size: 12px;" flatten>view</text>
						</view>
					</view>
				</view>

				<view class="test-item">
					<text class="uni-subtitle-text">text 组件拍平</text>
					<text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
					<text class="uni-info">获取值: {{data.transformActualTextFlat}}</text>
					<view class="test-box">
						<text ref="textRefDynamicFlat" class="common-text" :style="{ transform: data.transformValueDynamic }"
							flatten>text</text>
					</view>
				</view>

				<view class="test-item">
					<text class="uni-subtitle-text">image 组件拍平</text>
					<text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
					<text class="uni-info">获取值: {{data.transformActualImageFlat}}</text>
					<view class="test-box">
						<image ref="imageRefDynamicFlat" class="common-image"
							:style="{ transform: data.transformValueDynamic }" src="/static/test-image/logo.png" flatten>
						</image>
					</view>
				</view>
			</view>

			<view class="uni-common-mt uni-common-mb">
				<text class="uni-tips">第一个枚举值，'' (空字符串) - 空值情况</text>
				<enum-data :items="transformEnum" title="transform 枚举值" @change="radioChangeTransform"
					:compact="true"></enum-data>
				<input-data :defaultValue="data.transformValueDynamic" title="transform 自定义值" type="text"
					@confirm="inputChangeTransform"></input-data>
			</view>

      <!-- #ifndef MP-ALIPAY -->
      <text class="uni-title-text uni-common-mt uni-common-mb">native-view 组件</text>
      <view class="demo-box">
      	<view class="scroll-view-item">
      		<test-native-view class="native-view-base transform-native" style="transform: scale(1.2);"></test-native-view>
      	</view>
      	<view class="scroll-view-item">
      		<test-native-view class="native-view-base transform-native" style="transform: scaleX(0.8);"></test-native-view>
      	</view>
      </view>
      <!-- #endif -->

		</view>
</template>

<script setup lang="ts">
	import { ItemType } from '@/components/enum-data/enum-data-types'

	const data = reactive({
		transformValueDynamic: 'scale(1,1)',
		transformActual: '',
		transformActualText: '',
		transformActualImage: '',
		transformActualFlat: '',
		transformActualTextFlat: '',
		transformActualImageFlat: ''
	})
	const viewRefDynamic = ref(null as UniElement | null)
	const textRefDynamic = ref(null as UniTextElement | null)
	const imageRefDynamic = ref(null as UniImageElement | null)
	const viewRefDynamicFlat = ref(null as UniElement | null)
	const textRefDynamicFlat = ref(null as UniTextElement | null)
	const imageRefDynamicFlat = ref(null as UniImageElement | null)

	const transformEnum : ItemType[] = [
		{ value: 0, name: '' },
		{ value: 1, name: 'scale(1.5,1.5)' },
		{ value: 2, name: 'scale(0.5,0.5)' },
		{ value: 3, name: 'scaleX(1.5)' },
		{ value: 4, name: 'scaleY(1.5)' },
		{ value: 5, name: 'scaleX(-1)' },
		{ value: 6, name: 'scaleY(-1)' }
	]

	const getPropertyValues = () => {
		data.transformActual = viewRefDynamic.value?.style.getPropertyValue('transform') ?? ''
		data.transformActualFlat = viewRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
		data.transformActualText = textRefDynamic.value?.style.getPropertyValue('transform') ?? ''
		data.transformActualTextFlat = textRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
		data.transformActualImage = imageRefDynamic.value?.style.getPropertyValue('transform') ?? ''
		data.transformActualImageFlat = imageRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
	}


	const changeTransformDynamic = (value : string) => {
		data.transformValueDynamic = value
		viewRefDynamic.value?.style.setProperty('transform', value)
		viewRefDynamicFlat.value?.style.setProperty('transform', value)
		textRefDynamic.value?.style.setProperty('transform', value)
		textRefDynamicFlat.value?.style.setProperty('transform', value)
		imageRefDynamic.value?.style.setProperty('transform', value)
		imageRefDynamicFlat.value?.style.setProperty('transform', value)
		// 使用 nextTick 确保样式已应用后再获取值
		nextTick(() => {
			getPropertyValues()
		})
	}

	const radioChangeTransform = (index : number) => {
		const selectedItem = transformEnum.find((item) : boolean => item.value === index)
		if (selectedItem != null) {
			changeTransformDynamic(selectedItem.name)
		}
	}

	const inputChangeTransform = (value : string) => {
		changeTransformDynamic(value)
	}

	onReady(() => {
		getPropertyValues()
	})

	defineExpose({
		radioChangeTransform,
		data
	})
</script>

<style>
	.scale-container {
		display: flex;
		align-items: center;
	}

	.trace {
		position: absolute;
		top: 0px;
		left: 0px;
		width: 100%;
		align-items: center;
	}
	.trace-res {
		top: 0px;
		left: 0px;
		width: 100%;
		align-items: center;
	}

	.base {
		margin: 10px;
		width: 150px;
		height: 150px;
		align-items: center;
		justify-content: center;
	}

	.h-50 {
		height: 50px;
	}

	.reserve {
		border: 1px dotted #588;
		background-color: #DDD;
	}

	.reserve-text {
		color: #CCC;
	}

	.transform {
		border: 1px solid #00F;
		background-color: rgba(0, 255, 255, 0.5);
	}

	.text-base-box {
		width: 190px;
		height: 70px;
	}

	.text-base {
		width: 150px;
		height: 50px;
		padding: 10px;
		font-size: 16px;
		background-color: rgba(0, 255, 255, 0.5);
		border: 1px solid #00F;
		text-align: center;
	}

	.image-base {
		width: 150px;
		height: 150px;
		border: 1px solid #00F;
	}

	.image-container {
		width: 250px;
		height: 250px;
	}

	.image-label {
		margin-bottom: 20px;
		text-align: center;
	}

	.common-text {
		width: 50px;
		height: 50px;
		background-color: green;
		font-size: 12px;
		color: white;
	}

	.common-image {
		width: 50px;
		height: 50px;
		background-color: green;
	}

	.test-container {
		width: 100%;
		flex-direction: row;
		justify-content: space-between;
		margin-top: 10px;
	}

	.test-item {
		flex: 1;
		margin: 0 5px;
	}

	.test-box {
		width: 90%;
		height: 120px;
		padding: 20px;
		background-color: gray;
	}

	.demo-box {
		flex-direction: row;
		justify-content: space-around;
		margin-top: 10px;
		width: 100%;
	}

	.scroll-view-item {
		position: relative;
		width: 180px;
		height: 180px;
		margin: 10px;
		border:#ddd solid 1px;
		overflow: visible;
	}

	.scroll-view-base {
		width: 120px;
		height: 120px;
		align-items: center;
		justify-content: center;
		position: absolute;
		top: 50%;
		left: 50%;
		margin-top: -60px;
		margin-left: -60px;
	}

	.native-view-base {
		width: 120px;
		height: 120px;
		position: absolute;
		top: 50%;
		left: 50%;
		margin-top: -60px;
		margin-left: -60px;
	}

  .transform-native {
    background-color: #00FFFF80;
  }

</style>

```

### 示例：rotate旋转

示例源码 [pages/CSS/transform/rotate.uvue](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/CSS/transform/rotate.uvue)

```uvue
<template>
    <view class="pages">
      <view class="trace">
        <view class="base reserve">
          <text class="reserve-text">rotate(20deg)</text>
          <text class="reserve-text">转变前位置</text>
        </view>
        <view class="base reserve" flatten>
          <text class="reserve-text" flatten>rotate(20deg)</text>
          <text class="reserve-text" flatten>转变前位置</text>
        </view>

        <view class="base reserve">
          <text class="reserve-text">rotateX(50deg)</text>
          <text class="reserve-text">转变前位置</text>
        </view>
        <view class="base reserve" flatten>
          <text class="reserve-text" flatten>rotateX(50deg)</text>
          <text class="reserve-text" flatten>转变前位置</text>
        </view>

        <view class="base reserve">
          <text class="reserve-text">rotateY(50deg)</text>
          <text class="reserve-text">转变前位置</text>
        </view>
        <view class="base reserve" flatten>
          <text class="reserve-text" flatten>rotateY(50deg)</text>
          <text class="reserve-text" flatten>转变前位置</text>
        </view>

        <view class="base reserve">
          <text class="reserve-text">rotateZ(50deg)</text>
          <text class="reserve-text">转变前位置</text>
        </view>
        <view class="base reserve" flatten>
          <text class="reserve-text" flatten>rotateZ(50deg)</text>
          <text class="reserve-text" flatten>转变前位置</text>
        </view>

        <view class="base reserve">
          <text class="reserve-text">rotateX(180deg)</text>
          <text class="reserve-text">转变前位置</text>
        </view>
        <view class="base reserve" flatten>
          <text class="reserve-text" flatten>rotateX(180deg)</text>
          <text class="reserve-text" flatten>转变前位置</text>
        </view>

        <view class="base reserve">
          <text class="reserve-text">rotateY(180deg)</text>
          <text class="reserve-text">转变前位置</text>
        </view>
        <view class="base reserve" flatten>
          <text class="reserve-text" flatten>rotateY(180deg)</text>
          <text class="reserve-text" flatten>转变前位置</text>
        </view>
      </view>

	  <view class="trace-res">
		  <view class="base transform" style="transform: rotate(20deg)">
		    <text>rotate(20deg)</text>
		    <text>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotate(20deg)" flatten>
		    <text flatten>拍平</text>
		    <text flatten>rotate(20deg)</text>
		    <text flatten>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateX(50deg)">
		    <text>rotateX(50deg)</text>
		    <text>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateX(50deg)" flatten>
		    <text flatten>拍平</text>
		    <text flatten>rotateX(50deg)</text>
		    <text flatten>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateY(50deg)">
		    <text>rotateY(50deg)</text>
		    <text>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateY(50deg)" flatten>
		    <text flatten>拍平</text>
		    <text flatten>rotateY(50deg)</text>
		    <text flatten>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateZ(50deg)">
		    <text>rotateZ(50deg)</text>
		    <text>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateZ(50deg)" flatten>
		    <text flatten>拍平</text>
		    <text flatten>rotateZ(50deg)</text>
		    <text flatten>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateX(180deg)">
		    <text>rotateX(180deg)</text>
		    <text>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateX(180deg)" flatten>
		    <text flatten>拍平</text>
		    <text flatten>rotateX(180deg)</text>
		    <text flatten>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateY(180deg)">
		    <text>rotateY(180deg)</text>
		    <text>转变后位置</text>
		  </view>
		  <view class="base transform" style="transform: rotateY(180deg)" flatten>
		    <text flatten>拍平</text>
		    <text flatten>rotateY(180deg)</text>
		    <text flatten>转变后位置</text>
		  </view>
	  </view>

      <view style="margin-top: 20px; margin-left: 10px;">
        <text class="uni-title-text">text 组件 rotate </text>
      </view>

      <view class="base text-base-box">
        <text class="text-base" style="transform: rotate(20deg)">rotate(20deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotate(20deg)" flatten>拍平：rotate(20deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateX(50deg)">rotateX(50deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateX(50deg)" flatten>拍平：rotateX(50deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateY(50deg)">rotateY(50deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateY(50deg)" flatten>拍平：rotateY(50deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateZ(50deg)">rotateZ(50deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateZ(50deg)" flatten>拍平：rotateZ(50deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateX(180deg)">rotateX(180deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateX(180deg)" flatten>拍平：rotateX(180deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateY(180deg)">rotateY(180deg)</text>
      </view>
      <view class="base text-base-box">
        <text class="text-base" style="transform: rotateY(180deg)" flatten>拍平：rotateY(180deg)</text>
      </view>

      <view style="margin-top: 20px; margin-left: 10px;">
        <text class="uni-title-text">image 组件 rotate </text>
      </view>

      <view class="base image-base-box">
        <text class="image-label">rotate(20deg) 旋转 20 度</text>
        <image class="image-base" style="transform: rotate(20deg)" src="/static/test-image/logo.png"></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">拍平：rotate(20deg) 旋转 20 度</text>
        <image class="image-base" style="transform: rotate(20deg)" src="/static/test-image/logo.png" flatten></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">rotateX(50deg) 绕 X 轴旋转 50 度</text>
        <image class="image-base" style="transform: rotateX(50deg)" src="/static/test-image/logo.png"></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">拍平：rotateX(50deg) 绕 X 轴旋转 50 度</text>
        <image class="image-base" style="transform: rotateX(50deg)" src="/static/test-image/logo.png" flatten></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">rotateY(50deg) 绕 Y 轴旋转 50 度</text>
        <image class="image-base" style="transform: rotateY(50deg)" src="/static/test-image/logo.png"></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">拍平：rotateY(50deg) 绕 Y 轴旋转 50 度</text>
        <image class="image-base" style="transform: rotateY(50deg)" src="/static/test-image/logo.png" flatten></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">rotateZ(50deg) 绕 Z 轴旋转 50 度</text>
        <image class="image-base" style="transform: rotateZ(50deg)" src="/static/test-image/logo.png"></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">拍平：rotateZ(50deg) 绕 Z 轴旋转 50 度</text>
        <image class="image-base" style="transform: rotateZ(50deg)" src="/static/test-image/logo.png" flatten></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">rotateX(180deg) 绕 X 轴旋转 180 度</text>
        <image class="image-base" style="transform: rotateX(180deg)" src="/static/test-image/logo.png"></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">拍平：rotateX(180deg) 绕 X 轴旋转 180 度</text>
        <image class="image-base" style="transform: rotateX(180deg)" src="/static/test-image/logo.png" flatten></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">rotateY(180deg) 绕 Y 轴旋转 180 度</text>
        <image class="image-base" style="transform: rotateY(180deg)" src="/static/test-image/logo.png"></image>
      </view>
      <view class="base image-base-box">
        <text class="image-label">拍平：rotateY(180deg) 绕 Y 轴旋转 180 度</text>
        <image class="image-base" style="transform: rotateY(180deg)" src="/static/test-image/logo.png" flatten></image>
      </view>

      <text class="uni-title-text uni-common-mt">scroll-view 组件</text>
      <view class="demo-box">
        <view class="scroll-view-item">
          <scroll-view class="scroll-view-base transform" style="transform: rotate(45deg);">
            <text>rotate(45deg)</text>
          </scroll-view>
        </view>
        <view class="scroll-view-item">
          <scroll-view class="scroll-view-base transform" style="transform: rotateX(30deg);">
            <text>rotateX(30deg)</text>
          </scroll-view>
        </view>
      </view>

      <view class="uni-common-mt">
        <text class="uni-title-text">setProperty 设置与 getPropertyValue 获取</text>
      </view>

      <view class="test-container">
        <view class="test-item">
          <text class="uni-subtitle-text">view 组件</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActual}}</text>
          <view class="test-box">
            <view ref="viewRefDynamic" class="common-image" :style="{ transform: data.transformValueDynamic }">
              <text style="font-size: 12px;">view</text>
            </view>
          </view>
        </view>

        <view class="test-item">
          <text class="uni-subtitle-text">text 组件</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualText}}</text>
          <view class="test-box">
            <text ref="textRefDynamic" class="common-text" :style="{ transform: data.transformValueDynamic }">text</text>
          </view>
        </view>

        <view class="test-item">
          <text class="uni-subtitle-text">image 组件</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualImage}}</text>
          <view class="test-box">
            <image ref="imageRefDynamic" class="common-image" :style="{ transform: data.transformValueDynamic }" src="/static/test-image/logo.png"></image>
          </view>
        </view>
      </view>

      <view class="test-container">
        <view class="test-item">
          <text class="uni-subtitle-text">view 组件拍平</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualFlat}}</text>
          <view class="test-box">
            <view ref="viewRefDynamicFlat" class="common-image" :style="{ transform: data.transformValueDynamic }" flatten>
              <text style="font-size: 12px;">view</text>
            </view>
          </view>
        </view>

        <view class="test-item">
          <text class="uni-subtitle-text">text 组件拍平</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualTextFlat}}</text>
          <view class="test-box">
            <text ref="textRefDynamicFlat" class="common-text" :style="{ transform: data.transformValueDynamic }" flatten>text</text>
          </view>
        </view>

        <view class="test-item">
          <text class="uni-subtitle-text">image 组件拍平</text>
          <text class="uni-info">设置值: {{data.transformValueDynamic}}</text>
          <text class="uni-info">获取值: {{data.transformActualImageFlat}}</text>
          <view class="test-box">
            <image ref="imageRefDynamicFlat" class="common-image" :style="{ transform: data.transformValueDynamic }" src="/static/test-image/logo.png" flatten></image>
          </view>
        </view>
      </view>

      <view class="uni-common-mt uni-common-mb">
        <text class="uni-tips">第一个枚举值，'' (空字符串) - 空值情况</text>
        <enum-data :items="transformEnum" title="transform 枚举值" @change="radioChangeTransform" :compact="true"></enum-data>
        <input-data :defaultValue="data.transformValueDynamic" title="transform 自定义值" type="text" @confirm="inputChangeTransform"></input-data>
      </view>

      <!-- #ifndef MP-ALIPAY -->
        <text class="uni-title-text uni-common-mt uni-common-mb">native-view 组件</text>
        <view class="demo-box">
          <view class="scroll-view-item">
            <test-native-view class="scroll-view-base transform-native" style="transform: rotate(45deg);"></test-native-view>
          </view>
          <view class="scroll-view-item">
            <test-native-view class="scroll-view-base transform-native" style="transform: rotateX(30deg);"></test-native-view>
          </view>
        </view>
      <!-- #endif -->

    </view>
</template>

<script setup lang="ts">
  import { ItemType } from '@/components/enum-data/enum-data-types'

  const data = reactive({
    transformValueDynamic: 'rotate(0deg)',
    transformActual: '',
    transformActualText: '',
    transformActualImage: '',
    transformActualFlat: '',
    transformActualTextFlat: '',
    transformActualImageFlat: ''
  })
  const viewRefDynamic = ref(null as UniElement | null)
  const textRefDynamic = ref(null as UniTextElement | null)
  const imageRefDynamic = ref(null as UniImageElement | null)
  const viewRefDynamicFlat = ref(null as UniElement | null)
  const textRefDynamicFlat = ref(null as UniTextElement | null)
  const imageRefDynamicFlat = ref(null as UniImageElement | null)

  const transformEnum: ItemType[] = [
    { value: 0, name: '' },
    { value: 1, name: 'rotate(0deg)' },
    { value: 2, name: 'rotate(45deg)' },
    { value: 3, name: 'rotate(90deg)' },
    { value: 4, name: 'rotate(180deg)' },
    { value: 5, name: 'rotateX(45deg)' },
    { value: 6, name: 'rotateY(45deg)' },
    { value: 7, name: 'rotateZ(45deg)' }
  ]

  const getPropertyValues = () => {
    const actualValue = viewRefDynamic.value?.style.getPropertyValue('transform')
    console.log('actualValue',actualValue)
    data.transformActual = actualValue ?? ''
    data.transformActualFlat = viewRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualText = textRefDynamic.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualTextFlat = textRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualImage = imageRefDynamic.value?.style.getPropertyValue('transform') ?? ''
    data.transformActualImageFlat = imageRefDynamicFlat.value?.style.getPropertyValue('transform') ?? ''
  }


  const changeTransformDynamic = (value: string) => {
    console.log('value',value)
    data.transformValueDynamic = value
    viewRefDynamic.value?.style.setProperty('transform', value)
    viewRefDynamicFlat.value?.style.setProperty('transform', value)
    textRefDynamic.value?.style.setProperty('transform', value)
    textRefDynamicFlat.value?.style.setProperty('transform', value)
    imageRefDynamic.value?.style.setProperty('transform', value)
    imageRefDynamicFlat.value?.style.setProperty('transform', value)
    // 使用 nextTick 确保样式已应用后再获取值
    nextTick(() => {
      getPropertyValues()
    })
  }

  const radioChangeTransform = (index: number) => {
    const selectedItem = transformEnum.find((item): boolean => item.value === index)
    if (selectedItem != null) {
      changeTransformDynamic(selectedItem.name)
    }
  }

  const inputChangeTransform = (value: string) => {
    changeTransformDynamic(value)
  }

  onReady(() => {
    getPropertyValues()
  })

  defineExpose({
    radioChangeTransform,
    data
  })
</script>

<style>
  .pages {
    align-items: center;
  }

  .trace {
    position: absolute;
    top: 0px;
    left: 0px;
    width: 100%;
    align-items: center;
  }
  .trace-res {
    top: 0px;
    left: 0px;
    width: 100%;
    align-items: center;
  }

  .base {
    margin: 10px;
    width: 150px;
    height: 150px;
    align-items: center;
    justify-content: center;
  }
  .scroll-view-item {
    position: relative;
    width: 180px;
    height: 180px;
    margin: 10px;
    border:#ddd solid 1px;
    overflow: visible;
  }
  .scroll-view-base{
    width: 120px;
    height: 120px;
    align-items: center;
    justify-content: center;
    position: absolute;
    top: 50%;
    left: 50%;
    margin-top: -60px;
    margin-left: -60px;
  }

  .reserve {
    border: 1px dotted #588;
    background-color: #ddd;
  }

  .reserve-text {
    color: #ccc;
  }

  .text-base-box{
    width: 220px;
    height: 150px;
  }

  .image-base-box{
    width: 260px;
    height: 260px;
  }

  .image-label {
    text-align: center;
    margin-bottom: 20px;
  }

  .transform {
    border: 1px solid #00f;
    background-color: rgba(0, 255, 255, 0.5);
  }

  .demo-box {
    flex-direction: row;
    justify-content: space-around;
    margin-top: 10px;
  }

  .text-base {
    width: 150px;
    height: 50px;
    padding: 10px;
    font-size: 16px;
    background-color: rgba(0, 255, 255, 0.5);
    border: 1px solid #00f;
    text-align: center;
  }

  .image-base {
    width: 150px;
    height: 150px;
    border: 1px solid #00f;
  }

  .common-text {
    width: 50px;
    height: 50px;
    background-color: green;
    font-size: 12px;
    color: white;
  }

  .common-image {
    width: 50px;
    height: 50px;
    background-color: green;
  }

  .test-container {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    margin-top: 10px;
  }

  .test-item {
    flex: 1;
    margin: 0 5px;
  }

  .test-box {
    width: 90%;
    height: 80px;
    padding: 10px;
    background-color: gray;
  }

  .transform-native {
    background-color: #00FFFF80;
  }

</style>

```


### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/transform)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.transform)

