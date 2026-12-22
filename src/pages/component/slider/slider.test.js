const PAGE_PATH = '/pages/component/slider/slider'
const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isMP = platformInfo.startsWith('mp')
const isMPWeixin = platformInfo.startsWith('mp-weixin')
const isMPAlipay = platformInfo.startsWith('mp-alipay')
const isAndroid = platformInfo.startsWith('android')
const isIOS = platformInfo.startsWith('ios')
const isWeb = platformInfo.startsWith('web') || platformInfo.startsWith('h5')

describe('slider', () => {
  let page
  beforeAll(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor(500)
  })

  async function setPageData(newData) {
    await page.setData({ data: newData });
  }

  describe('v-model', () => {
    jest.setTimeout(30000)

    beforeEach(async () => {
      await setPageData({
        sliderModelValue: 50,
        sliderModelChangeValue: -1,
        sliderModelValueOnChange: -1,
        sliderModelChangeCount: 0,
        sliderModelChangeSource: '',
        sliderModelChangingValue: -1,
        sliderModelValueOnChanging: -1,
        sliderNumberModelValue: 50,
        sliderNumberEventValue: -1,
        sliderNumberModelInHandler: -1,
        sliderLazyModelValue: 50,
        sliderLazyChangingValue: -1,
        sliderLazyModelOnChanging: -1,
        sliderLazyChangeValue: -1,
        sliderLazyModelOnChange: -1
      })
      await page.waitFor(100)
    })

    async function expectModelValue(value) {
      const slider = await page.$('#slider-v-model')
      const valueSlider = isMP ? null : await page.$('#slider-v-model-value')
      const modelValue = await page.$('#slider-model-value')
      const expected = String(value)
      await page.waitFor(
        async () => await page.data('data.sliderModelValue') === value &&
          await modelValue.text() === expected &&
          (isMP
            ? Number(await slider.property('value')) === value
            : await slider.text() === expected && await valueSlider.text() === expected),
        5000
      )
      expect(await page.data('data.sliderModelValue')).toBe(value)
      expect(await modelValue.text()).toBe(expected)
    }

    it('初始值和父页面赋值同步，包含 0 和边界值', async () => {
      await expectModelValue(50)
      for (const value of [0, 40, 100]) {
        await setPageData({ sliderModelValue: value })
        await expectModelValue(value)
      }
      expect(await page.data('data.sliderModelChangeCount')).toBe(0)
      expect(await page.data('data.sliderModelChangingValue')).toBe(-1)
    })

    itIf(isMPAlipay)('滑动时通过 changing 更新绑定值，结束后触发 change', async () => {
      const slider = await page.$('#slider-v-model')
      // 支付宝模拟器通过 slideTo 驱动原生 slider 的事件。
      for (const [index, value] of [75, 0, 100].entries()) {
        await slider.slideTo(value)
        await page.waitFor(async () => await page.data('data.sliderModelChangeCount') > index, 5000)
        await expectModelValue(value)
        const result = await page.data('data')
        expect(result.sliderModelChangingValue).toBe(value)
        expect(result.sliderModelValueOnChanging).toBe(value)
        expect(result.sliderModelChangeValue).toBe(value)
        expect(result.sliderModelValueOnChange).toBe(value)
        expect(result.sliderModelChangeSource).toBe('slider-v-model')
        expect(result.sliderModelChangeCount).toBe(index + 1)
      }
    })

    itIf(isMPWeixin)('changing 实时更新绑定值，change 同步最终值', async () => {
      const slider = await page.$('#slider-v-model')
      for (const value of [75, 0, 100]) {
        await slider.trigger('changing', { value })
        await expectModelValue(value)
        expect(await page.data('data.sliderModelChangingValue')).toBe(value)
        expect(await page.data('data.sliderModelValueOnChanging')).toBe(value)
        expect(await page.data('data.sliderModelChangeCount')).toBe(0)
      }
      await slider.trigger('change', { value: 40 })
      await page.waitFor(async () => (await page.data('data.sliderModelChangeCount')) === 1, 5000)
      expect(await page.data('data.sliderModelChangeValue')).toBe(40)
      expect(await page.data('data.sliderModelValueOnChange')).toBe(40)
      expect(await page.data('data.sliderModelChangeSource')).toBe('slider-v-model')
      await expectModelValue(40)
    })

    itIf(isMPWeixin)('没有 changing 时，change 也更新绑定值并先于用户回调执行', async () => {
      const slider = await page.$('#slider-v-model')
      await slider.trigger('change', { value: 0 })
      await expectModelValue(0)
      expect(await page.data('data.sliderModelChangeValue')).toBe(0)
      expect(await page.data('data.sliderModelValueOnChange')).toBe(0)
      expect(await page.data('data.sliderModelChangeCount')).toBe(1)
      expect(await page.data('data.sliderModelChangingValue')).toBe(-1)
    })

    const numberCase = isMPAlipay
      ? 'v-model.number 滑动时更新数值，并先于多个用户处理器执行'
      : 'v-model.number 在两个事件中转换数值，并先于多个用户处理器执行'
    itIf(isMPWeixin || isMPAlipay)(numberCase, async () => {
      const slider = await page.$('#slider-v-model-number')
      const text = await page.$('#slider-number-model-value')
      for (const [event, value] of [['changing', 75], ['change', 0]]) {
        if (isMPAlipay) {
          await slider.slideTo(value)
        } else {
          await slider.trigger(event, { value: String(value) })
        }
        await page.waitFor(
          async () => await page.data('data.sliderNumberModelValue') === value &&
            await text.text() === String(value),
          5000
        )
        expect(await page.data('data.sliderNumberEventValue')).toBe(value)
        expect(await page.data('data.sliderNumberModelInHandler')).toBe(value)
      }
    })

    itIf(isMPWeixin)('v-model.lazy 拖动时保留绑定值，change 更新模型并先于用户回调执行', async () => {
      const slider = await page.$('#slider-v-model-lazy')
      const text = await page.$('#slider-lazy-model-value')
      await page.waitFor(async () => await text.text() === '50', 5000)
      await slider.trigger('changing', { value: 75 })
      await page.waitFor(async () => await page.data('data.sliderLazyChangingValue') === 75, 5000)
      expect(await page.data('data.sliderLazyModelValue')).toBe(50)
      expect(await page.data('data.sliderLazyModelOnChanging')).toBe(50)
      expect(await text.text()).toBe('50')
      expect(await page.data('data.sliderLazyChangeValue')).toBe(-1)
      await slider.trigger('change', { value: 0 })
      await page.waitFor(
        async () => await page.data('data.sliderLazyModelValue') === 0 && await text.text() === '0',
        5000
      )
      expect(await page.data('data.sliderLazyChangeValue')).toBe(0)
      expect(await page.data('data.sliderLazyModelOnChange')).toBe(0)
    })

    for (const [id, value] of [['slider-v-model', 75], ['slider-v-model-value', 25]]) {
      const action = isWeb ? '点击轨道后通过 change 更新绑定值' : '滑动时通过 changing 更新绑定值，结束后触发 change'
      itIf(!isMP)(`${id} ${action}`, async () => {
        if (isWeb) {
          // Web 的 program.swipe 只滚动窗口，program.tap 才发送指针按下和松开事件。
          const point = await page.callMethod('getSliderModelPointForTest', { id, value })
          await program.tap(point)
        } else {
          await page.callMethod('scrollToSliderModelForTest', id)
          const { screenTop, windowHeight, statusBarHeight, safeAreaInsets, navigationBarHeight } =
            await program.callUniMethod('getWindowInfo')
          let pageTop = screenTop
          // screenTop 为 0 时，手势坐标仍需计入页面上方的系统区域和默认导航栏。
          if (screenTop === 0 && (isIOS || isAndroid)) {
            pageTop = (isIOS ? safeAreaInsets.top : statusBarHeight) + (navigationBarHeight ?? 44)
          }
          let rect
          await page.waitFor(
            async () =>
              (rect = await page.callMethod('getSliderModelRectForTest', id)) != null &&
              rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.top + rect.height <= windowHeight,
            3000
          )
          const y = Math.round(rect.top + rect.height / 2 + pageTop)
          await program.swipe({
            startPoint: { x: Math.round(rect.left + rect.width / 2), y },
            endPoint: { x: Math.round(rect.left + rect.width * value / 100), y },
            duration: 300
          })
        }
        await page.waitFor(async () => (await page.data('data.sliderModelChangeCount')) > 0, 5000)
        const result = await page.data('data')
        expect(result.sliderModelChangeSource).toBe(id)
        expect(result.sliderModelChangeCount).toBe(1)
        const values = isWeb ? [result.sliderModelValue] : [result.sliderModelChangingValue, result.sliderModelValue]
        for (const actualValue of values) {
          expect(typeof actualValue).toBe('number')
          if (value > 50) {
            expect(actualValue).toBeGreaterThan(50)
          } else {
            expect(actualValue).toBeLessThan(50)
          }
          expect(actualValue).toBeGreaterThanOrEqual(0)
          expect(actualValue).toBeLessThanOrEqual(100)
        }
        if (isWeb) {
          expect(result.sliderModelChangingValue).toBe(-1)
        } else {
          expect(result.sliderModelValueOnChanging).toBe(result.sliderModelChangingValue)
        }
        expect(result.sliderModelChangeValue).toBe(result.sliderModelValue)
        expect(result.sliderModelValueOnChange).toBe(result.sliderModelValue)
        await expectModelValue(result.sliderModelValue)
      }, 30000)
    }
  })

  itIf(!isMP)('value', async () => {
    const slider = await page.$('#slider-custom-color-and-size')

    const sliderValue = 80
    await setPageData({
      sliderValue: sliderValue
    })
    await page.waitFor(100)
    // TODO
    const newValue = await slider.property('value')
    expect(newValue.toString()).toBe(sliderValue + '')
  })
  itIf(!isMP)('color', async () => {
    const slider = await page.$('#slider-color-and-size-props')
    expect(await slider.attribute('backgroundColor')).toBe('#000000')
    expect(await slider.attribute('activeColor')).toBe('#FFCC33')
    expect(await slider.attribute('blockColor')).toBe('#8A6DE9')
    expect(await slider.attribute('activeBackgroundColor')).toBe('#FFCC33')
    expect(await slider.attribute('foreColor')).toBe('#8A6DE9')

    const backgroundColor = '#008000'
    const activeColor = '#00FF00'
    const blockColor = '#0000A0'

    await setPageData({
      sliderBackgroundColor: backgroundColor,
      sliderActiveColor: activeColor,
      sliderBlockColor: blockColor
    })
    await page.waitFor(100)
    expect(await slider.attribute('backgroundColor')).toBe(backgroundColor)
    expect(await slider.attribute('activeColor')).toBe(activeColor)
    expect(await slider.attribute('activeBackgroundColor')).toBe(activeColor)
    expect(await slider.attribute('blockColor')).toBe(blockColor)
    expect(await slider.attribute('foreColor')).toBe(blockColor)
  })
  itIf(!isMP)('block-size', async () => {
    const slider = await page.$('#slider-color-and-size-props')
    expect(await slider.attribute('blockSize')).toBe(20 + '')

    const blockSize = 18
    await setPageData({
      sliderBlockSize: blockSize
    })
    await page.waitFor(100)
    expect(await slider.attribute('blockSize')).toBe(blockSize + '')
  })
})
