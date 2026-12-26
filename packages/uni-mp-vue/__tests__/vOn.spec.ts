jest.mock('vue', () => ({
  getCurrentInstance: jest.fn(),
  callWithAsyncErrorHandling: jest.fn(
    (
      fn: Function | Function[],
      _instance: unknown,
      _type: unknown,
      args: unknown[]
    ) =>
      Array.isArray(fn) ? fn.map((handler) => handler(...args)) : fn(...args)
  ),
}))
import { RuntimeEventFlags } from '@dcloudio/uni-shared'
import { getCurrentInstance } from 'vue'
import { o } from '../src/helpers'
import { patchMPEvent, vOn } from '../src/helpers/vOn'

function mockCurrentInstance(platform = 'mp-weixin') {
  const scope: Record<string, any> = {}
  const instance = {
    $ei: 0,
    ctx: { $scope: scope, $mpPlatform: platform },
  }
  ;(getCurrentInstance as jest.Mock).mockReturnValue(instance)
  return { scope, instance }
}

function createMPEvent(type = 'click') {
  return {
    type,
    target: { dataset: {} },
    currentTarget: { dataset: {} },
    detail: {},
    touches: [],
  } as any
}

describe('uni-mp-vue: vOn', () => {
  const originalX = global.__X__

  afterEach(() => {
    global.__X__ = originalX
    jest.clearAllMocks()
  })

  it('preserves original target dataset in x event', () => {
    global.__X__ = true

    const event = {
      type: 'tap',
      target: {
        dataset: {
          foo: 'target',
        },
      },
      currentTarget: {
        dataset: {
          bar: 'current',
        },
      },
      detail: {
        dataset: {
          foo: 'detail',
        },
        x: 1,
        y: 2,
      },
      touches: [],
    }

    patchMPEvent(event as any)

    expect((event.target as any).dataset.get('foo')).toBe('target')
    expect((event.currentTarget as any).dataset.get('bar')).toBe('current')
  })

  it.each([
    [194, 458, 294, 1094],
    [0, 0, 100, 636],
    [194, 458, 194, 458],
  ])(
    'uses tap touch client coordinates (%d, %d) with detail (%d, %d)',
    (clientX, clientY, detailX, detailY) => {
      global.__X__ = true
      const { instance } = mockCurrentInstance()
      const event = createMPEvent('tap')
      const touch = {
        clientX,
        clientY,
        pageX: clientX + 100,
        pageY: clientY + 636,
        screenX: clientX + 20,
        screenY: clientY + 50,
      }
      event.detail = { x: detailX, y: detailY }
      event.touches = [touch]

      patchMPEvent(event, instance as any)

      expect(event).toMatchObject({
        ...touch,
        x: clientX,
        y: clientY,
      })
    }
  )

  it.each([{ touches: undefined }, { touches: [] }])(
    'falls back to tap detail coordinates with touches=$touches',
    ({ touches }) => {
      global.__X__ = true
      const event = createMPEvent('tap')
      event.detail = { x: 10, y: 20 }
      event.touches = touches

      patchMPEvent(event)

      expect(event).toMatchObject({ x: 10, y: 20, clientX: 10, clientY: 20 })
    }
  )

  it('uses Alipay tap detail client and page coordinates', () => {
    global.__X__ = true
    const { instance } = mockCurrentInstance('mp-alipay')
    const event = createMPEvent('tap')
    event.detail = { clientX: 196, clientY: 492, pageX: 196, pageY: 1079 }
    delete event.touches

    patchMPEvent(event, instance as any)

    expect(event).toMatchObject({
      ...event.detail,
      x: 196,
      y: 492,
    })
  })

  it.each([
    ['2026/01/02', '2026-01-02'],
    ['2026/01', '2026-01'],
    ['12:01', '12:01'],
    [0, 0],
  ])('normalizes Alipay picker change %s', (raw, value) => {
    global.__X__ = true
    const { scope } = mockCurrentInstance('mp-alipay')
    const handler = (e: any) => e.detail.value
    const name = o([handler, handler], undefined, 0, true)
    const event = { ...createMPEvent('change'), detail: { value: raw } }
    expect(scope[name](event)).toEqual([value, value])
  })

  it.each(['changing', 'change'])(
    'updates the model before user handler arrays on %s',
    (event) => {
      const { scope } = mockCurrentInstance()
      const calls: string[] = []
      let value = 50
      const model = (e: any) => {
        value = e.detail.value
        calls.push('model')
      }
      const handlers = [
        (e: any) => {
          expect(value).toBe(e.detail.value)
          calls.push('first')
        },
        (e: any) => {
          expect(value).toBe(e.detail.value)
          calls.push('second')
        },
      ]
      const name = vOn([model, handlers] as any)
      for (const nextValue of [75, 0]) {
        calls.length = 0
        scope[name]({ ...createMPEvent(event), detail: { value: nextValue } })
        expect(value).toBe(nextValue)
        expect(calls).toEqual(['model', 'first', 'second'])
      }
    }
  )

  it('preserves stopImmediatePropagation in merged model and user handler arrays', () => {
    const { scope } = mockCurrentInstance()
    const model = jest.fn()
    const first = jest.fn((event) => event.stopImmediatePropagation())
    const second = jest.fn()
    const name = vOn([model, [first, second]] as any)
    scope[name](createMPEvent('change'))
    expect(model).toHaveBeenCalledTimes(1)
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).not.toHaveBeenCalled()
  })

  describe('once modifier', () => {
    it('invokes the handler only once when Once flag is set', () => {
      const { scope } = mockCurrentInstance()
      const handler = jest.fn()
      const name = vOn(handler, undefined, RuntimeEventFlags.Once)
      const invoker = scope[name] as (...args: any[]) => unknown

      invoker(createMPEvent())
      invoker(createMPEvent())

      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('invokes the handler every time without flags', () => {
      const { scope } = mockCurrentInstance()
      const handler = jest.fn()
      const name = vOn(handler, undefined)
      const invoker = scope[name] as (...args: any[]) => unknown

      invoker(createMPEvent())
      invoker(createMPEvent())

      expect(handler).toHaveBeenCalledTimes(2)
    })

    it('keeps once behavior after the invoker value is patched', () => {
      const { scope, instance } = mockCurrentInstance()
      const first = jest.fn()
      const second = jest.fn()
      const name = vOn(first, undefined, RuntimeEventFlags.Once)

      // 模拟组件重新渲染：$ei 重置后 vOn 命中 patch 分支
      instance.$ei = 0
      expect(vOn(second, undefined, RuntimeEventFlags.Once)).toBe(name)

      const invoker = scope[name] as (...args: any[]) => unknown
      invoker(createMPEvent())
      invoker(createMPEvent())

      expect(first).not.toHaveBeenCalled()
      expect(second).toHaveBeenCalledTimes(1)
    })

    it('passes flags through the o helper', () => {
      const { scope } = mockCurrentInstance()
      const handler = jest.fn()
      const name = o(handler, undefined, RuntimeEventFlags.Once)
      const invoker = scope[name] as (...args: any[]) => unknown

      invoker(createMPEvent())
      invoker(createMPEvent())

      expect(handler).toHaveBeenCalledTimes(1)
    })
  })
})
