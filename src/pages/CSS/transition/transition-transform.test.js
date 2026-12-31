const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isMP = platformInfo.startsWith('mp')
const isAndroid = platformInfo.startsWith('android')
const isIos = platformInfo.startsWith('ios')
const isHarmony = platformInfo.startsWith('harmony')
const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW == 'true'

describe('/pages/CSS/transition/transition-transform.uvue', () => {
	if (isMP || isAndroid) {
		it('skip', () => {
			expect(1).toBe(1)
		})
		return
	}

	let page;
	beforeAll(async () => {
		page = await program.reLaunch('/pages/CSS/transition/transition-transform')
		await page.waitFor(2000);
	});

	it("snap transition finish", async () => {
		await page.callMethod('open')
		await page.waitFor(3000)
		const windowInfo = await program.callUniMethod('getWindowInfo');
		let area = {
			x: 0,
			y: windowInfo.safeAreaInsets.top + (windowInfo.navigationBarHeight ?? 44)
		}
		if (isAppWebView) {
			// 与 action-sheet.test.js 使用相同的 app-webview 设备安全区修正。
			let topSafeArea = windowInfo.safeAreaInsets.top
			if (isIos) {
				topSafeArea = 59
				if (platformInfo.includes('26')) {
					topSafeArea = 62
				} else if (platformInfo.includes('27.2')) {
					// iphone duo
					topSafeArea = 82
				}
			} else if (isHarmony) {
				topSafeArea = 39
				if (platformInfo.includes('nova_12')) {
					topSafeArea = 35
				}
			}
			const top = topSafeArea + (windowInfo.navigationBarHeight ?? 44)
			const bottom = windowInfo.safeArea.bottom
			const left = windowInfo.safeArea.left
			const right = windowInfo.safeArea.right
			area = {
				x: left,
				y: top,
				width: right - left,
				height: bottom - top
			}
		}
		const image = await program.screenshot({
			deviceShot: true,
			area
		})
		expect(image).toSaveImageSnapshot()
	})

	if (isIos) {
		it('issue #36696 重置 transform 后不残留图层变换', async () => {
			await page.callMethod('runIssue36696Regression')
			const result = await page.data('data.issue36696')

			expect(result.completed).toBe(true)
			expect(result.transform).toBe('rotate(0deg)')
			expect(result.width).toBeCloseTo(100, 0)
			expect(result.height).toBeCloseTo(50, 0)
		})
	}
});
