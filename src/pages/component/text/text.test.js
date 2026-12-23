const isIOS = (process.env.uniTestPlatformInfo || '').toLowerCase().startsWith('ios')
const isVapor = process.env.UNI_APP_X_DOM2 === 'true'

describe('text 垂直对齐 #34953', () => {
	if (!isIOS || !isVapor || process.env.UNI_AUTOMATOR_APP_WEBVIEW === 'true') {
		it.skip('仅在 iOS 蒸汽模式下验证原生文本绘制', () => {})
		return
	}

	const path = require('path')
	const { PNG } = require(path.join(process.env.UNI_CLI_PATH, 'node_modules', 'pngjs'))
	let page

	beforeAll(async () => {
		page = await program.navigateTo('/pages/component/text/text?testTextCenter=1')
		await page.waitFor('#text-center-icons')
		await page.waitFor(300)
	})

	afterAll(async () => {
		if (page) await program.navigateBack()
	})

	async function captureRow(id, height) {
		const image = await program.screenshot({ id, deviceShot: false, fullPage: false })
		const png = PNG.sync.read(Buffer.from(image, 'base64'))
		// 截取四个等宽的 text，防止把整屏截图当成局部截图。
		expect(Math.abs(png.height - height * png.width / 256)).toBeLessThanOrEqual(1)
		expect(image).toSaveImageSnapshot()
		return png
	}

	// 只计黑色笔画。白底和红色辅助线的红通道都是 255。
	function inkBounds(png, column, start = 0, end = png.height) {
		const left = Math.round(column * png.width / 4)
		const right = Math.round((column + 1) * png.width / 4)
		let top = end
		let bottom = -1
		for (let y = start; y < end; y++) {
			for (let x = left; x < right; x++) {
				if (png.data[(y * png.width + x) * 4] < 128) {
					top = Math.min(top, y)
					bottom = y
					break
				}
			}
		}
		expect(bottom).toBeGreaterThanOrEqual(top)
		return { top, bottom }
	}

	it('固定行高和自然行高下普通、拍平图标均垂直居中', async () => {
		const png = await captureRow('text-center-icons', 49)
		// 按截图的物理像素计算偏移，允许光栅化和取整造成 1px 误差。
		for (let column = 0; column < 4; column++) {
			const { top, bottom } = inkBounds(png, column)
			// uniicons 的 U+E65B 高 768/1024 em，上下各留 128/1024 em。
			expect(Math.abs(bottom - top + 1 - png.height * 0.75)).toBeLessThanOrEqual(2)
			const bottomGap = png.height - 1 - bottom
			expect(Math.abs(top - bottomGap) / 2).toBeLessThanOrEqual(1)
		}
	})

	it('单字、双字、换行和拍平文本的首字位置一致', async () => {
		const png = await captureRow('text-center-words', 42)
		const lineHeight = Math.round(png.height / 2)
		const first = inkBounds(png, 0, 0, lineHeight)
		for (let column = 1; column < 4; column++) {
			const { top } = inkBounds(png, column, 0, lineHeight)
			expect(Math.abs(top - first.top)).toBeLessThanOrEqual(1)
		}
		const second = inkBounds(png, 2, lineHeight)
		expect(Math.abs(second.top - first.top - lineHeight)).toBeLessThanOrEqual(1)
	})
})
