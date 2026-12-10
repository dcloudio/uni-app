## uni.convert2AbsFullPath(inputPath) @convert2absfullpath

[issues](<https://issues.dcloud.net.cn/?mid=api.file.convert2AbsFullPath>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-convert2AbsFullPath>)


将文件的项目相对地址转换为 运行期对应的绝对地址

### convert2AbsFullPath 兼容性 <Help /> 
| Android | iOS | HarmonyOS |
| --- | --- | --- |
| 5.32 | 5.32 | 5.32 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| inputPath | string | 是 | 




### 返回值 

| 类型 |
| :- |
| string |
 




以下为转换结果示例，实际路径因平台、系统版本不同而有所差异

```js
uni.convert2AbsFullPath('/static/logo.png')
```

返回值为绝对[路径](https://doc.dcloud.net.cn/uni-app-x/api/file-system-spec.html#package)，各平台结果如下：

| 平台 | 返回值 |
| --- | --- |
| Android | `/data/data/<package-name>/apps/<appid>/www/static/logo.png` |
| iOS | `/var/mobile/Containers/.../Documents/uni-app-x/apps/<appid>/www/static/logo.png` |
| Harmony | `/data/storage/el1/bundle/.../resfile/uni-app-x/apps/<appid>/www/static/logo.png` |



## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

