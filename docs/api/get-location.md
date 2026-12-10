> HBuilder5.41及以上版本app-android/app-ios/app-harmony平台uni-app x项目内置高德定位功能，HBuilder5.41以下版本需下载插件：[uni-location-amap](https://ext.dcloud.net.cn/plugin?name=uni-location-amap)

<!-- ## uni.getLocation(options) @getlocation -->

## uni.getLocation(options) @getlocation

[issues](<https://issues.dcloud.net.cn/?mid=api.location.getLocation>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-location>)


获取当前的地理位置、速度

### getLocation 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/location/wx.getLocation.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getLocation&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 3.9.0 | 4.11 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **GetLocationOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- |  :-: | :- |
| provider | string | 否 | system | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 定位服务提供商，通过 [uni.getProvider](https://doc.dcloud.net.cn/uni-app-x/api/provider.html) 获取,目前支持系统定位(system)、腾讯定位(tencent)、高德定位(amap)<br/>腾讯定位是4.25版本后支持的；高德定位是5.41版本后支持的；<br/>web端暂不支持provider机制； |
| type | string | 否 | wgs84 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 默认为 wgs84 返回 gps 坐标，gcj02 返回可用于uni.openLocation的坐标，web端需配置定位 SDK 信息才可支持 gcj02； |
| altitude | boolean | 否 | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 传入 true 会返回高度信息，由于获取高度需要较高精确度，会减慢接口返回速度 |
| geocode | boolean | 否 | false | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 3.9.0; iOS: 4.11; HarmonyOS: x | 传入 true 会解析地址；<br/>使用系统定位时平台差异：iOS支持逆地理编码，Android、HarmonyOS 不支持； |
| highAccuracyExpireTime | number | 否 | 3000 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 高精度定位超时时间(ms)，指定时间内返回最高精度，该值3000ms以上高精度定位才有效果 |
| isHighAccuracy | boolean | 否 | false | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 开启高精度定位 |
| success | (result: [GetLocationSuccess](#getlocationsuccess-values)) => void | 否 |  | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 接口调用成功的回调函数 |
| fail | (result: [GetLocationFail](#getlocationfail-values)) => void | 否 |  | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 接口调用失败的回调函数 |
| complete | (result: any) => void | 否 |  | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

##### type 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| "wgs84" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11 | wgs84坐标系，系统定位默认取值wgs84，系统定位仅支持wgs84坐标系 |
| "gcj02" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11 | gcj02坐标系，腾讯定位、高德定位默认取值gcj02，腾讯定位、高德定位仅支持gcj02坐标系 |

#### GetLocationSuccess 的属性值 @getlocationsuccess-values 

| 名称 | 类型 | 必备 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- |  :-: | :- |
| latitude | number | 是 | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 纬度，浮点数，范围为-90~90，负数表示南纬 |
| longitude | number | 是 | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 经度，范围为-180~180，负数表示西经 |
| speed | number | 是 | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 速度，浮点数，单位m/s |
| accuracy | number | 是 |  | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 位置的精确度 |
| altitude | number | 是 | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 高度，单位 m |
| verticalAccuracy | number | 是 | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 垂直精度，单位 m（Android 无法获取，返回 0） |
| horizontalAccuracy | number | 是 | 0 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11; HarmonyOS: x | 水平精度，单位 m（Android、HarmonyOS 无法获取，返回 0） |
| address | string | 否 | null | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: 3.9.0; iOS: 4.11; HarmonyOS: x | 地址信息 |

#### GetLocationFail 的属性值 @getlocationfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 1505003 | Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 系统定位未开启，请在系统设置中开启系统定位 |
| 1505004 | Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 应用定位权限未开启 |
| 1505023 | Web: 4.0; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 不支持逆地理编码 |
| 1505600 | Android: 4.25; iOS: 4.25 | 超时 |
| 1505601 | Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 不支持的定位类型 |
| 1505602 | Android: 4.25; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.81 | 捕获定位失败 |
| 1505603 | Android: 4.25; iOS: 4.25; HarmonyOS: x | 逆地理编码捕获失败 |
| 1505604 | Android: 4.25; iOS: 4.25; HarmonyOS: x | 服务供应商获取失败 |
| 1505605 | Android: 4.25; iOS: 4.25; HarmonyOS: x | 未通过配置预校验，通常是腾讯定位、高德定位 api key 配置错误 |
| 1505607 | Android: 4.25; iOS: 4.25; HarmonyOS: x | 腾讯定位、高德定位仅支持GCJ-02 |
| 1505608 | Android: 4.81; iOS: 4.81; HarmonyOS: x | 同一时间只能单个provider开启持续定位 |
| 1505700 | Android: 4.25; iOS: 4.25; HarmonyOS: x | 不支持逆地理编码 |
| 1505701 | Android: 4.25; iOS: 4.25; HarmonyOS: x | 没有找到具体的定位引擎（GPS_PROVIDER，NETWORK_PROVIDER，PASSIVE_PROVIDER等），请确定系统定位是否开启 |
| 1505702 | Android: 4.81; iOS: 4.81; HarmonyOS: x | iOS plist文件中缺少后台定位配置：UIBackgroundModes->location |
| 1505800 | Android: 4.25; iOS: 4.25; HarmonyOS: x | 应用高精度定位权限未开启 |
| ~~1505005~~ | Web: 4.0; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 缺失高精度权限授权（iOS特有）  **从4.25开始已经废弃** |
| ~~1505021~~ | Web: 4.0; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 超时  **从4.25开始已经废弃** |
| ~~1505022~~ | Web: 4.0; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 不支持的定位类型  **从4.25开始已经废弃** |
| ~~1505024~~ | Web: 4.0; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 没有找到具体的定位引擎（GPS_PROVIDER，NETWORK_PROVIDER，PASSIVE_PROVIDER等），请定位开关是否已打开  **从4.25开始已经废弃** |
| ~~1505025~~ | Web: 4.0; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 逆地理编码捕获失败  **从4.25开始已经废弃** |
| ~~1505026~~ | Web: 4.0; Android: 3.9.0; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 捕获定位失败  **从4.25开始已经废弃** |




### 注意

<md-hperm :permissions="['ohos.permission.APPROXIMATELY_LOCATION', {name:'ohos.permission.LOCATION', desc:'仅当 isHighAccuracy 为 true 时申请该权限。'}]" />

### 坐标系、系统定位、三方定位等概念

wgs84坐标是国际GPS坐标系，gcj02是中国国内坐标系。同一个位置，2种坐标系数值不同。

中国的地图厂商（如高德、腾讯、百度），仅能使用gcj02坐标。如果将wgs84坐标显示在中国地图上，就会发现偏移。

同理，将gcj02坐标显示在google地图上，也会偏移。

|						|Web					|Android			|iOS					|harmonyOS|微信小程序		|支付宝小程序	|抖音小程序						|
|--					|--						|--						|--						|--				|--						|--						|--										|
|wgs84			|系统定位			|系统定位			|系统定位			|系统定位	|内置定位			|内置定位			|内置定位							|
|gcj02			|需三方SDK定位	|需三方SDK定位	|需三方SDK定位	|系统定位	|内置定位			|内置定位			|内置定位							|
|逆地址解析	|需三方SDK定位	|需三方SDK定位	|系统定位			|系统定位	|需三方SDK定位	|内置定位			|内置定位iOS上有限支持	|

逆地址解析：指传入坐标、返回地址信息（城市、街道等）。

三方SDK定位是需要商业授权的，需要在地图厂商注册开发者账户、创建应用、申请key或secret信息，并且在发行时要把三方SDK打包进去。

地图厂商的商业授权较贵，如需购买，请点击[获取优惠](https://ask.dcloud.net.cn/explore/map/)。

如果运行在微信浏览器中的Web应用，可以使用微信的jssdk的定位能力。此时开发者无需配置自己的key，不涉及商业授权。

Android/iOS手机厂商默认都是wgs84坐标，也即入参type设为system或不填时，只能返回wgs84坐标。

iOS设备的系统定位会返回逆地址解析，即geocode，将坐标转换为城市街道信息。Android设备的系统定位不支持逆地址解析。

某些老型号国产Android Rom（常见于Android6以下）因gms阉割问题不支持系统定位，另部分国产Rom可能不支持高度信息。

纯血鸿蒙手机的系统定位功能较全面，wgs84、gcj02坐标、逆地址解析都支持。

在Android/iOS上，如不使用系统定位，而使用专业地图厂商provider，则可以使用gcj02坐标、逆地址解析geocode功能、以及稳定的所有设备均支持的定位服务。

获取gcj02坐标，有2种方式：
1. 使用国内地图厂商的SDK，也即使用provider，打包时需包含相应模块，并配置向地图厂商申请的key信息。
2. 手机端获取系统定位，拿到wgs84坐标后，使用国内地图厂商的web接口，将wgs84坐标转换为gcj02坐标，web接口也有逆地址解析功能。

不管通过哪种方式获取gcj02坐标，都需要向地图厂商缴纳商业授权费用。DCloud提供了优惠获取地图商业授权的方案，[详见](https://uniapp.dcloud.net.cn/tutorial/app-geolocation.html#lic)


### 定位模块配置  
定位功能使用 [provider机制](../api/provider.md) 实现，需在 `manifest.json` 中配置使用的定位服务。  

使用三方定位，需要在地图厂商注册账户、创建应用、获取key。然后将key填写到 `manifest.json` 中。

地图厂商在App端大多会校验包名和证书，请务必保证在地图厂商后台创建的应用，填写的包名、证书摘要，和实际运行的应用匹配，否则无法使用三方定位。

web平台也分系统定位的SDK定位。系统定位只有wgs84坐标。三方SDK定位，在manifest的Web配置中寻找定位和地图。填入key后需注意校验，如果在地图厂商后台开启了域名、ip校验，那么如果Web运行或发行后的域名与地图厂商后台配置的不符，就无法获取定位。

小程序平台的定位，是小程序引擎自身集成的定位SDK。比如微信小程序使用的是腾讯定位、支付宝小程序使用的是高德定位。由小程序平台免费给开发者提供。


#### Android平台
参考 [Android平台配置“uni-location（定位）”](../collocation/manifest-android.md#moduleslocation)  

使用腾讯定位时，需配置对应的Key，参考[Android平台配置腾讯定位](../collocation/manifest-android.md#locationtencent)

#### iOS平台
参考 [iOS平台配置“uni-location（定位）”](../collocation/manifest-ios.md#moduleslocation)。

使用腾讯定位时，需配置对应的Key，参考[iOS平台配置腾讯定位](../collocation/manifest-ios.md#locationtencent)。

使用高精度定位，需要配置 `NSLocationTemporaryUsageDescriptionDictionary`，参考[](../collocation/manifest-ios.md#hightprecision)。

如果应用需要后台定位能力，需在 `manifest.json` 中的 [后台运行能力](../collocation/manifest-ios.md#backgroundmodes) 配置 `location`。  

#### 鸿蒙平台
参考 [鸿蒙平台配置“uni-location（定位）”](../collocation/manifest-harmony#moduleslocation)。

鸿蒙平台暂时仅支持系统定位，参考 [鸿蒙平台配置“系统定位”](../collocation/manifest-harmony.md#locationsystem)。


### 权限@permission

定位属于隐私权限，不管在浏览器、App还是小程序，都需要用户同意授权才可以获取。

并且普通精度定位和高精度定位的权限也不同。

获取手机端app是否拥有定位权限，请使用API [uni.getAppAuthorizeSetting](get-app-authorize-setting.md)

除了用户未给app赋予定位权限，有的设备可能直接关闭了定位功能。此时可通过 [uni.getSystemSetting](get-system-setting.md) 来获取系统定位开关。

HarmonyOS平台调用此 API 需要申请定位权限`ohos.permission.APPROXIMATELY_LOCATION`、`ohos.permission.LOCATION`，需自行在项目中配置权限。

### 定位的原理和精度

定位包括gps等卫星定位和基站wifi等网络定位。

卫星定位的精度较高，但卫星定位要求手机设备与高空卫星之间没有阻挡，在阴天、室内，卫星定位会受影响。

有时设备可连接的高空卫星数量较少，定位精度就会较差。如果连接不到任何卫星，定位会失败。

而基于基站和wifi路由的网络定位，精度要被卫星定位差很多。网络定位的核心是手机要有网，无需顾忌和高空卫星之间的阻挡。网络定位一般只能知道设备在某个基站周围，但没有很精细的位置。

- 当设备无法获取定位坐标时，需检查：
	* 手机定位开关是否关闭
	* web站或App是否被拒绝了定位权限
	* 设备是否即没有卫星信号又没有网络
	* 使用三方定位时，地图厂商的校验是否通过，web的域名、ip、签名；app的包名、证书摘要，这些信息在地图厂商配置的和实际运行的，是否一致
	* 地图厂商后台的配额是否足够、权限是否开通

- 当设备可以获取坐标，但在地图上有偏差时，需检查：
	* 是否没有卫星信号，只有网络定位的话精度确实有误差
	* 是否没有高精度定位权限
	* 坐标系是否匹配，把wgs84坐标显示在只支持gcj02的中国地图上肯定是会偏差的



### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/get-location/get-location.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/get-location/get-location.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/get-location/get-location

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/get-location/get-location

>示例
```vue
<template>
    <page-head :title="title"></page-head>
    <view style="padding: 4px">
      <text class="hello-text">
        定位功能默认调用操作系统定位API实现。也支持三方SDK定位\n
        部分老款Android手机因gms问题可能导致无法使用系统定位。\n
        Web、Android、iOS平台，gcj国标、逆地理信息等功能需调用腾讯定位。</text>
    </view>

    <view class="uni-padding-wrap uni-common-mt">
      <!-- #ifdef APP-ANDROID || APP-IOS -->
      <view class="uni-list-cell-db"><text class="uni-list-cell-db-text">定位服务商provider(如系统定位，腾讯定位等)</text></view>
      <view class="uni-list" style="margin-bottom: 20px">
        <radio-group @change="radioChangePV">
          <view class="uni-list-cell uni-list-cell-pd" v-for="(item, index) in providerList" :key="item.id"
            :class="index < providerList.length - 1 ? 'uni-list-cell-line' : ''">
            <radio :value="item.id" :checked="index === currentProvider" />
            <text>{{ item.name }}</text>
          </view>
        </radio-group>
      </view>
      <!-- #endif -->
      <view class="uni-list-cell-db"><text class="uni-list-cell-db-text">定位类型</text></view>
      <view class="uni-list">
        <radio-group @change="radioChange">
          <view class="uni-list-cell uni-list-cell-pd" v-for="(item, index) in items" :key="item.value"
            :class="index < items.length - 1 ? 'uni-list-cell-line' : ''">
            <radio :value="item.value" :checked="index === current" />
            <text>{{ item.name }}</text>
          </view>
        </radio-group>
      </view>
      <boolean-data style="margin-top: 20px" :value="altitudeSelect" title="高度信息"
        @change="altitudeChange"></boolean-data>
      <boolean-data :value="isHighAccuracySelect" title="开启高精度定位"
        @change="highAccuracySelectChange"></boolean-data>
      <boolean-data :value="geocodeSelect" title="是否解析地址信息"
        @change="geocodeChange"></boolean-data>
      <view class="get-location-result">{{ exeRet }}</view>
      <view class="uni-btn-v">
        <button class="uni-btn" type="default" @tap="getLocationTap">
          获取定位
        </button>
      </view>
    </view>
</template>
<script setup lang="ts">
  type GetLocationType = 'wgs84' | 'gcj02'
  export type LocationItem = { id : string, name : string, provider ?: UniProvider }
  export type ItemType = { value : GetLocationType, name : GetLocationType }
  export type JestData = {
    jest_provider: string
    jest_type: GetLocationType
    jest_isAltitude: boolean
    jest_isGeocode: boolean
    jest_isHighAccuracy: boolean
    jest_altitude: number
    jest_longitude: number
    jest_latitude: number
    jest_address: string
    jest_errCode: number
    jest_complete: boolean
  }

  const title = ref<string>('get-location')
  const altitudeSelect = ref<boolean>(false)
  const isHighAccuracySelect = ref<boolean>(false)
  const geocodeSelect = ref<boolean>(false)
  const exeRet = ref<string>('')
  const items = ref<ItemType[]>([
    {
      value: 'wgs84',
      name: 'wgs84'
    },
    {
      value: 'gcj02',
      name: 'gcj02'
    }
  ])
  const providerList = ref<LocationItem[]>([])
  const current = ref<number>(0)
  const currentProvider = ref<number>(0)
  const jestData = reactive<JestData>({
    jest_provider: '',
    jest_type: 'wgs84' as GetLocationType,
    jest_isAltitude: false,
    jest_isGeocode: false,
    jest_isHighAccuracy: false,
    jest_altitude: -1000,
    jest_longitude: 200,
    jest_latitude: 100,
    jest_address: '',
    jest_errCode: 0,
    jest_complete: false
  })

  const getProvider = () => {
    // #ifdef APP

    let provider = uni.getProviderSync({
      service: "location",
    } as GetProviderSyncOptions)
    console.log(provider)
    provider.providerObjects.forEach((value : UniProvider) => {
      var currentProvider = value
      // if (value.id == 'system') {
      //   currentProvider = value as UniLocationSystemProvider
      // } else if (value.id == 'tencent') {
      //   currentProvider = value as UniLocationTencentProvider
      // }
      providerList.value.push({
        name: currentProvider.description,
        id: currentProvider.id,
        provider: currentProvider
      } as LocationItem);
    })

    providerList.value.forEach((value, index) => {
      if (value.id == "system") {
        currentProvider.value = index
      }
    })
    // #endif
  }

  const altitudeChange = (value : boolean) => {
    altitudeSelect.value = value
  }

  const geocodeChange = (value : boolean) => {
    geocodeSelect.value = value
  }

  const highAccuracySelectChange = (value : boolean) => {
    isHighAccuracySelect.value = value
  }

  const radioChange = (e : UniRadioGroupChangeEvent) => {
    for (let i = 0; i < items.value.length; i++) {
      if (items.value[i].value === e.detail.value) {
        current.value = i;
        break;
      }
    }
  }

  const radioChangePV = (e : UniRadioGroupChangeEvent) => {
    for (let i = 0; i < providerList.value.length; i++) {
      if (providerList.value[i].id === e.detail.value) {
        currentProvider.value = i;
        break;
      }
    }
    if (e.detail.value == "system") {
      current.value = 0
    } else if (e.detail.value == "tencent") {
      current.value = 1
    }
  }

  const getLocationTap = () => {
    // #ifdef APP
    if (providerList.value.length == 0) {
      uni.showToast({
        title: '未获取到provider，请确定基座中包含location功能',
        icon: "error"
      })
      console.log("未获取到provider，请确定基座中包含location功能")
      return
    }
    // #endif
    uni.showLoading({
      title: '定位中'
    })
    uni.getLocation(({
      // #ifdef APP
      provider: providerList.value[currentProvider.value].id,
      // #endif
      type: items.value[current.value].value,
      altitude: altitudeSelect.value,
      isHighAccuracy: isHighAccuracySelect.value,
      geocode: geocodeSelect.value,
      success: (res : any) => {
        uni.hideLoading()
        exeRet.value = JSON.stringify(res)
      },
      fail: (res : any) => {
        uni.hideLoading()
        exeRet.value = JSON.stringify(res)
      },
      complete: (res : any) => {
        uni.hideLoading()
        exeRet.value = JSON.stringify(res)
      }
    }));
  }

  // 仅用于自动化测试
  const jestGetLocation = () => {
    jestData.jest_complete = false
    jestData.jest_errCode = 0
    uni.getLocation(({
      // #ifdef APP
      provider: jestData.jest_provider,
      // #endif
      type: jestData.jest_type,
      altitude: jestData.jest_isAltitude,
      isHighAccuracy: jestData.jest_isHighAccuracy,
      geocode: jestData.jest_isGeocode,
      success: (res) => {
        if (res.address != null) {
          jestData.jest_address = res.address!
        }
        jestData.jest_longitude = res.longitude
        jestData.jest_latitude = res.latitude
        jestData.jest_altitude = res.altitude
        jestData.jest_complete = true
      },
      fail: (err) => {
        jestData.jest_errCode = err.errCode
        jestData.jest_complete = true
      }
    }));
  }

  onLoad(() => {
    // #ifdef APP
    getProvider()
    // #endif
  })

  defineExpose({
    jestData,
    jestGetLocation
  })
</script>

<style>
  .get-location-result {
    /* #ifdef WEB || MP */
    word-break: break-all;
    /* #endif */
  }
</style>

```

:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |



## 定位provider对象描述 @providerdes

UniLocationSystemProvider(系统定位)继承自[UniProvider](./provider.md#uniprovider)

UniLocationTencentProvider(腾讯定位)继承自[UniProvider](./provider.md#uniprovider)

UniLocationAmapProvider(高德定位)继承自[UniProvider](./provider.md#uniprovider) <Badge text="HBuilderX 5.41+" />

## 自定义定位provider接入到uni API @customprovider

背景：uni-app x 引擎已内置系统定位、腾讯定位，并从 HBuilderX 5.41+ 起支持高德定位。开发者也可以接入其他三方定位 SDK，并通过 `uni.getLocation` 统一调用。

以往接入其他定位 SDK 通常需要通过独立插件提供专用 API。uni-app x 开放 provider 自接入机制后，开发者可以编写 UTS 插件，将三方 SDK 注册为定位 provider，并对接 `uni.getLocation` 的标准参数、返回值和错误码。Android、iOS 和 HarmonyOS 均支持定位 provider；HarmonyOS 使用此机制时需采用 uni-app x 蒸汽模式。

以下以 `custom-location` 为例，说明如何接入其他三方定位 SDK：

第一步：新建 UTS 插件，在 `interface.uts` 中定义接口，继承 `UniLocationProvider`：

```ts
export interface UniLocationCustomProvider extends UniLocationProvider {
}
```

第二步：在对应平台的 `app-android`、`app-ios` 或 `app-harmony` 目录下创建 `index.uts` 并实现接口：

```ts
import { UniLocationCustomProvider } from '../interface.uts'

export class UniLocationCustomProviderImpl implements UniLocationCustomProvider {

	// custom 仅为示例，实际使用时应替换为插件作者标识，避免与其他 provider 冲突
	override id : String = 'custom-location'

	override description : String = '自定义定位'

	override isAppExist : boolean | null = null

	override getLocation(options : GetLocationOptions) {
		// 接入三方 SDK，按 uni.getLocation 规范处理参数、返回值和错误码
	}

	constructor() {
	}

}
```

第三步：在 `manifest.json` 中注册 provider：

```json
{
  "app": {
    "distribute": {
      "modules": {
        "uni-location": {
          "custom-location": {}
        }
      }
    }
  }
}
```

第四步：打包自定义基座并运行。

完成以上步骤后，即可通过 `uni.getLocation` 调用自定义定位 provider。

uni-app x 内置的腾讯定位同样基于 provider 注册机制实现，可参考[腾讯定位插件源码](https://gitcode.com/dcloud/uni-api/tree/alpha/uni_modules/uni-location-tencent)。

App 平台的三方定位 SDK 可能还提供本 API 未封装的其他能力。如需调用这些能力，可以通过 UTS 直接调用 SDK，并参考上述插件源码的接入方式。

## 历史变更
- Web平台本API调用了腾讯地图的免费gcj02坐标转换接口，该接口从2024年7月18日起被腾讯下线，导致老版本中本API无法使用。请立即升级到 `uni-app 4.24版`。

升级后注意：
1. manifest中配置好自己的地图厂商key
2. 确保在地图厂商那里配额足够
3. 确保在地图厂商那里有周边服务的权限。否则无法获取周围地址
4. 确保自己的域名在地图厂商那里正确配置了域名白名单
