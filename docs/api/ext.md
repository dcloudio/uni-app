# 其它api

在App平台，与uni-app相比，uni-app x多了不少API，但也还有一些API没有，需要通过插件市场的插件替代。

## uni api替代@uni
- 谷歌登录：[见插件市场](https://ext.dcloud.net.cn/search?q=%E8%B0%B7%E6%AD%8C%E7%99%BB%E5%BD%95&orderBy=Relevance&uni-appx=1)
- 谷歌支付：[见插件市场](https://ext.dcloud.net.cn/search?q=%E8%B0%B7%E6%AD%8C%E6%94%AF%E4%BB%98&orderBy=Relevance&uni-appx=1)
- 蓝牙：Bluetooth。[见插件市场](https://ext.dcloud.net.cn/search?q=%E8%93%9D%E7%89%99&orderBy=Relevance&cat1=8&cat2=81)

## plus api替代@plus
uni-app x 中不再支持plus和weex的API。

本身uni的api和plus的api有一些重叠，在老uni-app中，能用uni api替代的，也应该用uni api替代。

对于老uni-app中，plus api未进行uni化替代的，在uni-app x 中进行了增补或插件替代。

- plus.runtime.quit 改用 [uni.exit](./exit.md)
- plus.runtime.install 分拆成为2个API [uni.installApk](./install-apk.md) 和 [uni.installWgt](./install-wgt.md)
- plus.runtime.restart 改用 [getApp().restart](./get-app.md#restart)
- plus.runtime.setBadgeNumber 改用 [uni.setAppBadgeNumber](./uni-push.md#setappbadgenumber)
- plus.runtime.openURL [插件市场](https://ext.dcloud.net.cn/plugin?id=17828)
- plus.runtime.openWeb [uni-link](https://doc.dcloud.net.cn/uni-app-x/component/uni-ui-x/uni-link.html)
- plus.runtime.showPrivacyDialog 请自行调用dialogPage，弹出自己的uvue页面。
- plus.runtime.agreePrivacy 改用 [button组件](../component/button.md)的`open-type="agreePrivacyAuthorization"`。
- plus.runtime.launcher、plus.runtime.arguments 改用[app.uvue](../collocation/app.md)中onLaunch、onShow生命周期中的options参数
- plus.io、plus.zip 改用 [uni.getFileSystemManager](./get-file-system-manager.md) 中有一批文件和压缩相关的api。
- plus.navigator 中控制顶部状态栏和底部导航栏的方法，改在 pages.json 的 [pageStyle](../collocation/pagesjson.md#pagesoptionspage-style) 中控制，也可以在 UniPage 的 [setStyle](./unipage.md#unipage-methods) 方法中控制。
- plus.navigator.setCookie：目前 [uni.request](./request.md) 的 `header` 参数支持设置 Cookie。`web-view` 组件没有提供操作 Cookie 的能力，建议先通过 `uni.request` 访问服务器，由服务器设置 Cookie 后，再使用 `web-view` 访问。若确实需要在本地操作 Cookie，可以自行封装 UTS 插件调用系统 `web-view` 的 Cookie 接口来实现，Android 平台对应 `android.webkit.CookieManager`。
- plus.sqlite 改用 [uasm的sqlite标准插件](https://ext.dcloud.net.cn/plugin?id=29856) 或 [插件市场的其他sqlite插件](https://ext.dcloud.net.cn/search?q=sqlite&uni-appx=1)
- plus.speech [插件市场](https://ext.dcloud.net.cn/search?q=%E6%96%87%E5%AD%97%E8%BD%AC%E8%AF%AD%E9%9F%B3&orderBy=Relevance&uni-appx=1)

插件市场有一些抹平plus写法的插件，自定义了一个plus对象，方法内部再调用uni或uts的api，以兼容历史的plus写法，[详见](https://ext.dcloud.net.cn/search?q=plus&orderBy=Relevance&uni-appx=1)

## kotlin代码转uts简易指南@kt2uts

扩展原生API在uni-app x中很简单，以上面的打开schema代码为例。

1. 打开一个靠谱的ai，询问："kotlin中打开系统浏览器的代码"，得到如下代码：
```kotlin
import android.content.Intent  
import android.net.Uri  
  
fun openSystemBrowser(url: String) {  
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))  
    startActivity(intent)  
}
```

2. 然后新建一个uni_modules，选uts插件，定义下如何在你的代码中调用这个原生能力，然后通过uts混编的方式调用kt代码，或者通过ai转换为uts代码。
```ts
import Intent from 'android.content.Intent';
import Uri from 'android.net.Uri';

function openSystemBrowser(url: string): void {  
  const intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));  
  startActivity(intent);  
}
```

这里注意几个差别：
- kotlin中import包，是`import android.content.Intent`，而uts是`import Intent from 'android.content.Intent'`。import后面需要跟名字，from后面需要引号括起来。
- kotlin定义一个函数是`fun`，而uts是`function`
- kotlin中定义一个常量是val，而uts是const；kotlin的变量定义是var，而uts推荐使用let。
- uts中实例化对象需要使用new关键字。
- kotlin中是自己创建activity、自己管理。而uts中activity已经被uni-app x框架创建好了，要获取当前activity，有专门的api，`const context = UTSAndroid.getUniActivity()!`

一般推荐使用[uni-agent](https://doc.dcloud.net.cn/uni-app-x/ai/)，只需要告诉uni-agent你的需求，定义好调用方式、说明要调用的原生能力，uni-agent就可以给你写出原生插件。

官方的uni api，都是uts插件，这里面很多例子可以参考：[https://gitcode.com/dcloud/uni-api](https://gitcode.com/dcloud/uni-api)

完整的uts插件开发指南，[详见](../plugin/uts-plugin.md)
