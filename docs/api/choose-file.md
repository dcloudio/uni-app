<!-- ## uni.chooseFile(options) @choosefile -->

## uni.chooseFile(options) @choosefile

[issues](<https://issues.dcloud.net.cn/?mid=api.media.chooseFile>) | [源码](<https://github.com/dcloudio/uni-app/tree/uni-app-x-alpha/src/uni_modules/uni-media>)


从本地选择文件


### chooseFile 兼容性 <Help /> 
| Web | [微信小程序](<https://developers.weixin.qq.com/doc/search?q=chooseFile&sector=miniprogram>) | [支付宝小程序](<https://open.alipay.com/portal/zhichi/search?keyword=chooseFile&pageIndex=1&pageSize=10&source=doc_top&type=all>) | Android | iOS | HarmonyOS |
| --- | --- | --- | --- | --- | --- |
| 4.0 | 4.41 | 5.31 | 4.51 | 4.61 | 4.61 |


### 参数 

| 名称 | 类型 | 必填 |
| :- | :- | :- |
| options | **ChooseFileOptions** | 是 |

#### options 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| count | number | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 最多可以选择的文件数，默认100,注意Android中count只会决定是否是单选/多选，如果count>1 是多选效果，等于1为单选效果, |
| type | string | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 选择文件的类型，默认all，可选<br/>- image: 选择图片文件<br/>- video: 选择视频文件<br/>- audio: 选择音频文件<br/>- all: 默认值，选择本地文件，包含图片和视频 |
| extension | Array&lt;string&gt; | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 5.41; iOS: 5.41; HarmonyOS: 4.61 | 选择文件的后缀名，支持.zip、png等，不支持application/msword等MIME类型。<br/>App平台仅type=all或省略type时生效；省略、null或空数组表示不过滤，每项不能为空字符串。<br/>忽略后缀大小写，兼容带点或不带点的后缀；image、video、audio类型忽略此参数。 |
| sizeType | any | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: x; iOS: x; HarmonyOS: x | original 原图，compressed 压缩图，默认二者都有, App平台不支持 |
| sourceType | Array&lt;string&gt; | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: x; iOS: x; HarmonyOS: 4.61 | album 从相册选图，camera 使用相机，默认二者都有, App平台不支持 |
| success | (result: [ChooseFileSuccess](#choosefilesuccess-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 成功则返回图片的本地文件路径列表 tempFilePaths、tempFiles |
| fail | (result: [ChooseFileFail](#choosefilefail-values)) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 接口调用失败的回调函数 |
| complete | (result: any) => void | 否 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 接口调用结束的回调函数（调用成功、失败都会执行） | 

##### type 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| "image" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 图片类型 |
| "video" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 视频类型 |
| "audio" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: x | 音频类型 |
| "all" |   |  |

#### ChooseFileSuccess 的属性值 @choosefilesuccess-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| tempFilePaths | Array&lt;string&gt; | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: x; iOS: 4.61; HarmonyOS: 4.61 | 文件的本地文件路径列表, Android平台不支持 |
| tempFiles | Array&lt;**ChooseFileTempFile**&gt; | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 文件的本地文件列表，每一项是一个 File 对象 |

#### tempFiles 的属性描述

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| name | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 选择的文件名称 |
| path | string | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 文件路径 |
| size | number | 是 | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: 4.61 | 文件大小，单位 B |
| type | string | 是 |   | 选择的文件类型<br/>可选值：<br/>- 'video': 选择了视频文件;<br/>- 'image': 选择了图片文件;<br/>- 'audio': 选择了音频文件;<br/>- 'file': 选择了除图片和视频的文件; |

##### type 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| "video" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: x | 视频类型 |
| "image" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: x | 图片类型 |
| "audio" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: x | 音频类型 |
| "file" | Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 4.51; iOS: 4.61; HarmonyOS: x | 除图片和音视频类型的文件 |

#### ChooseFileFail 的属性值 @choosefilefail-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errCode | number | 是 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 错误码 |
| errSubject | string | 是 |   | 统一错误主题（模块）名称 |
| data | any | 否 |   | 错误信息中包含的数据 |
| cause | [Error](/err-spec.md#unierror) | 否 |   | 源错误信息，可以包含多个错误，详见SourceError |
| errMsg | string | 是 |   |  |

#### errCode 的属性描述

| 合法值 | 兼容性 | 描述 |
| :- |  :-: | :- |
| 1101001 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 用户取消 |
| 1101002 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | urls至少包含一张图片地址 |
| 1101003 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 文件不存在 |
| 1101004 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片加载失败 |
| 1101005 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 未获取权限 |
| 1101006 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片或视频保存失败 |
| 1101007 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片裁剪失败 |
| 1101008 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 拍照或录像失败 |
| 1101009 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 图片压缩失败 |
| 1101010 | Android: 3.9; iOS: 4.11; HarmonyOS: 4.61 | 其他错误 |




Android端返回的路径是content协议。

### 示例

示例为[hello uni-app x alpha分支](https://gitcode.com/dcloud/hello-uni-app-x/blob/prod_alpha/pages/API/choose-file/choose-file.uvue)，与最新HBuilderX Alpha版同步。与最新正式版同步的master分支示例[另见](https://gitcode.com/dcloud/hello-uni-app-x/blob/master//pages/API/choose-file/choose-file.uvue) 
::: preview https://hellouniappx.dcloud.net.cn/web/#/pages/API/choose-file/choose-file

> appRedirect https://hellouniappx.dcloud.net.cn/appredirect.html?path=pages/API/choose-file/choose-file

>示例
```vue
<template>
			<page-head :title="title"></page-head>
			<!-- #ifdef APP-IOS -->
			<view style="padding-left: 20px; padding-right: 20px;">
					<text style="color: #353535; font-size: 15px;">
      			iOS 调试首先需要添加对应 audio、video、image 存储到文件系统中，步骤如下：\n
      			1. 从系统相册或者语音备忘录中选择具体的video、image、audio；\n
      			2. 点击 ‘分享’ 按钮；\n
      			3. 下滑点击 ’存储到”文件“‘按钮；\n
      		</text>
			</view>
			<!-- #endif -->
			<button size="mini" @click="log=''">清空日志</button>
			<text style="margin: 2px; padding: 2px; border: 1px solid #000000;">{{ log }}</text>

			<button class="btnstyle" type="primary" @tap="chooseVideo">选择文件(video) 单选</button>
			<button class="btnstyle" type="primary" @tap="chooseVideoMul">选择文件(video) 多选</button>
			<button class="btnstyle" type="primary" @tap="playVideo">选择文件(video)并播放</button>
			<video class="video" :src="src" :controls="true" :autoplay="true" :loop="true">111</video>
			<button class="btnstyle" type="primary" @tap="chooseImage">选择文件(image) 单选</button>
			<button class="btnstyle" type="primary" @tap="chooseImageMul">选择文件(image) 多选</button>
			<button class="btnstyle" type="primary" @tap="viewImg">选择文件(image) 并预览</button>
			<button class="btnstyle" type="primary" @tap="chooseAudio">选择文件(audio) 单选</button>
			<button class="btnstyle" type="primary" @tap="chooseAudioMul">选择文件(audio) 多选</button>
			<button class="btnstyle" type="primary" @tap="playAudio">选择文件(audio) 并播放</button>
			<button class="btnstyle" type="primary" @tap='chooseAll'>选择文件(all) 单选</button>
			<button class="btnstyle" type="primary" @tap='chooseAllMul'>选择文件(all) 多选</button>
			 <!-- #ifdef WEB || MP -->
			 <button class="btnstyle" type="primary" @tap="chooseFileWithExtension">选择文件（extension: png）</button>
			 <!-- #endif -->
			 <!-- #ifdef APP -->
			 <text class="section-title">extension 参数测试</text>
			 <button class="btnstyle" type="primary" @tap="chooseWithoutExtension">省略 extension</button>
			 <button class="btnstyle" type="primary" @tap="choosePngWithExtension">单后缀：['png']，type=all</button>
			 <button class="btnstyle" type="primary" @tap="chooseDocumentsWithExtension">多后缀：['.PDF', 'txt', '.zip']</button>
			 <button class="btnstyle" type="primary" @tap="chooseNormalizedExtension">格式归一化：空格、大小写、重复项</button>
			 <button class="btnstyle" type="primary" @tap="chooseCustomExtension">自定义后缀：['.utsdemo']</button>
			 <button class="btnstyle" type="primary" @tap="chooseWithEmptyExtensions">空数组：[]</button>
			 <button class="btnstyle" type="primary" @tap="chooseWithNullExtension">空值：null</button>
			 <button class="btnstyle" type="primary" @tap="chooseWithEmptyExtensionItem">非法项：['pdf', '']</button>
			 <button class="btnstyle" type="primary" @tap="chooseWithMimeExtension">非法 MIME：['application/pdf']</button>
			 <button class="btnstyle" type="primary" @tap="chooseWithWildcardExtension">非法通配符：['*']</button>
			 <button class="btnstyle" type="primary" @tap="chooseImageIgnoringExtension">组合测试：type=image，extension=['pdf']</button>
			 <!-- #endif -->
			<!-- #ifdef APP-HARMONY || WEB || MP -->
			<button class="btnstyle" type="primary" @tap="chooseFileWithSourceType">选择文件（sourceType: album）</button>
			<!-- #endif -->
			<!-- #ifdef WEB || MP -->
			<button class="btnstyle" type="primary" @tap="chooseFileWithSizeType">选择文件（sizeType: original）</button>
			<!-- #endif -->

			<view style="height: 4px;"></view>
</template>

<script setup lang="ts">
	const log = ref('')
	const title = ref('choose-file')
	const src = ref('')
	const _audioContext = ref(null as InnerAudioContext | null)

	onUnmounted(() => {
		if (_audioContext.value != null) {
			_audioContext.value!.destroy()
		}
	})

	const getPath = (chooseFils: ChooseFileTempFile[]): string => {
		var urls = new Array<string>()
		chooseFils.forEach(value => {
			urls.push(value.path)
		})
		return urls.join(', ')
	}

	const chooseVideo = () => {
		uni.chooseFile({
			type: 'video',
			count: 1,
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					log.value += getPath(res.tempFiles) + '\n\n'
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const chooseVideoMul = () => {
		uni.chooseFile({
			type: 'video',
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					log.value += getPath(res.tempFiles) + '\n\n'
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const playVideo = () => {
		uni.chooseFile({
			type: 'video',
			count: 1,
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					src.value = res.tempFiles[0].path
					_audioContext.value?.destroy()
					_audioContext.value = null
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const chooseImage = () => {
		uni.chooseFile({
			type: 'image',
			count: 1,
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					log.value += getPath(res.tempFiles) + '\n\n'
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const chooseImageMul = () => {
		uni.chooseFile({
			type: 'image',
			count: 90,
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					log.value += getPath(res.tempFiles) + '\n\n'
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const viewImg = () => {
		uni.chooseFile({
			type: 'image',
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					const tempFiles: Array<string> = res.tempFiles.map((value) => {
						return value.path
					})
					uni.previewImage({
						current: 0,
						urls: tempFiles,
						success: (res) => {
							console.log(res)
						},
						fail: (err) => {
							console.log(err)
						}
					})
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const chooseAudio = () => {
		uni.chooseFile({
			type: 'audio',
			count: 1,
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					log.value += getPath(res.tempFiles) + '\n\n'
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const chooseAudioMul = () => {
		uni.chooseFile({
			type: 'audio',
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					log.value += getPath(res.tempFiles) + '\n\n'
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const playAudio = () => {
		uni.chooseFile({
			type: 'audio',
			count: 1,
			success: (res) => {
				console.log(res);
				if (res.tempFiles.length > 0) {
					if (_audioContext.value == null) {
					src.value = ''
						_audioContext.value = uni.createInnerAudioContext()
						_audioContext.value!.autoplay = true
					} else if (!_audioContext.value!.paused) {
						_audioContext.value!.stop()
					}
					_audioContext.value!.src = res.tempFiles[0].path
				}
			},
			complete: (res) => {
				console.log(res);
			}
		});
	}

	const chooseAll = () => {
		uni.chooseFile({
			type: 'all',
			count: 1,
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					log.value += getPath(res.tempFiles) + '\n\n'
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	const chooseAllMul = () => {
		uni.chooseFile({
			type: 'all',
			success: (res) => {
				console.log(res)
				if (res.tempFiles.length > 0) {
					log.value += getPath(res.tempFiles) + '\n\n'
				}
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}

	// #ifdef WEB || MP
	const chooseFileWithExtension = () => {
		uni.chooseFile({
			type: 'all',
			extension: ['png'],
			success: (res) => {
				console.log(res)
				log.value += getPath(res.tempFiles) + '\n\n'
			},
			fail: (err) => {
				log.value += 'fail: ' + err.errCode + ' ' + err.errMsg + '\n\n'
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}
	// #endif

	// #ifdef APP
	const chooseWithoutExtension = () => {
		log.value += '【省略 extension】\n'
		uni.chooseFile({
			count: 5,
			success: (res) => {
				log.value += 'success: ' + res.tempFiles.length + ' 个文件\n'
				res.tempFiles.forEach((file) => {
					log.value += file.name + ' | ' + file.type + ' | ' + file.path + '\n'
				})
			},
			fail: (err) => {
				log.value += 'fail: ' + err.errCode + ' ' + err.errMsg + '\n'
			},
			complete: (res) => {
				console.log('extension complete', res)
				log.value += 'complete\n\n'
			}
		})
	}

	const chooseByExtensions = (testName: string, extensions: string[] | null) => {
		log.value += '【' + testName + '】\n'
		log.value += 'extension: ' + JSON.stringify(extensions) + '\n'
		uni.chooseFile({
			count: 5,
			extension: extensions,
			success: (res) => {
				log.value += 'success: ' + res.tempFiles.length + ' 个文件\n'
				res.tempFiles.forEach((file) => {
					log.value += file.name + ' | ' + file.type + ' | ' + file.path + '\n'
				})
			},
			fail: (err) => {
				log.value += 'fail: ' + err.errCode + ' ' + err.errMsg + '\n'
			},
			complete: (res) => {
				console.log('extension complete', res)
				log.value += 'complete\n\n'
			}
		})
	}

	const choosePngWithExtension = () => {
		log.value += '【单后缀，显式 type=all】\n'
		log.value += 'extension: ["png"]\n'
		uni.chooseFile({
			type: 'all',
			count: 1,
			extension: ['png'],
			success: (res) => {
				log.value += 'success: ' + res.tempFiles.length + ' 个文件\n'
				res.tempFiles.forEach((file) => {
					log.value += file.name + ' | ' + file.type + ' | ' + file.path + '\n'
				})
			},
			fail: (err) => {
				log.value += 'fail: ' + err.errCode + ' ' + err.errMsg + '\n'
			},
			complete: (res) => {
				console.log('extension complete', res)
				log.value += 'complete\n\n'
			}
		})
	}

	const chooseDocumentsWithExtension = () => {
		chooseByExtensions('多后缀，省略 type', ['.PDF', 'txt', '.zip'])
	}

	const chooseNormalizedExtension = () => {
		chooseByExtensions('空格、大小写和重复项', [' .PDF ', 'pdf', '.Pdf'])
	}

	const chooseCustomExtension = () => {
		chooseByExtensions('自定义后缀', ['.utsdemo'])
	}

	const chooseWithEmptyExtensions = () => {
		chooseByExtensions('空数组', [])
	}

	const chooseWithNullExtension = () => {
		chooseByExtensions('空值', null)
	}

	const chooseWithEmptyExtensionItem = () => {
		chooseByExtensions('包含空字符串', ['pdf', ''])
	}

	const chooseWithMimeExtension = () => {
		chooseByExtensions('MIME 类型', ['application/pdf'])
	}

	const chooseWithWildcardExtension = () => {
		chooseByExtensions('通配符', ['*'])
	}

	const chooseImageIgnoringExtension = () => {
		log.value += '【type 与 extension 组合】\n'
		log.value += 'type: image, extension: ["pdf"]\n'
		uni.chooseFile({
			type: 'image',
			count: 1,
			extension: ['pdf'],
			success: (res) => {
				log.value += 'success: ' + res.tempFiles.length + ' 个文件\n'
				res.tempFiles.forEach((file) => {
					log.value += file.name + ' | ' + file.type + ' | ' + file.path + '\n'
				})
			},
			fail: (err) => {
				log.value += 'fail: ' + err.errCode + ' ' + err.errMsg + '\n'
			},
			complete: (res) => {
				console.log(res)
				log.value += 'complete\n\n'
			}
		})
	}
	// #endif

	// #ifdef APP-HARMONY || WEB || MP
	const chooseFileWithSourceType = () => {
		uni.chooseFile({
			type: 'all',
			sourceType: ['album'],
			success: (res) => {
				console.log(res)
				log.value += getPath(res.tempFiles) + '\n\n'
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}
	// #endif

	// #ifdef WEB || MP
	const chooseFileWithSizeType = () => {
		uni.chooseFile({
			type: 'image',
			sizeType: ['original'],
			success: (res) => {
				console.log(res)
				log.value += getPath(res.tempFiles) + '\n\n'
			},
			complete: (res) => {
				console.log(res)
			}
		})
	}
	// #endif
</script>

<style>
	.btnstyle {
		margin: 4px;
	}

	.section-title {
		margin: 12px 8px 4px;
		font-size: 16px;
		font-weight: bold;
	}

	.video {
		width: 100%;
		height: 225px;
	}

	.uni-uploader__input-box {
		margin: 5px;
		width: 104px;
		height: 104px;
		border: 1px solid #D9D9D9;
	}
</style>

```

:::




## tips
- chooseFile是系统UI，其风格不同rom可能有差异。多选时有的是长按、有的是checkbox。系统UI的暗黑模式、国际化跟随系统，而不跟随App。
- chooseFile不仅仅是选择现有文件，有的手机也可以新拍照、拍摄、录音。但不同系统的实现存在差异。
- 微信小程序端调用的是 [wx.chooseMessageFile](https://developers.weixin.qq.com/miniprogram/dev/api/media/image/wx.chooseMessageFile.html)，从客户端会话选择文件

## 通用类型


### GeneralCallbackResult @generalcallbackresult-values 

| 名称 | 类型 | 必备 | 兼容性 | 描述 |
| :- | :- | :- |  :-: | :- |
| errMsg | string | 是 | uni-app x: Web: 4.0; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): 4.41; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): 5.31; Android: 3.91; iOS: 4.11; HarmonyOS: 4.61<br/>VDOM UTS 插件: Web: ; [微信小程序](<https://developers.weixin.qq.com/miniprogram/dev/framework/>): ; [支付宝小程序](<https://opendocs.alipay.com/mini/framework>): ; Android: ; iOS: 4.11; HarmonyOS:  | 错误信息 |

