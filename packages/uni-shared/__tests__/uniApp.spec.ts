import { createUniAppMethodWarningProxy } from '../src/uniApp'

describe('UniApp 方法告警', () => {
  let warn: jest.SpyInstance

  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    warn.mockRestore()
  })

  test('读取仅存在于公开 VM 上的方法时告警', () => {
    const app = createUniAppMethodWarningProxy({
      vm: { foo: () => 'ok', count: 1 },
    })

    expect(app.vm.foo()).toBe('ok')
    expect(Reflect.get(app, 'count')).toBeUndefined()
    expect(Reflect.get(app, 'unknown')).toBeUndefined()
    expect(Reflect.get(app, Symbol.toStringTag)).toBeUndefined()
    expect(warn).not.toHaveBeenCalled()

    expect(Reflect.get(app, 'foo')).toBeUndefined()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      '不应直接通过 UniApp 调用方法“foo”，请改用“getApp().vm?.foo()”。'
    )
  })

  test('读取 Web VM 通过 defineExpose 暴露的方法时告警', () => {
    const exposed = { foo: () => 'ok' }
    const vm = new Proxy(
      { $: { exposed } },
      {
        get(target, key, receiver) {
          return key === 'foo'
            ? exposed.foo
            : Reflect.get(target, key, receiver)
        },
      }
    )
    const app = createUniAppMethodWarningProxy({ vm })

    expect(Reflect.has(vm, 'foo')).toBe(false)
    expect(Reflect.get(vm, 'foo')()).toBe('ok')
    expect(Reflect.get(app, 'foo')).toBeUndefined()
    expect(warn).toHaveBeenCalledTimes(1)
  })

  test('保留 UniApp 已有的属性和原型方法', () => {
    class UniApp {
      vm = { foo: jest.fn(), bar: jest.fn() }
      bar = undefined
      foo() {
        return this.bar
      }
    }
    const app = createUniAppMethodWarningProxy(new UniApp())

    expect(app.foo()).toBeUndefined()
    expect(app.bar).toBeUndefined()
    expect(app.vm.foo).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
  })

  test('在现有 UniApp 单例上读取后续注册的 VM', () => {
    const app = createUniAppMethodWarningProxy<{ vm?: object }>({})
    expect(Reflect.get(app, 'foo')).toBeUndefined()
    expect(warn).not.toHaveBeenCalled()

    app.vm = { foo() {} }
    expect(Reflect.get(app, 'foo')).toBeUndefined()
    expect(warn).toHaveBeenCalledTimes(1)
  })

  test('VM 属性读取失败时仍返回 UniApp 缺失属性的值', () => {
    const app = createUniAppMethodWarningProxy({
      vm: {
        get foo() {
          throw new Error('VM 属性读取失败')
        },
      },
    })

    expect(Reflect.get(app, 'foo')).toBeUndefined()
    expect(warn).not.toHaveBeenCalled()
  })
})
