/* eslint-env jest */
const vm = require('vm')

describe('统计入口', () => {
  const originalEnv = process.env
  const originalUniPlugin = global.uniPlugin
  let getPlatformStat

  beforeAll(() => {
    process.env = { ...originalEnv }
    global.uniPlugin = { options: {}, preprocess: {} }
    try {
      jest.isolateModules(() => {
        getPlatformStat = require('../lib/platform').getPlatformStat
      })
    } finally {
      process.env = originalEnv
      if (originalUniPlugin === undefined) {
        delete global.uniPlugin
      } else {
        global.uniPlugin = originalUniPlugin
      }
    }
  })

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('总开关关闭时不注入统计入口', () => {
    delete process.env.UNI_USING_STAT
    expect(getPlatformStat()).toBe('')
  })

  describe.each([
    ['public', 'uni-stat-public.es.js'],
    ['private', 'uni-cloud-stat.es.js']
  ])('%s 统计', (type, entry) => {
    beforeEach(() => {
      process.env.UNI_USING_STAT = type
    })

    it.each([undefined, 'false'])('开发时 debug=%s 仅补齐缺失的 uni.report', (debug) => {
      process.env.NODE_ENV = 'development'
      if (debug === undefined) {
        delete process.env.UNI_STAT_DEBUG
      } else {
        process.env.UNI_STAT_DEBUG = debug
      }
      const code = getPlatformStat()
      const uni = {}
      expect(code).not.toContain('@dcloudio/uni-stat')
      vm.runInNewContext(code, { uni })
      expect(() => uni.report('test_event')).not.toThrow()

      const report = jest.fn()
      uni.report = report
      vm.runInNewContext(code, { uni })
      expect(uni.report).toBe(report)
    })

    it.each([
      ['development', 'true'],
      ['production', 'false']
    ])('%s debug=%s 加载原统计入口', (mode, debug) => {
      process.env.NODE_ENV = mode
      process.env.UNI_STAT_DEBUG = debug
      expect(getPlatformStat()).toBe(`import '@dcloudio/uni-stat/dist/${entry}';`)
    })
  })
})
