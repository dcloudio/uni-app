import { UTSJSONObject } from '../../src/uts/global/UTSJSONObject'
import { UTS } from '../../src/uts/inject/index'

describe('UTS', () => {
  it('数组和字符串取值不依赖原生 at，支持负索引和越界返回 null', () => {
    const array = [1, 2, 3]
    Object.defineProperty(array, 'at', { value: undefined })
    const at = jest.spyOn(String.prototype, 'at')
    try {
      for (const [index, expected] of [
        [0, 1],
        [-1, 3],
        [-3, 1],
        [-1.5, 3],
        [3, null],
        [-4, null],
      ] as const) {
        expect(UTS.arrayAt(array, index)).toBe(expected)
        expect(UTS.stringAt('123', index)).toBe(
          expected === null ? null : String(expected)
        )
      }
      expect(UTS.arrayAt([], 0)).toBeNull()
      expect(UTS.stringAt('', 0)).toBeNull()
      expect(at).not.toHaveBeenCalled()
    } finally {
      at.mockRestore()
    }
  })

  it('支持 findLastIndex 时保留响应式数组的方法调用', () => {
    const array = [1, 2, 3]
    const findLastIndex = jest.spyOn(array, 'findLastIndex')
    const predicate = (value: number) => value < 3
    expect(UTS.arrayFindLast(array, predicate)).toBe(2)
    expect(findLastIndex).toHaveBeenCalledWith(predicate)
  })

  it('缺少原生 findLastIndex 时跳过代理方法，倒序查找并短路', () => {
    const array = [2, 4, 5]
    const findLastIndex = jest.spyOn(array, 'findLastIndex')
    const predicate = jest.fn((value: number) => value % 2 === 0)
    const native = Array.prototype.findLastIndex
    try {
      Object.defineProperty(Array.prototype, 'findLastIndex', {
        value: undefined,
      })
      expect(UTS.arrayFindLast(array, predicate)).toBe(4)
      expect(UTS.arrayFindLast(array, () => false)).toBeNull()
      expect(UTS.arrayFindLast([], predicate)).toBeNull()
    } finally {
      Array.prototype.findLastIndex = native
    }
    expect(findLastIndex).not.toHaveBeenCalled()
    expect(predicate.mock.calls).toEqual([
      [5, 2, array],
      [4, 1, array],
    ])
  })

  it('parse complex object', () => {
    const json = JSON.stringify({
      key1: 'value1',
      key2: {
        key3: 'value3',
        key4: [1, 2, 3],
      },
      key5: [
        {
          key6: 'value6',
        },
        {
          key7: 'value7',
        },
      ],
      key8: [
        [
          [
            {
              key9: 'value9',
            },
          ],
        ],
      ],
    })
    const parsed = UTS.JSON.parse(json)
    expect(parsed).toBeInstanceOf(UTSJSONObject)
    expect(parsed.key1).toBe('value1')
    expect(parsed.key2).toBeInstanceOf(UTSJSONObject)
    expect(parsed.key2.key3).toBe('value3')
    expect(parsed.key2.key4).toEqual([1, 2, 3])
    expect(parsed.key5).toBeInstanceOf(Array)
    expect(parsed.key5[0]).toBeInstanceOf(UTSJSONObject)
    expect(parsed.key5[0].key6).toBe('value6')
    expect(parsed.key5[1]).toBeInstanceOf(UTSJSONObject)
    expect(parsed.key5[1].key7).toBe('value7')
    expect(parsed.key8).toBeInstanceOf(Array)
    expect(parsed.key8[0]).toBeInstanceOf(Array)
    expect(parsed.key8[0][0]).toBeInstanceOf(Array)
    expect(parsed.key8[0][0][0]).toBeInstanceOf(UTSJSONObject)
    expect(parsed.key8[0][0][0].key9).toBe('value9')
  })
})
