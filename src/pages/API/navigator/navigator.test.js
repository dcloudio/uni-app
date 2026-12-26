const waitForRoute = require('../../waitForRoute')
jest.setTimeout(30000)

const platformInfo = process.env.uniTestPlatformInfo.toLowerCase()
const isWeixin = platformInfo.startsWith('mp-weixin')
const supportsEvents = platformInfo.startsWith('web') || platformInfo.startsWith('harmony') ||
	isWeixin || platformInfo.startsWith('mp-alipay')
const itEvents = supportsEvents ? it : it.skip
const PAGE_PATH = '/pages/API/navigator/navigator'
const CHILD_ROUTE = 'pages/API/navigator/new-page/new-page-1'
const REPLY = 'Hello from new-page-1'

describe('navigateTo events', () => {
	let page, originalLifeCycleNum, backInFlight

	// 分开清理，返回失败时仍尝试恢复全局状态，Jest 会同时报告用例和清理错误。
	afterEach(async () => {
		if (!page || backInFlight) return
		const current = await program.currentPage()
		if (current?.path === CHILD_ROUTE) {
			await waitForRoute(current, PAGE_PATH, () => program.navigateBack(), { expectedOpenType: 'navigateBack' })
			if (!isWeixin) await current.waitFor(500)
		}
	})

	afterEach(async () => {
		if (originalLifeCycleNum != null) {
			await page.callMethod('setLifeCycleNumWrapper', originalLifeCycleNum)
		}
	})

	itEvents('子页面回传数据，再次打开时清空旧结果', async () => {
		const remainingTime = waitForRoute.createTimeBudget(25000)
		const getReply = target => {
			remainingTime()
			return target.callMethod('getEventReply')
		}
		page = await waitForRoute(null, PAGE_PATH, () => program.reLaunch(PAGE_PATH), {
			expectedOpenType: 'reLaunch', remainingTime
		})
		await page.waitFor('view', remainingTime())
		remainingTime()
		originalLifeCycleNum = await page.callMethod('getLifeCycleNum')
		for (let i = 0; i < 2; i++) {
			await waitForRoute(page, CHILD_ROUTE, () => page.callMethod('navigateTo'), {
				expectedOpenType: 'navigateTo', remainingTime
			})
			const child = await page.waitFor(async () => {
				const current = await program.currentPage()
				return current.path === CHILD_ROUTE && current
			}, remainingTime(5000))
			await child.waitFor('view', remainingTime())
			expect(await getReply(page)).toBe('')
			remainingTime()
			await child.callMethod('replyToOpener')
			if (isWeixin) {
				await page.waitFor(async () => (await getReply(page)) === REPLY, remainingTime(3000))
			}
			await waitForRoute(child, PAGE_PATH, async () => {
				// 命令尚未返回时，避免 Jest 超时清理再次发起返回。
				backInFlight = true
				try {
					await program.navigateBack()
				} finally {
					backInFlight = false
				}
			}, { expectedOpenType: 'navigateBack', remainingTime })
			remainingTime()
			const parent = await program.currentPage()
			expect(parent.path).toBe(PAGE_PATH.substring(1))
			if (isWeixin) {
				expect(parent.id).toBe(page.id)
			} else {
				await parent.waitFor(async () => (await getReply(parent)) === REPLY, remainingTime())
			}
			expect(await getReply(parent)).toBe(REPLY)
		}
	})
})
