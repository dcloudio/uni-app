const PAGE_PATH = '/pages/uni-ui/combobox/combobox'
const platform = (process.env.uniTestPlatformInfo || '').toLowerCase()
const useCityMethod = /^(ios|harmony|app-ios|app-harmony)/.test(platform)
const isWeb = platform.startsWith('web') || platform.startsWith('h5')

describe('combobox', () => {
  let page

  beforeEach(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor('.test-grade', 10000)
  })

  async function combo(name) {
    const host = await page.$(`.test-${name}`)
    // 微信返回 component，支付宝返回 uni-combobox。两端都要在组件内查询弹层。
    expect(host).not.toBeNull()
    const component = host.tagName === 'component' || host.tagName === 'uni-combobox'
    const field = component ? await host.$('.uni-field-default') : host
    const popup = component ? host : page
    const result = await page.$(`.test-${name}-result`)
    return { field, popup, result }
  }

  async function choose(popup, text) {
    await page.waitFor(async () => (await popup.$$('.uni-combobox-pop__item')).length > 0, 4000)
    const items = await popup.$$('.uni-combobox-pop__item')
    for (const item of items) {
      if (await (await item.$('.uni-combobox-pop__item-text')).text() === text) {
        await item.tap()
        await page.waitFor(async () => (await popup.$('.uni-dropdown')) === null, 4000)
        return
      }
    }
    throw new Error(`Missing option: ${text}`)
  }

  it('shows the initial placeholder and saves the page snapshot', async () => {
    const { field } = await combo('grade')
    expect(await (await field.$('.uni-value-default')).text()).toBe('请选择年级')
    const image = await program.screenshot({ fullPage: true })
    expect(image).toSaveImageSnapshot()
  })

  it('updates v-model and closes the dropdown after selection', async () => {
    const { field, popup, result } = await combo('grade')
    await field.tap()
    await choose(popup, '二年级')
    expect(await result.text()).toBe('当前选择：二年级')
    expect(await (await field.$('.uni-value-default')).text()).toBe('二年级')
  })

  it('keeps the disabled dropdown closed', async () => {
    const { field, popup, result } = await combo('disabled')
    await field.tap()
    await page.waitFor(300)
    expect(await popup.$('.uni-dropdown')).toBeNull()
    expect(await result.text()).toBe('禁用时不可展开或修改：三年级')
  })

  it('filters cities by substring and selects a matching city', async () => {
    const { popup, result } = await combo('city')
    const input = await page.$('.test-city-input')
    if (useCityMethod) {
      // iOS 和鸿蒙上，自动化 input() 未触发插槽的 @input 回调。
      await page.callMethod('setCityInputForTest', '南')
    } else if (isWeb) {
      // Web 的 input() 只设置值，用键盘触发插槽的 input 事件。
      await input.input('')
      const { left, top } = await input.offset()
      const { width, height } = await input.size()
      await program.tap({ x: left + width / 2, y: top + height / 2 })
      await page.waitFor(async () => (await popup.$('.uni-dropdown')) !== null, 4000)
      await program.keyboardInput({ text: '南' })
    } else {
      await input.input('南')
    }
    await page.waitFor(async () => (await popup.$$('.uni-combobox-pop__item-text')).length === 2, 4000)
    const options = await popup.$$('.uni-combobox-pop__item-text')
    expect(await Promise.all(options.map(item => item.text()))).toEqual(['南昌', '南京'])
    expect(await result.text()).toBe('当前输入：南')
    await choose(popup, '南京')
    expect(await result.text()).toBe('当前输入：南京')
    if (isWeb) {
      // Web 上插槽输入框的值可能晚于 v-model 回填。
      await page.waitFor(async () => (await input.value()) === '南京', 4000)
    }
    expect(await input.value()).toBe('南京')
  })

  it('emits update:modelValue and selectChange on selection', async () => {
    for (const [name, value] of [['update', '上海'], ['select', '处理中']]) {
      const { field, popup, result } = await combo(name)
      expect(await result.text()).toBe('事件值：未触发')
      await field.tap()
      await choose(popup, value)
      expect(await result.text()).toBe(`事件值：${value}`)
    }
  })

  it('opens, closes and filters options through the public methods', async () => {
    const { popup, result } = await combo('method')
    const [open, close, setValue] = await page.$$('.demo-btn')
    await open.tap()
    await page.waitFor(async () => (await popup.$$('.uni-combobox-pop__item')).length > 1, 4000)
    if (platform.includes('mp-alipay')) {
      // 支付宝的弹层遮罩会挡住页面上的关闭按钮。
      await page.callMethod('callCloseOptions')
    } else {
      await close.tap()
    }
    await page.waitFor(async () => (await popup.$('.uni-dropdown')) === null, 4000)
    await setValue.tap()
    await page.waitFor(async () => (await popup.$$('.uni-combobox-pop__item')).length === 1, 4000)
    expect(await (await popup.$('.uni-combobox-pop__item-text')).text()).toBe('杭州')
    expect(await result.text()).toBe('当前值：杭州')
  })
})
