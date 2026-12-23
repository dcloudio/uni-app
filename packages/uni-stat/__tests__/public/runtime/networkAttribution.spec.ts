import { __resetStatApp, getStatApp } from '../../../src/public/runtime/StatApp'
import { __resetReportGate } from '../../../src/public/runtime/reportGate'
import {
  __resetNetworkGate,
  isNetworkOffline,
  setNetworkForeground,
} from '../../../src/public/runtime/networkGate'
import { storage } from '../../../src/public/infra/storage'
import * as queue from '../../../src/public/pipeline/queue'
import {
  type MockUniHandle,
  installMockUni,
  restoreMockUni,
} from '../helpers/mockUni'

import type { ReportPayload } from '../../../src/public/pipeline/types'

describe('网络字段采集与发送', () => {
  let handle: MockUniHandle

  beforeEach(() => {
    handle = installMockUni()
    __resetStatApp()
    __resetReportGate()
    __resetNetworkGate()
    storage.__resetCache()
    queue.__reset()
  })

  afterEach(() => {
    __resetStatApp()
    __resetNetworkGate()
    restoreMockUni()
  })

  function createNetworkApp(platform: string) {
    let networkType = 'wifi'
    let change:
      | ((value: { networkType: string; isConnected: boolean }) => void)
      | undefined
    ;(process.env as Record<string, string | undefined>).UNI_PLATFORM = platform
    handle.uni.getNetworkType = ({
      success,
    }: {
      success: (value: { networkType: string }) => void
    }) => success({ networkType })
    handle.uni.onNetworkStatusChange = (callback: typeof change) => {
      change = callback
    }
    const send = jest.fn(async (_payload: ReportPayload) => {})
    const app = getStatApp()
    app.install(
      { version: '1', reportIntervalSec: 999999 },
      {
        channels: {
          http: { name: '1.0', available: () => true, send },
          cloud: null,
        },
        skipInterceptors: true,
        skipMigration: true,
        skipRecoverRetry: true,
        collectorDepsPatch: { isReportEnabled: () => true },
      }
    )
    return {
      app,
      send,
      setNetwork(value: string) {
        networkType = value
        change?.({ networkType, isConnected: networkType !== 'none' })
      },
    }
  }

  describe.each(['h5', 'app', 'mp-weixin', 'mp-alipay'])('%s', (platform) => {
    test('首包未知网络在首次探测完成后补齐', async () => {
      const { app, send } = createNetworkApp(platform)
      app.report('first_event', '')
      await app.getCollector()!.flush(true)
      expect(send).toHaveBeenCalledTimes(1)
      expect(JSON.parse(send.mock.calls[0][0].requests)[0].net).toBe('wifi')
    })

    test('切网时保留队列旧事件的网络，新事件使用新网络', async () => {
      const { app, send, setNetwork } = createNetworkApp(platform)
      await isNetworkOffline()
      app.report('warmup', '')
      await app.getCollector()!.flush(true)
      send.mockClear()

      app.report('wifi_event', '')
      setNetwork('5g')
      app.report('5g_event', '')
      await app.getCollector()!.flush(true)
      const events = send.mock.calls.flatMap(([payload]) =>
        JSON.parse(payload.requests)
      )
      expect(events.map((event) => [event.e_n, event.net])).toEqual([
        ['wifi_event', 'wifi'],
        ['5g_event', '5g'],
      ])
    })

    test('历史重试保留已知、未知及缺失网络，不按当前连接改写', async () => {
      const { app, send, setNetwork } = createNetworkApp(platform)
      const payloads = ['wifi', 'unknown', undefined].map((net, index) => ({
        _id: 'history-' + index,
        usv: '5.42',
        t: 1,
        requests: JSON.stringify([{ lt: '21', t: 1, net }]),
      }))
      const ack = jest.fn()
      app.getDeps()!.retry.loadAll = () => payloads
      app.getDeps()!.retry.ack = ack
      setNetwork('5g')
      await app.getCollector()!.recoverRetry()

      expect(send.mock.calls.map(([payload]) => payload.requests)).toEqual(
        payloads.map((payload) => payload.requests)
      )
      expect(ack.mock.calls.map(([id]) => id)).toEqual([
        'history-0',
        'history-1',
        'history-2',
      ])
    })
  })

  test('App 恢复网络但没有状态回调时，新事件不继承后台 none 快照', async () => {
    const { app, send, setNetwork } = createNetworkApp('app')
    setNetwork('none')
    // 模拟宿主恢复网络但没有触发 onNetworkStatusChange。
    handle.uni.getNetworkType = ({
      success,
    }: {
      success: (value: { networkType: string }) => void
    }) => success({ networkType: 'wifi' })
    setNetworkForeground(false)
    setNetworkForeground(true)
    app.report('resume_event', '')
    await app.getCollector()!.flush(true)
    expect(JSON.parse(send.mock.calls[0][0].requests)[0].net).toBe('wifi')
  })
})
