import { createHash } from 'node:crypto'
import Module from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

// 仅适配官方 Vite 5.2.8。升级时需重新核对 CSS 和 public 占位符的处理。
const chunk = 'dist/node/chunks/dep-whKeNLxG.js'
const sha256 =
  '8e56f162b8ecae9cd21f057036118ba70e69d649415738a7346233da829775da'

function patch(result: Module.LoadFnOutput) {
  if (result.format !== 'module' || !result.source) return result
  const code =
    typeof result.source === 'string'
      ? result.source
      : new TextDecoder().decode(result.source)
  if (createHash('sha256').update(code).digest('hex') !== sha256) return result

  // ?inline 导出 CSS 字符串，交给 Vite 原流程。HTML 的 &inline-css 也匹配 inlineRE，需保留。
  // static 复用 Vite 的 public 机制，URL 转义和相对路径均沿用 Vite 的行为。
  const source = code.replace(
    'const resolved = await resolveUrl(decodedUrl, importer);',
    `$&
                const publicUrl = resolved && (!inlineRE$1.test(id) || htmlProxyRE.test(id)) && config.__uniResolveCssPublicUrl?.(resolved, url);
                if (publicUrl) return publicFileToBuiltUrl(publicUrl, config);`
  )
  return { ...result, source }
}

let installed = false

export function installViteCssPatch() {
  if (installed) return
  installed = true
  if (require('vite/package.json').version !== '5.2.8') return
  const target = pathToFileURL(
    path.join(path.dirname(require.resolve('vite/package.json')), chunk)
  ).href
  const { registerHooks } = Module as typeof Module & {
    registerHooks?: (hooks: {
      load: (...args: Parameters<Module.LoadHook>) => Module.LoadFnOutput
    }) => { deregister(): void }
  }
  if (!registerHooks) {
    // Node 22.12–22.14 只支持异步加载钩子，复用本模块作为加载器。
    const url = pathToFileURL(__filename)
    Module.register(url, { parentURL: url, data: target })
    return
  }
  const hook = registerHooks({
    load(url, context, next) {
      const result = next(url, context) as Module.LoadFnOutput
      if (url !== target) return result
      hook.deregister()
      return patch(result)
    },
  })
  return hook
}

let targetUrl: string
export function initialize(target: string) {
  targetUrl = target
}

export const load: Module.LoadHook = async (url, context, next) => {
  const result = await next(url, context)
  return url === targetUrl ? patch(result) : result
}
