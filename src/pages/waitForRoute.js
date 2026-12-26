const { randomUUID } = require('crypto')

// 多次跳转共享用例预算，给 Jest 超时前的异常清理留出时间。waitFor 的 0 表示不限时。
function createTimeBudget(timeout) {
	const deadline = Date.now() + timeout
	return (limit = timeout) => {
		const remaining = deadline - Date.now()
		if (remaining <= 0) throw new Error(`导航用例已超出 ${timeout}ms 执行预算`)
		return Math.min(limit, remaining)
	}
}

// 微信页面栈更新早于视图切换，栈顶和路由完成事件必须指向同一个目标页。
async function waitForRoute(page, targetPath, action, { expectedOpenType, remainingTime = limit => limit } = {}) {
	remainingTime()
	if (!process.env.uniTestPlatformInfo.toLowerCase().startsWith('mp-weixin')) return action()
	const expected = targetPath.replace(/^\//, '')
	// Jest 超时不会取消异步操作，上一条用例的清理不能移除下一条用例的监听器。
	const key = '__testRouteDone_' + randomUUID()
	let current, lastEvent, failure
	try {
		await program.evaluate(function (key) {
			const app = getApp()
			function onRouteDone({ webviewId, path, openType }) {
				onRouteDone.last = { webviewId, path, openType }
			}
			app[key] = onRouteDone
			uni.onAppRouteDone(onRouteDone)
		}, key)
		remainingTime()
		const result = await action()
		// reLaunch 建栈前没有页面句柄，使用它返回的新页面轮询。
		const waiter = page ?? result
		await waiter.waitFor(async () => {
			remainingTime()
			current = await program.currentPage()
			lastEvent = await program.evaluate(function (key) { return getApp()[key].last || null }, key)
			// 返回时父页实例不变，不能把迟到的进入事件当成返回完成。
			return current?.path === expected && lastEvent?.webviewId != null && current.id === lastEvent.webviewId &&
				(!expectedOpenType || lastEvent.openType === expectedOpenType)
		}, remainingTime(10000))
		return result
	} catch (error) {
		const top = current && { path: current.path, id: current.id }
		const details = `目标=${expected}，预期类型=${expectedOpenType || '不限'}，栈顶=${JSON.stringify(top)}，最近一次 onAppRouteDone=${JSON.stringify(lastEvent)}`
		failure = new Error(`等待路由完成失败：${details}；${error.message}`, { cause: error })
		throw failure
	} finally {
		await program.evaluate(function (key) {
			const app = getApp()
			if (!app[key]) return
			try {
				uni.offAppRouteDone(app[key])
			} finally {
				delete app[key]
			}
		}, key).catch(error => {
			if (!failure) throw error
			failure.message += `；移除路由监听器失败：${error.message}`
		})
	}
}

module.exports = waitForRoute
module.exports.createTimeBudget = createTimeBudget
