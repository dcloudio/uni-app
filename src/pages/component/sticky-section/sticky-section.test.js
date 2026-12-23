const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isMP = platformInfo.startsWith('mp')
const isMPAlipay = platformInfo.startsWith('mp-alipay')
const isWeb = platformInfo.startsWith('web')
const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW == 'true'
const isVapor = process.env.UNI_APP_X_DOM2 === "true"

describe('component-native-sticky-section', () => {
	let page
	beforeAll(async () => {
		page = await program.reLaunch('/pages/component/sticky-section/sticky-section')
		await page.waitFor(isMP ? 'view' : 'sticky-section')
		await page.waitFor(2000); // 等待页面加载完成
	})

	if (!isWeb && isVapor) {
		it('check_preload', async () => {
			const isPreloaded = await page.callMethod('jest_checkPreload');
			expect(isPreloaded).toBe(true);
		});
	}

	it('check_delete_and_refresher', async () => {
		await page.callMethod('deleteSection')
		await page.waitFor(400)
		await page.setData({
			pageData:{refresherTriggered: true}
		})
		await page.waitFor(500)
		await page.setData({
			pageData:{refresherTriggered: false}
		})
		await page.waitFor(2000)
		const image = await program.screenshot({fullPage: true});
		expect(image).toSaveImageSnapshot();
	})

	//检测吸顶上推效果
	it('check_sticky_section', async () => {
		await page.waitFor(async () => {
			return await page.data('pageData.isReady') === true;
		});
		page.waitFor(600)
		await page.callMethod('listViewScrollByY', 1000)
		await page.waitFor(1000)
		const image = await program.screenshot({fullPage: true});
		expect(image).toSaveImageSnapshot();
	})

	if (isWeb || isAppWebView) {
		return
	}

	it('check_goto_sticky_header', async () => {
		//滚动回顶部
		await page.callMethod('toTop')
		await page.waitFor(100)
		await page.setData({
			pageData:{scrolling: true}
		})
		if (!isAppWebView) {
			//跳转到id为C的StickyHeader位置
			await page.callMethod('gotoStickyHeader', 'C')
		}
		if (!isMPAlipay) {
			// 支付宝小程序不支持scrollend事件
			await page.waitFor(1500)
		} else {
			await page.waitFor(async () => {
				return await page.data('pageData.scrolling') === false;
			});
		}
		const image = await program.screenshot({fullPage: true});
		expect(image).toSaveImageSnapshot();
	})

	//检测吸顶上推效果
	it('check_sticky_section_with_list_footer', async () => {
		await page.waitFor(async () => {
			return await page.data('pageData.isReady') === true;
		});
		page.waitFor(600)
		await page.callMethod('listViewScrollByY', 100000)
		await page.waitFor(1000)
		const image = await program.screenshot({fullPage: true});
		expect(image).toSaveImageSnapshot();
	})
})
