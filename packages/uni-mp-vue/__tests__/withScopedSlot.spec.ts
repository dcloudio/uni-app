jest.mock('vue', () => ({
  diff: jest.fn(() => ({})),
  getCurrentInstance: jest.fn(),
  setCurrentRenderingInstance: jest.fn(),
}))

import { initScopedSlotDataByPath } from '../src/helpers/withScopedSlot'
import { getCurrentInstance } from 'vue'
import { withScopedSlot } from '../src/helpers/withScopedSlot'

const tests: Record<string, Data> = {
  a: {
    a: [{ a: 1 }],
  },
  'a.b': {
    a: {
      b: [{ a: 1 }],
    },
  },
  'a.0.b': {
    a: [
      {
        b: [{ a: 1 }],
      },
    ],
  },
  'a.1.b': {
    a: createArrayData(1, { b: [{ a: 1 }] }),
  },
  'a.1.b.2.c.b': {
    a: createArrayData(1, { b: createArrayData(2, { c: { b: [{ a: 1 }] } }) }),
  },
}

function createArrayData(index: number, data: Data) {
  const arr: Data[] = []
  arr[index] = data
  return arr
}

describe('uni-mp-vue: withScopedSlot', () => {
  Object.keys(tests).forEach((path) => {
    test(path, () => {
      const data = {}
      initScopedSlotDataByPath(path, { a: 1 }, data)
      expect(data).toMatchObject(tests[path])
    })
  })

  test('uni-app x 使用独立身份和数组位置', () => {
    const originalX = global.__X__
    global.__X__ = true
    try {
      const instance = {
        ctx: { $scope: { data: {} } },
        $updateScopedSlots: jest.fn(),
      } as any
      ;(getCurrentInstance as jest.Mock).mockReturnValue(instance)

      const fn = jest.fn(
        (_: Data, slotName: string, rowId: string, position: number) => ({
          slotName,
          rowId,
          position,
        })
      )
      withScopedSlot(fn as any, {
        name: 'header',
        path: 'a',
        vueId: 'component',
        indexed: true,
      })

      const invoker = instance.$ssi.component as any
      invoker('header', { value: 'A' }, 'A')
      invoker('header', { value: 'B' }, 'B')
      invoker('header', { value: 'Z' })

      expect(
        instance.$scopedSlotsData.map(({ index, data }: any) => ({
          index,
          slotName: data.slotName,
          rowId: data.rowId,
        }))
      ).toEqual([
        { index: 0, slotName: 'header-A', rowId: 'kA' },
        { index: 1, slotName: 'header-B', rowId: 'kB' },
        { index: 2, slotName: 'header', rowId: 'd' },
      ])

      instance.ctx.$scope.data.a = instance.$scopedSlotsData.map(
        ({ data }: any) => data
      )
      instance.$scopedSlotsData.length = 0
      invoker('header', { value: 'B' }, 'B')
      invoker('header', { value: 'A' }, 'A')

      expect(instance.$scopedSlotsData.map(({ index }: any) => index)).toEqual([
        1, 0,
      ])
    } finally {
      global.__X__ = originalX
    }
  })
})
