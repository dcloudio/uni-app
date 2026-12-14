import { initFeatures } from '../src/vite/features'

describe('Web Vapor 的 Vue 功能开关', () => {
  const originalEnv = process.env
  afterEach(() => {
    process.env = originalEnv
  })

  test.each([
    ['h5', true, true, false, { optionsApi: false, router: true }],
    ['web', true, true, false, { optionsApi: false, router: true }],
    ['h5', true, false, false, { optionsApi: true, router: false }],
    ['h5', false, true, false, { optionsApi: true, router: false }],
    ['app', true, true, false, { optionsApi: true, router: false }],
    ['h5', true, true, true, { optionsApi: true, router: true }],
    ['h5', true, false, true, { optionsApi: true, router: true }],
  ] as const)(
    '%s x=%s vapor=%s ssr=%s 单页项目的 Options API 和路由开关',
    (platform, isX, vapor, ssr, expected) => {
      process.env = {
        ...originalEnv,
        UNI_PLATFORM: platform,
        UNI_APP_X: isX ? 'true' : 'false',
        UNI_APP_X_DOM2: vapor ? 'true' : undefined,
      }
      for (const command of ['build', 'serve'] as const) {
        expect(
          initFeatures({
            inputDir: __dirname,
            platform,
            command,
            ssr,
            manifestJson: {},
            pagesJson: {
              pages: [{ path: 'index', style: { navigationBar: {} } }],
              globalStyle: { navigationBar: {} },
            },
          })
        ).toMatchObject({
          __VUE_OPTIONS_API__: expected.optionsApi,
          __UNI_FEATURE_PAGES__: expected.router,
        })
      }
    }
  )
})
