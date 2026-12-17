const platformInfo = (process.env.uniTestPlatformInfo || '').toLowerCase()
const isAndroid = platformInfo.startsWith('android')
const isApp = isAndroid || platformInfo.startsWith('ios') || platformInfo.startsWith('harmony')
const isVapor = process.env.UNI_APP_X_DOM2 === 'true'

const combinedTracks = '24px 48rpx 10% calc(10% + 4px) repeat(2, minmax(0, 1fr))'
const combinedAutoTracks = '24px 48rpx 10% calc(10% + 4px) minmax(0, 1fr) minmax(0, 1fr)'

// 每项指定页面中的 case 索引、属性、要截图的预设值列表和可选标题。
// 长属性的起点与 setup 中的终点共同验证，声明顺序及清空场景分别保留。
const pages = [
  ['tracks', [
    [0, 'grid-template-columns', [combinedTracks]],
    [1, 'grid-template-rows', [combinedTracks]],
    [2, 'grid-auto-columns', [combinedAutoTracks]],
    [3, 'grid-auto-rows', [combinedAutoTracks]]
  ]],
  ['flow', [
    [0, 'grid-auto-flow', ['column dense']],
    [1, 'order', ['1']]
  ]],
  ['placement', [
    [0, 'grid-column-start', ['span 2']],
    [2, 'grid-row-start', ['span 2']],
    [4, 'grid-column', ['-2 / span 2']],
    [5, 'grid-row', ['-2 / span 2']],
    [6, 'grid-column', ['1 / span 2'], '调用顺序 · 长属性 → 简写'],
    [7, 'grid-column', ['1 / span 2'], '调用顺序 · 简写 → 长属性'],
    [8, 'grid-row', [''], '重置 · 收回简写跨度']
  ]],
  ['gap', [
    [0, 'gap', ['calc(2% + 4px) 20rpx']],
    [1, 'row-gap', ['calc(3% + 4px)']],
    [2, 'column-gap', ['calc(3% + 4px)']],
    [3, 'grid-row-gap', ['10px']],
    [4, 'grid-column-gap', ['10px']]
  ]],
  ['alignment', [
    [0, 'justify-content', ['space-between']],
    [1, 'align-content', ['stretch']],
    [2, 'justify-items', ['center']],
    [3, 'align-items', ['end']],
    [4, 'justify-self', ['auto']],
    [5, 'align-self', ['start']]
  ]]
]

jest.setTimeout(30000)

describe('CSS Grid preview', () => {
  if (!isApp || !isVapor) {
    it.skip('Grid 测试仅在 APP 平台的 VUE3-VAPOR 模式运行', () => {})
    return
  }

  const { PNG } = require('pngjs')
  let page
  let scrollView
  let windowInfo

  async function rectOf(element) {
    const offset = await element.offset()
    const size = await element.size()
    return { ...offset, ...size }
  }

  async function viewportRect(element) {
    const rect = await rectOf(element)
    // 页面内的 scroll-view 滚动已经反映在 offset 中，只处理外层页面滚动。
    if (!isAndroid) rect.top -= await page.scrollTop()
    return rect
  }

  async function showElement(selector) {
    const element = await page.$(selector)
    expect(element).not.toBeNull()
    await scrollView.scrollTo(0, 0)
    await page.waitFor(100)
    const target = await rectOf(element)
    const container = await rectOf(scrollView)
    await scrollView.scrollTo(0, Math.max(0, target.top - container.top - 12))
    await page.waitFor(150)
    await page.waitFor(async () => {
      const rect = await viewportRect(element)
      const viewport = await viewportRect(scrollView)
      return rect.height > 0 && rect.top >= viewport.top - 1 &&
        rect.top + rect.height <= viewport.top + viewport.height + 1
    }, 5000)
    return element
  }

  async function optionText(option) {
    // Web 端选中的 radio 含有图标字符，只读取选项的文字节点。
    const text = await option.$('.case-option-text')
    expect(text).not.toBeNull()
    return text.text()
  }

  async function findPreset(value) {
    const label = value === '' ? '清空声明' : value
    for (let index = 0; ; index++) {
      const option = await page.$('#grid-value-' + index)
      if (option === null) break
      if (await optionText(option) === label) return index
    }
    throw new Error('未能找到预设值：' + label)
  }

  async function waitForStablePreview() {
    // 截图前先回到 scroll-view 顶部。
    await scrollView.scrollTo(0, 0)
    await page.waitFor(150)
    const elements = [await page.$('#grid-preview')]
    for (let index = 1; index <= 6; index++) {
      elements.push(await page.$('#grid-cell-' + index))
    }
    let previous = ''
    let stable = 0
    await page.waitFor(async () => {
      const rects = await Promise.all(elements.map(element => viewportRect(element)))
      const signature = JSON.stringify(rects.map(rect =>
        [rect.left, rect.top, rect.width, rect.height].map(value => Math.round(value * 10))))
      stable = signature === previous ? stable + 1 : 0
      previous = signature
      if (stable < 2) await page.waitFor(100)
      return stable >= 2
    }, 5000)
    return viewportRect(elements[0])
  }

  async function capturePreview() {
    const rect = await waitForStablePreview()
    // 原生端直接截取元素，避免 offsetTop 与设备屏幕坐标混用。
    // 必须关闭 deviceShot，才能使用运行时的元素 ID 截图。
    const image = await program.screenshot(isApp
      ? { id: 'grid-preview', deviceShot: false, fullPage: false }
      : { fullPage: false })
    const source = PNG.sync.read(Buffer.from(image, 'base64'))
    if (isApp) {
      // 校验元素截图的宽高比例，防止运行时意外返回整页截图。
      expect(source.width).toBeGreaterThan(0)
      expect(source.height).toBeGreaterThan(0)
      const scale = source.width / rect.width
      expect(Math.abs(source.height - rect.height * scale)).toBeLessThanOrEqual(2)
      return image
    }
    // Web 的 offset 对应文档坐标，viewportRect 已扣除页面滚动量。
    const scale = source.width / windowInfo.windowWidth
    const x = Math.round(rect.left * scale)
    const y = Math.round(rect.top * scale)
    const width = Math.round(rect.width * scale)
    const height = Math.round(rect.height * scale)
    // 裁剪越界直接失败，避免产生缺失预览内容的基线。
    expect(x).toBeGreaterThanOrEqual(0)
    expect(y).toBeGreaterThanOrEqual(0)
    expect(width).toBeGreaterThan(0)
    expect(height).toBeGreaterThan(0)
    expect(x + width).toBeLessThanOrEqual(source.width)
    expect(y + height).toBeLessThanOrEqual(source.height)
    const cropped = new PNG({ width, height })
    PNG.bitblt(source, cropped, x, y, width, height, 0, 0)
    return PNG.sync.write(cropped).toString('base64')
  }

  function savePreview(image, name) {
    expect(image).toSaveImageSnapshot({
      customSnapshotIdentifier: () => name
    })
  }

  for (const [name, cases] of pages) {
    describe(name, () => {
      cases.forEach(([caseIndex, property, values, title]) => {
        describe('case-' + caseIndex + ' ' + (title || property), () => {
          beforeEach(async () => {
            // 每个截图用例重新进入页面，防止前一个取值的样式残留。
            page = await program.reLaunch('/pages/CSS/grid/' + name)
            await page.waitFor('.grid-ready-0-0', 10000)
            scrollView = await page.$('scroll-view')
            if (!isApp) windowInfo = await program.callUniMethod('getWindowInfo')
            if (caseIndex !== 0) {
              const option = await showElement('#grid-case-' + caseIndex)
              expect(await optionText(option)).toBe(title || property)
              await option.tap()
              await page.waitFor('.grid-ready-' + caseIndex + '-0', 5000)
            }
          })

          for (const value of values) {
            it(value === '' ? '清空声明' : value, async () => {
              const valueIndex = await findPreset(value)
              if (valueIndex !== 0) {
                const option = await showElement('#grid-value-' + valueIndex)
                await option.tap()
                await page.waitFor('.grid-ready-' + caseIndex + '-' + valueIndex, 5000)
              }
              const snapshot = name + '/case-' + caseIndex + '-' + property + '/value-' + valueIndex
              savePreview(await capturePreview(), snapshot)
            })
          }
        })
      })
    })
  }
})
