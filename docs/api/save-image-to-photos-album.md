<!-- ## uni.saveImageToPhotosAlbum(options) @saveimagetophotosalbum -->

::: sourceCode
## uni.saveImageToPhotosAlbum(options) @saveimagetophotosalbum

> issues: https://issues.dcloud.net.cn/?mid=api.media.saveImageToPhotosAlbum


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-media

:::

保存图片到系统相册

### saveImageToPhotosAlbum 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/miniprogram/dev/api/media/image/wx.saveImageToPhotosAlbum.html","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=saveImageToPhotosAlbum&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","3.9","4.11","5.0"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","3.9","4.11","4.61"]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3,4,5]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3,4,5]}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **SaveImageToPhotosAlbumOptions** | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| filePath | [string.ImageURIString](/uts/data-type.md#ide-string) | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片文件路径，可以是临时文件路径也可以是永久文件路径，不支持网络图片路径 |
| success | (callback: [SaveImageToPhotosAlbumSuccess](#saveimagetophotosalbumsuccess-values)) => void | 否 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (callback: [SaveImageToPhotosAlbumFail](#saveimagetophotosalbumfail-values)) => void | 否 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (callback: any) => void | 否 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### SaveImageToPhotosAlbumSuccess 的属性值 @saveimagetophotosalbumsuccess-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| path | string | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 保存到相册的图片路径 |

#### SaveImageToPhotosAlbumFail 的属性值 @saveimagetophotosalbumfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 | Web: x | 统一错误主题（模块）名称 |
| data | any | 否 | Web: x | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 | Web: x |  |

#### errCode 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 1101001 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 用户取消 |
| 1101002 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | urls至少包含一张图片地址 |
| 1101003 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 文件不存在 |
| 1101004 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片加载失败 |
| 1101005 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 未获取权限 |
| 1101006 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片或视频保存失败 |
| 1101007 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片裁剪失败 |
| 1101008 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 拍照或录像失败 |
| 1101009 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片压缩失败 |
| 1101010 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 其他错误 |




### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/save-image-to-photos-album/save-image-to-photos-album.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/save-image-to-photos-album/save-image-to-photos-album.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/save-image-to-photos-album/save-image-to-photos-album
```uvue
<template>
    <page-head :title="title"></page-head>
    <view class="uni-padding-wrap">
      <image class="image" src="/static/test-image/logo.png"></image>
      <button class="margin-top-10" type="primary" @click="saveImage">将图片保存到手机相册</button>
    </view>
</template>

<script setup lang="ts">
  const title = ref("saveImageToPhotosAlbum")

  type TestStateType = {
    success : boolean
  }

  // 使用reactive避免ref数据在自动化测试中无法访问
  const testState = reactive({
    success: false
  } as TestStateType)

  const saveImage = () => {
    uni.saveImageToPhotosAlbum({
      filePath: "/static/test-image/logo.png",
      success: (res) => {
        console.log("saveImageToPhotosAlbum success", JSON.stringify(res));
        uni.showToast({
          position: "center",
          icon: "none",
          title: "图片保存成功，请到手机相册查看"
        });
        testState.success = true;
      },
      fail: (err) => {
        uni.showModal({
          title: "保存图片到相册失败",
          content: JSON.stringify(err),
          showCancel: false
        });
        testState.success = false;
      }
    })
  }

  defineExpose({
    testState,
    saveImage
  })

</script>

<style>
  .margin-top-10 {
    margin-top: 10px;
  }

  .image {
    width: 196px;
    height: 196px;
    align-self: center;
  }
</style>

```
:::



## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | 运行环境: Vapor; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

