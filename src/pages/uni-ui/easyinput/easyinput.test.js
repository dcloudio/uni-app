const PAGE_PATH = '/pages/uni-ui/easyinput/easyinput'
const platformInfo = (process.env.uniTestPlatformInfo || '').toLowerCase()
const appTest = /^(android|ios|harmony)/.test(platformInfo) ? it : it.skip

describe('easyinput', () => {
  let page

  beforeEach(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor('view')
  })

  it('keeps model values in sync for text, zero and null', async () => {
    const externalInput = await page.$('.test-external-input')

    expect(await page.data('data.basicValue')).toBe('初始内容')
    expect(await page.data('data.externalValue')).toBe('初始值')
    expect(await externalInput.value()).toBe('初始值')

    await page.callMethod('setExternalValue', 0)
    await page.waitFor(100)
    expect(await page.data('data.externalValue')).toBe(0)
    expect(await externalInput.value()).toBe('0')

    await page.callMethod('setExternalValue', null)
    await page.waitFor(100)
    expect(await page.data('data.externalValue')).toBeNull()
    expect(await externalInput.value()).toBe('')

    await page.callMethod('setExternalValue', '外部更新')
    await page.waitFor(100)
    expect(await page.data('data.externalValue')).toBe('外部更新')
    expect(await externalInput.value()).toBe('外部更新')
  })

  it('updates v-model without trimming the input', async () => {
    const basicInput = await page.$('.test-basic-input')
    await basicInput.input(' a b c ')
    expect(await page.data('data.basicValue')).toBe(' a b c ')
  })

  it('delegates trimming to the Vue v-model modifier', async () => {
    const modifierInput = await page.$('.test-modifier-input')
    await modifierInput.input(' trimmed by Vue ')
    expect(await page.data('data.modifierValue')).toBe('trimmed by Vue')
  })

  it('handles clear and password actions', async () => {
    const clearIcon = await page.$('.test-clear-icon')
    await clearIcon.tap()
    expect(await page.data('data.basicValue')).toBe('')
    expect(await page.data('data.clearCount')).toBe(1)

    const passwordIcons = await page.$$('.test-password-icon')
    expect(passwordIcons.length).toBe(2)
    await passwordIcons[0].tap()
    expect(await page.data('data.passwordVisible')).toBe(true)
    expect(await page.data('data.eyesCount')).toBe(1)

    const visiblePasswordIcons = await page.$$('.test-password-icon')
    await visiblePasswordIcons[1].tap()
    await page.waitFor(50)
    expect(await page.data('data.passwordValue')).toBe('')
    expect(await page.data('data.passwordVisible')).toBe(false)
    expect(await page.data('data.eyesCount')).toBe(2)
  })

  it('focuses the input after clearing while unfocused', async () => {
    const basicInput = await page.$('.test-basic-input')
    const clearIcon = await page.$('.test-clear-icon')
    await clearIcon.tap()
    await page.waitFor(50)

    expect(await basicInput.value()).toBe('')
    expect(await basicInput.attribute('focus')).toBe('true')
    expect(await page.data('data.clearCount')).toBe(1)
  })

  appTest('reopens the keyboard when clearing after the keyboard was hidden', async () => {
    const basicInput = await page.$('.test-basic-input')
    await basicInput.trigger('focus', { value: '初始内容' })
    await basicInput.trigger('keyboardheightchange', { height: 300, duration: 0 })
    await basicInput.trigger('keyboardheightchange', { height: 0, duration: 0 })
    await (await page.$('.test-clear-icon')).tap()
    await page.waitFor(50)

    expect(await basicInput.value()).toBe('')
    expect(await basicInput.attribute('focus')).toBe('true')
    expect(await page.data('data.clearCount')).toBe(1)
  })
  it('keeps clear when a later blur carries the value from before clear', async () => {
    const basicInput = await page.$('.test-basic-input')
    await basicInput.trigger('focus', { value: '初始内容' })
    await basicInput.input('清空前的内容')
    const clearIcon = await page.$('.test-clear-icon')
    await clearIcon.tap()
    await basicInput.trigger('blur', { value: '清空前的内容' })

    expect(await page.data('data.basicValue')).toBe('')
    expect(await basicInput.value()).toBe('')
    expect(await page.data('data.clearCount')).toBe(1)
    expect(await page.data('data.changeCount')).toBe(0)
    expect(await page.data('data.blurCount')).toBe(1)

    await basicInput.trigger('focus', { value: '' })
    await basicInput.input('重新输入')
    await basicInput.trigger('blur', { value: '重新输入' })
    expect(await page.data('data.basicValue')).toBe('重新输入')
    expect(await page.data('data.lastChangeValue')).toBe('重新输入')
    expect(await page.data('data.changeCount')).toBe(1)
  })

  it('renders textarea and blocks actions while disabled', async () => {
    expect(await page.$('.test-textarea')).not.toBeNull()
    expect(await page.$('.test-disabled-icon')).toBeNull()
  })

  it('emits the latest value once when input loses focus', async () => {
    const basicInput = await page.$('.test-basic-input')
    await basicInput.trigger('focus', { value: '初始内容' })
    await basicInput.input('失焦内容')
    await basicInput.trigger('blur', { value: '失焦内容' })

    expect(await page.data('data.basicValue')).toBe('失焦内容')
    expect(await page.data('data.lastChangeValue')).toBe('失焦内容')
    expect(await page.data('data.changeCount')).toBe(1)
    expect(await page.data('data.blurCount')).toBe(1)
  })

  it('easyinput snapshot', async () => {
    const image = await program.screenshot({
      fullPage: true
    })
    expect(image).toSaveImageSnapshot()
  })
})
