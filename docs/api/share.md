<!-- ## uni.share(options) @share -->

::: sourceCode
## uni.share(options) @share

> issues: https://issues.dcloud.net.cn/?mid=api.share.share


> 源码: https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-share

:::

分享


> Android、iOS平台从 HBuilderX5.08 版本开始支持微信分享  

### share 兼容性 <Help /> 
<CompatibilityTable mode="table" table='{"headers":[{"title":"运行环境","role":"environment"},{"title":"Web","role":"platform"},{"title":"Android","role":"platform"},{"title":"iOS","role":"platform"},{"title":"HarmonyOS","role":"platform"}],"rows":[["Vapor","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","5.08","5.08","5.0"],["VDOM","&lt;a style=\"color:unset;\" href=\"https://vote.dcloud.net.cn/#/?name=uni-app%20x\"&gt;x&lt;/a&gt;","5.08","5.08","4.81"]],"rowMetadata":[{"group":0,"environment":"vapor","sharedColumns":[1,2,3]},{"group":0,"environment":"vdom","sharedColumns":[1,2,3]}],"status":"PARTIALLY_SUPPORTED"}' />


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **ShareOptions** | 是 | Web: x |

#### options 的属性描述

| 名称 | 类型 | 必备 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- |  :-: | :- |
| provider | string | 否 | weixin | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 分享服务提供商，通过 [uni.getProvider](https://doc.dcloud.net.cn/uni-app-x/api/provider.html) 获取,如果不设置则默认 weixin |
| type | number | 否 | 0 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 分享类型。默认图文0 |
| title | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 标题 |
| scene | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 场景 |
| summary | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 摘要 |
| href | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 跳转链接 |
| imageUrl | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 图片地址 |
| mediaUrl | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 音视频地址 |
| miniProgram | **ShareMiniProgramShareOptions** | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 分享小程序 |
| openCustomerServiceChat | boolean | 否 | false | Web: x; Android: x; iOS: x; HarmonyOS: 5.0 | 是否启用拉起客服功能，为 true 时除 `corpid`、`customerUrl` 外其他参数无效 |
| corpid | string | 否 |  | Web: x; Android: x; iOS: x; HarmonyOS: 5.0 | 客服ID，`openCustomerServiceChat` 为 true 时必填<br/> |
| customerUrl | string | 否 |  | Web: x; Android: x; iOS: x; HarmonyOS: 5.0 | 客服的页面路径，`openCustomerServiceChat` 为 true 时必填<br/> |
| success | (result: ShareSuccess) => void | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 接口调用成功的回调函数 |
| fail | (result: [ShareFail](#sharefail-values)) => void | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 接口调用失败的回调函数 |
| complete | (result: any) => void | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

##### type 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 0 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 图文 |
| 1 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 纯文字 |
| 2 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 纯图片 |
| 3 | 运行环境: Vapor; Web: x; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: x; Android: x; iOS: x; HarmonyOS: x | 音乐 |
| 4 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 视频 |
| 5 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 小程序 |

##### scene 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| "WXSceneSession" | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 分享到聊天界面 |
| "WXSceneTimeline" | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 分享到朋友圈 |
| "WXSceneFavorite" | 运行环境: Vapor; Web: x; Android: x; iOS: x; HarmonyOS: x; 运行环境: VDOM; Web: x; Android: x; iOS: x; HarmonyOS: x | 分享微信收藏 |

##### miniProgram 的属性描述

| 名称 | 类型 | 必备 | 默认值 | 兼容性 | 描述 |
| :- | :- | :- | :- |  :-: | :- |
| id | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 微信小程序原始id |
| path | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 点击链接进入的页面 |
| type | number | 否 | 0 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 微信小程序版本类型，默认为0。 |
| webUrl | string | 否 |  | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 兼容低版本的网页链接 |

###### type 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 0 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 正式版 |
| 1 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 测试版 |
| 2 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 体验版 |

#### ShareFail 的属性值 @sharefail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 错误码 |
| errSubject | string | 是 | Web: x | 统一错误主题（模块）名称 |
| data | any | 否 | Web: x | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 | Web: x |  |

#### errCode 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 4000500 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 未找到微信APPID,请确认 manifest.json 中配置信息是否正确 |
| 4000501 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 该场景字段当前不支持 |
| 4000502 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 该场景字段未匹配到 |
| 4000503 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 分享类型不匹配，请确认类型是否正确 |
| 4000504 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 参数填写错误 |
| 4000505 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 请求微信接口失败 |
| 4000506 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 暂不支持该类型的分享 |
| 4000507 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 图片下载失败 |
| 4000508 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 加载本地文件失败 |
| 4000509 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 获取缩略图失败 |
| 4000510 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 微信可能未安装 |
| 4000511 | 运行环境: Vapor; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 5.0; 运行环境: VDOM; Web: x; Android: 5.08; iOS: 5.08; HarmonyOS: 4.81 | 分享失败 |




### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/share/share.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/share/share.uvue) 
>
> 该 API 不支持 Web，请运行 hello uni-app x 到 App 平台体验 

::: preview
> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/share/share
```uvue
<template>
    <view>
    <page-head :title="title"></page-head>
    <view class="uni-list-cell-padding status-box">
      <view class="uni-title uni-common-mt">
        <text class="uni-title-text share-text">分享内容：</text>
      </view>
      <textarea class="share-content"
        :auto-height=" true" :value="shareContent"></textarea>
    </view>
    <view class="uni-list-cell-padding status-box">
      <view class="uni-title uni-common-mt">
        <text class="uni-title-text share-text">分享图片：</text>
      </view>
      <view style="flex-wrap: wrap;">
        <image v-if="imageURL != null" style="width: 104px; height: 104px;" :src="imageURL">
        </image>
        <image v-else class="uni-uploader__input-box" @tap="chooseImage" src="/static/plus.png"></image>
      </view>
    </view>
    <view class="uni-list-cell-padding status-box">
      <view class="uni-title uni-common-mt">
        <text class="uni-title-text share-text">分享类型：</text>
      </view>
      <radio-group class="uni-row" @change="typeChange">
        <view class="uni-common-mt share-radio"><radio value="0" :checked="true" /><text>图文</text></view>
        <view class="uni-common-mt share-radio"><radio value="1" /><text>纯文字</text></view>
        <view class="uni-common-mt share-radio"><radio value="2" /><text>纯图片</text></view>
      </radio-group>
    </view>
    <view class="uni-list-cell-padding status-box">
      <view class="uni-title uni-common-mt">
        <text class="uni-title-text share-text">分享到：</text>
      </view>
      <radio-group class="uni-row" style="flex-wrap: wrap;" @change="sceneChange">
        <view class="uni-common-mt share-radio"><radio value="WXSceneSession" :checked="true" /><text>聊天界面</text></view>
        <view class="uni-common-mt share-radio"><radio value="WXSceneTimeline" /><text>朋友圈</text></view>
        <view class="uni-common-mt share-radio"><radio value="WXSceneFavorite" :disabled="true" style="color: gray;" /><text>微信收藏（暂不支持）</text></view>
      </radio-group>
    </view>

    <view class="uni-padding-wrap uni-common-mt">
      <button type="primary" @click="share">分享</button>
    </view>
    </view>
</template>

<script setup lang="ts">
  const scene = ref('WXSceneSession')
  const type = ref(0)

  const typeChange = (e : UniRadioGroupChangeEvent) => {
    type.value = parseInt(e.detail.value)
  }
  const sceneChange = (e : UniRadioGroupChangeEvent) => {
    scene.value = e.detail.value
  }

  const title = ref('share')
  const shareContent = ref('uni-app x 可以分享内容到微信了！')
  const imageURL = ref<string | null>(null)

  function chooseImage() {
    uni.chooseImage({
      count: 1,
      success: (res) => {
        imageURL.value = res.tempFilePaths[0]
      },
      fail: (err) => {
        console.log("err: ", JSON.stringify(err));
        uni.showToast({
          title: "choose image error.code:" + err.errCode + ";message:" + err.errMsg,
          position: "bottom"
        })
      }
    })
  }

  function share() {
    uni.showLoading({
      title: "正在分享......"
    })
    console.log('scene.value: ', scene.value);
    uni.share({
      provider: 'weixin',
      title: '微信分享',
      scene: scene.value,
      type: type.value,
      href: "https://uniapp.dcloud.net.cn/api/plugins/share.html",
      summary: shareContent.value,
      imageUrl: imageURL.value,
      success(res) {
        uni.hideLoading()
        uni.showToast({
          title: '分享成功'
        })
      },
      fail(e) {
        uni.hideLoading()
        uni.showToast({
          title: e.errMsg
        })
      }
    })
  }
</script>

<style>
  .uni-uploader__input-box {
    margin: 5px;
    width: 104px;
    height: 104px;
    border: 1px solid #D9D9D9;
  }

  .status-box {
    background-color: var(--list-background-color, #ffffff);
    margin: 0 20px;
  }

  .share-text,
  .share-radio {
    color: var(--text-color, #333333);
  }

  .share-radio {
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  .share-content {
    max-height: 100px;
    padding: 10px;
    color: #333333;
    background-color: aliceblue;
    border: 1px solid black;
  }

  @media (prefers-color-scheme: dark) {
    .share-content {
      color: var(--text-color, #ffffff);
      background-color: var(--list-background-color, #2d2d2d);
      border-color: var(--border-color, rgba(255, 255, 255, 0.1));
    }

    .uni-uploader__input-box {
      border-color: var(--border-color, rgba(255, 255, 255, 0.1));
    }
  }
</style>

```
:::



### 分享provider对象描述 @providerdes

UniShareWeixinProvider(微信分享)继承自 [UniProvider](./provider.md#uniprovider)


| 名称           | 类型      | 必备 | 默认值  | 描述                                  |
| -------------- | --------- | ---- | ------ | ------------------------------------- |
| isWeChatInstalled     | boolean   | 是    | -      | 判断微信是否安装 |


## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | 运行环境: Vapor; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 5.0; 运行环境: VDOM; Web: 4.0; 微信小程序: 4.41; 支付宝小程序: 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61; 运行环境: VDOM UTS 插件; Web: ; 微信小程序: ; 支付宝小程序: ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

## 自定义分享provider接入到uni API @customprovider

背景：目前uni-app x引擎已经内置了微信分享。但分享SDK还有很多，比如微博、抖音分享。

以往这些SDK可以通过独立插件的方式集成到uni-app x中，但需要提供单独的API给开发者使用。

uni-app x从4.25起，开放了provider自接入机制，让三方SDK可以以[provider](./provider.md)方式被开发者集成。

开发一个UTS插件，对接uni规范化的API、错误信息描述等实现自己的分享插件，这样插件使用者就可以通过uni的标准API使用三方SDK。

举个例子，开发者想使用uni.share()的方式调用XX分享，但是内置分享api不支持，

那只需要按照下面四个步骤实现即可:

第一步，新建一个UTS插件，在interface.uts 中定义接口，UniShareProvider，代码如下

```ts
export interface UniShareWeixinProvider extends UniShareProvider{}
```

第二步，在app-android或者app-ios的index.uts中实现接口，代码如下

```ts
import { UniShareWeixinProvider } from '../interface.uts'
export class UniShareWeixinProviderImpl implements UniShareWeixinProvider {
	override id : String = "XX" // id必须有插件作者前缀，避免冲突，避免不同插件作者的插件id重名
	override description : String = "XX的描述"
	override isAppExist : boolean | null = null

	constructor(){}

	override share(options : ShareOptions) {
		//todo 具体逻辑，接收uni规范的入参，进行业务处理，返回uni规范的返回值。如遇到错误，按uni的规范返回错误码
	}
}
```

第三步，在manifest.json中配置

```ts
  "app": {
    "distribute": {
      /* android打包配置 */
      "modules": {
        "uni-share":{
          "XX":{}
        }
      }
    }
  }
```

第四步，打包自定义基座然后运行

### Bug&Tips @bug_tips

- HarmonyOS 平台分享图片时仅支持 jpeg/png 类型的图片
  - 分享视频，大小不能超过 64KB
  - 分享图片，大小不支持超过 100KB
- HarmonyOS 平台分享携带文本时
  - title 不支持超过 512 个字节
  - summary 不支持超过 1024 个字节
- 鸿蒙平台，HBuilderX 4.87 及以下版本，分享时有图片大于 20 KB 会出现分享失败的问题。临时方案是下载 [har包](https://web-ext-storage.dcloud.net.cn/temp/uni_modules__uni_share_weixin_x.har)并改名为 `uni_modules__uni_share_weixin.har`，放到 `项目根目录/harmony-configs/libs/` 目录下重新编译运行到手机。高版本不存在此问题

### 注意
- App平台开发微信分享，无需自定义基座，真机运行可直接开发
- App平台判断微信是否安装可以通过`uni.getProvider`的方式，详见[uni.getProvider](https://doc.dcloud.net.cn/uni-app-x/api/provider.html#getprovider)

```ts
   uni.getProvider({
      service: "share",
      success: (e) => {
         const provider = e.providers.find((item): boolean => {
            return item.id == 'weixin'
         })

          // #ifdef APP-ANDROID
          if (provider != null && provider instanceof UniPaymentWxpayProvider && !((provider as UniPaymentWxpayProvider).isWeChatInstalled)) {
            console.log('WeChat 没有安装')
          } else {
             console.log('WeChat 已安装')
          }
          // #endif
          // #ifdef APP-IOS
          if (provider != null && ((provider as UniPaymentWxpayProvider).isWeChatInstalled == undefined || ((provider as UniPaymentWxpayProvider).isWeChatInstalled != null && (provider as UniPaymentWxpayProvider).isWeChatInstalled == false))) {
            console.log('WeChat 没有安装')
          } else {
            console.log('WeChat 已安装')
          }
          // #endif
      },
      fail: (e) => {
         console.log("获取分享通道失败：", e);
      }
   })
```
- **app需要在根目录manifest.json文件中配置`uni-share`节点，详见 [https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-modules.html#uni-share模块配置](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-modules.html#uni-share)**

#### iOS 微信分享注意事项 @ios-weixin-share

**1. 微信 SDK 的结果回传机制** 

iOS 微信分享结果由微信通过 SDK 回调返回，依赖微信主动回到 App 并触发 URL Scheme 或 Universal Link。正常流程通常是 `App → 微信 → App`；首次分享或触发安全验证时，流程可能是 `App → 微信 → App → 微信 → App`。

用户通过系统多任务界面或系统手势直接切回 App 时，iOS 只会产生 App 回到前台的生命周期事件，不会同时提供本次分享的结果。因此：

- 在 uni-app x 中，页面 `onShow` 只表示页面重新显示（通常意味着 App 回到了前台），不能作为 `uni.share` 成功、取消或失败的依据；业务结果应以 `success` 或 `fail` 回调为准；
- 仅手动切回 App 时，uni.share api 不保证触发 `success`、`fail` 或 `complete` 回调。

安全验证流程中的中间返回可能只是校验流程的一部分，不能视为分享结束；最终结果仍以微信 SDK 回传的分享响应为准。

**2. 当前 iOS api 行为说明**

- 微信 SDK 的分享响应不携带分享请求的 `requestId` 或代次信息，无法仅凭响应确认它属于哪一次分享；
- 分享已交给微信但没有收到结果时，不能推断为取消或失败；本地等待期限最多为 120 秒，超时后不会补发 `success`、`fail` 或 `complete`；
- 分享已提交给微信且 App 已返回前台后，用户再次主动发起新的分享时，前一次未完成的请求会以 `4000511` 结束，新的分享请求可以继续执行。

`4000511` 可能表示分享等待冲突、用户取消、分享被拒绝或其他本地等待错误，不能仅凭错误码将其解释为“用户取消分享”；应结合 `errMsg` 判断。`4000505` 表示微信 SDK 明确拒绝发起分享。

**3. 业务调用建议**

业务代码应遵循以下原则：

- 不要在 `onShow` 中调用 `uni.share`，也不要把 `onShow` 当作分享结果回调；
- 不要因为 `onShow` 或没有收到回调就自动重试分享，避免重复发送内容；
- 不要将 iOS 微信分享回调作为严格的分享代次凭证，也不要仅凭回调确认某一条业务记录已经完成分享；
- 不要依赖 `complete` 必然执行来关闭 loading。iOS 手动返回 App 且微信未回传结果时，业务回调可能不会执行；
- 分享期间应避免连续调用 `uni.share`。如果用户明确再次点击分享，可以发起新的调用，但应处理前一次请求收到 `4000511` 的情况。

例如，页面可以使用调用序号隔离旧请求的回调，并在页面重新显示时恢复 UI 状态：

```ts
const sharePending = ref(false)
let shareSequence = 0
let loadingRequestId : number | null = null
let loadingPage : any | null = null

const hideShareLoading = (requestId : number) => {
  if (loadingRequestId != requestId) return
  loadingRequestId = null
  sharePending.value = false
  if (loadingPage != null) {
    uni.hideLoading({ loadingPage })
    loadingPage = null
  }
}

onShow(() => {
  // 仅恢复 UI，不代表分享成功或失败。
  if (loadingRequestId != null) hideShareLoading(loadingRequestId!)
})

const share = () => {
  if (sharePending.value) return

  shareSequence++
  const requestId = shareSequence
  loadingRequestId = requestId
  sharePending.value = true
  loadingPage = uni.showLoading({ title: '正在分享...' })

  uni.share({
    provider: 'weixin',
    // ...其他分享参数
    success: () => {
      if (requestId != shareSequence) return
      hideShareLoading(requestId)
    },
    fail: (error) => {
      if (requestId != shareSequence) return
      hideShareLoading(requestId)
      // 根据 error.errCode 和 error.errMsg 展示具体结果
    },
    complete: () => {
      hideShareLoading(requestId)
    },
  })
}
```

上述代码中的 `onShow` 只负责恢复交互状态；分享结果仍以 `success` 和 `fail` 回调为准。业务不应根据 `onShow` 自行补发 `fail`，也不应将没有回调解释为用户取消。
