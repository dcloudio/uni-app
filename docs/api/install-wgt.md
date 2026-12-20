## uni.installWgt(options) @installwgt

[issues](<https://issues.dcloud.net.cn/?mid=api.base.installWgt>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-install-wgt>)


安装wgt包

wgt，是 uni-app x 蒸汽模式的前端资源包。包括uvue、脚本、静态资源。不包括原生插件。

通过在线下载和安装wgt，可以实现相同appid应用的资源动态替换，实现线上热更新。

而wgtu，则是对wgt的差量。2个版本的wgt文件，可能高版本只多了一张图片，那么通过wgtu方式，可以差量的仅下发一张新图片，从而更快、更省流量的完成热更新。

不管安装 wgt 还是 wgtu，均使用本api，即 uni.installWgt同时支持`wgt`和`wgtu`。(wgtu需HBuilder 5.41+支持)

wgt热更新后，运行性能不变。由于 uni-app x 蒸汽模式的渲染性能本就超过原生，也就是意味着业内首次出现动态化方案的渲染性能超过了原生。[详见评测](../app-vapor.md)

uni-app 的 wgt 是zip格式。uni-app x 的 wgt 是压缩率和解压速度更优秀的zstd格式。可以大幅降低热更新带来的cdn成本。

在HBuilder 5.31+ 中对 uni-app x 项目点发行，可看到生成wgt的菜单。由于条件编译的存在，uni-app x 不同平台的 wgt 包是不同的。

推荐使用 [uni升级中心](https://doc.dcloud.net.cn/uniCloud/upgrade-center.html) 进行 wgt 发布与更新，它拥有众多优势：
- 成熟、现成的云端一体升级系统，免去数十工作日的成本
- 丰富的更新策略：整包更新、热更新，强制更新、静默更新、灰度更新...
- 更安全：通过sha256验签，防止网络劫持造成的安全隐患
- 更高性能：客户端的下载、验签、安装全部在独立子线程，不影响前台应用
- cdn成本更低

### installWgt 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=installWgt&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=installWgt&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 5.31 | 5.31 | ArkTS: <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a><br/>JSVM: 5.41 |
| VDOM |  |  |  | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |


### 参数 

| 名称 | 类型 | 必填 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| options | **InstallWgtOptions** | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/doc/search?q=installWgt&sector=miniprogram>): x; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=installWgt&pageIndex=1&pageSize=10&source=doc_top&type=all>): x | 参数 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| filePath | string | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: x<br/>Vapor: Android: 5.31; iOS: 5.31<br/>VDOM: Android: x; iOS: x | 应用资源文件（wgt）路径 |
| ignoreVersion | boolean | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: x<br/>Vapor: Android: 5.31; iOS: 5.31<br/>VDOM: Android: x; iOS: x | 忽略 WGT version.name 高低校验，默认值为 false。<br/>为 false 时，完整包必须高于当前版本，差量包必须等于或高于当前版本。<br/>compilerRuleVersion 与差量 WGT 的 baseVersion 仍会校验。 |
| success | (result: InstallWgtSuccess) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: x<br/>Vapor: Android: 5.31; iOS: 5.31<br/>VDOM: Android: x; iOS: x | 应用资源文件安装成功回调 |
| fail | (result: [InstallWgtFail](#installwgtfail-values)) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: x<br/>Vapor: Android: 5.31; iOS: 5.31<br/>VDOM: Android: x; iOS: x | 应用资源文件安装失败回调 |
| complete | (result: any) => void | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: x<br/>Vapor: Android: 5.31; iOS: 5.31<br/>VDOM: Android: x; iOS: x | 应用资源文件安装完成回调 | 

#### InstallWgtFail 的属性值 @installwgtfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; HarmonyOS: x<br/>Vapor: Android: 5.31; iOS: 5.31<br/>VDOM: Android: x; iOS: x | 安装应用错误码 |
| errSubject | string | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 统一错误主题（模块）名称 |
| data | any | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x |  |

#### errCode 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 103600 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 安装应用成功 |
| 103602 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | staging 目录操作失败。 |
| 103603 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | WGT 资源目录结构不合法。 |
| 103604 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | WGT 资源放置到正式目录失败。 |
| 103605 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | WGT 资源安装失败。 |
| 103606 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | Zstandard 解压失败。 |
| 103607 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | ZIP 解压失败。 |
| 103608 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | manifest 文件缺失。 |
| 103609 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | WGT 必需启动资源缺失。 |
| 103610 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | manifest 字段不合法。 |
| 103611 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 完整 WGT 版本低于或等于 Runtime 版本，或差量 WGT 目标版本低于当前版本。 |
| 103612 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 内部错误。 |
| 103613 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | manifest JSON 解析失败。 |
| 103614 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | WGT manifest appId 与 Runtime appId 不一致。 |
| 103615 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | WGT 要求的最低 Runtime 版本高于当前 Runtime 版本。 |
| 103617 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | manifest 缺少 uni-app-x.minRuntimeVersion。 |
| 103618 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | manifest 缺少 uni-app-x.compilerRuleVersion。 |
| 103619 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | WGT 与 Runtime 的 compilerRuleVersion 不一致。 |
| 103620 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | app-wgtu 缺少 baseVersion。 |
| 103621 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | app-wgtu 字段不合法。 |
| 103622 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 差量升级基准版本与当前 WGT 版本不一致。 |
| 103623 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 差量升级时 copy 当前 WGT 资源失败。 |
| 103624 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | 差量 WGT 资源合并失败。 |
| 1030601 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x | filePath 参数为空或对应文件不存在。 |






### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/install-wgt/install-wgt.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/install-wgt/install-wgt.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/install-wgt/install-wgt
```uvue
<template>
  <view style="margin:12px">
    <page-head title="安装应用资源"></page-head>
    <page-intro content="本页演示 uni.installWgt 安装应用资源的错误示例：点击更新资源按钮后因为传递资源路径不存在而报错。仅蒸汽模式支持"></page-intro>
    <!-- #ifdef VUE3-VAPOR && (APP-ANDROID || APP-IOS) -->
    <button class="button" type="primary" @click="update">升级wgt</button>
    <!-- #endif -->
  </view>
</template>

<script setup lang="ts">

  // #ifdef VUE3-VAPOR && (APP-ANDROID || APP-IOS)
  function update() {
    uni.installWgt({
      filePath: "/static/__UNI__HelloUniAppX.wgt",
      success: (res) => {
        console.log(res);
      },
      fail: (error) => {
        console.log(error);
        uni.showToast({
          title: error.errMsg,
          icon: 'error'
        })
      },
      complete: (res) => {
        console.log(res);
      }
    })
  }
  // #endif

</script>

<style>
  .button {
    margin-bottom: 4px;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
</style>

```
:::

## 热更新与应用商店

应用商店可以接受热更新用于修复紧急bug、运营活动调整、部分功能升级。几乎所有大厂App也都有动态化方案。

但应用商店也有底限：
1. 热更新不能用于改变应用性质，不能用于动态添加违法违规内容，不能用于绕过Apple的iap分成等类似影响应用商店权益的行为。
2. 确保提交给应用商店审核的包是最新包，不能在审核期间热更新。

额外建议：当开发者发布了热更新后，也应该及时提交应用商店，避免应用刚下载就立即弹升级提示。可以使用[uni多商店上传](https://doc.dcloud.net.cn/uni-app-x/uni-publish/intro.html)，来批量提交应用商店。

## 使用流程

通过wgt包在线升级应用操作流程：
- 更新版本号： manifest中修改应用版本名称（versionName），要求大于线上已发布的版本名称
- 生成wgt升级包： 在 HBuilder 中点击菜单 “发行” -> “App-制作wgt包” 导出wgt包
- 检测版本更新： 客户端通过 [uni.getAppBaseInfo.appWgtVersion](./get-app-base-info.md) 获取应用资源版本号，与服务器最新版本对比
- 下载wgt包： 检测到新版本后，通过 [uni.downloadFile](./download-file.md) 从服务器下载wgt包
- 安装与重启： 调用 `uni.installWgt` 安装wgt包，在安装成功的回调中调用 [getApp().restart](./get-app.md#restart) 重启应用使更新生效

**推荐方案：** 建议直接使用 [升级中心](https://doc.dcloud.net.cn/uniCloud/upgrade-center.html) 进行 wgt 发布与更新，可大幅降低开发和测试成本。

## wgt资源与原生底座的匹配

wgt热更新，只能更新前端资源，不能热更新原生底座的原生模块，不能热更新manifest相关内容。需注意前端代码与原生底座的匹配性。

对于蒸汽模式字节码资源，`uni.installWgt` 会自动校验 wgt 与应用基座的 `compilerRuleVersion`，版本不一致时安装失败。HBuilderX 与编译规则版本的对应关系详见[编译规则版本](../app-vapor.md#compiler-rule-version)。

举例，初始的原生包中，未包含map地图模块。如果基于该原生包安装新wgt包，新wgt包中的代码引用了map组件，那么该这部分代码在运行时会报错。

打包时，HBuilder控制台会列出当前打包了哪些模块，默认是根据当前代码使用的模块来摇树决定的。如果要额外添加某些模块，需要在manifest中手动配置，配置后需重新打包才能生效。[详见](../collocation/manifest-modules.md#manual)

开发者可以提前预置一些暂时未使用的模块。也可以在遇到需要更新原生模块的时候，请求用户升级完整包（可以在热更新的时候，也可以在报缺少模块错误的时候）。

## wgtu (wgt包的差量更新)

**HBuilder 5.41+**:  app 平台支持 `wgtu`，复用 `uni.installWgt` 方法。

wgtu (wgt包的差量更新是指)：以某个已发布的前端资源（wgt）版本为基准，仅通过更新发生变化的前端资源（wgt）文件，将前端资源（wgt）升级到目标版本。

与包含全部前端资源的完整 wgt 包相比，**差量包只需包含新增或修改的文件、完整的 `manifest.json`，并在其中声明需要删除的文件**。安装时，应用会保留基准版本中未发生变化的文件，添加新增文件、替换修改文件，并删除指定文件，完成资源升级。

当版本间变化的文件较少时，差量包可以显著减小更新包体积，减少下载流量和等待时间。

wgt差量包需满足以下规则：

### wgt差量包规则

- 必须包含目标版本完整的 `manifest.json` 文件。
- 在 `manifest.json` 中添加 `app-wgtu` 字段，用于描述差量更新信息。
- 当 `manifest.json` 中存在 `app-wgtu` 字段时，该包会被识别为差量包。

以下示例仅展示 `app-wgtu` 字段，实际差量包中仍需保留完整的 `manifest.json` 内容：

```json
{
  "app-wgtu": {
    "baseVersion": "1.1",
    "deleteFiles": [
      "/static/logo.png",
      "/bytes/GenPagesAPIDialogPageNextPageSharedData.cpp.bytes"
    ]
  }
}
```

请注意：上面示例json中的字段是 `app-wgtu` 的完整字段，配置时只需要关心 `baseVersion` 和 `deleteFiles`。其他场景如增加文件，或者改变文件时，增加或者变化的文件会出现在 wgt 包中，因此无需配置。

### 字段说明

**`baseVersion`**

差量包所基于的版本名称，必填。

此字段必须与应用当前使用的资源包 `manifest.json` 中的 `versionName` 完全一致。如果字段缺失或版本不一致，差量更新将失败。

例如，`baseVersion` 为 `"1.1"` 时，该差量包只能用于升级当前资源版本为 `"1.1"` 的应用。

**`deleteFiles`**

升级时需要删除的文件列表。每个路径均相对于应用资源根目录。

例如，`"/static/logo.png"` 表示删除应用资源根目录下 `static` 文件夹中的 `logo.png` 文件。


## tips

- **真机运行环境：** 调用 `uni.installWgt` 成功后会直接替换当前运行资源。为了避免出现资源不同步，必须在安装成功的回调中调用 `getApp().restart()` 重启应用或手动关闭重新打开应用。
- **正式包环境：** 调用 `uni.installWgt` 成功后不会直接替换当前应用资源，新资源仅在重启应用或主动调用 `getApp().restart()` 后生效，不会影响当前正在运行的版本。
- **测试建议：** wgt包升级测试务必在打包后的正式包环境中进行，不建议仅凭真机运行环境测试。
- **HBuilder 5.38+**:  Android 平台开始支持 armeabi-v7a




## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

