# iOS平台云端打包生成符号表（dSYM）文件

> HBuilder5.41 及以上版本支持生成 iOS 符号表（dSYM）文件

## 什么是符号表

符号表是程序内存地址与源码文件名、函数名称、行号之间的映射表。

应用正式发布后，可执行文件通常不再包含完整的调试信息。应用发生原生崩溃（Crash）时，崩溃日志中的部分调用栈可能只有内存地址。使用与应用匹配的符号表，可以将这些地址解析为函数名称及可用的源码位置，帮助定位问题。

## 什么是 dSYM 文件

dSYM 是 iOS 平台保存调试符号的文件包，包含可执行文件对应的函数名称、源码文件名、行号等信息。uni-app x项目云端打包后会将所有 dSYM 文件归档压缩为 zip 文件。

![zip 归档中的 dSYM 文件](https://web-ext-storage.dcloud.net.cn/doc/tutorial/app/ios-dsyms.png)

>其中 `.app.dSYM` 为 主应用 的符号表文件，`.framework.dSYM` 为 uts插件 的符号表文件。

dSYM 文件包的内部结构如下：

![dSYM 文件包的内部结构](https://web-ext-storage.dcloud.net.cn/doc/tutorial/app/ios-dsym-detail.png)

## dSYM 文件的用途

应用发布上线后，可以收集设备上的崩溃日志，并通过 Xcode 等工具结合 dSYM 文件进行符号化，分析崩溃时的原生调用栈。

如果使用的统计或崩溃分析平台支持 iOS 崩溃采集，还需要按照该平台的要求上传相应的 dSYM 文件，才能在平台中查看符号化后的调用栈。

uni-app x 蒸汽模式的页面逻辑使用 JS 驱动，dSYM 仅用于`uts插件`生成的原生代码的崩溃符号化，排查问题时，需要根据日志判断异常发生在原生层还是页面逻辑中，页面逻辑中的异常需要通过[sourcemap](https://uniapp.dcloud.net.cn/uni-stat-v2.html#create-sourcemap)排查。

## 云端打包时生成符号表

在 HBuilderX 中打开 uni-app x 项目，通过 "发行" -> "App-Android/iOS云端打包" 打开 `App打包` 界面，切换到 "iOS" 平台，勾选 **生成iOS符号表（dsym）文件**，然后提交云端打包。

![云端打包勾选生成iOS符号表（dsym）文件](https://web-ext-storage.dcloud.net.cn/doc/tutorial/app/ios-dsyms-config.png)


云端打包成功后会在HBuilderX控制台输出 dsym 文件下载地址：

![下载iOS符号表（dsym）文件](https://web-ext-storage.dcloud.net.cn/doc/tutorial/app/ios-dsyms-download.png)


## 注意事项

- 生成 dSYM 文件需要消耗云端打包 CDN 资源，此功能需单独计费。
- dSYM 文件下载地址有效期为两天，过期后文件自动删除，无法恢复。打包完成后请尽快下载并在本地备份。
- 符号表必须与发生崩溃的可执行文件匹配。判断是否匹配应核对 UUID，不能仅依据应用名称或版本号；重新打包后应保存本次生成的符号表。
- 应用中使用uts插件时，会将uts插件编译为独立的动态库，每个动态库会对应一个dSYM文件。分析某个uts插件的崩溃时，需要其编译为动态库对应的符号表；具体可以还原的信息取决于对应二进制文件的调试符号。

