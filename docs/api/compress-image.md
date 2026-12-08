::: sourceCode
## uni.compressImage(options) @compressimage

> issues: https://issues.dcloud.net.cn/?mid=api.media.compressImage


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-media

:::

压缩图片

### compressImage 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"微信小程序","href":"https://developers.weixin.qq.com/miniprogram/dev/api/media/image/wx.compressImage.html","role":"platform"},{"title":"支付宝小程序","href":"https://open.alipay.com/portal/zhichi/search?keyword=compressImage&amp;pageIndex=1&amp;pageSize=10&amp;source=doc_top&amp;type=all","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","4.18","4.25","5.0"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","4.41","5.31","4.18","4.25","4.61"]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3,4,5]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3,4,5]}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **CompressImageOptions** | 是 | Web: x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| src | [string.ImageURIString](/uts/data-type.md#ide-string) | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 图片路径，图片的路径，可以是相对路径、临时文件路径、存储文件路径 |
| quality | number | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 压缩质量，范围0～100，数值越小，质量越低，压缩率越高（仅对jpg有效） |
| rotate | number | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 旋转度数，范围0～360 |
| compressedHeight | number | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 压缩后图片的高度，单位为px，若不填写则默认以compressedWidth为准等比缩放 |
| compressedWidth | number | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 压缩后图片的宽度，单位为px，若不填写则默认以compressedHeight为准等比缩放。 |
| success | (callback: [CompressImageSuccess](#compressimagesuccess-values)) => void | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (callback: [CompressImageFail](#compressimagefail-values)) => void | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (callback: any) => void | 否 | 运行环境: Vapor; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） |
| ~~width~~ | string | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 缩放图片的宽度  **已废弃** |
| ~~height~~ | string | 否 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 缩放图片的高度  **已废弃** | 

#### CompressImageSuccess 的属性值 @compressimagesuccess-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| tempFilePath | string | 是 | 运行环境: Vapor; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 4.18; iOS: 4.25; HarmonyOS: 4.61 | 压缩后图片的临时文件路径 |

#### CompressImageFail 的属性值 @compressimagefail-values 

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

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/compress-image/compress-image.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/compress-image/compress-image.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/compress-image/compress-image
```uvue
<template>
    <view>
      <page-head :title="title"></page-head>
      <view class="uni-padding-wrap">
        <view class="image-container">
          <image class="image" :src="beforeCompressPath" mode="aspectFit"></image>
          <image class="image" :src="afterCompressPath" mode="aspectFit"></image>
        </view>
        <view class="uni-title">
          <text class="uni-subtitle-text">压缩前图片信息</text>
        </view>
        <text>{{beforeCompressImageInfo}}</text>
        <view class="uni-title">
          <text class="uni-subtitle-text">压缩后图片信息</text>
        </view>
        <text>{{afterCompressImageInfo}}</text>
        <view class="uni-btn-v">
          <button type="primary" @click="chooseImage">从相册中选取待压缩的图片</button>
        </view>
        <view class="uni-btn-v">
          <button type="primary" @click="compressImage">压缩图片</button>
        </view>
      </view>
      <input-data defaultValue="80" title="压缩质量，范围0～100，数值越小，质量越低，压缩率越高（仅对jpg有效）" type="number"
        @confirm="onQualityConfirm"></input-data>
      <input-data defaultValue="" title="压缩后图片的宽度，单位px" type="string" @confirm="onCompressedWidthConfirm"></input-data>
      <input-data defaultValue="" title="压缩后图片的高度，单位px" type="string" @confirm="onCompressedHeightConfirm"></input-data>
      <input-data defaultValue="0" title="旋转度数，范围0～360" type="number" @confirm="onRotateConfirm"></input-data>
    </view>

    <view class="scroll-view_bottom-fixed"></view>
</template>

<script setup lang="ts">

  type DataType = {
    imageInfoForTest: UTSJSONObject | null,
    imageSrcForTest: string,
    compressedWidth: number | null,
    compressedHeight: number | null
  }

  const title = ref("compressImage")
  const beforeCompressImageInfo = ref("")
  const afterCompressImageInfo = ref("")
  const beforeCompressPath = ref("")
  const afterCompressPath = ref("")
  // #ifndef MP-ALIPAY
  const quality = ref(80)
  // #endif
  // #ifdef MP-ALIPAY
  const quality = ref(60)
  // #endif  
  const rotate = ref(0)
  // 自动化测试
  const data = reactive({
    imageInfoForTest: null,
    imageSrcForTest: '/static/test-image/logo.png',
    compressedWidth: null,
    compressedHeight: null
  } as DataType)

  const compressImage = () => {
    if (beforeCompressPath.value == "") {
      uni.showToast({
        title: "请先选择图片",
        icon: "error"
      });
      return;
    }
    uni.showLoading({
      title: "图片压缩中"
    });
    uni.compressImage({
      src: beforeCompressPath.value,
      quality: quality.value,
      compressedWidth: data.compressedWidth,
      compressedHeight: data.compressedHeight,
      rotate: rotate.value,
      success: (res) => {
        console.log("compressImage success", JSON.stringify(res));
        afterCompressPath.value = res.tempFilePath;
        uni.showToast({
          title: "压缩成功",
          icon: null
        });
        uni.getImageInfo({
          src: res.tempFilePath,
          success: (_res) => {
            afterCompressImageInfo.value = `图片宽度: ${_res.width}\n图片高度: ${_res.height}\n`;
            // #ifdef APP-HARMONY || APP-ANDROID
            const fsm = uni.getFileSystemManager()
            fsm.getFileInfo({
              filePath: res.tempFilePath,
              digestAlgorithm: null,
              success: (res) => {
                afterCompressImageInfo.value = afterCompressImageInfo.value.concat(`图片大小: ${res.size}KB`);
              }
            })
            // #endif
          }
        });
      },
      fail: (err) => {
        uni.showModal({
          title: "压缩图片失败",
          content: JSON.stringify(err),
          showCancel: false
        });
      },
      complete: (_) => {
        uni.hideLoading();
      }
    });
  }

  const chooseImage = () => {
    uni.chooseImage({
      count: 1,
      sizeType: ["original"],
      // #ifdef APP-ANDROID
      albumMode:"system",
      // #endif
      sourceType: ["album"],
      success: (res) => {
        beforeCompressPath.value = res.tempFilePaths[0];
        uni.getImageInfo({
          src: res.tempFilePaths[0],
          success: (_res) => {
            beforeCompressImageInfo.value = `图片宽度: ${_res.width}\n图片高度: ${_res.height}\n`;
            // #ifdef APP-HARMONY || APP-ANDROID
            const fsm = uni.getFileSystemManager()
            fsm.getFileInfo({
              filePath: res.tempFilePaths[0],
              digestAlgorithm: null,
              success: (res) => {
                beforeCompressImageInfo.value = beforeCompressImageInfo.value.concat(`图片大小: ${res.size}KB`);
              },
              fail: (err) => {
                console.log(err);
              }
            })
            // #endif
          }
        });
      }
    });
  }

  const onQualityConfirm = (value: number) => {
    quality.value = value;
  }

  const onCompressedWidthConfirm = (value: string) => {
    data.compressedWidth = parseInt(value);
  }

  const onCompressedHeightConfirm = (value: string) => {
    data.compressedHeight = parseInt(value);
  }

  const onRotateConfirm = (value: number) => {
    rotate.value = value;
  }

  const testCompressImage = () => {
    uni.compressImage({
      src: data.imageSrcForTest,
      quality: 50,
      compressedWidth: 100,
      compressedHeight: 100,
      success: (res) => {
        uni.getImageInfo({
          src: res.tempFilePath,
          success: (_res) => {
            // #ifdef APP-HARMONY || APP-ANDROID
            const fsm = uni.getFileSystemManager()
            fsm.getFileInfo({
              filePath: data.imageSrcForTest,
              digestAlgorithm: null,
              success: (imageInfo) => {
                fsm.getFileInfo({
                  filePath: res.tempFilePath,
                  digestAlgorithm: null,
                  success: (res) => {
                    data.imageInfoForTest = {
                      "width": _res.width,
                      "height": _res.height,
                      "isSizeReduce": res.size < imageInfo.size
                    };
                  }
                })
              }
            })
            // #endif
          }
        });
      },
      fail: (_) => {
        data.imageInfoForTest = null;
      }
    });
  }

  defineExpose({
    data,
    testCompressImage
  })
</script>

<style>
  .image {
    flex: 1;
  }

  .image-container {
    flex-direction: row;
  }
</style>

```
:::

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | 运行环境: Vapor; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |


## Tips

- quality属性
  - Android、iOS平台：仅对JPG格式图片生效，非JPG格式图片quality属性始终为100。
  - HarmonyOS 平台：对 JPG、HEIF 生效，其他为100。[详情](https://developer.huawei.com/consumer/cn/doc/harmonyos-faqs/faqs-image-4?ha_source=Dcloud&ha_sourceId=89000448)
- Android平台仅支持对JPG格式图片进行压缩，其他格式会被压缩为JPG格式。如果对带有透明度的png压缩成jpg会丢失透明度变成黑色。iOS平台支持对JPG和PNG格式进行压缩。
- HarmonyOS 平台支持对 JPG（透明色将变为黑色）、HEIF、PNG（转为 JPG，透明色将变为黑色） 格式进行压缩。
