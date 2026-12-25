import path from 'path'
import fs from 'fs-extra'
import {
  APP_CONFIG,
  PAGES_JSON_UTS,
  checkPagesJson,
  normalizeAppPagesJson,
  normalizePath,
  normalizeThemeConfig,
  normalizeUniAppXAppConfig,
  normalizeUniAppXAppPagesJson,
  parseManifestJsonOnce,
  parseVueRequest,
  preUVueJson,
  removeExt,
  runByHBuilderX,
  staticImportPageCode,
} from '@dcloudio/uni-cli-shared'
import type { Plugin } from 'vite'
import { isPages, setGlobalPageOrientation } from '../utils'
import { isVue } from '../utils'
import { applyPageSelectorBackgroundColors } from '../dom2/pageBackground'

export function uniAppPagesPlugin(): Plugin {
  const pagesJsonPath = path.resolve(process.env.UNI_INPUT_DIR, 'pages.json')
  const pagesJsonUTSPath = path.resolve(
    process.env.UNI_INPUT_DIR,
    PAGES_JSON_UTS
  )

  const isVapor = process.env.UNI_APP_X_DOM2 === 'true'
  const dynamicImport =
    process.env.UNI_APP_DYNAMIC_IMPORT === 'true' ||
    process.env.UNI_APP_CODE_SPLITTING === 'true'

  let allPagePaths: string[] = []
  let isFirst = true
  let pagesJson: UniApp.PagesJson | undefined
  let manifestJson: Record<string, any> | undefined
  const loggedPagePaths = new Set<string>()
  return {
    name: 'uni:app-pages-json',
    apply: 'build',
    buildStart() {
      // 进度日志按一次构建记录页面，避免插件实例复用时沿用上一轮记录。
      if (isFirst) {
        loggedPagePaths.clear()
      }
    },
    resolveId(id) {
      if (isPages(id)) {
        return pagesJsonUTSPath
      }
    },
    load(id) {
      if (isPages(id)) {
        return fs.readFileSync(pagesJsonPath, 'utf8')
      }
    },
    watchChange(id) {
      if (isVapor && normalizePath(id) === normalizePath(pagesJsonPath)) {
        // dom2 下 pages.json 变更需要页面模板重新编译，并走全量更新通知。
        process.env.UNI_APP_X_DOM2_PAGES_JSON_CHANGED = 'true'
      }
    },
    transform(code, id) {
      if (isFirst && allPagePaths.length) {
        const { filename, query } = parseVueRequest(id)
        // 只记录 SFC 主请求，?vue&type=... 是同一个文件的内部子模块。
        if (isVue(filename) && !query.vue) {
          const vueFilename = removeExt(
            normalizePath(path.relative(process.env.UNI_INPUT_DIR, filename))
          )
          // 项目内的
          if (!vueFilename.startsWith('.')) {
            if (!loggedPagePaths.has(vueFilename)) {
              loggedPagePaths.add(vueFilename)
              if (runByHBuilderX()) {
                console.log(
                  `当前工程${
                    allPagePaths.length
                  }个页面，正在编译${vueFilename}...${'\u200D'}`
                )
              }
            }
          }
        }
      }
      if (isPages(id)) {
        this.addWatchFile(path.resolve(process.env.UNI_INPUT_DIR, 'pages.json'))
        // dark mode
        this.addWatchFile(path.resolve(process.env.UNI_INPUT_DIR, 'theme.json'))
        // 调整换行符，确保 parseTree 的loc正确
        const jsonCode = code.replace(/\r\n/g, '\n')
        checkPagesJson(
          preUVueJson(jsonCode, 'pages.json'),
          process.env.UNI_INPUT_DIR
        )

        // pages.json
        pagesJson = normalizeUniAppXAppPagesJson(code)

        // add themeConfig - can move to uni-x/index.ts
        pagesJson.themeConfig = readThemeJSONFile()

        setGlobalPageOrientation(pagesJson.globalStyle?.pageOrientation || '')

        allPagePaths = pagesJson.pages.map((p) => p.path)

        const currentManifestJson = parseManifestJsonOnce(
          process.env.UNI_INPUT_DIR
        )
        manifestJson = currentManifestJson
        this.emitFile({
          fileName: APP_CONFIG,
          type: 'asset',
          // 生成 app-config.js
          source: normalizeUniAppXAppConfig(pagesJson!, currentManifestJson),
        })
        if (
          process.env.UNI_PLATFORM === 'app-harmony' &&
          !(isVapor && process.env.UNI_APP_X_HARMONY_SCRIPT_ENGINE === 'jsvm')
        ) {
          this.emitFile({
            type: 'asset',
            fileName: 'import/dynamic.ets',
            source:
              process.env.UNI_APP_DYNAMIC_IMPORT === 'true'
                ? staticImportPageCode(pagesJson)
                : '',
          })
        }
        return {
          code: normalizeAppPagesJson(pagesJson, 'app', dynamicImport),
          map: { mappings: '' },
        }
      }
    },
    generateBundle: {
      // page 选择器样式优先级高于 pages.json 的 backgroundColorContent，
      // 必须在 CSS 插件采集完成后再回写 app-config。
      order: 'post',
      handler({ format }, bundle) {
        /**
         * dynamicImport 标记由如下两个环境变量决定
         * process.env.UNI_APP_DYNAMIC_IMPORT === 'true' // 鸿蒙 ArkTS
         * process.env.UNI_APP_CODE_SPLITTING === 'true' // 实验用，暂未对外开放
         * 在 tree-shaking 后增加 export {}，确保 pages.json 的产物是个模块，
         * 防止生成的 const $r = () => {} 在脚本作用域中覆盖鸿蒙全局 $r 类型。
         *
         * export {} 放在此处而不是放在definePageCode内生成，以便能规避tree-shaking的自动移除
         */
        if (dynamicImport && format === 'es') {
          const pagesChunk = Object.values(bundle).find(
            (output) =>
              output.type === 'chunk' &&
              output.moduleIds.includes(pagesJsonUTSPath)
          )
          if (pagesChunk?.type === 'chunk') {
            pagesChunk.code = pagesChunk.code.replace(
              /(\n\/\/# sourceMappingURL=.*)?\n?$/,
              '\nexport {};$1\n'
            )
          }
        }

        const output = bundle[APP_CONFIG]
        if (!output || output.type !== 'asset' || !pagesJson || !manifestJson) {
          return
        }
        applyPageSelectorBackgroundColors(pagesJson)
        output.source = normalizeUniAppXAppConfig(pagesJson, manifestJson)
      },
    },
    buildEnd() {
      isFirst = false
    },
  }
}

function readThemeJSONFile() {
  try {
    // 后续读取 theme location
    const themeJsonPath = path.resolve(process.env.UNI_INPUT_DIR, 'theme.json')
    let content = '{}'
    if (fs.existsSync(themeJsonPath)) {
      content = fs.readFileSync(themeJsonPath, 'utf8')
    }
    return normalizeThemeConfig(JSON.parse(content))
  } catch (error) {
    console.error('read theme.json error:', error)
  }
}
