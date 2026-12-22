const platform = process.env.uniTestPlatformInfo.toLowerCase()
const isWeb = platform.startsWith('web')
const isMP = platform.startsWith('mp')
const isAndroid = platform.startsWith('android')
const isIos = platform.startsWith('ios')
const isHarmony = platform.startsWith('harmony')
const isApp = isAndroid || isIos || isHarmony
const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW === 'true'
const isMpAlipay = platform === 'mp-alipay'
const PAGE_PATH = '/pages/component/picker-view/picker-view'

describe('PickerView.uvue', () => {
  let page, pickerViewEl

  async function openPage() {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor('.picker-view')
    pickerViewEl = await page.$('.picker-view')
  }

  beforeAll(openPage)

  async function toScreenshot(imgName, fullPage = true) {
    await page.waitFor(500)
    const screenshotParams = { fullPage }
    // App 当前屏截图包含顶部安全区和默认导航栏，WebView 已自动裁掉。
    if (!fullPage && isApp && !isAppWebView) {
      const { safeAreaInsets, navigationBarHeight } = await program.callUniMethod('getWindowInfo')
      screenshotParams.offsetY = String(safeAreaInsets.top + (navigationBarHeight ?? 44))
    }
    const image = await program.screenshot(screenshotParams)
    expect(image).toSaveImageSnapshot({
      customSnapshotIdentifier: () => imgName
    })
  }

  it('length', async () => {
    expect(await page.$$('.picker-view')).toHaveLength(1)
    expect(await page.$$('.date-column')).toHaveLength(3)
  })

  it('value', async () => {
    if (isApp || isWeb) await page.callMethod('setEventCallbackNumTest', 0)
    for (const [method, expected] of [['setValue', '0,1,30'], ['setValue1', '10,10,10']]) {
      await page.callMethod(method)
      await page.waitFor(async () => {
        const value = await pickerViewEl.property('value')
        return String(value == null ? await page.data('data.value') : value) === expected
      }, 5000)
      if (isApp || isWeb) {
        // Web 和 App 程序赋值只同步选中项，等待滚轮停止后确认未触发 change。
        await page.waitFor(isWeb ? 800 : 500)
        expect(await page.callMethod('getEventCallbackNum')).toBe(0)
        expect(await page.data('data.result')).toEqual([])
      }
    }
  })

  it('reopen-picker-view-page', async () => {
    await openPage()
    const { year, month, day, value } = await page.data('data')
    expect([year, month, day]).toEqual([2018, 1, 12])
    expect(value).toEqual([18, 0, 11])
  })

  // App 上样式属性可能被转换成对象，检查绑定值和渲染截图。
  async function expectStyle(name, expected) {
    expect(await page.data('data.' + name)).toBe(expected)
    if (isApp) return
    const attr = isMP ? name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase()) : name
    const value = await pickerViewEl.attribute(attr)
    // Web 外部样式类可能带有 ^ 前缀。
    expect(isWeb && name.endsWith('Class') ? value.replace(/^\^/, '') : value).toBe(expected)
  }

  itIf(!isMpAlipay)('indicator-style', async () => {
    await page.callMethod('setIndicatorStyle', true)
    await expectStyle('indicatorStyle', 'height: 50px;border:#ff5500 solid 1px;background:rgba(182, 179, 255, 0.4);')
    await toScreenshot('picker-view-indicator-style')
    await page.callMethod('setIndicatorStyle', false)
  })

  itIf(!isMpAlipay)('indicator-class', async () => {
    await page.callMethod('setIndicatorClass', true)
    await expectStyle('indicatorClass', 'indicator-test')
    await toScreenshot('picker-view-web-indicator-class')
    await page.callMethod('setIndicatorClass', false)
  })

  itIf(!isMpAlipay)('mask-style', async () => {
    await page.callMethod('setMaskStyle', true)
    await expectStyle('maskStyle', 'background-image: linear-gradient(to bottom, #d8e5ff, rgba(216, 229, 255, 0));')
    await toScreenshot('picker-view-web-mask-style')
    await page.callMethod('setMaskStyle', false)
    expect(await page.data('data.maskStyle')).toBe('')
  })

  itIf(!isMpAlipay)('mask-class', async () => {
    await page.callMethod('setMaskClass', true)
    await expectStyle('maskClass', 'mask-test')
    await toScreenshot(isApp ? 'picker-view-app-mask-class' : 'picker-view-web-mask-class')
    await page.callMethod('setMaskClass', false)
    expect(await page.data('data.maskClass')).toBe('')
    if (isApp) await toScreenshot('picker-view-app-mask-class-cleared')
  })

  itIf(isApp || isWeb)('mask-top-bottom-style', async () => {
    await page.callMethod('setMaskTopStyle', true)
    await page.callMethod('setMaskBottomStyle', true)
    await expectStyle('maskTopStyle', 'background-image: linear-gradient(to bottom, #f4ff73, rgba(216, 229, 255, 0));')
    await expectStyle('maskBottomStyle', 'background-image: linear-gradient(to top, #f4ff73, rgba(216, 229, 255, 0));')
    await toScreenshot('picker-view-app-mask-top-bottom-style')
    await page.callMethod('setMaskTopStyle', false)
    await page.callMethod('setMaskBottomStyle', false)
    expect(await page.data('data.maskTopStyle')).toBe('')
    expect(await page.data('data.maskBottomStyle')).toBe('')
    await toScreenshot('picker-view-app-mask-top-bottom-style-cleared')
  })

  it('v-model 初始值和快捷按钮切换时间', async () => {
    expect(await page.$$('.time-column')).toHaveLength(2)
    expect(await page.data('data.modelValue')).toEqual([9, 2])

    async function selectTime(button, indices) {
      const preset = await page.$(`#picker-view-model-${button}`)
      await preset.tap()
      await page.waitFor(async () => String(await page.data('data.modelValue')) === String(indices), 5000)
      expect(await page.data('data.modelValue')).toEqual(indices)
    }

    await program.pageScrollTo(99999)
    // 等待页面滚动结束后再点击按钮。
    await page.waitFor(300)
    await selectTime('afternoon', [14, 3])
    if (!isMpAlipay) await toScreenshot('picker-view-v-model', false)
    await selectTime('morning', [9, 2])
  })
})
