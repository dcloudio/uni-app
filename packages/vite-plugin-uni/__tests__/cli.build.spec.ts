import { EventEmitter } from 'events'
import { build as buildByVite } from 'vite'
import { build } from '../src/cli/build'
import type { CliOptions } from '../src/cli'

jest.mock('vite', () => ({ build: jest.fn() }))
jest.mock('../src/cli/utils', () => ({
  addConfigFile: (config: unknown) => config,
  cleanOptions: () => ({}),
}))

describe('普通 uni-app 的 Vue/nvue 构建完成事件', () => {
  const originalEnv = process.env
  beforeEach(() => {
    process.env = { ...originalEnv, UNI_APP_X: 'false' }
    delete process.env.UNI_COMPILE_TARGET
    delete process.env.UNI_RENDERER
  })
  afterEach(() => {
    process.env = originalEnv
    jest.resetAllMocks()
  })

  test.each([0, 1])(
    '一路成功后重试失败，另一侧完成不能触发项目成功（失败侧=%s）',
    async (failedSide) => {
      const watchers = [new EventEmitter(), new EventEmitter()]
      jest
        .mocked(buildByVite)
        .mockResolvedValueOnce(watchers[0] as any)
        .mockResolvedValueOnce(watchers[1] as any)
      const onEvent = jest.fn()
      await build({ platform: 'app', watch: {} } as CliOptions, onEvent)
      const emit = async (index: number, code: string) => {
        const close = jest.fn(async () => {})
        const event = { code, result: { close } }
        // Rollup 会等待异步事件处理器，原生 EventEmitter.emit 不会。
        await Promise.all(
          watchers[index].listeners('event').map((listener) => listener(event))
        )
        expect(close).toHaveBeenCalledTimes(
          code === 'BUNDLE_END' || code === 'ERROR' ? 1 : 0
        )
      }
      const otherSide = 1 - failedSide
      await emit(failedSide, 'BUNDLE_START')
      await emit(failedSide, 'BUNDLE_END')
      expect(onEvent).not.toHaveBeenCalled()
      await emit(failedSide, 'BUNDLE_START')
      await emit(failedSide, 'ERROR')
      await emit(otherSide, 'BUNDLE_START')
      await emit(otherSide, 'BUNDLE_END')
      expect(
        onEvent.mock.calls.filter(([event]) => event.code === 'BUNDLE_END')
      ).toHaveLength(0)
      await emit(failedSide, 'BUNDLE_START')
      await emit(failedSide, 'BUNDLE_END')
      expect(
        onEvent.mock.calls.filter(([event]) => event.code === 'BUNDLE_END')
      ).toHaveLength(1)
      // 首次成功后的单侧热更新仍能正常通知完成。
      await emit(otherSide, 'BUNDLE_START')
      await emit(otherSide, 'BUNDLE_END')
      expect(
        onEvent.mock.calls.filter(([event]) => event.code === 'BUNDLE_END')
      ).toHaveLength(2)
    }
  )
  test.each(['BUNDLE_END', 'ERROR'])(
    '单 watcher 在通知 %s 前等待异步收尾',
    async (code) => {
      process.env.UNI_APP_X = 'true'
      const watcher = new EventEmitter()
      jest.mocked(buildByVite).mockResolvedValueOnce(watcher as any)
      const onEvent = jest.fn()
      await build({ platform: 'app', watch: {} } as CliOptions, onEvent)
      let finish!: () => void
      const pending = new Promise<void>((resolve) => {
        finish = resolve
      })
      const close = jest.fn(() => pending)
      const event = { code, result: { close } }
      const handling = Promise.all(
        watcher.listeners('event').map((listener) => listener(event))
      )
      expect(close).toHaveBeenCalledTimes(1)
      expect(onEvent).not.toHaveBeenCalled()
      finish()
      await handling
      expect(onEvent).toHaveBeenCalledWith(event)
    }
  )
})
