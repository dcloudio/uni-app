import { storage } from '../../../src/public/infra/storage'
import {
  __reset,
  configure,
  enqueue,
  flush,
  rollback,
  settlePendingReportGate,
  shouldFlush,
  size,
} from '../../../src/public/pipeline/queue'
import {
  type MockUniHandle,
  installMockUni,
  restoreMockUni,
} from '../helpers/mockUni'

import type { StatData } from '../../../src/public/domain/statData'

function makeEvt(lt: string, extra: Partial<StatData> = {}): StatData {
  return Object.assign({ lt, t: 1700000000 } as StatData, extra)
}

describe('pipeline/queue', () => {
  let handle: MockUniHandle

  beforeEach(() => {
    handle = installMockUni()
    storage.__resetCache()
    __reset()
  })

  afterEach(() => {
    __reset()
    storage.__resetCache()
    restoreMockUni()
  })

  describe('enqueue + flush 基础', () => {
    test('入队 → 桶按 lt 分组', () => {
      enqueue(makeEvt('1'))
      enqueue(makeEvt('11'))
      enqueue(makeEvt('11'))
      expect(size()).toBe(3)
      const snap = flush()
      expect(snap).toBeDefined()
      expect(Object.keys(snap!).sort()).toEqual(['1', '11'])
      expect(snap!['1']).toHaveLength(1)
      expect(snap!['11']).toHaveLength(2)
    })

    test('flush 后桶清空', () => {
      enqueue(makeEvt('1'))
      flush()
      expect(size()).toBe(0)
      expect(flush()).toBeUndefined()
    })

    test('入队空桶 flush → undefined', () => {
      expect(flush()).toBeUndefined()
    })

    test('缺 lt → 丢弃', () => {
      enqueue({ t: 1 } as StatData)
      expect(size()).toBe(0)
    })

    test('非对象 → 丢弃', () => {
      enqueue(null as unknown as StatData)
      enqueue(undefined as unknown as StatData)
      expect(size()).toBe(0)
    })

    test('单条事件序列化超阈值 → 丢弃（防 image url too long 死信源头）', () => {
      configure({ singleEventMaxBytes: 200 })
      // 200 字节阈值，造一条 ~1000 字节的事件
      const big = makeEvt('21', {
        payload: 'a'.repeat(1000),
      } as Partial<StatData>)
      enqueue(big)
      expect(size()).toBe(0)
      // 正常小事件不受影响
      enqueue(makeEvt('1'))
      expect(size()).toBe(1)
    })

    test('超过容量上限 → FIFO 丢弃最旧，从最大的桶裁剪（P3-9）', () => {
      configure({ maxEvents: 5 })
      // 关键的 lt=1 / lt=3 各 1 条；lt=21 灌满
      enqueue(makeEvt('1', { e: 'launch' }))
      enqueue(makeEvt('3', { e: 'hide' }))
      for (let i = 0; i < 10; i++) enqueue(makeEvt('21', { e: 'c' + i }))
      // 总数被压到上限
      expect(size()).toBe(5)
      const snap = flush()!
      // 体量小但关键的 lt=1 / lt=3 被保留，丢弃的是最大桶 lt=21 的最旧条目
      expect(snap['1']).toHaveLength(1)
      expect(snap['3']).toHaveLength(1)
      expect(snap['21']).toHaveLength(3)
      // 保留的是较新的 lt=21（最旧的 c0..c6 被丢）
      const kept = (snap['21'] as { e: string }[]).map((x) => x.e)
      expect(kept).toEqual(['c7', 'c8', 'c9'])
    })

    test('rollback 也受容量上限约束（P3-9）', () => {
      configure({ maxEvents: 3 })
      const big: Record<string, StatData[]> = {
        '21': [
          makeEvt('21', { e: 'a' }),
          makeEvt('21', { e: 'b' }),
          makeEvt('21', { e: 'c' }),
          makeEvt('21', { e: 'd' }),
          makeEvt('21', { e: 'e' }),
        ],
      }
      rollback(big)
      expect(size()).toBe(3)
    })
  })

  describe('修复缺陷 #3：flush 期间并发入队不应被误删', () => {
    test('flush 取出快照后，立即入队的事件保留到下批', () => {
      enqueue(makeEvt('1', { e: 'a' }))
      enqueue(makeEvt('1', { e: 'b' }))
      const snap1 = flush()
      expect(snap1!['1']).toHaveLength(2)

      enqueue(makeEvt('1', { e: 'c' }))
      enqueue(makeEvt('11', { e: 'd' }))

      const snap2 = flush()
      expect(snap2).toBeDefined()
      expect(snap2!['1']).toHaveLength(1)
      expect((snap2!['1'][0] as { e: string }).e).toBe('c')
      expect(snap2!['11']).toHaveLength(1)
      expect(size()).toBe(0)
    })

    test('快照与桶引用隔离：mutate 快照不影响新桶', () => {
      enqueue(makeEvt('1', { e: 'a' }))
      const snap = flush()!
      snap['1'].push(makeEvt('1', { e: 'leak' }))
      enqueue(makeEvt('1', { e: 'b' }))
      const snap2 = flush()!
      expect(snap2['1']).toHaveLength(1)
      expect((snap2['1'][0] as { e: string }).e).toBe('b')
    })
  })

  describe('控制结果未知时的事件', () => {
    test('待判定持久数据不超过一条事件的大小预算，也不裁剪历史队列', () => {
      configure({ maxEvents: 3, singleEventMaxBytes: 200 })
      const history = Array.from({ length: 3 }, () =>
        makeEvt('21', { e_v: 'a'.repeat(150) })
      )
      for (const event of history) enqueue(event)
      for (let i = 0; i < 3; i++)
        enqueue(makeEvt('1', { e_v: 'b'.repeat(150) }), true)
      const persisted = storage.get<Record<string, StatData[]>>('queue')!
      expect(
        JSON.stringify(persisted.__pending_report_gate__).length
      ).toBeLessThanOrEqual(202)
      expect(persisted['21']).toEqual(history)
    })

    test('待判定事件超限不裁剪历史队列，确认关闭后历史事件完整保留', () => {
      configure({ maxEvents: 3 })
      const history = ['a', 'b', 'c'].map((e) => makeEvt('21', { e }))
      for (const event of history) enqueue(event)
      for (let i = 0; i < 4; i++) enqueue(makeEvt('1', { e: String(i) }), true)
      settlePendingReportGate(false)
      expect(flush()!['21']).toEqual(history)
    })

    test('待判定事件不参与 flush，确认开启后只转入一次', () => {
      enqueue(makeEvt('1'), true)
      expect(size()).toBe(0)
      expect(flush()).toBeUndefined()
      expect(settlePendingReportGate(true)).toHaveLength(1)
      expect(settlePendingReportGate(true)).toEqual([])
      expect(flush()!['1']).toHaveLength(1)
      expect(flush()).toBeUndefined()
    })

    test('普通 flush 保留待判定事件，确认关闭仅清理待判定部分', () => {
      enqueue(makeEvt('1'), true)
      enqueue(makeEvt('21', { e_n: 'accepted' }))
      const snapshot = flush()!
      expect(snapshot['21']).toHaveLength(1)
      expect(snapshot['1']).toBeUndefined()
      rollback(snapshot)
      expect(settlePendingReportGate(false)).toEqual([])
      expect(flush()).toEqual(snapshot)
    })

    test('待判定事件同样遵守队列容量与单条大小限制', () => {
      configure({ maxEvents: 2, singleEventMaxBytes: 200 })
      enqueue(makeEvt('1'), true)
      enqueue(makeEvt('21'), true)
      enqueue(makeEvt('21'), true)
      enqueue(makeEvt('21', { payload: 'a'.repeat(1000) }), true)
      expect(settlePendingReportGate(true)).toHaveLength(2)
      expect(size()).toBe(2)
    })

    test('确认开启合入历史队列后仍遵守原容量上限', () => {
      configure({ maxEvents: 3 })
      for (let i = 0; i < 3; i++) enqueue(makeEvt('21'))
      for (let i = 0; i < 3; i++) enqueue(makeEvt('1'), true)
      expect(size()).toBe(3)
      settlePendingReportGate(true)
      expect(size()).toBe(3)
      expect(Object.values(flush()!).flat()).toHaveLength(3)
    })

    test('控制结果只处理当前统计 appid 的待判定事件', () => {
      enqueue(makeEvt('1', { ak: 'app-a' }), true)
      enqueue(makeEvt('1', { ak: 'app-b' }), true)
      expect(settlePendingReportGate(false, 'app-a')).toEqual([])
      expect(size()).toBe(0)
      expect(settlePendingReportGate(true, 'app-b')).toEqual([
        makeEvt('1', { ak: 'app-b' }),
      ])
      expect(flush()!['1']).toEqual([makeEvt('1', { ak: 'app-b' })])
    })
  })

  describe('rollback', () => {
    test('回滚 → 下次 flush 能看到', () => {
      enqueue(makeEvt('1', { e: 'x' }))
      const snap = flush()!
      rollback(snap)
      const snap2 = flush()!
      expect(snap2['1']).toHaveLength(1)
      expect((snap2['1'][0] as { e: string }).e).toBe('x')
    })

    test('回滚 + 期间新事件 → 回滚的在前', () => {
      enqueue(makeEvt('1', { e: 'old' }))
      const snap = flush()!
      enqueue(makeEvt('1', { e: 'new' }))
      rollback(snap)
      const merged = flush()!
      expect((merged['1'] as { e: string }[]).map((x) => x.e)).toEqual([
        'old',
        'new',
      ])
    })

    test('rollback(undefined) → no-op', () => {
      expect(() =>
        rollback(undefined as unknown as Record<string, StatData[]>)
      ).not.toThrow()
    })
  })

  describe('shouldFlush', () => {
    test('force=true 始终 true', () => {
      configure({ intervalSec: 9999 })
      expect(shouldFlush(true)).toBe(true)
    })

    test('intervalSec=0 → 始终 true', () => {
      configure({ intervalSec: 0 })
      expect(shouldFlush()).toBe(true)
    })

    test('未到间隔 → false；到达后 → true', () => {
      const realDateNow = Date.now
      let now = 1_000_000
      Date.now = jest.fn(() => now)
      try {
        configure({ intervalSec: 10 })
        enqueue(makeEvt('1'))
        flush()
        expect(shouldFlush()).toBe(false)
        now += 9999
        expect(shouldFlush()).toBe(false)
        now += 2
        expect(shouldFlush()).toBe(true)
      } finally {
        Date.now = realDateNow
      }
    })
  })

  describe('持久化 + 冷启恢复', () => {
    test('入队后写 storage；flush 后清 storage', () => {
      enqueue(makeEvt('1', { e: 'p1' }))
      const stored = handle.storage.__inspect()['UNI_STAT_DATA:default:queue']
      expect(stored).toBeDefined()
      flush()
      const after = handle.storage.__inspect()['UNI_STAT_DATA:default:queue']
      expect(after).toBeUndefined()
    })

    test('冷启从 storage 恢复（首次入队前）', () => {
      handle.storage.setStorageSync('UNI_STAT_DATA:default:queue', {
        '1': [makeEvt('1', { e: 'recovered' })],
      })
      storage.__resetCache()
      enqueue(makeEvt('11', { e: 'fresh' }))
      const snap = flush()!
      expect(snap['1']).toHaveLength(1)
      expect((snap['1'][0] as { e: string }).e).toBe('recovered')
      expect(snap['11']).toHaveLength(1)
    })

    test('冷启 size() 能发现 storage 中的待发事件', () => {
      handle.storage.setStorageSync('UNI_STAT_DATA:default:queue', {
        '21': [makeEvt('21', { e: 'recovered-before-flush' })],
      })
      storage.__resetCache()

      expect(size()).toBe(1)
      const snap = flush()!
      expect((snap['21'][0] as { e: string }).e).toBe('recovered-before-flush')
    })

    test('冷启脏数据（非对象） → 忽略', () => {
      handle.storage.setStorageSync('UNI_STAT_DATA:default:queue', 'not-obj')
      storage.__resetCache()
      enqueue(makeEvt('1', { e: 'a' }))
      const snap = flush()!
      expect(snap['1']).toHaveLength(1)
    })
  })
})
