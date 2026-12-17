---
source: https://gitcode.com/dcloud/uni-ui-x/tree/alpha/uni_modules/uni-link-x
---

## uni-link

[issues](<https://issues.dcloud.net.cn/?mid=uni-ui-x.uni-link>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-link-x/components/uni-link>)


点击后通过内置或外部浏览器打开链接，加载 href 属性中配置的 URL

> 本 Component 是 uni ext component，需下载插件：[uni-link](https://ext.dcloud.net.cn/plugin?id=27898)


# uni-link 链接组件

## 用途和场景

uni-link 用于在页面中展示可点击的链接文字，点击后按配置在应用内置浏览器或系统外部浏览器中打开目标 URL。适合展示帮助文档、协议条款、第三方网站等需要在应用内或应用外打开网页的场景。

## 使用方式（职责分工）

组件内部负责：

- 渲染带下划线的可点击文本，内容由默认插槽决定。
- 校验 `href`，按 `target` 选择内置 `web-view` 页面或系统外部浏览器打开。
- `target="_blank"` 打开失败时按 `blank-fallback` 执行回退策略（转 `_self`、复制链接弹框、或不回退并抛出错误）。
- 打开失败时抛出 `error` 事件。

使用者负责：

- 传入 `href`，并在需要时选择 `target`（`_self` / `_blank`）与 `blank-fallback`。
- 在项目的 `pages.json` 中注册组件自带的 `link-webview` 页面（HBuilder 导入本组件时会弹框提醒）。
- 小程序平台需要将域名加入应用的域名白名单。
- 监听 `error` 事件处理打开失败。

## 基本用法

```html
<uni-link href="https://uniapp.dcloud.net.cn">uni-app x 文档</uni-link>
```

`target="_self"` 时使用 `uni_modules/uni-link-x/pages/link-webview` 页面内的 `web-view` 打开。

`target="_blank"` 时，APP 平台调用系统浏览器打开，Web 平台调用 `window.open(url, '_blank')`，小程序平台无法打开系统浏览器，会进入失败回退逻辑。

`target="_blank"` 失败时，通过 `blank-fallback` 控制回退处理策略：

1. `turn-self`（默认）：改用 `_self` 方式打开。
2. `copy-link-modal`：复制链接到剪贴板并弹框提示用户在外部浏览器中打开。
3. `none`：不回退，触发组件的 `error` 事件。

```html
<uni-link href="https://uniapp.dcloud.net.cn" target="_blank" blank-fallback="copy-link-modal">
  使用外部浏览器打开
</uni-link>
```

在 Web 平台，组件同时支持鼠标点击与键盘操作：获得焦点后可按回车或空格打开链接。

## 注意事项

- 组件内部只负责打开链接，不做跳转后的页面管理，回退策略以外的行为由使用者自行处理。
- 打开失败的常见原因：
  - 安装本组件时未在项目的 `pages.json` 中注册组件自带的内置页面（HBuilderX 导入时会弹框提醒注册）。
  - 小程序平台未将域名加入应用的域名白名单。
  - iOS 运行基座未包含 `openSchema` 插件，仅在无 Xcode 时运行会触发，正式打包不会出现。
  - APP 平台部分手机系统会弹框询问是否允许打开浏览器，用户拒绝时没有失败回调；可借助 APP 的 `onHide` 生命周期是否触发来判断系统浏览器是否真正启动。
- APP 平台依赖 `uts-openSchema`，已在 `uni_modules/uni-link-x/package.json` 中声明该依赖。



### 兼容性 <Help />
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-link&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-link&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 5.07 | 5.07 | 5.31 | 5.21 | 5.11 | 5.07 |
| VDOM |  |  |  |  |  |  |


### 属性 
| 名称 | 类型 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| href | string | "" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-link&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-link&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 链接地址，点击组件时要打开的 URL |
| target | _blank \| _self | "_self" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-link&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-link&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | 打开方式。"_self" 在当前应用内置 webview 中打开；"_blank" 在外部浏览器中打开（小程序端会复制链接提示用户外部打开） |
| blank-fallback | turn-self \| copy-link-modal \| none | "turn-self" | Web: 5.07; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=uni-link&sector=miniprogram>): 5.07; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=uni-link&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31<br/>Vapor: Android: 5.21; iOS: 5.11; HarmonyOS: 5.07<br/>VDOM: Android: ; iOS: ; HarmonyOS:  | `target="_blank"`失败时，可以通过本属性控制失败回退策略。"turn-self"使用_self方式打开；"copy-link-modal"复制链接并弹框提醒；"none"不回退，触发失败回调 |
| @error | Event |   |   |   |

#### target 的属性描述

| 合法值 |
| :- |
| _blank |
| _self |

#### blank-fallback 的属性描述

| 合法值 |
| :- |
| turn-self |
| copy-link-modal |
| none |









### 示例
示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/uni-ui/link/link.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/uni-ui/link/link.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/uni-ui/link/link

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/uni-ui/link/link

>示例
```vue
<template>
  <scroll-view class="page uni-theme-root">
    <view class="section">
      <text class="section-title">基础用法</text>
      <view class="link-block">
        <uni-link href="https://uniapp.dcloud.net.cn" @error="onError">https://uniapp.dcloud.net.cn</uni-link>
      </view>
    </view>

    <view class="section">
      <text class="section-title">自定义样式</text>
      <view class="link-block">
        <uni-link href="https://doc.dcloud.net.cn/uni-app-x/" class="custom-link" @error="onError" >
          查看 uni-app x 文档
        </uni-link>
      </view>
    </view>

    <view class="section">
      <text class="section-title">target="_self" (默认)</text>
      <view class="link-block">
        <uni-link href="https://uniapp.dcloud.net.cn" target="_self" @error="onError" >
          在内置 webview 中打开
        </uni-link>
      </view>
    </view>

    <view class="section">
      <text class="section-title">target="_blank"</text>
      <view class="link-block">
        <uni-link href="https://uniapp.dcloud.net.cn" target="_blank" @error="onError" >
          使用外部浏览器打开
        </uni-link>
      </view>
      <text class="tip-text">APP 使用 openSchema 插件，小程序回退到内置 webview 打开，Web 打开新页签</text>
    </view>

    <view class="section">
      <text class="section-title">target="_blank" 且 失败回退策略为复制URL</text>
      <view class="link-block">
        <uni-link href="https://uniapp.dcloud.net.cn" target="_blank" blankFallback="copy-link-modal" @error="onError" >
          使用外部浏览器打开
        </uni-link>
      </view>
      <text class="tip-text">使用外部浏览器打开失败时，回退为复制URL到剪贴板且弹框提示用户手动粘贴URL到浏览器</text>
    </view>

    <view class="section">
      <text class="section-title">失败示例</text>
      <view class="link-block">
        <uni-link href="" @error="onError" >
          空链接（触发 error）
        </uni-link>
      </view>
    </view>

    <view class="section">
      <text class="section-title">最近事件</text>
      <text class="log-text">{{ data.lastEvent }}</text>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
  type Data = {
    lastEvent: string
  }

  const data = reactive<Data>({
    lastEvent: '暂无事件'
  })

  function onError(message : string) {
    data.lastEvent = `error: ${message}`
    console.error(`[link] error: ${message}`)
  }

  defineExpose({
    data,
    onError
  })
</script>

<style>
  .page {
    flex: 1;
    padding: 12px;
  }

  .section {
    margin-bottom: 20px;
  }

  .section-title {
    font-size: 16px;
    color: var(--text-color, #333333);
  }

  .link-block {
    margin-top: 8px;
  }

  .tip-text {
    margin-top: 4px;
    font-size: 12px;
    color: var(--text-color, #333333);
    opacity: 0.6;
  }

  .custom-link {
    color: #007aff;
    font-size: 20px;
  }

  .log-text {
    margin-top: 8px;
    font-size: 13px;
    color: #007aff;
  }
</style>

```

:::


