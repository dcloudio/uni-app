import path from 'path'
import { once } from '@dcloudio/uni-shared'
import type {
  ImportExtended,
  Options,
  ScanDir,
  ScanDirExportsOptions,
} from 'unplugin-auto-import/types'
import type { Unimport, UnimportOptions } from 'unimport'

import { getUTSCustomElementsExports } from '../uts'
import { resolveWorkersDir } from '../workers'
import { normalizePath } from '../utils'
import {
  isUniAppXAndroidJsEngine,
  isUniAppXAndroidNative,
  isUniAppXAppPlatform,
  isUniAppXVapor,
} from '../x'

export type AutoImportOptions = Options

const uniWebLifeCyclePreset = {
  from: '@dcloudio/uni-app',
  imports: [
    // ssr
    'ssrRef',
    'shallowSsrRef',
    // uni-app lifecycle
    // App and Page
    'onShow',
    'onHide',
    // App
    'onLaunch',
    // web平台如下生命周期和uni.xxx api冲突，发行时改为通过uni-h5导入api实现，运行时通过uni-app导入
    // 'onAppShow',
    // 'onAppHide',
    // 'onError',
    // 'onPageNotFound',
    // 'onUnhandledRejection',
    'onThemeChange',
    'onKeyboardHeightChange',
    'onLastPageBackPress',
    'onExit',
    // Page
    'onPageShow',
    'onPageHide',
    'onLoad',
    'onReady',
    'onUnload',
    'onResize',
    'onBackPress',
    'onPageScroll',
    'onTabItemTap',
    'onReachBottom',
    'onPullDownRefresh',

    // 其他
    'onShareTimeline',
    'onShareAppMessage',
    'onShareChat', // xhs-share
    'onCopyUrl',
    'onUploadDouyinVideo',
    'onLiveMount',
    'onTitleClick',

    // 辅助
    'renderComponentSlot',
  ],
}

const uniLifeCyclePreset = {
  from: '@dcloudio/uni-app',
  imports: [
    // ssr
    'ssrRef',
    'shallowSsrRef',
    // uni-app lifecycle
    // App and Page
    'onShow',
    'onHide',
    // App
    'onLaunch',
    'onAppShow',
    'onAppHide',
    'onError',
    'onThemeChange',
    'onKeyboardHeightChange',
    'onPageNotFound',
    'onUnhandledRejection',
    'onLastPageBackPress',
    'onExit',
    // Page
    'onPageShow',
    'onPageHide',
    'onLoad',
    'onReady',
    'onUnload',
    'onResize',
    'onBackPress',
    'onPageScroll',
    'onTabItemTap',
    'onReachBottom',
    'onPullDownRefresh',

    // 其他
    'onShareTimeline',
    'onShareAppMessage',
    'onShareChat', // xhs-share
    'onCopyUrl',
    'onUploadDouyinVideo',
    'onLiveMount',
    'onTitleClick',

    // 辅助
    'renderComponentSlot',
  ],
}
const uniH5Preset = {
  from: '@dcloudio/uni-h5',
  imports: [
    'UniElement',
    'UniButtonElement',
    'UniCanvasElement',
    'UniCheckboxElement',
    'UniCheckboxGroupElement',
    'UniEditorElement',
    'UniFormElement',
    'UniIconElement',
    'UniImageElement',
    'UniInputElement',
    'UniLabelElement',
    'UniMovableAreaElement',
    'UniMovableViewElement',
    'UniNavigatorElement',
    'UniPickerViewElement',
    'UniPickerViewColumnElement',
    'UniProgressElement',
    'UniRadioElement',
    'UniRadioGroupElement',
    'UniRichTextElement',
    'UniScrollViewElement',
    'UniSliderElement',
    'UniSwiperElement',
    'UniSwiperItemElement',
    'UniSwitchElement',
    'UniTextElement',
    'UniTextareaElement',
    'UniViewElement',
    'UniListViewElement',
    'UniListItemElement',
    'UniStickySectionElement',
    'UniStickyHeaderElement',
    'UniWaterflowElement',
    'UniFlowItemElement',
    'UniVideoElement',
    'UniWebViewElement',
    'UniMapElement',
    'UniCoverViewElement',
    'UniCoverImageElement',
    'UniPickerElement',
    // Impl for all Uni elements
    'UniElementImpl',
    'UniButtonElementImpl',
    'UniCanvasElementImpl',
    'UniCheckboxElementImpl',
    'UniCheckboxGroupElementImpl',
    'UniEditorElementImpl',
    'UniFormElementImpl',
    'UniIconElementImpl',
    'UniImageElementImpl',
    'UniInputElementImpl',
    'UniLabelElementImpl',
    'UniMovableAreaElementImpl',
    'UniMovableViewElementImpl',
    'UniNavigatorElementImpl',
    'UniPickerViewElementImpl',
    'UniPickerViewColumnElementImpl',
    'UniProgressElementImpl',
    'UniRadioElementImpl',
    'UniRadioGroupElementImpl',
    'UniRichTextElementImpl',
    'UniScrollViewElementImpl',
    'UniSliderElementImpl',
    'UniSwiperElementImpl',
    'UniSwiperItemElementImpl',
    'UniSwitchElementImpl',
    'UniTextElementImpl',
    'UniTextareaElementImpl',
    'UniViewElementImpl',
    'UniListViewElementImpl',
    'UniListItemElementImpl',
    'UniStickySectionElementImpl',
    'UniStickyHeaderElementImpl',
    'UniWaterflowElementImpl',
    'UniFlowItemElementImpl',
    'UniVideoElementImpl',
    'UniWebViewElementImpl',
    'UniMapElementImpl',
    'UniCoverViewElementImpl',
    'UniCoverImageElementImpl',
    'UniPickerElementImpl',
    'UniCustomEvent',
  ],
}

if (process.env.NODE_ENV === 'development') {
  uniWebLifeCyclePreset.imports.push(
    // web平台如下生命周期和uni.xxx api冲突，发行时改为通过uni-h5导入api实现，运行时通过uni-app导入
    'onAppShow',
    'onAppHide',
    'onError',
    'onPageNotFound',
    'onUnhandledRejection'
  )
} else {
  uniH5Preset.imports.push(
    'onAppShow',
    'onAppHide',
    'onError',
    'onPageNotFound',
    'onUnhandledRejection'
  )
}

const uniMiniProgramPreset = {
  from: 'vue',
  imports: ['UniElement', 'UniElementImpl'],
}

const cloudPreset = {
  from: '@dcloudio/uni-cloud',
  imports: ['uniCloud', 'UniCloudError'],
}

const utsJsPreset = {
  from: '@dcloudio/uni-shared',
  imports: ['UTS', 'UTSJSONObject', 'UTSValueIterable', 'UniError'],
}

const uniAppLifeCyclePreset = {
  from: 'vue',
  imports: [
    // ssr
    'ssrRef',
    'shallowSsrRef',
    // uni-app lifecycle
    // App and Page
    'onShow',
    'onHide',
    // App
    'onAppShow',
    'onAppHide',
    'onLaunch',
    'onError',
    'onThemeChange',
    'onLastPageBackPress',
    // onKeyboardHeightChange,
    'onPageNotFound',
    'onUnhandledRejection',
    'onExit',
    // Page
    'onPageShow',
    'onPageHide',
    'onLoad',
    'onReady',
    'onUnload',
    'onResize',
    'onBackPress',
    'onPageScroll',
    'onTabItemTap',
    'onReachBottom',
    'onPullDownRefresh',

    // 其他
    'onShareTimeline',
    'onShareAppMessage',
    // onShareChat, // xhs-share

    // 辅助，用于自定义render函数时，开发者可以调用此方法渲染组件的slot
    'renderComponentSlot',
  ],
}

const vuePreset = {
  from: 'vue',
  imports: [
    // vue lifecycle
    'onActivated',
    'onBeforeMount',
    'onBeforeUnmount',
    'onBeforeUpdate',
    'onErrorCaptured',
    'onDeactivated',
    'onMounted',
    'onServerPrefetch',
    'onUnmounted',
    'onUpdated',
    // uni-app specific lifecycle
    'onReuse',
    'onRecycle',

    // setup helpers
    'useAttrs',
    'useSlots',
    'useComputedStyle',
    'useRecycleState',

    // reactivity,
    'computed',
    'customRef',
    'isReadonly',
    'isRef',
    'isProxy',
    'isReactive',
    'markRaw',
    'reactive',
    'readonly',
    'ref',
    'shallowReactive',
    'shallowReadonly',
    'shallowRef',
    'triggerRef',
    'toRaw',
    'toRef',
    'toRefs',
    'toValue',
    'unref',
    'watch',
    'watchEffect',
    'watchPostEffect',
    'watchSyncEffect',

    // component
    'defineComponent',
    'defineAsyncComponent',
    'getCurrentInstance',
    'inject',
    'nextTick',
    'provide',
    'useCssModule',
    'createApp',
    'hasInjectionContext',

    // render
    'h',
    'mergeProps',
    'cloneVNode',
    'isVNode',
    'resolveComponent',
    'resolveDirective',
    'withDirectives',
    'withModifiers',

    // effect scope
    'effectScope',
    'EffectScope',
    'getCurrentScope',
    'onScopeDispose',

    // types 全部全局导入
    // vapor
    'getCurrentGenericInstance',
  ],
}

// App DOM2 只提供 SharedData 运行时，Web Vapor 仍沿用完整的 Vue 预设。
const appDom2VuePreset = {
  ...vuePreset,
  imports: vuePreset.imports.filter(
    (name) =>
      ![
        'defineAsyncComponent',
        'h',
        'cloneVNode',
        'isVNode',
        'withDirectives',
      ].includes(name)
  ),
}

export function initAutoImportOptions(
  platform: typeof process.env.UNI_UTS_PLATFORM,
  { imports = [], ...userOptions }: AutoImportOptions
): AutoImportOptions {
  rewriteAutoImportOnce()
  const autoImport = [
    isUniAppXVapor() && isUniAppXAppPlatform(platform)
      ? appDom2VuePreset
      : vuePreset,
  ]
  // JS 引擎的 App 平台统一走 vue 生命周期导入
  if (
    platform === 'app-ios' ||
    platform === 'app-harmony' ||
    isUniAppXAndroidJsEngine(platform)
  ) {
    autoImport.push(uniAppLifeCyclePreset)
  } else if (platform === 'web') {
    autoImport.push(uniWebLifeCyclePreset)
  } else {
    autoImport.push(uniLifeCyclePreset)
  }
  // 内置框架编译时，不能注入这些内容
  if (!process.env.UNI_COMPILE_EXT_API_TYPE) {
    autoImport.push(cloudPreset)
  }
  if (platform === 'web') {
    autoImport.push(uniH5Preset)
  } else if (platform.startsWith('mp-')) {
    autoImport.push(uniMiniProgramPreset)
    if (process.env.UNI_APP_X === 'true') {
      // 小程序端使用autoImport
      autoImport.push(utsJsPreset)
    }
  }

  // node_modules 可能包含依赖 auto import 的 uni-app x 源码包，不能恢复 unplugin 的默认排除项。
  const exclude: (RegExp | string)[] = [
    /[\\/]\.git[\\/]/,
    // @dcloudio 包中的 JS 是自带完整导入的官方产物，正则扫描导出别名或继承类时可能误判，
    // 进而产生自引用或重复声明。
    // 需要排除uni-components
    /[\\/]@dcloudio[\\/](?!uni-components).*\.js(?:\?v=[\w.-]+)?$/,
  ]
  if (process.env.UNI_INPUT_DIR) {
    exclude.push(
      ...resolveWorkersDir(process.env.UNI_INPUT_DIR).map((dir) =>
        normalizePath(path.join(process.env.UNI_INPUT_DIR, dir, '*'))
      )
    )
  }
  return {
    ...userOptions,
    // node_modules下的ts、js serve模式vite会自动加?v=xxx，@dcloudio/uni-components最终也是在node_modules下
    include: [/\.(?:js|ts|uts)(?:\?v=[\w.-]+)?$/, /\.[u]?vue/],
    exclude,
    imports: (imports as any[]).concat(
      // 旧版 Android x 仍由专有编译流程处理，Android Vapor 对齐 iOS 走通用自动导入
      isUniAppXAndroidNative(platform) ? [] : autoImport
    ),
    dts: false,
  }
}

const rewriteAutoImportOnce = once(() => {
  const unimport = require('unimport')
  const originalCreateUnimport = unimport.createUnimport
  unimport.createUnimport = (opts: Partial<UnimportOptions>): Unimport => {
    const unimport_ = originalCreateUnimport(opts) as Unimport
    const originalScanImportsFromDir = unimport_.scanImportsFromDir
    unimport_.scanImportsFromDir = async (
      dir?: (string | ScanDir)[],
      options?: ScanDirExportsOptions
    ) => {
      const exports_ = (await originalScanImportsFromDir(
        dir,
        options
      )) as ImportExtended[]
      scanCustomElements(exports_)
      return exports_
    }
    return unimport_
  }
})

function scanCustomElements(exports_: ImportExtended[]) {
  const utsCustomElementsExports = getUTSCustomElementsExports()
  for (const [key, value] of utsCustomElementsExports.entries()) {
    value.exports.forEach((export_) => {
      exports_.push({
        from: key,
        name: export_[0],
      })
    })
  }
}
