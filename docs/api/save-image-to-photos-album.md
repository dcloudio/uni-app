<!-- ## uni.saveImageToPhotosAlbum(options) @saveimagetophotosalbum -->

## uni.saveImageToPhotosAlbum(options) @saveimagetophotosalbum

[issues](<https://issues.dcloud.net.cn/?mid=api.media.saveImageToPhotosAlbum>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-media>)


保存图片到系统相册

### saveImageToPhotosAlbum 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/media/image/wx.saveImageToPhotosAlbum.html>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=saveImageToPhotosAlbum&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| <a style="color:unset;" href="https://vote.dcloud.net.cn/#/?name=uni-app%20x">x</a> | 4.41 | 5.31 | 3.9 | 4.11 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 | 兼容性 |
| :- | :- | :- |  :-: |
| options | **SaveImageToPhotosAlbumOptions** | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/api/media/image/wx.saveImageToPhotosAlbum.html>): 4.41; [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=saveImageToPhotosAlbum&pageIndex=1&pageSize=10&source=doc_top&type=all>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| filePath | [string.ImageURIString](/uts/data-type.md#ide-string) | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片文件路径，可以是临时文件路径也可以是永久文件路径，不支持网络图片路径 |
| success | (callback: [SaveImageToPhotosAlbumSuccess](#saveimagetophotosalbumsuccess-values)) => void | 否 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 接口调用成功的回调函数 |
| fail | (callback: [SaveImageToPhotosAlbumFail](#saveimagetophotosalbumfail-values)) => void | 否 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (callback: any) => void | 否 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

#### SaveImageToPhotosAlbumSuccess 的属性值 @saveimagetophotosalbumsuccess-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| path | string | 是 | Web: x; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 保存到相册的图片路径 |

#### SaveImageToPhotosAlbumFail 的属性值 @saveimagetophotosalbumfail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 | Web: x | 统一错误主题（模块）名称 |
| data | any | 否 | Web: x | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 | Web: x |  |

#### errCode 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 1101001 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 用户取消 |
| 1101002 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | urls至少包含一张图片地址 |
| 1101003 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 文件不存在 |
| 1101004 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片加载失败 |
| 1101005 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 未获取权限 |
| 1101006 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片或视频保存失败 |
| 1101007 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片裁剪失败 |
| 1101008 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 拍照或录像失败 |
| 1101009 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片压缩失败 |
| 1101010 | Web: x; Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 其他错误 |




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
			<button class="margin-top-10" type="primary" @click="saveImageFromCachePath">将缓存文件保存到手机相册</button>
		</view>
</template>

<script setup lang="ts">
	const title = ref("saveImageToPhotosAlbum")

	// 64x64 红色 PNG，用于模拟 canvas 2d 生成的图片内容
	const DEMO_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAYklEQVR42u3QMREAAAgAoe9fWnN4MlCApuazBAgQIECAAAECBAgQIECAAAECBAgQIECAAAECBAgQIECAAAECBAgQIECAAAECBAgQIECAAAECBAgQIECAAAECBAgQIECAgPsWQ4jh0jwfLk0AAAAASUVORK5CYII='

	type TestStateType = {
		success : boolean
		cacheFilePath : string
		cacheSaveSuccess : boolean
		cacheSaveError : string
	}

	function createTestState() : TestStateType {
		return {
			success: false,
			cacheFilePath: '',
			cacheSaveSuccess: false,
			cacheSaveError: ''
		}
	}

	// 使用reactive避免ref数据在自动化测试中无法访问
	const testState = reactive(createTestState())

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

	// 模拟业务场景：先用 FileSystemManager 在 uni.env.CACHE_PATH 下写出图片，
	// （HarmonyOS 上 CACHE_PATH 为 unifile://cache/ 协议路径），再保存该路径到相册
	const saveImageFromCachePath = () => {
		// #ifdef APP
		const cachePath = uni.env.CACHE_PATH
		const filePath = cachePath.endsWith('/') ? cachePath + 'save-image-to-photos-album-demo.png' : cachePath + '/save-image-to-photos-album-demo.png'
		testState.cacheFilePath = filePath
		testState.cacheSaveSuccess = false
		testState.cacheSaveError = ''
		uni.getFileSystemManager().writeFile({
			filePath,
			data: uni.base64ToArrayBuffer(DEMO_PNG_BASE64),
			success: (_ : FileManagerSuccessResult) => {
				uni.saveImageToPhotosAlbum({
					filePath,
					success: (_ : SaveImageToPhotosAlbumSuccess) => {
						testState.cacheSaveSuccess = true
					},
					fail: (err) => {
						testState.cacheSaveError = JSON.stringify(err)
						console.log("saveImageToPhotosAlbum(cachePath) fail", testState.cacheSaveError)
					}
				})
			},
			fail: (res : IUniError) => {
				testState.cacheSaveError = JSON.stringify(res)
				console.log("writeFile(cachePath) fail", testState.cacheSaveError)
			}
		})
		// #endif
	}

	defineExpose({
		testState,
		saveImage,
		saveImageFromCachePath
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
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

