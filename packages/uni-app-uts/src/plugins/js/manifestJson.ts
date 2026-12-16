import path from 'path'
import fs from 'fs-extra'
import type { Plugin } from 'vite'
import {
  M,
  MANIFEST_JSON_UTS,
  isLocalExtApiModule,
  isUniAppXAndroidJsEngine,
  parseJson,
  parseUniExtApiNamespacesOnce,
  resolveUTSCompiler,
  validateThemeValue,
} from '@dcloudio/uni-cli-shared'
import {
  componentModes,
  getExtApiComponents,
  isManifest,
  normalizeManifestJson,
  updateHarmonyManifestModules,
  updateManifestModules,
} from '../utils'
import {
  genUniAppXJsEngineIndexKotlinCode,
  resolveUniAppXJsEngineIndexKotlinPath,
} from '../android-dom2/utils'

let outputManifestJson: Record<string, any> | undefined = undefined

const isXHarmony =
  process.env.UNI_APP_X === 'true' &&
  process.env.UNI_UTS_PLATFORM === 'app-harmony'

export function getOutputManifestJson() {
  return outputManifestJson
}

export function uniAppManifestPlugin(
  platform: 'app-android' | 'app-ios' | 'app-harmony'
): Plugin {
  const manifestJsonPath = path.resolve(
    process.env.UNI_INPUT_DIR,
    'manifest.json'
  )
  const manifestJsonUTSPath = path.resolve(
    process.env.UNI_INPUT_DIR,
    MANIFEST_JSON_UTS
  )
  const isDom2Dynamic = process.env.UNI_APP_X_DOM2_DYNAMIC === 'true'
  let manifestJson: Record<string, any> = {}
  let kotlinCode = ''
  return {
    name: 'uni:app-manifest',
    apply: 'build',
    resolveId(id) {
      if (isManifest(id)) {
        return manifestJsonUTSPath
      }
    },
    load(id) {
      if (isManifest(id)) {
        return fs.readFileSync(manifestJsonPath, 'utf8')
      }
    },
    transform(code, id) {
      if (isManifest(id)) {
        this.addWatchFile(
          path.resolve(process.env.UNI_INPUT_DIR, 'manifest.json')
        )
        manifestJson = parseJson(code, false, id)
        return {
          code: `export default ${JSON.stringify(manifestJson)}`,
          map: {
            mappings: '',
          },
        }
      }
    },
    writeBundle() {
      if (
        isUniAppXAndroidJsEngine() &&
        process.env.UNI_APP_X_DOM2_KT_DIR &&
        !isDom2Dynamic
      ) {
        const newKotlinCode = genUniAppXJsEngineIndexKotlinCode(manifestJson)
        if (kotlinCode !== newKotlinCode) {
          fs.outputFileSync(
            resolveUniAppXJsEngineIndexKotlinPath(),
            newKotlinCode
          )
          kotlinCode = newKotlinCode
          process.env.UNI_APP_X_DOM2_KT_CHANGED = 'true'
        }
      }
    },
    buildEnd() {
      outputManifestJson = normalizeManifestJson(platform, manifestJson)

      const manifest = outputManifestJson

      const hasAppDefaultAppTheme = validateThemeValue(
        manifestJson.app?.defaultAppTheme
      )
      // 鸿蒙蒸汽模式允许覆盖manifest.json内的runtime值
      if (process.env.UNI_APP_X_VAPOR === 'true' && isXHarmony) {
        if (!manifest['app-harmony']) {
          manifest['app-harmony'] = {}
        }
        if (!manifest['app-harmony'].distribute) {
          manifest['app-harmony'].distribute = {}
        }
        manifest['app-harmony'].distribute.runtime =
          process.env.UNI_APP_X_HARMONY_SCRIPT_ENGINE
      }
      if (hasAppDefaultAppTheme) {
        const selectedTheme = manifestJson.app.defaultAppTheme
        outputManifestJson.app = outputManifestJson.app || {}
        outputManifestJson.app.defaultAppTheme = selectedTheme
      }
      /**
       * 鸿蒙平台push、一键登录必须获取摇树结果，因此在非开发模式下或鸿蒙平台必须执行摇树逻辑
       */
      if (process.env.NODE_ENV !== 'development' || isXHarmony) {
        // 生产模式，记录使用到的modules
        const ids = Array.from(this.getModuleIds())
        const uniExtApis = new Set<string>()
        ids.forEach((id) => {
          const moduleInfo = this.getModuleInfo(id)
          if (
            moduleInfo &&
            moduleInfo.meta &&
            Array.isArray(moduleInfo.meta.uniExtApis)
          ) {
            moduleInfo.meta.uniExtApis.forEach((api) => {
              uniExtApis.add(api)
            })
          }
        })
        const {
          parseInjectModules,
          getPluginInjectApis,
          getPluginInjectComponents,
          parseNonTreeShakingModules,
        } = resolveUTSCompiler()
        const extApiComponents = getExtApiComponents()
        // uts 插件里使用的 ext api 和组件
        const pluginInjectApis = getPluginInjectApis()
        const pluginInjectComponents = getPluginInjectComponents()
        if (
          uniExtApis.size ||
          extApiComponents.size ||
          pluginInjectApis.length ||
          pluginInjectComponents.length
        ) {
          let modules = parseInjectModules(
            [...uniExtApis, ...pluginInjectApis],
            parseUniExtApiNamespacesOnce(
              process.env.UNI_UTS_PLATFORM,
              process.env.UNI_UTS_TARGET_LANGUAGE
            ),
            [...extApiComponents, ...pluginInjectComponents]
          )
          if (modules.length) {
            if (isXHarmony) {
              updateHarmonyManifestModules(manifest, modules)
            } else {
              // 同名模块全部排除后仍需写入 modules 节点，标记已执行摇树。
              if (platform === 'app-android' || platform === 'app-ios') {
                modules = modules.filter((name) => !isLocalExtApiModule(name))
              }
              if (
                componentModes.cameraScanCode &&
                modules.includes('uni-camera') &&
                !modules.includes('uni-barcode-scanning') &&
                !isLocalExtApiModule('uni-barcode-scanning')
              ) {
                modules.push('uni-barcode-scanning')
              }
              updateManifestModules(platform, manifest, modules)
              if (
                componentModes.richTextNative &&
                modules.includes('uni-rich-text')
              ) {
                const richText =
                  manifest[platform].distribute.modules['uni-rich-text']
                richText.native ??= {}
              }
              // 仅发行模式才会走摇树逻辑，蒸汽模式安卓、iOS平台需要打印摇树结果
              if (modules.length && process.env.UNI_APP_X_VAPOR === 'true') {
                // treeShaking 为 false 的模块始终会被编译，不在摇树结果中提示
                const nonTreeShakingModules = new Set(
                  typeof parseNonTreeShakingModules === 'function'
                    ? parseNonTreeShakingModules()
                    : []
                )
                const treeShakingModules = modules.filter(
                  (name) => !nonTreeShakingModules.has(name)
                )
                if (treeShakingModules.length) {
                  console.log(
                    M['vapor.tree.shaking.applied'].replace(
                      '{modules}',
                      treeShakingModules.join(',')
                    )
                  )
                }
              }
            }
          }
        }
      }
      // TODO 目前android即使配置了vapor也不使用，后续支持后，需要移除下边的代码
      if (process.env.UNI_APP_X_DOM2 !== 'true') {
        delete manifest['uni-app-x']?.vapor
      }
      fs.outputFileSync(
        path.resolve(process.env.UNI_OUTPUT_DIR, 'manifest.json'),
        JSON.stringify(manifest, null, 2)
      )
    },
  }
}
