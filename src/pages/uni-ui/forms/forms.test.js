const PAGE_PATH = '/pages/uni-ui/forms/forms'
const ALLFORM_PAGE_PATH = '/pages/index/allform'
const platformInfo = (process.env.uniTestPlatformInfo || '').toLowerCase()
const isWeixin = platformInfo.includes('mp-weixin')

describe('forms', () => {
  let page

  beforeEach(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor('view')
  })

  it('reports the first error when required fields are empty', async () => {
    expect(await page.data('data.statusText')).toBe('等待校验')
    expect((await page.data('data.formData')).name).toBe('')

    await page.callMethod('validateForm')
    await page.waitFor(100)

    expect(await page.data('data.statusText')).toBe('请输入姓名')
  })

  it('passes after demo values are filled', async () => {
    await page.callMethod('setDemoValues')
    await page.waitFor(100)
    const formData = await page.data('data.formData')
    expect(formData.name).toBe('张三')
    expect(formData.email).toBe('name@example.com')
    expect(formData.profile.nickname).toBe('小张')

    await page.callMethod('validateForm')
    await page.waitFor(100)

    expect(await page.data('data.statusText')).toBe('校验通过')
  })

  it('restores the initial values', async () => {
    await page.callMethod('setDemoValues')
    await page.callMethod('resetForm')
    await page.waitFor(100)

    const formData = await page.data('data.formData')
    expect(formData.name).toBe('')
    expect(formData.city).toBe('')
    expect(formData.email).toBe('')
    expect(formData.profile.nickname).toBe('')
    expect(await page.data('data.statusText')).toBe('已重置为初始值')
  })

  it('forms snapshot', async () => {
    const image = await program.screenshot({
      fullPage: true
    })
    expect(image).toSaveImageSnapshot()
  })
})

describe('allform', () => {
  it('captures the form with global disabling off and on', async () => {
    const page = await program.reLaunch(ALLFORM_PAGE_PATH)
    await page.waitFor('.option-item')
    const toggle = await page.$('checkbox')

    async function capture(disabled) {
      await page.waitFor(500)
      expect(String(await toggle.attribute('checked'))).toBe(String(disabled))
      const image = await program.screenshot({ fullPage: true })
      expect(image).toSaveImageSnapshot({
        customSnapshotIdentifier: () => disabled ? 'allform-disabled' : 'allform-enabled'
      })
    }

    await capture(false)
    if (isWeixin) {
      const group = await page.$('checkbox-group')
      await group.trigger('change', { value: ['disabled'] })
    } else {
      await toggle.tap()
    }
    await capture(true)
  })
})
