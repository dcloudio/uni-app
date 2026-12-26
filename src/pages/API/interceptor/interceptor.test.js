const waitForRoute = require('../../waitForRoute')
const PAGE_PATH = '/pages/API/interceptor/interceptor'

const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isMP = platformInfo.startsWith('mp')
const isWeixin = platformInfo.startsWith('mp-weixin')
const isVapor = process.env.UNI_APP_X_DOM2 === "true"

describe('interceptor', () => {
	let page
	beforeEach(async () => {
		page = await program.reLaunch(PAGE_PATH)
		await page.waitFor('text')
	})

	if (!isMP) {
		// 小程序不支持拦截navigator组件
		it('no Interceptor', async () => {
			const newPage = await program.navigateTo('./page1')
			await newPage.waitFor('text')
			const num = (await newPage.data('data')).page
			await program.navigateBack()
			expect(num).toBe(1)
			// 新增 navigator 元素
			const elementNavigatorButton = await page.$('.navigatorButton')
			await elementNavigatorButton.tap()
			await page.waitFor(500)

			const currentPage = await program.currentPage()
			expect(currentPage.path).toBe('pages/API/interceptor/page1')
			await program.navigateBack()
		})

		it('addInterceptor', async () => {
			await page.callMethod('addInterceptor')
			const newPage = await program.navigateTo('./page1')
			await newPage.waitFor('text')
			const num = (await newPage.data('data')).page
			await program.navigateBack()
			expect(num).toBe(2)
			// 新增 navigator 元素
			const elementNavigatorButton = await page.$('.navigatorButton')
			await elementNavigatorButton.tap()
			await page.waitFor(500)

			const currentPage = await program.currentPage()
			expect(currentPage.path).toBe('pages/API/interceptor/page2')
			await program.navigateBack()
		})

		it('removeInterceptor', async () => {
			await page.callMethod('removeInterceptor')
			const newPage = await program.navigateTo('./page1')
			await newPage.waitFor('text')
			const num = (await newPage.data('data')).page
			await program.navigateBack()
			expect(num).toBe(1)
			// 新增 navigator 元素
			const elementNavigatorButton = await page.$('.navigatorButton')
			await elementNavigatorButton.tap()
			await page.waitFor(500)

			const currentPage = await program.currentPage()
			expect(currentPage.path).toBe('pages/API/interceptor/page1')
			await program.navigateBack()
		})
	}

	it('addInterceptor navigateTo api', async () => {
		await page.callMethod('addInterceptor')
		await waitForRoute(page, 'pages/API/interceptor/page2', () => page.callMethod('navigateTo'), { expectedOpenType: 'navigateTo' })
		if (!isWeixin) await page.waitFor(500)

		const currentPage = await program.currentPage()
		expect(currentPage.path).toBe('pages/API/interceptor/page2')
		await program.navigateBack()
	})

	it('removeInterceptor', async () => {
		await page.callMethod('addInterceptor')
		await page.callMethod('removeInterceptor')
		await waitForRoute(page, 'pages/API/interceptor/page1', () => page.callMethod('navigateTo'), { expectedOpenType: 'navigateTo' })
		if (!isWeixin) await page.waitFor(500)

		const currentPage = await program.currentPage()
		expect(currentPage.path).toBe('pages/API/interceptor/page1')
		await program.navigateBack()
	})

	if (!isVapor) {
	// dom2 tabbar 页面暂时为页面+组件实现，没有真正的 tabbar 故无法 switchTab
	it('addSwitchTabInterceptor', async () => {
		await page.callMethod('addSwitchTabInterceptor')
		await waitForRoute(page, 'pages/tabBar/API', () => page.callMethod('switchTab'))
		if (!isWeixin) await page.waitFor(500)
		const currentPage = await program.currentPage()
		expect(currentPage.path).toBe('pages/tabBar/API')
	})

	it('removeSwitchTabInterceptor', async () => {
		await page.callMethod('addSwitchTabInterceptor')
		await page.callMethod('removeSwitchTabInterceptor')
		await waitForRoute(page, 'pages/tabBar/component', () => page.callMethod('switchTab'))
		if (!isWeixin) await page.waitFor(500)
		const currentPage = await program.currentPage()
		expect(currentPage.path).toBe('pages/tabBar/component')
	})
	}

	it('preventNavigateTo', async () => {
		await page.callMethod('preventNavigateTo')
		await page.waitFor(500)
		const currentPage = await program.currentPage()
		expect(currentPage.path).toBe('pages/API/interceptor/interceptor')
	})

})
