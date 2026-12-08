const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isMP = platformInfo.startsWith('mp')
const isMpAlipay = platformInfo === 'mp-alipay'
const isVapor = process.env.UNI_APP_X_DOM2 == 'true'

describe('Checkbox.uvue', () => {
  let page
  beforeAll(async () => {
    page = await program.reLaunch('/pages/component/checkbox/checkbox')
    await page.waitFor('view')
    await page.waitFor(1000)
  })

  async function setPageData(newData) {
    return await page.setData({ data: newData });
  }

  it('change', async () => {
    expect(await page.data('data.value')).toEqual([])
    const cb1 = await page.$('.cb1')
    await cb1.tap()
    await page.waitFor(100)
    expect(await page.data('data.value')).toEqual(['cb', 'cb1'])
    const cb = await page.$('.cb')
    await cb.tap()
    await page.waitFor(100)
    expect(await page.data('data.value')).toEqual(['cb1'])
    const cb2 = await page.$('.cb2')
    await cb2.tap()
    await page.waitFor(100)
    expect(await page.data('data.value')).toEqual(['cb1'])
    await cb1.tap()
    await page.waitFor(100)
    expect(await page.data('data.value')).toEqual([])
  })
  itIf(isVapor && !isMP)('v-model 同步选项操作与页面赋值', async () => {
    const first = await page.$('#checkbox-model-a')
    const second = await page.$('#checkbox-model-b')
    const label = await page.$('#checkbox-model-value')
    async function expectSelection(values) {
      const text = '当前绑定值：' + (values.length ? values.join('、') : '无')
      await page.waitFor(async () => await label.text() === text, 5000)
      expect(await page.data('data.modelValues')).toEqual(values)
    }

    await expectSelection(['A'])
    await second.tap()
    await expectSelection(['A', 'B'])
    await first.tap()
    await expectSelection(['B'])
    await second.tap()
    await expectSelection([])
    await page.callMethod('resetModelValue')
    await expectSelection(['A'])
    await first.tap()
    await expectSelection([])
  })

  it('length', async () => {
    const checkboxGroupElements = await page.$$('.checkbox-group')
    expect(checkboxGroupElements.length).toBe(isVapor && !isMP ? 6 : 4)
    const checkboxElements = await page.$$('.checkbox')
    expect(checkboxElements.length).toBe(12)
  })
  // Lyra 原生 checkbox 当前不暴露内部文本，后续支持后恢复支付宝上的 text 测试。
  if (!isMpAlipay) {
    it('text', async () => {
      const cb = await page.$('.cb1')
      await page.nextTick()
      expect(await cb.text()).toEqual('未选中')
      await page.nextTick()
      await setPageData({text: 'not selected'})
      await page.nextTick()
      expect(await cb.text()).toEqual('not selected')
    })
  }
  if(isMP) {
    it('disabled', async () => {
      const cb = await page.$('.cb2')
      const disabled1 = await cb.property('disabled')
      expect(disabled1).toBe(true)
      await setPageData({disabled: false})
      const disabled2 = await cb.property('disabled')
      expect(disabled2).toBe(false)
    })
  } else {
    it('disabled', async () => {
      const cb = await page.$('.cb2')
      const disabled1 = await cb.attribute('disabled')
      expect(disabled1).toBe(true + '')
      await setPageData({disabled: false})
      const disabled2 = await cb.attribute('disabled')
      expect(disabled2).toBe(false + '')
    })
  }
  if(!isMP) {
    // 自动化测试获取的property checked在app、web和微信小程序之间有差异。微信小程序获取的和显示效果一致，app、web获取的是绑定值
    it('checked', async () => {
      const cb = await page.$('.cb')
      // TODO
      const newValue1 = await cb.property('checked')
      expect(newValue1.toString()).toBe(true + '')
      await setPageData({checked: false})
      // TODO
      const newValue2 = await cb.property('checked')
      expect(newValue2.toString()).toBe(false + '')
    })
  }
  if(!isMP) {
    it('color', async () => {
      const cb = await page.$('.cb')
      expect(await cb.attribute('color')).toBe(await page.data('data.color'))
      await setPageData({color: '#63acfc'})
      expect(await cb.attribute('color')).toBe('#63acfc')
    })

    itIf(!isVapor)('icon color', async () => {
      const cb = await page.$('.cb')
      expect(await cb.attribute('iconColor')).toBe('#211cfe')
      await setPageData({iconColor: '#63acfc'})
      expect(await cb.attribute('iconColor')).toBe('#63acfc')
    })
    itIf(!isVapor)('foreColor', async () => {
      const cb = await page.$('.cb')
      expect(await cb.attribute('foreColor')).toBe('#ff0000')
      await setPageData({foreColor: '#63acfe'})
      expect(await cb.attribute('foreColor')).toBe('#63acfe')
    })
    it('trigger UniCheckboxGroupChangeEvent', async () => {
      const element = await page.$('.checkbox-item-0')
      await element.tap()
      // 设置等待2.5s,避免 toast 弹框影响后续截图测试
      await page.waitFor(2500)
      const { testEvent } = await page.data('data')
      expect(testEvent).toBe(true)
    })
  }

  if (isVapor && !isMP) {
    it('checkbox-active-class: select and deselect', async () => {
      const checkbox = await page.$('#checkbox-vapor')
      expect(await page.data('data.customCheckboxValues')).toEqual([])
      await checkbox.tap()
      await page.waitFor(100)
      expect(await page.data('data.customCheckboxValues')).toEqual(['custom'])
      expect(await checkbox.attribute('checkbox-active-class')).toContain('custom-checkbox-active')
      await checkbox.tap()
      await page.waitFor(100)
      expect(await page.data('data.customCheckboxValues')).toEqual([])
      expect(await checkbox.attribute('checkbox-class')).toContain('custom-checkbox')
    })

    it('externalClasses', async () => {
      const checkbox = await page.$('#checkbox-vapor')
      expect(await checkbox.attribute('checkbox-class')).toContain('custom-checkbox')
      expect(await checkbox.attribute('checkbox-active-class')).toContain('custom-checkbox-active')
    })
  }
})
