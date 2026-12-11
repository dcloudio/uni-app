# uni-location-amap

基于高德定位 SDK 实现的 `uni-location` 定位服务 provider 插件，依赖内置 [uni-location](https://doc.dcloud.net.cn/uni-app-x/api/get-location.html) 插件。

provider 名称：`amap`

> 高德定位仅支持 GCJ-02 坐标系，调用定位 API 时应设置 `type: 'gcj02'`。Android 使用高德定位 SDK 11.3.101，iOS 使用 2.12.2，HarmonyOS NEXT 使用 11.2.1。

## 支持的 API

API 声明均由 `uni-location` 插件提供，本插件仅提供 `amap` provider 实现：

- `uni.getLocation`
- `uni.onLocationChange`
- `uni.offLocationChange`
- `uni.onLocationChangeError`
- `uni.offLocationChangeError`
- `uni.startLocationUpdate`
- `uni.stopLocationUpdate`
- `uni.startLocationUpdateBackground`

## 使用方式

调用 API 时通过 `provider: 'amap'` 指定使用高德定位：

```ts
uni.getLocation({
	provider: 'amap',//必须传入
	type: 'gcj02',
	success: function (res) {
		console.log('当前位置的经度：' + res.longitude);
		console.log('当前位置的纬度：' + res.latitude);
	}
});
```

## Android 平台

1. 申请 Android 平台的高德 Key

[申请网址](https://console.amap.com/dev/key/appcreate)

2. 配置 Key

在项目根目录的 `AndroidManifest.xml` 中添加：

```xml
<meta-data android:name="com.amap.api.v2.apikey" android:value="您申请的 Key" />
```

3. 制作自定义基座运行后生效

## iOS 平台

1. 申请 iOS 平台的高德 Key

在[高德开放平台控制台](https://console.amap.com/dev/key/appcreate)创建 iOS Key。申请 Key 时填写的 Bundle ID 必须与当前应用的 Bundle ID 一致，Android、iOS 和 HarmonyOS 的 Key 不能混用。

2. 配置 Key

编辑插件目录下的 `utssdk/app-ios/Info.plist`，在根节点 `<dict>` 内添加 `AMapAPIKey`：

```xml
<key>AMapAPIKey</key>
<string>您申请的 iOS Key</string>
```

插件会将该配置合并到应用的 `Info.plist`。未配置、Key 无效或 Bundle ID 不匹配时，定位 API 将返回错误码 `1505605`。

3. 配置定位权限说明

插件的 `utssdk/app-ios/Info.plist` 已默认包含以下权限说明，可根据应用实际用途修改文案：

- `NSLocationWhenInUseUsageDescription`
- `NSLocationAlwaysUsageDescription`
- `NSLocationAlwaysAndWhenInUseUsageDescription`

如需调用 `uni.startLocationUpdateBackground`，还需为应用开启 iOS 后台定位能力。

4. 重新制作自定义基座

修改 `Info.plist` 后必须重新制作并安装自定义基座。

## HarmonyOS NEXT（uni-app x 蒸汽模式）

1. 在项目 `manifest.json` 的 `app-harmony.distribute.modules` 下添加 `"uni-location": { "amap": {} }`。如需保留系统定位，也加入 `"system": {}`。
2. 在高德控制台为 **HarmonyOS 平台**创建 Key，在项目 `harmony-configs/entry/src/main/module.json5` 的 `module.metadata` 数组中加入下面的对象。已接入鸿蒙高德地图插件的项目可复用同一条配置。[高德 Key 申请说明](https://lbs.amap.com/api/harmonyosnext-location-sdk/guide/create-project/get-key)

 ```json
 { "name": "AMAP_API_KEY", "value": "<YOUR_HARMONY_KEY>" }
 ```

3. 制作自定义基座运行后生效。

## 注意事项

- Android平台 uni-location-amap与uni-amap同时打包时会存在冲突，云打包时可以临时将uni-location-amap/utssdk/app-android/config.json中的`com.amap.api:location:11.3.101`替换为`com.amap.api:3dmap-location-search:11.2.100_loc11.2.100_sea9.8.1`；原生SDK删除build.gradle中的`com.amap.api:location:11.3.101`依赖即可。


## uts 语言介绍  
uts，全称 uni type script，是一门跨平台的、高性能的、强类型的现代编程语言。

它可以被编译为不同平台的编程语言，如：

Android平台：编译为Kotlin  
iOS平台：编译Swift  
鸿蒙OS平台：编译为ArkTS  
web平台/小程序：编译为JavaScript  

uts 采用了与 ts 基本一致的语法规范，支持绝大部分 ES6 API。

但为了跨端，uts进行了一些约束和特定平台的增补。

过去在js引擎下运行支持的语法，大部分在uts的处理下也可以平滑的在kotlin和swift中使用。但有一些无法抹平，需要使用条件编译。

和uni-app的条件编译类似，uts也支持条件编译。写在条件编译里的，可以调用平台特有的扩展语法。


## uts 插件介绍
UTS 插件是一种特定的 uni_modules 插件，其核心目的是允许 uni-app/uni-app x 开发者使用 UTS 语法来调用扩展 API（封装原生系统的API或三方SDK）。  

UTS 插件的实现代码主要位于 utssdk 目录下，并按平台进行分离和组织：  
| 目录/文件 | 目标平台 | 实现语言 | 作用描述 |
| -- | -- | -- | -- |
|utssdk/app-android|Android|UTS, Kotlin, Java|存放 UTS 插件在 Android 平台上的具体实现源码|
|utssdk/app-ios|iOS|UTS, Swift|存放 UTS 插件在 iOS 平台上的具体实现源码|
|utssdk/app-harmony|HarmonyOS (鸿蒙)|UTS, ArkTS|存放 UTS 插件在 HarmonyOS 平台上的具体实现源码|
|utssdk/*.uts|多平台共用|UTS|存放使用 UTS 语言编写的、可供 所有平台 共用的实现源码|


## 参考文档  
- [uts 语言介绍](https://doc.dcloud.net.cn/uni-app-x/uts/)
- [uts 和 ts 的差异](https://doc.dcloud.net.cn/uni-app-x/uts/uts_diff_ts.html)
- [uts 插件开发文档](https://doc.dcloud.net.cn/uni-app-x/plugin/uts-plugin.html)
- [uts 插件原生语言混编开发文档](https://doc.dcloud.net.cn/uni-app-x/plugin/uts-plugin-hybrid.html)
- [uts 插件 Android 平台开发注意事项](https://doc.dcloud.net.cn/uni-app-x/plugin/uts-for-android.html)
- [uts 插件 iOS 平台开发注意事项](https://doc.dcloud.net.cn/uni-app-x/plugin/uts-for-ios.html)
- [uts 插件 HarmonyOS 平台开发注意事项](https://doc.dcloud.net.cn/uni-app-x/plugin/uts-for-ios.html)
