const BASE_PATH = '/pages/component/unicloud-db/unicloud-db/contacts'
const platformInfo = (process.env.uniTestPlatformInfo || '').toLowerCase()
const isAlipay = platformInfo.includes('alipay')

// 支付宝未注册这些页面，其他平台均运行。
const describeContacts = isAlipay ? describe.skip : describe

describeContacts('contacts', () => {
  const token = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  const original = {
    username: `测试联系人-${token}`,
    mobile: '13800138000',
    email: `autotest-contacts-${token}@example.com`,
    comment: '自动化添加联系人',
    gender: 1
  }
  const updated = {
    ...original,
    username: `已编辑-${token}`,
    mobile: '13900139000',
    comment: '自动化编辑联系人',
    gender: 2
  }
  let listPage
  let modalMocked = false
  let creationAttempted = false

  async function waitForPage(name) {
    console.log(`contacts: 等待 ${name} 页面`)
    let current
    const deadline = Date.now() + 20000
    while (Date.now() < deadline) {
      current = await program.currentPage()
      if (current != null && `/${current.path.replace(/^\//, '')}` === `${BASE_PATH}/${name}`) return current
      await new Promise(resolve => setTimeout(resolve, 200))
    }
    throw new Error(`未进入 ${name} 页面，当前页面：${current == null ? 'null' : current.path}`)
  }

  async function fillForm(page, contact) {
    console.log(`contacts: 填写 ${page.path}`)
    await page.waitFor('.form-item-input', 20000)
    const inputs = await page.$$('input')
    expect(inputs.length).toBe(3)
    const fields = ['username', 'mobile', 'email']
    // App 的 input() 只模拟事件，不能保证写入原生控件。通过表单模型填写，仍点击保存提交真实 form。
    await page.setData({ formData: {
      username: contact.username,
      mobile: contact.mobile,
      email: contact.email,
      comment: contact.comment,
      gender: contact.gender
    } })
    // 确认绑定已同步到控件，避免提交空值或旧值后仅报页面跳转超时。
    await page.waitFor(async () => {
      for (let index = 0; index < fields.length; index++) {
        if (await inputs[index].value() !== contact[fields[index]]) return false
      }
      return await (await page.$('textarea')).value() === contact.comment
    }, 5000)
    await expectForm(page, contact)
  }

  async function expectDetail(page, contact) {
    console.log('contacts: 验证详情')
    await page.waitFor(async () => {
      const fields = await page.$$('.form-item-input')
      return fields.length === 5 && await fields[0].text() === contact.username
    }, 20000)
    const fields = await page.$$('.form-item-input')
    const values = []
    for (const field of fields) values.push(await field.text())
    expect(values).toEqual([
      contact.username, contact.mobile, contact.email, contact.comment,
      contact.gender === 1 ? '男' : '女'
    ])
  }

  async function expectForm(page, contact) {
    console.log('contacts: 验证编辑回填')
    await page.waitFor('.form-item-input', 20000)
    const expected = [contact.username, contact.mobile, contact.email, contact.comment]
    let values = []
    let checked = false
    // 表单节点出现时，@load 的数据绑定可能还没有同步到 App 原生控件。
    // 等待完整回填，而非仅等待节点存在；超时后仍报告实际字段值。
    const deadline = Date.now() + 20000
    do {
      const inputs = await page.$$('input')
      expect(inputs.length).toBe(3)
      values = []
      for (const input of inputs) values.push(await input.value())
      values.push(await (await page.$('textarea')).value())
      const radios = await page.$$('radio')
      expect(radios.length).toBe(3)
      checked = await radios[contact.gender].property('checked')
      if (values.every((value, index) => value === expected[index]) && checked === true) break
      await new Promise(resolve => setTimeout(resolve, 100))
    } while (Date.now() < deadline)
    expect(values).toEqual(expected)
    expect(checked).toBe(true)
  }

  beforeAll(async () => {
    listPage = await program.reLaunch(`${BASE_PATH}/list`)
    await listPage.waitFor('.btn-plus')
  })

  afterAll(async () => {
    if (modalMocked) await program.restoreUniMethod('showModal')
    // 用例中途失败也仅清理本轮生成的联系人，清理失败不能静默忽略。
    if (creationAttempted) {
      const page = await program.reLaunch(`${BASE_PATH}/list`)
      await page.waitFor('.btn-plus')
      expect(await page.callMethod('testContacts', original.email, true)).toEqual([])
    }
  }, 60000)

  it('add、detail、edit、remove', async () => {
    await (await listPage.$('.btn-plus')).tap()
    const addPage = await waitForPage('add')
    await fillForm(addPage, original)
    creationAttempted = true
    await (await addPage.$('.btn-add')).tap()
    listPage = await waitForPage('list')

    const records = await listPage.callMethod('testContacts', original.email)
    expect(records.length).toBe(1)
    expect(records[0]).toMatchObject(original)
    const id = records[0]._id
    expect(typeof id).toBe('string')
    expect(id.length).toBeGreaterThan(0)

    let detailPage = await program.navigateTo(`${BASE_PATH}/detail?id=${id}`)
    await expectDetail(detailPage, original)
    await (await detailPage.$('button')).tap()
    let editPage = await waitForPage('edit')
    await expectForm(editPage, original)
    await fillForm(editPage, updated)
    await (await editPage.$('.btn-submit')).tap()
    detailPage = await waitForPage('detail')
    await expectDetail(detailPage, updated)

    // 再次进入编辑页，验证数据库回填，避免只验证内存中的表单状态。
    await (await detailPage.$('button')).tap()
    editPage = await waitForPage('edit')
    await expectForm(editPage, updated)
    // 仅代替用户确认弹窗，增删改查仍然调用真实 uniCloud。
    await program.mockUniMethod('showModal', { confirm: true, cancel: false })
    modalMocked = true
    await (await editPage.$('.btn-delete')).tap()
    listPage = await waitForPage('list')
    await program.restoreUniMethod('showModal')
    modalMocked = false
    expect(await listPage.callMethod('testContacts', original.email)).toEqual([])
    creationAttempted = false
  }, 120000)
})
