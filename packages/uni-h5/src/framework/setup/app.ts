import type { ComponentPublicInstance } from 'vue'
import AsyncLoadingComponent from '../components/async-loading/asyncLoading.vue'
import AsyncErrorComponent from '../components/async-error/asyncError.vue'
import {
  defineGlobalData,
  initAppVm,
  initService,
  initView,
} from '@dcloudio/uni-core'
import { createUniAppMethodWarningProxy } from '@dcloudio/uni-shared'
import { getCurrentBasePages } from './page'
import { getScopeId } from './utils'
import type { UniApp } from '@dcloudio/uni-app-x/types/app'

let appVm: ComponentPublicInstance
let $uniApp: UniApp
if (__X__) {
  class UniAppImpl implements UniApp {
    get vm() {
      return appVm
    }
    get $vm() {
      return appVm
    }
    get globalData() {
      return appVm?.globalData || {}
    }
    getAndroidApplication() {
      return null
    }
    getHarmonyAbility() {
      return null
    }
  }
  const uniApp = new UniAppImpl()
  $uniApp = __DEV__ ? createUniAppMethodWarningProxy(uniApp) : uniApp
}

export function getApp() {
  if (__X__) {
    return $uniApp
  } else {
    return appVm
  }
}

export function initApp(vm: ComponentPublicInstance) {
  appVm = vm

  // 定制 App 的 $children 为 devtools 服务 __VUE_PROD_DEVTOOLS__
  Object.defineProperty((appVm.$ as any).ctx, '$children', {
    get() {
      return getCurrentBasePages().map((page) => page.$vm)
    },
  })

  const app = appVm.$.appContext.app
  if (!app.component(AsyncLoadingComponent.name!)) {
    app.component(AsyncLoadingComponent.name!, AsyncLoadingComponent)
  }
  if (!app.component(AsyncErrorComponent.name!)) {
    app.component(AsyncErrorComponent.name!, AsyncErrorComponent)
  }
  initAppVm(appVm)
  defineGlobalData(appVm)
  initService()
  initView()
  if (!__NODE_JS__) {
    updateAppBodyScopeId(appVm)
  }
}

function updateAppBodyScopeId(vm: ComponentPublicInstance) {
  const scopeId = getScopeId(vm.$)
  if (scopeId) {
    document.body.setAttribute(scopeId, '')
  }
}
