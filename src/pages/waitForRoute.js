const { randomUUID } = require('crypto')

// 微信页面栈更新早于视图切换，栈顶和路由完成事件必须指向同一个目标页。
module.exports = async function waitForRoute(page, targetPath, action) {
	if (!process.env.uniTestPlatformInfo.toLowerCase().startsWith('mp-weixin')) return action()
	const expected = targetPath.replace(/^\//, '')
	// Jest 超时不会取消异步操作，上一条用例的清理不能移除下一条用例的监听器。
	const key = '__testRouteDone_' + randomUUID()
	await program.evaluate(function (key) {
		const app = getApp()
		function onRouteDone({ webviewId, path, openType }) {
			onRouteDone.last = { webviewId, path, openType }
		}
		app[key] = onRouteDone
		uni.onAppRouteDone(onRouteDone)
	}, key)
	let current, lastEvent, failure
	try {
		const result = await action()
		await page.waitFor(async () => {
			current = await program.currentPage()
			lastEvent = await program.evaluate(function (key) { return getApp()[key].last || null }, key)
			return current?.path === expected && lastEvent?.webviewId != null && current.id === lastEvent.webviewId
		}, 10000)
		return result
	} catch (error) {
		const top = current && { path: current.path, id: current.id }
		const details = `目标=${expected}，栈顶=${JSON.stringify(top)}，最近一次 onAppRouteDone=${JSON.stringify(lastEvent)}`
		failure = new Error(`等待路由完成失败：${details}；${error.message}`, { cause: error })
		throw failure
	} finally {
		await program.evaluate(function (key) {
			const app = getApp()
			if (!app[key]) return
			uni.offAppRouteDone(app[key])
			delete app[key]
		}, key).catch(error => {
			if (!failure) throw error
			failure.message += `；移除路由监听器失败：${error.message}`
		})
	}
}
