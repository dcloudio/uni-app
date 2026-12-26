## 概述  
16K，是指C语言等可操作内存的语言使用内存的规范，对齐16K可以提升C代码的运行性能。只有so库涉及。如果使用js、java，不涉及16K问题。

Google Play 的政策要求：  
自 2025 年 11 月 1 日起，提交到 Google Play 且以 Android15（API 级别 35）及更高版本的设备为目标平台的所有新应用和现有应用更新都必须支持 16KB 的页面大小。  
[详情](https://android-developers.googleblog.com/2025/05/prepare-play-apps-for-devices-with-16kb-page-size.html)。

> HBuilder 4.81+，DCloud的自研so库已适配支持 16KB 内存页面大小
> HBuilder 5.31+，DCloud内置组件和API依赖的三方SDK统一升级，仅剩余直播和部分广告渠道的so库还未适配 16KB 。在必要时可去除相关模块。

但是，某些三方sdk的so库未适配16K，见下。

**注意**  ：
Android17+，默认会开启16KB兼容性检测，如果应用中包含未适配支持 16KB 的 so 库，在启动时会弹出 `Android 应用兼容性` 提示框。  
提示内容为：“此应用不符合 16KB 对齐要求。ELF文件对齐检查失败。”。
虽然这个列表中也会出现 DCloud的自有so库，但其实是因为三方sdk不支持16KB导致打包时被降级了。
如去掉不支持16KB的三方sdk再打包，可以正常通过16K校验，不再弹框报警。


## 不支持 16KB 的模块  
虽然 uni-app x 核心功能模块已适配支持 16KB 内存页面大小，但部分涉及三方 SDK 的so库仍未完全适配支持。  

以下列出三方sdk清单，开发者可根据需要，去除这些sdk再打包。有些三方sdk已经不再维护，开发者可在插件市场寻求替代方案或自行使用uni-agent开发相关插件。

### [live-pusher 组件](../component/live-pusher.md)
`uni-live-pusher`模块是由 DCloud 的合作伙伴七牛提供并实现 live-pusher 组件相关功能，此模块依赖七牛的多媒体SDK，但该 SDK 目前未适配支持 16KB 内存页面大小。  
建议应用用于提交 Google Play 时不要使用此功能。  

涉及的so库文件列表：
- `libpldroid_mmprocessing.so`
- `libpldroid_streaming_aac_encoder.so`
- `libpldroid_streaming_amix.so`
- `libpldroid_streaming_core.so`
- `libpldroid_streaming_h264_encoder.so`
- `libpldroid_streaming_puic.so`
- `libpldroid_streaming_srt.so`


### [live-player 组件](../component/live-player.md)
`uni-live-player`模块是由 DCloud 的合作伙伴七牛提供并实现 live-player 组件相关功能，此模块依赖七牛的多媒体SDK，但该 SDK 目前未适配支持 16KB 内存页面大小。  
建议应用用于提交 Google Play 时不要使用此功能。  

涉及的so库文件列表：
- `libavcodec.so`
- `libavformat.so`
- `libavutil.so`
- `libcrypto.1.1.so`
- `libcurl.so`
- `libqplayer2-core.so`
- `libsoundtouch.so`
- `libsrt.so`
- `libssl.1.1.so`
- `libswresample.so`
- `libyuv.so`
- `libpldroid_streaming_srt.so`


### [uni-ad](https://uniapp.dcloud.net.cn/uni-ad/)
`uni-ad`国内广告渠道SDK 仅支持国内环境，建议应用用于提交 Google Play 时不要使用国内广告渠道 SDK。  

以下为未适配支持 16KB 内存页面大小的广告渠道，及其so库文件列表：
- 穿山甲GroMore
  + `libttmplayer_lite.so`
  + `libavmdl_lite.so`
- 快手广告联盟  
  + `libsgcore.so`
- 旺脉
  + `libwmAliAgainstId.so`


> HBuilder4.83及以上版本 国外广告 `applovin`、`pangle(海外穿山甲)` 广告渠道 SDK 已适配支持 16KB 内存页面大小。  


### [uni-push](../api/uni-push.md)
`uni-push`是由 DCloud 与合作伙伴个推共同推出的统一推送服务。

**HBuilder X 5.31 及以上版本**  
已更新`uni-push`使用的个推 SDK 为 `3.3.15` 版，适配支持 16KB 内存页面大小。

**HBuilder X 5.31 以下版本**  
`uni-push`使用的个推 SDK 依赖`卓信ID SDK`，但该 SDK 目前未适配支持 16KB 内存页面大小。  
为满足 Google Play 的要求，应用在提交至 Google Play 时需避免使用`卓信ID SDK`。按以下方式配置，使用`uni-push`时将不会包含`卓信ID SDK`：  
1. 项目manifest.json可视化界面，在 “安卓App配置” 下的 “uni-push（消息推送）” 中只勾选 “Google FCM推送SDK”  
  ![](https://web-ext-storage.dcloud.net.cn/uni-app-x/uni-push/android-16k-unipush-fcm.png)  
2. 云端打包界面，在 “打包格式” 下勾选 “AAB(谷歌商店仅支持aab)”  
  ![](https://web-ext-storage.dcloud.net.cn/uni-app-x/uni-push/android-16k-unipush-aab.png)

涉及的so库文件列表：
- libzxprotect.so


### [uni实人认证](../api/facial-recognition-meta-info.md)  
`uni实人认证`是 DCloud 与合作伙伴共同推出的金融级实人认证服务，通过对比人脸、活体检测、姓名和身份证号码，来确认用户身份的有效性。

**HBuilder X 5.31 及以上版本**  
已更新`uni实人认证`使用的阿里云金融级实人认证 SDK 为 `2.3.16.1` 版，适配支持 16KB 内存页面大小。

**HBuilder X 5.31 以下版本**  
`uni实人认证`功能仅支持国内环境，建议应用提交 Google Play 时不要勾选此模块，或更新到最新版本HBuilder X解决。

涉及的so库文件列表：
- libaliyunaf.so  
- libfacedevice.so  


### [腾讯地图](../component/map.md)  

**HBuilder X 5.41 及以上版本**  
已更新`腾讯地图`模块使用的腾讯地图 SDK 为 `6.17.0` 版，及依赖的 com.tencent.openmap:foundation 为 `0.9.1.6875646-pro` 版，完整适配支持 16KB 内存页面大小。  

**HBuilder X 5.31 及以上版本**  
已更新`腾讯地图`模块使用的腾讯地图 SDK 为 `6.13.0` 版，适配支持 16KB 内存页面大小。  

地图依赖的`com.tencent.openmap:foundation:0.9.1.6875646`库使用 `libBugly-rqd.so` 没有适配支持 16KB 内存页面大小，可在 manifest.json 配置[packagingOptions](../collocation/manifest-android.md#packagingoptions)如下规则去掉此so库：
```json
{
  "app-android": {
    "distribute": {
      "packagingOptions": [
        "exclude '**/libBugly-rqd.so'"    //排除文件libBugly-rqd.so
      ]
    }
  }
}
```

**HBuilder X 5.31 以下版本**  
`腾讯地图`使用的 SDK 版本为 `5.8.3`，未适配支持 16KB 内存页面大小，请更新到最新版本HBuilder X解决。

使用腾讯地图SDK的API：
- [uni.createMapContext](../api/create-map-context.md)
- [uni.chooseLocation](../api/choose-location.md)

涉及的so库文件列表：
- libtxmapengine.so
- libtxmapvis.so


