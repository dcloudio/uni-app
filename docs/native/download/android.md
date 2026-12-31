# uni-app x Android原生SDK

## 说明

- 从HBuilderX 4.81-alpha版开始，为了适配Kotlin版本，对gradle插件做了升级，升级SDK时需要替换原有插件。插件配置及说明参考[文档](../use/android.md#gradleplugin)。

注意：蒸汽模式的离线sdk需 uni-app x 5.25+

## 正式版

### 5.39.2026120809

**[原生SDK(蒸汽模式)下载地址](https://web-ext-storage.dcloud.net.cn/uni-app-x/sdk/Android-Vapor/Android-uni-app-x-vapor-SDK@101617-5.39.zip)**

**[原生SDK(VDOM模式)下载地址](https://web-ext-storage.dcloud.net.cn/uni-app-x/sdk/Android/Android-uni-app-x-SDK@15255-5.39.zip)**

* 更新uni-app离线打包支持，需使用HBuilderX（5.39.2026120809）版本生成本地打包App资源。
- 蒸汽模式 修复 API uni.chooseImage 同意相册权限时，选择图片界面可能为空 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=35611)
- 蒸汽模式 修复 CSS box-shadow 应用切换到后台再打开导致阴影消失 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=35525)

**[历史版本](https://pan.baidu.com/s/1M6XHzokpQYJqfICTzjuQ_g?pwd=93yh)**
 
**[历史版本更新日志](https://download1.dcloud.net.cn/hbuilderx/changelog/5.39.2026120809.html)**

## alpha版

### 5.42.2026123009-alpha

**[原生SDK(蒸汽模式)下载地址](https://web-ext-storage.dcloud.net.cn/uni-app-x/sdk/Android-Vapor/Android-uni-app-x-vapor-SDK@101760-5.42.zip)**

**[原生SDK(VDOM模式)下载地址](https://web-ext-storage.dcloud.net.cn/uni-app-x/sdk/Android/Android-uni-app-x-SDK@15292-5.42.zip)**

* 更新uni-app离线打包支持，需使用HBuilderX（5.42.2026123009-alpha）版本生成本地打包App资源。
- 新增 组件 picker 优化默认样式、禁用态及弹出层布局 [文档](https://doc.dcloud.net.cn/uni-app-x/component/picker.html) [https://issues.dcloud.net.cn/pages/issues/detail?id=36650](https://issues.dcloud.net.cn/pages/issues/detail?id=36650)
- 蒸汽模式 修复 组件 waterflow 外层容器 display 从 none 更新为 flex 后滚动会导致 flow-item 互相重叠、被裁、整格空白 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36521)
- 蒸汽模式 修复 CSS animation 动画播放完成后重置不复位，且会污染后续动画 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36525)
- 蒸汽模式 修复 CSS animation 关键帧动画反复执行可能出现闪白 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36687)
- 蒸汽模式 修复 5.41版本引发的 组件 text 包含文本组件的页面退出后偶发内存泄漏 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36695)
- 蒸汽模式 修复 5.41版本引发的 组件 input 、textarea 设置为自动获取焦点时，打开页面无法调整到可视区域 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36647)
- 蒸汽模式 修复 5.41版本引发的 组件 list-view 频繁更新列表项时概率出现崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36815)
- 蒸汽模式 修复 5.38版本引发的 组件 input dialogPage 中 input 获取焦点后可能被软键盘遮挡 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36766)
- 蒸汽模式 修复 组件 scroll-view 设置外阴影后内容刚好填满视口时误判为可滚动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36580)
- 蒸汽模式 修复 组件 input 、textarea 设置 confirm-hold 为 true 后点击软键盘的`确认`按钮仍然收起软键盘 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36649)
- 蒸汽模式 修复 组件 text 子 text 通过 class 设置 background-color 样式不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36705)
- 蒸汽模式 修复 组件 video 全屏子组件触摸事件可能不触发 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36706)
- 蒸汽模式 修复 API locationChange 部分设备使用`系统定位`在特定条件（如室内）位置变化或错误回调都不触发 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36610)
- 蒸汽模式 修复 5.41版本引发的 CSS color 连续更新导致布局渲染延迟 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36616)
- 蒸汽模式 修复 5.41版本引发的 CSS transform 动画渲染丢帧 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36619)
- 蒸汽模式 修复 发行 uvue页面使用的原生 Activity 的 android:configChanges 属性未配置 navigation [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=36472)


**[历史版本](https://pan.baidu.com/s/1OXvFjfGW6zDAyzTZGpY7hQ?pwd=aa2c)**
 
**[历史版本更新日志](https://download1.dcloud.net.cn/hbuilderx/changelog/5.42.2026123009-alpha.html)**