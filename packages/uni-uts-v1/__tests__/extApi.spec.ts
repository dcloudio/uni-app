import {
  normalizeExtApiDefaultParameters,
  normalizeExtApiModules,
  parseNonTreeShakingModules,
  // parseExtApiModules,
} from '../src/utils'
import modulesJson from '../lib/ext-api/modules.json'
import modulesVaporJson from '../lib/ext-api/modules-vapor.json'

describe('ext-api', () => {
  test('non tree shaking modules', () => {
    const originalDom2 = process.env.UNI_APP_X_DOM2
    try {
      delete process.env.UNI_APP_X_DOM2
      expect(new Set(parseNonTreeShakingModules())).toEqual(
        new Set(
          Object.keys(modulesJson).filter(
            (name) =>
              (modulesJson as Record<string, any>)[name].treeShaking === false
          )
        )
      )
      process.env.UNI_APP_X_DOM2 = 'true'
      expect(new Set(parseNonTreeShakingModules())).toEqual(
        new Set(
          Object.keys(modulesVaporJson).filter(
            (name) =>
              (modulesVaporJson as Record<string, any>)[name].treeShaking ===
              false
          )
        )
      )
    } finally {
      if (originalDom2 === undefined) {
        delete process.env.UNI_APP_X_DOM2
      } else {
        process.env.UNI_APP_X_DOM2 = originalDom2
      }
    }
  })

  test('default parameters', () => {
    expect(
      normalizeExtApiDefaultParameters({
        'uni-route': {
          navigateBack: 'null',
        },
        'uni-ui': {
          startPullDownRefresh: 'null',
          hideTabBar: 'null',
          showTabBar: 'null',
        },
        'uni-exit': {
          exit: 'null',
        },
        'uni-getAppBaseInfo': {
          getAppBaseInfo: 'null',
        },
        'uni-getDeviceInfo': {
          getDeviceInfo: 'null',
        },
        'uni-storage': {
          clearStorage: 'null',
        },
      })
    ).toEqual({
      navigateBack: ['null'],
      startPullDownRefresh: ['null'],
      hideTabBar: ['null'],
      showTabBar: ['null'],
      exit: ['null'],
      getAppBaseInfo: ['null'],
      getDeviceInfo: ['null'],
      clearStorage: ['null'],
    })
    expect(
      normalizeExtApiDefaultParameters({
        'uni-route': {
          navigateBack: ['null'],
        },
        'uni-ui': {
          startPullDownRefresh: ['null'],
          hideTabBar: ['null'],
          showTabBar: ['null'],
        },
        'uni-exit': {
          exit: ['null'],
        },
        'uni-getAppBaseInfo': {
          getAppBaseInfo: ['null'],
        },
        'uni-getDeviceInfo': {
          getDeviceInfo: ['null'],
        },
        'uni-storage': {
          clearStorage: ['null'],
        },
      })
    ).toEqual({
      navigateBack: ['null'],
      startPullDownRefresh: ['null'],
      hideTabBar: ['null'],
      showTabBar: ['null'],
      exit: ['null'],
      getAppBaseInfo: ['null'],
      getDeviceInfo: ['null'],
      clearStorage: ['null'],
    })
    expect(
      normalizeExtApiDefaultParameters({
        'uni-route': {
          navigateBack: ['null'],
        },
        'uni-ui': {
          startPullDownRefresh: ['null'],
          hideTabBar: ['null'],
          showTabBar: ['null'],
        },
        'uni-exit': {
          exit: ['null'],
        },
        'uni-getAppBaseInfo': {
          getAppBaseInfo: ['null'],
        },
        'uni-getDeviceInfo': {
          getDeviceInfo: ['null'],
        },
        'uni-storage': {
          clearStorage: ['null'],
        },
        'uni-video': {
          createVideoContext: [null, 'null'],
        },
      })
    ).toEqual({
      navigateBack: ['null'],
      startPullDownRefresh: ['null'],
      hideTabBar: ['null'],
      showTabBar: ['null'],
      exit: ['null'],
      getAppBaseInfo: ['null'],
      getDeviceInfo: ['null'],
      clearStorage: ['null'],
      createVideoContext: ['', 'null'],
    })
  })
  test('modules', () => {
    expect(
      normalizeExtApiModules({
        'uni-getLocation-system': {
          uni: ['getLocation'],
        },
        'uni-video': {
          uni: {
            createVideoContext: {
              name: 'createVideoContext',
              app: {
                js: false,
                kotlin: true,
                swift: false,
              },
            },
          },
          components: ['video'],
        },
        'uni-storage': {
          uni: {
            getStorage: {
              name: 'getStorage',
              app: {
                js: false,
                kotlin: true,
                swift: true,
              },
            },
            getStorageInfo: {
              name: 'getStorageInfo',
              app: {
                js: false,
                kotlin: true,
                swift: true,
              },
            },
            clearStorage: {
              name: 'clearStorage',
              app: {
                js: false,
                kotlin: true,
                swift: true,
              },
            },
            clearStorageSync: {
              name: 'clearStorageSync',
              app: {
                js: false,
                kotlin: true,
                swift: true,
              },
            },
          },
        },
      })
    ).toEqual({
      'component.video': 'uni-video',
      'uni.clearStorage': 'uni-storage',
      'uni.clearStorageSync': 'uni-storage',
      'uni.createVideoContext': 'uni-video',
      'uni.getLocation': 'uni-getLocation-system',
      'uni.getStorage': 'uni-storage',
      'uni.getStorageInfo': 'uni-storage',
    })
    // TODO 目前暂时屏蔽了 uts-video 的编译
    // expect(parseExtApiModules()).toMatchObject({
    //   'uni.createVideoContext': 'uni-video',
    //   'component.video': 'uni-video',
    // })
  })
})
