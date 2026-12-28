jest.setTimeout(30000)

const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isWeb = platformInfo.startsWith('web')
const isMP = platformInfo.startsWith('mp')
const isHarmony = platformInfo.startsWith('harmony')
const isIOS = platformInfo.startsWith('ios')
const isAndroid = platformInfo.startsWith('android')
const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW == 'true'

describe('component-native-web-view', () => {
	if(isWeb || isMP || isAppWebView){
		itIf(true)('not support', () => {
			expect(1).toBe(1)
		})
		return
	}

		let page;
		let start = 0;
		beforeAll(async () => {
			page = await program.reLaunch('/pages/component/web-view/web-view/web-view-local');
			await page.waitFor(1000);
		});

		it('check_load_url', async () => {
			expect(await page.data('data.loadError')).toBe(false)
		});

		it('screenshot', async () => {
			await page.waitFor(async () => {
				return await page.data('data.loadFinish') === true;
			});
			const image = await program.screenshot({
				fullPage: true
			});
			expect(image).toSaveImageSnapshot();
		});

		it('test event download', async () => {
			await page.setData({
				data: { autoTest: true }
			});
			await page.callMethod('testEventDownload');
			start = Date.now();
			await page.waitFor(async () => {
				return (await page.data('data.eventDownload')) || (Date.now() - start > 1000);
			});
			if (isHarmony) {
				await page.waitFor(1500);
				// 关闭弹框
				await program.tap({ x: 26, y: 80 })

				expect(await page.data('data.eventDownload')).toEqual({
					tagName: 'WEB-VIEW',
					uniTagName: 'WEB-VIEW',
					type: 'download',
					url: 'https://web-ext-storage.dcloud.net.cn/uni-app-x/pkg/hello-uniapp-x.apk',
					userAgent: 'Mobile',
					contentDisposition: `attachment; filename="hello-uniapp-x.apk"; filename*=utf-8''hello-uniapp-x.apk`,
					mimetype: 'application/vnd.android.package-archive',
					isContentLengthValid: true
				});
				return;
			}
			if (isIOS) {
				// expect(await page.data('eventDownload')).toEqual({
				//   tagName: 'WEB-VIEW',
				//   uniTagName: 'WEB-VIEW',
				//   type: 'download',
				//   url: 'https://web-ext-storage.dcloud.net.cn/uni-app-x/pkg/hello-uniapp-x.apk',
				//   userAgent: `uni-app-x/${process.env.HX_Version.split('-')[0].split('.').slice(0, 2).join('.')}`,
				//   contentDisposition: '',
				//   mimetype: 'application/vnd.android.package-archive',
				//   isContentLengthValid: true
				// });
				return;
			}
			const infos = process.env.uniTestPlatformInfo.split(' ');
			const version = parseInt(infos[infos.length - 1]);
			if (version == 8) return; // android8测试结果不稳定
			if (version >= 9) {
				expect(await page.data('data.eventDownload')).toEqual({
					tagName: 'WEB-VIEW',
					uniTagName: 'WEB-VIEW',
					type: 'download',
					url: 'https://web-ext-storage.dcloud.net.cn/uni-app-x/pkg/hello-uniapp-x.apk',
					userAgent: `uni-app-x/${process.env.HX_Version.split('-')[0].split('.').slice(0, 2).join('.')}`,
					contentDisposition: `attachment; filename="hello-uniapp-x.apk"; filename*=utf-8''hello-uniapp-x.apk`,
					mimetype: 'application/vnd.android.package-archive',
					isContentLengthValid: true
				});
			} else if (version >= 7) { // 低版本webview内核，部分属性无有效值
				expect(await page.data('data.eventDownload')).toEqual({
					tagName: 'WEB-VIEW',
					uniTagName: 'WEB-VIEW',
					type: 'download',
					url: 'https://web-ext-storage.dcloud.net.cn/uni-app-x/pkg/hello-uniapp-x.apk',
					userAgent: '',
					contentDisposition: '',
					mimetype: '',
					isContentLengthValid: false
				});
			}
		});

		it('test event message', async () => {
			const infos = process.env.uniTestPlatformInfo.split(' ');
			const version = parseInt(infos[infos.length - 1]);
			if ((isAndroid && version > 6) || isHarmony) {
				await page.callMethod('testEventMessage');
				start = Date.now();
				await page.waitFor(async () => {
					return (await page.data('data.eventMessage')) || (Date.now() - start > 500);
				});
				expect(await page.data('data.eventMessage')).toEqual({
					tagName: 'WEB-VIEW',
					uniTagName: 'WEB-VIEW',
					type: 'message',
					data: [{
						action: 'message'
					}]
				});
			}
			await page.setData({
				data: { autoTest: false }
			});
		});
});

describeIf(isAndroid || isIOS || isHarmony)('local.html uni.webView', () => {
	const parentPath = 'pages/component/view/view'
	const localPath = 'pages/component/web-view/web-view/web-view-local'
	const buttonPath = 'pages/component/button/button'

	it.each([
		['navigateTo', [parentPath, localPath, buttonPath], '#testButton'],
		['redirectTo', [parentPath, buttonPath], '#testButton'],
		['navigateBack', [parentPath], '#view'],
		['reLaunch', ['pages/tabBar/component'], 'view'],
		['switchTab', ['pages/tabBar/API'], 'view']
	])('%s', async (action, paths, selector) => {
		const parent = await program.reLaunch('/' + parentPath)
		const page = await program.navigateTo('/' + localPath)
		await page.waitFor(async () => {
			const data = await page.data('data')
			return data.loadFinish || data.loadError
		}, 10000)
		expect(await page.data('data.loadError')).toBe(false)
		expect(await page.callMethod('testRoute', action)).toBe(true)

		const stack = await parent.waitFor(async () => {
			const pages = await program.pageStack()
			return pages[pages.length - 1]?.path === paths[paths.length - 1] && pages
		}, 10000)
		expect(stack.map(item => item.path)).toEqual(paths)
		const current = stack[stack.length - 1]
		if (action === 'navigateBack') expect(current.id).toBe(parent.id)
		if (action === 'navigateTo') expect(stack[1].id).toBe(page.id)
		await current.waitFor(selector, 5000)
		await current.waitFor(500) // 等待原生转场结束
		expect((await program.currentPage()).id).toBe(current.id)
		expect(await program.screenshot({ fullPage: true })).toSaveImageSnapshot()
	})
})
