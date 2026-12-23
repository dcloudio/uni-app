import { getPushClientId } from '../../../src/public/adapter/push'
import { installMockUni, restoreMockUni } from '../helpers/mockUni'

describe('adapter/push', () => {
  afterEach(() => {
    restoreMockUni()
    jest.useRealTimers()
  })

  test('enabled=false（默认）→ disabled，不调 uni.getPushClientId', async () => {
    const spy = jest.fn()
    installMockUni({
      platform: 'app-plus',
      patch: { getPushClientId: spy },
    })
    await expect(getPushClientId()).resolves.toEqual({
      ok: false,
      cid: '',
      reason: 'disabled',
    })
    expect(spy).not.toHaveBeenCalled()
  })

  test('uni 缺失 → unsupported', async () => {
    delete (globalThis as { uni?: unknown }).uni
    await expect(getPushClientId({ enabled: true })).resolves.toEqual({
      ok: false,
      cid: '',
      reason: 'unsupported',
    })
  })

  test('未实现 getPushClientId → unsupported', async () => {
    installMockUni({ platform: 'mp-weixin' })
    await expect(getPushClientId({ enabled: true })).resolves.toEqual({
      ok: false,
      cid: '',
      reason: 'unsupported',
    })
  })

  test('success 拿到 cid → ok', async () => {
    installMockUni({
      platform: 'app-plus',
      patch: {
        getPushClientId: ({
          success,
        }: {
          success?: (r: { cid: string }) => void
        }) => {
          success?.({ cid: 'CID_ABC_123' })
        },
      },
    })
    await expect(getPushClientId({ enabled: true })).resolves.toEqual({
      ok: true,
      cid: 'CID_ABC_123',
    })
  })

  test('success 但 cid 为空 → fail', async () => {
    installMockUni({
      platform: 'app-plus',
      patch: {
        getPushClientId: ({
          success,
        }: {
          success?: (r: { cid: string }) => void
        }) => {
          success?.({ cid: '' })
        },
      },
    })
    await expect(getPushClientId({ enabled: true })).resolves.toEqual({
      ok: false,
      cid: '',
      reason: 'fail',
    })
  })

  test('fail 回调 → fail', async () => {
    installMockUni({
      platform: 'app-plus',
      patch: {
        getPushClientId: ({ fail }: { fail?: (e: unknown) => void }) => {
          fail?.(new Error('push not registered'))
        },
      },
    })
    await expect(getPushClientId({ enabled: true })).resolves.toEqual({
      ok: false,
      cid: '',
      reason: 'fail',
    })
  })

  test.each([false, true])(
    '请求返回拒绝 Promise 时安全降级，是否同时触发 fail：%s',
    async (withCallback) => {
      const error = new Error('push-query-failed')
      installMockUni({
        platform: 'app-plus',
        patch: {
          getPushClientId: ({ fail }: { fail?: (e: unknown) => void }) => {
            if (withCallback) fail?.(error)
            return Promise.reject(error)
          },
        },
      })
      await expect(getPushClientId({ enabled: true })).resolves.toEqual({
        ok: false,
        cid: '',
        reason: 'fail',
      })
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
  )

  test('成功回调后返回 Promise 拒绝，不覆盖 CID 或泄漏拒绝', async () => {
    installMockUni({
      platform: 'app-plus',
      patch: {
        getPushClientId: ({
          success,
        }: {
          success: (value: { cid: string }) => void
        }) => {
          success({ cid: 'CID_VALID' })
          return Promise.reject(new Error('late-push-rejection'))
        },
      },
    })
    await expect(getPushClientId({ enabled: true })).resolves.toEqual({
      ok: true,
      cid: 'CID_VALID',
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
  })

  test('超时 → timeout', async () => {
    jest.useFakeTimers()
    installMockUni({
      platform: 'app-plus',
      patch: {
        getPushClientId: () => {
          // 永不回调
        },
      },
    })
    const p = getPushClientId({ enabled: true, timeoutMs: 50 })
    jest.advanceTimersByTime(60)
    await expect(p).resolves.toEqual({ ok: false, cid: '', reason: 'timeout' })
  })

  test('uni.getPushClientId 抛错 → 走超时不抛', async () => {
    jest.useFakeTimers()
    installMockUni({
      platform: 'app-plus',
      patch: {
        getPushClientId: () => {
          throw new Error('boom')
        },
      },
    })
    const p = getPushClientId({ enabled: true, timeoutMs: 30 })
    jest.advanceTimersByTime(40)
    await expect(p).resolves.toEqual({ ok: false, cid: '', reason: 'timeout' })
  })
})
