import { CustomPropsNotErased } from '@vue/dts-built-test'
import { describe, expectType } from './utils'

declare module 'vue' {
  interface ComponentCustomProps {
    custom?: number
  }
}

// #8376 - custom props should not be erased
describe('Custom Props not erased', () => {
  expectType<number | undefined>(new CustomPropsNotErased().$props.custom)
})

describe('原生 UTS 共用的 Vue 声明保留 VDOM 和编译器简写', () => {
  type Vue = typeof import('vue')
  expectType<Vue['createVNode']>(createVNode)
  expectType<Vue['createVNode']>(_cV)
  expectType<Vue['createCommentVNode']>(_cC)
  expectType<Vue['createElementVNode']>(_cE)
})

describe('SharedData 实例不暴露已裁剪的 VDOM 字段', () => {
  type Vue = typeof import('vue')
  type Instance = NonNullable<ReturnType<Vue['findVueInstanceByUid']>>
  type RemovedFields =
    | 'suspense'
    | 'suspenseId'
    | 'asyncDep'
    | 'asyncResolved'
    | 'shapeFlag'
    | 'hydrating'
    | 'isSingleRoot'
    | 'accessedAttrs'
  expectType<never>({} as Extract<RemovedFields, keyof Instance>)
  expectType<boolean>({} as Instance['isMounted'])
  expectType<boolean>({} as Instance['isDeactivated'])
  // 原生 UTS 仍需将查到的 SharedData 实例传给共享的生命周期 API。
  expectType<Parameters<Vue['onActivated']>[1]>({} as Instance)
})
