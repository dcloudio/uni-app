const mockInstallPublicStat = jest.fn()
const mockVaporInstall = jest.fn()

jest.mock('../../../src/public/runtime/install', () => ({
  __resetInstall: jest.fn(),
  installPublicStat: mockInstallPublicStat,
}))

jest.mock('../../../src/public/runtime/StatApp', () => ({
  __resetStatApp: jest.fn(),
  getStatApp: jest.fn(),
}))

jest.mock('../../../src/public/runtime/vapor', () => ({
  __resetVaporStat: jest.fn(),
  vaporStat: { install: mockVaporInstall },
}))

describe('public runtime entry gate', () => {
  const env = process.env as Record<string, string | undefined>
  const originalNodeEnv = process.env.NODE_ENV
  const originalDebug = process.env.UNI_STAT_DEBUG
  const originalVapor = process.env.UNI_STAT_VAPOR
  const originalUni = (globalThis as Record<string, unknown>).uni

  beforeEach(() => {
    jest.resetModules()
    jest.clearAllMocks()
    process.env.UNI_STAT_VAPOR = 'true'
    ;(globalThis as Record<string, unknown>).uni = {}
  })

  afterAll(() => {
    const restore = (key: string, value: string | undefined): void => {
      if (value === undefined) delete env[key]
      else env[key] = value
    }
    restore('NODE_ENV', originalNodeEnv)
    restore('UNI_STAT_DEBUG', originalDebug)
    restore('UNI_STAT_VAPOR', originalVapor)
    ;(globalThis as Record<string, unknown>).uni = originalUni
  })

  test.each([
    ['development', undefined, false],
    ['development', 'false', false],
    ['development', 'true', true],
    ['production', undefined, true],
    ['production', 'false', true],
    ['production', 'true', true],
  ] as const)(
    'NODE_ENV=%s debug=%s 自动安装=%s',
    (nodeEnv, debug, expected) => {
      env.NODE_ENV = nodeEnv
      if (debug === undefined) delete env.UNI_STAT_DEBUG
      else env.UNI_STAT_DEBUG = debug

      jest.isolateModules(() => {
        require('../../../src/public/index')
      })

      expect(mockInstallPublicStat).toHaveBeenCalledTimes(expected ? 1 : 0)
      expect(mockVaporInstall).toHaveBeenCalledTimes(expected ? 1 : 0)
      if (!expected) {
        const report = (globalThis as Record<string, any>).uni.report
        expect(typeof report).toBe('function')
        expect(() => report('debug_probe', {})).not.toThrow()
      }
    }
  )
})
