# harmony开发指南

uni-app x 从4.61+起支持纯血鸿蒙，即Harmony next。

## 不同版本运行时说明

**VDOM版**

- 页面脚本运行在ArkTS引擎内。
- uni-app运行时真实包名为`@dcloudio/uni-app-x-runtime`。仅在UTS插件混编的ETS代码内会用到此包名，uts文件内请使用`@dcloudio/uni-runtime`，编译器会自动替换。

**蒸汽模式ArkTS运行时版**

- 页面脚本运行在ArkTS引擎内。
- uni-app运行时真实包名为`@dcloudio/uni-app-x-vapor-runtime`。仅在UTS插件混编的ETS代码内会用到此包名，uts文件内请使用`@dcloudio/uni-runtime`，编译器会自动替换。

**蒸汽模式JSVM运行时版**

> 新增于 HBuilderX 5.41

- 页面脚本运行在JSVM内，和UTS插件在不同环境，页面调用UTS插件时需要经过通道转化。
- 由于页面脚本通过JSVM运行，支持页面脚本热更新。
- uni-app运行时真实包名为`@dcloudio/uni-app-x-vapor-runtime-jsvm`。仅在UTS插件混编的ETS代码内会用到此包名，uts文件内请使用`@dcloudio/uni-runtime`，编译器会自动替换。

## 蒸汽模式JSVM运行时版注意事项@vapor-jsvm

- UTS插件内不可使用vue相关能力
- 页面、组件内不可引用鸿蒙的包名，也不可使用UTSHarmony这种只提供给ArkTS环境的能力。
- 条件编译支持 `APP-HARMONY-JSVM` 用于区分 JSVM 运行时（HBuilderX 5.41+），`APP-HARMONY` 同时命中 ArkTS 和 JSVM 两种运行时。
- 在 JSVM 运行时中使用 uasm 插件时，需要通过 uni-gyp 以 `--runtime=dual` 构建 ArkTS / JSVM 双运行时库；JSVM 下的 Node-API 兼容层只支持部分接口，已有插件需按兼容范围适配，详见 [uasm 插件](https://doc.dcloud.net.cn/uni-app-x/plugin/uasm-plugin.html) 和 [uni-gyp](https://doc.dcloud.net.cn/uni-app-x/plugin/uni-gyp.html)。

## 开发环境要求

- HBuilderX 4.61+
- 鸿蒙电脑端开发工具DevEco Studio BuildVersion 5.0.7.210+
- 鸿蒙手机系统 API版本 14+

鸿蒙的API版本类似于Android的API Level。鸿蒙的API版本在手机设置 - 关于本机 中，可找到`API版本`，比如`5.0.2（14）`，这个14即是API版本。

在[uni.getDeviceInfo](../api/get-device-info.md)中也可以通过属性`osHarmonySDKAPIVersion`获取API版本。

## 运行和发行注意
uni-app x编译到鸿蒙运行在ArkTS引擎上，ArkTS在老版鸿蒙的ide deveco中没有热刷新。每次改动代码，需要重新build包、签名、安装新包到手机。但从2025年末起arkts自身支持了开发期间热刷新。

所以uts的运行，需要在本地安装鸿蒙deveco，本地直接编译出包。既然本地可以出包，那么鸿蒙就没有做云打包。这也是和Android和iOS的云打包的区别。

HBuilderX自身提供了运行、日志、debug、发行、调试证书申请等全套功能，开发者安装deveco后，可以做到不启动deveco，在HBuilderX中完成所有开发。

详细的运行教程[另见](https://uniapp.dcloud.net.cn/tutorial/harmony/runbuild.html)

### 证书和权限

鸿蒙的证书和权限体系较复杂，和iOS类似。开发者需要在鸿蒙开发者官网仔细了解其证书和权限体系。

如果运行到模拟器，是不需要证书的。

运行到真机时，需要使用调试证书对应用进行签名后才能在指定的开发设备安装。

证书中绑定了权限，如果变更权限，需要更新证书。调试证书还绑定了开发设备。

对于不涉及受限权限的情况，在HBuilderX的运行界面中可以自助申请调试证书。

鸿蒙的权限配置在harmony-config目录下，需要自行参考鸿蒙文档配置。且不支持根据使用的模块自动打包权限。比如使用了定位API，打包时并不会自动带上定位权限。需要自行配置好权限后再打包。

### 调试

鸿蒙平台支持断点调试，不管是uvue、uts，还是混编的ets，都可以断点，详见[鸿蒙Debug](https://uniapp.dcloud.net.cn/tutorial/debug/uni-uts-debug-harmony.html)

uni-app x项目的unpackage目录下的app-harmony下有编译后的鸿蒙原生工程。将该工程拖入鸿蒙的deveco中，可使用deveco的一些能力。比如内存泄漏分析工具。

ArkTS的内存垃圾回收和V8等不同，可以通过deveco提供的工具来分析泄漏点。

## 企业应用的内部分发@internal-test

在应用内测和企业应用场景，有时候需要绕过华为应用商店，直接向部分特定的手机设备分发安装包。
此时可以从 AppGallery Connect 申请**内部测试**证书，并通过 HBuilderX 的调试运行操作得到 .hap 运行包，
然后再编写相关的分发描述文件上传到自己的服务器供手机用户下载安装。

具体操作过程可以参考 ASK 社区文章 [鸿蒙企业应用内部分发打包教程](https://ask.dcloud.net.cn/article/42052)

## 开发注意
	
- 鸿蒙编译工具会在编译本地库时给编译产物的目录加上一串hash值，但windows上最长的文件路径不能超过255个字符。如果开发者的项目路径字符串较长、uni_modules的目录名称较长，再加上鸿蒙deveco编译器加上的hash，就会触发windows文件路径长度限制，导致编译失败。所以windows上的uni-app x项目路径尽量要短，比如`c:\dev\app1`，`uni_modules`的目录名称也要短一些。
- 暂未发布小程序SDK
- 使用 uni.loadFontFace 后需要更新设置字体内容才能使字体生效
- 鸿蒙原生应用的单位有逻辑像素和物理像素之分，分别是vp和px。这里的px是物理像素，而web的px是逻辑像素。同名但不同义。不过在uni-app x的css样式中，仍然使用习惯的px即可，它是逻辑像素，css里写的px编译到鸿蒙会自动变成vp（鸿蒙里的逻辑像素）。鸿蒙开发默认也是vp逻辑像素。鸿蒙原生单位文档[详见](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ts-pixel-units?ha_source=Dcloud&ha_sourceId=89000448)
- 鸿蒙平台 uts 插件内暂不支持使用uniCloud。页面中可以正常使用uniCloud。
- 在运行 HBuilderX 内置的 hello uni-app x 项目运行报错 `运行所需的权限没有签名授权`，是因为演示项目使用到了需要审批的 ACL 权限。解决方案：搜索 `ohos.permission.READ_PASTEBOARD` 将其注释掉，此时项目可以正常运行，同时剪切板的 api 测试页面将不生效。

## 插件扩展

对于uni自带API不满足需求时，可在uts插件中自由调用ArkTS的原生API或SDK，可以在uts里调用，也可以使用ets混编。
- [uts插件综述文档](../plugin/uts-plugin.md)
- [鸿蒙uts插件文档](../plugin/uts-for-harmony.md)
- [uts插件混编文档](../plugin/uts-plugin-hybrid.md#harmonyos平台)
- [uts标准模式组件文档](../plugin/uts-component-vue.md)
