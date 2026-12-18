import { installMockUni, restoreMockUni } from '../helpers/mockUni'
import { createMockStorage } from '../helpers/mockStorage'
import type { StatApp } from '../../../src/public/runtime/StatApp'
import type { Channel, ReportPayload } from '../../../src/public/pipeline/types'

/** 每次重新加载统计模块，保留同一份持久化存储，验证冷启动恢复。 */
function startApp(channel: Channel): {
  app: StatApp
  visit: typeof import('../../../src/public/domain/visit/firstVisit')
  queue: typeof import('../../../src/public/pipeline/queue')
  storage: typeof import('../../../src/public/infra/storage').storage
} {
  let result!: ReturnType<typeof startApp>
  jest.isolateModules(() => {
    const { getStatApp } = require('../../../src/public/runtime/StatApp')
    const visit = require('../../../src/public/domain/visit/firstVisit')
    const queue = require('../../../src/public/pipeline/queue')
    const { storage } = require('../../../src/public/infra/storage')
    const app: StatApp = getStatApp()
    app.install(
      { version: '1', reportIntervalSec: 0 },
      {
        channels: { http: channel, cloud: null },
        skipMigration: true,
        skipInterceptors: true,
        skipRecoverRetry: true,
        collectorDepsPatch: { firstFlushDeferMs: 60_000 },
      }
    )
    result = { app, visit, queue, storage }
  })
  return result
}

describe('服务端开关等待期间的持久化', () => {
  const originalId = process.env.UNI_APP_ID
  beforeEach(() => {
    process.env.UNI_APP_ID = '__UNI__GATE_PERSIST'
  })
  afterEach(() => {
    jest.restoreAllMocks()
    restoreMockUni()
    if (originalId === undefined) delete process.env.UNI_APP_ID
    else process.env.UNI_APP_ID = originalId
  })

  test('首访在控制结果返回前结束，下次冷启动仍能发送唯一的首次访问信号', async () => {
    const persisted = createMockStorage()
    let respond: (() => void) | undefined
    let immediate = false
    installMockUni({
      storage: persisted,
      platform: 'h5',
      patch: {
        request: ({ success }: { success: (res: unknown) => void }) => {
          const done = () =>
            success({ statusCode: 200, data: { ret: 0, enable: 1 } })
          if (immediate) done()
          else respond = done
        },
      },
    })
    const sent: ReportPayload[] = []
    const channel: Channel = {
      name: '1.0',
      available: () => true,
      send: async (payload) => {
        sent.push(payload)
      },
    }
    const first = startApp(channel)
    first.app
      .getCollector()!
      .report({ lt: '1', visit: first.visit.buildVisitFields(1700000000) })
    first.app.uninstall()
    respond!()
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
    expect(sent).toHaveLength(0)
    immediate = true
    const next = startApp(channel)
    try {
      next.app
        .getCollector()!
        .report({ lt: '1', visit: next.visit.buildVisitFields(1700000100) })
      await next.app.getCollector()!.flush(true)
      const launches = sent
        .flatMap((payload) => JSON.parse(payload.requests))
        .filter((event) => event.lt === '1')
      expect(launches).toHaveLength(2)
      expect(launches[0]).toMatchObject({ fvts: 1700000000, lvts: 0, tvc: 1 })
      expect(launches[1]).toMatchObject({ fvts: 1700000000, tvc: 2 })
      expect(launches[1].lvts).toBeGreaterThan(0)
      await next.app.getCollector()!.flush(true)
      expect(
        sent
          .flatMap((payload) => JSON.parse(payload.requests))
          .filter((event) => event.lvts === 0)
      ).toHaveLength(1)
    } finally {
      next.app.uninstall()
    }
  })

  test('确认关闭后丢弃待判定事件，保留此前已入队的历史事件', async () => {
    let respond: (() => void) | undefined
    installMockUni({
      platform: 'h5',
      patch: {
        request: ({ success }: { success: (res: unknown) => void }) => {
          respond = () =>
            success({ statusCode: 200, data: { ret: 0, enable: 0 } })
        },
      },
    })
    const send = jest.fn(async () => {})
    const phase = startApp({ name: '1.0', available: () => true, send })
    try {
      phase.queue.enqueue({ lt: '21', e_n: 'history' })
      phase.app.report('current', 'pending')
      respond!()
      await phase.app.getCollector()!.flush(true)
      expect(send).not.toHaveBeenCalled()
      expect(phase.queue.size()).toBe(1)
      const set = jest.spyOn(phase.storage, 'set')
      const remove = jest.spyOn(phase.storage, 'remove')
      for (let i = 0; i < 3; i++) {
        phase.app.report('disabled', i)
        await phase.app.getCollector()!.flush(true)
      }
      expect(set.mock.calls.filter(([key]) => key === 'queue')).toEqual([])
      expect(remove.mock.calls.filter(([key]) => key === 'queue')).toEqual([])
      expect(phase.queue.flush()!['21']).toEqual([{ lt: '21', e_n: 'history' }])
    } finally {
      phase.app.uninstall()
    }
  })

  test('等待期开启后普通事件完整发送，持久化仅保留首次访问信号', async () => {
    let respond!: () => void
    installMockUni({
      platform: 'h5',
      patch: {
        request: ({ success }: { success: (res: unknown) => void }) => {
          respond = () =>
            success({ statusCode: 200, data: { ret: 0, enable: 1 } })
        },
      },
    })
    const sent: ReportPayload[] = []
    const phase = startApp({
      name: '1.0',
      available: () => true,
      send: async (payload) => {
        sent.push(payload)
      },
    })
    try {
      phase.app
        .getCollector()!
        .report({ lt: '1', visit: phase.visit.buildVisitFields(1700000000) })
      phase.app.report('waiting_event', 'normal-business')
      const persisted =
        phase.storage.get<Record<string, { lt: string }[]>>('queue')!
      expect(
        Object.values(persisted)
          .flat()
          .map((event) => event.lt)
      ).toEqual(['1'])
      respond()
      await phase.app.getCollector()!.flush(true)
      const events = sent.flatMap((payload) => JSON.parse(payload.requests))
      expect(
        events.filter((event) => event.lt === '1' && event.lvts === 0)
      ).toHaveLength(1)
      expect(
        events.filter((event) => event.e_n === 'waiting_event')
      ).toHaveLength(1)
    } finally {
      phase.app.uninstall()
    }
  })
})
