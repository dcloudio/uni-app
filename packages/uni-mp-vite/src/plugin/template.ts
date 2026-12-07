import debug from 'debug'
import type { EmittedFile, GetModuleInfo } from 'rollup'
import type { ResolvedConfig } from 'vite'
import {
  type MiniProgramFilterOptions,
  addMiniProgramTemplateFile,
  addMiniProgramTemplateFilter,
  clearMiniProgramTemplateFiles,
  findMiniProgramComponentPackageRoot,
  findMiniProgramComponentPackageRoots,
  findMiniProgramTemplateFiles,
  isUniAppX,
  normalizeMiniProgramFilename,
  removeExt,
} from '@dcloudio/uni-cli-shared'
import { getFiltersCache } from '../plugins/renderjs'
import type { UniMiniProgramPluginOptions } from '.'
import { normalizeMiniProgramComponentFilename } from '../plugins/entry'

const debugTemplate = debug('uni:mp-template')

export function getFilterFiles(
  resolvedConfig: ResolvedConfig,
  getModuleInfo: GetModuleInfo
) {
  const filters: Record<string, MiniProgramFilterOptions> = Object.create(null)
  const filtersCache = getFiltersCache(resolvedConfig)
  if (!filtersCache.length) {
    return filters
  }
  const inputDir = process.env.UNI_INPUT_DIR
  function addFilter(id: string, filter: MiniProgramFilterOptions) {
    const templateFilename = removeExt(
      normalizeMiniProgramFilename(id, inputDir)
    )
    const filterFilename = removeExt(
      normalizeMiniProgramFilename(filter.id, inputDir)
    )
    if (templateFilename !== filterFilename) {
      // 外链脚本跟随引用组件的最终分包归属。
      const src = normalizeMiniProgramComponentFilename(
        filterFilename,
        inputDir,
        findMiniProgramComponentPackageRoot(templateFilename, false)
      )
      filter = { ...filter, src }
      filters[src] = filter
    }
    addMiniProgramTemplateFilter(templateFilename, filter)
  }
  filtersCache.forEach((filter) => {
    const moduleInfo = getModuleInfo(filter.id)
    if (!moduleInfo) {
      return
    }
    const { importers } = moduleInfo
    if (!importers.length) {
      return
    }
    importers.forEach((importer) => addFilter(importer, filter))
  })
  return filters
}

export function getTemplateFiles(
  template: UniMiniProgramPluginOptions['template'],
  subpackageTemplates?: Map<string, string>
) {
  const isX = isUniAppX()
  if (isX && subpackageTemplates) {
    const pending = findMiniProgramTemplateFiles()
    for (const [filename, source] of subpackageTemplates) {
      if (!findMiniProgramComponentPackageRoot(filename, false)) {
        // 组件提升到主包时，Rollup 可能复用其 transform；优先使用本轮的新模板。
        if (!(filename in pending)) addMiniProgramTemplateFile(filename, source)
        subpackageTemplates.delete(filename)
      }
    }
    for (const filename in pending) {
      if (
        filename.startsWith('uni_modules/') &&
        findMiniProgramComponentPackageRoot(filename, false)
      ) {
        subpackageTemplates.set(filename, pending[filename])
      }
    }
  }
  const files = findMiniProgramTemplateFiles(
    template.filter?.generate,
    isX ? (filename) => normalizeTemplateFilenames(filename)[0] : undefined
  )
  const normalizedFiles = isX ? normalizeTemplateFiles(files) : files
  clearMiniProgramTemplateFiles()
  return normalizedFiles
}

export const emitFile: (emittedFile: EmittedFile) => string = (emittedFile) => {
  if (emittedFile.type === 'asset') {
    const filename = emittedFile.fileName!
    addMiniProgramTemplateFile(
      removeExt(
        normalizeMiniProgramFilename(filename, process.env.UNI_INPUT_DIR)
      ),
      emittedFile.source!.toString()
    )
    debugTemplate(filename)
    return filename
  }
  return ''
}

function normalizeTemplateFiles(files: Record<string, string>) {
  return Object.keys(files).reduce<Record<string, string>>((res, filename) => {
    normalizeTemplateFilenames(filename).forEach((normalizedFilename) => {
      res[normalizedFilename] = files[filename]
    })
    return res
  }, Object.create(null))
}

function normalizeTemplateFilenames(filename: string) {
  const relativeFilename = normalizeMiniProgramFilename(
    filename,
    process.env.UNI_INPUT_DIR
  )
  const uniModulesIndex = relativeFilename.indexOf('uni_modules/')
  if (uniModulesIndex === -1) {
    return [relativeFilename]
  }
  const componentFilename = relativeFilename.slice(uniModulesIndex)
  const packageRoots = findMiniProgramComponentPackageRoots(
    componentFilename,
    false
  ) || [findMiniProgramComponentPackageRoot(componentFilename, false)]
  return packageRoots.map((packageRoot) =>
    normalizeMiniProgramComponentFilename(
      componentFilename,
      process.env.UNI_INPUT_DIR,
      packageRoot
    )
  )
}
