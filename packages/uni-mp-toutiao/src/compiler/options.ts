import type { CompilerOptions } from '@dcloudio/uni-mp-compiler'
import {
  COMPONENT_CUSTOM_HIDDEN_BIND,
  type MiniProgramCompilerOptions,
  createCopyComponentDirs,
  createCopyPluginTarget,
  getNativeTags,
  getPlatformManifestJsonOnce,
  transformComponentLink,
  transformDirection,
  // transformMatchMedia,
  transformRef,
} from '@dcloudio/uni-cli-shared'
import {
  type UniMiniProgramPluginOptions,
  resolveMiniProgramRuntime,
} from '@dcloudio/uni-mp-vite'
import { transformMPBuiltInTag } from './transforms/transformMPBuiltInTag'
import { transformRef as transformXRef } from './transforms/transformRef'

import source from './project.config.json'

export const customElements = [
  'draw-ad',
  'aweme-data',
  'consume-card',
  'pay-button',
  'rate-button',
  'member-button',
  'confirm-receipt-button',
  'live-preview',
  'aweme-live-book',
  'aweme-user-card',
  'rtc-room',
  'clue-order-form',
  'shop-follow-card',
  'match-media',
  'page-container',
  'mask',
  'video-player',
  'page-container',
  ...getNativeTags(process.env.UNI_INPUT_DIR, process.env.UNI_PLATFORM),
]

const projectConfigFilename = 'project.config.json'

const nodeTransforms = [
  process.env.UNI_APP_X === 'true' ? transformXRef : transformRef,
  // transformMatchMedia,
  transformComponentLink,
]

if (process.env.UNI_APP_X === 'true') {
  nodeTransforms.push(transformMPBuiltInTag, transformDirection)
}

export const compilerOptions: CompilerOptions = {
  nodeTransforms,
}
const COMPONENTS_DIR = 'ttcomponents'
export const miniProgram: MiniProgramCompilerOptions = {
  class: {
    array: false,
  },
  slot: {
    fallbackContent: true,
    dynamicSlotNames: true,
  },
  directive: 'tt:',
  component: {
    dir: COMPONENTS_DIR,
    vShow: COMPONENT_CUSTOM_HIDDEN_BIND,
    // uni-app x 默认启用 virtualHost；关闭 enableVirtualHost 时必须与 runtime 保持一致。
    fragment:
      process.env.UNI_APP_X === 'true' &&
      getPlatformManifestJsonOnce().enableVirtualHost !== false,
    fragmentEvents: [
      'tap',
      'longtap',
      'longpress',
      'touchstart',
      'touchmove',
      'touchcancel',
      'touchend',
      'touchforcechange',
      'transitionend',
      'animationstart',
      'animationiteration',
      'animationend',
    ],
  },
  filter: {
    lang: 'sjs',
    setStyle: true,
  },
}

export const commonCopyTargets = [
  {
    src: ['package.json', 'project.private.config.json'],
    get dest() {
      return process.env.UNI_OUTPUT_DIR
    },
  },
]
export const options: UniMiniProgramPluginOptions = {
  cdn: 4,
  vite: {
    inject: {
      uni: [resolveMiniProgramRuntime(__dirname, 'uni.api.esm.js'), 'default'],
    },
    alias: {
      'uni-mp-runtime': resolveMiniProgramRuntime(__dirname, 'uni.mp.esm.js'),
    },
    copyOptions: {
      assets: createCopyComponentDirs(COMPONENTS_DIR),
      targets: [...commonCopyTargets, createCopyPluginTarget(['ext.json'])],
    },
  },
  global: 'tt',
  json: {
    formatAppJson(appJson) {
      const { enableComponents } = appJson
      if (!Array.isArray(enableComponents)) {
        appJson.enableComponents = ['page-container']
      } else if (!enableComponents.includes('page-container')) {
        appJson.enableComponents = [...enableComponents, 'page-container']
      }
    },
  },
  app: {
    darkmode: false,
    subpackages: true,
    usingComponents: false,
  },
  project: {
    filename: projectConfigFilename,
    config: ['project.tt.json'],
    source,
  },
  template: {
    /* eslint-disable no-restricted-syntax */
    ...miniProgram,
    customElements,
    filter: {
      ...miniProgram.filter,
      extname: '.sjs',
      lang: 'sjs',
      generate(filter, filename) {
        if (filename) {
          return `<sjs src="${filename}.sjs" module="${filter.name}"/>`
        }
        return `<sjs module="${filter.name}">
${filter.code}
</sjs>`
      },
    },
    extname: '.ttml',
    compilerOptions,
  },
  style: {
    extname: '.ttss',
  },
}
