const platformInfo = (process.env.uniTestPlatformInfo || '').toLowerCase()
const isMpWeixin = platformInfo.startsWith('mp-weixin')
const isApp = ['android', 'ios', 'harmony'].some(name => platformInfo.startsWith(name))
const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW === 'true'
// App WebView 用于截图对照；其他未验证样式读取的平台也只采集截图。
const canAssertMedia = !isAppWebView &&
	(platformInfo.startsWith('web') || isMpWeixin ||
		(isApp && process.env.UNI_APP_X_DOM2 === 'true'))

async function readMediaState(page, classes, componentClass) {
	// 小程序从组件节点查询内部元素，其他平台可直接在页面中查询。
	const scope = isMpWeixin && componentClass ? await page.$('.' + componentClass) : page
	if (scope == null) return null
	const displays = []
	for (const className of classes) {
		const matched = await scope.$('.' + className)
		const unmatched = await scope.$('.' + className + '-unmatched')
		if (matched == null || unmatched == null) return null
		displays.push(await matched.style('display'), await unmatched.style('display'))
	}
	const state = {}
	for (let i = 0; i < classes.length; i++) {
		const yes = displays[i * 2], no = displays[i * 2 + 1]
		if (yes === 'flex' && no === 'none') state[classes[i]] = true
		else if (yes === 'none' && no === 'flex') state[classes[i]] = false
		else return null
	}
	return state
}

async function waitForMediaGroup(page, group, componentClass) {
	await page.waitFor(async () => {
		// 微信小程序的分组节点在自定义组件内部，不能从页面根节点直接查询。
		const scope = isMpWeixin && componentClass ? await page.$('.' + componentClass) : page
		return scope != null && await scope.$('.group-' + group) != null
	}, 5000)
}

async function expectMediaMatches(page, expected, componentClass) {
	let actual
	await page.waitFor(async () => {
		actual = await readMediaState(page, Object.keys(expected), componentClass)
		return actual != null && Object.keys(expected).every(id => actual[id] === expected[id])
	}, 5000)
	expect(actual).toEqual(expected)
}

async function hasMediaComponent(page) {
	return await page.$(platformInfo.startsWith('mp-') ? '.media-query-component' : '.component-width') !== null
}

async function getMediaScreenshotArea(scrollView, viewport) {
	// WebView 取页面内的实际位置。原生导航栏可能与状态栏共用区域，此时额外高度为 0。
	const { safeArea, safeAreaInsets, navigationBarHeight } = await program.callUniMethod('getWindowInfo')
	const top = isAppWebView ? (await scrollView.offset()).top : safeAreaInsets.top + (navigationBarHeight ?? 44)
	return {
		x: safeArea.left,
		y: top,
		height: Math.min(viewport.height, safeArea.bottom - top)
	}
}

// scroll-view 内的长内容不能靠 fullPage 完整截取，分段滚动采集，比较由外部系统负责。
async function saveMediaScreenshots(page, name, componentClass) {
	await page.waitFor(600)
	const scrollView = await page.$('scroll-view')
	// 微信小程序需要从自定义组件内查询内容节点。
	const scope = isMpWeixin && componentClass ? await page.$('.' + componentClass) : page
	// 微信小程序会把自定义组件的 class 合并到组件根节点，根节点本身就是 content，
	// Element.$ 只查询子节点，因此找不到自身时直接使用组件根节点。
	const content = await scope.$('.content') || (isMpWeixin && componentClass ? scope : null)
	expect(content).not.toBeNull()
	const viewport = await scrollView.size()
	const size = await content.size()
	expect(Number.isFinite(viewport.height) && viewport.height > 0).toBe(true)
	expect(Number.isFinite(size.height) && size.height > 0).toBe(true)
	const step = Math.max(1, Math.floor(viewport.height * 0.8))
	const maxScroll = Math.max(0, size.height - viewport.height)
	let index = 0
	// 微信小程序的 scroll-view 使用 fullPage 截图会卡在 App.captureScreenshot，分段截图时使用当前视口。
	const screenshotOptions = { fullPage: !isMpWeixin }
	for (let top = 0; ; top = Math.min(top + step, maxScroll)) {
		await page.callMethod('setScrollTop', top)
		await page.waitFor(300)
		const image = await program.screenshot(screenshotOptions)
		const id = `${name}-${++index}`
		expect(image).toSaveImageSnapshot({ customSnapshotIdentifier: () => id })
		if (top === maxScroll) break
	}
}

async function captureMediaGroup(page, area) {
	// 自动化页面通过 group 参数只渲染一个分组，等待页面布局后直接截取一次。
	return await program.screenshot({ deviceShot: true, area })
}

// 以分组为单位截取 App 和 WebView，避免说明文字换行影响后续截图。
async function saveMediaGroupScreenshots(page, prefix, groups, componentClass) {
	const singleGroupNoScroll = groups.length === 1 &&
		(prefix === 'media-query' || prefix === 'pointer-hover')
	if (!isApp) {
		// 微信小程序每次只渲染一个分组，不需要再通过 scroll-view 分段截图。
		// 微信单组内容在视口内，避免 scroll-view 长截图偶发无响应。
		if (singleGroupNoScroll) {
			await page.waitFor(600)
			const image = await program.screenshot({ fullPage: !isMpWeixin })
			expect(image).toSaveImageSnapshot({ customSnapshotIdentifier: () => `${prefix}-${groups[0]}` })
			return
		}
		return saveMediaScreenshots(page, prefix, componentClass)
	}

	await page.waitFor(600)
	const scrollView = await page.$('scroll-view')
	const viewport = await scrollView.size()
	const area = await getMediaScreenshotArea(scrollView, viewport)
	const origin = await scrollView.offset()
	const content = await page.$('.content')
	const maxScroll = Math.max(0, (await content.size()).height - viewport.height)
	expect(area.height).toBeGreaterThan(0)

	// 原生端的 offset 可能不随滚动变化，直接读取滚动容器的位置。
	const readScrollTop = async () => isAppWebView
		? origin.top - (await content.offset()).top
		: scrollView.property('scrollTop')
	let scrollTop = await readScrollTop()
	for (const name of groups) {
		const group = await page.$('.group-' + name)
		expect(group).not.toBeNull()
		const { width, height } = await group.size()
		const offset = await group.offset()
		const start = offset.top - (await content.offset()).top
		expect(height).toBeGreaterThan(0)
		// 横屏等可视高度不足的场景，分段截完整个分组。
		const parts = Math.ceil(height / area.height)
		for (let i = 0; i < parts; i++) {
			const from = Math.round(i * height / parts)
			const to = Math.round((i + 1) * height / parts)
			// 分组已完整可见时沿用当前视口，避免每次截图都滚动。
			const needsScroll = start + from < scrollTop - 1 || start + to > scrollTop + area.height
			if (needsScroll) {
				const target = Math.min(start + from, maxScroll)
				await page.callMethod('setScrollTop', target)
				await page.waitFor(async () => {
					scrollTop = await readScrollTop()
					return Math.abs(scrollTop - target) <= 1
				}, 5000)
			}
			const top = Math.max(0, start + from - scrollTop)
			expect(top + to - from).toBeLessThanOrEqual(area.height + 1)
			const id = `${prefix}-${name}` + (parts > 1 ? '-' + (i + 1) : '')
			const image = await captureMediaGroup(page, {
				x: area.x + offset.left - origin.left, y: area.y + top, width, height: to - from
			}, needsScroll)
			expect(image).toSaveImageSnapshot({ customSnapshotIdentifier: () => id })
		}
	}
}

module.exports = {
	canAssertMedia, readMediaState, expectMediaMatches, waitForMediaGroup, hasMediaComponent, saveMediaGroupScreenshots
}
