const PAGE_PATH = '/pages/uni-ui/drag-cell/drag-cell'
const platform = (process.env.uniTestPlatformInfo || '').toLowerCase()
const isWeb = platform.startsWith('web') || platform.startsWith('h5')

function touchPoint(x, y) {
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

describe('drag-cell', () => {
  let page

  beforeEach(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor('view');
  })

  async function setPageData(newData) {
    return await page.setData({
      data: newData
    })
  }

  async function getCustomClassItem() {
    const host = await page.$('#drag-cell-custom-class')
    expect(host).not.toBeNull()
    const inner = await host.$$('.drag-cell-item')
    expect(inner.length).toBeGreaterThanOrEqual(4)
    return inner[0]
  }

  it('drag-cell model value', async () => {
    expect(await page.data('data.tagList')).toEqual(['标签1', '标签2', '标签3', '标签4'])
    expect((await page.data('data.gridList3')).length).toBe(9)
    expect((await page.data('data.deleteList')).length).toBe(5)
    expect(await page.data('data.handleList')).toEqual(['微信支付', '支付宝', 'Apple Pay'])
    expect(await page.data('data.customClassList')).toEqual(['样式A', '样式B', '样式C', '样式D'])

    await setPageData({
      tagList: ['新标签1', '新标签2'],
      deleteList: ['A', 'B', 'C'],
      imageList: ['https://example.com/a.png'],
      handleList: ['卡1', '卡2'],
      customClassList: ['自定义1', '自定义2']
    })

    expect(await page.data('data.tagList')).toEqual(['新标签1', '新标签2'])
    expect(await page.data('data.deleteList')).toEqual(['A', 'B', 'C'])
    expect(await page.data('data.imageList')).toEqual(['https://example.com/a.png'])
    expect(await page.data('data.handleList')).toEqual(['卡1', '卡2'])
    expect(await page.data('data.customClassList')).toEqual(['自定义1', '自定义2'])
  })

  it('drag-cell tag click passes item and index', async () => {
    expect(await page.data('data.clickedTag')).toBe('')
    expect(await page.data('data.clickedTagIndex')).toBe(-1)
    const tags = await page.$$('.tag-item')
    expect(tags.length).toBeGreaterThanOrEqual(4)
    await tags[1].tap()
    expect(await page.data('data.clickedTag')).toBe('标签2')
    expect(await page.data('data.clickedTagIndex')).toBe(1)
  })

  it('drag-cell close-bar applies close-bar-class on touch delete drag', async () => {
    if (isWeb) {
      // Web 端拖拽使用 pointer 事件，触屏删除条样式由人工测试覆盖
      return
    }
    await program.callUniMethod('pageScrollTo', { selector: '#drag-cell-custom-class-anchor', duration: 0 })
    await page.waitFor(300)
    const item = await getCustomClassItem()
    const offset = await item.offset()
    const size = await item.size()
    const startPoint = touchPoint(offset.left + size.width / 2, offset.top + size.height / 2)
    const endPoint = touchPoint(startPoint.pageX, startPoint.pageY + 1500)

    await item.touchstart({
      touches: [startPoint],
      changedTouches: [startPoint]
    })
    await page.waitFor(400)
    await item.touchmove({
      touches: [endPoint],
      changedTouches: [endPoint]
    })
    await page.waitFor(200)

    const closeBar = await page.$('.uni-drag-cell-close-bar-text')
    expect(closeBar).not.toBeNull()
    expect(await closeBar.attribute('class')).toContain('custom-close-bar')

    await item.touchend({
      touches: [],
      changedTouches: [endPoint]
    })
    await page.waitFor(async () => (await page.data('data.customClassList')).length === 3)
    expect(await page.data('data.customClassList')).toEqual(['样式B', '样式C', '样式D'])
  })

  it('drag-cell snapshot', async () => {
    const image = await program.screenshot({
      fullPage: true
    })
    expect(image).toSaveImageSnapshot()
  })
})
