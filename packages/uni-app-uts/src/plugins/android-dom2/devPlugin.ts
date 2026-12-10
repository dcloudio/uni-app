import {
  DEFAULT_APPID,
  type UniVitePlugin,
  exitWithPluginInstallMessage,
  parseManifestJsonOnce,
  requireUniHelpers,
  resolveUTSCompiler,
  uvueOutDir,
} from '@dcloudio/uni-cli-shared'
import path from 'path'
import fs from 'fs-extra'

export function uniAppXAndroidEngineDevPlugin(): UniVitePlugin {
  const { compileVaporApp, getKotlinCompilerServer } = resolveUTSCompiler()
  const compilerServer = getKotlinCompilerServer(exitWithPluginInstallMessage)
  if (!compilerServer) {
    process.exit(0)
  }
  const outputDir = process.env.UNI_OUTPUT_DIR
  const uvueOutputDir = uvueOutDir('app-android')
  const { UKF } = requireUniHelpers()
  const appId =
    parseManifestJsonOnce(process.env.UNI_INPUT_DIR).appid || DEFAULT_APPID
  return {
    name: 'uni:app-x-android-dev',
    async writeBundle() {
      if (!compilerServer) {
        return
      }
      const { changed, files } = UKF()
      const result = await compileVaporApp({
        filename: 'index.kt',
        changed: changed,
        chunks: files,
        inputDir: uvueOutputDir,
        outputDir: outputDir,
      })
      const soOutDir = process.env.UNI_APP_X_DOM2_SO_DIR!
      const res = await compilerServer.compileCpp({
        appId,
        projectPath: process.env.UNI_INPUT_DIR,
        cppPath: process.env.UNI_APP_X_DOM2_CPP_DIR!,
        outDir: soOutDir,
      })
      if (res.code) {
        throw new Error(res.msg)
      }
      const soList = res.data?.soList
      if (soList?.length) {
        soList.forEach((so) => {
          const soFile = path.resolve(soOutDir, so)
          const targetSoFile = path.resolve(outputDir, so)
          fs.copySync(soFile, targetSoFile)
        })
        process.env.UNI_APP_X_DOM2_CPP_CHANGED = 'true'
        return
      }
      if (result.kotlinc && result.changed.length) {
        const utsFiles: string[] = JSON.parse(
          process.env.UNI_APP_UTS_CHANGED_FILES || '[]'
        )
        process.env.UNI_APP_UTS_CHANGED_FILES = JSON.stringify(
          utsFiles.concat(result.changed)
        )
      }
    },
  }
}
