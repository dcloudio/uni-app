const PAGE_PATH = '/pages/uni-ui/rate/rate'

describe('rate', () => {
	let page

	beforeEach(async () => {
		page = await program.reLaunch(PAGE_PATH)
		await page.waitFor('.uni-info')
	})

	async function setPageData(newData) {
		return await page.setData({
			data: newData
		})
	}

	async function getHost(id) {
		const host = await page.$(`#${id}`)
		expect(host).not.toBeNull()
		return host
	}

	async function getInner(id, selector) {
		const host = await getHost(id)
		const inner = await host.$(selector)
		if (inner != null) return inner
		const className = selector.charAt(0) === '.' ? selector.slice(1) : selector
		const cls = await host.attribute('class')
		if (cls != null && cls.split(/\s+/).indexOf(className) != -1) {
			return host
		}
		expect(inner).not.toBeNull()
		return inner
	}

	async function getEditable(id) {
		return await getInner(id, '.rate-editable')
	}

	async function activeStarCount(id) {
		const host = await getHost(id)
		const stars = await host.$$('.rate-star-active')
		return stars.length
	}

	function touchPoint(offset, size, ratio) {
		const x = offset.left + size.width * ratio
		const y = offset.top + size.height / 2
		return {
			identifier: 1,
			pageX: x,
			pageY: y,
			clientX: x,
			clientY: y,
			screenX: x,
			screenY: y
		}
	}

	async function touchRate(id, ratio) {
		const editable = await getEditable(id)
		const offset = await editable.offset()
		const size = await editable.size()
		const point = touchPoint(offset, size, ratio)
		await editable.touchstart({
			touches: [point],
			changedTouches: [point]
		})
		await page.waitFor(50)
		await editable.touchend({
			touches: [],
			changedTouches: [point]
		})
		await page.waitFor(150)
	}

	it('rate snapshot', async () => {
		const image = await program.screenshot({
			fullPage: true
		})
		expect(image).toSaveImageSnapshot()
	})

	it('syncs modelValue and v-model data', async () => {
		expect(await page.data('data.vModelRateValue')).toBe(0)
		expect(await page.data('data.rateValue')).toBe(0)

		expect(await activeStarCount('rate-vmodel')).toBe(0)
		expect(await activeStarCount('rate-event')).toBe(2)

		await setPageData({
			vModelRateValue: 2
		})
		expect(await page.data('data.vModelRateValue')).toBe(2)
		expect(await activeStarCount('rate-vmodel')).toBe(2)

		await setPageData({
			vModelRateValue: 4
		})
		expect(await page.data('data.vModelRateValue')).toBe(4)
		expect(await activeStarCount('rate-vmodel')).toBe(4)

		await setPageData({
			eventRateValue: 5
		})
		expect(await page.data('data.eventRateValue')).toBe(5)
		expect(await activeStarCount('rate-event')).toBe(5)

		await setPageData({
			vModelRateValue: 0
		})
		expect(await activeStarCount('rate-vmodel')).toBe(0)
	})

	it('renders readonly single star and double layer decimal stars', async () => {
		const single = await getInner('rate-readonly-single', '.rate-single-active')
		expect(await single.text()).toBe('★★★★')
		expect(await (await getHost('rate-readonly-single')).$('.rate-readonly-back')).toBeNull()
		expect(await (await getHost('rate-readonly-single')).$('.rate-editable')).toBeNull()

		const zeroBack = await getInner('rate-readonly-zero', '.rate-readonly-back')
		const zeroActive = await getInner('rate-readonly-zero', '.rate-readonly-active')
		expect(await zeroBack.text()).toBe('★★★★★')
		expect(await zeroActive.text()).toBe('★★★★★')
		expect((await zeroActive.size()).width).toBeLessThan(1)

		const decimalBack = await getInner('rate-readonly-decimal', '.rate-readonly-back')
		const decimalActive = await getInner('rate-readonly-decimal', '.rate-readonly-active')
		expect(await decimalBack.text()).toBe('★★★★★')
		expect(await decimalActive.text()).toBe('★★★★★')
		const backSize = await decimalBack.size()
		const activeSize = await decimalActive.size()
		expect(Math.abs(activeSize.width - backSize.width * 0.86)).toBeLessThan(2)

		const plainBack = await getInner('rate-readonly-plain', '.rate-readonly-back')
		expect(await plainBack.text()).toBe('☆☆☆☆☆')
	})

	it('supports deprecated value, plain and star-class aliases', async () => {
		const back = await getInner('rate-deprecated', '.rate-readonly-back')
		const active = await getInner('rate-deprecated', '.rate-readonly-active')
		expect(await back.text()).toBe('☆☆☆☆☆')
		expect(await back.attribute('class')).toContain('rate-custom-back')
		expect(await active.attribute('class')).toContain('rate-custom-active')

		const backSize = await back.size()
		const activeSize = await active.size()
		expect(Math.abs(activeSize.width - backSize.width * 0.7)).toBeLessThan(2)
	})

	it('previews while dragging and commits on touchend', async () => {
		const editable = await getEditable('rate-change')
		const offset = await editable.offset()
		const size = await editable.size()
		const start = touchPoint(offset, size, 0.1)
		const move = touchPoint(offset, size, 0.9)

		expect(await activeStarCount('rate-change')).toBe(2)
		await editable.touchstart({
			touches: [start],
			changedTouches: [start]
		})
		await page.waitFor(100)
		expect(await activeStarCount('rate-change')).toBe(1)
		expect(await page.data('data.lastChangeValue')).toBe(0)

		await editable.touchmove({
			touches: [move],
			changedTouches: [move]
		})
		await page.waitFor(100)
		expect(await activeStarCount('rate-change')).toBe(5)
		expect(await page.data('data.lastChangeValue')).toBe(0)

		await editable.touchend({
			touches: [],
			changedTouches: [move]
		})
		await page.waitFor(150)
		expect(await page.data('data.lastChangeValue')).toBe(5)
		expect(await activeStarCount('rate-change')).toBe(5)
	})

	it('updates v-model when touching an editable rate', async () => {
		await touchRate('rate-vmodel', 0.5)
		expect(await page.data('data.vModelRateValue')).toBe(3)
		expect(await activeStarCount('rate-vmodel')).toBe(3)

		await touchRate('rate-vmodel', 0.1)
		expect(await page.data('data.vModelRateValue')).toBe(1)
		expect(await activeStarCount('rate-vmodel')).toBe(1)

		await touchRate('rate-vmodel', 0.9)
		expect(await page.data('data.vModelRateValue')).toBe(5)
		expect(await activeStarCount('rate-vmodel')).toBe(5)

		await setPageData({
			vModelRateValue: 1
		})
		expect(await activeStarCount('rate-vmodel')).toBe(1)
	})

	it('emits change and update:modelValue on touch', async () => {
		await touchRate('rate-change', 0.5)
		expect(await page.data('data.lastChangeValue')).toBe(3)

		await touchRate('rate-event', 0.5)
		expect(await page.data('data.eventModelValue')).toBe(3)
		expect(await activeStarCount('rate-event')).toBe(3)
	})

	it('does not respond when disabled or readonly', async () => {
		await touchRate('rate-disable', 0.5)
		expect(await page.data('data.lastChangeValue')).toBe(0)
		expect(await activeStarCount('rate-disable')).toBe(3)

		const readonly = await getHost('rate-readonly-nochange')
		await readonly.tap()
		await page.waitFor(200)
		expect(await page.data('data.lastChangeValue')).toBe(0)
	})

	it('handles editable rate with 100px offset', async () => {
		await touchRate('rate-offset', 0.5)
		expect(await page.data('data.offsetRateValue')).toBe(3)
		expect(await activeStarCount('rate-offset')).toBe(3)
	})

	it('applies external star classes on editable stars', async () => {
		await setPageData({
			styledRateValue: 2
		})
		const host = await getHost('rate-styled')
		const allStars = await host.$$('.uni-rate-editable')
		expect(allStars.length).toBe(5)

		const activeStars = await host.$$('.rate-star-active')
		const backStars = await host.$$('.rate-star-back')
		expect(activeStars.length).toBe(2)
		expect(backStars.length).toBe(3)
		expect(await activeStars[0].attribute('class')).toContain('rate-custom-active')
		expect(await activeStars[0].attribute('class')).toContain('rate-editable-gap')
		expect(await backStars[0].attribute('class')).toContain('rate-custom-back')
		expect(await backStars[0].attribute('class')).toContain('rate-editable-gap')
		expect(await activeStars[0].style('font-size')).toBe('20px')
	})

	it('syncs readonly v-model for single and double layer modes', async () => {
		expect(await page.data('data.readonlySingleRateValue')).toBe(3)
		expect(await page.data('data.readonlyDoubleRateValue')).toBe(3.5)

		const single = await getInner('rate-readonly-single-vmodel', '.rate-single-active')
		expect(await single.text()).toBe('★★★')

		const doubleBack = await getInner('rate-readonly-double-vmodel', '.rate-readonly-back')
		const doubleActive = await getInner('rate-readonly-double-vmodel', '.rate-readonly-active')
		const backSize = await doubleBack.size()
		const activeSize = await doubleActive.size()
		expect(Math.abs(activeSize.width - backSize.width * 0.7)).toBeLessThan(2)

		await setPageData({
			readonlySingleRateValue: 3.6,
			readonlyDoubleRateValue: 4.2
		})
		expect(await page.data('data.readonlySingleRateValue')).toBe(3.6)
		expect(await page.data('data.readonlyDoubleRateValue')).toBe(4.2)

		const updatedSingle = await getInner('rate-readonly-single-vmodel', '.rate-single-active')
		expect(await updatedSingle.text()).toBe('★★★★')
		const updatedBack = await getInner('rate-readonly-double-vmodel', '.rate-readonly-back')
		const updatedActive = await getInner('rate-readonly-double-vmodel', '.rate-readonly-active')
		const updatedBackSize = await updatedBack.size()
		const updatedActiveSize = await updatedActive.size()
		expect(Math.abs(updatedActiveSize.width - updatedBackSize.width * 0.84)).toBeLessThan(2)

		const readonlyHost = await getHost('rate-readonly-single-vmodel')
		await readonlyHost.tap()
		await page.waitFor(150)
		expect(await page.data('data.readonlySingleRateValue')).toBe(3.6)

		await setPageData({
			readonlySingleRateValue: 0,
			readonlyDoubleRateValue: 0
		})
		const zeroSingle = await getInner('rate-readonly-single-vmodel', '.rate-single-active')
		expect(await zeroSingle.text()).toBe('')
		const zeroActive = await getInner('rate-readonly-double-vmodel', '.rate-readonly-active')
		expect((await zeroActive.size()).width).toBeLessThan(1)
	})

	it('updates readonly rate when modelValue changes dynamically', async () => {
		await setPageData({
			rateValue: 4
		})
		const back = await getInner('rate-dynamic', '.rate-readonly-back')
		const active = await getInner('rate-dynamic', '.rate-readonly-active')
		const backSize = await back.size()
		const activeSize = await active.size()
		expect(Math.abs(activeSize.width - backSize.width * 0.8)).toBeLessThan(2)

		await setPageData({
			rateValue: 0
		})
		const zeroBack = await getInner('rate-dynamic', '.rate-readonly-back')
		const zeroActive = await getInner('rate-dynamic', '.rate-readonly-active')
		expect((await zeroActive.size()).width).toBeLessThan(1)
		expect(await zeroBack.text()).toBe('★★★★★')
	})
})
