<!-- ## uni.showTabBar(options?) @showtabbar -->

## uni.showTabBar(options?) @showtabbar

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setTabBar.showTabBar>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-tabBar>)


显示 tabBar


### showTabBar 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/tab-bar/wx.showTabBar.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=showTabBar&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.22 | 5.14 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **ShowTabBarOptions** | 否 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| animation | boolean | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 是否需要动画效果 |
| success | (result: [ShowTabBarSuccess](#showtabbarsuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (result: [ShowTabBarFail](#showtabbarfail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (result: [ShowTabBarComplete](#showtabbarcomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### ShowTabBarSuccess 的属性值 @showtabbarsuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### ShowTabBarFail 的属性值 @showtabbarfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 100 | TabBar 不存在 |
| 200 | 参数错误 |

#### ShowTabBarComplete 的属性值 @showtabbarcomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**ShowTabBarSuccess**> | 否 |

#### Promise\<ShowTabBarSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 




<!-- ## uni.hideTabBar(options?) @hidetabbar -->

## uni.hideTabBar(options?) @hidetabbar

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setTabBar.hideTabBar>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-tabBar>)


隐藏 tabBar


### hideTabBar 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/tab-bar/wx.hideTabBar.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=hideTabBar&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.22 | 5.14 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **HideTabBarOptions** | 否 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| animation | boolean | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 是否需要动画效果 |
| success | (result: [HideTabBarSuccess](#hidetabbarsuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (result: [HideTabBarFail](#hidetabbarfail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (result: [HideTabBarComplete](#hidetabbarcomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### HideTabBarSuccess 的属性值 @hidetabbarsuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### HideTabBarFail 的属性值 @hidetabbarfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 100 | TabBar 不存在 |
| 200 | 参数错误 |

#### HideTabBarComplete 的属性值 @hidetabbarcomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**HideTabBarSuccess**> | 否 |

#### Promise\<HideTabBarSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 




<!-- ## uni.showTabBarRedDot(options) @showtabbarreddot -->

## uni.showTabBarRedDot(options) @showtabbarreddot

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setTabBar.showTabBarRedDot>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-tabBar>)


显示 tabBar 某一项的右上角的红点


### showTabBarRedDot 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/tab-bar/wx.showTabBarRedDot.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=showTabBarRedDot&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.22 | 5.14 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **ShowTabBarRedDotOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| index | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | tabBar的哪一项，从左边算起，索引从0开始 |
| success | (result: [ShowTabBarRedDotSuccess](#showtabbarreddotsuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (result: [ShowTabBarRedDotFail](#showtabbarreddotfail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (result: [ShowTabBarRedDotComplete](#showtabbarreddotcomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### ShowTabBarRedDotSuccess 的属性值 @showtabbarreddotsuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### ShowTabBarRedDotFail 的属性值 @showtabbarreddotfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 100 | TabBar 不存在 |
| 200 | 参数错误 |

#### ShowTabBarRedDotComplete 的属性值 @showtabbarreddotcomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**ShowTabBarRedDotSuccess**> | 否 |

#### Promise\<ShowTabBarRedDotSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 




<!-- ## uni.hideTabBarRedDot(options) @hidetabbarreddot -->

## uni.hideTabBarRedDot(options) @hidetabbarreddot

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setTabBar.hideTabBarRedDot>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-tabBar>)


隐藏 tabBar 某一项的右上角的红点


### hideTabBarRedDot 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/tab-bar/wx.hideTabBarRedDot.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=hideTabBarRedDot&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.22 | 5.14 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **HideTabBarRedDotOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| index | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | tabBar的哪一项，从左边算起，索引从0开始 |
| success | (result: [HideTabBarRedDotSuccess](#hidetabbarreddotsuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (result: [HideTabBarRedDotFail](#hidetabbarreddotfail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (result: [HideTabBarRedDotComplete](#hidetabbarreddotcomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### HideTabBarRedDotSuccess 的属性值 @hidetabbarreddotsuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### HideTabBarRedDotFail 的属性值 @hidetabbarreddotfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 100 | TabBar 不存在 |
| 200 | 参数错误 |

#### HideTabBarRedDotComplete 的属性值 @hidetabbarreddotcomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**HideTabBarRedDotSuccess**> | 否 |

#### Promise\<HideTabBarRedDotSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 




<!-- ## uni.setTabBarBadge(options) @settabbarbadge -->

## uni.setTabBarBadge(options) @settabbarbadge

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setTabBar.setTabBarBadge>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-tabBar>)


为 tabBar 某一项的右上角添加文本


### setTabBarBadge 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/tab-bar/wx.setTabBarBadge.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setTabBarBadge&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.22 | 5.14 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **SetTabBarBadgeOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| index | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | tabBar的哪一项，从左边算起，索引从0开始 |
| text | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 显示的文本，不超过 3 个半角字符 |
| success | (result: [SetTabBarBadgeSuccess](#settabbarbadgesuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (result: [SetTabBarBadgeFail](#settabbarbadgefail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (result: [SetTabBarBadgeComplete](#settabbarbadgecomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### SetTabBarBadgeSuccess 的属性值 @settabbarbadgesuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### SetTabBarBadgeFail 的属性值 @settabbarbadgefail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 100 | TabBar 不存在 |
| 200 | 参数错误 |

#### SetTabBarBadgeComplete 的属性值 @settabbarbadgecomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**SetTabBarBadgeSuccess**> | 否 |

#### Promise\<SetTabBarBadgeSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 




<!-- ## uni.removeTabBarBadge(options) @removetabbarbadge -->

## uni.removeTabBarBadge(options) @removetabbarbadge

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setTabBar.removeTabBarBadge>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-tabBar>)


移除 tabBar 某一项右上角的文本


### removeTabBarBadge 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/tab-bar/wx.removeTabBarBadge.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=removeTabBarBadge&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.22 | 5.14 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **RemoveTabBarBadgeOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| index | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | tabBar的哪一项，从左边算起，索引从0开始 |
| success | (result: [RemoveTabBarBadgeSuccess](#removetabbarbadgesuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (result: [RemoveTabBarBadgeFail](#removetabbarbadgefail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (result: [RemoveTabBarBadgeComplete](#removetabbarbadgecomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### RemoveTabBarBadgeSuccess 的属性值 @removetabbarbadgesuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### RemoveTabBarBadgeFail 的属性值 @removetabbarbadgefail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 100 | TabBar 不存在 |
| 200 | 参数错误 |

#### RemoveTabBarBadgeComplete 的属性值 @removetabbarbadgecomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**RemoveTabBarBadgeSuccess**> | 否 |

#### Promise\<RemoveTabBarBadgeSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 




<!-- ## uni.setTabBarStyle(options) @settabbarstyle -->

## uni.setTabBarStyle(options) @settabbarstyle

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setTabBar.setTabBarStyle>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-tabBar>)


动态设置 tabBar 的整体样式


### setTabBarStyle 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/tab-bar/wx.setTabBarStyle.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setTabBarStyle&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.22 | 5.14 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **SetTabBarStyleOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| color | string ([string.ColorString](/uts/data-type.md#ide-string)) | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | tab 上的文字默认颜色 |
| selectedColor | string ([string.ColorString](/uts/data-type.md#ide-string)) | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | tab 上的文字选中时的颜色 |
| backgroundColor | string ([string.ColorString](/uts/data-type.md#ide-string)) | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | tab 的背景色 |
| backgroundImage | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | 图片背景 |
| backgroundRepeat | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | 背景图平铺方式 |
| borderColor | string ([string.ColorString](/uts/data-type.md#ide-string)) | 否 | Web: 4.23; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: x; iOS: 4.23<br/>Vapor: HarmonyOS: x<br/>VDOM: HarmonyOS: 4.61 | tabbar上边框的颜色（优先级高于 borderStyle） |
| borderStyle | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | tabbar上边框的颜色 |
| success | (result: [SetTabBarStyleSuccess](#settabbarstylesuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | 接口调用成功的回调函数 |
| fail | (result: [SetTabBarStyleFail](#settabbarstylefail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | 接口调用失败的回调函数 |
| complete | (result: [SetTabBarStyleComplete](#settabbarstylecomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: x | 接口调用结束的回调函数（调用成功、失败都会执行） | 

##### backgroundRepeat 的属性描述

| 合法值 | 描述 |
| :- | :- |
| "repeat" | 背景图片在垂直方向和水平方向平铺 |
| "repeat-x" | 背景图片在水平方向平铺，垂直方向拉伸 |
| "repeat-y" | 背景图片在垂直方向平铺，水平方向拉伸 |
| "no-repeat" | 背景图片在垂直方向和水平方向都拉伸 |

##### borderStyle 的属性描述

| 合法值 |
| :- |
| "black" |
| "white" |

#### SetTabBarStyleSuccess 的属性值 @settabbarstylesuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### SetTabBarStyleFail 的属性值 @settabbarstylefail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 100 | TabBar 不存在 |
| 200 | 参数错误 |

#### SetTabBarStyleComplete 的属性值 @settabbarstylecomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**SetTabBarStyleSuccess**> | 否 |

#### Promise\<SetTabBarStyleSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 




<!-- ## uni.setTabBarItem(options) @settabbaritem -->

## uni.setTabBarItem(options) @settabbaritem

[issues](<https://issues.dcloud.net.cn/?mid=api.page.setTabBar.setTabBarItem>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-tabBar>)


动态设置 tabBar 某一项的内容


### setTabBarItem 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/ui/tab-bar/wx.setTabBarItem.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=setTabBarItem&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 5.22 | 5.14 | 5.0 |
| VDOM |  |  |  | 3.91 | 4.11 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **SetTabBarItemOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| index | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | tabBar 的哪一项，从左边算起，索引从0开始 |
| text | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | tab 上按钮文字 |
| iconPath | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 图片路径 |
| selectedIconPath | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 选中时的图片路径 |
| pagePath | string | 否 | Web: √; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): x; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): x; Android: x; iOS: x; HarmonyOS: x | 页面绝对路径 |
| iconfont | **SetTabBarItemIconFontOptions** | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 字体图标，优先级高于 iconPath |
| visible | boolean | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | tab 是否显示 |
| success | (result: [SetTabBarItemSuccess](#settabbaritemsuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (result: [SetTabBarItemFail](#settabbaritemfail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (result: [SetTabBarItemComplete](#settabbaritemcomplete-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

##### iconfont 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| text | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 字库 Unicode 码 |
| selectedText | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 选中后字库 Unicode 码 |
| fontSize | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 字体图标字号(px) |
| color | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 字体图标颜色 |
| selectedColor | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 字体图标选中颜色 |

#### SetTabBarItemSuccess 的属性值 @settabbaritemsuccess-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |

#### SetTabBarItemFail 的属性值 @settabbaritemfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31<br/>Vapor: Android: 5.22; iOS: 5.14; HarmonyOS: 5.0<br/>VDOM: Android: 3.91; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 描述 |
| :- | :- |
| 100 | TabBar 不存在 |
| 200 | 参数错误 |

#### SetTabBarItemComplete 的属性值 @settabbaritemcomplete-values 

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 |


### 返回值 

| 类型 | 必备 |
| :- | :- |
| Promise\<**SetTabBarItemSuccess**> | 否 |

#### Promise\<SetTabBarItemSuccess> 的属性描述

| 名称 | 类型 | 必备 |
| :- | :- | :- |
| errMsg | string | 是 | 




注意：小程序上无法通过本API动态添加和删除tabbar的item。

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |


## Bug & Tips @tips
- 自 4.23 起，在非 tabbar 页面调用以上 API 会报错：hideTabBar:fail not TabBar page
- uni-app-x harmony 暂不支持隐藏TabBarItem
