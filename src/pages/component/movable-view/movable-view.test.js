const platform = (process.env.uniTestPlatformInfo || '').toLowerCase()
const isWeb = platform.startsWith('web') || platform.startsWith('h5')
const isMP = platform.startsWith('mp')
const PAGE = '/pages/component/movable-view/movable-view'

describe('uni-movable', () => {
  if (isMP) {
    it.skip('小程序不在此插件支持范围内', () => {})
    return
  }

  let page
  beforeEach(async () => {
    if (isWeb) {
      // Web 单页面工程不启用路由，直接复用启动后的首页。
      page = await program.currentPage()
      await page.callMethod('restorePreview')
    } else {
      page = await program.reLaunch(PAGE)
    }
    await page.waitFor('#movable')
    await page.waitFor(200)
  })

  async function set(data) {
    await page.setData({ data })
    await page.waitFor(100)
  }

  async function position(id = 'movable') {
    return await page.callMethod('getElementRect', id)
  }

  async function screenCenter(id) {
    const rect = await position(id)
    const body = await page.callMethod('getPageBody')
    return {
      x: Math.round(body.left + rect.left + rect.width / 2),
      y: Math.round(body.top + rect.top + rect.height / 2)
    }
  }

  async function tap(id) {
    if (isWeb) {
      await (await page.$('#' + id)).tap()
    } else {
      const { x, y } = await screenCenter(id)
      await program.device.tap(x, y)
    }
  }

  async function touchGesture(id, start, end) {
    const element = await page.$('#' + id)
    const touches = points => points.map(([x, y], index) => ({
      identifier: index + 1, clientX: x, clientY: y, pageX: x, pageY: y
    }))
    const startTouches = touches(start)
    const endTouches = touches(end)
    await element.touchstart({ touches: startTouches, changedTouches: startTouches })
    await element.touchmove({ touches: endTouches, changedTouches: endTouches })
    await element.touchend({ touches: [], changedTouches: endTouches })
  }

  async function drag(dx, dy) {
    if (isWeb) {
      const rect = await position()
      const x = rect.left + rect.width / 2
      const y = rect.top + rect.height / 2
      await touchGesture('movable', [[x, y]], [[x + dx, y + dy]])
    } else {
      const { x, y } = await screenCenter('movable')
      await program.device.swipe(x, y, x + dx, y + dy, { duration: 300 })
    }
    await page.waitFor(100)
  }

  it('语法属性全部生成控件，并通过开关更新预览状态', async () => {
    const names = ['direction', 'inertia', 'out-of-bounds', 'x', 'y', 'damping', 'friction', 'disabled', 'scale', 'scale-min', 'scale-max', 'scale-value', 'animation']
    for (const name of names) expect(await page.$('#movable-view-' + name)).not.toBeNull()
    expect(await page.$('#movable-area-scale-area')).not.toBeNull()
    const id = 'movable-view-disabled'
    if (!isWeb) {
      const panel = await position('movable-controls')
      const control = await position(id)
      if (control.bottom > panel.bottom) {
        const controls = await page.$('#movable-controls')
        await controls.scrollTo(0, control.top - panel.top)
        await page.waitFor(async () => (await position(id)).bottom <= panel.bottom)
      }
    }
    for (const expected of [true, false]) {
      await tap(id)
      await page.waitFor(async () => (await page.data('data.disabled')) === expected)
      expect(await page.data('data.disabled')).toBe(expected)
    }
  })

  it('重置属性复位并恢复双向拖动和按钮缩放', async () => {
    const initial = await position()
    await set({ direction: 'horizontal', animation: false, scaleArea: true, scaleEnabled: false })
    await drag(90, 0)
    expect((await position()).left - initial.left).toBeGreaterThan(5)
    if (isWeb) {
      await tap('movable-reset-properties')
    } else {
      await page.callMethod('resetProperties')
    }
    await page.waitFor(async () => (await page.data('data.direction')) === 'all')
    await page.waitFor('#movable')
    await page.waitFor(100)
    const data = await page.data('data')
    expect(data.direction).toBe('all')
    expect(data.scaleArea).toBe(false)
    expect(data.scaleEnabled).toBe(true)
    expect(data.scaleMin).toBe(0.1)
    expect(data.scaleMax).toBe(10)
    expect(data.animation).toBe(true)
    const area = await position('area')
    const rect = await position()
    expect(rect.left - area.left).toBeCloseTo(0, 0)
    expect(rect.top - area.top).toBeCloseTo(0, 0)
    expect(rect.width).toBeCloseTo(64, 0)
    await drag(90, 60)
    const moved = await position()
    expect(moved.left - rect.left).toBeGreaterThan(5)
    expect(moved.top - rect.top).toBeGreaterThan(5)
    for (const scale of [2, 1]) {
      await tap('scale')
      await page.waitFor(async () => (await page.data('data.actualScale')) === scale)
      expect((await position()).width).toBeCloseTo(64 * scale, 0)
    }
  })

  it('同时更新 x/y、边界截断与禁用后的属性更新', async () => {
    const initial = await position()
    await set({ x: 100, y: 80, animation: false })
    let rect = await position()
    expect(rect.left - initial.left).toBeCloseTo(100, 0)
    expect(rect.top - initial.top).toBeCloseTo(80, 0)
    await set({ x: 999, y: 999, disabled: true })
    rect = await position()
    expect(rect.left - initial.left).toBeCloseTo(216, 0)
    expect(rect.top - initial.top).toBeCloseTo(136, 0)
  })

  it('拖动与方向限制、change 的 source', async () => {
    await set({ animation: false, direction: 'horizontal' })
    await drag(70, 15)
    const data = await page.data('data')
    expect(data.changeX).toBeGreaterThan(20)
    expect(data.changeY).toBe(0)
    expect(data.changeSource).toBe('touch')
  })

  it('disabled 不响应手势', async () => {
    await set({ disabled: true })
    const initial = await position()
    await drag(70, 30)
    const rect = await position()
    expect(rect.left).toBeCloseTo(initial.left, 0)
    expect(rect.top).toBeCloseTo(initial.top, 0)
    expect(await page.data('data.changeCount')).toBe(0)
  })

  it('缩放范围、动态区域尺寸与大视图负向边界', async () => {
    await set({ animation: false, scaleValue: 5 })
    await page.waitFor(async () => (await page.data('data.actualScale')) === 3)
    let rect = await position()
    expect(rect.width).toBeCloseTo(192, 0)
    await set({ scaleValue: 1, viewWidth: 360, viewHeight: 260 })
    await set({ x: -1000, y: -1000 })
    const area = await position('area')
    rect = await position()
    expect(rect.left - area.left).toBeCloseTo(-80, 0)
    expect(rect.top - area.top).toBeCloseTo(-60, 0)
  })

  it('属性动画收敛并可被后续属性更新打断', async () => {
    await set({ x: 100, y: 80 })
    await set({ x: 40, y: 20 })
    await page.waitFor(async () => Math.abs((await page.data('data.changeX')) - 40) < 0.1 && Math.abs((await page.data('data.changeY')) - 20) < 0.1)
    expect(await page.data('data.changeSource')).toBe('')
  })

  it('动画中卸载并重新创建组件', async () => {
    await set({ x: 100, y: 80, damping: 5 })
    await set({ visible: false })
    await page.waitFor(async () => (await page.$('#movable')) === null)
    await set({ x: 30, y: 20, visible: true })
    await page.waitFor('#movable')
    const area = await position('area')
    const rect = await position()
    expect(rect.left - area.left).toBeCloseTo(30, 0)
    expect(rect.top - area.top).toBeCloseTo(20, 0)
  })

  if (isWeb) {
    it('属性面板的数值输入和方向选择驱动实际预览', async () => {
      await set({ animation: false })
      const initial = await position()
      await page.callMethod('pressXSliderKey', 'PageUp')
      await page.waitFor(async () => (await page.data('data.changeX')) === 10)
      expect(await page.data('data.x')).toBe(10)
      const rect = await position()
      expect(rect.left - initial.left).toBeCloseTo(10, 0)
      await (await page.$('#movable-view-direction .uni-field-default')).tap()
      let verticalOption
      await page.waitFor(async () => {
        const options = await page.$$('.uni-dropdown .uni-combobox-pop__item')
        for (const option of options) {
          if ((await option.text())?.trim() === 'vertical') {
            verticalOption = option
            return true
          }
        }
        return false
      })
      await verticalOption.tap()
      await page.waitFor(async () => (await page.data('data.direction')) === 'vertical')
      expect(await page.data('data.direction')).toBe('vertical')
    })

    it('双指缩放和 scale-area 多实例独立更新', async () => {
      const area = await position('multi-area')
      const x = area.left + 20
      const y = area.top + 20
      await touchGesture('multi-area', [[x, y], [x + 40, y]], [[x, y], [x + 80, y]])
      for (const id of ['multi-first', 'multi-second']) {
        await page.waitFor(async () => Math.abs((await position(id)).width - 128) < 0.5)
        expect((await position(id)).width).toBeCloseTo(128, 0)
      }
    })
  }
})
