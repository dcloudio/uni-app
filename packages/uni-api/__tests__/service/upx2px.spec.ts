jest.mock('@dcloudio/uni-platform', () => ({
  getBaseSystemInfo: () => ({
    windowWidth: 1200,
    pixelRatio: 2,
    platform: 'other',
  }),
}))

describe('upx2px', () => {
  const viewport = { innerWidth: 1200 }
  const config = {
    rpxCalcMaxDeviceWidth: 960,
    rpxCalcBaseDeviceWidth: 375,
    rpxCalcIncludeWidth: 750,
  }

  function load(platform: string, vapor: boolean) {
    Object.assign(global, {
      __PLATFORM__: platform,
      __VAPOR__: vapor,
      __NODE_JS__: false,
      __uniConfig: { globalStyle: config },
      window: viewport,
    })
    return jest.requireActual('../../src/service/base/upx2px').upx2px
  }

  beforeEach(() => {
    jest.resetModules()
    viewport.innerWidth = 1200
  })

  test('Web Vapor 忽略宽屏配置，并跟随视口变化', () => {
    const upx2px = load('h5', true)
    expect(upx2px(150)).toBe(240)
    expect(upx2px(750)).toBe(1200)
    viewport.innerWidth = 1440
    expect(upx2px(-375)).toBe(-720)
    expect(upx2px(150, 1600)).toBe(320)
    expect(upx2px(0)).toBe(0)
  })

  test.each([
    ['h5', false],
    ['app', false],
    ['app', true],
  ] as const)('%s 保留宽屏回退，Vapor=%s', (platform, vapor) => {
    const upx2px = load(platform, vapor)
    expect(upx2px(150)).toBe(75)
    expect(upx2px(150, 600)).toBe(120)
  })
})
