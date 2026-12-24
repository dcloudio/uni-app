const { canAssertMedia, expectMediaMatches, waitForMediaGroup, hasMediaComponent, saveMediaGroupScreenshots } = require('./test-utils.js')
const isMpWeixin = (process.env.uniTestPlatformInfo || '').toLowerCase().startsWith('mp-weixin')

jest.setTimeout(120000)

async function readViewport(page) {
	const viewport = await page.callMethod('getMediaViewport')
	expect(viewport.width).toBeGreaterThan(0)
	expect(viewport.height).toBeGreaterThan(0)
	return viewport
}

const mediaGroups = [
	{ name: 'orientation', expected: {
		portrait: (width, height) => height >= width,
		landscape: (width, height) => width > height,
		'orientation-boolean': () => true,
		'not-portrait': (width, height) => width > height,
		'landscape-width': (width, height) => width > height && width >= 600
	} },
	{ name: 'aspect-ratio', expected: {
		'aspect-ratio': (width, height) => width === height,
		'min-aspect-ratio': (width, height) => width >= height,
		'max-aspect-ratio': (width, height) => width <= height,
		'range-aspect-ratio': (width, height) => width > height && width / height <= 16 / 9,
		'aspect-ratio-boolean': () => true
	} },
	{ name: 'layout', expected: {} },
	{ name: 'width', expected: {
		'min-width': width => width >= 600,
		'max-width': width => width <= 600,
		'range-width': width => width >= 600 && width < 1000
	} },
	{ name: 'height', expected: {
		'min-height': (_, height) => height >= 500,
		'max-height': (_, height) => height <= 500,
		'range-height-wide': (_, height) => height >= 500 && height <= 1000,
		'range-height': (_, height) => height >= 500 && height <= 800
	} },
	{ name: 'combination', expected: {
		boolean: () => true,
		and: (width, height) => width >= 600 && height >= 500,
		or: (width, height) => width >= 600 || height >= 500,
		nested: (width, height) => width >= 600 && (height >= 500 || height <= 400),
		not: width => width < 600
	} }
]

// 微信小程序当前不支持这些 CSS 媒体查询语法；页面仍保留示例和截图，
// 仅跳过对应的状态断言，不影响其他媒体查询能力的覆盖。
const unsupportedMpWeixinConditions = new Set([
	'range-width', 'range-height', 'range-height-wide',
	'not-portrait', 'not', 'or', 'nested'
])

describe('css-media-query', () => {
	it('按分组验证媒体查询并保存单组截图', async () => {
		const page = await program.reLaunch('/pages/CSS/media-query/media-query?group=' + mediaGroups[0].name)
		for (const [index, group] of mediaGroups.entries()) {
			if (index > 0) await page.callMethod('setMediaGroup', group.name)
			await waitForMediaGroup(page, group.name)
			if (canAssertMedia) {
				const expectedEntries = Object.entries(group.expected)
					.filter(([name]) => !isMpWeixin || !unsupportedMpWeixinConditions.has(name))
				if (expectedEntries.length > 0) {
					const { width, height } = await readViewport(page)
					const expected = Object.fromEntries(expectedEntries
						.map(([name, match]) => [name, match(width, height)]))
					await expectMediaMatches(page, expected)
				}
			}
			await saveMediaGroupScreenshots(page, 'media-query', [group.name])
		}
	}, 120000)

	it('仅组件包含媒体查询：校验首次显示、移除与重新添加，并保存截图', async () => {
		const page = await program.reLaunch('/pages/CSS/media-query/component-only')
		await waitForMediaGroup(page, 'result')
		const captureState = async (state) => {
			const visible = state !== 'removed'
			await page.waitFor(async () => (await hasMediaComponent(page)) === visible, 5000)
			if (visible && canAssertMedia) {
				const { width } = await readViewport(page)
				await expectMediaMatches(page, { 'component-width': width >= 600 }, 'media-query-component')
			}
			await saveMediaGroupScreenshots(page, 'component-only-' + state, ['result'])
		}
		await captureState('initial')
		await page.callMethod('setComponentVisible', false)
		await captureState('removed')
		await page.callMethod('setComponentVisible', true)
		await captureState('remounted')
	})
})
