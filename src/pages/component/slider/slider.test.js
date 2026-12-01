const PAGE_PATH = '/pages/component/slider/slider'
const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isMP = platformInfo.startsWith('mp')
const isAndroid = platformInfo.startsWith('android')
const isIOS = platformInfo.startsWith('ios')
const isHarmony = platformInfo.startsWith('harmony')
const isWeb = platformInfo.startsWith('web') || platformInfo.startsWith('h5')
const isVapor = process.env.UNI_APP_X_DOM2 == 'true'

describe('slider', () => {
  if (isMP) {
    it('skip', () => {
      expect(1).toBe(1)
    })
    return
  }

  let page
  beforeAll(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor(500)
  })

  async function setPageData(newData) {
    return await page.setData({ data: newData });
  }

  describe('v-model', () => {
    jest.setTimeout(30000)

    beforeEach(async () => {
      await setPageData({
        sliderModelValue: 50,
        sliderModelChangeValue: -1,
        sliderModelChangeCount: 0,
        sliderModelChangeSource: ''
      })
      await page.waitFor(100)
    })

    async function expectModelValue(value) {
      const slider = await page.$('#slider-v-model')
      const valueSlider = await page.$('#slider-v-model-value')
      const modelValue = await page.$('#slider-model-value')
      const expected = String(value)
      await page.waitFor(async () => {
        return await slider.text() === expected && await valueSlider.text() === expected
      }, 5000)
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
    })

    for (const [id, value] of [['slider-v-model', 75], ['slider-v-model-value', 25]]) {
      it(id + ' 操作后更新绑定值、另一滑块及 change 事件', async () => {
        if (isWeb) {
          const point = await page.callMethod('getSliderModelTapPointForTest', { id, value })
          await program.tap(point)
        } else {
          await page.callMethod('scrollToSliderModelForTest', id)
          const { screenTop, windowHeight, statusBarHeight } = await program.callUniMethod('getWindowInfo')
          // Android 的 screenTop 可能为 0，页面内容仍在状态栏和默认导航栏下方。
          const pageTop = isAndroid && screenTop === 0 ? statusBarHeight + 44 : screenTop
          let rect
          await page.waitFor(async () => {
            rect = await page.callMethod('getSliderModelRectForTest', id)
            return rect && rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.top + rect.height <= windowHeight
          }, 3000)
          await program.tap({
            x: Math.round(rect.left + rect.width * value / 100),
            y: Math.round(rect.top + rect.height / 2 + pageTop)
          })
        }
        await page.waitFor(async () => (await page.data('data.sliderModelChangeCount')) > 0, 5000)
        const result = await page.data('data')
        expect(result.sliderModelChangeSource).toBe(id)
        expect(result.sliderModelChangeCount).toBe(1)
        expect(typeof result.sliderModelValue).toBe('number')
        if (value > 50) {
          expect(result.sliderModelValue).toBeGreaterThan(50)
        } else {
          expect(result.sliderModelValue).toBeLessThan(50)
        }
        expect(result.sliderModelValue).toBeGreaterThanOrEqual(0)
        expect(result.sliderModelValue).toBeLessThanOrEqual(100)
        expect(result.sliderModelChangeValue).toBe(result.sliderModelValue)
        await expectModelValue(result.sliderModelValue)
      })
    }
  })
  return

  it('value', async () => {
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
  it('color', async () => {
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

  it('block-size', async () => {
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
