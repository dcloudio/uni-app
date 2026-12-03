import type { ComponentInternalInstance, ComponentPublicInstance } from 'vue'
import {
  formatConsoleArgs,
  formatConsoleError,
  formatConsoleLog,
  formatHarmonyConsoleArgs,
  getConsoleError,
} from '@dcloudio/uni-shared'
import { formatMessage } from '../src/runtime/console/format'

const formatArg = (value: unknown) => formatConsoleArgs([value])[0]

function createUnreadableArray(...values: unknown[]) {
  return Object.defineProperty(values, values.length, {
    get() {
      throw new Error('无法读取数组元素')
    },
  })
}

describe('uni-console', () => {
  test('formatMessage warning', () => {
    expect(formatMessage('warn', ['warning message'])).toEqual({
      type: 'warning',
      args: [{ type: 'string', value: 'warning message' }],
    })
  })

  test('只有单个异常参数走异常输出', () => {
    const error = new Error('异常')
    expect(getConsoleError('error', [error])).toBe(error)
    expect(
      getConsoleError('error', ['---BEGIN:EXCEPTION---堆栈---END:EXCEPTION---'])
    ).toBe('堆栈')
    expect(getConsoleError('error', [error, 'at App.uvue:8'])).toBeUndefined()
    expect(getConsoleError('warn', [error])).toBeUndefined()
  })

  test('堆栈缺少异常消息时补上消息', () => {
    const error = new Error('异常')
    error.stack = 'at App.uvue:8'
    expect(formatConsoleError(error)).toBe('异常\nat App.uvue:8')
  })

  test('格式化原生 console 帧', () => {
    expect(formatConsoleLog('log', ['页面日志', 2])).toBe(
      '---BEGIN:CONSOLE---[{"type":"string","value":"页面日志"},{"type":"number","value":"2"}]---END:CONSOLE---'
    )
  })

  test('formatArg undefined', () => {
    expect(formatArg(undefined)).toEqual({
      type: 'undefined',
    })
  })
  test('formatArg null', () => {
    expect(formatArg(null)).toEqual({
      type: 'null',
    })
  })
  test('formatArg boolean', () => {
    expect(formatArg(true)).toEqual({
      type: 'boolean',
      value: 'true',
    })
    expect(formatArg(false)).toEqual({
      type: 'boolean',
      value: 'false',
    })
  })
  test('formatArg number', () => {
    expect(formatArg(1)).toEqual({
      type: 'number',
      value: '1',
    })
  })
  test('formatArg string', () => {
    expect(formatArg('1')).toEqual({
      type: 'string',
      value: '1',
    })
  })
  test('formatArg symbol', () => {
    expect(formatArg(Symbol('1'))).toEqual({
      type: 'symbol',
      value: '1',
    })
  })
  test('保留 Harmony 嵌套参数的 Symbol 格式', () => {
    expect(formatHarmonyConsoleArgs([[Symbol('value')]])).toEqual([
      {
        type: 'object',
        subType: 'array',
        value: {
          properties: [{ name: '0', type: 'symbol', value: 'Symbol(value)' }],
        },
      },
    ])
  })

  test.each([formatConsoleArgs, formatHarmonyConsoleArgs])(
    '%p 区分循环引用和重复引用',
    (formatArgs) => {
      const shared = { count: 1 }
      const value: Record<string, unknown> = {
        first: shared,
        second: shared,
        other: { count: 1 },
      }
      value.self = value

      const [result, topLevel, repeated] = formatArgs([value, shared, shared])
      const properties = [{ name: 'count', type: 'number', value: '1' }]
      expect(result.value.properties).toEqual([
        { name: 'first', type: 'object', value: { properties } },
        { name: 'second', type: 'object', value: '[Reference]' },
        { name: 'other', type: 'object', value: { properties } },
        { name: 'self', type: 'object', value: '[Circular]' },
      ])
      expect(topLevel).toEqual({ type: 'object', value: { properties } })
      expect(repeated).toEqual({ type: 'object', value: '[Reference]' })
      expect(formatArgs([shared])).toEqual([topLevel])
    }
  )

  test.each([formatConsoleArgs, formatHarmonyConsoleArgs])(
    '%p 异常回退后撤销被丢弃子树的引用记录',
    (formatArgs) => {
      const shared = { count: 1 }
      const first = createUnreadableArray(shared)
      const value: Record<string, unknown> = { first, second: [shared] }
      value.self = value

      const [result] = formatArgs([value])
      const [failed, second, self] = result.value.properties
      expect(failed.value).toEqual({ properties: [] })
      expect(second.value.properties[0].value).toEqual({
        properties: [{ name: 'count', type: 'number', value: '1' }],
      })
      expect(self.value).toBe('[Circular]')

      const [failedArg, nextArg] = formatArgs([first, [shared]])
      expect(failedArg.value).toEqual({ properties: [] })
      expect(nextArg).toEqual({
        type: 'object',
        subType: 'array',
        value: second.value,
      })
    }
  )

  test.each([formatConsoleArgs, formatHarmonyConsoleArgs])(
    '%p 异常回退后保留先前已输出分支的展开深度',
    (formatArgs) => {
      const shared = { count: 1 }
      const first = createUnreadableArray(shared)

      const [result] = formatArgs([
        {
          before: [[shared]],
          first,
          sameDepth: [[shared]],
          shallower: [shared],
        },
      ])
      const [before, failed, sameDepth, shallower] = result.value.properties
      expect(failed.value).toEqual({ properties: [] })
      expect(sameDepth.value.properties[0].value.properties[0].value).toBe(
        '[Reference]'
      )
      expect(shallower.value.properties[0]).toEqual(
        before.value.properties[0].value.properties[0]
      )
    }
  )

  test.each([formatConsoleArgs, formatHarmonyConsoleArgs])(
    '%p 多层异常撤销不影响已完成的参数',
    (formatArgs) => {
      const committed = { count: 0 }
      const shared = { count: 1 }
      const other = { count: 2 }
      const failed = createUnreadableArray(
        [shared],
        createUnreadableArray(other),
        shared,
        other
      )
      const [, result, next] = formatArgs([
        committed,
        failed,
        { shared, other, committed },
      ])

      expect(result.value).toEqual({ properties: [] })
      expect(next.value.properties).toEqual([
        {
          name: 'shared',
          type: 'object',
          value: {
            properties: [{ name: 'count', type: 'number', value: '1' }],
          },
        },
        {
          name: 'other',
          type: 'object',
          value: {
            properties: [{ name: 'count', type: 'number', value: '2' }],
          },
        },
        { name: 'committed', type: 'object', value: '[Reference]' },
      ])
    }
  )

  test.each([formatConsoleArgs, formatHarmonyConsoleArgs])(
    '%p 保留日期和异常等无需展开的值',
    (formatArgs) => {
      const values = [new Date(0), new Error('异常'), /value/]
      const results = formatArgs([...values, ...values])

      expect(results.slice(3)).toEqual(results.slice(0, 3))
    }
  )

  test.each([formatConsoleArgs, formatHarmonyConsoleArgs])(
    '%p 检测数组、Map 和 Set 的相互引用',
    (formatArgs) => {
      const array: unknown[] = []
      const map = new Map<unknown, unknown>()
      const set = new Set<unknown>()
      array.push(map)
      map.set(map, set)
      set.add(array)
      set.add(map)

      const [result] = formatArgs([array])
      const [mapResult] = result.value.properties
      const [{ key, value: setResult }] = mapResult.value.entries
      const circular = { type: 'object', value: '[Circular]' }
      expect(key).toEqual(circular)
      expect(setResult.value.entries).toEqual([
        { value: circular },
        { value: circular },
      ])
    }
  )

  test.each([formatConsoleArgs, formatHarmonyConsoleArgs])(
    '保留较大集合和后续参数',
    (formatArgs) => {
      const values = Array.from({ length: 2001 }, (_, index) => index)
      const [array, object] = formatArgs([values, { finished: true }])

      expect(array.value.properties).toHaveLength(2001)
      expect(object.value.properties).toEqual([
        { name: 'finished', type: 'boolean', value: 'true' },
      ])
    }
  )
  test('formatArg bigint', () => {
    expect(formatArg(BigInt(1))).toEqual({
      type: 'bigint',
      value: '1',
    })
  })
  test('formatArg function', () => {
    expect(formatArg(() => {})).toEqual({
      type: 'function',
      value: 'function () {}',
    })
  })
  test('formatArg function with name', () => {
    expect(formatArg(function a() {})).toEqual({
      type: 'function',
      value: 'function a() {}',
    })
  })
  test('formatArg array', () => {
    expect(formatArg([1, '2', true])).toEqual({
      type: 'object',
      subType: 'array',
      value: {
        properties: [
          { name: '0', type: 'number', value: '1' },
          { name: '1', type: 'string', value: '2' },
          { name: '2', type: 'boolean', value: 'true' },
        ],
      },
    })
  })
  test('formatArg set', () => {
    expect(formatArg(new Set([1, '2', true]))).toEqual({
      type: 'object',
      subType: 'set',
      className: 'Set',
      description: `Set(3)`,
      value: {
        entries: [
          {
            value: { type: 'number', value: '1' },
          },
          {
            value: { type: 'string', value: '2' },
          },
          {
            value: { type: 'boolean', value: 'true' },
          },
        ],
      },
    })
  })
  test('formatArg map', () => {
    expect(
      formatArg(
        new Map<any, any>([
          ['a', 1],
          ['b', '2'],
          ['c', true],
          [1, 1],
        ])
      )
    ).toEqual({
      type: 'object',
      subType: 'map',
      className: 'Map',
      description: `Map(4)`,
      value: {
        entries: [
          {
            key: { type: 'string', value: 'a' },
            value: { type: 'number', value: '1' },
          },
          {
            key: { type: 'string', value: 'b' },
            value: { type: 'string', value: '2' },
          },
          {
            key: { type: 'string', value: 'c' },
            value: { type: 'boolean', value: 'true' },
          },
          {
            key: { type: 'number', value: '1' },
            value: { type: 'number', value: '1' },
          },
        ],
      },
    })
  })
  test('formatArg regexp', () => {
    expect(formatArg(/a/g)).toEqual({
      type: 'object',
      subType: 'regexp',
      className: 'Regexp',
      value: '/a/g',
    })
  })
  test('formatArg date', () => {
    const date = new Date()
    expect(formatArg(date)).toEqual({
      type: 'object',
      subType: 'date',
      className: 'Date',
      value: String(date),
    })
  })
  test('formatArg error', () => {
    try {
      // @ts-expect-error
      a
    } catch (e) {
      expect(formatArg(e)).toEqual({
        type: 'object',
        subType: 'error',
        value: 'a is not defined',
        className: 'ReferenceError',
      })
    }
  })
  test('formatArg object', () => {
    expect(formatArg({ a: 1, b: '2', c: true })).toEqual({
      type: 'object',
      value: {
        properties: [
          { name: 'a', type: 'number', value: '1' },
          { name: 'b', type: 'string', value: '2' },
          { name: 'c', type: 'boolean', value: 'true' },
        ],
      },
    })
  })

  test('formatArg ComponentPublicInstance', () => {
    expect(
      formatArg({
        $: { type: { __name: 'map' }, uid: 0, appContext: {} },
      } as ComponentPublicInstance)
    ).toEqual({
      type: 'object',
      className: 'ComponentPublicInstance',
      value: {
        properties: [{ name: '__name', type: 'string', value: 'map' }],
      },
    })
  })

  test('formatArg ComponentInternalInstance', () => {
    expect(
      formatArg({
        type: { __name: 'map' },
        uid: 0,
        appContext: {},
      } as ComponentInternalInstance)
    ).toEqual({
      type: 'object',
      className: 'ComponentInternalInstance',
      value: {
        properties: [{ name: '__name', type: 'string', value: 'map' }],
      },
    })
  })

  test('formatArg maximum depth', () => {
    expect(formatArg([[[[[[[[[1]]]]]]]]])).toEqual({
      type: 'object',
      subType: 'array',
      value: {
        properties: [
          {
            type: 'object',
            subType: 'array',
            value: {
              properties: [
                {
                  type: 'object',
                  subType: 'array',
                  value: {
                    properties: [
                      {
                        type: 'object',
                        subType: 'array',
                        value: {
                          properties: [
                            {
                              type: 'object',
                              subType: 'array',
                              value: {
                                properties: [
                                  {
                                    type: 'object',
                                    subType: 'array',
                                    value: {
                                      properties: [
                                        {
                                          type: 'object',
                                          subType: 'array',
                                          value: {
                                            properties: [
                                              {
                                                type: 'object',
                                                value:
                                                  '[Maximum depth reached]',
                                                name: '0',
                                              },
                                            ],
                                          },
                                          name: '0',
                                        },
                                      ],
                                    },
                                    name: '0',
                                  },
                                ],
                              },
                              name: '0',
                            },
                          ],
                        },
                        name: '0',
                      },
                    ],
                  },
                  name: '0',
                },
              ],
            },
            name: '0',
          },
        ],
      },
    })
  })
})
