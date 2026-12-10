## uni.getImageInfo(options) @getimageinfo

[issues](<https://issues.dcloud.net.cn/?mid=api.media.getImageInfo>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-media>)


获取图片信息

### getImageInfo 兼容性 <Help /> 
| 运行环境 | Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/media/image/wx.getImageInfo.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getImageInfo&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- | --- |
| Vapor | 4.0 | 4.41 | 5.31 | 4.18 | 4.25 | 5.0 |
| VDOM |  |  |  |  |  | 4.61 |


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **GetImageInfoOptions** | 是 | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/media/image/wx.getImageInfo.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=getImageInfo&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| src | [string.ImageURIString](/uts/data-type.md#ide-string) | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 图片的路径，可以是相对路径，临时文件路径，存储文件路径，网络图片路径 |
| success | (callback: [GetImageInfoSuccess](#getimageinfosuccess-values)) => void | 否 | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (callback: [GetImageInfoFail](#getimageinfofail-values)) => void | 否 | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (callback: any) => void | 否 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### GetImageInfoSuccess 的属性值 @getimageinfosuccess-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| width | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 图片宽度，单位px |
| height | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 图片高度，单位px |
| path | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 返回图片的本地路径 |
| orientation | string | 否 | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 |  |
| type | string | 否 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 返回图片的格式 |

#### orientation 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| "up" | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 默认方向 |
| "down" | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 旋转 180 度 |
| "left" | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 逆时针旋转 90 度 |
| "right" | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 顺时针旋转 90 度 |
| "up-mirrored" | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 默认方向并水平翻转 |
| "down-mirrored" | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 旋转 180 度并水平翻转 |
| "left-mirrored" | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 逆时针旋转 90 度并水平翻转 |
| "right-mirrored" | Android: 4.18; iOS: 4.25<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 顺时针旋转 90 度并水平翻转 |

#### GetImageInfoFail 的属性值 @getimageinfofail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 1101001 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 用户取消 |
| 1101002 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | urls至少包含一张图片地址 |
| 1101003 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 文件不存在 |
| 1101004 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 图片加载失败 |
| 1101005 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 未获取权限 |
| 1101006 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 图片或视频保存失败 |
| 1101007 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 图片裁剪失败 |
| 1101008 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 拍照或录像失败 |
| 1101009 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 图片压缩失败 |
| 1101010 | Android: 3.9; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61 | 其他错误 |






### tips
web平台读取图片的exif信息，需要引入三方库。考虑到影响web runtime的体积大小，这些三方库并没有内置在uni-app x中。

目前比较主流的库是ExifReader，开发者可自行使用。

### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/get-image-info/get-image-info.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/get-image-info/get-image-info.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/get-image-info/get-image-info

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/get-image-info/get-image-info

>示例
```vue
<template>
    <page-head :title="title"></page-head>
    <view class="uni-padding-wrap">
      <view class="uni-title">
        <text class="uni-subtitle-text">获取本地相对路径图片信息</text>
      </view>
      <image class="image" :src="relativeImagePath" mode="aspectFit"></image>
      <text class="margin-top-10">{{absoluteImageInfo}}</text>
      <view class="uni-title">
        <text class="uni-subtitle-text">获取网络路径图片信息</text>
      </view>
      <image class="image" :src="remoteImagePath" mode="aspectFit"></image>
      <text class="margin-top-10">{{remoteImageInfo}}</text>
      <view class="uni-title">
        <text class="uni-subtitle-text">获取本地绝对路径图片信息</text>
      </view>
      <image class="image" :src="absoluteImagePath" mode="aspectFit"></image>
      <text class="margin-top-10">{{relativeImageInfo}}</text>
      <view class="uni-btn-v">
        <button type="primary" @click="chooseImage">拍摄照片或从相册中选择照片</button>
      </view>
    </view>
</template>

<script setup lang="ts">
  type TestStateType = {
    imageInfoForTest: UTSJSONObject | null,
    autoTest: boolean
  }

  const title = ref("getImageInfo")
  const relativeImagePath = ref("/static/test-image/logo.png")
  const relativeImageInfo = ref("")
  const absoluteImagePath = ref("")
  const absoluteImageInfo = ref("")
  const remoteImagePath = ref("https://request.dcloud.net.cn/api/http/contentType/image/png")
  const remoteImageInfo = ref("")
  // 自动化测试
  const testState = reactive({
    imageInfoForTest: null as UTSJSONObject | null,
    autoTest: false
  } as TestStateType)

  const chooseImage = () => {
    uni.chooseImage({
      count: 1,
      success: (res) => {
        absoluteImagePath.value = res.tempFilePaths[0];
        uni.getImageInfo({
          src: res.tempFilePaths[0],
          success: (_res) => {
            console.log("getImageInfo success", JSON.stringify(_res));
            relativeImageInfo.value = `图片宽度: ${_res.width}\n图片高度: ${_res.height}\n图片路径: ${_res.path}\n图片方向: ${_res.orientation}\n图片格式: ${_res.type}`;
          },
          fail: (err) => {
            uni.showModal({
              title: "获取图片信息失败",
              content: JSON.stringify(err),
              showCancel: false
            });
          }
        });
      }
    });
  }

  onLoad((options : OnLoadOptions) => {
    testState.autoTest = options['autoTest'] == 'true'
  })

  onReady(() => {
    uni.getImageInfo({
      src: relativeImagePath.value,
      success: (res) => {
        console.log("getImageInfo success", JSON.stringify(res));
        absoluteImageInfo.value = `图片宽度: ${res.width}\n图片高度: ${res.height}\n图片路径: ${res.path}\n图片方向: ${res.orientation}\n图片格式: ${res.type}`;
        testState.imageInfoForTest = {
          "width": res.width,
          "height": res.height,
          "path": res.path.slice(res.path.indexOf('static/') + 'static/'.length),
          "orientation": res.orientation,
          "type": res.type
        };
      },
      fail: (err) => {
        uni.showModal({
          title: "获取图片信息失败",
          content: JSON.stringify(err),
          showCancel: false
        });
        testState.imageInfoForTest = null;
      }
    });
    uni.getImageInfo({
      src: remoteImagePath.value,
      success: (res) => {
        console.log("getImageInfo success", JSON.stringify(res));
        if (testState.autoTest) {
          remoteImageInfo.value = `图片宽度: ${res.width}\n图片高度: ${res.height}\n图片方向: ${res.orientation}\n图片格式: ${res.type}`;
        } else {
          remoteImageInfo.value = `图片宽度: ${res.width}\n图片高度: ${res.height}\n图片路径: ${res.path}\n图片方向: ${res.orientation}\n图片格式: ${res.type}`;
        }
      },
      fail: (err) => {
        uni.showModal({
          title: "获取图片信息失败",
          content: JSON.stringify(err),
          showCancel: false
        });
      }
    });
  })

  defineExpose({
    testState,
    chooseImage
  })
</script>

<style>
  .image {
    align-self: center;
  }

  .margin-top-10 {
    margin-top: 10px;
  }
</style>

```

:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11<br/>Vapor: HarmonyOS: 5.0<br/>VDOM: HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

