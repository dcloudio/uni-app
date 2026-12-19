import fs from 'fs-extra'
import path from 'path'
import debug from 'debug'
import { type FSWatcher, type WatchOptions, watch } from 'chokidar'
import { isArray } from '@vue/shared'
import { pathToGlob } from './utils'
type FileTransform = (source: Buffer, filename: string) => void | string
export interface FileWatcherOptions {
  src: string | string[]
  dest: string
  transform?: FileTransform
}

const debugWatcher = debug('uni:watcher')
export class FileWatcher {
  private src: string[]
  private dest: string
  private transform?: FileTransform
  private watcher!: FSWatcher
  private onChange?: () => void
  constructor({ src, dest, transform }: FileWatcherOptions) {
    this.src = !isArray(src) ? [src] : src
    this.dest = dest
    this.transform = transform
  }
  watch(
    watchOptions: WatchOptions & { cwd: string; readyTimeout?: number },
    onReady?: (watcher: FSWatcher) => void,
    onChange?: () => void
  ) {
    if (!this.watcher) {
      const copy = this.copy.bind(this)
      const remove = this.remove.bind(this)
      // escape chokidar cwd
      const src = this.src.map((src) =>
        pathToGlob(path.resolve(watchOptions.cwd), src)
      )
      let closeTimer: any
      // 首次复制期间，文件事件和 chokidar 的 ready 都会重置定时器。
      // 若扫描中途超过 readyTimeout 没有新事件，onReady 可能先于 ready 触发，
      // 此时发行进程退出会漏掉尚未扫描到的文件。
      const checkReady = () => {
        if (closeTimer) {
          clearTimeout(closeTimer)
        }
        closeTimer = setTimeout(() => {
          onReady && onReady(this.watcher)
          // 首次通知后切换到增量更新回调。
          this.onChange = onChange
        }, watchOptions.readyTimeout || 1000) // 300ms 在部分机器上仍有问题，调整成1000ms
      }

      this.onChange = checkReady
      this.watcher = watch(src, watchOptions)
        .on('add', copy)
        // .on('addDir', copy)
        .on('change', copy)
        .on('unlink', remove)
        // .on('unlinkDir', remove)
        .on('ready', () => {
          checkReady()
        })
        .on('error', (e) => console.error('watch', e))
    }
    return this.watcher
  }
  add(paths: string | ReadonlyArray<string>) {
    this.info('add', paths)
    return this.watcher.add(paths)
  }
  unwatch(paths: string | ReadonlyArray<string>) {
    this.info('unwatch', paths)
    return this.watcher.unwatch(paths)
  }
  close() {
    this.info('close')
    return this.watcher.close()
  }
  copy(from: string) {
    const to = this.to(from)
    this.info('copy', from + '=>' + to)
    let content: string | void = ''
    if (this.transform) {
      const filename = this.from(from)
      content = this.transform(fs.readFileSync(filename), filename)
    }
    // 两个分支都会忽略写入异常并继续通知 onChange，发行时可能缺少文件却没有报错。
    if (content) {
      try {
        fs.outputFileSync(to, content)
      } catch (e) {
        // noop
      }
      this.onChange && this.onChange()
      return
    }
    try {
      fs.copySync(this.from(from), to, { overwrite: true })
    } catch (e) {
      // noop
    }
    this.onChange && this.onChange()
  }
  remove(from: string) {
    const to = this.to(from)
    this.info('remove', from + '=>' + to)
    try {
      fs.removeSync(to)
    } catch (e) {
      // noop
    }
    this.onChange && this.onChange()
  }
  info(
    type: 'close' | 'copy' | 'remove' | 'add' | 'unwatch',
    msg?: string | unknown
  ) {
    debugWatcher.enabled && debugWatcher(type, msg)
  }
  from(from: string) {
    return path.join(this.watcher.options.cwd!, from)
  }
  to(from: string) {
    return path.join(this.dest, from)
  }
}
