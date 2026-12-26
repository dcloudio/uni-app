const waitForRoute = require('../../waitForRoute')
const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isWeb = platformInfo.startsWith('web')
const isWeixin = platformInfo.startsWith('mp-weixin')

const PAGE_PATH = '/pages/component/navigator/navigator'
const PAGE_PATH_NAVIGATE = '/pages/component/navigator/navigate'
const PAGE_PATH_REDIRECT = '/pages/component/navigator/redirect'

describe('navigator', () => {
	let page
	beforeAll(async () => {
		if (isWeb) {
			// 由于开发期间跳转页面需要编译，web端先跳转一次
			await program.reLaunch(PAGE_PATH_NAVIGATE)
			await program.reLaunch(PAGE_PATH_REDIRECT)
		}
	})
	it('navigate', async () => {
		page = await program.reLaunch(PAGE_PATH)
		await page.waitFor(500)

		const btnNavigate = await page.$('#navigate')
		await waitForRoute(page, PAGE_PATH_NAVIGATE, () => btnNavigate.tap(), { expectedOpenType: 'navigateTo' })
		await page.waitFor(500)

		const currentPage = await program.currentPage()
		expect(currentPage.path).toBe(PAGE_PATH_NAVIGATE.substring(1))
		await page.waitFor(1000)
	})
	it('redirect', async () => {
		page = await program.reLaunch(PAGE_PATH)
		await page.waitFor(1000)

		const btnRedirect = await page.$('#redirect')
		await waitForRoute(page, PAGE_PATH_REDIRECT, () => btnRedirect.tap())
		await page.waitFor(500)

		const currentPage = await program.currentPage()
		expect(currentPage.path).toBe(PAGE_PATH_REDIRECT.substring(1))
	})
})

describe('navigator 新增跳转示例', () => {
	const itWeixin = isWeixin ? it : it.skip

	async function tapAndWaitForRoute(page, selector, route, options) {
		await page.waitFor(selector, options.remainingTime())
		const navigator = await page.$(selector)
		await waitForRoute(page, route, () => navigator.tap(), options)
		await page.waitFor(async () => (await program.currentPage()).path === route.substring(1), options.remainingTime())
		expect((await program.currentPage()).path).toBe(route.substring(1))
	}

	itWeixin('target=self 跳转到当前小程序页面', async () => {
		const remainingTime = waitForRoute.createTimeBudget(13000)
		const page = await waitForRoute(null, PAGE_PATH, () => program.reLaunch(PAGE_PATH), {
			expectedOpenType: 'reLaunch', remainingTime
		})
		await page.waitFor('#navigate-self', remainingTime())
		const navigator = await page.$('#navigate-self')
		expect(await navigator.attribute('target')).toBe('self')
		await tapAndWaitForRoute(page, '#navigate-self', PAGE_PATH_NAVIGATE, {
			expectedOpenType: 'navigateTo', remainingTime
		})
	})

	// 逐层等待建栈完成，避免前一次进入父页的事件落到返回操作中。
	async function checkBack(selector, root, intermediate) {
		const remainingTime = waitForRoute.createTimeBudget(13000)
		let page = await waitForRoute(null, root, () => program.reLaunch(root), {
			expectedOpenType: 'reLaunch', remainingTime
		})
		for (const path of [...intermediate, PAGE_PATH_NAVIGATE]) {
			page = await waitForRoute(page, path, () => program.navigateTo(path), {
				expectedOpenType: 'navigateTo', remainingTime
			})
		}
		await tapAndWaitForRoute(page, selector, root, { expectedOpenType: 'navigateBack', remainingTime })
	}

	it('delta=1 返回上一页', async () => {
		await checkBack('#navigate-back-one', PAGE_PATH, [])
	})

	it('delta=2 跨过中间页返回两层', async () => {
		// 三层使用不同路由，避免只返回一层时也误判为通过。
		await checkBack('#navigate-back-two', PAGE_PATH_REDIRECT, [PAGE_PATH])
	})

	it('delta 超过可返回层数时返回栈底页', async () => {
		await checkBack('#navigate-back-two', PAGE_PATH, [])
	})
})
