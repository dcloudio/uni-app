const PAGE_PATH = '/pages/uni-ui/fab-button/fab-button'

describe('fab-button', () => {
	let page

	beforeEach(async () => {
		page = await program.reLaunch(PAGE_PATH)
		await page.waitFor('#move-fab')
	})

	it('fab-button snapshot', async () => {
		const image = await program.screenshot({ fullPage: true })
		expect(image).toSaveImageSnapshot()
	})

	it('moves only when enabled and accepts clicks before and after moving', async () => {
		const fab = await page.$('#move-fab')
		const component = await page.$('#floating-button')
		const button = component.tagName === 'component' ? await component.$('.fab') : component
		const delta = { x: -80, y: -60 }

		expect(await page.data('data.moveable')).toBe(false)
		await button.tap()
		await page.waitFor(async () => (await page.data('data.clickCount')) === 1)

		async function checkMove(enabled) {
			const before = await fab.offset()
			await page.callMethod('moveFabBy', delta)
			await page.waitFor(async () => {
				const after = await fab.offset()
				return Math.abs(after.left - before.left - (enabled ? delta.x : 0)) <= 2 &&
					Math.abs(after.top - before.top - (enabled ? delta.y : 0)) <= 2
			})
			expect(await page.data('data.clickCount')).toBe(1)
		}

		await checkMove(false)
		await page.callMethod('changeMoveable')
		await page.waitFor(async () => (await page.data('data.moveable')) === true)
		await checkMove(true)
		await page.callMethod('changeMoveable')
		await page.waitFor(async () => (await page.data('data.moveable')) === false)
		await checkMove(false)

		await button.tap()
		await page.waitFor(async () => (await page.data('data.clickCount')) === 2)
	})
})
