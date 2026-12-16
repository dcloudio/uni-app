# Android平台云端打包开启 R8 混淆与优化

> HBuilder5.41 及以上版本 uni-app x 蒸汽模式项目支持开启 R8 混淆与优化

**开启 R8 混淆与优化后可减少安装包体积约 3.5~8M （应用使用的模块差异会影响减少的包体积）**

## 什么是 R8

R8 是 Android 构建工具中的代码压缩、优化和混淆工具，可以移除未使用的代码、优化代码，并缩短类名、方法名和字段名，有助于减小安装包体积，增加原生代码的阅读难度。

开启此功能相当于在 Android 原生工程的 `build.gradle` 中设置：

```groovy
minifyEnabled true
```

R8 处理的是 Android 原生代码，包括 uts 插件编译生成的代码及其依赖的原生库。uni-app x 蒸汽模式的页面逻辑使用 JS 驱动，页面中的代码不属于 R8 的处理范围。

## 云端打包开启 R8 混淆与优化

在 HBuilderX 中打开 uni-app x 蒸汽模式项目，通过 **发行 → App-Android/iOS云端打包** 打开 **App打包** 界面，切换到 **Android** 平台，勾选 **开启 R8 混淆与优化**，然后提交云端打包。

![云端打包勾选开启 R8 混淆与优化](https://web-ext-storage.dcloud.net.cn/doc/tutorial/app/android-r8-config.png)


## 应用适配 R8 混淆与优化

R8 会分析代码的调用关系。通过反射、JNI 等方式访问的类、方法或字段，可能无法被静态分析识别，导致被移除或重命名。此类代码需要配置混淆保留规则，避免开启混淆后出现类找不到、方法找不到等运行异常。

混淆保留规则使用 [ProGuard规则语法](https://developer.android.com/topic/performance/app-optimization/add-keep-rules)。应根据 uts 插件实现及其依赖的原生 SDK 文档，保留需要的类、方法、字段和属性。

### uts 插件配置混淆保留规则@utsr8

在 uts 插件中添加 `utssdk/app-android/proguard-rules.pro` 文件，并在其中配置混淆保留规则。例如，项目中的 uni_modules 插件目录结构如下：

```text
uni_modules/
└── 插件目录/
    └── utssdk/
        └── app-android/
            └── proguard-rules.pro
```

以下示例保留指定类及其全部成员，实际使用时需将类名替换为插件中需要保留的完整类名：

```proguard
-keep class com.example.sdk.ReflectEntry { *; }
```

如果插件依赖第三方 SDK，还需要按该 SDK 的要求补充混淆规则。

### 应用全局配置混淆保留规则

如果使用的 uts 插件无法修改源码，例如使用插件市场中的付费 uts 插件，可以在uni-app x项目下添加 `nativeResources/android/proguard-rules.pro` 文件，在其中配置所需的混淆保留规则：

```text
uni-app x项目根目录/
└── nativeResources/
    └── android/
        └── proguard-rules.pro
```

该文件用于配置应用级的混淆保留规则。插件所需的混淆规则建议由插件作者维护，便于随 uts 插件一同分发和更新。


## 生成 Java/Kotlin 混淆映射表（mapping.txt）文件@mapping

> HBuilder5.41 及以上版本 uni-app x 蒸汽模式项目支持生成 Java/Kotlin 混淆映射表（mapping.txt）文件

`mapping.txt` 记录 Java/Kotlin 代码混淆前后的类名、方法名等映射关系。应用发生异常时，可以使用与安装包对应的映射表，通过 Retrace 等工具还原混淆后的堆栈，帮助定位问题。使用崩溃分析平台时，可按照平台要求上传该文件。

### 云端打包生成 ava/Kotlin 混淆映射表文件

在 HBuilderX 的 **App打包** 界面切换到 **Android** 平台，先勾选 **开启 R8 混淆与优化**，再勾选 **生成 Java/Kotlin 混淆映射表（mapping.txt）文件**，然后提交云端打包。

![云端打包勾选生成 Java/Kotlin 混淆映射表（mapping.txt）文件](https://web-ext-storage.dcloud.net.cn/doc/tutorial/app/android-r8-mapping.png)

**仅在开启 R8 混淆与优化后，App打包界面才提供生成映射表的配置项。**

云端打包成功后会在HBuilderX控制台输出 dsym 文件下载地址：

![下载 Java/Kotlin 混淆映射表（mapping.txt）文件](https://web-ext-storage.dcloud.net.cn/doc/tutorial/app/android-r8-mapping-download.png)

请将映射表与本次打包生成的安装包一起保存。不同构建的混淆结果可能不同，分析异常时应使用对应构建的映射表，不能仅根据应用名称或版本号选择文件。


## 注意事项

- 开启 R8 混淆与优化后应使用云端打包生成的安装包进行验证，重点测试 uts 插件、第三方 SDK，以及涉及反射、JNI、序列化和反序列化的功能。
- 如果仅在 `开启 R8 混淆与优化` 后出现异常，可临时关闭 `开启 R8 混淆与优化` 对比验证，再根据异常日志补充相应的保留规则，重新打包测试。
- 保留规则应尽量限定到实际需要的范围。保留所有类和成员会降低代码压缩、优化及混淆的效果。
- R8 混淆与原生 `res` 资源文件名称优化是不同的配置，资源优化配置见 [enableResourceOptimizations](../collocation/manifest-android.md#enableresourceoptimizations)。
