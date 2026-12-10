import fs from 'fs'
import { dirname, join, resolve } from 'path'
function isMusl() {
  // For Node 10
  if (!process.report || typeof process.report.getReport !== 'function') {
    try {
      return fs.readFileSync('/usr/bin/ldd', 'utf8').includes('musl')
    } catch (e) {
      return true
    }
  } else {
    const { glibcVersionRuntime } = (process.report.getReport() as any).header
    return !glibcVersionRuntime
  }
}

function nativePackageName() {
  const { platform, arch } = process
  let nativeBinding: string = ''
  switch (platform) {
    case 'android':
      switch (arch) {
        case 'arm64':
          nativeBinding = 'uts-android-arm64'
          break
        case 'arm':
          nativeBinding = 'uts-android-arm-eabi'
          break
        default:
          throw new Error(`Unsupported architecture on Android ${arch}`)
      }
      break
    case 'win32':
      switch (arch) {
        case 'x64':
          nativeBinding = 'uts-win32-x64-msvc'
          break
        case 'ia32':
          nativeBinding = 'uts-win32-ia32-msvc'
          break
        case 'arm64':
          nativeBinding = 'uts-win32-arm64-msvc'
          break
        default:
          throw new Error(`Unsupported architecture on Windows: ${arch}`)
      }
      break
    case 'darwin':
      switch (arch) {
        case 'x64':
          nativeBinding = 'uts-darwin-x64'
          break
        case 'arm64':
          nativeBinding = 'uts-darwin-arm64'
          break
        default:
          throw new Error(`Unsupported architecture on macOS: ${arch}`)
      }
      break
    case 'freebsd':
      if (arch !== 'x64') {
        throw new Error(`Unsupported architecture on FreeBSD: ${arch}`)
      }
      nativeBinding = 'uts-freebsd-x64'
      break
    case 'linux':
      switch (arch) {
        case 'x64':
          if (isMusl()) {
            nativeBinding = 'uts-linux-x64-musl'
          } else {
            nativeBinding = 'uts-linux-x64-gnu'
          }
          break
        case 'arm64':
          if (isMusl()) {
            nativeBinding = 'uts-linux-arm64-musl'
          } else {
            nativeBinding = 'uts-linux-arm64-gnu'
          }
          break
        case 'arm':
          nativeBinding = 'uts-linux-arm-gnueabihf'
          break
        default:
          throw new Error(`Unsupported architecture on Linux: ${arch}`)
      }
      break
    default:
      throw new Error(`Unsupported OS: ${platform}, architecture: ${arch}`)
  }
  return '@dcloudio/' + nativeBinding
}

function resolveNativeBinding() {
  const override = process.env['UTS_BINARY_PATH']
  const filename = require.resolve(
    override ? resolve(override) : nativePackageName()
  )
  try {
    const binding = require(filename)
    const manifest = join(dirname(filename), 'package.json')
    let version: unknown
    try {
      const json = fs.readFileSync(manifest, 'utf8').replace(/^\uFEFF/, '')
      version = JSON.parse(json)['uni-app']?.compilerVersion
    } catch (e: any) {
      // 自定义路径允许直接加载单独的二进制文件。
      if (override && e.code === 'ENOENT') return binding
      throw e
    }

    const canInit = typeof binding.initCompilerVersion === 'function'
    if (version === undefined && (override || !canInit)) return binding
    if (typeof version !== 'string') {
      throw new Error(
        `缺少编译器版本或类型错误：${manifest} 的 uni-app.compilerVersion 应为字符串`
      )
    }
    if (!canInit) {
      throw new Error(
        `${manifest} 声明了编译器版本 ${version}，但 ${filename} 不支持 initCompilerVersion`
      )
    }
    binding.initCompilerVersion(version)
    return binding
  } catch (e: any) {
    if (
      process.platform === 'win32' &&
      e &&
      typeof e.message === 'string' &&
      e.message.includes('The specified module could not be found')
    ) {
      console.error(`检测到系统缺少运行依赖库，请先安装**微软VC++运行库**。`)
    }
    throw e
  }
}

export default resolveNativeBinding()
