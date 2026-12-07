## transform



CSS transform 属性允许你旋转，缩放，倾斜或平移给定元素。这是通过修改 CSS 视觉格式化模型的坐标空间来实现的。


### uni-app x 兼容性 <Help />
Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61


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
| rotate(<angle>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 旋转元素以给定的角度（angle） |
| rotateX(<angle>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 绕 X 轴旋转元素以给定的角度（angle） |
| rotateY(<angle>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 绕 Y 轴旋转元素以给定的角度（angle） |
| rotateZ(<angle>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 绕 Z 轴旋转元素以给定的角度（angle） |
| scale(<number> <number>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 缩放元素的尺寸，水平和垂直方向分别使用给定的比例（number） |
| scaleX(<number>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 水平方向缩放元素的尺寸，使用给定的比例（number） |
| scaleY(<number>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 垂直方向缩放元素的尺寸，使用给定的比例（number） |
| translate(<length/percentage> <length/percentage>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 沿 X 和 Y 轴移动元素，水平和垂直方向分别使用给定的距离或百分比 |
| translateX(<length/percentage>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 沿 X 轴移动元素，使用给定的距离或百分比 |
| translateY(<length/percentage>) | Web: 4.0; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 沿 Y 轴移动元素，使用给定的距离或百分比 |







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

<!-- EXAMPLEJSON.transform.translate: 未找到映射 transform -->

<!-- EXAMPLEJSON.transform.scale: 未找到映射 transform -->

<!-- EXAMPLEJSON.transform.rotate: 未找到映射 transform -->


### 参见
- [MDN Reference](https://developer.mozilla.org/docs/Web/CSS/transform)
- [相关 Bug](https://issues.dcloud.net.cn/?mid=css.properties.transform)

