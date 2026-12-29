import { initProps } from '../../src/runtime/componentProps'
import {
  type CreateComponentOptions,
  initBaseInstance,
} from '../../src/runtime/componentInstance'

describe('runtime: forwarded slots', () => {
  const originalPlatform = (global as any).__PLATFORM__
  const originalX = (global as any).__X__

  afterEach(() => {
    ;(global as any).__PLATFORM__ = originalPlatform
    ;(global as any).__X__ = originalX
  })

  test.each(['mp-weixin', 'mp-baidu', 'mp-toutiao', 'mp-harmony'])(
    '%s observer ignores missing slots and removes previous slots',
    (platform) => {
      ;(global as any).__PLATFORM__ = platform
      const options: any = {}
      initProps(options)
      const observer =
        platform === 'mp-harmony'
          ? options.observers.uS
          : options.properties.uS.observer
      const scope = { setData: jest.fn() }
      observer.call(scope, [null, undefined, 'extra', 'footer'])
      expect(scope.setData).toHaveBeenLastCalledWith({
        $slots: { extra: true, footer: true },
      })
      observer.call(scope, ['d', null, 'footer'])
      expect(scope.setData).toHaveBeenLastCalledWith({
        $slots: { d: true, footer: true },
      })
      observer.call(scope, [null, undefined])
      expect(scope.setData).toHaveBeenLastCalledWith({ $slots: {} })
      observer.call(scope, ['', 'null', 'undefined'])
      expect(scope.setData).toHaveBeenLastCalledWith({
        $slots: { '': true, null: true, undefined: true },
      })
    }
  )

  test('uni-app x 仅向脚本暴露文本类型，模板仍使用布尔值', () => {
    ;(global as any).__PLATFORM__ = 'mp-weixin'
    ;(global as any).__X__ = true
    const slots: CreateComponentOptions['slots'] = [
      ['d'],
      ['title'],
      'extra',
      null,
    ]
    const options: any = {}
    initProps(options)
    const scope = { setData: jest.fn() }
    options.properties.uS.observer.call(scope, slots)
    expect(scope.setData).toHaveBeenCalledWith({
      $slots: { d: true, title: true, extra: true },
    })
    const instance: any = { ctx: {}, emit: jest.fn() }
    initBaseInstance(instance, {
      mpType: 'component',
      mpInstance: scope,
      slots,
    })
    expect(instance.slots.default.returnType).toBe('string')
    expect(instance.slots.d).toBe(instance.slots.default)
    expect(instance.slots.title.returnType).toBe('string')
    expect(instance.slots.extra).toBe(true)
    expect(Object.keys(instance.slots)).toHaveLength(4)
  })

  test('initializes Vue slots without exposing null or undefined', () => {
    ;(global as any).__PLATFORM__ = 'mp-weixin'
    const instance: any = { ctx: {}, emit: jest.fn() }
    initBaseInstance(instance, {
      mpType: 'component',
      mpInstance: {},
      slots: [null, undefined, 'd', 'extra', ''],
    })
    expect(instance.slots).toEqual({
      d: true,
      default: true,
      extra: true,
      '': true,
    })
  })

  test('文本插槽名不会改变插槽表的原型或覆盖其他插槽', () => {
    ;(global as any).__PLATFORM__ = 'mp-weixin'
    ;(global as any).__X__ = true
    const instance: any = { ctx: {}, emit: jest.fn() }
    initBaseInstance(instance, {
      mpType: 'component',
      mpInstance: {},
      slots: [['__proto__'], 'returnType'],
    })
    expect(Object.keys(instance.slots)).toEqual(['__proto__', 'returnType'])
    expect(instance.slots.returnType).toBe(true)
  })

  test('动态名称相同时，混合内容不会被文本分支覆盖', () => {
    ;(global as any).__PLATFORM__ = 'mp-weixin'
    ;(global as any).__X__ = true
    const instance: any = { ctx: {}, emit: jest.fn() }
    initBaseInstance(instance, {
      mpType: 'component',
      mpInstance: {},
      slots: ['d', ['d'], ['title'], 'title', ['extra'], ['extra']],
    })
    expect(instance.slots.default).toBe(true)
    expect(instance.slots.title).toBe(true)
    expect(instance.slots.extra.returnType).toBe('string')
  })
})
